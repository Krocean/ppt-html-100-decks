/* letters.js : words as something liquid can run through: distance to the edge (in world units) and the moment the serum arrives. */
import * as THREE from 'three';
const HF = (() => { const base = new Uint16Array(512), shift = new Uint8Array(512), F = new Float32Array(1), I = new Uint32Array(F.buffer); // 32 bits -> 16 bits, by a table over sign and exponent (cut off, not rounded)
  for (let i = 0; i < 256; i++) { const e = i - 127; let b, s; if (e < -27) { b = 0; s = 24; } else if (e < -14) { b = 0x400 >> (-e - 14); s = -e - 1; } else if (e <= 15) { b = (e + 15) << 10; s = 13; } else { b = 0x7c00; s = e < 128 ? 24 : 13; } base[i] = b; base[i | 256] = b | 0x8000; shift[i] = shift[i | 256] = s; }
  return { base, shift, F, I }; })();
/* Everything below goes over some million pixels once. The work on one row stands in a small function of its own: those are the ones that the browser makes fast early. */
const SQ = Float32Array.from({ length: 256 }, (_, a) => (a / 255 - .5) ** 2), HALF = 0x80000000, FULL = 0xff000000; // an edge pixel that is covered by v lies |v - 1/2| from the edge
/** squared distance of every pixel to the edge, down and up only: outside the strokes to the nearest ink, inside to the nearest gap. Of a run of such
 *  pixels only the end counts for what lies beyond it, so two sweeps over the rows do. IY, IV: last ink of each column, its row and what the edge adds; GY, GV: last gap */
