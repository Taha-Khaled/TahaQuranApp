# Implementation Plan: Adhkar reminders, Settings & About

**Branch**: `007-reminders-settings` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/007-reminders-settings/spec.md`

## Summary

Adhkar reminders join the adhan's plan as a third kind of entry (`adhkar`), built in JS two days
ahead and stored, scheduled, restored after a restart and refreshed daily by the native code that
already runs the adhan (feature 4). The native side only shows the notification on a new channel
«تذكير بالأذكار», remembers the last dhikr it showed (so the rotation goes on without JS), and opens
the app on «الصباح», «المساء» or «عامة» at a dhikr. S16 is a new screen reached from the bell (shown
now on S09/S38) and from two new Settings rows. Settings gets its last two groups; About (S29/S36)
is new, with an offline privacy-policy screen and a full-licenses screen fed by a generated
`about.json` (a build script reads `docs/privacy-policy.md`, `licenses/` and the bundled libraries'
licenses; a test fails if the file is stale).

## Technical Context

**Language/Version**: TypeScript 5 (strict); Kotlin for the notification fire path and the open
request (extending `app.taha.quran.adhan`)

**Primary Dependencies**: existing only (React Native 0.89.1, React Navigation 7, react-native-mmkv,
adhan, WorkManager already in the app); no new dependency

**Storage**: the MMKV settings record gains `adhkarReminders` (data-model.md); the native plan store
(SharedPreferences `taha_adhan`) gains the last shown reminder; bundled `src/about/data/about.json`

**Testing**: Jest + RNTL (plan building, rotation, quiet hours, settings parsing, screens, open
requests, about data freshness); JUnit for the native fire decision of adhkar entries

**Target Platform**: Android 8.0+ (API 26), portrait

**Project Type**: mobile app (bare React Native)

**Performance Goals**: re-plan after an S16 change < 300 ms of JS (debounced as the adhan); a tapped
reminder lands on its tab or dhikr < 2 s from a closed app (SC-004); About opens < 1 s offline

**Constraints**: offline; adhkar text exactly as `azkar_notifications.json`; never delays or
silences the adhan; at most 2 days of adhkar alarms (constitution III); RTL; light/dark; ignores
system font scale; Arabic TalkBack labels

**Scale/Scope**: up to 2 × (16 short + 2) = 36 adhkar alarms beside the adhan's 7-day plan; 31
reminder adhkar; 5 new screens (S16, S29/S36, privacy policy, licenses) and 2 Settings groups

## Constitution Check

| Principle | Check | Status |
|---|---|---|
| I. Offline-first, private | Reminders planned and shown on the phone; About, policy and licenses bundled; «بلّغ عن خطأ» only opens the user's email app (the policy says so, 17 Dec 2026); no network | Pass |
| II. Sacred text integrity | The notification title is the reminder text byte for byte from the generated file (tests compare with `azkar_notifications.json`); About lists every bundled source with its license, and the full texts ship in-app | Pass (see note) |
| III. Adhan reliability | Same scheduler, store, restart/time-change receiver and daily worker; adhkar entries never touch the adhan's alarms or decision; the plan is rebuilt on every S16, city or prayer-settings change; adhkar 2 days ahead, adhan still 7; plan building is unit-tested | Pass |
| IV. Arabic-first, faithful to designs | S16, S11, S29, S36 from the boards; the S16 footer and the other approved strings replace the old board text (spec «Synced») | Pass |
| V. Phased scope | No reciter, storage, hadith-of-the-day row, share, accounts or content updates, not even hidden | Pass |
| Tech constraints | Kotlin only for alarms, notifications and the open request (JS cannot fire while closed); bundled JSON | Pass |
| Workflow | Generated `about.json` from a script in the repo with a freshness test | Pass |

**Note on principle II's list.** The constitution's example list names quranenc and hadith sources.
The mushaf text now comes from the KFGQPC package (feature 5) and hadith is Release 3, so neither is
bundled; the owner chose to list only bundled sources (Q1). No violation; a later constitution
amendment can refresh the example list (proposal only, not in this feature).

Post-design re-check: unchanged, all pass. No complexity to justify.

## Project Structure

### Documentation (this feature)

```text
specs/007-reminders-settings/
├── spec.md
├── plan.md              # this file
├── research.md          # R1–R12
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── native-adhan.md  # additions to the TahaAdhan module
│   ├── navigation.md    # new routes and notification targets
│   └── about-data.md    # about.json shape and the build script
└── checklists/requirements.md
```

### Source Code (repository root)

```text
src/
├── reminders/                 # new
│   ├── settings.ts            # AdhkarReminders type, defaults, parse, value texts for S11
│   ├── slots.ts               # pure: times of short/morning/evening reminders for a day, quiet hours
│   ├── rotation.ts            # pure: next reminder items after the last shown, by enabled types
│   ├── plan.ts                # pure: PlanEntry[] of kind 'adhkar' for 2 days
│   ├── AdhkarSettingsScreen.tsx   # S16
│   ├── HourSheet.tsx          # single and multiple hour lists (BottomSheetList based)
│   └── copy.ts                # S16/S11 strings, hour formatting
├── about/                     # new
│   ├── data/about.json        # generated: policy blocks, sources, license texts
│   ├── data.ts                # typed access
│   ├── AboutScreen.tsx        # S29 + S36 (sources card opens in place)
│   ├── PolicyScreen.tsx
│   ├── LicensesScreen.tsx
│   └── report.ts              # «بلّغ عن خطأ» mailto
├── adhan/
│   ├── plan.ts                # PlanEntry gains kind 'adhkar' and `open`
│   ├── sync.ts                # replanNow merges adhkar entries; planKey adds adhkarReminders
│   ├── NativeTahaAdhan.ts     # getLastAdhkarShown()
│   └── openRequests.ts        # adhkar targets
├── adhkar/AdhkarScreen.tsx    # bell → S16; `focus` param scrolls and highlights in «عامة»
├── screens/SettingsScreen.tsx # «الأذكار» and «طه» groups
├── navigation/                # AdhkarSettings, About, Policy, Licenses routes
└── settings/settings.ts       # AppSettings.adhkarReminders (schema stays 1, default filled in)

