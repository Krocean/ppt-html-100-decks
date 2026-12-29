import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, easeOut, easeIn, easeInOut, mix, clamp, seeded, hash } from './stage.js';
import { THREE, U, F, C, Beads, layers, initWorld, resizeWorld, applyCam, render, lin, project, ray } from './world.js';
import * as Sea from './sea.js';
import { HEAPS } from './settled.js';
const { unpack, ahead } = Sea;
import { makeFloor, makeRoom, makeSlope, makePass, floor, room, slope, pass, fl, letterTexture, wordsTexture, Threads, Glyphs, underBeads } from './stagecraft.js';
const LETTER = 'AI가 만들 풍요가 언젠가 아무리 깊다 해도, 우리 삶에 더 뜻깊은 영향은 모두가 자기 목표를 이루도록 돕는 개인 초지능을 갖는 데서 올 것이다…';
const $ = s => document.querySelector(s), { sin, cos, PI, abs, hypot, max, min, exp, pow, sqrt, floor: fix } = Math;
const lerp3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
const roll = (dx, dz, r) => { const l = hypot(dx, dz) || 1e-6, a = l / r / 2; return [dz / l * sin(a), 0, -dx / l * sin(a), cos(a)]; };   // the turn of a ball that has rolled by dx, dz
let bl = .10, uop = 1, gly, show, heroes, beads, under, thr, TX = {}, S;

/* ---------- light: one mood per page ---------- */
const V = h => { const c = lin(h); return [c.x, c.y, c.z]; };
const nrm = a => { const l = hypot(...a); return a.map(v => v / l); };
const L = [0,
  { zen: V('#9C8CCB'), mid: V('#CDB9E4'), hor: V('#FFDCC4'), gnd: V('#5E4478'), haze: V('#EFD2D4'), sun: nrm([-.2, .175, -1]), sunc: [1.15, .62, .36], key: nrm([-.45, .62, .64]), keyc: [1, .97, 1], fog: [.0062, 26, 1.3, .9], aur: 1 },
  { zen: V('#B9A6DC'), mid: V('#D9C9EA'), hor: V('#FFE0C8'), gnd: V('#7D639A'), haze: V('#F3EAF1'), sun: nrm([.50, .46, -.74]), sunc: [1.1, .72, .48], key: nrm([-.4, .7, .5]), keyc: [.9, .88, .95], fog: [.001, 60, 1, .5], aur: 1 },
  { zen: V('#A9DCCF'), mid: V('#CFEBE3'), hor: V('#FBFEFA'), gnd: V('#5C8486'), haze: V('#F4FBF8'), sun: nrm([.46, .80, .18]), sunc: [1.05, .92, .72], key: nrm([-.5, .7, .55]), keyc: [1.05, 1.05, 1], fog: [.012, 24, 1.2, .95], aur: .2, fl: [.93, .97, .95, 1] },
  { zen: V('#F2B79A'), mid: V('#FFD3B4'), hor: V('#FFF0D8'), gnd: V('#9A5F66'), haze: V('#FFEAD2'), sun: nrm([.5, .62, .35]), sunc: [.95, .58, .34], key: nrm([-.42, .72, .56]), keyc: [1, .94, .90], fog: [.012, 24, 1.2, .95], aur: .32, fl: [.95, .83, .78, 0] },
  { zen: V('#1d1230'), mid: V('#3a2758'), hor: V('#4c2f58'), gnd: V('#0f0818'), haze: V('#24163a'), sun: nrm([-.5, .7, -.4]), sunc: [.10, .08, .16], key: nrm([-.42, .72, .56]), keyc: [.30, .26, .42], fog: [.012, 26, 1.2, .9], aur: .6 },
  { zen: V('#A996D2'), mid: V('#C2ADDD'), hor: V('#F5CDB9'), gnd: V('#46305F'), haze: V('#D5BAD2'), sun: nrm([.18, .30, -1]), sunc: [1.1, .62, .36], key: nrm([-.45, .66, .60]), keyc: [.95, .92, 1], fog: [.010, 26, 1.2, .9], aur: .8 },
  { zen: V('#A9CFE0'), mid: V('#D3E3EA'), hor: V('#FFE9D4'), gnd: V('#7A5D86'), haze: V('#F8EBE4'), sun: nrm([-.55, .62, -.30]), sunc: [1.0, .68, .44], key: nrm([-.42, .70, .58]), keyc: [1, .98, 1], fog: [.010, 34, 1.2, .95], aur: .7 },
  { zen: V('#2E3350'), mid: V('#59597A'), hor: V('#C98F86'), gnd: V('#1E1A30'), haze: V('#8E6C78'), sun: nrm([.4, .8, .2]), sunc: [.50, .44, .56], key: nrm([-.42, .70, .58]), keyc: [1.05, 1.08, 1.2], fog: [.012, 40, 1.3, .9], aur: .55, fl: [.26, .22, .38, 0] },
  { zen: V('#E6EEF0'), mid: V('#F5F1F1'), hor: V('#FFF6EA'), gnd: V('#A79BB0'), haze: V('#FBF7F2'), sun: nrm([-.5, .62, .3]), sunc: [.52, .46, .40], key: nrm([-.42, .72, .56]), keyc: [1, 1, 1], fog: [.016, 16, 1.2, .97], aur: .22, fl: [.97, .97, .97, 0] }
];
const FL0 = [.90, .84, .91, 0];
function light(a, b = a, w = 0) {
  const A = L[a], B = L[b], v = (u, k) => u.value.set(mix(A[k][0], B[k][0], w), mix(A[k][1], B[k][1], w), mix(A[k][2], B[k][2], w));
  v(U.uZen, 'zen'); v(U.uMid, 'mid'); v(U.uHor, 'hor'); v(U.uGnd, 'gnd'); v(U.uHaze, 'haze'); v(U.uSun, 'sun').normalize(); v(U.uSunC, 'sunc'); v(U.uKey, 'key').normalize(); v(U.uKeyC, 'keyc'); U.uFog.value.set(...A.fog.map((x, i) => mix(x, B.fog[i], w))); U.uAur.value = mix(A.aur, B.aur, w); const fa = A.fl || FL0, fb = B.fl || FL0; fl.uFl.value.set(mix(fa[0], fb[0], w), mix(fa[1], fb[1], w), mix(fa[2], fb[2], w)); fl.uCrisp.value = mix(fa[3], fb[3], w);
}

/* ---------- cameras: [px,py,pz, tx,ty,tz, fov, roll] ---------- */
const CAM = [0,
  () => [S.px * .55, 2.35 - S.py * .22, 0, 0, 8.74, -46, 38, 0],
  () => [0, 100, 3.4, S.px * 1.2, 99.3 - S.py * .9, -10, 66, 0],
  () => [S.px * .9, 1.5 - S.py * .35, 17, .8, 4.35, 0, 40, 0],
  () => [S.px * .7, 3 - S.py * .3, 16, 0, 3.4, 0, 38, 0],
  () => [.6 + S.px * .8, 15.4 - S.py * .5, 10.2, .6, 0, -2.75, 50, -.12],
  () => [-1.4 + S.px * .9, 3.6 - S.py * .3, 15, .7, 4.0, -8, 42, 0],
  () => [S.px * 1.2, 5.0 - S.py * .6, 26, 1.0, 5.4, 0, 40, 0],
  () => [0, 6 - S.py * .3, 20, 0, 5.2, 0, 40, 0],
  () => [S.px * .5, 2.1 - S.py * .25, 13, 0, 2.55, 0, 36, 0]
];
const setCam = c => { C.p.set(c[0], c[1], c[2]); C.t.set(c[3], c[4], c[5]); C.fov = c[6]; C.roll = c[7]; applyCam(); };
const mixCam = (a, b, u, lift = 0) => { const c = a.map((v, i) => mix(v, b[i], u)); c[1] += lift * 4 * u * (1 - u); return c; };

/* ---------- pearls that stand alone; they also throw shadows and reflections on the floor ---------- */
let hn = 0;
function hero(x, y, z, r, o = {}) { heroes.put(x, y, z, r, o); if (!o.free && hn < 16 && r > .02) { fl.uH.value[hn].set(x, y, z, r); fl.uHk.value[hn] = o.k || 0; hn++; } }
const bump = (q, c, w) => exp(-(((q - c) / w) ** 2));
const veil = (a, r = 1, g = .95, b = .94) => { F.uFade.value = clamp(a); F.uFadeC.value.set(r, g, b); };

