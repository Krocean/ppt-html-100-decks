/* world.js : where everything stands. One world, nine places; the camera only ever travels. */
import { neuron, plant, placer, flat, sorted, colonize, finish, strokesOf } from './grow.js';
import { seeded, mix } from './stage.js';
import { write, wants, extent } from './hand.js';
import { F } from './engine.js';
/** strokes in picture px at depth Z in front of a camera at (cx,cy,cz) that looks along -z -> world strokes */
export function hang(S, cam, Z, id = 0) { const k = Z / F; return S.map(s => [cam[0] + (s[0] - 640) * k, cam[1] + (360 - s[1]) * k, cam[2] - Z, s[3] * k, cam[0] + (s[4] - 640) * k, cam[1] + (360 - s[5]) * k, cam[2] - Z, s[7] * k, s[8] * k, s[9] * k, s[10] || id, s[11]]); }
/** a smooth curve through points [x,y,z,r] as strokes; d starts at d0 */
export function curve(pts, n, d0 = 0, id = 0, wob = 0, seed = 1) {
  const out = [], rnd = seeded(seed); let p = null, d = d0; const at = (i, u) => { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 1)], e = pts[Math.min(pts.length - 1, i + 2)]; return b.map((_, k) => { const p0 = a[k], p1 = b[k], p2 = c[k], p3 = e[k]; return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); }); };
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < n; k++) { const q = at(i, k / n); if (wob) { q[0] += (rnd() - .5) * wob; q[1] += (rnd() - .5) * wob; } if (p) { const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); out.push([p[0], p[1], p[2], p[3], q[0], q[1], q[2], q[3], d, d + L, id, rnd()]); d += L; } p = q; }
  const q = pts[pts.length - 1], L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); out.push([p[0], p[1], p[2], p[3], q[0], q[1], q[2], q[3], d, d + L, id, .5]); out.end = d + L; return out;
}
/** opening: false leaves out the thicket, which only the opening shows */
export function forest(opening = true) {
  const rnd = seeded(77), kinds = [[3, 'pyramid'], [5, 'star'], [8, 'fan'], [11, 'pyramid'], [33, 'fan'], [41, 'pyramid'], [52, 'star']], types = [];
  const N = [], add = (layer, n, x, y, z, s, o = {}) => N.push({ layer, n, x, y, z, s, id: N.length, turn: (rnd() - .5) * .7, flip: rnd() < .5, ...o });
  // the first cell: the drop of ink. It stands in the thicket, and its axon will write the sentence
  add('thicket', 5, -1.5, -.6, 9, 1, { turn: 0, flip: false });
  [[0, -7.6, -2.4, 6.5, 1.15], [4, 4.6, -4.6, 7.5, 1.2], [3, 8.6, -1.6, 9, 1.1], [1, -6, 5.2, 8.5, 1.1], [1, 5.6, 5.6, 6.6, 1.05], [2, -11.5, -5, 9.5, 1.25], [5, 12.4, -4.4, 7, 1.2], [6, 1.4, 7.4, 8, .95], [3, -4.4, -8.6, 9.5, 1.1], [0, 2.4, -9.2, 10.5, 1.1], [1, 11.4, 5.4, 9.8, 1.05], [2, -13, 3.4, 7.4, 1.1]].forEach(p => add('thicket', p[0], p[1], p[2], p[3], p[4]));
  // the frame of the clearing
  add('near', 5, -4.45, -2.15, -8, 1.12, { turn: .1, flip: false }); // the cell that speaks
  [[4, -9.6, -3.9, -11.5, 1.02, { turn: .2 }], [2, 5.35, -3.2, -8.2, 1.05, { turn: -.15 }], [5, 9.2, -4.2, -11.2, .98, { turn: -.2 }], [6, -6.6, 5.2, -9.6, .55], [3, -6.9, -6.6, -9.4, .62]].forEach(p => add('near', p[0], p[1], p[2], p[3], p[4], p[5]));
  // the cell that is woken by the last stroke of the sentence
  add('near', 1, 5.3, 2.72, -9, .92, { turn: 0, flip: false, burn: true }); const burn = N.length - 1;
  [[2, -14.5, -6, -19, 1.25], [0, -9.2, -8, -17, 1.0], [5, 13.2, -7, -18, 1.25], [3, 8.4, -9, -16.5, .95], [1, -13, 8.2, -20, 1.1], [6, 13.5, 8.6, -19, 1.1], [4, 19, -7, -24, 1.4], [3, -20, -7, -25, 1.45]].forEach(p => add('mid', p[0], p[1], p[2], p[3], p[4]));
  for (let i = 0; i < 26; i++) { const z = -30 - rnd() * 34, w = -z * .78, x = (i / 25 * 2 - 1) * w + (rnd() - .5) * 6; add('far', i % 5 === 0 ? 1 : [0, 2, 3, 4, 5][i % 5], x, -9.5 - rnd() * 3 + z * -.02, z, 1.15 + rnd() * .75, { min: .012 * -z / 40 }); }
  // the cells around the clearing grow anew, each for its own place: their branches give way to the sentence
  N.forEach((p, i) => { if (p.layer !== 'near' && p.layer !== 'mid') return; const w = placer(p), [sd, k] = kinds[p.n]; p.n = 7 + i; types[p.n] = neuron(sd + i * 7, k, { axon: p.burn ? .6 : 9, avoid: (x, y, z) => { const q = w(x, y, z), X = 640 + q[0] * F / -q[2], Y = 360 - q[1] * F / -q[2]; if (p.burn) return (Y > 196 + Math.max(0, 1180 - X) * -.03 && X < 1236) || X < 610 || Y > 520; return (X > 262 && X < 640 && Y > -30 && Y < 220) || (X > 150 && X < 1262 && Y > 180 && Y < 470) || (X > 262 && X < 1130 && Y > 440 && Y < 712) || (p.layer === 'near' && X > 640 && Y < 300); } }); });
  N.forEach(p => { if (p.layer === 'thicket' && !opening) { p.max = 0; return; } if (!types[p.n]) types[p.n] = neuron(...kinds[p.n], p.n === 5 ? { rich: 1.25 } : p.n === 6 ? { rich: .8 } : {}); p.max = types[p.n].max * p.s; });
  const layer = k => plant(types, N.filter(p => p.layer === k));
  return { N, burn, thicket: opening ? layer('thicket') : null, near: layer('near'), mid: layer('mid'), far: layer('far') };
}
const LINE1 = '좋아요,', LINE2 = '할 말이 많아요', LINE3 = 'Okay, I have a lot to say.';
/** a page without the sentences of plate 1: only their letters keep their places on the sheet */
export const noSentence = () => { wants(LINE1, 172); wants(LINE2, 254); wants(LINE3, 84); };
/** the axon of the first cell that turns into the sentence, and the last flick of the brush that runs on into another cell.
 * d is one long way: axon 0..d0, first line ..d1, (a breath) second line ..d2, flick ..end */
