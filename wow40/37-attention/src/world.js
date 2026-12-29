/* world.js : the renderer, the pieces, the paper, the glass and the doors */
import * as THREE from 'three';
import { COMMON, LIGHT, VERT, FRAG, SFRAG, PVERT, PFRAG, GVERT, GLASS, SOLID, HOLE, WVERT, WFRAG } from './shaders.js';
import { buildForms, N, CUP, DOOR, BLOB, EYE, CAM1, MEET } from './forms.js';
import { drawArt, drawShout, KINDS, HUE, LIME, CORAL, SKY, GRAPE, PAPER, INK } from './art.js';
import { seeded } from './stage.js';
const rgb = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const HEAD = COMMON + LIGHT + `const float BX=${BLOB.x.toFixed(3)},BY=${BLOB.y.toFixed(3)},HA=${(DOOR.ax - DOOR.cw * 5 - .1).toFixed(3)},HB=${(DOOR.bx + DOOR.cw * 5 + .1).toFixed(3)},EA=${EYE.a.toFixed(3)},EUP=${EYE.up.toFixed(3)},ELO=${EYE.lo.toFixed(3)},EYY=${EYE.y.toFixed(3)},CAMZ=${CAM1.toFixed(4)},MEET=${MEET.toFixed(3)};\n`;
/* long baking is cut into steps: between two of them the browser gets its turn (a message, not a timer: timers are held back in a hidden view) */
// The bakes stop between two parts, so that a page with a still on it (window.__boot, or the web) keeps breathing. A slide without that still must not:
// its shell says "ready" by the clock, and PowerPoint would then show a page that is not painted yet.
const turn = () => +window.PAGE > 0 && !window.__boot ? Promise.resolve() : new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

