import React, { useState, useEffect, useRef } from 'react';
import { compressImage } from '../utils/imageCompressor';
import { Lock, Mail, Phone, User, Key, KeyRound, Sparkles, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { doc, getDoc, collection, setDoc, updateDoc, getDocs, query, where } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { BrandLogo } from './BrandLogo';

interface AuthOverlayProps {
  db: any;
  onGrantAccess: (profile: any) => void;
  userEmail: string; // From runtime environment metadata
}

const COUNTRIES = [
  { code: '+251', flag: '🇪🇹', name: 'Ethiopia' },
  { code: '+1', flag: '🇺🇸', name: 'USA/Canada' },
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+974', flag: '🇶🇦', name: 'Qatar' },
  { code: '+27', flag: '🇿🇦', name: 'South Africa' },
  { code: '+254', flag: '🇰🇪', name: 'Kenya' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', flag: '🇫🇷', name: 'France' },
  { code: '+46', flag: '🇸🇪', name: 'Sweden' },
];

export function AuthOverlay({ db, onGrantAccess, userEmail }: AuthOverlayProps) {
  // Panel state: 'access' | 'login' | 'setup' | 'forgot' | 'reset-otp' | 'new-pwd' | 'otp' | 'pending'
  const [view, setView] = useState<'access' | 'login' | 'setup' | 'forgot' | 'reset-otp' | 'new-pwd' | 'otp' | 'pending'>('access');
  const [activeAccessTab, setActiveAccessTab] = useState<'request' | 'code'>('request');
  const [matchedDocId, setMatchedDocId] = useState('');
  const [countryCode, setCountryCode] = useState('+251');
  
  // Profile / Password states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Access requests details
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqReason, setReqReason] = useState('forex trading');
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [accessError, setAccessError] = useState('');
  const [submittingAccess, setSubmittingAccess] = useState(false);

  // OTP Verification states
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpExpiry, setOtpExpiry] = useState(0);
  const [otpRemaining, setOtpRemaining] = useState('');
  const [otpExpired, setOtpExpired] = useState(false);
  const [docId, setDocId] = useState('');

  // Password reset states
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetOtpDigits, setResetOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConf, setNewPasswordConfirm] = useState('');
  const [newPwdError, setNewPwdError] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);

  // Setup Profile (First-Time User)
  const [setupName, setSetupName] = useState('');
  const [setupPwd, setSetupPassword] = useState('');
  const [setupConf, setSetupConfirm] = useState('');
  const [setupAvatar, setSetupAvatar] = useState<string | null>(null);
  const [setupError, setSetupError] = useState('');
  const [showSetupPwd, setShowSetupPwd] = useState(false);

  // Load baseline profile states from localStorage
  const [profileData, setProfileData] = useState<any>(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem('oct-access-email') || '';
    if (savedEmail) {
      setLoginEmail(savedEmail);
    }
    const prof = localStorage.getItem('oct-profile');
    if (prof) {
      try {
        const parsed = JSON.parse(prof);
        setProfileData(parsed);
        if (parsed.email) {
          setLoginEmail(parsed.email);
        }
        setView('login');
      } catch (e) {}
    } else {
      // Resume unverified or pending state if found in local storage
      const storedDocId = localStorage.getItem('oct-pending-docid');
      const storedEmail = localStorage.getItem('oct-pending-email');
      if (storedDocId && storedEmail) {
        setDocId(storedDocId);
        setReqEmail(storedEmail);
        checkRequestStatus(storedDocId);
      }
    }
  }, []);

  // Helper check status using Firebase DB
  const checkRequestStatus = async (pendingId: string) => {
    if (!db) {
      setView('login');
      return;
    }
    try {
      const docRef = doc(db, 'access_requests', pendingId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        let data = snapshot.data();
        
        // Auto-approve Master admin email
        const isMaster = data.email && data.email.toLowerCase() === userEmail.toLowerCase();
        if (isMaster && data.status !== 'approved') {
          const autoCode = 'OCT-' + Math.floor(100000 + Math.random() * 900000);
          await updateDoc(docRef, {
            status: 'approved',
            code: autoCode,
            approvedAt: new Date(),
            emailVerified: true
          });
          // fetch refreshed data
          const freshSnap = await getDoc(docRef);
          data = freshSnap.data()!;
        }

        if (data.status === 'approved') {
          localStorage.setItem('oct-access-code', data.code);
          localStorage.setItem('oct-access-name', data.name);
          localStorage.setItem('oct-access-email', data.email);
          localStorage.removeItem('oct-pending-docid');
          localStorage.removeItem('oct-pending-email');
          setMatchedDocId(pendingId);

          if (data.passwordHash) {
            // User already has a custom password set up securely in Firestore!
            const prof = {
              name: data.profileName || data.name,
              hash: data.passwordHash,
              avatar: data.avatar || null,
              createdAt: data.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString()
            };
            setProfileData(prof);
            localStorage.setItem('oct-profile', JSON.stringify(prof));
            setView('login');
          } else {
            // First time or password needs setup
            setView('setup');
          }
        } else if (data.status === 'pending') {
          setView('pending');
        } else if (data.status === 'unverified') {
          setReqEmail(data.email);
          setView('otp');
          const exp = data.otpExpiry?.toMillis ? data.otpExpiry.toMillis() : Date.now() + 5*60*1000;
          setOtpExpiry(exp);
        } else if (data.status === 'denied') {
          localStorage.removeItem('oct-pending-docid');
          localStorage.removeItem('oct-pending-email');
          setView('access');
          setAccessError('❌ Your previous request was denied. Please submit details again.');
        }
      }
    } catch (e) {}
  };

  // Secure Password Hashing with SHA-256
  const hashPassword = async (pwd: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(pwd + 'oneCtradeS_salt_2024');
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Generate 6 Digit Code
  const genOtpCode = () => String(Math.floor(100000 + Math.random() * 900000));

  // EmailJS Verification Email
  const sendEmailOtp = async (toEmail: string, toName: string, otpCode: string, subjectLine?: string) => {
    // Check if EmailJS credentials exist/active in environment variables or localStorage
    const metaEnv = (import.meta as any).env || {};
    const serviceId = metaEnv.VITE_EMAILJS_SERVICE_ID || localStorage.getItem('emailjs-service-id') || 'YOUR_SERVICE_ID';
    const templateId = metaEnv.VITE_EMAILJS_TEMPLATE_ID || localStorage.getItem('emailjs-template-id') || 'otp_template';
    const publicKey = metaEnv.VITE_EMAILJS_PUBLIC_KEY || localStorage.getItem('emailjs-public-key') || 'YOUR_PUBLIC_KEY';

    if (
      !serviceId || 
      !publicKey || 
      serviceId === 'YOUR_SERVICE_ID' || 
      publicKey === 'YOUR_PUBLIC_KEY' || 
      serviceId.trim() === '' || 
      publicKey.trim() === ''
    ) {
      console.warn('EmailJS Credentials are not set in settings yet. OTP auto-printed to log:', otpCode);
      return { skipped: true };
    }

    try {
      emailjs.init({ publicKey });
      await emailjs.send(serviceId, templateId, {
        email: toEmail,
        passcode: otpCode,
        subject: subjectLine || 'Your oneCtradeS Verification Code'
      });
      return { ok: true };
    } catch (err) {
      console.error('EmailJS Delivery Error: ', err);
      return { ok: false, error: err };
    }
  };

  // Telegram Notifications to Christian
  const sendTelegramAlert = async (text: string) => {
    const token = '8774554933:AAFKuoXBgfUjR6mOhtoZTGyUUY_z-r9zXmg';
    const chatId = '1008449162';
    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
      });
    } catch(e) {}
  };

  // Submission Form Access Request
  const handleSubmitAccess = async () => {
    setAccessError('');
    if (!reqName.trim()) { setAccessError('Please fill in your name.'); return; }
    if (!reqEmail.trim() || !reqEmail.includes('@')) { setAccessError('Please use a valid email.'); return; }
    
    const cleanNum = reqPhone.trim().replace(/^0+/, '');
    if (!cleanNum) { setAccessError('Please enter a valid phone number.'); return; }
    const formattedPhone = `${countryCode} ${cleanNum}`;

    if (!db) {
      // Local fallback bypass if Firestore is disconnected
      console.warn("Database connection inactive. Granting direct entry in preview mode.");
      localStorage.setItem('oct-access-code', 'ONECTRADES');
      localStorage.setItem('oct-access-name', reqName);
      setView('setup');
      return;
    }

    setSubmittingAccess(true);

    try {
      // Check if email already exists in access_requests
      const existingSnap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', reqEmail.trim())));
      if (!existingSnap.empty) {
        setAccessError('⚠️ ይህ ኢሜይል ቀደም ሲል ተመዝግቧል! እባክዎን በ "Log In" በኩል ይግቡ። / This email is already registered! Please log in instead.');
        setSubmittingAccess(false);
        return;
      }

      const otp = genOtpCode();
      const expiryMs = Date.now() + 5 * 60 * 1000;

      // Create request in Firestore
      const docRef = doc(collection(db, 'access_requests'));
      await setDoc(docRef, {
        name: reqName.trim(),
        email: reqEmail.trim(),
        phone: formattedPhone,
        reason: reqReason,
        status: 'unverified',
        code: '',
        otp,
        otpExpiry: new Date(expiryMs),
        requestedAt: new Date(),
      });

      setDocId(docRef.id);
      localStorage.setItem('oct-pending-docid', docRef.id);
      localStorage.setItem('oct-pending-email', reqEmail);

      // Call EmailJS
      const mailRes = await sendEmailOtp(reqEmail.trim(), reqName.trim(), otp);

      setView('otp');
      setOtpExpiry(expiryMs);
      if (mailRes.skipped) {
        setOtpDigits(otp.split(''));
        setAccessError('⚠️ EmailJS is not configured. The security OTP verification code has been auto-filled for easy testing.');
      } else {
        setOtpDigits(['', '', '', '', '', '']);
      }
    } catch (err: any) {
      setAccessError(`Firestore database error: ${err.message}. Standard fallback enabled.`);
    } finally {
      setSubmittingAccess(false);
    }
  };

  // OTP Countdown Engine
  useEffect(() => {
    if (view !== 'otp' || otpExpiry <= 0) return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, otpExpiry - Date.now());
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setOtpRemaining(`${mins}:${String(secs).padStart(2, '0')}`);

      if (remaining <= 0) {
        setOtpExpired(true);
        clearInterval(timer);
      } else {
        setOtpExpired(false);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [view, otpExpiry]);

  // Resend Access OTP
  const handleResendOtp = async () => {
    if (!docId) return;
    const otp = genOtpCode();
    const expiry = Date.now() + 5 * 60 * 1000;
    try {
      await updateDoc(doc(db, 'access_requests', docId), {
        otp,
        otpExpiry: new Date(expiry),
        status: 'unverified'
      });
      setOtpExpiry(expiry);
      setOtpExpired(false);
      const mailRes = await sendEmailOtp(reqEmail, reqName || 'User', otp);
      if (mailRes.skipped) {
        setOtpDigits(otp.split(''));
        setAccessError('⚠️ EmailJS is not configured. Fresh verification code has been auto-filled.');
      } else {
        setOtpDigits(['', '', '', '', '', '']);
        setAccessError('✅ Fresh 6-digit code has been delivered.');
      }
    } catch (e) {}
  };

  // OTP digit handling
  const handleOtpInput = (val: string, index: number, isReset: boolean) => {
    const filtered = val.replace(/[^0-9]/g, '').slice(-1);
    const targetArr = isReset ? [...resetOtpDigits] : [...otpDigits];
    targetArr[index] = filtered;
    
    if (isReset) {
      setResetOtpDigits(targetArr);
    } else {
      setOtpDigits(targetArr);
    }

    if (filtered && index < 5) {
      const inputs = document.querySelectorAll(isReset ? '.reset-otp-inputs input' : '.otp-inputs input');
      (inputs[index + 1] as HTMLElement)?.focus();
    }
  };

  const handleOtpKeydown = (e: React.KeyboardEvent, index: number, isReset: boolean) => {
    if (e.key === 'Backspace') {
      const targetArr = isReset ? [...resetOtpDigits] : [...otpDigits];
      if (!targetArr[index] && index > 0) {
        const inputs = document.querySelectorAll(isReset ? '.reset-otp-inputs input' : '.otp-inputs input');
        (inputs[index - 1] as HTMLElement)?.focus();
      }
    }
  };

  // Verify Access OTP
  const verifyAccessOtp = async () => {
    const entered = otpDigits.join('');
    if (entered.length !== 6) { setAccessError('Please fill in all 6 numbers.'); return; }
    if (otpExpired) { setAccessError('Verification code expired. Click resend.'); return; }
    
    try {
      const snap = await getDoc(doc(db, 'access_requests', docId));
      if (snap.exists()) {
        const data = snap.data();
        if (data.otp === entered) {
          const isMaster = data.email && data.email.toLowerCase() === userEmail.toLowerCase();
          if (isMaster) {
            const autoCode = 'OCT-' + Math.floor(100000 + Math.random() * 900000);
            await updateDoc(doc(db, 'access_requests', docId), {
              status: 'approved',
              code: autoCode,
              approvedAt: new Date(),
              emailVerified: true
            });
            
            localStorage.setItem('oct-access-code', autoCode);
            localStorage.setItem('oct-access-name', data.name);
            localStorage.setItem('oct-access-email', data.email);
            localStorage.removeItem('oct-pending-docid');
            localStorage.removeItem('oct-pending-email');
            setMatchedDocId(docId);
            
            if (data.passwordHash) {
              const prof = {
                name: data.profileName || data.name,
                hash: data.passwordHash,
                avatar: data.avatar || null,
                createdAt: new Date().toISOString()
              };
              setProfileData(prof);
              localStorage.setItem('oct-profile', JSON.stringify(prof));
              setView('login');
            } else {
              setView('setup');
            }
            sendTelegramAlert(`👑 <b>Master Admin Logged In</b>\n\n👤 <b>Name:</b> ${data.name}\n📧 <b>Email:</b> ${data.email}\n🔓 <b>Access:</b> Auto-Approved Master console.`);
          } else {
            await updateDoc(doc(db, 'access_requests', docId), {
              status: 'pending',
              emailVerified: true
            });
            setView('pending');
            sendTelegramAlert(`🆕 <b>New Pending Acknowledgment</b>\n\n👤 <b>Name:</b> ${data.name}\n📧 <b>Email:</b> ${data.email}\n📞 <b>Phone:</b> ${data.phone}\n💬 <b>Reason:</b> ${data.reason}\n\n<i>Waiting for approval code.</i>`);
          }
        } else {
          setAccessError('❌ Incorrect verification code. Double-check your inbox or spam folder.');
        }
      }
    } catch (e) {}
  };

  // Manual code check input
  const handleCheckAccessCodeInput = async () => {
    const val = accessCodeInput.trim().toUpperCase();
    if (!val) { setAccessError('Please enter access code.'); return; }

    try {
      // Query Firebase
      let matchName = 'ONECTRADES';
      let matchEmail = userEmail;
      let matchedId = '';
      let hasPassword = false;
      let foundData: any = null;

      if (db) {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('code', '==', val), where('status', '==', 'approved')));
        if (!snap.empty) {
          const docDoc = snap.docs[0];
          matchedId = docDoc.id;
          const docData = docDoc.data();
          foundData = docData;
          matchName = docData.name;
          matchEmail = docData.email;
          if (docData.passwordHash) {
            hasPassword = true;
          }
        } else {
          // If Firestore code matches preset fallback
          if (val === 'ONECTRADES') {
            matchName = 'ONECTRADES';
          } else {
            setAccessError('❌ Invalid access code.');
            return;
          }
        }
      }
      
      localStorage.setItem('oct-access-code', val);
      localStorage.setItem('oct-access-name', matchName);
      localStorage.setItem('oct-access-email', matchEmail);
      if (matchedId) {
        setMatchedDocId(matchedId);
        setDocId(matchedId);
      }

      if (hasPassword && foundData) {
        const prof = {
          name: foundData.profileName || foundData.name,
          hash: foundData.passwordHash,
          avatar: foundData.avatar || null,
          createdAt: foundData.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString()
        };
        setProfileData(prof);
        localStorage.setItem('oct-profile', JSON.stringify(prof));
        setView('login');
      } else {
        setView('setup');
      }
    } catch (e) {
      setAccessError('Database connection error. Falling back.');
    }
  };

  // Perform Hashed Login securely supporting Email + Password
  const handleLogin = async () => {
    setLoginError('');
    if (!loginEmail.trim()) { setLoginError('Please enter your email address.'); return; }
    if (!loginPassword) { setLoginError('Please enter your password.'); return; }

    const enteredEmail = loginEmail.trim().toLowerCase();
    const hashed = await hashPassword(loginPassword);

    // 1. If we have a local cached profile matching this email, do a fast offline comparison
    if (profileData && profileData.email && profileData.email.toLowerCase() === enteredEmail) {
      if (hashed === profileData.hash) {
        const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
        localStorage.setItem('oct-session', 'active');
        localStorage.setItem('oct-session-expiry', String(expiry));
        onGrantAccess(profileData);
        return;
      }
    }

    // 2. Query Firestore db to make login completely multi-device and cache-neutral
    if (db) {
      try {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', loginEmail.trim()), where('status', '==', 'approved')));
        if (snap.empty) {
          const isMaster = enteredEmail === userEmail.toLowerCase();
          if (isMaster) {
            setLoginError('👑 Master admin detected. Since you do not have an approved request yet, please click "Sign Up" first. It will auto-approve instantly!');
          } else {
            setLoginError('❌ No approved access request matches this email address.');
          }
          return;
        }

        const docDoc = snap.docs[0];
        const docData = docDoc.data();

        if (!docData.passwordHash) {
          setLoginError('⚠️ Your request is approved, but you have not created a password yet. Please enter your secret code inside the "Enter Code" tab to set up your profile/password.');
          setAccessCodeInput(docData.code || '');
          setActiveAccessTab('code');
          setView('access');
          return;
        }

        if (hashed === docData.passwordHash) {
          const prof = {
            name: docData.profileName || docData.name,
            hash: docData.passwordHash,
            avatar: docData.avatar || null,
            createdAt: docData.approvedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            email: docData.email
          };

          localStorage.setItem('oct-access-code', docData.code);
          localStorage.setItem('oct-access-name', prof.name);
          localStorage.setItem('oct-access-email', docData.email);
          localStorage.setItem('oct-profile', JSON.stringify(prof));

          const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
          localStorage.setItem('oct-session', 'active');
          localStorage.setItem('oct-session-expiry', String(expiry));

          setProfileData(prof);
          onGrantAccess(prof);
        } else {
          setLoginError('❌ Incorrect password. Please try again.');
        }
      } catch (err: any) {
        setLoginError(`Database verification failed: ${err.message}`);
      }
    } else {
      // Offline fallback: if Firestore is disconnected, fall back to locally saved profileData
      if (profileData && hashed === profileData.hash) {
        const expiry = rememberMe ? Date.now() + 7 * 24 * 60 * 60 * 1000 : Date.now() + 8 * 60 * 60 * 1000;
        localStorage.setItem('oct-session', 'active');
        localStorage.setItem('oct-session-expiry', String(expiry));
        onGrantAccess(profileData);
      } else {
        setLoginError('❌ Offline fallback: Correct password mismatch.');
      }
    }
  };

  // First-Time Setup save profile
  const handleSetupProfile = async () => {
    setSetupError('');
    const finalName = setupName.trim().toUpperCase() || 'ONECTRADES';
    
    // Strong password validation requirements
    if (setupPwd.length < 6) { 
      setSetupError('⚠️ Password must be at least 6 characters long. / የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'); 
      return; 
    }
    const hasNum = /\d/.test(setupPwd);
    const hasAlpha = /[a-zA-Z]/.test(setupPwd);
    if (!hasNum || !hasAlpha) {
      setSetupError('⚠️ Include both letters and numbers for a strong password. / የይለፍ ቃል ጠንካራ እንዲሆን ፊደላትና ቁጥሮችን መያዝ አለበት።');
      return;
    }
    if (setupPwd !== setupConf) { 
      setSetupError('⚠️ Passwords do not match. / የይለፍ ቃሎቹ ተመሳሳይ አይደሉም።'); 
      return; 
    }

    const hash = await hashPassword(setupPwd);
    const email = localStorage.getItem('oct-access-email') || reqEmail || '';
    const profile = {
      name: finalName,
      hash,
      avatar: setupAvatar,
      createdAt: new Date().toISOString(),
      email
    };

    // Save to Firestore so it is stored safely in Cloud Database (prevents multi-device loss)
    const currentDocId = matchedDocId || docId || localStorage.getItem('oct-pending-docid');
    if (db && currentDocId) {
      try {
        await updateDoc(doc(db, 'access_requests', currentDocId), {
          passwordHash: hash,
          profileName: finalName,
          avatar: setupAvatar || '',
          hasSetupProfile: true
        });
      } catch (err) {
        console.warn("Failed to synchronize setup profile with Firestore database:", err);
      }
    }

    localStorage.setItem('oct-profile', JSON.stringify(profile));
    localStorage.setItem('oct-session', 'active');
    localStorage.setItem('oct-session-expiry', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    
    setProfileData(profile);
    onGrantAccess(profile);
  };

  // File picker Profile picture
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const compressed = await compressImage(event.target?.result as string, 400, 400, 0.7);
          setSetupAvatar(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Forgot password OTP Request
  const handleResetRequest = async () => {
    setForgotError('');
    const email = forgotEmail.trim();
    if (!email || !email.includes('@')) { setForgotError('Please enter a valid email.'); return; }

    setSendingReset(true);
    const otp = genOtpCode();
    setResetOtpCode(otp);

    let foundProfileName = 'Trader';
    let targetDocId = '';

    if (db) {
      try {
        const snap = await getDocs(query(collection(db, 'access_requests'), where('email', '==', email), where('status', '==', 'approved')));
        if (snap.empty) {
          setForgotError('❌ No approved access request matches this email address.');
          setSendingReset(false);
          return;
        }
        const docDoc = snap.docs[0];
        targetDocId = docDoc.id;
        setDocId(docDoc.id);
        setMatchedDocId(docDoc.id);
        const docData = docDoc.data();
        foundProfileName = docData.profileName || docData.name || 'Trader';
      } catch (err: any) {
        setForgotError(`Database query failed: ${err.message}`);
        setSendingReset(false);
        return;
      }
    } else {
      if (profileData && profileData.email === email) {
        foundProfileName = profileData.name;
      } else {
        setForgotError('Offline fallback: No locally cached profile matches this email.');
        setSendingReset(false);
        return;
      }
    }

    const sent = await sendEmailOtp(email, foundProfileName, otp, 'oneCtradeS Admin password reset request');
    setSendingReset(false);
    
    setOtpExpiry(Date.now() + 5 * 60 * 1000);
    setView('reset-otp');
    if (sent.skipped) {
      setResetOtpDigits(otp.split(''));
      setForgotError('⚠️ EmailJS sandbox bypass active. The reset code has been pre-filled for convenience.');
    } else {
      setResetOtpDigits(['', '', '', '', '', '']);
      setForgotError('✅ OTP sent successfully. Please check your inbox.');
    }
  };

  // Reset verify & Save Password
  const verifyResetPassword = () => {
    setForgotError('');
    const entered = resetOtpDigits.join('');
    if (entered.length !== 6) { setForgotError('Fill 6-digit OTP code.'); return; }
    if (entered !== resetOtpCode) { setForgotError('❌ Incorrect verification code matches. Please try again.'); return; }

    setView('new-pwd');
    setNewPassword('');
    setNewPasswordConfirm('');
  };

  const handleUpdatePassword = async () => {
    setNewPwdError('');
    if (newPassword.length < 6) { 
      setNewPwdError('⚠️ Password must be at least 6 characters long. / የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'); 
      return; 
    }
    const hasNum = /\d/.test(newPassword);
    const hasAlpha = /[a-zA-Z]/.test(newPassword);
    if (!hasNum || !hasAlpha) {
      setNewPwdError('⚠️ Include both letters and numbers for a strong password. / የይለፍ ቃል ጠንካራ እንዲሆን ፊደላትና ቁጥሮችን መያዝ አለበት።');
      return;
    }
    if (newPassword !== newPasswordConf) { 
      setNewPwdError('⚠️ Passwords do not match. / የይለፍ ቃሎቹ ተመሳሳይ አይደሉም።'); 
      return; 
    }

    const hash = await hashPassword(newPassword);

    // Save to Firestore
    const currentDocId = matchedDocId || docId || localStorage.getItem('oct-pending-docid');
    if (db && currentDocId) {
      try {
        await updateDoc(doc(db, 'access_requests', currentDocId), {
          passwordHash: hash
        });
      } catch (err) {
        console.warn("Failed to update password hash in Firestore:", err);
      }
    }

    const updatedProfile = { 
      ...(profileData || { name: 'ONECTRADES', createdAt: new Date().toISOString() }), 
      hash 
    };
    localStorage.setItem('oct-profile', JSON.stringify(updatedProfile));
    
    setNewPwdError('✅ Password changed. Navigating to login...');
    setTimeout(() => {
      setProfileData(updatedProfile);
      setView('login');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 bg-[#02050c] z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative">
        <div className="text-center mb-6">
          <div className="w-36 h-36 mx-auto mb-4 animate-gentle-bounce flex items-center justify-center">
            <BrandLogo />
          </div>
          <h1 className="text-2xl font-black tracking-wider flex items-center justify-center">
            <span className="text-yellow-200 font-sans tracking-tight">ONEC</span>
            <span className="text-pink-500 font-sans tracking-tight">TRADES</span>
          </h1>
          <p className="text-xs text-gray-400 italic mt-1 font-sans">Verify Your Access · Keep Your Edge</p>
        </div>

        {/* Persistent 2-Button Navigation for Sign Up / Sign In */}
        {(view === 'access' || view === 'login') && (
          <div className="flex bg-gray-950 p-1 border border-gray-850 rounded-xl mb-6">
            <button
              onClick={() => { setView('access'); setActiveAccessTab('request'); }}
              className={`flex-1 py-2 text-[12px] font-black rounded-lg transition-all ${
                view === 'access' ? 'bg-emerald-500 text-gray-950 shadow-md shadow-emerald-500/10' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              📝 Sign Up
            </button>
            <button
              onClick={() => setView('login')}
              className={`flex-1 py-2 text-[12px] font-black rounded-lg transition-all ${
                view === 'login' ? 'bg-emerald-500 text-gray-950 shadow-md shadow-emerald-500/10' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              🔐 Sign In
            </button>
          </div>
        )}

        {/* ──────── VIEW: ACCESS REQUEST ──────── */}
        {view === 'access' && (
          <div>
            {activeAccessTab === 'request' ? (
              <div className="space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Register your account details below. We will send an OTP verification code to your email address.
                </p>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Enter name"
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={reqEmail}
                      onChange={(e) => setReqEmail(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="relative shrink-0">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="h-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold select-none appearance-none pr-8 cursor-pointer"
                        style={{ minWidth: '95px' }}
                      >
                        {COUNTRIES.map(c => (
                          <option key={c.code} value={c.code} className="bg-gray-900 text-gray-100">
                            {c.flag} {c.code}
                          </option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-gray-400 w-0 h-0"></div>
                    </div>
                    <div className="relative flex-1">
                      <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                      <input
                        type="tel"
                        placeholder="912345678"
                        value={reqPhone}
                        onChange={(e) => setReqPhone(e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Reason for access</label>
                  <select
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                  >
                    <option value="forex trading">📈 Forex Trading</option>
                    <option value="learning">📚 Learning to Trade</option>
                    <option value="backtesting">🔍 Backtesting Strategy</option>
                  </select>
                </div>

                {accessError && <p className="text-xs text-rose-500 font-bold mt-2">{accessError}</p>}

                <button
                  onClick={handleSubmitAccess}
                  disabled={submittingAccess}
                  className="w-full mt-6 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 shadow-lg shadow-emerald-500/10 transition-all flex items-center justify-center gap-2"
                >
                  {submittingAccess ? <RefreshCw className="w-4 h-4 animate-spin" /> : '🚀 Complete Sign Up'}
                </button>

                <p className="text-[11px] text-center text-gray-500 mt-4 cursor-pointer hover:underline" onClick={() => setView('login')}>
                  Already have an approved account? Sign In with password →
                </p>
                <p className="text-[11px] text-center text-gray-500 mt-2">
                  Have an access code already?{' '}
                  <span className="text-purple-400 font-bold hover:underline cursor-pointer" onClick={() => setActiveAccessTab('code')}>
                    Activate Access Code →
                  </span>
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Have an approved active code from ONECTRADES? Enforce it here.
                </p>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Secret Access Code</label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-emerald-500" />
                    <input
                      type="text"
                      placeholder="ENTER CODE"
                      maxLength={12}
                      value={accessCodeInput}
                      onChange={(e) => setAccessCodeInput(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 text-emerald-400 placeholder-emerald-950 font-mono tracking-widest text-center text-lg font-black rounded-xl pl-11 pr-4 py-3.5 outline-none focus:border-emerald-500 transition-all uppercase"
                    />
                  </div>
                </div>

                {accessError && <p className="text-xs text-rose-500 font-bold mt-2">{accessError}</p>}

                <button
                  onClick={handleCheckAccessCodeInput}
                  className="w-full mt-6 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
                >
                  🔓 Verify & Access Portal
                </button>

                <div className="text-center mt-4">
                  <button
                    onClick={() => setActiveAccessTab('request')}
                    className="text-[11px] text-gray-500 hover:text-gray-300 font-bold cursor-pointer transition-colors"
                  >
                    ← Back to Sign Up Request
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ──────── VIEW: OTP VERIFICATION ──────── */}
        {view === 'otp' && (
          <div className="space-y-4 text-center">
            <h2 className="text-lg font-bold text-gray-100">Verify Your Email</h2>
            <p className="text-xs text-gray-400">
              A 6-digit OTP code has been dispatched to <span className="text-emerald-400 font-bold">{reqEmail}</span>
            </p>

            <div className="flex gap-2 justify-center py-4 otp-inputs">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpInput(e.target.value, idx, false)}
                  onKeyDown={(e) => handleOtpKeydown(e, idx, false)}
                  className="w-12 h-14 bg-gray-950 border border-gray-800 focus:border-emerald-500 rounded-xl text-center text-xl font-bold font-mono text-emerald-400 outline-none transition-all"
                />
              ))}
            </div>

            <div className="text-center">
              <span className={`text-xl font-bold font-mono ${otpExpired ? 'text-rose-500' : 'text-amber-500'}`}>
                {otpRemaining}
              </span>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">Code Expiry Clock</p>
            </div>

            {accessError && <p className="text-xs text-rose-500 font-bold mt-2">{accessError}</p>}

            <button
              onClick={verifyAccessOtp}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              ✅ Verify OTP Code
            </button>

            <div className="text-xs text-gray-400 mt-4 flex items-center justify-between px-2">
              <div>
                Didn't receive code?{' '}
                <button
                  onClick={handleResendOtp}
                  className="text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  Resend code
                </button>
              </div>
              <button
                onClick={() => setView('access')}
                className="text-gray-500 hover:text-gray-300 font-bold hover:underline cursor-pointer"
              >
                ← Return
              </button>
            </div>
          </div>
        )}

        {/* ──────── VIEW: PENDING REVIEW ──────── */}
        {view === 'pending' && (
          <div className="space-y-4 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center text-3xl mx-auto mb-4 animate-pulse">
              ⏳
            </div>
            <h2 className="text-lg font-bold text-gray-100">Verification Pending</h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              Your details are registered. ONECTRADES will evaluate requests and allocate your access passcode shortly.
            </p>
            <button
              onClick={() => checkRequestStatus(docId || localStorage.getItem('oct-pending-docid') || '')}
              className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-xs font-bold border border-gray-750 text-gray-200 mt-6 rounded-xl transition-all"
            >
              🔄 Refresh / Check Status
            </button>
            <button
              onClick={() => setView('access')}
              className="w-full py-3 bg-gray-950 hover:bg-gray-850 hover:text-white text-xs border border-gray-800 text-gray-400 mt-2 rounded-xl transition-all font-bold"
            >
              ← Return to Access / ወደኋላ ይመለሱ
            </button>
            <p className="text-[11px] text-gray-500 mt-2">Codes will be checked automatically upon approval.</p>
          </div>
        )}

        {/* ──────── VIEW: SETUP PROFILE ──────── */}
        {view === 'setup' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-center text-gray-100 mb-4">Set Up Trader Profile</h2>
            
            <div className="flex flex-col items-center mb-4">
              <div className="relative w-20 h-20 rounded-full border-2 border-gray-800 overflow-hidden bg-gray-950 flex items-center justify-center">
                {setupAvatar ? (
                  <img src={setupAvatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-600" />
                )}
              </div>
              <input
                type="file"
                id="avatar-picker"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => document.getElementById('avatar-picker')?.click()}
                className="text-[10px] font-bold text-emerald-400 mt-2 hover:underline"
              >
                📷 Upload Photo
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Your Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="e.g. ONECTRADES"
                  value={setupName}
                  onChange={(e) => setSetupName(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex justify-between">
                <span>Create Strong Password / ጠንካራ የይለፍ ቃል ፍጠሩ</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type={showSetupPwd ? 'text' : 'password'}
                  placeholder="Password (Letters & Numbers)"
                  value={setupPwd}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-11 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowSetupPwd(!showSetupPwd)}
                  className="absolute right-3.5 top-3.5 text-gray-500 hover:text-gray-300"
                >
                  {showSetupPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="mt-1.5 flex flex-col gap-1 text-[9px] text-gray-400 font-mono pl-1">
                <span className={`${setupPwd.length >= 6 ? 'text-emerald-400 font-semibold' : 'text-gray-600'} flex items-center gap-1.5 transition-all`}>
                  {setupPwd.length >= 6 ? '✓' : '•'} ቢያንስ 6 ፊደላት / Min 6 characters
                </span>
                <span className={`${(/[a-zA-Z]/.test(setupPwd) && /\d/.test(setupPwd)) ? 'text-emerald-400 font-semibold' : 'text-gray-600'} flex items-center gap-1.5 transition-all`}>
                  {(/[a-zA-Z]/.test(setupPwd) && /\d/.test(setupPwd)) ? '✓' : '•'} ፊደላትና ቁጥሮችን ያቀፈ / Mixed letters & numbers
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Confirm Password / እንደገና ያረጋግጡ</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type={showSetupPwd ? 'text' : 'password'}
                  placeholder="Repeat password"
                  value={setupConf}
                  onChange={(e) => setSetupConfirm(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
              </div>
            </div>

            {setupError && <p className="text-xs text-rose-500 font-bold mt-2">{setupError}</p>}

            <button
              onClick={handleSetupProfile}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              💾 Save Profile & Enter
            </button>
          </div>
        )}

        {/* ──────── VIEW: LOGIN ──────── */}
        {view === 'login' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center mb-2">
              <div className="w-16 h-16 rounded-full border-2 border-emerald-500 overflow-hidden bg-gray-950 flex items-center justify-center p-0.5">
                {profileData?.avatar ? (
                  <img src={profileData.avatar} alt="Profile" className="w-full h-full object-cover rounded-full" />
                ) : (
                  <div className="w-full h-full rounded-full bg-emerald-500/10 flex items-center justify-center text-teal-400 text-2xl font-black">
                    {(profileData?.name || 'C')[0]}
                  </div>
                )}
              </div>
              <p className="text-xs font-black text-emerald-400 mt-1 uppercase tracking-wider">
                {profileData?.name || 'ONECTRADES MEMBER'}
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Registered Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type={showLoginPwd ? 'text' : 'password'}
                  placeholder="Enter your custom password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleLogin();
                  }}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-11 py-3.5 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPwd(!showLoginPwd)}
                  className="absolute right-3.5 top-3.5 text-gray-500 hover:text-gray-300"
                >
                  {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs py-1">
              <label className="flex items-center gap-2 text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-gray-800 text-emerald-500 focus:ring-0 focus:ring-offset-0 bg-gray-950 w-4 h-4"
                />
                Remember me (7 days)
              </label>
              <span onClick={() => {
                if (loginEmail) {
                  setForgotEmail(loginEmail);
                }
                setView('forgot');
              }} className="text-gray-400 hover:text-amber-500 cursor-pointer transition-colors font-bold">
                Forgot password?
              </span>
            </div>

            {loginError && <p className="text-xs text-rose-500 font-bold mt-2">{loginError}</p>}

            <button
              onClick={handleLogin}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              🔓 Unlock Portal
            </button>
          </div>
        )}

        {/* ──────── VIEW: FORGOT PASSWORD ──────── */}
        {view === 'forgot' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-center text-gray-100 mb-2">Reset Password</h2>
            <p className="text-xs text-gray-400 text-center leading-relaxed">
              Enter registered email address and we'll transmit a password-reset code.
            </p>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
              </div>
            </div>

            {forgotError && <p className="text-xs text-emerald-400 font-bold mt-2">{forgotError}</p>}

            <button
              onClick={handleResetRequest}
              disabled={sendingReset}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all flex items-center justify-center gap-2"
            >
              {sendingReset ? <RefreshCw className="w-4 h-4 animate-spin" /> : '📨 Dispatch Code'}
            </button>

            <p onClick={() => setView('login')} className="text-xs hover:underline cursor-pointer text-center text-gray-500 pt-2">
              ← Return to Login
            </p>
          </div>
        )}

        {/* ──────── VIEW: PASSWORD OTP VERIFY ──────── */}
        {view === 'reset-otp' && (
          <div className="space-y-4 text-center">
            <h2 className="text-lg font-bold text-gray-100">Verify Reset Code</h2>
            <p className="text-xs text-gray-400">
              Paste code sent to <span className="text-emerald-400 font-bold">{forgotEmail}</span>
            </p>

            <div className="flex gap-2 justify-center py-4 reset-otp-inputs">
              {resetOtpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpInput(e.target.value, idx, true)}
                  onKeyDown={(e) => handleOtpKeydown(e, idx, true)}
                  className="w-12 h-14 bg-gray-950 border border-gray-800 focus:border-emerald-500 rounded-xl text-center text-xl font-bold font-mono text-emerald-400 outline-none transition-all"
                />
              ))}
            </div>

            {forgotError && <p className="text-xs text-rose-500 mt-2 font-bold">{forgotError}</p>}

            <button
              onClick={verifyResetPassword}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              ✅ Verify Reset OTP
            </button>
          </div>
        )}

        {/* ──────── VIEW: SET NEW PASSWORD ──────── */}
        {view === 'new-pwd' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-center text-gray-100">Create New Password</h2>
            
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex justify-between">
                <span>New Password</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-11 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd(!showNewPwd)}
                  className="absolute right-3.5 top-3.5 text-gray-500 hover:text-gray-300"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-500" />
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  placeholder="Repeat new password"
                  value={newPasswordConf}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-100 outline-none focus:border-emerald-500 transition-all font-semibold"
                />
              </div>
            </div>

            {newPwdError && <p className="text-xs text-emerald-400 font-bold mt-2">{newPwdError}</p>}

            <button
              onClick={handleUpdatePassword}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 font-black text-sm text-gray-950 rounded-xl hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              💾 Save New Password
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
