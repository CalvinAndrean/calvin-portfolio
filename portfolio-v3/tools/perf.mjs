// Live-mode frame times while wheel-scrolling the whole page (no capture stepping).
import { chromium } from 'playwright-core';
import { readdirSync } from 'node:fs'; import { homedir } from 'node:os';
const base = homedir() + '/Library/Caches/ms-playwright/', dir = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const b = await chromium.launch({ executablePath: `${base}${dir}/chrome-headless-shell-mac-arm64/chrome-headless-shell`, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); page.on('pageerror', e => console.log('pageerror', e.message));
await page.goto('http://127.0.0.1:4322/'); await page.waitForSelector('html.ready'); await page.waitForTimeout(1500);
await page.evaluate(() => { window.f = []; let p = performance.now(); const l = n => { f.push([n - p, scrollY]); p = n; requestAnimationFrame(l); }; requestAnimationFrame(l); });
await page.mouse.move(700, 450); for (let i = 0; i < 110; i++) { await page.mouse.wheel(0, 330); await page.waitForTimeout(110); }
console.log(await page.evaluate(() => { const d = f.slice(5).map(x => x[0]).sort((a, b) => a - b), q = p => +d[Math.floor(d.length * p)].toFixed(1); return { frames: d.length, median: q(.5), p95: q(.95), p99: q(.99), max: +d.at(-1).toFixed(1), reached: Math.round(scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%', canvas: document.querySelector('#stage').width }; })); await b.close();
