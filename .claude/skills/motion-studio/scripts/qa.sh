#!/usr/bin/env bash
# Frames for Claude to look at, plus loop and determinism checks. Run from the film folder.
#
#   bash qa.sh contact [video]           out/contact.png   30 frames spread over the film, 6 across
#   bash qa.sh phone [video]             out/phone.png     15 frames at 360 px wide (phone readability)
#   bash qa.sh strip <t> [video]         out/strip.png     12 consecutive frames from t-0.1s (pops, overlaps)
#   bash qa.sh stills                    out/stills_contact.png   tiles out/stills/*.png (render.mjs --at/--every)
#   bash qa.sh poster <t> [video]        out/poster.png
#   bash qa.sh loop [video]              out/loop_check.mp4  the film twice back to back; watch the seam
#   bash qa.sh determinism [secs] [render args]   render twice, compare decoded-frame hashes
#   bash qa.sh all [video]               contact + phone + loop
#
# video defaults to out/final.mp4, falling back to out/silent.mp4.
# Based on the QA commands in Movez's "How to build motion design studio with Opus 5.5"
# (2026-09-27). Added: sheets spread over the whole film instead of the first 15 s.
set -euo pipefail
cmd=${1:-all}; [ $# -gt 0 ] && shift

ff() { ffmpeg -y -loglevel error "$@"; }
pick() { if [ -n "${1:-}" ]; then echo "$1"; elif [ -f out/final.mp4 ]; then echo out/final.mp4; else echo out/silent.mp4; fi; }
spread() { # fps that yields $2 frames across the whole of $1
  awk -v n="$2" -v d="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")" 'BEGIN { printf "%.5f", n / d }'
}

contact() { local v; v=$(pick "${1:-}")
  ff -i "$v" -vf "fps=$(spread "$v" 30),scale=iw/4:-1,tile=6x5" -frames:v 1 out/contact.png
  echo "wrote out/contact.png"; }
phone() { local v; v=$(pick "${1:-}")
  ff -i "$v" -vf "fps=$(spread "$v" 15),scale=360:-1,tile=5x3" -frames:v 1 out/phone.png
  echo "wrote out/phone.png"; }
loop() { local v; v=$(pick "${1:-}")
  ff -stream_loop 1 -i "$v" -c copy out/loop_check.mp4
  echo "wrote out/loop_check.mp4"; }

case "$cmd" in
  contact) contact "${1:-}" ;;
  phone) phone "${1:-}" ;;
  loop) loop "${1:-}" ;;
  strip)
    t=${1:?usage: bash qa.sh strip <t> [video]}; v=$(pick "${2:-}")
    ff -ss "$(awk -v t="$t" 'BEGIN { s = t - 0.1; printf "%.3f", (s < 0 ? 0 : s) }')" -i "$v" \
      -vf "scale=320:-1,tile=12x1" -frames:v 1 out/strip.png
    echo "wrote out/strip.png" ;;
  stills)
    n=$(ls out/stills/*.png 2>/dev/null | wc -l | tr -d ' ')
    [ "$n" -gt 0 ] || { echo "no stills: run node render.mjs --at … or --every … first" >&2; exit 1; }
    ff -pattern_type glob -i 'out/stills/*.png' -vf "scale=iw/4:-1,tile=6x$(( (n + 5) / 6 ))" \
      -frames:v 1 out/stills_contact.png
    echo "wrote out/stills_contact.png ($n stills)" ;;
  poster)
    t=${1:?usage: bash qa.sh poster <t> [video]}; v=$(pick "${2:-}")
    ff -ss "$t" -i "$v" -frames:v 1 out/poster.png
    echo "wrote out/poster.png" ;;
  determinism)
    secs=${1:-2}; [ $# -gt 0 ] && shift
    for run in a b; do node render.mjs --dur "$secs" --fps 30 --sub 1 --out "out/det_$run.mp4" "$@" >/dev/null; done
    a=$(ffmpeg -loglevel error -i out/det_a.mp4 -map 0:v -f md5 -)
    b=$(ffmpeg -loglevel error -i out/det_b.mp4 -map 0:v -f md5 -)
    rm -f out/det_a.mp4 out/det_b.mp4
    if [ "$a" = "$b" ]; then echo "deterministic: $a"; else echo "NOT deterministic: $a vs $b" >&2; exit 1; fi ;;
  all) contact "${1:-}"; phone "${1:-}"; loop "${1:-}" ;;
  *) sed -n '2,13p' "$0"; exit 1 ;;
esac
