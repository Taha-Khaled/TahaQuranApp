import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TEST_CRASH_ENABLED } from '../config/buildFlags';
import { testCrash } from '../crash/crashReporting';
import { updateSettings, useSettings } from '../settings/store';
import type { Appearance } from '../settings/settings';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { Segmented, type SegmentedOption } from '../ui/Segmented';

const APPEARANCE_OPTIONS: readonly SegmentedOption<Appearance>[] = [
  { value: 'auto', label: 'تلقائي' },
  { value: 'light', label: 'فاتح' },
  { value: 'dark', label: 'غامق' },
];

type Props = {
  /** Back to the screen Settings was opened from (US2 scenario 4). */
  onBack: () => void;
};

/** Settings (S11Settings). This feature has only «المظهر»; later features add their sections. */
export function SettingsScreen({ onBack }: Props) {
  const { colors } = useTheme();
  const { appearance } = useSettings();
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}>
      <ScreenHeader
        title="الإعدادات"
        titleColor="ink"
        // Test builds only: a 3-second long press on the title sends a test crash (research R10).
        onTitleLongPress={TEST_CRASH_ENABLED ? testCrash : undefined}
        start={<RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />}
      />
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}>
        المظهر
      </AppText>
      <Segmented
        accessibilityLabel="المظهر"
        options={APPEARANCE_OPTIONS}
        value={appearance}
        onChange={value => updateSettings({ appearance: value })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  section: { marginTop: 14, marginBottom: 6, marginHorizontal: 20 },
});
