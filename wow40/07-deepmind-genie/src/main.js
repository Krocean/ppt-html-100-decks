import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, clamp, mix, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, spring, hash, seeded } from './stage.js';
import { World, KIND as K, COLS, tileX, tileS } from './world.js';
import { PAL } from './geo.js';
import { bake, heightAt, TITLE, SINK, titleField, roadX, LH, PATHX, WAYX, ISLES, fbm, noise, HX, HS } from './land.js';
import { glyphGeo, line } from './type.js';
import { makeScenes } from './scenes.js';
import { lin, V, track, lerpA, lerpO, dir, slerpDir } from './util.js';
const $ = s => document.querySelector(s), TAU = Math.PI * 2;
const mul = (c, k) => lin(c).map(v => v * k);
let W, show, T1 = [], L = {}, D = {}, st = [];                   // world, blocks, lights, things
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const place = (m, x, y, s, rx, ry, rz, sx, sy = sx, sz = sx) => m.compose(v3.set(x, y, -s), q4.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), s3.set(sx, sy, sz));

/* ---------- light and air of each scene ---------- */
const LOOK = [null, {
  sun: dir(-132, 47), sunC: mul('#FFE3B0', 3.0), skyC: mul('#9BD3E0', .74), gndC: mul('#D9B08A', .42), skyA: mul('#0B93B2', .95), skyB: mul('#A8F0E2', 1.0), voidC: mul('#4CC9CB', .78), fogC: mul('#86DAD6', .78), fog: [84, .0058, -5, .8], look: [.93, 1.1, .1], pix: [1, 0, 0, 0], dof: [74, .5, .16, .47], sunSize: 62, sunAt: [0, 0, 160], h: -.36
}];
const POSE = [null, S => { const a = Math.sin(S.time * .16) * .9; return [S.px * 2.6 + a, 50 - S.py * 2, 101 + Math.cos(S.time * .13) * .5, S.px * .8, 1.6, 156, 45, 0]; }];

/* ---------- opening ---------- */
const OP = { t: [1.12, 1.27, 1.46, 1.6, 1.9, 2.02], T: 7.9 };
const FIRST = [['언', -12.4, 20, 22, .10], ['덕', 12.6, 21, 22, -.12], ['너', -5.4, 53, 19, .14, 49], ['머', 16.6, 51, 19, -.10], ['등', 15, 187, 34, .04], ['대', 45, 188, 34, -.06]];
const HANG = [[-11.8, 25.0, 5.6, 1], [11.4, 24.6, 6.4, .98], [-6.4, 18.2, 28, .8], [9.4, 18, 28, .8], [-11, 8.0, 104, .56], [8, 7.8, 104, .56]];   // where the letters hang: x, middle, s, size
const OPCAM = [
  [0, 0, 5.4, -17, 0, 27.2, 24, 66, 0], [.55, 0, 5.2, -16, 0, 27.8, 24, 66, 0], [1.2, 0, 5.4, -14, 0, 10, 22, 64, 0], [1.95, .1, 4.6, -7, .4, 6.4, 24, 64, .01], [2.55, -.2, 2.9, 14, 2.4, 3.8, 38, 70, -.03],
  [3.05, 3.6, 3.0, 36, 5.8, 4.4, 60, 72, -.07], [3.55, 5.0, 4.6, 57, -1, 8.4, 84, 70, .06], [4.05, -1.5, 13.6, 78, 3, 7, 118, 62, .05], [4.7, -4, 27, 89, 12, 5, 174, 54, .02], [5.4, -1.5, 43, 97, 4, 3, 162, 48, 0], [6.2, 0, 50, 101, 0, 1.6, 156, 45, 0]];
/* the last beat: the light of the lighthouse goes once from the first letter to the last, and what it has passed comes to life */
const SWEEP = { a: -172, b: -58, t0: 6.1, t1: 7.3 }, RAD = Math.PI / 180;
const sweepOf = t => { const u = (t - SWEEP.t0) / (SWEEP.t1 - SWEEP.t0); return u <= 0 ? 0 : u < 1 ? mix(u, smooth(u), .5) : 1 + (u - 1) * .8; }, orderOf = (x, s) => clamp((Math.atan2(s - LH.s, x - LH.x) / RAD - SWEEP.a) / (SWEEP.b - SWEEP.a));

