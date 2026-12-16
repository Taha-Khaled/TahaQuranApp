import { toArabicDigits } from '../lib/digits';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole calendar days between two instants, by the phone's own date (not 24-hour blocks). */
export function calendarDaysBetween(from: number, to: number): number {
  const a = new Date(from);
  const b = new Date(to);
  const dayA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const dayB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((dayB - dayA) / DAY_MS);
}

/**
 * FR-022: how long ago a bookmark was added. «النهارده», «امبارح», «من N أيام» under a week,
 * «من أسبوع», «من أسبوعين», «من ٣ أسابيع», then «من شهر» and «من N شهور» (a month = 30 days).
 * A date in the future (the clock moved back) reads «النهارده».
 */
export function bookmarkAge(addedAt: number, now: number): string {
  const days = calendarDaysBetween(addedAt, now);
  if (days <= 0) return 'النهارده';
  if (days === 1) return 'امبارح';
  if (days < 7) return `من ${toArabicDigits(days)} أيام`;
  if (days < 14) return 'من أسبوع';
  if (days < 21) return 'من أسبوعين';
  if (days < 30) return 'من ٣ أسابيع';
  const months = Math.floor(days / 30);
  if (months === 1) return 'من شهر';
  return `من ${toArabicDigits(months)} شهور`;
}
