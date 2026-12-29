import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, mix, clamp } from './stage.js';
import { Bloom, GLSL } from './fx.js';
import * as WD from './world.js';
import { room, SU, FL, ZC, XC, PLW } from './scenes.js';
const { U, v3, X } = WD, $ = s => document.querySelector(s);
const INTRO = 7.6;
let show, R, Q, BD, gl, world, cam, bloom, C, flame;

const lerp3 = (a, b, u) => a.clone().lerp(b, u);
/** camera pose: p position, d direction to look, r roll, f field of view */
function setCam(p, look, roll = 0, fov = WD.FOV) { cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(look); if (roll) cam.rotateZ(roll); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); U.uCam.value.copy(p); }

/* ---------- the opening ---------- */
const H = WD.HERO, FACE = v3(H.x + .031, 0, H.z);
function opening(S) {
  const T = S.t, t = T - .5 * smoother(span(T, .95, 1.95)), n = t => Math.sin(t * 1.7) * .5 + Math.sin(t * 2.9 + 1) * .3 + Math.sin(t * 5.3) * .2;
  // 0 .. 1.3 inside a stroke ; 1.2 .. 1.9 out ; 1.8 .. 2.7 turn to the corridor ; then the wave ; then into line
  const out = smoother(span(t, .635, 1.885)), turn = smoother(span(t, 1.65, 2.75));
  const dist = .085 * Math.exp(Math.log(3.3 / .085) * out);
  const hx = mix(.052, 0, smoother(span(t, .2, 1.18))) , hy = mix(-.036, 0, smoother(span(t, .2, 1.18)));
  const low = -WD.LV * WD.TAN * dist * smooth(span(t, .7, 1.1)) * (1 - smoother(span(t, 1.35, 1.85)));   // the carved letter stands where the big one will stand
  const p0 = v3(FACE.x + dist, hy * (1 - out) + low, H.z - hx * (1 - out * .9)), l0 = v3(FACE.x, hy * (1 - out) + low, H.z - hx * (1 - out * .9));
  const run = easeInOut(span(t, 2.55, 4.3), 2.2), pass = 4.18, hit = Math.max(0, t - pass), jolt = Math.exp(-hit * 4.5) * Math.sin(hit * 30) * step(t, pass);
  const pB = v3(mix(-.9, .25, run), mix(.5, -.25, run), mix(-3.2, 2.6, run)), al = smoother(span(t, 4.4, 5.85));
  const p1 = lerp3(pB, homeP(S), al); const jo2 = Math.exp(-Math.max(0, t - 5.95) * 7) * Math.sin(Math.max(0, t - 5.95) * 34) * (1 - span(t, 6.4, 6.8)); p1.y += jolt * .10 + jo2 * .035; p1.x += jolt * .07;
  const lk1 = lerp3(v3(p1.x * .5, p1.y + .1, p1.z - 10), homeL(S), al);
  const dir0 = l0.clone().sub(p0).normalize(), dir1 = lk1.clone().sub(p1).normalize();
  const p = lerp3(p0, p1, turn), dir = lerp3(dir0, dir1, turn).normalize();
  setCam(p, p.clone().add(dir), Math.sin(turn * Math.PI) * -.10 + (1 - al) * turn * .045 + jolt * .02, WD.FOV + 22 * smooth(span(t, 2.6, 4.1)) * (1 - smoother(span(t, 4.2, 5.7))));
  // the match: strikes at .1, goes round the letter, then up to the lamp
  const li = smooth(span(t, .08, .22)), a = mix(-.55, 2.6, smoother(span(T, .12, 1.75))), r = Math.min(.62 * dist, .24);
  const m0 = v3(FACE.x + mix(.007, .05, smoother(span(t, .2, 1.4))), l0.y - low + Math.sin(a) * r * .72, l0.z - Math.cos(a) * r), toLamp = smoother(span(t, 1.3, 1.75)), lampP = v3(-X + .62, -.6, 0);
  U.uHand.value.copy(lerp3(m0, lampP, toLamp));
  const flick = 1 + .10 * n(t * 6), pow = li * flick * mix(.0045, .035, smoother(span(t, .2, 1.35))) * (1 + 110 * toLamp) * (1 - smooth(span(t, 1.9, 2.4))) * (1 + 2.2 * Math.exp(-Math.max(0, t - .1) * 9));
  U.uHandC.value.set(1, .50, .17).multiplyScalar(pow);
  flame.visible = t < 2 && li > 0; flame.position.copy(U.uHand.value); flame.scale.setScalar(Math.min(.24 * dist, .06) * li * (1 + toLamp * 3)); flame.material.uniforms.o.value = li * (1 - toLamp);
  U.uBurn.value = 1.5 * smooth(span(T, .92, 1.42)); U.uBurnK.value = .5 * (1 - smooth(span(T, 2.75, 3.15)));
  U.uFront.value = t < 1.55 ? -1 : (t - 1.55) * 16 + Math.pow(Math.max(0, t - 1.55), 2) * 34;
  U.uLamp.value = 1; U.uAmb.value = 1;
  U.uWave.value = t < 2.5 ? 100 : 100 * Math.pow(2.2 / 100, Math.pow(span(t, 2.5, 4.2), 1.1)) - 16 * easeIn(span(t, 4.05, 4.7), 1.6);
  U.uWind.value = smoother(span(t, 2.9, 5.2)) * 1.3;
  K.uCap.value = smooth(span(t, 5.7, 6.5)); U.uBrk.value = Math.max(1 - easeIn(span(t, 5.05, 5.95), 2.2), apart(S) * smooth(span(t, 6.4, 7))); U.uPulse.value = 1.25 * smooth(span(t, 5.9, 6.06)) * Math.exp(-Math.max(0, t - 6.06) * 3.6) * (1 - span(t, 6.8, 7.05)); U.uLet.value = span(t, 4.7, 6.1); U.uGlow.value = smooth(span(t, 4.8, 6)); U.uCalm.value = smooth(span(t, 4.4, 5.6));
  [0, 1].forEach(k => { const s = k ? 1 : -1, u = easeOut(span(t, 5.0 + k * .12, 5.75 + k * .12), 4), w = Math.exp(-Math.max(0, t - 5.5 - k * .12) * 5) * Math.sin(Math.max(0, t - 5.5 - k * .12) * 14) * .05 * (1 - span(t, 6.5, 6.8)); BD[k].visible = t > 5; BD[k].rotation.y = s * ((1 - u) * 1.75 + w); BD[k].material.uniforms.cut.value = span(t, 5.45 + k * .2, 6.35 + k * .2); });
}
/** how far the letter has come apart: the pointer is the hand that pulls it */
const act = (U, t) => mix(U.a0, 1, smoother(span(t - U.m0, 0, .8))) * (1 - smoother(span(t - U.mv, 1.8, 3.6)));   // a hand that rests lets the letter stand again
const hx = S => S.px * act(S.user, S.time), hy = S => S.py * act(S.user, S.time);
const apart = S => act(S.user, S.time) * smoother(span(Math.hypot(S.px, S.py), .12, .95));
const homeP = S => v3(hx(S) * .6 + Math.sin(S.time * .13) * .015, -hy(S) * .3, 0), homeL = S => v3(hx(S) * .25, -hy(S) * .1, -10);
const step = (t, a) => t >= a ? 1 : 0;

