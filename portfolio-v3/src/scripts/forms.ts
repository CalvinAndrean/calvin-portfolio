import * as THREE from 'three';
import { FONT } from './blocks';
// Shapes the 5,765 tiles can take. Each is a position + colour buffer; the shader morphs between two of them.
export type Form = { pos: Float32Array; col: Float32Array };
const PAL = { ink: '#12261d', white: '#ffffff', pink: '#ffa9cf', tomato: '#ff5a36', butter: '#ffc933', sky: '#a9d2ff', green: '#0f9a63', mint: '#8fdcb8' };
const S = .1;

// Rasterise a drawing at one pixel per tile, then spread all tiles over the filled pixels (extra tiles stack behind).
function raster(n: number, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, place?: (x: number, y: number) => [number, number, number]): Form {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true })!; draw(x);
  const d = x.getImageData(0, 0, w, h).data, cells: number[] = [];
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 140) cells.push(i);
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), C = new THREE.Color();
  for (let k = 0; k < n; k++) { const i = cells[k % cells.length], cx = i % w, cy = Math.floor(i / w), p = place?.(cx, cy) ?? [(cx - w / 2) * S, (h / 2 - cy) * S, 0];
    pos.set([p[0], p[1], p[2] - Math.floor(k / cells.length) * S], k * 3); C.setRGB(d[i * 4] / 255, d[i * 4 + 1] / 255, d[i * 4 + 2] / 255, THREE.SRGBColorSpace).toArray(col, k * 3); }
  return { pos, col };
}

export function createForms(n: number) {
  const R = (s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(11);
  const code = raster(n, 62, 93, x => {
    x.fillStyle = PAL.ink; x.fillRect(0, 0, 62, 93); const cs = [PAL.pink, PAL.sky, PAL.butter, PAL.white, PAL.mint]; let ind = 0;
    for (let y = 5; y < 88; y += 4) { if (R() < .14) continue; ind = Math.max(0, Math.min(4, ind + Math.round(R() * 2.4 - 1.1))); let X = 5 + ind * 4;
      const words = 2 + Math.floor(R() * 4); for (let i = 0; i < words && X < 54; i++) { const w = Math.min(57 - X, 3 + Math.floor(R() * 10)); x.fillStyle = cs[Math.floor(R() * 5)]; x.fillRect(X, y, w, 2); X += w + 2; } }
  });
  const page = (x: CanvasRenderingContext2D, X: number, head: string, dense: boolean) => {
    x.fillStyle = PAL.white; x.fillRect(X, 0, 44, 65); x.fillStyle = head; x.fillRect(X, 0, 44, 10); x.fillStyle = PAL.ink; x.fillRect(X + 4, 3, 20, 4);
    if (dense) for (let y = 14; y < 62; y += 3) { const a = 8 + Math.floor(R() * 10); x.fillRect(X + 4, y, a, 1); x.fillRect(X + 6 + a, y, Math.floor(R() * (32 - a)), 1); }
    else { x.fillRect(X + 4, 15, 34, 2); x.fillRect(X + 4, 19, 26, 2); [[4, 27, head], [17, 27, PAL.mint], [30, 27, head]].forEach(([a, b, c]) => { x.fillStyle = c as string; x.fillRect(X + +a, +b, 10, 12); }); x.fillStyle = PAL.ink; x.fillRect(X + 4, 45, 34, 2); x.fillRect(X + 4, 50, 29, 2); x.fillRect(X + 4, 55, 18, 2); }
  };
  const docs = raster(n, 88, 65, x => { page(x, 0, PAL.butter, false); page(x, 44, PAL.sky, true); },
    (cx, cy) => cx < 44 ? [(cx - 22) * S - 1.5, (32 - cy) * S + 1.3, .7] : [(cx - 66) * S + 1.5, (32 - cy) * S - 1.3, -.7]);
  const core: Form = { pos: new Float32Array(n * 3), col: new Float32Array(n * 3) }, C = new THREE.Color(), cs = [PAL.pink, PAL.white, PAL.butter, PAL.sky, PAL.tomato, PAL.mint];
  const seeds = cs.flatMap(c => [0, 1, 2].map(() => ({ c, v: new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize() }))), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const y = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; v.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const near = seeds.reduce((b, s) => s.v.dot(v) > b.v.dot(v) ? s : b); C.set(near.c).toArray(core.col, i * 3); v.multiplyScalar(2.95 + (i % 7 === 0 ? .16 : 0)).toArray(core.pos, i * 3); }
  // QA: a tick, a wave and a cross, for happy flow, edge cases and negative cases.
  const qa = raster(n, 66, 92, x => { const box = (y: number, c: string) => { x.fillStyle = c; x.fillRect(0, y, 66, 28); x.lineWidth = 5; x.strokeStyle = PAL.white; x.beginPath(); };
    box(0, PAL.green); x.moveTo(23, 14); x.lineTo(30, 21); x.lineTo(44, 7); x.stroke(); box(32, PAL.butter); x.strokeStyle = PAL.ink; x.moveTo(20, 48); x.bezierCurveTo(26, 34, 32, 46, 34, 47); x.bezierCurveTo(37, 56, 42, 54, 47, 43); x.stroke();
    box(64, PAL.tomato); x.moveTo(25, 70); x.lineTo(41, 86); x.moveTo(41, 70); x.lineTo(25, 86); x.stroke(); });
  // Product: one story becomes a charter, then features, then tasks.
  const product = raster(n, 74, 86, x => { const b = (X: number, Y: number, W: number, H: number, c: string) => { x.fillStyle = c; x.fillRect(X, Y, W, H); };
    b(19, 0, 36, 18, PAL.pink); b(36, 18, 3, 9, PAL.ink); b(13, 27, 48, 3, PAL.ink); b(13, 27, 3, 9, PAL.ink); b(58, 27, 3, 9, PAL.ink); b(0, 36, 34, 18, PAL.butter); b(40, 36, 34, 18, PAL.butter);
    [0, 40].forEach(o => { b(o + 7, 54, 3, 14, PAL.ink); b(o + 24, 54, 3, 14, PAL.ink); b(o, 68, 16, 18, PAL.sky); b(o + 18, 68, 16, 18, PAL.sky); }); });
  // Developer: a pair of braces with something inside.
  const dev = raster(n, 86, 74, x => { x.font = FONT(82); x.textAlign = 'center'; x.fillStyle = PAL.sky; x.fillText('{', 17, 62); x.fillText('}', 69, 62); x.fillStyle = PAL.pink; x.fillRect(35, 20, 16, 8); x.fillStyle = PAL.butter; x.fillRect(35, 33, 16, 8); x.fillStyle = PAL.tomato; x.fillRect(35, 46, 16, 8); });
  return [code, docs, core, qa, product, dev];
}
