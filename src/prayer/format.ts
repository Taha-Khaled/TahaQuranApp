import { toArabicDigits } from '../lib/digits';
import { weekday, type LocalDate } from './times';

/** research R10. All output uses Arabic digits; times are read in the phone's clock (FR-005). */

/** «٥:٠٧ ص» / «٥:٠٧ م», or «٥:٠٧» without the suffix (Home's row, S01). */
export function formatTime(at: Date, withSuffix: boolean): string {
  const hours = at.getHours();
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const text = `${h12}:${String(at.getMinutes()).padStart(2, '0')}`;
  return toArabicDigits(
    withSuffix ? `${text} ${hours < 12 ? 'ص' : 'م'}` : text,
  );
}

/** «١:٢٤:٠٨»: whole seconds left, rounded up so it reads ٠:٠٠:٠٠ only at the prayer time. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return toArabicDigits(
    `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
  );
}

/** ساعة / ساعتين / ٣ ساعات (3–10) / ١١ ساعة (11+), and the same for دقيقة (R10, owner approved). */
function countWord(
  n: number,
  one: string,
  two: string,
  plural: string,
): string {
  if (n === 1) {
    return one;
  }
  if (n === 2) {
    return two;
  }
  return `${toArabicDigits(n)} ${n <= 10 ? plural : one}`;
}

/** «بعد ساعة و٢٤ دقيقة», «بعد ٢٤ دقيقة», «بعد أقل من دقيقة». Minutes are rounded down. */
export function formatTimeLeft(ms: number): string {
  const minutes = Math.floor(Math.max(0, ms) / 60000);
  if (minutes === 0) {
    return 'بعد أقل من دقيقة';
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (h > 0) {
    parts.push(countWord(h, 'ساعة', 'ساعتين', 'ساعات'));
  }
  if (m > 0) {
    parts.push(countWord(m, 'دقيقة', 'دقيقتين', 'دقايق'));
  }
  return `بعد ${parts.join(' و')}`;
}

const WEEKDAYS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];
const MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];
export const HIJRI_MONTHS = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

/** «الأربعاء» (the adhan screen's date line, feature 4). */
export function weekdayName(date: LocalDate): string {
  return WEEKDAYS[weekday(date)] ?? '';
}

/** «الأربعاء ٩ ديسمبر ٢٠٢٦» (own tables, the same on every phone). */
export function formatGregorian(date: LocalDate): string {
  return `${WEEKDAYS[weekday(date)]} ${toArabicDigits(date.day)} ${
    MONTHS[date.month - 1]
  } ${toArabicDigits(date.year)}`;
}

/** «٢٩ جمادى الآخرة ١٤٤٨». */
export function formatHijri(h: LocalDate): string {
  return `${toArabicDigits(h.day)} ${
    HIJRI_MONTHS[h.month - 1]
  } ${toArabicDigits(h.year)}`;
}
