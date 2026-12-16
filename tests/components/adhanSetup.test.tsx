import React from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AdhanSetupScreen } from '../../src/adhan/AdhanSetupScreen';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { refreshSetupState } from '../../src/adhan/useSetupState';
import { updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const getSetupState = TahaAdhan.getSetupState as jest.Mock;
const openSetupStep = TahaAdhan.openSetupStep as jest.Mock;
const mockAdhan = TahaAdhan as unknown as {
  __emit: (name: string, event: Record<string, string>) => void;
};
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
  const props = { onFinish: jest.fn(), onChangeVoice: jest.fn() };
  await render(
    <ThemeProvider appearance="light">
      <AdhanSetupScreen {...props} />
    </ThemeProvider>,
  );
  return props;
}

beforeEach(async () => {
  jest.clearAllMocks();
  updateSettings({ adhanVoice: 'adhan1' });
  await setState({});
});

describe('S22 adhan setup (US2)', () => {
  it('shows the texts and four rows with their buttons', async () => {
    await setState({
      notifications: false,
      exactAlarms: false,
      fullScreen: false,
      battery: false,
    });
    await show();
    expect(screen.getByText('خلّي الأذان يوصلك في وقته')).toBeTruthy();
    expect(
      screen.getByText('٤ خطوات بسيطة، ومن غيرهم الموبايل ممكن يمنع الأذان.'),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'فعّل، الإشعارات' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'فعّل، المنبهات الدقيقة' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'اسمح، شاشة الأذان والموبايل مقفول' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'افتح، توفير البطارية' }),
    ).toBeTruthy();
  });

  it('shows «تم» for granted steps', async () => {
    await setState({ battery: false });
    await show();
    expect(screen.getByLabelText('الإشعارات: تم')).toBeTruthy();
    expect(screen.getByLabelText('المنبهات الدقيقة: تم')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'افتح، توفير البطارية' }),
    ).toBeTruthy();
  });

  it('opens each step and reads the state again on return', async () => {
    await setState({ exactAlarms: false, fullScreen: false, battery: false });
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'فعّل، المنبهات الدقيقة' }),
    );
    expect(openSetupStep).toHaveBeenLastCalledWith('exactAlarms');
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمح، شاشة الأذان والموبايل مقفول' }),
    );
    expect(openSetupStep).toHaveBeenLastCalledWith('fullScreen');
    await fireEvent.press(
      screen.getByRole('button', { name: 'افتح، توفير البطارية' }),
    );
    expect(openSetupStep).toHaveBeenLastCalledWith('battery');
    await setState({ battery: false });
    expect(screen.getByLabelText('المنبهات الدقيقة: تم')).toBeTruthy();
  });

  it('asks for notifications with the system dialog on Android 13+', async () => {
    const version = Platform.Version;
    Object.defineProperty(Platform, 'Version', {
      value: 34,
      configurable: true,
    });
    const request = jest
      .spyOn(PermissionsAndroid, 'request')
      .mockResolvedValue(PermissionsAndroid.RESULTS.GRANTED);
    try {
      await setState({ notifications: false });
      await show();
      await fireEvent.press(
        screen.getByRole('button', { name: 'فعّل، الإشعارات' }),
      );
      expect(request).toHaveBeenCalledWith(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      expect(openSetupStep).not.toHaveBeenCalled();
      request.mockResolvedValue(PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN);
      await fireEvent.press(
        screen.getByRole('button', { name: 'فعّل، الإشعارات' }),
      );
      expect(openSetupStep).toHaveBeenCalledWith('notifications');
    } finally {
      Object.defineProperty(Platform, 'Version', {
        value: version,
        configurable: true,
      });
      request.mockRestore();
    }
  });

  it('«اسمع» plays the chosen voice and stops it on a second tap', async () => {
    updateSettings({ adhanVoice: 'adhan2' });
    await show();
    expect(screen.getByText('الأذان ٢')).toBeTruthy();
    const listen = screen.getByRole('button', { name: 'اسمع الأذان ٢' });
    await fireEvent.press(listen);
    expect(TahaAdhan.playPreview).toHaveBeenCalledWith('adhan2');
    await fireEvent.press(listen);
    expect(TahaAdhan.stopPreview).toHaveBeenCalled();
  });

  it('the preview icon resets when the preview ends', async () => {
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمع الأذان ١' }),
    );
    expect(
      screen.getByRole('button', { name: 'اسمع الأذان ١' }),
    ).toBeSelected();
    await act(async () =>
      mockAdhan.__emit('onPreviewEnded', { voice: 'adhan1' }),
    );
    expect(
      screen.getByRole('button', { name: 'اسمع الأذان ١' }),
    ).not.toBeSelected();
  });

  it('«غيّر» opens the voice screen', async () => {
    const props = await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'غيّر صوت الأذان' }),
    );
    expect(props.onChangeVoice).toHaveBeenCalled();
  });

  it('«خلصت» and «بعدين» both finish first run', async () => {
    const props = await show();
    await fireEvent.press(screen.getByRole('button', { name: 'خلصت' }));
    await fireEvent.press(
      screen.getByRole('button', { name: 'بعدين، فكّرني من الرئيسية' }),
    );
    expect(props.onFinish).toHaveBeenCalledTimes(2);
  });
});
