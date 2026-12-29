import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, clamp, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, mix } from './stage.js';
import { sdf } from './fx.js';
import { World, CELLS, N } from './world.js';
import { makeFire, makeWires, makeLamp } from './extra.js';
import * as SC from './scenes.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], D2 = Math.PI / 180, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const FRONT = CELLS.filter(c => c[1] <= 11).length;
let W, show, T = {}, PR = {}, fire, wires, lamp, dom = {}, ST;
const E = {};                                              // the touched values, eased

/* ---------- cameras: x y z = the point looked at, d = distance, el < 0 = looking up ---------- */
const FACE = { x: 0, y: 0, z: 0, d: 72, az: 0, el: 90, roll: 0, fov: 30 };
const eyeCam = (ex, ey, ez, az, el, d, fov, roll = 0) => { const a = az * D2, e = el * D2; return { x: ex - Math.cos(e) * Math.sin(a) * d, y: ey - Math.sin(e) * d, z: ez - Math.cos(e) * Math.cos(a) * d, d, az, el, roll, fov }; };
const C = (x, y, z, d, az, el, fov, roll = 0) => ({ x, y, z, d, az, el, roll, fov });
const cmix = (a, b, u) => { const o = {}; for (const k in a) o[k] = k === 'd' ? Math.exp(mix(Math.log(a.d), Math.log(b.d), u)) : mix(a[k], b[k], u); return o; };
const ALLEY = eyeCam(0, .5, 10, 0, -32, 16, 70), WALL = C(0, 0, 0, 50, 0, 84, 30);
const CAM = {
  1: S => eyeCam(S.px * .5 + Math.sin(S.time * .21) * .10, .5 - S.py * .12, 10 + Math.sin(S.time * .16) * .12, S.px * 1.2, -32 + S.py * 1.2, 16, 70 + 6 * Math.abs(S.px)),
  2: S => C(0, 0, 0, 50, S.px * 3, 84 - S.py * 3, 30),
  3: S => C(.4 + S.px * .5, 6.7, 0, 30, S.px * 3, 3.5 + S.py * 1.2, 36),
  4: S => C(5.9, 0, -2.5, 50, -7 + S.px * 4, 40 + S.py * 3, 32),
  5: S => C(-7.6, 0, .5, 40, 24 + S.px * 3 + Math.sin(S.time * .13) * 1.2, 57 + S.py * 3, 34, 0),
  6: S => { let c = C(-3.2, 7.6, 0, 51, -10 + S.px * 4, 15 + S.py * 2, 36); const w = [0, E.c1, E.c2, E.c3]; c = cmix(c, C(-8.9, 8.2, 2, 34, -24 + S.px * 4, 8 + S.py * 2, 36), smooth(w[1])); c = cmix(c, C(23, 3.2, 3.4, 33, 172 + S.px * 3, 27 + S.py * 2, 36), smooth(w[2])); return cmix(c, C(-31.5, 4.6, -25, 26, 24 + S.px * 4, 9 + S.py * 2, 36), smooth(w[3])); },
  7: S => C(S.px * .4, 0, S.py * .3, 52, 0, 90 - Math.abs(S.py) * .0, 30),
  8: S => C(-3.4, -3, 1.2, 85, -6 + S.px * 4, 47 + S.py * 3, 36),
  9: S => C(-10.4, 3.5, 6.1, 40.5, 31 + S.px * 3, 14 + S.py * 1.5, 34)
};

