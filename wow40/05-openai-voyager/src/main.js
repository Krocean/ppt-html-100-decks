import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, easeOut, easeIn, easeInOut, mix, clamp, seeded, hash } from './stage.js';
import { World, engraveTexture, engraveDone, PITCH, R0 } from './world.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), D = Math.PI / 180, TAU = Math.PI * 2;
let w, show, tex = {}, txt = {}, els = {};
const TITLE = 'Title,serif', step = (a, b) => (a >= b ? 1 : 0), bell = (u, c, s) => Math.exp(-Math.pow((u - c) / s, 2));

/* ---------- 카메라 ---------- */
function camPose(o) { const e = o.el * D, a = o.az * D; return V3(o.tx + o.d * Math.cos(e) * Math.cos(a), o.ty + o.d * Math.sin(e), o.tz + o.d * Math.cos(e) * Math.sin(a)); }
const qLook = (pos, tgt, up, m = new THREE.Matrix4()) => new THREE.Quaternion().setFromRotationMatrix(m.lookAt(pos, tgt, up));
const qRoll = r => new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), r * D);

const CAM = [null,
  { az: 90, el: 34, d: 12.4, tx: 0, ty: 0, tz: .75, roll: -6, fov: 44, sx: 0, sy: 0 },
  { az: 112, el: 27, d: 2700, tx: 0, ty: 0, tz: 0, roll: 8, fov: 40, sx: -455, sy: 190 },
  { az: 72, el: 44, d: 14.6, tx: 1.2, ty: 0, tz: 4.8, roll: 3, fov: 40, sx: -222, sy: -34 },
  { az: 78, el: 9.5, d: 14.6, tx: 0, ty: .5, tz: 0, roll: 0, fov: 46, sx: 0, sy: -90 },
  { az: 58, el: 50, d: 12.4, tx: 6.1, ty: 0, tz: 7.9, roll: -7, fov: 42, sx: -276, sy: 0 },
  { az: 90, el: 89.6, d: 10.7, tx: 0, ty: 0, tz: 0, roll: 0, fov: 40, sx: -215, sy: 0 },
  { az: 90, el: 0, d: 28, tx: 0, ty: -.1, tz: 0, roll: 90, fov: 40, sx: 0, sy: 0 },
  { az: 90, el: 51, d: 14.0, tx: 0, ty: 0, tz: 5.6, roll: 3, fov: 40, sx: 0, sy: -12 },
  { az: 60, el: -24, d: 1500, tx: 0, ty: 0, tz: 0, roll: -5, fov: 40, sx: -420, sy: 40 }];
// 빛: 자리(각, 거리, 높이, 세기) 넷
const LIT = [null,
  { l: [[-58, 26, 13, 1.0], [-44, 9, 13, .55], [-150, 8, 14, .5], [38, 14, 10, .16]], key: 1, amb: .72, sig: .055, sun: 1, dim: .93 },
  { l: [[-64, 26, 13, 1.0], [-52, 9, 13, .8], [-150, 8, 14, .7], [38, 14, 10, .6]], key: 1.6, amb: 1.6, sig: .30, sun: 0, dim: 1 },
  { l: [[-120, 20, 14, 1.0], [-10, 12, 9, .5], [-170, 9, 12, .55], [100, 16, 14, .25]], key: .95, amb: .8, sig: .15, sun: 0, dim: .92 },
  { l: [[-84, 24, 4.5, 1.0], [-70, 12, 9, .4], [-130, 14, 6, .5], [-30, 16, 6, .4]], key: .85, amb: .5, sig: .08, sun: .8, dim: .9 },
  { l: [[20, 16, 9, 1.0], [96, 20, 14, .6], [-60, 14, 9, .5], [48, 22, 5, .5]], key: 1.0, amb: .7, sig: .085, sun: 0, dim: 1 },
  { l: [[-62, 14, 22, 1.0], [28, 14, 24, .45], [118, 14, 22, .8], [200, 14, 24, .2]], key: .85, amb: .5, sig: .075, sun: 0, dim: 1 },
  { l: [[-70, 24, 5, 1.0], [-110, 14, -6, .8], [160, 16, 5, .7], [20, 16, -5, .7]], key: .9, amb: .7, sig: .07, sun: 0, dim: 1 },
  { l: [[-96, 20, 15, 1.0], [-60, 12, 12, .4], [-140, 12, 12, .45], [90, 14, 16, .3]], key: .7, amb: .75, sig: .075, sun: 0, dim: .8 },
  { l: [[-96, 20, -15, 1.0], [-30, 12, -12, .8], [-160, 12, -12, .7], [70, 14, -16, .8]], key: 1.3, amb: 1.2, sig: .12, sun: 0, dim: 1 }];
const OUT = (u, a = 0, b = .3) => 1 - smooth(span(u, a, b)), IN = (u, a = .7, b = 1) => smooth(span(u, a, b));

