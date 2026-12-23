// Plays each project's animation once, when it comes into view. Scrolling itself is never touched.
import { FONT } from './kit.js';
import { SCENES, drawToken } from './scenes.js';

const LENGTH = 3400;                                                       // ms

export async function startFilm({ reduced }) {
  const films = [...document.querySelectorAll('canvas[data-scene]')].map((el) => ({ el, c: el.getContext('2d'), scene: SCENES[el.dataset.scene], q: reduced ? 1 : 0 }));
  const draw = ({ el, c, scene, q }) => {
    const k = el.width / 1000;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 1000, 1000);
    scene.draw(c, q); drawToken(c, scene.tok(q)); scene.front?.(c, q);
  };
  const size = () => films.forEach((f) => { f.el.width = f.el.height = Math.round(f.el.clientWidth * Math.min(2, devicePixelRatio || 1)); draw(f); });

  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${FONT}`, '元輸贏0')));
  size();
  new ResizeObserver(size).observe(films[0].el);
  addEventListener('beforeprint', () => films.forEach((f) => { f.q = 1; draw(f); }));
  if (reduced) return;
  const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    seen.unobserve(en.target);
    const f = films.find((x) => x.el === en.target), t0 = performance.now();
    const tick = (now) => { f.q = Math.max(f.q, Math.min(1, (now - t0) / LENGTH)); draw(f); if (f.q < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.55 });
  films.forEach((f) => seen.observe(f.el));
}
