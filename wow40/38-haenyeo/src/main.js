import * as THREE from 'three';
import { createStage, sceneBlocks, span, smoother, smooth, mix, clamp, easeIn, easeOut, easeInOut, seeded, hash } from './stage.js';
import { U, makeEngine, setCamera, lineData, LN, col } from './engine.js';
import { Diver, kick, mixPose } from './diver.js';
import { makeBreath } from './breath.js';
import { makeTewak, makeAir, makeSpray, makeCord, makeLift } from './props.js';
import crowd from './crowd.bin';
import { makeGarden, makeDeep, makeTrail, makeFloats, SHORE, shoreH } from './reef.js';
import { makeUI } from './ui.js';
const $ = s => document.querySelector(s), V3 = (x, y, z) => new THREE.Vector3(x, y, z), eul = new THREE.Euler(), Q = (x, y, z, o = 'YXZ') => new THREE.Quaternion().setFromEuler(eul.set(x, y, z, o));
const ASP = 16 / 9, RAD = Math.PI / 180, sin = Math.sin, cos = Math.cos, TOTAL = 9;
let E, D1, D2, B, show, ui, T1, GIFT, AIR, SPR, GAR, DEEP, TRA, TRB, FAR, SEA8, SIX, CORD, LIFT, fg, fogC, fogG, fogT;

/* ---------- skies (top, middle, horizon, sun) ---------- */
const c3 = h => { const v = col(h); return [v.x, v.y, v.z]; };
const DAWN = [c3('#06404d'), c3('#2b9496'), c3('#ffb27a'), [1, .70, .40]], NOON = [c3('#187479'), c3('#58bdb0'), c3('#fff3d6'), [1, .93, .78]], PALE = [c3('#6fb9b2'), c3('#a9dccd'), c3('#f1faf3'), [.95, .96, .86]], NIGHT = [c3('#021c22'), c3('#04323b'), c3('#0c6a70'), [.35, .75, .70]], DUSK = [c3('#063b45'), c3('#1c7276'), c3('#e8a06c'), [1, .58, .30]], MORN = [c3('#1f8a8c'), c3('#7fd3c4'), c3('#ffe6c4'), [1, .84, .60]];
/* ---------- poses ---------- */
const poseHold = t => ({ ...kick(t * 1.7, .26, .10), spine: [0, 1, .10], head: [0, 1, .02], ua: [[.62, -.10, .78], [-.62, -.12, .78]], fa: [[-.15, .32, .93], [.15, .30, .93]], ha: [[-.45, .1, .88], [.45, .1, .88]] });
const poseGlide = (t, a = .36) => ({ ...kick(t, a), ua: [[.30, .95, .1], [-.55, -.80, -.10]], fa: [[.02, 1, .08], [-.22, -.96, .1]], ha: [[-.06, 1, .05], [-.1, -.98, .1]] });
const poseUp = (t, a = .40) => ({ ...kick(t, a), ua: [[.34, .93, .16], [-.48, -.86, .05]], fa: [[-.05, .99, .12], [-.12, -.98, .14]], ha: [[-.1, 1, .05], [-.05, -1, .1]] });
const poseDive = (t, a = .30) => ({ ...kick(t, a), ua: [[.30, .93, .22], [-.40, -.88, .18]], fa: [[-.04, .97, .24], [-.10, -.93, .34]], ha: [[-.1, .98, .1], [-.05, -.98, .1]] });
const poseTread = t => ({ ...kick(t * 1.6, .30, .12), ua: [[.55, -.72, .42], [-.55, -.72, .42]], fa: [[.30 + .25 * sin(t * 1.6), .10, .85], [-.30 - .25 * sin(t * 1.6), .10, .85]], ha: [[.2, .05, 1], [-.2, .05, 1]] });
const poseWork = t => ({ ...kick(t * 1.2, .22, .12), spine: [0, 1, .12], head: [0, .9, .42], ua: [[.36, .62, .70], [-.42, .55, .72]], fa: [[-.10, .72 + .08 * sin(t * 1.3), .69], [.12, .62 + .08 * sin(t * 1.3 + 2), .78]], ha: [[-.15, .75, .6], [.15, .7, .65]] });

/* ---------- the profile of the water on the glass, in half screens ---------- */
function ripples(S, x) { let y = 0; const L = S.user.rip; if (L) for (const [x0, t0, a, big] of L) y += ring(x, x0, S.time - t0, a, big); if (S.still && S.intro && S.t < 7) y += ring(x, FALL[0], S.t - FALL[1], FALL[2], 1) * (1 - smooth(span(S.t, 6.6, 7))); return y; }
const FALL = [1.36, 6.1, .085];                                                     // the last stroke of the breath drops into the sea: where, when (seconds of the opening), how high
const ring = (x, x0, g, a, big) => { if (g < 0 || g > (big ? 6 : 4)) return 0; const d = Math.abs(x - x0) - g * (big ? 1.0 : .62); return a * smooth(g * 6) * Math.exp(-g * (big ? .50 : 1.15)) * Math.exp(-d * d * ((big ? 26 : 18) / (1 + g))) * cos(d * (big ? 17 : 24)); };
const moonA = S => (S.user.moon ?? .16) * Math.PI / 2;                       // angle between moon and sun: 0 = in line
const tideOf = (x, t, a) => { const w = x * 1.95 - t * .22; return [.69 * cos(w - 2 * a), .31 * cos(w)]; };
function heartPhase(S, tau) { const h = S.user.heart || { m: 0, t: 0, ph: 0, p: 0 }, r = m => m ? .92 : 1.683; return tau >= h.t ? h.ph + r(h.m) * (tau - h.t) : h.ph + r(h.p) * (tau - h.t); }
const ecg = p => { p -= Math.floor(p); const g = (c, w, a) => a * Math.exp(-(((p - c) / w) ** 2)); return g(.18, .035, .10) - g(.285, .012, .14) + g(.315, .014, 1) - g(.35, .014, .30) + g(.55, .055, .20); };
function lineAt(P, x, S) { const t = S.time; let y = P.la * (.011 * sin(x * 2.1 + t * .9) + .007 * sin(x * 4.7 - t * 1.3) + .0035 * sin(x * 11 + t * 2.1)); if (P.lr) y += ripples(S, x) * P.lr; if (P.lt) { const q = tideOf(x, t, moonA(S)); y += P.lt * (q[0] + q[1]); } if (P.lh) y += P.lh * ecg(heartPhase(S, t - (1.78 - x) * .95)); return y; }

/* ---------- one breath: depth against time. A: 30 s to 5 m, B: 120 s to 20 m. 34.5 m of picture = 120 s ---------- */
const X0 = -16.4, XS = 34.2 / 120, shape = (s, a, b) => s < a ? easeInOut(s / a, 1.7) : s > b ? easeInOut((1 - s) / (1 - b), 1.7) : 1 + .012 * sin((s - a) / (b - a) * 9.4);
const curveA = s => [X0 + s * 30 * XS, -5 * shape(s, .40, .62)], curveB = s => [X0 + s * 120 * XS, -20 * shape(s, .31, .64)];
const DEEPX = curveB(.47)[0], scrub = S => { const auto = .5 - .5 * cos(S.time * .16), k = smooth(clamp(Math.abs(S.px) * 5 - .15)); return mix(.03 + .94 * (S.time * .035 % 1), clamp((640 + S.px * 640 - 57) / 1150, .005, .995), k) + auto * 0; };

/* ---------- scene 4: hold to sink. value 0..1 (5 m, 30 s .. 20 m, 120 s), up to 1.3 = past it ---------- */
function sink(S) { const h = S.user.hold; if (!h) return 0; const d = S.time - h.t; return h.on ? clamp(h.v + Math.max(0, d - .12) / 7.5, 0, 1.3) : clamp(h.v - Math.max(0, d) / 2.4, 0, 1.3); }
const sinkY = v => -5 - 15 * smooth(Math.min(v, 1)) - Math.max(0, v - 1) * 2;

