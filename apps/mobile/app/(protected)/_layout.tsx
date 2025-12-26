import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuthContext } from "@/hooks/use-auth-context";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";

export default function ProtectedLayout() {
  const { user } = useAuthContext();
  const router = useRouter();

  // Role-based access control
  useEffect(() => {
    if (user) {
      const userRole = getUserRole(user);
      if (!canAccessSection(userRole, "(protected)")) {
        const redirectPath = getUnauthorizedRedirectPath(userRole);
        console.log(`⚠️ User role ${userRole} cannot access (protected), redirecting to ${redirectPath}`);
        router.replace(redirectPath as any);
      }
    }
  }, [router, user]);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      />
    </>
  );
}
