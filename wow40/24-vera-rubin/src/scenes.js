/* scenes.js : what the nine plates show, and how one turns into the next. All of it is a function of S. */
import { clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, hash } from './stage.js';
const PI = Math.PI;
export const base = () => ({
  camA: [640, 360, 400, .3], rotA: [1, 0, 0, 0], camB: [640, 360, 400, .3], rotB: [1, 0, 0, 0], modeA: 0, modeB: 0, morph: 0, swirl: [640, 360, 0, 0],
  star: 1, dif: [0, 0, 0, 0], off: [0, .6, 1, 0], gridL: 0, fld: 1, fldO: [0, 0], trail: [0, 0, 1.4, 0], trailN: 2600, dgt: 0, rate: 10, count: .07, lineY: 300, pull: [640, 0, 120, 0],
  core: .16, inv: 0, flash: 0, wet: 0, grid: 0, cinv: 0, winA: 0, win: [0, 0, 1, 1], C0: [0, 0, 1, 0], C1: [0, 0, 1, 0], C2: [0, 0, 1, 0], C3: [0, 0, 1, 0], rimA: 0, M0: [0, 0, 0, 300], M1: [0, 0, 0, 300], halo: [640, 360, 300, 0], haloC: [0, 0, 0, 0],
  plate: [0, 0, 0, 0], edge: 1, dev: [9, 0, 0, 0], lightK: 1, fade: [640, 360, 100, 100], fadeA: 0, clrK: .23,
  textA: 0, taX: [0, 0, 0, 1], taP: [640, 360, 0, 0], taR: [1, 0], textB: 0, tbX: [0, 0, 0, 1], tbP: [640, 360, 0, 0], tbR: [0, 0], live: 0, liveOf: 0,
  leaf: [0, .42, 1], spill: [0, 0, 0, 0], ghost: 0, hl: [0, 0], pen: {}
});
/** blend of two states; texts, modes and live words are looked after by the page turns */
function mixP(a, b, e) { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = typeof x === 'number' ? (typeof y === 'number' ? mix(x, y, e) : x) : Array.isArray(x) ? x.map((v, i) => mix(v, y[i], e)) : x; } for (const k of ['textA', 'textB', 'modeA', 'modeB', 'liveOf', 'trailN']) o[k] = a[k]; o.pen = {}; return o; }
const spinOf = S => -.004 * S.time;
export const proj = (cam, rot, r, th, z = 0) => { const ci = Math.cos(rot[0]), si = Math.sin(rot[0]), cp = Math.cos(rot[1]), sp = Math.sin(rot[1]); th += rot[2]; const x = r * Math.cos(th), y = r * Math.sin(th), v = y * ci - z * si, w = 1 + cam[3] * (y * si + z * ci), a = x / w, b = v / w; return [cam[0] + cam[2] * (a * cp - b * sp), cam[1] + cam[2] * (a * sp + b * cp)]; };
/** a value the visitor switches: it glides, and is simply there in a still */
function glide(S, key, to, rate = 3.2) { const u = S.user; if (S.still || !S.active || u[key] === undefined) return u[key] = to; const k = 1 - Math.exp(-S.dt * rate); u[key] += (to - u[key]) * k; if (Math.abs(to - u[key]) < .0015) u[key] = to; return u[key]; }

/* ------------------------------------------------ the nine plates */
export const HERO = { cam: [850, 268, 760, .33], rot: [1, -.42, 0, 0] };
export const M31 = { cam: [150, 530, 760, .08], rot: [1.425, 0, 0, 0], kpc: 38 };      // 38 px = 1 kpc along the disc
export const DOOR = { x0: 800, x1: 1010, y0: 80, y1: 620 }, DC = [905, 350];
/** the night that falls out of the door on the floor: the free lower corner of the leaf bounds it */
const spill = (phi, amt, z = 1) => { const k = 1 - .35 * Math.sin(phi), x = 640 + (DOOR.x1 - (DOOR.x1 - DOOR.x0) * Math.cos(phi) - 640) / k, y = 383 + (DOOR.y1 - 383) / k; return [DC[0] + (x - DC[0]) * z, DC[1] + (y - DC[1]) * z, amt, .62]; };
export const HALO = [868, 360, 336], GAL_R = 336 * Math.sqrt(.15);
function mass(S, ax, ay, th, hand) { const m = smooth(clamp(Math.hypot(S.px, S.py) * 5)); return [mix(ax, S.x, m), mix(ay, S.y, m), mix(th, hand, m), 240]; }