/* ==================== 1. the sea ==================== */
const BIG = [[4.36, 0, -9.6, 2.2, 16, 0], [-5.4, 0, -11.5, 1.05, 3, 0], [-1.7, 0, -8.2, .78, 2, 0], [1.2, 0, -13.5, .95, 13, 0], [-9.5, 0, -19, 1.35, 8, 0], [9.8, 0, -20, 1.2, 7, 1], [-3.6, 0, -21, .9, 6, 1], [3.4, 0, -25, 1.1, 5, 0], [15, 0, -31, 1.7, 1, 0], [-16, 0, -33, 1.2, 9, 0], [-22, 0, -52, 2.4, 10, 0], [27, 0, -60, 3.4, 12, 0], [8, 0, -36, 1.0, 4, 0]];
const FLY = (() => { const R = seeded(23), o = []; for (let i = 0; i < 34; i++) { const a = i * 2.399 + .4, z = -6 - R() * 15 - (i % 3) * 4, d = -z, q = .16 + .42 * sqrt((i + .5) / 34); o.push({ x: cos(a) * d * q * 1.25, y: 11.5 + sin(a) * d * q * .62, z, r: .5 + R() * .75, at: .56 + R() * .06, im: (i * 7 + ((i / 15) | 0) * 4 + 3) % 15, w: 1 + R() * 3 }); } return o; })();
const tau = t => { if (t <= 0) return 0; if (t < .32) return .44 * easeOut(t / .32, 2.2); if (t < 1.2) return .44 + .16 * ((t - .32) / .88); return .60 + .1818 * (t - 1.2) + 3.1 * pow(t - 1.2, 2); };
const bigY = i => { const g = BIG[i]; return g[3] + Sea.wave(g[0], g[2], S.time) * .8 - g[3] * .12; };
function sea(t, cam) {
  bl = t < 60 ? mix(.10, .03, smooth(span(t, 3.6, 5.2))) : .03;                    // less veil, or the black letters go brown in front of the sun
  const B0 = 2.75, b = smoother(span(t, 3.6, 5.6)); light(1);
  if (cam) setCam(cam);
  else if (t < 60) {
    const a = smoother(span(t, .15, 1.95)), z1 = mix(-27.5, 0, a), y1 = mix(16.5, 11.5, a), x1 = mix(.6, 0, a), dr = smooth(span(t, 2.7, 4.2)) * (1 - b), e = CAM[1]();
    setCam([x1 + dr * 1.6 + e[0] * b, mix(y1, e[1], b), z1 * (1 - b) + dr * -3, mix(1.2, 0, a), mix(mix(16.5, 14, a), e[4], b), -46, 38, mix(.32, 0, a) + dr * -.05]);
  } else setCam(CAM[1]());
  const q = Sea.blobU; Sea.blob.on = t < B0 + .06;
  if (Sea.blob.on) {
    const R = 12, tr = span(t, 1.75, 2.1), sh = sin(t * 58) * .10 * tr, sa = easeInOut(span(t, 1.98, 2.42), 2.6), sb = easeInOut(span(t, 2.26, 2.60), 2.4), sc = easeInOut(span(t, 2.44, 2.74), 2.2), k = mix(1.5, .5, sc);
    const r = R * pow(2, -(sa + sb + sc) / 3), cor = k * Math.log(2) * (3 - smooth(sa * 1.4) - smooth(sb * 1.4) - smooth(sc * 1.4));
    for (let i = 0; i < 8; i++) { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1, sz = i & 4 ? 1 : -1, w = .12 * sin(t * 9 + i * 2) * sa; q.uB.value[i].set(Sea.O[0] + sx * sa * 10.4 + sz * sc * 3.4 + sy * sb * 1.5 + sh * 3 * sx, Sea.O[1] + sy * sb * 7.2 + sx * sa * 1.6 * (1 - sb * .5) + sz * sc * 2.2 + w, Sea.O[2] + sz * sc * 7.2, r - cor + sh * sx); }
    q.uK.value = k; q.uBound.value = R + 1 + sa * 9 + sb * 3 + sc * 4; q.uDet.value = 1.45; q.uFl.value = 2.2 * (1 - exp(-t * 1.1));
  }
  Sea.sky.on = true; Sea.sky.u.uMir.value = 1 - smooth(span(t, 3.9, 4.5));
  const ta = tau(t - B0), su = Sea.seaU; su.uTau.value = ta; Sea.sea.on = t >= B0; Sea.letters.on = t > 4.2; su.uLt.value = t < 60 ? t - 4.35 : 1e3; su.uShade.value = smoother(span(t, 4.9, 6.2));
  const d = ray(S.px * 640 + 640, S.py * 360 + 360); su.uPt.value.z = 0;
  if (d.y < -.012 && !cam) { const k = C.p.y / -d.y; su.uPt.value.set(C.p.x + d.x * k, C.p.z + d.z * k, b * smooth(span(150, 40, k)) * smooth(span(-d.y, .012, .03)), clamp(k * .085, .5, 5)); }
  if (t >= B0) BIG.forEach((g, i) => {
    let [x, , z, r, im, k] = g, y = bigY(i), qx = sin(S.time * .13 + i) * .12;
    const T0 = .9 + hypot(x, z + 46) * .011 + i * .02, s = clamp(ta / T0); if (s < 1) { const e = 1 - pow(1 - s, 1.35), h = 12; x = mix(0, x, e); z = mix(-46, z, e); y = mix(15, y, s) + h * 2 * s * (1 - s); qx += (1 - s) * 5; } else if (ta < 40) { const u = (ta - T0) * 2.6, n = fix(u / PI); if (n < 3) y += abs(sin(u)) * 1.1 * exp(-n * 1.3); }
    if (!i) im += .99 * smooth(span(t, 6.15, 6.95));   // the letters stand, then the great pearl has them too, upside down
    heroes.put(x, y, z, r, { im, ia: k ? .0 : 1, k: k ? .95 : 0, rn: i * .173 + .05, ao: s < 1 ? .3 : 1, q: [sin(qx), 0, 0, cos(qx)] });
  });
  if (t >= B0 && ta < 2.6) FLY.forEach((f, i) => { const s = ta / f.at, x = mix(0, f.x, s), y = mix(15, f.y, s) + 5 * s * (1 - s), z = mix(-46, f.z, pow(s, .8)), a = ta * f.w + i; if (z < 3 && s < 3) heroes.put(x, y, z, f.r, { im: f.im, ia: 1, rn: i * .31, ao: .25, q: [sin(a) * .6, sin(a) * .8, 0, cos(a)] }); });
  F.uVig.value = .22; const f = t < 60 ? bump(t, B0 + .03, .09) * .32 : 0; if (f > .003) veil(f, 1, .93, .9);
}

/* ==================== 2. inside a pearl ==================== */
const DUST = (() => { const R = seeded(77); return Array.from({ length: 34 }, (_, i) => ({ a: R() * 6.28, y: (R() - .06) * 6, d: 3.6 + R() * 5.4, r: .05 + R() * R() * .34, w: .03 + R() * .05, im: fix(R() * 15), rn: R() })).concat([{ a: -.22, y: -.74, d: 1.64, r: .40, w: 0, im: 3, rn: .4 }, { a: -.76, y: -.42, d: 2.2, r: .30, w: 0, im: 9, rn: .1 }]); })();
const order = (l, o) => { if (l.order !== o) { l.order = o; layers.sort((a, b) => a.order - b.order); } };
const rot2 = () => S.time * .05 + S.px * .35 + S.user.turn - 4.6;
const HOME = [0, 100, 0];
function inside(cam, op = 1, c = HOME, R = 10, m = 1, ink = 1) {   // the same room can be a hall or hang in page 3 as the great pearl
  if (c === HOME) light(2); setCam(cam); room.on = op > .004; room.u.uOp.value = op; room.u.uRc.value.set(...c); room.u.uRr.value = R; room.u.uInk.value = ink; order(room, m > 0 ? 0 : 12.2); const k = R / 10; if (m <= 0) return; room.u.uRot.value = rot2();
  DUST.forEach((d, i) => { const a = d.a + (d.w ? S.time * d.w - S.user.turn : 0), y = d.y + (d.w ? .3 : .08) * sin(S.time * .4 + i); heroes.put(c[0] + sin(a) * d.d * k, c[1] + y * k, c[2] - cos(a) * d.d * k, d.r * k * m, { im: d.im, ia: d.r > .16 ? 1 : 0, k: i % 9 === 4 ? .95 : 0, rn: d.rn, ao: .2, q: [0, sin(S.time * .1 + i), 0, cos(S.time * .1 + i)] }); });
  F.uVig.value = .30;
}

