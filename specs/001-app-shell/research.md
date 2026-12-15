# Research: App Shell

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-15

Each item: decision, why, and what else was considered. Every new dependency is listed with its
reason, as constitution principle V requires.

## R1. Project setup

- **Decision**: Bare React Native from the official community template (`@react-native-community/cli init`),
  the current stable React Native release at creation time, pinned exactly in `package.json`.
  TypeScript strict, Hermes, New Architecture on. `minSdkVersion 26`, `targetSdkVersion` = what the
  pinned React Native version ships (meets the current Play requirement). Package `app.taha.quran`.
- **Why**: fixed by the constitution (bare, no Expo, Hermes, API 26). The template already gives
  Hermes, Gradle setup and a committed `debug.keystore`.
- **Considered**: Expo prebuild (rejected by the constitution: the adhan needs custom native code).

## R2. Navigation: four tabs, Settings on top, back button

- **Decision**: `@react-navigation/native` + `@react-navigation/bottom-tabs` +
  `@react-navigation/native-stack` (with `react-native-screens`, `react-native-safe-area-context`).
  A root native stack holds `Tabs` and `Settings`. Tabs use `backBehavior="initialRoute"`.
- **Why**: `initialRoute` gives exactly User Story 1 scenario 3: back on any tab goes to Home, back
  on Home leaves the app. Settings is a stack screen above the tabs, so back returns to the tab the
  user came from (User Story 2 scenario 4). With the layout forced to RTL, the first tab (الرئيسية)
  sits on the right without extra code. The tab bar sets the accessibility role `tab` and the
  selected state for screen readers (FR-003).
- **Tab bar**: a custom `tabBar` component drawn from the design (S01Home: card background, top
  border, 22px stroke icons, 12px labels, active color `primary` and weight 600, inactive `nav`,
  min height 52). It renders the tab list from one config array, so release 3 adds الأحاديث by
  adding one entry between المواقيت and الأذكار.
- **Considered**: hand-written tab state (no transitions, no back handling, more code);
  `react-native-navigation` (wix) (heavier native setup, not needed).

## R3. Right-to-left on every phone, from the first launch

- **Decision**: in `MainApplication.onCreate`, before React Native loads, call
  `I18nUtil.getInstance().allowRTL(context, true)` and `forceRTL(context, true)`. The manifest has
  `android:supportsRtl="true"`.
- **Why**: calling `I18nManager.forceRTL` from JavaScript only takes effect after a restart, so the
  first launch on an English phone would be left-to-right. Doing it natively makes the very first
  frame RTL (User Story 1 scenario 4).
- **Considered**: JS `forceRTL` + `RNRestart` (visible restart on first launch).

## R4. Eastern Arabic numerals

- **Decision**: a pure function `toArabicDigits(value)` in `src/lib/digits.ts` that maps `0–9` to
  `٠–٩`, used by every screen that shows a number. Unit tested.
- **Why**: the output does not depend on the phone's locale or on Hermes `Intl` data, which differ
  between devices. The shell itself shows few numbers; later features (times, pages, counters) use
  the same function.
- **Considered**: `Intl.NumberFormat('ar-EG')` (result depends on the device ICU data).

## R5. Ignore the system font size

- **Decision**: all text goes through `AppText` (and later `AppTextInput`), which sets
  `allowFontScaling={false}` and the font family. An ESLint `no-restricted-imports` rule forbids
  importing `Text`/`TextInput` from `react-native` outside these wrappers.
- **Why**: the documented, per-element way to stop scaling (FR-010); the lint rule stops a screen
  from forgetting it. The wrapper is also where the theme's text color and the font are set.
- **Considered**: overriding `Configuration.fontScale` in `MainActivity` (works, but also changes
  native dialogs and is easy to break on React Native upgrades); `Text.defaultProps` (deprecated).

## R6. Fonts