function buildOne() {
  const o = D.one = {}, r = seeded(14);
  o.first = W.letters(FIRST.map(([ch], i) => ({ geo: glyphGeo(ch, { depth: .24, bevel: .022, fat: .022, seg: 3 }), col: ['#78C463', '#86CC62', '#FFCF3E', '#FFD75A', '#FF7452', '#FF8562'][i], fill: [.42, 0, .36][i] || 0 })), { grain: 2 });   // the first and the third letter fill the window as they go by: their far side stays near the lit side, or it flashes
  o.title = W.letters(TITLE.glyphs.map(q => ({ geo: glyphGeo(q.ch, { depth: TITLE.lines[q.li].depth, bevel: .011, fat: .011, thin: q.li ? .009 : .013, seg: 1, foot: 0 }), col: '#fff' })), { mode: 1 });
  // trees, houses and sheep live on the strokes of the title
  const T = { tree: [], poplar: [], blossom: [], bush: [], house: [], sheep: [], flower: [], stone: [], pinwheel: [], boat: [] }; 
  // only where a tree stands up over open water, never in front of another stroke of the letter
  const open = (x, s) => { let out = 0; for (let k = 1; k <= 9; k++) { const d = titleField.at(x, s + k * .5); if (d > 0) { if (out || k > 3) return false; } else out = 1; } return true; };
  TITLE.glyphs.forEach((g, i) => { const l = [], w = g.em * .46; for (let n = 0; n < 900; n++) { const x = g.x + (r() - .5) * 2 * w, s = g.s + g.em * g.st * (r() * .95 - .2), d = titleField.at(x, s); if (d > .42 && open(x, s) && (s > g.s + g.em * g.st * .42 || Math.abs(x - g.x) > g.em * .33 && '한그안간,'.includes(g.ch))) l.push([x, s]); }
    l.sort((a, b) => Math.abs(b[0] - g.x) - Math.abs(a[0] - g.x)); const got = []; for (const p of l) { if (got.length >= (g.ch === ',' ? 1 : g.li ? 2 : 3)) break; if (got.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > (got.length === 1 ? g.em * .3 : 1.5))) got.push(p); }
    got.forEach(([x, s], k) => { const q = { x, s, r: r() * 6.3, g: g.li + 1, d: orderOf(x, s) }, a = (i * 3 + k * 5) % 7, z = g.li ? .74 : 1; if (a === 6) T.house.push({ ...q, k: .8 * z, r: (r() - .5) * .8 }); else (a < 3 ? T.tree : a < 5 ? T.poplar : T.blossom).push({ ...q, k: z * (.95 + r() * .35) }); }); });
  // the first valley and the hill
  const free = (x, s, m = 2.6) => Math.abs(x - roadX(s)) > m && !FIRST.some(f => f[2] < 60 && Math.abs(x - f[1]) < f[3] * .5 && Math.abs(s - (f[5] || f[2])) < 2.4);
  for (let i = 0; i < 260; i++) { const s = -2 + r() * 100, x = (r() - .5) * (30 + s * .5); if (!free(x, s)) continue; const [h, k] = heightAt(W, x, s); if (h < .4 || k === K.path || k === K.sand) continue; const dense = k === K.wood ? 1 : k === K.wheat ? .15 : .55; if (r() > dense) continue; const a = r(), q = { x, s, r: r() * 6.3, d: r() }; if (a < .5) T.tree.push({ ...q, x: x > 2 && x < 7 && s < 6 ? x + 5 : x, k: 1 + r() * .9, t: x > -8 && x < -2 && s > 18 && s < 27 ? [2.5, 2.2, 2.1] : 0 });   // the pair in the shade of the letter: as light as the meadow round it
    else if (a < .62) T.poplar.push({ ...q, k: 1.2 + r() }); else if (a < .7) T.blossom.push({ ...q, x: Math.abs(x - 5) < 1.6 && Math.abs(s - 11.5) < 2 ? x + 4 : x, k: 1.1 + r() * .7 }); else T.bush.push({ ...q, k: .9 + r() }); }
  for (let i = 0; i < 130; i++) { const s = 2 + r() * 88, x = roadX(s) + (r() < .5 ? -1 : 1) * (1.7 + r() * 2.2); (r() < .7 ? T.flower : T.stone).push({ x, s, r: r() * 6, k: .8 + r() * .8, d: r() * .4 }); }
  [[-9, 66, 1.7, .5], [12, 72, 1.6, -.5], [-17, 40, 1.8, .7], [22, 34, 1.7, -.8], [-8.5, 86, 1.3, .3]].forEach(([x, s, k, a]) => T.house.push({ x, s, k, r: a, d: .3 }));
  for (let i = 0; i < 9; i++) T.sheep.push({ x: -10 + r() * 8 - 4, s: 30 + r() * 12, k: 1.1, r: r() * 6, d: .5 });
  [[-5.5, 70, 1.5], [6.4, 82, 1.7], [-7.4, 90, 1.3], [-32, 188, 1.6], [-42, 192, 1.8], [23, 187, 1.5]].forEach(([x, s, k]) => T.pinwheel.push({ x, s, k, r: (r() - .5) * .8, d: .5 }));
  // the left bank of the road up the hill passes close to the eye between bright wheat, the pale path and the sea: light meadow there, not dark wood, so that it does not flash
  for (let i = 0; i < W.base.length; i += 4) { const g = i / 4, s = tileS(g / COLS | 0), d = tileX(g % COLS, g / COLS | 0) - roadX(s); if (s > 58 && s < 90 && d < 0 && d > -36 && Math.floor(W.base[i + 1]) === K.wood) W.base[i + 1] += (d > -9 ? K.moss : K.grass) - K.wood;
    if (s > 5 && s < 21 && d > 1.3 && d < 9) W.base[i] = mix(.5 + (W.base[i] - .5) * .5, W.base[i], smooth((d - 6) / 3)); } W.baseT.needsUpdate = true;   // and lower steps where the eye skims the right bank
  // the islands around the sea
  for (let i = 0; i < 300; i++) { const s = 176 + r() * 30, x = (r() - .5) * 116, [h, k] = heightAt(W, x, s); if (h < .6 || k === K.sand || Math.hypot(x - LH.x, s - LH.s) < 3.4) continue; const a = r(), q = { x, s, r: r() * 6.3, d: r() }, z = 1.15; if (k === K.rock && a < .6) { if (a < .2) T.stone.push({ ...q, k: 1.4 }); continue; } if (a < .4) T.tree.push({ ...q, k: z * (.9 + r() * .5) }); else if (a < .6) T.poplar.push({ ...q, k: z * (1 + r() * .5) }); else if (a < .7) T.blossom.push({ ...q, k: z }); else T.bush.push({ ...q, k: z }); }
  [[-34, 187.5], [-37.5, 188.5], [-41, 187.6], [-32, 193], [-43, 191], [26, 186], [38, 186], [2, 201], [6, 202]].forEach(([x, s]) => T.house.push({ x, s, k: 1.35, r: (r() - .5) * .9, d: .4 }));
  [[50, 153, 1.4, 2.4], [-49.5, 158, 1.4, .6], [55, 173, 1.5, 2.6], [-12, 187, 1.6, 1.2], [13, 186, 1.5, -.7]].forEach(([x, s, k, a]) => T.boat.push({ x, s, k, r: a, y: .02, b: 1 }));
  o.toys = Object.entries(T).map(([k, l]) => W.toy(k, l, { gloss: k === 'boat' ? .6 : k === 'house' ? .35 : .15 }));
  o.house = W.toy('lighthouse', [{ x: LH.x, s: LH.s, k: 1.75, r: .4, g: 3 }], { gloss: .6 });
  o.beams = [W.beam(), W.beam()]; o.sweep = W.beam(92, 6.4, .2); o.beams.push(o.sweep);
  // what the visitor adds
  const N = 12; o.born = { tree: W.toy('tree', Array.from({ length: N * 3 }, () => ({ x: 0, s: 0, k: 0, g: 10 })), { gloss: .15 }), house: W.toy('house', Array.from({ length: N }, () => ({ x: 0, s: 0, k: 0, g: 10 })), { gloss: .35 }), poplar: W.toy('poplar', Array.from({ length: N * 2 }, () => ({ x: 0, s: 0, k: 0, g: 10 })), { gloss: .15 }) };
  const cl = []; [[-40, 27, 220, 7.5], [-16, 22, 236, 6], [26, 31, 246, 8], [64, 24, 230, 8], [70, 9, 214, 4.6], [-72, 9, 212, 5], [-30, 34, 60, 7], [34, 40, 70, 8]].forEach(([x, y, s, k], i) => cl.push({ x, y, s, k, r: hash(i) * 6, g: 9 }));
  o.clouds = W.toy('cloud', cl, { cloud: 1, cast: false });
  const pf = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 15 + r() * 70; pf.push({ x: Math.cos(a) * d, y: -13 - r() * 5, s: 20 + Math.sin(a) * d * .9, k: 6 + r() * 7, r: r() * 6, g: 9 }); } o.puffs = W.toy('cloud', pf, { cloud: 1, cast: false });
  o.balloons = W.toy('balloon', [[-7, 9.5, 200, 3.1], [-47, 12, 212, 2.5], [54, 8, 210, 2.5], [14, 6.5, 226, 2.1], [-25, 4, 224, 2.0], [34, 27, 236, 3]].map(([x, y, s, k], i) => ({ x, y, s, k, r: i * 1.3, g: 9, b: 1 })), { gloss: .45 });
  o.walker = W.toy('walker', [{ x: 0, s: 133, k: .95, r: Math.PI, g: 9, y: 0 }], { gloss: .5 });
  o.all = [...o.toys, o.first, o.title, o.house, ...o.beams, ...Object.values(o.born), o.clouds, o.puffs, o.walker, o.balloons];
}
/** t: seconds of the opening, big = it has settled */
function drawOne(S, t) {
  const o = D.one, g = 150; let shake = 0;
  FIRST.forEach(([ch, x, s, em, yaw], i) => {
    const land = OP.t[i], hg = HANG[i], ground = i < 4 ? heightAt(W, x, s)[0] - .1 * em : -1.2, T = i < 4 ? .52 : .78, u = t - (land - T); let y, sy = 1, rx = 0, rz = 0, sc = 1; const xl = x, sl = s;
    if (t < land) { const f = clamp(u / T), sway = 1 - smooth(span(u, -.1, .1)), y0 = hg[1] - em * hg[3] * .46; sc = mix(hg[3], 1, smooth(f)); x = mix(hg[0], xl, f); s = mix(hg[2], sl, f); y = i < 4 ? mix(y0, ground, f * f) + Math.sin(f * Math.PI) * 1.2 : mix(y0, ground, f) + Math.sin(f * Math.PI) * 30; y += .9 * hg[3] * (smooth(span(u, -.34, -.04)) * (1 - f)) + Math.sin(t * 1.4 + i * 1.7) * .16 * sway; rz = Math.sin(t * 1.1 + i * 2) * .014 * sway + (i > 3 ? Math.sin(f * Math.PI) * (i > 4 ? -.7 : .6) : 0); rx = -.12 * Math.sin(f * Math.PI); }
    else { const a = t - land; y = ground + Math.exp(-a * 5) * Math.abs(Math.sin(a * 9)) * .9 * (i < 4 ? 1 : 1.6); sy = 1 - .16 * Math.exp(-a * 7) * Math.cos(a * 24); rx = [.05, -.04, .06, -.05, 0, 0][i] * (1 - Math.exp(-a * 4)); rz = [.035, -.05, .05, -.03, 0, 0][i] * (1 - Math.exp(-a * 5) * Math.cos(a * 11)); shake += Math.exp(-a * 5.5) * Math.sin(a * 46 + i) * (i < 4 ? .55 : .25); }
    let k = 1, spin = 0; if (i > 3) { const c = span(t, 3.62, 4.32); spin = easeIn(c, 2.2) * 13; k = 1 - smoother(span(c, .55, 1)); const pull = smoother(span(c, .1, .95)); x = mix(x, LH.x, pull); y += Math.sin(c * Math.PI) * 9; sy *= 1 + c * .25; }
    place(o.first.gm[i], x, y, s, rx, yaw * (t < land ? clamp(u / T) : 1) + spin, rz, em * k * sc, em * sc * sy * Math.max(k, .001), em * k * sc); if (k < .002) o.first.gm[i].makeScale(0, 0, 0).setPosition(0, -500, 0);
  });
  o.first.visible = t < 5.2; o.first.moss.value = smoother(span(t, 1.5, 2.9)) * .8;
  // the lighthouse grows out of the spinning letters
  const lh = span(t, 4.12, 5.0), G = W.u.uGrp.value; G[3].set(heightAt(W, LH.x, LH.s)[0] - .1 + (lh < 1 ? (1 - lh) * 3 : 0), lh * 1.0001, 0, 0);
  const on = smoother(span(t, 7.2, 7.85)), fl = 1 + .06 * Math.sin(S.time * 7.3) * Math.sin(S.time * 3.1), an = S.time * .55, H = G[3].x + 6.95 * 1.75; o.beams.forEach((b, i) => { if (i > 1) return; b.visible = on > 0; b.position.set(LH.x, H, -LH.s); b.rotation.set(0, an + i * Math.PI, 0); b.k.value = on * 1.15 * fl; });
  const p = sweepOf(t), sa = mix(SWEEP.a, SWEEP.b, p) * RAD, sk = smoother(span(t, 5.1, 5.7)) * (1 - smoother(span(t, 7.25, 7.7))); o.sweep.visible = sk > 0; o.sweep.position.set(LH.x, H, -LH.s); o.sweep.rotation.set(0, sa, 0); o.sweep.k.value = sk * 1.5;
  const wa = sk > 0 ? sa : an; W.u.uBm.value.set(LH.x, -LH.s, Math.cos(wa), -Math.sin(wa)); W.u.uBmK.value.set(sk > 0 ? sk * .8 : .26 * on, sk > 0 ? 0 : .26 * on, .42 * smoother(span(t, 5.3, 6.0)) * (1 - smoother(span(t, 7.2, 7.6))));
  // the title comes up from the sea, letter by letter from the left
  let near = 0; TITLE.glyphs.forEach((q, i) => { const d = 4.55 + (q.x + 45) / 90 * .55 + (q.li ? .2 : 0), a = span(t, d, d + .95), rise = a >= 1 ? 1 : a <= 0 ? 0 : 1 - Math.pow(1 - a, 3) * Math.cos(a * 7.5), y = mix(-5.2, -SINK, rise), th = 1; const rx = a >= 1 ? 0 : (1 - smoother(a)) * .22; m4.makeRotationX(-Math.PI / 2); place(o.title.gm[i], q.x, y, q.s, -Math.PI / 2 + rx, 0, 0, q.em, q.em * q.st, q.em * th); near = Math.max(near, a); });
  const C2 = lin('#FFCE3A'), C3 = lin('#FFF0D2'); TITLE.glyphs.forEach((q, i) => { const c = q.li ? C3 : C2; o.title.gc[i].set(...c); });
  o.title.visible = t > 4.5; const ti = smoother(span(t, 5.0, 6.0)); W.u.uTitle.value = ti;
  for (const i of [0, 1]) { const l = TITLE.lines[i]; G[i + 1].set(l.depth * l.em - SINK - .05, Math.min(p, 1.25), 0, 0); }
  // births
  const b = S.user.b || [], M = W.u.uMnd.value; for (let i = 0; i < 12; i++) { const q = b[i]; if (!q) { M[i].set(0, 0, 0, 0); for (let j = 0; j < 3; j++) o.born.tree.set(i * 3 + j, { x: 0, s: 0, k: 0, g: 10 }); for (let j = 0; j < 2; j++) o.born.poplar.set(i * 2 + j, { x: 0, s: 0, k: 0, g: 10 }); o.born.house.set(i, { x: 0, s: 0, k: 0, g: 10 }); continue; } const a = S.time - q[2], g1 = spring(clamp(a / 1.6), 1.4, 5), R = q[4] || 3.6; M[i].set(q[0], -q[1], 1.5 * g1, R); const grow = d => spring(clamp((a - d) / 1.1), 1.6, 5.5); for (let j = 0; j < 3; j++) { const an = hash(q[0] + j) * 6.28, d = R * (.25 + .4 * hash(q[1] + j)); o.born.tree.set(i * 3 + j, { x: q[0] + Math.cos(an) * d, s: q[1] + Math.sin(an) * d, k: (.7 + .4 * hash(j + q[0])) * R / 3.6 * grow(.5 + j * .14), g: 10, r: j, q: .5 }); } for (let j = 0; j < 2; j++) { const an = 3 + hash(q[1] * 2 + j) * 6.28; o.born.poplar.set(i * 2 + j, { x: q[0] + Math.cos(an) * R * .5, s: q[1] + Math.sin(an) * R * .5, k: .8 * R / 3.6 * grow(.8 + j * .1), g: 10, r: j, q: .5 }); } o.born.house.set(i, { x: q[0], s: q[1] - .3, k: (q[3] ? .85 : 0) * R / 3.6 * grow(.7), g: 10, r: hash(q[0]) - .5, q: .5 }); }
  for (const k in o.born) { o.born[k].visible = b.length > 0; o.born[k].touch(); }
  const ws = 133.4; o.walker.set(0, { x: PATHX(ws) - .1, s: ws, k: 2.2 * backOut(span(t, 5.6, 6.2)), r: Math.PI - .2 + Math.sin(S.time * .7) * .08, g: 9, y: .2 + Math.abs(Math.sin(S.time * 1.6)) * .05, q: .5 }); o.walker.touch();
  return shake;
}
function worldOne(t) {                                  // which part of the ground exists during the opening
  const B = W.u.uBlob.value, R = W.u.uRip.value; B.forEach(b => b.set(0, 0, 0, 1)); R.forEach(b => b.set(0, 0, 0, 0)); W.u.uOver.value = 1.5 * (1 - smooth(span(t, 5.2, 6.6))); W.u.uRoot.value = 1;
  const cam = track(OPCAM, t);
  const r1 = Math.max(0, (t - OP.t[0])) * 40; B[0].set(-12, -20, t < 4.6 ? Math.min(r1, 62) : 0, 9); const r2 = Math.max(0, t - OP.t[2]) * 38; B[1].set(4, -50, t < 4.8 ? Math.min(r2, 60) : 0, 9);
  B[2].set(cam[0], -(cam[2] + 26), t > 2 && t < 5 ? mix(0, 44, smooth(span(t, 2, 3))) : 0, 12); const r3 = Math.max(0, t - 3.0) * 42; B[3].set(0, -164, Math.min(r3, 63), 10);
  OP.t.forEach((q, i) => { const f = FIRST[i], a = t - q; if (a > 0 && a < 2.6) R[i].set(f[1], -f[2], a, (i < 4 ? 3.4 : 5) * Math.exp(-a * 1.1) * (1 - smooth(span(t, 6, 6.9)))); });
  TITLE.lines.forEach((l, i) => { const a = t - 5.05 - i * .2; if (a > 0 && a < 2.4) R[6 + i].set(l.x, -l.s - 9, a * .8, .9 * Math.exp(-a * 1.4) * smooth(span(a, 0, .2)) * (1 - smooth(span(t, 6.0, 6.95)))); });
  W.pool(t > 6 ? 118 : Math.max(-10, Math.min(118, cam[2] - 9 + 13 * smooth(span(t, 3.6, 4.3)) + 12 * smooth(span(t, 5, 6)))), 1e4);
}