/* the words of the letter. s = 0: on the wall of the room, read from inside. s = 1: wound round the great pearl, read from outside */
const LAT = an => .415 - .275 / 6.28318 * an + .0080;
function writing(c, R, st, al, glass = 0) {
  const N = gly.n, spin = S.time * .12 + 2.3, cr = [(C.p.x - c[0]) / R, (C.p.y - c[1]) / R, (C.p.z - c[2]) / R], cl = hypot(...cr);
  for (let i = 0; i < N; i++) {
    const an = gly.at[i], s = st(i / N), e = smoother(s), a0 = PI - an + rot2(), a1 = an + spin; const d0 = (((a1 - a0) % (2 * PI)) + 2 * PI) % (2 * PI), dl = d0 < PI ? d0 + 2 * PI : d0, b = a1 - dl * (1 - e);
    const la = LAT(an), lb = la * 1.12 - .02, up = sin(e * PI), hh = hash(i * 3 + 1) - .5, sw = sin(PI * s), ph = mix(la, lb, e) + sw * sw * (.10 * sin(s * 7 + i * .16) + .62 * hh), rho = 1.004 + .34 * up * up * (hash(i * 5 + 2) - .5) - .30 * bump(s, .28, .16) * smooth(s * 6) + .34 * bump(s, .70, .17) * smooth((1 - s) * 5) + .008 * e, f = PI * smooth(span(s, .26, .72));
    const sb = sin(b), cb = cos(b), cp = cos(ph), sp = sin(ph), n = [sb * cp, sp, cb * cp], t = [cb, 0, -sb], X = t.map((v, j) => -v * cos(f) + n[j] * sin(f)), Y = [-sp * sb, cp, -sp * cb], p = n.map(v => v * rho);
    let a = al(s) * (1 - .5 * up * up) * (1 - .62 * bump(s, .27, .16) * smooth(s * 8)); const d = [p[0] - cr[0], p[1] - cr[1], p[2] - cr[2]], dn = hypot(...d); if (cl > 1) { const h = -(cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2]) / dn, di = h * h - cl * cl + 1; if (di > 0 && h - sqrt(di) < dn - .03) a *= glass; else if (s >= 1) a *= smooth(-(n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / dn * 2.2); }
    a *= smooth((dn - .10) * 7); gly.put(i, p.map((v, j) => c[j] + v * R), X.map(v => v * gly.half[0] * R * cp), Y.map(v => v * gly.half[1] * R), a);
  }
  gly.end();
}
const INK3 = .58;

/* ==================== 3. one or a thousand ==================== */
const G3 = [-5.0, 0, -1.2], R3 = 6, SM = (() => { const R = seeded(31), o = []; for (let row = 0; row < 60 && o.length < 1000; row++) { const z = 10.5 - row * .98, w = 5 + (17 - z) * .62; for (let i = -Math.ceil(w); i <= w && o.length < 1000; i++) { const x = i * 1.13 + (row & 1) * .56 + (R() - .5) * .16 + .5 * sin(row * 1.7), zz = z + (R() - .5) * .62; if (hypot(x - G3[0], zz - G3[2]) < 4.7) continue; o.push([x, zz, R(), R()]); } } return o; })();
function giant(k) { return R3 * Math.cbrt(1 - k); }
const G3at = k => { const r = giant(k); return [G3[0], r * .985, G3[2]]; };
function thousand(k, f = null) {
  const r = R3 * Math.cbrt(k / 1000);
  for (let i = 0; i < SM.length; i++) { const p = SM[i]; let x = p[0], y = r, z = p[1], q = r, ia = p[2] < .55 ? .95 : 0; const o = { im: fix(p[3] * 15), ia, rn: p[2], ao: .85, k: p[2] > .975 ? .92 : 0 }; if (f) { const g = f(i, x, y, z, r); if (!g) continue; [x, y, z, q] = g; } beads.put(x, y, z, q, o); }
}
function scene3(cam) {
  const k = S.user.share; light(3); setCam(cam); floor.on = true; fl.uWall.value = 0;
  const g = giant(k), a = S.time * .06; hero(...G3at(k), g, { rn: .06, ao: .34, q: [0, sin(a), 0, cos(a)] }); if (g > .3) writing(G3at(k), g, () => 1, () => INK3 * smooth((g - .3) * 2));
  thousand(k); F.uVig.value = .22;
}
function knob3(u) {                                      // the handle: a pearl on a thread, in the plane of the picture
  if (u <= .01) return; const D = 6, un = 360 / U.uTan.value.y / D, at = (x, y) => { const d = ray(x, y), t = D / d.dot(U.uF.value); return [C.p.x + d.x * t, C.p.y + d.y * t, C.p.z + d.z * t]; };
  const x0 = 684, x1 = mix(684, 1200, expoOut(u)), xk = mix(700, 1184, S.user.share); thr.add([at(x0, 418), at((x0 + x1) / 2, 418.6), at(x1, 418)], .004); const p = at(min(xk, x1), 418); heroes.put(p[0], p[1], p[2], 15 / un * u, { rn: .1, ao: .4, q: [0, 0, sin(xk * .03), cos(xk * .03)] });
}

/* ==================== 4. thirteen months on a string ==================== */
const nk = u => [mix(-22, 4.05, pow(u, .72)), mix(9.6, 2.35, u) - 5.4 * u * (1 - u) * (1 - .2 * u), mix(-30, 7.4, pow(u, .92))];
const NR = i => mix(.36, 1.5, pow(i / 12, 2.1)), NU = i => .015 + i / 12 * .985;
const neck = (i, w = 1) => { const u = NU(i), p = nk(u), a = S.time; p[1] += w * .05 * sin(a * .9 + i * .55); p[0] += w * .03 * sin(a * .6 + i * .4); return p; };
function string4(from, to, w = 1) { const pts = [], N = 90; for (let j = 0; j <= N; j++) { const u = mix(from, to, j / N); let p; if (u <= 1) { p = nk(u); const i = (u - .015) / .985 * 12; p[1] += w * .05 * sin(S.time * .9 + i * .55); p[0] += w * .03 * sin(S.time * .6 + i * .4); } else { p = nk(1); const v = u - 1; p = [p[0] + v * 14, p[1] + v * 22, p[2] + v * 4 + .0]; p[1] += w * .05 * sin(S.time * .9 + 6.6) * (1 - v); p[0] += w * .03 * sin(S.time * .6 + 4.8) * (1 - v); } pts.push(p); } thr.add(pts, .06); }
const lit4 = i => clamp(S.user.month - i);
function pearl13(i, p, r, extra = {}) { const l = lit4(i), last = i === 12; hero(p[0], p[1], p[2], r, { im: last ? 14 : (i * 4 + 9) % 15, ia: last ? 1 * l : .75 * l, rn: i * .13 + .1, ao: .25, glow: last ? .05 * l : 0, k: 0, free: !last, ...extra }); }
function scene4(cam) { light(4); setCam(cam); floor.on = true; for (let i = 0; i < 13; i++) pearl13(i, neck(i), NR(i)); string4(0, 1.35); F.uVig.value = .20; }

/* ==================== 5. the slope ==================== */
const at5 = t => -16.5 + (t * 2.7 + 19.4) % 34.5, BZ = 1.5;
const bx = () => S.settled || !S.from ? at5(S.time) : S.scene === 5 ? at5(S.time + S.dur - S.t) - 2.7 * (S.dur - S.t) : at5(S.time - S.t) + 2.7 * S.t;   // it never jumps back in the middle of a page turn

