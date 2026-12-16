import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { saveLocation } from '../../src/location/store';
import { HomeScreen } from '../../src/screens/HomeScreen';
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
