import React, { useMemo } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './navigation/RootNavigator';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';

function Navigation() {
  const { scheme, colors } = useTheme();

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.bg,
        card: colors.card,
        text: colors.ink,
        border: colors.border,
      },
    };
  }, [scheme, colors]);

  return (
    <NavigationContainer
      theme={navigationTheme}
      // The launch screen stays until the first screen has drawn, so there is no blank frame
      // (research R8).
      onReady={() => {
        BootSplash.hide({ fade: true });
      }}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Navigation />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
