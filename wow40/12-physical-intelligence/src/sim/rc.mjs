/* adaptive binary range coder (as in LZMA) over wavelet coefficients: context = how big the neighbours in space, time and the other axes are */
export const NCTX = 12, MAGS = 14;
export const model = () => ({ z: new Uint16Array(NCTX * 3 * 6).fill(2048), m: new Uint16Array(NCTX * 16).fill(2048), b: new Uint16Array(9 * 6).fill(2048), e: new Uint16Array(32).fill(2048) });
const CT = [0, 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10]; export const ctxOf = s => s < 24 ? CT[s] : 11;
/** band of a place: 0 finest .. */
export const bandMap = (nu, nv, lu, lv) => { const n = Math.min(lu.length, lv.length), B = new Uint8Array(nu * nv); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { let l = n; for (let k = 0; k < n; k++) if (i >= (lu[k] + 1) >> 1 || j >= (lv[k] + 1) >> 1) { l = k; break; } B[j * nu + i] = l; } return B; };
export class Enc { constructor() { this.o = []; this.low = 0n; this.r = 0xffffffff; this.c = 0; this.n = 1; }
  bit(P, i, b) { const p = P[i], bd = (this.r >>> 12) * p; if (!b) { this.r = bd >>> 0; P[i] = p + ((4096 - p) >> 5); } else { this.low += BigInt(bd); this.r = (this.r - bd) >>> 0; P[i] = p - (p >> 5); } while (this.r < 0x1000000) { this.r = (this.r << 8) >>> 0; this.sh(); } }
  raw(b) { this.r = this.r >>> 1; if (b) this.low += BigInt(this.r); while (this.r < 0x1000000) { this.r = (this.r << 8) >>> 0; this.sh(); } }
  sh() { if (this.low < 0xff000000n || this.low >= 0x100000000n) { const cy = Number(this.low >> 32n); do { this.o.push((this.c + cy) & 255); this.c = 255; } while (--this.n); this.c = Number((this.low >> 24n) & 255n); } this.n++; this.low = (this.low & 0xffffffn) << 8n; }
  end() { for (let i = 0; i < 5; i++) this.sh(); return Buffer.from(this.o); } }
