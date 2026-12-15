# Contract: Settings store

Module `src/settings/`. Data shape and validation: [../data-model.md](../data-model.md).

```ts
type Appearance = 'auto' | 'light' | 'dark';

interface AppSettings {
  schemaVersion: 1;
  appearance: Appearance;
}

// Pure, never throws. Used at startup and in tests.
function parseSettings(raw: string | undefined): AppSettings;

// React access. Reading is synchronous; the first render already has the stored values.
function useSettings(): AppSettings;
function updateSettings(patch: Partial<Omit<AppSettings, 'schemaVersion'>>): void;
```

## Behavior

- Storage: MMKV, default instance, key `settings`, value `JSON.stringify(AppSettings)`.
- `updateSettings` merges the patch, writes the whole object, and notifies every `useSettings`
  subscriber in the same frame.
- When `appearance` changes, `updateSettings` also calls React Native's
  `Appearance.setColorScheme` (`auto` → `'unspecified'`), so system bars and native dialogs follow.
  At startup the same call is made once, after the launch screen is hidden (the launch screen
  itself always follows the phone's mode).
- Nothing in this store is sent off the device or included in crash reports.
- Adding a field later: add it to `AppSettings` with a default, add its check to `parseSettings`,
  add a test. No migration needed for added fields.
