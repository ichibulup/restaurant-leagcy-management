import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuthContext } from "@/hooks/use-auth-context";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";
import { useGuard } from '@/hooks/use-guard';

export default function ProtectedLayout() {
  useGuard('(protected)');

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
