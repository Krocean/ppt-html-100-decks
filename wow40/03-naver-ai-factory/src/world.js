/* world.js : the archive. Plates (wood on one face, machine on the other), lamps, carved relief, light. */
import * as THREE from 'three';
import GAK from './gak.json';
import { seeded } from './stage.js';
import { GLSL } from './fx.js';

export const X = 4, CW = .7, CH = .4, PW = .64, PH = .345, PT = .06, LZ = 7, LY = 4.8, FLOOR = -13.8, FOV = 50;
/** the big letter on the picture: half size and height, in half pictures */
export const LS = .835, LV = .165;
export const TAN = Math.tan(FOV / 2 * Math.PI / 180);
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- glyph outline -> 2D path ---------- */
export function tracePath(g, d, s, ox, oy) {
  g.beginPath();
  for (const c of d) {
    if (c[0] === 'M') g.moveTo(ox + c[1] * s, oy - c[2] * s); else if (c[0] === 'L') g.lineTo(ox + c[1] * s, oy - c[2] * s);
    else if (c[0] === 'Q') g.quadraticCurveTo(ox + c[1] * s, oy - c[2] * s, ox + c[3] * s, oy - c[4] * s);
    else if (c[0] === 'C') g.bezierCurveTo(ox + c[1] * s, oy - c[2] * s, ox + c[3] * s, oy - c[4] * s, ox + c[5] * s, oy - c[6] * s); else g.closePath();
  }
}
/** the letter gak; fat = extra stroke width in em (thin horizontals grow) */
export function gakCanvas(size, fill, fat) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
  const s = size * fill, ox = (size - s) / 2, oy = size / 2 + s * .38;
  for (const q of split(GAK.glyphs[0].d)) { tracePath(g, q, s, ox, oy); g.fill(); }
  if (fat) { g.lineWidth = fat * s; for (const q of split(GAK.glyphs[0].d)) { tracePath(g, q, s, ox, oy); g.stroke(); } }
  return c;
}
const split = d => { const o = []; for (const c of d) { if (c[0] === 'M') o.push([]); o[o.length - 1].push(c); } return o; };
export function dataTex(data, w, h, o = {}) { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); t.minFilter = o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = !!o.mip; t.wrapS = t.wrapT = o.wrap || THREE.ClampToEdgeWrapping; t.anisotropy = o.aniso || 1; t.needsUpdate = true; return t; }

/* ---------- textures row by row ----------
 * Everything here hands out one row after the other (y = 0, 1, 2 ...), always in the same small array: the work stays in the
 * cache of the processor and no picture-sized arrays are needed. The loops are small functions of their own, the same ones for
 * all textures: the browser has them compiled after a few rows. Together several times faster than whole pictures step by step. */
