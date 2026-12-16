import { fallbackPeriod, periodOf } from '../../src/adhkar/period';
import { addDays, computeDay, type LocalDate } from '../../src/prayer/times';

// T011 (research R4): the adhkar day starts at Fajr; «بعد الصلاة» follows the last prayer time.
const cairo = { latitude: 30.0626, longitude: 31.2497 };
const settings = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;
const DAY: LocalDate = { year: 2026, month: 12, day: 9 };
const at = (date: LocalDate, coords = cairo) =>
  computeDay(coords, date, settings);
const yesterday = at(addDays(DAY, -1));
const today = at(DAY);
const tomorrow = at(addDays(DAY, 1));
const period = (now: Date, days = [yesterday, today, tomorrow] as const) =>
  periodOf(now, days[0], days[1], days[2]);
const plus = (d: Date, ms: number) => new Date(d.getTime() + ms);
const MIN = 60 * 1000;

describe('periodOf', () => {
  test('before Fajr: the day that started at yesterday’s Fajr, after Isha, evening', () => {
    const p = period(plus(today.fajr, -MIN));
    expect(p.dayStart).toBe(yesterday.fajr.getTime());
    expect(p.lastPrayer).toEqual({ key: 'isha', at: yesterday.isha.getTime() });
    expect(p.defaultTab).toBe('evening');
    expect(p.nextReset).toBe(today.fajr.getTime());
  });

  test('at Fajr exactly: a new day, morning', () => {
    const p = period(today.fajr);
    expect(p.dayStart).toBe(today.fajr.getTime());
    expect(p.lastPrayer).toEqual({ key: 'fajr', at: today.fajr.getTime() });
    expect(p.defaultTab).toBe('morning');
    expect(p.nextReset).toBe(today.dhuhr.getTime());
  });

  test('between Fajr and Asr: morning; after Dhuhr the last prayer is Dhuhr', () => {
    const p = period(plus(today.dhuhr, 10 * MIN));
    expect(p.dayStart).toBe(today.fajr.getTime());
    expect(p.lastPrayer.key).toBe('dhuhr');
    expect(p.defaultTab).toBe('morning');
    expect(period(plus(today.asr, -MIN)).defaultTab).toBe('morning');
  });

  test('from Asr: evening, same day', () => {
    const p = period(today.asr);
    expect(p.defaultTab).toBe('evening');
    expect(p.dayStart).toBe(today.fajr.getTime());
    expect(p.lastPrayer.key).toBe('asr');
    expect(p.nextReset).toBe(today.maghrib.getTime());
  });

  test('after Isha: evening, last prayer Isha, next reset tomorrow’s Fajr', () => {
    const p = period(plus(today.isha, 30 * MIN));
    expect(p.defaultTab).toBe('evening');
    expect(p.lastPrayer).toEqual({ key: 'isha', at: today.isha.getTime() });
    expect(p.dayStart).toBe(today.fajr.getTime());
    expect(p.nextReset).toBe(tomorrow.fajr.getTime());
  });

  test('a clock moved back before Fajr returns to the previous day', () => {
    const later = period(plus(today.fajr, 5 * MIN));
    const back = period(plus(today.fajr, -5 * MIN));
    expect(back.dayStart).toBeLessThan(later.dayStart);
    expect(back.dayStart).toBe(yesterday.fajr.getTime());
  });

  test('a city change that moves Fajr by minutes keeps a set counted after both Fajrs', () => {
    const alex = { latitude: 31.2001, longitude: 29.9187 };
    const moved = [
      at(addDays(DAY, -1), alex),
      at(DAY, alex),
      at(addDays(DAY, 1), alex),
    ] as const;
    const now = plus(today.dhuhr, 0);
    const before = period(now).dayStart;
    const after = period(now, moved).dayStart;
    expect(Math.abs(after - before)).toBeLessThan(15 * MIN);
    const changedAt = plus(today.fajr, 60 * MIN).getTime();
    expect(changedAt >= before && changedAt >= after).toBe(true);
  });
});

describe('fallbackPeriod', () => {
  test('midnight day and 15:00 switch without a place', () => {
    const p = fallbackPeriod(new Date(2026, 11, 9, 10, 0));
    expect(p.dayStart).toBe(new Date(2026, 11, 9).getTime());
    expect(p.defaultTab).toBe('morning');
    expect(fallbackPeriod(new Date(2026, 11, 9, 16, 0)).defaultTab).toBe(
      'evening',
    );
  });
});
