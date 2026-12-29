import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, mix, clamp } from './stage.js';
import { tile, plate, soft, red, Moon } from './terrain.js';
import { paint, soften, picture, free } from './bake.js';
import { Earth } from './earth.js';
import { Cabin } from './cabin.js';
import { lines, stars, disc, fire, LINES, rowY, rowAt } from './sky.js';
import { Post } from './post.js';
const $ = s => document.querySelector(s), DEG = Math.PI / 180, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SUN1 = new THREE.Vector2(-.76, -.65).normalize(), SUN7 = new THREE.Vector2(.84, -.54).normalize(), SUN4 = new THREE.Vector2(-.84, -.54).normalize();
const DUR = { '1>2': 2.8, '2>3': 2.4, '3>4': 2.5, '4>5': 2.2, '5>6': 2.8, '6>7': 2.6, '7>8': 2.8, '8>9': 2.8 }, enter = { default: 2.4 };
for (const k in DUR) { const [a, b] = k.split('>'); enter[k] = DUR[k]; enter[b + '>' + a] = DUR[k]; }
let gl, world, cam, moon, earth, post, show, cabin, L2, ST, DI, FI, flat, flatCam, rt2, S, T = {}, txt = {};

/* ---------- reliefs that carry meaning ---------- */
function plate1() { // the number, worn by craters. It stands on the sunward side of its plate: the far side is room for the shadows
  const nx = 2048, ny = 1700, w = 1800, s = SUN1;
  const text = u => {
    const c = document.createElement('canvas'); c.width = nx; c.height = ny; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, nx, ny); g.setTransform(-s.x / u, -s.y / u, -s.y / u, s.x / u, nx / 2 - P1.off / u, ny / 2);
    g.scale(1, P1.tall); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 15; g.lineJoin = 'round'; g.font = `400 ${P1.size}px Accent`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('252,756', 0, 0); g.strokeText('252,756', 0, 0);
    return [c, g];
  };
  return plate(gl, { nx, ny, w, seed: 5, cover: .10, rmax: 42, rough: 1, rocks: 500, rockR: 2.2, paint: (nx, ny, u) => { const t = picture(text(u)[0]), b = soften(t, nx, ny, 3); free(t); return [b, 31 / u]; }, base(h, nx, ny, u) {
    const b = soft(red(text(u)[1], 0, 0, nx, ny), nx, ny, 3), k = b.k * 31 / u; for (let y = b.y0; y <= b.y1; y++) for (let i = y * nx + b.x0, e = y * nx + b.x1; i <= e; i++) h[i] = b.s[i] * k;
  } });
}
const P1 = { off: 150, tall: 2.15, size: 252, x: 0, z: -1290 };
const plate7 = () => plate(gl, { nx: 1024, ny: 1024, w: 900, seed: 41, cover: .15, rmax: 26, rough: .8, rocks: 420, rockR: 2.4, // one small crater
  paint: (nx, ny, u) => [paint(`uniform float R,c;void main(){vec2 d=vec2(P)-c;float a=dot(d,d)>0.?atan(d.y,d.x):0.,q=length(d)/R*(1.+.022*sin(3.*a+1.)+.014*sin(7.*a+2.)+.008*sin(17.*a)),v;
    if(q<1.){float b=pow(q,2.1),t=clamp((q-.5)/.5,0.,1.);v=-.40*(1.-b)+.075*pow(q,6.)+.016*sin(t*17.)*t*(1.-t)*2.2;if(q<.16){float e=1.-q*q/.0256;v+=.035*e*e;}}else{float f=clamp(1.-(q-1.)/1.7,0.,1.);v=.075*pow(q,-2.7)*f*(1.+.22*sin(a*23.+3.*sin(a*5.))*clamp(q-1.,0.,1.));}
    o.r=v*R;}`, { R: 150 / u, c: nx / 2 }, nx, ny), 1],
  base(h, nx, ny, u) { // the same with loops
  // every direction and every distance is worked out once: what turns with the angle a stands in tables over the slope inside each quarter, what depends on the distance q in a table of its own
  const R = 150 / u, c = nx / 2, N = 1024, M = 4096, wob = new Float64Array(4 * (N + 2)), ray = new Float64Array(4 * (N + 2)), V = new Float64Array(3 * M);
  for (let k = 0; k < 4; k++) for (let i = 0; i < N + 2; i++) { const a = k * Math.PI / 2 + Math.atan(i / N * 2 - 1); wob[k * (N + 2) + i] = 1 + .022 * Math.sin(3 * a + 1) + .014 * Math.sin(7 * a + 2) + .008 * Math.sin(17 * a); ray[k * (N + 2) + i] = .22 * Math.sin(a * 23 + 3 * Math.sin(a * 5)); }
  for (let i = 0; i < 3 * M; i++) { const q = i / M; let v;
    if (q < 1) { const b = Math.pow(q, 2.1); v = -.40 * (1 - b) + .075 * q ** 6; const t = clamp((q - .5) / .5); v += .016 * Math.sin(t * 17) * t * (1 - t) * 2.2; if (q < .16) v += .035 * (1 - (q / .16) ** 2) ** 2; } else { const f = clamp(1 - (q - 1) / 1.7); v = .075 * Math.pow(q, -2.7) * f; } V[i] = v * R; }
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const dx = x - c, dy = y - c, ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy, k = ax >= ay ? dx >= 0 ? 0 : 2 : dy > 0 ? 1 : 3, p = ((ax >= ay ? ax ? dy / dx : 0 : -dx / dy) + 1) * N / 2, i = p | 0, w = k * (N + 2) + i, s = p - i;
    const q = Math.sqrt(dx * dx + dy * dy) / R * (wob[w] + (wob[w + 1] - wob[w]) * s); if (q >= 2.7) continue;
    const z = q * M, j = z | 0, v = V[j] + (V[j + 1] - V[j]) * (z - j); h[y * nx + x] = q <= 1 ? v : v * (1 + (ray[w] + (ray[w + 1] - ray[w]) * s) * (q < 2 ? q - 1 : 1)); }
} });

