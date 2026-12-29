import * as THREE from 'three';
import { createStage, sceneBlocks, split, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut } from './stage.js';
import { G, edible, shaded, backdrop, studio } from './mats.js';
import { Post } from './post.js';
import { makeCookie } from './cookie.js';
import { makeOne, SC, FLOOR, DMAX, QW, UP1 } from './s1.js';
import { makeTwo } from './s2.js';
import { makeFour, PH, COLS, RC, X5, U5, DAYS } from './s4.js';
import { makeBite, makeRest, eatenAt, YG, HILL, HH, ZB, TOP, ITEMS } from './s6.js';
const $ = s => document.querySelector(s), col = s => new THREE.Color(s);
let gl, scene, cam, post, ck, one, two, four, bite, rest, key, rim, inner, floor, show, blocks = {};
/* ---------- light, lens and backdrop of a scene, all of it can be mixed ---------- */
const look = o => ({ bgA: col(o.bgA), bgB: col(o.bgB), glow: col(o.glow || '#000').multiplyScalar(o.glowK ?? 1), gx: o.gx ?? .5, gy: o.gy ?? .5, gk: o.gk ?? 4, kx: o.key[0], ky: o.key[1], kz: o.key[2], keyC: col(o.keyC || '#fff'), keyI: o.keyI, rx: o.rim[0], ry: o.rim[1], rz: o.rim[2], rimC: col(o.rimC || '#fff'), rimI: o.rimI, env: o.env, exp: o.exp ?? 1, h0: o.haze[0], h1: o.haze[1], focus: o.focus, ap: o.ap ?? 0, bloom: o.bloom ?? .4, vig: o.vig ?? .5 });
const blend = (a, b, u) => { const r = {}; for (const k in a) r[k] = a[k].isColor ? a[k].clone().lerp(b[k], u) : a[k] + (b[k] - a[k]) * u; return r; };
const LK = {
  lava: look({ bgA: '#0d0502', bgB: '#1a0a05', glow: '#c8703a', glowK: .32, gy: .62, gk: 7, key: [-1.6, 4.2, 1.9], keyC: '#ffd8b0', keyI: 3.0, rim: [3, 2.4, .9], rimC: '#ff8a4a', rimI: 1.6, env: .42, exp: 1.15, haze: [1.4, 4.2], focus: 1.4, ap: 0, bloom: .7, vig: .9 }),
  one: look({ bgA: '#0c0706', bgB: '#17100d', glow: '#54402f', glowK: .42, gx: .5, gy: .50, gk: 3.4, key: [-3.0, 6.2, 7.6], keyC: '#fff0da', keyI: 2.7, rim: [3.5, 4.5, -6], rimC: '#ffb877', rimI: 3.6, env: .62, exp: 1.10, haze: [11.5, 17], focus: 9.7, ap: 3.2, bloom: .13, vig: .75 }),
  two: look({ bgA: '#24110a', bgB: '#3a1c10', glow: '#000', key: [-6.5, 5.2, -3.4], keyC: '#fffaf2', keyI: 2.6, rim: [4, 5, 6], rimC: '#fff2e2', rimI: .5, env: .66, exp: 1.26, haze: [60, 80], focus: 15, ap: 0, bloom: .2, vig: .45 }),
  three: look({ bgA: '#1a0702', bgB: '#5a1e08', glow: '#ff6a1a', glowK: .8, gx: .58, gy: .74, gk: 3, key: [-5.5, 3.2, 4.6], keyC: '#ffb878', keyI: 3.4, rim: [2.5, 3.4, -6], rimC: '#ff6a20', rimI: 6.5, env: .30, exp: 1.12, haze: [12, 26], focus: 7.4, ap: 1.6, bloom: .8, vig: .8 }),
  four: look({ bgA: '#24110a', bgB: '#24110a', key: [-5, 6, 12], keyC: '#fff3e0', keyI: 3.1, rim: [6, 4, 5], rimC: '#ffe0c0', rimI: .6, env: .85, exp: 1.22, haze: [60, 80], focus: 11, ap: 0, bloom: .25, vig: .35 }),
  five: look({ bgA: '#fff0e4', bgB: '#fff0e4', key: [-7, 6.5, 7], keyC: '#fff4ea', keyI: 1.75, rim: [6, 4, 6], rimC: '#ffe9dc', rimI: .4, env: .74, exp: 1.26, haze: [60, 80], focus: 13, ap: 0, bloom: .2, vig: .22 }),
  six: look({ bgA: '#ffdf9c', bgB: '#eaa246', glow: '#fff0c8', glowK: .55, gx: .52, gy: .56, gk: 5, key: [-4.5, 7, 6.5], keyC: '#ffe9c8', keyI: 2.7, rim: [3, -4, -5], rimC: '#ffc060', rimI: 2.2, env: .62, exp: 1.06, haze: [40, 60], focus: 10.4, ap: 0, bloom: .3, vig: .3 }),
  seven: look({ bgA: '#ffd894', bgB: '#fff3dc', glow: '#fffaf0', glowK: .3, gx: .67, gy: .55, gk: 3, key: [-8, 7.5, 5], keyC: '#fff0d2', keyI: 3.0, rim: [7, 4, -6], rimC: '#ffd890', rimI: 1.6, env: .62, exp: 1.04, haze: [19, 40], focus: 13, ap: 1.0, bloom: .25, vig: .25 }),
  eight: look({ bgA: '#24110a', bgB: '#24110a', key: [-6.5, 6.5, -4], keyC: '#ffeeda', keyI: 3.0, rim: [6, 3.5, 4], rimC: '#ffc890', rimI: 1.1, env: .62, exp: 1.25, haze: [60, 80], focus: 13.4, ap: 0, bloom: .3, vig: .55 }),
  nine: look({ bgA: '#3a0c14', bgB: '#3a0c14', key: [-8, 4.4, -4.5], keyC: '#fff0e0', keyI: 3.3, rim: [7, 3, 4], rimC: '#ff9a9a', rimI: .7, env: .42, exp: 1.10, haze: [60, 80], focus: 13.4, ap: 0, bloom: .2, vig: .6 })
};
function light(l, tgt = [0, 0, 0], ext = 6) {
  G.uBgA.value.copy(l.bgA); G.uBgB.value.copy(l.bgB); G.uGlow.value.copy(l.glow); G.uGlowAt.value.set(l.gx, l.gy, l.gk, 0); G.uHaze.value.set(l.h0, l.h1); G.uBgZ.value = l.focus;
  key.position.set(tgt[0] + l.kx, tgt[1] + l.ky, tgt[2] + l.kz); key.target.position.set(...tgt); key.color.copy(l.keyC); key.intensity = l.keyI; key.target.updateMatrixWorld();
  const c = key.shadow.camera; if (c.right !== ext) { c.left = c.bottom = -ext; c.right = c.top = ext; c.updateProjectionMatrix(); }
  rim.position.set(tgt[0] + l.rx, tgt[1] + l.ry, tgt[2] + l.rz); rim.target.position.set(...tgt); rim.target.updateMatrixWorld(); rim.color.copy(l.rimC); rim.intensity = l.rimI;
  scene.environmentIntensity = l.env; post.lens.value.set(l.focus, l.ap, 0); post.out.uniforms.look.value.set(l.exp, l.bloom, l.vig, .014);
  G.uL.value.copy(key.position).sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse); G.uKey.value.copy(l.keyC).multiplyScalar(l.keyI * .318);
}
/** camera from a place, a pitch (0 = along +y with +z as the sky, 90 = into the picture) and a turn */
const aim = (p, pitch, fov, yaw = 0, roll = 0) => { const a = pitch * Math.PI / 180, f = new THREE.Vector3(Math.sin(yaw), Math.cos(a), -Math.sin(a)), up = new THREE.Vector3(Math.sin(roll), Math.sin(a), Math.cos(a)); cam.position.set(...p); cam.up.copy(up); cam.lookAt(p[0] + f.x, p[1] + f.y, p[2] + f.z); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); };

