// ─────────────────────────────────────────────────────────────────────────────
// Firebase Web SDK — Admin site initialisation
//
// Same Firebase project as the game app (fleet-n-grid).
// Config is committed here since this is a public static site; Firebase
// security is enforced via Auth custom claims + Firestore rules.
// ─────────────────────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  connectFirestoreEmulator,
} from 'firebase/firestore';
import {
  getFunctions,
  connectFunctionsEmulator,
  httpsCallable,
} from 'firebase/functions';

const firebaseConfig = {
  apiKey:            'AIzaSyDa-F7sPdz4hhmGoNED2Hoo6FjTATf5KJI',
  authDomain:        'fleet-n-grid.firebaseapp.com',
  databaseURL:       'https://fleet-n-grid-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId:         'fleet-n-grid',
  storageBucket:     'fleet-n-grid.firebasestorage.app',
  messagingSenderId: '550338317637',
  appId:             '1:550338317637:web:5b0a52104cb7aff7c7822c',
  measurementId:     'G-NK0V016CC7',
};

export const app  = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
export const fns  = getFunctions(app, 'asia-southeast1');

// ── Connect to emulators when USE_EMULATOR=true in .env.local ────────────────
if (import.meta.env.VITE_USE_EMULATOR === 'true') {
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectFunctionsEmulator(fns, 'localhost', 5001);
  console.info('[firebase] Using local emulators');
}

// ── Auth helpers ──────────────────────────────────────────────────────────────

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOut(): Promise<void> {
  await fbSignOut(auth);
}

export { onAuthStateChanged };
export type { User };

// ── Callable CF helper ────────────────────────────────────────────────────────

export function callFn<TInput = unknown, TOutput = unknown>(name: string) {
  return httpsCallable<TInput, TOutput>(fns, name);
}
