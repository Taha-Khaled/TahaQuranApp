# Contract: Navigation (changes from feature 1)

Feature 1's contract stays ([../../001-app-shell/contracts/navigation.md](../../001-app-shell/contracts/navigation.md)).
This feature adds four root-stack routes before `Tabs`.

```text
Root (native stack, no header)
├── Welcome              S20, initial route when no location is saved
├── LocationPermission   S21
├── PickCountry          picker step 1 (S17 style)   params { reason?: 'denied' | 'unavailable' }
├── PickPlace            picker step 2 (S17 style)   params { countryCode: string }
├── Tabs                 initial route when a location is saved
└── Settings
```

```ts
type RootStackParamList = {
  Welcome: undefined;
  LocationPermission: undefined;
  PickCountry: { reason?: 'denied' | 'unavailable' } | undefined;
  PickPlace: { countryCode: string };
  Tabs: NavigatorScreenParams<TabParamList>;
  Settings: undefined;
};
```

## Rules

- Initial route: `Tabs` if `getSavedLocation()` is not null, else `Welcome` (FR-001).
- Finishing first run: `navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] })`; back can never
  return to first-run screens.
- Back: `LocationPermission` → `Welcome`; `Welcome` → leaves the app; `PickPlace` → `PickCountry`
  (selection kept); `PickCountry` → the screen it was opened from.
- Feature 4 inserts the adhan setup route between the location step and `Tabs`.
- Features 3 and 8 open `PickCountry` in «احفظ» mode with their own params.
