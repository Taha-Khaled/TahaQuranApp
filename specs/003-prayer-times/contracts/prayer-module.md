# Contract: Prayer and qibla logic (`src/prayer/`, `src/qibla/`)

Pure TypeScript except `hijri.ts` (calls the native calendar), which `computeDay` uses only for
the Umm al-Qura Ramadan rule (FR-024); the call is synchronous and deterministic. Feature 4 schedules the adhan from
`computeDay`, so its output is the single source of prayer times.

```ts
type MethodId = 'egyptian' | 'ummAlQura' | 'mwl' | 'karachi' | 'isna';
type MadhabId = 'jumhur' | 'hanafi';
type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type LocalDate = { year: number; month: number; day: number };   // month 1–12

interface DayTimes {
  date: LocalDate;
  fajr: Date; sunrise: Date; dhuhr: Date; asr: Date; maghrib: Date; isha: Date;
  isFriday: boolean;
}

function computeDay(
  coords: { latitude: number; longitude: number },
  date: LocalDate,
  settings: { prayerMethod: MethodId; asrMadhab: MadhabId },
): DayTimes;

function localDateOf(now: Date): LocalDate;           // phone's local date
function addDays(date: LocalDate, days: number): LocalDate;

function nextPrayer(now: Date, today: DayTimes, tomorrow: DayTimes):
  { key: PrayerKey; at: Date; isTomorrow: boolean };
function prayerLabel(key: PrayerKey | 'sunrise', isFriday: boolean): string;
// الفجر، الشروق، الظهر/الجمعة، العصر، المغرب، العشاء

// format.ts (all output in Arabic digits)
function formatTime(at: Date, withSuffix: boolean): string;     // «٥:٠٧ ص» / «٥:٠٧»
function formatCountdown(ms: number): string;                    // «١:٢٤:٠٨»
function formatTimeLeft(ms: number): string;                     // «بعد ساعة و٢٤ دقيقة»
function formatGregorian(date: LocalDate): string;               // «الأربعاء ٩ ديسمبر ٢٠٢٦»
function formatHijri(h: LocalDate): string;                      // «٢٩ جمادى الآخرة ١٤٤٨»

// hijri.ts
function hijriDate(date: LocalDate): LocalDate;                  // Umm al-Qura, via TahaCalendar

// qibla/qibla.ts
function qiblaAngle(coords: { latitude: number; longitude: number }): number;   // 0–360, true north
function qiblaWords(angle: number): string;     // «من الشمال ناحية الجنوب الشرقي»
function angleDiff(a: number, b: number): number;   // signed, −180..180

// qibla/heading.ts
function smoothHeading(previous: number | null, reading: number, alpha?: number): number;
```

## Rules

- `computeDay` never returns an invalid `Date` (high-latitude rule, R1).
- With `ummAlQura`, `computeDay` reads the day's Hijri month through `hijriDate` and puts Isha
  120 min after Maghrib in Ramadan, 90 min otherwise (FR-024). Other methods never call it.
- Methods, madhabs and their Arabic names come only from `methods.ts`.
- Nothing here reads the clock; callers pass `now` (testable).
