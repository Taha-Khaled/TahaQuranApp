import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

/**
 * contracts/native-mushaf.md «Module». Implemented in Kotlin (TahaMushafModule). JS never receives
 * page arrays: jumps go through the view's `target` prop, bookmarks use `onPageChange`.
 */
export type TimingRow = {
  /** Font size (dp). */
  size: number;
  /** Full pagination with an empty cache, including writing the cache file. */
  coldMs: number;
  /** Reading the same pages back from the cache file. */
  cachedMs: number;
  pageCount: number;
  /** One `pageOfAyahStart(6235)` lookup, averaged over 1000. */
  lookupUs: number;
  /** Loading the text asset (once, before the rows; the same in every row). */
  textMs: number;
};

export interface Spec extends TurboModule {
  /** Computes and caches the pages for a size in the background (no result). Sizes in dp. */
  warm(fontSize: number, width: number, height: number): void;
  /**
   * TEMPORARY (quickstart §0 only; removed before the UI work): clears the cache, paginates sizes
   * 18, 26 and 44 cold and again from the cache, and times 1000 lookups, all inside native code.
   */
  debugTiming(width: number, height: number): Promise<TimingRow[]>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('TahaMushaf');
