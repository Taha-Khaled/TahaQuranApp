---
description: "Task list for feature 003: prayer times and qibla"
---

# Tasks: Prayer Times and Qibla

**Input**: design documents in `specs/003-prayer-times/` ([plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/),
[quickstart.md](./quickstart.md))

**Tests**: included. The constitution (workflow gates, principle III) requires unit tests for the
prayer-time logic, and research R11 lists the test files.

**Format**: `[ID] [P?] [Story] Description`. `[P]` = can run in parallel (different files, no
dependency on an unfinished task).

## Phase 1: Setup

- [X] T001 Add `adhan` pinned to exactly `4.4.6` in `package.json` dependencies and update `package-lock.json` (research R1)
- [X] T002 [P] Add the adhan MIT license text with its source URL and version in `licenses/libraries/adhan.md` (constitution II)
- [X] T003 Widen app codegen to every native spec under `src/`: in `package.json` `codegenConfig` set `name` to `TahaSpec`, `jsSrcsDir` to `src`, `android.javaPackageName` to `app.taha.quran.specs`; import `app.taha.quran.specs.NativeTahaLocationSpec` in `android/app/src/main/java/app/taha/quran/location/TahaLocationModule.kt` (one codegen library can hold the location, calendar and compass specs)
- [X] T004 [P] Mock `src/prayer/NativeTahaCalendar` in `jest.setup.ts` with Node's `Intl.DateTimeFormat('en-u-ca-islamic-umalqura')` (contracts/native-calendar.md)

## Phase 2: Foundational (blocks every user story)

### Tests (write first, see them fail)

- [X] T005 [P] Build `tests/fixtures/prayer-reference.json`: for Cairo, Alexandria, Aswan (Egyptian), Makkah (Umm al-Qura) and London (MWL, seventh-of-night rule), the 1st and 15th of every month of 2027, Fajr/Sunrise/Dhuhr/Asr/Maghrib/Isha in UTC, both madhabs for Cairo; each block names its source (an independent implementation, not adhan-js) (SC-001)
- [X] T006 [P] Unit tests for `computeDay` in `tests/unit/times.test.ts`: every fixture time within ±1 min; all five methods and both madhabs give valid, ordered times; Oslo 21 June gives a valid time for every prayer (FR-006); London 28 March 2027 (DST day); `isFriday`; `localDateOf`, `addDays` across month and year ends; `prayerLabel` incl. «الجمعة» (FR-004)
- [X] T007 [P] Unit tests for `nextPrayer` in `tests/unit/next.test.ts`: before Fajr, between prayers, exactly at a prayer time (counts as passed), after Isha → tomorrow's Fajr, sunrise never returned
- [X] T008 [P] Unit tests for `src/prayer/format.ts` in `tests/unit/format.test.ts`: `formatTime` (ص/م, 12:xx, midnight, with and without suffix), `formatCountdown`, `formatTimeLeft` (every plural form of research R10, «بعد أقل من دقيقة», hours only, minutes only), `formatGregorian`, `formatHijri`
- [X] T009 [P] Unit tests for `hijriDate` in `tests/unit/hijri.test.ts`: 9 Dec 2026 → 29 Jumada al-Akhirah 1448 and three more known dates (research R3)
- [X] T010 [P] Extend `tests/unit/parseSettings.test.ts`: defaults for `AppSettings.prayerMethod` and `AppSettings.asrMadhab` (data-model.md), an invalid value of each falls back to its own default, an old record with only `appearance` keeps it

### Implementation

