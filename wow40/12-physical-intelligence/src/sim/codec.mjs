/* cloth recordings: a 3D wavelet (CDF 9/7 in time and over the sheet), quantised, deflated. Made by .build/sim/enc.mjs */
const A = -1.586134342, B = -.05298011854, G = .8829110762, D = .4435068522, K = 1.149604398;
/** inverse of one level along an axis: n lines of `inner` numbers, `stride` apart */
function inv(b, o, n, st, inner, tmp) {
  const lo = (n + 1) >> 1;
  for (let i = 0; i < n; i++) { const s = i < lo ? i * 2 : (i - lo) * 2 + 1, k = i < lo ? K : 1 / K; for (let x = 0, p = o + i * st, q = s * inner; x < inner; x++) tmp[q++] = b[p++] * k; }
  const step = (first, c) => { for (let i = first; i < n; i += 2) { const l = (i ? i - 1 : 1) * inner, r = (i + 1 < n ? i + 1 : n - 2) * inner, q = i * inner; for (let x = 0; x < inner; x++) tmp[q + x] -= c * (tmp[l + x] + tmp[r + x]); } };
  step(0, D); step(1, G); step(0, B); step(1, A);
  for (let i = 0; i < n; i++) { let p = o + i * st, q = i * inner; for (let x = 0; x < inner; x++) b[p++] = tmp[q++]; }
}
export function fwd(b, o, n, st, inner, tmp) {
  for (let i = 0; i < n; i++) { let p = o + i * st, q = i * inner; for (let x = 0; x < inner; x++) tmp[q++] = b[p++]; }
  const step = (first, c) => { for (let i = first; i < n; i += 2) { const l = (i ? i - 1 : 1) * inner, r = (i + 1 < n ? i + 1 : n - 2) * inner, q = i * inner; for (let x = 0; x < inner; x++) tmp[q + x] += c * (tmp[l + x] + tmp[r + x]); } };
  step(1, A); step(0, B); step(1, G); step(0, D);
  const lo = (n + 1) >> 1;
  for (let i = 0; i < n; i++) { const s = i < lo ? i * 2 : (i - lo) * 2 + 1, k = i < lo ? 1 / K : K; for (let x = 0, p = o + i * st, q = s * inner; x < inner; x++) b[p++] = tmp[q++] * k; }
}
export const levels = (n, L) => { const a = []; for (let i = 0; i < L && n > 4; i++) { a.push(n); n = (n + 1) >> 1; } return a; };
/** the quantiser step of every place in one frame of coefficients */
export function steps(nu, nv, SL) { const w = new Float32Array(nu * nv), lu = levels(nu, SL), lv = levels(nv, SL), n = Math.min(lu.length, lv.length); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { let l = 0; for (let k = 0; k < n; k++) if (i >= (lu[k] + 1) >> 1 || j >= (lv[k] + 1) >> 1) { l = n - k; break; } w[j * nu + i] = Math.pow(1.5, n - l) ; } return w; }
export function inverse(b, nt, nv, nu, SL, TL) {
  const f = nu * nv, tmp = new Float32Array(Math.max(nt * f, f)), lu = levels(nu, SL), lv = levels(nv, SL), lt = nt > 4 ? levels(nt, TL) : [], n = Math.min(lu.length, lv.length);
  for (let t = 0; t < nt; t++) for (let k = n - 1; k >= 0; k--) { const u = lu[k], v = lv[k]; inv(b, t * f, v, nu, u, tmp); for (let j = 0; j < v; j++) inv(b, t * f + j * nu, u, 1, 1, tmp); }
  for (let k = lt.length - 1; k >= 0; k--) for (let j = 0; j < nv; j++) inv(b, j * nu, lt[k], f, nu, tmp);
  return b;
}
/** Uint8Array -> { nu, nv, nt, fps, s, d: Int16Array [t][v][u][xyz] } ; position = d * s */
export async function decode(u8) {
  const h = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), nu = h.getUint16(0, true), nv = h.getUint16(2, true), nt = h.getUint16(4, true), fps = h.getUint8(6), SL = h.getUint8(7), TL = h.getUint8(8), q = h.getFloat32(12, true), s = h.getFloat32(16, true), f = nu * nv, N = f * nt;
  const raw = new Uint8Array(await new Response(new Blob([u8.subarray(20)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const out = new Int16Array(N * 3), w = steps(nu, nv, SL), buf = new Float32Array(N); let p = 0, e = 3 * N; const is = 1 / s;
  for (let c = 0; c < 3; c++) {
    for (let t = 0; t < nt; t++) for (let i = 0; i < f; i++) { let v = raw[p++]; if (v === 128) { v = raw[e] | raw[e + 1] << 8 | raw[e + 2] << 16; v = v << 8 >> 8; e += 3; } else v = v << 24 >> 24; buf[t * f + i] = v ? v * q / w[i] : 0; }
    inverse(buf, nt, nv, nu, SL, TL); for (let i = 0; i < N; i++) out[i * 3 + c] = Math.round(buf[i] * is);
  }
  return { nu, nv, nt, fps, s, d: out };
}
