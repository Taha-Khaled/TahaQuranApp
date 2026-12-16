# Research: Mushaf & bookmarks

Decisions for [plan.md](./plan.md). Facts marked "checked" were verified on 2026-12-16 by
downloading the files.

## R1. Text source: the Complex's Hafs package, version 3.0

**Decision**: Use `https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip` (Complex fonts page,
`/fonts`), pinned by SHA-256 `db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29`.
It holds `hafs-3.0/KFGQPC Hafs V30.ttf` and `hafs-3.0/KFGQPC Hafs V30.docx` (SHA-256
`6e54d8811c82d586fadc1558fede6170954508ec2456db52fe545646d6515676`). The .docx is the Complex's own
Hafs text for this font (checked): 342 paragraphs, 114 surah titles («سُورَةُ البَقَرَةِ»), a
basmala paragraph before each surah except Al-Fatiha (its basmala is ayah ١) and At-Tawbah (112
basmala paragraphs), and exactly 6236 ayahs, each ending with a no-break space, U+06DD (end of
ayah) and its Arabic-Indic number, which the font draws as the ayah-end ornament. It also has 199
«۞» (hizb-quarter) and 15 «۩» (sajda) marks. Every character of the text has a glyph in the font
(checked).

**Rationale**: The owner chose the Complex's official text published with the font (the font is
built for that encoding), and chose 3.0 after the comparison below. The package has no JSON, so the
.docx is the official file.

**Comparison with 2.2** (`hafs-2.2.zip`, SHA-256 `b5cf0666…71b23`; checked 2026-12-16, owner's
rule: switch to 3.0 if the license is the same and nothing is missing or broken):

- License: the EULA (name ID 13) and copyright (name ID 0) in both fonts are identical.
- Structure: identical: 114 titles (same text), 112 basmala paragraphs (none for 1 and 9), 6236
  ayahs with the same count per surah, 199 «۞», 15 «۩», 342 paragraphs.
- Ayah end: 2.2 has no-break space + number; 3.0 adds U+06DD before the number in all 6236.
- Ayah text: 2715 ayahs identical, 3521 differ, in 7 kinds of change only:
  - open tanween moved to the standard Unicode code points: U+0657 → U+08F0 (2901), U+0656 →
    U+08F2 (1935), U+065E → U+08F1 (1807); same marks, standard encoding;
  - 11:41 «مَجۡر۪ىٰهَا»: the imala mark U+06EA → U+065C;
  - 27:20 and 36:22 «مَالِيَ» → «مَا لِيَ» (a space between the two words);
  - 35:43 «ٱلسَّيِّئُ» (second one): U+0626 → U+064A U+0654 (yeh + hamza above);
  - 52:37 «ٱلۡمُصَۣيۡطِرُونَ»: small seen above U+06DC → small seen below U+06E3.
- Fonts: 2.2 `UthmanicHafs_V22.ttf` («KFGQPC HAFS Uthmanic Script», Version 2.2); 3.0
  «KFGQPC Hafs V3», Version 3.0. Each covers every character of its own text.

**Alternatives considered**: 2.2 (above; the owner first asked for version 2, then for 3.0 if the
check passed). Third-party JSON (quran-json, quranenc): replaced by the owner. A Complex JSON
(`hafsData`) is not offered on the current site.

**Text license (owner approved)**: the .docx carries no separate text license; the font's EULA
(R3) is the only license in the package. `licenses/data/KFGQPC-Hafs-text.md` records the text as
"published by KFGQPC with the font, used unmodified", with the zip URL and checksums.

## R2. Juz, hizb, surah names and types

**Decision**: Juz and hizb starts from Tanzil `https://tanzil.net/res/text/metadata/quran-data.js` (Quran Metadata ver 1.0, © 2008-2009
Tanzil, Creative Commons Attribution 3.0), pinned by SHA-256
`9e9930c592aaa34b5c7a79ff4e99ffdc782263a266090bfe2c49e4ed4bac4ca4` (checked): `Juz` (30 starts) and
`HizbQaurter` (240 starts; hizb N starts at quarter 4N−3). The build cross-checks: Tanzil's ayah
counts per surah equal the counts in the Complex text (must match, else the build fails), and lists which quarter starts begin
with «۞» in the Complex text (240 quarters, 199 marks: the report shows the unmarked ones for the
owner; the text is never "fixed").

Surah display names come from the Complex titles with the word «سُورَةُ» removed and the marks
removed (build time only, for UI labels such as «سورة إبراهيم»; never for mushaf text). Tanzil's
names are not used (it writes «ابراهيم»).

