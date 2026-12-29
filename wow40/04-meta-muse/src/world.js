/* The one world of the deck: camera, light, sky, sea of pearls, single pearls, the string. Everything is a function of numbers set from outside. */
import * as THREE from 'three';
import { Bloom, quad } from './fx.js';
import { COMMON, PEARL, SPH_V_HEAD, SPH_F_HEAD, FINISH } from './glsl.js';
import { paintAll, N as IMG, LAYERS } from './atlas.js';
export { THREE };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lin = hex => { const c = new THREE.Color(hex); return v3(c.r, c.g, c.b); };   // three gives linear values
export const U = {
  T: { value: 0 }, uCam: { value: v3() }, uR: { value: v3(1, 0, 0) }, uU: { value: v3(0, 1, 0) }, uF: { value: v3(0, 0, -1) }, uTan: { value: new THREE.Vector2(1, 1) }, uRes: { value: new THREE.Vector2(1280, 720) }, uPx: { value: .001 },
  uZen: { value: v3() }, uHor: { value: v3() }, uMid: { value: v3() }, uGnd: { value: v3() }, uSun: { value: v3(0, .2, -1).normalize() }, uSunC: { value: v3(1, .7, .5) }, uKey: { value: v3(-.4, .7, .6).normalize() }, uKeyC: { value: v3(1, 1, 1) }, uHaze: { value: v3() }, uFog: { value: new THREE.Vector4(.01, 0, 1, 1) }, uAur: { value: 1 },
  uNac: { value: null }, uImg: { value: null }
};
export const F = { uVig: { value: .25 }, uGrain: { value: .012 }, uFade: { value: 0 }, uFadeC: { value: v3(1, 1, 1) } };
export let gl, bloom;
export const layers = [];                                 // { order, obj, on } drawn in order into the picture
let canvas;
export function mat(vs, fs, uniforms = {}, extra = {}) {
  return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...uniforms }, vertexShader: COMMON + vs, fragmentShader: '#define FRAG\n' + (extra.defs || '') + COMMON + fs, depthTest: extra.depthTest ?? true, depthWrite: extra.depthWrite ?? true, transparent: !!extra.transparent, blending: extra.blending || THREE.NormalBlending, alphaToCoverage: !!extra.a2c, side: THREE.DoubleSide, premultipliedAlpha: !!extra.pre });
}
const cam = new THREE.Camera();
export function layer(order, obj) { const scene = new THREE.Scene(); obj.frustumCulled = false; scene.add(obj); const l = { order, obj, scene, on: true }; layers.push(l); layers.sort((a, b) => a.order - b.order); return l; }
const tri = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; };
/** a full-screen layer. fs gets: in vec3 vD (view ray, not normalised) */
export function screen(order, fs, uniforms, extra = {}) {
  const m = mat(`in vec3 position;out vec3 vD;void main(){vD=uF+uR*position.x*uTan.x+uU*position.y*uTan.y;gl_Position=vec4(position.xy,${extra.z ?? '.9999'},1.);}`, `in vec3 vD;layout(location=0) out vec4 o_;\n` + fs, uniforms, { depthWrite: false, depthTest: false, ...extra });
  const l = layer(order, new THREE.Mesh(tri(), m)); l.u = m.uniforms; return l;
}
const quadGeo = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export { quadGeo };
/** JS-driven pearls: put(i, x,y,z,r, {k,im,ia,rn, ao,sh,glow,lit, q}) */
export class Beads {
  constructor(order, cap, hq, soft) {
    this.cap = cap; this.g = quadGeo(); this.n = 0; this.d = {};
    for (const [k, s] of [['aP', 4], ['aA', 4], ['aB', 4], ['aQ', 4]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(k, a); this.d[k] = a; }
    const m = mat(`in vec3 position;in vec4 aP,aA,aB,aQ;` + SPH_V_HEAD + `void main(){sph(aP.xyz,aP.w,position.xy,aA,aB,aQ);}`,
      SPH_F_HEAD + PEARL + `mat3 qm(vec4 q){vec3 a=q.xyz*2.;float x=q.x*a.x,y=q.y*a.y,z=q.z*a.z,xy=q.x*a.y,xz=q.x*a.z,yz=q.y*a.z,wx=q.w*a.x,wy=q.w*a.y,wz=q.w*a.z;return mat3(1.-y-z,xy+wz,xz-wy,xy-wz,1.-x-z,yz+wx,xz+wy,yz-wx,1.-x-y);}
      void main(){vec3 n,v;vec2 uv;float a;if(!hit(n,v,uv,a))discard;
      vec3 c=pearl(n,v,uv,vA.x,vA.y,vA.z,vA.w,vB.x,vB.y,vB.z,transpose(qm(vD)),vB.w);${soft ? 'float h=length(uv);a=smoothstep(1.,.62,h)*.92;' : ''}
      o_=vec4(fogc(c,vC),a);}`, {}, { a2c: !soft, transparent: !!soft, depthWrite: !soft, defs: hq ? '#define HQ\n' : '' });
    this.l = layer(order, new THREE.Mesh(this.g, m)); this.u = m.uniforms;
  }
  begin() { this.n = 0; }
  put(x, y, z, r, o = {}) {
    if (r <= 1e-4 || this.n >= this.cap) return; const i = this.n++ * 4, d = this.d; let a = d.aP.array; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = r;
    a = d.aA.array; a[i] = o.k || 0; a[i + 1] = o.im || 0; a[i + 2] = o.ia || 0; a[i + 3] = o.rn || 0; a = d.aB.array; a[i] = o.ao ?? .8; a[i + 1] = o.sh ?? 1; a[i + 2] = o.glow || 0; a[i + 3] = o.lit || 0; a = d.aQ.array; if (o.q) { a[i] = o.q[0]; a[i + 1] = o.q[1]; a[i + 2] = o.q[2]; a[i + 3] = o.q[3]; } else { a[i] = a[i + 1] = a[i + 2] = 0; a[i + 3] = 1; }
  }
  end() { this.l.on = this.n > 0; this.g.instanceCount = this.n; if (this.n) for (const k in this.d) { const a = this.d[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
}
export function initWorld(cv, last, want) {
  canvas = cv; gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' }); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping;
  // the colours of nacre, a loop
  const keys = ['#FFF3EC', '#FFC7A0', '#F6B6CE', '#C6B2E6', '#A9C9EA', '#BCE9DB', '#F6F3DA'].map(lin), nd = new Uint8Array(256 * 4);
  for (let i = 0; i < 256; i++) { const u = i / 256 * keys.length, a = Math.floor(u), f = u - a, e = f * f * (3 - 2 * f), c = keys[a % keys.length].clone().lerp(keys[(a + 1) % keys.length], e); nd[i * 4] = Math.round(c.x * 255); nd[i * 4 + 1] = Math.round(c.y * 255); nd[i * 4 + 2] = Math.round(c.z * 255); nd[i * 4 + 3] = 255; }
  const nt = new THREE.DataTexture(nd, 256, 1); nt.wrapS = THREE.RepeatWrapping; nt.minFilter = nt.magFilter = THREE.LinearFilter; nt.needsUpdate = true; U.uNac.value = nt;
  const at = new THREE.DataArrayTexture(paintAll(last, want), IMG, IMG, LAYERS); at.format = THREE.RGBAFormat; at.generateMipmaps = true; at.minFilter = THREE.LinearMipmapLinearFilter; at.magFilter = THREE.LinearFilter; at.anisotropy = 4; at.needsUpdate = true; U.uImg.value = at;
  bloom = new Bloom(THREE, gl, { samples: 4, levels: 5, finish: FINISH, values: F });
}
export function resizeWorld(res) { if (!gl) return; gl.setPixelRatio(res); gl.setSize(1280, 720, false); const w = Math.round(1280 * res), h = Math.round(720 * res); bloom.resize(w, h); U.uRes.value.set(w, h); }
const tmp = v3();
export const C = { p: v3(0, 2, 0), t: v3(0, 2, -1), fov: 38, roll: 0, sx: 0, sy: 0 };
export function applyCam() {
  const f = U.uF.value.copy(C.t).sub(C.p).normalize(), up = tmp.set(Math.sin(C.roll), Math.cos(C.roll), 0), r = U.uR.value.crossVectors(f, up).normalize(); U.uU.value.crossVectors(r, f); U.uCam.value.copy(C.p);
  const t = Math.tan(C.fov * Math.PI / 360); U.uTan.value.set(t * 16 / 9, t); U.uPx.value = 2 * t / U.uRes.value.y;
}
/** where a point of the world is on the 1280 x 720 picture: [x, y, depth, px per unit] */
export function project(x, y, z) { tmp.set(x, y, z).sub(U.uCam.value); const d = tmp.dot(U.uF.value), t = U.uTan.value; return [640 + 640 * tmp.dot(U.uR.value) / d / t.x, 360 - 360 * tmp.dot(U.uU.value) / d / t.y, d, 360 / t.y / d]; }
export function ray(x, y) { const t = U.uTan.value; return U.uF.value.clone().addScaledVector(U.uR.value, (x / 640 - 1) * t.x).addScaledVector(U.uU.value, (1 - y / 360) * t.y).normalize(); }
export function render(o = {}) {
  gl.setRenderTarget(bloom.input); gl.setClearColor(0x000000, 1); gl.clear(true, true, false);
  for (const l of layers) if (l.on) gl.render(l.scene, cam);
  bloom.render(null, { strength: o.bloom ?? .1, threshold: o.threshold ?? .8, spread: 1 });
}
