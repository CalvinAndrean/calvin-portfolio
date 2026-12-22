import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import { block, type Block } from './blocks';
import { createTiles, TILE_COUNT } from './tiles';
import { createForms } from './forms';
import data from '../data/generated.json';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x: number, a: number, b: number) => clamp((x - a) / (b - a));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = THREE.MathUtils.lerp;
const damp = (a: number, b: number, l: number, dt: number) => mix(a, b, 1 - Math.exp(-l * dt));
const PAL = { pink: '#ffa9cf', tomato: '#ff5a36', butter: '#ffc933', sky: '#a9d2ff', green: '#0e4a34', white: '#ffffff', ink: '#12261d' };

export async function start() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const capture = import.meta.env.DEV && location.search.includes('capture');
  // Same condition as the stylesheet's stacked layout: phones and upright tablets. The scenes are built for one layout, so crossing over (turning a tablet) starts afresh.
  const stacked = matchMedia('(max-width: 759px), (max-width: 1100px) and (max-aspect-ratio: 1/1)'), small = stacked.matches; stacked.addEventListener?.('change', () => location.reload());
  await document.fonts.load('800 100px "Anybody Variable"', 'explain itself');

  const canvas = $<HTMLCanvasElement>('#stage')!;
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('flat'); $$('[data-bg]').forEach(s => { s.style.background = s.dataset.bg!; }); return; } // No WebGL: the stylesheet lays everything out as a plain page.
  let dpr = Math.min(devicePixelRatio, small ? 1.75 : 2);
  renderer.setPixelRatio(dpr); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .5, 120);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62; pm.dispose();
  const sun = new THREE.DirectionalLight('#fff', 2.1); sun.position.set(-5, 9, 11); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 });
  sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; scene.add(sun);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ opacity: .2, color: PAL.ink, depthWrite: false })); wall.position.z = -1.5; wall.receiveShadow = true; scene.add(wall);

  // ---------- Sections ----------
  const secs = $$('[data-scene]').map(el => ({ el, name: el.dataset.scene!, bg: new THREE.Color(el.dataset.bg), top: 0, h: 0 }));
  let W = 0, H = 10, vw = 0, vh = 0;
  const P = (name: string) => { const s = secs.find(s => s.name === name); if (!s) return { p: 0, inn: 0, out: 0, on: false };
    const inn = clamp((sy - s.top + vh) / vh), out = clamp((sy - s.top - s.h + vh) / vh);
    return { p: clamp((sy - s.top) / Math.max(1, s.h - vh)), inn, out, on: inn > 0 && out < 1 }; };
  let sy = 0;

  // ---------- Hero: the headline is made of tokens ----------
  const hero = new THREE.Group(), T = data.ids as Record<string, number[]>, tokens: { b: Block; home: THREE.Vector3; off: THREE.Vector3; vel: THREE.Vector3; r: number; i: number }[] = [];
  const mk = (t: string, c: string, k: string) => block(t, 2.1, c, k, String(T[t][0]));
  const VERBS = [['explain itself', 3.1], ['read any form', 2.9], ['plan the tests', 2.7], ['find the answer', 2.4], ['split the bill', 2.1]] as const;
  let heroY = 0, phraseW = 0, verbBlocks: Block[] = [], verb = 0, temp = .7, held = 0, locked = -1, random = false, over = false, verbGroup = new THREE.Group();
  if ($('[data-scene=hero]')) {
    ([['I', PAL.white, PAL.ink], ['teach', PAL.butter, PAL.ink], ['software', PAL.tomato, PAL.ink], ['to', PAL.sky, PAL.ink]] as const).forEach(([t, c, k], i) => {
      const b = mk(t, c, k); hero.add(b); tokens.push({ b, home: new THREE.Vector3(), off: new THREE.Vector3(), vel: new THREE.Vector3(), r: Math.sin(i * 9.1), i }); });
    // A phrase is one group with a block per word, because every word is its own token. On phones it breaks onto two lines.
    verbBlocks = VERBS.map(([v]) => { const ws = v.split(' ').map(t => mk(t, PAL.green, PAL.pink)), cut = small ? ws.length - 1 : ws.length, lines = [ws.slice(0, cut), ws.slice(cut)].filter(l => l.length), g = .2, G = new THREE.Group();
      const width = (l: Block[]) => l.reduce((a, b) => a + b.w + g, -g), w = Math.max(...lines.map(width)), h = lines.length * (2.1 + g) - g;
      lines.forEach((l, y) => { let x = -w / 2; l.forEach(b => { b.position.set(x + b.w / 2, h / 2 - 1.05 - y * (2.1 + g), 0); x += b.w + g; G.add(b); }); }); return Object.assign(G, { w, h }) as Block; }); verbBlocks.forEach((b, i) => { b.visible = i === 0; verbGroup.add(b); }); hero.add(verbGroup);
    tokens.push({ b: Object.assign(verbGroup, { w: 0, h: 2.1 }) as unknown as Block, home: new THREE.Vector3(), off: new THREE.Vector3(), vel: new THREE.Vector3(), r: .6, i: 4 });
    scene.add(hero);
  }
  const layoutHero = () => {
    if (!tokens.length) return;
    const g = .2, rows = [[0, 1], [2, 3], [4]], wOf = (i: number) => i === 4 ? verbBlocks[0].w : tokens[i].b.w;
    rows.forEach((r, y) => { let x = 0; r.forEach(i => { const w = wOf(i); tokens[i].home.set(i === 4 ? x : x + w / 2, ((small ? 1.5 : 1) - y) * (2.1 + g) - (small && y === 2 ? 1.15 : 0), 0); x += w + g; }); });
    const widest = Math.max(tokens[2].b.w + g + tokens[3].b.w, ...verbBlocks.map(b => b.w));
    const s = Math.min((W * (small ? .9 : .635)) / widest, small ? (H * .5) / 9 : (H * .7) / 6.7);
    hero.scale.setScalar(s); hero.position.set(-W / 2 + W * (small ? .05 : .055), small ? H * .16 : -H * .02, 0); heroY = hero.position.y;
  };
  const probs = () => { if (temp < .02) return VERBS.map((_, i) => +(i === 0)); const e = VERBS.map(([, l]) => Math.exp(l / temp)), s = e.reduce((a, b) => a + b); return e.map(x => x / s); };
  const showProbs = () => probs().forEach((p, i) => { const li = $$('[data-verb]')[i]; if (!li) return; li.style.setProperty('--p', (p * 100).toFixed(1)); li.querySelector('b')!.textContent = Math.round(p * 100) + '%'; li.toggleAttribute('data-on', i === verb); li.setAttribute('aria-pressed', String(i === locked)); });
  const setVerb = (i: number) => {
    if (i !== verb && verbBlocks.length) { const a = verbBlocks[verb], b = verbBlocks[i]; phraseW ||= a.w;
      // Words shrink away and grow back in place, one after another. Uniform scale only: squashing a block turns it into a tube.
      verbBlocks.forEach(P => P.children.forEach(w => gsap.killTweensOf(w.scale)));
      verbBlocks.forEach(P => { if (P !== a && P !== b) P.visible = false; });
      const all = (P: Block) => P.children.map(w => w.scale), size = (s: number) => ({ x: s, y: s, z: s });
      if (reduce) { a.visible = false; b.visible = true; all(b).forEach(s => s.setScalar(1)); }
      else {
        gsap.to(all(a), { ...size(.001), duration: .26, stagger: .05, ease: 'power2.in', onComplete: () => { a.visible = false; } });
        all(b).forEach(s => s.setScalar(.001)); b.visible = true;
        gsap.to(all(b), { ...size(1), duration: .62, delay: .24, stagger: .08, ease: 'back.out(1.25)' });
      }
      verb = i; }
    showProbs();
  };
  const sample = () => { let r = Math.random(); const p = probs(); const i = p.findIndex(x => (r -= x) <= 0); setVerb(i < 0 ? 0 : i); };
  const slider = $<HTMLInputElement>('#temperature');
  slider?.addEventListener('input', () => { temp = +slider.value; $('#temp-out')!.textContent = temp.toFixed(1); showProbs(); });
  // Until the slider is touched the phrases simply take turns; after that they are sampled at the chosen temperature.
  slider?.addEventListener('input', () => { random = true; locked = -1; held = 0; $('.sampler')!.classList.add('sampling'); showProbs(); });
  slider?.addEventListener('change', sample);
  const panel = $('.sampler'); panel?.addEventListener('pointerenter', () => { panel.dataset.over = ''; }); panel?.addEventListener('pointerleave', () => { delete panel.dataset.over; });
  // Clicking a phrase holds the headline there; clicking it again lets it move on.
  $$('[data-verb]').forEach((el, i) => el.addEventListener('click', () => { locked = locked === i ? -1 : i; held = 0; setVerb(i); }));
  showProbs();

  // ---------- Map: 18 projects placed by TF-IDF similarity ----------
  const map = new THREE.Group(), nodes: { b: Block; pos: THREE.Vector3; s: number }[] = [], lineGeo = new THREE.BufferGeometry(); let focus = -1;
  const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: PAL.pink, transparent: true, opacity: .9 }));
  const TOUR = [0, 1, 3, 5, 7];
  const SHORT: Record<string, string> = { 'Decentralized Healthcare Multichain Systems': 'Healthcare', 'System Documentation Automation': 'System docs', 'Customs Document Reader': 'Customs reader', 'Document OCR Platform': 'OCR platform', 'Branch Automation': 'Branch bot', 'AI Content Creation': 'AI video' };
  if ($('[data-scene=map]')) {
    const col: Record<string, [string, string]> = { 'AI & automation': [PAL.pink, PAL.ink], Creative: [PAL.butter, PAL.ink], 'Apps & platforms': [PAL.sky, PAL.ink] };
    data.map.forEach(m => { const [c, k] = col[m.category] ?? [PAL.white, PAL.ink], b = block(SHORT[m.title] ?? m.title, .62, c, k);
      const pos = new THREE.Vector3(m.pos[0] * (small ? 3 : 5.4), m.pos[1] * 3.7, m.pos[2] * 4); b.position.copy(pos); map.add(b); nodes.push({ b, pos, s: 1 }); });
    // Nudge near-duplicates apart vertically so neighbours stay legible.
    for (let t = 0; t < 60; t++) nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j <= i) return; const dx = Math.abs(a.pos.x - b.pos.x), dy = a.pos.y - b.pos.y, need = .9; if (dx < (small ? 3.4 : 2.8) && Math.abs(dy) < need) { const m = (need - Math.abs(dy)) * .25 * (dy < 0 ? -1 : 1); a.pos.y += m; b.pos.y -= m; } }));
    const top = Math.max(...nodes.map(n => Math.abs(n.pos.y))); nodes.forEach(n => { n.pos.y *= (small ? 4 : 3.7) / top; });
    map.add(lines); scene.add(map);
  }
  const setFocus = (i: number) => { if (i === focus) return; focus = i; const m = data.map[i], a = nodes[i].pos;
    lineGeo.setFromPoints(m.near.flatMap(([j]) => [a, nodes[j].pos]));
    const name = $('#map-name')!, sub = $('#map-near')!; name.textContent = m.title; name.setAttribute('href', `/work/${m.slug}/`);
    sub.textContent = 'Closest to ' + m.near.slice(0, 2).map(([j]) => data.map[j].title).join(' and ');
    if (!reduce) gsap.fromTo([name, sub], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, stagger: .06, ease: 'expo.out' }); };

  // ---------- Sheet: 5,765 tiles ----------
  const forms = $('[data-scene=know]') ? createForms(TILE_COUNT) : undefined, tiles = createTiles(small, forms), sheet = new THREE.Group(); sheet.add(tiles.mesh); scene.add(sheet); tiles.mesh.visible = false;
  const counter = $('#issues'), steps = $$('[data-step]'), tabs = $$('[data-role]'), panels = $$('[data-panel]');
  let role = 3, from = 2, roleT = 1, shownStep = -1;
  const setRole = (i: number) => { if (i + 3 === role) return; from = role; role = i + 3; roleT = reduce ? 1 : 0; tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; }); panels.forEach((p, k) => { p.hidden = k !== i; });
    if (!reduce) gsap.from(panels[i].querySelectorAll('h4,li,p'), { y: 14, opacity: 0, duration: .5, stagger: .03, ease: 'expo.out' }); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => setRole(i)); t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + tabs.length) % tabs.length; setRole(n); tabs[n].focus(); } }); });

  // ---------- Word stacks: the contact outro and case-page titles ----------
  const outro = new THREE.Group(), outs: { b: Block; x: number; y: number }[] = [], wordEl = $('[data-words]'), title = wordEl?.dataset.scene === 'title';
  if (wordEl) { const cs = [[PAL.butter, PAL.ink], [PAL.pink, PAL.ink], [PAL.white, PAL.ink], [PAL.green, PAL.pink]];
    wordEl.dataset.words!.split('|').forEach((t, i) => { const [c, k] = cs[(i + (title ? wordEl.dataset.words!.length : 0)) % 4], b = block(t, 2.5, c, k); outro.add(b); outs.push({ b, x: 0, y: 0 }); }); scene.add(outro); }

  // ---------- Input ----------
  const mouse = new THREE.Vector2(9, 9), sm = new THREE.Vector2(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(); let hover = -1, active = false;
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; active = true; mouse.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { active = false; });
  $('[data-scene=map]')?.addEventListener('click', e => { if (hover >= 0 && !(e.target as HTMLElement).closest('a,button')) location.href = `/work/${data.map[hover].slug}/`; });

  const resize = () => {
    // Measure the canvas, not the window: its height stays put while a phone's address bar slides away. Resizing clears it, so only do that on a real change.
    const nw = canvas.clientWidth, nh = canvas.clientHeight; if (nw !== vw || nh !== vh) { vw = nw; vh = nh; cam.aspect = vw / vh; cam.updateProjectionMatrix(); renderer.setSize(vw, vh, false); W = H * cam.aspect; }
    secs.forEach(s => { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; });
    layoutHero();
    if (outs.length) { const g = .22, stack = title || small, sum = outs.reduce((t, o) => t + o.b.w + g, -g), widest = stack ? Math.max(...outs.map(o => o.b.w)) : sum, tall = stack ? outs.length * (2.5 + g) : 2.5;
      outro.scale.setScalar(Math.min(W * (title && !small ? .82 : .88) / widest, title ? H * (small ? .4 : .52) / tall : 1.6)); let x = -sum / 2;
      outs.forEach((o, i) => { o.x = stack ? (title ? o.b.w / 2 : 0) : x + o.b.w / 2; o.y = stack ? ((outs.length - 1) / 2 - i) * (2.5 + g) : 0; x += o.b.w + g; });
      outro.position.x = title ? -W / 2 + W * .045 : 0; }
  };
  new ResizeObserver(resize).observe(document.body); addEventListener('resize', resize); resize();

  // ---------- One clock ----------
  const D = 5 / Math.tan((17.5 * Math.PI) / 180), bg = new THREE.Color(), look = new THREE.Vector3(), tmp = new THREE.Vector3(), root = document.documentElement;
  let clock = 0, slow = 0, vel = 0, prev = scrollY, shown = '';
  const step = (dt: number) => {
    clock += dt; sy = scrollY; vel = damp(vel, (sy - prev) / Math.max(dt, .001) / vh, 6, dt); prev = sy;
    sm.x = damp(sm.x, active ? mouse.x : 0, 5, dt); sm.y = damp(sm.y, active ? mouse.y : 0, 5, dt);
    bg.copy(secs[0].bg); secs.forEach((s, i) => { if (i) bg.lerp(s.bg, ease(seg(sy, s.top - vh * .75, s.top - vh * .2))); });
    const HR = P('hero'), M = P('map'), R = P('read'), F = P('fix'), O = P(title ? 'title' : 'contact'), K = P('know');
    if (tokens.length && !reduce) bg.lerp(tmpC.set(PAL.sky), ease(seg(HR.p, .15, .4)) * (1 - ease(seg(HR.out, .2, .75))));
    const css = '#' + bg.getHexString(); if (css !== shown) { shown = css; root.style.setProperty('--bg', css); }

    let cx = sm.x * .5, cy = sm.y * .35, cz = D; look.set(0, 0, 0); wall.visible = !M.on;

    // Hero
    hero.visible = HR.on && (reduce ? HR.out < 1 : HR.p < 1);
    if (hero.visible) {
      const q = reduce ? 0 : HR.p, line = ease(seg(q, .12, .5));
      if (reduce) hero.position.y = heroY + HR.out * H;
      ray.setFromCamera(mouse, cam); ray.ray.intersectPlane(plane, hit); hero.worldToLocal(hit); over = false;
      // Keep every phrase on the same left edge while its width changes, so nothing jumps sideways.
      phraseW = phraseW ? damp(phraseW, verbBlocks[verb].w, 7, dt) : verbBlocks[verb].w; verbBlocks.forEach(P => { P.position.x = (P.w - phraseW) / 2; });
      const tokenSpin = ease(seg(q, .24, .52)) * Math.PI;
      tokens.forEach((t, k) => {
        // Leave one after another, upwards, and be gone before the next section starts to appear.
        const f0 = seg(q, .76 + k * .025, .89 + k * .025), fly = f0 * f0, rise = fly * H * 1.7 / hero.scale.x;
        const w = k === 4 ? phraseW : t.b.w, c = tmp.copy(t.home); if (k === 4) c.x += w / 2;
        const amp = reduce ? 0 : .035, dx = c.x + t.off.x - hit.x, dy = c.y + t.off.y - hit.y, inside = active && !reduce && q < .1 && Math.abs(dx) < w / 2 + .3 && Math.abs(dy) < 1.4;
        if (inside) over = true;
        // Spring: pushed away from the pointer, always pulled home.
        t.vel.x += ((inside ? Math.sign(dx) * .16 : 0) - t.off.x) * 130 * dt; t.vel.y += ((inside ? dy * .1 : 0) - t.off.y) * 130 * dt; t.vel.z += ((inside ? -.55 : 0) - t.off.z) * 130 * dt;
        t.vel.multiplyScalar(Math.exp(-9 * dt)); t.off.addScaledVector(t.vel, dt);
        const intro = reduce ? 1 : 1 - Math.pow(1 - seg(clock, .05 + k * .08, .75 + k * .08), 4), spin = ease(seg(q, .1 + k * .035, .38 + k * .035)) * Math.PI;
        const X = c.x + t.off.x, Y = c.y + t.off.y + Math.sin(clock * 1.1 + k * 1.7) * amp - (1 - intro) * .7;
        const lx = (W / hero.scale.x) * (small ? .45 : .64) + Math.sin(k * 2.2) * (small ? .4 : .9), ly = (2 - k) * (small ? 2.35 : 1.8) - (small && k === 4 ? 1.1 : 0);
        const sc = small ? 1 : mix(1, .78, line);
        t.b.position.set(mix(X, lx, line), mix(Y, ly, line) + rise, t.off.z + Math.sin(line * Math.PI) * 2);
        t.b.scale.setScalar(Math.max(.001, sc * intro));
        t.b.rotation.set((inside ? -dy * .22 : 0) + Math.sin(clock * .9 + k) * amp * .5, (k === 4 ? 0 : spin) + (inside ? dx * .1 : 0) + sm.x * .12 + fly * t.r * 1.5, t.r * amp * .9 + fly * t.r + clamp(vel * .06, -.2, .2) * t.r);
      });
      verbBlocks.forEach(P => P.children.forEach(b => { b.rotation.y = tokenSpin; }));
      // Rotate only while the visitor is resting at the top: not scrolling, hovering or holding a phrase.
      if (!reduce && HR.p < .02 && Math.abs(vel) < .02 && !over && locked < 0 && panel?.dataset.over === undefined) held += dt;
      if (held > (verb === 0 ? 5 : 3)) { held = 0; random ? sample() : setVerb((verb + 1) % VERBS.length); }
    }

    // Map
    map.visible = M.on;
    if (M.on) {
      const e = ease(M.inn), p = reduce ? .5 : M.p, a = -.6 + p * 1.2 + sm.x * .16, d = mix(46, small ? 34 : 21, e) - Math.sin(p * Math.PI) * (small ? 3 : 2.5);
      cx = Math.sin(a) * d; cz = Math.cos(a) * d; cy = 1.5 + sm.y * 1.2 - p; look.set(0, 0, 0);
      // Shift the picture, not the camera, so the map orbits its own centre beside the text.
      // It also enters and leaves together with its section, so it never covers a neighbour's text.
      cam.setViewOffset(vw, vh, small ? 0 : -vw * .125, (small ? -vh * .075 : -vh * .02) + (M.out - (1 - M.inn)) * vh, vw, vh);
      cam.position.set(cx, cy, cz); cam.lookAt(look); cam.updateMatrixWorld();
      ray.setFromCamera(mouse, cam); const h = active && M.inn > .9 && M.out < .1 ? ray.intersectObjects(map.children.filter(c => c !== lines), true)[0] : undefined;
      hover = h ? nodes.findIndex(n => n.b === h.object.parent) : -1; document.body.classList.toggle('pointing', hover >= 0);
      setFocus(hover >= 0 ? hover : TOUR[Math.min(TOUR.length - 1, Math.floor(p * TOUR.length))]);
      const near = data.map[focus].near.map(([j]) => j);
      nodes.forEach((n, i) => { n.s = damp(n.s, (i === focus ? 1.5 : near.includes(i) ? 1.1 : .8) * (small ? .85 : 1), 7, dt); const grow = reduce ? 1 : clamp(M.inn * 2.2 - (i % 6) * .16); n.b.scale.setScalar(n.s * ease(grow));
        n.b.position.set(n.pos.x, n.pos.y + (reduce ? 0 : Math.sin(clock * .7 + i * 2) * .08), n.pos.z); n.b.quaternion.slerp(cam.quaternion, 1 - Math.exp(-5 * dt)); });
      (lines.material as THREE.LineBasicMaterial).opacity = M.inn;
    } else if (hover >= 0) { hover = -1; document.body.classList.remove('pointing'); }

    // Sheet
    const U = tiles.u, solo = !forms; tiles.mesh.visible = (K.inn > .04 && K.on || R.on || F.on) && F.out < 1;
    if (tiles.mesh.visible) {
      // Phones stack text under the shape, so the shape leaves upwards with its own section and the next one rises in with the next.
      let hop = 0, grow = 1; if (small) { if (solo) hop = R.out; else for (const t of [R.inn, F.inn]) if (t > 0 && t < 1) { if (t < .5) hop = t; else { hop = t - 1; grow = ease(seg(t, .52, .85)); } } }
      const f = small ? +(F.inn >= .5) : ease(F.inn), rp = reduce ? .5 : R.p, sh = solo ? 1 : small ? +(R.inn >= .5) : ease(R.inn), k = reduce ? (K.p > .5 ? 1 : .3) : K.p;
      // Flagship: code, then docs, then knowledge, then whatever the chosen role needs.
      let core = 0, ask = 0;
      if (forms) {
        const m1 = seg(k, .15, .3), m2 = seg(k, .4, .55), m3 = seg(k, .66, .8), st = k < .22 ? 0 : k < .47 ? 1 : k < .72 ? 2 : 3;
        if (st !== shownStep) { shownStep = st; steps.forEach((el, i) => { el.classList.toggle('is-on', i === st); el.inert = i !== st; }); }
        roleT = clamp(roleT + dt / 1.1);
        if (m3 >= 1 && roleT < 1) { tiles.pair(from, role); U.uMorph.value = roleT; }
        else { const [a, b, m] = m3 > 0 ? [2, role, m3] : m2 > 0 ? [1, 2, m2] : [0, 1, m1]; tiles.pair(a, b); U.uMorph.value = m; roleT = 1; }
        ask = ease(m3) * (1 - sh); core = m2 * (1 - m3) * (1 - sh);
      }
      U.uSheet.value = sh;
      U.uForm.value = reduce ? 1 : solo ? seg(clock, .1, 1.9) : 1;
      // Reader: scan a layout, then every tile flips over to the next one.
      const q = clamp(rp, 0, .9999) * 3, l = Math.floor(q), fr = q - l;
      U.uLay.value.set(l, Math.min(2, l + 1)); U.uScan.value = reduce ? 1 : seg(fr, .06, .62) + (fr > .62 ? .001 : 0); U.uFlip.value = l < 2 && !reduce ? seg(fr, .74, .99) : 0;
      U.uHeat.value = ease(seg(F.inn, .35, 1)); U.uFix.value = reduce ? (F.p > .4 ? 1 : 0) : seg(F.p, .14, .86); U.uTime.value = clock;
      const s0 = small ? .5 : .82, s1 = small ? .5 : .86, kn = 1 - sh; sheet.scale.setScalar(mix(mix(s0, s1, f), small ? mix(.47, .2, ask) : .88, kn) * Math.max(grow, .001));
      sheet.position.set(mix(small ? 0 : W * .22, small ? 0 : W * .2, f), small ? H * mix(.2 + .02 * kn, .325, ask) : -H * .03, 0);
      sheet.position.y += (forms && !R.on ? (1 - seg(K.inn, .04, 1)) ** 1.7 * H * 1.2 : 0); // comes down from the top, already in one piece
      sheet.position.y += hop * H;
      const tilt = 1;
      sheet.rotation.set(mix(mix(-.62 * tilt, -.12, kn), -.1, f) - sm.y * .1, mix(mix(-.32 * tilt, -.34, kn), -.3, f) + sm.x * .16 + (reduce ? 0 : Math.sin(clock * .35) * 1.1 * core), mix(mix(.2 * tilt, 0, kn), 0, f));
      sheet.updateMatrixWorld();
      ray.setFromCamera(mouse, cam); const inv = tmpM.copy(sheet.matrixWorld).invert(), lr = tmpR.copy(ray.ray).applyMatrix4(inv);
      const ok = active && lr.intersectPlane(plane, hit); U.uPointer.value.z = damp(U.uPointer.value.z, ok ? 1 : 0, 6, dt); if (ok) { U.uPointer.value.x = damp(U.uPointer.value.x, clamp(hit.x, -20, 20), 9, dt); U.uPointer.value.y = damp(U.uPointer.value.y, clamp(hit.y, -20, 20), 9, dt); }
      if (counter) counter.textContent = Math.round(TILE_COUNT * (1 - clamp(U.uFix.value * 1.14))).toLocaleString('en-US');
    }

    // Outro
    outro.visible = O.on;
    if (O.on) { outro.position.y = H * (title ? .13 : small ? .16 : .15) + (title ? O.out * H : 0); outs.forEach((o, i) => { const t = reduce ? 1 : title ? seg(clock, .15 + i * .16, 1.25 + i * .16) : seg(O.inn + O.p, .84 + i * .12, 1.3 + i * .12), bounce = gsap.parseEase('bounce.out')(t);
      o.b.visible = t > 0; o.b.position.set(o.x, o.y + (1 - bounce) * 9, 0); o.b.rotation.set(-sm.y * .16, sm.x * .22 + Math.sin(clock * .8 + i) * .04, (1 - t) * (i % 2 ? -.9 : .9) + (i % 2 ? .035 : -.03)); }); }

    if (!M.on) { if (F.out > 0 && F.out < 1) cam.setViewOffset(vw, vh, 0, F.out * vh, vw, vh); else if (cam.view?.enabled) cam.clearViewOffset(); cam.position.set(cx, cy, cz); cam.lookAt(look); }
    renderer.render(scene, cam);
  };
  const tmpC = new THREE.Color(), tmpM = new THREE.Matrix4(), tmpR = new THREE.Ray();

  // Warm-up: draw every scene once while the canvas is still hidden, so no shader compiles or texture uploads mid-scroll.
  [hero, map, outro, tiles.mesh].forEach(o => { o.visible = true; }); verbBlocks.forEach(b => { b.visible = true; }); outs.forEach(o => { o.b.visible = true; });
  cam.position.set(0, 0, 40); await renderer.compileAsync(scene, cam); renderer.render(scene, cam);
  verbBlocks.forEach((b, i) => { b.visible = i === verb; });

  if (capture) { gsap.ticker.remove(gsap.updateRoot); (window as any).__step = (dt: number) => { step(dt); gsap.updateRoot(clock); }; root.classList.add('ready', 'capture'); step(1 / 60); return; }
  if (!reduce) { const lenis = new Lenis({ lerp: .085, anchors: true }); gsap.ticker.add(t => lenis.raf(t * 1000)); }
  gsap.ticker.lagSmoothing(500, 33);
  gsap.ticker.add((_, ms) => { if (document.hidden) return; step(Math.min(ms / 1000, .05));
    // Governor: lower resolution once, then again, if the device cannot keep up.
    slow = ms > 24 ? slow + 1 : Math.max(0, slow - 2); if (slow > 45 && dpr > 1) { dpr = Math.max(1, dpr - .5); renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); slow = 0; } });
 root.classList.add('ready');
}
