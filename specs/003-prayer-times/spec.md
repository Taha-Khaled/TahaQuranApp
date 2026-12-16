# Feature Specification: Prayer Times and Qibla

**Feature Branch**: `003-prayer-times`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Feature 3 — Prayer times and qibla, as described in docs/spec.md,
using the designs S04 (prayer times), S05 (qibla), S26 (calculation method), S27 (Asr madhab), and
the prayer card on S01 (home). Include: default method Egyptian General Authority of Survey; Asr
default الجمهور (Shafi'i); computed on the device with the adhan library. Friday: Dhuhr is labeled
«الجمعة» on Fridays (prayer times, home); the time does not change. Hijri date with no manual
adjustment. Qibla: compass with the «حرّك الموبايل على شكل ٨» hint and the angle from north shown as
a number. Changing the city after first run: the two-step picker from Feature 2 in «احفظ» mode,
returning to the screen that opened it. Home in v1 shows no hadith card and no mini player
(Release 1 has neither). Adhan sounds, notifications and the pre-adhan reminder are Feature 4, not
this one."

## Clarifications

### Session 2026-12-16

- Q: When the saved place is in a different time zone from the phone, are times shown in the
  phone's clock or the place's clock? → A: the phone's clock (FR-005).
- New copy approved by the owner: «موبايلك مفيهوش بوصلة، استخدم الرقم ده مع أي بوصلة.» (FR-014) and
  «بعد أقل من دقيقة» (FR-010).
- Q: With the Umm al-Qura method, is Isha in Ramadan 90 or 120 minutes after Maghrib? → A: 120,
  as in the official Umm al-Qura calendar (FR-024).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See today's prayer times and the next prayer (Priority: P1)

The user opens the «المواقيت» tab (S04) and sees: the title «مواقيت الصلاة», their place name
with «تغيير المدينة», today's Gregorian date and Hijri date, a live countdown to the next prayer
(«باقي على العصر ١:٢٤:٠٨»), and a list of Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha with their
times, the next one marked «الجاية». Arrows move to the previous or next day. Under the list a
line names the calculation method and the Asr madhab. On Fridays, Dhuhr is called «الجمعة».

**Why this priority**: prayer times are the main reason most people install the app, and every
other part of this feature (home card, settings, adhan in feature 4) builds on them.

**Independent Test**: with a saved location of Cairo, open «المواقيت»: six times show for today,
the next prayer is marked and counts down every second; compare with the Egyptian General
Authority of Survey's published times for Cairo (±1 minute).

**Acceptance Scenarios**:

1. **Given** a saved location, **When** the user opens «المواقيت», **Then** the screen shows the
   place name, today's Gregorian date (e.g. «الأربعاء ٩ ديسمبر ٢٠٢٦») and Hijri date (e.g. «٢٩
   جمادى الآخرة ١٤٤٨»), and the six times in 12-hour form with «ص» or «م», in Arabic digits.
2. **Given** the screen is open, **When** time passes, **Then** the countdown updates every second,
   and when it reaches zero the next prayer becomes the following one, with no reload.
3. **Given** it is after Isha, **When** the user opens the screen, **Then** the next prayer is
   tomorrow's Fajr and the countdown runs to it.
4. **Given** today is a Friday, **When** the screen shows, **Then** the Dhuhr row reads «الجمعة»
   with Dhuhr's time; on other days it reads «الظهر».
5. **Given** the screen shows today, **When** the user taps the next-day arrow, **Then** tomorrow's
   date, Hijri date and times show, with no «الجاية» mark and no countdown; the previous-day arrow
   goes back. Returning to today brings the mark and countdown back.
6. **Given** the phone is offline, **When** the user opens the screen, **Then** everything shows
   the same (nothing needs the network).
7. **Given** the app is left open past midnight, **When** the date changes, **Then** the screen
   moves to the new day's dates and times by itself.

---

### User Story 2 - See the next prayer on Home (Priority: P1)

Home (S01) shows the greeting «السلام عليكم», the Gregorian and Hijri dates with the place name,
and the prayer card: «الصلاة الجاية», the prayer's name, the time left in words («بعد ساعة و٢٤
دقيقة»), its time, and a row of the five prayers with their times. Under it, the «القبلة»
shortcut opens the qibla screen. Tapping the card opens «المواقيت».

