# Feature Specification: Adhan

**Feature Branch**: `004-adhan`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Feature 4 — Adhan, as described in docs/spec.md («الأذان ومواقيت
الصلاة», «ملاحظات للتنفيذ», «ملاحظات تقنية للتطبيق»), using the designs S22 (adhan setup), S12
(battery), S31 (notifications off), S24 (adhan voice), S28 (pre-adhan reminder) and the five adhan
screens S15 (Fajr, Dhuhr, Asr, Maghrib, Isha; fixed colors, no dark variant). Include: exact alarms,
a mediaPlayback foreground service for the sound, a full-screen screen over the lock screen when
granted, else a notification with a stop button. Stop and mute on the adhan screen; it closes when
the adhan ends or is stopped. Per-prayer choice from the bells on S04: adhan sound or silent
notification. Voices: the four recordings in assets/adhan (adhan_1/2/3, adhan_fajr for Fajr), with
preview; optional gradual volume. Phone on silent: respected by default (silent notification), with
an option to always play. DND counts as silent. During a call: silent notification. Other apps'
audio pauses during the adhan and resumes after. Pre-adhan reminder per S28 as a normal
notification. Scheduling: adhan 7 days ahead, refreshed on app open and by a daily background job;
rebuilt after reboot, time or time-zone change, app update, and any change to city, method, madhab
or adhan settings. Friday shows «الجمعة». Uses computeDay from feature 3 (incl. the Umm al-Qura
Ramadan Isha rule). If exact alarms are revoked: inexact alarm plus a banner on Home and
«المواقيت», like the notifications-off banner. First run gets its third step and third dot: S22
after the location step; a Home banner while setup is incomplete."

## Clarifications

### Session 2026-12-16

- Q: What is the text of the adhan and reminder notifications? → A: adhan: title «حان الآن موعد
  صلاة العصر», line «٢:٣٦ م · القاهرة», button «إيقاف الأذان»; reminder: title «العصر بعد ١٠ دقايق»,
  line «اتوضا وجهّز نفسك للصلاة»; on Friday «صلاة الجمعة» / «الجمعة بعد ١٠ دقايق» (FR-024a).
- Q: How are per-prayer durations set when «مدة مختلفة لكل صلاة» is on? → A: five rows (الفجر …
  العشاء), each with the prayer and its duration; tapping a row opens the duration choices under
  it (FR-023).
- Q: Which banner shows when several apply, and what is the exact-alarm banner text? → A: one
  banner per screen, in this order: notifications off, then exact alarms off, then setup
  incomplete. Exact-alarm banner: «المنبهات الدقيقة مقفولة», «الأذان ممكن يتأخر كام دقيقة لحد ما
  تسمح بيها من إعدادات الموبايل.», «افتح الإعدادات». The notifications-off banner shows on Home too
  (FR-030).
- Copy for the setup count (analysis U2): Home «الأذان ممكن ميوصلش في وقته. كمّل خطوة واحدة /
  خطوتين / ٣ خطوات / ٤ خطوات في الإعدادات»; Settings «فيه خطوة واحدة ناقصة / خطوتين ناقصين / ٣
  خطوات ناقصة / ٤ خطوات ناقصة في إعدادات الموبايل». The S22 notifications button is «فعّل» (U1).
- The Fajr recording is «٣:١٢ دقيقة» (S24 corrected to the real file length).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hear the adhan at prayer time (Priority: P1)

At the exact minute of each prayer, the phone plays the adhan with the chosen voice (the Fajr adhan
with «الصلاة خير من النوم» for Fajr), even when the app is closed, the phone is locked, and there is
no internet. If the user allowed it, the adhan screen of that prayer (S15) opens over the lock
screen: the time, the day and Hijri date, the mosque picture on the prayer's own sky, «حان الآن
موعد», «صلاة العصر», the prayer's line, the place, and two buttons «إيقاف الأذان» and «كتم الصوت».
If not allowed, a notification shows with a stop button. Music or videos from other apps pause
during the adhan and resume after it.

**Why this priority**: The adhan on time is the reason the app exists (constitution III). Without
it nothing else in this feature matters.

**Independent Test**: With setup done, set the phone's prayer to fire in a couple of minutes (a
test place or «جرّب الأذان دلوقتي»), lock the phone, close the app, and turn on airplane mode: the
adhan plays at the minute, the S15 screen shows over the lock screen, and «إيقاف الأذان» stops it.

