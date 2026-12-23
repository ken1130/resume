import { startFilm } from './film/play.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
startFilm({ reduced });

/* ---------- the photo coin turns over when clicked ---------- */
const coin = $('coin'), turn = coin.firstElementChild;
let turning = false;
coin.addEventListener('click', async () => {
  if (turning) return;
  turning = true;
  const shut = { transform: 'scaleX(0)' }, open = { transform: 'scaleX(1)' };
  if (!reduced) await turn.animate([open, shut], { duration: 180, easing: 'ease-in' }).finished;
  coin.classList.toggle('turned');
  if (!reduced) await turn.animate([shut, open], { duration: 260, easing: 'ease-out' }).finished;
  turning = false;
});

/* ---------- nav: mark the section in view ---------- */
const links = new Map([...document.querySelectorAll('.site-head a:not(.cta)')].map((a) => [a.hash.slice(1), a]));
const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
  const a = links.get(en.target.id);
  if (en.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54% 0px' });
links.forEach((_, id) => spy.observe($(id)));

/* ---------- copy email ---------- */
const copy = $('copy');
copy.addEventListener('click', async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(copy.dataset.mail); } catch { ok = false; }
  copy.textContent = ok ? '已複製' : '複製失敗，請手動選取上面的 Email';
  setTimeout(() => { copy.textContent = '複製 Email'; }, 2200);
});

/* ---------- project reader: docs/projects/<name>.md, deep link #doc=<name> ---------- */
const reader = $('reader'), body = $('reader-body');
const DOCS = Object.fromEntries([...document.querySelectorAll('[data-doc]')].map((a) => [a.dataset.doc, a.dataset.title]));
const cache = new Map();
let parser;
const loadParser = () => (parser ??= new Promise((ok, fail) => {          // only fetched when a document is opened
  const s = document.createElement('script'); s.src = 'assets/vendor/marked.min.js';
  s.onload = ok; s.onerror = () => { parser = null; fail(new Error('marked')); }; document.head.append(s);
}));
const wanted = () => { const m = location.hash.match(/^#doc=([\w-]+)$/); return m && DOCS[m[1]] ? m[1] : null; };

async function sync() {
  const name = wanted();
  if (!name) { if (reader.open) reader.close(); return; }
  $('reader-title').textContent = DOCS[name];
  if (!reader.open) { reader.showModal(); document.documentElement.classList.add('lock'); }
  reader.scrollTop = 0;
  if (!cache.has(name)) {
    body.innerHTML = '<p>載入中…</p>';
    try {
      const [res] = await Promise.all([fetch(`docs/projects/${name}.md`), loadParser()]);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cache.set(name, window.marked.parse(await res.text()));
    } catch {
      if (wanted() === name) body.innerHTML = '<p>這份專案經歷沒有載入成功。請重新整理頁面再試一次。</p>';
      return;
    }
  }
  if (wanted() !== name) return;                                          // closed or switched while loading
  body.innerHTML = cache.get(name);
  body.querySelectorAll('table').forEach((t) => { const w = document.createElement('div'); w.className = 'table'; t.before(w); w.append(t); });
  body.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
}
reader.addEventListener('close', () => {
  document.documentElement.classList.remove('lock');
  if (wanted()) history.replaceState(null, '', location.pathname + location.search);
});
$('reader-close').addEventListener('click', () => reader.close());
reader.addEventListener('click', (e) => { if (e.target === reader) reader.close(); });
addEventListener('hashchange', sync);
sync();
