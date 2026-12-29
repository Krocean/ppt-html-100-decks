import { createStage, sceneBlocks, split, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, spring, backOut } from './stage.js';
import { makeWorld, engraved, wheels, U } from './world.js';
import { makeStrands, YEND } from './strands.js';
import { sand, boxes, nobody, stoneR } from './props.js';
import { CLOSES, years, warp, crest, XTOP, XEND, TOP, LAST } from './data.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let W, X, sandM, boxM, show, G = {}, mil = [], secs = {};
const INTRO = 6.5, SLOPE = Math.atan(.0999);
const fmt = (v, d = 2) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const kor = d => `${+d.slice(0, 4)}. ${+d.slice(5, 7)}. ${+d.slice(8, 10)}.`;

/* ---------- keyed values ---------- */
/** smooth curve through [t, a, b, ...] rows; "e" as the last entry of a row stops the movement there */
function track(rows) {
  const n = rows.length, T = rows.map(r => r[0]), D = rows.map(r => r.filter(v => typeof v === 'number').slice(1)), stop = rows.map(r => r[r.length - 1] === 'e'), m = D[0].length;
  const tan = D.map((d, i) => d.map((v, k) => { if (stop[i] || i === 0 || i === n - 1) return 0; return ((D[i + 1][k] - D[i][k]) / (T[i + 1] - T[i]) * (T[i] - T[i - 1]) + (D[i][k] - D[i - 1][k]) / (T[i] - T[i - 1]) * (T[i + 1] - T[i])) / (T[i + 1] - T[i - 1]); }));
  return t => { if (t <= T[0]) return D[0].slice(); if (t >= T[n - 1]) return D[n - 1].slice(); let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u; const o = []; for (let k = 0; k < m; k++) o.push(D[i][k] * (2 * u3 - 3 * u2 + 1) + tan[i][k] * h * (u3 - 2 * u2 + u) + D[i + 1][k] * (3 * u2 - 2 * u3) + tan[i + 1][k] * h * (u3 - u2)); return o; };
}
const lerpO = (a, b, u) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'number' ? mix(a[k], b[k] ?? a[k], u) : a[k] && typeof a[k] === 'object' ? lerpO(a[k], b[k] || a[k], u) : u < .5 ? a[k] : b[k]; return o; };
/** from one camera to another with an even change of size (the logarithm moves evenly, so a long pull-back never stalls) */
function zoomCam(a, b, u) {
  if (u <= 0) return { ...a }; if (u >= 1) return { ...b };
  const ta = Math.tan(a.fov * Math.PI / 360), tb = Math.tan(b.fov * Math.PI / 360), qa = a.z * ta, qb = b.z * tb, q = Math.exp(mix(Math.log(qa), Math.log(qb), u)), g = Math.abs(qb / qa - 1) > .02 ? (q - qa) / (qb - qa) : u, f = Math.exp(mix(Math.log(ta), Math.log(tb), u)), m = {};
  for (const k of ['x', 'y', 'tx', 'ty', 'tz', 'roll']) m[k] = mix(a[k], b[k], g); m.z = q / f; m.fov = Math.atan(f) * 360 / Math.PI; return m;
}
/** a camera that puts world point (wx, wy, 0) at stage px (sx, sy) with ppu px per unit, looking down by "el" */
function shotAt(wx, wy, sx, sy, ppu, fov = 12.2, el = 0) { const z = 360 / ppu / Math.tan(fov * Math.PI / 360), x = wx + (640 - sx) / ppu, ty = wy + (sy - 360) / ppu / Math.cos(el); return { fov, x, y: ty + Math.sin(el) * z, z: Math.cos(el) * z, tx: x, ty, tz: 0, roll: 0 }; }

/* ---------- the still picture of every scene ---------- */
const CAM1 = { fov: 12.2, x: 9.55, y: 12.4, z: 58, tx: 9.55, ty: 3.62, tz: 0, roll: 0 };
const RING = [-520, -200, 17.4], STRIP = [330, -262, 96, 1.25];
const CAM8 = shotAt(9.2, 0, 62, 636, 113, 12.2, .12), V8 = .42, CAM9 = shotAt(9.5, 0, 640, 408, 60.5, 12.2, .10), V9 = .50;
const base = S => ({ note: { s: 1, rx: S.py * .014, ry: S.px * .02, rz: 0, x: 0, y: 0, z: 0 }, cam: { ...CAM1 }, desk: 0, frame: 0, under: 0, sun: 0, sunR: 190, sunX: -34, sunY: -34, vig: 1, vr: { a: 572, b: 500, c: -236, d: -160 }, V: 1, front: 40, lag: 1.4, hill: 0, head: 1, w: 0, thread: 0, latent: 0, kick: 0, open: 1, dark: 0, zoom: 1, sa: 1, rise: 1, h1: 0, h2: 0, maskA: 0, sandIn: 0, sandOut: 0, boxIn: 0, boxOut: 0, spin: 0, plank: 0, bend: 0, lean: 1, tick: 1 });
/** page 9: how far the two pillars are gone, from the moment of the click */
const cutOf = S => { const u = S.user, k = S.still ? 1 : S.time < u.cutAt ? 1 : clamp((S.time - u.cutAt) / 1.15); return mix(1 - u.cut, u.cut, smoother(easeOut(k, 1.6))); };
const LOOK = {
  1: S => { const t = S.time; return { ...base(S), note: { s: 1, rx: -.075 + S.py * .13 + .012 * Math.sin(t * .5), ry: .085 + S.px * .24 + .018 * Math.sin(t * .37 + 1), rz: .010 + .003 * Math.sin(t * .3), x: 0, y: -2, z: 0 }, thread: 1, latent: smooth(span(Math.abs(S.px), .12, .75)) * .92 + .20 * smooth(span(Math.sin(t * .5), .4, 1)) * (1 - smooth(span(Math.abs(S.px), 0, .3))), desk: 1, frame: 1, under: 1, sun: 1, open: 0, hill: 1, w: 3, sa: 0, rise: 0, h1: 1, h2: 1 }; },
  2: S => ({ ...base(S), cam: shotAt(0, .1, 170, 660, 1100), zoom: 18, }),
  3: S => ({ ...base(S) }),
  4: S => ({ ...base(S), under: .55, sandIn: 1 }),
  5: S => ({ ...base(S), maskA: smooth(span(S.user.d, .55, 1)), sandIn: 1, sandOut: 1, note: { s: 1, rx: S.py * .012, ry: S.px * .015, rz: -SLOPE * S.user.d, x: 0, y: 0, z: 0 } }),
  6: S => ({ ...base(S), under: .5, h1: 1 }),
  7: S => ({ ...base(S), dark: 1, boxIn: 1 }),
  8: S => ({ ...base(S), cam: { ...CAM8 }, V: V8, hill: 1, w: 4, vr: { a: 760, b: 700, c: -292, d: -262 } }),
  9: S => ({ ...base(S), cam: { ...CAM9 }, V: V9 * mix(1, .5542, cutOf(S)), hill: 1, w: 3, vr: { a: 598, b: 566, c: -60, d: -46 }, under: .6, h1: 1, bend: cutOf(S) })
};

