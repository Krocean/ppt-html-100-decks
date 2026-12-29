/* Not part of the deck: the two slow jobs whose results lie in settled.js. Run them again when the letters of page 1 (sea.js, makeLetters) or the piles of page 7 change:
 *   pearls(canvas)  canvas = the picture that makeLetters paints, with the fonts of the deck
 *   heaps()
 * both give the text for settled.js */
import { sdf } from './fx.js';
import { seeded, hash, clamp } from './stage.js';
const { sin, cos, hypot, max, sqrt, floor: fix } = Math, HR = .42;
const text = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
/** letters packed with round pearls: big ones in the stems, small ones out to the thorns, then a second layer behind */
export function pearls(c) {
  const w = c.width, h = c.height, R = seeded(9), D = sdf(c, 60).data, far = v => (v - 128) / 127 * 60, all = [], count = [];
  const idx = new Int32Array(w * h), deep = new Uint8Array(w * h); let m0 = 0; for (let i = 0; i < w * h; i++) if (D[i * 4] > 130) { deep[m0] = D[i * 4]; idx[m0++] = i; }
  for (const back of [0, 1]) {
    const put = [];
    for (const [r, tries, slack] of back ? [[9, 50000, .9], [6, 50000, .9], [4, 40000, .9]] : [[10.5, 60000, .96], [8.6, 60000, .96], [6.6, 70000, .95], [4.8, 80000, .92], [3.4, 90000, .88], [2.3, 90000, .8]]) {
      // taken: the places where a pearl of this size would run into one that is there already. So a try is one look
      const taken = new Uint8Array(w * h), take = b => { const t = (b[2] + r) * (b[2] + r) * .93; for (let j = -Math.floor(Math.sqrt(t)), y = b[1] + j; j * j < t; j++, y++) { if (y < 0 || y >= h) continue; let q = Math.ceil(Math.sqrt(t - j * j)); while (q >= 0 && q * q + j * j >= t) q--; if (q >= 0) taken.fill(1, y * w + Math.max(0, b[0] - q), y * w + Math.min(w, b[0] + q + 1)); } };
      put.forEach(take); let least = 131; while (far(least) < r * slack) least++;
      for (let t = 0; t < tries; t++) { const k = (R() * m0) | 0; if (deep[k] < least || taken[idx[k]]) continue; const b = [idx[k] % w, (idx[k] / w) | 0, r]; put.push(b); take(b); }
    }
    // place, the slope of the distance to the edge, and the distance: 48 bits
    for (const [x, y] of put) { const q = 6, at = (i, j) => D[(clamp(j, 0, h - 1) * w + clamp(i, 0, w - 1)) * 4], dx = at(x - q, y) - at(x + q, y) + 256, dy = at(x, y + q) - at(x, y - q) + 256; all.push(x | (y & 31) << 11, y >> 5 | dx << 5, dy | D[(y * w + x) * 4] - 128 << 9); }
    if (!back) for (let i = 0; i < put.length * 5; i++) R();   // the deck throws the dice five times for each of them in between
    count.push(put);
  }
  const size = []; for (const put of count) { const m = new Map(); for (const b of put) m.set(b[2], (m.get(b[2]) || 0) + 1); size.push(...m); }
  return { PACK: { size, front: count[0].length, tries: [450000, 140000] }, PEARLS: text(new Uint16Array(all)) };
}
/** pearls dropped on a pile, pushed apart, at rest */
function heap(n, seed, slopeK) {                         // a pile that has settled: drop, push apart, rest
  const R = seeded(seed), d = HR * 2, P = new Float32Array(n * 3), R0 = Math.cbrt(n * 4.19 * HR ** 3 / .6 / (1.047 * slopeK)) * .90; let k = 0;
  for (let l = 0; k < n; l++) {
    const y = HR + l * d * .80, rad = R0 * (1 - (y - HR) / (R0 * slopeK)), cl = cos(l * 2.4), sl = sin(l * 2.4), out = (rad * 1.17 + .3) ** 2; if (rad < d * .4) { while (k < n) { const a = R() * 6.28, q = sqrt(R()) * R0 * .5; P[k * 3] = cos(a) * q; P[k * 3 + 1] = R0 * slopeK + R(); P[k * 3 + 2] = sin(a) * q; k++; } break; }
    for (let i = -30; i <= 30; i++) for (let j = -30; j <= 30 && k < n; j++) { const xb = (i + (j & 1) * .5) * d * 1.05, zb = j * .866 * d * 1.05; if (xb * xb + zb * zb > out) continue; const xa = xb + (hash(i * 7 + j * 31 + l) - .5) * .34, za = zb + (hash(i * 13 + j * 17 + l * 3) - .5) * .34, x = xa * cl - za * sl, z = xa * sl + za * cl; if (hypot(x, z) > rad * (.80 + .36 * hash(i * 3 + j * 59 + l * 11))) continue; P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; k++; }
  }
  const cell = d * 1.01, dd = d * d, H = new Int32Array(n), at = new Int32Array(8193), list = new Int32Array(n), f32 = Math.fround, A = 73856093, B = 19349663, D = 83492791, imul = Math.imul;
  for (let it = 0; it < 90; it++) {
    at.fill(0); for (let i = 0, o = 0; i < n; i++, o += 3) { P[o + 1] = max(HR, P[o + 1] - .09 * (1 - it / 90)); const h = H[i] = (imul(fix(P[o] / cell), A) ^ imul(fix(P[o + 1] / cell), B) ^ imul(fix(P[o + 2] / cell), D)) & 8191; at[h]++; }
    for (let h = 0, s = 0; h < 8193; h++) at[h] = s += at[h]; for (let i = n - 1; i >= 0; i--) list[--at[H[i]]] = i;   // the pearls sorted by the box they lie in: box h holds list[at[h]] to list[at[h + 1] - 1]
    for (let i = 0, o = 0; i < n; i++, o += 3) {
      let x = P[o], y = P[o + 1], z = P[o + 2]; const a = fix(x / cell), b = fix(y / cell), c = fix(z / cell);
      for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const ab = imul(a + u, A) ^ imul(b + v, B); for (let w = -1; w < 2; w++) {
        const h = (ab ^ imul(c + w, D)) & 8191;
        for (let g = at[h], e = at[h + 1]; g < e; g++) { const j = list[g]; if (j <= i) continue; const p = j * 3, dx = P[p] - x, dy = P[p + 1] - y, dz = P[p + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q >= dd || q < 1e-9) continue; const l = sqrt(q), m = (d - l) / l * .5; x = f32(x - dx * m * .55); y = f32(y - dy * m); z = f32(z - dz * m * .55); P[p] += dx * m * .55; P[p + 1] += dy * m; P[p + 2] += dz * m * .55; }
      } }
      P[o] = x; P[o + 1] = y; P[o + 2] = z;
    }
    for (let i = 0; i < n; i++) P[i * 3 + 1] = max(HR, P[i * 3 + 1]);
  }
  return P;
}
export function heaps() { const a = [heap(1000, 3, .74), heap(58, 8, .74), heap(250, 12, .74)], o = new Float32Array(a.reduce((n, p) => n + p.length, 0)); let n = 0; for (const p of a) { o.set(p, n); n += p.length; } return { HEAPS: text(o) }; }
