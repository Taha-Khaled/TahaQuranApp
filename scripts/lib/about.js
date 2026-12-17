/**
 * Shared by scripts/build-about.js and tests/unit/aboutData.test.ts (specs/007-reminders-settings,
 * contracts/about-data.md): the privacy policy blocks, the sources list and the license texts.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

/** The note at the top of docs/privacy-policy.md, which is about the copy, not the policy. */
const COPY_NOTE = '> هذه نسخة من الدوك';

/** `**bold**` and `<autolink>` inside a line → spans. */
function spans(line) {
  const text = line.replace(/<([^<>\s]+@[^<>\s]+|https?:[^<>\s]+)>/g, '$1');
  const out = [];
  const parts = text.split('**');
  if (parts.length % 2 === 0) {
    throw new Error(`Unbalanced ** in policy line: ${line}`);
  }
  parts.forEach((part, i) => {
    if (part === '') {
      return;
    }
    out.push(i % 2 === 1 ? { text: part, bold: true } : { text: part });
  });
  return out;
}

function cells(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(c => c.trim());
}

/** Parses the policy markdown into blocks (data-model.md «AboutData».policy). */
function parsePolicy(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let updated = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith(COPY_NOTE)) {
      i += 1;
      continue;
    }
    const heading = /^(#{1,3}) (.+)$/.exec(trimmed);
    if (heading) {
      blocks.push({ h: heading[1].length, text: heading[2] });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(spans(lines[i].trim().slice(2)));
        i += 1;
      }
      blocks.push({ ul: items });
      continue;
    }
    if (trimmed.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i]);
        i += 1;
      }
      if (rows.length < 2 || !/^\|?\s*-{3,}/.test(rows[1].trim())) {
        throw new Error('Policy table without a header separator');
      }
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      if (body.some(r => r.length !== head.length)) {
        throw new Error('Policy table row with a wrong number of cells');
      }
      blocks.push({ table: { head, rows: body } });
      continue;
    }
    if (/^(\* |\d+\. |```|!\[|>)/.test(trimmed) || /\]\(/.test(trimmed)) {
      throw new Error(`Unrecognised policy line: ${trimmed}`);
    }
    const date = /^آخر تحديث: (.+)$/.exec(trimmed);
    if (date) {
      updated = date[1];
    }
    blocks.push({ p: spans(trimmed) });
    i += 1;
  }
  if (!updated) {
    throw new Error('Policy has no «آخر تحديث» line');
  }
  return { updated, blocks };
}

/** Spec FR-021, in this order. `licenseIds` point at `licenses[].id`. */
const SOURCES = [
  {
    use: 'نص المصحف',
    name: 'مجمع الملك فهد لطباعة المصحف الشريف (Hafs 3.0)',
    license: 'بشروط المجمع',
    licenseIds: ['content:KFGQPC-Hafs-text'],
  },
  {
    use: 'خط المصحف',
    name: 'مجمع الملك فهد لطباعة المصحف الشريف',
    license: 'بإذن رخصة المجمع',
    licenseIds: ['font:KFGQPC-Hafs-EULA'],
  },
  {
    use: 'حدود الأجزاء والأحزاب',
    name: 'Tanzil',
    license: 'رخصة CC BY 3.0',
    licenseIds: ['content:Tanzil'],
  },
  {
    use: 'الأذكار: نص حصن المسلم للقحطاني وتخريجه',
    name: 'Islamic-Pro-azkar-API و HisnElMuslim',
    license: 'رخصة MIT',
    licenseIds: ['content:Hisn-al-Muslim'],
  },
  {
    use: 'المدن والمحافظات',
    name: 'GeoNames',
    license: 'رخصة CC BY 4.0',
    licenseIds: ['content:GeoNames'],
  },
  {
    use: 'حساب مواقيت الصلاة والقبلة',
    name: 'adhan',
    license: 'مكتبة مفتوحة المصدر، رخصة MIT',
    licenseIds: ['library:adhan'],
  },
  {
    use: 'خطوط الواجهة والأذكار',
    name: 'IBM Plex Sans Arabic و Amiri',
    license: 'رخصة SIL OFL 1.1',
    licenseIds: ['font:IBMPlexSansArabic-OFL', 'font:Amiri-OFL'],
  },
  {
    use: 'أصوات الأذان',
    name: 'تسجيل خاص بتطبيق طه',
    license: '',
    licenseIds: [],
  },
];

function read(rel) {
  return fs
    .readFileSync(path.join(ROOT, rel), 'utf8')
    .replace(/\r\n/g, '\n')
    .trimEnd();
}

function titleOf(text, fallback) {
  const m = /^# (.+)$/m.exec(text);
  return m ? m[1].trim() : fallback;
}

/** The files of licenses/ (content, fonts, libraries), in a fixed order. */
function fileLicenses() {
  const out = [];
  const add = (dir, prefix, kind) => {
    const names = fs
      .readdirSync(path.join(ROOT, 'licenses', dir))
      .filter(n => /\.(md|txt)$/.test(n))
      .sort();
    for (const name of names) {
      const base = name.replace(/\.(md|txt)$/, '');
      const text = read(`licenses/${dir}/${name}`);
      out.push({
        id: `${prefix}:${base}`,
        title: titleOf(text, base),
        kind,
        text,
      });
    }
  };
  add('data', 'content', 'content');
  add('fonts', 'font', 'font');
  add('libraries', 'library', 'content');
  return out;
}

/** data/android-licenses.json: groups of Android libraries and the texts of their license kinds. */
function androidLicenses() {
  const list = JSON.parse(read('data/android-licenses.json'));
  const out = [];
  for (const [kind, file] of Object.entries(list.texts)) {
    out.push({
      id: `android-license:${kind}`,
      title: kind,
      kind: 'android',
      text: read(file),
    });
  }
  for (const group of list.groups) {
    if (!list.texts[group.license]) {
      throw new Error(
        `Android group ${group.name}: no text for license ${group.license}`,
      );
    }
    out.push({
      id: `android:${group.name}`,
      title: group.name,
      kind: 'android',
      text: `${group.license} (${
        group.license
      } text above)\n\n${group.libraries.join('\n')}`,
    });
  }
  return out;
}

const LICENSE_FILE = /^(licen[cs]e|copying)(\.(md|txt|markdown))?$/i;

/** One JS package of the bundle: its version, license field and license file text. */
function jsLicense(name) {
  const dir = path.join(ROOT, 'node_modules', ...name.split('/'));
  const pkg = JSON.parse(
    fs.readFileSync(path.join(dir, 'package.json'), 'utf8'),
  );
  const file = fs.readdirSync(dir).find(n => LICENSE_FILE.test(n));
  const field =
    typeof pkg.license === 'string'
      ? pkg.license
      : pkg.license && pkg.license.type;
  if (!file && !field) {
    throw new Error(
      `JS package ${name} has no license file and no license field`,
    );
  }
  const text = file
    ? fs
        .readFileSync(path.join(dir, file), 'utf8')
        .replace(/\r\n/g, '\n')
        .trimEnd()
    : `License: ${field}`;
  return {
    id: `js:${name}`,
    title: `${name} ${pkg.version}`,
    kind: 'js',
    license: field || '',
    version: pkg.version,
    text,
  };
}

/** The whole about.json for these JS package names (from the bundle, see build-about.js). */
function buildAbout(jsPackages) {
  const policy = parsePolicy(read('docs/privacy-policy.md'));
  const licenses = [
    ...fileLicenses(),
    ...jsPackages.slice().sort().map(jsLicense),
    ...androidLicenses(),
  ];
  const ids = new Set(licenses.map(l => l.id));
  for (const s of SOURCES) {
    for (const id of s.licenseIds) {
      if (!ids.has(id)) {
        throw new Error(`Source «${s.name}» points to a missing license ${id}`);
      }
    }
  }
  return { version: 1, policy, sources: SOURCES, licenses };
}

module.exports = {
  ROOT,
  COPY_NOTE,
  parsePolicy,
  SOURCES,
  buildAbout,
  jsLicense,
};
