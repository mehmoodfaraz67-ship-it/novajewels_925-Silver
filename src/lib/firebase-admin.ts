import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';

const projectId =
  process.env['FIREBASE_PROJECT_ID']?.trim() ||
  process.env['GOOGLE_CLOUD_PROJECT']?.trim() ||
  process.env['GCLOUD_PROJECT']?.trim() ||
  '';

let adminAuthInstance: Auth | null = null;

if (projectId) {
  try {
    const adminApp = getApps().length ? getApp() : initializeApp({ projectId });
    adminAuthInstance = getAuth(adminApp);
  } catch (err) {
    console.warn('Firebase Admin SDK initialization skipped:', err);
  }
}

export const adminAuth = adminAuthInstance;
