# Implementation Plan: App Shell

**Branch**: `001-app-shell` | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-app-shell/spec.md`

## Summary

Create the bare React Native Android project that every later feature builds on. It has four tabs
(الرئيسية، القرآن، المواقيت، الأذكار) with placeholders, a Settings screen with «المظهر»
(تلقائي / فاتح / غامق), and the design's colors, fonts and icons. The layout is right-to-left from
the first frame on every phone, Eastern Arabic numerals are used, and text ignores the system font
size. The launch screen follows the phone's light/dark mode, settings are saved on the device, Crashlytics is the
only network traffic, and GitHub Actions makes an installable APK on every push. Decisions and
alternatives are in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict) on the current stable React Native release, pinned at
creation; Hermes; New Architecture. Kotlin for the small native parts (RTL at startup, font
registration).

**Primary Dependencies** (each with its reason in research.md):
`@react-navigation/native`, `/bottom-tabs`, `/native-stack`, `react-native-screens`,
`react-native-safe-area-context` (R2); `@zoontek/react-native-navigation-bar` (R7);
`react-native-bootsplash` (R8); `react-native-mmkv` + its required `react-native-nitro-modules` (R9); `@react-native-firebase/app`,
`/crashlytics` (R10); `react-native-svg` (R12). Dev: Jest, `@testing-library/react-native`,
ESLint (`@react-native/eslint-config`), Prettier.

**Storage**: MMKV key `settings` (JSON, [data-model.md](./data-model.md)).

**Testing**: Jest unit + component tests; device checklist in [quickstart.md](./quickstart.md).

**Target Platform**: Android 8.0+ (API 26), phones, portrait.

**Project Type**: mobile app (single React Native project, Android only).

**Performance Goals**: cold start to Home ≤ 2 s on a mid-range phone (SC-001); tab switch
≤ 300 ms with no blank frame (SC-002); theme change ≤ 1 s (SC-003).

**Constraints**: fully offline; only outbound traffic is Crashlytics; `allowBackup="false"`;
no font scaling; RTL and Arabic regardless of device language; controls drawn at the design
sizes (44dp) with a hit area ≥ 48dp.

**Scale/Scope**: 6 screens/states (launch, Home, 3 placeholders, Settings), ~10 source modules.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Offline-first, private | Works with no network. Only Crashlytics talks to the network, with no user data (R10). Settings stay on the device; `allowBackup="false"`. Matches the release 1 privacy policy. | Pass |
| II. Sacred text integrity | No sacred text in this feature. The mushaf font is not bundled here; feature 5 adds it with its license. Plex and Amiri licenses are kept in `licenses/fonts/` for the Sources screen (feature 8). | Pass |
| III. Adhan reliability | Not in scope. The native layer and Kotlin setup made here are what feature 4 builds on. | N/A |
| IV. Arabic-first, faithful to designs | RTL forced natively from the first frame (R3), Eastern digits (R4), colors/icons from `tokens.json`, layout from S00/S01/S11, light + dark + auto, drawn at 44dp with ≥ 48dp hit area, required Arabic labels (R13). The two open points were decided by the owner and written into the spec. | Pass |
| V. Phased scope, simplicity | Only the 4 release-1 tabs, no hidden Hadith tab, no search, no font-size control. Every dependency has a stated reason. | Pass |
| Tech constraints | Bare RN, TS strict, Hermes, API 26, `app.taha.quran`, portrait, Crashlytics only. | Pass |
| Workflow gates | CI runs tsc, lint, tests, then builds the debug-signed test APK (R11, constitution 1.1.1). Pure logic (`parseSettings`, `resolveScheme`, `toArabicDigits`) in plain TS modules with tests. Fonts and icons produced by scripts in the repo. | Pass |

**Post-design re-check**: all pass against constitution 1.1.1, which now states the 3-release
plan and that release 1 sends nothing but Crashlytics reports.

## Owner decisions (2026-12-15)

1. **Launch screen**: always follows the phone's own light/dark mode on every Android version, not
   the in-app theme; the app switches to the chosen theme right after it. Written into FR-001 and
   User Story 2 scenario 3 (research R8).
2. **Placeholder line**: «القسم ده لسه بيتجهّز»; written into FR-004.

## Project Structure

### Documentation (this feature)

```text
specs/001-app-shell/
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── navigation.md
│   └── settings-store.md
└── tasks.md             # Phase 2 (/speckit-tasks, not created here)
```

### Source Code (repository root)

```text
android/                         # RN template, package app.taha.quran
└── app/
    ├── debug.keystore           # committed (template) → stable test signature
    ├── google-services.json     # NOT committed; CI writes it from a secret when present
    └── src/main/
        ├── AndroidManifest.xml  # allowBackup=false, supportsRtl, portrait
        ├── res/font/            # Plex, Amiri + XML font families
        ├── res/drawable*/ mipmap*/  # adaptive icon, bootsplash assets (generated)
        └── java/app/taha/quran/
            ├── MainApplication.kt   # forceRTL, fonts
            └── MainActivity.kt      # bootsplash init
src/
├── App.tsx                      # providers, splash hide, navigation container
├── navigation/
│   ├── RootNavigator.tsx
│   ├── tabs.ts                  # ordered tab config (contract)
│   └── TabBar.tsx
├── screens/
│   ├── HomeScreen.tsx
│   ├── PlaceholderScreen.tsx    # Quran, Prayer, Adhkar
│   └── SettingsScreen.tsx
├── settings/                    # parseSettings, store, useSettings
├── theme/                       # colors.ts (from tokens), fonts.ts, ThemeProvider, resolveScheme
├── ui/                          # AppText, Icon, PressableTarget, ScreenHeader, Segmented
├── lib/digits.ts                # toArabicDigits
├── config/buildFlags.ts         # GENERATED, gitignored: TEST_CRASH_ENABLED, CRASH_REPORTING_CONFIGURED
└── crash/crashReporting.ts      # the only module that touches Firebase; guarded
tests/unit/                      # settings, theme, digits, tabs, crashReporting guard
tests/components/                # TabBar, SettingsScreen
scripts/
├── fetch-fonts.sh               # pinned URLs + SHA-256
├── gen-icons.js                 # adaptive icon, splash icon and name images
└── gen-build-flags.js           # writes src/config/buildFlags.ts (postinstall + Gradle)
licenses/fonts/                  # OFL (Plex, Amiri)
.github/workflows/android.yml
```

**Structure Decision**: one React Native project at the repository root (`android/` + `src/`).
No iOS folder in v1 (deleted from the template). Tests live in `tests/`, outside `src/`.

## Complexity Tracking

No constitution violations to justify.
