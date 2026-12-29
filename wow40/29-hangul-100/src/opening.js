/* opening.js : page 1 at rest, and the seven seconds that lead there */
import { C, D0 } from './world.js';
import { bar, disc, ring, from, fill, blend, at, PI, mixC } from './actors.js';
import { line } from './letters.js';
import { mix, clamp, span, smoother, smooth, expoOut, easeIn, easeOut, easeInOut, expoInOut, backOut, spring, hash } from './stage.js';

/* ---------- page 1 at rest ---------- */
export const HZ = 26, SUN = [-300, 200], SUND = 300, MAN = 60;
const T1 = line('아침이', -592, -154, 168, { w: .135, track: .05 }), T2 = line('끝나기 전에', -592, -334, 163, { w: .135, track: .05 });
const TITLE = [...T1, ...T2.map(k => ({ ...k, i: k.i + 3 }))];
export const nTitle = TITLE.length;
/** left alone, the sun walks slowly to and fro and the shadows of the title go with it. A hand on the sun stops that */
export function sunAt(S) {
  const U = S.user, a = U.auto > 0 ? Math.max(0, S.time - U.auto - 1.0) : 0; if (!a) return [U.sx, U.sy];
  const e = smoother(a / 5), w = a * 2 * PI / 24; return [U.sx + e * 168 * Math.sin(w), U.sy - e * 34 * Math.sin(w) ** 2];
}
/** the quotation stands on the side the sun is not on: [amount, on the left?] */
export const quoteSide = sx => { const k = clamp((sx - 10) / 130); return [Math.abs(k * 2 - 1), k > .5]; };
export function rest1(S) {
  const [sx, sy] = sunAt(S), [qa, ql] = quoteSide(sx), br = Math.sin(S.time * .7) * 3;
  const list = [
    disc(sx, sy + br, SUND, { z: 60, H: 26, c: C.yel, st: 1, k: 0 }),
    bar(MAN, HZ + 62, 112, 16, { r: PI / 2, H: 60, c: C.ink }),
    bar(0, HZ, 1500, 13, { H: 20, c: C.ink, k: .0 }),
    ...from(TITLE, k => ({ c: C.paper, H: 44 }))];
  return { list: fill(list, 3), view: { cam: { x: S.px * 10, y: -S.py * 8, d: D0, tilt: .035 + S.py * .03, yaw: S.px * .035 }, light: [sx, sy + br, 92], shadow: C.blue, shLen: 430, base: C.paper, glow: [sx, sy + br, 640, .86, C.yel, [ql ? -346 : 344, 238, 262, 84, qa]] } };
}

/* ---------- the opening ---------- */
const EM = 620, A = from(line('아', -EM / 2 + 6, -EM / 2, EM, { w: .15 }));      // ring, upright, branch
export const INTRO = 6.9;
const ROT = [1.24, 1.60, 1.96, 2.30], RD = .28;
const T = { zoom: 3.72, zoomE: 4.68, fold: 4.82, foldE: 5.36, sweep: 5.3, sweepE: 6.45 };
const kick = (t, a, f = 5, d = 5) => (t < a ? 0 : Math.sin((t - a) * f * 2 * PI) * Math.exp(-(t - a) * d));
/** the pairs of bars that are ㄱ, ㄴ, ㅁ, ㅅ, ㅇ (always four, in the place of the first consonant) */
const CON = (() => {
  const R = A[0], D = R.L / PI + R.W, x = R.x, y = R.y, w = R.W, h = D / 2 - w / 2, q = (dx, dy, L, r, o) => bar(x + dx, y + dy, L, w, { r, ...o });
  const top = q(0, h, D, 0), bot = q(0, -h, D, 0), rt = q(h, 0, D, PI / 2), lf = q(-h, 0, D, PI / 2);
  const arc = (a) => { const Rm = (D - w) / 2, L = Rm * PI / 2, m = Rm * (1 - Math.sin(PI / 4) / (PI / 4)); return bar(x + Math.cos(a) * (Rm - m), y + Math.sin(a) * (Rm - m), L + 2, w, { r: a + PI / 2, b: PI / 2 }); };
  const leg = s => q(s * D * .235, 0, D, PI / 2, { s: s * .47, W: w * 1.12 });
  return { 'ㄱ': [top, rt, top, rt], 'ㄴ': [bot, lf, bot, lf], 'ㅁ': [bot, lf, top, rt], 'ㅅ': [leg(1), leg(-1), leg(-1), leg(1)], 'ㅇ': [arc(-PI / 2), arc(PI), arc(PI / 2), arc(0)] };
})();
/* light changes over a wide area stay at five or fewer in any one second: every consonant stands for .2 s, on red the shadow is a deep red and not black, and nothing passes close enough to cover the screen */
const SEQ = [['ㄱ', 2.36, .26], ['ㄴ', 2.82, .15], ['ㅁ', 3.16, .15], ['ㅇ', 3.50, .15]];
const DEEP = [.60, .055, .045];

