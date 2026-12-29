/* opening.js : the first seven seconds, and the picture they land on. */
import * as THREE from 'three';
import { clamp, mix, span, smooth, smoother, easeOut, easeInOut, seeded } from './stage.js';
import { U, C, N, R, quat, qmul, lin } from './core.js';
import { RIDE, HOP, STR, GAP, rideA, rideB, seaShape } from './shapes.js';
const V = (...a) => new THREE.Vector3(...a); export const INTRO = 7;
let W, B, T;
const copy = (src, i, j, o) => { const k = (i * N + j) * 8; for (let c = 0; c < 8; c++) o[c] = src[k + c]; };
export const setup = w => { W = w; B = w.bands; T = w.things; for (const h of hits) if (h.c) T.kind(h.c, 0); setTitle(); setLine(); for (const c of CH) T.kind(c, 0); T.kind('~노', 1); T.kind('~래', 1); T.kind('!노', 9); };
/* ================= opening: strings, then the ride ================= */
const CH = [...'노래곡사람들음악을만드는시간'], rnd = seeded(17);
/* 0 to .6 s: a few words are typed on the middle string. The last one drops on it, and the whole line bursts into letters. */
export const LINE = '비 오는 밤의 느린 노래'; const HIT = .60, line = []; let caretX = [];
function setLine() { const em = 1.72; let x = 0; for (const c of LINE) { if (c === ' ') { x += .52; continue; } const b = T.kind('=' + c, 0).box; line.push({ c: '=' + c, x: x + b.w * em / 2, h: b.h * em, w: b.w * em, em, n: line.length }); x += b.w * em + .15; } for (const q of line) q.x -= x / 2 + .2; caretX = [line[0].x - line[0].w / 2 - .1, ...line.map(q => q.x + q.w / 2 + .28)]; }
const typed = t => clamp(Math.floor((t - .15) / .042) + 1, 0, 8);
const hits = (() => { // every letter knows the moment and the place where it meets its string
  const L = [{ typed: 1, t: HIT, i: 2, x: 6.6, s: 4.6 }], cols = [C.pink, C.tomato, C.sky, C.pink, C.cream, C.ink, C.pink];
  for (let k = 0; k < 132; k++) { const f = k / 132, low = k < 26, t0 = HIT + rnd() * (low ? .05 : .10), t = low ? .80 + k * .010 : 1.0 + .85 * Math.pow(f, .8) + rnd() * .05; L.push({ c: CH[Math.floor(rnd() * CH.length)], t, t0, x0: (rnd() - .5) * 15.5, z0: 1.8 + rnd() * 3.4, i: low ? 3 + k % 2 : k < 45 ? 2 + Math.floor(rnd() * 3) : Math.floor(rnd() * 5), x: (rnd() - .5) * 21, s: .8 + rnd() * 1.05, col: cols[Math.floor(rnd() * cols.length)], v: 14 + rnd() * 5, sp: (rnd() - .5) * 4, z: (rnd() - .4) * 2.2 }); }
  let t = 1.36; for (let k = 0; k < 90; k++) { t += .005 + .004 * rnd(); L.push({ c: CH[Math.floor(rnd() * CH.length)], t, i: Math.floor(rnd() * 5), x: (rnd() - .5) * 21, s: .8 + rnd() * 1.1, col: cols[Math.floor(rnd() * cols.length)], v: 15 + rnd() * 6, sp: (rnd() - .5) * 4, z: (rnd() - .4) * 2.2 }); }
  return L;
})();
const MODES = 22, modeTab = new Float32Array(MODES * N), jStr = Math.floor(STR / RIDE.L * (N - 1)); for (let k = 0; k < MODES; k++) for (let j = 0; j <= jStr; j++) modeTab[k * N + j] = Math.sin((k + 1) * Math.PI * j / jStr);
const amp = new Float32Array(R * MODES);
function strike(t) { amp.fill(0); for (const h of hits) { const a = t - h.t; if (a < 0 || a > 2.2) continue; const x = (h.x + STR / 2) / STR, w = h.s * .62; for (let k = 0; k < MODES; k++) { const n = k + 1, f = 1.55 * n * Math.sqrt(1 + .004 * n * n); amp[h.i * MODES + k] -= w * Math.sin(n * Math.PI * x) / Math.pow(n, .9) * Math.sin(6.2832 * f * a) * Math.exp(-a * (1.3 + .20 * n)); } } }
const strDisp = (i, j) => { if (j > jStr) return 0; let y = 0; for (let k = 0; k < MODES; k++) y += amp[i * MODES + k] * modeTab[k * N + j]; return y; };
const O = V(STR / 2, 0, 0).add(HOP);                    // the middle of the strings in the world
const railS = t => { const s0 = 15, a = 1.8; if (t < a) return s0; const u = t - a; return s0 + 9 * u * u + (u > .35 ? 0 : 0) + 30 * Math.max(0, u) * Math.min(1, u / .9) * .93 + Math.max(0, u - .35) * 8; };
const LEAVE = 4.5;                                      // seconds: the camera leaves the rail
const railT = (() => { let s = railS(LEAVE); return (RIDE.L - 9) / s; })();
const fr = {}, fr2 = {};
const railCam = t => { const s = railS(t) * (1 + (railT - 1) * smooth(span(t, 1.75, 2.6))); RIDE.at(s, fr); RIDE.at(s + 5.5, fr2); const h = 1.35 + .85 * smooth(span(t, 1.9, 2.1)) + .30 * smooth(span(t, 2.8, 3.1)) + .45 * smooth(span(t, 3.95, 4.25)), p = fr.p.clone().add(HOP), tg = fr2.p.clone().add(HOP).addScaledVector(fr2.u, .7), up = fr.u.clone().lerp(fr2.u, .35).normalize(), u0 = fr.u.clone(); { const w = .5 * smooth(span(t, 2.9, 3.15)) * (1 - smooth(span(t, 4.1, 4.4))); if (w > 0) { const a = V(0, 0, 0), b = V(0, 0, 0); for (const q of [-3, 0, 3, 6, 9]) { RIDE.at(clamp(s + q, 0, RIDE.L - .1), fr2); a.add(fr2.u); } for (const q of [3, 5.5, 8, 10.5]) { RIDE.at(clamp(s + q, 0, RIDE.L - .1), fr2); b.add(fr2.p).addScaledVector(fr2.u, .7); } up.lerp(a.normalize(), w).normalize(); tg.lerp(b.multiplyScalar(.25).add(HOP), w); } }   // in the loop the head lags behind the track, as a rider's does: the red road swings less
  p.addScaledVector(u0.lerp(up, smooth(span(t, 2.9, 3.15)) * .7).normalize(), h); return { p, t: tg, u: up, f: 86, s }; };
