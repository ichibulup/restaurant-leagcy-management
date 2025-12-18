import { useEffect, useRef } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { getUserRole, getDefaultPathForRole } from "@/lib/auth-helpers";
import { useAuthContext } from '@/hooks/use-auth-context'

export default function IndexScreen() {
  const router = useRouter();
  const { session, profile, isLoggedIn, isLoading } = useAuthContext();
  const hasRedirected = useRef(false);

  // Do NOT navigate from here - let _layout.tsx + Stack.Protected handle routing
  // Navigation from here causes conflicts with the guard system

  useEffect(() => {
    // Wait for auth state to stabilize
    if (isLoading || hasRedirected.current) return;

    // Add small delay to ensure auth state updates are complete
    const timer = setTimeout(() => {
      if (hasRedirected.current) return;

      hasRedirected.current = true;

      if (!session?.user) {
        // Not logged in, redirect to sign-in
        // console.log('🔒 Index: Not authenticated, redirecting to sign-in');
        router.replace('/(tabs)/guest');
      } else {
        // Logged in, redirect to role-based default
        const userRole = getUserRole(session.user);
        const defaultPath = getDefaultPathForRole(userRole);
        // console.log('✅ Index: Authenticated as', userRole, ', redirecting to:', defaultPath);
        router.replace(defaultPath as any);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [session, isLoading, router]);

  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size="large" />
    </View>
  )
}

export function IndexScreenOld() {
  const router = useRouter();
  const hasRedirected = useRef(false);
  const { session, isLoading } = useAuthContext();

  useEffect(() => {
    // Wait for auth state to stabilize
    if (isLoading || hasRedirected.current) return;

    // Add small delay to ensure auth state updates are complete
    const timer = setTimeout(() => {
      if (hasRedirected.current) return;

      hasRedirected.current = true;

      if (!session?.user) {
        // Not logged in, redirect to sign-in
        // console.log('🔒 Index: Not authenticated, redirecting to sign-in');
        router.replace('/(auth)/sign-in');
      } else {
        // Logged in, redirect to role-based default
        const userRole = getUserRole(session.user);
        const defaultPath = getDefaultPathForRole(userRole);
        // console.log('✅ Index: Authenticated as', userRole, ', redirecting to:', defaultPath);
        router.replace(defaultPath as any);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [session, isLoading, router]);

  return (
    <View
      // headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      // headerImage={
      //   <Image
      //     source={require('@/assets/images/partial-react-logo.png')}
      //     style={styles.reactLogo}
      //   />
      // }
      className="flex-1 justify-center items-center"
    >
      <ActivityIndicator size="large" />
    </View>
  )
}

// Global flag to prevent race conditions during auth transitions
// let isNavigating = false;

// export default function Index() {
// 	const router = useRouter();
// 	const { user, loading } = useAuthContext();
// 	const hasRedirected = useRef(false);

// 	useEffect(() => {
// 		// Wait for auth state to stabilize and prevent concurrent navigations
// 		if (loading || hasRedirected.current || isNavigating) return;

// 		// Add small delay to ensure auth state updates are complete
// 		const timer = setTimeout(() => {
// 			if (hasRedirected.current || isNavigating) return;
			
// 			isNavigating = true;

// 			if (!user) {
// 				// Not logged in, redirect to sign-in
// 				console.log('🔒 Index: Not authenticated, redirecting to sign-in');
// 				hasRedirected.current = true;
// 				router.replace('/(auth)/sign-in');
// 			} else {
// 				// Logged in, redirect to role-based default
// 				const userRole = getUserRole(user);
// 				const defaultPath = getDefaultPathForRole(userRole);
// 				console.log('✅ Index: Authenticated as', userRole, ', redirecting to:', defaultPath);
// 				hasRedirected.current = true;
// 				router.replace(defaultPath as any);
// 			}

// 			// Reset navigation flag after a short delay
// 			setTimeout(() => {
// 				isNavigating = false;
// 			}, 100);
// 		}, 100);

// 		return () => clearTimeout(timer);
// 	}, [user, loading, router]);	// Show loading while checking authentication
// 	return (
// 		<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
// 			<ActivityIndicator size="large" />
// 			<Text style={{ marginTop: 16 }}>Loading...</Text>
// 		</View>
// 	);
// }