/* ---------- 1 ---------- */
const CAM1 = { p: [0, .28, 11.7], a: 92.0, f: 30 };
const SNAP = [2.48, 2.66, 2.84, 2.91, 2.98, 3.05, 3.12, 3.19, 3.26, 3.33, 3.40, 3.47, 3.54, 3.61, 3.80, 4.00, 4.20], QS = SNAP.map((_, i) => i === 16 ? QW : .628 + i / 16 * .272);   // when the seventeen threads go: slow, fast, slow
function pull(t) {
  if (t < .55) return 0; if (t < 1) return .0075 * easeIn(span(t, .55, 1), 1.6); if (t < 1.6) return mix(.0075, .2, easeOut(span(t, 1, 1.6), 2.0)); if (t < 2.3) return mix(.2, .606, smooth(span(t, 1.6, 2.3)) * .6 + span(t, 1.6, 2.3) * .4);
  if (t >= 4.2) return mix(QW, 1, span(t, 4.2, 5.5)); let i = 0; while (SNAP[i] <= t) i++; const t0 = i ? SNAP[i - 1] : 2.3, q0 = i ? QS[i - 1] : .606; return mix(q0, QS[i], span(t, t0, SNAP[i]));
}
const wobble = t => t < 1.3 || t > 3 ? 0 : smooth(span(t, 1.3, 1.5)) * Math.sin((t - 1.4) * 19) * Math.exp(-(t - 1.4) * 2.1) * (1 - smooth(span(t, 2.5, 3)));
const CAMS = { 1: { p: CAM1.p, a: CAM1.a }, 2: { p: [0, 13.27, 7.97], a: 152 }, 3: { p: [0, .62, 9.5], a: 93 }, 4: { p: [0, 0, 12.4], a: 90 }, 5: { p: [0, 0, 14.6], a: 90 }, 6: { p: [0, 0, 12.4], a: 90 }, 7: { p: [0, -.75, 10.5], a: 90.5 }, 8: { p: [0, YG + TOP, ZB], a: 180 }, 9: { p: [0, YG + TOP, ZB], a: 180 } };
const PAR = { 1: [.32, .18, .03], 2: [.5, .3, .02], 3: [.35, .15, .03], 4: [.55, .25, .04], 5: [.15, .1, .008], 6: [.9, .45, .06], 7: [.5, .2, .025], 8: [.12, .08, .006], 9: [.10, .06, .004] };
/** camera of scene n, or on the way from a to b */
function camera(S, a, b = a, u = 0, lift = 0) {
  const A = CAMS[a], B = CAMS[b], pa = PAR[a], pb = PAR[b], m = i => mix(pa[i], pb[i], u), top = mix(A.a, B.a, u) > 165;
  const p = [0, 1, 2].map(i => mix(A.p[i], B.p[i], u)); p[0] += S.px * m(0); if (mix(A.a, B.a, u) > 130) p[2] += S.py * m(1); else p[1] -= S.py * m(1); p[1] += lift;
  aim(p, mix(A.a, B.a, u), 30, -S.px * m(2));
}
/* ---------- smoothed switches ---------- */
const sw = {}; const eased = (S, k, target, rate = 5) => { if (S.still || !S.active || sw[k] === undefined) return sw[k] = target; const d = target - sw[k]; sw[k] = Math.abs(d) < .002 ? target : sw[k] + d * (1 - Math.exp(-S.dt * rate)); return sw[k]; };
/** the big sweet standing at x, z with radius R */
function hero(S, { x = 0, z = 0, base = FLOOR, R = SC, q = 0, ry = 0, tilt = 0, lift = 0, k = 1, write, melt = 0, ooze = 0, fall = 0, glow = 0, soft = 1, pale = 0, b = 1 }) {
  ck.root.visible = one.root.visible = true; ck.root.position.set(x, lift === null ? 0 : base + R * .905 + lift, z); ck.root.scale.set(R, R * .92, R); ck.root.rotation.set(-tilt, ry, 0, 'YXZ');
  ck.uSoft.value = soft; ck.uPale.value = pale; one.pose(q); one.threads(q, write === undefined ? { k } : { k, write, melt }); one.oozing(ooze, fall); ck.kad.forEach(m => { m.scale.x = 1; m.visible = q > .02; });
  if (one.goo.mesh.scale.x !== b) { const g = one.goo.mesh; g.scale.setScalar(b); g.position.set(x * (1 - b), base * (1 - b), z * (1 - b)); } if (b !== 1) { const r = ck.root; r.position.y = base + (r.position.y - base) * b; r.scale.multiplyScalar(b); }   // it breathes: the whole of it at once, nothing is computed anew
  ck.uGlowIn.value = glow * 3.2; inner.intensity = glow * 5; inner.position.set(x, ck.root.position.y, z + .3 * R);
}
const hide = () => { [ck && ck.root, one && one.root, two && two.root, four && four.root, bite && bite.mesh, bite && bite.wall, rest && rest.root, floor].forEach(o => { if (o) o.visible = false; }); inner.intensity = 0; if (one) { one.bits(9, 0, 0, 0); one.stuck.visible = one.puddle.visible = false; } };
const R3 = m => mix(.88, 2.78, m), POS2 = [4.05, 1.15], POS3 = [2.55, 0];
const FALL = q => smooth(span(q, .55, .97));
function sceneOne(S, o = {}) {
  const t = S.intro ? S.t : 99, q = S.intro ? pull(t) : clamp(S.user.q);
  one.goo.mesh.scale.setScalar(1); one.goo.mesh.position.set(0, 0, 0); calm = false; ck.root.visible = one.root.visible = floor.visible = true; ck.root.position.set(0, UP1, 0); ck.root.scale.set(SC, SC * .92, SC); ck.root.rotation.set(0, 0, 0);
  ck.uSoft.value = S.intro ? smooth(span(t, 1.05, 1.95)) : 1; ck.uPale.value = 0; one.pose(q); one.threads(q, { wob: S.intro ? wobble(t) : 0 }); const sp = S.intro ? span(t, 1.0, 1.8) : 1;
  ck.uGrow.value = 1; ck.uMicro.value = S.intro ? 1 - smooth(span(t, 1.1, 1.9)) : 0; const kx = S.intro ? 1 - Math.cos(sp * 15) * Math.exp(-sp * 4.5) * (1 - sp) : 1; ck.kad.forEach(m => { m.scale.x = mix(.3, 1, kx); m.visible = q > .02; });
  one.oozing(S.intro ? smooth(span(t, 1.5, 4.4)) : clamp(q * 2.5), S.intro ? smooth(span(t, 2.6, 5.2)) : FALL(q));
  one.bits(S.intro ? Math.max(0, t - 1) * (t < 3 ? 1 : 1) : 9, 1, S.time, S.intro ? smooth(span(t, 3.4, 5.6)) : 1);
  const glow = S.intro ? smooth(span(t, .15, .95)) * (1 - smooth(span(t, 1.25, 2.2))) : clamp(1 - q * 12) * .5; ck.uGlowIn.value = glow * 3.2; inner.intensity = glow * 5; inner.position.set(0, UP1, .5); floor.position.y = FLOOR;
  // the camera skims the lava field, the ground tears, it is thrown back
  const u = S.intro ? easeInOut(span(t, .92, 2.05), 2.1) : 1, look = S.intro ? smoother(span(t, .92, 1.24)) : 1, w = S.intro ? span(t, 0, 1.1) : 1, slow = S.intro ? smooth(span(t, 2.0, 5.2)) : 1;
  const px = S.px, py = S.py, a = [.10 * (1 - look), UP1 + mix(mix(-1.22, -.50, w), .12, look), 2.02 + .10 * w + .55 * look], b = [CAM1.p[0] + px * .32 + (1 - slow) * -.0, CAM1.p[1] - py * .18, CAM1.p[2] - (1 - slow) * 1.9], sway = S.intro ? u : 1;
  aim([mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], Math.pow(u, 1.25))], mix(17 + 8 * w, CAM1.a, look) - py * 1.0 * sway, mix(56, CAM1.f, smooth(u)), -px * .030 * sway);
  const l = blend(LK.lava, LK.one, smooth(clamp(u * 1.25))); l.focus = mix(1.6, cam.position.z - .5, u); l.ap *= u * u * u; l.kx += px * 2.2 * sway; light(l);
}


