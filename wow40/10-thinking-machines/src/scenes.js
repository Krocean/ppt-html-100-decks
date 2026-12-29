import * as THREE from 'three';
import { span, smooth, smoother, mix, clamp } from './stage.js';
export const TAU = Math.PI * 2, wrap = (x, m = 1) => ((x % m) + m) % m, FL = -1.32;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const E = new THREE.Euler(); export const qe = (x, y, z, o = 'YXZ') => new THREE.Quaternion().setFromEuler(E.set(x, y, z, o));

/* the big words, dot by dot */
export const SIGNS = [
  {},
  { lines: [{ t: '두 사람의 손이 모두', c: 'a' }, { t: '핸들 위에 있다', c: 'a' }], gap: 4 },
  { lines: [{ t: '자율성만 좇으면', c: 'r' }, { t: '사람은 구경꾼이 된다', c: 'a' }], gap: 4 },
  { lines: [{ t: '0.4초', c: 'a', k: 4 }] },
  { lines: [{ t: '가장 강하지는 않다', c: 'r', k: 2 }, { t: '그래도 당신 것이 될 수 있다', c: 'a' }], gap: 9, align: 'center' },
  { free: 1, lines: [{ t: '975개 가운데', c: 'r', v: .8, at: [0, 0] }, { t: '41개만', c: 'r', k: 4, at: [0, 16] }, { t: '깨어난다', c: 'r', k: 2, at: [148, 38] }] },
  { lines: [{ t: '전문가의 판단을', c: 'a' }, { t: '가중치에 새기다', c: 'a' }], gap: 4 },
  { lines: [{ t: '정렬을 한 회사가 정해도 되는가', c: 'a' }] },
  { lines: [{ t: '사람을 믿는 회사에서', c: 'a' }, { t: '네 사람이 떠났다', c: 'a' }], gap: 4 },
  { lines: [{ t: '오늘 당신이 직접 하는 일 가운데', c: 'a', v: .8 }, { t: '무엇이 판단력을 기르고 있나', c: 'a' }], gap: 5, align: 'center' },
  { free: 1, lines: [{ t: '594개 가운데', c: 'r', v: .8, at: [0, 0] }, { t: '17개만', c: 'r', k: 4, at: [0, 16] }, { t: '깨어난다', c: 'r', k: 2, at: [148, 38] }] },
  { lines: [{ t: '사람', c: 'a' }, { t: '번갈아', c: 'r' }, { t: '겹쳐', c: 'r' }], gap: 10, align: 'center' }
];

const board = () => ({ p: v3(), q: new THREE.Quaternion(), s: 1, body: 1, gain: 1, vis: 1 });
export const newF = () => ({ bd: Array.from({ length: 16 }, board), cam: { p: v3(), t: v3(), up: 0, fov: 40 }, foc: 1, ap: 0, gain: 1.35, rad: .36, att: 0, edge: 1, surf: .5, floor: 0, fl: FL, exp: 1, bloom: .16, vig: .9, par: .1, pale: .28, sign: null, so: [], pl: [] });
export const cube = (f, spin, tilt = 0, c = [0, 0, 0], s = 1) => { const q = qe(tilt, spin, 0); f.bd.forEach((o, b) => { o.p.set(0, 0, (b - 7.5) * .128 * s).applyQuaternion(q); o.p.x += c[0]; o.p.y += c[1]; o.p.z += c[2]; o.q.copy(q); o.s = s; }); return q; };
export const wheelAngle = S => { const w = S.user.w; return w ? w.a + w.v / 1.1 * (1 - Math.exp(-1.1 * Math.max(0, S.time - w.at))) : 0; };
export const wheelPush = S => { const w = S.user.w; return w && w.side !== undefined ? (w.held ? 1 : Math.exp(-1.1 * Math.max(0, S.time - w.at))) * Math.min(1, Math.abs(w.v) * .5 + (w.held ? .5 : 0)) : 0; };
export const spin2 = S => (S.user.s2 || 0) + S.time * mix(1.15, .16, S.user.k2 || 0);

