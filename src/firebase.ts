import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, setLogLevel } from 'firebase/firestore';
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

// Silence verbose connection warnings in console by setting log level to error
try {
  setLogLevel('error');
} catch (e) {
  console.warn("Could not set Firestore log level:", e);
}

// Initializing Services with the correct configuration, long-polling, and database reference
export const db = app ? initializeFirestore(app, {
  experimentalForceLongPolling: true
}, firebaseConfig.firestoreDatabaseId) : null;

export const auth = app ? getAuth(app) : null;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default app;

