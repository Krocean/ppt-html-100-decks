/* harbor.js : the evening harbour, all in brush strokes. The frame hangs at the origin; +z is the sunset, -z the town.
 * In the store of words the frame is a small picture; out here it is as tall as a tower, because the harbour is small. */
import { seeded, clamp, mix, smooth } from './stage.js';
import { Layout, N, hex, mix3, norm } from './engine.js';
export const SEA = -1.32;
export const DUSK = {
  top: hex('#24385E'), mid: hex('#C9603A'), low: hex('#FBB866'), top2: hex('#131F3B'), mid2: hex('#4B5F80'), low2: hex('#C08C78'),
  sea: hex('#A35A3C'), sea2: hex('#1F4660'), sunC: [1, .72, .38], sun: norm([-.60, .115, 1])
};
let H1;
export const vn = (() => { const r = seeded(99), t = Float64Array.from({ length: 4096 }, () => r()); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), q = i * 73 + j * 1511; return (t[q & 4095] * (1 - u) + t[q + 73 & 4095] * u) * (1 - v) + (t[q + 1511 & 4095] * (1 - u) + t[q + 1584 & 4095] * u) * v; }; })();
export const fbm = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 5, y * 2.1) * .28 + vn(x * 4.3, y * 4.3 + 9) * .17;
const st = (a, b, x) => smooth((x - a) / (b - a));
/** the same evening sky as the ground shader, for the strokes */
export function skyCol(p, d) {
  const s = p.sun, el = Math.asin(clamp(d[1], -1, 1)), m = Math.sqrt(d[0] * d[0] + d[2] * d[2]) || 1, sm = Math.sqrt(s[0] * s[0] + s[2] * s[2]), sd = st(-.35, 1, (d[0] * s[0] + d[2] * s[2]) / m / sm), e1 = st(0, .26, el), e2 = st(.16, .85, el);
  const a = Math.acos(clamp(d[0] * s[0] + d[1] * s[1] + d[2] * s[2], -1, 1)), g = Math.exp(-a * 5) * .42 + Math.exp(-a * 16) * .3, c = [0, 0, 0];
  for (let i = 0; i < 3; i++) { let x = p.low2[i], y = p.low[i]; x += (p.mid2[i] - x) * e1; x += (p.top2[i] - x) * e2; y += (p.mid[i] - y) * e1; y += (p.top[i] - y) * e2; c[i] = x + (y - x) * sd + p.sunC[i] * g; }
  return c;
}
const JIT = [.5, .5, .5];                                   // one array for all: whoever wants to keep the colour copies it (add does)
export const jit = (r, c, a = .1, w = .04) => { const k = 1 + (r() - .5) * 2 * a, q = (r() - .5) * 2 * w; JIT[0] = c[0] * k + q; JIT[1] = c[1] * k + q * .2; JIT[2] = c[2] * k - q; return JIT; };

