import React from 'react';
import { I18nManager, PermissionsAndroid } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { App } from '../../src/App';
import NativeTahaLocation from '../../src/location/NativeTahaLocation';
import * as store from '../../src/location/store';
import { REASON_TEXT } from '../../src/firstRun/PickCountryScreen';

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const COARSE = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
type PermissionResult = Awaited<ReturnType<typeof PermissionsAndroid.requestMultiple>>;
const granted = { [FINE]: 'granted', [COARSE]: 'granted' } as PermissionResult;
const native = NativeTahaLocation as unknown as { getCurrentPosition: jest.Mock };

const cairo = {
  latitude: 30.0626,
  longitude: 31.2497,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
} as const;

const tab = (label: string) => screen.getByRole('tab', { name: label });
const button = (name: string | RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  jest.restoreAllMocks();
  native.getCurrentPosition.mockReset();
  jest.spyOn(I18nManager, 'getConstants').mockReturnValue({
    ...I18nManager.getConstants(),
    localeIdentifier: 'ar_EG',
  } as ReturnType<typeof I18nManager.getConstants>);
  store.saveLocation(cairo);
});

/** S04 «تغيير المدينة» → picker step 1 in «احفظ» mode. */
async function openFromPrayerTimes() {
  await render(<App />);
  await fireEvent.press(await screen.findByRole('tab', { name: 'المواقيت' }));
  await fireEvent.press(await screen.findByText('تغيير المدينة'));
  expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();
}

async function pickMakkah() {
  await fireEvent.press(button('السعودية'));
  await fireEvent.press(button('كمّل بالسعودية'));
  expect(await screen.findByText('اختار منطقتك')).toBeOnTheScreen();
  // «احفظ» from the start, disabled until a place is selected (FR-019).
  expect(button('احفظ')).toBeDisabled();
  await fireEvent.press(button('مكة المكرمة'));
  expect(button('احفظ')).toBeEnabled();
  expect(screen.queryByRole('button', { name: /^كمّل/ })).toBeNull();
}

describe('picker in «احفظ» mode (US5)', () => {
  test('S04 «تغيير المدينة» → السعودية → مكة المكرمة → «احفظ» → back on S04 with the new place', async () => {
    const save = jest.spyOn(store, 'saveLocation');
    await openFromPrayerTimes();
    // Nothing preselected on step 1.
    expect(button('كمّل')).toBeDisabled();

    await pickMakkah();
    await fireEvent.press(button('احفظ'));

    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(screen.getByText('مكة المكرمة')).toBeOnTheScreen();
    expect(tab('المواقيت')).toBeSelected();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.results[0]?.value).toMatchObject({
      placeName: 'مكة المكرمة',
      countryCode: 'SA',
      source: 'picker',
    });
  });

  test('Settings «الموقع» → save → Settings shows again with the new value', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByRole('button', { name: 'الإعدادات' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'الموقع، القاهرة' }));
    expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();

    await pickMakkah();
    await fireEvent.press(button('احفظ'));

    expect(await screen.findByRole('button', { name: 'الموقع، مكة المكرمة' })).toBeOnTheScreen();
    expect(screen.getByText('الإعدادات')).toBeOnTheScreen();
  });

  test('«استخدم موقعي الحالي» saves the position (source gps) and returns to the opener', async () => {
    const request = jest.spyOn(PermissionsAndroid, 'requestMultiple').mockResolvedValue(granted);
    native.getCurrentPosition.mockResolvedValueOnce({ latitude: 21.42, longitude: 39.83, accuracy: 20 });
    await openFromPrayerTimes();
    // The permission is asked only on the tap (FR-020).
    expect(request).not.toHaveBeenCalled();

    await fireEvent.press(button('استخدم موقعي الحالي'));

    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(store.getSavedLocation()).toMatchObject({
      latitude: 21.42,
      longitude: 39.83,
      countryCode: 'SA',
      source: 'gps',
    });
  });

  test.each([
    ['refused', 'denied' as const, () => {
      jest.spyOn(PermissionsAndroid, 'requestMultiple').mockResolvedValue({
        [FINE]: 'denied',
        [COARSE]: 'denied',
      } as PermissionResult);
    }],
    ['no position', 'unavailable' as const, () => {
      jest.spyOn(PermissionsAndroid, 'requestMultiple').mockResolvedValue(granted);
      native.getCurrentPosition.mockRejectedValueOnce(
        Object.assign(new Error('UNAVAILABLE'), { code: 'UNAVAILABLE' }),
      );
    }],
  ])('«استخدم موقعي الحالي» %s → the reason line shows and step 1 stays', async (_, reason, arrange) => {
    arrange();
    await openFromPrayerTimes();
    await fireEvent.press(button('استخدم موقعي الحالي'));
    expect(await screen.findByText(REASON_TEXT[reason])).toBeOnTheScreen();
    expect(screen.getByText('اختار بلدك')).toBeOnTheScreen();
    expect(store.getSavedLocation()).toMatchObject({ placeName: 'القاهرة', source: 'picker' });
  });

  test('back from step 1 returns to S04 and changes nothing', async () => {
    const save = jest.spyOn(store, 'saveLocation');
    await openFromPrayerTimes();
    await fireEvent.press(button('السعودية'));
    await fireEvent.press(button('رجوع'));

    expect(await screen.findByText('مواقيت الصلاة')).toBeOnTheScreen();
    expect(screen.getByText('القاهرة')).toBeOnTheScreen();
    expect(save).not.toHaveBeenCalled();
  });
});
