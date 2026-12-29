// tex.js : everything the forest is made of, drawn by code once at the start (seeded, so every slide draws the same forest)
import * as THREE from 'three';
import { seeded } from './stage.js';
import { strokes } from './strokes.js';

function data(arr, w, h, o = {}) {
  const t = new THREE.DataTexture(arr, w, h, o.format || THREE.RGBAFormat, THREE.UnsignedByteType); t.wrapS = o.rs || THREE.RepeatWrapping; t.wrapT = o.rt || THREE.RepeatWrapping;
  t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = o.near ? THREE.NearestFilter : o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!o.mip; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// periodic value noise of p x q cells, read row by row: row(y) mixes the two lattice rows once, at(x) is then only a mix of two numbers. x >= -1
function vnoise(seed, p, q) {
  const r = seeded(seed), g = new Float32Array(p * q), L = new Float64Array(p + 1); for (let i = 0; i < g.length; i++) g[i] = r();
  return {
    row(y) { y *= q; const j = Math.floor(y); let v = y - j; v = v * v * (3 - 2 * v); const c = (j % q) * p, d = ((j + 1) % q) * p; for (let i = 0; i < p; i++) L[i] = g[c + i] * (1 - v) + g[d + i] * v; L[p] = L[0]; },
    at(x) { x = (x + 1) * p; let i = x | 0, u = x - i; u = u * u * (3 - 2 * u); i %= p; return L[i] * (1 - u) + L[i + 1] * u; },
    /** a whole row of n texels, k times as strong, added to o */
    add(o, n, k) { const s = n / p; for (let i = 0, x = 0; i < p; i++) { const a = L[i] * k, b = L[i + 1] * k - a; for (let j = 0; j < s; j++, x++) { const u = j / s; o[x] += a + b * (u * u * (3 - 2 * u)); } } }
  };
}

/** the mezzotint plate: every texel holds the darkness at which its dot is printed. A scrambled quad-tree order keeps the dots even at every tone. */
export function stipple(n = 512, pitch = 2) {
  const m = n / pitch, L = Math.log2(m) | 0, r = seeded(77), out = new Float32Array(n * n).fill(1), all = []; let R4 = new Float64Array(1);
  const rec = (a, b) => { if (!b.length) { all.push(...a); return; } b.forEach((x, i) => rec([...a, x], b.filter((_, j) => j !== i))); }; rec([], [0, 1, 2, 3]);
  // the finest digit counts most: neighbours get very different ranks. Every level hands its sum down to its four children
  for (let l = 0, w = Math.pow(.25, L); l < L; l++, w *= 4) { const s = 1 << l, t = s * 2, N = new Float64Array(t * t); for (let y = 0, i = 0; y < s; y++) for (let x = 0; x < s; x++, i++) { const p = (r() * 24 | 0) * 4, v = R4[i], k = y * 2 * t + x * 2; N[k] = v + all[p] * w; N[k + 1] = v + all[p + 1] * w; N[k + t] = v + all[p + 2] * w; N[k + t + 1] = v + all[p + 3] * w; } R4 = N; }
  const z = n - 1, dot = (cx, cy, R, v0) => {              // flat in the middle, brighter towards the rim; where dots overlap the darker one stays
    const E = R * 1.25, E2 = E * E, c = .3025 * R * R, f = .34 / R, w = v0 - .55 * .34, i0 = Math.ceil(cx - E) | 0, i1 = Math.floor(cx + E) | 0, j1 = Math.floor(cy + E) | 0;
    for (let j = Math.ceil(cy - E) | 0; j <= j1; j++) { const o = (j & z) * n, b = (j - cy) * (j - cy); for (let i = i0; i <= i1; i++) { const k = o + (i & z), at = out[k]; if (v0 >= at) continue; const d2 = (i - cx) * (i - cx) + b; if (d2 > E2) continue; const v = d2 > c ? w + Math.sqrt(d2) * f : v0; if (v < at) out[k] = v; } }
  };
  for (let y = 0, q = 0; y < m; y++) for (let x = 0; x < m; x++, q++) { const cx = (x + .5 + (y & 1 ? .25 : -.25) + (r() - .5) * .75) * pitch - .5, cy = (y + .5 + (r() - .5) * .75) * pitch - .5; dot(cx, cy, pitch * (.72 + r() * .34), R4[q] * .9 + .03); }
  const u = new Uint8Array(n * n * 4); for (let i = 0, k = 0; i < n * n; i++, k += 4) { u[k] = out[i] * 255; u[k + 1] = r() * 255; u[k + 2] = r() * 255; u[k + 3] = 255; }
  return data(u, n, n);
}

/** R: large soft noise, G: finer, B: fog fbm, A: fibres */
export function noiseTile(n = 256) {
  const a = [4, 8, 16, 32, 64].map((p, i) => vnoise(11 + i, p, p)), f = vnoise(51, 128, 8), u = new Uint8Array(n * n * 4), R = new Float64Array(n), G = new Float64Array(n), B = new Float64Array(n), A = new Float64Array(n);
  for (let y = 0, k = 0; y < n; y++) {
    for (const v of a) v.row(y / n); f.row(y / n); R.fill(0); G.fill(0); B.fill(0); A.fill(0);
    a[0].add(R, n, 153); a[1].add(R, n, 102); a[3].add(G, n, 127.5); a[4].add(G, n, 127.5); a[0].add(B, n, 102); a[1].add(B, n, 68.85); a[2].add(B, n, 45.9); a[3].add(B, n, 25.5); a[4].add(B, n, 12.75); f.add(A, n, 255);
    for (let x = 0; x < n; x++, k += 4) { u[k] = R[x]; u[k + 1] = G[x]; u[k + 2] = B[x]; u[k + 3] = A[x]; }
  }
  return data(u, n, n, { mip: true });
}

/** spruce bark: long plates split by dark cracks. R: height, G: cracks */
export function bark(w = 256, h = 512) {
  const n1 = vnoise(3, 10, 5), n2 = vnoise(4, 22, 14), n3 = vnoise(5, 64, 40), n4 = vnoise(6, 128, 200), wx = vnoise(8, 5, 12), u = new Uint8Array(w * h * 4), N = [n1, n2, n3, n4, wx];
  for (let y = 0, k = 0; y < h; y++) {
    for (const v of N) v.row(y / h);
    for (let x = 0; x < w; x++, k += 4) {
      const X = x / w + (wx.at(x / w) - .5) * .10, r1 = 1 - Math.abs(n1.at(X) * 2 - 1), r2 = 1 - Math.abs(n2.at(X) * 2 - 1), a = r1 * r1, b = r2 * r2, cr = a * a * r1 * .8 + b * b * b * .7, c = n3.at(X), v = .62 + (c - .5) * .5 + (n4.at(X) - .5) * .35 - cr * .75;
      u[k] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255; u[k + 1] = cr >= 1 ? 255 : cr * 255; u[k + 2] = c * 255; u[k + 3] = 255;
    }
  }
  return data(u, w, h, { mip: true });
}

// one needle twig: colour = (coverage, light, 0). Its joints are left in P (x, y, angle), their number is returned
const STEM = [], SIDE = [];
function twig(g, r, P, x, y, a, len, nl, dens, sag, light) {
  const n = Math.max(3, len / 5 | 0), w = Math.max(1, nl * .16) / 2, bark = 40 + light * 50 | 0; let px = x, py = y, aa = a; P[0] = x; P[1] = y; P[2] = a;
  for (let i = 1; i <= n; i++) { aa += sag / n + (r() - .5) * .10; const qx = px + Math.cos(aa) * len / n, qy = py + Math.sin(aa) * len / n; g.line(px, py, qx, qy, w, w, bark, i > 1 ? 1 : 0); P[i * 3] = px = qx; P[i * 3 + 1] = py = qy; P[i * 3 + 2] = aa; }
  const m = len * dens | 0, h = Math.max(.7, nl * .13) / 2;
  for (let i = 0; i < m; i++) { const v = i / m, u = v * n, j = u >= n ? n - 1 : u | 0, f = u - j, k = j * 3, sx = P[k] + (P[k + 3] - P[k]) * f, sy = P[k + 1] + (P[k + 4] - P[k + 1]) * f, tip = 1 - .55 * v * v * v, s = r() < .5 ? -1 : 1, an = P[k + 2] + s * (.55 + r() * .5), l = nl * (.6 + r() * .5) * tip, c = light * 150 + r() * 80 + (s < 0 ? 30 : 0); g.line(sx, sy, sx + Math.cos(an) * l, sy + Math.sin(an) * l, h, h, c < 0 ? 0 : c > 255 ? 255 : c | 0); }
  return n + 1;
}
/** 1024x1024, four boughs: [flat fan | hanging curtain] over [dead twig | flat fan 2]. The trunk is at the left edge. */
export function boughs(gl) {
  const g = strokes(gl, 1024, 1024, 512, 512, 2, 2, { aniso: 4 });
  const bend = (f, n, w, light) => { let a = f(0); for (let i = 1; i <= n; i++) { const b = f(i / n); g.line(a[0], a[1], b[0], b[1], w / 2, w / 2, light, i === n ? 3 : 1); a = b; } };
  const fan = (cell, seed) => { g.cell(cell); const r = seeded(seed), L = 492; bend(u => [L * u, 256 * (1 - u) * (1 - u) + 524 * u * (1 - u) + 252 * u * u], 12, 7, 30);
    for (let u = .10; u < .97; u += .032 + r() * .012) for (const s of [-1, 1]) { const len = 232 * Math.pow(Math.sin(Math.PI * Math.min(1, (u + .06) * .93)), .8) * (.72 + r() * .4) * (u > .75 ? .8 : 1); const n = twig(g, r, STEM, u * L, 256 + 4 * Math.sin(u * 3), s * (1.02 - u * .25 + (r() - .5) * .16), Math.max(24, len), 13, .85, -s * .28, .45); if (len > 90) for (let k = 0; k < 4; k++) { const q = Math.min(n - 1, (n * (.25 + k * .17)) | 0) * 3; twig(g, r, SIDE, STEM[q], STEM[q + 1], STEM[q + 2] + (k & 1 ? 1 : -1) * .75, len * (.34 - k * .05), 11, .85, 0, .55); } }
    twig(g, r, STEM, L * .9, 254, 0, 50, 13, 1, 0, .6); };
  fan(0, 5); fan(3, 9);
  { g.cell(1); const r = seeded(21), L = 494, y = u => 90 + 96 * Math.sin(u * 1.9) * u; bend(u => [u * .95 * L, y(u * .95)], 19, 8, 30);
    for (let u = .05; u < 1; u += .014 + r() * .008) { const len = (90 + 210 * r()) * (1 - u * .55) * Math.min(1, u * 5); twig(g, r, STEM, u * L, y(u), 1.45 + (r() - .5) * .5, len, 13, .8, (r() - .5) * .3, .35 + .3 * r()); if (r() < .6) twig(g, r, STEM, u * L, y(u), -.4 + (r() - .5) * .8, 26 + r() * 26, 12, .9, .5, .8); } }
  { g.cell(2); const r = seeded(33), br = (x, y, a, len, w, d) => { const n = 9; let px = x, py = y; for (let i = 0; i < n; i++) { a += (r() - .5) * .3; const nx = px + Math.cos(a) * len / n, ny = py + Math.sin(a) * len / n, h = w * (1 - i / n * .75) / 2; g.line(px, py, nx, ny, h, h, 20 + r() * 50 | 0); px = nx; py = ny; if (d && i > 0 && r() < .85) br(px, py, a + (r() < .5 ? -1 : 1) * (.5 + r() * .7), len * (.22 + r() * .28) * (1 - i / n * .5), w * .5, d - 1); } }; br(0, 230, -.05, 480, 9, 2); }
  return g.done().texture;
}
/** whole trees, 4 of them side by side in 2048x1024: R coverage, G light */
export function firs(gl) {
  const g = strokes(gl, 2048, 1024, 512, 1024, 2, 0, { aniso: 2 });
  for (let q = 0; q < 4; q++) {
    const r = seeded(100 + q * 7), slim = [.86, 1, .74, .92][q], N = 66; g.cell(q, 256); g.line(0, 14, 0, 1024, 1.5, 11, 14, 3); twig(g, r, STEM, 0, 50, -1.57, 44, 8, 1.1, 0, .6);
    for (let i = 0; i < N; i++) { const u = Math.pow(i / (N - 1), .9), y = 34 + u * (q === 2 ? 860 : 940), L = (10 + 225 * Math.pow(u, .82) * slim) * (.72 + .42 * r()); const gap = r() < .10 && u > .2;
      for (const s of [-1, 1]) { if (gap && r() < .7) continue; const n = 1 + (u > .1) + (u > .45); for (let m = 0; m < n; m++) { const l = L * (1 - m * .26) * (.8 + r() * .3), a0 = s > 0 ? .12 + u * .30 + r() * .2 : Math.PI - (.12 + u * .30 + r() * .2), k = twig(g, r, STEM, 0, y + m * 6, a0, l, 10 + u * 5, .75, s * -(.18 + .3 * u), .45 + r() * .3); const nn = l / 15 | 0; for (let j = 2; j < nn; j++) { const p = Math.min(k - 1, (j / nn * k) | 0) * 3; twig(g, r, SIDE, STEM[p], STEM[p + 1], (s > 0 ? 1.15 : Math.PI - 1.15) + (r() - .5) * .8, (16 + 30 * r()) * (.5 + u * .7), 8 + u * 4, .7, 0, .15 + r() * .35); } } } }
  }
  return g.done();
}
