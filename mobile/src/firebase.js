import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const E = process.env;
const cfg = {
  apiKey: E.EXPO_PUBLIC_FIREBASE_API_KEY || 'missing',
  authDomain: E.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: E.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'missing',
  storageBucket: E.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: E.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: E.EXPO_PUBLIC_FIREBASE_APP_ID,
};
export const firebaseConfigured = !!E.EXPO_PUBLIC_FIREBASE_API_KEY && !!E.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
export const API_BASE = (E.EXPO_PUBLIC_API_BASE || '').replace(/\/$/, '');

const app = getApps().length ? getApps()[0] : initializeApp(cfg);
let auth;
try { auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }); }
catch { auth = getAuth(app); }
export { auth };
export const db = getFirestore(app);
