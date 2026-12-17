import type { CodegenTypes, TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/** contracts/native-adhan.md. Implemented in Kotlin (TahaAdhanModule). */
export type SetupState = {
  notifications: boolean;
  exactAlarms: boolean;
  fullScreen: boolean;
  /** The app ignores battery optimizations. */
  battery: boolean;
  /** S12 step 4 is shown (a known autostart page exists on this phone). */
  autostartAvailable: boolean;
};

export type PlanInfo = {
  count: number;
  exact: boolean;
  /** Epoch ms of the next entry, 0 when none. */
  nextAt: number;
};

export interface Spec extends TurboModule {
  /** Replaces the stored plan (JSON of PlanEntry[]) and registers its alarms. */
  setPlan(planJson: string): void;
  /** Enqueues the daily background re-plan (unique, kept if already there). */
  ensureDailyRefresh(): void;
  getPlanInfo(): PlanInfo;

  getSetupState(): SetupState;
  /** 'notifications' | 'exactAlarms' | 'fullScreen' | 'battery' | 'autostart' */
  openSetupStep(step: string): void;

  /** 'adhan1' | 'adhan2' | 'adhan3' | 'fajr' | 'tone'; stops any other preview. */
  playPreview(voice: string): void;
  stopPreview(): void;
  readonly onPreviewEnded: CodegenTypes.EventEmitter<{ voice: string }>;

  /** Runs the fire path now with this entry (JSON of PlanEntry), ignoring the bell. */
  testAdhan(entryJson: string): void;
  /** JSON { entry, startedAt, muted } of the playing adhan, or null. */
  getCurrentAdhan(): string | null;
  stopAdhan(): void;
  muteAdhan(): void;
  readonly onAdhanEnded: CodegenTypes.EventEmitter<{ id: string }>;

  /**
   * 'prayer', 'adhkar:morning', 'adhkar:evening' or 'adhkar:general:<id>' when the app was opened
   * from a notification that should land there; clears it.
   */
  takeOpenRequest(): string | null;
  /** Feature 7: id (1–31) of the last short adhkar reminder shown; 0 when none. */
  getLastAdhkarShown(): number;
  readonly onOpenRequest: CodegenTypes.EventEmitter<{ target: string }>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaAdhan');