const SC = {
  1(S, P) {
    P.camA = [...HERO.cam]; P.rotA = [1, -.42, spinOf(S), 0]; P.trail = [.16, .62, 1.2, 0]; P.fldO = [Math.sin(S.time * .05) * 6, Math.cos(S.time * .04) * 5];
    P.M0 = mass(S, 470 + 190 * Math.sin(S.time * .16 + .35), 508 + 12 * Math.sin(S.time * .23), 36, 61); P.core = 1.35; P.dif[0] = .42; P.star = .8; P.pen = { mark: 1 };
    P.fade = [420, 520, 520, 190]; P.fadeA = .55;
  },
  2(S, P) {
    P.fldO = [260,-120]; 
    P.camA = [...M31.cam]; P.rotA = [M31.rot[0], 0, spinOf(S), 0]; P.dif[0] = .62; P.star = .40; P.fld = .45; P.trail = [.10, .4, 1.1, 0]; P.plate = [640, -200, 0, 0];
    P.pen = { obs: 1, r: S.user.r ?? 18 }; P.fade = [560, 290, 800, 125]; P.fadeA = .85; P.live = 1; P.liveOf = 2; P.clrK = .07;
  },
  3(S, P) {
    P.fldO = [-180,240]; 
    const o = glide(S, 'doorV', S.user.door ?? .42, 7), phi = mix(.12, 1.30, o);
    P.camA = [DC[0], DC[1], 158, .25]; P.rotA = [mix(1.25, .75, o), mix(-1.2, -.6, o), spinOf(S), 0]; P.dif[0] = .5; P.star = .34; P.fld = .8; P.win = [DOOR.x0, DOOR.y0, DOOR.x1, DOOR.y1]; P.winA = 1; P.plate = [180, 380, .02, 0]; P.trail = [.2, .5, .9, 0];
    P.leaf = [1, phi, 1]; P.spill = spill(phi, 1); P.pen = { floor: 1 }; P.live = smooth(span(o, .55, .85)); P.liveOf = 3;
  },
  4(S, P) {
    const s = glide(S, 'stackV', S.user.stack ? 1 : 0);
    P.modeA = P.modeB = 1; P.camA = [640, 360, 100, mix(1, .28, s)]; P.rotA = [1, 0, 0, 0]; P.gridL = mix(.75, .07, s); P.star = mix(1, .14, s); P.fld = 0; P.grid = 1 - .45 * s; P.plate = [-300, 100, 0, 0]; P.trail = [0, 0, 1, 0]; P.edge = .25;
    P.pen = { curves: 1, stack: s }; P.live = smooth(Math.abs(s - .5) * 2.4); P.pen.shown = s; P.liveOf = 4;
  },
  5(S, P) {
    P.fldO = [-420, -260]; P.fade = [170, 400, 330, 330]; P.fadeA = .9; 
    const o0 = glide(S, 'offV', S.user.off ? 1 : 0, 1.5), t5 = S.still || !S.settled || S.scene !== 5 || S.user.hand5 ? 0 : S.t - S.dur, o = S.user.o5 = Math.max(o0, smooth(span(t5, .5, 1.5)) * (1 - smooth(span(t5, 2.3, 3.4)))); // it goes out once by itself
    P.camA = [HALO[0], HALO[1], 90, .1]; P.rotA = [.42, -.5, spinOf(S) * 1, 0]; P.dif[0] = .55; P.star = .20 + .34 * smooth(o); P.off = [easeOut(o, 1.6), .62, 3.6, 0]; P.trail = [.22, .7 * smooth(span(o, 0, .3)) + .001, 1.2, 0]; P.trailN = 7000; P.fld = .85; P.halo = [...HALO, 1 - smooth(span(o, 0, .45))]; P.haloC = [GAL_R, 1, 0, 0]; P.hl = [.73, 0]; P.plate = [420, 260, 0, 0];
    P.pen = { sw: 1, off: o, ring: 1 }; P.live = 1; P.liveOf = 5;
  },
  6(S, P) {
    P.fldO = [520,330]; 
    const d = S.user.name ?? 0; P.modeA = P.modeB = 2; P.inv = 1; P.star = .62; P.fld = .75; P.dgt = glide(S, 'nameV', d, 8); P.plate = [900, -120, 0, 0]; P.star = mix(.62, .36, P.dgt); P.live = smooth(Math.abs(P.dgt - .5) * 2.6); P.liveOf = 6; P.edge = .5;
  },
  7(S, P) {
    P.fldO = [760,-420]; 
    P.modeA = P.modeB = 3; P.camA = [640, 372, 250, 0]; P.rotA = [0, 0, S.time * .05, 0]; P.C0 = [640 - 20000, 372, 20000, 1]; P.star = 1; P.fld = .13; P.rate = glide(S, 'rateV', S.user.rate ?? 10, 9); P.trail = [.05, .55, 1, 0]; P.trailN = 5200; P.plate = [-560, 300, 0, 0];
    P.fade = [150, 640, 330, 100]; P.fadeA = .85; P.pen = { split: 1 }; P.live = 1; P.liveOf = 7;
  },
  8(S, P) {
    const t = S.time, n = glide(S, 'nightV', S.user.night ?? 0, 8), mx = S.px * 26, my = S.py * 18;
    P.modeA = P.modeB = 4; P.camA = [640, 360, 0, 0]; P.rotA = [0, 0, -.006 * t, 0]; P.fld = 0; P.count = mix(4000, 35000, n) / 144800 / .3787; P.star = 1.15;
    P.C0 = [858 + 22 * Math.sin(t * .11) + mx, 318 + 12 * Math.cos(t * .13) + my, 236, 1]; P.C1 = [1134 + 14 * Math.sin(t * .12 + 2) + mx * .6, 566 + 8 * Math.cos(t * .1) + my * .6, 112, 1]; P.C2 = [560 + 14 * Math.sin(t * .09 + 4) + mx * .4, 520 + 10 * Math.cos(t * .12 + 1) + my * .4, 88, 1]; P.rimA = 1; P.plate = [260, 520, 0, 0];
    P.clrK = .06; P.live = 1; P.liveOf = 8;
  },
  9(S, P) {
    const u = S.user; let pull = u.pull || 0; if (!S.still && S.active) { const v = u.pullV || 0; if (S.down && S.scene === 9 && S.settled) { u.pull = pull = pull + (clamp((S.y - 280) * .6, -110, 82) - pull) * Math.min(1, S.dt * 9); u.pullX = S.x; u.pullV = 0; } else { let a = v + (-pull * 150 - v * 7) * S.dt; pull += a * S.dt; if (Math.abs(pull) < .05 && Math.abs(a) < .5) { pull = 0; a = 0; } u.pull = pull; u.pullV = a; } }
    P.fldO = [-640,420]; P.modeA = P.modeB = 5; P.lineY = 262; P.star = .9; P.fld = .16; P.pull = [u.pullX ?? 640, pull, 210, 0]; P.trail = [.9, .5, 1, 0]; P.plate = [-200, -300, 0, 0]; P.pen = { fall: 1 }; P.live = 1; P.liveOf = 9;
  }
};
export function sceneP(S, n) { const P = base(); SC[n](S, P); P.textA = n; P.camB = P.camA; P.rotB = P.rotA; if (S.user.P) Object.assign(P, S.user.P); return P; }

