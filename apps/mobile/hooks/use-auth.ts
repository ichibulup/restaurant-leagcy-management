import { useEffect, useState } from 'react';
import { useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import type { User } from '@supabase/supabase-js';
import {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useVerifyEmailMutation,
  useResendVerificationEmailMutation,
  useOauthLoginMutation,
  useUpdateProfileMutation,
  useGetUserSessionsQuery,
  useRevokeSessionMutation,
  useRevokeAllSessionsMutation,
} from '@/state/api';
import { createClient } from '@/lib/supabase/client';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  // Redux Query hooks
  const [loginMutation] = useLoginMutation();
  const [registerMutation] = useRegisterMutation();
  const [logoutMutation] = useLogoutMutation();
  const [forgotPasswordMutation] = useForgotPasswordMutation();
  const [resetPasswordMutation] = useResetPasswordMutation();
  const [changePasswordMutation] = useChangePasswordMutation();
  const [verifyEmailMutation] = useVerifyEmailMutation();
  const [resendVerificationEmailMutation] = useResendVerificationEmailMutation();
  const [oauthLoginMutation] = useOauthLoginMutation();
  const [updateProfileMutation] = useUpdateProfileMutation();
  const [revokeSessionMutation] = useRevokeSessionMutation();
  const [revokeAllSessionsMutation] = useRevokeAllSessionsMutation();

  // Check auth status from SecureStore (mobile doesn't have cookies)
  const [hasAccessToken, setHasAccessToken] = useState(false);
  const segments = useSegments();
  
  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await SecureStore.getItemAsync('access_token');
        if (token) {
          setHasAccessToken(true);
        } else {
          setHasAccessToken(false);
        }
        // setHasAccessToken(!!token);
      } catch (e) {
        setHasAccessToken(false);
      } finally {
        setLoading(false);
      }
    };
    checkToken();
  }, [segments]); // Re-check on navigation changes

  // Get current user from Express API - only if we have access token
  const { data: meData, isLoading: isMeLoading, isFetching: isMeFetching, refetch: refetchMe, error: meError } = useGetMeQuery(undefined, {
    skip: !hasAccessToken // Skip query if no access token
  });
  
  // Only fetch sessions when needed, not on every mount
  const { data: sessionsData, refetch: refetchSessions } = useGetUserSessionsQuery(undefined, {
    skip: !user // Only fetch when user is logged in
  });

  // Listen to Supabase auth changes for OAuth only
  useEffect(() => {
    const getUser = async () => {
      try {
        // Only refetch if we have access token
        if (!hasAccessToken) {
          setUser(null);
          setLoading(false);
          return;
        }
        
        // Lấy user từ Express API
        const result = await refetchMe();

        if (result.data?.authenticated && result.data.user) {
          setUser(result.data.user);
        } else if (result.error) {
          setUser(null);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    // getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          // Sync user to Express backend
          try {
            await oauthLoginMutation({
              provider: 'supabase',
              code: session.access_token,
            }).unwrap();
            // RTK Query will auto-refetch /auth/me
            // router.reload();
          } catch (error) {
            console.error('Error syncing OAuth user:', error);
          }
        }
        if (event === 'SIGNED_OUT') {
          console.log('useAuth: Supabase SIGNED_OUT event received');
          // setUser(null);
          // await SecureStore.deleteItemAsync('access_token');
          // await SecureStore.deleteItemAsync('refresh_token');
          // setHasAccessToken(false);
          // router.push('/sign-in');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [hasAccessToken, router, supabase.auth, oauthLoginMutation, refetchMe]);

  // Update user state when meData changes
  useEffect(() => {
    // console.log('useAuth useEffect state:', { 
    //   isMeLoading, 
    //   isMeFetching, 
    //   hasData: !!meData, 
    //   hasError: !!meError, 
    //   hasAccessToken,
    //   user: user?.email 
    // });

    if (isMeLoading || isMeFetching) return;

    if (meData?.authenticated && meData.user) {
      // Double check access token before restoring user
      if (hasAccessToken) {
        console.log('useAuth useEffect: Setting user from meData');
        setUser(meData.user);
      } else {
        console.log('useAuth useEffect: Ignoring meData because hasAccessToken is false');
      }
    } else if (meError || (meData && !meData.authenticated)) {
      console.log('useAuth useEffect: Clearing user due to error or unauthenticated', { meError, authenticated: meData?.authenticated });
      // Only clear user if we are not loading/fetching and have an error
      setUser(null);
    } else if (!hasAccessToken) {
      console.log('useAuth useEffect: Clearing user due to no access token');
      setUser(null);
    }
    
    setLoading(isMeLoading);
  }, [meData, isMeLoading, isMeFetching, hasAccessToken, meError]);

  const signIn = async (identifier: string, password: string) => {
    try {
      const result = await loginMutation({
        identifier,
        password,
      }).unwrap();

      console.log('useAuth signIn: Login mutation result:', { 
        authenticated: result.authenticated, 
        hasUser: !!result.user 
      });
      
      if (result.authenticated) {
        // Set user directly from login response
        setUser(result.user);
        setHasAccessToken(true);
        setLoading(false);
        
        return { data: result, error: null };
      }
      return { data: null, error: { message: result.message || 'Login failed' } };
    } catch (error: any) {
      console.error('useAuth signIn: Login failed:', error);
      return { data: null, error: { message: error.data?.message || error.message || 'Login failed' } };
    }
  };

  const logIn = async (identifier: string, password: string) => {
    try {
      const result = await loginMutation({
        identifier,
        password,
      }).unwrap();

      console.log(result);
      
      if (result.authenticated) {
        // Set user directly from login response (no need to refetch)
        await refetchMe();
        setUser(result.user);
        setLoading(false);
        return { data: result, error: null };
      }
      return { data: null, error: { message: result.message || 'Login failed' } };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Login failed' } };
    }
  };

  const signUp = async (data: {
    firstName: string;
    lastName: string;
    username?: string;
    email: string;
    password: string;
    confirmPassword: string;
    phoneNumber?: string;
    phoneCode?: string;
    termsAccepted: boolean;
    newsletterSubscription?: boolean;
  }) => {
    try {
      console.log('useAuth signUp: Starting registration with data:', data);
      const result = await registerMutation(data).unwrap();
      console.log('useAuth signUp: Registration successful:', result);
      return { data: result, error: null };
    } catch (error: any) {
      console.error('useAuth signUp: Registration failed:', error);
      const errorMessage = error.data?.message || error.message || 'Registration failed';
      console.error('useAuth signUp: Error message:', errorMessage);
      return { data: null, error: { message: errorMessage } };
    }
  };

  const signOut = async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('access_token') || '';
      // 1. Call server logout (this will invalidate tags, but skip will be true)
      await logoutMutation(accessToken).unwrap();
      
      // 2. Clear tokens from SecureStore
      await SecureStore.deleteItemAsync('access_token');
      await SecureStore.deleteItemAsync('refresh_token');
      await SecureStore.deleteItemAsync('expires_at');

      // 3. Clear local state immediately to prevent race conditions
      setUser(null);
      setHasAccessToken(false);
      
      router.replace('/sign-in');
      return { error: null };
    } catch (error: any) {
      // Even if server logout fails, we are logged out locally
      router.replace('/sign-in');
      return { error: { message: error.data?.message || error.message || 'Logout failed' } };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const result = await forgotPasswordMutation({ email }).unwrap();
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Reset password failed' } };
    }
  };

  const updatePassword = async (data: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => {
    try {
      const result = await changePasswordMutation(data).unwrap();
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Password update failed' } };
    }
  };

  const signInWithOAuth = async (provider: 'google' | 'facebook' | 'apple') => {
    try {
      // Force localhost:3000 for OAuth redirect with provider parameter
      const redirectUrl = process.env.NODE_ENV === 'development' 
        ? `http://localhost:3000/auth/callback?provider=${provider}`
        : `${window.location.origin}/auth/callback?provider=${provider}`;
        
      console.log('OAuth redirect URL:', redirectUrl);
      
      // Redirect to Supabase OAuth
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });
      return { data, error };
    } catch (error: any) {
      return { data: null, error: { message: error.message || 'OAuth login failed' } };
    }
  };

  const verifyEmail = async (data: { 
    email?: string; 
    token?: string; 
    token_hash?: string; 
    access_token?: string;
    refresh_token?: string;
    type: string 
  }) => {
    try {
      console.log('useAuth verifyEmail: Starting verification with data:', {
        hasEmail: !!data.email,
        hasToken: !!data.token,
        hasTokenHash: !!data.token_hash,
        hasAccessToken: !!data.access_token,
        hasRefreshToken: !!data.refresh_token,
        type: data.type
      });
      const result = await verifyEmailMutation(data).unwrap();
      console.log('useAuth verifyEmail: Verification successful:', {
        hasUser: !!result.user,
        hasSession: !!result.session
      });
      if (result.user) {
        setUser(result.user);
        await refetchMe();
      }
      return { data: result, error: null };
    } catch (error: any) {
      console.error('useAuth verifyEmail: Verification failed:', error);
      return { data: null, error: { message: error.data?.message || error.message || 'Email verification failed' } };
    }
  };

  const resendVerificationEmail = async () => {
    try {
      const result = await resendVerificationEmailMutation().unwrap();
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Resend verification failed' } };
    }
  };

  const updateProfile = async (data: {
    firstName?: string;
    lastName?: string;
    username?: string;
    email?: string;
    phoneNumber?: string;
    phoneCode?: string;
    bio?: string;
    dateOfBirth?: string;
    gender?: string;
    avatarUrl?: string;
    coverUrl?: string;
  }) => {
    try {
      const result = await updateProfileMutation(data).unwrap();
      if (result.user) {
        setUser(result.user);
        await refetchMe();
      }
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Profile update failed' } };
    }
  };

  const revokeSession = async (sessionId: string) => {
    try {
      const result = await revokeSessionMutation({ sessionId }).unwrap();
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'Session revocation failed' } };
    }
  };

  const revokeAllSessions = async () => {
    try {
      const result = await revokeAllSessionsMutation().unwrap();
      return { data: result, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.data?.message || error.message || 'All sessions revocation failed' } };
    }
  };

  return {
    user,
    loading,
    sessions: sessionsData || [],
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    signInWithOAuth,
    verifyEmail,
    resendVerificationEmail,
    updateProfile,
    revokeSession,
    revokeAllSessions,
    refetchUser: refetchMe,
  };
}
