/* 65,536 birds, each a pure function of time. One small pass (256 x 256) writes place, heading, belly side and wing beat;
 * nothing is accumulated, so any moment can be drawn directly and a page turn can start in one slide and end in the next. */
import * as THREE from 'three';
import { SIDE } from './birds.js';
import { PLACE } from './places.js';
export const N = SIDE * SIDE;
export const GATES = [0, 200, 400, 600];
/** screen x, screen y (from the horizon), depth, twist */
export const RIBBON = [[-1150, -330, 330, .2], [-470, 210, 760, 1.5], [60, -14, 1250, .5], [395, 190, 2100, -1.2], [250, 60, 4200, -.3], [900, 40, 9000, .6]];
const catm = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
/** the same curve for the labels: screen place of the ribbon at s */
export function ribbonAt(s) { const q = Math.min(.99999, Math.max(0, s)) * 5, i = Math.floor(q), p = k => RIBBON[Math.min(5, Math.max(0, k))]; return [0, 1].map(k => catm(p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k], q - i)); }
const tex = (data) => { const t = new THREE.DataTexture(data, SIDE, SIDE, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; };
export class Flock {
  constructor(gl, rnd, layout) {
    this.gl = gl; this.layout = layout; this.memo = {};
    const r = new Float32Array(N * 4); for (let i = 0; i < r.length; i++) r[i] = rnd();
    const type = gl.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;
    this.rt = new THREE.WebGLRenderTarget(SIDE, SIDE, { count: 4, type, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const v = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), n = x => ({ value: x });
    this.U = { tR: n(tex(r)), dA: n(null), eA: n(null), dB: n(null), eB: n(null), iW: n(0), uT: n(0), ut: n(0), uIn: n(0), uW: v(0, 1, .4, .3), uSweep: v(1, 0, 0, 1000), uC: v(), uAx: v(0, 1, 0, 0), uArc: v(), uNo: v(0, .004, 0, 0), uEye: n(new THREE.Vector3()), uRay: n(new THREE.Vector3(0, 0, -1)), uHawk: v(), u1: v(), u2: v(), u3: v(), u4: v(), u5: v(), uLx: v(-1e4, -1e4, -1e4, -1e4), uLt: v(), uGx: v(...GATES), uHk: v(), uPuff: n(0), uF: n(1250), uVP: n(new THREE.Matrix4()), uK: n(Array.from({ length: 12 }, () => new THREE.Vector4())), uKn: n(0), uKw: v(0, 0, 26, 0), uCR: n(new THREE.Vector3()), uCU: n(new THREE.Vector3()), uHo: v(), uCt: n(RIBBON.map(c => new THREE.Vector4(c[0], c[1], Math.log(c[2]), c[3]))) };
    this.ways = {}; const way = a => this.ways[a] ||= new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.U, depthTest: false, depthWrite: false, vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PLACE(a, a + 1) }); this.way = way;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const m = this.mesh = new THREE.Mesh(g, way(0)); m.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(m); this.cam = new THREE.Camera();
  }
  data(n) { return this.memo[n] || (this.memo[n] = (() => { const [a, b] = this.layout(n); return [tex(a), tex(b)]; })()); }
  render(from, to) {
    /* page n alone is drawn by the program of the turn n - 1 > n: it is the one that has just been in use */
    const U = this.U, a = from < 0 ? to - 1 : Math.min(from, to), B = this.data(a + 1), A = from < 0 ? B : this.data(a);
    this.mesh.material = this.way(a); U.iW.value = from < 0 ? 0 : from < to ? 1 : -1; U.dA.value = A[0]; U.eA.value = A[1]; U.dB.value = B[0]; U.eB.value = B[1];
    this.gl.setRenderTarget(this.rt); this.gl.render(this.scene, this.cam); this.gl.setRenderTarget(null);
  }
}
