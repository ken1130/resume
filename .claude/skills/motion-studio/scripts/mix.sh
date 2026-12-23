#!/usr/bin/env bash
# Mix audio stems, normalize to -14 LUFS (two-pass loudnorm), mux onto the silent render.
#
#   bash mix.sh out/silent.mp4 out/final.mp4 audio/score.wav out/sfx.wav [more.wav ...]
#
# Audio is padded or cut to the video's length; the measured loudness is printed at the end.
# (Addition: the article states the -14 LUFS target but ships no mix step.)
set -euo pipefail
[ $# -ge 3 ] || { echo "usage: bash mix.sh <silent.mp4> <final.mp4> <audio> [audio ...]" >&2; exit 1; }
video=$1 out=$2; shift 2

inputs=()
labels=""
i=1
for a in "$@"; do inputs+=(-i "$a"); labels+="[$i:a]"; i=$((i + 1)); done
if [ $# -gt 1 ]; then pre="${labels}amix=inputs=$#:duration=longest:normalize=0,"; else pre="[1:a]"; fi
target="I=-14:TP=-1:LRA=20"

# Pass 1: measure the mix (input 0 is the video, so audio labels start at 1).
stats=$(ffmpeg -hide_banner -nostats -i "$video" "${inputs[@]}" \
  -filter_complex "${pre}loudnorm=$target:print_format=json" -f null - 2>&1)
m() { echo "$stats" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p" | tail -1; }
measured="measured_I=$(m input_i):measured_TP=$(m input_tp):measured_LRA=$(m input_lra)"
measured="$measured:measured_thresh=$(m input_thresh):offset=$(m target_offset):linear=true"

# Pass 2: apply the measured correction, resample back from loudnorm's 192 kHz, mux.
ffmpeg -y -loglevel error -i "$video" "${inputs[@]}" \
  -filter_complex "${pre}loudnorm=$target:$measured,aresample=48000,apad[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$out"

lufs=$(ffmpeg -nostats -i "$out" -filter_complex ebur128 -f null - 2>&1 | awk '/I:/ {v=$2} END {print v}')
echo "wrote $out (integrated loudness ${lufs} LUFS)"
