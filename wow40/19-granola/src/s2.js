import { clamp, mix, span, smooth, easeOut, easeIn, easeInOut, backOut, seeded, hash } from './stage.js';
import { COL } from './gl.js';
import { resample, person, flat } from './shapes.js';
export const st = (t, f = 12) => Math.floor(t * f + 1e-6) / f;
/* ---------- 2 : meetings bury the page ---------- */
const GX = 884, LAB = ['09:00 주간 회의', '09:30 회의 준비 회의', '10:00 일정 맞추기', '10:30 지난 회의 정리', '11:00 팀 공유', '11:30 일대일 면담', '13:00 고객 통화', '13:30 기획 검토', '14:00 다시 고객 통화', '15:00 채용 면접', '16:00 전체 공유', '17:00 내일 회의 잡기'];
const PAL = [COL.forest, COL.milk, COL.sage, COL.mint, COL.forest, COL.leaf, COL.milk, COL.deep];
let L2;
function slips() {
  if (L2) return L2; const r = seeded(19), a = [];
  for (let row = 0; row < 9; row++) for (let c = 0; c < 4; c++) { const right = c === 3, w = 262 + r() * 60, x = right ? 1090 + (r() - .5) * 60 : 128 + c * 250 + (r() - .5) * 60, y = 34 + row * 82 + (r() - .5) * 26; a.push({ x: right ? Math.max(x, 906 + w / 2 + 6) : Math.min(x, 858 - w / 2), y, w, h: 66 + r() * 26, r: (r() - .5) * .13, c: PAL[(row * 3 + c * 5 + (r() * 3 | 0)) % 8], l: (row + c * 5) % 12, k: r(), right }); }
  a.sort((p, q) => p.k - q.k); a.forEach((s, i) => { s.i = i; s.t = 1.2 * Math.pow((i + 1) / 36, .6); });
  const big = [[352, 122, 610, 212, -.045, COL.mint, 1], [440, 358, 640, 218, .028, COL.milk, 1], [522, 594, 650, 222, -.02, COL.forest, 2]].map((b, i) => ({ x: b[0], y: b[1], w: b[2], h: b[3], r: b[4], c: b[5], ink: b[6], big: true, i: 40 + i, k: i, t: 1.48 + i * .19 }));
  const note = { x: 1093, y: 392, w: 338, h: 372, r: 0, c: COL.milk, note: true, right: true, i: 44, k: .5, t: 2.06 }; return L2 = [...a, ...big, note];
}
function atlas(X) { if (X.atlas) return X.atlas; const c = document.createElement('canvas'); c.width = 640; c.height = 12 * 160; const g = c.getContext('2d'); g.font = '58px Title'; g.textBaseline = 'middle'; LAB.forEach((l, i) => { g.fillStyle = '#fff'; g.fillText(l, 34, i * 160 + 80, 580); }); return X.atlas = X.gl.tex(c); }
export const pctOf = S => S.user.gap ?? 1.5;
/** t: seconds of the landing (99 = all there) ; pct: the gap */
export function scene2(X, S, o = {}) {
  const gl = X.gl, t = o.t ?? 99, pct = o.pct ?? pctOf(S), w = pct / 100 * 1280, L = GX - w * GX / 1280, R = L + w, L0 = GX - 19.2 * GX / 1280, T = atlas(X), dl = L - L0, dr = R - (L0 + 19.2), px = S.px;
  const jig = i => pct > 1.6 ? (hash(i * 3.1 + Math.floor(pct)) - .5) * .05 * clamp((pct - 1.5) / 10) : 0;
  const land = (s, f) => { const d = t - s.t; if (d < 0) return null; const k = Math.floor(d * 12); return k >= 3 ? [1, 12, 0] : [[1.55, 120, .10], [1.13, 46, -.03], [.985, 5, .008]][k]; };
  const back = (x0, x1, at, sd) => { const q = land({ t: at }); if (!q) return; gl.paper({ x: (x0 + x1) / 2, y: 360, w: x1 - x0, h: 760, s: q[0], col: COL.deep, H: q[1], seed: sd, rough: 0, lit: 1, core: COL.orange }); };
  back(-300 + dl, L, .98, 5); back(R, 1580 + dr, 1.02, 6);
  for (const s of slips()) {
    const q = land(s); if (!q) continue; const lag = 1 + s.k % 1 * .10, x = s.x + (s.right ? dr : dl) * lag + px * (s.big ? 3 : 1), y = s.y, r = s.r + q[2] * (s.i % 2 ? 1 : -1) + jig(s.i), dark = s.c === COL.forest || s.c === COL.deep || s.c === COL.sage;
    if (x + s.w < -60 || x - s.w > 1340) continue;
    gl.paper({ x, y, w: s.w, h: s.h, r, s: q[0], col: s.c, H: q[1] * (s.big ? 1.5 : 1) * .75, seed: s.i, rough: 4, pic: null });
    if (!s.big && !s.note) gl.imgAt(T, [0, s.l / 12, 1, (s.l + 1) / 12], { x: x, y, w: s.w * .96, h: s.w * .24, r, s: q[0], tint: dark ? COL.milk : COL.forest, a: dark ? .92 : .95 });
    if (s.big) X.word('회의,', 196, x - 14 * q[0], y + 4, { col: s.ink === 2 ? COL.milk : COL.forest, H: 3, r, s: q[0], fat: 2.4, spacing: -.02 });
    if (s.note && o.words) gl.img(o.words, [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h], { x: x - s.x, y: 0, r: q[2] + jig(s.i), s: q[0] });
  }
  // the light that leaks
  const on = clamp((t - 1.05) / .25), fade = clamp((60 - pct) / 40) * on; if (fade > 0) { const m = (L + R) / 2, fl = 1 + .05 * Math.sin(S.time * 2.1) + .03 * Math.sin(S.time * 5.3); gl.glow(m, 360, 80 + w * .8, 470, COL.orange, .62 * fade * fl); gl.glow(m, 360, 260 + w, 620, COL.orange, .20 * fade * fl); if (w < 60) gl.glow(m, 330 + 40 * Math.sin(S.time * .5), 16, 330, [1, .78, .62], .85 * fade * fl); }
}
/* ---------- 3 : two shiny drafts ---------- */
export const DR = [{ x: 688, y: 316, w: 352, h: 486, r: -.05 }, { x: 1024, y: 340, w: 352, h: 486, r: .055 }];
function drafts(X) {
  if (X.dr) return X.dr; const K = 2, mk = f => { const c = document.createElement('canvas'); c.width = 352 * K; c.height = 486 * K; const g = c.getContext('2d'); g.scale(K, K); g.lineCap = g.lineJoin = 'round'; f(g); return X.gl.tex(c, 0, 0, { mip: true }); }, F = '#143C2E', O = '#FF5F38', M = '#CBE8D8', W = '#FBF6E9';
  const r = seeded(3), hand = (g, x0, y0, x1, y1, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); const n = Math.max(4, Math.hypot(x1 - x0, y1 - y0) / 14 | 0); for (let i = 0; i <= n; i++) { const u = i / n; g[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * u + (r() - .5) * 1.8, y0 + (y1 - y0) * u + (r() - .5) * 1.8); } g.stroke(); };
  const box = (g, x, y, w, h, c, lw = 3, fill) => { if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); } hand(g, x, y, x + w, y, lw, c); hand(g, x + w, y, x + w, y + h, lw, c); hand(g, x + w, y + h, x, y + h, lw, c); hand(g, x, y + h, x, y, lw, c); };
  const one = mk(g => { g.fillStyle = F; g.font = '34px Title'; g.fillText('① 실시간 AI 메모', 26, 52); box(g, 24, 74, 304, 92, F, 3, F); for (let i = 0; i < 27; i++) { const h = 8 + 60 * Math.abs(Math.sin(i * .9) * Math.sin(i * .37 + 1)); hand(g, 40 + i * 10.4, 120 - h / 2, 40 + i * 10.4, 120 + h / 2, 5, i % 4 ? M : O); }
    for (let i = 0; i < 9; i++) { const y = 196 + i * 21; hand(g, 26, y, 26 + 60 + r() * 110, y, 4, i % 3 === 0 ? O : F); } box(g, 212, 184, 116, 84, F, 3, M); g.strokeStyle = O; g.lineWidth = 11; g.beginPath(); g.arc(250, 226, 22, -1.6, 2.4); g.stroke(); for (let i = 0; i < 4; i++) hand(g, 286, 204 + i * 15, 316, 204 + i * 15, 4, F); box(g, 212, 282, 116, 96, F, 3, O); for (let i = 0; i < 5; i++) hand(g, 228 + i * 21, 366, 228 + i * 21, 350 - i * 12, 9, W); box(g, 24, 396, 304, 64, F, 3, M); g.fillStyle = F; g.font = '24px Title'; g.fillText('지금 요약 중… 지금 분석 중…', 36, 436); });
  const two = mk(g => { g.fillStyle = F; g.font = '34px Title'; g.fillText('② Tab으로 완성', 26, 52); for (let i = 0; i < 6; i++) { const y = 92 + i * 27, a = 40 + r() * 60; hand(g, 26, y, 26 + a, y, 6, F); hand(g, 40 + a, y, 300 - r() * 40, y, 6, O); }
    box(g, 40, 262, 272, 168, F, 5, F); box(g, 50, 254, 252, 150, F, 4, M); g.fillStyle = F; g.font = '92px Title'; g.fillText('Tab', 84, 362); hand(g, 246, 320, 280, 320, 7, O); hand(g, 266, 306, 281, 320, 7, O); hand(g, 266, 334, 281, 320, 7, O); hand(g, 286, 302, 286, 338, 7, O); g.fillStyle = F; g.font = '22px Title'; g.fillText('몇 글자만 치고 Tab', 84, 462); });
  return X.dr = [one, two];
}
const star = (gl, x, y, s, c, v, sd) => { gl.stroke(flat([[x, y - s], [x + s * .06, y], [x, y + s]]), { w: s * .34, c, seed: sd, v, boil: 1.2, taper: s, press: 0 }); gl.stroke(flat([[x - s * .8, y], [x, y - s * .05], [x + s * .8, y]]), { w: s * .34, c, seed: sd + 1, v, boil: 1.2, taper: s, press: 0 }); };
export const dstate = (S, i) => (S.user.d || [])[i] || null;      // [mode 1 held | 2 thrown, x, y, time]
export function scene3(X, S, o = {}) {
  const gl = X.gl, v = X.v, P = drafts(X), px = S.px, py = S.py, tt = o.t ?? 99; gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.orange, shadow: 0, rough: 0, seed: 7 });
  const both = [0, 1].every(i => { const d = dstate(S, i); return d && d[0] === 2 && S.time - d[3] > .5; });
  // what stays
  if (!o.dy) gl.paper({ x: 856, y: 330, w: 432, h: 360, r: -.012, col: COL.milk, H: 9, seed: 12 }); if (both) { const u = st(Math.min(S.time - Math.max(dstate(S, 0)[3], dstate(S, 1)[3]) - .5, 9)); X.word('빈 종이', 104, 856, 296, { col: COL.forest, H: 2, r: -.02, fat: 1, shadow: .6, each: i => u > i * .08 ? {} : false }); X.word('한 장', 72, 856, 400, { col: COL.forest, H: 2, r: -.02, shadow: .6, each: i => u > .3 + i * .08 ? {} : false }); }
  // the bin
  const bin = X.shapes.poly('bin', [[-78, -92], [80, -88], [58, 120], [-58, 118]], 60, .6), bx = 1190, by = 660; gl.paper({ x: bx, y: by - 92, w: 156, h: 26, r: .01, col: COL.deep, H: 4, seed: 3, rough: 3 });
  const wad = (x, y, r, s, c) => gl.crumple(gl.soft1 || (gl.soft1 = gl.tex(new Uint8Array([251, 246, 233, 255]), 1, 1)), { x, y, w: 352, h: 330, r, ry: r * 2, s, u: 1, back: c }); wad(bx - 34, by - 106, 1, .72, COL.mint); wad(bx + 36, by - 118, 2.6, .80, COL.milk);
  const thrown = [];
  DR.forEach((D, i) => {
    const d = dstate(S, i), id = S.time * .8 + i * 2; let x = D.x + px * 5, y = D.y + py * 4 + (o.dy || 0), r = D.r + Math.sin(st(S.time, 8) * 1.1 + i * 2) * .006;
    if (tt < 90) { const k = Math.floor((tt - i * .1) * 12); if (k < 0) return; }
    if (!d) { gl.paper({ x, y, w: D.w, h: D.h, r, col: i ? COL.milk : COL.mint, H: 20, seed: 14 + i, pic: P[i], bend: .05 * Math.sin(id) }); const c = Math.cos(r), s = Math.sin(r), at = (a, b) => [x + a * c - b * s, y + a * s + b * c];
      // glitter
      for (let k = 0; k < 7; k++) { const ph = S.time * (.5 + hash(k + i * 9) * .4) + hash(k * 3 + i), q = ph - Math.floor(ph), n = Math.floor(ph), a = hash(n * 7 + k * 13 + i * 31), b = hash(n * 3 + k * 5 + i * 17), sz = Math.sin(st(q, 10) * Math.PI) * (15 + 22 * hash(k)); if (sz < 4) continue; const e = k % 2, [X0, Y0] = at((e ? (a < .5 ? -1.02 : 1.02) * D.w / 2 : (a - .5) * D.w), (e ? (b - .5) * D.h : (b < .5 ? -1.0 : 1.0) * D.h / 2)); star(gl, X0, Y0, sz, k % 3 ? 2 : 1, v, k * 2 + i * 20); }
      return; }
    const age = S.time - d[3]; if (d[0] === 1) { const u = clamp(Math.hypot(d[1], d[2]) / 420) * .8; gl.glow(x + d[1] + 20, y + d[2] + 34, D.w * .62, D.h * .52 * (1 - u * .4), COL.deep, .34); gl.crumple(P[i], { x: x + d[1], y: y + d[2], w: D.w, h: D.h, r: D.r + d[1] * .0006, ry: 0, u, back: COL.sage, base: i ? COL.milk : COL.mint }); return; }
    const u = clamp(st(age) / .75), X0 = x + d[1], Y0 = y + d[2], X1 = bx - 22 + i * 44, Y1 = by - 156 - i * 16, cr = mix(clamp(Math.hypot(d[1], d[2]) / 420) * .8, 1, clamp(u * 1.8)), bnc = u >= 1 ? 0 : 0; thrown.push([P[i], { x: mix(X0, X1, u), y: mix(Y0, Y1, u) - Math.sin(u * Math.PI) * 230 + bnc, w: D.w, h: D.h, r: D.r + u * 7 + i, ry: u * 3.4, s: mix(1, .72, u), u: cr, back: COL.sage, base: i ? COL.milk : COL.mint }]);
  });
  thrown.forEach(([p, q]) => gl.crumple(p, q)); gl.paper({ shape: bin, x: bx, y: by, col: COL.forest, H: 14, seed: 3 });
  const tw = o.tw ?? 99, ea = n => i => { const k = Math.floor((tw - n - i * .05) * 12); return k < 0 ? false : k > 2 ? {} : { y: [-190, 14, -5][k], r: [.5, -.08, .02][k], H: [90, 5, 14][k] }; };
  X.word('화려한 걸', 124, 262 + px * 2, 126, { col: COL.forest, H: 9, r: -.03, fat: 2.4, spacing: -.03, each: ea(0) }); { const k = Math.floor((tw - .24) * 12); if (k >= 0) gl.paper({ x: 262 + px * 2, y: 276, w: 408, h: 168, r: k > 2 ? -.045 : [-.08, -.03, -.05][k], s: k > 2 ? 1 : [1.10, .98, 1.01][k], col: COL.forest, H: k > 2 ? 11 : [70, 4, 14][k], seed: 28, rough: 6 }); }
  X.word('버렸다', 150, 262 + px * 2, 274, { col: COL.milk, H: 5, r: -.03, fat: 2.6, spacing: -.03, each: i => { const k = Math.floor((tw - .3 - i * .05) * 12); return k < 0 ? false : k > 2 ? {} : { y: [-24, -8, 3][k], r: [.2, -.08, .02][k], H: [40, 3, 8][k] }; } });
}
/* ---------- 4 : one blank sheet ---------- */
export const NOTE = [['예산 줄이기?', 218, -.03], ['금요일까지!', 372, .015], ['로고 다시', 526, -.018]];
/** when the meeting was over, on the clock of the deck ; 0 = not yet. user.end: 0 untouched, -1 wiped by hand. Stills show the sheet filled in */
export const WAIT4 = 2.7, endOf = S => S.user.end > 0 ? S.user.end : S.user.end === 0 && S.still && (S.from === 4 || (S.scene === 4 && S.settled)) ? S.time - 99 : 0;
export function scene4(X, S, o = {}) {
  const gl = X.gl, v = X.v, e = endOf(S), p = e ? (o.full ? 99 : st(Math.max(0, S.time - e), 24)) : 0, px = S.px, py = S.py; gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.orange, shadow: 0, rough: 0, seed: 7 }); gl.paper({ x: 640 + px * 2, y: 362 + py * 2, w: 1236, h: 690, r: -.003, col: COL.milk, H: 13, rough: 7, seed: 9 });
  const hole = X.shapes.poly('hole', Array.from({ length: 24 }, (_, i) => { const q = i / 24 * 6.2832; return [Math.cos(q) * 7.5, Math.sin(q) * 7]; }), 10, 2); for (let i = 0; i < 24; i++) gl.paper({ shape: hole, x: 54 + i * 51 + px * 2, y: 36 - (i - 12) * .15 + py * 2, col: [.86, .28, .15], shadow: 0, lit: .9, core: [.45, .13, .08], H: 1, seed: i }); // torn from a pad
  { const w = n => clamp(((o.tw ?? 99) - n) / .3), L = (p, sd, a, W = 11) => gl.stroke(resample(p, 34, false), { w: W, c: 0, seed: sd, v, boil: 1.5, b: a, taper: 16 }); L([[96, 430], [190, 422], [300, 429], [424, 418]], 50, w(.75)); L([[408, 432], [300, 440], [196, 436], [120, 442]], 51, w(.9), 8); } // the marker had an opinion too
  NOTE.forEach(([w, y, r], i) => X.word(w, 92, 262, y, { col: COL.forest, H: 0, shadow: 0, lit: 0, r: r + (hash(v + i * 5) - .5) * .008, fat: .6 + v * .25, spacing: -.03, each: k => { const n = (o.tw ?? 99) - i * .28 - k * .06; return n < 0 ? false : { x: (hash(k + v * 7 + i) - .5) * 1.6, y: (hash(k * 3 + v * 5 + i) - .5) * 1.6 }; } }));
  if (p > 0) NOTE.forEach(([w, y], i) => { const u = easeInOut(span(p, .05 + i * .3, .55 + i * .3), 2), x0 = 262 + X.shapes.word(w, 92, { fat: .6, spacing: -.03 }).width / 2 + 18, A = []; for (let k = 0; k <= 30; k++) { const q = k / 30; A.push([mix(x0, 640, q), mix(y + 8, y - 18, smooth(q)) + Math.sin(q * 9) * 5]); } gl.stroke(flat(A), { w: 5.5, c: 0, seed: 60 + i, v, boil: .8, b: u, taper: 8 }); for (let b = 0; b < 3; b++) { const B = [], yb = y - 18 + (b - 1) * 26; for (let k = 0; k <= 12; k++) { const q = k / 12; B.push([mix(600, 648, q), mix(A[27][1], yb, smooth(q))]); } gl.stroke(flat(B), { w: 3.6, c: 0, seed: 66 + i * 3 + b, v, boil: .6, b: clamp(u * 2.2 - 1.2), taper: 4 }); } });
  // the button is a scrap of orange paper
  if (o.noUI) return; const hov = !o.still && S.x > 900 && S.x < 1180 && S.y > 588 && S.y < 676, since = S.time - e, idle = !e && S.user.end === 0 && S.scene === 4 && S.settled ? S.t - S.dur - WAIT4 : -9, dn = (hov && S.down) || (e && since < .2); gl.paper({ x: 1056 + px * 3, y: 632 + py * 2, w: 252, h: 82, r: -.025, col: COL.orange, H: dn ? 2 : hov || idle > -.4 ? 17 : 9, s: dn ? .95 : idle > -.4 ? 1.03 : 1, seed: 22, rough: 5 });
}
/* ---------- 5 : the stairs ---------- */
export const STEP = 1280 / 9, topOf = i => 244 + i * 54, RAIL = x => topOf(0) - 122 + (x + 40) * 54 / STEP;
const sm0 = x => 244 + (x / STEP - .4) * 54;
const gnd = x => { const i = Math.floor(x / STEP); return topOf(i); };
export function walk5(S) { // where the little person is, and how hard they are falling
  const C = 12.5, ph = (S.time + 5.6 + C * 20) % C, at = 4.6; let x = ph < at ? mix(-90, 548, ph / at) : ph < at + 2.5 ? 548 + 26 * easeOut(clamp((ph - at) / .3)) : mix(574, 1400, (ph - at - 2.5) / (C - at - 2.5)), f = ph - at; const tr = S.user.trip; let q = f > 0 && f < 2.5 ? f : -1;
  if (tr && tr[0] <= S.time && q < 0) { const a = S.time - tr[0]; if (a < 2.4) { q = a; x = tr[1]; } else if (a < 3.6) x = mix(tr[1], x, smooth((a - 2.4) / 1.2)); }
  const lit = q < 0 ? 0 : clamp(q / .1) * (1 - smooth(span(q, 1.75, 2.45))); return { x, q, lit, ph };
}
export function scene5(X, S, o = {}) {
  const gl = X.gl, v = X.v, W = walk5(S), lit = (o.lit ?? 1) * W.lit, px = S.px; gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.night, shadow: 0, rough: 0, seed: 11, shade: 1 + lit * .7 });
  const strip = o.strip; for (let i = 8; i >= 0; i--) { const near = Math.exp(-((((i + .5) * STEP - W.x) / 300) ** 2)) * lit; if (strip) { strip(i, near); continue; } gl.paper(stair(i, near)); }
  if (o.bare) return;
  const amb = (o.lit ?? 1) * (1 - W.lit); if (amb > .01) { gl.glow(W.x + 10, sm0(W.x) - 60, 430, 250, [.36, .72, .58], .17 * amb); }
  if (lit > 0) { gl.glow(W.x + 20, RAIL(W.x) + 20, 520, 250, COL.orange, .34 * lit); }
  const go = W.q < 0 ? 1 : 0, sm = q => { const i = Math.floor(q / STEP), e = q / STEP - i; return e > .82 ? mix(topOf(i), topOf(i + 1), smooth((e - .82) / .18)) : topOf(i); }; const s = 128, X0 = W.x, y = sm(X0 - 4) + (o.my || 0), qf = st(Math.max(0, W.q)), sl = W.q < 0 ? 0 : easeOut(qf / .32, 2) * (1 - smooth(span(qf, 1.8, 2.4)));
  const rail = (al, w, c) => { const A = [], n = 60; for (let i = 0; i <= n; i++) { const x = mix(-60, 1340, i / n); A.push([x, RAIL(x) + 7 * Math.exp(-(((x - X0 - 40) / 90) ** 2)) * sl]); } gl.stroke(flat(A), { w, c, seed: 77, v, boil: 1.1, al, taper: 6 }); };
  if (amb > .01) { for (let i = 0; i < 10; i++) { const x = (i + .5) * STEP; gl.stroke(resample([[x, RAIL(x) + 2], [x, topOf(i) - 1]], 14, false), { w: 5.5, c: 1, seed: 80 + i, v, boil: .9, al: .8 * amb, taper: 3 }); } rail(.9 * amb, 11, 1); } // it was there all along
  if (lit > .02) { for (let i = 0; i < 10; i++) { const x = (i + .5) * STEP; gl.stroke(resample([[x, RAIL(x) + 2], [x, topOf(i) - 1]], 14, false), { w: 5.5, c: 0, seed: 80 + i, v, boil: .9, al: lit * .85, taper: 3 }); } rail(lit, 13, 0); rail(lit * .9, 3.4, 7); }
  if (!o.noMan) { const hx = X0 + 46, hd = [(hx - X0) / s, (RAIL(hx) + 7 - y) / s]; const wob = sl * Math.sin(qf * 16) * .05 * (1 - span(qf, .4, 1.4));
    X.man = person(gl, { x: X0, y, s, dir: 1, c: 2, v, ph: X0 / 74 * .5, go: go, lean: .05 + sl * .52 + wob, pose: sl > 0 ? { armR: [mix(.1, hd[0], sl), mix(-.45, hd[1], sl)], armL: [mix(-.1, -.30, sl), mix(-.45, -.98 + wob, sl)], footL: [mix(-.07, -.30, sl), mix(0, -.05, sl)], footR: [mix(.08, .34, sl), mix(0, -.17 + wob, sl)], hip: .07 * sl, hx: -.12 * sl, tilt: -.2 * sl } : {}, ground: q => sm(q) + (o.my || 0), look: [.3, sl * .9], w: 7 }); }
  // while nothing happens: only a cold edge of light on the steps, and the dust
}
export const stair = (i, near = 0) => { const t = topOf(i), d = i / 9, k = mix(.95, .42, d), w = (i + 1) * STEP + 200, c = [mix(.078, .36, near * .8), mix(.235, .155, near * .8), mix(.180, .105, near * .8)]; return { x: (i + 1) * STEP - w / 2, y: t + 30, w, h: 61, col: c.map(q => q * k), H: 13, seed: 30 + i, rough: 2, lit: .8, bend: .10, core: [mix(.30, .95, near) * k + .05, mix(.52, .42, near) * k + .05, mix(.43, .28, near) * k + .05] }; };
