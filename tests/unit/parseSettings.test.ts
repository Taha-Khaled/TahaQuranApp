import { DEFAULT_SETTINGS, parseSettings } from '../../src/settings/settings';

const PRAYER_DEFAULTS = { prayerMethod: 'egyptian', asrMadhab: 'jumhur' } as const;

describe('parseSettings', () => {
  it('gives defaults on a fresh install', () => {
    expect(parseSettings(undefined)).toEqual({
      schemaVersion: 1,
      appearance: 'auto',
      ...PRAYER_DEFAULTS,
    });
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  it.each(['not json', '{', 'null', '[]', '["dark"]', '42', '"dark"', 'true'])(
    'gives defaults for unreadable value %s',
    raw => {
      expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS);
    },
  );

  it.each(['night', '', 'DARK', 1, null, true])(
    'resets an invalid appearance (%p) to auto',
    appearance => {
      expect(parseSettings(JSON.stringify({ schemaVersion: 1, appearance }))).toEqual({
        schemaVersion: 1,
        appearance: 'auto',
        ...PRAYER_DEFAULTS,
      });
    },
  );

  it('keeps valid fields when another field is invalid', () => {
    const raw = JSON.stringify({ schemaVersion: 'x', appearance: 'dark', prayerMethod: 'x' });
    expect(parseSettings(raw)).toEqual({ schemaVersion: 1, appearance: 'dark', ...PRAYER_DEFAULTS });
  });

  it('drops unknown fields', () => {
    const raw = JSON.stringify({ schemaVersion: 1, appearance: 'light', city: 'Cairo' });
    expect(parseSettings(raw)).toEqual({
      schemaVersion: 1,
      appearance: 'light',
      ...PRAYER_DEFAULTS,
    });
  });

  it.each(['auto', 'light', 'dark'] as const)('round-trips appearance %s', appearance => {
    const settings = { schemaVersion: 1 as const, appearance, ...PRAYER_DEFAULTS };
    expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
  });

  // Feature 3 (data-model.md AppSettings.prayerMethod, AppSettings.asrMadhab).
  it('gives the prayer defaults to a record saved before feature 3', () => {
    const raw = JSON.stringify({ schemaVersion: 1, appearance: 'dark' });
    expect(parseSettings(raw)).toEqual({ schemaVersion: 1, appearance: 'dark', ...PRAYER_DEFAULTS });
  });

  it.each(['egyptian', 'ummAlQura', 'mwl', 'karachi', 'isna'] as const)(
    'keeps prayer method %s',
    prayerMethod => {
      const raw = JSON.stringify({ schemaVersion: 1, appearance: 'auto', prayerMethod });
      expect(parseSettings(raw).prayerMethod).toBe(prayerMethod);
    },
  );

  it.each(['jumhur', 'hanafi'] as const)('keeps Asr madhab %s', asrMadhab => {
    const raw = JSON.stringify({ schemaVersion: 1, appearance: 'auto', asrMadhab });
    expect(parseSettings(raw).asrMadhab).toBe(asrMadhab);
  });

  it.each(['Egyptian', 'mwl ', '', 3, null, ['isna']])(
    'resets an invalid prayer method (%p) to egyptian, keeping the madhab',
    prayerMethod => {
      const raw = JSON.stringify({ schemaVersion: 1, prayerMethod, asrMadhab: 'hanafi' });
      expect(parseSettings(raw)).toMatchObject({ prayerMethod: 'egyptian', asrMadhab: 'hanafi' });
    },
  );

  it.each(['shafi', 'Hanafi', 0, null])(
    'resets an invalid Asr madhab (%p) to jumhur, keeping the method',
    asrMadhab => {
      const raw = JSON.stringify({ schemaVersion: 1, prayerMethod: 'karachi', asrMadhab });
      expect(parseSettings(raw)).toMatchObject({ prayerMethod: 'karachi', asrMadhab: 'jumhur' });
    },
  );
});
