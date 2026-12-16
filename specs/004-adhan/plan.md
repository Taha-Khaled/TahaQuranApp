# Implementation Plan: Adhan

**Branch**: `004-adhan` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-adhan/spec.md`

## Summary

JavaScript builds a 7-day **plan** of adhans and reminders from feature 3's `computeDay` (so the
adhan minute always equals the minute on «المواقيت»), with all Arabic text ready. A Kotlin module
`TahaAdhan` stores the plan and registers alarm-clock alarms for the adhan and exact alarms for
reminders (inexact when exact alarms are not allowed). At the minute, a receiver decides silent,
tone or adhan (bell, silent mode, DND, call); the adhan plays from a `mediaPlayback` foreground
service with audio focus and optional gradual volume, and the S15 screen opens over the lock
screen in its own activity (or a notification with «إيقاف الأذان»). Receivers re-register the
stored plan after restart, time change and update; a daily WorkManager job re-plans with headless
JS. UI: S22 as the third first-run step, S12, S24, S28 (with per-prayer rows), bells and banners
on S04 and Home, two Settings rows and the S11 banner. Decisions in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React Native 0.89.1, Hermes, New Architecture; Kotlin
for alarms, receivers, the foreground service, the adhan activity, audio and WorkManager.

**Primary Dependencies**: new: `androidx.work:work-runtime-ktx` (Gradle, Apache-2.0; the
constitution's daily job, R14). No new npm package. Existing: feature 3 `src/prayer/` (`computeDay`,
`prayerLabel`, formats, Hijri), MMKV settings, `BottomSheetList`, `SettingsRow`, react-native-svg,
codegen library `TahaSpec`.

**Storage**: new fields in the MMKV `settings` record (data-model.md); the native side keeps the
last plan in `SharedPreferences` `taha_adhan`.

**Testing**: Jest unit and component tests; JUnit for the Kotlin decision function, added to CI
(`./gradlew :app:testDebugUnitTest`); device checks in [quickstart.md](./quickstart.md).

**Target Platform**: Android 8.0+ (API 26) to target 37, phones, portrait.

**Project Type**: mobile app (same React Native project).

**Performance Goals**: adhan sound within 1 minute of the time (SC-001), in practice within
seconds of the alarm; stop within 1 s (SC-004); re-plan < 50 ms in JS; S15 picture may follow
the sound by a cold JS start (~1–2 s), the sound never waits for JS.

**Constraints**: offline; no network; no background location; no recitation pausing (Release 2);
no adhkar or hadith channels (their features); the four recordings bundled as they are.

**Scale/Scope**: 4 new screens (S22, S12, S24, S15 ×5 skies) + S28 sheet + bells/banners on 3
screens; ~8 Kotlin files; ~8 TS modules; ≤ 70 alarms at any time.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Offline-first, private | All on the phone; no network destination added; settings and plan stored locally; `allowBackup` stays false. The privacy policy already covers notifications; a task re-reads it. | Pass |
| II. Sacred text integrity | The four verses and «الصلاة خير من النوم» are stored once (`lines.ts`), shown as is, and tested character for character against the spec. No runtime change. | Pass |
| III. Adhan reliability | Exact alarms (alarm-clock type for the adhan, R2), `mediaPlayback` foreground service, full-screen intent with notification fallback (R4, R5). Rebuild after reboot, time/zone change, app update, and any city/method/madhab/adhan-setting change (R6, R10); 7 days ahead; daily WorkManager job. Plan logic unit-tested in TS; fire decision unit-tested in Kotlin; device test on a battery-saving brand in quickstart. Content-update rebuild: no content updates in Release 1. | Pass |
| IV. Arabic-first, faithful to designs | S22, S12, S24, S28, S31, S15, S11 rows as designed; new copy approved by the owner (spec Clarifications). Two design-level effects go to the owner (below). RTL, Arabic digits, 48dp, labels; S15 fixed colors as designed. | Pass (two items for the owner) |
| V. Phased scope, simplicity | No recitation pausing, no per-prayer minute offsets, no adhkar channels, no «القارئ» row. One Gradle dependency named by the constitution; no npm dependency. Native code only for what JS cannot do. | Pass |
| Tech constraints | Kotlin limited to alarms, service, full-screen, receivers, audio focus (all listed in the constitution) plus WorkManager and the headless bridge. | Pass |
| Workflow gates | Pure logic in `src/adhan/` with tests; CI gains the Kotlin unit tests. | Pass |

**Items for the owner** (design-level effects of R2 and R4, recorded in the spec's edge cases):

1. While an adhan is scheduled, Android shows a small alarm-clock icon in the status bar, and some
   lock screens show the next adhan as "next alarm". This is what makes the adhan exact in deep
   sleep.
2. The adhan uses the **alarm volume** (like an alarm clock), so it is heard even when media
   volume is zero, and with headphones it also plays out loud.

Post-design re-check: same results; nothing for Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/004-adhan/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── navigation.md
│   ├── native-adhan.md
│   └── adhan-module.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
android/app/
├── build.gradle                      # + work-runtime-ktx, assets srcDir ../assets/adhan, JUnit
├── src/main/AndroidManifest.xml      # + permissions, service, receivers, AdhanActivity
├── src/main/java/app/taha/quran/
│   ├── adhan/
│   │   ├── TahaAdhanModule.kt, TahaAdhanPackage.kt
│   │   ├── AdhanScheduler.kt         # R2
│   │   ├── AdhanDecision.kt          # pure decideAdhan (R3)
│   │   ├── AdhanAlarmReceiver.kt     # R3
│   │   ├── AdhanService.kt           # R4
│   │   ├── AdhanNotifications.kt     # channels and builders
│   │   ├── AdhanActivity.kt          # R5
│   │   ├── AdhanSystemReceiver.kt    # R6
│   │   ├── AdhanRefreshWorker.kt     # R6 (headless JS)
│   │   ├── SetupSteps.kt             # R8 (state, intents, autostart list)
│   │   └── PlanStore.kt              # SharedPreferences
│   └── MainApplication.kt            # + TahaAdhanPackage
└── src/test/java/app/taha/quran/adhan/AdhanDecisionTest.kt
index.js                              # + TahaAdhan component, TahaAdhanReplan headless task
src/
├── adhan/
│   ├── NativeTahaAdhan.ts            # codegen spec
│   ├── plan.ts, copy.ts, lines.ts, voices.ts, banner.ts
│   ├── sync.ts                       # replanNow, startAdhanSync (R10)
│   ├── useSetupState.ts              # focus + AppState aware
│   ├── AdhanScreen.tsx               # S15 (component TahaAdhan)
│   ├── AdhanArt.tsx                  # five skies + mosque (svg)
│   ├── AdhanSetupScreen.tsx          # S22
│   ├── BatteryScreen.tsx             # S12
│   ├── AdhanVoiceScreen.tsx          # S24
│   ├── PreAdhanSheet.tsx             # S28 (per-prayer rows)
│   └── AdhanBanner.tsx               # S31 style + S01 style banners
├── settings/settings.ts              # + adhan fields
├── screens/PrayerTimesScreen.tsx     # + bells, banner, footer
├── screens/HomeScreen.tsx            # + banner
├── screens/SettingsScreen.tsx        # + S11 banner, two rows
├── firstRun/FirstRunLayout.tsx       # FIRST_RUN_STEPS = 3
├── navigation/RootNavigator.tsx, types.ts
├── ui/iconPaths.ts                   # + bell, bell-off, bell-silent, play, stop, volume, alert, check-circle
└── App.tsx                           # startAdhanSync, open requests
.github/workflows/android.yml         # + gradle unit tests
tests/unit/ plan, copy, lines, banner, settings (adhan fields)
tests/components/ adhanSetup, battery, adhanVoice, preAdhanSheet, bells, banners, adhanScreen
jest.setup.ts                         # + TahaAdhan mock
```

**Structure Decision**: same project; adhan logic and screens in `src/adhan/`, native in
`app.taha.quran.adhan`. `computeDay` stays the only prayer-time source.

## Complexity Tracking

No violations.
