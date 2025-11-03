import '@/global.css';

import React, { useEffect, useState } from 'react';
import { router } from 'expo-router';
// import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';

import { NAV_THEME } from '@/lib/theme';
import { ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { StoreProvider } from '@/state/providers';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  // useNotificationObserver();

  return (
    <StoreProvider>
      <ThemeProvider value={NAV_THEME[colorScheme ?? 'dark']}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Routes />
        <PortalHost />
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

function Routes() {
  const { isSignedIn, isLoaded } = {
    isSignedIn: true,
    isLoaded: true,
  };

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
