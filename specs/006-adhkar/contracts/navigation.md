# Contract: navigation and store

## Adhkar stack (tab «الأذكار»)

| Route | Screen | Params |
|---|---|---|
| `Adhkar` | S09 / S38 / S25 (tabs «الصباح», «المساء», «بعد الصلاة», «النوم», «عامة») | `{ tab?: ListKey }`; without `tab` the default of research R4 |
| `Sebha` | S10 free sebha, or S37 order mode | `{ sequence?: SequencePlace; from?: 'Home' }`; `from: 'Home'` makes back (arrow and system) return to Home, as the qibla does |
| `Hisn` | S34 | none |
| `HisnChapter` | S35 | `{ chapter: number; dhikr?: number }`; `dhikr` scrolls to it and highlights it |

`ListKey = 'morning' | 'evening' | 'afterPrayer' | 'sleep' | 'general'`;
`SequencePlace = 'afterPrayer:69' | 'sleep:106' | 'chapter:69' | 'chapter:106'`.

- «حصن المسلم» card: `navigate('Hisn')`. Chips and chapter rows: `navigate('HisnChapter', { chapter })`.
  Favorite rows: `navigate('HisnChapter', { chapter, dhikr })`. «الباب الجاي»:
  `replace('HisnChapter', { chapter: n + 1 })` (back returns to S34, not to the previous chapter).
- «السبحة» button (S09) and «افتح السبحة» (S25): `navigate('Sebha')`. «عدّ في السبحة»:
  `navigate('Sebha', { sequence })`.
- S09 gear: `navigate('Settings')` (existing route). The bell is not rendered (FR-025).
- Home «السبحة»: `navigate('Tabs', { screen: 'Adhkar', params: { screen: 'Sebha', params: { from: 'Home' }, initial: false } })`.
  Home «أذكار الصباح/المساء»: `navigate('Tabs', { screen: 'Adhkar', params: { screen: 'Adhkar',
  params: { tab } } })`. Back from both returns to Home.

## Store `src/adhkar/store.ts`

| Export | Meaning |
|---|---|
| `useAdhkar()` / `getAdhkar()` | the record of data-model.md, with expired sets read as zeros for `now` |
| `countDhikr(place, itemKey)` | +1 up to the item's count; returns `'counted' \| 'completed' \| 'full'` |
| `resetDhikr(place, itemKey)` | that counter → 0 |
| `advanceSequence(place)` / `restartSequence(place)` | order mode; returns `'counted' \| 'step' \| 'done'` |
| `sebhaTap()` / `sebhaReset()` / `sebhaSelect(i)` | free sebha; `sebhaTap` returns `'counted' \| 'round'` |
| `toggleFavorite(number)` | returns `'added' \| 'removed'` |
| `subscribe(listener)` | for tests |

`place` is a `ListKey` or `'chapter'`; `itemKey` is the item `id` in `general` and the dhikr number elsewhere (data-model.md). The store never touches text; screens read text from
`src/adhkar/data.ts`.

## Native module `TahaClipboard` (codegen TurboModule)

| Method | Meaning |
|---|---|
| `copy(text: string): void` | puts `text` on the clipboard as plain text (label «طه») |

Mocked in `jest.setup.ts`. «نسخ» copies `text + '\n' + 'حصن المسلم · ' + arabicNumber`, then
`ToastAndroid.show('اتنسخ', SHORT)` when `Platform.Version < 33`.