**Why this priority**: Home is the first screen on every launch; the next prayer at a glance is
its main job.

**Independent Test**: open the app with a saved location: Home shows the card with the right next
prayer and time left; tap the card → «المواقيت»; tap «القبلة» → qibla screen.

**Acceptance Scenarios**:

1. **Given** a saved location, **When** Home opens, **Then** the card shows the next prayer, its
   time and the time left in words, and the five prayers' times (no sunrise).
2. **Given** Home is open, **When** a minute passes, **Then** the time left updates; when the
   prayer time arrives, the card moves to the following prayer.
3. **Given** today is a Friday, **When** Home shows Dhuhr (as next prayer or in the row), **Then**
   it reads «الجمعة».
4. **Given** Home, **When** the user taps the prayer card, **Then** «المواقيت» opens.
5. **Given** Home, **When** the user taps «القبلة», **Then** the qibla screen opens.
6. **Given** Release 1, **When** Home shows, **Then** there is no hadith of the day card and no
   mini player (those come in Releases 3 and 2).

---

### User Story 3 - Find the qibla (Priority: P1)

From Home's «القبلة» shortcut or «اتجاه القبلة» on «المواقيت», the qibla screen (S05) opens: the
title «اتجاه القبلة» with the place name, a compass with the four directions (ش، ج، ق، غ) that
turns with the phone and a mark for the Kaaba's direction, the angle from north as a number
(«١٣٦°») with its direction in words («من الشمال ناحية الجنوب الشرقي»), «إنت في اتجاه القبلة»
when the phone points at the qibla, and the hint about holding the phone flat away from metal and
moving it in a figure 8.

**Why this priority**: the qibla is a core need, used daily by travellers and in new places.

**Independent Test**: in Cairo, open the qibla screen: the angle reads ١٣٦° (±1°); turn the phone
until the Kaaba mark is at the top: «إنت في اتجاه القبلة» shows.

**Acceptance Scenarios**:

1. **Given** a saved location, **When** the qibla screen opens, **Then** it shows the qibla angle
   from true north, rounded to a whole degree in Arabic digits, and its direction in words
   (one of the eight: الشمال، الشمال الشرقي، الشرق، الجنوب الشرقي، الجنوب، الجنوب الغربي، الغرب،
   الشمال الغربي, in the form «من الشمال ناحية …»).
2. **Given** the phone has a compass, **When** the user turns the phone, **Then** the compass
   turns smoothly so north and the Kaaba mark point the right way.
3. **Given** the phone points within 5° of the qibla, **When** the screen shows, **Then** «إنت في
   اتجاه القبلة» is shown; outside that it is hidden.
4. **Given** the phone reports that its compass needs calibration, **When** the screen shows,
   **Then** the figure-8 hint is highlighted (the hint text is always shown).
5. **Given** the phone has no compass sensor, **When** the screen opens, **Then** the angle and
   direction in words still show, the compass does not turn, and a line says the phone has no
   compass.
6. **Given** the screen opens with no network, **Then** it works the same.

---

### User Story 4 - Choose the calculation method and Asr madhab (Priority: P2)

In Settings, a «المواقيت» section has «طريقة الحساب», «مذهب العصر» and «الموقع», each with its
current value. «طريقة الحساب» opens a bottom list (S26) with five methods and their regions, the
current one selected, and «تم». «مذهب العصر» opens a bottom list (S27) with «الجمهور» and
«الحنفي», a preview line «العصر النهارده» with today's Asr time for the selected choice, and «تم».
The new choice applies at once everywhere.

**Why this priority**: the defaults are right for Egypt, the main audience; others need the
choice, but it is not needed to use the feature.

**Independent Test**: Settings → «مذهب العصر» → «الحنفي»: the preview time moves later; «تم» →
«المواقيت» shows the later Asr and its footer line says «العصر: الحنفي».

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** times are computed, **Then** the method is «الهيئة المصرية
   العامة للمساحة» and the Asr madhab is «الجمهور».
2. **Given** Settings, **When** the user opens «طريقة الحساب», **Then** the list shows, in this
   order: الهيئة المصرية العامة للمساحة (مصر · الافتراضي)، أم القرى (السعودية)، رابطة العالم
   الإسلامي (أوروبا وأغلب الدول)، جامعة العلوم الإسلامية بكراتشي (باكستان والهند وبنجلاديش)،
   الجمعية الإسلامية لأمريكا الشمالية (أمريكا وكندا), with the line «بتغيّر وقت الفجر والعشاء بكام
   دقيقة. لو في مصر، سيبها على الهيئة المصرية.»
