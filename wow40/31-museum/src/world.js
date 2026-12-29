/* world.js : 방, 두 형상, 빛 두 개, 먼지, 공기. render(st) 는 상태 하나를 그림 한 장으로 바꾼다. */
import * as THREE from 'three';
import { quad, Bloom } from './fx.js';
import { LIGHT, PLASTER, ROOM_V, ROOM_F, FIG_V, FIG_F, DEPTH_V, DEPTH_F, VOL_F, DUST_V, DUST_F, WALL_V, WALL_F, WORD_F, CASE_V, CASE_F, COIN_V, COIN_F, HOUSE_V, HOUSE_F } from './glsl.js';
import { SLOT, px } from './atlas.js';
import { unpack } from './mesh.js'; import binA from './figA.bin'; import binB from './figB.bin';
export const NMOTE = 21477, RW = 9.5, RD = 11.55, RH = 5.4, DW = 1.25, DH = 3.3; // the room is 19 x 23.1 m = 439 square metres
export const FIGS = [{ x: -.80, y: .16, z: -6.0, r: -.12 }, { x: 1.92, y: .16, z: -8.0, r: -.42 }];
/* 큰 형상의 두 손끝이 뺨에 닿는 자리(sculpt.mjs 의 cheek 를 방으로 옮긴 값) */
export const TOUCH = (() => { const f = FIGS[0], p = [-0.1020, 0.8755, 0.1992], c = Math.cos(f.r), s = Math.sin(f.r); return [f.x + p[0] * c + p[2] * s, f.y + p[1], f.z - p[0] * s + p[2] * c]; })();
const V3 = THREE.Vector3, v = a => new V3(a[0], a[1], a[2]);

