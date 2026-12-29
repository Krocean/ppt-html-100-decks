/* The other places of the deck. Every one of them is a set of exactly the same number of points. */
import { mix } from './stage.js';
import { Bag, dice, ground } from './city.js';

/* ---------- 2: a wide crossing, really measured: rays from one sensor, boxes, posts and balls in the way ---------- */
export const THINGS = [];                                        // the twelve moving things: { d, a }
export function crossing(N) {
  const R = dice(21), b = new Bag(N + 9000), box = [], post = [], ball = [];                  // box: cx cy cz hx hy hz cos sin id refl ; post: x z r y0 y1 id refl ; ball: x y z r id refl
  const B = (x, z, hx, hz, y0, y1, rot, id, I) => box.push([x, (y0 + y1) / 2, z, hx, (y1 - y0) / 2, hz, Math.cos(rot), Math.sin(rot), id, I]);
  const car = (x, z, rot, id, big) => { if (big) { B(x, z, 1.25, 5.4, .4, 3.1, rot, id, .9); return; } B(x, z, .92, 2.25, .28, .82, rot, id, .9); B(x + Math.sin(rot) * .1, z, .78, 1.15, .82, 1.45, rot, id, .6); };
  const man = (x, z, id) => { const h = 1.55 + R() * .25; post.push([x - .1, z, .075, 0, .85, id, .8], [x + .12, z + .18, .075, 0, .85, id, .8], [x, z + .05, .19, .85, h - .28, id, 1], [x - .24, z + .1, .05, .9, h - .32, id, .8], [x + .25, z - .06, .05, .9, h - .32, id, .8]); ball.push([x, h - .12, z + .05, .125, id, 1]); };
  let id = 0; const T = (x, z, f, ...a) => { id++; THINGS.push({ d: Math.hypot(x, z), a: Math.atan2(x, -z), x, z }); f(x, z, ...a); };
  T(-10, -7, (x, z) => car(x, z, 1.5, id)); T(12, 3, (x, z) => car(x, z, 1.7, id)); T(3.6, 17, (x, z) => car(x, z, 0, id)); T(-7, 22, (x, z) => car(x, z, .1, id)); T(-31, -6, (x, z) => car(x, z, 1.5, id, 1)); T(26, -13, (x, z) => car(x, z, 1.45, id)); T(1.5, -47, (x, z) => car(x, z, .05, id));
  T(7.5, -9, (x, z) => man(x, z, id)); T(-4.5, -13, (x, z) => man(x, z, id)); T(-17, 8, (x, z) => man(x, z, id)); T(19, 12, (x, z) => man(x, z, id));
  T(-20, -21, (x, z) => { B(x, z, .06, .75, .3, .9, .7, id, .9); post.push([x - .35, z - .35, .05, 0, .66, id, 1], [x + .4, z + .4, .05, 0, .66, id, 1], [x, z, .17, .8, 1.5, id, 1]); ball.push([x, 1.66, z, .125, id, 1]); });
  for (const [x, z, hx, hz, h] of [[-66, -58, 20, 16, 58], [-30, -84, 14, 14, 26], [62, -60, 17, 20, 74], [28, -92, 12, 16, 38], [-72, 10, 14, 24, 32], [78, 4, 18, 22, 44], [-60, 58, 18, 16, 24], [62, 60, 16, 18, 50], [-100, -30, 14, 16, 70], [2, -128, 20, 10, 60], [104, -44, 14, 14, 90]]) B(x, z, hx, hz, 0, h, 0, 0, .8);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + R() * .1, r = 43 + R() * 4; if (Math.abs(Math.sin(a) * r) < 12 || Math.abs(Math.cos(a) * r) < 12) continue; const x = Math.sin(a) * r, z = -Math.cos(a) * r; post.push([x, z, .18, 0, 3, 0, .5]); ball.push([x, 4.6, z, 1.9 + R() * .7, 0, .6]); }
  for (const [x, z] of [[-14, -14], [14.5, -14.5], [-14.5, 14.5], [14, 14]]) { post.push([x * 1.55, z * 1.55, .11, 0, 6.4, 0, 1]); B(x * 1.42, z * 1.55, 1.7, .1, 6.1, 6.7, 0, 0, 1.5); }
  const H = 2.05, rows = 236, want = N, cols = 1000, enough = want * 1.4;
  const paint = (x, z) => { const ax = x < 0 ? -x : x, az = z < 0 ? -z : z; let I = .2 + (R() < .5 ? .05 : 0);
    for (let q = 0; q < 2; q++) { const u = q ? az : ax, v = q ? ax : az; if (u > 11.3 || v < 11.5) continue; if (u < 11 && v < 15.5 && v > 11.5 && Math.floor(u / .9 + 100) % 2) I = 1.35; if (v > 17) { const e = u % 3.6 - .1; if (e < .13 && e > -.13 && u < 11.3 && (u < .3 || Math.floor(v / 2.5) % 2)) I = 1.3; } if (v > 16.38 && v < 16.82 && u < 11) I = 1.5; }
    const d = ax - az; if (d < 2.6 && d > -2.6 && ax < 10.5 && Math.floor((ax + az) / 1.3) % 2) I = 1.1; const r = ax * ax + az * az; if (r > 39.88 * 39.88 && r < 40.12 * 40.12) I = 1.5; return I; };
  // only the things near a direction can be hit: every column of rays first picks those whose width it crosses
  const flat = l => l.flatMap(q => { const x = q[0], z = l === post ? q[1] : q[2], r = l === box ? Math.hypot(q[3], q[5]) : l === post ? q[2] : q[3], d = Math.hypot(x, z); return [...q, ...new Array(10 - q.length).fill(0), Math.atan2(x, -z), d <= r ? 9 : Math.asin(Math.min(1, r / d)) + .003, d - r - 1e-6]; });   // + direction, half width, how near it comes
  const BX = new Float64Array(flat(box)), PO = new Float64Array(flat(post)), BA = new Float64Array(flat(ball)), pick = (all, out, a) => { let n = 0; for (let o = 0; o < all.length; o += 13) { let e = Math.abs(a - all[o + 10]); if (e > Math.PI) e = 6.283185307179586 - e; if (e < all[o + 11]) out[n++] = o; } return n; };
  const bs = new Uint16Array(box.length), ps = new Uint16Array(post.length), ls = new Uint16Array(ball.length), hits = new Float64Array(Math.ceil(enough + rows) * 5); let nh = 0;
  const up = new Float64Array(rows), flatw = new Float64Array(rows); for (let i = 0; i < rows; i++) { const v = (i + .5) / rows, e = v < .72 ? -.62 * Math.pow(1 - v / .72, 1.75) - .012 : (v - .72) / .28 * .62; up[i] = Math.sin(e); flatw[i] = Math.cos(e); }
  for (let j = 0; j < cols && nh < enough; j++) { const a = (j + .5) / cols * 6.2832 - Math.PI, nb = pick(BX, bs, a), np = pick(PO, ps, a), nl = pick(BA, ls, a), sa = Math.sin(a), ca = Math.cos(a);
    for (let i = 0; i < rows; i++) { const da = (R() - .5) * .0025, d2 = da * da, sd = da * (1 - d2 / 6), cd = 1 - d2 / 2 + d2 * d2 / 24, ce = flatw[i], dx = (sa * cd + ca * sd) * ce, dy = up[i], dz = -(ca * cd - sa * sd) * ce; let t = dy < -1e-4 ? -H / dy : 1e9, I = -1, id = 0, reach = t * ce;      // reach: how far over the ground the ray gets, what is not nearer cannot be hit
      for (let k = 0; k < nb; k++) { const o = bs[k]; if (BX[o + 12] >= reach) continue; const qx = BX[o], y = H - BX[o + 1], qz = BX[o + 2], c = BX[o + 6], s = BX[o + 7], hy = BX[o + 4], ox = -qx * c + qz * s, oz = -qx * s - qz * c, ex = dx * c - dz * s, ez = dx * s + dz * c;
        let a1 = (-BX[o + 3] - ox) / ex, a2 = (BX[o + 3] - ox) / ex, u = (-hy - y) / dy, v = (hy - y) / dy; if (a1 > a2) { const w = a1; a1 = a2; a2 = w; } if (u > v) { const w = u; u = v; v = w; } if (u > a1) a1 = u; if (v < a2) a2 = v; u = (-BX[o + 5] - oz) / ez; v = (BX[o + 5] - oz) / ez; if (u > v) { const w = u; u = v; v = w; } if (u > a1) a1 = u; if (v < a2) a2 = v;
        if (a1 > 0 && a1 < a2 && a1 < t) { if (!BX[o + 8] && hy > 8) { const yy = H + dy * a1, g = yy / 3.4, w = (dx + dz) * a1 / 2.6; if (yy > 4 && g - Math.floor(g) > .32 && w - Math.floor(w) > .2) continue; } t = a1; reach = t * ce; I = BX[o + 9]; id = BX[o + 8]; } }   // through a window the ray goes on
      if (np) { const aa = dx * dx + dz * dz; for (let k = 0; k < np; k++) { const o = ps[k]; if (PO[o + 12] >= reach) continue; const x = PO[o], z = PO[o + 1], r = PO[o + 2], bb = -(x * dx + z * dz), D = bb * bb - aa * (x * x + z * z - r * r); if (D < 0) continue; const n = (-bb - Math.sqrt(D)) / aa, y = H + dy * n; if (n > 0 && n < t && y > PO[o + 3] && y < PO[o + 4]) { t = n; reach = t * ce; I = PO[o + 6]; id = PO[o + 5]; } } }
      for (let k = 0; k < nl; k++) { const o = ls[k]; if (BA[o + 12] >= reach) continue; const x = BA[o], oy = H - BA[o + 1], z = BA[o + 2], r = BA[o + 3], bb = -x * dx + oy * dy - z * dz, D = bb * bb - (x * x + oy * oy + z * z - r * r); if (D < 0) continue; const n = -bb - Math.sqrt(D); if (n > 0 && n < t) { t = n + (BA[o + 4] ? 0 : R() * .5); I = BA[o + 5]; id = BA[o + 4]; } }
      if (t > 190) continue; const x = dx * t, y = H + dy * t, z = dz * t, o = nh++ * 5; hits[o] = x; hits[o + 1] = y > 0 ? y : 0; hits[o + 2] = z; hits[o + 3] = I < 0 ? paint(x, z) : I; hits[o + 4] = id; } }
  // thin the hits evenly to the number one sensor returns in a tenth of a second
  const k = nh / want; for (let i = 0; i < want; i++) { const o = Math.min(nh - 1, Math.floor(i * k)) * 5, y = hits[o + 1], id = hits[o + 4]; b.add(hits[o], y, hits[o + 2], hits[o + 3] * (id ? 1.9 : y > .2 ? 1.5 : 1), 12, id, R()); }
  b.hits = nh; return b;
}
/** a small car for the middle of the crossing, as its own few boxes of points is not needed: the sensor cannot see itself */

