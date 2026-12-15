# Feature Specification: App Shell

**Feature Branch**: `001-app-shell`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Feature 1 — هيكل التطبيق: the base app every later feature is built on. The
four-tab structure of release 1, light/dark/automatic themes, fonts, right-to-left Arabic layout, settings that
persist on the device, crash reporting, and an installable build the owner can try on a phone."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open the app and move between the four sections (Priority: P1)

The user installs Taha, opens it, sees the launch screen with the Taha icon, then lands on the
Home tab. A bottom bar shows the four sections of release 1 in this order from the right:
الرئيسية، القرآن، المواقيت، الأذكار (the الأحاديث tab is added in release 3). Tapping any of them opens that section; the active one is highlighted
in gold. Sections that later features will fill show their title bar and a short line saying the
section is being prepared.

**Why this priority**: every later feature lives inside one of these sections; without the
shell nothing else can be built or tried.

**Independent Test**: install the build on an Android 8+ phone, open the app, tap each of the four
tabs, and confirm each one opens with the correct title and highlighted tab.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** the user opens the app, **Then** the launch screen (icon
   centered on the app background, name below) shows and then the Home tab opens.
2. **Given** the app is open on any tab, **When** the user taps another tab, **Then** that section
   opens and its tab is highlighted; the previous tab is no longer highlighted.
3. **Given** the user is on a tab other than Home, **When** they press the system back button,
   **Then** the app returns to Home; pressing back on Home closes the app.
4. **Given** the phone language is English or any non-Arabic language, **When** the app opens,
   **Then** the whole layout is still right-to-left and all text is Arabic with Eastern Arabic
   numerals.

---

### User Story 2 - Choose the look of the app (Priority: P2)

From the gear button at the top of the Home tab, the user opens Settings. Under «المظهر» they pick
تلقائي (follows the phone), فاتح or غامق. The app changes immediately and keeps the choice after
being closed and reopened.

**Why this priority**: the designs exist in light and dark; the theme switch is the first real
setting and proves settings are saved on the device.

**Independent Test**: switch to غامق, close the app fully, reopen it, and confirm it opens dark;
switch to تلقائي and change the phone's dark mode, and confirm the app follows.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** the user opens Settings, **Then** «تلقائي» is selected.
2. **Given** the theme is تلقائي and the phone is in dark mode, **When** the app is open, **Then**
   the app shows the dark colors; switching the phone to light mode switches the app to light
   without restarting it.
3. **Given** the user selects غامق, **When** they close and reopen the app, **Then** the launch
   screen follows the phone's own light/dark mode, and the app opens dark right after it.
4. **Given** the user is in Settings, **When** they press back or the back arrow, **Then** they
   return to the tab they came from.

---

### User Story 3 - The owner can install every build and see crashes (Priority: P3)

Every change pushed to the repository produces an installable test build the owner can download
and install on a phone. If the app crashes on any phone, the crash is reported so it can be fixed.

**Why this priority**: from this feature on, each feature is accepted only after the owner tries it
on a real device; crash reports are how problems on other phones are found.

**Independent Test**: push a change, download the build produced for it, install it on a phone, and
open it; trigger the hidden test crash in a debug build and confirm the crash appears in the crash
reporting console.

**Acceptance Scenarios**:

1. **Given** a change is pushed to any branch, **When** the automated build finishes, **Then** an
   installable Android build is available to download from the repository.
2. **Given** a debug build, **When** the developer triggers the test crash, **Then** the crash
   appears in the crash console with device model, Android version and app version.

---

### Edge Cases

- The phone uses a very large system font size: v1 ignores the system font scale, so the layout
  stays as designed (decided; font scaling is phase 2).
- The phone has a display cutout or gesture navigation: the bottom bar and top bars stay fully
  visible and tappable, not hidden behind system bars.
- The saved settings cannot be read (corrupted): the app falls back to defaults and keeps working.
- The user rotates the phone: the app stays in portrait.
- The device is offline on first launch: everything in this feature works without a connection;
  only crash reports wait until a connection is available.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST show a launch screen with the Taha icon centered on the app background
  color, with the app name below it. The name on the launch screen is «طه» (with «قرآن وأذان»
  under it) in every phone language. On every Android version the launch screen uses the light or
  dark colors of the phone's own appearance, not the in-app theme; the app switches to the
  user's chosen theme right after the launch screen.