/* ---------- small helpers ---------- */
const earthAt = (x, y, r) => { earth.mesh.position.set(x, 720 - y, 0); earth.mesh.scale.setScalar(r); earth.mesh.quaternion.identity(); earth.u.uPx.value = 1 / Math.max(1, r * S.res); };
const focal = () => 360 / Math.tan(cam.fov * DEG / 2);
const toPx = v => { const p = v.clone().project(cam); return [(p.x + 1) * 640, (1 - p.y) * 360]; };
const bars = (a, b = a) => post.u.uBar.value.set(78 * a, 106 * b);
const px = m => m.uniforms.uPix.value.set(1 / S.res, 1 / S.res);
function layer(scene, camera, clearDepth) { if (clearDepth) gl.clearDepth(); gl.render(scene, camera); }
const flatLayer = q => { px(q.mat); q.mat.uniforms.uTime.value = S.time; layer(q.scene, q.camera); };
const drawEarth = () => layer(flat, flatCam);
const drawMoon = () => layer(world, cam, true);
const lerpPose = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

const sun3 = (s, el) => V3(s.x * Math.cos(el), Math.sin(el), s.y * Math.cos(el));
/** one sun for the evening of April 6: the light on the earth is the light on the ground, turned into the picture */
const earthSun = (s, el, quat) => { const v = sun3(s, el).applyQuaternion(quat.clone().invert()); earth.light(v.x, v.y, v.z); };
const Q4 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-14.5 * DEG, 6 * DEG, -64 * DEG, 'YXZ'));

/** the skyline of the far ridge in picture pixels, 128 points: the last light of page 1 runs along it */
function skyline() {
  const t = T.a, n = t.lowN, L = t.low, C = [cam.position.x, cam.position.y, cam.position.z], sx = SUN1.x, sy = SUN1.y, W = 170, D = 900, H = 170, R = 7000, v = V3(0, 0, 0), xs = [], ys = [], out = L2.mat.uniforms.uSil.value.image.data;
  for (let i = 0; i <= 60; i++) { const a = (i / 60 * 2 - 1) * .78 + -cam.rotation.y, ca = -Math.cos(a), sa = Math.sin(a); let best = -9, bx = 0, by = 0, bz = 0;
    for (let r = 2150; r < 3700; r += 50) { const x = C[0] + r * sa, z = C[2] + r * ca, q = Math.hypot(x, z) + 240 * Math.sin(x * .0021 + .7) + 120 * Math.sin(x * .0057), far = smooth(span(q, 2300, 3500));
      const u = (((-(x * sx + z * sy)) / 4096 % 1 + 1) % 1) * n - .5, w = (((-x * sy + z * sx) / 4096 % 1 + 1) % 1) * n - .5, u0 = Math.floor(u), w0 = Math.floor(w), fu = u - u0, fw = w - w0, g = (a, b) => L[((b + n) % n) * n + (a + n) % n];
      const h = mix(mix(g(u0, w0), g(u0 + 1, w0), fu), mix(g(u0, w0 + 1), g(u0 + 1, w0 + 1), fu), fw), y = h - D + far * H * (.62 + .25 * Math.sin(x * .0032 + 2) + .13 * Math.sin(x * .0093 + .6) + .07 * Math.sin(x * .021)) - r * r / (2 * R), e = (y - C[1]) / r;
      if (e > best) { best = e; bx = x; by = y; bz = z; } }
    v.set(bx, by, bz).project(cam); xs.push((v.x + 1) * 640); ys.push((1 - v.y) * 360); }
  let j = 0; for (let i = 0; i < 128; i++) { const x = i / 127 * 1280; while (j < 59 && xs[j + 1] < x) j++; const k = clamp((x - xs[j]) / (xs[j + 1] - xs[j] || 1), -1, 2); out[i * 4] = mix(ys[j], ys[j + 1], k); }
  L2.mat.uniforms.uSil.value.needsUpdate = true;
}

