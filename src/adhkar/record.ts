import { LIST_KEYS, type ListKey, type SequencePlace } from './data';
import type { Period } from './period';

/** specs/006-adhkar/data-model.md «User data»: MMKV record `adhkar`, on the phone only. */
export type CounterSet = {
  changedAt: number;
  /** By `itemKey`: the item `id` in «عامة», the dhikr number everywhere else. */
  counts: Record<string, number>;
};
export type SequenceState = { changedAt: number; step: number; count: number };
export type SebhaState = {
  changedAt: number;
  selected: number;
  counts: number[];
  total: number;
};
export type Favorite = { number: number; addedAt: number };

/** A tab of the adhkar screen, or a Hisn chapter (S35). */
export type Place = ListKey | 'chapter';

export type AdhkarRecord = {
  lists: Partial<Record<ListKey, CounterSet>>;
  chapters: CounterSet | null;
  sequences: Partial<Record<SequencePlace, SequenceState>>;
  sebha: SebhaState | null;
  /** Newest first, one per dhikr. */
  favorites: Favorite[];
};

export const SEQUENCE_PLACES: readonly SequencePlace[] = [
  'afterPrayer:69',
  'sleep:106',
  'chapter:69',
  'chapter:106',
];

export const SEBHA_ROUND = 33;
export const SEBHA_PHRASES = 4;

export const emptyRecord = (): AdhkarRecord => ({
  lists: {},
  chapters: null,
  sequences: {},
  sebha: null,
  favorites: [],
});

export const emptySebha = (): SebhaState => ({
  changedAt: 0,
  selected: 0,
  counts: [0, 0, 0, 0],
  total: 0,
});

/** research R4: «بعد الصلاة» resets at every prayer time, everything else at Fajr. */
export function periodStart(
  place: Place | SequencePlace | 'sebha',
  period: Period,
): number {
  return place === 'afterPrayer' || place === 'afterPrayer:69'
    ? period.lastPrayer.at
    : period.dayStart;
}

/** A stored set counts only while it was changed in the current period. */
export function isCurrent(
  set: { changedAt: number } | null | undefined,
  start: number,
): boolean {
  return !!set && set.changedAt >= start;
}

/** The counts of a place for this period (expired sets read as zeros). */
export function countsOf(
  record: AdhkarRecord,
  place: Place,
  period: Period,
): Record<string, number> {
  const set = place === 'chapter' ? record.chapters : record.lists[place];
  return isCurrent(set, periodStart(place, period)) ? set!.counts : {};
}

export function sequenceOf(
  record: AdhkarRecord,
  place: SequencePlace,
  period: Period,
): { step: number; count: number } {
  const s = record.sequences[place];
  return isCurrent(s, periodStart(place, period))
    ? { step: s!.step, count: s!.count }
    : { step: 0, count: 0 };
}

export function sebhaOf(record: AdhkarRecord, period: Period): SebhaState {
  const s = record.sebha;
  if (!s) return emptySebha();
  // The selected phrase is a choice, not a counter: it survives Fajr.
  return isCurrent(s, period.dayStart)
    ? s
    : { ...emptySebha(), selected: s.selected };
}

const isTime = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function parseSet(v: unknown): CounterSet | null {
  if (!isObject(v) || !isTime(v.changedAt) || !isObject(v.counts)) return null;
  const counts: Record<string, number> = {};
  for (const [k, n] of Object.entries(v.counts)) {
    if (/^\d+$/.test(k) && isCount(n)) counts[k] = n;
  }
  return { changedAt: v.changedAt, counts };
}

function parseSequence(v: unknown): SequenceState | null {
  if (!isObject(v) || !isTime(v.changedAt)) return null;
  if (!isCount(v.step) || !isCount(v.count)) return null;
  return { changedAt: v.changedAt, step: v.step, count: v.count };
}

function parseSebha(v: unknown): SebhaState | null {
  if (!isObject(v) || !isTime(v.changedAt)) return null;
  const counts = Array.isArray(v.counts) ? v.counts : [];
  return {
    changedAt: v.changedAt,
    selected:
      isCount(v.selected) && v.selected < SEBHA_PHRASES ? v.selected : 0,
    counts: Array.from({ length: SEBHA_PHRASES }, (_, i) => {
      const n = counts[i];
      return isCount(n) && n <= SEBHA_ROUND ? n : 0;
    }),
    total: isCount(v.total) ? v.total : 0,
  };
}

/** Reads the stored JSON; anything unreadable falls back to the defaults (data-model.md). */
export function parseRecord(raw: string | undefined): AdhkarRecord {
  let value: unknown;
  try {
    value = raw === undefined ? undefined : JSON.parse(raw);
  } catch {
    value = undefined;
  }
  const record = emptyRecord();
  if (!isObject(value)) return record;
  if (isObject(value.lists)) {
    for (const key of LIST_KEYS) {
      const set = parseSet(value.lists[key]);
      if (set) record.lists[key] = set;
    }
  }
  record.chapters = parseSet(value.chapters);
  if (isObject(value.sequences)) {
    for (const place of SEQUENCE_PLACES) {
      const s = parseSequence(value.sequences[place]);
      if (s) record.sequences[place] = s;
    }
  }
  record.sebha = parseSebha(value.sebha);
  if (Array.isArray(value.favorites)) {
    const seen = new Set<number>();
    for (const f of value.favorites) {
      if (!isObject(f)) continue;
      const n = f.number;
      if (!isCount(n) || n < 1 || n > 267 || seen.has(n)) continue;
      if (!isTime(f.addedAt)) continue;
      seen.add(n);
      record.favorites.push({ number: n, addedAt: f.addedAt });
    }
    record.favorites.sort((a, b) => b.addedAt - a.addedAt);
  }
  return record;
}