/* ---------- the nine places. D = distance of the glass from the eye ---------- */
const BASE = { x: 0, y: 0, zp: 0, pitch: 0, yaw: 0, roll: 0, fov: 60, lens: .3, crit: .75, chop: 1, ray: 1, clear: 1, thin: .6, skyK: 2.4, cl: 1, caus: 1, haze: .004, glit: 6, expo: 1, bloom: .03, vig: .35, dim: 0, fog: 0, mask: 0, rn: 8, foot: 0, top: 0, bend: .12, sun: [.150, .108, -1], A: [.55, .30, .27], B: [.24, .080, .086], W: [.006, .190, .200], sky: DAWN, la: 1, lr: 1, lt: 0, lh: 0, moon: 0, mx: 0, my: 0, mr: .1, airS: .012, airF: .5, airA: 1 };
function place(n, S) {
  const T = S.time, px = S.px, py = S.py;
  if (n === 1) return { ...BASE, y: .024, zp: -.52, yaw: 0 };
  if (n === 2) return { ...BASE, x: 0, y: -10.35, zp: 0, fov: 30, lens: 12, ray: 1.5, clear: .06, thin: .20, A: [.42, .118, .108], W: [.006, .215, .222], bend: 1, sun: [.30, .80, -.5], sky: NOON, skyK: 1.5, caus: 1, chop: .8, airS: .05, airF: .0, vig: .28, la: .25, lr: 0, expo: 1.05 };
  if (n === 3) { const r = reach(S); return { ...BASE, x: DEEPX - .20 + px * .02, y: -19.86 - py * .012, zp: -.10, pitch: -14, fov: 46, ray: 0, A: [.42, .19, .175], W: [.004, .16, .175], bend: 1, sun: [.2, .9, -.3], sky: NOON, dim: .30 * r * r, vig: .9 + .7 * r, airS: .004, airF: .25, la: .3, lr: 0, bloom: .05, expo: 1 }; }
  if (n === 4) { const v = sink(S); return { ...BASE, x: DEEPX, y: sinkY(v), zp: 0, pitch: 16 - 6 * Math.min(v, 1) + py * -3, yaw: px * -5, fov: 58, ray: mix(1.5, .25, Math.min(1, v)), A: [.42, .135, .125], B: [.24, .070, .076], W: [.006, .205, .213], bend: 1, sun: [-.16, .82, -.75], sky: NOON, skyK: 2.6, clear: .7, thin: .45, airS: .02, airF: .55, la: .4, lr: 0, vig: .35 + .5 * Math.max(0, v - .8), dim: clamp((v - 1) * 1.2, 0, .32) }; }
  if (n === 5) return { ...BASE, x: SHORE.x + px * .25, y: -1.62 - py * .08, zp: 3.6, pitch: -7 - py * 1.5, yaw: px * -3, fov: 64, foot: .60, top: .48, ray: .75, rn: 5, A: [.20, .055, .050], B: [.20, .062, .064], W: [.012, .225, .222], bend: 1, sun: [.34, .86, -.36], sky: MORN, skyK: 2.2, clear: .7, thin: .75, caus: 1.5, chop: .8, airS: .012, airF: .3, la: .4, lr: 0, vig: .22, expo: 1.08 };
  if (n === 6) return { ...BASE, x: SHORE.x, y: .58, zp: 4.35, fov: 48, lens: 3.5, foot: .72, ray: .35, rn: 5, A: [.22, .10, .095], B: [.20, .058, .060], W: [.014, .24, .232], bend: .9, sun: [-.62, .70, -1], sky: PALE, cl: .7, clear: .55, thin: .5, caus: 1.2, haze: .02, glit: 1.2, airS: .02, airF: .12, la: .35, lt: .135, moon: 1, mx: moonPos(S)[0], my: moonPos(S)[1], mr: .125, vig: .16 };
  if (n === 7) return { ...BASE, x: SHORE.x + 60, y: -.12 * 1.3, zp: 0, fov: 60, lens: 1.3, ray: .9, A: [.4, .16, .15], W: [.007, .225, .226], bend: 1, sun: [.1, .75, -.8], sky: NIGHT, cl: .5, skyK: 2, clear: .7, thin: .6, glit: 1.2, airS: .012, airF: .4, la: .35, lh: .26, vig: .3 };
  if (n === 8) return { ...BASE, x: SHORE.x + 60 + px * .1, y: 23, zp: 0, pitch: -17.5 - py * .15, fov: 50, foot: .5, sun: [.10, .072, -1], sky: DUSK, haze: .0035, W: [.004, .115, .125], glit: 1.5, chop: .9, la: .3, lr: 0, airF: 0, vig: .45, expo: 1 };
  return { ...BASE, x: SHORE.x + 60, y: -.205, zp: 0, fov: 60, sun: [.86, .50, -1], sky: MORN, W: [.004, .135, .145], A: [.5, .30, .28], bend: .3, fog: 1, mask: 1, vig: .1, cl: .8, la: 1.6, airF: .3, expo: 1.02 };
}
const moonPos = S => { const a = moonA(S), k = a / (Math.PI / 2); return [1.25 - k * 1.05, .58 + .16 * sin(k * 3.14)]; };
const reach = S => { const d = Math.hypot((S.px - .30) * 1.25, S.py - .10); return smooth(clamp(1.02 - d) / .85) * (Math.abs(S.px) + Math.abs(S.py) > .001 ? 1 : 0) + 0; };
const lerpP = (a, b, u) => { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = typeof x === 'number' ? mix(x, y, u) : typeof x[0] === 'number' ? x.map((v, i) => mix(v, y[i], u)) : x.map((r, i) => r.map((v, j) => mix(v, y[i][j], u))); } return o; };
const dist = P => P.lens / Math.tan(P.fov * RAD / 2);
/** the one camera move between two places: a zoom about the nearer of the two, or a glide; plus an arc */
function between(a, b, A, C, u) {
  const m = smoother(u), P = lerpP(A, C, m), big = A.lens > C.lens ? A : C, f = big === A ? C : A, l = Math.exp(mix(Math.log(A.lens), Math.log(C.lens), m)), k = big === C ? m : 1 - m; P.lens = l;
  if (big.lens / f.lens > 1.5) for (const q of ['x', 'y', 'zp']) P[q] = f[q] + (big[q] - f[q]) / big.lens * k * l;
  const bump = 16 * u * u * (1 - u) * (1 - u);
  if (a === 3 && b === 4) { P.pitch += 30 * bump; P.roll = 7 * bump; }
  if (a === 4 && b === 5) { P.y += 0; P.roll = -8 * bump; P.x = mix(A.x, C.x, easeInOut(u, 2.4)); if (u > 0 && u < 1) { const z = P.zp + dist(P); P.fol = [P.x - A.x, z - A.zp - dist(A), P.x - C.x, z - C.zp - dist(C)]; P.folK = smooth(span(u, .15, .85)); } }
  if (a === 7 && b === 8) { P.y = mix(A.y, C.y, easeInOut(u, 2.6)); P.pitch = mix(A.pitch, C.pitch, smoother(span(u, .15, .85))); }
  if (a === 8 && b === 9) { const d = smoother(span(u, 0, .56)), r = smoother(span(u, .52, 1)); P.y = u < .54 ? mix(A.y, -2.6, easeIn(d, 1.5)) : mix(-2.6, C.y, r); if (u >= .54) P.y = mix(-2.6, C.y, r); P.pitch = mix(mix(A.pitch, 8, smoother(span(u, .1, .6))), C.pitch, r); P.fog = smoother(span(u, .72, .95)); P.mask = smoother(span(u, .40, .78)); }
  if (a === 1 && b === 2) P.la = mix(1, C.la, smoother(span(u, 0, .4)));
  if (a === 5 && b === 6) { P.lt = C.lt * smoother(span(u, .45, 1)); P.moon = smoother(span(u, .5, .85)); }
  if (a === 6 && b === 7) { P.lt = A.lt * (1 - smoother(span(u, 0, .5))); P.lh = C.lh * smoother(span(u, .32, .92)); P.moon = 1 - smoother(span(u, 0, .4)); P.mx = A.mx; P.my = A.my + .5 * u; P.mr = A.mr; } else if (a === 5) { P.mx = C.mx; P.my = C.my; P.mr = C.mr; }
  if (a === 7) { P.lh = A.lh * (1 - smoother(span(u, 0, .3))); }
  return P;
}
function apply(P) {
  setCamera(E.cam, { x: P.x, y: P.y, z: P.zp + dist(P), pitch: P.pitch, yaw: P.yaw, roll: P.roll, fov: P.fov, lens: P.lens });
  const v = (u, a) => U[u].value.set(a[0], a[1], a[2]); v('uSkyT', P.sky[0]); v('uSkyM', P.sky[1]); v('uSkyH', P.sky[2]); v('uSunC', P.sky[3]); v('uA', P.A); v('uB', P.B); v('uWat', P.W);
  U.uCrit.value = P.crit; const s = v('uSun', P.sun).normalize(), k = P.crit, w = U.uSunW.value.set(s.x * k, 0, s.z * k); w.y = Math.sqrt(1 - w.x * w.x - w.z * w.z); w.lerp(s, 1 - P.bend).normalize();
  U.uFol.value.set(...(P.fol || [0, 0, 0, 0])); U.uFolK.value.set(P.folK || 0, P.fol ? 1 : 0); U.uChop.value = P.chop; U.uClear.value = P.clear; U.uThin.value = P.thin; U.uSkyK.value = P.skyK; U.uCaus.value = P.caus; U.uHaze.value = P.haze;
  E.own.uRay.value = P.ray; E.own.uRn.value = P.rn; E.own.uSkyCl.value = P.cl; E.own.uGlit.value = P.glit; E.own.uMoon.value.set(P.mx, P.my, P.mr, P.moon);
  const f = E.fin; f.uExpo.value = P.expo; f.uBloom.value = P.bloom; f.uVig.value = P.vig; f.uDim.value = P.dim; f.uFog.value = P.fog * (.95 + .05 * sin(U.uT.value * .55)); f.uMask.value = P.mask; f.uFoot.value = P.foot; f.uTop.value = P.top; f.uFlash.value = 0;
  AIR.u.uSize.value = P.airS; AIR.u.uFill.value = P.airF; AIR.u.uAl.value = P.airA; AIR.mesh.visible = P.airF > .001; const b = Math.min(9, Math.max(4.6, dist(P) * .5 + 3)); AIR.u.uBoxA.value.set(b, b, b); if (P.lens < .5 && P.airS < .006) AIR.u.uBoxA.value.set(2, 2, 2); AIR.u.uVel.value.set(0, 0, 0);
}

