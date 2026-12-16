# Contract: Native module `TahaCalendar`

Kotlin TurboModule in `android/app/src/main/java/app/taha/quran/calendar/`, spec in
`src/prayer/NativeTahaCalendar.ts`. Used only by `src/prayer/hijri.ts`.

```ts
interface Spec extends TurboModule {
  // Gregorian civil date (month 1–12) → Umm al-Qura Hijri date (month 1–12). Synchronous.
  hijriDate(year: number, month: number, day: number): { year: number; month: number; day: number };
}
```

## Rules

- Uses `android.icu.util.IslamicCalendar` with `CalculationType.ISLAMIC_UMALQURA`; no adjustment
  (FR-009). Pure: same input, same output.
- Jest mocks it with Node's `Intl` `islamic-umalqura` calendar.
