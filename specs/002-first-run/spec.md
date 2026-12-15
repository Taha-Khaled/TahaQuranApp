# Feature Specification: First Run

**Feature Branch**: `002-first-run`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Feature 2 — First run: welcome, location permission, city picker
(S20, S21, S17 in docs/design), as described in docs/spec.md. The city list is bundled (GeoNames
cities over 15k, CC BY 4.0) and its search is the only search in v1."

## Clarifications

### Session 2026-12-15

- Q: Progress dots, given adhan setup arrives in feature 4? → A: 2 dots now; feature 4 adds the
  third.
- Q: Cities with no Arabic name in GeoNames? → A: listed under their English name.
- Q: Which cities show before the user types? → A: the phone's country's cities, biggest first;
  the default list in FR-009 when the country is unknown or has no cities.
- Change by the owner: the list holds governorates and capitals only, not every city over 15,000
  people. Egypt: the 27 governorates by name, times at the governorate capital. Elsewhere:
  GeoNames PPLA and PPLC, Arabic name or else English. Default list: the 27 governorates by
  population, then the Arab cities. GPS users keep their exact position.
- Other decisions approved by the owner: no city preselected; refusal or failure (15 s) opens the
  picker with a reason; approximate location is enough; the «احفظ» mode comes with features 3
  and 8.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set my location with the phone's location (Priority: P1)

On the very first launch, after the launch screen, the user sees the welcome screen (S20): the
Taha icon, «أهلاً بيك في طه», the line «القرآن والأذان والأحاديث والأذكار في مكان واحد. مجاني.»
and the button «يلا نبدأ». Next is the location screen (S21): «محتاجين نعرف مدينتك», the line
explaining the location stays on the phone, and two buttons: «اسمح بالموقع» and «اختار المدينة
بنفسك». The user taps «اسمح بالموقع», allows it in the phone's dialog, and the app finds their
position and lands on Home. From then on the app always opens on Home.

**Why this priority**: prayer times and qibla (feature 3) cannot work without a location, and
this is the shortest path for most users.

**Independent Test**: on a fresh install with location on, go through welcome → «اسمح بالموقع» →
allow; Home opens. Close and reopen the app: Home opens directly, with no welcome screen.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** the launch screen ends, **Then** the welcome screen (S20)
   shows instead of Home.
2. **Given** the welcome screen, **When** the user taps «يلا نبدأ», **Then** the location screen
   (S21) shows.
3. **Given** the location screen, **When** the user taps «اسمح بالموقع» and allows location,
   **Then** the app gets the phone's position, saves the exact position with the name of the
   nearest place from the bundled list, and opens Home.
4. **Given** first run is finished, **When** the user closes and reopens the app, **Then** Home
   opens after the launch screen with no first-run screens.
5. **Given** the location screen, **When** the user presses back, **Then** they return to the
   welcome screen; back on the welcome screen leaves the app.

---

### User Story 2 - Pick my city from the list (Priority: P1)

The user does not want to share their location, or location fails. They tap «اختار المدينة
بنفسك» and get the city picker (S17): the title «اختار مدينتك», a search box «ابحث عن مدينة», a
button «استخدم موقعي الحالي», a heading «المدن» and a list of cities, each with its country under
it. They type part of a city name, the list filters as they type, they tap their city (a check
mark appears next to it) and tap «كمّل بـ<city>» at the bottom. Home opens. Everything works with
no internet.

**Why this priority**: the privacy policy promises users can refuse location and pick a city; and
it is the fallback whenever location fails. Equal to story 1 in importance.

**Independent Test**: on a fresh install with airplane mode on and location off, go to the city
picker, search «اسكندر», pick الإسكندرية, tap «كمّل بالإسكندرية»; Home opens and the choice is
kept after a restart.

**Acceptance Scenarios**:

1. **Given** the location screen, **When** the user taps «اختار المدينة بنفسك», **Then** the city
   picker opens with no city selected and the bottom button disabled.
2. **Given** the city picker, **When** the user types in the search box, **Then** the list shows
   only cities whose name matches, updating with each letter.
3. **Given** a search with no matches, **When** the list is empty, **Then** a line says no city
   was found.
4. **Given** the user taps a city, **When** it is selected, **Then** it shows a check mark and the
   bottom button reads «كمّل بـ» followed by the city name (e.g. «كمّل بالقاهرة»).
5. **Given** a city is selected, **When** the user taps the bottom button, **Then** the city is
   saved as the user's location and Home opens.
6. **Given** the city picker during first run, **When** the user presses back (system or the
   «رجوع» arrow), **Then** they return to the location screen with nothing saved.
7. **Given** the city picker, **When** the user taps «استخدم موقعي الحالي», **Then** it behaves
   like «اسمح بالموقع» (story 1): on success the position is saved and Home opens; on failure the
   user stays on the picker with a short message.

---

### User Story 3 - Location refused or unavailable (Priority: P2)

The user taps «اسمح بالموقع» but refuses in the phone's dialog, or location is turned off, or the
phone cannot find a position in time. The app does not get stuck: it explains briefly and lets
the user pick a city.

