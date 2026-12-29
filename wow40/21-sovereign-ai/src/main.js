import hUrl from './height.webp'; import lUrl from './lines.webp'; import loUrl from './lo.webp'; import fillUrl from './fill.webp'; import m1 from './m1.webp'; import m2 from './m2.webp'; import m3 from './m3.webp'; import spine from './spine.json';
import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, easeIn, easeOut, easeInOut, mix, clamp, backOut, spring, seeded } from './stage.js';
import { World, Seal, Strokes, Fires, Cells } from './world.js'; import { edt } from './fx.js'; import { sdf } from './sdf.js';
import * as D from './data.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], PI = Math.PI, EX = 19;
let natT, fence, W, show, seal, Ms, strokes, fires, cells, items; const sp = {}, G = {};

/* ---------- the state of each scene: plain numbers, so that any two can be mixed ---------- */
const BASE = { x: 0, y: 100, z: 300, tx: 0, ty: 0, tz: 0, fov: 36, roll: 0, ex: EX, day: 0, wl: 1, fog: 1, fogH: 5, haze: .0006, line: 1.7, lineA: 1, trunk: 0, river: .5, glow: .34, stroke: 1, contour: 0, sea: 1, lv: 1, cap: 0, maz: 62, mel: -1.9, lel: .55, saz: .25, moon: 1, cloud: .5, sr: .0035, sg: .019, sb: .018, ur: .0009, ug: .008, ub: .0074, bloom: .22, vig: 1, tf: 0, rv: 9, rw: .1, lampI: 1, size: 900, mins: 1.25, mr: .066,
  nat: 1, sA: 1, sB: 0, wr: 1, wg: 1, wb: 1, clb: -60, cla: 10, clo: 0, fz: 0, stK: 0, stA: 0, stGo: 0, fire: 0, cells: 0, rise: 0, rf: 0, front: -330, bk: 0, share: 0, sealA: 0, sealX: 92, sealY: 610, sealH: 86, ph: 1, vr: .0, vg: .0, vb: .0, va: 0, par: 9, ld: 1, ink: 1, mnk: 1, tl: 1, dawn: 0, gl: 1 };
const NOLAND = { sea: 0, river: 0, nat: 0, lv: 0, glow: 0 };
const SC = {
  1: { x: 424, y: 150, z: 424, tx: 100, tz: 70, tf: 1, trunk: 1, sealA: 1 },
  2: { ...NOLAND, x: 4, y: 30, z: 300, tx: 33, ty: 49, tz: 0, fov: 38, fog: 2.4, fogH: 17, line: 1.15, maz: -15.5, mel: 18, mr: .06, lel: .5, saz: 1.1, sr: .020, sg: .046, sb: .039, ur: .0012, ug: .011, ub: .011, fire: 1, wl: .78, cloud: .9, bloom: .30, haze: .0011, par: 14 },
  3: { x: 92, y: 158, z: 128, tx: 104, ty: 0, tz: 44, fov: 36, day: 1, fog: .5, fogH: 3, haze: .0001, line: 1.25, lineA: .85, river: .35, sea: .35, lv: 0, glow: 0, stroke: .55, lel: .75, sr: .80, sg: .73, sb: .60, moon: 0, cloud: 0, bloom: .04, vig: .45, fz: 1, stK: 1, stA: 1, par: 5 },
  4: { ...NOLAND, x: -4, y: 900, z: 96, tx: -4, ty: 0, tz: -4, fov: 15.5, fog: .06, fogH: 2.4, haze: .00006, line: .9, lineA: .5, river: 0, lel: .5, saz: -.5, moon: 0, bloom: .22, rf: 1, front: 155, par: 5, wr: .33, wg: .27, wb: .31, sr: .0045, sg: .0055, sb: .0058, ur: .003, ug: .004, ub: .0042, ld: .8 },
  5: { ...NOLAND, x: 4, y: 92, z: 350, tx: 4, ty: 36, tz: 0, fov: 37, day: 1, fog: .25, fogH: 3, haze: .00045, line: 1.35, lineA: .9, stroke: .95, contour: 1.9, lel: .5, saz: -1.0, sr: .80, sg: .73, sb: .60, moon: 0, cloud: 0, bloom: .04, vig: .5, par: 9, gl: .5 },
  6: { ...NOLAND, x: 70, y: 74, z: 105, tx: 43, ty: 63, tz: -150, fov: 36, fog: .4, fogH: 6, haze: .0009, line: 1.2, lel: .42, saz: 1.0, maz: 2.5, mel: 7.5, mr: .15, sr: .009, sg: .034, sb: .031, clb: 55, cla: 13, clo: 1, bk: 1, bloom: .26, ph: 1, par: 10 },
  7: { ...NOLAND, x: -62, y: 60, z: 330, tx: -78, ty: 58, tz: 0, fov: 42, wl: .42, fog: .12, fogH: 8, haze: .0017, line: 1.0, lineA: .5, lel: .35, saz: -.9, moon: 0, cloud: .2, sr: .002, sg: .010, sb: .009, cells: 1, bloom: .34, par: 16 },
  8: { x: -168, y: 29, z: 98, tx: -40, ty: 32, tz: 50, fov: 44, ex: 14, fog: .7, fogH: 4, haze: .0036, line: 1.0, lineA: .6, stroke: .5, river: 0, glow: .03, wl: .62, maz: -80, mel: 1, lel: .34, saz: -.1, moon: 0, cap: 1, size: 450, mins: 1.3, lampI: .62, sr: .34, sg: .135, sb: .085, ur: .004, ug: .012, ub: .040, wr: .7, wg: .66, wb: 1, bloom: .20, share: 1, par: 6, cloud: .9, dawn: 1, ld: .42, vig: .7 },
  9: { ...NOLAND, x: 0, y: 30, z: 300, tx: 0, ty: 46, tz: 0, fov: 37, day: .0, fog: 2.6, fogH: 17, haze: .0014, line: 1.1, maz: 0, mel: 2.2, lel: .5, saz: .9, mr: .12, moon: 0, sr: .15, sg: .135, sb: .092, ur: .004, ug: .030, ub: .028, wl: .60, wr: 1.25, wg: 1.1, wb: .9, bloom: .28, cloud: 1, sealA: 1, par: 12 }
};
// where the picture darkens like ink soaking in, so that words can be read: centre x, y, half width, half height (px), amount
const SHADE = {
  1: [[960, 90, 380, 52, .35]], 2: [[560, 628, 850, 130, .62], [330, 120, 480, 100, .42], [560, 300, 760, 90, .36]], 4: [[600, 110, 900, 105, .62], [640, 672, 1000, 62, .62]],
  6: [[1050, 380, 300, 220, .52], [250, 400, 400, 170, .52], [780, 640, 760, 110, .62]], 7: [[1130, 150, 240, 50, .35], [240, 650, 460, 70, .55]], 8: [[1040, 262, 460, 62, .42], [230, 262, 430, 84, .35]], 9: [[640, 182, 430, 50, .38], [640, 634, 800, 90, .62]]
};
const shadeOf = (n, k) => { const a = (SHADE[n] || []).map(s => [s[0], s[1], s[2], s[3], s[4] * k]); while (a.length < 3) a.push(null); return a; };
const GROUND = { 1: null, 2: 'five', 3: null, 4: 'rivers', 5: 'three', 6: 'three', 7: 'giant', 8: null, 9: 'two' };
const ENTER = { 2: 2.6, 3: 2.8, 4: 2.6, 5: 2.4, 6: 2.6, 7: 2.4, 8: 2.8, 9: 2.6, default: 2.4 };
const lerpS = (a, b, u, sub) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], sub && k in sub ? sub[k] : u); return o; };
const TITLE = { cx: 257, cz: 208, w: 104, h: 74 };
const SW = [93, 330], ORDERS = [[1, 0, 0], [.55, 1.5, 0]], front1 = t => .50 + .075 * Math.sin(t * .62);   // the light always starts at the south end, next to the switch: as the crow flies, or basin by basin
const PEAKS5 = [[-124, -4, 'NC AI'], [-67, 8, '업스테이지'], [-10, -4, '네이버클라우드'], [47, 8, 'SK텔레콤'], [104, -4, 'LG AI연구원']], P5 = 57;       // five peaks of one height: this is no ranking
const M3 = [{ n: 'K-엑사원 2.0', b: 7500, on: 370, s: 31, x: -114, z: 4, rot: .4, tip: 1.022 }, { n: 'A.X K2', b: 6880, on: 330, s: 35, x: 40, z: 4, rot: 2.3, tip: 1.024 }, { n: '솔라 오픈2', b: 2500, on: 150, s: 37, x: 152, z: 4, rot: 4.1, tip: 1.055 }];
const RK = 74 / Math.sqrt(7500), HK = 1.86, TOP = { x: 52, z: -150, s: 47, R: 92 };     // base area = parameters, height = points
M3.forEach(m => { m.R = Math.sqrt(m.b) * RK; m.alt = m.b / 7500 * 37 / m.s; });          // alt: the same mountain with height = size
const QA = [[1, 0], [4999, 321], [2741, 1777], [3467, 90], [1303, 2203], [4219, 777]];

