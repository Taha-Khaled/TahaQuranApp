import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/** contracts/native-location.md. Implemented in Kotlin (TahaLocationModule). */
export type Position = {
  latitude: number;
  longitude: number;
  accuracy: number;
};

export interface Spec extends TurboModule {
  isLocationEnabled(): boolean;
  /** Rejects with code 'UNAVAILABLE' or 'TIMEOUT'. */
  getCurrentPosition(timeoutMs: number): Promise<Position>;
  /** Stops the request in progress (its promise rejects with 'TIMEOUT'). Safe when none. */
  cancelCurrentPosition(): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaLocation');
