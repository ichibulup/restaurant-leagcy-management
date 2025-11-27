import * as React from "react";
import { ThemeProvider as ExpoThemesProvider } from "@react-navigation/native";
import { useColorScheme } from 'nativewind';
import { NAV_THEME } from '@/lib/theme';

export function ThemeProvider({
  children,
  ...props
}: Omit<React.ComponentProps<typeof ExpoThemesProvider>, 'value'>) {
  const { colorScheme } = useColorScheme();

  return (
    <ExpoThemesProvider
      value={NAV_THEME[colorScheme ?? 'dark']}
      {...props}
    >
      {children}
    </ExpoThemesProvider>
  );
}
