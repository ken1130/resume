// Walk time, call window.seek(t) in headless Chromium, pipe frames into ffmpeg.
//
//   node render.mjs [--fps 60] [--dur <window.DUR>] [--from 0] [--sub 4] [--w 1080] [--h 1920] [--out out/silent.mp4]
//   node render.mjs --at 0,1.5,3 | --every 0.5               stills → out/stills/*.png, no video
//   node render.mjs --serve                                  live preview URL, no render
//
// Run from the film folder (index.html must be in cwd). The folder is served over a local
// HTTP server instead of file:// so fetch('beats.json'), @font-face and ES modules all work.
// --sub N renders N subframes per frame and blends them (tmix) into motion blur.
//
// Based on render.mjs from Movez's "How to build motion design studio with Opus 5.5"
// (2026-09-27). Added: local server, --w/--h/--from/--out, stills mode, window.ready,
// --dur defaulting to the page's window.DUR.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes('--' + k);
const FPS = Number(arg('fps', 60)), FROM = Number(arg('from', 0));
const SUB = Number(arg('sub', 4)), W = Number(arg('w', 1080)), H = Number(arg('h', 1920));
const OUT = arg('out', 'out/silent.mp4');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try {
    const body = await readFile(join(process.cwd(), path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

if (flag('serve')) {
  console.log(`preview: ${base}?w=${W}&h=${H}   (Ctrl+C to stop)`);
} else {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}?w=${W}&h=${H}&render=1`);
  await page.evaluate(() => window.ready ?? document.fonts.ready);
  if (errors.length || !(await page.evaluate(() => typeof window.seek === 'function'))) {
    console.error(errors.length ? `page error: ${errors.join('\n')}` : 'index.html defines no window.seek');
    process.exit(1);
  }
  const DUR = Number(arg('dur', null) ?? (await page.evaluate(() => window.DUR)) ?? 15);
  const canvas = page.locator('#c');
  const seek = (t) => page.evaluate((t) => window.seek(t), t);

  const every = arg('every', null);
  const at = arg('at', null);
  if (at || every) {
    const times = at ? at.split(',').map(Number)
      : Array.from({ length: Math.floor(DUR / Number(every)) }, (_, i) => FROM + i * Number(every));
    rmSync('out/stills', { recursive: true, force: true });
    mkdirSync('out/stills', { recursive: true });
    for (const t of times) {
      await seek(t);
      await canvas.screenshot({ path: `out/stills/${String(Math.round(t * 1000)).padStart(7, '0')}.png` });
    }
    console.log(`wrote ${times.length} stills to out/stills/`);
  } else {
    mkdirSync('out', { recursive: true });
    // tmix averages SUB consecutive subframes; select keeps the last of each group
    const vf = `tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/${FPS}/TB`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS * SUB),
      '-i', '-', '-vf', vf, '-r', String(FPS), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', OUT],
      { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));

    const total = Math.round(DUR * FPS * SUB);
    for (let i = 0; i < total; i++) {
      await seek(FROM + i / (FPS * SUB));
      const png = await canvas.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % (FPS * SUB) === 0) console.log(`rendered ${FROM + i / (FPS * SUB)}s / ${FROM + DUR}s`);
    }
    ff.stdin.end();
    const code = await done;
    if (code !== 0) { console.error(`ffmpeg exited with ${code}`); process.exitCode = 1; }
    else console.log(`wrote ${OUT}`);
  }
  await browser.close();
  server.close();
}