/** strokes on a flat patch: o corner, u and v edges; n strokes that lie along u */
export function patch(L, r, o, u, v, n, len, wid, col, kind = 0, ja = .1) {
  for (let i = 0; i < n; i++) { const a = r(), b = r(), c = typeof col === 'function' ? col(a, b) : col, s = .7 + r() * .6; L.add(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b, u[0] + v[0] * (r() - .5) * .3, u[1] + v[1] * (r() - .5) * .3, u[2] + v[2] * (r() - .5) * .3, len * s, wid * s, jit(r, c, ja), kind); }
}
/** a sailing boat. th: heading. lit: 0 (against the sun) .. 1 (in the sun) */
export function boat(L, r, x, z, s, th, sail, hull, n, kind = 3, lit = 1, sea = SEA) {
  const c = Math.cos(th), si = Math.sin(th), at = (a, b, h) => [x + c * a - si * b, sea + h, z + si * a + c * b], dk = [.05, .06, .11];
  const put = (p, t, l, w, col, k = kind) => L.add(p[0], p[1], p[2], c * t[0] - si * t[2], t[1], si * t[0] + c * t[2], l * s, w * s, col, k);
  const nh = Math.round(n * .22), ns = Math.round(n * .5), nr = n - nh - ns - 6;
  for (let i = 0; i < nh; i++) { const a = r() * 2 - 1, h = r(), w = .16 * (1 - a * a * .9) * (h * .5 + .5), sd = r() < .5 ? -1 : 1, sheer = .05 * a * a; put(at(a * .62 * s, sd * w * s, (h * .19 + sheer) * s), [1, .16 * a, 0], .11, .024, jit(r, mix3(mix3(hull, dk, .55 - .4 * h), sail, h > .86 ? .55 : 0), .14)); }
  for (let i = 0; i < 4; i++) put(at(.02 * s, 0, (.25 + i * .36) * s), [0, 1, .0], .2, .012, dk);
  for (let i = 0; i < 2; i++) put(at((-.25 + i * .02) * s, 0, .30 * s), [1, .02, 0], .3, .011, dk);
  for (let i = 0; i < ns; i++) { // main sail and jib, a little belly in the wind
    const jib = i % 3 === 0; let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const X = jib ? .06 + a * .50 : -.01 - a * .52, Y = jib ? .24 + b * .88 : .32 + b * 1.10, belly = Math.sin(Math.min(1, a + b * .5) * 3.1) * .1, sh = clamp(.35 + .8 * (jib ? 1 - a : a) - b * .25 + (r() - .5) * .3);
    put(at(X * s, belly * s, Y * s), [jib ? -.5 : .42, 1, 0], .085, .026, jit(r, mix3(mix3(sail, PALm, .35 + .3 * (1 - lit)), sail, sh * lit + (1 - lit) * .2 * sh), .07));
  }
  for (let i = 0; i < nr; i++) { const d = r(), hh = d * 1.35 * s, a = (r() - .5) * (1.05 - d * .6); const col = d < .16 ? mix3(hull, dk, .5) : mix3(sail, [.12, .22, .32], .45 + .4 * d); const w = [x + c * a * s * .6, sea + .012, z + si * a * s * .6 - Math.sign(z + 4 || 1) * 0]; L.add(w[0], w[1] + .002 * i / nr, w[2] + hh * .55 * (kind === 6 ? 1 : 1) * (z > 0 ? -1 : 1), 1, 0, .05, .10 * s, .016 * s, jit(r, col, .12), 1); }
}
const PALm = [.62, .30, .24];
function house(L, r, x, y, z, w, d, h, wall, roof, n) {
  const sh = mix3(wall, [.20, .24, .36], .55), q = Math.round(n * .3);
  patch(L, r, [x - w / 2, y, z + d / 2], [0, h, 0], [w, 0, 0], q, h * .3, w * .11, (a, b) => mix3(wall, [1, .78, .5], a * .35), 0, .07);
  patch(L, r, [x + w / 2, y, z + d / 2], [0, h, 0], [0, 0, -d], q * .5, h * .3, d * .13, sh, 0, .08); patch(L, r, [x - w / 2, y, z + d / 2], [0, h, 0], [0, 0, -d], q * .5, h * .3, d * .13, mix3(sh, wall, .5), 0, .08);
  patch(L, r, [x - w * .58, y + h, z + d * .58], [w * 1.16, 0, 0], [0, h * .42, -d * .6], q * .9, w * .24, h * .055, (a, b) => mix3(roof, [.98, .60, .32], b * .5), 0, .12);
  for (let i = 0; i < 5; i++) { const X = x + (((i % 3) + .5) / 3 - .5) * w * .8, Y = y + h * (i > 2 ? .72 : .36), lamp = r() < .28; L.add(X, Y, z + d / 2 + .012, 0, 1, 0, h * .1, w * .045, lamp ? [1, .82, .45] : [.13, .17, .29], lamp ? 4 : 0); }
}
export function harbor() {
  if (H1) return H1; const L = new Layout(), r = seeded(8), p = DUSK, S = SEA;
  const bill = (x, y, z, l, w, c, k) => L.add(x, y, z, 1, 0, 0, l, w, c, k);
  /* sky: long strokes that follow one wind */
  const R = 80;
  const skyStroke = i => {
    const near = r() < .55, az = near ? Math.atan2(p.sun[0], p.sun[2]) + (r() + r() - 1) * 1.5 : r() * 6.2832, el = Math.pow(r(), 1.35) * 1.25 + .004, d = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    const f = fbm(az * 1.6 + 3, el * 5.5), cl = st(.50, .66, fbm(az * 2.6 + el * 1.2, el * 9 + 4)), an = (f - .5) * 2.1 + .10; let c = skyCol(p, d);
    const sunny = st(-.2, 1, (d[0] * p.sun[0] + d[2] * p.sun[2]) / Math.cos(el)); c = mix3(c, mix3(hex('#54688A'), hex('#FF9A52'), sunny * (1 - st(.18, .7, el))), cl * .62); if (cl > .4 && r() < .3) c = mix3(c, mix3([.80, .62, .58], [1, .86, .58], sunny), .6);
    const t = [Math.cos(az) * Math.cos(an), Math.sin(an) * Math.cos(el), -Math.sin(az) * Math.cos(an)], sz = .7 + r() * .8, big = r() < .16 ? 1.5 : 1;
    const l = (2.7 + 2.2 * r()) * sz * big, w = (.42 + .34 * r()) * sz * big; c = jit(r, c, .075, .035); if (i % 5 < 3 || big > 1) L.add(d[0] * R, d[1] * R + S, d[2] * R, t[0], t[1], t[2], l, w, c, 2);
  }; for (let i = 0; i < 13500; i++) skyStroke(i);
  /* the sun: rings of short thick strokes */
  { const s = p.sun, u = norm([s[2], 0, -s[0]]), v = [-u[2] * s[1], Math.hypot(s[0], s[2]), u[0] * s[1]]; for (let i = 0; i < 520; i++) { const q = Math.sqrt(r()) * 6.1, a = r() * 6.283, x = Math.cos(a) * q, y = Math.sin(a) * q, k = q / 6.1, RR = R * .96; L.add(s[0] * RR + u[0] * x + v[0] * y, s[1] * RR + v[1] * y + S * .5, s[2] * RR + u[2] * x + v[2] * y, u[0] * -Math.sin(a) + v[0] * Math.cos(a), v[1] * Math.cos(a) + .2, u[2] * -Math.sin(a) + v[2] * Math.cos(a), 1.25, .42, jit(r, mix3([1.0, .97, .80], [1, .80, .42], k * k * k), .03, .02), 0); } }
  /* far land on both sides of the sunset, and all round */
  const land = i => { const az = r() * 6.2832 - 3.1416, saz = Math.atan2(p.sun[0], p.sun[2]), da = Math.atan2(Math.sin(az - saz), Math.cos(az - saz)); const h0 = (2.2 + 7.5 * fbm(az * 3 + 9, 2)) * st(.16, .75, Math.abs(da + .05)) * (Math.abs(da) > 2 ? 1.25 : 1); if (h0 < .3) return; const h = r(), D = 58 + 9 * r(), f = 1 - .16 * h; const lit = da > 0 ? 0 : 0; const c = mix3(mix3(hex('#22314F'), hex('#7E4B45'), st(1.6, .1, Math.abs(da)) * .8), hex('#5F6B4A'), .35 * r() * st(.5, 1.6, Math.abs(da))); L.add(Math.sin(az) * D * f, S + h * h0, Math.cos(az) * D * f, Math.cos(az), (fbm(az * 7, h * 4) - .5) * 1.4, -Math.sin(az), 1.5, .34, jit(r, mix3(c, [.78, .46, .34], h > .85 ? .3 : 0), .12), 0); }; for (let i = 0; i < 4200; i++) land(i);
  /* sea: seen from the last place of the opening, so many strokes near and few far */
  const cx = .78, cz = -4.8, cy = -.45;
  const wave = i => {
    const q = Math.pow(r(), .82), D = .9 * Math.exp(q * 4.35), front = r() < .62, az = front ? (r() + r() - 1) * 1.15 : r() * 6.2832, x = cx + Math.sin(az) * D, z = cz + Math.cos(az) * D; if (z < -7.6 && x < 7) return;
    const d = norm([x - cx, S - cy, z - cz]), up = [d[0], -d[1], d[2]]; let c = mix3(skyCol(p, norm([up[0], up[1] + .10 + r() * .16, up[2]])), mix3(p.sea2, [.07, .15, .27], .4), clamp(.40 + .5 * -d[1] * 2.6 + (fbm(x * .9 / (1 + D * .1), z * 2.2 / (1 + D * .1)) - .5) * 1.0));
    const saz = Math.atan2(p.sun[0], p.sun[2]), da = Math.atan2(Math.sin(az - saz), Math.cos(az - saz)), path = Math.exp(-((da * (4.2 - 1.4 * q)) ** 2)) * (.30 + .6 * r()); const glit = r() < path; if (glit) c = mix3([1, .62, .28], [1, .93, .68], r());
    // the dark picture lies on the water too
const hx = x - d[0] / d[2] * z, hy = S + d[1] / d[2] * z, inR = z < 0 && d[2] > .05 && Math.abs(hx) < 1.8 + (r() - .5) * .25 && hy < 1.2 && hy > -1.25; if (inR) c = mix3(c, [.045, .07, .14], glit ? .55 : .84);
    c = mix3(c, [.055, .10, .19], .72 * (1 - st(1.6, 3.4, D)) * (glit ? .75 : 1)); const sz = Math.min(D, 26) * (.8 + .5 * r()); L.add(x, S + r() * .008, z, Math.cos(az), 0, -Math.sin(az), sz * (glit ? .030 : .055), sz * (glit ? .0062 : .0085), jit(r, c, .09, .03), 1);
  }; for (let i = 0; i < 20500; i++) wave(i);
  /* the town on the hill, in the last sun */
  const hill = (x, z) => st(-7.8, -19, z) * (3.6 + 2.6 * fbm(x * .22 + 1, z * .2)) * st(8.5, -2.5, x) + .12;
  const slope = i => { const x = -19 + 28 * r(), z = -7.9 - 15 * Math.pow(r(), .8), y = hill(x, z); if (y < .13 && x > 5) return; const n = fbm(x * .8, z * .8), lit = r(); let c = mix3(hex('#4D5A33'), hex('#8E8A48'), n); c = mix3(c, lit < .4 ? hex('#D98A4A') : [.16, .20, .24], lit < .4 ? .55 : .35 * r()); L.add(x, S + y + r() * .2, z, .5 + r(), .5 + (r() - .3) * 1.2, .2, .22, .062, jit(r, c, .13), 5); }; for (let i = 0; i < 8200; i++) slope(i);
  const hs = []; for (let k = 0; k < 900 && hs.length < 150; k++) { const x = -15 + 19.5 * r(), z = -8.3 - 10.5 * Math.pow(r(), 1.3), w = .62 + r() * .5; if (hs.some(q => Math.abs(q[0] - x) < (q[2] + w) * .52 && Math.abs(q[1] - z) < .75)) continue; const y = hill(x, z); if (y < .12) continue; hs.push([x, z, w, y]); }
  const walls = ['#F3CE97', '#E9B07A', '#F6DDB4', '#D98E63', '#E8C2A0', '#C9A58E'].map(hex), roofs = ['#CF6A3B', '#B24E30', '#D9834C', '#8C4A3A'].map(hex);
  hs.forEach(([x, z, w, y], i) => house(L, r, x, S + y - .05, z, w, w * .8, .5 + r() * .55, walls[i % 6], roofs[(i * 3) % 4], 46));
  { // the bell tower
    house(L, r, -5.2, S + hill(-5.2, -12.2), -12.2, .8, .8, 2.5, walls[2], roofs[0], 170); }
  patch(L, r, [-16, S - .02, -7.75], [23, 0, 0], [0, .34, 0], 760, .3, .035, (a, b) => mix3([.30, .24, .26], [.90, .62, .42], b), 0, .14); // quay
  for (let i = 0; i < 640; i++) { const a = r(); L.add(4 + a * 7.5, S + .05 + r() * .32, -8.4 - a * 2.2 + (r() - .5) * .6, 1, (r() - .5) * .5, -.3, .2, .06, jit(r, mix3([.25, .24, .30], [.86, .58, .40], r() * .8), .1), 0); } // breakwater
  { const X = 11.2, Z = -10.6; for (let i = 0; i < 620; i++) { const h = r(), a = r() * 3.14, w = .34 * (1 - h * .38), band = Math.floor(h * 5) % 2; L.add(X + Math.cos(a) * w, S + .3 + h * 2.7, Z + Math.sin(a) * w, -Math.sin(a), .12, Math.cos(a) * .4, .13, .05, jit(r, mix3(band ? hex('#CF6A3B') : hex('#F7E6C8'), [.24, .26, .40], st(.2, -1, Math.cos(a)) * .7), .07), 0); } for (let i = 0; i < 90; i++) L.add(X + (r() - .5) * .36, S + 3.1 + r() * .3, Z + .1, 1, .1, 0, .09, .05, jit(r, [1, .86, .50], .06), 4); for (let i = 0; i < 60; i++) L.add(X + (r() - .5) * .5, S + 3.5 + r() * .16, Z + .1, 1, .1, 0, .12, .04, hex('#8C4A3A'), 0); }
  /* boats. The first one is the boat whose sail leaves the picture. */
  const cream = hex('#FBE8C4'), brick = hex('#D2683A'), sl = hex('#31607F');
  boat(L, r, -1.15, -5.6, 1.42, .28, cream, sl, 1150, 6);
  [[1.9, -6.4, .8, -.3, brick, sl], [-3.6, -6.9, .7, .1, brick, hex('#5B3A34')], [3.7, -7.3, .62, 2.9, cream, brick], [-6.2, -7.2, .66, .3, cream, sl], [.55, -7.2, .5, .2, cream, hex('#5B3A34')], [6.0, -6.6, .8, .5, cream, sl]].forEach(b => boat(L, r, ...b, 250));
  // against the sunset: small, dark, far below the frame
  [[-3.1, 3.0, .46, .5, [.93, .52, .30], [.10, .12, .2]], [-6.4, 9, .62, 2.7, [.80, .42, .28], [.09, .11, .2]], [3.9, 5.2, .52, .2, [.62, .36, .32], [.09, .11, .2]], [-13, 24, 1.3, .3, [.75, .40, .28], [.12, .12, .2]], [9.5, 17, 1.1, 2.8, [.46, .32, .36], [.08, .10, .19]], [-1.2, 34, 1.5, .3, [.9, .5, .3], [.2, .14, .18]]].forEach(b => boat(L, r, ...b, 190, 3, .35));
  /* someone in a rowing boat holds up a torch */
  rower(L, r, ROW[0], ROW[2]);
  /* gulls */
  [[-2.2, 1.35, 1.2], [2.9, .95, .6], [-3.4, .55, -.5], [3.4, 2.0, 3.5], [-4.8, 2.4, 5], [1.3, 1.75, -.7], [-1.0, 1.0, -4.8], [1.4, 1.5, -5.6], [-3.0, 2.0, -7], [5, 3, 7]].forEach(([x, y, z], i) => { const s = .10 + .035 * (i % 3); for (const d of [-1, 1]) for (let k = 0; k < 3; k++) L.add(x + d * s * (.45 + k * .42), y + s * (.20 + (k > 1 ? -.08 : .06 * k)), z, d, .55 - .5 * k, 0, s * .42, s * .13, k ? [.98, .93, .84] : [.86, .82, .80], 40 + i); L.add(x, y, z, 1, -.1, 0, s * .4, s * .15, [.99, .95, .88], 40 + i); });
  /* whatever is left: soft veils low over the far water */
  const veil = () => { const az = Math.atan2(p.sun[0], p.sun[2]) + (r() + r() - 1) * 2.4, D = 46 + 20 * r(), el = r() * r() * .10; const d = [Math.sin(az), el, Math.cos(az)]; L.add(d[0] * D, S + el * D + .05, d[2] * D, Math.cos(az), 0, -Math.sin(az), 1.6, .16, jit(r, mix3(skyCol(p, norm(d)), [.30, .34, .46], .25 * r()), .06), 2); }; while (L.i < N - 4800) veil();
  H1 = L.sort([0, .1, 3], [0, 0, 0], 40); return H1;
}
export const ROW = [.44, SEA + .52, -.95];
function rower(L, r, x, z) {
  const dk = [.035, .05, .10], rim = [.96, .60, .32], S = SEA, k = 1.0, P = (a, b, c, tx, ty, l, w, col) => L.add(x + a * k, S + b * k, z + c * k, tx, ty, 0, l * k, w * k, col, 6);
  for (let i = 0; i < 150; i++) { const a = r() * 2 - 1, h = r(), y = .02 + h * .115 + .055 * a * a; P(a * .42 * (.82 + .2 * h), y, (r() - .5) * .14 * (1 - a * a), 1, .2 * a, .075, .014, jit(r, h > .84 ? mix3(rim, dk, .25) : mix3(dk, [.16, .20, .30], r() * .8), .1)); }
  const body = [[.03, .13, .0, .20, 1, .11, .034], [.0, .24, 0, .06, 1, .10, .042], [-.012, .34, 0, .1, 1, .07, .036], [.05, .15, 0, .7, .5, .07, .026], [-.005, .445, 0, .2, 1, .036, .030], [-.005, .47, 0, 1, .05, .040, .018]];
  body.forEach(([a, b, c, tx, ty, l, w]) => { for (let i = 0; i < 6; i++) P(a + (r() - .5) * .016, b + (r() - .5) * .02, c + r() * .01, tx, ty, l, w * (.6 + .5 * r()), jit(r, dk, .3)); P(a - w * .75, b, c - .01, tx, ty, l * .7, w * .22, rim); });
  for (let i = 0; i < 6; i++) { P(-.055, .385 + r() * .01, -.01, -1, .72, .062, .015, dk); P(-.115, .435 + r() * .008, -.01, -1, .85, .034, .013, dk); } // the arm
  for (let i = 0; i < 5; i++) P(-.150, .467, -.01, -1, .8, .022, .012, [.55, .48, .38]); for (let i = 0; i < 4; i++) P(-.172, .487, -.01, .7, 1, .012, .012, [1, .96, .78]);
  P(.30, .13, .05, -1, .42, .28, .007, [.10, .08, .09]); P(.30, .13, .05, -1, .42, .28, .005, rim);
  for (let i = 0; i < 90; i++) { const d = r(); L.add(x + (r() - .5) * .8 * (1 - d * .5), S + .013, z - d * .55, 1, 0, 0, .085, .012, jit(r, mix3(dk, [.10, .16, .26], d), .2), 1); }
}
