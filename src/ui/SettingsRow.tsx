import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon } from './Icon';
import type { IconName } from './iconPaths';

/** A card that holds settings rows (S11). */
export function SettingsGroup({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {children}
    </View>
  );
}

type Props = {
  icon: IconName;
  label: string;
  /** Current value, shown at the end of the row. */
  value: string;
  onPress: () => void;
  /** No divider under the last row of a group. */
  last?: boolean;
};

/** A settings row (S11): icon, label, value and a chevron; tappable as a whole (FR-016). */
export function SettingsRow({ icon, label, value, onPress, last }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${label}، ${value}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.tint },
        pressed && { backgroundColor: colors.tint },
      ]}>
      <Icon name={icon} size={20} color={colors.primary} />
      <AppText size={15} style={styles.label}>
        {label}
      </AppText>
      <AppText size={13} color={colors.muted} numberOfLines={1} style={styles.value}>
        {value}
      </AppText>
      <Icon name="forward" size={16} color={colors.nav} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: { marginHorizontal: 20, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  label: { flexGrow: 1 },
  value: { flexShrink: 1 },
});