/* ---------- the bodies. rel = position from the eye in units of the glass distance ---------- */
const HID = { off: true };
function hero(n, S, P) {
  const T = S.time;
  if (n === 1) { const bob = .03 * sin(T * .9); return { p: [-2.78, -.60 + bob, -3.75], q: Q(.16, 1.25, .05 * sin(T * .7)), pose: poseHold(T), lit: 1, s: 1 }; }
  if (n === 2) { const s = scrub(S), a = curveB(s), b = curveB(Math.min(1, s + .012)), c = curveB(Math.max(0, s - .012)), an = Math.atan2(b[1] - c[1], b[0] - c[0]); return { p: [a[0], a[1], .1], q: Q(0, 0, an - Math.PI / 2).multiply(Q(0, 1.35, 0)), pose: poseDive(T * 4), lit: .8, s: 1.25 }; }
  if (n === 4) { const v = sink(S), on = S.user.hold && S.user.hold.on ? 1 : 0, y = P.y; return { p: [P.x - .62 + .05 * sin(T * .5), y + .62 + .06 * sin(T * .8), P.zp - 2.35], q: Q(.10, 1.05 + .08 * sin(T * .4), Math.PI - .42 + .05 * sin(T * .6)), pose: poseDive(T * (2.2 + on * 2), .26 + .06 * on), lit: .9, s: 1 }; }
  if (n === 5) return { p: [SHORE.x + 3.48, -1.60 + .05 * sin(T * .8), -1.05], q: Q(.10, -1.35 + .06 * sin(T * .5), .06), pose: { ...kick(T * 2.4, .28, .08), spine: [0, 1, .16], head: [0, .95, .30], ua: [[.25, .48, .84], [-.30, .52, .80]], fa: [[-.10, .66, .74], [.10, .74, .66]], ha: [[-.1, .7, .7], [.1, .75, .65]] }, lit: 1.1, s: 1 };   // the one from the deep page: she gives
  if (n === 7) { const c = loop(S); return { p: [P.x + c.x * 1.5, c.y, -.35], q: Q(0, 0, c.a - Math.PI / 2).multiply(Q(0, 1.4 * c.side, 0)), pose: mixPose(poseDive(T * 5, .3), poseTread(T), c.up), lit: 1, s: .34 }; }
  if (n === 9) { const k = S.__k9 ?? 1, m = (a, b) => mix(a, b, k);                         // on the way in she and her float are near and large; behind the mist they slide clear of the words
    return { p: [P.x + m(1.72, 2.45), m(-.60, -1.66) + .04 * sin(T * .9), m(-2.6, -3.1)], q: Q(.16, -1, .05 * sin(T * .7)).slerp(Q(.10, -.9, .30 + .05 * sin(T * .7)), k), pose: k <= 0 ? poseHold(T) : k >= 1 ? poseUp(T * 2.4, .30) : mixPose(poseHold(T), poseUp(T * 2.4, .30), k), lit: 1, s: m(1, .8) }; }
  if (n === 3) return { p: [P.x + .7, P.y - .9, P.zp + 1.9], q: Q(.6, Math.PI, 0), pose: poseUp(T), lit: .5, s: 1 };
  return { p: [P.x + 5, -7, -3], q: Q(-.5, -.8, 0), pose: poseUp(T), lit: .8, s: 1 };
}
/* scene 7, in real time: 11 seconds under, 9 seconds upright with the head at the surface, then the same way back. x in half screens, y in m, a = where the head points */
const LP = 26, DIVE = [[0, 90], [1.5, -58], [4.2, -14], [5.6, 0], [7, 16], [9.4, 64], [11, 90]];
function loop(S) {
  const c = (S.time + LP) % 40, s = c % 20, dir = c < 20 ? 1 : -1, q = clamp(s / 11), k = smooth(q); let i = 0; while (i < DIVE.length - 2 && s > DIVE[i + 1][0]) i++;
  const g = s >= 11 ? 90 : mix(DIVE[i][1], DIVE[i + 1][1], smooth(span(s, DIVE[i][0], DIVE[i + 1][0])));
  return { x: dir > 0 ? mix(1.0, 1.52, k) : mix(1.52, 1.0, k), y: -.26 - .64 * Math.pow(sin(Math.PI * q), .8) + .008 * sin(S.time * 1.4), a: (dir > 0 ? g : 180 - g) * RAD, side: mix(dir, -dir, smooth(span(s, 12.5, 17.5))), up: s >= 11 ? 1 : Math.max(1 - smooth(s / 1.5), smooth((s - 9.5) / 1.5)) };
}
function second(n, S, P) {
  const T = S.time;
  if (n === 5) return { p: [SHORE.x + .82 + .08 * sin(T * .22), -2.48 + .05 * sin(T * .7), -.5], q: Q(.0, -1.25, 0).multiply(Q(1.92 + .05 * sin(T * .5), 0, 0)), pose: poseWork(T), lit: 1.1, s: 1 };   // the old one, white scarf, her back to the giver; the net above is tied to her
  if (n === 2) { const s = .06 + .9 * (T * .11 % 1), a = curveA(s), b = curveA(Math.min(1, s + .03)), c = curveA(Math.max(0, s - .03)); return { p: [a[0], a[1], .1], q: Q(0, 0, Math.atan2(b[1] - c[1], b[0] - c[0]) - Math.PI / 2).multiply(Q(0, 1.35, 0)), pose: poseDive(T * 4), lit: .8, s: 1.05 }; }
  return HID;
}
const flat = (o, P) => { const D = dist(P), z = P.zp + D; return { ...o, r: [(o.p[0] - P.x) / D, (o.p[1] - P.y) / D, (o.p[2] - z) / D] }; };
function setDiver(D, o) { D.mesh.visible = !o.off; if (o.off) return; D.pos.set(...o.p); D.rot.copy(o.q); D.scale = o.s; D.u.uLit.value = o.lit; D.pose(o.pose); }
function moveDiver(D, fn, S, a, b, A, C, P, u) {
  const x = fn(a, S, A), y = fn(b, S, C); if (x.off && y.off) return setDiver(D, HID); if (x.off || y.off) { const o = flat(x.off ? y : x, x.off ? C : A), k = x.off ? 1 - u : u, D0 = dist(P); if (a === 7 && u > .2 || a === 8 && P.y > .05) return setDiver(D, HID); const tiny = a === 7 ? 1 - smooth(u / .2) : 1; const e = easeIn(k, 2) * 9; if (k > .75) return setDiver(D, HID); return setDiver(D, { ...o, s: o.s * Math.max(.01, tiny), p: [P.x + o.r[0] * D0 * (1 + e * .3), P.y + (o.r[1] - e * .25) * D0, P.zp + D0 + (o.r[2] - e) * D0] }); }
  const f = flat(x, A), g = flat(y, C), k = smoother(u), D0 = dist(P), r = f.r.map((v, i) => mix(v, g.r[i], k)); const gone = a === 7 ? 1 - smooth(span(u, 0, .22)) : a === 8 ? (P.y > .05 ? 0 : 1) : 1; if (gone <= .01) return setDiver(D, HID); setDiver(D, { p: [P.x + r[0] * D0, P.y + r[1] * D0, P.zp + D0 + r[2] * D0], q: x.q.clone().slerp(y.q, k), pose: mixPose(x.pose, y.pose, k), lit: mix(x.lit, y.lit, k), s: mix(x.s, y.s, k) * gone });
}
function tewak(T1, n, S, P, lineY) { const T = S.time; if (n === 5) return { p: [SHORE.x + 2.10, .02 + .02 * sin(T * .9), -1.25], r: [.05 * sin(T * .7), .9, .06 + .05 * sin(T * .8)], s: 1.75, w: .35 * sin(T * .6 + 1) }; if (n === 1) { const d = 3.62, x = -2.2, sx = x / d / Math.tan(30 * RAD) / 1; const ly = ripples(S, sx) * .8 * .3, dl = (ripples(S, sx + .08) - ripples(S, sx - .08)) * 2.2; return { p: [x, .012 + .018 * sin(T * .9) + ly, -d], r: [.05 * sin(T * .7), .4, .10 + .05 * sin(T * .8) + dl], s: 1.42, w: .35 * sin(T * .6 + 1) + dl * 3 }; } if (n === 9) { const k = S.__k9 ?? 1; return { p: [P.x + mix(1.08, .565, k), mix(.012 + .018 * sin(T * .9), .004 * sin(T * .9), k), mix(-2.42, -.30, k)], r: [.05 * sin(T * .7), 1.4, -.08 + .05 * sin(T * .8)], s: mix(1.42, .26, k), w: .3 * sin(T * .6) }; } return HID; }