/* ---------- 1 > 2 ---------- */
function plate(S, { s = 1, melt = 0, sauce = 1, heat = 0, drop = 0, ring = 0 } = {}) { two.u.uRing.value.set(mix(8.5, -1.2, easeInOut(span(ring, .02, .66), 1.5)), Math.sin(Math.PI * span(ring, .03, .97))); two.root.visible = s > .03; two.root.position.y = FLOOR - drop; two.plate.scale.set(s, 1, s); two.u.uMelt.value = melt; two.u.uSauce.value = sauce; two.dust(sauce); two.heat(heat); floor.visible = true; floor.position.y = FLOOR - drop; }
function t12(S, u) {
  const q1 = clamp(S.user.q), c = sw.cut = S.user.cut ? smooth(span(u, .78, 1)) : 0, k = smoother(span(u, .10, 1)), R = mix(SC, mix(.88, 1.04, c), smoother(span(u, .26, .92))), a = smoother(span(u, .3, .95));
  hero(S, { x: (POS2[0] + .05 * c) * a, z: (POS2[1] - .1 * c) * a, tilt: .95 * c, lift: .5 * c, ...(u > .7 ? { k: c } : { write: clamp((q1 - QW) / (1 - QW)), melt: span(u, 0, .66) }), base: mix(UP1, FLOOR + .06 + R * .905, a) - R * .905, R, q: q1 * (1 - easeInOut(span(u, .08, .62))) + .30 * c, ooze: clamp(q1 * 2.5) * (1 - span(u, .1, .36)), fall: FALL(q1) * (1 - smooth(span(u, 0, .2))) });
  calm = false; one.bits(9, 1 - smooth(span(u, 0, .3)), S.time, 1 - span(u, 0, .3)); one.root.visible = true;
  plate(S, { s: u >= 1 ? 1 : u < .17 ? 0 : mix(.03, 1, easeInOut(span(u, .17, .86), 2)), melt: 1 - smooth(span(u, .55, .95)), sauce: span(u, .70, 1) });
  camera(S, 1, 2, k); light(fog(blend(LK.one, LK.two, k), u, .30, .70), [0, FLOOR * k, 0], mix(6, 9.5, k));
}
/** on the way the far edge of the ground always melts into the wall behind */
const fog = (l, u, a, b) => { const k = smooth(span(u, 0, a)) * (1 - smooth(span(u, b, 1))); l.h0 = mix(l.h0, 17, k); l.h1 = mix(l.h1, 27, k); return l; };
function sceneTwo(S) {
  const c = eased(S, 'cut', S.user.cut ? 1 : 0, 4.5), R = mix(.88, 1.04, c); hero(S, { x: POS2[0] + .05 * c, z: POS2[1] - .1 * c, R, q: .30 * c, tilt: .95 * c, k: c, lift: .06 + .5 * c });
  plate(S); camera(S, 2); const l = blend(LK.two, LK.two, 0); l.kx += S.px * 2.4; l.kz += S.py * 2.4; light(l, [0, FLOOR, 0], 9.5);
}
/* ---------- 2 > 3 ---------- */
const breath = (S, m) => 1 + .010 * Math.sin(S.time * 1.1) * m, swell = (S, m) => R3(m) * breath(S, m);
const Q3 = m => .024 * smooth(span(m, .5, 1));
function oven(S, m, f = 1) { hero(S, { x: POS3[0], z: POS3[1], R: R3(m), b: breath(S, m), q: Q3(m) * f, ry: -.42, lift: .06, pale: f, soft: .55, glow: .5 * smooth(span(m, .55, 1)) * (.8 + .2 * Math.sin(S.time * 1.3)) * f, k: smooth(span(m, .5, .8)) }); }
function t23(S, u) {
  const c = sw.cut = S.user.cut ? 1 - smooth(span(u, 0, .3)) : 0, m = clamp(S.user.m), a = smoother(span(u, .05, .8)), g = easeInOut(span(u, .02, .66), 1.8), R = mix(mix(.88, 1.04, c), R3(m), g);
  hero(S, { x: mix(POS2[0] + .05 * c, POS3[0], a), z: mix(POS2[1] - .1 * c, POS3[1], a), R, b: mix(1, breath(S, m), g), q: .30 * c + Q3(m) * g, tilt: .95 * c, ry: -.42 * a, k: Math.max(c, smooth(span(m, .5, .8)) * span(u, .35, .6)), lift: .06 + .5 * c, pale: g, soft: 1 - .45 * g, glow: .5 * smooth(span(m, .55, 1)) * (.8 + .2 * Math.sin(S.time * 1.3)) * g });
  plate(S, { sauce: 1 - span(u, 0, .4), heat: smooth(span(u, .2, 1)), ring: u }); const k = smoother(span(u, .06, 1)); camera(S, 2, 3, k); light(fog(blend(LK.two, LK.three, k), u, .22, .62), [mix(0, 1.5, k), mix(FLOOR, 0, k), 0], mix(9.5, 7, k));
}
function sceneThree(S) { oven(S, eased(S, 'm', clamp(S.user.m), 9)); plate(S, { sauce: 0, heat: 1 }); camera(S, 3); light(LK.three, [1.5, 0, 0], 7); }
/* ---------- 3 > 4: one becomes thirty-nine ---------- */
const SX = [-2.32, 1.05, -2.32], hop = (S, i) => { const c = i % COLS, r = Math.floor(i / COLS); return Math.abs((c - 6) * .86 - SX[r]) < 1.95 ? 0 : Math.pow(Math.max(0, Math.sin(S.time * 1.25 - c * .42 + r * 2.1)), 14) * .13; };
const face = i => ((i * 37 % 17) / 17 - .5) * 1.6;
function boards(S, off = () => 0, rot = () => 0, shelf = 1, lens = [0, 0, 0, 0, 0], tags = 1, lit = () => 1) {
  four.root.visible = true; four.root.position.y = 0; four.beams.forEach((b, i) => { const a = rot(i), s = 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))); b.g.visible = true; b.light(lit(i)); b.g.position.y = (2 - i) * PH + off(i); b.g.rotation.x = a; b.g.scale.set(1, s, s); b.cr.visible = a < -.01; b.sign.visible = a > -1.56; b.sf.visible = shelf > .01 && i > 0 && i < 4; b.sf.scale.z = Math.max(.01, shelf); b.sf.position.z = PH / 2 + .53 * shelf; b.u.uLen.value = lens[i]; b.u.uOn.value = 1; });
  four.plates.forEach((p, k) => { const f = eased(S, 's' + k, S.user['s' + k] ? 1 : 0, 6); p.pv.visible = tags > .01; p.pv.scale.setScalar(Math.max(.01, tags)); p.pv.rotation.set(0, f * Math.PI + (1 - tags) * 1.5 + S.px * .10 + Math.sin(S.time * .7 + k * 2) * .05, Math.sin(S.time * .9 + k) * .012); });
}
/** the red wall turns to amber once, before the boards fall past it: wall and unlit boards then share one colour */
const AMBER = { ...LK.three, bgA: col('#1a0f05'), bgB: col('#58351d'), glow: col('#ff9a58').multiplyScalar(.66), rimC: col('#ffa050') }, warmWall = (u, k) => blend(blend(LK.three, AMBER, smooth(span(u, 0, .15))), LK.four, k);
function t34(S, u) {
  const m = clamp(S.user.m), k = smoother(span(u, .04, .74)), dn = 15 * easeIn(span(u, .03, .5), 2);
  if (u < .08) { oven(S, m, 1 - smooth(span(u, 0, .078))); plate(S, { sauce: 0, heat: 1, drop: dn }); camera(S, 3, 4, k); light(warmWall(u, k), [mix(1.5, 0, k), 0, 0], 7); return; }
  if (u < .55) plate(S, { sauce: 0, heat: 1 - smooth(span(u, .08, .30)), drop: dn }); else { two.root.visible = floor.visible = false; }
  boards(S, i => u < .08 ? 12 : (1 - backOut(span(u, .10 + (4 - i) * .05, .50 + (4 - i) * .05), 1.1)) * 9, () => 0, 1, undefined, backOut(span(u, .78, 1), 1.4), i => smooth(span(u, .32 + (4 - i) * .09, .48 + (4 - i) * .09)));   // the boards fall unlit and light up one after the other, from the lowest
  const R0 = swell(S, m), st = [[.08, .25], [.17, .38], [.31, .52], [.45, .66], [.59, .84]]; let n = 0;
  for (let i = 0; i < four.NC; i++) { const c = i % COLS, h = four.home(i); let x = POS3[0], y = FLOOR + .06 + R0 * .905, z = POS3[1], s = R0, ry = -.42, lead = i === 0;
    for (let L = 0; L < 5; L++) { const e = span(u, st[L][0], st[L][1]); if (e <= 0) break; const [cx, cnt, a] = four.cen(c, L), w = L === 4 ? backOut(e, 1.3) : easeInOut(e, 2.4), sz = RC * Math.pow(cnt, .42) * (L < 1 ? .95 : 1.08), T = L === 4 ? h[0] : cx; lead = c === a; const s1 = L === 4 ? RC : sz; x = mix(x, T, w); y = mix(y, h[1] + (s1 - RC) * .9 + (L === 4 ? hop(S, i) * w : 0), w) + Math.sin(e * 3.1416) * .22 * (L ? 1 : .2); z = mix(z, h[2] + (s1 - RC) * .8, w); s = mix(s, s1, w); ry = mix(ry, face(i), w); }
    if (lead) four.put(n++, x, y, z, s, ry); }
  four.done(n); camera(S, 3, 4, k); light(warmWall(u, k), [mix(1.5, 0, k), 0, 0], 7);
}
function sceneFour(S) { boards(S); for (let i = 0; i < four.NC; i++) { const h = four.home(i); four.put(i, h[0], h[1] + hop(S, i), h[2], RC, face(i)); } four.done(four.NC); camera(S, 4); const l = blend(LK.four, LK.four, 0); l.kx += S.px * 3; light(l, [0, 0, 0], 7); }
/* ---------- 4 > 5: sweets become drops ---------- */
const lens5 = S => [0, 1, 1, 1, 0].map((v, i) => v * (DAYS[i - 1] || 0)), dim = (S) => { const f = S.user.row; four.beams.forEach((b, i) => { b.u.uOn.value = i > 0 && i < 4 ? eased(S, 'on' + i, f < 0 || f === i - 1 ? 1 : .15, 7) : 1; }); };
function t45(S, u) {
  const k = smoother(span(u, .10, .80)), L = lens5(S), DN5 = -.152 * k, fill = (i) => L[i] * smooth(span(u, .60 + i * .02, .94 + i * .02));
  boards(S, () => 0, i => -Math.PI / 2 * easeInOut(span(u, .16 + i * .045, .58 + i * .045), 2.6), 1 - smooth(span(u, .04, .2)), [0, 1, 2, 3, 4].map(i => u >= 1 ? L[i] : fill(i)), 1 - smooth(span(u, 0, .16))); four.root.position.y = DN5;
  if (u > .999) dim(S); let n = 0;
  for (let i = 0; i < four.NC; i++) { const r = Math.floor(i / COLS), c = i % COLS, h = four.home(i), need = Math.ceil(DAYS[r]), kth = [1, 3, 5, 7, 9, 11].indexOf(c), y5 = (1 - r) * PH; if (kth >= 0 && kth < need) { const a = easeInOut(span(u, .06 + kth * .02, .56 + kth * .02), 2.2), part = Math.min(1, DAYS[r] - kth), sink = smooth(span(u, .50 + kth * .02, .64 + kth * .02)); if (fill(r + 1) >= kth + part * .8) continue; const tx = X5 + (kth + part / 2) * U5, s = mix(RC, .47 * Math.sqrt(part), a); four.put(n++, mix(h[0], tx, a), mix(h[1] + hop(S, i) * (1 - a), y5, a), mix(h[2], PH / 2 + .34, a) + Math.sin(a * 3.14) * 1.5 - sink * .52, s, face(i) + a * 3, a * 4 * (1 - a), smooth(span(u, .22 + kth * .02, .52 + kth * .02))); }
    else { const f = Math.max(0, u - .04 - (i * 29 % 13) / 13 * .14) * 2.6; if (f > 1.7) continue; four.put(n++, h[0] + f * ((i * 7 % 5) - 2) * .25, h[1] + hop(S, i) * (1 - clamp(f * 9)) + f * 1.1 - f * f * 5.4, h[2] + f * 1.6, RC, face(i) + f * 3, f * 2, 0, f * 3); } }
  four.done(n); camera(S, 4, 5, k); light(blend(LK.four, LK.five, k), [0, 0, 0], 7);
}
function sceneFive(S) { boards(S, () => 0, () => -Math.PI / 2, 0, lens5(S), 0); four.root.position.y = -.152; dim(S); four.done(0); camera(S, 5); const l = blend(LK.five, LK.five, 0); l.kx += S.px * 3; l.ky -= S.py * 2; light(l, [0, 0, 0], 7); }
/* ---------- 5 > 6: chocolate pours over the page, sets, and is bitten ---------- */
const Z6 = 1.9;
let calm = false;
function chips(S, list) { // crumbs that jump out of a bite: [age 0..1, x, y, spread]
  if (!one) return; one.root.visible = true; one.snow.visible = true; one.crumbs.visible = one.gold.visible = false; one.goo.mesh.visible = one.pist.mesh.visible = false; one.snow.count = 150; if (!list.length && calm) return; calm = !list.length; const M = one.snow, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0;
  for (const [age, x, y, sp] of list) for (let j = 0; j < 50; j++, n++) { const h = a => { const v = Math.sin((j + 1) * a + sp * 7) * 43758.5; return v - Math.floor(v); }, an = h(12.9) * 6.283, l = Math.sqrt(h(78.2)), v = 1.4 + h(3.7) * 3.2; const on = age > 0 && age < 1; p.set(x + Math.cos(an) * (l * 2.6 + v * age * 1.2), y + Math.sin(an) * l * 1.2 + v * age * 1.5 - age * age * 8, Z6 + .3 + h(5.5) * age * 4); s.setScalar(on ? (.025 + Math.pow(h(9.1), 3) * .11) * Math.min(1, age * 12) : 0); M.setMatrixAt(n, m.compose(p, q.setFromEuler(e.set(an + age * 7, an * 2 + age * 5, 0)), s)); }
  for (; n < 150; n++) M.setMatrixAt(n, m.makeScale(0, 0, 0)); M.instanceMatrix.needsUpdate = true;
}
function slab(S, o = {}) { bite.mesh.visible = true; bite.mesh.position.set(0, 0, o.z ?? Z6); bite.u.uB.value = o.b ?? 1; }
const more = S => 1 + .20 * eased(S, 'more', S.user.more ? 1 : 0, 9);
const BITES = [.46, .57, .68];
function t56(S, u) {
  const k = smoother(span(u, .1, .62)), V = bite.v, c = BITES.map(t => easeOut(span(u, t, t + .06), 3)); if (u < .56) { boards(S, () => 0, () => -Math.PI / 2, 0, lens5(S), 0); dim(S); four.root.position.y = -.152; if (u > .42) four.beams.forEach(b => { b.g.visible = false; }); } else four.root.visible = false;
  // one raspberry drop comes up through the chocolate, bulges, and is gone
  if (u > .06 && u < .42) { const up = easeOut(span(u, .06, .24), 2), dn = easeIn(span(u, .28, .41), 2); four.put(0, X5 + U5 * 2.5 + .5 * up, -PH + .1 * up, mix(PH / 2 - .1, Z6 + .30, up) - dn * .85, .47 * (1 + .10 * Math.sin(u * 40) * (1 - up)), 0, 0, 1 - .5 * smooth(span(u, .26, .4))); four.done(1); } else four.done(0);
  if (u > .455) slab(S, { b: more(S) }); bite.wall.visible = u > 0 && u < .78; bite.wall.position.set(0, 0, Z6 + .05); V.uPour.value = easeInOut(span(u, 0, .40), 1.4); V.uWet.value = 1 - span(u, .29, .48); V.uC.value.set(c[0], c[1], c[2]);
  chips(S, u > .455 && u < .999 ? [[span(u, BITES[0], .76), 2.4, .3, 1], [span(u, BITES[1], .87), 0, .6, 2], [span(u, BITES[2], .98), -3.0, .3, 3]] : []); camera(S, 5, 6, k); const j = BITES.reduce((a, t) => a + (u > t ? Math.exp(-(u - t) * 45) : 0), 0); cam.position.z -= j * .35; cam.updateMatrixWorld(); light(blend(LK.five, LK.six, k), [0, 0, 1], 7);
}
function sceneSix(S) { slab(S, { b: more(S) }); chips(S, []); camera(S, 6); const l = blend(LK.six, LK.six, 0); l.kx += S.px * 3; light(l, [0, 0, 1], 7); }
/* ---------- 6 > 7: through the bite to the hill ---------- */
const P7 = [[-4.35, 0], [-3.45, .1], [-2.55, 0], [-3.95, .8], [-3.0, .85], [-3.9, .35, 1], [-3.0, .4, 1], [-2.75, 1.75], [-1.75, .55], [-4.75, .95], [-2.15, 1.25], [-3.5, 1.65]];
const hillAt = (S, g, i) => { const v = .05 + g.d * .10, l0 = Math.hypot(g.hx - HILL[0], g.hz - HILL[1]), a = Math.atan2(g.hz - HILL[1], g.hx - HILL[0]), w = ((l0 + S.time * v) % 4.7), l = w; return [HILL[0] + Math.cos(a) * l, Math.max(.03, HH * 1.0 - Math.sqrt(l * l + .05) * (.80 + .16 * -.05) - .02), HILL[1] + Math.sin(a) * l, .045 * Math.min(1, w * 3, (4.7 - w) * 4)]; };
const gm = new THREE.Matrix4(), gq = new THREE.Quaternion(), ge = new THREE.Euler(), gp = new THREE.Vector3(), gs = new THREE.Vector3();
const grain = (i, x, y, z, s, a, b) => rest.grains.setMatrixAt(i, gm.compose(gp.set(x, y, z), gq.setFromEuler(ge.set(a, b, 0)), gs.setScalar(s)));
const priceY = v => mix(.95, -.72, v), PX = .02, PZ = 1.6;
function hillScene(S, o = {}) {
  const up = o.up ?? 1, slide = o.slide ?? 0; rest.root.visible = true; rest.hill.visible = slide < .98 && up > .001; rest.uh.uUp.value = up; rest.uh.uSlide.value = slide; { const f0 = o.flag ?? 1, kr = clamp((typeof f0 === 'function' ? Math.min(f0(0), f0(1)) : f0)); rest.rule.visible = kr > .01; rest.rule.scale.set(1, Math.max(.01, kr), 1); rest.uh.uBand.value = kr; } rest.slab.visible = true; rest.us.uEat.value = 0; rest.us.uDent.value = o.dent ?? 0; rest.paper.visible = false; rest.crumbs.forEach(c => { c.g.visible = false; }); rest.grains.visible = true;
  const fl = o.flag ?? 1; rest.flags.forEach((f, i) => { const k = typeof fl === 'function' ? fl(i) : fl, h = i ? HH * 15 / 28 : HH; f.g.visible = k > .001; f.g.position.set(HILL[0] + (i ? 1.98 : 0), h - .10 + (1 - k) * 6, HILL[1] + (i ? 1.86 : .12)); f.g.rotation.z = Math.sin(S.time * 1.1 + i) * .012; f.t.G.rotation.set(0, Math.sin(S.time * .8 + i) * .10 + (i ? .12 : -.10), Math.sin(S.time * 1.3 + i) * .03); });
  const v = eased(S, 'price', clamp(S.user.price), 14), tk = o.tag ?? 1, y = priceY(v) + (1 - tk) * 4.2, sw7 = Math.sin(S.time * 1.2) * .035; rest.TP.G.visible = rest.string.mesh.visible = tk > .001; rest.TP.G.position.set(PX, y - YG, PZ); rest.TP.G.rotation.set(0, .10 + Math.sin(S.time * .7) * .10, sw7); rest.TP.set((Math.round(mix(7000, 2000, v) / 500) * 500).toLocaleString('en-US') + '원');
  const b = new Float32Array(48); for (let i = 0; i < 12; i++) { const s = i / 11; b[i * 4] = PX + (1 - s) * sw7 * -1.2; b[i * 4 + 1] = mix(y - YG + 5, y - YG + .02, s); b[i * 4 + 2] = PZ + .02; b[i * 4 + 3] = .012; } rest.string.begin(); rest.string.add(b, 12, 6); rest.string.end(); rest.string.mesh.visible = tk > .001;
  const ck7 = o.pile ?? (() => 1); four.root.visible = true; four.root.position.y = -.152; four.beams.forEach(b => { b.g.visible = false; }); let n = 0; P7.forEach((p, i) => { const k = ck7(i); if (k <= 0) return; const R = .47; four.put(n++, p[0] + (o.roll || 0) * -(3 + i % 4) - (1 - k) * 5, YG + R * .9 + (p[2] || 0) * R * 1.45, p[1] + 1.0, R, face(i * 3 + 1), (o.roll || 0) * 5 + (1 - k) * 9); }); four.done(n);
}
function t67(S, u) {
  const k = smoother(span(u, 0, .72)); if (u < .60) slab(S, { b: more(S) * (1 + easeIn(span(u, .1, .6), 2) * .25), z: Z6 + easeIn(span(u, 0, .6), 1.7) * 10.4 }); else bite.mesh.visible = false; chips(S, []); if (u <= 0) { rest.root.visible = false; }
  else { hillScene(S, { up: u >= 1 ? 1 : easeOut(span(u, .06, .78), 1.7), flag: i => u >= 1 ? 1 : easeOut(span(u, .66 + i * .08, .90 + i * .08), 3), tag: backOut(span(u, .62, .98), 1.2), pile: i => u >= 1 ? 1 : easeOut(span(u, .5 + (i % 5) * .03, .78 + (i % 5) * .03), 2.4) });
    const up = easeOut(span(u, .06, .78), 1.7); rest.gd.forEach((g, i) => { const h = hillAt(S, g, i), t = clamp((u - g.d * .55) / .32), f = t * t; grain(i, mix(HILL[0] + g.fx * .7, h[0], easeIn(span(t, .7, 1), 2)), t >= 1 ? h[1] * Math.max(.02, up) : mix(9.5, Math.max(HH * up, .1), clamp(f * 1.35)) * (t < .8 ? 1 : mix(1, h[1] / HH, span(t, .8, 1))), mix(HILL[1] + g.fz * .7, h[2], easeIn(span(t, .7, 1), 2)), t <= 0 ? 0 : mix(.085, h[3], t), g.a + t * 6, g.b); }); rest.grains.instanceMatrix.needsUpdate = true; }
  camera(S, 6, 7, k); light(blend(LK.six, LK.seven, k), [mix(0, 0, k), mix(0, -.5, k), mix(1, -4, k)], mix(7, 10, k));
}
const bounce = u => u >= 1 ? 1 : u < .55 ? Math.pow(u / .55, 2) : 1 - .10 * Math.sin((u - .55) / .45 * 3.1416);
function sceneSeven(S) { hillScene(S); rest.gd.forEach((g, i) => { const h = hillAt(S, g, i); grain(i, h[0], h[1], h[2], h[3], g.a, g.b); }); rest.grains.instanceMatrix.needsUpdate = true; camera(S, 7); light(LK.seven, [0, -.5, -4], 10); }
/* ---------- 7 > 8: the slide sorts itself into five rows ---------- */
const alive = (r, day) => 100 * Math.pow(2, -day / ITEMS[r][1]), gone = (g, day) => clamp((alive(g.r, day) - g.rk - .5) * 12 + .5);
function board(S, day, dent = 1) { rest.root.visible = true; rest.hill.visible = false; rest.flags.forEach(f => { f.g.visible = false; }); rest.TP.G.visible = rest.string.mesh.visible = rest.rule.visible = false; rest.crumbs.forEach(c => { c.g.visible = false; }); rest.slab.visible = true; rest.us.uDent.value = dent; rest.us.uEat.value = 0; rest.paper.visible = false; rest.grains.visible = true; if (four) four.root.visible = false; }
function lay(S, day, eat = 0) { rest.gd.forEach((g, i) => { let s = gone(g, day), e = 1; if (eat > 0) { const d = eatenAt(g.x, g.y, eat); e = smooth(clamp(d / .16)); } grain(i, g.x, .035 + (1 - s) * .0, ZB - g.y, g.s * s * e, g.a, g.b); }); rest.grains.instanceMatrix.needsUpdate = true; }
const DAY = S => clamp(S.user.day, 0, 60);
let dayNow = 17;
function t78(S, u) {
  const k = smoother(span(u, .10, .74)), o = .02; if (u < .74) hillScene(S, { slide: span(u, .06, .66), dent: smooth(span(u, .5, .74)), flag: i => 1 - easeIn(span(u, .0, .22), 2), tag: 1 - easeIn(span(u, 0, .25), 2), roll: easeIn(span(u, .02, .4), 1.7), pile: i => u > .42 ? 0 : 1 }); else board(S, 0);
  dayNow = DAY(S) * easeInOut(span(u, .80, 1), 1.6);
  rest.gd.forEach((g, i) => { const h = hillAt(S, g, i), t = easeInOut(clamp((u - .08 - g.d * .22) / .46), 2.2), s = mix(h[3] * (t > 0 ? 1 : 1), g.s * gone(g, dayNow), smooth(span(t, 0, .4))); grain(i, mix(h[0], g.x, t), mix(h[1], .035, t) + Math.sin(t * 3.1416) * (1.0 + g.d * 1.6), mix(h[2], ZB - g.y, t), s, g.a + t * 12.56637, g.b + t * 6.28319); }); rest.grains.instanceMatrix.needsUpdate = true;
  camera(S, 7, 8, k); light(blend(LK.seven, LK.eight, k), [0, mix(-.5, YG, k), mix(-4, ZB, k)], mix(10, 8, k));
}
function sceneEight(S) { dayNow = eased(S, 'day', DAY(S), 7); board(S, dayNow); lay(S, dayNow); camera(S, 8); const l = blend(LK.eight, LK.eight, 0); l.kx += S.px * 3; l.kz += S.py * 3; light(l, [0, YG, ZB], 8); }
/* ---------- 8 > 9: the board is eaten, the wrapper stays ---------- */
function wrapper(S, eat, land) {
  rest.root.visible = true; rest.hill.visible = false; rest.flags.forEach(f => { f.g.visible = false; }); rest.TP.G.visible = rest.string.mesh.visible = rest.rule.visible = false; if (four) four.root.visible = false; rest.paper.visible = eat > 0; rest.up.uEat.value = eat; rest.slab.visible = eat < 1; rest.us.uEat.value = eat; rest.us.uDent.value = 1; rest.grains.visible = eat < 1;
  rest.crumbs.forEach((c, i) => { const k = land(i), f = eased(S, 'f' + i, S.user['f' + i] ? 1 : 0, 3.2), w = [[-1, -.5], [1, -.8], [1.2, .2]][i]; c.g.visible = k > 0 && f < .985; const b = bounce(k); c.g.position.set(c.x + w[0] * f * 6, -.60 + c.s * .86 + (1 - b) * 5 + Math.sin(f * 3.14) * 2.2, ZB + c.z + w[1] * f * 5); c.g.scale.setScalar(c.s); c.g.rotation.set(.34 - i * .1 + f * 9 + (1 - b) * 3, .5 + i * 2.1, [-.22, .26, -.18][i] + f * 7); });
}
function t89(S, u) { const e = u >= 1 ? 1 : span(u, .02, .90), day = DAY(S); if (u <= 0) { sceneEight(S); return; } wrapper(S, Math.max(e, 1e-4), i => span(u, .55 + i * .09, .82 + i * .09)); if (e < 1) lay(S, day, e); camera(S, 8, 9, smooth(u)); light(blend(LK.eight, LK.nine, smoother(u)), [0, YG, ZB], 8); }
function sceneNine(S) { wrapper(S, 1, () => 1); camera(S, 9); const l = blend(LK.nine, LK.nine, 0); l.kx += S.px * 5; l.kz += S.py * 5; light(l, [0, YG, ZB], 8); }

