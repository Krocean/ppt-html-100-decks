import { createStage, sceneBlocks, span, smooth, smoother, easeOut, easeIn, easeInOut, mix, clamp, hash } from './stage.js';
import { createInk, F, rot } from './engine.js';
import { write, wants, sheet, letters, outline } from './hand.js';
import { NS, SEG, strandData, STRAND_VS, STRAND_FS } from './strands.js';
import { neuron, plant } from './grow.js';
import * as W from './world.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], N96 = new Float32Array(96 * 4), I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], PI = Math.PI;
let ink, B = {}, show, forest, sen, eng, sec, tree, H = {}, pStrand, mask, stay = [], blocks = [];
const buffer = data => ({ buf: ink.strokes(data), data, n: data.length / 12 }), dyn = () => { const b = ink.strokes(new Float32Array(12), true); return { buf: b, set(S) { b.update(W.flat(S)); return b; } }; };
const bump = (t, a, b, c, d) => smooth(span(t, a, b)) * (1 - smooth(span(t, c, d)));

/* Everything after the opening is a function of one number: X = 1 .. 9, the place on the way. Whole numbers are the pages. */
let X = 1; const pr = (n, a = 0, b = 1, e = smoother) => X <= n ? 0 : X >= n + 1 ? 1 : e(span(X - n, a, b));
const at = (...v) => { const i = clamp(Math.floor(X), 1, 9), a = v[i - 1], b = v[Math.min(8, i)], u = smoother(X - i); return Array.isArray(a) ? a.map((x, k) => mix(x, b[k], u)) : mix(a, b, u); };

/* ---------- opening ---------- */
const O = { drop: .3, storm: 2.0, turn: 3.05, write: 3.75, comma: 4.42, on: 4.67, done: 5.62, lit: 5.84, end: 7 };
/** where the brush is at opening time t: slow and careful, a breath at the comma, then faster and faster and off into the next cell */
const brushAt = t => t < O.write ? easeInOut(span(t, O.turn + .02, O.write), 1.6) * sen.d0 : t < O.comma ? mix(sen.d0, sen.d1 - .4, span(t, O.write, O.comma) ** 1.12) : t < O.on ? sen.d1 - .4 : t < O.done ? mix(sen.d1, sen.d2, .42 * span(t, O.on, O.done) + .58 * span(t, O.on, O.done) ** 2.1) : mix(sen.d2, sen.end, span(t, O.done, O.lit));
/** at rest one light at a time runs from the first cell through the whole sentence into the burning one */
const lap = T => (T % 7) * (sen.end / 4.6);
function neurons(S, t) { // growth and electricity of every cell of the forest at opening time t (t = 1e3 : at rest)
  const { N, burn } = forest, rest = t > 100, T = S.time, f = S.user.fire;
  N.forEach((n, i) => {
    let grow = 1e4, head = -1, k = 0, w = 0;
    if (!rest) {
      const dist = Math.hypot(n.x + 1.5, n.y + .6, (n.z - 9) * .35), born = i ? O.drop + .3 + dist * .045 + hash(i) * .12 : O.drop + .13, u = span(t, born, born + (i ? .95 : 1.05)); grow = u <= 0 ? -1 : easeOut(u, 2.2) * n.max * 1.02 + (u >= 1 ? 1e3 : 0);
      const far = Math.hypot(n.x + 7.6, (n.y + 2.4) * .8, (n.z - 6.5) * .22), fire = i === 1 ? O.storm - .12 : O.storm + .16 + far * .031 + hash(i + 5) * .06;
      if (t > fire) { const v = t - fire, up = i === 1 ? 26 * Math.pow(v, 1.5) : 34 * v, down = n.max * (1 - easeIn(span(t, O.turn - .05 + hash(i + 9) * .15, O.turn + .55), 1.5)); head = Math.min(up, down * 1.05 + .01); k = up < down ? 1 : .85; w = .62 * smooth(span(t, fire + .02, fire + .3)) * (1 - span(t, O.turn + .34, O.turn + .66)); if (down <= .02) k = 0; }
    }
    if (i === burn && (rest || t > O.lit)) { const v = rest ? 1e3 : t - O.lit, c = lap(T), hit = c - sen.end; head = 30 * v + .4; k = 1; w = .74 + .26 * Math.exp(-((v * .9) ** 2)) + (rest && hit > 0 ? .5 * Math.exp(-hit * .16) : 0); } // only this cell burns
    if (f && T >= f.at) { const h = (T - f.at - Math.hypot(n.x - f.x, n.y - f.y, (n.z - f.z) * .5) * .085) * 11; if (h > 0 && h < n.max * 1.4) { head = h; k = 1; w = .6 * (1 - span(h, n.max * .7, n.max * 1.35)); } }
    N96[i * 4] = grow; N96[i * 4 + 1] = head; N96[i * 4 + 2] = k; N96[i * 4 + 3] = w;
  });
}
const key = (t, k) => { let i = 0; while (i < k.length - 1 && t >= k[i + 1][0]) i++; if (i === k.length - 1) return k[i].slice(1, 6); const a = k[i], b = k[i + 1], e = (b[6] || smoother)(span(t, a[0], b[0])); return a.slice(1, 6).map((v, j) => mix(v, b[j + 1], e)); };
function opening(t, fr) { // over the drop, back in front of the thicket, through it behind the light, into the clearing
  const [x, y, z, yaw, roll] = key(t, [[0, -1.5, -.45, 13.4, 0, 0], [.34, -1.5, -.45, 13.1, 0, 0, smooth], [1.55, -.2, .2, 27, 0, -.03, u => easeInOut(u, 2.1)], [2.9, .1, .1, 25.2, 0, 0, smooth], [3.44, .75, -.9, 12.5, .05, .06, u => easeIn(u, 2.1)], [4.25, 0, 0, 0, 0, 0, u => easeOut(u, 2.6)]]);
  Object.assign(fr.cam, { x, y, z, yaw, roll });
  const dusk = smooth(span(t, 1.7, 2.08)) * (1 - smooth(span(t, 3.18, 4.0))); fr.light.dusk = dusk * .94; fr.light.sun = mix(.3, .72, smooth(span(t, 3.3, 4.35))) * (1 - dusk); fr.light.glow = mix(.4, .22, dusk);
}

