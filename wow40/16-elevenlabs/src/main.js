import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smoother, smooth, expoOut, easeOut, easeIn, mix, clamp } from './stage.js';
import { World, U, HM } from './world.js';
import { targets, heap, PX, PLATE } from './targets.js';
import { tape, pipe, blocks, beam } from './things.js';
import { decal } from './decal.js';
const $ = s => document.querySelector(s), { sin, cos, PI, exp, abs, max, min, pow } = Math;
let W, show; const D = {}, G = {};
const css = (el, o, tr) => { if (typeof el === 'string') el = $(el); o = clamp(+o); const k = o.toFixed(3) + (tr || ''); if (el.__k !== k) { el.__k = k; el.style.opacity = o.toFixed(3); el.style.transform = tr || 'none'; } };

/* ---- the pages: camera, light ---- */
const cam = (t, d, el, yaw, fov = 36, roll = 0) => ({ t, d, el, yaw, fov, roll });
const lit = (L, key, amb, lp, pool, x = {}) => ({ L, key, amb, lp, pool, size: .026, focus: 0, coc: 0, bloom: .1, exp: 1, field: 0, ...x });
const P = [null,
  { cam: cam([0, 0, .42], 12.1, 56, 0), lit: lit([-.62, .34, -.55], [2.15, 1.62, 1.02], [.15, .12, .17], [-5.5, 4.2, -5.2], [-.8, -.6, 8.2, 1], { field: 1 }) },
  { cam: cam([.35, 0, .12], 11.4, 66, 0), lit: lit([-.3, .30, -.85], [1.5, 1.2, .95], [.13, .1, .15], [-3.4, 3.4, -5], [-.1, -.3, 5.2, 1]) },
  { cam: cam([0, .42, -.6], 21.5, 16.5, 0, 21), lit: lit([-.35, .42, -.80], [2.6, 1.9, 1.2], [.2, .13, .2], [.4, 4.6, -6.4], [0, -2.2, 6.2, 1.15], { size: .03 }) },
  { cam: cam([.55, 0, .05], 12.2, 48, -11), lit: lit([-.45, .50, -.62], [2.1, 1.7, 1.28], [.32, .27, .3], [-4, 5.5, -5], [-1.2, 0, 9, 1], { bloom: .06 }) },
  { cam: cam([-.1, 0, .1], 12.2, 72, 5), lit: lit([.5, .42, -.62], [2.0, 1.62, 1.22], [.32, .27, .3], [5, 5.5, -5], [2.4, 0, 8, 1], { bloom: .06 }) },
  { cam: cam([1.05, 2.62, 0], 17.6, 5.5, -9, 25), lit: lit([-.92, .30, .16], [1.4, 1.05, .68], [.16, .13, .2], [-5, 6.5, 5.5], [2, 0, 7, 1], { size: .024 }) },
  { cam: cam([0, .62, .4], 15.2, 21, 0, 30), lit: lit([-.26, .62, .5], [2.5, 1.95, 1.35], [.24, .18, .24], [1.55, 6, -4.6], [0, -.4, 7, 1.1], { size: .028 }) },
  { cam: cam([0, 0, .42], 15.2, 80, 0), lit: lit([-.68, .34, -.45], [2.5, 1.95, 1.35], [.2, .16, .2], [-5, 5, -4], [0, -.4, 7.4, 1]) },
  { cam: cam([.12, 0, 0], 10.2, 76, -90), lit: lit([.72, .32, -.35], [2.3, 1.75, 1.15], [.18, .14, .19], [4.4, 3.6, -3.4], [.1, -.2, 5.4, 1]) }
];
/* everything that can be turned on a page, in numbers, so that two pages can be mixed */
const st0 = { reveal: 20, mag: 0, clear: 1, burst: 0, sing: 1, pour: 1, crackW: 0, jack: 0, pillar: 0, ghost: 0, sx: [-2.9, 2.9], slab: 0, jag: 0, out: 1, tape: -13, pipe: 1, beam: 0, pend: 0, ends: 0, old: -99, oldK: 0, mir: .07 };
const CORD = [[-6, 2.75], [-4.4, 1.95], [-2.8, 1.2], [2.8, 1.2], [4.4, 1.95], [6, 2.75]]; // from Seoul to six sockets: where, how high
const HALF = 2.7;
const live = [null,
  S => ({ mag: 1 }),
  S => ({ clear: S.user.clear, tape: .95 }),
  S => ({ sing: 1 - .32 * S.py, beam: 1 }),
  S => ({ pipe: 0 }),
  S => ({ burst: 1 }),
  S => ({ pillar: 1, ghost: ease(S, 'ghost') }),
  S => ({ jack: 1, mir: 0, pend: ease(S, 'era') }),
  S => { const k = ease(S, 'pick'); return { slab: 1, sx: k ? [mix(-2.9, 0, k), mix(2.9, 0, k)] : [-2.9, 2.9] }; },
  S => { const on = S.time - S.user.pourAt, run = on >= 0 && on < 8; return { slab: 1, jag: 1, out: 6, sx: [-HALF - .05, HALF + .05], crackW: .075, pour: run ? on / 8 : 1, ends: 1, old: S.user.pourOld, oldK: run ? 1 - span(on, 0, .5) : 0 }; }
];
/** 0..1 value that glides after a button was pressed (a pure function of the clock). Pressed again on the way, it turns round where it is. */
const GLIDE = { ghost: 1.8, era: 1.1, pick: 1.5 };
function ease(S, key) { const u = smoother(span(S.time - S.user[key + 'At'], 0, GLIDE[key])); return S.user[key] ? u : 1 - u; }
function flip(S, key, v) { const d = GLIDE[key], done = span(S.time - S.user[key + 'At'], 0, d); if (!S.user[key] !== !v) S.user[key + 'At'] = S.time - (1 - done) * d; S.user[key] = v; }
const state = (n, S) => ({ ...st0, ...live[n](S) });
const lerp = (a, b, u) => Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], u)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k], u)])) : mix(a, b, u);
/** smooth path through keys [t, cam] (Catmull-Rom on uneven times) */
function path(keys, t) {
  if (t <= keys[0][0]) return keys[0][1]; const n = keys.length; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (t > keys[i + 1][0]) i++;
  const k = j => keys[clamp(j, 0, n - 1)], h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
  const f = (a, b, c, d) => { if (Array.isArray(b)) return b.map((_, q) => f(a[q], b[q], c[q], d[q])); const m1 = i === 0 ? 0 : (c - a) / (k(i + 1)[0] - k(i - 1)[0]) * h, m2 = i + 2 >= n ? 0 : (d - b) / (k(i + 2)[0] - k(i)[0]) * h; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2; };
  const a = k(i - 1)[1], b = k(i)[1], c = k(i + 1)[1], d = k(i + 2)[1]; return Object.fromEntries(Object.keys(b).map(q => [q, f(a[q], b[q], c[q], d[q])]));
}
const STAR = [0, 6, 1.75, .92], FLOWER = [0, 12, 2.3, .85], LACE = [1, 7, 4, 0];
const HIT = [.35, 1.12, 1.86, 2.78], SIT = [.62, .58, .68], DROP = 3.62, LAND = 4.3, VOICE = 5.2, INTRO = 6.8;
const KEYS = [
  [0, cam([-.5, 0, 1.5], 3.1, 33, 30, 34)], [.35, cam([-.3, 0, 1.4], 3.25, 34, 26, 34)], [.95, cam([0, 0, .1], 9.7, 54, 5, 38)], [1.12, cam([0, 0, .1], 9.6, 53.4, 4, 38)], [1.68, cam([0, 0, .2], 8.5, 45, -14, 38)], [1.86, cam([0, 0, .2], 8.45, 44.6, -14.6, 38)],
  [2.52, cam([.1, 0, .3], 8, 41, 13, 39)], [2.78, cam([.1, .1, .3], 7.95, 40.6, 14.4, 39)], [3.2, cam([.1, 1.1, 0], 7.7, 26, 36.4, 41)], [3.62, cam([.1, 1.1, 0], 7.6, 25.4, 37.6, 41)], [4.32, cam([-.6, .05, .5], 8.6, 46, 9, 37)], [4.52, cam([-.56, .05, .49], 8.8, 46.6, 8.4, 36.9)], [5.1, cam([-.42, 0, .43], 11.6, 54, 1.6, 36.2)], [INTRO, P[1].cam]
];
const pitchField = py => [1, 7, 3.5 - 1.6 * py, .0];