**Acceptance Scenarios**:

1. **Given** setup is done and the app is closed, **When** Asr time comes, **Then** the adhan plays
   within the same minute with the chosen voice, and the Asr adhan screen shows over the lock
   screen.
2. **Given** Fajr time comes, **When** the adhan plays, **Then** it is the Fajr recording, and the
   screen line is «الصلاة خير من النوم».
3. **Given** today is Friday, **When** the Dhuhr adhan plays, **Then** the screen and the
   notification say «الجمعة» instead of «الظهر»; the time is the same Dhuhr time.
4. **Given** the adhan is playing, **When** the user taps «إيقاف الأذان», **Then** the sound stops,
   the screen closes, and the user is back to what they were doing.
5. **Given** the adhan is playing, **When** the user taps «كتم الصوت», **Then** the sound stops and
   the screen stays until the recording would have ended, then closes.
6. **Given** the adhan plays to its end, **When** it finishes, **Then** the screen closes by itself.
7. **Given** the user did not allow the screen over the lock screen, **When** the adhan time comes,
   **Then** the adhan plays and a notification shows with «إيقاف الأذان»; tapping the notification
   opens the adhan screen.
8. **Given** music is playing in another app, **When** the adhan starts, **Then** the music pauses,
   and it resumes by itself after the adhan ends or is stopped.
9. **Given** the phone is on silent or vibrate, or in «عدم الإزعاج», and «احترم الوضع الصامت» is on
   (default), **When** the adhan time comes, **Then** a notification without sound shows instead.
10. **Given** «احترم الوضع الصامت» is off, **When** the phone is on silent and the adhan time comes,
    **Then** the adhan plays with sound.
11. **Given** the user is in a phone call, **When** the adhan time comes, **Then** a notification
    without sound shows and the call is not interrupted.
12. **Given** «علو الصوت يزيد بالتدريج» is on, **When** the adhan starts, **Then** it starts low
    and rises to the full volume over the first seconds.

---

### User Story 2 - Get the adhan ready in first run (Priority: P1)

After the location step, first run shows a third step (S22, third dot): «خلّي الأذان يوصلك في
وقته» with «٤ خطوات بسيطة، ومن غيرهم الموبايل ممكن يمنع الأذان.» and four rows, each with its own
button that becomes «تم» with a check when done: «الإشعارات» («فعّل»)، «المنبهات الدقيقة» («فعّل»), «شاشة
الأذان والموبايل مقفول» («اسمح»), «توفير البطارية» («افتح»). Under them, the voice card «صوت
الأذان» shows the chosen voice with «اسمع» and «غيّر». «خلصت» enters the app; «بعدين، فكّرني من
الرئيسية» also enters the app. While any of the four steps is not done, Home shows the banner
«الأذان ممكن ميوصلش في وقته. كمّل خطوتين في الإعدادات» (the number follows the missing steps),
which opens the battery screen (S12).

**Why this priority**: Without these permissions the adhan is late or silent on most new phones;
first run is the moment the user gives them.

**Independent Test**: Fresh install, pass welcome and location; S22 shows with three dots, third
active. Grant each step and see «تم»; tap «بعدين» on another install and see the Home banner, then
finish the steps from S12 and see the banner go.

**Acceptance Scenarios**:

1. **Given** the user finishes the location step, **When** first run goes on, **Then** S22 shows
   with three dots, the third active (welcome and location now show three dots too).
2. **Given** S22 is open, **When** the user taps a step's button, **Then** the phone's own prompt
   or settings page for that step opens, and when the user comes back the row shows «تم» if it was
   granted.
3. **Given** a step is already granted (e.g. an older Android that needs no prompt), **When** S22
   opens, **Then** that row already shows «تم».
4. **Given** S22 is open, **When** the user taps «اسمع», **Then** the chosen voice plays as a short
   preview; tapping again stops it. «غيّر» opens the voice screen (S24).
5. **Given** S22, **When** the user taps «خلصت» or «بعدين، فكّرني من الرئيسية», **Then** first run
   ends and Home opens; first run never shows again.
6. **Given** one or more steps are not done and no higher banner applies (FR-030), **When** Home
   shows, **Then** the setup banner shows
   with the number of missing steps; tapping it opens S12.
7. **Given** the user finishes the last missing step anywhere, **When** they return to Home,
   **Then** the banner is gone.
