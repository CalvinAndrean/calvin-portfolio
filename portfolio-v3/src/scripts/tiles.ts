import * as THREE from 'three';
import type { Form } from './forms';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const TILE_COUNT = 5765; // one tile per SonarQube issue in the CV
const COLS = 62, ROWS = 93, S = 0.1; // 62 * 93 = 5766, so the sheet is one tile short
const C = { ink: '#12261d', paper: '#ffffff', ok: '#0f9a63', miss: '#ff5a36' };

// Three invented shipping forms at one pixel per tile. Red = ink, red + green = a field the reader extracts.
type Rect = (X: number, Y: number, W: number, H: number, f?: boolean) => void;
const barcode = (r: Rect, X0: number, Y: number, H: number) => { for (let i = 0, X = X0; X < X0 + 20; i++) { const w = [1, 2, 1, 1, 3, 1][i % 6]; r(X, Y, Math.min(w, X0 + 20 - X), H); X += w + 1; } };
const LAYOUTS: ((r: Rect) => void)[] = [
  r => { r(4, 4, 22, 5); r(4, 11, 14, 1); barcode(r, 38, 4, 9); r(4, 17, 54, 1); r(4, 39, 54, 1); r(31, 17, 1, 23);
    for (const X of [6, 34]) { r(X, 20, 8, 1); r(X, 23, 18, 2, true); r(X, 27, 13, 2, true); r(X, 32, 6, 1); r(X, 35, 15, 2, true); }
    r(4, 43, 54, 3); for (let k = 0; k < 6; k++) { const y = 49 + k * 5; r(4, y, 3, 2); r(10, y, [18, 22, 14, 20, 16, 21][k], 2, true); r(38, y, 5, 2, true); r(49, y, 9, 2, true); }
    r(4, 78, 54, 1); r(41, 81, 17, 3, true); r(4, 81, 12, 1); },
  r => { r(18, 5, 26, 4); r(24, 11, 14, 2, true); r(4, 16, 54, 2);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const X = 4 + j * 19, y = 21 + k * 9; r(X, y, 7, 1); r(X, y + 3, [15, 11, 13][(k + j) % 3], 2, true); r(X, y + 7, 17, 1); }
    r(4, 59, 26, 24); r(8, 63, 18, 3, true); r(8, 69, 13, 3, true); r(8, 75, 16, 3, true); for (let k = 0; k < 7; k++) r(34, 60 + k * 3, [24, 20, 23, 17, 24, 21, 12][k], 1); },
  r => { barcode(r, 4, 5, 6); barcode(r, 38, 82, 6); r(4, 15, 10, 1); r(4, 18, 30, 4, true); r(4, 26, 54, 1);
    for (let k = 0; k < 9; k++) { const y = 30 + k * 5; r(4, y, [12, 9, 14, 10, 13, 8, 12, 11, 9][k], 1); r(24, y, [30, 21, 26, 34, 18, 28, 24, 31, 20][k], 2, true); }
    r(4, 77, 54, 2); r(4, 83, 20, 4, true); },
];
function form(k: number) {
  const c = document.createElement('canvas'); c.width = COLS; c.height = ROWS; const x = c.getContext('2d', { willReadFrequently: true })!;
  LAYOUTS[k]((X, Y, W, H, f) => { x.fillStyle = f ? '#ff0' : '#f00'; x.fillRect(X, Y, W, H); });
  return x.getImageData(0, 0, COLS, ROWS).data;
}

const HEAD = /* glsl */ `
attribute vec3 aHome; attribute vec4 aRnd; attribute vec2 aMeta; attribute vec3 aHeat; attribute vec3 aPA; attribute vec3 aPB; attribute vec3 aCA; attribute vec3 aCB;
uniform float uFall, uForm, uScan, uFix, uHeat, uTime, uMorph, uSheet, uFlip; uniform vec2 uLay; uniform vec3 uPointer; uniform vec3 cInk, cPaper, cOk, cMiss;
varying vec3 vTile;
mat3 rotAxis(vec3 a, float t){ a = normalize(a); float s = sin(t), c = cos(t), o = 1. - c;
  return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s,o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s,o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c); }
vec3 tPos; mat3 tRot; float tScale;
// aMeta.x packs one base-4 digit per layout: 0 paper, 1 ink, 2 read, 3 misread.
float digit(float l){ return mod(floor(aMeta.x / (l < .5 ? 1. : l < 1.5 ? 4. : 16.) + .001), 4.); }
vec3 sheetCol(float d, float done){ return d < .5 ? cPaper : d < 1.5 ? cInk : mix(cInk, d > 2.5 ? cMiss : cOk, done); }
void tile(){
  float aOrd = aMeta.y;
  float m = clamp(uMorph * 1.5 - aRnd.y * .5, 0., 1.); m = m * m * (3. - 2. * m);
  float sh = clamp(uSheet * 1.4 - aRnd.z * .4, 0., 1.); sh = sh * sh * (3. - 2. * sh);
  vec3 base = mix(mix(aPA, aPB, m), aHome, sh); base.z += (sin(m * 3.1416) + sin(sh * 3.1416)) * (aRnd.w - .3) * 3.;
  float f = clamp(uForm * 1.7 - aRnd.x * .45 - (.5 - aHome.y / 9.3) * .25, 0., 1.); f = 1. - pow(1. - f, 4.);
  vec3 scatter = vec3((aRnd.y - .5) * 24., 8. + aRnd.z * 12., (aRnd.w - .3) * 12.);
  float v = .5 - aHome.y / 9.3, sc = uScan * 1.3 - .1 - v;
  float flip = smoothstep(0., .22, uFlip * 1.22 - v), dA = digit(uLay.x), dB = digit(uLay.y);
  float hit = sh * exp(-pow(sc * 16., 2.)) * step(.001, uScan) * step(uScan, .999);
  float done = smoothstep(0., .04, sc), field = step(1.5, dA) * (1. - flip) * sh, ink = mix(step(.5, dA), step(.5, dB), flip) * sh;
  tPos = mix(scatter, base, f);
  float d = distance(base.xy, uPointer.xy);
  tPos.z += ink * .05 + sin(flip * 3.1416) * .5 * sh + hit * .75 + done * field * .2 * (1. - uHeat) + uPointer.z * .8 * exp(-d * d * 1.6) + uHeat * aRnd.y * .16;
  float k = clamp((uFix * 1.14 - aOrd) / .14, 0., 1.);
  tPos += vec3((aRnd.y - .5) * k * 6., k * k * uFall + sin(k * 3.14) * .8, k * (2. + aRnd.z * 5.));
  tRot = rotAxis(aRnd.yzw - .5 + .001, (1. - f) * (4. + aRnd.x * 8.) + k * 9. + (sin(m * 3.1416) + sin(sh * 3.1416)) * (aRnd.x - .5) * 5.) * rotAxis(vec3(1., 0., 0.), flip * 3.14159);
  tScale = 1. - smoothstep(.92, 1., k);
  vec3 col = mix(mix(aCA, aCB, m), mix(sheetCol(dA, done), sheetCol(dB, 0.), step(.5, flip)), sh);
  vTile = mix(col, aHeat, uHeat);
}`;