android/app/src/main/java/app/taha/quran/adhan/
├── AdhanNotifications.kt      # channel «تذكير بالأذكار»; adhkar notification with its open target
├── AdhanFire.kt               # kind 'adhkar': late limit, record last shown, show
├── AdhkarReminders.kt         # new: pure late decision + last-shown store
├── OpenRequests.kt            # generic target intents
└── TahaAdhanModule.kt         # getLastAdhkarShown

scripts/
├── build-about.js             # new: writes src/about/data/about.json (run by hand; test checks it)
└── gen-build-flags.js         # also APP_VERSION from android/app/build.gradle

data/android-licenses.json     # hand-written: Android libraries in the APK and their licenses

tests/
├── unit/remindersSlots.test.ts, remindersRotation.test.ts, remindersPlan.test.ts,
│   remindersSettings.test.ts, aboutData.test.ts, openRequests.test.ts (extended)
└── components/adhkarSettings.test.tsx, settingsScreen.test.tsx (extended), about.test.tsx,
    adhkarBell.test.tsx

android/app/src/test/.../AdhkarRemindersTest.kt
```

**Structure Decision**: one plan and one scheduler for every alarm (research R1), so the restart,
time-change, update and daily paths already proven for the adhan cover the reminders; new UI in
`src/reminders/` and `src/about/`.

## Phases (for /speckit-tasks)

1. Setup: build flag `APP_VERSION`; `about.json` script and `data/android-licenses.json`.
2. Foundation: reminder settings in the settings record; pure slots/rotation/plan with tests; plan
   merge and native fire path (channel, last shown, open targets) with JUnit.
3. US1 morning/evening + US2 short reminders: opening from notifications («عامة» focus).
4. US3 S16 and the bell.
5. US4 Settings groups.
6. US5 About, sources, policy, licenses, «بلّغ عن خطأ».
7. Polish: dark boards, TalkBack, CLAUDE.md, quickstart phone steps in «Before Release 1».

## Complexity Tracking

None.