/* ---------- the way of the camera and the light ---------- */
const pan8 = v => easeInOut(clamp(v / .74), 2.2); // the camera is there before the first word is
function travel(S, fr) {
  const c = fr.cam, i = clamp(Math.floor(X), 1, 9), v = i > 8 ? 0 : X - i, u = smoother(v), hill = Math.sin(PI * v) ** 2;
  if (X <= 1) { } else if (X < 2) { const e = easeInOut(v, 2.4); c.z = -80 * e; c.x = 1.3 * Math.sin(PI * e) * (1 - e * .3); c.y = -.5 * Math.sin(PI * e); c.roll = -.16 * hill; c.yaw = .10 * Math.sin(2 * PI * v); }
  else { c.x = W.C2[0]; c.y = W.C2[1]; c.z = W.C2[2]; }
  if (X > 2 && X < 3) { c.z -= 3.2 * hill; c.roll = .22 * hill; c.pitch = .10 * hill; }
  if (X > 3 && X < 4) { c.z += 1.5 * hill; c.pitch = .62 * hill; c.y -= 7.2 * hill; c.roll = -.18 * hill; }
  if (X > 4 && X < 5) { c.z -= 7.6 * hill; c.y += 3.6 * hill; c.x += 1.2 * hill; c.roll = .10 * hill; }
  if (X >= 5) { const e = X >= 6 ? 1 : easeInOut(v, 2.2); c.x = mix(W.C2[0], W.cam6[0], e); c.y = mix(W.C2[1], W.cam6[1], e); c.roll = PI * e; if (X < 6) c.z += 4.6 * hill; }
  if (X >= 6) { const e = X >= 7 ? 1 : easeInOut(v, 2), Z = 12 * Math.pow(W.Z7 / 12, e), q = (Z - W.Z7) / (12 - W.Z7); c.x = mix(W.cam7[0], W.cam6[0], q); c.y = mix(W.cam7[1], W.cam6[1], q); c.z = W.C2[2] - 12 + Z; c.roll = PI + .5 * (X < 7 ? hill : 0) * .5; }
  if (X >= 7) { const e = X >= 8 ? 1 : pan8(v); c.x = mix(W.cam7[0], W.cam8[0], e); c.y = mix(W.cam7[1], W.cam8[1], e); }
  const s = X < 2 ? .35 : .22, near = X > 6 ? Math.max(.12, 1 - (X - 6)) : 1, sg = Math.cos(c.roll || 0) < 0 ? -1 : 1; c.x += S.px * s * near * sg; c.y -= S.py * s * .55 * near * sg;
  const [sx, sy, sr, sun] = at([640, 250, 620, .72], [180, 330, 620, .5], [960, 600, 520, .95], [640, 360, 600, .4], [640, 60, 600, .62], [610, 330, 470, 1], [800, 300, 500, .3], [640, 330, 1000, 1], [300, 430, 430, .75]);
  Object.assign(fr.light, { sx, sy, sr, sun, glow: at(.4, .32, .4, .5, .42, .42, .6, .42, .55), vig: at(1, 1, .7, 1, .9, 1, 1, .35, 1.1), dusk: X < 2 ? .5 * hill : 0, pan: [at(0, .43, .81, .81, 1.06, 1.33, 1.33, 1.66, 1.66), at(0, .18, .05, .05, .33, .62, .62, .40, .40), 1] });
  // the flood of ink (night) and the sun that drives it out again
  if (X > 3 && X < 5) { fr.light.nightC = [260, -20, X >= 4 ? 2000 : 1500 * pr(3, .2, .92, u => easeIn(u, 1.5)), 1]; if (X > 4) fr.light.dayC = [mix(260, 0, u), 520, 1750 * pr(4, .12, .8, u => easeIn(u, 1.3)), 1]; }
  if (X > 6 && X < 8) { const e = smoother(X < 7 ? v : 1); fr.light.nightC = [mix(112, 0, e), mix(-206, 0, e), X >= 7 ? 2000 : 1500 * pr(6, .06, .74, u => easeIn(u, 1.4)), 1]; if (X > 7) fr.light.dayC = [mix(900, 0, pr(7, .2, .9)), 0, 1900 * pr(7, .18, .96, u => easeIn(u, 1.4)), 1]; }
}

/* ---------- plate 1 : the forest and the sentence ---------- */
function plateOne(S, fr, t) {
  const rest = t > 100, z = fr.cam.z, fly = X > 1; neurons(S, t);
  const u = { uN: N96, uFogA: 9, uFogB: 58, uTail: 2.6, uTaper: 1.1, uHatch: 1, uSway: rest ? .3 : .3 * span(t, 4.4, 6), uInner: .6, uCore: rest ? .4 : 1.5, uDof: rest ? (fly ? 2.2 * bump(X, 1.02, 1.2, 1.7, 1.95) : 0) : bump(t, 2.95, 3.22, 3.7, 4.15) * 4, uFocus: 12 };
  const layer = (b, rim) => fr.draws.push({ buf: b.buf, thick: rim ? b.thick : 0, u: { ...u, uRim: rim } });
  if (rest || t > .4) { if (z > -66) layer(B.far, 0); if (z > -26) layer(B.mid, 2.2); if (z > -13) layer(B.near, 3.2); }
  if (z > -12.2) {
    const zk = rest ? 1 - pr(1, 0, .2) : smooth(span(t, 3.7, 4.5)); fr.draws.push({ zones: [{ x: 350, y: 70, w: 180, h: 70, k: .8 * zk }, { x: 300, y: 215, w: 470, h: 140, k: .9 * zk }, { x: 820, y: 290, w: 320, h: 70, k: .88 * zk }, { x: 330, y: 510, w: 740, h: 150, k: .995 * zk }] });
    if (rest || t > O.turn) {
      const h = rest ? 1e4 : brushAt(t), hot = Math.min(h, sen.d2 + .4), way = clamp(h - sen.d0, 8, sen.d2 - sen.d0), run = rest ? lap(S.time) : h, still = rest ? 1 : 0, heat = [hot, way, 1, 0];
      const g = [h, run, rest ? .95 : 1, 0], st = { uOne: 1, uG: g, uHeat: heat, uTail: 2.6, uTaper: .22, uInner: 1, uSoft: .3, uCore: 0, uWob: .7 };
      fr.draws.push({ buf: B.axon.buf, thick: B.axon.n, u: { ...st, uRim: 5 } }, { buf: B.tail.buf, thick: B.tail.n, u: { ...st, uRim: 7 } });
      fr.draws.push({ buf: B.sen.buf, thick: B.sen.n, ...B.brush, u: { uG: g, uHeat: heat, uTail: 2.6, uTaper: .12, uRim: .92 } });
    }
    const he = rest ? 1e4 : span(t, 5.86, 6.6) * eng.len; if (he > 0) fr.draws.push({ buf: B.eng.buf, thick: B.eng.n, ...B.brush, u: { uG: [he, -99, 0, 0], uHeat: [he, 5, rest ? 0 : 1 - span(t, 6.5, 7), 0], uTaper: .1, uRim: .9 } });
  }
  if (!rest) { if (z > 1) layer(B.thicket, 3.5);
    if (t < 2) { // the drop hangs into the picture, falls, lies there as a blot as large as a cell; then it puts out branches
      const f = span(t, 0, O.drop) ** 2, y = mix(.62, -.6, f), up = mix(2.3, .5, f), hit = span(t, O.drop, O.drop + .2), D = [];
      if (t < O.drop) { D.push([-1.5, y, 9.6, .25, -1.5, y + .22, 9.6, .19, 0, 0, 0, .5], [-1.5, y + .22, 9.6, .19, -1.5, y + .52, 9.6, .07, 0, 0, 0, .5], [-1.5, y + .52, 9.6, .07, -1.5, y + .52 + up, 9.6, mix(.05, .012, f), 0, 0, 0, .5]); }
      else { const r = easeOut(hit, 3), m = 1 - .25 * smooth(span(t, 1.2, 2)); for (let i = 0; i < 9; i++) { const a = i * 2.4 + .4, q = (.14 + .16 * hash(i + 60)) * r; D.push([-1.5, -.6, 9, .37 * m * (.55 + .45 * r), -1.5 + Math.cos(a) * q * 1.25, -.6 + Math.sin(a) * q, 9, (.2 + .11 * hash(i + 21)) * m * r, 0, 0, 0, hash(i)]); } }
      fr.draws.push({ buf: B.drop.set(D), u: { uOne: 1, uG: [1e4, -1, 0, 0], uHatch: 0, uWob: t < O.drop ? .1 : 1 } }); if (t < 1.3) fr.draws.push({ buf: B.splash.buf, u: { uOne: 1, uG: [t < O.drop ? -1 : easeOut(hit, 2.5) * 3, -1, 0, 0], uTaper: .01 } }); } }
}

