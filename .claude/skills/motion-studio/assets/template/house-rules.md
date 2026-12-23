# Motion studio rules

Claude Code reads this file on every run in this folder, so these rules apply to every film made
here. Adapted from Movez's "How to build motion design studio with Opus 5.5" (2026-09-27).

## Render contract
- Every film is a pure function of time: `window.seek(t)` paints frame t.
- No CSS transitions, no setTimeout, no requestAnimationFrame in render mode,
  no state carried between frames. Seeded noise only (`rng(seed)`), never Math.random.
- Everything frame 0 needs (fonts, images, beats.json) is awaited in `window.ready`.
- Render with `node render.mjs`; it encodes H.264 yuv420p, CRF 16.
- Write scenes in layout units (`L.u`, `L.cx`, `L.portrait`), not fixed pixels.

## Look
- Banned defaults: centered title on gradient, everything fading in,
  corner labels and frame borders, glow on UI chrome, generic particle bursts.
- One display face, one UI face. One accent color unless the brief says otherwise.
- Every 2 to 4 seconds something new must happen on screen.
- Springs from lib/motion.js instead of easing curves. Any value with more than one target
  uses `track()`. Tiny overshoot on UI, none on type.

## Sound
- Score and SFX are synthesized in code unless a track is supplied.
- Place hits on the measured beat grid (beats.json). Loudness -14 LUFS (`bash mix.sh`).

## Loop before you show me anything
1. Render one frame per beat as stills (`node render.mjs --at …`), tile them
   (`bash qa.sh stills`) and LOOK at the contact sheet.
2. Score it 1-10 on: hook in first 2s, readability at phone size,
   motion quality, variety, brand accuracy, sound sync.
3. Fix the 3 worst problems. Repeat until every score is 8+.
4. Only then do the full render.
