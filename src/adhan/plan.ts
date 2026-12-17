import type { SavedLocation } from '../location/location';
import { formatHijri, formatTime, weekdayName } from '../prayer/format';
import { hijriDate } from '../prayer/hijri';
import { nextPrayer } from '../prayer/next';
import {
  PRAYER_KEYS,
  addDays,
  computeDay,
  localDateOf,
  prayerLabel,
  type DayTimes,
  type LocalDate,
  type PrayerKey,
} from '../prayer/times';
import type {
  AppSettings,
  PreAdhan,
  PreAdhanMinutes,
} from '../settings/settings';
import { REMINDER_BODY, adhanBody, adhanTitle, reminderTitle } from './copy';
import { voiceInfo, type VoiceId } from './voices';

/** data-model.md «PlanEntry»; the native side stores and schedules these (research R1, R7). */
export type AdhanScreenData = {
  prayer: PrayerKey;
  /** «العصر» or «الجمعة». */
  name: string;
  /** «٢:٣٦». */
  time: string;
  /** «ص» or «م». */
  suffix: string;
  /** «الأربعاء · ٢٩ جمادى الآخرة ١٤٤٨». */
  dateLine: string;
  place: string;
  /** Length of the recording, for «كتم الصوت» (FR-012). */
  durationMs: number;
};

export type PlanEntry = {
  id: string;
  /** Feature 7 adds `'adhkar'` (specs/007-reminders-settings/data-model.md). */
  kind: 'adhan' | 'reminder' | 'adhkar';
  /** Absent on adhkar entries. */
  prayer?: PrayerKey;
  /** Epoch ms. */
  at: number;
  sound: 'adhan' | 'tone' | 'silent';
  voice: VoiceId;
  gradual: boolean;
  respectSilent: boolean;
  title: string;
  body: string;
  screen?: AdhanScreenData;
  /** Adhkar entries: where a tap opens the app (contracts/navigation.md). */
  open?: string;
  /** Short adhkar reminders: the reminder id 1–31. */
  reminderId?: number;
};

export const PLAN_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/** Minutes before this prayer for the reminder; 0 = none (FR-023). */
export function reminderMinutes(
  pre: PreAdhan,
  prayer: PrayerKey,
): PreAdhanMinutes {
  return pre.mode === 'all' ? pre.minutes : pre.minutes[prayer];
}

function dateId(date: LocalDate): string {
  return `${date.year}${String(date.month).padStart(2, '0')}${String(
    date.day,
  ).padStart(2, '0')}`;
}

function voiceFor(prayer: PrayerKey, settings: AppSettings): VoiceId {
  return prayer === 'fajr' ? 'fajr' : settings.adhanVoice;
}

function adhanEntry(
  day: DayTimes,
  hijriLine: string,
  prayer: PrayerKey,
  location: SavedLocation,
  settings: AppSettings,
  sound: PlanEntry['sound'],
  id: string,
  at: Date,
): PlanEntry {
  const name = prayerLabel(prayer, day.isFriday);
  const voice = voiceFor(prayer, settings);
  return {
    id,
    kind: 'adhan',
    prayer,
    at: at.getTime(),
    sound,
    voice,
    gradual: settings.adhanGradual,
    respectSilent: settings.adhanRespectSilent,
    title: adhanTitle(name),
    body: adhanBody(formatTime(day[prayer], true), location.placeName),
    screen: {
      prayer,
      name,
      time: formatTime(day[prayer], false),
      suffix: day[prayer].getHours() < 12 ? 'ص' : 'م',
      dateLine: `${weekdayName(day.date)} · ${hijriLine}`,
      place: location.placeName,
      durationMs: voiceInfo(voice).durationMs,
    },
  };
}

function soundFor(
  prayer: PrayerKey,
  settings: AppSettings,
): PlanEntry['sound'] {
  if (settings.adhanBells[prayer] === 'silent') {
    return 'silent';
  }
  return voiceFor(prayer, settings) === 'tone' ? 'tone' : 'adhan';
}

/**
 * Every adhan and reminder after `now` and within the next 7 days, sorted by time (FR-001,
 * FR-004, FR-023). Times come only from `computeDay`, so they equal «المواقيت».
 */
export function buildPlan(
  now: Date,
  location: SavedLocation,
  settings: AppSettings,
): PlanEntry[] {
  const nowMs = now.getTime();
  const endMs = nowMs + PLAN_DAYS * DAY_MS;
  const today = localDateOf(now);
  const entries: PlanEntry[] = [];
  // One extra day so the window is always a full 7 days after tonight's Isha.
  for (let i = 0; i <= PLAN_DAYS; i++) {
    const date = addDays(today, i);
    const day = computeDay(location, date, settings);
    const hijriLine = formatHijri(hijriDate(date));
    for (const prayer of PRAYER_KEYS) {
      const at = day[prayer].getTime();
      const base = `${dateId(date)}-${prayer}`;
      if (at > nowMs && at <= endMs) {
        entries.push(
          adhanEntry(
            day,
            hijriLine,
            prayer,
            location,
            settings,
            soundFor(prayer, settings),
            `${base}-adhan`,
            day[prayer],
          ),
        );
      }
      const minutes = reminderMinutes(settings.preAdhan, prayer);
      const reminderAt = at - minutes * MINUTE_MS;
      if (minutes > 0 && reminderAt > nowMs && reminderAt <= endMs) {
        entries.push({
          id: `${base}-reminder`,
          kind: 'reminder',
          prayer,
          at: reminderAt,
          sound: 'tone',
          voice: voiceFor(prayer, settings),
          gradual: settings.adhanGradual,
          respectSilent: settings.adhanRespectSilent,
          title: reminderTitle(prayerLabel(prayer, day.isFriday), minutes),
          body: REMINDER_BODY,
        });
      }
    }
  }
  return entries.sort((a, b) => a.at - b.at);
}

/**
 * «جرّب الأذان دلوقتي» (FR-029, research R12): the next prayer's adhan, now, with its voice.
 * The bell is ignored so the user hears the sound.
 */
export function buildTestEntry(
  now: Date,
  location: SavedLocation,
  settings: AppSettings,
): PlanEntry {
  const todayDate = localDateOf(now);
  const today = computeDay(location, todayDate, settings);
  const tomorrow = computeDay(location, addDays(todayDate, 1), settings);
  const next = nextPrayer(now, today, tomorrow);
  const day = next.isTomorrow ? tomorrow : today;
  const sound = voiceFor(next.key, settings) === 'tone' ? 'tone' : 'adhan';
  return adhanEntry(
    day,
    formatHijri(hijriDate(day.date)),
    next.key,
    location,
    settings,
    sound,
    `test-${next.key}`,
    now,
  );
}
