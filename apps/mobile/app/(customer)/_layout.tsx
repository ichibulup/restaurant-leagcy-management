import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/auth-helpers";

export default function CustomerLayout() {
  const { user } = useAuth();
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
