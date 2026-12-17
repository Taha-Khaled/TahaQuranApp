#!/usr/bin/env node
/**
 * Feature 6 (specs/006-adhkar, research R1–R3). Run by hand: `node scripts/build-adhkar.js`.
 *
 * Reads data/hisn_almuslim.json, data/azkar_notifications.json and the hand-written
 * data/hisn-groups.json and data/sebha.json; checks them; writes
 *   - src/adhkar/data/adhkar.json  (what the app reads; adhkar text copied byte for byte, no
 *     undiacritized copy: constitution II and the tech constraints)
 *   - data/hisn-groups-report.md   (the owner's review copy)
 * Exits with code 1 and writes nothing when a check fails.
 */
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/\d/g, d => AR[d]);

const HISN_PATH = 'data/hisn_almuslim.json';
const hisnRaw = read(HISN_PATH);
const hisn = JSON.parse(hisnRaw);
const reminders = JSON.parse(read('data/azkar_notifications.json'));
const groupsFile = JSON.parse(read('data/hisn-groups.json'));
const sebhaFile = JSON.parse(read('data/sebha.json'));

// The design's names in the S34 order. Counts follow the placement in data/hisn-groups.json
// (the owner's review of 2A), not the design.
const DESIGN_GROUPS = [
  'الاستيقاظ واللباس والبيت',
  'المسجد والأذان',
  'الصلاة والوتر',
  'الصباح والمساء والنوم',
  'الهم والكرب والخوف',
  'الوسوسة والشيطان والذنب',
  'الأولاد والمرض',
  'الجنازة والقبور',
  'المطر والريح والهلال',
  'الطعام والصيام',
  'الزواج والعطاس والمجالس',
  'الدعاء للناس',
  'السفر',
  'الحج والعمرة',
  'أحوال متفرقة',
  'الذكر والاستغفار',
];
const DESIGN_CHIPS = [
  ['الصباح والمساء', 27],
  ['النوم', 28],
  ['بعد الصلاة', 25],
  ['الاستخارة', 26],
  ['الكرب', 35],
  ['السفر', 96],
];

const checks = [];
const failures = [];
function check(label, ok, detail) {
  checks.push({ label, ok });
  if (!ok) failures.push(detail ? `${label}: ${detail}` : label);
}

// ---- Source ----
const adhkar = hisn.adhkar;
const chapters = hisn.chapters;
check(
  '٢٦٧ ذكر بالترتيب من ١ لـ ٢٦٧',
  adhkar.length === 267 && adhkar.every((a, i) => a.number === i + 1),
);
check(
  '١٣٢ باب بالترتيب من ١ لـ ١٣٢',
  chapters.length === 132 && chapters.every((c, i) => c.number === i + 1),
);
const byChapter = new Map(chapters.map(c => [c.number, []]));
for (const a of adhkar) {
  if (!byChapter.has(a.chapter))
    failures.push(`dhikr ${a.number}: unknown chapter ${a.chapter}`);
  else byChapter.get(a.chapter).push(a.number);
}
check(
  'عدد أذكار كل باب = عدد الأذكار اللي في الباب ده',
  chapters.every(c => byChapter.get(c.number).length === c.adhkar),
);
check(
  'كل ذكر ليه نص وعدد تكرار ومرجع',
  adhkar.every(
    a =>
      typeof a.text === 'string' &&
      a.text.length > 0 &&
      Number.isInteger(a.count) &&
      a.count >= 1 &&
      typeof a.reference === 'string',
  ),
);
const dhikr = n => adhkar[n - 1];

// ---- Groups ----
const groups = groupsFile.groups;
check(
  '١٦ مجموعة بأسماء التصميم وترتيبه',
  groups.length === 16 && groups.every((g, i) => g.name === DESIGN_GROUPS[i]),
);
check(
  'مفيش مجموعة فاضية (عدد الأبواب بييجي من التوزيع، مش من التصميم)',
  groups.every(g => g.chapters.length > 0),
);
const seen = new Map();
for (const g of groups)
  for (const c of g.chapters) seen.set(c, (seen.get(c) || 0) + 1);
const missing = chapters.map(c => c.number).filter(n => !seen.has(n));
const twice = [...seen].filter(([, k]) => k > 1).map(([n]) => n);
const unknown = [...seen.keys()].filter(n => !byChapter.has(n));
check(
  'كل باب من ١ لـ ١٣٢ في مجموعة واحدة بس',
  missing.length === 0 && twice.length === 0 && unknown.length === 0,
  `missing ${missing}, twice ${twice}, unknown ${unknown}`,
);
check(
  'كل مجموعة أبوابها بالترتيب',
  groups.every(g =>
    g.chapters.every((c, i) => i === 0 || c > g.chapters[i - 1]),
  ),
);
const chips = groupsFile.chips;
check(
  'الاختصارات الستة زي التصميم',
  chips.length === 6 &&
    chips.every(
      (c, i) =>
        c.label === DESIGN_CHIPS[i][0] && c.chapter === DESIGN_CHIPS[i][1],
    ),
);

