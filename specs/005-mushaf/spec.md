# Feature Specification: Mushaf & bookmarks

**Feature Branch**: `005-mushaf`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Feature 5: Mushaf & bookmarks (Release 1). Follow docs/spec.md and the
Quran screens in docs/design (S02, S03, S40). Add the KFGQPC font and its license file. Out of scope:
recitation audio and downloads (Release 2), share as image (Release 2), search (phase 2). Answers:
Q1: A (page-header button adds/removes a bookmark; one per page), Q2: A (30 juz rows like surah
rows, two small hizb buttons under each), Q3: A (hide «قراءة | استماع», the speaker button and the
mini player until Release 2), Q4: A (no «كمّل القراءة» card until the first page is opened; position
saved automatically), Q5: B (download the font from the official King Fahd Complex site, pin the
checksum, owner verifies). Change: pages are NOT Madinah mushaf pages. Text reflows with the font
size, so ayahs per page and the total page count change with the font size. Bookmarks and last-read
position are stored by ayah (the first ayah on the visible page), not by page number. Index rows
(surahs, juz, hizb) open at an ayah, not a page. Juz rows show the first surah and ayah instead of a
page number. The page number shown is for the current font size (e.g. «١٢ من ٨٤٠»), and the reader
stays on the same ayah when the font size changes. No 'go to page number'. Text source: the Quran
text comes from the official data file the King Fahd Complex publishes with the KFGQPC Uthmanic
Hafs font. Use Tanzil only for juz/hizb boundaries if that file lacks them. Pin both versions and
add their licenses to licenses/. Approved: basmala as an unnumbered line above each surah except
At-Tawbah (Al-Fatiha keeps it as ayah 1); font size 18–44 step 2, default 26, saved."

## Decisions before the spec (owner, 2026-12-16)

- One bookmark button on the page header (S03) adds or removes the bookmark of the visible page.
- «الأجزاء» tab: 30 juz rows shaped like the surah rows, with two small hizb buttons under each.
- «قراءة | استماع», the speaker button on S03 and the mini player are hidden until Release 2.
- No «كمّل القراءة» card until the first page is opened; the position is saved by itself.
- The font is downloaded from the official King Fahd Complex site, its checksum is pinned, and the
  owner verifies the file.
- Pages are the app's own pages, not Madinah mushaf pages: text reflows with the font size, so the
  ayahs on a page and the total page count change with it. Everything that points into the mushaf
  (bookmarks, last-read position, index rows) points at an ayah.

## Clarifications

### Session 2026-12-16

- Q: What replaces the design's «ص ١» page column on surah rows and «٦٠٤ صفحة» in the index header?
  → A: The page column is removed; the header reads «١١٤ سورة · ٣٠ جزء» (FR-018).
- Q: How is the place shown in «كمّل القراءة» and in bookmark rows? → A: By ayah: card «سورة
  الكهف · آية ٧٥ · الجزء ١٥» (Home: «سورة الكهف · آية ٧٥»); bookmark row «آية ٧٥ · الجزء ١٥ ·
  النهارده» (FR-016, FR-022).
- The added bookmark ages, «لسه مفيش علامات», the juz rows and the hizb buttons are approved.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the Quran page by page (Priority: P1)

The user opens the «القرآن» tab, picks a surah, and reads the Quran in the Uthmanic script with the
King Fahd Complex font, page by page like a printed mushaf. Swiping moves between pages: the next
page is on the left, as in a paper mushaf. Each surah starts with its ornamented title box and, except
At-Tawbah, an unnumbered basmala line. Each ayah ends with its number in the ayah-end ornament. The
header (S03) shows the surah name, «الجزء ٣ · صفحة ١٢ من ٨٤٠ · اضغط على الاسم للتنقل», and the
page number shows at the bottom of the page. Everything works without internet.

**Why this priority**: Reading the mushaf is the core of this feature and of the app's Quran part.

**Independent Test**: Open the «القرآن» tab, tap «سورة الكهف», read, swipe to the next and previous
pages, in airplane mode.

**Acceptance Scenarios**:

1. **Given** the «القرآن» tab, **When** the user taps a surah row, **Then** the reader opens on the
   page that holds the surah's first ayah, with the title box and basmala (none for At-Tawbah).
2. **Given** a page, **When** the user swipes from left to right, **Then** the next page shows;
   swiping the other way shows the previous page; there is no page before the first one and none
   after the last one.
3. **Given** any page, **Then** the text is exactly the bundled text, with all its marks, in the
   King Fahd Complex font, and every ayah ends with its number.
4. **Given** the header, **When** the user taps the surah name, **Then** the index (S02) opens; going
   back returns to the same page.
5. **Given** dark mode, **Then** the page follows the theme and the text uses the warm light color.

---

### User Story 2 - Change the font size and stay on the same ayah (Priority: P1)