/* ---------- 첫 장: 첫 줄이 타오른다. 줄이 떨어진다. 첫 줄이 식고 둘째 줄에 불이 붙는다 ---------- */
const INTRO = 7.4, HIT = 5.95, COOL = .54, HOT = 1.12;
const BEND = s => 1.2 * Math.sin(s * .115 + .6) + .4 * Math.sin(s * .23 + 2), BEND1 = s => 1.2 * .115 * Math.cos(s * .115 + .6) + .4 * .23 * Math.cos(s * .23 + 2); // 골짜기의 굽이와 그 기울기(gold.js 와 같은 식)
const SPEED = t => { // 달린 거리(홈 간격)
  const a = 1.05; if (t < a) return 0; const q = t - a; return 46 * (q - .38 * (1 - Math.exp(-q / .38)));
};
function opening(S, cam, st) {
  const t = S.t, c1 = CAM[1], pf = camPose(c1), phiF = Math.atan2(pf.z, pf.x);
  const tr = SPEED(Math.min(t, 6)), up = smoother(span(t, 2.75, 5.3)), rise = easeInOut(span(t, 2.7, 5.6), 2.2);
  // 앞으로 달린 각도: 솟구치는 동안 원반을 크게 돈다
  const phi = phiF - 1.25 * (1 - smoother(span(t, 2.6, 5.6))) - (SPEED(6) - tr) * PITCH / R0;
  const s0 = phi * R0 / PITCH; w.u.uS0.value = s0;
  const yN = -.50, ex = 7.2, k = (Math.exp(ex * rise) - 1) / (Math.exp(ex) - 1);
  const drop = smoother(span(t, .80, 1.35));
  // 지역 자리(홈 간격): 바늘을 보는 자리 → 골 속
  const wob = Math.sin(t * 2.1) * .05 + Math.sin(t * 5.3) * .012;
  const dD = smoother(span(t, .80, 1.18)), dY = smoother(span(t, .98, 1.42)); let dg = mix(-2.5, wob, dD), y = mix(1.5, yN, dY) + Math.sin(t * 3.3) * .03, back = mix(-6.4, 0, drop);
  const bn = smooth(span(t, .85, 1.8)) * (1 - smooth(span(t, 2.35, 3.0))), sc = s0 + back; w.u.uBend.value = bn; w.u.uFold.value = smooth(span(t, 1.2, 1.7)) * (1 - smooth(span(t, 2.25, 2.8))); w.u.uCalm.value = smooth(span(t, .85, 1.4)) * (1 - smooth(span(t, 3.55, 4.2))); dg += bn * BEND(sc);
  const r = R0 + dg * PITCH + (Math.hypot(pf.x, pf.z) - R0) * k, alt = y * PITCH + (pf.y - y * PITCH) * k, ph = phi + back * PITCH / R0;
  const pos = V3(r * Math.cos(ph), alt, r * Math.sin(ph));
  const tan = V3(-Math.sin(ph), 0, Math.cos(ph)), rad = V3(Math.cos(ph), 0, Math.sin(ph));
  // 시선
  const touch = V3(R0 * Math.cos(phi), .30 * PITCH, R0 * Math.sin(phi));
  const qa = qLook(pos, touch, V3(0, 1, 0));
  const fwd = tan.clone().addScaledVector(V3(0, 1, 0), mix(.02, -.20, smooth(span(t, 2.7, 3.7)))).addScaledVector(rad, -.10 * smooth(span(t, 2.4, 3.4)) + .75 * bn * BEND1(sc + 2.5));
  const bank = Math.sin(t * 2.1 + .8) * .10 + .42 * smooth(span(t, 2.6, 3.5));
  const qb = qLook(pos, pos.clone().add(fwd), V3(0, 1, 0).addScaledVector(rad, -bank));
  const qc = qLook(pos, V3(c1.tx, c1.ty, c1.tz), V3(0, 1, 0)); qc.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), c1.roll * D));
  const q = qa.clone().slerp(qb, smoother(span(t, .85, 1.35))).slerp(qc, smoother(span(t, 3.15, 5.3)));
  cam.position.copy(pos); cam.quaternion.copy(q);
  cam.fov = mix(mix(30, 70, smoother(span(t, .85, 1.5))), c1.fov, smoother(span(t, 2.9, 5.2)));
  cam.near = clamp(Math.abs(alt) * .06, 3e-4, .5); cam.far = 80; cam.updateProjectionMatrix();
  // 협곡
  const fine = alt < 1.6; w.fine.visible = fine; w.disc.visible = !fine || alt > .02; w.disc.position.y = fine ? -.0185 : 0; w.frame(phi, w.fine.matrix); w.fine.matrixWorldNeedsUpdate = true;
  // 빛
  const lit = span(t, .72, .78); w.u.uPulse.value = s0 + (t < .72 ? -9 : -2 + 900 * Math.pow(Math.max(0, t - .72), 2.1)); w.u.uTrain.value = s0 + (t - .72) * 62; w.u.uHead.value = mix(.42, 1.15, smooth(span(t, .85, 1.3))); w.u.uPulseK.value = lit * (1 - smooth(span(t, 3.1, 4.1)));
  st.wave = [mix(8.3, .5, easeInOut(span(t, 3.75, 4.85), 1.7)), 1.5 * smooth(span(t, 3.92, 4.22)) * (1 - smooth(span(t, 4.5, 4.9))), .55];
  st.near = mix(.012, .75, lit);
  st.key = smooth(span(t, 2.7, 4.3)) * (1 + 1.2 * Math.exp(-Math.pow((t - 4.3) / .5, 2))) * (1 - .55 * smooth(span(t, 5.15, 5.85)) * (1 - smooth(span(t, HIT, 7.1)))); st.amb = mix(.02, 1, smooth(span(t, .75, 2.4)));
  st.e = t < 4.4 ? 0 : 1; st.ex = t < 4.4 ? -.1 : mix(-.02, 1.2, easeInOut(span(t, 4.4, 5.38), 1.5));
  st.ex2 = t < HIT ? -.1 : mix(-.02, 1.2, easeOut(span(t, HIT, HIT + .40), 1.6)); const aft = t - HIT, end = 1 - smooth(span(t, 6.7, INTRO));
  st.l1 = aft < 0 ? 1.75 : mix(COOL, 1.75, Math.exp(-aft * 6) * end); st.l2 = HOT + (aft > 0 ? 1.7 * Math.exp(-aft * 3.2) * end : 0);
  st.blur = .022 * smooth(span(t, 1.15, 1.6)) * (1 - smooth(span(t, 3., 3.9))); st.glow = .022 + .25 * Math.exp(-Math.pow((t - .78) / .16, 2)) * step(t, .6) + (t > HIT ? .05 * Math.exp(-(t - HIT) * 5) * end : 0);
  // 바늘
  const nd = w.nd; nd.visible = t < 1.5; w.spark.visible = t > .7 && t < 2;
  if (nd.visible) { const f = w.frame(phi), dn = 1 - easeInOut(span(t, -.95, .72), 2.1); const lift = smooth(span(t, .95, 1.4)) * 9; f.multiply(new THREE.Matrix4().makeTranslation(0, -.86 + dn * 5.2 + lift, 0)).multiply(new THREE.Matrix4().makeRotationX(-.12)).multiply(new THREE.Matrix4().makeRotationY(t * .35 + .3)); nd.matrix.copy(f); nd.matrixWorldNeedsUpdate = true; w.nu.uK.value = mix(.55, 1.2, span(t, 0, .3)); w.nu.uHot.value = lit * Math.exp(-(t - .72) * 3); }
  if (w.spark.visible) { w.spark.matrix.copy(w.frame(phi)); w.spark.matrixWorldNeedsUpdate = true; w.pu.uAge.value = t - .72; }
  st.sun = smooth(span(t, 3.9, 5.2));
  const ah = smooth(span(t, .95, 1.5)) * (1 - smooth(span(t, 3., 3.9))); st.ahead = ah; if (t < 3.9) { st.sunPos = pos.clone().addScaledVector(tan, 6).addScaledVector(rad, -1.0).add(V3(0, .62 + alt * .2, 0)); st.sunK = ah * 1.1; } st.ropeT = t - HIT;
}

/* ---------- 나머지: 앞 장 k 와 진행 u(0..1) 만으로 정해진다. 거꾸로 넘기면 같은 길을 되돌아온다 ---------- */
function world(S) {
  if (!S.from || S.settled || S.from === S.scene) return { k: S.scene, u: 0 };
  if (Math.abs(S.from - S.scene) !== 1) return S.p < .5 ? { k: S.from, u: 0, hop: S.p * 2 } : { k: S.scene, u: 0, hop: 2 - S.p * 2 };
  return S.scene > S.from ? { k: S.from, u: S.p } : { k: S.scene, u: 1 - S.p };
}
const EASE = [null, u => easeInOut(u, 2.3), u => easeInOut(u, 2.0), u => smoother(u), u => smoother(u), u => smoother(u), u => smoother(u), u => easeInOut(u, 2.4), u => u];