/* ---------- 3: the ring roads: length of a ring = rides in a week, height = date, one bead = 1,000 rides ---------- */
export const WEEKS = [[2023.5, 10, '2023년 무렵', '1만'], [2024.37, 50, '2024년 5월', '5만'], [2024.63, 100, '2024년 8월', '10만'], [2025.15, 200, '2025년 2월', '20만'], [2025.30, 250, '2025년 4월', '25만'], [2026.42, 500, '2026년 상반기', '50만'], [2026.96, 925, '2026년 12월', '92만 5천']];
export const RK = 46 / 925, yearY = y => (y - 2023.5) * 9.6 + 1.2;
export function rings(N) {
  const R = dice(31), b = new Bag(N + 9000); let beads = 0;
  WEEKS.forEach(([yr, n], q) => { const r = n * RK, y = yearY(yr), sp = .10 + .022 / Math.max(.3, r);
    for (let i = 0; i < n; i++) { beads++; const a = i / n * 6.2832; for (let k = 0; k < 21; k++) { const t = R() * 6.28, z = R() * 2 - 1, w = Math.sqrt(1 - z * z) * .10; const rr = r + Math.cos(t) * w, aa = a + Math.sin(t) * w * 1.1 / Math.max(r, .3); b.add(Math.sin(aa) * rr, y + .16 + z * .07, -Math.cos(aa) * rr, 2.6, 7, sp, R()); } }
    const wd = .22 + r * .034, L = 6.2832 * r; for (const e of [-1, 1]) { const m = Math.max(90, L * 18); for (let i = 0; i < m; i++) { const a = i / m * 6.2832; b.add(Math.sin(a) * (r + e * wd), y, -Math.cos(a) * (r + e * wd), 1.0, 8, 0, R()); } }
    for (const e of [-.34, .34]) for (let i = 0; i < L * 9; i++) { const a = Math.floor(i / 9 / 1.6) * 1.6 / r + (i % 9) * .10 / r; b.add(Math.sin(a) * (r + e * wd), y, -Math.cos(a) * (r + e * wd), .9, 8, 0, R()); }
    for (let i = 0; i < L * 22; i++) { const a = i / (L * 22) * 6.2832; for (const e of [-1, 1]) b.add(Math.sin(a) * (r + e * wd), y - .10 - r * .012 * R(), -Math.cos(a) * (r + e * wd), .5, 8, 0, R()); }
    const m = L * (46 + r * 2.2); for (let i = 0; i < m; i++) { const a = R() * 6.2832, rr = r + (R() * 2 - 1) * wd; b.add(Math.sin(a) * rr, y, -Math.cos(a) * rr, .26, 8, 0, R()); }
    const piers = Math.max(3, Math.round(L / 9)); for (let k = 0; k < piers; k++) { const a = k / piers * 6.2832; for (let h = 0; h < y; h += .12) b.add(Math.sin(a) * r, h, -Math.cos(a) * r, .34, 8, 0, R()); } });
  b.beads = beads;
  for (let i = b.n; i < N; i++) { const r = 1 + Math.sqrt(R()) * 74, st = Math.round(r / .9) * .9, a = R() * 6.2832; b.add(Math.sin(a) * st, 0, -Math.cos(a) * st, .20, 5, 0, R()); }
  return b;
}

