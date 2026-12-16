# Data Model: Prayer Times and Qibla

Only the settings fields are stored; everything else is computed.

## AppSettings (extended, MMKV key `settings`)

Feature 1's record, two new fields. `schemaVersion` stays 1: the new fields have defaults, so an
older record reads as "defaults" for them (research R6).

| Field | Type | Default | Rules |
|---|---|---|---|
| `appearance` | `'auto' \| 'light' \| 'dark'` | `'auto'` | feature 1 |
| `prayerMethod` | `'egyptian' \| 'ummAlQura' \| 'mwl' \| 'karachi' \| 'isna'` | `'egyptian'` | any other value → default |
| `asrMadhab` | `'jumhur' \| 'hanafi'` | `'jumhur'` | any other value → default |

- Written by «تم» in S26/S27 through `updateSettings`; read synchronously; every screen updates
  through `useSettings` (FR-018).

## Method (static table, `src/prayer/methods.ts`)

| id | Name (S26 / footer) | Short name (Settings row) | Region line (S26) | adhan |
|---|---|---|---|---|
| `egyptian` | الهيئة المصرية العامة للمساحة | الهيئة المصرية | مصر · الافتراضي | `Egyptian()` |
| `ummAlQura` | أم القرى | أم القرى | السعودية | `UmmAlQura()`; Isha 120 min after Maghrib in Ramadan (FR-024) |
| `mwl` | رابطة العالم الإسلامي | رابطة العالم الإسلامي | أوروبا وأغلب الدول | `MuslimWorldLeague()` |
| `karachi` | جامعة العلوم الإسلامية بكراتشي | جامعة كراتشي | باكستان والهند وبنجلاديش | `Karachi()` |
| `isna` | الجمعية الإسلامية لأمريكا الشمالية | أمريكا الشمالية | أمريكا وكندا | `NorthAmerica()` |

Madhabs: `jumhur` «الجمهور» (line «الشافعي والمالكي والحنبلي · الافتراضي», `Madhab.Shafi`),
`hanafi` «الحنفي» (line «العصر بيتأخر شوية», `Madhab.Hanafi`).

## DayTimes (computed)

| Field | Type | Notes |
|---|---|---|
| `date` | `{ year, month, day }` | phone's local date |
| `fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib`, `isha` | `Date` | instants; shown in the phone's clock (FR-005) |
| `isFriday` | boolean | from `date`; Dhuhr label «الجمعة» (FR-004) |
| `hijri` | `{ year, month, day }` | Umm al-Qura from the phone (R3); added by `usePrayerDay`; `computeDay` reads only the month, and only for Umm al-Qura (FR-024) |

Prayer keys: `PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'`; `sunrise` is a row,
not a prayer. Label of `dhuhr`: «الجمعة» when `isFriday`, else «الظهر».

## NextPrayer (computed)

`{ key: PrayerKey, at: Date, isTomorrow: boolean, label: string }`: the first prayer with
`at > now` among today's five, else tomorrow's Fajr (`isTomorrow: true`). Ties (`at == now`)
count as passed.

## Qibla (computed)

`{ angle: number /* 0–360 from true north */, words: string }` from the saved location.
`aligned = |angleDiff(heading, angle)| ≤ 5`.

## Compass reading (stream, not stored)

`{ heading: number /* 0–360, true north */, accuracy: 'high' | 'medium' | 'low' | 'unreliable' }`.

## SavedLocation (feature 2, unchanged)

`source` decides the GPS refresh (FR-021). The «احفظ» picker writes it with `source: 'picker'`,
and «استخدم موقعي الحالي» with `source: 'gps'`. Refresh rule: only `gps`, permission already
granted, moved > 1 km, at most once per 5 minutes.