function camera(S, k, u, cam) {
  const a = CAM[k], b = CAM[Math.min(9, k + 1)], e = EASE[Math.min(k, 8)](u), m = f => mix(a[f], b[f], e);
  let o = { az: m('az'), el: m('el'), d: Math.exp(mix(Math.log(a.d), Math.log(b.d), e)), tx: m('tx'), ty: m('ty'), tz: m('tz'), roll: m('roll'), fov: m('fov'), sx: m('sx'), sy: m('sy') };
  const h = Math.sin(Math.PI * u), h2 = h * h;
  if (u > 0 && u < 1) {
    if (k === 1) { o.az += 0; o.roll += 10 * h2; }
    if (k === 2) { o.az += (1 - e) * -140 * smooth(u * 4) * 0 + 160 * h2 * .5; o.el += 22 * h2; }
    if (k === 3) { o.d *= 1 - .52 * h2; o.el -= 5 * h2; o.az += 40 * h2; o.fov += 16 * h2; o.roll -= 14 * h2; }
    if (k === 4) { o.az -= 30 * h2; o.roll -= 10 * h2; o.sy += 40 * h2; }
    if (k === 5) { o.roll += 24 * h2; o.d *= 1 + .35 * h2; }
    if (k === 6) { o.d *= 1 + .10 * h2; o.az += 26 * h2; }
    if (k === 7) { const f = smoother(span(u, 0, .52)), g = smoother(span(u, .36, 1)); o.roll = mix(a.roll, b.roll, f); o.el = mix(a.el, b.el, g) + 3.5 * h2 * (1 - g); o.d = mix(a.d, b.d, g) * (1 - .46 * h2 * (1 - g * .6)); o.tz = mix(a.tz, b.tz, g); o.sy = mix(a.sy, b.sy, g); }
  }
  if (k === 7 && u === 0 || k === 7) { const f = 1 - smooth(span(u, 0, .5)); o.el += f * flipOf(S) * 31; }
  if (k === 6) o.el += smooth(span(u, .55, 1)) * flipOf(S) * 31;
  // 손을 따라 아주 조금 기운다
  if (k !== 7) { o.az += S.px * 1.6; o.el += -S.py * 1.0; if (k === 6 || (k === 5 && u > .5)) o.el = Math.min(o.el, 89.6); }
  let pos, q;
  if (k === 8 && u > 0) { // 빈 창을 지나 원반의 반대편으로
    const A = camPose(CAM[8]), W0 = V3(0, 0, 6.35), Bp = camPose(CAM[9]);
    const c1 = V3(0, 3.2, 6.7), e1 = easeIn(span(u, 0, .36), 1.55), e2 = smooth(span(u, .32, 1));
    const under = V3(0, -3.4, 6.1);
    if (u < .36) { const p1 = A.clone().lerp(c1, e1), p2 = c1.clone().lerp(under, e1); pos = p1.lerp(p2, e1); } else { const lg = Math.exp(mix(Math.log(.0010), 0, e2)) - .0010 * (1 - e2); const base = under.clone(); base.y -= 7 * (u - .36); pos = base.lerp(Bp, lg); }
    const qA = qLook(A, V3(CAM[8].tx, CAM[8].ty, CAM[8].tz), V3(0, 1, 0)).multiply(qRoll(CAM[8].roll)), qD = qLook(V3(0, 3, 6.45), V3(0, 0, 6.35), V3(0, 0, -1));
    const qB = qLook(Bp, V3(0, 0, 0), V3(0, 1, 0)).multiply(qRoll(CAM[9].roll));
    const qU = qLook(pos, V3(0, 0, 0), V3(0, 1, 0)).multiply(qRoll(CAM[9].roll));
    q = qA.slerp(qD, smooth(span(u, 0, .30))); q.slerp(qU.slerp(qB, smoother(span(u, .5, .9))), smoother(span(u, .325, .45)));
    o.sx = mix(CAM[8].sx, CAM[9].sx, smoother(span(u, .45, .95))); o.sy = mix(CAM[8].sy, CAM[9].sy, smoother(span(u, .5, .95))); o.fov = 40 + 22 * bell(u, .33, .14); o.d = pos.length(); W0.x = 0;
  } else { pos = camPose(o); q = qLook(pos, V3(o.tx, o.ty, o.tz), V3(0, 1, 0)).multiply(qRoll(o.roll)); }
  cam.position.copy(pos); cam.quaternion.copy(q); cam.fov = o.fov; const near = clamp(o.d * .02, .05, 40); cam.near = k === 8 && u > .15 && u < .6 ? .05 : near; cam.far = Math.max(120, o.d * 4);
  cam.setViewOffset(1280, 720, o.sx, o.sy, 1280, 720); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return o;
}
const TH4 = Math.tanh(4), flipOf = S => S.user.flip ?? .96 * Math.tanh(4 * Math.sin(S.time * .55)) / TH4;     // 한 면에서 머물다가 옆면을 빠르게 지난다

function lights(S, k, u, st) {
  const U = w.u, a = LIT[k], b = LIT[Math.min(9, k + 1)], e = smoother(u), t = S.time, sw = Math.sin(t * .21) * 9 + S.px * 34;
  const cs = [[1, .93, .80], [1, .80, .52], [1, .62, .32], [1, .88, .7]], m = f => mix(a[f], b[f], e);
  const key = (st.key ?? 1) * m('key'), spinK = k === 5 || k === 6 ? 60 * Math.sin(Math.PI * u) : 0;
  for (let i = 0; i < 4; i++) { const p = a.l[i], q = b.l[i]; const az = (mix(p[0], q[0], e) + sw * (1 + i * .22) + spinK) * D, r = mix(p[1], q[1], e), y = mix(p[2], q[2], e) - S.py * 3; U.uL.value[i].set(r * Math.cos(az), y, r * Math.sin(az)); U.uLc.value[i].set(...cs[i]).multiplyScalar(mix(p[3], q[3], e) * key); }
  U.uAmb.value = m('amb') * (st.amb ?? 1); U.uSig.value = m('sig'); U.uDim.value = m('dim');
  const sun = m('sun') * (st.sun ?? 1); { const L = U.uL.value[0], az = Math.atan2(L.z, L.x); w.sunM.position.set(10.25 * Math.cos(az), .1 - S.py * .1, 10.25 * Math.sin(az)); w.sunU.uK.value = sun; U.uSunK.value = sun; U.uAhead.value = st.ahead || 0; if (st.sunPos) { w.sunM.position.copy(st.sunPos); w.sunU.uK.value = st.sunK; } w.sunM.visible = w.sunU.uK.value > .001; }
}

/* ---------- 줄 ---------- */
const pluck = { y: 0, v: 0, x: .5 };                       // 손으로 민 줄의 출렁임(만질 때만)
function rope(S, k, u, st) {
  const R = w.ru, t = S.time, idle = Math.sin(t * .8) * .012; let on = 0;
  if (k === 1) {
    const rt = st.ropeT ?? 9, fq = span(rt, -.52, 0), fall = 1 - fq * fq, bn = rt <= 0 || rt > INTRO - HIT ? 0 : Math.exp(-rt * 2.7) * Math.sin(rt * 12.5) * (1 - smooth(span(rt, .7, INTRO - HIT))), off = easeIn(span(u, 0, .42), 2.2) * 5;
    on = rt > -.52 && off < 4.99 ? 1 : 0;
    R.uA.value.set(-4.7, -.62 + fall * 3.6 - off * .55, -5.8); R.uB.value.set(3.6, .12 + fall * 4.6 - off, -4.1); R.uSag.value = 1.32 - fall * .7 + bn * .62 + off * .25; R.uRad.value = .155; R.uW1.value = idle; R.uW2.value = Math.sin(t * 1.13) * .010 + bn * .07; R.uRk.value = 1; R.uRl.value.set(0, 1, -.6);
  }
  if (k === 9 || (k === 8 && u > .5)) {
    const q = k === 9 ? 1 : easeOut(span(u, .56, 1), 2.6), sw = k === 9 ? 0 : (1 - q) * Math.sin(u * 26); on = q > .001;
    R.uA.value.set(-5.2, .72 + (1 - q) * 5, -4.6); R.uB.value.set(5.0, 1.10 + (1 - q) * 6.4, -5.4); R.uSag.value = 1.62 + sw * .6; R.uRad.value = .30; R.uW1.value = idle * 2; R.uW2.value = Math.sin(t * .9) * .02 + sw * .12; R.uRk.value = 1.15; R.uRl.value.set(.5, .8, -.7);
  }
  R.uSway.value.set(Math.sin(t * .55) * .02, 0); R.uPl.value = pluck.y; R.uPx.value = pluck.x; w.ropeM.visible = !!on;
}

