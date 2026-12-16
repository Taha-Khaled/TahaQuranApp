---
description: "Task list for feature 005: Mushaf & bookmarks"
---

# Tasks: Mushaf & bookmarks

**Input**: design documents in `specs/005-mushaf/` ([plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/),
[quickstart.md](./quickstart.md))

**Tests**: included. SC-001 requires an automated text check (constitution II), and research R11
lists the Jest and JUnit tests.

**Format**: `[ID] [P?] [Story] Description`. `[P]` = can run in parallel (different files, no
dependency on an unfinished task). Kotlin paths are under
`android/app/src/main/java/app/taha/quran/mushaf/` (written `mushaf/…` below).

**Source version**: Complex Hafs **3.0** (research R1, owner decision 2026-12-16).

**Order (owner)**: data first (Phase 2A), then the timing debug screen (Phase 2B), then **stop for
the owner's phone test (quickstart §0)** before any UI work (Phase 2C onward).

## Phase 1: Setup

- [ ] T001 Add `androidx.viewpager2:viewpager2` (pinned stable version, Apache-2.0) to `android/app/build.gradle` dependencies (research R6)
- [ ] T002 [P] Extend `scripts/fetch-fonts.sh`: download `https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip` to `.cache/`, check SHA-256 `db6329e4…95c29` (full value in research R1), extract `hafs-3.0/KFGQPC Hafs V30.ttf` with `unzip -p`, check its SHA-256 `c9dd7e71…eec47a`, write it unchanged as `android/app/src/main/res/font/kfgqpc_hafs_v30.ttf`; then read the font's name table (ID 13, platform 3) with an inline `node -e` and write it verbatim to `licenses/fonts/KFGQPC-Hafs-EULA.txt` (research R3); update the header comment ("feature 5 adds it" → describes the Complex font)
- [ ] T003 [P] Write `licenses/data/KFGQPC-Hafs-text.md` (text "published by KFGQPC with the font, used unmodified", zip URL, zip/.docx SHA-256, version 3.0; research R1) and `licenses/data/Tanzil.md` (Tanzil Quran Metadata ver 1.0, URL, SHA-256, CC BY 3.0 attribution text; used for juz/hizb starts and surah types only; research R2); add both and the EULA to `licenses/fonts/README.md` / the licenses index
- [ ] T004 [P] Add icons from the S02, S03, S40 HTML in `docs/design/` to `src/ui/iconPaths.ts`: bookmark outline, bookmark filled, close «×», gear (if missing), the surah-number diamond; reuse existing ones where present

## Phase 2: Foundational (blocks every user story)

### 2A. Data (owner reviews before 2B ends)

