import { clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, hash } from './stage.js';
import { THREE, U, V3, V4, R0, TAU } from './world.js';
const M = new THREE.Matrix4(), D2 = Math.PI / 180, V = (x, y, z) => new V3(x, y, z);

/* ---------- cameras: "put the point c on the pixel px, py, seen from there" ---------- */
export const A1 = { c: V(0, 6, 0), d: 40.66, el: 16.43, az: 0, fov: 36.5, px: 716, py: 376 };
const A2 = { c: V(0, 0, 0), d: 42, el: 0, az: 0, fov: 36.5, px: 936, py: 178 };
const A3 = { c: V(0, 0, 0), d: 42, el: 0, az: 0, fov: 36.5, px: 82, py: 452 };
const A4o = { c: V(0, 0, -13), d: 86, el: 30, az: 0, fov: 36.5, px: 640, py: 392 }, A4 = { c: V(0, 0, 0), d: 51, el: 40, az: 0, fov: 36.5, px: 838, py: 416 };
const A7 = { c: V(0, 0, 0), d: 36, el: 40, az: 0, fov: 36.5, px: 640, py: 342 };
const A9 = { c: V(0, 0, 0), d: 33.4, el: 70, az: 0, fov: 36.5, px: 640, py: 352 };
const mx = (a, b, u) => ({ c: a.c.clone().lerp(b.c, u), d: Math.exp(mix(Math.log(a.d), Math.log(b.d), u)), el: mix(a.el, b.el, u), az: mix(a.az, b.az, u), fov: mix(a.fov, b.fov, u), px: mix(a.px, b.px, u), py: mix(a.py, b.py, u) });
const f0 = V(0, 0, 0), r0 = V(0, 0, 0), u0 = V(0, 0, 0);
export function aim(a, C) {
  const e = a.el * D2, z = a.az * D2; f0.set(-Math.sin(z) * Math.cos(e), -Math.sin(e), -Math.cos(z) * Math.cos(e)); r0.set(Math.cos(z), 0, -Math.sin(z)); u0.crossVectors(r0, f0);
  const k = 2 * a.d * Math.tan(a.fov * D2 / 2) / 720, sx = -(a.px - 640) * k, sy = (a.py - 360) * k;
  C.pos.copy(a.c).addScaledVector(f0, -a.d).addScaledVector(r0, sx).addScaledVector(u0, sy); C.tgt.copy(C.pos).addScaledVector(f0, 20); C.fov = a.fov; C.roll = 0; C.k = k; return C;
}
/* the tunnel, seen from second "sec" */
const PSEC = s => (s - 44.5) * D2;
export function tunnelCam(sec, C, add = 0) {
  const p = PSEC(sec) + add, f = V(-Math.sin(p), 0, -Math.cos(p)), o = V(Math.cos(p), 0, -Math.sin(p)), rho = -.9;
  C.pos.set((R0 + rho) * Math.cos(p), .35, -(R0 + rho) * Math.sin(p)); C.tgt.copy(C.pos).addScaledVector(f, 20 * Math.cos(9 * D2)).addScaledVector(o, 20 * Math.sin(9 * D2)); C.tgt.y -= .1; C.fov = 56; C.roll = -.05; return C;
}
const A6 = Q => { const h = Math.max(9.4, 5 * Q * 1.252); return { c: V(0, h * .36, 0), d: h * 2.84, el: 8, az: 0, fov: 20, px: 905, py: 360, h }; };
/* the line of page 6 stays: on page 7 it hangs in front of all four */
function line7(O, C, k) { O.line.u.uLeft.value = 0; O.line.mesh.visible = k > .002; const f = C.tgt.clone().sub(C.pos).normalize(), r = V(0, 0, 0).crossVectors(f, V(0, 1, 0)).normalize(), uu = V(0, 0, 0).crossVectors(r, f), D = 30, kk = 2 * D * Math.tan(C.fov * D2 / 2) / 720; O.line.mesh.position.copy(C.pos).addScaledVector(f, D).addScaledVector(uu, (360 - 168) * kk); O.line.mesh.quaternion.setFromRotationMatrix(M.makeBasis(r, uu, f.clone().negate())); O.line.mesh.scale.set(1500 * kk * Math.max(k, .001), 24 * kk, 1); O.line.u.uAmp.value = 1.5 * smooth(k); }
const lerpCam = (A, B, u, C) => { C.pos.lerpVectors(A.pos, B.pos, u); C.tgt.lerpVectors(A.tgt, B.tgt, u); C.fov = mix(A.fov, B.fov, u); C.roll = mix(A.roll, B.roll, u); return C; };
const cam = () => ({ pos: V(0, 0, 0), tgt: V(0, 0, 0), fov: 40, roll: 0 }), Ca = cam(), Cb = cam();

