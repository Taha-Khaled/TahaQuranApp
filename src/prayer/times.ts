import {
  Coordinates,
  HighLatitudeRule,
  PolarCircleResolution,
  PrayerTimes,
} from 'adhan';
import { hijriDate } from './hijri';
import { madhabInfo, methodInfo, type MadhabId, type MethodId } from './methods';

/** contracts/prayer-module.md. A calendar date on the phone; month is 1–12. */
export type LocalDate = { year: number; month: number; day: number };

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type RowKey = PrayerKey | 'sunrise';

/** The five prayers in order (sunrise is a row, not a prayer). */
export const PRAYER_KEYS: readonly PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
/** The six rows of «المواقيت» in order. */
export const ROW_KEYS: readonly RowKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export type DayTimes = {
  date: LocalDate;
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  isFriday: boolean;
};

const RAMADAN = 9;

export type PrayerSettings = { prayerMethod: MethodId; asrMadhab: MadhabId };
export type Coords = { latitude: number; longitude: number };

/**
 * The day's six times for a place (research R1). Each is an instant; screens show it in the
 * phone's clock (FR-005). Pure except that, for Umm al-Qura only, it reads the day's Hijri month
 * (FR-024). Never returns an invalid date: the recommended high-latitude rule covers
 * Fajr and Isha (FR-006), and the nearest day with a sunrise covers polar days and nights.
 */
export function computeDay(coords: Coords, date: LocalDate, settings: PrayerSettings): DayTimes {
  const coordinates = new Coordinates(coords.latitude, coords.longitude);
  const params = methodInfo(settings.prayerMethod).params();
  params.madhab = madhabInfo(settings.asrMadhab).adhan;
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum;
  // The official Umm al-Qura calendar puts Isha 120 min after Maghrib in Ramadan (FR-024).
  if (settings.prayerMethod === 'ummAlQura' && hijriDate(date).month === RAMADAN) {
    params.ishaInterval = 120;
  }
  // adhan reads the year, month and day of this Date in local time.
  const times = new PrayerTimes(
    coordinates,
    new Date(date.year, date.month - 1, date.day),
    params,
  );
  return {
    date,
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
    isFriday: weekday(date) === 5,
  };
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(date: LocalDate): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
}

/** The phone's local date of an instant ("today" follows the phone, FR-005). */
export function localDateOf(now: Date): LocalDate {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

export function addDays(date: LocalDate, days: number): LocalDate {
  const d = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

export function sameDate(a: LocalDate, b: LocalDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

const LABELS: Record<RowKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

/** Dhuhr reads «الجمعة» on Fridays; its time does not change (FR-004). */
export function prayerLabel(key: RowKey, isFriday: boolean): string {
  return key === 'dhuhr' && isFriday ? 'الجمعة' : LABELS[key];
}
