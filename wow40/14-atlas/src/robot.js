/* robot.js : a generic two-legged machine of our own design (17 rigid parts), its geometry in three levels of detail,
 * its poses (forward kinematics + two-bone legs) and the clips, baked as one float texture: row = moment, 3 texels per part. */
import * as THREE from 'three';
const { sin, cos, PI, abs, sign, pow, min, max, sqrt, acos, atan2, floor, exp } = Math;
const cl = (x, a = 0, b = 1) => min(b, max(a, x)), mx = (a, b, u) => a + (b - a) * u, sm = u => { u = cl(u); return u * u * (3 - 2 * u); }, sp = (t, a, b) => cl((t - a) / (b - a));
export const N = 17, FPS = 64;
export const PART = { pelvis: 0, abdomen: 1, chest: 2, neck: 3, head: 4, uarmR: 5, farmR: 6, handR: 7, thighR: 8, shinR: 9, footR: 10, uarmL: 11, farmL: 12, handL: 13, thighL: 14, shinL: 15, footL: 16 };
const UA = .31, FA = .28, TH = .45, SH = .44, HIP = .04;

/* ---------------------------------------------------------------- geometry */
/* outlines around a part, each worked out once: a rounded box of the exponent e, and a circle; [x, y] for each of seg points */
const rings = new Map(), ring = (key, seg, f) => { let r = rings.get(key); if (!r) { r = new Float64Array(seg * 2); for (let i = 0; i < seg; i++) f(r, i * 2, i / seg * 2 * PI); rings.set(key, r); } return r; };
const oval = (seg, e) => ring(seg + e * 1000, seg, (r, o, a) => { const t = a + PI / seg, c = cos(t), v = sin(t); r[o] = sign(c) * pow(abs(c), e); r[o + 1] = sign(v) * pow(abs(v), e); });
const circle = seg => ring(-seg, seg, (r, o, a) => { r[o] = cos(a); r[o + 1] = sin(a); });
class Mesher {
  constructor(ends = 3, few = false, plain = 9) { this.ends = ends; this.few = few; this.plain = plain; this.p = []; this.n = []; this.k = []; this.m = []; this.i = []; }
  /** closed rings of seg points, one after the other in P (x, y, z, x, ...) */
  grid(P, seg, part, mat) {
    const { p, n, k, m, i: I } = this, base = p.length / 3, N3 = P.length, count = N3 / 3, R = count / seg, nr = new Float32Array(N3), tri = new Uint16Array((R - 1) * seg * 6);
    for (let r = 0, t = 0; r < R - 1; r++) for (let s = 0; s < seg; s++) { const a = r * seg + s, b = r * seg + (s + 1 < seg ? s + 1 : 0), c = a + seg, d = b + seg; tri[t++] = a; tri[t++] = b; tri[t++] = c; tri[t++] = b; tri[t++] = d; tri[t++] = c; }
    for (let t = 0; t < tri.length; t += 3) {
      const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, x = P[a], y = P[a + 1], z = P[a + 2], ux = P[b] - x, uy = P[b + 1] - y, uz = P[b + 2] - z, vx = P[c] - x, vy = P[c + 1] - y, vz = P[c + 2] - z, X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx;
      nr[a] += X; nr[a + 1] += Y; nr[a + 2] += Z; nr[b] += X; nr[b + 1] += Y; nr[b + 2] += Z; nr[c] += X; nr[c + 1] += Y; nr[c + 2] += Z;
    }
    let cx = 0, cy = 0, cz = 0, out = 0; for (let j = 0; j < N3; j += 3) { cx += P[j]; cy += P[j + 1]; cz += P[j + 2]; } cx /= count; cy /= count; cz /= count;
    for (let j = 0; j < N3; j += 3) out += (P[j] - cx) * nr[j] + (P[j + 1] - cy) * nr[j + 1] + (P[j + 2] - cz) * nr[j + 2];
    const f = out < 0 ? -1 : 1, B = f > 0 ? 1 : 2, C = 3 - B;
    for (let j = 0; j < N3; j += 3) { const x = nr[j], y = nr[j + 1], z = nr[j + 2], l = f * (sqrt(x * x + y * y + z * z) || 1); p.push(P[j], P[j + 1], P[j + 2]); n.push(x / l, y / l, z / l); k.push(part); m.push(mat); }
    for (let t = 0; t < tri.length; t += 3) I.push(base + tri[t], base + tri[t + B], base + tri[t + C]);
  }
  /** lofted shell along y. s: [y, rx, rz, cx, cz, n] ; cap = roundness of the ends */
  loft(part, mat, s, seg, cap = .02, xf = null) {
    let q = s.map(a => [a[0], a[1], a[2], a[3] || 0, a[4] || 0, a[5] || 2.4]); if (this.few && q.length > 3) q = [q[0], q[1], q[q.length - 1]]; const a = q[0], z = q[q.length - 1], d = sign(z[0] - a[0]) || 1, all = [];
    const end = (e, o) => (this.ends === 1 ? [[.72, .30]] : this.ends === 2 ? [[.92, .22], [.40, .74]] : [[1, .02], [.72, .45], [0, .86]]).map(([y, r]) => [e[0] + o * cap * y, e[1] * r, e[2] * r, e[3], e[4], e[5]]).concat([[e[0], e[1], e[2], e[3], e[4], e[5]]]);
    const E = end(a, -d); all.push(...(cap ? E : [a])); all.push(...q.slice(1, -1)); all.push(...(cap ? end(z, d).reverse() : [z]));
    const P = new Float64Array(all.length * seg * 3); let o = 0;
    for (const r of all) { const e = oval(seg, 2 / r[5]); for (let i = 0; i < seg; i++, o += 3) { P[o] = r[3] + r[1] * e[i * 2]; P[o + 1] = r[0]; P[o + 2] = r[4] + r[2] * e[i * 2 + 1]; if (xf) { const q = xf([P[o], P[o + 1], P[o + 2]]); P[o] = q[0]; P[o + 1] = q[1]; P[o + 2] = q[2]; } } }
    this.grid(P, seg, part, mat);
  }
  /** bevelled disc, axis z */
  disc(part, mat, x, y, z, r, h, seg, bev = .008, groove = 0) {
    const pr = groove ? [[.001, h / 2 - .006], [r * .3, h / 2 - .006], [r * .34, h / 2], [r * .62, h / 2], [r * .66, h / 2 - .008], [r * .76, h / 2 - .008], [r * .8, h / 2], [r - bev, h / 2], [r, h / 2 - bev], [r, -h / 2 + bev], [r - bev, -h / 2], [.001, -h / 2]] : seg <= this.plain ? [[.001, h / 2], [r, h / 2], [r, -h / 2], [.001, -h / 2]] : [[.001, h / 2], [r - bev, h / 2], [r, h / 2 - bev], [r, -h / 2 + bev], [r - bev, -h / 2], [.001, -h / 2]];
    const e = circle(seg); for (let i = 0; i < pr.length - 1; i++) { // every band on its own: hard edges
      const P = new Float64Array(seg * 6); for (let j = 0, o = 0; j < 2; j++) { const [a, b] = pr[i + j]; for (let k = 0; k < seg; k++, o += 3) { P[o] = x + a * e[k * 2]; P[o + 1] = y + a * e[k * 2 + 1]; P[o + 2] = z + b; } }
      this.grid(P, seg, part, mat); }
  }
  geo() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); const pm = new Float32Array(this.k.length * 2); this.k.forEach((k, i) => { pm[i * 2] = k; pm[i * 2 + 1] = this.m[i]; }); g.setAttribute('aPM', new THREE.BufferAttribute(pm, 2)); g.setIndex(this.i); return g; }
}
/** level 2: hero, 1: the newest exposures, .5: older exposures, 0: crowd, -.5: far crowd. materials: 0 shell, 1 dark, 2 accent, 3 glass */
export function robotGeometry(level) {
  if (level < -.9) return shadowGeometry(); const M = level === .5 ? new Mesher(2, false, 9) : level > .5 ? new Mesher(3, false, 8) : new Mesher(1, level < 0, 8), s = { 2: 26, 1: 10, .5: 8, 0: 5, '-0.5': 4 }[level], ds = { 2: 40, 1: 14, .5: 9, 0: 7, '-0.5': 5 }[level], hi = level === 2, lo = level <= 0, md = level === .5, far = level < 0, fs = hi ? 12 : md ? 4 : 6, cap = .022;
  const L = (...a) => M.loft(...a), D = (...a) => M.disc(...a);
  // trunk
  L(0, 0, [[-.10, .075, .10, 0, 0, 3], [-.05, .10, .135, 0, 0, 3], [.03, .098, .13, 0, 0, 3], [.07, .08, .105, 0, 0, 3]], s, cap);
  L(1, 1, [[-.05, .066, .085, 0, 0, 2.4], [.06, .07, .09, 0, 0, 2.4], [.2, .07, .09, 0, 0, 2.4]], s, .01);
  if (hi) for (let i = 0; i < 4; i++) L(1, 1, [[.0 + i * .036, .082, .104], [.012 + i * .036, .086, .108], [.024 + i * .036, .082, .104]], s, .004);
  L(2, 0, [[.03, .098, .125, .0, 0, 3], [.12, .125, .168, .008, 0, 3.2], [.25, .13, .19, .006, 0, 3.4], [.335, .09, .13, 0, 0, 3]], s, .03);
  L(2, hi ? 0 : 0, [[.06, .04, .10, -.125, 0, 5], [.15, .052, .118, -.135, 0, 5], [.29, .046, .112, -.128, 0, 5]], s, .018);
  if (!lo) { L(2, 2, [[.268, .008, .07, -.176, 0, 6], [.292, .008, .07, -.174, 0, 6]], min(s, 12), .004); L(2, 1, [[.09, .008, .085, -.180, 0, 6], [.235, .008, .085, -.183, 0, 6]], min(s, 12), .004); }
  if (hi) for (let i = 0; i < 5; i++) L(2, 0, [[.105 + i * .027, .004, .07, -.189, 0, 8], [.113 + i * .027, .004, .07, -.189, 0, 8]], 12, .002);
  if (hi) L(2, 1, [[.16, .01, .09, .126, 0, 5], [.215, .01, .10, .126, 0, 5]], 16, .006);
  if (!far) L(3, 1, [[-.03, .046, .05], [.09, .042, .046]], s, .01);
  L(4, 0, [[.0, .06, .062, 0, 0, 2.6], [.05, .088, .098, .004, 0, 2.8], [.13, .098, .108, .004, 0, 2.8], [.185, .08, .09, 0, 0, 2.6]], s, .032);
  L(4, 3, [[.058, .03, .09, .078, 0, 3.4], [.09, .034, .099, .08, 0, 3.4], [.132, .03, .092, .078, 0, 3.4]], s, .01);
  if (!lo) for (const z of [1, -1]) D(4, 2, 0, .095, z * .108, .034, .022, ds, .005);
  for (const [z, o] of [[1, 5], [-1, 11]]) {
    // shoulder + upper arm
    if (!lo) D(o, 1, 0, 0, z * -.02, .066, .07, ds, .01); D(o, 2, 0, 0, z * .03, .07, .03, ds, .008, hi ? 1 : 0);
    L(o, 0, [[-.045, .052, .044, 0, z * .012, 2.6], [-.12, .062, .055, .004, z * .012, 2.6], [-.2, .055, .05, .004, z * .01, 2.6], [-.255, .042, .04, 0, z * .006, 2.6]], s, cap);
    // elbow + forearm
    if (lo) L(o + 1, 1, [[.06, .036, .034], [-.06, .036, .034]], 4, 0); if (!lo) D(o + 1, 1, 0, 0, 0, .048, .088, ds, .01); if (!lo) D(o + 1, 2, 0, 0, z * .047, .036, .012, ds, .004, hi ? 1 : 0);
    L(o + 1, 0, [[-.045, .042, .036, 0, 0, 2.6], [-.1, .056, .046, .004, 0, 2.6], [-.18, .048, .041, .003, 0, 2.6], [-.232, .036, .034, 0, 0, 2.6]], s, cap);
    if (!lo) L(o + 1, 1, [[-.22, .026, .026], [-.29, .024, .026]], min(s, 14), .006);
    // hand
    L(o + 2, 1, [[-.005, .026, .034, 0, 0, 3.4], [-.05, .024, .044, 0, 0, 3.6], [-.085, .02, .042, 0, 0, 3.6]], s, .01);
    if (lo) L(o + 2, 1, [[-.08, .015, .036, .004, 0, 4], [-.15, .013, .03, .014, 0, 4]], s, .008);
    else { for (const f of [-1, 0, 1]) L(o + 2, 1, [[-.09, .013, .0115, .0, f * .028, 3], [-.128, .0125, .011, .005, f * .029, 3], [-.165, .010, .0095, .016, f * .029, 3]], fs, .008); L(o + 2, 1, [[-.035, .012, .012, .022, -z * .03, 3], [-.07, .012, .012, .042, -z * .044, 3], [-.105, .010, .010, .05, -z * .046, 3]], fs, .008); }
    // hip + thigh
    const h = o + 3;
    if (!lo) D(h, 1, 0, 0, z * -.01, .078, .09, ds, .01); D(h, 2, 0, 0, z * .046, .064, .02, ds, .006, hi ? 1 : 0);
    L(h, 0, [[-.05, .066, .056, .004, z * .004, 2.8], [-.13, .087, .073, .012, z * .004, 2.8], [-.25, .078, .066, .012, z * .003, 2.8], [-.375, .054, .05, .004, 0, 2.8]], s, .028);
    // knee + shin
    if (lo) L(h + 1, 1, [[.07, .045, .045], [-.07, .045, .045]], 4, 0); if (!lo) D(h + 1, 1, 0, 0, 0, .056, .108, ds, .01); if (!lo) D(h + 1, 2, 0, 0, z * .058, .04, .014, ds, .004, hi ? 1 : 0);
    L(h + 1, 0, [[-.05, .05, .043, .004, 0, 2.8], [-.13, .065, .054, -.01, 0, 2.7], [-.24, .053, .046, -.004, 0, 2.6], [-.35, .037, .035, 0, 0, 2.6]], s, .026);
    L(h + 1, 1, [[-.33, .024, .026], [-.44, .024, .028]], min(s, 14), .006);
    // foot
    if (!lo) D(h + 2, 1, 0, 0, 0, .036, .072, ds, .008);
    L(h + 2, 0, [[-.075, .118, .045, .05, 0, 3.4], [-.05, .112, .046, .044, 0, 3.4], [-.022, .058, .037, .008, 0, 3]], s, .014);
    if (!lo) L(h + 2, 1, [[-.09, .126, .05, .052, 0, 3.6], [-.072, .128, .051, .052, 0, 3.6]], s, .003);
  }
  return M.geo();
}
/** the plainest body, for shadows of crowds: one box-like shell per part */
function shadowGeometry() {
  const M = new Mesher(), L = (p, a) => M.loft(p, 0, a, 4, 0);
  L(0, [[-.11, .09, .13, 0, 0, 3], [.08, .09, .12, 0, 0, 3]]); L(1, [[-.05, .07, .09], [.2, .07, .09]]); L(2, [[.0, .11, .13, -.02, 0, 3], [.2, .17, .19, -.03, 0, 3], [.36, .08, .13, 0, 0, 3]]); L(4, [[-.04, .08, .09], [.1, .11, .11], [.215, .07, .08]]);
  for (const o of [5, 11]) { L(o, [[.05, .06, .055], [-.29, .05, .045]]); L(o + 1, [[.03, .05, .045], [-.27, .032, .032]]); L(o + 2, [[0, .024, .045], [-.16, .016, .036]]); L(o + 3, [[.05, .085, .075], [-.45, .056, .055]]); L(o + 4, [[.03, .06, .055], [-.44, .034, .034]]); L(o + 5, [[-.09, .125, .05, .05, 0, 3], [-.0, .05, .04]]); } return M.geo();
}
/* a hand spread open in the plane of the wall: fingers turn about the wrist (z axis) */
const spread = (M, part, n, a0, a1, y0, len, w, x0 = 0) => { for (let i = 0; i < n; i++) { const a = mx(a0, a1, n > 1 ? i / (n - 1) : .5), c = cos(a), v = sin(a), l = len * (1 - .16 * abs(i / (n - 1) - .5) * 2); M.loft(part, 0, [[0, w, w], [-l * .6, w, w], [-l, w * .8, w * .8]], 6, .006, q => [x0 + q[0] * c - (q[1]) * v, y0 + q[0] * v + q[1] * c, q[2]]); } };
/** the machine of the last page, seen only as a shadow: hard boxes, round joints and daylight between the parts */
export function botShadow() {
  const M = new Mesher(1), L = (p, a, n = 8) => M.loft(p, 0, a.map(q => [q[0], q[1], q[2], q[3] || 0, q[4] || 0, 9]), n, .004), D = (p, x, y, z, r, h) => M.disc(p, 0, x, y, z, r, h, 20);
  L(0, [[-.12, .10, .13], [.055, .115, .135]]); L(1, [[-.06, .026, .03], [.2, .026, .03]]); L(2, [[-.03, .10, .14], [.05, .145, .19], [.30, .15, .19]]); L(2, [[.02, .055, .13, -.245], [.31, .055, .13, -.245]]);
  L(3, [[-.08, .024, .026], [.12, .024, .026]]); L(4, [[.035, .115, .10, .01], [.20, .115, .10, .01]]); L(4, [[.085, .03, .09, .135], [.15, .03, .09, .135]]);
  for (const [z, o] of [[1, 5], [-1, 11]]) {
    D(o, 0, 0, z * .03, .104, .06); L(o, [[-.145, .050, .05], [-.225, .046, .046]]); L(o, [[-.08, .016, .016], [-.30, .016, .016]]); D(o + 1, 0, 0, z * .02, .070, .07); L(o + 1, [[-.112, .052, .046], [-.225, .044, .04]]); L(o + 1, [[-.04, .014, .014], [-.30, .014, .014]]); L(o + 2, [[.005, .034, .04], [-.045, .034, .04]]); spread(M, o + 2, 3, -.62, .62, -.04, .15, .0125);
    const h = o + 3; D(h, 0, 0, z * .03, .098, .06); L(h, [[-.135, .082, .075], [-.335, .072, .066]]); L(h, [[-.06, .02, .02], [-.44, .02, .02]]); D(h + 1, 0, 0, z * .02, .074, .08); L(h + 1, [[-.115, .064, .055], [-.345, .05, .045]]); L(h + 1, [[-.03, .018, .018], [-.44, .018, .018]]); L(h + 2, [[-.09, .15, .05, .045], [-.03, .15, .05, .045]]);
  }
  return M.geo();
}
/** a person in work clothes on the same bones, seen only as a shadow: soft outline, cap, wide sleeves, an open hand */
export function humanGeometry() {
  const M = new Mesher(), s = 14, L = (...a) => M.loft(...a);
  L(0, 0, [[-.15, .152, .18, 0, 0, 2.2], [-.05, .150, .18, 0, 0, 2.2], [.1, .128, .165, 0, 0, 2.2]], s, .012); L(1, 0, [[-.05, .128, .165, 0, 0, 2.2], [.1, .118, .16, .004, 0, 2.2], [.22, .124, .165, 0, 0, 2.2]], s, .03);
  L(2, 0, [[-.02, .122, .165, 0, 0, 2.2], [.16, .138, .195, .004, 0, 2.2], [.27, .112, .20, -.006, 0, 2.4], [.335, .066, .11, -.006, 0, 2.2]], s, .04); L(3, 0, [[-.07, .062, .062], [.1, .052, .054]], s, .01);
  L(4, 0, [[-.01, .05, .045, .02, 0, 2], [.05, .082, .068, .012, 0, 2], [.12, .098, .08, 0, 0, 2], [.18, .09, .076, -.006, 0, 2]], s, .02); L(4, 0, [[.128, .112, .092, .115, 0, 2], [.146, .108, .088, .110, 0, 2]], s, .004); L(4, 0, [[.13, .118, .102, -.004, 0, 2.1], [.20, .112, .096, -.006, 0, 2.1], [.252, .066, .058, -.012, 0, 2]], s, .02); L(4, 0, [[.05, .022, .014, .096, 0, 2], [.09, .012, .01, .098, 0, 2]], 8, .01); L(4, 0, [[-.01, .034, .03, .052, 0, 2], [.03, .03, .03, .056, 0, 2]], 8, .01);
  for (const [z, o] of [[1, 5], [-1, 11]]) { L(o, 0, [[.04, .066, .06], [-.1, .070, .062], [-.29, .062, .052]], s, .035); L(o + 1, 0, [[.02, .062, .05], [-.1, .064, .05], [-.225, .066, .05]], s, .006); L(o + 1, 0, [[-.2, .028, .028], [-.275, .026, .028]], s, .01); L(o + 2, 0, [[.01, .028, .03], [-.04, .040, .034], [-.078, .040, .032]], s, .012); spread(M, o + 2, 4, -.30, .34, -.066, .098, .0098); L(o + 2, 0, [[0, .012, .012], [-.075, .010, .010]], 6, .006, q => [.022 + q[0] * .62 - q[1] * .78, -.018 + q[0] * .78 + q[1] * .62, q[2]]);
    const h = o + 3; L(h, 0, [[.04, .115, .10], [-.12, .112, .098], [-.44, .086, .076]], s, .04); L(h + 1, 0, [[.03, .086, .074], [-.16, .084, .072, -.012], [-.385, .092, .07, -.006]], s, .008); L(h + 1, 0, [[-.36, .04, .04], [-.44, .038, .04]], s, .01); L(h + 2, 0, [[-.09, .125, .044, .05, 0, 2.8], [-.05, .10, .042, .03, 0, 2.6], [-.0, .045, .038, 0, 0, 2.4]], s, .01); }
  return M.geo();
}

