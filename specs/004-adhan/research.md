# Research: Adhan

Decisions for [plan.md](./plan.md). Each item: decision, why, what else was considered.

## R1. Who computes, who schedules

- **Decision**: JavaScript plans, Kotlin schedules and plays.
  - JS (`src/adhan/plan.ts`, pure) turns location + settings + `computeDay` (feature 3, with the
    Umm al-Qura Ramadan rule) into a **plan**: every adhan and reminder for the next 7 days, each
    with its instant, its sound mode and all its ready-made Arabic text (title, line, adhan-screen
    fields). Kotlin never computes a prayer time and never formats Arabic.
  - Kotlin (`TahaAdhan` module) stores the last plan as JSON in its own `SharedPreferences`,
    cancels the old alarms and registers the new ones.
  - When JS cannot run (phone restart, time change, app update), receivers re-register the
    **stored** plan natively at once, then ask for a JS re-plan (R6). The stored plan covers up to
    7 days, so even a failed re-plan leaves days of correct adhans.
- **Why**: one source of prayer times (`computeDay`, owner's request; the screen and the adhan can
  never disagree); text and Friday naming stay in tested TS; native code only does what JS cannot
  (constitution: alarms, service, full-screen, receivers, audio focus).
- **Considered**: porting the times to Kotlin (`adhan-kotlin`): two copies of the math and of the
  Ramadan rule that can drift; rejected. Scheduling from JS only: dies with the JS runtime, can't
  survive reboot; rejected.

## R2. Alarm types

- **Decision**:
  - Adhan: `AlarmManager.setAlarmClock(...)`. It is exempt from Doze throttling, wakes the phone
    at the exact minute, and allows the foreground service start (R4). Its "show" intent opens
    «المواقيت».
  - Reminder: `setExactAndAllowWhileIdle(RTC_WAKEUP, ...)`.
  - No exact-alarm permission (`canScheduleExactAlarms() == false`): both use
    `setAndAllowWhileIdle(RTC_WAKEUP, ...)` (inexact, may be minutes late, FR-003), and the plan
    is rebuilt exact as soon as the permission comes back
    (`ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`, and on app open).