/* ---------- the opening ---------- */
function opening(S, HOME) {
  const t = S.t, up = t < 3.34, P = { ...HOME, sky: HOME.sky };
  let y = t < 1.8 ? mix(-15, -14.6, smooth(t / 1.8)) : t < 3.3 ? mix(-14.6, 0, easeIn((t - 1.8) / 1.5, 2.2)) : 0; if (t >= 3.3) y = .95 * easeOut((t - 3.3) / .7, 3) - (.95 - HOME.y) * smoother(span(t, 4.85, 6.75));
  P.pitch = t < 3.36 ? mix(90, 9, easeIn(span(t, 2.1, 3.36), 3.2)) : mix(9, 0, smoother(span(t, 3.6, 6.4))); P.y = y; P.roll = up ? mix(-38, 0, smoother(span(t, 0, 3.2))) : 0; P.fov = mix(74, 60, smoother(span(t, 3.0, 3.8))); P.zp = -dist(P);
  if (up) Object.assign(P, { crit: mix(mix(.13, .50, easeOut(span(t, -.12, 1.0), 3)), .75, smoother(span(t, 1.5, 3.0))), sun: [.42, .80, -.50], bend: 1, sky: NOON, A: [.46, .150, .142], clear: .62, skyK: 2.2, airA: 1.7, airF: mix(.12, 1, span(t, 1.8, 2.6)), airS: .03, expo: mix(0, 1, smooth(span(t, -.25, .45))) });
  apply(P); const vy = t < 1.8 || t > 3.3 ? 0 : 14.6 / 1.5 * 2.2 * Math.pow((t - 1.8) / 1.5, 1.2); AIR.u.uVel.value.set(0, -vy * .05, 0);
  if (up) {
    const k = smoother(span(t, 1.6, 2.3)), fw = U.uFw.value, ru = U.uUp.value, d = mix(7.6, 1.75, easeInOut(span(t, 1.8, 3.28), 1.7)), lx = mix(-3.7, .15, smooth(span(t, .0, 2.0))), lz = mix(-.55, -.12, k);
    const p = U.uC.value.clone().addScaledVector(fw, d).add(V3(mix(lx, .10, k), 0, 0)).addScaledVector(ru, mix(-lz, -.12, k)), q = Q(0, 1.9, -Math.PI / 2 + .10, 'ZYX').slerp(Q(.52, .4 + t * .28, .10), k), w = t * 5.0 + 6 * Math.pow(Math.max(0, t - 1.7), 1.5);
    setDiver(D1, { p: [p.x, p.y, p.z], q, pose: mixPose(poseGlide(w), poseUp(w, .34), k), lit: .55, s: 1 });
  } else setDiver(D1, hero(1, S, HOME));
  E.fin.uFlash.value = smooth(span(t, 3.08, 3.32)) * (1 - smoother(span(t, 3.38, 4.1)));
  SPR.mesh.visible = !up && t < 6.8; SPR.u.uTau.value = .20 + .40 * easeOut(span(t, 3.3, 5.4), 1.8) + .55 * span(t, 4.6, 6.8) ** 2; SPR.u.uAt.value.set(0, .1, -1.5); SPR.u.uAl.value = 1; SPR.u.uDt.value = .3;
  breath(S, { on: t > 3.6, go: 1.04 * easeInOut(span(t, 3.75, 5.45), 1.3), loose: .22 * (1 - smooth(span(t, 3.7, 5.9))), soft: 2.2 * (1 - smooth(span(t, 3.6, 5.6))), al: 1, echo: smooth(span(t, 6.4, 7)) });
  if (t < 6.4) B.echo.forEach((e, i) => { const a = span(t, 4.9 + i * .55, 6.3 + i * .05); e.u.uAl.value = a > 0 && a < 1 ? .5 * sin(Math.PI * Math.pow(a, .6)) * (1 - i * .25) : 0; e.u.uGrow.value = 1.02 + (.24 + .2 * i) * easeOut(a, 2); e.u.uSoft.value = 3.6 + 2 * a; e.u.uLoose.value = .1 + .3 * a; e.u.uGo.value = 1.04; });
  return { up, text: span(t, 5.7, 7) };
}
function breath(S, o) {
  B.grp.visible = o.on; if (!o.on) return; const m = B.main.u; m.uGo.value = o.go; m.uLoose.value = o.loose; m.uSoft.value = o.soft; m.uAl.value = o.al; for (const l of [B.main, ...B.echo]) l.u.uBox.value.set(.235 + (o.dx || 0), -.10 + (o.dy || 0), 1.633, .94);
  B.main.u.uGrow.value = o.grow || 1; B.echo.forEach((e, i) => { const a = (S.time / 9 + i * .16) % 1, k = clamp(a / .55); e.u.uAl.value = k < 1 && !i ? .17 * sin(Math.PI * Math.pow(k, .6)) * (o.echo ?? 1) : 0; e.u.uGrow.value = 1.03 + .26 * easeOut(k, 2); e.u.uSoft.value = 4.4 + 1.4 * k; e.u.uLoose.value = .1 + .3 * k; e.u.uGo.value = 1.04; e.mesh.visible = e.u.uAl.value > .002; });
}

