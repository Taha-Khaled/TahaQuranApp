import type { NavigationContainerRef } from '@react-navigation/native';
import { generalItem } from '../adhkar/data';
import { getSavedLocation } from '../location/store';
import type { RootStackParamList } from '../navigation/types';
import TahaAdhan from './NativeTahaAdhan';

type Navigation = NavigationContainerRef<RootStackParamList>;

/**
 * A notification asked for a screen (contracts/navigation.md of features 4 and 7): «المواقيت»,
 * «الصباح», «المساء», or «عامة» at a dhikr. Ignored in first run, or when unknown.
 */
export function openTarget(
  navigation: Navigation,
  target: string | null,
): void {
  if (target === null || getSavedLocation() === null || !navigation.isReady()) {
    return;
  }
  if (target === 'prayer') {
    navigation.navigate('Tabs', {
      screen: 'Prayer',
      params: { screen: 'PrayerTimes' },
    });
    return;
  }
  if (target === 'adhkar:morning' || target === 'adhkar:evening') {
    navigation.navigate('Tabs', {
      screen: 'Adhkar',
      params: {
        screen: 'Adhkar',
        params: { tab: target === 'adhkar:morning' ? 'morning' : 'evening' },
      },
    });
    return;
  }
  const general = /^adhkar:general:(\d+)$/.exec(target);
  const id = general ? Number(general[1]) : NaN;
  if (generalItem(id)) {
    navigation.navigate('Tabs', {
      screen: 'Adhkar',
      params: { screen: 'Adhkar', params: { tab: 'general', focus: id } },
    });
  }
}

/** Takes a request left from the app's start, then listens for new ones. */
export function listenToOpenRequests(navigation: Navigation): () => void {
  openTarget(navigation, TahaAdhan.takeOpenRequest());
  const sub = TahaAdhan.onOpenRequest(({ target }) =>
    openTarget(navigation, target),
  );
  return () => sub.remove();
}
