import { toArabicDigits } from '../lib/digits';
import type { PreAdhan, PreAdhanMinutes } from '../settings/settings';

/**
 * Adhan copy that is not part of one screen: notifications (spec FR-024a), banners (FR-028,
 * FR-030; S01, S11, S31) and S28's duration words. Approved by the owner (spec Clarifications).
 */

/** «حان الآن موعد صلاة العصر» (Friday: «صلاة الجمعة»). */
export function adhanTitle(name: string): string {
  return `حان الآن موعد صلاة ${name}`;
}

/** «٢:٣٦ م · القاهرة». */
export function adhanBody(time: string, place: string): string {
  return `${time} · ${place}`;
}

export const STOP_ADHAN = 'إيقاف الأذان';
export const MUTE_ADHAN = 'كتم الصوت';

/** S28's own words: «مقفول»، «٥ دقايق»، «١٠ دقايق»، «١٥ دقيقة»، «٢٠ دقيقة»، «٣٠ دقيقة». */
export function minutesLabel(minutes: PreAdhanMinutes): string {
  if (minutes === 0) {
    return 'مقفول';
  }
  return `${toArabicDigits(minutes)} ${minutes <= 10 ? 'دقايق' : 'دقيقة'}`;
}

/** «العصر بعد ١٠ دقايق» (Friday: «الجمعة بعد ١٠ دقايق»). */
export function reminderTitle(name: string, minutes: PreAdhanMinutes): string {
  return `${name} بعد ${minutesLabel(minutes)}`;
}

export const REMINDER_BODY = 'اتوضا وجهّز نفسك للصلاة';

/** Settings row value (FR-031): «١٠ دقايق», «مقفول» or «لكل صلاة». */
export function preAdhanValue(pre: PreAdhan): string {
  return pre.mode === 'each' ? 'لكل صلاة' : minutesLabel(pre.minutes);
}

/**
 * First part of the S04 footer (FR-025): «تنبيه قبل كل أذان بـ ١٠ دقايق». Off: no part. Per prayer:
 * «تنبيه قبل الأذان بمدة لكل صلاة».
 */
export function preAdhanFooter(pre: PreAdhan): string | null {
  if (pre.mode === 'each') {
    return 'تنبيه قبل الأذان بمدة لكل صلاة';
  }
  return pre.minutes === 0
    ? null
    : `تنبيه قبل كل أذان بـ ${minutesLabel(pre.minutes)}`;
}

const STEPS = ['خطوة واحدة', 'خطوتين', '٣ خطوات', '٤ خطوات'];
const STEPS_MISSING = [
  'خطوة واحدة ناقصة',
  'خطوتين ناقصين',
  '٣ خطوات ناقصة',
  '٤ خطوات ناقصة',
];

function stepIndex(missing: number): number {
  return Math.min(Math.max(Math.round(missing), 1), 4) - 1;
}

/** Home banner (S01): bold lead, then the action. */
export const SETUP_BANNER_LEAD = 'الأذان ممكن ميوصلش في وقته.';

export function setupBannerAction(missing: number): string {
  return `كمّل ${STEPS[stepIndex(missing)]} في الإعدادات`;
}

/** «الأذان ممكن ميوصلش في وقته. كمّل خطوتين في الإعدادات». */
export function setupBannerLine(missing: number): string {
  return `${SETUP_BANNER_LEAD} ${setupBannerAction(missing)}`;
}

/** Settings banner (S11). */
export const SETTINGS_BANNER_TITLE = 'الأذان ممكن ميشتغلش';

/** «فيه خطوتين ناقصين في إعدادات الموبايل». */
export function settingsBannerLine(missing: number): string {
  return `فيه ${STEPS_MISSING[stepIndex(missing)]} في إعدادات الموبايل`;
}

export const OPEN_SETTINGS = 'افتح الإعدادات';

/** S31. */
export const NOTIFICATIONS_OFF = {
  title: 'الإشعارات مقفولة',
  line: 'الأذان والأذكار مش هيوصلوك لحد ما تفتح إشعارات طه من إعدادات الموبايل.',
} as const;

/** Exact alarms taken away (spec Clarifications Q3). */
export const EXACT_ALARMS_OFF = {
  title: 'المنبهات الدقيقة مقفولة',
  line: 'الأذان ممكن يتأخر كام دقيقة لحد ما تسمح بيها من إعدادات الموبايل.',
} as const;
