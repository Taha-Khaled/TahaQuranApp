---
description: "Task list for feature 007: Adhkar reminders, Settings & About"
---

# Tasks: Adhkar reminders, Settings & About

**Input**: design documents in `specs/007-reminders-settings/` ([plan.md](./plan.md), [spec.md](./spec.md),
[research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/),
[quickstart.md](./quickstart.md))

**Tests**: included. The constitution (III) requires scheduling logic to be unit-tested, and the
reminder text must equal the source (II).

**Format**: `[ID] [P?] [Story] Description`. `[P]` = can run in parallel (different files, no
dependency on an unfinished task).

**Before implementing**: main's CI run 49942217377 is green (checked 2026-12-17). The privacy
policy is already updated (17 Dec 2026).

## Phase 1: Setup

- [X] T001 [P] `scripts/gen-build-flags.js`: also write `APP_VERSION` read from `versionName` in `android/app/build.gradle` into `src/config/buildFlags.ts` (research R10); mock-free (the file is generated for Jest by `postinstall`); update the header comment
- [X] T002 [P] Write `data/android-licenses.json` (research R9; spec FR-023): the Android libraries of the release APK grouped by license kind (AndroidX, Kotlin and coroutines, WorkManager, Firebase, OkHttp/Okio, Fresco, Hermes, MMKV core, other React Native Android libraries), with the full text of each license kind once. Gradle runs only in CI: add a temporary step to `.github/workflows/android.yml` that prints `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` to the job log, push, read the log with the job-log script, write the file, and remove the step in the same phase
- [X] T003 `scripts/build-about.js` (spec FR-021–FR-023, SC-006; contracts/about-data.md; data-model.md «AboutData»: `policy`, `sources`, `licenses`): parse `docs/privacy-policy.md` into blocks (h1–h3, paragraphs with bold spans, bullet lists, the permissions table; drop the «هذه نسخة من الدوك…» note), the 8 sources of spec FR-021 in order with their `licenseIds`, and the license texts (`licenses/**`, production JS dependency closure from `node_modules`, `data/android-licenses.json`); exit 1 on every failure listed in the contract; run it and commit `src/about/data/about.json`
- [X] T004 [P] Add the S16 and S29/S36 icons missing from `src/ui/iconPaths.ts` (bell if different from the existing one, warning triangle, book-open, star, chevron up/down) from `docs/design/html/`

## Phase 2: Foundation (blocks every story)

