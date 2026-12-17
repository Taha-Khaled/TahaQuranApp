import type { DayTimes } from '../prayer/times';
import {
  REMINDER_TYPES,
  THRICE_HOURS,
  isQuiet,
  type AdhkarReminders,
} from './settings';

/** spec FR-001–FR-004, FR-007; research R4. */
export type SlotKind = 'morning' | 'evening' | 'short';
export type Slot = { at: Date; kind: SlotKind };

const MINUTE_MS = 60 * 1000;

/** The whole hours of a day that get a short reminder, before the quiet hours. */
export function shortHours(settings: AdhkarReminders): number[] {
  switch (settings.frequency) {
    case 'hourly':
      return Array.from({ length: 24 }, (_, h) => h);
    case 'every2h':
      return Array.from({ length: 12 }, (_, i) => i * 2);
    case 'thrice':
      return [...THRICE_HOURS];
    case 'custom':
      return [...settings.customHours];
  }
}

function sameMinute(a: Date, b: Date): boolean {
  return (
    Math.floor(a.getTime() / MINUTE_MS) === Math.floor(b.getTime() / MINUTE_MS)
  );
}

/**
 * The reminders of one day, after `now`, sorted by time. Morning and evening come even inside the
 * quiet hours; a short reminder in the same minute as one of them is dropped.
 */
export function slotsForDay(
  day: DayTimes,
  settings: AdhkarReminders,
  now: Date,
): Slot[] {
  if (!settings.enabled) {
    return [];
  }
  const slots: Slot[] = [];
  if (settings.morningDelay !== null) {
    slots.push({
      at: new Date(day.fajr.getTime() + settings.morningDelay * MINUTE_MS),
      kind: 'morning',
    });
  }
  if (settings.eveningDelay !== null) {
    slots.push({
      at: new Date(day.asr.getTime() + settings.eveningDelay * MINUTE_MS),
      kind: 'evening',
    });
  }
  const anyType = REMINDER_TYPES.some(t => settings.types[t]);
  if (anyType) {
    const { year, month, day: d } = day.date;
    for (const hour of shortHours(settings)) {
      if (isQuiet(settings.quiet, hour)) {
        continue;
      }
      const at = new Date(year, month - 1, d, hour, 0, 0, 0);
      // A clock change can skip an hour (the Date moves to the next one): keep only real hours.
      if (at.getHours() !== hour) {
        continue;
      }
      if (slots.some(s => s.kind !== 'short' && sameMinute(s.at, at))) {
        continue;
      }
      slots.push({ at, kind: 'short' });
    }
  }
  return slots
    .filter(s => s.at.getTime() > now.getTime())
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}
