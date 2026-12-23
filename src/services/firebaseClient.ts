import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Firestore, getFirestore } from 'firebase/firestore';

const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const firebaseWebConfig = {
  apiKey:
    metaEnv.VITE_FIREBASE_API_KEY ||
    'AIzaSyDUpqANRYwR9eQEAiQ28wQZ9oUKceAt1tA',
  authDomain:
    metaEnv.VITE_FIREBASE_AUTH_DOMAIN ||
    'dea-aliif.firebaseapp.com',
  projectId:
    metaEnv.VITE_FIREBASE_PROJECT_ID ||
    'dea-aliif',
  storageBucket: 'dea-aliif.firebasestorage.app',
  messagingSenderId: '532356845923',
  appId: '1:532356845923:web:f7902d52c70b434fb50356',
};

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (cachedApp) return cachedApp;
  cachedApp =
    getApps().length > 0 ? getApps()[0] : initializeApp(firebaseWebConfig);
  return cachedApp;
}

export function getFirestoreDb(): Firestore {
  if (cachedDb) return cachedDb;
  cachedDb = getFirestore(getFirebaseApp());
  return cachedDb;
}