- **Decision**: bundle `IBMPlexSansArabic` 400/500/600/700, `Amiri` 400/700, and
  `KFGQPC Uthmanic Hafs` (v2, for the mushaf feature). Android font resources in
  `android/app/src/main/res/font/` with an XML font family per family (`ibm_plex_sans_arabic.xml`
  lists the four weights), registered with `ReactFontManager` in `MainApplication`, so
  `fontWeight` picks the right file. Files come from `scripts/fetch-fonts.sh` (pinned URLs and
  SHA-256 checksums), and each family's license is kept next to it in `licenses/fonts/`.
- **Why**: XML font families are the reliable way to get several weights of one family on Android
  in React Native. The script follows the constitution rule that binary files come from a script in
  the repo. Plex and Amiri are under the SIL Open Font License; the KFGQPC font allows free use
  without modification. All three are listed in About > Sources in feature 8.
- **Considered**: one family name per weight file (each screen must know file names; error prone);
  Google Fonts at runtime (needs network, against principle I).

## R7. Theme: تلقائي / فاتح / غامق

- **Decision**: colors come from `docs/design/tokens.json`, copied into `src/theme/colors.ts`
  (typed, light and dark sets). A `ThemeProvider` resolves the active scheme:
  `appearance === 'auto' ? systemScheme : appearance`, where `systemScheme` comes from
  `useColorScheme()`, so a phone change in auto mode applies live. The mode is also passed to React
  Native's built-in `Appearance.setColorScheme` (`'unspecified'` for تلقائي), which sets Android's
  app night mode so native parts (system bars, native dialogs) follow. No custom native module.
  This call is made only after the launch screen is hidden (R8), and on every change in Settings.
- **System bars**: `react-native-edge-to-edge` (`SystemBars` with `style` from the theme).
  Reason: Android 15+ forces edge-to-edge, and this library gives one consistent behavior from
  Android 8 up, with light/dark icons on both the status bar and the navigation bar (FR-007).
  `react-native-safe-area-context` keeps the top bar and tab bar clear of cutouts and gesture areas.
- **Considered**: a theming library (not needed for two fixed color sets); `StatusBar` from React
  Native alone (does not handle the navigation bar).

## R8. Launch screen and the chosen theme

- **Decision**: `react-native-bootsplash`. The icon (`assets/icon/taha-icon.svg`) centered on `bg`,
  with the name «طه» and «قرآن وأذان» below it as the Android 12 *branding image* (rendered to light
  and dark PNGs from an SVG by a script, using the bundled Plex font). Light and dark variants live
  in `values/` and `values-night/`. The splash stays until the settings are read, fonts are ready
  and the first screen has drawn, then fades out.
- **Launch screen follows the phone, not the app** (owner decision, FR-001, User Story 2
  scenario 3): the splash resources resolve with the phone's own light/dark mode on every Android
  version. The app does not change Android's night mode until the splash is hidden: JS renders the
  first screen in the user's theme behind the splash, hides the splash, then calls
  `Appearance.setColorScheme` (R7). So the app shows the chosen theme right after the launch
  screen, with no in-between frame.
- **Not used**: `UiModeManager.setApplicationNightMode` and saving the mode natively; they would
  make the launch screen follow the in-app theme on Android 12+ only, which the owner did not want.
- **Why bootsplash**: one tool for Android 8 through 16 that follows the Android 12 splash API and
  keeps the splash on screen until JS says it is ready, so there is no blank frame.
- **Considered**: hand-written `SplashScreen` API code (same result, more native code to maintain).

## R9. Saved settings

- **Decision**: `react-native-mmkv` stores one JSON value under key `settings` (shape in
  [data-model.md](./data-model.md)). Reading is synchronous, so the theme is known before the first
  frame. `parseSettings()` validates the stored value field by field and falls back to defaults for
  anything missing or invalid; unreadable JSON gives all defaults (FR-008, edge case). Settings are
  only on the device; `allowBackup="false"` keeps them out of Android cloud backup (FR-014).
