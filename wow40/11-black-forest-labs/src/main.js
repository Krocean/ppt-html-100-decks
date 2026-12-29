import * as THREE from 'three';
import { createStage, sceneBlocks, split, mix, clamp, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, W, H } from './stage.js';
import { makePress, makeInk, U, V3 } from './gfx.js';
import { stipple, noiseTile, bark, boughs, firs } from './tex.js';
import { makeForest, forestUniforms, EYE, AIM } from './forest.js';
import { makeTree, TREE, BOX } from './tree.js';
import { makeNight, WIN } from './night.js';
import { makeHand } from './hand.js';
import { makeSnow, BASE, STEP } from './snow.js';
import { makeRiver, C0, C1, curve, euler } from './river.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let press, P, GU, gl, forest, tree, river, night, hand, snow, ink, inkScene, show, user, stage;
const eye = V3(), aim = V3(), q = V3();
const lerp3 = (o, a, b, u) => o.set(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u));
const lamp = (i, x, y, r, s) => P.uLamp.value[i].set(x, y, r, s);
const into = (rt, scene, cam, keep) => { if (!keep) press.begin(rt); else gl.setRenderTarget(rt); gl.render(scene, cam || press.cam2); };

/* ---------- words: every letter comes and goes on its own straight line ---------- */
const words = {};
function setupWords() { $$('section').forEach(s => { const n = +s.dataset.scene, it = []; s.querySelectorAll('.big').forEach(b => { const v = b.dataset.v ? b.dataset.v.split(',').map(Number) : [-160, 0]; split(b).forEach((e, i, a) => it.push({ e, d: i / Math.max(1, a.length - 1) * .55, v: [v[0] * (1 + (i * 7 % 5) * .22), v[1] * (1 + (i * 3 % 4) * .2)], o: -1 })); }); s.querySelectorAll('.ln').forEach((e, i) => { const v = e.dataset.v ? e.dataset.v.split(',').map(Number) : [-40, 0]; it.push({ e, d: .35 + i * .09, v, o: -1 }); }); words[n] = it; }); }
function say(n, k) { for (const w of words[n] || []) { const u = clamp(k * 1.95 - w.d), e = 1 - Math.pow(1 - u, 3.2); if (Math.abs(e - w.o) < 1e-4) continue; w.o = e; w.e.style.opacity = u >= 1 ? 1 : clamp(u * 1.8).toFixed(3); w.e.style.transform = e > .9999 ? 'none' : `translate(${(w.v[0] * (1 - e)).toFixed(2)}px,${(w.v[1] * (1 - e)).toFixed(2)}px)`; } }

/** the ground gives way under small words: x, y, rx, ry, tone, strength */
const quiet = (i, x, y, rx, ry, t, k) => { P.uQuiet.value[i].set(x, y, rx, ry); P.uQuietT.value[i].set(t, k); };
const quiet1 = k => { quiet(0, 1140, 700, 430, 140, .12, .92 * k); quiet(1, 190, 690, 480, 150, .11, .92 * k); };
const quiet6 = k => { quiet(0, 230, 348, 420, 170, .88, .85 * k); quiet(1, 130, 716, 380, 112, .13, .92 * k); };

