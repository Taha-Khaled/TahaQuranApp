# Data model: Adhkar reminders, Settings & About

## AdhkarReminders (in the MMKV settings record, `AppSettings.adhkarReminders`)

| Field | Type | Default | Rule |
|---|---|---|---|
| `enabled` | boolean | `true` | Master switch «تذكير بالأذكار» (FR-007) |
| `frequency` | `'hourly' \| 'every2h' \| 'thrice' \| 'custom'` | `'thrice'` | FR-003 |
| `customHours` | number[] (0–23, unique, sorted) | `[10, 15, 20]` | 1–5 items; used when `frequency = 'custom'` |
| `types` | `{ general, tasbih, istighfar, salawat: boolean }` | `true, true, true, false` | FR-005 |
| `morningDelay` | `15 \| 30 \| 60 \| 90 \| 120 \| null` | `30` | minutes after Fajr; `null` = off |
| `eveningDelay` | same | `30` | minutes after Asr |
| `quiet` | `{ enabled: boolean, from: number, to: number }` | `{ true, 23, 6 }` | hours 0–23, `from ≠ to`; silences short reminders only (FR-004) |

Parsing: a missing or invalid field takes its default; `customHours` is filtered to valid unique
hours, cut to 5, and reset to the default when empty.

Type keys map the `type` of `azkar_notifications.json`: «أذكار عامة» → `general`, «تسبيح وتحميد» →
`tasbih`, «استغفار» → `istighfar`, «الصلاة على النبي ﷺ» → `salawat`.

## PlanEntry, kind `'adhkar'` (extends feature 4's PlanEntry)

| Field | Value |
|---|---|
| `id` | `adhkar-<yyyymmdd>-<hhmm>-<m\|e\|s>` |
| `kind` | `'adhkar'` |
| `at` | epoch ms |
| `title` | morning «أذكار الصباح», evening «أذكار المساء», short: the reminder text exactly |
| `body` | «٢٣ ذكر», «٢١ ذكر», or «حصن المسلم · N» (N = `hisn_number`, Arabic-Indic) |
| `open` | `'adhkar:morning' \| 'adhkar:evening' \| 'adhkar:general:<id>'` |
| `reminderId` | 1–31 for a short reminder, absent otherwise |
| `prayer` | optional: absent on every adhkar entry (`PlanEntry.prayer` becomes optional in TS; Kotlin reads it with a default) |
| `sound`, `voice`, `gradual`, `respectSilent` | `'tone'`, `'adhan1'`, `false`, `true`; unused by the adhkar fire path |

The adhan's entries and their order are unchanged; adhkar entries follow them in the list.

## Last shown reminder (native, SharedPreferences `taha_adhan`, key `adhkarLast`)

`{ id: 1–31, at: epoch ms }`, written when a short reminder is shown; read by
`getLastAdhkarShown()`; absent → rotation starts at the first enabled item.

## AboutData (`src/about/data/about.json`, generated)

- `version`: 1
- `policy`: `{ updated: string, blocks: Block[] }`; `Block` = `{ h: 1|2|3, text }` | `{ p: Span[] }`
  | `{ ul: Span[][] }` | `{ table: { head: string[], rows: string[][] } }`; `Span` = `{ text, bold? }`
- `sources`: `{ use, name, license, licenseIds: string[] }[]` (8, FR-021 order)
- `licenses`: `{ id, title, kind: 'content' | 'font' | 'js' | 'android', text }[]`
