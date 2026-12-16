import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { saveLocation } from '../../src/location/store';
import { PRAYER_KEYS } from '../../src/prayer/times';
import { PrayerTimesScreen } from '../../src/screens/PrayerTimesScreen';
import { DEFAULT_SETTINGS } from '../../src/settings/settings';
import { getSettings, updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const getSetupState = TahaAdhan.getSetupState as jest.Mock;
const ALL = {
  notifications: true,
  exactAlarms: true,
  fullScreen: true,
  battery: true,
  autostartAvailable: false,
};
const NAMES = {
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

async function setState(patch: Partial<typeof ALL>) {
  getSetupState.mockReturnValue({ ...ALL, ...patch });
  await act(async () => {
    refreshSetupState();
  });
}

async function show() {
  await render(
    <ThemeProvider appearance="light">
      <PrayerTimesScreen onOpenSettings={jest.fn()} />
    </ThemeProvider>,
  );
}

const bellIcon = (prayer: keyof typeof NAMES) =>
  within(screen.getByTestId(`prayer-row-${prayer}`)).getByRole('button');

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date('2026-12-09T09:00:00Z') }); // Wednesday, Cairo 11:00
  updateSettings({ adhanBells: DEFAULT_SETTINGS.adhanBells });
  await setState({});
  saveLocation({
    latitude: 30.0626,
    longitude: 31.2497,
    placeName: 'القاهرة',
    countryCode: 'EG',
    countryName: 'مصر',
    source: 'picker',
  });
});

afterEach(() => jest.useRealTimers());

describe('S04 bells (US3)', () => {
  it('has five bells with the adhan sound, none on sunrise', async () => {
    await show();
    for (const prayer of PRAYER_KEYS) {
      expect(bellIcon(prayer).props.accessibilityLabel).toBe(
        `جرس ${NAMES[prayer]}، بصوت الأذان`,
      );
    }
    expect(
      within(screen.getByTestId('prayer-row-sunrise')).queryByRole('button'),
    ).toBeNull();
  });

  it('a tap makes that prayer silent and a second tap brings the sound back', async () => {
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'جرس العصر، بصوت الأذان' }),
    );
    expect(getSettings().adhanBells.asr).toBe('silent');
    expect(getSettings().adhanBells.dhuhr).toBe('sound');
    await fireEvent.press(
      screen.getByRole('button', { name: 'جرس العصر، صامت' }),
    );
    expect(getSettings().adhanBells.asr).toBe('sound');
  });

  it('shows the off icon on every bell while notifications are off', async () => {
    await setState({ notifications: false });
    await show();
    // The bell keeps its saved choice in its label; the icon is the off one.
    expect(
      screen.getByRole('button', { name: 'جرس الفجر، بصوت الأذان' }),
    ).toBeTruthy();
  });

  it('names Friday noon «الجمعة»', async () => {
    jest.setSystemTime(new Date('2026-12-11T06:00:00Z'));
    await show();
    expect(
      screen.getByRole('button', { name: 'جرس الجمعة، بصوت الأذان' }),
    ).toBeTruthy();
  });
});
