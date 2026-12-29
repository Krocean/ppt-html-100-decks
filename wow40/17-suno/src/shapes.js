/* shapes.js : where the five bands run. Everything is worked out once, before the show. */
import * as THREE from 'three';
import { N, R } from './core.js';
const D = Math.PI / 180, V = (...a) => new THREE.Vector3(...a);

/** a track from orders: { l: length, p: pitch, y: yaw, r: roll (degrees over the piece), d: sideways drift } */
export function track(list, start, step = .02) {
  const P = start.clone(), T = V(1, 0, 0), U = V(0, 1, 0), up = V(0, 1, 0), pts = []; let roll = 0, s = 0, side = V();
  for (const o of list) { const n = Math.round(o.l / step); for (let k = 0; k < n; k++) {
    const x = (k + .5) / n, b = (1 - Math.cos(2 * Math.PI * x)) / n;
    side.crossVectors(U, T).normalize(); if (o.p) { const q = new THREE.Quaternion().setFromAxisAngle(side, -o.p * D * (o.flat ? 1 / n : b)); T.applyQuaternion(q); U.applyQuaternion(q); }
    if (o.y) { const q = new THREE.Quaternion().setFromAxisAngle(up, o.y * D * b); T.applyQuaternion(q); U.applyQuaternion(q); }
    if (o.r) roll += o.r * D * b; T.normalize(); side.crossVectors(U, T).normalize(); U.crossVectors(T, side);
    P.addScaledVector(T, step); if (o.d) P.addScaledVector(side, o.d * b); s += step;
    if (pts.length === 0 || k % 5 === 0) pts.push({ s, p: P.clone(), t: T.clone(), u: U.clone().applyAxisAngle(T, roll) });
  } }
  return { L: s, at(q, o = {}) { q = Math.max(pts[0].s, Math.min(pts[pts.length - 1].s - 1e-3, q)); let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s <= q) lo = m; else hi = m; } const a = pts[lo], b = pts[hi], w = (q - a.s) / (b.s - a.s); o.p = (o.p || V()).lerpVectors(a.p, b.p, w); o.t = (o.t || V()).lerpVectors(a.t, b.t, w).normalize(); o.u = (o.u || V()).lerpVectors(a.u, b.u, w).normalize(); o.b = (o.b || V()).crossVectors(o.u, o.t); return o; } };
}
export const STR = 36, GAP = 1.5;                       // the straight part: this is where the five strings are plucked
export const RIDE = track([{ l: STR }, { l: 11, p: -74 }, { l: 7 }, { l: 15, p: 82, y: 18 }, { l: 24, r: -360, y: 52 }, { l: 38, p: 360, d: 12 }, { l: 13, p: 46, y: 20 }, { l: 6 }, { l: 16, p: -54 }], V(0, 0, 0));
export const HOP = (() => { const e = RIDE.at(RIDE.L - 6).p; return V(0, 9, 52).sub(e); })();   // moves the ride so that it ends in front of the ocean
const sm = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mixw = (a, b, w) => a + (b - a) * w;
const ride = laid => {                                   // laid = false: five strings facing the audience; true: a tube of bands around the rail
  const a = new Float32Array(N * R * 8), f = {}, S = V(), Q = V(), c = V(), nn = V();
  for (let i = 0; i < R; i++) for (let j = 0; j < N; j++) {
    const s = j / (N - 1) * RIDE.L; RIDE.at(s, f); const e = laid ? sm(s, 2, 13) : sm(s, STR - 6, STR + 12), k = (i * N + j) * 8, lay = laid ? sm(s, 2, 12) : sm(s, STR * .42, STR - 5), off = (2 - i) * GAP;
    const ang = (1 - lay) * Math.PI / 2; nn.copy(f.u).applyAxisAngle(f.t, ang); S.crossVectors(nn, f.t); c.copy(f.p);
    if (i !== 2) { const ph = ([160, 18, 0, -34, 214][i] + 13 * Math.sin(s * .075 + i * 1.9) + (i % 4 ? 0 : 34 * (1 - sm(s, 44, 64))) + [34, -18, 0, 0, 0][i] * sm(s, 102, 114) * (1 - sm(s, 134, 146))) * D, rad = 4.3 + .8 * Math.sin(s * .10 + i * 2.1); Q.copy(f.b).multiplyScalar(Math.cos(ph) * rad).addScaledVector(f.u, Math.sin(ph) * rad);
      c.addScaledVector(V(0, 1, 0), off * (1 - e)).addScaledVector(Q, e); const S2 = V().copy(f.b).multiplyScalar(-Math.sin(ph)).addScaledVector(f.u, Math.cos(ph)); S.lerp(S2, e).normalize(); }
    a.set([c.x + HOP.x, c.y + HOP.y, c.z + HOP.z, i === 2 ? 1.25 : i === 0 ? mixw(.72, .22, e) : mixw(.72, 1.05, e) + .2 * Math.sin(s * .13 + i), S.x, S.y, S.z, .13], k);
  }
  return a;
};
export const rideA = ride(false), rideB = ride(true);

