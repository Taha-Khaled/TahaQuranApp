#!/usr/bin/env node
/**
 * Builds data/places.json and data/places-report.md from GeoNames (CC BY 4.0).
 * Spec 002 FR-008, FR-009; research R3; contracts/places-data.md.
 *
 *   node scripts/build-places.js            uses files already in .cache/geonames/ if present
 *   node scripts/build-places.js --refresh  downloads them again
 *
 * Needs `unzip` on the PATH (Git Bash and Ubuntu have it). Downloads ~220 MB the first time.
 * The output is committed; CI never runs this.
 */
/* eslint-env node */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CACHE = path.join(ROOT, '.cache', 'geonames');
const BASE = 'https://download.geonames.org/export/dump/';
const DOWNLOADS = ['countryInfo.txt', 'admin1CodesASCII.txt', 'cities500.zip', 'alternateNamesV2.zip'];
const OUT_JSON = path.join(ROOT, 'data', 'places.json');
const OUT_REPORT = path.join(ROOT, 'data', 'places-report.md');
const MAX_BYTES = 500 * 1024;

const overrides = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'data', 'places-overrides.json'), 'utf8'),
);

function fail(message) {
  console.error(`build-places: ${message}`);
  process.exit(1);
}

const hasArabic = text => /[\u0600-\u06FF]/.test(text);

// Generic words some GeoNames Arabic names start with; dropped so names read like Egypt's
// («الشرقية», not «محافظة الشرقية»). Place names only, never sacred text.
const GENERIC_PREFIX = /^(محافظة|ولاية|شعبية|منطقة|إمارة|امارة|بلدية|إقليم|اقليم|جهة|مقاطعة)\s+/;
const BIDI_MARKS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const ARABIC_MARKS = /[\u064B-\u065F\u0670\u0640]/g;

/** NFKC, no bidi marks, no diacritics or tatweel, single spaces, no generic first word. */
function cleanArabicName(text) {
  const cleaned = text
    .normalize('NFKC')
    .replace(BIDI_MARKS, '')
    .replace(ARABIC_MARKS, '')
    // Alef wasla, Persian yeh and keheh → the Arabic letters.
    .replace(/\u0671/g, '\u0627')
    .replace(/\u06CC/g, '\u064A')
    .replace(/\u06A9/g, '\u0643')
    .replace(/\s+/g, ' ')
    .trim();
  const withoutPrefix = cleaned.replace(GENERIC_PREFIX, '');
  return withoutPrefix.length > 0 ? withoutPrefix : cleaned;
}

const cleanEnglishName = text => text.replace(BIDI_MARKS, '').trim();
const round4 = n => Math.round(n * 1e4) / 1e4;

// ---------------------------------------------------------------- download

async function download(file) {
  const target = path.join(CACHE, file);
  const response = await fetch(BASE + file);
  if (!response.ok) {
    fail(`download of ${file} failed: HTTP ${response.status}`);
  }
  fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

async function ensureFiles(refresh) {
  fs.mkdirSync(CACHE, { recursive: true });
  for (const file of DOWNLOADS) {
    if (refresh || !fs.existsSync(path.join(CACHE, file))) {
      console.log(`downloading ${file}…`);
      await download(file);
    }
  }
  for (const [zip, inner] of [
    ['cities500.zip', 'cities500.txt'],
    ['alternateNamesV2.zip', 'alternateNamesV2.txt'],
  ]) {
    const zipPath = path.join(CACHE, zip);
    const innerPath = path.join(CACHE, inner);
    if (refresh || !fs.existsSync(innerPath)) {
      console.log(`unzipping ${zip}…`);
      execFileSync('unzip', ['-oq', zipPath, inner, '-d', CACHE], { stdio: 'inherit' });
    }
  }
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(CACHE, file))).digest('hex');
}

// ---------------------------------------------------------------- parse

function readTsv(file) {
  return fs
    .readFileSync(path.join(CACHE, file), 'utf8')
    .split('\n')
    .filter(line => line.length > 0 && !line.startsWith('#'))
    .map(line => line.split('\t'));
}

function readCountries() {
  return readTsv('countryInfo.txt').map(c => ({
    code: c[0],
    en: c[4],
    capital: c[5],
    geonameId: Number(c[16]),
  }));
}

function readAdmin1() {
  return readTsv('admin1CodesASCII.txt').map(a => ({
    code: a[0], // e.g. EG.14
    en: a[1],
    geonameId: Number(a[3]),
  }));
}

