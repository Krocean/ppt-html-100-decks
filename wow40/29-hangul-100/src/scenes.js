/* scenes.js : pages 2 to 9 at rest. Each returns { list, view, ... } from the shared state only */
import { C, D0 } from './world.js';
import { bar, disc, ring, from, fill, blend, PI, mixC } from './actors.js';
import { consonant, syllable, CHO, JUNG, JONG } from './letters.js';
import { BUB, hitBubble } from './bubbles.js';
import { mix, clamp, span, smoother, smooth, easeInOut, backOut, hash, spring } from './stage.js';

export const since = (S, k, d = .5) => span(S.time - (S.user[k] ?? -99), 0, d);
/* ---------- arcs between points ---------- */
export function arc(P, Q, th, W, o) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], c = Math.hypot(dx, dy), r = Math.atan2(dy, dx), mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2;
  if (Math.abs(th) < .01) return bar(mx, my, c, W, { r, ...o });
  const R = c / (2 * Math.sin(th / 2)), m = R * (1 - Math.sin(th / 2) / (th / 2)), q = R * (1 - Math.cos(th / 2)) - m; return bar(mx + Math.sin(r) * q, my - Math.cos(r) * q, R * th, W, { r, b: th, ...o });
}
/** a bar that starts in P in the direction h */
export function arcFrom(P, h, L, th, W, o) { const R = Math.abs(th) < .01 ? 1e9 : L / th, c = Math.abs(th) < .01 ? L : 2 * R * Math.sin(th / 2), a = h + th / 2; return arc(P, [P[0] + Math.cos(a) * c, P[1] + Math.sin(a) * c], th, W, o); }

/* ---------- 2 : words without a way to write them ---------- */
export function rest2(S) {
  const t = S.time, list = [];
  BUB.forEach((b, i) => { const h = clamp(b.a * .42, 16, 92), hop = Math.pow(Math.max(0, Math.sin(t * 1.7 + hash(i) * 40)), 12) * h * .10; list.push(bar(b.tx + (i ? 0 : -8), b.ty - h * .5 - 5 + hop, h, Math.max(5, h * .16), { r: PI / 2, H: h * .5 + 8, c: C.paper, k: .9 })); });
  let X = S.px * 640, Y = -S.py * 360, id = hitBubble(X, Y), am = 1;
  if (id < 1) { const n = 4 + Math.floor(t / 2.6) * 7 % 26, b = BUB[n], u = (t / 2.6) % 1; id = n; X = b.x + (b.tx - b.x) * .3; Y = b.y - b.b * .3; am = Math.sin(PI * u); }
  return { list: fill(list), view: { cam: { x: S.px * 14, y: -S.py * 10, d: D0, tilt: S.py * .05 + .05, yaw: S.px * .07 }, light: [-420 + S.px * 200, 560 - S.py * 160, 520], shadow: C.ink, shLen: 260, base: C.paper, sheet: { open: 1, pt: [X, Y, id, am] } } };
}

/* ---------- 3 : the mouth ---------- */
export const BASIC = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ'], GROW = [['ㄱ', 'ㅋ'], ['ㄴ', 'ㄷ', 'ㅌ'], ['ㅁ', 'ㅂ', 'ㅍ'], ['ㅅ', 'ㅈ', 'ㅊ'], ['ㅇ', 'ㆆ', 'ㅎ']];
const jamo = (ch, x, y, s, w, o) => { const st = ch === 'ㆆ' ? [...consonant('ㅇ', .1, 0, .9, .74, w), { x: .5, y: 1 - w / 2, L: .84, W: w, r: 0, b: 0, s: 0 }] : consonant(ch, 0, 0, 1, 1, w); const out = st.map(k => bar(x + k.x * s, y + k.y * s, k.L * s, k.W * s, { r: k.r, b: k.b, s: k.s, ...o })); while (out.length < 4) out.push({ ...out[out.length - 1], k: 0, H: o.H * .9 }); return out.slice(0, 4); };
const FACE = (() => { // one thick line: brow, nose, lips, chin ; palate and the back of the throat
  const w = 32, P = [[236, 430], [156, 214, -.40], [168, 158, .8], [52, 30, .10], [66, -4, 1.5], [124, -4, .1], [106, -44, .5], [142, -92, 1.9]], Q = [[146, -146], [116, -206, 2.1], [140, -330, 1.9], [320, -392, .35], [356, -450, -.5]], R = [[172, -44], [300, -8, -.55], [372, -92, -.75]], T = [[470, 420], [486, 60, .06], [462, -440, -.08]], out = [];
  for (const L of [P, Q, R, T]) for (let i = 0; i < L.length; i++) { if (i) out.push(arc(L[i - 1], L[i], L[i][2], w)); if (i && i < L.length - 1) out.push(disc(L[i][0], L[i][1], w * .98)); }
  return out;
})();
const TONGUE = [ // two bars: they really take the shape of the letter
  [arc([182, -152], [392, -118], -.22, 74), arc([392, -150], [384, -372], -.10, 74)],
  [arc([200, -78], [214, -232], .16, 70), arc([196, -238], [392, -262], .12, 74)],
  [arc([170, -214], [320, -196], -.25, 72), arc([300, -196], [390, -372], -.75, 74)]];