const flyers = (() => { const L = []; for (let k = 0; k < 170; k++) { const a = rnd() * 6.283, r = 2.6 + rnd() * 3.4; L.push({ c: CH[Math.floor(rnd() * CH.length)], s: STR - 8 + rnd() * (RIDE.L - STR + 10), x: Math.cos(a) * r, y: Math.sin(a) * r + .4, z: .7 + rnd() * 1.1, col: [C.pink, C.sky, C.tomato, C.pink, C.sky][k % 5], sp: 2 + rnd() * 3, ax: rnd() - .5, ay: rnd() - .5, az: rnd() - .5 }); } return L; })();
const burst = Array.from({ length: 120 }, (_, k) => ({ c: CH[k % CH.length], vx: (k % 2 ? 1 : -1) * (9 + rnd() * 26), vy: 16 + rnd() * 26, vz: 4 - rnd() * 42, s: .9 + rnd() * 1.5, sp: 3 + rnd() * 5, ax: rnd(), col: [C.pink, C.tomato, C.sky, C.cream, C.pink, C.ink][k % 6] }));
export const mixCam = (a, b, w) => ({ p: a.p.clone().lerp(b.p, w), t: a.t.clone().lerp(b.t, w), u: a.u.clone().lerp(b.u, w).normalize(), f: mix(a.f, b.f, w) });
export const cam1 = S => ({ p: V(S.px * 1.1, 10.5 - S.py * .5 + .12 * Math.sin(S.time * .31), 15), t: V(S.px * .5, 2.45, -15), u: V(0, 1, 0), f: 45 });

