# Feature Specification: Adhkar reminders, Settings & About

**Feature Branch**: `007-reminders-settings`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Feature 7: Adhkar notifications + Settings & About, as one feature (the
last Release 1 feature). Follow docs/spec.md and the related screens in docs/design: adhkar reminders
(morning/evening and the short reminders through the day), their settings and the bell on the
Adhkar tab, opening a dhikr from a notification, the full Settings screen, and the About screen with
sources and licenses (KFGQPC font and text, Tanzil, Hisn al-Muslim, GeoNames, adhan recordings and
any other bundled source). Out of scope: anything from Release 2 or 3."

## Decisions before the spec (owner, 2026-12-17)

- **Q1, sources.** About lists only what is bundled in Release 1 (not the S36 list as drawn, which
  still has quranenc, mp3quran and the hadith sources). The count in «مصادر المحتوى ورخصها · N
  مصادر» follows the list. The adhan recordings are credited as «تسجيل خاص بتطبيق طه».
- **Q2, policy and licenses.** «سياسة الخصوصية» and «نص الرخص كاملة» are screens inside the app that
  work offline. A public privacy-policy URL is still needed for Play Console; it stays in the
  pre-release checklist of `docs/spec.md`.
- **Q3, later rows.** Settings hides «القارئ», «مساحة التلاوات» (Release 2) and «إشعار حديث اليوم»
  (Release 3). The group title is «الأذكار» (not «الأذكار وحديث اليوم»). «تكرار الأذكار» and «لا
  تزعجني» both open the adhkar settings (S16).
- **Q4, picking times.** Every choice is a list that slides up from the bottom, like the other
  settings. Morning and evening: «بعد الفجر/العصر بـ» ربع ساعة، نص ساعة، ساعة، ساعة ونص، ساعتين,
  or off. «أوقات معينة»: up to 5 whole hours. «لا تزعجني»: «من» and «لحد» in whole hours, **on by
  default from 11 PM to 6 AM**. It silences **only the short reminders through the day**: the
  morning and evening reminders always come, even inside the quiet hours, because the user chose
  their time. The adhan and the pre-adhan alert are never affected.
- **Q5, which dhikr.** The short reminders go through the enabled types in the list's order, and no
  dhikr repeats before all the others were shown. A reminder's title is the dhikr text and its line
  «حصن المسلم · N». The morning and evening reminders read «أذكار الصباح» / «أذكار المساء» with «٢٣
  ذكر» / «٢١ ذكر».
- **Approved assumptions.** The bell on the Adhkar tab opens S16. Tapping a dhikr reminder opens
  «عامة» on that dhikr; tapping a morning or evening reminder opens its tab. «بلّغ عن خطأ» opens a
  prepared email to taha.app.support@gmail.com. «الصلاة على النبي ﷺ» is off by default.

**Synced (owner, 2026-12-17).** The claude.ai spec doc and `docs/spec.md` («وضع لا تزعجني») now say
the quiet hours silence only the short reminders; the morning and evening reminders always come and
the adhan is unaffected. The S16 board still shows the old footer («… حتى أذكار الصباح …»); the app
uses the line in FR-012 instead. The privacy policy (doc and `docs/privacy-policy.md`, dated 17 Dec
2026) has the «بلّغ عن خطأ» sentence. The 10 additions listed after the spec were approved: S16
footer (FR-012), faded S16 when off and the «أنواع الأذكار» line (FR-014), the notifications-off
banner on S16 and the no-email message (edge cases), same-minute rule (edge cases), library licenses
(FR-023), the policy sentence (FR-025), «كل ساعتين» on even hours (FR-003), the email subject
(FR-024).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Morning and evening reminders (Priority: P1)

The user gets «أذكار الصباح» half an hour after Fajr and «أذكار المساء» half an hour after Asr,
every day, without opening the app and without internet. Tapping the reminder opens the Adhkar tab
on that list.

