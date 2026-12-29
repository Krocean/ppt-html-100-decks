import * as THREE from 'three';
import { createStage, sceneBlocks, span, smoother, smooth, easeOut, easeIn, mix, clamp } from './stage.js';
import { Bloom } from './fx.js';
import { cabin, scan, skin, WHEEL } from './cabin.js';
import { street, ground, dice, Bag, P } from './city.js';
import { N, TURN, toSet, others, ruled, shuffle } from './points.js';
import { crossing, rings, posts, brake, nines, wall, towns, last, THINGS, WEEKS, RK, yearY, ROAD, WALLZ, STEP, RISE } from './sets.js';
import { landDots } from './globe.js';
import { GLOBE_V, CLOUD_V, CLOUD_F, BODY_V, SKIN_V, BLACK_F, PAINT_V, PAINT_F, LINE_V, LINE_F, LAP_V, LAP_F, FINISH } from './shaders.js';
import { buildText, drawText, quiet } from './text.js';
const $ = s => document.querySelector(s), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let gl, scene, cam, bloom, show, U, main, extra, UX, bodies, skinMesh, globe, fan, lap, TX;
const paints = {}, TMP = new THREE.Vector3();

/* ---------- point sets: each is made when it is asked for the first time, because the page of one slide on a Mac needs only two or three of them ---------- */
const once = f => { let v; return () => v || (v = f()); };
function cabinBag() {
  const b = new Bag(80000), R = dice(11), put = (x, y, z, f, up) => { b.add(x, y, z, .05 + 1.7 * Math.pow(1 - f, 1.6) + (up > 0 ? .6 * up * up : 0), 0, 0, R()); };
  scan(put);
  const c = Math.cos(WHEEL.tilt), s = Math.sin(WHEEL.tilt), w = (x, y, z, i) => b.add(WHEEL.x + x, WHEEL.y + y * c - z * s, WHEEL.z + y * s + z * c, i, 4, 0, R());
  for (let i = 0; i < 260; i++) for (let j = 0; j < 9; j++) { const a = i / 260 * 6.2832, t = j / 9 * 6.2832, r = WHEEL.r + Math.cos(t) * .0145; w(Math.cos(a) * r, Math.sin(a) * r, Math.sin(t) * .0145, .9 + (i % 65 < 2 ? 1.4 : 0)); }
  for (const a of [Math.PI, 0, -Math.PI / 2]) for (let i = 0; i < 60; i++) for (let j = -2; j <= 2; j++) { const q = .035 + i / 60 * .14, o = j * .009; w(Math.cos(a) * q - Math.sin(a) * o, Math.sin(a) * q + Math.cos(a) * o, .012, .7); }
  for (let i = 0; i < 700; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * .055; w(Math.cos(a) * q * 1.2, Math.sin(a) * q * .85, .02, .45); }
  return b;
}
function nineMask() { const c = document.createElement('canvas'); c.width = 80; c.height = 100; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.font = '120px Title'; g.textAlign = 'center'; const m = g.measureText('9'), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = 98 / h; g.setTransform(k, 0, 0, k, 40, 99); g.fillText('9', 0, -m.actualBoundingBoxDescent); const px = g.getImageData(0, 0, 80, 100).data, on = (x, y) => x >= 0 && y >= 0 && x < 80 && y < 100 && px[(y * 80 + x) * 4 + 3] > 120, out = []; for (let y = 0; y < 100; y++) for (let x = 0; x < 80; x++) if (on(x, y)) { const e = !(on(x - 2, y) && on(x + 2, y) && on(x, y - 2) && on(x, y + 2)); for (let q = 0; q < (e ? 3 : 1); q++) out.push([(x - 40) / 100, .5 - y / 100, e ? 1 : 0]); } return out; }
const cabinPoints = once(cabinBag), home = once(() => {              // scene 1: the cabin, the rings on the ground and as much of the street as fits; the rest of the street is `extra`
  const st = street(7, 1.5), mix = shuffle(st.b.n, 1), m = new Bag(N).join(cabinPoints()); ground(m, { r0: .8 }); const left = N - m.n; m.pick(st.b, mix, left);
  return { set: toSet(m, N), rest: others(st.b, mix, left), boxes: st.boxes };
});
const MAKE = { 2: crossing, 3: rings, 4: posts, 5: brake, 6: n => nines(n, nineMask()), 7: wall, 8: towns, 9: n => last(n, cabinPoints()) }, sets = {}, strips = {};
const setOf = k => sets[k] || (sets[k] = k === 1 ? home().set : toSet(MAKE[k](N), N));
const ruledBy = (k, how) => strips[k + how.join()] || (strips[k + how.join()] = ruled(setOf(k), how));      // two turns in a row often rule the picture between them in the same way
const turn = k => [ruledBy(k - 1, TURN[k][0]), ruledBy(k, TURN[k][1])];

