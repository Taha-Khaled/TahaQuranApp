# Quran text: King Fahd Glorious Quran Printing Complex (Hafs 3.0)

The mushaf text (`android/app/src/main/assets/mushaf/hafs-v30.json`) is built by
`scripts/build-quran.js` from the text the Complex publishes with its Uthmanic Hafs font.

- Publisher: King Fahd Glorious Quran Printing Complex (KFGQPC), Al-Madinah Al-Munawwarah,
  <https://qurancomplex.gov.sa/>
- Package: `https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip`, version 3.0
  - zip SHA-256 `db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29`
  - text `hafs-3.0/KFGQPC Hafs V30.docx`, SHA-256
    `6e54d8811c82d586fadc1558fede6170954508ec2456db52fe545646d6515676`
  - font `hafs-3.0/KFGQPC Hafs V30.ttf` (family name «KFGQPC Hafs V3»; the app spec calls it
    «KFGQPC Uthmanic Hafs»), SHA-256
    `c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a`
- Downloaded: 2026-12-16

License: the package holds no separate license for the text. The text is published by KFGQPC with
the font and is used unmodified: every ayah string is copied byte for byte from the .docx and checked
by an automated test. The font's own license is in
[../fonts/KFGQPC-Hafs-EULA.txt](../fonts/KFGQPC-Hafs-EULA.txt).

Changes: none to the text. The build only splits it into surah titles, basmala lines and ayahs. Surah
names for the app's labels (not the mushaf) are taken from the titles without «سُورَةُ» and without
marks.