- [X] T011 [P] Method and madhab table in `src/prayer/methods.ts`: `MethodId`, `MadhabId`, ids, names, short names, region lines and adhan parameters exactly as data-model.md «Method», in S26 order
- [X] T012 `computeDay`, `localDateOf`, `addDays`, `prayerLabel` and the `DayTimes`/`LocalDate`/`PrayerKey` types in `src/prayer/times.ts` (contracts/prayer-module.md; `HighLatitudeRule.recommended`, research R1)
- [X] T013 [P] `nextPrayer` in `src/prayer/next.ts` (data-model.md «NextPrayer»)
- [X] T014 [P] Formatting helpers in `src/prayer/format.ts` using `toArabicDigits` from `src/lib/digits.ts` (research R10)
- [X] T015 [P] Hijri native module: spec `src/prayer/NativeTahaCalendar.ts`, `android/app/src/main/java/app/taha/quran/calendar/TahaCalendarModule.kt` and `TahaCalendarPackage.kt` (`IslamicCalendar` with `ISLAMIC_UMALQURA`), registered in `android/app/src/main/java/app/taha/quran/MainApplication.kt` (contracts/native-calendar.md)
- [X] T016 `hijriDate` in `src/prayer/hijri.ts` over `NativeTahaCalendar` (depends on T015)
- [X] T017 [P] Add `AppSettings.prayerMethod` and `AppSettings.asrMadhab` with their defaults and per-field validation to `src/settings/settings.ts` (data-model.md «AppSettings»; `schemaVersion` stays 1)
- [X] T018 [P] `useNow(stepMs)` in `src/prayer/useNow.ts`: ticks aligned to the step, re-reads the clock when `AppState` becomes `active` (research R2)
- [X] T019 `usePrayerDay(date)` in `src/prayer/usePrayerDay.ts`: saved location + `useSettings()` + date → memoized `DayTimes` plus Hijri date (depends on T012, T016, T017)
- [X] T020 Prayer tab stack: `PrayerStackParamList` and `Prayer: NavigatorScreenParams<PrayerStackParamList>` in `src/navigation/types.ts`, `src/navigation/PrayerStack.tsx` with the `PrayerTimes` route, used by the Prayer tab in `src/navigation/RootNavigator.tsx` (contracts/navigation.md)
- [X] T021 [P] Add icons from `docs/design/tokens.json` to `src/ui/iconPaths.ts`: chevrons for the day arrows, the compass/qibla link icon, the Kaaba mark

**Checkpoint**: `npm test` passes the unit tests above; the Prayer tab shows an empty stack screen.

## Phase 3: User Story 1 — today's prayer times and the next prayer (P1) 🎯 MVP

**Goal**: «المواقيت» (S04) with dates, countdown, six rows, «الجاية», day arrows, Friday label and the footer line.

**Independent test**: saved location Cairo → open «المواقيت»: six times, next prayer marked, countdown ticks every second, times match the reference ±1 min.

- [X] T022 [P] [US1] Component tests in `tests/components/PrayerTimesScreen.test.tsx` with a fixed clock: place name, both dates, six rows with ص/م, «الجاية» on the next prayer only, «باقي على …» countdown advancing each second and moving to the following prayer at zero, after Isha → «الفجر» tomorrow, Friday «الجمعة», next/previous day arrows (no mark and no countdown on another day, back to today restores them), date change at midnight, footer «الهيئة المصرية العامة للمساحة · العصر: الجمهور», a settings change while another day is shown updates that day's times, no bells or banner (FR-008)
- [X] T023 [US1] `src/screens/PrayerTimesScreen.tsx` per S04 (FR-007): header with title and gear, place line with «تغيير المدينة» (shown only when an `onChangeCity` handler is given, wired in US5), date card, countdown, rows, day arrows with labels «اليوم السابق» / «اليوم التالي», footer, «اتجاه القبلة» link (shown only when `onOpenQibla` is given, wired in US3); light and dark colors, RTL, 48dp targets (FR-023)
- [X] T024 [US1] Register `PrayerTimesScreen` in `src/navigation/PrayerStack.tsx`; gear → root `Settings`
- [X] T025 [US1] Make the selected day follow the phone's date: «today» recomputes from `useNow` on a date change and on return to the foreground, in `src/screens/PrayerTimesScreen.tsx` (US1 scenario 7, edge cases)

- [ ] T050 [P] [US1] Tests for FR-024 in `tests/unit/times.test.ts`: Umm al-Qura Isha − Maghrib is 120 min on a Ramadan day (e.g. 15 Feb 2027) and 90 min the day before Ramadan and the day after (7 Feb, 9 Mar 2027); the other four methods are unchanged in Ramadan; Makkah's Ramadan reference days are no longer skipped
- [ ] T051 [US1] Umm al-Qura Ramadan Isha in `src/prayer/times.ts` (`ishaInterval = 120` when `hijriDate(date).month === 9`; research R1, contracts/prayer-module.md); the S04 screen and Home need no change