/* ------------------------------------------------ the page turns. u = 0: page a, u = 1: page b (backwards the film runs back) */
const E = (u, a, b, k = 2) => easeInOut(span(u, a, b), k);
const lens = (c, th, r) => [c[0], c[1], th, r];
const TURN = {
  '1>2'(S, u, A, B, P) {                                 // the mass swallows the title while the disc lies down
    const e = E(u, .05, .88, 2.6); P.camA = A.camA.map((v, i) => mix(v, B.camA[i], e)); P.rotA = [mix(A.rotA[0], B.rotA[0], E(u, .1, .85)), mix(-.42, 0, e) - .9 * Math.sin(PI * e) * .6, A.rotA[2], 0];
    const g = Math.sin(PI * span(u, 0, .62)); P.M0 = [mix(A.M0[0], 470, E(u, 0, .25)), mix(A.M0[1], 520, E(u, 0, .25)), A.M0[2] * (1 - span(u, 0, .3)) + 210 * g, mix(240, 620, E(u, 0, .3))]; P.core = mix(A.core, .12, E(u, 0, .3));
    P.taP = [470, 520, 2.6 * easeIn(span(u, .05, .5), 2), 0]; P.taX = [0, 0, 0, mix(1, .02, easeIn(span(u, .08, .5), 2.2))]; P.taR = [1, span(u, .38, .52)];
    P.trail = [mix(.16, .10, e) + .4 * Math.sin(PI * e), .6, 1.2, 0]; P.fadeA = mix(A.fadeA, 0, E(u, 0, .3)); if (u > .5) { P.fade = B.fade; P.fadeA = mix(0, B.fadeA, E(u, .55, .95)); }
    P.pen = { mark: 1 - easeIn(span(u, 0, .2)), obs: span(u, .5, 1), r: B.pen.r }; P.tbR = [span(u, .5, 1), 0];
  },
  '2>3'(S, u, A, B, P) {                                 // the disc turns its edge to us and becomes the gap of a door
    const T = { cam: [DOOR.x0 + 5, DC[1], 176, .02], rot: [1.5707, -PI / 2, A.rotA[2], 0] }, e = E(u, .04, .52, 2.4), f = E(u, .60, 1, 2);
    P.camA = A.camA.map((v, i) => mix(mix(v, T.cam[i], e), B.camA[i], f)); P.rotA = [mix(mix(A.rotA[0], T.rot[0], E(u, .15, .5)), B.rotA[0], f), mix(mix(0, T.rot[1], E(u, .06, .5, 2.2)), B.rotA[1], f), A.rotA[2], 0];
    P.win = B.win; P.winA = E(u, .5, .58); P.dif[0] = mix(A.dif[0], .5, e) + .5 * Math.sin(PI * span(u, .3, .75)); P.star = mix(A.star, .34, e); P.fld = mix(A.fld, B.fld, E(u, .5, .56)) * (1 - Math.sin(PI * span(u, .44, .62)) * .9);
    P.taP = [805, DC[1], 0, 0]; P.taX = [0, 0, mix(0, -PI / 2, E(u, .06, .5, 2.2)), mix(1, .06, E(u, .06, .5, 2.2))]; P.taR = [1, span(u, .10, .36)];
    P.leaf = [E(u, .48, .74), mix(0, B.leaf[1], E(u, .62, 1)), 1]; P.spill = spill(P.leaf[1], E(u, .70, 1)); P.pen = { obs: 1 - span(u, 0, .22), r: A.pen.r, floor: E(u, .5, .85) }; P.tbR = [span(u, .5, 1), 0];
  },
  '3>4'(S, u, A, B, P) {                                 // through the door. The sky inside breaks up into 21 plates, each is developed in its own time
    const o = E(u, 0, .26), z = Math.exp(easeIn(span(u, .08, .50), 1.7) * 2.6), cx = DC[0], cy = DC[1], X = (v, c) => c + (v - c) * z; P.leaf = [u < .5 ? 1 : 0, mix(A.leaf[1], 1.42, o), z];
    P.win = [X(DOOR.x0, cx), X(DOOR.y0, cy), X(DOOR.x1, cx), X(DOOR.y1, cy)]; P.winA = u < .5 ? 1 : 0; P.inv = 0; P.cinv = u < .5 ? 0 : 1 - span(u, .56, .97);
    P.spill = u < .5 ? spill(P.leaf[1], 1, z) : [0, 0, 0, 0]; P.camA = [mix(DC[0], 640, E(u, .1, .5)), mix(DC[1], 360, E(u, .1, .5)), A.camA[2] * mix(1, 2.6, E(u, .06, .5)), .25]; P.rotA = [mix(A.rotA[0], .5, o), A.rotA[1], A.rotA[2], 0];
    P.camB = B.camA; P.rotB = B.rotA; P.modeB = 1; P.morph = span(u, .30, .86); P.swirl = [640, 360, 1.7, .1]; P.dif = [A.dif[0] * (1 - E(u, .3, .6)), 0, 0, 0]; P.gridL = B.gridL * E(u, .74, .97); P.star = mix(.34, 1, E(u, .1, .7)); P.trail = [.24, .6 * Math.sin(PI * span(u, .1, .9)), 1, 0];
    P.grid = E(u, .5, .72); P.taP = [cx, cy, 0, 0]; P.taX = [0, 0, 0, z]; P.taR = [1, span(u, .16, .34)]; P.pen = { floor: 1 - span(u, 0, .07), curves: span(u, .74, 1), stack: B.pen.stack }; P.tbR = [span(u, .62, 1), 0]; P.fld = u < .5 ? .8 : mix(.8, B.fld, E(u, .5, .9));
  },
  '4>5'(S, u, A, B, P) {                                 // 21 galaxies wind into one
    P.modeB = 0; P.camB = B.camA; P.rotB = B.rotA; P.morph = span(u, .06, .84); P.swirl = [HALO[0], HALO[1], 3.6, .02]; P.gridL = A.gridL * (1 - E(u, .04, .3)); P.dif = [0, B.dif[0] * E(u, .30, .80, 1.6), 0, 0]; P.star = mix(1, B.star, E(u, .55, 1)) + .9 * Math.sin(PI * span(u, .10, .80)); P.haloC = [GAL_R * E(u, .42, 1, 2.4), 1, 0, 0]; P.hl = B.hl; P.fld = mix(A.fld, B.fld, E(u, .55, 1)); P.trail = [.3, .75 * Math.sin(PI * span(u, .02, .98)) + B.trail[1] * u, 1.1, 0]; P.trailN = 5000; if (u > .99) P.trail = B.trail;
    P.grid = 1 - E(u, 0, .34); P.off = B.off; const h = E(u, .42, 1, 2.4); P.halo = [HALO[0], HALO[1], HALO[2] * h, B.halo[3] * Math.min(1, h * 4)];
    P.taP = [HALO[0], HALO[1], 2.2 * easeIn(span(u, 0, .5)), 0]; P.taR = [1, span(u, .02, .42)]; P.pen = { curves: 1 - span(u, 0, .28), stack: A.pen.stack, ring: span(u, .75, 1), sw: span(u, .7, 1), off: B.pen.off }; P.tbR = [span(u, .5, 1), 0];
  },
  '5>6'(S, u, A, B, P) {                                 // the blue spreads and turns into night; the stars let go and stand as numbers
    const h = easeIn(span(u, 0, .62), 1.7), n = easeIn(span(u, .10, .74), 1.7); P.halo = [HALO[0], HALO[1], mix(HALO[2], 1500, h), Math.max(A.halo[3], E(u, 0, .12))]; P.haloC = [GAL_R, 1 - E(u, 0, .16), 0, 0]; P.hl = [A.hl[0] * (1 - E(u, 0, .2)), 0]; P.fld = mix(A.fld, B.fld, u); P.C0 = [HALO[0], HALO[1], mix(0, 1500, n), u > .1 && u < 1 ? 1 : 0]; P.inv = 0; if (u > .75) { P.inv = 1; P.halo[3] = 0; }
    P.modeB = 2; P.morph = span(u, .14, .94); P.swirl = [HALO[0] - 100, HALO[1], -2.2, -.35]; P.dif = [A.dif[0] * (1 - E(u, .1, .5)), 0, 0, 0]; P.star = mix(A.star, B.star, E(u, .1, .7)); P.off = A.off; P.trail = [.25, .55 * Math.sin(PI * span(u, .05, .9)) + A.trail[1] * (1 - u), 1.1, 0]; P.trailN = 5000;
    P.taR = [1, span(u, 0, .32)]; P.pen = { ring: 1 - span(u, 0, .15), sw: 1 - span(u, 0, .2), off: A.pen.off }; P.tbR = [span(u, .55, 1), 0];
  },
  '6>7'(S, u, A, B, P) {                                 // the numbers are drawn into a turning ring, and half of the night is developed
    const e = E(u, .16, .90, 2.4); P.inv = u > .02 ? 0 : 1; P.C0 = [mix(1320, 640, e) - 20000, 372, 20000, u > .02 ? 1 : 0]; if (u <= .02) P.C0[3] = 0;
    P.modeB = 3; P.camB = B.camA; P.rotB = B.rotA; P.morph = span(u, .04, .92); P.swirl = [640, 372, 3.4, .22]; P.star = mix(A.star, 1, E(u, .3, .9)); P.trail = [.18, .6 * Math.sin(PI * span(u, 0, 1)) + .55 * u, 1, 0]; P.trailN = 5200; if (u > .97) P.trail = [mix(.18, .05, span(u, .97, 1)), P.trail[1], 1, 0];
    P.taP = [640, 372, 3 * easeIn(span(u, 0, .45)), 0]; P.taX = [0, 0, 0, mix(1, .1, easeIn(span(u, .04, .45)))]; P.taR = [1, span(u, .2, .42)]; P.pen = { split: span(u, .7, 1) }; P.tbR = [span(u, .5, 1), 0];
  },
  '7>8'(S, u, A, B, P) {                                 // the straight edge of the night rolls up into a round mirror, and the mirror into three
    const e = E(u, .02, .72, 2), r = Math.exp(mix(Math.log(20000), Math.log(B.C0[2]), Math.pow(e, .62))), xe = mix(640, B.C0[0] + B.C0[2], e); P.C0 = [xe - r, mix(372, B.C0[1], e), r, 1];
    for (const [k, a] of [['C1', .50], ['C2', .58]]) { const f = E(u, a, a + .40, 2); P[k] = [mix(P.C0[0], B[k][0], f), mix(P.C0[1], B[k][1], f), mix(B[k][2] * .4, B[k][2], f), u > a ? 1 : 0]; }
    P.rimA = E(u, .55, .95); P.modeB = 4; P.camB = B.camA; P.rotB = B.rotA; P.morph = span(u, .0, .85); P.swirl = [640, 372, -1.5, -.25]; P.star = mix(1, B.star, u); P.trail = [mix(.05, .4, E(u, 0, .4)), .55 * (1 - u) + .4 * Math.sin(PI * u), 1, 0]; P.trailN = 5200; P.count = B.count;
    P.taP = [640, 372, 0, 0]; P.taR = [1, span(u, 0, .34)]; P.tbR = [span(u, .5, 1), 0]; P.pen = { split: 1 - span(u, 0, .15) };
  },
  '8>9'(S, u, A, B, P) {                                 // the whole sky turns, and its tracks are pulled out into one line
    const f = E(u, .05, .55), tip = E(u, .16, .80, 1.7); for (const k of ['C0', 'C1', 'C2']) P[k] = [A[k][0] + 40 * f, mix(A[k][1], 262, f), A[k][2] * (1 - f), f < .995 ? 1 : 0]; P.rimA = 1 - E(u, .3, .55); P.count = mix(A.count, 1, E(u, .1, .4)); P.modeB = 5; P.morph = span(u, .60, .97); P.swirl = [640, 300, 0, 0]; P.lineY = B.lineY; P.camA = [640, mix(360, B.lineY, E(u, .1, .55)), 0, 0]; P.rotA = [PI / 2 * tip, 0, A.rotA[2] - 1.7 * easeIn(span(u, 0, .8), 1.6), 0]; P.star = mix(A.star, B.star, E(u, 0, .5)) * mix(1, .5, Math.sin(PI * span(u, .1, .75)));
    P.trail = [mix(.02, 1.5, E(u, 0, .35)) * mix(1, .6, E(u, .6, 1)), .55 * smooth(span(u, 0, .2)) * mix(1, .909, u), 1, 0]; if (u >= 1) P.trail = B.trail; P.trailN = Math.round(mix(6200, 2600, span(u, .5, 1)));
    P.taP = [640, 360, 0, 0]; P.taX = [0, 0, .5 * easeIn(span(u, 0, .4)), 1]; P.taR = [1, span(u, .02, .36)]; P.pen = { fall: span(u, .74, 1) }; P.tbR = [span(u, .74, 1), 0];
  }
};
export function turn(S, a, b, u) {
  const A = sceneP(S, a), B = sceneP(S, b); if (u <= 0) return A; if (u >= 1) return B;
  const e = E(u, 0, 1), P = mixP(A, B, e); P.textA = a; P.textB = b; P.tbX = [0, 0, 0, 1]; P.modeA = A.modeA; P.modeB = B.modeA; P.camA = A.camA; P.rotA = A.rotA; P.camB = B.camA; P.rotB = B.rotA; P.taR = [1, span(u, 0, .4)]; P.tbR = [span(u, .5, 1), 0];
  const la = A.live * (1 - span(u, 0, .22)), lb = B.live * span(u, .74, 1); P.liveOf = u < .5 ? A.liveOf : B.liveOf; P.live = u < .5 ? la : lb;
  const f = TURN[a + '>' + b];
  if (f) f(S, u, A, B, P);
  else { P.morph = u; P.dif = [A.dif[0] * (1 - e), B.dif[0] * e, 0, 0]; P.swirl = [640, 360, 2, 0]; P.leaf = u < .5 ? A.leaf : B.leaf; P.leaf = [P.leaf[0] * Math.abs(1 - 2 * u), P.leaf[1], 1]; P.pen = {}; for (const [q, w] of [[A.pen, 1 - span(u, 0, .3)], [B.pen, span(u, .7, 1)]]) for (const k in q) if (w > 0) P.pen[k] = ['stack', 'off', 'r'].includes(k) ? q[k] : q[k] * w; P.trailN = Math.max(A.trailN, B.trailN); }
  return P;
}
export function opening(S) {
  const t = S.t, P = sceneP(S, 1), h = P.M0, z = 1 - easeInOut(span(t, 0, 5.2), 2.0), w = 1 - easeOut(span(t, 0, 5.6), 1.7);
  P.camA = [mix(850, 700, z), mix(268, 330, z), mix(760, 1180, z), mix(.33, .28, z)]; P.rotA = [mix(1.0, .62, z), mix(-.42, -1.0, z), P.rotA[2] - .62 * w, 0]; P.camB = P.camA; P.rotB = P.rotA;
  P.dev = [mix(.02, 2.2, Math.pow(span(t, -.05, 2.0), .9)), t < 2.05 ? 1 : 0, 0, 0];
  P.textA = 'note'; P.taR = [span(t, .55, 1.4), span(t, 2.88, 3.06)]; P.fadeA *= smooth(span(t, 4.9, 5.6));
  const L = span(t, 1.35, 3.3); P.M0 = [mix(-200, 1560, L), mix(352, 540, smooth(span(L, .33, .60))) - 150 * smooth(span(L, .62, 1)), 132 * smooth(span(L, 0, .12)) * (1 - span(L, .82, .98)), 560]; P.core = .10;
  P.inv = t > 3.18 && t < 4.30 ? 1 : 0; P.flash = Math.pow(1 - Math.abs(span(t, 3.02, 3.36) * 2 - 1), 1.6) * .95;
  // the burning galaxy carries the proof: two red tracks. When the plate comes back only they are left, then the silver rises again
  if (t >= 4.30) { const c = span(t, 4.30, 5.0); P.C3 = [850, 268, mix(1400, -260, easeInOut(c, 2)), c < 1 ? 1 : 0]; P.ghost = .93 * (1 - smooth(span(t, 5.0, 6.0))); }
  const tr = easeInOut(span(t, 4.9, 6.0), 2); P.trail[0] *= tr; P.trail[1] *= smooth(span(t, 4.9, 5.3)); P.pen = { mark: span(t, 3.40, 4.12), cam: P.camA, rot: [P.rotA[0], P.rotA[1], -.62 * w, 0] };
  if (t > 3.4) { P.clrK = mix(.05, P.clrK, smooth(span(t, 5.0, 6.0))); P.core = 1.35; P.textA = 1; P.taR = [t < 5.0 ? .24 * span(t, 3.72, 5.0) : mix(.24, 1, span(t, 5.0, 6.9)), 0]; P.M0 = [h[0], h[1], h[2] * smoother(span(t, 5.7, 7.0)), h[3]]; }
  return P;
}

