# Research: First Run

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-15

Builds on feature 1 (app shell): React Native 0.89.1 bare, TypeScript strict, React Navigation 7,
MMKV, the S17 style pieces (`ScreenHeader`, `RoundButton`, `AppText`, `PressableTarget`).

## R1. Getting one position

- **Decision**: a small native module in Kotlin, `TahaLocation`, with two methods:
  `isLocationEnabled(): boolean` and `getCurrentPosition(timeoutMs): Promise<{ latitude,
  longitude, accuracy }>`. It uses Android's own `LocationManager` through
  `androidx.core.location.LocationManagerCompat.getCurrentLocation` (already on the classpath
  through React Native's AndroidX dependency), so it works the same on Android 8 to 16.
  - Provider: `fused` on Android 12+ when present, else `network` when enabled, else `gps` when
    the fine permission was granted and GPS is on.
  - A last known position from any allowed provider younger than 10 minutes is returned at once.
  - The promise rejects with `UNAVAILABLE` when location is off or no provider can be used, and
    with `TIMEOUT` after `timeoutMs` (15 000 from JS, spec FR-007).
- **Permission**: React Native's built-in `PermissionsAndroid.requestMultiple` with
  `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION`. Asking for both is what Android 12+ needs to
  show the "precise / approximate" choice; either one granted counts (FR-005). Result
  `never_ask_again` is treated like a refusal (FR-007, story 3 scenario 2). No background location.
- **Why native code**: JavaScript cannot read the location. The constitution allows Kotlin where
  JS cannot do the job. About 80 lines, no new library.
- **Considered**:
  - `react-native-nitro-geolocation` 2.1.0: maintained, but pulls Google Play services
    (`play-services-location`), which is missing on Huawei phones (common in Egypt) and is a much
    bigger dependency than one position needs.
  - `@react-native-community/geolocation` 3.4.0: last release Sept. 2024, no New Architecture
    statement.
  - `react-native-geolocation-service`: last release 2022.
  - `expo-location`: needs the Expo modules runtime.

## R2. Phone's region country

- **Decision**: `I18nManager.getConstants().localeIdentifier` (built into React Native; on Android
  it is the phone locale, e.g. `ar_EG`, `en_US`). The region is the part after `_`, upper-cased.
  No region, or one not in the data → no country is moved to the top (spec edge case). Region
  `IL` is read as `PS` (spec FR-009).
- **Considered**: `react-native-localize` (`getCountry()`): same answer, one more dependency.

## R3. Place data: source and build

- **Decision**: `scripts/build-places.js` (Node, run by hand, not in CI) downloads from
  `download.geonames.org/export/dump/`: `countryInfo.txt`, `admin1CodesASCII.txt`,
  `cities500.zip` and `alternateNamesV2.zip`. It unzips with the system `unzip` (Git Bash and
  Ubuntu have it). It writes `data/places.json` (committed) and `data/places-report.md` (review
  list, committed). Output:
  - **Countries**: every country in `countryInfo.txt` that has at least one place, or a capital.
  - **Places**: each first-level division (`admin1Codes`). Its coordinates are those of the city in
    `cities500` with feature code `PPLA` (or `PPLC` for the national capital's division) and the
    same country and admin1 code. If there is none, the most populated city in that division
    (spec assumption). A division with no city at all is left out and listed in the report.
  - **Egypt**: the 27 governorates, names and capitals from `data/places-overrides.json`
    (the spec FR-008 table), matched to GeoNames admin1 codes by capital. The script fails if any
    of the 27 capitals is not found.
  - **Extra**: جدة under Saudi Arabia, from `places-overrides.json`.
  - **فلسطين** (spec FR-009): no `IL` country is written. The `IL` and `PS` divisions are merged
    into one country, code `PS`, named «فلسطين». Each division's shown name and coordinates come
    from the `palestine` map in `places-overrides.json` (the spec FR-009 table: source admin1 code →
    Arabic main-city name and that city's GeoNames id). Any `IL` or `PS` division missing from the
    map makes the script fail, so a new one is never shown under an English or Hebrew-derived
    name; it is added to the map first. Same shown name twice → one entry. The report has a
    «فلسطين» section listing every final division with its source code, coordinates and city.
  - **Countries with no division**: one place, the country's capital (spec edge case).
  - **Arabic names**: from `alternateNamesV2` rows with language `ar`, not historic, not
    colloquial; preferred name first, then short name, then the first. Countries: the short form
    is preferred, so «مصر» and not «جمهورية مصر العربية». The 22 Arab League countries use the
    names written in the spec (FR-009) from `places-overrides.json`. No Arabic name → English.
  - **Time zone**: from the capital city's record, stored once in a table and referenced by index.
  - **Order**: stored in the final display order. Countries: مصر, then the Arab countries, then the
    rest, each group sorted with an Arabic collator (`Intl.Collator('ar')` in Node). Places: by
    Arabic name, English-only names after them.
- **Pinning**: GeoNames publishes daily dumps with no versions. The script records the download date
  and the SHA-256 of each downloaded file in `data/places.json` (`source`) and in the report, and
  the generated file is committed. Rebuilding is a deliberate step; the review report shows
  every change.
- **Size**: about 250 countries and 3,900 places, short field names, coordinates rounded to 4
  decimals (≈11 m): about 300–400 KB (SC-006, ≤ 0.5 MB). The script fails above 500 KB.
- **License**: GeoNames is CC BY 4.0. The credit goes to `licenses/data/GeoNames.md` (and to the
  About screen in feature 8, FR-016).
- **Considered**: bundling the raw `cities15000` list (the old decision, replaced by the owner);
  a SQLite file (overkill for a few hundred KB read once).

## R4. Loading the data

- **Decision**: `src/places/places.ts` loads `data/places.json` with `require` the first time it is
  needed (picker opens, or a GPS position needs the nearest place), not at startup, so cold start
  is not slowed (feature 1 SC-001). It builds the search keys once and keeps them in memory.
- **Why**: Metro bundles JSON into the JS bundle and Hermes compiles it. One lazy load of
  ~400 KB is fast, and nothing is parsed if the user is already past first run.

## R5. Filtering

- **Decision**: a pure module `src/places/search.ts`:
  - `normalizeForSearch(text)`: remove Arabic diacritics (U+064B–U+065F, U+0670) and tatweel
    (U+0640); map أ إ آ ٱ → ا, ة → ه, ى → ي; lower-case Latin; collapse spaces. Used only on place
    names and the typed text, never on sacred text (constitution II).
  - Each entry gets keys: every word of its Arabic and English names (and the Egyptian capital's
    names), each with and without a leading «ال».
  - Match: every typed word must be the start of one of the entry's keys. The list keeps its
    display order (spec: biggest first was dropped with the old list; order is alphabetical).
- **Speed**: at most ~250 entries per step; filtering is a linear scan, well under 100 ms
  (SC-003).

## R6. Nearest place for a GPS position

- **Decision**: `nearestPlace(lat, lon)` in `src/places/nearest.ts`: haversine distance to every
  place's coordinates (~3,900), return the closest with its country. Pure, unit-tested.
- **Note**: the saved coordinates stay the phone's own (FR-006); the place is only the name.

## R7. Saved location

- **Decision**: MMKV key `location`, a JSON object validated by `parseLocation` (same pattern as
  `parseSettings` in feature 1), in `src/location/store.ts` with `useSavedLocation()`,
  `getSavedLocation()` and `saveLocation()`. Separate from `settings` because its absence is what
  "first run not finished" means (FR-001) and later features read it on its own (FR-017).
  Shape in [data-model.md](./data-model.md).

## R8. Navigation

- **Decision**: the first-run screens are root-stack routes before `Tabs`, as the navigation
  contract of feature 1 says: `Welcome`, `LocationPermission`, `PickCountry`, `PickPlace`.
  `RootNavigator` picks `initialRouteName` from `getSavedLocation()` (read synchronously from
  MMKV): `Welcome` when there is none, `Tabs` otherwise (FR-001). When a location is saved,
  `navigation.reset` to `Tabs`, so back cannot return to first run. Stack back gives the back
  behavior of FR-013 and story 1 scenario 5 for free; back on `Welcome` leaves the app (it is the
  root). `PickCountry` stays mounted under `PickPlace`, so its selection is kept.
- **Reason line**: `PickCountry` takes a `reason?: 'denied' | 'unavailable'` param (FR-018 copy).
- **Double taps**: the bottom button and the location buttons ignore presses while a save or
  navigation is in progress (spec edge case).

## R9. Screens and design pieces

- **Welcome (S20)** and **Location (S21)**: full screen, no header, content centered, the progress
  dots and buttons at the bottom. New `ProgressDots` (2 dots, FR-004) and `PrimaryButton` /
  `SecondaryButton` (S21 styles) in `src/ui/`.
- **Icon on S20**: 128 dp PNGs (1x/2x/3x) rendered from `assets/icon/taha-icon.svg` by the existing
  `scripts/gen-icons.js` (resvg) into `src/assets/`, shown with `Image`. The S21 pin and the S17
  icons (`search` in the filter box, `pin` on «استخدم موقعي الحالي», `check` on the selected row)
  come from `tokens.json` into `src/ui/iconPaths.ts`.
- **Picker (S17 style)**: one `PlacePickerList` component used by both steps: header with back
  arrow and title, filter box (`TextInput` through a new `AppTextInput` that also ignores font
  scale, allowed by the ESLint rule like `AppText`), optional «استخدم موقعي الحالي» button, list
  heading, `FlatList` rows (name, and country under it only in step 2 when useful; check mark on
  the selected row), empty line, bottom «كمّل بـ…» button above the gesture area.
- **Copy**: all new copy is in the spec (FR-018), approved by the owner.

## R10. Permissions and privacy

- `AndroidManifest.xml` adds `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION`. No
  `ACCESS_BACKGROUND_LOCATION`. No new network destination (constitution I).
- The position and place are not passed to Crashlytics: no custom keys exist (feature 1 R10), and
  no logs with location are written.
- The privacy policy already covers this (spec assumption). Play Data Safety: location "not
  collected", as the policy's internal note says.

## R11. Testing

- Unit: `normalizeForSearch`, `filterPlaces`, `orderCountries` (region first, no duplicates),
  `nearestPlace`, `parseLocation`, the location flow decision (permission result + native result →
  next screen and reason), using a mocked `TahaLocation`.
- Component: `PlacePickerList` (filter, empty line, selection, button label «كمّل بمصر» /
  «كمّل بالشرقية», disabled state), first-run navigation from Welcome to Tabs with mocks.
- Data: a Jest test that checks `data/places.json`: Egypt has the 27 governorates of the spec in
  the stored order with valid coordinates, Saudi Arabia has جدة, every country has at least one
  place, file under 500 KB.
- Device: quickstart steps, including a phone without Google services if one is at hand.