/* ---------- opening ---------- */
const X_LOW = warp(years('2026-11-25')), LOW = 4.69751;
const tipX = track([[0, .0], [.12, .25], [1.38, 7.86], [1.72, 7.98, 'e'], [2.02, 8.9], [2.42, 11.2], [2.95, XTOP - .02, 'e'], [3.38, XTOP + .004, 'e'], [3.62, XTOP + .10], [4.55, X_LOW, 'e'], [4.75, X_LOW], [5.7, XEND, 'e']]);
const grow = track([[0, 1], [1.7, 1, 'e'], [2.5, 1.5], [2.95, 1.62, 'e'], [4.52, 1.62, 'e'], [4.9, 1.0, 'e']]);
//            t     cam: x  y  z   target x y z   fov  roll      (y values are heights of the drawing BEFORE the vertical stretch)
const fly = track([
  [0, 2.6, 2.6, 15, 2.6, 2.75, 0, 27, 0],
  [1.35, 7.2, 3.6, 15, 7.2, 4.0, 0, 27, 0],
  [1.72, 8.0, 3.2, 10.5, 8.1, 3.75, 0, 30, -.02],
  [2.05, 8.5, 2.4, 6.4, 7.6, 2.9, 0, 60, -.13],
  [2.42, 10.5, 3.9, 6.3, 9.5, 4.7, 0, 66, .10],
  [2.98, 13.7, 8.35, 12.2, 13.75, 8.5, 0, 50, 0],
  [3.40, 13.9, 8.85, 11.2, 13.95, 8.6, 0, 49, 0],
  [3.72, 14.75, 9.5, 5.6, 15.1, 7.7, 0, 66, .16],
  [4.15, 16.2, 6.9, 4.4, 16.8, 4.9, .3, 84, .42],
  [4.50, 19.5, 6.6, 5.4, 19.7, 6.2, 0, 54, .05],
  [4.75, 19.7, 6.4, 5.9, 19.8, 6.2, 0, 51, 0],
  [5.20, 19.8, 6.4, 6.2, 19.8, 6.2, 0, 51, 0]
]);
function opening(S) {
  const t = S.t, end = LOOK[1](S), k = tipX(t)[0], V = t < 4.52 ? grow(t)[0] : mix(1.62, 1, spring(span(t, 4.52, 5.2), 1.6, 4.5));
  const c = fly(t), o = lerpO(end, end, 0);
  const pv = (y, q = smooth(span(t, 4.2, 4.5))) => mix(y * V, LOW * V + y - LOW, q);        // at the bottom the eye rests on the valley, whatever the mountain does
  const cam = { x: c[0], y: pv(c[1]), z: c[2], tx: c[3], ty: pv(c[4]), tz: c[5], fov: c[6], roll: c[7] };
  // the blow at the bottom
  const hit = t - 4.54, sh = hit > 0 ? Math.exp(-hit * 6.5) : 0; cam.y += -sh * .34 * Math.sin(hit * 46); cam.x += sh * .10 * Math.sin(hit * 37);
  // trembling before the leap
  const tw = smooth(span(t, 1.4, 1.62)) * (1 - span(t, 1.8, 1.95)); cam.x += tw * .035 * Math.sin(t * 95); cam.y += tw * .03 * Math.sin(t * 121);
  const out = easeInOut(span(t, 4.72, 6.1), 3.2);
  const m = zoomCam(cam, CAM1, out);
  o.cam = m; o.V = out >= 1 ? 1 : V;
  const n = easeInOut(span(t, 4.85, 6.35), 2.6), nz = end.note; o.note = { s: mix(1.27, nz.s, n), rx: mix(0, nz.rx, n) + Math.sin(n * Math.PI) * -.10, ry: mix(0, nz.ry, n) + Math.sin(n * Math.PI) * .10, rz: mix(0, nz.rz, n) - Math.sin(n * Math.PI) * .035, x: 0, y: mix(0, nz.y, n), z: 0 };
  o.desk = 1; o.thread = backOut(span(t, 5.55, 6.25), 1.1); o.vig = smooth(span(t, 5.0, 5.7)); o.frame = 1; o.under = mix(.35, 1, span(t, 5.2, 5.8));
  const su = expoOut(span(t, 2.62, 3.5)), so = easeInOut(span(t, 4.55, 6.0)); o.sun = span(t, 2.6, 2.95); o.sunR = mix(mix(40, 470, su), 190, so); o.sunY = mix(46, -34, so); o.sunX = mix(0, -34, so); o.spin = 7 * expoOut(span(t, 2.6, 4.4)) - 7;
  // the tip of the line, and the wave of engraving that runs behind it
  o.head = t >= 5.7 ? 1 : W.line.find(k); o.front = t < 1.72 ? k - 4.4 : t < 4.5 ? mix(k - 4.4, k + .28, smooth(span(t, 1.72, 2.1))) : mix(k + .28, 21.5, smooth(span(t, 4.5, 4.9)));
  if (t > 5.2) o.front = mix(21.5, 40, span(t, 5.2, 6.2)); o.lag = mix(1.7, .55, smooth(span(t, 1.8, 2.3))); if (t > 4.5) o.lag = mix(.55, 1.4, span(t, 4.5, 5.6)); o.kick = (hit > 0 ? Math.exp(-hit * 4.2) : 0) + .42 * smooth(span(t, 1.9, 2.4)) * (1 - smooth(span(t, 3.5, 4.1))); o.latent = 0; o.w = mix(mix(3.4, 6, smooth(span(t, 1.5, 2.3))), 3, out); o.jit = tw;
  o.flash = 0; return o;
}

