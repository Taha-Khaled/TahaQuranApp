# Contract: Adhan logic (`src/adhan/`)

Pure TypeScript unless noted. Nothing here reads the clock; callers pass `now`.

```ts
type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type VoiceId = 'adhan1' | 'adhan2' | 'adhan3' | 'tone' | 'fajr';

// plan.ts
const PLAN_DAYS = 7;
function buildPlan(
  now: Date,
  location: SavedLocation,
  settings: AppSettings,
): PlanEntry[];                                        // sorted by `at`, all > now
function buildTestEntry(now: Date, location: SavedLocation, settings: AppSettings): PlanEntry;
function reminderMinutes(pre: PreAdhan, prayer: PrayerKey): PreAdhanMinutes;

// copy.ts (owner-approved strings, FR-024a, FR-030, S22, S12, S24, S28, S31)
function adhanTitle(name: string): string;             // «حان الآن موعد صلاة العصر»
function adhanBody(time: string, place: string): string; // «٢:٣٦ م · القاهرة»
function reminderTitle(name: string, minutes: PreAdhanMinutes): string; // «العصر بعد ١٠ دقايق»
const REMINDER_BODY: string;                           // «اتوضا وجهّز نفسك للصلاة»
function minutesLabel(m: PreAdhanMinutes): string;     // «مقفول»، «٥ دقايق»، «١٠ دقايق»، «١٥ دقيقة»…
function preAdhanFooter(pre: PreAdhan): string;        // S04 footer's first part
function setupBannerLine(missing: number): string;     // Home: «الأذان ممكن ميوصلش في وقته. كمّل خطوتين في الإعدادات»
function settingsBannerLine(missing: number): string;  // S11: «فيه خطوتين ناقصين في إعدادات الموبايل»
// 1–4: «خطوة واحدة / خطوتين / ٣ خطوات / ٤ خطوات» and «خطوة واحدة ناقصة / خطوتين ناقصين / ٣ خطوات ناقصة / ٤ خطوات ناقصة»

// lines.ts (sacred text, constitution II; exact characters of FR-010)
const ADHAN_LINES: Record<PrayerKey, { text: string; source?: string }>;

// voices.ts
const VOICES: readonly { id: VoiceId; title: string; line: string; asset?: string; durationMs: number }[];

// banner.ts
function missingSteps(state: SetupState): number;      // of the four readable steps
function adhanBanner(state: SetupState, screen: 'home' | 'prayer'):
  'notificationsOff' | 'exactAlarmsOff' | 'setupIncomplete' | null;

// sync.ts (not pure: MMKV + native)
function replanNow(): Promise<void>;
function startAdhanSync(): () => void;                 // app start: replan, AppState, store listeners
```

## Rules

- `buildPlan` uses `computeDay` only (feature 3), so the adhan minute equals the minute shown on
  «المواقيت», including Umm al-Qura's 120-minute Isha in Ramadan.
- Friday naming comes from `prayerLabel(key, isFriday)` for both adhan and reminder.
- Reminder with minutes 0 → no entry. Reminder time in the past → no entry, even if the adhan is
  still ahead.
- Silent bell → adhan entry with `sound: 'silent'` (the notification still comes); reminders are
  not affected by the bell.
- Fajr entry: `voice: 'fajr'` and `sound: 'adhan'` even when the chosen voice is `tone`.
- Ids are `YYYYMMDD-<prayer>-<adhan|reminder>` from the prayer's local date.
