# Contract: native mushaf (`TahaMushafView` and `TahaMushaf`)

Kotlin package `app.taha.quran.mushaf`. Codegen specs in `src/mushaf/` (library `TahaSpec`, as the
other native modules).

## View: `TahaMushafView` (Fabric component, `codegenNativeComponent`)

A right-to-left pager of mushaf pages (research R6). Fills its box (the S03 page card); each page
draws inside fixed insets (18dp top and sides, 56dp bottom holding the page number), so the reading
area is the view's size minus those insets.

### Props

| Prop | Type | Meaning |
|---|---|---|
| `fontSize` | Int32 (dp) | 18–44, even. Changing it re-paginates (R5) |
| `target` | `{ ayah: Int32, request: Int32 }` | global ayah index 0–6235. A new `request` jumps (no animation) to the page where `ayah` **starts** (not a later page where it continues), research R5 |
| `textColor` | Color | mushaf text (light `#241A0D`, dark warm light from the theme) |
| `titleFill`, `titleBorder`, `titleText` | Color | surah title box (S03 / S03Dark); `titleText` also colors each ayah-end mark and number, as in S03 (a color span: the text is unchanged) |
| `pageNumberColor` | Color | number at the bottom of each page |

The view ignores the system font scale (sizes are dp, not sp).

### Events

| Event | Payload | When |
|---|---|---|
| `onLayoutState` | `{ state: 'laying-out' \| 'ready', pageCount: Int32 }` | start and end of a pagination |
| `onPageChange` | `{ page: Int32 (1-based), pageCount: Int32, firstAyah: Int32, nextFirstAyah: Int32 }` | after a swipe settles, after a jump, after re-pagination. `firstAyah`: global index of the page's first ayah; `nextFirstAyah`: the first ayah that **starts** on a later page = `pageFirstAyah[p+1]`, plus 1 when `pageStartsInsideAyah[p+1]` (6236 on the last page). It is always greater than `firstAyah`. The page's ayahs are `[firstAyah, nextFirstAyah)`: the ayah it continues (if any) and every ayah that starts on it, so every page of one long ayah holds that ayah |

### Accessibility

Each page: content description «صفحة ١٢ من ٨٤٠، سورة الكهف، من آية ٧٥» (Arabic-Indic digits). Swipe
left/right with TalkBack turns pages.

## Module: `TahaMushaf` (TurboModule)

| Method | Returns | Meaning |
|---|---|---|
| `warm(fontSize: number, width: number, height: number)` | `void` | compute in the background and cache, no result (neighbour sizes) |
| `debugTiming(width: number, height: number)` | `Promise<{ size, coldMs, cachedMs, pageCount, lookupUs, textMs }[]>` | **temporary** (quickstart §0 only; removed before the UI work): clears the cache, paginates sizes 18, 26, 44 cold and again from cache, and times 1000 `pageOfAyahStart(6235)` lookups, all inside native; `textMs` is the one-time text load, before the rows |

JS never receives page arrays and never computes a page from an ayah: jumps go through the view's `target` prop, and the bookmark button uses `onPageChange`'s `firstAyah` and `nextFirstAyah`.

## Rules

- Text comes only from `assets/mushaf/hafs-v30.json`; native code never edits a string.
- Page N's first ayah = the ayah that holds the first character of the page's first body line, or
  the next ayah if the page starts with a title/basmala block.
- A title or basmala block is never the last thing on a page.
- Every jump (the `target` prop, and the jump after a size change) lands on the page where the ayah
  starts.
- Jest mocks both in `jest.setup.ts`.
