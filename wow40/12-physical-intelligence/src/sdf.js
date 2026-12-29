/* signed distance field of a canvas (white on opaque black): the edge of every letter that is cut from cloth or stitched.
 * Only the band of r points on both sides of an edge is worked out, all the rest is black or white. */
const FAR = 1e12;
/** the distance from every point of a box of c that is 0 to the nearest one that is not, into out: 128 + it * g. T: how far inside its point the edge lies, squared ; L: farther away nothing counts */
function band(c, w, x0, y0, x1, y1, T, L, r, g, out) {
  const W = x1 - x0, up = new Uint8Array(W * (y1 - y0)), dn = new Uint8Array(W).fill(L), s = new Float64Array(W + 1), v = new Int32Array(W + 1), z = new Float64Array(W + 2);
  for (let x = 0, i = y0 * w + x0; x < W; x++, i++) up[x] = c[i] ? 0 : L; // steps to the last edge above, L: none near
  for (let y = y0 + 1, k = W; y < y1; y++) for (let i = y * w + x0, e = i + W; i < e; i++, k++) if (c[i] === 0) { const u = up[k - W]; up[k] = u < L ? u + 1 : L; }
  for (let y = y1 - 1; y >= y0; y--) {
    const i0 = y * w + x0; let any = false; // down the columns the nearest edge above or below wins
    for (let x = 0, i = i0, k = (y - y0) * W; x < W; x++, i++, k++) {
      if (c[i] !== 0) { dn[x] = 0; s[x] = T[c[i]]; any = true; continue; }
      const u = up[k]; let d = dn[x]; if (d < L) dn[x] = ++d; else if (u === L) { s[x] = FAR; continue; }
      let m = FAR; if (u < L) m = u * u + T[c[i - u * w]]; if (d < L) { const n = d * d + T[c[i + d * w]]; if (n < m) m = n; } s[x] = m; any = true;
    }
    if (any) for (let a = 0; a < W; a++) { // along the row: the lowest of many parabolas, from one zero to the next
      if (s[a] === 0) continue; let b = a + 1; while (b < W && s[b] !== 0) b++; let k = -1; const q1 = b < W ? b + 1 : W;
      for (let q = a ? a - 1 : 0; q < q1; q++) { const f = s[q]; if (f === FAR) continue; const n = f + q * q; let p = -1e20; while (k >= 0) { const o = v[k]; p = (n - (s[o] + o * o)) / (2 * q - 2 * o); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; v[++k] = q; z[k] = p; }
      if (k >= 0) { z[k + 1] = 1e20; k = 0; for (let q = a; q < b; q++) { while (z[k + 1] < q) k++; const o = v[k], e = q - o, f = 128 + Math.sqrt(e * e + s[o]) / r * g; out[i0 + q] = f <= 0 ? 0 : f >= 255 ? 255 : f + .5; } } a = b;
    }
  }
}
/** -> one byte per point, 128 on the edge */
export function sdf(canvas, r = 32) {
  const w = canvas.width, h = canvas.height, n = w * h, px = new Uint32Array(canvas.getContext('2d').getImageData(0, 0, w, h).data.buffer), c = new Uint8Array(n), out = new Uint8Array(n);
  let l = w, t = h, m = -1, u = -1; for (let y = 0, i = 0; y < h; y++) { let a = -1, b = 0; for (let x = 0; x < w; x++, i++) { const v = px[i] & 255; if (v !== 0) { c[i] = v; if (a < 0) a = x; b = x; } } if (a >= 0) { if (a < l) l = a; if (b > m) m = b; if (y < t) t = y; u = y; } } // the part of the picture that is not empty
  if (m < 0) return { data: out, w, h };
  const R = Math.ceil(r * 1.02) + 1, T = new Float64Array(256), I = new Float64Array(256); for (let k = 0; k < 256; k++) { const v = k / 255; T[k] = v > .5 ? 0 : (.5 - v) * (.5 - v); I[255 - k] = v > .5 ? (v - .5) * (v - .5) : 0; }
  band(c, w, Math.max(0, l - R), Math.max(0, t - R), Math.min(w, m + R + 1), Math.min(h, u + R + 1), T, R, r, -127, out); // outside
  l = Math.max(0, l - 1); t = Math.max(0, t - 1); m = Math.min(w, m + 2); u = Math.min(h, u + 2); for (let y = t; y < u; y++) for (let i = y * w + l, e = y * w + m; i < e; i++) c[i] = 255 - c[i];
  band(c, w, l, t, m, u, I, R, r, 127, out); // inside
  return { data: out, w, h };
}