/* ---------- the shots. Each sets the camera and draws into the open target ---------- */
const EXP = { fov: 37.2, pitch: -38, z: -110, er: 2.35, alt: -27.5, az: 15, set: -30.6 };
const LANE = -260;   // the strip of ground the opening flies over: here big shadows do not follow each other too fast (flashing)
function shot1(t, q = 0, k = {}) { // q: 0..1 leaving towards page 2
  const u = moon.u, intro = t < 90;
  const v = 1650, ts = 1.30, td = .95, creep = smooth(span(t, 1.9, 6.1)), Z = EXP.z + 95 * (1 - creep); const z0 = Z + v * td / 2, z = t < ts ? z0 + v * (ts - t) : Z + v * td / 2 * Math.pow(1 - span(t, ts, ts + td), 2);
  const fly = 1 - smooth(span(t, 1.62, 2.25)), calm = smoother(span(t, 2.0, 5.6)), lift = smoother(span(t, 4.4, 6.1)), br = Math.sin(S.time * .26 - .07), open = easeInOut(span(t, 4.22, 4.95), 2.6);
  const lx = S.px * (1 - q), ly = S.py * (1 - q), up = Math.max(0, -ly), hop = smooth(span(t, .75, 1.55)) * (1 - smoother(span(t, 1.62, 2.5)));     // the ground lifts us, then it is gone
  cam.position.set((LANE + 60 * Math.sin(t * 2.1 + .4)) * fly + lx * 14, 40 + (6 * Math.sin(t * 3.1) - 8 + 150 * Math.pow(1 - span(t, 0, .6), 2)) * fly + 190 * hop + br * 9 * calm - ly * 14 * calm, z);
  cam.fov = mix(mix(mix(46, 40.5, calm), EXP.fov, open), 78, fly); cam.updateProjectionMatrix();
  const pitch = mix(mix(-24, EXP.pitch, smoother(span(t, 2.1, 4.9))), -9 - 11 * hop, fly) + up * 1.6 - Math.max(0, ly) * 1.6 + q * 21;
  cam.rotation.set(pitch * DEG, (-lx * 6 + fly * 4 * Math.cos(t * 2.1 + .4)) * DEG, (fly * -9 * Math.cos(t * 2.1 + .6) + br * .25) * DEG, 'YXZ'); cam.updateMatrixWorld();
  u.uEye.value.copy(cam.position); u.uSun.value.copy(SUN1); u.uCliff.value.set(0, 900, 170, 170); u.tp.value = T.p1; u.uPlate.value.set(P1.x - SUN1.x * P1.off, P1.z - SUN1.y * P1.off, 1700 / 2048, 1); u.uScale.value.w = 1800; u.uAmp.value.set(1, 1, 1); u.uOff.value.set(0, 0); u.uR.value = 7000; u.uCurve.value = 1; u.uMare.value = 1;
  { const tight = smooth(span(t, 4.9, 5.9)) * (1 - q); u.uGrid.value.set(mix(1.12, .94, tight), t > 2.3 ? 520 : 9, t > 2.3 ? 4100 : 4400, t > 2.3 ? moon.wideCols : moon.cols); moon.mesh.geometry = t > 2.3 ? moon.wide : moon.near; u.uNarrow.value = mix(1, .73, tight); } u.uHead.value = -cam.rotation.y;
  const el = .120 + .010 * Math.sin(S.time * .19) + up * .30 - Math.max(0, ly) * .055;
  u.uE.value = mix(el, .205, fly); u.uFloor.value = mix(-.46, -.075, smoother(span(t, 3.35, 4.75))) + .050 * smooth(span(t, 4.55, 6.1)) - .62 * (k.dark || 0); u.uGain.value = 1.4; u.uPow.value = mix(1.45, 1.1, fly); u.uFill.value = mix(.40, .34, lift) * (1 - (k.dark || 0)); u.uEarth.value.set(.2, .5, -.8).normalize();
  const az = EXP.az * DEG, sink = smooth(span(t, 1.95, 3.9)), alt = (mix(mix(-21.5, EXP.set, sink), EXP.alt, lift) + .55 * br * lift) * DEG, D = 6500;
  const ep = V3(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)).multiplyScalar(D).add(V3(0, 40, Z)); const e = toPx(ep); e.push(focal() * Math.tan(EXP.er * DEG)); k.earth = e;
  earth.face(128 + S.time * .15, 14, .35); earthSun(SUN1, .12, cam.quaternion); earth.u.uExp.value = 2.2; earth.u.uCl.value = S.time * .0002; earth.u.uNight.value = 1; earth.u.uTint.value.set(1, 1, 1);
  if (k.moveEarth) k.moveEarth(e); earthAt(...e); if (t > 1.4 && !k.late) drawEarth(); if (!k.gone) drawMoon(); moon.mesh.geometry = moon.near; if (k.late) drawEarth();
  const sd = sun3(SUN1, .12), sp = sd.clone().multiplyScalar(5000).add(cam.position).project(cam), front = sd.dot(V3(0, 0, -1).applyQuaternion(cam.quaternion)) > 0;
  post.u.uSunP.value.set(sp.x, sp.y, front && !q ? 1 : 0); post.u.uZoom.value.set(0, .12, fly * mix(.05, .16, smooth(span(t, .12, .7))) * (t < ts ? 1 : 1 - span(t, ts, ts + td)));
  if (intro) post.u.uGlint.value.set((e[0] - e[2] * .52) / 640 - 1, 1 - (e[1] - e[2] * .80) / 360, Math.pow(Math.max(0, 1 - Math.abs(t - EXP.glint) / .24), 1.5));
  bars((1 - fly) * (1 - open)); post.u.uFoot.value = (.68 + .10 * up) * open;
}
EXP.glint = 3.3;
function earth2(x = LINES.x0, y = rowY(56), r = LINES.w * 3959 / 252756) { earth.face(20 + S.time * 2, 12, .3); earth.light(-.55, .25, .55); earth.u.uExp.value = 1.25; earthAt(x, y, r); }
const Y2 = [...document.querySelectorAll('#y2 span')], yearsAt = n => Y2.forEach((e, i) => { const o = smooth(span(n, i * 10 + .3, i * 10 + 1.6)); if (e._o !== o) { e._o = o; e.style.opacity = o; } });   // a decade gets its name when its line is there
function shot2(o = {}) {
  const m = L2.mat.uniforms; m.uN.value = o.n ?? 56; yearsAt(m.uN.value); m.uGold.value = o.gold ?? 1; m.uBright.value = o.bright ?? 1; m.uZoom.value.set(LINES.x1, rowY(56), o.zoom ?? 1, 1); m.uPan.value.set(0, o.pan || 0); m.uLine.value = o.line || 0; m.uFlat.value = o.flat || 0;
  const y = S.user.yr; m.uHi.value = o.plain || y == null || y >= 2026 ? -9 : y - 1970; if (!o.noEarth) earth2(LINES.x0, rowY(o.top ?? 56)); flatLayer(L2); if (!o.noEarth) drawEarth();
}
function shot3(o = {}) {
  const u = cabin.u, k = o.k ?? 1, ph = S.time * .17 - 17.35 + (S.user.rot || 0) * 1.6, c = cabin.cam, z = o.zoom || 0;
  const pxs = mix(0, 4.5 * Math.sin(ph), k), pys = mix(.5, .15 + .55 * Math.cos(ph * .7), k); u.uPatch.value.set(pxs, pys, mix(9, 1.55, k), mix(.52, 2.15, k)); u.uRot.value = .22 * Math.sin(ph * .5 + 1) * k; u.uE.value = .62; u.uAmb.value = o.amb ?? 1; u.uSunI.value = o.sun ?? 1;
  const hx = 2.42 + .10 * Math.sin(S.time * .31), hy = -.38 + .09 * Math.sin(S.time * .43 + 1); u.uHel.value.set(hx, hy, 2.5, .8); cabin.helmet.position.set(hx, hy, 2.5); cabin.helmet.scale.setScalar(.8);
  cabin.hu.uM.value.setFromMatrix4(cabin.m4.makeRotationFromEuler(cabin.e.set(.06 + .08 * Math.sin(S.time * .23), -.30 + .16 * Math.sin(S.time * .19), .16 + .05 * Math.sin(S.time * .27))).transpose());
  c.position.set(mix(S.px * .5, hx, z), mix(.42 - S.py * .22, hy, z), mix(9.2, 3.45, z)); c.lookAt(mix(S.px * .12, hx, z), mix(.42, hy, z), 0); c.updateMatrixWorld();
  cabin.hu.uMixV.value = o.mixv || 0; cabin.hu.uGold.value = o.gold ?? 1; cabin.hu.uBulge.value = o.bulge ?? 1; cabin.hu.uView.value = o.view || null; cabin.hu.uRes.value.set(post.rt.width, post.rt.height);
  layer(cabin.scene, c, true);
}
const RE = 3959, milesOf = d => 252756 * Math.pow(20000 / 252756, d);
function shot4(o = {}) { // o.pan: the edge of the moon runs over the picture
  const u = moon.u, pan = o.pan || 0, d = (S.user.d || 0) * (1 - smooth(span(pan, 0, .7))), br = Math.sin(S.time * .21 + 1.1);
  cam.fov = 37.2; cam.updateProjectionMatrix(); cam.position.set(0, 420, 0);
  cam.rotation.set((-14.5 + 66 * d + (o.pre || 0) * 5 - pan * 26 + S.py * .8) * DEG, (6 - S.px * 1.4) * DEG, (-64 + br * .5 - (o.pre || 0) * 6) * DEG, 'YXZ'); cam.updateMatrixWorld();
  u.uEye.value.copy(cam.position); u.uSun.value.copy(SUN4); u.uCliff.value.set(-1e4, 0, 1, 0); u.uPlate.value.w = 0; u.uAmp.value.set(1.5, 1, 1); u.uOff.value.set(900, 5200); u.uR.value = 5200; u.uCurve.value = .55; u.uMare.value = 0; u.uGrid.value.set(.95, mix(300, 100, pan), 3600, moon.cols); u.uHead.value = -cam.rotation.y; u.uNarrow.value = 1;
  u.uE.value = .075 + .010 * Math.sin(S.time * .17) - (o.dark || 0) * .6; u.uFloor.value = 0; u.uGain.value = 1.5; u.uPow.value = 1.3; u.uFill.value = .22 * (o.fill ?? 1); u.uEarth.value.set(-.2, .45, -.85).normalize();
  if (o.band) { const w = ST.mat.uniforms; w.uBright.value = 1.5 * o.band; w.uBand.value = 1; w.uClr.value = 0; w.uShift.value.set(S.time * 1.2, 0); flatLayer(ST); }
  const r = 2041 * Math.tan(Math.asin(RE / milesOf(d))), g = smooth(d); let x = mix(764, 958, g), y = mix(350, 338, g) + br * 3;
  x += (o.ex || 0); earth.face(-20 + S.time * .4, 16, -.4); earthSun(SUN4, .075, Q4); earth.u.uExp.value = 1.9; earth.u.uNight.value = mix(1, 2, g); earthAt(x, y, r * (o.er ?? 1)); drawEarth(); if (d < .55) drawMoon();
}
const D5 = [640, 346, 236], D6 = [640, 2160, 1510];
function ridge6(up, glow, day) {
  const u = moon.u; cam.fov = 26; cam.updateProjectionMatrix(); cam.position.set(0, 300, 0); cam.rotation.set((-11.9 + up / 27) * DEG, 0, 0, 'YXZ'); cam.updateMatrixWorld();
  u.uEye.value.copy(cam.position); u.uSun.value.copy(SUN4); u.uCliff.value.set(-1e4, 0, 1, 0); u.uPlate.value.w = 0; u.uAmp.value.set(1.2, 1.5, 1); u.uOff.value.set(3300, 1400); u.uR.value = 7000; u.uMare.value = 0; u.uGrid.value.set(.44, 520, 3400, moon.cols); u.uHead.value = 0; u.uNarrow.value = 1;
  u.uE.value = -1; u.uFloor.value = 0; u.uFill.value = .85 * glow * mix(.80, 1.25, smooth(day)); u.uEarth.value.set(.45, .62, -.64).normalize(); drawMoon();
}
function shot56(q, o = {}) { // q: 0 behind the moon, 1 the earth is up
  const R = mix(D5[2], D6[2], easeInOut(q, 2)), top = mix(D5[1] - D5[2], D6[1] - D6[2], smooth(span(q, 0, .8))) + (o.up || 0), cx = mix(D5[0], D6[0], q) + (o.dx || 0), m = DI.mat.uniforms;
  ST.mat.uniforms.uClear.value.set(300, 300, 420, 330); ST.mat.uniforms.uClr.value = smooth(span(q, .25, 1));
  ST.mat.uniforms.uBright.value = mix(1.5, .32, q) * (o.stars ?? 1); ST.mat.uniforms.uBand.value = 1 - smooth(span(q, .05, .8)); ST.mat.uniforms.uShift.value.set(S.time * 1.2 + q * 90 - (o.dx || 0) * .25, -(o.up || 0)); flatLayer(ST);
  const day = S.user.day || 0, e = o.e ?? smoother(span(q, .30, 1)); const ex = 905, ey = mix(790, 336, e) + (o.fly || 0) + 4 * Math.sin(S.time * .23) * q;
  if (q > .2) { earth.face(100 + S.time * .8, 18, .25); const a = Math.atan2(SUN4.x, SUN4.y) + clamp(day) * 1.95; earth.light(Math.sin(a), mix(.10, .28, clamp(day)), Math.cos(a)); earth.u.uExp.value = 1.5; earth.u.uNight.value = 1.7; earthAt(ex, ey, 236); drawEarth(); }
  if (o.disc) m.uDisc.value.set(...o.disc, 9); else m.uDisc.value.set(cx, top + R, R, 9); m.uTorn.value = mix(0, 26, smooth(span(q, .1, .5))); m.uGlow.value.set(0, 0, 0); m.uGp.value.set(ex, ey + 150); m.uRim.value = o.rim || 0; flatLayer(DI); if (q > .12 && (o.glow ?? 1) > 0) ridge6(o.up || 0, smooth(span(q, .34, .95)) * (o.glow ?? 1), day);
  const gt = Math.pow(Math.max(0, 1 - Math.abs(q - (o.gq ?? .43)) / .10), 1.4); post.u.uGlint.value.set((ex - 112) / 640 - 1, 1 - 474 / 360, gt); if (gt < .01) { const w = smooth(span(silence(), 420, 0)) * (1 - span(q, 0, .2)); post.u.uGlint.value.set(1150 / 640 - 1, 1 - 340 / 360, w * (.42 + .06 * Math.sin(S.time * 1.3))); }
}
function shot7(q, o = {}) { // q: 0 the camera still looks at the horizon, 1 it has found the crater; o.top: straight down
  const u = moon.u, dawn = S.user.dawn ?? .24, tp = o.back || 0, b = Math.sin(S.time * .2);
  const P = [-118, 300, 520], Q = [-128, 440, 800]; cam.fov = 37.2; cam.updateProjectionMatrix(); cam.position.set(...lerpPose(P, Q, tp)); cam.position.x += b * 5 + S.px * 16 * (1 - tp);
  cam.rotation.set(mix(mix(-16, -27.5, q), -25.5, tp) * DEG, -S.px * 1.5 * (1 - tp) * DEG, 0, 'YXZ'); cam.updateMatrixWorld();
  u.uEye.value.copy(cam.position); u.uSun.value.copy(SUN7); u.uCliff.value.set(-1e4, 0, 1, 0); u.tp.value = T.p7; u.uPlate.value.set(0, 0, 1, 1); u.uScale.value.w = 900; u.uAmp.value.set(.55, .75, .8); u.uOff.value.set(2310, 940); u.uR.value = 3200; u.uCurve.value = 1; u.uMare.value = 0; u.uGrid.value.set(.80, 200, 3200, moon.cols); u.uNarrow.value = 1; u.uHead.value = -cam.rotation.y;
  u.uE.value = mix(-.30, mix(mix(-.075, .47, dawn), .62, o.noon || 0) + .006 * Math.sin(S.time * .23), smooth(o.sun ?? q)); u.uFloor.value = 0; u.uGain.value = 1.55 * (o.gain ?? 1); u.uPow.value = 1.15; u.uFill.value = .13 * (o.gain ?? 1) * (o.fill ?? 1); u.uEarth.value.set(.3, .6, .6).normalize(); drawMoon();
}
function shot8(o = {}) {
  const m = FI.mat.uniforms, f = o.fall ?? (S.user.fall || 0); m.uIn.value = o.in ?? 1; m.uBurn.value = o.burn ?? 1 - smooth(span(f, .10, .62)); m.uSea.value = o.sea ?? smooth(span(f, .30, .80)); m.uS.value = o.s ?? mix(3.6, 1, smooth(span(f, .4, 1))); m.uUp.value = o.up || 0; m.uPart.value = o.part ?? 1 - smooth(span(f, .42, .84));
  m.uWord.value = (o.word ?? 1) * (1 - smooth(span(f, .12, .52))); m.uRing.value = o.ring || 0; m.uRingR.value = o.rr || 150; m.uOver.value = o.over ?? 1; const c = o.c || [300, 496]; m.uC.value.set(...c); m.uAng.value.x = -.36 + .02 * Math.sin(S.time * .7);
  flatLayer(FI);
}
function shot9(o = {}) {
  ST.mat.uniforms.uClear.value.set(960, 350, 490, 500); ST.mat.uniforms.uClr.value = 1; ST.mat.uniforms.uBright.value = .5 * (o.stars ?? 1); ST.mat.uniforms.uBand.value = 0; ST.mat.uniforms.uShift.value.set(S.time * .8, 0); flatLayer(ST);
  const lon = 101 - (S.user.lon || 0) * 57.3, r = o.r ?? 408; earth.face(lon + (o.spin || 0) + 6 * Math.sin(S.time * .05), 22 - (S.user.lat || 0) * 40, .10); { const dy = o.day || 0; earth.light(mix(.80, .25, dy), mix(.46, .35, dy), mix(-.34, .9, dy)); }; earth.u.uExp.value = 1.4; earth.u.uNight.value = 2.1; earth.u.uCl.value = S.time * .0003; earthAt(mix(640, 262, o.k ?? 1), mix(360, 520, o.k ?? 1), r); drawEarth();
}

