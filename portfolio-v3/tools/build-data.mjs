// Computes the two datasets the 3D scenes use, so nothing on the page is a made-up number:
// 1. real o200k token ids for the headline  2. a TF-IDF + kernel-PCA map of the 18 projects.
import { writeFileSync } from 'node:fs';
import { encode, decode } from 'gpt-tokenizer/encoding/o200k_base';
import { projects } from '../src/data/projects.ts';

const phrases = ['explain itself', 'read any form', 'plan the tests', 'find the answer', 'split the bill'];
const ids = {};
for (const w of ['I', ' teach', ' software', ' to', ...phrases.flatMap(p => p.split(' ').map(v => ' ' + v))]) ids[w.trim()] = encode(w);
// Every block shows one id, so each word must be one token, also inside the full sentence.
for (const p of phrases) { const s = 'I teach software to ' + p, e = encode(s); if (e.join() !== s.split(' ').flatMap(w => ids[w]).join() || e.length !== s.split(' ').length) throw new Error('not one token per word: ' + s); }
const stop = new Set('a an and the of to in for with from by on or is are as at that this it its into their each through between using use used across not be can than when what which how i my one own'.split(' '));
const docs = projects.map(p => [p.title, p.summary, p.summary, p.context, ...p.approach, p.outcome, ...p.stack, ...p.stack, p.category]
  .join(' ').toLowerCase().match(/[a-z]{2,}/g).filter(w => !stop.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, '')));
const df = {}; docs.forEach(d => new Set(d).forEach(w => (df[w] = (df[w] || 0) + 1)));
const vec = docs.map(d => { const v = {}; d.forEach(w => (v[w] = (v[w] || 0) + 1));
  for (const w in v) v[w] = (1 + Math.log(v[w])) * Math.log(docs.length / df[w]);
  const n = Math.hypot(...Object.values(v)); for (const w in v) v[w] /= n; return v; });
const n = docs.length, sim = vec.map(a => vec.map(b => Object.keys(a).reduce((s, w) => s + a[w] * (b[w] || 0), 0)));
const row = sim.map(r => r.reduce((a, b) => a + b) / n), all = row.reduce((a, b) => a + b) / n;
let K = sim.map((r, i) => r.map((v, j) => v - row[i] - row[j] + all));
const axes = [];
for (let k = 0; k < 3; k++) {
  let v = Array.from({ length: n }, (_, i) => Math.sin(i * 3.7 + k + 1)), l = 0;
  for (let t = 0; t < 3000; t++) { const u = K.map(r => r.reduce((s, x, j) => s + x * v[j], 0)); l = Math.hypot(...u); v = u.map(x => x / l); }
  axes.push(v.map(x => x * Math.sqrt(l))); K = K.map((r, i) => r.map((x, j) => x - l * v[i] * v[j]));
}
const max = axes.map(a => Math.max(...a.map(Math.abs)));
const map = projects.map((p, i) => ({ slug: p.slug, title: p.title, category: p.category,
  pos: axes.map((a, k) => +(a[i] / max[k]).toFixed(4)),
  near: sim[i].map((s, j) => [j, +s.toFixed(3)]).filter(([j]) => j !== i).sort((a, b) => b[1] - a[1]).slice(0, 3) }));
writeFileSync(new URL('../src/data/generated.json', import.meta.url), JSON.stringify({ ids, map }, null, 1));
console.log(ids); map.forEach(m => console.log(m.title.slice(0, 26).padEnd(27), m.pos.join(' '), m.near.map(([j, s]) => projects[j].title.slice(0, 16) + ' ' + s).join(' | ')));
