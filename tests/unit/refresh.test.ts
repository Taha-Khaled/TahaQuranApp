import { PermissionsAndroid } from 'react-native';
import NativeTahaLocation from '../../src/location/NativeTahaLocation';
import {
  REFRESH_INTERVAL_MS,
  refreshGpsLocation,
  resetRefreshForTests,
} from '../../src/location/refresh';
import { getSavedLocation, saveLocation } from '../../src/location/store';

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const getCurrentPosition = NativeTahaLocation.getCurrentPosition as jest.Mock;
const cancelCurrentPosition = NativeTahaLocation.cancelCurrentPosition as jest.Mock;
const check = jest.spyOn(PermissionsAndroid, 'check');
const request = jest.spyOn(PermissionsAndroid, 'requestMultiple');

const cairo = {
  latitude: 30.0626,
  longitude: 31.2497,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
} as const;

const T0 = 1_800_000_000_000;

function grant(fine: boolean, coarse = false) {
  check.mockImplementation(async permission => (permission === FINE ? fine : coarse));
}

beforeEach(() => {
  resetRefreshForTests();
  check.mockReset();
  request.mockReset();
  getCurrentPosition.mockReset();
  cancelCurrentPosition.mockReset();
  saveLocation({ ...cairo, source: 'gps' });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('refreshGpsLocation (FR-021)', () => {
  test('a picker location is never refreshed', async () => {
    saveLocation({ ...cairo, source: 'picker' });
    grant(true);
    expect(await refreshGpsLocation(T0)).toBe('skipped');
    expect(check).not.toHaveBeenCalled();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  test('permission not granted → nothing, and it is never requested', async () => {
    grant(false, false);
    expect(await refreshGpsLocation(T0)).toBe('failed');
    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(getSavedLocation()).toMatchObject({ placeName: 'القاهرة' });
  });

  test('approximate permission is enough', async () => {
    grant(false, true);
    getCurrentPosition.mockResolvedValueOnce({ latitude: 30.0626, longitude: 31.2497, accuracy: 900 });
    expect(await refreshGpsLocation(T0)).toBe('unchanged');
    expect(getCurrentPosition).toHaveBeenCalledWith(15000);
  });

  test('no position (error) → nothing changes', async () => {
    grant(true);
    getCurrentPosition.mockRejectedValueOnce(Object.assign(new Error('UNAVAILABLE'), { code: 'UNAVAILABLE' }));
    expect(await refreshGpsLocation(T0)).toBe('failed');
    expect(getSavedLocation()).toMatchObject({ placeName: 'القاهرة', latitude: 30.0626 });
  });

  test('no answer within 15 s → gives up, cancels, nothing changes', async () => {
    jest.useFakeTimers();
    grant(true);
    getCurrentPosition.mockReturnValueOnce(new Promise(() => {}));
    const result = refreshGpsLocation(T0);
    await jest.advanceTimersByTimeAsync(15000);
    expect(await result).toBe('failed');
    expect(cancelCurrentPosition).toHaveBeenCalled();
    expect(getSavedLocation()).toMatchObject({ placeName: 'القاهرة' });
  });

  test('moved 1 km or less → keeps the saved location', async () => {
    grant(true);
    const before = getSavedLocation();
    // About 0.9 km north.
    getCurrentPosition.mockResolvedValueOnce({ latitude: 30.0707, longitude: 31.2497, accuracy: 10 });
    expect(await refreshGpsLocation(T0)).toBe('unchanged');
    expect(getSavedLocation()).toBe(before);
  });

  test('moved more than 1 km → saves the exact position with the nearest place (source gps)', async () => {
    grant(true);
    // Alexandria, about 180 km away.
    getCurrentPosition.mockResolvedValueOnce({ latitude: 31.2, longitude: 29.92, accuracy: 10 });
    expect(await refreshGpsLocation(T0)).toBe('saved');
    expect(getSavedLocation()).toMatchObject({
      latitude: 31.2,
      longitude: 29.92,
      placeName: 'الإسكندرية',
      countryCode: 'EG',
      source: 'gps',
    });
  });

  test('at most one attempt per 5 minutes', async () => {
    grant(true);
    getCurrentPosition.mockResolvedValue({ latitude: 30.0626, longitude: 31.2497, accuracy: 10 });
    expect(await refreshGpsLocation(T0)).toBe('unchanged');
    expect(await refreshGpsLocation(T0 + REFRESH_INTERVAL_MS - 1)).toBe('skipped');
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(await refreshGpsLocation(T0 + REFRESH_INTERVAL_MS)).toBe('unchanged');
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
  });

  test('a place picked while waiting is kept', async () => {
    grant(true);
    let answer: (p: object) => void = () => {};
    getCurrentPosition.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));
    const result = refreshGpsLocation(T0);
    await Promise.resolve();
    await Promise.resolve();
    saveLocation({ ...cairo, placeName: 'الجيزة', source: 'picker' });
    answer({ latitude: 31.2, longitude: 29.92, accuracy: 10 });
    expect(await result).toBe('skipped');
    expect(getSavedLocation()).toMatchObject({ placeName: 'الجيزة', source: 'picker' });
  });
});
