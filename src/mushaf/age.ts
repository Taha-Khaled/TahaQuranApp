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
 * Egyptian counting: «من <one>», «من <two>», «من N <plural>» for 3…10, «من N <singular>» from 11.
 */
function count(n: number, one: string, two: string, plural: string): string {
  if (n === 1) return `من ${one}`;
  if (n === 2) return `من ${two}`;
  return `من ${toArabicDigits(n)} ${n <= 10 ? plural : one}`;
}

/**
 * FR-022: how long ago a bookmark was added. «النهارده», «امبارح», «من يومين», «من N أيام» under a
 * week, «من أسبوع», «من أسبوعين», «من ٣ أسابيع», then months (30 days: «من شهر», «من شهرين», «من ٣
 * شهور» … «من ١٠ شهور», «من ١١ شهر») and from 365 days years («من سنة», «من سنتين», «من ٣ سنين» …
 * «من ١٠ سنين», «من ١١ سنة»). A date in the future (the clock moved back) reads «النهارده».
 */
export function bookmarkAge(addedAt: number, now: number): string {
  const days = calendarDaysBetween(addedAt, now);
  if (days <= 0) return 'النهارده';
  if (days === 1) return 'امبارح';
  if (days < 7) return count(days, 'يوم', 'يومين', 'أيام');
  if (days < 14) return 'من أسبوع';
  if (days < 21) return 'من أسبوعين';
  if (days < 30) return 'من ٣ أسابيع';
  if (days < 365)
    return count(Math.min(11, Math.floor(days / 30)), 'شهر', 'شهرين', 'شهور');
  return count(Math.floor(days / 365), 'سنة', 'سنتين', 'سنين');
}