/* ---------- 장면마다 원반 위에 나타나는 것 ---------- */
const NOTE = TAU / 59, NW = .42;                            // 바늘이 도는 빠르기
function things(S, k, u, st) {
  const U = w.u, t = S.time, usr = S.user, near = n => (k === n ? 1 - u : k === n - 1 ? u : 0);
  // 새김
  const eng = { 1: ['title', 0, 1.06, .93, [0, 0, 9, 4.5]], 6: ['again', 0, .92, .7, [0, .15, 4.9, 4.9]], 7: ['front', -1, 1, .75, [0, 0, 8.2, 8.2]], 5: ['ada', 0, 1, .7, [0, 0, 9, 9]], 8: ['cells', 0, 1, .6, [0, 5.0, 8, 5]] };
  const use = (n, e) => { const q = eng[n]; U.tE.value = tex[q[0]]; U.uERot.value = q[1]; U.uEglow.value = q[2]; U.uEdark.value = q[3]; U.uERect.value.set(...q[4]); U.uE.value = e; };
  U.uE.value = 0; U.uEx.value = 1.2; U.uEx2.value = 1.2; U.uLn.value.set(1, 1); U.uQt.value = 0; U.uPol.value.set(0, 0, 0, 0); U.uScr.value = 0;
  if (k === 1) { use(1, OUT(u, .02, .38)); U.uLn.value.set(COOL, HOT); U.uQt.value = OUT(u, 0, .3); } if (k === 3 && u > .7 || k === 4 || (k === 5 && u < .5)) { use(5, k === 4 ? IN(u, .45, .8) : k === 5 ? OUT(u, .05, .4) : 0); U.uPol.value.set(8, 8.3, .80, -1); } if (k === 5 && u >= .5) use(6, IN(u, .5, .8)); if (k === 6) { if (u < .52) use(6, OUT(u, .25, .5)); else use(7, IN(u, .55, .9)); } if (k === 7) { if (u < .4) use(7, OUT(u, .05, .38)); else use(8, IN(u, .6, .95)); } if (k === 8) use(8, OUT(u, .3, .42));
  if (k === 9) U.uE.value = 0; if (st.e !== undefined) { use(1, st.e); U.uEx.value = st.ex; U.uEx2.value = st.ex2; U.uLn.value.set(st.l1, st.l2); U.uQt.value = smooth(span(S.t, 4.6, 5.4)); }
  if (k === 6 || k === 5) U.uScr.value = k === 6 ? (.0002 + (usr.mis || 0) * .5 + smooth(span(u, 0, .4)) * .55) * (1 - IN(u, .5, .85)) : (1 - easeOut(span(u, .45, 1), 2.6)) * 1.0 + .0002 + (usr.mis || 0) * .5 * IN(u, .8, 1);
  { const b = w.ub, e = k === 7 ? OUT(u, .05, .38) : k === 6 ? IN(u, .55, .9) : 0; b.tE.value = e > 0 ? tex.back : tex.empty; b.uE.value = e; b.uERot.value = -1; b.uERect.value.set(0, 0, 8.2, 8.2); b.uEglow.value = 1; b.uEdark.value = .75; b.uWin.value = U.uWin.value; }
  { const A = { 3: [-1.6, 6.9, 5.4, .95], 5: [CT.x * .97 - .4, CT.z * .97, 5.6, .9], 6: [1.0, .3, 5.4, .92], 8: [0, 6.6, 5.0, .88] }, t0 = A[k], t1 = A[k + 1], q0 = t0 ? OUT(u, 0, .42) : 0, q1 = t1 ? IN(u, .56, 1) : 0, q = u < .5 ? t0 : t1, v = u < .5 ? q0 : q1; if (q) U.uSpot.value.set(q[0], q[1], q[2], q[3] * v); else U.uSpot.value.w = 0; }
  // 네모난 칩
  U.uSq.value = k === 2 ? smoother(span(u, .34, .72)) : k === 3 ? 1 - smoother(span(u, .18, .6)) : 0; U.uBlk.value = k === 2 ? IN(u, .68, .95) : k === 3 ? OUT(u, .02, .42) : 0; U.uCh.value = k === 2 ? IN(u, .72, .98) : k === 3 ? OUT(u, .1, .55) : 0; U.uN.value = usr.n ?? 10;
  // 음표
  const fin = k === 3 ? easeOut(span(u, .45, 1), 3) : k === 4 ? OUT(u, .08, .5) : 0; U.uFin.value = fin; w.finM.visible = w.finR.visible = fin > .001;
  const an = (t * NW) % TAU, prac = usr.prac || 0;
  if (fin > .001) {
    const qa = w.qa.array, qb = w.qb.array;
    w.notes.forEach((n, i) => { const p = n.bad ? smoother(span(prac, n.d * .55, n.d * .55 + .45)) : 1, f = 1 - p, since = ((an - n.a) % TAU + TAU) % TAU / NW, gl = Math.exp(-since * 2.3) * (since < 4 ? 1 : 0); const j = i * 4, h = k === 3 ? backish(span(u, .42 + .4 * i / 59, .62 + .38 * i / 59)) : 1;
      qa[j] = n.a; qa[j + 2] = f; qa[j + 3] = gl; qa[j + 1] = Math.max(.62, n.h + n.dh * f * (n.bad ? 1 : 0)) * h; qb[i * 3] = n.t * f; qb[i * 3 + 1] = n.o * f; qb[i * 3 + 2] = 0; U.uFinA.value[i].set(f, n.o * f, gl, 0); });
    w.qa.needsUpdate = w.qb.needsUpdate = true;
  }
  // 바늘
  const nk = k === 3 ? IN(u, .6, 1) : k === 4 ? OUT(u, 0, .4) : 0; w.nd.visible = nk > .001; w.nu.uTb.value = 99; w.spark.visible = false;
  if (nk > .001) {
    let hop = 0, age = 9, ba = 0; w.notes.forEach((n, i) => { if (!n.bad) return; const p = 1 - smoother(span(prac, n.d * .55, n.d * .55 + .45)); let d = ((an - n.a + Math.PI) % TAU + TAU) % TAU - Math.PI; const q = d / NW; if (q > -.15 && q < 1.2) hop = Math.max(hop, p * (q < 0 ? smooth((q + .15) / .15) : Math.exp(-q * 3.2) * Math.abs(Math.cos(q * 7)))); if (q > 0 && q < 1.4 && p > .3) { age = q; ba = n.a; } });
    const r = 8.45, sc = .30, m = new THREE.Matrix4().makeTranslation(r * Math.cos(an), hop * 1.1 + (1 - nk) * 1.6, r * Math.sin(an)).multiply(new THREE.Matrix4().makeRotationY(-an)).multiply(new THREE.Matrix4().makeRotationZ(-.22)).multiply(new THREE.Matrix4().makeScale(sc, sc, sc));
    w.nd.matrix.copy(m); w.nd.matrixWorldNeedsUpdate = true; w.nu.uK.value = .9 * nk * nk; w.nu.uHot.value = .22 + hop * .5; w.nu.uTb.value = 6.2;
    if (age < 1.4 && nk > .9) { w.spark.visible = true; w.spark.matrix.makeTranslation(r * Math.cos(ba), .05, r * Math.sin(ba)).multiply(new THREE.Matrix4().makeScale(.34, .34, .34)); w.spark.matrixWorldNeedsUpdate = true; w.pu.uAge.value = age; }
  }
  // 형제: 맞물려 도는 작은 원반
  const sd = k === 4 ? u : k === 5 ? 1 - u : 0; w.small.visible = sd > .001;
  const gk = k === 4 ? smooth(span(u, .34, .70)) : k === 5 ? OUT(u, .12, .5) : 0; U.uGear.value.set(70, gk, .6); w.ub.uGear.value.set(70, gk, .6);
  const run = runOf(S), spin = t * .11 + (usr.run || 0) * 1.1; { const q = Math.atan2(Math.sin(spin), Math.cos(spin)), wt = k === 3 ? IN(u, .5, 1) : k === 4 ? 1 : k === 5 ? OUT(u, .6, 1) : 0; U.uSpin.value = q * wt; }
  if (sd > .001) {
    const come = k === 4 ? 1 - easeOut(span(u, .26, .80), 2.0) : easeIn(span(u, .05, .55), 2.0), c = smallAt(come), us = w.us; us.tE.value = tex.astra; w.small.position.copy(c); w.small.scale.set(SC, 1, SC);
    for (let i = 0; i < 4; i++) { us.uL.value[i].copy(U.uL.value[i]).sub(c); us.uL.value[i].x /= SC; us.uL.value[i].z /= SC; }
    us.uSpin.value = -((spin / SC) % (TAU * 60)) + PHI; us.uGear.value.set(42, 1, 1); us.uGlit.value = 0; us.uTouch.value.y = 0; us.uQt.value = 0;
    us.uE.value = 1; us.uPol.value.set(4, 6.25, 1.12, 1); us.uSpot.value.set(-CT.x * .85, -CT.z * .85, 9.5, .85);
    const g = k === 4 ? IN(u, .7, .95) : OUT(u, 0, .3); us.uCell.value = CELL; us.uArcA.value.set(8.40, CA0, run * 10 * CELL, g); us.uArcB.value.set(7.52, CA0, run * 13 * CELL, g);
    const age = k === 4 ? (u - .74) / .26 * 1.3 : 9; if (k === 4 && age > 0 && age < 1.2) { w.spark.visible = true; w.spark.matrix.makeTranslation(CT.x * 9.8, 0, CT.z * 9.8).multiply(new THREE.Matrix4().makeScale(.4, .4, .4)); w.spark.matrixWorldNeedsUpdate = true; w.pu.uAge.value = age; }
  }
  // 빈 창
  U.uWin.value = k === 7 ? smoother(span(u, .55, .92)) : k === 8 ? 1 : 0; w.ub.uWin.value = U.uWin.value; U.tW.value = tex.foil; w.ub.tW.value = tex.empty; U.uWinHot.value = k === 8 ? smooth(span(u, .06, .30)) : 0;
  // 시간 고리
  { const g = w.gu; g.uK.value = k === 1 ? IN(u, .10, .42) : k === 2 ? OUT(u, .60, .84) : 0; g.uAll.value = 1 + 5 * (k === 1 ? OUT(u, .3, .95) : k === 2 ? IN(u, .05, .5) : 0); w.ringM.visible = g.uK.value > .001; g.uH.value = k === 1 || k === 2 ? 60 * Math.min(1, st.dist / 2700) * mix(1, k === 1 ? 1.35 : 1.15, k === 1 ? 1 - u : u) : 60; if (u === 0 || (k === 2 && u === 0)) g.uH.value = 60; const sg = sigOf(S); g.uSig.value = sg; const a = EARTH; g.uDir.value.set(Math.cos(a), Math.sin(a)); }
  w.rimU.uEd.value = k === 6 ? IN(u, .4, 1) : k === 7 ? OUT(u, .3, .75) : 0; w.back.visible = w.cam.position.y < .5; w.rim.visible = true; { const g = k === 1 ? IN(u, .45, .85) : k === 2 ? OUT(u, .15, .5) : k === 8 ? IN(u, .7, 1) : k === 9 ? 1 : 0; if (g > 0) { w.sunM.position.set(0, 0, 0); w.sunU.uSz.value = .26; w.sunU.uK.value = g * (k === 9 || k === 8 ? .55 : .5) * (.9 + .1 * Math.sin(t * 1.7)); w.sunM.visible = true; } else w.sunU.uSz.value = 1; } if (k === 1 && u === 0) w.back.visible = false;
}
/* 두 원반: 큰 원반의 톱니 70개, 작은 원반의 톱니 42개. 맞닿는 자리의 각은 CTA */
const SC = .6, CTA = 50 * D, CT = V3(Math.cos(CTA), 0, Math.sin(CTA)), PHI = (() => { const v = (CTA * 70 + (CTA + Math.PI) * 42) / TAU, f = .5 - v; return (f - Math.floor(f)) * TAU / 42; })();
const smallAt = come => { const rr = 15.43 + come * 26; return V3(rr * CT.x, come * 5, rr * CT.z); };
const CELL = 6.2 * D, CA0 = CTA + Math.PI - 62 * D;            // 칸 하나의 각, 첫 칸의 자리
const runOf = S => S.user.run ?? (c => easeInOut(span(c, 0, .36), 1.3) * (1 - smooth(span(c, .95, 1))))(((S.time + 6) % 12) / 12);
const backish = u => { u = clamp(u); return u >= 1 ? 1 : 1 + 1.9 * Math.pow(u - 1, 3) + .9 * Math.pow(u - 1, 2); };
const EARTH = 141 * D, sigOf = S => (S.user.sig ?? (S.time % 28) / 24 > 1 ? S.user.sig ?? 1 : S.user.sig ?? (S.time % 28) / 24);

