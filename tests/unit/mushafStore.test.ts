import { createMMKV } from 'react-native-mmkv';
import { toGlobal } from '../../src/mushaf/meta';
import { clampSize, parseRecord, validSize } from '../../src/mushaf/record';
import {
  flushPosition,
  getMushaf,
  reloadForTests,
  removeBookmark,
  savePosition,
  setSize,
  toggleBookmarkOnPage,
} from '../../src/mushaf/store';

// T021: data-model.md «User data» and contracts/navigation.md «Store».
const storage = createMMKV();

beforeEach(() => {
  storage.remove('mushaf');
  reloadForTests();
});

describe('parseRecord', () => {
  test('defaults on a fresh install', () => {
    expect(parseRecord(undefined)).toEqual({ size: 26, position: null, bookmarks: [] });
  });

  test.each(['nope', '[]', 'null', '42', '{"size":"big"}'])('defaults for %s', raw => {
    const r = parseRecord(raw);
    expect(r.size).toBe(26);
    expect(r.position).toBeNull();
    expect(r.bookmarks).toEqual([]);
  });

  test('drops bad refs and duplicate ayahs, keeps newest first', () => {
    const r = parseRecord(
      JSON.stringify({
        size: 30,
        position: { surah: 115, ayah: 1 },
        bookmarks: [
          { surah: 18, ayah: 75, addedAt: 1 },
          { surah: 1, ayah: 8, addedAt: 2 },
          { surah: 36, ayah: 1, addedAt: 3 },
          { surah: 18, ayah: 75, addedAt: 4 },
          { surah: 2, ayah: 1 },
        ],
      }),
    );
    expect(r.size).toBe(30);
    expect(r.position).toBeNull();
    expect(r.bookmarks).toEqual([
      { surah: 36, ayah: 1, addedAt: 3 },
      { surah: 18, ayah: 75, addedAt: 1 },
    ]);
  });

  test('size rules', () => {
    expect(validSize(27)).toBe(26);
    expect(validSize(46)).toBe(26);
    expect(validSize(18)).toBe(18);
    expect(clampSize(50)).toBe(44);
    expect(clampSize(10)).toBe(18);
    expect(clampSize(31)).toBe(30);
  });
});

describe('store', () => {
  test('setSize clamps and persists', () => {
    setSize(28);
    expect(getMushaf().size).toBe(28);
    setSize(100);
    expect(getMushaf().size).toBe(44);
    reloadForTests();
    expect(getMushaf().size).toBe(44);
  });

  test('savePosition is debounced and flushed', () => {
    jest.useFakeTimers();
    savePosition({ surah: 18, ayah: 1 });
    savePosition({ surah: 18, ayah: 10 });
    expect(getMushaf().position).toBeNull();
    jest.advanceTimersByTime(500);
    expect(getMushaf().position).toEqual({ surah: 18, ayah: 10 });
    savePosition({ surah: 36, ayah: 1 });
    flushPosition();
    expect(getMushaf().position).toEqual({ surah: 36, ayah: 1 });
    jest.useRealTimers();
    reloadForTests();
    expect(getMushaf().position).toEqual({ surah: 36, ayah: 1 });
  });

  test('toggle adds at the first ayah, then removes every bookmark on the page', () => {
    const first = toGlobal({ surah: 18, ayah: 75 });
    expect(toggleBookmarkOnPage(first, first + 4, 1000)).toBe('added');
    expect(getMushaf().bookmarks).toEqual([{ surah: 18, ayah: 75, addedAt: 1000 }]);
    // Another size puts ayah 78 on the same page as 75.
    expect(toggleBookmarkOnPage(first + 3, first + 6, 2000)).toBe('added');
    expect(toggleBookmarkOnPage(first, first + 6, 3000)).toBe('removed');
    expect(getMushaf().bookmarks).toEqual([]);
  });

  test('removeBookmark and persistence across a reload', () => {
    toggleBookmarkOnPage(toGlobal({ surah: 1, ayah: 1 }), 7, 1);
    toggleBookmarkOnPage(toGlobal({ surah: 36, ayah: 1 }), toGlobal({ surah: 36, ayah: 5 }), 2);
    removeBookmark({ surah: 1, ayah: 1 });
    reloadForTests();
    expect(getMushaf().bookmarks).toEqual([{ surah: 36, ayah: 1, addedAt: 2 }]);
  });
});
