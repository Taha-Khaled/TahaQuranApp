# Taha (طه - قرآن وأذان) Constitution

## Core Principles

### I. Offline-First and Private by Design

- Every v1 feature MUST work with no network connection from the first launch, except streaming or
  downloading recitations (release 2) and, if release 3 uses a server, checking for content
  updates.
- No personal data leaves the device. Location, favorites, bookmarks, counters and settings are
  stored on the device only. Android Auto Backup is disabled in v1 (`allowBackup="false"`).
- Outbound traffic allowed, by release: release 1 sends crash reports to Firebase Crashlytics and
  nothing else; release 2 adds recitation audio from mp3quran.net (the reciter list is bundled and
  changes only with an app update; the hadith books and hadith of the day are bundled and add no
  network destination); release 3 may add the content-update check against our own
  server, if release 3 decides to have one. No analytics, no ads, no tracking SDKs. Adding any
  other network destination, or adding one before its release, requires amending this
  constitution and the privacy policy first.

Rationale: the privacy policy and the Play Data Safety form promise this, and users rely on the
app where connectivity is poor.

### II. Sacred Text Integrity (NON-NEGOTIABLE)

- Quran text, hadith text and adhkar text MUST be shown exactly as in the bundled source data,
  with their diacritics. Code MUST NOT rewrite, normalize, trim or "fix" sacred text at runtime.
- Any correction to bundled text happens in the data files, with the reference recorded, never in
  rendering code.
- Every content source and its license MUST be listed in the About > Sources screen and in the
  shipped license files. Release 1 bundles: the KFGQPC Hafs text and font, Tanzil, the Hisn
  al-Muslim sources, GeoNames, the adhan library, the interface fonts and the app's own adhan
  recordings. Later sources (recitations, hadith books) are added with their release.

Rationale: errors in sacred text are unacceptable to users and to the project owner.

### III. Adhan Reliability First

- The adhan MUST fire at the exact computed minute. It uses exact alarms, a foreground service of
  type `mediaPlayback` for the sound, and a full-screen intent when the user granted it, with a
  regular notification with a stop button as the fallback.
- Schedules MUST be rebuilt after: device reboot, time or time-zone change, app update, content
  update, and any change to city, calculation method or adhan/azkar settings. The adhan is
  scheduled 7 days ahead; azkar and hadith-of-the-day notifications 2 days ahead; a daily
  WorkManager job refreshes the window.
- Scheduling and prayer-time logic MUST be covered by automated unit tests, and every release MUST
  be tried on a real device before it is published, including at least one aggressive
  battery-saving brand (Xiaomi, Oppo, Realme or similar).

Rationale: a missed or late adhan is the most damaging failure the app can have.

### IV. Arabic-First UI Faithful to the Designs

- The UI is Arabic only and right-to-left regardless of the device language, in the Egyptian
  colloquial voice used in the designs, with Eastern Arabic numerals.
- The approved designs (the "طه" design canvas: light and dark screens, dashboard pages) and the
  project spec document are the reference. A screen MUST NOT ship with behavior or copy that
  contradicts them; differences are resolved by updating the spec first.
- Touch targets are at least 44dp. Every screen supports light, dark and "automatic" themes.
  Interactive elements carry Arabic accessibility labels.

Rationale: the design and spec went through many review rounds; the code follows them, not the
other way around.

### V. Phased Scope and Simplicity

- v1 contains only what the spec marks as v1. Items marked "المرحلة التانية" (phase 2) MUST NOT be
  built, partially built or left as hidden UI in v1. This includes: search of any content (city
  search in the city picker is the only search in v1), accounts, font-size controls outside the
  mushaf page, system font scaling, per-prayer minute offsets, Ramadan imsak/iftar, tablet layouts
  and Auto Backup.
- v1 ships in three releases, each published to the store on its own (spec section «خطة
  الإصدارات», decided 2026-12-15; hadith moved from release 3 to release 2 on 2026-12-18). Phase 2
  comes after all three.
  - Release 1, no server at all, all content inside the app: app shell, first run, prayer times
    and qibla, adhan, mushaf reading and bookmarks, adhkar, Hisn al-Muslim and sebha, adhkar
    notifications, settings and About.
  - Release 2, still no server: listening to recitations, downloads and the mini player; share
    as image; the 17 hadith books, hadith of the day and hadith favorites. The reciter list, the
    hadith books and the hadith of the day are bundled and updated with app updates.
  - Release 3: content updates, backend and dashboard. Whether a server and dashboard are
    needed, or content stays in the app and is updated with app updates, is decided when release 3
    starts.
- A feature or screen MUST NOT be built, partially built or left as hidden UI before its release
  (for example, no الأحاديث tab and no mini player in release 1; no content-update check in
  release 2).
- Prefer the simplest implementation that meets the spec. New dependencies need a stated reason in
  the feature plan.

Rationale: the project ships in phases; scope creep delays the adhan, which is what users need
most.

## Technical Constraints

- Platform: Android only for v1, minimum Android 8.0 (API 26), portrait only. Package name
  `app.taha.quran` (permanent once published).
- App: React Native (bare project, no Expo), TypeScript in strict mode, Hermes. Native Android code
  (Kotlin) only where JavaScript cannot do the job: alarms, the adhan foreground service,
  full-screen intent, boot/time-change receivers, audio focus.
- Data: bundled SQLite for hadith books from release 2 (compressed asset, unpacked once in the
  background on first launch); bundled JSON for Quran text and page data, Hisn al-Muslim,
  notification adhkar, hadith of the day and cities. No plain (undiacritized) search copies in v1.
- Prayer times: the `adhan` library; default method Egyptian General Authority of Survey; Asr
  default Shafi'i (الجمهور).
- Crash reporting: Firebase Crashlytics only.
- Backend (release 3, only if release 3 decides it is needed): ASP.NET Core with SQL Server on
  MonsterASP, content published as versioned JSON files fetched from a fixed URL; the admin dashboard is part of the backend.

## Development Workflow

- One feature at a time, in the order agreed with the project owner. Each feature goes through
  `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`, on its own branch
  named `NNN-short-name`, merged into `main` only after the owner tried it on a device.
- Quality gates for every merge: TypeScript compiles with no errors, lint passes, unit tests pass,
  and GitHub Actions produces a debug-signed test APK the owner can install.
- Pure logic (prayer times, schedule building, counter resets, share-image text splitting, content
  version checks) lives in plain TypeScript modules with unit tests, separate from UI and native
  code.
- Commits are small and describe the change; generated or binary data files are produced by
  scripts kept in the repository.

## Governance

This constitution overrides other practices in this repository. Any change to a principle is made
by editing this file in its own commit with a version bump: MAJOR for removing or redefining a
principle, MINOR for adding a principle or section, PATCH for wording. Every feature plan includes
a constitution check, and any deviation is written down with its justification in that plan.
Product decisions live in the spec document; this file only records the rules for building.

**Version**: 1.2.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-18
