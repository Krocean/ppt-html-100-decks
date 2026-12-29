import { clamp, mix, span, smooth, easeOut, easeInOut, hash, seeded } from './stage.js';
import { COL } from './gl.js';
import { resample, person, flat, tangle as tangle0, soften } from './shapes.js';
import { data, morph } from './s1.js';
const st = (t, f = 12) => Math.floor(t * f + 1e-6) / f;
const ell = (cx, cy, rx, ry, a0, a1, n, f) => { const o = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const u = i / (n - 1), a = mix(a0, a1, u), k = f ? f(u, a) : 1; o[i * 2] = cx + Math.cos(a) * rx * k; o[i * 2 + 1] = cy + Math.sin(a) * ry * k; } return o; };
/* ---------- 6 : a crooked face ---------- */
export const FACE = { x: 902, y: 326, r: 252 }, SL = [716, 1088, 652];
export function face(X, S, x, y, R, w, alive = 1) { // w: how crooked, 0 = ruler, 1 = by hand
  const gl = X.gl, v = w > .02 ? X.v : 0, b = w * R * .011, k = R / 252, T = 6.2832, c = 0, L = (P, W, sd, o = {}) => gl.stroke(P, { w: W * k, c, seed: sd, v, boil: b, press: .42 * w, taper: mix(W * k * .5, W * k * 1.6, w), fr: .02 / k, ...o });
  // the head: three goes at one circle that never quite meet
  const f = n => (u, a) => 1 + w * (.045 * Math.sin(a * 2 + n * 1.9) + .03 * Math.sin(a * 3 + n * 4.1) + .05 * (u - .5) * (n - 1));
  L(ell(x + w * 3 * k, y, R, R, -1.9, -1.9 + T * mix(1.03, 1.09, w), 130, f(0)), 27, 1); if (w > .02) { L(ell(x - 5 * k * w, y + 4 * k * w, R, R, -1.2, -1.2 + T * 1.03 * w, 130, f(1.6)), 15 * Math.min(1, w * 2), 2, { c: .3 }); L(ell(x + 6 * k * w, y - 3 * k * w, R, R, 1.9, 1.9 + T * .9 * w, 120, f(2.5)), 9 * Math.min(1, w * 2), 3, { c: .15 }); }
  const lx = clamp((S.x - x) / 500, -1, 1) * 17 * k * w * alive, ly = clamp((S.y - y) / 380, -1, 1) * 13 * k * w * alive, bl = w > .3 && (S.time % 4.3) < .17 && alive > .5;
  const eye = (ex, ey, r, sd) => { if (bl) return L(flat([[ex - r * .8, ey], [ex, ey + r * .22], [ex + r * .8, ey - 2 * k]]), 13, sd); if (w > .05) L(ell(ex, ey, r, r * 1.12, .4 + sd, .4 + sd + T * 1.06, 40, u => 1 + w * .09 * Math.sin(u * 12 + sd)), 9 * w + 1, sd, { c: 1 }); const q = r * mix(.62, .40, w); L(ell(ex + lx, ey + ly, q * .5, q * .5, 0, T * 1.7, 26), q * 1.05 / k, sd + 9, { c: 1, press: 0, taper: 2 }); };
  eye(x - 84 * k, y - mix(56, 72, w) * k, mix(38, 47, w) * k, 5); eye(x + 88 * k, y - mix(56, 44, w) * k, mix(38, 33, w) * k, 6);
  if (w > .05) L(flat([[x + 4 * k, y - 34 * k], [x + 16 * k, y - 4 * k], [x + 33 * k, y + 30 * k], [x + 12 * k, y + 42 * k], [x - 8 * k, y + 36 * k]].map(p => [mix(x, p[0], 1), p[1]])), 12 * w, 7, { c: 1 });
  const M = []; for (let i = 0; i <= 34; i++) { const u = i / 34 * 2 - 1; M.push([x + u * mix(112, 126, w) * k + w * 10 * k, y + (mix(62, 92, w) + (1 - u * u) * mix(66, 42, w) + w * (u * -30 + Math.sin(u * 7) * 6)) * k]); } L(flat(M), 21, 8, { c: 1 });
  if (w > .05) { L(flat([[x - 132 * k, y - 142 * k], [x - 92 * k, y - 158 * k], [x - 44 * k, y - 138 * k]]), 13 * w, 21, { c: 1 }); L(flat([[x + 52 * k, y - 104 * k], [x + 90 * k, y - 128 * k], [x + 140 * k, y - 104 * k]]), 13 * w, 22, { c: 1 }); for (let i = 0; i < 6; i++) { const a = -2.05 + i * .17; L(resample([[x + Math.cos(a) * R * .99, y + Math.sin(a) * R * .99], [x + Math.cos(a - .05) * R * (1.10 + .03 * (i % 2)), y + Math.sin(a - .05) * R * (1.10 + .03 * (i % 2))], [x + Math.cos(a + .10) * R * (1.17 + .06 * hash(i)), y + Math.sin(a + .10) * R * (1.17 + .06 * hash(i))]], 12, false), 11 * w, 30 + i, { c: .2 }); } }
}
export const wobOf = S => S.user.wob ?? 1;
export function scene6(X, S, o = {}) {
  const gl = X.gl, w = wobOf(S), px = S.px, f = o.face || FACE; gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.mint, shadow: 0, rough: 0, seed: 15 }); if (o.ground) return;
  face(X, S, f.x, f.y, f.r, w, 1); const tw = o.tw ?? 99, ea = n => i => { const k = Math.floor((tw - n - i * .07) * 12), j = w * (hash(i * 3 + n * 9) - .5); return k < 0 ? false : { y: (k > 2 ? 0 : [-160, 12, -4][k]) + j * 16, r: j * .18 + (k > 2 ? 0 : [.4, -.06, .02][k]), H: k > 2 ? 9 : [80, 5, 12][k] }; };
  X.word('일부러', 150, 262 + px * 2, 122, { col: COL.forest, H: 9, r: -.02 * w, fat: 2.6, spacing: -.03, each: ea(0) }); X.word('삐뚤게', 176, 288 + px * 2, 282, { col: COL.forest, H: 9, r: .025 * w, fat: 2.8, spacing: -.03, each: i => { const m = ea(.3)(i), k = Math.floor((tw - .3 - i * .07) * 12); return m && k < 3 ? { ...m, y: [-26, -8, 3][k] } : m; } });
  if (o.noUI) return; const sx = mix(SL[0], SL[1], w), P = [], n = 40; for (let i = 0; i <= n; i++) { const u = i / n; P.push([mix(SL[0], SL[1], u), SL[2] + u * u * Math.sin(u * 40) * 7]); } gl.stroke(flat(P), { w: 5, c: 1, seed: 44, v: X.v, boil: .4, taper: 4 }); gl.paper({ x: sx, y: SL[2], w: 34, h: 46, r: .1 * w, col: COL.orange, H: 9, seed: 3, rough: 5 });
}
/* ---------- 7 : one sheet becomes six ---------- */
export const U = [236, 316], ONE = [176, 512], SIX = [0, 1, 2, 3, 4, 5].map(i => [606 + (i % 3) * 252, 190 + Math.floor(i / 3) * 330]);
function sheets(X) {
  if (X.sh) return X.sh; const mk = (w, h, k, f) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); g.fillStyle = '#143C2E'; g.textBaseline = 'alphabetic'; f(g); return X.gl.tex(c); };
  const one = mk(236, 316, 2, g => { g.font = '98px Title'; g.textAlign = 'center'; g.fillText('2.5억', 116, 164, 212); g.font = '34px Title'; g.fillText('달러', 118, 208); g.font = '24px Title'; g.fillText('2025년 5월', 118, 52); });
  const rear = mk(236, 316, 2, g => { g.strokeStyle = '#FBF6E9'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 9; g.beginPath(); for (let x = 62; x <= 174; x += 4) g.lineTo(x, 158 + 15 * Math.sin((x - 62) * .112)); g.stroke(); });
  const six = mk(740, 646, 1.6, g => { g.textAlign = 'center'; g.font = '430px Title'; const w = g.measureText('15억').width; g.save(); g.translate(370, 0); g.scale(Math.min(1.25, 712 / w), 1.22); g.fillText('15억', 0, 366); g.restore(); g.font = '46px Title'; g.fillText('달러', 660, 610); g.textAlign = 'left'; g.font = '30px Title'; g.fillText('2026년 3월', 26, 48); });
  return X.sh = { one, six, rear };
}
export const invOf = S => S.user.inv ? S.time - S.user.inv : 0;
const DEAL = 1.06, BACK = COL.orange; // the sheets fly face down, their backs in the paper of the table with one drawn wave, and turn over where they land: big and quick, but no flicker

