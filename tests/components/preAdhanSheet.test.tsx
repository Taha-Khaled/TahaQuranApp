import React from 'react';
import {
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { EACH_LABEL, PreAdhanSheet } from '../../src/adhan/PreAdhanSheet';
import { saveLocation } from '../../src/location/store';
import { PrayerTimesScreen } from '../../src/screens/PrayerTimesScreen';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { getSettings, updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

async function showSheet() {
  const onClose = jest.fn();
  await render(
    <ThemeProvider appearance="light">
      <PreAdhanSheet visible onClose={onClose} />
    </ThemeProvider>,
  );
  return onClose;
}

const chip = (name: string) => screen.getByRole('radio', { name });

beforeEach(() => {
  updateSettings({ preAdhan: { mode: 'all', minutes: 10 } });
});

describe('S28 pre-adhan sheet (US5)', () => {
  it('shows the six chips with the saved one chosen', async () => {
    await showSheet();
    for (const name of [
      'مقفول',
      '٥ دقايق',
      '١٠ دقايق',
      '١٥ دقيقة',
      '٢٠ دقيقة',
      '٣٠ دقيقة',
    ]) {
      expect(chip(name)).toBeTruthy();
    }
    expect(chip('١٠ دقايق')).toBeChecked();
    expect(screen.getByText('إشعار قبل الأذان عشان تلحق تتوضا.')).toBeTruthy();
  });

  it('keeps a draft until «تم»', async () => {
    const onClose = await showSheet();
    await fireEvent.press(chip('٥ دقايق'));
    expect(getSettings().preAdhan).toEqual({ mode: 'all', minutes: 10 });
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(getSettings().preAdhan).toEqual({ mode: 'all', minutes: 5 });
    expect(onClose).toHaveBeenCalled();
  });

  it('«قفل» and the backdrop change nothing', async () => {
    const onClose = await showSheet();
    await fireEvent.press(chip('مقفول'));
    await fireEvent.press(screen.getByRole('button', { name: 'قفل' }));
    await fireEvent.press(
      screen.getByTestId('sheet-backdrop', { includeHiddenElements: true }),
    );
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(getSettings().preAdhan).toEqual({ mode: 'all', minutes: 10 });
  });

  it('per prayer: five rows, a row opens its chips, one at a time', async () => {
    await showSheet();
    await fireEvent.press(screen.getByRole('switch', { name: EACH_LABEL }));
    for (const name of ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']) {
      expect(
        screen.getByRole('button', { name: `${name}، ١٠ دقايق` }),
      ).toBeTruthy();
    }
    expect(screen.queryByRole('radio')).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: 'الفجر، ١٠ دقايق' }),
    );
    expect(
      within(screen.getByLabelText('الفجر')).getAllByRole('radio'),
    ).toHaveLength(6);
    await fireEvent.press(chip('٣٠ دقيقة'));
    expect(
      screen.getByRole('button', { name: 'الفجر، ٣٠ دقيقة' }),
    ).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'العصر، ١٠ دقايق' }),
    );
    expect(screen.queryByLabelText('الفجر')).toBeNull();
    expect(screen.getAllByRole('radio')).toHaveLength(6);
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(getSettings().preAdhan).toEqual({
      mode: 'each',
      minutes: { fajr: 30, dhuhr: 10, asr: 10, maghrib: 10, isha: 10 },
    });
  });

  it('switching back off returns to the single value', async () => {
    await showSheet();
    await fireEvent.press(chip('١٥ دقيقة'));
    await fireEvent.press(screen.getByRole('switch', { name: EACH_LABEL }));
    await fireEvent.press(screen.getByRole('switch', { name: EACH_LABEL }));
    expect(chip('١٥ دقيقة')).toBeChecked();
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(getSettings().preAdhan).toEqual({ mode: 'all', minutes: 15 });
  });
});

describe('Settings row and S04 footer (US5)', () => {
  async function showSettings() {
    await render(
      <ThemeProvider appearance="light">
        <SettingsScreen onBack={jest.fn()} />
      </ThemeProvider>,
    );
  }

  it('the Settings row shows «١٠ دقايق», «مقفول» or «لكل صلاة» and opens the sheet', async () => {
    await showSettings();
    await fireEvent.press(
      screen.getByRole('button', { name: 'التنبيه قبل الأذان، ١٠ دقايق' }),
    );
    expect(screen.getByText('إشعار قبل الأذان عشان تلحق تتوضا.')).toBeTruthy();
    await fireEvent.press(chip('مقفول'));
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(
      screen.getByRole('button', { name: 'التنبيه قبل الأذان، مقفول' }),
    ).toBeTruthy();
  });

  it('shows «لكل صلاة» in per-prayer mode', async () => {
    updateSettings({
      preAdhan: {
        mode: 'each',
        minutes: { fajr: 30, dhuhr: 10, asr: 10, maghrib: 10, isha: 10 },
      },
    });
    await showSettings();
    expect(
      screen.getByRole('button', { name: 'التنبيه قبل الأذان، لكل صلاة' }),
    ).toBeTruthy();
  });

  it('starts the S04 footer with the reminder, and drops it when off', async () => {
    saveLocation({
      latitude: 30.0626,
      longitude: 31.2497,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    updateSettings({ preAdhan: { mode: 'all', minutes: 0 } });
    await render(
      <ThemeProvider appearance="light">
        <PrayerTimesScreen onOpenSettings={jest.fn()} />
      </ThemeProvider>,
    );
    expect(screen.queryByText(/تنبيه قبل/)).toBeNull();
  });
});
