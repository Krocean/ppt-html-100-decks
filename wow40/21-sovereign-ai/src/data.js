/* data.js : decodes the baked terrain, makes the noise tile, the light points and the synthetic grounds. All of it is seeded. */
import { seeded, clamp, smooth, mix } from './stage.js';
export const TW = 1280, TH = 2048, KM = .5625;                     // terrain texture; km per texel
export const wx = lon => (lon - 123.9) * 87.7 - TW * KM / 2, wz = lat => (43.28 - lat) * 111 - TH * KM / 2;   // lon/lat -> world km (x east, z south)
export const NAT = { cx: 0, cz: 0, w: TW * KM, h: TH * KM };

/** the pixels of a baked picture: all four channels, or (red) one byte for each. It is read in strips of 64 rows, that is half the work of one big copy */
export async function pixels(url, w, h, red) {
  let im; try { const q = atob(url.slice(url.indexOf(',') + 1)), a = new Uint8Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q.charCodeAt(i); im = await createImageBitmap(new Blob([a], { type: 'image/webp' })); } catch (e) { im = new Image(); im.src = url; await im.decode(); }
  const c = document.createElement('canvas'), n = 64, o = new Uint8Array(red ? w * h : w * h * 4); c.width = w; c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true }); g.globalCompositeOperation = 'copy';
  for (let y = 0; y < h; y += n) { g.drawImage(im, 0, -y, w, h); const d = g.getImageData(0, 0, w, n).data; if (red) for (let i = 0, k = y * w; i < d.length; i += 4) o[k++] = d[i]; else o.set(d, y * w * 4); }
  if (im.close) im.close(); return o;
}
/* half floats by table: for every sign and exponent what to start from, and how far the rest is shifted */
const HB = new Uint16Array(512), HS = new Uint8Array(512).fill(24); for (let i = 0; i < 512; i++) { const e = (i & 255) - 112, s = i >> 8 << 15; if (e >= 31) HB[i] = s | 0x7bff; else if (e > 0) { HB[i] = s | e << 10; HS[i] = 13; } else if (e >= -10) { HB[i] = s | 0x800000 >> 14 - e; HS[i] = 14 - e; } else HB[i] = s; }
/** (h km, dh/dx, dh/dz, lines -1..1) as half floats ; span: for every row where it begins and ends to be anything but nought ; val: what the lines stand for if they are bytes */
export function pack(h, lines, W, H, km, span, val) {
  const t = val && new Uint16Array(val.length); if (t) { const b = new Int32Array(val.buffer); for (let i = 0; i < t.length; i++) t[i] = HB[b[i] >>> 23] + ((b[i] & 0x7fffff) >> HS[b[i] >>> 23]); }
  const o = new Uint16Array(W * H * 4), F = new Float32Array(W * 4), I = new Int32Array(F.buffer), k2 = 2 * km;
  for (let y = 0; y < H; y++) {
    const r = y * W, u = y ? r - W : r, d = y < H - 1 ? r + W : r; let x0 = 0, x1 = W; if (span) { x0 = W; x1 = 0; for (let j = y ? y - 1 : 0; j <= y + 1 && j < H; j++) { if (span[j * 2] < x0) x0 = span[j * 2]; if (span[j * 2 + 1] > x1) x1 = span[j * 2 + 1]; } x0 = x0 > 0 ? x0 - 1 : 0; x1 = x1 < W ? x1 + 1 : W; }
    for (let x = x0, k = x0 * 4; x < x1; x++, k += 4) { const i = r + x; F[k] = h[i]; F[k + 1] = (h[x < W - 1 ? i + 1 : i] - h[x ? i - 1 : i]) / k2; F[k + 2] = (h[d + x] - h[u + x]) / k2; if (!t) F[k + 3] = lines[i]; }
    for (let k = x0 * 4, e = x1 * 4, q = r * 4 + k; k < e; k++, q++) { const v = I[k]; if (v !== 0) { const t = v >>> 23; o[q] = HB[t] + ((v & 0x7fffff) >> HS[t]); } }
    if (t) for (let x = x0, q = (r + x0) * 4 + 3; x < x1; x++, q += 4) o[q] = t[lines[r + x]];
  }
  return o;
}
/** h: the height in km; ln: the lines as bytes, val: what the bytes stand for (-1..1); span: where the land begins and ends in every row */
export async function nation(urlH, urlL) {
  const [a, ln] = await Promise.all([pixels(urlH, TW, TH, true), pixels(urlL, TW, TH, true)]);
  const h = new Float32Array(TW * TH), tH = new Float32Array(256), val = new Float32Array(256), sea = new Uint8Array(256), flat = new Uint8Array(256), land = new Int32Array(TH * 2), span = new Int32Array(TH * 2);
  for (let i = 0; i < 256; i++) { const v = i / 255, l = (i - 128) / 127; tH[i] = v < .012 ? 0 : v * v * 2.75; val[i] = Math.abs(l) < .03 ? 0 : l; sea[i] = tH[i] === 0 ? 1 : 0; flat[i] = val[i] === 0 ? 1 : 0; }
  for (let y = 0; y < TH; y++) { let p = y * TW, q = p + TW - 1; const r = p; while (p <= q && sea[a[p]] && flat[ln[p]]) p++; if (p > q) { land[y * 2] = TW; continue; } while (sea[a[q]] && flat[ln[q]]) q--; land[y * 2] = Math.max(0, p - r - 1); land[y * 2 + 1] = Math.min(TW, q - r + 2); } // the sea on both sides is left out from here on
  for (let y = 0; y < TH; y++) { const r = y * TW, u = y ? r - TW : r, d = y < TH - 1 ? r + TW : r, e = u / TW, f = d / TW, x0 = Math.min(land[e * 2], land[y * 2], land[f * 2]), x1 = Math.max(land[e * 2 + 1], land[y * 2 + 1], land[f * 2 + 1]); span[y * 2] = x0; span[y * 2 + 1] = x1;
    for (let x = x0; x < x1; x++) { const i = r + x; h[i] = tH[a[i]] * .4 + .15 * (tH[a[x ? i - 1 : i]] + tH[a[x < TW - 1 ? i + 1 : i]] + tH[a[u + x]] + tH[a[d + x]]); } }
  return { h, ln, val, span };
}
/* ---------- periodic noise ---------- */
export function lattice(seed) { const r = seeded(seed), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; }
const L0 = lattice(77);
/** a row of the noise that repeats after px, py: at places i + f (f already eased) along y ; s picks one of many */
const A0 = new Float64Array(301);
function noiseRow(I, F, y, px, py, s, out) {
  const j = Math.floor(y); let g = y - j; g = g * g * g * (g * (g * 6 - 15) + 10); const a = j % py * 7919 + s * 1777, b = (j + 1) % py * 7919 + s * 1777; for (let i = 0; i <= px; i++) { const k = i % px * 131; A0[i] = L0[k + a & 65535] * (1 - g) + L0[k + b & 65535] * g; }
  for (let x = 0; x < out.length; x++) { const i = I[x], p = A0[i]; out[x] = p + (A0[i + 1] - p) * F[x]; }
}
const ease5 = f => f * f * f * (f * (f * 6 - 15) + 10);
/** 512 tile: R,G gradient of a ridged relief, B brush strokes that run along y, A soft fbm */
export function tile(n = 512) {
  const o = new Uint8Array(n * n * 4), rel = new Float32Array(n * n), q = new Float64Array(n), s = new Float64Array(n), w = new Float64Array(n), wob = new Float64Array(n), q2 = new Float64Array(n), I = new Int32Array(n), F = new Float64Array(n);
  const cols = p => { const I = new Int32Array(n), F = new Float64Array(n); for (let x = 0; x < n; x++) { const u = x / n * p; I[x] = Math.floor(u); F[x] = ease5(u - I[x]); } return [I, F]; }, c6 = [6, 12, 24, 48, 96].map(cols), c4 = [4, 8, 16, 32, 64].map(cols), c5 = cols(5);
  for (let y = 0; y < n; y++) { s.fill(0); w.fill(1);
    for (let k = 0, p = 6, a = .5; k < 5; k++, p *= 2, a *= .52) { noiseRow(c6[k][0], c6[k][1], y / n * p, p, p, k + 3, q); for (let x = 0; x < n; x++) { const r = 1 - Math.abs(q[x] * 2 - 1), v = r * 1.6; s[x] += r * r * a * w[x]; w[x] = v > 1 ? 1 : v; } }
    rel.set(s, y * n); }
  const byte = v => v < 0 ? 0 : v > 255 ? 255 : v, one = v => v < 0 ? 0 : v > 1 ? 1 : v;
  for (let y = 0, i = 0; y < n; y++) { const v = y / n, r = y * n, dn = (y + 1) % n * n, up = (y + n - 1) % n * n;
    s.fill(0); for (let k = 0, p = 4, a = .5; k < 5; k++, p *= 2, a *= .5) { noiseRow(c4[k][0], c4[k][1], v * p, p, p, 60 + k, q); for (let x = 0; x < n; x++) s[x] += a * q[x]; }
    noiseRow(c5[0], c5[1], v * 5, 5, 5, 21, wob); // the brush strokes waver
    for (let x = 0; x < n; x++) { const u = x / n * 72 + wob[x] * 1.6, j = Math.floor(u); I[x] = j % 72; F[x] = ease5(u - j); } noiseRow(I, F, v * 5, 72, 5, 31, q);
    for (let x = 0; x < n; x++) { const u = x / n * 150 + wob[x] * 1.6 * 2, j = Math.floor(u); I[x] = j % 150; F[x] = ease5(u - j); } noiseRow(I, F, v * 9, 150, 9, 41, q2);
    for (let x = 0; x < n; x++, i++) {
      o[i * 4] = byte((rel[r + (x + 1) % n] - rel[r + (x + n - 1) % n]) * n / 2 * 6 + 128); o[i * 4 + 1] = byte((rel[dn + x] - rel[up + x]) * n / 2 * 6 + 128);
      o[i * 4 + 2] = one((q[x] * .62 + q2[x] * .38 - .5) * 2.1 + .5) * 255; o[i * 4 + 3] = one((s[x] - .485) * 1.7 + .5) * 255; } }
  return o;
}
/* ---------- lights: an idea of where people live (not a population map) ---------- */
export const CITIES = [[37.56, 126.98, 10], [37.45, 126.7, 4.5], [37.28, 127.02, 4], [37.38, 127.12, 2.5], [37.65, 127.1, 2.4], [37.7, 126.77, 2], [35.18, 129.07, 6], [35.87, 128.6, 4.4], [36.35, 127.38, 3.4], [35.16, 126.85, 3.2], [35.54, 129.31, 2.8], [35.23, 128.68, 2.6], [36.64, 127.49, 2], [35.82, 127.15, 1.9], [36.8, 127.15, 1.7], [36.02, 129.36, 1.6], [37.88, 127.73, 1.2], [37.34, 127.95, 1.3], [37.75, 128.9, 1.1], [34.81, 126.4, 1], [34.76, 127.66, 1.5], [33.5, 126.53, 1.5], [33.25, 126.56, .8], [36.57, 128.73, .8], [36.12, 128.34, 1.2], [35.97, 126.72, 1.1], [35.18, 128.1, 1.1], [36.97, 127.93, .8], [39.03, 125.75, 6], [39.92, 127.54, 2.4], [39.16, 127.44, 1.7], [41.79, 129.79, 2], [40.1, 124.4, 1.5], [37.97, 126.55, 1.2], [38.04, 125.71, 1.3], [38.51, 125.76, 1], [39.63, 125.9, 1.4], [40.97, 126.6, .8], [41.4, 128.18, .7], [40.67, 129.2, 1], [42.25, 130.3, .6], [38.73, 125.4, 1], [39.24, 125.85, 1], [40.8, 128.2, .5], [37.5, 130.88, .12]];
/** capital: with the streets of the capital, which only the opening and page 8 light */
export function lights({ h, ln, val }, capital = true) {
  const r = seeded(20261227), g = () => Math.sqrt(-2 * Math.log(1 - r() * .99999)) * Math.cos(6.2831853 * r());
  const H = (x, z) => { const i = Math.round((x + NAT.w / 2) / KM), j = Math.round((z + NAT.h / 2) / KM); return i < 1 || j < 1 || i >= TW - 1 || j >= TH - 1 ? 0 : h[j * TW + i]; };
  const R = (x, z) => val[ln[Math.round((z + NAT.h / 2) / KM) * TW + Math.round((x + NAT.w / 2) / KM)]] || 0;
  const slope = (x, z) => { const a = H(x + 1, z) - H(x - 1, z), b = H(x, z + 1) - H(x, z - 1); return Math.sqrt(a * a + b * b); };
  let n = 0; const pos = new Float32Array(240000), att = new Float32Array(320000), put = (x, y, z, a, b, c, d) => { const i = n * 3, k = n++ * 4; pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; att[k] = a; att[k + 1] = b; att[k + 2] = c; att[k + 3] = d; };                                            // x,z | size, warmth seed, block delay (s), layer (0 nation, 1 the capital at night)
  const sum = CITIES.reduce((s, c) => s + c[2], 0), towns = CITIES.map(c => ({ x: wx(c[1]), z: wz(c[0]), n: c[2], w: 4.5 + Math.sqrt(c[2]) * 5.2 }));
  for (let k = 0, guard = 0; k < 24000 && guard < 9e5; guard++) {
    let x, z, s;
    if (r() < .62) { let q = r() * sum, i = 0; for (; i < towns.length - 1; i++) { q -= towns[i].n; if (q <= 0) break; } const c = towns[i], w = c.w, e = Math.pow(r(), .8) * 1.5; x = c.x + g() * w * e; z = c.z + g() * w * e; s = .8 + .6 * r(); }
    else { x = (r() - .5) * NAT.w; z = (r() - .5) * NAT.h; s = .5 + .45 * r(); }
    const e = H(x, z); if (e <= .0008 || r() > Math.exp(-e * 6.5) || slope(x, z) > .16 + r() * .1) continue;
    put(x, e, z, s, r(), 0, 0); k++;
  }
  if (!capital) return { pos: pos.slice(0, n * 3), att: att.slice(0, n * 4), n };
  // the capital: streets, arteries, blocks
  const cx = wx(127.0), cz = wz(37.5), hubs = CITIES.slice(0, 6).map(c => [wx(c[1]), wz(c[0]), c[2]]); for (let i = 0; i < 26; i++) hubs.push([cx + g() * 34, cz + g() * 22, .3 + r() * 1.1]);
  const blocks = Array.from({ length: 520 }, () => ({ x: cx + (r() - .5) * 150, z: cz + (r() - .5) * 96, a: r() * 3.14, s: .5 + r() * .7, j: r() }));
  // the nearest block: for every square of 12 km the blocks in it and around it, one list after the other
  const ax = Math.floor((cx - 75) / 12) - 1, az = Math.floor((cz - 48) / 12) - 1, nx = 16, nz = 12, from = new Int32Array(nx * nz + 1), who = [], hi = Array.from({ length: nx * nz }, () => []); blocks.forEach((b, k) => hi[(Math.floor(b.z / 12) - az) * nx + Math.floor(b.x / 12) - ax].push(k));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { for (let a = Math.max(0, i - 1); a <= Math.min(nx - 1, i + 1); a++) for (let b = Math.max(0, j - 1); b <= Math.min(nz - 1, j + 1); b++) who.push(...hi[b * nx + a]); from[j * nx + i + 1] = who.length; }
  const list = Int32Array.from(who), lx = Float64Array.from(who, k => blocks[k].x), lz = Float64Array.from(who, k => blocks[k].z);
  const near = (x, z) => { const i = Math.floor(x / 12) - ax, j = Math.floor(z / 12) - az; if (i < 0 || j < 0 || i >= nx || j >= nz) return 0; let m = 1e9, o = -1; for (let k = from[j * nx + i], e = from[j * nx + i + 1]; k < e; k++) { const a = lx[k] - x, b = lz[k] - z, d = a * a + b * b; if (d < m) { m = d; o = k; } } return o < 0 ? 0 : list[o]; };
  const roads = []; for (let i = 0; i < hubs.length; i++) { const d = hubs.map((q, j) => [Math.hypot(q[0] - hubs[i][0], q[1] - hubs[i][1]), j]).sort((a, b) => a[0] - b[0]); for (const [, j] of d.slice(1, 4)) if (j > i) roads.push([hubs[i], hubs[j], g() * 3, g() * 3, r()]); }
  const f1 = [cx - 9, cz + 2], f2 = [cx + 16, cz - 6];                 // where the dark begins
  const wait = b => { const d = Math.min(Math.hypot(b.x - f1[0], b.z - f1[1]), Math.hypot(b.x - f2[0], b.z - f2[1]) + 9); return d < 5 ? 0 : d < 11 ? .24 + b.j * .1 : .5 + Math.pow(d / 80, .8) * .72 + b.j * .2; }, delay = blocks.map(wait);
  for (let k = 0, guard = 0; k < 56000 && guard < 9e5; guard++) {
    let x, z, s, w = r(); const m = r();
    if (m < .2) { const q = roads[Math.floor(r() * roads.length)], t = r(), u = 1 - t, bx = Math.sin(t * 3.14159); x = q[0][0] * u + q[1][0] * t + bx * q[2] + Math.sin(t * 17 + q[4] * 9) * .35 + g() * .05; z = q[0][1] * u + q[1][1] * t + bx * q[3] + Math.cos(t * 13 + q[4] * 5) * .35 + g() * .05; s = .85 + r() * .5; w = .2 + w * .3; }
    else { const h0 = hubs[Math.floor(Math.pow(r(), 1.7) * hubs.length)], e = 3 + Math.sqrt(h0[2]) * 5; x = h0[0] + g() * e; z = h0[1] + g() * e * .8; const b = blocks[near(x, z)], c = Math.cos(b.a), n = Math.sin(b.a); let u = (x - b.x) * c + (z - b.z) * n, v = -(x - b.x) * n + (z - b.z) * c; const st = m < .42 ? b.s * 1.3 : b.s * .42; if (r() < .5) u = Math.round(u / st) * st + g() * .03; else v = Math.round(v / st) * st + g() * .03; x = b.x + u * c - v * n; z = b.z + u * n + v * c; s = m < .42 ? .8 + r() * .5 : .42 + r() * .5; if (r() < .012) s = 2.2; }
    const e = H(x, z); if (e <= .0006 || R(x, z) < -.34 || r() > Math.exp(-Math.max(0, e - .05) * 13) || slope(x, z) > .15) continue;
    put(x, e, z, s, w, delay[near(x, z)], 1); k++;
  }
  return { pos: pos.slice(0, n * 3), att: att.slice(0, n * 4), n };
}
/** low resolution 320 x 512 : R distance along the ridge tree, G mask, B light glow, A distance from the coast */
export function fields(lo, L, h, edt) {
  const w = 320, hh = 512, o = new Uint8Array(w * hh * 4), g = new Float32Array(w * hh);
  for (let i = 0; i < L.n; i++) { if (L.att[i * 4 + 3] > .5) continue; const x = Math.floor((L.pos[i * 3] + NAT.w / 2) / KM / 4), y = Math.floor((L.pos[i * 3 + 2] + NAT.h / 2) / KM / 4); if (x >= 0 && y >= 0 && x < w && y < hh) g[y * w + x] += L.att[i * 4]; }
  let a = g; for (let it = 0; it < 3; it++) { // the mean of five, along the rows and then down the columns
    const t = new Float32Array(w * hh), b = new Float32Array(w * hh), e = w - 1, last = (hh - 1) * w;
    for (let y = 0, r = 0; y < hh; y++, r += w) { for (let x = 2; x < w - 2; x++) { const i = r + x; t[i] = (a[i - 2] + a[i - 1] + a[i] + a[i + 1] + a[i + 2]) / 5; } t[r] = (a[r] + a[r] + a[r] + a[r + 1] + a[r + 2]) / 5; t[r + 1] = (a[r] + a[r] + a[r + 1] + a[r + 2] + a[r + 3]) / 5; t[r + e - 1] = (a[r + e - 3] + a[r + e - 2] + a[r + e - 1] + a[r + e] + a[r + e]) / 5; t[r + e] = (a[r + e - 2] + a[r + e - 1] + a[r + e] + a[r + e] + a[r + e]) / 5; }
    for (let r = 0; r <= last; r += w) { const u2 = Math.max(0, r - 2 * w), u1 = Math.max(0, r - w), d1 = Math.min(last, r + w), d2 = Math.min(last, r + 2 * w); for (let x = 0; x < w; x++) b[r + x] = (t[u2 + x] + t[u1 + x] + t[r + x] + t[d1 + x] + t[d2 + x]) / 5; }
    a = b; }
  const f = new Float64Array(w * hh); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) f[y * w + x] = h[(y * 4 + 2) * TW + x * 4 + 2] > 0 ? 0 : 1e12; edt(f, w, hh);
  for (let i = 0; i < w * hh; i++) { o[i * 4] = lo[i * 4]; o[i * 4 + 1] = lo[i * 4 + 1]; o[i * 4 + 2] = 255 * (1 - Math.exp(-a[i] * .55)); o[i * 4 + 3] = Math.min(255, Math.sqrt(f[i]) * 5); }
  return o;
}

