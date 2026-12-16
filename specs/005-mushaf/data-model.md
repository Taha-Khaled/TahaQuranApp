# Data Model: Mushaf & bookmarks

## Bundled data (read-only, built by `scripts/build-quran.js`)

### Mushaf text asset — `android/app/src/main/assets/mushaf/hafs-v30.json` (native only)

| Field | Type | Rule |
|---|---|---|
| `source` | object | `{ zip, zipSha256, docxSha256, fontSha256 }` of the pinned Complex package (research R1) |
| `textSha256` | string | SHA-256 of the `surahs` JSON below; part of the pagination cache key |
| `surahs[]` | 114 items | in order 1–114 |
| `surahs[].title` | string | the Complex title paragraph exactly («سُورَةُ البَقَرَةِ») |
| `surahs[].basmala` | string \| null | the basmala paragraph exactly; `null` for 1 (Al-Fatiha, its basmala is ayah 1) and 9 (At-Tawbah) |
| `surahs[].ayahs[]` | string[] | each ayah exactly as in the .docx, **including** its ending (no-break space, U+06DD, number: «… ٱلرَّحِيمِ ۝١»); joined with one space they rebuild the surah's text paragraphs |

Validation (build and test): 114 surahs, 6236 ayahs; numbers inside each surah run 1…N; every
string is byte-identical to the .docx (SC-001). Code never changes these strings (constitution II).

### Mushaf metadata — `src/mushaf/data/meta.json` (JS)

| Field | Type | Rule |
|---|---|---|
| `surahs[]` | 114 × `{ n, name, type, ayahs, start }` | `name`: display name without marks («البقرة»), from the Complex title (R2); `type`: `'makki' \| 'madani'` (Tanzil + overrides); `ayahs`: count; `start`: global index of ayah 1 (0-based) |
| `juz[]` | 30 × global ayah index | first ayah of each juz (Tanzil) |
| `hizb[]` | 60 × global ayah index | first ayah of each hizb = Tanzil quarter 4N−3 |
| `totalAyahs` | 6236 | |

Derived in code: global index ↔ `{surah, ayah}`; juz of an ayah (binary search on `juz`).

## User data (MMKV record `mushaf`, on the phone only)

| Field | Type | Default | Rule |
|---|---|---|---|
| `size` | number | 26 | even, 18–44 (FR-012); bad values fall back to 26 |
| `position` | `AyahRef \| null` | null | first ayah of the last page seen (FR-015); `null` until the first page is opened (no «كمّل القراءة») |
| `bookmarks[]` | `{ surah, ayah, addedAt }[]` | [] | `addedAt` = epoch ms; at most one per ayah; listed newest first |

`AyahRef` = `{ surah: 1–114, ayah: 1–N }`; invalid refs are dropped when the record is read.

### Bookmark toggle on a page (FR-021)

- Page holds no bookmarked ayah → add `{ firstAyahOfPage, now }`.
- Page holds one or more bookmarked ayahs (ayah in `[firstAyah, nextFirstAyah)` from the last
  `onPageChange`; `nextFirstAyah` is the first ayah that starts on a later page, contracts/native-mushaf.md)
  → remove all of them. So a bookmark shows as filled on the page where its ayah starts (where
  every jump lands) and on every page the ayah continues on.

## Native pagination cache (not user data)

File `files/mushaf/pages-<key>.bin` with `pageStartLine[]`, `pageFirstAyah[]` (int arrays),
`pageStartsInsideAyah[]` (one flag per page, research R5) and `blockOffset[]` (per title, basmala
or body line: the line's first character in its surah, so a page lays out only its own text, R6). Key =
hash of (size px, width px, height px, line height px, font SHA, `textSha256`). Last 4 kept. Safe to
delete; rebuilt on demand.

## State: reader

```text
closed ──open(targetAyah)──▶ laying out ──ready──▶ showing page P
showing ──swipe──▶ showing page P±1 (position saved)
showing ──size±2──▶ laying out (old page stays visible) ──ready──▶ showing page of the same first ayah
```
