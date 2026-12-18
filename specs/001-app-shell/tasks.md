---

description: "Task list for the App Shell feature"
---

# Tasks: App Shell

**Input**: Design documents from `specs/001-app-shell/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Included. The constitution requires unit tests for pure logic and green tests before
every merge; research R15 lists them.

**Organization**: Tasks are grouped by user story so each story can be built and checked on its
own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1, US2 or US3 from spec.md
- Paths are from the repository root (single React Native project: `android/`, `src/`, `tests/`)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the React Native project and its tooling.

- [X] T001 Create the bare React Native project at the repository root with `npx @react-native-community/cli init` (TypeScript template, current stable version, pinned exactly in `package.json`), Android package `app.taha.quran` in `android/app/build.gradle` (`namespace`, `applicationId`), and keep the existing `assets/`, `data/`, `docs/`, `specs/`, `.specify/`, `.claude/` folders untouched
- [X] T002 Delete the `ios/` folder and any iOS-only scripts from `package.json`; set `minSdkVersion 26` in `android/build.gradle`; confirm Hermes and the New Architecture are on in `android/gradle.properties`
- [X] T003 [P] Enable TypeScript strict mode in `tsconfig.json` (`"strict": true`, `noUncheckedIndexedAccess`) and add `typecheck` script (`tsc --noEmit`) to `package.json`
- [X] T004 [P] Configure ESLint (`@react-native/eslint-config`) and Prettier in `.eslintrc.js` and `.prettierrc.js`; add a `no-restricted-imports` rule forbidding `Text` and `TextInput` from `react-native` everywhere except `src/ui/AppText.tsx` (research R5); add `lint` script to `package.json`
- [X] T005 [P] Configure Jest with `@testing-library/react-native` in `jest.config.js` and `jest.setup.ts` (mocks for `react-native-mmkv`, `react-native-bootsplash`, `@react-native-firebase/crashlytics`, `react-native-safe-area-context`); test roots `tests/unit` and `tests/components`; add `test` script
- [X] T006 Install runtime dependencies listed in plan.md Technical Context (`@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/native-stack`, `react-native-screens`, `react-native-safe-area-context`, `@zoontek/react-native-navigation-bar`, `react-native-bootsplash`, `react-native-mmkv`, `react-native-nitro-modules`, `@react-native-firebase/app`, `@react-native-firebase/crashlytics`, `react-native-svg`) with exact versions in `package.json`
- [X] T007 Update `.gitignore` for React Native/Android build outputs and `android/app/google-services.json`; keep `android/app/debug.keystore` tracked (research R11)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Android manifest, RTL, fonts, theme and shared UI used by every story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T008 Set `android:allowBackup="false"`, `android:supportsRtl="true"` and `android:screenOrientation="portrait"` (on `MainActivity`), keep `configChanges` including `uiMode`, and `android:label="@string/app_name"` in `android/app/src/main/AndroidManifest.xml`; launcher label `app_name` = "Taha" in `android/app/src/main/res/values/strings.xml` and «طه» in `android/app/src/main/res/values-ar/strings.xml` (FR-010, FR-014, FR-016)
- [X] T009 Force RTL natively before React Native loads: call `I18nUtil.getInstance().allowRTL(this, true)` and `forceRTL(this, true)` in `onCreate` of `android/app/src/main/java/app/taha/quran/MainApplication.kt` (research R3)
- [X] T010 [P] Write `scripts/fetch-fonts.sh`: download IBM Plex Sans Arabic 400/500/600/700 and Amiri 400/700 from pinned URLs (no mushaf font; feature 5 adds it), verify SHA-256, write them as lowercase snake_case files to `android/app/src/main/res/font/`, and copy each license to `licenses/fonts/` (research R6); run it and commit the output
- [X] T011 Add XML font families `android/app/src/main/res/font/ibm_plex_sans_arabic.xml` (4 weights) and `amiri.xml` (2 weights), and register them with `ReactFontManager.getInstance().addCustomFont(...)` in `MainApplication.kt` (depends on T010)
- [X] T012 [P] Create typed light and dark color sets from `docs/design/tokens.json` in `src/theme/colors.ts` (all keys of data-model.md Theme table) and font family names in `src/theme/fonts.ts`
- [X] T013 [P] Implement pure `resolveScheme(appearance, systemScheme)` per data-model.md "Appearance → active scheme" in `src/theme/resolveScheme.ts`
- [X] T014 [P] Unit test `resolveScheme` (light, dark, auto with light/dark/null system) in `tests/unit/resolveScheme.test.ts`
- [X] T015 Implement `ThemeProvider` and `useTheme()` in `src/theme/ThemeProvider.tsx`: takes an `appearance` prop (default `'auto'` until US2 wires settings), uses `useColorScheme()` and `resolveScheme`, exposes `{ scheme, colors, fonts }`, and renders React Native `StatusBar` and `NavigationBar` from `@zoontek/react-native-navigation-bar` with light/dark icons for the scheme (research R7)
- [X] T016 [P] Implement `toArabicDigits` (0–9 → ٠–٩, accepts number or string, leaves other characters) in `src/lib/digits.ts` (research R4)
- [X] T017 [P] Unit test `toArabicDigits` in `tests/unit/digits.test.ts`
- [X] T018 Create `AppText` in `src/ui/AppText.tsx`: wraps `Text` with `allowFontScaling={false}`, default font `ui` family and `ink` color from the theme, `weight` prop mapping 400/500/600/700, `variant` prop for `ui`/`adhkar` font (research R5, R6)
- [X] T019 [P] Create `Icon` in `src/ui/Icon.tsx` with `react-native-svg`: draws a named 24×24 stroke path from `src/ui/iconPaths.ts` (copy `home`, `book`, `clock`, `open`, `beads`, `gear`, `back` from `docs/design/tokens.json`), stroke width 2, round caps/joins, `size` and `color` props (research R12)
- [X] T020 [P] Create `PressableTarget` in `src/ui/PressableTarget.tsx`: drawn at the size passed in (the design size, e.g. 44dp) and adds `hitSlop` so the hit area is at least 48×48dp without changing layout; required Arabic `accessibilityLabel` prop in its TypeScript type, `accessibilityRole` prop (research R13, FR-011)
- [X] T021 [P] Create `ScreenHeader` in `src/ui/ScreenHeader.tsx`: title (22px, 700, `primary` on tab screens / `ink` on Settings as in S11), optional start/end slot for round buttons drawn at 44dp (hit area ≥ 48dp via `PressableTarget`) with `card` background and `border` outline as in S01/S11, top inset from `react-native-safe-area-context`

**Checkpoint**: Foundation ready; user stories can begin.

---

## Phase 3: User Story 1 - Open the app and move between the four sections (Priority: P1) 🎯 MVP

**Goal**: Launch screen, then four tabs (الرئيسية، القرآن، المواقيت، الأذكار) from the right, active tab in gold, placeholders, back to Home, RTL Arabic on any phone language.

**Independent Test**: Install on an Android 8+ phone set to English, open the app, tap each of the four tabs; each shows its title and highlighted tab; back goes to Home, then exits (quickstart steps 1–4).

### Tests for User Story 1

- [X] T022 [P] [US1] Unit test the tab config in `tests/unit/tabs.test.ts`: exactly 4 entries in order Home, Quran, Prayer, Adhkar with labels الرئيسية، القرآن، المواقيت، الأذكار and icons home, book, clock, beads; no `Hadith` entry (data-model.md Tabs, contracts/navigation.md)
- [X] T023 [P] [US1] Component test `TabBar` in `tests/components/TabBar.test.tsx`: renders 4 tabs in config order, the focused one has `accessibilityState.selected` true and `primary` color, the others `nav` color; pressing a tab navigates to its route

### Implementation for User Story 1

- [X] T024 [P] [US1] Create the ordered tab config in `src/navigation/tabs.ts` per data-model.md Tabs table and contracts/navigation.md (route, label, icon); release-3 `Hadith` entry not present
- [X] T025 [P] [US1] Define `TabParamList` and `RootStackParamList` per contracts/navigation.md in `src/navigation/types.ts`
- [X] T026 [US1] Implement the custom `TabBar` in `src/navigation/TabBar.tsx` from design S01Home: `card` background, 1px `border` top line, padding 8/8 plus bottom inset, equal columns, items min height 52 and ≥48dp wide, 22px icon over 12px label with 4px gap, active `primary` + weight 600, inactive `nav` + weight 400, `accessibilityRole="tab"` and `accessibilityState.selected` (FR-002, FR-003) (depends on T024)
- [X] T027 [P] [US1] Implement `PlaceholderScreen` in `src/screens/PlaceholderScreen.tsx`: `bg` background, `ScreenHeader` with the tab's title, one line «القسم ده لسه بيتجهّز» in `muted` color, nothing tappable (FR-004)
- [X] T028 [P] [US1] Implement `HomeScreen` in `src/screens/HomeScreen.tsx` from S01Home top row: «السلام عليكم» (24px, 700, `primary`) and the round gear button (`PressableTarget`, label «الإعدادات», `Icon gear`) at the left end, then the line «القسم ده لسه بيتجهّز»; the gear's `onPress` is a no-op until T037
- [X] T029 [US1] Implement `RootNavigator` in `src/navigation/RootNavigator.tsx`: root native stack (no header) with `Tabs`; bottom tabs with `backBehavior="initialRoute"`, initial `Home`, `tabBar={TabBar}`, screens from `tabs.ts` (Home → `HomeScreen`, others → `PlaceholderScreen`), navigation theme colors from `useTheme()` (contracts/navigation.md) (depends on T024–T028)
- [X] T030 [US1] Write `scripts/gen-icons.js` (Node, cross-platform; written by hand instead of `react-native-bootsplash generate`, whose dark-mode and brand options need a paid license) and generate: the adaptive launcher icon from `assets/icon/taha-icon.svg` into `android/app/src/main/res/mipmap-*` and `drawable/`; the launch screen logo as a vector drawable and its background colors (light `#FAF6EC`, dark `#121316` in `values-night`); and the branding image with «طه» (17px, 700, `ink`) over «قرآن وأذان» (13px, `muted`) in light and dark PNGs into `drawable/` and `drawable-night/` rendered with the bundled Plex font (research R8, R12, FR-001)
- [X] T031 [US1] Wire bootsplash in `android/app/src/main/java/app/taha/quran/MainActivity.kt` (`RNBootSplash.init(this, R.style.BootTheme)`) and `android/app/src/main/res/values/styles.xml` + `values-night/styles.xml` so the launch screen uses the phone's light/dark mode (FR-001, research R8) (depends on T030)
- [X] T032 [US1] Implement `src/App.tsx`: `SafeAreaProvider`, `ThemeProvider`, `NavigationContainer` with `RootNavigator`; hide the splash with `BootSplash.hide({ fade: true })` from `NavigationContainer` `onReady`; register in `index.js` (depends on T029, T031)

