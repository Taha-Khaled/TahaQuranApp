import type { SavedLocation } from '../../src/location/location';
import { computeDay } from '../../src/prayer/times';
import {
  DEFAULT_ADHKAR_REMINDERS,
  type AdhkarReminders,
} from '../../src/reminders/settings';
import { shortHours, slotsForDay } from '../../src/reminders/slots';
import { DEFAULT_SETTINGS } from '../../src/settings/settings';

// Tests run in Africa/Cairo (jest.globalSetup.js).
const cairo: SavedLocation = {
  schemaVersion: 1,
  latitude: 30.0444,
  longitude: 31.2357,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
  savedAt: '2026-12-01T00:00:00.000Z',
};
const DATE = { year: 2026, month: 12, day: 16 };
const day = computeDay(cairo, DATE, DEFAULT_SETTINGS);
// One minute before the day starts, so a reminder at 0:00 counts as later than now.
const MIDNIGHT = new Date(2026, 11, 15, 23, 59);
const MIN = 60 * 1000;

const r = (patch: Partial<AdhkarReminders> = {}): AdhkarReminders => ({
  ...DEFAULT_ADHKAR_REMINDERS,
  ...patch,
});
const shortHoursOf = (slots: ReturnType<typeof slotsForDay>) =>
  slots.filter(s => s.kind === 'short').map(s => s.at.getHours());

/** A day whose Fajr and Asr are fixed, to test the quiet-hours rule exactly. */
const fixedDay = {
  ...day,
  fajr: new Date(2026, 11, 16, 5, 0),
  asr: new Date(2026, 11, 16, 15, 0),
};

describe('slotsForDay', () => {
  it('defaults: Fajr + 30, Asr + 30 and 10, 15, 20', () => {
    const slots = slotsForDay(day, r(), MIDNIGHT);
    const morning = slots.find(s => s.kind === 'morning')!;
    const evening = slots.find(s => s.kind === 'evening')!;
    expect(morning.at.getTime()).toBe(day.fajr.getTime() + 30 * MIN);
    expect(evening.at.getTime()).toBe(day.asr.getTime() + 30 * MIN);
    expect(shortHoursOf(slots)).toEqual([10, 15, 20]);
    // Sorted by time.
    const times = slots.map(s => s.at.getTime());
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  it('keeps the morning reminder inside the quiet hours (Fajr 5:00 + 15)', () => {
    const slots = slotsForDay(fixedDay, r({ morningDelay: 15 }), MIDNIGHT);
    const morning = slots.find(s => s.kind === 'morning')!;
    expect(morning.at).toEqual(new Date(2026, 11, 16, 5, 15));
  });

  it('every hour with quiet 23–6 gives 6:00 to 22:00', () => {
    expect(
      shortHoursOf(slotsForDay(day, r({ frequency: 'hourly' }), MIDNIGHT)),
    ).toEqual(Array.from({ length: 17 }, (_, i) => i + 6));
  });

  it('quiet hours off: every hour of the day', () => {
    const slots = slotsForDay(
      day,
      r({ frequency: 'hourly', quiet: { enabled: false, from: 23, to: 6 } }),
      MIDNIGHT,
    );
    expect(shortHoursOf(slots)).toHaveLength(24);
  });

  it('every two hours uses even hours', () => {
    expect(shortHours(r({ frequency: 'every2h' }))).toEqual([
      0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22,
    ]);
    expect(
      shortHoursOf(slotsForDay(day, r({ frequency: 'every2h' }), MIDNIGHT)),
    ).toEqual([6, 8, 10, 12, 14, 16, 18, 20, 22]);
  });

  it('quiet hours that do not cross midnight', () => {
    const slots = slotsForDay(
      day,
      r({ frequency: 'hourly', quiet: { enabled: true, from: 13, to: 15 } }),
      MIDNIGHT,
    );
    const hours = shortHoursOf(slots);
    expect(hours).not.toContain(13);
    expect(hours).not.toContain(14);
    expect(hours).toContain(15);
    expect(hours).toContain(2);
  });

  it('chosen hours', () => {
    expect(
      shortHoursOf(
        slotsForDay(
          day,
          r({ frequency: 'custom', customHours: [7, 12] }),
          MIDNIGHT,
        ),
      ),
    ).toEqual([7, 12]);
  });

  it('drops a short reminder in the same minute as the evening one', () => {
    const slots = slotsForDay(
      fixedDay,
      r({ frequency: 'hourly', eveningDelay: 60 }),
      MIDNIGHT,
    );
    expect(slots.filter(s => s.at.getHours() === 16)).toEqual([
      { at: new Date(2026, 11, 16, 16, 0), kind: 'evening' },
    ]);
  });

  it('morning or evening off', () => {
    const slots = slotsForDay(
      day,
      r({ morningDelay: null, eveningDelay: null }),
      MIDNIGHT,
    );
    expect(slots.every(s => s.kind === 'short')).toBe(true);
  });

  it('every type off: no short reminders, morning and evening stay', () => {
    const slots = slotsForDay(
      day,
      r({
        types: {
          general: false,
          tasbih: false,
          istighfar: false,
          salawat: false,
        },
      }),
      MIDNIGHT,
    );
    expect(slots.map(s => s.kind)).toEqual(['morning', 'evening']);
  });

  it('master switch off: nothing', () => {
    expect(slotsForDay(day, r({ enabled: false }), MIDNIGHT)).toEqual([]);
  });

  it('only slots after now', () => {
    const slots = slotsForDay(day, r(), new Date(2026, 11, 16, 15, 0));
    expect(
      slots.every(
        s => s.at.getTime() > new Date(2026, 11, 16, 15, 0).getTime(),
      ),
    ).toBe(true);
    expect(shortHoursOf(slots)).toEqual([20]);
  });
});