**Why this priority**: refusal is common, and a dead end on the second screen would lose the
user; but the happy paths above come first.

**Independent Test**: fresh install, tap «اسمح بالموقع», refuse; the city picker opens with a
short line explaining why. Repeat with location services off and with "don't ask again".

**Acceptance Scenarios**:

1. **Given** the location screen, **When** the user refuses the permission, **Then** the city
   picker opens with a short line saying they can pick their city instead.
2. **Given** the permission was refused permanently, **When** the user taps «اسمح بالموقع» again,
   **Then** the city picker opens (the app does not keep asking, and does not send the user to the
   phone's settings).
3. **Given** permission is granted but the phone's location is off or no position is found within
   a short time, **When** the attempt ends, **Then** the city picker opens with a short line saying
   the location could not be found.
4. **Given** the user granted only approximate location, **When** the position arrives, **Then**
   it is accepted like a precise one.

---

### Edge Cases

- The app is closed in the middle of first run (any screen, or while waiting for a position):
  next launch starts again at the welcome screen, because no location is saved yet.
- The phone's position is far from every bundled city (at sea, a small island): the position is
  still saved and used; the nearest place name is shown even if far.
- The user rotates the phone or changes font size during first run: same as the rest of the app
  (portrait only, text size fixed).
- The search text has diacritics, different alef forms (أ إ آ ا), ة/ه or ى/ي: it still matches.
- The search text is in English letters (e.g. "Cairo"): it matches the city's English name.
- Two places share a name (e.g. طرابلس in Libya and in Lebanon): each shows with its country so
  the user can tell them apart.
- A user's own town is not in the list (it is not a capital): they pick their governorate or
  nearest capital, or use «استخدم موقعي الحالي» for their exact position.
- The user taps the bottom button twice quickly: the city is saved once and Home opens once.
- Light/dark: first-run screens follow the appearance the same way as the rest of the app
  (تلقائي on a fresh install).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On launch, the app MUST show the first-run screens instead of Home whenever no
  location is saved, and MUST open Home directly whenever a location is saved.
- **FR-002**: First run in this feature MUST be: welcome (S20) → location (S21) → [city picker
  (S17) when chosen or needed] → Home. The adhan setup step (S22) is added by feature 4 between
  the location step and Home; until then the flow ends on Home.
- **FR-003**: The screens MUST match the designs S20Welcome, S21Location and S17CityPicker in
  light and dark, with the copy exactly as in the designs.
- **FR-004**: The progress dots on the welcome and location screens MUST show one dot per step
  that exists: 2 dots in this feature (welcome, location), with the current step highlighted.
  Feature 4 adds the third dot with the adhan setup step.
- **FR-005**: «اسمح بالموقع» MUST ask for the phone's location permission only when the user taps
  it (never before), and only for while-the-app-is-in-use; the app MUST NOT ask for background
  location. Approximate location MUST be enough.
- **FR-006**: When location is granted, the app MUST get one position, save the exact position on
  the device (prayer times use it, not a list entry's coordinates), save the name of the nearest
  place in the bundled list as its display name, and continue. The position and place MUST NOT
  leave the device or appear in crash reports (privacy policy, constitution I).
- **FR-007**: When permission is refused (once or permanently), location services are off, or no
  position arrives within 15 seconds, the app MUST open the city picker with a short Arabic line
  explaining why, and MUST NOT block or loop.
- **FR-008**: The list bundled in the app (from GeoNames, CC BY 4.0) MUST hold governorates and
  first-level capitals only:
  - **Egypt**: the 27 governorates, each shown by the governorate's name (e.g. الشرقية،
    الدقهلية) with «مصر» under it. Picking one saves the coordinates of the governorate's
    capital (table below), and prayer times are computed there.
  - **Other countries**: the capitals of first-level administrative divisions plus the national
    capital (GeoNames PPLA and PPLC), each shown by the city's Arabic name, or its English name
    when the source has no Arabic name, with the country's Arabic name under it.
  - **Exception**: جدة (Saudi Arabia) is added because it is in the owner's default list, though
    it is not a regional capital.
- **FR-009**: Before the user types, the list MUST show the entries of the phone's country (the
  country set in the phone's region settings), biggest first. When the phone's country is unknown
  or has no entries in the list, it MUST show the default list below, in this order.

  **Default list** (for the owner's review): the 27 Egyptian governorates by population (CAPMAS
  estimates), then the Arab cities in the owner's order.

  | # | Shown as | Country | Coordinates of |
  |---|---|---|---|
  | 1 | القاهرة | مصر | القاهرة |
  | 2 | الجيزة | مصر | الجيزة |
  | 3 | الشرقية | مصر | الزقازيق |
  | 4 | الدقهلية | مصر | المنصورة |
  | 5 | البحيرة | مصر | دمنهور |
  | 6 | المنيا | مصر | المنيا |
  | 7 | القليوبية | مصر | بنها |
  | 8 | سوهاج | مصر | سوهاج |
  | 9 | الإسكندرية | مصر | الإسكندرية |
  | 10 | الغربية | مصر | طنطا |
  | 11 | أسيوط | مصر | أسيوط |
  | 12 | المنوفية | مصر | شبين الكوم |
  | 13 | الفيوم | مصر | الفيوم |
  | 14 | كفر الشيخ | مصر | كفر الشيخ |
  | 15 | قنا | مصر | قنا |
  | 16 | بني سويف | مصر | بني سويف |
  | 17 | أسوان | مصر | أسوان |
  | 18 | دمياط | مصر | دمياط |
  | 19 | الإسماعيلية | مصر | الإسماعيلية |
  | 20 | الأقصر | مصر | الأقصر |
  | 21 | بورسعيد | مصر | بورسعيد |
  | 22 | السويس | مصر | السويس |
  | 23 | مطروح | مصر | مرسى مطروح |
  | 24 | شمال سيناء | مصر | العريش |
  | 25 | البحر الأحمر | مصر | الغردقة |
  | 26 | الوادي الجديد | مصر | الخارجة |
  | 27 | جنوب سيناء | مصر | الطور |
  | 28 | مكة المكرمة | السعودية | مكة المكرمة |
  | 29 | المدينة المنورة | السعودية | المدينة المنورة |
  | 30 | الرياض | السعودية | الرياض |
  | 31 | جدة | السعودية | جدة |
  | 32 | دبي | الإمارات | دبي |
  | 33 | أبوظبي | الإمارات | أبوظبي |
  | 34 | الكويت | الكويت | الكويت |
  | 35 | الدوحة | قطر | الدوحة |
  | 36 | عمّان | الأردن | عمّان |
  | 37 | بيروت | لبنان | بيروت |
  | 38 | بغداد | العراق | بغداد |
  | 39 | الخرطوم | السودان | الخرطوم |
  | 40 | طرابلس | ليبيا | طرابلس |
  | 41 | تونس | تونس | تونس |
  | 42 | الجزائر | الجزائر | الجزائر |
  | 43 | الرباط | المغرب | الرباط |
  | 44 | الدار البيضاء | المغرب | الدار البيضاء |

  The same order is used when the phone's country is Egypt. "Biggest first" for other countries
  uses the capital city's population from GeoNames.
- **FR-010**: Typing in «ابحث عن مدينة» MUST filter the list as the user types, matching the start
  of any word of the entry's Arabic or English name (for an Egyptian governorate, also its
  capital's name, so «الزقازيق» finds الشرقية), ignoring diacritics, letter case, the
  differences between أ إ آ ا, ة and ه, ى and ي. Results MUST be ordered biggest first. This is
  the only search in the app (constitution V).
- **FR-011**: With no matches, the picker MUST show a line saying no city was found.
- **FR-012**: The bottom button MUST be disabled until a city is selected, then read «كمّل بـ»
  plus the selected city name; tapping it saves the city (its coordinates, name and country) and
  continues.
- **FR-013**: Everything in this feature MUST work with no internet, including finding the nearest
  city to a position.
- **FR-014**: Every button and list item MUST have an Arabic screen-reader label, and the selected
  city MUST be announced as selected; touch targets at least 48dp.
- **FR-015**: The bundled city data MUST credit GeoNames under CC BY 4.0 in the app's licenses
  list (shown on the About screen in feature 8).
- **FR-016**: The saved location MUST be readable by later features (prayer times, qibla) and MUST
  record whether it came from the phone's location or from the list.

### Key Entities

- **Place**: one entry in the bundled list: an Egyptian governorate or a first-level capital
  elsewhere. Shown name (Arabic, or English when there is no Arabic), English name, other search
  names (an Egyptian governorate's capital), country (Arabic name), latitude and longitude (the
  capital's, for a governorate), population (for ordering), time zone.
- **Saved location**: the user's location on the device. Latitude, longitude (the exact phone
  position, or the picked place's coordinates), display name (place and country), and source
  (phone location or picked from the list). Its absence means first run is not finished.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user finishes first run with «اسمح بالموقع» in under 30 seconds.
- **SC-002**: A new user finds and picks a city from the list in under 30 seconds, with no
  internet.
- **SC-003**: Search results update within 100 ms of each typed letter on a mid-range phone.
- **SC-004**: Refusing location never leaves the user on a screen with no way forward: in 100% of
  refusal or failure cases the city picker opens.
- **SC-005**: After first run, 100% of later launches open on Home.
- **SC-006**: The bundled list adds no more than about 0.5 MB to the app.

## Assumptions

- The city picker's «احفظ» mode (changing the city after first run, from Prayer or Settings) is
  built with the screens that open it, in features 3 and 8. This feature builds the first-run
  mode only.
- Refreshing the position on every app open (when location is allowed) is part of feature 3
  (prayer times); this feature takes one position during first run.
- No city is selected when the picker opens; the design's selected «القاهرة» is an example state.
- The nearest place is found by straight-line distance to the bundled places.
- The privacy policy already covers this feature: location used only for prayer times and qibla,
  asked on first run, can be refused in favor of a manual city, stays on the device, no background
  location. No change needed.
- Time zone for prayer times comes from the phone (feature 3); the city's time zone is kept in the
  data for later use.
- The GeoNames data is prepared by a script with a pinned source version, like the fonts.
