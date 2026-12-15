# Quickstart: validate the App Shell

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Prerequisites

- The repository is on GitHub and the branch `001-app-shell` is pushed.
- Optional for step 4: the repository secret `GOOGLE_SERVICES_JSON` (base64 of the Firebase
  `google-services.json`). Without it the build works and crash reporting is off.
- An Android 8.0+ phone with "install unknown apps" allowed for the browser or Files app.

## 1. Automated checks (CI, on every push)

The workflow `.github/workflows/android.yml` runs, in order:

```bash
npm ci
npx tsc --noEmit        # no type errors
npx eslint .            # no lint errors (includes the Text/TextInput import rule)
npx jest                # unit and component tests
cd android && ./gradlew assembleRelease
```

Expected: all green, and an artifact `taha-<branch>-<sha>` with one APK.

## 2. Install (SC-004, under 15 minutes from push)

1. On the phone, open the repository's **Actions** tab, open the latest run, download the artifact.
2. Unzip it and open the APK; install. A newer test APK installs over the old one.

## 3. On the phone

| # | Do | Expect | Covers |
|---|---|---|---|
| 1 | Set the phone language to English and the phone to light mode. Open the app. | Launch screen: icon centered on ivory, «طه» and «قرآن وأذان» below. Then Home. Whole layout right-to-left, Arabic text. | US1-1, US1-4, FR-001, FR-005 |
| 2 | Look at the bottom bar. | 4 tabs from the right: الرئيسية، القرآن، المواقيت، الأذكار. No الأحاديث. Home highlighted in gold. | FR-002, FR-003 |
| 3 | Tap each tab. | Each opens with its title and one line saying it is being prepared; only it is highlighted. No buttons on placeholder tabs. | US1-2, FR-004 |
| 4 | On المواقيت, press back. Then back again on Home. | Goes to Home, then the app closes. | US1-3 |
| 5 | Tap the gear on Home. | Settings with «المظهر»: تلقائي selected (fresh install). | US2-1, FR-009 |
| 6 | Choose غامق. | Everything turns dark at once, including status and navigation bars. | FR-007, SC-003 |
| 7 | Press back. | Returns to Home. | US2-4 |
| 8 | Phone still in light mode: close the app from recents, reopen. | Launch screen light (follows the phone), then the app opens dark right after it. | US2-3, FR-001 |
| 9 | Choose تلقائي, then switch the phone's dark mode on and off. | The app follows each time without restarting. | US2-2 |
| 10 | Set the phone font size to the largest. | App text size unchanged. | FR-010 |
| 11 | Rotate the phone. | Stays portrait. | FR-010 |
| 12 | Turn on airplane mode, reopen. | Everything above still works. | Edge case offline |
| 13 | Look at the icon on the home screen with the phone in English, then in Arabic; open the app each time. | "Taha" under the icon in English, «طه» in Arabic. The launch screen shows «طه» in both, and the app's screens stay Arabic. | FR-016, FR-001 |
| 14 | With TalkBack: move over the tabs and the gear. | Arabic labels; the active tab announced as selected. | FR-003, FR-011 |

## 4. Crash reporting (needs `GOOGLE_SERVICES_JSON`)

1. Open Settings and press and hold the «الإعدادات» title for 3 seconds. The app closes.
2. Reopen the app (the report is sent on the next launch), with network on.
3. In the Firebase console > Crashlytics, within a few minutes: one crash with device model,
   Android version, app version and the stack trace, and no location, settings or user content.
   (US3-2, FR-013)
4. Without `GOOGLE_SERVICES_JSON`: the APK installs and runs normally, and the long press does
   nothing. (research R10)

## 5. Backup off

`android/app/src/main/AndroidManifest.xml` has `android:allowBackup="false"`. (FR-014)

## 6. Performance (T049, filled in from the owner's phone)

Release build from CI, on a mid-range phone with Android 8 or newer. Fill in the results.

| Check | Target | Phone / Android | Result |
|---|---|---|---|
| Cold start (app closed from recents) to Home drawn | ≤ 2 s (SC-001) | | |
| Tab switch | ≤ 300 ms (SC-002) | | |
| Appearance change applied to all visible screens | ≤ 1 s, kept after restart (SC-003) | | |
