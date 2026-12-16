---
description: "Task list for feature 004: adhan"
---

# Tasks: Adhan

**Input**: design documents in `specs/004-adhan/` ([plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/),
[quickstart.md](./quickstart.md))

**Tests**: included. The constitution (principle III, workflow gates) requires unit tests for
schedule building; research R13 lists the test files.

**Format**: `[ID] [P?] [Story] Description`. `[P]` = can run in parallel (different files, no
dependency on an unfinished task). Kotlin paths are under
`android/app/src/main/java/app/taha/quran/adhan/` (written `adhan/…` below).

## Phase 1: Setup

- [X] T001 Add `androidx.work:work-runtime-ktx` (pinned) and `junit:junit` (testImplementation) to `android/app/build.gradle`, and `sourceSets.main.assets.srcDirs += "$rootDir/../assets/adhan"` so the four recordings ship as APK assets without a copy (research R4, R14)
- [X] T002 [P] Declare in `android/app/src/main/AndroidManifest.xml`: permissions `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `USE_FULL_SCREEN_INTENT`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK`, each with a comment; not `USE_EXACT_ALARM` nor `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` (research R8)
- [X] T003 [P] Codegen spec `src/adhan/NativeTahaAdhan.ts` exactly as contracts/native-adhan.md (methods and the three event emitters)
- [X] T004 [P] Mock `src/adhan/NativeTahaAdhan` in `jest.setup.ts`: `jest.fn` for every method, a settable `getSetupState` (default all granted, `autostartAvailable: false`), event emitters with a test helper to fire `onAdhanEnded`, `onPreviewEnded`, `onOpenRequest`
- [X] T005 [P] Add icons from `docs/design/tokens.json` / the S04, S12, S22, S24, S31 HTML to `src/ui/iconPaths.ts`: bell (sound), bell silent, bell off (S31), play, stop, speaker (S22/S24), alert triangle (S01/S11), check circle (S22/S12), step number circle
- [X] T006 [P] CI: run `./gradlew :app:testDebugUnitTest --no-daemon` before the APK build in `.github/workflows/android.yml` (research R13)

## Phase 2: Foundational (blocks every user story)

### Spike first (research R6 risk)

- [X] T007 Headless re-plan spike on a device: `adhan/AdhanRefreshWorker.kt` (CoroutineWorker: start the React host if needed, run headless task `TahaAdhanReplan` through `HeadlessJsTaskContext`, await finish with a 30 s timeout, `Result.retry()` on failure), a temporary `AppRegistry.registerHeadlessTask('TahaAdhanReplan', …)` in `index.js` that logs; for the check, the app enqueues a one-time run 2 minutes after start; the task stores when it ran and whether the app was closed, and the next app start shows that in an alert (no adb on the build machine, so the owner reads it on the phone). The owner installs the CI APK, opens the app, swipes it away, waits 3 minutes, opens it again. If it fails, stop and report to the owner with the R6 fallback before going on; the check code is removed in T020

### Tests (write first, see them fail)

- [X] T008 [P] Extend `tests/unit/parseSettings.test.ts`: defaults of `AppSettings.adhanBells`, `AppSettings.adhanVoice`, `AppSettings.adhanGradual`, `AppSettings.adhanRespectSilent`, `AppSettings.preAdhan` (data-model.md «AppSettings»); one invalid bell key falls back alone; invalid `preAdhan` shapes (wrong mode, minutes 7, missing prayer in `each`) give the default; an older record keeps `appearance`, `prayerMethod`, `asrMadhab`
- [X] T009 [P] Unit tests `tests/unit/adhanCopy.test.ts`: `adhanTitle`, `adhanBody`, `reminderTitle` (every minutes value, «الجمعة»), `REMINDER_BODY`, `minutesLabel` (S28 words), `preAdhanFooter` (all mode, each mode, off), `setupBannerLine` and `settingsBannerLine` for 1–4 missing (the four forms of the spec Clarifications, U2), and the S31 / exact-alarm banner strings exactly as the spec Clarifications
- [X] T010 [P] Unit tests `tests/unit/adhanLines.test.ts`: `ADHAN_LINES` equals, character for character, the five lines of spec FR-010 (constitution II); `VOICES` titles, lines and order equal data-model.md «VoiceId and recordings» (incl. Fajr «٣:١٢ دقيقة»)
- [X] T011 [P] Unit tests `tests/unit/plan.test.ts` for `buildPlan`/`buildTestEntry`/`reminderMinutes` (contracts/adhan-module.md rules): 7 local days × 5 adhans; times equal `computeDay` for Cairo; entries at or before `now` skipped (also a reminder in the past with its adhan ahead); sorted by `at`; ids `YYYYMMDD-prayer-kind` and unique; Friday Dhuhr text «الجمعة»; Umm al-Qura in Ramadan Isha = Maghrib + 120 min; silent bell → `PlanEntry.sound` `'silent'` and reminder unaffected; `tone` voice → non-Fajr `'tone'`, Fajr `voice: 'fajr'` `sound: 'adhan'`; `PlanEntry.gradual` and `PlanEntry.respectSilent` copied (data-model.md «PlanEntry»); reminder minutes 0 → none; `each` mode per prayer; `AdhanScreenData` fields (data-model.md) incl. `durationMs` per voice; count ≤ 70
- [X] T012 [P] Unit tests `tests/unit/adhanBanner.test.ts`: `missingSteps` and `adhanBanner` order notifications → exact alarms → setup (home only), `null` when complete (FR-028, FR-030; data-model.md «SetupState», «Banner»)

