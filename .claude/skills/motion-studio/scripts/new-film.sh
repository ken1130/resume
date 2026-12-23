#!/usr/bin/env bash
# Scaffold a film project: template + pipeline scripts copied in, Playwright installed locally.
#
#   bash new-film.sh <dir> [--no-install]
#
# Scripts are copied (not referenced) because render.mjs resolves `playwright` from its own
# folder, and because each film should keep the exact pipeline it was rendered with.
set -euo pipefail
skill=$(cd "$(dirname "$0")/.." && pwd)
dir=${1:?usage: bash new-film.sh <dir> [--no-install]}

if [ -e "$dir" ] && [ -n "$(ls -A "$dir" 2>/dev/null)" ]; then
  echo "refusing: $dir exists and is not empty" >&2; exit 1
fi
mkdir -p "$dir"
abs=$(cd "$dir" && pwd)
case "$abs/" in "$skill"/*) rmdir "$abs"; echo "refusing: put the film outside the skill folder" >&2; exit 1 ;; esac

cp -R "$skill/assets/template/." "$abs/"
mv "$abs/house-rules.md" "$abs/CLAUDE.md"   # stored under another name so it is not loaded as
                                            # instructions while Claude reads the skill itself
cp "$skill/scripts/"{render.mjs,sfx.mjs,beats.py,mix.sh,qa.sh} "$abs/"
mkdir -p "$abs"/{refs,audio,assets,docs,out}
printf 'node_modules/\nout/\n.env\n' > "$abs/.gitignore"
name=$(basename "$abs" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9._-]/-/g')
printf '{\n  "name": "%s",\n  "private": true\n}\n' "$name" > "$abs/package.json"

if [ "${2:-}" != "--no-install" ]; then
  (cd "$abs" && npm i -D --silent playwright && npx playwright install chromium)
fi
echo "film scaffolded at $abs"
echo "next: cd $abs && node render.mjs --serve   (preview)  |  node render.mjs --dur 9   (render)"