/* ---------- light and matter of each scene ---------- */
const L0 = { ex: 1, vig: .35, bloom: .5, fog: 0, mirr: 1, rain: 1, outer: 1, wall: 0, grain: 0, macro: 0, floor: 0, water: .8, strip: 0, rough: .4, edge: 0, l0a: 0, l0e: 60, l0w: 1, l1a: 120, l1e: 40, l1w: 0, l2a: -120, l2e: 40, l2w: 0, refw: 0, fr: 0, fg: 0, fb: 0, fy: 0, rise: 0, deep: 0, spot: 0, sx: 0, sy: 16, sz: 0, tk: 0, tb: 0 };
const AM = [1, .58, .115], VI = [.40, .20, 1];
const LOOK = {
  1: S => ({ ...L0, wall: 1, rain: .8, outer: .4, fog: .016, strip: .25, rough: .5, l0a: 150 + S.px * 40, l0e: 62, l0w: .8, l1a: -30 + S.px * 40, l1e: 66, l1w: .7, ex: 1.05, bloom: .55, vig: .25, refw: 2.5, fr: .010, fg: .013, fb: .030 }),
  2: S => ({ ...L0, grain: 1, rain: 1.15, outer: .16, mirr: .55, rough: .34, strip: .10, l0a: 35 + S.px * 60 + Math.sin(S.time * .3) * 14, l0e: 50 + S.py * 16, l0w: 1.2, l1a: -140 + S.px * 50, l1e: 52, l1w: .9, l2a: 180, l2e: 40, l2w: .3, ex: 1.15, bloom: .4, vig: .5 }),
  3: S => ({ ...L0, floor: 1, water: .55, rain: .25, mirr: .7, rough: .5, l0a: 40, l0e: 40, l0w: .6, bloom: .8, ex: 1, vig: .2 }),
  4: S => ({ ...L0, floor: 1, water: .86, rain: .9, mirr: 1, strip: .5, rough: .5, l0a: -30 + S.px * 40 + S.time * 3 % 360 * 0, l0e: 55, l0w: 1, l1a: 100, l1e: 50, l1w: .6, bloom: .55, ex: 1.05, vig: .3 }),
  5: S => ({ ...L0, macro: 1, floor: 1, water: .9, rain: 1.9, mirr: .8, strip: .6, rough: .62, l0a: 60 + S.px * 50 + Math.sin(S.time * .22) * 26, l0e: 52 + S.py * 12, l0w: 1, l1a: 215 + S.px * 40 + Math.sin(S.time * .17) * 20, l1e: 56, l1w: .8, bloom: .5, ex: 1.1, vig: .3, tk: .42 }),
  6: S => ({ ...L0, wall: .8, floor: 1, water: .80, rain: .95, mirr: 1.1, strip: .5, rough: .5, l0a: 120 + S.px * 40, l0e: 45, l0w: 1, l1a: -60, l1e: 50, l1w: .9, bloom: .6, ex: 1.15, vig: .3, fog: .0045, fr: .006, fg: .008, fb: .018 }),
  7: S => ({ ...L0, macro: 1, rain: .55, outer: 1, mirr: .35, rough: .5, l0a: 90 + S.px * 60, l0e: 50, l0w: .8, l1a: -90 + S.px * 60, l1e: 50, l1w: .7, bloom: .6, ex: 1.05, vig: .5, tk: .72, tb: 1 }),
  8: S => ({ ...L0, rain: .9, mirr: 1.5, strip: .8, rough: .45, l0a: -70 + S.px * 50 + Math.sin(S.time * .3) * 10, l0e: 46, l0w: 1, l1a: 60, l1e: 50, l1w: .6, bloom: .3, ex: 1.3, vig: .45, deep: 1 }),
  9: S => ({ ...L0, floor: 1, water: .82, fy: -1.8, rain: .0, mirr: .8, strip: .25, l0a: 60, l0e: 30, spot: 3.6 + 2.6 * Math.abs(S.px), edge: 1, sx: 4 + S.px * 5 + Math.sin(S.time * .35) * .7, sy: 6.6 - Math.abs(S.px) * 1.7, sz: -6.4 + S.py * 1.6, bloom: .7, ex: 1.1, vig: .4 })
};
const lmix = (a, b, u) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], u); return o; };
const dir = (v, a, e, w) => v.set(Math.cos(e * D2) * Math.sin(a * D2), Math.sin(e * D2), Math.cos(e * D2) * Math.cos(a * D2), w);

/* ---------- what is worked out once, scene by scene: the poses of the dies and the masks of the lit letters ---------- */
const TW = 1280, TH = 720, MASK = new Uint8Array(TW * TH * 4); let maskTex;
const mask1 = (ch, r, list) => { // one channel of the letter texture: 0 the No, 1 the three names, 2 the money
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.font = '400 400px Title';
  for (const [t, x, y, bw, bh] of list) { const m = g.measureText(t), mw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; g.save(); g.translate(x, y); g.scale(bw / mw, bh / mh); g.fillText(t, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); g.restore(); }
  const d = sdf(c, r).data; for (let y = 0, i = 0; y < TH; y++) for (let k = (TH - 1 - y) * TW * 4 + ch, e = k + TW * 4; k < e; k += 4, i += 4) MASK[k] = d[i]; maskTex.needsUpdate = true;
};
const NO = [['아', 70, 138, 378, 404], ['니', 516, 138, 252, 404], ['오', 836, 138, 378, 404]];
const MONEY = [['1', 52, 150, 84, 420], ['조', 160, 150, 262, 420], ['2', 484, 150, 190, 420], ['천', 698, 150, 254, 420], ['억', 976, 150, 254, 420]];
const NAMES = ['리벨리온', '퓨리오사', '레니게이드'].map((t, i) => [t, 58, 132 + i * 178, 770, 148]);
const POSE = [SC.flat, SC.city, SC.names, SC.heat, SC.servers, SC.quad4, SC.island, SC.board, SC.gray, SC.ring], done = new Set();
const once = (k, f) => () => { if (!done.has(k)) { done.add(k); f(); } };
const POSES = POSE.map((f, i) => once('p' + i, () => { T[i] = f(); W.r.initTexture(T[i]); }));
/** the pieces of work for one scene; each is a few dozen milliseconds and may run in a gap of its own */
const PARTS = n => [POSES[n], ...(n === 1 ? [POSES[0], once('no', () => mask1(0, 26, NO)), once('money', () => mask1(2, 20, MONEY))] : n === 2 ? [once('names', () => mask1(1, 14, NAMES))] : [])];
const need = n => { if (!T[n]) PARTS(n).forEach(f => f()); };

