---
description: "Task list for feature 006: Adhkar, Hisn al-Muslim & sebha"
---

# Tasks: Adhkar, Hisn al-Muslim & sebha

**Input**: design documents in `specs/006-adhkar/` ([plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/),
[quickstart.md](./quickstart.md))

**Tests**: included. SC-001 needs an automated text check (constitution II), and counter resets are
pure logic that the constitution requires to be unit-tested.

**Format**: `[ID] [P?] [Story] Description`. `[P]` = can run in parallel (different files, no
dependency on an unfinished task).

**Order (owner)**: Setup, then the groups and sebha-phrase data and the review report (Phase 2A), then **stop for the
owner's review of `data/hisn-groups-report.md`** before anything that reads the groups or any screen
(Phase 2B onward). The privacy policy already covers favorites and counters on the phone: no change.

## Phase 1: Setup

- [ ] T001 [P] Write `licenses/data/Hisn-al-Muslim.md`: the book (title, author, hisnmuslim.com numbering), the author's condition (free distribution with no deletion, addition or change), and the two MIT sources YousefAsalya/Islamic-Pro-azkar-API (text) and asellam/HisnElMuslim (takhrij) with their full MIT notices and copyright lines; list it in the licenses index if one exists
- [ ] T002 [P] Add `<uses-permission android:name="android.permission.VIBRATE" />` to `android/app/src/main/AndroidManifest.xml` (research R6)
- [ ] T003 [P] Clipboard module (research R7, contracts/navigation.md «Native module»): `src/adhkar/NativeTahaClipboard.ts` (codegen spec, `copy(text: string): void`), `android/app/src/main/java/app/taha/quran/clipboard/TahaClipboardModule.kt` (`ClipboardManager.setPrimaryClip(ClipData.newPlainText("طه", text))`) and `TahaClipboardPackage.kt`, registered in `MainApplication.kt`; add the codegen entry like `TahaCalendar`; mock `copy` in `jest.setup.ts`
- [ ] T004 [P] Add the icons of S09, S35 and S10 from `docs/design/html/` to `src/ui/iconPaths.ts`: heart, heart filled, copy, reset (rotate arrow), check circle (if `check` differs); reuse `beads`, `book`, `gear`, `chevronDown`, `forward`, `check`

## Phase 2A: Groups data and review report (STOP after this phase)

- [ ] T005 Write `data/hisn-groups.json` (data-model.md «Hand-written input»: `groups[].name`, `groups[].chapters`, `chips[]`): the 16 groups in the S34 order with the design's names and counts, every chapter 1–132 placed by its subject (e.g. «الصلاة والوتر» = 16–26, 32, 33; «الأولاد والمرض» = 47–53), and the six chips
- [ ] T006 [P] Write `data/sebha.json` (data-model.md «Hand-written input: data/sebha.json»: `free[]`, `sequences["69"]`, `sequences["106"]`): every phrase copied exactly from the text of dhikr 69 or 106 in `data/hisn_almuslim.json`, not from the design's spelling
- [ ] T007 `scripts/build-adhkar.js` (research R1–R3): read `data/hisn_almuslim.json`, `data/azkar_notifications.json`, `data/hisn-groups.json`, `data/sebha.json`; check that every sebha phrase is an exact substring of the dhikr it cites; check 132 chapters / 267 adhkar, chapter `adhkar` counts, every chapter in exactly one group, the 16 group counts, chips point at real chapters, every reminder `hisn_number` exists; write `src/adhkar/data/adhkar.json` with exactly the fields of data-model.md «Generated» (`adhkar[].text` byte-identical, no `text_no_diacritics`; `lists.*`, `general[]` with `count` from Hisn, `prayerOnly`, `sebha`, `sourceSha256`) and `data/hisn-groups-report.md` (each group with its chapters: number, name, «ذكر واحد / ذكران / N أذكار / N ذكر»; the chips; list sizes 23/21/8/13/31; every sebha phrase beside the full text of its dhikr; the checks with pass marks); exit non-zero on any failed check; run it and commit both outputs
- [ ] T008 [P] `tests/unit/adhkarData.test.ts` (SC-001): every `adhkar[].text`, `count`, `reference` and `general[].text` equals the source files exactly; `sourceSha256` equals the SHA-256 of `data/hisn_almuslim.json` and a pinned constant; no field named `text_no_diacritics` or any undiacritized copy; list sizes 23, 21, 8, 13, 31 with the exact members of data-model.md (`lists.morning` excludes 97, `lists.evening` excludes 93, 94, 95); groups cover 1–132 once with the design counts; every `sebha` phrase is a substring of its dhikr's text; sequences 69 = [33,33,33,1] and 106 = [33,33,34]; `prayerOnly` 72 and 73
- [ ] T009 Update `CLAUDE.md` «Where things are» with `data/hisn-groups.json`, `data/sebha.json`, `data/hisn-groups-report.md`, `src/adhkar/data/adhkar.json`, `scripts/build-adhkar.js` and the new license file; push; CI green. **STOP**: ask the owner to review `data/hisn-groups-report.md`; continue only after the owner approves the groups and the sebha phrases (apply any corrections in `data/hisn-groups.json` or `data/sebha.json` and rerun T007)

