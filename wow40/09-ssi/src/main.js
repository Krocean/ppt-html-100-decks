import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, clamp, mix, seeded } from './stage.js';
import { HEIGHT, WAVES, SHADE, SOFT, GATHER, EVEN, SLOPE, FLOOR_V, FLOOR_F, BALL_V, BALL_F, DROP_V, DROP_F, COL_V, COL_F, GOAL_F, INK_F } from './shaders.js';
import { letters, roots, sampler, halves, TW, TH } from './relief.js';
import * as K from './world.js';
import { panels } from './text.js';
const { RAD } = K, $ = s => document.querySelector(s), v3 = (...a) => new THREE.Vector3(...a), v4 = () => new THREE.Vector4();
let gl, cam, world, U, qh, qw, qm, qs, qf, qg, qe, sets, now, BR, BT, LT, HT, GT, MT, RT, baked = '', waved = '', shot = '', floor, grids, goal, ball, inside, beads, drops, cols, hana, show, ui, P, seeds, qcam;
const V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';

function floorGeo(nx, ny) {                                // -1..1 with one more row on every side that runs far away
  const X = nx + 3, Y = ny + 3, pos = new Float32Array(X * Y * 3), far = new Float32Array(X * Y * 2), idx = new Uint32Array((X - 1) * (Y - 1) * 6), across = Float32Array.from({ length: X }, (_, i) => clamp((i - 1) / nx) * 2 - 1);
  // the far rows leave along their own side only
  for (let j = 0, k = 0; j < Y; j++) { const y = clamp((j - 1) / ny) * 2 - 1, fy = j === 0 || j === Y - 1 ? 1 : 0; for (let i = 0; i < X; i++, k++) { pos[k * 3] = across[i]; pos[k * 3 + 1] = y; far[k * 2] = i === 0 || i === X - 1 ? 1 : 0; far[k * 2 + 1] = fy; } }
  for (let j = 0, o = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++, o += 6) { const a = j * X + i; idx[o] = a; idx[o + 1] = a + 1; idx[o + 2] = a + X; idx[o + 3] = a + 1; idx[o + 4] = a + X + 1; idx[o + 5] = a + X; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('far', new THREE.BufferAttribute(far, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.SQRT2); return g;
}
const GRIDS = { fine: [544, 340], full: [480, 300], mid: [320, 200], low: [240, 150], stair: [560, 60], road: [480, 110] }, grid = k => grids[k] || (grids[k] = floorGeo(...GRIDS[k]));   // made when a picture needs it
function columnGeo(R, n = 128) {                          // a round bar with a soft upper edge: [radial, up, normal out, normal up] row by row
  const b = .07, rows = [[0, 0, 1, 0, 0], [0, -b, 1, 0, 1]]; for (let k = 1; k <= 8; k++) { const a = k / 8 * Math.PI / 2; rows.push([-b * (1 - Math.cos(a)), -b * (1 - Math.sin(a)), Math.cos(a), Math.sin(a), 1]); } rows.push([-R * 2, 0, 0, 1, 1]);
  const pos = [], prof = [], idx = []; rows.forEach((r, j) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pos.push(Math.cos(a), Math.sin(a), r[4]); prof.push(r[0], r[1], r[2], r[3]); if (j && i < n) { const p = j * (n + 1) + i, q = p - n - 1; idx.push(q, q + 1, p, q + 1, p + 1, p); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('prof', new THREE.Float32BufferAttribute(prof, 4)); g.setIndex(idx); return g;
}
/** up to four pictures of numbers in one texture; without any a single point stands in for a map that this page never reads */
const half = chs => { const on = chs.some(c => c), w = on ? TW : 1, h = on ? TH : 1, d = new Uint16Array(w * h * 4); chs.forEach((c, k) => { if (c) for (let j = 0; j < TH; j++) halves(c, j * TW, TW, d, (TH - 1 - j) * TW * 4 + k, 4); }); const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const quad = (frag, uniforms) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: V, fragmentShader: frag, depthTest: false, depthWrite: false })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; };

const BW = 400, BH = 250;
/** the skin of the milk: slopes of a fine, even noise, one tile */
function grain() {
  const n = 256, h = new Float32Array(n * n), rnd = seeded(31), k0 = new Int32Array(n), k1 = new Int32Array(n), f = new Float64Array(n);
  for (const [c, a] of [[32, 1], [64, .55], [128, .28]]) {
    const g = new Float32Array(c * c); for (let i = 0; i < c * c; i++) g[i] = rnd() - .5; for (let x = 0; x < n; x++) { const u = x * c / n; k0[x] = Math.floor(u); k1[x] = (k0[x] + 1) % c; f[x] = smooth(u - k0[x]); }
    for (let y = 0, o = 0; y < n; y++) { const j = k0[y] * c, J = k1[y] * c, r = f[y]; for (let x = 0; x < n; x++, o++) { const i = k0[x], I = k1[x], q = f[x]; h[o] += a * ((g[j + i] * (1 - q) + g[j + I] * q) * (1 - r) + (g[J + i] * (1 - q) + g[J + I] * q) * r); } }
  }
  const d = new Uint16Array(n * n * 4), sx = new Float32Array(n * n), sy = new Float32Array(n * n), w = q => q + n & n - 1; for (let y = 0, o = 0; y < n; y++) { const up = w(y + 1) * n, low = w(y - 1) * n; for (let x = 0; x < n; x++, o++) { sx[o] = (h[y * n + w(x + 1)] - h[y * n + w(x - 1)]) * 6; sy[o] = (h[up + x] - h[low + x]) * 6; } } halves(sx, 0, n * n, d, 0, 4); halves(sy, 0, n * n, d, 1, 4);
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export const project = (x, y, z) => { const q = v3(x, y, z).project(cam); return [(q.x * .5 + .5) * 1280, (.5 - q.y * .5) * 720, q.z]; };
/** where a pointer meets the floor (height z) */
export const pick = (sx, sy, z = 0) => { const a = v3(sx / 640 - 1, 1 - sy / 360, -1).unproject(cam), b = v3(sx / 640 - 1, 1 - sy / 360, 1).unproject(cam).sub(a); const t = (z - a.z) / b.z; return [a.x + b.x * t, a.y + b.y * t, t > 0]; };

function setCam(P, S) {
  const t = P.ct * RAD, a = P.ca * RAD, right = v3(Math.cos(a), Math.sin(a), 0), flat = v3(-Math.sin(a), Math.cos(a), 0), out = flat.clone().multiplyScalar(-Math.sin(t)).add(v3(0, 0, Math.cos(t))), up = flat.clone().multiplyScalar(Math.cos(t)).add(v3(0, 0, Math.sin(t)));
  cam.position.set(P.cx, P.cy, P.cz).addScaledVector(out, P.cd).addScaledVector(right, P.sx).addScaledVector(up, P.sy); cam.fov = P.cf; cam.near = .04; cam.far = 260; cam.updateProjectionMatrix(); cam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, out)); cam.updateMatrixWorld(true);
}
const sunv = (az, el) => v3(Math.cos(az * RAD) * Math.cos(el * RAD), Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD));

