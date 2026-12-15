import type { NavigatorScreenParams } from '@react-navigation/native';

/** contracts/navigation.md. Release 3 adds `Hadith` between Prayer and Adhkar. */
export type TabParamList = {
  Home: undefined;
  Quran: undefined;
  Prayer: undefined;
  Adhkar: undefined;
};

/** contracts/navigation.md. User Story 2 adds `Settings`. */
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
};
