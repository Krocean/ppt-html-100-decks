import * as THREE from 'three';
import { createStage, sceneBlocks, span, smooth, smoother, easeInOut, expoOut, mix, clamp } from './stage.js';
import { Bloom } from './fx.js';
import { U, uS0, hill, hillD, col, bakeNoise, makeSky, makeRoad, makeLand, makeSea, mat, COMMON } from './base.js';
import { neon, windowWall, FRAG_TUBE } from './neon.js';
import { palms, palmSet, ghosts, fillPalms, fillPlants } from './props.js';
import { sdf } from './fx.js';
import { buildWall } from './wall.js';
import { buildBillboard } from './billboard.js';
import { ENV, DEF, kf } from './look.js';
import { buildYears, buildCab, gantry, buildTunnel, buildWorks, text, Y0, YG } from './places.js';
import { buildGauge, buildFacade, buildFork, buildMotel, buildRain, CELL, FS, A0, A1, VMAX, GX, GY, GR } from './places2.js';
import { buildRail, agaveGeo } from './roadside.js';
const $ = s => document.querySelector(s), N = 9;
let gl, scene, cam, bloom, refl, sky, road, roadL, roadR, land, sea, W = {}, show;

/* ---------- P = every number of one moment ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
const lerpP = (a, b, u) => { if (typeof a === 'number') return a + (b - a) * u; if (Array.isArray(a)) return a.map((v, i) => lerpP(v, b[i], u)); const o = {}; for (const k in a) o[k] = lerpP(a[k], b[k], u); return o; };
const since = (S, at, d) => smoother(clamp((S.time - at) / d));
const FLIP = [[0, 0], [.14, .34], [.34, .04], [.75, 1], [3.1, 1], [3.24, .72], [3.42, .97], [3.8, 0]]; // once, by itself: the sign shows the other guess and comes back
const SET = {
  1: S => ({ x: -2.6 + S.px * .5, y: 1.5 - S.py * .25, s: 902, fov: 47, vx: -.56, vy: -.42, bbv: Math.max(mix(1 - S.user.est, S.user.est, since(S, S.user.estAt, .7)), S.user.fl < 0 ? 0 : kf(S.time - S.user.fl, FLIP)) }),
  2: S => ({ x: .6 + S.px * .8, y: 20 - S.py * .8, s: 1455 + S.user.yr * YG, fov: 25, vx: -.03, vy: -.22, land: 0, haze: .7, vig: .45, bot: .3 }),
  3: S => ({ x: 1.6, y: 1.35, s: 2700, fov: 50, vx: .10, vy: -.52, cab: 1, head: 1, haze: .1, bot: .2 }),
  4: S => ({ x: 1.0 + S.px * .8, y: .95 - S.py * .15, s: 3385.5, fov: 35, vx: .0, vy: -.64, yaw: .0, haze: 0, head: .6, vig: .6 }),
  5: S => ({ x: 1, y: 1.4, s: 3700, fov: 40, vy: 0, ga: 1, haze: 0, vig: .45, bot: .25, glow: .10 }),
  6: S => ({ x: S.px * 1.5, y: 44 - S.py, s: 4374, fov: 47, vy: 0, pitch: .0, wave: .52 + S.px * .46 + .02 * Math.sin(S.time * .35), haze: 0, vig: .55, bot: .9, land: 0, glow: .11 }),
  7: S => ({ x: S.px * 1.6, y: 9.6 - S.py * .5, s: 5290, yaw: S.px * .035, fov: 50, vx: 0, vy: -.30, side: S.px * 1.25, haze: .1, land: 0, head: 1.7, bot: .35 }),
  8: S => ({ x: 0, y: 1.25, s: 6200, fov: 44, vx: 0, vy: -.16, lot: 1, lamp: 1, haze: 0, rain: 1, land: 0, vig: .55, bot: .4, glow: .10 }),
  9: S => ({ x: 1.2 + S.px * 1.2, y: 1.7 - S.py * .3, s: 6990, fov: 45, vx: 0, vy: -.50, haze: .5, vig: .3, bot: .86, land: 0, w9: S.user.litAt < 0 ? 0 : mix(1 - S.user.lit, S.user.lit, since(S, S.user.litAt, 1.1)), glow: .03 })
};
const settled = (n, S) => ({ ...DEF, ...SET[n](S), env: ENV[n] });
/* ---------- the drives between the stops; u 0..1, played backwards when we go back ---------- */
const DRIVE = {
  1(P, A, B, u) { // under the billboard, out into nothing
    P.s = kf(u, [[0, A.s], [.34, 930], [.56, 947], [.68, 1010], [.82, 1290], [1, B.s]]); P.x = kf(u, [[0, A.x], [.34, 2.6], [.56, 3.4], [.74, 1], [1, B.x]]); P.y = kf(u, [[0, A.y], [.3, 2.0], [.6, 3], [1, B.y]]);
    P.pitch = kf(u, [[0, 0], [.34, .28], [.54, .34], [.68, .02], [1, 0]]); P.yaw = kf(u, [[0, 0], [.34, .46], [.53, .86], [.68, .05], [1, 0]]); P.roll = kf(u, [[0, 0], [.45, -.16], [.68, .05], [1, 0]]); P.fov = kf(u, [[0, A.fov], [.5, 84], [.72, 74], [1, B.fov]]); P.vx = kf(u, [[0, A.vx], [.4, 0], [1, B.vx]]); P.vy = kf(u, [[0, A.vy], [.4, 0], [1, B.vy]]); P.blur = kf(u, [[0, 0], [.45, .2], [.64, .9], [.8, .8], [1, 0]]); P.yn = kf(u, [[.66, 0], [.90, 1]]); P.env = lerpP(A.env, B.env, smooth(span(u, .5, .88)));
  },
  2(P, A, B, u) { // a mirror drops across the empty road; when it draws back we sit in a car
    const c = .45; P.s = u < c ? kf(u, [[0, A.s], [c, A.s + 90]]) : kf(u, [[c, 2590], [1, B.s]]); P.y = u < c ? kf(u, [[0, A.y], [c, 9]]) : B.y; P.x = u < c ? A.x : B.x; P.fov = kf(u, [[0, A.fov], [c, 50], [1, B.fov]]); P.vy = kf(u, [[0, A.vy], [c, -.36], [1, B.vy]]); P.vx = kf(u, [[0, A.vx], [c, .03], [1, B.vx]]); P.mm = u > .04 && u < .999 ? 1 : 0; P.mir = 1; P.mx = kf(u, [[.05, .06], [.36, -.10], [.50, -.10], [.94, 0]]); P.my = kf(u, [[.05, .26], [.36, -.235], [.50, -.205], [.94, 0]]); P.mz = kf(u, [[.05, .70], [.40, .70], [.52, .62], [.94, 0]]); P.cab = kf(u, [[.50, 0], [.86, 1]]); P.mn = kf(u, [[.33, 0], [.52, 1]]); P.head = kf(u, [[.45, 0], [.8, 1]]); P.env = u < c ? A.env : B.env; P.yn = 1; P.haze = u < c ? A.haze : B.haze;
  },
  3(P, A, B, u) { // out through the glass and into a tunnel
    P.s = kf(u, [[0, A.s], [.16, 2745], [.44, 3020], [.70, 3270], [1, B.s]]); P.y = kf(u, [[0, A.y], [.3, 2.2], [.8, 1.2], [1, B.y]]); P.x = kf(u, [[0, A.x], [.4, -1.5], [.75, .4], [1, B.x]]); P.fov = kf(u, [[0, A.fov], [.25, 64], [.55, 82], [1, B.fov]]); P.vx = kf(u, [[0, A.vx], [.3, 0], [1, B.vx]]); P.vy = kf(u, [[0, A.vy], [.35, -.05], [.7, -.1], [1, B.vy]]); P.roll = kf(u, [[0, 0], [.4, .10], [.65, -.06], [.85, 0]]);
    P.blur = kf(u, [[0, 0], [.25, .4], [.5, 1], [.72, .6], [.92, 0]]); P.cab = kf(u, [[0, 1], [.22, 0]]); P.mz = kf(u, [[0, 0], [.2, .75]]); P.my = kf(u, [[0, 0], [.2, .22]]); P.wk = kf(u, [[.74, 0], [1, 1]]); P.env = lerpP(A.env, B.env, smooth(span(u, .3, .7))); P.head = 1 - .4 * u;
  },
  4(P, A, B, u) { // eyes down from the road to the dial
    P.s = kf(u, [[0, A.s], [.45, 3392], [.62, 3394], [.621, B.s], [1, B.s]]); P.y = kf(u, [[0, A.y], [.5, 1.25], [1, B.y]]); P.pitch = kf(u, [[0, 0], [.55, -.30], [.62, -.3], [1, 0]]); P.ga = kf(u, [[.12, 0], [.60, 1]]); P.gz = kf(u, [[.1, .25], [.62, .28], [1, 0]]); P.gx = kf(u, [[.1, -.22], [.55, -.22], [1, 0]]); P.gn = kf(u, [[.22, 0], [.85, 1]]); P.vy = kf(u, [[0, A.vy], [.6, 0], [1, 0]]); P.vx = kf(u, [[0, A.vx], [.6, 0], [1, 0]]);
  },
  5(P, A, B, u) { // the needle runs off the scale; we fall into one white cell of the counter, and it is a lit window
    const c = .46, w = smoother(span(u, .03, .30)), v = span(u, c, 1), gk = Math.exp(Math.log(40.2) * Math.pow(span(u, .06, c), 1.6)), d = .965 * Math.exp(Math.log((FS - B.s) / .965) * (1 - Math.pow(1 - v, 2.2))), q = (d - .965) / (FS - B.s - .965);
    P.gs = kf(u, [[.0, 0], [.26, 1]]); P.gk = gk; P.gx = CELL[0] * (1 - w - gk); P.gy = CELL[1] * (1 - w - gk); P.gz = 0; P.ga = u < c ? 1 : 0; P.gn = 1; P.fov = u < c ? A.fov : B.fov; P.hero = u < c ? 0 : 1 - smooth(span(u, c, .62)); P.up = span(v, .24, .80); /* one lit window in a dark wall, then all the others come on */
    P.s = FS - d; P.x = mix(26.25, B.x, q); P.y = mix(59.45, B.y, q); P.vx = 0; P.vy = 0; P.blur = kf(u, [[.12, 0], [.30, .5], [c, .25], [.62, .5], [.88, 0]]); P.fn = kf(u, [[.47, 0], [.80, 1]]); P.wave = kf(u, [[.5, -.1], [1, B.wave]]); P.env = u < c ? A.env : B.env; P.bot = u < c ? A.bot : mix(0, B.bot, smooth(v)); P.vig = u < c ? A.vig : B.vig;
  },
  6(P, A, B, u) { // the city opens like a gate; over the hill the road parts
    P.open = kf(u, [[.03, 0], [.24, .28], [.55, .42], [.7, 1]]); P.wave = kf(u, [[0, A.wave], [.22, 1.2]]); P.s = kf(u, [[0, A.s], [.18, 4384], [.52, 4448], [.66, 4760], [.82, 5150], [1, B.s]]); P.y = kf(u, [[0, A.y], [.2, 34], [.46, 17], [.64, 6], [1, B.y]]); P.fov = kf(u, [[0, A.fov], [.45, 76], [1, B.fov]]); P.pitch = kf(u, [[0, 0], [.2, -.10], [.5, 0], [.66, .05], [.8, -.05], [1, 0]]); P.vy = kf(u, [[0, 0], [.5, -.1], [1, B.vy]]); P.roll = kf(u, [[0, 0], [.4, -.08], [.6, .04], [.8, 0]]); P.blur = kf(u, [[.05, 0], [.42, .8], [.7, .6], [.92, 0]]); P.fn = kf(u, [[0, 1], [.6, 1]]); P.kn = kf(u, [[.76, 0], [1, 1]]); P.head = kf(u, [[.3, 0], [.6, 1.6], [1, B.head]]); P.env = lerpP(A.env, B.env, smooth(span(u, .2, .66)));
  },
  7(P, A, B, u) { // down to a puddle; the next night is already in it, upside down
    const c = .49; P.s = u < c ? kf(u, [[0, A.s], [c, 5324]]) : kf(u, [[c, 6218], [1, B.s]]); P.y = kf(u, [[0, A.y], [c - .04, .8], [c + .05, .8], [1, B.y]]); P.pool = kf(u, [[.12, 0], [c - .1, 1], [c + .12, 1], [.96, 0]]); P.spl = kf(u, [[c - .16, 0], [c, 1], [c + .16, 0]]); P.x = kf(u, [[0, A.x], [c, 0], [1, B.x]]); P.pitch = kf(u, [[0, 0], [c - .04, -.54], [c + .05, -.54], [.96, 0]]); P.vy = kf(u, [[0, A.vy], [c, 0], [1, B.vy]]); P.roll = kf(u, [[0, 0], [c, .34], [.98, 0]]); P.yaw = kf(u, [[0, A.yaw], [c, 0]]); P.fov = kf(u, [[0, A.fov], [c, 62], [1, B.fov]]); P.lot = u < c ? 0 : 1; P.lamp = kf(u, [[.5, 0], [1, 1]]); P.side = A.side * (1 - span(u, 0, .4)); P.rain = kf(u, [[.12, 0], [.45, 1]]); P.env = lerpP(A.env, B.env, smooth(span(u, .15, .6))); P.kn = 1; P.dead = 1;
  },
  8(P, A, B, u) { // the neon of the motel comes loose, runs over the roof and lies down as the yellow line of the road; it leads to the old sign
    P.s = kf(u, [[0, A.s], [.20, 6212], [.46, 6330], [.74, 6800], [1, B.s]]); P.un = kf(u, [[.0, 0], [.62, 1]]); P.uf = 1 - smooth(span(u, .74, .94)); P.w9 = Math.max(B.w9, kf(u, [[.62, 0], [.78, 1], [.86, .9], [1, 0]])); P.y = kf(u, [[0, A.y], [.22, 13], [.38, 24], [.6, 10], [.85, 2.2], [1, B.y]]); P.pitch = kf(u, [[0, 0], [.16, .06], [.40, -.20], [.7, -.05], [1, 0]]); P.fov = kf(u, [[0, A.fov], [.5, 70], [1, B.fov]]); P.vy = kf(u, [[0, A.vy], [.4, 0], [1, B.vy]]); P.blur = kf(u, [[.2, 0], [.55, .7], [.9, 0]]); P.lot = P.s < 6275 ? 1 : 0; P.lamp = 1 - smooth(span(u, 0, .2)); P.rain = 1 - smooth(span(u, .05, .45)); P.env = lerpP(A.env, B.env, smooth(span(u, .06, .58))); P.roll = kf(u, [[0, 0], [.35, .06], [.7, -.03], [1, 0]]);
  }
};
function moment(S) {
  if (S.intro && !S.settled) return intro(S.t, S);
  if (S.settled || !S.from) return settled(S.scene, S);
  if (Math.abs(S.from - S.scene) !== 1) { return lerpP(settled(S.from, S), settled(S.scene, S), smoother(S.p)); }
  const k = Math.min(S.from, S.scene), A = settled(k, S), B = settled(k + 1, S); const e = S.p < .5 ? .5 * Math.pow(2 * S.p, 1.25) : 1 - .5 * Math.pow(2 - 2 * S.p, 1.25); const u = S.dir > 0 ? e : 1 - e; const P = lerpP(A, B, smoother(u)); DRIVE[k](P, A, B, u); return P;
}
function intro(t, S) {
  const P = settled(1, S), H = W.wall.it.hole;
  P.s = kf(t, [[0, -30.5], [1.5, -28], [1.86, -17], [2.22, 0], [2.5, 34], [2.9, 150], [3.5, 390], [4.05, 580], [4.5, 712], [5.2, 822], [6.5, 902]]);
  P.x = kf(t, [[0, 0], [1.5, .2], [2.22, H.x], [2.75, 0], [3.4, -1.6], [6.5, P.x]]);
  P.y = kf(t, [[0, 1.15], [1.5, 1.35], [2.2, H.y], [2.36, H.y + .3], [3.1, 1.5], [3.6, 1.25], [4.2, 1.7], [6.5, P.y]]);
  P.yaw = kf(t, [[0, 0], [1.4, 0], [1.95, -Math.atan2(H.x, 13) * .5], [2.3, 0], [6.5, 0]]);
  P.pitch = kf(t, [[0, 0], [1.5, 0], [2.25, -.02], [2.6, -.13], [3.2, .0], [3.55, .03], [3.95, .09], [4.35, -.02], [5, 0], [6.5, 0]]);
  P.roll = kf(t, [[0, 0], [1.7, 0], [2.3, -.10], [2.75, .05], [3.3, 0], [6.5, 0]]);
  P.fov = kf(t, [[0, 50], [1.5, 49], [2.1, 74], [2.6, 86], [3.4, 78], [4.3, 62], [5.4, 50], [6.5, P.fov]]);
  P.vx = kf(t, [[0, 0], [3.9, 0], [5.6, P.vx * .9], [6.5, P.vx]]);
  P.vy = kf(t, [[0, -.42], [1.5, -.40], [2.2, 0], [3.8, -.05], [5.6, P.vy * .9], [6.5, P.vy]]);
  P.blur = kf(t, [[0, 0], [1.6, 0], [2.0, .5], [2.35, 1], [3.6, .85], [4.4, .3], [5.0, 0], [6.5, 0]]);
  P.sky = kf(t, [[0, 0], [1.22, 0], [1.55, .55], [2.1, 1], [6.5, 1]]);
  P.ig = t; P.bb = span(t, 5.0, 6.35); P.expo = kf(t, [[0, 1], [2.2, 1.0], [2.45, 1.45], [3.1, 1], [6.5, 1]]); P.rain = kf(t, [[0, .55], [2.2, .55], [2.3, 0], [6.5, 0]]);
  P.env = lerpP(ENV[0], ENV[1], smooth(span(t, 3.9, 6.2))); return P;
}
const Cc = new THREE.Color();
function applyEnv(e, P) {
  const set = (u, a) => u.value.setRGB(a[0], a[1], a[2]); set(U.uZen, e.zen); set(U.uMid, e.mid); set(U.uHor, e.hor); set(U.uHorS, e.horS); set(U.uSunC, e.sun); set(U.uCloudL, e.cl); set(U.uCloudD, e.cd); set(U.uAmb, e.amb);
  U.uSun.value.set(Math.sin(e.az) * Math.cos(e.el), Math.sin(e.el), -Math.cos(e.az) * Math.cos(e.el)); U.uSunR.value = e.r; U.uStars.value = e.stars; U.uCloud.value = e.cloud; U.uCity.value = e.city; U.uFog.value = e.fog; U.uWet.value = e.wet; U.uRain.value = Math.max(P.rain, e.rain); U.uSky.value = P.sky; U.uHead.value = P.head;
}
const ZONES = [[-6, 1040, 15, 1], [2380, 2960, 44, .5], [4520, 5230, 24, .8], [6290, 6960, 26, .85]]; // palms: from, to, gap, share
function palmList(s) { const o = []; for (const [a, b, gap, share] of ZONES) { const i0 = Math.ceil(Math.max(a, s - 30) / gap), i1 = Math.floor(Math.min(b, s + 560) / gap); for (let i = i0; i <= i1; i++) for (const sd of [-1, 1]) { const h = q => { const x = Math.sin((i * 3.17 + sd * 11.3 + q) * 127.1) * 43758.5; return x - Math.floor(x); }; if (h(1) > share) continue; const S = i * gap + (h(2) - .5) * 5; if (S < 24 || (sd > 0 && S > 868 && S < 1000) || (S > 6970 && S < 7190)) continue; o.push({ x: sd * (10.6 + h(3) * 2.2), s: S, k: .82 + h(4) * .5, r: h(5) * 6.283, h: h(6), v: i * 2 + (sd > 0 ? 1 : 0) }); if (h(7) > .55 && S > 34) o.push({ x: sd * (17 + h(8) * 14), s: S + 6, k: .7 + h(9) * .6, r: h(10) * 6.283, h: h(11), y: sd < 0 ? -1.5 : 0, v: i + 3 }); } } return o; }
function plants(s) { const o = []; for (let i = Math.ceil((s - 6) / 5); i < (s + 170) / 5; i++) { const S = i * 5; if (!(S > 30 && S < 1060) && !(S > 6300 && S < 7030) && !(S > 2350 && S < 2960) && !(S > 4500 && S < 5290)) continue; for (let j = 0; j < 2; j++) { const h = q => { const x = Math.sin((i * 5.31 + j * 23.1 + q) * 127.1) * 43758.5; return x - Math.floor(x); }; if (h(1) > .62) continue; const sd = h(2) > .28 ? 1 : -1; o.push({ x: sd * (9.6 + h(3) * (sd > 0 ? 17 : 4)), s: S + h(4) * 5, k: .7 + h(5) * 1.2, r: h(6) * 6.28, h: h(7), y: -.25, v: 0 }); } } return o; }
const lightTo = (i, x, y, z, c, k, r) => { U.uL.value[i].set(x, y, z, r); Cc.set(c); U.uLC.value[i].copy(Cc).multiplyScalar(k); };
/** metres the camera covers during one picture (1/60 s), from the moment alone. The smaller of before and after, so that a hidden jump to another place does not count */
function pace(S, s) { if (S.settled || !(S.intro || S.from)) return 0; const t = S.t, p = S.p, h = 1 / 60, at = q => { S.t = Math.min(S.dur, Math.max(0, q)); S.p = S.t / S.dur; return moment(S).s; }; const a = Math.abs(s - at(t - h)), b = Math.abs(at(t + h) - s); S.t = t; S.p = p; return Math.min(a, b); }
function draw(S) {
  if (S.scene === 1) { if (S.intro && S.t < 1) S.user.fl = -1; else if (S.settled && S.user.fl < 0 && S.t < 60 && S.t - S.dur > 2.4) S.user.fl = S.user.est ? 0 : S.time - (S.t - S.dur - 2.4); }
  show(S); U.uTime.value = S.time % 600; const P = moment(S); W.P = P; applyEnv(P.env, P);
  const y = P.y + hill(P.s) * smooth(span(20 - P.y, 0, 6)); cam.position.set(P.x, y, -P.s); cam.rotation.set(P.pitch + Math.atan(hillD(P.s)) * .8, -P.yaw, -P.roll, 'YXZ'); cam.fov = P.fov; cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements; e[8] = -P.vx; e[9] = -P.vy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
  U.uCam.value.copy(cam.position); uS0.value = P.s; sky.material.uniforms.uInvP.value.copy(cam.projectionMatrixInverse); sky.material.uniforms.uCamW.value.copy(cam.matrixWorld);
  for (let i = 0; i < 4; i++) lightTo(i, 0, 0, 0, '#000', 0, 1);
  const inside = P.ga > .999 && P.gz < .9; W.out.visible = !inside;
  if (!inside) { fillPalms(W.palms, palmList(P.s), W.ghosts, pace(S, P.s), P.s, P.x, cam, S.res, hill); fillPlants(W.plants, plants(P.s)); }
  land.userData.uLand.value = P.land; road.userData.uLot.value = P.lot; for (const r of [road, roadL, roadR]) { r.userData.uPool.value = P.pool; r.userData.uSpl.value = P.spl; } const fk = P.s > 5000 && P.s < 5420; road.visible = !fk; roadL.visible = roadR.visible = fk; sea.visible = (P.s < 2400 && (P.s > 2 || P.sky > 0)) || P.s > 6214; W.rain.material.uniforms.uKeep.value = P.lamp; W.rain.visible = U.uRain.value > .01 && P.s > 5000;
  W.wall.update(P, lightTo); W.bb.update(P, lightTo, S); W.years.update(P, lightTo, S); W.gan.update(P); W.tunnel.update(P, lightTo); W.works.update(P, lightTo, S); W.facade.update(P, lightTo, S); W.fork.update(P, lightTo, S); W.motel.update(P, lightTo, S); W.cab.update(P, lightTo, S, cam); W.gauge.update(P, lightTo, S, cam);
  render(S, P, inside); dom(S, P);
}
/* ---------- words outside the picture: where it comes from, what can be touched ---------- */
let D = [];
function dom(S, P) {
  for (const d of D) { const n = d.n; let k = 0; if (n === S.scene) k = S.settled ? 1 : S.intro ? smooth(span(S.t, 5.7, 6.4)) : smooth(span(S.p, .72, .98)); else if (n === S.from && !S.settled) k = 1 - smooth(span(S.p, 0, .16)); if (d.k !== k) { d.k = k; d.els.forEach((e, i) => { e.style.opacity = k; e.style.transform = `translateX(${((1 - k) * (e.dataset.side === 'r' ? 60 : -60)).toFixed(1)}px)`; }); } }
}
let mirS = 1e9; // where the road was when the mirror was drawn last
function render(S, P, inside) {
  const G = [road, roadL, roadR, land, sea, W.cab.G, W.gauge.G, W.rain, W.facade.G, W.near, W.plants, ...W.ghosts.map(g => g.children[0])].filter(Boolean), vis = G.map(g => g.visible);
  // the mirror world: everything upside down, seen by the same camera. From high above it hardly shows and is only drawn anew after 40 m of way (or after a jump to another place)
  if (!inside && (P.y < 26 || Math.abs(P.s - mirS) > 40)) { mirS = P.s; U.uFlip.value = -1; G.forEach(g => { g.visible = false; }); W.mirrored.visible = true; U.uRes.value.set(refl.width, refl.height); gl.setRenderTarget(refl); gl.render(scene, cam); }
  U.uFlip.value = 1; W.mirrored.visible = false; G.forEach((g, i) => { g.visible = vis[i]; }); U.uRefl.value = refl.texture; U.uRes.value.set(bloom.input.width, bloom.input.height); gl.setRenderTarget(bloom.input); gl.render(scene, cam);
  const f = bloom.out.mat.uniforms; f.uT.value = S.time % 50; f.uE.value = P.expo; f.uBl.value = P.blur; f.uVP.value.set(P.vx * .5 + .5, P.vy * .5 + .5); f.uHz.value = P.haze; f.uVig.value = P.vig; f.uBot.value = P.bot; f.uGl.value = P.glow; f.uAsp.value.set(bloom.input.width, bloom.input.height);
  bloom.render(null, { strength: P.glow, threshold: 0 });
}
const FINISH = `
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
float nz(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 finish(vec3 c,vec2 uv){
 vec2 q=uv;float hy=(uv.y-uVP.y);float H=uHz*exp(-pow((hy-.006)*48.,2.));q+=vec2(sin(uv.y*420.+uT*5.+sin(uv.x*23.+uT)*2.),sin(uv.x*60.+uv.y*300.-uT*7.)*.6)*H*.0005;
 vec2 d=q-uVP;float jit=nz(uv*uAsp)-.5;vec3 s=vec3(0.);
 if(uBl>.004){float l=smoothstep(.03,.75,length(d*vec2(1.6,1.)));for(int i=0;i<9;i++){float k=1.-(float(i)+jit)/9.*uBl*.16*l*1.6;s+=min(texture2D(a,uVP+d*k).rgb,vec3(12.));}s/=9.;}
 else{vec2 ca=(uv-.5)*.0011;vec4 m=texture2D(a,q);s=vec3(texture2D(a,q+ca+vec2(.0007,0.)).r,m.g,texture2D(a,q-ca-vec2(.0007,0.)).b);}
 vec3 g=texture2D(b,q).rgb;c=s+g*uGl;
 vec2 v=(uv-.5)*vec2(1.05,1.);c*=1.-uVig*smoothstep(.25,.95,length(v)*1.35);c*=1.-uBot*smoothstep(.17,.0,uv.y);
 c=aces(c*uE*1.22);c=pow(c,vec3(1./2.2));float gy=dot(c,vec3(.3,.59,.11));c=mix(vec3(gy),c,1.10);
 c*=1.-.010*(.5+.5*sin(uv.y*uAsp.y*2.094));float gr=nz(uv*uAsp+fract(uT)*61.)-.5;c+=gr*.026*(1.-.6*gy);return c+(nz(uv*uAsp+7.)-.5)/255.;}`;
