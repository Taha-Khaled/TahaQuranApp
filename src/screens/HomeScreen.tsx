import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AdhanBannerSlot } from '../adhan/AdhanBanner';
import { usePeriod } from '../adhkar/usePeriod';
import { useSavedLocation } from '../location/store';
import { formatGregorian, formatHijri } from '../prayer/format';
import { addDays, localDateOf } from '../prayer/times';
import { useNow } from '../prayer/useNow';
import { usePrayerDay } from '../prayer/usePrayerDay';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import type { IconName } from '../ui/iconPaths';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { ContinueCard } from '../mushaf/ContinueCard';
import type { AyahRef } from '../mushaf/meta';
import { PrayerCard } from './PrayerCard';

type Props = {
  /** Opens Settings (the gear, contracts/navigation.md). */
  onOpenSettings: () => void;
  /** The prayer card opens «المواقيت». */
  onOpenPrayerTimes: () => void;
  /** The «القبلة» shortcut opens the qibla screen. */
  onOpenQibla: () => void;
  /** «كمّل القراءة» (feature 5): opens the reader at the saved ayah. */
  onContinueReading?: (ayah: AyahRef) => void;
  /** The adhan setup banner opens S12 (FR-030). */
  onOpenBattery?: () => void;
  /** Feature 6 «السبحة»: opens S10. */
  onOpenSebha?: () => void;
  /** Feature 6 «أذكار الصباح/المساء»: opens that tab of S09. */
  onOpenAdhkar?: (tab: 'morning' | 'evening') => void;
};

/**
 * Home (S01, FR-010, FR-011) in Release 1: greeting, dates, place, the adhan banner (feature 4),
 * the prayer card, «كمّل القراءة» (feature 5) and the shortcuts «القبلة», «السبحة» and «أذكار
 * الصباح/المساء» (feature 6, FR-022). Hadith of the day and the mini player come in later releases.
 */
export function HomeScreen({
  onOpenSettings,
  onOpenPrayerTimes,
  onOpenQibla,
  onOpenBattery,
  onContinueReading,
  onOpenSebha,
  onOpenAdhkar,
}: Props) {
  const { colors } = useTheme();
  // Minute precision is enough here (research R2).
  const now = useNow(15000);
  const location = useSavedLocation();
  const todayDate = localDateOf(now);
  const today = usePrayerDay(todayDate);
  const tomorrow = usePrayerDay(addDays(todayDate, 1));
  // FR-022: «أذكار الصباح» from Fajr to Asr, «أذكار المساء» from Asr to Fajr.
  const { defaultTab } = usePeriod();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="السلام عليكم"
        titleSize={24}
        layout="home"
        end={
          <RoundButton
            icon="gear"
            accessibilityLabel="الإعدادات"
            onPress={onOpenSettings}
          />
        }
      >
        {today ? (
          <AppText size={13} color={colors.muted}>
            {`${formatGregorian(today.date)} · ${formatHijri(today.hijri)}`}
          </AppText>
        ) : null}
        {location ? (
          <View style={styles.place}>
            <Icon name="pin" size={14} color={colors.primary} />
            <AppText size={13} color={colors.muted}>
              {location.placeName}
            </AppText>
          </View>
        ) : null}
      </ScreenHeader>
      <ScrollView contentContainerStyle={styles.content}>
        <AdhanBannerSlot screen="home" onOpenBattery={onOpenBattery} />
        {today && tomorrow ? (
          <PrayerCard
            now={now}
            today={today}
            tomorrow={tomorrow}
            onPress={onOpenPrayerTimes}
          />
        ) : null}
        {onContinueReading ? (
          <ContinueCard variant="home" onOpen={onContinueReading} />
        ) : null}
        <View style={styles.shortcuts}>
          <Shortcut icon="kaaba" label="القبلة" onPress={onOpenQibla} />
          {onOpenSebha ? (
            <Shortcut icon="beads" label="السبحة" onPress={onOpenSebha} />
          ) : (
            <View style={styles.slot} />
          )}
          {onOpenAdhkar ? (
            <Shortcut
              icon={defaultTab === 'morning' ? 'sun' : 'moon'}
              label={defaultTab === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'}
              onPress={() => onOpenAdhkar(defaultTab)}
            />
          ) : (
            <View style={styles.slot} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Shortcut({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.shortcut,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.shortcutIcon, { backgroundColor: colors.tint }]}>
        <Icon name={icon} size={20} color={colors.primary} />
      </View>
      <AppText size={13} weight={600}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 24 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  // Three equal columns as in S01.
  shortcuts: {
    marginTop: 12,
    marginHorizontal: 20,
    flexDirection: 'row',
    gap: 10,
  },
  shortcut: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  slot: { flex: 1 },
  shortcutIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
