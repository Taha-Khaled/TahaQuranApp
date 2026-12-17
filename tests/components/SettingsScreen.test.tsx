import React from 'react';
import { Appearance, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { versionText } from '../../src/about/version';
import { DEFAULT_ADHKAR_REMINDERS } from '../../src/reminders/settings';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import {
  getSettings,
  updateSettings,
  useSettings,
} from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { colors } from '../../src/theme/colors';

function Harness({
  onBack = () => {},
  onOpenAdhkarSettings,
  onOpenAbout,
}: {
  onBack?: () => void;
  onOpenAdhkarSettings?: () => void;
  onOpenAbout?: () => void;
}) {
  const { appearance } = useSettings();
  return (
    <ThemeProvider appearance={appearance}>
      <SettingsScreen
        onBack={onBack}
        onOpenAdhkarSettings={onOpenAdhkarSettings}
        onOpenAbout={onOpenAbout}
      />
    </ThemeProvider>
  );
}

function textColor(label: string) {
  return StyleSheet.flatten(screen.getByText(label).props.style).color;
}

describe('SettingsScreen', () => {
  let setColorScheme: jest.SpyInstance;

  beforeEach(() => {
    setColorScheme = jest
      .spyOn(Appearance, 'setColorScheme')
      .mockImplementation(() => {});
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
    expect(radios.map(r => r.props.accessibilityLabel)).toEqual([
      'تلقائي',
      'فاتح',
      'غامق',
    ]);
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

  describe('feature 7: «الأذكار» and «طه» (FR-016–FR-019)', () => {
    const reminders = (patch: object) =>
      updateSettings({
        adhkarReminders: { ...DEFAULT_ADHKAR_REMINDERS, ...patch },
      });
    const row = (name: RegExp) => screen.getByRole('button', { name });
    beforeEach(() => reminders({}));

    it('shows the five groups in order, without the later-release rows', async () => {
      await render(<Harness />);
      expect(screen.getAllByRole('header').map(h => h.props.children)).toEqual([
        'الإعدادات',
        'المظهر',
        'التلاوة والأذان',
        'المواقيت',
        'الأذكار',
        'طه',
      ]);
      for (const hidden of [
        'القارئ',
        'مساحة التلاوات',
        'إشعار حديث اليوم',
        'التخزين',
      ]) {
        expect(screen.queryByText(hidden)).toBeNull();
      }
      expect(row(/^تكرار الأذكار، ٣ مرات في اليوم$/)).toBeOnTheScreen();
      expect(row(/^لا تزعجني، ١١ م - ٦ ص$/)).toBeOnTheScreen();
      expect(row(/^عن التطبيق والمصادر، الإصدار ١٫٠$/)).toBeOnTheScreen();
      expect(versionText('1.0')).toBe('الإصدار ١٫٠');
    });

    it.each([
      [{ frequency: 'hourly' }, 'كل ساعة'],
      [{ frequency: 'every2h' }, 'كل ساعتين'],
      [{ frequency: 'custom', customHours: [9] }, 'وقت واحد'],
      [{ frequency: 'custom', customHours: [9, 21] }, 'وقتين'],
      [{ frequency: 'custom', customHours: [7, 9, 13, 21, 22] }, '٥ أوقات'],
      [{ enabled: false }, 'مقفول'],
    ])('«تكرار الأذكار» for %j shows %s', async (patch, value) => {
      reminders(patch);
      await render(<Harness />);
      expect(row(new RegExp(`^تكرار الأذكار، ${value}$`))).toBeOnTheScreen();
    });

    it('«لا تزعجني» shows its hours or «مقفول»', async () => {
      reminders({ quiet: { enabled: true, from: 22, to: 5 } });
      await render(<Harness />);
      expect(row(/^لا تزعجني، ١٠ م - ٥ ص$/)).toBeOnTheScreen();
      await act(async () => {
        reminders({ quiet: { enabled: false, from: 22, to: 5 } });
      });
      expect(row(/^لا تزعجني، مقفول$/)).toBeOnTheScreen();
    });

    it('both adhkar rows open S16; «عن التطبيق والمصادر» opens About', async () => {
      const onOpenAdhkarSettings = jest.fn();
      const onOpenAbout = jest.fn();
      await render(
        <Harness
          onOpenAdhkarSettings={onOpenAdhkarSettings}
          onOpenAbout={onOpenAbout}
        />,
      );
      await fireEvent.press(row(/^تكرار الأذكار، /));
      await fireEvent.press(row(/^لا تزعجني، /));
      expect(onOpenAdhkarSettings).toHaveBeenCalledTimes(2);
      await fireEvent.press(row(/^عن التطبيق والمصادر، /));
      expect(onOpenAbout).toHaveBeenCalledTimes(1);
    });
  });
});
