# Implementation Plan: First Run

**Branch**: `002-first-run` | **Date**: 2026-12-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-first-run/spec.md`

## Summary

On first launch the user goes through welcome (S20) and location (S21), then either the phone's
location or a two-step picker (country, then governorate/province, in the S17 style), and lands on
Home. A small Kotlin module gets one position with Android's own location service (no Google Play
services). The place list is generated once from GeoNames by a script and bundled as JSON
(≤ 0.5 MB); filtering it is the only search in the app. The saved location is a small MMKV record
that later features read. Decisions and alternatives are in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript (strict), React Native 0.89.1, Hermes, New Architecture; Kotlin
for the location module.

**Primary Dependencies**: no new npm packages. Uses what feature 1 added (React Navigation, MMKV,
react-native-svg) plus React Native's built-in `PermissionsAndroid` and `I18nManager`, and
`androidx.core` (already on the classpath) in Kotlin (R1, R2).

**Storage**: MMKV key `location` ([data-model.md](./data-model.md)); bundled `data/places.json`.

**Testing**: Jest unit, component and data tests (R11); device checklist in
[quickstart.md](./quickstart.md).

**Target Platform**: Android 8.0+ (API 26), phones, portrait.

**Project Type**: mobile app (the same React Native project).

**Performance Goals**: filter updates ≤ 100 ms per letter (SC-003); place data loaded lazily so
cold start stays ≤ 2 s; position or fallback within 15 s.

**Constraints**: fully offline; no new network destination; no background location; no Google
Play services; data ≤ 500 KB; copy in FR-018 pending the owner's review.

**Scale/Scope**: 4 new screens (2 of them one shared picker component), ~250 countries and
~3,900 places, 1 native module, 1 data script.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Check | Result |
|---|---|---|
| I. Offline-first, private | Everything works offline, including the nearest place (R6). Location stays on the device in MMKV, never in crash reports (R10). No new network destination. Matches the privacy policy (location for prayer times/qibla only, can be refused, no background location). | Pass |
| II. Sacred text integrity | No sacred text. Search normalization applies only to place names and typed text (R5). GeoNames credited (CC BY 4.0) in `licenses/data/` and later on About. | Pass |
| III. Adhan reliability | Not in scope. The saved location is what feature 3 computes times from; feature 4 inserts its setup step in the flow. | N/A |
| IV. Arabic-first, faithful to designs | S20, S21 as designed; both picker steps in the S17 style as the owner decided; new copy listed in the spec for review (FR-018); Arabic labels and ≥ 48dp targets; light/dark/auto. | Pass |
| V. Phased scope, simplicity | The picker filter is the one allowed search. No «احفظ» mode or adhan setup step yet (their features). No new npm dependency; ~80 lines of Kotlin where JS cannot read location. | Pass |
| Tech constraints | Bare RN, TS strict, Kotlin only for location, bundled JSON for the city data as the constitution says. | Pass |
| Workflow gates | Pure logic (`normalizeForSearch`, `filterEntries`, `getCountries`, `nearestPlace`, `parseLocation`, the flow decision) in plain TS modules with tests. Data produced by a script in the repo; generated file and its review report committed. CI unchanged. | Pass |

Post-design re-check: same results; no violations, nothing for Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/002-first-run/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── navigation.md
│   ├── location-store.md
│   ├── places-data.md
│   └── native-location.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
data/
├── places.json                  # generated (R3), committed
├── places-overrides.json        # Egypt's 27 governorates + capitals, Arab country names, جدة
└── places-report.md             # generated review list
scripts/
└── build-places.js              # GeoNames → data/places.json
licenses/data/GeoNames.md        # CC BY 4.0 credit
android/app/src/main/
├── AndroidManifest.xml          # + ACCESS_FINE/COARSE_LOCATION
└── java/app/taha/quran/location/
    ├── TahaLocationModule.kt     # isLocationEnabled, getCurrentPosition
    └── TahaLocationPackage.kt
src/
├── assets/taha-icon(@2x,@3x).png  # S20 icon, from gen-icons.js
├── location/
│   ├── NativeTahaLocation.ts     # TurboModule spec
│   ├── location.ts               # SavedLocation type, parseLocation
│   ├── store.ts                  # MMKV key `location`
│   └── locate.ts                 # permission + position → outcome
├── places/
│   ├── places.ts                 # lazy load, getCountries
│   ├── search.ts                 # normalizeForSearch, filterEntries
│   └── nearest.ts                # nearestPlace
├── firstRun/
│   ├── WelcomeScreen.tsx         # S20
│   ├── LocationPermissionScreen.tsx  # S21
│   ├── PickCountryScreen.tsx     # step 1
│   ├── PickPlaceScreen.tsx       # step 2
│   └── PlacePickerList.tsx       # shared S17-style list
├── navigation/RootNavigator.tsx, types.ts   # new routes, initial route
└── ui/ProgressDots.tsx, Buttons.tsx, AppTextInput.tsx, iconPaths.ts (+pin, search, check)
tests/
├── unit/ search, places order, nearest, parseLocation, locate flow, places data
└── components/ PlacePickerList, first-run navigation
```

**Structure Decision**: same single React Native project; first-run screens in their own
`src/firstRun/` folder, data logic in `src/places/` and `src/location/` so features 3 and 8 can
reuse them.

## Complexity Tracking

No violations.
