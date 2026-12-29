/* scenes.js : nine places for the same five bands. Every scene says where the bands run (rib), what sits on them (things),
 * where the camera stands and what the light is like. `a` = 0..1: how far the scene has arrived (or not yet left). */
import * as THREE from 'three';
import { clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, backOut, seeded, hash } from './stage.js';
import { C, N, R, lin, quat, qmul, Q0 } from './core.js';
import { cam1, sea1, drawTitle, drawHops, COL1, face } from './opening.js';
const V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0), TAU = Math.PI * 2;
export const K = {}; let W, B, T, k = {};
export const link = w => { W = w; B = w.bands; T = w.things; setQuote(); setPeople(); setPrompt(); for (const q of rain) T.kind(q.c, 8); };
const cam = (px, py, pz, tx, ty, tz, f) => ({ p: V(px, py, pz), t: V(tx, ty, tz), u: UP.clone(), f });
const put = (o, x, y, z, w, sx, sy, sz, h) => { o[0] = x; o[1] = y; o[2] = z; o[3] = w; o[4] = sx; o[5] = sy; o[6] = sz; o[7] = h; };
const L = h => lin(h);
/** a drop that lands with a squash: u 0..1 -> [height left, squash] */
const landing = (u, H = 9) => u >= 1 ? [0, 1] : u < .5 ? [H * (1 - Math.pow(u / .5, 2)), 1.08] : [Math.abs(Math.sin((u - .5) / .5 * Math.PI * 2)) * .28 * (1 - u) * 2, 1 - .28 * Math.exp(-(u - .5) * 16) * (1 - u) * 2];

/* ---------- 2 : one rope through everybody ---------- */
const rope = { p: [], s: [] };
(() => { const pts = [V(-34, 0, 10.2), V(-24, 0, 9.4), V(-14, 0, 9.0), V(-6, 0, 8.6)]; for (let q = 0; q <= 44; q++) { const v = q / 44, a = v * TAU * 3.5; pts.push(V(2.6 + 11.4 * v + 2.4 * Math.sin(a), 0, .2 + (6.4 - 1.0 * v) * Math.cos(a))); } pts.push(V(22, 0, -8), V(32, 0, -12)); const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); cv.arcLengthDivisions = 1500; rope.L = cv.getLength(); for (let j = 0; j < N; j++) { rope.p.push(cv.getPointAt(j / (N - 1))); rope.s.push(cv.getTangentAt(j / (N - 1))); } })();
const people = []; function setPeople() { const r = seeded(5); for (let j = 100; j < 482 && people.length < 60; j++) { const p = rope.p[j]; if (people.every(q => Math.hypot(q.x - p.x, q.z - p.z) > 1.72)) people.push({ x: p.x, z: p.z, u: j / (N - 1), s: 1.25 + r() * .5, c: [C.tomato, C.sky, C.cream, C.lemon, C.ink][Math.floor(r() * 5)], r: r() }); } }
const pulse2 = t => .16 + ((t * .085) % 1.05) * .86;
const lift2 = (u, t) => { const d = (u - pulse2(t)) * rope.L; return .95 * Math.exp(-d * d / 9); };
const ray = (S, y) => { const v = V(S.px, -S.py, .5).unproject(W.cam).sub(W.cam.position), q = (y - W.cam.position.y) / v.y; return W.cam.position.clone().addScaledVector(v, q); };