/* ---------- from one scene to the next: v = 0 is the still of the lower page, v = 1 of the higher one, whichever way we go ---------- */
const DOT = [-470, -300];
const TURN = {
  '1-2'(S, a, b, v, L) {                                       // the engraver's eye goes down to the point of 1980
    const e = easeInOut(span(v, 0, .80), 2.6), n = smoother(span(v, 0, .42)); L.note = lerpO(a.note, b.note, n); L.cam = zoomCam(a.cam, b.cam, e); L.zoom = Math.exp(mix(0, Math.log(18), e)); L.open = 0; L.frame = 1; L.under = 1 - smooth(span(v, .45, .8)); L.desk = 1 - smooth(span(v, .5, .9)); L.vz = 1; L.sun = 1; L.thread = 1; L.sunR = 190 * L.zoom; L.latent = a.latent * (1 - span(v, 0, .3));
    L.hill = 1 - smooth(span(v, .58, .80)); L.w = v < .56 ? mix(3, 7, e) : 0; L.sa = v < .56 ? 0 : 1; L.rise = mix(2.05, 1, smoother(span(v, .56, .92))); L.lean = backOut(span(v, .56, .86), 1.2); L.tick = smoother(span(v, .72, 1)); L.h1 = 1 - span(v, 0, .3); L.h2 = L.h1; L.mix = 0; if (v >= 1) return b;
  },
  '2-3'(S, a, b, v, L) { L.mix = v; L.swirl = [RING[0], RING[1], .55, .8]; L.stag = .9; L.zoom = 18; },
  '3-4'(S, a, b, v, L) { L.mix = span(v, 0, .92); L.swirl = [-250, -60, -1.1, .35]; L.stag = .55; L.sandIn = span(v, .06, .86); L.under = b.under * span(v, .5, 1); L.zoom = 1; },
  '4-5'(S, a, b, v, L) { const e = easeIn(span(v, 0, .42), 2); L.plank = e * .5 * (1 - smooth(span(v, .5, .9))); L.sandIn = 1; L.sandOut = span(v, .12, .86); L.mix = span(v, .22, 1); L.swirl = [-100, -40, -.5, .55]; L.stag = .5; L.note = lerpO(a.note, b.note, spring(span(v, .12, 1), 1.2, 5)); L.maskA = b.maskA * smooth(span(v, .72, 1)); L.under = a.under * (1 - span(v, 0, .4)); },
  '5-6'(S, a, b, v, L) { L.mix = v; L.swirl = [0, 0, 0, 1]; L.stag = .8; L.note = lerpO(a.note, b.note, smoother(span(v, .05, .7))); L.sandOut = 1; L.maskA = a.maskA * (1 - smooth(span(v, 0, .2))); L.under = b.under * span(v, .6, 1); },
  '6-7'(S, a, b, v, L) { L.mix = span(v, .08, .98); L.swirl = [0, 0, 0, .7]; L.stag = .45; flip(L, a, b, v, 'ry', 1); L.under = a.under * (1 - span(v, 0, .3)); L.boxIn = v < .5 ? 0 : span(v, .52, 1); },
  '7-8'(S, a, b, v, L) { L.mix = span(v, .04, .96); L.swirl = [0, 0, 0, .3]; L.stag = .45; flip(L, a, b, v, 'rx', -1); L.boxIn = 1; L.boxOut = span(v, 0, .4); L.hill = v < .5 ? 0 : 1; L.V = v < .5 ? V8 : V8 * backOut(span(v, .52, .98), 1.1); L.w = 4 * span(v, .82, .95); L.vr = { ...b.vr, a: mix(588, 760, smooth(span(v, .80, .98))), b: mix(575, 700, smooth(span(v, .80, .98))) }; L.cam = { ...b.cam }; },
  '8-9'(S, a, b, v, L) { const e = easeInOut(v, 2.4); L.cam = zoomCam(a.cam, b.cam, e); L.V = mix(a.V, b.V, e); L.mix = span(v, .10, 1); L.swirl = [0, 40, .35, .25]; L.stag = .55; L.hill = 1; }
};
/** the note is lifted off the table and turned over: the front is one page, the back the other */
function flip(L, a, b, v, ax, dir) {
  const th = Math.PI * easeInOut(span(v, .10, .90), 2.3), back = th > Math.PI / 2, up = Math.sin(Math.PI * smoother(v)), s = 1 - .24 * up; L.dark = back ? b.dark : a.dark; const n = lerpO(a.note, b.note, back ? 1 : 0); n.s = s; n[ax] += (back ? th - Math.PI : th) * dir; n[ax === 'ry' ? 'rx' : 'ry'] += -.22 * up; n.rz += .10 * up * (ax === 'ry' ? -1 : 1); L.note = n; L.desk = v > 0 && v < 1 ? 1 : 0; L.frame = smooth(span(v, 0, .06)) * (1 - smooth(span(v, .94, 1))); L.open = Math.max(1 - smooth(span(v, 0, .30)), smooth(span(v, .70, 1))); L.air = smooth(span(up, .55, .95)); L.lift = Math.pow(up, 2.2) * (back ? -1 : 1) * dir; }

