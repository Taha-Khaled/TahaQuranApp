import { parseLocation, type SavedLocation } from '../../src/location/location';

const valid: SavedLocation = {
  schemaVersion: 1,
  latitude: 30.5877,
  longitude: 31.502,
  placeName: 'الشرقية',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
  savedAt: '2026-12-15T10:00:00.000Z',
};

const withField = (field: string, value: unknown) => JSON.stringify({ ...valid, [field]: value });

describe('parseLocation', () => {
  it('gives null when nothing is saved or the value is unreadable', () => {
    expect(parseLocation(undefined)).toBeNull();
    for (const raw of ['', 'not json', 'null', '[]', '42', '"x"']) {
      expect(parseLocation(raw)).toBeNull();
    }
  });

  it('round-trips a valid location, for both sources', () => {
    expect(parseLocation(JSON.stringify(valid))).toEqual(valid);
    const gps = { ...valid, source: 'gps' as const, latitude: -33.9, longitude: 151.2 };
    expect(parseLocation(JSON.stringify(gps))).toEqual(gps);
  });

  it.each([
    ['schemaVersion', 2],
    ['latitude', 91],
    ['latitude', -91],
    ['latitude', '30'],
    ['latitude', Number.NaN],
    ['longitude', 181],
    ['longitude', -181],
    ['placeName', ''],
    ['placeName', '   '],
    ['countryCode', 'egy'],
    ['countryCode', 'eg'],
    ['countryCode', ''],
    ['countryName', ''],
    ['source', 'manual'],
    ['savedAt', 'yesterday'],
  ])('gives null when %s is %p', (field, value) => {
    expect(parseLocation(withField(field, value))).toBeNull();
  });

  it('gives null when a field is missing', () => {
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.placeName;
    expect(parseLocation(JSON.stringify(rest))).toBeNull();
  });

  it('drops unknown fields', () => {
    expect(parseLocation(withField('extra', 1))).toEqual(valid);
  });
});