/* ---------- plates 2 to 5 : sixty-four threads ---------- */
function threads(S, fr) {
  if (X <= 1.02 || X >= 6.6) return; const w1 = pr(2, .04, .62), w2 = pr(3, .0, .5), w3 = pr(4, .3, .86), head = X < 2 ? 1.12 * pr(1, .08, .72, u => easeInOut(u, 1.3)) : 2;
  const out = (S.user.out ?? 1) * pr(2, .66, 1, u => u), lamp = pr(2, .82, 1), front = mix(-160, 1560, pr(1, .62, 1, u => easeInOut(u, 1.5)) * (S.user.dec ?? 1)) ;
  fr.draws.push({ buf: B.strand.buf, program: pStrand, tex: [mask], u: {
    uMask: 0, uO: [W.C2[0], W.C2[1], W.C2[2] - 12], uK: W.K, uW: [X <= 2 ? 1 : 1 - w1, X <= 2 ? 0 : w1 * (1 - w2), X <= 3 ? 0 : w2 * (1 - w3), X <= 4 ? 0 : w3], uTrace: [8.1, 348, front, 13], uFan: 1, uRush: X < 2 ? 1 - pr(1, .42, .9, u => u) : 0, uHead: head, uThread: [out, 566, 18, lamp], uRing: [930, 384, 84, 306 / 64], uGap: 4.6,
    uCurl: [pr(3, .22, .94), X > 4 ? 1 - pr(4, .06, .66) : -1], uLay: [W.LAYERS.skull, W.LAYERS.membrane, W.LAYERS.brain, W.LAYERS.floor], uWords: pr(3, .72, 1) * (1 - pr(4, 0, .4)), uMonth: X > 3.9 && X < 4.3 && S.user.month && S.user.month < 19 ? S.user.month : -1, uLit: pr(3, .8, 1) * (1 - pr(4, 0, .3)), uAlpha: 1 } });
}
function plateThree(S, fr) {
  const k = pr(2, .9, 1, smooth) * (1 - pr(3, 0, .12, smooth)); if (k <= 0) return; const T = S.time, cx = 962 + 34 * Math.sin(T * .5) + S.px * 150, cy = 536 + 12 * Math.sin(T * .83) + S.py * 34, o = S.user.out ?? 1, L = [];
  for (const i of stay) { const x = 640 + (i - 31.5) * 18, y = 566 + 9 * Math.sin(i * 2.4); let p = null, d = 0; for (let j = 0; j <= 12; j++) { const u = j / 12, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u, q = [a * x + b * x + c * cx, a * y + b * (y + 34) + c * cy]; if (p) { const D = Math.hypot(q[0] - p[0], q[1] - p[1]); L.push([p[0], p[1], 0, .8, q[0], q[1], 0, .8, d, d + D, 0, hash(i)]); d += D; } p = q; } }
  fr.draws.push({ buf: B.dyn1.set(W.lay(L, W.p5)), u: { uOne: 1, uG: [1e4, ((T * .9) % 1.6) * 2.2, .9 * k * o, .35 * k * o], uTail: .7, uInkK: .5 * k } });
  const A = W.lay(W.arrow(cx, cy, 58), W.p5); fr.draws.push({ buf: B.dyn2.set(A), thick: A.length, u: { uOne: 1, uG: [1e4, 1e4, k, (.35 + .65 * o) * k], uInkK: k, uRim: 8 * k, uInner: .8, uTaper: .01 } });
}
const ELNAME = ['중국 NEO. 뇌를 싼 막 바깥에 얹는다', '싱크론(12~16개). 운동 영역 가까운 큰 정맥', 'UC 데이비스. 바늘 64개 판 네 장, 해럴이 쓴다', '패러드로믹스. 실 끝마다 하나, 첫 장의 그 장치', '뉴럴링크. 실 64가닥에 16개씩'];
function plateFive(S, fr) {
  const k = pr(4, .74, 1, smooth); if (k <= 0 || X >= 6.7) return; const g = [1, 1.0].length && pr(4, .7, 1, u => u), el = S.user.el ?? 4, since = Math.max(0, S.time - (S.user.elAt ?? -99)), gr = X < 5 ? g : 1;
  const draw = (b, first, count, x) => fr.draws.push({ buf: b.buf, first, count, thick: x.rim ? count : 0, u: { uOne: 1, uTaper: .05, uHatch: 1, uInkK: 1, uRim: x.rim || 0, uG: [gr * 12, -1, 0, 0], ...x } });
  const R = B.secR; for (const n of ['a', 'b', el < 2 ? 'c4' : 'c' + el]) draw(B.sec, R[n][0], R[n][1], { rim: 3 });
  const fade = 1 - pr(5, .1, .5), e = R['e' + el], pop = since < 3 ? since * 26 * W.K * 1 : 99; if (gr > .5) draw(B.sec, e[0], e[1], { uG: [since < 3 ? since * 30 * W.K : 99, 99, 0, (el > 1 ? .7 : 1) * fade * span(gr, .5, 1)], uInkK: 0, uInner: 1, uSoft: .1, uCore: 1, uTaper: .001, uWob: 0, uHatch: 0 });
}