3. **Given** the method list, **When** the user picks another method and taps «تم», **Then** the
   choice is saved, the list closes, and all times (Home, «المواقيت», the Asr preview) use it.
4. **Given** the Asr list, **When** the user selects «الحنفي», **Then** the preview «العصر
   النهارده» shows today's Asr under the Hanafi rule before «تم» is tapped; «تم» saves it.
5. **Given** a list is open, **When** the user closes it without «تم» (back or tapping outside),
   **Then** nothing changes.
6. **Given** the app is restarted, **When** times are shown, **Then** the saved method and madhab
   are still used.

---

### User Story 5 - Change my city after first run (Priority: P2)

From «تغيير المدينة» on «المواقيت» or «الموقع» in Settings, the two-step picker from feature 2
opens in «احفظ» mode: step 1 (country, with «استخدم موقعي الحالي»), then step 2 (governorate or
region) whose button reads «احفظ». Saving returns to the screen that opened the picker, which now
shows the new place and its times.

**Why this priority**: people move and travel; without this, a wrong first-run choice would need
a reinstall.

**Independent Test**: «المواقيت» → «تغيير المدينة» → السعودية → «كمّل بالسعودية» → مكة المكرمة →
«احفظ»: back on «المواقيت» with «مكة المكرمة» and its times.

**Acceptance Scenarios**:

1. **Given** «المواقيت», **When** the user taps «تغيير المدينة», **Then** picker step 1 opens with
   nothing preselected.
