# Data Model: Adhkar, Hisn al-Muslim & sebha

## Hand-written input: `data/hisn-groups.json`

| Field | Type | Rules |
|---|---|---|
| `groups[]` | array of 16 | S34 order |
| `groups[].name` | string | the design's name, e.g. «الأولاد والمرض» |
| `groups[].chapters` | number[] | chapter numbers in book order; length = the design's count |
| `chips[]` | array of 6 | `{ label, chapter }`: «الصباح والمساء» 27, «النوم» 28, «بعد الصلاة» 25, «الاستخارة» 26, «الكرب» 35, «السفر» 96 |

Build checks: every chapter 1–132 in exactly one group; counts 11, 4, 13, 5, 9, 4, 7, 7, 7, 9, 9,
16, 11, 7, 9, 4.

## Generated: `src/adhkar/data/adhkar.json` (by `scripts/build-adhkar.js`; never edit by hand)

| Field | Type | Rules |
|---|---|---|
| `adhkar[]` | 267 items | index = number − 1 |
| `adhkar[].number` | 1–267 | |
| `adhkar[].chapter` | 1–132 | |
| `adhkar[].text` | string | byte-identical to `data/hisn_almuslim.json` |
| `adhkar[].count` | integer ≥ 1 | from the source |
| `adhkar[].reference` | string | from the source, shown under «الفضل والتخريج» |
| `chapters[]` | 132 items | `{ number, name, adhkar: number[] }` |
| `groups[]`, `chips[]` | | copied from `data/hisn-groups.json` |
| `lists.morning` | number[23] | chapter 27 without 97 |
| `lists.evening` | number[21] | chapter 27 without 93, 94, 95 |
| `lists.afterPrayer` | number[8] | 66–73 |
| `lists.sleep` | number[13] | 99–111 |
| `general[]` | 31 items | `{ id, text, hisnNumber, count }`; `text` byte-identical to `data/azkar_notifications.json`, `count` = `adhkar[hisnNumber-1].count` |
| `prayerOnly` | object | `{ "72": ["fajr","maghrib"], "73": ["fajr"] }` with labels «بعد الفجر والمغرب», «بعد الفجر» |
| `sequences` | object | `69`: steps `[«سُبْحَانَ اللَّهِ» 33, «الْحَمْدُ لِلَّهِ» 33, «اللَّهُ أَكْبَرُ» 33, «لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ…» 1]`, title «تسبيح بعد الصلاة», line «٣٣ × ٣ وبعدها مرة»; `106`: `[33, 33, 34]`, title «تسبيح قبل النوم», line «٣٣ و٣٣ و٣٤» |
| `sourceSha256` | string | SHA-256 of `data/hisn_almuslim.json` the file was built from |

## Generated: `data/hisn-groups-report.md`

The owner's review copy: each group with its chapters (number, name, «ذكر واحد / ذكران / N أذكار»),
the chips, the list sizes, and the build checks. Never edited by hand.

## User data: MMKV record `adhkar` (on the phone only)

| Field | Type | Rules |
|---|---|---|
| `lists[key]` | `{ changedAt: number, counts: Record<number, number> }` | key `morning`, `evening`, `afterPrayer`, `sleep`, `general`; counts 0…count; for «عامة» the key is the item `id` |
| `chapters` | same shape | counts by dhikr number |
| `sequences[place]` | `{ changedAt, step: 0…n, count }` | place `afterPrayer:69`, `sleep:106`, `chapter:69`, `chapter:106` (one per place, like counters); `step = n` means done |
| `sebha` | `{ changedAt, selected: 0…3, counts: [n,n,n,n], total: number }` | counts 0…33 |
| `favorites` | `{ number, addedAt }[]` | newest first, one per dhikr |

**Validity (research R4)**: a set is read as zeros when `changedAt <` its period start (`dayStart`
for everything but «بعد الصلاة», `lastPrayer.at` for «بعد الصلاة» and `afterPrayer:69`). Any change
writes `changedAt = now`. Unknown or broken stored values read as defaults.

## State transitions

- Dhikr counter: `0 → 1 → … → count (تم)`; taps at `count` do nothing; reset → 0.
- Sequence: `(step, count)` grows to the step's target, then `step + 1, 0` with a long vibration;
  at the last target → done (the card shows «تم»); «ابدأ من الأول» → `(0, 0)`.
- Sebha: `counts[s]` 0 → 33 (long vibration) → next tap 1; every tap adds 1 to `total`; «تصفير» →
  `counts[s] = 0`.
- Morning/evening complete (every dhikr at its count) → S25 shown; «راجع» shows the list until the
  next change or reset.