/* ---------- editing: from a to b, T seconds in, D long. T = 0 is page a at rest, T = D is page b at rest ---------- */
const CUT = {
  '1>2'(t, D) { // the sun goes down; the last light along the skyline is pulled straight and becomes the line of 1970
    const q = smoother(span(t, .05, 1.35)), dk = smooth(span(t, 0, .80)), fl = easeInOut(span(t, .46, 1.02), 2.6), tn = 1.02;
    const n = t < tn ? 0 : t < tn + .40 ? 1 + (t - tn) / .08 : Math.min(57, 6 + 51 * Math.pow((t - tn - .40) / .50, 1.6)), g = easeInOut(span(t, .15, 1.02), 2.6), top = clamp(n - 1, 0, 56), gold = easeInOut(span(t, 1.88, 2.55), 3);
    if (t < 1.02) { shot1(99, q, { dark: dk, late: t > .4, gone: t > .92, moveEarth: e => { const o = [LINES.x0, rowY(0), LINES.w * 3959 / 252756]; for (let i = 0; i < 3; i++) e[i] = mix(e[i], o[i], g); e[1] -= Math.sin(g * Math.PI) * 46; if (g > 0) earth.light(mix(-.76, -.55, g), mix(.46, .25, g), mix(-.47, .55, g)); } }); skyline(); shot2({ n: 0, gold: 0, plain: true, noEarth: true, flat: fl, line: smooth(span(t, .22, .50)) }); }
    else shot2({ n, gold, plain: t < D - .01, top, line: 0 });
    bars(smooth(span(t, 0, .50))); post.u.uFoot.value *= 1 - smooth(span(t, 0, .50)); post.u.uSunP.value.z = 0;
  },
  '2>3'(t, D) {
    const z = Math.pow(75, easeIn(span(t, .1, 1.15), 1.7)), k = smoother(span(t, 1.25, D)), c = 1.0;
    if (t > c) shot3({ k, amb: smooth(span(t, 1.2, D)), sun: smooth(span(t, c, 1.25)) });
    if (t < 1.35) shot2({ zoom: z, pan: 44 * smooth(span(t, .1, 1.0)), bright: 1 - smooth(span(t, 1.05, 1.35)), noEarth: t > .5 });
  },
  '3>4'(t, D) {
    const z = easeInOut(span(t, .0, 1.5), 3), pre = 1 - smoother(span(t, .5, D));
    if (t < 1.5) { post.target(rt2); shot4({ pre }); post.target(post.rt); shot3({ zoom: z, mixv: smooth(span(t, .05, .68)), gold: 1 - smooth(span(t, .8, 1.5)), bulge: 1 - smooth(span(t, .8, 1.5)), view: rt2.texture }); }
    else shot4({ pre });
  },
  '4>5'(t, D) { // the sun leaves the ground, the stars come out, and the black edge turns out to be the edge of a small black moon
    const c = 1.15, band = smooth(span(t, .30, 1.35));
    if (t < c) shot4({ pan: easeInOut(span(t, 0, 1.6), 2), dark: smooth(span(t, .25, 1.1)) * .6, fill: 1 - smooth(span(t, .5, c)), band });
    else { const k = easeInOut(span(t, c, D), 2.2), R = 2400 * Math.pow(D5[2] / 2400, k), a = mix(.367, 0, k), x = mix(355, D5[0] - D5[2], k); shot56(0, { stars: band, disc: [x + R * Math.cos(a), 346 + R * Math.sin(a), R] }); }
  },
  '5>6'(t, D) { shot56(1 - Math.pow(1 - span(t, 0, D), 1.45)); },
  '6>7'(t, D) { const q = easeInOut(span(t, 0, 1.9), 2.4); const up = -q * 190, fly = -easeIn(span(t, 0, 1.85), 2.4) * 640; if (t < 1.88) shot56(1, { up, fly, stars: 1 - smooth(span(t, .3, 1.7)), glow: 1 - smooth(span(t, .15, .8)) }); if (t > .02) shot7(q, { sun: span(t, .22, D), fill: smooth(span(t, .6, 1.4)) }); post.u.uGlint.value.z = 0; },
  '7>8'(t, D) { // the sun fills the crater, we step back and leave it in peace. Far from it, in the black sky, a spark
    const b = easeInOut(span(t, 0, 1.45), 2), k = easeInOut(span(t, .92, D - .35), 2.4);
    if (t < 1.42) shot7(1, { back: b, noon: smooth(span(t, .0, .85)), gain: 1 - smooth(span(t, .78, 1.42)) });
    if (t > .82) shot8({ over: -1, in: smooth(span(t, 1.12, 2.05)), word: smooth(span(t, 1.62, D - .3)), ring: smooth(span(t, .84, 1.12)) * (1 - smooth(span(t, 1.45, 2.05))), rr: mix(4, 104, easeInOut(span(t, .9, 1.9), 2)), c: [mix(1120, 300, k), mix(150, 496, k)], fall: mix(0, S.user.fall || 0, smooth(span(t, D - .8, D))) });
    post.u.uTear.value = Math.pow(Math.max(0, Math.sin(Math.PI * span(t, 1.18, D - .58))), .8); bars(1);
  },
  '8>9'(t, D) { // one move: away from the water, up through two sheets of cloud, until the sea is the sea of a planet
    const f0 = S.user.fall || 0, up = span(t, .40, 1.32), a = 2.65 * Math.pow(up, 1.9), k = span(t, 1.02, D - .3), z = 1 - easeOut(k, 2.5);
    if (t > .98) shot9({ r: 408 * Math.exp(2.15 * z), k: 1 - z, spin: 104 * easeInOut(1 - k, 1.6), stars: smooth(k), day: 1 - smooth(span(k, .12, .95)) });
    if (t < 1.32) shot8({ burn: (1 - smooth(span(f0, .10, .62))) * (1 - smooth(span(t, .04, .50))), sea: Math.max(smooth(span(f0, .30, .80)), smooth(span(t, .06, .42))), s: mix(mix(3.6, 1, smooth(span(f0, .4, 1))), 1, smooth(span(t, 0, .45))) * Math.exp(a), part: (1 - smooth(span(f0, .42, .84))) * (1 - smooth(span(t, .1, .55))), up, word: 1 - smooth(span(t, 0, .34)), fall: f0, over: 1 - smooth(span(t, 1.0, 1.30)) });
    post.u.uWhite.value = Math.max(0, 1 - Math.abs(t - 1.12) / .16) ** 1.5 * .08; const w = 1 - smooth(span(t, 1.45, 2.4)); bars(OPEN9 ? w : 1);
  }
};
const OPEN9 = true;
const REST = { 1: () => shot1(99), 2: () => shot2(), 3: () => shot3(), 4: () => shot4(), 5: () => shot56(0), 6: () => shot56(1), 7: () => shot7(1), 8: () => shot8(), 9: () => { shot9(); if (OPEN9) bars(0); } };

