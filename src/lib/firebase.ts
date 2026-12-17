import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;

function ensureFirebaseAuth(): Auth | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) return null;
    if (!appInstance) {
      appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    }
    if (!authInstance) {
      authInstance = getAuth(appInstance);
    }
    return authInstance;
  } catch {
    return null;
  }
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  const auth = ensureFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGooglePopup(): Promise<{
  ok: boolean;
  idToken?: string;
  displayName?: string;
  email?: string | null;
  error?: string;
}> {
  const auth = ensureFirebaseAuth();
  if (!auth) {
    return { ok: false, error: 'Firebase Authentication is not configured in this workspace.' };
  }
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const idToken = await cred.user.getIdToken();
    return {
      ok: true,
      idToken,
      displayName: cred.user.displayName || cred.user.email || 'Google Learner',
      email: cred.user.email,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
    if (msg.includes('popup-blocked') || msg.includes('cancelled-popup-request')) {
      return {
        ok: false,
        error: 'Sign-in popup was blocked by the browser or preview frame. You can use an Adult Tester Invite Code instead.',
      };
    }
    return { ok: false, error: msg };
  }
}

export async function getFreshFirebaseIdToken(): Promise<string | null> {
  const auth = ensureFirebaseAuth();
  if (!auth?.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  const auth = ensureFirebaseAuth();
  if (!auth) return;
  try {
    await signOut(auth);
  } catch {
    // Ignore sign-out errors cleanly
  }
}