## Phase 2B: Shared logic (after the owner's OK on the groups)

- [ ] T010 [P] `src/adhkar/data.ts`: typed access to `adhkar.json` (`dhikr(n)`, `chapter(n)`, `lists`, `general`, `groups`, `chips`, `sebhaFree`, `sequence(n)` from `sebha.sequences`, `prayerOnly(n)`, `nextChapter(n)`); screens never hold adhkar text in code
- [ ] T011 [P] `src/adhkar/period.ts` (research R4): `periodOf(now, yesterday, today, tomorrow)` → `{ dayStart, lastPrayer: { key, at }, defaultTab: 'morning' | 'evening', nextReset }` from `DayTimes`; `tests/unit/adhkarPeriod.test.ts`: before Fajr (day = yesterday's Fajr, last = yesterday's Isha, tab evening), at Fajr exactly, Fajr–Asr morning, after Asr evening, after Isha, a clock moved back, a city change that moves Fajr by minutes
- [ ] T012 [P] `src/adhkar/counting.ts`: `adhkarCount(n)` («ذكر واحد», «ذكران», «N أذكار» 3–10, «N ذكر» from 11), `chaptersCount(n)` («N باب»), Arabic digits; `tests/unit/adhkarCounting.test.ts`
- [ ] T013 `src/adhkar/record.ts` (data-model.md «User data»: `lists[key]`, `chapters`, `sequences[place]`, `sebha`, `favorites`, and the validity rule): types, defaults, validation of stored values, `isCurrent(set, periodStart)`, place → period mapping (`afterPrayer` and `afterPrayer:69` use `lastPrayer.at`, everything else `dayStart`); `tests/unit/adhkarRecord.test.ts` (expired sets read as zeros, broken values read as defaults, per-place independence)
- [ ] T014 `src/adhkar/store.ts` (contracts/navigation.md «Store»): MMKV record `adhkar` with the `useSyncExternalStore` pattern of `src/mushaf/store.ts`; `countDhikr(place, itemKey)`, `resetDhikr(place, itemKey)` (data-model.md «User data» `itemKey`), `advanceSequence`, `restartSequence`, `sebhaTap`, `sebhaReset`, `sebhaSelect`, `toggleFavorite`; every write sets `changedAt = now`; a write to an expired set starts from zeros; `tests/unit/adhkarStore.test.ts` (data-model.md «State transitions»: stop at count, sequence step/done, sebha round at 33 and total, favorites newest first and one per dhikr)
- [ ] T015 [P] `src/adhkar/haptics.ts` (15 ms tap/reset, 60 ms complete/round/step via `Vibration`) and `src/adhkar/copy.ts` (`copyDhikr(n, text)`: text + «\nحصن المسلم · N» in Arabic digits, `ToastAndroid` «اتنسخ» when `Platform.Version < 33`); tests in `tests/unit/adhkarCopy.test.ts`
- [ ] T016 `src/adhkar/usePeriod.ts`: the period for the saved city and prayer settings (existing `computeDay`), recomputed on focus, on app foreground and by a timer at `nextReset`
- [ ] T017 Navigation (contracts/navigation.md): `AdhkarStackParamList` in `src/navigation/types.ts`; `src/navigation/AdhkarStack.tsx` with `Adhkar`, `Sebha`, `Hisn`, `HisnChapter` (screens added by the stories; start with stubs); `src/navigation/RootNavigator.tsx` uses it for the «الأذكار» tab in place of the placeholder

## Phase 3: User Story 1 - Morning and evening adhkar (P1) 🎯 MVP

