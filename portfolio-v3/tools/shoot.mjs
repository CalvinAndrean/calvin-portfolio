// Usage: node tools/shoot.mjs <outDir> <stills|mobile|case|reduced>. Needs `npm run dev`. Steps the render clock by hand.
import { chromium } from 'playwright-core';
import { readdirSync, mkdirSync } from 'node:fs'; import { homedir } from 'node:os';
const [out, mode = 'stills'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const base = homedir() + '/Library/Caches/ms-playwright/', dir = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const b = await chromium.launch({ executablePath: `${base}${dir}/chrome-headless-shell-mac-arm64/chrome-headless-shell`, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const m = mode === 'mobile', page = await b.newPage({ viewport: m ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: m ? 2 : 1, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
const role = +(process.argv[4] ?? 0); page.on('console', e => ['error', 'warning'].includes(e.type()) && console.log(mode, e.type(), e.text().slice(0, 600))); page.on('pageerror', e => console.log(mode, 'pageerror', e.message));
await page.goto('http://127.0.0.1:4322' + (mode === 'case' ? '/work/system-documentation/' : '/') + '?capture'); await page.waitForFunction('window.__step', null, { timeout: 30000 });
const vh = m ? 844 : 900, tops = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-scene]')].map(e => [e.dataset.scene, [e.offsetTop, e.offsetHeight]])));
const S = mode === 'case' ? [['title', 0], ['body', 0], ['body', .3], ['body', .55], ['body', .8], ['body', 1]] : [['hero', 0], ['hero', .55], ['know', .08], ['know', .35], ['know', .6], ['know', .9], ['read', .13], ['read', .3], ['read', .5], ['fix', .5], ['finly', .5], ['map', .1], ['map', .5], ['about', .35], ['about', .9], ['contact', .6]];
if (process.argv[5]) await page.evaluate(n => document.querySelectorAll('[data-verb]')[n].click(), +process.argv[5]);
let i = 0; if (role) await page.evaluate(r => document.querySelectorAll('[data-role]')[r].click(), role); for (const [n, p] of S) { const y = tops[n][0] + p * (tops[n][1] - vh);
  await page.evaluate(async y => { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); for (let i = 0; i < 150; i++) __step(1 / 50); await new Promise(r => setTimeout(r, 650)); __step(1 / 60); }, y);
  await page.screenshot({ path: `${out}/${mode}-${String(i++).padStart(2, '0')}-${n}.png` }); }
console.log(mode, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await b.close();