const MARK = (j, w) => {
  if (j === 2) return jamo('ㅁ', 74, -152, 96, .2, { H: 66, c: C.yel }); if (j === 3) return jamo('ㅅ', 126, -128, 88, .24, { H: 66, c: C.yel });
  if (j === 4) return jamo('ㅇ', 372, -372, 118, .22, { H: 66, c: C.yel }); return null; };
export const JX = -524, JY = -134, JS = 232;
export function rest3(S) {
  const U = S.user, u = easeInOut(since(S, 'jA', .55), 3), j = U.j, p = U.jP, list = [];
  FACE.forEach(b => list.push({ ...b, H: 44, c: C.paper, k: .95 }));
  const ton = q => { const T = TONGUE[q < 2 ? q : 2]; return T.map(b => ({ ...b, H: 58, c: q < 2 ? C.yel : C.paper })); }, a = ton(p), b = ton(j), sway = Math.sin(S.time * 2.2) * 2.5;
  [0, 1].forEach(i => { const q = blend(a[i], b[i], u); list.push({ ...q, y: q.y + sway }); });
  const mk = q => MARK(q) || ton(q).concat(ton(q)).map(b => ({ ...b, k: 0, H: 50, W: b.W * .9 })), ma = mk(p), mb = mk(j); for (let i = 0; i < 4; i++) list.push(blend(ma[i], mb[i], u, { lift: 60 }));
  const v = easeInOut(since(S, 'gA', .5), 3), ga = jamo(GROW[U.gP[0]][U.gP[1]], JX, JY, JS, .2, { H: 64, c: C.paper }), gb = jamo(GROW[j][U.g], JX, JY, JS, .2, { H: 64, c: C.paper }); for (let i = 0; i < 4; i++) list.push(blend(ga[i], gb[i], v, { lift: 190 }));
  return { list: fill(list), view: { cam: { x: S.px * 14, y: -S.py * 10, d: D0, tilt: .16 + S.py * .05, yaw: -.10 + S.px * .07, roll: 0 }, light: [-260 + S.px * 260, 520 - S.py * 200, 640], shadow: C.ink, shLen: 330, base: C.red } };
}

/* ---------- 4 : dot, line, line ---------- */
export const BX = -196, BY = -4, BW = 118, BL = 640, LOOSE = [206, -236];
export function barAngle(S) { const u = since(S, 'rA', .62); return PI / 2 - (S.user.rot - 1 + (u >= 1 ? 1 : easeInOut(u, 2.6) + Math.sin(u * PI) * .06)) * PI / 2; }
/** where a dot sits: on a side of the bar (slot) or anywhere */
export function dotState(S) {
  const U = S.user, ang = barAngle(S), n = [0, 0], D = [U.d1, U.d2]; D.forEach(d => { if (d.side) n[d.side > 0 ? 0 : 1]++; }); const seen = [0, 0];
  return D.map(d => { const u = smoother(span(S.time - d.at, 0, .32)); let X = d.x, Y = d.y, on = 0;
    if (d.side) { const s = d.side > 0 ? 0 : 1, q = n[s] > 1 ? (seen[s]++ ? -1 : 1) * 104 : 0; const lx = q, ly = -d.side * (BW / 2 + 74); const c = Math.cos(ang), e = Math.sin(ang); const sx = BX + lx * c - ly * e, sy = BY + lx * e + ly * c; X = mix(d.x, sx, u); Y = mix(d.y, sy, u); on = u; }
    return { X, Y, on, side: d.side }; });
}
export function vowelName(S) {
  const r = ((S.user.rot % 4) + 4) % 4, s = [S.user.d1.side, S.user.d2.side], a = s.filter(x => x > 0).length, b = s.filter(x => x < 0).length;
  if (a && b) return ''; const n = a + b, V = [['ㅣ', 'ㅏ', 'ㅑ', 'ㅓ', 'ㅕ'], ['ㅡ', 'ㅜ', 'ㅠ', 'ㅗ', 'ㅛ'], ['ㅣ', 'ㅓ', 'ㅕ', 'ㅏ', 'ㅑ'], ['ㅡ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ']][r]; return V[n ? (a ? 0 : 2) + n : 0];
}
export function rest4(S) {
  const ang = barAngle(S), hop = Math.sin(PI * since(S, 'rA', .62)), list = [bar(BX, BY, BL, BW, { r: ang, H: 132, z: hop * 90, c: C.ink })];
  dotState(S).forEach((d, i) => { const D = 138, a = disc(0, 0, D), b = bar(0, 0, 178, BW * .92), u = d.on, bob = (1 - u) * (6 + Math.sin(S.time * 2 + i) * 6); list.push({ ...a, x: d.X, y: d.Y, z: bob + hop * 90 * u, L: mix(a.L, b.L, u), W: mix(a.W, b.W, u), b: 2 * PI * (1 - u), r: u > 0 ? ang + PI / 2 : -PI / 2, H: mix(74, 122, u), c: C.red }); });
  const trace = [bar(BX, BY, BL, BW, { r: ang + PI / 2, H: 0, st: 4, c: [.46, 0, 0], k: 0 })]; // where the bar will lie (or stand) when it is pressed
  return { list: fill(list), flat: trace, view: { cam: { x: 20 + S.px * 20, y: -34 - S.py * 14, d: D0 * .98, tilt: .52 + S.py * .06, yaw: .20 + S.px * .10, roll: .05 }, light: [120 + S.px * 200, 860 - S.py * 160, 640], shadow: C.ink, shLen: 460, base: C.yel } };
}