function readCities() {
  return readTsv('cities500.txt').map(c => ({
    id: Number(c[0]),
    en: c[1],
    lat: Number(c[4]),
    lon: Number(c[5]),
    fcode: c[7],
    country: c[8],
    admin1: `${c[8]}.${c[10]}`,
    population: Number(c[14]) || 0,
    tz: c[17],
  }));
}

/** Arabic names for the given GeoNames ids, streaming the 800 MB file once. */
async function readArabicNames(ids) {
  const found = new Map(); // id → [{ name, preferred, short }]
  const rl = readline.createInterface({
    input: fs.createReadStream(path.join(CACHE, 'alternateNamesV2.txt'), { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });
  for await (const line of rl) {
    // alternateNameId, geonameid, isolanguage, name, isPreferred, isShort, isColloquial, isHistoric
    const tab1 = line.indexOf('\t');
    const tab2 = line.indexOf('\t', tab1 + 1);
    const tab3 = line.indexOf('\t', tab2 + 1);
    if (line.slice(tab2 + 1, tab3) !== 'ar') {
      continue;
    }
    const id = Number(line.slice(tab1 + 1, tab2));
    if (!ids.has(id)) {
      continue;
    }
    const f = line.split('\t');
    if (f[6] === '1' || f[7] === '1' || !hasArabic(f[3])) {
      continue; // colloquial, historic, or not Arabic script
    }
    const list = found.get(id) ?? [];
    list.push({ name: cleanArabicName(f[3]), preferred: f[4] === '1', short: f[5] === '1' });
    found.set(id, list);
  }
  return found;
}

/** Places: preferred name first, then short, then the first. Countries: short first. */
function pickArabic(candidates, { preferShort }) {
  if (!candidates || candidates.length === 0) {
    return null;
  }
  const rank = c =>
    preferShort ? (c.short ? 0 : c.preferred ? 1 : 2) : c.preferred ? 0 : c.short ? 1 : 2;
  return [...candidates].sort((a, b) => rank(a) - rank(b))[0].name;
}

// ---------------------------------------------------------------- build

async function main() {
  const refresh = process.argv.includes('--refresh');
  await ensureFiles(refresh);
  const downloaded = new Date(fs.statSync(path.join(CACHE, 'cities500.zip')).mtime)
    .toISOString()
    .slice(0, 10);
  const hashes = Object.fromEntries(DOWNLOADS.map(f => [f, sha256(f)]));

  const countries = readCountries();
  const admin1 = readAdmin1();
  const cities = readCities();
  const cityById = new Map(cities.map(c => [c.id, c]));

  // Capital of each first-level division: PPLC, then PPLA, then the most populated city.
  const capitalByAdmin1 = new Map();
  const rankCity = c => (c.fcode === 'PPLC' ? 0 : c.fcode === 'PPLA' ? 1 : 2);
  for (const city of cities) {
    const best = capitalByAdmin1.get(city.admin1);
    if (
      !best ||
      rankCity(city) < rankCity(best) ||
      (rankCity(city) === rankCity(best) && city.population > best.population)
    ) {
      capitalByAdmin1.set(city.admin1, city);
    }
  }
  const nationalCapital = new Map();
  for (const city of cities) {
    if (city.fcode === 'PPLC') {
      const best = nationalCapital.get(city.country);
      if (!best || city.population > best.population) {
        nationalCapital.set(city.country, city);
      }
    }
  }

  // Ids whose Arabic names we need.
  const needed = new Set();
  countries.forEach(c => needed.add(c.geonameId));
  admin1.forEach(a => needed.add(a.geonameId));
  nationalCapital.forEach(c => needed.add(c.id));
  console.log('reading Arabic names…');
  const arabic = await readArabicNames(needed);

  const timezones = [];
  const tzIndex = tz => {
    let i = timezones.indexOf(tz);
    if (i === -1) {
      i = timezones.push(tz) - 1;
    }
    return i;
  };
  const place = (name, en, alt, city) => ({
    name,
    en: cleanEnglishName(en),
    alt,
    lat: round4(city.lat),
    lon: round4(city.lon),
    tz: tzIndex(city.tz),
  });

  const report = { leftOutDivisions: [], leftOutCountries: [], englishOnly: new Map() };
  const admin1ByCountry = new Map();
  for (const a of admin1) {
    const cc = a.code.split('.')[0];
    if (!admin1ByCountry.has(cc)) {
      admin1ByCountry.set(cc, []);
    }
    admin1ByCountry.get(cc).push(a);
  }

  // Egypt: the 27 governorates from the overrides, capitals checked against GeoNames.
  function buildEgypt() {
    const divisions = admin1ByCountry.get('EG') ?? [];
    const codes = Object.keys(overrides.egypt);
    if (codes.length !== 27) {
      fail(`overrides.egypt has ${codes.length} governorates, expected 27`);
    }
    for (const d of divisions) {
      if (!overrides.egypt[d.code]) {
        fail(`Egyptian division ${d.code} (${d.en}) is not in overrides.egypt`);
      }
    }
    return codes.map(code => {
      const g = overrides.egypt[code];
      const city = cityById.get(g.capital.id);
      if (!city) {
        fail(`capital ${g.capital.en} (${g.capital.id}) of ${code} not found in cities500`);
      }
      const geoCapital = capitalByAdmin1.get(code);
      if (!geoCapital || geoCapital.id !== g.capital.id) {
        fail(`${code}: GeoNames capital is ${geoCapital?.en} (${geoCapital?.id}), overrides say ${g.capital.en}`);
      }
      const alt = g.capital.name === g.name ? [] : [g.capital.name, g.capital.en];
      return { ...place(g.name, g.en, alt, city), _code: code, _capital: g.capital.name };
    });
  }

  // فلسطين: IL and PS divisions, named in Arabic after their main city (spec FR-009).
  function buildPalestine() {
    const map = overrides.palestine;
    const divisions = [...(admin1ByCountry.get('IL') ?? []), ...(admin1ByCountry.get('PS') ?? [])];
    const byName = new Map();
    for (const d of divisions) {
      const entry = map[d.code];
      if (!entry) {
        fail(`division ${d.code} (${d.en}) is not in overrides.palestine; add it before building`);
      }
      const city = cityById.get(entry.city);
      if (!city) {
        fail(`city ${entry.city} for ${d.code} not found in cities500`);
      }
      const existing = byName.get(entry.name);
      if (existing) {
        existing._codes.push(d.code);
        continue;
      }
      byName.set(entry.name, {
        ...place(entry.name, entry.en, [], city),
        _codes: [d.code],
        _city: city.en,
      });
    }
    return [...byName.values()];
  }

  function buildGeneric(cc) {
    const result = [];
    for (const d of admin1ByCountry.get(cc) ?? []) {
      const city = capitalByAdmin1.get(d.code);
      if (!city) {
        report.leftOutDivisions.push(`${d.code} ${d.en}`);
        continue;
      }
      const ar = pickArabic(arabic.get(d.geonameId), { preferShort: false });
      if (!ar) {
        report.englishOnly.set(cc, (report.englishOnly.get(cc) ?? 0) + 1);
      }
      result.push(place(ar ?? d.en, d.en, [], city));
    }
    for (const extra of overrides.extraPlaces[cc] ?? []) {
      const city = cityById.get(extra.id);
      if (!city) {
        fail(`extra place ${extra.en} (${extra.id}) not found in cities500`);
      }
      result.push(place(extra.name, extra.en, [], city));
    }
    if (result.length === 0) {
      const capital = nationalCapital.get(cc);
      if (capital) {
        const ar = pickArabic(arabic.get(capital.id), { preferShort: false });
        result.push(place(ar ?? capital.en, capital.en, [], capital));
      }
    }
    return result;
  }

  const arCollator = new Intl.Collator('ar');
  const enCollator = new Intl.Collator('en');
  const byShownName = (a, b) => {
    const aa = hasArabic(a.name);
    const ba = hasArabic(b.name);
    if (aa !== ba) {
      return aa ? -1 : 1;
    }
    return aa ? arCollator.compare(a.name, b.name) : enCollator.compare(a.name, b.name);
  };

  const built = [];
  for (const c of countries) {
    if (c.code === 'IL') {
      continue; // listed under فلسطين (spec FR-009)
    }
    let places;
    if (c.code === 'EG') {
      places = buildEgypt();
    } else if (c.code === 'PS') {
      places = buildPalestine();
    } else {
      places = buildGeneric(c.code);
    }
    if (places.length === 0) {
      report.leftOutCountries.push(`${c.code} ${c.en}`);
      continue;
    }
    places.sort(byShownName);
    const name =
      c.code === 'EG'
        ? overrides.egyptName
        : overrides.arabCountries[c.code] ??
          pickArabic(arabic.get(c.geonameId), { preferShort: true }) ??
          c.en;
    built.push({
      code: c.code,
      name,
      en: c.en,
      arab: Boolean(overrides.arabCountries[c.code]),
      places,
    });
  }

  for (const code of Object.keys(overrides.arabCountries)) {
    if (!built.some(c => c.code === code)) {
      fail(`Arab country ${code} has no places`);
    }
  }

  const group = c => (c.code === 'EG' ? 0 : c.arab ? 1 : 2);
  built.sort((a, b) => group(a) - group(b) || byShownName(a, b));

  // ---------------------------------------------------------------- write

  const strip = p => ({ name: p.name, en: p.en, alt: p.alt, lat: p.lat, lon: p.lon, tz: p.tz });
  const source = {
    name: 'GeoNames',
    license: 'CC BY 4.0',
    url: 'https://www.geonames.org/',
    downloaded,
    files: hashes,
  };
  const lines = built.map(c =>
    JSON.stringify({ code: c.code, name: c.name, en: c.en, arab: c.arab, places: c.places.map(strip) }),
  );
  const json =
    `{"source":${JSON.stringify(source)},\n"timezones":${JSON.stringify(timezones)},\n"countries":[\n` +
    lines.join(',\n') +
    '\n]}\n';
  const bytes = Buffer.byteLength(json);
  if (bytes > MAX_BYTES) {
    fail(`places.json would be ${bytes} bytes, over the ${MAX_BYTES} limit (SC-006)`);
  }
  fs.writeFileSync(OUT_JSON, json);

  const placeCount = built.reduce((n, c) => n + c.places.length, 0);
  const eg = built.find(c => c.code === 'EG');
  const ps = built.find(c => c.code === 'PS');
  const md = [];
  md.push('# Place data report', '');
  md.push('Generated by `scripts/build-places.js`. Review before committing `data/places.json`.', '');
  md.push(`- Source: GeoNames (CC BY 4.0), downloaded ${downloaded}`);
  for (const [file, hash] of Object.entries(hashes)) {
    md.push(`  - \`${file}\`: \`${hash}\``);
  }
  md.push(`- Countries: ${built.length}; places: ${placeCount}; time zones: ${timezones.length}`);
  md.push(`- \`places.json\`: ${(bytes / 1024).toFixed(1)} KB (limit 500 KB)`, '');

  md.push('## مصر', '', '| # | Governorate | Capital (coordinates used) | lat, lon | Source |', '|---|---|---|---|---|');
  eg.places.forEach((p, i) => md.push(`| ${i + 1} | ${p.name} | ${p._capital} | ${p.lat}, ${p.lon} | ${p._code} |`));
  md.push('');

  md.push('## فلسطين', '', 'No `IL` country. `IL` and `PS` divisions, named after their main city (spec FR-009).', '');
  md.push('| # | Shown as | Source divisions | City (coordinates used) | lat, lon |', '|---|---|---|---|---|');
  ps.places.forEach((p, i) => md.push(`| ${i + 1} | ${p.name} | ${p._codes.join(', ')} | ${p._city} | ${p.lat}, ${p.lon} |`));
  md.push('');

  md.push('## Arab countries', '');
  for (const c of built.filter(x => x.arab && x.code !== 'PS')) {
    md.push(`### ${c.name} (${c.code})`, '', c.places.map(p => p.name).join('، '), '');
  }

  md.push('## Other countries', '', 'Order and number of places; names shown in English when GeoNames has no Arabic name.', '');
  md.push('| Country | Code | Places | English-only places |', '|---|---|---|---|');
  for (const c of built.filter(x => !x.arab && x.code !== 'EG')) {
    md.push(`| ${c.name} | ${c.code} | ${c.places.length} | ${report.englishOnly.get(c.code) ?? 0} |`);
  }
  md.push('');

  md.push('## Left out', '');
  md.push(`- Countries with no place to pick: ${report.leftOutCountries.join('; ') || 'none'}`);
  md.push(`- Divisions with no city in cities500: ${report.leftOutDivisions.join('; ') || 'none'}`, '');
  fs.writeFileSync(OUT_REPORT, md.join('\n'));

  console.log(
    `places.json: ${built.length} countries, ${placeCount} places, ${(bytes / 1024).toFixed(1)} KB`,
  );
}

main().catch(error => fail(error.stack ?? String(error)));