**Checkpoint**: The app opens, shows four tabs and placeholders, follows the phone's theme. Device check: quickstart steps 1–4, 10–14.

---

## Phase 4: User Story 2 - Choose the look of the app (Priority: P2)

**Goal**: Settings from the gear on Home with «المظهر» (تلقائي / فاتح / غامق), applied at once and kept after restart.

**Independent Test**: Choose غامق, close the app fully, reopen: launch screen follows the phone, then the app is dark; choose تلقائي and toggle the phone's dark mode: the app follows (quickstart steps 5–9).

### Tests for User Story 2

- [X] T033 [P] [US2] Unit test `parseSettings` in `tests/unit/parseSettings.test.ts`: `undefined` → defaults; invalid JSON, `null`, array, number → defaults; invalid `AppSettings.appearance` → `'auto'` while other valid fields kept; unknown fields dropped; valid input round-trips (data-model.md `AppSettings.schemaVersion`, `AppSettings.appearance`)
- [X] T034 [P] [US2] Component test `SettingsScreen` in `tests/components/SettingsScreen.test.tsx`: radio group labelled «المظهر» with تلقائي، فاتح، غامق; fresh state has تلقائي checked; pressing غامق checks it, calls the store, and the rendered colors switch to dark

### Implementation for User Story 2

