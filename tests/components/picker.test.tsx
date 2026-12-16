import React from 'react';
import { I18nManager } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { App } from '../../src/App';
import * as store from '../../src/location/store';

function setRegion(locale: string) {
  jest.spyOn(I18nManager, 'getConstants').mockReturnValue({
    ...I18nManager.getConstants(),
    localeIdentifier: locale,
  } as ReturnType<typeof I18nManager.getConstants>);
}

async function openPicker() {
  jest.spyOn(store, 'getSavedLocation').mockReturnValue(null);
  await render(<App />);
  await fireEvent.press(screen.getByRole('button', { name: 'يلا نبدأ' }));
  await fireEvent.press(await screen.findByRole('button', { name: 'اختار المدينة بنفسك' }));
  expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();
}

const rowNames = () =>
  screen
    .getAllByRole('button')
    .map(b => b.props.accessibilityLabel as string)
    .filter(Boolean);

beforeEach(() => {
  jest.restoreAllMocks();
});

describe('picker', () => {
  test('step 1 order: region country first, then مصر', async () => {
    setRegion('ar_SA');
    await openPicker();
    const names = rowNames();
    const sa = names.indexOf('السعودية');
    const eg = names.indexOf('مصر');
    expect(sa).toBeGreaterThanOrEqual(0);
    expect(eg).toBe(sa + 1);
  });

  test('مصر → 27 governorates; back keeps مصر; الشرقية → adhan setup → Home, saved from the picker', async () => {
    setRegion('ar_EG');
    const save = jest.spyOn(store, 'saveLocation');
    await openPicker();

    await fireEvent.press(screen.getByRole('button', { name: 'مصر' }));
    await fireEvent.press(screen.getByRole('button', { name: 'كمّل بمصر' }));
    expect(await screen.findByText('اختار محافظتك')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('ابحث عن محافظة'), 'شرق');
    expect(screen.getByRole('button', { name: 'الشرقية' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'رجوع' }));
    expect(await screen.findByText('اختار بلدك')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'مصر' })).toBeSelected();

    await fireEvent.press(screen.getByRole('button', { name: 'كمّل بمصر' }));
    expect(await screen.findByText('اختار محافظتك')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'الشرقية' }));
    await fireEvent.press(screen.getByRole('button', { name: 'كمّل بالشرقية' }));

    expect(await screen.findByText('خلّي الأذان يوصلك في وقته')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'خلصت' }));
    expect(await screen.findByText('السلام عليكم')).toBeOnTheScreen();
    expect(save).toHaveBeenCalledTimes(1);
    const saved = save.mock.results[0]?.value;
    expect(saved).toMatchObject({
      placeName: 'الشرقية',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    expect(saved.latitude).toBeCloseTo(30.58, 1);
    expect(saved.longitude).toBeCloseTo(31.5, 1);
  });

  test('another country shows «اختار منطقتك»', async () => {
    setRegion('ar_SA');
    await openPicker();
    await fireEvent.press(screen.getByRole('button', { name: 'السعودية' }));
    await fireEvent.press(screen.getByRole('button', { name: 'كمّل بالسعودية' }));
    expect(await screen.findByText('اختار منطقتك')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'جدة' })).toBeOnTheScreen();
  });
});
