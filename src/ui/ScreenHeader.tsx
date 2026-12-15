import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { Icon } from './Icon';
import type { IconName } from './iconPaths';
import { PressableTarget } from './PressableTarget';

/** Round 44dp button from the designs (S01 gear, S11 back), hit area ≥ 48dp. */
export function RoundButton({
  icon,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  accessibilityLabel: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableTarget
      width={44}
      height={44}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        styles.round,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}>
      <Icon name={icon} size={20} color={colors.primary} />
    </PressableTarget>
  );
}

type Props = {
  title: string;
  /** Title size: 24 on Home (S01), 22 elsewhere (S11). */
  titleSize?: 22 | 24;
  /** `primary` on tab screens, `ink` on Settings (S11). */
  titleColor?: 'primary' | 'ink';
  /** Shown at the start (right in RTL) before the title, e.g. the back button. */
  start?: React.ReactNode;
  /** Shown at the end (left in RTL) after the title, e.g. the gear. */
  end?: React.ReactNode;
  /** Extra content under the title (e.g. a subtitle). */
  children?: React.ReactNode;
};

export function ScreenHeader({
  title,
  titleSize = 22,
  titleColor = 'primary',
  start,
  end,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { paddingTop: insets.top + 12 }]}>
      {start}
      <View style={styles.titleBlock}>
        <AppText
          accessibilityRole="header"
          weight={700}
          size={titleSize}
          color={colors[titleColor]}>
          {title}
        </AppText>
        {children}
      </View>
      {end}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  round: {
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
