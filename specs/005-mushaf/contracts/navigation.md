# Contract: navigation and store

## Quran stack (tab «القرآن»)

| Route | Screen | Params |
|---|---|---|
| `QuranIndex` | S02 / S40 (tabs «السور», «الأجزاء», «العلامات») | `{ tab?: 'surahs' \| 'juz' \| 'bookmarks' }` |
| `Mushaf` | S03 reader | `{ ayah: AyahRef }` |

- Every index row, hizb button, bookmark row and «كمّل القراءة» card: `navigate('Mushaf', { ayah })`.
- S03 surah name: `navigate('QuranIndex')`; back returns to the reader at the same page (the reader
  stays mounted in the stack).
- Home «كمّل القراءة»: `navigate('Tabs', { screen: 'Quran', params: { screen: 'Mushaf', params: { ayah:
  position } } })`.
- S02 gear: `navigate('Settings')` (existing route).

## Store `src/mushaf/store.ts`

| Export | Meaning |
|---|---|
| `useMushaf()` / `getMushaf()` | `{ size, position, bookmarks }` |
| `setSize(next)` | clamps to 18–44, even |
| `savePosition(ref)` | debounced 500 ms; flushed on app background |
| `toggleBookmarkOnPage(firstAyah, nextPageFirstAyah)` | data-model.md rule; returns `'added' \| 'removed'` |
| `removeBookmark(ref)` | «×» on S40 |
| `subscribe(listener)` | for tests and Home |