/* ---------- words light up like ground at dawn: letter by letter, from the side the sun is on ---------- */
function prepText() {
  document.querySelectorAll('section').forEach(s => {
    const n = +s.dataset.scene, list = []; s.querySelectorAll('p,h2,#k4,#y2').forEach((e, i) => { if (e.id === 'k4' || e.querySelector('button') || e.id === 'c5' || e.id === 'n2b' || e.id === 'a4' || e.id === 'd4') list.push({ e, whole: true, i }); else if (e.matches('.sub,.big,#q6,#h7,#q9,#t7')) list.push({ e, cs: split(e), i }); else list.push({ e, whole: true, i }); }); txt[n] = list;
  });
}
const ORDER = { 1: 0, 2: 0, 3: 1, 4: 0, 5: 2, 6: 1, 7: 0, 8: 1, 9: 0 };
function words(n, t, out) { // t: seconds since the words may start (in) or have to go (out); null: at rest
  for (const w of txt[n] || []) {
    if (n === 2 && t != null && !out && (w.e.id === 'y2' || w.e.id === 'n2b')) { set(w.e, w.e.id === 'y2' ? 1 : smooth(span(L2.mat.uniforms.uN.value, .5, 2.5)), 0); continue; }
    if (w.whole) { const u = t == null ? 1 : out ? 1 - smooth(w.e.id === 'c5' ? span(t, .4, .95) : span(t, 0, .35)) : smooth(span(t, .15 + w.i * .07, .6 + w.i * .07)); set(w.e, u, 0); continue; }
    const N = w.cs.length; w.cs.forEach((c, j) => { const o = ORDER[n] === 1 ? N - 1 - j : ORDER[n] === 2 ? Math.abs(j - N / 2) : j, d = o / N * (out ? .28 : .5) + (out ? 0 : w.i * .06); const u = t == null ? 1 : out ? 1 - smooth(span(t, d, d + .2)) : smooth(span(t, d, d + .3)); set(c, u, n === 8 && t != null ? (out ? 1 : -1) * (1 - u) * 26 : 0); });
  }
}
function set(e, o, x) { o = Math.round(o * 500) / 500; if (e._o !== o) { e._o = o; e.style.opacity = o; } const s = x ? `translateX(${x.toFixed(1)}px)` : ''; if (e._x !== s) { e._x = s; e.style.transform = s; } }

