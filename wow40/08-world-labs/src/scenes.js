/* scenes.js : where the camera, the torch and the strokes are in each scene, and on the way from one to the next */
import { span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, mix, clamp, hash, split } from './stage.js';
import { DUSK, ROW } from './harbor.js';
import { DEEP, NIGHT, CREAM, BLUE, DAWN, EYE2, CLOUD, ORBIT, TURNS, ISLE, PHOTO5, ROAD, SKY7, R7, DAYS, sunAt } from './worlds.js';
import { TABLE, CUP, CUP2, CUPR, ASK } from './solids.js';
const $ = s => document.querySelector(s), PI = Math.PI;
/** smooth curve through rows [t, a, b, ...] */
export function track(rows, t) {
  const n = rows.length; if (t <= rows[0][0]) return rows[0].slice(1); if (t >= rows[n - 1][0]) return rows[n - 1].slice(1); let i = 0; while (rows[i + 1][0] < t) i++;
  const a = rows[Math.max(0, i - 1)], b = rows[i], c = rows[i + 1], d = rows[Math.min(n - 1, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, u2 = u * u, u3 = u2 * u, out = [];
  for (let k = 1; k < b.length; k++) { const m0 = i === 0 ? 0 : (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = i + 2 > n - 1 ? 0 : (d[k] - b[k]) / (d[0] - b[0]) * h; out.push((2 * u3 - 3 * u2 + 1) * b[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k] + (u3 - u2) * m1); }
  return out;
}
const camOf = a => ({ x: a[0], y: a[1], z: a[2], yaw: a[3], pitch: a[4], fov: a[5], roll: a[6] || 0 });
const POST = { sb: 0, st: 0, lid: 1.3, lidR: 0, lidC: [0, 0], exp: 1 };
export function mixPose(a, b, u) { const f = (x, y) => typeof x === 'number' && typeof y === 'number' ? x + (y - x) * u : Array.isArray(x) && Array.isArray(y) ? x.map((v, i) => f(v, y[i])) : x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) ? Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(k => [k, f(x[k], y[k])])) : u < .5 ? (x ?? y) : (y ?? x); return f(a, b); }

const HAND = [ROW[0] - .17, ROW[1] - .031, ROW[2] - .01], beam = t => ({ p: HAND, q: t.q, k: 1.7 });
const TORCH1 = [ROW[0] - .17, ROW[1] - .033, ROW[2] - .01];
export const POSE = {
  1(S) {
    const px = S.px, py = S.py, w = Math.sin(S.time * .37) * .5 + Math.sin(S.time * .23 + 1) * .5;
    const o = {
      cam: { x: .78 - px * .30 + w * .03, y: -.45 + py * -.12 + Math.sin(S.time * .9) * .008, z: -4.8, yaw: PI - .141 + px * .055, pitch: .026 + py * .02, fov: 40, roll: Math.sin(S.time * .5) * .003 },
      torch: { p: [1.9, -2.1, 1.2], q: [-2.7 - px * 5.5 + w * .5, 1.7 - py * 3.4 + Math.sin(S.time * .31) * .3, 16.8], a: .44, i: 4.3, dust: .05, n: 3 },
      amb: [.004, .006, .014], ambUp: [.002, .003, .008], door: [.05, .022, .010], clip: 1, show: { store: 1, frame: 1 }, frame: { env: 1 },
      paint: { a: 'harbor', photo: 1 }, sky: DUSK, post: { sb: .62, vig: .42, bloom: .34 }
    }; o.beam = beam(o.torch); return o;
  },
  2(S) {
    const e = S.user.eye ?? 1, bl = blink(S.time), open = mix(.10, .43, Math.pow(e, .7)) * (1 - .93 * bl);
    return {
      cam: { x: EYE2[0] - S.px * .55, y: EYE2[1] - S.py * .3 + Math.sin(S.time * .4) * .05, z: EYE2[2], yaw: PI + S.px * .05, pitch: -.115 - S.py * .03, fov: 50, roll: Math.sin(S.time * .3) * .008 },
      torch: { p: TORCH1, q: [-2.7, 1.7, 16.8], a: .44, i: 0, dust: 0 }, amb: [0, 0, 0], ambUp: [0, 0, 0], door: [0, 0, 0], show: {}, frame: { env: 1 },
      paint: { a: 'sea1', photo: 1, coarse: Math.pow(1 - e, 1.15) * 1.75, size: 1, gain: 1 }, sky: DEEP, post: { vig: .3, bloom: .4, lid: open, lidR: 0, lidC: [S.px * .05, -.012 - S.py * .03], exp: 1.12 }
    };
  },
  3(S) {
    const px = S.px, w = Math.sin(S.time * .4) * .12;
    return {
      cam: { x: .25 - px * .16, y: -8.0, z: -4.7, yaw: PI - .02, pitch: -.655, fov: 38, roll: 0 },
      torch: { p: [-5.5 - px * .7 + w, -8.0, 1.0 + S.py * (S.py > 0 ? .12 : 1.1) + w], q: [-.15, TABLE, 1.35], a: .345, i: 3.3, dust: .012 }, amb: [.006, .009, .020], ambUp: [.004, .006, .014], door: [0, 0, 0], show: { table: 1 }, frame: { env: 1 }, word: 1, ruler: answer(S),
      paint: { a: 'cup', photo: 1, coarse: 0, size: 1, gain: 1 }, sky: NIGHT, post: { vig: .55, bloom: .25, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1 }
    };
  },
  4(S) {
    const a = turnOf(S), e = [CLOUD[0] - Math.sin(a) * ORBIT, CLOUD[1] + S.py * -.25, CLOUD[2] - Math.cos(a) * ORBIT];
    return {
      cam: { x: e[0], y: e[1], z: e[2], yaw: PI + a, pitch: S.py * .04, fov: 40, roll: 0, sx: -262, sy: 0 },
      torch: { p: [-5.5, -8.0, 1.0], q: [-.15, TABLE, 1.35], a: .345, i: 0, dust: 0 }, amb: [0, 0, 0], ambUp: [0, 0, 0], door: [0, 0, 0], show: {}, frame: { env: 1 }, word: 1, ruler: 0,
      paint: { a: 'cloud', photo: 1, coarse: 0, size: 1, gain: 1, facet: TURNS.map(t => smooth(span(Math.cos(a - t), .72, .97))) }, sky: CREAM, post: { vig: .22, bloom: .12, lid: .625, lidR: 1, lidC: [262 / 720, 0], exp: 1 }
    };
  },
  5(S) {
    const s = 2.285 + .6 * gridAt(S), w = Math.sin(S.time * .21) * .06;
    return {
      cam: { x: .60 + S.px * 1.5 + w * 3, y: 2.3 - S.py * .7, z: 8.9, yaw: PI * 2 + S.px * .13 + w * .26, pitch: -.29 + S.py * .06, fov: 40, roll: 0, sx: -20, sy: 0 },
      torch: { p: [-3, 4, 5], q: [1, -1, -3], a: .5, i: 0, dust: 0 }, amb: [0, 0, 0], ambUp: [0, 0, 0], door: [0, 0, 0], show: { frame: 1 }, frame: { env: .85, ...PHOTO5 }, sunD: [-.5, .5, .8], word: 0, ruler: 0,
      paint: { a: 'isle', photo: 1, coarse: 0, size: 1, gain: 1.05, stage: s, stageW: -.6, front: 99 }, sky: BLUE, post: { sb: .55, st: .35, vig: .42, bloom: .22, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1.05 }
    };
  },
  6(S) {
    const m = metres(S);
    return {
      cam: { x: ROAD[0] + S.px * .4, y: ROAD[1] + 7.2, z: ROAD[2] + 4.9, yaw: PI * 2 + S.px * .03, pitch: -.905, fov: 40, roll: 0, sx: 0, sy: -150 },
      torch: { p: [-3, 4, 5], q: [1, -1, -3], a: .5, i: 0, dust: 0 }, amb: [0, 0, 0], ambUp: [0, 0, 0], door: [0, 0, 0], show: {}, frame: { env: 0, x: -3.75, y: 6, z: -1.6, s: .6 }, word: 0, ruler: 0,
      paint: { a: 'road', photo: 1, coarse: 0, size: 1, gain: 1.04, stage: -9, front: ROAD[0] - 5 + m + .35 + .95 * span(m, 9.3, 10) ** 2 }, sky: NIGHT, post: { sb: .94, st: 0, vig: .30, bloom: .22, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1.05 }
    };
  },
  7(S) {
    return {
      cam: { x: SKY7[0] + S.px * .5, y: SKY7[1], z: SKY7[2], yaw: PI * 2 - S.px * .05, pitch: .262 - S.py * .03, fov: 52, roll: 0 },
      torch: { p: [0, 1, 7], q: [0, 0, 0], a: .5, i: 0, dust: 0 }, amb: [0, 0, 0], ambUp: [0, 0, 0], door: [0, 0, 0], show: {}, frame: { env: .8 }, word: 0, ruler: 0,
      paint: { a: 'suns', photo: 1, coarse: 0, size: 1, gain: .95, day: S.user.day ?? DAYS }, sky: DAWN, post: { sb: .95, st: .3, vig: .28, bloom: .30, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1 }
    };
  },
  8(S) {
    return {
      cam: { x: -1.35 + S.px * .25, y: -.42 - S.py * .12, z: 7.6, yaw: PI * 2 + S.px * .03, pitch: -.095, fov: 40, roll: 0 },
      torch: { p: [-3.2 + S.px * 2.5, 2.6 - S.py * 1.5, 5.6], q: [.15 + S.px * .8, -.15, 0], a: .50, i: 2.3, dust: 0 }, amb: [.25, .23, .25], ambUp: [.20, .185, .19], door: [0, 0, 0], show: { wall: 1, frame: 1 }, frame: { env: .62 }, sunD: [-.5, .55, .8], word: 0, ruler: 0,
      paint: { a: 'harbor', photo: 0, coarse: 0, size: 1, gain: .92, fall: fallOf(S), eye: [0, .1, 3] }, sky: NIGHT, post: { vig: .30, bloom: .10, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1 }
    };
  },
  9(S) {
    const sw = 1 - smooth(Math.min(1, Math.abs(S.px) * 6 + Math.abs(S.py) * 6)), tx = S.px * 6 + sw * Math.sin(S.time * .29 + .75) * 2.9, tz = S.py * 3.2 + sw * Math.sin(S.time * .47 + 1.2) * .5;
    return {
      cam: { x: ASK[0] + S.px * .3, y: ASK[1] + 9.0, z: ASK[2] + 7.0, yaw: PI * 2, pitch: -.952, fov: 40, roll: 0 },
      torch: { p: [ASK[0] + tx * .72 - 1.5, ASK[1] + 3.0, ASK[2] + tz * .5 + 5.2], q: [ASK[0] + tx, ASK[1], ASK[2] + tz - .2], a: .74, i: 3.0, dust: .02, n: 3 }, amb: [.012, .018, .036], ambUp: [.010, .015, .030], door: [0, 0, 0], show: { ask: 1 }, frame: { env: 0 }, word: 0, ruler: 0,
      paint: { a: 'ask', photo: 1, coarse: 0, size: 1, gain: 1.5, lit: .22 }, sky: NIGHT, post: { vig: .45, bloom: .28, lid: 1.3, lidR: 1, lidC: [0, 0], exp: 1 }
    };
  }
};
export const blink = t => { const q = (t + 3) % 7.3; return q < .34 ? Math.sin(q / .34 * PI) ** 2 : 0; };
/** the clocks of scenes 4 and 6 start when we come in. Whatever has to be remembered lies in S.user, so that a slide show carries it from slide to slide */
const FROM = 20; // the ground of scene 6 is already a third done when we come in
export function enter(S) {
  if (S.still) return; const n = S.scene, u = S.user, fresh = !S.settled || S.dur === 0 && S.t < .1, t0 = S.time + Math.max(0, S.dur - S.t) - FROM;
  if (n === 3 && fresh) { u.guess = null; u.shown = null; }
  if (n === 4 && (fresh || u.turn == null)) u.turn = { a: 0, b: 0, t: S.time - Math.min(S.t, S.dur), s: 0 };
  if (n === 6 && (fresh || u.sec == null && u.t6 == null)) { u.sec = null; u.t6 = t0; }
}
/** the cloud: it stays on a picture for some seconds, then goes round to the next by itself. A hand can turn it; let go, it settles on the nearest picture */
const cycle = e => { const q = Math.max(0, e) / 7.5, i = Math.floor(q); return (i + smoother(span(q - i, .86, 1))) * TURNS[1]; };
export const turnOf = S => { const u = S.user.turn; if (typeof u === 'number') return u; const w = S.px * .05; if (!u) return cycle(S.time - 100) + w; if (u.hold) return u.a + w; const e = S.time - u.t; return mix(u.a, u.b, easeOut(span(e, 0, .5), 3)) + cycle(e + (u.s || 0)) + w; };
export const letGo = (from, now) => { const T = TURNS[1], d = now - from, k = Math.round(from / T); return (Math.abs(d) > .5236 && Math.round(now / T) === k ? k + Math.sign(d) : Math.round(now / T)) * T; };
/** seconds of painting: it goes on at the true speed, and stays at sixty */
export const metres = S => clamp(S.user.sec ?? (S.still || S.user.t6 == null ? 40 + S.time - 100 : S.time - S.user.t6), 0, 60) / 6;
/** the answer of scene 3 comes after the hand has let go */
export const answer = S => S.user.guess == null || S.user.shown == null ? 0 : easeOut(span(S.time - S.user.shown, .1, .95), 2.2);
export const GAP = Math.round((Math.hypot(CUP2[0] - CUP[0], CUP2[2] - CUP[2]) - 2 * CUPR) * 10);
/** where the middle of the grid stands, in the units of the village */
export const gridAt = S => S.user.stage ?? 2.3 + Math.sin(S.time * .35) * .22;
/** 31 days, from 2026-12-08 to 2027-01-08. Most of it falls in the last few */
export const fallOf = S => clamp((S.user.left ?? 31) / 31) ** 5;


/* ---------- the page turns: one camera, one set of strokes ---------- */
const CK = ['x', 'y', 'z', 'yaw', 'pitch', 'fov', 'roll', 'sx', 'sy'];
const way = (A, B, mids, p) => { const v = c => CK.map(k => c[k] || 0), a = track([[0, ...v(A.cam)], ...mids.map(([t, o]) => { const e = v(A.cam).map((x, i) => mix(x, v(B.cam)[i], smoother(t))); return [t, ...CK.map((k, i) => o[k] ?? e[i])]; }), [1, ...v(B.cam)]], p); return Object.fromEntries(CK.map((k, i) => [k, a[i]])); };
const dirOf = c => [-Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), -Math.cos(c.yaw) * Math.cos(c.pitch)];
/** round a moving centre: da, db = how far the centre is in front of the first and the last camera */
const orbit = (a, b, da, db, p, far) => { const u = smoother(p), A = dirOf(a), B = dirOf(b), c = ['x', 'y', 'z'].map((k, i) => mix(a[k] + A[i] * da, b[k] + B[i] * db, u)), o = {}; for (const k of CK) o[k] = mix(a[k] || 0, b[k] || 0, u); const d = mix(da, db, u) + far * Math.sin(p * PI) ** 2, D = dirOf(o); o.x = c[0] - D[0] * d; o.y = c[1] - D[1] * d; o.z = c[2] - D[2] * d; return o; };
const bell = (p, m, w) => Math.exp(-(((p - m) / w) ** 2));
function base(A, B, p, mids, k, mode, swirl) { const o = mixPose({ ...A, post: { ...POST, ...A.post } }, { ...B, post: { ...POST, ...B.post } }, smoother(p)); o.cam = way(A, B, mids, p); o.paint = { ...o.paint, a: A.paint.a, b: B.paint.a, k, mode, swirl }; return o; }
export const TURN = {
  '1>2'(S, A, B, p) { // down through the water; the eye closes on the evening and opens in the first sea
    const o = base(A, B, p, [[.36, { x: .74, y: -.95, z: -4.95, pitch: .10, fov: 46, roll: .03 }], [.58, { x: .68, y: -3.3, z: -5.1, pitch: .30, fov: 58, roll: .05 }]], span(p, .34, .97), 1, 2.6), dive = p < .56;
    o.show = { store: dive, frame: dive }; o.clip = dive ? 1 : 0; o.torch = { ...A.torch, i: A.torch.i * (1 - .85 * smooth(span(p, .1, .5))) }; o.beam = { ...A.beam, k: A.beam.k * (1 - smooth(span(p, 0, .22))) }; if (dive) { o.amb = A.amb; o.ambUp = A.ambUp; o.door = A.door; }
    o.paint.coarse = mix(0, B.paint.coarse, smooth(p)); const e = B.post.lid; o.post.lidR = 0; o.post.lid = p < .57 ? mix(1.3, .03, easeInOut(span(p, .04, .57), 1.9)) : mix(.03, e, easeOut(span(p, .57, 1), 2.4)); if (p <= 0) o.post.lid = 1.3; o.post.lidC = B.post.lidC.map(v => v * smooth(span(p, .3, .9)));
    o.sky = mixPose(A.sky, B.sky, smooth(span(p, .46, .60))); return o;
  },
  '2>3'(S, A, B, p) { // the whole sea is poured into one cup
    const o = base(A, B, p, [[.5, { x: .5, y: -7.6, z: -5.6, pitch: -.42, fov: 52 }]], span(p, .04, .90), 2, 1); o.paint.cup = [CUP[0], CUP[1] + .8, CUP[2]]; o.show = { table: p > .02 ? 1 : 0 };
    o.torch = { ...B.torch, i: B.torch.i * smooth(span(p, .18, .72)), a: B.torch.a * mix(.55, 1, easeOut(span(p, .3, 1))) }; o.amb = B.amb.map(v => v * smooth(span(p, .1, .8))); o.ambUp = B.ambUp.map(v => v * smooth(span(p, .1, .8)));
    o.post.lidR = smooth(span(p, .0, .45)); o.post.lid = mix(A.post.lid, 1.3, easeIn(span(p, .06, .80), 1.7)); if (p >= 1) o.post.lid = 1.3; o.post.lidC = A.post.lidC.map(v => v * (1 - smooth(span(p, 0, .7)))); o.word = smooth(span(p, .74, .97)); o.ruler = B.ruler * smooth(span(p, .85, 1)); o.sky = mixPose(A.sky, B.sky, smooth(span(p, .15, .7))); return o;
  },
  '3>4'(S, A, B, p) { // the cup gives it back, straight up; the pool of torchlight fills the picture
    const o = base(A, B, p, [[.36, { x: -.5, y: -8.3, z: -5.8, pitch: -.24, fov: 44, sx: -90 }]], span(p, .08, .96), 3, 1); o.paint.cup = [CUP[0], CUP[1] + .8, CUP[2]]; o.paint.facet = [1, 1, 1].map((v, i) => mix(1, B.paint.facet[i], smooth(span(p, .55, .95))));
    const w = smooth(span(p, .12, .50)); o.wash = [...CREAMLIN, w]; o.show = { table: p < .52 ? 1 : 0 }; o.torch = { ...A.torch }; o.amb = A.amb; o.ambUp = A.ambUp; o.word = 1 - smooth(span(p, 0, .3)); o.ruler = A.ruler * (1 - span(p, 0, .15)); o.sky = { ...B.sky, gain: w, tile: B.sky.tile * smooth(span(p, .56, .95)) };
    o.post.lidR = 1; o.post.lid = mix(1.28, B.post.lid, easeInOut(span(p, .12, .85), 2)); if (p <= 0) o.post.lid = 1.3; o.post.lidC = B.post.lidC.map(v => v * smoother(span(p, .1, .85))); return o;
  },
  '4>5'(S, A, B, p) { // half a turn round the cloud; behind it lies the village
    const o = base(A, B, p, [], span(p, .04, .93), 1, 1.5); o.cam = orbit(A.cam, B.cam, ORBIT, 10.6, p, 2.2); o.paint.facet = A.paint.facet.map(v => mix(v, 1, smooth(span(p, 0, .3))));
    o.paint.stage = p < .5 ? -9 : B.paint.stage; o.paint.stageB = 1; o.paint.stageMix = smooth(span(p, .5, .95)); o.show = { frame: p > .52 ? 1 : 0 }; o.frame = { ...B.frame, env: B.frame.env * smooth(span(p, .52, .8)), y: B.frame.y - 3.4 * (1 - easeOut(span(p, .5, .97))) }; o.sunD = B.sunD; o.post.lidR = 1; o.post.lid = p <= 0 ? A.post.lid : p >= 1 ? 1.3 : mix(A.post.lid, 1.3, easeIn(span(p, 0, .6), 1.6)); o.post.lidC = A.post.lidC.map(v => v * (1 - smooth(span(p, 0, .5)))); o.sky = mixPose(A.sky, B.sky, smooth(span(p, .05, .6))); return o;
  },
  '5>6'(S, A, B, p) { // the village unrolls into ten metres of ground
    const o = base(A, B, p, [[.45, { x: 1.6, y: 4.6, z: .2, pitch: -.62, fov: 50 }]], span(p, .06, .92), 5, 1.6); o.show = { frame: p < .55 ? 1 : 0 }; o.frame = { ...A.frame, y: A.frame.y + 5 * easeIn(span(p, .05, .55), 2.4) }; o.sunD = A.sunD;
    o.paint.stage = p > .5 ? -9 : A.paint.stage; o.paint.stageMix = 1 - smooth(span(p, .0, .42)); o.paint.front = mix(ROAD[0] + 7.5, B.paint.front, smoother(span(p, .5, 1))); o.sky = mixPose(A.sky, B.sky, smooth(span(p, .1, .7))); return o;
  },
  '6>7'(S, A, B, p) { // look up: the ground becomes sky
    const o = base(A, B, p, [[.40, { x: ROAD[0], y: 3.4, z: -5.2, pitch: -.52, fov: 58, sy: -10 }]], span(p, .05, .93), 1, 3.4); o.show = {}; o.paint.stage = -9; o.paint.front = mix(A.paint.front, 99, easeIn(span(p, 0, .5), 4)); o.paint.day = B.paint.day * easeOut(span(p, .55, 1), 1.6); if (p <= 0) o.paint.front = A.paint.front; o.sky = mixPose(A.sky, B.sky, smooth(span(p, .10, .65))); return o;
  },
  '7>8'(S, A, B, p) { // backwards out of the picture: the sky folds into the frame, and starts to fall
    const o = base(A, B, p, [[.34, { x: 0, y: .1, z: .9, yaw: PI * 2, pitch: .10, fov: 58 }], [.62, { x: -.35, y: -.12, z: 4.6, pitch: .0, fov: 44 }]], span(p, .04, .52), 1, 2.4), inside = o.cam.z > 0;
    o.show = { wall: inside ? 1 : 0, frame: 1 }; o.torch = B.torch; o.amb = B.amb; o.ambUp = B.ambUp; o.sunD = B.sunD; o.frame = { env: B.frame.env }; o.paint.photo = 1 - smooth(span(p, .16, .60)); o.paint.calm = smooth(span(p, .10, .22)) * (1 - smooth(span(p, .62, .75))); o.paint.eye = [0, .1, 3]; o.paint.fall = B.paint.fall * easeIn(span(p, .60, 1), 1.3); o.paint.day = A.paint.day; o.sky = mixPose(A.sky, B.sky, smooth(span(p, .30, .62))); return o;
  },
  '8>9'(S, A, B, p) { // the light goes out; what fell gets up, and goes through the empty frame ahead of us
    const o = base(A, B, p, [[.30, { x: -.2, y: -.1, z: 4.2, pitch: 0, fov: 42 }], [.50, { x: 0, y: .05, z: -.6, pitch: -.10, fov: 56 }], [.74, { x: 0, y: -.4, z: -10.5, pitch: -.72, fov: 52 }]], span(p, .16, .80), 6, 1.5), off = 1 - smooth(span(p, .03, .16)), far = o.cam.z < 0;
    o.show = { wall: far ? 0 : 1, frame: far ? 0 : 1, ask: far ? 1 : 0 }; o.amb = A.amb.map((v, i) => mix(B.amb[i], v, off)); o.ambUp = A.ambUp.map((v, i) => mix(B.ambUp[i], v, off)); o.frame = { env: A.frame.env * mix(.05, 1, off) }; o.sunD = A.sunD;
    o.torch = far ? { ...B.torch, i: B.torch.i * smooth(span(p, .5, .72)) } : { ...A.torch, q: A.torch.q.map(v => v * (1 - smooth(span(p, 0, .25)))), p: A.torch.p, a: mix(A.torch.a, .34, smooth(span(p, .02, .3))), i: mix(A.torch.i, 5.5, smooth(span(p, .06, .3))) * (1 - .45 * smooth(span(p, .24, .40))) };
    o.paint.fall = A.paint.fall * (1 - easeInOut(span(p, .04, .36), 2)); o.paint.photo = p <= 0 ? 0 : smooth(span(p, .34, .74)); o.paint.calm = smooth(span(p, .28, .38)) * (1 - smooth(span(p, .68, .80))); o.paint.thin = .85 * smooth(span(p, .36, .44)) * (1 - smooth(span(p, .68, .80))); o.paint.eye = [0, .1, 3]; o.paint.lit = mix(1, B.paint.lit, smooth(span(p, .60, .95))); o.paint.gain = mix(A.paint.gain, B.paint.gain, smooth(span(p, .6, .95))); return o;
  }
};
const CREAMLIN = CREAM.top.map(v => v * v * (v * .3 + .7));
/* ---------- the opening ---------- */
const CAM0 = E => [ // t, x, y, z, yaw, pitch, fov, roll
  [0, -5.4, -1.75, 25.6, -.12, .30, 62, .05], [.9, -4.2, -1.7, 22.6, -.24, .26, 60, .02], [1.65, -2.45, -1.5, 18.6, -.13, .07, 52, -.02], [2.15, -1.5, -.8, 12.2, -.10, .06, 44, .01], [2.62, -.25, -.02, 5.3, -.03, .01, 40, 0], [2.95, 0, .06, 2.7, 0, .0, 42, 0],
  [3.35, -.05, .10, .2, 0, .01, 56, .02], [3.8, .05, .22, -2.3, .10, .02, 62, .10], [4.3, .50, .28, -4.2, .95, .02, 62, .16], [4.85, .86, -.0, -4.8, 2.15, .03, 54, .08], [5.4, .84, -.38, -4.86, E.yaw - .2, .025, 45, .01], [6.4, E.x, E.y, E.z, E.yaw, E.pitch, E.fov, E.roll]];