/** the lamp in the hand: under the pointer, d away from the eye */
function hand(S, d, k) { const v = v3(S.px, -S.py, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position); v.x = clamp(v.x, -X + .5, X - .5); U.uHand.value.copy(v); U.uHandC.value.set(1, .5, .17).multiplyScalar(k * smooth(Math.hypot(S.px, S.py) * 3)); }

/* ---------- the film: every picture is a function of k, 1 .. 9 (page k at a whole number, the way to the next page between) ---------- */
const O = v3(-.32, 0, -5.3), UP = v3(0, 1, 0), _m = new THREE.Matrix4();
const pose = (p, look, up = UP, f = WD.FOV) => ({ p, q: new THREE.Quaternion().setFromRotationMatrix(_m.lookAt(p, look, up)), f });
const inRoom = o => { o.p.add(O); return o; };
function put(o) { cam.position.copy(o.p); cam.quaternion.copy(o.q); if (cam.fov !== o.f) { cam.fov = o.f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(true); U.uCam.value.copy(o.p); }
/** from a to b; lift = extra offset in the middle */
const go = (a, b, u, lift, uq = u) => { const p = a.p.clone().lerp(b.p, u); if (lift) p.addScaledVector(lift, Math.sin(Math.PI * u)); return { p, q: a.q.clone().slerp(b.q, uq), f: mix(a.f, b.f, u) }; };
const logm = m => Math.log(m / 55) / Math.log(1000 / 55);
const P = {
  1: S => pose(homeP(S), homeL(S)),
  2: S => inRoom(pose(v3(.355 + S.px * .05, -.075 - S.py * .03, .87), v3(.355, -.070, 0))),
  3: S => inRoom(pose(v3(.42 + S.px * .012, -.03 - S.py * .008, .80), v3(.02, -.03, 0))),
  4: S => inRoom(pose(v3(XC + S.px * .03, FL + .66, ZC + .62 + S.py * .02), v3(XC, FL, ZC + .045), v3(0, 0, -1))),
  5: S => inRoom(pose(v3(XC + S.px * .03, FL + .50, ZC + .075 + S.py * .02), v3(XC, FL, ZC + .012), v3(0, 0, -1))),
  6: S => { const m = logm(S.user.m); return inRoom(pose(v3(XC + mix(.10, 0, m) + S.px * .05, FL + mix(.13, .47, m) - S.py * .02, ZC + mix(.80, 1.42, m)), v3(XC + mix(-.12, 0, m), FL + mix(.075, .06, m), ZC + mix(.20, -.22, m)))); },
  7: S => { const L = Q.LG.L; return inRoom(pose(v3(XC + S.px * .03, L.y - S.py * .02, L.z + .98), v3(XC, L.y, L.z))); },
  8: S => { const s = Q.SH; return inRoom(pose(v3(s.x - .21 + S.px * .05, s.y + .124 - S.py * .02, s.z + .975), v3(s.x - .030, s.y + .124, s.z))); },
  9: S => pose(v3(40 + S.px * .03, .015 - S.py * .02, 1.42), v3(40, .015, 0))
};
const amber = (v, k) => v.value.set(1, .50, .17).multiplyScalar(k), warm = (v, k) => v.value.set(1, .74, .46).multiplyScalar(k);
const key = (x, y, z, k) => { U.uKey.value.set(x, y, z).add(O); amber(U.uKeyC, k); };
const handAt = (x, y, z, k) => { U.uHand.value.set(x, y, z).add(O); amber(U.uHandC, k); };
const shade = (l, r, t, b) => K.uShade.value.set(l, r, t, b);
const mixV = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
/* light and shading of the settled pages: [key x,y,z,power, hand x,y,z,power, shade l,r,t,b] */
const LT = {
  2: S => [-.62, .50, .30, 1.35, .10 + S.px * .8, .10 - S.py * .36, .26, .045, .15, .15, .25, .96],
  3: S => [.9, .3, .9, .25, .4, .2, .6, .05, 0, 0, 0, .96],
  4: S => [XC - .7, FL + .42, ZC - .55, .42, XC + (S.px || -.2) * .75, FL + .20, ZC + S.py * .42, .035, 0, 0, 0, .3],
  5: S => { const a = S.time * .16; return [XC - .75, FL + .34, ZC - .5, .62, XC + (S.px || .25 * Math.sin(a)) * .5, FL + .07, ZC + (S.py || .3 * Math.cos(a)) * .30, .035, 0, 0, 0, .97]; },
  6: S => [XC, FL + .5, ZC + .6, .04, XC, FL + .3, ZC, .02, 0, 0, .2, .75],
  7: S => { const L = Q.LG.L; return [L.x - .60, L.y + .46, L.z + .24, 1.15, L.x + S.px * .6 + .3, L.y - S.py * .4, L.z + .16, .02, 0, 0, 0, .55]; },
  8: S => { const s = Q.SH; return [s.x - .2, s.y + .5, s.z + .5, .22, s.x + .1 + S.px * .5, s.y - S.py * .25, s.z + .16, .02, 0, 0, 0, .0]; }
};
const lit = a => { key(a[0], a[1], a[2], a[3]); handAt(a[4], a[5], a[6], a[7]); shade(a[8], a[9], a[10], a[11]); };
let K;                                                                    // uniforms of the last pass
const FULL = 1.9;                                                         // the ripple has crossed the whole wall
const waveAt = d => d;                                                    // depth of the front of the turning plates

function film(k, S) {
  const i = clamp(Math.floor(k), 1, 8), u = k - i, U5 = S.user, on = (o, v) => { o.visible = v; };
  // everything at rest
  K.uUp.value = smooth(clamp(1 - Math.abs(k - 5) * 1.3, 0, 1)); K.uCap.value = k < 1.3 ? 1 - smooth(span(k, 1.12, 1.27)) : 0; SU.uQuiet.value = k < 3 ? smooth(span(k, 2.68, 2.95)) : 1 - smooth(span(k, 3.02, 3.25));
  C.visible = false; BD.forEach(b => { b.visible = false; b.rotation.y = 0; b.material.uniforms.cut.value = 1; }); R.position.copy(O); R.rotation.set(0, 0, 0); R.visible = true; Q.last.visible = false;
  for (const n of ['strips', 'sheet', 'sky', 'pane', 'rails', 'floor', 'shaft', 'wind', 'wall', 'lamp', 'glow', 'refl', 'shelf']) Q[n].visible = false; Q.logs.forEach(l => { l.visible = false; });
  U.uFront.value = 1e3; U.uLamp.value = 0; U.uCalm.value = 0; U.uWave.value = 100; U.uLet.value = 0; U.uGlow.value = 0; U.uWind.value = 0; U.uFog.value = .021; U.uBrk.value = 0; U.uPulse.value = 0; U.uBurnK.value = 0; amber(U.uHandC, 0); amber(U.uKeyC, 0); flame.visible = false; K.uFlash.value = 0; shade(0, 0, 0, 0); K.uK.value.set(1, 0, 0, 0);
  SU.uTwist.value = 0; SU.uGrow.value = 0; SU.uSheet.value = U5.sheet; SU.uUnroll.value = 1; SU.uFly.value = 0; SU.uSky.value = 0; SU.uSun.value = 0; SU.uField.value = 0; SU.uPlain.value = 0; SU.uRise.value = 0; SU.uN.value = 0; SU.uLift.value = 0; SU.uGather.value = 0; SU.uHole.value = 0; SU.uOff.value = 0; SU.uSee.value = 1; SU.uTurn.value = 1; SU.uDie.value = 0; SU.uRing.value.set(0, 0, 0, 0); Q.floor.position.y = FL; Q.strips.visible = false;
  const canyonOn = () => { C.visible = true; };
  /* the season decides the way of the wind and the colour of the day */
  const sv = U5.sea, sm = smoother(span(S.time - U5.st, 0, 1.6)), D = [1, 0, 1, 0], SC = [[1, .80, .50], [1.04, .90, .68], [1, .70, .38], [.90, .84, .70]]; SU.uDirect.value = mix(D[U5.sp], D[sv], sm); const sc = mixV(SC[U5.sp], SC[sv], sm); SU.uSunC.value.set(...sc);

  if (i === 1) {                                                          // the wave goes back, the plates are wood again, one comes out
    canyonOn(); const w = smoother(u), wv = span(u, 0, .72);
    U.uLamp.value = mix(1, .34, smoother(span(u, .45, 1))); U.uWave.value = u <= 0 ? -13.8 : -13.8 + 114 * Math.pow(wv, 2.4); U.uLet.value = 1 - smooth(span(u, .02, .5)); U.uCalm.value = 1 - smooth(span(u, 0, .5)); U.uGlow.value = 1 - smooth(span(u, 0, .45)); U.uWind.value = 1.3 + smoother(u) * .8;
    BD.forEach((b, j) => { const s = j ? 1 : -1, q = easeIn(span(u, .02 + j * .03, .34 + j * .03), 2.4); b.visible = q < 1; b.rotation.y = s * q * 1.9; });
    const a = P[1](S), b = P[2](S); put(go(a, b, smoother(span(u, .06, .92)), v3(.5, .28, 0)));
    const m = smoother(span(u, .34, .84)), l2 = LT[2](S); K.uShade.value.set(...mixV([0, 0, 0, .55], l2.slice(8), smooth(span(u, .1, .9))));
    U.uBrk.value = Math.max(apart(S), smoother(span(u, 0, .34)));
    hand(S, 5.2, 5 * (1 - span(u, 0, .4)));
    if (u > .3) { R.position.copy(lerp3(v3(-X + .05, .35, -8.6), O, m)).add(v3(1.1 * Math.sin(m * Math.PI), .22 * Math.sin(m * Math.PI), .3 * Math.sin(m * Math.PI))); R.rotation.y = (1 - m) * Math.PI / 2 + Math.sin(m * Math.PI) * -.9; R.rotation.z = Math.sin(m * Math.PI) * .28; on(Q.strips, true);
      const sh = span(u, .74, .9); if (sh > 0) { on(Q.sheet, true); SU.uUnroll.value = mix(.02, 1, smoother(sh)); SU.uSheet.value = U5.sheet * smoother(span(u, .82, 1)); }
      U.uKey.value.set(l2[0], l2[1], l2[2]).add(O); amber(U.uKeyC, l2[3] * smooth(span(u, .5, 1))); if (u > .4) handAt(l2[4], l2[5], l2[6], l2[7] * smooth(span(u, .5, 1))); }
  }
  if (i === 2) {                                                          // a gust takes the paper, the block opens like a shutter, day comes in
    const sk = smooth(span(u, .16, .42)); if (sk < 1) { canyonOn(); U.uLamp.value = .34 * (1 - sk * .6) + .9 * smooth(span(u, .06, .24)); K.uFlash.value = .22 * smooth(span(u, .10, .27)) * (1 - smooth(span(u, .30, .60))); U.uWind.value = 2.1 + u * 2; }
    on(Q.strips, true); const fl = easeIn(span(u, 0, .46), 1.7); on(Q.sheet, fl < 1); SU.uFly.value = fl * 1.5; SU.uSheet.value = mix(U5.sheet, 1, span(u, 0, .2));
    SU.uTwist.value = smoother(span(u, .12, .62)); SU.uGrow.value = smoother(span(u, .42, .96)); SU.uSky.value = sk; SU.uSun.value = smoother(span(u, .28, .9));
    on(Q.sky, sk > 0); on(Q.pane, u > .42); on(Q.rails, u > .42); on(Q.floor, u > .3); Q.floor.position.y = FL - .6 * (1 - smoother(span(u, .3, .8))); on(Q.shaft, u > .28); on(Q.wind, u > .42);
    put(go(P[2](S), P[3](S), smoother(span(u, .08, 1)), v3(-.16, .02, -.30))); lit(mixV(LT[2](S), LT[3](S), smoother(span(u, .1, .8))));
  }
  if (i === 3) {                                                          // up and over: the shadow of the grille lies down and becomes a map
    const q = smoother(span(u, 0, .94)), f = 1 - smoother(span(u, .30, .72)); on(Q.floor, true); SU.uSun.value = f; SU.uSky.value = 1; SU.uTwist.value = 1; SU.uGrow.value = 1; K.uK.value.x = 1;
    const near = u < .86; for (const n of ['strips', 'sky', 'pane', 'rails']) on(Q[n], near); on(Q.shaft, f > .001); on(Q.wind, u < .7);
    SU.uField.value = smoother(span(u, .34, 1)); SU.uPlain.value = smooth(span(u, .1, .6)); put(go(P[3](S), P[4](S), q, v3(-.12, .10, .15), smoother(span(u, .04, .84)))); lit(mixV(LT[3](S), LT[4](S), q)); robots(S);
  }
  if (i === 4) {                                                          // down to the floor, which is made of plates
    on(Q.floor, true); SU.uPlain.value = 1; SU.uField.value = 1 - smoother(span(u, .06, .46)); const r = span(u, .10, .66); on(Q.wall, r > 0); SU.uRise.value = r;
    const s = U5.s5; SU.uRip.value.set(U5.x5 * (u >= 1 ? 1 : 1), U5.y5, span(u, .50, 1) * FULL, s); put(go(P[4](S), P[5](S), smoother(span(u, 0, .74)), v3(0, 0, .0))); lit(mixV(LT[4](S), LT[5](S), smoother(span(u, .05, .7)))); robots(S);
  }
  if (i === 5) {                                                          // the plates sink, their lights stay and stand up as lamps
    const r = 1 - smooth(span(u, .04, .60)); on(Q.wall, r > 0); on(Q.floor, true); SU.uPlain.value = 1; SU.uRise.value = r; rip(S, u);
    for (const n of ['lamp', 'glow', 'refl']) on(Q[n], u > .06); SU.uLift.value = smooth(span(u, .06, .62)); SU.uN.value = Math.max(0, U5.m * smoother(span(u, .06, .78)));
    put(go(P[5](S), P[6](S), smoother(span(u, .02, .98)), v3(0, .30, .22), smoother(span(u, .04, .80)))); lit(mixV(LT[5](S), LT[6](S), smooth(span(u, 0, .34))));
  }
  if (i === 6) {                                                          // all lights rise and run into the rings of two trees
    for (const n of ['lamp', 'glow']) on(Q[n], u < 1); on(Q.refl, u < .7); on(Q.floor, u < 1); SU.uPlain.value = 1; SU.uLift.value = 1; SU.uN.value = mix(U5.m, 1001, smooth(span(u, 0, .26))); SU.uGather.value = span(u, .10, .92); Q.floor.position.y = FL - 1.2 * smoother(span(u, .35, .95));
    const bn = smoother(span(u, .50, 1)); Q.logs.forEach(l => on(l, bn > 0)); const rg = ring(S); SU.uRing.value.set(rg[0] / 2, rg[1] / 2, smooth(span(u, .8, 1)), bn);
    put(go(P[6](S), P[7](S), smoother(span(u, .06, .92)), v3(0, .10, .28))); lit(mixV(LT[6](S), LT[7](S), smoother(span(u, .3, .95))));
  }
  if (i === 7) {                                                          // the rings open one after another, behind them the shelves
    const h = easeInOut(span(u, .06, .66), 2.4) * 51, rg = ring(S); Q.logs[0].visible = h < 50; Q.logs[1].visible = u < .6; SU.uHole.value = h; SU.uRing.value.set(rg[0] / 2, rg[1] / 2, 1 - smooth(span(u, 0, .15)), 1); SU.uDie.value = 0; Q.logs[1].position.z = Q.LG.R.z; Q.logs[1].position.x = Q.LG.R.x + .9 * easeIn(span(u, .05, .6), 2);
    on(Q.shelf, u > 0); SU.uSee.value = smooth(span(u, .10, .42)); SU.uFill.value = u < 1 ? U5.fill * smoother(span(u, .34, .96)) : U5.fill; put(go(P[7](S), P[8](S), smoother(span(u, .04, 1)), v3(-.16, 0, -.18))); lit(mixV(LT[7](S), LT[8](S), smoother(span(u, .05, .7))));
  }
  if (i === 8) {                                                          // into the one room that is still lit; its plate turns over once more
    const cell = v3(Q.SH.x - 8.5 * Q.SH.c, Q.SH.y + .5 * Q.SH.c, Q.SH.z), half = .52;
    if (u < half) { on(Q.shelf, true); SU.uFill.value = U5.fill; SU.uOff.value = smoother(span(u, .0, .26)); const a = P[8](S), b = inRoom(pose(cell.clone().add(v3(.0, .002, .040)), cell.clone().add(v3(0, .008, -.05)))); put(go(a, b, easeInOut(span(u, .03, half + .01), 2.6), v3(.0, 0, .04), smoother(span(u, .03, .36)))); lit(LT[8](S)); K.uFlash.value = 1.05 * smooth(span(u, .36, half)); const l = LT[8](S).slice(8); shade(...mixV(l, [0, 0, 0, 0], smooth(span(u, 0, .4)))); }
    else { const v = span(u, half, 1); R.visible = false; Q.last.visible = true; K.uFlash.value = 1.05 * (1 - smooth(span(v, 0, .40))); SU.uTurn.value = smoother(span(v, .14, .80)); const b = P[9](S), a = { p: b.p.clone().add(v3(-.25, .05, -.86)), q: b.q, f: b.f }; put(go(a, b, easeOut(v, 2.2)));
      const fv = smoother(span(v, .35, .8)), n = .93 + .05 * Math.sin(S.time * 7.1) * Math.sin(S.time * 3.3) + .03 * Math.sin(S.time * 13.7); SU.uFlame.value = fv * n; const c = Q.candle.position, fx = 40 + c.x + .004 * Math.sin(S.time * 2.3), fy = c.y + Q.flameY; U.uKey.value.set(fx + .06, fy + .16, c.z + .02); amber(U.uKeyC, 1.15 * n * fv + .9 * (1 - fv));
      U.uHand.value.set(40 + S.px * 1.0, .02 - S.py * .55, .26); amber(U.uHandC, .42 * smooth(Math.hypot(S.px, S.py) * 3) * fv); flame.visible = fv > 0; flame.position.set(fx, fy, c.z); flame.scale.setScalar(.135 * fv); flame.material.uniforms.o.value = fv; shade(0, 0, .12 * v, .96 * smooth(v)); }
  }
  if (i > 1 && i < 8) veil(u);
  Q.uInv.value.copy(cam.projectionMatrix).invert().premultiply(cam.matrixWorld);
}
/** the dark strip under the words is there only while there are words */
function veil(u) { K.uShade.value.w *= Math.max(1 - smooth(span(u, .02, .24)), smooth(span(u, .64, .88))); }
/** the wall of page 5 after a touch */
function rip(S, u) { const U5 = S.user; SU.uRip.value.set(U5.x5, U5.y5, Math.max(0, Math.min(FULL, (S.time - U5.t5) * 1.25)), U5.s5); }
/** two lights: from where they were to where they were called */
function robots(S) { const U4 = S.user, e = smoother(span(S.time - U4.t4, 0, 2.2)), wz = Math.sin(S.time * .23) * .24, wx = Math.sin(S.time * .19 + 1.3) * .50, c = U4.t4 < 0 ? 0 : e * (1 - smoother(span(S.time - U4.t4, 7, 11))); RB.a = [XC + .325, ZC + mix(wz, U4.y4, c)]; RB.b = [XC + mix(wx, U4.x4, c), ZC + .1298]; if (U4.t4 >= 0) { RB.a[0] = XC + mix(.325, U4.x4, c); RB.b[1] = ZC + mix(.1298, U4.y4 + .012, c); }
  const go4 = (v, w, x) => clamp(mix(v, U4.t4 < 0 ? 0 : Math.sign(x - w), smooth(span(S.time - U4.t4, 0, .5)) * (U4.t4 < 0 ? 0 : 1 - smooth(span(S.time - U4.t4, 6.5, 7.5)))), -1, 1); SU.uGo.value.set(go4(Math.cos(S.time * .23) * 5, wz, U4.y4), go4(Math.cos(S.time * .19 + 1.3) * 5, wx, U4.x4)); SU.uBot.value.set(RB.a[0], RB.a[1], RB.b[0], RB.b[1]); }
const RB = { a: [0, 0], b: [0, 0] };
/** which ring is under the pointer: [big, small] */
function ring(S) { const h = S.user.ring; return [h > 0 ? h : 90, h < 0 ? -h : 10]; }

/* ---------- words ---------- */
let heads = [], waxG;
const el = {};
function words() {
  ['c1', 'd3', 'p3', 'p7a', 'p7b', 'mw', 'b6', 'b8', 't8', 't8b', 'r6', 'ro1', 'ro2', 'n6', 'wax'].forEach(i => { el[i] = $('#' + i); });
  document.querySelectorAll('section').forEach(s => { const n = +s.dataset.scene; [...s.querySelectorAll('.c')].forEach(e => split(e).forEach((c, j) => heads.push({ n, c, d: j * .022, big: 1 }))); [...s.querySelectorAll('.w,#n6,.rail,#sea,#p7a,#p7b,.tag')].forEach((c, j) => heads.push({ n, c, d: .10 + j * .05, pin: c.classList.contains('pin') })); });
}
/** letters turn in like plates, turn out the same way; u in at the end of the way to their page, out at the start of the next */
function speak(k, S) {
  for (const h of heads) {
    let u; const x = k - h.n;
    if (S.intro) u = h.n === 1 ? smooth(span(S.t, 6.6 + h.d, 7.2 + h.d)) : 0;
    else if (x <= -1 || x >= 1) u = 0; else if (x < 0) u = span(1 + x, .66 + h.d * .6, .84 + h.d * .6); else u = 1 - span(x, h.d * .3, .14 + h.d * .4);
    if (S.settled && x === 0) u = 1; if (h.u === u) continue; h.u = u; const e = smoother(u);
    if (h.big) { h.c.style.opacity = u <= 0 ? 0 : 1; h.c.style.transform = u >= 1 ? 'none' : `perspective(500px) rotateY(${((x < 0 ? -1 : 1) * (1 - e) * 92).toFixed(1)}deg)`; }
    else { h.c.style.opacity = e.toFixed(3); if (!h.pin && !h.c.classList.contains('tag')) h.c.style.transform = u >= 1 ? 'none' : `translateY(${((1 - e) * 16).toFixed(1)}px)`; }
  }
}
const _v = v3(0, 0, 0);
/** lay a box of w x h px on four points of the world (top left, top right, bottom right, bottom left) */
function pin(e, w, h, pts) {
  const q = []; for (const p of pts) { _v.copy(p).project(cam); if (_v.z > 1 || !isFinite(_v.x)) { e.style.display = 'none'; return; } q.push([(_v.x * .5 + .5) * 1280, (.5 - _v.y * .5) * 720]); }
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1 || 1e-6, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  e.style.display = ''; e.style.transform = `matrix3d(${m.map(v => +v.toFixed(7)).join(',')})`;
}
const rect = (x0, y1, x1, y0, z) => [v3(x0, y1, z), v3(x1, y1, z), v3(x1, y0, z), v3(x0, y0, z)].map(v => v.add(O));
const SEA = ['바깥 공기를 바로 들인다.<br>창살을 지난 바람이<br>서버를 식힌다.', '더운 공기는 막는다.<br>바람은 문턱에서<br>열만 받아 돌아간다.', '다시 문을 연다.<br>서늘한 바람이<br>창살을 지나간다.', '언 공기도 막는다.<br>바람은 문턱에서<br>열만 받아 돌아간다.'];
const MW = m => m < 120 ? ['2027년 상반기, 첫 불', '첫 55메가와트가 돌기 시작하면<br>매출도 처음 난다. 회사가 밝힌 계획이다.'] : m < 460 ? ['2028년, 200개의 불', '2026년 7월에 55에서 넓힌 계획이다.<br>GPU 약 10만 개를 돌릴 수 있는 크기다.'] : ['언젠가, 1기가와트', '날짜가 정해진 계획이 아니라 긴 구상이다.<br>200의 다섯 배다.'];
const set = (e, t) => { if (e.__t !== t) { e.__t = t; e.innerHTML = t; } };
function labels(k, S) {
  const near = n => Math.abs(k - n) < 1, U5 = S.user;
  if (near(3)) { pin(el.p3, 540, 620, rect(.175, .305, .625, -.190, .0185)); set(el.d3, '<b>' + ['봄', '여름', '가을', '겨울'][U5.sea] + '.</b> ' + SEA[U5.sea]); [...$('#sea').children].forEach((b, i) => { b.className = i === U5.sea ? 'on' : ''; }); }
  if (near(4)) { [[el.ro1, RB.a, -62, -52], [el.ro2, RB.b, -62, 22]].forEach(([e, p, x, y], j) => { _v.set(p[0], FL + .03, p[1]).add(O).project(cam); const X = clamp((_v.x * .5 + .5) * 1280 + x, 40, 1110), Y = (.5 - _v.y * .5) * 720 + y; e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; const T = K.uTag.value; if (j) { T.z = (X + 62) / 1280; T.w = 1 - (Y + 15) / 720; } else { T.x = (X + 62) / 1280; T.y = 1 - (Y + 15) / 720; } }); K.uTagA.value = k <= 4 ? smooth(span(k, 3.7, 3.95)) : 1 - smooth(span(k, 4.02, 4.2)); }
  if (near(6)) { const m = Math.round(U5.m), t = MW(m); set(el.mw, m.toLocaleString('en-US')); set(el.b6, '<b style="font:400 30px/1.5 Title;color:#F3E4C2">' + t[0] + '</b><br>' + t[1]); el.r6.children[1].style.left = (logm(U5.m) * 100).toFixed(2) + '%'; el.r6.querySelector('.m2').style.left = (logm(200) * 100).toFixed(2) + '%'; }
  if (near(7)) { const { L, R: Z, r } = Q.LG, g = ring(S); pin(el.p7a, 400, 260, rect(L.x - .25, L.y + .165, L.x + .25, L.y - .16, L.z + .002)); pin(el.p7b, 200, 100, rect(Z.x - .115, Z.y + .058, Z.x + .115, Z.y - .057, Z.z + .002)); set(el.p7a.children[0], (g[0] >= 90 ? '<small>최대</small>' : '') + Math.round(g[0]) + '억'); set(el.p7a.children[1], g[0] >= 90 ? '달러 · 브룩필드' : '달러까지 세었다'); set(el.p7b.children[0], Math.round(g[1]) + '억'); }
  if (near(8)) { const f = Math.round(U5.fill), more = f > 20; el.t8.style.visibility = more ? 'hidden' : ''; el.t8b.style.visibility = more ? '' : 'hidden'; set(el.t8b, f >= 200 ? '200칸이 다 팔리면' : f + '칸이 팔리면 ' + (200 - f) + '칸이 남는다'); set(el.b8, f <= 20 ? '200메가와트 공장의 첫 손님이 20메가와트를 5년 동안<br>약 2조 원에 쓰기로 했다. 180메가와트는 열 곳 넘는 기업과 논의 중이다.' : f >= 200 ? '5년에 약 20조 원이다.<br>첫 계약과 같은 값을 받을 때의 <b>우리 계산</b>이다.' : '5년에 약 ' + (f / 10).toFixed(f % 10 ? 1 : 0) + '조 원이다.<br>첫 계약과 같은 값을 받을 때의 <b>우리 계산</b>이다.'); }
}
/** the candle in the corner: nine pages of wax */
function wax(k, S) {
  const g = waxG, a = S.intro ? 0 : smooth(span(k, 1.5, 1.9)) * (1 - smooth(span(k, 8, 8.3))); if (el.wax.__a !== a) { el.wax.style.opacity = a; el.wax.__a = a; } if (a <= 0) return;
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 56, 112); const h = mix(62, 9, (k - 1) / 8), y = 98 - h, x = 28, t = S.time, sw = Math.sin(t * 2.1) * .8 + Math.sin(t * 5.3) * .4;
  let r = g.createRadialGradient(x, y - 12, 1, x, y - 12, 27); r.addColorStop(0, 'rgba(255,178,74,.42)'); r.addColorStop(1, 'rgba(255,178,74,0)'); g.fillStyle = r; g.fillRect(0, 0, 56, 112);
  const br = g.createLinearGradient(6, 0, 50, 0); br.addColorStop(0, '#5a3714'); br.addColorStop(.35, '#E0A456'); br.addColorStop(.6, '#8c5a22'); br.addColorStop(1, '#3b220c'); g.fillStyle = br; g.beginPath(); g.ellipse(x, 101, 21, 5, 0, 0, 7); g.fill(); g.fillStyle = '#2a180a'; g.beginPath(); g.ellipse(x, 99.6, 16.5, 3.2, 0, 0, 7); g.fill();
  const bd = g.createLinearGradient(0, y, 0, 100); bd.addColorStop(0, '#FFC873'); bd.addColorStop(Math.min(1, 20 / h * .8), '#D9A35A'); bd.addColorStop(1, '#8f6232'); g.fillStyle = bd; g.beginPath(); g.moveTo(x - 8, y + 1); g.quadraticCurveTo(x - 9, 90, x - 9.5, 100); g.quadraticCurveTo(x, 103, x + 9.5, 100); g.quadraticCurveTo(x + 9.6, y + h * .5, x + 8, y + 1); g.fill(); g.fillStyle = '#FFE2A6'; g.beginPath(); g.ellipse(x, y + 1, 8, 2.3, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(70,40,14,.55)'; g.lineWidth = .8; for (let j = 1; j < 9; j++) { const yy = 98 - mix(62, 9, (j) / 8) + 0; if (yy > y + 4 && yy < 98) { g.beginPath(); g.moveTo(x - 8, yy); g.lineTo(x - 3, yy + .6); g.stroke(); } }
  g.strokeStyle = '#2a140a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + sw * .3, y - 5); g.stroke();
  const f = g.createLinearGradient(0, y - 24, 0, y - 1); f.addColorStop(0, '#FF9A2E'); f.addColorStop(.5, '#FFE9B8'); f.addColorStop(1, '#FFB24A'); g.fillStyle = f; g.beginPath(); g.moveTo(x + sw, y - 25); g.quadraticCurveTo(x + 7 + sw * .4, y - 9, x, y - 2.5); g.quadraticCurveTo(x - 7 + sw * .4, y - 9, x + sw, y - 25); g.fill();
}
/* ---------- hands ---------- */
function touch(S) {
  const st = $('#stage'), U5 = () => S.user, ok = n => S.scene === n && S.settled;
  const floorAt = () => { const d = v3(S.x / 640 - 1, 1 - S.y / 360, .5).unproject(cam).sub(cam.position); const t = (O.y + FL - cam.position.y) / d.y; return cam.position.clone().addScaledVector(d, t).sub(O); };
  const front = z => { const d = v3(S.x / 640 - 1, 1 - S.y / 360, .5).unproject(cam).sub(cam.position); return cam.position.clone().addScaledVector(d, (z + O.z - cam.position.z) / d.z).sub(O); };
  const down = () => {
    if (ok(4)) { const p = floorAt(); Object.assign(U5(), { x4: clamp(p.x - XC, -.75, .75), y4: clamp(p.z - ZC, -.42, .42), t4: S.time }); S.touch(); }
    if (ok(5)) { const p = floorAt(); Object.assign(U5(), { x5: p.x - XC, y5: p.z - ZC, t5: S.time, s5: 1 - U5().s5 }); S.touch(); }
  };
  const move = () => {
    if (S.scene === 1) { const U = U5(), n = S.time; if (n - U.mv > 1.8) { U.a0 = act(U, n); U.m0 = n; } U.mv = n; S.touch(); }
    if (ok(2) && S.down) { U5().sheet = clamp((S.x - 120) / 980); S.touch(); }
    if (ok(8) && S.down) { const p = front(Q.SH.z); U5().fill = clamp(Math.round((p.x - Q.SH.x + Q.SH.w / 2) / Q.SH.w * 200), 20, 200); S.touch(); }
    if (ok(7)) { const p = front(Q.LG.L.z), a = Math.hypot(p.x - Q.LG.L.x, p.y - Q.LG.L.y) / Q.LG.r, b = Math.hypot(p.x - Q.LG.R.x, p.y - Q.LG.R.y) / Q.LG.r * 3; const h = a < 1 ? Math.max(1, 2 * Math.ceil(a * a * 45)) : b < 1 ? -Math.max(1, 2 * Math.ceil(b * b * 5)) : 0; if (h !== U5().ring) { U5().ring = h; S.touch(); } }
  };
  addEventListener('pointerdown', () => { down(); move(); }); addEventListener('pointermove', move);
  [...$('#sea').children].forEach((b, i) => { b.tabIndex = -1; b.addEventListener('click', () => { if (U5().sea === i) return; Object.assign(U5(), { sp: U5().sea, sea: i, st: S.time }); S.touch(); }); });
  const r = $('#r6'); const at = e => { const q = r.getBoundingClientRect(); let v = clamp((e.clientX - q.left) / q.width), s = logm(200); if (Math.abs(v - s) < .02) v = s; U5().m = Math.round(55 * Math.pow(1000 / 55, v)); S.touch(); };
  r.addEventListener('pointerdown', e => { r.setPointerCapture(e.pointerId); at(e); }); r.addEventListener('pointermove', e => { if (r.hasPointerCapture(e.pointerId)) at(e); });
}

createStage({
  slug: 'naver-ai-factory', total: 9, intro: INTRO, enter: { '1>2': 3, '2>1': 2.4, '2>3': 2.8, '3>4': 2.4, '4>5': 2.8, '5>6': 2.6, '6>7': 2.8, '7>8': 2.4, '8>9': 2.8, default: 2.2 },
  user: { sheet: 1, sea: 0, sp: 0, st: -99, x4: 0, y4: 0, t4: -99, x5: 0, y5: 0, t5: -99, s5: 1, m: 200, ring: 0, fill: 20, a0: 0, m0: -99, mv: -99 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor(0x050302, 1);
    world = new THREE.Scene(); cam = new THREE.PerspectiveCamera(WD.FOV, 16 / 9, .02, 220);
    // the page of one slide on a Mac shows the turn to its scene and the scene: only the pictures these two need are made (S.page = 0: all of them)
    const on = (...p) => !S.page || p.includes(S.page);
    if (on(1, 2, 3, 5, 6, 8, 9)) U.uPlates.value = WD.plateArray(on(1, 2, 3, 5, 6)); if (on(1, 2, 3)) U.uMask.value = WD.sdfTex(WD.gakCanvas(768, .94, .006), 24);
    C = WD.canyon(world, on(1, 2)); BD = WD.boards(world, on(1, 2)); R = room(world, on(2, 3, 4), on(9)); Q = R.userData; console.log('plates ' + C.userData.count);
    flame = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, o: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 v;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=(position.xy+vec2(0.,.22))*vec2(.9,1.6)*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: `${GLSL.hash}${GLSL.noise}varying vec2 v;uniform float uTime,o;void main(){vec2 p=(v-vec2(.5,.36))*vec2(2.,2.6);float w=vnoise(vec2(p.y*1.6-uTime*5.,uTime*1.3))-.5;p.x+=w*.35*smoothstep(-.1,1.3,p.y);float y=p.y;float r=.34*sqrt(clamp(y+.42,0.,1.))*(1.-smoothstep(-.1,1.35,y));float d=r-abs(p.x);float b=smoothstep(0.,.2,d);vec3 c=mix(vec3(1.,.28,.04),vec3(1.,.72,.32),smoothstep(0.,.55,b))*b*3.5;c+=vec3(1.,.9,.7)*smoothstep(.5,1.,b)*3.*smoothstep(-.4,.2,y);c*=mix(vec3(.12,.2,.9),vec3(1.),smoothstep(-.45,-.12,y));vec2 q=(v-.5)*2.;c+=vec3(1.,.42,.1)*.30*pow(max(0.,1.-length(q)),2.);gl_FragColor=vec4(c*o,1.);}` })); flame.renderOrder = 6; world.add(flame);
    bloom = new Bloom(THREE, gl, { samples: 4, values: { uK: { value: new THREE.Vector4(1, 0, 0, 0) }, uTime: U.uTime, uShade: { value: new THREE.Vector4() }, uCap: { value: 0 }, uUp: { value: 0 }, uTag: { value: new THREE.Vector4() }, uTagA: { value: 0 }, uFlash: { value: 0 } }, uniforms: `uniform float uCap,uUp,uTagA;uniform vec4 uTag;uniform vec4 uK,uShade;uniform float uFlash;uniform float uTime;${GLSL.hash}${GLSL.aces}`, finish: `vec3 finish(vec3 c,vec2 uv){c*=uK.x;vec2 q=uv-.5;c*=1.-dot(q,q)*.55;c*=(1.-uShade.x*smoothstep(.42,.0,uv.x))*(1.-uShade.y*smoothstep(.455,.572,uv.x))*(1.-uShade.z*smoothstep(.7,1.,uv.y))*(1.-uShade.w*smoothstep(.31+.05*uUp,.17+.11*uUp,uv.y));c*=1.-uCap*.90*smoothstep(1.,.62,length((uv-vec2(.5,.070))/vec2(.46,.165)));if(uTagA>0.){vec2 a=(uv-uTag.xy)/vec2(.074,.050),b=(uv-uTag.zw)/vec2(.074,.050);c*=1.-uTagA*.84*min(1.,exp(-dot(a,a)*1.3)*1.12+exp(-dot(b,b)*1.3)*1.12);}if(uFlash>0.){vec2 z=q*vec2(1.78,1.);float d=dot(z,z);c+=vec3(1.5,.76,.27)*uFlash*(1.9*exp(-d*mix(60.,2.0,min(uFlash,1.))));}c=toSrgb(aces(c));float n=hash2(gl_FragCoord.xy+fract(uTime)*61.);return c+(n-.5)*(.009+.011*(1.-c.g));}` });
    K = bloom.out.mat.uniforms; waxG = el.wax ? 0 : 0; words(); waxG = el.wax.getContext('2d'); show = sceneBlocks($('#stage')); touch(S);
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); U.uPx.value = S.res; bloom.resize(Math.round(1280 * S.res), Math.round(720 * S.res)); } },
  draw(S) {
    U.uTime.value = S.time % 1000;
    show(S); const k = S.from ? mix(S.from, S.scene, S.p) : S.scene;
    if (S.intro) { film(1, S); opening(S); } else film(k, S);
    K.uTagA.value = 0; speak(k, S); labels(k, S); wax(k, S);
    gl.setRenderTarget(bloom.input); gl.clear(); gl.render(world, cam);
    bloom.render(null, { strength: .10, threshold: 0, spread: 1 });
  }
});
