import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import {
  signOutFromSupabase,
  signInWithEmail,
  signUpWithEmail,
} from '@/services/supabase-auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profileImageUri, setProfileImageUri] = useState(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const signIn = useCallback(async (email, password) => {
    setIsSigningIn(true);

    try {
      const data = await signInWithEmail(email, password);
      if (!data.session) {
        throw new Error('Supabase did not return an active session.');
      }

      setSession(data.session);
      setProfileImageUri(data.session.user?.user_metadata?.avatar_url ?? null);
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signUp = useCallback(async (email, password) => {
    setIsSigningUp(true);

    try {
      return await signUpWithEmail(email, password);
    } finally {
      setIsSigningUp(false);
    }
  }, []);

  const activateSession = useCallback((nextSession, nextProfileImageUri = null) => {
    setSession(nextSession);
    setProfileImageUri(nextProfileImageUri);
  }, []);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);

    try {
      if (!session?.access_token) {
        throw new Error('No active Supabase access token is available.');
      }

      await signOutFromSupabase(session.access_token);
    } finally {
      setSession(null);
      setProfileImageUri(null);
      setIsSigningOut(false);
    }
  }, [session]);

  const value = useMemo(
    () => ({
      session,
      profileImageUri,
      isSigningIn,
      isSigningUp,
      isSigningOut,
      signIn,
      signUp,
      activateSession,
      signOut,
    }),
    [
      session,
      profileImageUri,
      isSigningIn,
      isSigningUp,
      isSigningOut,
      signIn,
      signUp,
      activateSession,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