/* ---------- 글 ---------- */
function text(S, k, u) {
  for (const n in txt) { const sc = +n; let q = 0, dir = 1; if (S.intro && sc === 1) { q = -1; } else if (sc === k) { q = u > 0 ? -2 : 1; } else if (sc === k + 1 && (u > 0 || (S.from && !S.settled))) q = 2; else continue;
    for (const g of txt[n]) g.parts.forEach((c, j) => {
      const f = g.parts.length > 1 ? j / (g.parts.length - 1) : 0; let p, a;
      if (q === 1) { p = 1; a = 0; } else if (q === 2) { const s = g.at + f * g.sp, e = expoOut(span(u, s, Math.min(1, s + g.len))); p = smooth(span(u, s, s + .10)); a = (1 - e) * g.arc; if (u >= 1) { p = 1; a = 0; } } else if (q === -2) { const s = f * .10, e = easeIn(span(u, s, s + .24), 2.2); p = 1 - smooth(span(u, s + .08, s + .24)); a = -e * g.arc; } else { const s = 6.15 + g.at * .5 + f * .4, e = expoOut(span(S.t, s, s + .9)); p = smooth(span(S.t, s, s + .3)); a = (1 - e) * g.arc; if (S.t >= S.dur) { p = 1; a = 0; } }
      void dir; if (c.__p !== p) { c.__p = p; c.style.opacity = p; } const tr = a ? `rotate(${a.toFixed(3)}deg)` : 'none'; if (c.__a !== tr) { c.__a = tr; c.style.transform = tr; }
    }); }
}
const pj = V3(); function place(el, x, y, z, dx = 0, dy = 0, lie = 0) { pj.set(x, y, z).project(w.cam); const X = (pj.x * .5 + .5) * 1280 + dx, Y = (.5 - pj.y * .5) * 720 + dy; let r = ''; if (lie) { pj.set(x + lie, y, z).project(w.cam); r = ` rotate(${(Math.atan2((.5 - pj.y * .5) * 720 - Y, (pj.x * .5 + .5) * 1280 - X) / D).toFixed(2)}deg)`; } el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)${r}`; return [X, Y]; }
const set = (el, s) => { if (el.__t !== s) { el.__t = s; el.textContent = s; } };
function readouts(S, k, u) {
  if (k === 2 || (k === 1 && u > .3)) { const q = sigOf(S), a = EARTH, H = w.gu.uH.value * 24, h = Math.floor(q * 24 + 1e-6); set(els.sigH, q >= 1 ? '하루 만에 도착' : `떠난 지 ${h}시간`); set(els.sigD, `${Math.round(259 * q)}억 km`);
    place(els.sig, H * q * Math.cos(a), 0, H * q * Math.sin(a), 0, 0); place(els.earth, H * Math.cos(a), 0, H * Math.sin(a)); place(els.probe, 0, 0, 0); }
  if (k === 3 || (k === 2 && u > .5)) { const n = S.user.n ?? 10; set(els.n, String(n * 10)); [16, 21, 50].forEach((m, i) => set(els.q[i], String(n * m))); if (els.hand.__n !== n) { els.hand.__n = n; els.hand.firstElementChild.style.left = `${Math.round(mix(-10, -262, n / 14))}px`; els.hand.lastElementChild.style.opacity = 1; } place(els.hand, -5.2 + n * .44, 0, 10.2, 0, 0, 1); const zs = [4.286, 5.49, 7.5]; zs.forEach((z, i) => place(els.lab[i], Math.max([-.1, .2, .5][i], -5.2 + n * .44 + .3), 0, z, 0, 0, 1)); }
  if (k === 4 || (k === 3 && u > .5)) { const p = S.user.prac || 0; set(els.cnt, p >= .999 ? '59' : '47'); els.knob.style.transform = `translate(${(p * 300).toFixed(1)}px,${(-Math.sin(p * Math.PI) * 26).toFixed(1)}px)`; set(els.pst, p >= .999 ? '20분 안에 모두 맞음' : p > .01 ? '시뮬레이션 속 연습 중' : '처음 친 결과'); }
  if (k === 5 || (k === 4 && u > .5)) { const q = runOf(S), c = smallAt(0), at = (el, r, n) => { const a = CA0 + (n + .3) * CELL, b = a + .12, X = q => c.x + SC * r * Math.cos(q), Z = q => c.z + SC * r * Math.sin(q); pj.set(X(b), 0, Z(b)).project(w.cam); const bx = (pj.x * .5 + .5) * 1280, by = (.5 - pj.y * .5) * 720, [ax, ay] = place(el, X(a), 0, Z(a)); el.style.transform = `translate(${ax.toFixed(1)}px,${ay.toFixed(1)}px) rotate(${(Math.atan2(by - ay, bx - ax) / D).toFixed(2)}deg)`; }; const A = Math.floor(q * 10 + 1e-6), B = Math.floor(q * 13 + 1e-6); set(els.c10, `${A}칸`); set(els.c13, B >= 13 ? '13칸 이상' : `${B}칸`); at(els.r10, 8.36, Math.max(q * 10, .4)); at(els.r13, 7.48, Math.max(q * 13, .4)); }
  if (k === 7 || (k === 6 && u > .5)) { const f = flipOf(S) * (k === 7 ? 1 : IN(u, .7, 1)), g = (el, v) => { const o = mix(.74, 1, clamp(.5 + v * .6)).toFixed(3); if (el.__o !== o) { el.__o = o; el.style.opacity = o; } }; g(els.sideL, f); g(els.sideR, -f); }
}

/* 글이 놓인 자리에는 별을 두지 않는다 */
const clear = {};
function clearings() { const R = $('#stage').getBoundingClientRect(), k = 1280 / R.width; $$('[data-scene]').forEach(s => { clear[s.dataset.scene] = [...s.querySelectorAll('[data-t]')].filter(e => !e.closest('.pin')).slice(0, 12).map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), m = 9; return [((b.left - R.left) * k - m) / 640 - 1, 1 - ((b.bottom - R.top) * k + m) / 360, ((b.right - R.left) * k + m) / 640 - 1, 1 - ((b.top - R.top) * k - m) / 360]; }); }); clear[3].splice(11); clear[3].push([335 / 640 - 1, 1 - 735 / 360, 655 / 640 - 1, 1 - 572 / 360]); }
let clearNow = 0; function starsAway(S, k, u) { const n = u < .5 ? k : Math.min(9, k + 1), q = S.intro ? smooth(span(S.t, 5.8, 6.4)) : u < .5 ? OUT(u, .05, .3) : IN(u, .55, .75); w.su.uMk.value = q; if (n !== clearNow) { clearNow = n; const c = clear[n] || []; w.su.uRc.value.forEach((v, i) => c[i] ? v.set(...c[i]) : v.set(9, 9, 9, 9)); } }

/* ---------- 만지기 ---------- */
const drag = { on: false, x: 0, y: 0, v: null };
function interact(S) {
  const U = S.user, d = S.down, start = d && !drag.on, moved = drag.on && (S.x !== drag.lx || S.y !== drag.ly);
  if (start) { drag.x = S.x; drag.y = S.y; drag.run0 = runOf(S); drag.flip0 = flipOf(S); drag.v = { ...U }; } const n = S.scene; let ch = false;
  if (n === 1 || n === 9) { // 줄: 손이 닿으면 밀린다
    const R = w.ru, z = (R.uA.value.z + R.uB.value.z) / 2, f = 360 / Math.tan(w.cam.fov * D / 2), wx = (S.x - 640) / f * -z, sx = clamp((wx - R.uA.value.x) / (R.uB.value.x - R.uA.value.x), .06, .94), q = 4 * sx * (1 - sx), ry = mix(R.uA.value.y, R.uB.value.y, sx) - R.uSag.value * (q * .86 + .14 * q * q), wy = -(S.y - 360) / f * -z;
    const reach = R.uRad.value * 2.4, dy = wy - ry; let goal = 0; if (d && Math.abs(drag.gy ?? 9) < reach * 1.6) goal = clamp(wy - ry, -1.1, 1.3); else if (Math.abs(dy - pluck.y) < reach) goal = -Math.sign(dy - pluck.y || 1) * (reach - Math.abs(dy - pluck.y)) * .9 + pluck.y * .8;
    if (start) drag.gy = dy - pluck.y; if (!d) drag.gy = undefined; if (goal) pluck.x += (sx - pluck.x) * .25;
    const N = Math.max(1, Math.ceil(S.dt / .006)), h = S.dt / N; for (let i = 0; i < N; i++) { const acc = (goal ? (goal - pluck.y) * 420 : -pluck.y * 120) - pluck.v * (goal ? 30 : 1.5); pluck.v += acc * h; pluck.y = clamp(pluck.y + pluck.v * h, -1.4, 1.5); }
  } else { pluck.y *= .8; pluck.v = 0; }
  if (n === 2 && d) { const e = pj.set(1440 * Math.cos(EARTH), 0, 1440 * Math.sin(EARTH)).project(w.cam), ex = (e.x * .5 + .5) * 1280, ey = (.5 - e.y * .5) * 720, o = pj.set(0, 0, 0).project(w.cam), ox = (o.x * .5 + .5) * 1280, oy = (.5 - o.y * .5) * 720, vx = ex - ox, vy = ey - oy; const q = clamp(((S.x - ox) * vx + (S.y - oy) * vy) / (vx * vx + vy * vy)); if (U.sig !== q) { U.sig = q; ch = true; } }
  if (n === 3 && d) { const o = pj.set(-5.2, 0, 8.55).project(w.cam), ax = (o.x * .5 + .5) * 1280, ay = (.5 - o.y * .5) * 720, e = pj.set(.96, 0, 8.55).project(w.cam), vx = (e.x * .5 + .5) * 1280 - ax, vy = (.5 - e.y * .5) * 720 - ay; const q = Math.round(clamp(((S.x - ax) * vx + (S.y - ay) * vy) / (vx * vx + vy * vy)) * 14); const v = clamp(q, 1, 14); if (v !== U.n) { U.n = v; ch = true; } }
  if (n === 4 && d) { const v = clamp((start ? drag.v.prac || 0 : drag.v.prac || 0) + (S.x - drag.x) / 300); const vv = v > .985 ? 1 : v; if (vv !== U.prac) { U.prac = vv; ch = true; } }
  if (n === 5 && d) { const v = clamp((drag.v.run ?? drag.run0) + (S.x - drag.x) / 380); if (v !== U.run) { U.run = v; ch = true; } }
  if (n === 6 && d) { const v = clamp((drag.v.mis || 0) + (S.x - drag.x) / 700, -1, 1); if (v !== U.mis) { U.mis = v; ch = true; } } if (n === 6 && !d && U.mis) { U.mis = Math.abs(U.mis) < .002 ? 0 : U.mis * Math.exp(-S.dt * 2.2); ch = true; }
  if (n === 7) { if (d) { const v = clamp((drag.v.flip ?? drag.flip0) + (S.x - drag.x) / 190, -1, 1); if (v !== U.flip) { U.flip = v; ch = true; } } else if (U.flip !== undefined && Math.abs(U.flip) < .96) { const g = U.flip < 0 ? -.96 : .96; U.flip += (g - U.flip) * (1 - Math.exp(-S.dt * 5)); if (Math.abs(g - U.flip) < .004) U.flip = g; ch = true; } }
  if (n === 8 && d) { const h = hitDisc(S.x, S.y); if (h) { const uv = winUv(h); if (uv) { const l = drag.uv && Math.abs(drag.uv[0] - uv[0]) < .12 ? drag.uv : uv; scratch(l, uv); (U.scr = U.scr || []).push([+uv[0].toFixed(3), +uv[1].toFixed(3)]); if (U.scr.length > 500) U.scr.shift(); drag.uv = uv; ch = true; } else drag.uv = null; } } else drag.uv = null;
  drag.on = d; drag.lx = S.x; drag.ly = S.y; if (ch) S.touch();
}
function hitDisc(x, y) { const p = V3(x / 640 - 1, 1 - y / 360, .5).unproject(w.cam), d = p.sub(w.cam.position); if (d.y > -1e-4) return null; const t = -w.cam.position.y / d.y; return V3().copy(w.cam.position).addScaledVector(d, t); }
function winUv(h) { const r = Math.hypot(h.x, h.z), a0 = Math.atan2(h.z, h.x) - Math.PI / 2, st = .60, ci = clamp(Math.floor(a0 / st + .5), -1, 1), a = a0 - ci * st, qx = a * r, qy = r - 6.35, hx = 1.62 * r / 6.35 * .98, hy = 1.25; if (Math.abs(qx) > hx * 1.05 || Math.abs(qy) > hy * 1.08) return null; return [(ci + 1.5 + qx / hx * .5) / 3, qy / hy * .5 + .5]; }

/* ---------- 은박 ---------- */
const FW = 1152, FH = 296; let foil, fg, foilSeen = '';
function foilReset() { const g = fg, r = seeded(5); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, FW, FH);
  // 누군가 이미 긁어 본 자국: 짧게 오간 손
  [[.165, .50, .075, 1], [.505, .48, .085, -1], [.83, .52, .07, 1]].forEach(([cx, cy, hw, sg], n) => { let q = null; const N = 15; for (let i = 0; i < N; i++) { const f = i / (N - 1), side = i % 2 ? 1 : -1, len = hw * (.55 + .5 * r()) * (.7 + .5 * Math.sin(f * Math.PI)); const p = [cx + side * len + (f - .5) * .03 * sg, cy + (f - .5) * .62 + side * .09 * sg + (r() - .5) * .05]; if (q) { const mid = [(p[0] + q[0]) / 2 + (r() - .5) * .006, (p[1] + q[1]) / 2 + .02]; scratch(q, mid, 13 + 9 * r()); scratch(mid, p, 11 + 9 * r()); } q = p; } void n; }); }
function scratch(a, b, wd = 34) { const g = fg, x0 = a[0] * FW, y0 = a[1] * FH, x1 = b[0] * FW, y1 = b[1] * FH, L = Math.hypot(x1 - x0, y1 - y0), r = seeded(Math.floor(x0 * 13 + y1 * 7)); g.fillStyle = '#000'; const n = Math.max(1, Math.ceil(L / 3)); for (let i = 0; i <= n; i++) { const f = i / n; if (wd < 24 && r() < .10) continue; const x = mix(x0, x1, f), y = mix(y0, y1, f); g.beginPath(); g.arc(x, y, wd * (.36 + .1 * r()), 0, TAU); g.fill(); for (let q = 0; q < 3; q++) { const an = r() * TAU; g.beginPath(); g.arc(x + Math.cos(an) * wd * .46, y + Math.sin(an) * wd * .46, 1.5 + 4 * r(), 0, TAU); g.fill(); } } tex.foil.needsUpdate = true; }
function foilSync(S) { const s = S.user.scr ? S.user.scr.length + ':' + (S.user.scr[S.user.scr.length - 1] || '') : ''; if (s === foilSeen || drag.uv) { if (drag.uv) foilSeen = s; return; } foilSeen = s; foilReset(); const p = S.user.scr || []; p.forEach((q, i) => { const l = i && Math.abs(p[i - 1][0] - q[0]) < .08 && Math.abs(p[i - 1][1] - q[1]) < .4 ? p[i - 1] : q; scratch(l, q); }); }

/* ---------- 그리기 ---------- */
function draw(S) {
  if (!S.still && S.active && S.settled) interact(S); else { drag.on = S.down; if (S.still || !S.active) { pluck.y = 0; pluck.v = 0; } else if (!S.settled) pluck.y *= .85; }
  show(S); foilSync(S);
  const cam = w.cam, U = w.u; w.time.value = S.time % 3600; w.fine.visible = false; w.disc.visible = true; w.disc.position.y = 0; w.nd.visible = false; w.spark.visible = false; U.uPulseK.value = 0; U.uTouch.value.y = 0; U.uNear.value = 1; U.uGain.value = .62; w.star.rotation.y = -S.time * .006;
  const st = {}; let { k, u, hop } = world(S);
  if (S.intro) { cam.clearViewOffset(); opening(S, cam, st); cam.updateMatrixWorld(); k = 1; u = 0; U.uNear.value = st.near; if (st.wave) U.uTouch.value.set(...st.wave); }
  else st.dist = camera(S, k, u, cam).d / (1 + 0);
  lights(S, k, u, st);
  if (S.intro) { const v = [w.nd.visible, w.spark.visible]; things(S, 1, 0, st);[w.nd.visible, w.spark.visible] = v; } else things(S, k, u, st);
  rope(S, k, u, st); text(S, k, u); readouts(S, k, u); starsAway(S, k, u);
  U.uGlit.value = k === 2 || k === 9 ? 0 : 1; w.star.visible = true; w.su.uK.value = k === 1 ? mix(.85, .5, u) : .5;
  const glow = st.glow ?? mix(GLOW[k], GLOW[Math.min(9, k + 1)], u), h = Math.sin(Math.PI * u);
  w.render({ time: S.time, blur: st.blur ?? (k === 3 ? .10 : k === 1 || k === 2 ? .035 : k === 8 ? .12 * bell(u, .32, .10) / Math.max(h, .01) : .0) * h * h, glow, fade: hop === undefined ? 1 : 1 - .0 * hop, exp: 1 });
}
const GLOW = [0, .022, .03, .022, .024, .022, .02, .03, .02, .024];

function vert(g, s, x, y, px, gap = 1.06) { g.font = `400 ${px}px ${TITLE}`; const c = [...s]; c.forEach((ch, i) => { const yy = y + (i - (c.length - 1) / 2) * px * gap; if (ch !== ' ') { g.fillText(ch, x, yy); g.strokeText(ch, x, yy); } }); }
createStage({
  slug: '05-openai-voyager', total: 9, intro: INTRO, enter: { default: 2.2, '1>2': 2.8, '2>3': 2.8, '3>4': 2.4, '4>5': 2.4, '5>6': 2.4, '6>7': 2.0, '7>8': 2.2, '8>9': 2.8, '2>1': 2.6, '3>2': 2.6, '9>8': 2.6 }, user: {},
  init(S) {
    w = new World($('#gl')); show = sceneBlocks($('#stage'));
    // 새긴 글은 쓰일 때 만든다. pages: 그 글이 보이는 쪽(맥에서는 쪽마다 페이지가 따로다). 그 쪽의 것은 시작할 때, 아니면 처음 쓰일 때
    const need = [], engraved = (name, pages, make) => { let t = null; Object.defineProperty(tex, name, { get: () => t || (t = make()) }); if (!S.page || pages.includes(S.page)) need.push(name); };
    engraved('title', [1, 2], () => engraveTexture((g, W) => { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 7; const f = (s, px, y) => { g.font = `400 ${px}px ${TITLE}`; g.fillText(s, W / 2, y); g.strokeText(s, W / 2, y); }; f('가장 강한 모델이 나왔다.', 164, 460); f('당신은 쓸 수 없다.', 208, 752); }, 2048, 1024, 3, 34));
    engraved('again', [6, 7], () => engraveTexture((g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.font = `400 470px ${TITLE}`; g.fillText('다시', W / 2, H / 2 + 20); g.strokeText('다시', W / 2, H / 2 + 20); }, 1024, 1024, 3, 20));
    const ring = (s, W0) => { const t = engraveTexture((g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.font = `400 188px ${TITLE}`; g.fillText(s, W / 2, H / 2 + 8); g.strokeText(s, W / 2, H / 2 + 8); }, W0, 256, 3, 16); t.wrapS = THREE.RepeatWrapping; return t; }; engraved('ada', [4, 5, 6], () => ring('GPT-Ada', 1024)); engraved('astra', [5, 6], () => ring('GPT-6.3 Astra', 2048));
    const col = s => engraveTexture(g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; vert(g, s, 512, 520, s.length > 5 ? 172 : 210, .98); }, 1024, 1024, 3, 20);
    engraved('front', [7, 8], () => col('단계적 배포')); engraved('back', [7, 8], () => col('벨벳 로프'));
    engraved('cells', [8, 9], () => engraveTexture((g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; const s = W / 16, X = x => W / 2 + x * s, Y = z => (z - 5) / 5 * H / 2 + H / 2; ['날짜', '자격', '가격'].forEach((q, i) => { const a = Math.PI / 2 + (i - 1) * .60; [...q].forEach((c, j) => { const b = a - (j - .5) * .115, r = 8.55; g.save(); g.translate(X(r * Math.cos(b)), Y(r * Math.sin(b))); g.rotate(b - Math.PI / 2); g.font = `400 112px ${TITLE}`; g.fillText(c, 0, 0); g.strokeText(c, 0, 0); g.restore(); }); }); }, 2048, 1280, 3, 18));
    for (const n of need) tex[n]; engraveDone();
    foil = document.createElement('canvas'); foil.width = FW; foil.height = FH; fg = foil.getContext('2d'); tex.foil = new THREE.CanvasTexture(foil); tex.foil.flipY = false; tex.foil.generateMipmaps = false; tex.foil.minFilter = THREE.LinearFilter; foilReset();
    tex.empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); tex.empty.needsUpdate = true; w.u.tW.value = tex.foil;
    // 글: data-at 시작, data-sp 글자 사이 벌림, data-arc 도는 각
    $$('[data-scene]').forEach(s => { const n = s.dataset.scene; txt[n] = [...s.querySelectorAll('[data-t]')].map(e => { const big = e.dataset.t === 'k', parts = big ? split(e) : [e]; const R = big ? 1500 : 1900; parts.forEach(p => { p.style.transformOrigin = `50% ${e.dataset.up ? -R : R}px`; }); return { parts, at: +(e.dataset.at || (big ? .52 : .66)), sp: big ? .16 : 0, len: .34, arc: +(e.dataset.arc || (big ? 16 : 9)) }; }); });
    els = { sig: $('#sig'), sigH: $('#sigH'), sigD: $('#sigD'), earth: $('#earth'), probe: $('#probe'), n: $('#n'), q: $$('.qn'), lab: $$('.lab'), hand: $('#hand'), cnt: $('#cnt'), knob: $('#knob'), pst: $('#pst'), r10: $('#r10'), r13: $('#r13'), c10: $('#c10'), c13: $('#c13'), sideL: $('.side.l'), sideR: $('.side.r') }; clearings();
  },
  resize(S) { if (w) w.resize(S.res); }, draw
});
