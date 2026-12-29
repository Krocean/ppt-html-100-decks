import * as THREE from 'three';
import { Post } from './post.js';
import { G, initFibre } from './knit.js';
export class World {
  constructor(canvas) {
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.info.autoReset = true;
    initFibre(); this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#1b1715'); this.cam = new THREE.PerspectiveCamera(36, 16 / 9, .1, 60); this.post = new Post(gl);
    const k = this.key = new THREE.DirectionalLight('#fff0dc', 3); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .02; k.shadow.radius = 3; this.scene.add(k, k.target);
    this.hemi = new THREE.HemisphereLight('#fff6ea', '#8a6f52', 1); this.scene.add(this.hemi);
    this.pt = [0, 1].map(() => { const p = new THREE.PointLight('#ffcf80', 0, 12, 1.6); this.scene.add(p); return p; });
    this.sets = {}; this.tmp = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; this.pins = [];
  }
  resize(S) { this.gl.setPixelRatio(1); const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); this.gl.setSize(w, h, false); this.post.resize(w, h); this.res = S.res; }
  /** l: {key:[colour, strength], from:[x,y,z] direction to the light, at:[x,y,z], size, sky, ground, amb, p:[[colour,strength,x,y,z,range],..], bg} */
  light(l) {
    const { key, hemi } = this; key.color.set(l.key[0]); key.intensity = l.key[1]; const d = this.tmp[0].set(...l.from).normalize(), s = l.size; key.target.position.set(...l.at); key.position.copy(key.target.position).addScaledVector(d, s * 3); const c = key.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = s * .4; c.far = s * 6.5; c.updateProjectionMatrix(); key.shadow.normalBias = s * (l.nb ?? .004); key.shadow.bias = l.bias ?? -.0007; key.shadow.radius = l.soft ?? 3; key.target.updateMatrixWorld(); key.shadow.intensity = l.shadow ?? 1;
    hemi.color.set(l.sky); hemi.groundColor.set(l.ground); hemi.intensity = l.amb; this.pt.forEach((p, i) => { const q = l.p && l.p[i]; p.intensity = q ? q[1] : 0; /* a lamp that is out stays in the scene: with another number of lights every material would need a second program */ if (q) { p.color.set(q[0]); p.position.set(q[2], q[3], q[4]); p.distance = q[5]; } }); this.scene.background.set(l.bg);
    G.uL.value.copy(d); G.uLc.value.set(l.key[0]).multiplyScalar(l.key[1] / Math.PI * 1.0); G.uAm.value.set(l.sky).multiplyScalar(l.amb / Math.PI * .8);
  }
  camera(p, t, fov, roll = 0, up = 0) { const c = this.cam; c.position.set(...p); c.up.set(Math.sin(roll), Math.cos(roll), 0); if (up > 0) c.up.set(0, 1 - up, -up).normalize(); c.lookAt(...t); c.fov = fov; const d = Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]); c.near = Math.max(.004, Math.min(.12, d * .06)); c.far = 95; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  /** stage pixels of a world point */
  px(v) { const q = this.tmp[1].copy(v).project(this.cam); return [(q.x * .5 + .5) * 1280, (.5 - q.y * .5) * 720, q.z]; }
  render(o) { this.post.render(this.scene, this.cam, o); }
}
/** hang an element on four world corners (top left, top right, bottom right, bottom left) */
export function pin(W, el, w, h, c) {
  const p = c.map(v => W.px(v)); if (p.some(q => q[2] > 1 || q[2] < -1)) { el.style.visibility = 'hidden'; return; } el.style.visibility = '';
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3; const f = n => +n.toFixed(7);
  el.style.transform = `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(f).join()})`;
}