const ball5 = () => [bx(), 1, BZ + .25 * sin(bx() * .35)];
const app = () => { const u = smooth((S.time - S.user.appAt) / .7); return S.user.app ? u : 1 - u; };
function slope5(op, b, glow) { slope.on = op > .004; slope.u.uOp.value = op; slope.u.uBall.value.set(b[0], b[1], b[2], 1); slope.u.uOn.value = app(); slope.u.uGlow.value = glow; slope.u.uLim.value = 0; }
function scene5(cam) { light(5); setCam(cam); const b = ball5(); slope5(1, b, 1); const a = bx() / 2; heroes.put(b[0], b[1], b[2], 1, { im: 14, ia: 1, rn: .1, ao: .1, glow: .62, q: [0, 0, -sin(a), cos(a)] }); F.uVig.value = .42; }

/* ==================== 6. the gate ==================== */
const GATE = [4.3, 4.72, -7, 4.6], GR = 4.30;
const WAIT = [[1.9, 1.0, 1.4], [6.5, 1.0, 1.4]];
const passed = t0 => { const u = (S.time - t0) / 3.8; return u >= 0 && u < 1 ? u : -1; };
const guardOpen = () => { let o = 0; for (const t0 of [S.user.mail, S.user.buy]) { const u = passed(t0); if (u >= 0) o = max(o, smoother(span(u, .0, .22)) * (1 - smoother(span(u, .58, .86)))); } return o; };
function guard(o, r = GR) { const z = mix(GATE[2] - .5, GATE[2] - 6.4, smooth(o * 2)), x = GATE[0] + 10.5 * smooth((o - .3) / .7), br = 1 + .006 * sin(S.time * 1.3), a = (x - GATE[0]) / r / 2; const o2 = { k: 1, rn: .42 + .02 * sin(S.time * .3), ao: .25, q: [0, 0, -sin(a), cos(a)] }; heroes.put(x, GATE[1], z, r * br, o2); const sr = r * (1 - smooth(o * 1.5)); if (sr > .05 && hn < 16) { fl.uH.value[hn].set(x, GATE[1], z, sr); fl.uHk.value[hn++] = 1; } }
function req(i, u, hide = 0) {                           // u < 0: waits
  const w = WAIT[i]; let [x, y, z] = w, r = 1; if (u >= 0) { if (u < .6) { const s = easeInOut(span(u, .12, .6), 2); z = mix(w[2], -40, s); x = mix(w[0], GATE[0], smooth(span(s, 0, .16))); } else { const s = easeOut(span(u, .68, 1), 3); x = w[0]; z = mix(17, w[2], s); } }
  const q = roll(x - w[0], z - w[2], r); hero(x, y - hide * 5, z, r, { im: i ? 7 : 5, ia: 1, rn: .1 + i * .4, ao: .8, q });
}
function wall6(w, glow) { fl.uGate.value.set(...GATE); fl.uWall.value = w; fl.uGl.value = glow; fl.uOut.value.set(1.35, .86, .56); }
function scene6(cam) { light(6); setCam(cam); floor.on = true; const o = guardOpen(); wall6(1, 1 + .06 * sin(S.time * 1.3)); guard(o); req(0, passed(S.user.mail)); req(1, passed(S.user.buy)); F.uVig.value = .30; }

/* ==================== 7. a pearl for every ten thousand ==================== */
const HR = .42; let H1, H2, H3;
/** a pile that has settled (pack.js let it fall once): n pearls from number `from` on ; dice: so often the fall has thrown the dice already */
function heap(n, seed, slopeK, from, dice) {
  const R = ahead(seed, dice), P = new Float32Array(unpack(HEAPS), from * 12, n * 3), R0 = Math.cbrt(n * 4.19 * HR ** 3 / .6 / (1.047 * slopeK)) * .90;
  const o = []; for (let i = 0; i < n; i++) o.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], R(), R()]); o.sort((a, b) => a[1] + a[3] * .7 - b[1] - b[3] * .7); return { p: o, R0 };
}
const C1 = [-5.6, 0], C2 = [9.4, 3.4];
const daily = () => { const u = smooth((S.time - S.user.dayAt) / 1.1); return S.user.day ? u : 1 - u; };
function piles(f = null) {
  const d = daily(); let n = 0;
  for (const [h, c, w] of [[H1, C1, 0], [H2, C2, 1]]) for (let i = 0; i < h.p.length; i++, n++) {
    const p = h.p[i]; let x = p[0] + c[0], y = p[1], z = p[2] + c[1], r = HR; const on = w || i % 4 === 1, dd = on ? 0 : smooth(d * 1.6 - p[3] * .6), ao = clamp(1.05 - y / (h.R0 * .6) * .5, .45, 1);
    if (dd > 0) r *= 1 - dd; else if (on && !w && d > 0) { const g = H3.p[(i - 1) / 4], u = smooth(d * 1.5 - p[3] * .5); x = mix(x, g[0] + c[0], u); y = mix(y, g[1], u) + .5 * sin(u * PI); z = mix(z, g[2] + c[1], u); }   // the ones that stay sink into a heap of their own
     if (f) { const g = f(n, x, y, z, r, w, i, h.p.length); if (!g) continue; [x, y, z, r] = g; }
    beads.put(x, y, z, r, { im: fix(p[4] * 15), ia: w ? .0 : on ? mix(p[3] < .5 ? .9 : 0, 0, d) : p[3] < .5 ? .9 * (1 - dd) : 0, rn: w ? .02 + p[3] * .1 : p[4], ao, lit: w ? .75 : on ? d * .75 : 0, k: !w && p[3] > .985 ? .9 * (1 - d) : 0 });
  }
}
function scene7(cam) { light(7); setCam(cam); floor.on = true; fl.uWall.value = 0; piles(); apart(1); F.uVig.value = .20; }
const apart = u => { fl.uLine.value.y = u; };              // two heaps, two measures: a line on the floor keeps them apart

/* ==================== 8. the string breaks ==================== */
const N8 = 12, X8 = i => (i - 5.5) * 2.02, SPILL = i => i > 2 && i < 9, BR = 5.5;
const y8 = x => 7.35 + x * x * .0042, late8 = i => abs(i - BR) * .045;
/* three pearls stay on each end of the string; the middle six spill. Where each of them hangs at rest is chosen on the picture, so that all twelve can be counted */
const B8 = (() => { const R = seeded(58), at = { 3: [402, 104, 1.5], 4: [532, 176, -2], 5: [640, 372, 1], 6: [592, 548, 0], 7: [730, 92, 0], 8: [872, 158, 2] }, im = [3, 7, 11, 0, 4, 8, 12, 1, 9, 13, 2, 6]; return Array.from({ length: N8 }, (_, i) => { const b = { v: [0, 0, 0], im: im[i], w: 1 + R() * 3, rn: R() }; if (at[i]) { const [px, py, z] = at[i], d = 20 - z, k = d * Math.tan(PI / 9) / 360, E = 1.02 - late8(i), x = (px - 640) * k, y = 6 - d * .04 - (py - 360) * k; b.v = [(x - X8(i)) / E, (y - y8(X8(i)) + 3.6 * E * E) / E, z / E]; } return b; }); })();
const s8 = () => { const u = clamp(1 + S.px * (S.px < 0 ? 2.06 : .08), 0, 1.1); return max(0, u * 1.02 + .03 * sin(S.time * .35) * smooth(u)); };   // a quarter of the picture to the left and the string is whole again
function rope(x, s, up = 0) {                              // where a point of the string is after the break
  const ax = abs(x), sd = x < 0 ? -1 : 1, e = 1 - exp(-s * 2.6), w = clamp((6.3 - ax) / 6.3), sway = e * w * sin(S.time * .7 + ax * .6 + sd);
  return [x + sd * (e * (1.75 * w * w + .25 * sin(w * 5)) + up * 1.5) + .05 * sway, y8(x) - e * (.40 * (1 - ax / 16) + 1.75 * sin(w * PI * .74)) + .09 * sway + up * .7, e * .9 * sin(w * 4.2)];
}
function pearl8(i, s, up = 0, m = 1) {
  const b = B8[i], X = X8(i); let p, a = i;
  if (SPILL(i)) { const d = max(0, s - late8(i)); p = [X + b.v[0] * d, y8(X) + b.v[1] * d - 3.6 * d * d, b.v[2] * d]; if (p[1] < .93) p[1] = .93 + 1.1 * sin(min(PI, (.93 - p[1]) * .8)); a += d * b.w * .8; } else p = rope(X, s, up);
  p[1] += .05 * sin(S.time * .5 + i); return { p, r: .93 * m, o: { im: b.im, ia: 1, rn: b.rn, ao: .2, glow: .06, q: [sin(a) * .5, sin(a) * .6, sin(a) * .62, cos(a)] } };
}
function broken(s, up = 0, skip = -1, m = 1) {            // s: time since the string gave way (0: it still holds)
  thr.u.uLite.value = 1;
  for (let i = 0; i < N8; i++) if (i !== skip) { const h = pearl8(i, s, up, m); hero(...h.p, h.r, h.o); }
  for (const sd of [-1, 1]) {
    const pts = []; for (let j = 0; j <= 70; j++) pts.push(rope(sd * mix(16, .02, j / 70), s, up)); thr.add(pts, .10);
    const f = smooth(s * 1.5), t = pts[70], b = pts[67]; if (f > .02) for (const k of [-1, 0, 1]) { const dx = t[0] - b[0], dy = t[1] - b[1], l = hypot(dx, dy) || 1, q = []; for (let j = 0; j <= 6; j++) { const u = j / 6 * .62 * f; q.push([t[0] + dx / l * u - dy / l * k * u * u * 1.1, t[1] + dy / l * u + dx / l * k * u * u * 1.1 - u * u * .3, t[2]]); } thr.add(q, .035); }
  }
}
function scene8(cam) { light(8); setCam(cam); floor.on = true; fl.uWall.value = 0; broken(s8()); F.uVig.value = .42; }

