import * as THREE from 'three';
import { quad, Bloom } from './fx.js';
import { PATS, COMP, BLUR, LED_V, LED_F, BD_V, BD_F, FL_V, FL_F, FINISH } from './glsl.js';
export const P = 1 / 32, NB = 20;
const RAW = { glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false };
const V4 = n => Array.from({ length: n }, () => new THREE.Vector4());

/* ---------- letters for the lights: the 9 dot font, read back dot by dot ---------- */
function glyphRow(text) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 18; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = '12px Title'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; let x = 0; const put = [];
  for (const ch of text) { if (ch === ' ') { x += 5; continue; } put.push([ch, x]); x += Math.round(g.measureText(ch).width) || 12; if (/[가-힣]/.test(ch)) x -= 1; }
  put.forEach(([ch, q]) => g.fillText(ch, q, 13)); const px = g.getImageData(0, 0, 400, 18).data, w = Math.max(1, x), bits = [];
  for (let y = 0; y < 18; y++) for (let i = 0; i < w; i++) bits.push(px[(y * 400 + i) * 4 + 3] > 110 ? 1 : 0);
  return { w, h: 18, bits };
}
/** twice as large with smooth steps (the EPX rule) */
function epx(b) {
  const at = (x, y) => (x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : b.bits[y * b.w + x]), o = { w: b.w * 2, h: b.h * 2, bits: new Array(b.w * b.h * 4) };
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const p = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); let e0 = p, e1 = p, e2 = p, e3 = p; if (C === A && C !== D && A !== B) e0 = A; if (A === B && A !== C && B !== D) e1 = B; if (D === C && D !== B && C !== A) e2 = C; if (B === D && B !== A && D !== C) e3 = D; const i = y * 2 * o.w + x * 2; o.bits[i] = e0; o.bits[i + 1] = e1; o.bits[i + o.w] = e2; o.bits[i + o.w + 1] = e3; }
  return o;
}
/** signs: [{ lines: [{ t, k: size, c: 'r'|'a'|'g'|'w' }], gap, align }] -> one texture, 64 rows for each sign */
export function makeText(signs) {
  const n = signs.length, W = 256, data = new Uint8Array(W * 64 * n * 4), size = [];
  signs.forEach((s, si) => {
    const L = (s.lines || []).map(l => { let b = glyphRow(l.t); let k = l.k || 1; if (k >= 2) b = epx(b); if (k >= 4) b = epx(b); let top = b.h, bot = 0, lef = b.w, rig = 0; b.bits.forEach((v, i) => { if (v) { const y = i / b.w | 0, x = i % b.w; top = Math.min(top, y); bot = Math.max(bot, y + 1); lef = Math.min(lef, x); rig = Math.max(rig, x + 1); } }); return { ...l, b, top, bot, lef, w: rig - lef }; });
    const gap = s.gap ?? 3, H = s.free ? Math.max(...L.map(l => l.at[1] + l.bot - l.top)) : L.reduce((a, l) => a + l.bot - l.top, 0) + gap * Math.max(0, L.length - 1), WW = Math.max(1, ...L.map(l => l.w + (l.at ? l.at[0] : 0))); size.push([WW, H]);
    const y0 = Math.floor((64 - H) / 2); let y = y0; const x0 = Math.floor((256 - WW) / 2);
    for (const l of L) { if (l.at) y = y0 + l.at[1]; const x1 = x0 + (l.at ? l.at[0] : 0) + (s.align === 'center' ? Math.round((WW - l.w) / 2) : 0); for (let j = l.top; j < l.bot; j++) for (let i = 0; i < l.w; i++) if (l.b.bits[j * l.b.w + i + l.lef]) { const X = x1 + i, Y = 63 - (y + j - l.top), a = ((si * 64 + Y) * W + X) * 4; const u = i / l.w; let r = 0, g = 0; if (l.c === 'a') g = 1; else if (l.c === 'g') { const h = Math.abs(Math.sin(X * 91.7 + Y * 47.3) * 43758.5) % 1; if (u + (h - .5) * .22 < .5) r = 1; else g = 1; } else r = 1; const v = Math.round(255 * (l.v ?? 1)); data[a] = r * v; data[a + 1] = g * v; } y += l.bot - l.top + gap; }
  });
  const t = new THREE.DataTexture(data, W, 64 * n); t.needsUpdate = true; return { t, size };
}

