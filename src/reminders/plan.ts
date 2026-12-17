import { listAdhkar } from '../adhkar/data';
import type { PlanEntry } from '../adhan/plan';
import { toArabicDigits } from '../lib/digits';
import type { SavedLocation } from '../location/location';
import {
  addDays,
  computeDay,
  localDateOf,
  type LocalDate,
} from '../prayer/times';
import type { AppSettings } from '../settings/settings';
import { nextItems } from './rotation';
import { slotsForDay, type Slot } from './slots';

/** Constitution III: adhkar notifications are planned 2 days ahead (today and tomorrow). */
export const ADHKAR_PLAN_DAYS = 2;

export const MORNING_TITLE = 'أذكار الصباح';
export const EVENING_TITLE = 'أذكار المساء';

/** «٢٣ ذكر», «٢١ ذكر»: the size of the list (counts from 11 use «ذكر»). */
function listBody(size: number): string {
  return `${toArabicDigits(size)} ذكر`;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function slotId(date: LocalDate, slot: Slot): string {
  const kind =
    slot.kind === 'morning' ? 'm' : slot.kind === 'evening' ? 'e' : 's';
  return `adhkar-${date.year}${pad(date.month)}${pad(date.day)}-${pad(
    slot.at.getHours(),
  )}${pad(slot.at.getMinutes())}-${kind}`;
}

function base(
  id: string,
  at: Date,
): Pick<
  PlanEntry,
  'id' | 'kind' | 'at' | 'sound' | 'voice' | 'gradual' | 'respectSilent'
> {
  return {
    id,
    kind: 'adhkar',
    at: at.getTime(),
    sound: 'tone',
    voice: 'adhan1',
    gradual: false,
    respectSilent: true,
  };
}

/**
 * spec FR-001–FR-007 (data-model.md «PlanEntry, kind 'adhkar'»): the adhkar reminders of today and
 * tomorrow after `now`. Short reminders take the next enabled adhkar after `lastShownId`, in time
 * order. No city → nothing (first run).
 */
export function buildAdhkarPlan(
  now: Date,
  location: SavedLocation | null,
  settings: AppSettings,
  lastShownId: number | null,
): PlanEntry[] {
  if (location === null) {
    return [];
  }
  const reminders = settings.adhkarReminders;
  const today = localDateOf(now);
  const slots: { date: LocalDate; slot: Slot }[] = [];
  for (let i = 0; i < ADHKAR_PLAN_DAYS; i++) {
    const date = addDays(today, i);
    const day = computeDay(location, date, settings);
    for (const slot of slotsForDay(day, reminders, now)) {
      slots.push({ date, slot });
    }
  }
  slots.sort((a, b) => a.slot.at.getTime() - b.slot.at.getTime());
  const shortCount = slots.filter(s => s.slot.kind === 'short').length;
  const items = nextItems(lastShownId, reminders.types, shortCount);
  let next = 0;
  const entries: PlanEntry[] = [];
  for (const { date, slot } of slots) {
    const id = slotId(date, slot);
    if (slot.kind === 'morning' || slot.kind === 'evening') {
      const morning = slot.kind === 'morning';
      entries.push({
        ...base(id, slot.at),
        title: morning ? MORNING_TITLE : EVENING_TITLE,
        body: listBody(
          morning ? listAdhkar('morning').length : listAdhkar('evening').length,
        ),
        open: morning ? 'adhkar:morning' : 'adhkar:evening',
      });
      continue;
    }
    const item = items[next];
    next += 1;
    if (!item) {
      continue;
    }
    entries.push({
      ...base(id, slot.at),
      title: item.text,
      body: `حصن المسلم · ${toArabicDigits(item.hisnNumber)}`,
      open: `adhkar:general:${item.id}`,
      reminderId: item.id,
    });
  }
  return entries;
}
