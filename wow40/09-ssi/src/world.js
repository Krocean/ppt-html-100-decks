// Every scene is a set of numbers for the same floor; every page turn is a path between two sets.
import { clamp, mix, span, smooth, smoother, easeIn, easeOut, easeInOut, expoOut, backOut } from './stage.js';
export const RAD = Math.PI / 180, TOP = 16.795, R = .43;
export const PITS = [[-4.25, 2.05, 1.72], [.5, -2.2, 1.72], [4.2, 2.25, 1.72]];
export const yearX = y => -6.5 + (y - 2012) * .77;
const TURN = -19 * RAD; export const COL = [-1, 0, 1].map(k => [.2 + k * 4.1 * Math.cos(TURN), 1.2 + k * 4.1 * Math.sin(TURN)]);   // side by side as the camera sees them: the same distance
export const ZERO = [2.0, -2.4, .95], GOAL = [0, 8.2, .42];
export const PRICE = [.5, 3.0, 3.2];                      // 50 : 300 : 320
export const DOT = [6.55, -2.98], RD = .69;                         // where the full stop rests
const HILL = [1.7, -1.15, 1.25];
/** heights of the three bumps so that the surface goes exactly through the three given points */
export function solve(p) {
  const f = (a, b) => Math.exp(-((p[a][0] - p[b][0]) ** 2 + (p[a][1] - p[b][1]) ** 2) / 6.76);
  const m = [0, 1, 2].map(i => [0, 1, 2].map(j => f(i, j) + (i === j ? .06 : 0)).concat(HILL[i]));
  for (let i = 0; i < 3; i++) { const d = m[i][i]; for (let k = i; k < 4; k++) m[i][k] /= d; for (let r = 0; r < 3; r++) if (r !== i) { const q = m[r][i]; for (let k = i; k < 4; k++) m[r][k] -= q * m[i][k]; } }
  return m.map(r => r[3]);
}
export const hillAt = (p, w, x, y) => p.reduce((s, q, i) => s + w[i] * Math.exp(-((x - q[0]) ** 2 + (y - q[1]) ** 2) / 6.76), 0);
export function stairH(x, built, amp = .72) { const y = (x + 6.5) / .77; let s = 0; for (let i = 0; i < 5; i++) s += smooth(span(built, 7.75 + i, 8.85 + i)) * smooth(span(y, 8 + i - .06, 8 + i + .06)); return s * amp; }
export function bends(P, x) { let f = 0; for (let i = 0; i < 3; i++) f += P['b' + i] * PITS[i][1] * Math.exp(-((x - PITS[i][0]) ** 2) / 1.5); return f; }
export function roadLen(P, a = -8, b = 6.3) { let s = 0, px = a, py = bends(P, a); for (let x = a + .05; x <= b; x += .05) { const y = bends(P, x); s += Math.hypot(x - px, y - py); px = x; py = y; } return s / (b - a); }
export const roadX = (P, y) => { const u = Math.max(0, y + 1.2); return P.rb * u * u * .055; };