- [ ] T005 `src/reminders/settings.ts` (data-model.md «AdhkarReminders»: `enabled`, `frequency`, `customHours`, `types`, `morningDelay`, `eveningDelay`, `quiet`): type, `DEFAULT_ADHKAR_REMINDERS`, `parseAdhkarReminders(raw)` with the parsing rule; add `adhkarReminders` to `AppSettings`, `DEFAULT_SETTINGS` and `parseSettings` in `src/settings/settings.ts` (`schemaVersion` stays 1, research R6); `tests/unit/remindersSettings.test.ts` (defaults, every invalid field → default, `customHours` filtered/sorted/cut to 5/empty → default, `quiet.from == quiet.to` → default, an old stored record without the field)
- [ ] T006 [P] `src/reminders/slots.ts` (spec FR-001–FR-004, FR-007, SC-003; research R4): pure `slotsForDay(date, settings, times, now)` → `{ at, kind: 'morning' | 'evening' | 'short' }[]`; quiet hours `[from, to)` crossing midnight; same-minute rule; master off → none; all types off → no short; only `at > now`; `tests/unit/remindersSlots.test.ts` (each frequency, defaults give 10/15/20 plus Fajr+30/Asr+30, morning at Fajr 5:00 + 15 inside quiet hours kept, hourly with 23–6 gives 6:00…22:00, quiet off gives 24, quiet 13–15 not crossing midnight, same minute, delays `null`, past slots dropped)
- [ ] T007 [P] `src/reminders/rotation.ts` (spec FR-005; research R3): pure `nextItems(lastId, types, n)` over the 31 reminder items in id order, skipping disabled types (data-model.md «AdhkarReminders».`types` and its type-key mapping), wrapping; `tests/unit/remindersRotation.test.ts` (start without last, wrap, defaults give 28 distinct before repeating (SC-002), toggling a type keeps the position, all off → empty)
- [ ] T008 `src/reminders/plan.ts` (spec FR-001, FR-006, FR-009; data-model.md «PlanEntry, kind 'adhkar'»: `id`, `title`, `body`, `open`, `reminderId`, `prayer`): `buildAdhkarPlan(now, location, settings, lastShown)` for today and tomorrow (2 days, constitution III) from `computeDay` as `src/adhan/plan.ts` does; short titles are the reminder text from `src/adhkar/data.ts` `general` (never retyped), bodies «حصن المسلم · N» / «٢٣ ذكر» / «٢١ ذكر» in Arabic digits; extend `PlanEntry` in `src/adhan/plan.ts` with kind `'adhkar'`, `open?`, `reminderId?`, and make `prayer` optional (absent on adhkar entries; adhan code keeps reading it for its own kinds); `tests/unit/remindersPlan.test.ts` (ids unique and stable, titles byte-equal to `data/azkar_notifications.json`, rotation continues from `lastShown`, nothing when no city, 2 days only, adhan entries unchanged)
- [ ] T009 Native fire path (spec FR-008–FR-010, SC-007; contracts/native-adhan.md; research R2): `android/.../adhan/AdhkarReminders.kt` (pure `shouldShowAdhkar(at, now)` with the 30-min limit; `recordShown(context, id, at)`, `lastShown(context)` in prefs `taha_adhan` key `adhkarLast`, data-model.md «Last shown reminder»); `AdhanFire.fire` routes `kind == "adhkar"` there before the adhan path; `AdhanNotifications.ensureChannels` adds channel `adhkar` «تذكير بالأذكار» (default importance and sound) and `showAdhkar(context, entry)`; `PlanEntry` reads `open` and `reminderId`, and `prayer` with `optString` (absent on adhkar entries); `OpenRequests.intentFor(context, target, requestCode)` (keep `prayerIntent`); `TahaAdhanModule.getLastAdhkarShown()`; spec in `src/adhan/NativeTahaAdhan.ts`; Jest mock in `jest.setup.ts`; `android/app/src/test/.../AdhkarRemindersTest.kt` (late limit edges; adhkar entries never call `decideAdhan`)
- [ ] T010 `src/adhan/sync.ts` (spec FR-009, SC-005, SC-007): `replanNow` sends the adhan plan followed by `buildAdhkarPlan(..., TahaAdhan.getLastAdhkarShown())`; `planKey` includes `adhkarReminders`; update `tests/unit/adhanSync.test.ts` (an S16 change re-plans once after the debounce; appearance alone does not)
- [ ] T011 `src/adhan/openRequests.ts` (spec FR-008; contracts/navigation.md «Notification targets»): handle `adhkar:morning`, `adhkar:evening`, `adhkar:general:<id>` (unknown id ignored; first run ignored); `src/navigation/types.ts` adds `focus?: number` to `AdhkarStackParamList.Adhkar` and the root routes `AdhkarSettings`, `About`, `PrivacyPolicy`, `Licenses`; register stubs in `src/navigation/RootNavigator.tsx`; extend `tests/components/openRequest.test.tsx`

## Phase 3: User Story 1 + 2 - Morning/evening and short reminders (P1) 🎯 MVP

**Goal**: reminders come and open the right place. **Independent test**: quickstart 2–7, 11–12, 14.

- [ ] T012 [US2] `src/adhkar/AdhkarScreen.tsx` (spec FR-008): with `route.params.focus` on «عامة», scroll to that card (`scrollToIndex` with the fallback used in `HisnChapterScreen`), highlight it 1.5 s with `DhikrCard`'s `highlighted`, then clear the param; `tests/components/adhkarFocus.test.tsx` (focus on a far card, unknown id ignored, counting works after)
- [ ] T013 [US1] `tests/components/reminderOpen.test.tsx` (spec FR-008, SC-004): an open request `adhkar:morning` / `adhkar:evening` from a cold start and while running lands on that tab whatever the hour; `adhkar:general:<id>` lands on «عامة» at the dhikr (SC-004 path)

## Phase 4: User Story 3 - Adhkar settings (S16) and the bell (P1)

**Goal**: S16 and the bell. **Independent test**: quickstart 1, 8–10, 13.

- [ ] T014 [P] [US3] `src/reminders/copy.ts`: S16 strings from the board and the approved ones (footer of spec FR-012, the types line of FR-014), delay labels, `formatHour(h)` («١١:٠٠ م», «٦:٠٠ ص»), `frequencyValue(settings)` and `quietValue(settings)` for S11 (spec FR-018: «وقت واحد», «وقتين», «N أوقات», «مقفول»); `tests/unit/remindersCopy.test.ts`
- [ ] T015 [P] [US3] `src/reminders/HourSheet.tsx` (research R7): single mode on `BottomSheetList`; multiple mode with checks, max 5, «احفظ» disabled at 0; hides the excluded hour
- [ ] T016 [US3] `src/reminders/AdhkarSettingsScreen.tsx` (S16, spec FR-011–FR-015): master switch, frequency chips, four type switches, morning/evening rows with the delay sheet, quiet switch with «من»/«لحد», footer; faded and inactive when off (values kept); the types line when all off; the notifications-off `AlertBanner` from `src/adhan/AdhanBanner.tsx` at the top when `useSetupState().notifications` is false; writes through `updateSettings` (data-model.md «AdhkarReminders» fields); Arabic labels on every control
- [ ] T017 [US3] Bell on S09/S38 in `src/adhkar/AdhkarScreen.tsx` next to «السبحة» (research R12, label «إعدادات الأذكار») → `AdhkarSettings`; wire the route in `src/navigation/RootNavigator.tsx`
- [ ] T018 [US3] `tests/components/adhkarSettings.test.tsx`: defaults of US3 scenario 2; each control saves; custom hours max 5 / min 1; all types off line; master off faded and values kept; banner when notifications are off; bell opens S16 and back returns

