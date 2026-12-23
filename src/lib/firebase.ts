"use client";

import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
import {
  Auth,
  GoogleAuthProvider,
  OAuthProvider,
  getAuth,
} from "firebase/auth";
import { Firestore, getFirestore } from "firebase/firestore";
import { AuthProviderId } from "@/types/founderlens";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;
let microsoftProvider: OAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  googleProvider = new GoogleAuthProvider();
  googleProvider.addScope("email");
  googleProvider.addScope("profile");
  googleProvider.setCustomParameters({ prompt: "select_account" });

  microsoftProvider = new OAuthProvider("microsoft.com");
  microsoftProvider.addScope("openid");
  microsoftProvider.addScope("profile");
  microsoftProvider.addScope("email");
  microsoftProvider.addScope("User.Read");
  microsoftProvider.setCustomParameters({
    prompt: "select_account",
    tenant: process.env.NEXT_PUBLIC_MICROSOFT_TENANT_ID || "common",
  });
}

export { app, auth, db, googleProvider, microsoftProvider };

export function detectProviderFromFirebase(
  providerId?: string | null
): AuthProviderId {
  if (providerId?.toLowerCase().includes("microsoft")) {
    return "microsoft";
  }
  return "google";
}

export function formatProviderLabel(provider: AuthProviderId): string {
  return provider === "microsoft" ? "Microsoft OAuth" : "Google OAuth";
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: string }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Sign-in window was closed before completing authentication.";
    case "auth/cancelled-popup-request":
      return "Another sign-in request is already open.";
    case "auth/popup-blocked":
      return "Your browser blocked the OAuth popup. Allow popups or try again.";
    case "auth/operation-not-allowed":
      return "This OAuth provider is not enabled yet in your Firebase Console (Authentication → Sign-in method).";
    case "auth/unauthorized-domain":
      return "This domain is not authorized yet. Add your Render domain under Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in provider. Sign in with your original provider.";
    case "auth/invalid-api-key":
      return "Invalid Firebase API key. Check your NEXT_PUBLIC_FIREBASE_* environment variables.";
    default:
      return error instanceof Error
        ? error.message
        : "Authentication failed. Check your Firebase OAuth configuration.";
  }
}
