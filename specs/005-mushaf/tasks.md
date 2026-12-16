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

- [X] T001 Add `androidx.viewpager2:viewpager2` (pinned stable version, Apache-2.0) to `android/app/build.gradle` dependencies (research R6)
- [X] T002 [P] Extend `scripts/fetch-fonts.sh`: download `https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip` to `.cache/quran/v30.zip` (the same file `scripts/render-quran-changes.js` uses), check SHA-256 `db6329e4…95c29` (full value in research R1), extract `hafs-3.0/KFGQPC Hafs V30.ttf` with `unzip -p`, check its SHA-256 `c9dd7e71…eec47a`, write it unchanged as `android/app/src/main/res/font/kfgqpc_hafs_v30.ttf`; then read the font's name table (ID 13, platform 3) with an inline `node -e` and write it verbatim to `licenses/fonts/KFGQPC-Hafs-EULA.txt` (research R3); update the header comment ("feature 5 adds it" → describes the Complex font)
- [X] T003 [P] Write `licenses/data/KFGQPC-Hafs-text.md` (text "published by KFGQPC with the font, used unmodified", zip URL, zip/.docx SHA-256, version 3.0; research R1) and `licenses/data/Tanzil.md` (Tanzil Quran Metadata ver 1.0, URL, SHA-256, CC BY 3.0 attribution text; used for juz/hizb starts and surah types only; research R2); add both and the EULA to `licenses/fonts/README.md` / the licenses index; the license files name the font by its own family name «KFGQPC Hafs V3» and note that the spec calls it «KFGQPC Uthmanic Hafs» (version 3.0)
- [X] T004 [P] Add icons from the S02, S03, S40 HTML in `docs/design/` to `src/ui/iconPaths.ts`: bookmark outline, bookmark filled, close «×», gear (if missing), the surah-number diamond; reuse existing ones where present

## Phase 2: Foundational (blocks every user story)

### 2A. Data (owner reviews before 2B ends)