/* ---------- the lens ---------- */
function apply(pose, look, shake = 0, tint = 0) {
  const [x, y, s, tx, ty, ts, fov, roll] = pose, c = W.cam; c.position.set(x, y + shake, -s); c.up.set(0, 1, 0); { const dx = tx - x, dz = s - ts, h = Math.hypot(dx, dz), v = Math.abs(ty - y); if (h < v * .3) c.up.set(0, h / (v * .3), -(1 - h / (v * .3))).normalize(); } c.lookAt(tx, ty + shake * .4, -ts); if (roll) c.rotateZ(roll); c.fov = fov;
  const u = W.u, v = (n, a) => u[n].value.set(...a); v('uSun', look.sun); v('uSunC', look.sunC); v('uSkyC', look.skyC); v('uGndC', look.gndC); v('uSkyA', look.skyA); v('uSkyB', look.skyB); v('uVoidC', look.voidC); v('uFogC', look.fogC); v('uFog', look.fog); u.uSkyH.value = look.h;
  W.render({ sunAt: v3.set(look.sunAt[0], look.sunAt[1], -look.sunAt[2]).clone(), sunSize: look.sunSize, dof: look.dof, exposure: look.look[0], sat: look.look[1], vig: look.look[2], pix: look.pix, tint });
}
const LOOKRUN = t => { const f = LOOK[1], a = { ...f, h: -.1, skyA: mul('#0FA3BC', .95), skyB: mul('#8DEBDD', .95), sun: dir(-128, 40), sunSize: 46, dof: [34, .3, 0, .5], fog: [46, .011, -2.5, .9], look: [1.02, 1.14, .2] }; const cam = track(OPCAM, t); a.sunAt = [cam[3] * .5, 4, Math.max(24, cam[2] + 26)]; const u = smoother(span(t, 4.2, 6.2)); const o = lerpO(a, f, u); if (t < 1.2) { o.fog = lerpA([200, .001, -30, .3], a.fog, smooth(span(t, .9, 1.5))); } return o; };