export const SC = [];
/* the tandem: 128 lights wide, on a hill of 8.5 degrees. The same boards, near (scene 1) and far away (scene 9) */
const TILT = 8.5 * Math.PI / 180;
function tandem(f, c, s, yaw) { const q = qe(.02, yaw, 0).multiply(qe(0, 0, TILT)); f.bd.forEach((o, b) => { o.p.set((b % 2 ? 1 : -1) * s, 0, ((b >> 1) - 3.5) * .115 * s).applyQuaternion(q); o.p.x += c[0]; o.p.y += c[1]; o.p.z += c[2]; o.q.copy(q); o.s = s; }); return q; }
export const W1 = 1.9635; /* one turn of the cranks = two beats */
const C1 = [.432, -.082, 0], yaw1 = S => -.15 + Math.sin(S.time * .23) * .03;
export const hub = (S, side) => v3((side ? 37 : -37) / 32, -16 / 32, 0).applyQuaternion(qe(.02, yaw1(S), 0).multiply(qe(0, 0, TILT))).add(v3(...C1)).toArray();
SC[1] = S => {
  const f = newF(); tandem(f, C1, 1, yaw1(S));
  f.cam.p.set(0, 0, 4.695); f.cam.t.set(0, 0, 0); f.cam.fov = 35; f.foc = 4.42; f.ap = 13; f.att = .62; f.gain = 1.45; f.surf = .10; f.edge = .30;
  const pu = wheelPush(S), sd = S.user.w ? S.user.w.side : 0, adv = 2.2 * pu, a = wheelAngle(S) - S.time * W1 - adv / 13;
  f.pat = { pat: 1, U: [wrap(a, TAU), wrap(a, TAU), sd === 0 ? pu : 0, sd === 1 ? pu : 0], V: [0, 1, 1, adv], W: [1, 1, 9, 0], sg: 1, pad: 2 };
  f.sign = { X: 56, Y: 122, D: 3.60, px: 6.55, left: 1, body: .12, gain: 1.9 }; f.par = .07; f.pale = .85;
  return f;
};
SC[2] = S => {
  const f = newF(), k = S.user.k2 || 0, c = [1.80, .13, 0];
  cube(f, spin2(S), .10 + .03 * Math.sin(S.time * .5), c, .86);
  f.cam.p.set(0, -.62, 6.1); f.cam.t.set(0, .02, 0); f.cam.fov = 34; f.foc = 5.2; f.ap = 5; f.att = 1.05; f.gain = 1.5; f.surf = .22; f.floor = 1; f.par = .04;
  f.pat = { pat: 2, U: [0, k, 0, 0], sg: 2 };
  f.sign = { X: 66, Y: 130, D: 5, px: 5.7, left: 1, body: 0 };
  const b = .55 + .45 * Math.pow(.5 + .5 * Math.cos(S.time * TAU / 3.2), 2), u = smooth(k), p = [mix(-2.32, c[0], u), mix(FL + .42, c[1], u) + Math.sin(Math.PI * u) * .3, mix(.55, 0, u)];
  f.so = [{ p, r: .085 * (1 - .4 * smooth(span(k, .8, 1))), amb: b * 1.5, body: 1 }];
  f.pl = [[c[0], -.5, 0, 1.0, mix(1.6, .5, k), k * .9], [p[0], p[1] + .03, p[2], .05, 0, .16 * b]];
  return f;
};
export const cut3 = S => clamp(S.user.t3 ?? .4, .2, 1.4);
SC[3] = S => {
  const f = newF(), ph = 1.03, q = qe(0, ph, 0), d = v3(1, 0, 0).applyQuaternion(q);
  f.bd.forEach((o, b) => { o.p.set(-1.35, 0, -2.9).addScaledVector(d, b * 2.05); o.q.copy(q); });
  f.cam.p.set(0, .05, 0); f.cam.t.set(0, .05, -5); f.foc = 5.2; f.ap = 12; f.att = .022; f.gain = 1.5; f.par = .05; f.surf = .6; f.fl = -1.22; f.floor = .3;
  f.pat = { pat: 3, U: [cut3(S), wrap(S.time * .8, 3.9), 1.8, 0], sg: 3 };
  f.sign = { X: 690, Y: 118, D: 6, px: 3.3, left: 1, body: 0 };
  return f;
};
export const move4 = S => { const h = S.user.h4 || { d: 0, at: 0, on: false }, e = Math.max(0, S.time - h.at), V = 24; return h.on ? { d: h.d + V * .25 * (1 - Math.exp(-e * 4)), m: Math.exp(-e * 4) } : { d: h.d + V * e, m: h.at ? 1 - Math.exp(-e * 4) : 1 }; };
SC[4] = S => {
  const f = newF(), q = qe(-.03, .11 + .02 * Math.sin(S.time * .2), 0);
  f.bd.forEach((o, b) => { o.p.set((b % 4 - 1.5) * 2, ((b >> 2) - 1.5) * 2, 0).applyQuaternion(q); o.q.copy(q); });
  f.cam.p.set(.05, .06, 6.35); f.cam.t.set(.05, .06, 0); f.cam.fov = 35; f.foc = 6.3; f.ap = 16; f.gain = 1.5; f.edge = .5; f.par = .07;
  const m = move4(S); f.pat = { pat: 4, U: [wrap(m.d, 4096), m.m, 0, 0], sg: 4 };
  return f;
};
/* a dark sky of 975 lamps over our heads */
SC[5] = S => {
  const f = newF(), k = S.user.k5 || 0, q = qe(1.08, 0, 0);
  f.bd.forEach((o, b) => { o.p.set(b ? (b % 4 - 1.5) * .6 : 0, b ? -.5 : 0, b ? -1.6 - b * .16 : 0).applyQuaternion(q); o.p.y += .158; o.p.z += -1.30; o.q.copy(q); o.vis = b ? 0 : 1; });
  f.cam.p.set(0, 0, 0); f.cam.t.set(0, 0, -1.3); f.foc = 1.15; f.ap = 9; f.gain = 1.7; f.rad = .40; f.edge = 0; f.surf = 1.0; f.par = .03; f.vig = .8;
  f.pat = { pat: 5, U: [smooth(k), 0, 0, 0], sg: k > .5 ? 10 : 5 };
  f.sign = { X: 526, Y: 498, D: 1.6, px: 2.95, left: 1, body: 0, gain: 1.4 };
  return f;
};
SC[6] = S => {
  const f = newF(), q = qe(-Math.PI / 2, 0, 0), k = S.user.k6 ?? 1, t = S.user.tap6, e = t ? Math.max(0, S.time - t.at) : 99;
  f.bd.forEach((o, b) => { o.p.set((b % 4 - 1.5) * 2, 0, -((b >> 2) - 1.5) * 2); o.q.copy(q); });
  f.cam.p.set(-1.15, 4.0, 5.1); f.cam.t.set(-1.0, .05, .06); f.cam.fov = 38; f.foc = 5.7; f.ap = 13; f.gain = 1.25; f.edge = 0; f.surf = .12; f.par = .05; f.att = .05; f.vig = 1.05;
  f.pat = { pat: 6, U: [k, 0, t ? t.x : 0, t ? t.y : 0], V: [Math.exp(-e * 1.1) * Math.min(1, e / .08), 0, 0, 0], sg: 6 };
  f.sign = { X: 66, Y: 124, D: 3.4, px: 6.8, left: 1, body: 0 };
  return f;
};
SC[7] = S => {
  const f = newF(), q = qe(-Math.PI / 2, 0, 0), k = S.user.k7 ?? 1;
  f.bd.forEach((o, b) => { const x = b % 4, y = b >> 2; o.p.set((x - 1.5) * 2.36, .10 * Math.sin(S.time * .5 + b * 1.9), -(y - 1.5) * 2.36); o.q.copy(q); });
  f.cam.p.set(9.0, 9.3, 9.0); f.cam.t.set(0, -.08, 0); f.cam.fov = 31; f.foc = 15.0; f.ap = 14; f.gain = 1.6; f.edge = 1; f.surf = .30; f.par = .04;
  f.pat = { pat: 7, U: [k, 1, 0, 0], sg: 7 };
  f.sign = { X: 640, Y: 76, D: 8, px: 6.2, body: 0, gain: 1.7 };
  return f;
};
/* three towers, side by side at one distance: one unit = 96 px = 10 billion dollars. Five lamps: four on their way out, one that came */
const U8 = 96, D8 = 360 / Math.tan(17 * Math.PI / 180) / U8, Y8 = FL + 2.9;
export const ROWS8 = [330, 370, 410, 450];
const lamp8 = (X, Y, R) => { const D = 4, k = D / (360 / Math.tan(17 * Math.PI / 180)); return { p: [(X - 640) * k, Y8 + (360 - Y) * k, D8 - D], r: R * k }; };
SC[8] = S => {
  const f = newF(), T = [140, 305, 470].map(x => (x - 640) / U8);
  f.bd.forEach((o, b) => { const w = b < 2 ? 0 : b < 7 ? 1 : 2, r = b === 1 ? .2 : w === 0 ? b : w === 1 ? b - 2 : b - 7; o.s = .5; if (b > 10) { o.p.set((b - 13) * .5, FL - .5, -3); o.vis = 0; o.q.copy(qe(-Math.PI / 2, 0, 0)); return; } o.p.set(T[w], FL + .5 + r, b === 1 ? -.01 : 0); o.q.copy(qe(0, .10, 0)); });
  f.cam.p.set(0, Y8, D8); f.cam.t.set(0, Y8, 0); f.cam.fov = 34; f.foc = D8; f.ap = 6; f.gain = 1.5; f.edge = 1.2; f.floor = .7; f.par = .012; f.att = .02;
  f.pat = { pat: 8, sg: 8 }; f.sign = { X: 640, Y: 116, D: 5, px: 5.4, left: 1, body: 0, gain: 1.7 }; f.pale = .8;
  const h = S.user.seat || { i: -1, at: 0 };
  f.so = [[1204, 9], [1172, 12], [1138, 15], [1100, 18]].map(([x, r], i) => { const e = S.time - h.at, c = h.i === i ? Math.min(1, e / .35) * Math.exp(-Math.max(0, e - .9) * 1.1) : 0, d = .5 + .5 * Math.sin(S.time * .45 + i * .8), u = smooth(c); const L = lamp8(mix(x + 14 * d, 1096, u), ROWS8[i] + 15 - 5 * d * (1 - u), mix(r * (1 - .22 * d), 21, u)); return { ...L, amb: mix(.62 - .16 * d, 1.15, u), body: 1.4 }; });
  const g = .82 + .18 * Math.cos(S.time * TAU / 3.2); f.so.push({ ...lamp8(672, 562, 26), amb: g, body: 1.6 });
  return f;
};
/* the first tandem again, far away between two lamps */
SC[9] = S => {
  const f = newF(); tandem(f, [0, 2.08, -7.5], 1.08, -.15);
  f.cam.p.set(0, 0, 6); f.cam.t.set(0, 0, 0); f.foc = 1.6; f.ap = 1.6; f.gain = 1.8; f.edge = .25; f.par = .012; f.vig = 1.0; f.surf = .10; f.att = .03;
  const t = S.user.tap9, P = t ? t.per : 1.6, at = t ? t.at : 0, off = t ? t.off * Math.exp(-(S.time - at) * .75) : 0;
  const puls = x => { const u = wrap(x); return Math.min(1, u / .05) * Math.exp(-Math.max(0, u - .30) * 7) * .92 + .08; };
  f.so = [{ p: [-.44, .225, 4.4], r: .115, red: 1.0 * puls((S.time - at) / P + off), body: 1.6 }, { p: [.44, .225, 4.4], r: .115, amb: 1.0 * puls((S.time - at) / P), body: 1.6 }];
  const a = -S.time * W1; f.pat = { pat: 1, U: [wrap(a - off * 1.5, TAU), wrap(a, TAU), 0, 0], V: [0, 1, 1, 0], W: [1, 1, 9, 0], sg: 9 }; f.sign = { X: 640, Y: 412, D: 1.7, px: 6.1, body: 0, gain: 1.3 };
  return f;
};

