/* The eye and the hour of every scene: one day, from dawn to dawn. */
import { GATES } from './flock.js';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), H = Math.PI / 2, clamp = x => Math.min(1, Math.max(0, x));
export const lerpLook = (a, b, u, o) => { for (const k in b) o[k] = Array.isArray(b[k]) ? b[k].map((x, i) => a[k][i] + (x - a[k][i]) * u) : a[k] + (b[k] - a[k]) * u; return o; };
const look = o => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'string' ? rgb(o[k]) : o[k]; return r; };
const DAWN = { sTop: '#8FB5D0', sMid: '#D2DDDD', sHor: '#FBEFD9', sGr0: '#F3E8D5', sGr1: '#D6D4CB', sGlow: '#FFD07A', sG: [-.42, .02, .42, .85], sDeep: [0, 0, 0, 0], uInk: '#15171C', uAmb: '#16202C', uSunC: '#7A4A20', uLampC: '#000000', uLamp: [0, 0, 0, 1], uLineC: '#15171C', uCloudC: '#FFF6E6', uVig: [...rgb('#7F9DB3'), .34], uAir: [1300, 5200], uCloud: .55, uLine: .9, uStars: 0, uSlit: [0, .02, 0, .4] };
const DAY = { ...DAWN, sTop: '#5F9CC6', sMid: '#A9CFE2', sHor: '#F2F1E6', sGr0: '#E9ECE4', sGr1: '#BCD3E2', sGlow: '#FFF3D2', sG: [.7, .1, .5, .55], uSunC: '#3A3630', uAmb: '#1B2C3C', uCloudC: '#FFFFFF', uCloud: .8, uVig: [...rgb('#4F86AE'), .3], uAir: [1500, 9000] };
const NOON = { ...DAY, sTop: '#BCD3E2', sMid: '#E3E9E6', sHor: '#F7F1E4', sGr0: '#F5EFE4', sGr1: '#E2DDD0', sGlow: '#FFE3B0', sG: [.5, .05, .4, .5], uCloud: .35, uVig: [...rgb('#9DB9CB'), .35], uAir: [1500, 6000] };
const STILL = { ...DAWN, sTop: '#C9C3C4', sMid: '#EADFD3', sHor: '#F8EBD8', sGr0: '#F1E4D2', sGr1: '#DCCFC2', sGlow: '#FFE2B4', sG: [.34, .03, .3, .5], uCloud: .22, uVig: [...rgb('#A79A9C'), .3], uAir: [1400, 5200], uAmb: '#1C2028', uSunC: '#4A3428' };
const WELL = { ...DAWN, sTop: '#D9A878', sMid: '#EFC79A', sHor: '#F6DDB8', sGr0: '#F3CF9E', sGr1: '#F0C592', sDeep: [...rgb('#0B0D13'), 1], sG: [0, 0, .4, 0], uCloud: 0, uLine: .9, uVig: [...rgb('#C98A5A'), .0], uAir: [900, 1500], uAmb: '#1D2430', uSunC: '#5A3420', uLampC: '#C98A5A', uLamp: [0, -1500, 0, 520] };
const DUSK = { ...DAWN, sTop: '#54688C', sMid: '#C59A9A', sHor: '#FFC98C', sGr0: '#F0B58A', sGr1: '#8C7A8C', sGlow: '#FFD07A', sG: [.12, .03, .5, .95], uCloudC: '#FFD9B0', uCloud: .6, uAmb: '#1A2234', uSunC: '#8A4A24', uVig: [...rgb('#3E4C6E'), .5], uAir: [1500, 6500] };
const EVE = { ...DAWN, sTop: '#7E93B4', sMid: '#B9C3D2', sHor: '#EFDCD0', sGr0: '#E3D5CD', sGr1: '#AFB6C6', sGlow: '#FFCFA8', sG: [-.5, .01, .36, .55], uCloudC: '#F2DDD6', uCloud: .3, uAmb: '#1C2436', uSunC: '#4A3030', uVig: [...rgb('#6A7D9E'), .4], uAir: [1500, 17000] };
const NIGHT = { ...DAWN, sTop: '#0D1424', sMid: '#1B2943', sHor: '#33466A', sGr0: '#1A2338', sGr1: '#0C111E', sGlow: '#6F86AE', sG: [.42, .0, .5, .35], uInk: '#0C0F17', uAmb: '#2C3C5C', uSunC: '#101010', uLampC: '#E8A24A', uLamp: [-268, 170, 90, 165], uLineC: '#F5EFE4', uCloudC: '#3C5078', uCloud: .35, uLine: .7, uStars: .9, uVig: [...rgb('#05070D'), .55], uAir: [1600, 9000], uSlit: [-268 / 1250, .0125, 1.1, .4] };
const AGAIN = { ...DAWN, sTop: '#BCD3E2', sMid: '#E6E8E2', sHor: '#FBF1DF', sGlow: '#FFD98F', sG: [.42, .01, .34, .7], uCloud: .3, uVig: [...rgb('#9BB6C8'), .3], uAir: [1500, 17000] };
/** the hour between night and the next dawn: the door opens and the morning comes through */
const BREAK = look({ sTop: '#54689E', sMid: '#D88F7E', sHor: '#FFC272', sGr0: '#F2AE6E', sGr1: '#80708C', sGlow: '#FFCB66', sG: [-.2, .02, .55, 1], uCloudC: '#FFC79A', uCloud: .7, uVig: [...rgb('#3E4C6E'), .4] });
export const daybreak = (o, w) => { for (const k in BREAK) o[k] = Array.isArray(BREAK[k]) ? o[k].map((x, i) => x + (BREAK[k][i] - x) * w) : o[k] + (BREAK[k] - o[k]) * w; o.uSlit = [o.uSlit[0], o.uSlit[1] + .12 * w * w, o.uSlit[2] * (1 - .74 * w), o.uSlit[3] + .5 * w]; };
/** how far the word is turned: 0 = 넓게, 1 = 깊게 */
export const turnOf = S => { const u = clamp((S.time - S.user.tt) / .9); return S.user.ta + (S.user.tb - S.user.ta) * u * u * (3 - 2 * u); };
/** where the gate camera stands: 0..3 */
export const gateOf = S => { const u = clamp((S.time - S.user.gt - .3) / 2.2), g = q => Math.min(3, q); return g(S.user.ga) + (g(S.user.gb) - g(S.user.ga)) * u * u * u * (u * (u * 6 - 15) + 10); };
/** 0..1: the flock has passed the last gate, and we look after it */
export const pastOf = S => { const u = clamp((S.time - S.user.gt - .3) / 2.2), e = u * u * u * (u * (u * 6 - 15) + 10), g = q => +(q > 3); return g(S.user.ga) + (g(S.user.gb) - g(S.user.ga)) * e; };
const C = o => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, dist: 1250, f: 1250, shift: -200, sx: 0, ...o });
export const SCENES = {
  1: { cam: S => C({ yaw: -H * (1 - turnOf(S)) + S.px * .035, shift: -206 }), look: look(DAWN) },
  2: { cam: S => C({ yaw: -S.px * .02, shift: -30 }), look: look(DAY) },
  3: { cam: S => C({ yaw: S.px * .06, shift: -232 }), look: look(NOON) },
  4: { cam: S => { const g = gateOf(S) * 200; return C({ x: g, yaw: 0, y: 40, shift: -200 + 40, sx: g - 150 - 440 * pastOf(S) }); }, look: look(STILL) },
  5: { cam: S => C({ x: S.px * 34, z: S.py * 24, pitch: H, dist: 0, f: 640, shift: 0, roll: 0 }), look: look(WELL) },
  6: { cam: S => C({ yaw: -S.px * .05, shift: -196 }), look: look(DUSK) },
  7: { cam: S => C({ yaw: S.px * .01, shift: -182 }), look: look(EVE) },
  8: { cam: S => C({ yaw: S.px * .03, shift: -232 }), look: look(NIGHT) },
  9: { cam: S => C({ shift: -92 }), look: look(AGAIN) }
};
/** how the flock goes from one scene to the next: total seconds, spread of the starts, share of the sweep, sweep direction and length, centre, axis + turns, widening, arc, wind */
export const TURNS = {
  '1-2': { dur: 2.6, spread: .8, share: .75, sweep: [1, .1, 0, 1000], c: [0, 260, 0], ax: [0, 1, .2, 0], ex: .1, arc: [-120, 120, 420, 1], no: [150, .005, .8, 0] },
  '2-3': { dur: 2.6, puff: 0, spread: .7, share: .5, sweep: [1, 0, 0, 1400], c: [262, 268, 0], ax: [0, .5, 1, 6.2831853], ex: .35, arc: [0, 0, 0, 0], no: [120, .004, .8, 0] },
  '3-4': { dur: 2.2, spread: .6, share: .8, sweep: [-1, .2, 0, 900], c: [0, 260, 0], ax: [0, 1, 0, 0], ex: 0, arc: [-260, 90, 260, 1], no: [110, .006, .8, 0] },
  '4-5': { dur: 2.8, puff: 1.7, spread: .9, share: .85, sweep: [-1, 0, 0, 1200], c: [0, 0, 0], ax: [0, 1, 0, 6.2831853], ex: .12, arc: [0, -200, 0, .5], no: [90, .005, .8, 0] },
  '5-6': { dur: 2.8, puff: 1.8, spread: .7, share: .8, sweep: [0, -1, 0, 6000], c: [120, 200, -100], ax: [0, 1, .3, -6.2831853], ex: .1, arc: [0, 120, 0, 1], no: [140, .004, .8, 0] },
  '6-7': { dur: 2.8, spread: .8, share: .5, sweep: [1, .3, 0, 700], c: [150, 232, -120], ax: [0, 0, 1, 0], ex: .5, arc: [0, 260, 300, 1], no: [200, .004, .8, 0] },
  '7-8': { dur: 2.6, puff: 1.6, spread: .9, share: .4, sweep: [1, 0, 0, 9000], c: [-300, 250, 0], ax: [0, 1, 0, 0], ex: .2, arc: [240, 260, 700, 1], no: [160, .004, .8, 0] },
  '8-9': { dur: 2.8, puff: 2.2, spread: .9, share: .8, sweep: [1, .1, 0, 800], c: [-268, 220, 0], ax: [0, 0, 1, 0], ex: .15, arc: [60, 150, 330, 1], no: [170, .005, .8, 0] },
  any: { dur: 2.4, spread: .7, share: .5, sweep: [1, 0, 0, 1000], c: [0, 230, 0], ax: [0, 1, 0, 0], ex: .2, arc: [0, 120, 260, 1], no: [140, .005, .8, 0] }
};
