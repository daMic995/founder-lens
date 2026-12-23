"use client";

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { PersistedWorkspace } from "@/types/founderlens";

/**
 * Loads a founder's persisted workspace document from Cloud Firestore (`users/{uid}`).
 */
export async function loadUserWorkspace(
  uid: string
): Promise<PersistedWorkspace | null> {
  if (!db) return null;
  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) return null;
  return snapshot.data() as PersistedWorkspace;
}

/**
 * Creates the initial Cloud Firestore document on first sign-in.
 */
export async function createInitialUserWorkspace(
  workspace: PersistedWorkspace
): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", workspace.uid);
  await setDoc(
    userRef,
    {
      ...workspace,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Persists updates to the founder's workspace document in Cloud Firestore (`users/{uid}`).
 */
export async function saveUserWorkspace(
  uid: string,
  partial: Partial<PersistedWorkspace>
): Promise<void> {
  if (!db) return;
  const userRef = doc(db, "users", uid);
  await setDoc(
    userRef,
    {
      ...partial,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
