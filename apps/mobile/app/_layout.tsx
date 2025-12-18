import '@/global.css';
import React, { useEffect, useState } from 'react';
import { router, useSegments, useRootNavigationState } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Session, User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { ThemeProvider } from '@/components/providers/theme';
import { StoreProvider } from '@/components/providers/store';
import { AuthProvider } from '@/components/providers/auth';
import { useAuthContext } from '@/hooks/use-auth-context';
import { SplashScreenController } from '@/components/element/splash-screen-controller'
import { getUserRole, getDefaultPathForRole } from '@/lib/auth-helpers';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  // Navigation is now handled by AuthProvider and individual page components
  // No need for duplicate auth state management here

  return (
    <StoreProvider>
      <ThemeProvider>
        <AuthProvider>
          <SplashScreenController />
          {/* <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} /> */}
          <StatusBar style="auto" />
          <Routes />
          <PortalHost />
        </AuthProvider>
      </ThemeProvider>
    </StoreProvider>
  );
}

SplashScreen.preventAutoHideAsync();

// function useNotificationObserver() {
//   useEffect(() => {
//     function redirect(notification: Notifications.Notification) {
//       const url: any = notification.request.content.data?.url;
//       if (typeof url === 'string') {
//         // @ts-ignore
//         router.push(url);
//       }
//     }
//
//     const response = Notifications.getLastNotificationResponse();
//     if (response?.notification) {
//       redirect(response.notification);
//     }
//
//     const subscription = Notifications.addNotificationResponseReceivedListener(response => {
//       redirect(response.notification);
//     });
//
//     return () => {
//       subscription.remove();
//     };
//   }, []);
// }

export function Routes() {
  const { isLoggedIn, session } = useAuthContext()
  const role = session?.user ? getUserRole(session.user) : 'guest'
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}>
      {/* Screens only shown when the user is NOT signed in */}
      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="(auth)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="(shared)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="(test)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      {/* Screens shown when the user IS signed in - routed by role */}

      {/* Master, Admin, Manager, Staff routes */}
      <Stack.Protected guard={isLoggedIn && ['master', 'admin', 'customer'].includes(role)}>
        <Stack.Screen
          name="(main)"
          options={
            {
              // headerShown: false,
            }
          }
        />
      </Stack.Protected>

      {/* Customer routes */}
      <Stack.Protected guard={isLoggedIn && ['master', 'admin', 'customer'].includes(role)}>
        <Stack.Screen
          name="(customer)"
          options={
            {
              // headerShown: false,
            }
          }
        />
      </Stack.Protected>

      {/* Delivery routes */}
      <Stack.Protected guard={isLoggedIn && ['master', 'admin', 'delivery'].includes(role)}>
        <Stack.Screen
          name="(deliver)"
          options={
            {
              // headerShown: false,
            }
          }
        />
      </Stack.Protected>

      {/* Protected routes (accessible by multiple roles) */}
      <Stack.Protected
        guard={isLoggedIn && ['master', 'admin', 'delivery', 'customer'].includes(role)}>
        <Stack.Screen
          name="(protected)"
          options={
            {
              // headerShown: false,
            }
          }
        />
      </Stack.Protected>

      {/* Settings routes (accessible by all authenticated users) */}
      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen
          name="(settings)"
          options={
            {
              // headerShown: false,
            }
          }
        />
      </Stack.Protected>

      {/* <Stack.Screen name="+not-found" /> */}

      {/* Screens outside the guards are accessible to everyone (e.g. not found) */}
    </Stack>
  );
}

const SIGN_IN_SCREEN_OPTIONS = {
  headerShown: false,
  title: 'Sign in',
};

const SIGN_UP_SCREEN_OPTIONS = {
  presentation: 'modal',
  title: '',
  headerTransparent: true,
  gestureEnabled: false,
} as const;

const DEFAULT_AUTH_SCREEN_OPTIONS = {
  title: '',
  headerShadowVisible: false,
  headerTransparent: true,
};
