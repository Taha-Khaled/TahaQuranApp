# GeoNames

`data/places.json` (countries, first-level divisions and their capitals, coordinates and time
zones) is built by `scripts/build-places.js` from GeoNames data.

- Source: GeoNames, <https://www.geonames.org/> (files from <https://download.geonames.org/export/dump/>:
  `countryInfo.txt`, `admin1CodesASCII.txt`, `cities500.zip`, `alternateNamesV2.zip`)
- Downloaded: 2026-12-15 (SHA-256 of each file in `data/places-report.md`)
- License: Creative Commons Attribution 4.0 International (CC BY 4.0),
  <https://creativecommons.org/licenses/by/4.0/>

Changes: selected and reshaped (one capital per division), some names replaced or cleaned (Egypt's
governorates, Arab country names, «فلسطين» divisions, generic prefixes and diacritics removed); see
`data/places-overrides.json` and `scripts/build-places.js`.

The data is provided "as is" without warranty.
