import type { NavigatorScreenParams } from '@react-navigation/native';

/** Feature 3: the «المواقيت» tab is a stack, so the tab bar stays on S05 (research R8). */
export type PrayerStackParamList = {
  PrayerTimes: undefined;
  /** `from: 'Home'`: back returns to Home (contracts/navigation.md). */
  Qibla: { from?: 'Home' } | undefined;
};

/** contracts/navigation.md. Release 3 adds `Hadith` between Prayer and Adhkar. */
export type TabParamList = {
  Home: undefined;
  Quran: undefined;
  Prayer: NavigatorScreenParams<PrayerStackParamList> | undefined;
  Adhkar: undefined;
};

/** Why the picker opened instead of using the phone's location (spec FR-007, FR-018). */
export type PickReason = 'denied' | 'unavailable';

/**
 * How the picker finishes (research R8): `firstRun` (default) leaves first run; `save` saves and
 * returns to the screen that opened it («تغيير المدينة», Settings «الموقع»; FR-019).
 */
export type PickerMode = 'firstRun' | 'save';

/** contracts/navigation.md (features 1, 2 and 4). First-run routes come before `Tabs`. */
export type RootStackParamList = {
  Welcome: undefined;
  LocationPermission: undefined;
  PickCountry: { reason?: PickReason; mode?: PickerMode } | undefined;
  PickPlace: { countryCode: string; mode?: PickerMode };
  /** S22, first run step 3 (feature 4). */
  AdhanSetup: undefined;
  Tabs: NavigatorScreenParams<TabParamList>;
  Settings: undefined;
  /** S12. */
  Battery: undefined;
  /** S24. */
  AdhanVoice: undefined;
};