export function sentence(target) {
  const Z = 12, k = Z / F, a = write(LINE1, { size: 172, x: 338, y: 12, track: -.04 }), b = write(LINE2, { size: 254, x: 194, y: 182, track: -.055, space: .125 });
  const f = a.S[0], X = (f[0] - 640) * k, Y = (360 - f[1]) * k, q = (x, y, Z, r) => [(x - 640) * Z / F, (360 - y) * Z / F, -Z, r];
  const ax = curve([[-1.5, -.95, 9, .05], [-1.75, -2.3, 6.5, .05], [-2.5, -2.9, 2, .05], q(20, 800, 5.5, .05), q(92, 690, 7, .06), q(146, 596, 8, .085), q(176, 500, 8.7, .05), q(172, 400, 9.4, .04), q(160, 280, 10.2, .036), q(186, 150, 11, .034), q(244, 66, 11.6, .036), q(f[0] - 26, f[1] + 2, 12, .05), [X, Y, -Z, f[3] * k]], 20, 0, 0, .006, 5);
  const d0 = ax.end, d1 = d0 + a.len * k + .4, d2 = d1 + b.len * k, e = b.end, t = target;
  const to = [640 + t.x * F / -t.z, 360 - t.y * F / -t.z], ty = u => mix(e[1], to[1], u); // the flick
  const tail = curve([q(e[0] - 30, e[1] + 9, 12, .022), q(e[0] + 20, ty(.05), 11.9, .036), q(1254, ty(.24), 11.5, .026), q(1266, ty(.52), 10.8, .017), q(1240, ty(.80), 10, .016), q(to[0] + 22, ty(.97), -t.z + .1, .022), q(to[0], to[1], -t.z, .03)], 14, d2, 0, 0, 9);
  return { axon: flat(ax), tail: flat(tail), G: [...a.G.map(g => [...g.slice(0, 4), g[4] + d0 / k, g[5] + d0 / k]), ...b.G.map(g => [...g.slice(0, 4), g[4] + d1 / k, g[5] + d1 / k])], d0, d1, d2, end: tail.end, box: [extent(a.G), extent(b.G)] };
}
export { flat };
export function english() { const o = write(LINE3, { size: 84, x: 294, y: 460, track: 0, space: .2 }); return { G: o.G, len: o.len * 12 / F, w: o.w }; }

