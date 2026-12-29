import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, spring, mix, clamp, hash } from './stage.js';
import { World, col } from './world.js';
import { letters } from './letters.js';
import { book, shelf, TUBE } from './things.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let W, show, BK, SH;
const C = { peach: '#FFE4D6', cream: '#FFF9F2', apri: '#E9A48A', amber: '#F4A652', omi: '#7D2C3B' };
const T9 = { x: -8.9, y: -.55, w: 10.6, h: 6.1 };
const T1 = { x: -7.3 - 60 * .009125, y: -3.45, w: 1720 * .009125, h: 8.35 };
const light = (L, key, amb, skT, skB, soft, bg0, bg1, fog) => ({ L, key, amb, skT, skB, soft, bg0, bg1, fog });
const LT = {
  1: light([-.66, .40, .62], [.86, .72, .64], [.74, .58, .52], [1.05, .86, .77], [.98, .62, .48], [.60, .42, .18, 10], [1.5, .82, .68], [1.35, .74, .60], [22, 46]),
  2: light([-.62, .50, .60], [.78, .70, .65], [.56, .48, .44], [.95, .86, .80], [.90, .66, .54], [.42, .30, .14, 9], [1.5, .82, .68], [1.4, .80, .66], [40, 90]),
  3: light([-.62, .50, .60], [.78, .70, .65], [.56, .48, .44], [.95, .86, .80], [.90, .66, .54], [.42, .30, .14, 9], [1.6, .84, .70], [1.35, .66, .48], [6, 16]),
  4: light([-.55, .55, .62], [.80, .72, .66], [.60, .50, .44], [1.0, .86, .78], [.95, .62, .48], [.50, .34, .16, 9], [1.5, .82, .68], [1.35, .74, .60], [26, 60]),
  5: light([-.50, .52, .69], [.78, .71, .66], [.58, .51, .47], [1.0, .88, .82], [.95, .66, .54], [.40, .30, .12, 10], [1.5, .82, .68], [1.35, .74, .60], [30, 70]),
  6: light([-.55, .60, .58], [.88, .74, .66], [.40, .32, .29], [.80, .48, .42], [.35, .10, .12], [.46, .30, .10, 13], [.20, .03, .045], [.13, .018, .03], [24, 52]),
  7: light([-.52, -.40, .75], [.76, .69, .65], [.58, .49, .45], [1.05, .90, .82], [.95, .60, .46], [.40, .55, .12, 9], [1.5, .82, .68], [1.35, .74, .60], [30, 70]),
  8: light([-.80, .40, .45], [.86, .74, .68], [.42, .36, .33], [.90, .74, .66], [.55, .30, .22], [.70, .50, .30, 5], [1.5, .82, .68], [1.35, .74, .60], [40, 90]),
  9: light([-.90, .28, .40], [1.02, .60, .46], [.20, .12, .13], [.62, .34, .33], [.20, .06, .08], [.50, .30, .22, 9], [.30, .08, .09], [.20, .05, .06], [22, 46])
};
const mixL = (a, b, u) => { const o = {}; for (const k in a) o[k] = a[k].map((v, i) => mix(v, b[k][i], u)); return o; }, mixO = (a, b, u) => { const o = {}; for (const k in b) o[k] = mix(a[k] ?? 0, b[k], u); return o; };
function setLight(a) { const u = W.u; u.uL.value.set(...a.L).normalize(); u.uKey.value.set(...a.key); u.uAmb.value.set(...a.amb); u.uSkyT.value.set(...a.skT); u.uSkyB.value.set(...a.skB); u.uSoft.value.set(...a.soft); u.uBg0.value.set(...a.bg0); u.uBg1.value.set(...a.bg1); u.uFog.value.set(...a.fog, 0); }
/* camera moves: [t, {..}] keys, smooth in between */
const key = (ks, t) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, A, ] = ks[i - 1], [b, B, e] = ks[i], u = (e || smoother)(span(t, a, b)), o = {}; for (const k in B) o[k] = mix(A[k] ?? 0, B[k], u); return o; } return ks[ks.length - 1][1]; };
const CAM = { 1: S => ({ x: .1 + S.px * .18, y: 1.2 - S.py * .12, z: 0, d: 19, pitch: 46 - S.py * 1.5, yaw: S.px * 2.4, fov: 32 }),
  2: S => ({ x: S.px * .12, y: -.22 - S.py * .08, z: 0, d: 16.4, pitch: 9, yaw: S.px * .8, fov: 32 }),
  3: S => ({ x: 2.1, y: -1.2, z: .95, d: 5.6, pitch: 89, yaw: 0, fov: 32 }),
  4: S => ({ x: -1.85 + S.px * .15, y: -.05 - S.py * .1, z: 0, d: 16.3, pitch: 27 - S.py, yaw: -9 + S.px * 2, fov: 32 }),
  5: S => ({ x: 0, y: 0, z: 0, d: 16, pitch: 8, yaw: 0, fov: 32 }),
  6: S => ({ x: 0, y: .12, z: 0, d: 23, pitch: 40, yaw: 0, roll: 3, fov: 32 }),
  7: S => ({ x: 0, y: 1.0, z: 0, d: 18, pitch: 55, yaw: 0, fov: 34 }),
  8: S => ({ x: 0, y: 0, z: 0, d: 15.693, pitch: 0, yaw: 0, fov: 32 }),
  9: S => ({ x: .1 + S.px * .15, y: -.2, z: 0, d: 17.4, pitch: 24, yaw: 0, fov: 32 }) };
