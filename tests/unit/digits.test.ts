import { toArabicDigits } from '../../src/lib/digits';

describe('toArabicDigits', () => {
  it('maps every Western digit to its Eastern Arabic form', () => {
    expect(toArabicDigits('0123456789')).toBe('٠١٢٣٤٥٦٧٨٩');
  });

  it('accepts numbers', () => {
    expect(toArabicDigits(2026)).toBe('٢٠٢٦');
    expect(toArabicDigits(0)).toBe('٠');
  });

  it('leaves other characters as they are', () => {
    expect(toArabicDigits('صفحة 293 · ١٢:40')).toBe('صفحة ٢٩٣ · ١٢:٤٠');
    expect(toArabicDigits('')).toBe('');
  });
});
