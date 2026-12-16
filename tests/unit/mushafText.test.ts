/// <reference types="node" />
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';

// Feature 5, SC-001: the mushaf text is the Complex's text, exactly (data-model.md «Mushaf text asset»).
const ROOT = path.join(__dirname, '../..');
const ASSET = path.join(ROOT, 'android/app/src/main/assets/mushaf/hafs-v30.json');
const ZIP = path.join(ROOT, '.cache/quran/v30.zip');
const DOCX = 'hafs-3.0/KFGQPC Hafs V30.docx';

// Pinned on purpose: any change to the text fails here until a person rebuilds it with
// scripts/build-quran.js from the checksum-verified package and updates this line.
const TEXT_SHA256 = 'd5ecbb46e25023d9b8af27fe195d983e62ba0ba481873a6c4b52978cd46620fe';

interface Surah {
  title: string;
  basmala: string | null;
  ayahs: string[];
}
interface Asset {
  source: { zip: string; zipSha256: string; docxSha256: string; fontSha256: string };
  textSha256: string;
  names: string[];
  surahs: Surah[];
}

const asset: Asset = JSON.parse(fs.readFileSync(ASSET, 'utf8'));
const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arabic = (n: number) => String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]!);

describe('android/app/src/main/assets/mushaf/hafs-v30.json', () => {
  test('has 114 surahs and 6236 ayahs', () => {
    expect(asset.surahs).toHaveLength(114);
    expect(asset.surahs.reduce((n, s) => n + s.ayahs.length, 0)).toBe(6236);
  });

  test('every ayah ends with a no-break space, U+06DD and its number, 1…N in each surah', () => {
    for (const s of asset.surahs) {
      s.ayahs.forEach((a, i) => {
        expect(a.endsWith(` ۝${arabic(i + 1)}`)).toBe(true);
      });
    }
  });

  test('has a basmala for every surah except Al-Fatiha (1) and At-Tawbah (9)', () => {
    const without = asset.surahs.map((s, i) => (s.basmala === null ? i + 1 : 0)).filter(Boolean);
    expect(without).toEqual([1, 9]);
  });

  test('carries the display names of meta.json (not part of the text)', () => {
    const meta = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'src/mushaf/data/meta.json'), 'utf8'),
    ) as { surahs: { name: string }[] };
    expect(asset.names).toEqual(meta.surahs.map(s => s.name));
  });

  test('every title starts with «سُورَةُ»', () => {
    expect(asset.surahs.every(s => s.title.startsWith('سُورَةُ '))).toBe(true);
  });

  test('textSha256 matches the surahs and the pinned value', () => {
    expect(sha256(JSON.stringify(asset.surahs))).toBe(asset.textSha256);
    expect(asset.textSha256).toBe(TEXT_SHA256);
  });

  test('names the pinned Hafs 3.0 package', () => {
    expect(asset.source.zip).toBe('https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip');
    expect(asset.source.zipSha256).toBe(
      'db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29',
    );
  });

  // Needs the package in .cache/quran (scripts/build-quran.js downloads it) and `unzip`; CI has
  // neither, so there the pinned SHA above is the check (T047 runs this one before merge).
  const full = fs.existsSync(ZIP) ? test : test.skip;
  if (!fs.existsSync(ZIP)) {
    console.log(`mushafText: ${path.relative(ROOT, ZIP)} missing, byte comparison skipped`);
  }
  full(
    'equals the Complex .docx byte for byte',
    () => {
      const { readDocumentXml, parseSurahs } = require('../../scripts/lib/hafs-docx');
      const work = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'taha-')), 'v30.docx');
      const source: Surah[] = parseSurahs(readDocumentXml(ZIP, DOCX, work));
      expect(source).toHaveLength(asset.surahs.length);
      source.forEach((s, i) => {
        const ours = asset.surahs[i]!;
        expect(ours.title).toBe(s.title);
        expect(ours.basmala).toBe(s.basmala);
        expect(ours.ayahs).toEqual(s.ayahs);
      });
    },
    60_000,
  );
});
