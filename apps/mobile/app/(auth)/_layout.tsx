import React, { useEffect, useRef } from 'react';
import { useRouter, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ArrowLeft, Home, Menu, SquarePen } from 'lucide-react-native';
import { useAuthContext } from '@/components/provider/auth';
import { getUserRole, getDefaultPathForRole } from '@/lib/utils/auth-helpers';

export default function AuthLayout() {
  const router = useRouter();
  const { user, isLoading } = useAuthContext();
  const hasRedirected = useRef(false);

  // Redirect authenticated users away from auth screens
  useEffect(() => {
    if (isLoading || hasRedirected.current) return;

    if (user) {
      const userRole = getUserRole(user);
      const defaultPath = getDefaultPathForRole(userRole);
      console.log('✅ Already authenticated in auth screen, redirecting to:', defaultPath);
      hasRedirected.current = true;
      router.replace(defaultPath as any);
    }
  }, [user, isLoading, router]);

  return (
    <>
      <Stack
        screenOptions={{
          animation: 'none',
          headerShown: false,
          header: ({ options }) => (
            <View
              className="bg-background pt-16 pb-4 px-4 border-b border-border"
              // className="absolute top-0 left-0 right-0 z-50 bg-transparent pt-16 pb-4 px-4 border-b border-transparent"
            >
              <View className="flex-row items-center justify-between gap-3">
                <Button
                  onPress={() => router.back()}
                  size="icon"
                  variant="ghost"
                  className="rounded-full p-4"
                >
                  <Icon
                    as={ArrowLeft}
                    className="size-6"
                  />
                </Button>
                <View className="flex-1 justify-center items-center">
                  <Text className="text-lg font-semibold text-foreground">
                    {options.title}
                  </Text>
                </View>
                <Button
                  onPress={() => router.replace("/(tabs)/guest")}
                  size="icon"
                  variant="ghost"
                  className="rounded-full p-4"
                >
                  <Icon
                    as={Home}
                    className="size-6"
                  />
                </Button>
              </View>
            </View>
          ),
        }}
      />
    </>
  )
}