/* ==================== 9. one ==================== */
const up9 = () => { const k = clamp(S.user.r9 / 240, -1, 1), d = 1 - abs(k); return -Math.sign(k) * (d < .16 ? 1 - .16 * pow(d / .16, 2.4) : abs(k)) * PI / 2; };   // half a turn sets the question upright; near the end it falls into place
const P9 = () => [3.95 + S.user.r9 / (abs(S.user.r9) + 500) * (S.user.r9 < 0 ? .35 : 1.5), 2.36, -.2], R9 = 2.36;
function scene9(cam) { light(9); setCam(cam); floor.on = true; fl.uWall.value = 0; const p = P9(), a = up9(); hero(...p, R9, { im: 15, ia: 1, rn: .02, ao: .55, q: [0, 0, sin(a), cos(a)] }); F.uVig.value = .16; }

function layersOf(inn, hole, z, tw) { pass.on = inn > .01 && hole < 2.6; pass.u.uIn.value = inn; pass.u.uHoleR.value = hole; pass.u.uZ.value = z; pass.u.uTw.value = tw; }
/* ---------- the page turns: q runs from page n (0) to page n + 1 (1) ---------- */
const T = [0,
  q => { // 1>2: fly over the sea into the big pearl
    if (q < .54) { const e = easeInOut(q / .54, 2.3), a = CAM[1](), y = bigY(0), c = [BIG[0][0], y, BIG[0][2]], d = nrm([-.10, .06, 1]), end = BIG[0][3] * 1.045; const p = lerp3([a[0], a[1], a[2]], [c[0] + d[0] * end, c[1] + d[1] * end, c[2] + d[2] * end], e); p[1] += .8 * sin(e * PI); sea(1e3, [...p, ...lerp3([a[3], a[4], a[5]], c, smooth(e * 1.5)), mix(38, 46, e), .22 * sin(e * PI)]); Sea.seaU.uShade.value = 1; bl = mix(.03, .10, smooth(span(q, .1, .5))); }
    else { const e = easeOut(span(q, .54, 1), 2.6), b = CAM[2](); inside([b[0], b[1], mix(9.4, b[2], e), b[3], b[4], b[5], mix(104, b[6], e), mix(.5, 0, e)]); }
    layersOf(easeIn(span(q, .30, .53), 1.6) * 2.6, easeIn(span(q, .52, .80), 1.8) * 2.7, 4 + q * 9, q * 3);
  },
  q => { // 2>3: the words leave the wall, fly in a line and wind themselves round the pearl we are backing out of
    const k = S.user.share, gr = giant(k), R = mix(R3, gr, smoother(span(q, .52, .94))), c = [G3[0], R * .985, G3[2]], a = CAM[2](), b = CAM[3](), e = smoother(span(q, .05, 1)), w = smooth(span(q, .32, .62)), rel = (v, o) => [c[0] + v[0] / 10 * R, c[1] + (v[1] - 100) / 10 * R, c[2] + v[2] / 10 * R];
    light(2, 3, w); const cam = [...lerp3(rel([a[0], a[1], a[2]]), [b[0], b[1], b[2]], e), ...lerp3(rel([a[3], a[4], a[5]]), [b[3], b[4], b[5]], smooth(span(e, .1, .9))), mix(a[6], b[6], smooth(e)), .16 * sin(e * PI)];
    const op = 1 - smooth(span(q, .42, .60)), ink = 1 - smooth(span(q, .0, .05)); inside(cam, op, c, R, 1 - smooth(span(q, .04, .34)), ink); F.uVig.value = mix(.30, .22, w);
    if (q >= .34) { floor.on = true; fl.uWall.value = 0; const t = S.time * .06; hero(...c, R, { rn: .06, ao: .34, q: [0, sin(t), 0, cos(t)] }); thousand(k); }
    writing(c, max(R, .01), u => span(q, .37 - u * .34, .91 - u * .44), s => mix(1, INK3 * smooth((gr - .3) * 2), smooth(span(q, .80, 1))) * smooth(span(q, .0, .04)) * .97, op);
    knob3(smooth(span(q, .84, 1)));
  },
  q => { // 3>4: the great pearl goes to the far left and rolls back toward us; at every turn it leaves one small pearl, and it is the thirteenth itself
    const e = smoother(span(q, .02, .46)), k = S.user.share; light(3, 4, smoother(span(q, .02, .55))); setCam(mixCam(CAM[3](), CAM[4](), e, .8)); floor.on = true; fl.uWall.value = 0; F.uVig.value = mix(.22, .20, e); knob3(1 - smooth(span(q, 0, .12)));
    const gr = giant(k), g = G3at(k), away = smoother(span(q, .02, .27)), id = 12 * (q < .24 ? 0 : pow(span(q, .24, .80), 1.25)), u = NU(id), lift = v => smoother(span(q, .74 + v * .10, .95 + v * .05)), left = i => { let s = NR(12) ** 3; for (let n = 0; n < 12; n++) s += NR(n) ** 3 * (1 - clamp((i - n) * 1.4)); return Math.cbrt(s); };
    if (q < .26) { uop = 1 - smooth(span(q, .0, .16)); thousand(k, (i, x, y, z, r) => { const s = easeIn(span(q, .0 + SM[i][2] * .10, .16 + SM[i][2] * .10), 1.6); return s >= 1 ? null : [x, y - s * r * 2.3, z, r]; }); }
    const L12 = lift(1), r = mix(gr, left(id), away), f = nk(u), fy = mix(r, f[1], L12), a = S.time, sw = [.03 * sin(a * .6 + 4.8) * L12, .05 * sin(a * .9 + 6.6) * L12], P = [mix(g[0], f[0], away) + sw[0], mix(g[1], fy, away) + sw[1], mix(g[2], f[2], away)];
    const f2 = nk(min(1, u + .01)), f1 = nk(u - .01), dx = f2[0] - f1[0], dz = f2[2] - f1[2], dl = hypot(dx, dz), th = id * PI, tw = S.time * .06, w0 = smooth(span(away, .5, 1)); const Q = away < 1 ? (() => { const v = roll(-1, -1.9, 1), h = away * 5 * PI; return [v[0] * 0 + sin(h) * -.88 * smooth(away * 8), sin(tw) * (1 - smooth(away * 8)), sin(h) * .47 * smooth(away * 8), cos(h) * smooth(away * 8) + cos(tw) * (1 - smooth(away * 8))]; })() : [dz / dl * sin(th), 0, -dx / dl * sin(th), cos(th)]; const ql = hypot(...Q) || 1;
    const m = smooth(span(q, .74, .94)), l = lit4(12); if (q < .999) hero(P[0], P[1], P[2], max(r, .001), { im: 14, ia: m * l, glow: .05 * m * l, rn: mix(.06, 12 * .13 + .1 - 1, w0), ao: mix(.34, .25, m), q: Q.map(v => v / ql) }); else pearl13(12, neck(12), NR(12));
    const fade = 1 - smooth(span(q, .02, .16)); if (fade > 0 && gr > .3) writing(P, r, () => 1, () => INK3 * smooth((gr - .3) * 2) * fade);
    for (let i = 0; i < 12; i++) { const s = clamp((id - i) / .9); if (s <= 0) continue; const n = neck(i), Lf = lift(NU(i)), n0 = NR(i) * smooth(s * 1.6), hop = abs(sin(s * PI * 2)) * (1 - s) * .9; pearl13(i, [n[0], mix(n0 + hop, n[1], Lf), n[2]], n0, { ia: .75 * lit4(i) * smooth(s * 2), free: Lf > .5 }); }
    const t = easeInOut(span(q, .62, .90), 1.6); if (t > 0) { const pts = [], to = 1.35 * t; for (let j = 0; j <= 90; j++) { const v = mix(0, to, j / 90); let p; if (v <= 1) { p = nk(v); const i = (v - .015) / .985 * 12, Lf = lift(v); p[1] = mix(NR(clamp(i, 0, 12)) + .02, p[1] + .05 * sin(a * .9 + i * .55), Lf); p[0] += .03 * sin(a * .6 + i * .4) * Lf; } else { p = nk(1); const x = v - 1; p = [p[0] + x * 14, mix(NR(12), p[1], lift(1)) + x * 22 + .05 * sin(a * .9 + 6.6) * (1 - x) * lift(1), p[2] + x * 4]; p[0] += .03 * sin(a * .6 + 4.8) * (1 - x) * lift(1); } pts.push(p); } thr.add(pts, .06); }
  },
  q => { // 4>5: the light goes out, the last pearl lets go of the thread and starts to roll
    const e = smoother(span(q, .02, .86)), dk = smooth(span(q, .06, .55)); light(4, 5, dk); { const b = 4 * dk * (1 - dk), g = (u, r, gg, bb) => { u.value.x += r * b; u.value.y += gg * b; u.value.z += bb * b; }; g(U.uHor, .62, .16, .14); g(U.uMid, .30, .02, .18); g(U.uHaze, .30, .06, .16); g(U.uZen, .10, -.02, .16); } setCam(mixCam(CAM[4](), CAM[5](), e, 2.0)); floor.on = q < .72; fl.uWall.value = 0; F.uVig.value = mix(.20, .42, dk);
    const p = neck(12), b = ball5(), s = span(q, .10, .92), h = smoother(s), r = mix(NR(12), 1, h), l = lit4(12); const x = mix(p[0], b[0], h), z = mix(p[2], b[2], h); let y = mix(p[1], b[1], pow(s, 1.6)); y += sin(s * PI) * 1.2; const bn = span(s, .55, 1); y = max(y, r) + abs(sin(bn * PI * 2)) * (1 - bn) * .9 * (bn > 0 ? 1 : 0) * 0;
    const a = bx() / 2 * h; hero(x, y, z, r, { im: 14, ia: mix(l, 1, h), rn: mix(12 * .13 + .1, 1.1, h), ao: mix(.25, .1, h), glow: mix(.05 * l, .62, h), q: [0, 0, -sin(a), cos(a)], free: q > .7 });
    slope5(smooth(span(q, .34, .70)), [x, y, z], smooth(span(q, .25, .8)));
    const up = pow(e, 1.5) * 15; for (let i = 0; i < 12; i++) { const w = neck(i); const m = 1 - smooth(span(q, .45, .75)); if (m > 0) pearl13(i, [w[0], w[1] + up, w[2]], NR(i) * m); } if (q < .7) { const pts = []; for (let j = 0; j <= 70; j++) { const u = j / 70 * .985 * (1 - smooth(span(q, .28, .47))), c = nk(u), k = u * u * u * smooth(q * 3) * 1.4; c[1] += up - k * 1.2; c[0] -= k * .8 * sin(u * 8 + q * 9); const i = (u - .015) / .985 * 12; c[1] += .05 * sin(S.time * .9 + i * .55); c[0] += .03 * sin(S.time * .6 + i * .4); pts.push(c); } const f = 1 - smooth(q / .06); if (f > 0) string4(0, 1.35); else thr.add(pts, .06); }
  },
  q => { // 5>6: it rolls down to a wall; a ring of light opens around the keeper
    const e = smoother(span(q, .04, .94)), lt = smooth(span(q, .30, .92)); light(5, 6, lt); setCam(mixCam(CAM[5](), CAM[6](), e, -.6)); floor.on = q > .22; wall6(smooth(span(q, .30, .62)), smooth(span(q, .32, .85)) * (1 + .06 * sin(S.time * 1.3))); F.uVig.value = mix(.42, .30, e);
    const b = ball5(), w = WAIT[0], s = smoother(span(q, 0, .9)), x = mix(b[0], w[0], s), z = mix(b[2], w[2], s) + 2.6 * sin(s * PI); slope5(1 - smooth(span(q, .24, .62)), [x, 1, z], 1 - .8 * smooth(span(q, .3, .8))); slope.u.uLim.value = smooth(span(q, .22, .32));
    const sw = smooth(span(q, .45, .85)), a = bx() / 2 * (1 - s), Q = [0, 0, -sin(a), cos(a)], o = { rn: mix(1.1, .1, s), ao: mix(.1, .8, s), glow: .62 * (1 - lt), q: Q }; heroes.put(x, 1, z, 1, { ...o, im: sw < .5 ? 14 : 5, ia: abs(sw * 2 - 1) }); if (q > .3 && hn < 16) { fl.uH.value[hn].set(x, 1, z, 1 * smooth(span(q, .3, .7))); fl.uHk.value[hn++] = 0; }
    const u2 = easeOut(span(q, .42, .96), 3), w2 = WAIT[1]; if (q > .42) hero(mix(w2[0] + 9, w2[0], u2), 1, mix(w2[2] + 5, w2[2], u2), 1, { im: 7, ia: 1, rn: .5, ao: .8, q: roll((1 - u2) * 9, (1 - u2) * 5, 1) });
    if (q > .34) { const o = 1 - smoother(span(q, .40, .92)); guard(o); }
  },
  q => { // 6>7: the gate gives way and everyone pours through
    const e = smoother(span(q, .10, .96)), lt = smooth(span(q, .25, .85)); light(6, 7, lt); setCam(mixCam(CAM[6](), CAM[7](), e, 1.6)); floor.on = true; wall6(1 - smooth(span(q, .50, .76)), (1 + .06 * sin(S.time * 1.3)) * (1 - smooth(span(q, .6, .9)))); F.uVig.value = mix(.30, .20, e);
    const o = max(guardOpen(), smoother(span(q, .0, .26))); if (q < .8) guard(o, GR * (1 - smooth(span(q, .55, .8))));
    for (const i of [0, 1]) { const u = passed(i ? S.user.buy : S.user.mail), s = smooth(span(q, .06, .5)), w = WAIT[i]; if (s < 1 && u < 0) hero(w[0] + (i ? 14 : -13) * s, 1, w[2] + 6 * s, 1 - s * .3, { im: i ? 7 : 5, ia: 1, rn: .1 + i * .4, ao: .8, q: roll((i ? 14 : -13) * s, 6 * s, 1) }); else if (s < 1) req(i, u); }
    if (q > .1) piles((n, x, y, z, r, w, i, N) => { const st = w ? .33 + i / N * .13 : .13 + pow(i / N, .75) * .44, s = clamp((q - st) / .30); if (s <= 0) return null; const h = hash(n), g = hash(n + 999), a = n * 2.4, R = sqrt(h) * 3.9; const x0 = GATE[0] + cos(a) * R, y0 = GATE[1] + sin(a) * R, z0 = GATE[2] - 3 - g * 3, m = easeOut(s, 1.25); let yy = mix(y0, y, s * s) + (w ? 1.2 + h * 1.6 : 3.5 + h * 3) * 4 * s * (1 - s) * .55; const X = mix(x0, x, m), Z = mix(z0, z, m); return [X, max(yy, r), Z, r * smooth(s * 5)]; });
    apart(smooth(span(q, .80, 1)));
  },
  q => { // 7>8: the piles roll away, twelve are strung, the thread tightens and gives
    const e = smoother(span(q, .04, .70)), lt = smooth(span(q, .15, .8)); light(7, 8, lt); setCam(mixCam(CAM[7](), CAM[8](), e, .8)); floor.on = true; fl.uWall.value = 0; F.uVig.value = mix(.20, .42, e); thr.u.uLite.value = smooth(span(q, .2, .5));
    if (q < .62) piles((n, x, y, z, r, w, i) => { const c = w ? C2 : C1, s = span(q, .02 + hash(n) * .14, .40 + hash(n) * .20); if (s >= 1) return null; const u = pow(s, 1.5), dx = x - c[0], dz = z - c[1], l = hypot(dx, dz) + .3, sp = 5 + hash(n + 7) * 15; const Y = max(r, mix(y, r, smooth(s * 2.2)) + abs(sin(s * 9 + n)) * .5 * (1 - s) * smooth(s * 6)); return [x + dx / l * sp * u, Y, z + dz / l * sp * u + 5 * u, r * (1 - smooth(span(s, .75, 1)))]; });
    apart(1 - smooth(span(q, .0, .16)));
    const st = smoother(span(q, .10, .62)), sn = q > .70 ? easeOut(span(q, .70, 1), 1.7) * s8() : 0;
    if (q < .70) { for (let i = 0; i < N8; i++) { const s = smoother(span(q, .10 + i * .012, .50 + i * .012)), b = B8[i], c = i < 9 ? C1 : C2, a = i * 1.9, X = X8(i), tight = 1 - smooth(span(q, .5, .68)); const y1 = y8(X) + .05 * sin(S.time * .5 + i) - tight * (3.4 - X * X * .023) + sin(q * 70) * .05 * span(q, .6, .7) * (i & 1 ? 1 : -1); hero(mix(c[0] + cos(a) * 3, X, s), mix(1.2, y1, s), mix(c[1] + sin(a) * 3, 0, s), .93 * mix(.45, 1, s) * smooth(q * 12), { im: b.im, ia: 1, rn: b.rn, ao: .2, glow: .06 * s, q: [sin(i) * .5, sin(i) * .6, sin(i) * .62, cos(i)] }); }
      const g = smoother(span(q, .22, .56)), tight = 1 - smooth(span(q, .5, .68)); if (g > 0) { const pts = []; for (let j = 0; j <= 80; j++) { const x = mix(-16, mix(-16, 16, g), j / 80); pts.push([x, y8(x) - tight * (3.4 - x * x * .023) * (abs(x) < 12.2 ? 1 : 1) + sin(q * 90 + x) * .03 * span(q, .6, .7), 0]); } thr.add(pts, .10); } }
    else broken(sn);
  },
  q => { // 8>9: the rest fly out, one stays
    const e = smoother(span(q, .06, .92)), lt = smooth(span(q, .12, .85)); light(8, 9, lt); setCam(mixCam(CAM[8](), CAM[9](), e, 0)); floor.on = true; fl.uWall.value = 0; F.uVig.value = mix(.42, .16, e);
    const s0 = s8(), s = s0 + 2.4 * pow(span(q, 0, .7), 1.5), keep = 5, up = 8 * smooth(span(q, .02, .66)); if (q < .74) broken(s, up, keep, 1 - smooth(span(q, .45, .74)));
    const b = B8[keep], d = max(0, s0 - late8(keep)), p0 = pearl8(keep, s0).p, p1 = P9(), u = smoother(span(q, .04, .90)), p = lerp3(p0, p1, u); p[1] += .5 * sin(u * PI); const a0 = d * b.w * .8 + keep, a1 = up9(), m = smooth(span(q, .40, .92)), Q0 = [sin(a0) * .5, sin(a0) * .6, sin(a0) * .62, cos(a0)], Q1 = [0, 0, sin(a1), cos(a1)]; let Q = Q0.map((v, i) => mix(v, Q1[i], smooth(u))); const l = hypot(...Q) || 1; Q = Q.map(v => v / l);
    hero(...p, mix(.93, R9, u), { im: m < .5 ? b.im : 15, ia: abs(m * 2 - 1), rn: mix(b.rn, .02, u), ao: mix(.2, .55, u), q: Q });
  }
];
const SC = [0, () => sea(S.intro ? S.t : 1e3), () => inside(CAM[2]()), () => { scene3(CAM[3]()); knob3(1); }, () => scene4(CAM[4]()), () => scene5(CAM[5]()), () => scene6(CAM[6]()), () => scene7(CAM[7]()), () => scene8(CAM[8]()), () => scene9(CAM[9]())];

