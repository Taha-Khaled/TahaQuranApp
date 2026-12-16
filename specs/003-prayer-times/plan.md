# Implementation Plan: Prayer Times and Qibla

**Branch**: `003-prayer-times` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-prayer-times/spec.md`

## Summary

Prayer times are computed on the phone with the `adhan` library from the saved location, the
chosen method (default Egyptian) and Asr madhab (default الجمهور), and shown in the phone's clock.
With Umm al-Qura, Isha in Ramadan is 120 minutes after Maghrib, as in the official calendar
(FR-024). «المواقيت» (S04) gets the day's six times, a live countdown, day arrows and «الجمعة» on Fridays;
Home (S01) gets the next-prayer card and the «القبلة» shortcut; the qibla screen (S05) shows the
angle from true north and a compass driven by a small Kotlin sensor module. Settings gains an
«المواقيت» section with the location, method (S26) and madhab (S27) bottom lists. The feature 2
picker gets an «احفظ» mode, and GPS locations refresh when the app opens. Decisions are in
[research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React Native 0.89.1, Hermes, New Architecture; Kotlin
for the compass and Hijri date modules.

**Primary Dependencies**: new: `adhan` 4.4.6 (MIT, pure JS, named by the constitution; R1).
Existing: React Navigation, MMKV, react-native-svg, feature 2's location and place modules.
Kotlin uses Android's `SensorManager`, `GeomagneticField` and `android.icu.util.IslamicCalendar`
(all in the platform). The app's codegen config widens from `src/location` to `src` so all three
native specs are generated (research R3).

**Storage**: two new fields in the existing MMKV `settings` record (R6); location as in feature 2.

**Testing**: Jest unit and component tests (R11); device checks in [quickstart.md](./quickstart.md).

**Target Platform**: Android 8.0+ (API 26), phones, portrait.

**Project Type**: mobile app (same React Native project).

**Performance Goals**: times on screen within 1 s of opening (SC-003); a day's times computed in
well under 10 ms; compass events ≤ 20 Hz with smooth animation (SC-006).

**Constraints**: fully offline; no new network destination; sensors on only while the qibla
screen is visible; no adhan, notifications or reminders (feature 4); no hadith card or mini player.

**Scale/Scope**: 3 screens (S04, S05, Home card) plus 2 bottom lists, a Settings section, the
picker's «احفظ» mode, 2 small Kotlin modules, ~6 pure TS modules.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Offline-first, private | Times, Hijri date, qibla and compass are computed on the phone; no network call. Location and settings stay in MMKV. GPS refresh never asks for permission and sends nothing. | Pass |
| II. Sacred text integrity | No sacred text shown. The `adhan` library's MIT license is added to `licenses/` for About > Sources (constitution lists "adhan library"). | Pass |
| III. Adhan reliability | The time logic the adhan will use (feature 4) is built here as pure, unit-tested functions checked against reference tables for five places, both madhabs and all methods, including high latitude and DST (R11). Scheduling itself is feature 4. | Pass |
| IV. Arabic-first, faithful to designs | S04, S05, S26, S27 and the S01 card as designed; items owned by later features are left out on purpose (FR-008, FR-011) and noted in the spec. New copy approved by the owner; the Egyptian plural forms of the time-left text (R10) go to the owner for approval. RTL, Arabic digits, 48dp, light/dark. | Pass (one copy item for the owner) |
| V. Phased scope, simplicity | No hadith card, mini player, bells, pre-adhan or notifications. One new npm dependency, named by the constitution. Two small Kotlin modules where JS cannot read sensors or the platform's Umm al-Qura calendar reliably (R3, R5). Bottom list built on `Modal`, no library (R7). | Pass |
| Tech constraints | `adhan` library, Egyptian default, Shafi'i default, as the constitution states. Kotlin limited to platform access. | Pass |
| Workflow gates | Pure logic (`computeDay`, `nextPrayer`, formatting, qibla, heading smoothing, refresh decision, settings parsing) in plain TS with tests. CI unchanged. | Pass |

Post-design re-check: same results; nothing for Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/003-prayer-times/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── navigation.md
│   ├── prayer-module.md
│   ├── native-compass.md
│   └── native-calendar.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
android/app/src/main/java/app/taha/quran/
├── compass/TahaCompassModule.kt, TahaCompassPackage.kt      # R5
├── calendar/TahaCalendarModule.kt, TahaCalendarPackage.kt   # R3
└── MainApplication.kt                                        # + 2 packages
src/
├── prayer/
│   ├── methods.ts          # the 5 methods and 2 madhabs: ids, names, adhan params
│   ├── times.ts            # computeDay(location, date, settings) → DayTimes
│   ├── next.ts             # nextPrayer(now, today, tomorrow)
│   ├── format.ts           # times, countdown, time-left words, dates
│   ├── hijri.ts            # hijriDate via NativeTahaCalendar + month names
│   ├── NativeTahaCalendar.ts
│   ├── useNow.ts           # ticking clock, AppState aware
│   └── usePrayerDay.ts     # location + settings + date → DayTimes (memoized)
├── qibla/
│   ├── qibla.ts            # qiblaAngle, direction words, angleDiff
│   ├── heading.ts          # circular smoothing
│   ├── NativeTahaCompass.ts
│   └── useHeading.ts       # start/stop with focus and AppState
├── location/refresh.ts     # GPS refresh on app open (R9); locate.ts shares the guarded call
├── screens/
│   ├── PrayerTimesScreen.tsx   # S04
│   ├── QiblaScreen.tsx         # S05 (+ CompassDial.tsx)
│   ├── HomeScreen.tsx          # + PrayerCard.tsx, QiblaShortcut
│   └── SettingsScreen.tsx      # + «المواقيت» section
├── settings/
│   ├── settings.ts         # + prayerMethod, asrMadhab
│   ├── CalcMethodSheet.tsx # S26
│   └── AsrMadhabSheet.tsx  # S27
├── ui/BottomSheetList.tsx, SettingsRow.tsx, iconPaths.ts (+ kaaba, chevrons, compass marks)
├── firstRun/PickCountryScreen.tsx, PickPlaceScreen.tsx   # + mode 'save'
└── navigation/ RootNavigator.tsx, PrayerStack.tsx, types.ts
licenses/libraries/adhan.md (MIT)
tests/unit/ times, next, format, hijri, qibla, heading, refresh, parseSettings
tests/components/ PrayerTimesScreen, HomeCard, QiblaScreen, sheets, picker save mode
tests/fixtures/prayer-reference.json   # reference times with their source
```

**Structure Decision**: same project; pure prayer logic in `src/prayer/` and `src/qibla/` so
feature 4 schedules the adhan from the same `computeDay`.

## Complexity Tracking

No violations.
