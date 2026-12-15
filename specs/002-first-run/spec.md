# Feature Specification: First Run

**Feature Branch**: `002-first-run`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "Feature 2 — First run: welcome, location permission, city picker
(S20, S21, S17 in docs/design), as described in docs/spec.md. The city list is bundled (GeoNames
cities over 15k, CC BY 4.0) and its search is the only search in v1." The list was later changed
by the owner to a two-step country → governorate picker (see Clarifications).

## Clarifications

### Session 2026-12-15

- Q: Progress dots, given adhan setup arrives in feature 4? → A: 2 dots now; feature 4 adds the
  third.
- Q: Places with no Arabic name in GeoNames? → A: shown under their English name.
- Decision by the owner (replaces the earlier list rules and the fixed fallback list): the manual
  picker has two steps, country then governorate/province. Country step: the phone's region
  country first (if known), then Egypt, then the Arab countries, then all others by Arabic name.
  Governorate step: Egypt's 27 governorates by name; elsewhere GeoNames first-level divisions
  (admin1); prayer times at each division's capital; جدة as an extra entry under Saudi Arabia.
  Each step has a filter box (still the only search in v1). GPS users get their exact position,
  shown with the nearest governorate's name. Both steps keep the S17 style, with a back arrow
  from step 2 to step 1. docs/spec.md and the claude.ai spec were updated to match.
- Q: Which countries are listed? → A: every GeoNames country and dependent territory, except that
  there is no "Israel" entry: its divisions are listed under «فلسطين» with the Palestine divisions,
  named in Arabic after their main city (FR-009). FR-018 copy approved as written.
- Other decisions approved by the owner: nothing preselected; refusal or failure (15 s) opens the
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
   **Then** the app gets the phone's position, saves that exact position with the name of the
   nearest governorate in the bundled list, and opens Home.
4. **Given** first run is finished, **When** the user closes and reopens the app, **Then** Home
   opens after the launch screen with no first-run screens.
5. **Given** the location screen, **When** the user presses back, **Then** they return to the
   welcome screen; back on the welcome screen leaves the app.

---

### User Story 2 - Pick my country and governorate (Priority: P1)

The user does not want to share their location, or location fails. They tap «اختار المدينة
بنفسك» and get the picker, in the style of S17 (same header, search box, rows and bottom button).
Step 1 lists countries: their phone's country on top, then Egypt, then the Arab countries, then
the rest. They pick their country (a check mark appears) and tap «كمّل بـ<country>». Step 2 lists
the governorates or provinces of that country. They pick theirs and tap «كمّل بـ<governorate>».
Home opens. Each step has a box that filters its list as they type. Everything works with no
internet.

**Why this priority**: the privacy policy promises users can refuse location and pick their place;
and it is the fallback whenever location fails. Equal to story 1 in importance.

**Independent Test**: on a fresh install with airplane mode on and location off, open the picker,
pick مصر, tap «كمّل بمصر», type «شرق», pick الشرقية, tap «كمّل بالشرقية»; Home opens and the
choice is kept after a restart.

**Acceptance Scenarios**:

1. **Given** the location screen, **When** the user taps «اختار المدينة بنفسك», **Then** step 1
   opens with no country selected and the bottom button disabled.
2. **Given** step 1, **When** the list shows, **Then** the phone's region country is first (when
   known), then مصر, then the Arab countries, then all other countries by Arabic name, each once.
3. **Given** step 1, **When** the user picks a country and taps the bottom button, **Then** step 2
   opens with that country's governorates or provinces, none selected and the button disabled.
4. **Given** either step, **When** the user types in the box, **Then** the list shows only
   matching entries, updating with each letter; with no matches, a line says nothing was found.
5. **Given** step 2, **When** the user picks an entry, **Then** it shows a check mark and the
   button reads «كمّل بـ» plus its name (e.g. «كمّل بالشرقية»); tapping it saves the place and
   opens Home.
6. **Given** step 2, **When** the user presses back (system or the arrow), **Then** step 1 shows
   again with their country still selected.
7. **Given** step 1, **When** the user presses back, **Then** they return to the location screen
   with nothing saved.
