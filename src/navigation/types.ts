import type { NavigatorScreenParams } from '@react-navigation/native';

/** contracts/navigation.md. Release 3 adds `Hadith` between Prayer and Adhkar. */
export type TabParamList = {
  Home: undefined;
  Quran: undefined;
  Prayer: undefined;
  Adhkar: undefined;
};

/** Why the picker opened instead of using the phone's location (spec FR-007, FR-018). */
export type PickReason = 'denied' | 'unavailable';

/** contracts/navigation.md (features 1 and 2). First-run routes come before `Tabs`. */
export type RootStackParamList = {
  Welcome: undefined;
  LocationPermission: undefined;
  PickCountry: { reason?: PickReason } | undefined;
  PickPlace: { countryCode: string };
  Tabs: NavigatorScreenParams<TabParamList>;
  Settings: undefined;
};
