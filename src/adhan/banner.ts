import type { SetupState } from './NativeTahaAdhan';

/** The four readable steps of S22 (FR-028); autostart can't be read and never counts. */
export function missingSteps(state: SetupState): number {
  return [
    state.notifications,
    state.exactAlarms,
    state.fullScreen,
    state.battery,
  ].filter(granted => !granted).length;
}

export type AdhanBannerKind =
  | 'notificationsOff'
  | 'exactAlarmsOff'
  | 'setupIncomplete';

/**
 * The one adhan banner a screen shows (FR-030, spec Clarifications Q3): notifications off, then
 * exact alarms off, then setup incomplete (Home only). Null when nothing applies.
 */
export function adhanBanner(
  state: SetupState,
  screen: 'home' | 'prayer',
): AdhanBannerKind | null {
  if (!state.notifications) {
    return 'notificationsOff';
  }
  if (!state.exactAlarms) {
    return 'exactAlarmsOff';
  }
  if (screen === 'home' && missingSteps(state) > 0) {
    return 'setupIncomplete';
  }
  return null;
}
