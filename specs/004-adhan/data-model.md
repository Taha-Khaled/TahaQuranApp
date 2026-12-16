# Data Model: Adhan

All data stays on the phone (FR-032). JS data lives in the existing MMKV `settings` record; the
native side keeps only the last plan.

## AppSettings (MMKV `settings`, extended)

New fields; each has a default and is checked on its own by `parseSettings` (an invalid field gets
its default, as in feature 3). `schemaVersion` stays 1.

| Field | Type | Default | Rule |
|---|---|---|---|
| `adhanBells` | `Record<PrayerKey, 'sound' \| 'silent'>` | all `'sound'` | five keys `fajr dhuhr asr maghrib isha`; a missing or invalid key gets `'sound'` (FR-017) |
| `adhanVoice` | `'adhan1' \| 'adhan2' \| 'adhan3' \| 'tone'` | `'adhan1'` | voice for Dhuhr–Isha; Fajr always uses `fajr` (FR-007, FR-018, FR-020) |
| `adhanGradual` | `boolean` | `true` | «علو الصوت يزيد بالتدريج» (FR-014, FR-021) |
| `adhanRespectSilent` | `boolean` | `true` | «احترم الوضع الصامت» (FR-011, FR-021) |
| `preAdhan` | `PreAdhan` | `{ mode: 'all', minutes: 10 }` | FR-023 |

```ts
type PreAdhanMinutes = 0 | 5 | 10 | 15 | 20 | 30;          // 0 = «مقفول»
type PreAdhan =
  | { mode: 'all'; minutes: PreAdhanMinutes }
  | { mode: 'each'; minutes: Record<PrayerKey, PreAdhanMinutes> };
```

- In the S28 draft, turning «مدة مختلفة لكل صلاة» on fills the five rows with the current single
  value; turning it off again goes back to that single value. Only «تم» saves.
- Settings value of the «التنبيه قبل الأذان» row: `'all'` → «مقفول» or «<n> دقايق/دقيقة»; `'each'`
  → «لكل صلاة» (FR-031).

## VoiceId and recordings

| VoiceId | Asset | Title | Line (S24) |
|---|---|---|---|
| `adhan1` | `adhan_1.m4a` | «الأذان ١» | «٣:٣٠ دقيقة» |
| `adhan2` | `adhan_2.m4a` | «الأذان ٢» | «٣:٠٠ دقايق» |
| `adhan3` | `adhan_3.m4a` | «الأذان ٣» | «٤:٢٠ دقيقة» |
| `tone` | phone's notification sound | «تنبيه بسيط» | «صوت الإشعارات العادي في موبايلك» |
| `fajr` | `adhan_fajr.m4a` | «أذان الفجر» | «٣:١٢ دقيقة · فيه «الصلاة خير من النوم»» |

## PlanEntry (built by `buildPlan`, stored natively as JSON)

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | `YYYYMMDD-<prayer>-<kind>`, unique and stable |
| `kind` | `'adhan' \| 'reminder'` | |
| `prayer` | `PrayerKey` | |
| `at` | `number` | epoch ms; always > `now` when built (FR-004) |
| `sound` | `'adhan' \| 'tone' \| 'silent'` | adhan: from bell and voice; reminder: always `'tone'` (the `pre_adhan` channel's sound) |
| `voice` | `VoiceId` | adhan only; `fajr` for Fajr |
| `gradual` | `boolean` | copied from settings |
| `respectSilent` | `boolean` | copied from settings |
| `title` | `string` | FR-024a, e.g. «حان الآن موعد صلاة العصر» / «العصر بعد ١٠ دقايق» |
| `body` | `string` | «٢:٣٦ م · القاهرة» / «اتوضا وجهّز نفسك للصلاة» |
| `screen` | `AdhanScreenData?` | adhan only |

```ts
type AdhanScreenData = {
  prayer: PrayerKey;          // picks the sky and the line (FR-010)
  name: string;               // «العصر» or «الجمعة»
  time: string;               // «٢:٣٦»
  suffix: string;             // «م»
  dateLine: string;           // «الأربعاء · ٢٩ جمادى الآخرة ١٤٤٨»
  place: string;              // «القاهرة»
  durationMs: number;         // length of the recording, for «كتم الصوت» (FR-012)
};
```

## Native store (`SharedPreferences` `taha_adhan`)

| Key | Content |
|---|---|
| `plan` | the last `PlanEntry[]` as JSON |
| `exact` | whether the plan was registered as exact (to rebuild when permission returns) |

The playing adhan (entry + start time + muted) is kept in memory by `AdhanService` only.

## SetupState (read each time, never stored)

```ts
type SetupState = {
  notifications: boolean;
  exactAlarms: boolean;
  fullScreen: boolean;
  battery: boolean;            // ignoring battery optimizations
  autostartAvailable: boolean; // S12 step 4 shown
};
// missing = count of false among the first four; complete = missing === 0 (FR-028)
```

## Banner (derived)

`adhanBanner(state, screen: 'home' | 'prayer')` →
`'notificationsOff' | 'exactAlarmsOff' | 'setupIncomplete' | null`, in that order; `setupIncomplete`
only on `'home'` (FR-030). Settings shows its own S11 banner when `missing > 0` (FR-028).

## State transitions: one adhan

```text
scheduled ──alarm──▶ decide ──late>10m──▶ dropped
                        ├─silent──▶ notification (no sound) ──▶ done
                        ├─tone────▶ notification + tone ──▶ done
                        └─adhan───▶ playing ──stop / swipe / call──▶ ended (screen closes)
                                      │  └─end of recording──────▶ ended
                                      └─mute──▶ muted ──recording end time──▶ ended
```