## Phase 5: User Story 4 - The full Settings screen (P2)

**Goal**: S11 complete. **Independent test**: quickstart 15.

- [ ] T019 [US4] `src/screens/SettingsScreen.tsx` (spec FR-016–FR-019): groups «الأذكار» («تكرار الأذكار» with `frequencyValue`, «لا تزعجني» with `quietValue`, both → `AdhkarSettings`) and «طه» («عن التطبيق والمصادر», «الإصدار ١٫٠» from `APP_VERSION`, → `About`); no «القارئ», «مساحة التلاوات», «إشعار حديث اليوم»
- [ ] T020 [US4] Extend `tests/components/SettingsScreen.test.tsx`: five groups in order, the hidden rows absent, values for every frequency and quiet state, navigation of the new rows

## Phase 6: User Story 5 - About, sources and licenses (P2)

**Goal**: S29/S36, policy, licenses, «بلّغ عن خطأ». **Independent test**: quickstart 16–17.

- [ ] T021 [P] [US5] `src/about/data.ts` typed access to `about.json`; `tests/unit/aboutData.test.ts` (contracts/about-data.md: in-memory rebuild equals the file, 8 sources in order, «٨ مصادر», every policy line present)
- [ ] T022 [P] [US5] `src/about/report.ts` (research R11): `openReport()` builds the mailto (subject «طه - بلاغ أو اقتراح», version/model/Android lines from `APP_VERSION` and `Platform.constants`) and returns `false` when `Linking.openURL` fails; `tests/unit/aboutReport.test.ts`
- [ ] T023 [US5] `src/about/AboutScreen.tsx` (S29/S36, spec FR-020–FR-021, FR-024): header, icon, name, «الإصدار ١٫٠ · مجاني», the three rows, the «المصادر» card opening and closing in place with the entries; the no-email message (sheet with the selectable address)
- [ ] T024 [P] [US5] `src/about/PolicyScreen.tsx` (FR-022) and `src/about/LicensesScreen.tsx` (FR-023): render the blocks and the license texts (long text in a `FlatList` of sections), offline
- [ ] T025 [US5] Wire `About`, `PrivacyPolicy`, `Licenses` in `src/navigation/RootNavigator.tsx`; `tests/components/about.test.tsx` (S29 content, card toggle, rows open their screens, policy shows the «بلّغ عن خطأ» sentence and the date, report fallback message)

## Phase 7: Polish

- [ ] T026 [P] (spec FR-026, FR-027) Accessibility pass on S16, S11, S29/S36, policy and licenses: Arabic labels, 48 dp targets, switches announce on/off (FR-026)
- [ ] T027 [P] Light and dark check against the PNGs in `docs/design/screens/`; these screens ignore the system font scale
- [ ] T028 Update `CLAUDE.md` (`src/reminders/`, `src/about/`, `scripts/build-about.js`, `data/android-licenses.json`, `licenses/` row, the adhkar channel in the android row, feature 7 and 8 status as one feature), add the «Before Release 1» phone steps for this feature from quickstart 1–20, plus the constitution III device trial: the whole Release 1 APK on a real phone including one aggressive battery-saving brand (Xiaomi, Oppo, Realme or similar), adhan and reminders after 3 days closed (SC-001); run typecheck, lint, tests and `node scripts/build-about.js` (no diff); push; CI green; stop before the merge

## Dependencies & order

- Phase 1 → 2 → US1+US2 → US3 → US4 → US5 → Polish.
- T003 needs T002; T008 needs T005–T007; T009 can run beside T005–T008 (Kotlin only); T010 needs T008 and T009; T011 needs T009's targets.
- US3 needs T005 and T011's route; US4 needs T014 and T001; US5 needs T003 and T001.

## Parallel examples

- Setup: T001, T002, T004 together; then T003.
- Foundation: T006 and T007 together beside T009; then T008 → T010; T011.
- US3: T014 and T015 together, then T016 → T017 → T018. US5: T021, T022, T024 together.

## Implementation strategy

MVP = Phases 1–3 (reminders come and open the right place, with default settings). Then S16 and the
bell (P1), Settings and About (P2). One commit per phase, pushed after each; stop before the merge.