Makki/Madani (owner approved): Tanzil's `type` with a small hand-written override file
(`data/quran-overrides.json`) that follows the Madinah mushaf where Tanzil differs; the owner
reviews the generated report (names and types) before merge. Checked at build time (T006): Tanzil's
28 Madani surahs (2, 3, 4, 5, 8, 9, 13, 22, 24, 33, 47, 48, 49, 55, 57–66, 76, 98, 99, 110) are
the Madinah mushaf's list, so the file holds no overrides; it stays as the place for one if needed.

**Rationale**: The Complex .docx has no juz, hizb or type data (checked); the owner allowed Tanzil
for juz/hizb only. Names from the Complex titles keep the Complex as the reference.

**Alternatives considered**: hizb from «۞» marks alone: they mark quarters, and juz/hizb starts
carry no mark in the text, so the count (199) cannot give 60 hizbs reliably.

## R3. Font and its license

**Decision**: Bundle `KFGQPC Hafs V30.ttf` (family «KFGQPC Hafs V3», Version 3.0, SHA-256
`c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a`, checked) unchanged, as
`android/app/src/main/res/font/kfgqpc_hafs_v30.ttf`, fetched by `scripts/fetch-fonts.sh`
from the pinned zip and committed like the other fonts. The license is the EULA embedded in the
font (name ID 13, checked): free use, copy and distribution; no selling, modifying, reverse
engineering. It is written verbatim to `licenses/fonts/KFGQPC-Hafs-EULA.txt` by the script (read
from the font, so it cannot drift).

**Rationale**: The app is free and the font is used unchanged, which the EULA allows.

**Alternatives considered**: the 2.2 font (R1 comparison).

## R4. Where text is laid out and drawn: native

**Decision**: Line breaking, pagination and drawing of mushaf pages happen in Kotlin with Android's
`StaticLayout` and the bundled font, in a Fabric view `TahaMushafView`. JavaScript never measures
or renders the mushaf text; it gets page counts and first ayahs.

**Rationale**: Pages must fit exactly (FR-007) and the page JS shows must be the page that was
measured. Measuring in one place and drawing in another (for example native measuring and React
Native `<Text>` drawing) risks different line breaks (different break strategy, padding or
justification) and overflowing pages. React Native's own `onTextLayout` needs every page rendered
to measure it, which is far too slow for 6236 ayahs.

**Alternatives considered**: JS pagination by character estimates (wrong for Uthmani marks and
ligatures); measuring through a hidden `<Text>` (slow, async per page); precomputed pages at build
time (screen width and font size vary per phone).

## R5. Pagination algorithm and speed

**Decision**:

1. The text is laid out as blocks in order: for each surah, a title block, a basmala block (not for
   Al-Fatiha and At-Tawbah), and one body paragraph (its ayahs joined by a space, each ayah ending
   with its no-break space, U+06DD and number). Block text is taken from the data exactly.
2. Line breaking per surah body uses `StaticLayout` with `BREAK_STRATEGY_SIMPLE`, no hyphenation,
   `JUSTIFICATION_MODE_INTER_WORD` (API 26+), `includeFontPadding=false`, fixed line height from the
   font size. The 114 bodies are independent, so they are broken **in parallel** on a fixed thread
   pool (cores − 1, at least 2) in the background. Only line start offsets and heights are kept
   (int arrays), not the layouts.
3. Packing is a single sequential pass over all blocks' line heights into pages of the reading
   area's height: O(lines), a few milliseconds. A title or basmala block is never left alone at the
   bottom of a page (it moves to the next page with the first body line).
