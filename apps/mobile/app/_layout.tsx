import '@/global.css';
import React from 'react';
import { router, useSegments, useRootNavigationState, Stack, ErrorBoundary } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { PortalHost } from '@rn-primitives/portal';
import { StatusBar } from 'expo-status-bar';
import { StripeProvider } from '@/components/provider/stripe';
import { ThemeProvider } from '@/components/provider/theme';
import { StoreProvider } from '@/components/provider/store';
import { AuthProvider } from '@/components/provider/auth';
import { useAuth } from '@/hooks/use-auth';
import { LocationProvider } from '@/components/provider/location';
import { SplashScreenController } from '@/components/element/splash-screen-controller'
import { useUser } from '@/hooks/use-user';
import { RealtimeProvider } from '@/components/provider/realtime';

export default function RootLayout() {
  return (
    <StripeProvider>
      <StoreProvider>
        <ThemeProvider>
          <AuthProvider>
            <RealtimeProvider>
              <LocationProvider>
                <SplashScreenController />
                {/* <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} /> */}
                <StatusBar style="auto" />
                <Routes />
                <PortalHost />
              </LocationProvider>
            </RealtimeProvider>
          </AuthProvider>
        </ThemeProvider>
      </StoreProvider>
    </StripeProvider>
  );
}

SplashScreen.preventAutoHideAsync();

export function Routes() {
  const { isLoggedIn } = useAuth()
  const { user } = useUser()
  const role = user?.role ?? 'guest'
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}>
      {/* Screens only shown when the user is NOT signed in */}
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="(shared)"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Protected guard={!isLoggedIn}>
        <Stack.Screen
          name="(auth)"
          options={{
            headerShown: false,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={isLoggedIn}>
        <Stack.Screen
          name="(pass)"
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

// const SIGN_IN_SCREEN_OPTIONS = {
//   headerShown: false,
//   title: 'Sign in',
// };
//
// const SIGN_UP_SCREEN_OPTIONS = {
//   presentation: 'modal',
//   title: '',
//   headerTransparent: true,
//   gestureEnabled: false,
// } as const;
//
// const DEFAULT_AUTH_SCREEN_OPTIONS = {
//   title: '',
//   headerShadowVisible: false,
//   headerTransparent: true,
// };