/* ---------- plates 6 and 7 : the tree, the dead twig ---------- */
function plateSix(S, fr) {
  if (X <= 5.25 || X >= 7.6) return; const T = S.time, grow = pr(5, .42, .98, u => easeOut(u, 1.8)) * 12.4, gone = pr(6, 0, .36, smooth), U = 60 * W.K, live = 1 - gone, tap = S.user.tap || { n: '', at: -99 };
  const pulse = (n, P, off, len) => { const s = T - tap.at; if (tap.n === n && s >= 0 && s < 2.6) return [s * 7.5 * U, 1]; return [((T + off) % P) * 4.2 * U, .9]; };
  const limb = (b, n, P, off, end, g) => { const [h, k] = pulse(n, P, off); fr.draws.push({ buf: b.buf, thick: b.thick, u: { uOne: 1, uRim: 3, uHatch: 1, uTaper: .5 * U, uTail: 1.5 * U, uInkK: 1 - pr(6, .36, .76), uG: [g * U, Math.min(h, end * U), live * k * (h > end * U ? Math.exp(-(h - end * U) / (1.6 * U)) : 1), 0], uInner: .6 } }); };
  const breathe = tapd => { const q = (T % 14) / 14; return .55 * (1 - Math.exp(-q * 5)) * (1 - smooth(span(q, .82, 1))) + tapd; };
  const tb = tap.n === 'b' ? .55 * bump(T - tap.at, .6, 1.8, 4, 6) : 0; const gb = X >= 6 ? 10.4 + 1.5 * breathe(tb) : grow * .84;
  if (X < 6.98) { limb(B.tc, 'c', 5.2, 1.0, 7.8, X >= 6 ? 99 : grow); limb(B.ta, 'a', 6.1, 3.1, 9.6, X >= 6 ? 99 : grow); limb(B.tb, 'b', 4.3, .4, 13, gb); }
  // the bud at the end of the third limb: the same flower, but shut
  if (X < 6.75 && (X >= 6 || grow > 8)) for (const [a, n, b, m] of B.bud.rg) fr.draws.push({ buf: B.bud.buf, first: a, count: n, thick: n, u: { uOne: 1, uG: [1e4, -1, 0, 0], uInkK: 0, uRim: 2 } }, { buf: B.bud.buf, first: b, count: m, u: { uOne: 1, uG: [X >= 6 ? 1e4 : (grow - 8) * 40 * W.K, -1, 0, 0], uTaper: .02, uInkK: 1 - gone } });
  // the flower opens
  const op = pr(5, .72, 1, u => easeOut(u, 2)); if (op > 0 && X < 6.75) {
    const re = tap.n === 'a' ? 1 - .62 * bump(T - tap.at, .1, .8, 1.1, 2.4) : 1, close = 1 - .75 * pr(6, .0, .4), f = W.flower(op * re * close * (.97 + .03 * Math.sin(T * .7)), 375, 334, T), S1 = [], rg = [];
    for (const p of f.petals) { const a = S1.length; S1.push(...p.fill); const b = S1.length; S1.push(...p.lines); rg.push([a, b - a, b, p.lines.length]); } const c0 = S1.length; S1.push(...f.core);
    const data = W.lay(S1, W.p6), fa = new Float32Array(data.length * 12); data.forEach((s, i) => fa.set(s, i * 12)); B.flower.buf.update(fa);
    for (const [a, n, b, m] of rg) { fr.draws.push({ buf: B.flower.buf, first: a, count: 0 || n, thick: n, u: { uOne: 1, uG: [1e4, -1, 0, 0], uInkK: 0, uRim: 2 } }); fr.draws.push({ buf: B.flower.buf, first: b, count: m, u: { uOne: 1, uG: [op * 110 * W.K, -1, 0, 0], uTaper: .02 } }); }
    fr.draws.push({ buf: B.flower.buf, first: c0, count: f.core.length, u: { uOne: 1, uG: [1e4, 1e4, 0, live * op * .95], uInkK: .8, uInner: .9, uTaper: .01 } });
  }
  // the twig
  const l = S.user.lamp || { v: 0, at: -99, h: 0 }, q = Math.max(0, T - l.at), lit = X > 6.8 ? (l.v ? clamp(q / .55) : (l.h || 0) * Math.max(0, 1 - q / .9)) : 0, leave = pr(7, .02, .3, u => u), m = tree.twigMax * W.K, wake = X > 7 ? 1 - span(X - 7, .2, .34) : 0;
  const hd = X > 7 ? m * 1.05 * leave : l.v ? 1.15 * m * easeOut(span(q, 0, .7), 1.6) : 99; fr.draws.push({ buf: B.twig.buf, thick: X > 6.3 ? B.twig.thick : 0, u: { uOne: 1, uRim: 3, uHatch: X > 6.4 ? 1 : 0, uTaper: .01, uTail: m * .28, uG: [X >= 6 ? 99 : grow > 2 ? 99 : -1, hd, X > 7 ? wake * step(leave) : l.v ? 1 : 0, X > 7 ? wake * .7 * step(leave) : lit * .95], uInner: .55, uInkK: at(0, 0, 0, 0, 0, .92, .62, .3, 0) } });
}
const step = v => v > .001 ? 1 : 0;
/** one light leaves the twig and carries the camera to the next plate */
function comet(S, fr) { if (X <= 7.12 || X >= 7.6) return; const e = B.comet, h = pr(7, .12, .55, u => easeInOut(u, 1.7)) * e.end; fr.draws.push({ buf: e.buf, u: { uOne: 1, uG: [h, h, 1, 0], uCut: Math.max(1e-4, h - e.end * .72 * (1 - pr(7, .46, .59))), uTail: e.end * .16, uInkK: 0, uInner: 1, uTaper: .004, uWob: 0 } }); }

