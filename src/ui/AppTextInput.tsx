import React from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

/**
 * The only text input in the app (ESLint allows `TextInput` here only, research R9). Like AppText
 * it ignores the system font size and uses the UI font; it is drawn as the S17 filter box.
 */
export function AppTextInput({ style, ...rest }: TextInputProps) {
  const { colors, fonts } = useTheme();
  return (
    <TextInput
      allowFontScaling={false}
      placeholderTextColor={colors.muted}
      selectionColor={colors.primary}
      cursorColor={colors.primary}
      autoCorrect={false}
      {...rest}
      style={[
        styles.input,
        {
          fontFamily: fonts.ui,
          color: colors.ink,
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    fontSize: 15,
    paddingVertical: 0,
    paddingStart: 14,
    paddingEnd: 14,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