/* ---------- page 8: the places of 23,081 people. crowd.bin holds stage px (x32) in the order in which they stay lit; here they are laid on the sea ---------- */
function crowdAt(raw) {
  // where the same dots float before the words come: an even crowd. Rows of equal size are paired from left to right, so nobody has far to go
  const d = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), n = raw.byteLength / 4, a = new Float32Array(n * 3), t = Math.tan(25 * RAD), c = cos(17.5 * RAD), s = sin(17.5 * RAD), z0 = .3 / t, b = new Float32Array(n * 3), P = [], lay = (o, i, X, Y) => { const x = (X - 640) / 360 * t, y = (360 - Y) / 360 * t, k = 23 / (s - y * c); o[i * 3] = SHORE.x + 60 + x * k; o[i * 3 + 2] = z0 - (c + y * s) * k; };
  for (let i = 0; i < n; i++) { P.push([d.getUint16(i * 4, true) / 32, d.getUint16(i * 4 + 2, true) / 32, i]); lay(a, i, P[i][0], P[i][1]); }
  const R = 105, m = Math.ceil(n / R), r = seeded(12); P.sort((p, q) => p[1] - q[1]); for (let j = 0; j < R; j++) { const row = P.slice(j * m, (j + 1) * m).sort((p, q) => p[0] - q[0]); row.forEach((p, i) => lay(b, p[2], 6 + 1268 * (i + .5 + (r() - .5) * .9) / row.length, 168 + 544 * (j + .5 + (r() - .5) * 1.3) / R)); }
  return { a, b };
}

const people = () => { const c = crowdAt(crowd); SEA8 = makeFloats(U, c.a, .30, true, 3.2, .42); SEA8.mesh.geometry.setAttribute('lo', new THREE.BufferAttribute(c.b, 3)); E.scene.add(SEA8.mesh); };

/* ---------- numbers ---------- */
const YEARS = [[1965, 23081, '1965년 무렵'], [1970, 14143, '1970년'], [1980, 7804, '1980년'], [2000, 5789, '2000년'], [2015, 4377, '2015년'], [2020, 3614, '2020년'], [2024, 2623, '2024년'], [2025, 2371, '2025년 말']], fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const yearNow = S => { const y = S.user.yr || { i: 7, f: 2371, t: 0 }; return { i: y.i, n: mix(y.f, YEARS[y.i][1], easeInOut(span(S.time - y.t, 0, 1.1), 2)) }; };
const opened = S => { const g = S.user.rest || { v: 1, t: 0 }, k = smoother(span(S.time - g.t, 0, 1.8)); return g.v ? 1 - k : k; };     // 1 = working days, 0 = the sea rests (first state)
const openAt = S => S.user.rest ? opened(S) : 0;

/* ---------- glass for the last page ---------- */
function drawFog(S, k, write) {
  const key = [k.toFixed(3), write.toFixed(3), S.user.wipe && S.user.wipe.some(p => S.time - p[2] < 9.2) ? S.time : 0].join(); if (key === fogG.__k) return; fogG.__k = key;
  const g = fogG, w = 640, h = 360; g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const R = mix(40, 560, smooth(k));
  const r = g.createRadialGradient(330, 330, R * .25, 330, 250, R); r.addColorStop(0, `rgba(255,255,255,${(.98 * Math.min(1, k * 2)).toFixed(3)})`); r.addColorStop(.62, `rgba(255,255,255,${(.94 * Math.min(1, k * 1.6)).toFixed(3)})`); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round';
  if (write > 0) { g.font = '86px Title'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const L = ['당신의 숨은', '어디까지인가'], n = 11; let c = 0; L.forEach((l, li) => { let x = li ? 128 : 76; for (const ch of l) { if (ch !== ' ') { const q = clamp(write * (n + 2) - c); if (q > 0) { g.save(); g.beginPath(); g.rect(x - 8, 0, 110 * q + (q >= 1 ? 40 : 0), h); g.clip(); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 5; const y = 140 + li * 92 + 3 * sin(c * 2.4); g.fillText(ch, x, y); g.strokeText(ch, x, y); g.restore(); if (q >= 1 && c % 3 === 1) { const len = 8 + (li ? 14 : 26) * hash(c + 3), ww = 1.6; g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = ww; g.beginPath(); g.moveTo(x + 34, y + 4); g.lineTo(x + 34 + sin(c) * 1.5, y + 4 + len); g.stroke(); g.fillStyle = 'rgba(0,0,0,.9)'; g.beginPath(); g.arc(x + 34 + sin(c) * 1.5, y + 4 + len, 1.6, 0, 7); g.fill(); } } c++; } x += g.measureText(ch).width * .97; } }); }
  const W = S.user.wipe; if (W && W.length) {
    if (!fogG.__s) { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), e = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 16; i++) e.addColorStop(i / 16, `rgba(0,0,0,${Math.pow(1 - smooth(i / 16), 1.3).toFixed(3)})`); q.fillStyle = e; q.fillRect(0, 0, 128, 128); fogG.__s = c; }
    for (let i = 1; i < W.length; i++) { const p = W[i - 1], q = W[i], age = S.time - q[2]; if (q[3] || age > 9) continue; const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9)); g.globalAlpha = .42 * (1 - smooth(span(age, 5, 9))); for (let j = 0; j < n; j++) { const t = j / n; g.drawImage(fogG.__s, mix(p[0], q[0], t) / 2 - 38, mix(p[1], q[1], t) / 2 - 38, 76, 76); } }
    g.globalAlpha = 1; }
  fogT.needsUpdate = true;
}

