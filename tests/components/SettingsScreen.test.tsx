import React from 'react';
import { Appearance, StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { getSettings, updateSettings, useSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { colors } from '../../src/theme/colors';

function Harness({ onBack = () => {} }: { onBack?: () => void }) {
  const { appearance } = useSettings();
  return (
    <ThemeProvider appearance={appearance}>
      <SettingsScreen onBack={onBack} />
    </ThemeProvider>
  );
}

function textColor(label: string) {
  return StyleSheet.flatten(screen.getByText(label).props.style).color;
}

describe('SettingsScreen', () => {
  let setColorScheme: jest.SpyInstance;

  beforeEach(() => {
    setColorScheme = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
    updateSettings({ appearance: 'auto' });
    setColorScheme.mockClear();
  });

  afterEach(() => {
    setColorScheme.mockRestore();
  });

  it('shows «المظهر» with تلقائي checked on a fresh state', async () => {
    await render(<Harness />);
    // The group itself is not focusable (TalkBack reads each option), so find it by label.
    const group = screen.getByLabelText('المظهر');
    expect(group.props.accessibilityRole).toBe('radiogroup');
    const radios = screen.getAllByRole('radio');
    expect(radios.map(r => r.props.accessibilityLabel)).toEqual(['تلقائي', 'فاتح', 'غامق']);
    expect(screen.getByRole('radio', { name: 'تلقائي' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'غامق' })).not.toBeChecked();
  });

  it('pressing غامق checks it, saves it and switches the colors to dark', async () => {
    await render(<Harness />);
    await fireEvent.press(screen.getByRole('radio', { name: 'غامق' }));

    expect(screen.getByRole('radio', { name: 'غامق' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'تلقائي' })).not.toBeChecked();
    expect(getSettings().appearance).toBe('dark');
    expect(setColorScheme).toHaveBeenCalledWith('dark');
    expect(textColor('غامق')).toBe(colors.dark.primary);
    expect(textColor('فاتح')).toBe(colors.dark.muted);
    expect(textColor('الإعدادات')).toBe(colors.dark.ink);
  });

  it('back arrow calls onBack', async () => {
    const onBack = jest.fn();
    await render(<Harness onBack={onBack} />);
    await fireEvent.press(screen.getByRole('button', { name: 'رجوع' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