- **FR-002**: In release 1 the app MUST provide four main sections reachable from a bottom bar, in
  this order from the right: الرئيسية، القرآن، المواقيت، الأذكار, each with its icon and label as
  in the designs. The الأحاديث tab is added in release 3 (feature 11); until then the bar MUST NOT
  show it or any placeholder for it.
- **FR-003**: The active section in the bottom bar MUST be visually highlighted and announced as
  selected to screen readers.
- **FR-004**: Sections not yet built MUST show their title and the one-line notice «القسم ده لسه
  بيتجهّز»; they MUST NOT show any non-working buttons.
- **FR-005**: The app MUST be right-to-left and Arabic in every screen regardless of the device
  language, and MUST show numbers as Eastern Arabic numerals.
- **FR-006**: The app MUST use the fonts of the designs: IBM Plex Sans Arabic for the interface and
  Amiri for adhkar text (and hadith text from release 3). The mushaf font (KFGQPC) is not part of
  this feature; it is added with its license in feature 5 (Mushaf).
- **FR-007**: The app MUST support three appearance modes, تلقائي، فاتح، غامق, with تلقائي as the
  default, and apply a change immediately everywhere including system bars.
- **FR-008**: Settings MUST be saved on the device and restored on the next launch; unreadable
  settings MUST fall back to defaults.
- **FR-009**: The Home tab MUST have a gear button that opens a Settings screen showing the
  «المظهر» section; other settings sections are added by the features that own them.
- **FR-010**: The app MUST stay in portrait orientation and MUST NOT scale its text with the
  system font size.
- **FR-011**: All tappable elements MUST be at least 44dp in each dimension and carry Arabic
  accessibility labels.
- **FR-012**: The system back button MUST follow the behavior in User Story 1, scenario 3, and
  User Story 2, scenario 4.
- **FR-013**: The app MUST report crashes with only what the privacy policy lists: device model,
  Android version, app version, technical details of the crash (where the error happened in the
  code and the app's state at that moment), and a random installation identifier not linked to
  the user's name, number or email. It MUST NOT send location, favorites, settings or any content
  the user reads or writes.
- **FR-014**: The app MUST NOT allow Android's automatic cloud backup of its data.
- **FR-015**: Every push to the repository MUST produce a downloadable installable test build.
- **FR-016**: The app MUST run on Android 8.0 and newer, with the package name `app.taha.quran`.
  The name under the launcher icon MUST follow the phone language: «طه» when the phone is in
  Arabic, "Taha" in every other language. Only this label changes; the app's own screens stay
  Arabic-only (FR-005). The Google Play listing title ("Taha - Quran & Adhan" in English,
  «طه - قرآن وأذان» in Arabic) is set in Play Console, not in the app.

### Key Entities

- **App settings**: the user's choices saved on the device. In this feature: appearance mode
  (تلقائي، فاتح، غامق). Later features add their own settings to it.
- **Theme**: the light and dark color sets from the designs (background, cards, borders, gold
  accent, text colors, bottom bar).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On a mid-range Android 8+ phone, the Home tab is visible within 2 seconds of tapping
  the app icon on a cold start.
- **SC-002**: Switching tabs shows the new section within 300 ms, with no blank frame.
- **SC-003**: An appearance change applies to all visible screens within 1 second and survives
  100% of app restarts.
- **SC-004**: The owner can go from a pushed change to the app installed on a phone in under 15
  minutes without any local tooling.
- **SC-005**: Every screen in this feature matches the corresponding design in layout, colors and
  text in both light and dark, as checked side by side by the owner.

## Assumptions

- Firebase project and Crashlytics configuration file will be provided by the owner before crash
  reporting can be verified; until then the build runs with crash reporting disabled.
- The installable build is a debug-signed build for testing; release signing and Play Store upload
  are handled in a later feature.
- The tab placeholders are temporary and are replaced by the release 1 features 2–8.
- Colors, fonts, icons and spacing are taken from the approved design canvas.