/* ---------- thin lines and figures over the picture ---------- */
const FOAM = '#F1FAF3', INK = '#04323B';
function overlay(S, w) {
  const g = fg; g.setTransform(S.res2, 0, 0, S.res2, 0, 0); g.clearRect(0, 0, 1280, 720);
  if (w[2] > .01) { const a = w.a === w.b ? 1 : w.a === 2 ? 1 - smooth(span(w.u, 0, .18)) : smooth(span(w.u, .86, 1)); if (a > .01) {           // time under the curve: 34.2 m of picture = 120 s, 30 px a metre
    const X = s => 640 + (X0 + s * XS) * 30, y = 655; g.strokeStyle = g.fillStyle = FOAM; g.lineWidth = 1.5; g.globalAlpha = a * .8; g.beginPath(); g.moveTo(X(0), y); g.lineTo(X(120), y); for (let s = 0; s <= 120; s += 10) { g.moveTo(X(s), y); g.lineTo(X(s), y + (s % 30 ? 4 : 9)); } g.stroke(); g.globalAlpha = a * .45; g.setLineDash([2, 6]); g.beginPath(); for (const s of [30, 120]) { g.moveTo(X(s), 58); g.lineTo(X(s), y - 5); } g.stroke(); g.setLineDash([]);
    g.globalAlpha = a; g.font = '17px Text'; g.textAlign = 'center'; for (const s of [30, 60, 120]) g.fillText(s + '초', X(s), y + 23); } g.globalAlpha = 1; }
  if (w[7] > .01) { const a = w.a === 7 && w.b === 8 ? 1 - smooth(span(w.u, 0, .22)) : w[7]; g.globalAlpha = a; g.lineWidth = 1.5; const X = s => (s / 60) * 1280, y = 667; g.strokeStyle = FOAM; g.fillStyle = FOAM; for (let c = 0; c < 3; c++) { const s0 = c * 20; g.globalAlpha = a * (c === 1 ? 1 : .35); g.beginPath(); g.moveTo(X(s0) + 5, y); g.lineTo(X(s0 + 11) - 5, y); g.lineWidth = 7; g.stroke(); g.beginPath(); g.setLineDash([2, 6]); g.lineWidth = 2; g.moveTo(X(s0 + 11) + 5, y); g.lineTo(X(s0 + 20) - 5, y); g.stroke(); g.setLineDash([]); } g.globalAlpha = a; { const s = (S.time + LP) % 20; g.fillStyle = '#FF7B1C'; g.beginPath(); g.arc(X(20 + s), y, 7, 0, 7); g.fill(); } g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); const P = S.__P; for (let x = 0; x <= 1280; x += 2) { const yy = 360 - (lineAt(P, (x - 640) / 360, S) - P.y / P.lens) * 360; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); { const yy = 360 - (lineAt(P, 1.735, S) - P.y / P.lens) * 360; g.fillStyle = '#FF7B1C'; g.beginPath(); g.arc(1264.6, yy, 7, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (w[6] > .01) { const a = moonA(S); [[0, .30], [1, .30]].forEach(([k]) => { g.globalAlpha = w[6] * .85; g.strokeStyle = INK; g.lineWidth = k ? 1.6 : 1.6; g.setLineDash(k ? [1.5, 6] : [9, 6]); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 90; i++) { const x = 850 + i * 4, q = tideOf((i / 45 - 1) * 1.78, S.time, a)[k], yy = (k ? 318 : 262) - q * 34; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }); g.setLineDash([]); g.font = '17px Text'; g.fillStyle = INK; g.globalAlpha = w[6]; g.textAlign = 'right'; g.fillText('달이 당긴 몫', 836, 267); g.fillText('해가 당긴 몫', 836, 323); g.globalAlpha = 1; }
}
/* places of the words, in stage px: left, top, right, bottom. bubbles and floats stay out of them */
const WORDS = { 1: [[390, 540, 1060, 694], [980, 660, 1240, 705]], 2: [[105, 190, 250, 300], [460, 140, 940, 520], [600, 540, 780, 620]], 3: [[110, 90, 760, 330], [118, 600, 760, 705]], 4: [[116, 66, 470, 300], [780, 60, 1190, 540], [780, 590, 1240, 705]], 5: [[100, 60, 820, 310], [100, 655, 620, 705], [980, 30, 1240, 70]], 6: [[100, 40, 640, 360], [100, 640, 640, 705]], 7: [[90, 330, 940, 690], [900, 580, 1150, 655]], 8: [], 9: [] };
function clear(a, b, w) { let i = 0; for (const n of a === b ? [a] : [a, b]) for (const r of WORDS[n]) { U.uSafe.value[i].set(((r[0] + r[2]) / 2 - 640) / 360, (360 - (r[1] + r[3]) / 2) / 360, (r[2] - r[0]) / 720, (r[3] - r[1]) / 720); U.uSafeK.value[i++] = a === 2 && b === 3 && n === 3 ? smooth(span(w.u, .30, .50)) : w[n]; } while (i < 6) U.uSafeK.value[i++] = 0; }
const flag = (el, k, v) => { if (el[k] !== v) { el[k] = v; return true; } return false; };
const setTxt = (el, h) => { if (flag(el, '__h', h)) el.innerHTML = h; };

createStage({ slug: 'haenyeo', total: TOTAL, intro: 7, enter: { default: 2.2, '1>2': 2.6, '2>3': 2.4, '3>4': 2.2, '4>5': 2.6, '5>6': 2.4, '6>7': 2.0, '7>8': 2.8, '8>9': 2.8, '2>1': 2.4, '3>2': 2.2, '9>8': 2.6, '8>7': 2.4 }, user: { rip: [] },
  init(S) {
    const near = n => !S.page || n === S.page || n === S.page - 1;   // the page of slide K on a Mac shows the turn K-1 > K and scene K
    E = makeEngine($('#gl')); D1 = new Diver(U); D2 = new Diver(U); B = makeBreath(U); if (near(1)) B.ink(); T1 = makeTewak(U); AIR = makeAir(U); SPR = makeSpray(U); GAR = makeGarden(U); if (near(5) || near(6)) GAR.make(); DEEP = makeDeep(U, near(2) || near(3)); DEEP.g.position.set(DEEPX, -20.08, 0);
    TRB = makeTrail(U, curveB, 1500, .085); TRA = makeTrail(U, curveA, 420, .075);
    const r = seeded(9), far = []; for (const [x, z] of [[4.0, -13], [13.5, -24], [-9, -30]]) far.push(x, 0, z); FAR = makeFloats(U, new Float32Array(far), .32, false);
    const six = []; for (let i = 0; i < 14; i++) six.push(SHORE.x + (r() - .5) * 13, 0, 1.5 - r() * 14); SIX = makeFloats(U, new Float32Array(six), .44, false);
    if (near(8)) people();
    GIFT = DEEP.ab.clone(); GIFT.material = new THREE.ShaderMaterial({ uniforms: { ...DEEP.ab.material.uniforms, uShine: { value: 1.5 }, uWarm: { value: .75 } }, side: THREE.DoubleSide, vertexShader: DEEP.ab.material.vertexShader, fragmentShader: DEEP.ab.material.fragmentShader }); CORD = makeCord(U); LIFT = makeLift(U); E.scene.add(GIFT, CORD.mesh, LIFT.mesh, D1.mesh, D2.mesh, B.grp, T1.g, AIR.mesh, SPR.mesh, GAR.g, DEEP.g, TRA.mesh, TRB.mesh, FAR.mesh, SIX.mesh);
    fg = $('#fg').getContext('2d'); fogC = document.createElement('canvas'); fogC.width = 1280; fogC.height = 720; fogG = fogC.getContext('2d'); fogT = new THREE.CanvasTexture(fogC); fogT.colorSpace = THREE.NoColorSpace; E.fin.tFog.value = fogT; drawFog(S, 0, 0);
    show = sceneBlocks($('#stage')); ui = makeUI($('#stage'));
    let h = ''; for (let m = 0; m <= 22; m++) { h += `<i style="top:${m * 60}px;width:${m % 5 ? 12 : 26}px"></i>`; if (m < 22) h += `<i style="top:${m * 60 + 30}px;width:6px"></i>`; if (m % 5 === 0) h += `<b style="top:${m * 60 - 9}px">${m} m</b>`; } $('#strip').innerHTML = h;
    const X = $('#s8x'); X.innerHTML = '<u></u>' + YEARS.map((y, i) => { const p = (y[0] - 1965) / 60 * 100; return `<button type="button" data-i="${i}" style="left:${p}%"${[0, 1, 2, 3, 4].includes(i) ? '' : ''} aria-label="${y[2]}"><span>${y[0]}</span></button>`; }).join('') + '<em></em>';
    const setYear = i => { const c = S.user.yr || { i: 7 }; if (c.i === i) return; S.user.yr = { i, f: yearNow(S).n, t: S.time }; S.touch(); };
    let drag = false; const pick = () => { const u = (S.x - 96) / 1088 * 60 + 1965; let b = 0; YEARS.forEach((y, i) => { if (Math.abs(y[0] - u) < Math.abs(YEARS[b][0] - u)) b = i; }); setYear(b); };
    X.addEventListener('pointerdown', () => { drag = true; setTimeout(pick, 0); }); X.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) setYear(+b.dataset.i); });
    let moon = false, lastR = 0, wi = false;
    $('#s6g').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const v = +b.dataset.v; if ((S.user.rest ? S.user.rest.v : 1) !== v) { S.user.rest = { v, t: S.time }; S.touch(); } } });
    $('#s7g').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const m = +b.dataset.v, c = S.user.heart || { m: 0 }; if (c.m !== m) { S.user.heart = { m, p: c.m, t: S.time, ph: heartPhase(S, S.time) }; S.touch(); } } });
    window.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) return; if (S.scene === 4 && S.settled) { S.user.hold = { on: 1, t: S.time, v: sink(S) }; S.touch(); } if (S.scene === 6) { const m = moonPos(S); if (Math.hypot((S.x - 640) / 360 - m[0], (360 - S.y) / 360 - m[1]) < .30) moon = true; } });
    const upF = () => { drag = moon = false; if (S.user.hold && S.user.hold.on) { S.user.hold = { on: 0, t: S.time, v: sink(S) }; S.touch(); } }; window.addEventListener('pointerup', upF); window.addEventListener('pointercancel', upF); window.addEventListener('blur', upF);
    window.addEventListener('pointermove', () => { if (drag) pick(); if (moon) { S.user.moon = clamp((1.25 - (S.x - 640) / 360) / 1.05); S.touch(); }
      if ([1, 6, 7].includes(S.scene) && S.time - lastR > .16) { const x = (S.x - 640) / 360, y = (360 - S.y) / 360; if (Math.abs(y - lineAt(S.__P, x, S) + S.__P.y / S.__P.lens) < .22) { lastR = S.time; S.user.rip = [...(S.user.rip || []).filter(r => S.time - r[1] < (r[3] ? 6 : 4)).slice(-6), [+x.toFixed(3), S.time, S.scene === 1 ? .055 : .03]]; } }
      if (S.scene === 9 && S.settled) { const W = (S.user.wipe || []).filter(p => S.time - p[2] < 9).slice(-70), l = W[W.length - 1]; if (!l || Math.hypot(l[0] - S.x, l[1] - S.y) > 9) { W.push([Math.round(S.x), Math.round(S.y), S.time, !l || S.time - l[2] > 1.1 ? 1 : 0]); S.user.wipe = W; } } });
  },
  resize(S) { if (E) E.resize(S.res); const c = $('#fg'), w = Math.round(1280 * S.res2); if (c && c.width !== w) { c.width = w; c.height = Math.round(720 * S.res2); } },
  draw(S) {
    show(S); const T = U.uT.value = S.time, intro = S.intro && S.t < S.dur, fwd = S.from < S.scene, mv = S.from && S.t < S.dur; let a = S.scene, b = S.scene, u = 1; if (mv) { a = fwd ? S.from : S.scene; b = fwd ? S.scene : S.from; u = fwd ? S.p : 1 - S.p; }
    const A = place(a, S), C = a === b ? A : place(b, S), P = a === b ? A : between(a, b, A, C, u), w = []; w.u = u; w.a = a; w.b = b; for (let n = 1; n <= TOTAL; n++) w[n] = a === b ? (n === a ? 1 : 0) : n === a ? 1 - smoother(span(u, 0, .55)) : n === b ? smoother(span(u, .45, 1)) : 0; S.__P = P; S.__k9 = a === 8 && b === 9 ? smoother(span(u, .64, .84)) : 1; const on = n => a === n || b === n; if (B.ink && on(1)) B.ink(); if (GAR.make && (on(5) || on(6))) GAR.make(); if (DEEP.make && (on(2) || on(3))) DEEP.make(); if (!SEA8 && on(8)) people(); const uIn = n => a === b ? 1 : n === b ? u : 1 - u;
    if (intro && S.active && !S.still && S.t > FALL[1] && S.t < FALL[1] + .5 && !(S.user.rip || []).some(r => r[3] && S.time - r[1] < 2)) { S.user.rip = [...(S.user.rip || []), [FALL[0], S.time, FALL[2], 1]]; S.touch(); }
    let op = null; if (intro) { op = opening(S, P); } else { apply(P); SPR.mesh.visible = false; }
    for (let i = 0; i < LN; i++) lineData[i * 4] = THREE.DataUtils.toHalfFloat(lineAt(P, (i / (LN - 1) - .5) / .4 * ASP, S)); U.tLine.value.needsUpdate = true;
    if (!intro) { if (a === b) { setDiver(D1, a === 3 || a === 6 || a === 8 ? HID : hero(a, S, A)); setDiver(D2, second(a, S, A)); } else { const h = n => n === 6 || n === 8 ? x => HID : hero; moveDiver(D1, (n, s, p) => n === 6 || n === 8 ? HID : hero(n, s, p), S, a, b, A, C, P, u); moveDiver(D2, second, S, a, b, A, C, P, u); } } else setDiver(D2, HID);
    /* tewak */
    { const n = on(1) ? 1 : on(9) ? 9 : on(5) ? 5 : 0, q = n ? tewak(T1, n, S, n === a ? A : C) : HID; if (n === 5 && a !== b) { if (a === 4 ? u < .35 : u > .95) q.off = true; else if (a === 5) q.p[0] += 15 * easeIn(u, 2); } T1.g.visible = !q.off && !(op && op.up); if (!q.off) { T1.g.position.set(...q.p); T1.g.rotation.set(...q.r); T1.g.scale.setScalar(q.s * (a === 1 && b === 2 ? Math.max(.001, 1 - smooth(span(u, .82, .98))) : 1)); T1.u.uSway.value = q.w; } }
    D1.u.uRim.value = D2.u.uRim.value = on(5) ? (a === b ? 1 : uIn(5)) : 0; D2.u.uOld.value = on(5) ? 1 : 0;
    CORD.mesh.visible = on(5) && T1.g.visible && D2.mesh.visible; if (CORD.mesh.visible) { const g = T1.g.position, p = D2.pos; CORD.u.uP0.value.set(g.x + T1.u.uSway.value * .8, g.y - 1.36, g.z); CORD.u.uP1.value.set(p.x + .06, p.y + .10, p.z); CORD.u.uAl.value = a === b ? 1 : a === 4 ? smooth(span(u, .82, .98)) : 1 - smooth(span(u, 0, .14)); }
    /* bubbles that leave the shell and lead the way up */
    LIFT.mesh.visible = a === 3 && b === 4 && u < .74; LIFT.u.uK.value = u;
    /* breath */
    if (!intro) { if (on(1)) { const k = a === b ? 0 : u; breath(S, { on: k < .55, go: 1.04 * (1 - easeInOut(span(k, .0, .42), 1.4)), loose: .30 * smooth(span(k, 0, .4)), soft: 2.6 * smooth(span(k, .05, .42)), al: 1 - smooth(span(k, .40, .55)), echo: 1 - span(k, 0, .15), grow: 1 - .25 * smooth(span(k, .1, .5)), dx: -.5 * smooth(span(k, .1, .5)) }); } else B.grp.visible = false; }
    FAR.mesh.visible = on(1) && P.y > -.2 || on(9) && P.y > -.2; FAR.u.uAl.value = 1;
    /* one breath */
    const tr = on(2); TRA.mesh.visible = TRB.mesh.visible = tr; if (tr) { const s = scrub(S), k = uIn(2), en = b === 2, dr = en ? smoother(span(k, .35, 1)) : 1, al = en ? 1 : 1 - smooth(span(1 - k, .32, .60)); TRB.u.uSf.value = TRA.u.uSf.value = on(3) ? smooth(span(u, .30, .50)) : 0; TRB.u.uHead.value = s; TRB.u.uDraw.value = 1.02 * dr; TRB.u.uAl.value = al; TRB.u.uKeep.value = .42; TRB.u.uUpw.value = en ? 0 : 1.2 * (1 - k); TRA.u.uHead.value = .06 + .9 * (T * .11 % 1); TRA.u.uKeep.value = .75; TRA.u.uDraw.value = 1.02 * dr; TRA.u.uAl.value = al; }
    /* the deep */
    DEEP.g.visible = (on(2) && !(a === 1 && u < .2)) || on(3); if (DEEP.g.visible) { const uIn3 = on(3) ? uIn(3) : 0; const r = reach(S), g = uIn3 * (.90 + .10 * sin(T * 1.1)); DEEP.u.uShine.value = 1.15 * smooth(span(uIn3, .3, .9)) * (.94 + .06 * sin(T * 1.1)) * (1 - .35 * r); DEEP.hand.position.set(.262 - .085 * r + .004 * sin(T * .9), .030 - .012 * r + .004 * sin(T * 1.3), .150 - .055 * r); DEEP.hand.rotation.set(-.42, .30, 1.22); U.uGlow.value.set(DEEPX - .02, -20.08 + .11, .06, 1.5 * smooth(span(uIn3, .25, .9)) * (1 - .35 * r)); } else U.uGlow.value.w = 0;
    GIFT.visible = on(5) && (a === b || (a === 5 ? u < .35 : u > .45)); if (GIFT.visible) { const c = (T * .11 + .30) % 1, k = smoother(span(c, .38, .80)), al = smooth(span(c, 0, .10)) * (1 - smooth(span(c, .90, .995))) * (a === b ? 1 : a === 5 ? 1 - smooth(span(u, 0, .3)) : smooth(span(u, .5, .85))); GIFT.position.set(SHORE.x + mix(2.84, 2.12, k), mix(-1.00, -.72, k) + .16 * sin(k * 3.14), mix(-.86, -1.22, k)); GIFT.rotation.set(.9 + T * .25, -.42 + T * .2, .3); GIFT.scale.setScalar(2.95 * Math.max(.01, al)); U.uGlow.value.set(GIFT.position.x, GIFT.position.y, GIFT.position.z + .1, 1.5 * al); }
    /* the garden */
    GAR.g.visible = (on(5) || on(6)) && !(a === 4 && u < .3) && !(b === 7 && u > .85); if (GAR.g.visible) { const gy = a === 4 && b === 5 ? -11 * (1 - smoother(span(u, .28, .92))) : a === 6 && b === 7 ? -9 * smoother(span(u, .06, .8)) : 0; GAR.g.position.set(SHORE.x + (gy ? (P.x - SHORE.x) * .86 : 0), gy, 0); const six = b === 6 ? smoother(uIn(6)) : on(6) && a === 6 ? (a === b ? 1 : smoother(1 - u)) : 0; GAR.u.uGrow.value = mix(1, mix(1.12, .62, openAt(S)), six) * (a === 4 ? 1 : 1); GAR.u.uFlow.value = a === 4 ? -.9 * (1 - smoother(span(u, .5, 1))) : a === 5 && b === 6 ? .8 * sin(Math.PI * u) * .8 : 0; const k = S.px || S.py ? 1 : 0; GAR.u.uHand.value.set(S.px * 1.7778, -S.py, (on(5) ? 1 : 0) * k * (a === b ? 1 : uIn(5))); }
    SIX.mesh.visible = on(6); if (on(6)) { const o = openAt(S); SIX.u.uCount.value = 14; SIX.u.uBirth.value = o * w[6]; SIX.u.uAl.value = 1; SIX.u.uH.value = E.h; }
    if (SEA8) SEA8.mesh.visible = on(8) && P.y > .2; if (on(8)) { const sc = Math.pow(clamp(P.y / 23, .002, 1), .82), cz = P.zp + dist(P), w8 = SHORE.x + 60; const sx = Math.pow(sc, .55); SEA8.mesh.scale.set(sx, 1, sc); SEA8.mesh.position.set(w8 * (1 - sx), 0, .643 * (1 - sc)); SEA8.u.uSz.value = .30 * Math.pow(sc, .75); const k = uIn(8), y = yearNow(S), en = b === 8 && a !== b; let n = y.n; if (en) n = mix(23081, y.n, easeInOut(span(k, .52, 1), 1.8)); SEA8.u.uCount.value = n >= 23081 ? 24000 : n; SEA8.u.uPart.value = en ? smoother(span(k, .40, .80)) : a === 8 && b !== 8 ? 1 - smoother(span(u, .10, .34)) : 1; SEA8.u.uBand.value = 1 + 59 * (en ? 1 - span(k, .92, 1) : 1 - span(S.time - (S.user.yr ? S.user.yr.t : 0), 1.1, 1.3)); SEA8.u.uBirth.value = en ? smooth(span(k, .15, .55)) : 1; SEA8.u.uAl.value = 1; SEA8.u.uH.value = E.h; setTxt($('#s8n'), fmt(n)); setTxt($('#s8b'), (y.i === 7 ? '주황 점은 한 사람, 빈 고리는 떠난 자리.<br>' : '주황 점 하나가 한 사람이다.<br>') + (y.i === 7 ? '1,500명, 63%는 일흔 이상이다.<br>그래도 오늘 바다에 나가는 사람들이다.' : y.i ? '빈 고리는 1965년 무렵보다<br>줄어든 자리다.' : '점 23,081개가 화면을 채운다.')); setTxt($('#s8y'), (Math.abs(n - YEARS[y.i][1]) < 1 ? YEARS[y.i][2] + ', ' : '') + '제주 현직 해녀'); document.querySelectorAll('#s8x button').forEach((e, i) => { const v = i === y.i ? '1' : ''; if (e.dataset.on !== v) e.dataset.on = v; }); const X = $('#s8x em'), yy = (YEARS[y.i][0] - 1965) / 60 * 100; if (flag(X, '__l', yy)) X.style.left = yy + '%'; }
    FAR.u.uH.value = E.h;
    if (on(9)) { const k = uIn(9); drawFog(S, a === b ? 1 : smoother(span(k, .70, .93)), a === b ? 1 : span(k, .80, 1)); }
    clear(a, b, op ? w.map(() => op.text) : w); overlay(S, w);
    /* live words */
    if (on(2)) { const s = scrub(S), y = -curveB(s)[1]; setTxt($('#s2v'), `지금 <b>${Math.round(s * 120)}</b>초, <b>${y.toFixed(0)}</b> m`); }
    if (on(4)) { const v = sink(S), sec = 30 + 90 * Math.min(v, 1), d = -sinkY(v); setTxt($('#s4v'), v > 1.02 ? '<b>자기 숨을 넘으면 물숨이다.</b><br>손을 놓으면 떠오른다' : `<b>${d.toFixed(0)}</b> m, <b>${Math.round(sec)}</b>초<br>${v < .04 ? '보통의 한 번' : v < .98 ? '숨이 줄어든다' : '숙련자의 깊이, 2분'}`); }
    if (on(6)) { const v = String(S.user.rest ? S.user.rest.v : 1); setTxt($('#s6b'), v === '1' ? '해산물을 잡지 않기로 정한 기간, <b>금채기.</b><br>테왁이 물러나고 바다만 남는다.' : '기간이 끝나면 테왁이 다시 모인다.<br>주황 부표 하나가 한 사람의 자리다.'); document.querySelectorAll('#s6g button').forEach(e => { const q = e.dataset.v === v ? '1' : ''; if (e.dataset.on !== q) e.dataset.on = q; }); }
    if (on(7)) { const m = String((S.user.heart || { m: 0 }).m); document.querySelectorAll('#s7g button').forEach(e => { const q = e.dataset.v === m ? '1' : ''; if (e.dataset.on !== q) e.dataset.on = q; }); setTxt($('#s7h'), m === '0' ? '심박은 느려지지 않고 분당 약 101회로 올라갔다.' : '심박이 떨어졌다. 한 사람은 15초 만에 40회 넘게 줄었다.'); }
    /* depth on the left edge */
    { const y = op ? U.uC.value.y : P.y, sinking = P.lens < 1 ? 1 : 1 - smooth(span(Math.log(P.lens), Math.log(1), Math.log(9))), px = mix(720 / (2 * P.lens), 60, P.lens < 6 ? 1 : 1), d2 = clamp((Math.log(P.lens) - Math.log(1.6)) / Math.log(12 / 1.6)), sc = mix(1, 30 / 60, d2), zero = 360 + (y / P.lens < 3 && P.lens < 6 ? clamp(y / P.lens, -9, 9) * 0 : 0); const R = $('#strip'), top = 360 + y * 60 * sc + (P.y > -.5 && !op ? -P.y / P.lens * -360 * 0 : 0) + (Math.abs(y) < 1 ? 26 * (1 - Math.abs(y)) : 0); R.style.transform = `translateY(${top.toFixed(1)}px) scaleY(${sc.toFixed(3)})`; if (flag(R, '__s', d2 > .5)) R.classList.toggle('far', d2 > .5); const o = P.y > 1.5 && !op ? 0 : on(9) && a === b ? .0 : 1; $('#ruler').style.opacity = (o * (op ? smooth(span(S.t, 0, .6)) : 1) * (1 - w[9])).toFixed(2); const deep = -y; $('#depth').textContent = deep > .6 ? `${deep.toFixed(deep < 10 ? 1 : 0)} m` : ''; if (flag($('#strip'), '__m', Math.round(-y * 2) + (d2 < .3 ? 0 : 999))) $('#strip').querySelectorAll('b').forEach((e, i) => { e.style.opacity = d2 < .3 && y < -.6 && i === Math.round(-y / 5) && Math.abs(y + i * 5) < 1 ? 0 : ''; }); $('#depth').style.opacity = d2 > .3 ? 0 : (o * (1 - w[9])).toFixed(2); }
    const rise = P0 => 0, dy = C.y - A.y;
    ui(S, n => intro ? { k: n === 1 ? op.text : 0, way: 1, out: false } : a === b ? { k: n === a ? 1 : 0, way: 1, out: false } : n === S.scene ? { k: span(S.p, .42, 1), way: (fwd ? dy : -dy) < 0 ? 1 : -1, out: false } : n === S.from ? { k: 1 - span(S.p, 0, .42), way: (fwd ? dy : -dy) < 0 ? -1 : 1, out: true } : { k: 0, way: 1, out: false });
    E.render();
  }
});
