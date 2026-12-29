/* The inside of a car as a distance field, scanned with rays. A generic car: no maker, no badge. Metres, forward = -z, floor of the road = 0. */
import { dice } from './city.js';
import { HITS } from './hits.js';
const sqrt = Math.sqrt, TB = .30, cb = Math.cos(TB), sb = Math.sin(TB), SX = .43;          // the backrest leans back; half the way between the front seats
export const WHEEL = { x: -.42, y: .90, z: -.74, tilt: -.42, r: .20 };
/* The parts stand in a table and are measured in one loop without a call, because this runs a million times. A part: group, frame, how softly it melts into the parts before it in
   its group, then  box: middle, half size, rounding | rod: one end, the way to the other, thickness, length squared.
   Frames: 0 as it is, 1 mirrored left to right, 2 bent like the dash, 3 from the hip point of a seat, 4 the same leaning back. */
const T = [], box = (g, f, x, y, z, bx, by, bz, r, k = 0) => T.push(g, f, k, x, y, z, bx, by, bz, r, 0), rod = (g, f, ax, ay, az, bx, by, bz, r, k = 0) => { const x = bx - ax, y = by - ay, z = bz - az; T.push(g, f, k, ax, ay, az, x, y, z, r, x * x + y * y + z * z); };
box(0, 1, 0, .22, 0, .8, .02, 1.5, .02);                                                    // floor
box(1, 1, .80, .62, -.3, .035, .22, 1.4, .03);                                              // door
box(2, 1, .74, .66, -.55, .05, .03, .22, .03);                                              // arm rest
rod(3, 1, .80, .86, -1.42, .80, .88, 1.2, .045);                                            // window sill
rod(4, 1, .80, .90, -1.42, .70, 1.62, -.30, .038);                                          // pillars, rails, header
box(5, 0, -.42, .905, -1.06, .16, .035, .10, .03);                                          // hood over the instruments
box(6, 0, .02, .89, -.93, .165, .095, .012, .012);                                          // the screen in the middle
box(7, 1, 0, .46, -.40, .11, .10, .55, .05); box(7, 1, 0, .57, -.10, .10, .04, .22, .04, .05); box(7, 1, 0, .62, -.98, .16, .16, .09, .05, .12);   // console
box(8, 2, 0, 0, 0, .74, .075, .17, .07); box(8, 2, 0, -.14, -.02, .72, .10, .12, .06, .06); // dash: a long soft shelf that bows away from us
box(9, 3, 0, 0, -.22, .25, .085, .27, .07); rod(9, 3, .225, .05, -.44, .225, .05, -.02, .058, .05);                                    // seat: cushion, its sides
box(9, 4, 0, .33, 0, .235, .36, .06, .055, .05); rod(9, 4, .215, .08, -.03, .19, .56, -.025, .052, .05);                               // backrest, its sides
box(9, 4, 0, .815, -.035, .125, .066, .05, .045); rod(9, 4, .06, .66, -.02, .06, .80, -.03, .009);                                     // head rest on its rods
const TT = new Float64Array(T), PARTS = T.length / 11, SEAT = 12, ALL = (1 << PARTS) - 1, BACK = SEAT + 2;
/* Space in cells: which parts can be the nearest anywhere in a cell, or melt into the nearest, is found once, when the first point falls into it. */
const PER = 6, NX = 4 * PER, NY = 4 * PER, NZ = 6 * PER, near = new Int32Array(NX * NY * NZ), HALF = .8661 / PER, far1 = new Float64Array(PARTS);           // HALF: from the middle of a cell to its corner
function look(c, i, j, k) {
  const x = (i + .5) / PER - 2, y = (j + .5) / PER, z = (k + .5) / PER - 4.5, u = Math.abs(x) - SX, r = sqrt(u * u + (y - .73) * (y - .73) + z * z), out = r > 1.0488 - HALF; let up = 9, m = 0;   // the seat is only roughly known from outside its ball
  for (let g = 0; g < PARTS; g++) { const v = far1[g] = g >= SEAT && out ? r - .75 : walk(x, y, z, NIL, NIL, NIL, .5, 1, 9.5, -9.5, 1 << g); if (!(g >= SEAT && out) && v < up) up = v; }
  for (let g = 0; g < PARTS; g++) if (far1[g] < up + 2.1 * HALF + (g > 6 ? .2 : 0)) m |= 1 << g; return near[c] = m;
}
const BUNDLE = .03, hit = new Float64Array(1), NIL = 1e-300;   // no direction (written as a broken number: the browser compiles walk() for those only)
/** a ray from o along d, from t on, in steps as long as the distance to the nearest part: how far away it is where the ray ends (below .0025: something was hit, at hit[0]).
    One step alone is the distance at a point, exact below 9; `only` asks for some of the parts. */
