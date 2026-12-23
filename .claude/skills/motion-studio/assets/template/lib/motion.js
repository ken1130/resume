// Motion helpers. Every function is a pure function of time, so seek(t) stays deterministic.
// Loaded as a classic <script> (not a module): index.html is opened over file://, where
// Chromium blocks ES module imports.
//
// Source: spring / rng / track / indicator / swapAlpha / loopT are from Movez's
// "How to build motion design studio with Opus 5.5" (2026-09-27). SPRINGS presets and the
// `width` parameter on indicator() are additions; see references/motion.md.

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, p) => a + (b - a) * p;

// Closed-form damped spring, 0 → 1. k = stiffness, d = damping.
function spring(t, k = 170, d = 26) {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k), z = d / (2 * w0);
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);      // z >= 1 treated as critical
}

// [k, d] presets. Overshoot / settle (to 1%) measured numerically.
const SPRINGS = {
  snappy:  [320, 30],   // ζ 0.84 · 0.8% overshoot · 0.24s — buttons, toggles, leading edges
  default: [170, 26],   // ζ 1.00 · no overshoot  · 0.51s — cards, containers, camera
  heavy:   [90, 19],    // ζ 1.00 · no overshoot  · 0.70s — big type, 3D objects, logo lockups
  playful: [200, 14],   // ζ 0.49 · 16.7% overshoot · 0.62s — mascots, stickers
};
const springP = (t, preset = 'default') => spring(t, ...SPRINGS[preset]);

// Seeded noise (mulberry32). Never Math.random: the render must be identical every run.
function rng(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// A value that changes target several times: one spring per change, summed.
// keys: [[time, value], ...] sorted by time. Frame 812 never needs frames 0–811.
function track(t, keys, k = 170, d = 26) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++)
    v += (keys[i][1] - keys[i - 1][1]) * spring(t - keys[i][0], k, d);
  return v;
}

// A tab indicator that stretches: leading edge is stiffer than trailing edge.
function indicator(t, stops, width = 120) {        // stops: [[time, x], ...]
  const lead = track(t, stops, 320, 30);
  const trail = track(t, stops, 140, 22);
  return { left: Math.min(lead, trail), right: Math.max(lead, trail) + width };
}

// Text inside a morphing box: in after the morph starts, out before the next one.
function swapAlpha(t, tIn, tOut) {
  return Math.min(clamp((t - tIn - 0.08) / 0.12), clamp((tOut - 0.1 - t) / 0.1));
}

// Seamless loop: wrap time so the last frame lands on the first.
const loopT = (t, dur) => ((t % dur) + dur) % dur;
