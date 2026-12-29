/* type.js : letters as solid things, from the outlines of the title font */
import * as THREE from 'three';
import GL from './glyphs.json';
import { outlineShapes } from './fx.js';
import { weld } from './util.js';
const G = Object.fromEntries(GL.glyphs.map(g => [g.ch, g])), cache = new Map(), shp = new Map();
export const adv = ch => ch === ' ' ? .3 : (G[ch] ? G[ch].adv : .5);
const O2 = new THREE.Vector2(), O3 = [O2, O2, O2], O4 = [O2, O2, O2, O2], noUV = { generateTopUV: () => O3, generateSideWallUV: () => O4 };   // nobody asks for the uv of a letter
const shapesOf = ch => { if (!shp.has(ch)) shp.set(ch, outlineShapes(THREE, { glyphs: [G[ch]] }).shapes); return shp.get(ch); };
/** normals: smooth over curves, hard over corners */
function crease(g, cos = .72) {
  const P = g.attributes.position.array, n = P.length / 3, m = n / 3, id = weld(P, 2000), F = new Float64Array(m * 4), first = new Int32Array(id.count + 1), list = new Int32Array(n), N = new Float32Array(n * 3);
  for (let j = 0, o = 0, f = 0; j < m; j++, o += 9, f += 4) {          // the normal of every face, and its size
    const ax = P[o], ay = P[o + 1], az = P[o + 2], bx = P[o + 3] - ax, by = P[o + 4] - ay, bz = P[o + 5] - az, cx = P[o + 6] - ax, cy = P[o + 7] - ay, cz = P[o + 8] - az, x = by * cz - bz * cy, y = bz * cx - bx * cz, z = bx * cy - by * cx, a = Math.sqrt(x * x + y * y + z * z), k = 1 / (a || 1); F[f] = x * k; F[f + 1] = y * k; F[f + 2] = z * k; F[f + 3] = a;
  }
  for (let i = 0; i < n; i++) first[id[i] + 1]++; for (let q = 0; q < id.count; q++) first[q + 1] += first[q]; { const at = first.slice(); for (let i = 0; i < n; i++) list[at[id[i]]++] = Math.floor(i / 3) * 4; }   // the faces that meet in one place
  for (let i = 0; i < n; i++) { const f = Math.floor(i / 3) * 4, fx = F[f], fy = F[f + 1], fz = F[f + 2]; let x = 0, y = 0, z = 0; for (let q = first[id[i]], e = first[id[i] + 1]; q < e; q++) { const h = list[q], hx = F[h], hy = F[h + 1], hz = F[h + 2]; if (hx * fx + hy * fy + hz * fz > cos) { const a = F[h + 3]; x += hx * a; y += hy * a; z += hz * a; } } const l = Math.sqrt(x * x + y * y + z * z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
/** the same letter with thinner strokes, so that the gaps between them stay open: few points, every edge moved inwards by k */
function thinner(ch, k) {
  const few = (p, tol) => { p = p.filter((a, i) => a.distanceTo(p[(i + 1) % p.length]) > 1e-4); for (;;) { let bi = -1, be = tol; for (let i = 0; i < p.length && p.length > 4; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], w = a.distanceTo(c) || 1, e = Math.abs((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / w; const s = Math.min(a.distanceTo(b), b.distanceTo(c)), q = e * (s < k * 2.2 ? .45 : 1); if (q < be) { be = q; bi = i; } } if (bi < 0) return p; p.splice(bi, 1); } };
  const move = (p, hole) => { const ccw = THREE.ShapeUtils.area(p) > 0, sg = (ccw ? 1 : -1) * (hole ? -1 : 1); return p.map((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], u = b.clone().sub(a).normalize(), v = c.clone().sub(b).normalize(), n = new THREE.Vector2(-u.y, u.x), m = new THREE.Vector2(-v.y, v.x), t = n.clone().add(m), f = Math.max(t.lengthSq() / 2, .35); return b.clone().addScaledVector(t, sg * k / f); }); };
  return shapesOf(ch).map(s => { const e = s.extractPoints(5), q = new THREE.Shape(move(few(e.shape, .009), false)); q.holes = e.holes.map(h => new THREE.Path(move(few(h, .004), true))); return q; });
}
/** em = 1 ; x centred on the advance, y = 0 at the foot of the letter, z from 0 to depth */
export function glyphGeo(ch, o = {}) {
  const d = o.depth ?? .28, b = o.bevel ?? .022, fat = o.fat ?? .012, seg = o.seg ?? 2, cs = o.curve ?? 4, key = [ch, d, b, fat, seg, cs, o.foot ?? '', o.thin || 0].join();
  if (cache.has(key)) return cache.get(key);
  let g = new THREE.ExtrudeGeometry(o.thin ? thinner(ch, o.thin) : shapesOf(ch), { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: Math.max(0, fat - b), bevelSegments: seg, curveSegments: cs, steps: 1, UVGenerator: noUV });
  if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); g.computeBoundingBox(); const y0 = o.foot ?? g.boundingBox.min.y; g.translate(-adv(ch) / 2, -y0, b); g.y0 = y0; crease(g); cache.set(key, g); return g;
}
/** where each letter of a line goes: [{ch, x}] around 0, width in em */
export function line(text, sp = 0) { let x = 0; const out = []; for (const ch of text) { const a = adv(ch); if (ch !== ' ') out.push({ ch, x: x + a / 2 }); x += a + sp; } const w = x - sp; out.forEach(q => { q.x -= w / 2; }); out.width = w; return out; }
/** paint a glyph on a 2D canvas, em = k px, x centred, y baseline */
export function paint(g, ch, x, y, kx, ky = kx) { const X = v => x + (v - adv(ch) / 2) * kx, Y = v => y - v * ky; g.beginPath(); for (const c of G[ch].d) { if (c[0] === 'M') g.moveTo(X(c[1]), Y(c[2])); else if (c[0] === 'L') g.lineTo(X(c[1]), Y(c[2])); else if (c[0] === 'Q') g.quadraticCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4])); else if (c[0] === 'C') g.bezierCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4]), X(c[5]), Y(c[6])); else g.closePath(); } g.fill('nonzero'); }
