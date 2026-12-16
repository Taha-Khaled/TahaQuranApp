# Tanzil Quran Metadata

The juz and hizb starts and the Makki/Madani types in `src/mushaf/data/meta.json` are built by
`scripts/build-quran.js` from Tanzil's Quran metadata. No Quran text is taken from Tanzil.

- Source: Quran Metadata (ver 1.0), Copyright (C) 2008-2009 Tanzil.info, <https://tanzil.net/>
- File: <https://tanzil.net/res/text/metadata/quran-data.js>, SHA-256
  `9e9930c592aaa34b5c7a79ff4e99ffdc782263a266090bfe2c49e4ed4bac4ca4`
- Downloaded: 2026-12-16
- License: Creative Commons Attribution 3.0 (CC BY 3.0),
  <https://creativecommons.org/licenses/by/3.0/>. Attribution: "Quran metadata from the Tanzil
  Project, tanzil.net".

Changes: only `Juz`, `HizbQaurter` (every fourth quarter gives a hizb start) and the surah types are
used. Types are replaced for the surahs listed in `data/quran-overrides.json`, to follow the
Madinah mushaf.

The data is provided "as is" without warranty.
