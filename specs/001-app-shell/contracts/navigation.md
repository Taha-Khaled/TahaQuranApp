# Contract: Navigation

What later features can rely on. Route names are the contract; screen internals are not.

## Route tree

```text
Root (native stack, no header)
├── Tabs (bottom tabs, backBehavior = initialRoute, initial = Home)
│   ├── Home      «الرئيسية»   icon home
│   ├── Quran     «القرآن»     icon book
│   ├── Prayer    «المواقيت»   icon clock
│   └── Adhkar    «الأذكار»    icon beads
└── Settings      «الإعدادات»  (opened from the gear on Home)
```

```ts
type TabParamList = { Home: undefined; Quran: undefined; Prayer: undefined; Adhkar: undefined };
type RootStackParamList = { Tabs: NavigatorScreenParams<TabParamList>; Settings: undefined };
```

## Rules

- Tab order comes only from `src/navigation/tabs.ts`. Order in the array = order from the right.
- Back button: on a tab other than Home → Home. On Home → leaves the app. On Settings (system back
  or the «رجوع» arrow at the top right) → the screen it was opened from.
- Active tab: color `primary`, label weight 600, `accessibilityState={{ selected: true }}`.
  Inactive: color `nav`, weight 400.
- Every tab item and the gear button are at least 48×48dp and have an Arabic
  `accessibilityLabel` (the tab label; the gear: «الإعدادات»).
- Later features add stack screens to `RootStackParamList` (e.g. city picker, mushaf page). They
  do not add tabs, except feature 11 (release 3), which adds `Hadith` between `Prayer` and `Adhkar`.
- First run (feature 2) puts its screens before `Tabs` in the root stack; this feature always
  starts on `Tabs/Home`.