const A = {}; // what is drawn this frame
function lights(l) {
  U.uL.value.set(...l.L).normalize(); U.uKey.value.set(...l.key); U.uAmb.value.set(...l.amb); U.uLP.value.set(...l.lp); U.uPool.value.set(...l.pool); U.uSize.value = l.size; U.uFocus.value.x = A.cam.d + l.focus; U.uFocus.value.y = l.coc; U.uFieldAmt.value = l.field;
}
function base(S) {
  U.uTime.value = S.time; U.uP.value = 1; U.uSA.value = U.uSB.value = S.scene; U.uSpread.value = .6; U.uDir.value.set(0, 0, 0, 0); U.uHop.value.set(0, 1, 0, 0); U.uLift.value = 0; U.uFall.value = 0; U.uRate.value = 0; U.uFocus.value.z = 0; U.uFocus.value.w = 0;
  U.uRing.value = 0; U.uTrem.value = 0; U.uReveal.value = 20; U.uHover.value.set(-1, 0, 0, 0); U.uMag.value = 0; U.uSeat.value = 0; U.uUnder.value = 0; U.uFlood.value = 0; W.long = false; U.uSlabE.value.set(0, 0, 1, 0); U.uCrackW.value = 0; U.uJack.value = 0; U.uPillar.value = 0; U.uPouring.value = 0;
}
const hitWave = (t, k = 6) => t < 0 ? 0 : exp(-t * k) * cos(t * 62);

