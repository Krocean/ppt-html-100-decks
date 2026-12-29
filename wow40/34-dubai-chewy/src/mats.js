/* One material for everything edible: the standard one of three, taught to read the cooked maps, to let light through (sss),
 * to fade into the back wall and to leave its distance in the alpha channel for the lens blur. What differs from thing to thing stands in kinds.js. */
import * as THREE from 'three';
import { BACK } from './glsl.js';
import { SWING } from './tubes.js';
import { skin, kindOf, TOLD } from './kinds.js';
export const G = { // shared by all
  uL: { value: new THREE.Vector3(0, 1, 0) }, uKey: { value: new THREE.Color(1, 1, 1) }, uTime: { value: 0 }, uHaze: { value: new THREE.Vector2(30, 60) },
  uBgA: { value: new THREE.Color() }, uBgB: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uGlowAt: { value: new THREE.Vector4(.5, .5, 4, 0) }, uPx: { value: new THREE.Vector2() }, uBgZ: { value: 60 }   // the wall behind counts as in focus: it is smooth anyway, and the edges in front of it stay clean
};
/** stands in for things that the page of a Mac slide never shows: every call and every value set on it goes nowhere */
export const NONE = new Proxy(function () { }, { get: (t, k) => k === 'visible' ? false : k === Symbol.toPrimitive ? () => 0 : NONE, set: () => true, apply: () => NONE });
const BLANK = { float: v => v, vec2: () => new THREE.Vector2(), vec3: () => new THREE.Vector3(), vec4: () => new THREE.Vector4(), sampler2D: () => null };
const REST = Object.fromEntries(Object.entries(TOLD).flatMap(([type, l]) => Object.entries(l).map(([n, v]) => [n, { value: BLANK[type](v) }]))), TEXT = {};
/** o: { kind (kinds.js), color, rough, sss, sssTint, baked:{tN,tA}, uniforms }. Materials of a kind differ only in values: they share one program */
export function edible(o) {
  const kind = o.kind || 'plain', m = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: o.rough ?? .6, metalness: 0 });
  for (const k in o.uniforms) if (!(k in REST)) throw new Error('kinds.js does not know ' + k);
  const u = { ...REST, ...G, uKind: { value: kindOf(kind) }, uSss: { value: o.sss ?? 0 }, uSssC: { value: new THREE.Color(o.sssTint ?? 0xffffff) }, ...(o.baked ? { tN: { value: o.baked.tN }, tA: { value: o.baked.tA } } : {}), ...o.uniforms };
  m.customProgramCacheKey = () => kind;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); [s.vertexShader, s.fragmentShader] = TEXT[kind] || (TEXT[kind] = skin(s.vertexShader, s.fragmentShader, kind)); };
  return m;
}
/** The same small thing many times, each with its own place and colour. Does what THREE.InstancedMesh does, but for three.js it is an ordinary mesh with a geometry that repeats itself: so it is drawn with the
 * program of the single things (for an InstancedMesh three.js writes another text). Of the matrix of a place only the three rows that say something are kept: aA, aB, aC; aD is the colour (kinds.js).
 * Its geometry knows only the size of one copy, so three.js must not decide from it whether the thing is in the picture (frustumCulled) */
export class Many extends THREE.Mesh {
  constructor(geo, mat, n, places, tint) {
    const g = new THREE.InstancedBufferGeometry(), fresh = !places; g.setIndex(geo.index); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); if (!geo.boundingSphere) geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere;
    super(g, mat); this.isMany = true; this.frustumCulled = false; this.instanceMatrix = places || new THREE.InstancedInterleavedBuffer(new Float32Array(n * 12), 12); this.tint = tint || new THREE.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4);
    ['aA', 'aB', 'aC'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(this.instanceMatrix, 4, i * 4))); g.setAttribute('aD', this.tint);
    this.count = n; if (fresh) { const one = new THREE.Matrix4(); for (let i = 0; i < n; i++) this.setMatrixAt(i, one); }
  }
  get count() { return this.geometry.instanceCount; }
  set count(n) { this.geometry.instanceCount = n; }
  setMatrixAt(i, m) { const a = this.instanceMatrix.array, e = m.elements; for (let r = 0, k = i * 12; r < 3; r++) for (let c = r; c < 16; c += 4) a[k++] = e[c]; }
  setColorAt(i, c) { c.toArray(this.tint.array, i * 4); }
  /** the copy has the same places and colours, but its own count */
  clone() { return THREE.Object3D.prototype.copy.call(new Many(this.geometry, this.material, this.count, this.instanceMatrix, this.tint), this, false); }
}
/* What throws a shadow is drawn once more as the lamp sees it, and only its distance counts: one small program for single things, another for many at a time and for threads that swing (uSwing) */
const shade = (move = '', given = '', uniforms = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: `precision highp float;in vec3 position;uniform mat4 projectionMatrix,modelViewMatrix;${given}
void main(){vec3 transformed=position;${move}gl_Position=projectionMatrix*(modelViewMatrix*vec4(transformed,1.));}`, fragmentShader: 'precision mediump float;out vec4 c;void main(){c=vec4(1.);}' });
const moved = swing => shade(`if(uSwing){${SWING}}else{vec4 q=vec4(position,1.);transformed=vec3(dot(aA,q),dot(aB,q),dot(aC,q));}`, 'in vec4 aA,aB,aC;uniform bool uSwing;uniform float uTime;', { uSwing: { value: swing }, uTime: G.uTime });
export const SHADE = { one: shade(), many: moved(false), swing: moved(true) };
/** everything in o throws its shadow with that program */
export const shaded = o => { o.traverse(m => { if (m.isMesh && !m.customDepthMaterial) m.customDepthMaterial = m.isMany ? SHADE.many : SHADE.one; }); return o; };
export function backdrop() {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uBgA: G.uBgA, uBgB: G.uBgB, uGlow: G.uGlow, uGlowAt: G.uGlowAt, uPx: G.uPx, uBgZ: G.uBgZ }, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,.9999,1.);}', fragmentShader: BACK + 'uniform float uBgZ;void main(){gl_FragColor=vec4(back(gl_FragCoord.xy),uBgZ);}' }));
  mesh.frustumCulled = false; mesh.renderOrder = -100; return mesh;
}
/** the light of a food photographer: soft boxes in a dark room */
export function studio(gl) {
  const s = new THREE.Scene(), box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(c).multiplyScalar(k) } }, side: THREE.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}' })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.075, .058, .048);
  box(9, 5, -3, 8, 3, '#fff1dc', 9); box(2.2, 9, -9, 2, 2.5, '#fff6ea', 8); box(1.4, 8, 9, 2.5, -1, '#ffe2bd', 10); box(12, 3, 0, 3, -9, '#ffd9ae', 2.6); box(12, 6, 0, -8, 2, '#8a4a28', .6); box(3, 3, 5, 5, 8, '#ffffff', 3);
  const p = new THREE.PMREMGenerator(gl), rt = p.fromScene(s, .02, .1, 60); p.dispose(); return rt.texture;
}
