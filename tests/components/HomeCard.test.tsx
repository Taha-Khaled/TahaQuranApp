import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react-native';
import { saveLocation } from '../../src/location/store';
import { formatGregorian, formatTime } from '../../src/prayer/format';
import { computeDay, type LocalDate } from '../../src/prayer/times';
import { HomeScreen } from '../../src/screens/HomeScreen';
import { updateSettings } from '../../src/settings/store';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

// The phone's clock is Cairo's (jest.globalSetup.js); the saved place is Cairo.
const cairo = { latitude: 30.0626, longitude: 31.2497 };
const settings = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;
const WED: LocalDate = { year: 2026, month: 12, day: 9 };
const FRI: LocalDate = { year: 2026, month: 12, day: 11 };
const day = (date: LocalDate) => computeDay(cairo, date, settings);
const shift = (d: Date, ms: number) => new Date(d.getTime() + ms);

async function renderHome() {
  const handlers = {
    onOpenSettings: jest.fn(),
    onOpenPrayerTimes: jest.fn(),
    onOpenQibla: jest.fn(),
  };
  await render(
    <ThemeProvider appearance="light">
      <HomeScreen {...handlers} />
    </ThemeProvider>,
  );
  return handlers;
}

async function tick(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

const card = () => within(screen.getByTestId('prayer-card'));

describe('Home prayer card (S01, US2)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    saveLocation({
      ...cairo,
      placeName: 'القاهرة',
      countryCode: 'EG',
      countryName: 'مصر',
      source: 'picker',
    });
    updateSettings(settings);
  });

  // Unmount while the fake clock is still installed; switching to real timers first hangs cleanup.
  afterEach(async () => {
    await cleanup();
    jest.useRealTimers();
  });

  it('shows the greeting, the dates line, the place and the next prayer', async () => {
    const today = day(WED);
    jest.setSystemTime(shift(today.asr, -(84 * 60 + 30) * 1000));
    await renderHome();

    expect(screen.getByText('السلام عليكم')).toBeTruthy();
    expect(screen.getByText(`${formatGregorian(WED)} · ٢٩ جمادى الآخرة ١٤٤٨`)).toBeTruthy();
    expect(screen.getByText('القاهرة')).toBeTruthy();
    expect(card().getByText('الصلاة الجاية')).toBeTruthy();
    expect(card().getByText('بعد ساعة و٢٤ دقيقة')).toBeTruthy();
    expect(card().getByText(formatTime(today.asr, true))).toBeTruthy();
    expect(card().getAllByText('العصر').length).toBeGreaterThanOrEqual(2);
  });

  it('lists the five prayers without sunrise and without ص/م', async () => {
    const today = day(WED);
    jest.setSystemTime(shift(today.asr, -3600e3));
    await renderHome();
    for (const key of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const) {
      const cell = within(screen.getByTestId(`card-prayer-${key}`));
      expect(cell.getByText(formatTime(today[key], false))).toBeTruthy();
    }
    expect(screen.queryByText('الشروق')).toBeNull();
    expect(screen.queryByTestId('card-prayer-sunrise')).toBeNull();
  });

  it('updates the time left each minute and moves on at the prayer time', async () => {
    const today = day(WED);
    jest.setSystemTime(shift(today.asr, -(3 * 60 - 1) * 1000));
    await renderHome();
    expect(card().getByText('بعد دقيقتين')).toBeTruthy();
    await tick(60000);
    expect(card().getByText('بعد دقيقة')).toBeTruthy();
    await tick(60000);
    expect(card().getByText('بعد أقل من دقيقة')).toBeTruthy();
    await tick(60000);
    expect(card().getAllByText('المغرب').length).toBeGreaterThanOrEqual(2);
  });

  it("shows tomorrow's Fajr after Isha, with tomorrow's five prayers", async () => {
    const tomorrow = day({ year: 2026, month: 12, day: 10 });
    jest.setSystemTime(shift(day(WED).isha, 60e3));
    await renderHome();
    expect(card().getAllByText('الفجر').length).toBeGreaterThanOrEqual(2);
    expect(card().getByText(formatTime(tomorrow.fajr, true))).toBeTruthy();
    expect(
      within(screen.getByTestId('card-prayer-isha')).getByText(formatTime(tomorrow.isha, false)),
    ).toBeTruthy();
  });

  it('calls Dhuhr «الجمعة» on Fridays', async () => {
    jest.setSystemTime(shift(day(FRI).dhuhr, -600e3));
    await renderHome();
    expect(card().getAllByText('الجمعة').length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText('الظهر')).toBeNull();
  });

  it('opens «المواقيت» from the card, the qibla from «القبلة», Settings from the gear', async () => {
    jest.setSystemTime(shift(day(WED).asr, -3600e3));
    const handlers = await renderHome();
    await fireEvent.press(screen.getByTestId('prayer-card'));
    expect(handlers.onOpenPrayerTimes).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText('القبلة'));
    expect(handlers.onOpenQibla).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('الإعدادات'));
    expect(handlers.onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('has no hadith card, mini player or other Release 2/3 items (FR-011)', async () => {
    jest.setSystemTime(shift(day(WED).asr, -3600e3));
    await renderHome();
    for (const text of [
      'حديث اليوم',
      'كمّل القراءة',
      'السبحة',
      'أذكار الصباح',
      'القسم ده لسه بيتجهّز',
    ]) {
      expect(screen.queryByText(text)).toBeNull();
    }
    expect(screen.queryByLabelText('إيقاف مؤقت')).toBeNull();
  });
});