/* ---------- 4: a road as long as 25.3 million miles, a post for every claim ---------- */
export const ROAD = 253;                                          // 1 m = 100,000 miles
export function posts(N) {
  const R = dice(41), b = new Bag(N + 9000);
  const one = (side, i, m) => { for (let k = 0; k < m; k++) { const f = R(), h = 7; let x, z, y, I; if (f < .62) { const e = Math.floor(R() * 4); y = Math.floor(R() * 30) / 30 * h; const u = (R() * 2 - 1) * .42; x = e < 2 ? (e ? .42 : -.42) : u; z = e < 2 ? u : (e > 2 ? .42 : -.42); I = 1.15; } else if (f < .86) { const e = R() < .5 ? 1 : -1; y = R() * h; x = e * .42; z = (R() < .5 ? 1 : -1) * .42; I = 1.9; } else { y = h; x = (R() * 2 - 1) * .42; z = (R() * 2 - 1) * .42; I = 1.7; } b.add(side * 8.6 + x, y, z, I, 6, side * i, R()); } };
  for (let i = 1; i <= 78; i++) one(-1, i, 860); for (let i = 1; i <= 9; i++) one(1, i, 1500);
  for (let z = 10; z > -ROAD - 6; z -= .05) for (const x of [-6.6, 6.6]) b.add(x, 0, z, 1, 5, 0, R());
  for (let z = 4; z > -ROAD; z -= 10) for (const x of [-.12, 0, .12]) for (let u = 0; u < 4.5; u += .07) b.add(x, 0, z - u, 1.6, 5, 0, R());
  for (let i = b.n; i < N; i++) { const z = 12 - Math.pow(R(), 1.5) * (ROAD + 12), s = Math.round(z / (.25 + Math.abs(z) * .006)) * (.25 + Math.abs(z) * .006); b.add((R() * 2 - 1) * 14, 0, s, .22, 5, 0, R()); }
  return b;
}

