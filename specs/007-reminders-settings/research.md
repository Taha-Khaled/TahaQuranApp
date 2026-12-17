# Research: Adhkar reminders, Settings & About

## R1 One plan for the adhan and the reminders

- **Decision**: adhkar reminders are `PlanEntry` items of a new kind `'adhkar'` in the same plan JS
  already sends with `TahaAdhan.setPlan` (feature 4 research R1). `replanNow` builds the adhan's 7
  days and the reminders' 2 days (constitution III) and sends one list. The native store, the
  scheduler (exact `setExactAndAllowWhileIdle` when allowed, else inexact), the restart/time/update
  receiver, the daily WorkManager re-plan and the headless JS task are reused untouched.
- **Rationale**: those paths are already tested on the adhan; a second scheduler would duplicate
  every one of them and could drift. Entry ids start with `adhkar-` so they never collide with
  adhan ids.
- **Alternatives**: a separate native scheduler for reminders (duplicate code, two daily jobs);
  JS-only notifications with a library (new dependency, cannot survive restart without native code).

## R2 Firing an adhkar entry

- **Decision**: `AdhanFire.fire` sends `kind == "adhkar"` to `AdhkarReminders`: drop if more than
  **30 min** late (inexact alarms in Doze can be ~10–15 min late; a reminder an hour late is
  noise), else record it as the last shown and post a normal notification on channel `adhkar`
  «تذكير بالأذكار» (`IMPORTANCE_DEFAULT`, the phone's notification sound, never the adhan's), with
  `CATEGORY_REMINDER`, `setWhen(at)`, auto-cancel and a tap intent that carries the entry's open
  target. The adhan decision (`decideAdhan`) is not called for adhkar entries.
- **Rationale**: FR-010; keeps the adhan path byte-identical; the late rule is pure and JUnit-tested.
- **Alternatives**: the 10-min adhan limit (drops too many reminders when exact alarms are off).

## R3 Rotation without JS at fire time

- **Decision**: when a short reminder is shown, the native side stores its reminder id (1–31) and
  time in `taha_adhan` prefs (`adhkarLast`). On every re-plan JS reads it with
  `getLastAdhkarShown()` and gives the planned short slots, in time order, the next enabled items
  after it (wrapping). Morning/evening entries do not move the rotation.
- **Rationale**: entries planned but never shown (re-plan, quiet hours, settings change) never use up
  a dhikr, so «no repeat before all were shown» (Q5, SC-002) holds; turning a type on or off keeps
  the position (FR-005).
- **Alternatives**: a counter kept in JS (wrong when the app stays closed and the background re-plan
  does not run); random choice (rejected by the owner, Q5 B).

## R4 Slots of a day

- **Decision**: a pure `slots(day, settings, times)`:
  - morning = Fajr + delay, evening = Asr + delay (from `computeDay` for the saved city, as the adhan
    plan; off → none);
  - short: «كل ساعة» every whole hour, «كل ساعتين» even hours, «٣ مرات» 10, 15, 20, «أوقات معينة» the
    chosen hours; then remove those inside the quiet hours `[from, to)` (crossing midnight when
    `from > to`) and those in the same minute as a morning or evening slot;
  - nothing at all when the master switch is off; no short slots when every type is off;
  - only slots later than now are planned.
- **Rationale**: FR-001–FR-007 and the approved edge cases in one tested function.

## R5 Opening the app from a reminder

- **Decision**: entries carry `open`: `'adhkar:morning'`, `'adhkar:evening'` or
  `'adhkar:general:<id>'`. `OpenRequests` builds the tap intent with that target (the adhan's
  `'prayer'` stays). JS `openTarget` navigates to `Tabs › Adhkar › Adhkar` with `{ tab }` or
  `{ tab: 'general', focus: id }`; the Adhkar screen scrolls to the card and highlights it for the
  same 1.5 s as a favorite (feature 6). Ignored during first run, as today.
- **Rationale**: FR-008 with the existing request channel (cold start and running app both work).

## R6 Settings record

- **Decision**: `AppSettings.adhkarReminders` (data-model.md), parsed with defaults for missing or
  bad fields; `schemaVersion` stays 1 (adding a field with a default is compatible). `planKey` in
  `sync.ts` includes it, so any S16 change re-plans after the 300 ms debounce.

## R7 S16 controls

- **Decision**: chips and switches as the board; the morning/evening delays and «من»/«لحد» use the
  existing `BottomSheetList` (single choice with a circle). «أوقات معينة» uses the same sheet in a
  multiple mode: rows toggle a check, at most 5, and the sheet's button «احفظ» is disabled with 0
  checked. «من» hides the hour chosen for «لحد» and the other way round. With the master switch off
  the rest is `opacity 0.4`, not focusable, values kept. The notifications-off banner is the S31
  `AlertBanner` with its button to the phone's notification settings.

## R8 About data

- **Decision**: `scripts/build-about.js` (run by hand, no network) writes `src/about/data/about.json`:
  - `policy`: blocks parsed from `docs/privacy-policy.md` (headings, paragraphs with bold spans,
    bullet lists, the permissions table), dropping the note line «هذه نسخة من الدوك…»; text kept
    as written;
  - `sources`: the 8 entries of FR-021 (hand-written in the script, each pointing to its license
    files);
  - `licenses`: the texts of `licenses/**`, the JS production dependencies' license files from
    `node_modules` (name, version, license, text), and the Android libraries of
    `data/android-licenses.json` with one full text per license kind.
  A Jest test rebuilds in memory and fails if the file differs (stale data), and checks the policy
  blocks contain every sentence of the markdown.
- **Rationale**: offline (Q2), one reviewed file, no markdown renderer in the app.
- **Alternatives**: rendering markdown at runtime (needs a parser in the bundle); a web page (needs a
  URL and network).

## R9 Android libraries list

- **Decision**: `data/android-licenses.json` is hand-written from `./gradlew :app:dependencies
  --configuration releaseRuntimeClasspath` (groups: AndroidX, Kotlin and coroutines, WorkManager,
  Firebase, OkHttp/Okio, Fresco, Hermes, MMKV core, Facebook libraries…) with their license kind
  (mostly Apache 2.0, some MIT/BSD). A CI-free check is not possible without Gradle, so the plan
  adds a quickstart step to re-run the command before release and compare.
- **Alternatives**: a Gradle licenses plugin (new build dependency and network at build time).

## R10 App version

- **Decision**: `gen-build-flags.js` also writes `APP_VERSION` from `versionName` in
  `android/app/build.gradle` («1.0» → shown «١٫٠»).

## R11 «بلّغ عن خطأ»

- **Decision**: `Linking.openURL('mailto:taha.app.support@gmail.com?subject=…&body=…')` with the
  subject «طه - بلاغ أو اقتراح» and a body of two empty lines then «—», «نسخة التطبيق: ١٫٠»,
  «الموبايل: <brand> <model>», «أندرويد: <release>» (from `Platform.constants`). If it throws (no
  email app), the approved message shows in a small sheet with the address selectable.

## R12 Bell on the Adhkar tab

- **Decision**: the bell feature 6 hid comes back next to «السبحة» on S09/S38 (same size and label
  «إعدادات الأذكار»), navigating to the root route `AdhkarSettings`; Settings' rows go to the same
  route, so back returns to where it came from.
