# Fonts in the app

Bundled in `android/app/src/main/res/font/`, downloaded by `scripts/fetch-fonts.sh` from
[google/fonts](https://github.com/google/fonts) at commit
`99c71a05dd6b9e1224bd42d3ecef52ad91f72f65`, each file checked by SHA-256. This list feeds the
Sources screen in feature 8 (constitution II).

| Font | Used for | Files | Version | Source | License |
|---|---|---|---|---|---|
| IBM Plex Sans Arabic | All app text (`ui`) | Regular, Medium, SemiBold, Bold | 1.101 | [ofl/ibmplexsansarabic](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/ibmplexsansarabic) · upstream [IBM/plex](https://github.com/IBM/plex) | SIL Open Font License 1.1, © 2017 IBM Corp. ([IBMPlexSansArabic-OFL.txt](IBMPlexSansArabic-OFL.txt)) |
| Amiri | Adhkar text (`adhkar`) | Regular, Bold | 1.002 | [ofl/amiri](https://github.com/google/fonts/tree/99c71a05dd6b9e1224bd42d3ecef52ad91f72f65/ofl/amiri) · upstream [aliftype/amiri](https://github.com/aliftype/amiri) | SIL Open Font License 1.1, © 2010-2022 The Amiri Project Authors ([Amiri-OFL.txt](Amiri-OFL.txt)) |
| KFGQPC Hafs V3 («KFGQPC Uthmanic Hafs» in the spec) | Mushaf text (feature 5) | `kfgqpc_hafs_v30.ttf` | 3.0 | King Fahd Glorious Quran Printing Complex, [hafs-3.0.zip](https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip) (zip SHA-256 `db6329e4…95c29`, font `c9dd7e71…eec47a`; full values in `scripts/fetch-fonts.sh`) | KFGQPC End-User License Agreement embedded in the font: free to use, copy and distribute; no selling or modifying ([KFGQPC-Hafs-EULA.txt](KFGQPC-Hafs-EULA.txt)) |

The mushaf font is not from google/fonts: `scripts/fetch-fonts.sh` downloads it from the Complex and copies its EULA from the font. The mushaf text and the juz/hizb data have their own files in [../data/](../data/): `KFGQPC-Hafs-text.md` and `Tanzil.md`.
