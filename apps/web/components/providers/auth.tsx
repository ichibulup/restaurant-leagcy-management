"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useAuth } from '@/hooks/use-auth';

// Re-export auth helpers for convenience
export { getUserRole, getUserDbMetadata, hasRole, isAdmin, isStaff } from '@/lib/auth-helpers';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  sessions: any[];
  signIn: (identifier: string, password: string) => Promise<any>;
  signUp: (data: any) => Promise<any>;
  signOut: () => Promise<any>;
  resetPassword: (email: string) => Promise<any>;
  updatePassword: (data: any) => Promise<any>;
  signInWithOAuth: (provider: 'google' | 'facebook' | 'apple', options?: { redirectTo?: string }) => Promise<any>;
  verifyEmail: (data: any) => Promise<any>;
  resendVerificationEmail: () => Promise<any>;
  updateProfile: (data: any) => Promise<any>;
  // revokeSession: (sessionId: string) => Promise<any>;
  // revokeAllSessions: () => Promise<any>;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();

	// // Revalidate auth when page becomes visible or focus changes
	// useEffect(() => {
	// 	const handleVisibilityChange = () => {
	// 		if (document.visibilityState === 'visible' && auth.user) {
	// 			// Page is visible and we have a user, revalidate
	// 			auth.refetchUser();
	// 		}
	// 	};

	// 	const handleFocus = () => {
	// 		if (auth.user) {
	// 			auth.refetchUser();
	// 		}
	// 	};

	// 	document.addEventListener('visibilitychange', handleVisibilityChange);
	// 	window.addEventListener('focus', handleFocus);

	// 	// Periodic check every 5 minutes to refresh token if needed
	// 	const interval = setInterval(() => {
	// 		if (auth.user) {
	// 			auth.refetchUser();
	// 		}
	// 	}, 5 * 60 * 1000);

	// 	return () => {
	// 		document.removeEventListener('visibilitychange', handleVisibilityChange);
	// 		window.removeEventListener('focus', handleFocus);
	// 		clearInterval(interval);
	// 	};
	// }, [auth]);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}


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

// export const useAuthContext = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuthContext must be used within an AuthProvider');
//   }
//   return context;
// };
