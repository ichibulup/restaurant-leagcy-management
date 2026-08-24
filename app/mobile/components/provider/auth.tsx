import React, { PropsWithChildren, useEffect, useState, useContext } from 'react';
import { supabase } from "@/lib/supabase";
import { AuthContext } from '@/hooks/use-auth'
import type { Session } from '@supabase/supabase-js'

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | undefined | null>()
  const [profile, setProfile] = useState<any>()
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const hasInvalidRefreshTokenError = (error: unknown): boolean => {
    const message = String((error as any)?.message ?? '').toLowerCase();
    return (
      message.includes('invalid refresh token') ||
      message.includes('refresh token not found')
    );
  };

  // Fetch the session once, and subscribe to auth state changes
  useEffect(() => {
    const fetchSession = async () => {
      setIsLoading(true)

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()

      if (error) {
        if (hasInvalidRefreshTokenError(error)) {
          console.warn('Invalid refresh token detected. Clearing local auth session.')
          await supabase.auth.signOut({ scope: 'local' })
          setSession(null)
          setIsLoading(false)
          return
        }

        console.error('Error fetching session:', error)
      }

      setSession(session)
      setIsLoading(false)
    }

    fetchSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // console.log('Auth state changed:', { event: _event, session })
      setSession(session)
    })

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // Fetch the profile when the session changes
  // useEffect(() => {
  //   const fetchProfile = async () => {
  //     setIsLoading(true)
  //
  //     if (session) {
  //       const { data } = await supabase
  //         .from('profiles')
  //         .select('*')
  //         .eq('id', session.user.id)
  //         .single()
  //
  //       setProfile(data)
  //     } else {
  //       setProfile(null)
  //     }
  //
  //     setIsLoading(false)
  //   }
  //
  //   fetchProfile()
  // }, [session])

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        profile,
        // user: session?.user ?? null,
        isLoggedIn: !!session && !!session.user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Re-export sync utilities for convenience
// export { syncUser, clearSyncStatus, clearAllSyncStatuses, isUserSynced, isSyncInProgress } from '@/services/sync';

// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   sessions: any[];
//   signIn: (identifier: string, password: string) => Promise<any>;
//   signUp: (data: any) => Promise<any>;
//   signOut: () => Promise<any>;
//   resetPassword: (email: string) => Promise<any>;
//   updatePassword: (data: any) => Promise<any>;
//   signInWithOAuth: (provider: 'google' | 'facebook' | 'apple') => Promise<any>;
//   verifyEmail: (data: any) => Promise<any>;
//   resendVerificationEmail: () => Promise<any>;
//   updateProfile: (data: any) => Promise<any>;
//   revokeSession: (sessionId: string) => Promise<any>;
//   revokeAllSessions: () => Promise<any>;
//   refetchUser: () => void;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const auth = useAuth();

// 	// // Revalidate auth when page becomes visible or focus changes
// 	// useEffect(() => {
// 	// 	const handleVisibilityChange = () => {
// 	// 		if (document.visibilityState === 'visible' && auth.user) {
// 	// 			// Page is visible and we have a user, revalidate
// 	// 			auth.refetchUser();
// 	// 		}
// 	// 	};

// 	// 	const handleFocus = () => {
// 	// 		if (auth.user) {
// 	// 			auth.refetchUser();
// 	// 		}
// 	// 	};

// 	// 	document.addEventListener('visibilitychange', handleVisibilityChange);
// 	// 	window.addEventListener('focus', handleFocus);

// 	// 	// Periodic check every 5 minutes to refresh token if needed
// 	// 	const interval = setInterval(() => {
// 	// 		if (auth.user) {
// 	// 			auth.refetchUser();
// 	// 		}
// 	// 	}, 5 * 60 * 1000);

// 	// 	return () => {
// 	// 		document.removeEventListener('visibilitychange', handleVisibilityChange);
// 	// 		window.removeEventListener('focus', handleFocus);
// 	// 		clearInterval(interval);
// 	// 	};
// 	// }, [auth]);

//   return (
//     <AuthContext.Provider value={auth}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export function useAuthContext() {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuthContext must be used within an AuthProvider');
//   }
//   return context;
// }


// interface AuthContextType {
//   user: User | null;
//   loading: boolean;
// }

// const AuthContext = createContext<AuthContextType>({
//   user: null,
//   loading: true,
// });

// export function AuthProvider({ children }: { children: React.ReactNode }) {
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);
//   const supabase = createClient();

//   useEffect(() => {
//     const getUser = async () => {
//       const { data: { user } } = await supabase.auth.getUser();
//       setUser(user);
//       setLoading(false);
//     };

//     getUser();

//     const { data: { subscription } } = supabase.auth.onAuthStateChange(
//       async (event, session) => {
//         setUser(session?.user ?? null);
//         setLoading(false);
//       }
//     );

//     return () => subscription.unsubscribe();
//   }, [supabase.auth]);

//   return (
//     <AuthContext.Provider value={{ user, loading }}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};