**Checkpoint**: US1 works on its own; feature 4 can build on `computeDay`.

## Phase 4: User Story 2 — next prayer on Home (P1)

**Goal**: S01 card «الصلاة الجاية», time left in words, five prayers, «القبلة» shortcut.

**Independent test**: Home shows the right next prayer and time left; card → «المواقيت»; «القبلة» → qibla.

- [ ] T026 [P] [US2] Component tests in `tests/components/HomeCard.test.tsx`: greeting, dates line, place, next prayer name/time/time left, update after a minute, move to the following prayer, Friday «الجمعة», five prayers without sunrise and without ص/م, card press → `Prayer/PrayerTimes`, «القبلة» → `Prayer/Qibla {from:'Home'}`, no hadith card, mini player or other shortcuts (FR-011)
- [ ] T027 [P] [US2] `src/screens/PrayerCard.tsx` per S01 (FR-010), `useNow(15000)`
- [ ] T028 [US2] Update `src/screens/HomeScreen.tsx`: dates line, place, `PrayerCard`, «القبلة» shortcut; remove the placeholder line; navigation handlers from `src/navigation/RootNavigator.tsx` (the qibla route arrives with T034)

## Phase 5: User Story 3 — find the qibla (P1)

**Goal**: S05 with angle, words, turning compass, aligned message, hint, no-compass line.

**Independent test**: Cairo → angle ١٣٦° (±1°); point at the Kaaba mark → «إنت في اتجاه القبلة».

- [ ] T029 [P] [US3] Unit tests in `tests/unit/qibla.test.ts` (`qiblaAngle` Cairo 136, Alexandria 135, London 119 ±1°, Makkah does not throw; `qiblaWords` sector edges; `angleDiff` across 0°) and `tests/unit/heading.test.ts` (`smoothHeading` across 359°/0°)
- [ ] T030 [P] [US3] Component tests in `tests/components/QiblaScreen.test.tsx` with a mocked compass: angle and words, aligned within 5° only, low accuracy highlights the hint, no compass → «موبايلك مفيهوش بوصلة، استخدم الرقم ده مع أي بوصلة.», sensors started on focus and stopped on blur/background, a11y label (FR-015), back to Home when `from: 'Home'`
- [ ] T031 [P] [US3] `qiblaAngle`, `qiblaWords`, `angleDiff` in `src/qibla/qibla.ts` and `smoothHeading` in `src/qibla/heading.ts` (research R4, R5)
- [ ] T032 [P] [US3] Compass native module: spec `src/qibla/NativeTahaCompass.ts`, `android/app/src/main/java/app/taha/quran/compass/TahaCompassModule.kt` and `TahaCompassPackage.kt`, registered in `MainApplication.kt`; Jest mock in `jest.setup.ts` (contracts/native-compass.md)
- [ ] T033 [US3] `useHeading` in `src/qibla/useHeading.ts`: start on focus, stop on blur and background, smoothing (FR-013)
- [ ] T034 [US3] `src/screens/CompassDial.tsx` (SVG dial, ش ج ق غ, Kaaba mark, shortest-arc `Animated` rotation) and `src/screens/QiblaScreen.tsx` per S05; add the `Qibla` route to `src/navigation/PrayerStack.tsx`; wire «اتجاه القبلة» on S04 and back-to-Home for `from: 'Home'` (contracts/navigation.md)

## Phase 6: User Story 4 — calculation method and Asr madhab (P2)

**Goal**: Settings «المواقيت» section and the S26/S27 bottom lists.

**Independent test**: «مذهب العصر» → «الحنفي» → preview later → «تم» → S04 shows the later Asr and «العصر: الحنفي».