/** a soft mist that clears the ground behind a block of words: [left, top, right, bottom, reach, strength] in the picture */
const MIST = {
  1: [[40, 630, 410, 720, 46, .92], [722, 648, 930, 706, 44, .92]],
  4: [[760, 560, 1280, 720, 60, .95], [30, 10, 600, 150, 120, .97]], 5: [[30, 20, 480, 370, 90, .97], [40, 680, 430, 720, 90, .97], [400, 20, 640, 90, 60, .97]],
  8: [[40, 20, 800, 150, 60, 1], [140, 284, 584, 505, 40, .97], [870, 320, 1240, 440, 60, .97]]
};
function mist(S, u) {
  const run = S.from && !S.settled, lo = Math.min(S.from || S.scene, S.scene), hi = Math.max(S.from || S.scene, S.scene), w = run ? (S.dir > 0 ? S.p : 1 - S.p) : 1;
  let m = MIST[S.scene], k = 1; if (run) { const a = MIST[lo], b = MIST[hi], ka = a ? 1 - smooth(span(w, .04, .32)) : 0, kb = b ? smooth(span(w, .52, .86)) : 0; m = ka > kb ? a : b; k = Math.max(ka, kb); }
  if (S.intro && !S.settled) k = smooth(span(S.t, 4.9, 5.9));
  for (let i = 0; i < 3; i++) { const q = m && m[i]; if (q && k > .001) { u.uKeep.value[i].set(q[0], q[1], q[2], q[3]); u.uKeepS.value[i].set(k * q[5], q[4]); } else u.uKeepS.value[i].set(0, 1); } u.uKeepH.value = 720 * S.res;
}
const linear = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
/** the lightest grid that still carries the relief of the moment */
const gridOf = P => P.gi === 1 ? 'fine' : P.st > .001 && P.p0 + P.p1 + P.p2 < .01 && !P.q0 ? 'stair' : P.rd > .001 && P.ra < .5 && P.ct > 30 ? 'road' : P.ct < 24 && !P.crown && P.ss < .001 ? 'low' : P.tx < .001 && P.ss < .001 && P.st < .001 && !P.crown && P.ct < 60 ? 'mid' : 'full';
/** the first picture has finer maps than the rest */
function use(i) { if (now === i) return; now = i; baked = waved = shot = ''; const s = sets[i], u = U; [LT, HT, GT, RT, MT] = s.t; u.LX.value = LT.texture; u.HX.value = HT.texture; u.GX.value = GT.texture; u.MR.value = RT.texture; u.MX.value = MT.texture; u.px.value.set(1 / s.w, 1 / s.h); u.rp.value.set(1 / s.sw, 1 / s.sh); u.uLo.value = s.lo; }
function put(P, S) {
  mist(S, U);
  const T = S.time, Q = Math.floor(T * 15) / 15, u = U; setCam(P, S); use(P.gi > 0 || P.crown || (S.intro && P.tx > 0) ? 1 : 0); u.uGi.value = P.gi;                // Q: what only breathes is redrawn 15 times a second
  const quiet = P.tx > .5 ? 1 : .5, sway = Math.sin(Q * .23) * 5 * quiet + S.px * 16 * (1 - P.many), lift = Math.sin(Q * .31 + 1) * .8 * quiet - S.py * 3 * (1 - P.many);
  const el = Math.max(9, P.le + lift);
  u.uL.value.copy(sunv(P.la + sway, el)); u.uL2.value.copy(sunv(P.la2, P.le2)); u.uL3.value.copy(sunv(P.la3, P.le3)); u.uMany.value = P.many; u.uMaxT.value = P.mt; u.uAo.value = P.ao; u.uSss.value = P.sss; u.uSh.value.set(P.wrap, P.soft, 0);
  u.uShL.value.set(linear(P.sr), linear(P.sg), linear(P.sb)); u.uShA.value.set(linear(P.sr * .62), linear(P.sg * .62), linear(P.sb * .62)); u.uTone.value = P.tone; u.uMach.value = P.mach; u.uWord.value = P.word;
  { const a = P.ca * RAD, to = cam.position.clone().sub(v3(P.bx, P.by, P.bz)).normalize(), x = v3(Math.cos(a), Math.sin(a), 0); u.uCy.value.crossVectors(to, x).normalize(); u.uCx.value.crossVectors(u.uCy.value, to); }
  u.uFog.value.set(P.f0, P.f1); u.uEye.value.copy(cam.position); u.uD.value.set(P.dx, P.dy, P.dw, P.dw / 1.6); u.uEdge.value = P.edge; u.uT.value = Q;
  u.uB.value.set(P.bx, P.by, P.bz, P.br + P.shx);
  u.uTx.value.set(P.tx, P.txr, P.txc ? K.DROP[0] : 0, P.txc ? K.DROP[1] : 0); u.uTe.value = P.te; u.uSs.value.set(P.ss, P.ssc, P.ssx, P.ssy);
  K.PITS.forEach((q, i) => u.uPit.value[i].set(q[0], q[1], q[2], P['p' + i])); u.uLb.value.set(P.b0, P.b1, P.b2); u.uLn.value.set(P.ln, P.lnx, 0, 0);
  u.uSt.value.set(P.st, P.sty, .055, P.stw); for (let i = 0; i < 3; i++) u.uPt.value[i].set(P['q' + i + 'x'], P['q' + i + 'y'], P['q' + i], P.qr); u.uPm.value = P.pm;
  u.uRg.value.set(P.ra, P.rg * 1.06, P.gs, 0); u.uRd.value.set(P.rd, P.rb, P.ry, P.rk); u.uGround.value.x = P.gr;
  u.uCont.value.set(P.cont, .16, 60, 0); u.uRingInk.value.set(K.ZERO[0], K.ZERO[1], K.ZERO[2], P.zero);
  u.uRi.value.set(P.rix, P.riy, P.rir, P.ria); u.uDe.value.set(P.bx, P.by, P.br * 1.15, P.bz < P.br * 1.6 + 3.4 ? P.dent * clamp((P.br * 3 - P.bz + (P.surf || 0)) / P.br, 0, 1) : 0);
  // where the shadows have to look
  u.uCnt.value = P.tx > .3 && P.ss < .001 ? (P.gi === 1 ? 24 : 16) : 16; u.uFar.value = P.many > .001 && P.ss > .001 ? 1 : 0;
  const flat = P.tx < .001 && P.p0 < .001 && P.p1 < .001 && P.p2 < .001 && P.st < .001 && P.ra < .001 && P.rd < .001, dome = P.pm < 1 && (P.q0 || P.q1 || P.q2);
  u.uLod.value = 4; u.uTop.value = 4; { const wide = P.many > 0 ? 1 : P.pm > .5 ? 2 : 0; if (wide === 1) u.uS.value.set(0, 0, Math.max(P.dw, 8.4), Math.max(P.dw, 8.4) / 1.6); else if (wide) u.uS.value.set(.9, .6, 9, 9 / 1.6); else u.uS.value.copy(u.uD.value); }
  u.uBox2.value.set(P.ssx, P.ssy, 3.75 * P.ssc, 1.5 * P.ssc);
  if (flat && P.ss > .001 && !dome) { u.uBox.value.set(P.ssx, P.ssy, 3.75 * P.ssc, 1.5 * P.ssc); u.uTop.value = P.ss + .05; u.uLod.value = 1.2; }
  else if (flat && P.pm === 1 && P.ss < .001) { u.uBox.value.set((P.q0x + P.q2x) / 2, (P.q0y + P.q2y) / 2, Math.abs(P.q2x - P.q0x) / 2 + 1.1, Math.abs(P.q2y - P.q0y) / 2 + 1.1); u.uTop.value = 3.4; u.uLod.value = 2; }
  else if (P.edge) { u.uBox.value.set(P.dx, P.dy, P.dw, P.dw / 1.6); u.uTop.value = P.crown ? 2.6 : P.tx > .5 && !P.pond && !P.ss ? .75 + (S.user.rip.length ? .4 : 0) : P.tx > .5 && !P.ss ? 1.6 : P.ss > .001 && P.tx > .001 ? Math.max(P.ss + .05, P.tx * .75 * P.te) : 3.6; } else u.uBox.value.set(0, 0, 60, 60);
  // rings: opening (with the echoes from the four sides), a slow one around the ball, the visitor's
  const W = u.uW.value; W.forEach(w => w.set(0, 0, 0, 0)); let k = 0;
  if (P.pond) { const [x, y] = K.DROP, [t, a] = P.pond; [[x, y], [16 - x, y], [-16 - x, y], [x, 9 - y], [x, -9 - y]].forEach((q, i) => W[k++].set(q[0], q[1], t, a * (i ? .8 : 1))); }
  else { const per = 6.4, t = Q % per; if (P.dent > .01 && P.st < .01) W[k++].set(P.bx, P.by, t, .034 * smooth(t * 2) * (1 - smooth(span(t, 4.4, 6.2)))); }
  for (const r of S.user.rip) { const t = T - r[2]; if (t > 0 && t < 7 && k < 9) W[k++].set(r[0], r[1], t, .30 * (1 - smooth(span(t, 4, 7)))); }
  u.uCr.value.set(0, 0, 0, 0); if (P.crown) u.uCr.value.set(...P.crown);
  // the land is baked and stays until one of its numbers changes ; waves, slopes and shade follow every picture
  const key = [u.uD, u.uTx, u.uSs, u.uSt, u.uRg, u.uLn, u.uLb, u.uRd].map(q => q.value.toArray().join()).join() + u.uPit.value.concat(u.uPt.value).map(q => q.toArray().join()).join() + [P.pm, P.te, P.edge, P.tx > .001 ? Q : 0].join();
  const list = (...q) => q.map(x => x.value.toArray ? x.value.toArray().join() : x.value).join('|'), fresh = key !== baked;
  if (fresh) { baked = key; gl.setRenderTarget(LT); gl.render(qh, qcam); }
  const w2 = list(...W.map(value => ({ value })), u.uCr, u.uRi, u.uDe), moved = fresh || w2 !== waved; if (moved) { waved = w2; gl.setRenderTarget(HT); gl.render(qw, qcam); gl.setRenderTarget(GT); gl.render(qs, qcam); }
  const s2 = (P.gi > .001) + list(u.uCnt, u.uL, u.uL2, u.uL3, u.uFar, u.uMaxT, u.uSh, u.uBox, u.uBox2, u.uS, u.uTop, u.uLod); if (moved || s2 !== shot) { shot = s2; gl.setRenderTarget(RT); gl.render(qm, qcam); gl.setRenderTarget(MT); gl.render(qf, qcam); if (P.gi > .001) { gl.setRenderTarget(BR); gl.render(qg, qcam); u.uEv.value.set(-1.5, .5); u.BR.value = BR.texture; gl.setRenderTarget(BT); gl.render(qe, qcam); u.uEv.value.set(-.5, 1.5); u.BR.value = BT.texture; gl.setRenderTarget(BR); gl.render(qe, qcam); } } gl.setRenderTarget(null);
  floor.geometry = grid(gridOf(P)); goal.visible = P.dot > .01; goal.scale.setScalar(K.GOAL[2] * P.dot); goal.position.set(K.GOAL[0], K.GOAL[1], K.GOAL[2] * P.dot);
  ball.position.set(P.bx, P.by, P.bz); ball.scale.setScalar(P.br); ball.visible = P.bz < 26; inside.position.copy(ball.position); inside.scale.copy(ball.scale); inside.visible = ball.visible && cam.position.distanceTo(ball.position) < P.br * 1.1; // the lens is in the ball
  cols.forEach((c, i) => { const h = P['q' + i]; c.visible = P.pm > .02 && h > .02; c.material.uniforms.uCol.value.set(P['q' + i + 'x'], P['q' + i + 'y'], P.qr + .08, h * P.pm + .012 * P.pm); });
  // beads: the three given points ; drops: milk thrown up by the ball
  beads.visible = P.bead > .01; if (beads.visible) { const m = new THREE.Matrix4(), w = [P.q0, P.q1, P.q2], p = [0, 1, 2].map(i => [P['q' + i + 'x'], P['q' + i + 'y']]); p.forEach((q, i) => { const r = .17 * P.bead; m.makeScale(r, r, r).setPosition(q[0], q[1], K.hillAt(p, w, q[0], q[1]) + r * .8); beads.setMatrixAt(i, m); }); beads.instanceMatrix.needsUpdate = true; }
  drops.visible = P.fly > 0; if (drops.visible) { const m = new THREE.Matrix4(); seeds.forEach((s, i) => { const t = P.fly - s.t0; let r = t > 0 ? s.r : 0; const d = .55 + s.v * t, z = .3 + s.up * t - 4.6 * t * t; if (z < -.2) r = 0; r *= smooth(t * 8); m.makeScale(r, r, r * (1 + .5 * Math.max(0, .4 - t))).setPosition(K.DROP[0] + Math.cos(s.a) * d, K.DROP[1] + Math.sin(s.a) * d, z); drops.setMatrixAt(i, m); }); drops.instanceMatrix.needsUpdate = true; }
  gl.render(world, cam);
}
/** the ripples as the ink feels them */
export function swell(S, x, y) { let h = 0; for (const r of S.user.rip) { const t = S.time - r[2]; if (t <= 0 || t > 5) continue; const d = Math.hypot(x - r[0], y - r[1]) - 2.55 * t, w = .42 + .3 * t; h += Math.cos(3.1 * d) * Math.exp(-d * d / (w * w)) * Math.exp(-t * .8); } return h; }

