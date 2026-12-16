# Contract: Navigation (changes from features 1 and 2)

```text
Root (native stack)
├── Welcome, LocationPermission           feature 2
├── PickCountry   params { reason?, mode?: 'firstRun' | 'save' }
├── PickPlace     params { countryCode, mode?: 'firstRun' | 'save' }
├── Tabs
│   ├── Home
│   ├── Quran
│   ├── Prayer  (native stack, new)
│   │   ├── PrayerTimes   S04
│   │   └── Qibla         S05   params { from?: 'Home' }
│   └── Adhkar
└── Settings
```

```ts
type PrayerStackParamList = {
  PrayerTimes: undefined;
  Qibla: { from?: 'Home' } | undefined;
};
type TabParamList = {
  Home: undefined;
  Quran: undefined;
  Prayer: NavigatorScreenParams<PrayerStackParamList> | undefined;
  Adhkar: undefined;
};
```

## Rules

- Home card → `navigate('Prayer', { screen: 'PrayerTimes' })`.
- Home «القبلة» → `navigate('Prayer', { screen: 'Qibla', params: { from: 'Home' } })`. Back (arrow
  or system) from a Qibla opened from Home returns to Home and leaves the Prayer stack on
  `PrayerTimes`. From «اتجاه القبلة» on S04, back returns to S04.
- The tab bar stays visible on PrayerTimes and Qibla, with «المواقيت» active.
- S04 gear → `Settings`.
- S04 «تغيير المدينة» and Settings «الموقع» → `PickCountry { mode: 'save' }`.
- Save mode: step 2 «احفظ» saves and pops both picker routes; step 1 «استخدم موقعي الحالي» saves
  and pops one; back from step 1 pops with no change. The opener is on top again.
- First-run mode (feature 2) is unchanged: finishing resets to `Tabs`.
