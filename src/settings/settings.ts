import type { Appearance } from '../theme/resolveScheme';

export type { Appearance };

/** data-model.md, AppSettings. Device only; never sent anywhere. */
export type AppSettings = {
  schemaVersion: 1;
  appearance: Appearance;
};

export const DEFAULT_SETTINGS: AppSettings = Object.freeze({
  schemaVersion: 1,
  appearance: 'auto',
});

const APPEARANCES: readonly Appearance[] = ['auto', 'light', 'dark'];

function isAppearance(value: unknown): value is Appearance {
  return typeof value === 'string' && (APPEARANCES as readonly string[]).includes(value);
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
  };
}
