import { useMemo } from 'react';
import { useSavedLocation } from '../location/store';
import { useSettings } from '../settings/store';
import { hijriDate } from './hijri';
import { computeDay, type DayTimes, type LocalDate } from './times';

export type PrayerDay = DayTimes & { hijri: LocalDate };

/**
 * One day's times for the saved location and the current settings (data-model.md DayTimes).
 * Recomputed only when the date, place, method or madhab changes; a settings change applies at
 * once to every screen (FR-018). Null only before a location exists (never after first run).
 */
export function usePrayerDay(date: LocalDate): PrayerDay | null {
  const location = useSavedLocation();
  const { prayerMethod, asrMadhab } = useSettings();
  const { year, month, day } = date;
  const latitude = location?.latitude;
  const longitude = location?.longitude;
  return useMemo(() => {
    if (latitude === undefined || longitude === undefined) {
      return null;
    }
    const d = { year, month, day };
    return {
      ...computeDay({ latitude, longitude }, d, { prayerMethod, asrMadhab }),
      hijri: hijriDate(d),
    };
  }, [latitude, longitude, year, month, day, prayerMethod, asrMadhab]);
}
