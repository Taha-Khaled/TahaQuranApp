import React from 'react';
import { Appearance } from 'react-native';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react-native';
import { createMMKV } from 'react-native-mmkv';
import { saveLocation } from '../../src/location/store';
import { formatTime } from '../../src/prayer/format';
import { computeDay, type LocalDate } from '../../src/prayer/times';
import { SettingsScreen } from '../../src/screens/SettingsScreen';
import { parseSettings } from '../../src/settings/settings';
import { getSettings, updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const cairo = { latitude: 30.0626, longitude: 31.2497 };
const TODAY: LocalDate = { year: 2026, month: 12, day: 9 };

function saveCairo(source: 'gps' | 'picker') {
  saveLocation({
    ...cairo,
    placeName: 'القاهرة',
    countryCode: 'EG',
    countryName: 'مصر',
    source,
  });
}

async function renderSettings(onOpenLocation = jest.fn()) {
  await render(
    <ThemeProvider appearance="light">
      <SettingsScreen onBack={() => {}} onOpenLocation={onOpenLocation} />
    </ThemeProvider>,
  );
  return { onOpenLocation };
}

/** The open list's radio group (Settings also has the «المظهر» radios). */
const sheet = (title: string) => screen.getByLabelText(title);

const asrFor = (asrMadhab: 'jumhur' | 'hanafi') =>
  formatTime(computeDay(cairo, TODAY, { prayerMethod: 'egyptian', asrMadhab }).asr, true);

describe('Settings «المواقيت» (S11, S26, S27, US4)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 9, 10, 0));
    jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
    saveCairo('picker');
    updateSettings({ prayerMethod: 'egyptian', asrMadhab: 'jumhur' });
  });

  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('shows the three rows with their values, in the S11 order', async () => {
    await renderSettings();
    expect(screen.getByRole('header', { name: 'المواقيت' })).toBeOnTheScreen();
    const rows = screen
      .getAllByRole('button')
      .map(b => b.props.accessibilityLabel as string)
      .filter(l => /^(طريقة الحساب|مذهب العصر|الموقع)،/.test(l));
    expect(rows).toEqual([
      'طريقة الحساب، الهيئة المصرية',
      'مذهب العصر، الجمهور',
      'الموقع، القاهرة',
    ]);
  });

  it('«الموقع» shows «GPS · …» for a GPS location and opens the picker', async () => {
    saveCairo('gps');
    const { onOpenLocation } = await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: 'الموقع، GPS · القاهرة' }));
    expect(onOpenLocation).toHaveBeenCalledTimes(1);
  });

  it('S26 lists the five methods in order with their lines, the saved one checked', async () => {
    await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: /^طريقة الحساب،/ }));
    expect(
      screen.getByText('بتغيّر وقت الفجر والعشاء بكام دقيقة. لو في مصر، سيبها على الهيئة المصرية.'),
    ).toBeOnTheScreen();
    const radios = within(sheet('طريقة الحساب')).getAllByRole('radio');
    expect(radios.map(r => r.props.accessibilityLabel)).toEqual([
      'الهيئة المصرية العامة للمساحة، مصر · الافتراضي',
      'أم القرى، السعودية',
      'رابطة العالم الإسلامي، أوروبا وأغلب الدول',
      'جامعة العلوم الإسلامية بكراتشي، باكستان والهند وبنجلاديش',
      'الجمعية الإسلامية لأمريكا الشمالية، أمريكا وكندا',
    ]);
    expect(radios[0]).toBeChecked();
  });

  it('a choice is a draft until «تم»; «تم» saves it and updates the row', async () => {
    await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: /^طريقة الحساب،/ }));
    await fireEvent.press(screen.getByRole('radio', { name: /^أم القرى/ }));
    expect(screen.getByRole('radio', { name: /^أم القرى/ })).toBeChecked();
    expect(getSettings().prayerMethod).toBe('egyptian');

    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(getSettings().prayerMethod).toBe('ummAlQura');
    expect(screen.queryByLabelText('طريقة الحساب')).toBeNull();
    expect(screen.getByRole('button', { name: 'طريقة الحساب، أم القرى' })).toBeOnTheScreen();
  });

  it.each([
    ['«قفل»', () => fireEvent.press(screen.getByRole('button', { name: 'قفل' }))],
    ['the backdrop', () => fireEvent.press(screen.getByTestId('sheet-backdrop', { includeHiddenElements: true }))],
  ])('closing with %s changes nothing, and reopening starts from the saved value', async (_, close) => {
    await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: /^طريقة الحساب،/ }));
    await fireEvent.press(screen.getByRole('radio', { name: /^رابطة العالم الإسلامي/ }));
    await close();
    expect(screen.queryByLabelText('طريقة الحساب')).toBeNull();
    expect(getSettings().prayerMethod).toBe('egyptian');

    await fireEvent.press(screen.getByRole('button', { name: /^طريقة الحساب،/ }));
    expect(screen.getByRole('radio', { name: /^الهيئة المصرية/ })).toBeChecked();
  });

  it('S27 preview shows today\'s Asr for the selected madhab before «تم»', async () => {
    expect(asrFor('hanafi')).not.toBe(asrFor('jumhur'));
    await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: /^مذهب العصر،/ }));
    expect(
      screen.getByText('بيغيّر وقت صلاة العصر بس، وباقي المواقيت زي ما هي.'),
    ).toBeOnTheScreen();
    const preview = () => within(screen.getByTestId('asr-preview'));
    expect(preview().getByText('العصر النهارده')).toBeOnTheScreen();
    expect(preview().getByText(asrFor('jumhur'))).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: /^الحنفي/ }));
    expect(preview().getByText(asrFor('hanafi'))).toBeOnTheScreen();
    expect(getSettings().asrMadhab).toBe('jumhur');

    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    expect(getSettings().asrMadhab).toBe('hanafi');
    expect(screen.getByRole('button', { name: 'مذهب العصر، الحنفي' })).toBeOnTheScreen();
  });

  it('saved values survive a reload of the stored settings', async () => {
    await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: /^طريقة الحساب،/ }));
    await fireEvent.press(screen.getByRole('radio', { name: /^جامعة العلوم/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));
    await fireEvent.press(screen.getByRole('button', { name: /^مذهب العصر،/ }));
    await fireEvent.press(screen.getByRole('radio', { name: /^الحنفي/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'تم' }));

    // What the next launch reads (settings store, synchronous read at start).
    const reloaded = parseSettings(createMMKV().getString('settings'));
    expect(reloaded.prayerMethod).toBe('karachi');
    expect(reloaded.asrMadhab).toBe('hanafi');
  });
});
