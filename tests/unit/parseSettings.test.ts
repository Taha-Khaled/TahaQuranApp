import { DEFAULT_SETTINGS, parseSettings } from '../../src/settings/settings';

describe('parseSettings', () => {
  it('gives defaults on a fresh install', () => {
    expect(parseSettings(undefined)).toEqual({ schemaVersion: 1, appearance: 'auto' });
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
      });
    },
  );

  it('keeps valid fields when another field is invalid', () => {
    const raw = JSON.stringify({ schemaVersion: 'x', appearance: 'dark' });
    expect(parseSettings(raw)).toEqual({ schemaVersion: 1, appearance: 'dark' });
  });

  it('drops unknown fields', () => {
    const raw = JSON.stringify({ schemaVersion: 1, appearance: 'light', city: 'Cairo' });
    expect(parseSettings(raw)).toEqual({ schemaVersion: 1, appearance: 'light' });
  });

  it.each(['auto', 'light', 'dark'] as const)('round-trips appearance %s', appearance => {
    const settings = { schemaVersion: 1 as const, appearance };
    expect(parseSettings(JSON.stringify(settings))).toEqual(settings);
  });
});