// ---- Lists (research R3, data-model.md) ----
const chapterList = n => byChapter.get(n).slice();
const lists = {
  morning: chapterList(27).filter(n => n !== 97),
  evening: chapterList(27).filter(n => ![93, 94, 95].includes(n)),
  afterPrayer: chapterList(25),
  sleep: chapterList(28),
};
check('الصباح ٢٣ ذكر (باب ٢٧ من غير ٩٧)', lists.morning.length === 23);
check('المساء ٢١ ذكر (باب ٢٧ من غير ٩٣ و٩٤ و٩٥)', lists.evening.length === 21);
check(
  'بعد الصلاة ٨ أذكار (٦٦ لـ ٧٣)',
  lists.afterPrayer.join() === '66,67,68,69,70,71,72,73',
);
check('النوم ١٣ ذكر (باب ٢٨)', lists.sleep.length === 13);

// Feature 7: the reminder type of each item, for the S16 type switches (specs/007 data-model.md).
const TYPE_KEYS = {
  عامة: 'general',
  'تسبيح وتحميد': 'tasbih',
  استغفار: 'istighfar',
  'الصلاة على النبي': 'salawat',
};
const general = reminders.items.map(item => ({
  id: item.id,
  text: item.text,
  hisnNumber: item.hisn_number,
  count: dhikr(item.hisn_number) ? dhikr(item.hisn_number).count : 0,
  type: TYPE_KEYS[item.type] || '',
}));
check('عامة ٣١ ذكر', general.length === 31);
check(
  'كل ذكر في عامة نوعه من الأنواع الأربعة (١٣ / ٨ / ٧ / ٣)',
  general.every(g => g.type) &&
    ['general', 'tasbih', 'istighfar', 'salawat']
      .map(t => general.filter(g => g.type === t).length)
      .join() === '13,8,7,3',
);
check(
  'كل ذكر في عامة رقمه موجود في حصن المسلم',
  general.every(g => g.count >= 1),
);
check(
  'أرقام عامة مش متكررة',
  new Set(general.map(g => g.id)).size === general.length,
);

const prayerOnly = {
  72: { prayers: ['fajr', 'maghrib'], label: 'بعد الفجر والمغرب' },
  73: { prayers: ['fajr'], label: 'بعد الفجر' },
};

// ---- Sebha phrases (FR-003): exact substrings of the cited dhikr ----
const phraseRows = [];
function phrase(text, from, where) {
  const source = dhikr(from);
  const ok = Boolean(source) && source.text.includes(text);
  phraseRows.push({ where, text, from, ok });
  if (!ok)
    failures.push(`sebha phrase not in dhikr ${from} (${where}): ${text}`);
}
sebhaFile.free.forEach((p, i) => phrase(p.text, p.from, `السبحة ${ar(i + 1)}`));
for (const [n, seq] of Object.entries(sebhaFile.sequences)) {
  seq.steps.forEach((s, i) =>
    phrase(s.text, Number(n), `${ar(n)} خطوة ${ar(i + 1)}`),
  );
}
check('٤ أذكار في السبحة', sebhaFile.free.length === 4);
check(
  'كل جملة في السبحة جزء حرفي من نص الذكر بتاعها',
  phraseRows.every(r => r.ok),
);
check(
  'ترتيب ٦٩: ٣٣ و٣٣ و٣٣ و١',
  sebhaFile.sequences['69'].steps.map(s => s.target).join() === '33,33,33,1',
);
check(
  'ترتيب ١٠٦: ٣٣ و٣٣ و٣٤',
  sebhaFile.sequences['106'].steps.map(s => s.target).join() === '33,33,34',
);

if (failures.length) {
  console.error(
    'build-adhkar: checks failed, nothing written:\n- ' + failures.join('\n- '),
  );
  process.exit(1);
}

// ---- Write the app file ----
// LF-normalized, so a Windows checkout with CRLF gives the same value as CI.
const sourceSha256 = crypto
  .createHash('sha256')
  .update(hisnRaw.replace(/\r\n/g, '\n'))
  .digest('hex');