export function opening(S, E) {
  const t = S.t, c = camOf(track(CAM0(E.cam), t)), inside = c.z > 0; if (t > 6.3) { const u = smooth(span(t, 6.3, 6.4)); for (const k in c) c[k] = mix(c[k], E.cam[k] ?? 0, u); }
  // the torch in the hand: click, flicker, search, find
  const on = t < .12 ? 0 : t < .20 ? .42 : t < .30 ? .26 : 1, shake = 1 - smooth(span(t, 1.3, 1.9)), a = track([[.3, .6, 3.4, 17], [.62, -1.4, 1.4, 17], [.95, -6.4, 3.0, 16], [1.28, -3.6, 1.2, 12], [1.62, .15, -.1, 0], [2.0, 0, .02, 0], [7, 0, 0, 0]], t);
  const hall = { p: [c.x + 1.15 * (1 - smooth(span(t, .95, 1.5))) + .3, c.y - .35, c.z - .4 * (1 - smooth(span(t, 2.2, 2.9)))], q: [a[0] + Math.sin(t * 13) * .12 * shake, a[1] + Math.sin(t * 17 + 1) * .1 * shake, a[2]], a: mix(mix(.36, .30, smooth(span(t, 1.3, 2))), .62, smooth(span(t, 2.25, 2.75))), i: 4.4 * on * (1 + (1 - smooth(span(t, .44, .8))) * .5), dust: .085 };
  const k = span(t, 2.66, 4.55), photo = inside || t < 5 ? k : 1;
  const o = { ...E, cam: c, clip: inside ? 0 : 1, frame: { env: smooth(span(t, 2.7, 3.2)) } };
  if (inside) { o.beam = null; o.torch = hall; o.torch.i *= 1 - .9 * smooth(span(t, 2.8, 3.3)); }
  else { const on2 = t < 5.42 ? 0 : t < 5.47 ? .42 : t < 5.55 ? .38 : 1; o.torch = { ...E.torch, q: [mix(-4, E.torch.q[0], easeOut(span(t, 5.42, 6.6))), E.torch.q[1] + 2.2 * (1 - easeOut(span(t, 5.42, 6.5))), E.torch.q[2]], i: E.torch.i * on2 * (1 + .5 * (1 - smooth(span(t, 5.55, 6.4)))) }; o.beam = { ...beam(o.torch), k: E.beam.k * on2 }; if (t > 6.6) o.beam = E.beam; }
  const wk = smooth(span(t, 2.7, 3.25)); o.amb = [.0025, .0035, .008].map((v, i) => mix(v, E.amb[i], wk)); o.door = E.door.map(v => v * smooth(span(t, 2.6, 3)));
  o.paint = { a: 'harbor', photo, thin: .62 * smooth(span(t, 3.15, 3.4)) * (1 - smooth(span(t, 4.2, 4.6))), calm: smooth(span(t, 2.55, 2.85)) * (1 - smooth(span(t, 4.2, 4.6))), poke: smooth(span(t, 2.2, 2.72)), lit: smooth(span(t, 2.62, 2.95)), eye: [0, .1, 3] };
  o.post = { ...E.post, exp: 1 + .5 * Math.exp(-(((t - 3.2) / .22) ** 2)), bloom: .34 + .25 * Math.exp(-(((t - 3.1) / .3) ** 2)), vig: mix(.6, E.post.vig, smooth(span(t, 3, 4))) };
  o.open = t; return o;
}