export function createTiles(light: boolean, forms?: Form[]) {
  const base = light ? new THREE.BoxGeometry(S * .9, S * .9, S * .9) : new RoundedBoxGeometry(S * .92, S * .92, S * .92, 1, .018);
  const n = TILE_COUNT, home = new Float32Array(n * 3), rnd = new Float32Array(n * 4), meta = new Float32Array(n * 2), ord = new Float32Array(n), heat = new Float32Array(n * 3);
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const pal = ['#ff5a36', '#ff5a36', '#ffc933', '#ffa9cf', '#12261d', '#ff7d5e'].map(c => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    const cx = i % COLS, cy = Math.floor(i / COLS), p = i * 4;
    home.set([(cx - (COLS - 1) / 2) * S, ((ROWS - 1) / 2 - cy) * S, 0], i * 3);
    rnd.set([R(), R(), R(), R()], p);
    ord[i] = (order[i] + 1) / n;
    pal[Math.floor(R() * pal.length)].toArray(heat, i * 3);
  }
  // Exactly 7% of each layout's field tiles are misreads, mirroring the 93% overall accuracy.
  [0, 1, 2].forEach(l => { const px = form(l), mul = 4 ** l, f: number[] = [];
    for (let i = 0; i < n; i++) if (px[i * 4 + 3] > 128) { if (px[i * 4 + 1] > 128) f.push(i); else meta[i * 2] += mul; }
    const miss = new Set([...f].sort((a, b) => ord[a] - ord[b]).slice(0, Math.round(f.length * .07))); f.forEach(i => (meta[i * 2] += mul * (miss.has(i) ? 3 : 2))); });
  for (let i = 0; i < n; i++) meta[i * 2 + 1] = ord[i];
  const attr = (k: string, a: Float32Array, s: number) => base.setAttribute(k, new THREE.InstancedBufferAttribute(a, s));
  attr('aHome', home, 3); attr('aRnd', rnd, 4); attr('aMeta', meta, 2); attr('aHeat', heat, 3);
  for (const k of ['aPA', 'aPB', 'aCA', 'aCB']) attr(k, k[1] === 'P' ? home.slice() : new Float32Array(n * 3).fill(1), 3);
  let cur = '';
  const pair = (a: number, b: number) => { if (!forms || cur === a + '-' + b) return; cur = a + '-' + b;
    ([['aPA', forms[a].pos], ['aPB', forms[b].pos], ['aCA', forms[a].col], ['aCB', forms[b].col]] as const).forEach(([k, d]) => { const t = base.getAttribute(k) as THREE.BufferAttribute; t.copyArray(d); t.needsUpdate = true; }); };

  const u = { uFall: { value: light ? 17 : -17 }, uForm: { value: 0 }, uScan: { value: 0 }, uFix: { value: 0 }, uHeat: { value: 0 }, uTime: { value: 0 }, uMorph: { value: 0 }, uSheet: { value: 1 }, uFlip: { value: 0 }, uLay: { value: new THREE.Vector2(0, 1) }, uPointer: { value: new THREE.Vector3(99, 99, 0) },
    cInk: { value: new THREE.Color(C.ink) }, cPaper: { value: new THREE.Color(C.paper) }, cOk: { value: new THREE.Color(C.ok) }, cMiss: { value: new THREE.Color(C.miss) } };
  const patch = (m: THREE.Material, color: boolean) => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('void main() {', 'void main() {\n tile();')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = tRot * objectNormal;')
        .replace('#include <begin_vertex>', 'vec3 transformed = tRot * position * tScale + tPos;');
      if (color) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTile;').replace('#include <color_fragment>', 'diffuseColor.rgb = vTile;');
    };
    return m;
  };
  const mesh = new THREE.InstancedMesh(base, patch(new THREE.MeshStandardMaterial({ roughness: .5 }), true), n);
  const id = new THREE.Matrix4(); for (let i = 0; i < n; i++) mesh.setMatrixAt(i, id);
  mesh.customDepthMaterial = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), false);
  mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = !light;
  return { mesh, u, pair };
}