/* ---------- 4 : the sentence sits on the strings ---------- */
export const QL = [['“사람들 대부분은', 3.62, 1.6, -9.0], ['음악을 만드는', 2.08, 1.6, -1.0], ['시간의 대부분을', .60, 1.6, -8.3], ['즐기지 않는다고', -1.62, 2.5, -8.75], ['생각합니다.”', -3.02, 1.42, 1.55]];
const quote = []; function setQuote() { QL.forEach(([str, y, em, x0], i) => { let x = x0, n = 0; const top = T.kind('~사').box.h * em; for (const c of str) { if (c === ' ') { x += em * .3; continue; } const b = T.kind('~' + c, 4).box, w = b.w * em; quote.push({ c: '~' + c, i, up: c === '“' || c === '”' ? top - b.h * em : 0, x: x + w / 2, h: b.h * em, em, n: n++, k: quote.length }); x += w + em * .085; } }); }
/** 3 > 4: the pawns on the rail crowd to its end, jump together, tumble past our eyes and land as the first letters of the words */
const FIRST = [1, 4, 8, 11, 14, 17, 21, 24], leapT = n => .30 + n * .009, LAND = n => .70 + n * .012;
export function leap(S, q) { const cp = W.cam, e = cp.matrixWorld.elements;
  for (let n = 0; n < 8; n++) { const f = ((S.time - q * 2.8) * .055 + n * .125) % 1, o = 7 - Math.floor(f * 8), x0 = mix(-14, 9.3, f), side = n % 2 ? .34 : -.34, end = 9.2 - o * .62, g = 1.15 * smooth(span(f, 0, .04) + q * 6) * smooth(span(1 - f, 0, .02) + q * 6), run = easeInOut(span(q, .03, .30), 2), x = Math.max(x0, mix(x0, end, run)), t0 = leapT(o), t1 = LAND(n), u = clamp((q - t0) / (t1 - t0)), col = [C.tomato, C.sky, C.cream, C.lemon, C.ink][n % 5];
    if (u >= 1) continue; const y = 1 + Math.max(0, (x + 9) * .5), up = smooth(span(x, -9.6, -8.4)), sw = .10 * Math.sin(S.time * 2.6 + n * 1.3) * (1 - span(q, 0, .3)); let p = [x, y + .02, side], r = up * .30 - .10 + sw, s = g;
    if (u > 0) { const l = quote[FIRST[n]], tx = l.x, ty = QL[l.i][1] + l.h / 2, d = 7.4, cx = ((n * 3 % 8) - 3.5) * 1.15, cy = 1.1 + ((n * 5 % 8) - 3.5) * .42, c = [cp.position.x - e[8] * d + e[0] * cx + e[4] * cy, cp.position.y - e[9] * d + e[1] * cx + e[5] * cy, cp.position.z - e[10] * d + e[2] * cx + e[6] * cy], w1 = smoother(span(u, 0, .42)), w2 = easeIn(span(u, .52, 1), 1.8); p = p.map((v, k) => mix(mix(v, c[k], w1), [tx, ty - .5, .2][k], w2)); p[1] += Math.sin(Math.PI * Math.min(1, u * 2.2)) * 1.2; r += u * u * (n % 2 ? 7 : -7.5); s = mix(g, 1.75, Math.sin(Math.PI * clamp(u))) * (1 - smooth(span(u, .90, 1))); }
    if (q > .15) s *= smooth(span(Math.hypot(p[0] - cp.position.x, p[1] + .7 - cp.position.y, p[2] - cp.position.z), 1.6, 3.6));
    T.add('pawn', p[0], p[1], p[2], quat(.2 * u, .1 * u, 1, r), s, s, s, mixc(col, C.cream, smooth(span(u, .7, .95)))); } }
const sag = (i, x) => -.16 * Math.cos(clamp(x / 26 + .0, -.5, .5) * Math.PI) * [1, 1, 1, 1.5, .8][i];
const creak = (i, x, t) => .05 * Math.sin(x * .55 + i * 2) * Math.sin(t * 1.7 + i * 1.3) + .035 * Math.sin(x * 1.2 + i) * Math.sin(t * 2.9 + i * 2.1);

/* ---------- 6 : on a closed bar only the name; the date and the deal are written when it opens ---------- */
export const BARS = [['워너뮤직', '2025-11 합의'], ['BMG', '2026-08 계약'], ['Believe', '2026-09 계약'], ['유니버설뮤직', '소송 중'], ['소니뮤직', '소송 중']];
const names = []; const barName = i => { if (names[i]) return names[i]; const g = document.createElement('canvas').getContext('2d'); g.font = '400 200px Title'; if ('letterSpacing' in g) g.letterSpacing = '-4px'; const w = s => g.measureText(s).width; return names[i] = (w(BARS[i][0]) + 18) / (w(BARS[i].join('  ')) + 20); };

