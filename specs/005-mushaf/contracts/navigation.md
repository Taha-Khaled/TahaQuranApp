# Contract: navigation and store

## Quran stack (tab «القرآن»)

| Route | Screen | Params |
|---|---|---|
| `QuranIndex` | S02 / S40 (tabs «السور», «الأجزاء», «العلامات») | `{ tab?: 'surahs' \| 'juz' \| 'bookmarks' }` |
| `Mushaf` | S03 reader | `{ ayah: AyahRef }` |

- Every index row, hizb button, bookmark row and «كمّل القراءة» card: `navigate('Mushaf', { ayah })`.
- S03 surah name: `navigation.push('QuranIndex')` (a new index screen on top of the reader, not a
  jump back to the index below it); back pops it and shows the same reader instance at the same page
  (FR-010; tested in `tests/components/quranNavigation.test.tsx`).
- Home «كمّل القراءة»: `navigate('Tabs', { screen: 'Quran', params: { screen: 'Mushaf', params: { ayah:
  position } } })`.
- S02 gear: `navigate('Settings')` (existing route).

## Store `src/mushaf/store.ts`

| Export | Meaning |
|---|---|
| `useMushaf()` / `getMushaf()` | `{ size, position, bookmarks }` |
| `setSize(next)` | clamps to 18–44, even |
| `savePosition(ref)` | debounced 500 ms; flushed on app background |
| `toggleBookmarkOnPage(firstAyah, nextFirstAyah)` | data-model.md rule, with the two values of the last `onPageChange`; returns `'added' \| 'removed'` |
| `removeBookmark(ref)` | «×» on S40 |
| `subscribe(listener)` | for tests and Home |
