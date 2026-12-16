import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { smoothHeading } from './heading';
import NativeTahaCompass from './NativeTahaCompass';

export type Accuracy = 'high' | 'medium' | 'low' | 'unreliable';
export type HeadingState = {
  hasCompass: boolean;
  /** Smoothed heading from true north, or null before the first reading. */
  heading: number | null;
  accuracy: Accuracy;
};

const ACCURACIES: readonly string[] = ['high', 'medium', 'low', 'unreliable'];

/**
 * The phone's heading while `active` (the qibla screen is focused) and the app is in the
 * foreground; the sensors are off otherwise (FR-013). Readings are smoothed on the circle.
 */
export function useHeading(
  coords: { latitude: number; longitude: number },
  active: boolean,
): HeadingState {
  const hasCompass = useMemo(() => NativeTahaCompass.hasCompass(), []);
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<Accuracy>('medium');
  const { latitude, longitude } = coords;

  useEffect(() => {
    if (!active || !hasCompass) {
      return;
    }
    const subscription = NativeTahaCompass.onHeading(event => {
      setHeading(previous => smoothHeading(previous, event.heading));
      setAccuracy(
        ACCURACIES.includes(event.accuracy) ? (event.accuracy as Accuracy) : 'unreliable',
      );
    });
    NativeTahaCompass.start(latitude, longitude);
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') {
        NativeTahaCompass.start(latitude, longitude);
      } else {
        NativeTahaCompass.stop();
      }
    });
    return () => {
      appState.remove();
      subscription.remove();
      NativeTahaCompass.stop();
    };
  }, [active, hasCompass, latitude, longitude]);

  return { hasCompass, heading, accuracy };
}