### Implementation

- [X] T013 Add `AppSettings.adhanBells`, `AppSettings.adhanVoice`, `AppSettings.adhanGradual`, `AppSettings.adhanRespectSilent`, `AppSettings.preAdhan` with defaults and per-field validation to `src/settings/settings.ts` (data-model.md «AppSettings»; `schemaVersion` stays 1), plus `PreAdhan`/`PreAdhanMinutes`/`VoiceId` types
- [X] T014 [P] `src/adhan/lines.ts` (FR-010) and `src/adhan/voices.ts` (data-model.md «VoiceId and recordings»; real durations from the four files)
- [X] T015 [P] `src/adhan/copy.ts`: all strings of contracts/adhan-module.md «copy.ts», digits via `toArabicDigits`
- [X] T016 `src/adhan/plan.ts`: `buildPlan`, `buildTestEntry`, `reminderMinutes`, `PLAN_DAYS` producing data-model.md `PlanEntry.id`, `PlanEntry.kind`, `PlanEntry.at`, `PlanEntry.sound`, `PlanEntry.voice` (and `PlanEntry.screen` as `AdhanScreenData`) using `computeDay`, `localDateOf`, `addDays`, `prayerLabel`, `formatTime`, `hijriDate`/`formatHijri` (research R7; depends on T013–T015)
- [X] T017 [P] `src/adhan/banner.ts`: `missingSteps`, `adhanBanner`
- [X] T018 Native plan core: `adhan/PlanStore.kt` (SharedPreferences `taha_adhan`, keys of data-model.md «Native store»), `adhan/AdhanScheduler.kt` (cancel old ids, `setAlarmClock` for adhan with show-intent to «المواقيت», `setExactAndAllowWhileIdle` for reminders, `setAndAllowWhileIdle` when `canScheduleExactAlarms()` is false; request codes from ids; research R2), `adhan/AdhanNotifications.kt` (channels `adhan` «الأذان» and `pre_adhan` «التنبيه قبل الأذان», research R3)
- [X] T019 `adhan/TahaAdhanModule.kt` + `adhan/TahaAdhanPackage.kt` with `setPlan`, `ensureDailyRefresh`, `getPlanInfo`, `getSetupState`, `openSetupStep` (`adhan/SetupSteps.kt`: states and intents of research R8, autostart component list), `takeOpenRequest`/`onOpenRequest` (MainActivity `onNewIntent` forwards `open`); other methods as stubs; register in `MainApplication.kt` (contracts/native-adhan.md)
- [X] T020 `src/adhan/sync.ts`: `replanNow` (no location → `setPlan('[]')`), `startAdhanSync` (replan on start, on `AppState` `active`, on location or plan-field change debounced 300 ms; `ensureDailyRefresh`); call it from `src/App.tsx`; replace the spike's headless task in `index.js` with `replanNow` (research R10, R6); unit test `tests/unit/adhanSync.test.ts` for the triggers and debounce with the mock
- [X] T021 [P] `src/adhan/useSetupState.ts`: reads `getSetupState` on mount, focus and `AppState` `active`; exposes `missing` and `complete`

**Checkpoint**: unit tests pass; on a device, `getPlanInfo()` shows the 7-day plan after opening the app.

## Phase 3: User Story 1 — hear the adhan at prayer time (P1) 🎯 MVP

**Goal**: the adhan plays at the minute with the right voice; S15 over the lock screen or the stop notification; silent rules; audio focus; gradual volume.

**Independent test**: quickstart steps 5–11.

