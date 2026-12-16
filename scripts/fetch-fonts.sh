#!/usr/bin/env bash
# Downloads the app fonts from a pinned commit of github.com/google/fonts, checks their SHA-256,
# and writes them to android/app/src/main/res/font/ with their licenses in licenses/fonts/.
# Research R6. Then the mushaf font (feature 5, research R1/R3): the King Fahd Complex's Hafs 3.0
# package from qurancomplex.gov.sa, checked by SHA-256 (zip and font), written unchanged, with the
# EULA embedded in the font (name ID 13) copied verbatim to licenses/fonts/KFGQPC-Hafs-EULA.txt.
# Needs curl, unzip and node.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
COMMIT="99c71a05dd6b9e1224bd42d3ecef52ad91f72f65"
BASE="https://raw.githubusercontent.com/google/fonts/${COMMIT}/ofl"
FONT_DIR="${ROOT}/android/app/src/main/res/font"
LICENSE_DIR="${ROOT}/licenses/fonts"

mkdir -p "$FONT_DIR" "$LICENSE_DIR"

# source path | output file (Android resource names: lowercase, digits, underscore) | sha256
FONTS=(
  "ibmplexsansarabic/IBMPlexSansArabic-Regular.ttf|ibm_plex_sans_arabic_regular.ttf|6f611412270a132bbac838da9259d4c68569b4175f3b3b8fa3fa36a30b56dab9"
  "ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf|ibm_plex_sans_arabic_medium.ttf|b8363ab9f733dfa4f8e96b8b2102c24b5cf4110fb96d1d3d9a9412f6fb49cf74"
  "ibmplexsansarabic/IBMPlexSansArabic-SemiBold.ttf|ibm_plex_sans_arabic_semibold.ttf|597bd5502e5997be4414e4c9c88834b30ff3784250c84f20bce2b20e53ebd467"
  "ibmplexsansarabic/IBMPlexSansArabic-Bold.ttf|ibm_plex_sans_arabic_bold.ttf|691e0c891a38637ae6bbdb69700f8042cb0724a137bee615068ffdb92244f61f"
  "amiri/Amiri-Regular.ttf|amiri_regular.ttf|ab391c4147d054c48976e98322ad0eefe1427aa0e0502a12a4c75d80a70cfcd7"
  "amiri/Amiri-Bold.ttf|amiri_bold.ttf|cfccb794268e7d573d857e6d6a67f89cf8a053e8ffd85dfa0c8ec1bb36fc4827"
)

LICENSES=(
  "ibmplexsansarabic/OFL.txt|IBMPlexSansArabic-OFL.txt"
  "amiri/OFL.txt|Amiri-OFL.txt"
)

sha256() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi
}

for entry in "${FONTS[@]}"; do
  IFS='|' read -r src out expected <<<"$entry"
  curl -fsSL -o "${FONT_DIR}/${out}" "${BASE}/${src}"
  actual="$(sha256 "${FONT_DIR}/${out}")"
  if [ "$actual" != "$expected" ]; then
    echo "Checksum mismatch for ${src}: expected ${expected}, got ${actual}" >&2
    rm -f "${FONT_DIR}/${out}"
    exit 1
  fi
  echo "ok ${out}"
done

for entry in "${LICENSES[@]}"; do
  IFS='|' read -r src out <<<"$entry"
  curl -fsSL -o "${LICENSE_DIR}/${out}" "${BASE}/${src}"
  echo "ok ${out}"
done

# Mushaf font: King Fahd Glorious Quran Printing Complex, Hafs package 3.0 (feature 5, research R1).
# The same zip is used by scripts/build-quran.js and scripts/render-quran-changes.js.
HAFS_URL="https://qurancomplex.gov.sa/files/fonts/hafs-3.0.zip"
HAFS_ZIP_SHA="db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29"
HAFS_FONT_IN_ZIP="hafs-3.0/KFGQPC Hafs V30.ttf"
HAFS_FONT_SHA="c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a"
HAFS_FONT_OUT="${FONT_DIR}/kfgqpc_hafs_v30.ttf"
CACHE_DIR="${ROOT}/.cache/quran"
HAFS_ZIP="${CACHE_DIR}/v30.zip"

mkdir -p "$CACHE_DIR"
if [ ! -f "$HAFS_ZIP" ]; then
  curl -fsSL -o "$HAFS_ZIP" "$HAFS_URL"
fi
actual="$(sha256 "$HAFS_ZIP")"
if [ "$actual" != "$HAFS_ZIP_SHA" ]; then
  echo "Checksum mismatch for ${HAFS_URL}: expected ${HAFS_ZIP_SHA}, got ${actual}" >&2
  rm -f "$HAFS_ZIP"
  exit 1
fi
unzip -p "$HAFS_ZIP" "$HAFS_FONT_IN_ZIP" > "$HAFS_FONT_OUT"
actual="$(sha256 "$HAFS_FONT_OUT")"
if [ "$actual" != "$HAFS_FONT_SHA" ]; then
  echo "Checksum mismatch for ${HAFS_FONT_IN_ZIP}: expected ${HAFS_FONT_SHA}, got ${actual}" >&2
  rm -f "$HAFS_FONT_OUT"
  exit 1
fi
echo "ok kfgqpc_hafs_v30.ttf"

# The EULA is stored in the font's name table (name ID 13, Windows platform, UTF-16BE).
node -e '
const fs = require("fs");
const b = fs.readFileSync(process.argv[1]);
let off = 0;
for (let i = 0; i < b.readUInt16BE(4); i++) {
  const r = 12 + 16 * i;
  if (b.toString("ascii", r, r + 4) === "name") off = b.readUInt32BE(r + 8);
}
const count = b.readUInt16BE(off + 2);
const strings = off + b.readUInt16BE(off + 4);
for (let i = 0; i < count; i++) {
  const r = off + 6 + 12 * i;
  if (b.readUInt16BE(r) !== 3 || b.readUInt16BE(r + 6) !== 13) continue;
  const len = b.readUInt16BE(r + 8);
  const start = strings + b.readUInt16BE(r + 10);
  let text = "";
  for (let k = 0; k < len; k += 2) text += String.fromCharCode(b.readUInt16BE(start + k));
  fs.writeFileSync(process.argv[2], text.replace(/\r\n/g, "\n") + "\n");
  process.exit(0);
}
console.error("No license (name ID 13) in the font");
process.exit(1);
' "$HAFS_FONT_OUT" "${LICENSE_DIR}/KFGQPC-Hafs-EULA.txt"
echo "ok KFGQPC-Hafs-EULA.txt"
