/* terrain.js : the airless ground.
 * Three tiles of craters (sizes follow N(>r) ~ r^-2) and boulders. Every texel keeps: height, two slopes, and the
 * tangent of the angle the sun must climb above to reach it (a horizon map swept along the sun's direction).
 * So one comparison gives the exact razor shadow for ANY height of the sun, and dawn can really move.
 * Where it can, the graphics card does the work (bake.js); the loops here are for cards that cannot, and written for speed. */
import * as THREE from 'three';
import { Bake, bakeWith } from './bake.js';

/** the generator `seeded` of stage.js, number for number, with its state in a typed array: asked half a million times, that counts */
function dice(seed) { const s = new Int32Array([seed]); return () => { const a = s[0] = s[0] + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- noise: periodic, smooth, as a sum of layers ---------- */
/** one layer of value noise. A and B are the lattice rows above and below the current row, already spread over x */
function layer(nx, ny, cells, rnd) {
  const cx = cells, cy = Math.max(1, Math.round(cells * ny / nx)), w = cx + 1, g = new Float32Array(w * cy), ix = new Uint16Array(nx), sx = new Float32Array(nx);
  for (let y = 0, i = 0; y < cy; y++, i++) { for (let x = 0; x < cx; x++, i++) g[i] = rnd() * 2 - 1; g[i] = g[i - cx]; }
  for (let x = 0; x < nx; x++) { const f = x / nx * cx, i = f | 0, b = f - i; ix[x] = i; sx[x] = b * b * b * (b * (b * 6 - 15) + 10); }
  return { nx, ny, cy, w, g, ix, sx, A: new Float32Array(nx), B: new Float32Array(nx), at: -1, a: 0, b: 0 };
}
function spread(l, row, out) { const { g, ix, sx, nx } = l, o = row * l.w; for (let x = 0; x < nx; x++) { const i = o + ix[x], p = g[i]; out[x] = p + (g[i + 1] - p) * sx[x]; } }
/** go to row y: the layer is A * a + B * b there, amp included */
function toRow(l, y, amp) {
  const f = y / l.ny * l.cy, i = f | 0, a = f - i, s = a * a * a * (a * (a * 6 - 15) + 10);
  if (i !== l.at) { if (i === l.at + 1 && l.at >= 0) { const t = l.A; l.A = l.B; l.B = t; } else spread(l, i, l.A); spread(l, (i + 1) % l.cy, l.B); l.at = i; }
  l.a = (1 - s) * amp; l.b = s * amp;
}
function add3(h, o, n, l, m, k) {
  const A = l.A, B = l.B, a = l.a, b = l.b, C = m.A, D = m.B, c = m.a, d = m.b, E = k.A, F = k.B, e = k.a, f = k.b;
  for (let x = 0; x < n; x++) h[o + x] += A[x] * a + B[x] * b + C[x] * c + D[x] * d + E[x] * e + F[x] * f;
}

/* ---------- craters and rocks ---------- */
const LV = new Float64Array(1600), LD = new Float64Array(1600); // crater profile against (d/r)^2 / 6.25 * 1024, and its steps; 0 beyond 1024
for (let i = 0; i < 1024; i++) { const x = Math.sqrt(i / 1024 * 6.25); let v; if (x < 1) { v = .4 * (Math.pow(x, 2.4) - 1) + .085; } else { const f = Math.max(0, 1 - (x - 1) / 1.5); v = .085 * Math.pow(x, -3.2) * f * f * (3 - 2 * f); } LV[i] = v; }
for (let i = 0; i < 1024; i++) LD[i] = LV[i + 1] - LV[i];
/* The rim of a big crater is not round: its radius swings with sin 3t, 5t and 11t. Instead of an angle per texel there is a table over
 * u = dy/dx (right quarter) and one over u = dx/dy (lower quarter), u = -1..1; the quarters across have the same swing with the other sign. */
const QN = 512, SW = new Float32Array((QN + 1) * 12), RT = new Float64Array(QN + 2), DN = new Float64Array(QN + 2), INV = new Float64Array(2048);
for (let i = 0, j = 0; i <= QN; i++) { const s = Math.atan(i / QN * 2 - 1); for (const t of [s, Math.PI / 2 - s]) for (const n of [3, 5, 11]) { SW[j++] = Math.sin(n * t); SW[j++] = Math.cos(n * t); } }
function swing(step, a, b, w1, w2) {
  const a1 = w1 * Math.cos(a), b1 = w1 * Math.sin(a), a2 = w2 * Math.cos(b), b2 = w2 * Math.sin(b), a3 = .02 * Math.cos(a + b), b3 = .02 * Math.sin(a + b), st = step * 12; let i = 0;
  for (let j = 0; j < SW.length; j += st, i++) { RT[i] = SW[j] * a1 + SW[j + 1] * b1 + SW[j + 2] * a2 + SW[j + 3] * b2 + SW[j + 4] * a3 + SW[j + 5] * b3; DN[i] = SW[j + 6] * a1 + SW[j + 7] * b1 + SW[j + 8] * a2 + SW[j + 9] * b2 + SW[j + 10] * a3 + SW[j + 11] * b3; }
  RT[i] = RT[i - 1]; DN[i] = DN[i - 1];
}
function round(h, nx, ny, cx, cy, r, f) {
  const R = r * 2.5, k = 1024 / 6.25 / (r * r), y0 = Math.max(0, Math.ceil(cy - R)), y1 = Math.min(ny - 1, Math.floor(cy + R));
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy, w = Math.sqrt(Math.max(0, R * R - dy * dy)), x0 = Math.max(0, Math.ceil(cx - w)), e = y * nx + Math.min(nx - 1, Math.floor(cx + w)), dq = dy * dy * k;
    for (let i = y * nx + x0, dx = x0 - cx; i <= e; i++, dx++) { const q = dx * dx * k + dq, j = q | 0; h[i] += (LV[j] + LD[j] * (q - j)) * f; }
  }
}
function uneven(h, nx, ny, cx, cy, r, f, N) { // N: steps of the tables
  const R = r * 2.5, k = 1024 / 6.25 / (r * r), far = 1100 / k, H = N / 2, y0 = Math.max(0, Math.ceil(cy - R)), y1 = Math.min(ny - 1, Math.floor(cy + R)), X0 = Math.max(0, Math.ceil(cx - R)), X1 = Math.min(nx - 1, Math.floor(cx + R));
  for (let x = X0; x <= X1; x++) INV[x] = H / (x - cx);
  for (let y = y0; y <= y1; y++) {
    const dy = y - cy || 1e-9, d = Math.abs(dy), w = Math.min(R, Math.sqrt(Math.max(0, far - dy * dy))), x0 = Math.max(X0, Math.ceil(cx - w)), x1 = Math.min(X1, Math.floor(cx + w)), dq = dy * dy * k, o = y * nx;
    const a = Math.min(x1 + 1, Math.max(x0, Math.ceil(cx - d))), b = Math.max(a - 1, Math.min(x1, Math.floor(cx + d))); let x = x0, dx = x - cx;
    for (; x < a; x++, dx++) { const p = dy * INV[x] + H, i = p | 0, g = RT[i], q = (dx * dx * k + dq) * (1 - g - (RT[i + 1] - g) * (p - i)), j = q | 0; h[o + x] += (LV[j] + LD[j] * (q - j)) * f; }
    for (let p = dx * H / dy + H, s = H / dy, t = dy < 0 ? -1 : 1; x <= b; x++, dx++, p += s) { const i = p | 0, g = DN[i], q = (dx * dx * k + dq) * (1 + t * (g + (DN[i + 1] - g) * (p - i))), j = q | 0; h[o + x] += (LV[j] + LD[j] * (q - j)) * f; }
    for (; x <= x1; x++, dx++) { const p = dy * INV[x] + H, i = p | 0, g = RT[i], q = (dx * dx * k + dq) * (1 + g + (RT[i + 1] - g) * (p - i)), j = q | 0; h[o + x] += (LV[j] + LD[j] * (q - j)) * f; }
  }
}
function stampCrater(h, nx, ny, cx, cy, r, f, wrap, rnd) {
  const R = r * 2.5, a = rnd() * 6.28, b = rnd() * 6.28, w1 = .05 + rnd() * .06, w2 = .03 + rnd() * .04, big = r > 9, step = r < 20 ? 4 : r < 40 ? 2 : 1; if (big) swing(step, a, b, w1, w2);
  for (let j = wrap && cy + R >= ny ? -1 : 0; j <= (wrap && cy - R < 0 ? 1 : 0); j++) for (let i = wrap && cx + R >= nx ? -1 : 0; i <= (wrap && cx - R < 0 ? 1 : 0); i++) // over the edge of a tile: once more from the other side
    if (big) uneven(h, nx, ny, cx + i * nx, cy + j * ny, r, r * f, QN / step); else round(h, nx, ny, cx + i * nx, cy + j * ny, r, r * f);
}
function stampRock(h, nx, ny, cx, cy, r, tall, wrap) {
  const R = Math.ceil(r), k = 1 / (r * r), X = Math.floor(cx), Y = Math.floor(cy);
  for (let y = -R; y <= R; y++) {
    let v = Y + y; if (wrap) v = (v + ny) % ny; else if (v < 0 || v >= ny) continue;
    for (let x = -R; x <= R; x++) { const q = (x * x + y * y) * k; if (q >= 1) continue; let u = X + x; if (u < 0 || u >= nx) { if (!wrap) continue; u = (u + nx) % nx; } h[v * nx + u] += Math.pow(1 - q, .42) * r * tall; }
  }
}

/* ---------- the horizon map and the texture ---------- */
/** One row: how steeply the sun must stand to reach every texel. +x points away from the sun, so what came earlier on the row stands
 * between a texel and the sun; of that only the upper hull (px, ph) counts. A row that repeats starts at its highest point: nothing beyond that can throw a shadow. */
function sweepRow(h, o, n, inv, wrap, px, ph, out) {
  let m = 0, top = 0; if (wrap) for (let x = 1, v = h[o]; x < n; x++) if (h[o + x] > v) { v = h[o + x]; m = x; }
  px[0] = m; ph[0] = h[o + m]; out[m] = wrap ? 0 : -2;
  for (let part = 0, i = m + 1, e = n, at = o; part < 2; part++, i = n, e = n + m, at = o - n) for (; i < e; i++) {
    const v = h[at + i]; let s = (ph[top] - v) * inv[i - px[top]];
    while (top > 0) { const t = (ph[top - 1] - v) * inv[i - px[top - 1]]; if (t < s) break; s = t; top--; }
    out[at + i - o] = s; top++; px[top] = i; ph[top] = v;
  }
}
const slow = THREE.DataUtils.toHalfFloat;
/** heights -> the texture. The four numbers of a texel become half floats: a row of 32-bit numbers (F, its bits I), two of them in one 32-bit word */
function pack(h, nx, ny, u, wrap) {
  const d = new Uint16Array(nx * ny * 4), D = new Int32Array(d.buffer), k = .5 / u, iu = 1 / u, F = new Float32Array(nx * 4), I = new Int32Array(F.buffer), inv = new Float64Array(nx + 1), px = new Int32Array(nx + 1), ph = new Float32Array(nx + 1), ha = new Float32Array(nx);
  for (let i = 1; i <= nx; i++) inv[i] = iu / i;
  for (let y = 0; y < ny; y++) {
    const o = y * nx, yu = (y + 1 < ny ? y + 1 : wrap ? 0 : y) * nx, yd = (y ? y - 1 : wrap ? ny - 1 : 0) * nx;
    sweepRow(h, o, nx, inv, wrap, px, ph, ha);
    let l = h[wrap ? o + nx - 1 : o], c = h[o];
    for (let x = 0, j = 0; x < nx; x++, j += 4) { const r = x + 1 < nx ? h[o + x + 1] : wrap ? h[o] : c; F[j] = c; F[j + 1] = (r - l) * k; F[j + 2] = (h[yu + x] - h[yd + x]) * k; F[j + 3] = ha[x]; l = c; c = r; }
    for (let j = 0, q = o * 2; j < nx * 4; j += 2, q++) {
      const a = I[j], b = I[j + 1], a1 = a & 0x7fffffff, b1 = b & 0x7fffffff;
      if (a1 >= 0x38800000 && b1 >= 0x38800000) D[q] = a >> 16 & 0x8000 | (a1 >> 13) - 0x1c000 | (b >> 16 & 0x8000 | (b1 >> 13) - 0x1c000) << 16;
      else D[q] = slow(F[j]) | slow(F[j + 1]) << 16;   // next to zero the format is a different one
    }
  }
  const t = new THREE.DataTexture(d, nx, ny, THREE.RGBAFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}
/** makes a relief with the loops above. bake.js has the same calls and leaves the work to the graphics card */
class Loops {
  constructor(nx, ny, u, wrap) { Object.assign(this, { nx, ny, u, wrap, h: new Float32Array(nx * ny), L: [], A: [] }); }
  noise(cells, amp, rnd) { this.L.push(layer(this.nx, this.ny, cells, rnd)); this.A.push(amp); }
  /** add the layers that wait, three at a time */
  flush() {
    const { h, nx, ny, L, A } = this; if (!L.length) return; const none = { A: new Float32Array(nx), B: new Float32Array(nx), a: 0, b: 0 }; while (L.length % 3) L.push(none);
    for (let y = 0; y < ny; y++) { for (let i = 0; i < A.length; i++) toRow(L[i], y, A[i]); for (let i = 0; i < L.length; i += 3) add3(h, y * nx, nx, L[i], L[i + 1], L[i + 2]); }
    this.L = []; this.A = [];
  }
  crater(x, y, r, f, rnd) { this.flush(); stampCrater(this.h, this.nx, this.ny, x, y, r, f, this.wrap, rnd); }
  rock(x, y, r, tall) { this.flush(); stampRock(this.h, this.nx, this.ny, x, y, r, tall, this.wrap); }
  finish(e, coarse) {
    this.flush(); const { h, nx, ny, u } = this; for (let i = 0; i < h.length; i++) h[i] *= u; if (e) edgeFade(h, nx, ny, e); const tex = pack(h, nx, ny, u, this.wrap);
    if (coarse) { const m = nx >> 3, c = new Float32Array(m * m); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) c[(y >> 3) * m + (x >> 3)] += h[y * nx + x] / 64; tex.low = c; tex.lowN = m; }
    return tex;
  }
}
function edgeFade(h, nx, ny, e) {
  const fade = (i, d) => { if (d < e) { d /= e; h[i] *= d * d * (3 - 2 * d); } };
  for (let y = 0; y < ny; y++) { const v = Math.min(y, ny - 1 - y); if (v < e) for (let x = 0; x < nx; x++) fade(y * nx + x, Math.min(v, x, nx - 1 - x)); else for (let x = 0; x < e; x++) { fade(y * nx + x, x); fade(y * nx + nx - 1 - x, x); } }
}
/** gl: the renderer. o: { n, period, seed, cover, rmax, relief, rocks, rockR, tall, fresh, low (keep a coarse copy for the horizon line) } */
export function tile(gl, o) {
  const n = o.n, u = o.period / n, rnd = dice(o.seed), g = bakeWith(gl) ? new Bake(n, n, u, true, LV) : new Loops(n, n, u, true);
  if (o.relief) { let a = o.relief / u, c = o.cells || 3; for (let k = 0; k < 6; k++) { g.noise(c, a, rnd); a *= .5; c *= 2; } }
  let r = o.rmax * n;
  while (r > 1.3) { const cnt = Math.max(1, Math.round(o.cover * n * n / (Math.PI * r * r))); for (let i = 0; i < cnt; i++) { const f = rnd(), s = r * (.72 + .56 * rnd()); g.crater(rnd() * n, rnd() * n, s, (o.fresh || .8) * (.12 + .88 * f * f * f + .2 * f), rnd); } r /= 1.62; }
  for (let i = 0; i < (o.rocks || 0); i++) { const q = Math.pow(rnd(), 5), s = (o.rockR || 3) * (.35 + q * 1.9); g.rock(rnd() * n, rnd() * n, s, (o.tall || 1) * (.7 + .8 * rnd())); }
  g.noise(n >> 3, .22, rnd); g.noise(n >> 2, .12, rnd); return g.finish(0, o.low);
}
/** a relief that does not repeat: height field drawn by a function, then craters, then the sweep.
 *  o: { nx, ny, w (world width), seed, cover, rmax, paint(nx, ny, u) -> [texture, gain] on the graphics card, base(h, nx, ny, u) without it } */
export function plate(gl, o) {
  const { nx, ny } = o, u = o.w / nx, rnd = dice(o.seed), ro = o.rough ?? 1, card = bakeWith(gl), g = card ? new Bake(nx, ny, u, false, LV) : new Loops(nx, ny, u, false);
  if (card) g.heights(...o.paint(nx, ny, u)); else o.base(g.h, nx, ny, u);
  if (ro) { g.noise(40, 1.3 * ro / u, rnd); g.noise(160, .5 * ro / u, rnd); g.noise(400, .22 * ro / u, rnd); }
  let r = o.rmax / u; while (r > 1.3) { const cnt = Math.round(o.cover * nx * ny / (Math.PI * r * r)); for (let i = 0; i < cnt; i++) { const f = rnd(); g.crater(rnd() * nx, rnd() * ny, r * (.72 + .56 * rnd()), .15 + .7 * f * f, rnd); } r /= 1.7; }
  for (let i = 0; i < (o.rocks || 0); i++) g.rock(rnd() * nx, rnd() * ny, (o.rockR || 2) * (.5 + 1.6 * Math.pow(rnd(), 4)), .8 + .7 * rnd());
  return g.finish(Math.round(nx * .06), false);       // it fades to zero at the edge, so that the plate lies in the plain
}
/** sliding sums over 2r+1 values of p (padded by e = r + 1 on both sides), written to d from o on */
function sumRow(p, d, o, a, b, r) { let t = 0; const w = 2 * r + 1; for (let x = a + 1; x <= a + w; x++) t += p[x]; o -= 1; for (let x = a + 1, z = b + 1; x <= z; x++) { d[o + x] = t; t += p[x + w] - p[x]; } }
function sumDownTwice(t, v, s, d, o, f, g, x0, x1) { for (let x = x0; x <= x1; x++) { d[o + x] = t[x]; const a = v[x] + s[f + x] - 2 * s[o + x] + s[g + x]; v[x] = a; t[x] += a; } }
function sumDown(v, s, d, o, f, g, x0, x1) { for (let x = x0; x <= x1; x++) { const t = v[x]; d[o + x] = t; v[x] = t + s[f + x] - s[g + x]; } }
/** the same twice in one go (the sum of the sums), straight from the picture: for a row with nothing but black near its ends */
function sumTwice(c, o, d, a, b, r) { const w = 2 * r + 1; let t = 0, s = c[o + a - 1 + w]; for (let x = o + a, z = o + b; x <= z; x++) { t += s; d[x] = t; s += c[x + w] - 2 * c[x] + c[x - w]; } }
/** Brightness (0..255), box-blurred twice per axis, in whole numbers. Returns { s, k, x0, y0, x1, y1 }: s[i] * k = 0..1; outside the box there is nothing */
export function soft(c, nx, ny, r) {
  const e = r + 1, p = new Int32Array(nx + 2 * e), q = new Int32Array(nx + 2 * e), v = new Int32Array(nx), A = new Int32Array(nx * ny), B = new Int32Array(nx * ny); let x0 = nx, x1 = -1, y0 = ny, y1 = -1;
  const first = o => { let x = 0; while (x < nx && !c[o + x]) x++; return x; }, last = o => { let x = nx - 1; while (!c[o + x]) x--; return x; }, copy = o => { for (let x = 0; x < nx; x++) p[x + e] = c[o + x]; };
  for (let y = 0; y < ny; y++) {                       // along the rows, from the first to the last texel that is not black
    const o = y * nx, l = first(o); if (l === nx) continue;
    const a = Math.max(0, l - 2 * r), b = Math.min(nx - 1, last(o) + 2 * r); if (a < x0) x0 = a; if (b > x1) x1 = b; if (y < y0) y0 = y; y1 = y; if (a > 2 * r && b + 2 * r + 1 < nx) { sumTwice(c, o, A, a, b, r); continue; }
    copy(o); p.fill(p[e], 0, e); p.fill(p[nx + r], nx + e); q.fill(0); sumRow(p, q, e, a, b, r);
    if (a === 0) q.fill(q[e], 0, e); if (b === nx - 1) q.fill(q[nx + r], nx + e); sumRow(q, A, o, a, b, r);
  }
  if (x1 < 0) return { s: A, k: 0, x0: 0, y0: 0, x1: -1, y1: -1 };
  y0 = Math.max(0, y0 - 2 * r); y1 = Math.min(ny - 1, y1 + 2 * r);
  // down the columns: all of them at once, row after row. Where nothing changes at the upper and lower end, both times in one go
  const m = 2 * r + 1, still = (a, b) => { for (let y = a; y <= b; y++) for (let x = x0; x <= x1; x++) if (A[y * nx + x] !== A[(a ? ny - 1 : 0) * nx + x]) return false; return true; };
  if (still(0, m) && still(ny - 1 - m, ny - 1)) {
    const t = new Int32Array(nx), y2 = Math.max(0, y0 - 1); for (let x = x0; x <= x1; x++) t[x] = A[y2 * nx + x] * m * m;
    for (let y = y2; y <= y1; y++) sumDownTwice(t, v, A, B, y * nx, Math.min(ny - 1, y + m) * nx, Math.max(0, y - m) * nx, x0, x1);
    return { s: B, k: 1 / (255 * m ** 4), x0, y0, x1, y1 };
  }
  for (let n = 0; n < 2; n++) {
    const s = n ? B : A, d = n ? A : B; v.fill(0); for (let y = y0 - r; y <= y0 + r; y++) { const o = Math.min(ny - 1, Math.max(0, y)) * nx; for (let x = x0; x <= x1; x++) v[x] += s[o + x]; }
    for (let y = y0; y <= y1; y++) sumDown(v, s, d, y * nx, Math.min(ny - 1, y + e) * nx, Math.max(0, y - r) * nx, x0, x1);
  }
  return { s: A, k: 1 / (255 * (2 * r + 1) ** 4), x0, y0, x1, y1 };
}
/** the red of a piece of a canvas */
export function red(g, x, y, w, h) { const c = new Uint32Array(g.getImageData(x, y, w, h).data.buffer), a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = c[i]; return a; }

const COMMON = `
uniform vec2 uSun;            // horizontal direction towards the sun
uniform vec4 uScale;          // periods of the three tiles, w: width of the plate
uniform vec3 uAmp;            // how strong each tile is
uniform vec4 uPlate;          // centre x, z of the plate, ratio ny/nx, strength
uniform vec4 uCliff;          // z of the edge, depth, width, ridge height
uniform vec2 uOff;            // the piece of the moon we are on
uniform float uR,uFar;
uniform sampler2D t1,t2,t3,tp;
vec2 sunUv(vec2 p){return vec2(-dot(p,uSun),dot(p,vec2(-uSun.y,uSun.x)));}
float edgeZ(float x){return uCliff.x+46.*sin(x*.011+1.)+17.*sin(x*.031)+7.*sin(x*.083+2.);}
float macro(vec2 p){
  if(uCliff.y<=0.)return 0.;
  float d=(edgeZ(p.x)-p.y)/uCliff.z;                       // 0 at the lip, 1 at the foot
  float s=clamp(d,0.,1.);float w=s*s*(3.-2.*s);
  float lip=9.*exp(-d*d*9.)*step(d,.0)+9.*exp(-d*d*60.)*step(0.,d);
  float t=d*4.;float ter=.055*(smoothstep(0.,.25,fract(t))-fract(t))*step(0.,d)*step(d,1.);
  float far=0.;if(uCliff.w>0.){float q=length(p-vec2(0.,uCliff.x));far=smoothstep(2300.,3500.,q+240.*sin(p.x*.0021+.7)+120.*sin(p.x*.0057));}
  return lip-uCliff.y*(w+ter)+far*uCliff.w*(.62+.25*sin(p.x*.0032+2.)+.13*sin(p.x*.0093+.6)+.07*sin(p.x*.021));
}`;
/** a fan of ground in front of the camera: across -1..1, away 0..1 */
function fan(cols, rows) {
    const g = new THREE.BufferGeometry(), a = new Float32Array((cols + 1) * (rows + 1) * 3), ix = new Uint32Array(cols * rows * 6); let k = 0;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { a[k++] = i / cols * 2 - 1; a[k++] = j / rows; a[k++] = 0; }
    k = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = j * (cols + 1) + i, q = p + cols + 1; ix[k++] = p; ix[k++] = p + 1; ix[k++] = q; ix[k++] = p + 1; ix[k++] = q + 1; ix[k++] = q; }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .5, 0), Math.sqrt(1.25)); return g; // the sphere: or three.js looks through all points for it
}
export class Moon {
  constructor(tiles, cols = 560, rows = 230) {
    const g = fan(cols, rows); this.near = g; this.wide = fan(400, 180); this.wideCols = 400;   // the high view of page 1 needs fewer, larger pieces
    const v = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), f = x => ({ value: x });
    this.u = {
      t1: f(tiles[0]), t2: f(tiles[1]), t3: f(tiles[2]), tp: f(tiles[3]), uSun: { value: new THREE.Vector2(1, 0) }, uScale: v(4096, 640, 90, 1200), uAmp: { value: new THREE.Vector3(1, 1, 1) }, uPlate: v(0, 0, .5, 0),
      uCliff: v(0, 0, 1, 0), uOff: { value: new THREE.Vector2() }, uR: f(12000), uFar: f(1), uGrid: v(1, 6, 7000, cols), uEye: { value: new THREE.Vector3() }, uE: f(.12), uFloor: f(0), uGain: f(1), uEarth: { value: new THREE.Vector3() }, uCurve: f(1), uFill: f(0), uPow: f(1.15), uMare: f(0), uSoft: f(0), uHead: f(0), uNarrow: f(1)
    };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `precision highp float;${COMMON}
uniform vec4 uGrid;uniform vec3 uEye;uniform float uHead,uNarrow,uCurve,uE,uFloor;varying vec3 vP;varying vec3 vS;varying vec3 vL;varying vec3 vM;varying float vD;
float hsh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}
void main(){
  float r=uGrid.y*pow(uGrid.z/uGrid.y,position.y),a=position.x*uGrid.x*mix(1.,uNarrow,smoothstep(.34,.80,position.y))+uHead;vec2 p=uEye.xz+r*vec2(sin(a),-cos(a));
  float st=max(r*.012,r*2.*uGrid.x/uGrid.w);vec2 q=p+uOff,s=sunUv(q);
  float h=textureLod(t1,s/uScale.x,max(0.,log2(st/(uScale.x/1024.)))).r*uAmp.x+textureLod(t2,s/uScale.y,max(0.,log2(st/(uScale.y/1024.)))).r*uAmp.y;
  if(r<uScale.z*6.)h+=textureLod(t3,s/uScale.z,max(0.,log2(st/(uScale.z/1024.)))).r*uAmp.z*smoothstep(uScale.z*6.,uScale.z*3.,r);
  float m=macro(p),e=.6+r*.004;vM=vec3(m,(macro(p+vec2(e,0.))-m)/e,(macro(p+vec2(0.,e))-m)/e);
  float k=1.;
  if(uPlate.w>0.){vec2 w=sunUv(p-uPlate.xy)/uScale.w;w.y/=uPlate.z;w+=.5;vec2 c=min(w,1.-w);float in_=smoothstep(0.,.05,min(c.x,c.y));k=1.-.86*in_*uPlate.w;h=h*k+textureLod(tp,w,max(0.,log2(st/(uScale.w/float(textureSize(tp,0).x))))).r*uPlate.w*step(0.,min(c.x,c.y));}
  vD=r;vP=vec3(p.x,h+m-dot(p-uEye.xz,p-uEye.xz)/(2.*uR),p.y);
  vS=vec3(smoothstep(.15,.95,(edgeZ(p.x)-p.y)/uCliff.z)*step(1.,uCliff.y),dot(p-uEye.xz,uSun)/uR*uCurve,.62+.26*vn(q*.0021));   // what changes slowly is worked out here: basin, bend of the ground, broad tone
  {float el=clamp(uE+vS.y+uFloor*vS.x,-1.2,1.3);vL=vec3(sin(el),cos(el),el);}   // so is the height of the sun
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`,
      fragmentShader: `precision highp float;${COMMON}
uniform vec3 uEye,uEarth;uniform float uGain,uFill,uPow,uMare,uSoft;varying vec3 vP;varying vec3 vS;varying vec3 vL;varying vec3 vM;varying float vD;
void main(){
  vec2 q=vP.xz+uOff,s=sunUv(q),ox=vec2(-uSun.x,-uSun.y),oy=vec2(-uSun.y,uSun.x);
  vec4 a=texture2D(t1,s/uScale.x)*uAmp.x,b=texture2D(t2,s/uScale.y)*uAmp.y,c=vec4(0.),d=vec4(0.);float k=1.,in_=0.;vec2 w=vec2(0.);
  if(uPlate.w>0.){w=sunUv(vP.xz-uPlate.xy)/uScale.w;w.y/=uPlate.z;w+=.5;vec2 e=min(w,1.-w);in_=smoothstep(0.,.05,min(e.x,e.y))*uPlate.w;k=1.-.86*in_;if(in_>0.)d=textureGrad(tp,w,dFdx(w),dFdy(w))*in_;}
  float n3=smoothstep(uScale.z*7.,uScale.z*2.,vD)*(1.-smoothstep(.5,.95,in_));vec2 s3=s/uScale.z,dx3=dFdx(s3),dy3=dFdy(s3);if(n3>0.)c=textureGrad(t3,s3,dx3,dy3)*uAmp.z*n3;
  a*=k;b*=k;c*=k;
  float fl=vS.x;
  float el=vL.z;float tE=vL.x/vL.y;   // the ground bends: further towards the sun it stands higher
  float sm=dot(vM.yz,uSun),s1=-a.y,s2=-b.y,s0=-d.y;       // slopes that rise towards the sun
  float pw=.0048+.0011*max(0.,vD*.0008);
  float w1=pw+fwidth(a.a)*.6,w2=pw+fwidth(b.a)*.6,w3=pw+fwidth(c.a)*.6;
  float lit=smoothstep(-w1,w1,tE-sm-a.a)*smoothstep(-w2,w2,tE-sm-s1-b.a);
  if(n3>0.)lit*=mix(1.,smoothstep(-w3,w3,tE-sm-s1-s2-c.a),n3);
  if(uPlate.w>0.){float w4=pw+fwidth(d.a)*.6;lit*=mix(1.,smoothstep(-w4,w4,tE-sm-d.a),step(.001,abs(d.a)+abs(d.x)));}
  vec2 g=a.yz+b.yz+c.yz+d.yz;vec2 gw=ox*g.x+oy*g.y+vM.yz;
  vec2 gf=gw-(ox*d.y+oy*d.z);vec3 nf=normalize(vec3(-gf.x,1.,-gf.y));
  vec3 n=normalize(vec3(-gw.x,1.,-gw.y)),L=vec3(uSun*vL.y,vL.x).xzy;float m0=max(dot(n,L),0.),ls=0.;
  if(m0*(lit+uSoft)>0.){float mu=max(dot(n,normalize(uEye-vP)),.06);ls=pow(2.2*m0/(m0+mu*.8+.02),uPow);}                 // Lommel-Seeliger: regolith looks flat, not round
  float day=smoothstep(-.0046,.0046,el);
  float al=vS.z+.22*clamp(.5+b.x*.16,0.,1.)+.16*clamp(.5+(c.x+d.y*.4)*.9,0.,1.)+clamp((a.x+b.x)*.004,-.06,.1);al*=.86+.5*clamp(length(g)*.35,0.,.6);
  float top=smoothstep(6.,15.,d.x);float af=al;al*=mix(1.,mix(.34,1.55,top),uMare*fl);lit=mix(lit,1.,uSoft);
  vec3 col=vec3(.62,.585,.53)*al*ls*lit*day*uGain*vec3(1.,.972,.92);
  float ea=max(dot(nf,uEarth),0.);col+=vec3(.05,.12,.24)*af*ea*ea*uFill;   // earthlight, hardly there
  gl_FragColor=vec4(col,1.);
}` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.cols = cols;
  }
}
