/* The point sets of the scenes, put into order: every set is a list of N points that become the buffers of the graphics card. */
import * as THREE from 'three';
import { P, dice } from './city.js';
import { WALLZ, ROAD, STEP, RISE } from './sets.js';
export const N = 153000;

/* Sorting by counting, in two passes: the order of n whole numbers below 2^(2 * bits), equal ones stay as they came. */
let spare = new Uint32Array(0);
function order(key, n, bits) {
  const a = new Uint32Array(n), b = spare.length < n ? spare = new Uint32Array(n) : spare; const mask = (1 << bits) - 1, lo = new Uint32Array(mask + 1), hi = new Uint32Array(mask + 1);
  for (let i = 0; i < n; i++) { const k = key[i]; lo[k & mask]++; hi[k >>> bits]++; } for (let i = 0, p = 0, q = 0; i <= mask; i++) { const c = lo[i], e = hi[i]; lo[i] = p; hi[i] = q; p += c; q += e; }
  for (let i = 0; i < n; i++) b[lo[key[i] & mask]++] = i; for (let i = 0; i < n; i++) { const e = b[i]; a[hi[key[e] >>> bits]++] = e; } return a;
}
const make = (p, d) => ({ p: new THREE.BufferAttribute(p, 4), d: new THREE.BufferAttribute(d, 3) });

/** n points of a bag as buffers, sorted */
export function toSet(bag, n) {
  const p = new Float32Array(n * 4), d = new Float32Array(n * 3), a = bag.a, m = bag.n, key = new Uint32Array(m);
  // by direction as seen from the car, then by distance
  for (let j = 0, o = 0; j < m; j++, o += 7) { const x = a[o], z = a[o + 2] - (a[o + 5] === 2 ? P / 2 : 0), r = Math.sqrt(x * x + z * z) * 10; key[j] = Math.floor((Math.atan2(x, -z) + Math.PI) * 9) * 1e4 + (r < 9e3 ? r : 9e3) + a[o + 3]; }
  const ord = order(key, m, 10);
  for (let i = 0, e = 0, u = 0, v = 0; i < n; i++, u += 4, v += 3) { if (m > n) e = Math.floor(i * m / n); const j = ord[e] * 7; if (++e === m) e = 0; p[u] = a[j]; p[u + 1] = a[j + 1]; p[u + 2] = a[j + 2]; p[u + 3] = a[j + 3]; d[v] = a[j + 4]; d[v + 1] = a[j + 5]; d[v + 2] = a[j + 6]; }
  return make(p, d);
}

/** the points of a bag without e[0] .. e[n - 1], in no order: the last ones fill the gaps, and the bag itself becomes the buffer */
export function others(bag, e, n) {
  const a = bag.a, m = bag.n - n, gone = new Uint8Array(bag.n); for (let i = 0; i < n; i++) gone[e[i]] = 1;
  for (let i = 0, j = m; i < m; i++) if (gone[i]) { while (gone[j]) j++; const o = i * 7, q = j++ * 7; for (let k = 0; k < 7; k++) a[o + k] = a[q + k]; }
  const b = new THREE.InterleavedBuffer(a.subarray(0, m * 7), 7); return { p: new THREE.InterleavedBufferAttribute(b, 4, 0), d: new THREE.InterleavedBufferAttribute(b, 3, 4) };
}

/* A turn is one thing becoming another, not a cloud: both pictures are ruled into the same strips, and strip by strip,
   point by point, a floor ring becomes a ring road, a ring road a straight road, a ramp a wall, a wall a map. */
const by = {
  angle: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = Math.atan2(x[i], -z[i]); }, dist: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = Math.sqrt(x[i] * x[i] + z[i] * z[i]); },
  x: (x, y, z, o) => { o.set(x); }, depth: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = -z[i]; },
  xy: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = x[i] + y[i] * .02; }, yx: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = y[i] + x[i] * .01; },
  fold: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = y[i] - (y[i] < .01 ? (z[i] - WALLZ) * .2 : 0); }, unfold: (x, y, z, o) => { for (let i = 0; i < N; i++) o[i] = y[i] - (y[i] < .01 ? z[i] - WALLZ : 0); }
};
const polar = ['angle', 'dist'], disc = ['dist', 'angle'], down = ['depth', 'xy'], flat = ['x', 'depth'];
/** page: [strips and order in a strip for the picture that goes, the same for the one that comes] */
export const TURN = { 2: [polar, polar], 3: [disc, disc], 4: [polar, down], 5: [down, down], 6: [down, down], 7: [['depth', 'yx'], ['x', 'fold']], 8: [['x', 'unfold'], flat], 9: [flat, flat] };
/** the values as whole numbers from 0 to top */
function whole(v, top, out) { let lo = 1e9, hi = -1e9; for (let i = 0; i < N; i++) { const q = v[i]; if (q < lo) lo = q; if (q > hi) hi = q; } for (let i = 0; i < N; i++) { const u = (Math.fround(v[i]) - lo) / (hi - lo); out[i] = u < 0 ? 0 : u > 1 ? top : u * top; } }
export function ruled(s, [f, g]) {
  const P0 = s.p.array, D0 = s.d.array, x = new Float64Array(N), y = new Float64Array(N), z = new Float64Array(N), v = new Float64Array(N), key = new Uint32Array(N);
  for (let i = 0, u = 0, w = 1; i < N; i++, u += 4, w += 3) { const k = D0[w], e = D0[w + 1]; let q = P0[u + 2]; if (k === 6) q -= (Math.abs(e) - .5) / (e < 0 ? 78 : 9) * ROAD; else if (k === 9) q -= (e - .5) / 9 * ROAD; else if (k === 2) q -= P / 2; x[i] = P0[u]; y[i] = P0[u + 1] + (k === 10 ? -q * RISE / STEP : 0); z[i] = q; }
  by[f](x, y, z, v); whole(v, 4e6, key); const a = order(key, N, 11), K = 340, w = Math.ceil(N / K), strip = new Uint16Array(N); for (let r = 0; r < N; r++) strip[a[r]] = r / w;
  by[g](x, y, z, v); { const b = new Float32Array(v); v.set(b); } whole(v, 4194303, key); const b = order(key, N, 11), at = new Uint32Array(K + 1); for (let k = 0; k <= K; k++) at[k] = k * w;
  const p = new Float32Array(N * 4), d = new Float32Array(N * 3); for (let r = 0; r < N; r++) { const i = b[r], t = at[strip[i]]++, u = t * 4, c = t * 3, j = i * 4, q = i * 3; p[u] = P0[j]; p[u + 1] = P0[j + 1]; p[u + 2] = P0[j + 2]; p[u + 3] = P0[j + 3]; d[c] = D0[q]; d[c + 1] = D0[q + 1]; d[c + 2] = D0[q + 2]; }
  return make(p, d);
}
/** a random order of n points */
export function shuffle(n, seed) { const R = dice(seed), e = new Uint32Array(n); for (let i = 0; i < n; i++) e[i] = i; for (let i = n - 1; i > 0; i--) { const j = R() * (i + 1) | 0, t = e[i]; e[i] = e[j]; e[j] = t; } return e; }
