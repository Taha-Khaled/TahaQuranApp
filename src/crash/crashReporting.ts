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

/** Hidden test crash for test builds (Settings title long press). Does nothing when not ready. */
export function testCrash(): void {
  if (!isCrashReportingReady()) {
    return;
  }
  crash(getCrashlytics());
}