function joinLight(S, fr) { if (X <= 3.8 || X > 4.05) return; const u = X < 4 ? pr(3, .84, 1, u => u) : ((S.time % 9) - 2) / 3; if (u <= 0 || u >= 1.2) return; fr.draws.push({ buf: B.join.buf, u: { uOne: 1, uG: [1e4, u * B.join.end, 1, 0], uTail: 1.6, uInkK: 0, uInner: 1, uTaper: .004, uWob: 0 } }); }

/* ---------- what is written by hand ---------- */
const LENS = { uR: I3, uP: [0, 0, 0] };
function hands(S, fr) {
  for (const h of Object.values(H)) {
    const n = h.n, a = pr(n - 1, h.a, h.b, u => u < 1 ? .15 * smooth(u) + .85 * u : 1), z = pr(n, 0, .24, u => easeIn(u, 1.5)); if (a <= 0 || z >= 1 || (h.off && h.off())) continue;
    let head = a * h.len * 1.02, L = 1 - span(X - (n - 1), h.b - .02, 1.0); const re = h.re && h.re(S), done = a >= 1 && re == null; if (re != null) { head = re * h.len * 1.02; L = 1 - span(re, .9, 1.25); }
    const ko = h.out ? h.out() : 1, heat = [Math.min(head, h.len), h.light || Math.min(h.len * .7, 26), h.light ? ko : L, 0], u = { ...LENS, uG: [done ? 1e4 : head, h.light && done ? (S.time % 6) * h.len / 2.6 : -99, h.light && done ? .9 * ko : 0, 0], uHeat: heat, uCut: z > 0 && ko === 1 ? z * h.len : 0, uTail: 1.6, uInkK: ko };
    if (h.pen) fr.draws.push({ buf: B.mouth.buf, u: { ...u, uOne: 1, uTaper: .06, uInner: .9 } }); else fr.draws.push({ buf: B.hand.buf, first: h.first, count: h.count, thick: h.count, ...B.brush, u: { ...u, uTaper: .1, uRim: h.rim || .9 } });
  }
}
function lastCell(S, fr) { if (X <= 8) return; const g = pr(8, .3, 1, u => easeOut(u, 2)), rest = X >= 9, q = (S.time % 9) * 3.2; if (g <= 0) return;
  const one = (b, gr, h, k, w) => fr.draws.push({ buf: b.buf, thick: b.thick, u: { ...LENS, uOne: 1, uHatch: 1, uRim: 3, uTaper: .3, uTail: 1.6, uG: [rest ? 99 : gr * b.max, h, k, w], uInner: .6 } });
  one(B.cell, g, q, rest ? .9 : 0, 0);
  // the cell on the other side wakes when the light has come to the end of the line, not before; it glows up to its last twig
  const g2 = pr(8, .62, 1, u => easeOut(u, 2)), wrote = S.time - (S.user.wrote ?? -99), v = wrote >= 0 && wrote < 4.5 ? wrote - .7 : (S.time % 9) - 3.6; if (g2 > 0) one(B.cell2, g2, v > 0 ? v * 9 + .3 : -1, rest && v > 0 ? 1 - smooth(span(v, 1.6, 2.6)) : 0, rest && v > 0 ? .85 * (1 - smooth(span(v, 1.5, 2.6))) : 0);
  fr.draws.push({ zones: [{ x: 190, y: 490, w: 880, h: 150, k: .99 * g }, { x: 170, y: 90, w: 900, h: 210, k: .97 * g }] });
}
/** plate 8 -> 9 : the three words are pulled into one empty line; what the audience writes stands on it */
let lineKey = -1, inkKey = '';
function plateNine(S, fr) {
  const lens = { uR: I3, uP: [0, 0, 0] }, Y = 446, x0 = 150, x1 = 1130;
  if (X > 8) { const e = pr(8, .06, .86, u => u); if (e !== lineKey) { lineKey = e; const h = H.ido, L = h.px[h.px.length - 1][9]; const to = d => [x0 + (x1 - x0) * d / L, Y + 1.6 * Math.sin(d * .013)]; B.line.set(W.hang(h.px.map(s => { const m = easeInOut(clamp(e * 1.7 - (s[8] / L) * .7), 2.6), A = to(s[8]), C = to(s[9]), up = -70 * Math.sin(PI * m); const r = v => mix(v, 1.5, smooth(m)); return [mix(s[0], A[0], m), mix(s[1], A[1], m) + up, 0, s[10] ? 1.5 * m : r(s[3]), mix(s[4], C[0], m), mix(s[5], C[1], m) + up, 0, s[10] ? 1.5 * m : r(s[7]), s[8], s[9], 0, s[11]]; }), [0, 0, 0], 12)); }
    const L9 = H.ido.len, fade = smooth(span(X, 8, 8.07)), w9 = S.time - (S.user.wrote ?? -99), go = X < 9 ? -1 : w9 >= 0 && w9 < 4 ? w9 / .7 : ((S.time % 9) - 1.7) / 1.9, on = go > 0 && go < 1.15;
    fr.draws.push({ buf: B.line.buf, thick: 0, u: { ...lens, uOne: 1, uG: [1e4, go * L9, on ? 1 : 0, 0], uHeat: [L9, L9 * 1.5, 1 - pr(8, .5, .95), 0], uInkK: fade, uTail: L9 * .09, uInner: 1, uTaper: .01 } }); }
  const k = pr(8, .8, 1); if (k <= 0) return; const I = S.user.ink || [], key = I.length + ':' + I.reduce((a, s) => a + s.length, 0) + ':' + (S.user.inkAt || 0);
  if (key !== inkKey) { inkKey = key; const o = []; let d = 0; for (const s of I) for (let i = 2; i < s.length; i += 2) { const L = Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]), r = v => clamp(6.4 - v * .11, 2.6, 6.2); const pl = i > 2 ? Math.hypot(s[i - 2] - s[i - 4], s[i - 1] - s[i - 3]) : L; o.push([s[i - 2], s[i - 1], 0, r(pl), s[i], s[i + 1], 0, r(L), d, d + L, 0, .5]); d += L; } B.ink.set(o.length ? W.hang(o, [0, 0, 0], 12) : [[0, 0, 5, 0, 0, 0, 5, 0, 9e9, 9e9, 0, 0]]); }
  if (I.length) fr.draws.push({ buf: B.ink.buf, thick: B.ink.buf.n, u: { ...lens, uOne: 1, uG: [1e5, 1e5, 0, k], uInner: .9, uTaper: .001, uRim: 18, uSoft: .5, uCore: .6, uRun: 2.4, uRunLen: 15, uWob: .4 } });
  const last = I[I.length - 1], q = last ? last.slice(-2) : [x0, Y]; fr.draws.push({ buf: B.dyn2.set(W.hang([W.dot(q[0], q[1], 7.5)], [0, 0, 0], 12)), u: { ...lens, uOne: 1, uG: [1e4, 1e4, 0, k * 1.0], uInner: .95, uTaper: 1e-4, uCore: 1.6, uWob: 0, uInkK: .5 } });
}

