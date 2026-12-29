/* cloth recordings: a 3D wavelet (CDF 9/7 in time and over the sheet), quantised, kept by a range coder. Made by .build/s2/enc2.mjs
 * A recording is opened in two steps: its numbers are read once (few of them are not zero, only those are kept), and a frame is worked out when it is asked for. */
const A = -1.586134342, B = -.05298011854, G = .8829110762, D = .4435068522, K = 1.149604398;
/** one lifting step over whole rows: every second row of `t` loses c times its two neighbours */
function step(t, n, w, first, c) { for (let i = first; i < n; i += 2) { let q = i * w, l = (i ? i - 1 : 1) * w, r = (i + 1 < n ? i + 1 : n - 2) * w; for (const e = q + w; q < e; q++, l++, r++) t[q] -= c * (t[l] + t[r]); } }
/** inverse of one level down the columns: n rows of w numbers, `st` apart, from b into t (rows w apart) */
function down(b, n, st, w, t) {
  const lo = (n + 1) >> 1, iK = 1 / K; for (let i = 0; i < n; i++) { const k = i < lo ? K : iK; let p = i * st, q = (i < lo ? i * 2 : (i - lo) * 2 + 1) * w; for (const e = q + w; q < e; p++, q++) t[q] = b[p] * k; }
  step(t, n, w, 0, D); step(t, n, w, 1, G); step(t, n, w, 0, B); step(t, n, w, 1, A);
}
/** inverse of one level along every row of t, written back into b */
function along(t, h, n, b, st, a) {
  const lo = (n + 1) >> 1, iK = 1 / K, odd = n & 1, e = n - 1;
  for (let j = 0; j < h; j++) {
    const o = j * n; let i = 0, q = 0; for (i = 0; i < lo; i++) a[i * 2] = t[o + i] * K; for (q = 1; i < n; i++, q += 2) a[q] = t[o + i] * iK;
    a[0] -= D * (a[1] + a[1]); for (i = 2; i < e; i += 2) a[i] -= D * (a[i - 1] + a[i + 1]); if (odd) a[e] -= D * (a[e - 1] + a[e - 1]);
    for (i = 1; i < e; i += 2) a[i] -= G * (a[i - 1] + a[i + 1]); if (!odd) a[e] -= G * (a[e - 1] + a[e - 1]);
    a[0] -= B * (a[1] + a[1]); for (i = 2; i < e; i += 2) a[i] -= B * (a[i - 1] + a[i + 1]); if (odd) a[e] -= B * (a[e - 1] + a[e - 1]);
    for (i = 1; i < e; i += 2) a[i] -= A * (a[i - 1] + a[i + 1]); if (!odd) a[e] -= A * (a[e - 1] + a[e - 1]);
    for (let p = j * st, i = 0; i < n; i++, p++) b[p] = a[i];
  }
}
const levels = (n, L) => { const a = []; for (let i = 0; i < L && n > 4; i++) { a.push(n); n = (n + 1) >> 1; } return a; };
/* which of twelve models a coefficient is read with, by the size of its neighbours */
const CT = new Uint8Array(4096).fill(11); [0, 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10].forEach((v, i) => { CT[i] = v; });
/** Uint8Array -> { nu, nv, nt, fps, s, frame(i) } ; frame(i): Int16Array [v][u][xyz], position = number * s
 *  read(ms) goes on reading for about so long and says whether all is read; frame() reads what it needs by itself */
