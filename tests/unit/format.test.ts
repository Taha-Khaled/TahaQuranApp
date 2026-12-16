import {
  formatCountdown,
  formatGregorian,
  formatHijri,
  formatTime,
  formatTimeLeft,
} from '../../src/prayer/format';

const MIN = 60000;

describe('formatTime (phone clock, Arabic digits; FR-003)', () => {
  it.each([
    [5, 7, '٥:٠٧ ص'],
    [0, 5, '١٢:٠٥ ص'],
    [11, 48, '١١:٤٨ ص'],
    [12, 0, '١٢:٠٠ م'],
    [14, 36, '٢:٣٦ م'],
    [23, 59, '١١:٥٩ م'],
  ])('%i:%i → %s', (h, m, text) => {
    expect(formatTime(new Date(2026, 11, 9, h, m), true)).toBe(text);
  });

  it('drops ص/م for Home’s row', () => {
    expect(formatTime(new Date(2026, 11, 9, 14, 36), false)).toBe('٢:٣٦');
  });
});

describe('formatCountdown', () => {
  it.each([
    [(1 * 3600 + 24 * 60 + 8) * 1000, '١:٢٤:٠٨'],
    [59 * 1000, '٠:٠٠:٥٩'],
    [400, '٠:٠٠:٠١'],
    [0, '٠:٠٠:٠٠'],
    [-5000, '٠:٠٠:٠٠'],
    [12 * 3600 * 1000, '١٢:٠٠:٠٠'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatCountdown(ms)).toBe(text);
  });
});

describe('formatTimeLeft (research R10)', () => {
  it.each([
    [84 * MIN + 59000, 'بعد ساعة و٢٤ دقيقة'],
    [24 * MIN, 'بعد ٢٤ دقيقة'],
    [59000, 'بعد أقل من دقيقة'],
    [0, 'بعد أقل من دقيقة'],
    [1 * MIN, 'بعد دقيقة'],
    [2 * MIN, 'بعد دقيقتين'],
    [3 * MIN, 'بعد ٣ دقايق'],
    [10 * MIN, 'بعد ١٠ دقايق'],
    [11 * MIN, 'بعد ١١ دقيقة'],
    [60 * MIN, 'بعد ساعة'],
    [120 * MIN, 'بعد ساعتين'],
    [125 * MIN, 'بعد ساعتين و٥ دقايق'],
    [180 * MIN, 'بعد ٣ ساعات'],
    [10 * 60 * MIN + 2 * MIN, 'بعد ١٠ ساعات ودقيقتين'],
    [11 * 60 * MIN + 1 * MIN, 'بعد ١١ ساعة ودقيقة'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatTimeLeft(ms)).toBe(text);
  });
});

describe('dates', () => {
  it('writes the Gregorian date like S04', () => {
    expect(formatGregorian({ year: 2026, month: 12, day: 9 })).toBe('الأربعاء ٩ ديسمبر ٢٠٢٦');
    expect(formatGregorian({ year: 2027, month: 1, day: 1 })).toBe('الجمعة ١ يناير ٢٠٢٧');
  });

  it('writes the Hijri date with Arabic month names', () => {
    expect(formatHijri({ year: 1448, month: 9, day: 1 })).toBe('١ رمضان ١٤٤٨');
    expect(formatHijri({ year: 1448, month: 12, day: 10 })).toBe('١٠ ذو الحجة ١٤٤٨');
  });
});
