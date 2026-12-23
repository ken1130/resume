// Drawing kit. Everything here is a pure function of its arguments: same input, same picture.
export const C = {
  navy: '#14234B', navyDeep: '#0C1734', line: '#33466F', mid: '#6F8FBF', dim: '#8FA3C7', ice: '#D5E1F1', white: '#FFFFFF', gold: '#F4B52E',
};
export const FONT = '"Site Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rp = (t, a, b) => clamp((t - a) / (b - a));          // 0..1 while t goes from a to b
export const easeIn = (t) => t * t;
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const easeIO = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
export const back = (t) => (t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
export const ring = (t, f = 26, d = 6) => (t <= 0 ? 0 : Math.exp(-d * t) * Math.sin(f * t));   // wobble after a hit

export function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
export function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = fill; c.fill(); }
export function line(c, pts, w, color) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineWidth = w; c.strokeStyle = color; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
export function text(c, s, x, y, size, color, { align = 'center', weight = 800 } = {}) {
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(s, x, y);
}
export function at(c, x, y, { rot = 0, sx = 1, sy = 1 } = {}, f) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore();
}
export function cross(c, x, y, s, color) {
  line(c, [[x - s * 0.4, y - s * 0.4], [x + s * 0.4, y + s * 0.4]], s * 0.26, color);
  line(c, [[x + s * 0.4, y - s * 0.4], [x - s * 0.4, y + s * 0.4]], s * 0.26, color);
}

// A path of hops. pts: [{ t, x, y, h }], h = height of the arc that ARRIVES at that point (0 = straight roll).
export function hops(q, pts) {
  let i = 1;
  while (i < pts.length - 1 && q > pts[i].t) i++;
  const a = pts[i - 1], b = pts[i], k = rp(q, a.t, b.t), h = b.h ?? 0;
  let sq = 0;
  pts.forEach((p) => { if (p.hit) { const d = q - p.t; if (d > -0.012) sq += p.hit * Math.exp(-Math.abs(d) * 42) * Math.cos(d * 60); } });
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - h * 4 * k * (1 - k), rot: lerp(a.rot ?? 0, b.rot ?? 0, k), sq };
}
