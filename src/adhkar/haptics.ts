import { Vibration } from 'react-native';

/** research R6: a light tap for a count or a reset, a longer one at a round, step or completion. */
export const TAP_MS = 15;
export const LONG_MS = 60;

export function tapHaptic(): void {
  Vibration.vibrate(TAP_MS);
}

export function longHaptic(): void {
  Vibration.vibrate(LONG_MS);
}