/* ---------- grounds, made when they are first needed ---------- */
function ground(k) {
  if (!k) return null; if (G[k]) return G[k]; let g;
  if (k === 'five') { g = new D.Ground(620, 460, 1024, 768); const r = seeded(5); for (let i = 0; i < 26; i++) { const x = (r() - .5) * 560, z = -150 + r() * 130; g.stamp(Ms[i % 3], x, z, 58 + r() * 40, 46 + r() * 30, r() * 6.28, (14 + r() * 24) / EX); } for (let i = 0; i < 16; i++) { const x = (r() - .5) * 540, z = 70 + r() * 80; g.stamp(Ms[i % 3], x, z, 40 + r() * 34, 26 + r() * 20, r() * 6.28, (5 + r() * 9) / EX); } PEAKS5.forEach((p, i) => g.stamp(Ms[2], p[0], p[1], 56, 52, i * 1.7 + .3, P5 / EX)); }
  if (k === 'rivers') g = D.rivers(Ms);
  if (k === 'three') { g = new D.Ground(640, 560, 1024, 896); M3.forEach(m => g.stamp(Ms[2], m.x, m.z, m.R * 1.1, m.R * 1.1, m.rot, m.s * HK / EX)); g.stamp(Ms[2], TOP.x, TOP.z, TOP.R * 1.1, TOP.R * 1.1, 5.2, TOP.s * HK / EX); }
  if (k === 'giant') { g = new D.Ground(640, 640, 1024, 1024); g.stamp(Ms[2], 0, -10, 300, 260, 1.25, 158 / EX); }
  if (k === 'two') { g = new D.Ground(720, 560, 1024, 800); const r = seeded(9); for (let i = 0; i < 22; i++) { const x = (r() - .5) * 640, z = -190 + r() * 110; g.stamp(Ms[i % 3], x, z, 60 + r() * 40, 50 + r() * 30, r() * 6.28, (10 + r() * 20) / EX); } g.stamp(Ms[2], -146, -14, 116, 104, .9, 112 / EX); g.stamp(Ms[0], 150, -4, 112, 104, 2.6, 104 / EX); }
  const o = G[k] = { t: W.tex(g.pack(), g.W, g.H, true), r: [0, 0, 1 / g.w, 1 / g.d], g };
  if (k === 'giant') { const r = seeded(7), pts = [], nx = 250, nz = 110; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = ((i + r()) / nx - .5) * 560, z = -40 + (j + r()) / nz * 262, a = Math.floor((x + 320) / g.km), b = Math.floor((z + 320) / g.km), h = g.h[b * g.W + a], n = g.h[(b + 6) * g.W + a]; if (h * EX < 9 || h * EX > 150) continue; if (n > h + .02) continue; pts.push([x, h, z]); } for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; } cells = new Cells(W, pts.slice(0, 7500).flat()); cells.total = Math.min(7500, pts.length); }
  if (k === 'five') { PEAKS5.forEach(p => { // where the drawn summit really is: the highest place after the smoothing that the distance brings
      const cx = Math.round((p[0] + 310) / g.km), cz = Math.round((p[1] + 230) / g.km); p.top = 0;
      for (let b = cz - 14; b <= cz + 14; b++) for (let a = cx - 14; a <= cx + 14; a++) { let s = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) s += g.h[(b + v) * g.W + a + u]; s = s / 9 * EX - .8; if (s > p.top) { p.top = s; p.x = (a + .5) * g.km - 310; p.z = (b + .5) * g.km - 230; } } });
    fires = new Fires(W, PEAKS5.map(p => [p.x, p.top, p.z, .92, .44])); }
  return o;
}