/* ---------- plates 2 to 9 stand in one plane, far behind the forest ---------- */
export const K = 12 / F, C2 = [0, 0, -80], C6 = [960, 1108], C7 = [711, 607], Z7 = 1.5, MAG = 8, S8X = 1500; // C6, C7: which point of plate 5 (6) lies in the middle of plate 6 (7)
/** picture px of plate 2..5 -> world */
export const p5 = (x, y, z = 0) => [C2[0] + (x - 640) * K, C2[1] + (360 - y) * K, C2[2] - 12 + z * K];
/** plate 6 hangs upside down in the world: the camera rolls over on the way */
export const p6 = (x, y, z = 0) => p5(C6[0] - (x - 640), C6[1] - (y - 360), z);
/** plate 7 is a corner of plate 6, eight times closer; plate 8 lies beside it */
export const p7 = (x, y) => p6(C7[0] + (x - 640) / MAG, C7[1] + (y - 360) / MAG);
export const cam6 = [C2[0] + (C6[0] - 640) * K, C2[1] + (360 - C6[1]) * K, C2[2]];
export const cam7 = (() => { const p = p7(640, 360); return [p[0], p[1], p[2] + Z7]; })();
export const cam8 = (() => { const p = p7(640 + S8X, 360); return [p[0], p[1], p[2] + Z7]; })();
/** px strokes [ax,ay,az,ra,bx,by,bz,rb,da,db,id,seed] -> world by one of the maps above; k = world units per px */
export const lay = (S, map, k = K) => S.map(s => { const a = map(s[0], s[1], s[2]), b = map(s[4], s[5], s[6]); return [a[0], a[1], a[2], s[3] * k, b[0], b[1], b[2], s[7] * k, s[8] * k, s[9] * k, s[10] || 0, s[11] ?? .5]; });
const line = (pts, r, d = 0, id = 0) => { const o = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const ra = Array.isArray(r) ? r[i - 1] : r, rb = Array.isArray(r) ? r[i] : r; o.push([a[0], a[1], a[2] || 0, ra, b[0], b[1], b[2] || 0, rb, d, d + L, id, (i * .618) % 1]); d += L; } return o; };
const dot = (x, y, r, d = 0) => [x, y, 0, r, x + .3, y, 0, r, d, d + .01, 0, .5];