/* ---------- 5: one line for every tenth of a second, while the car brakes from 17 to 6 mph ---------- */
export function brake(N) {
  const R = dice(51), b = new Bag(N + 9000), zs = []; let z = 9, v = 17 * .44704; for (let i = 0; i < 16; i++) { zs.push(z); z -= v * .1; } while (v > 6 * .44704) { zs.push(z); z -= v * .1; v -= .36; } zs.push(z);
  const n = zs.length, per = Math.floor(N * .55 / n);
  zs.forEach((q, k) => { for (let i = 0; i < per; i++) { const x = (R() * 2 - 1) * 1.45; b.add(x, .004, q + (R() - .5) * .02, .18 + .10 * k / n, 5, 0, R()); } });
  for (let i = b.n; i < N; i++) { const s = 9 - R() * 48; b.add((R() < .5 ? -1 : 1) * (1.9 + R() * R() * 26), 0, Math.round(s / .5) * .5, .03, 5, 0, R()); }
  b.stop = z; return b;
}

/* ---------- 6: the ladder of nines ---------- */
export const STEP = 27, RISE = 15, LAD = -4;
export function nines(N, mask) {                                 // mask: points inside a "9", -.5...5
  const R = dice(61), b = new Bag(N + 9000), K = 5;
  for (let k = 0; k < K; k++) { const s = 16 + k * STEP, y = s * RISE / STEP + 1.4, h = 15; for (let i = 0; i < 13000; i++) { const m = mask[Math.floor(R() * mask.length)], row = Math.round(m[1] * 60) / 60, face = R(); b.add(LAD + (face < .74 ? 0 : (R() - .5) * 2.4), y + .5 * h + row * h, -s - m[0] * h, face < .74 ? (m[2] ? 2.1 : .70) : .3, 5, 0, R()); } }
  const road = (x0, kind, n) => { for (let i = 0; i < n; i++) { const s = 2 + Math.pow(R(), 1.2) * (K * STEP + 40), e = R(), st = .30 + s * .004, q = Math.round(s / st) * st; const edge = e < .28 ? -1 : e < .56 ? 1 : 0; const x = edge ? edge * 2.6 : (R() * 2 - 1) * 2.6; b.add(x0 + x, 0, -(edge ? s : q), edge ? 1.5 : .34, kind, x0 < 0 ? 1 : 0, R()); } };
  road(LAD, 10, 26000); road(10, 10, 30000);
  for (let i = b.n; i < N; i++) { const s = -6 + Math.pow(R(), 1.3) * 220, g = .5 + Math.max(0, s) * .02; b.add(Math.round((R() * 2 - 1) * 20) * 3.2, 0, -s, .30, 5, 0, R()); }
  return b;
}

