import { formatHijri } from '../../src/prayer/format';
import { hijriDate } from '../../src/prayer/hijri';

describe('hijriDate (Umm al-Qura, no adjustment; FR-009)', () => {
  it.each([
    [{ year: 2026, month: 12, day: 9 }, { year: 1448, month: 6, day: 29 }],
    [{ year: 2027, month: 1, day: 1 }, { year: 1448, month: 7, day: 23 }],
    [{ year: 2027, month: 2, day: 8 }, { year: 1448, month: 9, day: 1 }],
    [{ year: 2026, month: 3, day: 20 }, { year: 1447, month: 10, day: 1 }],
  ])('%j → %j', (date, expected) => {
    expect(hijriDate(date)).toEqual(expected);
  });

  it('reads like S04', () => {
    expect(formatHijri(hijriDate({ year: 2026, month: 12, day: 9 }))).toBe('٢٩ جمادى الآخرة ١٤٤٨');
  });
});
