import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const E = import.meta.env;
export const configured = !!E.VITE_FIREBASE_API_KEY && !!E.VITE_FIREBASE_PROJECT_ID;
const app = initializeApp({
  apiKey: E.VITE_FIREBASE_API_KEY || 'missing', authDomain: E.VITE_FIREBASE_AUTH_DOMAIN, projectId: E.VITE_FIREBASE_PROJECT_ID || 'missing',
  storageBucket: E.VITE_FIREBASE_STORAGE_BUCKET, messagingSenderId: E.VITE_FIREBASE_MESSAGING_SENDER_ID, appId: E.VITE_FIREBASE_APP_ID,
});
export const auth = getAuth(app);
export const db = getFirestore(app);
