import { isValidRef, type AyahRef } from './meta';

/** data-model.md «User data» (MMKV record `mushaf`, on the phone only). */
export type Bookmark = AyahRef & { addedAt: number };

export type MushafRecord = {
  size: number;
  position: AyahRef | null;
  /** Newest first, at most one per ayah. */
  bookmarks: Bookmark[];
};

export const DEFAULT_SIZE = 26;
export const MIN_SIZE = 18;
export const MAX_SIZE = 44;
export const SIZE_STEP = 2;

export const DEFAULT_RECORD: MushafRecord = {
  size: DEFAULT_SIZE,
  position: null,
  bookmarks: [],
};

/** A stored size, or 26 when it is not an even number from 18 to 44 (FR-012). */
export function validSize(value: unknown): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_SIZE &&
    value <= MAX_SIZE &&
    value % SIZE_STEP === 0
    ? value
    : DEFAULT_SIZE;
}

/** A requested size, clamped to 18–44 and rounded down to even. */
export function clampSize(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_SIZE;
  const even = Math.floor(value / SIZE_STEP) * SIZE_STEP;
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, even));
}

const pickRef = (ref: AyahRef): AyahRef => ({
  surah: ref.surah,
  ayah: ref.ayah,
});

/** Reads the stored JSON; anything unreadable falls back to the defaults, bad refs are dropped. */
export function parseRecord(raw: string | undefined): MushafRecord {
  let value: unknown;
  try {
    value = raw === undefined ? undefined : JSON.parse(raw);
  } catch {
    value = undefined;
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ...DEFAULT_RECORD, bookmarks: [] };
  }
  const v = value as Record<string, unknown>;
  const seen = new Set<string>();
  const bookmarks: Bookmark[] = [];
  if (Array.isArray(v.bookmarks)) {
    for (const b of v.bookmarks) {
      if (!isValidRef(b)) continue;
      const addedAt = (b as { addedAt?: unknown }).addedAt;
      if (typeof addedAt !== 'number' || !Number.isFinite(addedAt)) continue;
      const key = `${b.surah}:${b.ayah}`;
      if (seen.has(key)) continue;
      seen.add(key);
      bookmarks.push({ ...pickRef(b), addedAt });
    }
  }
  bookmarks.sort((a, b) => b.addedAt - a.addedAt);
  return {
    size: validSize(v.size),
    position: isValidRef(v.position) ? pickRef(v.position) : null,
    bookmarks,
  };
}