/* ---------- 5 : 11,172 ---------- */
export const DX = 452, DY = -236;
export function dial(S) { const U = S.user, e = smoother(since(S, 'fA', .42)); return U.f.map((v, i) => mix(U.fp[i], v, e)); }
const MOD = [19, 21, 28]; export const pick = f => f.map((v, i) => ((Math.round(v) % MOD[i]) + MOD[i]) % MOD[i]);
export const code = p => (p[0] * 21 + p[1]) * 28 + p[2];
export const WALL = { s: 720 / 76, o: [-(73.5 - .5) * .919 * 720 / 76, -(44.5 - 38) * 720 / 76, .5, 44.5], rev: [.5, 44.5, 1e4, 0], mix: [1, .15, 0, 1] };
export const PX = -408, PY = 104, PS = 340;
export function sylList(ch) { const st = syllable(ch, .135).map(k => bar(PX + (k.x - .5) * 264, PY + (k.y - .5) * 264, k.L * 264, k.W * 264, { r: k.r, b: k.b, s: k.s, z: 26, H: 74, c: [C.paper, C.yel, C.paper][k.g], k: 0 })); const n = st.length; for (let i = n; i < 24; i++) st.push({ ...st[i % n], H: 60, W: st[i % n].W * .9, L: st[i % n].L * .98 }); return st; }
export function rest5(S) {
  const U = S.user, now = pick(U.f), ch = String.fromCharCode(0xac00 + code(now)), was = U.sw || ch, u = easeInOut(since(S, 'sA', .4), 2.6), A = sylList(was), B = sylList(ch), list = [];
  list.push(bar(PX, PY, PS, PS * .92, { r: PI / 2, H: 26, c: C.blue }));
  list.push(bar(-262, -262, 716, 246, { H: 22, c: C.ink }));
  list.push(disc(DX, DY, 700, { H: 22, c: C.ink })); list.push(bar(DX, DY + 236, 232, 50, { r: PI / 2, H: 34, c: C.yel, k: 0 }));
  A.forEach((a, i) => list.push(blend(a, B[i], u, { lift: 70 })));
  const cell = U.cellA === undefined ? 1 : 1;
  return { list: fill(list, 4), view: { cam: { x: S.px * 8, y: -S.py * 5, d: D0 * .965, tilt: S.py * .02, yaw: S.px * .02 }, light: [-300 + S.px * 200, 600, 520], shadow: C.ink, shLen: 300, base: C.blue, wall: { ...WALL, sel: [now[0], now[1], now[2], cell], wave: [mix(-1100, 1500, (S.time * .16) % 1), 0, 1, 0] } } };
}