/* ---------- words made of the same light ---------- */
function drawWords(c, text, font, spacing, ref) { const w = c.width, h = c.height, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = font; g.letterSpacing = spacing; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(text), hh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, ww = m.actualBoundingBoxRight + m.actualBoundingBoxLeft; const rm = ref ? g.measureText(ref) : null, rw = rm ? Math.max(ww, rm.actualBoundingBoxRight + rm.actualBoundingBoxLeft) : ww; g.setTransform(w * .985 / rw, 0, 0, h * .97 / hh, w / 2, h / 2); g.fillText(text, -(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, m.actualBoundingBoxAscent - hh / 2); }
/** o: scene, mode 0 road / 1 ring on the ground / 2 on a cylinder / 3 upright wall, box, rad, gain, scale, lat (rows), white, w, h */
function words(name, text, o) {
  const c = document.createElement('canvas'); c.width = o.w || 1600; c.height = o.h || 600; const font = (o.font || '300px Title'), sp = o.sp || '-5px'; drawWords(c, text, font, sp, o.ref);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter;
  const geo = new THREE.PlaneGeometry(1, 1, o.mode === 1 || o.mode === 2 ? 48 : 1, o.mode ? 4 : 60), mat = new THREE.ShaderMaterial({ uniforms: { ...U, uTex: { value: t }, uBox: { value: new THREE.Vector4(...o.box) }, uK: { value: 0 }, uMode: { value: o.mode || 0 }, uRad: { value: o.rad || 0 }, uFront: { value: 0 }, uInner: { value: 0 }, uScale: { value: o.scale || 1 }, uLat: { value: o.lat || 64 }, uWhite: { value: o.white ?? .24 }, uGain: { value: o.gain || 1 }, uTaper: { value: o.taper || 1 } }, vertexShader: PAINT_V, fragmentShader: PAINT_F, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); paints[name] = { m, o, u: mat.uniforms, text, set(s) { if (s === this.text) return; this.text = s; drawWords(c, s, font, sp, o.ref); t.needsUpdate = true; } };
}

/* ---------- the parts of the world that belong to one scene ---------- */
const v = x => ({ value: x });
const points = (A, n, un) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', A.p); g.setAttribute('aP', A.p); g.setAttribute('aD', A.d); g.setAttribute('bP', A.p); g.setAttribute('bD', A.d); g.setDrawRange(0, n); g.boundingSphere = new THREE.Sphere(); const pt = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: un, vertexShader: CLOUD_V, fragmentShader: CLOUD_F, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); pt.frustumCulled = false; pt.renderOrder = 2; scene.add(pt); return pt; };
/** scene 1: the rest of the street, and black bodies so that nobody looks through the houses */
const makeStreet = once(() => {
  const { rest, boxes } = home(); extra = points(rest, rest.p.count, UX);
  const g = new THREE.InstancedBufferGeometry(), bx = new THREE.BoxGeometry(2, 1, 2); bx.translate(0, .5, 0); g.index = bx.index; g.setAttribute('position', bx.attributes.position); const n = boxes.length, a = new Float32Array(n * 4), h = new Float32Array(n); boxes.forEach((b, i) => { a.set([b[0], b[1], b[2], b[3]], i * 4); h[i] = b[4]; }); g.setAttribute('iBox', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iH', new THREE.InstancedBufferAttribute(h, 1)); g.instanceCount = n;
  bodies = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uGrow: v(1) }, vertexShader: BODY_V, fragmentShader: BLACK_F, side: THREE.DoubleSide })); bodies.frustumCulled = false; scene.add(bodies); return bodies;
});
/** scenes 1 and 9: a black skin behind the points of the cabin */
const makeSkin = once(() => { const k = skin(cabin, [-.95, .25, -1.6], [.95, 1.62, .75], .045, .016), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(k.pos, 3)); g.setIndex(new THREE.BufferAttribute(k.idx, 1)); skinMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uSink: v(0) }, vertexShader: SKIN_V, fragmentShader: BLACK_F, side: THREE.DoubleSide })); skinMesh.frustumCulled = false; scene.add(skinMesh); return skinMesh; });
/** the opening: the globe and the lap around it */
const makeGlobe = once(() => {
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(landDots(52000), 3)); globe = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...U, uK: v(KP), uRoll: v(0), uOn: v(1) }, vertexShader: GLOBE_V, fragmentShader: CLOUD_F, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); globe.frustumCulled = false; globe.renderOrder = 2; scene.add(globe);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(P / 6.2832 * .97, 40, 24), new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: BLACK_F })); ball.position.y = -P / 6.2832; scene.add(ball); globe.ball = ball; }
  { // one lap: a thin tube along the road from a turn behind the car up to the car, and a ball at its head
    const pos = [], nor = [], idx = [], n = 520; for (let i = 0; i <= n; i++) for (let j = 0; j < 6; j++) { const a = j / 6 * 6.2832; pos.push(0, 0, (i / n - 1) * P); nor.push(Math.cos(a), Math.sin(a), 0); if (i < n) { const o = i * 6, q = (j + 1) % 6; idx.push(o + j, o + q, o + j + 6, o + q, o + q + 6, o + j + 6); } }
    const sp = new THREE.IcosahedronGeometry(1, 2), o = pos.length / 3, sa = sp.attributes.position; for (let i = 0; i < sa.count; i++) { pos.push(10, 0, 0); nor.push(sa.getX(i), sa.getY(i), sa.getZ(i)); idx.push(o + i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    lap = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uK: v(KP), uHead: v(0), uOn: v(0), uShut: v(0) }, vertexShader: LAP_V, fragmentShader: LAP_F, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide })); lap.frustumCulled = false; lap.renderOrder = 4; lap.visible = false; scene.add(lap); }
  return globe;
});
/** scene 2 */
const makeFan = once(() => { setOf(2);                       // fills THINGS
  // 41 steering angles, driven 3 seconds ahead with a bicycle model; the cost is how close each comes to a thing in the way
  const pos = [], w = [], l = []; for (let i = 0; i < 41; i++) { const st = (i - 20) / 20 * .42, pts = [[0, -2.4]]; let x = 0, z = -2.4, h = 0, best = 99; for (let k = 0; k < 40; k++) { const d = .62; h += Math.tan(st * Math.min(1, k / 12)) / 2.8 * d; x += Math.sin(h) * d; z -= Math.cos(h) * d; pts.push([x, z]); for (const o of THINGS) best = Math.min(best, Math.hypot(o.x - x, o.z - z)); } const c = clamp(1.5 - best * .42, 0, 1.5) + Math.abs(st) * 1.1; for (let k = 0; k < 40; k++) for (const e of [k, k + 1]) { pos.push(pts[e][0], .06, pts[e][1]); w.push(c); l.push(e / 40); } }
  const lo = Math.min(...w), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('w', new THREE.Float32BufferAttribute(w.map(q => q - lo), 1)); g.setAttribute('l', new THREE.Float32BufferAttribute(l, 1)); fan = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: { ...U, uFanT: v(0), uOn: v(1) }, vertexShader: LINE_V, fragmentShader: LINE_F, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); fan.frustumCulled = false; fan.renderOrder = 3; scene.add(fan); return fan;
});
const WORDS = [
  ['t1a', '지구 한 바퀴', { scene: 1, box: [0, 35.5, 19.6, 34], taper: .66, gain: 1.35, white: .4, w: 2048, h: 700, scale: 1.05 }],
  ['t1b', '36분마다', { scene: 1, box: [0, 81, 20.5, 48], gain: 1.7, white: .55, w: 1500, h: 600, scale: 1.05 }],
  ['t2a', '거리로 본다', { scene: 2, mode: 1, box: [.02, 21.4, 1.62, 8.6], gain: 1.2, scale: .95, w: 1800, h: 420, sp: '6px' }],
  ['t2b', '색이 아니라', { scene: 2, mode: 1, box: [.02, 36, 1.16, 13], gain: 1.3, scale: .95, w: 1800, h: 460, sp: '6px' }],
  ['t4a', '78', { ref: '78', scene: 4, box: [-3.4, -1.2, 5.4, 9], gain: 1.25, w: 700, h: 700, scale: 1.6 }],
  ['t4b', '9', { ref: '9', scene: 4, box: [3.5, -1.2, 2.9, 9], gain: 1.25, w: 400, h: 700, scale: 1.6 }],
  ['t7a', '11월 11일', { scene: 7, mode: 3, rad: WALLZ + .3, box: [0, 12.6, 17, 4.4], gain: 1.0, scale: 1.2, lat: 7, w: 2048, h: 560, white: .5 }],
  ['t7b', '고속도로의 문이 닫혔다', { scene: 7, mode: 3, rad: WALLZ + .3, box: [0, 7.6, 24.5, 3.9], gain: 1.25, scale: 1.2, lat: 8, w: 2048, h: 330, white: .8 }],
  ['t9a', '얼마나 안전해야', { scene: 9, mode: 3, rad: -60, box: [0, 27.2, 60, 10.2], gain: .85, scale: .9, lat: 2.3, w: 2048, h: 420, white: .35 }],
  ['t9b', '충분히 안전한가', { scene: 9, mode: 3, rad: -60, box: [0, 15.4, 60, 10.2], gain: .85, scale: .9, lat: 2.3, w: 2048, h: 420, white: .35 }]
];

