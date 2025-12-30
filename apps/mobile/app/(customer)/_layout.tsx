import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";
import { useAuthContext } from '@/hooks/use-auth-context';
import { useGuard } from '@/hooks/use-guard';

export default function CustomerLayout() {
  useGuard('(customer)');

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
