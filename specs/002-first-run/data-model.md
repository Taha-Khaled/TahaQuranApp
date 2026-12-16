# Data Model: First Run

**Feature**: [spec.md](./spec.md) | **Date**: 2026-12-15

Everything here stays on the device. Nothing is sent anywhere.

## SavedLocation

Stored as one JSON value under MMKV key `location` (see
[contracts/location-store.md](./contracts/location-store.md)). Its absence means first run is not
finished (FR-001).

| Field | Type | Rules |
|---|---|---|
| `schemaVersion` | `1` | Bumped only when a field's meaning changes. |
| `latitude` | number | −90…90. Phone position (source `gps`) or the place's capital (source `picker`). |
| `longitude` | number | −180…180. |
| `placeName` | string | Non-empty. Shown name of the place: picked one, or nearest one for `gps`. |
| `countryCode` | string | ISO 3166-1 alpha-2, upper case (e.g. `EG`). |
| `countryName` | string | Non-empty. Shown country name (Arabic, or English when none). |
| `source` | `'gps' \| 'picker'` | FR-017. |
| `savedAt` | string | ISO 8601 time it was saved. |

- **Validation**: `parseLocation(raw: string | undefined): SavedLocation | null` never throws.
  `undefined`, unreadable JSON, not an object, or any invalid field → `null` (first run shows
  again). Unlike settings, a half-valid location is not kept: a wrong position would give wrong
  prayer times.
- **Writes**: the whole object, once, when first run ends. A failed write keeps it in memory for
  this session (the user reaches Home) and first run shows again next launch.

## Place data (bundled, read-only)

File `data/places.json`, built by `scripts/build-places.js` (research R3). Shape in
[contracts/places-data.md](./contracts/places-data.md).

### Country

| Field | Rules |
|---|---|
| `code` | ISO alpha-2, unique. Never `IL`: its divisions are under `PS` «فلسطين» (spec FR-009). |
| `name` | Arabic name, or English when the source has none. Arab League countries: the spec's names. |
| `en` | English name. |
| `arab` | true for the 21 Arab League countries other than Egypt; Egypt is its own group. |
| `places` | ≥ 1 Place, in display order. |

Order of the `countries` array: مصر, then the Arab countries, then the rest, each group by Arabic
name. At runtime the phone's region country is moved to the top (FR-009), never duplicated.

### Place

| Field | Rules |
|---|---|
| `name` | Shown name: Egyptian governorate name (spec FR-008 table), «فلسطين» division's main-city name (spec FR-009 table), division's Arabic name, or English when none; «جدة» for the extra entry. |
| `en` | English name. |
| `alt` | Extra search names (Egypt: the capital's Arabic and English names). May be empty. |
| `lat`, `lon` | Capital's coordinates, 4 decimals. |
| `tz` | Index into the `timezones` table. |

Order inside a country: by Arabic name, English-only names after them.

### Derived (in memory only)

- **Search keys** per country and place (research R5), built once on first use.
- **Nearest place** for a position: the place with the smallest haversine distance (R6).

## Location attempt (state machine, not stored)

```text
idle ──tap──▶ asking-permission ──denied/never_ask_again──▶ PickCountry(reason: denied)
                     │granted (fine or coarse)
                     ▼
               locating (button: «بندوّر على موقعك…», 15 s)
                     │position                        │off / no provider / timeout
                     ▼                                ▼
     save {gps, nearest place} → reset to Tabs   PickCountry(reason: unavailable)
                                                  (from PickCountry itself: stay, show reason)
```