/* ---------- small helpers for the bodies ---------- */
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), ee = new THREE.Euler(), pp = V(0, 0, 0), ss = V(1, 1, 1);
const quat = (q, x, y, z) => q.setFromEuler(ee.set(x, y, z, 'YXZ'));
export const ringCoil = (i, s = 1, rot = 0) => { const a = (i + .5) / 16 * TAU + rot; return { x: R0 * s * Math.cos(a), y: 0, z: -R0 * s * Math.sin(a), q: quat(new THREE.Quaternion(), 0, a, 0), s }; };
export function putCoils(O, list) { const c = O.coils; let n = 0; for (const o of list) { if (!o || o.s <= .001) continue; M.compose(pp.set(o.x, o.y, o.z), o.q, ss.setScalar(o.s)); c.setMatrixAt(n, M); c.look.set([o.ghost || 0, o.heat || 0, 0, o.ga ?? 1], n * 4); n++; } c.count = n; c.visible = n > 0; c.instanceMatrix.needsUpdate = true; c.geometry.attributes.iK.needsUpdate = true; }
const mixBody = (a, b, u, lift = 0, spin = 0) => { const q = a.q.clone().slerp(b.q, u); if (spin) q.premultiply(quat(q2, 0, spin * Math.sin(u * Math.PI), 0)); return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) + lift * Math.sin(u * Math.PI), z: mix(a.z, b.z, u), q, s: mix(a.s, b.s, u), ghost: mix(a.ghost || 0, b.ghost || 0, u), ga: mix(a.ga ?? 1, b.ga ?? 1, u), heat: mix(a.heat || 0, b.heat || 0, u) }; };
function putHoops(O, list) { const h = O.hoops; let n = 0; for (const o of list) { if (!o || o.b <= .003 || o.s <= .001) continue; M.compose(pp.set(o.x, o.y, o.z), o.q, ss.set(o.s, o.s, o.s * (o.t || 1))); h.setMatrixAt(n, M); h.look.set([o.hue, o.b, o.arc ?? 1.01, o.id || 0], n * 4); n++; } h.count = n; h.visible = n > 0; h.instanceMatrix.needsUpdate = true; h.geometry.attributes.iK.needsUpdate = true; }