/** words: [[text, colour], …] thrown in the opening. page: the slide of a Mac this page is for, 0 = it plays all of them */
export async function createWorld(canvas, words, page) {
  const opening = !(page > 1);
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false }); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const a2c = (gl.getContext().getContextAttributes() || {}).antialias;
  const F = buildForms(page), U = {}; await turn(); const u = (k, v) => (U[k] = { value: v }); const v4 = () => new THREE.Vector4();
  /* the pictures */
  const array = async (list, w, h, crop) => { // every picture goes straight from the one canvas into its layer
    const c = gl.getContext(), st = gl.state, T = c.TEXTURE_2D_ARRAY, id = c.createTexture(), cv = document.createElement('canvas'), an = c.getExtension('EXT_texture_filter_anisotropic'), bind = () => st.bindTexture(T, id);
    bind(); c.texStorage3D(T, Math.floor(Math.log2(Math.max(w, h))) + 1, c.RGBA8, w, h, list.length); c.texParameteri(T, c.TEXTURE_MIN_FILTER, c.LINEAR_MIPMAP_LINEAR); c.texParameteri(T, c.TEXTURE_MAG_FILTER, c.LINEAR); c.texParameteri(T, c.TEXTURE_WRAP_S, c.CLAMP_TO_EDGE); c.texParameteri(T, c.TEXTURE_WRAP_T, c.CLAMP_TO_EDGE); if (an) c.texParameterf(T, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.capabilities.getMaxAnisotropy()));
    for (let n = 0; n < list.length; n++) { drawArt(list[n], w, h, crop, cv); bind(); st.pixelStorei(c.UNPACK_FLIP_Y_WEBGL, false); st.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); st.pixelStorei(c.UNPACK_COLORSPACE_CONVERSION_WEBGL, c.NONE); c.texSubImage3D(T, 0, 0, 0, n, w, h, 1, c.RGBA, c.UNSIGNED_BYTE, cv); await turn(); }
    bind(); c.generateMipmap(T); const t = new THREE.DataArrayTexture(null, w, h, list.length); gl.properties.get(t).__webglTexture = id; await turn(); return t; }; // three.js only binds it: its version stays 0
  const fine = page > 5 ? 1 : 2; // from there on the pieces are never wider than a hundred pixels
  u('uArt', await array(Array.from({ length: KINDS }, (_, i) => i), 256 * fine, 456 * fine)); u('uBig', await array([0, 1, 2, 99], opening ? 1920 : 64, opening ? 1080 : 36, true)); // the first pictures of the opening, as wide as the screen
  { const n = 256, d = new Uint8Array(n * n * 4), r = seeded(5), f = new Float64Array(n * n); for (let i = 0; i < n * n; i++) f[i] = r(); // fine grain: r one grain, g the slope of the paper
    for (let y = 0, i = 0; y < n; y++) { const p = y * n, q = (y + 1 & 255) * n; for (let x = 0; x < n; x++, i += 4) { const a = f[p + x], b = ((a + f[p + (x + 1 & 255)] + f[p + (x + 2 & 255)] + f[p + (x + 3 & 255)] + f[q + x] + f[q + (x + 1 & 255)]) / 6 - .5) * 420 + 128; d[i] = a * 255; d[i + 1] = b < 0 ? 0 : b > 255 ? 255 : b; d[i + 3] = 255; } }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; u('uGrain', t); }
  u('uTint', HUE.map(h => [rgb(LIME), rgb(CORAL), rgb(SKY), rgb(GRAPE), new THREE.Vector3(.9, .86, .84), new THREE.Vector3(.3, .3, .35)][h]));
  u('uF', F.tex); for (const k of ['uA', 'uB', 'uKey', 'uQ', 'uTime', 'uT', 'uSpeed', 'uFeed', 'uHero', 'uFog', 'uShade', 'uShK', 'uBlink', 'uGrow', 'uSkyK', 'uOpen', 'uBounce', 'uSh', 'uDeep', 'uCrease', 'uFlood', 'uSoft', 'uWave', 'uDay']) u(k, 0);
  for (const k of ['uStorm', 'uU3', 'uU4', 'uU5', 'uU6', 'uU7', 'uU8', 'uGlow']) u(k, v4()); u('uVP', new THREE.Matrix4()); u('uCam', new THREE.Vector3()); u('uPtr', new THREE.Vector2()); u('uLook', new THREE.Vector2()); u('uLid', new THREE.Vector2()); u('uSL', new THREE.Vector2(.34, -.5)); u('uRes', new THREE.Vector2(1280, 720));
  /* the light's picture of the pieces: tint (blurred by its mip levels on the paper) and depth (sharp, piece on piece) */
  const depth = new THREE.DepthTexture(1024, 650); depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter; depth.type = THREE.UnsignedIntType;
  const rt = new THREE.WebGLRenderTarget(1024, 650, { depthTexture: depth, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); u('uSC', rt.texture); u('uSD', depth);
  const mat = (vs, fs, o = {}, defs = '') => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: defs + HEAD + vs, fragmentShader: defs + HEAD + fs, uniforms: U, side: THREE.DoubleSide, ...o });
  const plane = seg => { const b = new THREE.PlaneGeometry(1, 1, 1, seg), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.instanceCount = N; return g; };
  const geo = plane(5), flat = plane(1), pieces = new THREE.Mesh(geo, mat(VERT, FRAG, { alphaToCoverage: !!a2c }, '#define BEND\n' + (a2c ? '#define A2C\n' : ''))), caster = new THREE.Mesh(geo, mat(VERT, SFRAG, {}, '#define SHADOW\n#define BEND\n'));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(PVERT, PFRAG, { depthTest: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 4000 }));
  const S = o => { const s = new THREE.Scene(); s.matrixWorldAutoUpdate = false; o.forEach(m => { m.frustumCulled = false; s.add(m); }); return s; };
  const sPaper = S([paper]), sPieces = S([pieces]), sCast = S([caster]), cam = new THREE.Camera();
  /* the glass without a bottom */
  const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new THREE.Vector2(CUP.r0 + (CUP.r1 - CUP.r0) * Math.pow(t, 1.15) + .02 * Math.sin(t * 3), CUP.bottom + (CUP.top - CUP.bottom) * t)); }
  const lathe = new THREE.LatheGeometry(prof, 72), gm = (side, k) => { const m = new THREE.Mesh(lathe, mat(GVERT, GLASS, { transparent: true, depthWrite: false, side })); m.material.uniforms = { ...U, uM: { value: new THREE.Matrix4() }, uK: { value: 1 }, uFlr: { value: 0 } }; return m; };
  const gBack = gm(THREE.BackSide), gFront = gm(THREE.FrontSide); const ring = (r, y, w) => new THREE.TorusGeometry(r, w, 10, 90).rotateX(Math.PI / 2).translate(0, y, 0);
  const solid = (g, col) => { const m = new THREE.Mesh(g, mat(GVERT, SOLID, { transparent: true })); m.material.uniforms = { ...U, uM: { value: new THREE.Matrix4() }, uK: { value: 1 }, uCol: { value: rgb(col) } }; return m; };
  const rim = solid(ring(CUP.r1 + .01, CUP.top, .035), '#3B2B52'), foot = solid(ring(CUP.r0 + .01, CUP.bottom, .045), '#3B2B52'), floor = solid(new THREE.CylinderGeometry(CUP.r0 + .02, CUP.r0 + .02, .09, 64).translate(0, CUP.bottom - .02, 0), '#170D22');
  const sGlassB = S([gBack]), sGlassF = S([rim, foot, floor, gFront]), cup = [gBack, gFront, rim, foot, floor];
  /* the doors: a frame, two leaves of a hundred panes, a knob */
  const dw = DOOR.cw * 10, dh = dw * 16 / 9, box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), merge = gs => { const p = [], n = []; gs.forEach(g => { const q = g.toNonIndexed(); p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
  const doors = [DOOR.ax, DOOR.bx].map((cx, d) => { const s = d ? 1 : -1; // hinge on the outer side; geometry is written from the hinge
    const hx = s * (dw / 2 + .1), leaf = merge([box(dw + .14, dh + .14, .06, -hx, 0, .09), box(.12, dh + .2, .12, -hx - dw / 2 - .04, 0, .13), box(.12, dh + .2, .12, -hx + dw / 2 + .04, 0, .13), box(dw + .2, .12, .12, -hx, dh / 2 + .04, .13), box(dw + .2, .12, .12, -hx, -dh / 2 - .04, .13)]);
    const knob = merge([new THREE.SphereGeometry(.13, 24, 16).translate(-hx - s * (dw / 2 + .03), -.25, .34), new THREE.CylinderGeometry(.05, .05, .2, 16).rotateX(Math.PI / 2).translate(-hx - s * (dw / 2 + .03), -.25, .24)]);
    const hole = merge([box(dw + .26, dh + .24, .01, 0, 0, .005)]); const sk = solid(hole, '#ffffff'); { const uu = sk.material.uniforms; sk.material = mat(GVERT, HOLE, { transparent: true }); sk.material.uniforms = uu; } const m = [sk, solid(leaf, '#E9E4DB'), solid(knob, '#FF5C50')]; m.hinge = cx + hx; m.cx = cx; return m; });
  const sDoors = S(doors.flat()), M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  /* what is written on the page follows the depth of the doors: leaves and knobs first, the sky only where it shows */
  doors.forEach(d => { d[1].renderOrder = 0; d[2].renderOrder = 1; d[0].renderOrder = 2; });
  /* the shouted words */
  const quad = new THREE.PlaneGeometry(1, 1), shout = (opening ? words : []).map(([w, c]) => { const k = drawShout(w, c, 300), t = new THREE.CanvasTexture(k); t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; gl.initTexture(t); const m = new THREE.Mesh(quad, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;\n' + WVERT, fragmentShader: 'precision highp float;\n' + WFRAG, uniforms: { uWord: { value: t }, uAt: { value: v4() }, uRot: { value: v4() } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.visible = false; m.w = k.width; m.h = k.height; return m; });
  const sWords = S(shout); let cast = '';
  await turn();
  const info = { F, U, gl, shout, resize(w, h, r) { gl.setPixelRatio(r); gl.setSize(w, h, false); U.uRes.value.set(Math.floor(w * r), Math.floor(h * r)); } };
  info.camera = c => { const D = c.dist, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw); const pc = new THREE.PerspectiveCamera(c.fov, 16 / 9, .05, 120); pc.position.set(c.tx + D * sy * cp, c.ty - D * sp, D * cy * cp); pc.up.set(0, cp, sp).normalize(); if (Math.abs(sy) > 0) pc.up.set(0, 1, 0); pc.lookAt(c.tx, c.ty, 0); pc.rotateZ(c.roll || 0); if (c.push) pc.translateZ(-c.push); pc.updateMatrixWorld(); U.uVP.value.multiplyMatrices(pc.projectionMatrix, M.copy(pc.matrixWorld).invert()); U.uCam.value.copy(pc.position); };
  /** st: { count, cup:{k, y}, door:{k, open}, floor } */
  info.render = st => {
    geo.instanceCount = st.count; const has = st.count > 0; if (!has) U.uSh.value = 0;
    // the doors and the window stand still between two presses: their shadow picture is drawn once for each state
    const key = U.uKey.value === 0 && (U.uA.value === 7 || U.uA.value === 8) && !U.uLid.value.x ? [U.uA.value, st.count, U.uU7.value.x, U.uU8.value.x, U.uSL.value.x, U.uSL.value.y].join() : '';
    if ((U.uSh.value > 0 || U.uShK.value > 0) && !(key && key === cast)) { cast = key; gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); if (has) gl.render(sCast, cam); }
    gl.setRenderTarget(null); gl.setClearColor(0x170d22, 1); gl.clear(); const deep = U.uStorm.value.x > .5; paper.material.depthTest = !deep; const under = deep || st.door && st.door.k > 0 && st.door.k < 1; if (under) gl.render(sPaper, cam);
    if (st.door && st.door.k > 0) { doors.forEach((d, i) => { const s = i ? 1 : -1; d.forEach((m, j) => { m.material.uniforms.uK.value = st.door.k; m.material.uniforms.uM.value.makeTranslation(j ? d.hinge : d.cx, DOOR.y + (1 - st.door.k) * -7.5 * 0, 0); if (j) m.material.uniforms.uM.value.multiply(M2.makeRotationY(s * st.door.open)); }); }); gl.render(sDoors, cam); }
    const g = st.cup && st.cup.k > 0; if (g) { cup.forEach(m => { m.material.uniforms.uM.value.makeTranslation(CUP.x, st.cup.y, CUP.z); m.material.uniforms.uK.value = st.cup.k; }); floor.visible = st.floor > 0; floor.material.uniforms.uM.value.makeTranslation(CUP.x + (1 - Math.min(1, st.floor)) * 5, st.cup.y, CUP.z); }
    if (has) gl.render(sPieces, cam); if (!under) gl.render(sPaper, cam); if (g) gl.render(sGlassB, cam); if (g) gl.render(sGlassF, cam); if (shout.some(m => m.visible)) gl.render(sWords, cam);
  };
  return info;
}
