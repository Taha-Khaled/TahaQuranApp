import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { toArabicDigits } from '../lib/digits';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';

/** The S02 number diamond: a 36dp square turned 45°, gold border, the number upright inside. */
export function NumberDiamond({ n }: { n: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.diamond, { borderColor: colors.gold }]}>
      <AppText
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.upright}
      >
        {toArabicDigits(n)}
      </AppText>
    </View>
  );
}

type RowProps = {
  n: number;
  title: string;
  subtitle: string;
  accessibilityLabel: string;
  onPress: () => void;
  /** No line under the last row. */
  last?: boolean;
  children?: React.ReactNode;
};

/** An S02 list row (surah or juz): diamond, title, grey line under it. */
export function IndexRow({
  n,
  title,
  subtitle,
  accessibilityLabel,
  onPress,
  last,
  children,
}: RowProps) {
  const { colors } = useTheme();
  return (
    <View style={[!last && styles.divider, { borderBottomColor: colors.tint }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: colors.tint },
        ]}
      >
        <NumberDiamond n={n} />
        <View style={styles.texts}>
          <AppText size={16} weight={600}>
            {title}
          </AppText>
          <AppText size={12} color={colors.muted}>
            {subtitle}
          </AppText>
        </View>
      </Pressable>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  diamond: {
    width: 36,
    height: 36,
    borderWidth: 1.5,
    borderRadius: 10,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  upright: { transform: [{ rotate: '-45deg' }] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 60,
  },
  texts: { flex: 1, gap: 2 },
  divider: { borderBottomWidth: 1 },
});
