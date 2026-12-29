import * as THREE from 'three';
import { clamp, mix, smoother } from './stage.js';
export const lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
export const V = (x, y, s) => new THREE.Vector3(x, y, -s);
/** a smooth curve through keys [t, a, b, c ...] ; at rest at both ends when o.rest */
export function track(keys, t, rest = true) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, out = [];
  for (let k = 1; k < a.length; k++) { const p = keys[i - 1], q = keys[i + 2], d = (b[k] - a[k]) / h; const m = (l, d1, h1, d2, h2) => !l ? (rest ? 0 : d) : d1 * d2 <= 0 && k === 7 ? 0 : (d1 * h2 + d2 * h1) / (h1 + h2);
    const m0 = m(p, p ? (a[k] - p[k]) / (a[0] - p[0]) : 0, p ? a[0] - p[0] : 1, d, h), m1 = m(q, d, h, q ? (q[k] - b[k]) / (q[0] - b[0]) : 0, q ? q[0] - b[0] : 1); const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b[k] + (u3 - u2) * h * m1); }
  return out;
}
export const lerpA = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
/** looks are plain objects of numbers and arrays */
export const lerpO = (a, b, u) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? lerpA(a[k], b[k], u) : mix(a[k], b[k], u); return o; };
export const dir = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; };
export const slerpDir = (a, b, u) => { const v = lerpA(a, b, u), l = Math.hypot(...v) || 1; return v.map(x => x / l); };
/** which corners of a list of points (x, y, z, ...) lie in the same place, on a grid of 1/k: a number for every corner, equal for equal places, counted from 0 */
export function weld(P, k) {
  const n = P.length / 3, id = new Int32Array(n), at = new Int32Array(P.length); let size = 16, m = 0; while (size < n * 2) size *= 2; const slot = new Int32Array(size).fill(-1);
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    const x = Math.round(P[o] * k) | 0, y = Math.round(P[o + 1] * k) | 0, z = Math.round(P[o + 2] * k) | 0; let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791); h = (h ^ h >>> 15) & size - 1;
    for (;;) { const q = slot[h]; if (q < 0) { slot[h] = m; at[m * 3] = x; at[m * 3 + 1] = y; at[m * 3 + 2] = z; id[i] = m++; break; } if (at[q * 3] === x && at[q * 3 + 1] === y && at[q * 3 + 2] === z) { id[i] = q; break; } h = h + 1 & size - 1; }
  }
  id.count = m; return id;
}