**Goal**: S09 with «الصباح»/«المساء», counting, reset, progress and S25.
**Independent test**: quickstart 1–5.

- [ ] T018 [US1] `src/adhkar/DhikrCard.tsx`: text (Amiri, full length, exact), «حصن المسلم · N», counter pill «done / count» or «تم», tap on text or counter counts (haptic), «المفضلة» (heart, wired in US5), «نسخ» (wired in US5), reset; no «مشاركة» (FR-007, FR-025); 48 dp targets and Arabic labels (FR-024); light/dark from the theme
- [ ] T019 [US1] `src/adhkar/AdhkarScreen.tsx` (S09): title «الأذكار», gear → Settings, «حصن المسلم» card («أذكار كل المواقف · ١٣٢ باب»), the five tabs (`Segmented` role tab, scrollable), progress bar «N من M», «السبحة» button, hint, `FlatList` of `DhikrCard` for the list; default tab from `usePeriod` unless `route.params.tab`; no bell (FR-004–FR-007)
- [ ] T020 [US1] `src/adhkar/AzkarDone.tsx` (S25) shown in place of the list when every dhikr of «الصباح» or «المساء» is complete: «تقبّل الله», the morning or evening sentence, «افتح السبحة», «راجع أذكار الصباح» / «راجع أذكار المساء» (shows the list until the next change or reset); evening text «خلّصت أذكار المساء النهارده. أذكار الصباح هتوصلك بعد صلاة الفجر.» (FR-011)
- [ ] T021 [US1] `tests/components/adhkarScreen.test.tsx`: default tab at 10:00 and 17:00, 23 and 21 cards, counting to «تم», reset, progress, S25 and «راجع», counters kept across remount and zero after Fajr, counters go to zero on screen when the clock passes Fajr while the screen stays open (spec edge case), no bell and no «مشاركة»

## Phase 4: User Story 2 - After prayer, sleep, «عامة» (P1)

**Goal**: the other three tabs, prayer-only adhkar and the order-mode button.
**Independent test**: quickstart 6–9.

- [ ] T022 [US2] `DhikrCard`: faded state with the label chip and «مش محسوب دلوقتي» for 72/73 when `prayerOnly` does not include `lastPrayer.key` (FR-009); sequence variant for 69/106 with the line («٣٣ × ٣ وبعدها مرة» / «٣٣ و٣٣ و٣٤») and «عدّ في السبحة» → `Sebha { sequence }`, «تم» when done (FR-008)
- [ ] T023 [US2] `AdhkarScreen`: «بعد الصلاة» (progress counts only active adhkar; a finished 69 sequence counts as done), «النوم», «عامة» (cards from `general[]`, «حصن المسلم · hisnNumber», count from Hisn); «بعد الصلاة» resets at each prayer time (FR-005, FR-010)
- [ ] T024 [US2] Tests in `tests/components/adhkarScreen.test.tsx`: after Dhuhr «٠ من ٦» with 72/73 faded, after Maghrib «٠ من ٧», after Fajr «٠ من ٨», reset at a new prayer, 13 sleep cards, 31 «عامة» cards with 91's count 100, 66/67 count 1, progress goes up by one when the 69 sequence finishes

## Phase 5: User Story 3 - Sebha (P1)

**Goal**: S10 and S37.
**Independent test**: quickstart 10–12 and 7.

- [ ] T025 [US3] `src/adhkar/SebhaScreen.tsx` free mode (S10): four chips from `sebhaFree` (book spelling, FR-003), the selected dhikr, the circle (whole circle is the tap target), «N» and «من ٣٣», hint with «المجموع النهارده N», «تصفير» (FR-012–FR-014)
- [ ] T026 [US3] Order mode (S37) in `SebhaScreen` when `route.params.sequence` is set: title line («تسبيح بعد الصلاة · حصن المسلم ٦٩» / «تسبيح قبل النوم · حصن المسلم ١٠٦»), step chips with counts and a check when done, current dhikr (step texts from `sebha.sequences`), «N من <count>», the auto-move hint, «ابدأ من الأول»; each tap also adds to today's total (FR-015)
- [ ] T027 [US3] `tests/components/sebhaScreen.test.tsx`: 40 taps → 7 and total 40 with one long vibration, per-dhikr counters, «تصفير» keeps the total, 20 rapid presses count 20, order mode steps and done, reset at Fajr

## Phase 6: User Story 4 - Hisn al-Muslim (P2)