function toBytes(T, M, px, o, w) { for (let x = 0; x < w; x++) { const t = T[x] * 255, m = M[x] * 255; px[o + x] = (t < 0 ? 0 : t > 255 ? 255 : t | 0) << 16 | (m < 0 ? 0 : m > 255 ? 255 : m | 0) << 24; } }
function slopes(up, H, dn, k, px, o, w) { for (let x = 0, l = H[0], c = l; x < w; x++) { const r = H[x + 1], nx = (l - r) * k, ny = (dn[x] - up[x]) * k, n = 127 / Math.sqrt(nx * nx + ny * ny + 1); px[o + x] |= (127.5 + nx * n | 0) | (127.5 + ny * n | 0) << 8; l = c; c = r; } }
/** height rows -> rgba: normal.xy, tone, mask. fill(y, H, T, M) writes the height, the tone and the mask of row y */
export function relief(w, h, k, out, at, fill) {
  const px = new Int32Array(out.buffer, out.byteOffset + at, w * h), T = new Float32Array(w), M = new Float32Array(w), R = [0, 1, 2].map(() => new Float64Array(w + 1)), row = y => { const H = R[y % 3]; fill(y, H, T, M); H[w] = H[w - 1]; toBytes(T, M, px, (h - 1 - y) * w, w); };
  row(0); for (let y = 0; y < h; y++) { if (y < h - 1) row(y + 1); slopes(R[(y ? y - 1 : 0) % 3], R[y % 3], R[(y < h - 1 ? y + 1 : y) % 3], k, px, (h - 1 - y) * w, w); }
}
function unpack(p, i, P, r, w) { let any = 0; for (let x = 0; x < w; x++) any |= P[r + x] = p[i + x] & 255; return any; }
/** running sum over d cells of P */
function box(P, d, to, at, w) { let s = 0; for (let i = 0; i < d; i++) s += P[i]; for (let x = 0; x < w; x++) { to[at + x] = s; s += P[x + d] - P[x]; } }
function slide(to, t, from, f, F, add, sub, w) { for (let x = 0; x < w; x++) to[t + x] = from[f + x] + F[add + x] - F[sub + x]; }
function slideTo(sum, F, add, sub, k, o, w) { for (let x = 0; x < w; x++) { const s = sum[x] + F[add + x] - F[sub + x]; sum[x] = s; o[x] = s * k; } }
/** the lowest byte of p, 0 .. unit, box blur of radius r, twice. Whole numbers and running sums; m rows are kept, that is as far as the sums look back */
export function blurRows(p, w, h, r, unit = 1) {
  const d = 2 * r + 1, m = d + 1, k = 1 / (255 * d ** 4), P = new Int32Array(w + d), A = new Int32Array(w * m), B = new Int32Array(w * m), sum = new Int32Array(w), o = new Float32Array(w);
  let ya = 0, yb = 0, na = 0, nb = 0;                                    // rows made of A and B, and how many of the last ones are empty
  const ends = () => { P.fill(P[r], 0, r); P.fill(P[r + w - 1], r + w); }, first = (F, to) => { for (let x = 0; x < w; x++) { let s = F[x] * (r + 1); for (let j = 1; j <= r; j++) s += F[j * w + x]; to[x] = s; } };
  const add = y => (Math.min(h - 1, y + r) % m) * w, sub = y => (Math.max(0, y - 1 - r) % m) * w;
  const across = () => { const at = (ya++ % m) * w; if (unpack(p, (ya - 1) * w, P, r, w)) { na = 0; ends(); box(P, d, A, at, w); P.set(A.subarray(at, at + w), r); ends(); box(P, d, A, at, w); } else { na++; A.fill(0, at, at + w); } };
  const down = () => { const y = yb++, at = (y % m) * w; if (na >= m) { nb++; B.fill(0, at, at + w); } else { nb = 0; if (y) slide(B, at, B, ((y + d) % m) * w, A, add(y), sub(y), w); else first(A, B); } };
  return y => {
    while (yb < h && yb <= y + r) { while (ya < h && ya <= yb + r) across(); down(); }
    if (nb >= m) { sum.fill(0); o.fill(0); } else { if (y) slideTo(sum, B, add(y), sub(y), k * unit, o, w); else { first(B, sum); for (let x = 0; x < w; x++) o[x] = sum[x] * k * unit; } } return o;
  };
}
function stretch(n, S, o, w) { for (let x = 0, i = 0, v = n[0], d = n[1] - v, p = 0; x < w; x++) { const s = S[x]; if (s < p) { v = n[++i]; d = n[i + 1] - v; } p = s; o[x] = v + d * s; } }
/** value noise stretched, periodic enough: the lattice is mixed for the row first, then stretched. rnd is called for the whole lattice at once */
export function noiseRows(w, h, rnd, sx, sy) {
  const gw = Math.max(2, Math.round(w / sx)), gh = Math.max(2, Math.round(h / sy)), g = new Float32Array(gw * gh), n = new Float64Array(gw + 1), S = new Float64Array(w), o = new Float64Array(w);
  for (let i = 0; i < g.length; i++) g[i] = rnd(); for (let x = 0; x < w; x++) { const fx = x / w * gw, t = fx - Math.floor(fx); S[x] = t * t * (3 - 2 * t); }
  return y => {
    const fy = y / h * gh, y0 = Math.floor(fy), t = fy - y0, s = t * t * (3 - 2 * t), q = 1 - s, a = (y0 % gh) * gw, b = ((y0 + 1) % gh) * gw; for (let i = 0; i < gw; i++) n[i] = g[a + i] * q + g[b + i] * s; n[gw] = n[0];
    stretch(n, S, o, w); return o;
  };
}
export const pixels = (g, x, y, w, h) => new Uint32Array(g.getImageData(x, y, w, h).data.buffer);
const BOOK = '현재기록을보존하고전하는일은역사적소명지키는집의나무판은바람으로숨을쉬고글자는거꾸로새겨져종이위에서바로선다먼저온이가새기고나중에온이가읽는다불을밝혀한장씩넘기면어제의말이오늘의눈앞에선다';
const TW = 512, TH = 256, NW = 8, NM = 8;
/** layers 0..7 wood faces, 8..15 machine faces. wood = false: only the machines (the same random numbers all the same) */
export function plateArray(wood = true) {
  const out = new Uint8Array(TW * TH * 4 * (NW + NM)), R = seeded(77), noise = (sx, sy) => noiseRows(TW, TH, R, sx, sy);
  const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true });
  let ci = 0;
  for (let k = 0; k < NW; k++) {
    const nG = noise(90, 3), n2 = noise(40, 1.4), nC = noise(7, 5), nB = noise(80, 60); if (!wood) continue;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH);
    g.save(); g.translate(TW, 0); g.scale(-1, 1);                    // a printing block is carved the wrong way round
    const cols = 11, x0 = 46, x1 = TW - 46, cw = (x1 - x0) / cols, rows = 6, y0 = 26, rh = (TH - 52) / rows;
    g.fillStyle = '#fff'; g.font = `700 ${rh * 1.04}px Title`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < cols; i++) { const n = i === cols - 1 && k % 3 === 1 ? 4 : rows; for (let j = 0; j < n; j++) { if (k % 4 === 2 && i === 0 && j > 3) continue; g.fillText(BOOK[(ci++) % BOOK.length], x1 - (i + .5) * cw, y0 + (j + .52) * rh); } }
    g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.globalAlpha = .75; for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(x0 + i * cw, y0); g.lineTo(x0 + i * cw, TH - y0); g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = 4; g.strokeRect(x0 - 4, y0 - 6, x1 - x0 + 8, TH - 2 * y0 + 12); g.restore();
    const blur = blurRows(pixels(g, 0, 0, TW, TH), TW, TH, 1);
    relief(TW, TH, 2.2, out, k * TW * TH * 4, (y, H, tone, mask) => {
      const soft = blur(y), grain = nG(y), g2 = n2(y), chis = nC(y), blot = nB(y), fy = y > 20 && y < TH - 20, edge = y < 3 || y > TH - 4;
      for (let x = 0; x < TW; x++) {
        const end = x < 30 || x > TW - 31, e = end ? 1.5 : 0, field = fy && x > 42 && x < TW - 42, s = soft[x], n = grain[x];
        H[x] = (s > e ? s : e) + (field ? chis[x] * .22 : 0) + n * .1 + (edge || x < 3 || x > TW - 4 ? -.6 : 0);
        tone[x] = (.52 + .3 * (n - .5) + .22 * (g2[x] - .5) + .2 * (blot[x] - .5)) * (end ? 1.12 : 1) * (field ? (.62 + .5 * s) : 1);
        mask[x] = s * 1.1;
      }
    });
  }
  const bodies = [], lights = [];                                        // the machines 4 to 7 are drawn like 0 to 3, only their noise is another
  for (let k = 0; k < NM; k++) {
    const v = k % 4, nR = noise(120, 1.2), nS = noise(70, 50);
    if (k < 4) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#888'; g.fillRect(0, 0, TW, TH);
      const slot = (x, y, w, h, r, v) => { g.fillStyle = v || '#000'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      const led = [];
      slot(6, 8, 22, TH - 16, 6, '#ddd'); slot(TW - 28, 8, 22, TH - 16, 6, '#ddd');
      if (v === 0) { for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) slot(48 + i * 13.6 + (j & 1) * 6.8, 34 + j * 20, 9, 13, 4.5); for (let j = 0; j < 6; j++) led.push([408 + (j % 3) * 22, 54 + Math.floor(j / 3) * 22, 4.6]); slot(400, 110, 72, 104, 4, '#555'); for (let i = 0; i < 4; i++) slot(408, 118 + i * 24, 56, 14, 2, '#111'); }
      if (v === 1) { for (let j = 0; j < 14; j++) slot(46, 26 + j * 14.6, 300, 7.5, 3); slot(364, 26, 100, 60, 4, '#444'); for (let i = 0; i < 10; i++) led.push([372 + i * 9.6, 104, 3.2]); for (let i = 0; i < 10; i++) if (i % 3) led.push([372 + i * 9.6, 118, 3.2]); slot(364, 140, 100, 86, 4, '#bbb'); }
      if (v === 2) { for (let i = 0; i < 4; i++) { slot(44 + i * 106, 24, 98, 208, 6, '#b4b4b4'); for (let j = 0; j < 7; j++) slot(54 + i * 106, 40 + j * 20, 78, 9, 4); led.push([60 + i * 106, 200, 5]); led.push([78 + i * 106, 200, 5]); slot(98 + i * 106, 192, 34, 16, 3, '#222'); } }
      if (v === 3) { for (let j = 0; j < 4; j++) { slot(44, 24 + j * 54, 424, 44, 5, '#adadad'); for (let i = 0; i < 26; i++) slot(56 + i * 12, 32 + j * 54, 5, 28, 2); for (let i = 0; i < 4; i++) led.push([392 + i * 18, 46 + j * 54, 4.2]); } }
      for (const [x, y, r] of led) slot(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4, r + 2, '#000');
      const blur = blurRows(pixels(g, 0, 0, TW, TH), TW, TH, 1), T = new Float32Array(TW * TH), L = new Float32Array(TW * TH); for (let y = 0; y < TH; y++) T.set(blur(y), y * TW);
      g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); let x0 = TW, y0 = TH, x1 = 0, y1 = 0; for (const [x, y, r] of led) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); x0 = Math.min(x0, Math.floor(x - r) - 1); y0 = Math.min(y0, Math.floor(y - r) - 1); x1 = Math.max(x1, Math.ceil(x + r) + 1); y1 = Math.max(y1, Math.ceil(y + r) + 1); }
      const bw = x1 - x0, p = pixels(g, x0, y0, bw, y1 - y0); for (let i = 0; i < p.length; i++) if (p[i] & 255) L[(y0 + Math.floor(i / bw)) * TW + x0 + i % bw] = (p[i] & 255) / 255;
      bodies.push(T); lights.push(L);
    }
    const T = bodies[v], L = lights[v];
    relief(TW, TH, 1.6, out, (NW + k) * TW * TH * 4, (y, H, tone, mask) => {
      const br = nR(y), sm = nS(y), a = y * TW, edge = y < 3 || y > TH - 4;
      for (let x = 0; x < TW; x++) { const t = T[a + x], n = br[x]; H[x] = t * 2 + n * .05 - (edge || x < 3 || x > TW - 4 ? .8 : 0); tone[x] = (.15 + t * .85) * (.8 + .22 * n + .25 * (sm[x] - .5)); mask[x] = L[a + x]; }
    });
  }
  const t = new THREE.DataArrayTexture(out, TW, TH, NW + NM); t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** one row on the way down (or up) all columns: squared distance to the edge. S side of the last row, E its value, D rows since the last edge */
