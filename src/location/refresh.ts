import { PermissionsAndroid } from 'react-native';
import { haversineKm, nearestPlace } from '../places/nearest';
import { getPositionWithin, LOCATE_TIMEOUT_MS } from './locate';
import { getSavedLocation, saveLocation } from './store';

/** FR-021: a smaller move keeps the saved location. */
export const REFRESH_MIN_MOVE_KM = 1;
/** research R9: at most one attempt per 5 minutes. */
export const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export type RefreshResult = 'skipped' | 'failed' | 'unchanged' | 'saved';

let lastAttemptAt: number | null = null;
let running = false;

/** Tests only: forget the last attempt. */
export function resetRefreshForTests(): void {
  lastAttemptAt = null;
  running = false;
}

async function permissionGranted(): Promise<boolean> {
  try {
    const [fine, coarse] = await Promise.all([
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION),
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION),
    ]);
    return fine || coarse;
  } catch {
    return false;
  }
}

/**
 * Quiet GPS refresh when the app comes to the foreground (FR-021, research R9). Only for a
 * location that came from GPS; never asks for the permission; 15-second limit; saves only a move
 * of more than 1 km, named after the nearest place. Never throws and never shows anything.
 */
export async function refreshGpsLocation(now: number = Date.now()): Promise<RefreshResult> {
  const saved = getSavedLocation();
  if (saved === null || saved.source !== 'gps') {
    return 'skipped';
  }
  if (running || (lastAttemptAt !== null && now - lastAttemptAt < REFRESH_INTERVAL_MS)) {
    return 'skipped';
  }
  lastAttemptAt = now;
  running = true;
  try {
    if (!(await permissionGranted())) {
      return 'failed';
    }
    let position;
    try {
      position = await getPositionWithin(LOCATE_TIMEOUT_MS);
    } catch {
      return 'failed';
    }
    // The user may have picked another place while we waited: theirs wins.
    const current = getSavedLocation();
    if (current === null || current.source !== 'gps') {
      return 'skipped';
    }
    const movedKm = haversineKm(
      current.latitude,
      current.longitude,
      position.latitude,
      position.longitude,
    );
    if (!(movedKm > REFRESH_MIN_MOVE_KM)) {
      return 'unchanged';
    }
    const { country, place } = nearestPlace(position.latitude, position.longitude);
    saveLocation({
      latitude: position.latitude,
      longitude: position.longitude,
      placeName: place.name,
      countryCode: country.code,
      countryName: country.name,
      source: 'gps',
    });
    return 'saved';
  } catch {
    return 'failed';
  } finally {
    running = false;
  }
}
