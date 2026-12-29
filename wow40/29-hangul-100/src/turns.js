/* turns.js : how one page becomes the next. The same blocks, one camera, no cut. Backwards the film runs back. */
import { C, D0 } from './world.js';
import { bar, disc, fill, blend, PI, mixC } from './actors.js';
import { WALL, pick, dial, BX, BY, HUND, plate, minmaeng, PX, PY, QX, QY, QS } from './scenes.js';
import { HZ } from './opening.js';
import { mix, clamp, span, smoother, smooth, easeIn, easeOut, easeInOut, backOut, hash } from './stage.js';
export const DUR = { '1>2': 2.4, '2>3': 1.9, '3>4': 2.3, '4>5': 2.6, '5>6': 2.4, '6>7': 2.4, '7>8': 2.6, '8>9': 2.4 };
const lerpCam = (a, b, u) => ({ x: mix(a.x || 0, b.x || 0, u), y: mix(a.y || 0, b.y || 0, u), z: mix(a.z || 0, b.z || 0, u), d: Math.exp(mix(Math.log(a.d), Math.log(b.d), u)), tilt: mix(a.tilt || 0, b.tilt || 0, u), yaw: mix(a.yaw || 0, b.yaw || 0, u), roll: mix(a.roll || 0, b.roll || 0, u) });
/** closer and closer to one point: the point itself never leaves the picture */
const dive = (a, b, u) => { const c = lerpCam(a, b, u), f = (c.d - b.d) / (a.d - b.d); c.x = mix(b.x, a.x, f); c.y = mix(b.y, a.y, f); return c; };
const l3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
/** cam, light and shadow between two pages */
const between = (A, B, uc, ul) => ({ cam: lerpCam(A.cam, B.cam, uc), light: l3(A.light, B.light, ul), shadow: mixC(A.shadow, B.shadow, ul), shLen: mix(A.shLen, B.shLen, ul), base: A.base, layers: [] });
/** blocks that hide inside another at rest fly small, and most of those that would only change hiding place stay away: air between the pieces */
const airy = (p, q, u, b, i) => { if (u <= 0 || u >= 1) return b; if (p.hid && q.hid && hash(i + 71) > .22) return { ...b, L: 0 }; if (!p.hid && !q.hid) return b; const s = 1 - .6 * Math.sin(PI * u); return { ...b, L: b.L * s, W: b.W * s }; };
const fly = (A, B, t, a, spread, len, o) => A.map((p, i) => { const h = hash(i + 3), k = o.key ? o.key(p, B[i], i) : h; const u = easeInOut(span(t, a + k * spread, a + k * spread + len), o.pow || 2.6); return airy(p, B[i], u, blend(p, B[i], u, { lift: (o.lift || 200) * (.6 + h * .8), tx: o.tumble ? Math.round((h - .5) * 2.6) : 0, ty: o.tumble && h > .6 ? 1 : 0, spin: o.spin ? Math.round((hash(i + 9) - .5) * 2 * o.spin) : 0, arc: (hash(i + 21) - .5) * (o.arc || .3) }), i); });
const faint = (m, u) => m.map(b => ({ ...b, c: [b.c[0] * u, 0, 0] }));
const shake = (t, a, k) => (t < a ? 0 : Math.sin((t - a) * 34) * Math.exp(-(t - a) * 9) * k);

