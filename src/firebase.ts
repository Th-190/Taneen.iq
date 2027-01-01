import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Safe opt-in App Check initialization (enable in Monitor mode first before Enforce).
// Public reCAPTCHA v3 site key only — never place secret keys here.
// Precedence matches server.ts CSP gating: config file value, then Vite env var.
const recaptchaSiteKey = (() => {
  const configured = [
    typeof firebaseConfig.recaptchaSiteKey === 'string' ? firebaseConfig.recaptchaSiteKey : '',
    (import.meta.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY as string | undefined) ?? '',
  ]
    .map((candidate) => candidate.trim())
    .find((candidate) => candidate.length > 0);

  if (!configured) return '';
  if (!/^[A-Za-z0-9_-]{20,200}$/.test(configured)) {
    console.warn(
      'Firebase App Check skipped: configured reCAPTCHA site key has an invalid format.'
    );
    return '';
  }
  return configured;
})();

if (typeof window !== 'undefined') {
  if (!recaptchaSiteKey) {
    if (import.meta.env.DEV) {
      console.info(
        'Firebase App Check is not configured. Set VITE_FIREBASE_RECAPTCHA_SITE_KEY to enable it.'
      );
    }
  } else {
    try {
      if (import.meta.env.DEV && import.meta.env.VITE_APPCHECK_DEBUG === 'true') {
        (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      }
      // Initialize before Auth/Firestore/Storage are accessed so requests attach App Check tokens.
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('Firebase App Check initialization skipped:', err);
      } else {
        console.warn('Firebase App Check initialization skipped.');
      }
    }
  }
}

// CRITICAL: pass explicit firestoreDatabaseId for Enterprise database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app, `gs://${firebaseConfig.storageBucket}`);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'takehikmat0@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  code?: string;
  operationType: OperationType;
  path: string | null;
}

function getErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code)
    : '';
}

function buildErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const code = getErrorCode(error);
  return {
    error: error instanceof Error ? error.message : String(error),
    ...(code ? { code } : {}),
    operationType,
    path,
  };
}

function getSafeErrorMessage(error: unknown, operationType: OperationType): string {
  const code = getErrorCode(error);
  const raw = error instanceof Error ? error.message : String(error);

  if (code === 'permission-denied' || raw.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return 'Permission denied. Please verify your admin session and that all required fields match the allowed format.';
  }
  if (raw.includes('Quota exceeded')) {
    return 'Firestore daily quota exceeded. Please try again after the quota resets.';
  }
  if (code === 'invalid-argument') {
    return 'Invalid data submitted. Please review your fields and try again.';
  }
  if (code === 'unavailable' || raw.includes('offline')) {
    return 'Service temporarily unavailable or offline. Please check your connection and try again.';
  }
  if (import.meta.env.DEV) {
    return `Operation failed (${operationType}): ${raw}`;
  }
  return 'The requested operation could not be completed. Please try again.';
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (import.meta.env.DEV) {
    const errInfo = buildErrorInfo(error, operationType, path);
    console.error('Firestore Error:', errInfo);
  }
  const safeError = new Error(getSafeErrorMessage(error, operationType)) as Error & { code?: string };
  const code = getErrorCode(error);
  if (code) {
    safeError.code = code;
  }
  throw safeError;
}

export function reportFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): string {
  if (import.meta.env.DEV) {
    const errInfo = buildErrorInfo(error, operationType, path);
    console.error('Firestore Error:', errInfo);
  }
  return getSafeErrorMessage(error, operationType);
}
