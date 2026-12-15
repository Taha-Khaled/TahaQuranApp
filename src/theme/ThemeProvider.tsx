import React, { createContext, useContext, useMemo } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationBar } from '@zoontek/react-native-navigation-bar';
import { colors, type Colors } from './colors';
import { fonts } from './fonts';
import { resolveScheme, type Appearance, type Scheme } from './resolveScheme';

export type Theme = {
  scheme: Scheme;
  colors: Colors;
  fonts: typeof fonts;
};

const ThemeContext = createContext<Theme>({
  scheme: 'light',
  colors: colors.light,
  fonts,
});

type Props = {
  /** The user's choice. Until User Story 2 wires the settings, it stays 'auto'. */
  appearance?: Appearance;
  children: React.ReactNode;
};

/** Resolves the active scheme and keeps the system bar icons readable on it (research R7). */
export function ThemeProvider({ appearance = 'auto', children }: Props) {
  const systemScheme = useColorScheme();
  const scheme = resolveScheme(appearance, systemScheme);

  const theme = useMemo<Theme>(
    () => ({ scheme, colors: colors[scheme], fonts }),
    [scheme],
  );

  const barStyle = scheme === 'dark' ? 'light-content' : 'dark-content';

  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar barStyle={barStyle} />
      <NavigationBar barStyle={barStyle} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
