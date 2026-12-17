import {
  DEFAULT_MADHAB,
  DEFAULT_METHOD,
  MADHAB_IDS,
  METHOD_IDS,
  type MadhabId,
  type MethodId,
} from '../prayer/methods';
import { PRAYER_KEYS, type PrayerKey } from '../prayer/times';
import {
  DEFAULT_ADHKAR_REMINDERS,
  parseAdhkarReminders,
  type AdhkarReminders,
} from '../reminders/settings';
import type { Appearance } from '../theme/resolveScheme';

export type { Appearance };

/**
 * data-model.md, AppSettings. Device only; never sent anywhere. Feature 3 added the prayer fields;
 * they have defaults, so `schemaVersion` stays 1.
 */
export type AppSettings = {
  schemaVersion: 1;
  appearance: Appearance;
  prayerMethod: MethodId;
  asrMadhab: MadhabId;
  /** Feature 4 (data-model.md): a prayer's bell on S04, adhan sound or silent notification. */
  adhanBells: Record<PrayerKey, AdhanBell>;
  /** Voice for Dhuhr to Isha; Fajr always uses the Fajr recording. */
  adhanVoice: AdhanVoice;
  adhanGradual: boolean;
  adhanRespectSilent: boolean;
  preAdhan: PreAdhan;
  /** Feature 7 (specs/007-reminders-settings/data-model.md «AdhkarReminders»). */
  adhkarReminders: AdhkarReminders;
};

export type AdhanBell = 'sound' | 'silent';
export type AdhanVoice = 'adhan1' | 'adhan2' | 'adhan3' | 'tone';
/** 0 is «مقفول» (S28). */
export type PreAdhanMinutes = 0 | 5 | 10 | 15 | 20 | 30;
export type PreAdhan =
  | { mode: 'all'; minutes: PreAdhanMinutes }
  | { mode: 'each'; minutes: Record<PrayerKey, PreAdhanMinutes> };

export const ADHAN_VOICES: readonly AdhanVoice[] = [
  'adhan1',
  'adhan2',
  'adhan3',
  'tone',
];
export const PRE_ADHAN_MINUTES: readonly PreAdhanMinutes[] = [
  0, 5, 10, 15, 20, 30,
];

const ALL_SOUND: Record<PrayerKey, AdhanBell> = Object.freeze({
  fajr: 'sound',
  dhuhr: 'sound',
  asr: 'sound',
  maghrib: 'sound',
  isha: 'sound',
});

export const DEFAULT_SETTINGS: AppSettings = Object.freeze({
  schemaVersion: 1,
  appearance: 'auto',
  prayerMethod: DEFAULT_METHOD,
  asrMadhab: DEFAULT_MADHAB,
  adhanBells: ALL_SOUND,
  adhanVoice: 'adhan1',
  adhanGradual: true,
  adhanRespectSilent: true,
  preAdhan: Object.freeze({ mode: 'all', minutes: 10 }),
  adhkarReminders: DEFAULT_ADHKAR_REMINDERS,
});

const APPEARANCES: readonly Appearance[] = ['auto', 'light', 'dark'];

function isAppearance(value: unknown): value is Appearance {
  return (
    typeof value === 'string' &&
    (APPEARANCES as readonly string[]).includes(value)
  );
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return (
    typeof value === 'string' && (allowed as readonly string[]).includes(value)
  );
}

function parseBells(value: unknown): Record<PrayerKey, AdhanBell> {
  const obj =
    typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  const bells = { ...ALL_SOUND };
  for (const key of PRAYER_KEYS) {
    if (obj[key] === 'silent') {
      bells[key] = 'silent';
    }
  }
  return bells;
}

function isMinutes(value: unknown): value is PreAdhanMinutes {
  return (
    typeof value === 'number' &&
    (PRE_ADHAN_MINUTES as readonly number[]).includes(value)
  );
}

/** An invalid shape gives the default (10 minutes before every prayer). */
function parsePreAdhan(value: unknown): PreAdhan {
  const fallback: PreAdhan = { mode: 'all', minutes: 10 };
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return fallback;
  }
  const obj = value as Record<string, unknown>;
  if (obj.mode === 'all') {
    return isMinutes(obj.minutes)
      ? { mode: 'all', minutes: obj.minutes }
      : fallback;
  }
  if (
    obj.mode === 'each' &&
    typeof obj.minutes === 'object' &&
    obj.minutes !== null
  ) {
    const each = obj.minutes as Record<string, unknown>;
    if (PRAYER_KEYS.every(key => isMinutes(each[key]))) {
      const minutes = {} as Record<PrayerKey, PreAdhanMinutes>;
      PRAYER_KEYS.forEach(key => {
        minutes[key] = each[key] as PreAdhanMinutes;
      });
      return { mode: 'each', minutes };
    }
  }
  return fallback;
}

/** Defaults with their own (unfrozen) reminder settings, so updates never touch the frozen default. */
function withFreshReminders(): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    adhkarReminders: parseAdhkarReminders(undefined),
  };
}

/**
 * Reads the stored settings. Never throws: unreadable input gives all defaults, and each known
 * field is checked on its own (an invalid field gets its default). Unknown fields are dropped.
 */
export function parseSettings(raw: string | undefined): AppSettings {
  if (raw === undefined) {
    return withFreshReminders();
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return withFreshReminders();
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return withFreshReminders();
  }
  const obj = data as Record<string, unknown>;
  return {
    schemaVersion: 1,
    appearance: isAppearance(obj.appearance)
      ? obj.appearance
      : DEFAULT_SETTINGS.appearance,
    prayerMethod: isOneOf(obj.prayerMethod, METHOD_IDS)
      ? obj.prayerMethod
      : DEFAULT_SETTINGS.prayerMethod,
    asrMadhab: isOneOf(obj.asrMadhab, MADHAB_IDS)
      ? obj.asrMadhab
      : DEFAULT_SETTINGS.asrMadhab,
    adhanBells: parseBells(obj.adhanBells),
    adhanVoice: isOneOf(obj.adhanVoice, ADHAN_VOICES)
      ? obj.adhanVoice
      : DEFAULT_SETTINGS.adhanVoice,
    adhanGradual:
      typeof obj.adhanGradual === 'boolean'
        ? obj.adhanGradual
        : DEFAULT_SETTINGS.adhanGradual,
    adhanRespectSilent:
      typeof obj.adhanRespectSilent === 'boolean'
        ? obj.adhanRespectSilent
        : DEFAULT_SETTINGS.adhanRespectSilent,
    preAdhan: parsePreAdhan(obj.preAdhan),
    adhkarReminders: parseAdhkarReminders(obj.adhkarReminders),
  };
}
