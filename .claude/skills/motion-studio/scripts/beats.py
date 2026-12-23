#!/usr/bin/env python3
"""Measure a supplied track's beat grid. The animation reads the output file.

    python3 beats.py audio/track.wav > beats.json

Output: {"bpm", "beats", "downbeats", "hits"}
  beats     -> state changes go here
  downbeats -> big moments go here (every 4th beat, 4/4 assumed)
  hits      -> SFX go here (onset peaks)

Needs: pip install numpy librosa soundfile

From beats.py in Movez's "How to build motion design studio with Opus 5.5" (2026-09-27).
Changed: downbeats were beats[::4], which is off by a beat whenever the tracker misses the
first beat. Now the phase (0-3) whose beats carry the most energy below 200 Hz is used.
Still a heuristic: listen, and shift the phase if the music's accents fall elsewhere.
"""
import sys, json, numpy as np, librosa

y, sr = librosa.load(sys.argv[1], sr=None, mono=True)
tempo, frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
beats = librosa.frames_to_time(frames, sr=sr).round(3).tolist()

onset = librosa.onset.onset_strength(y=y, sr=sr)
peaks = librosa.util.peak_pick(onset, pre_max=3, post_max=3, pre_avg=3,
                               post_avg=5, delta=0.5, wait=10)
# Downbeats usually carry the kick / bass: score each of the 4 phases by energy below 200 Hz.
spec = np.abs(librosa.stft(y))
low = spec[librosa.fft_frequencies(sr=sr) < 200].sum(axis=0)
strength = low[np.minimum(frames, len(low) - 1)] if len(frames) else np.array([])
phase = max(range(4), key=lambda p: float(strength[p::4].mean())) if len(beats) >= 4 else 0
json.dump({
    "bpm": float(np.atleast_1d(tempo)[0]),
    "beats": beats,
    "downbeats": beats[phase::4],
    "hits": librosa.frames_to_time(peaks, sr=sr).round(3).tolist(),
}, sys.stdout, indent=1)
