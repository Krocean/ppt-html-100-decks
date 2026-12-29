import { clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, backOut, hash, seeded } from './stage.js';
import { COL } from './gl.js';
import { snip, flat, resample, tangle as tangle0, soften, person } from './shapes.js';
export const st = (t, f = 12) => Math.floor(t * f + 1e-6) / f;
const HEAD = [[655, 800], [650, 735], [660, 684], [700, 658], [768, 650], [836, 640], [876, 612], [888, 578], [874, 548], [868, 532], [888, 520], [901, 508], [899, 495], [884, 486], [904, 474], [908, 458], [893, 440], [908, 424], [946, 418], [968, 402], [960, 380], [931, 336], [900, 292], [884, 262], [893, 234], [892, 200], [877, 146], [842, 92], [776, 44], [690, 14], [588, 0], [470, 4], [348, 30], [238, 84], [160, 166], [122, 268], [126, 376], [170, 470], [222, 546], [242, 626], [228, 800]];
const CAV = [[505, 46], [640, 54], [752, 92], [820, 158], [838, 240], [822, 322], [790, 396], [742, 458], [650, 490], [520, 500], [390, 488], [286, 450], [214, 382], [176, 296], [182, 206], [236, 126], [340, 70]];
export const FILM = { x: 560, y: 298, hw: 292, hh: 284, r: -.07 };
const fit = P => P.forEach(p => { p[0] = p[0] * .93 + 70; p[1] = p[1] < 700 ? p[1] * .955 + 40 : p[1]; }); fit(HEAD); fit(CAV);
const inPoly = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const A = P[i], B = P[j]; if ((A[1] > y) !== (B[1] > y) && x < (B[0] - A[0]) * (y - A[1]) / (B[1] - A[1]) + A[0]) r = !r; } return r; };
const tangle = (n, o) => soften(tangle0(n, o));
let D;
const C0 = [541, 300], BIG = 2.95;                            // the middle of the cavity ; how large the head is when it closes round the scribble
export function data(X) {
  if (D) return D; const head = snip(HEAD, 11, .55, true, 3), cav = snip(CAV, 21, 1.5, true, 8); D = {}; const N = 330, M = N * 2 - 2;
  cav.hole = true; D.head = X.shapes.poly('head', [head, cav], 70, .72); D.back = X.shapes.poly('back', CAV.map(([x, y]) => [C0[0] + (x - C0[0]) * 1.09, C0[1] + (y - C0[1]) * 1.10]), 30, .3);
  D.cav = []; const inC = (x, y) => inPoly(CAV, x, y);
  // three strokes that already cross the screen in the very first picture: wide loops, drawn at full size, kept in the measure of the head
  const sweep = (dir, a, y0, amp, lo) => { const o = new Float32Array(M * 2); for (let i = 0; i < M; i++) { const u = i / (M - 1), x = 640 + dir * (820 * (2 * u - 1)) + lo * Math.sin(u * 15 + a), y = y0 + amp * Math.sin(u * 5.2 + a) + lo * .8 * Math.cos(u * 15 + a); o[i * 2] = C0[0] + (x - 640) / BIG; o[i * 2 + 1] = C0[1] + (y - 360) / BIG; } return o; };
  D.sweep = [sweep(1, .4, 330, 120, 235), sweep(-1, 2.2, 430, 110, 215), sweep(1, 4.1, 300, 170, 250)];
  for (let k = 0; k < 7; k++) D.cav.push(tangle(N, { seed: 60 + k * 5, cx: C0[0] + (k % 3 - 1) * 165, cy: 300 + ((k * 2) % 3 - 1) * 80, rx: 290, ry: 200, step: 13, curl: .45, inside: inC }));
  for (const [sd, x, y, rx, ry] of [[211, 372, 418, 170, 78], [223, 690, 430, 160, 70], [227, 460, 170, 230, 90]]) D.cav.push(tangle(N, { seed: sd, cx: x, cy: y, rx, ry, step: 12, curl: .5, zig: .7 }));
  const hp = head.filter(p => p[1] < 760); D.line = resample([...hp.slice(0)], M, false);
  const T = (seed, cx, cy, rx, ry, step, curl, zig) => tangle(N, { seed, cx, cy, rx, ry, step, curl, zig });
  D.spill = [T(301, 104, 100, 170, 120, 13, .42), T(302, 66, 480, 110, 170, 13, .4), T(317, 530, 24, 420, 58, 14, .4), T(319, 82, 575, 120, 120, 12, .4, .3), T(337, 100, 440, 120, 200, 12, .45, .6), T(341, 262, 56, 240, 84, 13, .5, .6),
    T(401, 88, 236, 112, 76, 11, .5, .8), T(407, 88, 330, 108, 78, 11, .5, .8), T(413, 84, 284, 116, 118, 11, .55, .5), T(419, 92, 270, 112, 120, 12, .5, .9), T(431, 60, 316, 84, 66, 11, .6, .7), T(439, 126, 316, 72, 66, 11, .6, .7), T(443, 104, 222, 88, 42, 10, .6, .8), T(449, 80, 244, 84, 40, 10, .6, .8)]; // the last eight bury the words on the left
  D.spillBig = D.spill.map((_, i) => T(31 + i, 640, 360, 720, 430, 28, .4));
  D.bits = [[1040, 206, 58, 13, .7, 1], [1196, 196, 24, 20, 2.1, 1], [1214, 262, 40, 9, -.5, 0], [938, 176, 16, 15, .3, 1], [34, 700, 70, 14, -.3, 1], [150, 694, 26, 19, 1.1, 0]].map((b, i) => ({ x: b[0], y: b[1], w: b[2], h: b[3], a: b[4], c: b[5] ? COL.forest : COL.milk, s: i }));
  D.tmp = new Float32Array(N * 4); return D;
}
export function morph(A, B, t, t0, d, lag, out) { const n = Math.min(A.length, B.length) >> 1; for (let i = 0; i < n; i++) { const u = clamp((t - t0 - lag * i / n) / d), e = u < 1 ? smoother(u) : 1; out[i * 2] = A[i * 2] + (B[i * 2] - A[i * 2]) * e; out[i * 2 + 1] = A[i * 2 + 1] + (B[i * 2 + 1] - A[i * 2 + 1]) * e; } return out.subarray(0, n * 2); }
/* the opening, in seconds */
const T0 = { full: .78, land: 1.40, film: 1.54, hold: 1.90, yank: 2.55, burst: 2.97, rest: 3.46 }, XL = -58;
/** every eight seconds the little person takes the rope again: 0 .. 1 */
const tug = time => { const q = ((time % 8) + 8) % 8 - 5.1; return q < 0 || q > 2.1 ? 0 : q < .28 ? -.12 * Math.sin(q / .28 * Math.PI) : q < 1.25 ? easeInOut(span(q, .28, .72), 2) : 1 - backOut(span(q, 1.25, 1.85), 1.2); };
export function film1(S, t) {
  const f = S.user.f1 || [0, 0], F = { ...FILM, on: 1, flex: .42, phase: S.time * .16 + S.px * .9, gloss: 1, H: 12 }; F.x += f[0]; F.y += f[1]; F.r += f[0] * .00012;
  const pl = tug(st(S.time, 24)) * (1 - clamp(Math.hypot(f[0], f[1]) / 60)) * (t < 6 ? smooth(span(t, 4.1, 4.9)) : 1); F.x += 74 * pl; F.y -= 7 * pl; F.r += .022 * pl; F.flex += .5 * Math.abs(pl); F.H += 6 * Math.abs(pl); F.pull = pl;
  if (t < T0.rest + .7) {
    const a = st(t, 24), R0 = FILM.r; if (t < T0.film) F.on = 0; let x = FILM.x, y = 0, r = 0, H = 0, fx = 0;
    if (a < T0.yank) { const u = easeOut(span(a, T0.film, T0.hold), 2.6), s = span(a, 2.14, T0.yank); x = mix(-460, XL, u) + 16 * s + Math.sin(a * 61) * 3.4 * s; y = mix(46, 6, u); r = mix(-.26, .03, u) + Math.sin(a * 47) * .006 * s; H = (1 - u) * 60 + 4; fx = (1 - u) * 1.4 + s * .7; }
    else if (a < T0.burst) { const u = span(a, T0.yank, T0.burst), e = easeInOut(u, 1.9); x = mix(XL + 16, 690, e); y = -34 * Math.sin(u * Math.PI); r = .03 + .19 * Math.sin(u * Math.PI) - .05 * e; H = 8 + 74 * Math.sin(u * Math.PI); fx = .7 + 1.9 * Math.sin(u * Math.PI); }
    else { const u = span(a, T0.burst, T0.rest), e = backOut(u, 1.3); x = mix(690, FILM.x, e); r = -.02 * (1 - e); H = 14 * (1 - u); fx = 1.7 * (1 - span(a, T0.burst, T0.rest + .7)); }
    F.x += x - FILM.x; F.y += y; F.r = a < T0.burst ? R0 * span(a, T0.yank, T0.burst) + r : R0 + r; F.H += H; F.flex += fx; F.phase += (1 - easeOut(span(a, T0.yank, T0.rest + .7), 2)) * 3.4; F.gloss = 1 + .75 * fx;
  }
  return F;
}
/** t: seconds into the opening ; 99 = settled */
export function scene1(X, S, t, o = {}) {
  const gl = X.gl, d = data(X), v = X.v, T = st(t), px = S.px, py = S.py, film = film1(S, t); gl.F = film.on ? film : null;
  gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.mint, shadow: 0, rough: 0, seed: 1 });
  // the head comes down round the scribble: both shrink together, by one and the same measure
  const a = st(t, 24), e = easeInOut(span(a, T0.full, T0.land), 1.9), hit = a < T0.land ? 0 : Math.floor((t - T0.land) * 12), hs = t < T0.land ? Math.exp(Math.log(BIG) * (1 - e) + Math.log(.972) * e) : [1.012, .996][hit] || 1, hr = t < T0.land ? .10 * Math.sin(e * Math.PI) * (1 - e) : [.006, -.002][hit] || 0, hH = t < T0.land ? 14 + 150 * (1 - e) : [22, 10][hit] || 15, on = t >= T0.full;
  const cx = mix(640, C0[0], e) + px * 4 * e, cy = mix(360, C0[1], e) + py * 3 * e, hc = Math.cos(hr), hn = Math.sin(hr), at = (x, y) => [cx + hs * ((x - C0[0]) * hc - (y - C0[1]) * hn), cy + hs * ((x - C0[0]) * hn + (y - C0[1]) * hc)];
  const piv = (sh, m) => { const p = at(0, 0); gl.paper({ shape: sh, x: p[0], y: p[1], s: hs, r: hr, ...m }); }, moved = P => { if (t > 6 && !px && !py) return P; const Q = d.tmp, n = P.length; for (let i = 0; i < n; i += 2) { const x = P[i] - C0[0], y = P[i + 1] - C0[1]; Q[i] = cx + hs * (x * hc - y * hn); Q[i + 1] = cy + hs * (x * hn + y * hc); } return Q.subarray(0, n); };
  const shud = 6 * Math.sin(Math.PI * span(t, .6, 1.0)) + 5 * Math.max(0, span(t, T0.land, T0.land + .02) - span(t, T0.land + .02, T0.land + .4)) + 5 * Math.max(0, span(t, T0.yank, T0.yank + .1) - span(t, T0.burst, T0.rest)), grow = (k, n) => easeInOut(span(t, -.02 + k * .030, .56 + k * (.27 / n)), 1.5);
  // the words on the left: buried, and read only through the film
  if (t > 1.25) { const al = span(t, 1.25, 1.45); X.word('AI가', 84, 92 + px * 2, 236 + py * 2, { col: COL.forest, H: 3, r: -.05, fat: 1.8, a: al, spacing: -.02 }); X.word('아니라', 78, 93 + px * 2, 330 + py * 2, { col: COL.forest, H: 3, r: -.03, fat: 1.8, a: al, spacing: -.06 }); }
  // the scribble that stays outside the head, and the one that is its outline
  const spills = () => d.spillBig.forEach((A, k) => { const w0 = k > 5 ? 22 : 38, w1 = k > 5 ? 15 : [12.5, 12.5, 12.5, 12.5, 8, 6][k], c = [.12, .3, 0, .2, .05, .3, .1, .24, 0, .16, .3, .06, .2, .1][k], P = { c, seed: 40 + k, v, boil: 2 + shud, b: grow(k * .8 + 1, 10) }; gl.stroke(t > 1.6 ? d.spill[k] : morph(A, d.spill[k], t, .84, .44, .16, d.tmp), { w: mix(w0, w1, smoother(span(t, .86, 1.4))), ...P }); });
  const early = t < 1.5; if (!early) spills(); if (on) gl.stroke(moved(d.line), { w: 13 * hs, c: 0, seed: 50, v, boil: 1.8 + shud });
  if (on) {
    const m = smooth(span(t, T0.full, 1.1)); piv(d.back, { col: COL.mint.map((q, i) => mix(q, COL.milk[i], m)), shadow: 0, lit: 0, seed: 4 });
    const pop = i => { const k = Math.floor((t - T0.burst + .06 - i * .03) * 12); return k < 0 || k > 3 ? {} : { s: [1.13, 1.05, .975, 1.01][k], H: [54, 30, 3, 10][k], r: [.05, -.03, .012, 0][k] * (i % 2 ? 1 : -1) }; }, W = (w, x, y, n) => { const p = at(x, y); X.word(w, 202, p[0] - px * 2, p[1] - py, { s: hs, col: COL.forest, H: 5, r: hr - .035, spacing: -.04, fat: 3.2, a: span(t, .9, 1.1), each: i => pop(i + n) }); }; W('생각은', 537, 202, 0); W('당신이', 553, 398, 3);
  }
  if (early) spills();
  d.sweep.forEach((P, k) => gl.stroke(moved(P), { w: [17, 16, 14][k] * hs, c: [0, .16, .3][k], seed: 70 + k, v, press: .16, boil: 1.9 * Math.sqrt(hs) + shud, b: mix([.80, .62, .34][k], 1, easeOut(span(t, 0, .5), 1.6)), taper: 60 * (hs > 1.2 ? 1 : .5) }));
  d.cav.forEach((P, k) => gl.stroke(moved(P), { w: 15 * hs, c: [.34, .2, .1, 0, .26, .06, .16, .08, .3, .2][k], seed: k, v, boil: 2.1 * Math.sqrt(hs) + shud, b: grow(k + 1, 10) }));
  if (on) piv(d.head, { col: COL.forest, H: hH, seed: 2, lit: .75 });
  // scraps thrown up by the fall, and once more when the film arrives
  if (t > T0.land) for (const b of d.bits) { const u = t > 6 ? 1 : span(T, T0.land - .01, T0.land + .6), q = t > 6 ? 0 : Math.sin(Math.PI * span(T, T0.burst - .02, T0.burst + .5)), f = easeOut(u, 2.2); gl.paper({ x: mix(640 + (b.x - 640) * .55, b.x, f) + px * 2, y: mix(360 + (b.y - 360) * .55, b.y, f) - Math.sin(u * Math.PI) * 90 - q * 34, w: b.w, h: b.h, r: b.a + (1 - f) * 5 + q * .7, col: b.c, H: 4 + Math.sin(u * Math.PI) * 50 + q * 30, seed: b.s, rough: 5 }); }
  // the line of the little person
  const rope = span(t, T0.land, T0.land + .24), nx = 971 + px * 4, ny = 424 + py * 3, Lx = 1300, ropeY = x => { const u = clamp((x - nx) / (Lx - nx)); return mix(ny, 356, u) + Math.sin(u * Math.PI) * 15; };
  if (rope > 0) { const P = []; for (let i = 0; i <= 44; i++) { const x = mix(Lx, nx, i / 44); P.push([x, ropeY(x)]); } gl.stroke(flat(P), { w: 5, c: 1, seed: 90, v, boil: 1.1, b: easeOut(rope, 2), taper: 14 }); }
  if (!o.noFilm && film.on) { gl.flush(); gl.film(film); } gl.F = null;
  if (t > T0.land + .04 && !o.noMan) {
    const cf = Math.cos(film.r), sf = Math.sin(film.r), ax = film.x + film.hw * cf, ay = film.y + film.hw * sf, pl = film.pull || 0, s = 138, rest = 1100 + px * 4, wob = Math.sin(S.time * 1.7), q = T, L = (a, b) => span(q, a, b);
    let x = clamp(rest + (film.x - FILM.x) * .62, 1004, 1236), run = 0, lean = -.26 - Math.max(0, pl) * .52 + Math.min(0, pl) * -1.6, sag = 12 * (1 - clamp(Math.abs(pl) * 3)) + wob * 2, hip = 0, kick = 0;
    if (t < T0.rest + .3) { // runs in, hangs on the rope with the whole body, is thrown back when the film lets go
      const pullH = easeInOut(L(T0.hold - .1, 2.26), 2), fly = L(T0.yank, T0.burst), back = smooth(L(T0.burst + .05, T0.rest + .2)); x = t < T0.hold ? mix(1330, 1058, easeOut(L(T0.land, T0.hold), 1.5)) : mix(mix(1058 + 14 * L(2.1, T0.yank), 1184, easeOut(fly, 1.7)), rest, back); run = t < T0.hold ? 1 : 0;
      lean = t < T0.hold ? -.05 : mix(mix(-.12, -.74 + Math.sin(q * 50) * .035, pullH) - .42 * Math.sin(fly * Math.PI * .75), -.26, back); hip = .09 * pullH * (1 - back); sag = t < T0.hold ? 34 : mix(mix(34, 1, pullH), 12, back) + (fly > 0 && fly < 1 ? 10 : 0); kick = fly * (1 - back);
    }
    const heave = Math.sin(st(S.time) * 5.2) * .012, pose = { armL: [.27, -.64 + heave], armR: [.20, -.57 + heave], hx: -.10 - .06 * clamp(-lean - .3), footL: [.16 + .14 * kick, -.01 - .20 * kick], footR: [-.02 + .06 * kick, -.05 * kick], tilt: .12, hip }; if (run > 0) { delete pose.footL; delete pose.footR; }
    const gy = ropeY(x); X.man = person(gl, { x, y: gy, s, dir: -1, c: 1, v, ph: run ? q * 2.6 : 0, go: run, lean: lean + wob * .015, pose, ground: z => ropeY(z), look: [clamp(.5 - S.px * .8, -1, 1), S.py * .8], blink: (S.time % 3.7) < .16, w: 7.6 });
    if (!film.on) return; const h = X.man.hands[0]; if (ax > h[0] - 24) return; const Q = []; for (let i = 0; i <= 60; i++) { const u = i / 60; Q.push([mix(ax - 16, h[0], u), mix(ay, h[1], u) + Math.sin(u * Math.PI) * sag]); } const fx = 912 + px * 4, cut = clamp((fx - Q[0][0]) / (Q[60][0] - Q[0][0])), W = { w: 4.6, seed: 91, v, boil: .9, taper: 4 }; if (cut > 0) gl.stroke(flat(Q), { ...W, c: 2, b: cut }); if (cut < 1) gl.stroke(flat(Q), { ...W, c: 1, a: cut });
  }
}
