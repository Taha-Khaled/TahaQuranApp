# Implementation Plan: Mushaf & bookmarks

**Branch**: `005-mushaf` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/005-mushaf/spec.md`

## Summary

A build script turns the King Fahd Complex's Hafs 3.0 package (font + official .docx text) and
Tanzil's juz/hizb metadata into two bundled files: the exact text for native code and a small
metadata file for JS. Kotlin lays the text out with `StaticLayout` and the Complex font: the 114
surah bodies are line-broken in parallel in the background, then packed into pages that fit the
screen in one pass, and the result (page → first ayah) is cached per size and screen. A native
right-to-left pager (`TahaMushafView`, ViewPager2) draws each page from its own small layout, so
swipes stay on the UI thread. JS owns the screens: S02 index (surahs, juz with hizb buttons,
bookmarks), the S03 header and size controls, the Home «كمّل القراءة» card, and an MMKV store for
size, position and bookmarks, all by ayah. Decisions in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React Native 0.89.1, Hermes, New Architecture; Kotlin
for layout, pagination, the page view and the pager.

**Primary Dependencies**: new: `androidx.viewpager2:viewpager2` (Gradle, Apache-2.0; R6). No new
npm package. Existing: MMKV, react-navigation stacks, react-native-svg (icons), `TahaSpec` codegen
library, theme and `ui/` components.

**Storage**: MMKV record `mushaf` (size, position, bookmarks); native pagination cache files in the
app's private files dir (rebuildable).

**Testing**: Jest (data, maths, store, components with a mocked native view); JUnit for packing
and lookup in CI; device checks in [quickstart.md](./quickstart.md), starting with the timing check.

**Target Platform**: Android 8.0+ (API 26), phones, portrait.

**Project Type**: mobile app (same React Native project).

**Performance Goals**: full pagination ≤ 700 ms at size 26 / ≤ 1 s at 44 on a mid-range phone, in
the background; cached open ≤ 50 ms; ayah → page lookup O(log n) < 1 ms; reader opens on the right
page < 1 s (SC-002); swipes at the display rate with the next page pre-drawn (SC-004).

**Constraints**: text shown exactly as bundled (constitution II); offline; no network; system font
scale ignored; no search, tafsir, sharing or recitation; Release 2 controls not rendered.

**Scale/Scope**: 6236 ayahs (~730k characters), ~600–2000 pages depending on size; 2 screens (S02
with S40 tab, S03) and a Home card; ~6 Kotlin files; ~10 TS modules; 1 build script.

## Pagination performance (owner's focus)

| Concern | Design | Where |
|---|---|---|
| Measuring 6236 ayahs at any size | Native `StaticLayout` (same engine that draws), simple breaking, per-surah bodies line-broken **in parallel** on a background pool; only int arrays kept | R4, R5 |
| Packing into pages | One sequential pass over line heights, O(lines); titles never orphaned | R5 |
| Not doing it twice | Cache by (size, width, height, line height, font SHA, text SHA), last 4 kept; neighbours ±2 warmed after a size change | R5 |
| Smooth turns | Native ViewPager2, RTL, one page pre-drawn each side; a page lays out only its own few hundred characters; nothing crosses to JS during a swipe except the settle event | R6 |
| Page of a given ayah | `pageFirstAyah[]` + `pageStartsInsideAyah[]`, binary search to the page where the ayah starts, native only; JS gets `firstAyah` and `nextFirstAyah` in `onPageChange` for the bookmark button | R5, data-model, contracts |
| Size change | Old page stays visible while re-paginating; then jump to the page of the same first ayah | R7 |
| Proof | Timing check on the owner's phone **before** the UI work (quickstart §0), with fallbacks if slow | R5 |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Offline-first, private | All data bundled; no network at runtime (downloads only in the hand-run build script); bookmarks, position and size stay on the phone; `allowBackup` stays false; the privacy policy already names «علامات المصحف، وآخر موضع قراءة». | Pass |
| II. Sacred text integrity | Ayah strings copied byte for byte from the Complex .docx at build time and checked by a test (SC-001); native code draws substrings and never edits them; no normalisation. Surah display names are derived at build time for UI labels only and reviewed by the owner. Sources and licenses (Complex font EULA, Complex text, Tanzil CC BY 3.0) added to `licenses/`; the About list comes with feature 8. | Pass (text license recorded as approved by the owner) |
| III. Adhan reliability | Not touched. | Pass |
| IV. Arabic-first, faithful to designs | S02, S03, S40 in light and dark; removals and new copy approved (spec Clarifications); RTL paging; Arabic-Indic digits; 48dp; Arabic labels; mushaf ignores font scale as the spec says. | Pass |
| Technical constraints: Kotlin only where JS cannot do the job | Kotlin is used for text layout, pagination, page drawing and the pager only, because they must use the same engine that draws (exact fit) and be fast enough (see Complexity Tracking); everything else (store, index, header, maths) is TypeScript with unit tests | Pass (justified below) |
| V. Phased scope, simplicity | No audio, downloads, sharing, search or tafsir; Release 2 controls not rendered. One Gradle dependency (ViewPager2); native code only for text layout that JS cannot do exactly or fast. | Pass |

Post-design re-check: same results; the data model and contracts add no network, no new storage
outside MMKV and private files, and no text transformation.

## Project Structure

### Documentation (this feature)

```text
specs/005-mushaf/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── native-mushaf.md
│   └── navigation.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
scripts/
├── build-quran.js                 # new: zip + Tanzil → asset, meta.json, report (run by hand)
├── render-quran-changes.js        # new: the five 2.2 → 3.0 word changes as images for the report
└── fetch-fonts.sh                 # + Complex font from the pinned zip, EULA from the font
data/
├── quran-overrides.json           # new: Makki/Madani overrides (hand-written)
└── quran-report.md                # new: owner's review copy
licenses/
├── fonts/KFGQPC-Hafs-EULA.txt     # new
└── data/KFGQPC-Hafs-text.md, Tanzil.md   # new
android/app/src/main/
├── assets/mushaf/hafs-v30.json    # new (generated)
├── res/font/kfgqpc_hafs_v30.ttf   # new
└── java/app/taha/quran/mushaf/
    ├── MushafText.kt              # loads the asset once
    ├── Paginator.kt               # parallel line breaking (StaticLayout), S03 metrics
    ├── PagePacking.kt             # pure: packing, pageOfAyahStart, nextFirstAyah, cache key (JUnit)
    ├── PageCache.kt               # file read/write, LRU 4
    ├── MushafEngine.kt            # one per process: text + paginator + cache, work thread
    ├── MushafPageView.kt          # PageRenderer (draws one page from its own text) + the page view
    ├── TahaMushafView(Manager).kt # ViewPager2 pager, props/events
    ├── TahaMushafModule.kt        # warm (+ temporary debugTiming for quickstart §0)
    └── TahaMushafPackage.kt       # registers the module and the view
