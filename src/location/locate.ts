import { PermissionsAndroid } from 'react-native';
import { nearestPlace } from '../places/nearest';
import type { SavedLocation } from './location';
import NativeTahaLocation, { type Position } from './NativeTahaLocation';

/** Spec FR-007: give up on the position after 15 seconds. */
export const LOCATE_TIMEOUT_MS = 15000;

/**
 * The native request with a limit enforced here too: whatever the phone does (a provider that
 * never answers, a lost callback), this settles after LOCATE_TIMEOUT_MS and cancels the native
 * request, so the screen never stays on «بندوّر على موقعك…». Shared with the GPS refresh (refresh.ts).
 */
export function getPositionWithin(timeoutMs: number): Promise<Position> {
  return new Promise<Position>((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => {
      if (done) {
        return;
      }
      done = true;
      try {
        NativeTahaLocation.cancelCurrentPosition();
      } catch {
        // Nothing to cancel.
      }
      reject(Object.assign(new Error('TIMEOUT'), { code: 'TIMEOUT' }));
    }, timeoutMs);

    let request: Promise<Position>;
    try {
      request = NativeTahaLocation.getCurrentPosition(timeoutMs);
    } catch (error) {
      request = Promise.reject(error);
    }
    request.then(
      position => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve(position);
        }
      },
      error => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          reject(error);
        }
      },
    );
  });
}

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
    const position = await getPositionWithin(LOCATE_TIMEOUT_MS);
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
