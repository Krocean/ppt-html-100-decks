import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, mix, clamp, hash } from './stage.js';
import { Paint, Ground, Solids, brushAtlas, groundTile, OPEN } from './engine.js';
import { store, frame, table, litwall, ask } from './solids.js';
import { firstSea, inCup, cloud, isle, road, suns, onWords } from './worlds.js';
import { makePost } from './post.js';
import { harbor, DUSK, ROW, SEA } from './harbor.js';
import { POSE, TURN, opening, mixPose, texts, enter } from './scenes.js';

const $ = s => document.querySelector(s), W = 1280, H = 720;
let gl, cam, paint, ground, solids, post, blocks, world, cut = null, IV = new THREE.Matrix4();
const layouts = {}; const lay = n => layouts[n] || (layouts[n] = LAY[n]());
const LAY = { harbor, sea1: firstSea, cup: inCup, cloud, isle, road, suns, ask: onWords };
const PAD = .25; // the light that bleeds into the lids needs a picture behind it
const SPH = new THREE.Sphere(), BA = new THREE.Vector3(), BB = new THREE.Vector3();
const lin = c => c.map(v => v * v * (v * .3 + .7));

createStage({
  slug: 'world-labs', total: 9, intro: 6.8, enter: { default: 2.4, 2: 2.6, 3: 2.6, 4: 2.4, 5: 2.6, 6: 2.4, 7: 2.4, 8: 2.8, 9: 2.8 }, res: 1.5, user: { eye: null, guess: null, turn: null, stage: null, sec: null, day: null, left: null, shown: null, t6: null },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance', depth: false }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; gl.setClearColor(0, 1);
    cam = new THREE.PerspectiveCamera(40, 16 / 9, .04, 160); const tile = groundTile();
    paint = new Paint(brushAtlas()); ground = new Ground(tile); solids = new Solids(tile); post = makePost(gl, tile);
    /* one pass for everything: solids, strokes, then the ground where nothing stands. Behind closed eyelids nothing is drawn at all */
    world = new THREE.Scene(); world.add(solids.scene, paint.mesh, ground.mesh); paint.mesh.renderOrder = 5; ground.mesh.renderOrder = 9;
    const ctx = gl.getContext(), mark = (n, f) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', depthWrite: false })); m.frustumCulled = false; m.renderOrder = n; Object.assign(m, f); world.add(m); };
    mark(-9, { onAfterRender() { if (cut) { ctx.enable(ctx.SCISSOR_TEST); ctx.scissor(...cut); } } }); mark(99, { onBeforeRender() { if (cut) ctx.disable(ctx.SCISSOR_TEST); } });
    /* everything this page can show, made now and not in the middle of a page turn: its own scene and the one it comes from (the web page: all) */
    const near = n => !S.page || n === S.page || n === S.page - 1, USES = { 1: ['harbor', 'store', 'frame'], 2: ['sea1'], 3: ['cup', 'table'], 4: ['cloud'], 5: ['isle', 'frame'], 6: ['road'], 7: ['suns'], 8: ['harbor', 'wall', 'frame'], 9: ['ask'] };
    for (const [n, [a, ...show]] of Object.entries(USES)) if (near(+n)) { lay(a); need({ show: Object.fromEntries([...show, ...(a === 'ask' ? ['ask'] : [])].map(k => [k, 1])) }); }
    gl.setRenderTarget(post.input); gl.compile(world, cam); gl.setRenderTarget(null);
    blocks = sceneBlocks($('#stage')); texts.init(S);
  },
  resize(S) { if (!gl) return; gl.setPixelRatio(S.res); gl.setSize(W, H, false); post.resize(Math.round(W * S.res), Math.round(H * S.res)); },
  draw(S) {
    enter(S); blocks(S);
    let o; if (S.intro && !S.settled) o = opening(S, POSE[1](S)); else if (S.settled || !S.from) o = POSE[S.scene](S);
    else { const a = Math.min(S.from, S.scene), b = Math.max(S.from, S.scene), p = S.dir > 0 ? S.p : 1 - S.p, A = POSE[a](S), B = POSE[b](S); o = TURN[a + '>' + b](S, A, B, p); }
    render(S, o); texts.draw(S, o, cam);
  }
});

