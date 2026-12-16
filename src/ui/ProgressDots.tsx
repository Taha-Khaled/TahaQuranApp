import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  count: number;
  /** Zero-based index of the current step. */
  current: number;
};

/**
 * First-run step dots (S20, S21): the current one is a 22×8 gold pill, the others 8×8 dots in the
 * border color. Decoration only, so screen readers skip it.
 */
export function ProgressDots({ count, current }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={styles.row}
      accessible={false}
      importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i === current
              ? [styles.current, { backgroundColor: colors.gold }]
              : { backgroundColor: colors.border },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  current: { width: 22 },
});