/* ---------- 1. the sentence between the trunks ---------- */
const UP = V3(-5.2, 400, -8), START = [236, 560];
const see1 = S => { eye.set(S.px * 1.35 + .05 * Math.sin(S.time * .37), EYE.y - S.py * .5 + .03 * Math.sin(S.time * .29), 0); aim.copy(AIM); aim.x += S.px * .6; };
const clean1 = () => { const u = forest.u; u.uClear.value = 1; u.uCarve.value = 1; u.uNear.value = 1; u.uOpen.value = 0; forest.high.visible = false; };
function draw1(rt) { forest.toPx(forest.u.uSunW.value, q); press.ray.uSun.value.set(q.x / W, 1 - q.y / H); U.uCam.value.copy(eye); into(rt, forest.scene, forest.cam); }
const lamp1 = () => { forest.toPx(forest.LAMP, q); return [q.x, q.y, 3, .95]; };
function still1(S) { see1(S); clean1(); forest.view(eye, aim); P.uRay.value = 1.25 + .12 * Math.sin(S.time * .5); P.uLow.value = 1; draw1(press.B); lamp(0, ...lamp1()); quiet1(1); say(1, 1); }
function opening(S) {
  const t = S.t; see1(S); const e1 = eye.clone(), a1 = aim.clone();
  const tilt = easeInOut(span(t, 2.35, 4.35), 2.6), step = easeInOut(span(t, 4.25, 5.95), 3), rise = smoother(span(t, 1.25, 3.5)), e0 = V3(-5.4, 1.2 + rise * .9, .8 - rise * 1.2);
  const pitch = mix(1.43, Math.atan2(AIM.y - EYE.y, 60), tilt), yaw = mix(.34 * (1 - rise), 0, tilt), dir = V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(pitch));
  lerp3(eye, e0, e1, step); lerp3(aim, eye.clone().addScaledVector(dir, 60), a1, step);
  clean1(); forest.high.visible = tilt < 1; forest.u.uClear.value = mix(.62, 1, smoother(span(t, 2.0, 4.4))); forest.u.uNear.value = smoother(span(t, 4.4, 5.9));
  forest.view(eye, aim, (1 - tilt) * (.30 - .42 * rise)); P.uLow.value = 1;
  P.uTV.value = t < 2.7 ? 1 : 0; P.uSeed.value = Math.floor(S.time * 14); P.uGo.value = t < 3.2 ? Math.max(0, t - .72) : -1; P.uTone.value = t < 3.2 ? .35 : 0;
  GU.uStreak.value = .22; GU.uInk.value = .92; GU.uFat.value = 1.15; P.uFly.value.set(.10, .92, .56, .36); P.uCurve.value = .55; P.uFront.value.set(.5, .5, 0, 0); P.uWay.value.set(0, 0, 60, 1); P.uVP.value.set(.5, .5, .25, 1.75);
  if (P.uGo.value >= 0 || t < 3) { forest.toPx(UP, q); P.uVP.value.x = q.x / W; P.uVP.value.y = q.y / H; P.uFront.value.x = q.x / W; P.uFront.value.y = q.y / H; }
  P.uRay.value = mix(0, 1.25 + .12 * Math.sin(S.time * .5), smoother(span(t, 3.0, 4.4))) + .7 * Math.exp(-Math.pow((t - 5.85) / .28, 2)) * (1 - span(t, 6.2, 6.5));
  // the amber grain: holds still in the noise, then draws the first straight line, up to where all trunks meet; later it falls to the person
  const hold = smooth(span(t, .06, .3)); P.uCalm.value.set(...START, hold * (1 - smooth(span(t, .75, 1.0))));
  const fly = easeInOut(span(t, .50, .98), 4), fall = easeInOut(span(t, 3.0, 4.6), 2.4), vx = P.uVP.value.x * W, vy = P.uVP.value.y * H; forest.toPx(forest.LAMP, q);
  let x = mix(START[0], clamp(vx, 200, 1080), fly), y = mix(START[1], clamp(vy, 60, 660), fly); x = mix(x, q.z < 1 ? q.x : x, fall); y = mix(y, q.z < 1 ? q.y : y, fall);
  P.uTrail.value.set(...START, x, y); P.uTrailA.value = fly > .001 ? 1 - smooth(span(t, 1.15, 1.9)) : 0;
  draw1(press.B); lamp(0, x, y, mix(mix(0, 4.6, backOut(span(t, .02, .3))), 3.0, fly), mix(1, .95, fall)); quiet1(smooth(span(t, 5.5, 6.4))); say(1, smooth(span(t, 5.6, 6.45)));
}

/* ---------- 2. one tree, straight roads ---------- */
const HX = t => mix(BOX.x + BOX.s / 2, TREE.x, t), HY = 630;
function set2(k, o = {}) { const u = tree.u; u.uK.value = k; u.uFold.value = o.fold || 0; u.uShow.value = o.show ?? 1; u.uTreeA.value = o.a ?? 1; }
function rail(k, a) { ink.clear(); if (a > .01) { ink.push(HX(0), HY, HX(1), HY, .5, .30, 0, .55 * a); ink.push(HX(0), HY - 6, HX(0), HY + 6, .6, .2, 0, .7 * a); ink.push(HX(1), HY - 6, HX(1), HY + 6, .6, .2, 0, .7 * a); ink.push(HX(0), HY, HX(k), HY, 1.1, .2, 1, a); } ink.done(); gl.render(inkScene, press.cam2); }
function num2(k) { const e = $('#t2'); const s = k.toFixed(2); if (e.__s !== s) { e.__s = s; e.textContent = s; $('#n2').textContent = (1 - k).toFixed(2); $('#g2').textContent = s; } }
function still2(S) { const k = S.user.t; set2(k); into(press.B, tree.scene); rail(k, 1); lamp(0, HX(k), HY, 6.5, 1); num2(k); say(2, 1); }

