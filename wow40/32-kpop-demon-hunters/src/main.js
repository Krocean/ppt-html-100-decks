import { THREE, noiseTexture, stripeTexture, ridgeTexture, textSDF, COMMON, col } from './lib.js';
import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, easeOut, easeIn, easeInOut, backOut, mix, clamp, seeded } from './stage.js';
import { Bloom, quad } from './fx.js';

import { Byeongpung, CLAW } from './screen.js';
import { Arena } from './arena.js';
import { mapTexture, makeRoom, makeSilk, makePaper, makeDoors, makeFlip, setRay } from './scenes.js';
import { makeCount, makeRiver, makeStairs, TOTAL, OLD, DATES, lampX, YEARS, stairTop, carpetEnd, ZB } from './scenes2.js';
import { initText, drawText } from './text.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rad = d => d * Math.PI / 180, v = new THREE.Vector3(), CLAWF = CLAW.replace('uniform vec4 claw;', '');
let R, rayAdd, gl, C, A, B, bloom, U, bp, ar, rays, show, room, silk, paper, doors, flip, count, river, stairs, dotAt, leak;
const FIN = `uniform float t_,vig,flash;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 finish(vec3 c,vec2 uv){ vec2 p=uv-.5; c*=1.-vig*dot(p,p)*1.5; c+=vec3(1.,.3,.45)*flash; c=max(c,0.); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.06); c=1.-exp(-max(c,0.)*1.22); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.55); float g=h2(gl_FragCoord.xy+fract(t_*7.)*91.); c+=(g-.5)*(.018+.012*(1.-l)); return c; }`;


