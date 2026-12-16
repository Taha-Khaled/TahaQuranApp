import { bookmarkAge, calendarDaysBetween } from '../../src/mushaf/age';

// T040 (FR-022). The phone's clock is Cairo's (jest.globalSetup.js).
const at = (y: number, m: number, d: number, h = 12, min = 0) =>
  new Date(y, m - 1, d, h, min).getTime();
const NOW = at(2026, 12, 17, 9, 30);
const daysAgo = (n: number) => NOW - n * 24 * 60 * 60 * 1000;

describe('bookmarkAge', () => {
  test.each([
    [0, 'النهارده'],
    [1, 'امبارح'],
    [2, 'من يومين'],
    [3, 'من ٣ أيام'],
    [6, 'من ٦ أيام'],
    [7, 'من أسبوع'],
    [13, 'من أسبوع'],
    [14, 'من أسبوعين'],
    [20, 'من أسبوعين'],
    [21, 'من ٣ أسابيع'],
    [29, 'من ٣ أسابيع'],
    [30, 'من شهر'],
    [59, 'من شهر'],
    [60, 'من شهرين'],
    [90, 'من ٣ شهور'],
    [300, 'من ١٠ شهور'],
    [330, 'من ١١ شهر'],
    [364, 'من ١١ شهر'],
    [365, 'من سنة'],
    [729, 'من سنة'],
    [730, 'من سنتين'],
    [1095, 'من ٣ سنين'],
    [3650, 'من ١٠ سنين'],
    [4015, 'من ١١ سنة'],
    [7300, 'من ٢٠ سنة'],
  ])('%i days ago → %s', (days, text) => {
    expect(bookmarkAge(daysAgo(days), NOW)).toBe(text);
  });

  test('counts calendar days on the phone, not 24-hour blocks', () => {
    // 23:50 yesterday is «امبارح» ten minutes later.
    expect(bookmarkAge(at(2026, 12, 16, 23, 50), at(2026, 12, 17, 0, 0))).toBe(
      'امبارح',
    );
    // 00:05 this morning is still «النهارده» at 23:55.
    expect(bookmarkAge(at(2026, 12, 17, 0, 5), at(2026, 12, 17, 23, 55))).toBe(
      'النهارده',
    );
  });

  test('a bookmark dated in the future reads «النهارده»', () => {
    expect(bookmarkAge(daysAgo(-3), NOW)).toBe('النهارده');
  });

  test('crosses months and years by date', () => {
    expect(calendarDaysBetween(at(2026, 2, 28), at(2026, 3, 1))).toBe(1);
    expect(calendarDaysBetween(at(2025, 12, 31), at(2026, 1, 1))).toBe(1);
  });
});