createStage({
  slug: '09-ssi', total: 9, intro: 6.1, res: 1.5, enter: { default: 2.2, 2: 2.4, 3: 2.4, 4: 2.6, 5: 2.3, 6: 2.2, 7: 2.6, 8: 2.5, 9: 2.8 },
  user: { rip: [], sun: 10, pit: [0, 0, 0], era: .93, pts: [[-3.3, -2.5], [1.5, 2.0], [4.6, -.1]], price: 1, rootg: 1, bend: 0 },
  async init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = true; gl.setClearColor(new THREE.Color(250 / 255, 250 / 255, 248 / 255), 1);
    const f32 = gl.extensions.has('EXT_color_buffer_float'); gl.extensions.has('EXT_color_buffer_half_float'); gl.extensions.has('OES_texture_float_linear');
    const map = (w, h, type, format, o) => new THREE.WebGLRenderTarget(w, h, { type, format, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o }), fl = f32 ? THREE.FloatType : THREE.HalfFloatType, hf = THREE.HalfFloatType, near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    sets = [[1056, 660, 880, 550, 0], [1440, 900, 960, 600, .45]].map(([w, h, sw, sh, lo]) => ({ w, h, sw, sh, lo, t: [map(w, h, fl, THREE.RGFormat, near), map(w, h, fl, THREE.RGFormat, near), map(w, h, hf, THREE.RGBAFormat, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }), map(sw, sh, hf, THREE.RGBAFormat), map(sw, sh, hf, THREE.RGBAFormat)] }));
    [BR, BT] = [0, 1].map(() => map(BW, BH, hf, THREE.RGBAFormat));
    // the page of slide K on a Mac shows the way from K - 1 to K and then K: 하나 lies there on 1 and 2, SSI on 2 and 3, the roots on 7 and 8
    const has = (...k) => !S.page || k.includes(S.page), L = letters(has(1, 2) && { grow: 25, draw: g => { g.font = '100 560px Title'; g.letterSpacing = '-34px'; g.textAlign = 'left'; g.fillText('하나', 30, 556); } }, has(2, 3) && { grow: 11, width: 15, draw: g => { g.font = '100 250px Title'; g.letterSpacing = '26px'; g.textAlign = 'center'; g.fillText('SSI', TW / 2 + 13, TH / 2 + 90); g.textAlign = 'right'; g.letterSpacing = '0px'; const w = g.measureText('I').width; g.textAlign = 'center'; g.letterSpacing = '26px'; const all = g.measureText('SSI').width; g.textAlign = 'left'; g.letterSpacing = '0px'; g.lineWidth = 13; g.strokeText('I', TW / 2 + 13 + all / 2 - 26 - w, TH / 2 + 90); } });
    const T = has(7, 8) ? roots(2.2) : {}; hana = L.r && sampler(L.r); const f = v => ({ value: v }), four = n => Array.from({ length: n }, v4);
    U = { uD: f(v4()), uEdge: f(1), uT: f(0), TX: f(half([L.r, L.g, L.b, L.d])), RX: f(half([T.h, T.t])), uTx: f(v4()), uTe: f(1), uSs: f(v4()), uPit: f(four(3)), uSt: f(v4()), uPt: f(four(3)), uPm: f(0), uRg: f(v4()), uLn: f(v4()), uLb: f(v3()), uRd: f(v4()), uW: f(four(9)), uCr: f(v4()), uRi: f(v4()), uDe: f(v4()),
      LX: f(null), HX: f(null), MX: f(null), MR: f(null), rp: f(new THREE.Vector2()), bp: f(new THREE.Vector2(1 / BW, 1 / BH)), BR: f(BR.texture), BX: f(BR.texture), uEv: f(new THREE.Vector2()), NX: f(grain()), uGi: f(0), uLo: f(0), uS: f(v4()), px: f(new THREE.Vector2()), GX: f(null), uB: f(v4()), uL: f(v3()), uL2: f(v3()), uL3: f(v3()), uSh: f(v3()), uShL: f(v3()), uShA: f(v3()), uTone: f(0), uMach: f(0), uWord: f(0), uCx: f(v3()), uCy: f(v3()), uFar: f(0), uCnt: f(16), uEye: f(v3()), uMany: f(0), uMaxT: f(5), uBox: f(v4()), uBox2: f(v4()), uTop: f(3), uLod: f(4), uAo: f(1), uSss: f(0), uFog: f(new THREE.Vector2(60, 90)), uRingInk: f(v4()), uCont: f(v4()), uGround: f(v4()), uKeep: f(four(3)), uKeepS: f([0, 1, 2].map(() => new THREE.Vector2(0, 1))), uKeepH: f(720), uInk: f(1) };
    qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qh = quad(HEIGHT, U); qw = quad(WAVES, U); qm = quad(SHADE, U); qs = quad(SLOPE, U); qf = quad(SOFT, U); qg = quad(GATHER, U); qe = quad(EVEN, U); use(1); use(0); cam = new THREE.PerspectiveCamera(30, 16 / 9, .04, 260); world = new THREE.Scene();
    const mat = (vs, fs, o = {}, x = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...x }, vertexShader: vs, fragmentShader: fs, ...o });
    grids = {}; goal = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(DROP_V.replace('instanceMatrix*vec4', 'vec4').replace('mat3(instanceMatrix)*', ''), GOAL_F)); floor = new THREE.Mesh(undefined, mat(FLOOR_V, FLOOR_F, { side: THREE.DoubleSide })); ball = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), mat(BALL_V, BALL_F)); inside = new THREE.Mesh(ball.geometry, mat(BALL_V, INK_F, { side: THREE.BackSide }));
    const small = new THREE.SphereGeometry(1, 20, 14); beads = new THREE.InstancedMesh(small, mat(DROP_V, DROP_F), 3); const rnd = seeded(7); seeds = Array.from({ length: 46 }, (_, i) => ({ a: (i % 16 + .5 * rnd()) / 16 * Math.PI * 2 + .2, v: .8 + 1.5 * rnd(), up: 2.2 + 2.6 * rnd(), r: .025 + .06 * Math.pow(rnd(), 2), t0: .08 + .2 * rnd() })); drops = new THREE.InstancedMesh(small, mat(DROP_V, DROP_F, {}, { uInk: f(0) }), seeds.length);
    const cg = columnGeo(1); cols = [0, 1, 2].map(() => new THREE.Mesh(cg, mat(COL_V, COL_F, { side: THREE.DoubleSide }, { uCol: f(v4()) })));
    [floor, goal, ball, inside, beads, drops, ...cols].forEach(m => { m.frustumCulled = false; world.add(m); });
    show = sceneBlocks($('#stage')); ui = panels(S, { project, pick, swell, world: () => P });
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); } },
  draw(S) {
    show(S);
    if (S.intro && !S.settled) P = K.opening(S.t, S, hana);
    else if (S.from && !S.settled) { const lo = Math.min(S.from, S.scene), hi = Math.max(S.from, S.scene); P = K.between(lo, hi, S.dir > 0 ? S.p : 1 - S.p, S); }
    else P = K.pose(S.scene, S);
    put(P, S); ui(S, P);
  }
});
