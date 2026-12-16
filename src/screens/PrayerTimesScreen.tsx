import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AdhanBannerSlot } from '../adhan/AdhanBanner';
import { preAdhanFooter } from '../adhan/copy';
import { useSetupState } from '../adhan/useSetupState';
import { useSavedLocation } from '../location/store';
import {
  formatCountdown,
  formatGregorian,
  formatHijri,
  formatTime,
} from '../prayer/format';
import { madhabInfo, methodInfo } from '../prayer/methods';
import { nextPrayer } from '../prayer/next';
import { addDays, localDateOf, prayerLabel, ROW_KEYS } from '../prayer/times';
import { useNow } from '../prayer/useNow';
import { usePrayerDay } from '../prayer/usePrayerDay';
import { updateSettings, useSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { PressableTarget } from '../ui/PressableTarget';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';

/** Text color of the «الجاية» badge, the same in light and dark (S04, S04Dark). */
const BADGE_TEXT = '#F3DFA8';

type Props = {
  /** The gear (S11). */
  onOpenSettings: () => void;
  /** «تغيير المدينة» (feature 3 US5). Hidden until given. */
  onChangeCity?: () => void;
  /** «اتجاه القبلة» (feature 3 US3). Hidden until given. */
  onOpenQibla?: () => void;
};

/**
 * «مواقيت الصلاة» (S04, FR-007). The shown day is kept as an offset from today, so at midnight or
 * after a clock change the screen moves to the new day by itself (US1 scenario 7). Feature 4 adds
 * the adhan bells (FR-017), the adhan banners (FR-030) and the pre-adhan footer part (FR-025).
 */
export function PrayerTimesScreen({
  onOpenSettings,
  onChangeCity,
  onOpenQibla,
}: Props) {
  const { colors } = useTheme();
  const now = useNow(1000);
  const [offset, setOffset] = useState(0);
  const location = useSavedLocation();
  const { prayerMethod, asrMadhab, adhanBells, preAdhan } = useSettings();
  const { notifications } = useSetupState();

  const todayDate = localDateOf(now);
  const today = usePrayerDay(todayDate);
  const tomorrow = usePrayerDay(addDays(todayDate, 1));
  const shown = usePrayerDay(addDays(todayDate, offset));

  if (!today || !tomorrow || !shown || !location) {
    return <View style={[styles.screen, { backgroundColor: colors.bg }]} />;
  }

  const isToday = offset === 0;
  const next = isToday ? nextPrayer(now, today, tomorrow) : null;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="مواقيت الصلاة"
        titleColor="ink"
        end={
          <RoundButton
            icon="gear"
            accessibilityLabel="الإعدادات"
            onPress={onOpenSettings}
          />
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <AdhanBannerSlot screen="prayer" />
        <View style={styles.placeRow}>
          <View style={styles.place}>
            <Icon name="pin" size={16} color={colors.primary} />
            <AppText size={14}>{location.placeName}</AppText>
          </View>
          {onChangeCity ? (
            <Pressable
              accessibilityRole="button"
              onPress={onChangeCity}
              hitSlop={{ top: 2, bottom: 2 }}
              style={styles.link}
            >
              <AppText size={13} weight={600} color={colors.primary}>
                تغيير المدينة
              </AppText>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.dateRow}>
          <DayArrow
            icon="back"
            label="اليوم السابق"
            onPress={() => setOffset(o => o - 1)}
          />
          <View style={styles.dates}>
            <AppText size={15} weight={600} style={styles.center}>
              {formatGregorian(shown.date)}
            </AppText>
            <AppText size={13} color={colors.muted} style={styles.center}>
              {formatHijri(shown.hijri)}
            </AppText>
          </View>
          <DayArrow
            icon="forward"
            label="اليوم التالي"
            onPress={() => setOffset(o => o + 1)}
          />
        </View>

        {next ? (
          <View style={styles.countdown}>
            <AppText size={13} color={colors.muted} style={styles.center}>
              {`باقي على ${prayerLabel(
                next.key,
                next.isTomorrow ? tomorrow.isFriday : today.isFriday,
              )}`}
            </AppText>
            <AppText
              size={40}
              weight={700}
              color={colors.primary}
              style={[styles.center, styles.countdownText]}
              testID="prayer-countdown"
            >
              {formatCountdown(next.at.getTime() - now.getTime())}
            </AppText>
          </View>
        ) : null}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {ROW_KEYS.map(key => {
            const isNext =
              next !== null && !next.isTomorrow && next.key === key;
            return (
              <View
                key={key}
                testID={`prayer-row-${key}`}
                accessibilityLabel={
                  isNext
                    ? `${prayerLabel(key, shown.isFriday)} ${formatTime(
                        shown[key],
                        true,
                      )}، الجاية`
                    : undefined
                }
                style={[
                  styles.row,
                  isNext && { backgroundColor: colors.goldbg },
                ]}
              >
                <View style={styles.rowName}>
                  <AppText size={16} weight={600}>
                    {prayerLabel(key, shown.isFriday)}
                  </AppText>
                  {isNext ? (
                    <AppText
                      size={11}
                      weight={600}
                      color={BADGE_TEXT}
                      style={[styles.badge, { backgroundColor: colors.inkbg }]}
                    >
                      الجاية
                    </AppText>
                  ) : null}
                </View>
                <AppText size={16} weight={600}>
                  {formatTime(shown[key], true)}
                </AppText>
                {key === 'sunrise' ? (
                  <View style={styles.bellSpace} />
                ) : (
                  <Bell
                    name={prayerLabel(key, shown.isFriday)}
                    sound={adhanBells[key] === 'sound'}
                    notificationsOff={!notifications}
                    color={isNext ? colors.ink : colors.primary}
                    onPress={() =>
                      updateSettings({
                        adhanBells: {
                          ...adhanBells,
                          [key]:
                            adhanBells[key] === 'sound' ? 'silent' : 'sound',
                        },
                      })
                    }
                  />
                )}
              </View>
            );
          })}
        </View>

        <AppText size={12} color={colors.muted} style={styles.footer}>
          {[
            preAdhanFooter(preAdhan),
            methodInfo(prayerMethod).name,
            `العصر: ${madhabInfo(asrMadhab).name}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </AppText>

        {onOpenQibla ? (
          <Pressable
            accessibilityRole="button"
            onPress={onOpenQibla}
            style={[styles.qibla, { backgroundColor: colors.strip }]}
          >
            <Icon name="compass" size={24} color={colors.primary} />
            <AppText size={15} weight={600} style={styles.qiblaText}>
              اتجاه القبلة
            </AppText>
            <Icon name="forward" size={20} color={colors.primary} />
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

/**
 * S04 bell (FR-017): adhan sound or a silent notification for this prayer. With notifications
 * off every bell shows the off icon (S31). A change re-plans through sync.ts.
 */
function Bell({
  name,
  sound,
  notificationsOff,
  color,
  onPress,
}: {
  name: string;
  sound: boolean;
  notificationsOff: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <PressableTarget
      width={44}
      height={44}
      accessibilityRole="button"
      accessibilityLabel={`جرس ${name}، ${sound ? 'بصوت الأذان' : 'صامت'}`}
      onPress={onPress}
      style={styles.bell}
    >
      <Icon
        name={sound && !notificationsOff ? 'bell' : 'belloff'}
        size={20}
        color={color}
      />
    </PressableTarget>
  );
}

function DayArrow({
  icon,
  label,
  onPress,
}: {
  icon: 'back' | 'forward';
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableTarget
      width={44}
      height={44}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.arrow,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Icon name={icon} size={18} color={colors.primary} />
    </PressableTarget>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: 24 },
  center: { textAlign: 'center' },
  placeRow: {
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  place: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  dateRow: {
    marginTop: 8,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dates: { flex: 1, alignItems: 'center' },
  arrow: {
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: { marginTop: 14, marginHorizontal: 20 },
  countdownText: { letterSpacing: 1 },
  card: {
    marginTop: 12,
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 18,
    padding: 8,
    gap: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingStart: 12,
    paddingEnd: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rowName: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bell: { alignItems: 'center', justifyContent: 'center' },
  bellSpace: { width: 44 },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  footer: { marginTop: 10, marginHorizontal: 20 },
  qibla: {
    marginTop: 12,
    marginHorizontal: 20,
    borderRadius: 16,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qiblaText: { flex: 1 },
});