On S03 the user taps «أ−» or «أ+» next to «حجم الخط». The size changes by 2 between 18 and 44
(default 26), the text reflows across the screen width, and the page count changes. The reader stays
on the page that holds the ayah that was first on the screen. The size is remembered.

**Why this priority**: The owner chose readable, resizable text over fixed Madinah pages; without it
many users cannot read comfortably.

**Independent Test**: On a page in the middle of «سورة البقرة», tap «أ+» three times and «أ−» once;
the first ayah from before is still on the visible page, and the page total in the header changed.

**Acceptance Scenarios**:

1. **Given** size 26, **When** the user taps «أ+», **Then** the size shows ٢٨, the text gets
   bigger and reflows, and the header page total changes.
2. **Given** size 44, **Then** «أ+» does nothing (shows as disabled); at 18 «أ−» does the same.
3. **Given** ayah X is first on the screen, **When** the size changes, **Then** the visible page
   contains ayah X.
4. **Given** the app is closed and opened again, **Then** the last chosen size is used.
5. **Given** any size, **Then** every page fits the screen without scrolling inside the page, and
   no ayah is cut between lines in a way that hides part of it.

---

### User Story 3 - Continue reading where I stopped (Priority: P1)

The app remembers where the user stopped: the first ayah on the last page they saw. After the first
page is opened, a «كمّل القراءة» card appears at the top of the Quran index and on Home, showing the
surah, the place and the juz. Tapping it opens the reader at that ayah.

**Why this priority**: Coming back to the last place is the most common way users open a mushaf.

**Independent Test**: On a fresh install, Home and the index show no card. Open «سورة يس», swipe two
pages, leave the app and close it from recents; open it again: Home shows «كمّل القراءة» with «سورة
يس», and tapping it opens the same page.

**Acceptance Scenarios**:

1. **Given** the user never opened a page, **Then** neither Home nor the index shows «كمّل القراءة».
2. **Given** the user turned pages, **Then** the saved position is the first ayah of the last page
   seen, saved without any action, and kept after closing the app.
3. **Given** the font size changed since the last read, **When** the user taps the card, **Then** the
   page that contains the saved ayah opens.
4. **Given** the card, **Then** it shows «سورة الكهف · آية ٧٥ · الجزء ١٥» on the index and
   «سورة الكهف · آية ٧٥» on Home.

---

### User Story 4 - Move by surah, juz and hizb (Priority: P2)

The index (S02) has three tabs: «السور», «الأجزاء» and «العلامات». «السور» lists the 114 surahs
(number in the diamond, name, «مكية · ٧ آية»). «الأجزاء» lists the 30 juz, shaped like the surah
rows: the juz number, «الجزء ١٥», its first surah and ayah («الكهف · آية ٧٥» style), and under it two
small buttons for its two hizbs («الحزب ٢٩» and «الحزب ٣٠»). Every row and button opens the reader at
its first ayah.

**Why this priority**: Navigation by surah, juz and hizb is in the v1 scope; the reader is usable
without it from the surah list alone, so it comes after the reader.

**Independent Test**: In «الأجزاء», tap «الجزء ١٥» and then the second hizb button of «الجزء ١»;
each opens the page with the right first ayah.

**Acceptance Scenarios**:

1. **Given** «السور», **Then** all 114 surahs show in order with their type and ayah count.
2. **Given** «الأجزاء», **Then** 30 rows show, each with its first surah and ayah and two hizb
   buttons numbered 1–60 across the Quran.
3. **Given** any row or hizb button, **When** tapped, **Then** the reader opens on the page that
   contains that first ayah.
4. **Given** the index header, **Then** it shows «القرآن الكريم» and the settings gear (opens
   Settings), and no «قراءة | استماع» switch.

---

### User Story 5 - Bookmarks (Priority: P2)

On S03 the bookmark button in the header adds a bookmark for the visible page (stored as the page's
first ayah) and shows as filled; tapping it again removes it. The «العلامات» tab (S40) lists all
bookmarks, newest first: the surah, then «آية ٧٥ · الجزء ١٥ · …» with when it was added («النهارده», «من ٣
أيام», «من أسبوع», «من أسبوعين», «من شهر»). Tapping a row opens its page; the «×» next to it removes
it. Under the list: «ضيف علامة من زرار العلامة فوق صفحة المصحف. العلامات بتتحفظ على موبايلك.»

**Why this priority**: Multiple bookmarks are in the v1 scope; they build on the reader.

**Independent Test**: Add bookmarks on three pages, change the font size, open «العلامات», tap each
row, then remove one with «×».

**Acceptance Scenarios**:

1. **Given** a page with no bookmark, **When** the user taps the bookmark button, **Then** it shows as
   filled and a row appears at the top of «العلامات».
