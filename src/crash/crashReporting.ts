import { getApps } from '@react-native-firebase/app';
import {
  crash,
  getCrashlytics,
  setCrashlyticsCollectionEnabled,
} from '@react-native-firebase/crashlytics';
import { CRASH_REPORTING_CONFIGURED } from '../config/buildFlags';

/**
 * The only module that talks to Firebase (FR-013, research R10). Crash reports carry only what
 * the privacy policy lists: no custom keys, no user id, no logs.
 */

/** True only when the build has the Firebase config and the default app is initialized. */
export function isCrashReportingReady(): boolean {
  if (!CRASH_REPORTING_CONFIGURED) {
    return false;
  }
  try {
    return getApps().length > 0;
  } catch {
    return false;
  }
}

let enabled = false;

/**
 * Turns collection on. firebase.json keeps it off until this runs, so nothing is collected in a
 * build without the config file. Called once at startup.
 */
export function enableCrashReporting(): void {
  if (enabled || !isCrashReportingReady()) {
    return;
  }
  enabled = true;
  setCrashlyticsCollectionEnabled(getCrashlytics(), true).catch(() => {});
}

/** How long the test crash waits for the native crash before throwing from JS. */
export const TEST_CRASH_FALLBACK_MS = 1500;

/**
 * Hidden test crash for test builds (one tap on the Settings title). The native crash only fires
 * when collection is on, so it turns collection on first. If the app is still alive after
 * TEST_CRASH_FALLBACK_MS (no Firebase app, or the native crash was skipped), it throws from JS:
 * the app always closes, and the JS crash is reported when Crashlytics is running.
 */
export function testCrash(): void {
  if (CRASH_REPORTING_CONFIGURED) {
    try {
      const crashlytics = getCrashlytics();
      setCrashlyticsCollectionEnabled(crashlytics, true)
        .catch(() => {})
        .then(() => crash(crashlytics));
    } catch {
      // No Firebase app: the JS throw below still closes the app.
    }
  }
  setTimeout(() => {
    throw new Error('Taha test crash');
  }, TEST_CRASH_FALLBACK_MS);
}