const N = 9, dur = { '1>2': 2.8, '2>3': 2.4, '3>4': 2.3, '4>5': 2.8, '5>6': 2.7, '6>7': 2.7, '7>8': 2.5, '8>9': 2.8, default: 2.2 }; for (let i = 1; i < N; i++) dur[`${i + 1}>${i}`] = dur[`${i}>${i + 1}`] * .82;
createStage({
  slug: '32-kpop-demon-hunters', total: N, intro: 6.5, enter: dur, user: { rub: [], door: .8, lit: 1, m: 18, yr: 2 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = true; gl.setClearColor(0x000000, 1);
    U = { time: { value: 0 }, ptr: { value: new THREE.Vector2() }, nz: { value: noiseTexture() }, stp: { value: stripeTexture() }, key: { value: new THREE.Vector3(.2, .3, 1) } };
    const on = n => !S.page || n === S.page || n === S.page - 1; // the page of slide K in PowerPoint for Mac shows the turn from K - 1 and scene K: it makes only what these two show
    const ttl = on(1) ? textSDF([{ t: '숨기던 것이', size: 186, y: 150 }, { t: '무대가 됐다', size: 186, y: 366 }], { w: 1024, h: 512, r: 26 }) : null, ridge = ridgeTexture(), map = mapTexture(on(2)); dotAt = map.dot;
    if (on(1)) ar = new Arena(U, ridge, ttl); bp = new Byeongpung(U, map.t); room = makeRoom(U); if (on(3)) silk = makeSilk(U); if (on(4)) paper = makePaper(U); if (on(5)) doors = makeDoors(U); flip = makeFlip(U); if (on(6)) count = makeCount(U); if (on(7)) river = makeRiver(U, ridge); if (on(8)) stairs = makeStairs(U, ridge);
    makeFlakes(); rays = quad(THREE, COMMON + `uniform vec4 claw; ` + CLAWF + `uniform float k; uniform vec2 src; void main(){ vec2 p=(vUv-.5)*vec2(8.,4.5); float j=N(gl_FragCoord.xy/512.).a; vec3 c=vec3(0.); float s=0.; for(int i=0;i<18;i++){ float f=(float(i)+j)/18.; vec2 q=src+(p-src)*mix(1.,.12,f); s+=smoothstep(-.02,.06,slash(q+vec2(4.,0.)))*pow(1.-f,1.3); } s/=8.; c=mix(vec3(1.,.015,.22),vec3(1.,.30,.20),sat(s*.8))*s*k*2.4; gl_FragColor=vec4(c,1.); }`, { ...U, claw: bp.u.claw, k: { value: 0 }, src: { value: new THREE.Vector2(.2, -.1) } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    rayAdd = quad(THREE, `uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb,1.); }`, { t: { value: null } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    leak = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...U, k: { value: 0 }, hh: { value: 1.95 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: COMMON + `varying vec2 vUv; uniform float k,hh; void main(){ vec2 p=(vUv-.5)*vec2(5.,7.); vec2 d=abs(p)-vec2(.50,hh); float o=length(max(d,0.)); float a=atan(p.y,p.x); float rays=.55+.9*pow(N(vec2(a*.35,time*.012)).b,2.); vec3 c=vec3(1.,.05,.30)*exp(-o*2.3)*.75*rays+vec3(1.,.52,.18)*exp(-o*11.)*1.6; c*=smoothstep(2.4,1.2,abs(p.x))*smoothstep(3.5,2.6,abs(p.y)); gl_FragColor=vec4(c*k,1.); }` })); leak.renderOrder = -1; leak.visible = false; bp.scene.add(leak);
    bloom = new Bloom(THREE, gl, { samples: 4, finish: FIN, values: { t_: { value: 0 }, vig: { value: .8 }, flash: { value: 0 } } }); C = bloom.input; [A, B] = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: C.texture.type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
    R = new THREE.WebGLRenderTarget(4, 4, { type: C.texture.type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    show = sceneBlocks($('#stage')); initText(on); controls(S); size(S);
  },
  resize: size,
  draw(S) {
    if (!bloom) return; show(S); U.time.value = S.time; U.ptr.value.set(S.px, S.py); if (S.scene === 3 && S.settled && S.active && !S.still) rubbing(S); else rubbing.at = null; // (coming back, the first stroke begins where the pointer is now)
    const f = bloom.out.mat.uniforms, vg = n => n === 8 ? .55 : .8; f.t_.value = S.time % 10; f.flash.value = 0; fl.visible = false; leak.visible = false; gl.autoClear = true;
    gl.setRenderTarget(C); gl.clear();
    const lo = Math.min(S.from || S.scene, S.scene), hi = Math.max(S.from || S.scene, S.scene), e = S.settled || !S.from ? (S.scene === lo ? 0 : 1) : S.dir > 0 ? S.p : 1 - S.p;
    if (S.intro) opening(S, S.t); else if (!S.from || S.settled || e <= 0 || e >= 1) still[(S.settled || !S.from) ? S.scene : e <= 0 ? lo : hi](S, C); else if (hi - lo === 1) turn[lo](S, e); else jump(S, lo, hi, e);
    gl.autoClear = true; const k = smooth(e); f.vig.value = mix(vg(lo), vg(hi), k); bloom.render(null, { strength: mix(BLOOM[lo][0], BLOOM[hi][0], k), threshold: mix(BLOOM[lo][1], BLOOM[hi][1], k) }); drawText(S, extra);
  }
});
const BLOOM = { 1: [.32, .95], 2: [.32, .95], 3: [.22, .95], 4: [.10, 1], 5: [.30, .8], 6: [.34, .8], 7: [.36, .75], 8: [.10, 1.1], 9: [.30, .8] };
function size(S) { if (!bloom) return; const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); bloom.resize(w, h); A.setSize(w, h); B.setSize(w, h); R.setSize(Math.round(w / 3), Math.round(h / 3)); }
const to = (t, scene, cam, keep) => { gl.setRenderTarget(t); gl.autoClear = !keep; gl.render(scene, cam); gl.autoClear = true; };

/* ---- the folding screen in any state ---- */
const BP1 = { open: 1, edge: 3.98, c: 11, H: 5.2, sc: 1.06, gy: 0, cz: 8.147, cx: 0, cy: 0, art: 0, dim: 1.45, key: [.35, .8], dot: 0 }, BP2 = { open: 0, edge: 4, c: 20, H: 3.3, sc: 1, gy: .5, cz: 10.6, cx: 0, cy: 0, art: 1, dim: 1, key: [.2, 1], dot: .066 };
function screen(S, o) {
  const u = bp.u; u.H.value = o.H; u.art.value = o.art; u.artLag.value = .8; u.stripeK.value = o.stripe ?? -2; u.follow.value = o.follow ?? 0; u.seep.value = o.seep ?? 0; if (o.bulge) u.bulge.value.set(...o.bulge); else u.bulge.value.set(-9, 0, 1, 0); u.breath.value = o.breath ?? .015; u.claw.value.set(0, 0, 1, 0); u.glow.value = o.glow || 0; u.dim.value = o.dim; u.fy.value = -1.15; u.mirror.value = 0;
  U.key.value.set(o.key[0] + S.px * .5 + Math.sin(S.time * .21) * .15, .35 - S.py * .4, o.key[1]); u.lamp.value.set(S.px * 4.2 - .5, -S.py * 2.4 + .75, 2.7); u.dot_.value.set(dotAt[0], dotAt[1], o.dot);
  bp.group.scale.setScalar(o.sc); bp.group.position.set(0, o.gy, 0); if (o.pose) o.pose(); else { const cl = o.c, e = mix(4 * Math.cos(rad(cl)), o.edge, o.open); bp.curtain(e, i => rad(mix(cl, i === 0 ? 50 : 87, o.open))); if (o.bump) bp.pose.forEach((p, i) => { p.z += o.bump * (1 - Math.abs(i - 3.5) / 5); }); }
  bp.apply(); const c = bp.cam; c.position.set(S.px * .12 + o.cx, -S.py * .08 + o.cy, o.cz); c.rotation.set(0, 0, 0); if (!o.flat) c.lookAt(o.cx, o.cy, o.cz - 8.147); c.updateMatrixWorld(); }
function standing(S, o, target, lit = 1) { // the screen on its dark floor, with a reflection
  screen(S, o); const r = room.mat.uniforms; setRay(r, bp.cam); r.lamp.value.copy(bp.u.lamp.value); r.fy.value = o.fy ?? -1.15; bp.u.fy.value = r.fy.value; r.lit.value = lit; r.cst.value = o.cast ?? 0; r.half_.value = o.half ?? 3.8; room.render(gl, target);
  gl.autoClear = false; gl.clearDepth(); const g = bp.group, y = g.position.y, lk = leak.visible, fk = fl.visible; leak.visible = fl.visible = false; g.scale.y = -g.scale.y; g.position.y = 2 * r.fy.value - y; bp.u.mirror.value = .34; g.updateMatrixWorld(); gl.setRenderTarget(target); gl.render(bp.scene, bp.cam);
  g.scale.y = -g.scale.y; g.position.y = y; bp.u.mirror.value = 0; g.updateMatrixWorld(); leak.visible = lk; fl.visible = fk; gl.clearDepth(); gl.render(bp.scene, bp.cam); gl.autoClear = true; }
const lerpO = (a, b, f) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((x, i) => mix(x, b[k][i], f(k))) : mix(a[k], b[k], f(k)); return o; };

/* ---- settled pictures ---- */
const A1 = { pos: [0, 11.5, 20], look: [0, 8.1, -62], roll: 0, sunY: .37, sunG: 1, stamp: 1, beam: 1, sky: 1, on: 1, ring: 1 };
const still = {
  1: (S, T) => opening(S, 99, T),
  2: (S, T) => { standing(S, BP2, T); },
  3: (S, T) => silkAt(S, T, -2, 1),
  4: (S, T) => paperAt(S, T),
  5: (S, T) => doorAt(S, T, 1),
  6: (S, T) => countAt(S, T, 1),
  7: (S, T) => riverAt(S, T, 1),
  8: (S, T) => stairsAt(S, T, 1),
  9: (S, T) => lastAt(S, T, 1)
};
function silkAt(S, T, cover, zoom) { silk.rub(S.user.rub || []); const u = silk.mat.uniforms; u.cover.value = cover; u.zoom.value = zoom; silk.render(gl, T); }
function paperAt(S, T) { paper.q.render(gl, T); paper.pos(S, S.time); gl.autoClear = false; gl.setRenderTarget(T); gl.render(paper.scene, paper.cam); gl.autoClear = true; }
const D0 = [0, 0, 8.397, 0, 0], D1 = [-.55, -.30, 10.1, .12, -.62], dcam = new THREE.PerspectiveCamera(30, 16 / 9, .01, 60);
function doorAt(S, T, q, o = {}) { const u = doors.mat.uniforms, m = smoother(span(q, .12, .92)), k = D0.map((a, i) => mix(a, D1[i], m)); const f = o.fly || 0; dcam.position.set(mix(k[0] + S.px * .28 * m, 3.05, smooth(Math.min(1, f * 1.5))), mix(k[1] - S.py * .12 * m, -.2, smooth(Math.min(1, f * 1.5))), mix(k[2], .015, f)); dcam.up.set(0, 1, 0); dcam.lookAt(mix(k[3], 3.05, smooth(Math.min(1, f * 1.8))), mix(k[4], -.2, smooth(Math.min(1, f * 1.8))), mix(0, -3, f)); setRay(u, dcam);
  u.A.value = o.A || null; u.kA.value = o.A ? 1 - smooth(span(q, .02, .42)) : 0; u.B.value = o.B || null; u.kB.value = o.kB || 0; u.grow.value = smoother(span(q, .06, .42)); u.lamps.value = smooth(span(q, .0, .30)); u.shut.value = span(q, .36, .80); u.slide.value = mix(0, mix(clamp(S.user.door ?? .8), 1, smooth(Math.min(1, f * 2.2))), easeInOut(span(q, .70, 1), 2.4)); u.gleam.value = 1; doors.render(gl, T); }
// the golden figure is written only when every light is on: before that the big number is the count itself
function fullOf(S) { if ((S.user.lit ?? 1) < 1) return 0; const a = S.user.fullAt; return a == null || S.time < a ? 1 : span(S.time - a, 0, .8); }
function countAt(S, T, q, keep, rise = 0) { const u = count.u; u.res.value = S.res; u.zoom.value = mix(5.5, 1, easeOut(span(q, .12, 1), 3.4)); u.lit.value = clamp(S.user.lit ?? 1) * smooth(span(q, .0, .55)); const full = fullOf(S); u.dig.value = span(q, .52, 1) * full; u.live.value = 1 - smooth(full); u.over.value = 1; u.rise.value = rise; u.fade.value = 1; to(T, count.s, count.cam, keep); }
const LY = [-.72, -.30, .22, .86, 1.42, -.25];
function riverAt(S, T, q) { const m = clamp(S.user.m ?? 18, 0, 18); DATES.forEach((d, i) => { const g = span(q, .38 + i * .055, .72 + i * .055), on = smooth(span(m, d - .35, d + .02)), e = easeInOut(g, 2.2) * on; river.ln[i].set(lampX(d) + Math.sin(S.time * .5 + i * 1.7) * .035, mix(river.fy + .22, LY[i], e) + Math.sin(S.time * .7 + i * 2.1) * .045 * (1 + e), on * smooth(span(q, .25, .6)), i === 5 ? 1.35 : i === 4 ? 1.18 : 1); }); const u = river.q.mat.uniforms; u.warm.value = 1; river.u.many.value = smooth(span(q, .2, .9)); river.q.render(gl, T); to(T, river.s, river.cam, true); }
const SC = { r: new THREE.Matrix4(), t: new THREE.Matrix4(), h: new THREE.Matrix4() };
function stairCam(S, q) { // parallel rays, a little sheared: near and far are drawn at one scale, so the stairs can be compared by eye
  const c = stairs.cam, k = mix(64, 83, q), al = rad(mix(58, 35, q) + S.py * 2), sh = mix(.05, .22, q) + S.px * .05; c.left = -640 / k; c.right = 640 / k; c.top = 360 / k; c.bottom = -360 / k; c.updateProjectionMatrix();
  const cx = mix(1.2, .143, q), ty = mix(110, 180, q) / k / Math.cos(al); v.set(cx, ty + Math.sin(al) * 30, Math.cos(al) * 30); SC.r.makeRotationX(-al).setPosition(v); SC.h.set(1, 0, -sh, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  c.matrix.copy(SC.r); c.updateMatrixWorld(true); // the shear lives in the projection: P * V * shear * V'
  SC.h.elements[8] = sh; SC.t.copy(SC.r).invert(); c.projectionMatrix.multiply(SC.t).multiply(SC.h).multiply(SC.r); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); stairs.k = k; return c; }
function stairsAt(S, T, q) { const c = stairCam(S, smoother(q)), y = clamp(S.user.yr ?? 2, 0, 2), u = stairs.u; u.up.value.set(...[0, 1, 2].map(j => easeInOut(span(q, .25 + j * .08, .84 + j * .08), 2.4) * (j ? smooth(span(y, j - 1, j)) : 1))); u.px.value = stairs.k * S.res; v.set(0, 0, -ZB).project(c); stairs.back.mat.uniforms.hzv.value = v.y * .5 + .5; setRay(stairs.back.mat.uniforms, c); stairs.back.render(gl, T); gl.autoClear = false; gl.setRenderTarget(T); gl.clearDepth(); gl.render(stairs.s, c); gl.autoClear = true; }
function near9(S) { const dx = (S.px * 640 + 640 - 965) / 300, dy = (S.py * 360) / 420; return Math.exp(-dx * dx - dy * dy * .5); }
function lastAt(S, T, q) { // q: 0 closed over everything .. 1 one leaf
  const f = smoother(q), o = { open: 0, edge: 4, c: 11, H: mix(5.2, 3.9, smooth(span(q, 0, .5))), sc: mix(1.06, 1, f), gy: mix(0, .12, f), cz: mix(8.147, 8.4, f) + Math.sin(Math.PI * f) * 3.2, cx: 0, cy: 0, art: 0, dim: mix(1.1, 1, f), key: [mix(.35, .15, f), mix(.8, .62, f)], dot: 0, breath: mix(.015, .05, f), fy: -1.83 };
  const w = near9(S) * smooth(span(q, .8, 1)); o.bulge = [.5, .07 * f, .6]; o.seep = 0; o.follow = 0; o.stripe = mix(-1.35, mix(-.10, .10, w), smooth(span(q, .55, 1))); bp.u.flowX.value = .47; o.cast = mix(0, 2.55, f); o.half = mix(3.9, .5, f);
  o.pose = () => { const g = i => smoother(span(q, .06 + (7 - i) * .012, .88 + (7 - i) * .012)); bp.chain(mix(-4 * Math.cos(rad(11)), 1.56, f), mix(0, .25, f), i => i % 2 ? mix(-rad(11), Math.PI - rad(5.5), g(i)) : mix(rad(11), rad(13), g(i))); };
  leak.visible = q > .5; leak.position.set(2.03, .12, -.6); leak.material.uniforms.k.value = smooth(span(q, .6, 1)) * mix(.34 + .06 * Math.sin(S.time * .9), 1.25, w); standing(S, o, T, mix(.6, .42, f)); bp.u.flowX.value = 0; }

/* ---- the turns: e runs 0..1 from the earlier to the later page, whichever way we go ---- */
const turn = {
  1: (S, e) => { const cl = easeInOut(span(e, .04, .52), 2.6), pull = smoother(span(e, .40, .98)), near = smooth(span(e, 0, .40)); const off = smooth(span(e, .0, .46));
    const o = lerpO(BP1, BP2, k => k === 'open' ? cl : k === 'H' || k === 'sc' ? near : k === 'cz' ? 0 : k === 'art' ? span(e, .16, .60) : k === 'dot' ? 0 : k === 'dim' || k === 'key' ? smooth(span(e, .2, .7)) : pull); o.cz = mix(mix(8.147, 6.05, near), 10.6, pull); o.bump = Math.sin(Math.PI * cl) * .5; const dp = span(e, .84, .97); o.dot = .066 * (dp <= 0 ? 0 : dp < 1 ? mix(2.1, 1, easeOut(dp, 3)) : 1) * smooth(span(e, .84, .88));
    if (e < .56) { flakes(S, 99, 1 - span(e, 0, .22)); screen(S, o); through(() => arena(S, { ...A1, on: 1 - off, sunG: 1 - smooth(span(e, .1, .5)), beam: 1 - off, sky: 1 - .8 * off, sunY: .37 - .5 * easeIn(span(e, .05, .5), 2), fade: 1 })); } else standing(S, o, C, smooth(span(e, .5, .95))); },
  2: (S, e) => { if (e < .43) { const k = span(e, 0, .43), z = easeIn(k, 2.6), d = v; screen(S, BP2); const p = bp.pose[3], lx = dotAt[0] - 3.5; const x = p.x + Math.cos(p.r) * lx, zz = p.z - Math.sin(p.r) * lx, y = dotAt[1] + .5; const o = { ...BP2, cx: mix(0, x, smooth(Math.min(1, k * 1.25))), cy: mix(0, y, smooth(Math.min(1, k * 1.25))), cz: mix(10.6, zz + .42, easeInOut(k, 2.2)), dot: .066 + .5 * easeIn(span(k, .35, 1), 3) }; standing(S, o, C); } else silkAt(S, C, mix(.86, -1.35, easeOut(span(e, .43, 1), 1.55)), mix(.72, 1, easeOut(span(e, .43, 1), 2.4))); },
  3: (S, e) => { silkAt(S, A, -2, 1); paperAt(S, B); leaves(S, e, false); },
  4: (S, e) => { paperAt(S, A); doorAt(S, C, e, { A: A.texture }); },
  5: (S, e) => { if (e < .66) { countAt(S, B, e); doorAt(S, C, 1, { fly: easeInOut(span(e, 0, .66), 2.3), B: B.texture, kB: smooth(span(e, .12, .5)) }); } else countAt(S, C, e); },
  6: (S, e) => { const k = smooth(span(e, .10, .55)); riverAt(S, C, e); if (k < 1) veil(1 - k); if (e < .92) countAt(S, C, 1, true, span(e, 0, .92)); },
  7: (S, e) => { riverAt(S, A, 1); stairsAt(S, B, span(e, .12, 1)); leaves(S, e, true); },
  8: (S, e) => { if (e < .5) { const cl = easeInOut(span(e, .0, .48), 2.4); stairsAt(S, C, 1); const o = { ...BP1, open: 1 - cl, edge: 5.1, dim: mix(1.1, 1.1, cl), bump: Math.sin(Math.PI * cl) * .5 }; o.key = [.35, .8]; screen(S, o); gl.autoClear = false; gl.setRenderTarget(C); gl.clearDepth(); gl.render(bp.scene, bp.cam); gl.autoClear = true; } else lastAt(S, C, span(e, .5, 1)); }
};
let blk; function veil(a) { if (!blk) blk = quad(THREE, 'uniform float a; void main(){gl_FragColor=vec4(0.,0.,0.,a);}', { a: { value: 0 } }, { transparent: true }); blk.mat.uniforms.a.value = a; gl.autoClear = false; gl.setRenderTarget(C); gl.render(blk.scene, blk.camera); gl.autoClear = true; }
const fcam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 60);
function leaves(S, e, hor) { const o = hor ? flip.H : flip.V; o.m.uniforms.A.value = A.texture; o.m.uniforms.B.value = B.texture; const a = i => { const j = hor ? i : i; return easeInOut(span(e, .02 + j * .062, .55 + j * .062), 2.5); }; const arch = Math.sin(Math.PI * smooth(e));
  flip.set(o, i => { const k = a(i), s = Math.sin(Math.PI * k); return hor ? { x: 0, y: (i - 3.5) * .5625 * (1 - .12 * arch), z: s * .5 - arch * (i * .42) , rx: Math.PI * k } : { x: i - 3.5, y: 0, z: s * .55, ry: Math.PI * k }; });
  fcam.position.set(hor ? 0 : -arch * 1.6, hor ? arch * 1.5 : 0, 8.397 + arch * (hor ? 1.0 : 2.0)); fcam.lookAt(0, 0, hor ? -arch * 1.2 : 0); const r = room.mat.uniforms; setRay(r, fcam); r.lamp.value.set(0, 1, 2); r.fy.value = -2.6; r.lit.value = 1.2 * arch; r.cst.value = 0; r.half_.value = 4; room.render(gl, C); gl.autoClear = false; gl.setRenderTarget(C); gl.clearDepth(); gl.render(o.s, fcam); gl.autoClear = true; }
function jump(S, lo, hi, e) { still[lo](S, A); still[hi](S, B); leaves(S, e, false); }

/* ---- the opening ---- */
function opening(S, t, T = C) {
  if (t >= 6.5) { screen(S, BP1); flakes(S, 99); through(() => arena(S, A1), T); return; }
  const fly = smoother(span(t, 2.35, 6.3)), fe = easeOut(span(t, 2.3, 6.4), 2.4);
  const open = easeInOut(span(t, 2.5, 3.75), 3), on = span(t, 2.75, 4.6), rise = easeOut(span(t, 4.05, 5.75), 3), stamp = span(t, 5.35, 5.47);
  const settled = 1;
  const behind = () => arena(S, { brth: smooth(span(t, 5.30, 5.62)) * (1 - smooth(span(t, 5.66, 6.4))), glare: 1 - smooth(span(t, 2.7, 3.5)), pos: [mix(-7, 0, fe), mix(26, 11.5, fe), mix(46, 20, fe)], look: [mix(5, 0, fe), mix(-6, 8.1, fe), -62], roll: mix(.16, 0, fe), sunY: mix(-.62, .37, rise), sunG: smooth(span(t, 3.9, 5.2)), stamp, beam: smooth(span(t, 3.1, 4.4)), sky: .25 + .75 * smooth(span(t, 2.6, 4.4)), on: on * 1, burst: smooth(span(t, 1.95, 2.15)) * (1 - smooth(span(t, 2.7, 3.7))) * .62, wave: span(t, 5.35, 6.5) * 74, waveK: t < 6.5 ? (1 - span(t, 6.0, 6.5)) * span(t, 5.3, 5.4) : 0, ring: smooth(span(t, 5.2, 6.4)) });
  const u = bp.u; u.H.value = 5.2; u.art.value = 0; const pass = span(t, .05, 1.85);
  // something walks behind
  const bx = mix(-1.7, 11.2, smooth(pass)); u.bulge.value.set(bx, .42 * Math.sin(Math.PI * clamp(pass)) , 1.9, 0); u.breath.value = .015; u.follow.value = 1; u.seep.value = 1;
  const cl = span(t, 2.0, 2.34); u.claw.value.set(t > 1.98 && t < 4.6 ? Math.max(.001, cl) : 0, 0, (1 + easeIn(span(t, 2.3, 2.9), 2) * 1.2) * (1 - smooth(span(t, 3.5, 4.6))), 0); u.glow.value = t > 2 ? smooth(span(t, 2, 2.12)) * (1 - span(t, 2.7, 3.4)) : 0;
  U.key.value.set(mix(mix(-1.1, .9, smooth(span(t, 0, 2))), .35, smooth(span(t, 3, 5))) + S.px * .5 + Math.sin(S.time * .21) * .15, .35 - S.py * .4, .8);
  const kick = span(t, 2.0, 2.5), sh = t > 2 ? Math.exp(-(t - 2) * 7) * Math.sin((t - 2) * 60) * .05 : 0;
  const th = i => rad(mix(11, i === 0 ? 50 : 87, open)), edge = mix(4 * Math.cos(rad(11)), 3.98, open); bp.group.scale.setScalar(1.06);
  bp.curtain(edge, th); u.dim.value = mix(mix(.95, .5, smooth(span(t, 1.75, 2))), 1.45, smooth(open));
  bp.pose.forEach((p, i) => { const d = Math.abs(i - 3.5); p.z += (t > 2 ? .10 * Math.exp(-d * .5) * Math.sin(Math.PI * Math.min(1, kick)) * (1 - open) : 0) + .9 * Math.sin(Math.PI * open) * (1 - d / 5); });
  bp.apply(); flakes(S, t); bp.cam.position.set(S.px * .12 + sh, -S.py * .08 + sh * .6, 8.397 - .25 * span(t, 0, 2)); bp.cam.lookAt(0, 0, 0);
  through(t > 1.9 ? behind : null); gl.autoClear = false;
  if (t > 1.98 && t < 3.2) { rays.mat.uniforms.k.value = smooth(span(t, 2, 2.1)) * (1 - smooth(span(t, 2.55, 3.2))) * .24; rays.mat.uniforms.src.value.set(mix(1.2, -.6, span(t, 2, 3)), .1); gl.autoClear = true; rays.render(gl, R); gl.autoClear = false; rayAdd.mat.uniforms.t.value = R.texture; rayAdd.render(gl, C); }
  gl.autoClear = true; bloom.out.mat.uniforms.flash.value = t > 2 ? .10 * Math.exp(-(t - 2.02) * 9) * smooth(span(t, 2, 2.05)) : 0; 
}

let fl;
function makeFlakes() { // gold leaf that came off with the claws, and the little that never stops falling
  const n = 520, a = new Float32Array(n * 4), b = new Float32Array(n * 3), R = seeded(77), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const k = (i % 5) - 2, s = R() - .5, L = 5.9 - Math.abs(k - .3) * .75, dx = -.8, dy = -.6; b[i * 3] = .1 - dy * k * .78 * -1 * -1 + dx * (k * .24 + s * L) ; b[i * 3 + 1] = .05 + dx * k * .78 + dy * (k * .24 + s * L); b[i * 3 + 2] = .1; for (let q = 0; q < 4; q++) a[i * 4 + q] = R(); }
  g.setAttribute('position', new THREE.BufferAttribute(b, 3)); g.setAttribute('r', new THREE.BufferAttribute(a, 4));
  fl = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...U, T: { value: 0 }, px: { value: 720 }, fade: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec4 r; uniform float T,px,time,fade; varying vec4 vR; varying float vA; void main(){ float dust=step(.93,r.w); vec3 p=position; float t=max(0.,T-2.02-r.x*.12); vec3 vel=vec3((p.x*.35+(r.y-.5)*3.2),(p.y*.5+(r.z-.35)*3.4),2.2+r.w*6.5); float dr=(1.-exp(-t*2.1))/2.1; p+=vel*dr*1.6; p.y-=.55*t*t*.6; p.x+=sin(t*3.+r.y*6.)*.12; float a=step(.001,t)*(1.-smoothstep(1.4,2.6,t));
      if(dust>.5){ float u=fract(r.x+time*(.018+.02*r.z)); vec3 q=vec3((r.y-.5)*9.+sin(time*.4+r.x*9.)*.3,3.-u*6.,r.z*3.5); float k=smoothstep(3.2,5.2,T); p=mix(p,q,step(2.7,t)); a=mix(a,k*smoothstep(0.,.1,u)*smoothstep(1.,.9,u),step(2.7,t)); }
      vA=a*fade; float sp=(r.y-.5)*9.; vR=vec4(r.x*6.3+time*sp*.35,time*(1.+r.z*3.)+r.w*20.,r.z,r.y); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=vA>.001?min(px*(.022+.075*r.z*r.z)/max(-v.z,.4)*3.7,px*.16):0.; }`,
    fragmentShader: `precision highp float; varying vec4 vR; varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float c=cos(vR.x),s=sin(vR.x); q=mat2(c,-s,s,c)*q; float f=cos(vR.y); q.y/=max(.12,abs(f)); q+=vec2(sin(q.y*3.1+vR.w*9.),sin(q.x*3.7+vR.z*7.))*.09; q.x*=1.+vR.z*.9; float d=max(max(abs(q.x),abs(q.y)),abs(q.x*.8+q.y*(.5+vR.w*.4))*1.02); float a=smoothstep(.64,.58,d)*vA; if(a<.01) discard; float g=pow(abs(f),6.); vec3 k=mix(vec3(.42,.12,.010),vec3(1.,.42,.05),abs(f))+vec3(1.,.62,.20)*g*.7; gl_FragColor=vec4(k*a,a); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  fl.frustumCulled = false; fl.renderOrder = 50; fl.layers.set(1); bp.scene.add(fl);
}
function flakes(S, t, fade = 1) { const u = fl.material.uniforms; u.T.value = t; u.px.value = 360 * S.res; u.fade.value = fade; fl.visible = fade > 0 && t > 2; }
/** the panels first (near part of the depth range), then what is seen through them, then the flakes: nothing hidden is shaded */
function through(behind, T = C) {
  const g = gl.getContext(), c = bp.cam; gl.setRenderTarget(T); if (T !== C) gl.clear(); gl.autoClear = false; g.depthRange(0, .2); gl.render(bp.scene, c);
  if (behind) { g.depthRange(.2, 1); behind(); g.depthRange(0, .2); }
  if (fl.visible) { c.layers.set(1); gl.render(bp.scene, c); c.layers.set(0); }
  g.depthRange(0, 1); gl.autoClear = true;
}
function arena(S, o) { // o: camera and light of the arena
  ar.p.glare.value = o.glare || 0; ar.p.brth.value = o.brth || 0;
  const c = ar.cam; c.position.set(...o.pos); c.position.x += S.px * .9; c.position.y -= S.py * .5; c.up.set(Math.sin(o.roll || 0), Math.cos(o.roll || 0), 0); c.lookAt(...o.look); c.updateMatrixWorld();
  const s = ar.s, p = ar.p; v.set(0, 4.2, -80).project(c); s.hz.value = v.y; const f = 1 / Math.tan(rad(20)); const K = f / (c.position.z + 80) * 100 / 2.7475; // 1 when the camera stands at z = 20
  s.sunR.value = .80 * K * (o.sunS || 1); s.sun.value.set(v.x * 16 / 9, v.y + (o.sunY - .0) * K); s.par.value.set(S.px, S.py); s.sunG.value = o.sunG; s.stamp.value = o.stamp; s.beam.value = o.beam; s.burst.value = o.burst || 0; s.skyK.value = o.sky; s.mtn.value = K;
  p.on.value = o.on; p.sunK.value = o.sunG; p.px.value = 360 * S.res; p.wave.value.set(o.wave ?? -1, o.waveK ?? 0); p.fade.value = o.fade ?? 1;
  // where the pointer meets the crowd
  v.set(S.px, -S.py, .5).unproject(c).sub(c.position).normalize(); let t = v.y < -.02 ? (2 - c.position.y) / v.y : 60; t = clamp(t, 5, 62); p.pw.value.set(clamp(c.position.x + v.x * t, -30, 30), Math.max(-60, c.position.z + v.z * t), o.ring ?? 1);
  gl.render(ar.scene, c);
}