/* ---------- grounds made of eroded mountains ---------- */
export const splitM = px => { const h = new Float32Array(512 * 512), l = new Float32Array(512 * 512), H = new Float64Array(256), L = new Float64Array(256); for (let k = 0; k < 256; k++) { const v = k / 255; H[k] = v < .035 ? 0 : v * v; L[k] = v < .04 ? 0 : v; } for (let y = 0, i = 0; y < 512; y++) for (let x = 0, p = y * 1024; x < 512; x++, i++, p++) { h[i] = H[px[p]]; l[i] = L[px[p + 512]]; } return { h, l }; };
export class Ground {
  constructor(w, h, W, H) { this.w = w; this.d = h; this.W = W; this.H = H; this.km = w / W; this.h = new Float32Array(W * H); this.l = new Float32Array(W * H); }
  /** a mountain with its top at (cx,cz); rx, rz half extents in km; height already divided by the exaggeration */
  stamp(M, cx, cz, rx, rz, rot, height, line = 1) {
    const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, rz) * 1.42, { W, H, km } = this, x0 = Math.max(0, Math.floor((cx - R + this.w / 2) / km)), x1 = Math.min(W - 1, Math.ceil((cx + R + this.w / 2) / km)), y0 = Math.max(0, Math.floor((cz - R + this.d / 2) / km)), y1 = Math.min(H - 1, Math.ceil((cz + R + this.d / 2) / km));
    const mh = M.h, ml = M.l, gh = this.h, gl = this.l, hw = this.w / 2, hd = this.d / 2;
    for (let y = y0; y <= y1; y++) {
      const dz = (y + .5) * km - hd - cz, a = dz * s, b = dz * c; let p = x0, q = x1; // the part of this row that lies on the square of the mountain
      for (let e = 0; e < 2; e++) { const m = e ? -s : c, o = e ? b : a, r = e ? rz : rx; if (Math.abs(m) < 1e-6) { if (Math.abs(o) > r) q = -1; continue; } const u = (-r - o) / m, v = (r - o) / m, k = (hw + cx) / km - .5; p = Math.max(p, Math.floor(Math.min(u, v) / km + k)); q = Math.min(q, Math.ceil(Math.max(u, v) / km + k)); }
      const o = .5 * km - hw - cx, X0 = ((o * c + a) / rx * .5 + .5) * 512 - .5, dX = km * c / rx * 256, Y0 = ((b - o * s) / rz * .5 + .5) * 512 - .5, dY = -km * s / rz * 256; // place on the mountain's own map: X0 + x dX, Y0 + x dY
      for (let x = p, i = y * W + p; x <= q; x++, i++) {
        const X = X0 + x * dX, Y = Y0 + x * dY; if (!(X >= 0 && Y >= 0 && X < 511 && Y < 511)) continue; const I = X | 0, J = Y | 0, k = J * 512 + I, h0 = mh[k], h1 = mh[k + 1], h2 = mh[k + 512], h3 = mh[k + 513]; if (h0 + h1 + h2 + h3 === 0) continue;
        const f = X - I, g = Y - J, e = ((h0 * (1 - f) + h1 * f) * (1 - g) + (h2 * (1 - f) + h3 * f) * g) * height; if (e > gh[i]) { gh[i] = e; gl[i] = ((ml[k] * (1 - f) + ml[k + 1] * f) * (1 - g) + (ml[k + 512] * (1 - f) + ml[k + 513] * f) * g) * line; }
      }
    }
    return this;
  }
  pack() { return pack(this.h, this.l, this.W, this.H, this.km); }
}
/* the rivers of the contest: x is time (20.4 km = one month), z the lane. Beginning, end, course. */
export const MONTH = 20.4, X0 = -190, tx = m => X0 + m * MONTH;
export const AX = 84;
export const LANES = [[-40, 3.6, .018, 1], [-14, 3.6, .020, 1.9], [12, 3.6, .019, .9], [38, 4.5, .024, 3.2], [64, 4, .022, 5], [46, 4, .036, 5.08]];       // middle, swing, how often, where it begins
const lane = i => x => LANES[i][0] + LANES[i][1] * Math.sin(x * LANES[i][2] + LANES[i][3]);
export const STREAMS = [['LG AI연구원', 0, 99], ['SK텔레콤', 0, 99], ['업스테이지', 0, 99], ['네이버클라우드', 0, 5.5], ['NC AI', 0, 5.5], ['모티프', 6.65, 12.55]].map(([n, a, b], i) => ({ n, a: tx(a), b: b > 90 ? 330 : tx(b), z: lane(i) }));
export function rivers(Ms) {
  const g = new Ground(640, 360, 1024, 576), r = seeded(515), { W, H, km } = g;
  const at = (x, i) => { const l = LANES[i]; return l[0] + l[1] * Math.sin(x * l[2] + l[3]); }, close = (x, z) => { for (let i = 0; i < 6; i++) { const l = LANES[i], s = STREAMS[i]; if (Math.abs(z - l[0]) > l[1] + 2.7) continue; const q = x < s.a ? s.a : x > s.b ? s.b : x, a = x - q, b = z - at(q, i); if (Math.sqrt(a * a + b * b) * .93 < 2.5) return true; } return false; }; // is a river nearer than 2.5?
  const near = (x, z) => { let m = 1e9; for (const s of STREAMS) { const q = x < s.a ? s.a : x > s.b ? s.b : x; const d = Math.hypot(x - q, z - s.z(q)) * .93; if (d < m) m = d; } return m; };
  const put = []; for (let k = 0, guard = 0; k < 74 && guard < 6000; guard++) { const x = (r() - .5) * 620, z = -80 + r() * 188, d = near(x, z); if (d < 9) continue; const R = Math.min(40, d * 1.5 + 7) * (.8 + r() * .3); if (put.some(p => Math.hypot(p[0] - x, p[1] - z) < (p[2] + R) * .42)) continue; put.push([x, z, R]); k++; }
  put.forEach(([x, z, R], i) => g.stamp(Ms[i % 3], x, z, R * 1.25, R, r() * 6.28, (4 + R * .42) / 19));
  // brooks: from two hundred high places, always the steepest way down, one brook on top of another makes it wider (after ex26)
  const wet = new Float32Array(W * H), wets = [], brook = new Float64Array(W * H);
  for (let k = 0; k < 260; k++) { const p = put[k % put.length]; let x = (p[0] + (r() - .5) * p[2] * 1.1 + 320) / km, y = (p[1] + (r() - .5) * p[2] * 1.1 + 180) / km, dx = 0, dy = 0; for (let s = 0; s < 260; s++) { const i = Math.round(x), j = Math.round(y); if (i < 2 || j < 2 || i > W - 3 || j > H - 3) break; const q = j * W + i; if (wet[q]++ === 0) wets.push(q); const X = x * km - 320, Z = y * km - 180; if (close(X, Z)) break; let gx = g.h[q + 1] - g.h[q - 1], gy = g.h[q + W] - g.h[q - W]; const l = Math.sqrt(gx * gx + gy * gy); if (l < 1e-4) { const e = 4; const n0 = near(X, Z); gx = near(X + e, Z) - near(X - e, Z); gy = near(X, Z + e) - near(X, Z - e); const m = Math.hypot(gx, gy) || 1; gx /= m; gy /= m; } else { gx /= l; gy /= l; } dx = dx * .55 - gx * .45; dy = dy * .55 - gy * .45; const m = Math.sqrt(dx * dx + dy * dy) || 1; x += dx / m; y += dy / m; } }
  for (const q of wets) { const w = Math.sqrt(wet[q]); for (let a = -W; a <= W; a += W) for (let c = -1; c < 2; c++) { const b = w * (a || c ? .62 : 1); if (b > brook[q + a + c]) brook[q + a + c] = b; } } // wet places keep two points from the border
  for (let q = 0, l = g.l; q < l.length; q++) { const b = brook[q]; if (b > 0 && l[q] < .1) l[q] = -Math.min(.32, .10 + b * .05); }
  STREAMS.forEach((s, n) => { for (let i = 0; i < W; i++) { // river after river, column after column: only the points in the river's bed
    const x = (i + .5) * km - 320; if (x < s.a - 6 || x > s.b + 6) continue; const q = Math.min(s.b, Math.max(s.a, x)), sl = (at(q + 1, n) - at(q - 1, n)) / 2, zq = at(q, n), den = Math.sqrt(1 + sl * sl * (x === q ? 1 : 0)), w = 5.3 * Math.min(1, (q - s.a) / 30 + .35) * (s.b < 300 ? Math.min(1, (s.b - q) / 22 + .12) : 1), R = w * 1.9 * den;
    for (let j = Math.max(0, Math.floor((zq - R + 180) / km - .5)), e = Math.min(H - 1, Math.ceil((zq + R + 180) / km - .5)); j <= e; j++) { const z = (j + .5) * km - 180, d = Math.hypot(x - q, z - zq) / den, v = 1 - d / (w * 1.9); if (v > 0) { const k = j * W + i; g.l[k] = Math.min(g.l[k], -(.3 + .7 * v) * Math.min(1, v * 6)); g.h[k] *= clamp(d / (w * 1.9)); } } } });
  return g;
}
