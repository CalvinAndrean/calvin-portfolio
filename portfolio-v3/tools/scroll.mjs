// Real wheel-scrolling, in every engine: does any 3D block cover text, and does anything outlive its section?
// Usage: node tools/scroll.mjs <outDir> [origin] [engines] [sizes]. Needs ffmpeg.
import { chromium, firefox, webkit } from 'playwright-core';
import { readdirSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { homedir } from 'node:os'; import { execFileSync } from 'node:child_process';
const [out, O = 'http://127.0.0.1:4322', engines = 'chromium,firefox,webkit', sizes = 'desktop,phone', path = '/'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const base = homedir() + '/Library/Caches/ms-playwright/', shell = readdirSync(base).find(d => d.startsWith('chromium_headless_shell'));
const SIZE = { desktop: { width: 1288, height: 915 }, phone: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 }, sideways: { width: 844, height: 390 } }; let bad = 0;
const run = async (name, size) => { const tag = `${name}-${size}${path.replace(/\W+/g, '-').replace(/-$/, '')}`, log = m => { bad++; console.log('FAIL', tag, m); }, t0 = Date.now();
  const b = await { chromium, firefox, webkit }[name].launch(name === 'chromium' ? { executablePath: `${base}${shell}/chrome-headless-shell-mac-arm64/chrome-headless-shell`, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] } : {});
  const page = await b.newPage({ viewport: SIZE[size] }), { width: w, height: h } = SIZE[size]; page.on('pageerror', e => log('pageerror ' + e.message)); page.on('console', m => m.type() === 'error' && log('console ' + m.text().slice(0, 300)));
  await page.goto(O + path); await page.waitForSelector('html.ready', { timeout: 30000 }); await page.waitForTimeout(1800);
  if (await page.evaluate(() => document.documentElement.classList.contains('flat'))) log('no WebGL');
  await page.addStyleTag({ content: 'html.probe body *:not(#stage){visibility:hidden!important;transition:none!important}' }); await page.mouse.move(w - 5, h / 2);
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), N = Math.min(42, Math.ceil(total / Math.min(500, h * .7))); let n = 0;
  const look = async dir => { const y = await page.evaluate(() => scrollY), jpg = await page.screenshot({ type: 'jpeg', quality: 60 });
    // Text that is really on screen, then the 3D layer alone.
    const info = await page.evaluate(() => { const r = []; const vis = e => { for (; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (+c.opacity < .3 || c.visibility === 'hidden' || c.display === 'none' || e.classList.contains('sr')) return false; } return true; };
      document.querySelectorAll('main :is(h2,h3,h4,p,li,label,.btn,.verb,output)').forEach(e => { if (!e.textContent.trim() || !vis(e) || e.closest('.case-body,.next')) return; /* those two have a solid background above the 3D layer */ const g = document.createRange(); g.selectNodeContents(e); for (const q of g.getClientRects()) if (q.width > 8 && q.bottom > 4 && q.top < innerHeight - 4) r.push([q.left, q.top, q.right, q.bottom, e.textContent.trim().slice(0, 26), e.closest('[data-scene],section')?.className]); });
      document.documentElement.classList.add('probe'); return { r, bg: getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number), y: scrollY }; });
    const png = await page.screenshot({ scale: 'css' }); await page.evaluate(() => document.documentElement.classList.remove('probe'));
    const tmp = `${out}/.${tag}`; writeFileSync(tmp + '.png', png); execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', tmp + '.png', '-f', 'rawvideo', '-pix_fmt', 'rgb24', tmp + '.raw'], { stdio: 'ignore' }); const px = readFileSync(tmp + '.raw');
    const hits = {}; for (const [l, t, r, b, text, sec] of info.r) { let c = 0, a = 0; for (let Y = Math.max(0, t | 0); Y < Math.min(h, b); Y += 3) for (let X = Math.max(0, l | 0); X < Math.min(w, r); X += 3) { const i = (Y * w + X) * 3; a++; if (Math.abs(px[i] - info.bg[0]) + Math.abs(px[i + 1] - info.bg[1]) + Math.abs(px[i + 2] - info.bg[2]) > 150) c++; } if (a > 20 && c / a > .06) hits[`${sec}: "${text}"`] = Math.max(hits[`${sec}: "${text}"`] ?? 0, Math.round(c / a * 100)); }
    const id = `${tag}-${dir}-${String(n++).padStart(2, '0')}`; writeFileSync(`${out}/${id}.jpg`, jpg); for (const [k, v] of Object.entries(hits)) log(`${dir} y=${y} (${id}) ${k} covered ${v}%`); };
  for (let i = 0; i <= N; i++) { await look('down'); await page.mouse.wheel(0, total / N); await page.waitForTimeout(620); }
  const end = await page.evaluate(() => scrollY); if (end < total - 5) log(`only reached ${end}/${total}`);
  // Back up in big fast flicks: nothing may be left behind once it settles.
  n = 0; for (let i = 0; i < 9; i++) { await page.mouse.wheel(0, -total / 8); await page.waitForTimeout(850); await look('up'); }
  if (await page.evaluate(() => scrollY) > 5) log('did not get back to the top');
  execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', `${out}/${tag}-down-*.jpg`, '-vf', `scale=${size === 'phone' ? 170 : size === 'tablet' ? 220 : 330}:-1,tile=${size === 'desktop' ? '7x7' : '15x3'}:padding=3`, '-frames:v', '1', `${out}/sheet-${tag}.jpg`], { stdio: 'ignore' });
  console.log('done', tag, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await b.close(); };
const jobs = engines.split(',').flatMap(e => sizes.split(',').map(s => [e, s])); await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await run(...j).catch(e => { bad++; console.log('FAIL', e.message.slice(0, 400)); }); }));
console.log(bad, 'failures'); process.exit(bad ? 1 : 0);
