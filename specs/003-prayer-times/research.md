# Research: Prayer Times and Qibla

Decisions for [plan.md](./plan.md). Each item: decision, why, what else was considered.

## R1. Computing prayer times

- **Decision**: the `adhan` npm package (adhan-js) **4.4.6**, MIT, pure JavaScript, no native
  code, pinned exactly. The constitution names it. Used only inside `src/prayer/times.ts`:
  - Methods: `CalculationMethod.Egyptian()` (default), `UmmAlQura()`, `MuslimWorldLeague()`,
    `Karachi()`, `NorthAmerica()`: the five of S26, in that order.
  - Madhab: `Madhab.Shafi` for «الجمهور» (default), `Madhab.Hanafi` for «الحنفي».
  - High latitudes: `params.highLatitudeRule = HighLatitudeRule.recommended(coordinates)`
    (middle of the night up to 48°, seventh of the night above), so every time exists (FR-006).
  - Polar days and nights (no sunrise at all, e.g. Svalbard): `PolarCircleResolution.AqrabYaum`
    (the nearest day that has a sunrise), so no time is ever invalid.
  - Umm al-Qura in Ramadan (FR-024, owner decision): adhan's `UmmAlQura()` always puts Isha 90 min
    after Maghrib. When the method is `ummAlQura` and `hijriDate(date).month === 9`, `computeDay`
    sets `params.ishaInterval = 120`, as the official calendar does. It is the only rule that
    needs the Hijri month, so `computeDay` calls `hijriDate` (synchronous, deterministic) only
    for that method.
  - Day: `new PrayerTimes(coordinates, dateComponents, params)` for the phone's local date. The
    library returns `Date` instants; they are shown with the phone's local clock (FR-005, owner
    decision A), so no time-zone table is needed.
- **Why**: the constitution's choice; MIT; used in many Muslim apps; matches official tables
  within a minute; ~20 KB of code after bundling.
- **Considered**: writing the astronomy by hand (no reason to); `praytime.js` (no high-latitude
  presets, unmaintained).
- **Credit**: added to `licenses/` and later to About > Sources (constitution II).

## R2. Next prayer and countdown

- **Decision**: a pure function `nextPrayer(now, today, tomorrow)` over the five prayers (sunrise
  excluded); after Isha it returns tomorrow's Fajr. A hook `useNow(stepMs)` ticks every second on
  «المواقيت» and every 15 s on Home (minute precision is enough there), and also re-reads the clock
  when the app comes back to the foreground (`AppState` → `active`). When `now` passes the next
  prayer, the derived values change on the next tick (SC-004 ≤ 1 s on «المواقيت»).
- **Midnight / clock or time-zone changes**: the day's times are computed from `now`'s local date,
  so a new date recomputes them. Hermes reads the time zone from the OS on each local-time call
  on Android, and the app also recomputes on `active`; quickstart checks a time-zone change.
- **Why**: no timers per prayer, nothing to cancel, easy to unit test with a fixed `now`.

## R3. Hijri date (Umm al-Qura, no adjustment)

- **Decision**: a tiny Kotlin TurboModule `TahaCalendar` with one synchronous method
  `hijriDate(year, month, day): { year, month, day }` using `android.icu.util.IslamicCalendar` with
  `CalculationType.ISLAMIC_UMALQURA` (API 24+, our minimum is 26). JS passes the phone's local
  Gregorian date and maps the month number to the Arabic names (محرم … ذو الحجة), then Arabic
  digits.
- **Why**: the spec says the date comes from the phone's own Umm al-Qura calculation. Hermes'
  `Intl` support for `u-ca-islamic-umalqura` on Android is not documented as complete, and a
  silent fallback to another calendar would show a wrong date. The ICU class is exact and built
  into Android. ~30 lines of Kotlin (constitution: Kotlin only where JS cannot do the job reliably).
- **Tests**: Jest mocks the module with Node's full ICU (`Intl.DateTimeFormat('en-u-ca-islamic-umalqura')`),
  checked against known dates (e.g. 9 Dec 2026 = 29 Jumada al-Akhirah 1448, as in S04).
- **Codegen**: the app has one codegen library. Its `jsSrcsDir` (now `src/location`) widens to `src`
  so the location, calendar and compass specs are all generated, into one Java package
  `app.taha.quran.specs` (codegen name `TahaSpec`); the location module imports its base class
  from there (tasks T003).
