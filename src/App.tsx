import React, { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { runHeadlessCheck, setUiMounted } from './adhan/headlessCheck';
import { enableCrashReporting } from './crash/crashReporting';
import { refreshGpsLocation } from './location/refresh';
import { RootNavigator } from './navigation/RootNavigator';
import { applyNativeAppearance, getSettings, useSettings } from './settings/store';
import { ThemeProvider, useTheme } from './theme/ThemeProvider';

/**
 * Hides the launch screen once the first screen has drawn, then tells Android the stored mode.
 * Never before: the launch screen always follows the phone's own mode (research R7, R8;
 * US2 scenario 3).
 */
async function hideLaunchScreen() {
  try {
    await BootSplash.hide({ fade: true });
  } finally {
    applyNativeAppearance(getSettings().appearance);
  }
}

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
    <NavigationContainer theme={navigationTheme} onReady={hideLaunchScreen}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export function App() {
  const { appearance } = useSettings();

  useEffect(() => {
    enableCrashReporting();
  }, []);

  // Temporary on-phone check of the background re-plan (tasks T007; removed in T020).
  useEffect(() => {
    setUiMounted(true);
    runHeadlessCheck();
    return () => setUiMounted(false);
  }, []);

  // Quiet GPS refresh on start and on every return to the foreground (FR-021, research R9).
  useEffect(() => {
    refreshGpsLocation();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refreshGpsLocation();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider appearance={appearance}>
        <Navigation />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
