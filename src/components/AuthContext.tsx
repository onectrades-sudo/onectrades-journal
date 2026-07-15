import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface ChallengeData {
  challengeDays: Record<number, "done" | "rest">;
  challengeStartDate: string;
}

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  challengeData: ChallengeData | null;
  setChallengeData: React.Dispatch<React.SetStateAction<ChallengeData | null>>;
  saveChallengeData: (newDays: Record<number, "done" | "rest">, newStartDate: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  signInUser: (email: string, pass: string) => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [challengeData, setChallengeData] = useState<ChallengeData | null>(null);

  // Track active email to prevent async race conditions
  const activeEmailRef = useRef<string | null>(null);

  // Sync state with simulated/localStorage profile
  const syncSession = useCallback(async () => {
    setLoading(true);
    const sessionActive = localStorage.getItem('oct-session') === 'active';
    const savedProfileStr = localStorage.getItem('oct-profile');
    const explicitlyLoggedOut = localStorage.getItem('oct-logged-out') === 'true';

    let targetEmail = "";
    let targetUser: User | null = null;

    if (sessionActive && savedProfileStr) {
      localStorage.removeItem('oct-logged-out');
      try {
        const profile = JSON.parse(savedProfileStr);
        if (profile && profile.email) {
          targetEmail = profile.email.toLowerCase();
          const uid = targetEmail.replace(/[^a-zA-Z0-9_.-]/g, "_");
          targetUser = {
            uid,
            email: profile.email,
            displayName: profile.name || profile.email.split('@')[0].toUpperCase()
          };
        }
      } catch (e) {
        console.error("[AuthContext] Error parsing saved profile:", e);
      }
    } else if (!explicitlyLoggedOut) {
      // Auto-login Default Mock User A if no active session exists to prevent blank/locked states
      const defaultEmail = "onectrades@gmail.com";
      const defaultUid = defaultEmail.toLowerCase().replace(/[^a-zA-Z0-9_.-]/g, "_");
      targetUser = {
        uid: defaultUid,
        email: defaultEmail,
        displayName: "ONEC TRADES"
      };
      targetEmail = defaultEmail.toLowerCase();
      
      const defaultProfile = { email: defaultEmail, name: "ONEC TRADES" };
      localStorage.setItem('oct-profile', JSON.stringify(defaultProfile));
      localStorage.setItem('oct-session', 'active');
      localStorage.setItem('oct-session-expiry', (Date.now() + 1000 * 60 * 60 * 24).toString());
    }

    activeEmailRef.current = targetEmail || null;

    if (targetUser && targetEmail && db) {
      setCurrentUser(targetUser);

      // Load challenge data from Firestore collection path: /users/{userId}/challenges/30day
      try {
        const docRef = doc(db, 'users', targetUser.uid, 'challenges', '30day');
        const docSnap = await getDoc(docRef);
        
        // Guard against race conditions
        if (activeEmailRef.current === targetEmail) {
          if (docSnap.exists()) {
            setChallengeData(docSnap.data() as ChallengeData);
          } else {
            // Default blank structure if no data exists, save directly to Firestore
            const defaultData: ChallengeData = {
              challengeDays: {},
              challengeStartDate: new Date().toISOString().split("T")[0]
            };
            await setDoc(docRef, defaultData);
            if (activeEmailRef.current === targetEmail) {
              setChallengeData(defaultData);
            }
          }
        }
      } catch (err) {
        console.error("Error reading Firestore challenge data:", err);
        if (activeEmailRef.current === targetEmail) {
          setChallengeData({
            challengeDays: {},
            challengeStartDate: new Date().toISOString().split("T")[0]
          });
        }
        // Catch and report with standardized JSON format
        try {
          handleFirestoreError(err, OperationType.GET, `users/${targetUser.uid}/challenges/30day`);
        } catch {}
      }
    } else {
      setCurrentUser(null);
      setChallengeData(null);
    }
    setLoading(false);
  }, []);

  // Monitor localStorage to synchronize session on load and updates
  useEffect(() => {
    syncSession();
    // Set up storage listener to stay synced across tabs or local changes
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
    };
  }, [syncSession]);

  const saveChallengeData = async (newDays: Record<number, "done" | "rest">, newStartDate: string) => {
    if (!currentUser || !currentUser.email || !db) return;
    const targetEmail = currentUser.email.toLowerCase();
    try {
      const data: ChallengeData = {
        challengeDays: newDays,
        challengeStartDate: newStartDate
      };
      
      const docRef = doc(db, 'users', currentUser.uid, 'challenges', '30day');
      await setDoc(docRef, data);
      
      // Ensure we don't apply state updates if the user has switched during save
      if (activeEmailRef.current === targetEmail) {
        setChallengeData(data);
      }
    } catch (error) {
      console.error("Error saving challenge data to Firestore:", error);
      try {
        handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}/challenges/30day`);
      } catch {}
    }
  };

  const signOutUser = async () => {
    activeEmailRef.current = null;
    localStorage.setItem('oct-logged-out', 'true');
    localStorage.removeItem('oct-profile');
    localStorage.removeItem('oct-session');
    localStorage.removeItem('oct-session-expiry');
    setCurrentUser(null);
    setChallengeData(null);
    // Dispatch event to sync App.tsx state
    window.dispatchEvent(new Event('storage'));
  };

  const signInUser = async (email: string, pass: string): Promise<User | null> => {
    localStorage.removeItem('oct-logged-out');
    const targetEmail = email.toLowerCase();
    const uid = targetEmail.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const name = email.split('@')[0].toUpperCase();
    const user: User = {
      uid,
      email,
      displayName: name
    };

    activeEmailRef.current = targetEmail;
    localStorage.setItem('oct-profile', JSON.stringify({ email, name }));
    localStorage.setItem('oct-session', 'active');
    localStorage.setItem('oct-session-expiry', (Date.now() + 1000 * 60 * 60 * 24).toString());

    setCurrentUser(user);

    if (db) {
      try {
        const docRef = doc(db, 'users', uid, 'challenges', '30day');
        const docSnap = await getDoc(docRef);
        if (activeEmailRef.current === targetEmail) {
          if (docSnap.exists()) {
            setChallengeData(docSnap.data() as ChallengeData);
          } else {
            const defaultData: ChallengeData = {
              challengeDays: {},
              challengeStartDate: new Date().toISOString().split("T")[0]
            };
            await setDoc(docRef, defaultData);
            if (activeEmailRef.current === targetEmail) {
              setChallengeData(defaultData);
            }
          }
        }
      } catch (err) {
        console.error("Error fetching challenge on sign-in from Firestore:", err);
        if (activeEmailRef.current === targetEmail) {
          setChallengeData({
            challengeDays: {},
            challengeStartDate: new Date().toISOString().split("T")[0]
          });
        }
        try {
          handleFirestoreError(err, OperationType.GET, `users/${uid}/challenges/30day`);
        } catch {}
      }
    }

    // Dispatch event to sync App.tsx state
    window.dispatchEvent(new Event('storage'));
    return user;
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, challengeData, setChallengeData, saveChallengeData, signOutUser, signInUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