const DARKC = [.105, .10, .098];
export const TURN = {
  /* the sun sinks, the shadow of the earth line covers the sheet, the letters fall apart into people */
  '1>2'(A, B, t, S) {
    const v = between(A.view, B.view, smoother(span(t, .1, 2.2)), smoother(span(t, .5, 1.7))), sink = easeIn(span(t, 0, .8), 1.8), sun = A.list[0];
    v.light = t < .8 ? [sun.x, mix(sun.y, HZ - 30, sink), 92] : l3([sun.x, HZ - 30, 92], B.view.light, smoother(span(t, .8, 1.7))); v.shadow = mixC(C.blue, C.ink, smooth(span(t, .7, 1.2)));
    v.cam.tilt += Math.sin(PI * span(t, 0, 2.3)) * .34; v.cam.yaw += Math.sin(PI * span(t, 0, 2.3)) * -.12;
    v.glow = [sun.x, v.light[1], 640, .86 * (1 - smooth(span(t, .1, .8))), C.yel, A.view.glow[5]];
    const list = fly(A.list, B.list, t, .45, .55, 1.15, { lift: 330, tumble: 1, key: p => clamp((p.x + 640) / 1280), arc: .5 });
    list[0] = t < .85 ? { ...sun, y: mix(sun.y, HZ - 210, sink), z: mix(sun.z, 4, sink) } : blend({ ...sun, y: HZ - 210, z: 4 }, B.list[0], easeInOut(span(t, .85, 1.8), 2.4), { lift: 60 });
    list[2] = blend(A.list[2], B.list[2], easeInOut(span(t, 1.0, 1.9), 2.6), { lift: 140 });
    const g = easeInOut(span(t, .28, 1.25), 2.2);
    v.sheet = { open: easeOut(span(t, 1.05, 2.4), 2.2), clip: g < 1 ? [g * 560, HZ] : null, pt: B.view.sheet.pt }; if (g <= 0) v.sheet = null; else { const q = B.view.sheet.pt; v.sheet.pt = [q[0], q[1], q[2], q[3] * smooth(span(t, 1.9, 2.4))]; }
    return { list, view: v };
  },
  /* down into the largest empty bubble; at the bottom it is the red of a mouth */
  '2>3'(A, B, t) {
    const T0 = .68, u = easeIn(span(t, 0, T0 + .02), 1.9);
    if (t < T0) { const v = between(A.view, B.view, 0, 0); v.cam = dive(A.view.cam, { x: -176, y: 66, d: 210, tilt: 0, yaw: 0, roll: -.22 }, u); const q = A.view.sheet.pt; v.sheet = { ...A.view.sheet, pt: [q[0], q[1], q[2], q[3] * (1 - span(t, 0, .3))], floor: [-120, -150, 460 * easeInOut(span(t, .08, T0 - .06), 1.8), 0], floorC: C.red }; return { list: A.list, view: v }; }
    const w = t - T0, k = easeOut(span(w, 0, 1.12), 3), v = between(A.view, B.view, 1, 1); v.base = C.red; v.cam = lerpCam({ ...B.view.cam, d: 760, roll: -.34, tilt: .55, x: B.view.cam.x + 120 }, B.view.cam, k);
    const far = A.list.map(b => { const f = .8; return { ...b, x: (b.x + 176) * f - 176, y: (b.y - 66) * f + 66, z: 330, L: b.L * 1.5, W: b.W * 1.5, H: b.H * 2 }; });
    const list = fly(far, B.list, w, -.5, .42, 1.12, { lift: 120, key: (p, q) => clamp((420 - q.y) / 840), arc: .6, pow: 2.4 }); return { list, view: v };
  },
  /* the lines of the face run together into one upright; it swings once and turns the sheet yellow */
  '3>4'(A, B, t) {
    const v = between(A.view, B.view, smoother(span(t, .2, 2.2)), smoother(span(t, .3, 1.6))), sw = easeInOut(span(t, .55, 1.5), 2.4), a1 = B.list[0].r, a0 = a1 + PI;
    const list = fly(A.list, B.list, t, .0, .35, 1.0, { lift: 260, arc: .5, spin: 2, key: (p, q, i) => hash(i + 5) });
    const b = B.list[0], g = Math.sin(PI * span(t, .35, 1.9)), hub = { ...b, r: a0 - sw * PI, L: b.L + g * 1900, H: 150, z: g * 40, k: 1 }; const e = easeInOut(span(t, 0, .55), 2.4);
    const p0 = e > 0 ? { ...A.list[0], r: A.list[0].r + PI, b: -A.list[0].b } : A.list[0]; // the same block, named from its other end: it gets there in half a turn and passes the top once
    list[0] = t < .55 ? blend({ ...p0, c: C.paper }, { ...hub, c: C.paper }, e, { lift: 160 }) : { ...hub, H: mix(150, b.H, span(t, 1.5, 2.1)), c: mixC(C.paper, C.ink, smooth(span(t, .98, 1.04))) };
    v.base = C.red; if (sw > 0) v.layers = [[2, b.x, b.y, a0, a0 - sw * PI - .0001, C.yel]]; if (sw >= 1) { v.base = C.yel; v.layers = []; }
    v.cam.tilt += Math.sin(PI * span(t, .1, 2.2)) * .10; const tr = smooth(span(t, 1.55, 2.2)); return { list, flat: tr > 0 ? faint(B.flat, tr) : [], view: v };
  },
  /* into the ink of the upright and out again on the other side: every letter there is */
  '4>5'(A, B, t, S) {
    const T0 = .98, b = A.list[0];
    if (t < T0) { const u = easeIn(span(t, 0, T0), 2.3), v = between(A.view, B.view, 0, 0); v.cam = dive(A.view.cam, { x: b.x, y: b.y, z: b.H + b.z, d: 60, tilt: 0, yaw: 0, roll: .5 }, u); v.base = C.yel; return { list: A.list, flat: A.flat, view: v }; }
    const w = t - T0, v = between(A.view, B.view, 1, 1), k = easeOut(span(w, 0, 1.45), 2.6); v.cam = lerpCam({ x: -90, y: -60, z: 0, d: 150, tilt: .72, yaw: -.5, roll: .5 }, B.view.cam, k); v.base = C.ink;
    v.wall = { ...B.view.wall, o: [...WALL.o.slice(0, 2), WALL.o[2], WALL.o[3]], rev: [63.5, 44.5, 4 + 108 * easeIn(span(w, 0, 1.0), 1.7), 9 * (1 - span(w, .2, 1.1)) + .01], mix: [1, .15, 0, 1], sel: [...B.view.wall.sel.slice(0, 3), smooth(span(w, .75, 1.35))] };
    const p = pick(dial(S)), col = p[1] * 7 + p[2] % 7, row = p[0] * 4 + Math.floor(p[2] / 7), cx = WALL.o[0] + (col + .5 - .5) * .919 * WALL.s, cy = WALL.o[1] - (row + .5 - 44.5) * WALL.s;
    const P = B.list[0], list = B.list.map((q, i) => { // the card and its letter grow out of their own cell; bar and dial slide in
      if (q.hid) return { ...q, L: 0, k: 0 }; const card = i < 1 || i > 3, d = card ? .66 : i === 1 ? .42 : .50 + i * .05, e = span(w, d, d + (card ? .74 : .55)), u = e >= 1 ? 1 : backOut(e, card ? 1.3 : .8); if (e <= 0) return { ...q, L: 0, k: 0 };
      if (!card) return { ...q, x: q.x + (i === 1 ? -760 : 560) * (1 - u), y: q.y - (i === 1 ? 0 : 420) * (1 - u) };
      const s = mix(.03, 1, u); return { ...q, x: mix(cx, P.x, u) + (q.x - P.x) * s, y: mix(cy, P.y, u) + (q.y - P.y) * s, z: q.z * s + Math.sin(PI * e) * 160, L: q.L * s, W: q.W * s, H: Math.max(.5, q.H * s) }; });
    return { list, view: v };
  },
  /* the lit row and the lit column stay: they become the beam and the post. The dial rolls in as the pivot, the card falls into the pan as a book */
  '5>6'(A, B, t, S) {
    const v = between(A.view, B.view, smoother(span(t, .3, 1.9)), smoother(span(t, .4, 1.6))), p = pick(dial(S)); v.base = C.blue;
    v.wall = t < 1.05 ? { ...A.view.wall, mix: [1, .15, easeIn(span(t, .08, 1.05), 1.4), 1] } : null; v.cam.tilt += Math.sin(PI * span(t, 0, 2.2)) * .22; v.cam.yaw += Math.sin(PI * span(t, 0, 2.2)) * .10;
    const list = B.list.map(q => ({ ...q, L: 0, k: 0 })), a = A.list, b = B.list;
    const ry = WALL.o[1] - (p[0] * 4 + 2 - 44.5) * WALL.s, rx = WALL.o[0] + (p[1] * 7 + 3) * .919 * WALL.s, up = smooth(span(t, 0, .25)); // the bands of the wall rise as bars
    const thump = Math.exp(-Math.max(0, t - 1.18) * 8) * Math.sin(Math.max(0, t - 1.18) * 30) * 14;
    const m1 = easeInOut(span(t, .34, 1.18), 2.8), m2 = easeInOut(span(t, .26, 1.10), 2.8);
    if (up > 0) { list[0] = blend(bar(0, ry, 1300, 38, { H: 40 * up, c: C.ink }), b[0], m1, { lift: 60 }); list[1] = blend(bar(rx, 0, 740, 60, { r: PI / 2, H: 40 * up, c: C.red }), b[1], m2); if (m1 >= 1 && t < 2.1) list[0] = { ...list[0], y: list[0].y - thump }; }
    const roll = easeInOut(span(t, .30, 1.16), 2.4); list[2] = blend(a[2], b[2], roll, { lift: 90, arc: -.12 }); if (roll > 0 && roll < 1) list[2].r = b[2].r + (1 - roll) * 2.4; // the dial rolls in and shuts the joint
    list[3] = blend(a[3], b[3], easeInOut(span(t, .5, 1.3), 2.6), { lift: 70 });
    // cords and pans run down from the ends of the beam
    for (let i = 4; i < 10; i++) { const [ex, ey] = B.pan[i < 7 ? 0 : 1], u = span(t, 1.0, 1.42), e = u >= 1 ? 1 : u <= 0 ? 0 : backOut(u, 1.5), q = b[i]; list[i] = u <= 0 ? { ...q, L: 0, k: 0 } : { ...q, x: ex + (q.x - ex) * e, y: ey + (q.y - ey) * e - (u >= 1 ? 0 : 0), L: q.L * e }; }
    // card and letter: one thing. It turns once, shrinks and lands as the book
    const g = span(t, .22, 1.32), ge = easeInOut(g, 2.2), bx = B.pan[0][0], by = B.pan[0][1] - 262;
    if (g < 1) { const s = mix(1, .34, ge), th = -ge * 2 * PI, co = Math.cos(th), si = Math.sin(th), X = mix(PX, bx, ge), Y = mix(PY, by, ge) + Math.sin(PI * ge) * 190, Z = Math.sin(PI * ge) * 170; [0, ...Array.from({ length: 24 }, (_, i) => i + 4)].forEach((k, i) => { const q = a[k], dx = (q.x - PX) * s, dy = (q.y - PY) * s; list[70 + i] = { ...q, x: X + dx * co - dy * si, y: Y + dx * si + dy * co, z: q.z * s + Z, r: q.r + th, L: q.L * s, W: q.W * s, H: q.H * s, c: k ? q.c : ge < .5 ? C.blue : C.red }; }); }
    const o = span(t, 1.30, 1.78); if (o > 0) for (let i = 10; i < 26; i++) { const q = b[i], e = o >= 1 ? 1 : backOut(o, 1.6), s = mix(.35, 1, e); list[i] = { ...q, x: bx + (q.x - bx) * s, y: by - 24 + (q.y - by + 24) * s, L: q.L * s, W: q.W * Math.min(1, s), H: q.H * mix(.4, 1, Math.min(1, e)) }; }
    // the black panel under the number slides away
    const dn = easeIn(span(t, .1, .7), 2); if (dn < 1) list[95] = { ...a[1], x: a[1].x - 900 * dn };
    // ten houses fall into the other pan, one after another
    for (let i = 26; i < 66; i++) { const k = Math.floor((i - 26) / 4), q = b[i], u = span(t, 1.18 + k * .062, 1.18 + k * .062 + .42); if (!q.L || u <= 0) continue; const f = u >= 1 ? 0 : (1 - Math.pow(u / .72, 2)); list[i] = { ...q, y: q.y + (u >= 1 ? 0 : u < .72 ? 620 * f : Math.sin((u - .72) / .28 * PI) * 16) }; }
    return { list, view: v };
  },
  /* the beam stands up: one. The pans roll up: two noughts. Then the second plate comes down on the first */
  '6>7'(A, B, t, S) {
    const v = between(A.view, B.view, smoother(span(t, .1, 1.5)), smoother(span(t, .1, 1.2))), H = fill(HUND(C.red, { H: 46, k: .8 })), T0 = 1.52;
    let list = fly(A.list, H, t, .05, .35, 1.0, { lift: 260, arc: .6, key: (a, q, i) => hash(i + 2) }); list[0] = blend(A.list[0], H[0], easeInOut(span(t, .05, .95), 2.8), { lift: 200, spin: 0 });
    const flat = 1 - smooth(span(t, 1.28, T0)); list = list.map(b => ({ ...b, H: b.H * mix(.0, 1, flat), k: b.k * flat }));
    const f = easeInOut(span(t, .42, 1.2), 2.2); v.base = C.blue; if (f > 0) v.layers = [[4, mix(A.list[0].x, -498, span(t, .1, .9)), 0, 1300 * f, 0, C.paper]]; if (f >= 1) { v.base = C.paper; v.layers = []; }
    const s = easeIn(span(t, 1.36, 1.74), 2.6), [ox, oy] = plate(S), b = HUND(C.blue).map(q => ({ ...q, x: q.x + mix(1500, ox, s), y: q.y + mix(260, oy, s) })), mult = s > 0 ? [...(t >= T0 ? HUND(C.red) : []), ...b] : [];
    if (t >= T0) list = list.map(q => ({ ...q, L: 0 })); v.cam.x += shake(t, 1.74, 16); v.cam.y += shake(t, 1.74, 9); return { list, mult, view: v };
  },
  /* where both inks lie on each other it is dark. We go in there */
  '7>8'(A, B, t, S) {
    const T0 = 1.0, [ox, oy] = plate(S);
    if (t < T0) { const v = between(A.view, B.view, 0, 0), u = easeIn(span(t, 0, T0), 2.2); v.cam = dive(A.view.cam, { x: -498 + ox / 2, y: -34 + oy / 2, z: 0, d: 44, tilt: 0, yaw: 0, roll: -.5 }, u); return { list: A.list, mult: A.mult, view: v }; }
    const w = t - T0, v = between(A.view, B.view, 1, 1), k = easeOut(span(w, 0, 1.5), 3); v.base = C.ink; v.shadow = C.ink; v.cam = lerpCam({ ...B.view.cam, x: -430, y: 200, d: 420, roll: .3, tilt: .5 }, B.view.cam, k);
    const f = B.view.finger; v.finger = [mix(-430, f[0], smooth(span(w, .3, 1.6))), mix(214, f[1], smooth(span(w, .3, 1.6))), mix(160, f[2], k), smooth(span(w, .05, .8))]; v.light = [v.finger[0], v.finger[1], 240]; v.glowC = C.yel;
    const mm = minmaeng(S.user.mm ? easeInOut(span(w, 1.0, 1.6), 3) : 0, { H: 40, c: B.list[6].c, st: 3, k: 0 });
    const list = B.list.map((q, i) => { const e = span(w, .06 + (i < 6 ? i * .09 : .5), .5 + (i < 6 ? i * .09 : .5)), u = e >= 1 ? 1 : backOut(e, 1.8); if (e <= 0) return { ...q, L: 0 }; const b = i >= 6 && i < 15 ? mm[i - 6] : q; return { ...b, L: b.L * (i < 6 ? mix(.2, 1, u) : 1), W: b.W * (i < 6 ? mix(.2, 1, u) : 1), H: Math.max(.5, b.H * u) }; });
    return { list, view: v };
  },
  /* the light grows to a white sheet; the dots roll to the corners of a square and unroll along its sides, one after another */
  '8>9'(A, B, t) {
    const v = between(A.view, B.view, smoother(span(t, .1, 2.0)), smoother(span(t, .6, 1.5))), f = A.view.finger; v.shadow = C.blue;
    const g = easeInOut(span(t, .05, .95), 2.2) * 1500; v.base = C.ink; v.layers = [[1, f[0], f[1], g, 0, C.paper]]; if (g >= 1500) { v.base = C.paper; v.layers = []; }
    v.finger = [f[0], f[1], f[2], 1 - smooth(span(t, .2, .7))]; v.glowC = C.yel;
    const list = B.list.map(q => ({ ...q, L: 0, k: 0 })), h = QS / 2 - 6, R = 44, lit = q => ({ ...q, st: t < .7 ? q.st : 0 });
    // dot -> [side of the square, corner it rolls to, start]
    const go = [[3, 0, 1, 1, .20], [4, 2, -1, 1, .34], [5, 1, -1, -1, .48], [2, 3, 1, -1, .62]];
    const roll = (i, X, Y, a, len) => { const q = A.list[i], u = easeInOut(span(t, a, a + len), 2.2), dx = X - q.x, dy = Y - q.y, d = Math.hypot(dx, dy); return { ...lit(blend(q, { ...disc(0, 0, R * 2, { H: 40, c: C.ink }), x: X, y: Y }, u, { arc: .10 })), r: q.r - d * u / 70, u }; };
    go.forEach(([i, side, cx, cy, a]) => {
      const b = B.list[side], X = QX + (side === 1 ? -h : side === 0 ? -h : cx * h), Y = QY + (side === 0 ? h : side === 1 ? -h : side === 2 ? h : -h), c0 = a + .62, w = easeInOut(span(t, c0, c0 + .74), 2.3);
      if (t < c0) { list[side] = roll(i, X, Y, a, .62); return; } // rolling
      if (w >= 1) { list[side] = b; return; }
      // unrolling: the roll runs on along the side and leaves the line behind it
      const D = [[1, 0], [1, 0], [0, -1], [0, 1]][side], L = QS * w, r = R * Math.sqrt(1 - w), E = [X + D[0] * QS * w * .985, Y + D[1] * QS * w * .985];
      list[side] = { ...b, x: X + D[0] * (L / 2 - 6), y: Y + D[1] * (L / 2 - 6), L };
      if (r > 5) { const o = disc(E[0], E[1], r * 2, { H: mix(40, 18, w), c: C.ink }); list[60 + side] = { ...o, r: o.r - QS * w / Math.max(r, 12) }; }
    });
    // the first dot is the sun again, the sixth goes into the lower side
    const s = easeInOut(span(t, .26, 1.5), 2.4), sun = blend(lit(A.list[0]), B.list[5], s, { arc: -.35, lift: 80 }); list[5] = s >= 1 ? B.list[5] : { ...sun, c: s < .42 ? DARKC : C.yel, st: s < .42 ? (t < .7 ? 2 : 0) : 1 };
    const e = span(t, .40, 1.12); if (e < 1) list[64] = roll(1, QX - h, QY - h, .40, .72);
    // the letter closes up into the one who stands before the square
    for (let i = 6; i < 15; i++) { const k = (i - 6) / 8, u = easeInOut(span(t, .45 + k * .28, 1.25 + k * .28), 2.6), q = blend(lit(A.list[i]), B.list[4], u, { arc: .22, lift: 60 }); if (u < 1) list[70 + i] = q; }
    if (t >= 1.25) list[4] = B.list[4];
    return { list, view: v };
  }
};