/* ---------- page 1 ---------- */
export function hall(O, k, ring, dig, count, hand) {
  O.hall.grp.visible = k > .003; O.hall.u.uHall.value = k; O.hall.u.uLamps.value = .95 * k; putCoils(O, Array.from({ length: 16 }, (_, i) => ringCoil(i))); O.plasma.mesh.visible = ring > 0; O.plasma.u.uAmp.value = ring; U.uRingI.value = ring;
  O.digits.grp.visible = dig > 0; O.digits.u.uAmp.value = dig; O.digits.set(count); O.digits.grp.position.set(0, 5.45, -1.5); O.digits.grp.scale.setScalar(11.4); O.digits.grp.rotation.set(-.18, 0, 0);
  O.dial.mesh.visible = dig > 0; O.dial.u.uAmp.value = dig; O.dial.u.uSec.value = count; O.dial.u.uHand.value = hand;
}
/* the real 48 seconds */
export function run(S) { const r = S.user.run; if (r === undefined || r === null) return null; const t = S.time - r; return t < 0 ? 0 : t; }
function page1(S, O, C) {
  aim(A1, C); U.uKey.value = .95; C.pos.x += S.px * 1.6; C.pos.y -= S.py * .8; const t = run(S), h = S.time % 60;
  if (t === null) return hall(O, 1, 1, 1, 48, h);
  const on = t < 48 ? 1 : t < 51.5 ? 1 - .97 * easeOut(span(t, 48, 48.5), 2) : .03 + .97 * smoother(span(t, 51.5, 53)); hall(O, 1, on, Math.max(.35, on), Math.min(48, t), t < 48 ? t : 48);
}
/* ---------- page 2 ---------- */
const AV2 = [[330, 330, 330, 260]];
function star(S, O, k) { const near = Math.exp(-Math.pow(Math.hypot(S.px - .46, S.py + .5) / .55, 2)); O.sun.grp.visible = true; O.sun.u.uC.value.set(0, 0, 0, .20 + .10 * near); O.sun.u.uStar.value = 1; O.sun.u.uSurf.value = 0; O.sun.u.uAmp.value = k * (.95 + .5 * near); return near; }
/* ---------- page 3 ---------- */
const SUNR = 16, MAGPX = [742, 296];
function magnetAt(S) { const k = 2 * 42 * Math.tan(18.25 * D2) / 720; return [(MAGPX[0] - A3.px) * k, -(MAGPX[1] - A3.py) * k]; }
export const MAG0 = .55;
/* ---------- page 5 ---------- */
function tunnel(S, O, sec, k = 1) {
  O.wall.mesh.visible = true; const far = smooth(span(sec, 60, 170)); U.uFill.value.set(mix(-60, 24, far) * D2, mix(108.5, 24.5, far) * D2, 2.2 * D2); O.plasma.mesh.visible = true; O.plasma.u.uIn.value = 1; O.plasma.u.uAmp.value = .55 * k; U.uPls.value = .42 * k; U.uRingI.value = 0;
  O.wall.u.uLamp.value = 0; U.uHead.value = (.10 + .75 * smooth(span(sec, 50, 80))) * k; U.uFog.value = .034;
  for (const n of ['w20', 'w30', 'w48', 'w300', 'ruler']) { O[n].mesh.visible = true; O[n].u.uAmp.value = k * (n === 'w300' ? 1 : n === 'w48' ? 1.05 : .85); } O.ruler.u.uDraw.value = 48.4; O.ruler.u.uAmp.value = k;
}
/* ---------- page 6: ten hoops are what goes in ---------- */
const X6 = 2.25, R6 = 2.05, flat = quat(new THREE.Quaternion(), Math.PI / 2, 0, 0);
function stack(i, Q, h) { // 0..9 cyan, 10..109 magenta
  if (i < 10) return { x: -X6, y: i * .5 + .25, z: 0, q: flat, s: R6, hue: 1, b: .95, id: i }; const j = i - 10, a = clamp(Q * 10 - j); return { x: X6, y: j * .5 + .25, z: 0, q: flat, s: R6, hue: 0, b: a > .01 ? (j % 10 === 9 ? 2.2 : .85) : 0, arc: a > .98 ? 1.01 : a, id: i };
}
const mirror = (o, k) => o && o.b > 0 && o.y < 4 ? { ...o, y: -o.y - .35, b: o.b * k * Math.exp(-o.y * .75) } : null;
function page6(S, O, C, Q) { const a = A6(Q); aim(a, C); const L = Array.from({ length: 110 }, (_, i) => stack(i, Q)); putHoops(O, [...L, ...L.map(o => mirror(o, .07))]); line6(O, 1, a.h); }
function line6(O, k, h) { O.line.u.uLeft.value = smooth(span(h, 9.6, 11)); O.line.mesh.quaternion.identity(); O.line.mesh.visible = k > .002; O.line.mesh.position.set(0, 5.0, R6 * 1.02); O.line.mesh.scale.set(h * 4.2 * Math.max(k, .001), h * .035, 1); O.line.u.uAmp.value = 1.5 * smooth(k); }
export const lineY = (Q, y = 5) => { const a = A6(Q); return 360 - (y - a.c.y) * Math.cos(8 * D2) / (a.h * 1.0) * 720 / (2 * 2.84 * Math.tan(10 * D2)); };
export const towerX = (Q, side) => { const a = A6(Q); return a.px + side * X6 / a.h * 720 / (2 * 2.84 * Math.tan(10 * D2)); };
/* ---------- page 7: four machines ---------- */
export const SITES = [[-15.2, .8], [-5.5, -1.2], [4.3, -1.2], [14.1, .8]], RS = 3.9, CS = .262;
export const YEARS = [2027.5, 2028, 2028.5, 2034.5];
const done = (yr, i) => smooth(span(yr, YEARS[i] - .45, YEARS[i])), NOW = 2026.99;
function coil7(j, yr, S) { // 0..17 SPARC, 18 BEST, 19..27 ITER
  const t = S.time * .05; const q = (x, y, z) => quat(new THREE.Quaternion(), x, y, z);
  if (j < 18) { const a = (j + .5) / 18 * TAU + t, [x, z] = SITES[0], has = j < 8, d = done(yr, 0); return { x: x + RS * .82 * Math.cos(a), y: 0, z: z - RS * .82 * Math.sin(a), q: q(0, a, 0), s: CS * .82, ghost: has ? 0 : 1, heat: has ? .30 : 0, ga: has ? 1 : .20 + .85 * d }; }
  if (j === 18) { const [x, z] = SITES[1]; return { x, y: 1.0, z, q: q(0, .55 + .25 * Math.sin(S.time * .22), 0), s: CS * 2.15, ghost: 0, heat: .30 }; }
  if (j < 28) { const k = j - 19, a = (k + .5) / 9 * TAU - t, [x, z] = SITES[3], has = k < 6, d = done(yr, 3); return { x: x + RS * Math.cos(a), y: 0, z: z - RS * Math.sin(a), q: q(0, a, 0), s: CS * 1.32, ghost: has ? 0 : 1, heat: has ? .30 : 0, ga: has ? 1 : .20 + .85 * d }; }
  return null;
}
function site7Hoop(i, yr, S) { // the feet of the machines, and the hoops of the machine that fires along a line
  const m = i % 4, n = Math.floor(i / 4), [x, z] = SITES[m]; if (m === 2) { if (n >= 9) return null; return { x: x + (n - 4) * .80 * (1 + .0 * n), y: .3, z, q: quat(new THREE.Quaternion(), 0, Math.PI / 2, 0), s: 1.75 - .16 * (4 - Math.abs(n - 4)) * .0 + .12 * Math.abs(n - 4), hue: .15 + .85 * done(yr, 2), b: .16 + .22 * done(yr, 2) + .40 * Math.pow(.5 + .5 * Math.sin(S.time * 1.6 - Math.abs(n - 4) * .8), 3), id: i }; }
  if (n > 1) return null; return { x, y: -2.15, z, q: flat, s: (m === 0 ? 4.1 : m === 1 ? 3.2 : 5.0) + n * .28, hue: .15, b: n ? .16 : .42, id: i };
}
function machines(S, O, yr, k) { // plasma of the promised years, in cyan: not yet
  for (const [j, m, r] of [[0, 0, RS * .82], [1, 1, 3.0], [2, 3, RS]]) { const p = O.mini[j], d = done(yr, m) * k; p.mesh.visible = d > .01; if (d > .01) { p.mesh.position.set(SITES[m][0], m === 1 ? .1 : 0, SITES[m][1]); p.mesh.scale.setScalar(r / R0 * (.9 + .1 * d)); p.u.uAmp.value = d * .8; p.u.uMix.value = 1; } }
  const b = O.sun; b.grp.visible = k > .01; b.u.uC.value.set(SITES[2][0], .3, SITES[2][1], .78 * k + 1e-3); b.u.uStar.value = 0; b.u.uSurf.value = .62; b.u.uAmp.value = k * (1.0 + .15 * Math.sin(S.time * 3.1) + .5 * done(yr, 2));
}
function floor7(O, k) { O.hall.grp.visible = k > .003; O.hall.u.uHall.value = k; O.hall.u.uLamps.value = .9 * U.uKey.value * k; O.hall.fl.position.y = 6.2; O.hall.wa.visible = true; for (const x of [O.hall.stand, O.hall.gan, O.hall.cat]) x.visible = false; }
/* ---------- page 8: one rib, one year ---------- */
const RIB = 3.3, A8 = { pos: V(-.5, -.5, 5.6), tgt: V(-.15, -.25, -20), fov: 58, roll: 0 };
export const stay = n => n < 9.5 ? 9 : n > 23.5 ? 24 : n;
export const exitYears = S => S.user.exit ?? 9;
function rib(i, n, S) { const vis = clamp(n - i + .35); return { x: 0, y: 0, z: -(i) * RIB, q: quat(new THREE.Quaternion(), 0, 0, 0), s: vis > .02 ? 1 : 0, heat: .0 }; }
export const project = (v, cam) => { const p = v.clone().project(cam); return [640 + p.x * 640, 360 - p.y * 360, p.z]; };
function exitAt(O, n, k) { O.exit.grp.visible = k > .002; O.exit.door.position.z = O.exit.glow.position.z = -n * RIB - .4; O.exit.ex.set(0, 0, -n * RIB, 1.0); O.exit.u.uAmp.value = k; O.exit.u.uFlood.value = 0; O.coils.material.uniforms.uSpot.value.set(0, 0, -n * RIB + .5); O.coils.material.uniforms.uSpotC.value.set(.75, .9, 1, 15 * k); }
/* ---------- page 9: seen from above ---------- */
function page9(S, O, fire, dieU) {
  U.uPls.value = .55 * smooth(Math.max(1 - dieU, fire) * 5);
  O.wall.mesh.visible = true; O.wall.u.uClip.value = -.2; O.hall.grp.visible = false; const life = Math.max(1 - dieU, fire), front = (1 - life) * 3.5; if (front > .02) U.uFill.value.set(front, Math.max(.001, TAU - 2 * front), .7); const p = O.plasma; p.mesh.visible = life > .002; p.mesh.position.x = .85 * smooth(span(1 - life, 0, .45)); p.u.uAmp.value = .85 * smooth(life * 3); p.u.uDead.value.set(0, front, .55); U.uRingI.value = .75 * smooth(life * 1.4); U.uKey.value = .62;
  O.wall.u.uHot.value.set(0, 0, 0, (.62 + .08 * Math.sin(S.time * .9)) * smooth(span(1 - life, .08, .5)) * (1 - .6 * fire));
}