/* ---------- the way from scene to scene: camera keys between the two poses, by progress 0..1 ---------- */
const wayOf = () => ({
  1: [[.30, 1, 13, 128, 1, 5, 160, 58, .02], [.52, 3, 9.5, 168, 1, 8, 205, 66, -.05], [.76, -1, 8.6, 212, 0, 3.4, 240, 58, .03]],
  2: [[.32, 14, 9, 262, -1, 3, 300, 50, -.05], [.62, 74, 12, 322, 0, 6, 338, 20, 0]],
  3: [[.30, 74, 18, 336, 0, 6, 352, 21, 0], [.62, 18, 24, 360, 2, 3, 412, 46, .04]],
  4: [[.34, 14, 13, 418, 10, 4, 452, 56, -.05], [.6, 3, 5.0, 464, 4, 2.6, 500, 58, .03]],
  5: [[.22, 8, 8.4, 529, 12.6, 1, 546, 48, .03], [.4, 8, 5.4, 566, 1, -3, 600, 58, -.02], [.54, 7, -7.4, 580, -2, -7, 612, 60, -.05], [.74, 3, 2, 589, -5, -1.5, 616, 52, -.02]],
  6: [[.34, 2.2, 6.4, 633, -1.6, 1.0, 662, 56, -.05], [.68, 6.5, 6.4, 672, -1, 4, 705, 56, .02]],
  7: [[.30, -7, 7, 712, -13, 9, 738, 60, .22], [.58, -12, 38, 748, -5, 8, 776, 56, .5], [.8, -3, 64, 778, -2, 1, 787, 43, .12]],
  8: [[.34, HX, 26, HS - 5, HX, 0, HS, 48, -.06], [.47, HX, 3, HS - .4, HX, -12, HS + 9, 58, 0], [.6, HX, -9, HS + 6, HX, -14, HS + 26, 62, .05], [.78, -3, -7, 828, -1, -2, 856, 50, 0]]
}); let WAY;
const DUR = { default: 2.4, '1>2': 2.7, '2>3': 2.5, '3>4': 2.4, '4>5': 2.5, '5>6': 2.6, '6>7': 2.4, '7>8': 2.8, '8>9': 2.8, '2>1': 2.4 };
const BL1 = [0, 164, 63, 10], lookOf = (n, S) => n === 1 ? LOOK[1] : SC[n].lookAt ? SC[n].lookAt(S) : SC[n].look, poseOf = (n, S) => n === 1 ? POSE[1](S) : SC[n].pose(S), blobOf = n => n === 1 ? BL1 : SC[n].blob;
const rootOf = n => n === 4 ? .4 : n === 2 ? .1 : 1;
const VIA = { 6: mul('#FFD796', 1.3), 8: mul('#6FDCD2', 1.0) };
let SC = {}, sec = -1, UI = {};
const fall = (el, u, out) => { el.style.opacity = u; el.style.transform = u >= 1 ? 'none' : out ? `translateY(${((1 - u) * 46).toFixed(1)}px) rotate(${((1 - u) * 3).toFixed(2)}deg)` : `translateY(${((1 - u) * -34).toFixed(1)}px)`; };