- [X] T022 [P] [US1] JUnit `android/app/src/test/java/app/taha/quran/adhan/AdhanDecisionTest.kt`: >10 min late → drop; bell silent → silent; ringer silent/vibrate or DND not "all" with `respectSilent` → silent, without → adhan; in call (`IN_CALL`, `IN_COMMUNICATION`) → silent regardless; `tone` → tone; on time → adhan (research R3)
- [X] T023 [P] [US1] Component tests `tests/components/adhanScreen.test.tsx`: for each prayer the time, suffix, date line, «حان الآن موعد», «صلاة <name>», the line of FR-010, place; Friday «صلاة الجمعة»; «إيقاف الأذان» calls `stopAdhan`; «كتم الصوت» calls `muteAdhan` and the screen stays; after `onAdhanEnded` or with no current adhan the screen renders nothing; Arabic labels; same colors in light and dark
- [X] T024 [US1] `adhan/AdhanDecision.kt`: pure `decideAdhan(entry, now, phone)` (depends on T022)
- [X] T025 [US1] `adhan/AdhanService.kt`: foreground service `mediaPlayback` with `MediaPlayer` on the asset, `USAGE_ALARM` + `CONTENT_TYPE_MUSIC`, `AUDIOFOCUS_GAIN_TRANSIENT` (loss → stop), gradual 0.15→1.0 over 12 s, partial wake lock, ongoing notification (title/body from the entry, action «إيقاف الأذان», delete intent = stop, content and full-screen intent → `AdhanActivity` when `canUseFullScreenIntent`), stop/mute/end per data-model.md state diagram, replace on a new adhan, `onAdhanEnded` to JS; start `AdhanActivity` directly when the app is in front (research R4, R5); declare it in the manifest with `foregroundServiceType="mediaPlayback"`
- [X] T026 [US1] `adhan/AdhanAlarmReceiver.kt`: load entry from `PlanStore`, `decideAdhan`, then silent notification / tone (`RingtoneManager` default notification sound once + notification) / start `AdhanService`; declare in the manifest (not exported) (research R3)
- [X] T027 [US1] `adhan/AdhanActivity.kt` (`ReactActivity`, component `TahaAdhan`, `showWhenLocked`, `turnScreenOn`, own task, `excludeFromRecents`, `singleInstance`, portrait) in the manifest; `stopAdhan`, `muteAdhan`, `getCurrentAdhan`, `testAdhan` in `TahaAdhanModule.kt` (contracts/native-adhan.md)
- [X] T028 [P] [US1] `src/adhan/AdhanArt.tsx`: the five S15 skies, sun/moon/stars and mosque redrawn from `docs/design/html/S15Adhan*.html` with react-native-svg, fixed colors, labelled «مسجد وقت صلاة <name>»
- [X] T029 [US1] `src/adhan/AdhanScreen.tsx` per S15 (FR-009, FR-010, FR-012): reads `getCurrentAdhan`, listens to `onAdhanEnded` and then renders nothing (the activity finishes itself natively, contracts/navigation.md); registered as `TahaAdhan` in `index.js`; ignores system font scale; makes T023 pass
- [ ] T030 [US1] Device check: quickstart steps 5–11 with `testAdhan` from a debug call and with a real alarm a few minutes ahead (place change), phone locked, app swiped away, airplane mode

**Checkpoint**: the adhan plays and stops on the owner's phone.

## Phase 4: User Story 6 — the adhan keeps working by itself (P1)

**Goal**: 7 days always scheduled; rebuilt after restart, time/zone change, update, exact-permission change; daily job.

**Independent test**: quickstart steps 15–19.

- [X] T031 [US6] `adhan/AdhanSystemReceiver.kt` for `BOOT_COMPLETED`, `TIME_SET`, `TIMEZONE_CHANGED`, `MY_PACKAGE_REPLACED`, `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`: re-register the stored plan with `AdhanScheduler`, then enqueue one-time unique `AdhanRefreshWorker` (`REPLACE`); manifest entry (research R6)
- [X] T032 [US6] Finish `adhan/AdhanRefreshWorker.kt` from the spike: periodic unique work every 24 h (`KEEP`) via `ensureDailyRefresh`, one-time work from T031, logging failures to Crashlytics through the crash module path only
- [X] T033 [P] [US6] Extend `tests/unit/plan.test.ts`: a plan built just before midnight, across a DST change (London 28 March 2027), and after a time-zone change still has 7 days of future entries matching `computeDay` (FR-001, FR-004)
- [ ] T034 [US6] Device check: quickstart steps 15–19 (restart without opening, time-zone change, city/method/madhab change, next-morning daily job via `getPlanInfo`)