/* ------------------------------------------------ grease pencil */
const arc3 = (cam, rot, r, th, L, n = 20) => Array.from({ length: n + 1 }, (_, i) => proj(cam, rot, r, th + L / Math.sqrt(r * r + .0144) * (i / n - .5)));
/** a loop drawn by hand: it overshoots and never closes exactly */
export const loop = (x, y, r, seed = 1, sq = 1, turns = 1.14, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = -2.2 + hash(seed) * 1.5 + u * 2 * PI * turns, q = r * (1 + .10 * Math.sin(a * 2 + seed) + (u - .5) * .16); return [x + q * Math.cos(a), y + q * sq * Math.sin(a)]; });
const hand = (x0, y0, x1, y1, seed = 1, amp = 1.4, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(x0, x1, u) + amp * .4 * Math.sin(u * 9 + seed), mix(y0, y1, u) + amp * Math.sin(u * 7.3 + seed * 2.1) * Math.sin(u * PI)]; });
const dashes = (f, a, b, len, gap, o) => { const r = []; for (let x = a; x < b; x += len + gap) r.push({ ...o, p: [0, .25, .5, .75, 1].map(k => f(Math.min(b, x + len * k))) }); return r; };
/* the 67 places: distance 3 to 24 kpc, close to the long axis */
export const SPOTS = Array.from({ length: 67 }, (_, i) => { const kpc = 3 + 21 * (i + .5) / 67 + (hash(i + 5) - .5) * .28, th = (hash(i + 77) - .5) * 1.35 * Math.sqrt(3 / kpc + .12); return [kpc, th]; });
const VY = v => 400 - 185 * v, kepler = k => Math.sqrt(3 / k), KX = k => 150 + M31.kpc * k;
export function strokes(S, P) {
  const o = [], q = P.pen;
  if (q.mark > 0) for (const [r, k, i] of [[.95, 15, 0], [.3, 16, 1]]) { const p = arc3(q.cam || HERO.cam, q.rot || HERO.rot, r, k * PI / 12, .26), e = p[p.length - 1], u = span(q.mark, .06 * i, .7 + .06 * i); o.push({ p, w: 4.2, u: easeInOut(u, 2) }, { p: loop(p[0][0], p[0][1], 6, 3 + i), w: 2.6, u: span(u, 0, .2) }, { p: loop(e[0], e[1], 15, 5 + i), w: 3, u: easeOut(span(q.mark, .68 + .06 * i, .94 + .06 * i), 2) }); }
  if (q.obs > 0) {
    const m = q.obs, rot = [M31.rot[0], 0, 0, 0];
    SPOTS.forEach(([k, th], i) => { const c = proj(M31.cam, rot, k / 20, th), a = .72 * i / 67; o.push({ p: loop(c[0], c[1], 7.5 + 2.5 * hash(i), i, 1, 1.1, 12), w: 2.5, u: span(m, a, a + .10) }); });
    o.push({ p: hand(KX(1), VY(0), 1130, VY(0), 2, .8), w: 1.4, k: 1, a: .7, u: span(m, 0, .4) }, { p: hand(KX(3), VY(1), KX(24), VY(1), 4, 1.6, 40), w: 5.6, u: easeInOut(span(m, .30, .86), 1.6) });
    dashes(x => { const k = (x - 150) / M31.kpc; return [x, VY(kepler(k))]; }, KX(3), KX(24), 13, 9, { w: 2.2, k: 1, a: .8 }).forEach((d, i, l) => o.push({ ...d, u: span(m, .2 + .5 * i / l.length, .24 + .5 * i / l.length) }));
    const r = q.r, x = KX(r), g = span(m, .86, 1); for (let k = 3.55, i = 0; k < r - .05; k += .3, i++) { const a = VY(1) + 5, b = VY(kepler(k)) - 4, h = b - a, f = span(m, .5 + .4 * k / 24, .6 + .4 * k / 24); if (h > 3) { const xx = KX(k), sl = Math.min(h * .22, (xx - KX(3)) * .5); o.push({ p: hand(xx + hash(i) * 2, a + 2 * hash(i + 9), xx - sl, b - 3 * hash(i + 31), i, 1, 6), w: 2.1 + .8 * hash(i + 3), a: .62, u: f }); } } const ring = []; for (let i = 0; i <= 40; i++) ring.push(proj(M31.cam, rot, r / 20, -1.0 + 2.0 * i / 40)); o.push({ p: ring, w: 2.4, a: .9 * g, u: g }, { p: hand(x, VY(1) - 16, x, 520, 3, .5), w: 1.7, a: .8, u: g }, { p: loop(x, VY(1), 11, 2), w: 3.2, u: g }, { p: loop(x, VY(kepler(r)), 9, 8), w: 2.6, k: 1, u: g });
  }
  if (q.floor > 0) { o.push({ p: hand(640, DOOR.y1 + 2, 1236, DOOR.y1 + 2, 1, .6), w: 1.6, k: 1, a: .55, u: q.floor }); const d = DOOR, f = span(q.floor, .1, 1); o.push({ p: [[d.x0 - 9, d.y1 + 1], [d.x0 - 9, d.y0 - 9], [d.x1 + 9, d.y0 - 9], [d.x1 + 9, d.y1 + 1]].flatMap((a, i, l) => i < 3 ? [0, 1, 2, 3, 4].map(k => [mix(a[0], l[i + 1][0], k / 5), mix(a[1], l[i + 1][1], k / 5)]) : [a]), w: 5, k: 1, a: .9, u: f }); }
  if (q.curves > 0) for (let i = 0; i < 21; i++) {
    const n = i + 3, cx = (n % 8 + .5) * 160, cy = (Math.floor(n / 8) + .5) * 240, s = smoother(clamp(q.stack * 1.5 - .5 * (i / 21))), rise = .05 + .09 * hash(i + 3), p = [], u = span(q.curves, .6 * hash(i * 3 + 1), .6 * hash(i * 3 + 1) + .4);
    for (let j = 0; j <= 30; j++) { const x = Math.pow(j / 30, 1.5), v = Math.min(1, 1 - Math.exp(-x / rise * 1.6)) * (1 + .02 * Math.sin(x * 9 + i)); const a = [cx - 58 + 116 * x, cy + 104 - 34 * v], b = [130 + 1020 * x, 452 - 150 * v + (i - 10) * 1.7]; p.push([mix(a[0], b[0], s), mix(a[1], b[1], s)]); }
    o.push({ p, w: mix(3, 2.6, s), u }); o.push({ p: [[cx - 58, cy + 106], [cx, cy + 106.6], [cx + 58, cy + 106]], w: 1.1, k: 1, a: .55 * (1 - s), u });
  }
  if (q.ring > 0) { o.push({ p: loop(HALO[0], HALO[1], GAL_R, 4, 1, 1.03, 60).map(([x, y]) => { const a = Math.atan2(y - HALO[1], x - HALO[0]); return [HALO[0] + (GAL_R + 1.5 * Math.sin(a * 3)) * Math.cos(a), HALO[1] + (GAL_R + 1.5 * Math.sin(a * 3)) * Math.sin(a)]; }), w: 3, u: q.ring }); }
  if (q.sw > 0) { const x = mix(92, 150, q.off), y = 552; o.push({ p: loop(121, y, 46, 2, .36, 1.05, 50), w: 2.6, k: 1, a: .9, u: q.sw }); for (let i = 0; i < 4; i++) o.push({ p: loop(x, y, 2.5 + 3 * i, 2 + i, 1, 1.1), w: 4, u: span(q.sw, .5, 1) }); }
  if (q.split > 0) o.push({ p: [[640, 372 - 258], [640, 60], [640, -4]], w: 1.4, a: .0, u: q.split });
  if (q.fall > 0) dashes(x => { const u = (x - 60) / 1160, k = 3 + 21 * u; return [x, 262 + 132 * (1 - kepler(k))]; }, 70, 1222, 12, 10, { w: 1.8, k: 1, a: .6 }).forEach((d, i, l) => o.push({ ...d, u: span(q.fall, i / l.length * .9, i / l.length * .9 + .1) }));
  return o;
}

