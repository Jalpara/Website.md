import "server-only";
import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function getFirebaseAdminConfig() {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  return {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey,
  };
}

export function hasFirebaseAdminConfig() {
  const config = getFirebaseAdminConfig();

  return Boolean(config.projectId && config.clientEmail && config.privateKey);
}

export function getFirebaseAdminDatabaseId() {
  const databaseId = process.env.FIREBASE_DATABASE_ID?.trim();

  return databaseId ? databaseId : undefined;
}

function getFirebaseAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const config = getFirebaseAdminConfig();

  return initializeApp({
    credential: cert({
      projectId: config.projectId,
      clientEmail: config.clientEmail,
      privateKey: config.privateKey,
    }),
  });
}

export function getFirebaseAdminAuth() {
  return getAuth(getFirebaseAdminApp());
}

export function getFirebaseAdminDb() {
  const app = getFirebaseAdminApp();
  const databaseId = getFirebaseAdminDatabaseId();

  return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}
