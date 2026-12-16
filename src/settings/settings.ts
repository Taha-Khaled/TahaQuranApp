import {
  DEFAULT_MADHAB,
  DEFAULT_METHOD,
  MADHAB_IDS,
  METHOD_IDS,
  type MadhabId,
  type MethodId,
} from '../prayer/methods';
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
};

export const DEFAULT_SETTINGS: AppSettings = Object.freeze({
  schemaVersion: 1,
  appearance: 'auto',
  prayerMethod: DEFAULT_METHOD,
  asrMadhab: DEFAULT_MADHAB,
});

const APPEARANCES: readonly Appearance[] = ['auto', 'light', 'dark'];

function isAppearance(value: unknown): value is Appearance {
  return typeof value === 'string' && (APPEARANCES as readonly string[]).includes(value);
}

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

/**
 * Reads the stored settings. Never throws: unreadable input gives all defaults, and each known
 * field is checked on its own (an invalid field gets its default). Unknown fields are dropped.
 */
export function parseSettings(raw: string | undefined): AppSettings {
  if (raw === undefined) {
    return { ...DEFAULT_SETTINGS };
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = data as Record<string, unknown>;
  return {
    schemaVersion: 1,
    appearance: isAppearance(obj.appearance) ? obj.appearance : DEFAULT_SETTINGS.appearance,
    prayerMethod: isOneOf(obj.prayerMethod, METHOD_IDS)
      ? obj.prayerMethod
      : DEFAULT_SETTINGS.prayerMethod,
    asrMadhab: isOneOf(obj.asrMadhab, MADHAB_IDS) ? obj.asrMadhab : DEFAULT_SETTINGS.asrMadhab,
  };
}