/* ---------- drawing ---------- */
const HU = {
  2: S => { const y = clamp(660 - 12.2 * S.user.v - 36, 78, 544); return [[395 - 640, 360 - (y + 46), 185, 50], [292 - 640, 360 - 42, 78, 34]]; },
  3: () => [...S3L.map((q, i) => [q[0] - 640, 360 - q[1], i === 4 ? 128 : 74, i === 4 ? 17 : 36]), [352 - 640, 360 - 684, 330, 17]],
  8: () => [[1090 - 640, 360 - 250, 146, 62], [234 - 640, 360 - 249, 196, 33], [82 - 640, 360 - Y8(5) + 23, 86, 17], [X8(XEND) - 36 - 640, 360 - Y8(5) + 52, 60, 17]],
  5: S => [[288 - 640, 360 - 246, 216, 23], [268 - 640, 360 - (334 + 340 * S.user.d), 190, 21]]
};
const S3L = [];                                              // places of the labels between the rings
const wob = t => 1 + .022 * Math.sin(2 * t + .6) + .015 * Math.sin(3 * t + 2) + .007 * Math.sin(7 * t + 1) + .004 * Math.sin(13 * t);
const ringAt = (y, th) => { const r = y * RING[2] * wob(th < 0 ? th + Math.PI * 2 : th); return [640 + RING[0] + Math.cos(th) * r, 360 - RING[1] - Math.sin(th) * r]; };
const deckY = (x, sag) => { const u = clamp(x / 640, -1, 1); return -22 - sag * (1 - u * u) * (1 - .25 * u * u); };
const loss = b => 9.99 * (1 + b / 100);
function paint(S, L, lo, hi, v) {
  const P = W.paper, H = W.hillU, C = W.lineU, Q = X.material.uniforms, u = S.user; W.shoot(L.cam); const css = W.note(L.note); U.uDark.value = L.dark;
  const k4 = Math.pow(4, L.open); P.uHalf.value.set(610 * k4, 326 * k4); P.uZoom.value.set(DOT[0], DOT[1], L.zoom); const dc = L.zc || DOT; P.uZc.value.set(dc[0], dc[1]);
  P.uDesk.value = L.desk; P.uFrame.value = L.frame; P.uUnder.value = L.under; P.uTilt.value.set(L.note.ry, L.note.rx); P.uFlash.value = 0;
  const q = W.project(XTOP, TOP / 1000 * L.V, 0), zk = lo === 1 ? L.zoom : 1; P.uSun.value.set(q[0] - 640 + L.sunX * zk, 360 - q[1] + L.sunY * zk, L.sunR, L.sun); P.uSunRot.value = S.time * .16 + (L.spin || 0);
  const hz = HUSH[v < .5 ? lo : hi] || HUSH[1], hk = Math.max(.001, v < .5 ? L.h1 : L.h1); P.uHush.value.set(hz[0] - 640, 360 - hz[1], hz[2] * hk + .01, hz[3] * hk + .01); P.uHush2.value.set(1090 - 640, 360 - 160, 150 * L.h2 + .01, 92 * L.h2 + .01);
  P.uRib.value.set(6, 326, 19, 268 * L.thread); P.uGap.value = lo === 1 ? 1 : 0;
  W.hill.visible = L.hill > .001; H.uFade.value = L.hill; H.uFront.value = L.front; H.uLag.value = L.lag; H.uGrow.value = L.V; H.uVig.value = L.vig; H.uVR.value.set(L.vr.a, L.vr.b, L.vr.c, L.vr.d); H.uKick.value = L.kick; H.uLatent.value = L.latent; H.uGleamT.value = L.note.ry * 1.5;
  W.line.mesh.visible = L.w > .05; C.uHead.value = L.head; C.uW.value = L.w; C.uGrow.value = L.V; C.uJit.value = L.jit || 0;
  // the strands (on pages 8 and 9 the spare ones have no width: they are left out while the page rests)
  X.geometry.instanceCount = lo === hi && lo === 8 ? 230 : lo === hi && lo === 9 ? 302 : 460;
  X.visible = L.sa > .001; X.shapes(Math.max(2, lo), Math.max(2, hi), L.mix ?? 0); Q.uAlpha.value = L.sa; const sw = L.swirl || [0, 0, 0, 0]; Q.uSwirl.value.set(sw[0], sw[1], sw[2], sw[3]); Q.uStag.value = L.stag ?? .5; Q.uLift.value = L.lift || 0; Q.uAir.value = L.air || 0;
  Q.uBase.value.set(DOT[0], DOT[1], 12.2, 52.4643 * L.rise); Q.uLean.value.set(L.lean, L.tick); Q.uRing.value.set(RING[0], RING[1], RING[2], YEND + .001); Q.uStrip.value.set(...STRIP); Q.uPick.value = u.y; Q.uOpen.value = 1;
  const ang = (u.w - 50) * .006 + L.plank, R = stoneR(u.w), c = Math.cos(ang), s = Math.sin(ang), px = 0, py = -172, on = (x, y) => [px + c * x - s * y, py + s * x + c * y], sl = -L.plank * 260;
  const A = on(-292 - R + sl, R + 2), B = on(-292 + R + sl * .8, R + 2); Q.uSt1.value.set(A[0], A[1], R, ang - (u.w - 57.1) * .02 + L.plank * 3); Q.uSt2.value.set(B[0], B[1], R, ang + 1.3 - (u.w - 57.1) * .02 + L.plank * 3); Q.uPlank.value.set(px, py, 566, ang);
  Q.uCl.value.set(60, 60 - 340 * Math.max(.004, u.d), 0, u.d); Q.uMaskA.value = L.maskA; Q.uMaskAt.value.set(10, -112, G.maskW, G.maskH);
  Q.uRock.value.set(u.rx - 640, 360 - u.ry, u.rock ? 74 : 0, rockSplit(u)); const sag = 40 + loss(u.b) * 1.25; Q.uBr.value.set(-22, sag, 128, 0); Q.uPil.value.set(-58, -262, L.bend, .4458 * mix(1, .02, L.bend));
  const hu = HU[v < .5 ? lo : hi], hg = v < .5 ? 1 - smooth(span(v, 0, .25)) : smooth(span(v, hi === 8 ? .8 : .62, .97)); const hs = hu ? hu(S) : []; Q.uHuN.value = hs.length; for (let i = 0; i < hs.length; i++) { const h = hs[i]; Q.uHu.value[i].set(h ? h[0] : 0, h ? h[1] : 5000, h ? Math.max(.01, h[2] * hg) : .01, h ? Math.max(.01, h[3] * hg) : .01); }
  sandM.visible = L.sandIn > 0 && L.sandOut < 1; if (sandM.visible) { const q = sandM.material.uniforms; q.uPl.value.set(px, py, 0, ang); q.uK.value = Math.sqrt((100 - u.w) / 42.9); q.uIn.value = L.sandIn; q.uOut.value = L.sandOut; }
  boxM.visible = L.boxIn > 0 && L.boxOut < 1; if (boxM.visible) { const q = boxM.material.uniforms; q.uBr.value.set(-22, sag, 128, 0); q.uIn.value = L.boxIn; q.uOut.value = L.boxOut; }
  return css;
}
const HUSH = { 1: [330, 235, 330, 190], 4: [330, 130, 330, 120], 6: [230, 190, 300, 220], 9: [330, 110, 330, 100] };
/* where strand k of the river stands at the height of the pointer (the same formula as in the shader, without the small waves) */
function riverX(k, sy) { const y = 360 - sy, s = clamp((395 - y) / 563); const q0 = smooth(span(s, .30, .95)), xb = k < 90.5 ? -550 + 3 * k : k < 179.5 ? -140 + 3 * (k - 91) : 290 + 3 * (k - 180); return 640 + mix(-70 + 3 * k, xb, q0) + 7 * Math.sin(s * 7 + k * .021) * Math.sin(s * Math.PI); }
function rockSplit(u) { let k = 0; for (let i = 0; i < 230; i++) if (riverX(i, u.ry) < u.rx) k = i + 1; return k; }
function rockCount(u) { let n = 0; for (let i = 0; i < 230; i++) if (Math.abs(riverX(i, u.ry) - u.rx) < 60) n++; return n; }