export function opening(t, S) {
  const end = rest1(S);
  const list = [], v = { cam: { x: 0, y: 0, d: D0, tilt: 0, yaw: 0, roll: 0 }, light: [420, 700, 620], shadow: C.ink, shLen: 900, base: C.paper, layers: [], shock: [null, null], shockC: C.ink };
  const W = 156, white = C.paper;
  if (t < T.fold) {
    /* one dot, one lying line, one standing line */
    const imp = kick(t, .34, 4.5, 9) * 16 + kick(t, 1.0, 5, 8) * 20 + kick(t, .56, 6, 12) * 8;
    v.cam.y += imp; v.cam.x += kick(t, 1.0, 4, 9) * 14;
    const fall = span(t, .015, .34), sq = t > .34 ? Math.exp(-(t - .34) * 9) * Math.cos((t - .34) * 26) : 0;
    let dot = disc(0, 0, 500 * (1 + sq * .13), { z: 640 * (1 - fall * fall), H: 130 * (1 - .6 * Math.max(sq, 0)), k: fall > .5 ? 1 : 0 });
    if (t < .015) dot.L = 0;
    // the lying line shoots through under the dot, the dot shrinks to its size and hops
    const sh = easeOut(span(t, .5, .72), 3), hop = span(t, .5, .8), yl = -170;
    const dD = mix(500, 250, smoother(span(t, .5, .72)));
    let lie = bar(mix(-2300, 0, sh), yl, 2200, W, { H: 104 });
    if (t > .5) dot = disc((W / 2 + 125) * smoother(hop), mix(0, yl + W / 2 + 125, smoother(hop)) + Math.sin(hop * PI) * 70, dD * (1 + (t > .8 ? Math.exp(-(t - .8) * 14) * .16 : 0)), { z: Math.sin(hop * PI) * 160, H: 110 });
    // the standing line comes down like a post and tips flat
    const f2 = span(t, .76, 1.0), g2 = easeIn(f2, 2.2);
    let post = bar(0, 0, 2000, W, { r: PI / 2, z: 340 * (1 - g2), rx: 0, ry: (1 - g2) * .6, H: 120, k: t > .8 ? 1 : 0 }); if (t < .76) post.L = 0;
    v.layers[0] = [5, mix(-2300, 0, sh) + 1100 - 0, yl, 0, 0, C.yel]; if (t < .5) v.layers[0] = null;
    if (t > .34) v.shock[0] = [0, 0, 250 + 900 * easeOut(span(t, .34, 1.1), 2), .27 * (1 - span(t, .5, 1.05))];
    if (t > 1.0) v.shock[1] = [0, 0, 120 + 1000 * easeOut(span(t, 1.0, 1.6), 2), .5 * (1 - span(t, 1.05, 1.5))];
    v.shockC = t < 1.0 ? C.yel : DEEP; v.shadow = mixC(mixC(C.ink, DEEP, smooth(span(t, 1.0, 1.1))), C.ink, smooth(span(t, T.zoom + .1, T.zoomE)));
    v.shK = smooth(span(t, .2, .36)); v.shLen = mix(mix(300, 200, smooth(span(t, 1.0, 1.2))), 900, smooth(span(t, 2.4, 2.66)));
    let stub = dot, up = post, con = [lie, { ...lie, k: 0, L: 0 }, { ...lie, k: 0, L: 0 }, { ...lie, k: 0, L: 0 }];
    if (t >= 1.0) {
      /* the upright is the hand of a clock: it carries the branch around, and the colour changes where it passes */
      const c1 = smoother(span(t, 1.0, 1.2)), flood = easeOut(span(t, 1.0, 1.2), 2) * 1500;
      let ang = 0, wa = []; ROT.forEach((a, i) => { const u = span(t, a, a + RD), e = u <= 0 ? 0 : u >= 1 ? 1 + Math.exp(-(t - a - RD) * 13) * Math.sin((t - a - RD) * 34) * .055 : easeIn(u, 2.1); ang -= e * PI / 2; wa.push(Math.min(1, u >= 1 ? 1 : easeIn(u, 2.1))); });
      const cols = [C.blue, C.yel, C.red, C.red];
      v.layers = [[5, 1100, yl, 0, 0, C.yel], [4, 0, 0, flood, 0, C.red]];
      wa.forEach((w, i) => { if (w > 0) { const a0 = PI / 2 - i * PI / 2; v.layers.push([2, 0, 0, a0, a0 - w * PI / 2 - .0001, cols[i]]); } });
      if (t > ROT[3] + RD) v.layers = [[1, 0, 0, 6000, 0, C.red]];
      const col = t < 1.04 ? C.ink : white;
      const go = smoother(span(t, 2.28, 2.60)), th = PI / 2 + ang;
      // branch: a dot at first (that is how it was drawn in 1446), then a short line
      const un = smoother(span(t, ROT[0] - .02, ROT[0] + RD)), bl = 260, rad = mix(W / 2 + 125, bl / 2 + 20, un), dr = th - PI / 2;
      const db = disc(0, 0, 250), sb = bar(0, 0, bl, W); const mb = { L: mix(db.L, sb.L, un), W: mix(db.W, sb.W, un), b: 2 * PI * (1 - un) };
      const upA = bar(0, 0, 2000, W, { r: th, H: 120, c: col }), stA = bar(Math.cos(dr) * rad, Math.sin(dr) * rad, mb.L, mb.W, { r: dr + mix(-PI / 2, 0, un), b: mb.b, H: 112, c: col });
      if (t < ROT[0]) { stA.y = mix(dot.y, stA.y, c1); }
      const upB = { ...A[1], r: A[1].r - 2 * PI, H: 100 }, stB = { ...A[2], r: A[2].r - 2 * PI, H: 96 };
      up = blend(upA, upB, go); stub = blend({ ...stA, H: 112 }, stB, go); up.c = stub.c = col;
      /* the consonants: the same four bars turn, split, lean and curl */
      const out = easeIn(span(t, 1.0, 1.15), 2); lie = { ...lie, x: mix(0, -2300, out) };   // it leaves in ink: no black-to-white flip across the full width
      con = [lie, ...[1, 2, 3].map(() => ({ ...lie, L: 0, k: 0 }))];
      if (t > SEQ[0][1]) {
        let st = CON['ㄱ'].map((b, j) => { const u = easeOut(span(t, SEQ[0][1] + (j % 2) * .05, SEQ[0][1] + SEQ[0][2]), 3); return { ...b, x: mix(b.x - (j % 2 ? 0 : 1500), b.x, u), y: mix(b.y + (j % 2 ? 1100 : 0), b.y, u) }; });
        for (let s = 1; s < SEQ.length; s++) { const [k, a, d] = SEQ[s]; if (t <= a) break; const u = span(t, a, a + d), e = u >= 1 ? 1 : easeInOut(u, 2.2); st = st.map((b, j) => blend(b, CON[k][j], e, { lift: Math.hypot(b.x - CON[k][j].x, b.y - CON[k][j].y) < 1 ? 0 : s === 1 ? 150 : 70, spin: s === 1 ? 1 : 0 })); if (u >= 1) st = CON[k].map(b => ({ ...b })); }
        const pop = SEQ.reduce((q, s) => q + (t > s[1] + s[2] ? Math.exp(-(t - s[1] - s[2]) * 11) * Math.cos((t - s[1] - s[2]) * 30) : 0), 0);
        con = st.map(b => ({ ...b, H: 104 + 24 * pop, c: col }));
        if (t > 3.67) { con[0] = { ...A[0], H: 104, c: col }; con[1] = con[2] = con[3] = { ...con[0], L: 0 }; }
      }
      // the camera leans with the hand
      const lean = smooth(span(t, 1.1, 1.4)) * (1 - smoother(span(t, 3.53, 3.70)));
      v.cam.tilt = lean * (.30 + .05 * Math.sin(ang)); v.cam.yaw = lean * .22 * Math.sin(ang * 1 + .5); v.cam.roll = lean * .05 * Math.cos(ang); v.cam.d = D0 * (1 + .10 * lean);
    }
    list[0] = con[0]; list[1] = up; list[2] = stub; list[3] = con[1]; list[4] = con[2]; list[5] = con[3];
    /* one letter is one cell of 11,172 */
    if (t > T.zoom - .02) {
      const z = span(t, T.zoom, T.zoomE), s0 = 775, s1 = 720 / 76, e = z < 1 ? (1 - Math.cos(PI * Math.pow(z, .92))) / 2 : 1, s = s0 * Math.pow(s1 / s0, e), k = s / s0;
      const cx = (73.5 - .5) * .919 * s1, cy = (44.5 - 38) * s1, f = (s0 - s) / (s0 - s1), ox = -cx * f, oy = -cy * f;   // where the first cell stands on the sheet
      list.forEach((b, i) => { list[i] = { ...b, x: b.x * k + ox, y: b.y * k + oy, L: b.L * k, W: b.W * k, H: b.H * k, c: b.c }; });
      const tl = Math.sin(PI * smooth(z)); v.cam.tilt = tl * .62; v.cam.yaw = -tl * .34; v.cam.roll = tl * .16; v.cam.d = D0 * (1 - tl * .12);
      v.light = [420 * 1, 700, mix(620, 620, k)];
      v.wall = { s, o: [ox, oy, .5, 44.5], rev: [.5, 44.5, 170 * easeIn(span(t, T.zoom, T.zoom + .72), 2.4) + .4, 6 * (1 - z) + 1], mix: [1, .16, 0, 1], wave: [mix(-900, 1100, span(t, 4.22, 4.78)), 1, 1, 1], m: mosaic() };
      v.layers = [[1, 0, 0, 6000, 0, z >= 1 ? C.paper : C.red]]; if (k < .03) list.forEach(b => { b.L = 0; });
      v.red = 1;
    }
  } else {
    /* the wall lets go of the giant letter: ring = sun, upright = man, branch = earth */
    const u = span(t, T.fold, T.foldE + .25), M = giant();
    const wf = span(t, T.fold, T.fold + .5);
    v.wall = wf < 1 ? { s: 720 / 76, o: [-(73.5 - .5) * .919 * 720 / 76, -(44.5 - 38) * 720 / 76, .5, 44.5], mix: [1, .16, wf, 1], rev: [.5, 44.5, 1e4, 0], wave: [4000, 1, 0, 1], m: mosaic() } : null;
    const up = backOut(span(t, T.fold, T.fold + .16), 2.4);
    const e0 = easeInOut(span(t, T.fold + .14, T.foldE + .12), 3), e1 = easeInOut(span(t, T.fold + .10, T.foldE), 3), e2 = easeInOut(span(t, T.fold + .06, T.foldE - .1), 3);
    const sw = span(t, T.sweep, T.sweepE), se = easeInOut(sw, 1.8);
    // the sun goes along an arc; the man's shadow turns like a hand and wakes the letters
    const E = end.list, px = E[1].x, py = HZ, a0 = .30, aEnd = Math.atan2(E[0].y - py, E[0].x - px), rE = Math.hypot(E[0].x - px, E[0].y - py), an = mix(a0, aEnd, se), rr = mix(620, rE, smooth(sw));
    const sun = { ...E[0], x: px + Math.cos(an) * rr, y: py + Math.sin(an) * rr * mix(.86, 1, sw) };
    const low = { ...M[0], H: 40 * up };
    list[0] = blend(low, { ...sun, r: low.r }, e0, { lift: 120 }); list[0].st = e0 > .5 ? 1 : 0;
    list[1] = blend({ ...M[1], H: 60 * up, c: C.ink }, E[1], e1, { lift: 220, spin: 0 }); list[1].k = 1;
    list[2] = blend({ ...M[2], H: 50 * up }, E[2], e2, { lift: 60 });
    const lit = smooth(span(t, T.fold + .3, T.sweep + .2));
    v.light = [mix(420, list[0].x, lit), mix(700, list[0].y, lit), mix(620, 92, lit)]; v.shadow = mixC(C.ink, C.blue, lit); v.shLen = mix(900, 430, lit);
    // letters: hidden in the sheet (white on white) until the hand has passed
    const hand = Math.atan2(py - v.light[1], px - v.light[0]);
    for (let i = 0; i < nTitle; i++) { const b = E[3 + i], bx = b.x, by = b.y; const phi = Math.atan2(by - py, bx - px); let gate = (phi - (a0 - PI)) / (aEnd - a0); gate = clamp(gate, 0, 1); const st = T.sweep + (T.sweepE - T.sweep) * invEase(gate) - .02 + hash(i) * .05; const g = span(t, st, st + .42); list[3 + i] = { ...b, z: g > 0 && g < 1 ? Math.sin(g * PI) * 40 : 0, H: g <= 0 ? 0 : b.H * (g >= 1 ? 1 : backOut(g, 2.6)), L: g <= 0 ? 0 : b.L, k: g >= 1 ? 1 : smooth(g * 3) }; }
    // the man's shadow is long while it sweeps
    const long = Math.sin(PI * span(t, T.sweep - .15, T.sweepE + .15)); list[1] = { ...list[1], H: mix(list[1].H, 86, long) };
    v.glow = [list[0].x, list[0].y, 640, .86 * smooth(span(t, T.foldE, T.sweepE)), C.yel, end.view.glow[5]];
    const c = end.view.cam, cu = smooth(span(t, T.fold, INTRO)), tl = Math.sin(PI * span(t, T.fold, INTRO)); v.cam = { x: c.x * cu, y: c.y * cu, d: mix(D0, c.d, cu), tilt: c.tilt * cu + tl * .22, yaw: c.yaw * cu - tl * .10 * (1 - 2 * span(t, T.fold, INTRO)), roll: 0 };
    if (t >= INTRO) return end;
  }
  for (let i = 0; i < list.length; i++) if (!list[i]) list[i] = bar(0, 0, 0, 0);
  return { list, view: v };
}
const invEase = g => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (easeInOut(m, 1.8) < g) a = m; else b = m; } return (a + b) / 2; };
/** the same letter, as big as the screen: what the wall draws */
function giant() { return [{ ...A[0], c: C.red }, { ...A[1], c: C.ink }, { ...A[2], c: C.blue }]; }
function mosaic() { const [a, b, c] = A; const R = a.L / (2 * PI); return [[a.x, a.y, R, a.W / 2], [b.x, b.y, b.W / 2, b.L / 2], [c.x, c.y, c.L / 2, c.W / 2]]; }
