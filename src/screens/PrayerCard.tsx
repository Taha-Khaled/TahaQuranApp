import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatTime, formatTimeLeft } from '../prayer/format';
import { nextPrayer } from '../prayer/next';
import { PRAYER_KEYS, prayerLabel } from '../prayer/times';
import type { PrayerDay } from '../prayer/usePrayerDay';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';

/** Text color of the marked prayer in the five-prayer row, the same in light and dark (S01). */
const MARKED_TEXT = '#F3DFA8';

type Props = {
  now: Date;
  today: PrayerDay;
  tomorrow: PrayerDay;
  /** Opens «المواقيت» (US2 scenario 4). */
  onPress: () => void;
};

/**
 * Home's prayer card (S01, FR-010): the next prayer, the time left in words, its time, and the
 * five prayers of the next prayer's day (tomorrow's after Isha) with the next one marked.
 */
export function PrayerCard({ now, today, tomorrow, onPress }: Props) {
  const { colors } = useTheme();
  const next = nextPrayer(now, today, tomorrow);
  const day = next.isTomorrow ? tomorrow : today;
  const name = prayerLabel(next.key, day.isFriday);
  const timeLeft = formatTimeLeft(next.at.getTime() - now.getTime());
  const time = formatTime(next.at, true);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`الصلاة الجاية ${name}، ${timeLeft}، ${time}`}
      onPress={onPress}
      testID="prayer-card"
      style={[styles.card, { backgroundColor: colors.goldbg, borderColor: colors.goldline }]}>
      <View style={styles.top}>
        <View style={styles.names}>
          <AppText size={13} color={colors.deep}>
            الصلاة الجاية
          </AppText>
          <AppText size={32} weight={700} style={styles.big}>
            {name}
          </AppText>
          <AppText size={14} color={colors.deep}>
            {timeLeft}
          </AppText>
        </View>
        <AppText size={26} weight={700}>
          {time}
        </AppText>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.deep }]} />
      <View style={styles.row}>
        {PRAYER_KEYS.map(key => {
          const marked = key === next.key;
          return (
            <View
              key={key}
              testID={`card-prayer-${key}`}
              style={[styles.cell, marked && { backgroundColor: colors.inkbg }]}>
              <AppText
                size={12}
                weight={marked ? 600 : 400}
                color={marked ? MARKED_TEXT : colors.deep}>
                {prayerLabel(key, day.isFriday)}
              </AppText>
              <AppText
                size={13}
                weight={marked ? 700 : 600}
                color={marked ? MARKED_TEXT : undefined}>
                {formatTime(day[key], false)}
              </AppText>
            </View>
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    marginHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 12,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
  },
  names: { gap: 2, flexShrink: 1 },
  big: { lineHeight: 38 },
  divider: { height: 1, opacity: 0.4 },
  row: { flexDirection: 'row', gap: 4 },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: 10,
  },
});
