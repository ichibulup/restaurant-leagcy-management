import { useEffect, useState, useRef } from 'react';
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
import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.1.191:8080';

// Debounce sync to prevent multiple rapid calls
const SYNC_DEBOUNCE_MS = 5000; // 5 second minimum between syncs

/**
 * useAuth - Pure Supabase Auth implementation for React Native/Expo
 * Uses Supabase client directly with automatic backend sync
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const router = useRouter();
  const supabase = createClient();
  
  // Debounce refs to prevent rapid consecutive syncs
  const lastSyncTimeRef = useRef<number>(0);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Helper function to debounce user sync
  const debouncedSync = async (user: User, session: any) => {
    const now = Date.now();
    
    // Cancel any pending sync
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }
    
    // If last sync was recent, schedule for later
    if (now - lastSyncTimeRef.current < SYNC_DEBOUNCE_MS) {
      syncTimeoutRef.current = setTimeout(() => {
        debouncedSync(user, session);
      }, SYNC_DEBOUNCE_MS - (now - lastSyncTimeRef.current));
      return;
    }
    
    lastSyncTimeRef.current = now;
    
    try {
      await axios.post(
        `${API_BASE_URL}/user/sync`,
        {
          user,
          session,
        },
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('✅ User synced to backend');
    } catch (error) {
      console.error('❌ Failed to sync user:', error);
    }
  };

  // Initialize and listen to auth state changes
  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) throw error;
        
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error initializing auth:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state change:', event);
        
        setUser(session?.user ?? null);
        
        // Sync with backend on sign in (debounced to prevent rapid calls)
        if (event === 'SIGNED_IN' && session) {
          debouncedSync(session.user, session);
        }
        
        // Clear state on sign out
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setSessions([]);
          // Cancel any pending sync
          if (syncTimeoutRef.current) {
            clearTimeout(syncTimeoutRef.current);
          }
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      // Cleanup on unmount
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [supabase.auth]);

  // Sign in with email/password
  const signIn = async (identifier: string, password: string) => {
    try {
      setLoading(true);
      
      // Determine if identifier is email or username
      const isEmail = identifier.includes('@');
      
      let signInResult;
      if (isEmail) {
        // Sign in with email
        signInResult = await supabase.auth.signInWithPassword({
          email: identifier,
          password,
        });
      } else {
        // For username, try as email first
        signInResult = await supabase.auth.signInWithPassword({
          email: identifier,
          password,
        });
      }

      const { data, error } = signInResult;

      if (error) {
        return { data: null, error };
      }

      // Sync with backend (debounced)
      if (data.session) {
        debouncedSync(data.user, data.session);
      }

      setUser(data.user);
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.message || 'Sign in failed' } };
    } finally {
      setLoading(false);
    }
  };

  // Sign up with email/password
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
      setLoading(true);

      // Validate passwords match
      if (data.password !== data.confirmPassword) {
        return { 
          data: null, 
          error: { message: 'Passwords do not match' } 
        };
      }

      // Sign up with Supabase
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            first_name: data.firstName,
            last_name: data.lastName,
            username: data.username,
            phone_number: data.phoneNumber,
            phone_code: data.phoneCode,
            newsletter_subscription: data.newsletterSubscription,
          },
        },
      });

      if (error) {
        return { data: null, error };
      }

      // Sync with backend if session is created (instant verification)
      if (authData.session) {
        // await axios.post(
        //   `${API_BASE_URL}/user/sync`,
        //   {
        //     user: authData.user,
        //     session: authData.session,
        //   },
        //   {
        //     headers: {
        //       'Authorization': `Bearer ${authData.session.access_token}`,
        //       'Content-Type': 'application/json',
        //     },
        //   }
        // );
        debouncedSync(authData.user!, authData.session);
        setUser(authData.user);
      }

      return { data: authData, error: null };
    } catch (error: any) {
      return { data: null, error: { message: error.message || 'Sign up failed' } };
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setLoading(true);

      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();

      if (error) {
        return { error };
      }

      // Clear local state
      setUser(null);
      setSessions([]);
      
      // Navigate to sign in
      router.replace('/sign-in');
      
      return { error: null };
    } catch (error: any) {
      return { error: { message: error.message || 'Sign out failed' } };
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'myapp://reset-password',
      });

      if (error) {
        return { data: null, error };
      }

      return { 
        data: { message: 'Password reset email sent' }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Reset password failed' } 
      };
    }
  };

  // Update password
  const updatePassword = async (data: {
    currentPassword?: string;
    newPassword: string;
    confirmNewPassword: string;
  }) => {
    try {
      // Validate passwords match
      if (data.newPassword !== data.confirmNewPassword) {
        return { 
          data: null, 
          error: { message: 'Passwords do not match' } 
        };
      }

      const { error } = await supabase.auth.updateUser({
        password: data.newPassword,
      });

      if (error) {
        return { data: null, error };
      }

      return { 
        data: { message: 'Password updated successfully' }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Password update failed' } 
      };
    }
  };

  // Sign in with OAuth (Google, Facebook, Apple)
  const signInWithOAuth = async (provider: 'google' | 'facebook' | 'apple') => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: 'myapp://auth/callback',
          skipBrowserRedirect: false,
        },
      });

      if (error) {
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'OAuth login failed' } 
      };
    }
  };

  // Update profile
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
      const { error } = await supabase.auth.updateUser({
        email: data.email,
        data: {
          first_name: data.firstName,
          last_name: data.lastName,
          username: data.username,
          phone_number: data.phoneNumber,
          phone_code: data.phoneCode,
          bio: data.bio,
          date_of_birth: data.dateOfBirth,
          gender: data.gender,
          avatar_url: data.avatarUrl,
          cover_url: data.coverUrl,
        },
      });

      if (error) {
        return { data: null, error };
      }

      // Get updated user
      const { data: { user: updatedUser } } = await supabase.auth.getUser();
      if (updatedUser) {
        setUser(updatedUser);
        
        // Sync with backend (debounced)
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          debouncedSync(updatedUser, session);
        }
      }

      return { 
        data: { user: updatedUser, message: 'Profile updated successfully' }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Profile update failed' } 
      };
    }
  };

  // Verify email (for magic link/OTP)
  const verifyEmail = async (token: string, type: 'signup' | 'email' = 'signup') => {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: type === 'signup' ? 'signup' : 'email',
      });

      if (error) {
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Email verification failed' } 
      };
    }
  };

  // Resend verification email
  const resendVerificationEmail = async () => {
    try {
      if (!user?.email) {
        return { 
          data: null, 
          error: { message: 'No email found' } 
        };
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
      });

      if (error) {
        return { data: null, error };
      }

      return { 
        data: { message: 'Verification email sent' }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Resend verification failed' } 
      };
    }
  };

  // Revoke session (not directly supported in Supabase, can sign out)
  const revokeSession = async (sessionId: string) => {
    return { 
      data: { message: 'Session revocation not supported in mobile' }, 
      error: null 
    };
  };

  // Revoke all sessions
  const revokeAllSessions = async () => {
    try {
      await supabase.auth.signOut({ scope: 'global' });
      return { 
        data: { message: 'All sessions revoked' }, 
        error: null 
      };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Revoke sessions failed' } 
      };
    }
  };

  // Refetch user
  const refetchUser = async () => {
    try {
      const { data: { user: refreshedUser }, error } = await supabase.auth.getUser();
      if (error) throw error;
      
      setUser(refreshedUser);
      return { data: refreshedUser, error: null };
    } catch (error: any) {
      return { 
        data: null, 
        error: { message: error.message || 'Refetch user failed' } 
      };
    }
  };

  return {
    user,
    loading,
    sessions,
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
    refetchUser,
  };
}

export function useAuthOld() {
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