/* ---------- words: they roll in like beads, and roll off ---------- */
function words(n, i, o) {                                // i: 0..1 in, o: 0..1 out
  const X = TX[n]; if (!X) return;
  X.w.forEach((cs, g) => cs.forEach((c, j) => { const N = cs.length, d = j / N * .45 + g * .06, u = clamp((i * 1.6 - d) / .9), v = clamp((o * 1.35 - (N - j) / N * .3) / 1.0); if (u >= 1 && v <= 0) { c.style.opacity = 1; c.style.transform = 'none'; return; } const e = 1 - pow(1 - u, 3), w = v * v, b = abs(sin(min(u * 1.25, 1) * PI * 1.5)) * (1 - u) * -34; c.style.opacity = (min(1, u * 4) * (1 - smooth(v * 1.15))).toFixed(3); c.style.transform = `translate(${((1 - e) * -120 + w * 150).toFixed(1)}px,${(b + w * w * 120).toFixed(1)}px) rotate(${((1 - e) * -230 + w * 170).toFixed(1)}deg) scale(${mix(.35, 1, e).toFixed(3)})`; }));
  X.f.forEach((c, j) => { const u = clamp((i * 1.5 - .25 - j * .05) / .8), v = clamp(o * 1.8 - j * .06), e = 1 - pow(1 - u, 3); c.style.opacity = (smooth(u) * (1 - smooth(v))).toFixed(3); c.__y = (1 - e) * 26 - v * v * 18; if (!c.__fix) c.style.transform = c.__y ? `translateY(${c.__y.toFixed(1)}px)` : 'none'; });
}
const IN = [0, 0, [.62, 1], [.66, 1], [.80, 1], [.62, 1], [.60, 1], [.66, 1], [.66, 1], [.62, 1]];
function text() {
  for (let n = 1; n <= 9; n++) { if (n !== S.scene && (n !== S.from || S.settled)) continue; if (n === S.scene) { let u = 1; if (S.intro) u = span(S.t, 5.0, 6.5); else if (S.from) u = span(S.p, S.dir > 0 && IN[n] ? IN[n][0] : .58, .995); words(n, u, 0); } else words(n, 1, span(S.p, 0, .34)); }
  const on = n => n === S.scene || (n === S.from && !S.settled), set = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; }, at = (id, p, dx, dy) => { const e = $(id), q = project(...p); e.style.transform = `translate(${(q[0] + dx).toFixed(1)}px,${(q[1] + dy + (e.__y || 0)).toFixed(1)}px)`; };
  if (on(3)) { const k = Math.round(S.user.share * 100); set('#v3a', 100 - k + ''); set('#v3b', k + ''); }
  if (on(4)) { const m = Math.round(clamp(S.user.month, 1, 13)); set('#v4', m + ''); const t = 6 + m; set('#m4', m === 13 ? '2026년 8월 말, 아흐레 뒤 공개' : `${2025 + fix(t / 12)}년 ${t % 12 + 1}월`); }
  if (on(5)) {  { at('#c5a', [-10.3, 0, BZ + 1.9], 0, 0); at('#c5b', [-2.6, 0, BZ + 1.9], 0, 0); at('#c5c', [5.4, 0, BZ + 1.9], 0, 0); } set('#d5 span', S.user.app ? '앱 닫기' : '앱을 다시 열기'); }
  if (on(6)) { at('#d6a', [WAIT[0][0], 0, WAIT[0][2]], -70, 26); at('#d6b', [WAIT[1][0], 0, WAIT[1][2]], -60, 26); at('#g6', [GATE[0], GATE[1] - 2.2, GATE[2]], -27, -12); $('#g6').style.visibility = guardOpen() > .12 ? 'hidden' : ''; }
  if (on(7)) { const d = S.user.day; set('#v7', d ? '250' : '1,000'); $('#q7').style.display = d ? 'inline' : 'none'; $('#z7').style.display = d ? 'none' : 'inline'; set('#g7a', d ? '미국·캐나다 / 하루 이용' : '미국·캐나다 / 6주 누적 설정'); set('#y7', d ? '회사가 밝힌 비율 약 25%(2026-10)로 우리가 계산' : '회사 발표, Quartz 2026-10-21'); set('#d7 span', d ? '설정한 사람 모두 보기' : '하루에 쓰는 사람만 남기기'); const h = d ? '둘 다 하루에 쓰는 사람.<br>나라와 시점, 잰 곳은 다르다' : '약 6주 동안<br>뮤즈를 설정한 사람'; const e = $('#x7'); if (e.__h !== h) { e.__h = h; e.innerHTML = h; } }
  if (on(8)) set('#h8', s8() < .02 ? '이어진 것은 이 그림 속에서만입니다' : '포인터를 왼쪽으로 옮기면 줄이 이어집니다');
  if (on(9)) set('#h9', abs(S.user.r9) > 215 ? '물음은 바로 섰습니다. 답은 아직 비어 있습니다' : '진주를 끌면 물음이 바로 섭니다');
}