function opening(S) {
  const t = S.t, l = P[1].lit; let c = path(KEYS, t), seg = 0; while (seg < HIT.length && t >= HIT[seg]) seg++;
  A.cam = c; const L = { ...l }, st = 1 / 90; U.uTrem.value = .5 + 1.1 * span(t, 0, HIT[0]);
  let shadow = 0; W.long = true;
  const fine = 1 - smooth(span(t, HIT[0], HIT[0] + .6)); U.uSeat.value = fine; L.size = mix(.026, .0105, fine); L.coc = 6.5 * fine; // the sand is seen from close by first: small grains, only one strip of them sharp
  if (seg === 0) { U.uSA.value = U.uSB.value = 12; }
  else if (seg <= 3) { // a hit, a flight, and then a moment in which nothing moves
    const F = [null, STAR, FLOWER, LACE], t0 = HIT[seg - 1], dur = SIT[seg - 1], p = span(t, t0, t0 + dur);
    U.uSA.value = seg === 1 ? 12 : 10; U.uSB.value = 10; U.uFA.value.set(...(F[seg - 1] || STAR)); U.uFB.value.set(...F[seg]); U.uTrem.value = 1.6; U.uP.value = p; U.uSpread.value = .35; U.uHop.value.set(seg === 1 ? 1.15 : .95, 2, .12, 0); U.uRate.value = 1.35 / dur; U.uFocus.value.z = p < 1 ? st : 0; shadow = p < 1 ? 1 : 0;
    const k = t - t0; U.uRing.value = hitWave(k, 5.5) * (1 - span(k, dur * .7, dur)); U.uRingF.value.set(...F[seg]);
  } else if (t < DROP) { // everything hangs in the air, and its shadow lies on the plate right below it
    U.uSA.value = U.uSB.value = 10; U.uFA.value.set(...LACE); U.uFB.value.set(...LACE); const u = span(t, HIT[3], HIT[3] + .42); U.uLift.value = 2.6 * (1 - pow(1 - u, 3)); U.uHover.value.z = 2.6 * 3 * pow(1 - u, 2) / .42; U.uFocus.value.z = u < 1 ? st : 0; U.uRing.value = hitWave(t - HIT[3], 7) * (1 - span(t, HIT[3] + .3, HIT[3] + .42)); U.uRingF.value.set(...LACE); shadow = 1 + .8 * u; U.uUnder.value = smooth(u); U.uFlood.value = smooth(u); L.coc = 1.2 * u; U.uAir.value = .8;
  } else {
    const p = span(t, DROP, LAND + .12), u = span(t, DROP, LAND); U.uSA.value = 10; U.uFA.value.set(...LACE); U.uP.value = p; U.uSpread.value = .16; U.uFall.value = 1; U.uRate.value = p < 1 ? 1.16 / (LAND + .12 - DROP) : 0; U.uLift.value = 2.6 * (1 - u * u); U.uHover.value.z = u < 1 ? -2.6 * 2 * u / (LAND - DROP) : 0; U.uFocus.value.z = p < 1 ? st : 0; shadow = p < 1 ? mix(1.8, 1, u) : 0; U.uUnder.value = 1 - smooth(u); U.uFlood.value = 1 - smooth(span(t, DROP + .1, LAND)); L.coc = 1.2 * (1 - u);
    const q = t - LAND; U.uRing.value = q > 0 ? exp(-q * 5) * cos(q * 55) * 1.2 * (1 - span(q, .6, 1.2)) : 0; U.uRingF.value.set(0, 6, 1.6, .2);
    if (q > 0) { const s = exp(-q * 7) * .09 * (1 - span(q, .5, 1)); c = A.cam = { ...c, t: [c.t[0] + s * sin(q * 71), c.t[1], c.t[2] + s * sin(q * 57)], roll: s * 9 * sin(q * 49) }; }
  }
  // twenty-five silent years run along the scale; where they end, in 2025, the voice breaks out
  const r = easeOut(span(t, VOICE, VOICE + 1), 2.6); U.uReveal.value = t < VOICE ? 1.4 : mix(1.9, 9.8, r); U.uMag.value = smooth(span(t, VOICE - .05, VOICE + .5)); L.field = smooth(span(t, 5.2, INTRO)); if (t > DROP) { const f = pitchField(S.py); U.uFB.value.set(...f); }
  lights(L); A.shadow = shadow; A.fade = 1; A.exp = 1 + .5 * exp(-pow((t - LAND) * 9, 2)); A.bloom = .09 + .14 * exp(-pow((t - LAND - .05) * 6, 2)) + (t > VOICE ? .12 * exp(-(t - VOICE) * 3.2) * span(t, VOICE, VOICE + .08) * (1 - span(t, 6, INTRO)) : 0);
  D.title.own.uSweep.value = span(t, VOICE + .05, VOICE + .95); D.ruler.own.uSweep.value = .83 * pow(span(t, 4.42, VOICE), 1.35) + .17 * span(t, VOICE, VOICE + .3); D.now.own.uSweep.value = span(t, VOICE - .06, VOICE + .22); D.title.visible = t > VOICE; D.ruler.visible = t > 4.4; D.now.visible = t > VOICE - .06;
}

