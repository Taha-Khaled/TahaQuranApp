# Data Model: App Shell

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-15

Everything here lives on the device only. Nothing is sent anywhere.

## AppSettings

Stored as one JSON value under MMKV key `settings` (see
[contracts/settings-store.md](./contracts/settings-store.md)).

| Field | Type | Default | Rules |
|---|---|---|---|
| `schemaVersion` | integer | `1` | Bumped only when a field's meaning changes; adding a field does not bump it. |
| `appearance` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Any other value → `'auto'`. |

- **Later features** add their own fields to this object (city, calculation method, adhan
  settings…), each with its own default and validation in `parseSettings`.
- **Validation**: `parseSettings(raw: string | undefined): AppSettings` never throws.
  - `undefined` (fresh install) → all defaults.
  - Not valid JSON, or not an object → all defaults (FR-008 "unreadable settings").
  - Valid object → each known field is checked on its own; an invalid field gets its default and
    the valid ones are kept. Unknown fields are dropped.
- **Writes**: the whole object is written back after each change. A failed write keeps the change
  in memory for this session and does not crash the app.

## Appearance → active scheme

```text
resolveScheme(appearance, systemScheme):
  appearance = 'light' → 'light'
  appearance = 'dark'  → 'dark'
  appearance = 'auto'  → systemScheme ('light' | 'dark'; null → 'light')
```

Changing `appearance` in Settings, or changing the phone's dark mode while `appearance = 'auto'`,
re-renders every screen with the new scheme without a restart.

## Theme (static, from `docs/design/tokens.json`)

Two color sets with the same keys:

| Key | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#FAF6EC` | `#121316` | screen background, launch screen (in the phone's mode) |
| `card` | `#FFFFFF` | `#1C1D21` | cards, tab bar, round buttons |
| `border` | `#EADFC7` | `#2C2D33` | borders, tab bar top line |
| `primary` | `#8A6420` | `#E0B866` | titles, icons, active tab |
| `ink` | `#241A0D` | `#EDEAE3` | main text |
| `muted` | `#5E5442` | `#A9A599` | secondary text |
| `nav` | `#76705F` | `#8C887D` | inactive tab |
| `tint` | `#F5EBD2` | `#26241F` | icon tiles |
| `strip` | `#F2E6C8` | `#24211A` | segmented control background (Settings «المظهر») |
| `gold`, `goldbg`, `inkbg`, `deep` | see tokens | see tokens | used by later features (prayer card) |

Fonts: `ui` = IBM Plex Sans Arabic (400/500/600/700), `adhkar` = Amiri (400/700), `mushaf` =
KFGQPC Uthmanic Hafs (bundled, used from feature 5).

## Tabs (static config)

Ordered list. The first entry is the rightmost tab and the initial route.

| Order | Route | Label | Icon | Release |
|---|---|---|---|---|
| 1 | `Home` | الرئيسية | `home` | 1 |
| 2 | `Quran` | القرآن | `book` | 1 |
| 3 | `Prayer` | المواقيت | `clock` | 1 |
| — | `Hadith` | الأحاديث | `open` | 3 (not in the list in release 1; added between Prayer and Adhkar) |
| 4 | `Adhkar` | الأذكار | `beads` | 1 |
