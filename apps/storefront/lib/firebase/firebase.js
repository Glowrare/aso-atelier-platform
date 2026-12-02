import { initializeApp, getApps } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Emulator mode must never accidentally use a real Firebase project.
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true' &&
    !firebaseConfig.projectId?.startsWith('demo-')) {
  throw new Error('Firebase emulator mode requires a demo- project ID');
}

const firebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);

if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true') {
  // Each server bundle has its own copy of the Firebase SDK. A shared flag
  // made the second copy skip the emulator and read an empty project.
  if (!auth.emulatorConfig) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9199', { disableWarnings: true });
  }
  try {
    connectFirestoreEmulator(db, '127.0.0.1', 8180);
  } catch (error) {
    const message = String(error?.message || error);
    if (!message.includes('already been started')) throw error;
  }
}