- [X] T035 [P] [US2] Implement the `AppSettings` type, defaults and pure `parseSettings` in `src/settings/settings.ts` per contracts/settings-store.md, with `AppSettings.schemaVersion` and `AppSettings.appearance` defaults and validation as in data-model.md
- [X] T036 [US2] Implement the MMKV store in `src/settings/store.ts`: synchronous load of key `settings` through `parseSettings`, `useSettings()` (subscribe with `useSyncExternalStore`), `updateSettings(patch)` that merges, writes the whole object, keeps the change in memory if the write fails, and calls `Appearance.setColorScheme` (`'auto'` → `'unspecified'`) when `AppSettings.appearance` changes (data-model.md, contracts/settings-store.md) (depends on T035)
- [X] T037 [US2] Add the `Settings` screen to the root stack in `src/navigation/RootNavigator.tsx` and make the Home gear navigate to it in `src/screens/HomeScreen.tsx`; back (system or arrow) returns to the previous screen (US2 scenario 4)
- [X] T038 [US2] Implement `SettingsScreen` in `src/screens/SettingsScreen.tsx` from S11Settings: `ScreenHeader` with the round «رجوع» back button (`Icon back`) at the right and title «الإعدادات»; section heading «المظهر» (13px, 600, `primary`); a segmented control (`src/ui/Segmented.tsx`) with `accessibilityRole="radiogroup"`, label «المظهر», three `radio` options drawn 44dp tall as in S11 with a hit area ≥ 48dp (`hitSlop` into the 4dp container padding), on a `strip` background, selected option `card` background + `primary` text + weight 600, others `muted` (FR-009) (depends on T036)
- [X] T039 [US2] Feed `useSettings().appearance` into `ThemeProvider` in `src/App.tsx`, and after `BootSplash.hide` resolves call `Appearance.setColorScheme` once with the stored mode so system bars and native dialogs follow; never before the splash is hidden (research R7, R8; US2 scenarios 2–3) (depends on T036)