/* ---------- 3. the river and the canal ---------- */
const see3 = S => { eye.copy(C1.eye); eye.x += S.px * 7; eye.y -= S.py * 4; aim.copy(C1.aim); };
const clean3 = () => { const u = river.u; u.uGrow.value = 1; u.uNight.value = 0; u.uOpen.value = 0; u.uHero.value = 1; u.uLine.value = 1; u.uAll.value = 0; u.uCan.value = 1; };
function draw3(rt) { U.uCam.value.copy(eye); river.view(eye, aim); into(rt, river.scene, river.cam); }
/** where a line would run behind the words it is not drawn: from and to, as shares of the line */
function behind(a, b) { let t0 = 0, t1 = 1; const R = [40, 660, 34, 372]; for (const i of [0, 1]) { const d = b[i] - a[i], lo = R[i * 2], hi = R[i * 2 + 1]; if (Math.abs(d) < .01) { if (a[i] < lo || a[i] > hi) return null; continue; } let p = (lo - a[i]) / d, q = (hi - a[i]) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } return t0 < t1 ? [t0, t1] : null; }
function steps(S, k) {
  const n = S.user.n, e = euler(n), g = Math.min(k, clamp((S.time - S.user.nAt) / 1.5)), P1 = e.p.map(p => river.px(p[0], p[1], 5)), m = P1.length - 1; ink.clear();
  if (g > 0) { const far = easeInOut(g, 2) * m;
    for (let i = 0; i < m; i++) { const u = clamp(far - i); if (u <= 0) break; const a = P1[i], b = P1[i + 1], w = n > 9 ? 1.6 : 1.5, on = (x, y, al = .95) => { if (y > x) ink.push(mix(a[0], b[0], x), mix(a[1], b[1], x), mix(a[0], b[0], y), mix(a[1], b[1], y), w, 1, 0, al); }, c = behind(a, b); if (c) { on(0, Math.min(u, c[0])); on(c[0], Math.min(u, c[1]), .22); on(c[1], u); } else on(0, u); }
    for (let i = 0; i <= m; i++) { if (far < i) break; const a = P1[i]; ink.push(a[0], a[1], a[0], a[1], n > 9 ? 2.4 : 5.5, .02, 0, 1); ink.push(a[0], a[1], a[0], a[1], n > 9 ? 1.2 : 3.4, 1, 0, 1); }
    for (let i = 0; i <= n; i++) { if (far < i) break; const a = river.px(-240 * (1 - i / n), 0, 1); ink.push(a[0], a[1], a[0], a[1], n > 9 ? 2.6 : 6, .02, 0, 1); ink.push(a[0], a[1], a[0], a[1], n > 9 ? 1.7 : 4.4, .7, 1, 1); }
    const E = river.px(0, 0, 1), F = P1[m], d = smooth(span(g, .86, 1)); if (n < 50) for (let i = 0; i < 26; i += 2) { const x = i / 26, y = (i + 1) / 26; if (x > d) break; ink.push(mix(F[0], E[0], x), mix(F[1], E[1], x), mix(F[0], E[0], y), mix(F[1], E[1], y), .9, 1, 0, .8); } }
  ink.done(); gl.render(inkScene, press.cam2); if (k <= 0) { $('#missL').style.opacity = $('#hitL').style.opacity = 0; return; }
  const F = P1[m], miss = Math.round(e.miss * 100) + '%', el = $('#miss'); if (el.__s !== miss) { el.__s = miss; el.textContent = miss; } const lb = $('#missL'); lb.style.transform = `translate(${clamp(F[0] + 16, 40, 1090).toFixed(1)}px,${clamp(F[1] - 34, 40, 640).toFixed(1)}px)`; lb.style.opacity = smooth(span(g, .8, 1)); const E = river.px(0, 0, 1), l0 = $('#hitL'); l0.style.transform = `translate(${(E[0] + 20).toFixed(1)}px,${(E[1] + 4).toFixed(1)}px)`; l0.style.opacity = smooth(span(g, .8, 1));
  $$('#keys button').forEach(b => { const on = +b.dataset.n === n; if (b.__on !== on) { b.__on = on; b.setAttribute('aria-pressed', on); } });
}
const lamp3 = () => { const E = river.px(0, 0, 1); return [E[0], E[1], 5, .9]; };
function still3(S) { see3(S); clean3(); draw3(press.B); steps(S, 1); lamp(0, ...lamp3()); say(3, 1); }

