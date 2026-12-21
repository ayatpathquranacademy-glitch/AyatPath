import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, User } from 'firebase/auth';
import { PRIMARY_ADMIN_EMAIL } from '../data/defaults';
import { checkAdminDocument } from '../lib/academyService';
import { auth, googleProvider } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;
      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        setAuthReady(true);
        return;
      }

      const verified = currentUser.emailVerified === true;
      const primary =
        verified && currentUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

      if (primary) {
        setIsPrimaryAdmin(true);
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (verified) {
        const listedAdmin = await checkAdminDocument(currentUser.uid);
        if (!active) return;
        setIsPrimaryAdmin(false);
        setIsAdmin(listedAdmin);
      } else {
        setIsPrimaryAdmin(false);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in window was closed before completing authentication.'
          : err instanceof Error && err.message.includes('popup-blocked')
            ? 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.'
            : 'Unable to sign in with Google right now. Please try again.';
      setAuthError(message);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isPrimaryAdmin,
        authError,
        signInWithGoogle,
        signOut,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
