import { PermissionsAndroid } from 'react-native';
import { locateAndBuildLocation } from '../../src/location/locate';
import NativeTahaLocation from '../../src/location/NativeTahaLocation';

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const COARSE = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
const { GRANTED, DENIED, NEVER_ASK_AGAIN } = PermissionsAndroid.RESULTS;

const getCurrentPosition = NativeTahaLocation.getCurrentPosition as jest.Mock;
const requestMultiple = jest.spyOn(PermissionsAndroid, 'requestMultiple');

const permissions = (fine: string, coarse: string) =>
  requestMultiple.mockResolvedValueOnce({ [FINE]: fine, [COARSE]: coarse } as Awaited<
    ReturnType<typeof PermissionsAndroid.requestMultiple>
  >);

const codeError = (code: string) => Object.assign(new Error(code), { code });

beforeEach(() => {
  requestMultiple.mockReset();
  getCurrentPosition.mockReset();
});

describe('locateAndBuildLocation', () => {
  test('precise granted + position → located with exact coordinates and nearest name', async () => {
    permissions(GRANTED, GRANTED);
    getCurrentPosition.mockResolvedValueOnce({ latitude: 30.6, longitude: 31.49, accuracy: 20 });

    const result = await locateAndBuildLocation();

    expect(requestMultiple).toHaveBeenCalledWith([FINE, COARSE]);
    expect(getCurrentPosition).toHaveBeenCalledWith(15000);
    expect(result).toEqual({
      kind: 'located',
      location: {
        latitude: 30.6,
        longitude: 31.49,
        placeName: 'الشرقية',
        countryCode: 'EG',
        countryName: 'مصر',
        source: 'gps',
      },
    });
  });

  test('approximate only is enough', async () => {
    permissions(DENIED, GRANTED);
    getCurrentPosition.mockResolvedValueOnce({ latitude: 21.5, longitude: 39.2, accuracy: 2000 });
    const result = await locateAndBuildLocation();
    expect(result.kind).toBe('located');
  });

  test.each([
    [DENIED, DENIED],
    [NEVER_ASK_AGAIN, NEVER_ASK_AGAIN],
  ])('%s → failed denied, no position asked', async (fine, coarse) => {
    permissions(fine, coarse);
    expect(await locateAndBuildLocation()).toEqual({ kind: 'failed', reason: 'denied' });
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  test.each(['UNAVAILABLE', 'TIMEOUT'])('%s → failed unavailable', async code => {
    permissions(GRANTED, GRANTED);
    getCurrentPosition.mockRejectedValueOnce(codeError(code));
    expect(await locateAndBuildLocation()).toEqual({ kind: 'failed', reason: 'unavailable' });
  });
});
