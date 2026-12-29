/* forms.js : where every piece stands in every scene. One float texture; the vertex shader reads two scenes and moves between them.
 * 1 unit = 100 px of the page, the paper is the plane z = 0, y is up. A piece is w wide and w*16/9 high. */
import * as THREE from 'three';
import { seeded, clamp, mix } from './stage.js';
import { KINDS, HUE } from './art.js';
export const N = 3600, TW = 1200, R169 = 16 / 9, CAM1 = 3.6 / Math.tan(Math.PI / 6);
export const EYE = { x: 0, y: .16, a: 6.12, up: 2.62, lo: 2.7 };
export const CUP = { x: 2.75, z: 1.9, top: 1.55, bottom: -1.95, r1: 1.62, r0: 1.18 };
export const DOOR = { cw: .288, ax: .62, bx: 4.38, y: .66 };
export const BLOB = { x: .2, y: -.63, z: 2.1 };
export const FIELD = { cols: 72, rows: 20, dx: .162, dy: .27, w: .13 };
export const GIANT = 5, FLOW = 250; // FLOW: pieces in the stream of page 3
/* the blink: the upper lid does most of the way, the two meet at MEET of the lower half */
export const MEET = .62;
const Q = (x = 0, y = 0, z = 0, o = 'XYZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));
const PI = Math.PI, TAU = PI * 2;
export const lid = x => Math.pow(Math.max(0, Math.cos(clamp(x / EYE.a, -1, 1) * PI / 2)), .86);

/** page: the page of slide K in PowerPoint for Mac shows only the turn from K - 1 and scene K, 0 = one page plays everything.
 *  What a page never shows is left out, but its random numbers are still drawn: all other pieces stay where they are */
export function buildForms(page = 0) {
  const ROW = 4, H = 10 * ROW * (N / TW), data = new Float32Array(TW * H * 4), has0 = page < 3, has6 = !page || page === 6 || page === 7;
  const at = (f, k, i) => ((f * ROW + k) * N + i) * 4; // N is a whole number of rows of the texture
  const put = (f, i, x, y, z, s, q, o = {}) => {
    let a = at(f, 0, i); data[a] = x; data[a + 1] = y; data[a + 2] = z; data[a + 3] = s; a = at(f, 1, i); data[a] = q.x; data[a + 1] = q.y; data[a + 2] = q.z; data[a + 3] = q.w;
    a = at(f, 2, i); data[a] = layer[i]; data[a + 1] = o.sat ?? 1; data[a + 2] = o.sky ?? 0; data[a + 3] = o.dl ?? rnd2(); a = at(f, 3, i); const m = o.m || [0, 0, 0, 0]; for (let k = 0; k < 4; k++) data[a + k] = m[k] || 0;
  };
  const rnd = seeded(37), rnd2 = seeded(73), layer = new Float32Array(N), byHue = [0, 1, 2, 3, 4, 5].map(h => HUE.map((x, i) => [x, i]).filter(x => x[0] === h).map(x => x[1]));
  const pick = (h, r = rnd) => { const l = byHue[h]; return l[Math.floor(r() * l.length)]; };
  const I = Q(), BACK = Q(0, PI, 0), NONE = i => [0, 0, 0, 0];
  for (let i = 0; i < N; i++) layer[i] = i < 3 ? i : Math.floor(rnd() * KINDS);
  const arm = (th, d) => { const v = ((th / TAU * 4 + d) % 4 + 4) % 4; return Math.floor(v); };

  /* 0 the storm: where the pieces hang at the moment everything stops. 1 what stays: a frame in the shape of an eye */
  const W = []; // the pieces of the frame: position on the screen, depth, width on the screen
  const add = (sx, sy, z, w, q) => W.push({ sx, sy, z, w, q });
  const lean = (r = .5) => [(rnd() - .5) * r, (rnd() - .5) * r];
  for (const side of [1, -1]) {
    const A = side > 0 ? EYE.up : EYE.lo;
    for (let j = 0; j < 118; j++) { // the edge of the eye: small pieces standing like lashes
      const t = (j + .5 + (rnd() - .5) * .5) / 118, x = -EYE.a + 2 * EYE.a * t, y = A * lid(x), dx = .05, sl = A * (lid(x + dx) - lid(x - dx)) / (2 * dx), n = new THREE.Vector2(-sl, 1).normalize();
      const w = .2 + .2 * rnd() + .1 * lid(x), off = w * .9 + rnd() * .05, ang = Math.atan2(n.y, n.x) - PI / 2 + (rnd() - .5) * .5, l = lean(.9);
      add(EYE.x + x + n.x * off, EYE.y + side * (y + n.y * off), .12 + rnd() * .5, w, Q(l[0], l[1], side * ang, 'ZXY')); W[W.length - 1].lash = 1;
    }
    for (let j = 0; j < 86; j++) {
      const t = (j + .5 + (rnd() - .5) * .9) / 86, x = -6.6 + 13.2 * t, y = A * lid(x), dx = .05, sl = Math.abs(x) < EYE.a - .1 ? A * (lid(x + dx) - lid(x - dx)) / (2 * dx) : 0, n = new THREE.Vector2(-sl, 1).normalize();
      const w = .42 + .34 * rnd(), off = w * .95 + .16 + rnd() * .5, l = lean(1.1);
      add(EYE.x + x + n.x * off, EYE.y + side * (y + n.y * off), .7 + rnd() * .9, w, Q(l[0], l[1], (rnd() - .5) * 1.5 + .35 * side, 'ZXY'));
    }
  }
  // how far outside the eye a point of the screen lies (inside: -1). From the nearest place of the edge outwards, as long as it can still get closer; below lim the exact number does not matter
  const dist = (x, y, lim = 0) => { const X = x - EYE.x, Y = y - EYE.y, A = Y > 0 ? EYE.up : EYE.lo, B = Math.abs(Y); if (Math.abs(X) >= EYE.a) return Math.hypot(Math.abs(X) - EYE.a, Y); if (!(B > A * lid(X))) return -1; let m = Math.min(9, Math.abs(A * lid(X) - B)); for (let k = 1; k <= 12 && m >= lim && k * .22 < m + .001; k++) for (let j = -k; j <= k; j += 2 * k) { const q = X + j * .22; if (Math.abs(q) <= EYE.a) m = Math.min(m, Math.hypot(q - X, A * lid(q) - B)); } return m; };
  let guard = 0; const big = []; // the big ones in the corners, close to the lens
  while (big.length < 74 && guard++ < 9000) { const x = (rnd() - .5) * 14.6, y = (rnd() - .5) * 8.8, tx = (x - EYE.x) / EYE.a * PI / 2; if (Math.abs(tx) < 1 && Math.abs(y - EYE.y) - .75 < (y > EYE.y ? EYE.up : EYE.lo) * (1 - tx * tx / 2)) continue; // surely in or at the eye (the lid is never lower than this parabola)
    const d = dist(x, y, .75); if (d < .75) continue; const w = clamp(.5 + (d - .7) * .52 + rnd() * .3, .6, 1.75); if (d < w * 1.02) continue; if (big.some(b => Math.hypot(b[0] - x, b[1] - y) < (b[2] + w) * .43)) continue; big.push([x, y, w]); const l = lean(.5); add(x, y, 1.7 + Math.min(1.7, d * .7) + rnd() * .5, w, Q(l[0], l[1], (rnd() - .5) * 1.3, 'ZXY')); }
  W.reverse(); const ids1 = []; W.forEach((c, k) => { const i = 6 + k; ids1.push(i); const s = (CAM1 - c.z) / CAM1, th = Math.atan2(c.sy, c.sx), d = Math.max(0, dist(c.sx, c.sy)); const h = arm(th + .3, d * .55 + (rnd() - .5) * .7); layer[i] = rnd() < .2 ? Math.floor(rnd() * KINDS) : pick(h); if (layer[i] === 0 && c.w < .5) layer[i] = 9;
    c.x = c.sx * s; c.y = c.sy * s; put(1, i, c.x, c.y, c.z, c.w * s, c.q, { dl: rnd() }); put(0, i, c.x, c.y, c.z, c.w * s, c.q, { m: [1, c.lash ? 1 : 0, 0, 0] }); });
  const inW = new Set(ids1), behind = [];
  for (let i = 0; i < N; i++) if (!inW.has(i)) {
    const z = i < 3 ? 1.2 : mix(-46, CAM1 + 2.4, rnd()), th = rnd() * TAU, r = 2.75 + Math.pow(rnd(), 1.6) * 5 + .4 * Math.sin(z * .35 + th * 2) + (z > .5 ? 1.5 : 0), x = Math.cos(th) * r, y = Math.sin(th) * r * .92, w = .75 + rnd() * .75;
    if (i > 2) layer[i] = rnd() < .16 ? Math.floor(rnd() * KINDS) : pick(arm(th, z * .05 + (rnd() - .5) * .5));
    if (i > 47 && z > 3.35) behind.push(i);
    if (!has0) { rnd(); rnd(); rnd(); rnd(); if (i) rnd(); rnd2(); continue; }
    const n = new THREE.Vector3(-Math.cos(th) * .85 + (rnd() - .5) * .7, -Math.sin(th) * .85 + (rnd() - .5) * .7, 1).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n).multiply(Q(0, 0, th + PI / 2 + (rnd() - .5) * .6 + (rnd() < .5 ? 0 : PI)));
    if (i === 0) put(0, 0, 0, .16 * (CAM1 - 2.2) / CAM1, 2.2, 2.05, Q(0, 0, -.045), { m: [0, 0, 0, 0] }); else put(0, i, x, y, z, w, q, { m: [0, rnd(), 0, 0] });
  }
  // the lids: pieces that hang behind the lens when everything stops. m: place across the eye, place between the lashes and the frame, which lid
  if (has0) { const nx = 26, up = 5, need = nx * (up + 5); if (behind.length < need) throw new Error('lids ' + behind.length); let k = 0; for (let c = 0; c < nx; c++) for (let r = 0; r < up + 5; r++) { // two rows of ink (the lash line, the lashes), then skin
      const i = behind[k++], ink = r < 2, top = r < up + 2, x = ((c + .5 + (ink ? 0 : r % 2 ? .25 : -.25)) / nx * 2 - 1) * (EYE.a + (ink ? -.1 : .05)), a = at(0, 3, i); data[a + 1] = x; data[a + 2] = ink ? r : top ? (r - 2) / (up - 1) : (r - up - 2) / 2; data[a + 3] = ink ? 2 : top ? 1 : -1; } }

  /* 2 the wall of white backs. Every slot takes the nearest piece of the frame, so that no path crosses the picture */
  const used2 = [], free = new Set(ids1), cw = .82, ch = cw * R169, slots = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 17; c++) slots.push([(c - 8) * (cw + .012), (2.5 - r) * (ch + .014), c, r]);
  slots.sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1])).forEach(s => { let best = -1, bd = 1e9; for (const i of free) { const a = at(1, 0, i), x = data[a] - s[0], y = data[a + 1] - s[1], d = Math.sqrt(x * x + y * y) - data[a + 3] * .8; if (d < bd) { bd = d; best = i; } } free.delete(best); used2.push(best);
    const X = s[0] * 100 + 640, Y = 360 - s[1] * 100, edge = Math.max(Math.abs(s[0]) - 5.0, (Math.abs(s[1]) - 2.15) * 1.0), out = clamp(edge / 1.1), quiet = X > 60 && X < 1180 && Y > 60 && Y < 660 ? 1 : 0;
    const lift = .07 + out * (.2 + .5 * rnd()); put(2, best, s[0], s[1], quiet ? .02 + .002 * ((s[2] * 3 + s[3] * 5) % 7) : lift, quiet ? cw * 1.045 : cw, Q((rnd() - .5) * .5 * out, PI + (rnd() - .5) * .6 * out, (rnd() - .5) * .08 * out), { m: [1 - quiet, 0, 0, 0], dl: clamp((s[0] + 6.8) / 13.6) }); });

  /* 3 the stream: the pieces of the wall first, then new ones */
  const s3 = [...used2, ...ids1.filter(i => !used2.includes(i))].slice(0, FLOW); if (!s3.includes(GIANT)) s3[FLOW - 1] = GIANT;
  s3.forEach((i, k) => { const a = rnd() * TAU, r = Math.sqrt(rnd()); put(3, i, 0, 0, 0, .4 + rnd() * .22, Q(0, 0, rnd() * TAU), { sat: .96, dl: rnd(), m: [(k * .61803398875) % 1, Math.cos(a) * r, Math.sin(a) * r, k < 118 ? k : -1] }); });

  /* 4 one piece, as high as the room */
  put(4, GIANT, 3.3, 0, 1.6, 3.95, I, { m: [0, 0, 0, 2] });

  /* 5 a day: 1,440 pieces, one a minute */
  const g4 = 38; for (let k = 0; k < 1440; k++) { const c = Math.floor(k / FIELD.rows), r = k % FIELD.rows; put(5, k + 100, (c - 35.5) * FIELD.dx, (r - 9.5) * FIELD.dy, .012, FIELD.w, BACK, { dl: clamp(Math.abs(c - 44) / 45), m: [k, ((k % g4) + .5) / g4 - .5, (Math.floor(k / g4) + .5) / g4 - .5, 1] }); }
  if (GIANT >= 100) throw new Error('giant');

  /* 6 a potato that can be a brain, peeled in one spiral */
  if (has6) potato(put, rnd); else for (let i = 0; i < 1440 * 3; i++) rnd();

  /* 7 two doors, a hundred panes each. The peel arrives row by row */
  const cwD = DOOR.cw, chD = cwD * R169, leave = [[], []]; const slot7 = [];
  for (let d = 0; d < 2; d++) { const r7 = seeded(500 + d), order = Array.from({ length: 100 }, (_, i) => i); const sh = order.map(v => [r7(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); const before = d ? 86 : 52, after = d ? 82 : 42; const rank = new Array(100); sh.forEach((v, i) => { rank[v] = i; }); let fl = 0;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { const n = r * 10 + (r % 2 ? 9 - c : c), col = n % 10, row = 9 - Math.floor(n / 10); const s = d * 100 + r * 10 + c; const cx = d ? DOOR.bx : DOOR.ax, x = cx + ((r % 2 ? 9 - c : c) - 4.5) * cwD, y = DOOR.y + (4.5 - r) * chD, k = rank[r * 10 + c]; const lit = k < after ? 1 : k < before ? 2 : 0; slot7.push({ s, d, x, y, lit, cx, r7: r7() }); } }
  const fallen = [0, 0]; const groups = Array.from({ length: 200 }, () => []); for (let k = 0; k < 1440; k++) groups[Math.floor(k / 7.2)].push(k + 100);
  slot7.forEach((s, si) => { const lead = groups[si][0]; layer[lead] = layer[lead] === 16 ? 9 : layer[lead]; groups[si].forEach((i, j) => { const z = .16; if (j) { put(7, i, s.x, s.y, z - .04, 0, I, { sat: .5, dl: si / 200 }); return; }
      if (s.lit === 2) { const n = fallen[s.d]++, tot = s.d ? 4 : 10, fx = s.cx + (n - (tot - 1) / 2) * .3 + (seeded(n + 9)() - .5) * .1, fy = -2.62 - (n % 3) * .05; put(7, i, fx, fy, .1 + n * .012, cwD * .92, Q(0, 0, 1.2 + n * 1.9), { sat: 0, dl: si / 200, m: [s.x, s.y, z, 1 + n * .05] }); }
      else put(7, i, s.x, s.y, z, cwD * .93, s.lit ? I : BACK, { sat: s.lit ? .62 : .3, dl: si / 200, m: [s.d ? 1 : 0, 0, 0, 0] }); }); });

  /* 8 a day of screen time: 314 pieces, one a minute; 153 of them have become a window */
  const sw = .4, sh8 = sw * R169, cells = []; for (let k = 0; k < 314; k++) { const c = Math.floor(k / 10), r = k % 10; cells.push([6.4 - sw * (c + .5), (4.5 - r) * sh8, c, r, k]); }
  const pool = []; groups.forEach((g, si) => pool.push([slot7[si].x, slot7[si].y, g[0], 1])); groups.forEach((g, si) => { if (pool.length < 314) pool.push([slot7[si].x, slot7[si].y, g[1], 0]); });
  const left = [...pool].sort((a, b) => b[0] - a[0]), cs = [...cells]; for (let c = 0; c < 32; c++) { const col = left.splice(0, Math.min(10, left.length)).sort((a, b) => b[1] - a[1]); col.forEach((p, j) => { const q = cs[c * 10 + j]; const sky = q[4] < 153; put(8, p[2], q[0], q[1], .02 + .0015 * ((q[2] * 3 + q[3] * 5) % 7), sw * 1.03, sky ? I : BACK, { sat: sky ? 1 : 0, sky: 1, dl: clamp(Math.hypot(q[0] - 2.5, q[1]) / 12.5), m: [sky ? 1 : 0, rnd(), 0, 0] }); }); }
  /* 9 nothing */
  // a hidden piece knows where to come from: the place of the next scene that shows it
  for (let i = 0; i < N; i++) for (let f = 1; f <= 9; f++) { if (f === 6 && !has6 && i > 99 && i < 1540) continue; const a = at(f, 0, i); if (data[a + 3] === 0 && data[a] === 0 && data[a + 1] === 0) { const b = at(f, 1, i); data[b + 3] = 1; data[at(f, 2, i)] = layer[i]; data[at(f, 2, i) + 1] = 1; data[at(f, 2, i) + 3] = rnd2(); } else data[at(f, 2, i)] = layer[i]; }
  for (let i = 0; i < N; i++) data[at(0, 2, i)] = layer[i];
  const tex = new THREE.DataTexture(data, TW, H, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true; tex.minFilter = tex.magFilter = THREE.NearestFilter;
  const last = [N, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let f = 1; f < 10; f++) for (let i = 0; i < N; i++) if (data[at(f, 0, i) + 3] > 0) last[f] = i + 1;
  return { tex, last, W: W.length };
}

/* 6 a potato that can be a brain, peeled in one spiral */
function potato(put, rnd) {
  const pot = (la, lo, o = {}) => { const cl = Math.cos(la), x = Math.cos(lo) * cl, z = Math.sin(lo) * cl, y = Math.sin(la); const b = 1 + .1 * Math.sin(x * 2.3 + 1) + .07 * Math.sin(y * 3.1 + z * 2.2) + .05 * Math.sin(x * 4.2 - z * 3.6) - .05 * Math.exp(-((x - .5) ** 2 + (y - .3) ** 2 + (z - .7) ** 2) * 14) - .05 * Math.exp(-((x + .4) ** 2 + (y + .2) ** 2 + (z - .85) ** 2) * 18); return new THREE.Vector3(x * 2.75 * b, (y * 1.86 + .16 * x * x) * b, z * 1.8 * b).multiplyScalar(.63); };
  const crease = (x, y, z) => { const a = Math.abs(z), f = Math.sin(7.2 * x + 2.4 * Math.sin(3.3 * y + 2 * a) + 1.5 * Math.sin(4.1 * a + 1)), g = Math.sin(6.6 * y + 2.2 * Math.sin(2.9 * x + 1.3) - 3.2 * a); return Math.max(Math.exp(-f * f * 9), .85 * Math.exp(-g * g * 12), Math.exp(-z * z * 70) * (y > -.4 ? 1 : 0)); };
  const brain = (la, lo) => { const cl = Math.cos(la), x = Math.cos(lo) * cl, z = Math.sin(lo) * cl, y = Math.sin(la); // two halves, folds, a small one behind and below
    const cr = crease(x, y, z); const groove = Math.exp(-z * z * 60) * Math.max(0, y + .35); const b = 1.03 - .13 * cr - .3 * groove; const back = Math.exp(-((x - .72) ** 2 + (y + .62) ** 2) * 9) * .16; return new THREE.Vector3(x * (2.45 + .15 * (x < 0)) * (b + back), (y * (y < 0 ? 1.45 : 2.02) + .1) * b, z * 1.95 * b).multiplyScalar(.62); };
  const order6 = []; { const turns = 21, M = 6000; let acc = [0]; const P = t => { const la = PI / 2 - t * PI, lo = t * turns * TAU; return [la, lo]; }; let prev = pot(...P(0)); for (let k = 1; k <= M; k++) { const p = pot(...P(k / M)); acc.push(acc[k - 1] + p.distanceTo(prev)); prev = p; } let j = 0; for (let k = 0; k < 1440; k++) { const L = (k + .5) / 1440 * acc[M]; while (acc[j] < L) j++; order6.push(P(j / M)); } }
  // the eyes of the potato: buds of pieces that kept their colour
  const buds = [[.62, .95], [.18, 2.25], [-.38, 1.35], [.5, 1.75], [-.1, .35], [-.55, 2.5], [.75, 2.9], [.2, 4.3], [-.4, 5.2], [.4, 5.7]], bud = new Map();
  const sn = order6.map(x => Math.sin(x[0])), cs = order6.map(x => Math.cos(x[0]));
  buds.forEach(([la, lo], b) => { const sl = Math.sin(la), cl = Math.cos(la), near = []; // the five nearest pieces that are still free, in order
    for (let k = 0; k < 1440; k++) { if (bud.has(k)) continue; const d = Math.acos(clamp(sn[k] * sl + cs[k] * cl * Math.cos(order6[k][1] - lo), -1, 1)); if (near.length > 4 && d >= near[4][0]) continue; let j = near.length; while (j && near[j - 1][0] > d) j--; near.splice(j, 0, [d, k]); near.length = Math.min(5, near.length); }
    near.forEach(([, k], j) => bud.set(k, [b, j])); });
  order6.forEach(([la, lo], k) => { const nrm = (f, a, b, p = f(a, b)) => { const e = .02, u = f(a, b + e).sub(f(a, b - e)), v = f(a + e, b).sub(f(a - e, b)); const n = v.cross(u).normalize(); return n.dot(p) < 0 ? n.negate() : n; }; const p = pot(la, lo), b = brain(la, lo), n = nrm(pot, la, lo, p), up = new THREE.Vector3(0, 1, 0), t = new THREE.Vector3().crossVectors(up, n).normalize(), v = new THREE.Vector3().crossVectors(n, t), m = new THREE.Matrix4().makeBasis(t, v, n); const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(Q((rnd() - .5) * .18, (rnd() - .5) * .2, (rnd() - .5) * .3));
    const nb = nrm(brain, la, lo, b), bd = bud.get(k); if (bd) { const [bi, j] = bd, an = j / 5 * TAU + bi; // a small flower of five
      const c = buds[bi], cn = nrm(pot, c[0], c[1]), cb = nrm(brain, c[0], c[1]), cp = pot(c[0], c[1]), bp = brain(c[0], c[1]); const T1 = new THREE.Vector3().crossVectors(up, cn).normalize(), T2 = new THREE.Vector3().crossVectors(cn, T1), out = T1.clone().multiplyScalar(Math.cos(an)).addScaledVector(T2, Math.sin(an));
      const y1 = out.clone().multiplyScalar(.8).addScaledVector(cn, .6).normalize(), z1 = cn.clone().addScaledVector(y1, -cn.dot(y1)).normalize(), x1 = new THREE.Vector3().crossVectors(y1, z1), qq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x1, y1, z1));
      const o1 = cp.clone().addScaledVector(y1, .2), o2 = bp.clone().addScaledVector(y1, .2); put(6, k + 100, o1.x, o1.y, o1.z, .21, qq, { sat: 1, sky: 0, dl: k / 1440, m: [o2.x, o2.y - .1, o2.z, Math.round((Math.atan2(cb.z, cb.x) / TAU + .5) * 100) + Math.acos(clamp(cb.y, -1, 1)) / PI * .99] }); return; }
    put(6, k + 100, p.x, p.y, p.z, .155, q, { sat: 0, sky: .45 * crease(Math.cos(lo) * Math.cos(la), Math.sin(la), Math.sin(lo) * Math.cos(la)), dl: k / 1440, m: [b.x, b.y - .1, b.z, Math.round((Math.atan2(nb.z, nb.x) / TAU + .5) * 100) + Math.acos(clamp(nb.y, -1, 1)) / PI * .99] }); });
}