/* ---------- the opening: seven and a half seconds ---------- */
function along(u) { const f = clamp(u, 0, 1) * (sp.n - 1), i = Math.min(sp.n - 2, Math.floor(f)), k = f - i; return [mix(sp.x[i], sp.x[i + 1], k), mix(sp.z[i], sp.z[i + 1], k), mix(sp.d[i], sp.d[i + 1], k)]; }
function opening(t, X) {
  const e = settledState(1);
  if (t < 2.45) {                                                            // the city from above, and the dark
    const u = t / 2.45, cx = -80, cz = 66; X.blk = t - .95; X.lamp = [cx, cz, t - 1.35, 330, 1, 0];
    return { ...e, x: cx + 3 - u * 3, z: cz + 17 - u * 5, y: 82 - 20 * smooth(u), tx: cx, ty: 0, tz: cz, fov: 38, roll: -.10 + u * .07, wl: .075 * (1 - smoother(span(t, 1.35, 2.25))), cap: 1.0, size: 190, mins: 1.05, lampI: 1.5, glow: .13, fog: .02, river: 0, stroke: .5, trunk: 0, fogH: 2.2, ex: 11, tf: 0, line: 1, lineA: .35, vig: 1.6, bloom: .30, lel: .8, sealA: 0 };
  }
  // the ridge runs south
  const run = span(t, 3.28, 5.75), f = run < .12 ? run * run / .12 * .5 : (run - .06) / .94, front = along(f), rv = t > 3.06 ? Math.max(front[2] + .02, .012) + .5 * easeIn(span(t, 4.9, 6.4), 1.4) : -.2;
  const back = along(f - .2), head = along(f + .03), g = 1 - smooth(span(run, .0, .22));
  let c = { ...e, x: mix(back[0] + 30, 30, g), z: mix(back[1] - 64, -560, g), y: mix(98, 88, g), tx: mix(head[0], 5, g), ty: mix(-6, 16, g), tz: mix(head[1], -432, g), fov: mix(50, 40, g), roll: 0, trunk: 0 };
  { const a = along(f - .10), b = along(f + .02), d = along(f + .12); const h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(d[0] - b[0], d[1] - b[1]); c.roll = clamp((h2 - h1) * .22, -.13, .13) * (1 - g); }
  const up = smoother(span(t, 5.0, 7.0)); c = lerpS(c, e, up);
  c.y += Math.sin(up * PI) * 36 + 58 * smooth(span(t, 3.5, 4.3)) * (1 - smooth(span(t, 5.0, 6.4))); c.ex = mix(11.5, EX, smooth(span(t, 5.0, 6.7))); c.haze = mix(.0021, e.haze, smooth(span(t, 5.7, 6.9))); { const d = smooth(span(t, 4.7, 6.5)); for (const f of ['sr', 'sg', 'sb', 'ur', 'ug', 'ub']) c[f] *= mix(.05, 1, d); c.fogH = mix(9, 5, d); c.ld = mix(.8, e.ld, d); c.ink = mix(1.1, e.ink, d); } c.rv = t > 6.9 ? 9 : rv; c.line = mix(1.1, 1.7, up); c.rw = mix(.05, .1, up); c.tf = smooth(span(t, 5.9, 7.5)); c.lv = 1; c.wl = 1; c.moon = smooth(span(t, 5, 6)); X.black = t < 3.06; if (X.black) { c.wl = 0; c.lv = 0; }
  X.sw = t; return c;
}

