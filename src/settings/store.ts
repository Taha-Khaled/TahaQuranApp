import { useSyncExternalStore } from 'react';
import { Appearance as RNAppearance } from 'react-native';
import { createMMKV } from 'react-native-mmkv';
import { parseSettings, type AppSettings, type Appearance } from './settings';

/** contracts/settings-store.md: default MMKV instance, one JSON value under this key. */
const KEY = 'settings';

const storage = createMMKV();

function readStored(): string | undefined {
  try {
    return storage.getString(KEY);
  } catch {
    return undefined;
  }
}

// Synchronous read, so the first frame already has the user's theme (research R9).
let current: AppSettings = parseSettings(readStored());
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSettings(): AppSettings {
  return current;
}

export function useSettings(): AppSettings {
  return useSyncExternalStore(subscribe, getSettings, getSettings);
}

/**
 * Tells Android which night mode the app uses, so system bars and native dialogs follow
 * (research R7). Called once after the launch screen is hidden, and on every change.
 */
export function applyNativeAppearance(appearance: Appearance): void {
  RNAppearance.setColorScheme(appearance === 'auto' ? 'unspecified' : appearance);
}

/** Merges the patch, saves the whole object and notifies every screen in the same frame. */
export function updateSettings(patch: Partial<Omit<AppSettings, 'schemaVersion'>>): void {
  const next: AppSettings = { ...current, ...patch, schemaVersion: 1 };
  const appearanceChanged = next.appearance !== current.appearance;
  current = next;
  try {
    storage.set(KEY, JSON.stringify(next));
  } catch {
    // Keep the change for this session; a failed write must not crash the app (data-model.md).
  }
  listeners.forEach(listener => listener());
  if (appearanceChanged) {
    applyNativeAppearance(next.appearance);
  }
}