export class World {
  constructor(canvas, aux, text) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    const half = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rt = (w, h, f) => new THREE.WebGLRenderTarget(w, h, { type: half, depthBuffer: false, minFilter: f, magFilter: f });
    this.A = rt(256, 320, THREE.NearestFilter); this.B = rt(256, 320, THREE.NearestFilter); this.C = rt(256, 320, THREE.NearestFilter); this.G = rt(128, 160, THREE.LinearFilter);
    const pass = (frag, u) => { const q = quad(THREE, '', u); q.mat = new THREE.RawShaderMaterial({ ...RAW, vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, uniforms: u, blending: THREE.NoBlending }); q.mesh.material = q.mat; return q; };
    this.pat = PATS.map(f => pass(f, { T: { value: 0 }, uK: { value: 0 }, U: { value: new THREE.Vector4() }, V: { value: new THREE.Vector4() }, W: { value: new THREE.Vector4() }, aux: { value: aux }, txt: { value: text.t }, uTxt: { value: 0 }, uSg: { value: new THREE.Vector4() } }));
    this.comp = pass(COMP, { A: { value: this.A.texture }, B: { value: this.B.texture }, q: { value: 0 }, T: { value: 0 }, uJit: { value: 1 }, uMode: { value: 0 }, uOrd: { value: new Float32Array(16) }, uSq: { value: new THREE.Vector2() } });
    this.blur = pass(BLUR, { S: { value: null }, uR: { value: 1 } });
    const v = this.v = { uS: { value: this.C.texture }, uG: { value: this.G.texture }, uM: { value: Array.from({ length: NB }, () => new THREE.Matrix4()) }, uVP: { value: new THREE.Matrix4() }, uBd: { value: V4(NB) }, uSo: { value: V4(8) }, uSc: { value: V4(8) }, uCam: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() }, uRes: { value: new THREE.Vector4() }, uFl: { value: -1.4 }, uRad: { value: .36 }, uAtt: { value: 0 }, uNear: { value: .012 }, uEdge: { value: 1 }, uSurf: { value: 1 }, uPl: { value: V4(4) }, uPc: { value: V4(4) }, uFa: { value: 1 }, uBig: { value: 1 }, uPale: { value: .3 } };
    const op = [new THREE.Vector4(), new THREE.Vector4()]; this.op = op;
    const mesh = (vs, fs, n, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); g.setDrawRange(0, n); g.attributes.position.count = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ ...RAW, vertexShader: vs, fragmentShader: fs, uniforms: { ...v, uOp: { value: op[o] } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true, side: THREE.DoubleSide })); m.frustumCulled = false; return m; };
    const N = 256 * 320 * 3 + 24; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .01, 200);
    this.floor = mesh(FL_V, FL_F, 6, 0); this.ledR = mesh(LED_V, LED_F, N, 1); this.bdR = mesh(BD_V, BD_F, NB * 6, 1); this.bd = mesh(BD_V, BD_F, NB * 6, 0); this.led = mesh(LED_V, LED_F, N, 0);
    [this.floor, this.bdR, this.ledR, this.bd, this.led].forEach((m, i) => { m.renderOrder = i; this.scene.add(m); });
    this.bloom = new Bloom(THREE, r, { levels: 5, finish: FINISH, values: { uT: { value: 0 }, uVg: { value: .9 }, uEx: { value: 1 }, uD: { value: 0 }, uDS: { value: this.A.texture } } });
    this.text = text;
  }
  resize(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.bloom.resize(w, h); this.w = w; this.h = h; }
  /** f: one frame. { a: {pat, U, V, sg}, b: same or null, q, sq, jit, mode, ord, T, M (20 matrices set in v), cam, ... } */
  render(f) {
    const r = this.r, set = (k, x, target) => { const q = this.pat[x.pat], u = q.mat.uniforms; u.T.value = f.T; u.uK.value = x.K || 0; u.U.value.set(...(x.U || [0, 0, 0, 0])); u.V.value.set(...(x.V || [0, 0, 0, 0])); u.W.value.set(...(x.W || [0, 0, 0, 0])); const s = x.sg ?? -1; u.uTxt.value = Math.max(0, s); const z = s >= 0 ? this.text.size[s] : [-900, -900]; u.uSg.value.set(z[0], z[1], 0, x.pad ?? 4); q.render(r, target); };
    let src = this.A; set(0, f.a, this.A);
    if (f.b) { set(1, f.b, this.B); const u = this.comp.mat.uniforms; u.q.value = f.q; u.T.value = f.T; u.uJit.value = f.jit ?? 1; u.uMode.value = f.mode || 0; u.uOrd.value.set(f.ord); u.uSq.value.set(f.sq[0], f.sq[1]); this.comp.render(r, this.C); src = this.C; }
    this.v.uS.value = src.texture; const bu = this.blur.mat.uniforms; bu.S.value = src.texture; bu.uR.value = f.blurR || 1; this.blur.render(r, this.G);
    const c = this.cam, v = this.v, s = this.h / 720;
    c.updateMatrixWorld(); c.updateProjectionMatrix(); v.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); v.uCam.value.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(v.uFwd.value);
    v.uRes.value.set(this.w, this.h, this.h / 2 / Math.tan(c.fov * Math.PI / 360), s);
    this.op[0].set(f.foc, f.ap, f.gain, 0); this.op[1].set(f.foc, f.ap, f.gain, 1);
    v.uFl.value = f.fl; v.uRad.value = f.rad; v.uAtt.value = f.att; v.uEdge.value = f.edge; v.uSurf.value = f.surf; v.uFa.value = f.floor; v.uPale.value = f.pale ?? .28;
    this.floor.visible = this.bdR.visible = this.ledR.visible = f.floor > .002;
    if (this.ledR.visible) { this.ledR.material.uniforms.uOp.value.z = f.gain * Math.min(1, f.floor); }
    r.setRenderTarget(this.bloom.input); r.setClearColor(0, 1); r.clear(); r.render(this.scene, c);
    const o = this.bloom.out.mat.uniforms; o.uT.value = (f.T * 7.13) % 10; o.uVg.value = f.vig ?? .9; o.uEx.value = f.exp ?? 1; o.uD.value = f.dbg || 0; this.bloom.render(null, { strength: f.bloom ?? .5, threshold: 0, spread: .9 });
  }
}
