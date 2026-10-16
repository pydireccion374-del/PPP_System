// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, serverTimestamp, query, orderBy, where, getCountFromServer, enableIndexedDbPersistence } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDummyKeyForBuildVerification000",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "sistemadeppp.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "sistemadeppp",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "sistemadeppp.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000"
};

// Initialize Firebase only if it hasn't been initialized yet
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth: any;
try {
  auth = getAuth(app);
} catch (err) {
  console.warn("Failed to initialize Firebase Auth:", err);
  auth = {} as any;
}

let db: any;
try {
  db = getFirestore(app);
} catch (err) {
  console.warn("Failed to initialize Firestore:", err);
  db = {} as any;
}

if (typeof window !== 'undefined' && db && typeof enableIndexedDbPersistence === 'function') {
  try {
    enableIndexedDbPersistence(db).catch((err) => {
      console.warn("Firestore persistence notice:", err?.message || err);
    });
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

export { app, auth, db, microsoftProvider, googleProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword };
