import { toGlobal, type AyahRef } from './meta';

/**
 * The bookmarks whose ayah is on the visible page (data-model.md «Bookmark toggle on a page»): a
 * page's ayahs are [firstAyah, nextFirstAyah) from the last `onPageChange` (contracts/native-mushaf.md).
 * JS never holds page arrays.
 */
export function bookmarksOnPage<T extends AyahRef>(
  bookmarks: readonly T[],
  firstAyah: number,
  nextFirstAyah: number,
): T[] {
  return bookmarks.filter(b => {
    const g = toGlobal(b);
    return g >= firstAyah && g < nextFirstAyah;
  });
}
