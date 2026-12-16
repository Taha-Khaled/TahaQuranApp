---

description: "Task list for the First Run feature"
---

# Tasks: First Run

**Input**: Design documents from `specs/002-first-run/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Included. The constitution requires unit tests for pure logic and green tests before
every merge; research R11 lists them.

**Organization**: Tasks are grouped by user story so each story can be built and checked on its
own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1, US2 or US3 from spec.md
- Paths are from the repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Permissions, test mocks and lint rules the feature needs. No new npm packages
(plan.md).

- [X] T001 Add `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION` (no background location) to `android/app/src/main/AndroidManifest.xml` (spec FR-005, research R10)
- [X] T002 [P] Mock the `TahaLocation` native module (`isLocationEnabled`, `getCurrentPosition`) and `PermissionsAndroid.requestMultiple` in `jest.setup.ts`, settable per test
- [X] T003 [P] Allow `TextInput` from `react-native` only in `src/ui/AppTextInput.tsx` by extending the existing ESLint override in `.eslintrc.js` (research R9)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Place data, search, the saved location and shared UI used by every story.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Place data

- [X] T004 Write `data/places-overrides.json`: Egypt's 27 governorates with their capitals (spec FR-008 table, each capital as a GeoNames city id plus Arabic and English names), the Arab League country names (spec FR-009), the extra entry جدة for `SA`, and the `palestine` map from `IL` and `PS` admin1 codes to Arabic main-city names and city ids (spec FR-009 table; data-model.md `Place.name`)
- [X] T005 Write `scripts/build-places.js` per research R3 and contracts/places-data.md: download and hash `countryInfo.txt`, `admin1CodesASCII.txt`, `cities500.zip`, `alternateNamesV2.zip`; build countries (no `IL`; `IL` + `PS` divisions merged into «فلسطين» `PS`, failing on any division missing from the `palestine` map; same shown name → one entry), places (PPLA/PPLC capital, else most populated city), Egypt from the overrides (fail if a capital is missing), جدة, countries with no division → capital; Arabic names (overrides, else `ar` alternate names, else English); time zone table; display order with `Intl.Collator('ar')` (data-model.md `Country.code`, `Country.name`, `Country.en`, `Country.arab`, `Country.places`, `Place.name`, `Place.en`, `Place.alt`, `Place.lat`, `Place.lon`, `Place.tz`); fail above 500 KB; write `data/places.json` and `data/places-report.md` (Arab countries' places, a «فلسطين» section with source code, coordinates and city for each division, divisions left out, file hashes) (depends on T004)
- [X] T006 Run `node scripts/build-places.js`, check `data/places-report.md` (Egypt's 27 and the «فلسطين» list match the spec), and commit `data/places.json` and the report; add `licenses/data/GeoNames.md` with the CC BY 4.0 credit, source URL and download date (FR-016) (depends on T005)
- [X] T007 [P] Data test in `tests/unit/placesData.test.ts`: no `IL` country; `PS` named «فلسطين» with the spec FR-009 names; `EG` has exactly the 27 governorates of FR-008 with valid coordinates; `SA` has «جدة»; every country has ≥ 1 place; every `tz` index is valid; countries ordered مصر, Arab, rest; file ≤ 500 KB (depends on T006)

### Search and place access

- [X] T008 [P] Unit test `normalizeForSearch` and `filterEntries` in `tests/unit/search.test.ts`: diacritics, tatweel, أ إ آ ٱ → ا, ة → ه, ى → ي, Latin case, leading «ال» optional («شرق» → الشرقية), alt names («الزقازيق» → الشرقية), every typed word must match a word start, order kept
- [X] T009 [P] Implement `normalizeForSearch`, search keys and `filterEntries` in `src/places/search.ts` per research R5 (depends on T008 for test-first)
- [X] T010 [P] Unit test `getCountries(regionCode)` in `tests/unit/places.test.ts`: region country first and not repeated; `EG` region keeps مصر first once; `IL` → فلسطين first; unknown or null region → data order
- [X] T011 Implement `src/places/places.ts`: lazy `require` of `data/places.json` on first call, typed per contracts/places-data.md, `getCountries(regionCode)`, `getCountry(code)`, and `getRegionCode()` from `I18nManager.getConstants().localeIdentifier` (research R2, R4) (depends on T006, T009)

### Saved location

- [X] T012 [P] Unit test `parseLocation` in `tests/unit/parseLocation.test.ts`: `undefined`, bad JSON, non-object, any invalid field (`SavedLocation.latitude` range, `SavedLocation.longitude` range, empty `SavedLocation.placeName`, bad `SavedLocation.countryCode`, empty `SavedLocation.countryName`, unknown `SavedLocation.source`) → `null`; valid input round-trips (data-model.md)
- [X] T013 [P] Implement the `SavedLocation` type and `parseLocation` in `src/location/location.ts` per data-model.md (`SavedLocation.schemaVersion`, `SavedLocation.latitude`, `SavedLocation.longitude`, `SavedLocation.placeName`, `SavedLocation.countryCode`, `SavedLocation.countryName`, `SavedLocation.source`, `SavedLocation.savedAt`)
- [X] T014 Implement the MMKV store in `src/location/store.ts` per contracts/location-store.md: synchronous `getSavedLocation()`, `useSavedLocation()` with `useSyncExternalStore`, `saveLocation()` that writes the whole object, keeps it in memory if the write fails, and notifies subscribers (depends on T013)

### Shared UI

- [X] T015 [P] Add `pin`, `search` and `check` from `docs/design/tokens.json` to `src/ui/iconPaths.ts` (research R9)
- [X] T016 [P] Extend `scripts/gen-icons.js` to render the S20 icon at 128 dp into `src/assets/taha-icon.png`, `taha-icon@2x.png`, `taha-icon@3x.png`; run it and commit the PNGs
- [X] T017 [P] Implement `src/ui/ProgressDots.tsx` (count, current index; colors and sizes from S20/S21; hidden from screen readers) and `src/ui/Buttons.tsx` with `PrimaryButton` and `SecondaryButton` in the S20/S21/S17 styles (disabled and busy states, Arabic `accessibilityLabel`, ≥ 48dp)
- [X] T018 [P] Implement `src/ui/AppTextInput.tsx`: `TextInput` with `allowFontScaling={false}`, the UI font, RTL, theme colors (research R9) (depends on T003)

**Checkpoint**: data, search, location store and UI pieces ready; tests pass.

---

## Phase 3: User Story 1 - Set my location with the phone's location (Priority: P1) 🎯 MVP

**Goal**: welcome → location → «اسمح بالموقع» → Home, and Home directly on later launches.

**Independent Test**: fresh install with location on: welcome → «اسمح بالموقع» → allow → Home;
reopen → Home (quickstart 1–5).

### Tests for User Story 1

- [X] T019 [P] [US1] Unit test `nearestPlace` in `tests/unit/nearest.test.ts` with a small fixture: closest capital wins across countries; a far position still returns the closest
- [X] T020 [P] [US1] Unit test the flow in `tests/unit/locate.test.ts` with the mocks from T002: fine or coarse granted + position → `{ kind: 'located', location }` with source `gps`, exact coordinates and nearest place name; denied or `never_ask_again` → `{ kind: 'failed', reason: 'denied' }`; `UNAVAILABLE` or `TIMEOUT` → `{ kind: 'failed', reason: 'unavailable' }`; `getCurrentPosition` called with 15000
- [X] T021 [P] [US1] Component test first run in `tests/components/firstRun.test.tsx`: with no saved location the app starts on «أهلاً بيك في طه»; «يلا نبدأ» → «محتاجين نعرف مدينتك»; «اسمح بالموقع» with a mocked success → Home tabs and the location is saved; with a saved location the app starts on Home

### Implementation for User Story 1

- [X] T022 [US1] Write the TurboModule spec `src/location/NativeTahaLocation.ts` and add `codegenConfig` (name `TahaLocationSpec`, type `modules`, `jsSrcsDir: src/location`, Android package `app.taha.quran.location`) to `package.json` (contracts/native-location.md)
- [X] T023 [US1] Implement `TahaLocationModule.kt` and `TahaLocationPackage.kt` in `android/app/src/main/java/app/taha/quran/location/` per research R1 and contracts/native-location.md (`LocationManagerCompat.getCurrentLocation`, provider order fused → network → gps with fine permission, last fix < 10 min, `UNAVAILABLE` / `TIMEOUT` rejections, no listeners left), and add the package in `MainApplication.kt` (depends on T022)
- [X] T024 [P] [US1] Implement `nearestPlace` in `src/places/nearest.ts` (haversine over all places, research R6)
- [X] T025 [US1] Implement `locateAndBuildLocation()` in `src/location/locate.ts`: request fine + coarse with `PermissionsAndroid.requestMultiple`, then `getCurrentPosition(15000)`, then `nearestPlace`; return the outcomes of T020 (data-model.md state machine) (depends on T022, T024)
- [X] T026 [US1] Add `Welcome`, `LocationPermission`, `PickCountry`, `PickPlace` to `RootStackParamList` in `src/navigation/types.ts`, and in `src/navigation/RootNavigator.tsx` register `Welcome` and `LocationPermission` before `Tabs`, with `initialRouteName` `Tabs` when `getSavedLocation()` is not null, else `Welcome` (contracts/navigation.md, FR-001)
- [X] T027 [P] [US1] Implement `WelcomeScreen` in `src/firstRun/WelcomeScreen.tsx` from S20: icon (T016), «أهلاً بيك في طه», the line, `ProgressDots` 2 with the first current, `PrimaryButton` «يلا نبدأ» → `LocationPermission` (FR-003, FR-004)
- [X] T028 [US1] Implement `LocationPermissionScreen` in `src/firstRun/LocationPermissionScreen.tsx` from S21: pin tile, «محتاجين نعرف مدينتك», the line, `ProgressDots` 2 with the second current, `PrimaryButton` «اسمح بالموقع» (busy: «بندوّر على موقعك…», ignores taps while busy) and `SecondaryButton` «اختار المدينة بنفسك»; on `located` → `saveLocation` then `navigation.reset` to `Tabs` (FR-005, FR-006) (depends on T025, T026)

**Checkpoint**: the GPS path works end to end; quickstart steps 1–5.

---

## Phase 4: User Story 2 - Pick my country and governorate (Priority: P1)

**Goal**: «اختار المدينة بنفسك» → country → governorate → Home, with filters, offline.

**Independent Test**: airplane mode, location off: مصر → «كمّل بمصر» → «شرق» → الشرقية →
«كمّل بالشرقية» → Home, kept after restart (quickstart 6–11, 15, 15b).

### Tests for User Story 2

- [ ] T029 [P] [US2] Component test `PlacePickerList` in `tests/components/PlacePickerList.test.tsx`: title, filter placeholder and heading from props; typing filters; no matches → the empty line; button disabled until a row is picked; picked row has a check mark and is announced selected; button reads «كمّل بمصر» / «كمّل بالشرقية»; a second quick press calls `onContinue` once
- [ ] T030 [P] [US2] Component test the picker flow in `tests/components/picker.test.tsx`: step 1 order (region country first, then مصر); مصر → step 2 «اختار محافظتك» with 27 rows; back → step 1 with مصر still selected; الشرقية → Home and the saved location has source `picker`, the capital's coordinates, «الشرقية» and «مصر»; another country shows «اختار منطقتك»

### Implementation for User Story 2

- [ ] T031 [US2] Implement `PlacePickerList` in `src/firstRun/PlacePickerList.tsx` in the S17 style: `ScreenHeader` with the «رجوع» arrow, filter box (`AppTextInput` + `search` icon), optional «استخدم موقعي الحالي» button (`pin` icon), optional reason line, list heading, `FlatList` rows with `check` on the selected row (`accessibilityState.selected`), empty line, bottom `PrimaryButton` «كمّل ب» + name above the gesture area (FR-003, FR-011, FR-012, FR-015) (depends on T009, T017, T018)
- [ ] T032 [US2] Implement `PickCountryScreen` in `src/firstRun/PickCountryScreen.tsx`: step 1 copy from FR-018, `getCountries(getRegionCode())`, «كمّل ب<country>» → `PickPlace` with `countryCode` (FR-009, FR-012) (depends on T011, T031)
- [ ] T033 [US2] Implement `PickPlaceScreen` in `src/firstRun/PickPlaceScreen.tsx`: step 2 copy from FR-018 (Egypt: محافظة; others: منطقة), the country's places, «كمّل ب<place>» → `saveLocation` with source `picker` then `navigation.reset` to `Tabs` (FR-010, FR-012, FR-017) (depends on T014, T031)
- [ ] T034 [US2] Register `PickCountry` and `PickPlace` in `src/navigation/RootNavigator.tsx` and make «اختار المدينة بنفسك» on `LocationPermissionScreen` open `PickCountry`; back from `PickPlace` keeps the step 1 selection, back from `PickCountry` returns to the location screen (FR-013) (depends on T032, T033)
- [ ] T035 [US2] Add «استخدم موقعي الحالي» on `PickCountryScreen`: runs `locateAndBuildLocation()` with the busy label; `located` → save and reset to `Tabs` (US2 scenario 8) (depends on T025, T032)

**Checkpoint**: both P1 stories work; quickstart steps 1–11, 15, 15b.

---

## Phase 5: User Story 3 - Location refused or unavailable (Priority: P2)

**Goal**: refusal, location off or timeout always lead to the picker with a reason.

**Independent Test**: refuse, "don't ask again", location off → picker with the right line each
time (quickstart 12–14).

### Tests for User Story 3

- [ ] T036 [P] [US3] Extend `tests/components/firstRun.test.tsx`: denied → `PickCountry` with «مفيش مشكلة، اختار مكانك من القايمة»; `never_ask_again` then tap again → `PickCountry` with no permission dialog loop; `UNAVAILABLE` / `TIMEOUT` → `PickCountry` with «مقدرناش نحدد موقعك، اختار مكانك من القايمة»; on `PickCountry`, «استخدم موقعي الحالي» failing → stays there and shows the line

### Implementation for User Story 3

- [ ] T037 [US3] On `LocationPermissionScreen`, navigate to `PickCountry` with `reason` `'denied'` or `'unavailable'` from the `failed` outcome; on `PickCountryScreen`, show the reason line from the route param or from a failed «استخدم موقعي الحالي» (FR-007, FR-018) (depends on T028, T035)
- [ ] T038 [US3] In `src/location/locate.ts`, treat a `never_ask_again` result for both permissions as `denied` (Android returns it at once with no dialog, so tapping again never loops), and never open the phone's settings; cover it in `tests/unit/locate.test.ts` (US3 scenario 2) (depends on T025)

**Checkpoint**: all stories work; quickstart 1–17.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T039 [P] Check S20Welcome, S21Location and S17CityPicker (both steps) against the light and dark designs (layout, colors, copy) and fix differences (FR-003)
- [ ] T040 [P] Measure on a mid-range phone with a CI build: filter update per letter (≤ 100 ms, SC-003), first run with GPS (SC-001) and with the picker (SC-002); note results in `specs/002-first-run/quickstart.md`
- [ ] T041 Run `npm run typecheck`, `npm run lint`, `npm test`, confirm the CI run on `002-first-run` is green and produces the APK, and run quickstart 6–11 in airplane mode to confirm nothing needs the network (FR-014)
- [ ] T042 Update `CLAUDE.md` ("Where things are": `data/places.json`, `data/places-overrides.json`, `scripts/build-places.js`, `licenses/data/`; feature 2 status)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies.
- **Foundational (Phase 2)**: after Setup. Blocks all stories. T004 → T005 → T006 → T007, T011.
- **US1 (Phase 3)**: after Foundational.
- **US2 (Phase 4)**: after Foundational; T034 and T035 edit US1 files (`RootNavigator.tsx`, `LocationPermissionScreen.tsx`) and use `locate.ts`, so in practice after US1.
- **US3 (Phase 5)**: after US1 and US2 (it routes into `PickCountry`).
- **Polish (Phase 6)**: after the stories.

### Within Each Story

- Tests first, failing before implementation.
- Pure logic → native/store → screens → navigator wiring.

### Parallel Opportunities

- Setup: T002, T003.
- Foundational: T008–T010 and T012–T013 and T015–T018 beside the data chain T004–T006.
- US1: T019, T020, T021, T024, T027.
- US2: T029, T030.
- Polish: T039, T040.

---

## Parallel Example: Foundational

```text
Task: "T008 Unit test normalizeForSearch and filterEntries in tests/unit/search.test.ts"
Task: "T012 Unit test parseLocation in tests/unit/parseLocation.test.ts"
Task: "T015 Add pin, search and check to src/ui/iconPaths.ts"
Task: "T016 Render the S20 icon PNGs with scripts/gen-icons.js"
Task: "T017 Implement ProgressDots and Buttons in src/ui/"
```

## Parallel Example: User Story 1

```text
Task: "T019 [US1] Unit test nearestPlace in tests/unit/nearest.test.ts"
Task: "T020 [US1] Unit test the flow in tests/unit/locate.test.ts"
Task: "T024 [US1] Implement nearestPlace in src/places/nearest.ts"
Task: "T027 [US1] Implement WelcomeScreen in src/firstRun/WelcomeScreen.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Setup → Foundational → US1.
2. Stop and check on a phone with the CI APK (quickstart 1–5).

### Incremental Delivery

1. US1 → GPS path.
2. US2 → country and governorate picker (the privacy promise).
3. US3 → refusal and failure paths.
4. Polish → design check, timings, green CI, then the owner tries it on a phone before merge.

### Notes

- T005/T006 download about 200 MB from GeoNames once; the output is committed, CI never
  downloads it.
- The owner reviews `data/places-report.md` (Egypt and «فلسطين») before merge.