/* the title: puffy letters that land on the bands. x = middle of the letter, on band i */
const TITLE = (() => { const L = []; let k = 0; const row = (str, i, x0, x1, em, t0, dt, col, up = 0, pre = '!', sp = .075) => { let gap = .3, ad = [...str].map(c => c === ' ' ? gap : 0); L.push({ big: i === 2, str, i, x0, x1, em, t0, dt, col, up, pre, sp }); k++; }; row('700만 곡이', 2, -10.3, 9.3, 0, 5.72, .085, C.cream, .07); row('오늘도', 1, -10.6, 0, 2.2, 6.10, .06, C.cream, .1); row('태어났다', 3, 0, 9.7, 2.16, 6.24, .07, C.cream, .08, '=', .13); return L; })();
let title = [];
function setTitle() { for (const r of TITLE) { const ks = [...r.str], ad = ks.map(c => c === ' ' ? .26 : T.kind(r.pre + c, 1).box.w + r.sp), sum = ad.reduce((a, b) => a + b, 0); const em = r.em || (r.x1 - r.x0) / sum; let x = r.x0 ? r.x0 : r.x1 - sum * em, n = 0; ks.forEach((c, k) => { if (c !== ' ') title.push({ c: r.pre + c, i: r.i, x: x + ad[k] * em / 2, em: em * (r.big ? .90 + .16 * k / (ks.length - 1) : 1), t: r.t0 + n++ * r.dt + .3, col: r.col, up: r.up, sg: k % 2 ? 1 : -1, big: r.i === 2 }); x += (ad[k] - (c === '났' ? .09 : 0)) * em; }); } }
export const COL1 = [C.ink, C.sky, C.tomato, C.pink, C.lemon]; const COLR = [C.ink, lin('#7FCCFF'), lin('#F9503A'), lin('#FFA5CF'), lin('#FFB128')];   // on the ride: the same hues, closer to one another in brightness
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), v1 = V(), v2 = V(), v3 = V();
export const face = o => { v1.set(o.tx, o.ty, o.tz); v2.set(o.sx, o.sy, o.sz); v3.crossVectors(v1, v2).lerp(v2.set(0, .24, .97), .6).normalize(); v1.addScaledVector(v3, -v1.dot(v3)).normalize(); v2.crossVectors(v3, v1); QT.setFromRotationMatrix(M4.makeBasis(v1, v2, v3)); return [QT.x, QT.y, QT.z, QT.w]; };
/** a letter that lands makes a bump that runs away along the band */
const bump = (d, a, v = 13) => a < 0 || a > 2.6 ? 0 : Math.exp(-a * 2.1) * Math.sin(a * 17) * Math.exp(-Math.pow(d / (1.6 + a * v * .42), 2)) * Math.cos(d * .8 / (1 + a));