/* ---------- scene states ---------- */
let U0;
function settledState(n) {
  const c = { ...BASE, ...SC[n] }, u = U0.user;
  if (n === 3) { c.stK = u.k; c.sA = smooth(u.k * 1.15 - .1); }
  else if (n === 1 || n === 8) { c.sA = 1; } else { c.sA = 0; c.sB = 1; }
  if (n === 1) { // how dark the land is: the more lamps are out, the stronger moon, ink and letters
    const s = U0.time - u.swT, L = u.half ? [.36, 1.6, 1.6, 1.15] : null, on = [.92, 1.05, 1, 1], off = [.26, 2.1, 1.75, 1.28], k = smooth(span(s, .1, 2)), a = u.half ? L : u.sw ? on : off, z = u.half ? L : u.sw ? (u.first ? [.36, 1.6, 1.6, 1.15] : off) : on;
    ['ld', 'ink', 'mnk', 'tl'].forEach((f, i) => { c[f] = mix(z[i], a[i], k); }); const sk = mix(.42, 1, span(c.ld, .26, .92)); for (const f of ['sr', 'sg', 'sb', 'ur', 'ug', 'ub']) c[f] *= sk; }
  if (n === 4) c.front = u.front;
  if (n === 6) { c.clb = mix(-8, SC[6].clb, u.cl); const k = 1 - u.cl; c.z += 34 * k; c.ty -= 7 * k; c.cla = mix(6, c.cla, u.cl); }
  return c;
}
/** how the world gets from a to b. p: 0..1 */
function between(a, b, p, S) {
  const A = settledState(a), B = settledState(b), key = Math.min(a, b) + '-' + Math.max(a, b), fwd = b > a, q = fwd ? p : 1 - p, F = fwd ? A : B, T = fwd ? B : A;    // q runs from the lower page to the higher one
  const cu = easeInOut(q, 2.4), mid = Math.sin(q * PI), w = (x, y) => smoother(span(q, x, y));
  let sub = {}; const late = w(.45, 1), early = w(0, .55), c0 = {};
  if (key === '1-2') sub = { sA: w(.25, .82), sB: w(.55, .96), sea: w(.38, .64), nat: w(.55, .8), lv: w(.1, .6), glow: w(.1, .6), ld: w(0, .5), ink: w(0, .5), mnk: w(0, .5), tf: w(0, .32), trunk: w(.05, .4), fire: w(.66, 1), fog: w(.45, 1), fogH: w(.45, 1), sealA: w(0, .25), maz: w(.3, .8), mel: w(.3, .8), sr: late, sg: late, sb: late };
  if (key === '2-3') sub = { sB: w(.18, .72), nat: w(.46, .5), day: w(.12, .52), fire: w(0, .22), stA: w(.16, .40), fz: w(.62, .82), sea: w(.5, .9), sA: w(.55, 1), stK: w(.5, 1), sr: w(.1, .5), sg: w(.1, .5), sb: w(.1, .5), moon: w(0, .3), bloom: w(.1, .5), wl: w(0, .4) };
  if (key === '3-4') sub = { stGo: 0, sA: w(.05, .55), sB: w(.30, .78), nat: w(.45, .5), fz: w(0, .2), day: w(.13, .46), stA: 0, rf: w(.08, .22), front: w(.36, 1), sr: w(.10, .44), sg: w(.10, .44), sb: w(.10, .44), ur: w(.10, .44), ug: w(.10, .44), ub: w(.10, .44), wr: w(.1, .5), wg: w(.1, .5), wb: w(.1, .5), sea: w(.1, .4), lineA: w(.2, .8), haze: w(0, .3), vig: w(.1, .4) };
  if (key === '4-5') sub = { rf: w(.24, .50), front: w(0, .5), day: w(.42, .80), sr: w(.40, .78), sg: w(.40, .78), sb: w(.40, .78), ld: w(.3, .6), vig: w(.4, .8), contour: w(.7, .98) };
  if (key === '5-6') sub = { clo: q > 0 ? 1 : 0, clb: w(.08, .72), cla: w(0, .5), day: w(.24, .60), sr: w(.22, .62), sg: w(.22, .62), sb: w(.22, .62), contour: w(.3, .7), moon: w(.4, .9), bk: w(.55, .9), bloom: w(.3, .8) };
  if (key === '6-7') sub = { clo: q < 1 ? 0 : 1, clb: w(.02, .72), bk: w(.0, .4), cells: w(.40, 1), wl: w(.25, .85), moon: w(.35, .7), mel: w(0, .75) };
  if (key === '7-8') sub = { sA: w(.22, .7), sB: w(.12, .62), nat: w(.3, .35), sea: w(.4, .7), lv: w(.3, .32), cap: w(.32, .34), cells: w(.3, .72), share: w(.3, .32), size: w(.3, .32), glow: w(.4, .8), wl: w(.4, .9), sr: w(.35, .95), sg: w(.35, .95), sb: w(.35, .95), fogH: w(.35, .8) };
  if (key === '8-9') sub = { sA: w(.15, .78), sB: w(.22, .88), nat: w(.6, .8), sea: w(.45, .75), lv: w(.1, .6), cap: w(.1, .6), glow: w(.05, .5), sealA: w(.55, .98), size: w(.62, .63), share: w(.62, .63), fog: w(.5, 1), fogH: w(.5, 1) };
  const c = lerpS(F, T, cu, sub);
  // the way of the camera and what else happens on it
  if (key === '1-2') { c.y += mid * 26; c.x += mid * 40; c.z += mid * 20; c.roll = -mid * .10; c.va = .0; }
  if (key === '2-3') { const v = Math.pow(mid, 2); c.y += mid * 30; c.va = v * .22; c.vr = .80; c.vg = .75; c.vb = .64; c.haze = mix(F.haze, T.haze, early); if (fwd === false) c.stK = Math.min(c.stK, 1); c.stK *= 1; }
  if (key === '3-4') { c.front = mix(-205, T.front, w(.42, 1)); c.stA = 1 - w(.9, .98); c.stGo = w(.03, .60); c.roll = mid * .06; c.x -= mid * 30; }
  if (key === '4-5') { c.y += mid * 10; c.x += mid * 50; c.roll = -mid * .05; X5(c, q); }
  if (key === '5-6') { c.clo = 1; if (q <= 0) c.clo = 0; const top = mix(-46, T.clb, w(.08, .72)); c.clb = top; c.cla = mix(6, T.cla, w(0, .5)); c.y = mix(F.y, T.y, cu) + mid * 40; c.ty = mix(F.ty, T.ty, cu) - mid * 8; X5(c, 1); }
  if (key === '6-7') { c.clo = q < 1 ? 1 : 0; c.clb = mix(F.clb, -70, w(.02, .8)); c.cla = F.cla; c.y += mid * 26; c.x += mid * 40; c.roll = mid * .04; }
  if (key === '7-8') { c.rise = w(.05, .62); c.z -= mid * 60; c.y += mid * 34; c.roll = mid * .10; }
  if (key === '8-9') { c.y += mid * 44; c.roll = -mid * .06; }
  c.key = key; c.q = q; return c;
}
const X5 = () => { };

/* ---------- letters of fog ---------- */
function titleTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = '400 176px Title'; { const w = g.measureText('어느 날 아침').width; g.save(); g.translate(20, 200); g.scale(Math.min(1, 850 / w), 1); g.fillText('어느 날 아침', 0, 0); g.restore(); g.fillText(',', 912, 204); } g.font = '400 206px Title'; let w = g.measureText('AI가 꺼진다면').width; g.save(); g.translate(30, 420); g.scale(Math.min(1, 964 / w), 1); g.fillText('AI가 꺼진다면', 0, 0); g.restore(); return c;
}

/* ---------- words on the map ---------- */
const HOW = {                                                                   // how a word comes (u 0..1) and goes ; j = its place in the line
  fog: (e, u, o, j) => { e.style.opacity = u; e.style.transform = `translate(${((1 - u) * (o ? -46 : 34) * (1 + j % 3 * .3)).toFixed(1)}px,${((1 - u) * -8).toFixed(1)}px) scale(${(1 + (1 - u) * .22).toFixed(3)},${(1 - (1 - u) * .12).toFixed(3)})`; },
  rise: (e, u, o, j) => { e.style.opacity = clamp(u * 1.6); e.style.transform = `translateY(${((1 - u) * (o ? -70 : 90)).toFixed(1)}px) scaleY(${(.55 + .45 * u).toFixed(3)})`; },
  press: (e, u) => { e.style.opacity = clamp(u * 2.4); e.style.transform = `scale(${(1 + (1 - u) * .55).toFixed(3)}) rotate(${((1 - u) * -5).toFixed(2)}deg)`; },
  flow: (e, u, o, j) => { e.style.opacity = u; e.style.transform = `translate(${((1 - u) * (o ? 190 : -120)).toFixed(1)}px,${(Math.sin((1 - u) * 3.1 + j) * 10 * (1 - u)).toFixed(1)}px)`; },
  drop: (e, u, o) => { e.style.opacity = clamp(u * 1.5); e.style.transform = `translateY(${((1 - u) * (o ? 40 : -56)).toFixed(1)}px)`; },
  fade: (e, u) => { e.style.opacity = u; },
  ink: (e, u) => { e.style.opacity = u; e.style.transform = `translateY(${((1 - u) * 12).toFixed(1)}px)`; }
};
function words(S) {
  for (const it of items) {
    const n = it.n; let on = 0, out = false, t = 0, live = true;
    if (n === S.scene) { if (S.intro && !S.settled) t = S.t - 5.7; else if (S.settled || !S.from) { live = false; on = 1; } else t = S.t - S.dur * it.at; }
    else if (n === S.from && !S.settled) { out = true; t = S.t; } else continue;
    it.els.forEach((e, j) => {
      let u = 1; if (live) { u = out ? 1 - easeIn(span(t, j * it.gap * .35, .5 + j * it.gap * .35), 2) : easeOut(span(t, it.d + j * it.gap, it.d + j * it.gap + it.dur), 3.2); }
      if (!out && live && S.dur - S.t < .02) u = 1; if (e.__u === u && e.__o === out) return; e.__u = u; e.__o = out; HOW[it.how](e, u, out, j);
    });
  }
}
const place = (el, x, y, z, dx = 0, dy = 0) => { const q = W.project(x, y, z, place); el.style.transform = `translate(${(q.x + dx).toFixed(1)}px,${(q.y + dy).toFixed(1)}px)`; };
const fmt = n => Math.round(n).toLocaleString('en-US');