**Goal**: S34 and S35.
**Independent test**: quickstart 13–14.

- [ ] T028 [US4] `src/adhkar/HisnScreen.tsx` (S34): header «حصن المسلم» and «١٣٢ باب · ٢٦٧ ذكر», «الأكثر استخداماً» chips, «الأبواب حسب الموقف» groups that open/close in place with chapter rows (number box, name, `adhkarCount`), the book credit; no search (FR-016, FR-017); the «المفضلة» section slot (filled in US5)
- [ ] T029 [US4] `src/adhkar/HisnChapterScreen.tsx` (S35): header with name and «حصن المسلم · باب N · <count>», hint, cards with number, «مرة واحدة» or counter (tapping the text or the counter counts), text, «الفضل والتخريج» + reference, actions; «الباب الجاي · N» card (`replace`), none after 132; counters in place `chapter` (FR-018); 69/106 use the sequence variant with `chapter:69` / `chapter:106`
- [ ] T030 [US4] `tests/components/hisnScreen.test.tsx`: chips and groups, opening «الأولاد والمرض» shows 47–53 with the right count words, chapter 49 cards (147 «مرة واحدة», 148 «٠ / ٧», tapping 148's text counts), «الباب الجاي» to 50, none on 132

## Phase 7: User Story 5 - Favorites and copy (P2)

**Goal**: hearts, «المفضلة» on S34, «نسخ».
**Independent test**: quickstart 15–16.

- [ ] T031 [US5] Wire the heart in `DhikrCard` to `toggleFavorite` (filled when favorite, same in every place); «المفضلة» section in `HisnScreen` (newest first, first 3, «كل المفضلة · N أذكار» shows the rest in place; hidden when empty) (FR-019)
- [ ] T032 [US5] Favorite rows → `HisnChapter { chapter, dhikr }`; `HisnChapterScreen` scrolls to the dhikr and highlights it for 1.5 s (FR-020); wire «نسخ» to `copyDhikr` (FR-021)
- [ ] T033 [US5] `tests/components/hisnFavorites.test.tsx`: add/remove from a tab and a chapter, order, «كل المفضلة», hidden when empty, open-and-scroll, copy text and toast rule

## Phase 8: User Story 6 - Home shortcuts (P3)

**Goal**: «السبحة» and «أذكار الصباح/المساء» on Home.
**Independent test**: quickstart 17.

- [ ] T034 [US6] `src/screens/HomeScreen.tsx`: fill the two empty shortcut columns beside «القبلة»: «السبحة» (beads icon) → Sebha, and «أذكار الصباح» / «أذكار المساء» by `usePeriod().defaultTab` → `Adhkar { tab }` (FR-022; routes in contracts/navigation.md); update `RootNavigator` props
- [ ] T035 [US6] `tests/components/homeShortcuts.test.tsx`: label by time, both open the right screen, back returns to Home

## Phase 9: Polish

- [ ] T036 [P] Accessibility pass on S09, S10, S25, S34, S35, S37, S38: Arabic labels, 48 dp targets, counting with TalkBack (FR-024, SC-006)
- [ ] T037 [P] Light and dark check against the PNGs in `docs/design/screens/` (FR-023); adhkar text ignores the system font scale
- [ ] T038 Update `CLAUDE.md` (`src/adhkar/`, `app.taha.quran.clipboard`, feature list), add the «Before Release 1» phone steps for this feature from quickstart 1–20; run typecheck, lint, tests; push; CI green; stop before the merge with the quickstart steps for the owner

## Dependencies & order

- Phase 1 → 2A (**stop for the owner**) → 2B → US1 → US2 → US3 → US4 → US5 → US6 → Polish.
- T007 needs T005 and T006; T008 needs T007. 2B needs the owner's OK on 2A.
- T014 needs T013; T016 needs T011; T017 needs T010.
- US2 builds on US1's card and screen; US5 on US1's card and US4's screens; US6 on US1 and US3.

## Parallel examples

- Setup: T001, T002, T003, T004 together. 2A: T005 and T006 together.
- 2B: T010, T011, T012, T015 together; then T013 → T014; T016; T017.
- Polish: T036 and T037 together.

## Implementation strategy

MVP = Phases 1–3 (data, shared logic, morning/evening). Then the other tabs and the sebha (P1), Hisn
and favorites (P2), Home shortcuts (P3). One commit per phase, pushed after each. The owner reviews
the groups report after 2A and tests on a phone before the merge.
