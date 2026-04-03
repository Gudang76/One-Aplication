import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// This file will be updated with real config after set_up_firebase succeeds
const firebaseConfig = {
  apiKey: "PLACEHOLDER",
  authDomain: "PLACEHOLDER",
  projectId: "PLACEHOLDER",
  storageBucket: "PLACEHOLDER",
  messagingSenderId: "PLACEHOLDER",
  appId: "PLACEHOLDER"
};

// Try to load from the config file if it exists
let config = firebaseConfig;
try {
  // @ts-ignore
  const appletConfig = await import('../firebase-applet-config.json');
  config = appletConfig.default || appletConfig;
} catch (e) {
  console.warn('Firebase config file not found, using placeholders');
}

const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