const S = createStage({
  slug: 'genie', total: 9, intro: OP.T, user: { b: [] }, enter: DUR,
  init(S) {
    W = new World($('#gl')); bake(W, S.page); WAY = wayOf(); if (S.page < 3) buildOne(); else D.one = { all: [], beams: [] }; SC = makeScenes(W, { since }, S.page); SC[1] = { all: D.one.all }; show = sceneBlocks($('#stage')); T1 = ['.s1 .lab', '.s1 .cmd', '.s1 .hint', '.s1 .lead'].map($);
    for (let n = 1; n <= 9; n++) SC[n].dom = [...document.querySelectorAll(`section[data-scene="${n}"] > *:not(.sr)`)];
    initUI();
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    show(S); const u = W.u, B = u.uBlob.value; u.uTime.value = S.time; clock(S);
    const intro = S.intro, one = intro ? S.t : 1e3, go = S.from && !S.settled, lo = go ? Math.min(S.from, S.scene) : S.scene, hi = go ? Math.max(S.from, S.scene) : S.scene, k = !go ? 1 : S.scene > S.from ? S.p : 1 - S.p, near = hi - lo <= 1;
    let sh = 0, pose, look, tint = 0, a = lo, b = hi;
    if (go && !near) { tint = 1 - Math.abs(k - .5) * 2; tint = smoother(tint * 1.25); a = b = k < .5 ? lo : hi; }     // a jump over several scenes goes through the clouds
    const on = n => n === a || n === b; for (let n = 1; n <= 9; n++) { SC[n].all.forEach(m => { m.visible = on(n) && !(m.isBeam); }); const w = SC['way' + n]; if (w) w.all.forEach(m => { m.visible = a !== b && a === n; }); }
    { const off = a === 1 && b === 2 && k > .6; SC[1].all.forEach(m => { if (m.__c === undefined) m.__c = m.cast !== false; m.cast = off ? false : m.__c; }); }
    if (on(1)) { worldOne(one); sh = drawOne(S, Math.min(one, 99)); } else { u.uRip.value.forEach(q => q.set(0, 0, 0, 0)); u.uMnd.value.forEach(q => q.set(0, 0, 0, 0)); u.uTitle.value = 0; u.uBmK.value.set(0, 0, 0); } if (!on(5)) u.uInk.value.w = 0; enter(S);
    if (!intro) {
      B.forEach(q => q.set(0, 0, 0, 1)); u.uOver.value = 1.3 * Math.sin(Math.PI * k) * (go ? 1 : 0); u.uRoot.value = go && near ? mix(rootOf(a), rootOf(b), smooth(k)) : rootOf(a); u.uRip.value.forEach(q => q.set(0, 0, 0, 0));
      const pa = poseOf(a, S), la = lookOf(a, S), ba = blobOf(a);
      if (a === b) { pose = pa; look = la; B[0].set(ba[0], -ba[1], ba[2], ba[3]); if (a > 1) SC[a].draw(S, 1, 'on'); }
      else {
        const pb = poseOf(b, S), lb = lookOf(b, S), bb = blobOf(b), kk = k; pose = track([[0, ...pa], ...WAY[a], [1, ...pb]], kk); const e = smoother(span(k, .22, .82)); look = lerpO(la, lb, e); { const dd = (q, l) => l.fog[0] ? Math.hypot(q[0] - q[3], q[1] - q[4], q[2] - q[5]) : 1, da = dd(pa, la), db = dd(pb, lb), d = dd(pose, look); look.fog = [mix(la.fog[0] / da, lb.fog[0] / db, e) * d, mix(la.fog[1] * da, lb.fog[1] * db, e) / d, look.fog[2], look.fog[3]]; if (a === 8) look.fog[1] *= 1 - .6 * 4 * e * (1 - e); const via = VIA[a]; if (via) for (const c of ['skyA', 'skyB', 'voidC', 'fogC']) look[c] = lerpA(look[c], via, 4 * e * (1 - e) * .8); } W.u.uGrp.value[8].set(0, smooth(span(k, .06, .34)) * (1 - smooth(a === 8 ? span(k, .58, .72) : span(k, .62, .82))), 0, 0); W.u.uGrp.value[9].set(0, smooth(span(k, .0, .14)) * (1 - smooth(span(k, .84, 1))), 0, 0); look.sun = slerpDir(la.sun, lb.sun, e);
        const gs = pose[5]; look.sunAt = lerpA(la.sunAt, lb.sunAt, smoother(span(k, .15, .85))); const mid = Math.sin(Math.PI * smooth(span(k, .06, .94))); if (a !== 6 && b !== 6) { look.sunAt = lerpA(look.sunAt, [pose[3], 2, gs], mid * .6); look.sunSize = Math.max(look.sunSize, mix(look.sunSize, 46, mid)); } look.dof = [...look.dof]; look.dof[0] = mix(look.dof[0], Math.hypot(pose[0] - pose[3], pose[1] - pose[4], pose[2] - pose[5]), mid); look.pix = [1 + Math.round((Math.max(la.pix[0], lb.pix[0]) - 1) * pixAt(a, b, k)), pixAt(a, b, k) * Math.max(la.pix[1], lb.pix[1]) > .5 ? 1 : 0, smooth(span(pixAt(a, b, k), .5, 1)), 0];
        const ra = 1 - smoother(a === 5 ? span(k, .12, .5) : span(k, .16, .74)), rb = smoother(span(k, .3, .94)); B[0].set(ba[0], -ba[1], ra > .001 ? ba[2] * ra : 0, ba[3]); B[1].set(bb[0], -bb[1], rb > .001 ? bb[2] * rb : 0, bb[3]);
        const cx = mix(WAYX(pose[2] + 16), pose[3], .4), cr = (a === 8 ? 12 : a === 5 ? 0 : 30) * smooth(span(k, .08, .34)) * (1 - smooth(a === 8 ? span(k, .48, .68) : span(k, .62, .9))); if (cr > .1) { B[2].set(cx, -(pose[2] + 17), cr, 12); }
        if (a > 1) SC[a].draw(S, k, 'out'); else leaveOne(S, k); if (b > 1) SC[b].draw(S, k, 'in');
        // each landing letter pushes a ring through the ground
        const R = u.uRip.value; if (b > 1 && b !== 5 && b !== 9) { const t = (k - .66) * 2.4; if (t > 0) R[0].set(bb[0], -bb[1] + 0, t, 1.7 * Math.exp(-t * 2.4) * smooth(span(t, 0, .1)) * (1 - span(k, .9, 1))); }
      }
      extras(S, a, b, k);
      { const s0 = pose[5] - 40; W.pool(s0, a === b ? [0, 217, 307, 371, 463, 595, 0, 761, 820, 885][a] : 1e4); }   // a page that stands needs only its own rows
    } else { pose = POSE[1](S); const f = pose; pose = one < OP.T ? track(OPCAM, one).map((v, i) => v + (f[i] - OPCAM[OPCAM.length - 1][i + 1]) * smoother(span(one, 4.6, 6.2))) : f; look = LOOKRUN(one); }
    D.one.beams.forEach(m => { m.visible = m.visible && on(1); });
    apply(pose, look, sh, tint);
    // the words of the page
    for (let n = 1; n <= 9; n++) { const L = SC[n].dom; if (n !== S.scene && n !== S.from) continue; const u0 = !go ? 1 : n === hi ? (near ? k : span(k, .5, 1)) : (near ? 1 - k : 1 - span(k, 0, .5)); L.forEach((el, i) => { if (intro) return; const v = !go ? 1 : n === hi ? expoOut(span(u0, .79 + .1 * i / L.length, .9 + .1 * i / L.length)) : smoother(span(u0, .78 + (i % 3) * .03, .97)); fall(el, v, n === lo && go); }); }
    if (intro) T1.forEach((e, i) => fall(e, expoOut(span(one, 6.7 + i * .12, 7.45 + i * .11))));
    ui(S);
  }
});
const pixAtK = (k, a, b) => smooth(span(k, a, b));
function pixAt(a, b, k) { return b === 3 ? pixAtK(k, .58, .95) : a === 3 ? 1 - pixAtK(k, .04, .34) : 0; }
/** the first scene when it is left: the letters go under, the ground lets go behind the camera */
function leaveOne(S, k) { const o = D.one, u = smoother(span(k, .22, .6)); TITLE.glyphs.forEach((q, i) => { const a = easeIn(span(k, .10 + (1 - q.li) * .06 + hash(i) * .08, .44 + hash(i) * .1), 2); place(o.title.gm[i], q.x, -SINK - a * 7, q.s, -Math.PI / 2 + a * (hash(i * 3) - .5) * .5, 0, a * (hash(i * 7) - .5) * .4, q.em, q.em * q.st, q.em); }); const G = W.u.uGrp.value, g = 1.25 * (1 - smooth(span(k, .02, .3))); G[1].y = G[2].y = g; W.u.uBmK.value.multiplyScalar(1 - smooth(span(k, 0, .3))); W.u.uTitle.value = 1 - smooth(span(k, .15, .45)); G[3].x -= u * 14; const w = o.walker; w.set(0, { x: PATHX(133.4 + 60 * k) - .1, s: 133.4 + k * 60, k: 2.2 * (1 - smooth(span(k, .1, .22))), r: Math.PI - .2 * (1 - smooth(span(k, 0, .2))) + Math.sin(S.time * .7) * .08, g: 9, y: .2 + Math.abs(Math.sin(S.time * 1.6)) * .05, q: .5 }); w.touch(); o.beams.forEach(b => { b.k.value *= 1 - smooth(span(k, .2, .5)); }); }
function extras(S, a, b, k) {
  const R = W.u.uRip.value;
  if (a === b && a === 7 && SC[7].hit > 0 && SC[7].hit < 2.4) { const t = SC[7].hit; R[1].set(.4, -716, t * .8, 1.5 * Math.exp(-t * 2)); }
  if (b === 9 && a === 9) {   // ground comes up where the pointer looks, and goes again when it leaves
    const [x, y, s, tx, ty, ts, fov] = poseOf(9, S), g = Math.hypot(S.px, S.py), F = Math.tan(fov * Math.PI / 360), f = v3.set(tx - x, ty - y, s - ts).normalize().clone(), rt = s3.set(-f.z, 0, f.x).normalize().clone(), up = rt.clone().cross(f), d = f.addScaledVector(rt, S.px * F * 16 / 9).addScaledVector(up, -S.py * F), k = d.y < -.02 ? -y / d.y : 99, far = clamp(k, 9, 22) / Math.hypot(d.x, d.z);
    W.u.uBlob.value[4].set(x + d.x * far, -s + d.z * far, Math.min(g * 1.8, 1) * 6, 2.2); }
}

