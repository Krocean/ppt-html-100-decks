/* 1. The sweet is torn in two. Seventeen threads hold; the seventeenth one writes the number. */
import * as THREE from 'three';
import { Tubes, thread } from './tubes.js';
import { edible, Many, SHADE } from './mats.js';
import { crumbGeo } from './cookie.js';
import { seeded, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, backOut } from './stage.js';
export const SC = 1.92, FLOOR = -1.74, DMAX = 3.98, QW = .92, UP1 = .30;       // size of the sweet, the table, how far apart the halves end, where the writing begins, how high the halves are held
/* 17일 as one line of pulled marshmallow. Every stroke: corners are turned round, the dough gathers at ends and corners and is thin in between, both ends are round. */
const T = .108, U = .083, HT = 2.46, X0 = -1.0 * HT, Y0 = -1.26;
const HAIR = .0034, LN = [], LU = [], HOP = new Set(); let along = 0;
const lay = (x, y, z, r) => { const n = LN.length; if (n) { const q = LN[n - 1]; along += Math.hypot(x - q[0], y - q[1], z - q[2]); } LN.push([x, y, z, r]); LU.push(along); };
function stroke(P, t, o = {}) {
  const d = [], knots = [0]; let L = 0; const go = (x, y) => { if (d.length) { const q = d[d.length - 1], l = Math.hypot(x - q[0], y - q[1]); if (l < 1e-5) return; L += l; } d.push([x, y, L]); };
  if (o.ring) { const [cx, cy, rx, ry] = o.ring, turn = 6.28319 + 1.0 * t / rx; for (let i = 0; i <= 90; i++) { const a = .35 + i / 90 * turn; go(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } }
  else { go(...P[0]); for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); u[0] /= lu; u[1] /= lu; v[0] /= lv; v[1] /= lv; const half = Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) / 2, R = Math.min((b[2] || 1.2) * t, Math.min(lu, lv) * (P.length > 4 ? .5 : .85) * Math.tan(half)), k = R / Math.tan(half), m = [u[0] + v[0], u[1] + v[1]], lm = Math.hypot(...m), C = [b[0] + m[0] / lm * R / Math.sin(half), b[1] + m[1] / lm * R / Math.sin(half)], a0 = Math.atan2(b[1] + u[1] * k - C[1], b[0] + u[0] * k - C[0]); let a1 = Math.atan2(b[1] + v[1] * k - C[1], b[0] + v[0] * k - C[0]) - a0; while (a1 > 3.14159) a1 -= 6.28319; while (a1 < -3.14159) a1 += 6.28319; const l0 = L; for (let j = 0; j <= 14; j++) go(C[0] + Math.cos(a0 + a1 * j / 14) * R, C[1] + Math.sin(a0 + a1 * j / 14) * R); knots.push((l0 + (R > 0 ? 0 : 0) + L) / 2); } go(...P[P.length - 1]); }
  knots.push(L); const at = s => { let i = 1; while (i < d.length - 1 && d[i][2] < s) i++; const a = d[i - 1], b = d[i], f = clamp((s - a[2]) / (b[2] - a[2])); return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; };
  const S = []; for (let i = 0; i <= 7; i++) S.push(t * (1 - Math.cos(i / 7 * 1.5708))); let s = t; while (s < L - t) { const near = Math.min(...knots.map(k => Math.abs(k - s))); s += o.ring ? .024 : near < .14 ? .017 : .036; if (s < L - t * 1.1) S.push(s); } for (let i = 7; i >= 0; i--) S.push(L - t * (1 - Math.cos(i / 7 * 1.5708)));
  S.forEach(s => { let k = 0; while (k < knots.length - 2 && knots[k + 1] < s) k++; const a = knots[k], b = knots[k + 1], w = clamp((s - a) / (b - a)), e = Math.min(s, L - s), c = o.ring ? 1 - .07 * Math.pow(1 - clamp(e / t), 2) : e < t ? Math.sqrt(Math.max(0, 1 - Math.pow(1 - e / t, 2))) : 1, dn = Math.min(Math.abs(s - a), Math.abs(b - s)), [x, y] = at(s), q = at(Math.min(L, s + .01)), flat = Math.abs(q[0] - x) > Math.abs(q[1] - y) * 3 ? 1 : 0;
    let r = o.ring ? t * (.88 + .12 * Math.cos(clamp(s / (L - t)) * 6.28319 * 2 + .9)) : t * (.68 + .33 * Math.exp(-Math.pow(dn / (o.w || .17), 2)) + .05 * Math.sin(s * 9 + x * 3)); if (o.foot && s > L - .3) r *= 1 + .05 * Math.exp(-Math.pow((L - s - t) / .10, 2)); lay(x, y - (flat && !o.ring ? .10 * t * 4 * w * (1 - w) : 0), 0, Math.max(HAIR, r * c)); });
}
const hop = pts => { const n = LN.length, a = LN[n - 1], p = thread([[a[0], a[1], -.01, HAIR], ...pts.map(q => [q[0], q[1], q[2], HAIR])], 14); for (let i = 1; i < 14; i++) if (HOP.add(LN.length)) lay(p[i * 4], p[i * 4 + 1], p[i * 4 + 2], HAIR); };
const HEAD = 26; for (let i = 0; i < HEAD; i++) lay(-.5 + .45 * i / HEAD, .72, 0, .01);
const PART = [HEAD]; const next = () => PART.push(LN.length);
stroke([[-.045, .735], [.235, 1.02, .95], [.250, .0]], T, { foot: 1, w: .20 }); next();
hop([[.27, .5, -.09], [.30, .95, -.08], [.44, .93, -.07], [.55, .965, -.01]]);
stroke([[.55, .965], [1.125, .975, 1.05], [.80, 0]], T, { foot: 1, w: .20 }); next();
hop([[.95, .45, -.09], [1.14, .95, -.08], [1.34, 1.06, -.07], [1.60, 1.06, -.06], [1.545 + .212 * Math.cos(.35), .820 + .198 * Math.sin(.35), 0]]);
stroke(null, U, { ring: [1.545, .820, .212, .198] }); next();
hop([[1.62, 1.03, -.08], [1.80, 1.08, -.07], [1.985, 1.14, -.01]]);
stroke([[1.985, 1.14], [1.99, .85], [1.985, .565]], U, { w: .15 }); next();
hop([[1.90, .55, -.07], [1.60, .52, -.07], [1.335, .45, -.01]]);
stroke([[1.335, .450], [1.975, .450, 1.2], [1.975, .225, 1.2], [1.355, .225, 1.2], [1.355, .0, 1.2], [2.0, .0]], U, { w: .12 }); next();
hop([[2.07, -.02, 0], [2.15, .06, .02], [2.21, .16, .05], [2.28, .12, .08], [2.28, .02, .09]]);
const NT = LN.length, NL = 30;
const spring = (u, f = 2.6, d = 5) => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.cos(u * f * 6.2832) * Math.exp(-d * u) * (1 - u);
export function makeOne(ck) {
  const rnd = seeded(17), white = edible({ kind: 'dough', uniforms: { uPale: ck.uPale }, color: '#fff7ec', rough: .5, sss: .26, sssTint: '#ffe6cc' });
  const cream = edible({ kind: 'cream', color: '#929b4c', rough: .32, sss: .22, sssTint: '#f6f6c4' });
  const goo = new Tubes(30000, 170000, white, SHADE.swing), pist = new Tubes(5200, 30000, cream, SHADE.swing); const root = new THREE.Group(); root.add(goo.mesh, pist.mesh);
  // where the threads hold on: round the marshmallow skin, one above the other so that they can be counted. y, z of a half (x is the tear)
  const st = []; for (let i = 0; i < 17; i++) { const last = i === 16, rank = last ? 0 : 1 + (i * 7 + 4) % 16, y = .80 - rank * .1035, front = rank > 5 && rank < 12 && rank % 2, z = (front ? 1 : -1) * Math.sqrt(Math.max(.01, .885 * .885 - y * y)), dy = (rnd() - .5) * .03; st.push({ y, z, y2: y + dy, z2: z, q: last ? QW : .628 + (i / 16) * .272, sb: last ? .95 : .32 + rnd() * .36, r: last ? .105 : .062 + rnd() * .030, sag: .92 + rnd() * .16, l1: .22 + rnd() * .42, l2: .22 + rnd() * .42, ph: rnd() * 6.28, last }); }
  const web = []; for (let i = 0; i < 40; i++) { const a = rnd() * 6.283, ro = .80 + rnd() * .12; web.push({ y: ro * Math.sin(a), z: ro * Math.cos(a), y2: ro * Math.sin(a + (rnd() - .5) * .9), z2: ro * Math.cos(a + (rnd() - .5) * .9), q: .16 + .39 * (i + rnd()) / 40, sb: .3 + rnd() * .4, r: .012 + rnd() * .012, sag: .6 + rnd() * 1.8, l1: .10 + rnd() * .34, l2: .10 + rnd() * .34, ph: rnd() * 6.28, web: 1 }); }
  const text = new Float32Array(NT * 4), lu = new Float32Array(NT); for (let i = 0; i < NT; i++) { text[i * 4] = X0 + LN[i][0] * HT; text[i * 4 + 1] = Y0 + LN[i][1] * HT; text[i * 4 + 2] = .55 + LN[i][2] * HT; text[i * 4 + 3] = LN[i][3] * HT; lu[i] = LU[i] * HT * 1.7; }
  const tx = v => X0 + v * HT, ty = v => Y0 + v * HT;
  const drips = [[.250, -.0, .34, .9], [.806, -.0, .50, 1], [1.60, -.02, .26, .7], [1.93, -.02, .38, .8]].map((d, i) => ({ x: tx(d[0]), y: ty(d[1]) + .16, l: d[2], k: d[3], ph: i * 1.9 }));
  // webs of one to three pixels between the strokes, five to seven in every gap; both ends sit inside the dough
  const stro = PART.slice(1).map((end, p) => [p ? PART[p] + 14 : HEAD + 4, end - 4]), spot = (p, y, side) => { let best = 0, bd = 1e9; for (let i = stro[p][0]; i < stro[p][1]; i++) { const d = Math.abs(text[i * 4 + 1] - ty(y)) - side * text[i * 4] * .06; if (d < bd) { bd = d; best = i; } } return best * 4; };
  const hairs = [], join = (i, j, s, r) => hairs.push({ a: [text[i], text[i + 1]], b: [text[j], text[j + 1]], s: s * HT, r, z: .52 + rnd() * .08, ph: rnd() * 6 });
  const gap = (p, y0, y1, q, z0, z1, n, s) => { for (let i = 0; i < n; i++) { const w = (i + .2 + rnd() * .6) / n, v = clamp(w + (rnd() - .5) * .34); join(spot(p, mix(y0, y1, w), 1), spot(q, mix(z0, z1, v), -1), s + rnd() * .07, .0042 + Math.pow(rnd(), 2) * .0085); } };
  gap(0, .96, .05, 1, .95, .03, 8, .04); gap(1, .92, .12, 2, 1.0, .66, 4, .02); gap(1, .60, .08, 4, .45, .02, 5, .04); gap(2, 1.0, .64, 3, 1.08, .62, 5, .01);
  const drop = (y0, y1, n, a, b) => { for (let i = 0; i < n; i++) { const x = mix(a, b, (i + rnd()) / n), x2 = x + (rnd() - .5) * .12; hairs.push({ a: [tx(x), ty(y0)], b: [tx(x2), ty(y1)], s: 0, r: .0042 + rnd() * .006, z: .54, ph: rnd() * 6 }); } }; drop(.64, .45, 6, 1.42, 1.72); drop(.42, .24, 6, 1.42, 1.90); drop(.20, .02, 6, 1.44, 1.90);
  // strands that have come loose along a stroke
  const loose = []; PART.slice(1).forEach((end, p) => { const from = p ? PART[p] + 13 : HEAD; for (let i = 0; i < 0; i++) { const len = 16 + Math.floor(rnd() * 26), i0 = Math.min(end - len - 5, from + 5 + Math.floor(rnd() * Math.max(1, end - from - len - 10))); if (i0 < from + 4) continue; loose.push({ i0, len, a: (i % 2 ? 1 : -1) * (1.25 + rnd() * .25), out: .05 + rnd() * .10, r: .005 + rnd() * .010, ph: rnd() * 6 }); } });
  const ties = []; const tie = (h, n, y0, y1, p, t0, t1, s) => { for (let i = 0; i < n; i++) { const w = (i + .5) / n, y = mix(y0, y1, w), j = spot(p, mix(t0, t1, w), h ? 1 : -1); ties.push({ h, y, z: -Math.sqrt(Math.max(.01, .87 * .87 - y * y)) * (i % 3 === 1 ? -1 : 1), b: [text[j], text[j + 1]], s: s + rnd() * .22, r: .0050 + Math.pow(rnd(), 1.6) * .012, ph: rnd() * 6 }); } };
  tie(0, 8, .66, -.80, 0, .78, .04, .10); tie(1, 5, .84, .10, 3, 1.10, .60, .06); tie(1, 5, .0, -.80, 4, .42, .02, .08);
  // pistachio cream that runs over the lower lip; one run falls all the way to the table
  const ooze = [[0, -1.46, .62, .048], [0, -1.32, .30, .042], [0, -1.92, .40, .040], [1, -1.70, 9, .050], [1, -1.56, .34, .042], [1, -2.04, .46, .038]].map(([h, a, l, r]) => ({ h, a, l, r, ph: rnd() * 6.28 }));
  const A = new THREE.Vector3(), B = new THREE.Vector3(), buf = new Float32Array(Math.max(NT, 60) * 4), at = (v, H, x, y, z) => v.set(x, y, z).applyMatrix4(H.matrixWorld);

  // crumbs that fly out of the tear and come to rest on the table, and the fine ones that keep falling
  const geo = crumbGeo(5, 1), cm = edible({ kind: 'crumb', rough: .86, sss: .08 }), N = 330, crumbs = new Many(geo, cm, N), snow = new Many(geo, cm, 150), NG = 84, gold = new Many(ck.curls[0], ck.gold2 = edible({ kind: 'grain', rough: .42, sss: .2, sssTint: '#ffd27a' }), NG);
  crumbs.castShadow = crumbs.receiveShadow = gold.castShadow = gold.receiveShadow = true; [crumbs, snow, gold].forEach(m => { m.frustumCulled = false; root.add(m); });
  const C = new THREE.Color(), tones = ['#3c1e13', '#54291a', '#2a130b', '#6b3b22', '#7d8b3a', '#98a24e', '#b98544', '#efe0cc'];
  const fly = (n, s0, s1) => Array.from({ length: n }, (_, i) => { const side = rnd() < .5 ? -1 : 1, near = rnd() < .62, x = near ? side * (2.2 + Math.pow(rnd(), .8) * 3.2) : (rnd() - .5) * 8, z = near ? -.6 + rnd() * 1.5 : -3.2 + rnd() * 3.9, s = s0 + Math.pow(rnd(), 3.2) * s1; return { x, z, s, a: rnd() * 6.28, b: rnd() * 6.28, c: rnd() * 6.28, w: 3 + rnd() * 9, T: 1.3 + rnd() * 2.2, y0: (rnd() - .5) * 2.6, z0: rnd() * 1.6, up: 1.2 + rnd() * 3.4, t0: rnd() * .5 }; });
  const fc = fly(N, .012, .085), fg = fly(NG, 1.3, 1.6); fc.forEach((f, i) => crumbs.setColorAt(i, C.set(tones[Math.floor(Math.pow(rnd(), 1.5) * 8)]))); fg.forEach((f, i) => gold.setColorAt(i, C.set(ck.golds[i % 5])));
  const fs = Array.from({ length: 90 }, (_, i) => {  return { x: (rnd() - .5) * 12, z: rnd() < .8 ? -1.2 - rnd() * 4 : 3 + rnd() * 2.4, s: .010 + Math.pow(rnd(), 3) * .034, v: .16 + rnd() * .3, p: rnd(), a: rnd() * 6.28 }; });
  for (let i = 0; i < 150; i++) snow.setColorAt(i, C.set(tones[Math.floor(Math.pow(rnd(), 1.3) * 8)]));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S3 = new THREE.Vector3();
  const put = (m, i, x, y, z, a, b, c, s) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(a, b, c)), S3.setScalar(s)); m.setMatrixAt(i, M); };
  let laid = -9;
  function bits(ft, k, time, amt) {                                               // ft: flight time since the tear (>= 9 = lying still), k size 0..1
    crumbs.visible = gold.visible = k > .001; snow.visible = amt * k > .001;
    if (k > .001 && laid !== ft * 1e3 + k) { laid = ft * 1e3 + k; const one = (m, f, i, y1, sc) => { const u = clamp((ft - f.t0 * .4) / f.T), g = 2 * (f.up), y = f.y0 + f.up * u * 2.2 - (f.up * 2.2 + f.y0 - y1) * u * u, spin = f.w * u * (2 - u) * .8; put(m, i, f.x * (u * .86 + .14 * Math.sin(u * 1.5708)), u >= 1 ? y1 : Math.max(y1, y), mix(f.z0, f.z, u), f.a + spin, f.b + spin * .7, f.c, (ft <= 0 ? 0 : f.s) * k * sc); };
      fc.forEach((f, i) => one(crumbs, f, i, FLOOR + f.s * .5, 1)); fg.forEach((f, i) => one(gold, f, i, FLOOR + .03, 1)); crumbs.instanceMatrix.needsUpdate = gold.instanceMatrix.needsUpdate = true; }
    if (snow.visible) { snow.count = 90; fs.forEach((f, i) => { const u = (time * f.v * .16 + f.p) % 1, y = 3.4 - u * 5.2, clear = f.z > 0 ? clamp((1.35 - y) / .4) * clamp((y + .5) / .4) : clamp((2.7 - y) / .4); put(snow, i, f.x + Math.sin(time * .4 + f.a) * .12, y, f.z, f.a + time * .7, f.a * 2 + time * .5, 0, f.s * k * amt * clear * Math.min(1, u * 9, (1 - u) * 9)); }); snow.instanceMatrix.needsUpdate = true; }
  }
  /** a thread between a and b, broken or not */
  function strand(o, D, q, k, wob) {
    if (k <= 0) return; const sc = ck.root.scale.x, x = .01; at(A, ck.L, x, o.y, o.z); at(B, ck.R, -x, o.y2, o.z2);
    const L = A.distanceTo(B), c = (q - o.q) / (o.web ? .06 : .055), dx = (B.x - A.x) / L, dy = (B.y - A.y) / L, dz = (B.z - A.z) / L, r0 = o.r * sc * .5 * k;
    if (c < 0) {
      const G0 = D * sc / SC, mid = r0 * Math.sqrt(.8 / (.8 + L)) * (o.web ? .8 : 1.2), sag = o.sag * (.034 * G0 * (1 + .10 * G0) + .02) + wob * .30 * (o.web ? 1.5 : 1) * Math.sin(o.ph * .2 + 1), tight = smooth(1 + c * 1.1), yg = .26 + .74 * smooth(clamp(q / .34)), fl = .30 + .70 * smooth(clamp(q / .40)), n = o.web ? 16 : NL;
      for (let i = 0; i < n; i++) { const w = i / (n - 1), cw = Math.cos(w * 3.14159), s = .5 - .5 * cw * (.35 + .65 * Math.abs(cw)), d0 = s * L, d1 = L - d0, h = 4 * s * (1 - s), nk = tight > 0 ? Math.exp(-Math.pow((s - o.sb) / .10, 2)) * tight : 0, d = Math.min(d0, d1);
        buf[i * 4] = A.x + (B.x - A.x) * s; buf[i * 4 + 1] = A.y + (B.y - A.y) * s - sag * h; buf[i * 4 + 2] = A.z + (B.z - A.z) * s; buf[i * 4 + 3] = mid * (1 - .30 * h) * (1 - .82 * nk) * yg + r0 * yg * fl * (.75 * Math.exp(-d / .07) + .55 * Math.exp(-d / .34)); }
      goo.add(buf, n, o.web ? 5 : 10, o.web ? 1 : 6, 0, .0022 * L * o.sag, o.ph, 1);
    } else for (let e = 0; e < 2; e++) {
      if (o.last && e === 0) continue;
      const n = o.web ? 9 : 18, X = e ? B : A, sg = e ? -1 : 1, full = (e ? 1 - o.sb : o.sb) * L, end = (e ? o.l2 : o.l1) * Math.min(1, L), len = Math.max(end * .55, mix(full, end, spring(c * .5, 1.5, 4.2))), fall = smooth(clamp(c * .55)), hang = fall * .58, curl = (1 - fall) * Math.sin(clamp(c) * 9 + o.ph) * .16 * len;
      for (let i = 0; i < n; i++) { const s = i / (n - 1), d = s * len, tip = s > .8 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - .8) / .2, 2))) : 1; const f = 1 - hang * s;
        buf[i * 4] = X.x + sg * dx * d * f; buf[i * 4 + 1] = X.y + sg * dy * d * f - hang * d * s * 1.25 + curl * Math.sin(s * 5) * s; buf[i * 4 + 2] = X.z + sg * dz * d * f + hang * .10 * s;
        buf[i * 4 + 3] = (r0 * (.16 + .26 * smooth(s * 1.6 - .6)) + r0 * (.8 * Math.exp(-d / .07) + .45 * Math.exp(-d / .22))) * tip + 1e-4; }
      goo.add(buf, n, o.web ? 5 : 9, o.web ? 1 : 2, .012, 0, o.ph, 2);
    }
  }
  /** m: how far the last thread has written; melt: the writing runs down into the plate (1 -> 2) */
  function writing(m, melt, k) {
    if (m <= 0 || k <= 0) return; const o = st[16]; at(A, ck.L, .06, o.y, o.z); at(B, ck.R, -.06, o.y2, o.z2); const n = NT, H = HEAD, hx = text[H * 4], hy = text[H * 4 + 1], hz = text[H * 4 + 2], tail = PART[PART.length - 1], gh = 1 - smooth(clamp(m * 4 - 3)), g = smooth(clamp(m * 3 - 2)) * k * (1 - clamp(melt * 7));
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1), j = i * 4, e = clamp(m * 1.75 - s * .75), w = e >= 1 ? 1 : spring(e, 1.15, 5.2), wild = (1 - e) * e * 4;
      const lx = A.x + (B.x - A.x) * s * .95, ly = A.y + (B.y - A.y) * s * .95 - .34 * 4 * s * (1 - s), lz = A.z + (B.z - A.z) * s; let X, Y, Z, r1;
      if (i < H) { const v = i / H, d = v * Math.hypot(hx - A.x, hy - A.y); X = mix(A.x, hx, v); Y = mix(A.y, hy, v) - .22 * 4 * v * (1 - v) * (1 - .4 * v); Z = mix(A.z, hz, v); r1 = .012 + .050 * Math.exp(-d / .07) + .032 * Math.exp(-d / .3) + .012 * Math.pow(v, 6); } else { X = text[j]; Y = text[j + 1]; Z = text[j + 2]; r1 = text[j + 3]; }
      let x = lx + (X - lx) * w, y = ly + (Y - ly) * w, z = lz + (Z - lz) * w, r = mix(.040, r1, smooth(e * 1.2 - .2)); if (wild > 0) { x += Math.sin(s * 23 + e * 7) * .30 * wild; y += Math.cos(s * 19 - e * 9) * .42 * wild; z += Math.sin(s * 31 + e * 5) * .5 * wild; }
      if (melt > 0) { const h0 = Y - FLOOR, d = clamp(melt * 1.75 - (.12 + .5 * (.5 + .5 * Math.sin(X * 2.1 + 1)) * .5 + h0 * .06)), g = d * d * (3 - 2 * d); y = mix(y, FLOOR + .03, g) - Math.sin(g * 3.14) * .12; x = X * (1 - g * .35); z = mix(z, 0, g); r *= mix(1, .35 + (r > .1 ? 1.5 : 0), g) * (1 - smooth(clamp(melt * 1.9 - .95))); }
      buf[j] = x; buf[j + 1] = y; buf[j + 2] = z; buf[j + 3] = HOP.has(i) && i < tail ? r * k * gh : Math.max(1e-4, r * k);
    }
    goo.add(buf, n, 16, lu, 0, .014, 0); if (g <= 0) return;
    
    const hair = (x0, y0, z0, x1, y1, z1, sag, r, ph, fat) => { const N3 = 13; for (let i = 0; i < N3; i++) { const s = i / (N3 - 1), e = Math.min(s, 1 - s); buf[i * 4] = mix(x0, x1, s); buf[i * 4 + 1] = mix(y0, y1, s) - sag * 4 * s * (1 - s); buf[i * 4 + 2] = mix(z0, z1, s); buf[i * 4 + 3] = (r + fat * Math.exp(-e * 22)) * g; } goo.add(buf, N3, 5, 1, 0, .014 + sag * .05, ph, 1); };
    for (const h of hairs) hair(h.a[0], h.a[1], h.z, h.b[0], h.b[1], h.z, h.s, h.r, h.ph, .030); for (const t of ties) { at(A, t.h ? ck.R : ck.L, t.h ? -.05 : .05, t.y, t.z); hair(A.x, A.y, A.z, t.b[0], t.b[1], .56, t.s, t.r, t.ph, .034); }
    for (const o of loose) { const N4 = 12; for (let i = 0; i < N4; i++) { const s = i / (N4 - 1), j = Math.round(o.i0 + s * o.len) * 4, j2 = Math.min(NT - 1, j / 4 + 1) * 4, j0 = j2 - 8, dx = text[j2] - text[j0], dy = text[j2 + 1] - text[j0 + 1], l = Math.hypot(dx, dy) || 1, R = text[j + 3] * .97 + o.out * Math.sin(s * 3.14159), sn = Math.sin(o.a) * R; buf[i * 4] = text[j] + dy / l * sn; buf[i * 4 + 1] = text[j + 1] - dx / l * sn; buf[i * 4 + 2] = text[j + 2] + Math.cos(o.a) * R; buf[i * 4 + 3] = (o.r + .022 * Math.exp(-Math.min(s, 1 - s) * 14)) * g; } goo.add(buf, N4, 5, 1, 0, .014, 0); }
    for (const d of drips) { const len = d.l * g, N2 = 16; for (let i = 0; i < N2; i++) { const s = i / (N2 - 1); buf[i * 4] = d.x; buf[i * 4 + 1] = d.y + .03 - s * len; buf[i * 4 + 2] = .55; buf[i * 4 + 3] = d.k * (.11 * Math.exp(-s * 5) + .013 + .030 * Math.exp(-Math.pow((s - .84) / .11, 2))) * (s > .84 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - .84) / .16, 2))) : 1) * g + 1e-4; } goo.add(buf, N2, 9, 1, 0, .014, 0); }
  }
  // what stuck to the dough while it was being pulled
  const stuck = (() => { const L = []; for (let i = HEAD + 4; i < NT - 14; i++) if (text[i * 4 + 3] > .10 && rnd() < .13) { const r = text[i * 4 + 3], j = Math.min(NT - 1, i + 1), dx = text[j * 4] - text[i * 4], dy = text[j * 4 + 1] - text[i * 4 + 1], l = Math.hypot(dx, dy) || 1, a = (rnd() < .5 ? 1 : -1) * (.2 + rnd() * 1.25), sx = Math.sin(a), s = .010 + Math.pow(rnd(), 2.2) * .032; L.push([text[i * 4] + dy / l * sx * r, text[i * 4 + 1] - dx / l * sx * r, .55 + Math.cos(a) * r + s * .1, rnd() * 6, rnd() * 6, s]); } return L; })();
  const bitsOn = new Many(geo, cm, stuck.length); bitsOn.castShadow = bitsOn.receiveShadow = true; bitsOn.frustumCulled = false; root.add(bitsOn); stuck.forEach((_, i) => bitsOn.setColorAt(i, C.set(['#3c1e13', '#54291a', '#6b3820', '#b9cf55', '#93a63a', '#db9d40', '#f0c878'][Math.floor(rnd() * 7)]))); let stuckAt = -1;
  const stick = g => { bitsOn.visible = g > .01; if (g <= .01 || g === stuckAt) return; stuckAt = g; stuck.forEach((b, i) => put(bitsOn, i, b[0], b[1], b[2], b[3], b[4], 0, b[5] * backOut(clamp(g * 1.8 - (i % 9) / 11), 1.6))); bitsOn.instanceMatrix.needsUpdate = true; };
  const RUN = [[-.02, .60], [.0, .70], [.035, .78], [.085, .86], [.118, .945], [.10, 1.02]], puddle = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), edible({ kind: 'puddle', color: '#929b4c', rough: .24, sss: .2, sssTint: '#f2ffb8' })); puddle.castShadow = puddle.receiveShadow = true; root.add(puddle);
  function oozing(g, fall = 0) {                                                        // pistachio cream runs over the lower lip and hangs
    puddle.visible = fall > .87 && g > .5; const e = ck.root.matrix.elements; if (pist.same([g, fall, ck.L.position.x, ck.L.rotation.y, e[12], e[13], e[14], e[0], e[8]].join())) return;
    pist.begin(); if (g > .001) for (const o of ooze) { const H = o.h ? ck.R : ck.L, sg = o.h ? -1 : 1, long = o.l > 5, n = long ? 40 : 24, sc = ck.root.scale.x; at(A, H, sg * RUN[5][0], RUN[5][1] * Math.sin(o.a), RUN[5][1] * Math.cos(o.a)); const drop = long ? (A.y - FLOOR) * fall + .12 * (1 - fall) : o.l * sc * .5, W = 1 + drop, reach = Math.min(1, g * 1.5) + drop * smooth(clamp(g * 2 - 1)); let wx = 0;
      for (let i = 0; i < n; i++) { const s = i / (n - 1), w = s * reach, a = Math.min(w, .9999) * 5, k = Math.floor(a), f = a - k, p = RUN[k], q = RUN[k + 1], x = mix(p[0], q[0], f), ro = mix(p[1], q[1], f), an = o.a + Math.sin(ro * 5 + o.ph) * .05; at(A, H, sg * x, ro * Math.sin(an), ro * Math.cos(an));
        const hang = Math.max(0, w - 1), foot = long ? smooth(clamp((fall - .86) / .14)) : 0, end = mix(s > .86 ? Math.sqrt(Math.max(0, 1 - Math.pow((s - .86) / .14, 2))) : 1, 1, foot); buf[i * 4] = A.x; buf[i * 4 + 1] = A.y - hang; buf[i * 4 + 2] = A.z; if (long && i === n - 1 && foot > 0) { puddle.position.set(A.x, FLOOR + .01, A.z); puddle.scale.set(.30 * foot, .055 * foot, .22 * foot); }
        const past = Math.max(0, w - .52), lip = smooth(clamp(w / .50)), bead = end * (1 + (long ? 0 : .9) * Math.exp(-Math.pow((s - .93) / .05, 2))); buf[i * 4 + 3] = (o.r * .34 * bead + o.r * 2.3 * lip * Math.exp(-past * 3.6)) * smooth(clamp(.15 + w * 2.2)) * end * Math.min(1, g * 2) + 1e-4; }
      pist.add(buf, n, 10, long ? 1 : .9, 0, 0, o.ph, 1); } pist.end();
  }
  /** pose the halves for a pull q = 0 (closed) .. 1 and draw every thread */
  function pose(q, o = {}) {
    const D = q * DMAX, op = o.open ?? easeOut(clamp(q / .5), 2.2), yaw = op * .90 + .05 * q; ck.L.position.set(-D / SC, 0, 0); ck.R.position.set(D / SC, 0, 0); ck.L.rotation.set(0, -yaw, -op * .16, 'YXZ'); ck.R.rotation.set(0, yaw, op * .13, 'YXZ'); ck.root.updateMatrixWorld(true);
  }
  function threads(q, { melt = 0, k = 1, wob = 0, write = clamp((q - QW) / (1 - QW)) } = {}) {
    const on = q > .004 || melt > 0, m = q >= QW || melt > 0 ? Math.max(write, 1e-3) : 0; stick(on && m > 0 ? smooth(clamp(m * 3 - 2)) * (1 - clamp(melt * 6)) : 0); const e = ck.root.matrix.elements;
    if (goo.same(on ? [q, melt, k, wob, write, e[0], e[8], e[5], e[6], e[12], e[13], e[14]].join() : 'none')) return;
    goo.begin(); if (on) { const D = q * DMAX * 2; for (const o of st) if (!(o.last && melt > 0)) strand(o, D, q, k, wob); for (const o of web) strand(o, D, q, k, wob); writing(m, melt, 1); } goo.end();
  }
  return { root, goo, pist, pose, threads, oozing, bits, snapped: q => st.filter(o => q >= o.q).length, qs: st.map(o => o.q).sort((a, b) => a - b), crumbs, snow, gold, stuck: bitsOn, puddle, crumbGeo: geo, crumbMat: cm, tones };
}