2. **Given** a page that holds a bookmarked ayah, **Then** the button shows as filled; tapping it
   removes every bookmark whose ayah is on that page.
3. **Given** a bookmark row, **When** tapped, **Then** the page that contains its ayah opens, at the
   current font size.
4. **Given** the «×» of a row, **When** tapped, **Then** the row disappears at once, with no
   confirmation.
5. **Given** no bookmarks, **Then** the tab shows «لسه مفيش علامات» above the same hint line.
6. **Given** the app is closed and opened again, **Then** all bookmarks are still there.

---

### Edge Cases

- A page holds the end of one surah and the start of the next: the header shows the surah of the
  page's first ayah; the next surah's title box and basmala show in the page where it starts.
- A long ayah does not fit on one page at a large size: it continues on the next page; the page
  that starts in the middle of the ayah counts that ayah as its first ayah for position and
  bookmarks. Every jump to an ayah (surah, juz, hizb, bookmark, «كمّل القراءة», size change) opens
  the page where that ayah starts, not a page where it continues (owner, 2026-12-16).
- Two bookmarks end up on one page after a size change: the button shows as filled, and one tap
  removes both.
- The device is turned sideways: the app stays in portrait (fixed decision).
- The system font size is large: the mushaf text ignores it and uses only its own size control.
- The user opens the reader from Home's card while the saved ayah no longer exists in the data (it
  always exists; the text is fixed), so no special case is needed beyond opening Al-Fatiha if no
  position is saved.
- Tapping fast through many pages or sizes: the reader never shows a blank or half-laid-out page for
  more than a moment.
- Sajda and hizb-quarter marks that are part of the bundled text show as they are in the data.

## Requirements *(mandatory)*

### Functional Requirements

**Text and font**

- **FR-001**: The mushaf MUST show the full Quran (114 surahs, 6236 ayahs) from the official Hafs
  text data the King Fahd Complex publishes for its Uthmanic Hafs font, pinned to one version, and
  MUST show it exactly as in that data, with every mark (constitution II).
- **FR-002**: The mushaf MUST use the King Fahd Complex font «KFGQPC Uthmanic Hafs» version 3.0
  (owner, 2026-12-16, after comparing it with 2.2), with the text published in the same package,
  unchanged, downloaded from the Complex's official site with its checksum pinned; the font's
  license file MUST ship with the app.
- **FR-003**: Juz and hizb boundaries MUST come from the Complex's data if it has them, otherwise
  from Tanzil's metadata, pinned to one version; each source's license MUST be added to the
  project's license files.
- **FR-004**: Each surah MUST start with its title box («سُورَةُ الفَاتِحَةِ» style, as S03) and, for
  every surah except At-Tawbah, an unnumbered basmala line; Al-Fatiha shows the basmala as its ayah
  1, as in the data.
- **FR-005**: Each ayah MUST end with its number in the ayah-end ornament, in Arabic-Indic digits.
- **FR-006**: The whole mushaf MUST work without internet from the first launch.

**Pages and reading**

- **FR-007**: The text MUST flow into pages that fill the screen's reading area at the current font
  size, with no scrolling inside a page; ayahs per page and the total page count follow from the
  size and the screen.
- **FR-008**: Swiping MUST turn pages with the next page on the left, as in a paper mushaf.
- **FR-009**: The header MUST show the surah of the page's first ayah, «الجزء N · صفحة P من T · اضغط
  على الاسم للتنقل», and the bookmark button; the page number P MUST also show at the bottom of the
  page. P and T are for the current font size.
- **FR-010**: Tapping the surah name in the header MUST open the index; back MUST return to the same
  page.
- **FR-011**: There MUST be no «go to page number» control anywhere.

**Font size**

- **FR-012**: «حجم الخط» MUST change the size in steps of 2 from 18 to 44, default 26, showing the
  current value between «أ−» and «أ+»; the end buttons MUST be disabled at the limits.
- **FR-013**: After a size change the reader MUST show the page where the ayah that was first on the
  screen before the change starts.
- **FR-014**: The size MUST be saved on the phone and used on the next launch; the mushaf MUST ignore
  the system font scale.

**Last-read position**

- **FR-015**: The position MUST be the first ayah of the page on screen, saved by itself whenever the
  page changes, and kept across launches.
- **FR-016**: The «كمّل القراءة» card MUST show on the index (S02) and on Home (S01) only after a
  position exists, with «سورة … · آية N · الجزء N» on the index and «سورة … · آية N» on Home;
  tapping it MUST open the page that holds the saved ayah.

**Index**

- **FR-017**: The index MUST have the tabs «السور», «الأجزاء» and «العلامات», with «السور» selected
  when the Quran tab opens.
