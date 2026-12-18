import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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
  /** Hidden action on a long press of the title (the mushaf timing screen). Nothing visible. */
  onTitleLongPress?: () => void;
  /** Hidden action on one tap on the title (test crash on Settings, test builds only). */
  onTitlePress?: () => void;
  /** Long press duration in ms. */
  titleLongPressMs?: number;
  /** Design spacing: S01 Home is 28 top / 8 bottom, aligned to the top; S11 is 24 / 12, centered. */
  layout?: 'home' | 'screen';
};

export function ScreenHeader({
  title,
  titleSize = 22,
  titleColor = 'primary',
  start,
  end,
  children,
  onTitleLongPress,
  onTitlePress,
  titleLongPressMs = 3000,
  layout = 'screen',
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const titleText = (
    <AppText
      accessibilityRole="header"
      weight={700}
      size={titleSize}
      color={colors[titleColor]}>
      {title}
    </AppText>
  );
  return (
    <View
      style={[
        styles.row,
        layout === 'home' ? styles.home : styles.screen,
        { paddingTop: insets.top + (layout === 'home' ? 28 : 24) },
      ]}>
      {start}
      <View style={styles.titleBlock}>
        {onTitleLongPress || onTitlePress ? (
          <Pressable
            accessible={false}
            delayLongPress={titleLongPressMs}
            onLongPress={onTitleLongPress}
            onPress={onTitlePress}
            testID="screen-header-title">
            {titleText}
          </Pressable>
        ) : (
          titleText
        )}
        {children}
      </View>
      {end}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
  },
  home: { alignItems: 'flex-start', paddingBottom: 8 },
  screen: { alignItems: 'center', paddingBottom: 12 },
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
