/**
 * Reads the King Fahd Complex's Hafs .docx (the official text published with the KFGQPC font) into
 * surahs: { title, basmala, ayahs[] }. Used by scripts/build-quran.js and
 * scripts/render-quran-changes.js (feature 5, research R1, R9).
 *
 * The .docx holds 342 paragraphs: a title per surah («سُورَةُ …»), a basmala paragraph after each
 * title except Al-Fatiha's and At-Tawbah's, and the ayah paragraphs. Each ayah ends with a no-break
 * space and its Arabic-Indic number (3.0 adds U+06DD before the number). The document also has
 * line and page breaks (<w:br/>) copying the printed mushaf's layout; each one follows a space or
 * starts a paragraph, so dropping them keeps every word as it is (checked here). Text is never
 * changed: strings are taken exactly as in the file.
 */
/* eslint-env node */
const crypto = require('crypto');
const fs = require('fs');
const { execFileSync } = require('child_process');

const MAX_BUFFER = 64 * 1024 * 1024;
const TITLE_PREFIX = 'سُورَةُ';
const HAS_DIGIT = /[\u0660-\u0669]/;
const AYAH = /[^]*?\u00a0\u06dd?[\u0660-\u0669]+(?= |$)/g;

const decode = s =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

/** The bytes of `word/document.xml` inside the .docx stored at `docxPath` in `zipPath`. */
function readDocumentXml(zipPath, docxPath, workFile) {
  fs.writeFileSync(
    workFile,
    execFileSync('unzip', ['-p', zipPath, docxPath], { maxBuffer: MAX_BUFFER }),
  );
  return execFileSync('unzip', ['-p', workFile, 'word/document.xml'], {
    maxBuffer: MAX_BUFFER,
  }).toString('utf8');
}

const sha256File = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** Downloads `url` to `file` unless it is there, then checks its SHA-256 (fails on a mismatch). */
async function fetchPinned(url, expected, file) {
  if (!fs.existsSync(file)) {
    console.log(`downloading ${url}…`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const actual = sha256File(file);
  if (actual !== expected) throw new Error(`${file}: SHA-256 ${actual}, expected ${expected}`);
  return file;
}

/** Paragraph texts in order (empty paragraphs dropped); fails if a break could join two words. */
function paragraphs(xml) {
  const out = [];
  for (const p of xml.split('</w:p>')) {
    let text = '';
    p.replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:br\b[^>]*\/>/g, (m, t) => {
      if (t !== undefined) {
        text += decode(t);
      } else if (text !== '' && !text.endsWith(' ')) {
        throw new Error(`A line break without a space before it, after «${text.slice(-20)}»`);
      }
      return m;
    });
    if (text.trim()) out.push(text);
  }
  return out;
}

/** Splits the .docx paragraphs into surahs with exact strings. */
function parseSurahs(xml) {
  const surahs = [];
  let current = null;
  for (const p of paragraphs(xml)) {
    if (p.startsWith(TITLE_PREFIX)) {
      current = { title: p, basmala: null, body: [] };
      surahs.push(current);
    } else if (!current) {
      throw new Error(`Text before the first surah title: «${p.slice(0, 30)}»`);
    } else if (!HAS_DIGIT.test(p)) {
      if (current.body.length || current.basmala) {
        throw new Error(`Unexpected paragraph without ayah numbers in «${current.title}»`);
      }
      current.basmala = p;
    } else {
      current.body.push(p);
    }
  }
  return surahs.map(s => {
    const ayahs = [];
    for (const para of s.body) {
      const parts = para.match(AYAH) || [];
      const items = parts.map((a, i) => (i === 0 ? a : a.replace(/^ /, '')));
      if (items.join(' ') !== para) {
        throw new Error(`«${s.title}»: a paragraph does not split exactly into ayahs`);
      }
      ayahs.push(...items);
    }
    return { title: s.title, basmala: s.basmala, ayahs };
  });
}

/** The Arabic-Indic number at the end of an ayah string. */
function ayahNumber(ayah) {
  const m = ayah.match(/([\u0660-\u0669]+)$/);
  return m ? Number([...m[1]].map(c => c.charCodeAt(0) - 0x660).join('')) : NaN;
}

module.exports = { sha256File, fetchPinned, readDocumentXml, paragraphs, parseSurahs, ayahNumber };
