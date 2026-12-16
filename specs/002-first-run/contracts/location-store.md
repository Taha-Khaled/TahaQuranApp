# Contract: Location store

Module `src/location/`. Shape and validation: [../data-model.md](../data-model.md) (SavedLocation).

```ts
type LocationSource = 'gps' | 'picker';

interface SavedLocation {
  schemaVersion: 1;
  latitude: number;
  longitude: number;
  placeName: string;
  countryCode: string;
  countryName: string;
  source: LocationSource;
  savedAt: string;
}

// Pure, never throws. null = no valid location (first run not finished).
function parseLocation(raw: string | undefined): SavedLocation | null;

// Synchronous; the first render already knows whether first run is needed.
function getSavedLocation(): SavedLocation | null;
function useSavedLocation(): SavedLocation | null;
function saveLocation(location: Omit<SavedLocation, 'schemaVersion' | 'savedAt'>): void;
```

## Behavior

- Storage: MMKV, default instance, key `location`, value `JSON.stringify(SavedLocation)`.
- `saveLocation` writes the whole object and notifies `useSavedLocation` subscribers. A failed
  write keeps the value in memory for this session.
- Later features (prayer times, qibla) read it with `getSavedLocation()` / `useSavedLocation()`.
  Feature 3 adds refreshing the GPS position on app open, and the «احفظ» picker mode writes it
  again through `saveLocation`.
- Never sent off the device, never put in crash reports.