- **Why**: `setExactAndAllowWhileIdle` alarms are rate-limited in Doze (Android documents "about
  every minute" normally and up to ~15 minutes in idle), so a reminder a few minutes before could
  delay the adhan itself. `setAlarmClock` has no such limit; it is what alarm and adhan apps use.
- **Side effect for the owner**: Android shows a small alarm-clock icon in the status bar and the
  next adhan time as "next alarm" on some lock screens while an alarm-clock alarm is pending. This
  is the price of the exact minute; listed in the plan for the owner's OK.
- **Considered**: `setExactAndAllowWhileIdle` for the adhan (no icon, but late in Doze); rejected
  for constitution III.

## R3. What happens at the alarm (decision at fire time)

- **Decision**: `AdhanAlarmReceiver` (Kotlin) reads the entry from the stored plan and decides,
  with a pure Kotlin function `decideAdhan(entry, phone)` (unit-tested with JUnit):
  1. More than 10 minutes late (phone was off, clock moved forward): drop it (FR-004).
  2. Bell silent, or `respectSilent` and (ringer mode not normal, or DND filter is not "all"), or
     the phone is in a call (`AudioManager.mode` is `IN_CALL` / `IN_COMMUNICATION`): **silent**:
     post the adhan notification without sound and without full-screen (FR-011).
  3. Voice «تنبيه بسيط» (non-Fajr): **tone**: post the adhan notification and play the default
     notification sound once with `RingtoneManager` (notification usage, so the system's own
     silent/DND rules apply too).
  4. Else **adhan**: start `AdhanService` (R4).
- Reminder alarms just post the reminder notification (FR-023, FR-024a).
- **Why**: the ringer, DND and call state are only known at that minute. Reading them needs no
  extra permission.
- **Channels** (created once, names in Arabic): `adhan` «الأذان» (high importance, no channel
  sound: the sound comes from the service or the tone), `pre_adhan` «التنبيه قبل الأذان» (default
  importance, default sound). Adhkar and hadith channels come with their features.

## R4. Playing the adhan

- **Decision**: `AdhanService`, a foreground service of type `mediaPlayback`, started from the
  alarm receiver (allowed: alarm-clock alarms are an exemption to background service starts).
  - `MediaPlayer` on the bundled recording, `AudioAttributes.USAGE_ALARM` with
    `CONTENT_TYPE_MUSIC`. It follows the **alarm
    volume**, so a phone with media volume at zero still hears the adhan; with headphones it plays
    like an alarm (also out loud). The spec's edge case is updated to say so.
  - Audio focus `AUDIOFOCUS_GAIN_TRANSIENT` (other apps pause and resume by themselves, FR-013);
    focus is abandoned at the end, on stop and on mute. A call starting (focus loss) stops the
    adhan.
  - Gradual volume (FR-014): player volume from 0.15 to 1.0 in steps over 12 seconds.
  - Notification (ongoing, `adhan` channel): title and line from the plan, action «إيقاف الأذان»,
    delete intent = stop, content intent = the adhan screen, full-screen intent to the adhan
    screen when allowed (R5).
  - Stop: stop player, abandon focus, cancel notification, tell the screen (`onAdhanEnded`).
    Mute: same for the sound, but the service and screen stay until the recording's end time,
    then end (FR-012). A new adhan replaces a playing one (FR-016).
  - A wake lock (partial, until the end) keeps playback going with the screen off.
- **Recordings**: `assets/adhan/*.m4a` are added to the APK's assets by Gradle
  (`sourceSets.main.assets.srcDirs += "$rootDir/../assets/adhan"`), no copy kept in `android/`.
  m4a is stored uncompressed by default, so `MediaPlayer` opens it with an asset file descriptor.
- **Previews** (S22 «اسمع», S24 play buttons) use a second, short-lived `MediaPlayer` in the
  module with `USAGE_MEDIA`, one at a time, stopped when the screen leaves (FR-019).
- **Considered**: a notification-channel sound (cannot change after creation, no stop or gradual
  volume, docs/spec.md rejects it); a JS audio library (no reason: the service must be native
  anyway, and previews are a few lines of Kotlin; no new npm dependency).

## R5. The adhan screen (S15)

- **Decision**: a second activity `AdhanActivity` (a `ReactActivity` rendering the JS component
  `TahaAdhan`, registered next to `Taha` in `index.js`), with `showWhenLocked`, `turnScreenOn`,
  its own task (`taskAffinity=""`, `excludeFromRecents`, `launchMode="singleInstance"`), portrait.
  It shares the app's single React host, so no second JS runtime.
  - Opened by the notification's full-screen intent when allowed
    (`NotificationManager.canUseFullScreenIntent()` on Android 14+, always allowed below), and by
    tapping the notification otherwise. When the app is already in front at the minute, the
    service starts the activity directly (spec edge case).
  - The JS screen reads the playing adhan from `TahaAdhan.getCurrentAdhan()` and listens to
    `onAdhanEnded` to close (`finishAndRemoveTask`), returning the user to what they were doing.
  - Art: the five S15 skies and mosque from `docs/design/html/S15Adhan*.html`, redrawn with
    react-native-svg; fixed colors (no dark variant). Verses in the Amiri font as written in
    FR-010 (constitution II: the strings are stored once in `src/adhan/lines.ts` and tested
    character for character against the spec).
- **Why**: one UI technology; the sound does not wait for JS (the service starts first), so a
  cold JS start only delays the picture, never the adhan.
- **Considered**: a native XML/Compose screen (duplicates the art and the type); opening
  `MainActivity` on a route (would pull the whole app over the lock screen).

## R6. Re-planning without the app open

- **Decision**: WorkManager (`androidx.work:work-runtime-ktx`, named by the constitution).
  - `AdhanRefreshWorker`, unique periodic work every 24 h (`KEEP`), enqueued on every app open.
  - The same worker as one-time unique work (`REPLACE`) from `AdhanSystemReceiver` on
    `BOOT_COMPLETED`, `TIME_SET`, `TIMEZONE_CHANGED`, `MY_PACKAGE_REPLACED` and
    `SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`, right after the receiver re-registered the
    stored plan natively (R1).
  - The worker starts the React host if needed and runs the headless JS task `TahaAdhanReplan`
    (registered with `AppRegistry.registerHeadlessTask`), the same way `HeadlessJsTaskService`
    does but without a service (a service cannot be started from the background on Android 8+).
    It waits for the task's finish event, with a 30-second timeout; failure → `Result.retry()`.
  - The JS task: read settings and location from MMKV, `buildPlan`, `TahaAdhan.setPlan`.
- **Why**: a re-plan needs `computeDay` (R1). WorkManager survives restarts and is the
  constitution's choice. Time-zone and clock changes don't move prayer instants, but they move
  local days, so a re-plan follows.
- **Risk**: headless JS from a worker is less common in the New Architecture; task T-spike in
  the first phase proves it on a device before the rest is built. Fallback if it fails: run the
  re-plan on every app open only and keep the 7-day window natively (worse after 7 days closed).

## R7. The plan (pure TS)

- **Decision**: `buildPlan(now, location, settings) → PlanEntry[]` in `src/adhan/plan.ts`.
  - Days: today and the next 6 (local dates via `localDateOf`/`addDays`), `computeDay` for each.
  - Adhan entries for the five prayers; reminder entries at `time − minutes` when minutes > 0.
  - Entries at or before `now` are skipped (FR-004).
  - Stable ids `YYYYMMDD-prayer-kind` (e.g. `20261216-asr-adhan`); the native side derives the
    `PendingIntent` request code from the id and cancels the previous plan's ids first.
  - Text: built with feature 3's `prayerLabel` (Friday → «الجمعة»), `formatTime`, `formatHijri`,
    the place name, and `src/adhan/copy.ts` (FR-024a, owner's approved strings). The reminder
    minutes use S28's own words («٥ دقايق», «١٠ دقايق», «١٥ دقيقة», «٢٠ دقيقة», «٣٠ دقيقة»).
  - At most 70 entries, far under Android's 500-alarm limit.
- **Why**: everything that decides "what and when" is plain, deterministic TS with unit tests
  (constitution workflow gate).

## R8. Setup steps and permissions

- **Decision**: `TahaAdhan.getSetupState()` returns `{ notifications, exactAlarms, fullScreen,
  battery, autostartAvailable }`, re-read on screen focus and on `AppState` `active`.
  - Notifications: `NotificationManagerCompat.areNotificationsEnabled()`; ask with
    `PermissionsAndroid` `POST_NOTIFICATIONS` on Android 13+; if Android won't ask again (or
    below 13), open the app's notification settings.
  - Exact alarms: `canScheduleExactAlarms()` (always true below 12);
    `ACTION_REQUEST_SCHEDULE_EXACT_ALARM`.
  - Screen over the lock screen: `canUseFullScreenIntent()` on 14+ (true below);
    `ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT`.
  - Battery: `PowerManager.isIgnoringBatteryOptimizations()`; the button opens the app's details
    page (where «بدون قيود» lives), not the direct "ignore optimizations" dialog, which needs a
    permission Play restricts.
  - Autostart (S12 step 4): a known component per brand (Xiaomi, Oppo, Realme, Vivo, Huawei,
    Honor, OnePlus, Asus, Letv); the row shows only if one of them resolves on the phone. It
    can't be read, so it never shows «تم» and doesn't count (spec assumption).
- Setup complete = the four readable steps granted (FR-028). Banners from a pure
  `adhanBanner(state, screen)` (FR-030 order).
- Manifest adds: `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `USE_FULL_SCREEN_INTENT`,
  `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `RECEIVE_BOOT_COMPLETED`,
  `WAKE_LOCK`. Not `USE_EXACT_ALARM` (Play reserves it for alarm-clock and calendar apps) and not
  `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`.
- **Play Console**: declare full-screen intent use (adhan is an alarm-like use) and exact alarms;
  already listed in docs/spec.md «قبل النشر».

## R9. Settings storage

- **Decision**: new fields in the MMKV `settings` record, each with a default, so
  `schemaVersion` stays 1 and `parseSettings` checks each on its own (as feature 3):
  `adhanBells`, `adhanVoice`, `adhanGradual`, `adhanRespectSilent`, `preAdhan` (data-model.md).
- **Why**: one store, one parser, one change event for the re-plan.

## R10. When JS re-plans

- **Decision**: `src/adhan/sync.ts` `syncAdhan()`: on app start, on `AppState` `active`, and on
  any change of the saved location or of a field that feeds the plan (debounced 300 ms). It also
  enqueues the daily worker. Re-plan is cheap (7 × `computeDay` < 50 ms).
- **Why**: covers FR-002's app-side triggers (city, GPS refresh, method, madhab, bells, voice,
  switches, reminder) with one listener, and SC-008.