function drop(p, f, i, S, D, E, w) {
  for (let x = 0; x < w; x++, i++) {
    const c = p[i] & 255, s = c >> 7; let v; if (s !== S[x]) { S[x] = s; D[x] = 0; E[x] = 0; }
    if (c > 0 && c < 255) { v = c / 255 - .5; v *= v; D[x] = 0; } else v = E[x] + 2 * ++D[x] - 1;
    E[x] = v; if (v < f[i]) f[i] = v;
  }
}
/** the cells x0 .. x1 of a row, all on one side: the lower envelope of the parabolas over them (Felzenszwalb) and over the cells i0, i1 - 1 beside them. far = 255 inside, 0 outside */
function envelope(R, i0, i1, x0, x1, v, z, lim, k, far, out, y0) {
  let n = -1; for (let q = i0; q < i1; q++) { const s = R[q]; if (s >= lim) continue; const c = s + q * q; let e = -1e20; while (n >= 0) { const o = v[n]; e = (c - R[o] - o * o) / (2 * (q - o)); if (e > z[n]) break; n--; } if (n < 0) e = -1e20; n++; v[n] = q; z[n] = e; }
  if (n < 0) { out.fill(far, y0 + x0, y0 + x1); return; } z[n + 1] = 1e20; n = 0;
  for (let q = x0; q < x1; q++) { while (z[n + 1] < q) n++; const o = v[n], e = (q - o) * (q - o) + R[o]; if (e >= lim) out[y0 + q] = far; else { const c = 128.5 + k * Math.sqrt(e); out[y0 + q] = c > 255 ? 255 : c < 0 ? 0 : c; } }
}
/** signed distance of a white shape on black, smoothed, as a texture with one channel (128 = edge, r px = full range). The same numbers as sdf() in fx.js, but
 *  made for this: down the columns the nearest edge is found by counting, and along a row only the stretch between two shapes is looked at */
export function sdfTex(c, r) {
  const w = c.width, h = c.height, p = pixels(c.getContext('2d'), 0, 0, w, h), f = new Float32Array(w * h).fill(1e12), R = new Float64Array(w), lim = (r * 1.02) ** 2, v = new Int32Array(w + 1), z = new Float64Array(w + 2);
  for (const up of [false, true]) { const S = new Int32Array(w), D = new Int32Array(w), E = new Float64Array(w).fill(1e12), a = up ? (h - 1) * w : 0; for (let x = 0; x < w; x++) S[x] = p[a + x] >> 7 & 1; for (let y = 0; y < h; y++) drop(p, f, (up ? h - 1 - y : y) * w, S, D, E, w); }
  for (let y = 0; y < h; y++) {                                          // p takes the result
    const y0 = y * w; R.set(f.subarray(y0, y0 + w));
    for (let x = 0; x < w;) { const s = p[y0 + x] & 128, x0 = x; while (x < w && (p[y0 + x] & 128) === s) x++; const l = x0 ? x0 - 1 : 0, e = x < w ? x + 1 : w; if (x0) R[l] = 0; if (x < w) R[x] = 0; envelope(R, l, e, x0, x, v, z, lim, (s ? 127 : -127) / r, s ? 255 : 0, p, y0); if (x < w) R[x] = f[y0 + x]; }
  }
  const soft = blurRows(p, w, h, 1, 255), o = new Uint8Array(w * h); for (let y = 0; y < h; y++) o.set(soft(y), (h - 1 - y) * w);
  const t = dataTex(o, w, h); t.format = THREE.RedFormat; return t;
}

