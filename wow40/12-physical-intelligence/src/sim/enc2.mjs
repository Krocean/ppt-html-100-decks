// node enc2.mjs in.f32 nu nv fps from to every q out.bin
import fs from 'node:fs'; import { fwd, levels, steps } from './codec.mjs'; import { Enc, model, ctxOf, bandMap, NCTX, MAGS } from './rc.mjs';
const [, , inp, nu, nv, fps, from, to, every, q, out] = process.argv.map((a, i) => i > 2 && i < 10 ? +a : a);
const b = fs.readFileSync(inp), F = new Float32Array(b.buffer, b.byteOffset, b.length / 4), f = nu * nv, idx = []; for (let k = from; k <= to; k += every) idx.push(k); const nt = idx.length, N = nt * f, SL = 4, TL = nt > 4 ? 4 : 0;
const w = steps(nu, nv, SL), lu = levels(nu, SL), lv = levels(nv, SL), BM = bandMap(nu, nv, lu, lv), C = []; let mx = 0;
for (let c = 0; c < 3; c++) { const a = new Float32Array(N), tmp = new Float32Array(N + f), I = C[c] = new Int32Array(N); idx.forEach((k, t) => { for (let i = 0; i < f; i++) { const v = F[(k * f + i) * 3 + c]; a[t * f + i] = v; mx = Math.max(mx, Math.abs(v)); } });
  if (TL) for (const n of levels(nt, TL)) for (let j = 0; j < nv; j++) fwd(a, j * nu, n, f, nu, tmp);
  for (let t = 0; t < nt; t++) for (let k = 0; k < Math.min(lu.length, lv.length); k++) { for (let j = 0; j < lv[k]; j++) fwd(a, t * f + j * nu, lu[k], 1, 1, tmp); fwd(a, t * f, lv[k], nu, lu[k], tmp); }
  for (let t = 0; t < nt; t++) for (let i = 0; i < f; i++) { const x = a[t * f + i] * w[i] / q; I[t * f + i] = Math.sign(x) * Math.floor(Math.abs(x) + .38); } }
const M = model(), E = new Enc(), A = (v) => v < 0 ? -v : v, BS = 8;
for (let t = 0; t < nt; t++) { const o = t * f; for (let c = 0; c < 3; c++) { const I = C[c], blk = new Uint8Array(((nu + 7) >> 3) * ((nv + 7) >> 3)), bw = (nu + 7) >> 3;
  for (let J = 0; J < nv; J += BS) for (let K = 0; K < nu; K += BS) { let any = 0; for (let j = J; j < Math.min(nv, J + BS) && !any; j++) for (let i = K; i < Math.min(nu, K + BS); i++) if (I[o + j * nu + i]) { any = 1; break; }
    const bi = (J >> 3) * bw + (K >> 3), bc = (K ? blk[bi - 1] : 0) + (J ? blk[bi - bw] : 0), bd = Math.min(5, BM[J * nu + K]); E.bit(M.b, bd * 9 + bc * 3 + (c ? 1 : 0) + (t ? 1 : 0), any); blk[bi] = any; if (!any) continue;
    for (let j = J; j < Math.min(nv, J + BS); j++) for (let i = K; i < Math.min(nu, K + BS); i++) { const k = o + j * nu + i, v = I[k], a = A(v); let s = 0; if (i) s += 2 * A(I[k - 1]); if (j) s += 2 * A(I[k - nu]); if (i && j) s += A(I[k - nu - 1]); if (t) s += A(I[k - f]); if (c) s += A(C[c - 1][k]) + (c > 1 ? A(C[0][k]) : 0); const x = ctxOf(s), bd = Math.min(5, BM[j * nu + i]);
      E.bit(M.z, (bd * 3 + c) * NCTX + x, a ? 1 : 0); if (!a) continue; let m = 1; while (m < MAGS && a > m) { E.bit(M.m, x * 16 + m, 1); m++; } if (m < MAGS) E.bit(M.m, x * 16 + m, 0); else { let r = a - MAGS + 1, n = 31 - Math.clz32(r); for (let z = 0; z < n; z++) E.bit(M.e, z, 1); E.bit(M.e, n, 0); for (let z = n - 1; z >= 0; z--) E.raw(r >> z & 1); } E.raw(v < 0 ? 1 : 0); } } } }
const h = Buffer.alloc(20), s = mx / 32000; h.writeUInt16LE(nu, 0); h.writeUInt16LE(nv, 2); h.writeUInt16LE(nt, 4); h[6] = fps / every; h[7] = SL; h[8] = TL; h.writeFloatLE(q, 12); h.writeFloatLE(s, 16);
const z = Buffer.concat([h, E.end()]); fs.writeFileSync(out, z); console.log(out, nt + ' frames', (z.length / 1024).toFixed(0) + ' KB');