function walk(x0, y0, z0, dx, dy, dz, t, steps, far, low, only) {
 for (;;) {
  const x = x0 + dx * t, y = y0 + dy * t, z = z0 + dz * t; if (y < low) return 9; let m = only;
  if (!m) { const i = (x + 2) * PER | 0, j = y * PER | 0, k = (z + 4.5) * PER | 0; if (x < -2 || y < 0 || z < -4.5 || i >= NX || j >= NY || k >= NZ) m = ALL; else { const c = i + NX * (j + NY * k); m = near[c] || look(c, i, j, k); } }
  const ax = x < 0 ? -x : x; let d = 9, v = 9, group = -1, frame = -1, X = 0, Y = 0, Z = 0, w = 0;
  while (m) { const i = 31 - Math.clz32(m & -m), o = i * 11; m &= m - 1;
    if (TT[o] !== group) { group = TT[o]; if (v < d) d = v; v = 9; }
    if (TT[o + 1] !== frame) { frame = TT[o + 1];
      if (frame === 1) { X = ax; Y = y; Z = z; } else if (frame === 0) { X = x; Y = y; Z = z; } else if (frame === 2) { X = x; Y = y - .80; Z = z + 1.13 + .10 * (1 - x * x * 1.7); }
      else { X = ax - SX; Y = y - .38; const r = X * X + (Y - .35) * (Y - .35) + z * z; if (r > 1.1) { v = sqrt(r) - .75; break; } if (X < 0) X = -X; Z = z; if (frame === 4) { const y1 = Y - .04, z1 = Z - .03; Y = y1 * cb + z1 * sb; Z = -y1 * sb + z1 * cb; w = .05 * (Y > .38 ? Y - .38 : 0) / .3; } } }
    const k = TT[o + 2], r = TT[o + 9], L = TT[o + 10], bx = TT[o + 6], by = TT[o + 7], bz = TT[o + 8], far = v < d ? v + k : d + .25; let q = far, px = X - TT[o + 3], py = Y - TT[o + 4], pz = Z - TT[o + 5];
    if (L > 0) { let h = (px * bx + py * by + pz * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h; px -= bx * h; py -= by * h; pz -= bz * h; const l = px * px + py * py + pz * pz, e = far + r; if (e > 0 && l < e * e) q = sqrt(l) - r; }
    else { px = (px < 0 ? -px : px) - (i === BACK ? bx - w : bx) + r; py = (py < 0 ? -py : py) - by + r; pz = (pz < 0 ? -pz : pz) - bz + r; const l = py > pz ? (px > py ? px : py) : (px > pz ? px : pz);   // the longest of the three says whether the root is worth it
      if (l - r < far) { if (l > 0) { px = px > 0 ? px : 0; py = py > 0 ? py : 0; pz = pz > 0 ? pz : 0; q = sqrt(px * px + py * py + pz * pz) - r; } else q = l - r; } }
    const c = v - q; if (c >= k) v = q; else if (c > -k) { const h = (k - (c < 0 ? -c : c)) / k; v = (c < 0 ? v : q) - h * h * k * .25; } }
  if (v < d) d = v; if (d < .0025) { hit[0] = t; return d; } if (!--steps) return d; t += d * .95; if (t > far) return 9;
 }
}
/** everything except the wheel, which turns by itself */
export const cabin = (x, y, z) => walk(x, y, z, NIL, NIL, NIL, .5, 1, 9.5, -9.5, 0);
/** A bundle of rays of the width w (the largest distance from its middle ray d, per metre): true if none of them can meet a part before it is `far` away or below `low`.
    A ball around the middle ray that no part reaches into is free for all of them. The floor does not count, it lies below `low`. */
function clear(x, y, z, dx, dy, dz, w, far, low) {
  for (let t = .1, n = 0; n < 40; n++) { if (y + dy * t + w * t < low && dy < 0) return true; const d = walk(x + dx * t, y + dy * t, z + dz * t, NIL, NIL, NIL, .5, 1, 9.5, -9.5, ALL - 1), step = (d / 1.06 - .003 - w * t) / (1 + w); if (step < .012) return false; t += step; if (t > far) return true; }
  return false;
}
/** The two scans of the cabin: rays from o in rows, like the beams of a real scanner. What lies below `low` is left out (the rays start above it). */
const SCANS = [
  { o: [.2, 1.30, 1.25], rows: 250, cols: 400, el0: -.80, el1: .5, az0: -1.1, az1: 1.1, seed: 1, far: 4, low: .3 },
  { o: [0, 1.30, -.52], rows: 60, cols: 150, el0: -1.1, el1: .5, az0: 1.9, az1: 4.4, seed: 2, far: 4, low: .3 }
], JIT = .35, H = .004;
/** all points of the cabin: out(x, y, z, facing, how much the surface looks up). Two rays out of three meet nothing (windows, floor): which ones do stands in hits.js, so that the others need not be followed */
export function scan(out) {
  if (!near[0]) for (let i = 0; i < 160; i++) { const a = i * .618, b = i * .414, c = i * .732; look(0, (a - Math.floor(a)) * 17 + 7 | 0, (b - Math.floor(b)) * 12 + 2 | 0, (c - Math.floor(c)) * 19 + 25 | 0); }   // a few cells from everywhere first: the browser then knows every branch of walk() before it compiles it, and does so once instead of four times
  const b = atob(HITS); let p = 0; const run = () => { let n = 0, v; do n += v = b.charCodeAt(p++); while (v === 255); return n; };
  for (const s of SCANS) { const R = dice(s.seed), end = s.rows * s.cols; for (let q = 0; q < end;) { const no = run(), yes = run(); R.skip(no); q += no; follow(s, q, q += yes, R, out); } }
}
/** the rays q .. e - 1, counted row by row */
function follow({ o, rows, cols, el0, el1, az0, az1, far, low }, q, e, R, out) {
  const ox = o[0], oy = o[1], oz = o[2]; let row = -1, dy = 0, ce = 0;
  for (; q < e; q++) { const i = Math.floor(q / cols); if (i !== row) { row = i; const el = el0 + (el1 - el0) * (i + .5) / rows; ce = Math.cos(el); dy = Math.sin(el); }
    const a = az0 + (az1 - az0) * (q - i * cols + R() * JIT) / cols, dx = Math.sin(a) * ce, dz = -Math.cos(a) * ce, d = walk(ox, oy, oz, dx, dy, dz, .1, 42, far, low, 0); if (d < .0025) facing(ox, oy, oz, dx, dy, dz, hit[0], d, out); }
}
/** where the ray ends, at the distance d from the surface: which way does it look? */
function facing(ox, oy, oz, dx, dy, dz, t, d, out) { const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t, p = cabin(x + H, y, z) - d, q = cabin(x, y + H, z) - d, r = cabin(x, y, z + H) - d, l = sqrt(p * p + q * q + r * r) || 1; out(x, y, z, Math.abs(p / l * dx + q / l * dy + r / l * dz), q / l); }
/** finds out for hits.js which rays meet something, in runs: so many do not, so many do ... To be done once more when a part above has changed */
export function measure() {
  const out = [], run = n => { while (n >= 255) { out.push(255); n -= 255; } out.push(n); };
  for (const s of SCANS) { const T = meets(s); for (let q = 0; q < T.length;) for (let v = 0; v < 2; v++) { let e = q; while (e < T.length && T[e] === v) e++; run(e - q); q = e; } } return out;
}
function meets({ o, rows, cols, el0, el1, az0, az1, far, seed, low }) {
  const R = dice(seed), ox = o[0], oy = o[1], oz = o[2], T = new Uint8Array(rows * cols);
  // whole bundles of rays that meet nothing are found first and left out
  const er = (el1 - el0) / rows, ar = (az1 - az0) / cols, bi = Math.ceil(BUNDLE / er), bj = Math.ceil(BUNDLE / ar), nj = Math.ceil(cols / bj), free = new Uint8Array(Math.ceil(rows / bi) * nj);
  for (let i = 0, q = 0; i < rows; i += bi) for (let j = 0; j < cols; j += bj, q++) { const i1 = Math.min(rows, i + bi), j1 = Math.min(cols, j + bj), e = el0 + er * (i + i1) / 2, a = az0 + ar * (j + j1) / 2, u = er * (i1 - i) / 2, v = ar * (j1 - j) / 2; free[q] = clear(ox, oy, oz, Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e), Math.sqrt(u * u + v * v), far, low) ? 1 : 0; }
  for (let i = 0; i < rows; i++) { const e = el0 + (el1 - el0) * (i + .5) / rows, ce = Math.cos(e), dy = Math.sin(e), f = Math.floor(i / bi) * nj;
    for (let j = 0; j < cols; j++) { const s = R(); if (free[f + (j / bj | 0)]) continue; const a = az0 + (az1 - az0) * (j + s * JIT) / cols; if (walk(ox, oy, oz, Math.sin(a) * ce, dy, -Math.cos(a) * ce, .1, 42, far, low, 0) < .0025) T[i * cols + j] = 1; } }
  return T;
}
/** surface nets: a coarse closed skin that only hides what is behind it */
export function skin(f, lo, hi, h, inset = .012) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, sy = nx, sz = nx * ny, v = new Float32Array(sz * nz), id = new Int32Array(sz * nz).fill(-1), pos = [], idx = [], c = new Float32Array(8), B = 4;
  // blocks of 4 x 4 x 4: where the middle is farther from every surface than the corners are from the middle, only the sign counts
  const mid = (B - 1) / 2 * h, safe = mid * 1.7321 + inset + .03; let n = 0;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) { const i1 = Math.min(nx, i0 + B), j1 = Math.min(ny, j0 + B), k1 = Math.min(nz, k0 + B), m = f(lo[0] + i0 * h + mid, lo[1] + j0 * h + mid, lo[2] + k0 * h + mid), all = m > safe;
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) v[i + sy * j + sz * k] = all ? m : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h) + inset; }
  const E = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0, o = sy * j + sz * k; i < nx - 1; i++, o++) { const m = (v[o] < 0) + (v[o + 1] < 0) + (v[o + sy] < 0) + (v[o + sy + 1] < 0) + (v[o + sz] < 0) + (v[o + sz + 1] < 0) + (v[o + sz + sy] < 0) + (v[o + sz + sy + 1] < 0); if (!m || m === 8) continue;
    for (let q = 0; q < 8; q++) c[q] = v[o + (q & 1) + sy * (q >> 1 & 1) + sz * (q >> 2)];
    let px = 0, py = 0, pz = 0, e = 0; for (let q = 0; q < 24; q += 2) { const a = E[q], b = E[q + 1]; if ((c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; e++; }
    id[o] = n++; pos.push(lo[0] + (i + px / e) * h, lo[1] + (j + py / e) * h, lo[2] + (k + pz / e) * h); }
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1, o = 1 + sy * j + sz * k; i < nx - 1; i++, o++) { const s = v[o] < 0; if (s !== v[o + 1] < 0) quad(id[o - sy - sz], id[o - sz], id[o], id[o - sy]); if (s !== v[o + sy] < 0) quad(id[o - 1 - sz], id[o - sz], id[o], id[o - 1]); if (s !== v[o + sz] < 0) quad(id[o - 1 - sy], id[o - sy], id[o], id[o - 1]); }
  return { pos: new Float32Array(pos), idx: n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
}
