import { PermissionsAndroid } from 'react-native';
import { nearestPlace } from '../places/nearest';
import type { SavedLocation } from './location';
import NativeTahaLocation from './NativeTahaLocation';

/** Spec FR-007: give up on the position after 15 seconds. */
export const LOCATE_TIMEOUT_MS = 15000;

export type LocateResult =
  | { kind: 'located'; location: Omit<SavedLocation, 'schemaVersion' | 'savedAt'> }
  | { kind: 'failed'; reason: 'denied' | 'unavailable' };

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const COARSE = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;

/**
 * Asks for the location permission (precise or approximate, either is enough), gets one position
 * and names it after the nearest governorate (data-model.md, «Location attempt»). Never opens the
 * phone's settings: `never_ask_again` comes back at once with no dialog and counts as a refusal,
 * so tapping again never loops (US3 scenario 2).
 */
export async function locateAndBuildLocation(): Promise<LocateResult> {
  let granted: boolean;
  try {
    const result = await PermissionsAndroid.requestMultiple([FINE, COARSE]);
    granted =
      result[FINE] === PermissionsAndroid.RESULTS.GRANTED ||
      result[COARSE] === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    granted = false;
  }
  if (!granted) {
    return { kind: 'failed', reason: 'denied' };
  }

  try {
    const position = await NativeTahaLocation.getCurrentPosition(LOCATE_TIMEOUT_MS);
    const { country, place } = nearestPlace(position.latitude, position.longitude);
    return {
      kind: 'located',
      location: {
        latitude: position.latitude,
        longitude: position.longitude,
        placeName: place.name,
        countryCode: country.code,
        countryName: country.name,
        source: 'gps',
      },
    };
  } catch {
    // UNAVAILABLE (location off, no provider) or TIMEOUT: both lead to the picker.
    return { kind: 'failed', reason: 'unavailable' };
  }
}
