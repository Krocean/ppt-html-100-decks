// "호오이" : one breath written with one wide brush. The brush is a bundle of 120 hairs; every hair has its own pressure and runs dry in its own places.
import * as THREE from 'three';
import { seeded } from './stage.js';
import { HEAD } from './water.js';
export const TW = 2048, TH = 1180;
// strokes: points [x, y, half width], t = when the brush is there (0..1 of the whole breath), dry = how fast the brush runs out
export const STROKES = [
  { t: [.00, .05], dry: .25, p: [[300, 52, 6], [336, 66, 30], [386, 98, 42], [428, 140, 26], [440, 164, 4]] },
  { t: [.06, .14], dry: .8, p: [[120, 262, 5], [150, 246, 44], [250, 222, 33], [390, 204, 28], [512, 196, 40], [574, 204, 30], [610, 226, 3]] },
  { t: [.15, .29], dry: .45, p: [[400, 268, 6], [330, 282, 36], [252, 338, 47], [234, 420, 40], [292, 488, 31], [392, 488, 33], [462, 426, 43], [454, 336, 38], [388, 286, 20], [318, 288, 4]] },
  { t: [.30, .345], dry: .3, p: [[340, 536, 8], [356, 570, 44], [350, 640, 36], [338, 704, 14]] },
  { t: [.35, .47], dry: .95, p: [[20, 778, 5], [58, 752, 56], [180, 738, 47], [350, 728, 41], [520, 710, 46], [640, 686, 50], [724, 640, 24], [788, 556, 9], [838, 452, 7]] },
  { t: [.47, .64], dry: .6, p: [[838, 452, 7], [872, 306, 30], [964, 218, 54], [1082, 196, 60], [1196, 252, 53], [1234, 356, 46], [1180, 458, 40], [1056, 506, 43], [930, 470, 47], [868, 380, 38], [890, 278, 19], [946, 214, 4]] },
  { t: [.65, .695], dry: .3, p: [[1030, 552, 8], [1046, 588, 47], [1038, 652, 38], [1022, 716, 13]] },
  { t: [.70, .80], dry: .95, p: [[716, 794, 5], [756, 766, 58], [890, 746, 48], [1056, 732, 44], [1200, 710, 52], [1290, 678, 42], [1348, 602, 14], [1378, 500, 7]] },
  { t: [.80, .90], dry: .6, p: [[1378, 500, 7], [1408, 366, 30], [1478, 282, 49], [1572, 286, 52], [1632, 378, 45], [1604, 484, 41], [1508, 530, 42], [1420, 480, 40], [1404, 380, 21], [1430, 306, 4]] },
  { t: [.91, 1.0], dry: 1.1, p: [[1796, 26, 7], [1826, 62, 62], [1852, 170, 52], [1850, 340, 45], [1846, 520, 47], [1836, 700, 44], [1816, 860, 35], [1780, 1000, 22], [1722, 1130, 4]] }
];
const cr = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
export function path(p, n = 80) { const out = []; const L = p.length - 1; for (let i = 0; i <= n; i++) { const s = i / n * L, k = Math.min(L - 1, Math.floor(s)), u = s - k, q = j => p[Math.max(0, Math.min(L, j))]; out.push([0, 1, 2].map(m => cr(q(k - 1)[m], q(k)[m], q(k + 1)[m], q(k + 2)[m], u))); } return out; }
/** the whole picture: red = the hairs (dry: how much black still shines through them), green = wide strokes with round ends, one over the other. when: x0, y0, x1, y1, half width, green; the last one lies on top.
 * Row by row and from the top down: a row remembers which dots are done, so every dot is written once instead of a hundred times, and a full row needs nothing more */
