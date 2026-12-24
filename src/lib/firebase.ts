import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type Auth } from 'firebase/auth';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseClientConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

function getClientAuth(): Auth {
  if (!isFirebaseClientConfigured) {
    throw new Error('Google Sign-In is not configured. Please use your email and password.');
  }
  if (!cachedApp) {
    cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  return cachedAuth;
}

export async function signInWithGoogle(): Promise<string> {
  const authInstance = getClientAuth();
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(authInstance, provider);
  return credential.user.getIdToken();
}

export async function firebaseLogOut(): Promise<void> {
  if (!cachedAuth) return;
  await signOut(cachedAuth);
}