/* ---------- words ---------- */
function words(S) {
  const t = S.intro && !S.settled ? S.t : 1e3;
  for (const b of blocks) { if (Math.abs(b.n - X) > 1) continue; b.els.forEach((el, i) => {
    let u = 1, y = 0; if (b.n === 1 && t < 100) { u = smooth(span(t, 6.0 + i * .16, 6.6 + i * .16)); y = (1 - u) * 12; } else { const a = b.n > 1 ? pr(b.n - 1, Math.min(.9, .7 + i * .035), Math.min(1, .86 + i * .035), easeOut) : 1, z = pr(b.n, 0 + i * .006, .13 + i * .006, smooth); u = a * (1 - z); y = (1 - a) * 16 - z * 10; }
    if (el.__u !== u) { el.__u = u; el.style.opacity = u.toFixed(3); el.style.transform = u >= 1 ? 'none' : `translateY(${y.toFixed(2)}px)`; }
  }); }
  const set = (el, s) => { if (el && el.__t !== s) { el.__t = s; el.textContent = s; } }, bead = (id, v) => { const b = $(id + ' b'); if (b.__v !== v) { b.__v = v; b.style.left = (v * 100).toFixed(2) + '%'; $(id).setAttribute('aria-valuenow', Math.round(v * 100)); } };
  const o = S.user.out ?? 1; bead('#sl3', o); set($('#n3'), S.user.out == null ? '구슬을 끌면 실이 빠졌다 돌아온다' : `빠진 실 ${Math.round(o * 54)} · 남은 실 ${64 - Math.round(o * 54)}`);
  const m = S.user.month; bead('#sl4', m ? (m - 1) / 18 : 1); { const q = Math.round(m || 19); set($('#n4'), `${q}개월째까지 약 ${Math.round(1960163 * q / 19 / 1e4)}만 낱말. 구슬을 끌어 보세요`); }
  const el = S.user.el ?? 4; set($('#n5'), ELNAME[el]); $$('#k5 button').forEach((b, i) => { const on = i === el; if (b.__on !== on) { b.__on = on; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); } });
  const has = !!(S.user.ink && S.user.ink.length); const wp = $('#wipe'); if (wp.__h !== has) { wp.__h = has; wp.style.visibility = has ? 'inherit' : 'hidden'; }
}