/* ---------- 6 : a book against ten houses ---------- */
export const CX = 22, BYM = 158, ARM = 376;
const HOUSE = (x, y, s, c) => [bar(x, y + 17 * s, 62 * s, 34 * s, { H: 54, c: C.yel }), bar(x, y + 17 * s, 26 * s, 14 * s, { r: PI / 2, H: 60, c: C.ink, k: 0 }), arcFrom([x - 47 * s, y + 47 * s], -.42, 100 * s, .84, 17 * s, { H: 72, c: C.paper }), bar(x, y + 53 * s, 52 * s, 13 * s, { H: 66, c: C.paper })];
export function rest6(S) {
  const U = S.user, e = since(S, 'hA', .7), n = mix(U.hP, U.house, e >= 1 ? 1 : backOut(e, 1.6)), th = .115 * (1 - Math.exp(-(10 - n) / 3.2)) + Math.sin(S.time * 1.1) * .006;
  const c = Math.cos(th), q = Math.sin(th), Lx = CX - ARM * c, Ly = BYM - ARM * q, Rx = CX + ARM * c, Ry = BYM + ARM * q, drop = 300, list = [];
  list.push(bar(CX, BYM, ARM * 2 + 40, 22, { r: th, H: 52, z: 10, c: C.paper })); list.push(bar(CX, -110, 560, 26, { r: PI / 2, H: 34, c: C.paper })); list.push(disc(CX, BYM, 54, { H: 80, c: C.red })); list.push(bar(CX, -372, 330, 40, { H: 44, c: C.paper }));
  for (const [x, y, w] of [[Lx, Ly, 236], [Rx, Ry, 382]]) { list.push(arc([x, y], [x - w / 2 + 6, y - drop], 0, 4, { H: 8, c: C.paper })); list.push(arc([x, y], [x + w / 2 - 6, y - drop], 0, 4, { H: 8, c: C.paper })); list.push(arc([x - w / 2, y - drop], [x + w / 2, y - drop], .16, 16, { H: x < 0 ? 70 : 96, c: C.paper, k: x < 0 ? .22 : 1 })); }
  // the book: covers and leaves, seen from its foot. One leaf after another turns over
  const bx = Lx, by = Ly - drop + 14, T = S.time * .42, turn = T % 1, NP = 14;
  list.push(arcFrom([bx, by], .16, 116, 0, 12, { H: 150, c: C.red, k: .1 })); list.push(arcFrom([bx, by], PI - .16, 116, 0, 12, { H: 150, c: C.red, k: .1 }));
  for (let i = 0; i < NP; i++) { const f = i / (NP - 1), a = i === 7 ? mix(.52, PI - .52, smoother(clamp(turn * 1.5))) : i < 7 ? mix(.24, .50, i / 6) : mix(PI - .50, PI - .24, (i - 8) / 5); const bend = i === 7 ? Math.sin(PI * clamp(turn * 1.5)) * -1.2 + Math.cos(a) * -.45 : a < PI / 2 ? -.42 + f * .2 : .42 - (1 - f) * .2; list.push(arcFrom([bx + (i - 6.5) * .8, by + 8], a - bend / 2 + (a < PI / 2 ? .02 : -.02), 112, bend, 4.6, { H: 138, c: i % 2 ? C.paper : [.93, .90, .84], k: i % 3 ? 0 : .1 })); }
  // ten houses, one on another: 4, 3, 2, 1
  let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++, k++) { const on = clamp(n - k), hx = Rx + (i - (3 - row) / 2) * 92, hy = Ry - drop + 12 + row * 62 + (1 - on) * 420; HOUSE(hx, hy, .94).forEach(b => list.push(on <= .001 ? { ...b, L: 0, k: 0 } : b)); }
  return { list: fill(list), n, pan: [[Lx, Ly], [Rx, Ry]], view: { cam: { x: S.px * 14, y: -S.py * 10, d: D0, tilt: -.10 + S.py * .05, yaw: .12 + S.px * .10, roll: 0 }, light: [-250 + S.px * 200, 640 - S.py * 100, 760], shadow: C.ink, shLen: 230, base: C.blue } };
}

/* ---------- 7 : one day, printed twice ---------- */
export const HUND = (c, o) => [bar(-498, -34, 500, 104, { r: PI / 2, H: 0, c, k: 0, ...o }), ring(-126, -34, 500, 104, { H: 0, c, k: 0, ...o }), ring(384, -34, 500, 104, { H: 0, c, k: 0, ...o })];
export const plate = S => { const e = smoother(since(S, 'oA', .35)); return [mix(S.user.oP[0], S.user.ox, e), mix(S.user.oP[1], S.user.oy, e)]; };
export function rest7(S) {
  const [ox, oy] = plate(S), list = []; for (let i = 0; i < 6; i++) list.push(bar(0, 0, 0, 0, { k: 0 })); fill(list);
  return { list, mult: [...HUND(C.red), ...HUND(C.blue).map(b => ({ ...b, x: b.x + ox, y: b.y + oy }))], view: { cam: { x: 0, y: 0, d: D0, tilt: 0, yaw: 0 }, light: [300, 600, 620], shadow: C.ink, shLen: 300, base: C.paper } };
}