export function scene7(X, S, o = {}) {
  const gl = X.gl, T = sheets(X), v = X.v, px = S.px, py = S.py, t = o.t ?? 99; gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.orange, shadow: 0, rough: 0, seed: 17 });
  const hv = i => { const p = i < 0 ? ONE : SIX[i]; return !o.still && Math.abs(S.x - p[0]) < 118 && Math.abs(S.y - p[1]) < 158 ? 1 : 0; };
  if (!o.noOne) gl.paper({ x: ONE[0] + px * 3, y: ONE[1] + py * 3, w: U[0], h: U[1], r: -.022, col: COL.milk, H: 11 + hv(-1) * 9, seed: 40, pic: T.one, rough: 3.5 });
  SIX.forEach((p, i) => { const k = Math.floor((t - DEAL - [4, 2, 0, 5, 3, 1][i] * .1) * 12); if (k < 0) return; const u = Math.min(1, (k + 1) / 4), e = u >= 1 ? 1 : easeOut(u, 2), r = (hash(i * 4.7 + 2) - .5) * .05; gl.paper({ x: mix(ONE[0], p[0], e) + px * 4, y: mix(ONE[1], p[1], e) - Math.sin(e * Math.PI) * 70 + py * 3, w: U[0], h: U[1], r: r + (1 - e) * (i % 2 ? 1.4 : -1.1), sx: k === 2 ? .3 : 1, col: k < 3 ? BACK : COL.milk, H: 11 + (1 - e) * 56 + hv(i) * 9, shadow: k < 3 ? .34 : 1, seed: 41 + i, rough: 3.5, pic: k < 3 ? T.rear : T.six, uv: k < 3 ? undefined : [(i % 3) / 3, Math.floor(i / 3) / 2, (i % 3 + 1) / 3, (Math.floor(i / 3) + 1) / 2] }); });
  // the money that came in, as area: 43 of 250, and 125 of 6 x 250
  const q = o.full && S.user.inv ? 9 : invOf(S); if (q > 0) { const fill = (cx, cy, h, a, sd) => { const P = [], n = Math.round(h / 5.2), x0 = cx - U[0] / 2 + 8, x1 = cx + U[0] / 2 - 8, yb = cy + U[1] / 2; for (let i = 0; i <= n * 2; i++) { const y = yb - 5 - (h - 10) * i / (n * 2); P.push([i % 2 ? x1 : x0, y]); } gl.stroke(resample(P, P.length * 6, false), { w: 8.6, c: .1, seed: sd, v, boil: 1.4, b: a, taper: 4 }); }; fill(ONE[0] + px * 3, ONE[1] + py * 3, U[1] * .172, easeInOut(span(q, 0, .6), 2), 70); fill(SIX[3][0] + px * 4, SIX[3][1] + py * 3, U[1] * .5, easeInOut(span(q, .5, 1.6), 2), 71); if (q > .6) gl.paper({ x: 176, y: 592, w: 204, h: 34, r: .02, col: COL.mint, H: 5, seed: 61, rough: 3 }); if (q > 1.6) gl.paper({ x: 606, y: 500, w: 214, h: 34, r: -.02, col: COL.mint, H: 5, seed: 62, rough: 3 }); }
  const tw = o.tw ?? 99, ea = n => i => { const k = Math.floor((tw - n - i * .05) * 12); return k < 0 ? false : k > 2 ? {} : { y: [-150, 12, -4][k], r: [.4, -.06, .02][k], H: [80, 5, 12][k] }; };
  X.word('한 장이', 104, 190 + px * 2, 82, { col: COL.forest, H: 9, r: -.025, fat: 2.2, spacing: -.03, each: ea(0) }); X.word('여섯 장이 됐다', 82, 246 + px * 2, 190, { col: COL.forest, H: 9, r: -.025, fat: 1.8, spacing: -.03, each: i => { const m = ea(.2)(i), k = Math.floor((tw - .2 - i * .05) * 12); return m && k < 3 ? { ...m, y: [-26, -10, 4][k] } : m; } });
  if (!o.noUI) { const hov = !o.still && S.x > 306 && S.x < 474 && S.y > 430 && S.y < 594; gl.paper({ x: 390, y: 512, w: 164, h: 164, r: .02, col: COL.forest, H: hov ? (S.down ? 2 : 14) : 8, seed: 23, rough: 4 }); }
}
/* ---------- 8 : two heads across a table ---------- */
export const F8 = { x: 288, y: 312, hw: 196, hh: 182, r: .05 };
const HS = .60, HX = -36, HY = 118;
const TN = [.3, .1, 0, .2, .12, .05, .1, .3, 0, .2, .05, .16], sd8 = k => 200 + (k < 6 ? k : k + 4);
let E;
function dat8() { if (E) return E; const tangle = (n, o) => soften(tangle0(n, o)); E = { L: [], R: [] }; for (let k = 0; k < 6; k++) { const mk = (s, cx) => tangle(230, { seed: s + k * 3, cx: cx + [-52, 56, -72, 74, 0, 8][k], cy: [262, 268, 356, 350, 312, 372][k], rx: [104, 100, 92, 92, 140, 118][k], ry: [70, 72, 60, 62, 96, 48][k], step: 12, curl: .55, zig: [.8, .75, .8, .8, .35, .85][k] }); E.L.push(mk(500, 288)); E.R.push(mk(520, 992)); } const n = E.L[0].length >> 1; E.line = [...Array(12)].map((_, k) => { const o = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = mix(40, 1240, i / (n - 1)); o[i * 2] = x; o[i * 2 + 1] = LINE(x) + (k - 5.5) * .8; } return o; }); E.tmp = new Float32Array(n * 2); return E; }
export const LINE = x => 566 + 12 * Math.sin(x * .0062) + 5 * Math.sin(x * .017 + 1);
export function film8(S) { const f = S.user.f8 || [0, 0]; return { x: F8.x + f[0], y: F8.y + f[1], hw: F8.hw, hh: F8.hh, r: F8.r - f[0] * .00013, on: 1, flex: .42, phase: S.time * .1 + S.px + 1.2, gloss: 1, H: 13 }; }
export function scene8(X, S, o = {}) {
  const gl = X.gl, d = data(X), e = dat8(), v = X.v, px = S.px, py = S.py, u = o.out || 0, q = k => { const w = clamp((u - k) / .32); return w * w; }; // out: 0..1 the set is struck
  const F = o.film === undefined ? film8(S) : o.film; gl.F = F;
  gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.mint, shadow: 0, rough: 0, seed: 1 }); const gx = 960 + 760 * q(.18); if (gx < 1700) gl.paper({ x: gx + 100, y: 360, w: 840, h: 820, col: COL.forest, H: 10, seed: 52, rough: 3 });
  const place = (sh, m, c, H, dy) => gl.paper({ shape: sh, x: m ? 1280 - HX + px * 4 : HX + px * 4, y: HY + dy + py * 3, sx: m ? -HS : HS, sy: HS, col: c, H, seed: 2 + m, lit: H ? .75 : 0, shadow: H ? 1 : 0 });
  const yl = 760 * q(.0), yr = 760 * q(.08);
  place(d.back, 0, COL.milk, 0, yl); place(d.back, 1, COL.milk, 0, yr);
  if (yl < 700) { X.word('기록', 112, 290 + px * 3, 256 + yl, { col: COL.forest, H: 3, r: -.03, fat: 1.8, spacing: -.04 }); X.word('하는 중', 98, 290 + px * 3, 366 + yl, { col: COL.forest, H: 3, r: -.03, fat: 1.8, spacing: -.05 }); X.word('나는', 108, 992 + px * 3, 256 + yr, { col: COL.forest, H: 3, r: .03, fat: 1.8, spacing: -.04 }); X.word('몰랐다', 106, 992 + px * 3, 368 + yr, { col: COL.forest, H: 3, r: .03, fat: 1.8, spacing: -.04 }); }
  if (!u) { e.L.forEach((P, k) => gl.stroke(P, { w: 11, c: TN[k], seed: 200 + k, v, boil: 1.9 })); e.R.forEach((P, k) => gl.stroke(P, { w: 11, c: TN[k + 6], seed: 210 + k, v, boil: 1.9 })); }
  place(d.head, 0, COL.forest, 13, yl); place(d.head, 1, COL.leaf, 13, yr);
  const ty = 640 + 260 * q(.12); gl.paper({ x: 640, y: ty + 14, w: 1130, h: 190, r: 0, col: COL.milk, H: 16, seed: 55, rough: 4 }); if (o.words) gl.img(o.words, [80, 560, 1120, 160], { y: ty - 640 });
  const s = '상대에게도 보이지 않는다', W = X.shapes.word(s, 88, { fat: 2, spacing: -.03 }), tw = o.tw ?? 99; X.word(s, 88, 640 + px * 2, 66 - 200 * q(.05), { col: COL.forest, H: 7, fat: 2, spacing: -.03, each: i => { const k = Math.floor((tw - i * .04) * 12); if (k < 0) return false; const m = 640 + W[i].x < gx - 320 ? {} : { col: COL.milk }; return k > 2 ? m : { ...m, y: [-150, 12, -4][k], r: [.4, -.06, .02][k] }; } });
  if (u) [...e.L, ...e.R].forEach((P, k) => gl.stroke(morph(P, e.line[k], u, .06 + k * .029, .42, .16, e.tmp), { w: mix(11, 5, smooth(span(u, .4, .9))), c: TN[k], seed: sd8(k), v, boil: 1.9 }));
  if (F && F.on) { gl.flush(); gl.film(F); } gl.F = null;
}
/* ---------- 9 : the question ---------- */
export function scene9(X, S, o = {}) {
  const gl = X.gl, v = X.v, px = S.px, tw = o.tw ?? 99; if (!o.over) gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.mint, shadow: 0, rough: 0, seed: 1 }); const e = dat8();
  if (!o.over) e.line.forEach((P, k) => gl.stroke(P, { w: 5, c: TN[k], seed: sd8(k), v, boil: 1.9 }));
  const L = S.user.ink || [], paths = L.filter(p => p.length > 5).map(p => { const a = []; for (let i = 0; i < p.length; i += 2) a.push([p[i], p[i + 1]]); return a; }); L.forEach((p, i) => { if (p.length > 3) { const a = []; for (let j = 0; j < p.length; j += 2) a.push([p[j], p[j + 1]]); let P = resample(a, Math.max(4, a.length * 3), false); gl.stroke(P, { w: 15, c: [0, .2, .1][i % 3], seed: 300 + i, v, boil: 1.7, taper: 14 }); } });
  const s1 = '기록해도 될까요?'; X.word(s1, 176, 640 + px * 3, 262, { col: COL.forest, H: 11, r: -.018, fat: 3, spacing: -.045, each: i => { const k = Math.floor((tw - i * .06) * 12); return k < 0 ? false : k > 2 ? {} : { y: [-210, 14, -5][k], r: [.5, -.08, .02][k], H: [110, 5, 15][k] }; } });
  { // the marker waits; while a line is drawn it is in the hand
    const hold = !o.over && S.down && S.y < 590 && S.settled && !S.still, mx = hold ? S.x : 1010, my = hold ? S.y : 676 + (o.mk || 0), r = hold ? -.72 : -.13, c = Math.cos(r), s = Math.sin(r), at = d => ({ x: mx + d * c, y: my + d * s, r }), H = hold ? 46 : 13; if (!o.over) { gl.paper({ ...at(16), w: 34, h: 15, col: COL.orange, H, seed: 71, rough: 2 }); gl.paper({ ...at(48), w: 44, h: 32, col: COL.forest, H, seed: 72, rough: 2 }); gl.paper({ ...at(196), w: 262, h: 50, col: COL.orange, H, seed: 73, rough: 2.5 }); gl.paper({ ...at(200), w: 150, h: 30, col: COL.milk, H: 1, seed: 74, rough: 2, shadow: .3 }); gl.paper({ ...at(334), w: 26, h: 50, col: COL.forest, H, seed: 75, rough: 2 }); }
  }
  // the little person walks on the newest line
  let x, y, dir, g; const back = q => { const n = q % 2; return n < 1 ? [n, 1] : [2 - n, -1]; }, P = paths[paths.length - 1];
  if (P && !o.over) { const len = P.reduce((a, p, i) => i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0), R = resample(P, 60, false), [u, d] = back((S.time * 62) / Math.max(120, len) + .1), i = clamp(u, .02, .98) * 59, j = Math.min(58, i | 0), f = i - j; x = mix(R[j * 2], R[j * 2 + 2], f); y = mix(R[j * 2 + 1], R[j * 2 + 3], f) - 5; dir = (R[j * 2 + 2] >= R[j * 2] ? 1 : -1) * d; }
  else { const [u, d] = back(S.time / 17 + .28); x = mix(120, 1160, u); y = LINE(x) - 6; dir = d; g = q => LINE(q) - 6 + (o.my || 0); }
  if (o.man !== 0) for (const halo of P && !o.over ? [1, 0] : [0]) X.man = person(gl, { ...(halo ? { c: 3, face: 0 } : {}), x, y: y + (o.my || 0), s: 124, dir, c: halo ? 3 : 1, v, ph: S.time * .82, go: 1, ground: g, look: [clamp((S.x - x) / 400 * dir, -1, 1), clamp((S.y - y) / 300, -1, 1)], blink: (S.time % 3.7) < .16, w: halo ? 17 : 7 });
}
