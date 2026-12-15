# Quickstart: First Run

**Feature**: [spec.md](./spec.md)

## 1. Checks on the computer

```sh
npm run typecheck && npm run lint && npm test
```

Building the place data (only when it needs to change; downloads ~200 MB from GeoNames):

```sh
node scripts/build-places.js
```

Then read `data/places-report.md` (Arab countries' places, divisions with no city, name sources)
and commit `data/places.json` with the report.

## 2. Install

Same as feature 1: download the artifact `taha-002-first-run-<sha7>` from the latest GitHub Actions
run on `002-first-run`, unzip, install over the old one. **Uninstall first** (or clear the app's
data) for a true first run: the old version has no location, but this makes the test clean.

## 3. On the phone

| # | Do | Expect | Covers |
|---|---|---|---|
| 1 | Fresh install, open the app. | Launch screen, then «أهلاً بيك في طه» with the icon, 2 dots (first one highlighted), «يلا نبدأ». | US1-1, FR-003, FR-004 |
| 2 | Tap «يلا نبدأ». | «محتاجين نعرف مدينتك», second dot highlighted, «اسمح بالموقع» and «اختار المدينة بنفسك». | US1-2 |
| 3 | Press back, then back again. | Welcome, then the app closes. | US1-5 |
| 4 | Reopen, go to the location screen, tap «اسمح بالموقع», allow "approximate". | Button shows «بندوّر على موقعك…», then Home. | US1-3, US3-4, FR-005 |
| 5 | Close from recents and reopen. | Home directly, no welcome. | US1-4, FR-001 |
| 6 | Uninstall/clear data. Airplane mode on, location off. Tap «اختار المدينة بنفسك». | Step 1: «اختار بلدك», your phone's country first, then مصر, then Arab countries. Button disabled. | US2-1, US2-2, FR-009 |
| 7 | Type «مص», pick مصر, tap «كمّل بمصر». | Step 2: «اختار محافظتك», 27 governorates, none selected. | US2-3, FR-008 |
| 8 | Type «شرق», then clear and type «الزقازيق». | Both show الشرقية. | FR-011 |
| 9 | Type «xyz». | «مفيش محافظة بالاسم ده». | US2-4 |
| 10 | Press back. | Step 1 with مصر still selected. | US2-6, FR-013 |
| 11 | Continue, pick الشرقية, tap «كمّل بالشرقية». | Home. Reopen: Home. | US2-5 |
| 12 | Clear data. Tap «اسمح بالموقع», choose "Don't allow". | Step 1 with «مفيش مشكلة، اختار مكانك من القايمة». | US3-1 |
| 13 | Back, tap «اسمح بالموقع» again (after "don't ask again" if Android offered it). | Step 1 again, no dialog loop. | US3-2 |
| 14 | Clear data. Allow location but turn location off in quick settings, tap «اسمح بالموقع». | Step 1 with «مقدرناش نحدد موقعك…» within 15 s. | US3-3, FR-007 |
| 15 | Phone language English, region another country (e.g. Saudi Arabia). Clear data, open the picker. | السعودية first, then مصر; step 2 for Saudi Arabia includes جدة. | FR-009, FR-008 |
| 15b | In step 1 pick فلسطين. | No "Israel" in step 1. Step 2 shows القدس، حيفا، يافا، بئر السبع، الناصرة، الرملة، غزة، رام الله (as in `data/places-report.md`). | FR-009 |
| 16 | Dark mode on, repeat steps 1–2 and 6. | Dark versions of S20, S21, S17. | FR-003 |
| 17 | TalkBack on: go over the buttons and rows; select a row. | Arabic labels; selected row announced as selected. | FR-015 |

## 4. Privacy

- `AndroidManifest.xml`: `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION` only; no background
  location.
- With airplane mode on, every step above works (FR-014).