- [ ] T035 [P] [US4] Component tests in `tests/components/prayerSettings.test.tsx`: section rows and values, S26 order and lines, draft vs «تم», dismiss keeps the old value, S27 preview changes before «تم», values survive a store reload
- [ ] T036 [P] [US4] `src/ui/BottomSheetList.tsx` on `Modal` (research R7) and `src/ui/SettingsRow.tsx`
- [ ] T037 [US4] `src/settings/CalcMethodSheet.tsx` (S26) and `src/settings/AsrMadhabSheet.tsx` (S27, «العصر النهارده» preview) writing `AppSettings.prayerMethod` / `AppSettings.asrMadhab` through `updateSettings` (data-model.md)
- [ ] T038 [US4] «المواقيت» section in `src/screens/SettingsScreen.tsx` (FR-016); the «الموقع» row shows its value (opening the picker is T042)

## Phase 7: User Story 5 — change the city (P2)

**Goal**: the feature 2 picker in «احفظ» mode, returning to the opener.

**Independent test**: S04 «تغيير المدينة» → السعودية → مكة المكرمة → «احفظ» → back on S04 with مكة المكرمة.

- [ ] T039 [P] [US5] Component tests in `tests/components/pickerSave.test.tsx`: step 2 button «احفظ» (disabled until selected), save returns to the opener with the new place (source picker), «استخدم موقعي الحالي» saves with source gps and returns, failure shows the reason line and stays, back from step 1 changes nothing; first-run mode unchanged
- [ ] T040 [US5] `mode?: 'firstRun' | 'save'` in `src/navigation/types.ts`, `src/firstRun/PickCountryScreen.tsx` and `src/firstRun/PickPlaceScreen.tsx` (button text «احفظ») (FR-019, FR-020)
- [ ] T041 [US5] Save-mode finishing in `src/navigation/RootNavigator.tsx`: `StackActions.pop(2)` from step 2, `pop(1)` from step 1 (research R8)
- [ ] T042 [US5] Wire «تغيير المدينة» on S04 and the Settings «الموقع» row to `PickCountry { mode: 'save' }`

## Phase 8: User Story 6 — times follow me when I travel (P3)

**Goal**: quiet GPS refresh on app open (FR-021).

**Independent test**: GPS location saved, mock a position 100 km away, reopen → place and times change.

- [ ] T043 [P] [US6] Unit tests in `tests/unit/refresh.test.ts`: only `SavedLocation.source` `gps`, never requests permission, not granted → nothing, timeout → nothing, moved ≤ 1 km → nothing, > 1 km → saved with nearest place, at most once per 5 minutes
- [ ] T044 [US6] `refreshGpsLocation()` in `src/location/refresh.ts`, sharing the guarded position call with `src/location/locate.ts` (research R9)
- [ ] T045 [US6] Call it from `src/App.tsx` on start and on `AppState` → `active`

## Phase 9: Polish

- [ ] T046 [P] Check every new screen against the light and dark designs (S01, S04, S05, S26, S27) and the a11y labels (FR-023)
- [ ] T047 [P] Confirm `docs/privacy-policy.md` still holds (no new data flow; FR-022) and no network code was added
- [ ] T048 Update `CLAUDE.md` (feature 3 status, `src/prayer/`, `src/qibla/`, `licenses/libraries/`)
- [ ] T049 Run `npm run typecheck`, `npm run lint`, `npm test`; CI APK built; run [quickstart.md](./quickstart.md) on a phone (owner)

## Dependencies

- Setup → Foundational → stories. US1 needs only Foundational. T050–T051 (FR-024, added after
  US1 was built) come before US2.
- US2's «القبلة» shortcut navigates to the route added in T034 (US3); the card itself needs only Foundational.
- US3 wires its link into S04 (US1). US4 and US5 extend Settings and S04. US6 is independent.
- Order: US1 → US2 → US3 → US4 → US5 → US6 → Polish.

## Parallel examples

- Foundational tests T005–T010 together; then T011, T013, T014, T015, T017, T018, T021 together.
- US3: T029, T030, T031, T032 together.

## Implementation strategy

MVP = Setup + Foundational + US1, tried on the owner's phone first. Then US2 and US3 (both P1),
then US4–US6, each tested on a phone before the next.
