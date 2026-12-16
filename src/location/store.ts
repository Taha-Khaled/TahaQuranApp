import { useSyncExternalStore } from 'react';
import { createMMKV } from 'react-native-mmkv';
import { parseLocation, type SavedLocation } from './location';

/** contracts/location-store.md: default MMKV instance, one JSON value under this key. */
const KEY = 'location';

const storage = createMMKV();

function readStored(): string | undefined {
  try {
    return storage.getString(KEY);
  } catch {
    return undefined;
  }
}

// Synchronous read, so the first screen is known before the first frame (FR-001).
let current: SavedLocation | null = parseLocation(readStored());
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSavedLocation(): SavedLocation | null {
  return current;
}

export function useSavedLocation(): SavedLocation | null {
  return useSyncExternalStore(subscribe, getSavedLocation, getSavedLocation);
}

/** Saves the user's location. A failed write keeps it for this session (data-model.md). */
export function saveLocation(
  location: Omit<SavedLocation, 'schemaVersion' | 'savedAt'>,
): SavedLocation {
  const next: SavedLocation = {
    ...location,
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
  };
  current = next;
  try {
    storage.set(KEY, JSON.stringify(next));
  } catch {
    // Keep it in memory; first run shows again next launch.
  }
  listeners.forEach(listener => listener());
  return next;
}