/* ---------- light: a lattice of lamps on both walls, one lamp in the hand ---------- */
export const U = {
  uCam: { value: v3(0, 0, 0) }, uFront: { value: 1e3 }, uFront0: { value: -3.5 }, uLamp: { value: 1 }, uTime: { value: 0 },
  uHand: { value: v3(0, 0, 0) }, uHandC: { value: v3(0, 0, 0) }, uFog: { value: .021 }, uFogC: { value: v3(.022, .0125, .006) }, uAmb: { value: 1 },
  uWave: { value: 100 }, uCalm: { value: 0 }, uLet: { value: 1 }, uMask: { value: null }, uPlates: { value: null }, uLed: { value: 1 }, uGlow: { value: 1 }, uKey: { value: v3(0, 0, 0) }, uKeyC: { value: v3(0, 0, 0) }, uBrk: { value: 0 }, uPulse: { value: 0 }, uBurn: { value: 0 }, uBurnK: { value: 0 }, uWind: { value: 0 }, uPx: { value: 1 }
};
export const LIGHT = /* glsl */`
uniform vec3 uCam,uHand,uHandC,uKey,uKeyC,uFogC;uniform float uFront,uFront0,uLamp,uTime,uFog,uAmb,uLed,uGlow,uWave,uCalm;
${GLSL.hash}
const float X=${X.toFixed(1)},LZ=${LZ.toFixed(1)},LY=${LY.toFixed(1)};
const vec3 AMB=vec3(1.,.50,.17),PALE=vec3(.80,.70,.56);
vec3 lampC(float z){return mix(AMB,PALE*.62,smoothstep(0.,4.,4.-z-uWave));}
/* the lamps far away step back when the letter stands */
float calm(float z){return mix(1.,.10+.9*smoothstep(24.,4.,-z),uCalm);}
float lampOn(float z,float y){float d=abs(z-uFront0)+abs(y)*.55;float a=uFront-d;return smoothstep(0.,.8,a)*(1.+1.7*exp(-max(a,0.)*.33));}
float ggx(vec3 N,vec3 H,float r){float a=r*r;float n=max(dot(N,H),0.);float d=n*n*(a*a-1.)+1.;return a*a/(3.1416*d*d+1e-4);}
/* albedo, roughness, metalness -> outgoing light */
vec3 oneE(vec3 P,vec3 N,vec3 V,vec3 L0,vec3 C,vec3 alb,float ro,float me,float e){vec3 L=L0-P;float d2=dot(L,L);L*=inversesqrt(d2);float nl=max(dot(N,L),0.);vec3 H=normalize(L+V);vec3 F=mix(vec3(.04),alb,me);F+=(1.-F)*pow(1.-max(dot(H,V),0.),5.);float s=ggx(N,H,ro)*.25/(max(dot(N,V),.12));return C*nl/(d2+e)*(alb*(1.-me)*.318+F*min(s,6.));}
vec3 one(vec3 P,vec3 N,vec3 V,vec3 L0,vec3 C,vec3 alb,float ro,float me){return oneE(P,N,V,L0,C,alb,ro,me,.25);}
vec3 lamps(vec3 P,vec3 N,vec3 V,vec3 alb,float ro,float me){if(uLamp<=0.)return vec3(0.);
  vec3 c=vec3(0.);float s=P.x<0.?-1.:1.;float zi=floor(P.z/LZ),yi=floor((P.y+.6)/LY);
  float wy=(P.y+.6)/LY-yi,wz=P.z/LZ-zi;
  for(int a=0;a<2;a++)for(int b=0;b<2;b++){float z=(zi+float(a))*LZ,y=(yi+float(b))*LY-.6;float w=(a==0?1.-wz:wz)*(b==0?1.-wy:wy);w=smoothstep(0.,.35,w)+w*.4;float fl=.92+.08*sin(uTime*(3.+hash2(vec2(z,y+s))*3.)+z*3.+y);
    float on=lampOn(z,y)*fl;if(on>0.){c+=one(P,N,V,vec3(s*(X-.62),y,z),lampC(z)*(13.*w*on*calm(z)),alb,ro,me);}}
  float zc=floor(P.z/LZ+.5)*LZ,yc=floor((P.y+.6)/LY+.5)*LY-.6;float wz2=1.-abs(P.z-zc)/LZ*2.,wy2=1.-abs(P.y-yc)/LY*2.;
  c+=one(P,N,V,vec3(-s*(X-.6),yc,zc),lampC(zc)*(26.*(.35+.65*wz2*wy2)*lampOn(zc,yc)*calm(zc)),alb,ro,me);
  return c*uLamp;}
vec3 shade(vec3 P,vec3 N,vec3 V,vec3 alb,float ro,float me){
  vec3 c=lamps(P,N,V,alb,ro,me);
  if(uHandC.x>0.)c+=oneE(P,N,V,uHand,uHandC,alb,ro,me,.0006);
  if(uKeyC.x>0.)c+=oneE(P,N,V,uKey,uKeyC,alb,ro,me,.0006);
  float on=lampOn(P.z,P.y)*uLamp*calm(P.z);c+=alb*lampC(P.z)*(.028+.03*max(N.y*.5+.5,0.))*on*uAmb;return c;}
vec3 fog(vec3 c,vec3 P){float d=length(P-uCam);float f=exp(-d*uFog-d*d*uFog*uFog*.22);float on=lampOn(P.z,P.y);return c*f+uFogC*(1.-f)*(.12+min(on,1.6)*uLamp*calm(P.z))*lampC(P.z)*vec3(1.,1.9,4.5);}
`;
/* the letter as seen from the one right place: a stencil that light falls through */
const STEN = /* glsl */`uniform sampler2D uMask;uniform float uBrk,uPulse;
float inLetter(vec3 c){if(c.z>-3.)return 0.;vec2 q=c.xy/(-c.z)*${(1 / TAN).toFixed(4)};q=(q-vec2(0.,${LV}))/${LS}*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return textureLod(uMask,q,0.).r;}
float pulse(vec3 c){float r=length(c.xy/(-c.z)*${(1 / TAN).toFixed(4)}-vec2(0.,${LV}));return 1.+uPulse*(1.5-.7*r);}`;
const FLIP = /* glsl */`
uniform float uWave,uLet,uTime;${STEN}
/* x: half turns, y: is it part of the letter, z: how much it is turning now */
vec3 flips(vec3 c,vec3 id){float h=hash2(id.xy+id.z*17.3),d=-c.z+4.;
  float a=clamp((d-uWave-h*(1.+.10*d)-abs(c.y)*.12)/(2.6+.10*d),0.,1.);float e=a*a*(3.-2.*a);e+=sin(a*3.1416)*(.12)*(a);
  float q=fract(uTime*.011+hash2(id.yx*1.9+id.z)*1.)/.018;if(q<1.&&a>=1.&&d>3.){q=q*q*(3.-2.*q);e+=2.*q;a=max(q*(1.-q)*2.,0.);}
  float L=step(.40,inLetter(c));float r=length(c.xy/(-c.z-.001));float b=clamp((uLet*2.2-r*1.6-h*.35)/.5,0.,1.);b=b*b*(3.-2.*b);
  return vec3(e+L*b,L,max(sin(min(a,1.)*3.1416),L*sin(b*3.1416)));}
`;
const plateVert = /* glsl */`
${GLSL.hash}
${FLIP}
attribute vec3 iCell;varying vec3 vP,vN,vT,vB;varying vec2 vUv;varying vec4 vI;varying float vFace,vTurn;
void main(){
  float s=iCell.x;vec3 c;vec3 fr,rt;  // centre, front normal, right (as seen from the front)
  if(abs(s)<1.5){c=vec3(s*X,iCell.y*CH,iCell.z*CW);fr=vec3(-s,0.,0.);rt=vec3(0.,0.,s);}else{c=vec3((iCell.y+.5)*CW,FLOOR,iCell.z*CH);fr=vec3(0.,1.,0.);rt=vec3(1.,0.,0.);}
  vec3 up=cross(fr,rt);vec3 f=flips(c,vec3(iCell.yz,s));float bk=uBrk*f.y*smoothstep(0.,.8,f.x-1.);float r1=hash2(iCell.zy*2.3+s*5.),r3=hash2(iCell.yz*3.1+s*7.);float a=f.x*3.14159265*s+bk*(r1-.5)*5.;float ca=cos(a),sa=sin(a);
  float h=hash2(iCell.yz*1.37+s*9.),h2x=hash2(iCell.zy*4.7+s*2.);
  vec3 p=position;p.z+=(h-.5)*.035;vec3 r2=rt*ca-fr*sa,f2=fr*ca+rt*sa;
  vec3 w=c+r2*p.x+up*p.y+f2*p.z+fr*f.z*.07+bk*(fr*(.25+2.3*r1*r1)*(1.+.02*max(-c.z,0.))+up*(r3-.5)*1.5+rt*(h2x-.5)*1.6);
  vP=w;vN=r2*normal.x+up*normal.y+f2*normal.z;vT=r2;vB=up;vUv=uv;vFace=abs(normal.z)>.5?(normal.z>0.?1.:-1.):(position.z>0.?.5:-.5);
  vI=vec4(hash2(iCell.zy+s*3.),h,f.y,f.x);vTurn=f.z;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
`.replace(/\bCH\b/g, CH.toFixed(3)).replace(/\bCW\b/g, CW.toFixed(3)).replace(/\bFLOOR\b/g, FLOOR.toFixed(2)).replace('void main', `const float X=${X.toFixed(1)};\nvoid main`);
export const SURF = /* glsl */`
uniform sampler2DArray uPlates;
/* one plate face: wood (kind 1) or machine (kind -1) */
void face(vec2 uv,float kind,vec4 I,float dist,out vec3 nt,out vec3 alb,out float ro,out float me,out vec3 em){
  float lay=kind>0.?floor(I.x*7.99):8.+floor(I.y*7.99);vec4 t=texture(uPlates,vec3(uv,lay));vec2 n=t.xy*2.-1.;nt=vec3(n,sqrt(max(1.-dot(n,n),.05)));em=vec3(0.);
  if(kind>0.){vec3 w=mix(vec3(.17,.066,.024),vec3(.50,.235,.095),I.x*.75+.12);alb=w*(.25+1.5*t.z);alb=mix(alb,alb*vec3(.5,.42,.38),t.w*.55);ro=.48-.12*t.w;me=0.;}
  else{alb=mix(vec3(.18,.165,.15),vec3(.25,.25,.255),I.y)*(.18+1.05*t.z);ro=.34+.16*I.x;me=.86;float b=hash2(floor(uv*vec2(34.,17.))+I.xy*91.);float bl=.55+.45*sin(uTime*(.7+b*2.2)+b*40.);
    vec3 lc=b<.68?vec3(1.,.42,.09):vec3(1.,.8,.5);em=lc*t.w*uLed*(b<.86?1.:.12)*mix(5.5,2.2,step(.4,b))*(.35+.65*bl);}}
`;
const plateFrag = /* glsl */`
precision highp float;precision highp sampler2DArray;
${LIGHT}${STEN}uniform float uLet;float uLet2(){return smoothstep(0.,.6,uLet);}
${SURF}
varying vec3 vP,vN,vT,vB;varying vec2 vUv;varying vec4 vI;varying float vFace,vTurn;
void main(){
  vec3 V=normalize(uCam-vP);vec3 N=normalize(vN);float dist=length(uCam-vP);vec3 nt,alb,em;float ro,me;float fk=vFace;
#ifdef FLAT
  fk=gl_FrontFacing?1.:-1.;if(fk<0.)N=-N;
#endif
  if(abs(fk)>.9){vec2 uv=vUv;
#ifdef FLAT
    if(fk<0.)uv.x=1.-uv.x;
#endif
    face(uv,fk,vI,dist,nt,alb,ro,me,em);vec3 T=normalize(vT)*sign(fk);N=normalize(T*nt.x+normalize(vB)*nt.y+N*nt.z);
  }else{em=vec3(0.);if(fk>0.){alb=mix(vec3(.13,.05,.02),vec3(.34,.15,.06),vI.x);ro=.5;me=0.;}else{alb=vec3(.16);ro=.4;me=.8;}}
  if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
  vec3 c=shade(vP,N,V,alb,ro,me)+em*exp(-dist*.012);
  c+=(alb+.08)*AMB*vTurn*.9*exp(-dist*.02)*max(dot(N,V),0.);
  float L=vI.z*clamp(vI.w-1.,0.,1.);float me2=fk<0.?1.:0.;
  float lk=uLet2(),st=smoothstep(.455,.53,inLetter(vP)),cr=lk*(1.-smoothstep(0.,.45,uBrk));
  c*=mix(1.,mix(.24,1.,exp(-max(dist-5.5,0.)*.16)),me2*lk);c*=mix(1.,mix(.05,1.,st),(1.-me2)*cr*L);
  L*=mix(1.,st,cr);if(fk<0.)c+=(vec3(.055,.030,.012)+alb*vec3(.9,.42,.13))*st*cr*uGlow*(1.+.05*dist)*pulse(vP);
  if(fk>0.)c+=alb*AMB*L*uGlow*pulse(vP)*(1.12+.085*dist)*(.5+.8*vI.y)*(1.+.13*sin(uTime*.9+vP.z*.25+vP.y*.3))*(.55+.9*max(dot(N,normalize(vec3(-sign(vP.x)*.35,.75,.5))),0.));
  gl_FragColor=vec4(fog(c,mix(vP,uCam,.72*L*step(0.,fk))),1.);}
`;
export const boxGeo = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); return g; };
const inst = (base, cells) => { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, base.attributes[k]); g.setAttribute('iCell', new THREE.InstancedBufferAttribute(new Float32Array(cells), 3)); g.instanceCount = cells.length / 3; return g; };
export const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...(o.uniforms || {}) }, defines: o.defines || {}, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, blending: o.blending ?? THREE.NormalBlending });