8. **Given** a step is revoked later in the phone's settings, **When** the user opens the app,
   **Then** the row is no longer «تم» and the Home banner comes back.

---

### User Story 3 - Choose adhan or silent per prayer (Priority: P1)

On «المواقيت» (S04), each of the five prayers has a bell. Tapping it switches that prayer between
the adhan with sound and a silent notification. Sunrise has no bell. The choice is kept and used
from the next adhan on.

**Why this priority**: Many users want no sound at Fajr or at work; without this they would turn
the adhan off completely.

**Independent Test**: Set Fajr to silent with its bell, move a test prayer time close, and check
that only a silent notification arrives; set it back and the adhan plays.

**Acceptance Scenarios**:

1. **Given** «المواقيت» is open, **When** the user taps Fajr's bell, **Then** the bell shows the
   silent state and Fajr's next adhans become silent notifications.
2. **Given** a prayer is silent, **When** its time comes, **Then** a notification without sound
   shows, with no adhan screen.
3. **Given** the user taps the bell again, **When** the next time comes, **Then** the adhan plays.
4. **Given** notifications are off for the app, **When** «المواقيت» shows, **Then** the bells show
   the off state (as in S31) and the notifications-off banner shows.

---

### User Story 4 - Choose the adhan voice (Priority: P2)

From S22's «غيّر» or Settings «صوت الأذان», the voice screen (S24) lists, under «الظهر والعصر
والمغرب والعشاء», «الأذان ١» (٣:٣٠ دقيقة), «الأذان ٢» (٣:٠٠ دقايق), «الأذان ٣» (٤:٢٠ دقيقة) and
«تنبيه بسيط» («صوت الإشعارات العادي في موبايلك»), each with a play button; under «الفجر», «أذان
الفجر» («٣:١٢ دقيقة · فيه «الصلاة خير من النوم»») with a play button; under «الصوت», the switches
«علو الصوت يزيد بالتدريج» and «احترم الوضع الصامت», with the note «لو الموبايل على الصامت، الأذان
هيوصلك إشعار من غير صوت. اقفل الاختيار ده لو عايز الأذان يشتغل بصوت دايماً.»

**Why this priority**: The default voice works; choosing is a comfort.

**Independent Test**: Open S24, play each voice, choose «الأذان ٣», trigger a test adhan and hear
voice 3.

**Acceptance Scenarios**:

1. **Given** S24 is open, **When** the user taps a voice's row, **Then** it becomes the chosen one
   (filled circle) and is saved at once.
2. **Given** S24, **When** the user taps a play button, **Then** that voice plays; tapping it again
   or another play button stops it; leaving the screen stops it.
3. **Given** «تنبيه بسيط» is chosen, **When** a non-Fajr prayer comes, **Then** the phone's normal
   notification sound plays once with the notification, with no long adhan.
4. **Given** the user changes either switch, **When** the next adhan comes, **Then** it follows the
   new setting.
5. **Given** Settings, **When** it shows, **Then** the «صوت الأذان» row shows the chosen voice name.

---

### User Story 5 - Reminder before the adhan (Priority: P2)

A normal notification comes some minutes before each prayer («إشعار قبل الأذان عشان تلحق
تتوضا.»). By default it is on, 10 minutes before every prayer. From Settings «التنبيه قبل الأذان»
the S28 sheet offers «مقفول», «٥ دقايق», «١٠ دقايق», «١٥ دقيقة», «٢٠ دقيقة», «٣٠ دقيقة», and the
switch «مدة مختلفة لكل صلاة» («مثلاً ٣٠ دقيقة قبل الفجر و١٠ للباقي»), then «تم». Tapping the
notification opens «المواقيت».

**Why this priority**: Useful, but the adhan itself comes first.

**Independent Test**: Choose «٥ دقايق», move a test prayer close, see the reminder 5 minutes
before; tap it and land on «المواقيت».

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** 10 minutes before a prayer comes, **Then** a reminder
   notification shows.
2. **Given** the user chooses «مقفول» and taps «تم», **When** prayer times come, **Then** no
   reminders come.
3. **Given** the user turns on «مدة مختلفة لكل صلاة», taps the Fajr row, picks 30, and leaves the
   others at 10,
   **When** times come, **Then** each reminder follows its own prayer's duration.