function put(q, S) {
  U.uReveal.value = q.reveal; U.uMag.value = q.mag; U.uClear.value = q.clear; U.uBurst.value = q.burst; U.uSing.value = q.sing; U.uPour.value = q.pour; U.uGold.value.set(mix(q.goldFrom ?? -4.4, 4.4, q.pour), q.old, q.oldK, q.ends); U.uWait.value = q.pend; U.uCrackW.value = q.crackW; U.uSX.value = q.pillar; U.uAir.value = .6; U.uMir.value = q.mir; U.uJack.value = q.jack; U.uPillar.value = q.pillar; U.uGhost.value = q.ghost;
  D.eight.visible = q.crackW > 0 && q.jag >= 1; D.eight.own.uSweep.value = q.sweep ?? 1;
  U.uSlabX.value.set(...q.sx); U.uSlabE.value.set(q.slab, q.jag, q.out, 0);
  G.tape.visible = q.tape > -12; G.tape.own.uRoll.value = q.tape; G.pipe.pose(q.pipe); G.beam.visible = q.beam > .01; G.beam.own.uOp.value = q.beam * .55;
  CORD.forEach((c, i) => { const w = i > 2; U.uC0.value[i].set(0, .02, .4); U.uC1.value[i].set(c[0], .02, .4); U.uCO.value[i].set(c[1] * (w ? mix(.42, 1, q.pend) : 1), w ? mix(.30, .92, q.pend) : 1, 0, w ? mix(.95, .52, q.pend) : 0); }); // the three on the right end in the air above their sockets
  U.uPX.value.set(PX[0], PX[1], PX[2], PX[3]); U.uPH.value.set(.25 * q.pillar, 2.5 * q.pillar, 5 * q.pillar, 7.5 * q.ghost);
}
/* ---- page turns. q runs 0..1 from the lower page to the higher one; going back plays the same film backwards ---- */
const hop = (h, n, tw, sw = 0) => U.uHop.value.set(h, n, tw, sw), dir = (x, z, w, rad = 0) => U.uDir.value.set(x, z, w, rad);
const TURN = {
  1(q, S, a, b, X) { // the sign is blown away grain by grain, the line stays; tape rolls out under it
    W.long = true; U.uSpread.value = 2; dir(.9, -.45, .93); hop(.9, 1, .4); X.tape = mix(-13, .95, smooth(span(q, .28, .97))); X.mag = 1 - span(q, 0, .4); X.field = 1 - smooth(span(q, 0, .35));
    X.keys = [[0, a], [.5, cam([1.4, 0, .6], 8.2, 40, 14, 38)], [1, b]]; D.title.own.uSweep.value = D.ruler.own.uSweep.value = D.now.own.uSweep.value = 1 - span(q, .0, .42); D.title.visible = D.ruler.visible = D.now.visible = q < .43;
  },
  2(q, S, a, b, X) { // we come down to the plate, and the lying line stands up
    U.uSpread.value = .9; dir(0, -1, .55); hop(.9, 1, .15); X.tape = mix(.95, -13, easeIn(span(q, 0, .5), 1.6)); X.beam = smooth(span(q, .45, 1)); X.sing = mix(.15, b.sing, smooth(span(q, .45, 1)));
    X.keys = [[0, a], [.45, cam([-.6, .3, -.4], 6.4, 26, -14, 36)], [1, b]];
  },
  3(q, S, a, b, X) { // through the curtain
    U.uSpread.value = 1.5; dir(1, .25, .88); hop(.6, 2, .12); X.beam = 1 - span(q, .1, .5); X.pipe = 1 - easeOut(span(q, .32, .74), 2.2);
    X.keys = [[0, a], [.38, cam([-.6, .9, -2.6], 7.2, 17, -16, 38)], [.66, cam([-1.6, .2, -.4], 8.2, 32, -26, 40)], [1, b]];
  },
  4(q, S, a, b, X) { // the pipe bursts
    const h = q - .18; U.uSpread.value = .7; dir(1, 0, .3, 1); hop(h > 0 ? 1.3 : 1.3, 2, .12); U.uP.value = span(q, .16, .86); X.pipe = span(q, .155, .44) * mix(.75, 1, span(q, .155, .44)); W.long = true; X.burst = smoother(span(q, .16, .86));
    U.uRing.value = h > 0 ? exp(-h * 9) * cos(h * 90) * (1 - span(q, .7, 1)) : 0; U.uRingF.value.set(0, 6, 2.2, .1); A.exp = 1 + .55 * exp(-pow(h * 14, 2));
    X.keys = [[0, a], [.2, cam([1.7, .1, .1], 8.4, 40, -20)], [.55, cam([1.6, 0, 0], 9.4, 58, -6)], [1, b]];
  },
  5(q, S, a, b, X) { // the streams stand up and pour into three heaps, from the bottom layer to the top
    W.long = true; U.uSpread.value = 2.4; dir(0, 0, 0); U.uSkew.value = 1; hop(2.2, 1, .08); X.pillar = smooth(span(q, .3, .95)); X.build = q;
    X.keys = [[0, a], [.5, cam([1.6, 1.5, 0], 11, 30, 10, 32)], [1, b]];
  },
  6(q, S, a, b, X) { // the heaps come undone from the top and become cords
    U.uSpread.value = 3; dir(0, 0, 0); U.uSkew.value = -1; hop(.35, 1, .05); W.long = true; X.pillar = 1 - smooth(span(q, .1, .6)); X.unbuild = q; X.jack = smooth(span(q, .12, .5));
    X.keys = [[0, a], [.5, cam([.9, 1.5, .3], 14, 20, -14, 32)], [1, b]];
  },
  7(q, S, a, b, X) { // one hard hit: a figure; then the figure is copied, plate and all
    const h = q - .12, p = span(q, .10, .62); U.uP.value = p; U.uSpread.value = 1.1; dir(0, 0, .8, 1); hop(1.7, 2, .15, .4); U.uRing.value = h > 0 ? exp(-h * 8) * cos(h * 95) * 1.1 * (1 - span(q, .6, 1)) : 0; U.uRingF.value.set(...PLATE); X.jack = 1 - span(q, .1, .3);
    X.slab = smoother(span(q, .14, .66)); const c = smoother(span(q, .64, 1)); X.sx = [mix(0, b.sx[0], c), mix(0, b.sx[1], c)]; A.exp = 1 + .4 * exp(-pow(h * 16, 2));
    X.keys = [[0, a], [.42, cam([0, .3, 0], 9.4, 46, 20)], [.66, cam([0, 0, 0], 9.8, 72, 4)], [1, b]];
  },
  8(q, S, a, b, X) { X.sweep = span(q, .5, .98); // the two plates meet; where they do not fit, gold runs in
    U.uSpread.value = 2.2; dir(0, 1.6, .94); hop(.4, 2, .05); const j = smoother(span(q, 0, .5)); X.jag = min(1, smooth(span(q, .08, .45)) + (q > .449 ? 1 : 0)); X.sx = [mix(a.sx[0], b.sx[0], j), mix(a.sx[1], b.sx[1], j)]; X.out = mix(1, 6, easeIn(span(q, .1, .8), 2)); X.crackW = .075; X.ends = smooth(span(q, .40, .56)); X.pour = smooth(span(q, .42, .98)) * b.pour; X.goldFrom = mix(-7, -4.4, smooth(span(q, .6, 1)));
    X.keys = [[0, a], [.5, cam([.05, 0, .1], 9.4, 70, -38)], [1, b]];
  }
};
function turn(S) {
  const lo = min(S.from, S.scene), hi = max(S.from, S.scene), near = hi - lo === 1, q = S.dir > 0 ? S.p : 1 - S.p;
  const a = state(lo, S), b = state(hi, S), e = smoother(q); W.use(lo, hi); U.uSA.value = lo; U.uSB.value = hi; U.uP.value = q; U.uSkew.value = 0;
  if (lo === 1) { U.uFA.value.set(...pitchField(S.py)); } if (lo === 8) U.uFA.value.set(...PLATE); if (hi === 8) U.uFB.value.set(...PLATE);
  const X = { ...lerp(a, b, e) }, ca = Object.assign(look(S, camOf(lo, S)), a), cb = Object.assign(look(S, camOf(hi, S)), b); a.sx = a.sx; 
  const l = lerp(P[lo].lit, P[hi].lit, e); D.title.visible = D.ruler.visible = D.now.visible = false; A.small = lo > 1 && q > .12 && q < .88;
  if (near) TURN[lo](q, S, ca, cb, X); else { hop(1.4, 2, .3); U.uSpread.value = .5; X.keys = [[0, ca], [1, cb]]; X.pipe = max(X.pipe, .001); }
  const keys = X.keys.map(([t, c]) => [t, { t: c.t, d: c.d, el: c.el, yaw: c.yaw, fov: c.fov, roll: c.roll }]);
  A.cam = path(keys, q); if (X.field !== undefined) l.field = X.field; else l.field = 0;
  const pu = U.uP.value, moving = q > 0 && q < 1; U.uRate.value = moving && pu > 0 && pu < 1 ? (1 + U.uSpread.value) / S.dur * (S.dir) : 0; U.uFocus.value.z = moving ? 1 / 90 : 0;
  put(X, S); l.coc += 1.2 * sin(PI * q); lights(l); A.shadow = max(mix(shade(lo, a, S), shade(hi, b, S), e), sin(PI * q) > 0 ? smooth(min(1, sin(PI * q) * 3)) : 0); A.mirror = mix(mirr(lo), mirr(hi), e); if (lo === 4) { const h = q < .5; U.uHover.value.x = h ? S.user.role : S.user.lang; U.uHover.value.y = abs(1 - 2 * q) * (U.uHover.value.x > -1); } else if (lo === 5) { U.uHover.value.x = S.user.lang; U.uHover.value.y = (1 - e) * (S.user.lang > -1); } else if (hi === 4) { U.uHover.value.x = S.user.role; U.uHover.value.y = e * (S.user.role > -1); } A.bloom = l.bloom; A.exp *= 1 - (near ? [0, 0, 0, 0, 0, .14, .3, .3, .46][lo] : 0) * pow(sin(PI * q), 1.5);
  G.blocks.build((c, j) => { const n = [1, 10, 20][c]; if (X.build !== undefined) return smooth(span(q, .40 + .48 * (j * .25) / 5, .46 + .48 * (j * .25) / 5 + .05)); if (X.unbuild !== undefined) return 1 - smooth(span(q, .01 + .52 * (1 - (j + 1) * .25 / 5), .06 + .52 * (1 - (j + 1) * .25 / 5) + .03)); return hi === 6 ? smooth(span(q, .8, 1)) : lo === 6 ? 1 - smooth(span(q, 0, .2)) : 0; });
}
const mirr = n => n === 3 || n === 6 ? 1 : 0, shade = (n, q, S) => n === 7 ? 1 : n === 6 ? smooth(min(1, 4 * q.ghost * (1 - q.ghost))) : n === 9 && S.scene === 9 && S.settled ? U.uPouring.value : 0;
function camOf(n, S) { const c = P[n].cam; if (n === 6) { const g = ease(S, 'ghost'); return lerp(c, cam([1.2, 4.05, 0], 25.5, 5, -9, 25), g); } if (n === 9) { return c; } return c; }
function still(S) {
  const n = S.scene, q = state(n, S); W.use(n, n); U.uSA.value = U.uSB.value = n; put(q, S); A.cam = look(S, camOf(n, S)); lights(P[n].lit); A.bloom = P[n].lit.bloom; G.blocks.build(() => n === 6 ? 1 : 0);
  D.title.visible = D.ruler.visible = D.now.visible = n === 1; D.title.own.uSweep.value = D.ruler.own.uSweep.value = D.now.own.uSweep.value = 1; A.keep = n === 3 || n === 6 || n === 8 || n === 9;
  if (n === 1) { U.uFB.value.set(...pitchField(S.py)); U.uFA.value.copy(U.uFB.value); } if (n === 8) { U.uFA.value.set(...PLATE); U.uFB.value.set(...PLATE); }
  if (n === 4) U.uHover.value.x = S.user.role; if (n === 5) U.uHover.value.x = S.user.lang; if (n === 4 || n === 5) U.uHover.value.y = U.uHover.value.x > -1 ? 1 : 0; if (n === 9) { const on = S.time - S.user.pourAt; U.uPouring.value = on >= 0 && on < 8 ? 1 : 0; }
  A.shadow = shade(n, q, S); A.mirror = mirr(n);
}
function look(S, c) { // the camera leans a little after the hand, and it breathes
  const k = S.intro ? smooth(span(S.t, LAND, INTRO)) : 1; return { ...c, yaw: c.yaw + k * (S.px * 2.2 + .7 * sin(S.time * .23)), el: c.el + k * (-S.py * 1.4 + .5 * sin(S.time * .31)), d: c.d * (1 + k * .006 * sin(S.time * .4)) };
}
/* ---- words ---- */
let BL = []; const WAIT = [0, 0, .7, .58, .64, .56, .74, .6, .76, .77]; // the words wait until nothing flies through their place
/** Letters are shaken into place the way sand settles: a hop that dies away. */
function words(S) {
  for (const b of BL) {
    let u = 1, out = false; const n = b.scene;
    if (n === S.scene) { if (S.intro && !S.settled) u = span(S.t, 5.3 + b.d * .8, 6.1 + b.d * .8); else if (S.from && !S.settled) { const t0 = min(S.dur - .28, S.dur * (S.dir > 0 ? WAIT[n] : n === 4 ? .84 : n === 8 ? .82 : n === 6 ? .74 : .62) + b.d * .5), l = S.dur - t0; u = clamp((S.t - t0) / max(.25, l * .92)); } }
    else if (n === S.from && !S.settled) { u = 1 - span(S.t, b.d * .12, .34 + b.d * .12); out = true; } else continue;
    if (b.cs) b.cs.forEach((c, i) => { const m = b.cs.length, v = clamp(u * (1 + .5) - i / m * .5), y = out ? (1 - v) * (1 - v) * -26 : -Math.abs(sin(v * PI * 2)) * (1 - v) * 34; css(c, out ? v : smooth(v * 2.4), v >= 1 ? '' : `translate3d(0,${y.toFixed(2)}px,0) rotate(${((1 - v) * (out ? 7 : 5) * sin(i * 2.4)).toFixed(2)}deg)`); });
    else css(b.el, out ? u : smooth(u), u >= 1 ? '' : `translate3d(0,${((1 - smooth(u)) * (out ? -8 : 10)).toFixed(2)}px,0)`);
  }
}
const proj = (x, y, z) => { const v = proj.v || (proj.v = new THREE.Vector3()); v.set(x, y, z).project(W.cam); return [(v.x * .5 + .5) * 1280, (.5 - v.y * .5) * 720]; };
function pins(S) { // labels that hang on things in the picture
  for (const p of PIN) { if (p.scene !== S.scene && !(p.scene === S.from && !S.settled)) continue; const [x, y] = proj(...p.at(S)); const k = x.toFixed(1) + ',' + y.toFixed(1); if (p.k !== k) { p.k = k; p.el.style.left = (x + p.dx).toFixed(1) + 'px'; p.el.style.top = (y + p.dy).toFixed(1) + 'px'; } }
}
const PIN = [];
let AU = null; // off until the button is pressed: one soft tone whose height is the height of the pointer
function sound(S) { if (!AU) return; const on = AU.on && S.scene === 1 && S.active, t = AU.c.currentTime, f = 110 * Math.pow(2, 1.4 - S.py * 1.6), v = on ? .035 + min(.09, abs(S.py - (AU.py ?? S.py)) * 6) : 0; AU.py = S.py; AU.o.forEach((o, i) => o.frequency.setTargetAtTime(f * [1, 2.01, 3.02][i], t, .06)); AU.g.gain.setTargetAtTime(v, t, .12); }
function hands(S) {
  $('#snd').addEventListener('click', e => { e.stopPropagation(); if (!AU) { const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.gain.value = 0; g.connect(c.destination); const o = [1, .35, .16].map((k, i) => { const n = c.createOscillator(), q = c.createGain(); q.gain.value = k; n.type = 'sine'; n.connect(q); q.connect(g); n.start(); return n; }); AU = { c, g, o, on: false }; } AU.on = !AU.on; AU.c.resume(); $('#snd').textContent = AU.on ? '소리 끄기' : '소리 켜기'; }); // buttons and handles
  const press = (sel, f) => document.querySelectorAll(sel).forEach((e, i) => e.addEventListener('click', ev => { ev.stopPropagation(); f(i, e); S.touch(); }));
  const tr = $('#noise'); let on = false; const set = e => { S.user.clear = clamp((e.clientX - tr.getBoundingClientRect().left) / tr.getBoundingClientRect().width); S.touch(); };
  tr.addEventListener('pointerdown', e => { on = true; tr.setPointerCapture(e.pointerId); set(e); }); tr.addEventListener('pointermove', e => { if (on) set(e); }); tr.addEventListener('pointerup', () => { on = false; }); tr.addEventListener('pointercancel', () => { on = false; });
  press('.role', i => { S.user.role = S.user.role === i ? -1 : i; }); press('.lang', i => { S.user.lang = S.user.lang === i ? -1 : i; });
  press('#ghost', () => flip(S, 'ghost', S.user.ghost ? 0 : 1)); press('.era', i => flip(S, 'era', i));
  press('.pick', i => { if (!S.user.pick) flip(S, 'pick', i + 1); }); press('#again', () => flip(S, 'pick', 0)); press('#pour', () => { const on = S.time - S.user.pourAt; S.user.pourOld = on >= 0 && on < 8 ? -4.4 + 1.1 * on : 4.4; S.user.pourAt = S.time; });
}
function marks(S) { // what the DOM shows of S.user
  const u = S.user, n = S.scene, at = k => n === k || S.from === k; const flag = (sel, f) => document.querySelectorAll(sel).forEach((e, i) => { const v = f(i) ? '1' : '0'; if (e.dataset.on !== v) e.dataset.on = v; });
  if (at(2)) { const k = (u.clear * 100).toFixed(1); if (marks.c !== k) { marks.c = k; $('#noise i').style.transform = `translateX(${(u.clear * 300).toFixed(1)}px)`; $('#noise b').style.transform = `scaleX(${u.clear.toFixed(3)})`; } }
  if (at(4)) flag('.role', i => u.role === i); if (at(5)) flag('.lang', i => u.lang === i);
  if (at(6)) { flag('#ghost', () => u.ghost); css('#gl4>div', ease(S, 'ghost')); $('#ghost').firstChild.data !== (u.ghost ? '330억 달러 치우기' : '보도된 330억 달러 겹쳐 보기') && ($('#ghost').firstChild.data = u.ghost ? '330억 달러 치우기' : '보도된 330억 달러 겹쳐 보기'); }
  if (at(7)) { flag('.era', i => u.era === i); const k = ease(S, 'era'); css('#e0', 1 - clamp(k * 2)); css('#e1', clamp(k * 2 - 1)); document.querySelectorAll('.j').forEach((e, i) => css(e.firstElementChild, i < 3 ? 1 : mix(.72, 1, k))); }
  if (at(8)) { const k = ease(S, 'pick'); css('#ask>div', 1 - span(k, 0, .5)); css('#ans>div', span(k, .5, 1)); $('#ask').style.pointerEvents = k > .5 ? 'none' : ''; $('#ans').style.visibility = k > .5 && at(8) && S.scene === 8 ? '' : 'hidden'; }
  if (at(9)) { const on = S.time - u.pourAt, run = on >= 0 && on < 9.4, tx = run ? `${min(8, on).toFixed(1)}초` : '누르면 8초가 흐른다'; if ($('#pour').firstChild.data !== tx) $('#pour').firstChild.data = tx; }
}