android/app/src/test/java/app/taha/quran/mushaf/PaginatorTest.kt
src/
├── mushaf/
│   ├── data/meta.json             # generated
│   ├── meta.ts                    # surahs, juz, hizb, index maths, juzOf
│   ├── record.ts                  # the stored record: parse, size rules
│   ├── store.ts                   # MMKV `mushaf`
│   ├── pages.ts                   # bookmarksOnPage(firstAyah, nextFirstAyah)
│   ├── TimingDebugScreen.tsx      # temporary, quickstart §0 (hidden route); removed in T047
│   ├── age.ts                     # «النهارده» … «من N شهور»
│   ├── NativeTahaMushaf.ts        # TurboModule spec
│   ├── TahaMushafViewNativeComponent.ts  # Fabric view spec
│   ├── QuranIndexScreen.tsx       # S02 tabs: SurahList, JuzList, BookmarkList (S40)
│   ├── IndexRows.tsx              # S02 row and number diamond
│   ├── BookmarkList.tsx           # S40 «العلامات» tab
│   ├── MushafScreen.tsx           # S03 header, size controls, native view
│   └── ContinueCard.tsx           # S02 + Home
├── navigation/QuranStack.tsx      # new; types.ts, RootNavigator
└── screens/HomeScreen.tsx         # + ContinueCard
tests/
├── unit/mushafMeta.test.ts, mushafText.test.ts (SC-001), mushafStore.test.ts, mushafPages.test.ts, bookmarkAge.test.ts
└── components/quranIndex.test.tsx, mushafScreen.test.tsx, quranNavigation.test.tsx, continueCard.test.tsx
```

**Structure Decision**: Same single React Native project. Mushaf code lives in `src/mushaf/`
(like `src/adhan/`) and `app.taha.quran.mushaf` in Kotlin.

## Order of work

1. Data: `build-quran.js`, overrides, report, asset, meta, licenses, font via `fetch-fonts.sh`;
   the owner reviews `data/quran-report.md` and the font.
2. Native layout + timing debug screen → **owner runs quickstart §0 on the phone** and reports.
   Stop if it fails.
3. Reader (US1), size (US2), position and card (US3), index (US4), bookmarks (US5), polish.

## Owner decisions (2026-12-16)

- Text license: recorded as "published by KFGQPC with the font, used unmodified".
- Makki/Madani: Tanzil plus hand-written overrides following the Madinah mushaf; the owner reviews
  them, and the surah names from the Complex titles, in `data/quran-report.md`. Tanzil already
  matches the Madinah mushaf's 28 Madani surahs, so the override list is empty (research R2).
- Version 3.0: same font license as 2.2, same structure and counts, nothing missing; text changes
  are standard Unicode tanween, the U+06DD ayah-end mark and five spelling fixes (research R1).

## Complexity Tracking

| Choice | Why needed | Simpler alternative rejected because |
|---|---|---|
| Native pager and page drawing (Kotlin) | Exact fit and fast measuring need the same engine to measure and draw | JS `<Text>` pages: different breaks risk overflow; measuring via rendering is too slow |
| Parallel line breaking + cache | Meet ≤ 1 s for any size on mid-range phones | Single-thread full layout on every size change: likely several seconds at size 44 |
