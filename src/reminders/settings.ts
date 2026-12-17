/**
 * Adhkar reminder settings (feature 7, data-model.md «AdhkarReminders»). Part of AppSettings, kept
 * on the phone only.
 */

export type ReminderFrequency = 'hourly' | 'every2h' | 'thrice' | 'custom';
/** Minutes after Fajr (morning) or Asr (evening); `null` is «مقفولة». */
export type ReminderDelay = 15 | 30 | 60 | 90 | 120 | null;
export type ReminderType = 'general' | 'tasbih' | 'istighfar' | 'salawat';

export type AdhkarReminders = {
  enabled: boolean;
  frequency: ReminderFrequency;
  /** Whole hours 0–23, unique, sorted, 1–5 items; used with `frequency: 'custom'`. */
  customHours: number[];
  types: Record<ReminderType, boolean>;
  morningDelay: ReminderDelay;
  eveningDelay: ReminderDelay;
  /** Silences the short reminders only, from `from` (included) to `to` (excluded). */
  quiet: { enabled: boolean; from: number; to: number };
};

export const REMINDER_FREQUENCIES: readonly ReminderFrequency[] = [
  'hourly',
  'every2h',
  'thrice',
  'custom',
];
export const REMINDER_DELAYS: readonly Exclude<ReminderDelay, null>[] = [
  15, 30, 60, 90, 120,
];
export const REMINDER_TYPES: readonly ReminderType[] = [
  'general',
  'tasbih',
  'istighfar',
  'salawat',
];
/** «٣ مرات في اليوم»: 10:00, 15:00, 20:00 (docs/spec.md). */
export const THRICE_HOURS: readonly number[] = [10, 15, 20];
export const MAX_CUSTOM_HOURS = 5;

/** The S16 switch labels, in the board's order. */
export const TYPE_LABELS: Record<ReminderType, string> = {
  general: 'أذكار عامة',
  tasbih: 'تسبيح وتحميد',
  istighfar: 'استغفار',
  salawat: 'الصلاة على النبي ﷺ',
};

export const DEFAULT_ADHKAR_REMINDERS: AdhkarReminders = Object.freeze({
  enabled: true,
  frequency: 'thrice',
  customHours: [...THRICE_HOURS],
  types: Object.freeze({
    general: true,
    tasbih: true,
    istighfar: true,
    salawat: false,
  }),
  morningDelay: 30,
  eveningDelay: 30,
  quiet: Object.freeze({ enabled: true, from: 23, to: 6 }),
}) as AdhkarReminders;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHour(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 23
  );
}

function parseDelay(value: unknown, fallback: ReminderDelay): ReminderDelay {
  if (value === null) {
    return null;
  }
  return typeof value === 'number' &&
    (REMINDER_DELAYS as readonly number[]).includes(value)
    ? (value as ReminderDelay)
    : fallback;
}

function parseHours(value: unknown): number[] {
  if (!Array.isArray(value)) {
    return [...DEFAULT_ADHKAR_REMINDERS.customHours];
  }
  const hours = [...new Set(value.filter(isHour))]
    .sort((a, b) => a - b)
    .slice(0, MAX_CUSTOM_HOURS);
  return hours.length > 0 ? hours : [...DEFAULT_ADHKAR_REMINDERS.customHours];
}

function parseTypes(value: unknown): Record<ReminderType, boolean> {
  const obj = isRecord(value) ? value : {};
  const types = { ...DEFAULT_ADHKAR_REMINDERS.types };
  for (const key of REMINDER_TYPES) {
    if (typeof obj[key] === 'boolean') {
      types[key] = obj[key] as boolean;
    }
  }
  return types;
}

function parseQuiet(value: unknown): AdhkarReminders['quiet'] {
  const fallback = { ...DEFAULT_ADHKAR_REMINDERS.quiet };
  if (!isRecord(value)) {
    return fallback;
  }
  if (!isHour(value.from) || !isHour(value.to) || value.from === value.to) {
    return {
      ...fallback,
      enabled:
        typeof value.enabled === 'boolean' ? value.enabled : fallback.enabled,
    };
  }
  return {
    enabled:
      typeof value.enabled === 'boolean' ? value.enabled : fallback.enabled,
    from: value.from,
    to: value.to,
  };
}

/** Never throws: each invalid or missing field takes its default (data-model.md). */
export function parseAdhkarReminders(value: unknown): AdhkarReminders {
  const d = DEFAULT_ADHKAR_REMINDERS;
  if (!isRecord(value)) {
    return {
      ...d,
      customHours: [...d.customHours],
      types: { ...d.types },
      quiet: { ...d.quiet },
    };
  }
  const frequency =
    typeof value.frequency === 'string' &&
    (REMINDER_FREQUENCIES as readonly string[]).includes(value.frequency)
      ? (value.frequency as ReminderFrequency)
      : d.frequency;
  return {
    enabled: typeof value.enabled === 'boolean' ? value.enabled : d.enabled,
    frequency,
    customHours: parseHours(value.customHours),
    types: parseTypes(value.types),
    morningDelay: parseDelay(value.morningDelay, d.morningDelay),
    eveningDelay: parseDelay(value.eveningDelay, d.eveningDelay),
    quiet: parseQuiet(value.quiet),
  };
}

/** True when `hour:minute` is inside the quiet hours `[from, to)`, crossing midnight if needed. */
export function isQuiet(
  quiet: AdhkarReminders['quiet'],
  hour: number,
  minute = 0,
): boolean {
  if (!quiet.enabled) {
    return false;
  }
  const t = hour * 60 + minute;
  const from = quiet.from * 60;
  const to = quiet.to * 60;
  return from < to ? t >= from && t < to : t >= from || t < to;
}