4. **Given** a reminder shows, **When** the user taps it, **Then** «المواقيت» opens.
5. **Given** the sheet is closed with «قفل» or by tapping outside, **When** it closes, **Then**
   nothing changes.
6. **Given** a prayer's bell is silent, **When** its reminder time comes, **Then** the reminder
   still comes (the bell controls only the adhan sound).
7. **Given** the reminder setting, **When** the footer of «المواقيت» shows, **Then** it starts with
   the reminder part («تنبيه قبل كل أذان بـ ١٠ دقايق», or the matching text) as in S04.

---

### User Story 6 - The adhan keeps working by itself (Priority: P1)

The user never has to open the app for the adhan to keep coming. The next 7 days of adhans and
reminders are always scheduled; the schedule refreshes when the app opens and once a day in the
background, and is rebuilt after a restart of the phone, a change of the clock or time zone, an
app update, and any change to the city, calculation method, Asr madhab, bells, voice or reminder.

**Why this priority**: An adhan that stops after a week or after a restart is broken
(constitution III).

**Independent Test**: Restart the phone and do not open the app: the next adhan still plays.
Change the time zone: the next adhan follows the new clock. Change the city: the next adhan follows
the new times.

**Acceptance Scenarios**:

1. **Given** the user does not open the app for 10 days, **When** each prayer time comes, **Then**
   the adhan still plays (the daily background refresh kept the 7-day window full).
2. **Given** the phone restarts, **When** the next prayer comes, **Then** the adhan plays without
   opening the app.
3. **Given** the user changes the phone's time zone or clock, **When** the next prayer comes,
   **Then** the adhan follows the times for the new clock.
4. **Given** the user changes the city, method or madhab, **When** the next prayer comes, **Then**
   the adhan uses the new times.
5. **Given** Umm al-Qura and a day in Ramadan, **When** Isha comes, **Then** the adhan is 120
   minutes after Maghrib, as shown on «المواقيت».
6. **Given** the app is updated, **When** the next prayer comes, **Then** the adhan plays.

---

### User Story 7 - Know when something blocks the adhan (Priority: P2)

If the user turns off the app's notifications, «المواقيت» and Home show the S31 banner «الإشعارات مقفولة»
(«الأذان والأذكار مش هيوصلوك لحد ما تفتح إشعارات طه من إعدادات الموبايل.», «افتح الإعدادات») and
the bells show off. If the user takes away exact alarms, the adhan is still scheduled but may be
late by a few minutes, and Home and «المواقيت» show a banner in the same style. The battery screen
(S12), opened from the Home banner or Settings, shows each step with «تم» or its button, and
«جرّب الأذان دلوقتي».

**Why this priority**: Without a visible reason, a missing adhan looks like a broken app.

**Independent Test**: Turn off notifications in phone settings, open «المواقيت», see S31 and tap
«افتح الإعدادات»; turn off exact alarms and see the banner on Home and «المواقيت».

**Acceptance Scenarios**:

1. **Given** notifications are off, **When** «المواقيت» or Home opens, **Then** the S31 banner
   shows instead of any other adhan banner;
   «افتح الإعدادات» opens the app's notification settings; after turning them on and coming back
   the banner is gone.
2. **Given** exact alarms are taken away, **When** Home or «المواقيت» opens, **Then** the
   exact-alarm banner shows, and the adhans are still scheduled (maybe a few minutes late).
3. **Given** exact alarms are allowed again, **When** the app comes to the front, **Then** the
   banner is gone and the schedule is rebuilt on the exact minute.
4. **Given** S12 is open, **When** it shows, **Then** steps «السماح بالمنبهات الدقيقة», «شاشة الأذان
   والموبايل مقفول», «استثناء طه من توفير البطارية» show «تم» or their button, and «التشغيل
   التلقائي» shows on phones that have such a setting.
5. **Given** S12, **When** the user taps «جرّب الأذان دلوقتي», **Then** the adhan flow runs at once
   for the next prayer (screen or notification, and sound), so the user can check that it works.
6. **Given** Settings, **When** setup is not complete, **Then** the banner «الأذان ممكن
   ميشتغلش» («فيه خطوتين ناقصين في إعدادات الموبايل») shows on top and opens S12.

---

### Edge Cases

- Two adhans are close (e.g. a test adhan while a real one plays): the newer one replaces the
  older; never two sounds at once.
