import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { signUpWithEmail } from '@/services/supabase-auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isSigningUp, setIsSigningUp] = useState(false);

  const signUp = useCallback(async (email, password) => {
    setIsSigningUp(true);

    try {
      return await signUpWithEmail(email, password);
    } finally {
      setIsSigningUp(false);
    }
  }, []);

  const activateSession = useCallback((nextSession) => {
    setSession(nextSession);
  }, []);

  const value = useMemo(
    () => ({ session, isSigningUp, signUp, activateSession }),
    [session, isSigningUp, signUp, activateSession]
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