/* ---------- 8 : six dots ---------- */
export const SIX = [[-430, 214], [-430, 4], [-430, -206], [-222, 214], [-222, 4], [-222, -206]];
export const MX = 74, MY = -150, MS = 232;
/** 민 and 맹 with the same eight bars */
export function minmaeng(u, o) {
  const w = .12, a = [...consonant('ㅁ', .04, .47, .60, .96, w), { x: .82, y: .70, L: .55, W: w, r: PI / 2, b: 0, s: 0 }, { x: .82, y: .70, L: .55, W: w, r: PI / 2, b: 0, s: 0 }, { x: .82, y: .70, L: .1, W: w, r: 0, b: 0, s: 0 }, ...consonant('ㄴ', .14, 0, .90, .35, w)];
  const D = .37, b = [...consonant('ㅁ', .02, .47, .54, .96, w), { x: .69, y: .70, L: .53, W: .105, r: PI / 2, b: 0, s: 0 }, { x: .935, y: .70, L: .56, W: .105, r: PI / 2, b: 0, s: 0 }, { x: .81, y: .72, L: .24, W: .105, r: 0, b: 0, s: 0 },
    ...[PI, -PI / 2].map(q => { const R = (D - w) / 2, h = PI, m = R * (1 - Math.sin(h / 2) / (h / 2)); return { x: .5 + Math.cos(q) * (R - m), y: D / 2 - .005 + Math.sin(q) * (R - m), L: R * PI + .01, W: w, r: q + PI / 2, b: PI, s: 0 }; })];
  b[7] = { ...b[7], x: .5 - ((D - w) / 2) * (2 / PI), y: D / 2 - .005, r: 3 * PI / 2 - PI }; b[8] = { ...b[8], x: .5 + ((D - w) / 2) * (2 / PI), y: D / 2 - .005, r: PI / 2 };
  b[7].r = -PI / 2; const S1 = k => bar(MX + k.x * MS, MY + k.y * MS, k.L * MS, k.W * MS, { r: k.r, b: k.b, s: k.s, ...o }); return a.map((k, i) => blend(S1(k), S1(b[i]), u, { lift: 60 }));
}
const DARK = [.105, .10, .098];
export const finger = S => [S.px * 640 + Math.cos(S.time * .7) * 46 - 60, -S.py * 360 + Math.sin(S.time * .9) * 34 + 20, 450, 1];
export function rest8(S) {
  const U = S.user, list = [], fi = finger(S);
  SIX.forEach(([x, y], i) => { const on = U.six >> i & 1, e = since(S, 'xA', .3), v = U.xI === i ? mix(1 - on, on, e >= 1 ? 1 : backOut(e, 2)) : on; list.push(disc(x, y, mix(64, 176, v), { H: mix(8, 58, v), c: DARK, st: 2, k: 0 })); });
  const u = easeInOut(since(S, 'mA', .8), 3); minmaeng(U.mm ? u : 1 - u, { H: 40, c: DARK, st: 3, k: 0 }).forEach(b => list.push(b));
  return { list: fill(list), view: { cam: { x: S.px * 12, y: -S.py * 8, d: D0, tilt: .10 + S.py * .05, yaw: .05 + S.px * .07 }, light: [fi[0], fi[1], 240], shadow: C.ink, shLen: 300, base: C.ink, finger: fi, glowC: C.yel } };
}

/* ---------- 9 : an empty square ---------- */
export const QX = 318, QY = 46, QS = 424;
export function rest9(S) {
  const h = QS / 2, w = 13, o = { H: 16, c: C.ink, k: .8 }, list = [bar(QX, QY + h - w / 2, QS, w, o), bar(QX, QY - h + w / 2, QS, w, o), bar(QX - h + w / 2, QY, QS, w, { ...o, r: PI / 2 }), bar(QX + h - w / 2, QY, QS, w, { ...o, r: PI / 2 })];
  list.push(bar(40, QY - h + 27, 54, 9, { r: PI / 2, H: 60, c: C.ink })); list.push(disc(-52, 300, 64, { H: 18, z: 20, c: C.yel, st: 1, k: 0 }));
  return { list: fill(list, 0, 4), view: { cam: { x: S.px * 8, y: -S.py * 6, d: D0, tilt: .03 + S.py * .03, yaw: S.px * .04 }, light: [-52, 300, 96], shadow: C.blue, shLen: 520, base: C.paper } };
}
