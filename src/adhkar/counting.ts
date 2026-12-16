import { toArabicDigits } from '../lib/digits';

/** FR-017: «ذكر واحد», «ذكران», «N أذكار» for 3–10, «N ذكر» from 11. */
export function adhkarCount(n: number): string {
  if (n === 1) return 'ذكر واحد';
  if (n === 2) return 'ذكران';
  const digits = toArabicDigits(n);
  return n <= 10 ? `${digits} أذكار` : `${digits} ذكر`;
}

/** FR-016: «N باب» (the designs use «باب» for every count). */
export function chaptersCount(n: number): string {
  return `${toArabicDigits(n)} باب`;
}

/** The card counter «done / count» (FR-007). */
export function counterText(done: number, count: number): string {
  return `${toArabicDigits(done)} / ${toArabicDigits(count)}`;
}
