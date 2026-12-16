import { PRAYER_KEYS, type DayTimes, type PrayerKey } from '../prayer/times';

/**
 * research R4: the adhkar day and the reset moments, from the prayer times of yesterday, today
 * and tomorrow (pure, tested).
 */
export type Period = {
  /** The latest Fajr at or before now: morning, evening, sleep, «عامة», chapters and the sebha. */
  dayStart: number;
  /** The latest of the five prayer times at or before now: «بعد الصلاة». */
  lastPrayer: { key: PrayerKey; at: number };
  /** «الصباح» from Fajr to Asr, «المساء» from Asr to the next Fajr (FR-006). */
  defaultTab: 'morning' | 'evening';
  /** The next prayer time after now: the next moment anything above can change. */
  nextReset: number;
};

export function periodOf(
  now: Date,
  yesterday: DayTimes,
  today: DayTimes,
  tomorrow: DayTimes,
): Period {
  const t = now.getTime();
  const days = [yesterday, today, tomorrow];
  const events = days
    .flatMap(day =>
      PRAYER_KEYS.map(key => ({ key, at: day[key].getTime(), day })),
    )
    .sort((a, b) => a.at - b.at);
  const past = events.filter(e => e.at <= t);
  const last = past[past.length - 1] ?? events[0]!;
  const fajrs = past.filter(e => e.key === 'fajr');
  const fajr = fajrs[fajrs.length - 1] ?? events[0]!;
  const next = events.find(e => e.at > t);
  return {
    dayStart: fajr.at,
    lastPrayer: { key: last.key, at: last.at },
    defaultTab: t < fajr.day.asr.getTime() ? 'morning' : 'evening',
    nextReset: next ? next.at : t + 60 * 60 * 1000,
  };
}

/**
 * Without a saved place (never after first run): the day starts at midnight and «بعد الصلاة»
 * follows it too; the tab switches at 15:00.
 */
export function fallbackPeriod(now: Date): Period {
  const midnight = new Date(now);
  midnight.setHours(0, 0, 0, 0);
  const next = new Date(midnight);
  next.setDate(next.getDate() + 1);
  return {
    dayStart: midnight.getTime(),
    lastPrayer: { key: 'isha', at: midnight.getTime() },
    defaultTab: now.getHours() < 15 ? 'morning' : 'evening',
    nextReset: next.getTime(),
  };
}
