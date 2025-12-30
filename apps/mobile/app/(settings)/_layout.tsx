import { ReactNode, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuthContext } from "@/hooks/use-auth-context";
import { getUserRole, canAccessSection, getUnauthorizedRedirectPath } from "@/lib/utils/auth-helpers";
import { useGuard } from '@/hooks/use-guard';

export default function SettingsLayout() {
  useGuard('(settings)');

  return (
    <Stack
      screenOptions={{
        headerShown: false
      }}
    />
  );
}