function draw(s) {
  S = s; U.T.value = S.time; show(S);
  Sea.sky.on = Sea.blob.on = Sea.sea.on = Sea.letters.on = floor.on = room.on = slope.on = pass.on = false; heroes.begin(); beads.begin(); thr.begin(); hn = 0; F.uFade.value = 0; bl = .10; uop = 1; gly.l.on = false; thr.u.uLite.value = 0; fl.uLine.value.y = 0; fl.uWall.value = 0; fl.uGl.value = 0;
  if (S.settled || !S.from) SC[S.scene]();
  else if (abs(S.scene - S.from) === 1) { const lo = min(S.scene, S.from); T[lo](S.dir > 0 ? S.p : 1 - S.p); }
  else { SC[S.p < .5 ? S.from : S.scene](); veil(max(F.uFade.value, 1 - smooth(abs(S.p - .5) * 2.4))); }
  fl.uHn.value = hn; heroes.end(); beads.end(); thr.end(); under.set(beads.n > 0 && floor.on, uop); render({ bloom: bl }); text();
}
/** the pictures in the pearls of this page (atlas.js): see im and ia of its pearls. 16 and 17 are only in the great pearl of page 1, 15 only in the one of page 9 */
const PICS = () => { const all = Array.from({ length: 18 }, (_, i) => i), K = S.page; return !K ? all : K < 3 ? all.filter(i => i !== 15) : K === 5 ? all.filter(i => i < 15 && i !== 1 && i !== 5 && i !== 12) : K === 6 ? [5, 7, 14] : K === 9 ? all.filter(i => i < 16 && i !== 5 && i !== 10 && i !== 14) : all.slice(0, 15); };
const drag = (el, fn, down) => { let on = false; const here = e => { S.x = (e.clientX - (innerWidth - 1280 * S.scale) / 2) / S.scale; }; el.addEventListener('pointerdown', e => { on = true; here(e); try { el.setPointerCapture(e.pointerId); } catch { } down && down(S); fn(S); }); el.addEventListener('pointermove', e => { if (on) { here(e); fn(S); } }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { on = false; }); };
S = createStage({
  slug: 'meta-muse', total: 9, intro: 7, enter: { 2: 2.5, 3: 2.4, 4: 3.2, 5: 2.4, 6: 2.5, 7: 2.8, 8: 2.8, 9: 2.6, default: 2.4 }, res: 1.5,
  user: { turn: 0, share: .5, month: 13, app: 0, appAt: -99, mail: -99, buy: -99, day: 0, dayAt: -99, r9: 0 },
  init(s) {
    S = s; const near = n => !s.page || s.page === n || s.page === n + 1;   // the page of a slide shows the way from the slide before, and its own
    initWorld($('#gl'), g => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#EDE4F2'); q.addColorStop(.62, '#FFF3EA'); q.addColorStop(.625, '#E4D8E8'); q.addColorStop(1, '#F3EAF1'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = '#38203F'; g.font = '46px Title'; g.fillText('나를 가장 잘 아는 것은', 28, 196); g.fillText('누구의 것인가', 28, 250); g.font = '9px Text'; for (let i = 0; i < 3; i++) g.fillRect(28, 470 + i * 9, 456 - i * 90, 2); const r = g.createRadialGradient(372, 300, 4, 392, 320, 74); r.addColorStop(0, '#fff'); r.addColorStop(.4, '#FFE2CC'); r.addColorStop(.8, '#C6B2E6'); r.addColorStop(1, '#8a74a8'); g.fillStyle = r; g.beginPath(); g.arc(392, 320, 70, 0, 7); g.fill(); }, PICS());
    if (near(1)) { Sea.makeSky(); if (s.page < 2) Sea.makeBlob(); Sea.makeSea(BIG); } if (s.page !== 1) makeFloor(); if (near(2)) makeRoom(); if (near(5)) makeSlope(); if (!s.page || s.page === 2) makePass();
    if (near(1)) Sea.makeLetters([{ text: '한 사람에게', size: 6.3, x: -22.4, y: 11.55, sp: -.03 }, { text: '하나씩', size: 10.6, x: -22.9, y: 1.5, sp: -.045 }], [-24, -.5, 48, 20]);
    if (near(2)) letterTexture(LETTER);
    if (near(5)) wordsTexture([{ t: '목표', size: 4.8, x: -13.0, z: -.5 }, { t: '계획', size: 4.8, x: -3.6, z: -.5 }, { t: '실행', size: 4.8, x: 5.8, z: -.5 }]);
    gly = near(3) ? new Glyphs(12.5, LETTER) : { l: {} }; beads = new Beads(12, 1100, false); heroes = new Beads(11, 60, true); under = underBeads(beads); thr = new Threads(13); if (near(7)) { H1 = heap(1000, 3, .74, 0, 156); H2 = heap(58, 8, .74, 1000, 0); H3 = heap(250, 12, .74, 1058, 0); }
    show = sceneBlocks($('#stage')); document.querySelectorAll('section').forEach(e => { TX[e.dataset.scene] = { w: [...e.querySelectorAll('.w')].map(h => split(h)), f: [...e.querySelectorAll('.f')] }; }); for (const id of ['#c5a', '#c5b', '#c5c', '#d6a', '#d6b', '#g6']) $(id).__fix = true;
    let x0 = 0, t0 = 0; drag($('[data-scene="2"]'), s => { s.user.turn = t0 - (s.x - x0) * .004; s.touch(); }, s => { x0 = s.x; t0 = s.user.turn; });
    drag($('#d3'), s => { s.user.share = clamp((s.x - 700) / 484); s.touch(); });
    drag($('#d4'), s => { let b = 0, m = 1e9; for (let i = 0; i < 13; i++) { const p = project(...neck(i)), d = abs(p[0] - s.x); if (d < m) { m = d; b = i; } } s.user.month = b + 1; s.touch(); });
    let r0 = 0; drag($('[data-scene="9"]'), s => { s.user.r9 = clamp(r0 + (s.x - x0), -240, 240); s.touch(); }, s => { x0 = s.x; r0 = s.user.r9; });
    const press = (id, f) => $(id).addEventListener('click', e => { f(S.user); S.touch(); e.currentTarget.blur(); }); press('#d5', u => { u.app = u.app ? 0 : 1; u.appAt = S.time; }); press('#d7', u => { u.day = u.day ? 0 : 1; u.dayAt = S.time; }); press('#d6a', u => { if (S.time - u.mail > 3.8) u.mail = S.time; }); press('#d6b', u => { if (S.time - u.buy > 3.8) u.buy = S.time; });
  },
  resize(s) { resizeWorld(s.res); }, draw
});