- **Considered**: `Intl` in Hermes (uncertain, see above); a bundled Umm al-Qura table or
  `hijri-converter` packages (a new dependency and table to maintain for something Android has).

## R4. Qibla angle and direction words

- **Decision**: `Qibla(coordinates)` from `adhan` (great-circle bearing from true north). Round to
  a whole degree for display. Direction words: eight 45° sectors centered on N, NE, E, SE, S, SW,
  W, NW → «من الشمال ناحية <الشمال الشرقي…>» (S05 shows «من الشمال ناحية الجنوب الشرقي» for 136°).
  Pure function `qiblaDirectionWords(angle)`.
- **"In the qibla direction"**: shown when `|angleDiff(heading, qibla)| ≤ 5°` (FR-012).

## R5. Compass heading

- **Decision**: a Kotlin TurboModule `TahaCompass`:
  - `hasCompass(): boolean`: true when `TYPE_ROTATION_VECTOR`, or both accelerometer and
    magnetometer, exist.
  - `start(latitude, longitude)` / `stop()`; events `onHeading({ heading, accuracy })` at most
    every 50 ms (~20 Hz) through the codegen event emitter.
  - Heading from `TYPE_ROTATION_VECTOR` → `SensorManager.getRotationMatrixFromVector` →
    `remapCoordinateSystem` for a flat phone → `getOrientation` azimuth; fallback to accelerometer
    + magnetometer. True north: add `GeomagneticField(lat, lon, 0, now).declination` (FR-013).
  - `accuracy`: the magnetometer's `SENSOR_STATUS_*`; `LOW`/`UNRELIABLE` highlights the figure-8
    hint (US3 scenario 4).
  - Listeners are registered only between `start` and `stop`; the screen starts on focus and
    stops on blur or when the app goes to the background (FR-013).
- **Smoothing (JS)**: exponential smoothing on the circle (sin/cos average, α ≈ 0.2) in
  `src/qibla/heading.ts`, and the dial rotates with `Animated` along the shortest arc, so 359°→1°
  never spins the long way (SC-006).
- **Why**: JS cannot read the sensors. No maintained, New-Architecture library gives a fused,
  declination-corrected heading without Expo (`react-native-sensors` gives raw magnetometer data
  only; `expo-sensors` needs Expo modules).
- **Considered**: raw magnetometer in JS (tilt errors, jitter); Google Play services' fused
  orientation (not on Huawei, a big dependency).

## R6. Prayer settings

- **Decision**: extend feature 1's `AppSettings` (MMKV key `settings`) with
  `prayerMethod: 'egyptian' | 'ummAlQura' | 'mwl' | 'karachi' | 'isna'` (default `egyptian`) and
  `asrMadhab: 'jumhur' | 'hanafi'` (default `jumhur`). `parseSettings` checks each field on its own
  (an invalid value gets its default), so existing installs keep their appearance and get the
  defaults. `schemaVersion` stays 1 (only fields with defaults were added).
- **Why**: one settings store, already synchronous and observable (`useSettings`).

## R7. Bottom lists (S26, S27)

- **Decision**: one `BottomSheetList` component on React Native's own `Modal` (transparent, slide
  up), with the dimmed backdrop `rgba(10,8,4,0.55)` from S26, a title, an explanation line, radio
  rows and «تم». It keeps a draft choice; «تم» commits; back or tapping the backdrop discards
  (US4 scenario 5). S27's preview line computes today's Asr for the draft madhab.
- **Why**: two simple lists don't justify a bottom-sheet library (constitution V). Feature 4's
  pre-adhan list (S28) and feature 8 reuse it.

## R8. Navigation: «المواقيت» stack, qibla, «احفظ» mode

- **«المواقيت» tab becomes a native stack** `PrayerStack`: `PrayerTimes` (S04) and `Qibla` (S05),
  so the tab bar stays visible with «المواقيت» active on S05, as designed.
- **Home → qibla**: `navigate('Prayer', { screen: 'Qibla', params: { from: 'Home' } })`. On that
  qibla screen, the back arrow and system back return to Home (and reset the Prayer stack to
  `PrayerTimes`), so the user goes back where they came from.