export function recording(u8) {
  const h = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), nu = h.getUint16(0, true), nv = h.getUint16(2, true), nt = h.getUint16(4, true), fps = h.getUint8(6), SL = h.getUint8(7), TL = h.getUint8(8), quant = h.getFloat32(12, true), s = h.getFloat32(16, true), f = nu * nv;
  const lu = levels(nu, SL), lv = levels(nv, SL), n = Math.min(lu.length, lv.length), band = new Uint8Array(f), grain = new Float32Array(n + 1); // the level of every place in one frame of coefficients, and its quantiser step
  for (let l = 0; l <= n; l++) grain[l] = quant / Math.fround(Math.pow(1.5, l === n ? n : l));
  band.fill(n); for (let l = n - 1; l >= 0; l--) { const u = lu[l], v = lv[l], a = (u + 1) >> 1, b = (v + 1) >> 1; for (let j = 0; j < v; j++) band.fill(l, j * nu + (j < b ? a : 0), j * nu + u); }
  /* ---- reading. A plane is the coefficients of one axis at one time; the planes looked back at keep a border of zeros */
  const W = nu + 1, planes = [0, 1, 2, 3, 4, 5].map(() => new Int32Array(W * (nv + 1))), at = [], val = [], bw = (nu + 7) >> 3, blk = new Uint8Array(bw * ((nv + 7) >> 3)), I = new Uint16Array(f), V = new Float32Array(f);
  const mz = new Uint16Array(216).fill(2048), mm = new Uint16Array(192).fill(2048), mb = new Uint16Array(54).fill(2048), me = new Uint16Array(32).fill(2048); let P = 25, R = 0xffffffff, C = (u8[21] << 24 | u8[22] << 16 | u8[23] << 8 | u8[24]) >>> 0, next = 0;
  function plane() { // the decoder of a bit stands here four times: as a function of its own it would cost more than all the rest
    const t = (next / 3) | 0, q = next % 3, now = t & 1 ? 3 : 0, cur = planes[now + q], old = planes[3 - now + q], c1 = q ? planes[now + q - 1] : null, c0 = q > 1 ? planes[now] : null, more = (q ? 1 : 0) + (t ? 1 : 0); let p = P, r = R, c = C, count = 0; cur.fill(0);
    for (let J = 0; J < nv; J += 8) for (let X = 0; X < nu; X += 8) {
      const b = (J >> 3) * bw + (X >> 3), g = band[J * nu + X] * 9 + ((X ? blk[b - 1] : 0) + (J ? blk[b - bw] : 0)) * 3 + more; let v = mb[g], d = Math.imul(r >>> 12, v) >>> 0;
      if (c < d) { r = d; mb[g] = v + ((4096 - v) >> 5); blk[b] = 0; while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; } continue; }
      c = c - d >>> 0; r = r - d >>> 0; mb[g] = v - (v >> 5); blk[b] = 1; while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; }
      const je = J + 8 < nv ? J + 8 : nv, ie = X + 8 < nu ? X + 8 : nu;
      for (let j = J; j < je; j++) for (let i = X, k = (j + 1) * W + X + 1, o = j * nu + X; i < ie; i++, k++, o++) {
        let e = 2 * (cur[k - 1] + cur[k - W]) + cur[k - W - 1] + old[k]; if (c1 !== null) { e += c1[k]; if (c0 !== null) e += c0[k]; }
        const x = e < 4096 ? CT[e] : 11, l = band[o], z = (l * 3 + q) * 12 + x; v = mz[z]; d = Math.imul(r >>> 12, v) >>> 0;
        if (c < d) { r = d; mz[z] = v + ((4096 - v) >> 5); while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; } continue; }
        c = c - d >>> 0; r = r - d >>> 0; mz[z] = v - (v >> 5); while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; }
        let m = 1; for (let on = 1; on && m < 14;) { const y = x * 16 + m; v = mm[y]; d = Math.imul(r >>> 12, v) >>> 0; if (c < d) { r = d; mm[y] = v + ((4096 - v) >> 5); on = 0; } else { c = c - d >>> 0; r = r - d >>> 0; mm[y] = v - (v >> 5); m++; } while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; } }
        if (m === 14) { let a = 0, w = 1; for (let on = 1; on;) { v = me[a]; d = Math.imul(r >>> 12, v) >>> 0; if (c < d) { r = d; me[a] = v + ((4096 - v) >> 5); on = 0; } else { c = c - d >>> 0; r = r - d >>> 0; me[a] = v - (v >> 5); a++; } while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; } }
          while (a--) { r >>>= 1; w <<= 1; if (c >= r) { c = c - r >>> 0; w |= 1; } while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; } } m = w + 13; }
        r >>>= 1; let g = m; if (c >= r) { c = c - r >>> 0; g = -m; } while (r < 0x1000000) { r = r << 8 >>> 0; c = (c << 8 | u8[p++]) >>> 0; }
        cur[k] = m; I[count] = o; V[count++] = g * grain[l];
      }
    }
    P = p; R = r; C = c; at[next] = I.slice(0, count); val[next] = V.slice(0, count); next++;
  }
  const read = ms => { for (const t0 = performance.now(); next < nt * 3 && performance.now() - t0 < ms;) plane(); return next === nt * 3; };
  /* ---- a frame. How much every time band gives to every frame: the inverse in time, tried once on ones and zeros */
  let share = null; const frames = [], last = [];
  function frame(i) {
    if (frames[i]) return frames[i];
    if (!share) { share = new Float32Array(nt * nt); for (let k = 0; k < nt; k++) share[k * nt + k] = 1; const l = nt > 4 ? levels(nt, TL) : [], t = new Float32Array(nt * nt); for (let k = l.length - 1; k >= 0; k--) { down(share, l[k], nt, nt, t); share.set(t.subarray(0, l[k] * nt)); }
      for (let j = 0; j < nt; j++) { let k = nt - 1; while (share[j * nt + k] === 0) k--; last[j] = k; } }
    while (next < last[i] * 3 + 3) plane(); // the later bands belong to later frames
    const out = new Int16Array(f * 3), b = new Float32Array(f), t = new Float32Array(f), a = new Float32Array(nu + 1), is = 1 / s;
    for (let q = 0; q < 3; q++) {
      if (q) b.fill(0); for (let k = 0; k <= last[i]; k++) { const w = share[i * nt + k]; if (w === 0) continue; const x = at[k * 3 + q], v = val[k * 3 + q]; for (let e = 0, E = x.length; e < E; e++) b[x[e]] += v[e] * w; }
      for (let l = n - 1; l >= 0; l--) { down(b, lv[l], nu, lu[l], t); along(t, lv[l], lu[l], b, nu, a); }
      for (let k = 0, o = q; k < f; k++, o += 3) out[o] = Math.floor(b[k] * is + .5); // as Math.round
    }
    return frames[i] = out;
  }
  return { nu, nv, nt, fps, s, read, frame };
}
