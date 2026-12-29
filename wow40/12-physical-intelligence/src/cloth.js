/* a sheet of linen as a grid of points in JS arrays: recordings, folds and blends all write here, then normals and folds' shade are found */
import * as THREE from 'three';
import { CLOTH_VS, CLOTH_FS } from './look.js';
export class Cloth {
  constructor(look, nu, nv, lx, ly, o = {}) {
    this.nu = nu; this.nv = nv; this.lx = lx; this.ly = ly; const N = this.N = nu * nv;
    this.p = new Float32Array(N * 3); this.n = new Float32Array(N * 4); const uv = new Float32Array(N * 2);
    for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k++) { uv[k * 2] = (i / (nu - 1) - .5) * lx; uv[k * 2 + 1] = (j / (nv - 1) - .5) * ly; } this.uv = uv;
    const ix = new Uint32Array((nu - 1) * (nv - 1) * 6); for (let j = 0, q = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; if ((i + j) & 1) { ix[q++] = a; ix[q++] = b; ix[q++] = d; ix[q++] = a; ix[q++] = d; ix[q++] = c; } else { ix[q++] = a; ix[q++] = b; ix[q++] = c; ix[q++] = b; ix[q++] = d; ix[q++] = c; } }
    const g = this.geo = new THREE.BufferGeometry(); this.aP = new THREE.BufferAttribute(this.p, 3); this.aN = new THREE.BufferAttribute(this.n, 4); this.aP.usage = this.aN.usage = THREE.DynamicDrawUsage; g.setAttribute('position', this.aP); g.setAttribute('aN', this.aN); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    this.u = { uA: { value: look.hex('#1C40D8').multiply(new THREE.Vector3(.72, .74, .9)) }, uA2: { value: look.hex('#16298F').multiply(new THREE.Vector3(.8, .8, .8)) }, uFront: { value: -99 }, uGrid: { value: 0 }, uRip: { value: 0 }, uMark2: { value: 0 }, tMark2: { value: null }, uMarkR2: { value: new THREE.Vector4(0, 0, 1, 1) }, uB: { value: look.hex('#101F6E') }, uDens: { value: 1.35 }, uCrum: { value: .16 }, uThin: { value: .8 }, tMark: { value: null }, uMark: { value: 0 }, uPrint: { value: 0 }, uMarkR: { value: new THREE.Vector4(0, 0, 1, 1) }, uMarkC: { value: look.hex('#FBF8F1') }, uCloseup: { value: 0 }, uSize: { value: new THREE.Vector2(lx, ly) }, uHem: { value: .42 }, ...(o.u || {}) };
    let fs = CLOTH_FS; for (const k of ['MARK', 'PRINT', 'OVER']) fs = fs.replace(`/*${k}*/`, (o.glsl && o.glsl[k]) || ''); if (o.glsl && o.glsl.head) fs = fs.replace('void main(){', o.glsl.head + '\nvoid main(){');
    this.mat = look.mat(CLOTH_VS, fs, this.u, { side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false;
    this.cast = new THREE.Mesh(g, look.depthMat('void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}')); this.cast.frustumCulled = false; this.cavity = o.cavity ?? 1; look.casters.add(this.cast); this.cast.matrixAutoUpdate = false;
  }
  visible(v) { this.mesh.visible = this.cast.visible = v; }
  /** one moment of a recording (Catmull-Rom between its frames) */
  play(rec, f) {
    const { s, nt } = rec, n = this.N * 3, p = this.p; f = f < 0 ? 0 : f > nt - 1 ? nt - 1 : f; const i = Math.min(nt - 1, Math.floor(f)), u = f - i, b = rec.frame(i);
    if (u < 1e-4) { for (let k = 0; k < n; k++) p[k] = b[k] * s; return; }
    const a = rec.frame(Math.max(0, i - 1)), c = rec.frame(Math.min(nt - 1, i + 1)), e = rec.frame(Math.min(nt - 1, i + 2));
    const w0 = (-.5 * u + u * u - .5 * u * u * u) * s, w1 = (1 - 2.5 * u * u + 1.5 * u * u * u) * s, w2 = (.5 * u + 2 * u * u - 1.5 * u * u * u) * s, w3 = (-.5 * u * u + .5 * u * u * u) * s;
    for (let k = 0; k < n; k++) p[k] = a[k] * w0 + b[k] * w1 + c[k] * w2 + e[k] * w3;
  }
  /** normals, and how deep in a fold every point lies */
  finish() {
    const { nu, nv, p, n } = this, h = this.lx / (nu - 1), W = 3, cav = this.cavity / h;
    for (let j = 0, k = 0; j < nv; j++) { const j0 = j ? nu : 0, j1 = j < nv - 1 ? nu : 0, J0 = (j - Math.max(0, j - W)) * nu, J1 = (Math.min(nv - 1, j + W) - j) * nu;
      for (let i = 0; i < nu; i++, k++) {
        const l = (k - (i ? 1 : 0)) * 3, r = (k + (i < nu - 1 ? 1 : 0)) * 3, d = (k - j0) * 3, u = (k + j1) * 3, q = k * 3;
        const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
        let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const m = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-12); x *= m; y *= m; z *= m;
        const L = (i < W ? k - i : k - W) * 3, R = (i > nu - 1 - W ? k - i + nu - 1 : k + W) * 3, A = (k - J0) * 3, Z = (k + J1) * 3;
        const c = ((p[L] + p[R] + p[A] + p[Z]) * .25 - p[q]) * x + ((p[L + 1] + p[R + 1] + p[A + 1] + p[Z + 1]) * .25 - p[q + 1]) * y + ((p[L + 2] + p[R + 2] + p[A + 2] + p[Z + 2]) * .25 - p[q + 2]) * z;
        const o = k * 4; n[o] = x; n[o + 1] = y; n[o + 2] = z; n[o + 3] = c * cav;
      } }
    this.aP.needsUpdate = this.aN.needsUpdate = true;
  }
  /** the same, for a list of points only */
  finishAt(list) {
    const { nu, nv, p, n } = this, h = this.lx / (nu - 1), W = 3, cav = this.cavity / h;
    for (let e = 0; e < list.length; e++) { const k = list[e], j = (k / nu) | 0, i = k - j * nu, q = k * 3;
      const l = (i ? k - 1 : k) * 3, r = (i < nu - 1 ? k + 1 : k) * 3, d = (j ? k - nu : k) * 3, u = (j < nv - 1 ? k + nu : k) * 3;
      const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const m = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-12); x *= m; y *= m; z *= m;
      const L = (i < W ? k - i : k - W) * 3, R = (i > nu - 1 - W ? k - i + nu - 1 : k + W) * 3, A = (Math.max(0, j - W) * nu + i) * 3, Z = (Math.min(nv - 1, j + W) * nu + i) * 3, o = k * 4;
      n[o] = x; n[o + 1] = y; n[o + 2] = z; n[o + 3] = (((p[L] + p[R] + p[A] + p[Z]) * .25 - p[q]) * x + ((p[L + 1] + p[R + 1] + p[A + 1] + p[Z + 1]) * .25 - p[q + 1]) * y + ((p[L + 2] + p[R + 2] + p[A + 2] + p[Z + 2]) * .25 - p[q + 2]) * z) * cav; }
    this.aP.needsUpdate = this.aN.needsUpdate = true;
  }
  place(m) { this.mesh.matrixAutoUpdate = false; this.mesh.matrix.copy(m); this.mesh.matrixWorldNeedsUpdate = true; this.cast.matrix.copy(m); this.cast.matrixWorldNeedsUpdate = true; }
}
