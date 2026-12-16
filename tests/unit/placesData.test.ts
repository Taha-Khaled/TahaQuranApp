/// <reference types="node" />
import fs from 'fs';
import path from 'path';
import type { PlacesFile } from '../../src/places/places';

const FILE = path.join(__dirname, '../../data/places.json');
const data: PlacesFile = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const byCode = (code: string) => data.countries.find(c => c.code === code);

// spec FR-008: governorate → capital.
const EGYPT = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'الغربية',
  'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم',
  'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
  'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء',
];

// spec FR-009 (names approved by the owner).
const PALESTINE = ['القدس', 'حيفا', 'يافا', 'بئر السبع', 'الناصرة', 'الرملة', 'غزة', 'رام الله'];

describe('data/places.json', () => {
  test('is at most 500 KB', () => {
    expect(fs.statSync(FILE).size).toBeLessThanOrEqual(500 * 1024);
  });

  test('credits GeoNames under CC BY 4.0', () => {
    expect(data.source.name).toBe('GeoNames');
    expect(data.source.license).toBe('CC BY 4.0');
  });

  test('has no Israel entry; فلسطين holds the approved divisions', () => {
    expect(byCode('IL')).toBeUndefined();
    const ps = byCode('PS');
    expect(ps?.name).toBe('فلسطين');
    expect(ps?.places.map(p => p.name).sort()).toEqual([...PALESTINE].sort());
  });

  test('Egypt has exactly the 27 governorates of FR-008', () => {
    const eg = byCode('EG');
    expect(eg?.name).toBe('مصر');
    expect(eg?.places.map(p => p.name).sort()).toEqual([...EGYPT].sort());
    for (const p of eg!.places) {
      expect(p.lat).toBeGreaterThan(21);
      expect(p.lat).toBeLessThan(32);
      expect(p.lon).toBeGreaterThan(24);
      expect(p.lon).toBeLessThan(37);
    }
  });

  test('الشرقية uses Zagazig and is found by «الزقازيق»', () => {
    const sharqia = byCode('EG')!.places.find(p => p.name === 'الشرقية')!;
    expect(sharqia.lat).toBeCloseTo(30.58, 1);
    expect(sharqia.lon).toBeCloseTo(31.5, 1);
    expect(sharqia.alt).toContain('الزقازيق');
  });

  test('Saudi Arabia has «جدة»', () => {
    expect(byCode('SA')?.places.some(p => p.name === 'جدة')).toBe(true);
  });

  test('every country has a place with valid coordinates and time zone', () => {
    const codes = new Set<string>();
    for (const c of data.countries) {
      expect(codes.has(c.code)).toBe(false);
      codes.add(c.code);
      expect(c.code).toMatch(/^[A-Z]{2}$/);
      expect(c.name.length).toBeGreaterThan(0);
      expect(c.places.length).toBeGreaterThan(0);
      for (const p of c.places) {
        expect(p.name.length).toBeGreaterThan(0);
        expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
        expect(Math.abs(p.lon)).toBeLessThanOrEqual(180);
        expect(Number.isInteger(p.tz)).toBe(true);
        expect(data.timezones[p.tz]).toBeDefined();
      }
    }
  });

  test('countries are ordered مصر, then the Arab countries, then the rest', () => {
    const [first, ...rest] = data.countries;
    expect(first?.code).toBe('EG');
    const firstNonArab = rest.findIndex(c => !c.arab);
    expect(firstNonArab).toBe(21);
    expect(rest.slice(firstNonArab).every(c => !c.arab)).toBe(true);
  });
});