/* ---------- 7: the wall ---------- */
export const WALLZ = -13.2;
export function wall(N) {
  const R = dice(71), b = new Bag(N + 9000);
  for (let y = 0; y < 21; y += .115) for (let x = -34; x < 34; x += .135 + R() * .03) { const seam = Math.abs((x + 100) % 4 - 2) > 1.94 || Math.abs(y % 5.2) < .10, bolt = Math.hypot((x + 100) % 4 - 2 - 1.7, y % 5.2 - .5) < .14; b.add(x, y, WALLZ, bolt ? 2.4 : seam ? .05 : .42 + .1 * R(), 11, 0, R()); }
  const left = N - b.n; const g = new Bag(); ground(g, { r0: 1.5, r1: 40, grow: 1.026, half: 34, gap: .10, gapk: .006, seed: 9 }); const f = []; for (let i = 0; i < g.n; i++) { const z = g.a[i * 7 + 2]; if (z > WALLZ && z < 14) f.push(i); }
  for (let i = 0; i < left; i++) { const j = f[i % f.length] * 7; b.add(g.a[j], 0, g.a[j + 2], .20 + (Math.abs(Math.abs(g.a[j]) % 3.6 - 1.8) < .11 ? 1.5 : 0), 11, 1, R()); }
  return b;
}

