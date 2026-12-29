/* props.js : solid things and hand-made textures (chalk, stencils, dial, prints) */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { seeded } from './stage.js';
const PI = Math.PI;
export const box = (w, h, d, x = 0, y = 0, z = 0, c = [1, 1, 1]) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return tint(g, c); };
export const tint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
/** box with bevelled edges */
export function bbox(w, h, d, b, x = 0, y = 0, z = 0, c = [1, 1, 1]) { const s = new THREE.Shape(), W = w / 2 - b, H = h / 2 - b; s.moveTo(-W, -H); s.lineTo(W, -H); s.lineTo(W, H); s.lineTo(-W, H); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 1 }); g.translate(x, y, z - d / 2 + b); return tint(g, c); }
export const cyl = (r, h, seg, x = 0, y = 0, z = 0, c = [1, 1, 1], axis = 'y') => { const g = new THREE.CylinderGeometry(r, r, h, seg); if (axis === 'z') g.rotateX(PI / 2); if (axis === 'x') g.rotateZ(PI / 2); g.translate(x, y, z); return tint(g, c); };
export const merge = a => mergeGeometries(a.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; }));
export const lathe = (p, seg, c = [1, 1, 1]) => { const parts = []; for (let i = 0; i < p.length - 1; i++) parts.push(tint(new THREE.LatheGeometry([new THREE.Vector2(...p[i]), new THREE.Vector2(...p[i + 1])], seg), c)); return merge(parts); };
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
export function texture(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.premultiplyAlpha = false; return t; }
/** rub: chalk or old paint: take away grains and a few scratches */
export function rub(g, w, h, k = 1, seed = 3, [x0, y0, x1, y1] = [0, 0, w, h]) { // the box: nothing is drawn outside
  const r = seeded(seed), im = g.getImageData(x0, y0, x1 - x0, y1 - y0), d = im.data, n = 128, f = new Float32Array(n * n); for (let i = 0; i < n * n; i++) f[i] = r();
  // three sizes of the same repeating noise. For a row: the two lattice rows mixed once; for a column: which point, how far to the next
  const S = [[3.1, 3.1, .55], [11, 9, .3], [60, 47, .35]].map(([sx, sy, a]) => { const I = new Uint8Array(w), U = new Float64Array(w); for (let x = 0; x < w; x++) { const q = x / sx, i = q | 0; I[x] = i % n; U[x] = q - i; } return { sy, a, I, U, L: new Float64Array(n + 1) }; }), [A, B, C] = S;
  for (let y = y0, i = 3; y < y1; y++) {
    for (const s of S) { const q = y / s.sy, j = q | 0, v = q - j, o = j % n * n, p = (j + 1) % n * n; for (let x = 0; x < n; x++) s.L[x] = (f[o + x] * (1 - v) + f[p + x] * v) * s.a; s.L[n] = s.L[0]; }
    for (let x = x0; x < x1; x++, i += 4) if (d[i]) { const a = A.I[x], b = B.I[x], c = C.I[x], v = A.L[a] + (A.L[a + 1] - A.L[a]) * A.U[x] + B.L[b] + (B.L[b + 1] - B.L[b]) * B.U[x] + C.L[c] + (C.L[c + 1] - C.L[c]) * C.U[x]; if (v > .52) { const e = 1 - k * (v - .52) * 3.4; d[i] = e > 0 ? d[i] * e : 0; } }
  }
  g.putImageData(im, x0, y0);
}
/** sole of a shoe, toe to the right. mode: solid | line | dash */
export function sole(mode, seed) {
  return canvas(1024, 512, (g, w, h) => {
    g.translate(0, 0); g.lineCap = 'round'; g.lineJoin = 'round'; const P = new Path2D('M 92 262 C 92 176 150 150 232 158 C 340 168 440 186 560 150 C 700 108 880 128 926 236 C 950 330 880 392 760 384 C 620 374 470 344 340 362 C 210 380 92 372 92 262 Z');
    if (mode === 'solid') { g.fillStyle = '#fff'; g.fill(P); g.save(); g.clip(P); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 9; for (let x = 60; x < 960; x += 46) { g.beginPath(); if (x > 330 && x < 520) { continue; } g.moveTo(x, 90); g.lineTo(x + 34, 256); g.lineTo(x, 430); g.stroke(); } g.lineWidth = 12; g.stroke(P); g.restore(); }
    else { g.strokeStyle = '#fff'; g.lineWidth = 10; if (mode === 'dash') g.setLineDash([26, 30]); g.stroke(P); g.setLineDash([]); g.lineWidth = 5; g.globalAlpha = mode === 'dash' ? .55 : .85; for (let x = 120; x < 930; x += 60) { if (x > 330 && x < 520) continue; g.save(); g.clip(P); if (mode === 'dash') g.setLineDash([14, 20]); g.beginPath(); g.moveTo(x, 90); g.lineTo(x + 34, 256); g.lineTo(x, 430); g.stroke(); g.restore(); } }
    g.setTransform(1, 0, 0, 1, 0, 0); rub(g, w, h, mode === 'solid' ? .9 : 1.1, seed); });
}
/** joint dial, seen from the front: ticks for every degree, numbers every 30 */
export function dial(bg, ink, hot) {
  return canvas(2048, 2048, (g, w) => {
    const c = w / 2; g.fillStyle = bg; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.translate(c, c); g.strokeStyle = ink; g.fillStyle = ink;
    for (let a = 0; a < 360; a++) { g.save(); g.rotate(-a * PI / 180); const L = a % 30 === 0 ? 118 : a % 10 === 0 ? 84 : a % 5 === 0 ? 58 : 34; g.lineWidth = a % 30 === 0 ? 11 : a % 10 === 0 ? 7 : 3.6; g.beginPath(); g.moveTo(c - 38, 0); g.lineTo(c - 38 - L, 0); g.stroke(); if (a % 30 === 0) { g.translate(c - 228, 0); g.rotate(PI / 2); g.font = '400 92px Accent'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(a), 0, 4); } g.restore(); }
    g.lineWidth = 5; for (const r of [c - 22, c - 322]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    g.fillStyle = hot; g.beginPath(); g.moveTo(c - 330, 0); g.lineTo(c - 400, -34); g.lineTo(c - 400, 34); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); });
}
export const num = (txt, w, h, size, col, k = .7, seed = 5) => canvas(w, h, g => { g.font = `400 ${size}px Accent`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.letterSpacing = `${-size * .03}px`; const m = g.measureText(txt), y = h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; g.fillText(txt, w / 2, y); rub(g, w, h, k, seed, [Math.max(0, Math.floor(w / 2 - m.actualBoundingBoxLeft - 4)), Math.max(0, Math.floor(y - m.actualBoundingBoxAscent - 4)), Math.min(w, Math.ceil(w / 2 + m.actualBoundingBoxRight + 4)), Math.min(h, Math.ceil(y + m.actualBoundingBoxDescent + 4))]); });
/** height ruler drawn with chalk: 0 .. 2.4 m, marks at the given heights */
export const ruler = marks => canvas(512, 2048, (g, w, h) => { const y = m => h - 24 - m / 2.45 * (h - 48); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(60, y(0)); g.lineTo(60, y(2.42)); g.stroke(); for (let i = 0; i <= 48; i++) { g.lineWidth = i % 10 === 0 ? 8 : 5; g.beginPath(); g.moveTo(60, y(i * .05)); g.lineTo(60 + (i % 10 === 0 ? 70 : i % 2 === 0 ? 44 : 24), y(i * .05)); g.stroke(); } for (const [m, t] of marks) { g.lineWidth = 9; g.beginPath(); g.moveTo(20, y(m)); g.lineTo(220, y(m)); g.stroke(); g.font = '400 96px Title'; g.textBaseline = 'bottom'; g.fillText(t, 150, y(m) - 8); } rub(g, w, h, .35, 8, [0, 0, marks.some(m => m[1]) ? w : 256, h]); });