/* ---------- the opening ---------- */
const INTRO = 6.8, still = { P: 1, wv: [0, 0, 0, 0], arc: [0, 0, 0, 0], spread: 0, tilt: 0, jit: 0, cut: [0, 0, 0], rim: 0, sw: 0, arcW: 1, gh: 0, dg: 0, hot: 0, flash: 1, all: 1 };
const SNAP = 5.5;
function opening(S) {
  const t = S.t, face = { ...FACE, d: mix(73, 63.5, span(t, 1.9, 4.2)) };
  // 0.0 a thin arc of light, 0.6 the edge of something larger than the screen, 1.0 it turns to face us and is full of money
  let c = C(0, 0, 26, 30, -16, 7, 34, -9);
  c = cmix(c, C(0, 0, 22, 44, -7, 13, 34, -4), smoother(span(t, 0, 1.2)));
  c = cmix(c, face, easeInOut(span(t, .7, 2.2), 3));
  // 3.5 the cut money rises: we hang over the roofs, then drop into the street; the last bit of the way is closed in one snap
  c = cmix(c, C(0, 4 - span(t, 3.9, 4.8) * 1.5, -1.5, 41 - span(t, 3.9, 4.8) * 5, 0, 45 - span(t, 3.9, 4.8) * 8, 45), smoother(span(t, 3.4, 4.3)));
  c = cmix(c, eyeCam(-1.15, 1.0, 13.6, -8, -25, 16, 74, -8), easeInOut(span(t, 4.4, 5.44), 2));
  c = above(cmix(c, CAM[1](S), easeInOut(span(t, SNAP - .13, SNAP), 2)));
  const l1 = LOOK[1](S), sweep = t * 46;
  const l0 = { ...L0, rain: mix(0, 1.25, smoother(span(t, .7, 1.6))), mirr: mix(0, .8, smooth(span(t, .75, 1.7))), rough: mix(.16, .24, span(t, 1.2, 2.3)), l0a: -120 + sweep * 2.2, l0e: 50, l0w: 1.25, l1a: 60 + sweep * 1.6, l1e: 57, l1w: 1.1, l2a: 200 - sweep * 1.4, l2e: 53, l2w: 1.1, bloom: .5, vig: .7, ex: 1.35 };
  l0.outer = mix(1, .10, smoother(span(t, 2.2, 2.8)));
  return { ...still, c, l: { ...lmix(l0, l1, smoother(span(t, 3.6, 4.9))), rise: 1.15 }, P: span(t, 3.4, 5.15), A: 0, B: 1, wv: [0, 0, .6, .5], spread: .6,
    ma: [PR.face, smoother(span(t, 2.15, 2.65)) * (1 - smooth(span(t, 4.2, 4.75))), 0, 0, 1], mb: [PR.alley, smooth(span(t, 4.1, 4.8)), 1, 0, 0],
    hot: .30 * smooth(span(t, 4.1, 4.7)) * (1 - smooth(span(t, 4.85, 5.4))), flash: 1 + .55 * Math.sin(3.14159 * Math.pow(span(t, SNAP - .02, SNAP + .25), .6)),
    jit: .16 * smoother(span(t, 1.8, 2.4)) * (1 - smooth(span(t, 3.3, 3.8))), tilt: .32 * Math.sin(3.14159 * span(t, 2.15, 3.2)) + .16 * smoother(span(t, 2.2, 2.8)) * (1 - smooth(span(t, 3.4, 3.8))),
    cut: [mix(-4, 90, easeInOut(span(t, 2.95, 3.55), 1.6)), mix(-4, 90, easeInOut(span(t, 3.1, 3.7), 1.6)), t > 2.9 ? 1 - smooth(span(t, 3.7, 4.3)) : 0],
    rim: smooth(span(t, -.1, .06)) * (1 - smooth(span(t, 3.4, 3.9))), sw: mix(-.62, .3, easeOut(span(t, 0, 1.2), 1.6)) + t * .2, arcW: mix(.22, 3.2, easeIn(span(t, .2, 1.4), 1.7)), fx: [0, 0, 0], q: 0 };
}
/* ---------- the page turns: one tilt each, and what the plate does while it tilts. Backwards they run in reverse. ---------- */
const mask = (n, S) => n === 1 ? [PR.alley, 1, 1, 0, 0] : n === 2 ? [PR.wall, 1 - E.hold, 0, 1, 0] : [PR.wall, 0, 0, 1, 0];
const settledAt = (n, S) => ({ ...still, c: CAM[n](S), l: LOOK[n](S), A: n, B: n, all: n === 1 ? 0 : 1, ma: [PR.face, 0, 1, 0, 0], mb: mask(n, S), tilt: n === 2 ? .30 * (1 - E.hold) : 0, fx: [n === 3 ? 1 : 0, n === 7 ? 1 : 0, n === 3 ? 1 : 0], q: n });
const TURN = {
  1: { // the city lies down, every die somersaults, and the plate stands up in front of us with three names on it
    cam: (u, c) => { c.d *= 1 + .55 * Math.sin(Math.PI * smooth(u)); c.roll += 10 * Math.sin(Math.PI * u); }, wv: [.5, .5, 0, .35], arc: [5, 1, 0, 0], spread: 1.1, ce: u => easeInOut(u, 2.4), le: u => smoother(span(u, .15, .75)), pe: u => span(u, 0, .92), rise: .5, ma: u => 1 - smooth(span(u, 0, .3)), mb: u => smoother(span(u, .55, .95)), tl: u => .3 * smoother(span(u, .6, 1)) },
  2: { // the plate tips until it is only a line, and the line starts to burn
    cam: (u, c) => { c.roll += -7 * Math.sin(Math.PI * u); }, wv: [-.8, 0, .2, .25], arc: [2.2, 0, 0, .8], spread: .9, ce: u => smoother(span(u, 0, .8)), le: u => smoother(span(u, .3, .85)), pe: u => span(u, .16, .9), ma: u => 1 - smooth(span(u, 0, .35)), fire: u => smoother(span(u, .2, .95)), blue: u => smooth(span(u, .74, .96)) },
  3: { // the fire is drawn down into the dies and sets as two rows of machines
    cam: (u, c) => { c.d *= 1 + .12 * Math.sin(Math.PI * u); }, wv: [.8, 0, 0, .12], arc: [1.4, 0, 0, .5], spread: 1.3, ce: u => smoother(span(u, .05, .95)), le: u => smoother(span(u, .2, .85)), pe: u => span(u, .04, .94), fire: u => 1 - smoother(span(u, .06, .66)), blue: u => 1 - smooth(span(u, .02, .17)) },
  4: { // the servers tumble together into four tiles
    cam: (u, c) => { c.az += 26 * Math.sin(Math.PI * u) * (1 - u); c.d *= 1 - .16 * Math.sin(Math.PI * u); }, wv: [0, 0, .7, .4], arc: [7, 0, .25, 1.5], spread: 1, ce: u => smoother(span(u, .05, 1)), le: u => smoother(span(u, .3, .9)), pe: u => span(u, 0, .9) },
  5: { // one plate splits into blocks, the blocks spread and rise
    cam: (u, c) => { c.d *= 1 - .22 * Math.sin(Math.PI * u); c.roll += 6 * Math.sin(Math.PI * u); }, wv: [0, 0, .9, .2], arc: [1.2, 0, 0, 0], spread: 1.2, ce: u => smoother(span(u, .08, 1)), le: u => smoother(span(u, .15, .85)), pe: u => span(u, 0, .95), rise: 1.2 },
  6: { // we rise, the lit houses sink flat into the board, and their light runs out along the wires
    cam: (u, c) => { c.az += 30 * Math.sin(Math.PI * u); }, wv: [.5, 0, 0, .12], arc: [0, 0, 0, 0], spread: .8, gh: 1, ce: u => smoother(span(u, 0, .85)), le: u => smoother(span(u, .2, .8)), pe: u => span(u, .02, .74), wire: u => smoother(span(u, .32, .98)) },
  7: { // the current stops; the plate tips and part of it falls away
    cam: (u, c) => { c.roll += 5 * Math.sin(Math.PI * u); }, wv: [-.75, 0, 0, .35], arc: [1.4, 0, 0, .6], spread: 1.3, ce: u => smoother(span(u, .15, .9)), le: u => smoother(span(u, .1, .7)), pe: u => span(u, .22, 1), wire: u => 1 - smoother(span(u, 0, .45)) },
  8: { // the hole closes in on us and its floor becomes a ring
    cam: (u, c) => { c.d *= 1 - .3 * Math.sin(Math.PI * u); }, wv: [0, 0, 0, .25], arc: [0, 0, 0, 0], spread: .6, dg: .32, ce: u => smoother(span(u, 0, .92)), le: u => smoother(span(u, .10, .66)), pe: u => span(u, 0, .85), floor: u => smooth(span(u, .54, .85)), fy: -1.8, deep: u => 1 - smooth(span(u, .6, .95)) }
};
/** the eye never goes under the street */
const above = c => { const s = Math.sin(c.el * D2); if (s < 0 && c.y + s * c.d < .45) c.d = Math.max(1, (c.y - .45) / -s); return c; };
let ropes = 1;
function turning(S) {
  const lo = Math.min(S.from, S.scene), hi = Math.max(S.from, S.scene), u = S.from < S.scene ? S.p : 1 - S.p, K = TURN[hi - lo === 1 ? lo : 1], a = settledAt(lo, S), b = settledAt(hi, S);
  const c = cmix(a.c, b.c, K.ce(u)); K.cam(u, c); above(c); ropes = lo === 8 ? smooth(span(u, .66, 1)) : 1; need(lo); need(hi);
  const fa = K.ma ? K.ma(u) : 1 - smooth(span(u, 0, .4)), fb = K.mb ? K.mb(u) : smooth(span(u, .6, 1)), fr = (k, own) => own ? own(u) : mix(a.fx[k], b.fx[k], smoother(u));
  const ma = a.mb.slice(), mb = b.mb.slice(); ma[1] *= fa; mb[1] *= fb;
  return { ...still, c, l: { ...lmix(a.l, b.l, K.le(u)), rise: K.rise || 0, ...(K.floor ? { floor: K.floor(u), fy: K.fy, deep: K.deep(u) } : {}) }, gh: K.gh || 0, dg: K.dg || 0, P: K.pe(u), A: lo, B: hi, wv: K.wv, arc: K.arc, spread: K.spread, ma, mb, tilt: mix(a.tilt * fa, b.tilt * fb, u), fx: [lo === 2 || lo === 3 ? fr(0, K.fire) : 0, lo === 6 || lo === 7 ? fr(1, K.wire) : 0, K.blue ? K.blue(u) : 0], q: 0 };
}

/* ---------- quiet places: dies under the words show no colour ---------- */
const QUIET = { 1: [[310, 66, 300, 40], [300, 634, 290, 66], [1010, 664, 230, 34], [1080, 50, 190, 14]], 2: [[1050, 380, 200, 330], [620, 58, 640, 34]], 7: [[470, 104, 470, 76], [540, 640, 520, 70], [1090, 66, 180, 14], [1040, 684, 210, 14]], 3: [[160, 664, 150, 34], [1000, 674, 240, 26]], 4: [[180, 594, 150, 14], [340, 684, 300, 12]], 6: [[1010, 684, 230, 14], [1090, 64, 160, 14], [170, 396, 135, 26]], 9: [[340, 670, 480, 26]], 8: [[210, 164, 190, 142], [1080, 90, 190, 60], [990, 674, 260, 26], [190, 630, 170, 14]] };
const BUD = { 1: () => 0, 2: () => 0, 3: () => E.q, 4: () => E.kw, 5: () => E.join, 6: () => 0, 7: () => 0, 8: () => E.yr, 9: () => ropes * 4.7 };
const DEF = { q: 2, kw: 30, hold: 0, yr: 1, c: 0, gap: 0, o: [0, 0, 0, 0, 0, 0, 0, 0] };
const joined = u => [0, 1, 2, 3].map(g => Math.hypot(u.o[g * 2], u.o[g * 2 + 1]) < .05);
function ease(S, snap) {
  const u = S.user, k = snap ? 1 : 1 - Math.exp(-S.dt * 7), to = (n, v) => { E[n] = snap || E[n] === undefined ? v : E[n] + (v - E[n]) * k; if (Math.abs(E[n] - v) < 1e-4) E[n] = v; };
  to('q', u.q); to('kw', u.kw); to('hold', u.hold); to('yr', u.yr); to('gap', u.gap); to('c1', +(u.c === 1)); to('c2', +(u.c === 2)); to('c3', +(u.c === 3)); for (let i = 0; i < 8; i++) to('o' + i, u.o[i]);
  to('join', joined(u).every(Boolean) ? 1 : 0);
}

