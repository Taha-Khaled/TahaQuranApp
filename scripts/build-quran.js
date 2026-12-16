#!/usr/bin/env node
/**
 * Builds the mushaf data (feature 5, research R1, R2, R9; data-model.md):
 *
 *   android/app/src/main/assets/mushaf/hafs-v30.json  the Complex's text for native code
 *   src/mushaf/data/meta.json                         surahs, juz and hizb starts for JS
 *   data/quran-report.md                              the owner's review copy
 *
 *   node scripts/build-quran.js
 *
 * Downloads the King Fahd Complex's Hafs 3.0 package and Tanzil's Quran metadata into .cache/quran/
 * (both pinned by SHA-256). Needs `unzip` on the PATH. Run by hand; the output is committed and CI
 * never runs this. The ayah, title and basmala strings are copied exactly; nothing is normalized.
 */
/* eslint-env node */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const {
  sha256File,
  fetchPinned,
  readDocumentXml,
  parseSurahs,
  ayahNumber,
} = require('./lib/hafs-docx');

const ROOT = path.resolve(__dirname, '..');
const CACHE = path.join(ROOT, '.cache', 'quran');
const OUT_ASSET = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'mushaf', 'hafs-v30.json');
const OUT_META = path.join(ROOT, 'src', 'mushaf', 'data', 'meta.json');
const OUT_REPORT = path.join(ROOT, 'data', 'quran-report.md');
const OVERRIDES = path.join(ROOT, 'data', 'quran-overrides.json');
const KEEP_SECTION = '## فروق الكلمات بين 3.0 و2.2';

const HAFS = {
  url: 'https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip',
  sha256: 'db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29',
  docx: 'hafs-3.0/KFGQPC Hafs V30.docx',
  docxSha256: '6e54d8811c82d586fadc1558fede6170954508ec2456db52fe545646d6515676',
  font: 'hafs-3.0/KFGQPC Hafs V30.ttf',
  fontSha256: 'c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a',
};
const TANZIL = {
  url: 'https://tanzil.net/res/text/metadata/quran-data.js',
  sha256: '9e9930c592aaa34b5c7a79ff4e99ffdc782263a266090bfe2c49e4ed4bac4ca4',
};

const TOTAL_AYAHS = 6236;
const QUARTER_MARK = '۞';
// Code points as in the Complex text (ba kasra, or ba shadda kasra in 95 and 97).
const BASMALA_REST =
  '\u0633\u06E1\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 ' +
  '\u0671\u0644\u0631\u0651\u064E\u062D\u06E1\u0645\u064E\u0670\u0646\u0650 ' +
  '\u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650';
const BASMALA = `\u0628\u0650${BASMALA_REST}`;
const BASMALA_SHADDA = `\u0628\u0651\u0650${BASMALA_REST}`;
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/**
 * A UI label from a Complex title («سُورَةُ البَقَرَةِ» → «البقرة»), for the index and headers only
 * (research R2). Composes alef/waw/yeh with their hamza or madda (NFC), then drops the marks and the
 * tatweel; «ٱ» becomes «ا». The mushaf itself always shows the title exactly.
 */
function displayName(title) {
  return title
    .replace(/^سُورَةُ /, '')
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\u0640]/g, '')
    .replace(/ٱ/g, 'ا');
}

function loadTanzil(file) {
  const context = {};
  vm.runInNewContext(`${fs.readFileSync(file, 'utf8')}\nthis.QuranData = QuranData;`, context);
  const q = context.QuranData;
  return {
    // Sura[1..114] = [start, ayas, order, rukus, name, tname, ename, type]
    surahs: q.Sura.slice(1, 115).map(s => ({ start: s[0], ayahs: s[1], name: s[4], type: s[7] })),
    // Juz[1..30] and HizbQaurter[1..240] = [sura, aya]
    juz: q.Juz.slice(1, 31),
    quarters: q.HizbQaurter.slice(1, 241),
  };
}

function fail(message) {
  throw new Error(message);
}