8. **Given** step 1, **When** the user taps «استخدم موقعي الحالي», **Then** it behaves like
   «اسمح بالموقع» (story 1): on success the position is saved and Home opens; on failure the user
   stays on step 1 with a short message.

---

### User Story 3 - Location refused or unavailable (Priority: P2)

The user taps «اسمح بالموقع» but refuses in the phone's dialog, or location is turned off, or the
phone cannot find a position in time. The app does not get stuck: it explains briefly and opens
the picker.

**Why this priority**: refusal is common, and a dead end on the second screen would lose the
user; but the happy paths above come first.

**Independent Test**: fresh install, tap «اسمح بالموقع», refuse; the picker opens with a short line
explaining why. Repeat with location services off and with "don't ask again".

**Acceptance Scenarios**:

1. **Given** the location screen, **When** the user refuses the permission, **Then** the picker
   (step 1) opens with a short line saying they can pick their place instead.
2. **Given** the permission was refused permanently, **When** the user taps «اسمح بالموقع» again,
   **Then** the picker opens (the app does not keep asking, and does not send the user to the
   phone's settings).
3. **Given** permission is granted but the phone's location is off or no position is found within
   15 seconds, **When** the attempt ends, **Then** the picker opens with a short line saying the
   location could not be found.
4. **Given** the user granted only approximate location, **When** the position arrives, **Then**
   it is accepted like a precise one.

---

### Edge Cases

- The app is closed in the middle of first run (any screen or step, or while waiting for a
  position): next launch starts again at the welcome screen, because no location is saved yet.
- The phone's position is far from every bundled governorate (at sea, a small island): the
  position is still saved and used; the nearest governorate's name is shown even if far.
- The phone's region country is Egypt: مصر appears once, at the top.
- The phone's region is not set or not a country in the list: step 1 starts with مصر.
- A country has no first-level divisions in the data: step 2 shows one entry, the country's
  capital.
- The filter text has diacritics, different alef forms (أ إ آ ا), ة/ه or ى/ي: it still matches.
- The filter text is in English letters (e.g. "Egypt", "Sharqia"): it matches English names.
- The user's own town is not in the list: they pick its governorate, or use «استخدم موقعي الحالي»
  for their exact position.
- The user taps the bottom button twice quickly: the step advances once, or the place is saved
  once and Home opens once.
- The user picks a country, goes to step 2, goes back and picks another country: step 2 shows the
  new country's list with nothing selected.
- Light/dark: first-run screens follow the appearance the same way as the rest of the app
  (تلقائي on a fresh install).
- Rotation and font size: same as the rest of the app (portrait only, text size fixed).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On launch, the app MUST show the first-run screens instead of Home whenever no
  location is saved, and MUST open Home directly whenever a location is saved.
- **FR-002**: First run in this feature MUST be: welcome (S20) → location (S21) → [picker step 1
  → step 2, when chosen or needed] → Home. The adhan setup step (S22) is added by feature 4
  between the location step and Home; until then the flow ends on Home.
- **FR-003**: The welcome and location screens MUST match S20Welcome and S21Location in light and
  dark, with the copy exactly as in the designs. Both picker steps MUST use the S17CityPicker
  style: the same header with a back arrow, filter box, row style with a check mark on the
  selected row, and bottom «كمّل» button.
- **FR-004**: The progress dots on the welcome and location screens MUST show one dot per step
  that exists: 2 dots in this feature (welcome, location), with the current step highlighted.
  Feature 4 adds the third dot with the adhan setup step.
- **FR-005**: «اسمح بالموقع» MUST ask for the phone's location permission only when the user taps
  it (never before), and only for while-the-app-is-in-use; the app MUST NOT ask for background
  location. Approximate location MUST be enough.
- **FR-006**: When location is granted, the app MUST get one position, save the exact position on
  the device (prayer times use it), save the name of the nearest governorate in the bundled list
  (by its capital's coordinates) and its country as the display name, and continue. The position
  and place MUST NOT leave the device or appear in crash reports (privacy policy, constitution I).
- **FR-007**: When permission is refused (once or permanently), location services are off, or no
  position arrives within 15 seconds, the app MUST open picker step 1 with a short Arabic line
  explaining why, and MUST NOT block or loop.
- **FR-008**: The bundled list (from GeoNames, CC BY 4.0) MUST hold, for every country:
  - its Arabic name (English when the source has none);
  - its governorates or provinces: for Egypt the 27 governorates in the table below, shown by
    governorate name; for every other country its first-level administrative divisions (GeoNames
    admin1), shown by Arabic name, or English when the source has none;
  - for each governorate or province, the coordinates of its capital, used for prayer times;
  - for Saudi Arabia, one extra entry «جدة» with Jeddah's own coordinates.

  **Egypt's governorates and the capital whose coordinates are used**:

  | Governorate | Capital |
  |---|---|
  | القاهرة | القاهرة |
  | الجيزة | الجيزة |
  | الإسكندرية | الإسكندرية |
  | القليوبية | بنها |
  | الشرقية | الزقازيق |
  | الدقهلية | المنصورة |
  | الغربية | طنطا |
  | المنوفية | شبين الكوم |
  | البحيرة | دمنهور |
  | كفر الشيخ | كفر الشيخ |
  | دمياط | دمياط |
  | بورسعيد | بورسعيد |
  | الإسماعيلية | الإسماعيلية |
  | السويس | السويس |
  | الفيوم | الفيوم |
  | بني سويف | بني سويف |
  | المنيا | المنيا |
  | أسيوط | أسيوط |
  | سوهاج | سوهاج |
  | قنا | قنا |
  | الأقصر | الأقصر |
  | أسوان | أسوان |
  | البحر الأحمر | الغردقة |
  | الوادي الجديد | الخارجة |
  | مطروح | مرسى مطروح |
  | شمال سيناء | العريش |
  | جنوب سيناء | الطور |

- **FR-009**: Step 1 MUST list every country in the data in this order: the phone's region
  country (when known and in the list); then مصر; then the Arab countries by Arabic name
  (السعودية، الإمارات، الكويت، قطر، البحرين، عُمان، اليمن، الأردن، فلسطين، لبنان، سوريا، العراق،
  السودان، ليبيا، تونس، الجزائر، المغرب، موريتانيا، الصومال، جيبوتي، جزر القمر); then all other
  countries by Arabic name. No country appears twice. Step 1 also has the «استخدم موقعي الحالي»
  button from S17.

  "Every country" means every country and dependent territory in GeoNames that has at least one
  place to pick (a division or a capital; uninhabited territories such as Antarctica have none),
  with one change:
  there is no "Israel" entry. Its first-level divisions (GeoNames country `IL`) are listed under
  «فلسطين» together with the Palestine (`PS`) divisions, as one country «فلسطين» (code `PS`).
  Those divisions are named in Arabic after their main city. Planned names (the final list is in
  `data/places-report.md` for the owner's review):

  | Source division | Shown as | Coordinates of |
  |---|---|---|
  | IL Jerusalem | القدس | القدس |
  | IL Haifa | حيفا | حيفا |
  | IL Tel Aviv | يافا | يافا |
  | IL Southern | بئر السبع | بئر السبع |
  | IL Northern | الناصرة | الناصرة |
  | IL Central | الرملة | الرملة |
  | PS Gaza Strip | غزة | غزة |
  | PS West Bank | رام الله | رام الله |

  If the source has other `IL` or `PS` divisions, each gets its main city's Arabic name the same
  way; two divisions with the same shown name become one entry. A phone whose region is `IL` is
  treated as `PS` (فلسطين moves to the top).
- **FR-010**: Step 2 MUST list the chosen country's governorates or provinces by Arabic name
  (entries with only an English name after them, by English name).
- **FR-011**: Each step's filter box MUST filter its list as the user types, matching the start of
  any word of the entry's Arabic or English name (for an Egyptian governorate, also its capital's
  name, so «الزقازيق» finds الشرقية), ignoring diacritics, letter case, a leading «ال» on a word (so
  «شرق» finds الشرقية), and the differences between أ إ آ ا, ة and ه, ى and ي. With no matches, the step MUST show a line saying nothing was found.
  These filters are the only search in the app (constitution V).
- **FR-012**: In each step the bottom button MUST be disabled until an entry is selected, then read
  «كمّل بـ» plus the selected name. In step 1 it opens step 2; in step 2 it saves the place
  (coordinates of the capital, governorate name, country name, source) and continues.
- **FR-013**: Back from step 2 MUST return to step 1 with the country still selected; back from
  step 1 MUST return to the location screen with nothing saved.
- **FR-014**: Everything in this feature MUST work with no internet, including finding the nearest
  governorate to a position.
- **FR-015**: Every button and row MUST have an Arabic screen-reader label, and the selected row
  MUST be announced as selected; touch targets at least 48dp.
- **FR-016**: The bundled data MUST credit GeoNames under CC BY 4.0 in the app's licenses list
  (shown on the About screen in feature 8).
- **FR-017**: The saved location MUST be readable by later features (prayer times, qibla) and MUST
  record whether it came from the phone's location or from the picker.
- **FR-018**: The picker copy not in the designs MUST be (approved by the owner):

  | Where | Step 1 (country) | Step 2, Egypt | Step 2, other countries |
  |---|---|---|---|
  | Title | «اختار بلدك» | «اختار محافظتك» | «اختار منطقتك» |
  | Filter box | «ابحث عن بلد» | «ابحث عن محافظة» | «ابحث عن منطقة» |
  | List heading | «البلاد» | «المحافظات» | «المناطق» |
  | No matches | «مفيش بلد بالاسم ده» | «مفيش محافظة بالاسم ده» | «مفيش منطقة بالاسم ده» |

  Reason lines above step 1: refused → «مفيش مشكلة، اختار مكانك من القايمة»; location off or not
  found → «مقدرناش نحدد موقعك، اختار مكانك من القايمة». While the position is being found, the
  tapped button («اسمح بالموقع» or «استخدم موقعي الحالي») is disabled and reads «بندوّر على موقعك…».

### Key Entities

- **Country**: Arabic name (or English), English name, ISO code (to match the phone's region),
  whether it is an Arab country, its list of governorates.
- **Governorate**: one entry under a country: an Egyptian governorate, a first-level division
  elsewhere, or the extra entry جدة. Shown name (Arabic, or English), English name, extra search
  names (an Egyptian governorate's capital), latitude and longitude of its capital, time zone.
- **Saved location**: the user's location on the device. Latitude, longitude (the exact phone
  position, or the governorate capital's), display name (governorate and country), and source
  (phone location or picker). Its absence means first run is not finished.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user finishes first run with «اسمح بالموقع» in under 30 seconds.
- **SC-002**: A new user picks their country and governorate in under 30 seconds, with no
  internet.
- **SC-003**: Filter results update within 100 ms of each typed letter on a mid-range phone.
- **SC-004**: Refusing location never leaves the user on a screen with no way forward: in 100% of
  refusal or failure cases the picker opens.
- **SC-005**: After first run, 100% of later launches open on Home.
- **SC-006**: The bundled list adds no more than about 0.5 MB to the app.

## Assumptions

- The picker's «احفظ» mode (changing the place after first run, from Prayer or Settings) is built
  with the screens that open it, in features 3 and 8. This feature builds the first-run mode only.
- Refreshing the position on every app open (when location is allowed) is part of feature 3
  (prayer times); this feature takes one position during first run.
- Nothing is selected when a step opens; the design's selected «القاهرة» is an example state.
- When GeoNames names no capital for a first-level division, its most populated town is used for
  the coordinates.
- The nearest governorate is found by straight-line distance to the governorates' capitals.
- "Arab countries" are the members of the Arab League; Egypt is listed on its own before them.
- The privacy policy already covers this feature: location used only for prayer times and qibla,
  asked on first run, can be refused in favor of a manual choice, stays on the device, no
  background location. No change needed.
- Time zone for prayer times comes from the phone (feature 3); each governorate's time zone is
  kept in the data for later use.
- The GeoNames data is prepared by a script with a pinned source version, like the fonts.
