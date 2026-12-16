# Feature Specification: Adhkar, Hisn al-Muslim & sebha

**Feature Branch**: `006-adhkar`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Feature 6: Adhkar, Hisn al-Muslim & sebha (Release 1). Branch 006 from
the updated main. Follow docs/spec.md and the Adhkar screens in docs/design. Out of scope: adhkar
notifications (feature 7), share as image (Release 2), search (phase 2). Answers: Q1: A (write
data/hisn-groups.json from the design's group names and counts, plus a review report; stop for my
review before any screen is built on it). Q2: A (hide the bell and «مشاركة» until their features).
Q3: A (longer vibration at 33, counter back to 0 for a new round, today's total keeps growing). Q4: A
(today's total resets at Fajr, like the other adhkar counters). All your assumptions are approved."

## Decisions before the spec (owner, 2026-12-17)

- The 132 chapters are placed in the 16 groups of the design (S34) by a hand-written group file built
  from the design's group names, with a review report (after the review, counts follow the placement). The owner reviews it before
  any screen is built on it.
- The bell on S09/S38 (adhkar settings, feature 7) and «مشاركة» on every dhikr card (share as image,
  Release 2) are hidden until their features.
- Free sebha (S10): at 33 a longer vibration, the counter goes back to 0 for a new round, and today's
  total keeps growing.
- The sebha's «المجموع النهارده» resets at Fajr, like the other adhkar counters.
- Approved assumptions: the «عامة» tab (the 31 notification adhkar) is a normal tab in this feature;
  Home gets its «السبحة» and «أذكار الصباح/المساء» shortcuts; «نسخ» and the favorite heart work;
  «تقبّل الله» (S25) is in. The sebha has only the four adhkar of the design (no user-added dhikr).
  Counters survive closing the app until their reset. The Adhkar tab opens on «الصباح» from Fajr to
  Asr and on «المساء» from Asr to Fajr. Counts in Arabic words: «ذكر واحد», «ذكران», «٣ أذكار» …
  «١٠ أذكار», «١١ ذكر».

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Morning and evening adhkar with a counter (Priority: P1)

The user opens the «الأذكار» tab in the morning, finds «الصباح» selected, and reads the morning
adhkar of Hisn al-Muslim in the book's order. Tapping the text or the counter of a dhikr counts one
repetition with a light vibration; when a dhikr reaches its count its card shows «تم». The progress
line shows how many are done («١ من ٢٣»). When all morning adhkar are done, «تقبّل الله» (S25) shows.

**Why this priority**: the daily morning and evening adhkar are the main use of the section.

**Independent Test**: at 08:00 open the tab: «الصباح» is selected with 23 adhkar; count all of them:
«تقبّل الله» shows; at 17:00 (after Asr) the tab opens on «المساء» with 21 adhkar.

**Acceptance Scenarios**:

1. **Given** the time is between Fajr and Asr, **When** the user opens «الأذكار», **Then** «الصباح» is
   selected and shows 23 adhkar from chapter 27 in the book's order, without dhikr 97.
2. **Given** the time is between Asr and the next Fajr, **When** the user opens «الأذكار», **Then**
   «المساء» is selected and shows 21 adhkar, without 93, 94 and 95.
3. **Given** a dhikr with count 3, **When** the user taps its text or counter 3 times, **Then** the
   counter goes «١ / ٣», «٢ / ٣», «٣ / ٣», then the card shows «تم» and further taps do nothing.
4. **Given** a dhikr was counted by mistake, **When** the user taps its reset button, **Then** its
   counter goes back to 0 with a light vibration and the progress line drops by one if it was done.
5. **Given** all morning adhkar are done, **When** the last one completes, **Then** «تقبّل الله»
   replaces the list with «افتح السبحة» (opens the sebha) and «راجع أذكار الصباح» (shows the list
   again, all done).
6. **Given** the user counted some adhkar and closed the app, **When** they reopen it before Fajr,
   **Then** the counters are as they left them; after Fajr they are back to 0.

---

### User Story 2 - After-prayer and sleep adhkar, and «عامة» (Priority: P1)

After a prayer the user opens «بعد الصلاة» and counts the after-prayer adhkar (chapter 25). The two
adhkar for specific prayers carry a label («بعد الفجر والمغرب», «بعد الفجر»); after another prayer
they are faded with «مش محسوب دلوقتي» and do not count in the progress. «النوم» has the sleep adhkar
(chapter 28); «عامة» has the 31 short adhkar used by the reminders.

**Why this priority**: after-prayer adhkar are said five times a day; the tabs share US1's card.

**Independent Test**: after Dhuhr, «بعد الصلاة» shows 8 cards, 72 and 73 faded, progress «٠ من ٦»;
after Fajr the progress is «٠ من ٨»; after Maghrib «٠ من ٧».

**Acceptance Scenarios**:

1. **Given** the last prayer time that passed is Dhuhr, **When** the user opens «بعد الصلاة»,
   **Then** 8 adhkar show in the book's order (66 to 73), 72 labelled «بعد الفجر والمغرب» and 73
   «بعد الفجر» are faded with «مش محسوب دلوقتي», and the progress reads «٠ من ٦».
2. **Given** a new prayer time arrives, **When** the user looks at «بعد الصلاة», **Then** its
   counters are back to 0 and the faded state follows the new prayer.
3. **Given** dhikr 69 (33 × 3 then once), **When** the user taps «عدّ في السبحة» on its card,
   **Then** the sebha opens in order mode (S37) set to the steps of FR-003 (book spelling): «سُبْحَانَ اللَّهِ» 33, «الْحَمْدُ لِلَّهِ» 33,
   «اللَّهُ أَكْبَرُ» 33, «لاَ إِلَهَ إِلاَّ اللَّهُ…» 1; when the sequence ends, the card shows «تم».
4. **Given** the «النوم» tab, **When** the user opens it, **Then** it shows the 13 adhkar of chapter
   28, and dhikr 106 has «عدّ في السبحة» with 33, 33, 34.
5. **Given** the «عامة» tab, **When** the user opens it, **Then** it shows the 31 adhkar of the
   reminder list in the file's order, each with «حصن المسلم · N» and the count of that dhikr in the
   book; its counters reset at Fajr.
6. **Given** adhkar 66, 67, 114, 138 and 243, whose repetition is written in the text, **When**
   shown, **Then** they have a counter of one.

---

### User Story 3 - Sebha (Priority: P1)

The user opens «السبحة» (from the Adhkar tab or Home), picks one of four adhkar, and taps anywhere on
the big circle to count with a light vibration. At 33 the vibration is longer and the counter starts
a new round from 0; «المجموع النهارده» keeps adding. «تصفير» puts the current counter back to 0.

**Why this priority**: the sebha is a Home shortcut and is used every day.

**Independent Test**: tap 40 times: the circle shows ٧ من ٣٣ (after one longer vibration at 33) and
«المجموع النهارده ٤٠»; change the dhikr, tap 5 times: total ٤٥.

**Acceptance Scenarios**:

1. **Given** the sebha with «سُبْحَانَ اللَّهِ» selected, **When** the user taps the circle, **Then**
   the number goes up by one with a light vibration and «من ٣٣» stays under it.
2. **Given** the counter is at 32, **When** the user taps, **Then** it reaches 33 with a longer
   vibration and the next tap shows 1 (a new round).
3. **Given** the user taps «تصفير», **Then** the current counter is 0 and today's total does not
   change.
4. **Given** the user switches between the four adhkar, **Then** each keeps its own counter and
   today's total is the sum of all taps since Fajr.
5. **Given** Fajr arrives, **Then** today's total and the counters go back to 0.

---

### User Story 4 - Hisn al-Muslim index and chapters (Priority: P2)

From the «حصن المسلم» card the user opens the full book (S34): favorites first, the most used
chapters as chips, then the 16 groups. A group opens in place to show its chapters with their numbers
and dhikr counts. A chapter (S35) shows its adhkar, each with its number, its count («مرة واحدة» or
a counter), its text, and «الفضل والتخريج». A card at the end opens the next chapter.

**Why this priority**: the full book covers every situation, but the daily use is in US1 to US3.

**Independent Test**: open «الأولاد والمرض»: 7 chapters 47 to 53; open 49: two adhkar, 148 with
«٠ / ٧»; the last card reads «الباب الجاي · ٥٠ · فضل عيادة المريض».

**Acceptance Scenarios**:

1. **Given** S34, **When** it opens, **Then** the header reads «١٣٢ باب · ٢٦٧ ذكر», the chips are
   «الصباح والمساء» (27), «النوم» (28), «بعد الصلاة» (25), «الاستخارة» (26), «الكرب» (35) and
   «السفر» (96), and the 16 groups show their chapter counts («١١ باب»…), all closed.
2. **Given** a group, **When** the user taps it, **Then** it opens in place listing each chapter with
   its number, name and dhikr count («ذكر واحد», «ذكران», «٣ أذكار»); tapping again closes it.
3. **Given** a chapter, **When** it opens, **Then** the header shows its name and «حصن المسلم · باب N
   · <count>», and each dhikr shows exactly the book's text with its reference under «الفضل
   والتخريج».
4. **Given** a dhikr with count greater than 1, **When** the user taps its counter, **Then** it counts
   up to the count and then shows «تم»; a dhikr with count 1 shows «مرة واحدة» and no counter.
5. **Given** the last chapter (132), **When** it opens, **Then** there is no «الباب الجاي» card.

---

### User Story 5 - Favorites and copy (Priority: P2)

The user marks a dhikr with the heart on its card (in any tab or chapter). It appears in «المفضلة» at
the top of S34: the first 3, and «كل المفضلة · N أذكار» opens the rest in place. A favorite opens its
chapter at that dhikr. «نسخ» copies the dhikr.

**Why this priority**: helps users return to the adhkar they use; it depends on the cards of US1 and US4.

**Independent Test**: favorite dhikr 148 from chapter 49: S34 shows «المفضلة» with it; unfavorite it:
the section disappears.

**Acceptance Scenarios**:

1. **Given** no favorites, **When** S34 opens, **Then** there is no «المفضلة» section.
2. **Given** the user taps the heart on a card, **Then** the heart fills and the dhikr is in
   «المفضلة», newest first; tapping again removes it everywhere it shows.
3. **Given** more than 3 favorites, **When** the user taps «كل المفضلة · N أذكار», **Then** the rest
   show in place.
4. **Given** a favorite row, **When** tapped, **Then** its chapter opens scrolled to that dhikr, which
   is highlighted for a moment.
5. **Given** the user taps «نسخ», **Then** the dhikr's text and «حصن المسلم · N» are copied, with a
   short confirmation.
6. **Given** the user closes the app, **Then** favorites are kept.

---

### User Story 6 - Home shortcuts (Priority: P3)

Home shows the «السبحة» shortcut and «أذكار الصباح» (Fajr to Asr) or «أذكار المساء» (Asr to Fajr)
next to «القبلة».

**Why this priority**: a shortcut to screens built in US1 and US3.

**Independent Test**: at 10:00 Home shows «أذكار الصباح», which opens the «الصباح» tab; «السبحة» opens
the sebha.

**Acceptance Scenarios**:

1. **Given** the time is between Fajr and Asr, **Then** the shortcut reads «أذكار الصباح» and opens
   the Adhkar tab on «الصباح»; between Asr and Fajr it reads «أذكار المساء».
2. **Given** the user taps «السبحة», **Then** the sebha opens (S10).

---

### Edge Cases

- Fajr passes while a tab is open: its counters go back to 0 on screen without reopening.
- The phone's clock, time zone or city changes: the Fajr and prayer times used for resets and for the
  default tab follow the new times; counters from before a reset that already passed are cleared.
- The app was closed for days: the first open shows every counter at 0.
- Between midnight and Fajr, «الصباح»/«المساء» and today's total still belong to the day that started
  at the previous Fajr.
- After Isha and until Fajr, «بعد الصلاة» follows Isha (72 and 73 faded).
- The «تقبّل الله» screen was seen, then the user resets one morning dhikr in «راجع أذكار الصباح»:
  the list stays shown; completing it again shows «تقبّل الله» again.
- A dhikr appears in a tab and in its chapter (e.g. 91 in «الصباح» and chapter 27): each place keeps
  its own counter; the favorite is the same everywhere.
- Fast taps on the sebha circle: every tap counts; no tap is lost or counted twice.
- In order mode (S37), «ابدأ من الأول» puts all four steps back to 0; leaving the screen keeps the
  progress until Fajr.
- Long adhkar (e.g. 75, Ayat al-Kursi) wrap fully; nothing is cut or truncated in tabs or chapters.

## Requirements *(mandatory)*

### Functional Requirements

**Data**

- **FR-001**: Adhkar text, counts and references MUST come from `data/hisn_almuslim.json` (132
  chapters, 267 adhkar) and the «عامة» list from `data/azkar_notifications.json` (31 items), shown
  exactly as stored, with their diacritics, brackets and notes such as «(ثلاثاً)»; nothing is
  rewritten, trimmed or normalized.
- **FR-002**: A hand-written group file MUST place every one of the 132 chapters in exactly one of the
  16 groups of S34, with the design's group names, each chapter placed by its subject; a group's
  chapter count follows the placement, not the design (11, 4, 13, 5, 9, 7, 7, 7, 7, 9, 9, 11, 11, 7, 10,
  5, from the owner's review of 2A), and the six «الأكثر استخداماً» chips; a generated review report lists every
  group with its chapters and every sebha phrase of FR-003. No screen uses the groups or the phrases
  before the owner approves the report.
- **FR-003**: Every sebha phrase (the four free-sebha adhkar and the steps of 69 and 106) MUST be
  taken from a hand-written phrase file, each phrase an exact substring of the dhikr it cites (69 or
  106), copied as the book writes it, not as the design spells it; the build fails otherwise. The two
  multi-step adhkar are sequences: 69 = «سُبْحَانَ اللَّهِ» 33, «الْحَمْدُ لِلَّهِ» 33, «اللَّهُ
  أَكْبَرُ» 33, «لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ
  وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ» 1; 106 = «سُبْحَانَ اللَّهِ» 33, «الْحَمْدُ لِلَّهِ» 33, «اللَّهُ
  أَكْبَرُ» 34. A phrase starts at a word: the leading «وَ» is left out («الْحَمْدُ لِلَّهِ», not
  «الْحَمْدُ لِلَّهِ»); step 4 of 69 is the full sentence.

**Adhkar tab (S09, S38, S25)**

- **FR-004**: The tab MUST show the «حصن المسلم» card («أذكار كل المواقف · ١٣٢ باب», opens S34), the
  tabs «الصباح», «المساء», «بعد الصلاة», «النوم», «عامة», the progress line («N من M»), the
  «السبحة» button and the hint «اضغط على الذكر عشان تعدّ». The bell is hidden (feature 7).
- **FR-005**: «الصباح» MUST list chapter 27 without 97 (23 adhkar); «المساء» chapter 27 without 93,
  94 and 95 (21); «بعد الصلاة» chapter 25 (8); «النوم» chapter 28 (13); «عامة» the 31 reminder
  adhkar in the file's order; all in the book's order.
- **FR-006**: On open the tab MUST select «الصباح» from Fajr to Asr and «المساء» from Asr to the next
  Fajr; the user may switch tabs freely.
- **FR-007**: Each card MUST show the text, «حصن المسلم · N», the counter «done / count» (or «تم»
  when complete), «المفضلة», «نسخ» and a reset button; «مشاركة» is hidden (Release 2). Tapping the
  text or the counter counts one with a light vibration; counting stops at the count.
- **FR-008**: Adhkar 69 and 106 MUST show «٣٣ × ٣ وبعدها مرة» / «٣٣ و٣٣ و٣٤» and a «عدّ في السبحة»
  button in place of the counter; it opens the sebha in order mode for that dhikr, and the card shows
  «تم» when the sequence ends; a finished sequence counts as done in the tab's progress.
- **FR-009**: In «بعد الصلاة», 72 MUST carry «بعد الفجر والمغرب» and 73 «بعد الفجر»; when the last
  prayer time that passed is another prayer they are faded with «مش محسوب دلوقتي», still countable,
  and left out of the progress.
- **FR-010**: Counters of «الصباح», «المساء», «النوم» and «عامة» MUST reset at each day's Fajr time;
  counters of «بعد الصلاة» at every prayer time. Counters MUST survive closing the app until their
  reset.
- **FR-011**: When every dhikr of «الصباح» or «المساء» is complete, S25 MUST replace the list:
  «تقبّل الله», «خلّصت أذكار الصباح النهارده. أذكار المساء هتوصلك بعد صلاة العصر.» (evening:
  «خلّصت أذكار المساء النهارده. أذكار الصباح هتوصلك بعد صلاة الفجر.»), «افتح السبحة» and «راجع
  أذكار الصباح» / «راجع أذكار المساء». Other tabs show «تم» on each card
  only.

**Sebha (S10, S37)**

- **FR-012**: The free sebha MUST offer the four phrases of FR-003 taken from dhikr 69 («سُبْحَانَ
  اللَّهِ», «الْحَمْدُ لِلَّهِ», «اللَّهُ أَكْبَرُ», «لاَ إِلَهَ إِلاَّ اللَّهُ»), show the selected dhikr, the counter «N» with «من ٣٣», the hint «اضغط
  في أي حتة على الدايرة · المجموع النهارده N» and «تصفير».
- **FR-013**: A tap anywhere on the circle MUST count one with a light vibration. Reaching 33 MUST give
  a longer vibration; the next tap starts a new round at 1. Each dhikr keeps its own counter.
- **FR-014**: «المجموع النهارده» MUST be the sum of all sebha taps (free and order mode) since the
  last Fajr; it and the sebha counters reset at Fajr. «تصفير» resets only the current counter.
- **FR-015**: Order mode (S37) MUST show «تسبيح بعد الصلاة · حصن المسلم ٦٩» (106: «تسبيح قبل النوم ·
  حصن المسلم ١٠٦»), the steps with their counts (a done step has a check), the current dhikr, «N من <count>», the
  hint «لما توصل <count> هتنتقل لوحدها لـ «<next>»، مع اهتزازة أطول شوية» and «ابدأ من الأول»; at
  each step's count it moves to the next by itself with a longer vibration.

**Hisn al-Muslim (S34, S35)**

- **FR-016**: S34 MUST show «حصن المسلم», «١٣٢ باب · ٢٦٧ ذكر», «المفضلة» (only if any), «الأكثر
  استخداماً» chips opening their chapters, «الأبواب حسب الموقف» with the 16 groups (each with «N
  باب»), and the book credit «"حصن المسلم من أذكار الكتاب والسنة" للشيخ سعيد بن علي بن وهف القحطاني ·
  وقف لله تعالى». Search is not shown (phase 2).
- **FR-017**: Tapping a group MUST open it in place with its chapters (number, name, «ذكر واحد» /
  «ذكران» / «N أذكار» for 3–10 / «N ذكر» from 11); tapping again closes it.
- **FR-018**: S35 MUST show the chapter name, «حصن المسلم · باب N · <count>», the hint «الذكر اللي
  بيتكرر، اضغط على العدّاد عشان تعدّ», and for each dhikr its number, «مرة واحدة» or a counter
  «done / count» (tapping the text or the counter counts, as in the tabs), the text, «الفضل والتخريج»
  with its reference, and «المفضلة», «نسخ», reset; then
  «الباب الجاي · N» with the next chapter's name (none after 132). Chapter counters reset at Fajr.

**Favorites and copy**

- **FR-019**: The heart on any dhikr card MUST add or remove it from favorites, saved on the phone,
  shown newest first in S34 «المفضلة» (text start, chapter name · number), the first 3 then «كل
  المفضلة · N أذكار» to show the rest in place.
- **FR-020**: A favorite row MUST open its chapter scrolled to that dhikr, highlighted for a moment.
- **FR-021**: «نسخ» MUST copy the dhikr text followed by «حصن المسلم · N» and show a short
  confirmation.

**Home and app-wide**

- **FR-022**: Home MUST show «السبحة» (opens S10) and «أذكار الصباح» from Fajr to Asr or «أذكار
  المساء» from Asr to Fajr (opens that tab) beside «القبلة».
- **FR-023**: Everything MUST work with no network, in light and dark themes as the PNGs show, RTL,
  with Amiri for adhkar text, and ignore the system font scale (no adhkar font size in v1).
- **FR-024**: Every button, tab, card and counter MUST have an Arabic accessibility label and a touch
  target of at least 48 dp; counting works with TalkBack.
- **FR-025**: Nothing of features 7 or later MUST appear: no bell, no adhkar settings, no «مشاركة», no
  search, no notifications.

### Key Entities

- **Dhikr**: number 1–267, chapter, text, count, reference (from the Hisn file); optional prayer label
  (72, 73) and optional sequence (69, 106).
- **Chapter**: number 1–132, name, adhkar; belongs to one group.
- **Group**: name, ordered chapters (16 groups); the «الأكثر استخداماً» chips point at chapters.
- **Adhkar list (tab)**: «الصباح», «المساء», «بعد الصلاة», «النوم», «عامة»: an ordered list of adhkar
  and its reset rule.
- **Counter state**: per place (tab or chapter) and dhikr: count done; with the time of the last
  reset.
- **Sebha state**: selected dhikr, counter per dhikr, today's total, order-mode progress.
- **Favorite**: dhikr number and the time added.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of the 267 adhkar show text identical, character for character, to the Hisn file;
  the tabs hold exactly 23, 21, 8, 13 and 31 adhkar; the groups hold all 132 chapters once each.
- **SC-002**: A counting tap updates the number and vibrates within 100 ms; 20 taps per second on the
  sebha are all counted.
- **SC-003**: The Adhkar tab, a chapter, and the sebha open in under 1 second on a mid-range phone,
  offline.
- **SC-004**: Counters reset at the right moment in 100% of cases tested around Fajr, every prayer
  time, across app restarts, and after a clock or city change.
- **SC-005**: A user finishes the 23 morning adhkar and reaches «تقبّل الله» without leaving the tab.
- **SC-006**: Every control on S09, S10, S25, S34, S35, S37, S38 is reachable and labelled with
  TalkBack.

## Assumptions

- Prayer times (and so Fajr and «the last prayer time that passed») come from the app's existing
  prayer times for the saved city; resets follow those times, not whether an adhan sounded.
- A counter lives in its place: the same dhikr in a tab and in its chapter counts separately; favorites
  are per dhikr.
- The «عامة» cards use the reminder file's short text and the count of the dhikr they quote
  (`hisn_number`); tapping a reminder notification to open it arrives with feature 7.
- The S25 text promises that evening adhkar «هتوصلك»; the reminder that delivers it arrives with
  feature 7 in the same release.
- New copy not in the design (approved): the copy confirmation «اتنسخ»; «٣٣ و٣٣ و٣٤» on dhikr 106
  (the design shows only 69's «٣٣ × ٣ وبعدها مرة»); the order-mode title «تسبيح قبل النوم · حصن
  المسلم ١٠٦»; the evening S25 text «خلّصت أذكار المساء النهارده. أذكار الصباح هتوصلك بعد صلاة
  الفجر.» and «راجع أذكار المساء».
- The sebha phrases follow the book's spelling in 69 and 106 (e.g. «الْحَمْدُ لِلَّهِ» with its
  «وَ», «لاَ إِلَهَ إِلاَّ اللَّهُ»), not the design's (owner, 2026-12-17).
- Favorites and counters are saved on the phone only (sync is phase 2).
- The four open data issues kept for phase 2 (takhrij of 75 and 76, diacritics in 98 and 136) stay as
  they are.
