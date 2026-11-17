// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, setLogLevel, disableNetwork, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const hasRealFirebaseConfig = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== "AIzaSyDummyKeyForBuildVerification000" &&
  !process.env.NEXT_PUBLIC_FIREBASE_API_KEY.includes("Dummy")
);

// Silence Firestore connection logs when backend is not configured
try {
  setLogLevel('silent');
} catch {
  // Ignore
}

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDummyKeyForBuildVerification000",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "localhost",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-sistempre",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth: any;
try {
  auth = getAuth(app);
} catch {
  auth = {} as any;
}

let db: any;
try {
  db = getFirestore(app);
  if (!hasRealFirebaseConfig && typeof window !== 'undefined') {
    disableNetwork(db).catch(() => {});
  }
} catch {
  db = {} as any;
}

let storage: any;
try {
  storage = getStorage(app);
} catch {
  storage = null;
}

if (hasRealFirebaseConfig && typeof window !== 'undefined' && db && typeof enableIndexedDbPersistence === 'function') {
  try {
    enableIndexedDbPersistence(db).catch(() => {});
  } catch {
    // Ignore persistence errors in unsupported environments
  }
}

let microsoftProvider: any;
let googleProvider: any;
try {
  microsoftProvider = new OAuthProvider('microsoft.com');
  googleProvider = new GoogleAuthProvider();
} catch {
  microsoftProvider = {} as any;
  googleProvider = {} as any;
}

export { app, auth, db, storage, microsoftProvider, googleProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword };
