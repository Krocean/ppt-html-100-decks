import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, mix, clamp, hash } from './stage.js';
import { World, deform, lin, QI, BLACK } from './world.js';
import { SY, NAME, HOME, CUT } from './cast.js';
import { rim, tie, field } from './glyph.js';
import fall from './fall.json';
const $ = s => document.querySelector(s), PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp;
const Q = THREE.Quaternion, E = new THREE.Euler();
const quat = (x, y, z, o = 'YXZ') => new Q().setFromEuler(E.set(x, y, z, o));
const PINK = lin('#F7B4C6'), ROSE = lin('#D87B94'), CREAM = lin('#FFF1E6'), RED = lin('#E2202F'), INK = lin('#151115');
const div = (a, b) => a.map((v, i) => v / b[i]), mul = (a, k) => a.map(v => v * k), mx = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const SHADE = div(lin('#D87B94'), PINK);                       // pink in the shade is the palette's rose
let W, show;

/* ---------- small physics written as formulas of time ---------- */
const swing = (t, a, f, d) => t <= 0 ? 0 : a * sin(t * f) * exp(-d * t);
const drop = (t, f = 7, d = 3) => t <= 0 ? 1 : cos(t * f) * exp(-d * t);         // 1 -> 0 on a rubber string
/** the height that puts the lowest point of a turned and bent letter on the floor */
function ground(a, floor = 0) {
  const y = a.p[1]; a.p[1] = 0; let m = 1e9; for (const k of rim(a.ch, a.set === 'H' ? SY : SS)) { const q = deform(a, k[0], k[1], k[2])[1]; if (q < m) m = q; } a.p[1] = floor - m + (a.lift || 0); return a;
}
const SS = 1.3;
const H = field, hero = (i, o) => ({ set: 'H', ch: NAME[i], p: [HOME[i], 0, 0], q: QI, ...o });

/* ---------- strings ---------- */
const topOf = (a, u) => { const t = tie(a.ch, a.set === 'H' ? SY : SS, u); return deform(a, t[0], t[1], t[2]); };
function taut(A, B, w, slack = 0, ph = 0) { W.cord(u => { const k = 4 * u * (1 - u); return [mix(A[0], B[0], u) + slack * sin(u * 9 + ph) * k * .5, mix(A[1], B[1], u) - slack * k * .2, mix(A[2], B[2], u) + slack * cos(u * 7 + ph) * k * .5]; }, slack > .01 ? 22 : 10, w); }
/** a frayed end: three thin threads that spread */
function fray(p, d, w, seed) { for (let i = 0; i < 4; i++) { const a = seed * 7 + i * 1.7, r = .5 + .5 * hash(seed * 3 + i); W.cord(u => [p[0] + (d[0] * u + cos(a) * u * u * .55) * .09 * r, p[1] + (d[1] * u - u * u * .25) * .09 * r, p[2] + (d[2] * u + sin(a) * u * u * .55) * .09 * r], 5, u => w * .42 * (1 - u * .6)); } }
/** the piece that stays on the head of a letter: up, then over to one side */
function tuft(a, u, len, seed, droop = 1, time = 0) {
  const sc = a.s ?? 1, rad = .0125 * sc; len *= sc;
  const p = topOf(a, u), q = topOf(a, u), n = new THREE.Vector3(0, 1, 0).applyQuaternion(a.q), dir = hash(seed) * 6.28, wob = sin(time * 1.7 + seed * 5) * .05; const pts = [];
  for (let i = 0; i <= 14; i++) { const s = i / 14, g = droop * s * s * len * 1.15; pts.push([p[0] + n.x * len * s * .8 + (cos(dir) * .55 * s * s + wob * s * s) * len, p[1] + n.y * len * s * .95 - g, p[2] + n.z * len * s * .8 + sin(dir) * .4 * s * s * len + .02 * s]); }
  W.cord(pts, 0, rad); const e = pts[14], f = pts[12], l = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]) || 1; fray(e, [(e[0] - f[0]) / l, (e[1] - f[1]) / l, (e[2] - f[2]) / l], rad, seed); knot(p, .03 * sc);
}
function knot(p, r) { W.cord([[p[0] - r * .55, p[1], p[2]], [p[0] - r * .2, p[1] + r * .2, p[2]], [p[0] + r * .2, p[1] + r * .2, p[2]], [p[0] + r * .55, p[1], p[2]]], 0, u => r * (.4 + .6 * sin(u * PI))); }
/** the piece that stays above: t = seconds since the cut */
function stump(A, len0, len1, t, seed, time) {
  const e = expoOut(span(t, 0, .9)), len = mix(len0, len1, e), rec = t > 0 && t < 50 ? exp(-2.2 * t) : 0, pts = [], N = 26, ph = hash(seed) * 6.28;
  for (let i = 0; i <= N; i++) { const s = i / N, wv = rec * .75 * s * sin(s * 11 - t * 21 + ph) * (t > 0 ? 1 : 0), idle = s * s * .09 * sin(time * (1.1 + hash(seed + 2) * .5) + ph) * clamp(t); pts.push([A[0] + wv + idle, A[1] - len * s + rec * .3 * s * abs(sin(s * 7 - t * 15)), A[2] + wv * .6 + idle * .6]); }
  W.cord(pts, 0, .0125); const p = pts[N], q = pts[N - 2], l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) || 1; if (t > 0) fray(p, [(p[0] - q[0]) / l, (p[1] - q[1]) / l, (p[2] - q[2]) / l], .0125, seed + 9);
}

/* ---------- scene 1 ---------- */
const PULL = [[-1.62, 5.6, -.05], [-.98, 5.6, .05], [-.3, 5.6, -.05], [.3, 5.6, .05], [.9, 5.6, -.05], [1.5, 5.6, .05]];
const anchor = (i, s) => [HOME[i] + s * .16, 6, -.05];
const STUMP = [1.42, 1.9, 1.62, 2.1, 1.3, 1.75, 1.98, 1.36, 1.55, 2.2, 1.72, 1.5];
const LOOK1 = { lamp: [-3.0, 5.2, -6.2], aim: [.1, .2, .9], lfov: 62, lfar: 22, soft: .009, key: 1.12, cone: [.46, .95], flood: 1, shade: SHADE, dark: div(lin('#4a1628'), PINK), floor: PINK, wall: PINK, wallZ: -4.6, rev: [0, 0, 3.4, 0], mir: .3, beam: 0, ao: [0, 0, 7], minPx: 1.1, box: 1 };
const CAM1 = { pos: [0, .84, 3.55], look: [0, .56, 0], fov: 39, roll: 0 };
const YAW = [.10, -.06, .05, -.04, .06, -.09];
/** the letters standing by themselves; a push from the pointer makes them sway and catch themselves */
function stand(i, S, o = {}) {
  const t = S.time, br = sin(t * 1.5 + i * 1.3), pu = (S.user.push || [])[i], dt = pu ? t - pu[0] : 99; let rz = .012 * sin(t * .8 + i * 2), rx = 0, b = .02 * sin(t * 1.1 + i), k = 1 + .006 * br, tw = 0;
  if (pu && dt > 0 && dt < 5) { const w = sin(dt * 5.2) * exp(-1.15 * dt), d = pu[1]; rz -= d * .34 * w; b += d * .5 * sin(dt * 5.2 - .7) * exp(-1.3 * dt); rx += .1 * sin(dt * 7) * exp(-1.6 * dt); }
  rx -= S.py * .03; const yaw = YAW[i] + S.px * .10;
  return ground(hero(i, { q: quat(rx, yaw, rz), b, k, t: tw, lift: 0, ...o }));
}
function hanging(i, t) {                                         // the puppet show before the cut
  const t0 = [0, .66, .8, .93, 1.05, 1.16][i], u = t - t0, C = CUT[i], side = i & 1 ? 1 : -1;
  const D0 = .27, u1 = u - D0, y0 = u < 0 ? 7 : u < D0 ? 6 * (1 - (u / D0) ** 2) : -(i ? .16 : .2) * sin(u1 * 11) * exp(-4 * u1); let y = C.y + y0;
  let rz = swing(u1, (i ? .2 : .34) * side, 7.4, 1.6), ry = swing(u1, (i ? 1.1 : .62) * side, 4.6, 1.5), rx = swing(u1, .4, 6, 2.2), b = -swing(u1, .9 * side, 7.4, 1.8), f = 0, k = 1 + (u > 0 && u < D0 ? .18 * u / D0 : 0) + swing(u1, .34, 13, 4) + (u1 > 0 ? .18 * exp(-u1 * 9) : 0), tw = swing(u1, 1.1 * side, 5.2, 1.7);
  const d = smooth(span(t, 1.28, 1.46)) * (1 - smooth(span(t, 1.9, 2.02))), be = (t - 1.28 - i * .012) / .16, alt = sin(be * PI / 2);
  y += d * (.34 * abs(cos(be * PI / 2)) - .06); rz = mix(rz, alt * .34, d); ry = mix(ry, alt * .5, d); b = mix(b, -alt * 1.15, d); tw = mix(tw, alt * .5 * side, d); k = mix(k, 1 + .09 * cos(be * PI), d);
  const bow = smooth(span(t, 1.98, 2.17)) * (1 - smooth(span(t, 2.27, 2.42)));                       // and a deep bow
  f += bow * 1.15; rx = mix(rx, .25, bow); y += bow * .05;
  const e = smooth(span(t, 2.16, 2.44)); rx = mix(rx, C.r[0], e); ry = mix(ry, C.r[1], e); rz = mix(rz, C.r[2], e); b *= 1 - e; tw *= 1 - e; f *= 1 - e; k = mix(k, 1, e); y = mix(y, C.y, e);
  const h = field(NAME[i], SY).h, a = hero(i, { q: quat(rx, ry, rz), b, f, t: tw, k }); const m = new THREE.Vector3(0, h / 2, 0).applyQuaternion(a.q); a.p = [HOME[i] - m.x + rz * -.35, y + h / 2 - m.y, -m.z]; return a;
}
const CUTT = 2.44, HOLD = .17, HEAVY = 1.22, hitAt = ht => CUTT + HOLD + ht / HEAVY, BOOM = hitAt(.5);      // cut, a held breath in the air, then a heavier fall
function falling(i, t) { const n = fall.frames.length, x = clamp((t - CUTT - HOLD) * fall.fps * HEAVY, 0, n - 1.001), k = x | 0, u = x - k, A = fall.frames[k][i], B = fall.frames[k + 1][i]; const q = new Q(A[3], A[4], A[5], A[6]).slerp(new Q(B[3], B[4], B[5], B[6]), u); return hero(i, { p: [mix(A[0], B[0], u), mix(A[1], B[1], u), mix(A[2], B[2], u)], q, k: 1 + (t < CUTT + .5 ? .13 * sin(clamp((t - CUTT) / .5) * PI) : 0) }); }
const RISE = [[3.98, 1.08], [4.72, .95], [4.95, .92], [5.05, .95], [5.2, .95], [5.32, 1.0]];
function rising(i, t, S) {
  const [t0, d] = RISE[i], A = falling(i, 99), B = stand(i, S), u = (t - t0) / d; const e = u <= 0 ? 0 : u >= 1 ? 1 : easeInOut(u, 2.6);
  const q = A.q.clone().slerp(B.q, e), wob = u > .55 ? sin((u - .55) * d * 9) * exp(-(u - .55) * d * 2.6) * smooth(span(u, .55, .7)) * (1 - smooth(span(t, 6.2, 6.9))) : 0;
  q.premultiply(quat(wob * .2 * (i & 1 ? 1 : -1), 0, wob * .26 * (i % 3 ? 1 : -1)));
  const push = sin(clamp(u, 0, 1) * PI), tw0 = i === 0 ? [3.6, 3.82].reduce((s, q0) => s + (t > q0 ? sin((t - q0) * 22) * exp(-(t - q0) * 9) : 0), 0) : 0;    // the first twitch in the silence
  const a = { ...B, q, b: mix(0, B.b, e) + push * .8 * (i & 1 ? 1 : -1) + tw0 * .9 + wob * .8, f: push * -.7 + tw0 * .5, k: mix(1, B.k, e) + .1 * sin(u * PI * 2) * (u > 0 && u < 1 ? 1 : 0), p: [mix(A.p[0], B.p[0], smoother(e)), 0, mix(A.p[2], B.p[2], smoother(e))] };
  {                                                               // on its own feet: every one catches its breath in its own time and manner
    const q0 = t - BREATH[i], q = q0 > 0 ? 1 - smooth(span(t, 6.62, 7)) : 0;
    if (q > 0) {
      a.k += .1 * sin(q0 * 8.5) * exp(-q0 * 2.4) * q;
      if (i === 0) a.q.multiply(quat(0, .62 * sin(span(q0, 0, .95) * PI) * q, 0));                               // a looks along the row
      if (i === 1) a.b += .5 * sin(q0 * 6) * exp(-q0 * 2) * q;
      if (i === 2) a.q.multiply(quat(0, .42 * sin(q0 * 15) * exp(-q0 * 3) * q, 0));                              // e shakes itself awake
      if (i === 3) a.f = (a.f || 0) + .34 * sin(span(q0, 0, .7) * PI) * q;                                       // n leans on its knees
      if (i === 4) a.k += .12 * sin(span(q0, .05, .7) * PI) * q;                                                // c stretches
      if (i === 5) a.hop = .11 * abs(sin(span(q0, .02, .5) * PI * 2)) * (1 - span(q0, .1, .6) * .6) * q;          // y stamps twice
    }
  }
  if (i === 0) { const h = smooth(span(t, 4.72, 4.95)) * (1 - smooth(span(t, 5.12, 5.4))); a.q.premultiply(quat(0, 0, -.42 * h)); a.b += .7 * h; a.p[0] += .1 * h; }
  if (u <= 0 && !tw0) { a.p[1] = A.p[1]; a.b = a.f = 0; return a; } ground(a); a.p[1] = mix(Math.max(a.p[1], 0) + (u <= 0 ? A.p[1] - restG(i) : 0), a.p[1], smooth(span(u, 0, .3))) + (a.hop || 0); return a;
}
const BREATH = [5.08, 5.66, 5.92, 5.74, 6.18, 6.24];
const _rg = {}; const restG = i => _rg[i] ?? (_rg[i] = (() => { const a = falling(i, 99); return ground({ ...a, p: [...a.p] }).p[1]; })());

function opening(S, t) {
  const L = { ...LOOK1 }, C = { ...CAM1, pos: [...CAM1.pos], look: [...CAM1.look] };
  for (let i = 0; i < 6; i++) {
    const a = t < CUTT ? hanging(i, t) : t < 3.58 ? falling(i, t) : rising(i, t, S); if (a.p[1] < 6.5) W.actor(a);
    [-1, 1].forEach((s, j) => {
      const A = anchor(i, s), n = i * 2 + j;
      if (t < CUTT) { const p = topOf(a, s * .7), sl = clamp((p[1] - (CUT[i].y + field(NAME[i], SY).h)) * .35, 0, .3); if (a.p[1] < 6) { taut(A, p, .0125, sl, n); knot(p, .03); } }
      else { const dt = t - CUTT - n * .008; stump(A, 6 - CUT[i].y - field(NAME[i], SY).h - .2, 6 - STUMP[n], dt, n + 1, S.time); tuft(a, s * .7, .26 + .1 * hash(n), n + 3, t < 7 ? smooth(span(dt, .1, .7)) : 1, S.time); }
    });
  }
  if (t < 7.2) {
    const cut = t - CUTT;
    for (const [ht, , x, z, v] of fall.hits) { const q = t - hitAt(ht); if (q > 0 && q < 1.5 && v > .5) for (let k = 0, m = v > 2.2 ? 9 : 5; k < m; k++) { const h1 = hash(x * 31 + k * 7.3), a = k / m * 6.28 + h1, r = expoOut(q / 1.3) * (.4 + .85 * h1); W.puff(x + cos(a) * r, .05 + .24 * r * h1 + q * .1, z + sin(a) * r * .8 + .1, .16 + .46 * easeOut(q / 1.3), .95 * (1 - smooth(q / .95)) * smooth(q / .04) * clamp(v / 3), h1 * 9 + k); } }
    const go = smoother(span(t, .42, 1.3)), dn = smoother(span(t, 2.62, 3.4)), up = smoother(span(t, 4.1, 6.4));
    const near = { pos: [HOME[0] + .3, .5, 1.42], look: [HOME[0] + .02, .74, 0], fov: 48 }, mid = { pos: [.1, .78, 4.9], look: [0, .98, 0], fov: 37 }, low = { pos: [-.7, 1.75, 4.0], look: [-.1, .1, .1], fov: 38 };
    const m3 = (a, b, u) => ({ pos: mx(a.pos, b.pos, u), look: mx(a.look, b.look, u), fov: mix(a.fov, b.fov, u) }); let c = m3(near, mid, go); c = m3(c, low, dn); c = m3(c, CAM1, up); Object.assign(C, c);
    let sh = 0; for (const [ht, , , , v] of fall.hits) { const q = t - hitAt(ht); if (q > 0 && q < .6) sh += v * .005 * sin(q * 58) * exp(-q * 9); } C.pos[1] += sh; C.look[1] += sh * 1.4; C.roll = sh * .25;
    const bm = t - BOOM; if (bm > 0 && bm < 1.4) { const w = -.11 * sin(bm * 17) * exp(-bm * 5.5); C.pos[1] += w; C.look[1] += w * .55; C.roll += .018 * sin(bm * 21) * exp(-bm * 6); C.fov += 2.2 * exp(-bm * 9); L.wave = [0, 0, 6 * easeOut(clamp(bm / 1.1), 1.6), .85 * (1 - smooth(span(bm, .08, .5)))]; }   // the floor answers
    // the light: full, then almost nothing, then it finds the one that moves
    const off = smooth(span(t, BOOM + .1, BOOM + .46)) * (1 - smooth(span(t, 4.55, 6.1))), lamp = smooth(span(t, 3.5, 3.86));
    const flip = smooth(span(t, CUTT - .01, CUTT + .11));      // with the cut the light jumps to the front of the house: every shadow turns over at once
    const aT = rising(0, clamp(t, 3.58, 6.9), S).p; L.flood = mix(1, .1, off); L.cone = [mix(.42, .085, off), mix(.86, .115, off)]; L.aim = [mix(.2, aT[0], off), mix(.2, .2, off), mix(.9, aT[2] - .15, off)]; L.lfov = mix(62, 40, off); const o2 = smooth(span(t, 3.36, 3.5)), o3 = 1 - smooth(span(t, 4.5, 5.6)); L.lamp = mx(LOOK1.lamp, mx([-1.9, 1.15, 7.6], [-3.4, 6.2, 2.6], o2), Math.min(flip, o3)); { const fr = flip * (1 - o2); L.aim = mx(L.aim, [.1, 1.1, -1.5], fr); L.lfov = mix(L.lfov, 62, fr); L.cone = mx(L.cone, [.6, .95], fr); L.soft = mix(LOOK1.soft, .004, fr); L.flood = mix(L.flood, .55, fr * (1 - off)); L.gloss = Math.max(off, fr * .8); } L.beam = .2 * lamp * Math.pow(off, 5); L.key = off > 0 && t < 3.86 ? mix(1 - off, 1, lamp) : 1;
  }
  C.pos[0] += S.px * .35; C.pos[1] += -S.py * .12;
  return [L, C];
}

/* ================================================================= the nine pictures
 * A shot is a list of actors (by name, so that the same letter can walk from one picture to the next), of strings that are
 * tied to them, of scenery, a light and a camera. shotN(S) is the picture at rest; TURN[n] tells how n becomes n + 1. */
class Shot { constructor(L, C) { this.L = L; this.C = C; this.A = new Map(); this.K = []; this.B = []; this.hair = new Map(); } add(id, a) { this.A.set(id, a); return a; } cord(f) { this.K.push(f); } box(f) { this.B.push(f); } }
const sw = ch => field(ch, SS).w, sh = ch => field(ch, SS).h, dims = {};
/** where the letters of a word stand, 1 em high, centred */
function word(txt, sy = SS, gap = .07) { const k = txt + sy + gap; if (dims[k]) return dims[k]; let x = 0; const r = [...txt].map(c => { const f = field(c, sy), q = x + f.w / 2; x += f.w + gap; return { c, x: q, w: f.w, h: f.h, base: f.base }; }); r.forEach(q => { q.x -= (x - gap) / 2; }); r.width = x - gap; return dims[k] = r; }
const HX = HOME, look = (o) => ({ ...LOOK1, ...o }), cam = (pos, lk, fov, roll = 0) => ({ pos, look: lk, fov, roll });
const waddle = (ph, k = 1) => ({ rz: .15 * k * sin(ph), ry: .16 * k * cos(ph), up: abs(sin(ph)) * k });
/** a word marching or standing: small, many, so the ground contact is a formula */
function step(a, w, ph, k, yaw = 0, rx = 0) { const o = waddle(ph, k), s = a.s ?? 1; a.q = quat(rx, yaw + o.ry, o.rz); a.p[1] += abs(sin(o.rz)) * w * s * .5 + .035 * o.up * s; a.b = -(o.rz) * .9; a.k = 1 + .05 * k * cos(ph * 2); return a; }

/* 1 */
function shot1(S) {
  const s = new Shot(LOOK1, CAM1);
  for (let i = 0; i < 6; i++) { s.add('h' + i, stand(i, S)); s.hair.set('h' + i, i); }
  s.cord((get, m) => { for (let n = 0; n < 12; n++) stump(up(anchor(n >> 1, n & 1 ? 1 : -1), (1 - m) * 6), 6 - CUT[n >> 1].y - field(NAME[n >> 1], SY).h - .2, 6 - STUMP[n], 99, n + 1, S.time); });
  return s;
}
const up = (p, d) => [p[0], p[1] + d, p[2]];

/* 2 : words on strings in the dark, one lamp */
const W2 = [['odyssey', -3.5, 3.22, -.1, .6], ['trillionaire', -.35, 3.3, -.5, .62], ['rebuke', 3.0, 3.28, .2, .6], ['knickerbocker', .15, 4.12, -.6, .64], ['maxxing', -.75, 2.42, .1, .58], ['prompt', 3.95, 4.05, -.1, .6], ['artemis', -3.7, 4.1, -.6, .64], ['cyclospora', 2.95, 2.42, -.4, .62]];
const X2 = 1.75, L2 = { lamp: [.2, 9.2, 5.6], lfov: 26, lfar: 20, soft: .012, key: 1.05, cone: [.128, .158], flood: .3, dark: div(lin('#350c17'), PINK), shade: div(lin('#b24a66'), PINK), wallZ: -6, mir: .22, beam: .17, gloss: .4, rev: [X2, .3, 2.5, 0], ao: [X2, .3, 7], box: 2.3 };
function shot2(S) {
  const am = S.user.aim || [0, 0], s = new Shot(look({ ...L2, aim: [X2 + am[0], .55 + am[1], .25 - am[1] * .1] }), cam([.15 + S.px * .4, 1.75 - S.py * .15, 9.1], [.15, 2.0, 0], 34));
  for (let i = 0; i < 6; i++) { const a = stand(i, S); a.p[0] = X2 + a.p[0] * .92; a.p[2] = .25; a.s = .92; a.p[1] *= .92; s.add('h' + i, a); s.hair.set('h' + i, i); }
  W2.forEach(([t, x, y, z, k], w) => word(t).forEach((g, i) => {
    const ph = S.time * (.9 + hash(w) * .4) + w * 2, rz = .05 * sin(ph + i * .35) + .02 * sin(S.time * 2.1 + i), id = `w${w}.${i}`; const a = s.add(id, { set: 'S', ch: g.c, s: k, p: [x + g.x * k * .98 + .06 * sin(ph), y - g.base * k + .05 * sin(ph * 1.3 + i * .5), z], q: quat(0, .12 * sin(ph * .7 + i * .2) + S.px * .15, rz), b: rz * .8 }); a.leash = [x + g.x * k * .98, 9, z];
  }));
  return s;
}

/* 3 : one letter, one long slope */
const SL = .262, HX0 = -6.4, HN = 150, hillY = (x, S) => { const b = Math.max(0, (x - HX0) * SL); return b; };
/** two news days stand behind the slope, in their true ratio; a click lets one of them happen again */
const NEWS = [{ w: 'vaccine', x: 3.12, a: 1.9, wd: .27 }, { w: 'they', x: 4.98, a: 1.9 * 313 / 1048, wd: .27 }], ZB = -1.35, ROSY = lin('#EFC0C9');
/** how high a thing at the back must be to touch the crest of the slope as page 3 sees it: the visible heights keep the true ratio */
const backY = x => { const k = (15.2 - .7) / (15.2 - ZB + .09), y = hillY(.1 + (x - .1) * k); return 1.95 + (y - 1.95) / k; };
const newsA = t => t < 0 || t > 3 ? 1 : t < .2 ? 1 - easeIn(t / .2, 2) : t < .42 ? easeOut((t - .2) / .22, 2.4) * 1.05 : 1 + .05 * cos((t - .42) * 15) * exp(-(t - .42) * 3.4);
const L3 = { lamp: [-9.5, 6.5, 7], aim: [0, 1, 0], lfov: 66, lfar: 34, soft: .008, key: 1, cone: [.6, 1.1], flood: 1, floor: CREAM, wall: CREAM, shade: div(lin('#efc3cb'), CREAM), dark: SHADE, wallZ: -7, mir: .06, beam: 0, rev: [0, 0, 0, 0], ao: [0, 0, 15], box: 1 };
const X3 = .92, S3 = 1.25;
function newsOf(S) { const q = S.user.spike; return NEWS.map((n, i) => q && q[1] === i ? newsA(S.time - q[0]) : 1); }
function shot3(S) {
  const s = new Shot(look(L3), cam([.1 + S.px * .25, 1.95 - S.py * .1, 15.2], [.1, 2.0, 0], 25)), G = newsOf(S), q = S.user.spike, tq = q ? S.time - q[0] : 9;
  const ph = S.time * 3.0, a = s.add('h0', { set: 'H', ch: 'a', s: S3, p: [X3, hillY(X3), 0], q: QI }); step(a, .46, ph, .8, .5, 0); a.q.premultiply(quat(0, 0, .1));
  NEWS.forEach((n, i) => { const g = G[i], fly = q && q[1] === i && tq > .3 && tq < 1.1 ? .16 * sin((tq - .3) / .8 * PI) : 0; word(n.w, SS, .11).forEach((c, j) => { const k = .34; s.add('n' + i + '.' + j, { set: 'S', ch: c.c, s: k, p: [n.x * 1.0 + c.x * k, backY(n.x) + n.a * g + .015 + fly + .012 * sin(S.time * 2 + j + i * 2), ZB], q: quat(0, .1 * sin(S.time * .9 + j * .5), .05 * sin(S.time * 1.6 + j) + fly * 1.5 * sin(tq * 20 + j)), b: .1 * sin(S.time * 1.3 + j) }); }); });
  s.hair.set('h0', 0); s.hill = { amt: 1, news: G }; s.ticks = S.time * .22; return s;
}

/* 4 : act -> agency / agent */
const L4 = { lamp: [-6.2, 7.2, 6.4], aim: [.8, .5, -.3], lfov: 60, lfar: 30, soft: .011, key: 1, cone: [.55, .8], flood: 1, floor: PINK, wall: ROSE, shade: SHADE, wallZ: -5, mir: .2, rev: [0, 0, 0, 0], ao: [.5, 0, 9], box: .62 };
const ACT = [[-2.16, 0, 1.2, 1.2, .3], [-1.54, 0, .5, 1.25, .26], [-1.0, 0, -.2, 1.3, .22]], P4 = [1.85, .66, .4], Q4y = 1.78;
function shot4(S) {
  const s = new Shot(look(L4), cam([.25 + S.px * .3, 1.32 - S.py * .1, 6.4], [.25, 1.42, 0], 36));
  ['a', 'c', 't'].forEach((c, i) => { const [x, y, z, k, yaw] = ACT[i]; const a = s.add(['h0', 'r1', 'r2'][i], ground({ set: 'H', ch: c, s: k, p: [x, y, z], q: quat(0, yaw + S.px * .05, .012 * sin(S.time + i)), k: 1 + .006 * sin(S.time * 1.4 + i), b: 0 })); s.hair.set(['h0', 'r1', 'r2'][i], i); });
  const pace = sin(S.time * .55) * .14;
  word('agency', SY, .13).forEach((g, i) => { const a = s.add('p' + i, { set: 'H', ch: g.c, s: P4[1], p: [P4[0] + g.x * P4[1] + pace, 0, P4[2]], q: QI }); step(a, g.w, S.time * 3.4 + i * .7, .75, cos(S.time * .55) * .22); });
  const bar = barOf(S);
  word('agent', SY, .12).forEach((g, i) => { const lag = (S.user.lag || 0), d = S.px - lag, tw = .5 * sin(S.time * 1.9 + i * .9), a = s.add('q' + i, { set: 'H', ch: g.c, s: P4[1], p: [P4[0] + g.x * P4[1] + (S.px * .8 + lag * .4) * .55, Q4y + .07 * sin(S.time * 2.3 + i * 1.1), .1], q: quat(.05, .3 * sin(S.time * 1.3 + i) + S.px * .5, -d * .9 + .07 * tw), b: -d * 1.3 - .12 * tw, f: 0 }); a.leash = [bar[0] + (i - 2) * .52, bar[1], bar[2]]; a.bar = 1; });
  s.box((m) => { const y = (1 - m) * 6; W.box([bar[0], bar[1] + y + .03, bar[2]], [2.5, .07, .1], CREAM, quat(0, S.px * .2, S.px * .06), 1); W.box([bar[0], bar[1] + y + .1, bar[2]], [.12, .07, .9], CREAM, quat(0, S.px * .2, 0), 1); });
  s.cord((get, m) => { if (m > .02) taut([bar[0], 7 + (1 - m) * 6, bar[2]], [bar[0], bar[1] + .12 + (1 - m) * 6, bar[2]], .014, 0); });
  return s;
}
const barOf = S => [P4[0] + S.px * .7, 3.18 - S.py * .12, .1];

/* 5 : the parade */
const YEARS = [[2003, 'democracy'], [2004, 'blog'], [2005, 'integrity'], [2006, 'truthiness'], [2007, 'w00t'], [2008, 'bailout'], [2009, 'admonish'], [2010, 'austerity'], [2011, 'pragmatic'], [2012, 'socialism', 'socialism · capitalism'], [2013, 'science'], [2014, 'culture'], [2015, '-ism'], [2016, 'surreal'], [2017, 'feminism'], [2018, 'justice'], [2019, 'they'], [2020, 'pandemic'], [2021, 'vaccine'], [2022, 'gaslighting'], [2023, 'authentic'], [2024, 'polarization'], [2025, 'slop'], [2026, 'agency']];
const REDW = lin('#c91a29'), L5 = { lamp: [-6.5, 8.5, 5.5], aim: [.4, 0, -2.5], lfov: 74, lfar: 34, soft: .007, key: 1, cone: [2.6, 3.0], flood: 1, floor: RED, wall: REDW, shade: [.42, .3, .34], dark: [.1, .08, .1], wallZ: -36, mir: .16, rev: [0, 0, 0, 0], ao: [0, -4, 16], box: .45 };
const path5 = s => s >= 0 ? [(2.05 + s * .07) * sin(s * PI / 2) + .1 + .75 * smooth(s), 0, .7 - s * 1.86 - .3 * smooth(s)] : [.1 - s * 7.5 * smooth(clamp(-s * 1.4)) , 0, .7 - s * .5];
function shot5(S) {
  const y = S.user.year ?? 23, s = new Shot(look(L5), cam([.0 + S.px * .4, 6.7 - S.py * .2, 6.5], [.0, .0, -2.2], 38));
  YEARS.forEach(([, t], w) => { const last = w === 23, d = last && S.from && !S.settled ? Math.max(y - w, -1.6) : y - w; /* the turns into and out of this slide need the last word, wherever the years stand */ if (d < -1.6) return; const [x, , z] = path5(d), k = last ? .86 : .74, near = 1 - smooth(abs(d) / .8);
    word(t, last ? SY : SS, .075).forEach((g, i) => { const a = s.add(last ? 'p' + i : `y${w}.${i}`, { set: last ? 'H' : 'S', ch: g.c, s: k, p: [x + g.x * k * 1.02, g.c === '-' ? .5 : -0, z], q: QI }); step(a, g.w, S.time * 4.2 + i * .55 - w * .9, .85 - near * .3, .1 * cos(d), -.5); a.p[1] += .07; }); });
  return s;
}

/* 6 : six small theatres */
const CW = 1.5, BOT = 1.42, TOP = 5.06, DEEP = 1.15;
const COLS = [
  { w: 'maxxing', c: PINK, f: PINK }, { w: 'mogging', c: RED, f: RED }, { w: 'human', c: CREAM, f: CREAM },
  { w: 'pervert', w2: 'glasses', c: lin('#241720'), f: lin('#1b1218'), ink: lin('#F7B4C6') }, { w: 'slopaganda', c: ROSE, f: ROSE }, { w: 'agency', c: PINK, f: PINK }];
const L6 = { lamp: [-3.6, 7.6, 10.5], aim: [0, 2.4, -.4], lfov: 44, lfar: 30, soft: .008, key: 1, cone: [.5, .9], flood: 1, floor: PINK, wall: PINK, shade: SHADE, wallZ: -5, mir: 0, rev: [0, 0, 0, 0], ao: [0, 0, 11], box: 1.1 };
const cx6 = c => (c - 2.5) * CW;
function shot6(S) {
  const foc = S.user.foc || [0, 0, 0, 0, 0, 0], s = new Shot(look(L6), cam([S.px * .5, 2.53 - S.py * .25, 8.28], [S.px * .12, 2.53, 0], 34)), T = S.time;
  COLS.forEach((o, c) => {
    const X = cx6(c), H = TOP - BOT, live = 1 + foc[c] * 1.6, put = (id, ch, x, y, h, w, more = {}) => { const set = c === 5 ? 'H' : 'S', f = field(ch, c === 5 ? SY : SS), k = h / f.h; const a = s.add(id, { set, ch, s: k * .84, wx: w / f.w / k / .84, p: [X + x, BOT + (y - BOT) * .84, more.z ?? -.42], q: quat(more.rx || 0, more.ry || 0, more.rz || 0), b: more.b || 0, k: more.k || 1, t: more.t || 0, c: o.ink }); a.col = c; return a; };
    if (c === 0) { const g = .5 + .5 * sin(T * 1.25 * live), n = 7; let y = BOT + .03; for (let i = 0; i < n; i++) { const e = .36 + (i / n) * .1 + g * .035 * i; const h = e * .93; put('c0.' + i, o.w[n - 1 - i], .02 * sin(T * 2 + i), y, h, (.62 + .02 * i) * (o.w[n - 1 - i] === 'i' ? .5 : 1), { ry: .05 * sin(T + i) }); y += h + .035; } }
    else if (c === 1) { const pr = .5 + .5 * sin(T * 1.7 * live), q = [.44, .43, .42, .41, .40, .39]; let y = BOT + .03; for (let i = 0; i < 6; i++) { const h = q[i] * (1 - .1 * pr); put('c1.' + i, o.w[6 - i], .015 * sin(T * 9 + i * 2) * pr, y, h, (.43 + .05 * pr) * (o.w[6 - i] === 'i' ? .45 : 1), {}); y += h + .02; } put('c1.6', 'm', 0, y, .92 - .04 * pr, 1.3, { z: -.3, rz: .02 * sin(T * 1.7) }); }
    else if (c === 2) { const h = .6; for (let i = 0; i < 5; i++) { const t = [.05, -.04, .085, -.07, .03][i]; put('c2.' + i, o.w[4 - i], [.03, -.05, .06, -.02, .01][i], BOT + .04 + i * (h + .085), h, .9, { rz: t + .03 * sin(T * .9 + i), k: 1 + .025 * sin(T * 1.6 + i * .5), b: .12 * sin(T * .8 + i) }); } }
    else if (c === 3) { const dx = clamp((S.px * 640 - X * 142) / 520, -1, 1), dy = clamp(-S.py, -1, 1); for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) put(`c3.${k}.${i}`, (k ? o.w2 : o.w)[6 - i], k ? .335 : -.335, BOT + .05 + i * .505, .43, .5, { ry: dx * .95 + .12 * sin(T * .6 + i * .4) * (1 - abs(dx)), rx: -dy * .25 }); }
    else if (c === 4) { for (let i = 0; i < 10; i++) { const L = i < 4, n = L ? 4 : 6, j = L ? 3 - i : 9 - i, h = (3.5 - n * .045) / n; put('c4.' + i, o.w[i], L ? -.33 : .33, BOT + .04 + j * (h + .045), h, .5, { rz: .045 * sin(i * 4.1 + T * .7), ry: .1 * sin(T + i) }); } for (let j = 0; j < 10; j++) { const v = .5 + hash(j) * .5, ph = (T * .16 * v * live + hash(j + 40)) % 1; put('c4x.' + j, o.w[j], (j & 1 ? 1 : -1) * (.665 + .02 * hash(j)), TOP - .2 - ph * (H + .3), .15, .13, { z: -.8 - .2 * hash(j + 3), rz: (hash(j + 5) - .5) * 5 + T * (hash(j + 9) - .5) }); } }
    else { for (let i = 0; i < 6; i++) { const hh = i === 4 || i === 0 ? .62 : .5; put('p' + (5 - i), o.w[5 - i], 0, BOT + .04 + [0, .67, 1.2, 1.7, 2.23, 3.0][i], [.64, .5, .47, .5, .74, .56][i], .66, { rz: .012 * sin(T + i), k: 1 + .01 * sin(T * 1.5 + i * .4) }); } }
  });
  s.box(m => {
    COLS.forEach((o, c) => { const X = cx6(c), y = (1 - easeOut(clamp(m * 1.5 - c * .1), 2.2)) * 7.5, f = 1 + foc[c] * .12, col = mul(o.c, f), H = TOP - BOT + .6;
      W.box([X, BOT + H / 2 + y, -DEEP], [CW, H, .05], mul(col, .93)); W.box([X, BOT - .05 + y, -DEEP / 2], [CW, .1, DEEP], col); W.box([X, BOT / 2 - .06 + y, -.02], [CW, BOT, .06], mul(o.f, 1));
      if (c < 5) W.box([X + CW / 2, 2.6 + y, -DEEP / 2 + .02], [.035, 5.6, DEEP + .06], INK); });
    W.box([-4.52, 2.6 + (1 - m) * 7.5, -.5], [.04, 5.6, 1.2], INK); W.box([4.52, 2.6 + (1 - m) * 7.5, -.5], [.04, 5.6, 1.2], INK);
    W.box([0, 4.74 + (1 - easeOut(clamp(m * 1.2), 2)) * 3, .16], [9.4, .72, .1], INK);                                      // the lintel carries the title
  });
  return s;
}

/* 7 : a hundred strings */
const L7 = { lamp: [-10.5, 6.2, 1.0], aim: [0, 0, .2], lfov: 64, lfar: 30, soft: .004, key: 1, cone: [.55, 1.0], flood: 1, floor: CREAM, wall: CREAM, shade: div(lin('#e9b3bf'), CREAM), dark: SHADE, wallZ: -9, mir: 0, rev: [0, 0, 0, 0], ao: [0, 0, 12.5] };
const I7 = Array.from({ length: 100 }, (_, n) => { const c = n / 5 | 0, r = n % 5; return { c, r, x: (c - 9.5) * .485 + (hash(n * 3.7) - .5) * .13, z: (r - 2) * .92 + (hash(n * 5.1) - .5) * .24 + .1, n }; });
const ME = 52;                                                    // the one who stays for the next picture
const hold7 = (n, w) => { const c = n / 5 | 0, r = n % 5; if (c < 11) return 1; if (c === 11) return smooth(clamp(w * 5 - r)); return 0; };
function shot7(S) {
  const w = S.user.wave ?? 1, s = new Shot(look(L7), cam([S.px * .5, 7.5, 7.0 + S.py * .2], [0, .05, .42], 36)), T = S.time;
  I7.forEach(({ x, z, n, c }) => { const h = hold7(n, w), hop = h > 0 && h < 1 ? sin(h * PI) * .5 : 0, sd = hash(n), a = s.add('i' + n, { set: n === ME ? 'H' : 'S', ch: 'i', s: (n === ME ? .8 : 1) * .6, p: [x, hop, z], q: quat((1 - h) * .05 + h * (.3 + .05 * sin(T * 2.3 + n * 1.3)), (sd - .5) * .7 + (1 - h) * (sd - .5) * 1.5, .035 * sin(T * (1.1 + sd) + n)), k: 1 + h * .12 + .02 * sin(T * 1.6 + n * 1.7), b: .1 * sin(T * .9 + n), f: -h * .22 }); a.h7 = h; });
  s.cord((get, m) => { I7.forEach(({ x, z, n }) => { const a = get('i' + n); if (!a) return; const h = hold7(n, w), t = topOf(a, 0), sd = hash(n + 3), X = x + (sd - .5) * .1, d = (1 - m) * 5;
    if (h > .5) taut([X + .25, 7.5 + a.p[1], z - .4], t, .0125, 0); else { const L = 4.1 + sd * .8 - h * .5, sway = .1 * sin(T * 1.1 + n), y = 7.5 + a.p[1]; W.cord(u => [X + .25 + sway * u * u + .16 * sin(u * 5 + n) * u - .25 * u + .22 * u * (sd - .5), y - (L + .0) * u + (u > .86 ? (u - .86) * 2.2 : 0), z - .4 + .3 * u + .2 * u * u * sin(n)], 14, .0125); } }); });
  return s;
}

/* 8 : one rope over two wheels */
const L8 = { lamp: [-4.6, 8.4, 7.6], aim: [0, 1, 0], lfov: 54, lfar: 30, soft: .007, key: 1.05, cone: [.4, .62], flood: .5, floor: lin('#a23d58'), wall: lin('#9a3853'), shade: div(lin('#a8506a'), PINK), dark: div(lin('#3a1020'), PINK), wallZ: -5, mir: .24, beam: 0, rev: [0, 0, 3.6, 0], ao: [0, 0, 9], box: .6 };
const LIFT = 1.15, XI = -2.95, XA = 2.45, BY = 3.12, RW = .27;
const val8 = S => clamp(S.user.v ?? .66);
function shot8(S) {
  const v = val8(S), e = smooth(v), yi = LIFT * (1 - e), ya = LIFT * e, T = S.time, s = new Shot(look({ ...L8, aim: [mix(XA, XI, .5), 1, 0] }), cam([S.px * .35, 1.55 - S.py * .1, 7.3], [0, 1.32, 0], 35));
  const air = smooth(yi / .35), sway = .13 * sin(T * 1.7) * air; const me = s.add('i' + ME, { set: 'H', ch: 'i', s: 1.02, p: [XI + sway * -.6, 0, .1], q: quat(0, .3 + .25 * sin(T * .8) * air, sway - .06 * (1 - air)), b: sway * 1.4 - .12 * (1 - air), k: 1 + .05 * air + .01 * sin(T * 2) }); ground(me, yi);
  word('agent', SY, .11).forEach((g, i) => { const A = smooth(ya / .35), sw = .12 * sin(T * 1.9 + i * .9) * A, a = s.add('q' + i, { set: 'H', ch: g.c, s: .64, p: [XA + g.x * .64 + .04 * sin(T * 1.2) * A, 0, .1], q: quat(0, .3 * sin(T * 1.1 + i) * A, sw + (1 - A) * .06 * sin(T * 3 + i)), b: -sw, k: 1 + .04 * A }); ground(a, ya + .05 * sin(T * 2.2 + i * 1.3) * A); });
  s.box(m => { const y = (1 - easeOut(m, 2)) * 5; W.box([0, BY + y + .02, -.46], [9.6, .11, .16], INK, QI, 1); ROPES.forEach(({ b, z: z0, r: r0 }, k) => { for (const [x, r, z] of k ? [[b - r0, r0, z0]] : [[LX, LR, .06], [b - r0, r0, z0]]) { const t = ya / r; W.disc([x, BY + y, z], r, .1, CREAM, quat(0, 0, -t), 2); W.disc([x, BY + y, z], r * .3, .14, RED, QI, 2); W.disc([x + cos(-t + .8) * r * .66, BY + y + sin(-t + .8) * r * .66, z + .02], r * .12, .12, INK, QI, 2); } }); });
  s.cord((get, m) => { const y = (1 - easeOut(m, 2)) * 5, me = get('i' + ME); if (!me || m < .02) return; ROPES.forEach(({ a, b, z, r, g }, k) => { const q = get('q' + g); if (!q) return; const p = topOf(me, (k - 1) * .5), t = topOf(q, 0), rl = LR + .018 + k * .037, cl = LX, xl = cl - rl, cr = b - r, cy = BY + y, P = [p, [mix(p[0], xl, .5), mix(p[1], cy, .5), mix(p[2], z, .5)]]; for (let i = 0; i <= 8; i++) { const A = PI - i / 8 * PI / 2; P.push([cl + cos(A) * rl, cy + sin(A) * rl, .12]); } for (let i = 0; i <= 8; i++) { const A = PI / 2 - i / 8 * PI / 2; P.push([cr + cos(A) * (r + .018), cy + sin(A) * (r + .018), z + .06]); } P.push([mix(b, t[0], .5), mix(cy, t[1], .5), mix(z, t[2], .5)], t); W.cord(P, 0, .017); knot(t, .035); }); knot(topOf(me, 0), .05); });
  return s;
}
const LR = .34, LX = -2.95 + LR + .055;      // one wheel over the person, three over the machine
const ROPES = [{ a: -.12, b: 1.62, z: -.12, r: .2, g: 0 }, { a: 0, b: 2.5, z: .06, r: RW, g: 2 }, { a: .12, b: 3.36, z: .24, r: .34, g: 4 }];

/* 9 : one letter, and the string is in your hand */
const L9 = { lamp: [-2.6, 8.2, 3.6], aim: [1.35, .3, -.5], lfov: 30, lfar: 20, soft: .014, key: 1, cone: [.17, .235], flood: 1, floor: PINK, wall: PINK, shade: div(lin('#E594AB'), PINK), dark: div(lin('#4a1628'), PINK), wallZ: -7, mir: .24, beam: .06, rev: [1.35, -.4, 1.5, 0], ao: [1.35, -.4, 6], box: .4 };
function shot9(S) {
  const T = S.time, L = S.user.let, t = L ? T - L : -1, free = t > 0, s = new Shot(look(L9), cam([S.px * .12, .98 - S.py * .05, 5.1], [0, .95, 0], 34));
  const pull = free ? 0 : 1, wob = free ? sin(t * 6) * exp(-t * 1.5) : 0, br = sin(T * 1.4);
  const a = s.add('q0', ground({ set: 'H', ch: 'a', s: 1.3, p: [1.35, 0, -.4], q: quat(-S.py * .1 + .04 * wob, -.2 + S.px * .55 * pull, .02 * br + S.px * -.12 * pull + .16 * wob), b: S.px * .3 * pull + .3 * wob, k: 1 + .008 * br })); s.hair.set('q0', 0);
  s.cord((get, m) => { const q = get('q0'); if (!q || m <= 0) return; const p = topOf(q, -.35); let e = [-.12 + S.px * .8, .12 - S.py * .35, 4.05]; const f = free ? clamp(t / .9) : 0; if (s.end) e = mx(e, s.end[0], s.end[1]);
    const w = u => .0125 * mix(1, .82, u);
    if (!free || f < 1) { const g = f * f; W.cord(u => { const k = 4 * u * (1 - u), sag = .2 + .35 * g; return [mix(p[0], e[0] - g * .6, u) + .03 * sin(u * 6 + T) * k, Math.max(.015, mix(p[1], e[1] - g * .8, u) - sag * k - g * u * 1.2), mix(p[2], e[2] + g * .5, u)]; }, 44, w); }
    else W.cord(u => [mix(p[0] + .06, .75, smooth(u)) + .16 * sin(u * 13) * u, u < .16 ? mix(p[1], .015, Math.pow(u / .16, 1.6)) : .015, mix(p[2] + .28, 2.6, u) + .1 * sin(u * 9)], 60, .0125); });
  return s;
}
const SHOTS = [0, shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9];

/* ================================================================= drawing a shot */
const sceneryUp = 9;
function compose(s, S, mA, mB, sA, sB) {
  for (const a of s.A.values()) W.actor(a);
  const get = id => s.A.get(id);
  for (const [id, a] of s.A) {
    if (a.leash) { const p = topOf(a, 0), lo = a.lo || 0, top = a.leash; if (lo < 9) { const A = [top[0], Math.max(top[1], p[1] + 6) + lo, top[2]], B = [p[0] + (lo ? .1 * sin(lo * 3) : 0), p[1] + lo, p[2]]; taut(A, B, a.thin || .0105, a.slack || 0, p[0] * 7); if (!lo) knot(p, .024 * (a.s ?? 1) + .006); } }
    const h = s.hair.get(id); if (h !== undefined) [-1, 1].forEach((d, j) => { const n = h * 2 + j; tuft(a, d * .7, .26 + .1 * hash(n), n + 3, 1, S.time); });
  }
  if (sA) { sA.B.forEach(f => mA > .001 && f(mA)); sA.K.forEach(f => mA > .001 && f(get, mA)); }
  if (sB) { sB.B.forEach(f => mB > .001 && f(mB)); sB.K.forEach(f => mB > .001 && f(get, mB)); }
  if (s.hill && s.hill.amt > .002) {
    const h = s.hill, f = x => hillY(x) * h.amt; W.hill(f, HX0, 8.4, -.7, .7, PINK);
    if (h.news && h.news.some(g => g > .001)) W.hill(x => backY(x) * h.amt - .03 - (1 - h.amt) * .3 + NEWS.reduce((v, n, i) => v + (n.a + .03) * h.news[i] * exp(-((x - n.x) ** 2) / (2 * n.wd * n.wd)), 0), 1.9, 6.4, ZB - .12, ZB - .06, ROSY, 1);
    for (let j = 0; j < 104; j++) { let x = HX0 + (((j * .144 - s.ticks) % 14.9) + 14.9) % 14.9; const big = ((j % 7) === 0), y = f(x); if (y > .02 && x < 8.3) { const L = Math.min(big ? .2 : .1, y * .8); W.box([x, y - L / 2 - .015, .7], [.014, L, .012], big ? RED : ROSE); } }
  }
}
const lerpLook = (a, b, u, col = u) => { const o = {}; for (const k in b) { const w = /floor|wall$|shade|dark/.test(k) ? col : u; o[k] = Array.isArray(b[k]) ? mx(a[k] || b[k], b[k], w) : typeof b[k] === 'number' ? mix(a[k] ?? b[k], b[k], w) : b[k]; } return o; };
const flyCam = (A, B, e, arc = [0, 0, 0]) => { const k = sin(e * PI); return { pos: mx(A.pos, B.pos, e).map((v, i) => v + arc[i] * k), look: mx(A.look, B.look, e), fov: mix(A.fov, B.fov, e), roll: (arc[3] || 0) * k }; };
const copy = a => ({ ...a, p: [...a.p], q: a.q.clone() });
/** pulled up into the flies */
function yank(a, u, u0, u1, seed = 0) { const q = span(u, u0, u1); if (q <= 0) return a; if (q >= 1) return null; const o = copy(a), e = easeIn(span(q, .22, 1), 2.1); o.p[1] += e * 9.5; o.b = (a.b || 0) + .5 * sin(e * 9 + seed) * (1 - e); o.k = (a.k ?? 1) * (1 + .16 * sin(span(q, .2, .6) * PI)); o.q.premultiply(quat(0, e * (hash(seed) - .5) * 4, .22 * sin(e * 6 + seed) * (1 - e))); if (!a.leash) { o.leash = [a.p[0] + .1, 9, a.p[2] - .1]; o.lo = (1 - easeOut(span(q, 0, .22), 2)) * 8; } else o.leash = [a.leash[0], a.leash[1] + e * 9, a.leash[2]]; return o; }
/** let down on a string; free = it lands, the string lets go */
function lower(b, u, u0, u1, free, seed = 0, H = 8) { const q = span(u, u0, u1); if (q <= 0) return null; if (q >= 1) return b; const o = copy(b), f = span(q, 0, .42), r = q - .42, d = r > 0 ? exp(-r * 6) * (1 - smooth(span(q, .8, 1))) : 0; o.p[1] += f < 1 ? H * (1 - f * f) : free ? abs(sin(r * 17)) * .16 * d : -.16 * sin(r * 19) * d; o.k = (b.k ?? 1) * (f < 1 ? 1 + .12 * f : 1 + (free ? -.24 : .16) * cos(r * 24) * d); o.q.premultiply(quat(0, (hash(seed) - .5) * 1.6 * (f < 1 ? 1 : d), sin(q * 20 + seed) * .16 * (f < 1 ? 1 : d))); o.b = (b.b || 0) + .5 * sin(r * 14 + seed) * d; if (free) { o.leash = [b.p[0], 9, b.p[2]]; o.lo = easeIn(span(q, .46, .95), 2) * 9.5; } else if (b.leash) o.leash = [b.leash[0], b.leash[1] + (f < 1 ? H * (1 - f * f) : 0), b.leash[2]]; return o; }
/** on foot from one place to another */
function walk(a, b, e, steps = 3, arc = 0) { if (e <= 0) return a; if (e >= 1) return b; const o = copy(b), k = sin(e * PI), g = waddle(e * steps * PI * 2, Math.min(1, k * 1.8)); o.s = mix(a.s ?? 1, b.s ?? 1, e); o.wx = mix(a.wx ?? 1, b.wx ?? 1, e); o.p = mx(a.p, b.p, e); o.p[1] += (g.up * .1 + arc * k) * o.s; o.q = a.q.clone().slerp(b.q, e).multiply(quat(0, g.ry, g.rz)); o.b = mix(a.b || 0, b.b || 0, e) - g.rz * 1.1; o.k = mix(a.k ?? 1, b.k ?? 1, e) * (1 + .06 * k * cos(e * steps * PI * 4)); o.t = mix(a.t || 0, b.t || 0, e); o.f = mix(a.f || 0, b.f || 0, e); if (a.c || b.c) o.c = mx(a.c || BLACK, b.c || BLACK, e); return o; }

/** the colour of the next picture runs out from under somebody's feet */
function spill(o, A, B, x, z, k, R = 46) { if (k <= 0) { o.L.floor = A.L.floor; o.L.wall = A.L.wall; } else if (k >= 1) { o.L.floor = B.L.floor; o.L.wall = B.L.wall; } else { o.L.floor = A.L.floor; o.L.wall = A.L.wall; o.L.floor2 = B.L.floor; o.L.wall2 = B.L.wall; o.L.iris = [x, z, 0, easeIn(k, 1.8) * R]; } }

const ORD2 = [2, 1, 3, 5, 0, 6, 7, 1];      // the lowest words come first
const TURN = {
  /* the house goes dark, the words come down, the lamp looks for one */
  1: { d: 2.7, turn(S, u, A, B, o) {
    const dark = smooth(span(u, 0, .26)), find = smooth(span(u, .23, .33)); o.C = flyCam(A.C, B.C, smoother(span(u, 0, .58)), [0, .5, .6]); o.L = lerpLook(A.L, B.L, smooth(span(u, .1, .34)), dark); o.L.flood = mix(1, B.L.flood, dark); o.L.key = mix(1, 0, smooth(span(u, .04, .19))) + find * B.L.key; o.L.beam = B.L.beam * find;
    const w = [[-3.1, 3.1, -.6], [3.4, 2.7, -.4], B.L.aim], a1 = easeInOut(span(u, .38, .6), 2.4), a2 = easeInOut(span(u, .66, .88), 2.6); if (u > .19) o.L.aim = mx(mx(w[0], w[1], a1), w[2], a2);
    for (let i = 0; i < 6; i++) o.add('h' + i, walk(A.A.get('h' + i), B.A.get('h' + i), smoother(span(u, .06 + i * .02, .6 + i * .02)), 2, .2));
    let n = 0; for (const [id, b] of B.A) if (id[0] === 'w') { const w = +id.split('.')[0].slice(1), r = lower(b, u, .0 + ORD2[w] * .022 + hash(n) * .035, .58 + ORD2[w] * .035 + hash(n) * .05, false, n, 5.5); n++; if (r) o.add(id, r); }
    o.mA = 1 - smooth(span(u, 0, .3)); o.mB = 1; } },
  /* they are pulled up; one walks out of the circle, and the floor rises under it */
  2: { d: 2.8, turn(S, u, A, B, o) {
    const e = smoother(span(u, .12, .9)), day = smooth(span(u, .3, .72)); o.C = flyCam(A.C, B.C, e, [0, .3, 0]); o.L = lerpLook(A.L, B.L, smooth(span(u, .2, .78)), day); o.L.beam = A.L.beam * (1 - smooth(span(u, .1, .5)));
    let n = 0; for (const [id, a] of A.A) if (id[0] === 'w') { const r = yank(a, u, .0 + hash(+id.split('.')[0].slice(1)) * .14 + hash(n) * .05, .42 + hash(n) * .1, n); n++; if (r) o.add(id, r); }
    for (let i = 1; i < 6; i++) { const a = copy(A.A.get('h' + i)), q = easeIn(span(u, .06 + (5 - i) * .012, .96), 1.7); if (q < 1) { a.p[0] += q * (12 + i); step(a, .5, q * 34 + i, smooth(span(u, .06, .16)), .7 * smooth(span(u, .06, .2))); o.add('h' + i, a); } }
    o.hill = { amt: smoother(span(u, .34, .9)), news: B.hill.news.map((g, i) => g * easeOut(span(u, .66 + i * .1, .84 + i * .1), 2.2)) }; for (const [id, b] of B.A) if (id[0] === 'n') { const i = +id[1], g = o.hill.news[i]; if (g <= 0) continue; const f = copy(b); if (u < 1) f.p[1] -= (1 - g) * (NEWS[i].a + .75) + backY(NEWS[i].x) * (1 - o.hill.amt); o.add(id, f); } o.ticks = B.ticks; const h = walk(A.A.get('h0'), B.A.get('h0'), smoother(span(u, .1, .92)), 4), k = smoother(span(u, .1, .92)); h.p[1] = mix(A.A.get('h0').p[1], B.A.get('h0').p[1] - hillY(X3), k) + hillY(h.p[0]) * o.hill.amt * smooth(span(k, .0, .5)) + (k > 0 && k < 1 ? .03 * abs(sin(k * 25)) * h.s : 0); if (k >= 1) h.p[1] = B.A.get('h0').p[1]; o.add('h0', h); } },
  /* the slope lies down, the walker comes close; c and t arrive, and two words come out from behind */
  3: { d: 2.8, turn(S, u, A, B, o) {
    const e = smoother(span(u, .05, .78)); o.C = flyCam(A.C, B.C, e, [-.4, .2, -.6]); o.L = lerpLook(A.L, B.L, smooth(span(u, .15, .7)), smooth(span(u, .2, .7)));
    o.hill = { amt: 1 - smoother(span(u, .04, .56)), news: A.hill.news.map((g, i) => g * (1 - easeIn(span(u, .02 + i * .03, .2 + i * .03), 2))) }; for (const [id, b] of A.A) if (id[0] === 'n') { const i = +id[1], g = o.hill.news[i] / (A.hill.news[i] || 1); if (g <= 0) continue; const f = copy(b); if (u > 0) f.p[1] -= (1 - g) * (NEWS[i].a + .75) + backY(NEWS[i].x) * (1 - o.hill.amt); o.add(id, f); } o.ticks = A.ticks;
    const a = A.A.get('h0'), b = B.A.get('h0'), k = smoother(span(u, .04, .74)), h = walk(a, b, k, 4); if (k > 0 && k < 1) h.p[1] = mix(a.p[1] - hillY(X3), b.p[1], k) + hillY(h.p[0]) * o.hill.amt + .05 * abs(sin(k * 25)) * h.s; o.add('h0', h);
    ['r1', 'r2'].forEach((id, i) => { const r = lower(B.A.get(id), u, .32 + i * .09, .76 + i * .09, true, i + 5, 7); if (r) o.add(id, r); });
    const R = [-1.3, 0, -.5]; for (const [id, b2] of B.A) if (id[0] === 'p' || id[0] === 'q') { const i = +id[1], top = id[0] === 'q', q = easeInOut(span(u, .56 + (top ? 4 - i : 5 - i) * .028, .86 + (top ? 4 - i : 5 - i) * .028), 2.2); if (q <= 0) continue; const f = copy(b2); f.p = [R[0], top ? .1 : 0, R[2]]; f.s = .2; const w = walk(f, b2, q, 3, top ? .3 : .1); if (top && q < 1) w.leash = b2.leash; o.add(id, w); }
    o.mB = smoother(span(u, .4, .86)); o.mA = 0; } },
  /* the root is pulled away; red runs out from under the free word, and the years come marching */
  4: { d: 2.8, turn(S, u, A, B, o) {
    o.C = flyCam(A.C, B.C, smoother(span(u, .12, .88)), [0, .5, .6]); o.L = lerpLook(A.L, B.L, smooth(span(u, .2, .8)), 0); const far = smooth(span(u, .1, .5)); o.L.wallZ = mix(A.L.wallZ, B.L.wallZ, far); const c = smooth(span(u, .3, .6)); spill(o, A, B, P4[0], P4[2], span(u, .14, .72)); o.L.cone = mx(A.L.cone, B.L.cone, smooth(span(u, .02, .25))); o.L.shade = mx(A.L.shade, B.L.shade, c); o.L.dark = mx(A.L.dark, B.L.dark, c);
    ['h0', 'r1', 'r2'].forEach((id, i) => { const r = yank(A.A.get(id), u, .02 + i * .05, .44 + i * .05, i); if (r) o.add(id, r); });
    for (const [id, a] of A.A) if (id[0] === 'q') { const r = yank(a, u, .06 + id[1] * .02, .4 + id[1] * .02, +id[1] + 3); if (r) o.add(id, r); }
    for (let i = 0; i < 6; i++) o.add('p' + i, walk(A.A.get('p' + i), B.A.get('p' + i), smoother(span(u, .2 + i * .015, .85 + i * .015)), 4));
    for (const [id, b] of B.A) if (id[0] === 'y') { const w = +id.slice(1).split('.')[0], q = easeOut(span(u, .3 + (22 - w) * .006, 1), 2.6); if (q <= 0) continue; const f = copy(b); f.p[2] -= (1 - q) * 19; f.p[0] += (1 - q) * 4.5 * sin(w * 1.3); o.add(id, f); }
    o.mA = 1 - smooth(span(u, .04, .4)); o.mB = 0; } },
  /* the marchers leave to both sides; six small theatres come down, and the towers build themselves */
  5: { d: 2.9, turn(S, u, A, B, o) {
    const e = smoother(span(u, .12, .74)); o.C = flyCam(A.C, B.C, e, [0, .3, 0]); o.L = lerpLook(A.L, B.L, smooth(span(u, .15, .75)), smooth(span(u, .34, .66)));
    for (const [id, a] of A.A) if (id[0] === 'y') { const w = +id.slice(1).split('.')[0], q = easeIn(span(u, .0 + (w % 5) * .015, .5 + (w % 5) * .015), 1.8); if (q >= 1) continue; const f = copy(a); f.p[0] += (w & 1 ? 1 : -1) * q * 17; f.q.premultiply(quat(0, (w & 1 ? 1 : -1) * .9 * smooth(q * 6), 0)); o.add(id, f); }
    for (let i = 0; i < 6; i++) { const a = A.A.get('p' + i), b = B.A.get('p' + i); o.add('p' + i, walk(a, b, easeInOut(span(u, .22 + (5 - i) * .04, .68 + (5 - i) * .05), 2.4), 2, 1.1)); }
    for (const [id, b] of B.A) if (id[0] === 'c') { const x = id[1] === '4' && id[2] === 'x', i = +(id.split('.').pop()), c = b.col, q = span(u, x ? .7 : .42 + i * .035 + c * .02, x ? 1 : .66 + i * .035 + c * .02); if (q <= 0) continue; const f = copy(b); const fall = span(q, 0, .62), r = q - .62; f.p[1] += fall < 1 ? 6 * (1 - fall * fall) : abs(sin(r * 14)) * .1 * (1 - q); if (fall >= 1) f.k = (b.k || 1) * (1 - .3 * cos(r * 16) * (1 - span(q, .62, 1)) * (r < .3 ? 1 : .6)); if (q >= 1) o.add(id, b); else o.add(id, f); }
    o.mA = 0; o.mB = span(u, .24, .84); } },
  /* the theatres fly out, the camera goes up into the flies, a hundred people come down on a hundred strings */
  6: { d: 3, turn(S, u, A, B, o) {
    const e = smoother(span(u, .16, .82)); o.C = flyCam(A.C, B.C, e, [0, 1.6, 1.2]); o.L = lerpLook(A.L, B.L, smooth(span(u, .15, .7)), smooth(span(u, .22, .6)));
    let n = 0; for (const [id, a] of A.A) { n++; const c = a.col, f = copy(a), q = easeIn(span(u, c * .02 + hash(n) * .02, .44 + c * .02), 2); if (q >= 1) continue; f.p[1] += q * 9; f.q.premultiply(quat(0, 0, (hash(n) - .5) * q * 1.6)); o.add(id, f); }
    for (const [id, b] of B.A) { const n = +id.slice(1), { c } = I7[n], t0 = .23 + c * .015 + hash(n) * .1, q = span(u, t0, t0 + .38); if (q <= 0) continue; const f = copy(b), g = span(q, 0, .7), r = q - .7; f.p[1] += g < 1 ? 9 * (1 - g) * (1 - g * .4) : abs(sin(r * 14)) * .16 * (1 - q); f.k = b.k * (g < 1 ? 1.1 : mix(.8, 1, span(r, 0, .3))); f.q.premultiply(quat(0, (1 - q) * 2 * (hash(n) - .5), 0)); o.add(id, f); }
    o.mA = 1 - easeIn(span(u, 0, .5), 1.6); o.mB = 1; } },
  /* all but one are taken up; the camera comes down to the one that kept the string */
  7: { d: 2.8, turn(S, u, A, B, o) {
    const e = smoother(span(u, .1, .82)); o.C = flyCam(A.C, B.C, e, [-.6, -.2, 1.2]); o.L = lerpLook(A.L, B.L, smooth(span(u, .15, .8)), smooth(span(u, .2, .72)));
    const me = 'i' + ME; for (const [id, a] of A.A) { if (id === me) continue; const n = +id.slice(1), q = easeIn(span(u, hash(n) * .2, .3 + hash(n) * .2), 2); if (q >= 1) continue; const f = copy(a); f.p[1] += q * 10; f.b = a.b + sin(q * 9 + n) * .5; f.q.premultiply(quat(0, 0, sin(q * 7 + n) * .2)); o.add(id, f); }
    o.add(me, walk(A.A.get(me), B.A.get(me), smoother(span(u, .1, .78)), 3)); { const p = o.A.get(me).p; const k = span(u, .16, .62); spill(o, A, B, 0, 0, k); if (k > 0 && k < 1) o.L.iris = [-62, 0, 0, mix(48, 88, easeInOut(k, 1.6))]; }
    for (const [id, b] of B.A) if (id[0] === 'q') { const r = lower(b, u, .36 + id[1] * .035, .84 + id[1] * .035, false, +id[1], 5); if (r) o.add(id, r); }
    o.mA = 1 - smooth(span(u, 0, .45)); o.mB = span(u, .3, .84); } },
  /* the wheels go up; you walk into the house with the string in your hand */
  8: { d: 2.8, turn(S, u, A, B, o) {
    const e = smoother(span(u, .1, .86)); o.C = flyCam(A.C, B.C, e, [0, .1, .2]); o.L = lerpLook(A.L, B.L, smooth(span(u, .15, .85)), smooth(span(u, .15, .75)));
    for (let i = 1; i < 5; i++) { const r = yank(A.A.get('q' + i), u, .02 + i * .04, .46 + i * .04, i); if (r) o.add('q' + i, r); }
    o.add('q0', walk(A.A.get('q0'), B.A.get('q0'), smoother(span(u, .14, .82)), 3));
    const me = A.A.get('i' + ME), k = easeInOut(span(u, .08, .74), 1.8), f = copy(me); f.p[0] = mix(me.p[0], -1.95, smooth(k)); f.p[2] = mix(me.p[2], 6.4, k); f.p[1] = mix(me.p[1], 0, smooth(span(u, 0, .22))); step(f, .3, k * 22, smooth(span(u, .06, .2)) * (1 - 0), -.3 * smooth(k)); if (k < 1) o.add('i' + ME, f);
    B.end = [topOf(f, 0), 1 - smooth(span(u, .52, .92))]; o.mA = 1 - smooth(span(u, .0, .42)); o.mB = smooth(span(u, .1, .16)); o.L.beam = B.L.beam * smooth(span(u, .6, 1)); } }
};
const D = {}; for (let n = 1; n < 9; n++) { D[n + '>' + (n + 1)] = D[(n + 1) + '>' + n] = TURN[n].d; }

function picture(S) {
  if (S.intro && S.t < 7) return opening(S, S.t);
  if (S.from && !S.settled && Math.abs(S.from - S.scene) === 1) {
    const n = Math.min(S.from, S.scene), d = TURN[n].d, t = S.dir > 0 ? S.t : d - S.t, u = clamp(t / d), A = SHOTS[n](S), wv = S.user.wave ?? 1, B = n === 6 && u < 1 ? shot7({ ...S, user: { ...S.user, wave: wv * smooth(span(u, .84, 1)) } }) : SHOTS[n + 1](S), o = new Shot(A.L, A.C); o.mA = 1; o.mB = 1;
    if (u <= 0) { compose(A, S, 1, 0, A); return [A.L, A.C]; }
    if (u >= 1) { compose(B, S, 1, 0, B); return [B.L, B.C]; }
    TURN[n].turn(S, u, A, B, o); for (const s of [A, B]) for (const [k, v] of s.hair) if (o.A.has(k)) o.hair.set(k, v);
    compose(o, S, o.mA, o.mB, A, B); return [o.L, o.C];
  }
  if (S.from && !S.settled) {                                      // a jump over several pictures: through a dark stage
    const u = clamp(S.t / S.dur), first = u < .5, s = SHOTS[first ? S.from : S.scene](S), k = first ? smooth(u * 2) : smooth(2 - u * 2), L = { ...s.L, flood: s.L.flood * (1 - k * .96), key: s.L.key * (1 - k), beam: s.L.beam * (1 - k) }, C = { ...s.C, pos: up(s.C.pos, k * .5) }; compose(s, S, 1, 0, s); return [L, C];
  }
  const s = SHOTS[S.scene](S); compose(s, S, 1, 0, s); return [s.L, s.C];
}