- **FR-018**: «السور» MUST list the 114 surahs in order: number, name «سورة …», «مكية|مدنية · N آية», with no page column; the index header MUST read «القرآن الكريم» and «١١٤ سورة · ٣٠ جزء».
- **FR-019**: «الأجزاء» MUST list the 30 juz like the surah rows, each with its first surah and ayah,
  and two hizb buttons («الحزب ١» … «الحزب ٦٠»).
- **FR-020**: Every surah row, juz row and hizb button MUST open the page where its first ayah starts;
  the same applies to bookmarks and «كمّل القراءة» (FR-016, FR-023).

**Bookmarks**

- **FR-021**: The header bookmark button MUST add a bookmark at the visible page's first ayah when no
  bookmarked ayah is on the page, and remove every bookmark whose ayah is on the page otherwise; it
  MUST show as filled while the page holds a bookmark.
- **FR-022**: «العلامات» MUST list bookmarks newest first, each with the surah name, «آية N · الجزء N · <age>» with the age («النهارده», «امبارح», «من يومين», «من N أيام» under a week, «من أسبوع»,
  «من أسبوعين», «من ٣ أسابيع»; then months of 30 days: «من شهر», «من شهرين», «من ٣ شهور» … «من ١٠
  شهور», «من ١١ شهر»; from 365 days years: «من سنة», «من سنتين», «من ٣ سنين» … «من ١٠ سنين», «من
  ١١ سنة» and up; Egyptian counting: plural for 3–10, singular from 11), a bookmark icon, and «×» to remove it at once.
- **FR-023**: Tapping a bookmark row MUST open the page that holds its ayah at the current size.
- **FR-024**: With no bookmarks the tab MUST show «لسه مفيش علامات»; the hint line «ضيف علامة من زرار
  العلامة فوق صفحة المصحف. العلامات بتتحفظ على موبايلك.» MUST always show under the list.
- **FR-025**: Bookmarks MUST be saved only on the phone and kept across launches.

**Release 2 parts and scope**

- **FR-026**: The «قراءة | استماع» switch, the S03 speaker button and the mini player MUST NOT show
  in Release 1.
- **FR-027**: No search, no tafsir, no sharing and no recitation are part of this feature.

**Accessibility and look**

- **FR-028**: Every button and row MUST have an Arabic screen-reader label (for example «علامة على
  الصفحة، مضافة» / «مش مضافة», «كبّر الخط»، «صغّر الخط»، «صفحة ١٢ من ٨٤٠»), and a touch area of at
  least 48dp.
- **FR-029**: S02, S03 and S40 MUST match the light and dark designs, except the parts this spec
  removes or changes.

### Key Entities

- **Ayah reference**: surah number and ayah number; the only way the app points into the mushaf.
- **Surah**: number, name, Makki or Madani, ayah count, first ayah.
- **Juz / Hizb**: number (1–30 / 1–60) and first ayah.
- **Last-read position**: one ayah reference, updated on page change.
- **Bookmark**: ayah reference and the time it was added; many per phone, at most one per ayah.
- **Reading size**: one number, 18–44, default 26.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: An automated check confirms the bundled mushaf has 114 surahs and 6236 ayahs and that
  every ayah's text matches the pinned official file byte for byte.
- **SC-002**: The reader opens on the right page in under 1 second from the index, the card or a
  bookmark, on a mid-range phone.
- **SC-003**: After any font-size change, the ayah that was first on the screen is on the visible
  page, in 100% of tries across 20 random ayahs and all sizes.
- **SC-004**: Turning pages feels immediate: no blank page is visible after a swipe on a mid-range
  phone.
- **SC-005**: After closing and reopening the app, the last-read position, the bookmarks and the font
  size are the same in 100% of tries.
- **SC-006**: The whole feature works with no network at all.
- **SC-007**: Every control has an Arabic screen-reader label and a 48dp touch area.

## Assumptions

- Features 1–4 are merged: the tabs, theme, Home and Settings exist. Home shows the «كمّل القراءة»
  card from this feature; the hadith-of-the-day and other Home parts come with their features.
- The juz and hizb rows show the first surah and ayah, not a page, because pages change with the
  size.
- The bookmark age uses the phone's date; «امبارح», «من ٣ أسابيع», the months and the years fill the steps the
  design does not show.
- «لسه مفيش علامات» is new copy (no empty-state design).
- docs/spec.md is synced with the claude.ai doc: the Complex's Hafs data file as the text source,
  pages that reflow with the font size (no 604, no scrolling inside a page), Tanzil only for juz and
  hizb if the Complex file lacks them, and positions stored by ayah.
- The About screen's sources list (with the Complex font, the text data and Tanzil) comes with
  feature 8; this feature adds the license files only.
- The design's mushaf font (Amiri Quran) is a placeholder; the app uses the Complex font.
- Bookmarks and position are stored on the phone only, like the other settings; the privacy policy
  already says so («علامات المصحف، وآخر موضع قراءة»).
