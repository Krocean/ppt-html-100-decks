// film.js : the whole deck as one film. Position f runs from 1 to 9; whole numbers are the pages.
import { tracks } from './curve.js';
import { smoother, mix } from './stage.js';
export const C = [0, [0, 0], [0, -2900], [2600, -2900], [5200, -2900], [5200, -2934], [5200, -3914], [5200, -3914], [5200, -3914], [3700, -3914]];
const cam = (n, dx, dy, z, d, pitch, yaw, fov, focus, aper) => ({ x: C[n][0] + dx, y: C[n][1] + dy, z, d, pitch, yaw, fov, focus, aper });
export const HOME = [0,
  cam(1, 4, 88, 40, 1500, 45, -9, 30, 1480, .9),
  cam(2, 0, -28, 0, 1430, 25, 8, 30, 1420, .7),
  cam(3, 10, -30, 40, 1600, 59, -7, 30, 1420, .8),
  cam(4, 30, 60, 452, 2330, 85, 5, 25, 2200, .5),
  cam(5, 0, 0, 0, 1560, 47, -4, 29, 1560, .25),
  cam(6, 0, -58, 0, 1500, 7, -4, 29, 1480, .5),
  cam(7, 0, 0, 0, 1520, 10, 0, 27, 1500, .3),
  cam(8, 0, -8, 0, 1470, 14, 0, 29, 1400, .3),
  cam(9, 0, -32, 20, 1520, 36, 9, 29, 1520, .7)];
const L = o => ({ hz1: 5000, hz2: 12000, hr: .62, hg: .5, hb: .37, gs: 0, gx: 0, gy: 0, gr: 700, soft: 1, vig: .5, glow: .5, fx: 0, fy: 0, fz: 100, fw: 0, shw: 1050, shx: 0, shy: 0, rough: 1, ...o });
export const LOOK = [0,
  L({ az: -152, el: 27, I: 1.32, sr: 1, sg: .89, sb: .72, ar: .20, ag: .205, ab: .225, br: .30, bg: .25, bb: .19, gs: .9, gx: 60, gy: 150, gr: 640, vig: .55, shy: 330 }),
  L({ az: -60, el: 24, I: .52, sr: .95, sg: .86, sb: .80, ar: .17, ag: .15, ab: .135, br: .12, bg: .08, bb: .05, vig: .9, glow: 1, fw: .50, fy: 0, fz: 190, hr: .05, hg: .035, hb: .03 }),
  L({ az: 44, el: 37, I: 1.12, sr: 1, sg: .90, sb: .70, ar: .25, ag: .27, ab: .29, br: .34, bg: .29, bb: .21, hr: .98, hg: .86, hb: .64, hz1: 1900, hz2: 5200, soft: 1.3, vig: .35, glow: .8, shw: 1350, shy: -150 }),
  L({ az: -50, el: 36, I: 1.3, sr: 1, sg: .90, sb: .76, ar: .15, ag: .155, ab: .175, br: .22, bg: .18, bb: .14, soft: 1.8, vig: .8, shw: 1350, shx: -520, shy: 330, gs: .5, gx: -60, gy: -160, gr: 860 }),
  L({ az: -138, el: 51, I: 1.16, sr: 1, sg: .93, sb: .80, ar: .21, ag: .215, ab: .235, br: .3, bg: .26, bb: .2, vig: .55, glow: .4, shw: 1200, shy: 160 }),
  L({ az: -140, el: 36, I: .92, sr: 1, sg: .92, sb: .80, ar: .18, ag: .185, ab: .20, br: .2, bg: .17, bb: .13, vig: .8 }),
  L({ az: 152, el: 40, I: 1.10, sr: 1, sg: .93, sb: .78, ar: .24, ag: .25, ab: .27, br: .3, bg: .26, bb: .2, vig: .4 }),
  L({ az: 168, el: 24, I: 1.14, sr: 1, sg: .76, sb: .50, ar: .20, ag: .19, ab: .21, br: .3, bg: .22, bb: .15, vig: .6, gs: .4, gx: 0, gy: 0, gr: 760 }),
  L({ az: 183, el: 11, I: .98, sr: 1, sg: .62, sb: .34, ar: .19, ag: .175, ab: .20, br: .28, bg: .19, bb: .12, hr: .72, hg: .42, hb: .24, hz1: 2200, hz2: 6500, vig: .7, shw: 1200 })];
// how each page turn travels; keys leave out what simply runs from home to home
const T = (n, mid) => tracks([{ t: 0, ...HOME[n] }, ...mid, { t: 1, ...HOME[n + 1] }]);
export const TURN = [0,
  T(1, [{ t: .30, x: 0, y: -560, z: 30, d: 760, pitch: 70, yaw: -3, fov: 44, focus: 760, aper: 1.4 }, { t: .62, x: 0, y: -2350, z: 10, d: 820, pitch: 66, yaw: 6, fov: 44, focus: 800, aper: 1 }]),
  T(2, [{ t: .26, x: 1080, y: -2850, z: 40, d: 1000, pitch: 60, yaw: -24, fov: 40 }, { t: .50, x: 2330, y: -2800, z: 190, d: 1050, pitch: 75, yaw: -30, fov: 40, focus: 1150, aper: .8 }]),
  T(3, [{ t: .36, x: 3900, y: -2860, z: 200, d: 1350, pitch: 77, yaw: 22, fov: 40, focus: 1500 }]),
  T(4, [{ t: .34, x: 4960, y: -2900, z: 190, d: 1900, pitch: 70, yaw: 14, fov: 27, focus: 1800, aper: .5 }, { t: .62, x: 5230, y: -2960, z: 60, d: 1560, pitch: 55, yaw: 10, fov: 30, focus: 1500, aper: .6 }]),
  T(5, [{ t: .46, y: -3440, z: 0, d: 950, pitch: 34, yaw: -8, fov: 32, focus: 900, aper: 1 }]),
  T(6, [{ t: .4, d: 1050, pitch: 4, yaw: 3 }]),
  T(7, [{ t: .5, d: 1750, pitch: 26, yaw: 7, fov: 29 }]),
  T(8, [{ t: .36, x: 4110, y: -3834, d: 1050, pitch: 58, yaw: 26, fov: 36, focus: 1050, aper: 1.1 }])];
export const LW = [0, [.15, .75], [.25, .8], [.3, .8], [.2, .8], [.4, .9], [.15, .7], [.2, .9], [.1, .8]];
export function look(f) { const n = Math.min(8, Math.floor(f)), u = f - n, a = LOOK[n], b = LOOK[n + 1]; if (u <= 0) return { ...a, cx: C[n][0], cy: C[n][1] }; if (u >= 1) return { ...b, cx: C[n + 1][0], cy: C[n + 1][1] }; const k = smoother((u - LW[n][0]) / (LW[n][1] - LW[n][0])), o = {}; let ea = a.az, eb = b.az; if (eb - ea > 180) eb -= 360; if (ea - eb > 180) eb += 360; for (const q in a) o[q] = mix(a[q], b[q], k); o.az = mix(ea, eb, k); o.cx = mix(C[n][0], C[n + 1][0], k); o.cy = mix(C[n][1], C[n + 1][1], k); return o; }
export function camera(f) { const n = Math.min(8, Math.floor(f)), u = f - n; return u <= 0 ? { ...HOME[n] } : u >= 1 ? { ...HOME[n + 1] } : TURN[n](u); }