/** cut = false: the carved letter is not on this page, its distance field is left out (the same with paint below) */
export function canyon(scene, cut = true) {
  const G = new THREE.Group(), near = [], far = []; let n = 0;
  for (let cz = 8; cz > -150; cz--) {                                   // front to back: hidden parts are not shaded
    const d = 5 - cz * CW, R = Math.ceil((d * .5 + 2.6) / CH);
    for (let r = -Math.min(R, 33); r <= R; r++) for (const s of [-1, 1]) { if (cz === -5 && r === 0 && s === -1) continue; (d < 30 ? near : far).push(s, r, cz); n++; }
  }
  for (let cz = -58; cz > -260; cz--) for (let x = -6; x < 6; x++) { far.push(2, x, cz); n++; }
  const a = new THREE.Mesh(inst(boxGeo(PW, PH, PT), near), mat(plateVert, plateFrag)), b = new THREE.Mesh(inst(new THREE.PlaneGeometry(PW, PH), far), mat(plateVert, plateFrag, { side: THREE.DoubleSide, defines: { FLAT: 1 } }));
  a.frustumCulled = b.frustumCulled = false; G.add(a, b); G.userData.count = n;
  // shelves, posts, the dark behind the plates
  const box = [], add = (x, y, z, w, h, d, k) => box.push([x, y, z, w, h, d, k]);
  for (const s of [-1, 1]) {
    for (let r = -34; r < 150; r++) { const y = (r + .5) * CH, dn = Math.max(0, (Math.abs(y) - 2.8) / .5 - 6); add(s * (X + .1), y, 6 - (dn + 118) / 2 - 1, .34, .035, 118 - dn, 0); }
    for (let i = 0; i > -16; i--) { const z = i * LZ - CW / 2 + .0; add(s * (X - .06), 14, z, .44, 60, .16, 1); }
    add(s * (X + .3), 18, -50, .1, 70, 118, 2);
  }
  add(0, FLOOR - .1, -60, 9, .05, 120, 2); add(0, 46, -104, 8.4, 122, .1, 3);
  const bg = new THREE.InstancedBufferGeometry(), b0 = new THREE.BoxGeometry(1, 1, 1); bg.index = b0.index; bg.setAttribute('position', b0.attributes.position); bg.setAttribute('normal', b0.attributes.normal);
  bg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(box.flatMap(q => q.slice(0, 3))), 3)); bg.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(box.flatMap(q => q.slice(3))), 4)); bg.instanceCount = box.length;
  const bm = new THREE.Mesh(bg, mat(`attribute vec3 iP;attribute vec4 iS;varying vec3 vP,vN;varying float vK;void main(){vP=iP+position*iS.xyz;vN=normal;vK=iS.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `precision highp float;${LIGHT}${GLSL.noise}${STEN}uniform float uLet;varying vec3 vP,vN;varying float vK;float inL(vec3 c){return smoothstep(.455,.53,inLetter(c));}void main(){float lk=smoothstep(.3,1.,uLet)*(1.-.8*smoothstep(0.,.5,uBrk)),L=0.;vec3 V=normalize(uCam-vP);vec3 N=normalize(vN);vec3 a=vec3(.16,.066,.028);float ro=.45;
    if(vK>.5&&vK<1.5){float g=vnoise(vec2(dot(vP,vec3(1.,0.,1.))*22.,vP.y*.9))*.6+vnoise(vec2(dot(vP,vec3(1.,0.,1.))*70.,vP.y*3.))*.4;a*=.55+.9*g;N=normalize(N+vec3(0.,0.,1.)*(g-.5)*.25);}if(vK>1.5)a*=.12;
    if(vK<1.5){L=inL(vP)*lk;a*=mix(1.,mix(.10,.9,L),lk);}
    if(vK>2.5){vec2 q=vec2(vP.x/.35,vP.y/.4);vec2 id=floor(q),f=fract(q);L=inL(vP)*lk;float h=hash2(id);float e=step(.08,f.x)*step(.1,f.y);a=mix(vec3(.05),vec3(.34,.15,.06)*(.7+.6*h),max(L,1.-lk))*e;}
    vec3 c=shade(vP,N,V,a,ro,0.);c+=a*AMB*L*uGlow*pulse(vP)*(vK>2.5?4.6:1.3);gl_FragColor=vec4(fog(c,mix(vP,uCam,.72*L)),1.);}`)); bm.frustumCulled = false; G.add(bm);
  lamps(G); G.add(heroPlate(cut));
  scene.add(G); return G;
}
/* lamps: a paper box in a wooden frame, hung on every post */
function lamps(G) {
  const it = []; for (let i = 0; i > -15; i--) for (const s of [-1, 1]) { const z = i * LZ, d = 5 - z, m = Math.ceil((d * .5 + 2) / LY); for (let j = -Math.min(m, 2); j <= m; j++) it.push(s * (X - .55), j * LY - .6, z); }
  const mk = (geo) => { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k]); g.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(it), 3)); g.instanceCount = it.length / 3; return g; };
  const a = new THREE.Mesh(mk(new THREE.BoxGeometry(.24, .36, .24)), mat(`attribute vec3 iP;varying vec3 vP,vN,vC;varying vec2 vUv;void main(){vec3 p=position;p.xz*=1.-.18*step(position.y,0.);vP=iP+p;vC=iP;vN=normal;vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `precision highp float;${LIGHT}varying vec3 vP,vN,vC;varying vec2 vUv;void main(){vec2 q=abs(vUv-.5)*2.;float on=lampOn(vC.z,vC.y)*uLamp*mix(1.,.10,uCalm*step(vC.z,-10.));float fr=max(step(.84,q.x),step(.9,q.y));fr=max(fr,(1.-smoothstep(.03,.06,abs(vUv.x-.5)))*.9);
    vec2 g=(vUv-vec2(.5,.36))*vec2(1.,1.35);float gl=exp(-dot(g,g)*5.);float fl=.93+.07*sin(uTime*5.+vC.z*3.+vC.y);vec3 paper=mix(vec3(1.),lampC(vC.z)/AMB,.8)*vec3(1.,.55,.2)*(.55+3.6*gl)*on*fl;if(abs(vN.y)>.5){paper=vN.y>0.?vec3(.02):AMB*1.6*on;fr=0.;}
    vec3 c=mix(paper,vec3(.035,.014,.006)*(1.+on),fr);gl_FragColor=vec4(fog(c+vec3(.01,.005,.002),mix(vP,uCam,.35)),1.);}`));
  const h = new THREE.Mesh(mk(new THREE.PlaneGeometry(1, 1)), mat(`attribute vec3 iP;varying vec2 vUv;varying vec3 vC;void main(){vUv=uv;vC=iP;vec4 m=viewMatrix*vec4(iP,1.);m.xy+=position.xy*3.4;m.z+=.5;gl_Position=projectionMatrix*m;}`,
    `precision highp float;${LIGHT}varying vec2 vUv;varying vec3 vC;void main(){vec2 q=vUv-.5;float r=length(q)*2.;if(r>1.)discard;float on=lampOn(vC.z,vC.y)*uLamp*mix(1.,.12,uCalm*step(vC.z,-10.));float d=length(uCam-vC);gl_FragColor=vec4(lampC(vC.z)*calm(vC.z)*(.075*pow(1.-r,2.6)+.10*exp(-r*r*60.))*on*smoothstep(1.5,5.,d)*exp(-d*.04),1.);}`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  { const R = seeded(9), q = []; for (let i = 0; i < 900; i++) q.push(R() * 6.4 - 3.2, R() * 12 - 6, R(), R()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2700), 3)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array(q), 4));
    const m = mat(`${LIGHT}attribute vec4 q;uniform float uWind,uPx;varying vec3 vC;void main(){float z=2.-fract(q.z+uTime*.004-uWind*(.6+q.w*.8))*34.;vec3 p=vec3(q.x+sin(uTime*.2+q.w*40.)*.25,q.y+sin(uTime*.13+q.z*50.)*.3,z);p.x*=1.-.0*z;float d=length(p-uCam);vC=lampC(z)*lampOn(z,p.y)*uLamp*smoothstep(.6,2.2,d)*exp(-d*.05)*(.5+.5*sin(uTime*.7+q.w*60.));vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(1.+q.w)*7./max(-m.z,.5);}`,
      'varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,0.,length(p));gl_FragColor=vec4(vC*a*a*.55,1.);}', { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uWind: U.uWind, uPx: U.uPx } }); const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 6; G.add(P); }
  a.frustumCulled = h.frustumCulled = false; h.renderOrder = 5; G.add(a, h); G.userData.halo = h;
}
/* the one plate that carries the letter: distance field, cut like a V, so that the camera can stand inside a stroke */
export const HERO = v3(-X, 0, -5 * CW);
function heroPlate(cut) {
  const m = new THREE.Mesh(boxGeo(PW, PH, PT), mat(`varying vec3 vP,vN;varying vec2 vUv;varying float vF;uniform float uWave;void main(){vUv=uv;vF=normal.z;float a=smoothstep(1.,3.5,7.5-uWave)*3.14159;float c=cos(a),s=sin(a);vec3 p=position,n=normal;p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);n=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);vP=(modelMatrix*vec4(p,1.)).xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `precision highp float;precision highp sampler2DArray;${LIGHT}${GLSL.noise}${SURF}uniform sampler2D uGak;uniform float uBurn,uBurnK;varying vec3 vP,vN;varying vec2 vUv;varying float vF;
    float sd(vec2 u){vec2 q=(u-.5)*vec2(${(PW / .31).toFixed(4)},${(PH / .31).toFixed(4)})+.5;return (texture2D(uGak,q).r*255.-128.)/127.;}
    float hgt(vec2 u){float s=sd(u);vec2 w=u*vec2(${PW},${PH});float cut=smoothstep(-.015,.0,s)*.0035+clamp(s,0.,.34)*.042;float gr=vnoise(vec2(w.x*70.+vnoise(w*22.)*1.6,w.y*900.));float gr2=vnoise(vec2(w.x*300.,w.y*3200.));float ch=vnoise(vec2(dot(w,vec2(.7,.7))*900.,dot(w,vec2(.7,-.7))*150.));float in_=smoothstep(0.,.02,s);
      return -cut+(gr*.00042+gr2*.00012)*(1.-in_*.6)+ch*.00055*in_+vnoise(w*30.)*.0009;}
    /* the light is worked out once, for whichever face it is: Windows needs long to translate it */
    void main(){vec3 V=normalize(uCam-vP);vec3 N=normalize(vN);vec3 a=vec3(.25,.1,.04),em=vec3(0.);float ro=.5,me=0.,s=0.,g=0.;vec2 w=vec2(${PW},${PH}),q=vUv*w;
    if(vF>.5){float e=max(length(uCam-vP)*.0011,.00012);float h0=hgt(vUv),hx=hgt(vUv+vec2(e,0.)/w),hy=hgt(vUv+vec2(0.,e)/w);vec3 T=normalize(vec3(0.,0.,-1.)),B=vec3(0.,1.,0.);
      N=normalize(N-T*(hx-h0)/e-B*(hy-h0)/e);s=sd(vUv);g=vnoise(vec2(q.x*70.+vnoise(q*22.)*1.6,q.y*900.));float g3=vnoise(vec2(q.x*40.,q.y*260.));a=mix(vec3(.20,.075,.026),vec3(.52,.25,.10),g*.5+g3*.5);a=mix(a,a*vec3(.62,.5,.42)*(1.-.5*smoothstep(0.,.35,s)),smoothstep(-.01,.03,s));
      vec2 b=abs(vUv-.5)*2.;a*=1.-.5*smoothstep(.96,1.,max(b.x,b.y));ro=.42;}
    else if(vF<-.5){vec3 nt;face(vec2(1.-vUv.x,vUv.y),-1.,vec4(.4,.1,0.,0.),1.,nt,a,ro,me,em);}
    vec3 c=shade(vP,N,V,a,ro,me)+em;
    if(vF>.5){c+=a*uHandC*.35*exp(-max(length(uCam-vP)-.9,0.)*1.6);
      vec3 Lh=uHand-vP;float gz=max(dot(normalize(vN),normalize(Lh)),0.);c*=mix(1.,smoothstep(.0,.22,gz+.24-s*1.2),smoothstep(0.,.05,s)*step(.001,uHandC.x));
      float fd=length((vUv-vec2(.5,.5))*w-vec2(-.13,.13))/.36+(vnoise(q*60.)-.5)*.10;float fr=smoothstep(0.,.10,uBurn-fd),ln=exp(-abs(uBurn-fd-.05)*22.)*step(uBurn,1.35);float eb=.72+.28*vnoise(q*90.+vec2(0.,-uTime*1.4));float in_=smoothstep(-.01,.045,s);
      c+=uBurnK*(in_*(fr*(mix(vec3(.62,.17,.022),vec3(1.25,.56,.13),smoothstep(.02,.30,s))*(.62+.75*max(dot(N,normalize(vec3(.55,.65,-.45))),0.))*eb*(.75+.5*g))+ln*vec3(2.2,1.0,.32))+fr*vec3(1.,.36,.07)*.16*exp(-max(-s,0.)*7.)*(1.-in_)*a*6.);}
    gl_FragColor=vec4(fog(c,vP),1.);}`, { uniforms: { uGak: { value: cut ? sdfTex(gakCanvas(768, .94, 0), 48) : null } } }));
  m.position.copy(HERO); m.rotation.y = Math.PI / 2; m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.frustumCulled = false; return m;
}

/* two boards, one of wood and one of steel, with the title cut into them; they swing out like the leaves of a gate */
export function boards(scene, paint = true) {
  const W0 = .86, H0 = 4.3, w = 320, h = 1600, out = [];
  const board = (txt, k) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round'; g.font = '700 214px Title'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let y = k ? 150 : 172; for (const ch of txt) { if (ch === ' ') { y += k ? 84 : 112; continue; } if (ch === ',') { g.fillText(ch, w / 2 + 82, y - 176); continue; } g.fillText(ch, w / 2, y); g.strokeText(ch, w / 2, y); y += k ? 196 : 272; }
    const p = pixels(g, 0, 0, w, h), sA = blurRows(p, w, h, 1), sB = blurRows(p, w, h, 4), R = seeded(5 + k), nG = noiseRows(w, h, R, k ? 200 : 3, k ? 1.3 : 160), n2 = noiseRows(w, h, R, k ? 90 : 14, k ? 90 : 300), gk = k ? .10 : .30, o = new Uint8Array(w * h * 4);
    relief(w, h, 1.1, o, 0, (y, H, tone, mask) => {
      const a = sA(y), b = sB(y), gr = nG(y), g2 = n2(y), ey = y < h - 1 - y ? y : h - 1 - y;
      for (let x = 0; x < w; x++) { let e = x < w - 1 - x ? x : w - 1 - x; if (ey < e) e = ey; const q = a[x], v = gr[x]; H[x] = -(q * 1.6 + b[x] * 4.5) + v * gk * (1 - q) + (e < 9 ? e : 9) * .35 - (e > 22 && e < 27 ? .8 : 0); tone[x] = .35 + .4 * v + .3 * (g2[x] - .5); mask[x] = q; }
    });
    return dataTex(o, w, h, { mip: true, aniso: 4 });
  };
  ['지키던 집이,', '만드는 집이 됐다'].forEach((txt, k) => {
    const mt = mat(`varying vec3 vP,vN,vT;varying vec2 vUv;varying float vF;void main(){vUv=uv;vF=normal.z;vP=(modelMatrix*vec4(position,1.)).xyz;vN=mat3(modelMatrix)*normal;vT=mat3(modelMatrix)*vec3(1.,0.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      `precision highp float;${LIGHT}uniform sampler2D t;uniform float cut,kind;varying vec3 vP,vN,vT;varying vec2 vUv;varying float vF;void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);vec4 q=texture2D(t,vUv);float y=1.-vUv.y;float c1=smoothstep(y-.05,y+.01,cut*1.08);float hot=exp(-abs(cut*1.08-y-.02)*26.)*(1.-smoothstep(.96,1.,cut));vec3 al=mix(vec3(.10,.038,.016),vec3(.115,.115,.12),kind)*(.4+1.3*q.z);float ro=mix(.38,.30,kind),me=kind*.85;float m=q.w*c1;vec2 n0=q.xy*2.-1.;float cutw=clamp(dot(n0,vec2(-sign(vP.x)*.55,.8))*1.5,-1.,1.);
      if(vF>.5){vec2 n=(q.xy*2.-1.)*mix(.25,1.,c1);N=normalize(normalize(vT)*n.x+vec3(0.,n.y,0.)+N*sqrt(max(1.-dot(n,n),.05)));al=mix(al,mix(vec3(.95,.62,.24),vec3(.9),kind),m);me=mix(me,mix(.55,0.,kind),m);ro=mix(ro,.42,m);}
      vec3 c=shade(vP,N,V,al,ro,me);vec3 L1=normalize(vec3(-sign(vP.x)*.8,.75,.42));float nl=max(dot(N,L1),0.);
      if(vF>.5){c+=al*mix(AMB,PALE,kind*.6)*(.10+.30*nl)*(1.-m*.0);c+=m*mix(vec3(1.,.56,.2)*(.62-.42*cutw),vec3(1.,.82,.56)*(.95-.55*cutw),kind);c*=1.-.5*c1*max(cutw,0.)*(1.-m);c+=m*hot*vec3(4.,1.9,.6)+hot*vec3(.25,.1,.03);}
      gl_FragColor=vec4(c,1.);}`, { uniforms: { t: { value: paint ? board(txt, k) : null }, cut: { value: 1 }, kind: { value: k } } });
    const geo = boxGeo(W0, H0, .09); geo.translate(k ? -W0 / 2 : W0 / 2, 0, 0);              // hinge on the outer edge
    const me = new THREE.Mesh(geo, mt); me.position.set((k ? 1 : -1) * 3.74, 0, -5); me.frustumCulled = false; scene.add(me); out.push(me);
  });
  return out;
}
