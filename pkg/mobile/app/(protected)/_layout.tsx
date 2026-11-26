import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useAuth } from '@/hooks/use-auth';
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