/* ---------- smooth paths through keys: [t, ...values], never past a key ---------- */
function track(keys) { const n = keys[0].length - 1; return t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], p = keys[i - 1] || a, q = keys[i + 2] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h), out = []; for (let k = 1; k <= n; k++) { const sl = b[k] - a[k], lim = (m, s0) => sl * s0 <= 0 || sl * m <= 0 ? 0 : Math.sign(sl) * Math.min(Math.abs(m), 2.6 * Math.abs(sl), 2.6 * Math.abs(s0) * h), m0 = p === a ? 0 : lim((b[k] - p[k]) / (b[0] - p[0]) * h, (a[k] - p[k]) / (a[0] - p[0])), m1 = q === b ? 0 : lim((q[k] - a[k]) / (q[0] - a[0]) * h, (q[k] - b[k]) / (q[0] - b[0])), u2 = u * u, u3 = u2 * u; out.push((2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1); } return out; }; }
const KP = -2 * Math.PI / P, KUP = 1 / 104, SPEED = 9;
//                 eye x,y,z          look x,y,z        fov roll
const C1 = [.2, 1.27, 1.32, .1, 1.98, -8, 61, 0];
const introCam = track([[0, 0, 9, 7.5, 0, 0, -1.5, 54, .0], [.75, .4, 7, 7.6, 0, .3, -6, 60, .0], [1.4, 1.6, 1.6, 4, .4, 3.4, -14, 70, .02], [2.05, 0, 4.2, 2, 0, 11, -34, 80, -.03], [2.42, 0, 34, 6, 0, 16, -50, 82, -.02], [2.76, -8, 116, 52, 0, 10, -34, 74, -.08], [3.2, -118, 74, 80, -4, -46, -14, 56, -.12], [3.95, -176, 8, 88, 0, -66, 0, 50, -.04], [4.62, -52, 58, 40, 0, -3, -5, 58, .05], [5.15, -2, 11, 9, 0, 2.6, -9, 74, .03], [5.7, .2, 1.75, 1.95, .1, 2.2, -8, 72, 0], [6.6, ...C1]]);
const introBend = track([[0, 0], [2.0, 0], [3.1, KP], [4.3, KP], [5.1, 0], [6.4, KUP], [6.6, KUP]]);
const introRun = track([[0, 0], [1.0, 3], [2.0, 60], [2.7, 230], [3.1, 316], [4.3, 352], [5.1, 394], [6.6, 420]]);   // ends on P