/* ---------- the page turns: pure functions of u, so that they also run backwards ---------- */
const turn = {
  1(u, S) { // walk through the light of the sentence, out of the forest, to one tree
    const w = easeInOut(span(u, 0, .78), 2.2), fog = smoother(span(u, .10, .56)); see1(S); const e = eye.clone(), a = aim.clone(); lerp3(eye, e, V3(.3, 2.6, -33), w); lerp3(aim, a, V3(.5, 6.5, -90), w);
    clean1(); forest.u.uClear.value = mix(1, -.26, fog); forest.u.uOpen.value = smoother(span(u, .10, .58)); forest.u.uCarve.value = 1 - smooth(span(u, .16, .40)); forest.view(eye, aim); P.uRay.value = (1.25 + .12 * Math.sin(S.time * .5)) * (1 - smooth(span(u, .15, .5))); P.uLow.value = 1;
    const l1 = lamp1().slice(), k = smoother(span(u, .48, .985)); set2(k, { show: smoother(span(u, .30, .62)), a: smooth(span(u, .34, .50)) }); 
    if (u < .59) { draw1(press.A); P.uOver.value = 1; P.uMul.value = smooth(span(u, .02, .3)); } into(press.B, tree.scene); rail(k, smooth(span(u, .38, .56)));
    const m = easeInOut(span(u, .05, .55), 2.4); const vis = q.z < 1; lamp(0, mix(l1[0], HX(0), m), mix(l1[1], HY, m), mix(3, 6.5, m), 1); if (u > .55) lamp(0, HX(k), HY, 6.5, 1); num2(k); quiet1(1 - smooth(span(u, 0, .24))); say(1, 1 - span(u, 0, .22)); say(2, span(u, .55, 1));
  },
  2(u, S) { // the roads fold into one line, the line becomes a canal, and we rise until the one tree is one of thousands
    const f = smoother(span(u, 0, .17)), sw = smooth(span(u, .07, .16)), up = easeInOut(span(u, .19, 1), 2.6); see3(S); const e = eye.clone(), a = aim.clone(); clean3();
    lerp3(eye, C0.eye, e, up); lerp3(aim, C0.aim, a, easeInOut(span(u, .16, .96), 2.2)); eye.y += 26 * Math.sin(up * Math.PI) * .5;
    const v = river.u; v.uGrow.value = smoother(span(u, .20, .86)) * 1.0; v.uOpen.value = 1 - smooth(span(u, .16, .36)); v.uHero.value = sw; v.uLine.value = smooth(span(u, .16, .3));
    draw3(press.B); if (u < .34) { set2(S.user.t, { fold: f, show: 1, a: 1 - smooth(span(u, .10, .20)) }); tree.u.uGone.value = 1 - smooth(span(u, .20, .33)); into(press.A, tree.scene); rail(S.user.t, 1 - smooth(span(u, 0, .12))); tree.u.uGone.value = 1; P.uOver.value = 1; P.uMul.value = 1; }
    steps(S, span(u, .80, 1)); const L3 = lamp3(), m = easeInOut(span(u, .02, .30), 2); const x = HX(S.user.t), hx = mix(x, L3[0], m), hy = mix(HY, L3[1], m); lamp(0, hx, hy, mix(6.5, 5, m), mix(1, .9, m)); say(2, 1 - span(u, 0, .18)); say(3, span(u, .66, 1));
  },
  3(u, S) { // down along the canal, in between the trunks; three of the steps fly on and become three windows
    const w = easeInOut(span(u, 0, .74), 2.2); see3(S); const e = eye.clone(), a = aim.clone(); clean3(); lerp3(eye, e, V3(-34, 7, 7), w); lerp3(aim, a, V3(24, 9, -26), easeInOut(span(u, 0, .6), 2)); eye.y += 10 * Math.sin(w * Math.PI);
    const v = river.u; v.uNight.value = smooth(span(u, .0, .5)); v.uCan.value = 1 - smooth(span(u, .46, .64)); const l3 = lamp3().slice();
    if (u < .66) { if (u > .12) press.half(press.A, .5); draw3(press.A); press.A.viewport.set(0, 0, press.A.width, press.A.height); const from = []; [2, 3, 4].forEach(i => from.push(river.px(-240 * (1 - i / 4), 0, 1))); steps3to4(u, from); if (u < .22) steps(S, 1 - span(u, 0, .16)); else steps(S, 0); P.uOver.value = 1; P.uWipe.value = span(u, .22, .56); } else steps(S, 0);
    see4(S); const e4 = eye.clone(), a4 = aim.clone(), g = 1 - easeOut(span(u, .34, 1), 2.6); eye.copy(e4); eye.y += 3.2 * g; eye.z += 5 * g; aim.copy(a4); clean4(S); draw4(press.B); fly4(S, u); say(3, 1 - span(u, 0, .2)); say(4, span(u, .62, 1));
  },
  4(u, S) { // to the window; the bars of the window are the veins of a leaf held against the light
    const w = easeInOut(span(u, 0, .60), 2.1); see4(S); const e = eye.clone(), a = aim.clone(); clean4(S); const d = (e.z - WIN.z) * Math.exp(-4.35 * w), tx = V3(WIN.x - (886 - 640) / 891 * d, WIN.y + (436 - 360) / 891 * d, WIN.z + d), k = smooth(span(w, 0, .55));
    const la = lamps4(S, 0); eye.set(mix(e.x, tx.x, k), mix(e.y, tx.y, k), tx.z); const fa = V3(eye.x, eye.y, eye.z - 40), ad = a.clone().sub(e).normalize().multiplyScalar(40).add(eye); lerp3(aim, ad, fa, k);
    const hx = 891 * night.size.w / 2 / d, hy = 891 * night.size.h / 2 / d, full = hx > 940; night.u.uGlow.value.set(1 + 0 * w, 1, 1);
    if (!full) { draw4(press.B); const L = lamps4(S, 1), f = 1 - smooth(span(hx, 20, 130)); for (let i = 0; i < 4; i++) P.uLamp.value[i].w *= f; } else { press.begin(press.B); }
    const pa = smooth(span(hx, 60, 170)), c = 1 - smoother(span(u, .46, .82)), gA = 1 - smoother(span(u, .46, .72)); const lu = hand.lu; clean5(S); const wc = night.px(WIN); lu.uPane.value.set(wc[0], wc[1], hx, hy); const wo = 1 - smooth(span(u, .42, .80)); hand.u.uXf.value.set(1, (wc[0] - 886) / 640 * wo, (436 - wc[1]) / 360 * wo); lu.uFull.value = full ? 1 : 0; lu.uBackA.value = pa; lu.uGlowA.value = gA; lu.uGrow.value = span(u, .33, .90); hand.strokes.visible = u > .33; hand.u.uDark.value = 1 - smooth(span(u, .50, .78)); 
    if (hx > 40) { into(press.B, hand.s5, null, true); if (pa > .5) { gl.clearDepth(); hand.pose(0, c, 0, S, 0, Math.max(6, Math.min(26, hx * .043))); hand.u.uVein.value = 1; gl.render(hand.sH, hand.cam); } }
    hand.strokes.visible = true; if (u > .56) lamp5(S, smooth(span(u, .6, 1))); say(4, 1 - span(u, 0, .18)); say(5, span(u, .66, 1));
  },
  5(u, S) { // the wind takes the paint, the veins stay and are a hand
    const b = span(u, .02, .74); clean6(S); hand.su.uStorm.value = smooth(span(u, .05, .5)); into(press.B, hand.s6); clean5(S); const lu = hand.lu; lu.uBlow.value = b; lu.uBackA.value = 1 - smooth(span(u, .06, .46)); lu.uAmb.value = 1 - smooth(span(u, .1, .6)); into(press.B, hand.s5, null, true);
    const th = smoother(span(u, .16, .72)); hand.pose(easeInOut(span(u, .26, 1), 2), 0, th, S, smooth(span(u, .6, 1))); hand.u.uVein.value = 1 - smooth(span(u, .12, .50)); gl.render(hand.sH, hand.cam); 
    lamp5(S, 1); const L = P.uLamp.value[0].clone(), T = lamp6(), m = easeInOut(span(u, .1, .8), 2.2); lamp(0, mix(L.x, T[0], m), mix(L.y, T[1], m), mix(L.z, T[2], m), mix(L.w, T[3], m)); labels6(S, span(u, .82, 1)); say(5, 1 - span(u, 0, .2)); quiet6(smooth(span(u, .58, .95))); say(6, span(u, .64, 1));
  },
  6(u, S) { // the wind drops, the snow comes, day by day it buries the hand to the fingers
    const m = easeInOut(span(u, .06, .94), 2), day = dayOf(S) * m; clean6(S); set7(m, smooth(span(u, .06, .5)), day); into(press.B, hand.s6); hand.pose(1, 0, 1, S, 1 - .75 * m); hand.u.uSnow.value = smooth(span(u, .15, .6)); gl.render(hand.sH, hand.cam); snow.u.uDay.value = day; snow.u.uFlat.value = 0; snow.u.uTop.value = 0; snow.u.uFall.value = smooth(span(u, .06, .3)); into(press.B, snow.s7, null, true);
    const A = lamp6(), Z = lamp7(S), k = easeInOut(span(u, .1, .85), 2); lamp(0, mix(A[0], Z[0], k), mix(A[1], Z[1], k), mix(A[2], Z[2], k), mix(A[3], Z[3], k)); labels6(S, 1 - span(u, 0, .12)); rows7(S, day); quiet6(1 - smooth(span(u, 0, .22))); say(6, 1 - span(u, 0, .2)); say(7, span(u, .5, 1));
  },
  7(u, S) { // the layers melt into one white field; a hundred trees stand up, fifty-seven lie down
    const f = smoother(span(u, .02, .42)), day = mix(dayOf(S), 8, smooth(span(u, 0, .3))); clean7(S); snow.u.uDay.value = day; snow.u.uFlat.value = f; snow.u.uTop.value = mix(0, -6, f); snow.u.uFall.value = 1 - smooth(span(u, 0, .3)); hand.su.uWhite.value = smooth(span(u, .04, .46)); hand.su.uFirX.value.z = 1 - smooth(span(u, .04, .40)); hand.su.uFirX.value.y = 30 + 50 * day; hand.u.uXf.value.z = .20 - (8 - day) * STEP / 360;
    into(press.B, hand.s6); if (u < .5) { hand.u.uXf.value.z -= .55 * easeIn(span(u, .04, .46), 2); hand.pose(1, 0, 1, S, .25); gl.render(hand.sH, hand.cam); } into(press.B, snow.s7, null, true); const n = snow.throwDice(S.user.run); snow.u8.uUp.value = span(u, .24, .66); snow.u8.uDown.value = span(u, .62, 1); snow.u8.uTouch.value.set(-999, -999); if (u > .24) gl.render(snow.s8, press.cam2);
    const Z = lamp7(S), A = lamp8(), k = easeInOut(span(u, .1, .7), 2); lamp(0, mix(Z[0], A[0], k), mix(Z[1], A[1], k), mix(Z[2], A[2], k), mix(Z[3], A[3], k)); rows7(S, dayOf(S) * (1 - span(u, 0, .22))); say(7, 1 - span(u, 0, .2)); say(8, span(u, .55, 1)); num8(n);
  },
  8(u, S) { // everything lets go: each grain leaves in a straight line and is noise again
    const key = 'f' + S.user.run + S.res; if (press.aKey !== key) { field8(S, press.A, 1); if (S.time - S.user.runAt > 2.3) press.aKey = key; } end9(S, 1, press.B); P.uGo.value = u * 3.4; P.uFly.value.set(1.32, .26, .40, .28); P.uFront.value.set(START[0] / W, START[1] / H, 0, 0); P.uWay.value.set(430, -250, 110, 0); P.uCurve.value = 1; GU.uStreak.value = .30; GU.uInk.value = .9; GU.uFat.value = .92; P.uSelf.value.w = smooth(span(u, .62, .86)); if (u >= .9999) P.uGo.value = -1;
    const A = lamp8(), k = easeInOut(span(u, .05, .8), 2.4); lamp(0, mix(A[0], START[0], k), mix(A[1], START[1], k), mix(A[2], 4.6, k), mix(A[3], 1, k)); say(8, 1 - span(u, 0, .2)); say(9, span(u, .80, 1));
  }
};

