import { ReactNode, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuthContext } from "@/hooks/use-auth-context";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";

export default function SettingsLayout() {
  const { user } = useAuthContext();
  const router = useRouter();

  // Role-based access control - Settings accessible to all authenticated users
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user);
      if (!canAccessSection(userRole, "(settings)")) {
        const redirectPath = getUnauthorizedRedirectPath(userRole);
        console.log(`⚠️ User role ${userRole} cannot access (settings), redirecting to ${redirectPath}`);
        router.replace(redirectPath as any);
      }
    }
  }, [router, user]);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false
        }}
      />
    </>
  );
}
