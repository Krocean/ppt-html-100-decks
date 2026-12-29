/* everything that is baked once at the start: noise, pickle skin, cucumber slice */
import * as THREE from 'three';
import { seeded, clamp } from './stage.js';
const tex = (data, w, h, o = {}) => { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = o.aniso || 1; t.needsUpdate = true; return t; };
/** the first n numbers of seeded(a), made in one go: { v, i } i = the next one */
function numbers(a, n) { const v = new Float64Array(n); for (let i = 0; i < n; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; v[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } return { v, i: 0 }; }
/* value noise on a lattice of n x n random numbers that repeats. rows(...) lays it under a picture w wide: the lattice rows are stretched to the width once, every row of the picture is then a mix of two of them */
const lattice = (n, r) => ({ a: new Float32Array(r.v.subarray(r.i, r.i += n * n)), n });
function rows({ a, n }, w, from = 0, sx = n) { // x of the lattice = from + column / w * sx
  const G = new Float64Array(n * w), out = new Float64Array(w);
  for (let x = 0; x < w; x++) { const p = from + x / w * sx, q = Math.floor(p); let f = p - q; f = f * f * (3 - 2 * f); const X0 = q & n - 1, X1 = X0 + 1 & n - 1, e = 1 - f; for (let k = 0, i = x; k < n; k++, i += w) G[i] = a[k * n + X0] * e + a[k * n + X1] * f; }
  return y => { const q = Math.floor(y); let f = y - q; f = f * f * (3 - 2 * f); const e = 1 - f; let i = (q & n - 1) * w, j = (q + 1 & n - 1) * w; for (let x = 0; x < w; x++, i++, j++) out[x] = G[i] * e + G[j] * f; return out; };
}
/** R smooth fbm, G caustic web, B fine grain fbm, A white */
export function noiseTex() {
  const N = 256, d = new Uint8Array(N * N * 4), r = numbers(7, 88626), rv = r.v, L = [4, 8, 16, 32].map(n => rows(lattice(n, r), N)), F = [32, 64, 128].map(n => rows(lattice(n, r), N));
  const M = 7, PX = new Float64Array(M * M), PY = new Float64Array(M * M); for (let i = 0; i < M * M; i++) { PX[i] = rv[r.i++]; PY[i] = rv[r.i++]; }
  const W = rows(lattice(8, r), N), W2 = rows(lattice(8, r), N), wrap = Int32Array.from({ length: M + 6 }, (_, i) => (i + M - 3) % M); // wrap[c + 3]
  let ri = r.i;
  for (let y = 0, i = 0; y < N; y++) {
    const v = y / N, a0 = L[0](v * 4), a1 = L[1](v * 8), a2 = L[2](v * 16), a3 = L[3](v * 32), b0 = F[0](v * 32), b1 = F[1](v * 64), b2 = F[2](v * 128), w1 = W(v * 8), w2 = W2(v * 8);
    for (let x = 0; x < N; x++, i += 4) {
      let s = ((.5 * a0[x] + .25 * a1[x] + .125 * a2[x] + .0625 * a3[x]) / .9375 - .5) * 1.7 + .5; d[i] = s <= 0 ? 0 : s >= 1 ? 255 : s * 255;
      const px = (x / N + (w1[x] - .5) * .09) * M, py = (v + (w2[x] - .5) * .09) * M, cx = Math.floor(px), cy = Math.floor(py); let f1 = 81, f2 = 81; // squares of the two nearest
      for (let j = -1; j < 2; j++) { const row = wrap[cy + j + 3] * M, oy = cy + j - py; for (let k = -1; k < 2; k++) { const p = row + wrap[cx + k + 3], dx = cx + k + PX[p] - px, dy = oy + PY[p], q = dx * dx + dy * dy; if (q < f1) { f2 = f1; f1 = q; } else if (q < f2) f2 = q; } }
      f1 = Math.sqrt(f1); const e = 1 - (Math.sqrt(f2) - f1) * 1.25; s = (e > 0 ? Math.pow(e, 3.2) : 0) + .12 * (1 - f1);
      d[i + 1] = s <= 0 ? 0 : s >= 1 ? 255 : s * 255;
      s = ((.5 * b0[x] + .25 * b1[x] + .125 * b2[x]) / .875 - .5) * 1.6 + .5; d[i + 2] = s <= 0 ? 0 : s >= 1 ? 255 : s * 255; d[i + 3] = rv[ri++] * 255;
    }
  }
  return tex(d, N, N);
}
/** pickle skin: RG normal, B height (warts), A tone */
export function skinTex() {
  const w = 512, h = 1024, H = new Float32Array(w * h), tone = new Float32Array(w * h), r = numbers(21, 69300), rv = r.v, LA = lattice(16, r), LB = lattice(64, r), LC = lattice(8, r), LE = lattice(128, r);
  const A = rows(LA, w), A2 = rows(LA, w), B = rows(LB, w), C = rows(LC, w), C3 = rows(LC, w, 3), E = rows(LE, w);
  const NR = 8192, RK = NR / Math.PI, RT = new Float64Array(NR + 2); for (let i = 0; i < NR + 2; i++) RT[i] = Math.pow(Math.abs(Math.sin(i / RK)), .7); // the ridges: |sin| ^ .7 over half a turn
  for (let y = 0, i = 0; y < h; y++) {
    const v = y / h, a = A(v * 16), a2 = A2(v * 8 + 5), b = B(v * 128), c = C(v * 8), c3 = C3(v * 8), e = E(v * 256);
    for (let x = 0; x < w; x++, i++) {
      let t = (x / w * Math.PI * 9 + (a[x] - .5) * 2.2) * RK; if (t < 0) t = -t; const q = t | 0, k = q & NR - 1, g = RT[k], ridge = g + (RT[k + 1] - g) * (t - q);
      H[i] = .20 * a[x] + .025 * b[x] + .16 * ridge + .22 * c[x];
      tone[i] = .30 + .30 * (1 - ridge) + .5 * (c3[x] - .5) + .16 * (e[x] - .5) + .24 * (a2[x] - .5);
    }
  }
  // the profile of a wart over the square of the distance from its middle, up to 1.35 times its radius: height, the ditch around it, tone
  const NW = 4096, GM = 1.35 * 1.35, WK = NW / GM, WB = new Float64Array(NW + 2), WD = new Float64Array(NW + 2), WT = new Float64Array(NW + 2);
  for (let i = 0; i < NW + 2; i++) { const g = Math.sqrt(i / WK), b = g < 1 ? Math.pow(Math.cos(g * Math.PI / 2), 1.7) : 0; WB[i] = b; WD[i] = .05 * clamp(1 - Math.abs(g - 1.08) * 5); WT[i] = .34 * Math.pow(b, 2.2) - .12 * clamp(1 - Math.abs(g - 1) * 3); }
  const PX = new Float64Array(250), PY = new Float64Array(250), PR = new Float64Array(250); let placed = 0, tries = 0, ri = r.i;
  while (placed < 250 && tries++ < 16000) {
    const x = rv[ri++] * w, y = rv[ri++] * h, R = 9 + Math.pow(rv[ri++], 1.8) * 19; let ok = true;
    for (let p = 0; p < placed; p++) { let dx = Math.abs(PX[p] - x), dy = Math.abs(PY[p] - y); if (w - dx < dx) dx = w - dx; if (h - dy < dy) dy = h - dy; const s = PR[p] + R; if (dx * dx + dy * dy < s * s * 1.5) { ok = false; break; } }
    if (!ok) continue; PX[placed] = x; PY[placed] = y; PR[placed++] = R;
    const a = rv[ri++] * 6.3, ex = 1 + rv[ri++] * .35, amp = .30 + R / 28 * .55, q = Math.ceil(R * 1.5), c = Math.cos(a), s = Math.sin(a), rx = Math.round(x), ry = Math.round(y), Xk = c / ex / R, Xj = s / ex / R, Yk = -s / R, Yj = c / R;
    for (let j = -q; j <= q; j++) {
      const row = (ry + j + h) % h * w; let X = -q * Xk + j * Xj, Y = -q * Yk + j * Yj;
      for (let k = -q; k <= q; k++, X += Xk, Y += Yk) {
        const g = X * X + Y * Y; if (g > GM) continue; let n = rx + k; if (n < 0) n += w; else if (n >= w) n -= w;
        const i = row + n, t = g * WK, m = t | 0, f = t - m;
        H[i] += amp * (WB[m] + (WB[m + 1] - WB[m]) * f) - WD[m] - (WD[m + 1] - WD[m]) * f; tone[i] += WT[m] + (WT[m + 1] - WT[m]) * f;
      }
    }
  }
  const d = new Uint8Array(w * h * 4), k = 4.6 * .5;
  for (let y = 0, i = 0, o = 0; y < h; y++) {
    const dn = (y + 1) % h * w - y * w, up = (y + h - 1) % h * w - y * w;
    for (let x = 0; x < w; x++, i++, o += 4) {
      const e = H[i], p = .5 - (H[x === w - 1 ? i - x : i + 1] - H[x ? i - 1 : i + w - 1]) * k, q = .5 - (H[i + dn] - H[i + up]) * k, b = e / 1.35, t = tone[i];
      d[o] = p <= 0 ? 0 : p >= 1 ? 255 : p * 255; d[o + 1] = q <= 0 ? 0 : q >= 1 ? 255 : q * 255; d[o + 2] = b <= 0 ? 0 : b >= 1 ? 255 : b * 255; d[o + 3] = t <= 0 ? 0 : t >= 1 ? 255 : t * 255;
    }
  }
  return tex(d, w, h, { aniso: 8 });
}
/** the cut face: pale flesh, wet seed pockets in three lobes : the holes of the receiver */
export const SLICE = [];   // where the six seeds of the first chamber sit: [x, y] on a disc of radius 1, y up
export function sliceTex() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N * 2; const g = c.getContext('2d'), r = seeded(5), m = N / 2; g.scale(2, 2);
  g.fillStyle = '#3f5a17'; g.fillRect(0, 0, N, N);
  let G = g.createRadialGradient(m, m, 0, m, m, m); G.addColorStop(0, '#dbe58d'); G.addColorStop(.3, '#c8d873'); G.addColorStop(.62, '#d9e694'); G.addColorStop(.83, '#b9cf62'); G.addColorStop(.93, '#7f9d32'); G.addColorStop(1, '#3f5a17'); g.fillStyle = G; g.beginPath(); g.arc(m, m, m, 0, 7); g.fill();
  g.strokeStyle = 'rgba(245,250,205,.5)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283 + r() * .04, a0 = .62 + r() * .06; g.globalAlpha = .25 + r() * .4; g.beginPath(); g.moveTo(m + Math.cos(a) * m * a0, m + Math.sin(a) * m * a0); g.lineTo(m + Math.cos(a) * m * .9, m + Math.sin(a) * m * .9); g.stroke(); } g.globalAlpha = 1;
  for (let l = 0; l < 3; l++) { g.save(); g.translate(m, m); g.rotate(l * 2.0944 + .35);
    G = g.createRadialGradient(0, -m * .33, 4, 0, -m * .33, m * .4); G.addColorStop(0, 'rgba(112,140,34,.85)'); G.addColorStop(.75, 'rgba(140,166,48,.55)'); G.addColorStop(1, 'rgba(150,176,60,0)'); g.fillStyle = G; g.beginPath(); g.ellipse(0, -m * .34, m * .36, m * .27, 0, 0, 7); g.fill(); g.restore(); }
  const seed = (a, q, s) => { g.save(); g.translate(m + Math.cos(a) * m * q, m + Math.sin(a) * m * q); g.rotate(a); g.fillStyle = 'rgba(40,60,10,.75)'; g.beginPath(); g.ellipse(-2, 3, 27 * s, 13 * s, 0, 0, 7); g.fill(); g.fillStyle = '#26380c'; g.beginPath(); g.ellipse(0, 0, 25 * s, 11 * s, 0, 0, 7); g.fill(); const Q = g.createLinearGradient(0, -10, 0, 10); Q.addColorStop(0, '#f4f3c4'); Q.addColorStop(1, '#a9b153'); g.fillStyle = Q; g.beginPath(); g.ellipse(2, -1, 19 * s, 7.4 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,240,.9)'; g.beginPath(); g.ellipse(6, -3.4, 7 * s, 1.8 * s, 0, 0, 7); g.fill(); g.restore(); };
  for (let l = 0; l < 3; l++) for (let k = 0; k < 6; k++) { const a = l * 2.0944 + .35 - 1.5708 + (k - 2.5) * .27 + (r() - .5) * .05, q = k % 2 ? .47 : .33; if (!l) SLICE.push([Math.cos(a) * q, -Math.sin(a) * q]); seed(a, q, .9 + r() * .25); }
  g.strokeStyle = 'rgba(240,246,190,.8)'; g.lineWidth = 5; for (let l = 0; l < 3; l++) { const a = l * 2.0944 + .35 + 1.047 - 1.5708; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a) * m * .55, m + Math.sin(a) * m * .55); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
