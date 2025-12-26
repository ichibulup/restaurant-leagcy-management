import { useEffect, useRef } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { getDefaultPathForRole } from "@/lib/utils/auth-helpers";
import { useAuthContext } from '@/hooks/use-auth-context'
import { useUser } from '@/hooks/use-user';

export default function IndexScreen() {
  const router = useRouter();
  const { session, profile, isLoggedIn, isLoading } = useAuthContext();
  const { user } = useUser();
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
        const userRole = user?.role;
        const defaultPath = getDefaultPathForRole(userRole);
        // console.log('✅ Index: Authenticated as', userRole, ', redirecting to:', defaultPath);
        router.replace(defaultPath as any);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [session, isLoading, router, user?.role]);

  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size="large" />
    </View>
  )
}
