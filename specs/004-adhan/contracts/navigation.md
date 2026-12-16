# Contract: Navigation (changes from feature 3)

```text
MainActivity
Root (native stack)
├── Welcome, LocationPermission           feature 2 (three dots now)
├── PickCountry, PickPlace                features 2–3
├── AdhanSetup    S22, new: third first-run step
├── Tabs
│   ├── Home                              + adhan banner (FR-030)
│   ├── Quran
│   ├── Prayer (stack)
│   │   ├── PrayerTimes   S04             + bells, banner, reminder footer
│   │   └── Qibla         S05
│   └── Adhkar
├── Settings                              + S11 banner, «صوت الأذان», «التنبيه قبل الأذان» (S28 sheet)
├── Battery       S12, new
└── AdhanVoice    S24, new

AdhanActivity (own task, over the lock screen)
└── TahaAdhan     S15, the only screen; no navigator
```

```ts
type RootStackParamList = {
  Welcome: undefined;
  LocationPermission: undefined;
  PickCountry: { reason?: PickReason; mode?: PickerMode } | undefined;
  PickPlace: { countryCode: string; mode?: PickerMode };
  AdhanSetup: undefined;
  Tabs: NavigatorScreenParams<TabParamList>;
  Settings: undefined;
  Battery: undefined;
  AdhanVoice: undefined;
};
```

## Rules

- First run: location found (S21) or place chosen in `firstRun` mode → `navigate('AdhanSetup')`
  (no longer reset to `Tabs`). Back from S22 returns to the previous first-run screen.
- S22 «خلصت» and «بعدين، فكّرني من الرئيسية» → `reset` to `Tabs` (first run can't be reached by
  back). S22 «غيّر» → `AdhanVoice`; back returns to S22.
- Home setup banner, Settings S11 banner → `Battery`.
- Exact-alarm banner (Home, S04) «افتح الإعدادات» → the phone's exact-alarm page (native); S31
  banner «افتح الإعدادات» → the app's notification settings (native). No app route.
- Settings «صوت الأذان» → `AdhanVoice`; «التنبيه قبل الأذان» → S28 sheet over Settings.
- Reminder notification tap → `MainActivity`, then `Tabs` › `Prayer` › `PrayerTimes`
  (FR-024). The adhan notification tap → `AdhanActivity` while the adhan is on; after it ended,
  the same tap opens `PrayerTimes`.
- Deep open from a notification: native puts `open: 'prayer'` on the intent; JS reads it with
  `TahaAdhan.takeOpenRequest()` on start and on the `onOpenRequest` event, then navigates. During
  first run (no saved location) it is ignored.
- `AdhanActivity` closes itself (`finishAndRemoveTask`) on stop or end; the user is back where
  they were (FR-012).