/* ---- what can be touched ---- */
function rubbing(S) { const L = S.user.rub || (S.user.rub = []), x = clamp(S.x, 0, 1279), y = clamp(S.y, 0, 719), a = rubbing.at; if (!a) { rubbing.at = [x, y]; return; } if (Math.hypot(x - a[0], y - a[1]) < 15) return; const n = Math.min(12, Math.ceil(Math.hypot(x - a[0], y - a[1]) / 26)); for (let i = 1; i <= n; i++) L.push(Math.round(mix(a[1], y, i / n) / 720 * 562) * 1000 + Math.min(999, Math.round(mix(a[0], x, i / n) / 1280 * 1000))); rubbing.at = [x, y]; if (L.length > 420) L.splice(0, L.length - 420); S.touch(); }
function controls(S) {
  const drag = (el, fn) => { if (!el) return; el.style.touchAction = 'none'; let on = false; const go = e => { const r = $('#stage').getBoundingClientRect(); fn((e.clientX - r.left) / r.width * 1280); S.touch(); }; el.addEventListener('pointerdown', e => { on = true; try { el.setPointerCapture(e.pointerId); } catch { } go(e); e.stopPropagation(); }); el.addEventListener('pointermove', e => { if (on) go(e); }); const off = () => { on = false; }; el.addEventListener('pointerup', e => { if (on) go(e); off(); }); el.addEventListener('pointercancel', off); };
  drag($('#door'), x => { S.user.door = clamp((1146 - x) / 250, 0, 1); });
  drag($('#lit'), x => { const was = S.user.lit ?? 1, k = clamp((x - 64) / 1152, 0, 1); S.user.lit = k > .985 ? 1 : k; if (was < 1 && S.user.lit === 1) S.user.fullAt = S.time; });
  drag($('#riv'), x => { S.user.m = clamp((x - 104) / 1062 * 18, 0, 18); });
  drag($('#yr'), x => { S.user.yr = clamp((x - 74) / 300 * 2, 0, 2); });
}
const fmt = n => Math.round(n).toLocaleString('en-US'); let last = {};
const put = (id, t) => { if (last[id] !== t) { last[id] = t; const e = document.getElementById(id); if (e) e.textContent = t; } };
const move = (id, x, y) => { const e = document.getElementById(id); if (e) e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
const alpha = (id, a) => { const e = document.getElementById(id); if (e) e.style.opacity = a.toFixed(3); };
const vis = (S, n) => S.settled ? 1 : n === S.scene ? smooth(span(S.p, .72, .98)) : 1 - smooth(span(S.p, 0, .14));
function extra(S) { // numbers and labels that follow the picture
  const on = n => S.scene === n || (S.from === n && !S.settled);
  if (on(3)) put('n3', `${Math.round((silk.share || 0) * 100)}%`);
  if (on(6)) { const k = clamp(S.user.lit ?? 1), n = Math.round(k * TOTAL); put('n6', fmt(n)); put('m6', man(n)); put('b6n', man(n)); alpha('b6n', vis(S, 6) * (1 - smooth(span(fullOf(S), 0, .45)))); move('k6', 64 + k * 1152, 0); const b = document.getElementById('b6'); if (b) b.style.transform = `scaleX(${k.toFixed(4)})`; }
  if (on(7)) { const m = clamp(S.user.m ?? 18, 0, 18); move('k7', 104 + m / 18 * 1062, 0); DATES.forEach((d, i) => alpha('d' + i, vis(S, 7) * (.38 + .62 * smooth(span(m, d - .35, d + .02))))); }
  if (on(8)) { const y = clamp(S.user.yr ?? 2, 0, 2); move('k8', 74 + y / 2 * 300, 0); const c = stairCam(S, 1); [0, 1, 2].forEach(j => { const u = j ? smooth(span(y, j - 1, j)) : 1; v.copy(stairTop(j, Math.max(.0, u))); v.y += .16; v.project(c); move('t' + j, v.x * 640 + 640, 360 - v.y * 360); alpha('t' + j, u * vis(S, 8)); v.copy(carpetEnd(j)); v.project(c); move('c' + j, v.x * 640 + 640, 360 - v.y * 360 + 6); alpha('c' + j, smooth(span(u, .1, .5)) * vis(S, 8)); }); }
}
const man = n => { const e = Math.floor(n / 10000), r = n % 10000; return (e ? `${e}억 ` : '') + (r || !e ? `${r.toLocaleString('en-US')}만` : '') + ' 회'; };
