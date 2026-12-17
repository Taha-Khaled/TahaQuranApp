# Research: Adhkar, Hisn al-Muslim & sebha

## R1. Hisn data shipped in the app

- **Decision**: `scripts/build-adhkar.js` (run by hand, like `build-quran.js`) reads
  `data/hisn_almuslim.json`, `data/azkar_notifications.json` and the hand-written
  `data/hisn-groups.json`, checks them, and writes `src/adhkar/data/adhkar.json` (only the fields the
  app uses) and the owner's review copy `data/hisn-groups-report.md`. The adhkar text is copied byte
  for byte; `text_no_diacritics` and the `sources` prose are left out.
- **Rationale**: the constitution forbids plain (undiacritized) copies in v1 and generated files come
  from scripts in the repo. One small JSON (≈ 140 KB) loads in one `require` well under SC-003.
- **Alternatives**: bundling `data/hisn_almuslim.json` as is (ships the plain copy, rejected);
  SQLite (release 3 only, overkill for 267 items).

## R2. The 16 groups

- **Decision**: `data/hisn-groups.json` lists the 16 groups in the S34 order with the design's names
  and the chapter numbers of each, placed by subject (counts follow the placement: 11, 4, 13, 5, 9, 7, 7, 7,
  7, 9, 9, 11, 11, 7, 10, 5 after the owner's review), and the
  six chips (27, 28, 25, 26, 35, 96). The build fails unless every chapter 1–132 is in exactly one
  group and no group is empty. The report shows each group with its chapters'
  numbers, names and dhikr counts. **Stop** after this for the owner's review; no screen reads the
  groups before then.
- **Rationale**: the data has no groups; the design gives names and counts only, and the groups are
  not contiguous (e.g. «الصلاة والوتر» = 16–26, 32, 33), so a person has to place them.

## R3. Lists, labels and sequences

- **Decision**: built by the script into `adhkar.json` from rules, with checks:
  - «الصباح» = chapter 27 minus 97 (23), «المساء» = 27 minus 93, 94, 95 (21), «بعد الصلاة» = 25 (8),
    «النوم» = 28 (13), «عامة» = the 31 reminder items in file order.
  - Prayer labels: 72 `fajr`+`maghrib` «بعد الفجر والمغرب»; 73 `fajr` «بعد الفجر».
  - Sebha phrases from the hand-written `data/sebha.json`: the four free-sebha phrases and the
    steps of 69 (33, 33, 33, 1) and 106 (33, 33, 34), each an exact substring of its dhikr's text as
    the book writes it; the build fails on any mismatch, and the report shows them for review
    (constitution II: adhkar text only from bundled sources). Display lines «٣٣ × ٣ وبعدها مرة»
    and «٣٣ و٣٣ و٣٤».
  - «عامة» items keep their own short `text` and take `count` from the dhikr at `hisn_number`.
- **Rationale**: the counts in the spec become tests on the generated file (SC-001).

## R4. The day and the reset moments

- **Decision**: a pure module `src/adhkar/period.ts`: from `now` and the prayer times of yesterday,
  today and tomorrow (existing `computeDay` for the saved city and settings) it returns
  `dayStart` (latest Fajr ≤ now), `lastPrayer` (latest of the five ≤ now, with its key) and the
  default tab (Fajr ≤ now < Asr → «الصباح», else «المساء»). A stored counter set carries the time it
  was last changed; it is valid only while `changedAt ≥` the start of its period (`dayStart` for
  morning, evening, sleep, «عامة», chapters and the sebha; `lastPrayer.at` for «بعد الصلاة»).
  Otherwise it reads as zeros. The screens re-check on focus, when the app comes to the foreground,
  and on a timer at the next reset moment.
- **Rationale**: comparing times (not a stored period id) survives restarts, clock and city changes:
  a city change that moves Fajr a few minutes does not wipe a set counted after the new Fajr
  (spec edge cases, SC-004). The constitution requires counter resets in tested pure TS.
- **Alternatives**: background jobs that clear counters (needless; nothing shows while closed).

## R5. Storage

- **Decision**: one MMKV record `adhkar` with the same `useSyncExternalStore` pattern as `mushaf`:
  `lists` (per list key: `changedAt` and counts by dhikr number), `chapters` (one shared
  `changedAt` and counts by dhikr number, since a chapter's adhkar are unique to it), `sequences`
  (69/106: step and count), `sebha` (`changedAt`, counter per dhikr, total, selected) and `favorites`
  (dhikr number and `addedAt`, newest first). Writes are synchronous on each tap.
- **Rationale**: tiny data; MMKV is already used; synchronous writes keep fast taps exact (SC-002).

## R6. Vibration

- **Decision**: React Native's `Vibration.vibrate(ms)`: 15 ms for a count, 60 ms at a sebha round or
  step end and when a dhikr completes, 15 ms for reset. Add the `VIBRATE` permission (normal, no
  prompt, no data).
- **Rationale**: no new dependency; no Kotlin. **Alternative**: native `performHapticFeedback`
  (needs a native module, rejected for simplicity).

## R7. Copy

- **Decision**: a tiny native module `TahaClipboard.copy(text)` (Kotlin `ClipboardManager`, codegen
  spec like `TahaCalendar`). Confirmation «اتنسخ» with `ToastAndroid` on Android 12L and below; from
  Android 13 the system shows its own copy confirmation, so no toast is added there (no double
  message).
- **Rationale**: React Native has no clipboard in core; JS cannot do it. A 20-line module avoids a new
  dependency. **Alternative**: `@react-native-clipboard/clipboard` (a dependency for one call).

## R8. Navigation

- **Decision**: the «الأذكار» tab becomes a stack (like «القرآن»): `Adhkar` (S09/S38/S25, param
  `tab?`), `Sebha` (S10/S37, param `sequence?: SequencePlace`), `Hisn` (S34), `HisnChapter`
  (`chapter`, `dhikr?` to scroll to). Home's shortcuts navigate into this stack. See
  contracts/navigation.md.
- **Rationale**: the tab bar stays visible on every adhkar screen as the designs show.

## R9. Long lists

- **Decision**: `FlatList` for tab lists and chapters (one card per dhikr); S34 is a `ScrollView`
  (16 groups, at most 16 open rows each). Scrolling to a favorite uses `scrollToIndex` with a
  highlight that fades in 1.5 s.
- **Rationale**: «عامة» (31) and chapter 27 (24) are the longest; cards vary in height.
