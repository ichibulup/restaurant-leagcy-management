'use client'

import { useMemo } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useGetMeQuery } from '@/state/api';
import { User } from '@/lib/interfaces';
import { normalizeUserFromSupabase, unwrapApiData } from '@/lib/utils/formatters';

export function useUser() {
  const { session, isLoading, isLoggedIn } = useAuth();
  const user = session?.user

  const info: User | null = useMemo(() => {
    if (!user) return null;
    return normalizeUserFromSupabase(user);
  }, [user, session]);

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

export function useUserF() {
  const { session, isLoading, isLoggedIn } = useAuth();
  const user = session?.user
  const { data: me, isLoading: isMeLoading } = useGetMeQuery(undefined, {
    skip: !isLoggedIn,
  });
  const currentUser = useMemo(() => unwrapApiData<User>(me), [me]);

  const info: User | null = useMemo(() => {
    if (currentUser) return currentUser;
    if (!user) return null;
    return normalizeUserFromSupabase(user);
  }, [currentUser, user, user?.updated_at]);

  return {
    user: info,
    raw: session?.user,
    // isAuthenticated: !!user,
    isLoggedIn,
    isLoading: isLoading || isMeLoading,
    // session: undefined,
    // profile: undefined,
    // isLoading: true,
    // isLoggedIn: false,
    session,
  };
}
