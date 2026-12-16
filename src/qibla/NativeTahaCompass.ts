import type { CodegenTypes, TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/** contracts/native-compass.md. Implemented in Kotlin (TahaCompassModule). */
export type HeadingEvent = {
  /** Degrees 0–360 clockwise from true north, phone held flat in portrait. */
  heading: number;
  /** The magnetometer's last accuracy: 'high' | 'medium' | 'low' | 'unreliable'. */
  accuracy: string;
};

export interface Spec extends TurboModule {
  hasCompass(): boolean;
  /** Starts the sensors (idempotent). The place gives the magnetic declination. */
  start(latitude: number, longitude: number): void;
  /** Stops the sensors (idempotent). */
  stop(): void;
  readonly onHeading: CodegenTypes.EventEmitter<HeadingEvent>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaCompass');