/* ---------- 4. three lights in the dark ---------- */
const see4 = S => { eye.set(S.px * .5 + .03 * Math.sin(S.time * .3), 1.8 - S.py * .15, 0); aim.set(S.px * 1.1, 4.95 - S.py * .4, -40); };
const lit = [1, 1, 1];
function clean4(S) { night.u.uOpen.value = 0; night.u.uClear.value = 1; [[276, 420], [505, 420], [820, 440]].forEach((c, i) => { const d = Math.hypot((S.px + 1) * 640 - c[0], (S.py + 1) * 360 - c[1]), near = Math.exp(-d * d / 26000) * smooth(span(Math.hypot(S.px, S.py), .02, .12)); lit[i] = 1 + .55 * near + .035 * Math.sin(S.time * (1.3 + i * .37) + i * 2); night.u.uGlow.value.setComponent(i, lit[i]); }); }
function draw4(rt) { U.uCam.value.copy(eye); night.view(eye, aim); into(rt, night.scene, night.cam); }
function lamps4(S, w) { const R = [2.2, 3.0, 4.6]; if (w) { const p = night.px(night.lantern); lamp(3, p[0], p[1], 2.6, .85 * w); } return night.lamps.map((v, i) => { const p = night.px(v); if (w > 0) lamp(i, p[0], p[1], R[i] * (.8 + .2 * lit[i]), .62 * lit[i]); return [p[0], p[1], R[i], .62 * lit[i]]; }); }
let from4 = null; function steps3to4(u, f) { from4 = f; }
function fly4(S, u) { const L = lamps4(S, 0), m = easeInOut(span(u, .16, .80), 2.2); if (u < .78 && from4) L.forEach((l, i) => { const f = from4[i], c = [clamp(f[0], -40, 1320), clamp(f[1], -40, 760)]; lamp(i, mix(c[0], l[0], m), mix(c[1], l[1], m), mix(4.6, l[2], m), mix(i === 2 ? .9 : smooth(span(u, .05, .14)), l[3], m)); }); else lamps4(S, smooth(span(u, .78, .94))); }
function still4(S) { see4(S); clean4(S); draw4(press.B); lamps4(S, 1); say(4, 1); }

