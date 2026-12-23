#!/usr/bin/env bash
# Rebuilds assets/fonts/noto-sans-tc-subset.woff2 with only the characters the site uses.
# Run it after adding text. Needs: pip install fonttools brotli. A character that is missing falls back to a system font.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC="${1:-film/assets/fonts/NotoSansTC.ttf}"
if [ ! -f "$SRC" ]; then
  mkdir -p "$(dirname "$SRC")"
  curl -fL -o "$SRC" 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanstc/NotoSansTC%5Bwght%5D.ttf'
fi
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cat index.html docs/projects/*.md assets/js/*.js assets/js/film/*.js > "$TMP/chars.txt"
python3 -m fontTools.subset "$SRC" --text-file="$TMP/chars.txt" --unicodes='U+0020-007E,U+00A9,U+2013-2026,U+3000-3011,U+FF01-FF5E' --output-file="$TMP/sub.ttf"
python3 -m fontTools.varLib.instancer "$TMP/sub.ttf" wght=400:900 -o "$TMP/lim.ttf"
python3 -m fontTools.ttLib.woff2 compress -o assets/fonts/noto-sans-tc-subset.woff2 "$TMP/lim.ttf"
ls -l assets/fonts/noto-sans-tc-subset.woff2
