import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const FONT = (px: number) => `800 ${px}px "Anybody Variable"`;
const ctx = document.createElement('canvas').getContext('2d')!;

function decal(text: string, w: number, h: number, color: string, scale = 1) {
  const k = 150, c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const x = c.getContext('2d')!, px = h * k * .7 * scale;
  x.fillStyle = color; x.font = FONT(px); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillText(text, c.width / 2, c.height / 2 + px * .3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
}

// A token: a chunky keycap with its word on the front and its real token id on the back.
export function block(text: string, h: number, color: string, ink: string, back?: string) {
  ctx.font = FONT(100);
  const w = Math.max(h * .8, (ctx.measureText(text).width / 100) * h * .7 + h * .42), d = h * .5;
  const g = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, h * .15), new THREE.MeshPhysicalMaterial({ color, roughness: .5, clearcoat: .22, clearcoatRoughness: .35, envMapIntensity: .8 }));
  body.castShadow = body.receiveShadow = true;
  const f = decal(text, w, h, ink); f.position.z = d / 2 + .004; g.add(body, f);
  if (back) { const b = decal(back, w, h, ink, .8); b.rotation.y = Math.PI; b.position.z = -d / 2 - .004; g.add(b); }
  return Object.assign(g, { w, h });
}
export type Block = ReturnType<typeof block>;