## Phase 5: User Story 2 — get the adhan ready in first run (P1)

**Goal**: S22 as the third step with three dots; S12; Home setup banner.

**Independent test**: quickstart steps 1–4.

- [X] T035 [P] [US2] Component tests `tests/components/adhanSetup.test.tsx`: S22 texts and four rows; each button calls `openSetupStep` (notifications: `PermissionsAndroid.request` first on API 33+); granted rows show «تم»; state re-read on focus; «اسمع» toggles `playPreview`/`stopPreview` with the chosen voice; «غيّر» navigates to `AdhanVoice`; «خلصت» and «بعدين، فكّرني من الرئيسية» reset to `Tabs`; three dots, third active
- [X] T036 [P] [US2] Component tests `tests/components/battery.test.tsx`: S12 header, intro, the three steps with «تم» or «افتح الإعدادات», step 4 only when `autostartAvailable`, «جرّب الأذان دلوقتي» calls `testAdhan` with `buildTestEntry`'s entry
- [X] T037 [P] [US2] Component tests in `tests/components/adhanBanners.test.tsx` (Home part): S01 banner with `setupBannerLine(missing)` opens `Battery`; hidden when complete or when a higher banner applies (FR-028, FR-030)
- [X] T046 [US2] `playPreview`/`stopPreview`/`onPreviewEnded` in `adhan/TahaAdhanModule.kt` (second `MediaPlayer`, `USAGE_MEDIA`; `tone` plays the default notification sound) (research R4; moved here from US4 for S22 «اسمع», analysis D1)
- [X] T038 [US2] `src/adhan/AdhanSetupScreen.tsx` per S22 (FR-027), using `useSetupState`, `PrimaryButton`, text button, `ProgressDots`; `FIRST_RUN_STEPS = 3` in `src/firstRun/FirstRunLayout.tsx` (S20/S21 show three dots)
- [X] T039 [US2] `src/adhan/BatteryScreen.tsx` per S12 (FR-029) with «جرّب الأذان دلوقتي»
- [X] T040 [US2] `src/adhan/AdhanBanner.tsx`: S01-style setup banner and S31-style banner component (title, line, button, icon), light and dark
- [X] T041 [US2] Navigation: `AdhanSetup`, `Battery`, `AdhanVoice` routes in `src/navigation/types.ts` and `src/navigation/RootNavigator.tsx`; location found / picker `firstRun` → `AdhanSetup`; S22 finish → reset `Tabs` (contracts/navigation.md); update the feature 2/3 navigation tests that expected a reset to `Tabs` after location
- [X] T042 [US2] Home banner in `src/screens/HomeScreen.tsx` via `adhanBanner(state, 'home')` (setup case here; the other two banners render through the same slot in US7)

## Phase 6: User Story 3 — adhan or silent per prayer (P1)

**Goal**: bells on S04.

**Independent test**: quickstart step 12.

- [X] T043 [P] [US3] Component tests `tests/components/bells.test.tsx`: five bells (none on sunrise), tap toggles `AppSettings.adhanBells` (data-model.md) and the icon, a11y label «جرس <prayer>، بصوت الأذان/صامت», notifications off → off icon for all, Friday row label «الجمعة»
- [X] T044 [US3] Bells in `src/screens/PrayerTimesScreen.tsx` per S04/S31 (FR-017), 48dp target; the change triggers a re-plan through `sync.ts`

## Phase 7: User Story 4 — choose the adhan voice (P2)

**Goal**: S24 with previews and the two switches.

**Independent test**: quickstart step 13.

- [X] T045 [P] [US4] Component tests `tests/components/adhanVoice.test.tsx`: two groups and «الصوت» group as S24; choosing a row saves `AppSettings.adhanVoice` at once (data-model.md); play buttons call `playPreview(id)` and switch to stop; one preview at a time; `onPreviewEnded` resets the icon; leaving calls `stopPreview`; switches save `AppSettings.adhanGradual` and `AppSettings.adhanRespectSilent`; the note text; whole switch rows are pressable
- [X] T047 [US4] `src/adhan/AdhanVoiceScreen.tsx` per S24 (FR-018–FR-021)
- [X] T048 [US4] Settings «التلاوة والأذان» group with row «صوت الأذان» (speaker icon, value = voice title) → `AdhanVoice` in `src/screens/SettingsScreen.tsx` (FR-031); update `tests/components/prayerSettings.test.tsx` expectations

## Phase 8: User Story 5 — reminder before the adhan (P2)

**Goal**: S28 sheet with per-prayer rows, reminder notifications, footer.

