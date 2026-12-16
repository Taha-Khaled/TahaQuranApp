import type { NavigationContainerRef } from '@react-navigation/native';
import { getSavedLocation } from '../location/store';
import type { RootStackParamList } from '../navigation/types';
import TahaAdhan from './NativeTahaAdhan';

type Navigation = NavigationContainerRef<RootStackParamList>;

/** A notification asked for «المواقيت» (FR-024, contracts/navigation.md). Ignored in first run. */
export function openTarget(
  navigation: Navigation,
  target: string | null,
): void {
  if (
    target !== 'prayer' ||
    getSavedLocation() === null ||
    !navigation.isReady()
  ) {
    return;
  }
  navigation.navigate('Tabs', {
    screen: 'Prayer',
    params: { screen: 'PrayerTimes' },
  });
}

/** Takes a request left from the app's start, then listens for new ones. */
export function listenToOpenRequests(navigation: Navigation): () => void {
  openTarget(navigation, TahaAdhan.takeOpenRequest());
  const sub = TahaAdhan.onOpenRequest(({ target }) =>
    openTarget(navigation, target),
  );
  return () => sub.remove();
}
