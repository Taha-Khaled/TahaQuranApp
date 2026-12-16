import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { saveLocation } from '../../src/location/store';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { PrayerTimesScreen } from '../../src/screens/PrayerTimesScreen';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const getSetupState = TahaAdhan.getSetupState as jest.Mock;
const ALL = {
  notifications: true,
  exactAlarms: true,
  fullScreen: true,
  battery: true,
  autostartAvailable: false,
};
const SETUP = 'الأذان ممكن ميوصلش في وقته.';

async function setState(patch: Partial<typeof ALL>) {
  getSetupState.mockReturnValue({ ...ALL, ...patch });
  await act(async () => {
    refreshSetupState();
  });
}

async function showHome() {
  const onOpenBattery = jest.fn();
  await render(
    <ThemeProvider appearance="light">
      <HomeScreen
        onOpenSettings={jest.fn()}
        onOpenPrayerTimes={jest.fn()}
        onOpenQibla={jest.fn()}
        onOpenBattery={onOpenBattery}
      />
    </ThemeProvider>,
  );
  return onOpenBattery;
}

beforeEach(async () => {
  jest.clearAllMocks();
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

describe('Home adhan banner (US2)', () => {
  it('shows how many steps are missing and opens S12', async () => {
    await setState({ fullScreen: false, battery: false });
    const onOpenBattery = await showHome();
    const banner = screen.getByRole('button', {
      name: `${SETUP} كمّل خطوتين في الإعدادات`,
    });
    await fireEvent.press(banner);
    expect(onOpenBattery).toHaveBeenCalled();
  });

  it('is hidden when the setup is complete', async () => {
    await showHome();
    expect(screen.queryByText(SETUP)).toBeNull();
  });

  it('gives way to a higher banner', async () => {
    await setState({ exactAlarms: false, battery: false });
    await showHome();
    expect(screen.queryByText(SETUP)).toBeNull();
    expect(screen.getByText('المنبهات الدقيقة مقفولة')).toBeTruthy();
  });
});

const NOTIF = 'الإشعارات مقفولة';
const EXACT = 'المنبهات الدقيقة مقفولة';

async function showPrayer() {
  await render(
    <ThemeProvider appearance="light">
      <PrayerTimesScreen onOpenSettings={jest.fn()} />
    </ThemeProvider>,
  );
}

describe.each([
  ['Home', showHome],
  ['«المواقيت»', showPrayer],
])('alert banners on %s (US7)', (_name, show) => {
  it('notifications off: S31, which opens the notification settings', async () => {
    await setState({ notifications: false, exactAlarms: false });
    await show();
    expect(screen.getByText(NOTIF)).toBeTruthy();
    expect(
      screen.getByText(
        'الأذان والأذكار مش هيوصلوك لحد ما تفتح إشعارات طه من إعدادات الموبايل.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText(EXACT)).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: `افتح الإعدادات، ${NOTIF}` }),
    );
    expect(TahaAdhan.openSetupStep).toHaveBeenCalledWith('notifications');
  });

  it('exact alarms off: its banner, which opens the exact-alarm page', async () => {
    await setState({ exactAlarms: false });
    await show();
    expect(screen.getByText(EXACT)).toBeTruthy();
    expect(
      screen.getByText(
        'الأذان ممكن يتأخر كام دقيقة لحد ما تسمح بيها من إعدادات الموبايل.',
      ),
    ).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: `افتح الإعدادات، ${EXACT}` }),
    );
    expect(TahaAdhan.openSetupStep).toHaveBeenCalledWith('exactAlarms');
  });

  it('shows nothing when all is allowed', async () => {
    await show();
    expect(screen.queryByText(NOTIF)).toBeNull();
    expect(screen.queryByText(EXACT)).toBeNull();
  });
});

describe('«المواقيت» never shows the setup banner (US7)', () => {
  it('stays empty with only battery missing', async () => {
    await setState({ battery: false });
    await showPrayer();
    expect(screen.queryByText(SETUP)).toBeNull();
  });
});

describe('Settings S11 banner (US7)', () => {
  async function showSettings() {
    const onOpenBattery = jest.fn();
    await render(
      <ThemeProvider appearance="light">
        <SettingsScreen onBack={jest.fn()} onOpenBattery={onOpenBattery} />
      </ThemeProvider>,
    );
    return onOpenBattery;
  }

  it('counts the missing steps and opens S12', async () => {
    await setState({ exactAlarms: false, fullScreen: false, battery: false });
    const onOpenBattery = await showSettings();
    const banner = screen.getByRole('button', {
      name: 'الأذان ممكن ميشتغلش، فيه ٣ خطوات ناقصة في إعدادات الموبايل',
    });
    await fireEvent.press(banner);
    expect(onOpenBattery).toHaveBeenCalled();
  });

  it('is hidden when the setup is complete', async () => {
    await showSettings();
    expect(screen.queryByText('الأذان ممكن ميشتغلش')).toBeNull();
  });
});
