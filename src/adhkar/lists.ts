import {
  dhikr,
  general,
  isSequence,
  listAdhkar,
  prayerOnly,
  sequence,
  type ListKey,
  type SequencePlace,
} from './data';
import type { Period } from './period';
import { countsOf, sequenceOf, type AdhkarRecord } from './record';

/** One card of a tab (S09, S38). */
export type ListItem = {
  /** `itemKey` of data-model.md: the item id in «عامة», the dhikr number elsewhere. */
  itemKey: number;
  /** The Hisn number shown on the card. */
  number: number;
  text: string;
  count: number;
  done: number;
  /** 69/106 in their tab: counted in the sebha's order mode (FR-008). */
  sequencePlace?: SequencePlace;
  sequenceDone?: boolean;
  /** 72/73 outside their prayers (FR-009). */
  inactiveLabel?: string;
  /** At its count, or its sequence finished. */
  complete: boolean;
};

export const LIST_LABELS: Record<ListKey, string> = {
  morning: 'الصباح',
  evening: 'المساء',
  afterPrayer: 'بعد الصلاة',
  sleep: 'النوم',
  general: 'عامة',
};

function sequencePlaceOf(key: ListKey, n: number): SequencePlace | undefined {
  if (key === 'afterPrayer' && n === 69) return 'afterPrayer:69';
  if (key === 'sleep' && n === 106) return 'sleep:106';
  return undefined;
}

/** The cards of a tab for this period (FR-005, FR-008, FR-009). */
export function listItems(
  key: ListKey,
  record: AdhkarRecord,
  period: Period,
): ListItem[] {
  const counts = countsOf(record, key, period);
  if (key === 'general') {
    return general.map(g => {
      const done = counts[String(g.id)] ?? 0;
      return {
        itemKey: g.id,
        number: g.hisnNumber,
        text: g.text,
        count: g.count,
        done,
        complete: done >= g.count,
      };
    });
  }
  return listAdhkar(key).map(n => {
    const d = dhikr(n);
    const done = counts[String(n)] ?? 0;
    const place = isSequence(n) ? sequencePlaceOf(key, n) : undefined;
    if (place) {
      const steps = sequence(n)?.steps.length ?? 0;
      const finished = sequenceOf(record, place, period).step >= steps;
      return {
        itemKey: n,
        number: n,
        text: d.text,
        count: d.count,
        done,
        sequencePlace: place,
        sequenceDone: finished,
        complete: finished,
      };
    }
    const only = key === 'afterPrayer' ? prayerOnly(n) : null;
    const inactive =
      only && !only.prayers.includes(period.lastPrayer.key)
        ? only.label
        : undefined;
    return {
      itemKey: n,
      number: n,
      text: d.text,
      count: d.count,
      done,
      inactiveLabel: inactive,
      complete: done >= d.count,
    };
  });
}

/** «N من M»: inactive 72/73 are left out; a finished sequence counts as done (FR-008, FR-009). */
export function progress(items: readonly ListItem[]): {
  done: number;
  total: number;
} {
  const active = items.filter(i => !i.inactiveLabel);
  return {
    done: active.filter(i => i.complete).length,
    total: active.length,
  };
}
