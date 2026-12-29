// Pictures of heights, made once: the letters (from a distance field) and the roots.
import { seeded } from './stage.js';
export const TW = 1152, TH = 720, PX = 72;               // 16 x 10 units
const FAR = 1e5, ALL = [0, 0, TW, TH];                  // a box: left, top, right, bottom
/** how much of every point the ink covers, 0..255 */
function shape(drawFn) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; drawFn(g);
  const p = new Uint32Array(g.getImageData(0, 0, TW, TH).data.buffer), a = new Uint8Array(TW * TH); for (let i = 0; i < a.length; i++) a[i] = p[i] >>> 24; return a;
}
// squared distance of a point to the outline that runs through it; 1e10: the outline is elsewhere. TO: for the points outside, FROM: for those inside
const TO = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v > .5 ? 0 : v > 0 ? (.5 - v) ** 2 : 1e10; }), FROM = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .5 ? 0 : v < 1 ? (v - .5) ** 2 : 1e10; });
/** squared distance of every point in the box to the nearest point of the shape */
function far2(ink, cost, [x0, y0, x1, y1] = ALL) {
  const f = new Float32Array(TW * TH), at = new Int32Array(TW).fill(-FAR), s = new Float32Array(TW), v = new Int32Array(TW + 1), z = new Float64Array(TW + 2), c = new Float32Array(TW + 1);
  // up and down: a point next to the outline costs less than one step, so the nearest one above or below is the right one. All columns go side by side, row after row
  for (let y = y0; y < y1; y++) down(f, ink, cost, at, s, y * TW, x0, x1, y);
  at.fill(FAR + TH); s.fill(0); for (let y = y1 - 1; y >= y0; y--) up(f, ink, cost, at, s, y * TW, x0, x1, y);
  for (let y = y0; y < y1; y++) { const o = y * TW, end = o + x1; let i = o + x0; while (i < end) { if (f[i] === 0) { i++; continue; } let e = i; while (e < end && f[e] !== 0) e++; between(f, i > o + x0 ? i - 1 : i, e < end ? e + 1 : e, v, z, c); i = e; } }
  return f;
}
function down(f, ink, cost, at, s, o, x0, x1, y) { for (let x = x0; x < x1; x++) { const c = cost[ink[o + x]]; if (c < 9e9) { at[x] = y; s[x] = f[o + x] = c; } else { const e = y - at[x]; f[o + x] = e * e + s[x]; } } }
function up(f, ink, cost, at, s, o, x0, x1, y) { for (let x = x0; x < x1; x++) { const c = cost[ink[o + x]]; if (c < 9e9) { at[x] = y; s[x] = c; } else { const e = at[x] - y, d = e * e + s[x]; if (d < f[o + x]) f[o + x] = d; } } }
/** the same along one piece of a row, from one point of the shape to the next: the lowest of all parabolas */
function between(f, from, to, v, z, s) {
  const len = to - from; let k = -1;
  for (let q = 0; q < len; q++) { const c = s[q] = f[from + q]; if (c >= 9e9) continue; const cq = c + q * q; let p = -1e20; while (k >= 0) { const r = v[k]; p = (cq - (s[r] + r * r)) / (2 * q - 2 * r); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; k++; v[k] = q; z[k] = p; }
  if (k < 0) return; z[k + 1] = 1e20; k = 0;
  for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[from + q] = e * e + s[r]; }
}
/** a: heights, r: reach, in a box; b: an array of the same size to work in */
function blur(a, r, times = 2, [x0, y0, x1, y1] = ALL, b = new Float32Array(a.length)) {
  const n = 2 * r + 1, s = new Float64Array(TW), out = Int32Array.from({ length: x1 }, (_, x) => Math.max(x0, x - r)), next = Int32Array.from({ length: x1 }, (_, x) => Math.min(x1 - 1, x + r + 1)), row = y => Math.min(y1 - 1, Math.max(y0, y)) * TW;
  while (times--) {
    for (let y = y0; y < y1; y++) along(a, b, y * TW, x0, x1, r, n, out, next);
    s.fill(0); for (let y = y0 - r; y <= y0 + r; y++) { const o = row(y); for (let x = x0; x < x1; x++) s[x] += b[o + x]; }
    for (let y = y0; y < y1; y++) across(a, b, s, y * TW, row(y - r), row(y + r + 1), x0, x1, n);
  }
  return a;
}
function along(a, b, o, x0, x1, r, n, out, next) { let s = 0; for (let x = x0 - r; x <= x0 + r; x++) s += a[o + Math.min(x1 - 1, Math.max(x0, x))]; for (let x = x0; x < x1; x++) { b[o + x] = s / n; s += a[o + next[x]] - a[o + out[x]]; } }
function across(a, b, s, o, out, next, x0, x1, n) { for (let x = x0; x < x1; x++) { a[o + x] = s[x] / n; s[x] += b[next + x] - b[out + x]; } }
/** a stroke cut like a bank of milk: a soft foot, a steep wall, a crisp shoulder, a slightly domed top. d: units inside the outline. The shader has the same lines */
export const bank = d => { const w = Math.max(0, d / .27), k = Math.max(.16 - Math.abs(w - 1), 0), u = Math.min(1, w) - k * k * 1.56, v = 1 - Math.min(1, Math.max(0, (d - .27) / .2)); return .97 * u * u * (1.8 - .8 * u) + .03 * (1 - v * v); };
/** r: the relief of 하나 (0..1), g: distance to it outside (units), d: distance inside, b: SSI 0..1. A page that shows only one of the two leaves the other one out */
export function letters(hana, ssi) { return { ...(hana && relief(hana)), ...(ssi && { b: raised(ssi) }) }; }
function relief({ draw, grow }) {
  const ink = shape(draw), a = far2(ink, TO), b = far2(ink, FROM), n = TW * TH, r = new Float32Array(n), d = b, g = a, top = bank(1);   // the new numbers take the place of the old ones: fresh arrays of this size cost as much as the sums
  for (let i = 0; i < n; i++) g[i] = -(d[i] = (Math.fround(Math.sqrt(b[i]) - Math.sqrt(a[i])) + grow) / PX);
  blur(d, 2, 3, ALL, r); blur(g, 11, 2, ALL, r); for (let i = 0; i < n; i++) { const q = d[i]; r[i] = q > .5 ? top : q > 0 ? bank(q) : 0; if (g[i] < 0) g[i] = 0; } return { r, g, d };
}
function raised({ draw, grow, width }) {                   // it ends a few points outside the outline: only the distance out there counts, and only near the word
  const ink = shape(draw), n = TW * TH, b = new Float32Array(n), m = Math.ceil(grow + width / 2) + 6; let x0 = TW, y0 = TH, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) if (ink[i]) { const y = i / TW | 0, x = i - y * TW; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  const box = [Math.max(0, x0 - m), Math.max(0, y0 - m), Math.min(TW, x1 + m), Math.min(TH, y1 + m)], a = far2(ink, TO, box);
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0], o = y * TW + x; x < box[2]; x++, o++) b[o] = Math.min(1, Math.max(0, (grow - Math.sqrt(a[o])) / width + .5));
  return blur(b, 2, 2, box);
}
export const sampler = a => (x, y) => { const u = (x / 16 + .5) * TW - .5, v = (.5 - y / 10) * TH - .5, i = Math.max(0, Math.min(TW - 2, Math.floor(u))), j = Math.max(0, Math.min(TH - 2, Math.floor(v))), fu = u - i, fv = v - j, o = j * TW + i; return (a[o] * (1 - fu) + a[o + 1] * fu) * (1 - fv) + (a[o + TW] * (1 - fu) + a[o + TW + 1] * fu) * fv; };
/** roots under (0, top): r = height, g = the share of the whole length that is there before this piece grows */
export function roots(top) {
  const rnd = seeded(20260727), segs = [];
  const walk = (x, y, a, len, rad, at, lvl, side) => {
    const st = .07; let n = Math.round(len / st), drift = (rnd() - .5) * .5; const kids = [];
    for (let i = 0; i < n; i++) {
      const f = i / n, r = Math.max(.034, rad * (1 - .72 * f)); let nx, ny;
      if (lvl === 0) a = -Math.PI / 2; else { drift += (rnd() - .5) * .34; drift *= .93; a += drift * .16; const want = -Math.PI / 2 + side * (lvl === 1 ? .78 : .7); a += (want - a) * .012; a = Math.max(-Math.PI + .12, Math.min(-.12, a)); }
      nx = x + Math.cos(a) * st; ny = y + Math.sin(a) * st; if (Math.abs(nx) > 7.75 || ny < -4.75 || (lvl && ny > top - .22)) break;
      segs.push([x, y, nx, ny, r, at, st]); x = nx; y = ny; at += st;
      const gap = lvl === 0 ? .46 : lvl === 1 ? .66 : .95; if (lvl < 3 && i > 3 && rnd() < st / gap) { const s = lvl === 0 ? (kids.length % 2 ? 1 : -1) : rnd() < .5 ? 1 : -1; kids.push([x, y, a, r, at, s, f]); }
    }
    for (const [kx, ky, ka, kr, kat, s, f] of kids) { const L = lvl === 0 ? (8.2 - 5.0 * f) * (.55 + .5 * rnd()) : lvl === 1 ? (.9 + 1.9 * rnd()) * (1 - .35 * f) : .3 + .8 * rnd(); walk(kx, ky, ka + s * (lvl === 0 ? (f < .3 ? .42 + .4 * rnd() : .7 + .45 * rnd()) : .45 + .5 * rnd()), L, Math.max(.04, kr * (lvl === 0 ? .55 + .12 * rnd() : .62)), kat, lvl + 1, lvl === 0 ? s : side || s); }
  };
  walk(0, top, -Math.PI / 2, 7.4, .20, 0, 0, 0);
  segs.sort((p, q) => p[5] - q[5]); const total = segs.reduce((s, q) => s + q[6], 0); let run = 0; for (const s of segs) { s[7] = run / total; run += s[6]; }
  const n = TW * TH, h = new Float32Array(n), t = new Float32Array(n).fill(1.2), best = new Float32Array(n).fill(9);
  for (const s of segs) stamp(h, t, best, (s[0] + 8) * PX, (5 - s[1]) * PX, (s[2] + 8) * PX, (5 - s[3]) * PX, s[4], s[7]);
  blur(h, 1, 1); return { h, t };
}
/** one short round piece from a to b */
function stamp(h, t, best, ax, ay, bx, by, r, f) {
  const rp = (r + .07) * PX, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, i0 = Math.max(0, Math.floor(Math.min(ax, bx) - rp)), i1 = Math.min(TW - 1, Math.ceil(Math.max(ax, bx) + rp)), j0 = Math.max(0, Math.floor(Math.min(ay, by) - rp)), j1 = Math.min(TH - 1, Math.ceil(Math.max(ay, by) + rp));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    let u = ((i - ax) * dx + (j - ay) * dy) / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const x = i - ax - u * dx, y = j - ay - u * dy, d = Math.sqrt(x * x + y * y) / PX, o = j * TW + i, e = d - r; if (e < best[o]) { best[o] = e; t[o] = f; }
    if (d < r) { const q = d / r, z = Math.sqrt(1 - q * q) * (r * 1.25 + .05); if (z > h[o]) h[o] = z; }
  }
}
// half floats: what the sign and the exponent of a number become, and how far its other bits move
const BASE = new Uint16Array(512), SHIFT = new Uint8Array(512);
for (let i = 0; i < 256; i++) { const e = i - 127, b = e < -27 ? 0 : e < -14 ? 1024 >> -e - 14 : e < 16 ? e + 15 << 10 : 31744; BASE[i] = b; BASE[i + 256] = b | 32768; SHIFT[i] = SHIFT[i + 256] = e < -27 ? 24 : e < -14 ? -e - 1 : e < 16 ? 13 : 24; }
/** the numbers a[from ..] (Float32Array) as half floats: d[to], d[to + step], ... */
export function halves(a, from, n, d, to, step) { const b = new Uint32Array(a.buffer); for (let i = 0, o = to; i < n; i++, o += step) { const f = b[from + i], e = f >>> 23; d[o] = BASE[e] + ((f & 8388607) >> SHIFT[e]); } }
