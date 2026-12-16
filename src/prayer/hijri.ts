import NativeTahaCalendar from './NativeTahaCalendar';
import type { LocalDate } from './times';

/**
 * The Hijri date of a phone date, from Android's own Umm al-Qura calendar, with no adjustment
 * (FR-009, research R3).
 */
export function hijriDate(date: LocalDate): LocalDate {
  const h = NativeTahaCalendar.hijriDate(date.year, date.month, date.day);
  return { year: h.year, month: h.month, day: h.day };
}