**Checkpoint**: US1 and US2 both work. Device check: quickstart steps 5–9.

---

## Phase 5: User Story 3 - The owner can install every build and see crashes (Priority: P3)

**Goal**: Every push builds an installable APK; crashes reach Crashlytics with only the allowed fields.

**Independent Test**: Push a change, download and install the APK from GitHub Actions; trigger the hidden test crash and see it in Crashlytics (quickstart sections 1, 2, 4).

### Implementation for User Story 3

- [X] T040 [P] [US3] Apply the `com.google.gms.google-services` and `com.google.firebase.crashlytics` Gradle plugins only when `android/app/google-services.json` exists, in `android/build.gradle` and `android/app/build.gradle` (research R10)
- [X] T041 [US3] Write `scripts/gen-build-flags.js` that writes `src/config/buildFlags.ts` exporting `TEST_CRASH_ENABLED` (true unless `--store-build` is passed) and `CRASH_REPORTING_CONFIGURED` (true only if `android/app/google-services.json` exists); run it from the `postinstall` script in `package.json` and from a Gradle task in `android/app/build.gradle` that runs before the release JS bundle task and passes `--store-build` when the Gradle property `storeBuild=true`; add `src/config/buildFlags.ts` to `.gitignore` (research R10)
- [X] T042 [US3] Implement `src/crash/crashReporting.ts`, the only module that imports `@react-native-firebase/*` (add it to the ESLint `no-restricted-imports` rule from T004): `isCrashReportingReady()` returns true only when `CRASH_REPORTING_CONFIGURED` is true and `getApps().length > 0`; `enableCrashReporting()` and `testCrash()` do nothing unless ready; no custom keys, user id or logs; call `enableCrashReporting()` once at startup in `src/App.tsx`. Add `firebase.json` with `crashlytics_auto_collection_enabled: false` so nothing is collected until `enableCrashReporting()` turns it on (FR-013, research R10) (depends on T041)
- [X] T043 [US3] Add the hidden test crash in `src/screens/SettingsScreen.tsx`: when `TEST_CRASH_ENABLED`, a 3-second long press on the «الإعدادات» title calls `testCrash()` from `src/crash/crashReporting.ts`; nothing visible changes (depends on T038, T042). Removed on 2026-12-18 after the crash reached Crashlytics (research R10)
- [X] T044 [P] [US3] Unit test the guard in `tests/unit/crashReporting.test.ts`: with `CRASH_REPORTING_CONFIGURED` false, or with no Firebase app, no Firebase method is called; with both true, `setCrashlyticsCollectionEnabled(true)` is called once (depends on T042)
- [X] T045 [US3] Make the test build bundle JS and use a stable signature: in `android/app/build.gradle` sign the `release` build type with the committed `debug.keystore` and keep minify off (research R11)
- [X] T046 [US3] Create `.github/workflows/android.yml`: on push to any branch; Node LTS and JDK 17 setup with npm/Gradle caches; `npm ci`; `npm run typecheck`; `npm run lint`; `npm test`; write `android/app/google-services.json` from secret `GOOGLE_SERVICES_JSON` (base64) only if set; `./gradlew assembleRelease`; rename the APK to `taha-<branch>-<short sha>.apk` and upload it with `actions/upload-artifact` (FR-015, SC-004)