**Independent test**: quickstart step 14.

- [X] T049 [P] [US5] Component tests `tests/components/preAdhanSheet.test.tsx`: chips «مقفول»…«٣٠ دقيقة» with the current one dark; switch on → five rows (name + duration), tapping a row opens its chips under it, one open at a time; draft until «تم» saves `AppSettings.preAdhan` (data-model.md); «قفل»/backdrop discard; switch off returns to the single value; Settings row value «١٠ دقايق» / «مقفول» / «لكل صلاة»; S04 footer starts with `preAdhanFooter`
- [X] T050 [US5] `src/adhan/PreAdhanSheet.tsx` per S28 and Clarification Q2 (FR-023), on the `Modal` sheet pattern of `src/ui/BottomSheetList.tsx`
- [X] T051 [US5] Settings row «التنبيه قبل الأذان» (bell icon) opening the sheet in `src/screens/SettingsScreen.tsx` (FR-031); S04 footer prefix in `src/screens/PrayerTimesScreen.tsx` (FR-025)
- [X] T052 [US5] Reminder notifications in `adhan/AdhanAlarmReceiver.kt` + `adhan/AdhanNotifications.kt`: `pre_adhan` channel, title/body from the entry, tap → `MainActivity` with `open=prayer`; JS handles `takeOpenRequest`/`onOpenRequest` in `src/App.tsx` → `Tabs › Prayer › PrayerTimes` (FR-024, FR-024a; contracts/navigation.md); test in `tests/components/openRequest.test.tsx`

## Phase 9: User Story 7 — know when something blocks the adhan (P2)

**Goal**: S31 and exact-alarm banners on Home and S04; S11 banner in Settings.

**Independent test**: quickstart steps 20–22.

- [X] T053 [P] [US7] Extend `tests/components/adhanBanners.test.tsx`: S04 and Home show S31 when notifications are off, the exact-alarm banner when exact alarms are off, only one at a time; buttons call `openSetupStep('notifications')` / `openSetupStep('exactAlarms')`; Settings S11 banner «الأذان ممكن ميشتغلش» with the missing count opens `Battery`
- [X] T054 [US7] Banners on `src/screens/PrayerTimesScreen.tsx` and `src/screens/HomeScreen.tsx` via `adhanBanner` (FR-030); S11 banner in `src/screens/SettingsScreen.tsx` (FR-028)
- [X] T055 [US7] When `exactAlarms` changes to true on `AppState` `active`, re-plan so alarms become exact (`sync.ts`; research R2)

## Phase 10: Polish

- [X] T056 [P] Design and a11y pass on S22, S12, S24, S28, S15, banners and bells against `docs/design/html/` in light and dark (S15 fixed), 48dp targets, Arabic labels, no font scaling (constitution IV)
- [X] T057 [P] Privacy check: no network code added in `src/adhan/` or `adhan/`; `docs/privacy-policy.md` still true (notifications, alarms, on-device settings); note the Play Console declarations (full-screen intent, exact alarms) in `docs/spec.md` «قبل النشر» only if missing
- [X] T058 [P] Update `CLAUDE.md`: feature 3 «done, merged» stays; feature 4 status; `src/adhan/` and `app.taha.quran.adhan` in «Where things are»
- [ ] T059 Run `npm run typecheck`, `npm run lint`, `npm test`, `./gradlew :app:testDebugUnitTest`; push; CI APK green
- [ ] T060 Owner runs the full [quickstart.md](./quickstart.md) on their phone and on a battery-saving brand (constitution III, SC-001–SC-008)

## Dependencies

- Setup → Foundational → stories. T007 (spike) gates the rest of Foundational.
- US1 needs Foundational. US6 needs US1's receiver (T026) for real firing and T007's worker.
- US2 needs US1's `testAdhan` (S12 button); the preview method T046 now sits in US2 (analysis D1),
  so its ID is out of sequence.
- US3, US4, US5 need only Foundational (+ US1 to hear the result). US7 uses US2's banner
  component (T040) and Home slot (T042).
- Order: US1 → US6 → US2 → US3 → US4 → US5 → US7 → Polish.

## Parallel examples

- Setup T002–T006 together after T001.
- Foundational tests T008–T012 together; then T014, T015, T017, T021 together.
- US1: T022, T023, T028 together.
- US2: T035, T036, T037 together.

## Implementation strategy

MVP = Setup + Foundational + US1 + US6 (the adhan fires on time and keeps firing), tried on the
owner's phone first. Then US2 and US3 (P1), then US4, US5, US7, each tried on a phone before the
next, then Polish and the full quickstart.