/* ---------- each scene: camera and handles, as a function of the state only ---------- */
const V = S => S.user;
function eye(k, S) {
  const x = S.px, y = S.py, t = S.time, sway = Math.sin(t * .23);
  switch (k) {
    case 1: return [C1[0] + x * .10, C1[1] - y * .03, C1[2], C1[3] + x * .5, C1[4] - y * .3, C1[5], C1[6], 0];
    case 2: { const a = -.34 + x * .10 + sway * .02; return [Math.sin(a) * 41, 23 - y * 3, Math.cos(a) * 41, -2.5, 1.0, -9, 52, 0]; }
    case 3: { const a = .35 + x * .30 + t * .02; return [Math.sin(a) * 33, 2.6 - y * 1.5, Math.cos(a) * 33, Math.sin(a - 1.57) * 13, 16.5, Math.cos(a - 1.57) * 13, 76, 0]; }
    case 4: return [2.4 + x * 1.5, 8.6 - y * 1.0, 17, -.6 + x * 2, 1.2, -20, 60, 0];
    case 5: return [5.0 + x * .3, 4.4, 12.5, 4.3 + x * .3, 1.0, -3, 46, 0];
    case 6: return [72 + x * 3, 25 - y * 3, -38 - x * 4, -4, 34 - y, -76, 62, 0];
    case 7: return [x * 1.6, 4.6 - y * .6, 9.5, x * .6, 7.0, WALLZ, 62, 0];
    case 8: return [x * 3, 92, 12 + y * 3, x * 1.5, 0, 2.5 + y, 41, 0];
    default: return [.0 + x * .08, 1.22 - y * .03, 1.98, 0, 1.44 - y * .2, -8, 58, 0];
  }
}
const VIA = {
  2: [[.30, 0, 14, 7, 0, 3, -14, 74, .04], [.66, -22, 46, 34, 0, 0, -8, 56, -.03]],
  3: [[.45, 6, 40, 30, 0, 4, 0, 62, .10]],
  4: [[.50, 14, 12, 26, -2, 6, -10, 70, -.06]],
  5: [[.55, 0, 3.4, 13, 0, .6, -14, 56, 0]],
  6: [[.45, 28, 10, 8, 0, 8, -30, 62, .04]],
  7: [[.40, 30, 30, -10, 6, 20, -60, 74, .06], [.74, 4, 7, 9, 0, 7, -26, 72, 0]],
  8: [[.34, 0, 12, 15, 0, 6, -13, 66, 0], [.72, 0, 74, 34, 0, 0, -2, 50, 0]],
  9: [[.45, 4, 40, 12, -2, 0, -14, 56, .10], [.78, 0, 4.6, 5.4, 0, 1.2, -9, 66, .02]],
};
const ENTER = { 2: 2.8, 3: 2.5, 4: 2.5, 5: 2.4, 6: 2.4, 7: 2.4, 8: 2.6, 9: 2.8 };
const claims = S => V(S).kind ? [26, 2] : [78, 9];
function params(k, S, s4, m4, run) {
  const u = V(S);
  switch (k) {
    case 1: s4.set(KUP, run, .8, 1.05); m4.set(1.12, 0, 0, 0); break;
    case 2: s4.set(0, 0, .5, .95); m4.set(1.0, 0, 0, 0); break;
    case 3: s4.set(0, 0, .5, 2.5); m4.set(.92, yearY(mix(2023.8, 2027, u.year)) + .1, 0, 0); break;
    case 4: s4.set(0, 0, .5, .62); m4.set(1.1, u.miles, ...claims(S)); break;
    case 5: s4.set(0, 0, .5, 1.0); m4.set(.55, 0, 0, 0); break;
    case 6: s4.set(0, 0, .5, .78); m4.set(1.15, u.sense, 0, 0); break;
    case 7: s4.set(0, 0, .5, 1); m4.set(1.1, 0, 0, 0); break;
    case 8: s4.set(0, 0, .5, 1); m4.set(.86, GJ[Math.round(u.cal)][0], 0, 0); break;
    default: s4.set(0, run, .8, .8); m4.set(.72, Math.round(u.limit), 0, 0);
  }
}
export const GJ = [[1, '2026년 11월 30일, 첫 차가 나섰다', ''], [105, '2026년 11월 말까지 넘겨받은 차', ''], [120, '2026년 말까지, 국토부 계획', '목표 '], [200, '2027년 1월까지, 국토부 계획', '목표 ']];
const USER = { cam: 1, lidar: 1, radar: 1, fog: 0, night: 0, year: 1, miles: 1, kind: 0, sense: .42, cal: 3, limit: 9, hx: 0, hy: 7 };