**Why this priority**: It is the main reason the adhkar section has notifications, and it works with
no setup.

**Independent Test**: Fresh install, finish the first run with notifications allowed, set the clock
near Fajr: the reminder comes at Fajr + 30 min; tapping it opens «الصباح».

**Acceptance Scenarios**:

1. **Given** default settings and Fajr at 5:00, **When** the time reaches 5:30, **Then** a
   notification «أذكار الصباح» with the line «٢٣ ذكر» appears; at Asr + 30 min «أذكار المساء» with
   «٢١ ذكر» appears.
2. **Given** the morning reminder is shown, **When** the user taps it, **Then** the app opens on the
   Adhkar tab with «الصباح» selected; the evening reminder opens «المساء», at any hour.
3. **Given** the user sets the morning reminder to «بعد الفجر بربع ساعة», **When** Fajr is 5:00,
   **Then** the reminder comes at 5:15 even though «لا تزعجني» runs until 6:00.
4. **Given** the user turns the evening reminder off, **Then** no evening reminder comes and the
   morning one is unchanged.
5. **Given** the user changes the city or the calculation method, **Then** the next reminders follow
   the new Fajr and Asr times.

---

### User Story 2 - Short reminders through the day (Priority: P1)

The user gets a short dhikr from Hisn al-Muslim three times a day (10:00, 15:00, 20:00 by default).
Each one shows the dhikr itself; tapping it opens «عامة» on that dhikr with its counter.

**Why this priority**: It is the other half of the notifications in the spec, and it is on by
default.

**Independent Test**: Default settings: at 10:00 a notification shows the first dhikr of the enabled
types with «حصن المسلم · N»; tapping it opens «عامة» scrolled to that dhikr.

**Acceptance Scenarios**:

1. **Given** default settings, **When** 10:00, 15:00 and 20:00 come, **Then** three reminders come,
   each a different dhikr, in the list's order, never from «الصلاة على النبي ﷺ» (off by default).
2. **Given** a reminder showing dhikr N, **When** the user taps it, **Then** the app opens «عامة» on
   the card of that dhikr, briefly highlighted, and counting works there as usual.
3. **Given** all enabled adhkar were shown once, **Then** the next reminder starts again from the
   first enabled one.
4. **Given** «كل ساعة» and «لا تزعجني» from 11 PM to 6 AM, **Then** reminders come every whole hour
   from 6:00 to 22:00 and none from 23:00 to 5:00.
5. **Given** «لا تزعجني» is turned off, **Then** the short reminders also come in those hours.
6. **Given** the user turns off «تذكير بالأذكار», **Then** no adhkar notification of any kind comes
   (short, morning or evening), and the adhan is unchanged.

---

### User Story 3 - Adhkar settings (S16) and the bell (Priority: P1)

The user opens the adhkar settings from the bell on the Adhkar tab (or from Settings) and chooses
how often reminders come, which types, the morning and evening times and the quiet hours.

**Why this priority**: Without it the user cannot change or stop the reminders.

**Independent Test**: Bell → S16 with the defaults of the design; change each control, leave, come
back: every choice is kept and the next reminders follow it.

**Acceptance Scenarios**:

1. **Given** the Adhkar tab (S09 or S38), **When** the user taps the bell next to «السبحة», **Then**
   S16 «إعدادات الأذكار» opens; back returns to the tab.
2. **Given** a fresh install, **Then** S16 shows: «تذكير بالأذكار» on; «التكرار» on «٣ مرات في
   اليوم»; «أذكار عامة», «تسبيح وتحميد», «استغفار» on and «الصلاة على النبي ﷺ» off; «أذكار الصباح»
   «بعد الفجر بنص ساعة»; «أذكار المساء» «بعد العصر بنص ساعة»; «لا تزعجني» on, «من ١١:٠٠ م» «لحد
   ٦:٠٠ ص»; and the footer line of FR-012.