/* ---------- pages with a time of their own (4 and 9): since when we are here. The value travels with S.user, so that the next slide knows it too ---------- */
function enter(S) { if (S.still) return; for (const n of [4, 9]) { const u = S.user, key = 'e' + n; if (S.scene !== n) continue; if (S.from && !S.settled) u[key] = S.time - S.t + S.dur; else if (!(u[key] <= S.time) || S.t >= 1e3 && S.t < 1000.3) u[key] = S.time; } }
/** seconds since the page stands ; null in a still picture without a given time */
function since(S, n) { const e = S.user['e' + n]; return e === undefined || e === null ? (S.still ? null : 0) : S.time - e; }

/* ---------- the clock: fifteen seconds for each page turned, and the last fifteen run out in front of us ---------- */
function clock(S) { const p = S.from && !S.settled ? mix(S.from, S.scene, smooth(span(S.p, .1, .95))) : S.scene, left = p <= 8 ? 120 - 15 * (p - 1) : 15 * (1 - span(SC[9].age(S), .2, 1.7) * (p - 8)), n = Math.round(left); if (n !== sec) { sec = n; $('#sec').textContent = n; UI.hex && UI.hex.forEach((h, i) => { const f = clamp(left / 15 - i); h.setAttribute('fill-opacity', (.16 + .84 * f).toFixed(2)); }); } $('#clock').style.color = p > 6.5 && p < 8.5 ? '#FFF3DF' : ''; }