/** plate 5: three depths. Everything in px of plate 5 */
export const LAYERS = { skull: 262, membrane: 322, brain: 404, floor: 830 };
export function section() {
  const wv = (x, s = 1) => 9 * Math.sin(x * .0052 + .6) * s; const G = {}, E = [];
  // a. a patch on the outside of the membrane
  { const S = [], y = x => LAYERS.membrane - 13 + wv(x, .8), P = []; for (let x = 326; x <= 476; x += 6) P.push([x, y(x)]); S.push(...line(P, 6)); const w = []; for (let i = 0; i <= 30; i++) { const u = i / 30; w.push([330 - 44 * Math.sin(u * 3.1) + 26 * u, y(330) - u * 150 + 5 * Math.sin(u * 12)]); } S.push(...line(w, 1.5)); G.a = S; const e = []; for (let i = 0; i < 8; i++) { const x = 340 + i * 17.2; e.push(dot(x, y(x) - 1, 5.2, i)); } E.push(e); }
  // b. a mesh tube inside a vein
  { const S = [], cy = x => 366 + wv(x) + 4 * Math.sin(x * .02), V = [], V2 = []; for (let x = 540; x <= 850; x += 8) { const pinch = 23 + 2.5 * Math.sin(x * .031); V.push([x, cy(x) - pinch]); V2.push([x, cy(x) + pinch]); } S.push(...line(V, 2.6), ...line(V2, 2.6)); for (let j = 0; j < 4; j++) { const Z = []; for (let i = 0; i <= 16; i++) { const x = 636 + i * 8; Z.push([x, cy(x) + Math.sin(i * Math.PI / 2 + j * Math.PI / 2) * 18]); } S.push(...line(Z, 1.15)); } const w = []; for (let x = 764; x <= 850; x += 6) w.push([x, cy(x) + 5 * Math.sin(x * .05)]); S.push(...line(w, 1.6)); G.b = S; const e = []; for (let i = 0; i < 16; i++) { const x = 640 + i * 8; e.push(dot(x, cy(x) + (i % 2 ? 11 : -11), 3.7, i)); } E.push(e); }
  // c. into the brain : three different instruments, drawn one at a time
  const y0 = LAYERS.brain, rnd = seeded(4);
  // 256: four plates of 8 x 8 needles, seen from above at a slant. One electrode sits at the tip of each needle, nowhere else
  { const S = [], e = []; for (let m = 0; m < 4; m++) { const x0 = 872 + m * 90, y1 = y0 - 14, P = (i, j) => [x0 + i * 8.3 + j * 2.6, y1 + j * 7.4]; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const [x, y] = P(i, j); S.push(...line([[x, y + 4], [x, y + 66 + 22 * j / 7]], [.95, .45])); e.push(dot(x, y + 68 + 22 * j / 7, 2.35, i)); } const c = [P(-.7, -.8), P(7.7, -.8), P(7.7, 7.7), P(-.7, 7.7), P(-.7, -.8)]; S.push(...line(c, 1.9)); for (let j = 0; j < 8; j++) S.push(...line([P(-.6, j), P(7.6, j)], .8)); } G.c2 = S; E.push(e); }
  // 421 thin wires from one block, one electrode at the end of each
  { const S = [], e = [], nx = 28, P = (i, j) => [874 + i * 10.6 + j * 3.2, y0 - 18 + j * 5.2], tip = (i, j) => [874 + i * 10.6 + j * 3.2, y0 + 78 + j * 8.6 + 4 * hashy(i * 3 + j * 71)]; for (let n = 0; n < 421; n++) { const j = Math.floor(n / nx), i = n % nx, a = P(i, j), b = tip(i, j); S.push(...line([a, b], [.62, .34])); e.push(dot(b[0], b[1] + 1, 2.2, i)); } const c = [P(-.8, -1), P(nx - .2, -1), P(nx - .2, 15), P(-.8, 15), P(-.8, -1)]; S.push(...line(c, 2.3)); for (let j = 0; j < 15; j++) S.push(...line([P(-.7, j), P(nx - .3, j)], .7)); G.c3 = S; E.push(e); }
  { const S = [], e = []; S.push(...line([[1022, 236], [1094, 236]], 15)); for (let k = 0; k < 64; k++) { const x = 868 + k * 5.6, t = y0 + 158 + 86 * hashy(k), top = 1022 + k * 1.12; const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, v = Math.min(1, u * 2.1), s = v * v * (3 - 2 * v); P.push([top + (x - top) * s + 1.5 * Math.sin(u * 9 + k), 246 + (t - 246) * u]); } S.push(...line(P, P.map((_, i) => i < 7 ? .62 : .32))); for (let j = 0; j < 16; j++) { const u = .985 - (j + (k % 2) * .5) * .0272, i = Math.min(13, Math.floor(u * 14)), f = u * 14 - i; e.push(dot(P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, 1.65, 16 - j)); } } G.c4 = S; E.push(e); }
  // the shaft goes on down: on the next plate it is the trunk of a tree
  return { G, E };
}
const hashy = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** plate 6: one tree, three limbs, and a dead twig that nobody mentions yet. px of plate 6 */
const U = 60, BX = 660, BY = 700, t6 = ({ a, n }) => { const o = new Float64Array(n * 11); for (let i = 0; i < n * 11; i += 11) { for (let e = i; e < i + 8; e += 4) { o[e] = BX + a[e] * U; o[e + 1] = BY - a[e + 1] * U; o[e + 2] = a[e + 2] * U; o[e + 3] = a[e + 3] * U; } o[i + 8] = a[i + 8] * U; o[i + 9] = a[i + 9] * U; o[i + 10] = a[i + 10]; } return { a: o, n }; };
/** the strokes of a tree, sorted, by one of the maps above (like lay) */
export function hangTree({ a, n }, map, k = K) { const f = new Float32Array(n * 12), r = new Float64Array(n); for (let i = 0, o = 0, u = 0; i < n; i++, o += 11, u += 12) { r[i] = Math.max(a[o + 3], a[o + 7]) * k; for (let e = 0; e < 8; e += 4) { const p = map(a[o + e], a[o + e + 1], a[o + e + 2]); f[u + e] = p[0]; f[u + e + 1] = p[1]; f[u + e + 2] = p[2]; f[u + e + 3] = a[o + e + 3] * k; } f[u + 8] = a[o + 8] * k; f[u + 9] = a[o + 9] * k; f[u + 11] = a[o + 10]; } return sorted(f, n, r); }

