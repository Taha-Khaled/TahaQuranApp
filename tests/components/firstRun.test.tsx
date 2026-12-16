import React from 'react';
import { PermissionsAndroid } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { App } from '../../src/App';
import NativeTahaLocation from '../../src/location/NativeTahaLocation';
import * as store from '../../src/location/store';

const FINE = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
const COARSE = PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION;
const native = NativeTahaLocation as unknown as {
  getCurrentPosition: jest.Mock;
  cancelCurrentPosition: jest.Mock;
};
const permissions = PermissionsAndroid;
type PermissionResult = Awaited<ReturnType<typeof PermissionsAndroid.requestMultiple>>;
const granted = { [FINE]: 'granted', [COARSE]: 'granted' } as PermissionResult;

beforeEach(() => {
  jest.restoreAllMocks();
  native.getCurrentPosition.mockReset();
});

/** A fresh install: nothing saved, whatever earlier tests saved. */
const freshInstall = () => jest.spyOn(store, 'getSavedLocation').mockReturnValue(null);

describe('first run', () => {
  test('fresh install: welcome → location → allow → adhan setup → Home, location saved', async () => {
    freshInstall();
    const save = jest.spyOn(store, 'saveLocation');
    jest
      .spyOn(permissions, 'requestMultiple')
      .mockResolvedValue(granted);
    native.getCurrentPosition.mockResolvedValueOnce({
      latitude: 30.59,
      longitude: 31.5,
      accuracy: 15,
    });

    await render(<App />);
    expect(screen.getByText('أهلاً بيك في طه')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'يلا نبدأ' }));
    expect(await screen.findByText('محتاجين نعرف مدينتك')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'اسمح بالموقع' }));
    expect(await screen.findByText('خلّي الأذان يوصلك في وقته')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'خلصت' }));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();

    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.results[0]?.value).toMatchObject({
      latitude: 30.59,
      longitude: 31.5,
      placeName: 'الشرقية',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'gps',
    });
    expect(native.getCurrentPosition).toHaveBeenCalledWith(15000);
  });

  test('while locating the button reads «بندوّر على موقعك…» and ignores taps', async () => {
    freshInstall();
    const request = jest
      .spyOn(permissions, 'requestMultiple')
      .mockResolvedValue(granted);
    let resolvePosition: (p: object) => void = () => {};
    native.getCurrentPosition.mockReturnValueOnce(
      new Promise(resolve => {
        resolvePosition = resolve;
      }),
    );

    await render(<App />);
    await fireEvent.press(screen.getByRole('button', { name: 'يلا نبدأ' }));
    await fireEvent.press(await screen.findByRole('button', { name: 'اسمح بالموقع' }));

    const busy = await screen.findByRole('button', { name: 'بندوّر على موقعك…' });
    expect(busy).toBeDisabled();
    await fireEvent.press(busy);
    expect(request).toHaveBeenCalledTimes(1);

    await act(async () => resolvePosition({ latitude: 30.05, longitude: 31.24, accuracy: 10 }));
    expect(await screen.findByText('خلّي الأذان يوصلك في وقته')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'خلصت' }));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
  });

  describe('location refused or unavailable (US3)', () => {
    const DENIED_LINE = 'مفيش مشكلة، اختار مكانك من القايمة';
    const UNAVAILABLE_LINE = 'مقدرناش نحدد موقعك، اختار مكانك من القايمة';

    async function tapAllow() {
      await render(<App />);
      await fireEvent.press(screen.getByRole('button', { name: 'يلا نبدأ' }));
      await fireEvent.press(await screen.findByRole('button', { name: 'اسمح بالموقع' }));
    }

    test('denied → picker with the refusal line', async () => {
      freshInstall();
      jest
        .spyOn(permissions, 'requestMultiple')
        .mockResolvedValue({ [FINE]: 'denied', [COARSE]: 'denied' } as PermissionResult);
      await tapAllow();
      expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();
      expect(screen.getByText(DENIED_LINE)).toBeOnTheScreen();
      expect(native.getCurrentPosition).not.toHaveBeenCalled();
    });

    test('never_ask_again: back and tap again → picker again, no loop', async () => {
      freshInstall();
      const request = jest.spyOn(permissions, 'requestMultiple').mockResolvedValue({
        [FINE]: 'never_ask_again',
        [COARSE]: 'never_ask_again',
      } as PermissionResult);
      await tapAllow();
      expect(await screen.findByText(DENIED_LINE)).toBeOnTheScreen();

      await fireEvent.press(screen.getByRole('button', { name: 'رجوع' }));
      await fireEvent.press(await screen.findByRole('button', { name: 'اسمح بالموقع' }));
      expect(await screen.findByText(DENIED_LINE)).toBeOnTheScreen();
      expect(request).toHaveBeenCalledTimes(2);
    });

    test.each(['UNAVAILABLE', 'TIMEOUT'])('%s → picker with the not-found line', async code => {
      freshInstall();
      jest.spyOn(permissions, 'requestMultiple').mockResolvedValue(granted);
      native.getCurrentPosition.mockRejectedValueOnce(Object.assign(new Error(code), { code }));
      await tapAllow();
      expect(await screen.findByText(UNAVAILABLE_LINE)).toBeOnTheScreen();
    });

    test('no answer from the phone → after 15 s the picker opens with the not-found line', async () => {
      freshInstall();
      jest.spyOn(permissions, 'requestMultiple').mockResolvedValue(granted);
      native.getCurrentPosition.mockReturnValueOnce(new Promise(() => {}));
      // Catch the 15 s limit instead of waiting for it (fake timers stall the navigator).
      const realSetTimeout = global.setTimeout;
      let fireLimit: (() => void) | undefined;
      const spy = jest
        .spyOn(global, 'setTimeout')
        .mockImplementation(((callback: () => void, ms?: number) => {
          if (ms === 15000) {
            fireLimit = callback;
            return 0 as unknown as ReturnType<typeof setTimeout>;
          }
          return realSetTimeout(callback, ms);
        }) as typeof setTimeout);

      await tapAllow();
      expect(
        await screen.findByRole('button', { name: 'بندوّر على موقعك…' }),
      ).toBeOnTheScreen();
      expect(fireLimit).toBeDefined();
      spy.mockRestore();

      await act(async () => {
        fireLimit?.();
      });
      expect(await screen.findByText(UNAVAILABLE_LINE)).toBeOnTheScreen();
      expect(screen.getByText('اختار بلدك')).toBeOnTheScreen();
      expect(native.cancelCurrentPosition).toHaveBeenCalled();
    });

    test('«استخدم موقعي الحالي» failing on step 1 stays there and shows the line', async () => {
      freshInstall();
      jest.spyOn(permissions, 'requestMultiple').mockResolvedValue(granted);
      native.getCurrentPosition.mockRejectedValue(
        Object.assign(new Error('TIMEOUT'), { code: 'TIMEOUT' }),
      );
      await render(<App />);
      await fireEvent.press(screen.getByRole('button', { name: 'يلا نبدأ' }));
      await fireEvent.press(await screen.findByRole('button', { name: 'اختار المدينة بنفسك' }));
      expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();
      expect(screen.queryByText(UNAVAILABLE_LINE)).toBeNull();

      await fireEvent.press(screen.getByRole('button', { name: 'استخدم موقعي الحالي' }));
      expect(await screen.findByText(UNAVAILABLE_LINE)).toBeOnTheScreen();
      expect(screen.getByText('اختار بلدك')).toBeOnTheScreen();
    });
  });

  test('with a saved location the app starts on Home', async () => {
    store.saveLocation({
      latitude: 30.0444,
      longitude: 31.2357,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    await render(<App />);
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    expect(screen.queryByText('أهلاً بيك في طه')).toBeNull();
  });
});
