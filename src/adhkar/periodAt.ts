import { getSavedLocation } from '../location/store';
import { addDays, computeDay, localDateOf } from '../prayer/times';
import { getSettings } from '../settings/store';
import { fallbackPeriod, periodOf, type Period } from './period';

/** The adhkar period at `now` for the saved city and the prayer settings (research R4). */
export function periodAt(now: Date): Period {
  const location = getSavedLocation();
  if (!location) return fallbackPeriod(now);
  const { prayerMethod, asrMadhab } = getSettings();
  const coords = { latitude: location.latitude, longitude: location.longitude };
  const settings = { prayerMethod, asrMadhab };
  const today = localDateOf(now);
  return periodOf(
    now,
    computeDay(coords, addDays(today, -1), settings),
    computeDay(coords, today, settings),
    computeDay(coords, addDays(today, 1), settings),
  );
}
