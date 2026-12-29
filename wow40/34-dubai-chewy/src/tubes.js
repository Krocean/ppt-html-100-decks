/* Sticky threads. Everything that hangs, stretches or drips is a tube whose centre line and thickness are given anew for every picture. */
import * as THREE from 'three';
const RING = {}; const ring = m => RING[m] || (RING[m] = (() => { const c = new Float32Array(m), s = new Float32Array(m); for (let j = 0; j < m; j++) { c[j] = Math.cos(j / m * 6.283185307); s[j] = Math.sin(j / m * 6.283185307); } return { c, s }; })());
/* the threads tremble in the vertex shader, so a thread that has come to rest costs nothing: aA = how far it swings to the side, up and down, and when; its thickness. uv = the way along it and once round it */
export const SWING = 'float sw1=sin(uTime*.9+aA.z);transformed+=vec3(aA.x*sw1,aA.y*sw1,aA.y*2.*sin(uTime*.7+aA.z));';
export class Tubes {
  constructor(maxV, maxI, mat, depth) {
    this.p = new Float32Array(maxV * 3); this.n = new Float32Array(maxV * 3); this.i = new Uint32Array(maxI); this.u = new Float32Array(maxV * 2); this.w = new Float32Array(maxV * 4);
    const g = this.g = new THREE.BufferGeometry(), at = (n, a, k) => { const b = new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
    this.live = [[at('position', this.p, 3), 3], [at('normal', this.n, 3), 3], [at('aA', this.w, 4), 4]]; this.calm = [at('uv', this.u, 2), 2]; g.setIndex(this.ai = new THREE.BufferAttribute(this.i, 1).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(g, mat); if (depth) this.mesh.customDepthMaterial = depth; this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.v = this.k = this.c = 0; this.sig = []; this.new = false; this.key = null;
  }
  /** nothing has moved since the last picture */
  same(key) { if (key === this.key) { this.mesh.visible = this.k > 0; return true; } this.key = key; return false; }
  begin() { this.v = this.k = this.c = 0; this.new = false; }
  /** pts: flat xyzr array of n points, m sides; sx, sy, ph: how it swings (sy = null: the swing grows towards the end; an array: point by point); ul: length of the pattern along it */
  add(a, n, m = 8, ul = 1, sx = 0, sy = 0, ph = 0, shape = 0) {
    const p = this.p, N = this.n, I = this.i, W = this.w, v0 = this.v; if ((v0 + n * m) * 3 > p.length || this.k + (n - 1) * m * 6 > I.length) { if (!this.full) { this.full = true; console.error('Tubes: no room left, a thread is missing'); } return; }
    const T = ring(m), tc = T.c, ts = T.s; let v = v0 * 3, w = v0 * 4;
    for (let i = 0; i < n; i++) {
      const i0 = i ? (i - 1) * 4 : 0, i1 = (i < n - 1 ? i + 1 : i) * 4, c = i * 4, X = a[c], Y = a[c + 1], Z = a[c + 2], r = a[c + 3];
      let tx = a[i1] - a[i0], ty = a[i1 + 1] - a[i0 + 1], tz = a[i1 + 2] - a[i0 + 2]; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1e-6; tx /= tl; ty /= tl; tz /= tl;
      const dr = Math.max(-3, Math.min(3, (a[i1 + 3] - a[i0 + 3]) / tl));                 // slope of the thickness bends the normal
      let ux = ty, uy = -tx; const l2 = Math.sqrt(ux * ux + uy * uy); if (l2 < 1e-3) { ux = 1; uy = 0; } else { ux /= l2; uy /= l2; }   // across, in the picture plane
      const wx = uy * tz, wy = -ux * tz, wz = ux * ty - uy * tx, q = 1 / Math.sqrt(1 + dr * dr), dx = tx * dr, dy = ty * dr, dz = tz * dr, s = i / (n - 1), h = shape === 1 ? 4 * s * (1 - s) : shape === 2 ? s : 1, ax = sx * h, ay = sy * h, az = shape ? ph + s * 2 : ph + X * 1.1;
      for (let j = 0; j < m; j++, v += 3, w += 4) {
        const cs = tc[j], sn = ts[j], nx = ux * cs + wx * sn, ny = uy * cs + wy * sn, nz = wz * sn;
        p[v] = X + nx * r; p[v + 1] = Y + ny * r; p[v + 2] = Z + nz * r; N[v] = (nx - dx) * q; N[v + 1] = (ny - dy) * q; N[v + 2] = (nz - dz) * q; W[w] = ax; W[w + 1] = ay; W[w + 2] = az; W[w + 3] = r;
      }
    }
    const c = this.c++, ua = ul.length ? ul : null, sg = n * 64 + m + (ua ? 7e9 : ul * 1e7) + ph * 1e4; let k = this.k;
    if (this.new || this.sig[c] !== sg) { this.new = true; this.sig[c] = sg; const U = this.u; let q = v0 * 2; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++, q += 2) { U[q] = ua ? ua[i] : i / (n - 1) * ul; U[q + 1] = j / m; }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const A = v0 + i * m + j, B = v0 + i * m + (j + 1) % m, D = A + m, E = B + m; I[k++] = A; I[k++] = D; I[k++] = B; I[k++] = B; I[k++] = D; I[k++] = E; } } else k += (n - 1) * m * 6;
    this.k = k; this.v = v0 + n * m;
  }
  end() {
    const up = (b, n) => { b.clearUpdateRanges(); b.addUpdateRange(0, n); b.needsUpdate = true; };
    for (const [b, z] of this.live) up(b, this.v * z); if (this.new) { up(this.calm[0], this.v * this.calm[1]); up(this.ai, this.k); } this.sig.length = this.c; this.g.setDrawRange(0, this.k); this.mesh.visible = this.k > 0;
  }
}
/** a smooth line through the points [x,y,z,r], n samples evenly spread by length (hair-thin joins get fewer) */
export function thread(pts, n) {
  const f = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24; f.push([0, 1, 2, 3].map(q => q === 3 ? b[3] + (c[3] - b[3]) * t * t * (3 - 2 * t) : cr(a[q], b[q], c[q], d[q], t))); } }
  f.push(pts[pts.length - 1].slice());
  const L = [0]; for (let i = 1; i < f.length; i++) L.push(L[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1], f[i][2] - f[i - 1][2]) + 1e-6);
  const out = new Float32Array(n * 4), T = L[L.length - 1]; let j = 0;
  for (let i = 0; i < n; i++) { const s = i / (n - 1) * T; while (j < L.length - 2 && L[j + 1] < s) j++; const t = (s - L[j]) / (L[j + 1] - L[j]); for (let q = 0; q < 4; q++) out[i * 4 + q] = f[j][q] + (f[j + 1][q] - f[j][q]) * Math.min(1, t); }
  return out;
}