/* ---------- 8: two towns from straight above ---------- */
export const TOWN = { a: [-43, 2, 16.5], b: [6, 3, 27] };           // centre x,z and size (the picture of a town, not a map)
export function towns(N, count = 200) {
  const R = dice(81), b = new Bag(N + 9000), roads = [];
  const town = ([cx, cz, size], seed, step, tall) => { const Q = dice(seed), th = seed % 2 ? .22 : -.12, c = Math.cos(th), s = Math.sin(th), n = Math.round(size / step), rot = (u, v) => [cx + u * c - v * s, cz + u * s + v * c], in2 = (u, v) => Math.hypot(u, v * 1.18) < size * (.92 + .07 * Math.sin(Math.atan2(v, u) * 3 + seed));
    for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { const u = (i + .5) * step, v = (j + .5) * step; if (!in2(u, v)) continue; if (Math.abs(u) < step * .5 && Q() < .5) continue; const q = 1 + Math.floor(Q() * 3); for (let k = 0; k < q; k++) { const w = step * (.18 + Q() * .16), d = step * (.18 + Q() * .16), du = u + (Q() - .5) * step * .42, dv = v + (Q() - .5) * step * .42, h = .5 + Math.pow(Q(), 1.5) * tall * (1.25 - Math.hypot(u, v) / size * 1.05), m = Math.round((w + d) * 62); for (let t = 0; t < m; t++) { const e = Math.floor(R() * 4), a = R() * 2 - 1, [x, z] = rot(du + (e < 2 ? a * w : (e > 2 ? w : -w)), dv + (e < 2 ? (e ? d : -d) : a * d)); b.add(x, R() < .62 ? h : R() * h, z, R() < .62 ? 1.1 : .5, 14, 0, R()); } for (let t = 0; t < m * .5; t++) { const [x, z] = rot(du + (Math.round(R() * 8) / 4 - 1) * w, dv + (R() * 2 - 1) * d); b.add(x, h, z, .35, 14, 0, R()); } } }
    for (let i = -n; i <= n; i++) for (let o = 0; o < 2; o++) { let run = null; for (let t = -size * 1.1; t < size * 1.1; t += .16) { const u = o ? t : i * step, v = o ? i * step : t; if (!in2(u, v)) { run = null; continue; } const [x, z] = rot(u, v); b.add(x, .02, z, i % 3 === 0 ? 1.5 : .7, 14, 0, R()); if (!run) { run = [x, z, x, z]; roads.push([seed, run]); } else { run[2] = x; run[3] = z; } } } };
  town(TOWN.a, 82, 3.0, 9.6); town(TOWN.b, 83, 3.0, 9.6);
  const cars = []; const mine = roads.filter(r => r[0] === 83 && Math.hypot(r[1][2] - r[1][0], r[1][3] - r[1][1]) > 12);
  for (let i = 0; i < count; i++) { const r = mine[Math.floor(R() * mine.length)][1], L = Math.hypot(r[2] - r[0], r[3] - r[1]), e = Math.min(.45, 4.4 / L), u = e + R() * (1 - 2 * e), a = Math.atan2(r[3] - r[1], r[2] - r[0]), ax = Math.abs(Math.sin(a - .22)) > .5 ? 1 : 0; cars.push([mix(r[0], r[2], u), mix(r[1], r[3], u), a, 1 + ax + (R() < .5 ? 2 : 0)]); }
  const put = (x, z, a, idx, m, big, dir = 0) => { for (let k = 0; k < m; k++) { const u = (R() * 2 - 1) * .62 * big, v = (R() * 2 - 1) * .30 * big; b.add(x + u * Math.cos(a) - v * Math.sin(a), 1.4, z + u * Math.sin(a) + v * Math.cos(a), 3 + dir * 10, 13, idx, R()); } };
  cars.forEach((c, i) => put(c[0], c[1], c[2], i + 1, 74, 1, c[3])); put(TOWN.a[0], TOWN.a[1], .1, 0, 420, 1.9);
  for (let i = b.n; i < N; i++) { const x = (R() * 2 - 1) * 105, z = Math.round((R() * 2 - 1) * 52 / .8) * .8; b.add(x, 0, z, .10, 14, 0, R()); }
  b.cars = cars; return b;
}
/* ---------- 9: the back seat, the empty seats, the road and the posts ---------- */
export function last(N, cab) {
  const R = dice(91), b = new Bag(N + 9000).join(cab);
  for (let i = 1; i <= 78; i++) { const side = i % 2 ? -1 : 1; for (let k = 0; k < 330; k++) { const y = Math.floor(R() * 34) / 34 * 4.4, a = R() * 6.28; b.add(side * 9 + Math.cos(a) * .3, y, Math.sin(a) * .3, 1.5, 9, i, R()); } }
  for (let z = 3; z > -330; z -= .06) for (const x of [-6.8, 6.8]) b.add(x, 0, z, 1.0, 5, 0, R());
  const g = new Bag(); ground(g, { r0: 2.6, r1: 260, grow: 1.05, half: 13, gap: .16, gapk: .005, seed: 19 }); for (let i = 0; i < g.n && b.n < N; i++) if (g.a[i * 7 + 2] < 4) b.add(g.a[i * 7], g.a[i * 7 + 1], g.a[i * 7 + 2], .5, 1, 0, R());
  for (let i = b.n; i < N; i++) b.add((R() * 2 - 1) * 13, 0, 3 - R() * 240, .3, 5, 0, R());
  return b;
}
