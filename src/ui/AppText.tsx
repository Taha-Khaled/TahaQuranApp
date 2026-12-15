import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { FontVariant } from '../theme/fonts';

export type FontWeight = 400 | 500 | 600 | 700;

type Props = TextProps & {
  /** Font weight from the designs. Default 400. */
  weight?: FontWeight;
  /** `ui` = IBM Plex Sans Arabic, `adhkar` = Amiri. Default `ui`. */
  variant?: FontVariant;
  /** Text color. Default: the theme's `ink`. */
  color?: string;
  /** Font size in dp. */
  size?: number;
};

/**
 * The only way to show text in the app. It never scales with the system font size (FR-010,
 * research R5) and uses the design fonts and colors.
 */
export function AppText({
  weight = 400,
  variant = 'ui',
  color,
  size,
  style,
  ...rest
}: Props) {
  const theme = useTheme();
  const base: TextStyle = {
    fontFamily: theme.fonts[variant],
    fontWeight: String(weight) as TextStyle['fontWeight'],
    color: color ?? theme.colors.ink,
    ...(size !== undefined ? { fontSize: size } : null),
  };
  return <Text allowFontScaling={false} {...rest} style={[base, style]} />;
}