/* ================================================================== from page a to page a + 1: u = 0 is page a at rest, u = 1 is page a + 1 at rest */
const Tn = {
  1(u, S, O, C) {
    if (u <= 0) return page1(S, O, C); const e = smoother(span(u, 0, .86)), s = Math.exp(Math.log(.0032) * smoother(span(u, .12, .86))), rot = easeInOut(span(u, 0, .85), 2) * 2.6;
    page1(S, O, C); const a1 = { pos: C.pos.clone(), tgt: C.tgt.clone(), fov: C.fov, roll: 0 }; aim(A2, Cb); lerpCam(a1, Cb, e, C); C.tgt.copy(C.pos).addScaledVector(V(0, 0, 0).lerpVectors(a1.tgt.clone().sub(a1.pos), Cb.tgt.clone().sub(Cb.pos), e), 1); C.roll = -.35 * Math.sin(u * Math.PI);
    const h = 1 - smooth(span(u, .12, .48)), lamps = 1 - smooth(span(u, .52, .86)); O.hall.u.uHall.value = h; O.hall.u.uLamps.value = .95 * lamps * (1 + 3 * smooth(span(u, .15, .45))); O.hall.grp.visible = lamps > .003; for (const z of [O.hall.fl, O.hall.stand, O.hall.gan, O.hall.cat]) z.visible = h > .003; const fade = 1 - smooth(span(u, .5, .72));
    putCoils(O, Array.from({ length: 16 }, (_, i) => ringCoil(i, s, rot))); O.plasma.mesh.scale.setScalar(s); O.plasma.mesh.rotation.y = rot; O.plasma.u.uAmp.value *= mix(1, 1.7, e); U.uRing.value.w = R0 * s; U.uKey.value = .95 * (1 - e * .7) * mix(.25, 1, h);
    O.digits.grp.scale.setScalar(11.4 * s); O.digits.grp.position.set(0, 5.6 * s, -1.5 * s); O.digits.grp.visible = s > .01; O.dial.mesh.scale.setScalar(s); O.dial.mesh.position.y = 4.75 * s; O.dial.mesh.rotation.y = 0; O.dial.u.uAmp.value *= fade; if (s < .004) { O.plasma.mesh.visible = false; O.coils.visible = false; }
    star(S, O, smooth(span(u, .30, .56))); needles2(S, O, smooth(span(u, .05, .36)));
  },
  2(u, S, O, C) {
    const e = smoother(span(u, 0, .9)); aim(mx(A2, A3, e), C); C.roll = -.18 * Math.sin(u * Math.PI);
    const near = star(S, O, 1); const g = smoother(span(u, .04, .86)), sun = O.sun.u; sun.uC.value.w = Math.exp(mix(Math.log(.20 + .10 * near), Math.log(SUNR), g)); sun.uStar.value = 1 - smooth(span(g, .12, .52)); sun.uSurf.value = smooth(span(g, .35, .75)); sun.uAmp.value = mix(sun.uAmp.value, 1, g);
    if (u <= 0) return needles2(S, O, 1); needles3(S, O, smooth(span(u, .55, .95)), C); const n = O.needles.u; n.uFrom.value = 0; n.uTo.value = 1; n.uK.value = span(u, .12, .94); n.uPull.value = near; setAv(n, AV2, 0, AV3, 1, u);
  },
  3(u, S, O, C) {
    if (u <= 0) { aim(A3, C); O.sun.grp.visible = true; sunBig(O, SUNR); return needles3(S, O, 1, C); }
    const B = S.user.b ?? 1, b = B * easeInOut(span(u, .50, .95), 2.2), e = smoother(span(u, 0, .62)); const k = b; aim(mx(mx(A3, A4o, e), A4, smoother(k)), C); C.pos.x += S.px * 1.2 * smooth(span(u, .6, 1)); C.roll = -.22 * Math.sin(u * Math.PI);
    const sh = smoother(span(u, 0, .42)); if (sh < 1) { O.sun.grp.visible = true; sunBig(O, mix(SUNR, .02, sh)); O.sun.u.uC.value.set(0, 0, -13 * sh, mix(SUNR, .02, sh)); O.sun.u.uAmp.value = 1; } needles3(S, O, 1 - smooth(span(u, 0, .3)), C); O.sun.grp.visible = sh < 1;
    vessel(S, O, b, smooth(span(u, .25, .6))); const n = O.needles.u; n.uFrom.value = 1; n.uTo.value = 2; n.uK.value = span(u, .04, .66); n.uAmp.value = 1; setAv(n, AV3, 0, AV4, 1, u);
  },
  4(u, S, O, C) {
    const B = S.user.b ?? 1; if (u <= 0) { aim(mx(A4o, A4, smoother(B)), C); C.pos.x += S.px * 1.2; vessel(S, O, B, 1); const n = O.needles.u; n.uFrom.value = n.uTo.value = 2; setAv(n, AV4, 0, AV4, 1, 0); return; }
    const b = mix(B, 1, smooth(span(u, 0, .12))), sec = S.user.sec ?? 48; aim(mx(A4o, A4, smoother(b)), Ca); Ca.pos.x += S.px * 1.2 * (1 - u); tunnelCam(sec, Cb); const P = PSEC(sec);
    vessel(S, O, b, 1 - smooth(span(u, .18, .52))); const n = O.needles.u; n.uFrom.value = n.uTo.value = 2; n.uAmp.value = mix(1, .5, u); n.uSize.value = mix(1, .10, smooth(span(u, .2, .6))); setAv(n, AV4, 0, AV4, 0, u);
    /* once around the outside, then in along the tangent */
    const w = easeInOut(span(u, .02, .80), 2), f = V(-Math.sin(P), 0, -Math.cos(P)), o = V(Math.cos(P), 0, -Math.sin(P)); const P1 = Cb.pos.clone().addScaledVector(f, -30).addScaledVector(o, 7).add(V(0, 13, 0)), P2 = Cb.pos.clone().addScaledVector(f, -14).addScaledVector(o, .4).add(V(0, .6, 0));
    const c3 = new THREE.CubicBezierCurve3(Ca.pos, P1, P2, Cb.pos); c3.getPoint(w, C.pos); const la = smoother(span(u, .10, .74)), d0 = Ca.tgt.clone().sub(Ca.pos).normalize(), d1 = Cb.tgt.clone().sub(Cb.pos).normalize(); const mid = V(R0 * Math.cos(P - .1) * .8, 0, -R0 * Math.sin(P - .1) * .8).sub(C.pos).normalize(); d0.lerp(mid, smooth(span(u, 0, .4))).lerp(d1, la).normalize(); C.tgt.copy(C.pos).addScaledVector(d0, 20); C.tgt.y -= S.py * .5 * smooth(span(u, .6, 1)); C.fov = mix(Ca.fov, Cb.fov, la) + 14 * Math.sin(span(u, .3, 1) * Math.PI); C.roll = mix(0, Cb.roll, la) - .3 * Math.sin(span(u, .1, .95) * Math.PI);
    const tk = smooth(span(u, .62, .95)); tunnel(S, O, sec, 1); O.plasma.mesh.scale.y = mix(.74, 1, smooth(span(u, .2, .55))); O.plasma.u.uA.value = mix(.95, 1, u); O.plasma.u.uIn.value = smooth(span(u, .66, .82)); O.plasma.u.uAmp.value = mix(.8, .55, tk);
    U.uFill.value.set(U.uFill.value.x - (1 - tk) * 3, mix(TAU + .1, U.uFill.value.y, tk) + (1 - tk) * 0, U.uFill.value.z); if (tk <= 0) U.uFill.value.set(0, 20, .2);
    for (const n of ['w20', 'w30', 'w48', 'w300', 'ruler']) { const k = smooth(span(u, .70, .95)); O[n].u.uAmp.value *= k; O[n].mesh.visible = k > .01; } U.uFog.value = mix(.0, .034, tk); U.uHead.value *= tk; O.wall.u.uLamp.value = 1 - smooth(span(u, .55, .8)); U.uRingI.value = 1 - smooth(span(u, .6, .8));
    const z = 1.75 * (1 - easeInOut(span(u, .20, .80), 1.5)); O.wall.mesh.visible = u > .16; O.wall.u.uBlow.value.set(P - .75, 0, u < .80 ? z : -1, .30); R_rush(O, .10 * Math.sin(span(u, .45, 1) * Math.PI));
  },
  5(u, S, O, C) {
    const sec = S.user.sec ?? 48, Q = S.user.q ?? .67; if (u <= 0) { tunnelCam(sec, C); C.tgt.y -= S.py * .5; tunnel(S, O, sec); needlesIn(S, O, 1); return; }
    const go = easeIn(span(u, 0, .62), 2.2), off = smooth(span(u, .10, .40)); tunnelCam(sec, Ca, go * 2.3); const A = A6(Q); aim(A, Cb); const w = easeInOut(span(u, .34, .98), 2.0);
    if (u < .5) { tunnel(S, O, sec, 1 - off); needlesIn(S, O, 1 - off); O.wall.mesh.visible = u < .44; for (const n of ['w20', 'w30', 'w48', 'w300', 'ruler']) O[n].mesh.visible = off < .98; }
    R_rush(O, .12 * Math.sin(span(u, .05, .6) * Math.PI)); const L = [], P = PSEC(sec) + 2.3 * .75; for (let i = 0; i < 110; i++) { const st = stack(i, Q); const a = P - .9 + (i < 17 ? i * .20 + .1 : (i - 17) * .034), k = smoother(span(u, .42 + .22 * hash(i * 3.1), .74 + .24 * hash(i * 3.1))), on = smooth(span(u, .10 + .12 * hash(i), .30 + .12 * hash(i)));
      const t = { x: R0 * Math.cos(a), y: 0, z: -R0 * Math.sin(a), q: quat(new THREE.Quaternion(), 0, a, 0), s: 3.1, hue: i < 10 ? 1 : 0, b: (i < 17 ? .9 : .16) * on, id: i }; const o = mixBody(t, st, k, 2.5, 1.4); o.hue = st.hue; o.b = mix(t.b, st.b, k); o.arc = mix(1.01, st.arc ?? 1.01, k); o.id = i; L.push(o); }
    { const z = smooth(span(u, .42, .52)) * (1 - smooth(span(u, .84, .98))); O.hoops.near.set(mix(.5, .04, z), mix(11, 27, z)); } const mid = V(0, 0, 0); let ws = 0; for (const o of L) { mid.x += o.x * o.b; mid.y += o.y * o.b; mid.z += o.z * o.b; ws += o.b; } mid.divideScalar(ws || 1); // the eye follows the hoops
    if (w <= 0) { C.pos.copy(Ca.pos); C.tgt.copy(Ca.tgt); C.tgt.y -= S.py * .5 * (1 - u); C.fov = Ca.fov + 20 * smooth(span(u, 0, .34)); C.roll = Ca.roll - .2 * smooth(span(u, 0, .3)); }
    else { C.pos.lerpVectors(Ca.pos, Cb.pos, easeIn(w, 1.6)); const d = Ca.tgt.clone().sub(Ca.pos).normalize().lerp(mid.sub(C.pos).normalize(), smoother(span(w, 0, .6))).normalize().lerp(Cb.tgt.clone().sub(Cb.pos).normalize(), smoother(span(w, .35, 1))).normalize(); C.tgt.copy(C.pos).addScaledVector(d, 20); C.fov = mix(76, Cb.fov, w); C.roll = -.25 * (1 - smooth(w)); }
    const m = smooth(span(u, .85, 1)); putHoops(O, [...L, ...(m > 0 ? L.map(o => mirror(o, .07 * m)) : [])]); line6(O, smoother(span(u, .78, 1)), A.h);
  },
  6(u, S, O, C) {
    const Q = S.user.q ?? .67, yr = S.user.yr ?? NOW; if (u <= 0) return page6(S, O, C, Q);
    const A = A6(Q), w = smoother(span(u, 0, .92)); aim(A, Ca); aim(mx({ ...A, az: 0 }, { ...A7, az: 360 }, w), C); C.roll = 0; if (u < .42) line6(O, 1 - smooth(span(u, .1, .42)), A.h); else line7(O, C, smoother(span(u, .55, .95)));
    const L = []; for (let i = 0; i < 110; i++) { const a = stack(i, Q), b = site7Hoop(i, yr, S), h = hash(i * 7.7), k = smoother(span(u, .06 + .28 * h, .50 + .34 * h)); if (!b && k >= 1) continue; const t = b || { ...site7Hoop(i % 8, yr, S) || site7Hoop(i % 4, yr, S), b: 0, hue: a.hue }; const o = mixBody(a, t, k, 4 + 5 * h, 2.4); o.hue = mix(a.hue, t.hue, k); o.b = mix(a.b, t.b, k) * (1 - (b ? 0 : smooth(k))); o.arc = 1.01 - (1.01 - Math.min(1.01, a.arc ?? 1.01)) * (1 - k); o.id = i; L.push(o); } putHoops(O, L);
    putCoils(O, Array.from({ length: 28 }, (_, j) => { const c = coil7(j, yr, S), h = hash(j * 5.3), k = smoother(span(u, .30 + .26 * h, .68 + .30 * h)); if (k <= 0) return null; c.y += (1 - k) * 16; c.q.premultiply(quat(new THREE.Quaternion(), 0, (1 - k) * 2.6, 0)); if (c.ghost) c.ga *= k; return c; }));
    machines(S, O, yr, smooth(span(u, .6, .95))); floor7(O, smooth(span(u, .35, .9))); light7(O, smooth(span(u, .35, .9))); C.pos.x += S.px * 1.4 * smooth(span(u, .6, 1));
  },
  7(u, S, O, C) {
    const yr = S.user.yr ?? NOW, n1 = exitYears(S); if (u <= 0) { aim(A7, C); C.pos.x += S.px * 1.4; putCoils(O, Array.from({ length: 28 }, (_, j) => coil7(j, yr, S))); putHoops(O, Array.from({ length: 36 }, (_, i) => site7Hoop(i, yr, S)).filter(Boolean)); machines(S, O, yr, 1); floor7(O, 1); light7(O, 1); line7(O, C, 1); return; }
    const w = easeInOut(span(u, .04, .74), 2.2), n = u < .62 ? 24 : mix(24, n1, easeInOut(span(u, .62, .98), 3)); aim(A7, Ca); Ca.pos.x += S.px * 1.4 * (1 - u); const mid = V(0, 3, 17); C.pos.copy(Ca.pos).multiplyScalar((1 - w) * (1 - w)).addScaledVector(mid, 2 * w * (1 - w)).addScaledVector(A8.pos, w * w); const d0 = Ca.tgt.clone().sub(Ca.pos).normalize(), d1 = A8.tgt.clone().sub(A8.pos).normalize(); d0.lerp(d1, smoother(w)).normalize(); C.tgt.copy(C.pos).addScaledVector(d0, 20); C.fov = mix(Ca.fov, A8.fov, w) + 16 * Math.sin(w * Math.PI); C.roll = -TAU * .5 * Math.sin(w * Math.PI / 2) * 0 - 1.1 * Math.sin(w * Math.PI);
    putCoils(O, Array.from({ length: 28 }, (_, j) => { const a = coil7(j, yr, S), i = (j * 11 + 5) % 28, k = smoother(span(u, .06 + i * .010, .46 + i * .012)); const b = i < 25 ? rib(i, n, S) : { ...rib(24, 24, S), s: 0 }; const o = mixBody(a, b, k, 5, 1.6); if (k >= 1) o.s = b.s; else if (b.s === 0 && i < 25 && k > .9) o.s = a.s; return o; }));
    const g = 1 - smooth(span(u, .22, .60)); putHoops(O, Array.from({ length: 36 }, (_, i) => { const o = site7Hoop(i, yr, S); if (o) o.b *= g; return o; })); machines(S, O, yr, g); if (g < .02) O.sun.grp.visible = false; floor7(O, g); light7(O, g); exitAt(O, n, smooth(span(u, .06, .36))); line7(O, C, 1 - smooth(span(u, 0, .3))); const kk = smooth(span(u, .6, 1)); U.uKey.value = mix(U.uKey.value, .12, kk); C.pos.x += S.px * .8 * kk; C.pos.y -= S.py * .4 * kk;
  },
  8(u, S, O, C) {
    const n = exitYears(S), f = S.user.fire || 0; if (u <= 0) { C.pos.copy(A8.pos); C.tgt.copy(A8.tgt); C.pos.x += S.px * .8; C.pos.y -= S.py * .4; C.fov = A8.fov; C.roll = 0; putCoils(O, Array.from({ length: 25 }, (_, i) => rib(i, n, S))); exitAt(O, n, 1); U.uKey.value = .12; return; }
    const V2 = O.R.V; if (u < .30) { const w = easeIn(span(u, 0, .30), 2.0), hot = smooth(span(u, .05, .20)); C.pos.copy(A8.pos); C.tgt.copy(A8.tgt); C.pos.x += S.px * .8 * (1 - w); C.pos.y -= S.py * .4 * (1 - w); const z = mix(0, -(n * RIB + 1), w); C.pos.x *= 1 - w * .9; C.pos.z += z; C.tgt.z += z; C.fov = A8.fov + 22 * Math.sin(w * Math.PI) - 4 * w; C.roll = -.6 * w; putCoils(O, Array.from({ length: 25 }, (_, i) => rib(i, n, S))); exitAt(O, n, 1); U.uKey.value = .12; V2.uFlood.value.set(0, .02 + 2.2 * w * w, smooth(span(w, .45, 1)) * .14); O.exit.u.uFlood.value = hot; O.coils.material.uniforms.uSpotC.value.set(1, mix(.9, .16, hot), mix(1, .72, hot), 15 * (1 - .55 * hot)); R_rush(O, .12 * w); return; }
    const out = easeInOut(span(u, .28, .74), 1.8); aim({ ...A9, c: V(0, 0, 0).lerpVectors(V(-2.5, 1.5, 12.4), A9.c, out), d: Math.exp(mix(Math.log(4.6), Math.log(A9.d), out)), el: mix(48, A9.el, out), fov: mix(78, A9.fov, out) }, C); C.roll = -.9 * (1 - smoother(span(u, .30, .86))); page9(S, O, f, easeInOut(span(u, .50, .985), 1.5)); const o = easeOut(span(u, .30, .52), 2.2); V2.uFlood.value.set(o * .46, 2.4 - 1.5 * o, .14 * (1 - smooth(span(u, .30, .38)))); O.plasma.u.uAmp.value *= mix(1.4, 1, smooth(span(u, .45, .62)));
  }
};
let rushV = null; const R_rush = (O, k) => O.R.V.uRush.value.set(.5, .5, k);
function sunBig(O, r) { const s = O.sun.u; s.uC.value.set(0, 0, 0, r); s.uStar.value = 0; s.uSurf.value = 1; s.uAmp.value = 1; }
/* places where no needle may lie: [cx, cy, half width, half height] in px */
const AV3 = [[1096, 240, 156, 206], [880, 604, 330, 112]], AV4 = [[240, 180, 200, 140], [1120, 90, 130, 40], [1060, 180, 190, 34]];
function setAv(n, A, a, B, b, u) { for (let i = 0; i < 5; i++) n.uAv.value[i].set(9, 9, 0, 0); const L = u < .5 ? A : B; const k = u < .5 ? 1 - smooth(span(u, .20, .36)) : smooth(u * 2 - 1); L.forEach((r, i) => n.uAv.value[i].set(r[0] / 640 - 1, 1 - r[1] / 360, r[2] / 640 * k + .0001, r[3] / 360 * k)); if (!k) for (let i = 0; i < 5; i++) n.uAv.value[i].z = 0; }
function needles2(S, O, k) { const n = O.needles.u; O.needles.mesh.visible = k > .003; n.uFrom.value = n.uTo.value = 0; n.uK.value = 0; n.uAmp.value = k; const near = Math.exp(-Math.pow(Math.hypot(S.px - .46, S.py + .5) / .55, 2)); n.uPull.value = near; setAv(n, AV2, 0, AV2, 0, 0); }
function needles3(S, O, k, C) {
  const [mx_, my] = magnetAt(S), a = S.user.ang ?? MAG0, kk = 2 * 42 * Math.tan(18.25 * D2) / 720, n = O.needles.u; O.needles.mesh.visible = true; n.uFrom.value = n.uTo.value = 1; n.uK.value = 0; n.uAmp.value = 1; n.uSun.value.set(0, 0, 0, SUNR); n.uMag.value.set(mx_, my, a + (1 - k) * 2.4, 4.3); n.uView.value.set((640 - A3.px) * kk, (A3.py - 360) * kk, 1280 * kk * 1.06, 720 * kk * 1.08); setAv(n, AV3, 0, AV3, 0, 0);
  const m = O.magnet; m.visible = k > .01; m.position.set(mx_ + (1 - k) * 16, my + (1 - k) * 9, 0); m.rotation.set(0, 0, a + (1 - k) * 2.4); m.scale.setScalar(Math.max(.001, k)); const p = O.mini[0]; p.mesh.visible = k > .02; p.mesh.position.copy(m.position); p.mesh.scale.setScalar(.115 * k); p.mesh.rotation.set(1.05, 0, .25); p.u.uAmp.value = k * 1.1; p.u.uMix.value = 0; U.uRing.value.set(m.position.x, m.position.y, 0, 1.6); U.uRingI.value = .9 * k; U.uKey.value = .7;
}
function needlesIn(S, O, k) { const n = O.needles.u; O.needles.mesh.visible = k > .01; n.uFrom.value = n.uTo.value = 2; n.uK.value = 0; n.uAmp.value = .5 * k; n.uSize.value = .10; n.uBend.value = 1; n.uCatch.value = 1; for (let i = 0; i < 5; i++) n.uAv.value[i].set(9, 9, 0, 0); }
export const caught = b => smooth(span(b, .60, .99));
function vessel(S, O, b, k) {
  O.tube.mesh.visible = k > .003; O.tube.u.uBend.value = b; O.tube.u.uAmp.value = k; const n = O.needles.u; O.needles.mesh.visible = true; n.uBend.value = b; n.uCatch.value = caught(b); n.uSize.value = 1; n.uK.value = 0; n.uAmp.value = 1;
  const lit = smooth(span(b, .975, 1)); O.plasma.mesh.visible = lit > .01; O.plasma.mesh.scale.y = .74; O.plasma.u.uA.value = .95; O.plasma.u.uAmp.value = .8 * lit; U.uRingI.value = lit; U.uKey.value = .5;
}
function light7(O, k) { U.uRing.value.set(0, 9, 0, 13); U.uRingI.value = .30 * k; U.uKey.value = mix(U.uKey.value, 1.4, k); O.coils.material.uniforms.uSpot.value.set(-6, 15, 16); O.coils.material.uniforms.uSpotC.value.set(1, .72, .93, 11 * k); }

export function play(a, u, S, O, C) { Tn[a](u, S, O, C); }
export { page9, rib, coil7, NOW, RIB };