const wheel = (S, t) => {                                    // the year under the numbering machine
  const m = G.year; m.visible = S.intro && t < 3.0; if (!m.visible) return; const u = m.material.uniforms;
  const x = tipX(Math.min(t, 1.72))[0], y = 1980 + Math.min(45.3, x / 8 * 45.5) + .9 * smooth(span(t, 1.78, 1.92)), v = tipX(Math.min(t, 1.72) + .02)[0] - x, sp = clamp(v / 8 * 46 * .55, 0, 1);
  const d3 = y % 10, r3 = Math.floor(d3) + smooth(span(d3 % 1, .86, 1)), c2 = Math.floor(y / 10) % 10 + smooth(span(d3, 9.4, 10)), c1 = Math.floor(y / 100) % 10 + smooth(span(y % 100, 99.4, 100)), c0 = Math.floor(y / 1000) + smooth(span(y % 1000, 999.4, 1000));
  u.uD.value.set(c0, c1, c2, sp > .4 ? d3 : r3); u.uSpin.value.set(0, 0, sp * .10, sp * .5);
  const go = easeIn(span(t, 1.8, 2.5), 2); u.uAt.value.set(0, 62 - go * 620, 1 + .05 * smooth(span(t, 1.5, 1.8)) + go * .35, 1); u.uA.value = smoother(span(t, .02, .22));
};
const LV = [5, 6, 7, 8, 9];
function miles(S, L) {
  const on = S.intro && S.t > 1.8 && S.t < 3.1; if (mil.on !== on) { mil.on = on; $('#mil').style.visibility = on ? 'visible' : 'hidden'; } if (!on) return;
  const k = tipX(S.t)[0]; LV.forEach((v, i) => { let x = 8; while (crest(x) < v && x < XTOP) x += .02; const u = expoOut(v === 9 ? span(k, x - .9, x) : span(k, x - .1, x + 1.2)); const p = W.project(x - .55, v * L.V, 0); const f = 1.27; const sx = 640 + (p[0] - 640) * f, sy = 360 + (p[1] - 360) * f; const e = mil[i], a = u * (1 - span(S.t, 2.86, 2.95)); e.style.opacity = a.toFixed(3); e.style.transform = `translate(${(sx - 300).toFixed(1)}px,${(sy - 46).toFixed(1)}px) scale(${mix(.4, 1, u).toFixed(3)},${mix(.05, 1, u).toFixed(3)})`; });
}