function layers(g, im, when, dry, w, h) {
  const n = when.length / 6, W = w + 1, out = new Uint32Array(im.data.buffer), next = new Uint16Array(W), sum = new Float32Array(W), gone = new Float32Array(W), Y0 = new Int32Array(n), Y1 = new Int32Array(n), S = new Float64Array(n * 11);
  for (let k = 0; k < n; k++) { const q = when.length - 6 * k - 6, x0 = when[q] - .5, y0 = when[q + 1] - .5, x1 = when[q + 2] - .5, y1 = when[q + 3] - .5, R = when[q + 4] + .5, dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1e-5;
    Y0[k] = Math.ceil(Math.min(y0, y1) - R); Y1[k] = Math.floor(Math.max(y0, y1) + R); S.set([x0, y0, dx, dy, R, when[q + 5], 1 / (l * l), Math.abs(dy) / l * R, (dy > 0 ? -dx : dx) / l * R, Math.max(0, Math.ceil(Math.min(x0, x1) - R)), Math.min(w - 1, Math.floor(Math.max(x0, x1) + R))], k * 11); }
  const live = new Uint16Array(n), empty = Uint16Array.from({ length: W }, (_, x) => x); let m = 0;   // live: the strokes that touch the next 16 rows
  for (let y = 0; y < h; y++) {
    if (y % 16 === 0) { m = 0; for (let k = 0; k < n; k++) if (Y0[k] < y + 16 && Y1[k] >= y) live[m++] = k; }
    next.set(empty); sum.fill(0); gone.fill(0);   // next: the first dot from here on that is not done; sum, gone: the colour so far, and how much of the dot it covers
    for (let i = 0; i < m; i++) { const k = live[i]; if (y >= Y0[k] && y <= Y1[k] && layer(S, k * 11, y, next, sum, gone)) break; }
    put(out, dry, sum, y * w, w);
  }
  g.putImageData(im, 0, 0);
}
const put = (out, dry, sum, o, w) => { for (let x = 0; x < w; x++, o++) out[o] = 0xff000000 | (sum[x] + .5 | 0) << 8 | 255.5 - 255 * dry[o]; };
const free = (next, x) => { let q = next[x]; while (q !== x) { const t = next[q]; next[x] = t; x = t; q = next[x]; } return x; };   // the way there gets shorter every time
function layer(S, k, y, next, sum, gone) {
  const xb = S[k + 10]; let x = free(next, S[k + 9]); if (x > xb) return x === next.length - 1 && next[free(next, 0)] === x;
  const x0 = S[k], dx = S[k + 2], dy = S[k + 3], R = S[k + 4], c = S[k + 5], li = S[k + 6], nx = S[k + 7], ny = S[k + 8], v0 = y - S[k + 1], v1 = v0 - dy, x1 = x0 + dx, T = R - 1, a0 = v0 * v0, a1 = v1 * v1, p = R * R - a0, q = R * R - a1, p1 = T * T - a0, q1 = T * T - a1;
  let lo = 1e9, hi = -1e9, lo1 = 1e9, hi1 = -1e9; if (p >= 0) { const r = Math.sqrt(p); lo = x0 - r; hi = x0 + r; } if (q >= 0) { const r = Math.sqrt(q); if (x1 - r < lo) lo = x1 - r; if (x1 + r > hi) hi = x1 + r; }   // from lo to hi: the two round ends and the straight sides between them
  if (p1 >= 0) { const r = Math.sqrt(p1); lo1 = x0 - r; hi1 = x0 + r; } if (q1 >= 0) { const r = Math.sqrt(q1); if (x1 - r < lo1) lo1 = x1 - r; if (x1 + r > hi1) hi1 = x1 + r; }   // from lo1 to hi1: the same, one dot further in, where everything is covered
  if (dy > 1e-6 || dy < -1e-6) { let u = (v0 - ny) / dy, v = (v0 + ny) / dy; if (u >= 0 && u <= 1) hi = x0 + nx + dx * u; if (v >= 0 && v <= 1) lo = x0 - nx + dx * v; const f = T / R; u = (v0 - ny * f) / dy; v = (v0 + ny * f) / dy; if (u >= 0 && u <= 1) hi1 = x0 + nx * f + dx * u; if (v >= 0 && v <= 1) lo1 = x0 - nx * f + dx * v; }
  if (x < lo) x = Math.ceil(lo); const end = hi < xb ? Math.floor(hi) : xb, e1 = hi1 < end ? Math.floor(hi1) : end;
  while (x <= end) {
    x = free(next, x); if (x > end) break;
    if (x >= lo1 && x <= e1) { let i = x; while (i <= e1 && next[i] === i) { sum[i] += (1 - gone[i]) * c; next[i] = e1 + 1; i++; } x = i; continue; }
    let u = ((x - x0) * dx + v0 * dy) * li; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = x - x0 - dx * u, ey = v0 - dy * u, d = ex * ex + ey * ey; if (d < R * R) { const v = (1 - gone[x]) * (R - Math.sqrt(d)); sum[x] += v * c; gone[x] += v; }
    x++;
  }
  return false;
}
/** one piece of a hair: a line with round ends, half width r, from x0, y0 on, l long in the direction ux, uy. dry = how much black still shines through (order does not matter) */
function hair(dry, W, h, x0, y0, ux, uy, l, r, al) {
  const x1 = x0 + ux * l, y1 = y0 + uy * l, R = r + .71, xa = Math.max(0, Math.ceil((x0 < x1 ? x0 : x1) - R)), xb = Math.min(W - 1, Math.floor((x0 > x1 ? x0 : x1) + R)), ya = Math.max(0, Math.ceil((y0 < y1 ? y0 : y1) - R)), yb = Math.min(h - 1, Math.floor((y0 > y1 ? y0 : y1) + R));
  const a = Math.abs(ux), b = Math.abs(uy), big = a > b ? a : b, m = (a + b) / 2, k = big - m, two = 2 * a * b, cap = r + .5 - .042 / r;   // how a straight edge cuts a square dot: m, k, two
  const steep = b > .05, sl = steep ? ux / uy : 0, reach = steep ? R / b : 0, keep = 1 - al;
  for (let y = ya; y <= yb; y++) {
    let x = xa, xe = xb; if (steep) { const c = x0 + (y - y0) * sl, p = Math.ceil(c - reach), q = Math.floor(c + reach); if (p > x) x = p; if (q < xe) xe = q; }   // only the dots near the line
    let d = (y - y0) * ux - (x - x0) * uy, s = (y - y0) * uy + (x - x0) * ux; for (let i = y * W + x, ie = y * W + xe; i <= ie; i++, d -= uy, s += ux) {
      const q = d < 0 ? -d : d, t = r - q, e = s < l - s ? s : l - s; if (t >= m && e >= .5) { dry[i] *= keep; continue; }
      if (t <= -m && e >= .5) continue; let c = t >= m ? 1 : t <= -m ? 0 : t > k ? 1 - (m - t) * (m - t) / two : t < -k ? (m + t) * (m + t) / two : .5 + t / big;
      const v = r + q; if (v < m) c -= v > k ? (m - v) * (m - v) / two : .5 - v / big;
      if (e < .5) { const f = e > -.5 ? e + .5 : 0, z = e > -.5 ? (e - .5) / 2 : e; let o = cap - Math.sqrt(z * z + q * q); o = o < 0 ? 0 : o > 1 ? 1 : o; c = c * f + o * (1 - f); }
      if (c > 0) dry[i] *= 1 - al * c;
    }
  }
}
/** the same for the thinnest hairs, one dot wide: step by step along the longer side, the dot shared by two neighbours across */
function thinHair(dry, W, h, x0, y0, ux, uy, l, al) {
  const flat = Math.abs(ux) > Math.abs(uy), v = flat ? ux : uy, end = .3927 * v; let a = (flat ? x0 : y0) + .5, b = (flat ? y0 : x0) + .5; const slope = flat ? uy / ux : ux / uy, a0 = a - end, a1 = a + v * l + end, lo = a0 < a1 ? a0 : a1, hi = a0 < a1 ? a1 : a0, step = flat ? W : 1;
  for (let i = Math.floor(lo); i < hi; i++) { const c = al * ((hi < i + 1 ? hi : i + 1) - (lo > i ? lo : i)), q = b + (i + .5 - a) * slope - .5, j = Math.floor(q), f = q - j; if (i < 0 || j < 0 || (flat ? i >= W || j >= h - 1 : i >= h || j >= W - 1)) continue; const o = flat ? j * W + i : i * W + j; dry[o] *= 1 - c * (1 - f); dry[o + step] *= 1 - c * f; }
}
/** a drop: an ellipse with the half axes a and b, turned to ux, uy; every dot is looked at in 16 places */
function drop(dry, W, h, x0, y0, a, b, ux, uy, al) {
  const R = Math.max(a, b) + 1; for (let y = Math.max(0, Math.ceil(y0 - R)), yb = Math.min(h - 1, Math.floor(y0 + R)); y <= yb; y++) for (let x = Math.max(0, Math.ceil(x0 - R)), xb = Math.min(W - 1, Math.floor(x0 + R)); x <= xb; x++) { let n = 0; for (let k = 0; k < 16; k++) { const dx = x - x0 + (k & 3) * .25 - .375, dy = y - y0 + (k >> 2) * .25 - .375, p = (dx * ux + dy * uy) / a, q = (dy * ux - dx * uy) / b; if (p * p + q * q <= 1) n++; } if (n) dry[y * W + x] *= 1 - al * n / 16; }
}
export function brushCanvas(strokes, w, h, seed = 5, hairs = 150) {
  const rnd = seeded(seed), A = document.createElement('canvas'), g = A.getContext('2d'); A.width = w; A.height = h;
  const im = g.createImageData(w, h), dry = new Float32Array(im.data.buffer).fill(1);   // the picture and what it is made from lie in the same place
  const tab = Float32Array.from({ length: 4096 }, rnd), vn = (x, y) => { const i = x | 0, j = y | 0, f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k), a = i & 63, b = i + 1 & 63, c = (j & 63) << 6, d = (j + 1 & 63) << 6; return (tab[a + c] * (1 - u) + tab[b + c] * u) * (1 - v) + (tab[a + d] * (1 - u) + tab[b + d] * u) * v; };   // x, y >= 0
  strokes = strokes.map(s => ({ ...s, p: s.p.map(([x, y, r]) => [w * .05 + x * .90, h * .07 + y * .86, r * .9]) }));
  const when = []; for (const pad of [460, 330, 230, 150, 90, 40]) for (const s of strokes) { const P = path(s.p, 60); for (let i = 0; i < P.length - 1; i++) when.push(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], Math.max(2, P[i][2]) + pad / 2, Math.round(8 + (s.t[0] + (s.t[1] - s.t[0]) * i / 60) * 247)); }
  strokes.forEach((s, si) => {
    const P = path(s.p, 100), n = P.length, D = [0]; for (let i = 1; i < n; i++) D[i] = D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const L = D[n - 1];
    const Nn = P.map((q, i) => { const m = P[Math.max(0, i - 1)], k = P[Math.min(n - 1, i + 1)], dx = k[0] - m[0], dy = k[1] - m[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const at = new Float64Array(n * 6), worn = new Float64Array(n); P.forEach((q, i) => { at.set([q[0], q[1], Nn[i][0] * q[2], Nn[i][1] * q[2], q[2] * 2 / hairs * 1.7, D[i]], i * 6); worn[i] = s.dry * (.52 * Math.pow(D[i] / L, 1.1) + .16) - .15; });
    for (let k = 0; k < hairs; k++) {
      const o = (k + rnd()) / hairs * 2 - 1, edge = Math.pow(Math.abs(o), 6), thin = .8 + rnd() * 1.5, off = si * 7.3, lead = (rnd() * .5 + Math.abs(Math.sin(k * .7)) * .3) * 26, tail = (1 - rnd() * .5 * s.dry) * L;
      for (let i = 0, j = 0; i < n - 1; i++, j += 6) {
        const d = at[j + 5]; if (d < lead * edge || d > tail) continue; const e = o * (1 + .05 * (vn(k * .3 + off, d / 60) - .5));
        const g = vn(k * .20 + off, d / 170 + off) * .62 + vn(k * .75 + off * 2, d / 60) * .38; let al = (g - worn[i] - edge * .22) / .20; if (al < .04) continue; if (al > 1) al = 1; al *= .62 + .38 * vn(k * .5, d / 25 + 9); if (al < .04) continue; al = Math.round(al * 100) / 100;
        const x0 = at[j] + at[j + 2] * e, y0 = at[j + 1] + at[j + 3] * e, dx = at[j + 6] + at[j + 8] * e - x0, dy = at[j + 7] + at[j + 9] * e - y0, l = Math.sqrt(dx * dx + dy * dy) || 1e-9, wide = at[j + 4] * thin;
        if (wide > 1) hair(dry, w, h, x0 - .5, y0 - .5, dx / l, dy / l, l, wide / 2, al); else thinHair(dry, w, h, x0 - .5, y0 - .5, dx / l, dy / l, l, al);
      }
    }
    for (let k = 0; k < 26 * s.dry; k++) { const i = Math.floor((.3 + .7 * rnd()) * (n - 1)), q = P[i], sd = rnd() < .5 ? -1 : 1, d = q[2] * (1 + Math.pow(rnd(), 2) * 1.5), R = .8 + Math.pow(rnd(), 3) * 7; const al = Math.round((.4 + rnd() * .5) * 100) / 100; drop(dry, w, h, q[0] + Nn[i][0] * d * sd - .5, q[1] + Nn[i][1] * d * sd - .5, R * 1.5, R, Nn[i][1], -Nn[i][0], al); }
  });
  layers(g, im, when, dry, w, h); return A;
}
export function makeBreath(U) {
  const ink = () => { B.ink = null; const tex = new THREE.CanvasTexture(brushCanvas(STROKES, TW, TH)); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = 4; own.tInk.value = tex; };   // the brush: only where the breath is shown
  const own = { tInk: { value: null }, uBox: { value: new THREE.Vector4(0, 0, 1, .5) }, uGo: { value: 1 }, uLoose: { value: 0 }, uAl: { value: 1 }, uSoft: { value: 0 }, uAir: { value: 0 }, uGrow: { value: 1 } };
  const mat = own2 => new THREE.ShaderMaterial({ uniforms: { ...U, ...own2 }, transparent: false, depthTest: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `uniform vec4 uBox;uniform float uAsp,uGrow;varying vec2 vU;void main(){vec2 p=position.xy;vU=p*.5+.5;vec2 q=uBox.xy+p*uBox.zw*uGrow;gl_Position=vec4(q.x/uAsp,q.y,.9999,1.);}`,
    fragmentShader: HEAD + `varying vec2 vU;uniform sampler2D tInk;uniform vec4 uBox;uniform float uGo,uLoose,uAl,uSoft,uAir;
    void main(){ vec2 s=scr(); float sd=lensH(s); vec2 q=s*vec2(.32,.42); 
      vec4 n1=texture(tNoi,q*.55+vec2(-.012,.004)*uT), n2=texture(tNoi,q*1.7+vec2(-.026,-.012)*uT+n1.xy*.12); vec2 w=(n1.xy-.5)*.060+(n2.yx-.5)*.026; 
       bool wet=sd<0.; vec2 uv=vU;
      if(wet){ uv.x+=.0045*sin(s.y*31.+uT*1.1)+.006*sin(s.y*11.-uT*.8); uv.y+=-.012*exp(sd*9.); }
      vec2 a=uv+w*(wet?.10+uLoose:.085+uLoose); float T=texture(tInk,a).g; float gate=smoothstep(uGo+.004,uGo-.028,T); 
      float core=textureLod(tInk,a,uSoft).r*gate, mid=textureLod(tInk,uv+w*(.34+uLoose),3.6+uSoft*.5).r*smoothstep(uGo+.03,uGo-.06,T), far=textureLod(tInk,uv+w*(.9+uLoose)+vec2(0.,.012),5.6).r*smoothstep(uGo+.02,uGo-.12,T);
      float m=max(dot(normalize(uRt*s.x*uTan+uUp*s.y*uTan+uFw),uSun),0.); vec4 o;
      vec3 V=normalize(uRt*s.x*uTan+uUp*s.y*uTan+uFw); 
      if(!wet){ vec2 L=normalize(vec2(uSun.x/max(-uSun.z,.2)/uTan,uSun.y/max(-uSun.z,.2)/uTan)-s+1e-4)*vec2(.5/uBox.z,.5/uBox.w); 
        float hl=textureLod(tInk,a+L*.030,3.2).r-textureLod(tInk,a-L*.030,3.2).r; float vol=textureLod(tInk,a,3.).r;
        float d=core*(.90+.2*n2.x)+(mid*(.10+.26*smoothstep(.40,.64,n2.x))+far*.30*smoothstep(.34,.70,n1.y))*(1.-core*.6); d=clamp(d,0.,1.)*uAl; 
        vec2 wd=vec2(.0125,.0052)*(1.+.8*(n1.x-.5)); float wn=texture(tNoi,vec2(s.x*.34-s.y*.30-uT*.020,s.x*.42+s.y*1.25+uT*.006)).x, st=0.; for(int i=1;i<5;i++){ float k=float(i); st=max(st,textureLod(tInk,a-wd*k*1.35+vec2(0.,-(n2.y-.5)*.012*k),1.6+k*.7+uSoft).r*(1.-k*.19)); } st*=gate*smoothstep(.40,.66,wn); d=max(d,min(st*1.15,.85)*uAl);
        vec3 lo=mix(vec3(.36,.60,.60),uSkyH*.62,.30), hi=vec3(1.02,1.03,.96)+uSunC*(.55*pow(m,14.)+.16*pow(m,3.)); float li=clamp(.62+hl*-.95+(n2.y-.5)*.55+pow(m,30.)*.4,0.,1.); li=mix(li,.80,1.-smoothstep(.0,.5,vol)); vec3 c=mix(lo,hi,smoothstep(.08,.92,li)); o=vec4(c*d,d*.97); }
      else { vec4 b1=texture(tNoi,s*vec2(.62)+vec2(.0,-.018)*uT), b2=texture(tNoi,s*1.45+vec2(.013,-.030)*uT+.3), b3=texture(tNoi,s*3.1+vec2(-.01,-.05)*uT); vec3 R=1.-vec3(b1.w,b2.w,b3.w)*2.; vec3 ring=smoothstep(vec3(0.),vec3(.06),R)*(.30+1.25*exp(-pow((R-.10)*13.,vec3(2.)))+.9*smoothstep(.75,.95,R));
        float dp=-sd; float bub=max(max(ring.x*step(.42,n1.y+.10*mid),ring.y*.9),ring.z*.55), scat=smoothstep(.55,.10,core)*mid; float film=core*(.55+.35*n2.x+.35*texture(tNoi,s*vec2(2.6,.5)+vec2(0.,-.03)*uT).x); 
        float d=min(film*.92+bub*(core*.22+mid*(1.-core)*1.1)+far*.05,1.)*uAl; float hl=textureLod(tInk,a+vec2(.004,.034),2.6).r-textureLod(tInk,a-vec2(.004,.034),2.6).r; vec3 lt=mix(vec3(.80,1.05,.98)+uSkyH*.22,uWat*2.6+vec3(.02),1.-exp(-dp*1.25)); vec3 c=lt*(.66-hl*.42+.34*bub)*(.8+.4*n1.x); o=vec4(c*d,d*.9); }
      gl_FragColor=o; }` });
  const g = new THREE.PlaneGeometry(2, 2), grp = new THREE.Group(), mk = (o, order) => { const m = new THREE.Mesh(g, mat(o)); m.frustumCulled = false; m.renderOrder = 2000 + order; grp.add(m); return { mesh: m, u: o }; };
  const cp = x => { const o = {}; for (const k in x) o[k] = k === 'tInk' ? x[k] : { value: x[k].value && x[k].value.clone ? x[k].value.clone() : x[k].value }; return o; };
  const e2 = mk(cp(own), -903), e1 = mk(cp(own), -902), main = mk(own, -900); const B = { grp, main, echo: [e1, e2], ink }; return B;
}