2. **Given** picker step 2 in «احفظ» mode, **When** the user picks a place, **Then** the button
   reads «احفظ»; tapping it saves the place (source: picker, the capital's coordinates) and returns
   to the opener.
3. **Given** picker step 1 in «احفظ» mode, **When** «استخدم موقعي الحالي» finds the position,
   **Then** it is saved (source: GPS) and the picker returns to the opener; if it fails, the reason
   line shows and the picker stays open.
4. **Given** the picker is open in «احفظ» mode, **When** the user goes back from step 1, **Then**
   it returns to the opener and the saved place is unchanged.
5. **Given** Settings, **When** the user opens «الموقع», saves a place, **Then** Settings shows
   again with the row's value updated.

---

### User Story 6 - Times follow me when I travel (Priority: P3)

A user whose location came from the phone's location (GPS) gets their position refreshed each
time the app opens, so the times are right after travelling, without being asked again.

**Why this priority**: docs/spec.md promises it, but it matters only for GPS users who travel.

**Independent Test**: with a GPS location saved, mock a new position 100 km away and reopen the
app: the place name and times change.

**Acceptance Scenarios**:

1. **Given** a GPS-sourced location and the permission still granted, **When** the app comes to the
   foreground, **Then** it quietly gets the position and, if it moved by more than 1 km, saves the
   new position with the nearest place's name; screens update.
2. **Given** the permission was revoked, location is off, or no position comes within 15 seconds,
   **When** the app opens, **Then** nothing is shown or asked, and the saved location stays.
3. **Given** a picker-sourced location, **When** the app opens, **Then** no position is asked for.

### Edge Cases

- No saved location (should not happen after first run): the screens never open without one,
  because first run always ends with a saved location.
- Umm al-Qura in Ramadan: Isha is 120 minutes after Maghrib on every day whose Hijri date is in
  Ramadan, and 90 minutes on the other days (FR-024).
- High latitudes (e.g. north of Europe in summer, where Isha or Fajr may not happen): times still
  show for every prayer, using the high-latitude rule recommended for the place, never an empty or
  invalid time.
- A day with a daylight-saving change: times are correct for that day's clock.
- The phone's time zone differs from the saved place's time zone: times are shown in the phone's
  clock (FR-005).
- The date changes or the phone's clock or time zone is changed while the app is open: screens
  recompute at once.
- The user changes method or madhab while «المواقيت» is open on another day: that day's times
  update.
- Qibla in Makkah itself (distance near zero): the angle still shows; the screen does not break.
- Compass readings jump (metal nearby): the compass moves smoothly, without jitter.

## Requirements *(mandatory)*

### Functional Requirements

**Prayer times**

- **FR-001**: Prayer times MUST be computed on the phone, offline, from the saved location's
  coordinates, the chosen calculation method and the chosen Asr madhab, for Fajr, sunrise, Dhuhr,
  Asr, Maghrib and Isha of any day.
- **FR-002**: Defaults MUST be «الهيئة المصرية العامة للمساحة» and «الجمهور» (Shafi'i, Maliki,
  Hanbali). The method choices are the five of S26 in its order; the madhab choices are «الجمهور»
  and «الحنفي» (S27).
- **FR-003**: Times MUST be shown in 12-hour form with «ص» or «م» on «المواقيت», and without them
  in Home's five-prayer row (as in S01), always in Arabic digits.
- **FR-004**: On Fridays (by the phone's date), Dhuhr MUST be labeled «الجمعة» on «المواقيت» and
  on Home; its time stays Dhuhr's time.
- **FR-005**: Times MUST be shown in the phone's own clock (its current time zone), even when the
  saved place is in another time zone: each time is the right moment for the place, written as the
  phone's clock reads it. "Today" and «الجمعة» follow the phone's date.
- **FR-006**: For places where the sun does not go low enough for Fajr or Isha, the app MUST still
  give every time, using the high-latitude rule recommended for the place's latitude.
- **FR-024**: When the method is Umm al-Qura and the Hijri month is Ramadan, Isha is 120 minutes after Maghrib instead of 90, as in the official Umm al-Qura calendar.
  Ramadan is decided by the Hijri date of that day as the app shows it (FR-009); the other methods
  are unchanged in Ramadan.

**«المواقيت» screen (S04)**

- **FR-007**: The screen MUST show: title «مواقيت الصلاة» with a gear that opens Settings; the
  place name and «تغيير المدينة»; the Gregorian date (weekday, day, month, year) and the Hijri
  date; for today, «باقي على <prayer>» with an h:mm:ss countdown updated every second; the six
  rows, with «الجاية» on the next prayer for today; previous/next day arrows (labels «اليوم
  السابق» and «اليوم التالي»); a footer line «<method> · العصر: <madhab>»; and a link «اتجاه
  القبلة» to the qibla screen.
- **FR-008**: The per-prayer adhan bell icons, the notifications-off banner and the pre-adhan part
  of the footer line («تنبيه قبل كل أذان بـ …») MUST NOT appear in this feature; feature 4 adds them.

**Hijri date**

- **FR-009**: The Hijri date MUST come from the phone's own Umm al-Qura calendar calculation, with
  no manual adjustment setting, and use Arabic month names (محرم … ذو الحجة).

**Home (S01)**

- **FR-010**: Home MUST show «السلام عليكم», the gear, the line «<Gregorian date> · <Hijri date>»,
  the place name, and the prayer card: «الصلاة الجاية», the prayer's name, the time left in words
  updated each minute («بعد ساعة و٢٤ دقيقة», «بعد ٢٤ دقيقة», «بعد أقل من دقيقة»), its time with
  «ص»/«م», and the five prayers (no sunrise). Tapping the card opens «المواقيت».
- **FR-011**: Home MUST show the «القبلة» shortcut. The other S01 items (battery warning, «كمّل
  القراءة», hadith of the day, «السبحة» and adhkar shortcuts, mini player) MUST NOT appear; each
  comes with its own feature or release.

**Qibla (S05)**

- **FR-012**: The qibla screen MUST show the title «اتجاه القبلة», the place name, a back button,
  the compass dial with ش، ج، ق، غ and a Kaaba mark, the qibla angle from true north as a whole
  number of degrees, its direction in words (eight directions), «إنت في اتجاه القبلة» when the
  phone's heading is within 5° of the qibla, and the hint «امسك الموبايل مفرود، وبعّده عن أي حاجة
  معدن أو مغناطيس. لو الاتجاه مش ثابت، حرّك الموبايل على شكل رقم ٨ عشان البوصلة تتظبط.»
- **FR-013**: The compass MUST use the phone's own sensors, correct magnetic north to true north
  for the place, turn smoothly, and stop using the sensors when the screen is not visible.
- **FR-014**: When the phone has no compass, the screen MUST still show the angle and direction in
  words, with the line «موبايلك مفيهوش بوصلة، استخدم الرقم ده مع أي بوصلة.»
- **FR-015**: The compass dial MUST be announced to screen readers as «بوصلة القبلة، الاتجاه
  <angle> درجة».

**Settings (S11 «المواقيت» section, S26, S27)**

- **FR-016**: Settings MUST gain a «المواقيت» section with three rows, in the S11 order:
  «طريقة الحساب» (short name, e.g. «الهيئة المصرية»), «مذهب العصر» («الجمهور» or «الحنفي»),
  «الموقع» (value «GPS · <place>» for a GPS location, else «<place>»). Each row is tappable as a
  whole.
- **FR-017**: «طريقة الحساب» and «مذهب العصر» MUST open as bottom lists in the S26/S27 style:
  title, explanation line, options with a radio circle, and «تم». The choice is saved only on «تم».
  S27 MUST show «العصر النهارده» with today's Asr for the selected (not yet saved) option.
- **FR-018**: Method and madhab MUST be saved on the phone, survive restarts, and apply at once to
  every screen.

**Changing the place**

- **FR-019**: «تغيير المدينة» (S04) and «الموقع» (Settings) MUST open the feature 2 picker in
  «احفظ» mode: same two steps and filters, step 1 has «استخدم موقعي الحالي», step 2's button reads
  «احفظ» once a place is selected (disabled before). Saving or a successful «استخدم موقعي الحالي»
  replaces the saved location and returns to the opener; back from step 1 returns with no change.
- **FR-020**: In «احفظ» mode the location permission is asked only when «استخدم موقعي الحالي» is
  tapped; refusal or failure shows the feature 2 reason line on step 1.

**GPS refresh**

- **FR-021**: When the saved location came from GPS, the app MUST, each time it comes to the
  foreground, try once to get the position (only if the permission is still granted, never asking
  for it, 15-second limit) and, if it moved by more than 1 km, save the new exact position with the
  nearest place's name. Failures are silent and keep the saved location.

**General**

- **FR-022**: Every screen of this feature MUST work offline and send nothing anywhere: the
  location, times and qibla stay on the phone.
- **FR-023**: All screens MUST match the light and dark designs, be right-to-left, ignore system
  font scale, give every tappable item at least 48dp, and give icons Arabic labels for screen
  readers.

### Key Entities

- **Prayer settings**: calculation method (one of five, default Egyptian) and Asr madhab
  (الجمهور or الحنفي, default الجمهور). Saved on the phone with the other settings.
- **Day times**: for one date and location: Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha; whether the
  date is a Friday; its Hijri date. Computed, never stored.
- **Next prayer**: the first of the five prayers (not sunrise) after now, possibly tomorrow's Fajr;
  with the time left.
- **Qibla direction**: the angle from true north from the saved location to the Kaaba. Computed.
- **Saved location** (from feature 2): its source decides whether it is refreshed on app open.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For Cairo, Alexandria, Aswan, Makkah and London, every computed time is within 1
  minute of the reference times of the chosen method for a whole test year.
- **SC-002**: The qibla angle is within 1° of the reference value for the same five places.
- **SC-003**: «المواقيت» and Home show their times within 1 second of opening, offline.
- **SC-004**: The next-prayer change happens within 1 second of the prayer's time while the screen
  is open.
- **SC-005**: A user can change the city from «المواقيت» and see the new times in under 30
  seconds.
- **SC-006**: On a phone with a compass, the qibla dial follows a turn of the phone with no visible
  lag or jitter, as judged by the owner on a mid-range phone.

## Assumptions

- Feature 2 is merged: the saved location, place list, nearest-place lookup, location module and
  picker exist; this feature adds the «احفظ» mode and the GPS refresh promised in its contracts.
- The adhan sounds, adhan notifications, the per-prayer bell, the pre-adhan reminder, the battery
  warning and the notifications-off banner are feature 4.
- Feature 8 (Settings & About) finishes the rest of Settings; this feature adds only the
  «المواقيت» section's three rows and the two bottom lists. The rows for pre-adhan reminder and
  adhan voice come with feature 4.
- The «الشروق» row is shown on «المواقيت» but is not a prayer: it never gets «الجاية» and is not
  on Home's row.
- The angle is shown from true north (the angle published for each city), and the compass
  corrects the phone's magnetic reading for that.
- Day arrows have no limit; each day is computed when shown.
- «الجمعة» depends only on the phone's date, not on the place.
