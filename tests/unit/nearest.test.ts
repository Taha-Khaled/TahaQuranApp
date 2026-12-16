import { haversineKm, nearestPlace } from '../../src/places/nearest';
import type { Country } from '../../src/places/places';

const place = (name: string, lat: number, lon: number) => ({
  name,
  en: name,
  alt: [],
  lat,
  lon,
  tz: 0,
});

const fixture: Country[] = [
  {
    code: 'EG',
    name: 'مصر',
    en: 'Egypt',
    arab: false,
    places: [place('القاهرة', 30.0444, 31.2357), place('الشرقية', 30.5877, 31.502)],
  },
  {
    code: 'SA',
    name: 'السعودية',
    en: 'Saudi Arabia',
    arab: true,
    places: [place('مكة المكرمة', 21.4266, 39.8256), place('جدة', 21.5433, 39.1728)],
  },
];

describe('nearestPlace', () => {
  test('closest capital wins across countries', () => {
    // Zagazig
    expect(nearestPlace(30.58, 31.5, fixture).place.name).toBe('الشرقية');
    // Jeddah airport
    const jeddah = nearestPlace(21.68, 39.15, fixture);
    expect(jeddah.place.name).toBe('جدة');
    expect(jeddah.country.code).toBe('SA');
  });

  test('a far position still returns the closest', () => {
    // London
    expect(nearestPlace(51.5, -0.12, fixture).place.name).toBe('الشرقية');
  });

  test('uses the bundled list by default', () => {
    expect(nearestPlace(30.05, 31.24).place.name).toBe('القاهرة');
  });

  test('haversine is about right', () => {
    // Cairo → Alexandria ≈ 180 km
    expect(haversineKm(30.0444, 31.2357, 31.2001, 29.9187)).toBeGreaterThan(170);
    expect(haversineKm(30.0444, 31.2357, 31.2001, 29.9187)).toBeLessThan(190);
  });
});