/* ---------- between two scenes: a = the lower number, b = the higher, p = 0..1 */
const seqOrd = b => b / 15, inter = b => (b % 2 ? .3 : 0) + (b >> 1) / 7 * .7, cen = b => Math.hypot(b % 4 - 1.5, (b >> 2) - 1.5) / 2.13;
export const TR = {
  1: { dur: 2.2, ord: inter, lag: .30, mode: 0, jit: .6, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); o.p.y += h * (b % 2 ? .7 : -.55); o.p.z += h * .9; }, cam: (c, p) => { c.p.x -= Math.sin(Math.PI * p) * 1.6; c.p.z += Math.sin(Math.PI * p) * .8; } },
  2: { dur: 2.4, ord: seqOrd, lag: .45, mode: 0, jit: .5, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); o.p.y += h * .55 * Math.sin(b * .9 + 1); o.p.x += h * 1.1; }, cam: (c, p) => { c.up = Math.sin(Math.PI * p) * .22; c.p.y += Math.sin(Math.PI * p) * .5; } },
  3: { dur: 2.2, ord: b => 1 - b / 15, lag: .35, mode: 2, jit: .7, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); o.p.z += h * .5; o.p.x -= h * .6; }, cam: (c, p) => { c.up = -Math.sin(Math.PI * p) * .12; } },
  4: { dur: 2.0, ord: b => (b ? .35 + .65 * cen(b) : 0), lag: .25, mode: 2, jit: .22, focus: 0, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); if (b) { o.p.z -= h * 1.2; o.p.x += h * (b % 4 - 1.5) * 1.6; o.p.y += h * ((b >> 2) - 1.5) * 1.6; o.gain *= 1 - .85 * smooth(span(u, .25, .8)); } }, cam: (c, p) => { c.up = Math.sin(Math.PI * p) * .35; } },
  5: { dur: 2.4, ord: b => (b ? .05 + cen(b) * .6 : 0), lag: .30, mode: 1, jit: .3, sharp: .9, dim: .78, back: [.28, .95], arc: (o, b, u) => { const h = Math.sin(Math.PI * clamp(u, 0, 1)); o.p.y -= h * .25; }, cam: (c, p) => { c.p.y += Math.sin(Math.PI * p) * .35; c.t.y += 9.48 * p * Math.pow(1 - p, 3) * .60; } },
  6: { dur: 2.2, ord: cen, lag: .4, mode: 2, jit: .5, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); o.p.y += h * (.5 + .5 * Math.sin(b * 2.3)); }, cam: (c, p) => { c.p.y += Math.sin(Math.PI * p) * 1.0; } },
  7: { dur: 2.5, ord: seqOrd, lag: .45, mode: 3, jit: .5, arc: (o, b, u) => { const h = Math.sin(Math.PI * u); o.p.y += h * 1.0; o.p.z += h * .8; }, cam: (c, p) => { } },
  8: { dur: 2.8, ord: b => 1 - seqOrd(b), lag: .4, mode: 3, jit: .25, arc: (o, b, u) => { }, cam: (c, p) => { c.p.y += Math.sin(Math.PI * p) * .2; } }
};
const GEN = { dur: 2.0, ord: seqOrd, lag: .35, mode: 2, jit: .6, arc: (o, b, u) => { o.p.z -= Math.sin(Math.PI * u) * 1.5; }, cam: () => { } };
export function between(A, B, p, tr = GEN) {
  const f = newF(), c = smoother(p), L = 1 - tr.lag;
  f.bd.forEach((o, b) => { const x = A.bd[b], y = B.bd[b], d = tr.ord(b) * tr.lag, u = smoother((p - d) / L); o.p.lerpVectors(x.p, y.p, u); o.q.slerpQuaternions(x.q, y.q, u); o.s = mix(x.s, y.s, u); o.body = mix(x.body, y.body, u); o.gain = mix(x.gain, y.gain, u); o.vis = mix(x.vis, y.vis, x.vis < y.vis ? smooth(span(u, 0, .4)) : smooth(span(u, .6, 1))); tr.arc(o, b, u); });
  f.cam.p.lerpVectors(A.cam.p, B.cam.p, c); f.cam.t.lerpVectors(A.cam.t, B.cam.t, c); f.cam.fov = mix(A.cam.fov, B.cam.fov, c); tr.cam(f.cam, c);
  for (const k of ['foc', 'ap', 'gain', 'rad', 'att', 'edge', 'surf', 'floor', 'fl', 'exp', 'bloom', 'vig', 'par', 'pale']) f[k] = mix(A[k], B[k], c);
  if (tr.dim) { const d = 1 - tr.dim * smooth(span(p, .14, .36)) * (1 - smooth(span(p, ...(tr.back || [.58, .92])))); f.gain *= d; f.surf *= d * d; }
  if (tr.sharp) f.ap *= 1 - tr.sharp * smooth(span(p, .12, .34)) * (1 - smooth(span(p, .72, 1)));
  if (tr.focus !== undefined) { const w = smooth(span(p, 0, .22)) * (1 - smooth(span(p, .72, 1))), n = f.cam.t.clone().sub(f.cam.p).normalize(); f.foc = mix(f.foc, Math.max(.4, f.bd[tr.focus].p.clone().sub(f.cam.p).dot(n)), w); }
  f.so = Array.from({ length: 8 }, (_, i) => { const x = A.so[i], y = B.so[i]; if (!x && !y) return null; const a = x || { ...y, r: y.r * .2, red: 0, amb: 0 }, b = y || { ...x, r: x.r * .2, red: 0, amb: 0 }; return { p: a.p.map((v, k) => mix(v, b.p[k], c)), r: mix(a.r, b.r, c), red: mix(a.red || 0, b.red || 0, c), amb: mix(a.amb || 0, b.amb || 0, c), body: mix(a.body, b.body, c) }; });
  f.pl = Array.from({ length: 4 }, (_, i) => { const x = A.pl[i], y = B.pl[i]; if (!x && !y) return null; const a = x || [...y.slice(0, 4), 0, 0], b = y || [...x.slice(0, 4), 0, 0]; return a.map((v, k) => mix(v, b[k], c)); });
  f.pat = A.pat; f.patB = B.pat; f.q = span(p, .10, .90); f.mode = tr.mode; f.ord = Array.from({ length: 16 }, (_, b) => tr.ord(b)); f.jit = tr.jit;
  f.sq = [span(p, 0, .34), span(p, .64, 1)]; const sg = f.sq[1] > 0 ? B : A; f.sign = sg.sign ? { ...sg.sign, cam: sg.cam } : null;
  return f;
}
export { GEN };
