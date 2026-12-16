import { toGlobal, type AyahRef } from '../../src/mushaf/meta';
import { bookmarksOnPage } from '../../src/mushaf/pages';

// T020: bookmarks on the visible page from onPageChange's firstAyah and nextFirstAyah.
const ref = (surah: number, ayah: number): AyahRef => ({ surah, ayah });

describe('bookmarksOnPage', () => {
  const kahf75 = ref(18, 75);
  const g = toGlobal(kahf75);

  test('no bookmarks', () => {
    expect(bookmarksOnPage([], g, g + 5)).toEqual([]);
  });

  test('one on the page, one before, one after', () => {
    const list = [ref(18, 74), kahf75, ref(18, 80)];
    expect(bookmarksOnPage(list, g, g + 5)).toEqual([kahf75]);
  });

  test('two on one page', () => {
    const list = [kahf75, ref(18, 79)];
    expect(bookmarksOnPage(list, g, g + 5)).toEqual(list);
  });

  test('last page reaches the last ayah (nextFirstAyah 6236)', () => {
    const last = ref(114, 6);
    expect(bookmarksOnPage([last], toGlobal(ref(114, 1)), 6236)).toEqual([last]);
  });

  test('a long ayah that starts mid-page and continues on two more pages', () => {
    const x = ref(2, 282);
    const before = ref(2, 281);
    const X = toGlobal(x);
    const W = toGlobal(ref(2, 279)); // first ayah of the start page
    // Start page: [W, X+1); continuing pages: [X, X+1).
    expect(bookmarksOnPage([x, before], W, X + 1)).toEqual([x, before]);
    expect(bookmarksOnPage([x, before], X, X + 1)).toEqual([x]);
    expect(bookmarksOnPage([before], X, X + 1)).toEqual([]);
  });
});
