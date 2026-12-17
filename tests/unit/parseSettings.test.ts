import { DEFAULT_SETTINGS, parseSettings } from '../../src/settings/settings';

// Feature 4 fields ride along with the prayer defaults in the whole-object checks below.
const ADHAN_DEFAULTS = {
  adhanBells: {
    fajr: 'sound',
    dhuhr: 'sound',
    asr: 'sound',
    maghrib: 'sound',
    isha: 'sound',
  },
  adhanVoice: 'adhan1',
  adhanGradual: true,
  adhanRespectSilent: true,
  preAdhan: { mode: 'all', minutes: 10 },
  adhkarReminders: {
    enabled: true,
    frequency: 'thrice',
    customHours: [10, 15, 20],
    types: { general: true, tasbih: true, istighfar: true, salawat: false },
    morningDelay: 30,
    eveningDelay: 30,
    quiet: { enabled: true, from: 23, to: 6 },
  },
} as const;
const PRAYER_DEFAULTS = {
  prayerMethod: 'egyptian',
  asrMadhab: 'jumhur',
  ...ADHAN_DEFAULTS,
} as const;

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
      expect(
        parseSettings(JSON.stringify({ schemaVersion: 1, appearance })),
      ).toEqual({
        schemaVersion: 1,
        appearance: 'auto',
        ...PRAYER_DEFAULTS,
      });
    },
  );

  it('keeps valid fields when another field is invalid', () => {
    const raw = JSON.stringify({
      schemaVersion: 'x',
      appearance: 'dark',
      prayerMethod: 'x',
    });
    expect(parseSettings(raw)).toEqual({
      schemaVersion: 1,
      appearance: 'dark',
      ...PRAYER_DEFAULTS,
    });
  });

  it('drops unknown fields', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      appearance: 'light',
      city: 'Cairo',
    });
    expect(parseSettings(raw)).toEqual({
      schemaVersion: 1,
      appearance: 'light',
      ...PRAYER_DEFAULTS,
    });
  });

  it.each(['auto', 'light', 'dark'] as const)(
    'round-trips appearance %s',
    appearance => {
      const settings = {
        schemaVersion: 1 as const,
        appearance,
        ...PRAYER_DEFAULTS,
      };
      expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
    },
  );

  // Feature 3 (data-model.md AppSettings.prayerMethod, AppSettings.asrMadhab).
  it('gives the prayer defaults to a record saved before feature 3', () => {
    const raw = JSON.stringify({ schemaVersion: 1, appearance: 'dark' });
    expect(parseSettings(raw)).toEqual({
      schemaVersion: 1,
      appearance: 'dark',
      ...PRAYER_DEFAULTS,
    });
  });

  it.each(['egyptian', 'ummAlQura', 'mwl', 'karachi', 'isna'] as const)(
    'keeps prayer method %s',
    prayerMethod => {
      const raw = JSON.stringify({
        schemaVersion: 1,
        appearance: 'auto',
        prayerMethod,
      });
      expect(parseSettings(raw).prayerMethod).toBe(prayerMethod);
    },
  );

  it.each(['jumhur', 'hanafi'] as const)('keeps Asr madhab %s', asrMadhab => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      appearance: 'auto',
      asrMadhab,
    });
    expect(parseSettings(raw).asrMadhab).toBe(asrMadhab);
  });

  it.each(['Egyptian', 'mwl ', '', 3, null, ['isna']])(
    'resets an invalid prayer method (%p) to egyptian, keeping the madhab',
    prayerMethod => {
      const raw = JSON.stringify({
        schemaVersion: 1,
        prayerMethod,
        asrMadhab: 'hanafi',
      });
      expect(parseSettings(raw)).toMatchObject({
        prayerMethod: 'egyptian',
        asrMadhab: 'hanafi',
      });
    },
  );

  it.each(['shafi', 'Hanafi', 0, null])(
    'resets an invalid Asr madhab (%p) to jumhur, keeping the method',
    asrMadhab => {
      const raw = JSON.stringify({
        schemaVersion: 1,
        prayerMethod: 'karachi',
        asrMadhab,
      });
      expect(parseSettings(raw)).toMatchObject({
        prayerMethod: 'karachi',
        asrMadhab: 'jumhur',
      });
    },
  );
});

// Feature 4 (data-model.md AppSettings.adhanBells, .adhanVoice, .adhanGradual,
// .adhanRespectSilent, .preAdhan).
describe('parseSettings: adhan fields', () => {
  const parse = (fields: Record<string, unknown>) =>
    parseSettings(
      JSON.stringify({ schemaVersion: 1, appearance: 'auto', ...fields }),
    );

  it('gives the adhan defaults to a record saved before feature 4', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      appearance: 'dark',
      prayerMethod: 'ummAlQura',
      asrMadhab: 'hanafi',
    });
    expect(parseSettings(raw)).toEqual({
      schemaVersion: 1,
      appearance: 'dark',
      prayerMethod: 'ummAlQura',
      asrMadhab: 'hanafi',
      ...ADHAN_DEFAULTS,
    });
  });

  it('keeps silent bells and resets only an invalid bell', () => {
    expect(
      parse({ adhanBells: { fajr: 'silent', dhuhr: 'loud', asr: 'silent' } })
        .adhanBells,
    ).toEqual({
      fajr: 'silent',
      dhuhr: 'sound',
      asr: 'silent',
      maghrib: 'sound',
      isha: 'sound',
    });
    expect(parse({ adhanBells: 'silent' }).adhanBells).toEqual(
      ADHAN_DEFAULTS.adhanBells,
    );
  });

  it.each(['adhan1', 'adhan2', 'adhan3', 'tone'] as const)(
    'keeps voice %s',
    adhanVoice => {
      expect(parse({ adhanVoice }).adhanVoice).toBe(adhanVoice);
    },
  );

  it.each(['fajr', 'adhan4', '', null, 1])(
    'resets an invalid voice (%p)',
    adhanVoice => {
      expect(parse({ adhanVoice }).adhanVoice).toBe('adhan1');
    },
  );

  it('keeps the two switches and resets non-booleans', () => {
    expect(
      parse({ adhanGradual: false, adhanRespectSilent: false }),
    ).toMatchObject({
      adhanGradual: false,
      adhanRespectSilent: false,
    });
    expect(parse({ adhanGradual: 'no', adhanRespectSilent: 0 })).toMatchObject({
      adhanGradual: true,
      adhanRespectSilent: true,
    });
  });

  it.each([0, 5, 10, 15, 20, 30])(
    'keeps one reminder value for all (%p)',
    minutes => {
      expect(parse({ preAdhan: { mode: 'all', minutes } }).preAdhan).toEqual({
        mode: 'all',
        minutes,
      });
    },
  );

  it('keeps per-prayer reminder values', () => {
    const minutes = { fajr: 30, dhuhr: 10, asr: 0, maghrib: 5, isha: 20 };
    expect(parse({ preAdhan: { mode: 'each', minutes } }).preAdhan).toEqual({
      mode: 'each',
      minutes,
    });
  });

  it.each([
    { mode: 'all', minutes: 7 },
    { mode: 'some', minutes: 10 },
    { mode: 'each', minutes: { fajr: 30, dhuhr: 10, asr: 10, maghrib: 10 } },
    { mode: 'each', minutes: 10 },
    'ten',
    null,
  ])('resets an invalid reminder (%p) to 10 minutes for all', preAdhan => {
    expect(parse({ preAdhan }).preAdhan).toEqual({ mode: 'all', minutes: 10 });
  });
});
