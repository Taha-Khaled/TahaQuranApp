# Contract: Native module `TahaLocation`

Kotlin TurboModule in `android/app/src/main/java/app/taha/quran/location/`, typed spec in
`src/location/NativeTahaLocation.ts`. Used only by `src/location/locate.ts`.

```ts
interface Position { latitude: number; longitude: number; accuracy: number }

interface Spec extends TurboModule {
  isLocationEnabled(): boolean;
  // Rejects with code 'UNAVAILABLE' (location off, no usable provider, no permission)
  // or 'TIMEOUT' (no fix within timeoutMs).
  getCurrentPosition(timeoutMs: number): Promise<Position>;
  // Stops the request in progress; its promise rejects with 'TIMEOUT'. Safe when none.
  cancelCurrentPosition(): void;
}
```

## Rules

- Never asks for permission itself (JS does, with `PermissionsAndroid`), never runs in the
  background, never keeps listening after the promise settles.
- Provider order: `fused` (Android 12+), `network`, then `gps` (only with the fine permission).
  A provider that gives no fix hands over to the next one; none left → `UNAVAILABLE`.
- Every request settles exactly once. JS (`locate.ts`) also enforces the 15 s limit with its own
  timer and calls `cancelCurrentPosition`, so a provider that never answers cannot leave the
  screen on «بندوّر على موقعك…» (fix/location-timeout).
- A last known fix younger than 10 minutes, from any provider including `passive`, resolves at once.
- No Google Play services dependency.