/* ---------- words on the page ---------- */
const NOTE = [[0, '페이페이 리의 선언문', '2025-11-10', 26, -14], [100, '10억 달러 투자', '2026-02-18', -152, -44], [295, '새 모델 Atlas', '2026-09-01', 30, -6], [322, 'AMD, 약 82억 달러에 인수 발표', '2026-09-28', 34, -11]];
const dayText = (y, m, d, n) => { const t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`; };
const set = (el, s) => { if (el && el.__s !== s) { el.__s = s; el.textContent = s; } };
const HOW = { // how the words of a scene come (q 0..1) : dx, dy, turn. They leave the other way
  1: [0, 26, 0], 2: [0, -34, 0], 3: [-46, 0, 0], 4: [0, 40, -7], 5: [-30, 10, -4], 6: [70, 0, 0], 7: [0, 46, 0], 8: [0, 70, 9], 9: [0, 18, 0]
};
const items = {}, rails = [], notes = []; let api;
export const texts = {
  init(S) {
    api = S; for (const sec of document.querySelectorAll('section[data-scene]')) { const n = +sec.dataset.scene, L = items[n] = []; sec.querySelectorAll('[data-a]').forEach((el, i) => { const big = el.matches('h2'); const parts = big ? split(el) : [el]; parts.forEach((p, j) => L.push({ el: p, d: big ? j * .022 : .16 + i * .07, big, r: hash(i * 7 + j) })); }); }
    document.querySelectorAll('.rail').forEach(el => { const k = el.dataset.k, a = +el.dataset.min, b = +el.dataset.max, dot = el.querySelector('i'), go = e => { const r = el.getBoundingClientRect(), x = clamp(((e.clientX - r.left) / r.width - .012) / .976); S.user[k] = a + (b - a) * x; S.touch(); }; let on = false; const end = () => { if (!on) return; on = false; if (k === 'guess') S.user.shown = S.time; if (k === 'sec') { S.user.t6 = S.time - S.user.sec; S.user.sec = null; } S.touch(); }; el.addEventListener('pointerdown', e => { on = true; if (k === 'guess') S.user.shown = null; try { el.setPointerCapture(e.pointerId); } catch { } go(e); e.preventDefault(); }); el.addEventListener('pointermove', e => { if (on) go(e); }); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); rails.push({ el, k, a, b, dot, w: +el.dataset.w }); });
    const box = document.querySelector('#gl'); let x0 = null, a0 = 0, rest = 0;
    box.addEventListener('pointerdown', e => { if (S.scene === 4 && S.settled) { x0 = e.clientX; a0 = turnOf(S) - S.px * .05; const u = S.user.turn; rest = u && u.hold ? u.r : Math.round(a0 / TURNS[1]) * TURNS[1]; } });
    window.addEventListener('pointermove', e => { if (x0 !== null && S.scene === 4) { S.user.turn = { a: a0 - (e.clientX - x0) / S.scale * .0065, hold: 1, r: rest }; S.touch(); } });
    const off = () => { const u = S.user.turn; if (x0 !== null && u && u.hold) { S.user.turn = { a: u.a, b: letGo(rest, u.a), t: S.time, s: 2.45 }; S.touch(); } x0 = null; }; window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off);
    const ns = $('#notes'); if (ns) NOTE.forEach(([d, t, s, nx, ny]) => { const e = document.createElement('p'); e.className = 'note'; e.innerHTML = `<b></b><span></span>`; e.children[0].textContent = t; e.children[1].textContent = s; ns.appendChild(e); notes.push({ e, d: sunAt(d), n: d, nx, ny }); });
  },
  draw(S, o, cam) {
    const qOf = n => { if (S.intro && !S.settled) return n === 1 ? span(S.t, 5.35, 6.7) : 0; if (n === S.scene) return S.settled || !S.from ? 1 : span(S.p, n === 3 ? .66 : .58, 1); if (n === S.from && !S.settled) return 1 - span(S.p, 0, .30); return 0; };
    for (const n of [S.scene, S.from]) { const L = items[n]; if (!L) continue; const q = qOf(n), out = n !== S.scene, [dx, dy, tw] = HOW[n]; for (const it of L) { const u = q >= 1 ? 1 : q <= 0 ? 0 : smooth(clamp((q * 1.55 - it.d) / .55)), v = 1 - u, s = out ? -1 : 1; const key = Math.round(u * 1000) + (out ? .5 : 0); if (it.k === key) continue; it.k = key; it.el.style.opacity = u.toFixed(3); it.el.style.transform = u === 1 ? 'none' : `translate(${(v * dx * s).toFixed(2)}px,${(v * dy * s * (it.big ? 1 + it.r * .8 : 1)).toFixed(2)}px) rotate(${(v * tw * (it.r - .3) * 2.4 * s).toFixed(2)}deg)`; } }
    const val = { eye: S.user.eye ?? 1, guess: S.user.guess ?? 0, stage: gridAt(S), sec: metres(S) * 6, day: S.user.day ?? DAYS, left: S.user.left ?? 31 };
    for (const r of rails) { const x = clamp((val[r.k] - r.a) / (r.b - r.a)); if (r.x !== x) { r.x = x; r.dot.style.transform = `translateX(${(x * r.w).toFixed(1)}px)`; } }
    const act = n => n === S.scene || n === S.from;
    if (act(2)) { const c = Math.pow(1 - val.eye, 1.15) * 1.75, n = Math.round(66000 * Math.exp(-c * 4.4) / 10) * 10; set($('#eyeN'), `붓질 ${n.toLocaleString('en-US')}개로 보는 세상`); }
    if (act(3)) { const g = Math.round(val.guess), no = S.user.guess == null, done = !no && S.user.shown != null; set($('#gu'), no ? '두 컵은 몇 센티미터 떨어져 있을까요?' : done ? `눈대중 ${g} cm, 실제 ${GAP} cm` : `눈대중 ${g} cm`); set($('#gu2'), no ? '컵 바닥과 바닥 사이. 손잡이를 끌어 맞혀 보세요' : !done ? '손을 떼면 자가 나옵니다' : g === GAP ? '정확합니다. 공간에서 자란 눈입니다' : `${Math.abs(g - GAP)} cm 차이. 한 칸은 5 cm, 컵 높이를 9 cm로 잡은 우리 계산`); }
    if (act(4)) { const f = o.paint.facet || [0, 0, 0]; document.querySelectorAll('.q3').forEach((e, i) => { const v = (.40 + .60 * (f[i] ?? 0)).toFixed(3); if (e.__o !== v) { e.__o = v; e.style.opacity = v; } }); }
    if (act(5)) { const g = val.stage, k = clamp((g + 2.9) / 10.4), see = [span(g, -1.2, .5), 1 - Math.abs(clamp((g - 2.3) / 5.2, -1, 1)) ** 6 * .999, 1 - span(g, 3.4, 5.1)]; ['fa', 'gr', 'po'].forEach((id, i) => { const e = $('#' + id), v = (.42 + .58 * smooth(see[i])).toFixed(3), x = (clamp((k - .5) * 850, -90, 24)).toFixed(1); if (e.__o !== v) { e.__o = v; e.style.opacity = v; } if (e.__x !== x) { e.__x = x; e.style.transform = `translateX(${x}px)`; } }); }
    if (act(6)) { const m = metres(S); set($('#mm'), `${m.toFixed(1)} m`); set($('#ss'), m >= 10 ? '60초, 10 m가 다 칠해졌습니다' : `${Math.floor(m * 6)}초째`); }
    if (act(7)) { const d = Math.round(val.day); set($('#dd'), dayText(2025, 11, 10, d)); set($('#dn'), `${d}일째`); }
    if (act(8)) set($('#ld'), dayText(2026, 12, 8, Math.round(val.left)));
    if (act(7) && notes.length) { const q = qOf(7), M = cam.projectionMatrix.elements, V = cam.matrixWorldInverse.elements; notes.forEach((n, i) => { const [x, y, z] = [SKY7[0] + n.d[0] * R7 - 0, SKY7[1] + n.d[1] * R7, SKY7[2] + n.d[2] * R7], X = V[0] * x + V[4] * y + V[8] * z + V[12], Y = V[1] * x + V[5] * y + V[9] * z + V[13], Z = V[2] * x + V[6] * y + V[10] * z + V[14], u = q * smooth(span(val.day, n.n - 3, n.n)) * (Z < -1 ? 1 : 0), sx = 640 + X * M[0] / -Z * 640, sy = 360 - Y * M[5] / -Z * 360; n.e.style.opacity = u.toFixed(3); n.e.style.transform = `translate(${(sx + n.nx).toFixed(1)}px,${(sy + n.ny).toFixed(1)}px)`; }); }
  }
};
