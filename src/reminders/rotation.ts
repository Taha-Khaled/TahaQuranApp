import { general, type GeneralItem } from '../adhkar/data';
import type { AdhkarReminders } from './settings';

/**
 * spec FR-005, research R3: the short reminders go through the 31 items in the list's order,
 * skipping the types that are off, starting after the last one shown and wrapping around.
 */
export function nextItems(
  lastId: number | null,
  types: AdhkarReminders['types'],
  count: number,
  items: readonly GeneralItem[] = general,
): GeneralItem[] {
  const enabled = items.filter(item => types[item.type]);
  if (enabled.length === 0 || count <= 0) {
    return [];
  }
  // Start after the last shown item's place in the whole list, so switching a type keeps the spot.
  const lastIndex =
    lastId === null ? -1 : items.findIndex(item => item.id === lastId);
  let start = enabled.findIndex(item => items.indexOf(item) > lastIndex);
  if (start < 0) {
    start = 0;
  }
  const out: GeneralItem[] = [];
  for (let i = 0; i < count; i++) {
    out.push(enabled[(start + i) % enabled.length]!);
  }
  return out;
}
