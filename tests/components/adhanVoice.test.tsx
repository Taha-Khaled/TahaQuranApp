import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import {
  AdhanVoiceScreen,
  GRADUAL_LABEL,
  RESPECT_SILENT_LABEL,
  SILENT_NOTE,
} from '../../src/adhan/AdhanVoiceScreen';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { getSettings, updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const mockAdhan = TahaAdhan as unknown as {
  __emit: (name: string, event: Record<string, string>) => void;
};

async function show() {
  const onBack = jest.fn();
  const view = await render(
    <ThemeProvider appearance="light">
      <AdhanVoiceScreen onBack={onBack} />
    </ThemeProvider>,
  );
  return { onBack, view };
}

beforeEach(() => {
  jest.clearAllMocks();
  updateSettings({
    adhanVoice: 'adhan1',
    adhanGradual: true,
    adhanRespectSilent: true,
  });
});

describe('S24 adhan voice (US4)', () => {
  it('has the three groups as S24', async () => {
    await show();
    expect(screen.getByText('الظهر والعصر والمغرب والعشاء')).toBeTruthy();
    expect(screen.getByText('الفجر')).toBeTruthy();
    expect(screen.getByText('الصوت')).toBeTruthy();
    for (const title of ['الأذان ١', 'الأذان ٢', 'الأذان ٣', 'تنبيه بسيط']) {
      expect(screen.getByRole('radio', { name: title })).toBeTruthy();
    }
    expect(screen.getByText('أذان الفجر')).toBeTruthy();
    expect(
      screen.getByText('٣:١٢ دقيقة · فيه «الصلاة خير من النوم»'),
    ).toBeTruthy();
    expect(screen.queryByRole('radio', { name: 'أذان الفجر' })).toBeNull();
    expect(screen.getByText(SILENT_NOTE)).toBeTruthy();
  });

  it('saves a chosen voice at once', async () => {
    await show();
    expect(screen.getByRole('radio', { name: 'الأذان ١' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'الأذان ٣' }));
    expect(getSettings().adhanVoice).toBe('adhan3');
    expect(screen.getByRole('radio', { name: 'الأذان ٣' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'تنبيه بسيط' }));
    expect(getSettings().adhanVoice).toBe('tone');
  });

  it('plays one preview at a time and the icon resets at the end', async () => {
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمع الأذان ٢' }),
    );
    expect(TahaAdhan.playPreview).toHaveBeenLastCalledWith('adhan2');
    expect(screen.getByRole('button', { name: 'وقّف الأذان ٢' })).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمع أذان الفجر' }),
    );
    expect(TahaAdhan.playPreview).toHaveBeenLastCalledWith('fajr');
    expect(screen.getByRole('button', { name: 'اسمع الأذان ٢' })).toBeTruthy();
    await act(async () =>
      mockAdhan.__emit('onPreviewEnded', { voice: 'fajr' }),
    );
    expect(
      screen.getByRole('button', { name: 'اسمع أذان الفجر' }),
    ).toBeTruthy();
  });

  it('a second tap stops the preview', async () => {
    await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمع تنبيه بسيط' }),
    );
    expect(TahaAdhan.playPreview).toHaveBeenLastCalledWith('tone');
    await fireEvent.press(
      screen.getByRole('button', { name: 'وقّف تنبيه بسيط' }),
    );
    expect(TahaAdhan.stopPreview).toHaveBeenCalled();
  });

  it('stops the preview when leaving', async () => {
    const { view } = await show();
    await fireEvent.press(
      screen.getByRole('button', { name: 'اسمع الأذان ١' }),
    );
    (TahaAdhan.stopPreview as jest.Mock).mockClear();
    await view.unmount();
    expect(TahaAdhan.stopPreview).toHaveBeenCalled();
  });

  it('saves the two switches; the whole row is pressable', async () => {
    await show();
    const gradual = screen.getByRole('switch', { name: GRADUAL_LABEL });
    expect(gradual).toBeChecked();
    await fireEvent.press(gradual);
    expect(getSettings().adhanGradual).toBe(false);
    await fireEvent.press(
      screen.getByRole('switch', { name: RESPECT_SILENT_LABEL }),
    );
    expect(getSettings().adhanRespectSilent).toBe(false);
  });

  it('«رجوع» goes back', async () => {
    const { onBack } = await show();
    await fireEvent.press(screen.getByRole('button', { name: 'رجوع' }));
    expect(onBack).toHaveBeenCalled();
  });
});

describe('Settings «صوت الأذان» row (US4)', () => {
  it('shows the voice and opens S24', async () => {
    updateSettings({ adhanVoice: 'adhan2' });
    const onOpenAdhanVoice = jest.fn();
    await render(
      <ThemeProvider appearance="light">
        <SettingsScreen
          onBack={jest.fn()}
          onOpenAdhanVoice={onOpenAdhanVoice}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText('التلاوة والأذان')).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: 'صوت الأذان، الأذان ٢' }),
    );
    expect(onOpenAdhanVoice).toHaveBeenCalled();
  });
});