/* the way of the drop over the words: first line from right to left, second line from left to right, then to its seat */
const WAY = [[9.5, 7.5], [5.6, 3.6], [1.2, 2.45], [-3.2, 2.35], [-6.9, 2.0], [-8.6, .2], [-7.2, -1.95], [-3.4, -2.15], [.6, -2.1], [4.4, -2.0], [7.3, -1.2], [7.0, 1.1], [3.55, 1.85]];
const way = u => { u = clamp(u) * (WAY.length - 1); const i = Math.min(WAY.length - 2, Math.floor(u)), f = u - i, g = k => WAY[clamp(k, 0, WAY.length - 1)], c = n => { const a = g(i - 1)[n], b = g(i)[n], d = g(i + 1)[n], e = g(i + 2)[n]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; return [c(0), c(1)]; };
const lineU = (l, wx) => { let best = 0, bd = 1e9; const [a, b] = l ? [.46, .84] : [.08, .36]; for (let k = 0; k <= 60; k++) { const u = mix(a, b, k / 60), d = Math.abs(way(u)[0] - wx); if (d < bd) { bd = d; best = u; } } return best; };
/* ---------- 1 : the cover ---------- */
/** what the liquid lets through: 0 = the honey of the drop (cover), 1 = omija red (page 6) */
const serum = k => { W.sheetU.uAb.value.set(mix(1.15, 1.85, k), mix(3.55, 8.3, k), mix(16, 26, k)); W.sheetU.uGlo.value = mix(.35, 1, k); };
const CUT = .45, GL = S => 2.2 + .45 * Math.sin(S.time * .33) + S.px * 1.4;   // the plan of the opening is written on a clock that starts .45 s early; GL = where the window light rests
function cover(S) {
  const f = W.fu, i = S.intro, t = S.t + CUT, T = S.time; f.uSw.value.y = 0; f.uSet.value = 1; f.uFill.value = 9; f.uCar.value = 1; f.uFold.value = 1; serum(0);
  const bob = .03 * Math.sin(T * .9), st = seat(S); let drops = [st];
  if (i) {
    const u = f, sw = span(t, 2.05, 3.65), front = mix(30, -13, easeInOut(sw, 1.5)); u.uSw.value.set(sw > 0 ? front : 99, sw >= 1 ? (t < 4.16 ? 1e-4 : 0) : Math.max(1e-4, smooth(span(front, -8, -3.5))), 0, 1.2); W.sheetU.uGlx.value.set(mix(-9, GL(S), easeInOut(span(t, 5.5, 6.5), 1.7)), .25 + .62 * Math.sin(Math.PI * span(t, 5.5, 6.55))); u.uSet.value = smoother(span(t, 3.0, 4.15)); u.uCar.value = smoother(span(t, 2.7, 3.7)); u.uFold.value = 1;
    const c = span(t, 1.28, 2.7); u.uCr.value.set(mix(1.5, 5.2, easeOut(c, 2.2)), 3.1 * Math.sin(Math.PI * Math.pow(c, .62)) * (1 - .3 * c), t > 1.26 ? smooth(span(t, 1.26, 1.42)) * (1 - smooth(span(t, 2.45, 2.75))) : 0, smooth(span(t, 1.3, 1.6)));
    const roll = easeInOut(span(t, 4.1, 5.95), 1.35); u.uFill.value = roll * .95 + 1.4 * smooth(span(t, 5.0, 6.35));
    drops = [];
    if (t < 1.62) { const v = span(t, .1, 1.3), z = mix(12, 1.9, Math.pow(v, 2.1)), sq = smooth(span(t, 1.26, 1.6)), r = 2.3; drops.push({ x: 0, y: 1.2, z: mix(z, .1, sq), r: r * (1 + sq * .35), rz: r * (1.08 - .08 * v) * (1 - sq * .85) + .05, gz: 0, a: 1 - smooth(span(t, 1.40, 1.6)), wob: .03, foot: smooth(v) }); }
    if (t > 1.36 && t < 2.9) for (let k = 0; k < 5; k++) { const a = k * 2.399 + .6, q = span(t, 1.36 + k * .03, 2.75 + k * .05), rr = mix(1.4, 5.6 + hash(k) * 1.5, easeOut(q, 1.6)), z = (4.6 + hash(k + 9) * 2.6) * 4 * q * (1 - q) * .8 + .2; drops.push({ x: Math.cos(a) * rr, y: 1.2 + Math.sin(a) * rr, z, r: (.20 + hash(k + 3) * .28) * smooth(span(q, 0, .1)) * (1 - smooth(span(q, .92, 1))) * smooth(span((sw > 0 ? front : 60) - 1.2 - Math.sin(a) * rr, 1.6, 3)), gz: 0, foot: .4 }); }
    if (t > 4.0) { const [x, y] = way(roll), e = smooth(span(t, 5.6, 6.35)), r = mix(1.15, st.r, e); drops.push({ x: mix(x, st.x, e), y: mix(y, st.y, e), z: r * .86 + mix(3 * Math.pow(1 - span(t, 4.0, 4.35), 2), r * bob * .4, e), r, rx: r * (1 + bob * .3 * e), ry: r * (1 + bob * .3 * e), rz: r * (.9 + bob * e), gz: 0, wob: .018, dens: .78, flo: .46 }); }
  }
  W.setDrops(drops);
}
const introCam = S => key([[.45, { x: 0, y: 1.2, z: 10.6, d: 27, pitch: 86, yaw: 0, fov: 32 }], [.82, { x: 0, y: 1.2, z: 7.6, d: 15.5, pitch: 79, yaw: 0, fov: 32 }, u => u], [1.24, { x: 0, y: 1.2, z: 2.3, d: 5.6, pitch: 70, yaw: 0, fov: 32 }, u => u], [2.1, { x: 0, y: 1.4, z: .8, d: 17, pitch: 61, yaw: 0, fov: 32 }, u => easeOut(u, 2.2)], [2.95, { x: 0, y: 1.2, z: 1.3, d: 15, pitch: 73, yaw: -4, fov: 34 }], [3.5, { x: 0, y: .9, z: .4, d: 17.5, pitch: 58, yaw: -3, fov: 32 }], [4.9, { x: .1, y: .95, z: 0, d: 19, pitch: 46, yaw: 0, fov: 32 }]], S.t + CUT);

/* ---------- what each page keeps, and what happens between two of them ---------- */
const DR = { f: { x: -4.62, r: 2.70 }, k: { x: .78 }, u: { x: 4.92, r: 1.80 } }, rOf = v => 2.70 * Math.sqrt(v / 243), BASE = -3.05;   // page 5: the area seen from above is the money
const POOL = [{ c: 0, u: 8.41 }, { c: 20, u: 22 }, { c: 15.8, u: 23.5 }], pr = v => .635 * Math.sqrt(v);                                         // page 6: the same rule
const D8 = { x: 4.1, y: -.1, r: .962 };
const ez = (S, k, to, sp = 5) => { const c = S.user['_' + k]; const v = c === undefined || S.still ? to : c + (to - c) * (1 - Math.exp(-(S.dt || 0) * sp)); S.user['_' + k] = Math.abs(v - to) < 1e-4 ? to : v; return S.user['_' + k]; };
const sit = (x, y, r, o = {}) => ({ x, y, r, z: r * (o.h ?? .5) * (1 - (o.sink ?? .28)), rz: r * (o.h ?? .5), gz: 0, wob: .012, dens: 1, flo: 0, ...o });
function wetness(S, i) { const w = S.user.wet[i]; let dry = i === 4 ? 0 : 1; if (w !== undefined && i !== 4) { const a = S.time - w; if (a >= 0 && a < 5) dry = a < .35 ? 1 - smooth(a / .35) : smoother(span(a, 1.6, 5)); } return dry; }
/** n = a page, or a..b with u between them */
function world(S, a, b, u) {
  const f = W.fu, T = S.time, U = W.u, still = a === b, su = smoother(u), near = n => a === n || b === n, on = n => still ? (a === n ? 1 : 0) : a === n ? 1 - u : b === n ? u : 0;
  f.uA.value = a; f.uB.value = b; f.uM.value = still ? 0 : u; W.sec.on = false; W.port.on = false; W.sheetU.uPrint.value = 0; W.sheetU.uSkin.value = 0; BK.visible = SH.visible = false; let drops = [], sheet = true;
  let cam = still ? CAM[a](S) : mixO(CAM[a](S), CAM[b](S), su), lt = still ? LT[a] : mixL(LT[a], LT[b], su);
  f.uSw.value.y = 0; f.uSet.value = 1; f.uFill.value = 9; f.uCar.value = 1; f.uFold.value = 1; f.uStN.value = 0;

  serum(a === 1 ? u : a === 8 && !still ? 1 - smooth(span(u, 0, .08)) * (1 - smooth(span(u, .85, 1))) : 1); W.sheetU.uGlx.value.set(GL(S), a === 1 ? .25 * (1 - smooth(span(u, 0, .3))) : 0); let sheetY, secY; const flat = still && (a === 5 || a === 7 || a === 8), low = still && a === 7;
  U.uAn.value = near(1) ? (still ? 20 : mix(20, 12, u)) : still ? (a === 7 ? 0 : 12) : a === 7 ? 12 * u : b === 7 ? 12 * (1 - u) : 12;
  if (near(1)) { const m = S.user.marks, n = f.uStr.value.length; let k = 0; for (const q of m.slice(-n)) { const age = T - q[2], w = q[3] ? 0 : smooth(span(age, 5.2, 1.6)); f.uStr.value[k++].set(q[0], q[1], 0, age < 0 ? 0 : Math.max(w, .0001)); } f.uStN.value = k; if (k && f.uStr.value[k - 1].w <= .0002) f.uStN.value = 0; }
  if (near(2) || near(3)) for (let i = 0; i < 7; i++) f.uDry.value[i] = a === 1 ? wetness(S, i) * smoother(span(u, .62 + i * .03, .82 + i * .03)) : wetness(S, i);
  if (near(1)) { const st = seat(S); if (still) drops.push(st); else if (b === 2) { const p = sit(2.1, -.75, .5, { h: .72 }), v = easeInOut(span(u, .05, .92), 2), h = Math.sin(Math.PI * v) * 2.2; drops.push({ ...mixO(st, p, v), z: mix(st.z, p.z, v) + h, gz: 0, foot: 1 }); } }
  if (near(2) && !(a === 1)) { const p = sit(2.1 + .02 * Math.sin(T), -.75, .5, { h: .72 }); if (still || a === 2) drops.push({ ...p, a: still ? 1 : 1 - smooth(span(u, .40, .47)) }); } else if (a === 1 && b === 2 && u >= 1) drops = [sit(2.1 + .02 * Math.sin(T), -.75, .5, { h: .72 })];

  if (near(3)) {
    const q = W.sec.mat.uniforms; W.sec.on = true; q.uTime.value = T; q.uK.value = 16 * S.user._k3; q.uCare.value = 1; q.uAl.value = 1; q.uBot.value = -9; q.uKr.value = .8; q.uEdge.value = 0; let sf = 5.62, ky = 0;
    if (still) sheet = false;
    else if (a === 2) { sf = mix(-2.4, 5.62, easeInOut(span(u, .30, 1), 2.2)); q.uCare.value = smooth(span(u, .6, 1)); const e = smoother(span(u, 0, .80)); cam = mixO(CAM[2](S), { ...CAM[3](S) }, e); cam.d = mix(cam.d, 5.5, Math.sin(Math.PI * e) * .35); if (u > .97) sheet = u < .985;
      /* same figure in and out: page 3 keeps the swatches of page 2, no need to work them out twice */
      f.uB.value = 2; f.uM.value = 0; q.uEdge.value = Math.sin(Math.PI * span(u, .30, 1));
      /* one drop all the way: where the camera sees it on the swatch, then riding on the rising surface */
      W.camera(cam); const pz = .2592, [dx, dy] = W.toStage(2.1, -.75, pz), [ex] = W.toStage(2.6, -.75, pz), w = smoother(span(u, .45, .86)); q.uK.value = mix(dx / 80, 16 * S.user._k3, w); ky = mix((720 - dy) / 80, sf + .62, w); q.uKr.value = u < .40 ? 0 : mix((ex - dx) / 80, .8, w);
      sheetY = [clamp(sf / 9 - .03), 1.01]; secY = [0, Math.max(sf + 1.8, ky + q.uKr.value + .2) / 9]; if (sf < -.2) sheetY = undefined; }
    else { const v = u; ky = mix(6.24, 3.9, easeInOut(span(v, .02, .55), 1.8)) - 1.5 * easeIn(span(v, .6, .95), 2); q.uKr.value = .8 * (1 - easeIn(span(v, .72, .93), 2)); sf = 5.62 + 14 * easeIn(span(v, 0, .72), 1.7); q.uBot.value = mix(-3.2, 11.5, easeInOut(span(v, .30, .98), 1.9)); if (v < .26) { cam = CAM[3](S); lt = LT[3]; sheet = false; f.uM.value = 0; f.uB.value = 3; } else { f.uA.value = f.uB.value = 4; f.uM.value = 0; const e = 1 - easeOut(span(v, .30, 1), 2.4), c = CAM[4](S); cam = { ...c, d: c.d + 9 * e, pitch: c.pitch - 20 * e, yaw: c.yaw + 26 * e }; lt = LT[4]; sheetY = [0, (q.uBot.value + 1) / 9]; secY = [(q.uBot.value - 2.6) / 9, 1.01]; } }
    q.uSurf.value = sf; q.uKy.value = ky || sf + .62 ;
  }
  if (near(4)) {
    const n = BK.un; f.uWh.value.set(0, 0, 3, 0); n.uWhirl.value.set(0, 0, 3, 0); n.uOut.value = 0; BK.visible = true; BK.position.set(0, 0, 0); BK.rotation.set(0, 0, 0);
    const pk = still ? S.user._p4 : 0, g = still ? W4.pk : [0, 0]; n.uPk.value.set(g[0], g[1], pk || 0, 0); f.uPoke.value.set(g[0], g[1], pk || 0, a === 3 ? smooth(span(u, .75, 1)) : b === 5 ? 1 - smooth(span(u, 0, .3)) : 1);
    if (a === 3) { if (u < .26) BK.visible = false; n.uOut.value = 1 - easeOut(span(u, .34, .995), 1.7); }
    if (a === 4 && b === 5) { const w = smoother(span(u, 0, .62)); n.uWhirl.value.set(w, w * 3.2, 3, 0); f.uWh.value.set(smooth(span(u, .0, .4)) * (1 - smooth(span(u, .62, .9))), w * 3.2, 3, 0); cam = mixO(CAM[4](S), CAM[5](S), smoother(span(u, .12, .95))); cam.d -= 3.5 * Math.sin(Math.PI * smoother(span(u, .0, .9))); if (u > .72) BK.visible = false; }
  }
  if (near(5)) {
    const k = S.user._k5, kr = rOf(mix(114, 138.95, k)), pt = W.sheetU; let pa = 1; const wob = i => .003 * Math.sin(T * 1.1 + i * 2);
    let L = [[DR.f.x, 2.70, 0], [DR.k.x, kr, 1], [DR.u.x, 1.80, 2]].map(([x, r, i]) => sit(x, BASE + r, r, { rx: r * (1 + wob(i)), ry: r * (1 - wob(i)), h: .46, sink: .12, dens: [.55, 1.15, .32][i], caus: .45, ior: 1.33 }));
    if (a === 4) { pa = smooth(span(u, .74, .98)); L = L.map((d, i) => { const v = easeInOut(span(u, .44 + i * .05, .90 + i * .05), 2), g = backOut(span(u, .42 + i * .05, .88 + i * .05), 1.2), aa = (1 - v) * 4 + i * 2.1, q = (1 - v) * 2.6 * v; return { ...d, x: mix(3, d.x, v) + Math.cos(aa) * (q + 1.9 * (1 - v)), y: mix(0, d.y, v) + Math.sin(aa) * (q + 1.9 * (1 - v)), r: d.r * g, rx: d.rx * g, ry: d.ry * g, rz: d.rz * g * (1 + .5 * (1 - v)), z: d.z * g + 1.6 * Math.sin(Math.PI * v), a: smooth(span(u, .42, .5)) }; }).filter(d => d.r > .01); }
    if (b === 6) { pa = 1 - smooth(span(u, 0, .22)); L = L.map((d, i) => { const v = easeInOut(span(u, .04 + i * .03, .66 + i * .03), 1.8), t = [[-17.5, -2.4], [2.95, 0], [18.5, 4.2]][i], fl = i === 1 ? smooth(span(u, .46, .72)) : 0, s = mix(1, i === 1 ? 1.5 : 1, fl), hp = Math.sin(Math.PI * v) * .9; return { ...d, x: mix(d.x, t[0], v), y: mix(d.y, t[1], v) + (i === 1 ? .8 : -.6) * Math.sin(Math.PI * v), rx: d.rx * s, ry: d.ry * s, rz: d.rz * (1 - fl * .88) * (1 + .3 * hp), z: d.z * (1 - fl * .7) + hp + .35 * v, a: i === 1 ? 1 - smooth(span(u, .60, .76)) : 1 }; }); }
    pt.uPrint.value = pa * .92; pt.uPK.value = smooth(k); drops.push(...L);
  }
  if (near(6)) {
    const y = S.user._y6, i = Math.min(1, Math.floor(y)), fr = smooth(y - i), c0 = [3.35, pr(20), pr(15.8)], v0 = POOL.map(p => pr(p.u)); let g = a === 5 ? smoother(span(u, .55, .98)) : 1;
    f.uTilt.value.set(mix(c0[i], c0[i + 1], fr) * g, mix(v0[i], v0[i + 1], fr) * g, clamp(.18 + .5 * y) * smooth(span(g, .72, 1)), 1 - smooth(y));
    if (b === 6 || still) { const tl = (y - 1) * 2.2; cam.roll = (cam.roll || 0) + tl * (still ? 1 : su); }
    { const e = a === 5 ? span(u, .80, .97) : 1; drops.push({ x: 5.42, y: 2.7, z: 1.42 + 3.2 * (1 - e) * (1 - e), r: .38, gz: 1.0, foot: .8, a: still ? 1 : a === 5 ? smooth(span(u, .80, .88)) : 1 - smooth(span(u, 0, .08)) }); }
  }
  if (near(7)) { SH.visible = b === 7 && !still ? false : true; const n = SH.un; n.uIn.value = 9; n.uSk.value = 0; n.uLv.value = S.user._v7; const pk = still ? S.user._p7 : 0; n.uPk.value.set(W4.pk[0], W4.pk[1], pk || 0, 0); SH.big.position.set(...BIG.p);
    if (b === 8) { const w = smoother(span(u, .08, .78)); n.uSk.value = w; SH.big.position.z -= w * 5.2; if (u > .8) SH.visible = false; cam = mixO(CAM[7](S), CAM[8](S), smoother(span(u, .18, 1))); } }
  if (near(8)) {
    f.uD8.value.set(D8.x, D8.y, D8.r, 0); f.uLay.value = a === 7 ? 0 : S.user._l8 * (b === 9 ? 1 - smooth(span(u, 0, .4)) : 1); W.sheetU.uSkin.value = a === 7 ? smooth(span(u, .40, .7)) : b === 9 ? 1 - smooth(span(u, .1, .5)) : 1;
    let d = sit(D8.x + .04 * Math.sin(T * .5) * 0, D8.y, D8.r, { h: .62, sink: .18, deep: clamp((S.user._l8 || 0) / 10), wob: .01 + .006 * Math.sin(T) });
    if (a === 7) { const v = span(u, .42, .90), q = spring(span(u, .87, 1), 1.5, 5); d.z += 9 * (1 - v * v) * (v < 1 ? 1 : 0); d.a = smooth(span(u, .42, .48)); d.rz *= mix(1.5, 1, q); d.deep = 0; }
    if (b === 9) { const v = easeInOut(span(u, .02, .26), 2); d.rx = d.ry = d.r * (1 + .75 * v); d.rz *= 1 - .94 * v; d.z = d.rz * mix(.82, .7, v); d.dens = (d.dens ?? 1) * (1 + 2.6 * v); d.a = 1 - smooth(span(u, .08, .20)); d.dens = 1 - .6 * v; }
    drops.push(d);
  }
  if (near(9)) { for (let i = 0; i < 10; i++) f.uKeep.value[i] = (still ? 1 : easeInOut(span(u, .42 + (9 - i) * .035, .68 + (9 - i) * .035), 1.6)) * S.user['_w' + i]; { let k = 0; for (const i of [0, 1, 3, 4, 6, 7, 9]) k += S.user['_w' + i]; f.uGl9.value = smooth(span(1 - k / 7, .35, 1)); } f.uCar9.value = 1; if (!still) lt = mixL(LT[8], LT[9], smoother(span(u, .05, .95))); else { const L = LT[9]; lt = { ...L, L: [L.L[0], L.L[1] + S.py * -.35 + .05 * Math.sin(T * .25), L.L[2] + S.px * .10 + .03 * Math.sin(T * .33)] }; } }
  return { cam, lt, drops, sheet, sheetY, secY, flat, low };
}
const seat = S => { const T = S.time, bob = .03 * Math.sin(T * .9), r = 1.42; return { x: 3.55 + .10 * Math.sin(T * .31), y: 1.85 + .06 * Math.sin(T * .43 + 1), r, z: r * (.86 + bob * .4), rx: r * (1 + bob * .3), ry: r * (1 + bob * .3), rz: r * (.9 + bob), gz: 0, wob: .018, dens: .78, flo: .46 }; };
const W4 = { pk: [0, 0] }, BIG = { p: [-7.2, -4.35, 1.3] };
function paint(o, keep) { setLight(o.lt); W.camera(o.cam); W.setDrops(o.drops); W.render({ sheet: o.sheet, sheetY: o.sheetY, secY: o.secY, flat: o.flat, low: o.low, keep }); }

/* ---------- words ---------- */
let TX = {}; const TS = { 1: .62, 2: .77, 3: .64, 4: .70, 5: .76, 6: .72, 7: .76, 8: .70, 9: .64 };
function words(S) {
  for (const n of [S.scene, S.from]) {
    const L = TX[n]; if (!L) continue; const isIn = n === S.scene, back = S.dir < 0;
    if (S.settled && !isIn) continue;
    L.forEach((e, k) => {
      let v = 1, t = S.t, D = S.dur;
      if (isIn && !S.settled) v = S.intro ? span(t, 4.8 + e.i * .12, 5.7 + e.i * .1) : (() => { const a = D * TS[n], g = D * .99 - a; return span(t, a + g * .5 * e.o, a + g * (.5 * e.o + .5)); })();
      if (!isIn) v = 1 - span(t, e.i * .02 + e.j * .008, e.i * .02 + e.j * .008 + .34);
      v = clamp(v); if (S.settled) v = 1; const key = v.toFixed(3); if (e.v === key) return; e.v = key; const q = isIn ? 1 - expoOut(v) : 1 - smooth(v); let tr = '';
      if (e.ch) { const h = hash(e.j * 7.3 + n) - .5; tr = n === 2 ? `translate(${(-26 * q).toFixed(2)}px,0) skewX(${(18 * q).toFixed(2)}deg)` : n === 3 ? `translateY(${((isIn ? -46 : 60) * q).toFixed(2)}px) scaleY(${(1 + q * .5).toFixed(3)})` : n === 4 ? `translate(${(h * 90 * q).toFixed(2)}px,${(h * -70 * q).toFixed(2)}px) rotate(${(h * 90 * q).toFixed(2)}deg)` : n === 5 ? `scale(${(1 - q * .75).toFixed(3)})` : n === 6 ? `translate(${((isIn ? -60 : 70) * q).toFixed(2)}px,${(14 * q * h).toFixed(2)}px)` : n === 7 ? `translateY(${(40 * q).toFixed(2)}px)` : `scale(${(1 + q * .35).toFixed(3)})`; }
      else tr = `translateY(${((isIn ? 14 : -8) * q).toFixed(2)}px)`;
      e.el.style.opacity = (1 - q).toFixed(3); e.el.style.transform = q ? tr : 'none';
    });
  }
}
const YR = [['2021년 값은 자료에 없음', '중국 · 이때는 미국보다 컸다 (크기는 값이 아님)'], ['약 20억 달러', '중국 · 2025년'], ['15.8억 달러', '중국 · 전체의 14.2%']], YU = [['8.41억 달러', '미국 · 2021년'], ['22억 달러', '미국 · 2025년'], ['23.5억 달러', '미국 · 전체의 21.1%']];
let last = {};
const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };

createStage({
  slug: '33-k-beauty', total: 9, intro: 6.15, enter: { 2: 2.1, 3: 2.2, 4: 2.5, 5: 2.5, 6: 2.3, 7: 2.4, 8: 2.4, 9: 2.4, default: 2.2 },
  user: { marks: [], wet: {}, k3: .5, k5: 0, y6: 1, v7: 2, l8: 0, off: [], p4: 0, p7: 0 },
  init(S) {
    W = new World($('#gl')); const f = W.fu; f.cPeach.value.copy(col(C.peach)); f.cCream.value.copy(col(C.cream)); f.cApri.value.copy(col(C.apri)); f.cAmber.value.copy(col(C.amber)); f.cOmi.value.copy(col(C.omi));
    /* everything a page needs is worked out here, page by page, before the first picture */
    const bake = {
      1: () => {
    const w = 1720, h = 832; f.uT1.value.set(T1.x, T1.y, T1.w, T1.h);
    f.tT1.value = letters(w, h, [{ text: '피부는', x: 100, y: 352, size: 340, rtl: 1 }, { text: '유행이 아니다', x: 90, y: 752, size: 262, fit: 1530 }], T1.w / w, (l, x) => lineU(l, T1.x + x * T1.w)); },
      4: () => { BK = book(W); },
      5: () => {
    { /* page 5: what is printed on the box, under the drops */ const c = document.createElement('canvas'); c.width = 2048; c.height = 1152; const g = c.getContext('2d'), R = { x: -8.8, y: -4.95, w: 17.6, h: 9.9 }, X = x => (x - R.x) / R.w * 2048, Y = y => (1 - (y - R.y) / R.h) * 1152, q = 2048 / R.w; g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1152); g.globalCompositeOperation = 'lighter'; W.sheetU.uPrintR.value.set(R.x, R.y, R.w, R.h);
      g.fillStyle = 'rgb(150,0,0)'; for (let y = -3.62; y < .9; y += .44) g.fillRect(X(-8.05), Y(y), 16.1 * q, 1.6); g.fillStyle = 'rgb(255,0,0)'; g.fillRect(X(-8.05), Y(2.55), 16.1 * q, 5); g.fillRect(X(-8.05), Y(-3.62), 16.1 * q, 5);
      const num = (t, x, y, s, col) => { g.fillStyle = col; g.font = `${s * q}px Title`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.letterSpacing = '-0.03em'; g.fillText(t, X(x), Y(y - s * .36)); }; num('243', DR.f.x, BASE + 2.70, 1.5, 'rgb(255,0,0)'); num('108', DR.u.x, BASE + 1.80, 1.05, 'rgb(255,0,0)'); num('114', DR.k.x, BASE + rOf(114), 1.08, 'rgb(0,255,0)'); num('139', DR.k.x, BASE + rOf(138.95), 1.18, 'rgb(0,0,255)');
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; W.sheetU.tP.value = t; } },
      7: () => { SH = shelf(W);
    { const b = SH.big, m = new THREE.Matrix4(); m.makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)); b.quaternion.setFromRotationMatrix(m); b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .70)); b.scale.set(11.6, 11.6, 16.6); } },
      9: () => {
    f.uT9.value.set(T9.x, T9.y, T9.w, T9.h); f.tT9.value = letters(1200, 692, [{ text: '오늘 밤,', x: 70, y: 290, size: 250 }, { text: '덜  바를  것은?', x: 60, y: 610, size: 200, fit: 1090 }], T9.w / 1200); }
    };
    BK = SH = {}; for (const n in bake) if (!S.page || +n === S.page || +n === S.page - 1) bake[n](); // the page of slide K on a Mac shows the turn K-1 > K and scene K: nothing else is made there
    $('#tags').innerHTML = Array.from({ length: 7 }, (_, i) => `<span data-l>${i === 4 ? '피부' : '유행'}</span>`).join(''); { W.camera(CAM[2]({ px: 0, py: 0 })); $$('#tags span').forEach((e, i) => { e.style.left = W.toStage(-6.3 + 2.1 * i, -3.9)[0].toFixed(1) + 'px'; }); }
    $$('section').forEach(s => { const n = +s.dataset.scene, L = []; let i = 0; s.querySelectorAll('[data-c],[data-l]').forEach(e => { if (e.hasAttribute('data-c')) split(e).forEach((c, j) => L.push({ el: c, ch: 1, i: 0, j })); else L.push({ el: e, ch: 0, i: i++, j: 0 }); }); const mj = Math.max(1, ...L.map(e => e.j)), mi = Math.max(1, i - 1); L.forEach(e => { e.o = e.ch ? e.j / mj * .8 : e.i / mi; }); TX[n] = L; });
    show = sceneBlocks($('#stage'));
    /* hands */
    const U = S.user, live = () => !S.still && S.settled; let drag = null;
    addEventListener('pointerdown', e => { if (!live() || e.target.tagName === 'BUTTON') return; const [gx, gy] = W.toGround(S.x, S.y); drag = { x: S.x, y0: S.user.y6, gy };
      if (S.scene === 1) S.user.marks.push([gx, gy, S.time, 1]);
      if (S.scene === 2) { const i = Math.floor((gx + 7.35) / 2.1); if (i >= 0 && i < 7 && gy < .6) S.user.wet[i] = S.time; }
      if (S.scene === 5) { const d = Math.hypot(gx - DR.k.x, gy - BASE - 1.9); if (d < 2.2) S.user.k5 = S.user.k5 ? 0 : 1; }
      if (S.scene === 8) S.user.l8 = S.user.l8 >= 10 ? 0 : S.user.l8 + 1;
      S.touch(); });
    addEventListener('pointermove', () => { if (!live() || !S.down || !drag) return; const [gx, gy] = W.toGround(S.x, S.y);
      if (S.scene === 1) { const m = S.user.marks, l = m[m.length - 1]; if (!l || Math.hypot(l[0] - gx, l[1] - gy) > .55) { m.push([gx, gy, S.time, 0]); if (m.length > 16) m.splice(0, m.length - 16); } }
      if (S.scene === 3) S.user.k3 = clamp(S.x / 1280, .16, .84);
      if (S.scene === 6) S.user.y6 = clamp(drag.y0 + (S.x - drag.x) / 260, 0, 2);
      if (S.scene === 9) { const g0 = drag.gy ?? gy; drag.gy = gy; if (gx > 1.6) { const at = v => Math.floor((v + 3.05) / .66), lo = Math.min(at(g0), at(gy)), hi = Math.max(at(g0), at(gy)); for (let i = Math.max(0, lo); i <= Math.min(9, hi); i++) if (![2, 5, 8].includes(i) && !S.user.off.includes(i)) S.user.off = [...S.user.off, i]; } } });
    addEventListener('pointerup', () => { if (S.scene === 6 && drag) S.user.y6 = Math.round(S.user.y6); drag = null; S.touch(); });
    $('#kb').addEventListener('click', () => { S.user.k5 = S.user.k5 ? 0 : 1; S.touch(); });
    $$('#yr button').forEach(b => b.addEventListener('click', () => { S.user.y6 = +b.dataset.y; S.touch(); })); $$('#lv button').forEach(b => b.addEventListener('click', () => { S.user.v7 = +b.dataset.v; S.touch(); }));
  },
  resize(S) { if (W) W.resize(S); },
  draw(S) {
    show(S); const u = W.u, U = S.user, sc = S.scene; u.uTime.value = S.time;
    ez(S, 'k3', U.k3, 9); ez(S, 'k5', U.k5, 3.2); ez(S, 'y6', U.y6, 4); ez(S, 'v7', [.55, .80, .94][U.v7], 4); ez(S, 'l8', U.l8, 4); for (let i = 0; i < 10; i++) ez(S, 'w' + i, U.off.includes(i) ? 0 : 1, 5);
    const over = S.active && S.settled && !S.still, mv = Math.hypot(S.x - (last.mx ?? S.x), S.y - (last.my ?? S.y)); last.mx = S.x; last.my = S.y;
    ez(S, 'p4', sc === 4 && over && (mv > .5 || S.down) ? 1 : 0, mv > .5 || S.down ? 16 : .9); ez(S, 'p7', sc === 7 && over && S.y < 400 && S.x !== 640 ? 1 : 0, 4);
    if (S.intro && !S.settled) { const o = world(S, 1, 1, 0); const c1 = CAM[1](S), e = smoother(span(S.t + CUT, 3.4, 5.2)), a = introCam(S), c = {}; for (const k in c1) c[k] = mix(a[k] ?? 0, c1[k], e); const tw = S.t + CUT, wl = smoother(span(tw, 1.9, 2.5)) * (1 - smoother(span(tw, 3.0, 3.7))); setLight(wl > 0 ? mixL(o.lt, { ...o.lt, L: [-.50, -.62, .52] }, wl) : o.lt); /* while the wave comes, the light stands in front of it */ W.camera(c); cover(S); W.render(); }
    else {
      const st = !S.from || S.settled, lo = st ? sc : Math.min(S.from, sc), hi = st ? sc : Math.max(S.from, sc), v = st ? 0 : S.dir > 0 ? S.p : 1 - S.p;
      if (sc === 4 || sc === 7) { W.camera(CAM[sc](S)); W4.pk = W.toGround(S.x, S.y, sc === 7 ? .6 : .3); }
      if (lo === 6 && hi === 7) {
        /* page 6 does not move while the drop grows: it is drawn once, as it is where this turn touches it (its first moment, or its last one on the way back) */
        const e = v, at = S.time - S.t + (S.dir > 0 ? 0 : S.dur), fz = W.frozen, k6 = `${S.from}>${sc}|${U._y6.toFixed(3)}`, P = W.port.mat.uniforms;
        W.camera(CAM[6](S)); const [sx, sy] = W.toStage(5.42, 2.7, 1.42);
        if (!fz || fz.k !== k6 || Math.abs(fz.at - at) > (S.still ? .001 : 1.5)) { const S6 = Object.create(S, { time: { value: at } }), o = world(S6, 6, 6, 0); u.uTime.value = at; W.port.on = false; paint(o, true); u.uTime.value = S.time; W.frozen = { k: k6, at }; }
        const g = easeIn(span(e, 0, 1), 1.9), q = smoother(span(e, 0, .72)), R = mix(.034, 2.6, g);
        P.uPt.value.set(mix(sx / 1280, .5, q), mix(1 - sy / 720, .5, q) + .10 * Math.sin(Math.PI * span(e, 0, .8)), R * smooth(span(e, 0, .05)) + 1e-4, 1 - smoother(span(e, .55, .97))); P.uPq.value.set(Math.PI * (1 - smoother(span(e, .30, .92))), mix(.40, R / .55, smoother(span(e, .40, .985))), 0);
        const o = world(S, 7, 7, 0); W.port.on = true; paint(o); W.port.on = false;
      } else paint(world(S, lo, hi, v));
    }
    if (!(!S.settled && Math.min(S.from, sc) === 6 && Math.max(S.from, sc) === 7)) W.frozen = null;
    words(S);
    /* numbers that follow the hand */
    if (sc === 5 || S.from === 5) { const k = U._k5; put('kv', k > .5 ? '1~11월 139억 달러' : '114억 달러', v => { $('#kv').textContent = v; }); put('kb', U.k5 ? '2025년으로 되돌리기' : '한국 방울을 눌러 2026년 보기', v => { $('#kb').textContent = v; }); const o = sc === 5 ? smooth(k) * (S.settled ? 1 : 0) : 0; put('kt', o.toFixed(3), v => { $('#kt').style.opacity = v; }); }
    if (sc === 6 || S.from === 6) { const i = clamp(Math.round(U.y6), 0, 2); put('y6', i, () => { $('#cv').textContent = YR[i][0]; $('#cn').textContent = YR[i][1]; $('#uv').textContent = YU[i][0]; $('#un').textContent = YU[i][1]; $('#cv').style.fontSize = i ? '' : '30px'; $$('#yr button').forEach((b, k) => b.classList.toggle('on', k === i)); }); }
    if (sc === 7 || S.from === 7) { put('v7', Math.round(U._v7 * 100) + '%', v => { $('#lvn').textContent = v; }); put('v7b', U.v7, i => $$('#lv button').forEach((b, k) => b.classList.toggle('on', k === i))); const o = S.settled && sc === 7 ? 1 : sc === 7 ? smooth(span(S.p, .75, .98)) : 1 - smooth(span(S.t, 0, .3)); put('lvo', o.toFixed(3), v => { $('#lv').style.opacity = v; }); }
    if (sc === 8 || S.from === 8) put('l8', U.l8, v => { $('#ly b').textContent = v; $('#ly span').textContent = v === 0 ? '아무 데나 눌러 덧발라 보세요' : v < 5 ? '덧바르는 중' : v < 10 ? '겹칠수록 탁해진다' : '방울은 그대로인데, 맑음이 사라졌다'; });
    if (sc === 9 || S.from === 9) { const n = 10 - U.off.length, z = S.settled && sc === 9 ? smooth(span(3.6 - (10 - [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((a, i) => a + 1 - U['_w' + i], 0)) + 0, 0, .55)) : 0; put('k9', n, v => { $('#kh').textContent = v === 10 ? '오른쪽 줄을 문질러 하나씩 덜어 보세요' : v > 3 ? `${v}줄 남았습니다` : '셋이면 됩니다'; }); put('t9', z.toFixed(3), v => { $$('#three span').forEach((e, i) => { const [, y] = W.toStage(5, -3.05 + .66 * ([8, 5, 2][i] + .5), .3); e.style.top = (y - 60).toFixed(1) + 'px'; e.style.opacity = v; }); }); }
  }
});