/* ---------- numbers and hands ---------- */
let c5 = null, c5t = '';
const silence = () => S.user.q0 == null ? 2400 : clamp(2400 - S.user.qa - (S.time - S.user.q0) * (S.user.fast ? 60 : 1), 0, 2400);
const kmOf = mi => { const k = Math.round(mi * 1.609344 / 100) * 100, m = Math.floor(k / 1e4), r = k % 1e4; return `${m}만 ${r ? r.toLocaleString('en-US') : ''}`.trim() + 'km'; };
function hud() {
  const y = S.user.yr ?? 1970, yy = String(y); if ($('#yr').textContent !== yy) { $('#yr').textContent = yy; $('#yt').textContent = y >= 2026 ? '아르테미스 2호, 252,756마일' : y === 1970 ? '아폴로 13호, 248,655마일' : `${y - 1970}년째 그대로, 248,655마일`; $('#n2b').style.color = y >= 2026 ? '#D9A64E' : ''; }
  const d = S.user.d || 0, mi = milesOf(d), m = d < .002 ? '252,756' : (Math.round(mi / 100) * 100).toLocaleString('en-US'); if ($('#mi').textContent !== m) { $('#mi').textContent = m; } const deg = 2 * Math.asin(RE / mi) / DEG, a = d < .002 ? '겉보기 지름 약 1.8도. 팔을 뻗어 본 엄지손톱만 하다.' : `겉보기 지름 약 ${deg.toFixed(1)}도. 가장 먼 곳에서 본 지구의 ${(deg / 1.795).toFixed(1)}배.`; if ($('#a4')._t !== a) { $('#a4')._t = a; $('#a4').textContent = a; } const km = d < .002 ? '약 40만 6,800km' : '약 ' + kmOf(mi); if ($('#km')._t !== km) { $('#km')._t = km; $('#km').textContent = km; } $('#kn').style.transform = `translateX(${((1 - d) * 380).toFixed(1)}px)`;
  const left = silence(), s = Math.ceil(left - 1e-6), str = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  if (str !== c5t) { c5t = str; const el = $('#c5'); if (!c5) { el.innerHTML = '<span></span><span></span><span class="c">:</span><span></span><span></span>'; c5 = [...el.children]; } [...str].forEach((ch, i) => { if (c5[i].textContent !== ch) c5[i].textContent = ch; }); el.setAttribute('aria-label', '남은 침묵 ' + str); }
  const bt = S.user.q0 != null && left <= 0 ? '다시 이어집니다. 다음 장으로' : S.user.fast ? '진짜 속도로' : '40분을 40초로'; if ($('#b5').textContent !== bt) $('#b5').textContent = bt;
  const f = S.user.fall || 0; const h8 = f > .6 ? '위로 끌면 다시 불 속으로' : '아래로 끌면 바다까지 내려갑니다'; if ($('#g8').textContent !== h8) $('#g8').textContent = h8; const a8 = 1 - smooth(span(f, .3, .55)), b8 = smooth(span(f, .74, .92)); set($('#f8'), a8, 0); set($('#w8'), b8, 0); $('#w8').style.visibility = b8 > .01 ? 'inherit' : 'hidden'; $('#f8').style.visibility = a8 > .01 ? 'inherit' : 'hidden';
}
function hands() {
  let g = null; const st = () => window.__stage.S; const near = (x, a, b) => x >= a && x <= b;
  const sx = e => (e.clientX - (innerWidth - 1280 * S.scale) / 2) / S.scale, sy = e => (e.clientY - (innerHeight - 720 * S.scale) / 2) / S.scale;
  addEventListener('pointerdown', e => { if (e.target.tagName === 'BUTTON') return; g = { x: sx(e), y: sy(e), n: S.scene, u: { ...S.user } }; if (S.scene === 4 && near(g.x, 40, 470) && near(g.y, 500, 580)) g.k = 1; move(e); });
  addEventListener('pointerup', () => { g = null; }); addEventListener('pointercancel', () => { g = null; });
  const move = e => {
    const x = sx(e), y = sy(e), n = S.scene; let ch = false; const put = (k, v) => { if (S.user[k] !== v) { S.user[k] = v; ch = true; } };
    if (n === 2 && near(y, rowY(56) - 8, LINES.y0 + 8)) put('yr', clamp(1970 + rowAt(y), 1970, 2026));
    if (g && g.n === n) {
      const dx = x - g.x, dy = y - g.y;
      if (n === 3) put('rot', (g.u.rot || 0) + dx / 420); if (n === 4) put('d', g.k ? clamp(1 - (x - 64) / 380) : clamp((g.u.d || 0) + dx * -.0022)); if (n === 6) put('day', clamp((g.u.day || 0) + dx / 460)); if (n === 7) put('dawn', clamp((g.u.dawn ?? .24) - dy / 380)); if (n === 8) put('fall', clamp((g.u.fall || 0) + dy / 360)); if (n === 9) { put('lon', (g.u.lon || 0) + dx / 400); put('lat', clamp((g.u.lat || 0) + dy / 400 * -1.4, -1.2, 1.6)); }
    }
    if (ch) S.touch();
  };
  addEventListener('pointermove', move);
  $('#b5').addEventListener('click', () => { const u = S.user, sp = u.fast ? 60 : 1; if (u.q0 == null) { u.q0 = S.time; u.qa = 0; } u.qa = clamp(u.qa + (S.time - u.q0) * sp, 0, 2400); if (u.qa >= 2400) { S.next(); return; } u.q0 = S.time; u.fast = !u.fast; S.touch(); });
}

