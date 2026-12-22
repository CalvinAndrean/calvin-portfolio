// Usage: node tools/record.mjs <frameDir> <0|1|2>. Renders a scroll-through frame by frame at 30fps, in three independent parts.
import { chromium } from 'playwright-core';
import { readdirSync, mkdirSync } from 'node:fs'; import { homedir } from 'node:os';
const [out, part] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const base = homedir() + '/Library/Caches/ms-playwright/', dir = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const b = await chromium.launch({ executablePath: `${base}${dir}/chrome-headless-shell-mac-arm64/chrome-headless-shell`, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage({ viewport: { width: 1280, height: 800 } }); page.on('pageerror', e => console.log('pageerror', e.message));
await page.goto('http://127.0.0.1:4322/?capture'); await page.waitForFunction('window.__step');
const T = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-scene]')].map(e => [e.dataset.scene, [e.offsetTop, e.offsetHeight]])));
const at = (n, p) => T[n][0] + p * (T[n][1] - 800);
// [seconds, scrollY] keyframes
const K = [[[0, 0], [5.5, 0], [8, at('hero', .52)], [9, at('hero', .56)], [11, at('know', .06)], [12.5, at('know', .12)], [14.5, at('know', .36)], [17, at('know', .62)], [19, at('know', .86)]],
  [[0, at('know', .86)], [5.5, at('know', .9)], [7, at('read', 0)], [14, at('read', 1)], [15, at('fix', 0)], [19, at('fix', .95)]],
  [[0, at('fix', .95)], [2, at('finly', .5)], [7, at('finly', .52)], [9, at('map', .02)], [13, at('map', .9)], [15, at('about', .15)], [17, at('about', .9)], [18.5, at('contact', .6)], [20, at('contact', .7)]]][part];
const end = K.at(-1)[0], N = end * 30;
if (+part) await page.evaluate(y => { scrollTo(0, y); for (let i = 0; i < 90; i++) __step(1 / 30); }, K[0][1]);
for (let f = 0; f < N; f++) { const t = f / 30, i = Math.max(0, K.findIndex(k => k[0] > t) - 1), [a, y0] = K[i], [z, y1] = K[i + 1], x = (t - a) / (z - a), y = y0 + (y1 - y0) * (x * x * (3 - 2 * x));
  if (+part === 0 && t > 1.7 && t < 4.2) { const u = (t - 1.7) / 2.5; await page.mouse.move(120 + u * 700, 230 + Math.sin(u * 6) * 150); }
  if (+part === 0 && f === 129) await page.mouse.move(1000, 760);
  if (+part === 0 && t >= 4.3 && t < 5.2) await page.evaluate(v => { const s = document.querySelector('#temperature'); s.value = v; s.dispatchEvent(new Event('input')); }, .7 + (t - 4.3) * 1.4);
  if (+part === 0 && f === 150) await page.evaluate(() => document.querySelectorAll('[data-verb]')[2].click());
  if (+part === 1 && (f === 45 || f === 105)) await page.evaluate(i => document.querySelectorAll('[data-role]')[i].click(), f === 45 ? 1 : 2);
  await page.evaluate(y => { scrollTo(0, y); __step(1 / 30); }, y);
  await page.screenshot({ path: `${out}/${part}-${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
await b.close();