/* ---------- letters ---------- */
/** how the letters of every page come (u: 0..1 per letter) */
const LET = {
  2: u => `scaleX(${mix(.02, 1, u).toFixed(4)})`,
  3: (u, j) => `rotate(${((1 - u) * -34).toFixed(2)}deg) translate(${((1 - u) * 60).toFixed(1)}px,${((1 - u) * -14).toFixed(1)}px)`,
  4: (u, j) => `translateY(${((1 - u) * -64).toFixed(1)}px) rotate(${((1 - u) * (j % 2 ? 24 : -18)).toFixed(1)}deg)`,
  5: (u, j) => `translate(${((1 - u) * 26).toFixed(1)}px,${((1 - u) * 130).toFixed(1)}px) scaleY(${mix(2.4, 1, u).toFixed(3)})`,
  6: (u, j) => `translateY(${((1 - u) * -40).toFixed(1)}px) scaleY(${mix(1.5, 1, u).toFixed(3)})`,
  7: (u, j) => `perspective(600px) rotateY(${((1 - u) * -100).toFixed(1)}deg)`,
  8: (u, j) => `perspective(600px) rotateX(${((1 - u) * 100).toFixed(1)}deg)`,
  9: (u, j) => `translateY(${((1 - u) * 120).toFixed(1)}px) scaleY(${mix(.1, 1, u).toFixed(3)})`
};
const EASE = { 4: u => backOut(u, 1.3), 6: u => easeOut(u, 3), 9: u => backOut(u, 1.4) };
function words(n, u, out) {                                  // u: 0 = not here, 1 = settled
  const s = secs[n]; if (!s || s.u === u) return; s.u = u; const N = s.c.length;
  s.c.forEach((e, j) => { const k = clamp(u * 1.55 - .55 * j / Math.max(1, N - 1)), q = (EASE[n] || (x => easeOut(x, 3)))(k); e.style.opacity = clamp(n === 3 || n === 4 || n === 6 ? k * 2.6 - .5 : k * 3).toFixed(3); e.style.transform = k >= 1 ? 'none' : LET[n](q, j); });
  s.a.forEach((e, j) => { const k = clamp(u * 1.7 - .35 - .35 * j / Math.max(1, s.a.length - 1)), q = easeOut(k, 3); e.style.opacity = k.toFixed(3); if (!e.__own) e.style.transform = k >= 1 ? 'none' : `translateY(${((1 - q) * 14).toFixed(1)}px) scaleY(${mix(.05, 1, q).toFixed(3)})`; });
  s.k.forEach(e => { e.style.opacity = clamp(u * 3 - 2).toFixed(3); });
}
const at = (e, x, y, extra = '') => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${extra}`; };
const D8 = CLOSES.slice(5);                                    // page 8: the closes of this year
/** text is written only when it changes, so a resting page costs no layout */
const put = (e, h) => { h = String(h); if (e.__h !== h) { e.__h = h; e.innerHTML = h; } };
function values(S, L) {                                      // numbers and handles that follow s.user
  const u = S.user, n = S.scene, f = S.from, is = k => n === k || f === k;
  if (is(2)) { const y = 660 - 12.2 * u.v; at($('#k2'), 170, y); const m = u.v / 1; put($('#r2 b'), fmt(m, 1) + '배'); const ms = [[52.4643, '출발점에서 지금까지 자란 높이'], [50, '5,000 · 2026년 1월 27일에 처음 넘은 높이'], [40, '4,000 · 2025년 10월 27일에 처음 넘은 높이'], [30, '3,000 · 2021년 1월 7일에 처음 넘은 높이'], [20, '2,000 · 2007년 7월 25일에 처음 넘은 높이'], [10, '1,000 · 1989년 3월 31일에 처음 넘은 높이'], [1, '100 · 1980년 1월 4일, 출발점']].find(q => Math.abs(q[0] - u.v) < .55); put($('#r2 .h'), ms ? ms[1] : `지수 ${fmt(u.v * 100, 0)}`); at($('#r2'), 0, clamp(y - 36, 78, 544)); }
  if (is(3)) { const p = ringAt(u.y, -.16); at($('#k3'), p[0], p[1]); const d = new Date(Date.UTC(1980, 0, 4) + u.y * 365.2425 * 864e5); const e = $('#r3'); put(e, `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월, 중심에서 ${fmt(u.y, 1)}년`); const w = 236; const dn = p[1] < 590, ry = p[1] + (dn ? 22 : -54); at(e, clamp(p[0] - w / 2, 24, 700), ry); S3L[4] = [clamp(p[0] - w / 2, 24, 700) + w / 2, ry + 14]; }
  if (is(4)) { put($('#n4'), fmt(u.w, u.w === 44.58 ? 2 : 1) + '%'); at($('#k4'), 648 + (u.w - 35) / 25 * 568, 171); put($('#t4'), `두 회사가 10% 내리면, 나머지가 그대로여도 지수는 <b class="num down" style="font-size:30px">${fmt(u.w / 10, 1)}%</b> 내린다`); }
  if (is(5)) { const y = 300 + 340 * u.d; at($('#k5'), 60, y); put($('#t5b'), u.d > .995 || u.d < .005 ? `<b class="num" style="font-size:34px">${u.d > .5 ? '8,203.84' : '9,114.55'}</b>&ensp;${u.d > .5 ? '6월 23일 종가' : '6월 22일 종가'}` : `내린 폭의 <b class="num" style="font-size:34px">${fmt(u.d * 100, 0)}%</b>`); $('#t5b').style.top = (y + 16).toFixed(1) + 'px'; }
  if (is(6)) { const e = $('#r6'), on = u.rock && n === 6 && S.settled; e.style.opacity = on ? 1 : 0; if (on) { put(e, `${rockCount(u)}조 원`); at(e, clamp(u.rx - 60, 20, 1130), clamp(u.ry - 24, 10, 520)); } }
  if (is(7)) { put($('#b7'), fmt(u.b, 0)); put($('#n7'), '−' + fmt(loss(u.b), 1) + '%'); at($('#k7'), 832 + u.b / 300 * 380, 105); }
  if (is(8)) {
    const i = clamp(Math.round(u.i), 0, D8.length - 1), c = D8[i], x = warp(years(c[0])), sx = X8(x), y = Y8(c[1] / 1000); at($('#k8'), sx, 640); $('#v8').style.height = (640 - y).toFixed(1) + 'px'; at($('#v8'), sx - 1, y); const r = (LAST / c[1] - 1) * 100, e = $('#r8'); put(e.children[0], `${c[0] < '2026' ? '2025년 ' : ''}${+c[0].slice(5, 7)}월 ${+c[0].slice(8)}일 종가`); put(e.querySelector('b'), fmt(c[1])); put(e.querySelector('.q'), i === D8.length - 1 ? '가장 최근 종가' : `그날 샀다면 <b class="${r >= 0 ? 'up' : 'down'}" style="position:static">${r >= 0 ? '+' : '−'}${fmt(Math.abs(r), 1)}%</b>`);
at(e, 960, 0);
  }
  if (is(9)) { put($('#k9'), u.cut ? '기둥을 다시 세우기' : '기둥 둘을 빼 보기'); put($('#t9'), u.cut ? '두 회사의 몫을 빼면, 산은<br>44.58%만큼 낮아진다.' : '굵은 기둥 둘은 삼성전자와 SK하이닉스,<br>시가총액의 44.58%(12월 11일).'); }
}
let X8, Y8;

/* ---------- touch ---------- */
const near = (x, y, a, b, r = 46) => Math.hypot(x - a, y - b) < r;
const DRAG = {
  2: { hit: (x, y, u) => x < 232 && y > 10 && y < 690, set: (x, y, u) => { let v = clamp((660 - y) / 12.2, 1, 52.4643); for (const m of [10, 20, 30, 40, 50, 52.4643]) if (Math.abs(m - v) < .45) v = m; u.v = v; } },
  3: { hit: (x, y, u) => { const p = ringAt(u.y, -.16); return near(x, y, p[0], p[1], 60) || (x < 970 && y > 250); }, set: (x, y, u) => { const cx = 640 + RING[0], cy = 360 - RING[1]; u.y = clamp(((x - cx) * Math.cos(.16) + (y - cy) * Math.sin(.16)) / (RING[2] * wob(Math.PI * 2 - .16)), .3, YEND); } },
  4: { hit: (x, y) => x > 620 && x < 1240 && y > 140 && y < 206, set: (x, y, u) => { let v = clamp(35 + (x - 648) / 568 * 25, 35, 60); for (const m of [37, 44.58, 57.1]) if (Math.abs(m - v) < .5) v = m; u.w = v; } },
  5: { hit: (x, y) => x < 130 && y > 200, set: (x, y, u) => { u.d = clamp((y - 300) / 340); if (u.d > .97) u.d = 1; if (u.d < .03) u.d = 0; } },
  6: { hit: (x, y) => y > 20 && y < 545 && x > 60, set: (x, y, u) => { u.rx = x; u.ry = clamp(y, 40, 500); u.rock = 1; }, end: u => { u.rock = 0; } },
  7: { hit: (x, y) => x > 800 && y > 74 && y < 134, set: (x, y, u) => { u.b = clamp(Math.round((x - 832) / 380 * 30) * 10, 0, 300); } },
  8: { hit: (x, y) => y > 380 && y < 672, set: (x, y, u) => { let b = 0, bd = 1e9; D8.forEach((c, i) => { const d = Math.abs(X8(warp(years(c[0]))) - x); if (d < bd) { bd = d; b = i; } }); u.i = b; } }
};
let drag = 0;

const S0 = { v: 52.4643, y: 20, w: 57.1, d: 1, rx: 640, ry: 300, rock: 0, b: 150, i: 6, cut: 0, cutAt: -99 };
createStage({
  slug: 'kospi', total: 9, intro: INTRO, enter: { default: 2.4, '1>2': 2.8, '2>1': 2.4, '2>3': 2.6, '3>4': 2.6, '4>5': 2.4, '5>6': 2.4, '6>7': 2.8, '7>8': 2.8, '8>9': 2.4 }, user: { ...S0 },
  async init(S) {
    // the long work of the start, one step at a time (the still picture of the page stays alive in between). The page of slide k in PowerPoint for Mac shows the turn from k - 1 and slide k: it makes only what these two show
    const on = (...n) => !S.page || n.includes(S.page), make = {
      world() { W = makeWorld($('#gl'), on(1, 2, 8, 9)); }, strands() { X = makeStrands(); }, crowds() { sandM = on(4, 5) ? sand() : nobody(); boxM = on(7, 8) ? boxes() : nobody(); W.scene.add(X, sandM, boxM); },
      title() { G.title = engraved(['산이 높으면', '골이 깊다'], { size: 112, leading: 1.08, indent: [0, 58], color2: '#B78F3E', use: on(1, 2) }); G.name = engraved(['코스피'], { size: 72, color: '#1D2947', color2: '#B78F3E', ext: 7, use: on(1, 2) }); },
      peak() { G.peak = engraved(['9,114.55'], { size: 250, color: '#1D2947', color2: '#B78F3E', ext: 16, order: 20, fine: .5, use: on(1) }); },
      low() { G.low = engraved(['4,697.51'], { size: 250, color: '#1A52AC', color2: '#1D2947', ext: 16, order: 45, fine: .5, use: on(1) }); },
      year() { G.year = wheels(4, 380, on(1)); },
      latent() { if (!on(1, 2)) return; const lat = engraved(['9,114.55'], { size: 190 }); W.hillU.uMask.value = lat.userData.map; W.hillU.uMAt.value.set(840 - 640, 360 - 480, lat.userData.w * .92, lat.userData.h * .92); },
      cliff() { const cl = engraved(['-9.99%'], { size: 250, use: on(5, 6) }); X.material.uniforms.uMaskT.value = cl.userData.map; G.maskW = cl.userData.w * 1.12; G.maskH = cl.userData.h * 1.12; },
      ribbon() { if (!on(1, 2)) return; const r = engraved(['KOSPI 1980–2026'], { size: 72, track: .02 }), k = .33; W.paper.uRibT.value = r.userData.map; W.paper.uRibS.value.set(r.userData.w * k, r.userData.h * k, k); }
    };
    for (const k in make) { make[k](); if (!S.page) await new Promise(r => setTimeout(r, 0)); }        // a hidden slide must not wait for a timer
    // the long ticks of page 2: the year each thousand was first passed
    [[1, 1989], [2, 2007], [3, 2021], [4, 2025], [5, 2026]].forEach(([n, y]) => { const p = document.createElement('p'); p.className = 'h a r'; p.innerHTML = `<b class="num" style="font-size:22px">${n},000</b>&ensp;${y}년`; p.style.cssText = `position:absolute;margin:0;right:42px;top:${(660 - 122 * n - 31).toFixed(0)}px;white-space:nowrap`; $('.ln2').appendChild(p); });
    // labels of the rings and of the magnified bark
    const l3 = $('.ln3'), add = (h, x, y, al) => { const p = document.createElement('p'); p.className = 'h a'; p.innerHTML = h; p.style.cssText = `position:absolute;margin:0;left:${x}px;top:${y}px;` + (al ? 'transform-origin:0 50%' : ''); l3.appendChild(p); return p; };
    const YM = ['1989-03-31', '2007-07-25', '2021-01-07', '2025-10-27'].map(years), txt = ['9년 3개월', '18년 4개월', '13년 5개월', '4년 10개월']; let y0 = 0; YM.forEach((y, i) => { const m = i === 3 ? (y0 + y) / 2 : (y0 + y) / 2 + (i ? 0 : .6), th = [.95, .52, .42, .36][i], p = ringAt(m, th); S3L[i] = p; const e = add(`<b class="num" style="font-size:${i === 3 ? 22 : i ? 34 : 24}px">${txt[i]}</b><br>${i + 1},000까지`, p[0] - 74, p[1] - 27); e.style.width = '148px'; e.style.textAlign = 'center'; y0 = y; });
    let d0 = 0;[['5,000', 92], ['6,000', 29], ['7,000', 70], ['8,000', 20], ['9,000', 23]].forEach(([n, d]) => { const mid = d0 + d / 2; d0 += d; const y = 360 - STRIP[1] - mid * STRIP[3]; const e = add(`<b class="num up" style="font-size:22px">${d}일</b>&ensp;${n}까지`, 640 + STRIP[0] + STRIP[2] + 14, y - 14); e.style.lineHeight = '28px'; });
    X8 = x => 62 + (x - 9.2) * 113; W.shoot(CAM8); const y1 = W.project(12, 0, 0)[1], y2 = W.project(12, 5 * V8, 0)[1]; Y8 = v => y1 + (y2 - y1) * v / 5; const x5 = X8(warp(years('2026-01-27')));
    $('#l8').style.top = (Y8(5) - 1.5).toFixed(1) + 'px'; $('#t8a').style.cssText += `left:${Math.max(14, x5 - 232).toFixed(0)}px;top:${(Y8(5) - 36).toFixed(0)}px`; $('#t8b').style.cssText += `left:${(X8(XEND) - 92).toFixed(0)}px;top:${(Y8(5) - 66).toFixed(0)}px`;
    [37, 44.58, 57.1].forEach((w, i) => { const e = $$('.tk')[i]; e.innerHTML = ['1월 초<br>약 37%', '12월 11일<br>44.58%', '6월 25일<br>57.1%'][i]; e.style.left = (648 + (w - 35) / 25 * 568 - 60) + 'px'; e.style.width = '120px'; e.style.textAlign = 'center'; });
    $$('section[data-scene]').forEach(s => { const n = +s.dataset.scene; secs[n] = { el: s, c: [...s.querySelectorAll('.c')].flatMap(h => split(h)), a: [...s.querySelectorAll('.a')], k: [...s.querySelectorAll('.knob,#l8,#v8')], u: -1 }; });
    ['#r2', '#r3', '#r8'].forEach(q => { $(q).__own = 1; }); show = sceneBlocks($('#stage'));
    W.scene.add(G.title, G.name, G.peak, G.low, G.year); W.shoot(CAM1); W.note({});
    LV.forEach(v => { const b = document.createElement('b'); b.textContent = v + ',000'; $('#mil').appendChild(b); mil.push(b); }); $('#mil').style.visibility = 'hidden'; mil.on = false;
    const pos = e => { let x = S.x, y = S.y; if (S.scene === 5) { const a = -SLOPE * S.user.d, X_ = x - 640, Y_ = y - 360; x = 640 + X_ * Math.cos(a) - Y_ * Math.sin(a); y = 360 + X_ * Math.sin(a) + Y_ * Math.cos(a); } return [x, y]; };
    window.addEventListener('pointerdown', e => { if (!S.settled || e.target.closest('button')) return; const d = DRAG[S.scene]; if (!d) return; const [x, y] = pos(e); if (d.hit(x, y, S.user)) { drag = S.scene; d.set(x, y, S.user); S.touch(); } });
    window.addEventListener('pointermove', e => { const d = DRAG[S.scene]; if (S.scene === 6 && S.settled) { const [x, y] = pos(e); if (d.hit(x, y)) d.set(x, y, S.user); else d.end(S.user); S.touch(); return; } if (!drag) return; if (drag !== S.scene) { drag = 0; return; } const [x, y] = pos(e); d.set(x, y, S.user); S.touch(); });
    const up = () => { drag = 0; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    $('#k9').addEventListener('click', () => { S.user.cut = S.user.cut ? 0 : 1; S.user.cutAt = S.time; S.touch(); });
  },
  resize(S) { if (W) W.size(S.res); },
  reset(S) { drag = 0; S.user.rock = 0; },
  draw(S) {
    show(S); U.uTime.value = S.time; const t = S.intro ? S.t : 1e3, u = S.user;
    let L, lo = S.scene, hi = S.scene, v = 0; if (S.intro && !S.settled) L = opening(S); else if (S.from && !S.settled) { lo = Math.min(S.scene, S.from); hi = Math.max(S.scene, S.from); v = S.scene > S.from ? S.p : 1 - S.p; const near1 = hi - lo === 1, a = LOOK[lo](S), b = LOOK[hi](S); L = lerpO(a, b, smoother(v)); L.mix = v; const r = near1 && v > 0 && v < 1 ? TURN[lo + '-' + hi](S, a, b, v, L) : v <= 0 ? a : v >= 1 ? b : null; if (r) L = r; if (v <= 0) L.mix = 0; if (v >= 1) L.mix = 1; } else L = LOOK[S.scene](S);
    if (lo === 1 && lo !== hi) { W.shoot(L.cam); const p = W.project(0, .1, 0); W.shoot(CAM1); const p1 = W.project(0, .1, 0); L.zc = [p1[0] - 640, 360 - p1[1]]; L.dot = [p[0] - 640, 360 - p[1]]; } else if (lo === 1) L.zc = DOT;
    if (L.vz) { const z = L.zoom; L.vr = { a: L.dot[0] + (572 - L.zc[0]) * z, b: L.dot[0] + (500 - L.zc[0]) * z, c: L.dot[1] + (-236 - L.zc[1]) * z, d: L.dot[1] + (-160 - L.zc[1]) * z }; }
    values(S, L); const css = paint(S, L, lo, hi, v); if (L.dot) { W.paper.uZoom.value.set(L.dot[0], L.dot[1], L.zoom); X.material.uniforms.uBase.value.x = L.dot[0]; X.material.uniforms.uBase.value.y = L.dot[1]; }
    wheel(S, t); miles(S, L);
    // page 1: what is printed on the note goes with the note when the eye comes near
    const one = lo === 1, z = L.zoom, zp = (x, y) => one && L.dot ? [640 + L.dot[0] + (x - 640 - L.zc[0]) * z, 360 - L.dot[1] + (y - 360 + L.zc[1]) * z] : [x, y], gone = one && lo !== hi && v > .7;
    const tl = G.title.material.uniforms, fv = G.name.material.uniforms; let p = zp(76, 196); G.title.visible = one && t > 5.35 && !gone; if (G.title.visible) { G.title.place(76, 196, 1); tl.uAt.value.set(p[0] - 640 + (G.title.userData.w / 2 - 28) * (one ? z : 1), 360 - p[1], one ? z : 1, 1); tl.uShow.value = easeOut(span(t, 5.4, 6.45), 1.5); }
    p = zp(1184, 108); G.name.visible = one && t > 5.4 && !gone; if (G.name.visible) { fv.uAt.value.set(p[0] - 640 - (G.name.userData.w / 2 - 28) * z, 360 - p[1], z, 1); fv.uShow.value = easeOut(span(t, 5.45, 6.2), 1.6); }
    const pk = G.peak.material.uniforms; G.peak.visible = S.intro && t > 2.82 && t < 4.0; if (G.peak.visible) { const q = W.project(XTOP, 9.114 * L.V, 0); G.peak.place(q[0], q[1] - 118, .92, 'center'); pk.uSquash.value = Math.max(.01, backOut(span(t, 2.84, 3.16), 1.2)); }
    // the number of the valley, struck into the bare paper beside the wall; it shrinks away with the drawing when the eye draws back
    const lw = G.low.material.uniforms; G.low.visible = S.intro && t > 4.52 && t < 5.32; if (G.low.visible) { const q = W.project(X_LOW, LOW * L.V, 0), r = W.project(X_LOW + 1, LOW * L.V, 0), w2 = G.low.userData.w - 56, x0 = q[0] - 34, k = Math.min(.92, (640 + 584 / L.note.s - x0) / w2) * Math.min(1, (r[0] - q[0]) / 118); G.low.place(x0, q[1] - 236 * k, Math.max(.05, k), 'left'); lw.uSquash.value = Math.max(.01, backOut(span(t, 4.52, 4.80), 1.5)); lw.uA.value = 1 - smooth(span(t, 5.14, 5.32)); }
    // the words
    for (const n in secs) if (+n === S.scene || +n === S.from) { const s = secs[n]; s.el.style.transform = +n === 1 && L.dot ? css + ` translate(${(L.dot[0] - L.zc[0] * z + 640 * 0).toFixed(3)}px,${(-(L.dot[1] - L.zc[1] * z)).toFixed(3)}px) scale(${z.toFixed(5)})` : css; }
    if (S.scene === 1 && S.intro) secs[1].a.forEach((e, i) => { const k = smoother(span(t, 5.62 + i * .07, 6.15 + i * .05)); e.style.opacity = k.toFixed(3); e.style.transform = `scaleY(${mix(.02, 1, k).toFixed(3)})`; secs[1].u = -1; });
    else if (lo === hi) words(S.scene, 1); else { if (lo === 1) { const k = 1 - smooth(span(v, .25, .6)); secs[1].u = -1; secs[1].a.forEach(e => { e.style.opacity = k.toFixed(3); e.style.transform = 'none'; }); } else words(lo, 1 - span(v, 0, WO[lo] || .34)); words(hi, span(v, WI[hi] || .58, 1)); }
    W.render();
  }
});
const WI = { 2: .58, 4: .76, 5: .5, 7: .60, 8: .60 }, WO = { 6: .30, 7: .30 };
