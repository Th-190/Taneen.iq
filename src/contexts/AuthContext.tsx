import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  adminCheckError: string | null;
  retryAdminCheck: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [adminCheckError, setAdminCheckError] = useState<string | null>(null);

  const verifyAdminForUser = useCallback(async (nextUser: User | null, forceTokenRefresh = false) => {
    setAdminCheckError(null);

    if (!nextUser) {
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }

    if (!nextUser.emailVerified) {
      setIsAdmin(false);
      setAdminChecked(true);
      return;
    }

    // 1. Check Firebase Custom Claim (admin == true) if assigned via Admin SDK
    try {
      const tokenResult = await nextUser.getIdTokenResult(forceTokenRefresh);
      if (tokenResult.claims.admin === true) {
        setIsAdmin(true);
        setAdminChecked(true);
        return;
      }
    } catch {
      // Fall through to secondary checks; if Firestore also fails we surface a network error.
    }

    // 2. Keep bootstrapped admin email fallback active during safe transition
    if (nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
      setIsAdmin(true);
      setAdminChecked(true);
      return;
    }

    // 3. Check /admins/{uid} registry; fail closed on errors while distinguishing connection failures
    try {
      const snap = await getDoc(doc(db, 'admins', nextUser.uid));
      setIsAdmin(snap.exists());
      setAdminCheckError(null);
    } catch {
      setIsAdmin(false);
      setAdminCheckError(
        'Unable to verify administrator permissions due to a connection issue. Please try again.'
      );
    } finally {
      setAdminChecked(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAdminChecked(false);
      await verifyAdminForUser(nextUser, false);
    });

    return unsubscribe;
  }, [verifyAdminForUser]);

  const retryAdminCheck = useCallback(async () => {
    setAdminChecked(false);
    await verifyAdminForUser(auth.currentUser, true);
  }, [verifyAdminForUser]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logOut = useCallback(async () => {
    setAdminCheckError(null);
    await signOut(auth);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecked,
        adminCheckError,
        retryAdminCheck,
        signInWithGoogle,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