- [X] T005 `scripts/render-quran-changes.js` (run by hand, needs `unzip` and Edge or Chrome): renders the five 2.2 → 3.0 word changes with each version's own font into `data/quran-report/v30-<surah>-<ayah>.png` for the owner's check against the printed mushaf; listed in `CLAUDE.md` (done 2026-12-16; reproduces the committed images byte for byte)
- [X] T006 Write `data/quran-overrides.json`: `{ "types": { "<surah>": "makki" | "madani" } }` for surahs where Tanzil's type differs from the Madinah mushaf (list each with a one-line reason), research R2. Done: Tanzil's 28 Madani surahs equal the Madinah mushaf's, so `types` is empty
- [X] T007 Write `scripts/build-quran.js` (run by hand, like `scripts/build-places.js`; needs `unzip`): download the pinned zip to `.cache/quran/v30.zip` and `https://tanzil.net/res/text/metadata/quran-data.js` to `.cache/quran/`, check both SHA-256 (research R1, R2), extract `word/document.xml` from `hafs-3.0/KFGQPC Hafs V30.docx`, split paragraphs (`</w:p>`, concatenated `<w:t>` runs, XML entities decoded), group by title paragraphs starting with «سُورَةُ», take a basmala paragraph (no Arabic-Indic digits) right after a title, and split the body into ayahs that end with no-break space + U+06DD + Arabic-Indic number; fail the build unless 114 surahs, 6236 ayahs, numbers 1…N per surah, 112 basmalas (none for 1 and 9), and Tanzil's per-surah counts equal the Complex counts. Writes:
  - `android/app/src/main/assets/mushaf/hafs-v30.json` with `data-model.md` «Mushaf text asset».`source`, `.textSha256`, `.surahs[]` (114, in order), `.surahs[].title`, `.surahs[].basmala`, `.surahs[].ayahs[]` (strings byte-identical to the .docx; `textSha256` = SHA-256 of the serialized `surahs`)
  - `src/mushaf/data/meta.json` with `data-model.md` «Mushaf metadata».`surahs[]` (`n`, `name`, `type`, `ayahs`, `start`), `.juz[]`, `.hizb[]` (Tanzil quarter 4N−3), `.totalAyahs`; `name` = Complex title without «سُورَةُ» and without marks (U+064B–U+065F, U+0670, U+06D6–U+06ED, U+08F0–U+08F2 removed; «ٱ» → «ا»), `type` = Tanzil type then `data/quran-overrides.json`
  - `data/quran-report.md` (owner's review copy): sources and checksums, the 114 names with title and derived name side by side, types with overrides marked, the 30 juz and 60 hizb starts as «سورة · آية», the 240 quarter starts with whether the text has «۞» there, and all cross-check results; it keeps the existing «فروق الكلمات بين 3.0 و2.2» section and its images in `data/quran-report/` unchanged
- [X] T008 Run `node scripts/build-quran.js` and `bash scripts/fetch-fonts.sh`; commit the font, EULA, asset, `meta.json` and report; add `scripts/build-quran.js` and the new data files to the tables in `CLAUDE.md`
- [X] T009 [P] Unit test `tests/unit/mushafText.test.ts` (SC-001): the asset has 114 surahs and 6236 ayahs, ayah ends run 1…N per surah, basmala `null` exactly for 1 and 9, `textSha256` equals the SHA-256 of `surahs` recomputed, and a pinned constant of that SHA (so any change fails). CI has no network, so there the byte check is indirect: the pinned SHA ties the asset to the output T008 built from the checksum-verified .docx. When `.cache/quran/v30.zip` exists (locally), the test re-extracts the .docx with `unzip -p` and compares every ayah string byte for byte; in CI that part is skipped with a log line, and T047 runs it locally before merge
- [X] T010 [P] Unit test `tests/unit/mushafMeta.test.ts`: `meta.json` has 114 surahs in order with `start` cumulative and Σ`ayahs` = `totalAyahs` = 6236; 30 juz and 60 hizb strictly increasing, juz[k] = hizb[2k]; spot checks «الحزب ٢» = Al-Baqarah 75, «الجزء ٣٠» = An-Naba 1, «الجزء ١٥» = Al-Isra 1; every `type` is `makki` or `madani`; names have no marks
- [X] T011 **Owner check**: the owner reads `data/quran-report.md` (names, types, overrides) and confirms the font file's SHA-256 against the Complex site; fix overrides and re-run T008 if needed

### 2B. Native pagination + timing debug screen → STOP

- [X] T012 [P] `mushaf/MushafText.kt`: load `assets/mushaf/hafs-v30.json` once (lazy, thread-safe), expose per-surah title, basmala, body string (ayahs joined by one space) and each ayah's start offset in the body plus its global index; the font from `R.font.kfgqpc_hafs_v30` via `ResourcesCompat.getFont`; strings never changed (contracts/native-mushaf.md «Rules»)
- [X] T013 `mushaf/Paginator.kt`: (1) line breaking: per surah body a `StaticLayout` (`BREAK_STRATEGY_SIMPLE`, `HYPHENATION_FREQUENCY_NONE`, `JUSTIFICATION_MODE_INTER_WORD`, `setIncludePad(false)`, RTL, fixed line height from the size) on a fixed pool of max(2, cores−1) threads, keeping only line start offsets (int arrays); title and basmala blocks as fixed-height blocks; (2) a pure packing function (no Android types) over the block/line height sequence into pages of the reading height: a title or basmala is never last on a page, returns `pageStartLine[]`, `pageFirstAyah[]` and `pageStartsInsideAyah[]` per research R5 and contracts/native-mushaf.md «Rules»; (3) `pageOfAyahStart` (binary search, then back over pages that continue the same ayah) used by every jump; sizes in dp converted with density, ignoring font scale. Done as `Paginator.kt` (Android) plus `PagePacking.kt` (the pure part, so JUnit runs it on the JVM) and `MushafEngine.kt` (text + paginator + cache, one work thread)
- [X] T014 `mushaf/PageCache.kt`: key = hash of (size px, width px, height px, line height px, font SHA, `textSha256`), file `files/mushaf/pages-<key>.bin` holding `pageStartLine[]`, `pageFirstAyah[]` and `pageStartsInsideAyah[]` per `data-model.md` «Native pagination cache», keep the last 4 files, in-memory copy of the current one
- [X] T015 [P] JUnit `android/app/src/test/java/app/taha/quran/mushaf/PaginatorTest.kt`: packing with fake heights (exact fit, title never last, basmala moves with its title, page starting mid-ayah has that ayah as first, page starting with a title has the next surah's ayah 1 as first), `pageOfAyahStart` on first/last/middle, `nextFirstAyah(p)` (= `pageFirstAyah[p+1]` + 1 when `pageStartsInsideAyah[p+1]`, 6236 on the last page, always > `pageFirstAyah[p]`), cache key changes with each input; the long-ayah case at size 44: one ayah's lines fill more than two pages (e.g. Al-Baqarah 282 at 44 dp), so pages p, p+1, p+2 all have it as first ayah with `pageStartsInsideAyah` false, true, true, and `pageOfAyahStart` returns p for it (not p+2), also when the ayah starts mid-page after another ayah; an invariant test (SC-003, FR-013, FR-020): for 20 seeded random sets of line heights, every font size 18–44 (step 2) and three reading heights, every ayah 0–6235 maps through `pageOfAyahStart` to the page that holds its first line
- [X] T016 Codegen spec `src/mushaf/NativeTahaMushaf.ts` with `warm` exactly as contracts/native-mushaf.md «Module» (JS never asks for page arrays), plus the temporary `debugTiming` of the contract (clears the cache, then paginates sizes 18, 26, 44 cold and again from cache, and times 1000 `pageOfAyahStart(6235)` lookups, all timed inside native); `mushaf/TahaMushafModule.kt` + `mushaf/TahaMushafPackage.kt` (background work on the T013 pool, results on the promise), registered in `MainApplication.kt`; mock all three in `jest.setup.ts`
- [X] T017 Temporary `src/mushaf/TimingDebugScreen.tsx` shown by the «القرآن» tab instead of the placeholder (in `src/navigation/RootNavigator.tsx`): a box sized like S03's reading area (window minus the S03 header and size bar heights from the design) measured with `onLayout`, a «ابدأ» button that calls `debugTiming` and shows per size: cold ms, cached ms, page count, and the lookup time per search (µs); plain Arabic labels, no design work
- [ ] T018 Push branch `005-mushaf`; the CI workflow `.github/workflows/android.yml` must be green (typecheck, lint, Jest, `:app:testDebugUnitTest`, APK). **STOP**: give the owner quickstart §0 steps and the pass marks (≤ 700 ms at 26, ≤ 1 s at 44 cold, ≤ 50 ms cached, lookup ≤ 1 ms). Continue only after the owner reports a pass; if it fails, report and propose the research R5 fallbacks

### 2C. Shared JS

The owner had no Android phone (2026-12-16): T018 stays open and the §0 timing check runs before the merge, in T047. Work continues without the gate. On 2026-12-17 the owner merged without a phone: T018 and T047 stay open and moved to the «Before Release 1» checklist in `CLAUDE.md`, to be done on a phone before publishing.

- [X] T019 [P] `src/mushaf/meta.ts`: typed `meta.json` (`data-model.md` «Mushaf metadata».`surahs[]`, `.juz[]`, `.hizb[]`), `toGlobal({surah, ayah})`, `fromGlobal(index)`, `juzOf(index)` (binary search on `juz`), `surahName(n)` («سورة …»), `typeLabel` («مكية» / «مدنية»); unit tests in `tests/unit/mushafMeta.test.ts` (extend T010)
- [X] T020 [P] `src/mushaf/pages.ts`: `bookmarksOnPage(bookmarks, firstAyah, nextFirstAyah)` using the two global indexes of the last `onPageChange` (contracts/native-mushaf.md; no page arrays in JS); unit tests `tests/unit/mushafPages.test.ts` (no bookmark, one, two on one page, last page with `nextFirstAyah` 6236; an ayah X that starts in the middle of a page and continues on two more pages: its bookmark is on the start page (range `[W, X+1)`) and on both continuing pages (range `[X, X+1)`); a bookmark on the ayah before X is not on X's continuing pages)
- [X] T021 `src/mushaf/store.ts` (MMKV key `mushaf`, `useSyncExternalStore` pattern of `src/settings/store.ts`): `data-model.md` «User data».`size` (default and fallback rules), `.position`, `.bookmarks[]` (`addedAt`, one per ayah, newest first), and `data-model.md` «User data».`AyahRef` (refs outside its ranges dropped on read); exports exactly contracts/navigation.md «Store»; `savePosition` debounced 500 ms and flushed on `AppState` background; `toggleBookmarkOnPage` per `data-model.md` «Bookmark toggle on a page»; unit tests `tests/unit/mushafStore.test.ts` (defaults, bad record, size clamp 18–44 even, toggle add/remove-all, remove, persistence across a reload)
- [X] T022 `src/navigation/QuranStack.tsx` with routes `QuranIndex` and `Mushaf` (contracts/navigation.md «Quran stack»), `QuranStackParamList` in `src/navigation/types.ts`, `Quran: NavigatorScreenParams<QuranStackParamList> | undefined` in `TabParamList`; wire it in `src/navigation/RootNavigator.tsx` like `PrayerStack`, with `onOpenSettings`
- [X] T023 The «القرآن» tab shows the Quran stack (T022); the timing screen moves off the tab to a hidden stack route `MushafTiming`, opened by a 3-second long press on the S02 title «القرآن الكريم» (owner, 2026-12-16: no phone yet, §0 runs before the merge). Removing the screen and `debugTiming` (TS spec, Kotlin, mock) moves to T047

**Checkpoint**: Jest and JUnit pass; the «القرآن» tab opens the Quran stack.

## Phase 3: User Story 1 — read page by page (P1) 🎯 MVP

**Goal**: open a surah and read RTL pages in the Complex font with title boxes, basmala and ayah numbers.

**Independent test**: quickstart steps 1–7.

- [X] T024 [P] [US1] Component test `tests/components/mushafScreen.test.tsx` with the native view mocked: opens at the route's ayah (passes `target` with the global index), header shows the surah of `firstAyah` and «الجزء N · صفحة P من T · اضغط على الاسم للتنقل» from `onPageChange`, tapping the name calls `navigation.push('QuranIndex')`; no speaker button or «قراءة | استماع» (FR-026), and no go-to-page, search, share, tafsir or recitation control (FR-011, FR-027: no element with those labels); plus `tests/components/quranNavigation.test.tsx` rendering `QuranStack` with the mocked view: open `Mushaf`, fire `onPageChange` page 5, tap the surah name, press back → the same reader instance is shown (the view's `target.request` unchanged, header still «صفحة ٥») (FR-010)
- [X] T025 [P] [US1] `mushaf/MushafPageView.kt`: draws one page: for its line range, builds `StaticLayout`s of only that page's text with the same parameters as T013 (debug assert: same line count), draws title boxes (fill, border, centred title text) and basmala lines, the page number at the bottom; colors from props; content description «صفحة P من T، سورة …، من آية N» (Arabic-Indic digits)
- [X] T026 [US1] `mushaf/TahaMushafView.kt` + `mushaf/TahaMushafViewManager.kt`: Fabric view wrapping `ViewPager2` (`layoutDirection` RTL, `offscreenPageLimit = 1`, RecyclerView adapter of `MushafPageView`), props and events exactly as contracts/native-mushaf.md «View» (`onLayoutState`; `onPageChange` with `firstAyah` and `nextFirstAyah` = first ayah that starts on a later page, after settle/jump/re-pagination; `nextFirstAyah` covered in `PaginatorTest.kt`), a new `target.request` jumps to `pageOfAyahStart(target.ayah)` (surah, juz, hizb, bookmark, «كمّل القراءة»), reading area = view size minus padding, pagination through `Paginator`/`PageCache` off the UI thread; register in `TahaMushafPackage.kt`
- [X] T027 [P] [US1] Codegen view spec `src/mushaf/TahaMushafViewNativeComponent.ts` (props and events of the contract); mock in `jest.setup.ts` as a plain `View` that exposes the props and lets tests fire `onPageChange`
- [X] T028 [US1] `src/mushaf/MushafScreen.tsx` (S03): header (surah name button → `navigation.push('QuranIndex')` so the reader stays mounted under it, juz/page line, bookmark button placeholder slot), the native view filling the page area with theme colors (light `#241A0D`, dark warm light; title box colors from S03/S03Dark in `docs/design/`), page state (`page`, `pageCount`, `firstAyah`, `nextFirstAyah`) from `onPageChange`, a thin progress line while `laying-out` over the old page
- [X] T029 [US1] `src/mushaf/QuranIndexScreen.tsx` first slice: «السور» list of 114 rows (number diamond, «سورة …», «مكية · ٧ آية»), each `navigate('Mushaf', { ayah: { surah, ayah: 1 } })`; test `tests/components/quranIndex.test.tsx` (114 rows, first/last row text, tap navigates)

**Checkpoint**: quickstart 1–7 on the phone.

## Phase 4: User Story 2 — font size keeps the ayah (P1)

**Goal**: «أ−»/«أ+» from 18 to 44 step 2, the reader stays on the first ayah, size saved.

**Independent test**: quickstart steps 8–11.

- [X] T030 [P] [US2] Extend `tests/components/mushafScreen.test.tsx`: value shows ٢٦, «أ+» → ٢٨ and `setSize`, disabled at 44 and 18, after a size change the view gets `target` = the old `firstAyah` with a new `request`; labels «كبّر الخط» / «صغّر الخط»
- [X] T031 [US2] Size bar in `src/mushaf/MushafScreen.tsx` («حجم الخط», «أ−» value «أ+», 48dp targets, disabled state); on change: read current `firstAyah`, `setSize`, pass `target` (research R7)
- [X] T032 [US2] Native: on `fontSize` change keep the old pages visible, re-paginate (cache or compute), jump to `pageOfAyahStart(target)` (the page where the ayah starts) without animation, emit `onPageChange`; then `warm` sizes ±2 in the background (`mushaf/TahaMushafView.kt`, research R5 step 6)

**Checkpoint**: quickstart 8–11.

## Phase 5: User Story 3 — continue reading (P1)

**Goal**: position saved by ayah; «كمّل القراءة» on the index and Home after the first page.

**Independent test**: quickstart step 12.

- [X] T033 [P] [US3] Component test `tests/components/continueCard.test.tsx`: hidden while `position` is `null`; index variant «سورة الكهف · آية ٧٥ · الجزء ١٥», Home variant «سورة الكهف · آية ٧٥»; tap calls the open handler with the position
- [X] T034 [US3] `src/mushaf/MushafScreen.tsx`: `savePosition(fromGlobal(firstAyah))` on every `onPageChange` (store debounces)
- [X] T035 [P] [US3] `src/mushaf/ContinueCard.tsx` (S02 / S01 card styles, two variants, Arabic-Indic digits, accessibility label)
- [X] T036 [US3] Show the card at the top of `src/mushaf/QuranIndexScreen.tsx` and in `src/screens/HomeScreen.tsx` (new prop `onContinueReading(ayah)`, wired in `RootNavigator.tsx` with `navigate('Tabs', { screen: 'Quran', params: { screen: 'Mushaf', params: { ayah } } })`); update `tests/components/HomeCard.test.tsx` if Home's props change

**Checkpoint**: quickstart 12.

## Phase 6: User Story 4 — surah, juz and hizb (P2)

**Goal**: the full S02 index: header, three tabs, juz rows with hizb buttons.

**Independent test**: quickstart steps 13–14.

- [X] T037 [P] [US4] Extend `tests/components/quranIndex.test.tsx`: header «القرآن الكريم» and «١١٤ سورة · ٣٠ جزء», gear opens Settings, no «قراءة | استماع»; «الأجزاء» shows 30 rows with «الكهف · آية ٧٥» style lines and «الحزب ١»…«الحزب ٦٠»; hizb 2 opens Al-Baqarah 75; `tab` param selects the tab
- [X] T038 [US4] `src/mushaf/QuranIndexScreen.tsx`: S02 header and gear, tabs «السور» | «الأجزاء» | «العلامات» (`Segmented` or the S02 tab style), «السور» selected by default or from `route.params.tab`
- [X] T039 [US4] Juz list in `src/mushaf/QuranIndexScreen.tsx`: 30 rows like surah rows (number, «الجزء N», first surah and ayah), two small hizb buttons under each, all `navigate('Mushaf', { ayah })` (FR-019, FR-020)

**Checkpoint**: quickstart 13–14.

## Phase 7: User Story 5 — bookmarks (P2)

**Goal**: header bookmark toggle; «العلامات» list with ages and «×».

**Independent test**: quickstart steps 15–18.

- [X] T040 [P] [US5] Unit tests `tests/unit/bookmarkAge.test.ts`: every step of FR-022 («النهارده», «امبارح», «من ٢ أيام»…«من ٦ أيام», «من أسبوع», «من أسبوعين», «من ٣ أسابيع», «من شهر», «من ٢ شهور»…) by calendar day on the phone's date, Arabic-Indic digits
- [X] T041 [P] [US5] `src/mushaf/age.ts` (`bookmarkAge(addedAt, now)`)
- [X] T042 [US5] Header bookmark button in `src/mushaf/MushafScreen.tsx`: filled when `bookmarksOnPage(bookmarks, firstAyah, nextFirstAyah)` from the last `onPageChange` is not empty, tap → `toggleBookmarkOnPage(firstAyah, nextFirstAyah)`; label «علامة على الصفحة، مضافة» / «مش مضافة»; extend `tests/components/mushafScreen.test.tsx`
- [X] T043 [US5] «العلامات» tab in `src/mushaf/QuranIndexScreen.tsx` (S40): rows newest first (bookmark icon, surah name, «آية N · الجزء N · <age>», «×» → `removeBookmark` at once), tap → `navigate('Mushaf', { ayah })`, «لسه مفيش علامات» when empty, the hint line always under the list (FR-022–FR-024); extend `tests/components/quranIndex.test.tsx`

**Checkpoint**: quickstart 15–18.

## Phase 8: Polish & cross-cutting

- [X] T044 [P] Accessibility pass on S02, S03, S40 and the card: Arabic labels, 48dp targets, TalkBack page swipe (FR-028, SC-007)
- [X] T045 [P] Light and dark check against the S02, S03, S40 PNGs in `docs/design/` (FR-029); mushaf text ignores the system font scale (FR-014)
- [X] T046 [P] Update `CLAUDE.md` («Where things are»: `src/mushaf/`, `app.taha.quran.mushaf`, `data/quran-*`, the new licenses; drop "The Quran text, mushaf font, page data also arrive with their features") and set `fonts.mushaf` in `docs/design/tokens.json` from «KFGQPC Uthmanic Hafs v2» to «KFGQPC Hafs V3 (Complex Hafs 3.0)»
- [ ] T047 Before the merge, on the owner's phone: quickstart §0 with the hidden timing screen (pass marks of T018; if it fails, report and propose the research R5 fallbacks), then remove `src/mushaf/TimingDebugScreen.tsx`, the `MushafTiming` route and its long press, and `debugTiming` (TS spec, Kotlin, mock); close T018. Then `npm run typecheck`, `npm run lint`, `npm test` (locally with `.cache/quran/v30.zip` present, so T009's full byte comparison runs; report its result to the owner); push; CI green; give the owner the full quickstart steps 1–20 for the phone test

## Dependencies & order

- Phase 1 → 2A → 2B → 2C (the owner's §0 pass, T018, moved to T047 before the merge) → US1 → US2 → US3 → US4 → US5 → Polish.
- T007 needs T006; T008 needs T002, T007; T009/T010 need T008; T012–T017 need T008 (asset and font).
- US2–US5 build on the US1 reader and index; US3's index card needs the T029 index; US5's list
  needs T038's tabs. Stories are tested one by one in this order on the phone.

## Parallel examples

- Setup: T002, T003, T004 together after T001.
- 2A: T009 and T010 together after T008.
- 2B: T012 and T015 together; T013 → T014 → T016 → T017.
- 2C: T019 and T020 together, then T021.
- US1: T024, T025, T027 together; then T026 → T028 → T029.
- US5: T040 and T041 together, then T042, T043.

## Implementation strategy

MVP = Phases 1–3 (data, timing gate, reader with the surah list). Then size (US2) and position
(US3), the other P1 stories, then the P2 index tabs and bookmarks. The owner tests on the phone at
the §0 gate and after the last phase; nothing is merged before that.
