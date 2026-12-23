// One short animation per project, drawn in a 1000 x 1000 box. q runs 0..1 and is the only input.
// tok(q) = where the coin / ball / block is, draw(c, q) = behind it, front(c, q) = in front of it.
import { C, rp, lerp, easeIn, easeOut, easeIO, back, ring, rr, text, at, cross, hops, disc } from './kit.js';

// Payment: the coin checks every invoice and picks out the ones that do not match.
const COLS = 13, ROWS = 9, BAD = [9, 17, 30, 34, 45, 51, 60, 67, 74, 80, 88, 94, 99, 107, 113];
const cell = (i) => [92 + (i % COLS) * 68, 110 + Math.floor(i / COLS) * 76];
const slip = (c, fill) => {
  rr(c, -20, -25, 40, 50, 6, fill);
};
const payment = {
  tok(q) {
    const u = rp(q, 0, 0.72), m = easeIO(rp(u, 0.82, 1));
    return { x: lerp(500 + 330 * Math.sin(u * 9), 500, m), y: lerp(-80, 790, u) - 0, r: 54 * (1 - easeIn(rp(q, 0.72, 0.8))), rot: u * 9.42, kind: 'coin' };
  },
  draw(c, q) {
    const k = this.tok(Math.min(q, 0.72));
    for (let i = 0; i < COLS * ROWS; i++) {
      if (BAD.includes(i)) continue;
      let [x, y] = cell(i);
      const dx = x - k.x, dy = y - k.y, d = Math.hypot(dx, dy) || 1, f = q < 0.72 ? Math.max(0, 130 - d) / 130 * 40 / d : 0;
      at(c, x + dx * f, y + dy * f, {}, () => slip(c, y < k.y ? C.ice : C.line));
    }
    BAD.forEach((id, n) => {
      const [x, y] = cell(id), hit = back(rp(k.y, y, y + 90)), go = easeIO(rp(q, 0.72 + n * 0.008, 0.88 + n * 0.008));
      at(c, lerp(x, 80 + n * 60, go), lerp(y, 890, go), { rot: (1 - go) * hit * (n % 2 ? 0.16 : -0.16), sx: 1 + 0.12 * hit, sy: 1 + 0.12 * hit }, () => {
        slip(c, hit > 0.05 ? C.gold : C.line); if (hit > 0.4) cross(c, 0, 0, 20, C.navy);
      });
    });
  },
};

// Sports: every leg of the parlay hits; the rounding error falls off and the verdict turns over.
const HOOPS = [[250, 190, '1.85'], [510, 330, '2.10'], [770, 470, '1.60']], HT = [0.14, 0.3, 0.46];
const rim = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, 98, 27, 0, a, b); c.lineWidth = 16; c.strokeStyle = C.gold; c.lineCap = 'round'; c.stroke(); };
const sports = {
  tok(q) {
    const pts = [{ t: 0, x: 250, y: -90 }];
    HOOPS.forEach(([x, y], i) => pts.push({ t: HT[i], x, y: y + 20, h: i ? 190 : 0, rot: i * 2 + 1 }));
    pts.push({ t: 0.57, x: 790, y: 718, rot: 6.2832, hit: 0.3 }, { t: 1, x: 790, y: 718, rot: 6.2832 });
    return { ...hops(q, pts), r: 52, kind: 'ball' };
  },
  draw(c, q) {
    HOOPS.forEach(([x, y, odd]) => { rim(c, x, y, Math.PI, 2 * Math.PI); text(c, odd, x - 168, y + 4, 50, C.ice, { weight: 600 }); });
    text(c, '6.216', 90, 868, 88, C.white, { align: 'left', weight: 700 });
    const x0 = 90 + c.measureText('6.216').width;
    [...'000000000001'].forEach((ch, i) => {
      const k = rp(q, 0.58 + i * 0.008, 0.76 + i * 0.008);
      at(c, x0 + 14 + i * 23, 883 + easeIn(k) * 420, { rot: k * (i % 2 ? 1.4 : -1.4) }, () => text(c, ch, 0, 0, 38, C.dim, { weight: 600 }));
    });
    const f = easeOut(rp(q, 0.76, 0.92)), hit = ring(rp(q, 0.57, 0.84), 28, 6) * 10;
    at(c, 790, 856 + hit, { sy: Math.max(0.03, Math.abs(1 - 2 * f)) }, () => {
      rr(c, -115, -86, 230, 172, 22, f > 0.5 ? C.gold : C.line);
      text(c, f > 0.5 ? '贏' : '輸', 0, 6, 108, f > 0.5 ? C.navy : C.white, { weight: 800 });
    });
  },
  front(c) { HOOPS.forEach(([x, y]) => rim(c, x, y, 0, Math.PI)); },
};