/* ---------- 7 : a sentence, five strands, a keyboard ---------- */
const rise7 = x => { const a = strand[0]; for (let j = 1; j < N; j++) if (a[j].x >= x) return mix(a[j - 1].y, a[j].y, clamp((x - a[j - 1].x) / (a[j].x - a[j - 1].x || 1))) - a[0].y; return 0; };
const PROMPT = '비 오는 밤의 느린 노래', prompt = []; function setPrompt() { const em = 1.02; let x = -9.7; for (const c of PROMPT) { if (c === ' ') { x += .34; continue; } const b = T.kind('~' + c, 7).box; prompt.push({ c: '~' + c, x: x + b.w * em / 2, em, n: prompt.length }); x += b.w * em + .10; } }
const KW = .86, KX = n => 1.15 + n * KW, KY = -2.95;
const strand = Array.from({ length: R }, (_, i) => { const n = 4 - i, kx = KX(n * 2 + .5), y0 = .62 + (2 - i) * .19, y1 = 1.15 + (2 - i) * .95; const cv = new THREE.CatmullRomCurve3([V(-22, y0, 0), V(-14, y0, 0), V(-7, y0, 0), V(-2.2, y0, 0), V(-.6, mix(y0, y1, .55), -.4), V(mix(.6, kx, .35), y1, -1.2 - n * .1), V(kx - .9, y1 - .15, -2.2), V(kx - .1, y1 - 1.3 - .1 * n, -2.55), V(kx, KY + .1, -2.5)], false, 'centripetal'); return Array.from({ length: N }, (_, j) => cv.getPointAt(j / (N - 1))); });
const auto7 = t => { const n = Math.floor(t / .62), pat = [0, 4, 7, 2, 5, 9, 4, 1, 6, 3, 8, 5]; return { n: pat[((n % 12) + 12) % 12], a: t - n * .62 }; };
export const press7 = (S, n) => { const q = auto7(S.time); let d = q.n === n ? Math.exp(-Math.pow((q.a - .12) / .13, 2)) * .55 : 0; const h = S.user.key; if (h && h.n === n) { const a = S.time - h.t; if (a >= 0 && a < 1.2) d = Math.max(d, a < .05 ? a / .05 : Math.exp(-(a - .05) * 5)); } return d; };
const ring7 = (S, i, s) => { let y = 0; const n0 = (4 - i) * 2, one = (a, w) => { if (a < 0 || a > 2) return; y += w * Math.sin(a * 24) * Math.exp(-a * 2.6) * Math.sin(s * 1.6 - a * 7) * smooth(span(s, .3, 3)) * smooth(span(20 - s, 0, 4)); }; const q = auto7(S.time); for (let b = 0; b < 3; b++) { const t = S.time - b * .62, z = auto7(t); if (z.n === n0 || z.n === n0 + 1) one(z.a + b * .62 - .08, .13); } const h = S.user.key; if (h && (h.n === n0 || h.n === n0 + 1)) one(S.time - h.t, .42); return y; };

/* ---------- 8 : the rain and the two hundred beads ---------- */
const rain = (() => { const r = seeded(83), L = []; for (let q = 0; q < 100; q++) L.push({ x: -.75 + ((q * 37) % 100 + r()) / 100 * 10.3, o: (q + r() * .8) / 100, z: (r() - .5) * 1.6, s: .62 + r() * .22, c: '노래곡음악'[Math.floor(r() * 5)], sp: (r() - .5) * 2.4, rank: 0 }); const ord = L.map((_, i) => i).sort((a, b) => hash(a + 3) - hash(b + 3)); ord.forEach((i, n) => { L[i].rank = n; }); return L; })();
export const SHARE = [39, 44, 50];
const Y8 = i => -2.12 - i * .42, PB = [[1, 11], [3, 27]], PL = [[0, 30], [2, 4], [2, 20], [4, 16]], KIND8 = new Map([...PB.map(q => [q[0] * 40 + q[1], 2]), ...PL.map(q => [q[0] * 40 + q[1], 1])]);
const ping8 = t => ((t % 5) + 5) % 5;

/* ---------- 9 : one string, one letter ---------- */
const P9 = 12; const tau9 = S => { const b = S.user.tap || 0; return ((((S.time - b) % P9) + P9) % P9); };
const ring9 = (t, xi) => { if (t < 1.05) return -.05 * Math.sin(Math.min(1, t * 6) * Math.PI) * (1 - Math.abs(xi * 2 - 1)); const a = t - 1.05; let y = 0; for (let n = 1; n <= 9; n += 2) y += Math.sin(n * Math.PI * xi) * (n % 4 === 1 ? 1 : -1) / n * Math.sin(TAU * .95 * n * a) * Math.exp(-a * (.42 + .16 * n)); return -1.15 * y * (1 - smooth(span(a, 7.5, 9))); };
const Y9 = -1.05;

