import {
  DEFAULT_ADHKAR_REMINDERS,
  isQuiet,
  parseAdhkarReminders,
} from '../../src/reminders/settings';
import { parseSettings } from '../../src/settings/settings';

const DEFAULTS = {
  enabled: true,
  frequency: 'thrice',
  customHours: [10, 15, 20],
  types: { general: true, tasbih: true, istighfar: true, salawat: false },
  morningDelay: 30,
  eveningDelay: 30,
  quiet: { enabled: true, from: 23, to: 6 },
};

describe('parseAdhkarReminders', () => {
  it('gives the defaults of S16 for nothing stored', () => {
    expect(parseAdhkarReminders(undefined)).toEqual(DEFAULTS);
    expect(DEFAULT_ADHKAR_REMINDERS).toEqual(DEFAULTS);
  });

  it.each([null, 'x', 4, [], true])('gives defaults for %p', value => {
    expect(parseAdhkarReminders(value)).toEqual(DEFAULTS);
  });

  it('keeps valid values', () => {
    const value = {
      enabled: false,
      frequency: 'custom',
      customHours: [7, 21],
      types: { general: false, tasbih: true, istighfar: false, salawat: true },
      morningDelay: 15,
      eveningDelay: null,
      quiet: { enabled: false, from: 13, to: 15 },
    };
    expect(parseAdhkarReminders(value)).toEqual(value);
  });

  it('replaces each invalid field with its default', () => {
    expect(
      parseAdhkarReminders({
        enabled: 'yes',
        frequency: 'weekly',
        types: { general: 'no', salawat: true },
        morningDelay: 45,
        eveningDelay: '30',
      }),
    ).toEqual({
      ...DEFAULTS,
      types: { ...DEFAULTS.types, salawat: true },
    });
  });

  it('filters, sorts and cuts the custom hours', () => {
    expect(
      parseAdhkarReminders({ customHours: [20, 7, 7, 24, -1, 1.5, 'x', 9] })
        .customHours,
    ).toEqual([7, 9, 20]);
    expect(
      parseAdhkarReminders({ customHours: [1, 2, 3, 4, 5, 6, 7] }).customHours,
    ).toEqual([1, 2, 3, 4, 5]);
    expect(parseAdhkarReminders({ customHours: [] }).customHours).toEqual([
      10, 15, 20,
    ]);
  });

  it('rejects quiet hours that start and end at the same hour', () => {
    expect(
      parseAdhkarReminders({ quiet: { enabled: false, from: 5, to: 5 } }).quiet,
    ).toEqual({ enabled: false, from: 23, to: 6 });
  });

  it('fills the field for settings stored before feature 7', () => {
    const old = JSON.stringify({ schemaVersion: 1, appearance: 'dark' });
    const parsed = parseSettings(old);
    expect(parsed.appearance).toBe('dark');
    expect(parsed.adhkarReminders).toEqual(DEFAULTS);
  });
});

describe('isQuiet', () => {
  const night = { enabled: true, from: 23, to: 6 };

  it('crosses midnight', () => {
    expect(isQuiet(night, 23)).toBe(true);
    expect(isQuiet(night, 0)).toBe(true);
    expect(isQuiet(night, 5, 59)).toBe(true);
    expect(isQuiet(night, 6)).toBe(false);
    expect(isQuiet(night, 22, 59)).toBe(false);
  });

  it('works inside one day', () => {
    const noon = { enabled: true, from: 13, to: 15 };
    expect(isQuiet(noon, 13)).toBe(true);
    expect(isQuiet(noon, 14, 30)).toBe(true);
    expect(isQuiet(noon, 15)).toBe(false);
    expect(isQuiet(noon, 12)).toBe(false);
  });

  it('is never quiet when off', () => {
    expect(isQuiet({ ...night, enabled: false }, 2)).toBe(false);
  });
});
