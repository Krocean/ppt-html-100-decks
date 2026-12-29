import { clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, hash } from './stage.js';
import { THREE, V3, R0, TAU, U } from './world.js';
export const INTRO = 6.6, TB = 3.22;                      // TB: the moment we miss the curve and leave through the wall
const lerp3 = (a, b, u, o = new V3()) => o.set(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u));

/* ---------- flight inside the tube ---------- */
const om = t => .10 + 2.9 * smooth(span(t, .38, 1.15)) + 1.7 * smooth(span(t, 1.55, 2.8));
const PH = [0]; for (let i = 1; i <= 600; i++) PH[i] = PH[i - 1] + om(i * .01) * .01;
const phRaw = t => { const x = clamp(t, 0, 5.99) * 100, i = Math.floor(x); return mix(PH[i], PH[i + 1], x - i); };
export const PHB = Math.PI, flight = t => PHB - phRaw(TB) + phRaw(t);
export const OUTPH = 217.6 / 360 * TAU;

export const POSE1 = { pos: new V3(-2.6, 17.5, 39), yaw: Math.PI, tgt: new V3(-2.6, 6.0, 0), fov: 36.5, roll: 0 };
const dirOf = (yaw, pit, o = new V3()) => o.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit));

/** camera = { pos, tgt, roll, fov }: the opening */
export function introCam(t, C) {
  if (t < TB) {
    const ph = flight(t), sp = om(t) / 4.7, w = Math.sin(t * 5.1) * .12 * sp;
    const rho = -.35 + .8 * sp + w, y = -.5 + .35 * Math.sin(t * 2.3) - .4 * sp;
    C.pos.set((R0 + rho) * Math.cos(ph), y, -(R0 + rho) * Math.sin(ph));
    /* look along the curve: a little ahead, so that the outer wall comes at us */
    const la = mix(.50, .40, sp), L = R0 + mix(.2, 1.4, sp); C.tgt.set(L * Math.cos(ph + la), y * .4, -L * Math.sin(ph + la));
    C.fov = mix(58, 92, smooth(span(t, .35, 1.4))) + 8 * smooth(span(t, 1.9, 3.1)); C.roll = -.10 - .26 * smooth(span(t, .4, 1.4)) + .05 * Math.sin(t * 3.7);
    return;
  }
  const q = t - TB, e = { pos: C.p0 || (C.p0 = new V3()), tgt: C.t0 || (C.t0 = new V3()) }; if (!C.b) { const b = { pos: new V3(), tgt: new V3() }; introCam(TB - 1e-4, b); C.b = b; }
  const B = C.b, end = smoother(span(q, .5, 2.6)), P = POSE1;
  const z = 43 * (1 - Math.exp(-1.42 * q)), sx = smoother(span(q, .25, 2.5));
  C.pos.set(mix(B.pos.x, P.pos.x, sx), mix(B.pos.y, P.pos.y, smoother(span(q, .12, 2.35))), mix(z + B.pos.z, P.pos.z, end));
  const d0x = B.tgt.x - B.pos.x, d0z = B.tgt.z - B.pos.z, y0 = Math.atan2(d0x, d0z), p0 = Math.atan2(B.tgt.y - B.pos.y, Math.hypot(d0x, d0z));
  const dx = P.tgt.x - C.pos.x, dy = P.tgt.y - C.pos.y, dz = P.tgt.z - C.pos.z; let yT = Math.atan2(dx, dz); if (yT < 0) yT += TAU; const pT = Math.atan2(dy, Math.hypot(dx, dz));
  const s0 = smooth(span(q, 0, .16)), tu = easeInOut(span(q, 0, .74), 1.4), yaw = mix(mix(y0, .02, s0), yT, tu), pit = mix(p0 * (1 - s0), pT, tu);
  dirOf(yaw, pit, C.tgt).multiplyScalar(20).add(C.pos);
  C.fov = mix(100, P.fov, smoother(span(q, .15, 2.4))); C.roll = mix(-.31, 0, smoother(span(q, .1, 1.7)));
}
export const hand1 = S => S.time % 60;