export const SC = [null,
  { // 1
    bg: [L('#FFE24E'), L('#FFCE12')], glow: [.3, .62, .3], zen: L('#FFF3B8'), hor: L('#FFE066'), gnd: L('#FF9A4D'), haze: [110, 420], sun: [-.42, .72, .62], cols: COL1, light: [0, 3, -4, 25], wall: null, len: 0,
    cam: cam1, rib: S => (i, u, o, j) => sea1(S, i, u, o, j),
    things(S, a) { drawTitle(S, 1e3, a); drawHops(S, span(a, .4, 1)); }
  },
  { // 2
    bg: [L('#FF86BF'), L('#FF6FB2')], glow: [.75, .5, .25], zen: L('#FFE3F1'), hor: L('#FFB0D5'), gnd: L('#FF5E9E'), haze: [90, 300], sun: [-.78, .46, .30], cols: [C.lemon, C.tomato, C.cream, C.sky, C.ink], light: [5, 0, 0, 19], wall: { p: [0, 0, 0], r: -Math.PI / 2, k: 1, c: [.74, .30, .42] }, len: rope.L,
    cam: S => cam(2.2 + S.px * 1.2, 25, 19 + S.py * .8, 1.2, 0, .9, 35),
    rib: S => (i, u, o, j) => { const p = rope.p[j], t = rope.s[j], s = u * rope.L, a = s * 2.6 + i * TAU / 5, r = .115, c = Math.cos(a) * r, n = Math.sin(a) * r; put(o, p.x - t.z * c, .62 + n + lift2(u, S.time), p.z + t.x * c, .1, -t.z, 0, t.x, .1); },
    things(S, a, out) { const mk = smooth(span(a, .7, 1)), m = mk > 0 ? ray(S, .6) : null; for (const q of people) { const b = out ? 1 - easeIn(clamp((1 - a) * 1.6 - q.r * .4), 2) : backOut(clamp(a * 2.4 - q.u * 1.35), 2.4); if (b <= .01) continue; let y = lift2(q.u, S.time); if (m) { const d = Math.hypot(q.x - m.x, q.z - m.z); y += .9 * mk * smooth(1 - d / 2.4); } const e = out ? (1 - b) * 9 : 0; T.add('pawn', q.x, y * 1 + e, q.z, quat(0, 0, 1, .10 * Math.sin(S.time * 1.3 + q.r * 20) * (y > .2 ? 1.6 : .5)), q.s * Math.min(1, b), q.s * b, q.s * Math.min(1, b), q.c); } }
  },
  { // 3
    bg: [L('#7FC6FF'), L('#3FA6F3')], glow: [.2, .2, .35], zen: L('#E9F6FF'), hor: L('#A8DAFF'), gnd: L('#3C8FE0'), haze: [70, 240], sun: [-.50, .66, .56], cols: [C.pink, C.lemon, C.tomato, C.cream, C.ink], light: [0, 5, 0, 15], wall: { p: [0, 0, 0], r: -Math.PI / 2, k: 1, c: [.30, .42, .80] }, len: 45,
    cam: S => { const q = smoother(S.user.seat), a = cam(1.0 + S.px * .8, 8.6 - S.py * .4, 30, 1.0, 4.65, 0, 26), b = cam(-11.6, 2.7 - S.py * .3, .1 + S.px * .3, -2, 7.4, -3.4, 76); const m = q * q * (3 - 2 * q); const r = { p: a.p.clone().lerp(b.p, m), t: a.t.clone().lerp(b.t, m), u: UP.clone(), f: mix(26, 76, easeIn(q, 1.6)) }; r.p.z += Math.sin(q * Math.PI) * 3; r.p.y += Math.sin(q * Math.PI) * 2; return r; },
    rib: S => (i, u, o) => { const x = mix(-35.4, 9.5, u), e = (x + 9) / .35, y = 1 + (e > 20 ? (x + 9) * .5 : .5 * .35 * Math.log(1 + Math.exp(e))), w = .27 * Math.sqrt(clamp((9.5 - x) / .25, .02, 1)); put(o, x, y - .1 - (i - 2) * .26, (i - 2) * .56, w, 0, .42, -.9, .1); },
    things(S, a, out) {
      for (let n = 0; n < 19; n++) { const b = out ? 1 - easeIn(clamp((1 - a) * 1.8 - n * .03), 2) : easeOut(clamp(a * 2 - n * .05), 3), x = -9 + n, y = 1 + n * .5; T.add('post', x, 0, -1.55, Q0, .075, Math.max(.001, (y - .16) * b), .075, C.cream); T.add('post', x, 0, 1.55, Q0, .075, Math.max(.001, (y - .16) * b), .075, C.cream); if (b > .98) T.add('ballS', x, y - .16, 1.55, Q0, .13, .13, .13, C.cream); }
      const ball = (x, y, n) => { const b = clamp(a * 2.4 - .5 - n * .1), [h, s] = out ? [-14 * easeIn(clamp((1 - a) * 1.5 - (9 - n) * .02), 2), 1] : landing(b, 14); if (b > 0) T.add('ball', x, y + h, 2.6, quat(0, 0, 1, n), .5 * (2 - s), .5 * s, .5 * (2 - s), [C.pink, C.lemon, C.tomato, C.cream, C.pink][n % 5]); };
      ball(-9.0, .5, 0); for (let n = 0; n < 10; n++) ball(10.6, .5 + n, n);
      // a train of small balls climbs the rails
      for (let n = 0; n < (K.tr === 3 && K.q > 0 ? 0 : 8); n++) { const q = ((S.time * .055 + n * .125) % 1), x = mix(-14, 9.3, q), y = 1 + Math.max(0, (x + 9) * .5), g = (out ? smooth(a * 4) : a) * smooth(span(q, 0, .04)) * smooth(span(1 - q, 0, .02)); const up = smooth(span(x, -9.6, -8.4)), sw = .10 * Math.sin(S.time * 2.6 + n * 1.3); T.add('pawn', x, y + .02, (n % 2 ? .34 : -.34), quat(0, 0, 1, up * .30 - .10 + sw), 1.15 * g, 1.15 * g, 1.15 * g, [C.tomato, C.sky, C.cream, C.lemon, C.ink][n % 5]); }
    }
  },
  { // 4
    bg: [L('#EE3A2A'), L('#F2402F')], glow: [.5, .5, .16], zen: L('#FFF8E8'), hor: L('#FFD2A8'), gnd: L('#C42A1E'), haze: [60, 200], sun: [-.42, .66, .66], cols: [C.ink, C.ink, C.ink, C.ink, C.ink], light: [0, 0, 0, 12], wall: { p: [0, 0, -1.7], r: 0, k: .48, c: [.60, .28, .36] }, len: 26,
    cam: S => cam(S.px * 1.1, .28 - S.py * .7, 13.2, 0, .02, 0, 45),
    rib: S => (i, u, o) => { const x = mix(-24, 24, u); put(o, x, QL[i][1] + sag(i, x) + creak(i, x, S.time), 0, .055, 0, 1, 0, .055); },
    things(S, a, out) {
      const mx = S.px * 9.8, my = -S.py * 5.4, on = Math.hypot(S.px, S.py) > .02 ? 1 : 0;
      for (const q of quote) { const p = B.at(q.i, (q.x + 24) / 48, {}); let y = p.y + .05 + q.h / 2 + q.up, rot = Math.atan2(p.ty, p.tx) + .055 * Math.sin(S.time * (1.1 + (q.k % 5) * .17) + q.k * 1.9), x = q.x, z = 0, sq = 1;
        if (out) { const e = clamp((1 - a) * 1.7 - (q.k % 7) * .06 - q.i * .05); if (e >= 1) continue; y -= 17 * e * e; rot += (q.k % 2 ? 1 : -1) * e * 2.6; z += e * 3; } else if (a < 1) { const fi = K.tr === 3 ? FIRST.indexOf(q.k) : -1; if (fi >= 0) { const v = span(K.q, LAND(fi) - .02, LAND(fi) + .10); if (v <= 0) continue; sq = 1 + (1 - backOut(v, 3)) * -.5; } const b = fi >= 0 ? 1 : K.tr === 3 ? clamp(span(K.q, .42, .97) * 2.0 - q.k * .028) : clamp(a * 2.0 - q.k * .028); if (b <= 0) continue; const [h, s] = landing(b, 12); y += h; if (fi < 0) sq = s; rot += (1 - clamp(b * 2)) * (q.k % 2 ? 1.6 : -1.6); }
        const d = Math.hypot(q.x - mx, y - my), f = on * smooth(1 - d / 2.6); rot += f * .35 * Math.sign(q.x - mx || 1); y += f * .22; z += f * .7;
        T.add(q.c, x, y, z, qmul(quat(0, 0, 1, rot), quat(0, 1, 0, .12 * Math.sin(S.time * .7 + q.k))), q.em * (2 - sq), q.em * sq, q.em * .72, q.i === 3 ? C.lemon : C.cream); }
    }
  },
  { // 5 : k.y = height of the border between the two answers
    bg: [L('#1C1626'), L('#1C1626')], glow: [.5, .5, 0], zen: L('#FFF0E0'), hor: L('#FFC1B0'), gnd: L('#7A2A44'), haze: [60, 200], sun: [-.30, .60, .78], cols: [C.lemon, C.pink, C.ink, C.sky, C.lemon], light: [0, 0, 0, 12.5], wall: null, len: 24,
    cam: S => cam(S.px * .5, -S.py * .3, 13.2, 0, 0, 0, 45),
    geo(S) { const u = S.user.tug, b = mix(-1.6, 1.6, u); return { b, x: mix(4.5, 8.3, u), c: [4.86, (3.78 + b) / 2 + .02, b, (b - 3.62) / 2 - .02, -4.70], w: [1.01, (3.78 - b) / 2 - .10, .075, (b + 3.62) / 2 - .10, 1.01] }; },
    rib(S) { const g = this.geo(S), t = S.time; return (i, u, o) => { const x = mix(-16, 16, u); let y = g.c[i] + .10 * Math.sin(x * .42 + t * .55) + .05 * Math.sin(x * .9 - t * .8); const d = x - g.x; if (i === 2) y += 0; put(o, x, y, i === 2 ? .32 : .16 * Math.sin(x * .5 + t * .6 + i * 1.4), g.w[i], 0, 1, i === 2 ? 0 : .13 * Math.sin(x * .45 + t * .5 + i * 1.7), i === 2 ? .075 : .12); }; },
    text(S, i) { const g = this.geo(S); if (i !== 1 && i !== 3) return null; const q = i === 1 ? { t: ['“사람들 대부분은', '음악을 만드는 시간의 대부분을', '즐기지 않는다고 생각합니다.”'] } : { t: ['“음악 만들기는', '기술이 필요해서 어렵다.', '그리고 정말 재미있다.”'] }; return { ...q, c: C.ink, h: .86, v: .04, s: 16 - 8.75, maxLen: 16.4 }; },
    things(S, a) { const g = this.geo(S), p = B.at(2, (g.x + 16) / 32, {}), s = .44 * backOut(clamp(a * 2 - .9), 2); if (s > 0) T.add('ball', g.x, p.y, .5, quat(0, 0, 1, -g.x * 2), s, s, s, C.tomato); }
  },
  { // 6
    bg: [L('#FFF3C4'), L('#FFE999')], glow: [.7, .7, .3], zen: L('#FFFDF2'), hor: L('#FFF0C0'), gnd: L('#FFC27A'), haze: [60, 200], sun: [-.46, .62, .64], cols: [C.sky, C.pink, C.lemon, C.tomato, C.ink], light: [1, 0, 0, 13], wall: { p: [0, 0, -2.4], r: 0, k: .9, c: [.97, .72, .40] }, len: 18,
    cam: S => cam(.4 + S.px * 1.0, .6 - S.py * .5, 15.4, .1, .35, 0, 45),
    ang: (S, i) => { if (i > 2) return 0; const d = clamp(S.user.date - i); return [56, 45, 35][i] * Math.PI / 180 * (d >= 1 ? 1 : d <= 0 ? 0 : backOut(easeInOut(d, 2), 1.3)); },
    rib(S) { const A = [0, 1, 2, 3, 4].map(i => this.ang(S, i) + (this.ang(S, i) > .1 ? .006 * Math.sin(S.time * 1.1 + i * 2) : 0)); return (i, u, o) => { const l = mix(-.9, 17.1, u), c = Math.cos(A[i]), s = Math.sin(A[i]), e = Math.min(l + .9, 17.1 - l), w = .43 * Math.sqrt(clamp(1 - Math.pow(clamp(1 - e / .43), 2), .03, 1)), b = -.10 * Math.pow(l / 17, 2) * (i > 2 ? 1 : 1.5); put(o, -8.9 + c * l - s * b, .62 - i * 1.08 + s * l + c * b, i * .02, w, -s, c, 0, .13); }; },
    text: (S, i) => ({ t: BARS[i].join('  '), c: i > 2 ? C.cream : C.ink, h: .86, v: 0, s: 1.3, rv: i > 2 ? 1 : mix(barName(i), 1, smooth(span(S.user.date - i, .25, .95))) }),
    things(S, a, out) {
      const g = out ? 1 - easeIn(1 - a, 2) : easeOut(clamp(a * 1.8), 3);
      T.add('post', -8.9, -4.75 - (1 - g) * 8, -.30, Q0, .30, 5.6, .20, C.ink);
      for (let i = 0; i < 5; i++) T.add('ballS', -8.9, .62 - i * 1.08, .2, Q0, .17 * g, .17 * g, .1, C.cream);
      T.add('post', 8.25, -4.42 - (1 - g) * 8, .0, Q0, .24, 2.87, .24, C.ink);
      const pour = clamp(S.user.date - 2); for (const q of heap) { if (pour <= 0) break; let y = q.y, x = q.x, r = q.r; if (pour < 1) { const b = clamp(pour * 2.0 - .1 - q.h * .35 - (q.y + 4.7) * .16); if (b <= 0) continue; x += (1 - easeOut(b, 2)) * 14; y += Math.abs(Math.sin(b * 11 + q.h * 3)) * (1 - b) * .9; } if (out) { const e = clamp((1 - a) * 1.5 - q.h * .3); y -= 14 * e * e; } else if (a < 1) { const b = clamp(a * 2.2 - .75 - q.h * .35 - (q.y + 4.7) * .025); if (b <= 0) continue; x += (1 - easeOut(b, 2)) * 15; y += Math.abs(Math.sin(b * 11 + q.h * 3)) * (1 - b) * 1.1; } y += .05 * Math.pow(Math.max(0, Math.sin(S.time * 1.8 + q.h * 60)), 12); T.add('ballS', x, y, q.z, Q0, r, r, r, q.c); }
    }
  },
  { // 7
    bg: [L('#2A1F3A'), L('#1C1626')], glow: [.7, .1, .10], zen: L('#FFE9C9'), hor: L('#B26A9A'), gnd: L('#4A2B66'), haze: [60, 200], sun: [-.40, .72, .56], cols: [C.sky, C.pink, C.lemon, C.tomato, C.cream], light: [1, 0, 0, 13], wall: null, len: 26,
    cam: S => cam(S.px * 1.4, 3.3 - S.py * .8, 16.6, .1, -.05, 0, 40),
    rib: S => (i, u, o, j) => { const p = strand[i][j], q = strand[i][Math.min(N - 1, j + 1)], p0 = strand[i][Math.max(0, j - 1)]; let tx = q.x - p0.x, ty = q.y - p0.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const s = (1 - u) * 24, n = ring7(S, i, s) + .05 * Math.sin(p.x * .6 + S.time * .8 + i) * smooth(span(p.x, -3, 0)) * smooth(span(s, 0, 2)); const w = mix(.092, .24, smooth(span(p.x, -2.5, .5))); put(o, p.x - ty * n, p.y + tx * n, p.z, w, -ty, tx, 0, .075); },
    things(S, a, out) {
      for (const q of prompt) { let y = 1.62 + rise7(q.x) * .92 + .05 * Math.sin(S.time * 1.1 + q.n * .7), rot = .55 * Math.atan(rise7(q.x + .3) - rise7(q.x - .3)) + .06 * Math.sin(S.time * .9 + q.n * 2), sq = 1; if (out) { const e = clamp((1 - a) * 1.7 - q.n * .04); if (e >= 1) continue; y -= 14 * e * e; rot += e * 3; } else if (a < 1) { const b = clamp(a * 2 - .5 - q.n * .05); if (b <= 0) continue; const [h, s] = landing(b, 9); y += h; sq = s; } T.add(q.c, q.x, y, .1, quat(0, 0, 1, rot), q.em * (2 - sq), q.em * sq, q.em * .72, C.cream); }
      for (let n = 0; n < 10; n++) { const b = out ? (K.tr === 7 ? easeIn(clamp((K.q - .16) * 2.6 - n * .02), 2) * .9 : easeIn(clamp((1 - a) * 1.6 - n * .05), 2)) : 1 - backOut(clamp(a * 2.05 - .5 - n * .055), 1.6), d = press7(S, n), an = d * .085, z = -.15; if (!(K.tr === 7 && K.q > .20 + n * .020)) T.add('white', KX(n), KY - (K.tr === 7 && out ? 0 : b * 9) - Math.sin(an) * 1.9, z, quat(1, 0, 0, an), KW, 1, 1, d > .25 ? mixc(C.cream, SC[7].cols[4 - (n >> 1)], Math.min(1, d * 1.3)) : C.cream); if ([0, 1, 3, 4, 5, 7, 8].includes(n)) T.add('black', KX(n + .5), KY + .42 - b * 9, z - .95, Q0, KW, 1, 1, C.ink2); }
    }
  },
  { // 8
    bg: [L('#5DB6FA'), L('#3E9FF0')], glow: [.75, .8, .3], zen: L('#EAF6FF'), hor: L('#A5D8FF'), gnd: L('#3A86D8'), haze: [60, 200], sun: [-.42, .66, .66], cols: [C.ink, C.ink, C.ink, C.ink, C.ink], light: [0, 0, 0, 12], wall: { p: [0, 0, -2.2], r: 0, k: .8, c: [.42, .55, .86] }, len: 24,
    cam: S => cam(S.px * .9, -S.py * .5, 13.2, 0, 0, 0, 45),
    rib: S => { return (i, u, o) => { const x = mix(-30, 30, u); let y = Y8(i) + .012 * Math.sin(x * 1.7 + S.time * 3.1 + i * 2) * Math.sin(S.time * .9 + i); const k = i === PB[0][0] ? 0 : i === PB[1][0] ? 1 : -1, q = k < 0 ? 9 : ping8(S.time - k * 1.1); if (q < 3.4) { const d = x + 9.2 - PB[k][1] * .472; y -= .30 * Math.exp(-q * 1.5) * Math.sin(q * 19) * Math.exp(-Math.pow(d / (.8 + q * 4), 2)) * Math.cos(d * 1.6 / (1 + q)); } put(o, x, y, 0, .04, 0, 1, 0, .04); }; },
    things(S, a, out) {
      if (K.tr === 7 && K.q < 1) a = span(K.q, .34, .80); const pc = SHARE[clamp(Math.round(S.user.mo), 0, 2)], g = out ? a : a;
      for (const q of rain) { const f = (q.o + S.time * .072) % 1, y = 6.1 - f * 7.7, s = q.s * smooth(span(f, 0, .02)) * (1 - smooth(span(f, .94, 1))) * smooth(clamp(g * 2.4 - (out ? 0 : .1) - q.o * .3)); if (s <= .01) continue; T.add(q.c, q.x + (1 - g) * (out ? 0 : 0), y - (out ? (1 - g) * (1 - g) * 12 : 0), q.z, quat(.2 * q.sp, .3, 1, Math.sin(S.time * .8 * q.sp + q.o * 40) * .5), s, s, s, q.rank < pc ? C.pink : C.cream); }
      for (let i = 0; i < R; i++) for (let n = 0; n < 40; n++) { const id = i * 40 + n, kd = KIND8.get(id) || 0, r0 = kd === 2 ? .24 : kd ? .215 : .185, col = kd === 2 ? HOT : kd ? SOFT : C.cream, X = -9.2 + n * .472; let x = X, b, s;
        if (K.tr === 7 && K.q < 1) { // ten white keys break into twenty beads each: exactly two hundred
          const key = Math.floor(id / 20), m = id % 20, t0 = .20 + key * .020, u = clamp((K.q - t0 - (m % 5) * .008) / .40); if (K.q < t0) continue; const w = smoother(u), p = B.at(i, (X + 30) / 60, {}), up = Math.sin(Math.PI * w);
          const sx = KX(key) + (m % 2 ? .21 : -.21), sy = KY - .02 + ((m >> 1) % 2 ? .13 : -.13), sz = -2.0 + (m >> 2) * .92; s = mix(.25, r0, w); T.add('ballS', mix(sx, x, w) + up * (hash(id) - .5) * 2.4, mix(sy, p.y, w) + up * (2.2 + 2.6 * hash(id + 7)), mix(sz, 0, w) + up * 1.2 * (hash(id + 3) - .2), Q0, s, s, s, mix3c(C.cream, col, w)); continue; }
        b = out ? 1 - easeIn(clamp((1 - a) * 1.8 - hash(id) * .5), 2) : clamp(a * 2.0 - .15 - n * .014 - i * .03); if (b <= 0) continue; const p = B.at(i, (X + 30) / 60, {}); s = r0 * Math.min(1, b * 1.2); T.add('ballS', x + (out ? 0 : (1 - easeOut(b, 3)) * 14), p.y - (out ? (1 - b) * 9 : 0), 0, Q0, s, s, s, col); }
    }
  },
  { // 9
    bg: [L('#FFE24E'), L('#FFCE12')], glow: [.5, .45, .32], zen: L('#FFF3B8'), hor: L('#FFE066'), gnd: L('#FF9A4D'), haze: [60, 200], sun: [-.42, .66, .62], cols: [C.pink, C.tomato, C.cream, C.sky, C.ink], light: [0, 0, 0, 12], wall: { p: [0, 0, -1.9], r: 0, k: .75, c: [.97, .60, .22] }, len: 26,
    cam: S => cam(S.px * 1.2, .2 - S.py * .6, 13.2, 0, 0, 0, 45),
    rib: S => { const t = tau9(S); return (i, u, o) => { const x = mix(-30, 30, u), a = x * 2.4 + i * TAU / 5, r = .098; put(o, x, Y9 + ring9(t, clamp((x + 13) / 26)) + Math.sin(a) * r, Math.cos(a) * r, .086, 0, 1, 0, .086); }; },
    things(S, a, out) { const t = tau9(S), f = clamp(t / 1.05), h0 = 13.2 * f * (1 - f), em = 4.1, b = T.kind('!노').box, y0 = Y9 + ring9(t, .5) + .17 + b.h * em / 2, sq = t < 1.05 ? 1 + .07 * Math.sin(f * Math.PI) : 1 - .26 * Math.exp(-(t - 1.05) * 6) * Math.cos((t - 1.05) * 19); let y = y0 + h0 * .62, rot = .03 * Math.sin(S.time * .8); if (t < 1.05) rot += Math.sin(f * Math.PI) * -.35; if (a < 1) { const e = 1 - a; if (out) y += 12 * e * e * 1.4; else { const q = clamp(a * 1.7 - .7); y += landing(q, 11)[0]; } } T.add('!노', .9, y, .1, quat(.05, .2, 1, rot), em * (1 + (1 - sq) * .5), em * sq, em, C.pink); }
  }
];
const mixc = (a, b, w) => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];
C.ink2 = lin('#3A2C52'); const HOT = lin('#F0368C'), SOFT = lin('#FF9CCB'), mix3c = mixc;
/** 602 beads behind the closed bars: one for a hundred recordings (60,202 in the complaint) */
const heap = (() => { const L = [], r = seeded(6), cs = [C.pink, C.tomato, C.sky, C.cream, C.lemon, C.pink]; const d = .27; for (let row = 0; L.length < 602; row++) { const n = Math.floor((12.6 - row * .24) / d); for (let q = 0; q < n && L.length < 602; q++) L.push({ x: 1.6 + (q - (n - 1) / 2) * d + (row % 2) * d / 2 + (r() - .5) * .05, y: -4.62 + row * d * .84 + (r() - .5) * .04, z: -1.0 + (r() - .5) * .5, r: .128 + r() * .012, h: r(), c: cs[Math.floor(r() * 6)] }); } return L; })();