const SCENE = [0, sceneOne, sceneTwo, sceneThree, sceneFour, sceneFive, sceneSix, sceneSeven, sceneEight, sceneNine], TURN = [0, t12, t23, t34, t45, t56, t67, t78, t89];
/* ---------- the words ---------- */
import { initWords, words } from './words.js';
/* ---------- everything that has to be cooked, drawn on a canvas or cut to shape, thing by thing: `need(n)` makes what page n still lacks (stage.js draws everything once ahead of the show) ---------- */
const MAKE = { ck: K => { ck = makeCookie(gl, !K || [1, 3, 4].includes(K), !K || K < 5 || K === 9); return [ck.root]; }, one: () => { one = makeOne(ck); return [one.root]; }, two: () => { two = makeTwo(ck); return [two.root]; }, four: K => { four = makeFour(ck, !K || K < 7); return [four.root]; }, bite: K => { bite = makeBite(gl, K !== 7); return K === 7 ? [bite.mesh] : [bite.mesh, bite.wall]; }, rest: K => { rest = makeRest(gl, ck, K !== 9, !K || K === 9); return [rest.root]; } };
const NEED = [[], ['ck', 'one'], ['ck', 'one', 'two'], ['ck', 'one', 'two'], ['ck', 'one', 'four'], ['ck', 'one', 'four'], ['ck', 'one', 'four', 'bite'], ['ck', 'one', 'four', 'rest'], ['ck', 'one', 'four', 'rest'], ['ck', 'one', 'four', 'rest']], made = {};
// the page of slide K on a Mac plays only the turn K-1 > K and scene K
const NEEDK = [[], ['ck', 'one'], ['ck', 'one', 'two'], ['ck', 'one', 'two'], ['ck', 'one', 'two', 'four'], ['ck', 'four'], ['ck', 'one', 'four', 'bite'], ['ck', 'four', 'bite', 'rest'], ['ck', 'four', 'rest'], ['ck', 'rest']];
function need(n, K = 0) { for (const k of (K ? NEEDK[K] : NEED[n]) || []) if (!made[k]) { made[k] = true; scene.add(...MAKE[k](K).map(shaded)); } }
createStage({
  slug: 'dubai-chewy', total: 9, intro: 6.0, res: 1.5, enter: { default: 2.2, 2: 2.6, 3: 2.2, 4: 2.8, 5: 2.8, 6: 3.0, 7: 2.7, 8: 2.8, 9: 2.4, '2>1': 2.4 }, user: { q: 1, cut: 0, m: 1, s0: 0, s1: 0, s2: 0, row: -1, more: 0, price: 1, day: 17, pick: 2, f0: 0, f1: 0, f2: 0 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.setClearColor(0x000000, 1);
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, .03, 90); post = new Post(gl); scene.environment = studio(gl); scene.add(backdrop());
    key = new THREE.DirectionalLight(); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.camera.near = .5; key.shadow.camera.far = 34; key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 3; rim = new THREE.DirectionalLight(); inner = new THREE.PointLight('#a8ff20', 0, 6, 1.6); scene.add(key, key.target, rim, rim.target, inner);
    floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), edible({ kind: 'floor', color: '#1d120d', rough: .78 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    show = sceneBlocks($('#stage')); initWords(S, { snapped: q => QS.filter(v => q >= v).length, pull, QW });
    if (S.page) need(0, S.page); else { for (let n = 1; n < 6; n++) need(n); ck.fresh = [ck.L.clone(), ck.R.clone()]; /* the halves as they are before anything moves: the bitten pieces of page 9 are made of them */ } // the wall, the hill and the wrapper come when they are first drawn ahead: made here, their programs would be asked for by every page of a Mac
    gl.compile(new THREE.Scene(), cam, scene); // the lights are counted before the first shadow is drawn: otherwise every shadow program would be made twice
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); post.size(w, h); G.uPx.value.set(1 / w, 1 / h); } },
  draw(S) {
    if (!S.page) { need(S.scene); need(S.from); } show(S); G.uTime.value = S.time; hide(); if (ck) ck.uMicro.value = 0; /* the dust of the opening: also gone when somebody goes on before it has settled */ dayNow = DAY(S);
    if (S.intro || S.settled || !S.from) SCENE[S.scene](S);
    else { const a = Math.min(S.from, S.scene), b = Math.max(S.from, S.scene), u = S.scene > S.from ? S.p : 1 - S.p; if (b - a === 1) TURN[a](S, u); else SCENE[S.p < .5 ? S.from : S.scene](S); }
    words(S, dayNow, sw);
    gl.autoClear = true; gl.setRenderTarget(post.world); gl.render(scene, cam); post.render();
  }
});