/* ---------- 5. a leaf against the light ---------- */
function clean5(S) { const l = hand.lu; l.uGrow.value = 1; l.uBlow.value = 0; l.uAmb.value = 1; l.uFull.value = 1; l.uGlowA.value = 0; l.uBackA.value = 1; const x = 886 + S.px * 290 + 14 * Math.sin(S.time * .4), y = 420 + S.py * 230 + 10 * Math.sin(S.time * .53); l.uLight.value.set(x, y); l.uEye.value.set(x, y, 1); hand.u.uVein.value = 1; hand.u.uDark.value = 0; hand.u.uSnow.value = 0; hand.u.uXf.value.set(1, 0, 0); }
const lamp5 = (S, a) => { const L = hand.lu.uLight.value; lamp(0, L.x, L.y, 7, .55 * a); };
function still5(S) { clean5(S); into(press.B, hand.s5); hand.pose(0, 0, 0, S, 0); gl.render(hand.sH, hand.cam); lamp5(S, 1); say(5, 1); }

/* ---------- 6. the hand ---------- */
function clean6(S) { const s = hand.su; s.uStorm.value = 1; s.uKeep.value = 1; s.uSky.value = 1; s.uSnowy.value = 0; s.uWhite.value = 0; s.uFirX.value.set(1, 0, 1); hand.u.uVein.value = 0; hand.u.uDark.value = 0; hand.u.uSnow.value = 0; hand.u.uXf.value.set(1, 0, 0); hand.wind.visible = true; }
const lamp6 = () => { const t = hand.tips.index; return [t[0] - 4, t[1] + 2, 6, 1]; };
const LB = { index: [-34, 40], middle: [-64, -44], ring: [-20, -52], pinky: [4, -50] };
function labels6(S, k) { const lo = smooth(span(hand.tips.index[1], 440, 510)); LB.index[0] = mix(-34, -104, lo); LB.index[1] = mix(40, -18, lo); for (const n in LB) { const e = $('#f-' + n), t = hand.tips[n], v = smooth(k); e.style.opacity = v.toFixed(3); if (v > 0) e.style.transform = `translate(${(t[0] + LB[n][0]).toFixed(1)}px,${(t[1] + LB[n][1]).toFixed(1)}px)`; } }
function still6(S) { clean6(S); into(press.B, hand.s6); hand.pose(1, 0, 1, S, 1); gl.render(hand.sH, hand.cam); lamp(0, ...lamp6()); labels6(S, 1); quiet6(1); say(6, 1); }

