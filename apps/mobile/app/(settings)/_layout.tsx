import { ReactNode, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from "@/hooks/use-auth";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/auth-helpers";

export default function SettingsLayout() {
  const { user } = useAuth();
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
  }, [user]);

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
