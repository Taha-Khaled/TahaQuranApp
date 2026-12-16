import { useSyncExternalStore } from 'react';
import { createMMKV } from 'react-native-mmkv';
import {
  dhikr,
  generalItem,
  sequence,
  sequenceNumberOf,
  type SequencePlace,
} from './data';
import type { Period } from './period';
import { periodAt } from './periodAt';
import {
  countsOf,
  emptySebha,
  parseRecord,
  sebhaOf,
  sequenceOf,
  SEBHA_PHRASES,
  SEBHA_ROUND,
  type AdhkarRecord,
  type Place,
} from './record';

/** contracts/navigation.md «Store». One JSON value under this key, on the phone only. */
const KEY = 'adhkar';

const storage = createMMKV();

function readStored(): string | undefined {
  try {
    return storage.getString(KEY);
  } catch {
    return undefined;
  }
}

let current: AdhkarRecord = parseRecord(readStored());
const listeners = new Set<() => void>();

/** Synchronous on every tap, so fast taps are never lost (research R5, SC-002). */
function write(next: AdhkarRecord): void {
  current = next;
  try {
    storage.set(KEY, JSON.stringify(next));
  } catch {
    // Keep the change for this session; a failed write must not stop counting.
  }
  listeners.forEach(listener => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The stored record. Read it through `countsOf`, `sequenceOf`, `sebhaOf` with the period. */
export function getAdhkar(): AdhkarRecord {
  return current;
}

export function useAdhkar(): AdhkarRecord {
  return useSyncExternalStore(subscribe, getAdhkar, getAdhkar);
}

/** The count of an item: from Hisn, also for «عامة» (data-model.md `general[].count`). */
export function itemCount(place: Place, itemKey: number): number {
  return place === 'general'
    ? generalItem(itemKey)?.count ?? 1
    : dhikr(itemKey).count;
}

function withCounts(
  place: Place,
  counts: Record<string, number>,
  changedAt: number,
): AdhkarRecord {
  const set = { changedAt, counts };
  return place === 'chapter'
    ? { ...current, chapters: set }
    : { ...current, lists: { ...current.lists, [place]: set } };
}

/** +1 up to the item's count (FR-007). A write to an expired set starts from zeros. */
export function countDhikr(
  place: Place,
  itemKey: number,
  now: Date = new Date(),
  period: Period = periodAt(now),
): 'counted' | 'completed' | 'full' {
  const counts = countsOf(current, place, period);
  const count = itemCount(place, itemKey);
  const done = counts[String(itemKey)] ?? 0;
  if (done >= count) return 'full';
  write(
    withCounts(
      place,
      { ...counts, [String(itemKey)]: done + 1 },
      now.getTime(),
    ),
  );
  return done + 1 === count ? 'completed' : 'counted';
}

export function resetDhikr(
  place: Place,
  itemKey: number,
  now: Date = new Date(),
  period: Period = periodAt(now),
): void {
  const counts = { ...countsOf(current, place, period) };
  delete counts[String(itemKey)];
  write(withCounts(place, counts, now.getTime()));
}

/** Adds one sebha tap to today's total (FR-014: free and order mode). */
function addToTotal(record: AdhkarRecord, now: Date, period: Period) {
  const sebha = sebhaOf(record, period);
  return { ...sebha, changedAt: now.getTime(), total: sebha.total + 1 };
}

/**
 * Order mode (FR-015, data-model.md «State transitions»): the step's count grows to its target,
 * then the next step starts at 0; after the last target the sequence is done.
 */
export function advanceSequence(
  place: SequencePlace,
  now: Date = new Date(),
  period: Period = periodAt(now),
): 'counted' | 'step' | 'done' {
  const steps = sequence(sequenceNumberOf(place))?.steps ?? [];
  const state = sequenceOf(current, place, period);
  if (state.step >= steps.length) return 'done';
  const target = steps[state.step]!.target;
  const count = state.count + 1;
  const reached = count >= target;
  const next = reached
    ? { step: state.step + 1, count: 0 }
    : { step: state.step, count };
  write({
    ...current,
    sequences: {
      ...current.sequences,
      [place]: { changedAt: now.getTime(), ...next },
    },
    sebha: addToTotal(current, now, period),
  });
  if (!reached) return 'counted';
  return next.step >= steps.length ? 'done' : 'step';
}

/** «ابدأ من الأول»: every step back to 0. */
export function restartSequence(
  place: SequencePlace,
  now: Date = new Date(),
): void {
  write({
    ...current,
    sequences: {
      ...current.sequences,
      [place]: { changedAt: now.getTime(), step: 0, count: 0 },
    },
  });
}

/** FR-013: 33 gives a round; the next tap starts again at 1. Every tap adds to the total. */
export function sebhaTap(
  now: Date = new Date(),
  period: Period = periodAt(now),
): 'counted' | 'round' {
  const sebha = sebhaOf(current, period);
  const old = sebha.counts[sebha.selected] ?? 0;
  const n = old >= SEBHA_ROUND ? 1 : old + 1;
  const counts = sebha.counts.slice();
  counts[sebha.selected] = n;
  write({
    ...current,
    sebha: {
      ...sebha,
      changedAt: now.getTime(),
      counts,
      total: sebha.total + 1,
    },
  });
  return n === SEBHA_ROUND ? 'round' : 'counted';
}

/** «تصفير»: only the current dhikr's counter; the total stays (FR-014). */
export function sebhaReset(
  now: Date = new Date(),
  period: Period = periodAt(now),
): void {
  const sebha = sebhaOf(current, period);
  const counts = sebha.counts.slice();
  counts[sebha.selected] = 0;
  write({
    ...current,
    sebha: { ...sebha, changedAt: now.getTime(), counts },
  });
}

export function sebhaSelect(
  index: number,
  now: Date = new Date(),
  period: Period = periodAt(now),
): void {
  if (index < 0 || index >= SEBHA_PHRASES) return;
  const sebha = current.sebha ? sebhaOf(current, period) : emptySebha();
  if (sebha.selected === index && current.sebha) return;
  write({ ...current, sebha: { ...sebha, selected: index } });
}

export function isFavorite(record: AdhkarRecord, number: number): boolean {
  return record.favorites.some(f => f.number === number);
}

/** FR-019: one favorite per dhikr, the same in every place; newest first. */
export function toggleFavorite(
  number: number,
  now: Date = new Date(),
): 'added' | 'removed' {
  if (isFavorite(current, number)) {
    write({
      ...current,
      favorites: current.favorites.filter(f => f.number !== number),
    });
    return 'removed';
  }
  write({
    ...current,
    favorites: [{ number, addedAt: now.getTime() }, ...current.favorites],
  });
  return 'added';
}

/** Tests: read the stored record again, as a new launch would. */
export function reloadForTests(): void {
  current = parseRecord(readStored());
}