const THINKING = '생각은 이미\n말하고 있었다';
createStage({
  slug: '15-bci', total: 9, intro: O.end, user: {},
  enter: { '1>2': 2.8, '2>3': 2.8, '3>4': 2.8, '4>5': 2.6, '5>6': 2.8, '6>7': 2.6, '7>8': 2.8, '8>9': 2.4, default: 2.4 },
  init(S) {
    // the page of slide K on a Mac shows the way from K - 1 to K and then K: only what stands there is made (page 0 plays everything)
    const K = S.page, has = (...n) => !K || n.some(n => K === n || K === n + 1);
    ink = createInk($('#ink')); ink.resize(S.res); if (has(1)) { forest = W.forest(K < 2); sen = W.sentence(forest.N[forest.burn]); eng = W.english(); } else W.noSentence();
    if (has(1)) for (const k of K < 2 ? ['thicket', 'near', 'mid', 'far'] : ['near', 'mid', 'far']) { const d = forest[k]; B[k] = { ...buffer(d), thick: d.thick(k === 'thicket' ? .04 : .035) }; }
    if (sen) { B.axon = buffer(sen.axon); B.tail = buffer(sen.tail); } B.drop = dyn(); B.dyn1 = dyn(); B.dyn2 = dyn(); B.flower = dyn(); B.line = dyn(); B.ink = dyn();
    const sp = []; for (let i = 0; i < 34; i++) { const a = hash(i) * 6.283, r0 = .3, r1 = .45 + hash(i + 50) ** 2 * .6, w = .02 + hash(i + 90) ** 3 * .1, c = Math.cos(a), s = Math.sin(a); sp.push([-1.5 + c * r0, -.6 + s * r0, 9, w * .5, -1.5 + c * r1, -.6 + s * r1, 9, w * .25, 0, r1, 0, hash(i + 7)]); const r2 = r1 + .1 + hash(i + 33) * .9; sp.push([-1.5 + c * r2, -.6 + s * r2, 9, w * .8, -1.5 + c * (r2 + w), -.6 + s * (r2 + w * .35), 9, w * .7, r2, r2, 0, .3]); } B.splash = buffer(W.flat(sp));
    // threads: ten stay, the others leave one after the other
    stay = [37, 40, 42, 45, 47, 50, 53, 55, 58, 61]; const rest = [...Array(NS).keys()].filter(k => !stay.includes(k)).sort((a, b) => hash(a * 3.3) - hash(b * 3.3)), order = new Float32Array(NS); rest.forEach((k, i) => { order[k] = i; }); stay.forEach((k, i) => { order[k] = 54 + i; });
    if (has(2, 3, 4, 5, 6)) { B.strand = buffer(strandData(order)); pStrand = ink.program(STRAND_VS, STRAND_FS); }
    if (!has(2)) { wants(THINKING, 268); mask = ink.texture(document.createElement('canvas')); }     // the letters in the traces: plate 2 alone reads them
    else { const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.fillStyle = g.strokeStyle = '#fff'; for (const [ch, x, y, z] of write(THINKING, { path: true, size: 268, x: 56, y: 62, track: .004, space: .17, leading: .98 }).G) { const P = new Path2D(outline(ch)); g.setTransform(z / 1000, 0, 0, z / 1000, x, y); g.fill(P); g.lineWidth = 22; g.miterLimit = 3; g.stroke(P); } mask = ink.texture(c); }
    // plate 5
    if (has(5, 6)) { sec = W.section(); const all = []; B.secR = {}; const put = (n, s) => { B.secR[n] = [all.length, s.length]; all.push(...s); }; for (const k in sec.G) put(k, sec.G[k]); sec.E.forEach((e, i) => put('e' + i, e)); const d = W.lay(all, W.p5), f = new Float32Array(d.length * 12); d.forEach((s, i) => f.set(s, i * 12)); B.sec = buffer(f); }
    if (has(6, 7)) tree = W.tree(has(6)); const T6 = (s, r) => { const d = W.hangTree(s, W.p6); return { ...buffer(d), thick: d.thick(r * W.K) }; }; if (has(6)) { const cx = 918, cy = 424, f = W.flower(-.02, 0, 0, 0, [.80, -.52, .30]), S1 = [], rg = [], k = .62, put = q => S1.push([cx + q[0] * k, cy + q[1] * k, q[2] * k, q[3] * (q[3] > 5 ? k : .82), cx + q[4] * k, cy + q[5] * k, q[6] * k, q[7] * (q[7] > 5 ? k : .82), ...q.slice(8)]); for (const p of f.petals) { const a = S1.length; p.fill.forEach(put); const b = S1.length; p.lines.forEach(put); rg.push([a, b - a, b, p.lines.length]); } const d = W.lay(S1, W.p6), fa = new Float32Array(d.length * 12); d.forEach((s, i) => fa.set(s, i * 12)); B.bud = { ...buffer(fa), rg }; B.ta = T6(tree.a, 2.4); B.tb = T6(tree.b, 2.4); B.tc = T6(tree.c, 2.4); } if (tree) B.twig = T6(tree.twig, .5);
    // everything written by brush: first all texts, then the sheet of letters they need, then the buffers
    const add = (n, k, text, o) => { if (!has(n)) { wants(text, o.size); return; } const s = write(text, { track: -.02, space: .2, ...o }); H[k] = { n, a: .62, b: .96, ...o, G: s.G, len: s.len * W.K, px: s.S, end: s.end }; };
    add(3, 'q', '커서에 포스를\n쓰는 것 같았다', { size: 132, x: 56, y: 108, leading: .98, a: .7, b: .99 });
    add(4, 'num', '1,960,163', { size: 178, x: 40, y: 34, track: -.012, a: .54, b: .84, light: 40 }); add(4, 'unit', '낱말', { size: 92, x: 312, y: 190, a: .8, b: .96 });
    add(5, 'deep', '얼마나 깊이 들어갈 것인가', { size: 134, x: 60, y: 14, a: .52, b: .92 });
    add(6, 'map', '2026년의\n지도', { size: 158, x: 46, y: 18, leading: .92, a: .7, b: .98 });
    add(7, 'gone', '회사가 사라지면,\n내 뇌는 누구의 것인가', { size: 132, x: 56, y: 50, leading: .96, a: .66, b: .99 });
    const again = S => { const r = S.user.again; if (!r || X !== 8) return null; const q = S.time - r; return q >= 0 && q < 2.4 ? q / 1.9 : null; };
    add(8, 'ido', 'I do not.', { size: 420, x: 118, y: 100, track: -.02, space: .16, jumps: true, a: .53, b: .90, light: 60, out: () => 1 - smooth(span(X, 8, 8.07)), re: again }); add(8, 'nan', '나는 그렇지 않다.', { size: 122, x: 146, y: 472, a: .84, b: .995 });
    add(9, 'ask', '문장 하나만 되찾을 수 있다면', { size: 126, x: 140, y: 88, a: .66, b: .97 });
    { const A = sheet(), at = (x, y) => [(x - 640) * W.K, (360 - y) * W.K, -12], pack = (G, d) => { const l = letters(G, A, at, W.K, d), f = new Float32Array(l.length * 12); l.forEach((s, i) => f.set(s, i * 12)); return buffer(f); }; B.brush = ink.brush(A);
      if (sen) { B.sen = pack(sen.G, 0); B.eng = pack(eng.G, 0); } const all = []; for (const h of Object.values(H)) { h.first = all.length; h.count = h.G.length; all.push(...letters(h.G, A, at, W.K)); } const f = new Float32Array(all.length * 12); all.forEach((s, i) => f.set(s, i * 12)); B.hand = buffer(f); }
    if (has(2)) { const pts = []; for (let i = 0; i <= 60; i++) pts.push([262 + i * 16.2, 34 + .8 * Math.sin(i * .7) + .5 * Math.sin(i * 2.3)]); const d = W.hang(W.line(pts, 1.25), [0, 0, 0], 12); H.mouth = { n: 2, a: .6, b: .98, pen: true, len: d[d.length - 1][9] }; B.mouth = buffer(W.flat(d)); }
    // page 4: from the end of the last 3 the light goes over into the outermost ring
    if (has(4)) { const e = H.num.end, P = [[e[0], e[1], 0, 2.4], [e[0] - 14, e[1] + 26, 0, 1.6]]; for (let i = 0; i <= 26; i++) { const w = PI * (1.13 - i / 26 * 1.5); P.push([930 + 477 * Math.cos(w), 384 - 477 * Math.sin(w), 0, 1.8]); } const cv = W.curve(P.map(q => { const w = W.p5(q[0], q[1]); return [...w, q[3] * W.K]; }), 6); B.join = { ...buffer(W.flat(cv)), end: cv.end }; }
    if (has(9)) { const cell = [neuron(5, 'star', { axon: 1, avoid: (x, y) => { const X = 640 + (-7.7 + x * .84) * 75; return X > 124; } })], d = plant(cell, [{ n: 0, x: -7.7, y: -2.9, z: -12, s: .84, id: 0, turn: 0 }]), ax = W.curve([[62, 577, 0, 6], [88, 536, 0, 3], [112, 464, 0, 2], [150, 446, 0, 1.6]].map(q => { const w = W.hang([[...q, ...q, 0, 0, 0, 0]], [0, 0, 0], 12)[0]; return w.slice(0, 4); }), 10); const f = new Float32Array(d.length + ax.length * 12); f.set(d); ax.forEach((s, i) => f.set(s, d.length + i * 12)); B.cell = { ...buffer(f), thick: d.thick(.035), max: cell[0].max * .84 }; }
    if (has(9)) { const cell = [neuron(8, 'fan', { avoid: (x, y) => { const X = 640 + (7.3 + x * .8) * 75, Y = 360 - (-4.0 + y * .8) * 75; return X < 1078 || Y < 322; } })], d = plant(cell, [{ n: 0, x: 7.3, y: -4.0, z: -12, s: .8, id: 0, turn: 0 }]); B.cell2 = { ...buffer(d), thick: d.thick(.035), max: cell[0].max * .8 }; }
    if (has(8) && tree) { const a = [640 + (640 + (tree.tip[0] - W.C7[0]) * W.MAG - 640), 360 + (tree.tip[1] - W.C7[1]) * W.MAG], b = [H.ido.px[0][0] + W.S8X * pan8(.55), H.ido.px[0][1]], M = [[a[0], a[1]], [mix(a[0], b[0], .3), a[1] + 46], [mix(a[0], b[0], .58), mix(a[1], b[1], .34)], [b[0] - 74, b[1] + 96], [b[0] - 34, b[1] + 8], b]; const p = M.map(q => { const w = W.p7(q[0], q[1]); return [...w, 3.2 * W.Z7 / F]; }), cv = W.curve(p, 26); B.comet = { ...buffer(W.flat(cv)), end: cv.end }; }
    { const d = $('#dim'), s = d.textContent.split(' '); d.setAttribute('aria-label', d.textContent); d.textContent = ''; s.forEach((w, i) => { const e = document.createElement('span'); e.textContent = w; e.style.fontSize = (44 - i * 3.1).toFixed(1) + 'px'; e.style.marginRight = '.34em'; d.appendChild(e); }); }
    blocks = $$('section').map(s => ({ n: +s.dataset.scene, els: [...s.children] })); show = sceneBlocks($('#stage'));
    touchables(S);
  },
  resize(S) { if (ink) ink.resize(S.res); },
  draw(S) {
    show(S); X = S.from && !S.settled ? mix(S.from, S.scene, S.p) : S.scene; const t = S.intro && !S.settled ? S.t : 1e3, fr = { time: S.time, draws: [], cam: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 }, light: {} };
    travel(S, fr); if (t < 100) opening(t, fr); if (X < 2) plateOne(S, fr, t); threads(S, fr); if (X > 4.7 && X < 6.6) fr.light.wash = [W.LAYERS.brain, 0, 1, 0];
    const wash = X >= 5 ? (1 - pr(5, 0, .3)) : pr(4, .6, .95); if (wash > 0 && X > 4 && X < 6) fr.light.wash = [W.LAYERS.brain, 0, 1, .7 * wash];
    zones(fr); plateFive(S, fr); plateSix(S, fr); zones(fr, 7); plateThree(S, fr); comet(S, fr); lastCell(S, fr); joinLight(S, fr); if (X > 1) hands(S, fr); if (X > 8) plateNine(S, fr);
    words(S); ink.render(fr);
  }
});
/** the threads make room for the words */
function zones(fr, only) {
  const z = [], a = (n, p, x, y, w, h, k = .97) => { if (only ? n !== only : n === 7) return; const v = (n > 1 ? pr(n - 1, .72, .95) : 1) * (1 - pr(n, 0, .16)) * p; if (v > .01) z.push({ x, y, w, h, k: k * v }); };
  a(3, 1, 70, 166, 610, 454, 1); a(3, 1, 90, 400, 590, 230, .9); a(3, 1, 960, 640, 250, 34, .9); a(5, 1, 84, 66, 780, 70, .97); a(5, 1, 60, 456, 470, 240, .995); a(5, 1, 560, 446, 110, 10, .97); a(5, 1, 560, 650, 660, 50, .97); a(5, 1, 756, 526, 96, 18, .98); a(5, 1, 604, 182, 70, 14, .97); a(5, 1, 604, 284, 90, 8, .9); a(6, 1, 60, 610, 420, 50, .99); a(6, 1, 850, 625, 380, 36, .99); a(7, 1, 40, 330, 420, 200, .99); a(7, 1, 0, 566, 430, 170, .995);
  if (z.length) fr.draws.push({ zones: z.slice(0, 8) });
}
/** hands of the audience */
function touchables(S) {
  const st = $('#stage'), pt = e => { const r = st.getBoundingClientRect(); return [(e.clientX - r.left) / S.scale, (e.clientY - r.top) / S.scale]; }, still = () => S.settled || (!S.intro && S.t >= S.dur - .3);
  for (const [id, f] of [['#sl3', v => { S.user.out = v; }], ['#sl4', v => { S.user.month = 1 + Math.round(v * 18); }]]) { const el = $(id); let on = false; const go = e => { const r = el.getBoundingClientRect(); f(clamp((e.clientX - r.left) / r.width)); S.touch(); }; el.addEventListener('pointerdown', e => { on = true; el.setPointerCapture(e.pointerId); go(e); }); el.addEventListener('pointermove', e => { if (on) go(e); }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { on = false; }); }
  $$('#k5 button').forEach((b, i) => b.addEventListener('click', () => { S.user.el = i; S.user.elAt = S.time; S.touch(); b.blur(); }));
  $('#wipe').addEventListener('click', e => { S.user.ink = []; S.user.inkAt = S.time; S.touch(); e.currentTarget.blur(); });
  let pen = null, dragging = false;
  st.addEventListener('pointerdown', e => {
    if (e.target.closest('button,.slide')) return; const [x, y] = pt(e); if (!still()) return;
    if (S.scene === 1) { let best = null, bd = 1e9; for (const n of forest.N) { if (n.layer === 'thicket' || n.layer === 'far') continue; for (const h of [0, 1.5, 3, 5]) { const px = 640 + n.x * F / -n.z, py = 360 - (n.y + h * n.s) * F / -n.z, d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = n; } } } S.user.fire = { x: best.x, y: best.y, z: best.z, at: S.time }; S.touch(); }
    if (S.scene === 2) { dragging = true; S.user.dec = clamp((x + 160) / 1720 + .06); S.touch(); }
    if (S.scene === 6) { const n = x < 520 ? 'a' : x > 780 && y > 300 ? 'c' : 'b'; S.user.tap = { n, at: S.time }; S.touch(); }
    if (S.scene === 7) { S.user.lamp = { v: 1, at: S.time, h: 0 }; S.touch(); }
    if (S.scene === 8) { S.user.again = S.time; S.touch(); }
    if (S.scene === 9 && y < 700) { const I = S.user.ink || (S.user.ink = []); if (I.reduce((a, s) => a + s.length, 0) > 2400) return; pen = [Math.round(x), Math.round(y), Math.round(x) + 1, Math.round(y)]; I.push(pen); }
  });
  window.addEventListener('pointermove', e => { if (dragging && S.scene === 2) { S.user.dec = clamp((pt(e)[0] + 160) / 1720 + .06); S.touch(); } if (pen) { const [x, y] = pt(e), n = pen.length; if (Math.hypot(x - pen[n - 2], y - pen[n - 1]) > 4 && n < 1600) pen.push(Math.round(x), Math.round(y)); } });
  const up = () => { dragging = false; if (pen) { pen = null; S.user.wrote = S.time; S.touch(); } const l = S.user.lamp; if (l && l.v) { S.user.lamp = { v: 0, at: S.time, h: clamp((S.time - l.at) / .55) }; S.touch(); } };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
