import React from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react-native';
import { saveLocation } from '../../src/location/store';
import { formatTime } from '../../src/prayer/format';
import {
  computeDay,
  ROW_KEYS,
  type LocalDate,
  type PrayerSettings,
} from '../../src/prayer/times';
import { PrayerTimesScreen } from '../../src/screens/PrayerTimesScreen';
import { updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

// The phone's clock is Cairo's (jest.globalSetup.js); the saved place is Cairo.
const cairo = { latitude: 30.0626, longitude: 31.2497 };
const defaults = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;
const WED: LocalDate = { year: 2026, month: 12, day: 9 };
const FRI: LocalDate = { year: 2026, month: 12, day: 11 };

const day = (date: LocalDate, settings: PrayerSettings = defaults) =>
  computeDay(cairo, date, settings);
const shift = (d: Date, ms: number) => new Date(d.getTime() + ms);

function setNow(now: Date) {
  jest.setSystemTime(now);
}

async function renderScreen(
  props: Partial<React.ComponentProps<typeof PrayerTimesScreen>> = {},
) {
  const onOpenSettings = jest.fn();
  await render(
    <ThemeProvider appearance="light">
      <PrayerTimesScreen onOpenSettings={onOpenSettings} {...props} />
    </ThemeProvider>,
  );
  return { onOpenSettings };
}

async function tick(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

const countdown = () => screen.getByTestId('prayer-countdown');
const row = (key: string) => within(screen.getByTestId(`prayer-row-${key}`));

describe('PrayerTimesScreen (S04, US1)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    saveLocation({
      ...cairo,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    updateSettings(defaults);
  });

  // Unmount while the fake clock is still installed; switching to real timers first hangs cleanup.
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
  });

  it('shows the place, both dates, six times and the countdown to the next prayer', async () => {
    const today = day(WED);
    setNow(shift(today.asr, -(1 * 3600 + 24 * 60 + 8) * 1000));
    await renderScreen();

    expect(screen.getByText('مواقيت الصلاة')).toBeTruthy();
    expect(screen.getByText('القاهرة')).toBeTruthy();
    expect(screen.getByText('الأربعاء ٩ ديسمبر ٢٠٢٦')).toBeTruthy();
    expect(screen.getByText('٢٩ جمادى الآخرة ١٤٤٨')).toBeTruthy();
    for (const [key, label] of [
      ['fajr', 'الفجر'],
      ['sunrise', 'الشروق'],
      ['dhuhr', 'الظهر'],
      ['asr', 'العصر'],
      ['maghrib', 'المغرب'],
      ['isha', 'العشاء'],
    ] as const) {
      expect(row(key).getByText(label)).toBeTruthy();
      expect(row(key).getByText(formatTime(today[key], true))).toBeTruthy();
    }
    expect(screen.getByText('باقي على العصر')).toBeTruthy();
    expect(countdown()).toHaveTextContent('١:٢٤:٠٨');
    expect(screen.getAllByText('الجاية')).toHaveLength(1);
    expect(row('asr').getByText('الجاية')).toBeTruthy();
  });

  it('shows times with ص or م in Arabic digits', async () => {
    setNow(shift(day(WED).fajr, -3600e3));
    await renderScreen();
    const fajr = formatTime(day(WED).fajr, true);
    expect(fajr).toMatch(/^[٠-٩]+:[٠-٩]{2} ص$/);
    expect(formatTime(day(WED).maghrib, true)).toMatch(/ م$/);
    expect(row('fajr').getByText(fajr)).toBeTruthy();
  });

  it('counts down every second', async () => {
    setNow(shift(day(WED).asr, -(84 * 60 + 8) * 1000));
    await renderScreen();
    expect(countdown()).toHaveTextContent('١:٢٤:٠٨');
    await tick(1010); // the clock wakes 5 ms after each whole second
    expect(countdown()).toHaveTextContent('١:٢٤:٠٧');
    await tick(2000);
    expect(countdown()).toHaveTextContent('١:٢٤:٠٥');
  });

  it('moves to the following prayer when the countdown reaches zero, with no reload', async () => {
    const today = day(WED);
    setNow(shift(today.asr, -2000));
    await renderScreen();
    expect(screen.getByText('باقي على العصر')).toBeTruthy();
    await tick(2100);
    expect(screen.getByText('باقي على المغرب')).toBeTruthy();
    expect(row('maghrib').getByText('الجاية')).toBeTruthy();
    expect(row('asr').queryByText('الجاية')).toBeNull();
  });

  it("counts down to tomorrow's Fajr after Isha, with no mark on today's rows", async () => {
    const tomorrow = day({ year: 2026, month: 12, day: 10 });
    setNow(shift(day(WED).isha, 60e3));
    await renderScreen();
    expect(screen.getByText('باقي على الفجر')).toBeTruthy();
    expect(screen.queryByText('الجاية')).toBeNull();
    const left = tomorrow.fajr.getTime() - Date.now();
    expect(left).toBeGreaterThan(8 * 3600e3);
    expect(countdown().props.children).toMatch(
      /^[٠-٩]{1,2}:[٠-٩]{2}:[٠-٩]{2}$/,
    );
  });

  it('calls Dhuhr «الجمعة» on Fridays, with the same time', async () => {
    const friday = day(FRI);
    setNow(shift(friday.dhuhr, -600e3));
    await renderScreen();
    expect(row('dhuhr').getByText('الجمعة')).toBeTruthy();
    expect(row('dhuhr').getByText(formatTime(friday.dhuhr, true))).toBeTruthy();
    expect(screen.queryByText('الظهر')).toBeNull();
    expect(screen.getByText('باقي على الجمعة')).toBeTruthy();
  });

  it('moves between days with the arrows; other days have no mark and no countdown', async () => {
    setNow(shift(day(WED).asr, -60e3));
    await renderScreen();
    const thursday = day({ year: 2026, month: 12, day: 10 });

    await fireEvent.press(screen.getByLabelText('اليوم التالي'));
    expect(screen.getByText('الخميس ١٠ ديسمبر ٢٠٢٦')).toBeTruthy();
    expect(screen.getByText('١ رجب ١٤٤٨')).toBeTruthy();
    expect(row('asr').getByText(formatTime(thursday.asr, true))).toBeTruthy();
    expect(screen.queryByText('الجاية')).toBeNull();
    expect(screen.queryByTestId('prayer-countdown')).toBeNull();

    await fireEvent.press(screen.getByLabelText('اليوم التالي'));
    expect(screen.getByText('الجمعة ١١ ديسمبر ٢٠٢٦')).toBeTruthy();
    expect(row('dhuhr').getByText('الجمعة')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('اليوم السابق'));
    await fireEvent.press(screen.getByLabelText('اليوم السابق'));
    expect(screen.getByText('الأربعاء ٩ ديسمبر ٢٠٢٦')).toBeTruthy();
    expect(row('asr').getByText('الجاية')).toBeTruthy();
    expect(countdown()).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('اليوم السابق'));
    expect(screen.getByText('الثلاثاء ٨ ديسمبر ٢٠٢٦')).toBeTruthy();
  });

  it('moves to the new day by itself at midnight', async () => {
    setNow(new Date(2026, 11, 9, 23, 59, 58));
    await renderScreen();
    expect(screen.getByText('الأربعاء ٩ ديسمبر ٢٠٢٦')).toBeTruthy();
    await tick(3000);
    expect(screen.getByText('الخميس ١٠ ديسمبر ٢٠٢٦')).toBeTruthy();
    expect(screen.getByText('باقي على الفجر')).toBeTruthy();
  });

  it('shows the method and madhab line, and follows a settings change on another day', async () => {
    setNow(shift(day(WED).asr, -60e3));
    await renderScreen();
    expect(
      screen.getByText('تنبيه قبل كل أذان بـ ١٠ دقايق · الهيئة المصرية العامة للمساحة · العصر: الجمهور'),
    ).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('اليوم التالي'));
    const thursday = { year: 2026, month: 12, day: 10 };
    await act(async () => {
      updateSettings({ asrMadhab: 'hanafi', prayerMethod: 'ummAlQura' });
    });
    const hanafi = day(thursday, {
      prayerMethod: 'ummAlQura',
      asrMadhab: 'hanafi',
    });
    expect(hanafi.asr.getTime()).not.toBe(day(thursday).asr.getTime());
    expect(row('asr').getByText(formatTime(hanafi.asr, true))).toBeTruthy();
    expect(screen.getByText('تنبيه قبل كل أذان بـ ١٠ دقايق · أم القرى · العصر: الحنفي')).toBeTruthy();
  });

  it('has a bell on every prayer row but sunrise (feature 4)', async () => {
    setNow(shift(day(WED).asr, -60e3));
    await renderScreen();
    for (const key of ROW_KEYS) {
      expect(row(key).queryByRole('button') === null).toBe(key === 'sunrise');
    }
  });

  it('opens Settings from the gear; city and qibla links only when given', async () => {
    setNow(shift(day(WED).asr, -60e3));
    const { onOpenSettings } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('الإعدادات'));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('تغيير المدينة')).toBeNull();
    expect(screen.queryByText('اتجاه القبلة')).toBeNull();
  });

  it('shows the city and qibla links when their handlers are given', async () => {
    setNow(shift(day(WED).asr, -60e3));
    const onChangeCity = jest.fn();
    const onOpenQibla = jest.fn();
    await renderScreen({ onChangeCity, onOpenQibla });
    await fireEvent.press(screen.getByText('تغيير المدينة'));
    await fireEvent.press(screen.getByText('اتجاه القبلة'));
    expect(onChangeCity).toHaveBeenCalledTimes(1);
    expect(onOpenQibla).toHaveBeenCalledTimes(1);
  });
});
