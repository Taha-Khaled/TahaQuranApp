import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BatteryScreen } from '../../src/adhan/BatteryScreen';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { saveLocation } from '../../src/location/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const getSetupState = TahaAdhan.getSetupState as jest.Mock;
const ALL = {
  notifications: true,
  exactAlarms: true,
  fullScreen: true,
  battery: true,
  autostartAvailable: false,
};

async function setState(patch: Partial<typeof ALL>) {
  getSetupState.mockReturnValue({ ...ALL, ...patch });
  await act(async () => {
    refreshSetupState();
  });
}

async function show() {
  const onBack = jest.fn();
  await render(
    <ThemeProvider appearance="light">
      <BatteryScreen onBack={onBack} />
    </ThemeProvider>,
  );
  return onBack;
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

describe('S12 battery (US2)', () => {
  it('shows the header, the intro and three steps', async () => {
    await setState({ battery: false });
    await show();
    expect(screen.getByText('عشان الأذان يوصلك في وقته')).toBeTruthy();
    expect(
      screen.getByText(/بعض الموبايلات بتقفل التطبيقات في الخلفية/),
    ).toBeTruthy();
    expect(screen.getByText('السماح بالمنبهات الدقيقة')).toBeTruthy();
    expect(screen.getByText('شاشة الأذان والموبايل مقفول')).toBeTruthy();
    expect(screen.getByText('استثناء طه من توفير البطارية')).toBeTruthy();
    expect(screen.queryByText('التشغيل التلقائي')).toBeNull();
    expect(screen.getAllByText('تم')).toHaveLength(2);
  });

  it('opens the phone page of a missing step', async () => {
    await setState({ exactAlarms: false, battery: false });
    await show();
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'افتح الإعدادات، السماح بالمنبهات الدقيقة',
      }),
    );
    expect(TahaAdhan.openSetupStep).toHaveBeenLastCalledWith('exactAlarms');
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'افتح الإعدادات، استثناء طه من توفير البطارية',
      }),
    );
    expect(TahaAdhan.openSetupStep).toHaveBeenLastCalledWith('battery');
  });

  it('shows step 4 only on phones with an autostart page', async () => {
    await setState({ autostartAvailable: true });
    await show();
    expect(screen.getByText('التشغيل التلقائي')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'افتح الإعدادات، التشغيل التلقائي' }),
    );
    expect(TahaAdhan.openSetupStep).toHaveBeenLastCalledWith('autostart');
  });

  it('«جرّب الأذان دلوقتي» plays the next adhan now', async () => {
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'جرّب الأذان دلوقتي' }),
    );
    expect(TahaAdhan.testAdhan).toHaveBeenCalledTimes(1);
    const entry = JSON.parse(
      (TahaAdhan.testAdhan as jest.Mock).mock.calls[0][0],
    );
    expect(entry).toMatchObject({
      kind: 'adhan',
      id: expect.stringMatching(/^test-/),
    });
  });

  it('«رجوع» goes back', async () => {
    const onBack = await show();
    await fireEvent.press(screen.getByRole('button', { name: 'رجوع' }));
    expect(onBack).toHaveBeenCalled();
  });
});
