import { PRAYER_KEYS, type DayTimes, type PrayerKey } from './times';

export type NextPrayer = { key: PrayerKey; at: Date; isTomorrow: boolean };

/**
 * data-model.md «NextPrayer»: the first of today's five prayers after `now` (a prayer whose time
 * equals `now` has passed), else tomorrow's Fajr. Sunrise is never returned.
 */
export function nextPrayer(now: Date, today: DayTimes, tomorrow: DayTimes): NextPrayer {
  const t = now.getTime();
  for (const key of PRAYER_KEYS) {
    if (today[key].getTime() > t) {
      return { key, at: today[key], isTomorrow: false };
    }
  }
  return { key: 'fajr', at: tomorrow.fajr, isTomorrow: true };
}