async function mesh(bin) {
  const { pos, oct, ac, ix } = unpack(new Uint8Array(await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('oct', new THREE.BufferAttribute(oct, 2, true)); g.setAttribute('ac', new THREE.BufferAttribute(ac, 2, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
function planes(list) { // [origin, u, v, kind] : normal = u x v
  const P = [], N = [], K = [], I = []; for (const [o, a, b, k] of list) { const n = v(a).cross(v(b)).normalize(), i = P.length / 3; for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(o[0] + a[0] * s + b[0] * t, o[1] + a[1] * s + b[1] * t, o[2] + a[2] * s + b[2] * t); N.push(n.x, n.y, n.z); K.push(k); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g;
}
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** seeded(a) 의 처음 n 개를 한꺼번에 */
export function numbers(a, n, L = new Float64Array(n)) { for (let i = 0; i < n; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; L[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } return L; }

/** page: 맥의 한 장짜리 쪽 번호(K-1>K 넘김과 K 장면만 보인다). 0 = 모두 */
export async function createWorld(canvas, atlas, page = 0) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.info.autoReset = true;
  const scene = new THREE.Scene(), figs = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 16 / 9, .05, 80);
  // plaster
  const plaster = new THREE.WebGLRenderTarget(1024, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: 4 });
  { const q = quad(THREE, PLASTER); q.render(gl, plaster); gl.setRenderTarget(null); }
  const tA = new THREE.CanvasTexture(atlas); tA.flipY = false; tA.colorSpace = THREE.NoColorSpace; tA.minFilter = THREE.LinearMipmapLinearFilter; tA.generateMipmaps = true; tA.anisotropy = 4;
  const shadow = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.depthTexture = new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t; });
  const two = f => [f(), f()], U = { uInk: { value: 0 },
    LM: { value: two(() => new THREE.Matrix4()) }, LP: { value: two(() => new V3()) }, LC: { value: two(() => new V3()) }, LB: { value: two(() => new THREE.Vector4()) }, LR: { value: two(() => new THREE.Vector4()) }, LT: { value: two(() => new THREE.Vector4()) }, LF: { value: two(() => new THREE.Vector4()) },
    tAtlas: { value: tA }, tS0: { value: shadow[0].depthTexture }, tS1: { value: shadow[1].depthTexture }, uTime: { value: 0 }, tPl: { value: plaster.texture }, uAmb: { value: new V3() }, uFill: { value: new V3() }, uFillD: { value: new V3(0, 1, 0) }, uRim: { value: new V3() }, uGrid: { value: 0 }, uEye: { value: 0 }, uStars: { value: 0 }, uTilt: { value: new THREE.Matrix4() },
    uFig: { value: FIGS.map(f => new THREE.Vector4(f.x, f.z, f.r, 0)) }
  };
  const mat = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...u }, ...o });
  // room, corridor, plinth
  const W = RW, Z = RD, H = RH, C2 = 28, c = DW, h = DH, room = mat(ROOM_V, ROOM_F);
  const G = planes([
    [[-W, 0, -Z], [0, 0, 2 * Z], [2 * W, 0, 0], 1], [[-W, 0, -Z], [2 * W, 0, 0], [0, H, 0], 0], [[-W, 0, Z], [0, 0, -2 * Z], [0, H, 0], 0], [[W, 0, -Z], [0, 0, 2 * Z], [0, H, 0], 0],
    [[W, 0, Z], [c - W, 0, 0], [0, H, 0], 0], [[-c, 0, Z], [c - W, 0, 0], [0, H, 0], 0], [[c, h, Z], [-2 * c, 0, 0], [0, H - h, 0], 0], [[-W, H, -Z], [2 * W, 0, 0], [0, 0, 2 * Z], 3],
    [[-c, 0, Z], [0, 0, C2 - Z], [2 * c, 0, 0], 1], [[-c, 0, C2], [0, 0, Z - C2], [0, h, 0], 0], [[c, 0, Z], [0, 0, C2 - Z], [0, h, 0], 0], [[-c, h, Z], [2 * c, 0, 0], [0, 0, C2 - Z], 3]
  ]); const mRoom = new THREE.Mesh(G, room); mRoom.frustumCulled = false; mRoom.renderOrder = 1; scene.add(mRoom); // 형상을 먼저 그려, 가려질 벽은 칠하지 않는다
  { const g = new THREE.CylinderGeometry(1, 1.015, .16, 96, 1); g.scale(3.0, 1, 2.35); g.translate(.45, .08, -6.95); g.computeVertexNormals(); const k = new Float32Array(g.attributes.position.count).fill(2); g.setAttribute('kind', new THREE.BufferAttribute(k, 1)); const pl = new THREE.Mesh(g, room); pl.renderOrder = 1; scene.add(pl); }
  // 멀리 있을 때와 그림자에 쓰는 가벼운 형상: 같은 점을 쓰되, 한 칸 안의 점들을 하나로 모은다
  const light = (g, h) => {
    const P = g.attributes.position.array, I = g.index.array, n = P.length / 3, r = new Uint32Array(n), O = new Uint32Array(I.length), m = new Int32Array(n).fill(-1), from = new Uint32Array(n), G2 = new THREE.BufferGeometry(); let nt = 0, v = 0;
    const M = 2 ** Math.ceil(Math.log2(n * 2)), key = new Int32Array(M).fill(-1), val = new Int32Array(M); // 칸 번호 -> 그 칸의 첫 점 (열린 해시표)
    for (let i = 0; i < n; i++) { const k = (Math.floor(P[i * 3] / h) + 512) + 1024 * ((Math.floor(P[i * 3 + 1] / h) + 512) + 1024 * (Math.floor(P[i * 3 + 2] / h) + 512)); let q = (Math.imul(k, 0x9E3779B1) >>> 12) & M - 1; while (key[q] !== -1 && key[q] !== k) q = q + 1 & M - 1; if (key[q] === -1) { key[q] = k; val[q] = i; } r[i] = val[q]; }
    for (let t = 0; t < I.length; t += 3) { const a = r[I[t]], b = r[I[t + 1]], c = r[I[t + 2]]; if (a !== b && b !== c && a !== c) { O[nt] = a; O[nt + 1] = b; O[nt + 2] = c; nt += 3; } }
    for (let t = 0; t < nt; t++) { const a = O[t]; if (m[a] < 0) { from[v] = a; m[a] = v++; } O[t] = m[a]; }
    for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], s = a.itemSize, B = a.array, A = new B.constructor(v * s); for (let i = 0, o = 0; i < v; i++) for (let q = 0, p = from[i] * s; q < s; q++) A[o++] = B[p + q]; G2.setAttribute(k, new THREE.BufferAttribute(A, s, a.normalized)); }
    G2.setIndex(new THREE.BufferAttribute(O.slice(0, nt), 1)); return G2;
  };
  const [gA, gB] = await Promise.all([mesh(binA), mesh(binB)]), figMat = [], meshes = [], depth = new THREE.ShaderMaterial({ vertexShader: DEPTH_V, fragmentShader: DEPTH_F, side: THREE.DoubleSide });
  [gA, gB].forEach((g, i) => { const m = mat(FIG_V, FIG_F, { uTone: { value: i }, uPrint: { value: new THREE.Vector4() }, uKey: { value: new THREE.Vector4() }, uKey2: { value: new THREE.Vector4() }, uFig1: { value: 1 }, uDot: { value: new THREE.Vector4(...TOUCH, 0) } }); figMat.push(m); const f = FIGS[i], far = light(g, .012), me = new THREE.Mesh(g, m), d = new THREE.Mesh(light(g, .008), depth); me.userData = { near: g, far }; meshes.push(me); for (const o of [me, d]) { o.position.set(f.x, f.y, f.z); o.rotation.y = f.r; o.scale.setScalar(i ? 1.02 : 1); o.updateMatrixWorld(); } scene.add(me); figs.add(d); });
  // dust
  const dg = new THREE.BufferGeometry(), sd = numbers(31, NMOTE * 4, new Float32Array(NMOTE * 4)), pA = new THREE.BufferAttribute(new Float32Array(NMOTE * 3), 3), pB = new THREE.BufferAttribute(new Float32Array(NMOTE * 3), 3); pA.setUsage(THREE.DynamicDrawUsage); pB.setUsage(THREE.DynamicDrawUsage);
  dg.setAttribute('position', pA); dg.setAttribute('pB', pB); dg.setAttribute('seed', new THREE.BufferAttribute(sd, 4));
  const dU = { uMix: { value: 1 }, uPx: { value: 1 }, uFocus: { value: 3 }, uDust: { value: 1 }, uCoc: { value: .004 }, uShow: { value: 7000 }, uShowB: { value: 7000 }, uSwirl: { value: 0 }, uAsh: { value: 0 }, uSelf: { value: 0 }, uYr: { value: new THREE.Vector4(1, 1, 1, 1) }, uRoll: { value: 0 }, uH: { value: 720 }, uQ: { value: Array.from({ length: 10 }, () => new THREE.Vector4(-999, -999, -998, -998)) }, uQw: { value: new Array(10).fill(0) }, uMouse: { value: new V3() } };
  const dust = new THREE.Points(dg, mat(DUST_V, DUST_F, dU, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); dust.frustumCulled = false; dust.renderOrder = 10; scene.add(dust);
  // the wall with letters cut through it (scene 3)
  const keepA = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const wallM = mat(WALL_V, WALL_F, { uSlot: { value: new THREE.Vector4(...SLOT.quote) }, uGrow: { value: 0 }, uGain: { value: 6 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor }), wall = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 5.4), wallM); wall.position.set(0, 2.7, 4); wall.renderOrder = 5; scene.add(wall);
  // two big words: the one that goes and the one that comes
  const words = [0, 1].map(i => { const m = mat(WALL_V, WORD_F, { uSlot: { value: new THREE.Vector4() }, uCol: { value: new THREE.Vector4(1, .7, .4, 1) }, uRv: { value: new V3() }, uAsp: { value: new THREE.Vector2(1, 1) }, uPool: { value: new THREE.Vector2(.5, .5) } }, { ...keepA, depthTest: false, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide }), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 12 + i; o.visible = false; scene.add(o); return o; });
  // glass cases on the one-metre tiles (scene 5)
  const cells = []; { const q = seeded(5); for (let x = -9; x <= 9; x++) for (let z = -11; z <= 11; z++) { const e = Math.hypot((x - .45) / 3.9, (z + 6.9) / 3.2); if (e < 1 || (Math.abs(x) < 1.5 && z > 6) || q() > .56) continue; cells.push([x, z, 0, 0]); } cells.forEach(c => { c[3] = .04 + .94 * q(); }); }
  const inst = (g, a) => { const o = new THREE.InstancedBufferGeometry(); o.index = g.index; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setAttribute('inst', new THREE.InstancedBufferAttribute(a, 4)); o.instanceCount = a.length / 4; return o; };
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0); const cU = { uKeep: { value: 0 } }, low = new THREE.Mesh(inst(box, new Float32Array(cells.flat())), mat(CASE_V, CASE_F, { ...cU, uGlass: { value: 0 }, uDim: { value: new V3(.66, .72, .66) } })), top = new THREE.Mesh(inst(box, new Float32Array(cells.flatMap(c => [c[0], c[1], .72, c[3]]))), mat(CASE_V, CASE_F, { ...cU, uGlass: { value: 1 }, uDim: { value: new V3(.66, .85, .66) } }, { ...keepA, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide })); for (const o of [low, top]) { o.frustumCulled = false; scene.add(o); } top.renderOrder = 6;
  // bronze pieces, laid by the golden angle (scene 7)
  const NC = 38104, CC = .0445, ca = new Float32Array(NC * 4); if (!page || page === 7 || page === 8) { const q = numbers(77, NC * 4); for (let i = 0, k = 0; i < NC; i++, k += 4) { const r = Math.sqrt(CC * CC * (i + .5) + (i < 60 ? 0 : .26)), a = i * 2.399963; ca[k] = r * Math.cos(a) + (q[k] - .5) * .012; ca[k + 1] = 2.8 + r * Math.sin(a) + (q[k + 1] - .5) * .012; ca[k + 2] = q[k + 2]; ca[k + 3] = q[k + 3]; } }
  const flat = new THREE.PlaneGeometry(2, 2); flat.rotateX(-Math.PI / 2); const nU = { uN: { value: 0 }, uFall: { value: 0 }, uRad: { value: .042 }, uPrint: { value: 1 } }, coins = new THREE.Mesh(inst(flat, ca), mat(COIN_V, COIN_F, nU, { side: THREE.DoubleSide })); coins.frustumCulled = false; scene.add(coins);
  // the frame of a house for two thousand motes (scene 8)
  const hU = { uOn: { value: 0 } }, house = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat(HOUSE_V, HOUSE_F, hU, { ...keepA, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide })); house.scale.set(4.4, 2.35, 3.2); house.position.set(.46, 1.36, -7); house.frustumCulled = false; house.renderOrder = 7; scene.add(house);
  // air and film
  const volT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), vU = { ...U, tCol: { value: null }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new V3() }, uFog: { value: 1 }, uFar: { value: 24 } }, vol = quad(THREE, VOL_F, vU), volB = volT.clone(), soft = quad(THREE, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)s+=texture2D(t,vUv+vec2(float(i),float(j))*px).rgb;gl_FragColor=vec4(s/16.,1.);}', { t: { value: volT.texture }, px: { value: new THREE.Vector2() } });
  const bloom = new Bloom(THREE, gl, { samples: 4, levels: 5, uniforms: 'uniform sampler2D tVol; uniform vec2 uVp; uniform float uExp,uGrain,uT,uVig,uFade; uniform vec3 uHaze;', values: { tVol: { value: volB.texture }, uVp: { value: new THREE.Vector2() }, uExp: { value: 1 }, uGrain: { value: 1 }, uT: { value: 0 }, uVig: { value: 1 }, uFade: { value: 1 }, uHaze: { value: new V3() } },
    finish: `float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 film(vec3 x){x=max(x,0.);return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    vec3 finish(vec3 c,vec2 uv){ vec3 v=texture2D(tVol,uv+uVp*vec2(-.5,-.5)).rgb+texture2D(tVol,uv+uVp*vec2(-1.5,-.5)).rgb+texture2D(tVol,uv+uVp*vec2(-.5,-1.5)).rgb+texture2D(tVol,uv+uVp*vec2(-1.5,-1.5)).rgb; float ink=max(0.,-c.r); c=max(c,vec3(0.)); c+=v*.25; c+=uHaze; c*=exp(-ink*1.7);
      vec2 q=(uv-.5)*vec2(1.25,1.); c*=mix(1.,1.-smoothstep(.25,.95,length(q))*.75,uVig); c*=uExp; float l=dot(c,vec3(.3,.55,.15)); c=film(c); c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.05,1.,.9),.08);
      c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); c=max(c,vec3(.047,.035,.027)*(1.-c)); c*=uFade; c+=(1.-uFade)*vec3(.024,.018,.014);
      float n=gh(gl_FragCoord.xy+floor(uT*18.)*vec2(17.,31.)),n2=gh(gl_FragCoord.xy*1.7+floor(uT*18.)*vec2(7.,51.)+9.); c+=(n+n2-1.)*(.011+.020*c*(1.-c))*uGrain+(n-.5)/255.; return c; }` });
  let cw = 0, ch = 0; const tmp = new THREE.Matrix4(), LCam = [0, 1].map(() => new THREE.PerspectiveCamera(30, 1, .3, 120)), hooks = [];
  const W3 = { gl, scene, figs, cam, U, dU, mat, tA, plaster, bloom, planes, add: (o, fn) => { scene.add(o); if (fn) hooks.push(fn); return o; }, dustA: pA, dustB: pB, coinXZ: ca, NC,
    project(x, y, z) { const q = new V3(x, y, z).project(cam); return [(q.x * .5 + .5) * 1280, (.5 - q.y * .5) * 720, q.z]; },
    resize(S) { cw = Math.round(1280 * S.res); ch = Math.round(720 * S.res); gl.setPixelRatio(1); gl.setSize(cw, ch, false); bloom.resize(cw, ch); volT.setSize(cw >> 2, ch >> 2); volB.setSize(cw >> 2, ch >> 2); },
    render(s, S) {
      cam.fov = s.fov; cam.position.set(s.c[0], s.c[1], s.c[2]); cam.up.set(0, 1, 0); if (s.up) cam.up.set(s.up[0], s.up[1], s.up[2]); cam.lookAt(s.t[0], s.t[1], s.t[2]); cam.rotateZ(s.roll || 0); cam.updateProjectionMatrix();
      if (s.eye && (s.eye[0] || s.eye[1])) { const D = s.eye[2] || 4, e = cam.projectionMatrix.elements; cam.translateX(s.eye[0]); cam.translateY(s.eye[1]); e[8] -= e[0] * s.eye[0] / D; e[9] -= e[5] * s.eye[1] / D; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
      cam.updateMatrixWorld(true); U.uTime.value = S.time % 2000;
      [s.A, s.B].forEach((l, i) => { const L = LCam[i]; L.fov = l.fov; L.aspect = l.asp || 1; L.position.set(l.p[0], l.p[1], l.p[2]); L.up.set(0, 1, 0); if (Math.abs(l.t[0] - l.p[0]) + Math.abs(l.t[2] - l.p[2]) < .01) L.up.set(0, 0, -1); L.lookAt(l.t[0], l.t[1], l.t[2]); L.updateProjectionMatrix(); if (l.eye) { const e = L.projectionMatrix.elements; L.translateX(l.eye[0]); L.translateY(l.eye[1]); e[8] -= e[0] * l.eye[0] / l.eye[2]; e[9] -= e[5] * l.eye[1] / l.eye[2]; } L.updateMatrixWorld(true); U.LM.value[i].multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse);
        U.LP.value[i].copy(L.position); const c = l.c || [1, .735, .40]; U.LC.value[i].set(c[0], c[1], c[2]).multiplyScalar(Math.max(0, l.i)); U.LB.value[i].fromArray(l.box); U.LR.value[i].set(l.rot || 0, l.soft, l.round || 0, l.k || 0); const r = l.tex || [0, 0, 1, 1]; U.LT.value[i].set(r[0], r[1], r[2], r[3]); U.LF.value[i].set(l.fall ?? 6, l.pen ?? 1.5, l.vol ?? 1, l.air ?? .02);
        if (l.i > .001) { const e = U.LM.value[i].elements, k = shadow[i].key || (shadow[i].key = new Float64Array(16)); let same = true; for (let j = 0; j < 16; j++) if (k[j] !== e[j]) { same = false; k[j] = e[j]; } if (same) return; /* 형상은 움직이지 않는다: 등불이 그대로면 그림자도 그대로 */ gl.setRenderTarget(shadow[i]); gl.clear(true, true, false); gl.render(figs, L); } });
      U.uAmb.value.set(.62, .74, 1).multiplyScalar(0).add(v(s.ambC || [1, .72, .46]).multiplyScalar(s.amb)); U.uFill.value.set(1, .66, .36).multiplyScalar(s.fill); U.uFillD.value.copy(v(s.fd || [.3, .5, .8])).normalize(); U.uRim.value.set(1, .72, .42).multiplyScalar(s.rim || 0); U.uGrid.value = s.grid || 0; U.uStars.value = s.stars || 0;
      dU.uPx.value = ch / (2 * Math.tan(cam.fov * Math.PI / 360)); dU.uFocus.value = s.focus; dU.uRoll.value = s.roll || 0; dU.uH.value = ch; for (let i = 0; i < 10; i++) { const q = s.quiet && s.quiet[i]; dU.uQw.value[i] = q ? q[4] : 0; if (q) dU.uQ.value[i].set(q[0], q[1], q[2], q[3]); } dU.uSelf.value = s.self || 0; dU.uCoc.value = s.coc ?? .004; dU.uDust.value = s.dust;
      meshes.forEach(o => { const d = o.position.distanceTo(cam.position) * cam.fov / 38; o.geometry = d > 7.5 ? o.userData.far : o.userData.near; });
      figMat.forEach((m, i) => { const k = s['k' + i] || [0, 1, 0, 0]; m.uniforms.uKey.value.set(k[0], k[1], k[2], k[3]); const k2 = s['m' + i] || [0, 1, 0, 0]; m.uniforms.uKey2.value.set(k2[0], k2[1], k2[2], k2[3]); m.uniforms.uDot.value.w = i ? 0 : s.dot || 0; m.uniforms.uFig1.value = s.fig ?? 1; });
      const q = s.q || [0, 0, 6]; wall.visible = q[0] > .002; wallM.blendAlpha = Math.min(1, q[0]); wallM.depthWrite = q[0] > .98; wallM.uniforms.uGrow.value = q[1]; wallM.uniforms.uGain.value = q[2];
      cU.uKeep.value = s.keep || 0; low.visible = top.visible = (s.keep || 0) > .002; nU.uN.value = Math.floor(s.coins || 0); nU.uFall.value = s.cfall || 0; coins.visible = nU.uN.value > 0; coins.geometry.instanceCount = Math.max(1, nU.uN.value); hU.uOn.value = s.house || 0; U.uInk.value = s.ink || 0; house.visible = hU.uOn.value > .003;
      words.forEach((o, i) => { const w = s.words && s.words[i]; o.visible = !!w && w.r > .001 && w.d < .999; if (!o.visible) return; const u = o.material.uniforms, [pw, ph] = px(w.tex), asp = pw / ph; u.uSlot.value.set(...SLOT[w.tex]); u.uCol.value.set(...w.col); u.uRv.value.set(w.r, w.sweep ? 0 : w.d, w.sweep ? w.d : 0); u.uAsp.value.set(asp * (w.h || 100) / 200, (w.h || 100) / 200); u.uPool.value.set(w.pool[0], w.pool[1]);
        if (w.m) { o.matrix.copy(w.m); o.material.depthTest = true; } else { const z = 1, H2 = Math.tan(cam.fov * Math.PI / 360) * z, k = H2 / 360, ww = w.h * asp; o.matrix.makeScale(ww * k, w.h * k, 1); o.matrix.setPosition((w.x + ww / 2 - 640) * k, (360 - w.y - w.h / 2) * k, -z); const pe = cam.projectionMatrix.elements; o.matrix.elements[12] += pe[8] / pe[0]; o.matrix.elements[13] += pe[9] / pe[5]; o.matrix.premultiply(cam.matrixWorld); o.material.depthTest = false; } });
      hooks.forEach(f => f(s, S));
      gl.setRenderTarget(bloom.input); gl.setClearColor(0x000000, 0); gl.clear(true, true, false); gl.render(scene, cam);
      vU.tCol.value = bloom.input.texture; tmp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); vU.uInv.value.copy(tmp); vU.uCam.value.copy(cam.position); vU.uFog.value = s.fog; vU.uFar.value = s.far || 24; vol.render(gl, volT); soft.mat.uniforms.px.value.set(1 / volT.width, 1 / volT.height); soft.render(gl, volB);
      const o = bloom.out.mat.uniforms; o.uVp.value.set(1 / volT.width, 1 / volT.height); o.uExp.value = s.exp; o.uT.value = S.time % 500; o.uVig.value = s.vig ?? 1; o.uFade.value = s.fade ?? 1; o.uHaze.value.set(1, .72, .42).multiplyScalar(s.haze || 0);
      gl.autoClear = true; bloom.render(null, { strength: s.bloom ?? .22, threshold: .35 }); gl.autoClear = false; gl.setRenderTarget(null);
    } };
  return W3;
}