/* ------------------------------------------------ words that change under the hand */
const pct = v => Math.round(v * 100) + '%', T = 'Title', A = 'Accent';
export function live(S, n, P) {
  const u = S.user;
  if (n === 2) { const r = u.r ?? 18; return [
    { t: '잰 속도: 느려지지 않는다', x: 1216, y: VY(1) - 22, s: 23, al: 'r', o: [.02, .03], c: 'k' }, { t: '예상: 멀수록 느려진다', x: 1216, y: 379, s: 23, al: 'r', o: [.02, .03] },
    { t: `${r.toFixed(1)}kpc`, x: 1216, y: 246, s: 25, f: A, al: 'r', o: [.02, .03] }, { t: ['가운데만 무겁다면', '안쪽 속도의'], x: 1216, y: 270, s: 17, lh: 1.25, al: 'r', o: [.02, .03] }, { t: pct(kepler(r)), x: 1216, y: 338, s: 50, f: A, al: 'r', j: 0, o: [.02, .03] },
    { t: '좌우로 끌면 예상과의 틈이 벌어진다', x: 1216, y: 630, s: 18, al: 'r', o: [.02, .03] }]; }
  if (n === 3) return [{ t: '문 너머에는 누구에게나 같은 하늘이 있었다.', x: 88, y: 604, s: 24, o: [.02, .03] }];
  if (n === 4) return (P.pen.shown ?? S.user.stack ?? 0) < .5 ? [{ t: '누르면 스물한 줄이 한자리에 겹친다', x: 32, y: 208, s: 17, o: [.02, .03] }] : [{ t: '스물한 줄을 한자리에 겹쳤다', x: 130, y: 534, s: 44, f: T, b: .02, sp: -.02, o: [.02, .03] }, { t: '떨어지는 줄이 하나도 없다. 가로는 중심에서 멀어지는 거리, 세로는 속도.', x: 134, y: 574, s: 21, o: [.02, .03] }];
  if (n === 5) { const off = P.pen.off ?? (u.off ? 1 : 0), v = off > .5 ? 15 : 85; return [{ t: `${v}%`, x: 52, y: 250, s: 190, f: A, sp: -.04, j: 0, o: [.02, .03] }, { t: off > .5 ? '보통 물질만 남겼다. 바깥 별이 흩어진다' : '누르면 보이지 않는 물질이 꺼진다', x: 190, y: 559, s: 18, o: [.02, .03] }]; }
  if (n === 6) return (P.dgt < .5) ? [{ t: '안드로메다에서 속도를 잰 곳', x: 304, y: 508, s: 21, al: 'c', o: [.02, .03] }, { t: '바깥이 느려지지 않은 은하', x: 980, y: 508, s: 21, al: 'c', o: [.02, .03] }] : [{ t: '2026년, 이 이름의 기계와 천문대가 함께 일을 시작했다', x: 640, y: 508, s: 24, al: 'c', o: [.02, .03] }];
  if (n === 7) { const r = Math.round(u.rate ?? 10); return [{ t: `같은 비용으로 토큰 ${r}줄`, x: 1222, y: 228, s: 21, al: 'r', o: [.02, .03] }, { t: r === 1 ? '앞 세대 블랙웰을 1줄로 놓았다' : r === 10 ? '회사 주장의 최댓값(우리 계산)' : '좌우로 끌어 보세요', x: 1222, y: 540, s: 17, al: 'r', o: [.02, .03] }]; }
  if (n === 8) { const k = Math.round(mix(80, 700, u.night ?? 0) / 10) * 10; return [{ t: `${k}만 건`, x: 54, y: 400, s: 92, f: T, b: .025, sp: -.03, o: [.02, .03] }, { t: k <= 80 ? '첫날 밤(2026년 2월 24일)에 보낸 알림' : k >= 700 ? '앞으로 하룻밤에 보낼 것으로 예상하는 알림' : '첫날 밤과 예상치 사이', x: 60, y: 440, s: 21, o: [.02, .03] }, { t: '점 하나가 알림 약 200건', x: 60, y: 472, s: 17, o: [.02, .03] }]; }
  if (n === 9) return [{ t: Math.abs(u.pull || 0) > 14 ? '놓으면, 다시 평평해진다' : '선을 위아래로 끌어 보세요', x: 1216, y: 516, s: 18, al: 'r', o: [.02, .03] }];
  return null;
}
/** the hand on each plate */
export function touch(S) {
  const u = S.user; if (!S.settled || S.still) return; const d = S.down, first = d && !touch.was; touch.was = d;
  if (d && !first) { const mv = Math.abs(S.x - touch.x) + Math.abs(S.y - touch.y); if (mv > 4) touch.moved = true; }
  if (first) { touch.x = S.x; touch.y = S.y; touch.moved = false; }
  const drag = d && (touch.moved || S.scene === 2);
  if (S.scene === 2 && drag) u.r = Math.round(clamp((S.x - 150) / M31.kpc, 3, 24) * 10) / 10;
  if (S.scene === 3 && drag) u.door = clamp((S.x - 760) / 380);
  if (S.scene === 6 && drag) u.name = clamp((S.x - 240) / 800);
  if (S.scene === 7 && drag) u.rate = Math.round(clamp(1 + (S.x - 700) / 50, 1, 10));
  if (S.scene === 8 && drag) { const v = (S.x - 180) / 860; u.night = v > .965 ? 1 : v < .035 ? 0 : v; };
  if (d) S.touch();
}
/** a press: the event itself, because a quick click can begin and end between two pictures */
export function press(S) { if (!S || !S.settled || S.still) return; const u = S.user; if (S.scene === 4) u.stack = u.stack ? 0 : 1; else if (S.scene === 5) { if (!u.hand5) { u.offV = u.o5 || 0; u.off = u.offV > .5 ? 1 : 0; u.hand5 = 1; } u.off = u.off ? 0 : 1; } else return; S.touch(); }