- **Why**: synchronous read avoids a flash of the wrong theme; MMKV is small and fast. Later
  features add their fields to the same object.
- **Considered**: `@react-native-async-storage/async-storage` (asynchronous: the first frame would
  not know the theme); SQLite (overkill for a few settings).

## R10. Crash reporting

- **Decision**: `@react-native-firebase/app` + `@react-native-firebase/crashlytics`, nothing else
  from Firebase (no Analytics, so no breadcrumbs or user data). No custom keys, no user id, no logs
  with content. A crash report then holds only what FR-013 lists: device model, Android version,
  app version, the random installation id, and the stack trace.
- **Missing config**: `google-services.json` is not in the repo yet (spec assumption). The Gradle
  `google-services` and Crashlytics plugins are applied only when the file exists, and
  `firebase.json` turns collection off in that case, so the build works without it. In CI, the file
  comes from a repository secret when present.
- **Test crash**: in test builds only (`BuildConfig.TEST_CRASH_ENABLED`, true for the CI test
  build, false for store builds later), a 3-second long press on the «الإعدادات» title calls
  `crashlytics().crash()`. Nothing about it is visible on screen.
- **Considered**: Sentry (not allowed by the constitution).

## R11. Installable build for every push

- **Decision**: GitHub Actions workflow `.github/workflows/android.yml` on every push to any
  branch: install, `tsc --noEmit`, ESLint, Jest, then `./gradlew assembleRelease` with the release
  build type signed by the template's committed `debug.keystore`. The APK (`taha-<branch>-<sha>.apk`)
  is uploaded as a workflow artifact. A failure in any earlier step stops the build.
- **Why release type, debug key**: a debug-type APK needs the Metro server on a computer; the
  owner has no local tooling (SC-004). The release type bundles the JS, and the committed debug
  key means every test APK has the same signature, so each one installs over the previous one
  without uninstalling. Release signing for the store comes in a later feature (spec assumption).
- **Prerequisite**: the repository has no GitHub remote yet. The owner creates a GitHub repository
  and pushes before SC-004 can be checked.
- **Considered**: Firebase App Distribution (another account and service); GitHub Releases per push
  (clutters releases).

## R12. Icons

- **Decision**: `react-native-svg` with an `Icon` component that draws the 24×24 stroke paths from
  `tokens.json` (`home`, `book`, `clock`, `beads`, `gear`, `back`…), stroke width 2, round caps,
  color from the theme. The launcher icon is an adaptive icon made from `assets/icon/taha-icon.svg`
  by `scripts/gen-icons.sh` (vector drawable foreground, gold background).
- **Why**: the designs define icons as SVG paths; drawing them as is keeps them identical to the
  designs in both themes.
- **Considered**: an icon font (extra build step, harder to keep identical).

## R13. Portrait only, 44dp targets, accessibility

- **Decision**: `android:screenOrientation="portrait"` on the activity. Shared `PressableTarget`
  with `minWidth/minHeight 48` (the spec's 44 is the floor; Android guidance is 48dp, as in the
  project spec) and a required Arabic `accessibilityLabel` prop (TypeScript makes it mandatory).
- **Why**: FR-010 and FR-011; making the label a required prop catches missing labels at compile
  time.

## R14. Placeholder screens

- **Decision**: القرآن، المواقيت، الأذكار show the screen title (as in the designs: 22–24px, 700,
  `primary`) and one line of text, and nothing tappable (FR-004). Home shows the design's top row:
  «السلام عليكم» and the gear button, and the same one-line notice. The line, approved by the owner:
  «القسم ده لسه بيتجهّز» (FR-004).

## R15. Testing

- **Decision**: Jest with `@testing-library/react-native`. Unit tests: `parseSettings` (valid,
  missing, invalid, corrupted), `resolveScheme`, `toArabicDigits`, tab config order. Component
  tests: tab bar shows the four tabs in order with the active one selected; Settings radio group
  saves the choice. Device checks are in [quickstart.md](./quickstart.md).