/* ================================================================= the words on the page: let down on strings, and cut loose */
let texts = [];
function prepare() {
  document.querySelectorAll('#stage section').forEach(sec => { const n = +sec.dataset.scene, list = []; sec.querySelectorAll('[data-t]').forEach((el, k) => { const by = el.dataset.t, sp = by === 'c' ? split(el, 'char') : [el]; sp.forEach((e, j) => list.push({ e, j, k, by, o: +(el.dataset.at || 0), s: hash(k * 13 + j * 3.7) })); }); texts[n] = list; });
}
function words(S) {
  texts.forEach((list, n) => { if (!list) return; const here = n === S.scene, gone = n === S.from && !S.settled; if (!here && !gone) return;
    const d = S.dur, st = here && S.settled; if (list.done === st && st) return; list.done = st;
    for (const { e, j, k, by, o, s } of list) {
      let y = 0, r = 0, a = 1; const H0 = by === 'c' ? 70 : 22;
      if (here && !S.settled) { const t0 = (S.intro ? 5.75 : d - 1.25) + o * .12 + k * .05 + (by === 'c' ? j * .022 : 0), t = S.t - t0, w = clamp(t / .95); if (w <= 0) { a = 0; y = -H0; } else if (w < 1) { const f = clamp(w / .32); y = f < 1 ? -H0 * (1 - f * f) : H0 * .1 * sin((w - .32) * 15) * (1 - w) * (1 - w); r = (s - .5) * (by === 'c' ? 34 : 6) * cos(w * 15) * (1 - w) ** 2; a = clamp(w / .16); } }
      else if (gone) { const t = S.t - (by === 'c' ? s * .16 : s * .1); if (t > 0) { y = 900 * t * t * .75; r = (s - .5) * (by === 'c' ? 150 : 60) * t; a = 1 - span(t, .3, .55); } }
      e.style.opacity = a; e.style.transform = y || r ? `translateY(${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)` : 'none';
    } });
}

/* ================================================================= things to touch */
const U0 = { push: [], spike: 0, spikeN: 0, year: 23, wave: 1, v: .66, let: 0, hover: -1, foc: [0, 0, 0, 0, 0, 0], lag: 0, aim: [0, 0] };
function tick(S) {
  if (S.still || !S.active) return; const u = S.user, k = 1 - exp(-S.dt * 7); u.foc = u.foc.map((f, i) => { const g = f + ((S.scene === 6 && u.hover === i ? 1 : 0) - f) * k; return abs(g) < .002 ? 0 : g; }); u.lag += (S.px - u.lag) * (1 - exp(-S.dt * 2.4));
  const hold = S.scene === 2 && S.down && S.settled, tx = hold ? clamp((S.x - 640) / 128 - X2, -5.6, 2.8) : 0, ty = hold ? clamp((400 - S.y) / 128 + 1.2, 0, 4) : 0; u.aim = [u.aim[0] + (tx - u.aim[0]) * k, u.aim[1] + (ty - u.aim[1]) * k].map(v => abs(v) < .003 ? 0 : v);
  if (u.drag5) { const v = u.year + (Math.round(u.yearT) - u.year) * (1 - exp(-S.dt * 6)); u.year = abs(v - Math.round(u.yearT)) < .002 ? Math.round(u.yearT) : v; if (u.year === Math.round(u.yearT)) u.drag5 = 0; }
  if (u.waveT !== undefined && u.wave !== u.waveT) { const d = u.waveT - u.wave; u.wave = abs(d) < S.dt * .9 ? u.waveT : u.wave + Math.sign(d) * S.dt * .9; }
}
const v3 = new THREE.Vector3();
function events(S) {
  const st = $('#stage'), at = e => { const r = st.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720]; };
  let lx = 0, dragging = null;
  const pushAt = (x, y, dir) => { let best = -1, bd = 90; for (let i = 0; i < 6; i++) { v3.set(HOME[i], .6, 0).project(W.cam); const d = abs((v3.x * .5 + .5) * 1280 - x); if (d < bd) { bd = d; best = i; } } if (best < 0 || y < 150 || y > 560) return; const p = [...(S.user.push || [])], now = S.time; if (p[best] && now - p[best][0] < .5) return; p[best] = [now, dir * .9]; const nb = best + dir; if (nb >= 0 && nb < 6 && !(p[nb] && now - p[nb][0] < .9)) p[nb] = [now + .14, dir * .34]; S.user.push = p; S.touch(); };
  window.addEventListener('pointermove', e => { const [x, y] = at(e); if (S.scene === 1 && S.settled && abs(x - lx) > 5) pushAt(x, y, x > lx ? 1 : -1); if (S.scene === 6) S.user.hover = clamp(Math.floor(x / 213.4), 0, 5); lx = x; if (dragging) dragging(x, y); });
  window.addEventListener('pointerup', () => { dragging = null; }); window.addEventListener('pointercancel', () => { dragging = null; });
  $('#gl').addEventListener('pointerdown', e => { e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch { } const [x, y] = at(e); if (!S.settled) return; if (S.scene === 1) pushAt(x, y, x > lx ? 1 : -1); if (S.scene === 3) { const q = S.user.spike; if (q && S.time - q[0] < 1.2) return; S.user.spike = [S.time, S.user.spikeN % 2]; S.user.spikeN++; S.touch(); } if (S.scene === 9) { S.user.let = S.user.let ? 0 : S.time; S.touch(); } if (S.scene === 5) { const x0 = x, y0 = S.user.year; dragging = x1 => { S.user.yearT = clamp(y0 - (x1 - x0) / 60, 0, 23); S.user.drag5 = 1; S.touch(); }; } });
  const grab = (e, el) => { e.stopPropagation(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { } };
  st.addEventListener('dragstart', e => e.preventDefault()); st.addEventListener('selectstart', e => e.preventDefault());
  const band = $('#band'), set5 = x => { S.user.yearT = clamp((x - 64) / 1152 * 24 - .5, 0, 23); S.user.drag5 = 1; S.touch(); }; band.addEventListener('pointerdown', e => { grab(e, band); set5(at(e)[0]); dragging = set5; });
  const tr = $('#track'), set8 = x => { S.user.v = clamp((x - 300) / 680); S.touch(); }; tr.addEventListener('pointerdown', e => { grab(e, tr); set8(at(e)[0]); dragging = set8; });
  document.querySelectorAll('#s7 button').forEach(b => { b.addEventListener('pointerdown', e => { e.stopPropagation(); S.user.waveT = +b.dataset.w; S.touch(); }); });
}
let last = {};
function readout(S) {                                              // numbers in the page follow the picture
  const n = S.scene, u = S.user, put = (k, sel, v) => { if (last[k] !== v) { last[k] = v; $(sel).textContent = v; } };
  if (n === 2 || S.from === 2) { const k = 1 - clamp((-(u.aim[0]) - .4) / 1.1); if (last.lk !== k) { last.lk = k; $('#s2').style.setProperty('--k', k.toFixed(3)); } }   // the notes step back while the light searches over them
  if (n === 5 || S.from === 5) { const y = YEARS[Math.round(u.year)]; put('y', '#yr', String(y[0])); put('w', '#yw', y[2] || y[1]); const x = (u.year + .5) / 24 * 1152; if (last.bx !== x) { last.bx = x; $('#knob5').style.transform = `translateX(${x.toFixed(1)}px)`; } }
  if (n === 7 || S.from === 7) { let w = u.wave ?? 1; if (n === 7 && S.from === 6 && !S.settled) w *= smooth(span(S.t / S.dur, .84, 1)); put('p', '#pct', String(55 + Math.round(w * 5))); document.querySelectorAll('#s7 button').forEach(b => b.setAttribute('aria-pressed', (+b.dataset.w === Math.round(w)))); }
  if (n === 8 || S.from === 8) { const v = val8(S), x = v * 680; if (last.v !== x) { last.v = x; $('#knob8').style.transform = `translateX(${x.toFixed(1)}px)`; const z = v < .51 ? 0 : v < .82 ? 1 : 2; put('z', '#state', ['실이 나를 든다. 정하는 쪽은 저쪽이다.', '서로 당긴다. 아직은 내가 놓지 않았다.', '일은 저쪽이 한다. 실은 내가 쥐고 있다.'][z]); document.querySelectorAll('#track i').forEach((e, i) => e.classList.toggle('on', i === z)); } }
}

/** the page of slide n on a Mac shows picture n and the turn from n - 1: the big and the small letters that play in them */
const CAST = [, ['agency', ''], ['agency', 'abcdegiklmnoprstuxy'], ['agency', 'abcdeghiklmnoprstuvxy'], ['agencyt', 'acehintvy'], ['agencyt', '-0abcdefghijlmnoprstuvwyz'], ['agency', '-0abcdefghijlmnoprstuvwxyz'], ['agencyi', 'adeghilmnoprstuvx'], ['agenti', 'i'], ['agenti', '']];
createStage({
  slug: 'agency-word', total: 9, intro: 7, enter: { default: 1.8, ...D }, user: U0,
  init(S) {
    const [h, s] = CAST[S.page] || [];
    W = new World($('#gl'), { H: { chars: 'agencyti', now: h, sy: SY, cell: .0155, cap: 8 }, S: { chars: 'abcdefghijklmnopqrstuvwxyz0-', now: s, sy: SS, cell: .043, cap: 110 } });
    show = sceneBlocks($('#stage')); prepare(); events(S);
  },
  resize(S) { W && W.resize(S.res); },
  draw(S) { show(S); tick(S); W.begin(); const [L, C] = picture(S); W.render(L, C, S.time); words(S); readout(S); }
});
