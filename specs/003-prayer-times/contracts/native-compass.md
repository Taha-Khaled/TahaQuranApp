# Contract: Native module `TahaCompass`

Kotlin TurboModule in `android/app/src/main/java/app/taha/quran/compass/`, spec in
`src/qibla/NativeTahaCompass.ts`. Used only by `src/qibla/useHeading.ts`.

```ts
type HeadingEvent = { heading: number; accuracy: 'high' | 'medium' | 'low' | 'unreliable' };

interface Spec extends TurboModule {
  hasCompass(): boolean;
  start(latitude: number, longitude: number): void;   // idempotent
  stop(): void;                                        // idempotent
  readonly onHeading: EventEmitter<HeadingEvent>;
}
```

## Rules

- `heading`: degrees 0–360 clockwise from **true** north (magnetic azimuth + `GeomagneticField`
  declination for the given place), for a phone held flat in portrait.
- Sensor: `TYPE_ROTATION_VECTOR` when present, else accelerometer + magnetometer.
- At most one event per 50 ms. No events and no sensor listeners outside `start`…`stop`.
- `accuracy` reflects the magnetometer's last accuracy report.
- Never needs a permission; never touches the network.