function limb(seed, route, clouds, o) {
  const rnd = seeded(seed), food = []; for (const c of clouds) for (let i = 0; i < c[4]; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); food.push(c[0] + Math.cos(a) * r * c[2], c[1] + Math.sin(a) * r * c[3], (rnd() - .5) * 1.2); }
  const T = finish(colonize([route], new Float32Array(food), { step: .13, reach: 1.5, kill: .25, rnd, nodes: 2200, ...o.col }), { tip: .0135, rmax: .34, pipe: 1.95, smooth: 2, ...o.fin }); if (o.base) for (let i = 0; i < T.route; i++) T.R[i] = Math.max(T.R[i], i ? o.base * Math.max(0, 1 - T.D[i] / o.baseLen) : o.base);
  return t6(strokesOf(T, { spines: o.spines ?? .3, spineR: .04, spineFrom: 3, spineL: .055, tip: .0135 }, rnd));
}
/** limbs: false leaves the three limbs out and keeps the dead twig */
export function tree(limbs = true) {
  const trunk = [[.02, .8, 0], [-.06, 1.7, 0], [.05, 2.6, 0]];
  const a = limbs && limb(7, [...trunk, [-.7, 3.4, 0], [-2.0, 4.4, 0], [-3.4, 5.1, 0], [-4.75, 6.1, .1]], [[-2.4, 6.0, 1.4, .9, 70], [-3.7, 4.75, .9, .35, 30], [-1.4, 4.9, .8, .6, 20]], { base: .3, baseLen: 9.5 });
  const b = limbs && limb(19, [...trunk, [.12, 3.6, 0], [-.1, 4.9, 0], [.25, 6.0, 0]], [[.5, 8.9, 3.0, 2.6, 520], [.2, 6.8, 2.3, 1.1, 130]], { base: .3, baseLen: 10 });
  const c = limbs && limb(23, [...trunk, [.9, 3.2, 0], [2.0, 3.8, 0], [3.2, 4.0, 0], [4.3, 4.6, 0]], [[3.3, 5.1, .7, .4, 26], [2.4, 4.9, .8, .5, 30]], { base: .3, baseLen: 11, spines: .1 });
  // the dead twig: drawn finer, because the next plate looks at it from eight times closer
  const rnd = seeded(5), food = []; const cl = [[1.62, 1.32, .52, .46, 210], [1.15, 1.42, .42, .3, 60], [1.35, .84, .4, .2, 45], [.82, 1.28, .2, .18, 14]]; for (const q of cl) for (let i = 0; i < q[4]; i++) { const w = rnd() * 6.283, r = Math.sqrt(rnd()); food.push(q[0] + Math.cos(w) * r * q[2], q[1] + Math.sin(w) * r * q[3], (rnd() - .5) * .12); }
  const T = finish(colonize([[[.2, .62, 0], [.42, .82, 0], [.7, .90, 0], [.95, 1.04, 0], [1.12, 1.08, 0]]], new Float32Array(food), { step: .026, reach: .42, kill: .06, rnd, nodes: 2400 }), { tip: .0032, rmax: .06, pipe: 1.8, smooth: 3 });
  const twig = t6(strokesOf(T, { spines: .22, spineR: .012, spineFrom: .5, spineL: .014, tip: .0032 }, rnd)); let max = 0, tip = 0; const q = twig.a;
  for (let o = 0; o < twig.n * 11; o += 11) { if (q[o + 9] > max) max = q[o + 9]; if (q[o + 4] > q[tip + 4]) tip = o; } // tip: the end that points to the next plate
  return { a, b, c, twig, twigMax: max, tip: [q[tip + 4], q[tip + 5], q[tip + 9]] };
}
/** the flower: petals of px strokes. open 0..1 ; returns [{fill, lines}] back to front, in px of plate 6 */
export function flower(open, cx, cy, t, ax = [-.42, -.80, .43]) {
  const out = []; const n = Math.hypot(...ax), A = ax.map(v => v / n), up = [0, 0, 1]; let X = [A[1] * up[2] - A[2] * up[1], A[2] * up[0] - A[0] * up[2], A[0] * up[1] - A[1] * up[0]]; const m = Math.hypot(...X); X = X.map(v => v / m); const Y = [A[1] * X[2] - A[2] * X[1], A[2] * X[0] - A[0] * X[2], A[0] * X[1] - A[1] * X[0]];
  for (const [num, L, wid, tau0, tau1, off] of [[8, 112, 31, .22, 1.52, 0], [8, 94, 27, .16, 1.12, .39], [6, 70, 21, .10, .70, .2]]) for (let i = 0; i < num; i++) {
    const a = (i + off) / num * 6.2832 + off, R = [0, 1, 2].map(k => X[k] * Math.cos(a) + Y[k] * Math.sin(a)), Tn = [0, 1, 2].map(k => -X[k] * Math.sin(a) + Y[k] * Math.cos(a)), tau = tau0 + (tau1 - tau0) * open + .02 * Math.sin(t * .9 + i * 1.7);
    const at = (v, w) => { const ta = tau * (.55 + .62 * v) , r = L * v, s = Math.sin(ta) * r, c = Math.cos(ta) * r, W = wid * Math.pow(Math.sin(Math.PI * Math.pow(v, .72)), .75) * w * (.55 + .45 * open), cup = -Math.abs(w) * 9 * (1 - v * .4) * (1 - open * .5); return [0, 1, 2].map(k => [cx, cy, 0][k] + A[k] * (c - cup) + R[k] * s + Tn[k] * W); };
    const fill = [], lines = []; for (let q = 1; q <= 7; q++) { const v = q / 8, l = at(v, -.62), r = at(v, .62); fill.push([...l, 9, ...r, 9, 0, 1, 0, .5]); }
    for (const w of [-1, -.6, -.25, .12, .45, .75, 1]) { let p = null, e = Math.abs(w) === 1 ? 1 : .93 - .22 * hashy(i * 7 + w * 5), s0 = Math.abs(w) === 1 ? 0 : .10; for (let q = 0; q <= 9; q++) { const v = s0 + (e - s0) * q / 9, z = at(v, w); if (p) lines.push([...p, Math.abs(w) === 1 ? 1.9 : .8, ...z, Math.abs(w) === 1 ? 1.6 : .55, v * 100, v * 100 + 10, 0, .3 + .1 * w]); p = z; } }
    out.push({ z: at(.6, 0)[2], fill, lines });
  }
  out.sort((p, q) => p.z - q.z); const core = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 5 + 2.1 * i * (.4 + .6 * open) * .6, h = 34 + 12 * Math.cos(i); const b = [0, 1, 2].map(k => [cx, cy, 0][k] + A[k] * h + X[k] * Math.cos(a) * r + Y[k] * Math.sin(a) * r); core.push([cx, cy, 0, .9, ...b, .9, 0, 1, 0, .5], [...b, 3.4, b[0] + .2, b[1], b[2], 3.4, 1, 1, 0, .5]); }
  return { petals: out, core };
}
/** an arrow pointer drawn with a pen, tip at 0,0 */
export function arrow(x, y, s) { const P = [[0, 0], [0, 1], [.245, .79], [.41, 1.16], [.57, 1.09], [.41, .73], [.72, .72], [0, 0]].map(q => [x + q[0] * s, y + q[1] * s]); return line(P, 3.4); }
export { line, dot };
