import {
  adhkarCount,
  chaptersCount,
  counterText,
} from '../../src/adhkar/counting';

// T012 (FR-016, FR-017).
describe('adhkar count words', () => {
  test.each([
    [1, 'ذكر واحد'],
    [2, 'ذكران'],
    [3, '٣ أذكار'],
    [10, '١٠ أذكار'],
    [11, '١١ ذكر'],
    [24, '٢٤ ذكر'],
  ])('%i → %s', (n, words) => {
    expect(adhkarCount(n)).toBe(words);
  });

  test('chapters and the counter', () => {
    expect(chaptersCount(11)).toBe('١١ باب');
    expect(chaptersCount(4)).toBe('٤ باب');
    expect(counterText(0, 7)).toBe('٠ / ٧');
    expect(counterText(12, 100)).toBe('١٢ / ١٠٠');
  });
});