4. The result is two int arrays and one flag array: `pageStartLine[]`, `pageFirstAyah[]` (global
   ayah index 0–6235 of the first ayah on each page, counting an ayah that continues from the
   previous page) and `pageStartsInsideAyah[]` (true when the page's first line continues that ayah).
5. Every jump to an ayah (surah, juz, hizb, bookmark, «كمّل القراءة», size change) opens the page
   where the ayah **starts** (owner, 2026-12-16): `pageOfAyahStart(x)` = binary search for the last
   page p with `pageFirstAyah[p] ≤ x`, then step back while `pageFirstAyah[p] == x` and
   `pageStartsInsideAyah[p]` (the few pages one long ayah spans). O(log pages), done in native code
   only. JS never holds the arrays: jumps go
   through the view's `target`, and `onPageChange` carries `firstAyah` and `nextFirstAyah` for the
   bookmark button (so JS never needs the reading box size to match native).
6. Cache: the arrays are stored in a file keyed by (font size px, reading width px, reading height
   px, line height, font SHA, text SHA); the last 4 keys are kept. Opening the reader at a known
   key is instant. After a size change, the neighbouring sizes (±2) are computed in the background.
7. Simple breaking is used because greedy breaking of a page's own text, started at a line start,
   gives the same lines as breaking the whole paragraph; that lets a page be drawn by laying out
   only its own text (R6). A debug check compares the line count.

**Target and gate**: full pagination ≤ 700 ms at size 26 and ≤ 1 s at size 44 on the owner's
mid-range phone (parallel). An early device check (before the UI work) measures it on the phone;
if it is slower, the fallbacks are: (a) paginate from the target surah outwards and show «صفحة ٤١»
with «من …» until the total is known; (b) keep more cached sizes.

**Alternatives considered**: `BREAK_STRATEGY_HIGH_QUALITY` (nicer breaks, but re-breaking a page
alone would not match the whole-paragraph breaks, and it is slower); one `StaticLayout` for the
whole Quran (single thread, large memory); a page per surah start (not in the spec; the spec allows
two surahs on one page).

## R6. Page turning: one native pager

**Decision**: `TahaMushafView` is a `ViewPager2` (RecyclerView inside) with `layoutDirection=RTL`
so page 1 is rightmost and the next page is to the left (FR-008). Each page item is a small custom
view that builds a `StaticLayout` for that page's text range only (a few hundred characters) and
draws it, plus title boxes and basmala lines, on `onDraw`. ViewPager2 keeps one page ahead and one
behind (`offscreenPageLimit=1`), so the next page is already drawn when the swipe starts. JS gets
`onPageChange` events with the page, the total and the first ayah.

**Rationale**: Text is already native (R4); a native pager avoids sending ~1000 page items through
the JS list, keeps swipes on the UI thread, and gives correct RTL paging.

**Alternatives considered**: horizontal `FlatList` with `pagingEnabled` (each page a JS item holding
a native page view): more JS work per swipe and known RTL horizontal-scroll offset bugs on Android;
`react-native-pager-view`: renders every page as a JS child, not virtualised.

## R7. Size change keeps the ayah

**Decision**: On «أ+»/«أ−» JS reads the current page's first ayah, sets the new size, and passes
`targetAyah` with a request id. Native looks up the new pagination (cache or compute), then jumps
to the page that holds that ayah without animation and emits `onPageChange`. While computing, the
old page stays on screen with a small progress line in the page area; there is no blank page.

## R8. Storing position, bookmarks and size

**Decision**: A new MMKV record `mushaf` (separate key from `settings`): `{ size, position,
bookmarks[] }`, read synchronously at start, saved on change, same `useSyncExternalStore` pattern
as `src/settings/store.ts`. Position is written on page change, debounced 500 ms, and on app
background. Ayahs are stored as `{ surah, ayah }`.

**Rationale**: Small data, read on Home's first frame for the «كمّل القراءة» card; MMKV is already
used.

## R9. Data files

**Decision**: `scripts/build-quran.js` (run by hand, like `build-places.js`) downloads the pinned
zip and Tanzil file into `.cache/`, checks their SHA-256, reads the .docx (`word/document.xml`) and
writes:

- `android/app/src/main/assets/mushaf/hafs-v30.json`: the text for native code (blocks: titles,
  basmalas, ayah strings exactly as in the .docx).
- `src/mushaf/data/meta.json`: what JS needs (surahs: number, name, type, ayah count, first global
  ayah; juz and hizb first ayahs). No ayah text in JS.
- `data/quran-report.md`: the owner's review copy (names, types with overrides marked, juz and
  hizb starts, cross-check results, source checksums).

A Jest test (SC-001) re-reads the cached .docx when present and compares every ayah string with
the asset byte for byte; in CI (no cache) it checks counts, order and the recorded text SHA.

## R10. Hidden Release 2 parts

**Decision**: The «قراءة | استماع» switch, the S03 speaker button and the mini player are simply
not rendered (no flags). Release 2 adds them.

## R11. Tests

- Jest: meta data (114, 6236, 30, 60, order), ayah index maths, page lookup binary search, store
  (position, bookmarks toggle per page, size limits), bookmark age copy, index and bookmarks
  components, the reader screen with a mocked native view.
- JUnit (CI `:app:testDebugUnitTest`): the packing pass with fake line heights (title never alone,
  page first ayah, continued ayah), cache key, binary search.
- Device (quickstart): the timing check first, then smooth turns, size changes, dark mode,
  TalkBack.