createStage({
  slug: 'elevenlabs8s', total: 9, intro: INTRO, enter: { default: 2.2, 2: 2.5, 3: 2.6, 4: 2.5, 5: 2.1, 6: 2.7, 7: 2.4, 8: 2.8, 9: 2.8 },
  user: { clear: 1, role: -1, lang: -1, ghost: 0, ghostAt: -99, era: 0, eraAt: -99, pick: 0, pickAt: -99, pourAt: -99, pourOld: 4.4 },
  init(S) {
    W = new World($('#gl')); const h = heap('8초', { font: 'Title', x0: -5.75, x1: 2.02, z: 1.27 });
    HM[1] = h.most;
    if (!S.page || S.page < 3) { const tx = new THREE.DataTexture(h.half(), h.W, h.H, THREE.RedFormat, THREE.HalfFloatType); tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.needsUpdate = true; U.t8.value = tx; }
    const T = targets(h.pick, S.page || 9); W.buffers(T.p, T.R); // the page of one slide on a Mac ends with its own scene
    const here = (...p) => !S.page || p.includes(S.page); D.title = decal({ on: here(1, 2), x: 4.05, z: -1.12, w: 4.5, h: 2.9, px: 250, draw(g, w, h, px) { g.font = `900 ${1.19 * px}px Title`; g.letterSpacing = `${-.05 * px}px`; g.textBaseline = 'alphabetic'; g.fillText('25년을', .06 * px, 1.12 * px); g.fillText('되돌렸다', .06 * px, 2.46 * px); } });
    D.ruler = decal({ on: here(1, 2), x: -1.7, z: 2.42, w: 9.2, h: .92, px: 200, color: '#D9BE8A', draw(g, w, h, px) { const x = i => (.55 + i * 7.67 / 25) * px; g.fillRect(x(0), .1 * px, x(25) - x(0), 2.4); for (let i = 0; i <= 25; i++) { const b = i % 5 === 0; g.fillRect(x(i) - (b ? 2 : 1.2), .1 * px, b ? 4 : 2.4, (b ? .27 : .15) * px); } g.font = `${.235 * px}px Text`; g.textAlign = 'center'; g.textBaseline = 'top'; for (let i = 0; i < 25; i += 5) g.fillText(2000 + i + (i ? '' : '년'), x(i), .47 * px); } });
    D.now = decal({ on: here(1, 2), x: 1.92, z: 2.2, w: 1.5, h: 1.6, px: 220, color: '#FF5E9F', gain: 1.5, draw(g, w, h, px) { g.fillRect(.75 * px - 3, .06 * px, 6, .82 * px); g.font = `${.29 * px}px Text`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('2025년', .75 * px, .94 * px); } }); // the last mark of the scale is where the voice begins
    D.eight = decal({ on: here(9), x: -1.4, z: 0, w: 9.6, h: .62, px: 170, rot: -PI / 2, color: '#D9BE8A', draw(g, w, h, px) { const x = i => (.4 + i * 1.1) * px; g.fillRect(x(0), .08 * px, x(8) - x(0), 2.6); for (let i = 0; i <= 80; i++) { const b = i % 10 === 0; g.fillRect(x(i / 10) - (b ? 2 : 1), .08 * px, b ? 4 : 2, (b ? .22 : .1) * px); } g.font = `${.2 * px}px Text`; g.textAlign = 'center'; g.textBaseline = 'top'; for (let i = 0; i <= 8; i++) g.fillText(i + '초', x(i), .37 * px); } });
    G.tape = tape(); G.pipe = pipe(); G.blocks = blocks(); G.beam = beam(); G.beam.position.set(0, 3.6, -3.4); G.beam.scale.set(13, 8.4, 1);
    for (const k in D) W.scene.add(D[k]); for (const k in G) W.scene.add(G[k]); show = sceneBlocks($('#stage'));
    BL = [...document.querySelectorAll('section')].flatMap(s => [...s.querySelectorAll('[data-in]')].map(el => ({ el, scene: +s.dataset.scene, d: +el.dataset.in, cs: /^H[12]$/.test(el.tagName) ? split(el) : null })));
    document.querySelectorAll('[data-pin]').forEach(el => { const [x, y, z, dx, dy] = el.dataset.pin.split(',').map(Number); PIN.push({ el, scene: +el.closest('section').dataset.scene, at: () => [x, y, z], dx, dy }); });
    hands(S);
  },
  resize(S) { if (W) W.size(S.res); },
  draw(S) {
    show(S); base(S); A.shadow = 0; A.small = A.keep = false; A.mirror = 0; A.fade = 1; A.exp = 1; A.bloom = .09;
    if (S.intro && !S.settled) { put(state(1, S), S); G.blocks.build(() => 0); W.use(1, 1); opening(S); A.cam = look(S, A.cam); } else if (S.settled) still(S); else turn(S);
    W.view(A.cam); words(S); sound(S); pins(S); marks(S);
    W.render({ shadow: A.shadow, mirror: A.mirror, fade: A.fade, exp: A.exp, bloom: A.bloom, small: A.small, keep: A.keep });
  }
});