- The adhan time comes while the app's own screen is open in front: the adhan screen still shows.
- The phone is off at prayer time: no adhan is played late after it turns on.
- The clock is moved back past a prayer that already fired: that prayer may fire again; moved
  forward past a prayer: that prayer is not played late.
- The adhan uses the phone's alarm volume, like an alarm clock: it is heard even when media
  volume is zero; the screen and notification show at any volume.
- The user swipes the adhan notification away while it plays (Android 14+): the adhan stops.
- Headphones plugged in: the adhan plays like an alarm, in the headphones and out loud.
- While adhans are scheduled, the phone may show an alarm-clock icon in the status bar and the
  next adhan as its "next alarm"; this is what keeps the adhan on the exact minute.
- Exact alarms taken away while adhans are already scheduled: the schedule is rebuilt as inexact
  the next time the app opens or the daily job runs.
- Notifications off but exact alarms on: the sound may still be blocked by the system; the S31
  banner tells the user why.
- A day's prayer that is already in the past when scheduling: it is skipped, never fired late.
- High-latitude places: adhans follow the times shown on «المواقيت» (feature 3 rule).
- A reminder longer than the gap to the previous prayer (e.g. 30 minutes before Maghrib when Asr
  is 25 minutes earlier): the reminder still comes at its time.
- The user changes the city while an adhan is playing: the playing adhan continues; the new
  schedule applies from the next prayer.

## Requirements *(mandatory)*

### Functional Requirements

**Scheduling**

- **FR-001**: The adhan of each of the five prayers MUST be scheduled for the next 7 days, at the
  times shown on «المواقيت» (same location, method, madhab and the Umm al-Qura Ramadan Isha rule),
  to fire at the exact minute.
- **FR-002**: The schedule MUST be refreshed when the app opens and once a day in the background,
  and rebuilt after: phone restart, a change of the clock or time zone, an app update, and any
  change to the city (including the GPS refresh), calculation method, Asr madhab, bells, voice,
  silent-mode option, gradual volume, or reminder.
- **FR-003**: If exact alarms are not allowed, the adhans and reminders MUST still be scheduled as
  inexact (may be a few minutes late), and the exact-alarm banner MUST show (FR-030).
- **FR-004**: Times in the past MUST NOT be scheduled; a prayer missed while the phone was off MUST
  NOT fire late.
- **FR-005**: Scheduling MUST work fully offline and MUST NOT need the app to be open.

**Playing the adhan**