const out = {
  note: 'Generated by scripts/build-adhkar.js from data/hisn_almuslim.json, data/azkar_notifications.json, data/hisn-groups.json and data/sebha.json. Do not edit.',
  sourceSha256,
  adhkar: adhkar.map(a => ({
    number: a.number,
    chapter: a.chapter,
    text: a.text,
    count: a.count,
    reference: a.reference,
  })),
  chapters: chapters.map(c => ({
    number: c.number,
    name: c.name,
    adhkar: byChapter.get(c.number),
  })),
  groups: groups.map(g => ({ name: g.name, chapters: g.chapters })),
  chips: chips.map(c => ({ label: c.label, chapter: c.chapter })),
  lists,
  general,
  prayerOnly,
  sebha: { free: sebhaFile.free, sequences: sebhaFile.sequences },
};
const outPath = path.join(ROOT, 'src/adhkar/data/adhkar.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(out) + '\n');

// ---- Write the review report ----
function adhkarWords(n) {
  if (n === 1) return 'ذكر واحد';
  if (n === 2) return 'ذكران';
  return n <= 10 ? `${ar(n)} أذكار` : `${ar(n)} ذكر`;
}
const name = n => chapters[n - 1].name;
const L = [];
L.push('# مراجعة أبواب حصن المسلم والسبحة');
L.push('');
L.push(
  'الملف ده متولّد من `scripts/build-adhkar.js`، ماتعدّلوش بإيدك. التعديل بيتعمل في `data/hisn-groups.json` أو `data/sebha.json` وبعدين السكريبت يتشغّل تاني.',
);
L.push('');
L.push(`- المصدر: \`${HISN_PATH}\`، SHA-256 \`${sourceSha256}\``);
L.push(`- ${ar(132)} باب و${ar(267)} ذكر، و${ar(16)} مجموعة.`);
L.push(
  '- كل باب في المجموعة اللي بتناسب موضوعه، وعدد أبواب كل مجموعة بييجي من التوزيع ده (مش من التصميم).',
);
L.push('');
L.push('## المجموعات');
groups.forEach((g, i) => {
  L.push('');
  L.push(`### ${ar(i + 1)}. ${g.name} (${ar(g.chapters.length)} باب)`);
  L.push('');
  L.push('| الباب | الاسم | الأذكار |');
  L.push('|---|---|---|');
  for (const c of g.chapters) {
    L.push(
      `| ${ar(c)} | ${name(c)} | ${adhkarWords(byChapter.get(c).length)} |`,
    );
  }
});
L.push('');
L.push('## الأكثر استخداماً');
L.push('');
L.push('| الاختصار | الباب |');
L.push('|---|---|');
for (const c of chips)
  L.push(`| ${c.label} | ${ar(c.chapter)} · ${name(c.chapter)} |`);
L.push('');
L.push('## القوائم');
L.push('');
L.push('| التبويب | العدد | الأذكار |');
L.push('|---|---|---|');
L.push(
  `| الصباح | ${ar(lists.morning.length)} | ${lists.morning
    .map(ar)
    .join('، ')} |`,
);
L.push(
  `| المساء | ${ar(lists.evening.length)} | ${lists.evening
    .map(ar)
    .join('، ')} |`,
);
L.push(
  `| بعد الصلاة | ${ar(lists.afterPrayer.length)} | ${lists.afterPrayer
    .map(ar)
    .join('، ')} (٧٢ بعد الفجر والمغرب، ٧٣ بعد الفجر) |`,
);
L.push(
  `| النوم | ${ar(lists.sleep.length)} | ${lists.sleep.map(ar).join('، ')} |`,
);
L.push(
  `| عامة | ${ar(general.length)} | ${general
    .map(g => ar(g.hisnNumber))
    .join('، ')} |`,
);
L.push('');
L.push('## جمل السبحة');
L.push('');
L.push(
  'كل جملة منقولة حرفياً من نص الذكر بتاعها في الكتاب (مش من كتابة التصميم)، وبتبدأ من أول الكلمة من غير «وَ» اللي قبلها.',
);
L.push('');
L.push('| المكان | الجملة | من الذكر |');
L.push('|---|---|---|');
for (const r of phraseRows)
  L.push(`| ${r.where} | ${r.text} | ${ar(r.from)} ✅ |`);
L.push('');
for (const n of [69, 106]) {
  L.push(`- نص الذكر ${ar(n)}: ${dhikr(n).text}`);
}
L.push('');
L.push('## الفحوصات');
L.push('');
for (const c of checks) L.push(`- ${c.ok ? '✅' : '❌'} ${c.label}`);
L.push('');
fs.writeFileSync(path.join(ROOT, 'data/hisn-groups-report.md'), L.join('\n'));

console.log(
  `build-adhkar: wrote src/adhkar/data/adhkar.json and data/hisn-groups-report.md (${checks.length} checks passed)`,
);
