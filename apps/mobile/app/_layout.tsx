import '@/global.css';

import React, { useEffect, useState } from 'react';
import { router, useSegments, useRootNavigationState } from 'expo-router';
// import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';

import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Session, User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { ThemeProvider } from '@/components/providers/theme';
import { StoreProvider } from '@/components/providers/store';
import { AuthProvider } from '@/components/providers/auth';
import { getUserRole, getDefaultPathForRole } from '@/lib/auth-helpers';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()
  const segments = useSegments()
  const navigationState = useRootNavigationState()

  // useNotificationObserver();
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Role-based navigation
  useEffect(() => {
    if (isLoading || !navigationState?.key) return

    const inAuthGroup = segments[0] === '(auth)'
    const userRole = getUserRole(user)

    if (!session && !inAuthGroup) {
      // Not logged in, redirect to sign-in
      router.replace('/(auth)/sign-in')
    } else if (session && inAuthGroup) {
      // Logged in but in auth screens, redirect to role-based default
      const defaultPath = getDefaultPathForRole(userRole)
      router.replace(defaultPath as any)
    }
  }, [session, segments, isLoading, navigationState?.key, user])

  return (
    <StoreProvider>
      {/*<AuthProvider>*/}
      <ThemeProvider>
        {/* <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} /> */}
        <Routes />
        <PortalHost />
      </ThemeProvider>
      {/*</AuthProvider>*/}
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
  const [session, setSession] = useState<Session | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setIsLoaded(true)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const isSignedIn = !!session

  React.useEffect(() => {
    if (isLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isLoaded]);

  if (!isLoaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      {/* Screens only shown when the user is NOT signed in */}
      <Stack.Protected guard={!isSignedIn}>
        {/*<Stack.Screen*/}
        {/*  name="(auth)"*/}
        {/*  options={{*/}
        {/*    headerShown: false,*/}
        {/*  }}*/}
        {/*/>*/}
        <Stack.Screen
          name="(auth)/sign-in"
          options={{
            headerShown: false,
            title: 'Sign in',
          }}
        />
        <Stack.Screen
          name="(auth)/sign-up"
          options={{
            presentation: 'modal',
            title: '',
            headerTransparent: true,
            gestureEnabled: false,
          } as const}
        />
        <Stack.Screen
          name="(auth)/reset-password"
          options={{
            title: '',
            headerShadowVisible: false,
            headerTransparent: true,
          }}
        />
        <Stack.Screen
          name="(auth)/forgot-password"
          options={{
            title: '',
            headerShadowVisible: false,
            headerTransparent: true,
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(shared)"/>
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(test)"/>
      </Stack.Protected>

      {/* Screens only shown when the user IS signed in */}
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(main)"/>
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(customer)"/>
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(deliver)"/>
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(protected)"/>
      </Stack.Protected>

      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(settings)"/>
      </Stack.Protected>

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
