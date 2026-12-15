#!/usr/bin/env bash
# Downloads the app fonts from a pinned commit of github.com/google/fonts, checks their SHA-256,
# and writes them to android/app/src/main/res/font/ with their licenses in licenses/fonts/.
# Research R6. The mushaf font is NOT here; feature 5 adds it.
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
