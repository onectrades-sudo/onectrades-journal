import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Configuration parameters provisioned specifically for the OneCTrades trading journal project
const firebaseConfig = {
  apiKey: "AIzaSyARthqaK-K3yGpVAe2K5Pd-2JQr6_5dCA0",
  authDomain: "onectrades-data.firebaseapp.com",
  projectId: "onectrades-data",
  storageBucket: "onectrades-data.firebasestorage.app",
  messagingSenderId: "596915290764",
  appId: "1:596915290764:web:780427be62378a4e8e71a9",
  firestoreDatabaseId: "ai-studio-b35604eb-32cf-4508-a5dd-e6292d959e87"
};

let app;
try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
} catch (error) {
  console.error("Firebase initialization failed:", error);
}

// Initializing Services with the correct configuration and database reference
export const db = app ? getFirestore(app, firebaseConfig.firestoreDatabaseId) : null;
export const auth = app ? getAuth(app) : null;
export default app;
