/// <reference types="node" />
import fs from 'fs';
import path from 'path';

// Feature 5: surahs, juz and hizb starts for the index (data-model.md «Mushaf metadata»).
interface MetaSurah {
  n: number;
  name: string;
  type: 'makki' | 'madani';
  ayahs: number;
  start: number;
}
interface Meta {
  surahs: MetaSurah[];
  juz: number[];
  hizb: number[];
  totalAyahs: number;
}

const meta: Meta = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../src/mushaf/data/meta.json'), 'utf8'),
);
const surah = (n: number): MetaSurah => meta.surahs[n - 1]!;
const at = (n: number, ayah: number) => surah(n).start + ayah - 1;
const increasing = (list: number[]) => list.every((v, i) => i === 0 || v > list[i - 1]!);

describe('src/mushaf/data/meta.json', () => {
  test('has 114 surahs in order, each starting where the one before ends', () => {
    expect(meta.surahs).toHaveLength(114);
    let start = 0;
    meta.surahs.forEach((s, i) => {
      expect(s.n).toBe(i + 1);
      expect(s.start).toBe(start);
      start += s.ayahs;
    });
    expect(start).toBe(6236);
    expect(meta.totalAyahs).toBe(6236);
  });

  test('has 30 juz and 60 hizb, strictly increasing, each juz starting with its first hizb', () => {
    expect(meta.juz).toHaveLength(30);
    expect(meta.hizb).toHaveLength(60);
    expect(increasing(meta.juz)).toBe(true);
    expect(increasing(meta.hizb)).toBe(true);
    meta.juz.forEach((g, k) => expect(meta.hizb[2 * k]).toBe(g));
    expect(meta.juz[0]).toBe(0);
  });

  test('spot checks against the Madinah mushaf', () => {
    expect(meta.hizb[1]).toBe(at(2, 75)); // الحزب ٢: البقرة ٧٥
    expect(meta.juz[14]).toBe(at(17, 1)); // الجزء ١٥: الإسراء ١
    expect(meta.juz[29]).toBe(at(78, 1)); // الجزء ٣٠: النبأ ١
    // Owner corrections (data/quran-overrides.json): juz 4 and hizb 7 at «لَن تَنَالُواْ ٱلۡبِرَّ».
    expect(meta.juz[3]).toBe(at(3, 92));
    expect(meta.hizb[6]).toBe(at(3, 92));
  });

  test('has 28 madani and 86 makki surahs', () => {
    expect(meta.surahs.every(s => s.type === 'makki' || s.type === 'madani')).toBe(true);
    expect(meta.surahs.filter(s => s.type === 'madani').map(s => s.n)).toEqual([
      2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 76,
      98, 99, 110,
    ]);
  });

  test('names carry no marks or tatweel', () => {
    for (const s of meta.surahs) {
      expect(s.name).not.toMatch(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u0640\u0671]/);
      expect(s.name.length).toBeGreaterThan(0);
    }
    expect(surah(1).name).toBe('الفاتحة');
    expect(surah(2).name).toBe('البقرة');
    expect(surah(3).name).toBe('آل عمران');
    expect(surah(34).name).toBe('سبأ');
    expect(surah(78).name).toBe('النبأ');
  });
});

// T019: src/mushaf/meta.ts over the same data.
describe('src/mushaf/meta.ts', () => {
  const m = require('../../src/mushaf/meta') as typeof import('../../src/mushaf/meta');

  test('toGlobal and fromGlobal round-trip every ayah', () => {
    for (let g = 0; g < 6236; g++) {
      expect(m.toGlobal(m.fromGlobal(g))).toBe(g);
    }
    expect(m.fromGlobal(0)).toEqual({ surah: 1, ayah: 1 });
    expect(m.fromGlobal(6235)).toEqual({ surah: 114, ayah: 6 });
    expect(m.toGlobal({ surah: 2, ayah: 1 })).toBe(7);
  });

  test('juzOf', () => {
    expect(m.juzOf(0)).toBe(1);
    expect(m.juzOf(m.toGlobal({ surah: 2, ayah: 141 }))).toBe(1);
    expect(m.juzOf(m.toGlobal({ surah: 2, ayah: 142 }))).toBe(2);
    expect(m.juzOf(m.toGlobal({ surah: 3, ayah: 92 }))).toBe(4);
    expect(m.juzOf(m.toGlobal({ surah: 18, ayah: 75 }))).toBe(16);
    expect(m.juzOf(6235)).toBe(30);
  });

  test('labels', () => {
    expect(m.surahName(18)).toBe('سورة الكهف');
    expect(m.typeLabel('makki')).toBe('مكية');
    expect(m.typeLabel('madani')).toBe('مدنية');
    expect(m.placeLabel({ surah: 18, ayah: 74 }, true)).toBe('سورة الكهف · آية ٧٤ · الجزء ١٥');
    expect(m.placeLabel({ surah: 18, ayah: 74 })).toBe('سورة الكهف · آية ٧٤');
  });

  test('isValidRef', () => {
    expect(m.isValidRef({ surah: 1, ayah: 7 })).toBe(true);
    expect(m.isValidRef({ surah: 1, ayah: 8 })).toBe(false);
    expect(m.isValidRef({ surah: 0, ayah: 1 })).toBe(false);
    expect(m.isValidRef({ surah: 1.5, ayah: 1 })).toBe(false);
    expect(m.isValidRef(null)).toBe(false);
  });
});
