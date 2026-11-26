import { useEffect, useState, useRef, createContext, useContext } from 'react';
import { useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { Session, User } from '@supabase/supabase-js'

export type AuthData = {
  session?: Session | null
  profile?: any | null
  user?: User | null
  isLoading: boolean
  isLoggedIn: boolean
}

export const AuthContext = createContext<AuthData>({
  session: undefined,
  profile: undefined,
  user: undefined,
  isLoading: true,
  isLoggedIn: false,
})

export const useAuth = () => useContext(AuthContext)

/**
 * useAuth - Pure Supabase Auth implementation for React Native/Expo
 * 
 * Sync Strategy (same as web):
 * - Only syncs ONCE per user session on SIGNED_IN event
 * - Uses debounce (500ms) to prevent rapid-fire duplicate calls
 * - Tracks synced users globally to avoid re-syncing on component remounts
 * - Sign in/sign up/verify do NOT sync manually - handled by onAuthStateChange
 * 
 * This prevents the multiple sync calls issue while ensuring data consistency.
 */
// export function useAuth() {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [sessions, setSessions] = useState<any[]>([]);
//   const router = useRouter();
//   // const supabase = createClient();
//   const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
//
//   // Initialize and listen to auth state changes
//   useEffect(() => {
//     // Get initial session
//     const initializeAuth = async () => {
//       try {
//         const { data: { session }, error } = await supabase.auth.getSession();
//         if (error) throw error;
//
//         setUser(session?.user ?? null);
//       } catch (error) {
//         console.error('Error initializing auth:', error);
//         setUser(null);
//       } finally {
//         setLoading(false);
//       }
//     };
//
//     initializeAuth();
//
//     // Listen for auth changes
//     const { data: { subscription } } = supabase.auth.onAuthStateChange(
//       async (event, session) => {
//         const newUser = session?.user ?? null;
//         console.log('🔄 Auth state change:', event, newUser ? 'User ID: ' + newUser.id : 'No user');
//
//         setUser(newUser);
//
//         // Set loading to false after auth state is updated
//         setLoading(false);
//
//         // Only sync on SIGNED_IN event (not on TOKEN_REFRESHED or INITIAL_SESSION)
//         // and only if user hasn't been synced yet
//         // if (event === 'SIGNED_IN' && newUser && session && !isUserSynced(newUser.id) && !isSyncInProgress()) {
//         //   // Clear any pending sync timeout
//         //   if (syncTimeoutRef.current) {
//         //     clearTimeout(syncTimeoutRef.current);
//         //   }
//
//         //   // Debounce: only sync after 500ms of no new auth events
//         //   await syncUser(newUser, session);
//         //   // syncTimeoutRef.current = setTimeout(async () => {
//         //   //   try {
//         //   //     await syncUser(newUser, session);
//         //   //     console.log('✅ User sync completed, navigating to home');
//         //   //     // Navigate AFTER sync is complete
//         //   //     router.replace('/(main)/home');
//         //   //   } catch (error) {
//         //   //     console.error('❌ Sync failed:', error);
//         //   //     // Still navigate even if sync fails
//         //   //     router.replace('/(main)/home');
//         //   //   }
//         //   // }, 500);
//         // }
//
//         // Clear state on sign out
//         // if (event === 'SIGNED_OUT') {
//         //   if (user) {
//         //     clearSyncStatus(user.id);
//         //   }
//         //   setUser(null);
//         //   setSessions([]);
//         // }
//       }
//     );
//
//     return () => {
//       subscription.unsubscribe();
//       // Clean up any pending sync timeouts
//       if (syncTimeoutRef.current) {
//         clearTimeout(syncTimeoutRef.current);
//       }
//     };
//   }, [supabase.auth]);
//
//   // Sign in with email/password
//   const signIn = async (identifier: string, password: string) => {
//     try {
//       setLoading(true);
//
//       // Determine if identifier is email or username
//       const isEmail = identifier.includes('@');
//
//       let signInResult;
//       if (isEmail) {
//         // Sign in with email
//         signInResult = await supabase.auth.signInWithPassword({
//           email: identifier,
//           password,
//         });
//       } else {
//         // For username, try as email first
//         signInResult = await supabase.auth.signInWithPassword({
//           email: identifier,
//           password,
//         });
//       }
//
//       const { data, error } = signInResult;
//
//       if (error) {
//         setLoading(false);
//         return { data: null, error };
//       }
//
//       // Don't manually set user here - onAuthStateChange will handle it
//       // Keep loading true until auth state is updated
//       return { data, error: null };
//     } catch (error: any) {
//       setLoading(false);
//       return { data: null, error: { message: error.message || 'Sign in failed' } };
//     }
//   };
//
//   // Sign up with email/password
//   const signUp = async (data: {
//     firstName: string;
//     lastName: string;
//     username?: string;
//     email: string;
//     password: string;
//     confirmPassword: string;
//     phoneNumber?: string;
//     phoneCode?: string;
//     termsAccepted: boolean;
//     newsletterSubscription?: boolean;
//   }) => {
//     try {
//       setLoading(true);
//
//       // Validate passwords match
//       if (data.password !== data.confirmPassword) {
//         return {
//           data: null,
//           error: { message: 'Passwords do not match' }
//         };
//       }
//
//       // Sign up with Supabase
//       const { data: authData, error } = await supabase.auth.signUp({
//         email: data.email,
//         password: data.password,
//         options: {
//           data: {
//             first_name: data.firstName,
//             last_name: data.lastName,
//             username: data.username,
//             phone_number: data.phoneNumber,
//             phone_code: data.phoneCode,
//             newsletter_subscription: data.newsletterSubscription,
//           },
//         },
//       });
//
//       if (error) {
//         setLoading(false);
//         return { data: null, error };
//       }
//
//       // Don't manually set user here - onAuthStateChange will handle it
//       // Keep loading true until auth state is updated
//       return { data: authData, error: null };
//     } catch (error: any) {
//       setLoading(false);
//       return { data: null, error: { message: error.message || 'Sign up failed' } };
//     }
//   };
//
//   // Sign out
//   const signOut = async () => {
//     try {
//       console.log('🚪 Signing out...');
//
//       // Clear local state FIRST (synchronously)
//       setUser(null);
//       setSessions([]);
//       // clearSyncStatus();
//       setLoading(true);
//
//       // Sign out from Supabase
//       const { error } = await supabase.auth.signOut();
//
//       if (error) {
//         console.error('❌ Sign out error:', error);
//         setLoading(false);
//         return { error };
//       }
//
//       console.log('✅ Signed out successfully');
//
//       // Set loading to false before navigation so Index sees clean state
//       setLoading(false);
//
//       // Small delay to ensure React finishes state updates
//       await new Promise(resolve => setTimeout(resolve, 50));
//
//       // Navigate to sign in
//       router.replace('/(auth)/sign-in');
//
//       return { error: null };
//     } catch (error: any) {
//       return { error: { message: error.message || 'Sign out failed' } };
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   // Reset password
//   const resetPassword = async (email: string) => {
//     try {
//       const { error } = await supabase.auth.resetPasswordForEmail(email, {
//         redirectTo: 'myapp://reset-password',
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       return {
//         data: { message: 'Password reset email sent' },
//         error: null
//       };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Reset password failed' }
//       };
//     }
//   };
//
//   // Update password
//   const updatePassword = async (data: {
//     currentPassword?: string;
//     newPassword: string;
//     confirmNewPassword: string;
//   }) => {
//     try {
//       // Validate passwords match
//       if (data.newPassword !== data.confirmNewPassword) {
//         return {
//           data: null,
//           error: { message: 'Passwords do not match' }
//         };
//       }
//
//       const { error } = await supabase.auth.updateUser({
//         password: data.newPassword,
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       return {
//         data: { message: 'Password updated successfully' },
//         error: null
//       };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Password update failed' }
//       };
//     }
//   };
//
//   // Sign in with OAuth (Google, Facebook, Apple)
//   const signInWithOAuth = async (provider: 'google' | 'facebook' | 'apple') => {
//     try {
//       const { data, error } = await supabase.auth.signInWithOAuth({
//         provider,
//         options: {
//           redirectTo: 'myapp://auth/callback',
//           skipBrowserRedirect: false,
//         },
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       return { data, error: null };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'OAuth login failed' }
//       };
//     }
//   };
//
//   // Update profile
//   const updateProfile = async (data: {
//     firstName?: string;
//     lastName?: string;
//     username?: string;
//     email?: string;
//     phoneNumber?: string;
//     phoneCode?: string;
//     bio?: string;
//     dateOfBirth?: string;
//     gender?: string;
//     avatarUrl?: string;
//     coverUrl?: string;
//   }) => {
//     try {
//       const { error } = await supabase.auth.updateUser({
//         email: data.email,
//         data: {
//           first_name: data.firstName,
//           last_name: data.lastName,
//           username: data.username,
//           phone_number: data.phoneNumber,
//           phone_code: data.phoneCode,
//           bio: data.bio,
//           date_of_birth: data.dateOfBirth,
//           gender: data.gender,
//           avatar_url: data.avatarUrl,
//           cover_url: data.coverUrl,
//         },
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       // Sync with backend (profile updates need immediate sync)
//       const { data: { user: updatedUser } } = await supabase.auth.getUser();
//       if (updatedUser) {
//         try {
//           const { data: { session } } = await supabase.auth.getSession();
//           if (session) {
//             // await syncUser(updatedUser, session);
//           }
//         } catch (syncError) {
//           console.error('Failed to sync profile update:', syncError);
//         }
//
//         setUser(updatedUser);
//       }
//
//       return {
//         data: { user: updatedUser, message: 'Profile updated successfully' },
//         error: null
//       };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Profile update failed' }
//       };
//     }
//   };
//
//   // Verify email (for magic link/OTP)
//   const verifyEmail = async (token: string, type: 'signup' | 'email' = 'signup') => {
//     try {
//       const { data, error } = await supabase.auth.verifyOtp({
//         token_hash: token,
//         type: type === 'signup' ? 'signup' : 'email',
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       return { data, error: null };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Email verification failed' }
//       };
//     }
//   };
//
//   // Resend verification email
//   const resendVerificationEmail = async () => {
//     try {
//       if (!user?.email) {
//         return {
//           data: null,
//           error: { message: 'No email found' }
//         };
//       }
//
//       const { error } = await supabase.auth.resend({
//         type: 'signup',
//         email: user.email,
//       });
//
//       if (error) {
//         return { data: null, error };
//       }
//
//       return {
//         data: { message: 'Verification email sent' },
//         error: null
//       };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Resend verification failed' }
//       };
//     }
//   };
//
//   // Revoke session (not directly supported in Supabase, can sign out)
//   const revokeSession = async (sessionId: string) => {
//     return {
//       data: { message: 'Session revocation not supported in mobile' },
//       error: null
//     };
//   };
//
//   // Revoke all sessions
//   const revokeAllSessions = async () => {
//     try {
//       await supabase.auth.signOut({ scope: 'global' });
//       return {
//         data: { message: 'All sessions revoked' },
//         error: null
//       };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Revoke sessions failed' }
//       };
//     }
//   };
//
//   // Refetch user
//   const refetchUser = async () => {
//     try {
//       const { data: { user: refreshedUser }, error } = await supabase.auth.getUser();
//       if (error) throw error;
//
//       setUser(refreshedUser);
//       return { data: refreshedUser, error: null };
//     } catch (error: any) {
//       return {
//         data: null,
//         error: { message: error.message || 'Refetch user failed' }
//       };
//     }
//   };
//
//   return {
//     user,
//     loading,
//     sessions,
//     signIn,
//     signUp,
//     signOut,
//     resetPassword,
//     updatePassword,
//     signInWithOAuth,
//     verifyEmail,
//     resendVerificationEmail,
//     updateProfile,
//     revokeSession,
//     revokeAllSessions,
//     refetchUser,
//   };
// }
