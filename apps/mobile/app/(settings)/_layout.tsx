import { ReactNode, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useAuth } from '@/hooks/use-auth';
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
