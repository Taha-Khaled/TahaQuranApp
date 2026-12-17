# Contract: navigation (feature 7)

## Root stack additions

| Route | Screen | From | Back |
|---|---|---|---|
| `AdhkarSettings` | S16 | bell on S09/S38; Settings «تكرار الأذكار», «لا تزعجني» | where it came from |
| `About` | S29/S36 | Settings «عن التطبيق والمصادر» | Settings |
| `PrivacyPolicy` | policy text | About «سياسة الخصوصية» | About |
| `Licenses` | full license texts | About «نص الرخص كاملة» | About |

## Adhkar stack change

`Adhkar: { tab?: ListKey; focus?: number } | undefined` — `focus` is a reminder id (1–31): with
`tab: 'general'` the list scrolls to that card and highlights it for 1.5 s, then the param is
cleared.

## Notification targets

| Target | Navigates to |
|---|---|
| `prayer` | `Tabs › Prayer › PrayerTimes` (feature 4, unchanged) |
| `adhkar:morning` | `Tabs › Adhkar › Adhkar { tab: 'morning' }` |
| `adhkar:evening` | `Tabs › Adhkar › Adhkar { tab: 'evening' }` |
| `adhkar:general:<id>` | `Tabs › Adhkar › Adhkar { tab: 'general', focus: id }` |

Ignored when no city is saved (first run) or the navigator is not ready, as today. An unknown id is
ignored.
