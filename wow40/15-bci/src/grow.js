/* grow.js : how the ink grows. Neurons are grown by space colonisation (branches compete for points of nourishment),
 * their thickness follows from the number of tips they feed, and every point knows how far it is from the cell body.
 * That distance is the clock of everything: growth and electricity both run along it. */
import { seeded } from './stage.js';
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
/** a long list of strokes, 11 numbers each: ax ay az ra bx by bz rb da db seed */
export class Strokes {
  constructor(room = 4096) { this.a = new Float64Array(room * 11); this.n = 0; }
  add(ax, ay, az, ra, bx, by, bz, rb, da, db, seed) { let a = this.a; const o = this.n++ * 11; if (o === a.length) { this.a = new Float64Array(o * 2); this.a.set(a); a = this.a; } a[o] = ax; a[o + 1] = ay; a[o + 2] = az; a[o + 3] = ra; a[o + 4] = bx; a[o + 5] = by; a[o + 6] = bz; a[o + 7] = rb; a[o + 8] = da; a[o + 9] = db; a[o + 10] = seed; }
  all(list) { for (const s of list) this.add(...s); return this; }
}
/** grow a tree. seeds: polylines [[x,y,z],...] that start at the root; food: Float32Array xyz; returns nodes */
export function colonize(seeds, food, o) {
  const step = o.step, reach = o.reach, kill = o.kill, rnd = o.rnd, grav = o.pull || [0, 0, 0], most = o.nodes || 2600, room = most + 1500, X = new Float64Array(room), Y = new Float64Array(room), Z = new Float64Array(room), P = new Int32Array(room); let len1 = 0;
  const add = (x, y, z, p) => { X[len1] = x; Y[len1] = y; Z[len1] = z; P[len1] = p; return len1++; };
  add(0, 0, 0, -1);
  for (const s of seeds) { let p = 0; for (let i = 0; i < s.length; i++) { const a = i ? s[i - 1] : [0, 0, 0], b = s[i], n = Math.max(1, Math.round(len(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step)); for (let k = 1; k <= n; k++) p = add(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n, p); } }
  const route = len1, m = food.length / 3, r2 = reach * reach, k2 = kill * kill, near = new Int32Array(m).fill(-1), best = new Float64Array(m).fill(r2 * 1.00001), alive = new Uint8Array(m).fill(1);
  // the food in squares a third of a reach wide: a new node looks only into those within its reach where something still has a longer way to the tree
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let a = 0; a < m; a++) { const x = food[a * 3], y = food[a * 3 + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const far = reach * 1.001, side = reach / 3, q = 1 / side, nx = Math.floor((x1 - x0) * q) + 1 || 1, ny = Math.floor((y1 - y0) * q) + 1 || 1, first = new Int32Array(nx * ny + 1), cell = new Int32Array(m), inCell = new Int32Array(m);
  for (let a = 0; a < m; a++) first[(cell[a] = Math.floor((food[a * 3] - x0) * q) + nx * Math.floor((food[a * 3 + 1] - y0) * q)) + 1]++; for (let c = 0; c < nx * ny; c++) first[c + 1] += first[c];
  { const at = first.slice(); for (let a = 0; a < m; a++) inCell[at[cell[a]]++] = a; }
  const longest = new Float64Array(nx * ny).fill(r2 * 1.00001);
  const look = (i, x, y, z) => { const u0 = Math.max(0, Math.floor((x - far - x0) * q)), u1 = Math.min(nx - 1, Math.floor((x + far - x0) * q)), v0 = Math.max(0, Math.floor((y - far - y0) * q)), v1 = Math.min(ny - 1, Math.floor((y + far - y0) * q));
    for (let v = v0; v <= v1; v++) { let ey = y - y0 - v * side; ey = ey < 0 ? ey : ey > side ? ey - side : 0; for (let u = u0; u <= u1; u++) { const c = v * nx + u, w = longest[c]; if (w === 0) continue; let ex = x - x0 - u * side; ex = ex < 0 ? ex : ex > side ? ex - side : 0; if ((ex * ex + ey * ey) * .999 > w) continue;
      for (let k = first[c], e = first[c + 1]; k < e; k++) { const a = inCell[k]; if (!alive[a]) continue; const dx = x - food[a * 3], dy = y - food[a * 3 + 1], dz = z - food[a * 3 + 2], d = dx * dx + dy * dy + dz * dz; if (d < best[a]) { best[a] = d; near[a] = i; } } } } };
  const slot = new Int32Array(room).fill(-1), who = new Int32Array(m), sum = new Float64Array(m * 4);
  let from = o.fromSeeds ? 1 : 0;
  for (let it = 0; it < (o.max || 160); it++) {
    const n = len1;
    for (let i = from; i < n; i++) look(i, X[i], Y[i], Z[i]);
    from = n; let groups = 0; longest.fill(0);
    for (let a = 0, f = 0; a < m; a++, f += 3) { if (!alive[a]) continue; const b = best[a], e = best[a] = Math.fround(b); if (b < k2) { alive[a] = 0; continue; } if (e > longest[cell[a]]) longest[cell[a]] = e; if (!(e < r2) || near[a] < 0) continue;
      const i = near[a], d = Math.sqrt(e) || 1; let g = slot[i]; if (g < 0) { slot[i] = g = groups++; who[g] = i; sum.fill(0, g * 4, g * 4 + 4); } g *= 4; sum[g] += (food[f] - X[i]) / d; sum[g + 1] += (food[f + 1] - Y[i]) / d; sum[g + 2] += (food[f + 2] - Z[i]) / d; sum[g + 3]++; }
    if (!groups) break; let made = 0; for (let g = 0; g < groups; g++) slot[who[g]] = -1;
    for (let j = 0; j < groups; j++) { const i = who[j], g = j * 4, c = sum[g + 3]; let x = sum[g] / c + grav[0] + (rnd() - .5) * .5, y = sum[g + 1] / c + grav[1] + (rnd() - .5) * .5, z = sum[g + 2] / c + grav[2] + (rnd() - .5) * .3; const p = P[i]; if (p >= 0) { x += (X[i] - X[p]) / step * .55; y += (Y[i] - Y[p]) / step * .55; z += (Z[i] - Z[p]) / step * .55; } const l = len(x, y, z) || 1; x = X[i] + x / l * step; y = Y[i] + y / l * step; z = Z[i] + z / l * step; if (o.avoid && o.avoid(x, y, z)) continue; add(x, y, z, i); if (++made > 400) break; }
    if (len1 > most) break;
  }
  return { X: X.subarray(0, len1), Y: Y.subarray(0, len1), Z: Z.subarray(0, len1), P: P.subarray(0, len1), route };
}
/** nodes -> radius (pipe model), distance from the root, smoothed positions. kids[i] = how many branches go on from i */
export function finish(T, o) {
  const { X, Y, Z, P } = T, n = X.length, kids = new Int32Array(n), first = new Int32Array(n + 1), kid = new Int32Array(n), w = new Float32Array(n), D = new Float32Array(n), order = new Int32Array(n);
  for (let i = 1; i < n; i++) kids[P[i]]++; for (let i = 0; i < n; i++) first[i + 1] = first[i] + kids[i]; { const at = first.slice(); for (let i = 1; i < n; i++) kid[at[P[i]]++] = i; }
  { const st = new Int32Array(n); let k = 1, q = 0; while (k) { const u = order[q++] = st[--k]; for (let j = first[u]; j < first[u + 1]; j++) st[k++] = kid[j]; } }
  const B = new Float64Array(n); for (let r = 0; r < (o.smooth ?? 2); r++) for (const A of [X, Y, Z]) { B.set(A); for (let i = 1; i < n; i++) { if (!kids[i]) continue; let m = 0; for (let j = first[i]; j < first[i + 1]; j++) m += A[kid[j]]; B[i] = A[i] * .5 + (A[P[i]] + m / kids[i]) * .25; } A.set(B); }
  const e = o.pipe || 2.3; for (let q = n - 1; q >= 0; q--) { const i = order[q]; if (!kids[i]) w[i] = 1; else { let s = 0; for (let j = first[i]; j < first[i + 1]; j++) s += w[kid[j]]; w[i] = s; } }
  const R = new Float32Array(n); for (let i = 0; i < n; i++) R[i] = Math.min(o.rmax, o.tip * Math.pow(w[i], 1 / e));
  for (let q = 1; q < n; q++) { const i = order[q], p = P[i]; D[i] = D[p] + len(X[i] - X[p], Y[i] - Y[p], Z[i] - Z[p]); }
  return { ...T, R, D, kids, order };
}
/** the strokes of a finished tree */
export function strokesOf(T, o, rnd) {
  const { X, Y, Z, P, R, D, kids, order } = T, n = X.length, out = new Strokes(o.every ? n : n * 2);
  if (o.every) { const run = new Int16Array(n), from = new Int32Array(n); for (let q = 1; q < n; q++) { const i = order[q], p = P[i], a = from[p]; run[i] = kids[p] === 1 && p ? run[p] + 1 : 1; if (kids[i] === 1 && run[i] % o.every) { from[i] = a; continue; } from[i] = i; out.add(X[a], Y[a], Z[a], R[a] < R[i] * 2.2 ? R[a] : R[i] * 1.5, X[i], Y[i], Z[i], kids[i] ? R[i] : R[i] * .5, D[a], D[i], rnd()); } return out; }
  for (let q = 1; q < n; q++) {
    const i = order[q], p = P[i]; out.add(X[p], Y[p], Z[p], R[p] < R[i] * 2.2 ? R[p] : R[i] * 1.5, X[i], Y[i], Z[i], kids[i] ? R[i] : R[i] * .5, D[p], D[i], rnd());
    if (o.spines && R[i] < o.spineR && D[i] > o.spineFrom && rnd() < o.spines) { // the small thorns along a dendrite
      const dx = X[i] - X[p], dy = Y[i] - Y[p], l = Math.sqrt(dx * dx + dy * dy) || 1, s = rnd() < .5 ? -1 : 1, h = R[i] + o.spineL * (.6 + rnd() * .8), sl = (rnd() - .5) * 1.1, x = X[i], y = Y[i], z = Z[i];
      const nx = (-dy / l * s + dx / l * sl), ny = (dx / l * s + dy / l * sl); out.add(x, y, z, o.tip * .55, x + nx * h, y + ny * h, z + (rnd() - .5) * h, o.tip * (.9 + rnd() * .8), D[i], D[i] + h, rnd());
    }
  }
  return out;
}
/** one neuron, cell body at 0,0,0, about 10 units tall. kind: 'pyramid' | 'star' | 'fan' */
export function neuron(seed, kind = 'pyramid', o = {}) {
  const rnd = seeded(seed), food = new Float32Array(6000), F = (x, y, z) => { if (o.avoid && o.avoid(x, y, z)) return; food[eat++] = x; food[eat++] = y; food[eat++] = z; }, A = Math.PI * 2, flat = o.flat ?? .5, rich = o.rich || 1; const seeds = []; let eat = 0;
  if (kind === 'pyramid') {
    const h = 5.4 + rnd() * 1.6, lean = (rnd() - .5) * 1.1; const wv = (rnd() - .5) * .7; seeds.push([[lean * .12 + wv * .2, .9, 0], [lean * .4 + wv, 2.2, .1], [lean * .7 - wv * .5, h * .62, 0], [lean, h * .8, 0]]);
    for (let i = 0; i < 330 * rich; i++) { const a = rnd() * A, r = Math.sqrt(rnd()) * (2.2 + rnd() * 1.6), y = h * .78 + rnd() * 3.4; const wob = .62 + .38 * Math.sin(a * 3 + seed) + .3 * Math.sin(a * 5 + seed * 2.3); F(lean + Math.cos(a) * r * wob * (.5 + (y - h * .78) * .3), y - r * .5 * rnd(), Math.sin(a) * r * flat); }
    for (let i = 0; i < 190 * rich; i++) { const y = 1.2 + rnd() * (h * .72), s = rnd() < .5 ? -1 : 1, r = .5 + Math.pow(rnd(), 1.5) * (2.1 + 1.5 * Math.sin(y * 1.9 + s + seed)); F(lean * y / h + s * r, y + r * (.35 + .75 * rnd()), (rnd() - .5) * 3 * flat); }
    const b = 5 + (rnd() * 3 | 0); for (let i = 0; i < b; i++) { const a = -Math.PI * (.02 + .96 * (i + .5 + (rnd() - .5) * .6) / b); seeds.push([[Math.cos(a) * .55, Math.sin(a) * .45 - .15, (rnd() - .5) * .6 * flat], [Math.cos(a) * 1.25, Math.sin(a) * 1.05 - .1, (rnd() - .5) * 1.4 * flat]]); }
    for (let i = 0; i < 330 * rich; i++) { const a = -Math.PI * (rnd() * 1.16 - .08), r = (.9 + Math.sqrt(rnd()) * 3.1) * (.8 + .3 * Math.sin(a * 4 + seed)); F(Math.cos(a) * r * 1.12, Math.sin(a) * r * .86, (rnd() - .5) * 3.4 * flat); }
  } else if (kind === 'star') {
    const b = 7 + (rnd() * 4 | 0); for (let i = 0; i < b; i++) { const a = A * (i + (rnd() - .5) * .7) / b, z = (rnd() - .5) * flat; seeds.push([[Math.cos(a) * .6, Math.sin(a) * .6, z * .5], [Math.cos(a) * 1.4, Math.sin(a) * 1.4, z]]); }
    for (let i = 0; i < 760 * rich; i++) { const a = rnd() * A, r = (.8 + Math.sqrt(rnd()) * 4.4) * (.76 + .3 * Math.sin(a * 3 + seed) + .16 * Math.sin(a * 7 + seed)); F(Math.cos(a) * r, Math.sin(a) * r, (rnd() - .5) * 4 * flat); }
  } else { // 'fan': one thick limb that opens like a winter tree
    const h = 2.4; seeds.push([[.05, .8, 0], [-.1, h, 0]], [[-.5, -.4, 0], [-1, -1.1, .2]], [[.5, -.4, .1], [1.1, -1, 0]]);
    for (let i = 0; i < 900 * rich; i++) { const a = Math.PI * (.06 + .88 * rnd()), r = (1.2 + Math.sqrt(rnd()) * 6.8) * (.86 + .2 * Math.sin(a * 5 + seed) + .1 * Math.sin(a * 11)); F(Math.cos(a) * r * .95, h * .6 + Math.sin(a) * r, (rnd() - .5) * 2.6 * flat); }
    for (let i = 0; i < 160; i++) { const a = -Math.PI * rnd(), r = 1 + rnd() * 2; F(Math.cos(a) * r * 1.3, Math.sin(a) * r * .8, (rnd() - .5) * 2 * flat); }
  }
  const T = finish(colonize(seeds, food.subarray(0, eat), { step: .2, reach: 1.7, kill: .34, rnd, avoid: o.avoid, nodes: o.nodes || 1900 }), { tip: .0175, rmax: .3, pipe: 2.0 });
  const S = strokesOf(T, { spines: o.spines ?? .42, spineR: .06, spineFrom: 1.1, spineL: .075, tip: .0165 }, rnd);
  // the axon goes its own way, long and thin, and sends out a few side branches
  const ax = []; { let x = .02, y = -.35, z = 0, d = .3, a = -Math.PI / 2 + (rnd() - .5) * .5; const L = o.axon ?? 9; while (d < L) { const nx = x + Math.cos(a) * .24, ny = y + Math.sin(a) * .24, r = .03 * (1 - .4 * d / L); ax.push([x, y, z, r, nx, ny, z, r * .98, d, d + .24, rnd()]); if (rnd() < .07 && d > 1.4) { let bx = nx, by = ny, bd = d + .24, ba = a + (rnd() < .5 ? -1 : 1) * (.7 + rnd() * .6), k = 6 + rnd() * 14 | 0; while (k--) { const cx = bx + Math.cos(ba) * .2, cy = by + Math.sin(ba) * .2; ax.push([bx, by, z, .014, cx, cy, z, k ? .014 : .034, bd, bd + .2, rnd()]); bx = cx; by = cy; bd += .2; ba += (rnd() - .5) * .5; } } x = nx; y = ny; d += .24; a += (rnd() - .5) * .3 + (-Math.PI / 2 - a) * .06; } }
  // the cell body : a few fat strokes that melt into a teardrop
  const body = kind === 'star' ? [[0, -.12, .36, 0, .14, .4], [-.12, 0, .3, .14, .02, .32]] : [[0, -.22, .3, 0, .06, .47], [0, .06, .47, .01, .42, .33], [.01, .42, .33, .03, .95, .2], [-.2, -.16, .2, .2, -.16, .22]];
  const trunk = body.map(b => [b[0], b[1], 0, b[2], b[3], b[4], 0, b[5], 0, .3, .5]); S.all(trunk); let max = 0; for (let i = 0, o = 9; i < S.n; i++, o += 11) if (S.a[o] > max) max = S.a[o]; S.all(ax);
  return { S, max, afar() { // from afar three short strokes are one
    const thin = []; let last = null, run = 0; for (const s of ax) { if (last && run < 3 && last[4] === s[0] && last[5] === s[1]) { for (const k of [4, 5, 6, 7, 9]) last[k] = s[k]; run++; } else { thin.push(last = s.slice()); run = 1; } }
    return this.far || (this.far = strokesOf(T, { every: 3 }, seeded(seed + 1)).all(trunk).all(thin)); } };
}
/** where a point of a placed neuron stands in the world */
export const placer = p => { const c = Math.cos(p.turn || 0), s = Math.sin(p.turn || 0), f = (p.flip ? -1 : 1) * p.s, tl = p.tilt || 0, ct = Math.cos(tl), st = Math.sin(tl); return (x, y, z) => { const X = x * f, Y = y * p.s, Z = z * p.s, x1 = X * ct - Y * st, y1 = X * st + Y * ct; return [p.x + x1 * c + Z * s, p.y + y1, p.z - x1 * s + Z * c]; }; };
/** many placed neurons -> strokes of 12 numbers, sorted from thick to thin (see sorted). places: {n, x, y, z, s, turn, flip, id, min}  (min = the thinnest radius worth drawing) */
export function plant(list, places) {
  let room = 0; const from = places.map(p => { const S = p.layer === 'far' ? list[p.n].afar() : list[p.n].S; room += S.n; return S; }), out = new Float32Array(room * 12), rad = new Float64Array(room); let u = 0;
  places.forEach((p, k) => { const { a, n } = from[k], g = p.s, c = Math.cos(p.turn || 0), s = Math.sin(p.turn || 0), f = (p.flip ? -1 : 1) * g, ct = Math.cos(p.tilt || 0), st = Math.sin(p.tilt || 0), min = p.min || 0, fat = p.fat || 1;
    for (let i = 0, o = 0; i < n; i++, o += 11) { const r = a[o + 3] * g, t = a[o + 7] * g; if (r < min && t < min) continue; rad[u / 12] = r > t ? r * fat : t * fat;
      for (let e = o; e < o + 8; e += 4) { const X = a[e] * f, Y = a[e + 1] * g, Z = a[e + 2] * g, x1 = X * ct - Y * st, y1 = X * st + Y * ct; out[u++] = p.x + x1 * c + Z * s; out[u++] = p.y + y1; out[u++] = p.z - x1 * s + Z * c; out[u++] = a[e + 3] * g * fat; }   // the same as placer(p)
      out[u++] = a[o + 8] * g; out[u++] = a[o + 9] * g; out[u++] = p.id; out[u++] = a[o + 10]; } });
  return sorted(out, u / 12, rad);
}
/** n strokes sorted from thick to thin by their radius r, so that the first ones alone can cut the light rim behind them. A radius is a positive number: its bits sort like a whole number, eleven at a time */
export function sorted(a, n, r) {
  const bits = new Uint32Array(r.buffer), f = new Float32Array(n * 12), at = new Uint32Array(2049); let e = new Uint32Array(n), b = new Uint32Array(n); for (let i = 0; i < n; i++) e[i] = i;
  for (let w = 0; w < 2; w++) for (let s = 0; s < 33; s += 11) { at.fill(0); for (let i = w; i < n * 2; i += 2) at[2048 - (bits[i] >>> s & 2047)]++; for (let i = 0; i < 2048; i++) at[i + 1] += at[i]; for (let i = 0; i < n; i++) { const j = e[i]; b[at[2047 - (bits[j * 2 + w] >>> s & 2047)]++] = j; } const t = e; e = b; b = t; }
  for (let i = 0, u = 0; i < n; i++) for (let j = e[i] * 12, q = j + 12; j < q; j++) f[u++] = a[j]; f.thick = t => { let k = 0; while (k < n && r[e[k]] > t) k++; return k; }; return f;
}
/** the same for a short list of strokes [ax,ay,az,ra,bx,by,bz,rb,da,db,id,seed] */
export function flat(all) { all = all.slice().sort((a, b) => Math.max(b[3], b[7]) - Math.max(a[3], a[7])); const f = new Float32Array(all.length * 12); all.forEach((s, i) => f.set(s, i * 12)); f.thick = r => { let k = 0; while (k < all.length && Math.max(all[k][3], all[k][7]) > r) k++; return k; }; return f; }