3. **Given** the user taps «أوقات معينة», **Then** a list of whole hours opens, the current times are
   checked (at first 10:00, 15:00, 20:00), and the user can check up to 5 and must keep at least 1.
4. **Given** the user taps «أذكار الصباح», **Then** a list opens with «بعد الفجر بربع ساعة», «بنص
   ساعة», «بساعة», «بساعة ونص», «بساعتين» and «مقفولة»; the row shows the choice.
5. **Given** the user turns off every type, **Then** the short reminders stop and the row under
   «أنواع الأذكار» says that at least one type is needed for them; the morning and evening reminders
   are unchanged.
6. **Given** «تذكير بالأذكار» is off, **Then** every other control on S16 is shown faded and does
   nothing until it is turned on again; the user's choices are kept.

---

### User Story 4 - The full Settings screen (Priority: P2)

Settings (S11) shows all its Release 1 groups: «المظهر», «التلاوة والأذان», «المواقيت», «الأذكار»
and «طه», with the current value on each row.

**Why this priority**: Most rows already exist (features 1–4); this story adds the last two groups.

**Independent Test**: Open Settings: the five groups in the design's order, no «القارئ», «مساحة
التلاوات» or «إشعار حديث اليوم»; each new row opens its screen and shows its value.

**Acceptance Scenarios**:

1. **Given** default settings, **Then** «الأذكار» shows «تكرار الأذكار» «٣ مرات في اليوم» and «لا
   تزعجني» «١١ م - ٦ ص», both opening S16.
2. **Given** «كل ساعتين» is chosen, **Then** «تكرار الأذكار» shows «كل ساعتين»; with «أوقات معينة»
   and 4 hours it shows «٤ أوقات»; with «تذكير بالأذكار» off it shows «مقفول».
3. **Given** «لا تزعجني» is off, **Then** its row shows «مقفول».
4. **Given** the «طه» group, **Then** «عن التطبيق والمصادر» shows «الإصدار ١٫٠» and opens S29.

---

### User Story 5 - About, sources and licenses (Priority: P2)

The user opens «عن التطبيق» and sees the app name, version, the privacy policy, the full license
texts, «بلّغ عن خطأ», and a closed «المصادر» card that opens in place to list every bundled source
with its license.

