// shapes of the knitted world, all given as P(u, v) so that yarn can find any stitch of them
import * as THREE from 'three';
import { mix, clamp } from './stage.js';
/** resample a smooth curve through [a, b] pairs so that equal steps are equal lengths */
export function curve2(pts, n = 160) {
  const K = pts[0].length, N = pts.length - 1, M = n * 4 + 1, raw = new Float64Array(M * K), L = new Float64Array(M), out = new Float64Array((n + 1) * K);
  for (let i = 0; i < M; i++) { const T = i / (n * 4) * N, k = Math.min(N - 1, Math.floor(T)), t = T - k, A = pts[Math.max(0, k - 1)], B = pts[k], C = pts[k + 1], D = pts[Math.min(N, k + 2)]; let l = 0; for (let q = 0; q < K; q++) { const a = A[q], b = B[q], c = C[q], d = D[q], x = raw[i * K + q] = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); if (i) { const e = x - raw[i * K - K + q]; l += e * e; } } if (i) L[i] = L[i - 1] + Math.sqrt(l); }
  const T = L[M - 1]; for (let i = 0, j = 0; i <= n; i++) { const s = i / n * T; while (j < M - 2 && L[j + 1] < s) j++; const f = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)); for (let q = 0; q < K; q++) out[i * K + q] = mix(raw[j * K + q], raw[j * K + K + q], f); }
  /** f(u) gives a new list, f.to(u, o, i) writes into o from place i on */
  const to = (u, o, i) => { const x = clamp(u) * n, k = Math.min(n - 1, Math.floor(x)), t = x - k; for (let q = 0, a = k * K; q < K; q++, a++) o[i + q] = mix(out[a], out[a + K], t); return o; }, f = u => to(u, [], 0); f.to = to; return f;
}
/* A surface P(u, v, p) that comes as columns and rows also has col(u, C, i) and row(v, R, i), which write what belongs to a column and to a row, and put(C, i, R, k, p, u, v), which joins the two */
const parted = (col, row, put) => { const C = new Float64Array(2), R = new Float64Array(12), P = (u, v, p) => { col(u, C, 0); row(v, R, 0); return put(C, 0, R, 0, p, u, v); }; P.col = col; P.row = row; P.put = put; return P; };
const RING = new Map(); // the squarish section, before it is flattened
const section = e => { let q = RING.get(e); if (!q) { q = new Float64Array(514); for (let i = 0; i <= 256; i++) { const a = (i / 256 - .5) * 6.28318531, s = Math.sin(a), c = Math.cos(a); q[i * 2] = Math.sign(s) * Math.pow(Math.abs(s), e); q[i * 2 + 1] = Math.sign(c) * Math.pow(Math.abs(c), e); } RING.set(e, q); } return q; };
/** body of revolution with a squarish section; front (u = .5) looks to +z. profile: [radius, y] from below to above */
export function lathe(profile, aspect = 1, sq = 2, o = [0, 0, 0], bend) {
  let pr, rg; const [ox, oy, oz] = o;                    // worked out when the first point is asked for
  const make = () => { pr = curve2(profile); const ring = section(2 / sq).slice(), L = new Float64Array(257); rg = new Float64Array(514); for (let i = 0; i <= 256; i++) { ring[i * 2 + 1] *= aspect; if (i) { const x = ring[i * 2] - ring[i * 2 - 2], y = ring[i * 2 + 1] - ring[i * 2 - 1]; L[i] = L[i - 1] + Math.sqrt(x * x + y * y); } } const T = L[256]; for (let i = 0, j = 0; i <= 256; i++) { const s = i / 256 * T; while (j < 255 && L[j + 1] < s) j++; const f = clamp((s - L[j]) / (L[j + 1] - L[j] || 1)); rg[i * 2] = mix(ring[j * 2], ring[j * 2 + 2], f); rg[i * 2 + 1] = mix(ring[j * 2 + 1], ring[j * 2 + 3], f); } };
  return parted((u, C, i) => { if (!rg) make(); const x = (((u % 1) + 1) % 1 || (u >= 1 ? 1 : 0)) * 256, k = Math.min(255, Math.floor(x)), f = x - k; C[i] = mix(rg[k * 2], rg[k * 2 + 2], f); C[i + 1] = mix(rg[k * 2 + 1], rg[k * 2 + 3], f); },
    (v, R, i) => { if (!rg) make(); pr.to(v, R, i); },
    (C, i, R, k, p, u, v) => { p.x = ox + R[k] * C[i]; p.y = oy + R[k + 1]; p.z = oz + R[k] * C[i + 1]; if (bend) bend(p, u, v); return p; });
}
/** a sleeve along a path: c(v) -> [x, y, z], r(v) */
export function tube(c, r, aspect = 1) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), T = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1);
  return parted((u, C, i) => { const w = (u - .5) * 6.28318531; C[i] = Math.sin(w); C[i + 1] = Math.cos(w); },
    (v, R, i) => { const q = c(v), e = .004; a.set(...c(Math.min(1, v + e))); b.set(...c(Math.max(0, v - e))); T.subVectors(a, b).normalize(); X.crossVectors(T, up).normalize(); Y.crossVectors(X, T); R[i] = q[0]; R[i + 1] = q[1]; R[i + 2] = q[2]; R[i + 3] = X.x; R[i + 4] = X.y; R[i + 5] = X.z; R[i + 6] = Y.x; R[i + 7] = Y.y; R[i + 8] = Y.z; R[i + 9] = r(v); },
    (C, i, R, k, p) => { const s = C[i] * R[k + 9], t = C[i + 1] * R[k + 9] * aspect; p.x = R[k] + R[k + 3] * s + R[k + 6] * t; p.y = R[k + 1] + R[k + 4] * s + R[k + 7] * t; p.z = R[k + 2] + R[k + 5] * s + R[k + 8] * t; return p; });
}
export const bez = (a, b, c, d) => v => { const w = 1 - v, A = w * w * w, B = 3 * w * w * v, C = 3 * w * v * v, D = v * v * v; return [0, 1, 2].map(i => a[i] * A + b[i] * B + c[i] * C + d[i] * D); };
/** flat piece: origin, edge vectors, small sag */
export const plane = (o, x, y, f) => (u, v, p) => { p.set(o[0] + x[0] * u + y[0] * v, o[1] + x[1] * u + y[1] * v, o[2] + x[2] * u + y[2] * v); if (f) f(p, u, v); return p; };
