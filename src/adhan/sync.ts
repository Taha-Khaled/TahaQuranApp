import { AppState } from 'react-native';
import {
  getSavedLocation,
  subscribe as subscribeLocation,
} from '../location/store';
import type { SavedLocation } from '../location/location';
import { buildAdhkarPlan } from '../reminders/plan';
import type { AppSettings } from '../settings/settings';
import { getSettings, subscribe as subscribeSettings } from '../settings/store';
import TahaAdhan from './NativeTahaAdhan';
import { buildPlan } from './plan';
import { getSetupState, subscribeSetupState } from './useSetupState';

/** Changes to the city or settings are grouped, so a run of taps sends one plan (research R10). */
export const REPLAN_DEBOUNCE_MS = 300;

/**
 * Builds the 7-day adhan plan and the 2-day adhkar reminders (feature 7, research R1) from the saved
 * city and settings and hands them to Android as one list (research R1).
 */
export function replanNow(now: Date = new Date()): void {
  const location = getSavedLocation();
  const settings = getSettings();
  const lastShown = TahaAdhan.getLastAdhkarShown();
  const plan = location
    ? [
        ...buildPlan(now, location, settings),
        ...buildAdhkarPlan(
          now,
          location,
          settings,
          lastShown > 0 ? lastShown : null,
        ),
      ]
    : [];
  TahaAdhan.setPlan(JSON.stringify(plan));
}

/** The settings that change the plan (adhan and adhkar reminders); appearance alone does not. */
function planKey(location: SavedLocation | null, s: AppSettings): string {
  return JSON.stringify([
    location && [
      location.latitude,
      location.longitude,
      location.placeName,
      location.countryCode,
    ],
    s.prayerMethod,
    s.asrMadhab,
    s.adhanBells,
    s.adhanVoice,
    s.adhanGradual,
    s.adhanRespectSilent,
    s.preAdhan,
    s.adhkarReminders,
  ]);
}

/**
 * Keeps the stored plan in step with the app (research R10): once now, whenever the app comes
 * back to the front, and after a change of city or adhan settings. Also makes sure the daily
 * background re-plan exists (research R6). Returns a function that stops it.
 */
export function startAdhanSync(): () => void {
  let key = planKey(getSavedLocation(), getSettings());
  let timer: ReturnType<typeof setTimeout> | null = null;

  const schedule = () => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      replanNow();
    }, REPLAN_DEBOUNCE_MS);
  };
  const onStoreChange = () => {
    const next = planKey(getSavedLocation(), getSettings());
    if (next !== key) {
      key = next;
      schedule();
    }
  };

  replanNow();
  TahaAdhan.ensureDailyRefresh();
  const offLocation = subscribeLocation(onStoreChange);
  const offSettings = subscribeSettings(onStoreChange);
  // Exact alarms allowed again: register the plan as exact alarms now (research R2).
  const offSetup = subscribeSetupState(previous => {
    if (!previous.exactAlarms && getSetupState().exactAlarms) {
      replanNow();
    }
  });
  const appState = AppState.addEventListener('change', state => {
    if (state === 'active') {
      replanNow();
    }
  });
  return () => {
    if (timer) {
      clearTimeout(timer);
    }
    offLocation();
    offSettings();
    offSetup();
    appState.remove();
  };
}

/** The background job's task (research R6): the app is closed, so only re-plan. */
export async function replanInBackground(): Promise<void> {
  replanNow();
}