**Why this priority**: Required for publishing (attribution in Tanzil's and GeoNames' licenses, the
author's condition of Hisn al-Muslim, the KFGQPC terms), and the privacy policy must be reachable.

**Independent Test**: Airplane mode, open About: the policy and license screens open and read in
full; «المصادر» opens to 8 entries; «بلّغ عن خطأ» opens an email app with the address, version and
phone model.

**Acceptance Scenarios**:

1. **Given** S29, **Then** it shows the icon, «طه - قرآن وأذان», «الإصدار ١٫٠ · مجاني», the rows
   «سياسة الخصوصية», «نص الرخص كاملة», «بلّغ عن خطأ أو تواصل معانا» with «غلطة في نص أو ميعاد صلاة،
   أو أي اقتراح», and the closed card «المصادر» «مصادر المحتوى ورخصها · ٨ مصادر».
2. **Given** the user taps «المصادر», **Then** it opens in place (S36) with the entries of FR-021,
   each with its use, its name and its license line; tapping again closes it.
3. **Given** airplane mode, **When** the user opens «سياسة الخصوصية», **Then** the full policy text
   shows inside the app.
4. **Given** «نص الرخص كاملة», **Then** a screen shows the full text of every license and notice of
   the bundled sources and libraries.
5. **Given** an email app, **When** the user taps «بلّغ عن خطأ», **Then** it opens a new email to
   taha.app.support@gmail.com with a subject and a body holding the app version and the phone model
   and Android version; nothing is sent without the user.

### Edge Cases

- **Notifications blocked** (permission refused or turned off in the phone's settings): no reminders
  come. The existing S31 banner on the prayer screen already tells the user; S16 shows the same
  banner at its top with the button that opens the phone's notification settings.
- **Phone restarted, clock or time zone changed, app updated**: the reminders are planned again, as
  the adhan is (feature 4), with no need to open the app.
- **Many days without opening the app**: reminders keep coming; the plan is renewed in the
  background like the adhan's.
- **Evening reminder after Maghrib**: with «بعد العصر بساعتين» it can come after Maghrib; that is
  allowed and it still opens «المساء».
- **A short reminder in the same minute as a morning or evening reminder**: only the morning or
  evening one shows.
- **A short reminder at the moment of an adhan**: both come; the adhan is never delayed or silenced.
- **Quiet hours that do not cross midnight** (e.g. 1 PM to 3 PM) work the same way; «من» equal to
  «لحد» is not allowed (the list hides that hour).
- **A reminder left in the tray after its period** (the morning one tapped at night): it still opens
  «الصباح».
- **The dhikr of a reminder**: always shown exactly as in the reminder list (`azkar_notifications.json`);
  the counter in «عامة» is the Hisn count, as in feature 6.
- **No email app**: a short message «مفيش تطبيق إيميل على الموبايل، ابعتلنا على
  taha.app.support@gmail.com», with the address selectable.
- **Large system font**: S16, S11, S29, the policy and license screens ignore it, as the rest of the
  app (v1).

## Requirements *(mandatory)*

### Functional Requirements

**Reminders**

- **FR-001**: The app MUST show a reminder «أذكار الصباح» with the line «٢٣ ذكر» at Fajr plus the
  chosen delay, and «أذكار المساء» with «٢١ ذكر» at Asr plus the chosen delay, every day, from the
  saved location and prayer settings. Delays: 15 min, 30 min (default), 1 h, 1.5 h, 2 h, or off,
  each one separately.
- **FR-002**: The morning and evening reminders MUST come even inside the quiet hours.
- **FR-003**: The app MUST show short reminders by the chosen frequency: «كل ساعة» (every whole
  hour), «كل ساعتين» (every even whole hour: 0:00, 2:00 … 22:00), «٣ مرات في اليوم» (10:00, 15:00,
  20:00; default), or «أوقات معينة» (1 to 5 whole hours the user picks; first offered as 10:00,
  15:00, 20:00).
- **FR-004**: A short reminder MUST NOT be shown when its time is inside the quiet hours. The quiet
  hours start at «من» and end at «لحد» (a reminder exactly at «لحد» is shown); default on, 23:00 to
  6:00.
- **FR-005**: Each short reminder MUST show the next dhikr from the 31-item reminder list, in the
  list's order, skipping types that are off; after the last enabled dhikr it starts again from the
  first. Turning a type on or off keeps the position. Types and defaults: «أذكار عامة» (13), «تسبيح
  وتحميد» (8), «استغفار» (7) on; «الصلاة على النبي ﷺ» (3) off.
- **FR-006**: A short reminder's title MUST be the dhikr text exactly as in the reminder list, and
  its line «حصن المسلم · N» (N in Arabic-Indic digits).
- **FR-007**: The master switch «تذكير بالأذكار» (default on) MUST turn every adhkar reminder (short,
  morning, evening) on or off together.
- **FR-008**: Tapping a short reminder MUST open the Adhkar tab on «عامة», scrolled to that dhikr with
  the same brief highlight as opening a favorite (feature 6). Tapping a morning or evening reminder
  MUST open the Adhkar tab on «الصباح» or «المساء». This works when the app was closed, in the
  background or open.
- **FR-009**: Reminders MUST be planned on the phone, come with no internet, and survive a restart,
  a clock or time-zone change, an app update and days without opening the app, as the adhan does.
  Any change in S16, the location or the prayer settings MUST re-plan them.
- **FR-010**: Adhkar reminders MUST use their own notification category, named «تذكير بالأذكار», with
  the phone's normal notification sound (never an adhan sound), separate from the adhan's, so the
  user can manage them apart in the phone's settings. They MUST NOT change, delay or silence the
  adhan or the pre-adhan alert.

**Adhkar settings (S16) and the bell**

- **FR-011**: The Adhkar tab (S09, S38) MUST show the bell next to «السبحة», as in the design; it
  opens S16. (Feature 6 hid it.)
- **FR-012**: S16 MUST follow the design: «تذكير بالأذكار»; «التكرار» chips «كل ساعة», «كل ساعتين»,
  «٣ مرات في اليوم», «أوقات معينة»; «أنواع الأذكار» four switches; «أذكار الصباح والمساء» two rows
  with their value; «لا تزعجني» with its switch «مفيش إشعارات أذكار بالليل», «من» and «لحد». The
  footer line becomes «الأذان وأذكار الصباح والمساء مش بيتأثروا بوضع لا تزعجني. اللي بيقف هو
  التذكير بالأذكار طول اليوم بس.».
- **FR-013**: The choices of FR-001, FR-003 and FR-004 MUST be lists that slide up from the bottom
  with a circle on the current choice (the app's list sheet). «أوقات معينة» allows up to 5 checked
  hours and at least 1. «من» and «لحد» list the 24 whole hours, written «١١:٠٠ م», «٦:٠٠ ص».
- **FR-014**: With «تذكير بالأذكار» off, the rest of S16 MUST be faded and inactive, keeping its
  values. With every type off, the short reminders stop and a line under the types says «اختار نوع
  واحد على الأقل عشان يوصلك تذكير».
- **FR-015**: Every S16 choice MUST be saved on the phone and kept after closing the app.

**Settings (S11)**

- **FR-016**: Settings MUST show, in the design's order: «المظهر»; «التلاوة والأذان» («صوت الأذان»,
  «التنبيه قبل الأذان»); «المواقيت» («طريقة الحساب», «مذهب العصر», «الموقع»); «الأذكار» («تكرار
  الأذكار», «لا تزعجني»); «طه» («عن التطبيق والمصادر»). The «الأذان ممكن ميشتغلش» banner stays as
  in feature 4.
- **FR-017**: «القارئ», «مساحة التلاوات» and «إشعار حديث اليوم» MUST NOT appear in Release 1.
- **FR-018**: «تكرار الأذكار» MUST show «كل ساعة», «كل ساعتين», «٣ مرات في اليوم», «N أوقات» (or «وقت
  واحد», «وقتين») or «مقفول»; «لا تزعجني» MUST show «١١ م - ٦ ص» style or «مقفول». Both open S16.
- **FR-019**: «عن التطبيق والمصادر» MUST show «الإصدار ١٫٠» (the installed version, Arabic-Indic
  digits) and open S29.

**About (S29, S36)**

- **FR-020**: S29 MUST show the app icon, «طه - قرآن وأذان», «الإصدار ١٫٠ · مجاني», then the rows
  «سياسة الخصوصية», «نص الرخص كاملة», «بلّغ عن خطأ أو تواصل معانا» (line «غلطة في نص أو ميعاد صلاة،
  أو أي اقتراح»), then the closed card «المصادر» «مصادر المحتوى ورخصها · N مصادر».
- **FR-021**: The «المصادر» card MUST open and close in place, listing the Release 1 sources only,
  each with its use, name and license line, in this order:
  1. نص المصحف — مجمع الملك فهد لطباعة المصحف الشريف (Hafs 3.0) — بشروط المجمع
  2. خط المصحف — مجمع الملك فهد لطباعة المصحف الشريف — بإذن رخصة المجمع
  3. حدود الأجزاء والأحزاب — Tanzil — رخصة CC BY 3.0
  4. الأذكار: نص حصن المسلم للقحطاني وتخريجه — Islamic-Pro-azkar-API و HisnElMuslim — رخصة MIT
  5. المدن والمحافظات — GeoNames — رخصة CC BY 4.0
  6. حساب مواقيت الصلاة والقبلة — adhan — مكتبة مفتوحة المصدر، رخصة MIT
  7. خطوط الواجهة والأذكار — IBM Plex Sans Arabic و Amiri — رخصة SIL OFL 1.1
  8. أصوات الأذان — تسجيل خاص بتطبيق طه

  N in FR-020 MUST equal the number of entries (8 now).
- **FR-022**: «سياسة الخصوصية» MUST open an in-app screen with the full text of the privacy policy
  (`docs/privacy-policy.md`, as written), offline.
- **FR-023**: «نص الرخص كاملة» MUST open an in-app screen with the full text of each license and
  notice in `licenses/` and of the open-source libraries bundled in the app, offline.
- **FR-024**: «بلّغ عن خطأ» MUST open the user's email app with a new message to
  taha.app.support@gmail.com, a subject «طه - بلاغ أو اقتراح», and a body ending with the app
  version, the phone model and the Android version; with no email app, the message of the edge
  cases.
- **FR-025**: The privacy policy MUST stay true: no new data leaves the phone (reminders and their
  settings are on the phone; the policy already covers «تذكير الأذكار»). The report email is sent by
  the user from their own email app; the policy says the ready email carries the app version and
  the phone model, is sent only by the user, and the address is used only to reply.

**General**

- **FR-026**: Every new screen and control MUST be Arabic, right-to-left, match its light and dark
  design, have Arabic TalkBack labels, and ignore the system font size, like the rest of the app.
- **FR-027**: Nothing from Release 2 or 3 or phase 2 is built: no reciter, storage, hadith-of-the-day
  notification, share, accounts or content updates.

### Key Entities

- **Adhkar reminder settings**: master on/off; frequency (every hour, every 2 hours, 3 times, chosen
  hours 1–5); four type switches; morning delay and evening delay (or off); quiet hours on/off,
  start hour, end hour. Kept on the phone.
- **Reminder position**: the index of the last dhikr shown in the 31-item list, so the rotation goes
  on across days and type changes.
- **Planned reminder**: a time, a kind (morning, evening, short) and, for a short one, the dhikr
  number; rebuilt by every re-plan.
- **Source entry**: use, name, license line, and the license text it points to.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With default settings and notifications allowed, a test phone left 3 days without
  opening the app gets every morning, evening and short reminder of those days, each within 5
  minutes of its time, with airplane mode on.
- **SC-002**: Over 31 enabled-type reminders no dhikr repeats; with the default types the 28 enabled
  adhkar each come once before the first comes again.
- **SC-003**: No short reminder comes inside the quiet hours, and no morning or evening reminder is
  dropped because of them (tested with Fajr at 5:00 and the morning delay at 15 min).
- **SC-004**: Tapping any reminder lands on the right tab, and for a short reminder on its dhikr,
  in under 2 seconds from a closed app on a mid-range phone.
- **SC-005**: Every S16 change shows in the next planned reminders right after leaving S16.
- **SC-006**: About lists 8 sources, each with its license; the policy and license screens open with
  no network.
- **SC-007**: The adhan and the pre-adhan alert keep working exactly as before (feature 4 tests
  pass) with every reminder setting.

## Assumptions

- Notification permission, exact alarms and the battery exception are asked in the first run (S22,
  feature 4); this feature asks for nothing new.
- The reminder list is `data/azkar_notifications.json` as it is (31 items, the 4 types with counts
  13/8/7/3); its two known typos (items 16 and 28) stay until phase 2, as decided.
- «٢٣ ذكر» and «٢١ ذكر» are the fixed counts of the morning and evening lists (feature 6).
- The version shown is the app's installed version («١٫٠» in Release 1).
- The «المظهر» control, the adhan rows and the prayer rows of Settings already work (features 1–4)
  and do not change.
- The S36 sources as drawn are replaced by FR-021; the design's look (use, bold name, license line)
  is kept.
- Hours in lists and values use the app's Arabic time style («١١:٠٠ م», «٦ ص»).