/* ---------- 7. eight days of snow ---------- */
/** the day on the page: where the hand let go, then on to the next whole day */
const dayOf = S => S.user.dayTo == null ? S.user.day : mix(S.user.day, S.user.dayTo, smooth(span(S.time - S.user.dayAt, 0, .28)));
function set7(m, sky, day) { const s = hand.su; s.uStorm.value = 1 - .96 * m; s.uSnowy.value = sky; s.uFirX.value.set(mix(1, .56, m), 30 * m + 50 * day, 1); hand.u.uXf.value.set(mix(1, .44, m), .385 * m, .20 * m - (8 * m - day) * STEP / 360); hand.wind.visible = m < .9; }
function clean7(S) { clean6(S); set7(1, 1, dayOf(S)); hand.u.uSnow.value = 1; const u = snow.u; u.uDay.value = dayOf(S); u.uFlat.value = 0; u.uTop.value = 0; u.uFall.value = 1; }
const topY = d => BASE - STEP * d;
const lamp7 = S => [1196, topY(dayOf(S)) + 25, 5, 1];
function rows7(S, day) { $$('#days li').forEach(li => { const d = +li.dataset.d, v = smooth(span(day, d - .55, d - .2)); if (li.__v !== v) { li.__v = v; li.style.opacity = v; li.style.transform = `translate(0,${((1 - v) * -26).toFixed(1)}px)`; } }); }
function still7(S) { clean7(S); into(press.B, hand.s6); hand.pose(1, 0, 1, S, .25); gl.render(hand.sH, hand.cam); into(press.B, snow.s7, null, true); lamp(0, ...lamp7(S)); rows7(S, dayOf(S)); say(7, 1); }

/* ---------- 8. a hundred trees ---------- */
const lamp8 = () => [806, 583, 4, 1];
function field8(S, rt, fix) { clean7(S); snow.u.uDay.value = 8; snow.u.uFlat.value = 1; snow.u.uTop.value = -6; snow.u.uFall.value = 0; hand.su.uWhite.value = 1; hand.su.uFirX.value.z = 0; into(rt, hand.s6); into(rt, snow.s7, null, true); const n = snow.throwDice(S.user.run), a = S.time - S.user.runAt; snow.u8.uUp.value = clamp(a / .8); snow.u8.uDown.value = clamp((a - .9) / 1.1); snow.u8.uTouch.value.set((S.px + 1) * 640, (S.py + 1) * 360); if (Math.hypot(S.px, S.py) < .02) snow.u8.uTouch.value.set(-999, -999); gl.render(snow.s8, press.cam2); num8(n); }
function num8(n) { const e = $('#n8'), s = String(n); if (e.__s !== s) { e.__s = s; e.textContent = s; } }
function still8(S) { field8(S, press.B); lamp(0, ...lamp8()); say(8, 1); }

/* ---------- 9. noise again ---------- */
function end9(S, k, rt) { const a = smooth(span(Math.hypot(S.px, S.py), .03, .16)); if (a > 0) { see1({ ...S, px: 0, py: 0 }); clean1(); forest.u.uCarve.value = 0; forest.u.uClear.value = .34; forest.view(eye, aim); draw1(rt); } else press.begin(rt); P.uEnd.value = k; P.uSeed.value = Math.floor(S.time * 3); P.uCalmBox.value.set(818, 372, 356, 226); P.uHole.value.set((S.px + 1) * 640, (S.py + 1) * 360, 230, a); P.uSelf.value.set(...START, 42, 1); }
function still9(S) { end9(S, 1, press.B); lamp(0, ...START, 4.6, 1); say(9, 1); }
const still = { 1: still1, 2: still2, 3: still3, 4: still4, 5: still5, 6: still6, 7: still7, 8: still8, 9: still9 };