/** the picture of the first page: from the horizon, through a loop, round the corner and across the whole screen */
export const HW = [.22, .68, 1.8, 1.0, .36], OFF = [3.58, 2.58, 0, -2.90, -4.36];
export const seaShape = (() => {
  const d = V(-.86, 0, .51).normalize(), up = V(0, 1, 0), lat = V().crossVectors(up, d), pts = [], add = (p, n, sc, dens) => pts.push({ p, n: n.normalize(), sc, dens });
  add(V(120, 1, -260), V(0, 1, 0), 1.6, .5); add(V(104, 1, -190), V(0, 1, 0), 1.4, .5); add(V(84, 1.5, -130), V(0, 1, 0), 1.1, .6); add(V(56, 2, -84), V(0, 1, 0), .85, .8);
  const B = V(25, 2, -52), r = 9.6; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * 2; add(B.clone().addScaledVector(d, r * Math.sin(a) * .92).addScaledVector(up, r * (1 - Math.cos(a))).addScaledVector(lat, (k / 10 - .5) * -12), V().addScaledVector(d, -Math.sin(a)).addScaledVector(up, Math.cos(a)), .72, 1.5); }
  add(V(-5, 2.4, -37), V(0, 1, .1), .75, 1); add(V(-20, 4, -27), V(-.2, .8, .1), .85, 1); add(V(-29, 4.4, -17), V(-.9, .3, -.3), .95, 1); add(V(-29, 4, -8), V(-.75, .1, .55), 1, 1.2);
const y0 = 3.85; add(V(-19, y0 + .1, -2.6), V(.02, .2, .97), 1, 2); add(V(-10, y0, -2.3), V(.02, .27, .95), 1, 4); add(V(-4, y0, -2.5), V(0, .29, .95), 1, 4.5); add(V(2, y0 + .1, -1.9), V(-.03, .29, .95), 1, 4.5); add(V(8, y0 + .4, -.8), V(-.06, .28, .95), 1, 4.5); add(V(14, y0 + .9, .3), V(-.08, .28, .95), 1, 3); add(V(20, y0 + 1.6, 1.2), V(-.08, .28, .95), 1, 1.5); add(V(30, y0 + 2.4, 1.5), V(-.05, .28, .95), 1, .8); add(V(60, y0 + 2.4, -8), V(.3, .4, .9), 1, .5); add(V(120, y0 + 2, -40), V(.4, .5, .8), 1, .5);
  const n = pts.length, cv = new THREE.CatmullRomCurve3(pts.map(q => q.p), false, 'centripetal'), nv = new THREE.CatmullRomCurve3(pts.map(q => q.n), false, 'catmullrom', .5);
  const M = 1600, cum = [0]; const lerpAt = (x, k) => { const i = Math.min(n - 2, Math.floor(x)), w = x - i; return pts[i][k] + (pts[i + 1][k] - pts[i][k]) * w; };
  for (let k = 1; k <= M; k++) cum.push(cum[k - 1] + lerpAt((k - .5) / M * (n - 1), 'dens'));
  const a = new Float32Array(N * R * 8), us = new Float32Array(N); let q = 0;
  for (let j = 0; j < N; j++) { const g = j / (N - 1) * cum[M]; while (q < M - 1 && cum[q + 1] < g) q++; us[j] = (q + (g - cum[q]) / (cum[q + 1] - cum[q])) / M; }
  for (let j = 0; j < N; j++) { const t = us[j], p = cv.getPoint(t), T = cv.getTangent(t), nn = nv.getPoint(t).normalize(), S = V().crossVectors(nn, T).normalize(), sc = lerpAt(t * (n - 1), 'sc');
    for (let i = 0; i < R; i++) { const o = OFF[i] * sc; a.set([p.x + S.x * o, p.y + S.y * o, p.z + S.z * o, HW[i] * sc, S.x, S.y, S.z, .12], (i * N + j) * 8); } }
  a.uAt = x => { for (let j = N - 1; j > 0; j--) if (a[(2 * N + j) * 8] < x) return j / (N - 1); return 0; };
  return a;
})();
