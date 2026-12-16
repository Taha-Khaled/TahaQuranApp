#!/usr/bin/env node
/**
 * Renders the five word-level changes between the Complex's Hafs 2.2 and 3.0 texts as PNG images
 * for the owner's check against the printed Madinah mushaf (feature 5, research R1):
 * data/quran-report/v30-<surah>-<ayah>.png, linked from data/quran-report.md.
 *
 *   node scripts/render-quran-changes.js
 *
 * Downloads both pinned zips into .cache/quran/ (checks SHA-256), reads the .docx text of each, and
 * renders each ayah with its own font in a headless Microsoft Edge or Google Chrome (HarfBuzz
 * shaping, as on Android). Set BROWSER to the browser's path if it is not in the usual place.
 * Needs `unzip` on the PATH. Run by hand; CI never runs this. The text is drawn as it is in the
 * .docx; nothing is changed.
 */
/* eslint-env node */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const CACHE = path.join(ROOT, '.cache', 'quran');
const WORK = path.join(CACHE, 'render');
const OUT = path.join(ROOT, 'data', 'quran-report');
const MAX_BUFFER = 64 * 1024 * 1024;

const PACKAGES = {
  v22: {
    url: 'https://qurancomplex.gov.sa/files/fonts/hafs-2.2.zip',
    sha256: 'b5cf0666441aabd5ff2be4993934e6f2a57d00b6b89afcdf708cd70288671b23',
    docx: 'UthmanicHafs v22.docx',
    font: 'UthmanicHafs_V22.ttf',
  },
  v30: {
    url: 'https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip',
    sha256: 'db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29',
    docx: 'hafs-3.0/KFGQPC Hafs V30.docx',
    font: 'hafs-3.0/KFGQPC Hafs V30.ttf',
  },
};

/** Surah, ayah, display name: the five ayahs with word-level changes (research R1). */
const CHANGES = [
  [11, 41, 'هود'],
  [27, 20, 'النمل'],
  [36, 22, 'يس'],
  [35, 43, 'فاطر'],
  [52, 37, 'الطور'],
];

const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const arabicDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

async function fetchZip(name, pkg) {
  const file = path.join(CACHE, `${name}.zip`);
  if (!fs.existsSync(file)) {
    console.log(`downloading ${pkg.url}…`);
    const res = await fetch(pkg.url);
    if (!res.ok) throw new Error(`${pkg.url}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const actual = sha256(file);
  if (actual !== pkg.sha256) throw new Error(`${file}: SHA-256 ${actual}, expected ${pkg.sha256}`);
  return file;
}

/** Ayah strings per surah, exactly as in the .docx (each ends with its number). */
function readAyahs(zip, docx) {
  const docxFile = path.join(WORK, path.basename(docx));
  fs.writeFileSync(docxFile, execFileSync('unzip', ['-p', zip, docx], { maxBuffer: MAX_BUFFER }));
  const xml = execFileSync('unzip', ['-p', docxFile, 'word/document.xml'], {
    maxBuffer: MAX_BUFFER,
  }).toString('utf8');
  const decode = s =>
    s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const paragraphs = xml
    .split('</w:p>')
    .map(p => {
      let text = '';
      p.replace(/<w:t[^>]*>([^<]*)<\/w:t>/g, (_, t) => {
        text += decode(t);
      });
      return text;
    })
    .filter(t => t.trim());
  const bodies = [];
  for (const p of paragraphs) {
    if (p.startsWith('سُورَةُ')) bodies.push('');
    else if (/[\u0660-\u0669]/.test(p)) {
      const i = bodies.length - 1;
      bodies[i] += (bodies[i] ? ' ' : '') + p;
    }
  }
  if (bodies.length !== 114) throw new Error(`${docx}: ${bodies.length} surahs, expected 114`);
  return bodies.map(b => b.match(/.*?\u00a0\u06dd?[\u0660-\u0669]+/g).map(a => a.trim()));
}

/** The changed word(s), compared after the two encoding-only changes (tanween, U+06DD). */
function changedWords(old, next) {
  const sameTanween = s =>
    s.replace(/\u0657/g, '\u08F0').replace(/\u0656/g, '\u08F2').replace(/\u065E/g, '\u08F1');
  const a = sameTanween(old).split(' ');
  const b = next.replace(/\u06dd/g, '').split(' ');
  let i = 0;
  while (a[i] === b[i]) i++;
  let j = 0;
  while (a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const dropNumber = s => s.replace(/\u00a0[\u0660-\u0669]+$/, '');
  return {
    v22: dropNumber(old.split(' ').slice(i, a.length - j).join(' ')),
    v30: dropNumber(b.slice(i, b.length - j).join(' ')),
  };
}

function page(name, ayah, words, fullAyah) {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><style>
@font-face{font-family:H3;src:url("v30.ttf")}@font-face{font-family:H2;src:url("v22.ttf")}
body{margin:0;background:#fff;color:#241A0D;font-family:"Segoe UI",sans-serif;width:1000px}
.box{padding:24px 36px}.lab{font-size:20px;color:#7a6a55;margin:0 0 6px}
.word{font-family:H3;font-size:84px;line-height:1.7;margin:0 0 4px}
.ayah{font-family:H3;font-size:38px;line-height:2;margin:0 0 14px;text-align:justify}
.old{font-family:H2;font-size:40px;line-height:1.8;color:#9a8b78}</style><body><div class="box">
<p class="lab">سورة ${name} · آية ${arabicDigits(ayah)} · الكلمة في خط 3.0</p><p class="word">${esc(words.v30)}</p>
<p class="lab">الآية كاملة في خط 3.0</p><p class="ayah">${esc(fullAyah)}</p>
<p class="lab">للمقارنة: نفس الكلمة في 2.2</p><p class="old">${esc(words.v22)}</p></div></body></html>`;
}

async function main() {
  fs.mkdirSync(WORK, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = BROWSERS.find(b => fs.existsSync(b));
  if (!browser) throw new Error('No Edge or Chrome found; set BROWSER to its path');

  const texts = {};
  for (const [name, pkg] of Object.entries(PACKAGES)) {
    const zip = await fetchZip(name, pkg);
    fs.writeFileSync(path.join(WORK, `${name}.ttf`), execFileSync('unzip', ['-p', zip, pkg.font]));
    texts[name] = readAyahs(zip, pkg.docx);
  }

  for (const [surah, ayah, name] of CHANGES) {
    const old = texts.v22[surah - 1][ayah - 1];
    const next = texts.v30[surah - 1][ayah - 1];
    const words = changedWords(old, next);
    const html = path.join(WORK, `${surah}-${ayah}.html`);
    fs.writeFileSync(html, page(name, ayah, words, next));
    const png = path.join(OUT, `v30-${surah}-${ayah}.png`);
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=1',
      '--window-size=1000,640',
      `--screenshot=${png}`,
      `file:///${html.replace(/\\/g, '/')}`,
    ]);
    console.log(`ok ${path.relative(ROOT, png)}  ${words.v22} → ${words.v30}`);
  }
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
