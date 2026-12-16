import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { missingSteps } from './banner';
import NativeTahaAdhan, { type SetupState } from './NativeTahaAdhan';

/**
 * The phone's adhan setup (research R8), read from the phone each time the app comes to the
 * front, since every step is granted in the phone's own settings. One shared copy for all
 * screens; `refreshSetupState` re-reads it at once.
 */
let current: SetupState = read();
const listeners = new Set<(previous: SetupState) => void>();

function read(): SetupState {
  try {
    return NativeTahaAdhan.getSetupState();
  } catch {
    return {
      notifications: true,
      exactAlarms: true,
      fullScreen: true,
      battery: true,
      autostartAvailable: false,
    };
  }
}

function same(a: SetupState, b: SetupState): boolean {
  return (
    a.notifications === b.notifications &&
    a.exactAlarms === b.exactAlarms &&
    a.fullScreen === b.fullScreen &&
    a.battery === b.battery &&
    a.autostartAvailable === b.autostartAvailable
  );
}

export function refreshSetupState(): SetupState {
  const next = read();
  if (!same(next, current)) {
    const previous = current;
    current = next;
    listeners.forEach(listener => listener(previous));
  }
  return current;
}

export function getSetupState(): SetupState {
  return current;
}

/** Called with the previous state after every change (sync.ts re-plans when exact alarms return). */
export function subscribeSetupState(
  listener: (previous: SetupState) => void,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export type SetupInfo = SetupState & { missing: number; complete: boolean };

export function useSetupState(): SetupInfo {
  const state = useSyncExternalStore(
    subscribeSetupState,
    getSetupState,
    getSetupState,
  );
  useEffect(() => {
    refreshSetupState();
    const subscription = AppState.addEventListener('change', appState => {
      if (appState === 'active') {
        refreshSetupState();
      }
    });
    return () => subscription.remove();
  }, []);
  const missing = missingSteps(state);
  return { ...state, missing, complete: missing === 0 };
}
