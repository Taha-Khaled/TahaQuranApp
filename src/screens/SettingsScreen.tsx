import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { versionText } from '../about/version';
import { SettingsSetupBanner } from '../adhan/AdhanBanner';
import { preAdhanValue } from '../adhan/copy';
import { PreAdhanSheet } from '../adhan/PreAdhanSheet';
import { useSetupState } from '../adhan/useSetupState';
import { voiceInfo } from '../adhan/voices';
import { TEST_CRASH_ENABLED } from '../config/buildFlags';
import { testCrash } from '../crash/crashReporting';
import type { SavedLocation } from '../location/location';
import { useSavedLocation } from '../location/store';
import { madhabInfo, methodInfo } from '../prayer/methods';
import { frequencyValue, quietValue } from '../reminders/copy';
import { AsrMadhabSheet } from '../settings/AsrMadhabSheet';
import { CalcMethodSheet } from '../settings/CalcMethodSheet';
import { updateSettings, useSettings } from '../settings/store';
import type { Appearance } from '../settings/settings';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { Segmented, type SegmentedOption } from '../ui/Segmented';
import { SettingsGroup, SettingsRow } from '../ui/SettingsRow';

const APPEARANCE_OPTIONS: readonly SegmentedOption<Appearance>[] = [
  { value: 'auto', label: 'تلقائي' },
  { value: 'light', label: 'فاتح' },
  { value: 'dark', label: 'غامق' },
];

type Props = {
  /** Back to the screen Settings was opened from (US2 scenario 4). */
  onBack: () => void;
  /** «الموقع»: the picker in «احفظ» mode (FR-019). */
  onOpenLocation?: () => void;
  /** «صوت الأذان»: S24 (feature 4, FR-031). */
  onOpenAdhanVoice?: () => void;
  /** The «الأذان ممكن ميشتغلش» banner: S12 (FR-028). */
  onOpenBattery?: () => void;
  /** «تكرار الأذكار» and «لا تزعجني»: S16 (feature 7, FR-018). */
  onOpenAdhkarSettings?: () => void;
  /** «عن التطبيق والمصادر»: S29 (feature 7, FR-019). */
  onOpenAbout?: () => void;
};

/** «GPS · القاهرة» for a GPS location, else the place name (FR-016). */
export function locationValue(location: SavedLocation | null): string {
  if (location === null) {
    return '';
  }
  return location.source === 'gps'
    ? `GPS · ${location.placeName}`
    : location.placeName;
}

type Sheet = 'method' | 'madhab' | 'preAdhan' | null;

/**
 * Settings (S11, feature 7 FR-016–FR-019): «المظهر», «التلاوة والأذان», «المواقيت», «الأذكار» and
 * «طه». «القارئ», «مساحة التلاوات» and «إشعار حديث اليوم» come with later releases (FR-017).
 */
export function SettingsScreen({
  onBack,
  onOpenLocation,
  onOpenAdhanVoice,
  onOpenBattery,
  onOpenAdhkarSettings,
  onOpenAbout,
}: Props) {
  const { colors } = useTheme();
  const setup = useSetupState();
  const {
    appearance,
    prayerMethod,
    asrMadhab,
    adhanVoice,
    preAdhan,
    adhkarReminders,
  } = useSettings();
  const location = useSavedLocation();
  const [sheet, setSheet] = useState<Sheet>(null);
  const close = () => setSheet(null);
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
    >
      <ScreenHeader
        title="الإعدادات"
        titleColor="ink"
        // Test builds only: one tap on the title sends a test crash (research R10; the store
        // build has none). A 3-second hold was cancelled by the slightest scroll.
        onTitlePress={TEST_CRASH_ENABLED ? testCrash : undefined}
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      {setup.missing > 0 ? (
        <SettingsSetupBanner
          missing={setup.missing}
          onPress={() => onOpenBattery?.()}
        />
      ) : null}
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}
      >
        المظهر
      </AppText>
      <Segmented
        accessibilityLabel="المظهر"
        options={APPEARANCE_OPTIONS}
        value={appearance}
        onChange={value => updateSettings({ appearance: value })}
      />
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}
      >
        التلاوة والأذان
      </AppText>
      {/* «القارئ» comes with listening (Release 2). */}
      <SettingsGroup>
        <SettingsRow
          icon="speaker"
          label="صوت الأذان"
          value={voiceInfo(adhanVoice).title}
          onPress={() => onOpenAdhanVoice?.()}
        />
        <SettingsRow
          icon="bell"
          label="التنبيه قبل الأذان"
          value={preAdhanValue(preAdhan)}
          onPress={() => setSheet('preAdhan')}
          last
        />
      </SettingsGroup>
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}
      >
        المواقيت
      </AppText>
      {/* Row order as in S11. */}
      <SettingsGroup>
        <SettingsRow
          icon="calc"
          label="طريقة الحساب"
          value={methodInfo(prayerMethod).shortName}
          onPress={() => setSheet('method')}
        />
        <SettingsRow
          icon="clock"
          label="مذهب العصر"
          value={madhabInfo(asrMadhab).name}
          onPress={() => setSheet('madhab')}
        />
        <SettingsRow
          icon="pin"
          label="الموقع"
          value={locationValue(location)}
          onPress={() => onOpenLocation?.()}
          last
        />
      </SettingsGroup>
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}
      >
        الأذكار
      </AppText>
      {/* «إشعار حديث اليوم» comes with the hadith (Release 3). */}
      <SettingsGroup>
        <SettingsRow
          icon="beads"
          label="تكرار الأذكار"
          value={frequencyValue(adhkarReminders)}
          onPress={() => onOpenAdhkarSettings?.()}
        />
        <SettingsRow
          icon="moon"
          label="لا تزعجني"
          value={quietValue(adhkarReminders)}
          onPress={() => onOpenAdhkarSettings?.()}
          last
        />
      </SettingsGroup>
      {/* «التخزين» («مساحة التلاوات») comes with downloads (Release 2). */}
      <AppText
        accessibilityRole="header"
        size={13}
        weight={600}
        color={colors.primary}
        style={styles.section}
      >
        طه
      </AppText>
      <SettingsGroup>
        <SettingsRow
          icon="star"
          label="عن التطبيق والمصادر"
          value={versionText()}
          onPress={() => onOpenAbout?.()}
          last
        />
      </SettingsGroup>
      <CalcMethodSheet visible={sheet === 'method'} onClose={close} />
      <AsrMadhabSheet visible={sheet === 'madhab'} onClose={close} />
      <PreAdhanSheet visible={sheet === 'preAdhan'} onClose={close} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  section: { marginTop: 14, marginBottom: 6, marginHorizontal: 20 },
});