function down(px, f, w, y, IY, IV, GY, GV) {
  for (let x = 0, i = y * w; x < w; x++, i++) {
    const p = px[i];
    if (p === 0) { const e = y - IY[x]; f[i] = e * e + IV[x]; GY[x] = y; GV[x] = 0; }
    else if (p >= FULL) { const e = y - GY[x]; f[i] = e * e + GV[x]; IY[x] = y; IV[x] = 0; }
    else edge(f, i, p >>> 24, x, y, IY, IV, GY, GV);
  }
}
function up(px, f, w, y, IY, IV, GY, GV) {
  for (let x = 0, i = y * w; x < w; x++, i++) {
    const p = px[i];
    if (p === 0) { const e = IY[x] - y, t = e * e + IV[x]; if (t < f[i]) f[i] = t; GY[x] = y; GV[x] = 0; }
    else if (p >= FULL) { const e = GY[x] - y, t = e * e + GV[x]; if (t < f[i]) f[i] = t; IY[x] = y; IV[x] = 0; }
    else edge(f, i, p >>> 24, x, y, IY, IV, GY, GV);
  }
}
function edge(f, i, a, x, y, IY, IV, GY, GV) { const t = f[i] = SQ[a]; IY[x] = GY[x] = y; IV[x] = a < 128 ? t : 0; GV[x] = a < 128 ? 0 : t; }
/** the same across, for the pixels a + 1 .. b - 1 of a row (from 3 on in d): the lowest of all parabolas between two edges. s: heights, v, z: the parabolas that count and where they start */
function across(f, o, w, a, b, sg, d, s, v, z) {
  const len = Math.min(w, b + 1) - a, e = b - a; let k = -1;
  for (let q = a < 0 ? 1 : 0; q < len; q++) { const c = s[q] = q === 0 || q === e ? 0 : f[o + a + q]; if (c >= 1e11) continue; const cq = c + q * q; let p = -1e20; while (k >= 0) { const r = v[k]; p = (cq - (s[r] + r * r)) / (2 * (q - r)); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; k++; v[k] = q; z[k] = p; }
  if (k < 0) { d.fill(sg * 1e6, a + 4, b + 3); return; }
  z[k + 1] = 1e20; k = 0; for (let q = 1; q < e; q++) { while (z[k + 1] < q) k++; const r = v[k], t = q - r; d[a + q + 3] = sg * Math.sqrt(t * t + s[r]); }
}
/** mean of five pixels in a row that starts at 3; past the ends the last pixel counts again */
function soft(a, b, w) { a[0] = a[1] = a[2] = a[3]; a[w + 3] = a[w + 4] = a[w + 5] = a[w + 2]; let m = a[1] + a[2] + a[3] + a[4] + a[5]; for (let x = 3; x < w + 3; x++) { b[x] = m * .2; m += a[x + 3] - a[x - 2]; } }
/** ... and down the columns: S holds the sum of five rows, then row a comes and row b goes */
function mean(r, S, f, a, b, w) { for (let x = 0; x < w; x++) { r[x] = S[x] * .2; S[x] += f[a + x] - f[b + x]; } }
function row16(out, o, w, S, a, b, unit, R, q) { // S as above; R: the moments along this row, one for every q pixels
  const { base, shift, F, I } = HF;
  for (let x = 0; x < w; x++, o += 2) {
    const s = S[x] * .2 * unit; S[x] += a[x] - b[x]; F[0] = s > -3 ? s : -3; let f = I[0], e = f >>> 23; out[o] = base[e] + ((f & 0x7fffff) >> shift[e]);
    if (R && s > -.1) { const X = x / q + .5, k = X | 0, u = X - k, t = R[k] * (1 - u) + R[k + 1] * u; F[0] = t < 9 ? t : 9; f = I[0]; e = f >>> 23; out[o + 1] = base[e] + ((f & 0x7fffff) >> shift[e]); } else out[o + 1] = 0;
  }
}
/** lines: [{ text, x, y, size }] in canvas px; unit = world units per px; when(lineIndex, xNorm) -> 0..1 moment the drop passes (none: nothing runs through these letters).
 *  Red: the distance. Green: the moment, only in the strokes and right beside them. */
export function letters(w, h, lines, unit, when, spacing = '-0.02em') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; lines.forEach(l => { g.font = `${l.size}px Title`; g.letterSpacing = spacing; if (l.fit) { const k = l.fit / g.measureText(l.text).width; l.size *= k; g.font = `${l.size}px Title`; } g.textAlign = l.align || 'left'; g.fillText(l.text, l.x, l.y); });
  const px = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), f = new Float32Array(w * h), q = 4, W = Math.ceil(w / q), H = Math.ceil(h / q), ins = new Uint8Array(W * H), D = n => new Float64Array(n);
  const last = v => [new Int32Array(w).fill(v), new Float32Array(w), new Int32Array(w).fill(v), new Float32Array(w)]; // v: far away, none yet
  { const l = last(-1e6); for (let y = 0; y < h; y++) down(px, f, w, y, ...l); } { const l = last(1e6); for (let y = h - 1; y >= 0; y--) up(px, f, w, y, ...l); }
  /* row by row: the distance, then twice a mean of five pixels: a little softness, no creases down the middle of the strokes */
  const v = new Int32Array(w + 2), z = D(w + 3), s = D(w + 2), d = D(w + 6), d1 = D(w + 6);
  for (let y = 0, o = 0; y < h; y++, o += w) {
    for (let x = 0; x < w;) { const a = x - 1, ink = px[o + x] >= HALF; do x++; while (x < w && px[o + x] >= HALF === ink); across(f, o, w, a, x, ink ? 1 : -1, d, s, v, z); }
    if (y % q === 2 || (y === h - 1 && y % q < 2)) { const r = ((y / q) | 0) * W; for (let x = 0; x < W; x++) ins[r + x] = d[Math.min(w - 1, x * q + 2) + 3] > -1.5 ? 1 : 0; }
    soft(d, d1, w); soft(d1, d, w); for (let x = 0; x < w; x++) f[o + x] = d[x + 3];
  }
  /* the same twice down the columns, and out: into the room of the pixels, which nobody needs any more */
  const T = when ? serum(ins, w, q, W, H, lines, when) : null, out = new Uint16Array(px.buffer), R = T && D(W + 2), S1 = D(w), S2 = D(w), ring = Array.from({ length: 8 }, () => D(w)); let made = -1;
  const row = y => { if (y > made) { made = y; mean(ring[y & 7], S1, f, Math.min(h - 1, y + 3) * w, Math.max(0, y - 2) * w, w); } return ring[y & 7]; };
  for (let x = 0; x < w; x++) S1[x] = f[x] * 3 + f[w + x] + f[w * 2 + x]; { const a = row(0), b = row(1), c = row(2); for (let x = 0; x < w; x++) S2[x] = a[x] * 3 + b[x] + c[x]; }
  for (let y = 0; y < h; y++) {
    if (T) { const Y = y / q - .5, iy = Math.floor(Y), v = Y - iy, p = Math.max(0, iy) * W, r = Math.min(H - 1, iy + 1) * W; for (let x = 0; x < W; x++) R[x + 1] = T[p + x] * (1 - v) + T[r + x] * v; R[0] = R[1]; R[W + 1] = R[W]; }
    row16(out, (h - 1 - y) * w * 2, w, S2, row(Math.min(h - 1, y + 3)), ring[Math.max(0, y - 2) & 7], unit, R, q);
  }
  const tex = new THREE.DataTexture(out, w, h, THREE.RGFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; return tex;
}
/** the way of the serum: shortest path inside the strokes, on a coarse grid of W x H cells of q pixels. in_: 1 = stroke */
function serum(in_, w, q, W, H, lines, when) {
  const N = W * H, T = new Float64Array(N).fill(1e9), G = W + 2, ins = new Uint8Array(G * (H + 2)).fill(2), lab = new Uint8Array(G * (H + 2)); // with a frame of cells (2) that nothing enters
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ins[(y + 1) * G + x + 1] = in_[y * W + x];
  const near = [-G - 1, -G, -G + 1, -1, 1, G - 1, G, G + 1], seeds = [], st = [];
  for (let y0 = 0; y0 < H; y0++) for (let x0 = 0; x0 < W; x0++) { const i = (y0 + 1) * G + x0 + 1; if (ins[i] !== 1 || lab[i]) continue;
    st.push(i); lab[i] = 1; const cells = []; while (st.length) { const j = st.pop(); cells.push(j); for (let d = 0; d < 8; d++) { const k = j + near[d]; if (ins[k] === 1 && !lab[k]) { lab[k] = 1; st.push(k); } } }
    let my = 0; for (const j of cells) my += ((j / G) | 0) - 1; my = my / cells.length * q; let li = 0, bd = 1e9; lines.forEach((l, n) => { const m = l.y - l.size * .36; if (Math.abs(m - my) < bd) { bd = Math.abs(m - my); li = n; } });
    const mid = (lines[li].y - lines[li].size * .36) / q, way = lines[li].rtl ? -.5 : .5; let best = cells[0], bs = 1e9; for (const j of cells) { const s = Math.abs(((j / G) | 0) - 1 - mid) * 2 + (j % G - 1) * way; if (s < bs) { bs = s; best = j; } }
    seeds.push([best, Math.max(0, when(li, (best % G - 1) * q / w))]);
  }
  /* the cells in the order of their moment: one list for every 1/512 */
  const D = new Float64Array(G * (H + 2)).fill(1e9), NB = 512, L = NB * 3, sp = 1 / (H * 1.55), cost = [1.414, 1, 1.414, 1, 1, 1.414, 1, 1.414], buckets = Array.from({ length: L }, () => []), put = (j, t) => { if (t < D[j]) { D[j] = t; buckets[Math.min(L - 1, (t * NB) | 0)].push(j); } };
  seeds.forEach(([j, t]) => put(j, t));
  for (let bi = 0; bi < L; bi++) { const B = buckets[bi]; for (let n = 0; n < B.length; n++) { const j = B[n], t = D[j]; if (((t * NB) | 0) < bi) continue; for (let d = 0; d < 8; d++) { const k = j + near[d], c = ins[k]; if (c === 2) continue; const s = t + cost[d] * sp * (c ? 1 : 5); if (s < D[k]) { D[k] = s; buckets[Math.min(L - 1, (s * NB) | 0)].push(k); } } } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) T[y * W + x] = D[(y + 1) * G + x + 1]; return T;
}