## R11. First run, third step

- **Decision**: new root route `AdhanSetup` (S22). The location step and the picker in
  `firstRun` mode go to `AdhanSetup` instead of finishing; «خلصت» and «بعدين، فكّرني من الرئيسية»
  finish first run (reset to `Tabs`). `FIRST_RUN_STEPS = 3`; S20/S21/S22 show three dots.
- First-run-done stays "a location is saved" (feature 2). If the app is closed on S22, the next
  start opens Home, where the setup banner leads to S12. No new flag.
- S22 «غيّر» opens S24 (`AdhanVoice` root route, shared with Settings).

## R12. «جرّب الأذان دلوقتي»

- **Decision**: JS builds the entry of the next prayer (`buildTestEntry`) and calls
  `TahaAdhan.testAdhan(entry)`, which runs the same fire path as an alarm, now (R3, R4), but
  ignores the bell so the user hears the voice.

## R13. Tests

- **Decision**:
  - Jest unit: `plan.ts` (7 days, past skipped, Friday, Ramadan Umm al-Qura, reminder minutes,
    per-prayer minutes, bells, ids), `copy.ts`/`lines.ts` (exact strings), settings parsing of the
    new fields, `adhanBanner`, setup counting.
  - Jest component: S22, S24, S28 (per-prayer rows), S12, bells on S04, banners on Home and S04,
    S15 screen (texts and buttons), Settings rows. `TahaAdhan` is mocked in `jest.setup`.
  - JUnit (Kotlin, `android/app/src/test`): `decideAdhan` (late, silent, DND, call, bell, tone).
    CI adds `./gradlew :app:testDebugUnitTest` before the APK build.
  - Device: [quickstart.md](./quickstart.md), including a battery-saving brand (constitution III).

## R14. New dependencies

- `androidx.work:work-runtime-ktx` (Apache-2.0, Google): the daily background job named by the
  constitution. No new npm dependency.
