import { toArabicDigits } from '../lib/digits';
import type {
  AdhkarReminders,
  ReminderDelay,
  ReminderFrequency,
} from './settings';

/** S16 (feature 7, spec FR-012–FR-014): the board's strings and the approved ones. */
export const S16_TITLE = 'إعدادات الأذكار';
export const MASTER_LABEL = 'تذكير بالأذكار';
export const FREQUENCY_TITLE = 'التكرار';
export const TYPES_TITLE = 'أنواع الأذكار';
export const MORNING_EVENING_TITLE = 'أذكار الصباح والمساء';
export const MORNING_LABEL = 'أذكار الصباح';
export const EVENING_LABEL = 'أذكار المساء';
export const QUIET_TITLE = 'لا تزعجني';
export const QUIET_LABEL = 'مفيش إشعارات أذكار بالليل';
export const QUIET_FROM = 'من';
export const QUIET_TO = 'لحد';
export const CUSTOM_HOURS_TITLE = 'أوقات معينة';
export const SAVE = 'احفظ';
/** FR-012: replaces the board's older line. */
export const QUIET_FOOTER =
  'الأذان وأذكار الصباح والمساء مش بيتأثروا بوضع لا تزعجني. اللي بيقف هو التذكير بالأذكار طول اليوم بس.';
/** FR-014: under the types when every type is off. */
export const NO_TYPE_LINE = 'اختار نوع واحد على الأقل عشان يوصلك تذكير';
/** The bell on S09/S38 (research R12). */
export const BELL_LABEL = 'إعدادات الأذكار';
/** S11 values (FR-018). */
export const OFF = 'مقفول';

export const FREQUENCY_LABELS: Record<ReminderFrequency, string> = {
  hourly: 'كل ساعة',
  every2h: 'كل ساعتين',
  thrice: '٣ مرات في اليوم',
  custom: 'أوقات معينة',
};

/** The delay after «بعد الفجر» / «بعد العصر» (US3 scenario 4). */
const DELAY_WORDS: Record<Exclude<ReminderDelay, null>, string> = {
  15: 'بربع ساعة',
  30: 'بنص ساعة',
  60: 'بساعة',
  90: 'بساعة ونص',
  120: 'بساعتين',
};
const DELAY_OFF = 'مقفولة';

/** «بعد الفجر بنص ساعة», «بعد العصر بساعتين» or «مقفولة». */
export function delayLabel(
  which: 'morning' | 'evening',
  delay: ReminderDelay,
): string {
  if (delay === null) return DELAY_OFF;
  return `${which === 'morning' ? 'بعد الفجر' : 'بعد العصر'} ${
    DELAY_WORDS[delay]
  }`;
}

/** «١١:٠٠ م», «٦:٠٠ ص», «١٢:٠٠ ص» (midnight), «١٢:٠٠ م» (noon). */
export function formatHour(hour: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${toArabicDigits(h12)}:${toArabicDigits('00')} ${
    hour < 12 ? 'ص' : 'م'
  }`;
}

/** «١١ م», «٦ ص»: the short form of the S11 «لا تزعجني» value. */
function shortHour(hour: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${toArabicDigits(h12)} ${hour < 12 ? 'ص' : 'م'}`;
}

/** «وقت واحد», «وقتين», «N أوقات». */
function timesLabel(n: number): string {
  if (n === 1) return 'وقت واحد';
  if (n === 2) return 'وقتين';
  return `${toArabicDigits(n)} أوقات`;
}

/** S11 «تكرار الأذكار» (FR-018). */
export function frequencyValue(reminders: AdhkarReminders): string {
  if (!reminders.enabled) return OFF;
  if (reminders.frequency === 'custom') {
    return timesLabel(reminders.customHours.length);
  }
  return FREQUENCY_LABELS[reminders.frequency];
}

/** S11 «لا تزعجني» (FR-018): «١١ م - ٦ ص» or «مقفول». */
export function quietValue(reminders: AdhkarReminders): string {
  if (!reminders.quiet.enabled) return OFF;
  return `${shortHour(reminders.quiet.from)} - ${shortHour(
    reminders.quiet.to,
  )}`;
}