S = createStage({
  slug: '28-artemis-2', total: 9, intro: 6.1, enter, user: { yr: null, rot: 0, d: 0, q0: null, qa: 0, fast: false, day: 0, dawn: .24, fall: 0, lon: 0, lat: 0 },
  async init(s) {
    S = s; gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.setClearColor(0, 1);
    const P = S.page, need = (...n) => !P || n.some(k => k === P || k === P - 1), t0 = performance.now(), tm = []; const lap = n => tm.push(n + ' ' + Math.round(performance.now() - t0));
    const blank = new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType); blank.needsUpdate = true;
    if (need(1, 4, 6, 7)) {
      T.a = tile(gl, { n: 1024, period: 4096, seed: 11, cover: .20, rmax: .075, relief: 34, cells: 5, fresh: .5, low: need(1) }); T.b = tile(gl, { n: 1024, period: 640, seed: 23, cover: .24, rmax: .055, relief: 3.2, cells: 5, rocks: 260, rockR: 3.2, tall: 1.1, fresh: .85 }); T.c = tile(gl, { n: 1024, period: 90, seed: 37, cover: .22, rmax: .05, relief: .5, cells: 6, rocks: 420, rockR: 6, tall: 1, fresh: .85 }); lap('tiles');
    }
    T.p1 = need(1) ? plate1() : blank; lap('number'); T.p7 = need(7) ? plate7() : blank; lap('crater');
    world = new THREE.Scene(); cam = new THREE.PerspectiveCamera(37, 16 / 9, .5, 12000); moon = new Moon([T.a || blank, T.b || blank, T.c || blank, T.p1]); world.add(moon.mesh);
    flat = new THREE.Scene(); if (P !== 8) { earth = new Earth(gl); flat.add(earth.mesh); } lap('earth');   // nothing of the earth is in the crater or in the fire
    flatCam = new THREE.OrthographicCamera(0, 1280, 720, 0, -10, 10);
    if (need(3)) cabin = new Cabin(gl); lap('cabin'); L2 = lines(); ST = stars(); DI = disc(); if (need(8)) FI = fire(); lap('fire');
    post = new Post(gl); rt2 = new THREE.WebGLRenderTarget(1280, 720, { type: THREE.HalfFloatType, samples: 4 });
    prepText(); show = sceneBlocks($('#stage')); document.querySelectorAll('#y2 span').forEach((e, i) => { e.style.top = (rowY(i * 10) - 8) + 'px'; }); hands(); console.info('bake ' + tm.join(', ')); window.__bake = tm;
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); if (post) { post.resize(S.res); rt2.setSize(post.rt.width, post.rt.height); } } },
  draw(s) {
    S = s; if (S.scene === 5 && S.settled && !S.still && S.active && S.user.q0 == null) { S.user.q0 = S.time; S.user.qa = 0; }
    show(S); hud(); const pu = post.u; pu.uTime.value = S.time; pu.uWhite.value = 0; pu.uTear.value = 0; pu.uFoot.value = 0; pu.uGlint.value.z = 0; pu.uSunP.value.z = 0; pu.uZoom.value.z = 0; bars(1); post.crop(false); post.target(post.rt); { const lo = Math.min(S.from, S.scene), wide = n => n === 1 || (n === 9 && OPEN9); post.crop(S.intro && !S.settled ? S.t > 2.27 && S.t < 4.2 : S.settled || !S.from ? !wide(S.scene) : !(wide(S.from) || wide(S.scene) || lo === 7)); } gl.setRenderTarget(post.rt);
    if (S.intro && !S.settled) { shot1(S.t); const t = S.t, a = [5.25, 5.35, 4.85, 5.25]; txt[1].forEach((w, i) => { const f = u => smooth(span(t, a[i] + u * .35, a[i] + .4 + u * .35)); if (w.whole) set(w.e, f(0), 0); else w.cs.forEach((c, j) => set(c, f(j / w.cs.length), 0)); }); }
    else if (!S.from || S.settled) { REST[S.scene](); words(S.scene, null); }
    else { const a = Math.min(S.from, S.scene), b = Math.max(S.from, S.scene), fwd = S.scene > S.from; if (b - a === 1) { const D = S.dur, t = fwd ? S.t : D - S.t; if (t <= 0) { REST[a](); if (b === 2) { L2.mat.uniforms.uN.value = 0; yearsAt(0); } } else CUT[a + '>' + b](t, D); words(a, t, true); words(b, Math.max(0, t - (D - (b > 7 ? .82 : b === 2 ? 1.6 : 1.15)) * (1)) * (b > 7 ? 1.4 : 1), false); } else { const k = S.p; REST[k < .5 ? S.from : S.scene](); pu.uFade.value = 1; words(S.from, S.t, true); words(S.scene, Math.max(0, S.t - (S.dur - 1.15)), false); post.u.uWhite.value = 0; pu.uFade.value = Math.abs(k * 2 - 1); } }
    if (!S.from || S.settled || Math.abs(S.from - S.scene) === 1) pu.uFade.value = 1;
    post.finish();
  }
});