/* ---------- hands ---------- */
let grab = null;
function hands() {
  const in7 = S => S.scene === 7 && S.settled && (S.y > 200 && S.x > 560 || S.y > BASE - STEP * dayOf(S) - 12);
  const inZone = S => S.scene === 2 && S.settled && S.y > 625 && S.y < 712 && S.x > HX(0) - 40 && S.x < HX(1) + 40;
  const move = S => { if (grab === 7) { user.dayTo = null; user.day = clamp((BASE - S.y) / STEP, 1, 8); S.touch(); return; } if (grab === 2) { user.t = clamp((S.x - HX(0)) / (HX(1) - HX(0))); S.touch(); } };
  window.addEventListener('pointerdown', () => { const S = stage; if (inZone(S)) { grab = 2; move(S); } else if (in7(S)) { grab = 7; move(S); } });
  window.addEventListener('pointermove', () => { const S = stage; if (grab) move(S); document.body.style.cursor = in7(S) || grab === 7 ? 'ns-resize' : grab || inZone(S) ? 'ew-resize' : ''; });
  $('#again').addEventListener('click', e => { user.run = user.run + 1; user.runAt = stage.time; stage.touch(); e.currentTarget.blur(); });
  const drop = () => { if (grab === 7) { user.dayTo = Math.round(user.day); user.dayAt = stage.time; stage.touch(); } grab = null; }; window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
  $$('#keys button').forEach(b => b.addEventListener('click', () => { user.n = +b.dataset.n; user.nAt = stage.time; stage.touch(); b.blur(); }));
}

stage = createStage({
  slug: 'black-forest-labs', total: 9, intro: 6.5, enter: { default: 2.4, 2: 2.8, '2>1': 2.4, 3: 2.8, '3>2': 2.4, 4: 2.8, 5: 2.8, 6: 2.4, 7: 2.6, 8: 2.6, 9: 2.8 }, user: { t: 1, n: 4, nAt: -1e6, day: 8, dayTo: null, dayAt: 0, run: 0, runAt: -1e6 },
  init(S) {
    user = S.user; press = makePress($('#gl')); P = press.P; gl = press.gl; GU = press.grains.material.uniforms;
    // the page of slide K on a Mac shows the turn K-1 > K and scene K (page 9 the forest too, under the pointer): only their worlds are built there
    const need = (...n) => !S.page || n.includes(S.page), wood = firs(gl);
    U.uPlate.value = stipple(); U.uNoise.value = noiseTile(); U.uFir.value = wood.texture; if (need(1, 2, 4, 5, 6, 7, 8, 9)) U.uBark.value = bark(); if (need(1, 2, 4, 5, 9)) U.uBough.value = boughs(gl);
    const own = forestUniforms(need(1, 2)); if (need(1, 2, 9)) forest = makeForest(own); if (need(2, 3)) tree = makeTree(gl, wood); if (need(3, 4)) river = makeRiver(); if (need(4, 5)) night = makeNight(own); if (need(5, 6, 7, 8, 9)) hand = makeHand(need(5, 6)); if (need(7, 8, 9)) snow = makeSnow(); ink = makeInk(420); inkScene = new THREE.Scene(); inkScene.add(ink.mesh);
    setupWords(); press.size(S.res); show = sceneBlocks($('#stage')); hands();
  },
  resize(S) { if (press) press.size(S.res); },
  draw(S) {
    user = S.user; show(S); U.uT.value = S.time % 4000; U.uWind.value = .3; for (let i = 0; i < 4; i++) lamp(i, 0, 0, 1, 0);
    P.uTV.value = 0; P.uGo.value = -1; P.uCalm.value.z = 0; P.uCurve.value = 2; P.uTrailA.value = 0; P.uRay.value = 0; P.uLow.value = 0; P.uMul.value = 0; P.uOver.value = 0; P.uEnd.value = 0; P.uAK.value = 1; P.uTone.value = 0; P.uWipe.value = 0; P.uVeil.value = 0; P.uQuietT.value.forEach(v => v.set(0, 0)); GU.uStreak.value = .1; GU.uInk.value = 0; GU.uFat.value = 1;
    if (S.intro && !S.settled) opening(S);
    else if (S.settled || !S.from) (still[S.scene] || still1)(S);
    else { const a = Math.min(S.from, S.scene), u = S.dir > 0 ? S.p : 1 - S.p; if (Math.abs(S.from - S.scene) === 1 && turn[a]) turn[a](u, S); else { const h = S.p < .5, n = h ? S.from : S.scene; still[n](S); P.uVeil.value = smooth(h ? S.p * 2 : 2 - S.p * 2); say(S.from, 1 - span(S.p, 0, .42)); say(S.scene, span(S.p, .5, 1)); if (S.from === 3 || S.scene === 3) { if (n !== 3) steps(S, 0); } if (n !== 6) labels6(S, 0); else labels6(S, 1 - P.uVeil.value); if (n !== 7) rows7(S, 0); } }
    press.print();
  }
});