**Checkpoint**: All three stories work. Device check: quickstart sections 1, 2, 4.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T047 [P] Add `licenses/fonts/README.md` listing each font, its source URL, version and license, for the Sources screen in feature 8 (constitution II)
- [X] T048 [P] Check every screen against the light and dark designs S00Splash, S01Home, S11Settings (layout, colors, text) and fix differences (SC-005)
- [ ] T049 Measure cold start to Home (≤ 2 s), tab switch (≤ 300 ms) and appearance change applied to all visible screens (≤ 1 s, and kept after restart) on a mid-range Android 8+ device with a release build; note results in `specs/001-app-shell/quickstart.md` (SC-001, SC-002, SC-003)
- [X] T050 Run `npm run typecheck`, `npm run lint`, `npm test` locally and confirm the CI run on `001-app-shell` is green and produces the APK
- [X] T051 Update `CLAUDE.md` "Where things are" with `src/`, `android/`, `scripts/`, `licenses/` and the CI workflow, and mark feature 1 as implemented pending the owner's device check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies. T001 first, then T002; T003–T005 in parallel; T006 after T001; T007 any time after T001.
- **Foundational (Phase 2)**: after Setup. Blocks all user stories.
- **US1 (Phase 3)**: after Foundational.
- **US2 (Phase 4)**: after Foundational; T037/T039 edit files created in US1 (`RootNavigator.tsx`, `HomeScreen.tsx`, `App.tsx`), so in practice after US1.
- **US3 (Phase 5)**: T040, T041, T045, T046 only need Setup and can run beside US1/US2; T042 needs T041; T044 needs T042; T043 needs T038 (US2) and T042.
- **Polish (Phase 6)**: after the stories it checks.

### Within Each Story

- Tests are written first and fail before implementation.
- Config/types → components → navigator → App wiring.

### Parallel Opportunities

- Phase 1: T003, T004, T005.
- Phase 2: T010, T012, T013, T014, T016, T017, T019, T020, T021 (different files).
- US1: T022, T023, T024, T025, T027, T028.
- US2: T033, T034, T035.
- US3: T040 and T041 beside US1/US2 work; T044 beside T043.

---

## Parallel Example: User Story 1

```text
Task: "T022 [US1] Unit test the tab config in tests/unit/tabs.test.ts"
Task: "T023 [US1] Component test TabBar in tests/components/TabBar.test.tsx"
Task: "T024 [US1] Create the ordered tab config in src/navigation/tabs.ts"
Task: "T027 [US1] Implement PlaceholderScreen in src/screens/PlaceholderScreen.tsx"
Task: "T028 [US1] Implement HomeScreen in src/screens/HomeScreen.tsx"
```

## Parallel Example: User Story 2

```text
Task: "T033 [US2] Unit test parseSettings in tests/unit/parseSettings.test.ts"
Task: "T034 [US2] Component test SettingsScreen in tests/components/SettingsScreen.test.tsx"
Task: "T035 [US2] Implement AppSettings and parseSettings in src/settings/settings.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → Phase 2 Foundational → Phase 3 US1.
2. Stop and check on a phone (quickstart steps 1–4, 10–14). Until US3 exists, build the APK locally.

### Incremental Delivery

1. US1 → four tabs and launch screen.
2. US2 → Settings and saved theme.
3. US3 → CI APK on every push and crash reports. Building T046 early (right after US1) lets the owner install from GitHub sooner; it only needs the repository on GitHub.
4. Polish → design check, timing, green CI, then the owner tries it on a phone before merge.