/* ---------- touch ---------- */
const ray = (S, y) => { const c = W.cam, v = V3(S.x / 640 - 1, 1 - S.y / 360, .5).unproject(c), e = V3().setFromMatrixPosition(c.matrixWorld); v.sub(e); const t = (y - e.y) / v.y; return [e.x + v.x * t, e.z + v.z * t]; };
function touch(S) {
  let act = null; const gl = $('#gl'), U = () => S.user;
  addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('button,.track')) return; const n = S.scene;
    if (n === 2) { act = { k: 'hold' }; U().hold = 1; }
    if (n === 5) { const [x, z] = ray(S, .7), o = U().o; for (let g = 0; g < 4; g++) { const gx = g & 1, gz = g >> 1, lx = x - o[g * 2], lz = z - o[g * 2 + 1]; const inx = gx ? lx > 0 && lx < 12 : lx < 0 && lx > -12, inz = gz ? lz > 0 && lz < 8 : lz < 0 && lz > -8; if (inx && inz) { act = { k: 'q', g, x, z, a: o[g * 2], b: o[g * 2 + 1] }; break; } } }
    if (n === 7 && S.y > 200 && S.y < 545) act = { k: 'gap', x: S.x, g: U().gap };
    S.touch();
  });
  addEventListener('pointermove', () => { if (!act) return; const u = U();
    if (act.k === 'q') { const [x, z] = ray(S, .7), gx = act.g & 1 ? 1 : -1, gz = act.g >> 1 ? 1 : -1; u.o = u.o.slice(); u.o[act.g * 2] = gx * clamp(gx * (act.a + x - act.x), 0, 5); u.o[act.g * 2 + 1] = gz * clamp(gz * (act.b + z - act.z), 0, 4); E['o' + act.g * 2] = u.o[act.g * 2]; E['o' + (act.g * 2 + 1)] = u.o[act.g * 2 + 1]; }
    if (act.k === 'gap') u.gap = clamp(act.g + (Math.abs(S.x - act.x) / 260) * (act.g > .5 ? -1 : 1)); S.touch(); });
  const up = () => { if (!act) return; const u = U(); if (act.k === 'hold') u.hold = 0; if (act.k === 'q') { const i = act.g * 2; if (Math.hypot(u.o[i], u.o[i + 1]) < 1.3) { u.o = u.o.slice(); u.o[i] = u.o[i + 1] = 0; } } if (act.k === 'gap') u.gap = u.gap < .25 ? 0 : u.gap; act = null; S.touch(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  $$('.track').forEach(tr => { const n = +tr.dataset.n, a = +tr.dataset.min, b = +tr.dataset.max; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.style.left = (n > 1 ? i / (n - 1) * 100 : 0) + '%'; tr.appendChild(e); } const h = document.createElement('u'); tr.appendChild(h); tr.__i = [...tr.querySelectorAll('i')]; tr.__h = h; let on = false;
    const set = e => { const r = tr.getBoundingClientRect(); S.user[tr.dataset.k] = Math.round(a + clamp((e.clientX - r.left) / r.width) * (b - a)); S.touch(); };
    tr.addEventListener('pointerdown', e => { on = true; tr.setPointerCapture(e.pointerId); set(e); }); tr.addEventListener('pointermove', e => on && set(e)); tr.addEventListener('pointerup', () => { on = false; }); tr.addEventListener('pointercancel', () => { on = false; }); });
  ['#g1', '#g2', '#g3'].forEach((q, i) => $(q).addEventListener('click', () => { S.user.c = S.user.c === i + 1 ? 0 : i + 1; S.touch(); }));
  $$('.yr').forEach(b => b.addEventListener('click', () => { S.user.yr = +b.dataset.y; S.touch(); }));
}
const B8 = ['칸 하나가 1억 원이다. 리벨리온은<br>2024년에 매출 103억 원을 올렸다.<br>손실은 2025년 값만 그렸다.', '칸 하나가 1억 원이다. 리벨리온은<br>2025년에 매출 320억 원을 올리고<br>2,069억 원의 순손실을 냈다.'];
const put = (e, t) => { if (e.__t !== t) { e.__t = t; e.textContent = t; } };
const fade = (e, o, x = 0, y = 0) => { o = +o.toFixed(3); const k = o + '|' + x.toFixed(1) + '|' + y.toFixed(1); if (e.__k === k) return; e.__k = k; e.style.opacity = o; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
function values(S) {
  const u = S.user;
  $$('.track').forEach(tr => { const a = +tr.dataset.min, b = +tr.dataset.max, v = u[tr.dataset.k], n = tr.__i.length; if (tr.__v === v) return; tr.__v = v; tr.__i.forEach((e, i) => e.classList.toggle('on', a + i / (n - 1) * (b - a) <= v + .01)); tr.__h.style.transform = `translateX(${(v - a) / (b - a) * tr.offsetWidth}px)`; });
  put($('#v3'), u.q + '개'); put($('#v4'), u.kw + 'kW'); put($('#n4a span'), String(Math.floor(u.kw / 3))); put($('#n4b span'), String(Math.floor(u.kw / 10)));
  const j = joined(u), n = j.filter(Boolean).length; put($('#n5 span'), String(36 * n)); put($('#l5'), n === 4 ? '네 조각의 메모리를 합친 크기' : `${n}조각만 남았다. 한 줄로 흐르던 빛이 끊겼다`);
  [1, 2, 3].forEach(i => $('#g' + i).classList.toggle('on', u.c === i)); $$('.yr').forEach(b => b.classList.toggle('on', +b.dataset.y === u.yr));
  const l = $('#l8a'); if (l.__y !== u.yr) { l.__y = u.yr; l.innerHTML = u.yr ? '<b>320억 원</b><br>2025년 매출' : '<b>103억 원</b><br>2024년 매출'; $('#b8').innerHTML = u.yr ? B8[1] : B8[0]; }
}

/* ---------- words: each one is a small mirror that turns until it faces us ---------- */
const AXIS = { 1: 'X', 2: 'Y', 3: 'X', 4: 'Y', 5: 'X', 6: 'X', 7: 'Y', 8: 'X', 9: 'Y' };
function words(S) {
  for (let n = 1; n <= 9; n++) {
    const d = dom[n]; if (n !== S.scene && n !== S.from) continue; let a, out = false;
    if (n === S.scene) a = S.intro ? S.t - 5.9 : S.from ? S.t - S.dur * .60 : 99; else { a = S.t; out = true; }
    const k = S.intro ? 1 : S.dur * .4;
    const b = S.intro ? (S.t - 4.62) / .62 : a; // the money is spelled out before the letters on the walls fall into place
    d.ch.forEach((c, i) => { const a = b, w = i / Math.max(1, d.ch.length - 1); let u = out ? 1 - smoother(span(a, w * .18, .34 + w * .18)) : backOut(span(a, w * k * .42, k * .55 + w * k * .42), 1.2); if (a > 90) u = 1; const key = u.toFixed(3); if (c.__k === key) return; c.__k = key; c.style.opacity = clamp(u * 1.6 - .2).toFixed(3); c.style.transform = u === 1 ? 'none' : `rotate${AXIS[n]}(${((1 - u) * (out ? -88 : 88)).toFixed(1)}deg)`; });
    d.rest.forEach((e, i) => { if (e.__own) return; const w = Math.min(i * .07, .42); const u = out ? 1 - smoother(span(a, 0, .32)) : smoother(span(a, w * k, w * k + k * .55)); e.__u = u; fade(e, u, 0, out ? 0 : (1 - u) * 14); });
  }
}
const anchor = (p, c) => { const v = p.clone().project(c); return [(v.x * .5 + .5) * 1280, (.5 - v.y * .5) * 720]; };
function own(S) { // words that follow the picture
  const vis = n => n === S.scene ? (S.from ? smoother(span(S.p, .7, .98)) : 1) : n === S.from ? 1 - smoother(span(S.t, 0, .3)) : 0;
  if (S.scene === 6 || S.from === 6) { const v = vis(6), c = S.user.c, pts = [V3(.5, 16.4, 1.5), V3(15, 2.6, -1), V3(-26, 6.2, -25)]; W.cam.updateMatrixWorld();
    ['#g1', '#g2', '#g3'].forEach((q, i) => { const e = $(q), [x, y] = anchor(pts[i], W.cam); const w = e.__w || (e.__w = e.offsetWidth), inn = x > 40 && x < 1240 && y > 120 && y < 690 ? i === 2 ? 1 - Math.min(1, 2 * Math.max(E.c1, E.c2)) : 1 : 0; const f = smooth(E['c' + (i + 1)]), X = clamp(x - w / 2, 40, 1240 - w); fade(e, v * Math.max(inn * (1 - Math.min(1, f * 2)) , smooth(span(f, .5, 1))), f > .5 ? 56 : X, f > .5 ? 384 : y - 96); });
    { const e = $('#g0'), [x, y] = anchor(V3(-5.5, 7.4, 1.5), W.cam); fade(e, v * (1 - Math.max(E.c2, E.c3)), x - 17, y - 42); }
    put($('#t6'), c ? '초록 이름을 다시 누르면 전체로 돌아간다' : '이름을 누르면 그곳으로 간다');
    const w0 = 1 - Math.max(E.c1, E.c2, E.c3); [w0, E.c1, E.c2, E.c3].forEach((w, i) => { const e = $('#f' + i); fade(e, v * smooth(span(w, .45, 1)), 0, (1 - w) * 10); }); fade($('#s6'), v * smooth(w0)); }
  if (S.scene === 8 || S.from === 8) { const v = vis(8); W.cam.updateMatrixWorld(); const a = anchor(V3(SC.REV[0], 2.6, SC.REV[1] + 9), W.cam), b = anchor(V3(SC.PIT[0], -8, SC.PIT[1] + 4), W.cam); fade($('#l8a'), v, a[0] - 60, a[1] + 18); fade($('#l8b'), v * smooth(span(E.yr, .5, 1)), b[0] - 110, b[1] - 40); }
  if (S.scene === 2 || S.from === 2) { fade($('#o2'), vis(2) * smooth(span(E.hold, .5, 1))); }
}

ST = createStage({
  slug: 'korean-ai-chips', total: 9, intro: INTRO, user: DEF,
  enter: { default: 2.2, '1>2': 2.6, 2: 2.6, 3: 2.2, 4: 2.3, 5: 2.2, 6: 2.4, 7: 2.1, 8: 2.3, 9: 2.5 },
  reset(S) { ease(S, true); },
  async init(S) {
    W = new World($('#gl')); show = sceneBlocks($('#stage'));
    maskTex = new THREE.DataTexture(MASK, TW, TH, THREE.RGBAFormat); maskTex.minFilter = maskTex.magFilter = THREE.LinearFilter; W.u.txt.value = maskTex;
    // the page of one slide on a Mac works out only this slide and the one before it, the other versions all of them
    const near = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !S.page || n === S.page || n === S.page - 1);
    for (const f of near.flatMap(PARTS)) f();
    PR.face = World.projector({ ...FACE, d: 66 }); PR.alley = World.projector(ALLEY); PR.wall = World.projector(WALL);
    fire = makeFire(W.u.time); W.scene.add(fire.grp); lamp = makeLamp(); W.scene.add(lamp.grp); wires = makeWires(W.u.time, W.u); W.scene.add(wires.m);
    for (const n of near) { const s = $(`section[data-scene="${n}"]`), h = s.querySelector('.big'); dom[n] = { ch: split(h), rest: [...s.children].filter(e => e !== h) }; }
    ['#g1', '#g2', '#g3', '#f0', '#f1', '#f2', '#f3', '#g0', '#s6', '#l8a', '#l8b', '#o2'].forEach(q => { $(q).__own = true; });
    ease(S, true); touch(S);
    W.u.A.value = W.u.B.value = T[near[0]]; World.matrix(CAM[near[0]](S), W.cam); const has = (a, b) => near.some(n => n >= a && n <= b);
    W.size(S);
  },
  resize(S) { if (W) W.size(S); },
  draw(S) {
    ropes = 1; show(S); ease(S, false); const u = W.u; u.time.value = S.time;
    const q = S.intro && !S.settled ? opening(S) : S.from && !S.settled ? turning(S) : settledAt(S.scene, S), l = q.l;
    need(q.A); need(q.B); u.A.value = T[q.A]; u.B.value = T[q.B]; u.gh.value = q.gh; u.dg.value = q.dg; u.hot.value = q.hot; u.flash.value = q.flash;
    W.geo.instanceCount = q.all ? N : FRONT; W.geo.setDrawRange(0, q.all ? 36 : 30); /* on the resting first page the dies behind the eye are left out */
    u.P.value = q.P; u.spread.value = q.spread; u.wv.value.set(...q.wv); u.arc.value.set(...q.arc);
    u.bud.value.set(q.A ? BUD[q.A]() : 0, BUD[q.B]()); const ms = n => n === 5 ? 1 / 8 : 1 / 13; u.macS.value.set(ms(q.A), ms(q.B));
    u.prA.value.copy(q.ma[0]); u.prB.value.copy(q.mb[0]); u.mA.value.set(q.ma[1], q.ma[2], q.ma[3], q.ma[4]); u.mB.value.set(q.mb[1], q.mb[2], q.mb[3], q.mb[4]); u.prR.value.copy(PR.alley); const al = q.ma[0] === PR.alley ? q.ma[1] : q.mb[0] === PR.alley ? q.mb[1] : 0; u.mR.value.set(al, 1, 0, 0); u.tiltTxt.value = q.tilt; u.jit.value = q.jit;
    dir(u.L.value[0], l.l0a, l.l0e, l.l0w); dir(u.L.value[1], l.l1a, l.l1e, l.l1w); dir(u.L.value[2], l.l2a, l.l2e, l.l2w);
    for (const k of ['rough', 'rain', 'wall', 'macro', 'fog', 'mirr', 'outer', 'edge', 'grain', 'strip', 'refw', 'fy', 'rise', 'deep']) u[k].value = l[k];
    u.fogC.value.set(l.fr, l.fg, l.fb); u.tA.value.set(...VI, l.tk); u.tB.value.set(mix(VI[0], AM[0], l.tb), mix(VI[1], AM[1], l.tb), mix(VI[2], AM[2], l.tb), l.tk); u.spot.value.set(l.sx, l.sy, l.sz, l.spot); u.chip.value.set(SC.CHIP.x, SC.CHIP.ry, SC.CHIP.w);
    u.cut.value.set(q.cut[0], q.cut[1], q.cut[2], 0);
    for (let g = 0; g < 4; g++) { const x = E['o' + g * 2], z = E['o' + (g * 2 + 1)]; u.grp.value[g + 1].set(x, z, smooth(span(Math.hypot(x, z), .1, 1.6)), 0); }
    for (let i = 0; i < 4; i++) { const p = (QUIET[S.scene] || [])[i], o = (QUIET[S.from] || [])[i]; let r = p, k = p ? (S.intro ? smooth(i ? span(S.t, 5.4, 5.9) : span(S.t, 4.6, 5.3)) : S.from ? smooth(span(S.p, .55, .9)) : 1) : 0; if (o && !S.settled && (!p || S.p < .5)) { r = o; k = 1 - smooth(span(S.p, 0, .4)); } if (r) u.Q.value[i].set(...r); if (r === QUIET[6][2]) k *= Math.max(E.c1, E.c2, E.c3); u.Qa.value.setComponent(i, k); }
    W.fu.a.value = l.floor; W.fu.k.value = l.water; W.floor.visible = W.twin.visible = l.floor > .001;
    W.rim.visible = q.rim > .001; W.ru.a.value = q.rim; W.ru.sw.value = q.sw; W.ru.arcW.value = q.arcW;
    fire.grp.visible = q.fx[0] > .001; fire.u.a.value = q.fx[0]; fire.u.cold.value = q.fx[2]; fire.u.big.value = E.q * mix(.35, 1, q.fx[0]); fire.u.wind.value = S.px; fire.u.small.value.set(clamp(E.q - 1, 0, 1) * 0 + 1, clamp(E.q - 1), clamp(E.q - 2), clamp(E.q - 3));
    wires.m.visible = q.fx[1] > .001; wires.u.a.value = smooth(q.fx[1] * 2); wires.u.g.value = q.fx[1] * (1 - .62 * E.gap); wires.u.link.value = smooth(span(q.fx[1] * (1 - E.gap), .96, 1)); wires.u.y.value = 0;
    lamp.grp.visible = l.spot > .01; lamp.u.a.value = l.spot / 3.6; lamp.u.lp.value.set(l.sx, l.sy, l.sz);
    W.o.ex.value = l.ex; W.o.vig.value = l.vig;
    World.matrix(q.c, W.cam); W.render({ strength: l.bloom * .12, threshold: 0, spread: 1 });
    values(S); words(S); own(S);
  }
});