const ST = createStage({
  slug: 'sovereign-ai', total: 9, intro: 7.6, enter: ENTER, user: { sw: 1, swT: -1e4, swO: 0, half: 1, first: 0, f0: .5, s9: 1, s9T: -1e4, k: 1, front: 155, ax: 0, cl: 1, md: 0, qi: 0, qT: -1e4, qx: 0, qz: 60, sh: .5, hot: -1 },
  async init(S) {
    U0 = S; W = new World($('#gl')); const U = W.U;
    // the page of slide n on a Mac shows scene n and the turn from n - 1: only their land is unrolled. Scenes 1, 3 and 8 stand on the map of the nation
    const on = (...l) => !S.page || l.some(n => n === S.page || n === S.page - 1), map = on(1, 3, 8), none = [], hill = (i, ...l) => on(...l) ? D.pixels([m1, m2, m3][i], 1024, 512, true) : none;
    const [n0, lo, fi, ...m] = await Promise.all([map && D.nation(hUrl, lUrl), map && D.pixels(loUrl, 320, 512), on(1, 8) && D.pixels(fillUrl, 320, 512), hill(0, 2, 4, 9), hill(1, 2, 4, 9), hill(2, 2, 4, 5, 6, 7, 9)]); Ms = m.map(p => p.length ? D.splitM(p) : null);
    D.LANES.slice(0, 5).forEach((l, i) => U.uLn.value[i].set(...l));
    U.rA.value.set(0, 0, 1 / D.NAT.w, 1 / D.NAT.h); U.tN.value = W.tex(D.tile(), 512, 512, false, true);
    if (map) { natT = U.tA.value = U.tB.value = W.tex(D.pack(n0.h, n0.ln, D.TW, D.TH, D.KM, n0.span, n0.val), D.TW, D.TH, true); const L = on(1, 8) ? D.lights(n0, S.page !== 2) : { n: 0 }; if (L.n) { W.lamps(L); U.tFill.value = W.tex(fi, 320, 512, false); } U.tLo.value = W.tex(D.fields(lo, L, n0.h, edt), 320, 512, false); }
    if (on(1)) U.tT.value = W.tex(sdf(titleTex(), 34).data, 1024, 512, false);
    if (S.page < 2) { // the main ridge, smoothed for the camera
      let p = spine.map(([x, y]) => [x * D.KM - D.NAT.w / 2, y * D.KM - D.NAT.h / 2, lo[(Math.floor(y / 4) * 320 + Math.floor(x / 4)) * 4] / 255]); const raw = p.map(q => q[2]);
      for (let it = 0; it < 26; it++) p = p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + q[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + q[1] * 2 + p[i + 1][1]) / 4, 0] : q);
      sp.n = p.length; sp.x = p.map(q => q[0]); sp.z = p.map(q => q[1]); let m = 0; sp.d = raw.map(v => (m = Math.max(m, v))); }
    seal = new Seal(on(1, 9) ? new THREE.CanvasTexture(Seal.face('Title')) : null); W.scene.add(seal.g);
    if (on(3)) strokes = new Strokes(W, seeded, { x: 84, z: 46, w: 250, h: 170 }); U.uFz.value.set(80, 60, 15, .6);
    { // a low red fence around the borrowed square
      fence = new THREE.Group(); const mat = new THREE.ShaderMaterial({ uniforms: { c: { value: U.cSeal.value } }, vertexShader: 'varying float h;varying vec3 n;void main(){h=position.y;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;varying vec3 n;uniform vec3 c;void main(){gl_FragColor=vec4(c*(.62+.5*smoothstep(-.2,.5,h)+.35*max(n.y,0.)-.16*abs(n.x)),1.);}' });
      for (const [x, z, w, d] of [[0, 15, 30.9, .8], [0, -15, 30.9, .8], [15, 0, .8, 30.9], [-15, 0, .8, 30.9]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), mat); b.position.set(80 + x, .5, 60 + z); b.frustumCulled = false; fence.add(b); } W.scene.add(fence); }
    $('#stage').classList.add('on'); $$('#stage section').forEach(e => { if (!on(+e.dataset.scene)) e.style.display = 'none'; }); // the texts come when their fonts are there: to lay them out in a font of the system first takes long
    W.resize(S.res); show = sceneBlocks($('#stage')); ui(S);
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    show(S); const U = W.U, X = { blk: 99, lamp: null }, trans = !S.settled && S.from && !S.intro;
    if (S.intro && !S.settled) { S.user.half = 1; S.user.sw = 1; S.user.first = 0; }
    let c = S.intro && !S.settled ? opening(S.t, X) : trans ? between(S.from, S.scene, S.p, S) : settledState(S.scene);
    if (S.user.dbg) Object.assign(c, S.user.dbg);
    // the last page: when the switch is off the whole view goes dark
    { const w9 = S.scene === 9 ? c.sealA : trans && S.from === 9 ? (S.scene === 1 ? 1 - S.p : c.sealA) : 0, s = S.time - S.user.s9T, on = S.user.s9 ? smooth(span(s, .05, .7)) : 1 - smooth(span(s, .02, .4)); X.on9 = on * w9;
      if (w9 > 0) { const k = mix(1, mix(.10, 1, on), w9); c.wl *= k; for (const f of ['sr', 'sg', 'sb', 'ur', 'ug', 'ub']) c[f] *= mix(1, mix(.14, 1, on), w9); W.U.uGl.value.set(2, 34, 92, .62 * X.on9); } else W.U.uGl.value.w = 0; }
    // grounds : A is the nation, B one of the made ones
    { const a = GROUND[S.scene], b = trans ? GROUND[S.from] : null, ga = ground(a), gb = ground(b); let B = ga || gb, kB = c.sB;
      U.tA.value = natT || null; U.rA.value.set(0, 0, 1 / D.NAT.w, 1 / D.NAT.h); X.sA = c.sA;
      if (trans && ga && gb && a !== b) {                                       // two made grounds: the three mountains always sit in slot B
        X.two = true; const fwd = S.scene > S.from, lo = fwd ? gb : ga, hi = fwd ? ga : gb, kl = 1 - smoother(span(c.q, .10, .64)), kh = smoother(span(c.q, .24, .94)); B = G.three; const A = lo === B ? hi : lo; kB = lo === B ? kl : kh; X.sA = lo === B ? kh : kl; U.tA.value = A.t; U.rA.value.set(...A.r); }
      if (B) { U.tB.value = B.t; U.rB.value.set(...B.r); } U.aB.value = B ? kB : 0; U.aA.value = X.sA < .0005 ? 0 : X.sA; X.B = B; }
    { const k = S.intro ? smooth(span(S.t, 6.4, 7.6)) : 1; const ax = S.px * c.par * k, ay = S.py * c.par * .5 * k, fx = c.tx - c.x, fz = c.tz - c.z, l = Math.hypot(fx, fz) || 1; c.x += -fz / l * ax; c.z += fx / l * ax; c.y += -ay + Math.sin(S.time * .21) * k * .09 * c.par; }
    c.far = 1500; c.made = X.two ? 1 : U.aB.value; W.look(c); U.uT.value = S.time;
    const nrm = (v, a) => { const l = Math.hypot(...a); v.set(a[0] / l, a[1] / l, a[2] / l); }, az = c.maz * PI / 180;
    nrm(U.uM.value, [-Math.sin(az), Math.tan(c.mel * PI / 180), -Math.cos(az)]); nrm(U.uL.value, [-Math.sin(az + c.saz), c.lel, -Math.cos(az + c.saz)]);
    U.uSky.value.set(c.sr, c.sg, c.sb); U.uTop.value.set(c.ur, c.ug, c.ub); U.uTint.value.set(c.wr, c.wg, c.wb);
    { const b = SC[1], fx = b.tx - b.x, fz = b.tz - b.z, fl = Math.hypot(fx, fz); U.uTM.value.set(TITLE.cx, TITLE.cz, -fz / fl, fx / fl); U.uTS.value.set(TITLE.w, TITLE.h, c.tf, 9); }
    const m = { uEX: 'ex', uDay: 'day', uWL: 'wl', uFog: 'fog', uFogH: 'fogH', uHaze: 'haze', uLine: 'line', uLineA: 'lineA', uTrunk: 'trunk', uRiver: 'river', uGlow: 'glow', uStroke: 'stroke', uContour: 'contour', uSea: 'sea', uMoon: 'moon', uCloud: 'cloud', uRv: 'rv', uRw: 'rw', uCap: 'cap', uSizeK: 'size', uMinS: 'mins', uLampI: 'lampI', uMR: 'mr', uFzA: 'fz', uBkA: 'bk', uLd: 'ld', uInk: 'ink', uMnK: 'mnk', uTL: 'tl', uDawn: 'dawn', uLodK: 'gl' }; for (const k in m) U[k].value = c[m[k]];
    U.natOn.value.set(c.nat, 0); U.uCl.value.set(c.clb, c.cla, c.clb + c.cla * 1.34 < -5 ? 0 : c.clo, 0); U.uRf.value.set(c.rf, c.front, c.rf * (c.key === '3-4' ? smoother(span(c.q, .66, .95)) : 1), 0);
    // which lamps burn
    U.uBlk.value = X.blk; const lampsOn = c.lv > .001 || c.cap > .001; if (W.pts) W.pts.visible = lampsOn; const us = S.user;
    if (X.lamp) { U.uLt.value.set(...X.lamp.slice(0, 4)); U.uLw.value.set(X.lamp[4], X.lamp[5], c.lv); U.uLm.value.set(1, 0, 0); }
    else if (S.scene === 8 || (S.from === 8 && trans)) { const t8 = c.key === '7-8' ? span(c.q, .42, 1) * 9 : 9; const ok = us.sh >= .4999 ? 1 : .10; U.uLt.value.set(-88, 66, t8, 330); U.uLw.value.set(0, ok, Math.max(c.lv, .001)); U.uLm.value.set(.4, 6.0, 0); }
    else { const F = front1(S.time); if (us.half) { U.uLt.value.set(SW[0], SW[1], S.intro && !S.settled ? F * smooth(span(S.t, 5.5, 7.6)) - .02 : F, 330); U.uLw.value.set(0, 1, c.lv); U.uLm.value.set(1, 0, 0); } else { U.uLt.value.set(SW[0], SW[1], (us.first ? us.f0 : 0) + (S.time - us.swT) * 1.15, 330); U.uLw.value.set(1 - us.sw, us.sw, c.lv); U.uLm.value.set(...ORDERS[us.first ? 0 : us.swO]); } }
    U.uShareOn.value = c.share; U.uShare.value = us.sh;
    // the mountains of the comparison
    { const three = X.B && X.B === G.three; U.uPkOn.value = three ? 1 : 0; if (three) { const k = us.ax, f6 = S.scene === 6 && !trans ? 1 : c.key === '5-6' ? smoother(span(c.q, .34, .84)) : c.key === '6-7' ? 1 : 0; M3.forEach((q, i) => U.uPk.value[i].set(q.x, q.z, q.R * 1.12, mix(1, q.alt, k * (1 - f6)) * q.tip * (1 - f6))); U.uPk.value[3].set(TOP.x, TOP.z, TOP.R * 1.12, c.key === '5-6' ? smoother(span(c.q, .10, .58)) : f6); U.uBk.value.set(TOP.x, TOP.z, TOP.R * 1.2, TOP.s * HK * .60); } }
    fence.visible = c.fz > .003; fence.scale.y = 6.5 * c.fz; if (strokes) strokes.m.visible = c.stA > .003; if (strokes && strokes.m.visible) { strokes.u.uK.value = c.stK; strokes.u.uA.value = c.stA; strokes.u.uGo.value = c.stGo; strokes.g.instanceCount = Math.ceil(strokes.n * (c.stGo > .82 ? .205 : 1)); }
    if (fires) { fires.m.visible = c.fire > .003; if (fires.m.visible) { fires.u.uWind.value = S.px * .9; PEAKS5.forEach((p, i) => { const hot = us.hot === i ? 1 : 0, near = Math.exp(-Math.pow((640 + S.px * 640 - W.project(p.x, p.top, p.z, {}).x) / 90, 2)) * .3 * c.fire; fires.on.array[i] = smooth(span(c.fire, i * .14, i * .14 + .42)) * (.72 + near + hot * .45); }); fires.on.needsUpdate = true; } }
    if (cells) { cells.m.visible = c.cells > .003; if (cells.m.visible) { const q = M3[us.md], u = cells.u; u.uN.value = Math.min(q.b, cells.total); u.uOnN.value = q.on; u.uA.value = c.cells; u.uRise.value = c.rise; const a = QA[us.qi % QA.length], b = QA[(us.qi + QA.length - 1) % QA.length]; u.uQ1.value.set(a[0], a[1]); u.uQ0.value.set(b[0], b[1]); u.uQT.value = S.time - us.qT; u.uQP.value.set(us.qx, us.qz); } }
    sealAt(S, c, X); labels(S, c);
    words(S);
    const sh = trans ? [...shadeOf(S.from, 1 - smooth(span(S.p, 0, .5))), ...shadeOf(S.scene, smooth(span(S.p, .5, 1)))] : shadeOf(S.scene, S.intro && !S.settled ? smooth(span(S.t, 6, 7.6)) : 1);
    W.render({ bloom: c.bloom, vig: c.vig, veil: [c.vr, c.vg, c.vb, c.va], shade: sh });
  }
});