- **FR-006**: At prayer time, if the prayer's bell is on sound and nothing silences it (FR-011),
  the adhan MUST play from inside the app as media (not as a notification sound), with a
  notification while it plays (visible when the app's notifications are allowed).
- **FR-007**: Fajr MUST use the Fajr recording («أذان الفجر»); the other four MUST use the chosen
  voice («الأذان ١» by default).
- **FR-008**: If the user allowed the screen over the lock screen, the prayer's adhan screen (S15)
  MUST show over the lock screen; otherwise a notification with «إيقاف الأذان» MUST show, and
  tapping it MUST open the adhan screen.
- **FR-009**: The adhan screen MUST show: the prayer's time (large), the weekday and Hijri date,
  the mosque picture on the prayer's fixed sky, «حان الآن موعد», «صلاة <name>», the prayer's line
  (FR-010), the place with a pin, «إيقاف الأذان» and «كتم الصوت». It has the same colors in light
  and dark mode.
- **FR-010**: The prayer lines MUST be exactly: الفجر «الصلاة خير من النوم»؛ الظهر ﴿إِنَّ
  ٱلصَّلَوٰةَ كَانَتۡ عَلَى ٱلۡمُؤۡمِنِينَ كِتَٰبٗا مَّوۡقُوتٗا﴾ النساء ١٠٣؛ العصر ﴿حَٰفِظُواْ عَلَى
  ٱلصَّلَوَٰتِ وَٱلصَّلَوٰةِ ٱلۡوُسۡطَىٰ﴾ البقرة ٢٣٨؛ المغرب ﴿فَسُبۡحَٰنَ ٱللَّهِ حِينَ تُمۡسُونَ وَحِينَ
  تُصۡبِحُونَ﴾ الروم ١٧؛ العشاء ﴿وَأَقِمِ ٱلصَّلَوٰةَ طَرَفَيِ ٱلنَّهَارِ وَزُلَفٗا مِّنَ ٱلَّيۡلِ﴾ هود ١١٤.
  The verses are sacred text and MUST be shown exactly, with their marks (constitution II).
- **FR-011**: The adhan MUST arrive as a notification without sound, with no adhan screen, when: the
  prayer's bell is silent; or the phone is on silent, vibrate or «عدم الإزعاج» and «احترم الوضع
  الصامت» is on (default on); or the user is in a phone call.
- **FR-012**: «إيقاف الأذان» MUST stop the sound and close the screen. «كتم الصوت» MUST stop the
  sound and keep the screen until the recording would have ended. When the adhan ends, the screen
  MUST close and the user returns to what they were doing. Pressing the notification's «إيقاف الأذان»
  MUST stop the adhan; swiping the notification away also stops it where the system lets the user
  swipe it (Android 14+; older versions keep it until the adhan ends).
- **FR-013**: While the adhan plays, other apps' audio MUST pause, and MUST resume after it ends or
  is stopped.
- **FR-014**: With «علو الصوت يزيد بالتدريج» on, the adhan MUST start low and reach full volume
  within the first 10–15 seconds; with it off, the adhan starts at full volume.
- **FR-015**: On Fridays, Dhuhr MUST be called «الجمعة» on the adhan screen, the adhan
  notification and the reminder; its time does not change.
- **FR-016**: Only one adhan plays at a time; a new one replaces the one playing.

**Per-prayer bells (S04)**

- **FR-017**: «المواقيت» MUST show a bell next to each of the five prayers (not sunrise). Tapping
  it MUST switch that prayer between sound and silent, saved at once, and rebuild the schedule.
  All five default to sound. When the app's notifications are off, the bells show the off state.

**Voice (S24)**

- **FR-018**: S24 MUST offer «الأذان ١»، «الأذان ٢»، «الأذان ٣»، «تنبيه بسيط» for Dhuhr, Asr,
  Maghrib and Isha (one chosen, default «الأذان ١»), and «أذان الفجر» for Fajr, each with a
  preview button, with the durations and lines shown in the design.
- **FR-019**: Only one preview MUST play at a time; previews stop when the screen closes.
- **FR-020**: «تنبيه بسيط» MUST use the phone's normal notification sound once, with the
  notification and no adhan screen; it does not apply to Fajr.
- **FR-021**: S24 MUST have the switches «علو الصوت يزيد بالتدريج» and «احترم الوضع الصامت» (both
  on by default) and the note under them, as in the design.
- **FR-022**: The four recordings MUST be inside the app; no voice needs the internet.

**Pre-adhan reminder (S28)**

- **FR-023**: A reminder notification MUST come before each prayer by the chosen minutes: off, 5,
  10, 15, 20 or 30; default 10 for all five. With «مدة مختلفة لكل صلاة» on, each prayer has its
  own value: the sheet then shows five rows (الفجر، الظهر، العصر، المغرب، العشاء), each with the
  prayer's name and its duration, and tapping a row opens the duration choices under it. The sheet
  keeps a draft until «تم»; «قفل» or tapping outside discards it.
- **FR-024a**: The adhan notification MUST read: title «حان الآن موعد صلاة <name>», line «<time> ·
  <place>» (e.g. «٢:٣٦ م · القاهرة»), button «إيقاف الأذان». The reminder MUST read: title «<name>
  بعد <minutes>» (e.g. «العصر بعد ١٠ دقايق»), line «اتوضا وجهّز نفسك للصلاة». On Friday the name is
  «الجمعة» («صلاة الجمعة», «الجمعة بعد ١٠ دقايق»). The silent adhan notification uses the same
  text, without the button.
- **FR-024**: Tapping a reminder MUST open «المواقيت». Reminders are normal notifications on their
  own channel, separate from the adhan channel, so the user can turn either off in the phone's
  settings.
- **FR-025**: The footer of «المواقيت» MUST start with the reminder part, as in S04 («تنبيه قبل
  كل أذان بـ ١٠ دقايق · …»), matching the current setting.

**First-run setup (S22) and battery (S12)**

- **FR-026**: First run MUST have three steps with three dots: welcome, location, adhan setup
  (S22). S22 shows after the location step is done (GPS or picked place).
- **FR-027**: S22 MUST list the four steps (notifications, exact alarms, screen over the lock
  screen, battery saving), each with its button and «تم» state, reading the real state each time
  the screen shows; plus the voice card with «اسمع» and «غيّر»; plus «خلصت» and «بعدين، فكّرني من
  الرئيسية», which both end first run and open Home.
- **FR-028**: Setup is complete when all four steps of S22 are granted. While it is not, Home MUST
  show the S01 banner (unless a higher banner applies, FR-030) and Settings the S11 banner, both with the count of missing steps in the
  words of the Clarifications (U2), both opening S12; they hide as soon as setup is complete.
- **FR-029**: S12 MUST show «السماح بالمنبهات الدقيقة»، «شاشة الأذان والموبايل مقفول»، «استثناء طه
  من توفير البطارية»، and «التشغيل التلقائي» (only on phones that have it), with «تم» or «افتح
  الإعدادات», and «جرّب الأذان دلوقتي», which runs the adhan flow at once for the next prayer.

**Banners**

- **FR-030**: Home and «المواقيت» MUST show at most one adhan banner each, in this order: (1)
  notifications off: the S31 banner, on both screens; (2) exact alarms off: a banner in the S31
  style, «المنبهات الدقيقة مقفولة», «الأذان ممكن يتأخر كام دقيقة لحد ما تسمح بيها من إعدادات
  الموبايل.», «افتح الإعدادات» (opens the phone's exact-alarm setting); (3) setup incomplete: the
  S01 banner, on Home only (FR-028).

**Settings**

- **FR-031**: Settings MUST show the rows «صوت الأذان» (value: chosen voice) and «التنبيه قبل
  الأذان» (value: e.g. «١٠ دقايق», «مقفول», or «لكل صلاة») as in S11, opening S24 and S28.

**Privacy and data**

- **FR-032**: All adhan settings MUST be stored on the phone only; this feature adds no network
  use.

### Key Entities

- **Adhan settings**: per-prayer bell (sound or silent) for the five prayers; chosen voice
  (الأذان ١/٢/٣ or تنبيه بسيط); gradual volume (on/off); respect silent mode (on/off); reminder
  minutes (one value, or one per prayer).
- **Scheduled adhan**: a prayer, its day, its exact time, and whether it is sound or silent; 7
  days of them.
- **Scheduled reminder**: a prayer, its day, and its time (prayer time minus the minutes).
- **Setup state**: for each of the four steps, granted or not, read from the phone each time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With setup complete, 100% of adhans in a 7-day test start within 1 minute of the time
  shown on «المواقيت», with the app closed and the phone locked, on the owner's phone and on at
  least one aggressive battery-saving brand (Xiaomi, Oppo, Realme or similar).
- **SC-002**: After a phone restart, without opening the app, the next adhan plays on time.
- **SC-003**: After 10 days without opening the app, adhans still play on time.
- **SC-004**: «إيقاف الأذان» stops the sound within 1 second.
- **SC-005**: Other apps' audio resumes within 2 seconds of the adhan ending or being stopped.
- **SC-006**: On silent/DND with the default setting, and during a call, 0 adhans make sound.
- **SC-007**: A new user finishes S22 (all four steps) in under 2 minutes.
- **SC-008**: Changing the city, method or madhab moves the next scheduled adhan to the new time
  before the user leaves the screen.

## Assumptions

- Feature 3 is merged: day times, Friday naming, the Umm al-Qura Ramadan rule, places, Settings
  rows and the bottom-sheet list exist and are reused.
- The four recordings in `assets/adhan/` are final and owned by the owner; durations as in the
  design (3:30, 3:00, 4:20, Fajr 3:12).
- Default voice «الأذان ١»; «علو الصوت يزيد بالتدريج» and «احترم الوضع الصامت» on by default, as in
  S24.
- «تنبيه بسيط» applies to the four non-Fajr prayers; Fajr always uses «أذان الفجر» unless its bell
  is silent.
- «التشغيل التلقائي» cannot be read from the phone, so it is guidance only on S12 and does not
  count toward setup complete or the banner count.
- The adhan notification while playing has its own channel «الأذان»; the reminder has «التنبيه قبل
  الأذان». Adhkar and hadith-of-the-day channels come with their features.
- Recitation pausing during the adhan (docs/spec.md) is Release 2; in Release 1 there is no
  recitation to pause.
- Settings keeps the S11 group heading «التلاوة والأذان»; its «القارئ» row comes in Release 2.
  Feature 8 finishes the rest of Settings.
- The privacy policy already covers notifications and on-device data; the plan checks it and the
  Play form notes (exact alarms, full-screen) before release.
