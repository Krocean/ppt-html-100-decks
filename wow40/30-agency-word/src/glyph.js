/* glyph.js : a letter becomes a plump rubber body.
 * outline -> coverage raster (non-zero winding, own scanline filler) -> signed distance field, corners softened
 * -> rounded solid as a distance function -> surface nets, every vertex pushed onto the surface, normals from the field.
 * One unit = 1 em. x is centred, y = 0 is the lowest point of the letter (it stands on its own feet). */
import json from './glyphs.json';
const G = {}; json.glyphs.forEach(g => { G[g.ch] = g; });

function contours(g, sy) {
  const cs = []; let p = null, X = 0, Y = 0;
  for (const c of g.d) {
    if (c[0] === 'M') { p = [[c[1], c[2] * sy]]; cs.push(p); X = c[1]; Y = c[2]; }
    else if (c[0] === 'L') { p.push([c[1], c[2] * sy]); X = c[1]; Y = c[2]; }
    else if (c[0] === 'Q') { for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; p.push([u * u * X + 2 * u * t * c[1] + t * t * c[3], (u * u * Y + 2 * u * t * c[2] + t * t * c[4]) * sy]); } X = c[3]; Y = c[4]; }
    else if (c[0] === 'C') { for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; p.push([u ** 3 * X + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t ** 3 * c[5], (u ** 3 * Y + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t ** 3 * c[6]) * sy]); } X = c[5]; Y = c[6]; }
  }
  return cs;
}
/** squared distance to the nearest zero, first down the columns, then along the rows */
function edt(f, w, h) {
  const n = Math.max(w, h), v = new Int32Array(n + 1), z = new Float64Array(n + 2), s = new Float64Array(n + 1);
  const line = (at, step, len) => {
    let k = -1, zero = true;
    for (let q = 0, i = at; q < len; q++, i += step) { const c = s[q] = f[i]; if (c !== 0) { zero = false; if (c >= 1e11) continue; } const cq = c + q * q; let p = -1e20; while (k >= 0) { const r = v[k]; p = (cq - (s[r] + r * r)) / (2 * q - 2 * r); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; k++; v[k] = q; z[k] = p; }
    if (zero || k < 0) return; z[k + 1] = 1e20; k = 0;
    for (let q = 0, i = at; q < len; q++, i += step) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[i] = e * e + s[r]; }
  };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w); return f;
}
/** all sides of the outline in one list: ax, ay, bx, by, by - ay, bx - ax */
function sides(cs) { let n = 0; for (const c of cs) n += c.length; const E = new Float64Array(n * 6); let o = 0; for (const c of cs) for (let i = 0; i < c.length; i++) { const a = c[i], b = c[i + 1 < c.length ? i + 1 : 0]; E[o++] = a[0]; E[o++] = a[1]; E[o++] = b[0]; E[o++] = b[1]; E[o++] = b[1] - a[1]; E[o++] = b[0] - a[0]; } return E; }
function wind(E, x, y) { let n = 0; for (let i = 0; i < E.length; i += 6) { const ay = E[i + 1], up = ay <= y; if (up !== (E[i + 3] <= y) && E[i] + (y - ay) / E[i + 4] * E[i + 5] > x) n += up ? 1 : -1; } return n; }
const RES = 110, PAD = 26;      // raster cells per em
const fields = {};
/** a letter stretched by sy: its measures, and at(x, y), the signed distance to its outline (negative inside), worked out when it is first asked for */
export function field(ch, sy = 1) {
  const key = ch + sy; if (fields[key]) return fields[key];
  const cs = contours(G[ch], sy); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const c of cs) for (const [x, y] of c) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return fields[key] = { ch, at(x, y) { this.at = distance(cs, x0, x1, y0, y1); return this.at(x, y); }, w: x1 - x0, h: y1 - y0, base: -y0, adv: G[ch].adv, lsb: x0, cx: (x0 + x1) / 2 };
}
function distance(cs, x0, x1, y0, y1) {
  const cx = (x0 + x1) / 2, w = Math.ceil((x1 - x0) * RES) + PAD * 2, h = Math.ceil((y1 - y0) * RES) + PAD * 2, E = sides(cs);
  const cov = new Float32Array(w * h), SUB = 5, hx = new Float64Array(E.length / 6), hn = new Int8Array(E.length / 6);
  for (let r = PAD * SUB; r < (h - PAD) * SUB; r++) {                                          // where the line crosses the outline, from left to right
    const y = ((r + .5) / SUB - PAD) / RES + y0, o = (r / SUB | 0) * w; let m = 0, wn = 0;
    for (let i = 0; i < E.length; i += 6) { const ay = E[i + 1], up = ay <= y; if (up === (E[i + 3] <= y)) continue; const x = (E[i] + (y - ay) / E[i + 4] * E[i + 5] - x0) * RES + PAD; let k = m++; while (k > 0 && hx[k - 1] > x) { hx[k] = hx[k - 1]; hn[k] = hn[k - 1]; k--; } hx[k] = x; hn[k] = up ? 1 : -1; }
    for (let i = 0; i < m - 1; i++) { wn += hn[i]; if (!wn) continue; const a = hx[i], b = hx[i + 1]; for (let x = a | 0; x < b; x++) { const k = (b < x + 1 ? b : x + 1) - (a > x ? a : x); if (k > 0) cov[o + x] += k / SUB; } }
  }
  const A = new Float64Array(w * h), F = new Float32Array(w * h), T = new Float32Array(w * h);
  for (let i = 0; i < A.length; i++) { const v = cov[i]; A[i] = v > .5 ? 0 : v > .001 ? (.5 - v) * (.5 - v) : 1e12; }
  edt(A, w, h); for (let i = 0; i < A.length; i++) { const v = cov[i]; F[i] = v > .5 ? (v < .999 ? .5 - v : -1) / RES : Math.sqrt(A[i]) / RES; } // inside only the sign is needed, and how sure it is
  // near the outline the exact distance to its segments: a raster leaves ribs on slanted strokes
  const list = []; for (let i = 0; i < E.length; i += 6) { const ax = E[i], ay = E[i + 1], dy = E[i + 4], dx = E[i + 5], l = dx * dx + dy * dy; if (l < 1e-10) continue;
    const L = Math.sqrt(l), n = Math.ceil(L / .02), ex = dy / L * .003, ey = -dx / L * .003;       // strokes overlap: only pieces on the rim of the union count
    for (let j = 0; j < n; j++) { const mx = ax + dx * (j + .5) / n, my = ay + dy * (j + .5) / n; if (!wind(E, mx + ex, my + ey) !== !wind(E, mx - ex, my - ey)) list.push(ax + dx * j / n, ay + dy * j / n, dx / n, dy / n, n * n / l); } }
  // the distance of the middle of a tile decides which segments can be the nearest one somewhere in the tile: big tiles first, small ones in them
  const S = Float64Array.from(list), N = S.length / 5, D = new Float64Array(N), all = new Int32Array(N), big = new Int32Array(N), few = new Int32Array(N); for (let k = 0; k < N; k++) all[k] = k * 5;
  const pick = (from, n, to, x, y, size) => {
    const X = (x + size / 2 - PAD) / RES + x0, Y = (y + size / 2 - PAD) / RES + y0; let m = 1e9, c = 0;
    for (let i = 0; i < n; i++) { const k = from[i], px = X - S[k], py = Y - S[k + 1], dx = S[k + 2], dy = S[k + 3]; let t = (px * dx + py * dy) * S[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, d = D[i] = ex * ex + ey * ey; if (d < m) m = d; }
    const r = Math.sqrt(m) + size * 1.42 / RES, q = r * r; for (let i = 0; i < n; i++) if (D[i] <= q) to[c++] = from[i]; return c;
  };
  for (let Y0 = 0; Y0 < h; Y0 += 16) for (let X0 = 0; X0 < w; X0 += 16) {
    let nb = -1; for (let ty = Y0; ty < Y0 + 16 && ty < h; ty += 4) for (let tx = X0; tx < X0 + 16 && tx < w; tx += 4) {
      let nf = -1; for (let y = ty; y < ty + 4 && y < h; y++) for (let x = tx; x < tx + 4 && x < w; x++) {
        const i = y * w + x, f = F[i]; if (f > .12) continue; if (nf < 0) { if (nb < 0) nb = pick(all, N, big, X0, Y0, 16); nf = pick(big, nb, few, tx, ty, 4); }
        const X = (x + .5 - PAD) / RES + x0, Y = (y + .5 - PAD) / RES + y0; let m = 1e9;
        for (let j = 0; j < nf; j++) { const k = few[j], px = X - S[k], py = Y - S[k + 1], dx = S[k + 2], dy = S[k + 3]; let t = (px * dx + py * dy) * S[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, d = ex * ex + ey * ey; if (d < m) m = d; }
        F[i] = (f > .004 ? 1 : f < -.004 ? -1 : wind(E, X, Y) ? -1 : 1) * Math.sqrt(m);
      }
    }
  }
  const a = .054, b = .244, c = .404, e = w - 1, last = (h - 1) * w;                            // a little blur rounds the corners
  for (let pass = 0; pass < 3; pass++) {
    for (let r = 0; r <= last; r += w) {
      for (let i = r + 2; i < r + e - 1; i++) T[i] = a * F[i - 2] + b * F[i - 1] + c * F[i] + b * F[i + 1] + a * F[i + 2];
      T[r] = a * F[r] + b * F[r] + c * F[r] + b * F[r + 1] + a * F[r + 2]; T[r + 1] = a * F[r] + b * F[r] + c * F[r + 1] + b * F[r + 2] + a * F[r + 3];
      const q = r + e; T[q - 1] = a * F[q - 3] + b * F[q - 2] + c * F[q - 1] + b * F[q] + a * F[q]; T[q] = a * F[q - 2] + b * F[q - 1] + c * F[q] + b * F[q] + a * F[q];
    }
    for (let r = 0; r <= last; r += w) { const u2 = Math.max(0, r - 2 * w), u1 = Math.max(0, r - w), d1 = Math.min(last, r + w), d2 = Math.min(last, r + 2 * w); for (let x = 0; x < w; x++) F[r + x] = a * T[u2 + x] + b * T[u1 + x] + c * T[r + x] + b * T[d1 + x] + a * T[d2 + x]; }
  }
  // quadratic spline between the cells: the highlights on the rubber stay smooth
  return (x, y) => {
    let u = (x + cx - x0) * RES + PAD - .5, v = y * RES + PAD - .5; if (!(u > 1)) u = 1; else if (u > w - 2.001) u = w - 2.001; if (!(v > 1)) v = 1; else if (v > h - 2.001) v = h - 2.001;
    const i = u + .5 | 0, j = v + .5 | 0, a = u - i, b = v - j, a0 = .5 * ((.5 - a) * (.5 - a)), a1 = .75 - a * a, a2 = .5 * ((.5 + a) * (.5 + a)), o = j * w + i, p = o - w, q = o + w;
    return (F[p - 1] * a0 + F[p] * a1 + F[p + 1] * a2) * .5 * ((.5 - b) * (.5 - b)) + (F[o - 1] * a0 + F[o] * a1 + F[o + 1] * a2) * (.75 - b * b) + (F[q - 1] * a0 + F[q] * a1 + F[q + 1] * a2) * .5 * ((.5 + b) * (.5 + b));
  };
}
export const HALF = .165, ROUND = .098;
/** the body at depth z where the outline is d away: thicker in the middle of a stroke, with a round edge */
const thick = d => { const u = d >= 0 ? 0 : d <= -.13 ? 1 : -d / .13; return HALF + .028 * u * u * (3 - 2 * u); };
const solid = (d, H, z) => { const a = d + ROUND, b = (z < 0 ? -z : z) - H + ROUND, p = a > 0 ? a : 0, q = b > 0 ? b : 0, m = a > b ? a : b; return Math.sqrt(p * p + q * q) + (m < 0 ? m : 0) - ROUND; };
/** surface nets */
export function body(ch, sy = 1, cell = .02) {
  const f = field(ch, sy), m = cell * 1.5, X0 = -f.w / 2 - m, Y0 = -m, Z0 = -HALF - .03 - m; f.at(0, 0); const at = f.at;
  const nx = Math.ceil((f.w + 2 * m) / cell) + 1, ny = Math.ceil((f.h + 2 * m) / cell) + 1, nz = Math.ceil((2 * HALF + .06 + 2 * m) / cell) + 1, V = new Float32Array(nx * ny * nz), In = new Uint8Array(V.length);
  for (let j = 0, o = 0; j < ny; j++) for (let l = 0; l < nx; l++, o++) { const d = at(X0 + l * cell, Y0 + j * cell), H = thick(d); for (let k = 0, i = o; k < nz; k++, i += nx * ny) if ((V[i] = solid(d, H, Z0 + k * cell)) < 0) In[i] = 1; } // the outline is the same at every depth
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], idx = [], sx = 1, sY = nx, sz = nx * ny, C = [0, sx, sY, sx + sY, sz, sz + sx, sz + sY, sz + sx + sY];
  const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], e = .018;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let l = 0, o = j * sY + k * sz; l < nx - 1; l++, o++) {
    const sum = In[o] + In[o + 1] + In[o + sY] + In[o + sY + 1] + In[o + sz] + In[o + sz + 1] + In[o + sz + sY] + In[o + sz + sY + 1]; if (sum === 0 || sum === 8) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (let i = 0; i < 24; i += 2) { const a = E[i], b = E[i + 1], p = V[o + C[a]], q = V[o + C[b]]; if ((p < 0) === (q < 0)) continue; const t = p / (p - q); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    x = X0 + (l + x / n) * cell; y = Y0 + (j + y / n) * cell; z = Z0 + (k + z / n) * cell; let gx, gy, gz;
    for (let r = 0; r < 3; r++) {
      const d = at(x, y), H = thick(d), d0 = at(x + e, y), d1 = at(x - e, y), d2 = at(x, y + e), d3 = at(x, y - e);
      gx = solid(d0, thick(d0), z) - solid(d1, thick(d1), z); gy = solid(d2, thick(d2), z) - solid(d3, thick(d3), z); gz = solid(d, H, z + e) - solid(d, H, z - e); const g = Math.hypot(gx, gy, gz) || 1; gx /= g; gy /= g; gz /= g;
      if (r < 2) { const v = solid(d, H, z), lim = cell * .6, s = v > lim ? lim : v < -lim ? -lim : v; x -= gx * s; y -= gy * s; z -= gz * s; }
    }
    id[o] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const D = (p, q) => nor[p * 3] * nor[q * 3] + nor[p * 3 + 1] * nor[q * 3 + 1] + nor[p * 3 + 2] * nor[q * 3 + 2];
    if (D(a, c) < D(b, d)) { const t = a; a = b; b = c; c = d; d = t; }                                                                     // cut along the crease, not across it: no ribs in the highlight
    flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let l = 1, o = 1 + j * sY + k * sz; l < nx - 1; l++, o++) {
    const s = In[o];
    if (s !== In[o + sx]) quad(id[o - sY - sz], id[o - sz], id[o], id[o - sY], !s);
    if (s !== In[o + sY]) quad(id[o - sx - sz], id[o - sx], id[o], id[o - sz], !s);
    if (s !== In[o + sz]) quad(id[o - sx - sY], id[o - sY], id[o], id[o - sx], !s);
  }
  return { ch, w: f.w, h: f.h, base: f.base, adv: f.adv, position: new Float32Array(pos), normal: new Float32Array(nor), index: new Uint32Array(idx) };
}
const hulls = {};
/** the corners of the outline: enough to find the lowest point of a turned letter */
export function rim(ch, sy = 1) {
  const key = ch + sy; if (hulls[key]) return hulls[key]; const p = skin(ch, sy).map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 1e-6) h.pop(); h.push(q); } h.pop(); return h; };
  const h = [...half(p), ...half([...p].reverse())]; return hulls[key] = h.flatMap(q => [[q[0], q[1], HALF - .03], [q[0], q[1], -HALF + .03]]);
}
const pts = {};
/** points of the skin for the ground contact: [x, y, z] */
export function skin(ch, sy = 1) {
  const key = ch + sy; if (pts[key]) return pts[key]; const f = field(ch, sy), out = [], st = .05;
  for (let y = 0; y <= f.h + st; y += st) for (let x = -f.w / 2; x <= f.w / 2 + st; x += st) { const d = f.at(x, y); if (d > -.055 && d < .0) { out.push([x, y, HALF - .03], [x, y, -HALF + .03]); } else if (d <= -.055 && ((x / st + y / st) & 3) === 0) out.push([x, y, HALF + .02], [x, y, -HALF - .02]); }
  return pts[key] = out;
}
/** balls that fill the body (letter against letter) */
export function balls(ch, sy = 1) {
  const f = field(ch, sy), out = [], st = .11;
  for (let y = .06; y < f.h; y += st) for (let x = -f.w / 2 + .06; x < f.w / 2; x += st) { const d = f.at(x, y); if (d < -.04) out.push([x, y, 0, Math.min(HALF, Math.max(.07, -d))]); }
  return out;
}
/** the highest point near x = u * half width: where a string is tied */
const ties = {};
export function tie(ch, sy, u) { const key = ch + sy + '/' + u; return ties[key] || (ties[key] = findTie(ch, sy, u)); }
function findTie(ch, sy, u) { const f = field(ch, sy); let bx = 0, by = 0, bs = -1e9; for (let y = f.h * .4; y < f.h; y += .02) for (let x = -f.w / 2; x < f.w / 2; x += .02) if (f.at(x, y) < -.035) { const s = y - Math.abs(x - u * f.w / 2) * 1.6; if (s > bs) { bs = s; bx = x; by = y; } } return [bx, by + .02, 0]; }
