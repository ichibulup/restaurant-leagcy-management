import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";
import { useAuthContext } from '@/hooks/use-auth-context';

export default function CustomerLayout() {
  const { user } = useAuthContext();
  const router = useRouter();

  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user);
      if (!canAccessSection(userRole, "(customer)")) {
        const redirectPath = getUnauthorizedRedirectPath(userRole);
        console.log(`⚠️ User role ${userRole} cannot access (customer), redirecting to ${redirectPath}`);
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
