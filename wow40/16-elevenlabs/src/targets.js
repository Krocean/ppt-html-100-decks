// Where each grain lies on each page. Block V (voice) 0..VN, block M (matter) ..MN, block F (field, dust) ..N
import { N } from './world.js';
export const VN = 30000, MN = 100000;
const { sin, cos, abs, sqrt, PI, floor, exp, log, hypot, min, max, pow } = Math;
/** sin and cos of x: the nearest of 1024 stored angles and the first terms of the series for the small rest, exact to the last digits */
const SN = Float64Array.from({ length: 1280 }, (_, i) => sin(i * PI / 512)), sc = new Float64Array(2);
function sn(x) { const n = floor(x * (512 / PI) + .5), d = x - n * (PI / 512), i = n & 1023, q = d * d; return SN[i] * (1 - q * (.5 - q * (1 / 24))) + SN[i + 256] * (d - d * q * (1 / 6 - q * (1 / 120))); }
function turnOf(x) { const n = floor(x * (512 / PI) + .5), d = x - n * (PI / 512), i = n & 1023, s = SN[i], c = SN[i + 256], q = d * d, S = d - d * q * (1 / 6 - q * (1 / 120)), C = 1 - q * (.5 - q * (1 / 24)); sc[0] = s * C + c * S; sc[1] = c * C - s * S; }
export const vEnv = x => (.34 + .66 * exp(1.6 * log(.5 + .5 * sn(x * 2.1 + sn(x * .9) * 1.7)))) * (.62 + .38 * sn(x * 5.3 + 1.3));
export const vLine = x => vEnv(x) * (sin(x * 17) * .62 + sin(x * 27.3 + .8) * .3 + sin(x * 9.1) * .2);
export const jag = z => .16 * sn(z * 1.9 + .6) + .1 * sn(z * 4.7 + 2) + .055 * sn(z * 11.3) + .035 * (abs(z * 2.3 - floor(z * 2.3) - .5) * 4 - 1);
const w = (kind, col = 0) => kind + (col + .001) / 20;
export const L1X = 1.92, L1Z = 1.27, W2 = 2.3, PX = [.2, 2.35, 4.5, 6.4], PLATE = [2, 2, 7, -1], CX = [-6, -4.4, -2.8, 2.8, 4.4, 6];
function arc(f, a, b, n = 3000) { // x positions spread evenly along the curve y = f(x)
  const cdf = new Float64Array(n + 1); let py = f(a); for (let i = 1; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); cdf[i] = cdf[i - 1] + hypot((b - a) / n, y - py); py = y; }
  return u => { const t = u * cdf[n]; let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < t) lo = m + 1; else hi = m; } return a + (b - a) * max(0, lo - u) / n; };
}
/* one stream of chance for everything here: seeded() of stage.js with its state in a typed array, that is many times faster for five million draws */
const seed = new Int32Array(1);
function rnd() { const a = seed[0] = seed[0] + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const SEED7 = 763491148;                                                  // the state of the stream after all nine pages: there the threads of page 7 begin
const gs = () => (rnd() + rnd() + rnd() + rnd() - 2) * .87;
function set(a, i, x, y, z, k) { i *= 4; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = k; }
const RX = 9.6, RZ = 5.4, HID = w(6);
const hide = (q, i) => set(q, i, (rnd() * 2 - 1) * RX, 0, (rnd() * 2 - 1) * RZ, HID);
const dash = (c, u) => c === 5 && u < .88 ? (floor(u * 20) + .42 * (u * 20 - floor(u * 20))) / 20 : u; // the cord that is only planned is a dotted one
/* what lies where, page by page: PUT[n] fills the numbers of page n. They all draw from the one stream, so they run in this order */
const PUT = [null,
  function (p, glyph) { // 1: the sign, the line, the lace
    const f = arc(x => { const u = min(1, max(0, (x - L1X - .05) / 1.45)); return u * u * (3 - 2 * u) * .62 * vLine(x * 1.12 + .6); }, L1X - .1, 9.5), g = new Float64Array(2), K6 = w(2, 6), K1 = w(2, 1), K0 = w(0), K8 = w(3, 8);
    for (let i = 0; i < VN; i++) set(p, i, f(rnd()), gs(), 0, rnd() < .1 ? K6 : K1);
    for (let i = VN; i < MN; i++) { glyph(rnd, g); set(p, i, g[0], 0, g[1], K0); }
    for (let i = MN; i < N; i++) set(p, i, 0, 0, 0, K8);
  },
  function (p) { // 2: eight seconds, two echoes, the hiss that covered them
    const f = arc(x => { const u = x / W2, e = abs(u) > .86 ? max(0, 1 - (abs(u) - .86) / .14) : 1; return e * .62 * vLine(u * 2.6 + 3); }, -W2, W2), K0 = w(8, 0), K1 = w(8, 1), H8 = w(7, 8), H0 = w(7, 0), D8 = w(0, 8);
    for (let i = 0; i < VN; i++) { const c = i % 4 < 2 ? 0 : i % 4 - 1; set(p, i, f(rnd()), gs(), c, c ? K0 : K1); }
    for (let i = VN; i < MN; i++) if (i < VN + 15500) set(p, i, -2.05 + (rnd() * 2 - 1) * 2.45 + gs() * .5, 0, -.25 + (rnd() * 2 - 1) * .67, rnd() < .5 ? H8 : H0); else hide(p, i);
    for (let i = MN; i < N; i++) { const x = (rnd() * 2 - 1) * RX, z = (rnd() * 2 - 1) * RZ; if (i % 30 || z > 1.65 || (x < .9 && z < -1.5)) hide(p, i); else set(p, i, x, 0, z, D8); } // no dust under the words
  },
  function (p) { // 3: a thousand listeners (twenty blocks of ten by five, a bead for each head) and the voice standing up
    const K5 = w(5, 1), K0 = w(0, 0), K1 = w(0, 1);
    for (let i = 0; i < VN; i++) set(p, i, rnd() * 2 - 1, rnd(), gs(), K5);
    for (let i = VN; i < MN; i++) { const c = i % 1000, col = c % 40, row = floor(c / 40), head = floor(i / 1000) % 70 < 24, a = rnd() * 2 * PI, x = -5.24 + floor(col / 10) * 2.71 + (col % 10 + .5) * .235, z = -2 + floor(row / 5) * 1.335 + (row % 5 + .5) * .175; if (head) { const u = rnd() * 2 - 1, q = sqrt(1 - u * u) * .036; set(p, i, x + cos(a) * q, .028 + u * .036, z + sin(a) * q, K0); } else { const r = sqrt(rnd()) * .084; set(p, i, x + cos(a) * r, 0, z + sin(a) * r * .8, K0); } }
    for (let i = MN; i < N; i++) if (i % 3) set(p, i, rnd() * 2 - 1, rnd(), gs(), K5); else set(p, i, gs() * 4.5, 0, -3.1 + gs() * .5, K1);
  },
  function (p) { // 4, 5: five streams
    const K4 = w(4); for (let i = 0; i < N; i++) {
      const k = i < VN ? 2 : i < N - 6000 ? i % 4 + (i % 4 > 1 ? 1 : 0) : -1; if (k < 0) { hide(p, i); rnd(); rnd(); continue; }
      let l = gs(); if (abs(l) > 1.15) l = rnd() * 2 - 1; const s = rnd(); set(p, i, s, k, l, K4);
    }
  },
  null,
  function (p) { // 6: one layer = 1.1 billion dollars: 1, 10, 20 layers; the reported 30 lie flat until they are called
    const X = PX, K13 = w(13, 1), K1 = w(1), K0 = w(0), K8 = w(0, 8);
    for (let i = 0; i < VN; i++) set(p, i, rnd() * 2 - 1, floor(rnd() * 30) + rnd() * .999, rnd() * 2 - 1, K13);
    for (let i = VN; i < MN; i++) { const l = i % 31, c = l < 1 ? 0 : l < 11 ? 1 : 2, j = l < 1 ? 0 : l < 11 ? l - 1 : l - 11, n = c ? c * 10 : 1, top = j === n - 1 && rnd() < .4 || rnd() < .06, e = .475 + rnd() * .012, a = rnd() * 2 - 1, y = (j + (top ? .9 : .07 + .76 * rnd())) * .25; let x, z; if (top) { x = a * .47; z = (rnd() * 2 - 1) * .47; } else if (rnd() < .62) { x = a * .47; z = e; } else { x = (rnd() < .5 ? -1 : 1) * e; z = a * .47; } set(p, i, X[c] + x, y, z, K1); }
    for (let i = MN; i < N; i++) { const c = i % 3, a = rnd() * 2 * PI, r = .5 + rnd() * rnd() * 1.1; if (i % 24 === 0) set(p, i, 3.4 + gs() * 3.3, 0, 1.5 + gs() * 2, K8); else if (i % 4) hide(p, i); else set(p, i, X[c] + cos(a) * r * .8, 0, sin(a) * r * .8, K0); }
  },
  function (p) { // 7: cords through the air
    const K9 = w(9), K8 = w(0, 8); for (let i = 0; i < N; i++) if (i < MN + 14000) set(p, i, i % 6, dash(i % 6, rnd()), rnd() * 2 * PI, K9); else if (i % 9) hide(p, i); else set(p, i, (rnd() * 2 - 1) * RX, 0, -2.5 + gs() * 1.5, K8);
  },
  function (p) { // 8: the same figure twice, grain for grain
    const [, n, m, s] = PLATE, h = N / 2, k = PI / 2.6, K12 = w(12);
    for (let i = 0; i < h; i++) {
      let x, z, bx, bz;
      do {
        x = bx = (rnd() * 2 - 1) * 2.45; z = bz = (rnd() * 2 - 1) * 2.45; let gx = 0, gz = 0;
        for (let q = 0; q < 6; q++) { // six steps down to the nearest line that stands still
          const a = x * k, b = z * k; turnOf(n * a); const sa = sc[0], ca = sc[1]; turnOf(m * a); const Sa = sc[0], Ca = sc[1]; turnOf(n * b); const sb = sc[0], cb = sc[1]; turnOf(m * b); const Sb = sc[0], Cb = sc[1];
          const f = ca * Cb + s * Ca * cb; gx = k * (-n * sa * Cb - s * m * Sa * cb); gz = k * (-m * ca * Sb - s * n * Ca * sb); const g2 = gx * gx + gz * gz, d = g2 + .06 * m * m, st = min(1, .4 / (abs(f) * sqrt(g2) / d + 1e-4)); x -= f * gx / d * st; z -= f * gz / d * st;
        }
        const l = sqrt(gx * gx + gz * gz) + 1e-3, j = gs() * .06; x += gx / l * j; z += gz / l * j; if (rnd() < .05) { x = bx; z = bz; }
      } while (abs(x) > 2.5 || abs(z) > 2.5);
      set(p, i, x, 0, z, K12); set(p, i + h, x, 1, z, K12);
    }
  },
  function (p) { // 9: the break, the gold, and sand raked along it
    const K7 = w(10, 7), K6 = w(10, 6), K11 = w(11, 7), K8 = w(0, 8), K0 = w(0, 0), r1 = pow(1 / 3, 1 / 1.2), r2 = pow(2 / 3, 1 / 1.2);
    for (let i = 0; i < VN; i++) if (i < 16000) set(p, i, gs(), 0, (rnd() * 2 - 1) * 6.4, i % 7 ? K7 : K6); else if (i < 21000) set(p, i, 0, 0, 0, K11); else set(p, i, (rnd() * 2 - 1) * 3.4, 0, (rnd() * 2 - 1) * RZ, HID);
    for (let i = VN; i < N; i++) { const z = (rnd() * 2 - 1) * 5.3, e = .5 + .5 * vEnv(z * 1.1 + 2), r = rnd(), kk = r < r1 ? 0 : r < r2 ? 1 : 2, c = .34 + kk * .22 * (.72 + .5 * e), s = rnd() < .5 ? -1 : 1, out = rnd() > 1 - max(0, abs(z) - 4) / 1.5; if (out) hide(p, i); else set(p, i, jag(z) + s * (c + gs() * .045), 0, z, rnd() < .25 ? K8 : K0); }
  }
];

/* Neighbours stay neighbours: the grains of the next page are dealt out so that each one has a short way to go. The place of a grain on the plate is
   kept as two whole numbers (a ten thousandth of a unit), so that the sorting is counting */
const GX = new Int32Array(N), GZ = new Int32Array(N), grid = v => (v + 40) * 1e4 | 0, EX = [-2.05, 3.75, 3.75], EZ = [-.25, -1.72, .88];
/** where the grains a .. b of a page lie, seen from above */
function places(p, R, a, b) {
  for (let i = a, j = a * 4, o = 0; i < b; i++, j += 4, o++) {
    let x = p[j], z = p[j + 2]; const y = p[j + 1];
    switch (floor(p[j + 3])) {
      case 1: z -= y * .8; break;
      case 2: z = L1Z; break;
      case 3: x = (R[j] * 2 - 1) * RX; z = (R[j + 1] * 2 - 1) * RZ; break;
      case 4: x = (x * 2 - 1) * 5; z = (y - 2) * 1.3; break;
      case 5: x *= 4.7; z = -3.1 - y; break;
      case 8: x += EX[z]; z = EZ[z]; break;
      case 9: x = CX[x] * y; z = .4 - 6 * y * (1 - y); break;
      case 10: x = 0; break;
      case 11: x = z = 0; break;
      case 13: x = PX[3] + x * .47; z = -y * .1; break;
    }
    GX[o] = grid(x); GZ[o] = grid(z);
  }
}
const CN = new Uint32Array(2048), T1 = new Uint32Array(N), T2 = new Uint32Array(N), COL = new Int32Array(N);
/** one round of a sort by counting: the list from goes to the list to, in the order of eleven bits of the key; what is equal keeps its order. from = null: 0, 1, 2 .. */
function round(key, bits, from, to, n) {
  CN.fill(0); for (let i = 0; i < n; i++) CN[key[i] >>> bits & 2047]++; let s = 0; for (let i = 0; i < 2048; i++) { const c = CN[i]; CN[i] = s; s += c; }
  if (from) for (let i = 0; i < n; i++) { const g = from[i]; to[CN[key[g] >>> bits & 2047]++] = g; } else for (let i = 0; i < n; i++) to[CN[key[i] >>> bits & 2047]++] = i;
}
/** the n grains in GX, GZ in rank and file: two hundred equal columns from left to right, each from the far end to the near one */
function order(n) {
  const m = Math.ceil(n / 200), o = new Uint32Array(n); round(GX, 0, null, T1, n); round(GX, 11, T1, T2, n); for (let i = 0, g = 0; i < n; g++) for (const e = min(n, i + m); i < e; i++) COL[T2[i]] = g;
  round(GZ, 0, null, T1, n); round(GZ, 11, T1, T2, n); round(COL, 0, T2, o, n); return o;
}
/** the numbers of page q (a .. b) change hands: the grain that comes j-th on the page before gets the place that is j-th here */
function deal(before, q, R, a, b) {
  const n = b - a; if (before) places(before, R, a, b); else for (let i = 0, j = a * 4; i < n; i++, j += 4) { GX[i] = grid((R[j] * 2 - 1) * RX); GZ[i] = grid((R[j + 1] * 2 - 1) * RZ); }
  const A = order(n); places(q, R, a, b); const B = order(n), c = q.slice(a * 4, b * 4);
  for (let j = 0; j < n; j++) { const t = (a + A[j]) * 4, s = B[j] * 4; q[t] = c[s]; q[t + 1] = c[s + 1]; q[t + 2] = c[s + 2]; q[t + 3] = c[s + 3]; }
}
/** 6 to 7: every layer of sand is one thread; the threads go in turn to the six cords, the topmost first */
function unravel(q, to) {
  const n = MN - VN, L = new Uint8Array(n), F = new Float64Array(n), num = new Uint32Array(61), K9 = w(9);
  for (let i = 0; i < n; i++) { const e = (i + VN) * 4, x = q[e]; let c = 0; for (let k = 1; k < 3; k++) if (abs(x - PX[k]) < abs(x - PX[c])) c = k; const l = min(c ? c * 10 - 1 : 0, floor(q[e + 1] / .25)) * 3 + c; L[i] = l; num[l + 1]++; F[i] = Math.atan2(q[e + 2], x - PX[c]); }
  for (let l = 0; l < 60; l++) num[l + 1] += num[l]; const at = num.slice(), S = new Float64Array(n); for (let i = 0; i < n; i++) S[at[L[i]]++] = floor((F[i] + 4) * 4294967296) * 131072 + i; // the angle, and behind it who it is
  for (let l = 59, t = 0; l >= 0; l--) { const m = num[l + 1] - num[l]; if (!m) continue; const s = S.subarray(num[l], num[l + 1]).sort(), c = [0, 3, 1, 4, 2, 5][t++ % 6]; for (let j = 0; j < m; j++) set(to, VN + s[j] % 131072, c, dash(c, (j + rnd()) / m), rnd() * 2 * PI, K9); }
}
/** the pages 1 .. last. (The grains are dealt from page to page, so a page needs all the ones before it, but none that follow) */
export function targets(glyph, last = 9) {
  seed[0] = 16; const R = new Float32Array(N * 4), p = []; for (let i = 0; i < N * 4; i++) R[i] = rnd();
  for (let k = 1; k <= last; k++) if (PUT[k]) PUT[k](p[k] = new Float32Array(N * 4), glyph);
  const h = N / 2; deal(null, p[1], R, 0, VN); deal(null, p[1], R, VN, MN);
  for (let k = 2; k <= last; k++) { if (k === 5) { p[5] = p[4]; continue; } const cut = k === 8 ? [0, h, N] : [0, VN, MN, N]; for (let j = 0; j + 1 < cut.length; j++) if (k === 7 && j === 1) { seed[0] = SEED7; unravel(p[6], p[7]); } else deal(p[k - 1], p[k], R, cut[j], cut[j + 1]); }
  return { p, R };
}
// exact squared distances, as a lower envelope of parabolas (Felzenszwalb)
/** along one row, for the stretch a .. b of a shape: squared distance to the nearest point outside it. g: squared distance up or down in each column */
const PV = new Int32Array(1281), PZ = new Float64Array(1282);
function across(g, a, b, f, at) {
  let n = 0; PV[0] = a - 1; PZ[0] = -1e20; g[a - 1] = g[b] = 0;
  for (let q = a; q <= b; q++) { const c = g[q] + q * q; let e = 0; for (;;) { const r = PV[n]; e = (c - g[r] - r * r) / (2 * (q - r)); if (e > PZ[n]) break; n--; } PV[++n] = q; PZ[n] = e; } PZ[n + 1] = 1e20;
  for (let q = a, k = 0; q < b; q++) { while (PZ[k + 1] < q) k++; const r = PV[k]; f[at + q] = (q - r) * (q - r) + g[r]; }
}
/** The sign as a heap of sand: height field (angle of repose) and a sampler for the grains. */
export function heap(text, o) {
  const W = 1280, H = 720, s = W / 19.2, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `900 400px ${o.font}`; const m = g.measureText(text), iw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, px = 400 * (o.x1 - o.x0) * s / iw;
  g.font = `900 ${px}px ${o.font}`; const m2 = g.measureText(text); g.fillStyle = '#fff';
  const draw = (y, l, w) => { g.clearRect(0, 0, W, H); g.fillText(text, (o.x0 + 9.6) * s + m2.actualBoundingBoxLeft, y); return new Uint32Array(g.getImageData(l, 0, w, H).data.buffer); };
  let y = (o.z + 5.4) * s, d = draw(y, Math.round((o.x1 + 9.6) * s - .3 * s), 1), a = 0, b = 0; for (let j = H - 1; j >= 0; j--) if (d[j] >>> 24 > 128) { b = j; a = j; while (a > 0 && d[a] >>> 24 > 128) a--; break; }
  y += (o.z + 5.4) * s - (a + b) / 2;
  const l = Math.max(1, floor((o.x0 + 9.6) * s) - 8), w = Math.min(W - 1, Math.ceil((o.x1 + 9.6) * s) + 8) - l; d = draw(y, l, w);   // only where the letters are
  const f = new Float32Array(w * H), run = new Int32Array(w); let top = H, bot = 0;
  for (let r = 0, i = 0; r < H; r++) for (let x = 0; x < w; x++, i++) if (d[i] >>> 24 > 128) { const v = ++run[x]; f[i] = v * v; if (r < top) top = r; bot = r; } else run[x] = 0;
  run.fill(0); const row = new Float64Array(W + 2);
  const height = new Float32Array(W * H), idx = new Uint32Array(w * (bot - top + 1)), cdf = new Float64Array(idx.length); let sum = 0, n = 0, most = .1;
  for (let r = bot; r >= top; r--) for (let x = 0, i = r * w; x < w; x++, i++) if (f[i] > 0) { const v = ++run[x]; if (v * v < f[i]) f[i] = v * v; } else run[x] = 0;
  for (let r = top; r <= bot; r++) {
    const at = r * w; for (let x = 0; x < w; x++) row[x + 1] = f[at + x];
    for (let x = 1; x <= w;) { if (row[x] === 0) { x++; continue; } const x0 = x; while (row[x] > 0) x++; across(row, x0, x, f, at - 1); }
    for (let x = 0; x < w; x++) { const v = f[at + x]; if (v === 0) continue; const i = r * W + l + x, e = sqrt(v); let q = Math.fround(max(0, e / s - .008) * .74); if (q > .2) q = Math.fround(.2 + (q - .2) * .55); height[i] = q; if (q > most) most = q; sum += 1 / (1 + e * .06) + (v < 5 ? .7 : 0); idx[n] = i; cdf[n++] = sum; }
  }
  const G = 4096, first = new Uint32Array(G + 1); for (let i = 0, k = 0; i <= G; i++) { while (k < n - 1 && cdf[k] < i / G * sum) k++; first[i] = k; }                     // where to begin to look
  const pick = (rnd, to) => { const u = rnd(), t = u * sum; let k = first[u * G | 0]; while (k > 0 && cdf[k - 1] >= t) k--; while (k < n - 1 && cdf[k] < t) k++; const i = idx[k], e = rnd() < .06 ? .12 : .02; to[0] = ((i % W) + .5) / s - 9.6 + (rnd() - .5) * e; to[1] = ((i / W | 0) + .5) / s - 5.4 + (rnd() - .5) * e; };
  /** the heights as numbers of 16 bits: the exponent 112 lower and the first ten bits behind it; below 2^-14 the leading one is written out */
  const half = () => { const b = new Uint32Array(height.buffer), t = new Uint16Array(W * H); for (let k = 0; k < n; k++) { const i = idx[k], v = b[i], e = v >>> 23; t[i] = e > 112 ? (v >>> 13) - 114688 : e > 102 ? (v & 0x7fffff | 0x800000) >>> 126 - e : 0; } return t; };
  return { W, H, most, pick, half };
}