async function main() {
  fs.mkdirSync(CACHE, { recursive: true });
  const zip = await fetchPinned(HAFS.url, HAFS.sha256, path.join(CACHE, 'v30.zip'));
  const tanzilFile = await fetchPinned(TANZIL.url, TANZIL.sha256, path.join(CACHE, 'quran-data.js'));

  const docxFile = path.join(CACHE, 'v30.docx');
  const xml = readDocumentXml(zip, HAFS.docx, docxFile);
  if (sha256File(docxFile) !== HAFS.docxSha256) fail(`${HAFS.docx}: unexpected SHA-256`);
  const fontSha = sha256(execFileSync('unzip', ['-p', zip, HAFS.font], { maxBuffer: 1e8 }));
  if (fontSha !== HAFS.fontSha256) fail(`${HAFS.font}: unexpected SHA-256`);

  const surahs = parseSurahs(xml);
  const tanzil = loadTanzil(tanzilFile);
  const overrides = JSON.parse(fs.readFileSync(OVERRIDES, 'utf8'));
  const checks = [];
  const check = (ok, text) => {
    if (!ok) fail(`Check failed: ${text}`);
    checks.push(text);
  };

  // Structure of the Complex text (research R1, data-model.md «Mushaf text asset»).
  check(surahs.length === 114, '114 surahs in the Complex text');
  const total = surahs.reduce((n, s) => n + s.ayahs.length, 0);
  check(total === TOTAL_AYAHS, `${TOTAL_AYAHS} ayahs in the Complex text`);
  check(
    surahs.every(s => s.ayahs.every((a, i) => ayahNumber(a) === i + 1)),
    'ayah numbers run 1…N in every surah',
  );
  check(
    surahs.every(s => s.ayahs.every(a => /\u00a0\u06dd[\u0660-\u0669]+$/.test(a))),
    'every ayah ends with a no-break space, U+06DD and its number',
  );
  const noBasmala = surahs.map((s, i) => (s.basmala ? null : i + 1)).filter(Boolean);
  check(
    noBasmala.join(',') === '1,9',
    '112 basmala lines; none for Al-Fatiha (1) and At-Tawbah (9)',
  );
  // The Complex writes the basmala of 95 and 97 with a shadda on the ba («بِّسۡمِ»), as read when
  // joined to the end of the surah before. Each surah keeps its own string; this only pins the forms.
  const basmalaForms = {};
  surahs.forEach((s, i) => {
    if (s.basmala) (basmalaForms[s.basmala] = basmalaForms[s.basmala] || []).push(i + 1);
  });
  const formList = Object.entries(basmalaForms).sort((a, b) => b[1].length - a[1].length);
  check(
    formList.length === 2 &&
      formList[0][0] === BASMALA &&
      formList[1][0] === BASMALA_SHADDA &&
      formList[1][1].join(',') === '95,97',
    `basmala: ${formList[0][1].length} surahs «${BASMALA}», and 95 and 97 «${BASMALA_SHADDA}»`,
  );

  // Tanzil cross-checks (research R2).
  check(tanzil.surahs.length === 114, '114 surahs in Tanzil');
  let start = 0;
  const starts = surahs.map(s => {
    const here = start;
    start += s.ayahs.length;
    return here;
  });
  check(
    tanzil.surahs.every((t, i) => t.ayahs === surahs[i].ayahs.length && t.start === starts[i]),
    'Tanzil ayah counts and starts equal the Complex text for all 114 surahs',
  );
  check(tanzil.juz.length === 30 && tanzil.quarters.length === 240, 'Tanzil has 30 juz and 240 quarters');

  const globalOf = ([sura, aya]) => {
    if (sura < 1 || sura > 114 || aya < 1 || aya > surahs[sura - 1].ayahs.length) {
      fail(`Tanzil points at a missing ayah ${sura}:${aya}`);
    }
    return starts[sura - 1] + aya - 1;
  };
  // Owner-approved corrections to Tanzil's starts (data/quran-overrides.json, T011).
  const startFixes = [];
  const applyStarts = (kind, list, fixes = {}) =>
    list.map((tanzilAt, i) => {
      const fix = fixes[String(i + 1)];
      if (!fix) return tanzilAt;
      if (!Array.isArray(fix.at) || fix.at.length !== 2 || !fix.why) {
        fail(`Bad ${kind} override ${i + 1}`);
      }
      if (fix.at[0] === tanzilAt[0] && fix.at[1] === tanzilAt[1]) {
        fail(`${kind} override ${i + 1} equals Tanzil; remove it`);
      }
      startFixes.push({ kind, n: i + 1, at: fix.at, tanzil: tanzilAt, why: fix.why });
      return fix.at;
    });
  const juz = applyStarts('juz', tanzil.juz, overrides.juz).map(globalOf);
  const quarters = applyStarts('quarter', tanzil.quarters, overrides.quarters).map(globalOf);
  const hizb = quarters.filter((_, i) => i % 4 === 0);
  const increasing = list => list.every((v, i) => i === 0 || v > list[i - 1]);
  check(increasing(juz) && increasing(quarters), 'juz and quarter starts strictly increase');
  check(juz.every((v, k) => v === hizb[2 * k]), 'every juz starts with its first hizb');

  const types = tanzil.surahs.map((t, i) => {
    const override = overrides.types[String(i + 1)];
    if (override && override !== 'makki' && override !== 'madani') {
      fail(`Bad type override for ${i + 1}`);
    }
    return { type: override || (t.type === 'Medinan' ? 'madani' : 'makki'), override: !!override };
  });

  const nameFixes = overrides.names || {};
  for (const [n, fix] of Object.entries(nameFixes)) {
    if (!(Number(n) >= 1 && Number(n) <= 114) || !fix.name || !fix.why) fail(`Bad name override ${n}`);
  }
  const nameOf = i => (nameFixes[String(i + 1)] ? nameFixes[String(i + 1)].name : displayName(surahs[i].title));

  // Text asset (native only).
  const assetSurahs = surahs.map(s => ({ title: s.title, basmala: s.basmala, ayahs: s.ayahs }));
  const textSha256 = sha256(JSON.stringify(assetSurahs));
  const asset = {
    source: {
      zip: HAFS.url,
      zipSha256: HAFS.sha256,
      docxSha256: HAFS.docxSha256,
      fontSha256: HAFS.fontSha256,
    },
    textSha256,
    // Display names (with the owner's overrides) for the pages' screen-reader text; not part of
    // the text and not in textSha256.
    names: surahs.map((s, i) => nameOf(i)),
    surahs: assetSurahs,
  };
  fs.mkdirSync(path.dirname(OUT_ASSET), { recursive: true });
  fs.writeFileSync(OUT_ASSET, JSON.stringify(asset));

  // Metadata (JS).
  const meta = {
    surahs: surahs.map((s, i) => ({
      n: i + 1,
      name: nameOf(i),
      type: types[i].type,
      ayahs: s.ayahs.length,
      start: starts[i],
    })),
    juz,
    hizb,
    totalAyahs: TOTAL_AYAHS,
  };
  fs.mkdirSync(path.dirname(OUT_META), { recursive: true });
  fs.writeFileSync(OUT_META, `${JSON.stringify(meta, null, 2)}\n`);

  // Report.
  const place = index => {
    const s = starts.findIndex((v, i) => i === 113 || starts[i + 1] > index);
    return `${meta.surahs[s].name} · آية ${ar(index - starts[s] + 1)}`;
  };
  const allAyahs = surahs.flatMap(s => s.ayahs);
  const markAt = index => allAyahs[index].startsWith(QUARTER_MARK);
  const markCount = allAyahs.filter(a => a.includes(QUARTER_MARK)).length;
  const markedStarts = quarters.filter(markAt).length;
  // The mushaf prints no «۞» at the first ayah of a surah, so those quarters are listed apart.
  const surahFirst = new Set(starts);
  const unmarkedAll = quarters.map((q, i) => ({ q, i })).filter(({ q }) => !markAt(q));
  const unmarkedAtSurahStart = unmarkedAll.filter(({ q }) => surahFirst.has(q));
  const unmarked = unmarkedAll
    .filter(({ q }) => !surahFirst.has(q))
    .map(({ q, i }) => `${ar(i + 1)} (${place(q)})`);
  const marksElsewhere = allAyahs
    .map((a, i) => (a.includes(QUARTER_MARK) && !quarters.includes(i) ? place(i) : null))
    .filter(Boolean);
  const nameDiffs = meta.surahs.filter(
    (s, i) => s.name !== tanzil.surahs[i].name.normalize('NFC'),
  );

  const fixedJuzSet = new Set(startFixes.filter(x => x.kind === 'juz').map(x => x.n));
  const fixedQuarterSet = new Set(startFixes.filter(x => x.kind === 'quarter').map(x => x.n));

  const kept = fs.existsSync(OUT_REPORT) ? fs.readFileSync(OUT_REPORT, 'utf8') : '';
  const keptAt = kept.indexOf(KEEP_SECTION);
  const keptSection = keptAt >= 0 ? kept.slice(keptAt).trimEnd() : '';

  const lines = [
    '# تقرير بيانات المصحف (نسخة المراجعة)',
    '',
    `بيعمله \`scripts/build-quran.js\` (آخر تشغيل ${new Date().toISOString().slice(0, 10)}). متعدلوش بإيدك؛`,
    'عدّل `data/quran-overrides.json` وشغّل السكريبت تاني. القسم الأخير وصوره بيعملهم',
    '`scripts/render-quran-changes.js`، والسكريبت ده بيسيبه زي ما هو.',
    '',
    '## المصادر',
    '',
    '| الملف | المصدر | SHA-256 |',
    '|---|---|---|',
    `| حزمة المجمع 3.0 | ${HAFS.url} | \`${HAFS.sha256}\` |`,
    `| النص (جوه الحزمة) | \`${HAFS.docx}\` | \`${HAFS.docxSha256}\` |`,
    `| الخط (جوه الحزمة) | \`${HAFS.font}\` → \`res/font/kfgqpc_hafs_v30.ttf\` | \`${HAFS.fontSha256}\` |`,
    `| بيانات Tanzil | ${TANZIL.url} | \`${TANZIL.sha256}\` |`,
    `| الناتج: نص المصحف | \`android/app/src/main/assets/mushaf/hafs-v30.json\` | النص نفسه: \`${textSha256}\` |`,
    '',
    '## المراجعات (كلها نجحت، والسكريبت بيقف لو واحدة فشلت)',
    '',
    ...checks.map(c => `- ${c}`),
    '',
    '## التصحيحات (`data/quran-overrides.json`)',
    '',
    'كل تصحيح هنا وافق عليه صاحب التطبيق. نص المصحف نفسه مبيتعدّلش؛ التصحيحات بتغيّر بس بدايات',
    'الفهرس وأسماء الفهرس والهيدر.',
    '',
    '| النوع | رقم | قيمة Tanzil | قيمة التطبيق | السبب |',
    '|---|---|---|---|---|',
    ...startFixes.map(
      x =>
        `| ${x.kind === 'juz' ? 'جزء' : 'ربع'} | ${ar(x.n)} | ${x.tanzil.join(':')} | ${x.at.join(':')} | ${x.why} |`,
    ),
    ...Object.entries(nameFixes).map(
      ([n, x]) => `| اسم | ${ar(n)} | «${displayName(surahs[n - 1].title)}» | «${x.name}» | ${x.why} |`,
    ),
    ...Object.entries(overrides.types).map(([n, t]) => `| نوع | ${ar(n)} | | ${t} | |`),
    '',
    '## أسماء السور ونوعها',
    '',
    'الاسم بيتاخد من عنوان المجمع من غير «سُورَةُ» ومن غير تشكيل، وبيظهر في الفهرس والهيدر بس؛',
    'جوه المصحف العنوان بيظهر زي ما هو. النوع من Tanzil، ولو فيه تصحيح من',
    '`data/quran-overrides.json` بيتعلّم عليه.',
    '',
    `- ${types.filter(t => t.type === 'madani').length} سورة مدنية و${types.filter(t => t.type === 'makki').length} مكية؛ تصحيحات: ${types.filter(t => t.override).length}.`,
    nameDiffs.length
      ? `- الأسماء اللي مختلفة عن Tanzil (${ar(nameDiffs.length)}): ${nameDiffs
          .map(s => `${ar(s.n)} «${s.name}» (Tanzil: «${tanzil.surahs[s.n - 1].name}»)`)
          .join('، ')}.`
      : '- كل الأسماء زي أسماء Tanzil.',
    '',
    '| # | العنوان في المجمع | الاسم في التطبيق | النوع | الآيات |',
    '|---|---|---|---|---|',
    ...meta.surahs.map(
      (s, i) =>
        `| ${ar(s.n)} | ${surahs[i].title} | ${s.name} | ${s.type === 'madani' ? 'مدنية' : 'مكية'}${types[i].override ? ' (تصحيح)' : ''} | ${ar(s.ayahs)} |`,
    ),
    '',
    '## بدايات الأجزاء',
    '',
    '| الجزء | البداية |',
    '|---|---|',
    ...juz.map((g, i) => `| ${ar(i + 1)} | ${place(g)}${fixedJuzSet.has(i + 1) ? ' (تصحيح)' : ''} |`),
    '',
    '## بدايات الأحزاب',
    '',
    '| الحزب | البداية |',
    '|---|---|',
    ...hizb.map((g, i) => `| ${ar(i + 1)} | ${place(g)}${fixedQuarterSet.has(4 * i + 1) ? ' (تصحيح)' : ''} |`),
    '',
    '## علامة الربع «۞»',
    '',
    `في نص المجمع ${ar(markCount)} علامة «۞»، و${ar(quarters.length)} ربع (Tanzil بعد التصحيحات). ${ar(markedStarts)} ربع بيبدأ بآية فيها العلامة.`,
    'النص مبيتعدّلش: العلامة بتظهر بس في المكان اللي هي فيه في نص المجمع. التطبيق بيستخدم بدايات',
    'الأجزاء والأحزاب بس (مش الأرباع). الحزب ٧ بيبدأ من آل عمران ٩٢ مع الجزء ٤ (زي مصحف المدينة)،',
    'وعلامته في نص المجمع على آية ٩٣، فهي بتظهر في الجدول تحت.',
    '',
    `- أرباع بتبدأ بأول آية في سورة (${ar(unmarkedAtSurahStart.length)}): المصحف مبيحطش «۞» في أول السورة، فده طبيعي.`,
    `- أرباع تانية من غير علامة في أول آيتها (${ar(unmarked.length)}): ${unmarked.join('، ') || 'مفيش'}.`,
    `- علامات في آيات مش بداية ربع عند Tanzil (${ar(marksElsewhere.length)}): ${marksElsewhere.join('، ') || 'مفيش'}.`,
    '',
  ];
  if (keptSection) lines.push(keptSection, '');
  fs.writeFileSync(OUT_REPORT, lines.join('\n'));

  console.log(`ok ${path.relative(ROOT, OUT_ASSET)} (${fs.statSync(OUT_ASSET).size} bytes)`);
  console.log(`ok ${path.relative(ROOT, OUT_META)}`);
  console.log(`ok ${path.relative(ROOT, OUT_REPORT)}`);
  console.log(`textSha256 ${textSha256}`);
  console.log(
    `names different from Tanzil: ${nameDiffs.length}; quarters at a surah start: ${unmarkedAtSurahStart.length}; other unmarked quarters: ${unmarked.length}; marks elsewhere: ${marksElsewhere.length}`,
  );
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
