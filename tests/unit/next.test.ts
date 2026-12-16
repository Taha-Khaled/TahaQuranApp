import { nextPrayer } from '../../src/prayer/next';
import { addDays, computeDay } from '../../src/prayer/times';

const cairo = { latitude: 30.0626, longitude: 31.2497 };
const settings = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;
const date = { year: 2026, month: 12, day: 9 };
const today = computeDay(cairo, date, settings);
const tomorrow = computeDay(cairo, addDays(date, 1), settings);
const at = (d: Date, deltaMs: number) => new Date(d.getTime() + deltaMs);

describe('nextPrayer', () => {
  it('is Fajr before Fajr', () => {
    expect(nextPrayer(at(today.fajr, -60000), today, tomorrow)).toEqual({
      key: 'fajr',
      at: today.fajr,
      isTomorrow: false,
    });
  });

  it('skips sunrise: after Fajr the next prayer is Dhuhr', () => {
    expect(nextPrayer(at(today.sunrise, 1000), today, tomorrow).key).toBe('dhuhr');
    expect(nextPrayer(at(today.fajr, 1000), today, tomorrow).key).toBe('dhuhr');
  });

  it.each([
    ['dhuhr', 'asr'],
    ['asr', 'maghrib'],
    ['maghrib', 'isha'],
  ] as const)('moves from %s to %s', (passed, next) => {
    expect(nextPrayer(at(today[passed], 1000), today, tomorrow).key).toBe(next);
  });

  it('counts a prayer exactly at its time as passed', () => {
    expect(nextPrayer(today.asr, today, tomorrow).key).toBe('maghrib');
    expect(nextPrayer(at(today.asr, -1), today, tomorrow).key).toBe('asr');
  });

  it("gives tomorrow's Fajr after Isha", () => {
    expect(nextPrayer(at(today.isha, 1000), today, tomorrow)).toEqual({
      key: 'fajr',
      at: tomorrow.fajr,
      isTomorrow: true,
    });
  });
});
