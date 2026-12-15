# Taha (طه - قرآن وأذان)

Free, Arabic-only Android app: Quran (read + listen), prayer times and adhan, qibla, adhkar and
Hisn al-Muslim, 17 hadith books, hadith of the day. Phase 2 adds accounts, search, and more.
Backend (later): ASP.NET Core + SQL Server on MonsterASP, with an admin dashboard.

## Talk to the owner

- The owner (Taha) writes in Egyptian Arabic. Reply in Egyptian Arabic, short and direct.
- Every product decision was made with the owner over many review rounds. Do not reopen a decision
  or add a feature on your own; propose it and wait for a yes.
- Items the owner marked "phase 2" (المرحلة التانية) are out of scope for v1. Never build them.

## Where things are

| Path | What |
|---|---|
| `docs/spec.md` | Full product spec (Arabic). The single source of truth for behavior and copy. Exported from the claude.ai doc «مواصفات تطبيق طه»; if they differ, ask the owner which one wins. |
| `docs/privacy-policy.md` | Privacy policy draft (formal Arabic). Must stay true: change it before adding any data flow. |
| `docs/design/` | Approved designs: PNGs (light, dark, dashboard, store), the HTML of every board, `tokens.json` (colors, fonts, icon SVG paths), `README.md` (index of screens by code S01…S40, D1…D9). |
| `.specify/memory/constitution.md` | Rules for building (offline-first, sacred-text integrity, adhan reliability, Arabic RTL, phased scope, tech stack). Read before any plan. |
| `specs/NNN-*/` | Spec Kit features: `spec.md`, then `plan.md`, `tasks.md`. |
| `data/hisn_almuslim.json` | Hisn al-Muslim: 132 chapters, 267 adhkar, final text. Do not edit text in code. |
| `data/azkar_notifications.json` | 31 adhkar used for reminder notifications, each quoted exactly with its `hisn_number`. |
| `data/hadith_of_day.json` | 365 hadiths, one per day of the year (Jan 1 = day 1; Feb 29 uses day 365), matn only with source. |
| `assets/adhan/` | The owner's own adhan recordings: `adhan_1/2/3.m4a` and `adhan_fajr.m4a` (has «الصلاة خير من النوم»). |
| `assets/icon/taha-icon.svg` | App icon (calligraphy «طه» by the owner). |
| `src/` | App code (TypeScript): `navigation/`, `screens/`, `ui/` (AppText, icons, controls), `theme/`, `settings/` (MMKV store), `crash/` (the only module that may import Firebase), `config/buildFlags.ts` (generated, not in git). Tests in `tests/`. |
| `android/` | Native Android project (`app.taha.quran`): RTL forced, fonts, launch screen, adaptive icon. |
| `scripts/` | `fetch-fonts.sh` (pinned fonts + checksums), `gen-icons.js` (icon and launch screen assets), `gen-build-flags.js` (writes `src/config/buildFlags.ts`). |
| `licenses/` | Licenses of bundled third-party content (fonts now; more with later features). |
| `.github/workflows/android.yml` | CI: typecheck, lint, tests, then a debug-signed test APK for every push (artifact `taha-<branch>-<sha7>`). Crashlytics only when the `GOOGLE_SERVICES_JSON` secret is set. |

Not in the repo yet: the 17 hadith books (≈71 MB of diacritized text). They get a build script in
the hadith feature. The Quran text, mushaf font, page data and city list also arrive with their
features.

## How we work (Spec Kit)

One feature at a time: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement`,
each on its own branch `NNN-short-name`. The owner installs and tries each feature on a phone before
it is merged. Spec Kit commands live in `.claude/skills/` (unzip `claude-skills.zip` here if missing).

Agreed feature order:

The app ships in 3 releases (section «خطة الإصدارات» in the claude.ai spec).

0. Constitution (done)

Release 1 (no server):

1. App shell — implemented on `001-app-shell`; waiting for the owner's phone check before merge
2. First run — spec, plan and tasks written; next step is `/speckit-implement`
3. Prayer times & qibla
4. Adhan
5. Mushaf & bookmarks
6. Adhkar, Hisn al-Muslim & sebha
7. Adhkar notifications
8. Settings & About

Release 2:

9. Listening & downloads
10. Share as image

Release 3:

11. Hadith books & hadith of the day
12. Content updates
13. Backend & dashboard (to be decided)

## Fixed technical decisions

- React Native bare (no Expo), TypeScript strict, Android 8.0+ (API 26), portrait only.
- Package name `app.taha.quran` (never changes after first upload).
- No search anywhere in v1 except filtering the city list.
- App text ignores system font scale in v1 (the mushaf page has its own zoom).
- `allowBackup="false"`; Release 1 network: Crashlytics only. Later releases add mp3quran.net
  audio (R2) and our content-update URL (R3).
- Public URLs (privacy policy, content file, dashboard) on the free MonsterASP subdomain.
- Open data issues kept for phase 2: Hisn takhrij of adhkar 75 and 76; diacritics in 98
  («نَبَيِّنَا») and 136 («بِفَضْلِكِ»); the same two typos in notification items 16 and 28.