- **Picker «احفظ» mode**: `PickCountry` and `PickPlace` get `mode?: 'firstRun' | 'save'` (default
  first run). In save mode step 2's button reads «احفظ», and finishing pops the picker routes
  (`StackActions.pop(2)` from step 2, `pop(1)` from step 1's «استخدم موقعي الحالي»), which lands
  exactly on the opener (Prayer tab or Settings). Back from step 1 is an ordinary pop (FR-019).
- **Why**: the root stack already holds the picker routes from feature 2; popping needs no
  "return to" bookkeeping.

## R9. GPS refresh on app open (FR-021)

- **Decision**: `refreshGpsLocation()` in `src/location/refresh.ts`, called from `App` on start
  and on every `AppState` → `active`, at most once per 5 minutes:
  - only if the saved source is `gps`;
  - `PermissionsAndroid.check` for fine or coarse (never `request`); not granted → stop;
  - the same 15 s guarded position call as feature 2's `locate.ts` (shared helper);
  - moved > 1 km (`haversineKm`) → `saveLocation` with source `gps` and the nearest place's name.
  Any failure is silent.
- **Why**: the spec's promise; reuses feature 2's code and its timeout fix.

## R10. Display formats

- **Times**: `h:mm` 12-hour with «ص» (00:00–11:59) or «م», Arabic digits (`٥:٠٧ ص`). Home's row
  has no suffix (S01).
- **Countdown**: `h:mm:ss`, hours not padded (`١:٢٤:٠٨`).
- **Time left in words** (Home): hours and minutes, joined with « و»:
  ساعة / ساعتين / N ساعات (3–10) / N ساعة (11+); دقيقة / دقيقتين / N دقايق (3–10) / N دقيقة (11+);
  under one minute «بعد أقل من دقيقة». Minutes are rounded down. (S01: «بعد ساعة و٢٤ دقيقة».)
  The 3–10 forms («٣ ساعات», «٥ دقايق») follow Egyptian colloquial and were approved by the owner.
- **Gregorian date**: own weekday and month tables («الأربعاء ٩ ديسمبر ٢٠٢٦»), not `Intl`, so it
  is the same on every phone.
- **Hijri date**: «٢٩ جمادى الآخرة ١٤٤٨», month names: محرم، صفر، ربيع الأول، ربيع الآخر، جمادى
  الأولى، جمادى الآخرة، رجب، شعبان، رمضان، شوال، ذو القعدة، ذو الحجة.
- **Method short names** (Settings row and S04 footer): الهيئة المصرية العامة للمساحة (footer),
  «الهيئة المصرية» (row, S11); others: أم القرى، رابطة العالم الإسلامي، جامعة كراتشي، أمريكا
  الشمالية (row).

## R11. Testing

- Reference (`tests/fixtures/prayer-reference.json`, 144 days of 2027): Fajr, sunrise, Dhuhr,
  Maghrib and Isha from the AlAdhan API (an independent implementation); Asr from a
  high-precision ephemeris (astronomy-engine), because AlAdhan's Asr is up to 1.4 min off it while
  adhan-js stays within 0.5 min in Egypt and Makkah. Every time is within 1 min, except London's
  Asr, allowed 1.5 min (adhan-js is up to 0.8 min off at 51°N, plus rounding to the minute).
  Makkah's Isha in Ramadan (15 Feb and 1 Mar 2027) is checked against the reference's 120 min
  (FR-024).
- Unit: `computeDay` against reference tables (Cairo, Alexandria, Aswan, Makkah, London; ±1 min,
  SC-001) for the five methods and both madhabs; high-latitude day (Oslo, June) gives every time;
  DST day (London, last Sunday of March); `nextPrayer` incl. after Isha; Friday label; format
  helpers (times, countdown, time left words, dates); `qiblaAngle` (±1°, SC-002) and direction
  words; heading smoothing across 359°/0°; `parseSettings` with the new fields; GPS refresh
  decisions (source, permission, distance).
- Component: «المواقيت» (six rows, «الجاية», countdown, day arrows, Friday), Home card, qibla
  (with and without compass, aligned message), S26/S27 lists (draft, «تم», dismiss), picker in
  «احفظ» mode returning to the opener.
- Device (quickstart): compass smoothness, calibration hint, true north vs a known landmark,
  offline, time-zone change.
