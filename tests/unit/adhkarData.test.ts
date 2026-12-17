import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

// T008 (SC-001, FR-001–FR-003; constitution II): the app's adhkar file matches its sources exactly.
const ROOT = path.join(__dirname, '..', '..');
const readJson = (rel: string) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

/** Pinned: any change to the bundled Hisn data must be deliberate (rerun the build, update this). */
const HISN_SHA256 =
  'cc2dc7df91e021fc14ee9b9cd6c0d2045b1d41adc803295a26f8d8c7e0b5304e';

type SourceDhikr = {
  number: number;
  chapter: number;
  text: string;
  count: number;
  reference: string;
};
type Phrase = { text: string; from?: number; target?: number };
type AppFile = {
  sourceSha256: string;
  adhkar: {
    number: number;
    chapter: number;
    text: string;
    count: number;
    reference: string;
  }[];
  chapters: { number: number; name: string; adhkar: number[] }[];
  groups: { name: string; chapters: number[] }[];
  chips: { label: string; chapter: number }[];
  lists: {
    morning: number[];
    evening: number[];
    afterPrayer: number[];
    sleep: number[];
  };
  general: {
    id: number;
    text: string;
    hisnNumber: number;
    count: number;
    type: string;
  }[];
  prayerOnly: Record<string, { prayers: string[]; label: string }>;
  sebha: {
    free: Phrase[];
    sequences: Record<string, { title: string; line: string; steps: Phrase[] }>;
  };
};

const source = readJson('data/hisn_almuslim.json') as {
  chapters: { number: number; name: string; adhkar: number }[];
  adhkar: SourceDhikr[];
};
const reminders = readJson('data/azkar_notifications.json') as {
  items: { id: number; text: string; hisn_number: number; type: string }[];
};
const app = readJson('src/adhkar/data/adhkar.json') as AppFile;
const range = (a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => a + i);

describe('adhkar.json against its sources', () => {
  test('the source is the pinned one (LF-normalized SHA-256)', () => {
    const raw = fs.readFileSync(
      path.join(ROOT, 'data/hisn_almuslim.json'),
      'utf8',
    );
    const sha = crypto
      .createHash('sha256')
      .update(raw.replace(/\r\n/g, '\n'))
      .digest('hex');
    expect(sha).toBe(HISN_SHA256);
    expect(app.sourceSha256).toBe(HISN_SHA256);
  });

  test('every dhikr: text, count and reference identical to the source', () => {
    expect(app.adhkar).toHaveLength(267);
    app.adhkar.forEach((a, i) => {
      const s = source.adhkar[i]!;
      expect(a.number).toBe(i + 1);
      expect(a.chapter).toBe(s.chapter);
      expect(a.text).toBe(s.text);
      expect(a.count).toBe(s.count);
      expect(a.reference).toBe(s.reference);
    });
  });

  test('no undiacritized copy is shipped', () => {
    const raw = fs.readFileSync(
      path.join(ROOT, 'src/adhkar/data/adhkar.json'),
      'utf8',
    );
    expect(raw).not.toContain('no_diacritics');
    const plain = new Set(
      (
        readJson('data/hisn_almuslim.json').adhkar as {
          text_no_diacritics: string;
        }[]
      ).map(a => a.text_no_diacritics),
    );
    for (const a of app.adhkar) expect(plain.has(a.text)).toBe(false);
  });

  test('chapters: 132 with their names and adhkar', () => {
    expect(app.chapters).toHaveLength(132);
    app.chapters.forEach((c, i) => {
      const s = source.chapters[i]!;
      expect(c.number).toBe(i + 1);
      expect(c.name).toBe(s.name);
      expect(c.adhkar).toHaveLength(s.adhkar);
      for (const n of c.adhkar)
        expect(app.adhkar[n - 1]!.chapter).toBe(c.number);
    });
  });

  test('lists: 23, 21, 8, 13 with the exact members', () => {
    const ch27 = range(75, 98);
    expect(app.lists.morning).toEqual(ch27.filter(n => n !== 97));
    expect(app.lists.evening).toEqual(
      ch27.filter(n => ![93, 94, 95].includes(n)),
    );
    expect(app.lists.afterPrayer).toEqual(range(66, 73));
    expect(app.lists.sleep).toEqual(range(99, 111));
    expect(
      [
        app.lists.morning,
        app.lists.evening,
        app.lists.afterPrayer,
        app.lists.sleep,
      ].map(l => l.length),
    ).toEqual([23, 21, 8, 13]);
  });

  test('«عامة»: the 31 reminder items, text identical, count from Hisn', () => {
    expect(app.general).toHaveLength(31);
    app.general.forEach((g, i) => {
      const r = reminders.items[i]!;
      expect(g.id).toBe(r.id);
      expect(g.text).toBe(r.text);
      expect(g.hisnNumber).toBe(r.hisn_number);
      expect(g.count).toBe(source.adhkar[r.hisn_number - 1]!.count);
      expect(g.type).toBe(
        (
          {
            عامة: 'general',
            'تسبيح وتحميد': 'tasbih',
            استغفار: 'istighfar',
            'الصلاة على النبي': 'salawat',
          } as Record<string, string>
        )[r.type],
      );
    });
    expect(app.general[0]!.count).toBe(100); // 91 «سُبْحَانَ اللَّهِ وَبِحَمْدِهِ»
  });

  test('groups: 16 in the design order, counts from the placement, every chapter once', () => {
    expect(app.groups.map(g => g.chapters.length)).toEqual([
      11, 4, 13, 5, 9, 7, 7, 7, 7, 9, 9, 11, 11, 7, 10, 5,
    ]);
    const all = app.groups.flatMap(g => g.chapters).sort((a, b) => a - b);
    expect(all).toEqual(range(1, 132));
    expect(app.groups[6]).toEqual({
      name: 'الأولاد والمرض',
      chapters: range(47, 53),
    });
    expect(app.chips.map(c => c.chapter)).toEqual([27, 28, 25, 26, 35, 96]);
  });

  test('prayer-only adhkar 72 and 73', () => {
    expect(app.prayerOnly['72']).toEqual({
      prayers: ['fajr', 'maghrib'],
      label: 'بعد الفجر والمغرب',
    });
    expect(app.prayerOnly['73']).toEqual({
      prayers: ['fajr'],
      label: 'بعد الفجر',
    });
  });

  test('sebha phrases are exact substrings of their dhikr; sequence targets', () => {
    expect(app.sebha.free).toHaveLength(4);
    for (const p of app.sebha.free)
      expect(source.adhkar[p.from! - 1]!.text).toContain(p.text);
    for (const [n, seq] of Object.entries(app.sebha.sequences)) {
      for (const s of seq.steps)
        expect(source.adhkar[Number(n) - 1]!.text).toContain(s.text);
    }
    expect(app.sebha.sequences['69']!.steps.map(s => s.target)).toEqual([
      33, 33, 33, 1,
    ]);
    expect(app.sebha.sequences['106']!.steps.map(s => s.target)).toEqual([
      33, 33, 34,
    ]);
  });
});