// Game: the last block clears the row and the game goes out to both stores.
const CELL = 60, X0 = 320, Y0 = 880;
const STACK = [[0, '111011', C.ice], [1, '110011', C.mid], [2, '110001', C.ice], [3, '100001', C.mid], [4, '000001', C.ice]];
const brick = (c, x, y, r, fill) => rr(c, x - r, y - r, 2 * r, 2 * r, 8, fill);
const game = {
  tok(q) {
    const x = X0 + CELL * 3.5, y = Y0 - 30;
    return { ...hops(q, [{ t: 0, x: X0 + 150, y: 170 }, { t: 0.2, x: X0 + 150, y: 380 }, { t: 0.28, x, y: 450 }, { t: 0.5, x, y, hit: 0.15 }, { t: 1, x, y }]), r: 28, kind: 'block' };
  },
  draw(c, q) {
    rr(c, 286, 50, 428, 900, 62, C.white); rr(c, 302, 66, 396, 868, 48, C.navyDeep); rr(c, 445, 86, 110, 24, 12, C.white);
    const burst = rp(q, 0.52, 0.68), fall = easeIn(rp(q, 0.64, 0.74));
    STACK.forEach(([r, cells, color]) => [...cells].forEach((on, i) => {
      if (on === '0') return;
      const x = X0 + CELL * (i + 0.5), y = Y0 - CELL * (r + 0.5);
      if (r) brick(c, x, y + CELL * fall, 28, color);
      else if (burst < 1) brick(c, x, y, 28 * (1 - easeIn(burst)), burst > 0 ? C.gold : color);
    }));
    [['iOS', 145, 0.72], ['Android', 855, 0.8]].forEach(([s, x, t]) => {
      const k = back(rp(q, t, t + 0.16)); if (k <= 0) return;
      at(c, lerp(500, x, Math.min(1, k)), 500, { sx: k, sy: k }, () => { rr(c, -112, -50, 224, 100, 20, C.gold); text(c, s, 0, 4, 46, C.navy, { weight: 700 }); });
    });
  },
};

export const SCENES = { payment, sports, game };

export function drawToken(c, p) {
  if (p.r < 1) return;
  const { r } = p, sq = p.sq || 0;
  c.save(); c.translate(p.x, p.y + r * sq); c.scale(1 + sq * 0.8, 1 - sq); c.rotate(p.rot || 0);
  if (p.kind === 'block') rr(c, -r, -r, 2 * r, 2 * r, 8, C.gold);
  else {
    disc(c, 0, 0, r, C.gold); c.strokeStyle = C.navy; c.lineWidth = r * 0.07; c.beginPath();
    if (p.kind === 'coin') { c.arc(0, 0, r * 0.8, 0, 7); c.stroke(); text(c, '元', 0, r * 0.05, r * 0.9, C.navy, { weight: 800 }); }
    else {
      c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke();
      c.beginPath(); c.arc(-r * 1.3, 0, r * 0.95, -0.82, 0.82); c.stroke(); c.beginPath(); c.arc(r * 1.3, 0, r * 0.95, 2.32, 3.96); c.stroke();
    }
  }
  c.restore();
}
