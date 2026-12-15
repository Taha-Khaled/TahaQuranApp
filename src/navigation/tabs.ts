import type { IconName } from '../ui/iconPaths';
import type { TabParamList } from './types';

export type TabConfig = {
  route: keyof TabParamList;
  label: string;
  icon: IconName;
};

/**
 * The bottom bar, in order from the right. The first entry is the initial tab.
 * Release 3 (feature 11) adds { route: 'Hadith', label: 'الأحاديث', icon: 'open' } between
 * Prayer and Adhkar. It MUST NOT appear before then (FR-002, constitution V).
 */
export const tabs: readonly TabConfig[] = [
  { route: 'Home', label: 'الرئيسية', icon: 'home' },
  { route: 'Quran', label: 'القرآن', icon: 'book' },
  { route: 'Prayer', label: 'المواقيت', icon: 'clock' },
  { route: 'Adhkar', label: 'الأذكار', icon: 'beads' },
];