/* ---------- the switch ---------- */
function sealAt(S, c, X) {
  const U = W.U, us = S.user, sw = seal, nine = S.scene === 9 || (S.from === 9 && !S.settled && S.scene !== 1), on = nine ? us.s9 : us.sw, since = S.time - (nine ? us.s9T : us.swT); let k = on ? spring(span(since, 0, .5), 1.6, 6) : 1 - spring(span(since, 0, .5), 1.6, 6);
  const R = U.uRt.value, Up = U.uUp.value, F = U.uFw.value, l = sw.U.uL.value; let I = 1;
  sw.g.visible = c.sealA > .003;
  if (nine) {                                                                 // as large as the mountains
    const u = c.sealA, h = 86; sw.g.scale.setScalar(h); sw.g.quaternion.set(0, 0, 0, 1); sw.g.position.set(2, mix(-52, 37, u), 26); sw.g.rotation.set(0, S.px * .10 - .05 + (1 - u) * .8, 0); I = mix(.5, 1, on ? 1 : .3); l.set(-.5, .62, .75); sw.U.uAmb.value = .34; k = k;
  } else {
    let px = c.sealX, py = c.sealY, hpx = c.sealH; sw.U.uAmb.value = .3;
    if (S.intro && !S.settled) { const t = S.t; sw.g.visible = t > 2.5; const u = smoother(span(t, 3.5, 5.2)); px = mix(640, px, u); py = mix(372, py, u) - Math.sin(u * PI) * 40; hpx = mix(58, hpx, u); k = spring(span(t, 3.0, 3.4), 1.4, 6); I = mix(.34 * smooth(span(t, 2.5, 2.72)), 1, span(t, 3.0, 3.06)); if (t < 3) k = 0; }
    else { py += (1 - c.sealA) * 190; }
    const d = 4, tan = U.uTan.value, s = hpx / 720 * 2 * d * tan, nx = (px / 640 - 1) * 16 / 9 * tan * d, ny = (1 - py / 360) * tan * d;
    sw.g.position.copy(U.cam.value).addScaledVector(F, d).addScaledVector(R, nx).addScaledVector(Up, ny); sw.g.quaternion.copy(W.cam.quaternion); sw.g.rotateY(-.30 - S.px * .15); sw.g.rotateX(-.16 + S.py * .1); sw.g.scale.setScalar(s); l.set(0, 0, 0).addScaledVector(R, -.5).addScaledVector(Up, .75).addScaledVector(F, -.7);
  }
  sw.rock.rotation.x = mix(.17, -.17, k); sw.U.uOn.value = k * I; sw.U.uI.value = I;
}

