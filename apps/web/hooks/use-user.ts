'use client'

import { useMemo } from 'react';
import { useAuthContext } from '@/hooks/use-auth-context';
import { User } from '@/constants/interfaces';
import { normalizeUserFromSupabase } from '@/lib/utils/formatters';

export function useUser() {
  const { session, user, isLoading, isLoggedIn } = useAuthContext();

  const info: User | null = useMemo(() => {
    if (!user) return null;
    return normalizeUserFromSupabase(user);
  }, [user]);

  return {
    user: info,
    raw: session?.user,
    // isAuthenticated: !!user,
    isLoggedIn,
    isLoading,
    // session: undefined,
    // profile: undefined,
    // isLoading: true,
    // isLoggedIn: false,
    session,
  };
}
