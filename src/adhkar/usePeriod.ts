import { useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import { useSavedLocation } from '../location/store';
import { useSettings } from '../settings/store';
import type { Period } from './period';
import { periodAt } from './periodAt';

/** Longest single wait; a late timer (sleep, clock change) is caught on the next wake. */
const MAX_WAIT_MS = 60 * 60 * 1000;

/**
 * The adhkar period for now (research R4), recomputed when the saved city or prayer settings
 * change, when the screen gets focus, when the app comes to the foreground, and by a timer at the
 * next reset moment, so counters go to zero on screen when Fajr passes (spec edge cases).
 */
export function usePeriod(): Period {
  const location = useSavedLocation();
  const { prayerMethod, asrMadhab } = useSettings();
  // Outside a navigator (Home in tests) there is no focus event; the timer and AppState remain.
  const navigation = useContext(NavigationContext);
  const [now, setNow] = useState(() => new Date());
  const period = useMemo(
    () => periodAt(now),
    // The place and settings are read inside periodAt; they are listed so a change recomputes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [now, location, prayerMethod, asrMadhab],
  );

  useEffect(
    () => navigation?.addListener('focus', () => setNow(new Date())),
    [navigation],
  );

  useEffect(() => {
    const wait = Math.min(
      MAX_WAIT_MS,
      Math.max(0, period.nextReset - Date.now()) + 50,
    );
    const timer = setTimeout(() => setNow(new Date()), wait);
    return () => clearTimeout(timer);
  }, [now, period.nextReset]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setNow(new Date());
    });
    return () => subscription.remove();
  }, []);

  return period;
}
