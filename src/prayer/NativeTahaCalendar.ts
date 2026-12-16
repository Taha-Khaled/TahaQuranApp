import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/** contracts/native-calendar.md. Implemented in Kotlin (TahaCalendarModule). */
export type HijriDate = { year: number; month: number; day: number };

export interface Spec extends TurboModule {
  /** Gregorian civil date (month 1–12) → Umm al-Qura Hijri date (month 1–12). */
  hijriDate(year: number, month: number, day: number): HijriDate;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaCalendar');