createStage({
  slug: 'robotaxi', total: 9, intro: 6.6, enter: { ...ENTER, default: 2.4, '2>1': 2.8, '3>2': 2.5, '4>3': 2.5, '5>4': 2.4, '6>5': 2.4, '7>6': 2.4, '8>7': 2.6, '9>8': 2.8 }, user: USER,
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.setClearColor(0, 1);
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(60, 16 / 9, .06, 1400);
    const v4 = () => new THREE.Vector4(0, 0, .5, 1);
    U = { uTime: v(0), uBorn: v(1e3), uCab: v(1e3), uPulse: v(0), uPulseK: v(0), uAim: v(new THREE.Vector2(0, 10)), uAimK: v(0), uFar: v(60), uDive: v(0), uS: v([v4(), v4()]), uM: v([v4(), v4()]), uSense: v(new THREE.Vector4(1, 1, 1, 0)), uNight: v(0), uU: v(0), uPx: v(1.6), uWheel: v(0), uHub: v(V3(WHEEL.x, WHEEL.y, WHEEL.z)), uTilt: v(WHEEL.tilt), uClear: v(1), uQ: v(Array.from({ length: 18 }, () => new THREE.Vector4())), uQw: v(new Float32Array(18)), uQn: v(0), uDie: v(-1e3), uLift: v(0), uFlat: v(0), uSoft: v(0), uHit: v(new THREE.Vector2(0, 7)) };
    UX = { ...U, uDie: v(-1e3), uU: v(0) };
    const p = S.page, has = k => !p || p === k || p === k + 1;       // the page of slide K shows the turn from K - 1 and then scene K
    if (p) { if (p > 1) turn(p); setOf(p); } else for (let k = 2; k <= 9; k++) turn(k);
    main = points(setOf(p || 1), N, U);
    if (has(1)) makeStreet(); if (has(1) || has(9)) makeSkin(); if (p < 2) makeGlobe(); if (has(2)) makeFan(); WORDS.forEach(w => has(w[2].scene) && words(...w));
    bloom = new Bloom(THREE, gl, { levels: 5, finish: FINISH });
    show = sceneBlocks($('#stage')); TX = buildText(S, { claims, GJ, THINGS, WEEKS, RK, yearY, STEP, RISE });
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); bloom.resize(Math.round(1280 * S.res), Math.round(720 * S.res)); } },
  draw(S) {
    show(S);
    /* the deck is one line of time: going back plays the same turn in reverse */
    const back = S.from && S.scene < S.from, A = S.from && !S.settled ? (back ? S.scene : S.from) : S.scene, B = S.from && !S.settled ? (back ? S.from : S.scene) : A, u = A === B ? 0 : back ? 1 - S.p : S.p;
    const t = S.intro ? S.t : 99, run = S.time * SPEED + (S.intro ? introRun(t)[0] : 0);
    let c;
    if (S.intro) { c = introCam(t); const e = eye(1, S), q = smooth(span(t, 5.6, 6.6)); c = c.map((a, i) => a + (e[i] - C1[i]) * q); }
    else if (A === B) c = eye(A, S);
    else { const e = smooth(u) * .55 + smoother(u) * .45, v = B === A + 1 ? VIA[B] || [] : []; c = track([[0, ...eye(A, S)], ...v, [1, ...eye(B, S)]])(e); }
    cam.position.set(c[0], c[1], c[2]); cam.up.set(Math.sin(c[7]), Math.cos(c[7]), 0); if (Math.abs(c[0] - c[3]) + Math.abs(c[2] - c[5]) < .01) cam.up.set(0, 0, -1); cam.lookAt(c[3], c[4], c[5]); cam.fov = c[6]; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const on = k => k === A ? (A === B ? 1 : 1 - smooth(span(u, 0, .3))) : k === B ? smooth(span(u, .62, 1)) : 0;
    /* uniforms */
    U.uTime.value = S.time; U.uBorn.value = S.intro ? t - .03 : 1e3; U.uCab.value = S.intro ? t - 4.85 : 1e3;
    params(A, S, U.uS.value[0], U.uM.value[0], run % P); params(B, S, U.uS.value[1], U.uM.value[1], run % (B === 9 ? ROAD : P)); if (A === 9) U.uS.value[0].y = run % ROAD;
    if (S.intro) { U.uS.value[0].x = introBend(t)[0]; U.uS.value[0].z = mix(.5, .8, smooth(span(t, 4.2, 5.2))); }
    if (A === 1 && B === 2) U.uS.value[0].x = KUP * (1 - smooth(span(u, .05, .5)));
    const key = A * 10 + B; if (main.__k !== key) { main.__k = key; const [a, b] = B === A + 1 ? turn(B) : [setOf(A), setOf(B)], g = main.geometry; g.setAttribute('aP', a.p); g.setAttribute('aD', a.d); g.setAttribute('bP', b.p); g.setAttribute('bD', b.d); }
    U.uU.value = u; U.uLift.value = { 2: 2.4, 3: 9, 4: 3, 5: 1.2, 6: 8, 7: 7, 8: 5, 9: 4 }[B] || 5; U.uFlat.value = { 3: .5, 4: .25, 8: .3 }[B] || .12;
    U.uClear.value = A === 1 ? 1 : 0; U.uDive.value = S.intro ? smooth(span(t, 3.95, 4.3)) * (1 - smooth(span(t, 4.95, 5.4))) : 0;
    U.uPx.value = (A === 8 ? mix(1.55, 1.75, u) : B === 8 ? mix(1.75, 1.55, u) : 1.75) * S.res;
    U.uFar.value = S.intro ? 60 + 260 * smooth(span(t, 2.8, 3.2)) * (1 - smooth(span(t, 4.3, 4.9))) : (() => { const f = k => ({ 1: 60, 2: 95, 3: 70, 4: 40, 5: 60, 6: 130, 7: 60, 8: 200, 9: 75 }[k]); return mix(f(A), f(B), u); })();
    U.uSoft.value = Math.max(A === 4 && B === 5 ? Math.sin(Math.PI * u) * .55 : 0, 0) + .16 * on(5); U.uAim.value.y = A === 4 && B === 5 ? mix(16, 11, u) : 11;
    U.uWheel.value = Math.sin(S.time * .7) * .5 + Math.sin(S.time * 1.9) * .1;
    const us = V(S); U.uSense.value.set(us.lidar, us.cam, us.radar, us.fog); U.uNight.value = us.night; U.uHit.value.set(us.hx, us.hy);
    const per = B === 5 || A === 5 ? 3.4 : 2.2, ph = (S.time % 2.2) / 2.2; U.uPulse.value = 4 + 190 * Math.pow(ph, 1.25);
    const pk = k => ({ 1: 1, 2: 1.1, 3: .8, 4: .9, 5: .0, 6: .8, 7: .25, 8: .35, 9: .6 }[k]); U.uPulseK.value = (S.intro ? smooth(span(t, 5.2, 6.4)) : 1) * smooth(span(ph, 0, .06)) * (1 - smooth(span(ph, .6, 1))) * mix(pk(A), pk(B), u);
    U.uAim.value.x = Math.atan(S.px * 1.05); U.uAimK.value = on(1) * (S.intro ? smooth(span(t, 5.8, 6.6)) : 1);
    /* things that belong to one place */
    if (A === 1) makeStreet(); if (extra) extra.visible = A === 1; UX.uDie.value = A === B ? -1e3 : u * 2.8 - .12;
    if (bodies) { bodies.visible = A === 1 && u < .34; bodies.material.uniforms.uGrow.value = 1 - smooth(span(u, .02, .32)); }
    const cabOn = A === B ? (A === 1 || A === 9 ? 1 : 0) : A === 1 ? 1 - smooth(span(u, 0, .16)) : B === 9 ? smooth(span(u, .9, 1)) : 0; if (cabOn > .01) makeSkin(); if (skinMesh) { skinMesh.visible = cabOn > .01 && (!S.intro || t > 5.45); skinMesh.material.uniforms.uSink.value = 1 - cabOn; }
    if (S.intro) makeGlobe();
    if (globe) { const g = S.intro ? smooth(span(t, 2.75, 3.15)) * (1 - smooth(span(t, 4.4, 4.75))) : 0, q = globe.material.uniforms, k = U.uS.value[0].x; globe.visible = g > 0; globe.ball.visible = !!S.intro && k < KP * .985; q.uOn.value = g * 1.6; q.uK.value = k; q.uRoll.value = run * Math.PI * 2 / P; }
    if (lap) { const o = S.intro ? smooth(span(t, 3.0, 3.15)) * (1 - smooth(span(t, 4.8, 5.05))) : 0, q = lap.material.uniforms; lap.visible = o > 0; q.uOn.value = o; q.uK.value = U.uS.value[0].x; q.uHead.value = -P * (1 - (.35 * smooth(span(t, 3.05, 4.14)) + .65 * span(t, 3.05, 4.14))); q.uShut.value = smooth(span(t, 4.10, 4.18)) * (1 - smooth(span(t, 4.2, 4.65))); }
    { const g = on(2); if (g > .01) makeFan(); if (fan) { fan.visible = g > .01; fan.material.uniforms.uOn.value = g; fan.material.uniforms.uFanT.value = (S.time % 4.4) / 4.4; } }
    /* words */
    for (const w of WORDS) if (!paints[w[0]] && (w[2].scene === A || w[2].scene === B)) words(...w);
    if (paints.t4a) { const cl = claims(S); paints.t4a.set(String(Math.round(cl[0] * us.miles))); paints.t4b.set(String(Math.round(cl[1] * us.miles))); }
    for (const k in paints) { const q = paints[k], n = q.o.scene, w = q.u; let vis = n === A || n === B; w.uInner.value = 0; w.uFront.value = 1e4; w.uK.value = U.uS.value[0].x;
      const far = q.o.mode === 3 ? 60 : q.o.mode === 1 ? 44 : n === 4 ? 12 : 120;
      if (S.intro) { w.uFront.value = 170 * smooth(span(t, 5.15, 6.45)); vis = vis && t > 5.15; }
      else if (A !== B) { if (n === A) { w.uInner.value = far * span(u, 0, .34) + .001; vis = vis && u < .34; } else { w.uFront.value = far * 1.15 * span(u, .62, .97) + (u > .985 ? 1e4 * span(u, .985, 1) : 0); vis = vis && u > .62; } }
      q.m.visible = vis; }
    drawText(S, { A, B, u, cam, on }); { const q = S.intro ? smooth(span(t, 5.7, 6.4)) : 1; U.uQn.value = quiet(A, B, n => on(n) * q, U.uQ.value, U.uQw.value); }
    gl.setRenderTarget(bloom.input); gl.clear(); gl.render(scene, cam); bloom.render(null, { strength: .34, spread: .9 });
  }
});
