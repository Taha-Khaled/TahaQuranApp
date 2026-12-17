import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/** specs/006-adhkar/contracts/navigation.md «Native module». Implemented in Kotlin (TahaClipboardModule). */
export interface Spec extends TurboModule {
  /** Puts `text` on the clipboard as plain text. */
  copy(text: string): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaClipboard');