export function drawOne(S, t) {                                // t: seconds of the opening (INTRO and later: settled)
  strike(t); const vib = Math.max(0, 1 - span(t, 2.0, 2.4)), lay = smoother(span(t, 1.72, 2.12));
  const land = t < 9 ? title.map(q => ({ i: q.i, x: q.x, a: t - q.t, k: q.em * (q.big ? .17 : .12) })).filter(q => q.a > 0 && q.a < 2.6) : [], fall = 1 - smooth(span(t, 6.6, 7));
  B.update((i, u, o, j) => { copy(rideA, i, j, o); if (lay > 0) { const k = (i * N + j) * 8; for (let c = 0; c < 8; c++) o[c] += (rideB[k + c] - o[c]) * lay; } const s = u * RIDE.L, w = easeInOut(span(t, 1.36 + s * .010, 1.86 + s * .010), 3); const h = mix(.045, o[7], w); o[3] = mix(.045, o[3], w); o[7] = h; if (vib > 0) o[1] += strDisp(i, j) * vib; },
    t > 4.2 ? (i, u, o, j) => { sea1(S, i, u, o, j); if (u > .4) for (const q of land) { const w = q.i === i ? 1 : .45 / Math.abs(q.i - i); const b = q.k * w * bump(o[0] - q.x, q.a) * fall; o[1] -= b; o[2] -= b * 1.6; } } : null, (i, u) => smoother(clamp(span(t, 4.25, 5.0) * 1.7 - .7 * (1 - u) * .6 - i * .05)));
  // camera
  const front = { p: O.clone().add(V(0, .1, 12.6)), t: O.clone(), u: V(0, 1, 0), f: 45 }; let c = front;
  if (t > 1.7) { const r = railCam(Math.min(t, LEAVE)), w = smoother(span(t, 1.7, 2.3)); c = mixCam(front, r, w); if (w < 1) c.p.add(V(-2.5, 4.6, 3).multiplyScalar(Math.sin(w * Math.PI) * .8)); }
  const kick = Math.max(0, 1 - Math.abs(t - 1.45) / .4); if (kick > 0) { c.p.y += Math.sin(t * 21) * .12 * kick; c.t.y += Math.sin(t * 21) * .12 * kick; }
  if (t > LEAVE) { // over the crest and up: at the very top everything stops for a beat, and then we fall
    const r = railCam(LEAVE), d = (railCam(LEAVE).p.sub(railCam(LEAVE - .02).p)).multiplyScalar(50), fin = cam1(S), x = span(t, LEAVE, 5.02), e = t - LEAVE, top = V(-1.5, 33, 41 - .9 * span(t, 5, 5.3));
    const h = (p0, v0, p1, u, T) => { const u2 = u * u, u3 = u2 * u; return p0 * (2 * u3 - 3 * u2 + 1) + v0 * T * (u3 - 2 * u2 + u) + p1 * (3 * u2 - 2 * u3); };
    const p = V(h(r.p.x, d.x, top.x, x, .52), h(r.p.y, Math.max(d.y, 26), top.y, x, .52), h(r.p.z, d.z * .8, top.z, x, .52)), dn = span(t, 5.27, 6.18), w = easeInOut(dn, 2.2); p.lerp(fin.p, w); p.y -= 2.2 * Math.sin(Math.PI * w) * w;
    const v = r.t.clone().sub(r.p).normalize(), look = v.lerp(V(.0, -.44, -.90).normalize(), smoother(span(t, LEAVE, 4.95))).lerp(fin.t.clone().sub(fin.p).normalize(), smoother(dn)).normalize();
    c = { p, t: p.clone().addScaledVector(look, 30), u: r.u.clone().lerp(V(0, 1, 0), smoother(span(e, 0, .3))).normalize(), f: mix(86, mix(66, 45, smoother(dn)), smoother(span(t, 4.6, 5.05))) };
    for (const q of land) if (q.i === 2) { const s = Math.exp(-q.a * 9) * Math.sin(q.a * 60) * .15 * fall; c.p.y += s; c.t.y += s; } }
  if (t >= INTRO) c = cam1(S);
  setCam(c);
  // letters
  if (t < 2.1) { const n = typed(t), sp0 = B.at(2, (caretX[n] + STR / 2) / RIDE.L, {});
    for (const q of line) { const last = q.n === 8; if (!last && q.n >= n) continue; if (last && t < .46) continue; const a = t - HIT; let x = q.x, y = .06 + q.h / 2, z = .1, r = .035 * Math.sin(q.n * 2.4), sq = 1, col = C.ink;
      if (last) { col = C.pink; if (a < 0) { const f = -a / .14; y += 7.5 * f; r = -.5 * f; sq = 1.14; } }
      else { const g = t - .15 - q.n * .042; sq = 1 + .25 * Math.exp(-g * 26) * Math.cos(g * 40); if (g < 0) continue; }
      if (a >= 0) { const d = Math.abs(q.x - line[8].x), b = a - d * .010; if (b > 0) { const v = 10.5 + (q.n * 7 % 5) * .9; y += v * b - 13 * b * b; z += b * (4 + (q.n * 3 % 4) * 1.6); x += b * (q.x * .18); r += b * b * ((q.n % 2 ? 1 : -1) * (2.2 + q.n % 3)); sq = 1 - .25 * Math.exp(-b * 12) * Math.cos(b * 28); const w = smooth(span(b, .02, .2)); col = mix3(col, [C.pink, C.tomato, C.sky, C.cream][q.n % 4], w); } else y += strDisp(2, Math.round((q.x + STR / 2) / RIDE.L * (N - 1))); }
      if (y < -9) continue; const g = 1 - smooth(span(t, 1.8, 2.05)); T.add(q.c, O.x + x, O.y + y, O.z + z, quat(0, .15 * Math.sin(r), 1, r), q.em / Math.sqrt(sq) * g, q.em * sq * g, q.em * .9 * g, col); }
    const blink = t < .09 || (t > .13 && t < HIT + .02) || t > HIT + .02, b = Math.max(0, t - HIT), cx = caretX[t < .46 ? n : t < HIT ? 8 : 9]; if (blink && b < .9) T.add('bar', O.x + cx + b * 7, O.y + .06 + .95 + 13 * b - 13 * b * b, O.z + .1 + b * 5, quat(0, 0, 1, -b * 7), .13, .95, .13, C.tomato); }
  if (t < 3) for (const h of hits) { if (h.typed) continue; if (h.t0 && t < h.t) { const u = (t - h.t0) / (h.t - h.t0); if (u <= 0) continue; const T0 = h.t - h.t0, e = T0 * u, y1 = (2 - h.i) * GAP + h.s * .43, v = (y1 - .6) / T0 + 13 * T0, g = h.s * smooth(span(e, 0, .10)); T.add(h.c, O.x + mix(h.x0, h.x, u), O.y + .6 + v * e - 13 * e * e, O.z + (h.z || .2) * u + Math.sin(Math.PI * u) * h.z0, quat(.3 * h.sp * (1 - u), .2, 1, h.sp * .1 + h.sp * 1.6 * (1 - u)), g, g, g, h.col); continue; } const a = t - h.t, y0 = (2 - h.i) * GAP, up = h.s * .43; let x = h.x, y, q, sq = 1; if (a < 0) { const tt = Math.min(-a, h.v / 26); y = y0 + up + h.v * tt - 13 * tt * tt; if (-a > h.v / 26 + .1) continue; q = quat(0, 0, 1, -h.sp * a * 1.2 + h.sp * .1); sq = 1 + .10 * Math.min(1, -a * 8); } else { const b = h.v * .38; y = y0 + up + b * a - 13 * a * a - .35 * Math.sin(Math.min(1, a / .09) * Math.PI) * h.s * .5; x += h.sp * 1.1 * a; q = quat(.25 * h.sp, .1, 1, h.sp * .1 - h.sp * 1.9 * a); sq = 1 - .30 * Math.exp(-a * 11) * Math.cos(a * 26); }
    const z = (h.z || .2) + (a > 0 ? a * (1.6 + h.sp * 3) : 0); if (y < -9) continue; const m = t < 1.6 ? 1 : near(O.x + x, O.y + y, O.z + z) * h.s * (1 - smooth(span(t, 2.0, 2.3))); T.add(h.c, O.x + x, O.y + y, O.z + z, q, (t < 1.6 ? h.s : m) / Math.sqrt(sq), (t < 1.6 ? h.s : m) * sq, t < 1.6 ? h.s : m, h.col); }
  if (t > 1.8 && t < 5) for (const f of flyers) { const s = f.s + (t - 1.8) * 6; if (s > RIDE.L - .5) continue; RIDE.at(s, fr); const p = fr.p.clone().add(HOP).addScaledVector(fr.b, f.x).addScaledVector(fr.u, f.y), g = f.z * smoother(span(t, 1.8, 2.2)) * near(p.x, p.y, p.z, 4, 10); T.add(f.c, p.x, p.y, p.z, quat(f.ax, f.ay, f.az, t * f.sp), g, g, g, f.col); }
  if (t > 1.9 && t < 4.9) for (let k = 0; k < 420; k++) { // a stream of songs runs along with us
    const lane = k % 6, s = STR - 4 + (Math.floor(k / 6) * 1.95 + (t - 1.9) * 9) % (RIDE.L - STR + 2), a = lane * 1.047 + s * .11, r = 2.35 + .5 * Math.sin(s * .5 + lane); if (s > RIDE.L - .5) continue; RIDE.at(s, fr); const x = HOP.x + fr.p.x + fr.b.x * Math.cos(a) * r + fr.u.x * (Math.sin(a) * r + .5), y = HOP.y + fr.p.y + fr.b.y * Math.cos(a) * r + fr.u.y * (Math.sin(a) * r + .5), z = HOP.z + fr.p.z + fr.b.z * Math.cos(a) * r + fr.u.z * (Math.sin(a) * r + .5), g = .17 * smooth(span(t, 1.95, 2.3)) * (1 - smooth(span(t, 4.5, 4.9))) * near(x, y, z); T.add('ballS', x, y, z, along(fr), g * mix(1.2, 2.3, span(t, 2, 2.6)), g, g, [C.pink, C.cream, C.tomato, C.pink, C.sky, C.cream][lane]); }
  if (t > 4.32 && t < 5.7) { const e = RIDE.at(RIDE.L - 1, fr), a = t - 4.32; for (const b of burst) { const y = e.p.y + HOP.y - 1 + b.vy * a - 10 * a * a, x = HOP.x + e.p.x + b.vx * (a + .06), z = HOP.z + e.p.z - 4 + b.vz * a; if (y < -4) continue; v1.set(x, y, z).project(W.cam); const g = b.s * smooth(span(a, 0, .10)) * (1 - smooth(span(a, .95, 1.35))) * near(x, y, z, 6, 16) * (v1.z < 1 ? smooth(span(Math.abs(v1.x), .34, .5)) : 1); T.add(b.c, x, y, z, quat(b.ax, 1 - b.ax, .5, a * b.sp), g, g, g, b.col); } }
  drawTitle(S, t, 1); drawHops(S, span(t, 6.0, 6.95));
  // light, sky
  const cc = t < 1.7 ? O : c.p.clone().lerp(c.t, .5), far = t > 5.0; W.light(far ? [0, 3, -4] : [cc.x, cc.y, cc.z], far ? 25 : t < 1.7 ? 12 : mix(12, 17, span(t, 1.7, 2.3)));
  const ck = 1 - span(t, 1.75, 2.1); W.wall.visible = ck > 0; if (ck > 0) { W.wall.position.set(O.x, O.y, O.z - 1.5); W.wall.rotation.set(0, 0, 0); W.cu.uCk.value = ck; W.cu.uCt.value.setRGB(.95, .50, .18); }
  const seaOn = t > 2.0, sy = mix(-19, -3.5, smoother(span(t, 3.7, 4.45))); W.sea.mesh.visible = seaOn; W.sea.beads.visible = t > 4.0; W.sea.u.value.set(0, sy, 42, 1); W.sea.pu.uGrow.value = smoother(span(t, 4.05, 4.7)); W.sea.pu.uWide.value = 1 + .75 * (1 - smoother(span(t, 5.25, 6.1)));
  U.uFar.value.set(smooth(span(t, 1.85, 2.2)) * (1 - smooth(span(t, 5.3, 5.9))), sy);
  U.uEven.value = .85 * smooth(span(t, 1.8, 2.2)) * (1 - smooth(span(t, 4.5, 5.0)));
  for (let i = 0; i < R; i++) { const m = B.mesh[i].material.uniforms, w = easeInOut(span(t, 1.36, 1.9), 2); m.uCol.value.setRGB(...mix3(C.ink, mix3(COL1[i], COLR[i], U.uEven.value / .85), w)); m.uCol2.value.copy(m.uCol.value); m.uSplit.value = 1e6; m.uTie.value.set(i === 2 ? smooth(span(t, 2.2, 2.4)) * (1 - smooth(span(t, 4.5, 4.85))) : 0, .10); }
}
const along = f => { QT.setFromRotationMatrix(M4.makeBasis(f.t, f.u, v1.crossVectors(f.t, f.u))); return [QT.x, QT.y, QT.z, QT.w]; };
const near = (x, y, z, a = 2.2, b = 5) => { const c = W.cam.position; return smooth(span(Math.hypot(x - c.x, y - c.y, z - c.z), a, b)); };
const fall0 = a => 1 - span(a, .35, .6), uX = (() => { const c = {}; return x => c[x] ?? (c[x] = seaShape.uAt(x)); })();
export const mix3 = (a, b, w) => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];
/** the ribbons of the first page breathe: one long wave runs through all five */
/** the word 노래, twice, keeps hopping along the top band; where it touches the band, it rings */
const HOPS = [[C.sky, 5.2, 1.84], [C.tomato, 23.2, 1.7]], SPAN = 36, STEP = 3.6;
const hopAt = (h, time) => { const d = (h[1] + time * 1.9) % SPAN, n = Math.floor(d / STEP), f = d / STEP - n; return { x: -17 + n * STEP + f * STEP, f, n, x0: -17 + n * STEP, age: f * STEP / 1.9 }; };
export function drawHops(S, vis) { if (vis <= 0) return; for (const h of HOPS) { const q = hopAt(h, S.time), sq = 1 - .22 * Math.exp(-q.age * 7) * Math.cos(q.age * 19) + .08 * Math.exp(-(1 - q.f) * 8), s = h[2] * smoother(vis), o = B.at(0, seaShape.uAt(q.x), {}), r = .16 * Math.sin(q.n * 7 + 1) * Math.sin(q.f * Math.PI); for (const [c, d] of [['~노', -.47], ['~래', .47]]) T.add(c, o.x + d * s * Math.cos(r), o.y + o.w + .43 * s * sq + d * s * Math.sin(r) + mix(1.5, 4, smooth(span(q.x0, -5, 1))) * q.f * (1 - q.f), o.z + .1, quat(.1, .2, 1, r), s / Math.sqrt(sq), s * sq, s * .8, h[0]); } }
const hopBump = (S, x) => { let y = 0; for (const h of HOPS) { const q = hopAt(h, S.time); y -= .34 * bump(x - q.x0, q.age, 8) * smooth(span(1 - q.f, 0, .2)); } return y; };
export function sea1(S, i, u, o, j) { { const k = (i * N + j) * 8; for (let c = 0; c < 8; c++) o[c] = seaShape[k + c]; } const t = S.time, x = o[0], f = smooth(span(u, .42, .62)), a = Math.sin(x * .34 - t * .55), b = Math.sin(x * .21 + t * .37 + 1); o[1] += f * (.34 * a + .2 * b) + (1 - f) * .35 * Math.sin(u * 40 + t * .8 + i * .2); o[2] += f * (.5 * Math.sin(x * .33 + t * .42 + i * .55) + .12 * i * Math.sin(x * .2 - t * .3)); if (u > .45 && i < 2) o[1] += hopBump(S, x) * (i ? .35 : 1); o[6] += f * .2 * Math.sin(x * .38 + t * .42 + i * .55 + 1.2); }
export function setCam(c) { const k = W.cam; k.position.copy(c.p); k.up.copy(c.u); k.lookAt(c.t); if (k.fov !== c.f) { k.fov = c.f; k.updateProjectionMatrix(); } k.updateMatrixWorld(); const h = Math.tan(k.fov * Math.PI / 360); U.uCx.value.setFromMatrixColumn(k.matrixWorld, 0).multiplyScalar(h * 16 / 9); U.uCy.value.setFromMatrixColumn(k.matrixWorld, 1).multiplyScalar(h); U.uCz.value.setFromMatrixColumn(k.matrixWorld, 2).negate(); }
/** the letters of the title: landing (t), lying on the bands, or leaping off again (vis < 1) */
export function drawTitle(S, t, vis) {
  for (const q of title) { const a = t - q.t; if (a < -.5) continue; const x0 = clamp((1 - vis) * 1.7 - q.x * .03 - .33); if (x0 >= 1) continue; const gone = x0 * 1.1; const o = B.at(q.i, uX(q.x), {}); const fly = a < 0 ? -a : 0, d = fly * 46 + fly * fly * 30, sq = a < 0 ? 1.12 : 1 - .34 * Math.exp(-a * 7) * Math.cos(a * 21) * fall0(a), rot = q.sg * (fly * 2.2 + (a > 0 ? .05 * Math.sin(S.time * .9 + q.x) : .05 * Math.sin(S.time * .9 + q.x)) + gone * 4);
    const f = face(o), nx = v3.x, ny = v3.y, nz = v3.z, e = .16 * q.em + .1; let Q = qmul(f, quat(0, 0, 1, rot)); if (fly) Q = qmul(Q, quat(1, .3, 0, fly * 5 * q.sg));
    T.add(q.c, o.x + nx * e + o.sx * q.up * q.em + d * .25, o.y + ny * e + o.sy * q.up * q.em + d * .8 + gone * 9 - gone * gone * 26, o.z + nz * e + d * .55 + gone * 5, Q, q.em * (1 + (1 - sq) * .5), q.em * sq, q.em * .8, q.col); }
}