- [ ] T005 Write `data/quran-overrides.json`: `{ "types": { "<surah>": "makki" | "madani" } }` for surahs where Tanzil's type differs from the Madinah mushaf (start with 13 Ar-Ra'd and 55 Ar-Rahman; list each with a one-line reason), research R2
- [ ] T006 Write `scripts/build-quran.js` (run by hand, like `scripts/build-places.js`; needs `unzip`): download the pinned zip and `https://tanzil.net/res/text/metadata/quran-data.js` into `.cache/`, check both SHA-256 (research R1, R2), extract `word/document.xml` from `hafs-3.0/KFGQPC Hafs V30.docx`, split paragraphs (`</w:p>`, concatenated `<w:t>` runs, XML entities decoded), group by title paragraphs starting with «سُورَةُ», take a basmala paragraph (no Arabic-Indic digits) right after a title, and split the body into ayahs that end with no-break space + U+06DD + Arabic-Indic number; fail the build unless 114 surahs, 6236 ayahs, numbers 1…N per surah, 112 basmalas (none for 1 and 9), and Tanzil's per-surah counts equal the Complex counts. Writes:
  - `android/app/src/main/assets/mushaf/hafs-v30.json` with `data-model.md` «Mushaf text asset».`source`, `.textSha256`, `.surahs[].title`, `.surahs[].basmala`, `.surahs[].ayahs[]` (strings byte-identical to the .docx; `textSha256` = SHA-256 of the serialized `surahs`)
  - `src/mushaf/data/meta.json` with `data-model.md` «Mushaf metadata».`surahs[]` (`n`, `name`, `type`, `ayahs`, `start`), `.juz[]`, `.hizb[]` (Tanzil quarter 4N−3), `.totalAyahs`; `name` = Complex title without «سُورَةُ» and without marks (U+064B–U+065F, U+0670, U+06D6–U+06ED, U+08F0–U+08F2 removed; «ٱ» → «ا»), `type` = Tanzil type then `data/quran-overrides.json`
  - `data/quran-report.md` (owner's review copy): sources and checksums, the 114 names with title and derived name side by side, types with overrides marked, the 30 juz and 60 hizb starts as «سورة · آية», the 240 quarter starts with whether the text has «۞» there, and all cross-check results; it keeps the existing «فروق الكلمات بين 3.0 و2.2» section and its images in `data/quran-report/` unchanged
- [ ] T007 Run `node scripts/build-quran.js` and `bash scripts/fetch-fonts.sh`; commit the font, EULA, asset, `meta.json` and report; add `scripts/build-quran.js` and the new data files to the tables in `CLAUDE.md`
- [ ] T008 [P] Unit test `tests/unit/mushafText.test.ts` (SC-001): the asset has 114 surahs and 6236 ayahs, ayah ends run 1…N per surah, basmala `null` exactly for 1 and 9, `textSha256` equals the SHA-256 of `surahs` recomputed, and a pinned constant of that SHA (so any change fails); when `.cache/hafs-3.0.zip` exists, re-extract the .docx with `unzip -p` and compare every ayah string byte for byte (skipped with a log line in CI)
- [ ] T009 [P] Unit test `tests/unit/mushafMeta.test.ts`: `meta.json` has 114 surahs in order with `start` cumulative and Σ`ayahs` = `totalAyahs` = 6236; 30 juz and 60 hizb strictly increasing, juz[k] = hizb[2k]; spot checks «الحزب ٢» = Al-Baqarah 75, «الجزء ٣٠» = An-Naba 1, «الجزء ١٥» = Al-Isra 1; every `type` is `makki` or `madani`; names have no marks
- [ ] T010 **Owner check**: the owner reads `data/quran-report.md` (names, types, overrides) and confirms the font file's SHA-256 against the Complex site; fix overrides and re-run T007 if needed

### 2B. Native pagination + timing debug screen → STOP

- [ ] T011 [P] `mushaf/MushafText.kt`: load `assets/mushaf/hafs-v30.json` once (lazy, thread-safe), expose per-surah title, basmala, body string (ayahs joined by one space) and each ayah's start offset in the body plus its global index; the font from `R.font.kfgqpc_hafs_v30` via `ResourcesCompat.getFont`; strings never changed (contracts/native-mushaf.md «Rules»)
- [ ] T012 `mushaf/Paginator.kt`: (1) line breaking: per surah body a `StaticLayout` (`BREAK_STRATEGY_SIMPLE`, `HYPHENATION_FREQUENCY_NONE`, `JUSTIFICATION_MODE_INTER_WORD`, `setIncludePad(false)`, RTL, fixed line height from the size) on a fixed pool of max(2, cores−1) threads, keeping only line start offsets (int arrays); title and basmala blocks as fixed-height blocks; (2) a pure packing function (no Android types) over the block/line height sequence into pages of the reading height: a title or basmala is never last on a page, returns `pageStartLine[]` and `pageFirstAyah[]` per research R5 and contracts/native-mushaf.md «Rules»; (3) `pageOfAyah` binary search; sizes in dp converted with density, ignoring font scale
- [ ] T013 `mushaf/PageCache.kt`: key = hash of (size px, width px, height px, line height px, font SHA, `textSha256`), file `files/mushaf/pages-<key>.bin` holding `pageStartLine[]` and `pageFirstAyah[]` per `data-model.md` «Native pagination cache», keep the last 4 files, in-memory copy of the current one
- [ ] T014 [P] JUnit `android/app/src/test/java/app/taha/quran/mushaf/PaginatorTest.kt`: packing with fake heights (exact fit, title never last, basmala moves with its title, page starting mid-ayah has that ayah as first, page starting with a title has the next surah's ayah 1 as first), `pageOfAyah` on first/last/middle, cache key changes with each input
- [ ] T015 Codegen spec `src/mushaf/NativeTahaMushaf.ts` with `getPages` and `warm` exactly as contracts/native-mushaf.md «Module», plus a temporary `debugTiming(width: number, height: number): Promise<{ size: number; coldMs: number; cachedMs: number; pageCount: number }[]>` (clears the cache, then paginates sizes 18, 26, 44 cold and again from cache, timing inside native); `mushaf/TahaMushafModule.kt` + `mushaf/TahaMushafPackage.kt` (background work on the T012 pool, results on the promise), registered in `MainApplication.kt`; mock all three in `jest.setup.ts`
- [ ] T016 Temporary `src/mushaf/TimingDebugScreen.tsx` shown by the «القرآن» tab instead of the placeholder (in `src/navigation/RootNavigator.tsx`): a box sized like S03's reading area (window minus the S03 header and size bar heights from the design) measured with `onLayout`, a «ابدأ» button that calls `debugTiming`, then times 1000 JS binary searches of ayah 6235 on the returned `pageFirstAyah` (via `getPages(26,…)`), and shows per size: cold ms, cached ms, page count, and the lookup time per search; plain Arabic labels, no design work
- [ ] T017 Push; CI must be green (typecheck, lint, Jest, `:app:testDebugUnitTest`, APK). **STOP**: give the owner quickstart §0 steps and the pass marks (≤ 700 ms at 26, ≤ 1 s at 44 cold, ≤ 50 ms cached, lookup ≤ 1 ms). Continue only after the owner reports a pass; if it fails, report and propose the research R5 fallbacks

### 2C. Shared JS (after the owner's §0 pass)

- [ ] T018 [P] `src/mushaf/meta.ts`: typed `meta.json` (`data-model.md` «Mushaf metadata».`surahs[]`, `.juz[]`, `.hizb[]`), `toGlobal({surah, ayah})`, `fromGlobal(index)`, `juzOf(index)` (binary search on `juz`), `surahName(n)` («سورة …»), `typeLabel` («مكية» / «مدنية»); unit tests in `tests/unit/mushafMeta.test.ts` (extend T009)
- [ ] T019 [P] `src/mushaf/pages.ts`: `pageOfAyah(pageFirstAyah, index)` (binary search, 1-based page), `pageRange(pageFirstAyah, page)` (first ayah, next page's first ayah), `bookmarksOnPage(bookmarks, range)`; unit tests `tests/unit/mushafPages.test.ts` (first/last page, an ayah continuing over pages, two bookmarks on one page)
- [ ] T020 `src/mushaf/store.ts` (MMKV key `mushaf`, `useSyncExternalStore` pattern of `src/settings/store.ts`): `data-model.md` «User data».`size` (default and fallback rules), `.position`, `.bookmarks[]` (`addedAt`, one per ayah, newest first), `AyahRef` validation on read; exports exactly contracts/navigation.md «Store»; `savePosition` debounced 500 ms and flushed on `AppState` background; `toggleBookmarkOnPage` per `data-model.md` «Bookmark toggle on a page»; unit tests `tests/unit/mushafStore.test.ts` (defaults, bad record, size clamp 18–44 even, toggle add/remove-all, remove, persistence across a reload)
- [ ] T021 Remove the timing debug screen and `debugTiming` (TS spec, Kotlin, mock) from T015–T016; the «القرآن» tab shows the Quran stack (T022)
- [ ] T022 `src/navigation/QuranStack.tsx` with routes `QuranIndex` and `Mushaf` (contracts/navigation.md «Quran stack»), `QuranStackParamList` in `src/navigation/types.ts`, `Quran: NavigatorScreenParams<QuranStackParamList> | undefined` in `TabParamList`; wire it in `src/navigation/RootNavigator.tsx` like `PrayerStack`, with `onOpenSettings`

**Checkpoint**: Jest and JUnit pass; owner's §0 passed; the «القرآن» tab opens an empty stack.

## Phase 3: User Story 1 — read page by page (P1) 🎯 MVP

**Goal**: open a surah and read RTL pages in the Complex font with title boxes, basmala and ayah numbers.

**Independent test**: quickstart steps 1–7.

- [ ] T023 [P] [US1] Component test `tests/components/mushafScreen.test.tsx` with the native view mocked: opens at the route's ayah (passes `target` with the global index), header shows the surah of `firstAyah` and «الجزء N · صفحة P من T · اضغط على الاسم للتنقل» from `onPageChange`, tapping the name navigates to `QuranIndex`, no speaker button or «قراءة | استماع» (FR-026)
- [ ] T024 [P] [US1] `mushaf/MushafPageView.kt`: draws one page: for its line range, builds `StaticLayout`s of only that page's text with the same parameters as T012 (debug assert: same line count), draws title boxes (fill, border, centred title text) and basmala lines, the page number at the bottom; colors from props; content description «صفحة P من T، سورة …، من آية N» (Arabic-Indic digits)
- [ ] T025 [US1] `mushaf/TahaMushafView.kt` + `mushaf/TahaMushafViewManager.kt`: Fabric view wrapping `ViewPager2` (`layoutDirection` RTL, `offscreenPageLimit = 1`, RecyclerView adapter of `MushafPageView`), props and events exactly as contracts/native-mushaf.md «View» (`onLayoutState`, `onPageChange` after settle/jump/re-pagination), reading area = view size minus padding, pagination through `Paginator`/`PageCache` off the UI thread; register in `TahaMushafPackage.kt`
- [ ] T026 [P] [US1] Codegen view spec `src/mushaf/TahaMushafViewNativeComponent.ts` (props and events of the contract); mock in `jest.setup.ts` as a plain `View` that exposes the props and lets tests fire `onPageChange`
- [ ] T027 [US1] `src/mushaf/MushafScreen.tsx` (S03): header (surah name button, juz/page line, bookmark button placeholder slot), the native view filling the page area with theme colors (light `#241A0D`, dark warm light; title box colors from S03/S03Dark in `docs/design/`), page state from `onPageChange`, a thin progress line while `laying-out` over the old page
- [ ] T028 [US1] `src/mushaf/QuranIndexScreen.tsx` first slice: «السور» list of 114 rows (number diamond, «سورة …», «مكية · ٧ آية»), each `navigate('Mushaf', { ayah: { surah, ayah: 1 } })`; test `tests/components/quranIndex.test.tsx` (114 rows, first/last row text, tap navigates)

**Checkpoint**: quickstart 1–7 on the phone.

## Phase 4: User Story 2 — font size keeps the ayah (P1)

**Goal**: «أ−»/«أ+» from 18 to 44 step 2, the reader stays on the first ayah, size saved.

**Independent test**: quickstart steps 8–11.

- [ ] T029 [P] [US2] Extend `tests/components/mushafScreen.test.tsx`: value shows ٢٦, «أ+» → ٢٨ and `setSize`, disabled at 44 and 18, after a size change the view gets `target` = the old `firstAyah` with a new `request`; labels «كبّر الخط» / «صغّر الخط»
- [ ] T030 [US2] Size bar in `src/mushaf/MushafScreen.tsx` («حجم الخط», «أ−» value «أ+», 48dp targets, disabled state); on change: read current `firstAyah`, `setSize`, pass `target` (research R7)
- [ ] T031 [US2] Native: on `fontSize` change keep the old pages visible, re-paginate (cache or compute), jump to `pageOfAyah(target)` without animation, emit `onPageChange`; then `warm` sizes ±2 in the background (`mushaf/TahaMushafView.kt`, research R5 step 6)

**Checkpoint**: quickstart 8–11.

## Phase 5: User Story 3 — continue reading (P1)

**Goal**: position saved by ayah; «كمّل القراءة» on the index and Home after the first page.

**Independent test**: quickstart step 12.

- [ ] T032 [P] [US3] Component test `tests/components/continueCard.test.tsx`: hidden while `position` is `null`; index variant «سورة الكهف · آية ٧٥ · الجزء ١٥», Home variant «سورة الكهف · آية ٧٥»; tap calls the open handler with the position
- [ ] T033 [US3] `src/mushaf/MushafScreen.tsx`: `savePosition(fromGlobal(firstAyah))` on every `onPageChange` (store debounces)
- [ ] T034 [P] [US3] `src/mushaf/ContinueCard.tsx` (S02 / S01 card styles, two variants, Arabic-Indic digits, accessibility label)
- [ ] T035 [US3] Show the card at the top of `src/mushaf/QuranIndexScreen.tsx` and in `src/screens/HomeScreen.tsx` (new prop `onContinueReading(ayah)`, wired in `RootNavigator.tsx` with `navigate('Tabs', { screen: 'Quran', params: { screen: 'Mushaf', params: { ayah } } })`); update `tests/components/HomeCard.test.tsx` if Home's props change

**Checkpoint**: quickstart 12.

## Phase 6: User Story 4 — surah, juz and hizb (P2)

**Goal**: the full S02 index: header, three tabs, juz rows with hizb buttons.

**Independent test**: quickstart steps 13–14.

- [ ] T036 [P] [US4] Extend `tests/components/quranIndex.test.tsx`: header «القرآن الكريم» and «١١٤ سورة · ٣٠ جزء», gear opens Settings, no «قراءة | استماع»; «الأجزاء» shows 30 rows with «الكهف · آية ٧٥» style lines and «الحزب ١»…«الحزب ٦٠»; hizb 2 opens Al-Baqarah 75; `tab` param selects the tab
- [ ] T037 [US4] `src/mushaf/QuranIndexScreen.tsx`: S02 header and gear, tabs «السور» | «الأجزاء» | «العلامات» (`Segmented` or the S02 tab style), «السور» selected by default or from `route.params.tab`
- [ ] T038 [US4] Juz list in `src/mushaf/QuranIndexScreen.tsx`: 30 rows like surah rows (number, «الجزء N», first surah and ayah), two small hizb buttons under each, all `navigate('Mushaf', { ayah })` (FR-019, FR-020)

**Checkpoint**: quickstart 13–14.

## Phase 7: User Story 5 — bookmarks (P2)

**Goal**: header bookmark toggle; «العلامات» list with ages and «×».

**Independent test**: quickstart steps 15–18.

- [ ] T039 [P] [US5] Unit tests `tests/unit/bookmarkAge.test.ts`: every step of FR-022 («النهارده», «امبارح», «من ٢ أيام»…«من ٦ أيام», «من أسبوع», «من أسبوعين», «من ٣ أسابيع», «من شهر», «من ٢ شهور»…) by calendar day on the phone's date, Arabic-Indic digits
- [ ] T040 [P] [US5] `src/mushaf/age.ts` (`bookmarkAge(addedAt, now)`)
- [ ] T041 [US5] Header bookmark button in `src/mushaf/MushafScreen.tsx`: filled when `bookmarksOnPage` is not empty for the current page (`pageFirstAyah` from `getPages` for the current size), tap → `toggleBookmarkOnPage`; label «علامة على الصفحة، مضافة» / «مش مضافة»; extend `tests/components/mushafScreen.test.tsx`
- [ ] T042 [US5] «العلامات» tab in `src/mushaf/QuranIndexScreen.tsx` (S40): rows newest first (bookmark icon, surah name, «آية N · الجزء N · <age>», «×» → `removeBookmark` at once), tap → `navigate('Mushaf', { ayah })`, «لسه مفيش علامات» when empty, the hint line always under the list (FR-022–FR-024); extend `tests/components/quranIndex.test.tsx`

**Checkpoint**: quickstart 15–18.

## Phase 8: Polish & cross-cutting

- [ ] T043 [P] Accessibility pass on S02, S03, S40 and the card: Arabic labels, 48dp targets, TalkBack page swipe (FR-028, SC-007)
- [ ] T044 [P] Light and dark check against the S02, S03, S40 PNGs in `docs/design/` (FR-029); mushaf text ignores the system font scale (FR-014)
- [ ] T045 [P] Update `CLAUDE.md` («Where things are»: `src/mushaf/`, `app.taha.quran.mushaf`, `data/quran-*`, the new licenses; drop "The Quran text, mushaf font, page data also arrive with their features") and `docs/design/tokens.json` reference note if the mushaf font name is shown there
- [ ] T046 `npm run typecheck`, `npm run lint`, `npm test`; push; CI green; give the owner the full quickstart steps 1–20 for the phone test

## Dependencies & order

- Phase 1 → 2A → 2B → **owner §0 pass (T017)** → 2C → US1 → US2 → US3 → US4 → US5 → Polish.
- T006 needs T005; T007 needs T002, T006; T008/T009 need T007; T011–T016 need T007 (asset and font).
- US2–US5 build on the US1 reader and index; US3's index card needs the T028 index; US5's list
  needs T037's tabs. Stories are tested one by one in this order on the phone.

## Parallel examples

- Setup: T002, T003, T004 together after T001.
- 2A: T008 and T009 together after T007.
- 2B: T011 and T014 together; T012 → T013 → T015 → T016.
- 2C: T018 and T019 together, then T020.
- US1: T023, T024, T026 together; then T025 → T027 → T028.
- US5: T039 and T040 together, then T041, T042.

## Implementation strategy

MVP = Phases 1–3 (data, timing gate, reader with the surah list). Then size (US2) and position
(US3), the other P1 stories, then the P2 index tabs and bookmarks. The owner tests on the phone at
the §0 gate and after the last phase; nothing is merged before that.