/* ---------------------------------------------------------------- poses */
export const POSE0 = { x: 0, y: .99, z: 0, th: 0, yw: 0, rl: 0, s1: 0, s2: 0, tw: 0, nk: 0, hd: 0, hy: 0, sR: 0, aR: .12, tR: 0, eR: .22, wR: 0, sL: 0, aL: .12, tL: 0, eL: .22, wL: 0, hR: 0, oR: .02, kR: 0, nR: 0, hL: 0, oL: .02, kL: 0, nL: 0 };
export const lerpPose = (a, b, u) => { const o = {}; for (const k in a) o[k] = mx(a[k], b[k] ?? a[k], u); return o; };
/** keys [[t, {..}], ...] smooth (monotone-ish cubic) */
export function keyed(keys, t) {
  const ks = keys, n = ks.length; if (t <= ks[0][0]) return { ...ks[0][1] }; if (t >= ks[n - 1][0]) return { ...ks[n - 1][1] };
  let i = 0; while (t > ks[i + 1][0]) i++; const a = ks[i], b = ks[i + 1], p = ks[max(0, i - 1)], q = ks[min(n - 1, i + 2)], h = b[0] - a[0], u = (t - a[0]) / h, o = {};
  for (const k in a[1]) { const A = a[1][k], B = b[1][k], m0 = i ? (B - p[1][k]) / (b[0] - p[0]) * h : 0, m1 = i < n - 2 ? (q[1][k] - A) / (q[0] - a[0]) * h : 0, u2 = u * u, u3 = u2 * u; o[k] = (2 * u3 - 3 * u2 + 1) * A + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * B + (u3 - u2) * m1; } return o;
}
/** put the ankle of a leg at (ax, ay) in the plane of travel; fp = pitch of the foot in the world */
export function leg(P, side, ax, ay, fp = 0) {
  const hx = P.x + HIP * sin(P.th), hy = P.y - HIP * cos(P.th), dx = ax - hx, dy = ay - hy, d = cl(Math.hypot(dx, dy), .2, TH + SH - .002);
  const base = atan2(dx, -dy), a = acos(cl((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1)), k = PI - acos(cl((TH * TH + SH * SH - d * d) / (2 * TH * SH), -1, 1)), hip = base + a;
  P['h' + side] = hip - P.th; P['k' + side] = k; P['n' + side] = fp - (hip - k); return P;
}
/* a matrix here: the three axes and the place, 12 numbers. Turned and moved in place, no matrix is made for a step */
const part12 = Array.from({ length: N }, () => new Float64Array(12));
const turn = (m, a, i, j) => { const c = cos(a), s = sin(a); for (let r = 0; r < 3; r++) { const u = m[i + r], v = m[j + r]; m[i + r] = u * c + v * s; m[j + r] = v * c - u * s; } return m; };
const RZ = (m, a) => turn(m, a, 0, 3), RX = (m, a) => turn(m, a, 3, 6), RY = (m, a) => turn(m, a, 6, 0), TR = (m, x, y, z) => { for (let r = 0; r < 3; r++) m[9 + r] = m[r] * x + m[3 + r] * y + m[6 + r] * z + m[9 + r]; return m; };
/** the parts of a body in the pose P (the same list again for every call) */
export function fk(P) {
  const o = part12, c = (i, j) => { o[i].set(o[j]); return o[i]; };
  o[0].fill(0); o[0][0] = o[0][4] = o[0][8] = 1; o[0][9] = P.x; o[0][10] = P.y; o[0][11] = P.z; RY(o[0], P.yw); RZ(o[0], P.th); RX(o[0], P.rl);
  TR(c(1, 0), 0, .08, 0); RZ(RY(o[1], P.tw * .5), P.s1); TR(c(2, 1), 0, .15, 0); RZ(RY(o[2], P.tw * .5), P.s2); TR(c(3, 2), 0, .36, 0); RZ(o[3], P.nk); TR(c(4, 3), 0, .07, 0); RZ(RY(o[4], P.hy), P.hd);
  for (const [z, b, S] of [[1, 5, 'R'], [-1, 11, 'L']]) {
    TR(c(b, 2), 0, .255, z * .245); RZ(o[b], P['s' + S]); RX(o[b], -z * P['a' + S]); RY(o[b], z * P['t' + S]); TR(c(b + 1, b), 0, -UA, 0); RZ(o[b + 1], P['e' + S]); TR(c(b + 2, b + 1), 0, -FA, 0); RZ(o[b + 2], P['w' + S]);
    const h = b + 3; TR(c(h, 0), 0, -HIP, z * .115); RZ(o[h], P['h' + S]); RX(o[h], -z * P['o' + S]); TR(c(h + 1, h), 0, -TH, 0); RZ(o[h + 1], -P['k' + S]); TR(c(h + 2, h + 1), 0, -SH, 0); RZ(o[h + 2], P['n' + S]);
  }
  return o;
}
/* ---------- the take: run, back flip, landing, box, walk to work ---------- */
export const T_TO = .95, T_AIR = 1.06, T_LA = T_TO + T_AIR, T_UP = 3.05, T_SQ = 4.1, T_RISE = 4.95, T_WALK = 5.15, T_END = 8.6;
const V = 4.15, VF = 3.05, G = 9.8, Y0 = 1.0, Y1 = .74, GY = .09;
const X_TO = -VF * T_AIR, X_LA = 0, VW = 1.12;
function runFoot(P, side, t, ph, v, Ts, d, lift) { // foot of a running / walking leg relative to the pelvis path
  const f = ((t / Ts + ph) % 1 + 1) % 1, a = v * Ts * d / 2; let fx, fy, fp;
  if (f < d) { const u = f / d; fx = mx(a, -a, u); fy = 0; fp = u > .7 ? -(u - .7) / .3 * .5 : (1 - sp(u, 0, .2)) * .22; if (fp < 0) fy = -fp * .13; }
  else { const u = (f - d) / (1 - d), e = u * u * u * (10 - 15 * u + 6 * u * u); fx = mx(-a, a, e); fy = lift * pow(sin(PI * pow(u, .75)), 1.4) + .06 * (1 - u) * (1 - u); fp = mx(-.55, .22, sm(u)) - .5 * sin(PI * u) * lift * 2; }
  return leg(P, side, P.x + fx, GY + fy, fp);
}
const armsRun = (P, t, Ts, k, e) => { const s = sin(t / Ts * 2 * PI + .9); P.sR = -k * s + .1; P.sL = k * s + .1; P.eR = e - .35 * s * k; P.eL = e + .35 * s * k; P.aR = P.aL = .16; P.tw = -.32 * s * k; };
const FL = [ // flight, u = 0..1
  [0, { th: .12, s1: .1, s2: .12, tw: 0, nk: .1, hd: .1, sR: 2.5, aR: .12, eR: .35, sL: 2.3, aL: .12, eL: .35, hR: -.42, kR: .15, nR: -.6, hL: .95, kL: 1.35, nL: -.2, oR: .03, oL: .03 }],
  [.18, { th: .95, s1: .2, s2: .22, tw: 0, nk: .22, hd: .2, sR: 2.85, aR: .35, eR: .12, sL: 2.75, aL: .35, eL: .12, hR: -.5, kR: .35, nR: -.7, hL: 1.35, kL: .75, nL: -.5, oR: .05, oL: .05 }],
  [.42, { th: 2.55, s1: .16, s2: .2, tw: .12, nk: .22, hd: .18, sR: 2.3, aR: 1.05, eR: .08, sL: 2.3, aL: 1.05, eL: .08, hR: -.32, kR: .22, nR: -.8, hL: 1.35, kL: .12, nL: -.8, oR: .1, oL: .1 }],
  [.66, { th: 4.35, s1: -.02, s2: .02, tw: .1, nk: .1, hd: .06, sR: 1.4, aR: 1.3, eR: .1, sL: 1.4, aL: 1.3, eL: .1, hR: .55, kR: .18, nR: -.7, hL: 1.25, kL: .2, nL: -.6, oR: .12, oL: .12 }],
  [.86, { th: 5.62, s1: -.14, s2: -.1, tw: 0, nk: -.05, hd: -.1, sR: .7, aR: .9, eR: .4, sL: .7, aL: .9, eL: .4, hR: .72, kR: .42, nR: -.25, hL: .95, kL: .5, nL: -.3, oR: .1, oL: .1 }],
  [1, { th: 6.13, s1: -.2, s2: -.12, tw: 0, nk: -.02, hd: -.1, sR: .45, aR: .6, eR: .6, sL: .45, aL: .6, eL: .6, hR: .7, kR: .62, nR: -.02, hL: .78, kL: .7, nL: -.02, oR: .08, oL: .08 }]];
const landFeet = { R: X_LA + .05, L: X_LA + .13 };
export function take(t) {
  let P = { ...POSE0 };
  const run = t => { const Q = { ...POSE0 }; Q.x = X_TO + (t - T_TO) * V; Q.y = .93 + .035 * cos(t / .31 * 2 * PI + .6); Q.th = -.2; Q.s1 = -.04; Q.nk = .14; armsRun(Q, t, .62, .85, 1.35); runFoot(Q, 'R', t, .06, V, .62, .34, .3); runFoot(Q, 'L', t, .56, V, .62, .34, .3); return Q; };
  const air = u => { const Q = { ...POSE0, ...keyed(FL, u) }, tt = u * T_AIR, v0 = (Y1 - Y0 + .5 * G * T_AIR * T_AIR) / T_AIR; Q.x = X_TO + VF * tt; Q.y = Y0 + v0 * tt - .5 * G * tt * tt; return Q; };
  if (t < T_TO) { P = run(t); const w = sm(sp(t, T_TO - .26, T_TO)); if (w > 0) { const A = air(0); A.x = P.x; P = lerpPose(P, A, w); } return P; }
  if (t < T_LA) return air((t - T_TO) / T_AIR);
  if (t < T_WALK) {
    const l = t - T_LA, A = air(1), down = exp(-l * 3.4) * sin(cl(l * 7.2, 0, PI)) * .42, up = sm(sp(l, .05, .8));
    const S = { ...POSE0, x: X_LA + .1 }; P = lerpPose({ ...A, th: A.th - 2 * PI }, S, up); P.x = mx(A.x, S.x, sm(sp(l, 0, .5))); P.y = mx(A.y, .985, sm(sp(l, .08, .85))) - down * .62; P.th -= down * 1.3; P.s1 -= down * .5; P.nk += down * .8; P.sR -= down * 2.2; P.sL -= down * 2.2;
    // the box: squat, grip, rise
    const q = sm(sp(t, T_UP + .25, T_SQ)), r = sm(sp(t, T_SQ, T_RISE)); if (q > 0) {
      const C = { ...POSE0, x: X_LA + .02, y: .5, th: -.62, s1: -.22, s2: -.16, nk: .3, hd: .1, sR: 1.55, sL: 1.55, aR: .02, aL: .02, eR: .12, eL: .12 }, H = carry(X_LA + .1); P = lerpPose(P, C, q); P = lerpPose(P, H, r); }
    leg(P, 'R', landFeet.R, GY); leg(P, 'L', landFeet.L, GY); P.oR = P.oL = .06; return P;
  }
  const w = t - T_WALK, go = sm(sp(w, 0, .5)); P = carry(X_LA + .1 + VW * (w - .25 * (1 - exp(-w * 4)))); const Ts = 1.08; P.y = .965 + .018 * cos(w / Ts * 4 * PI); P.tw = .1 * sin(w / Ts * 2 * PI) * go;
  const Q = { ...P }; runFoot(Q, 'R', w, .3, VW, Ts, .62, .1); runFoot(Q, 'L', w, .8, VW, Ts, .62, .1); const F = { ...P }; leg(F, 'R', landFeet.R, GY); leg(F, 'L', landFeet.L, GY); return lerpPose(F, Q, go);
}
function carry(x) { return { ...POSE0, x, y: .985, th: -.03, s2: .03, sR: .42, sL: .42, aR: .03, aL: .03, eR: 1.22, eL: 1.22, nk: -.05 }; }
/* ---------- the other clips ---------- */
export const CLIPS = {
  take: { n: Math.round(T_END * FPS) + 1, f: i => take(i / FPS) },
  walk: { n: 65, f: i => { const u = i / 64, P = { ...POSE0, y: .958 + .02 * cos(u * 4 * PI), th: -.05, nk: .03 }; armsRun(P, u, 1, .42, .42); runFoot(P, 'R', u, .3, 1.36, 1, .6, .12); runFoot(P, 'L', u, .8, 1.36, 1, .6, .12); return P; } }, // one cycle = 1.36 m
  lift: { n: 65, f: i => { const u = i / 64; const K = [[0, { y: .53, th: -.66, s1: -.2, s2: -.12, nk: .36, s: 1.55, e: .10, a: .06 }], [.3, { y: .74, th: -.38, s1: -.12, s2: -.06, nk: .2, s: 1.05, e: .55, a: .06 }], [.52, { y: .93, th: -.02, s1: .06, s2: .06, nk: .05, s: .95, e: 1.55, a: .1 }], [.72, { y: .95, th: .02, s1: .08, s2: .08, nk: .05, s: 1.95, e: 1.15, a: .12 }], [1, { y: .985, th: 0, s1: .04, s2: .06, nk: .0, s: 2.98, e: .12, a: .1 }]]; const k = keyed(K, u), P = { ...POSE0, y: k.y, th: k.th, s1: k.s1, s2: k.s2, nk: k.nk, sR: k.s, sL: k.s, eR: k.e, eL: k.e, aR: k.a, aL: k.a, oR: .14, oL: .14 }; leg(P, 'R', .07, GY + .006); leg(P, 'L', .07, GY + .006); return P; } },
  work: { n: 65, f: i => { const u = i / 64, K = [[0, { tw: 0, th: -.04, s1: -.05, sR: .75, eR: 1.05, aR: .15, sL: .5, eL: 1.1, aL: .15, nk: -.15, y: .97 }], [.2, { tw: -.75, th: -.22, s1: -.14, sR: 1.3, eR: .4, aR: .42, sL: .3, eL: 1.2, aL: .2, nk: -.2, y: .93 }], [.4, { tw: -.2, th: -.05, s1: 0, sR: 1.1, eR: 1.4, aR: .2, sL: .55, eL: 1.2, aL: .15, nk: -.1, y: .975 }], [.62, { tw: .55, th: -.12, s1: -.08, sR: 1.75, eR: .25, aR: .05, sL: .5, eL: 1.0, aL: .25, nk: -.05, y: .96 }], [.8, { tw: .2, th: -.05, s1: -.02, sR: 1.2, eR: .9, aR: .1, sL: .5, eL: 1.1, aL: .15, nk: -.1, y: .975 }], [1, { tw: 0, th: -.04, s1: -.05, sR: .75, eR: 1.05, aR: .15, sL: .5, eL: 1.1, aL: .15, nk: -.15, y: .97 }]], P = { ...POSE0, ...keyed(K, u) }; leg(P, 'R', -.06, GY); leg(P, 'L', .1, GY); P.oR = P.oL = .07; return P; } },
  spin: { n: 65, f: i => ({ ...POSE0, y: 0, sR: i / 64 * 2 * PI, aR: 0, eR: 0 }) },
  doorR: { n: 33, f: i => { const u = i / 32, P = { ...POSE0, y: 1.008, th: 0, s1: 0, tw: 0, sR: mx(.12, 1.46, u), eR: mx(.10, 0, u), aR: .06, sL: -.10, eL: .06, nk: 0 }; leg(P, 'R', .11, GY); leg(P, 'L', -.13, GY); return P; } }, // upright, square, arm like a boom
  doorM: { n: 33, f: i => { const u = i / 32, P = { ...POSE0, y: .955, th: mx(-.10, -.24, u), s1: mx(-.03, -.08, u), s2: -.05, tw: mx(0, .3, u), sR: mx(.30, 1.62, u), eR: mx(.55, .30, u), aR: .05, sL: mx(-.25, -.62, u), eL: mx(.45, .75, u), nk: mx(.06, .16, u), hd: .06 }; P.x = 0; leg(P, 'R', .16, GY); leg(P, 'L', -.36, GY + .085, -.62); return P; } }, // leaning in, heel up
  toWalk: { n: 65, f: i => { const u = i / 64, a = CLIPS.work.f(0), b = CLIPS.walk.f(0), P = lerpPose(a, b, sm(u)); return P; } }, // the practice of page 5 turns into the walk of page 6
};
/** bake everything: { tex, rows: {name: firstRow}, mats: Float32Array(rows*N*12) } */
export function bake() {
  let rows = 0; const at = {}; for (const k in CLIPS) { at[k] = rows; rows += CLIPS[k].n; }
  const W = N * 3, d = new Float32Array(W * rows * 4);
  for (const k in CLIPS) for (let i = 0; i < CLIPS[k].n; i++) { const m = fk(CLIPS[k].f(i)); for (let p = 0; p < N; p++) { const e = m[p], o = ((at[k] + i) * W + p * 3) * 4; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) d[o + r * 4 + c] = e[c * 3 + r]; } }
  const tex = new THREE.DataTexture(d, W, rows, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const point = (row, part, l, out) => { const f = floor(row), u = row - f, g = min(rows - 1, f + 1); for (let r = 0; r < 3; r++) { const a = (f * W + part * 3 + r) * 4, b = (g * W + part * 3 + r) * 4, A = d[a] * l[0] + d[a + 1] * l[1] + d[a + 2] * l[2] + d[a + 3], B = d[b] * l[0] + d[b + 1] * l[1] + d[b + 2] * l[2] + d[b + 3]; out[r] = mx(A, B, u); } return out; };
  return { tex, rows: at, count: rows, point };
}
