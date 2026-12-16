import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

type Props = {
  label: string;
  onPress: () => void;
  /** Greyed out and not tappable (e.g. the picker before a row is chosen). */
  disabled?: boolean;
  /**
   * Work in progress: shows `busyLabel` instead of `label` and ignores taps, so a second tap
   * cannot start the same work twice.
   */
  busy?: boolean;
  busyLabel?: string;
  /** Screen reader label; defaults to the visible text. */
  accessibilityLabel?: string;
};

function useButtonState({ label, busy, busyLabel, disabled }: Props) {
  const text = busy && busyLabel ? busyLabel : label;
  const inactive = Boolean(disabled || busy);
  return { text, inactive };
}

/** Main action (S20 «يلا نبدأ», S21 «اسمح بالموقع», S17 «كمّل ب…»): 52dp, radius 14, gold. */
export function PrimaryButton(props: Props) {
  const { colors } = useTheme();
  const { text, inactive } = useButtonState(props);
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? text}
      accessibilityState={{ disabled: inactive, busy: Boolean(props.busy) }}
      disabled={inactive}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.goldbg,
          borderColor: colors.goldline,
          opacity: props.disabled ? 0.45 : pressed ? 0.85 : 1,
        },
      ]}>
      <AppText size={16} weight={700} color={colors.ink}>
        {text}
      </AppText>
    </Pressable>
  );
}

/** Second action (S21 «اختار المدينة بنفسك»): text only, in the primary color. */
export function SecondaryButton(props: Props) {
  const { colors } = useTheme();
  const { text, inactive } = useButtonState(props);
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? text}
      accessibilityState={{ disabled: inactive, busy: Boolean(props.busy) }}
      disabled={inactive}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        styles.secondary,
        { opacity: props.disabled ? 0.45 : pressed ? 0.6 : 1 },
      ]}>
      <AppText size={16} weight={700} color={colors.primary}>
        {text}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondary: { borderColor: 'transparent', backgroundColor: 'transparent' },
});