/* ---------- things to touch ---------- */
const drag = (el, set) => { const f = e => { const r = el.getBoundingClientRect(); set(clamp((e.clientX - r.left) / r.width)); }; el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.__on = true; f(e); e.stopPropagation(); }); el.addEventListener('pointermove', e => { if (el.__on) f(e); }); const up = () => { el.__on = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); };
/** the nearest place in the open sea where a new island hides neither the title nor another island nor the words */
function openSea(x, s, born) {
  const px = (x, s) => { v3.set(x, 0, -s).project(W.cam); return [640 + v3.x * 640, 360 - v3.y * 360]; };
  const size = (x, s) => { const R = Math.min(3.6, -titleField.at(x, s) - 1.1, (-titleField.at(x, s + 2.3) - .2) / .85); if (R < 2.2 || s > 139 && s < 182 && Math.abs(x - 1) < 47.5 || s < 141 && Math.abs(x - PATHX(s)) < R + 1.4 || born.some(b => Math.hypot(b[0] - x, b[1] - s) < R + (b[4] || 3.6) + .6)) return 0; for (let i = 0; i < 7; i++) { const a = i * TAU / 6, d = i ? R + .6 : 0; if (heightAt(W, x + Math.cos(a) * d, s + Math.sin(a) * d)[1] !== K.sea) return 0; } const [X, Y] = px(x, s), Z = px(x, s - R)[1]; return X > 52 && X < 1228 && Y > 118 && Z < 628 ? R : 0; };
  for (let d = 0; d < 90; d += .7) { const n = Math.max(1, Math.round(d * 4)), a0 = hash(x + s) * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, X = x + Math.cos(a) * d, Y = s + Math.sin(a) * d, R = size(X, Y); if (R) return [X, Y, R]; } }
  return null;
}
function initUI() {
  let h = ''; for (let i = 0; i < 8; i++) { const a = (-90 + i * 45) * Math.PI / 180, x = Math.cos(a) * 23.5, y = Math.sin(a) * 23.5; h += `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)})" d="M0-6.4L5.5-3.2V3.2L0 6.4-5.5 3.2V-3.2Z" fill="currentColor"/>`; } $('#clock svg').innerHTML = h; UI.hex = [...$('#clock svg').children].reverse(); UI.hex.unshift(UI.hex.pop()); UI.hex.reverse();
  $('#stage').addEventListener('pointerdown', e => {
    if (!S.settled || e.target.closest('button,.slide')) return;
    if (S.scene === 1) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(S.x / 640 - 1, 1 - Math.min(S.y, 572) / 360), W.cam); const d = r.ray.direction, k = -r.ray.origin.y / d.y; if (k > 0 && k < 190) { const p = r.ray.at(k, new THREE.Vector3()), b = S.user.b.slice(-11), f = openSea(p.x, -p.z, b); if (!f) return; b.push([+f[0].toFixed(2), +f[1].toFixed(2), S.time, b.length % 2, +f[2].toFixed(2)]); S.user.b = b; S.touch(); } }
    if (S.scene === 5) { S.user.look = S.time; S.touch(); }
    if (S.scene === 6) { const d = S.user.dive || [0, -99]; if (S.time - d[1] > 1.6) { S.user.dive = [d[0] + 1, S.time]; S.touch(); } }
  });
  document.querySelectorAll('.keys button').forEach((b, i) => b.addEventListener('click', () => { b.blur(); const q = S.user.act || [0, -99, 17, 17], at = q[3], to = clamp(at + [3, -3, 0, 0][i], 2, 37); if (S.time - q[1] < .7) return; S.user.act = [i + 1, S.time, at, to]; S.touch(); }));
  document.querySelectorAll('.ev button').forEach((b, i) => b.addEventListener('click', () => { b.blur(); const e = [...(S.user.ev || [-99, -99, -99])]; e[i] = S.time; S.user.ev = e; S.touch(); }));
  drag($('.s4 .slide'), v => { S.user.sec = v * 120; S.touch(); }); drag($('.s8 .slide'), v => { S.user.day = v; S.touch(); });
  UI.k4 = $('.s4 .slide i'); UI.t4 = $('.s4 .now'); UI.c4 = $('.s4 .cost'); UI.l4 = [...document.querySelectorAll('.s4 .isle')]; UI.k8 = $('.s8 .slide i'); UI.n8 = [...document.querySelectorAll('.s8 .drop')]; UI.m5 = $('.s5 .mem i'); UI.a3 = $('.s3 .found');
}
const pv = new THREE.Vector3(), txt = (el, t) => { if (el.__t !== t) { el.__t = t; el.textContent = t; } };
function ui(S) {
  const is = n => S.scene === n || (S.from === n && !S.settled);
  if (is(4)) { const t = SC[4].sec(S), r = Math.round(t); UI.k4.style.transform = `translateX(${(t / 120 * 420).toFixed(1)}px)`; txt(UI.t4, `${r}초`); txt(UI.c4, `Genie 4에 머문 값 약 ${(t * 6.05 / 60).toFixed(1)}달러`);
    UI.l4.forEach((el, i) => { pv.set(ISLES[i][0], [-3.9, -7.7, -5.2, -4.2][i], -(ISLES[i][1] - 7.5)).project(W.cam); el.style.left = `${((pv.x * .5 + .5) * 1280).toFixed(1)}px`; el.style.top = `${((.5 - pv.y * .5) * 720).toFixed(1)}px`; }); }
  if (is(5)) { const m = SC[5].mem(S); UI.m5.style.transform = `scaleX(${m ? m[2].toFixed(3) : 0})`; }
  if (is(8)) { const d = SC[8].day(S); UI.k8.style.transform = `translateX(${(d * 220).toFixed(1)}px)`; const f = smooth(clamp(d * 1.02)); [24, 13, 7.9].forEach((n, i) => { const v = (n * f).toFixed(i === 2 ? 1 : 0); txt(UI.n8[i], +v ? `−${v}%` : '0%'); }); }
  if (is(3)) { const q = S.user.act; txt(UI.a3, q ? ['', '앞으로 갔다', '뒤로 갔다', '뛰어올랐다', '웅크렸다'][q[0]] : '이름 없는 단추'); }
}
