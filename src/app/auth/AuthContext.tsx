import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Session, User, UserRole } from '../data/types';
import { api } from '../services';
import type { VerifyOtpOptions } from '../services/api';

interface AuthState {
  user: User | null;
  status: 'loading' | 'signed-out' | 'signed-in';
  requestOtp: (phone: string) => Promise<{ devCode?: string }>;
  verifyOtp: (phone: string, code: string, opts?: VerifyOtpOptions) => Promise<Session>;
  signOut: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthState['status']>('loading');

  useEffect(() => {
    let cancelled = false;
    api.auth
      .getSession()
      .then((session) => {
        if (cancelled) return;
        setUser(session?.user ?? null);
        setStatus(session ? 'signed-in' : 'signed-out');
      })
      .catch(() => {
        if (!cancelled) setStatus('signed-out');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const requestOtp = useCallback((phone: string) => api.auth.requestOtp(phone), []);

  const verifyOtp = useCallback(
    async (phone: string, code: string, opts?: VerifyOtpOptions) => {
      const session = await api.auth.verifyOtp(phone, code, opts);
      setUser(session.user);
      setStatus('signed-in');
      queryClient.clear();
      return session;
    },
    [queryClient]
  );

  const signOut = useCallback(async () => {
    await api.auth.signOut();
    setUser(null);
    setStatus('signed-out');
    queryClient.clear();
  }, [queryClient]);

  const hasRole = useCallback(
    (...roles: UserRole[]) => (user ? roles.includes(user.role) : false),
    [user]
  );

  const value = useMemo<AuthState>(
    () => ({ user, status, requestOtp, verifyOtp, signOut, hasRole }),
    [user, status, requestOtp, verifyOtp, signOut, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** Where each role lands after sign-in. */
// eslint-disable-next-line react-refresh/only-export-components
export function homeForRole(role: UserRole): string {
  switch (role) {
    case 'professional':
      return '/pro-dashboard';
    case 'admin':
      return '/admin';
    default:
      return '/dashboard';
  }
}