function render(S, o) {
  const c = o.cam, cp = Math.cos(c.pitch); cam.position.set(c.x, c.y, c.z); cam.fov = c.fov; cam.up.set(Math.sin(c.roll || 0) * Math.cos(c.yaw), Math.cos(c.roll || 0), -Math.sin(c.roll || 0) * Math.sin(c.yaw)); cam.lookAt(c.x - Math.sin(c.yaw) * cp, c.y + Math.sin(c.pitch), c.z - Math.cos(c.yaw) * cp);
  if (c.sx || c.sy) cam.setViewOffset(W, H, c.sx || 0, c.sy || 0, W, H); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const pu = paint.u, su = solids.u, gu = ground.u, hall = !!o.hall;
  /* the torch */
  const t = o.torch; su.uL.value.set(...t.p); su.uLD.value.set(t.q[0] - t.p[0], t.q[1] - t.p[1], t.q[2] - t.p[2]).normalize(); su.uCone.value.set(Math.cos(t.a), Math.cos(t.a * .8)); su.uConeA.value = t.a; su.uDustN.value = t.n ?? 5; su.uI.value = t.i; su.uDust.value = t.dust ?? 0; su.uTime.value = S.time;
  su.uAmb.value.set(...(o.amb || [.002, .003, .007])); su.uAmbUp.value.set(...(o.ambUp || [.001, .002, .005])); su.uDoor.value.set(...(o.door || [0, 0, 0])); su.uSunD.value.set(...(o.sunD || [-.45, .35, -.6])).normalize(); su.uSunK.value.set(...(o.sunK || [1, .62, .34]));
  su.uCam.value.copy(cam.position); su.uClip.value = o.clip ? 1 : 0;
  need(o); for (const [k, g] of Object.entries(solids.groups)) g.visible = !!(o.show && o.show[k]);
  if (solids.groups.frame) { const f = solids.groups.frame, d = o.frame || {}; f.mat.uniforms.uEnv.value = d.env ?? 1; f.position.set(d.x || 0, d.y || 0, d.z || 0); f.scale.setScalar(d.s || 1); }
  su.uWordR.value.set(.30, 4.95, 1.04, o.word ?? 0); su.uRuler.value = o.ruler ?? 0; const wa = o.wash; su.uWash.value.set(...(wa || [0, 0, 0, 0]));
  if (solids.groups.store) { // seen through the frame: only the letters that show in the hole, or that stand in the light of the torch
    const g = solids.groups.store, C = cam.position, L = su.uL.value, D = su.uLD.value, [ha, hb] = OPEN;
    for (const m of g.children) { if (m.userData.noShadow) continue; if (!o.clip || C.z >= -.05) { m.visible = true; continue; } if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.updateMatrixWorld(); const s = SPH.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld), k = -C.z / (s.center.z - C.z), r = s.radius * k * 1.3, hole = Math.abs(C.x + (s.center.x - C.x) * k) < ha + r && Math.abs(C.y + (s.center.y - C.y) * k) < hb + r; let lit = false; if (!hole) { const v = BA.copy(s.center).sub(L), d = v.length(); lit = d < s.radius * 1.2 || Math.acos(clamp(v.dot(D) / d, -1, 1)) < t.a + Math.asin(Math.min(1, s.radius / d)) + .05; } m.visible = hole || lit; }
    g.userData.front.visible = !o.clip;
  }
  const any = Object.values(solids.groups).some(g => g.visible); if (any && t.i > 0) solids.shadow(gl); else su.uLM.value.identity();
  gl.setRenderTarget(post.input); gl.setClearColor(0, 1); gl.clear();
  /* the strokes */
  const P = o.paint; paint.mesh.visible = !!P; ground.mesh.visible = !!o.sky;
  if (P) {
    paint.use(lay(P.a), P.b ? lay(P.b) : null); pu.uK.value = P.b ? P.k : 0; pu.uMode.value = P.mode ?? 1; pu.uTime.value = S.time; pu.uCam.value.copy(cam.position); pu.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    pu.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / (H * S.res); pu.uPhoto.value = P.photo ?? 1; pu.uPoke.value = P.poke ?? 0; pu.uCoarse.value = P.coarse ?? 0; pu.uSwirl.value = P.swirl ?? 1; pu.uSize.value = P.size ?? 1; pu.uStage.value = P.stage ?? -9; pu.uStageW.value = P.stageW ?? 0; pu.uFall.value = P.fall ?? 0; pu.uFront.value = P.front ?? 99; pu.uDay.value = P.day ?? 999; pu.uFacet.value.set(...(P.facet || [1, 1, 1])); pu.uStageM.value = P.stageMix ?? 1; pu.uStageS.value = P.stageB ? 1 : 0;
    pu.uPortal.value = o.clip ? 1 : 0; pu.uGain.value = P.gain ?? 1; pu.uCalm.value = P.calm ?? 0; pu.uThin.value = P.thin ?? 0; pu.uPix.value = 1 / (post.input.width * post.input.height); pu.uLit.value = P.lit ?? 1; pu.uLitI.value = t.i; pu.uL.value.copy(su.uL.value); pu.uLD.value.copy(su.uLD.value); pu.uCone.value.copy(su.uCone.value); if (P.eye) pu.uEye.value.set(...P.eye); if (P.cup) pu.uCup.value.set(...P.cup);
    { const q = o.post || {}, L = q.lid ?? 1.3, R = q.lidR ?? 0; if (L < 1.29) pu.uCut.value.set(2 * (q.lidC || [0, 0])[1], 2 * L * (.62 + .28 * R) + 2 * PAD); else pu.uCut.value.set(0, 9); }
  }
  /* the ground, last: only where nothing stands */
  const s = o.sky; if (s) {
    for (const [k, n] of [['uTop', 'top'], ['uMid', 'mid'], ['uLow', 'low'], ['uTop2', 'top2'], ['uMid2', 'mid2'], ['uLow2', 'low2'], ['uSea', 'sea'], ['uSea2', 'sea2']]) gu[k].value.set(...lin(s[n])); gu.uSunC.value.set(...s.sunC); gu.uSun.value.set(...s.sun).normalize(); gu.uGlow.value = s.glow ?? .8; gu.uGain.value = s.gain ?? 1; gu.uTile.value = s.tile ?? 1;
    IV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); gu.uIV.value.copy(IV); gu.uCam.value.copy(cam.position);
  }
  const f = o.post || {}, u = post.out.mat.uniforms;
  cut = null; if ((f.lid ?? 1.3) < 1.29) { const R = f.lidR ?? 0, [lx, ly] = f.lidC || [0, 0], hh = f.lid * mix(.62, .9, R) + PAD, ww = mix(.94 + Math.max(f.lid - .6, 0) * 3, f.lid * .9, R) + PAD, w = post.input.width, h = post.input.height, X = v => clamp(Math.round((v / 1.7778 + .5) * w), 0, w), Y = v => clamp(Math.round((v + .5) * h), 0, h), a = [X(lx - ww), Y(ly - hh - .035)], b = [X(lx + ww), Y(ly + hh)]; cut = [a[0], a[1], Math.max(1, b[0] - a[0]), Math.max(1, b[1] - a[1])]; }
  gl.render(world, cam);
  u.uBeamK.value = o.beam ? o.beam.k : 0; if (o.beam) { const v = (q, o2) => o2.set(...q).project(cam), a = v(o.beam.p, BA), b = v(o.beam.q, BB), dx = (b.x - a.x) * .8889, dy = (b.y - a.y) * .5, m = Math.hypot(dx, dy) || 1; u.uBeam.value.set(a.x * .8889, a.y * .5, dx / m, dy / m); } u.uVig.value = f.vig ?? .45; u.uShadeB.value = f.sb ?? 0; u.uShadeT.value = f.st ?? 0; u.uLid.value = f.lid ?? 1.3; u.uLidR.value = f.lidR ?? 0; u.uLidC.value.set(...(f.lidC || [0, 0])); u.uTime.value = S.time; u.uExp.value = f.exp ?? 1;
  post.render(null, { strength: f.bloom ?? .35, threshold: f.th ?? .75 });
}
const made = {};
function need(o) { const s = o.show || {}; if (s.store && !made.store) { made.store = 1; store(solids); } if (s.frame && !made.frame) { made.frame = 1; frame(solids); } for (const [k, f] of [['table', table], ['wall', litwall], ['ask', ask]]) if (s[k] && !made[k]) { made[k] = 1; f(solids); } }
