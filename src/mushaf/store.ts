import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { createMMKV } from 'react-native-mmkv';
import { fromGlobal, toGlobal, type AyahRef } from './meta';
import { bookmarksOnPage } from './pages';
import { clampSize, parseRecord, type MushafRecord } from './record';

/** contracts/navigation.md «Store». One JSON value under this key, on the phone only (FR-025). */
const KEY = 'mushaf';
const POSITION_DELAY_MS = 500;

const storage = createMMKV();

function readStored(): string | undefined {
  try {
    return storage.getString(KEY);
  } catch {
    return undefined;
  }
}

let current: MushafRecord = parseRecord(readStored());
const listeners = new Set<() => void>();
let pendingPosition: AyahRef | null = null;
let positionTimer: ReturnType<typeof setTimeout> | null = null;

function write(next: MushafRecord): void {
  current = next;
  try {
    storage.set(KEY, JSON.stringify(next));
  } catch {
    // Keep the change for this session; a failed write must not crash the reader.
  }
  listeners.forEach(listener => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getMushaf(): MushafRecord {
  return current;
}

export function useMushaf(): MushafRecord {
  return useSyncExternalStore(subscribe, getMushaf, getMushaf);
}

/** FR-012: 18–44, even. */
export function setSize(next: number): void {
  const size = clampSize(next);
  if (size !== current.size) write({ ...current, size });
}

/** Writes a position saved by `savePosition` now (on app background and in tests). */
export function flushPosition(): void {
  if (positionTimer) {
    clearTimeout(positionTimer);
    positionTimer = null;
  }
  const ref = pendingPosition;
  pendingPosition = null;
  if (!ref) return;
  const old = current.position;
  if (old && old.surah === ref.surah && old.ayah === ref.ayah) return;
  write({ ...current, position: ref });
}

/** FR-015: the first ayah of the page on screen; written 500 ms after the last change. */
export function savePosition(ref: AyahRef): void {
  pendingPosition = { surah: ref.surah, ayah: ref.ayah };
  if (positionTimer) clearTimeout(positionTimer);
  positionTimer = setTimeout(flushPosition, POSITION_DELAY_MS);
}

/**
 * FR-021 (data-model.md «Bookmark toggle on a page»), with the two values of the last
 * `onPageChange`: no bookmark on the page → add the page's first ayah; otherwise remove them all.
 */
export function toggleBookmarkOnPage(
  firstAyah: number,
  nextFirstAyah: number,
  now: number = Date.now(),
): 'added' | 'removed' {
  const onPage = bookmarksOnPage(current.bookmarks, firstAyah, nextFirstAyah);
  if (onPage.length > 0) {
    write({
      ...current,
      bookmarks: current.bookmarks.filter(b => !onPage.includes(b)),
    });
    return 'removed';
  }
  const ref = fromGlobal(firstAyah);
  write({
    ...current,
    bookmarks: [{ ...ref, addedAt: now }, ...current.bookmarks],
  });
  return 'added';
}

/** «×» on S40. */
export function removeBookmark(ref: AyahRef): void {
  const g = toGlobal(ref);
  const bookmarks = current.bookmarks.filter(b => toGlobal(b) !== g);
  if (bookmarks.length !== current.bookmarks.length)
    write({ ...current, bookmarks });
}

/** Tests: read the stored record again, as a new launch would. */
export function reloadForTests(): void {
  pendingPosition = null;
  if (positionTimer) clearTimeout(positionTimer);
  positionTimer = null;
  current = parseRecord(readStored());
}

AppState.addEventListener('change', state => {
  if (state !== 'active') flushPosition();
});
