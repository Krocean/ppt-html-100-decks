import * as THREE from 'three';
import { Bloom, quad, distance } from './fx.js';
import { heightFrag, normalFrag, shadeFrag, meshVert, meshFrag, skyFrag, FINISH, dustVert, dustFrag, boxVert, boxFrag, hairVert, hairFrag } from './shaders.js';
import { SCENES, TINTS, WATER, NAP } from './scenes.js';
import { seeded } from './stage.js';
import { hair, lashes } from './strands.js';
export const V3 = THREE.Vector3;
const HW = 1024, HH = 640, GX = 400, GY = 320;
const v4 = () => new THREE.Vector4();
export const lin = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
/** a box with rounded edges and a slightly full lid */
function softBox(r) {
  const g = new THREE.BoxGeometry(1, 1, 1, 7, 7, 7), p = g.attributes.position, n = g.attributes.normal, G = [-.5, -.5 + r * .35, -.5 + r, -.17, .17, .5 - r, .5 - r * .35, .5], v = new V3(), i0 = new V3(), q = x => G[Math.round((x + .5) * 7)], c = x => Math.max(-.5 + r, Math.min(.5 - r, x));
  for (let i = 0; i < p.count; i++) { v.set(q(p.getX(i)), q(p.getY(i)), q(p.getZ(i))); i0.set(c(v.x), c(v.y), c(v.z)); const d = v.clone().sub(i0).normalize(); p.setXYZ(i, i0.x + d.x * r, i0.y + d.y * r, i0.z + d.z * r); n.setXYZ(i, d.x, d.y, d.z); }
  return g;
}
/** a plane of GX x GY cells whose corners lie on the texels of the height map */
function sheet() {
  const nx = GX + 1, ny = GY + 1, p = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), ix = new Uint32Array(GX * GY * 6), U = Float32Array.from({ length: nx }, (_, i) => i / GX);
  for (let j = 0, k = 0, q = 0; j < ny; j++) { const y = -(j / GY - .5), v = (Math.fround(1 - j / GY) * (HH - 1) + .5) / HH; for (let i = 0; i < nx; i++, k += 3, q += 2) { p[k] = i / GX - .5; p[k + 1] = y; uv[q] = (U[i] * (HW - 1) + .5) / HW; uv[q + 1] = v; } }
  for (let j = GY - 1, k = 0; j >= 0; j--) for (let i = 0; i < GX; i++) { const a = i + nx * j, b = a + nx; ix[k++] = a; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b + 1; ix[k++] = a + 1; } // the near rows first: what they hide is never worked out
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
export class World {
  /** page: the slide this page is for (0: all of them). The page of slide k shows the turn from k - 1 and slide k, so it builds only what these two need */
  constructor(canvas, page = 0) {
    this.has = (...n) => !page || n.includes(page) || n.includes(page - 1);
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false;
    const fl = gl.extensions.has('EXT_color_buffer_float') && gl.extensions.has('OES_texture_float_linear');
    const o = { type: fl ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.H = new THREE.WebGLRenderTarget(HW, HH, o); this.N = new THREE.WebGLRenderTarget(HW, HH, { ...o, type: THREE.HalfFloatType });
    const u = this.u = {
      G0: { value: v4() }, G1: { value: v4() }, TR: { value: v4() }, TP: { value: 0 }, sa: { value: 1 }, sb: { value: 1 }, way: { value: 0 }, time: { value: 0 }, br: { value: 0 }, DY: { value: new V3(1, 1, 1) }, ST: { value: v4() }, bk: { value: 1 }, NZ: { value: null }, TK: { value: 0 }, MN: { value: v4() }, GT: { value: -1 }, SW: { value: new THREE.Vector4(0, 0, 1, 0) }, swf: { value: 0 },
      txt: { value: null }, prof: { value: null }, boxT: { value: null }, TX: { value: v4() }, Ua0: { value: v4() }, Ua1: { value: v4() }, Ub0: { value: v4() }, Ub1: { value: v4() }, BX: { value: new THREE.Vector4(-.5, -5.6, 9, 9) }, bmix: { value: 1 }, psz: { value: 1 }, mode: { value: 0 }, amt: { value: 0 },
      H: { value: this.H.texture }, N: { value: this.N.texture }, L: { value: new V3(0, 1, 0) }, MD: { value: new V3(0, 0, -1) }, px: { value: new THREE.Vector2(1 / HW, 1 / HH) }, LS: { value: new THREE.Vector4(5, 9, .7, 0) },
      VP: { value: new THREE.Matrix4() }, IVP: { value: new THREE.Matrix4() }, eye: { value: new V3() }, A: { value: Array.from({ length: 8 }, v4) }, B: { value: Array.from({ length: 8 }, v4) },
      WN: { value: v4() }, Q: { value: new THREE.Vector4(1.15, 1.15, 100, 0) }, SM: { value: 0 }, NB: { value: new THREE.Vector2(1.1 / HW, 1.1 / HH) }
    };
    this.heights = {}; this.pN = quad(THREE, normalFrag, u); this.SH = new THREE.WebGLRenderTarget(640, 400, { ...o, type: THREE.HalfFloatType }); u.SH = { value: this.SH.texture }; this.pL = quad(THREE, shadeFrag, u); this.pS = quad(THREE, skyFrag, u, { depthTest: true, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}' }); this.bakeNoise();
    const g = sheet();
    this.mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: meshVert(), fragmentShader: meshFrag.replace('void main(){', NAP + 'void main(){').replace('TINTS', TINTS).replace('WATER', WATER), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, this.mat); mesh.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(mesh);
    this.cam = new THREE.PerspectiveCamera(36, 16 / 9, .05, 200);
    this.bloom = new Bloom(THREE, gl, { samples: 4, levels: 5, finish: FINISH, values: { tm: { value: 0 }, grain: { value: .018 }, dim: { value: 1 }, vig: { value: .5 }, lift: { value: new V3() } } });
    this.fin = this.bloom.out.mat.uniforms; this.extra = []; this.makeDust(); this.makeBoxes(); this.makeStrands();
  }
  /** value noise: the hash of the four corners of each of 256 x 256 cells, so that the shaders read once instead of hashing four times */
  bakeNoise() {
    const N = 256, fr = x => x - Math.floor(x), H = new Float32Array(N * N), d = new Float32Array(N * N * 4), sg = i => i < 128 ? i : i - 256;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = fr(sg(x) * .1031), b = fr(sg(y) * .1031), c = a; const k = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += k; b += k; c += k; H[y * N + x] = fr((a + b) * c); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, x1 = (x + 1) & 255, y1 = (y + 1) & 255; d[o] = H[y * N + x]; d[o + 1] = H[y * N + x1]; d[o + 2] = H[y1 * N + x]; d[o + 3] = H[y1 * N + x1]; }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; this.u.NZ.value = t;
  }
  makeStrands() {
    this.strands = [[1, () => hair(4.30, -5.85)], [3, () => lashes(2.02, 1.05, -2.35, 2.45, 1.02, .030)]].filter(([k]) => this.has(k)).map(([k, make]) => {
      const g = make();
      const m = new THREE.ShaderMaterial({ uniforms: { ...this.u, HK: { value: k } }, vertexShader: hairVert, fragmentShader: hairFrag, side: THREE.DoubleSide }), o = new THREE.Mesh(g, m); o.frustumCulled = false; const s = new THREE.Scene(); s.add(o); s.userData.k = k; return s;
    });
  }
  makeDust() {
    const n = 9000, a = new Float32Array(n * 4), r = seeded(36); for (let i = 0; i < n * 4; i++) a[i] = r();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true });
    const p = new THREE.Points(g, m); p.frustumCulled = false; this.dust = new THREE.Scene(); this.dust.add(p); this.dustGeo = g; this.extra.push(this.dust);
  }
  makeBoxes() {
    // fifty boxes: 5x3, 5x3, 5x2, 3x2, 2x2 ; the first thirty (two full layers) are the pile of 2021
    const r = seeded(8), L = [[5, 3, 1.03], [5, 3, 1.03], [5, 2, 1.04], [3, 2, 1.05], [2, 2, 1.06]], box = this.box = []; const cx = 4.35, cz = -1.75, s = .94;
    L.forEach(([a, b, d], k) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) box.push({ x: cx + (i - (a - 1) / 2) * d + (r() - .5) * .10 + (k === 3 ? .25 : k === 4 ? -.1 : 0), z: cz + (j - (b - 1) / 2) * d + (r() - .5) * .10 - (k > 1 ? .42 : 0), y: -.38 + s * (k + .5), ry: (r() - .5) * .22, c: r(), k, o: r() }); });
    const g = softBox(.065), at = new Float32Array(50 * 4), pal = ['#F6EDD6', '#918ABA', '#5B5690', '#CBC8DE', '#B8718A'];
    box.forEach((b, i) => { const c = lin(pal[Math.floor(b.c * 4.99)]); at.set([c[0], c[1], c[2], b.o], i * 4); });
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(at, 4));
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: boxVert, fragmentShader: boxFrag }); const im = this.boxes = new THREE.InstancedMesh(g, m, 50); im.frustumCulled = false; this.boxScene = new THREE.Scene(); this.boxScene.add(im); this.extra.unshift(this.boxScene);
    this.boxS = s; this.o3 = new THREE.Object3D(); if (this.has(8)) this.bakeBoxTops();
  }
  /** how high the pile stands over every spot (50 boxes in r, 30 in g): for its shadow */
  bakeBoxTops() {
    const box = this.box, s = this.boxS, N = 256, [bx, bz, bw, bh] = this.u.BX.value.toArray(), bake = cnt => { const c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#000'; q.fillRect(0, 0, N, N); for (const b of box.slice(0, cnt)) { const v = Math.round((b.y + s / 2 + .5) / 6 * 255); q.save(); q.translate((b.x - bx) / bw * N, (b.z - bz) / bh * N); q.rotate(-b.ry); q.fillStyle = `rgb(${v},${v},${v})`; const e = s / bw * N; q.fillRect(-e / 2, -e / 2, e, e); q.restore(); } const c2 = document.createElement('canvas'); c2.width = c2.height = 128; c2.getContext('2d').drawImage(c, 0, 0, 128, 128); q.globalAlpha = 1; q.imageSmoothingQuality = 'high'; q.drawImage(c2, 0, 0, N, N); return q.getImageData(0, 0, N, N).data; };
    const A = bake(50), Bk = bake(30), d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = A[i * 4]; d[i * 4 + 1] = Bk[i * 4]; d[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.u.boxT.value = t;
  }
  /** f(i, box) -> { y, s, r } : how far above its place, how big, how tilted */
  setBoxes(f) { const o = this.o3; this.box.forEach((b, i) => { const q = f(i, b); o.position.set(b.x + (q.x || 0), b.y + (q.y || 0), b.z + (q.z || 0)); o.rotation.set(q.r || 0, b.ry + (q.r || 0) * .6, (q.r || 0) * .7); o.scale.setScalar(Math.max(this.boxS * (q.s ?? 1), 1e-4)); o.updateMatrix(); this.boxes.setMatrixAt(i, o.matrix); }); this.boxes.instanceMatrix.needsUpdate = true; }
  /** where the pointer touches the ground */
  ground(x, y, h = 0) { const v = new V3(x / 640 - 1, 1 - y / 360, .5).unproject(this.cam), p = this.cam.position, d = v.sub(p); if (d.y > -1e-3) return [0, 99]; const s = (h - p.y) / d.y; return [p.x + d.x * s, p.z + d.z * s]; }
  resize(res) { this.u.psz.value = res; this.gl.setPixelRatio(res); this.gl.setSize(1280, 720, false); this.bloom.resize(Math.round(1280 * res), Math.round(720 * res)); }
  /** the wedge of ground the camera sees */
  view(p, t, fov, hmax = 1.2, far = 60, wide = 1.12) {
    const c = this.cam; c.fov = fov; c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(...t); c.updateMatrixWorld(); c.updateProjectionMatrix();
    const u = this.u, f = new V3(0, 0, -1).applyQuaternion(c.quaternion), up = new V3(0, 1, 0).applyQuaternion(c.quaternion), r = new V3(1, 0, 0).applyQuaternion(c.quaternion), th = Math.tan(fov * Math.PI / 360), tw = th * 16 / 9;
    u.VP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); u.IVP.value.copy(u.VP.value).invert(); u.eye.value.copy(c.position);
    const k = p[1] / Math.max(up.y, .08), ax = p[0] - up.x * k, az = p[2] - up.z * k; let fl = Math.hypot(f.x, f.z) || 1e-6; const fx = f.x / fl, fz = f.z / fl;
    const hit = (sy, sx, y0) => { const d = f.clone().addScaledVector(up, sy * th).addScaledVector(r, sx * tw); if (d.y > -1e-3) return null; const s = (y0 - p[1]) / d.y; return [p[0] + d.x * s, p[2] + d.z * s]; };
    const al = q => (q[0] - ax) * fx + (q[1] - az) * fz, sd = q => Math.abs(-(q[0] - ax) * fz + (q[1] - az) * fx);
    const b = hit(-1, 1, 0) || [p[0], p[2]], bh = p[1] > hmax ? hit(-1, 0, hmax) : null, top = hit(1, 0, -.3);
    const tan = sd(b) / al(b) * wide; let near = Math.max((bh ? Math.min(al(bh), al(b)) : al(b) * .3) * .94, .12), fl2 = al([p[0], p[2]]) + far, fr = top ? Math.min(al(top) * 1.04, fl2) : fl2;
    u.G0.value.set(ax, az, fx, fz); u.G1.value.set(near, Math.log(fr / near), tan, 0);
  }
  /** the moon stays round wherever it stands: its place and size on the screen */
  moon(md, fov) { const v = new V3(md[0], md[1], md[2]).normalize().multiplyScalar(80).add(this.cam.position).applyMatrix4(this.cam.matrixWorldInverse), z = -v.z; if (z < 1) { this.u.MN.value.set(0, 0, 1, 0); return; } const k = 1 / Math.tan(fov * Math.PI / 360); this.u.MN.value.set(v.x / z * k * 9 / 16, v.y / z * k, .0992 * k, 1); }
  project(x, y, z) { const v = new V3(x, y, z).project(this.cam); return [(v.x * .5 + .5) * 1280, (.5 - v.y * .5) * 720, v.z]; }
  render({ bloom = .25, threshold = .75 } = {}) {
    const gl = this.gl, u = this.u, a = u.sa.value, b = u.sb.value, x = a === b ? Math.max(1, a - 1) : Math.min(a, b); u.way.value = a === b ? (a === x ? 0 : 2) : a < b ? 0 : 1;
    (this.heights[x] ||= quad(THREE, heightFrag(SCENES, x), u)).render(gl, this.H); this.pN.render(gl, this.N); this.pL.render(gl, this.SH);
    gl.setRenderTarget(this.bloom.input); gl.clear(true, true, false); gl.render(this.scene, this.cam); for (const s of this.strands) if (s.visible) gl.render(s, this.cam); if (this.boxScene.visible) gl.render(this.boxScene, this.cam); gl.render(this.pS.scene, this.pS.camera); if (this.dust.visible) gl.render(this.dust, this.cam);
    this.bloom.render(null, { strength: bloom, threshold });
  }
}
/** small wrinkles that run away from the ends of the strokes: [line, letter, x and y from the middle of the letter in em, angle, length in em] */
const TAILS = [[0, 0, -.40, .33, 172, .20], [0, 0, -.38, .36, 148, .13], [0, 3, .42, -.10, -14, .20], [0, 3, .40, .02, 16, .13], [1, 0, -.36, -.30, 196, .17], [1, 0, -.30, .40, 160, .20], [1, 3, .40, .42, 62, .16], [1, 3, .42, -.38, -32, .20], [2, 0, -.40, .40, 164, .22], [2, 0, -.42, -.02, 186, .14], [2, 3, .40, .42, 40, .22], [2, 3, .41, .10, 4, .24], [2, 3, .40, -.40, -36, .17]];
function tails(g0, lines, w, h, size, lead, x0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (const [l, i, dx, dy, an, ln] of TAILS) {
    const a = g0.measureText(lines[l].slice(0, i)).width, b = g0.measureText(lines[l].slice(0, i + 1)).width, A = an * Math.PI / 180; let x = x0 + (a + b) / 2 + dx * size, y = h / 2 + (l - (lines.length - 1) / 2) * size * lead + dy * size, d = A; const n = 60;
    for (let k = 0; k < n; k++) { const u = k / n, r = 13 * (1 - u) + 2; const q = g.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, `rgba(255,255,255,${(.10 * Math.min(1, u * 6) * (1 - u * .7)).toFixed(3)})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); d += .012 * (an % 2 ? 1 : -1) * (i ? 1 : -1); x += Math.cos(d) * ln * 1.7 * size / n; y += Math.sin(d) * ln * 1.7 * size / n; }
  }
  return g.getImageData(0, 0, w, h).data;
}
/** text as a soft relief: r = distance to the outline (0..1, .5 = edge), g = calm area around the words */
export function textRelief(lines, { w = 2048, h = 1024, size = 300, lead = 1.16, x = 40, font = 'Title', range = 26, track = -.03 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = size * .026; g.font = `300 ${size}px ${font}`; g.letterSpacing = (track * size) + 'px'; g.textBaseline = 'middle';
  const y0 = h / 2 - (lines.length - 1) / 2 * size * lead; lines.forEach((l, i) => { g.fillText(l, x, y0 + i * size * lead); g.strokeText(l, x, y0 + i * size * lead); });
  const tl = tails(g, lines, w, h, size, lead, x), D = distance(c, 200), d = new Uint8Array(w * h * 4), o = new Uint32Array(d.buffer), [xa, ya, xb, yb] = D.box; // one distance for both: the relief and the wide calm around it
  for (let i = 0; i < w * h; i++) o[i] = 0xff000000 + tl[i * 4] * 0x10000; // far from every letter only the wrinkles are left
  for (let r = ya; r < yb; r++) for (let i = r * w + xa, e = r * w + xb; i < e; i++) { const v = D.d[i], a = 128 + v / range * 127, b = 128 + v / 200 * 127, p = a <= 0 ? 0 : a >= 255 ? 255 : a + .5 | 0, q = b <= 0 ? 0 : b >= 127.5 ? 255 : (b + .5 | 0) * 2; d[i * 4] = p; d[i * 4 + 1] = q; }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = false; t.needsUpdate = true; return t;
}