/* ---------- hands ---------- */
function wire(S) {
  const free = () => S.settled || S.t > S.dur * .8, tap = (id, f) => document.querySelectorAll(id).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); f(b); S.touch(); }));
  tap('.est', b => { const v = +b.dataset.v; if (v !== S.user.est) { S.user.est = v; S.user.estAt = S.time; } });
  tap('.dates', () => { S.user.dlAt = S.time; });
  tap('.relight', () => { S.user.lit = S.user.lit ? 0 : 1; S.user.litAt = S.time; });
  let drag = null; const at = e => { const w = innerWidth, h = innerHeight; return [(e.clientX - (w - 1280 * S.scale) / 2) / S.scale, (e.clientY - (h - 720 * S.scale) / 2) / S.scale]; };
  const dial = (x, y, first) => { const cx = 640 + GX / (1.2 * Math.tan(Math.PI / 9)) * 360, cy = 360 - GY / (1.2 * Math.tan(Math.PI / 9)) * 360; const dx = x - cx, dy = cy - y, r = Math.hypot(dx, dy); if (first && (r > 330 || r < 20)) return false; let a = Math.atan2(dy, dx) * 180 / Math.PI; if (a < -90) a += 360; const v = clamp((A0 - a) / (A0 - A1) * VMAX, 0, 30); if (first) { S.user.b0 = W.gauge.it.value; S.user.bAt = S.time; } S.user.b = Math.round(v * 10) / 10; S.touch(); return true; };
  addEventListener('pointerdown', e => { if (!free()) return; const [x, y] = at(e); if (S.scene === 2) drag = { x, yr: S.user.yr, k: 2 }; else if (S.scene === 5 && dial(x, y, true)) drag = { k: 5 }; });
  addEventListener('pointermove', e => { if (!drag || S.scene !== drag.k) return; const [x, y] = at(e); if (drag.k === 2) { const was = Math.floor(S.user.yr + .42); S.user.yr = clamp(drag.yr - (x - drag.x) / 55, 0, 12.6); if (Math.floor(S.user.yr + .42) !== was) S.user.yrAt = S.time; S.touch(); } else dial(x, y); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag = null; });
}
createStage({
  slug: 'gta6', total: N, intro: 6.5, enter: { default: 2.4, 2: 2.4, 3: 2.5, 4: 2.6, 5: 1.9, 6: 2.5, 7: 2.8, 8: 2.7, 9: 2.8, '8>7': 2.7, '7>6': 2.8, '6>5': 2.5, '5>4': 1.9, '4>3': 2.6, '3>2': 2.5, '2>1': 2.4, '9>8': 2.8 }, user: { est: 0, estAt: -99, fl: -1, yr: 0, yrAt: -99, dlAt: -99, b: null, b0: null, bAt: -99, lit: 0, litAt: -99 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance', alpha: false }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.info.autoReset = true;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(50, 16 / 9, .12, 4200); cam.rotation.order = 'YXZ'; U.uNoise.value = bakeNoise(gl);
    bloom = new Bloom(THREE, gl, { samples: 4, levels: 6, uniforms: 'uniform float uT,uE,uBl,uHz,uVig,uGl,uBot;uniform vec2 uVP,uAsp;', finish: FINISH, values: { uT: { value: 0 }, uE: { value: 1 }, uBl: { value: 0 }, uHz: { value: 0 }, uVig: { value: .4 }, uGl: { value: .1 }, uBot: { value: .5 }, uVP: { value: new THREE.Vector2(.5, .5) }, uAsp: { value: new THREE.Vector2(1280, 720) } } });
    const st = bloom.out.mat; refl = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); // as many samples as the main picture: then the graphics chip prepares every program once and not twice
    W.out = new THREE.Group(); scene.add(W.out); const o = W.out;
    sky = makeSky(); road = makeRoad(); roadL = makeRoad({ fork: -1, split: 5316 }); roadR = makeRoad({ fork: 1, split: 5316 }); land = makeLand(); sea = makeSea(); o.add(sky, road, roadL, roadR, land, sea);
    W.palms = [palmSet(3), palmSet(11), palmSet(29)]; W.plants = palms(90, 5, agaveGeo(5)); W.ghosts = ghosts(W.palms, 40); W.near = new THREE.Group(); W.mirrored = new THREE.Group(); W.palms.forEach(p => { W.near.add(...p.own); W.mirrored.add(...p.mir); }); W.mirrored.visible = false; o.add(W.near, W.mirrored, ...W.ghosts, W.plants); buildRail(o);
    // the places along the road. The page of one slide on a Mac builds only those that its slide and the turn into it pass; should another one ever come into sight, it is built at that moment
    const place = (pages, seen, make) => { let it = null; const get = () => it || (it = make()); if (!S.page || pages.includes(S.page)) get(); return { get it() { return get(); }, get G() { return it && it.G; }, update(P, ...a) { if (it || seen(P)) get().update(P, ...a); } }; }, along = (a, b) => P => P.s > a && P.s < b;
    W.wall = place([1, 9], P => (P.s < 26 && P.ig < 50) || P.s > 6300, () => buildWall(o)); W.bb = place([1, 2], along(380, 1000), () => buildBillboard(o)); W.years = place([2, 3], along(1000, 2400), () => buildYears(o)); W.tunnel = place([3, 4], along(2330, 3340), () => buildTunnel(o)); W.works = place([4, 5], along(2980, 3520), () => buildWorks(o));
    W.facade = place([6, 7], along(3760, FS + 30), () => buildFacade(o)); W.fork = place([7, 8], along(4470, 5420), () => buildFork(o)); W.motel = place([8, 9], P => (P.s > 5440 && P.s < 6300) || P.un > .06, () => buildMotel(o)); W.rain = buildRain(o);
    const sign = () => gantry(o, 2733, (g, w, h) => { text(g, '앞 작품이 끝나지 않았다', w / 2, h * .50, 124, { f: 'Title', a: 'center' }); text(g, '2013년작 GTA V, 13년 동안 약 2.35억 장', w / 2, h * .80, 58, { a: 'center', c: '#ffc9a0' }); }, { w: 21, h: 5, y: 6.7, self: .5 });
    W.gan = place([3, 4], along(2300, 2760), () => { const { G } = sign(); return { G, update(P) { G.visible = P.s > 2300 && P.s < 2760; } }; });
    W.cab = place([3, 4], P => P.cab > .001 || P.mm > 0, () => buildCab(scene)); W.gauge = place([5, 6], P => P.ga > .001, () => buildGauge(scene)); if (W.facade.G && W.gauge.G) W.facade.it.u.uDig.value = W.gauge.it.digits;
    document.querySelectorAll('section').forEach(s => { D.push({ n: +s.dataset.scene, k: -1, els: [...s.querySelectorAll('.src,.hint,.cap')] }); }); wire(S);
    show = sceneBlocks($('#stage'));
  },
  resize(S) { if (!gl) return; gl.setPixelRatio(1); const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); gl.setSize(w, h, false); bloom.resize(w, h); refl.setSize(w >> 1, h >> 1); mirS = 1e9; },
  draw
});