/* ---------- labels that stand on the land, and the controls ---------- */
let el = {};
function labels(S, c) {
  const us = S.user, on = n => n === S.scene || (n === S.from && !S.settled);
  if (on(1)) { place(el.ul, 252, 20, 65, 26, -8); place(el.dok, 339, 6, 94, 20, -6); }
  if (on(2)) PEAKS5.forEach((p, i) => { const q = W.project(p.x ?? p[0], p.top || P5, p.z ?? p[1], {}); el.pk[i].style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; });
  if (on(3)) { place(el.fz, 80 + 15, 12, 60 + 3, 16, -30); knob(el.k3, us.k); el.k3v.textContent = Math.round(us.k * 100) + '%'; }
  if (on(4)) { D.STREAMS.forEach((s, i) => { const x = i === 5 ? s.a : s.a; { const q = W.project(x + 26, 1, s.z(x + 26), {}); el.st[i].style.transform = `translate(${Math.max(44, q.x + (i === 5 ? 12 : 0)).toFixed(1)}px,${(q.y - 13).toFixed(1)}px)`; }; el.st[i].style.opacity = us.front > s.a ? 1 : .25; });
    const now = us.front; el.big.forEach((e, i) => { e.style.transform = `translate(${640 + (D.tx([2.75, 6.08, 9.6, 15.3, 18.45][i]) + 4) * 2.94}px,0)`; e.style.opacity = i === 4 ? .62 : now >= [-999, D.tx(5.5), D.tx(6.65), D.tx(12.55)][i] ? 1 : .16; }); el.dt.forEach((e, i) => { const q = W.project(D.tx([0, 5.5, 6.65, 12.55, 18.5][i]), 0, D.AX, {}); e.style.transform = `translate(${q.x.toFixed(1)}px,${(q.y + 11).toFixed(1)}px)`; }); { const q = W.project(now, 0, D.AX, {}); el.k4.style.transform = `translate(${q.x.toFixed(1)}px,0)`; $('#r4').style.transform = `translateY(${(q.y - 22).toFixed(1)}px)`; } }
  if (on(5)) {
    const big = us.ax > .5; M3.forEach((m, i) => { const q = W.project(m.x, m.s * HK * mix(1, m.alt, us.ax), m.z, {}); m.px = q.x; m.py = q.y - (big ? 38 : 46); el.tp[i].style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; el.bs[i].style.transform = `translate(${Math.min(1118, q.x).toFixed(1)}px,528px)`; const t = big ? fmt(m.b) + '억' : String(m.s); if (el.tpi[i].textContent !== t) { el.tpi[i].textContent = t; el.tpi[i].classList.toggle('sz', big); } });
    el.hl.forEach((e, i) => { const h = mix(i * 10, i * 2000 / 7500 * 37, us.ax), q = W.project(4, h * HK, 4, {}); e.style.transform = `translateY(${q.y.toFixed(1)}px)`; const cut = M3.filter(m => Math.abs(m.py - q.y) < 40).map(m => { const w = big ? 104 : 54, a = m.px - 92 - w, b = m.px - 92 + w; return `#17211F ${a.toFixed(0)}px,transparent ${a.toFixed(0)}px,transparent ${b.toFixed(0)}px,#17211F ${b.toFixed(0)}px`; }).join(','); if (e.__c !== cut) { e.__c = cut; e.firstChild.style.background = cut ? `linear-gradient(90deg,${cut})` : ''; } const t = big ? (i ? fmt(i * 2000) + '억' : '0') : String(i * 10); if (e.lastChild.textContent !== t) e.lastChild.textContent = t; });
    if (el.d5.__b !== big) { el.d5.__b = big; el.d5.innerHTML = big ? '이제 산의 높이도 총 파라미터다.<br>크기로 줄을 세우면<br>점수의 순서가 거꾸로 뒤집힌다.' : '산이 차지한 넓이는 총 파라미터,<br>산의 높이는 외부 지수 AAII의 점수다.<br>크기의 순서와 점수의 순서가 반대다.'; }
    knob(el.k5, us.ax); el.s5[0].style.opacity = 1 - us.ax * .07; el.s5[1].style.opacity = .93 + us.ax * .07; }
  if (on(6)) { knob(el.k6, 1 - us.cl); const H = TOP.s * HK, y = [1, .6, .25, 0].map(k => W.project(TOP.x, H * k, TOP.z, {})), x = y[0].x + 206;
    el.g6.style.transform = `translate(${x.toFixed(1)}px,0)`; el.gt.forEach((e, i) => { e.style.transform = `translateY(${y[i].y.toFixed(1)}px)`; }); el.gl.forEach((e, i) => { e.style.transform = `translateY(${((y[i].y + y[i + 1].y) / 2).toFixed(1)}px)`; }); el.gb.style.transform = `translateY(${y[0].y.toFixed(1)}px) scaleY(${((y[3].y - y[0].y) / 100).toFixed(4)})`;
    const q = W.project(TOP.x, H * .30, TOP.z, {}); el.un.style.transform = `translate(${(q.x - 6).toFixed(1)}px,${(q.y - 34).toFixed(1)}px)`; el.un.style.opacity = smooth(span(1 - us.cl, .45, .85)); }
  if (on(7)) { const m = M3[us.md]; el.md.forEach((e, i) => e.classList.toggle('on', i === us.md)); if (el.n7.__m !== us.md) { el.n7.__m = us.md; el.n7.textContent = fmt(m.b) + '억'; el.a7.textContent = '약 ' + fmt(m.on) + '억'; el.p7.textContent = (m.on / m.b * 100).toFixed(1) + '%'; } }
  if (on(8)) { knob(el.k8, us.sh); const t = Math.round(us.sh * 100) + '%'; if (el.v8.textContent !== t) { el.v8.textContent = t; el.w8.textContent = us.sh >= .4999 ? '조건을 지켰습니다' : '조건에 못 미쳐 불이 꺼집니다'; } }
}
const knob = (e, v) => { e.style.transform = `translateX(${(v * (e.__w || 300)).toFixed(1)}px)`; };
function ui(S) {
  const us = S.user, by = s => $$(s);
  el = { ul: $('#ul'), dok: $('#dok'), pk: by('.pk'), fz: $('#fz'), k3: $('#k3'), k3v: $('#k3v'), st: by('.st'), big: by('.big4'), dt: by('.dt'), k4: $('#k4'), tp: by('.tp'), tpi: by('.tp i'), hl: by('.hl'), d5: $('#d5'), g6: $('#g6'), gt: by('.gt'), gl: by('.gl'), gb: $('#gb'), bs: by('.bs'), k5: $('#k5'), s5: by('.s5'), k6: $('#k6'), un: $('#un'), md: by('.md'), n7: $('#n7'), a7: $('#a7'), p7: $('#p7'), k8: $('#k8'), v8: $('#v8'), w8: $('#w8') };
  $('#sw1').addEventListener('click', () => { if (us.half) { us.half = 0; us.first = 1; us.sw = 1; us.f0 = front1(S.time); } else { us.first = 0; us.sw ^= 1; if (us.sw) us.swO = (us.swO + 1) % ORDERS.length; } us.swT = S.time; S.touch(); });
  $('#sw9').addEventListener('click', () => { us.s9 ^= 1; us.s9T = S.time; S.touch(); });
  const drag = (area, w, set) => { const a = $(area), k = a.querySelector('.knob'); if (k) k.__w = w; let d = false; const mv = () => { const r = a.offsetLeft; set(clamp((S.x - r) / w)); S.touch(); }; a.addEventListener('pointerdown', e => { d = true; a.setPointerCapture(e.pointerId); mv(); }); a.addEventListener('pointermove', () => { if (d) mv(); }); const up = () => { d = false; }; a.addEventListener('pointerup', up); a.addEventListener('pointercancel', up); };
  drag('#r3', 300, v => { us.k = v; }); drag('#r5', 260, v => { us.ax = v; }); drag('#r6', 260, v => { us.cl = 1 - v; }); drag('#r8', 320, v => { us.sh = v; });
  { const a = $('#r4'); let d = false; const mv = () => { let lo = D.X0, hi = 155; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (W.project(m, 0, D.AX, {}).x < S.x) lo = m; else hi = m; } us.front = (lo + hi) / 2; S.touch(); }; a.addEventListener('pointerdown', e => { d = true; a.setPointerCapture(e.pointerId); mv(); }); a.addEventListener('pointermove', () => { if (d) mv(); }); a.addEventListener('pointerup', () => { d = false; }); }
  el.pk.forEach((e, i) => { e.addEventListener('pointerenter', () => { us.hot = i; }); e.addEventListener('pointerleave', () => { us.hot = -1; }); });
  el.md.forEach((e, i) => e.addEventListener('click', () => { us.md = i; us.qT = S.time; S.touch(); }));
  $('#ask').addEventListener('pointerdown', () => { us.qi = (us.qi + 1) % QA.length; us.qT = S.time; us.qx = (S.x - 640) / 640 * 210; us.qz = 60 + (S.y - 360) / 360 * 110; S.touch(); });
  items = $$('[data-w]').map(e => { const [how, d = 0, gap = .035, dur = .7] = e.dataset.w.split(' '); const cut = e.dataset.cut; return { n: +e.closest('[data-scene]').dataset.scene, how, d: +d, gap: +gap, dur: +dur, at: +(e.dataset.at || (e.closest('[data-scene="5"]') ? .56 : .42)), els: cut ? split(e, cut) : [e] }; });
}