const BASE = {
  cx: 0, cy: 0, cz: 0, cd: TOP, ct: 0, ca: 0, cf: 30, sx: 0, sy: 0,        // camera: target, distance, tilt, turn, lens, shift
  dx: 0, dy: 0, dw: 9.2, edge: 1,                                          // the part of the floor that has relief
  la: 142, le: 17, mt: 5, wrap: .34, soft: .10, many: 0, la2: 0, le2: 30, la3: 0, le3: 30, ao: .55, sss: .5,
  sr: .72, sg: .752, sb: .80, f0: 60, f1: 120,
  bx: DOT[0], by: DOT[1], bz: R, br: R, dent: .16,
  tx: 0, txr: 40, te: 1, ss: 0, ssc: .62, ssx: 0, ssy: 0,
  p0: 0, p1: 0, p2: 0, b0: 0, b1: 0, b2: 0, ln: 0, lnx: 6.3,
  st: 0, sty: 0, stw: 0, q0x: COL[0][0], q0y: COL[0][1], q0: 0, q1x: COL[1][0], q1y: COL[1][1], q1: 0, q2x: COL[2][0], q2y: COL[2][1], q2: 0, pm: 0, qr: .86,
  gi: 0, tone: 0, mach: 0, word: 0, shx: 0, cont: 0, zero: 0, ra: 0, rg: 0, gs: 0, gr: 0, rd: 0, rb: 0, ry: -8, rk: 0, dot: 0,
  rix: 0, riy: 0, rir: -5, ria: 0, bead: 0
};
export const LANE = -3.8, DARK = [.305, .33, .385];
/** the ball far above: only its shadow is in the picture, centred on (x, y) */
const above = (P, z, x, y) => { const o = z / Math.tan(P.le * RAD), a = P.la * RAD; P.bz = z; P.bx = x + Math.cos(a) * o; P.by = y + Math.sin(a) * o; };
const HIGH = 42, FAR = [5.5, 2.75];
export const eraYear = e => 2016.5 + 9.7 * e;
export function pose(n, S) {
  const U = S.user, P = { ...BASE };
  if (n === 1) { P.tx = 1; P.ct = 13; P.cy = -.36; P.cd = 16.9; P.la = 161; P.le = 11; P.soft = .034; P.gi = 1; P.ao = .8; P.word = 1; P.br = P.bz = RD; [P.sr, P.sg, P.sb] = DARK; }
  if (n === 2) {
    Object.assign(P, { cx: 0, cy: -.02, cd: 17.8, ct: 40, dx: 0, dy: 0, dw: 3.4, ss: 1.3, ssc: .8, many: 1, mt: 9, soft: .035, ao: .45, sss: .1, bx: 3.45, by: -1.12, bz: R * .72, br: R * .72, wrap: .5, dent: .05, sr: .50, sg: .55, sb: .62 });
    const w = U.sun || 0; P.la = -22 + w; P.le = 12.5; P.la2 = 92 + w; P.le2 = 33; P.la3 = 202 + w; P.le3 = 12.5;
  }
  if (n === 3) {
    Object.assign(P, { cx: .2, cy: -.8, cd: 16.6, ct: 40, ca: -9, dw: 10, p0: 1.7, p1: 1.7, p2: 1.7, ln: .13, la: 158, le: 24, mt: 4.5, ao: .85, bx: 6.3, sr: .68, sg: .725, sb: .79 });
    P.b0 = U.pit[0]; P.b1 = U.pit[1]; P.b2 = U.pit[2]; P.by = bends(P, 6.3); P.bz = R - .05;
  }
  if (n === 4) {
    const y = eraYear(U.era), x = yearX(y); Object.assign(P, { cx: .3, cy: -.2, cz: 2.62, cd: 17, ct: 54, ca: -117, dx: 1, dy: 0, dw: 12, edge: 0, tone: 1, st: .72, sty: y - 2012, stw: 1, la: 66, le: 40, mt: 4.5, ao: .9, sss: .15, bx: x, by: LANE, f0: 24, f1: 44, sr: .66, sg: .71, sb: .78 });
    P.bz = stairH(x, 40) * smooth(span(y - 2012, 0, 1)) + R;
  }
  if (n === 5) {
    const w = solve(U.pts); Object.assign(P, { cx: 0, cy: .35, cd: 15.6, ct: 42, ca: 12, dw: 13, q0: w[0], q1: w[1], q2: w[2], cont: 1, mach: 1, la: 150, le: 17, mt: 6, ao: .3, bead: 1, bx: 5.8, by: -2.9 });
    U.pts.forEach((p, i) => { P['q' + i + 'x'] = p[0]; P['q' + i + 'y'] = p[1]; }); P.bz = hillAt(U.pts, w, P.bx, P.by) + R;
  }
  if (n === 6) {
    const k = U.price; Object.assign(P, { cx: .75, cy: .3, cz: 1.45, cd: 32, cf: 14, ct: 75, ca: -19, dw: 6.2, dy: .4, pm: 1, qr: .82, zero: 1, la: 202, le: 33, mt: 5.2, ao: .55, sss: .1, bx: 6.35, by: -2.3, sr: .64, sg: .69, sb: .76, f0: 44, f1: 80 });
    P.q0 = PRICE[0] * smooth(span(k, .20, .30)); P.q1 = PRICE[1] * smooth(span(k, .78, .90)); P.q2 = PRICE[2] * smooth(span(k, .905, 1)); // ten months: 2024-09, 2025-03, 2025-04
  }
  if (n === 7) Object.assign(P, { cy: .85, ra: 1, rg: U.rootg, gs: .20, gr: 1, la: 150, le: 28, mt: 2.4, ao: .9, sss: .55, bx: 0, by: 2.2 + R * .98, bz: R, dent: 0, sr: .60, sg: .655, sb: .73 });
  if (n === 8) {
    P.rb = U.bend; Object.assign(P, { cx: 0, cy: 2.2, cz: 0, cd: 13.5, ct: 77, ca: 0, cf: 34, dx: 0, dy: 3.6, dw: 15.4, rd: .2, ry: -40, rk: 1, dot: 1, la: 168, le: 13, mt: 3, by: -2.4, f0: 13, f1: 25, ao: .7, sr: .66, sg: .71, sb: .78 });
    P.bx = roadX(P, -2.4); P.bz = R - .06;
  }
  if (n === 9) { Object.assign(P, { br: 3.13, dent: 0, la: 215, le: 82, soft: .042 }); [P.sr, P.sg, P.sb] = DARK; const near = .5 - .5 * Math.cos(S.time / 44 * Math.PI * 2); above(P, mix(62, HIGH, near), FAR[0] + .5 * (1 - near), FAR[1] + .3 * (1 - near)); } // it gathers for twenty seconds, never arrives, and draws back
  return P;
}
const CAM = 'cx cy cz ct ca cf sx sy'.split(' '), SHAPE = 'tx ss p0 p1 p2 ln st q0 q1 q2 cont zero ra rd dot bead many stw gs gr tone mach word'.split(' ');
const E = u => smoother(u);
/** the way from scene n to n + 1 ; u 0..1 */
export function between(n, m, u, S) {
  if (u <= 0) return pose(n, S); if (u >= 1) return pose(m, S);
  const a = pose(n, S), b = pose(m, S), P = {}, e = E(u);
  for (const k in a) P[k] = typeof a[k] === 'number' ? mix(a[k], b[k], e) : a[k];
  P.cd = Math.exp(mix(Math.log(a.cd), Math.log(b.cd), e));
  for (const k of SHAPE) if (a[k] !== b[k]) P[k] = b[k] === 0 ? a[k] * (1 - smoother(span(u, 0, .55))) : a[k] === 0 ? b[k] * backOut(span(u, .42, 1), .9) : P[k];
  // things that hold their shape while they sink or rise
  const hold = (keys, src) => keys.split(' ').forEach(k => P[k] = src[k]);
  if (!a.ss) hold('ssc ssx ssy', b); if (!a.st) hold('sty', b); if (!b.st) hold('sty', a); if (!a.rd) hold('rb ry rk', b); if (!b.rd) hold('rb ry rk', a);
  if (!b.ln) hold('b0 b1 b2 lnx', a); if (!a.ln) hold('b0 b1 b2 lnx', b); if (!a.ra) hold('rg', b); if (!b.ra) hold('rg', a);
  const hop = (h, s = 0, t = 1) => { const v = span(u, s, t); return h * 4 * v * (1 - v); };
  const F = WAY[n]; if (m === n + 1 && F) F(P, a, b, u, S, hop); else { P.rix = P.bx; P.riy = P.by; P.rir = mix(-1, 16, u); P.ria = .5 * Math.sin(Math.PI * u); P.edge = Math.min(a.edge, b.edge) || (u > .5 ? b.edge : a.edge); P.bz += hop(2.5); }
  return P;
}
const wave = (P, x, y, u, s, amp, to = 17) => { const v = span(u, s, 1); P.rix = x; P.riy = y; P.rir = mix(-1.6, to, Math.pow(v, 1.15)); P.ria = amp * smooth(v * 6) * (1 - smooth(span(v, .55, 1))); };
const WAY = {
  1(P, a, b, u) {
    P.gi = 1 - smooth(span(u, .12, .58)); P.tx = 1 - smoother(span(u, .05, .62)); P.te = 1 + 2.2 * Math.sin(Math.PI * span(u, 0, .7)); P.dw = mix(a.dw, b.dw, smoother(span(u, .60, 1)));
    P.ss = b.ss * easeOut(span(u, .40, .95), 3); P.ssc = mix(1.25, b.ssc, E(span(u, .35, 1)));
    P.many = smooth(span(u, .30, .60)); const f = smoother(span(u, .42, 1)), c = b.la2 + 0; P.la = mix(a.la, c, smooth(span(u, 0, .42))); P.la = mix(P.la, b.la, f); P.la2 = b.la2; P.la3 = mix(P.many ? c : c, b.la3, f); P.le = mix(a.le, 27, smooth(span(u, 0, .42))); P.le = mix(P.le, b.le, f); P.le2 = 27; P.le3 = mix(27, b.le3, f);
  },
  2(P, a, b, u) {
    P.ss = a.ss * (1 - smoother(span(u, .0, .60))); P.many = 1 - smooth(span(u, .30, .56)); P.dw = mix(a.dw, b.dw, smoother(span(u, .03, .25)));
    P.ssc = a.ssc; [0, 1, 2].forEach(i => P['p' + i] = b['p' + i] * easeInOut(span(u, .15 + i * .06, .72 + i * .07), 2.2)); P.ln = b.ln * smooth(span(u, .5, .7)); P.lnx = mix(-9, 6.3, easeInOut(span(u, .5, .98), 2));
    const v = easeInOut(span(u, .5, .98), 2); if (u > .5) { P.bx = mix(-9.4, b.bx, v); P.by = bends(P, P.bx); P.bz = b.bz; P.br = b.br; } else { P.bx = a.bx - 14 * easeIn(span(u, 0, .5), 2.2); P.by = a.by; P.bz = a.bz + 0; P.br = a.br; }
    if (u <= .5) P.bz = a.bz + a.ss * 0;
  },
  3(P, a, b, u) {
    P.edge = u > .17 ? 0 : 1; [0, 1, 2].forEach(i => P['p' + i] = a['p' + i] * (1 - smoother(span(u, .0 + i * .07, .42 + i * .07)))); P.ln = a.ln * (1 - smooth(span(u, 0, .27)));
    P.st = b.st; P.sty = mix(6.7, b.sty, easeInOut(span(u, .06, .96), 1.2)); P.stw = smooth(span(u, .4, .9));
    const v = easeInOut(span(u, .02, 1), 1.9); P.bx = mix(a.bx, b.bx, v); if (u < .34) P.bx = mix(a.bx, -3.2, smoother(u / .34)); else P.bx = mix(-3.2, b.bx, easeInOut(span(u, .34, 1), 1.7)); P.by = mix(mix(a.by, -.9, E(span(u, 0, .4))), b.by, E(span(u, .4, 1)));
    const y = (P.bx + 6.5) / .77, built = P.sty; let lift = 0; for (let i = 0; i < 5; i++) { const d = y - (8 + i) + .32; if (d > -.35 && d < .65) lift = Math.max(lift, .42 * Math.sin(Math.PI * (d + .35))); } P.bz = R + stairH(P.bx, Math.max(built, y + 1.2)) + (u > .34 ? lift : 0);
  },
  4(P, a, b, u) {
    P.st = a.st * (1 - smoother(span(u, .18, .66))); P.stw = 1 - smooth(span(u, .1, .5)); P.edge = u > .66 ? 1 : 0;
    P.cont = smooth(span(u, .16, .48)); const v = E(span(u, .1, .9)); P.bz = mix(a.bz, b.bz, v) + .7 * Math.sin(Math.PI * span(u, .08, .62)); wave(P, P.bx, P.by, u, .5, .26, 14);
    [0, 1, 2].forEach(i => P['q' + i] = b['q' + i] * backOut(span(u, .40 + i * .07, .86 + i * .07), 1.1)); P.bead = smooth(span(u, .6, .95));
  },
  5(P, a, b, u) {
    P.cont = 1 - smooth(span(u, .30, .62)); P.bead = 1 - smooth(span(u, .05, .4)); const v = E(span(u, .05, .72)); P.pm = smoother(span(u, .30, .72));
    [0, 1, 2].forEach(i => { P['q' + i + 'x'] = mix(a['q' + i + 'x'], b['q' + i + 'x'], v); P['q' + i + 'y'] = mix(a['q' + i + 'y'], b['q' + i + 'y'], v); const w = span(u, .16 + i * .07, .82 + i * .09); P['q' + i] = mix(a['q' + i], b['q' + i], easeInOut(w, 2.6)); });
    P.zero = smooth(span(u, .6, .95)); P.qr = b.qr;
  },
  6(P, a, b, u) {
    [0, 1, 2].forEach(i => P['q' + i] = a['q' + i] * (1 - smoother(span(u, .04 + i * .05, .5 + i * .05)))); P.pm = 1; P.zero = 1 - smooth(span(u, 0, .3)); P.dw = mix(a.dw, b.dw, E(span(u, 0, .4)));
    P.gs = b.gs * smoother(span(u, .34, .62)); P.gr = smoother(span(u, .34, .72)); P.ra = u > .4 ? 1 : 0; P.rg = b.rg * easeInOut(span(u, .46, 1), 1.7) - .06 * (1 - span(u, .46, .6));
    const v = E(span(u, .05, .62)); P.bx = mix(a.bx, b.bx, v); P.by = mix(a.by, b.by, v); P.bz = mix(a.bz, b.bz, v) + 1.3 * Math.sin(Math.PI * v);
  },
  7(P, a, b, u) {
    P.ra = 1; P.rg = a.rg * (1 - easeInOut(span(u, 0, .46), 1.5)) - .06 * smooth(span(u, .36, .5)); P.ra = u < .52 ? 1 : 0; P.gs = a.gs * (1 - smoother(span(u, .25, .6))); P.gr = 1 - smoother(span(u, .2, .6));
    P.rd = b.rd * smooth(span(u, .30, .55)); P.ry = mix(2.4, -40, easeIn(span(u, .28, .9), 2.2)); P.rk = smooth(span(u, .5, 1)); P.rb = b.rb * smoother(span(u, .55, 1)); P.dot = smooth(span(u, .82, 1));
    const v = E(span(u, .2, .95)); P.by = mix(a.by, b.by, v); P.bx = roadX(P, P.by) * smooth(span(u, .5, 1)); P.bz = mix(a.bz, b.bz, v);
  },
  8(P, a, b, u) {
    P.rd = a.rd * (1 - smoother(span(u, .12, .6))); P.dot = 1 - smooth(span(u, .0, .22)); P.ct = mix(a.ct, 0, E(span(u, .05, .62))); P.cy = mix(a.cy, 0, E(span(u, .05, .62)));
    const v = span(u, .1, .72), z = easeIn(v, 2.1); P.br = mix(R, 2.3, Math.pow(v, 2)); P.le = mix(a.le, b.le, E(span(u, .3, .70))); P.la = mix(a.la, b.la, E(span(u, .3, .70))); P.bz = mix(a.bz, 21, z); P.bx = mix(a.bx, .25, E(v)); P.by = mix(a.by, .15, E(v)); const w = smoother(span(u, .72, 1)); if (u >= .72) { P.bx = mix(.25, b.bx, w); P.by = mix(.15, b.by, w); P.bz = mix(21, b.bz, w); P.br = mix(2.3, b.br, w); } P.dent = a.dent * (1 - smooth(span(u, .08, .16))); wave(P, a.bx, a.by, u, .12, .55, 18);
  }
};
/** the opening, t in seconds */
export const LAND = 1.55, SHUT = 1.235, DROP = [4.76, 2.15];
export function opening(t, S, hana) {
  const b = pose(1, S), P = { ...b }, rise = span(t, 2.45, 4.35), dive = smoother(span(t, 1.28, 2.05)) * (1 - smoother(rise));
  const flat = smooth(span(t, 2.9, 4.6)); P.ct = mix(b.ct * flat, 80, dive); P.ca = 46 * dive; P.cd = Math.exp(mix(Math.log(mix(TOP, b.cd, flat)), Math.log(6.6), dive)); P.cx = mix(0, DROP[0] - .1, dive); P.cy = mix(b.cy * flat, DROP[1], dive); P.cz = .62 * dive; P.cf = mix(30, 38, dive);
  // one fall from the first picture on: the shadow comes in, gathers, takes the whole floor; then the ball takes the lens
  const z = t < LAND ? (HIGH - R) * (1 - Math.pow(t / LAND, 2.2)) + R : R, g = Math.sqrt(clamp(1 - (z - R) / 27)); P.br = t < LAND ? R + 2.7 * Math.pow(clamp(z / 19), 1.9) : R; P.bz = z;
  const near = Math.pow(smooth(span(g, .55, 1)), 2.6); P.bx = mix(1.0, DROP[0], near); P.by = mix(-.55, DROP[1], near);
  P.dent = t < LAND ? 0 : .16;
  // the letters: waves that do not go away
  const up = span(t, 2.55, 4.1); P.tx = t < 2.5 ? 0 : 1 - Math.exp(-5.2 * up) * Math.cos(up * 7.5) * (1 - up); P.txr = mix(0, 17, easeOut(span(t, 2.5, 4.0), 1.6)); P.txc = 1; P.te = 1 + 2.4 * (1 - smooth(span(t, 2.6, 5.4)));
  // the sun goes once around
  const sun = smoother(span(t, 2.3, 5.2)); P.la = b.la - 257 * (1 - sun); P.le = mix(20, b.le, smooth(span(t, 3.4, 5.4)));
  const deep = smooth(span(t, 3.0, 5.0)); P.ao = mix(.55, b.ao, deep); P.sr = mix(.72, DARK[0], deep); P.sg = mix(.752, DARK[1], deep); P.sb = mix(.80, DARK[2], deep); P.gi = smooth(span(t, 3.3, 5.0)); P.word = smooth(span(t, 4.2, 5.4)); P.soft = mix(.10, b.soft, deep);
  if (t < SHUT) {
    P.le = 82; P.la = 215; const v = span(t, .70, SHUT), c = smoother(span(t, 0, .98)); P.soft = mix(.042, .012, smooth(v)); P.shx = 13 * Math.pow(smooth(v), 1.6); const k = smooth(span(t, .72, 1.12)); [P.sr, P.sg, P.sb] = DARK.map((q, i) => mix(q, [.075, .08, .095][i], k));
    const x = P.bx, y = P.by; above(P, z, mix(FAR[0], .2, c), mix(FAR[1], -.2, c)); const m = smooth(span(t, .92, SHUT)); P.bx = mix(P.bx, x, m); P.by = mix(P.by, y, m);
  }
  const x = t - LAND; if (x > 0) { const sink = -R * 1.25 * Math.exp(-x * 2.4) * Math.cos(x * 6.2) * smooth(x * 9); P.bz = R + sink * (1 - smooth(span(t, 3.0, 3.8))) + hana(DROP[0], DROP[1]) * .62 * P.tx * smooth(span(P.txr, 0, 1.5)); }
  // it tips over and runs down the letter
  const v = span(t, 4.15, 5.85); if (v > 0) { const k = v < .8 ? easeInOut(v / .8, 2.5) : 1, w = PATH(k); let [px, py] = w; if (v > .8) { const q = (v - .8) / .2; px += .16 * Math.sin(q * Math.PI * 2) * Math.pow(1 - q, 1.4); } P.br = mix(R, b.br, smooth(span(v, .1, .9))); P.bx = px; P.by = py; P.bz = P.br + hana(px, py) * .62 * .96; if (v >= 1) { P.bx = b.bx; P.by = b.by; P.bz = b.bz; } P.bz = mix(P.bz, b.bz, smooth(span(v, .7, .85))); }
  P.crown = x > 0 && x < 2.2 ? [DROP[0], DROP[1], x * .92, 1 - smooth(span(x, 1.0, 2.1))] : null; P.pond = x > 0 ? [x * 1.02, .40 * (1 - smooth(span(t, 3.9, 5.9)))] : null; P.fly = x > 0 && x < 1.9 ? x : -1;
  return P;
}
export function PATH(k) { // down the tall stroke, off its foot, round to the end of the word
  const y0 = DROP[1], y1 = -3.35, s = k * 8.6; const down = y0 - y1; if (s < down) return [DROP[0] + .0, y0 - s];
  const q = (s - down) / (8.6 - down); const a = [DROP[0], y1], c = [DROP[0] + .05, -4.35], c2 = [5.7, -4.15], d = DOT, m = 1 - q; return [0, 1].map(i => m * m * m * a[i] + 3 * m * m * q * c[i] + 3 * m * q * q * c2[i] + q * q * q * d[i]);
}
