# Implementation Plan: Adhkar, Hisn al-Muslim & sebha

**Branch**: `006-adhkar` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-adhkar/spec.md`

## Summary

The «الأذكار» tab becomes a stack with the adhkar lists (S09, S38, S25), the sebha (S10, S37) and
Hisn al-Muslim (S34, S35), plus Home's «السبحة» and «أذكار الصباح/المساء» shortcuts. A build script
turns the bundled Hisn data, the reminder list and a hand-written group file into one app file
(text byte for byte, no plain copies) and a review report; **work stops there for the owner's review
of the groups** before any screen. Counters, sebha and favorites live in one MMKV record; resets are
decided by a pure module from the city's prayer times (research R4). Copy uses a tiny native
clipboard module; vibration uses React Native's `Vibration`.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Kotlin for the clipboard module only

**Primary Dependencies**: existing only (React Native 0.89.1, React Navigation 7, react-native-mmkv,
adhan); no new dependency

**Storage**: MMKV record `adhkar` (data-model.md); bundled `src/adhkar/data/adhkar.json`

**Testing**: Jest + React Native Testing Library; Node checks in the build script

**Target Platform**: Android 8.0+ (API 26), portrait

**Project Type**: mobile app (bare React Native)

**Performance Goals**: a count updates and vibrates in < 100 ms; 20 taps/s all counted; screens open
in < 1 s offline (SC-002, SC-003)

**Constraints**: offline; adhkar text exactly as the source; RTL; light/dark; ignores system font
scale; touch targets ≥ 48 dp

**Scale/Scope**: 267 adhkar, 132 chapters, 16 groups, 5 lists, 7 screens (S09, S10, S25, S34, S35,
S37, S38) and 2 Home shortcuts

## Constitution Check

| Principle | Check | Status |
|---|---|---|
| I. Offline-first, private | All data bundled; counters and favorites only in MMKV on the phone; no network | Pass |
| II. Sacred text integrity | Text copied byte for byte by the script, tests compare every string with the source and pin `sourceSha256`; no runtime changes; the phase-2 data issues stay untouched | Pass |
| III. Adhan reliability | Not touched; resets read prayer times only, no alarms | Pass |
| IV. Arabic-first, faithful to designs | Screens from the PNG/HTML boards; copy from the designs; the two new strings («اتنسخ», «٣٣ و٣٣ و٣٤») approved by the owner | Pass |
| V. Phased scope | Bell, adhkar settings, notifications (feature 7), «مشاركة» (Release 2) and search (phase 2) are not built, not even hidden | Pass |
| Tech constraints | Kotlin only for the clipboard (JS cannot reach it); bundled JSON for Hisn; no plain copies (`text_no_diacritics` dropped) | Pass |
| Workflow | Counter resets in a pure tested module (`period.ts`, store rules); generated data from a script in the repo | Pass |

Post-design re-check: unchanged, all pass. No complexity to justify.

## Project Structure

### Documentation (this feature)

```text
specs/006-adhkar/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/navigation.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
data/
├── hisn-groups.json            # hand-written: 16 groups + 6 chips (research R2)
├── sebha.json                  # hand-written: sebha phrases, exact substrings of 69/106 (R3)
└── hisn-groups-report.md       # generated review copy
scripts/build-adhkar.js         # writes the two generated files; checks counts and lists
src/adhkar/
├── data/adhkar.json            # generated (data-model.md)
├── data.ts                     # typed access: dhikr(n), chapter(n), lists, groups, sequences
├── period.ts                   # dayStart, lastPrayer, default tab (pure)
├── counting.ts                 # Arabic count words («ذكر واحد», «ذكران», «N أذكار», «N ذكر»)
├── record.ts                   # MMKV record shape, validation, expiry rule (pure)
├── store.ts                    # contracts/navigation.md «Store»
├── usePeriod.ts                # period for now + timer to the next reset, foreground re-check
├── haptics.ts                  # Vibration durations (research R6)
├── NativeTahaClipboard.ts      # codegen spec
├── copy.ts                     # «نسخ» text + toast rule
├── DhikrCard.tsx               # S09/S38/S35 card (counter, «تم», faded state, sequence button)
├── AdhkarScreen.tsx            # S09 / S38 / S25
├── AzkarDone.tsx               # S25 content
├── SebhaScreen.tsx             # S10 / S37
├── HisnScreen.tsx              # S34 (favorites, chips, groups)
└── HisnChapterScreen.tsx       # S35
src/navigation/AdhkarStack.tsx  # the tab's stack (contracts/navigation.md)
src/navigation/types.ts         # AdhkarStackParamList
src/navigation/RootNavigator.tsx# the tab uses AdhkarStack instead of the placeholder
src/screens/HomeScreen.tsx      # «السبحة» and «أذكار الصباح/المساء» shortcuts
android/app/src/main/java/app/taha/quran/clipboard/  # TahaClipboardModule.kt, TahaClipboardPackage.kt
android/app/src/main/AndroidManifest.xml              # VIBRATE permission
licenses/data/Hisn-al-Muslim.md # MIT notices of both Hisn sources
tests/unit/                     # adhkarData, adhkarPeriod, adhkarRecord, adhkarCounting
tests/components/               # adhkarScreen, sebhaScreen, hisnScreen, hisnChapter, homeShortcuts
```

**Structure Decision**: one feature folder `src/adhkar/` like `src/mushaf/`; a stack for the tab
like `QuranStack`.

## Phases

1. **Setup**: folders, `VIBRATE`, the clipboard module skeleton and its mock, and
   `licenses/data/Hisn-al-Muslim.md` (the two MIT sources: YousefAsalya/Islamic-Pro-azkar-API and
   asellam/HisnElMuslim, with their copyright lines, and the author's free-distribution condition).
2. **2A data (stop)**: `data/hisn-groups.json`, `data/sebha.json`, `scripts/build-adhkar.js`, generated `adhkar.json`
   and `data/hisn-groups-report.md`, data tests (SC-001). **Stop for the owner's review of the
   report.**
3. **2B shared**: `data.ts`, `period.ts`, `counting.ts`, `record.ts`, `store.ts`, `usePeriod.ts`,
   `haptics.ts`, `copy.ts`, `AdhkarStack` with routes; unit tests.
4. **US1–US6** in spec order (US1 morning/evening + S25, US2 after-prayer/sleep/«عامة» + sequences,
   US3 sebha, US4 Hisn, US5 favorites/copy, US6 Home), one commit per phase.
5. **Polish**: accessibility, dark check, CLAUDE.md.

## Complexity Tracking

None.
