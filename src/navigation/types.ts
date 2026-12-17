import type { NavigatorScreenParams } from '@react-navigation/native';
import type { ListKey, SequencePlace } from '../adhkar/data';
import type { AyahRef } from '../mushaf/meta';

/** Feature 3: the «المواقيت» tab is a stack, so the tab bar stays on S05 (research R8). */
export type PrayerStackParamList = {
  PrayerTimes: undefined;
  /** `from: 'Home'`: back returns to Home (contracts/navigation.md). */
  Qibla: { from?: 'Home' } | undefined;
};

/** Feature 5 (specs/005-mushaf/contracts/navigation.md): the «القرآن» tab is a stack. */
export type QuranStackParamList = {
  QuranIndex: { tab?: 'surahs' | 'juz' | 'bookmarks' } | undefined;
  Mushaf: { ayah: AyahRef };
  /** TEMPORARY: the quickstart §0 timing screen, opened by a long press on the index title. */
  MushafTiming: undefined;
};

/** Feature 6 (specs/006-adhkar/contracts/navigation.md): the «الأذكار» tab is a stack. */
export type AdhkarStackParamList = {
  /**
   * S09 / S38 / S25; without `tab` the default of research R4. Feature 7: `focus` (a reminder id
   * 1–31) scrolls «عامة» to that dhikr and highlights it.
   */
  Adhkar: { tab?: ListKey; focus?: number } | undefined;
  /** S10, or S37 with `sequence`. `from: 'Home'`: back returns to Home. */
  Sebha: { sequence?: SequencePlace; from?: 'Home' } | undefined;
  /** S34. */
  Hisn: undefined;
  /** S35; `dhikr` scrolls to it and highlights it. */
  HisnChapter: { chapter: number; dhikr?: number };
};

/** contracts/navigation.md. Release 3 adds `Hadith` between Prayer and Adhkar. */
export type TabParamList = {
  Home: undefined;
  Quran: NavigatorScreenParams<QuranStackParamList> | undefined;
  Prayer: NavigatorScreenParams<PrayerStackParamList> | undefined;
  Adhkar: NavigatorScreenParams<AdhkarStackParamList> | undefined;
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
  /** Feature 7: S16, from the bell on S09/S38 and from Settings. */
  AdhkarSettings: undefined;
  /** S29 / S36. */
  About: undefined;
  PrivacyPolicy: undefined;
  Licenses: undefined;
};
