import { PermissionsAndroid, Platform } from 'react-native';
import TahaAdhan from './NativeTahaAdhan';
import { refreshSetupState } from './useSetupState';

export type SetupStep =
  | 'notifications'
  | 'exactAlarms'
  | 'fullScreen'
  | 'battery'
  | 'autostart';

/**
 * Opens a setup step (research R8). Notifications on Android 13+ ask the system dialog first and
 * open the app's notification page only when the dialog can't show any more.
 */
export async function openStep(step: SetupStep): Promise<void> {
  if (
    step === 'notifications' &&
    // Android-only app: Version is the API level.
    typeof Platform.Version === 'number' &&
    Platform.Version >= 33
  ) {
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    refreshSetupState();
    if (result !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return;
    }
  }
  TahaAdhan.openSetupStep(step);
}
