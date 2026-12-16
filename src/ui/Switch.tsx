import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

/**
 * S24 switch row: the whole row is pressable (48dp), the 52×32 track is gold when on. In RTL the
 * knob sits on the right when on, as in the design.
 */
export function SwitchRow({
  label,
  value,
  onChange,
  divider = false,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  divider?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={[
        styles.row,
        divider && [styles.divider, { borderBottomColor: colors.tint }],
      ]}
    >
      <AppText size={15} style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.track,
          { backgroundColor: value ? colors.gold : colors.border },
        ]}
      >
        <View
          style={[
            styles.knob,
            { backgroundColor: colors.card },
            value ? styles.knobOn : styles.knobOff,
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  divider: { borderBottomWidth: 1 },
  label: { flex: 1 },
  track: { width: 52, height: 32, borderRadius: 16, padding: 3 },
  knob: { width: 26, height: 26, borderRadius: 13 },
  knobOn: { alignSelf: 'flex-start' },
  knobOff: { alignSelf: 'flex-end' },
});
