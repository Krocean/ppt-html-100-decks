import * as THREE from 'three';
import { createStage, sceneBlocks, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, backOut, hash, seeded } from './stage.js';
import * as W from './world.js';
import * as P from './parts.js';
import { makeLens, wordTex } from './lens.js';
const $ = s => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { U, C, lin } = W, TOTAL = 9, INTRO = 6.6, Y0 = 18, PI = Math.PI;
const SAY = [];
let R, A, A2, B, cam, scA, scB, copyQ, lens, show, shop = null, words = {}, O = {};
const M4 = new THREE.Matrix4(), Qn = new THREE.Quaternion(), Eu = new THREE.Euler();
const DAYS = [['11월 2일', 60896, 0], ['12월 10일', 980000, 38], ['12월 13일', 1207587, 41], ['12월 15일', 1504543, 43]], LAST = 3, PXD = [1.20, 1.50, 1.78, 2.06];
const seg = i => { const a = Math.min(LAST - 1, Math.floor(clamp(i, 0, LAST))); return [a, a + 1, clamp(i, 0, LAST) - a]; };
const dayX = i => { const [a, b, f] = seg(i); return mix(PXD[a], PXD[b], f); };
const dayN = i => { const [a, b, f] = seg(i); return mix(DAYS[a][1], DAYS[b][1], f) / 1e4; };
const numText = i => i === 1 ? '약 98만' : DAYS[i][1].toLocaleString('en-US');

/* The page of slide K on a Mac shows only the turn K-1 > K and scene K (S.page = K; 0 = one page plays everything): what belongs to other scenes is not built there. NONE stands in for it: every call and every value set on it goes nowhere */
const NONE = new Proxy(function () { }, { get: (t, k) => k === 'visible' ? false : k === Symbol.toPrimitive ? () => 0 : NONE, set: () => true, apply: () => NONE });
const real = l => l.filter(o => o !== NONE);

function init(S) {
  const on = (...p) => !S.page || p.includes(S.page), make = (p, f) => on(...p) ? f() : NONE;
  R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = true;
  W.initTextures(on(1, 2, 3, 4, 5, 6, 9));
  const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); A = rt(); B = rt(); A2 = rt();
  cam = new THREE.PerspectiveCamera(30, 16 / 9, .05, 200); scA = new THREE.Scene(); scB = new THREE.Scene();
  O.back = W.makeBackdrop(); O.hero = make([1, 2, 3, 4, 5, 6, 9], () => W.makePickle({ wart: .095 })); O.shoal = make([1, 2], () => W.makeShoal(6)); O.cord = make([1, 2, 7, 8, 9], () => W.makeCord(26)); O.cord2 = make([7, 8], () => W.makeCord(26)); O.water = make([1, 2, 3, 4, 9], W.makeWater); O.lid = make([1, 2, 7, 8], () => W.makeLid());
  O.glass = make([1, 2, 3], W.makeGlass); O.bub = make([1, 2, 3, 4], () => W.makeBubbles(150)); O.fins = make([1], () => W.makeFins(24)); O.drops = make([1, 2], () => W.makeDrops(36));
  const dl = []; for (const i of [3, 0, 5, 8, 1, 2, 4, 6, 7]) { const a = i * 2.4, q = .9 + 1.0 * hash(i); dl.push([Math.cos(a) * q, .1, Math.sin(a) * q - .95, .5 + hash(i + 9) * .55, a]); } O.dill = make([1, 2, 3, 4], () => W.makeDill(dl));
  const sd = []; for (let i = 0; i < 300; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 300) * 2.86; sd.push([Math.cos(a) * q, .2 + .16 * hash(i) + .1 * hash(i + 3), Math.sin(a) * q, .10 + .05 * hash(i + 7), 0]); } O.floor = make([1, 2, 3, 4], () => W.makeSeeds(sd));
  O.label = make([1], () => W.paper(5.6, 2.7, 3.2, W.print(1536, 740, (g, w, h) => { g.fillStyle = '#FBF6E3'; g.fillRect(0, 0, w, h); g.fillStyle = '#E63E27'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); g.fillStyle = '#1F4A1D'; g.textAlign = 'center'; g.font = '400 236px Title'; g.letterSpacing = '-12px'; g.fillText('전화', w / 2, 330); g.fillText('왔습니다', w / 2, 590); }))); O.label.position.y = 4.1;
  // 2: one seed for every ten thousand people. The first six stay together on the left; nobody hides behind the words, the float or the tag
  if (!on(2, 3)) O.many = NONE; else { const r = seeded(43), L = [], c2 = new THREE.PerspectiveCamera(27.5, 16 / 9, .05, 200); c2.position.set(.25, 6.85, 8.6); c2.lookAt(.25, 6.62, 0); c2.updateMatrixWorld();
    const at = (X, Y, z) => { const d = V(X / 640 - 1, 1 - Y / 360, .5).unproject(c2).sub(c2.position), k = (z - 8.6) / d.z; return V(.25 + d.x * k, 6.85 + d.y * k, z); };
    for (const [X, Y] of [[150, 166], [196, 150], [243, 164], [166, 211], [213, 199], [256, 213]]) { const p = at(X, Y, 1.0); L.push([p.x, p.y, p.z, .092, L.length, 0, X, Y]); }
    while (L.length < 151) { let best = null, bd = -1; for (let k = 0; k < 90; k++) { const X = mix(428, 1088, r()), Y = mix(92, 350, r()); if (X < 566 && Y > 222) continue; if (X > 800 && Y < 205) continue; const z = mix(-.6, 1.7, r()), p = at(X, Y, z); if (p.y > 7.78 || p.x * p.x + z * z > 6.6) continue; /* d, bd: squares */ let d = 9e9; for (let i = 0; i < L.length && d > bd; i++) { const q = L[i], a = q[6] - X, b = q[7] - Y, e = a * a + b * b; if (e < d) d = e; } if (d > bd) { bd = d; best = [p.x, p.y, p.z, .066 + .010 * r(), L.length, 0, X, Y]; } } if (!best) continue; let pd = 9e9; L.forEach((q, i) => { const d = Math.hypot(q[6] - best[6], q[7] - best[7]); if (d < pd) { pd = d; best[5] = i; } }); L.push(best); }
    O.many = W.makeSeeds(L); }
  O.bob = make([2, 3], P.makeBobber); O.tag = make([2, 3], P.makeTag); O.specs = make([3, 4, 5], P.makeSpecs); O.specs.matrixAutoUpdate = false; if (!on(3, 4)) O.col = NONE; else { const c3 = new THREE.PerspectiveCamera(44, 16 / 9, .05, 200), L = []; c3.position.set(.1, 1.42, 2.75); c3.lookAt(.1, 1.46, -1); c3.updateMatrixWorld(); for (let c = 0; c < 22; c++) for (let k = 0; k < 20; k++) { const u = k / 19, d = V((1024 + (c - 10.5) * mix(13.4, 19.6, Math.pow(u, .8))) / 640 - 1, 1 - (596 - (17.6 * k + 9.0 * k * u)) / 360, .5).unproject(c3).sub(c3.position), t = (-.35 - 2.75) / d.z; L.push([.1 + d.x * t, 1.42 + d.y * t, -.35, c, k, 20]); } O.col = P.makeColumn(L); } /* 22 strings of 20 = 440 */ O.ray = make([3, 4], P.makeBeam); O.bal = make([5, 6], P.makeBalance);
  O.p3 = make([3, 4], () => W.paper(3.7, 1.66, 0, W.print(1400, 628, (g, w, h) => { g.fillStyle = '#FBF6E3'; g.fillRect(0, 0, w, h); g.fillStyle = '#1F4A1D'; g.textAlign = 'center'; g.font = '400 190px Title'; g.letterSpacing = '-11px'; g.fillText('안경은 끝내', w / 2, 268); g.fillText('나오지 못했다', w / 2, 464); }), { seg: 40 })); O.p3.material.uniforms.uDis.value = .5; O.p3.material.uniforms.uSh.value = 2.3;
  O.p5 = make([5, 6], () => W.paper(17.2, 9.7, 0, W.print(2048, 1155, (g, w, h) => { const k = w / 17.2; g.fillStyle = '#FBF6E3'; g.fillRect(0, 0, w, h); g.fillStyle = '#E63E27'; g.fillRect(0, h - 128, w, 26); g.fillRect(0, h - 92, w, 6);
    g.fillStyle = '#1F4A1D'; g.font = '400 128px Title'; g.letterSpacing = '-8px'; g.fillText('가운데가 아니라', 226, 292); g.font = '400 372px Title'; g.letterSpacing = '-26px'; g.fillText('내 편', 206, 660);
    g.letterSpacing = '-1px'; g.strokeStyle = '#1F4A1D'; g.lineWidth = 1.5; g.font = '400 41px Text'; ['“나만을 위해 일하고 고민하는', '‘내 편인 AI 비서’. 사람들이 피클을', '그렇게 생각했으면 좋겠습니다.”'].forEach((t, i) => { g.fillText(t, 226, 796 + i * 57); g.strokeText(t, 226, 796 + i * 57); }); g.font = '400 30px Text'; g.letterSpacing = '0px'; g.lineWidth = .9; g.fillText('박채근 대표, 동아일보 인터뷰, 2026-12-16', 228, 978); g.strokeText('박채근 대표, 동아일보 인터뷰, 2026-12-16', 228, 978); }), { pr: .75, tilt: .9, seg: 120, grain: 2 }));
  const word = (k, p, draw) => { if (on(...p)) words[k] = wordTex(draw); };
  word('1b', [1, 2], g => { g.font = '400 168px Title'; g.letterSpacing = '-9px'; g.fillText('저는 사람이', 50, 400); g.fillText('아닙니다.', 50, 580); });
  { const g = document.createElement('canvas').getContext('2d'); g.font = '400 168px Title'; g.letterSpacing = '-9px'; [['저는 사람이', 345], ['아닙니다.', 525]].forEach(([t, y]) => [...t].forEach((c, i) => { if (c !== ' ' && c !== '.') SAY.push([50 + (g.measureText(t.slice(0, i)).width + g.measureText(t.slice(0, i + 1)).width) / 2, y]); })); }
  word('1a', [1, 2], g => { g.font = '400 104px Title'; g.letterSpacing = '-4px'; g.fillText('여보세요,', 56, 214); });
  word('w2', [2, 3], g => { g.font = '400 118px Title'; g.letterSpacing = '-6px'; g.fillText('43일, 약', 106, 340); g.font = '400 250px Title'; g.letterSpacing = '-15px'; g.fillText('25배', 90, 556); });
  word('wall', [4, 5], g => { g.font = '400 186px Title'; g.letterSpacing = '-12px'; g.fillText('얼굴에서', 82, 222); g.textAlign = 'right'; g.fillText('전화기로', 1186, 646); });
  word('w6', [6, 7], g => { g.font = '400 176px Title'; g.letterSpacing = '-9px'; g.fillText('받는 쪽도', 84, 284); g.fillText('사람이다', 84, 484); });
  word('w7', [7, 8], g => { g.font = '400 84px Title'; g.letterSpacing = '-5px'; ['그래서', '규칙이', '두 줄', '생겼다'].forEach((t, i) => g.fillText(t, 62, 150 + i * 98)); });
  word('w9', [9], g => { g.textAlign = 'center'; g.font = '400 56px Title'; g.letterSpacing = '-3px'; g.fillText('내 편인 AI가 건 전화를', 640, 330); g.font = '400 128px Title'; g.letterSpacing = '-8px'; g.fillText('당신은 받겠습니까', 640, 470); });
  O.back.material.uniforms.tWall.value = words.wall || null;
  O.fog = make([6, 7], () => P.makeFog(words.w6));
  if (on(7, 8)) O.lid.material.uniforms.tLid.value = P.lidPrint(); O.plugA = make([7, 8], P.makePlug); O.plugB = make([7, 8], P.makePlug); O.plugB.rotation.z = PI; O.shelf = make([8, 9], P.makeShelf); O.shelf.position.set(0, P.SHY, 0);
  scA.add(...real([O.back, O.fog, O.dill, O.floor, O.many, O.shoal, O.fins, O.p3, O.hero, O.specs, O.cord, O.cord2, O.bob, O.shelf, O.p5, O.bal, O.plugA, O.plugB, O.water, O.glass.back, O.ray, O.col, O.bub]));
  copyQ = new THREE.Mesh(O.back.geometry, new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}', depthTest: false, depthWrite: false })); copyQ.frustumCulled = false; copyQ.renderOrder = -10;
  scB.add(...real([copyQ, O.glass.front, O.label, O.lid, O.drops, O.tag])); { let first = 1; O.tag.traverse(o => { if (o.isMesh) { o.renderOrder = 50 + (first ? 0 : 1); if (first) o.onBeforeRender = () => R.clearDepth(); first = 0; } }); }   // the tag hangs outside the glass
  lens = makeLens(U.tNoise.value); show = sceneBlocks($('#stage'));
}
function resize(S) { if (!R) return; R.setPixelRatio(S.res); R.setSize(1280, 720, false); const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); A.setSize(w, h); A2.setSize(w, h); B.setSize(w, h); lens.resize(w, h); for (const m of [O.glass.front, O.drops]) m.material.uniforms.uPx.value.set(1 / w, 1 / h); O.bub.material.uniforms.uPxH.value = O.col.material.uniforms.uPxH.value = h; }

/* ---------- the settled pages: plain numbers, so that two of them can be mixed ---------- */
const LIME = [.571, .745, .102], LIMEb = [.457, .596, .082], MUS = [.80, .372, .012], DARK = [.014, .05, .010];
const hero0 = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1.2, bk: 0, sk: 0, rk: 1 };
const base = () => ({ cam: [0, 5.9, 27], at: [0, 5.45, 0], fov: 27.5, wl: 8, R: 3, dens: 1, shaft: 0, sea: 0, tilt: [0, 0], rip: 0, ripAt: [0, 0], top: [.66, .86, .13], low: [.10, .27, .012], bgA: LIME, bgB: LIMEb, sun: 1, jarOn: 1, envK: 1,
  gobo: 0, wall: 0, ink: 0, spec: 0, shadow: 0, sh: [0, Y0, 1, 0], dark: 0, whale: 0, swim: 0, fin: 0, jit: 0, st: 0, shoal: 0, dill: 0, floor: 0, water: 0, glass: 0, gk: 1, label: 0, lr: 0, bub: 0,
  lid: [0, 10.2, 0, 0, 0, 0], lidOn: 0, lidS: 0, lidT: 0, press: 0, hero: null, specs: 0, cord: null, cord2: null, plug: 0, hk: -1, drops: 0, splash: 0,
  many: 0, show: 0, lift: 0, bob: 0, bobY: 0, day: LAST, col: 0, p3: 0, p3y: 0, p5: 0, peel: 1, bal: 0, balY: 0, tip: 0, fog: 0, fogK: 1, fogY: 0, wipe: 0, wrote: 1, shelf: 0, shelfY: 0, close: 1, flat: 0, exp: 1, vig: .3, words: [] });
const Y8 = 20.6, Z8 = 79.4;
const POSTER = { cam: [-.35, 13.55, 9.6], at: [-.55, 12.05, 0], fov: 33 };
function heroPose(S, k) { // k: seconds since it burst out
  const spr = k <= 0 ? 0 : 1 - Math.exp(-k * 2.1) * Math.cos(k * 8.2), w = Math.exp(-Math.max(k, 0) * 1.1), t = S.time; let dx = 0, dy = 0; const d = S.user.drag;
  if (d) { if (d.on) { dx = d.x; dy = d.y; } else { const q = Math.max(0, S.time - d.t0), e = Math.exp(-q * 1.7); dx = d.x * e * Math.cos(q * 9); dy = d.y * e * Math.cos(q * 8.2 + .3); } }
  return { ...hero0, x: 2.25 + dx + .05 * Math.sin(t * .9), y: mix(7.2, 12.42, spr) + dy + .07 * Math.sin(t * 1.25), z: .5, rx: .16 + .05 * Math.sin(t * .8) + dy * .10, ry: .78 + .06 * Math.sin(t * .63) + w * Math.sin(k * 6) * .9 + dx * .14, rz: -1.18 + .035 * Math.sin(t * 1.1) + w * Math.sin(k * 8.2 + .6) * .42 - dx * .12 };
}
const par = (S, s, x, y) => { s.cam[0] += S.px * x; s.cam[1] -= S.py * y; return s; };
const PG = {
  1(S) { const T = S.time, s = base(); Object.assign(s, { cam: POSTER.cam.slice(), at: POSTER.at.slice(), fov: 33, hk: 60, R: 2.46, wl: 9.75, rip: .22, ripAt: [1.3, .4], lidOn: 1, lid: [-1.0, 15.75, -17, .72 + .10 * Math.sin(T * .5), .3, .62 + .12 * Math.sin(T * .37)], lidS: T * .35, gobo: 1, shoal: 1, dill: 1, floor: 1, water: 1, glass: 1, bub: 1, shaft: .25, drops: 1, words: [['1a', 1, 0, 0], ['1b', 1, 0, 0]] }); s.hero = heroPose(S, 60); s.cord = 'jar'; return par(S, s, .25, .15); },
  2(S) { const s = base(); Object.assign(s, { cam: [.25, 6.85, 8.6], at: [.25, 6.62, 0], fov: 27.5, top: [.86, .80, .10], low: [.42, .44, .015], bgA: [.86, .74, .20], bgB: [.62, .50, .08], dens: .8, shaft: .5, water: 1, glass: 1, bub: 0, envK: .45, many: 1, day: S.user.day, show: dayN(S.user.day), bob: 1, floor: 1, rip: .15, ripAt: [dayX(S.user.day), 1.5], words: [['w2', 1, 0, 0, 3]], vig: .35 }); return par(S, s, .35, .12); },
  3(S) { const s = base(); Object.assign(s, { cam: [.1, 1.42, 2.75], at: [.1, 1.46, -1], fov: 44, top: [.13, .24, .022], low: [.004, .018, .003], bgA: [.10, .16, .03], bgB: [.02, .05, .01], sun: .62, dens: 1.15, shaft: .5, floor: 1, dill: 1, specs: 1, col: 1, p3: 1, water: 1, vig: .75, bub: 0 }); s.hero = { ...hero0, x: .93, y: .86, z: -.35, rx: -PI / 2 + .42, ry: .16, rz: -.13, s: .42, sk: 1, rk: 0 }; return par(S, s, .12, .05); },
  4(S) { const T = S.time, k = S.user.k4, s = base(); Object.assign(s, { cam: [0, Y0, 9], at: [0, Y0, 0], fov: 33, bgA: MUS, bgB: MUS.map(v => v * .82), sun: 1.05, jarOn: 0, gobo: .8, wall: 1, ink: 1, spec: 0, shadow: 1, sh: [2.05, Y0 - .62 + .03 * Math.sin(T * .9), 1.50, .10], specs: 1, vig: .4 }); s.hero = { ...hero0, x: .12 + .04 * Math.sin(T * .7), y: Y0 + .02 + .05 * Math.sin(T * .9), z: .6, rx: -PI / 2 + mix(.12, .50, k) + S.py * .15, ry: mix(.0, .10, k) + S.px * .22, rz: -.10 + .02 * Math.sin(T * .8), s: .92, sk: 1 - k, rk: 1 }; s.spec = 1 - k; return s; },
  5(S) { const T = S.time, s = base(); Object.assign(s, { cam: [0, Y0, 9], at: [0, Y0, 0], fov: 33, bgA: C.milk.toArray(), bgB: C.milk.toArray().map(v => v * .8), sun: .92, jarOn: 0, wall: 1, p5: 1, peel: 0, bal: 1, vig: .22 }); const q = S.user.ads || {}, since = Math.max(0, T - (q.t0 ?? -99)), tr = Math.exp(-since * 2.4) * Math.sin(since * 13) * .035; s.tip = .235 + .012 * Math.sin(T * 1.1) - tr; s.hero = { ...hero0, x: 2.0, y: Y0 + 1.0, z: 0, s: .63, bk: 1, rz: s.tip }; return par(S, s, .3, .12); },
  6(S) { const s = base(); Object.assign(s, { cam: [0, Y0, 9], at: [0, Y0, 0], fov: 33, jarOn: 0, fog: 1, fogK: S.user.dbg ? 0 : 1, vig: .3 }); return s; },
  7(S) { const s = base(), o = S.user.ok || {}, q = Math.max(0, S.time - (o.t0 ?? -99)), k = o.on ? backOut(clamp(q / .45), 2.2) : 1 - easeOut(clamp(q / .35)); Object.assign(s, { cam: [-1.05, 30, 9.5], at: [-1.05, 30, 0], fov: 33, jarOn: 0, bgA: [.022, .070, .016], bgB: [.012, .036, .008], sun: 1.0, lidOn: 1, lid: [0, 30, 0, PI / 2 + S.py * .16, S.px * .16, 0], lidT: 1, press: k, plug: 1, words: [['w7', 1, 0, 0, 1]], vig: .35 }); s.cord = 'left'; s.cord2 = 'right'; return s; },
  8(S) { const s = base(); Object.assign(s, { cam: [0, Y8 + .2, Z8], at: [0, Y8, 0], fov: 33, jarOn: 0, bgA: [.10, .16, .04], bgB: [.02, .05, .01], sun: .95, shelf: 1, close: 1, vig: .45 }); return par(S, s, 2.2, .8); },
  9(S) { const T = S.time, s = base(), a = S.user.ans || {}, q = Math.max(0, T - (a.t0 ?? -99)), k = a.on ? smooth(q / 1.2) : 1 - smooth(q / .8); Object.assign(s, { cam: [0, 3.2, 2.4], at: [0, 4.6, -6], fov: 60, R: 60, sea: 1, dens: .95, shaft: .8, top: [mix(.075, .11, k), mix(.20, .34, k), mix(.045, .07, k)], low: [.0015, .020, .005], sun: 1.35, water: 1, bub: 0, words: [['w9', 1, 0, 0, 2]], vig: .5 });
    const c = T % 2.6, ring = c < 1.1 ? Math.sin(c * PI / 1.1) * (1 - k) : 0; s.hero = { ...hero0, x: .01 * ring * Math.sin(T * 70), y: 4.40 + .03 * Math.sin(T * .6), z: .42, rx: -.62, ry: .22 + .12 * Math.sin(T * .3), rz: .32 + .07 * ring * Math.sin(T * 62) + .03 * Math.sin(T * .5) - k * .25, s: .235 }; s.rip = ring; s.ripAt = [0, -1.7]; s.cord = 'down'; return par(S, s, .5, .2); }
};
const blend = (a, b, k) => { if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k; if (Array.isArray(a) && Array.isArray(b) && typeof a[0] === 'number' && typeof b[0] === 'number') return a.map((v, i) => blend(v, b[i], k)); if (a && b && typeof a === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const o = {}; for (const i in a) o[i] = blend(a[i], b[i], k); return o; } return k < .5 ? a : b; };
const FLAGS = ['shoal', 'dill', 'floor', 'water', 'glass', 'bub', 'lidOn', 'many', 'bob', 'col', 'p3', 'p5', 'bal', 'fog', 'shelf', 'jarOn', 'specs', 'plug'];
const both = (s, a, b) => { for (const f of FLAGS) s[f] = Math.max(a[f], b[f]); return s; };

/* ---------- the opening ---------- */
function intro(S) {
  const t = S.t, s = base(); Object.assign(s, { shoal: 1, dill: 1, floor: 1, water: 1, glass: 1, bub: 1, lidOn: 1 }); s.st = t;
  const pull = smoother(span(t, .95, 2.05)), z = 2.3 * Math.pow(27 / 2.3, pull) + .25 * (1 - pull) * t;
  s.cam = [.3 * (1 - pull) * Math.sin(t * .5), mix(3.0, 5.9, pull), z]; s.at = [0, mix(5.9, 5.45, pull), mix(-6, 0, pull)]; s.fov = mix(66, 27.5, smooth(span(t, 1.0, 2.05)));
  const deep = s.sea = 1 - smoother(span(t, .9, 1.7)); s.dens = mix(1.75, 1, smoother(span(t, .9, 1.75))); s.top = blend([.66, .86, .13], [.085, .36, .05], deep); s.low = blend([.10, .27, .012], [.001, .022, .008], deep);
  s.shaft = mix(1, .25, pull); s.whale = 1 - smoother(span(t, 1.05, 1.75)); s.swim = 1 - smoother(span(t, 1.05, 1.8)); s.fin = 1 - smooth(span(t, 1.0, 1.35)); s.R = mix(60, 3, smoother(span(t, .85, 1.12))); s.dark = .97 * (1 - smoother(span(t, .95, 1.6)));
  s.lr = -2.9 * (1 - easeOut(span(t, 1.15, 2.06), 2.4)); s.gk = span(t, 1.15, 1.5); s.label = t > 1.22 ? 1 : 0; s.gobo = smooth(span(t, 1.5, 2));
  for (let i = 0; i < 3; i++) { const q = span(t, 2.08 + i * .22, 2.24 + i * .22); if (q > 0 && q < 1) s.jit = Math.sin(q * PI); }   // it rings: three shivers
  s.cam[0] += s.jit * .16 * Math.sin(t * 150); s.rip = Math.max(s.jit, t > 2.78 ? Math.exp(-(t - 2.78) * .9) : 0); s.tilt = [s.jit * .02 * Math.sin(t * 90), 0]; s.lid[1] += s.jit * .10 * Math.abs(Math.sin(t * 118)); s.lid[3] = s.jit * .03 * Math.sin(t * 118);
  const f = (t - 2.76) / .38; if (f > 0) { const e = f * f * .45 + f * .55; s.lid = [mix(0, .25, e), 10.2 + Math.sin(Math.min(f, 1) * PI) * 1.7 - 4.0 * e, e * 25.6, f * 1.75, f * .5, f * .8]; if (f > 1.06) s.lidOn = 0; }
  const sp = t > 3.09 ? clamp((t - 3.09) / 1.5) : 0;
  if (t > 3.165) { const e = 1 - Math.pow(1 - span(t, 3.14, 3.9), 4), o = PG[1](S), q = 1 - Math.pow(1 - span(t, 4.1, 6.3), 3); Object.assign(s, o); s.lid[1] += (1 - q) * 9; s.lid[3] += (1 - q) * 5; s.lid[5] -= (1 - q) * 3; s.lidOn = t > 4.05 ? 1 : 0; s.cam[1] += (1 - e) * 1.5; s.cam[2] += (1 - e) * 5; s.at[1] -= (1 - e) * 1.4; s.hk = t - 3.2; s.hero = heroPose(S, t - 3.2 > 3.3 ? mix(t - 3.2, 60, smooth(span(t, 6.5, 6.6))) : t - 3.2); s.rip = Math.max(.22, Math.exp(-(t - 2.78) * .9)); }
  s.splash = sp; s.drops = span(t, 3.4, 4.2);
  s.words = [['1a', smooth(span(t, 4.05, 4.65)), 0, 26 * (1 - span(t, 4.0, 5.4))], ['1b', t > 4.7 ? 1 : 0, 0, 14 * (1 - span(t, 5.6, 6.5))]];
  if (t > 4.5 && t < 6.5) { s.say = SAY.map((q, i) => { const t0 = 4.72 + i * .125 + (i > 4 ? .16 : 0); return { x: q[0], y: q[1], f: span(t, t0, t0 + .36), o: Math.max(150 * easeOut(span(t, t0 + .33, t0 + .60)), 1300 * easeIn(span(t, 6.25, 6.5))) }; }); s.talk = SAY.reduce((m, q, i) => { const t0 = 4.72 + i * .125 + (i > 4 ? .16 : 0); return Math.max(m, Math.sin(span(t, t0 - .05, t0 + .11) * PI)); }, 0); }
  return s;
}

/* the cut end of the receiver, in its own frame: centre, outward normal, the two axes of the slice, and the turn that shows it to the camera */
const CUT = (() => { const T = V(-.1806, .9836, 0), n = T.clone().negate(), B = V(0, 0, 1), N = V(-.9836, -.1806, 0), m = new THREE.Matrix4().makeBasis(N.clone().negate(), B, n); return { c: V(-1.62, -.98, 0), n, N, B, q: new THREE.Quaternion().setFromRotationMatrix(m).invert() }; })();
/* ---------- the page turns: p = 0..1, a and b are the settled pages ---------- */
const TURN = {
  '1>2'(S, p, a, b) { // the receiver turns its head: the cut fills the picture, six of its seeds swell into mustard seeds, and the six become a hundred and fifty
    const X = .33, near = p < X, s = blend(a, b, smoother(span(p, .06, .56))), o = near ? a : b; for (const f of FLAGS) s[f] = o[f]; s.R = o.R; s.wl = o.wl; s.lid = a.lid.slice(); s.lid[1] += 12 * easeIn(span(p, 0, .17), 1.5); s.dry = p > .08; s.lidOn = near ? 1 : 0; s.hk = near ? 60 : -1; s.cord = near ? 'jar' : null; s.drops = 1 - span(p, 0, .16); s.rip = o.rip; s.ripAt = o.ripAt; s.gobo = near ? 1 - span(p, 0, X) : 0;
    const da = V(...a.at).sub(V(...a.cam)).normalize(), db = V(...b.at).sub(V(...b.cam)).normalize(), d = da.lerp(db, smoother(span(p, 0, X))).normalize(); s.cam = o.cam.slice(); s.at = near ? [s.cam[0] + d.x * 9, s.cam[1] + d.y * 9, s.cam[2] + d.z * 9] : b.at.slice(); s.fov = mix(a.fov, b.fov, smoother(span(p, 0, X)));
    if (p < .72) { const cp = V(...s.cam), cq = new THREE.Quaternion().setFromRotationMatrix(M4.lookAt(cp, V(...s.at), V(0, 1, 0))), ci = cq.clone().invert(), h = a.hero, qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(h.rx, h.ry, h.rz)), cap = CUT.c.clone().addScaledVector(CUT.n, .072), c0 = cap.clone().multiplyScalar(h.s).applyQuaternion(qa).add(V(h.x, h.y, h.z)).sub(cp).applyQuaternion(ci);
      const q = qa.slerp(cq.clone().multiply(CUT.q), smoother(span(p, .0, .24))), e = easeInOut(span(p, .02, X), 1.9), dist = p < X ? Math.abs(c0.z) * Math.pow(1.02 / Math.abs(c0.z), e) : mix(1.02, .90, span(p, X, .72)), m = 1 - smoother(span(p, .0, .27)), at = V(c0.x / -c0.z * dist * m, c0.y / -c0.z * dist * m, -dist).applyQuaternion(cq).add(cp);
      const pos = at.sub(cap.multiplyScalar(h.s).applyQuaternion(q)); s.hero = { ...h, x: pos.x, y: pos.y, z: pos.z, q };
      if (!near) { s.melt = Math.max(1e-4, easeInOut(span(p, .47, .66), 1.4)); s.seeds = W.SLICE.map(([x, y], i) => { const g = span(p, .34 + i * .026, .44 + i * .026), w = CUT.c.clone().addScaledVector(CUT.N, x * .522).addScaledVector(CUT.B, y * .522).addScaledVector(CUT.n, .066 + .06 * easeOut(g)).multiplyScalar(h.s).applyQuaternion(q).add(pos); return { x: w.x, y: w.y, z: w.z, r: g <= 0 ? 0 : .020 + .022 * backOut(g, 2.4), raw: 1 - smooth(g), on: smooth(g * 3), e: easeInOut(span(p, .50 + i * .014, .68 + i * .014), 1.8) }; }); if (p > .665) s.hero = null; } else s.hero.keep = 1; }
    if (!near && !s.seeds) s.hero = null;
    s.day = mix(0, b.day, smooth(span(p, .78, .97))); s.show = p < .78 ? DAYS[0][1] / 1e4 : dayN(s.day); if (p >= 1) s.show = b.show; s.bobY = 5 * Math.pow(1 - span(p, .54, .74), 2) - .16 * Math.sin(span(p, .74, .90) * PI);
    s.words = p < .5 ? [['1a', p < .30 ? 1 : 0, easeIn(span(p, 0, .20), 1.3), 0], ['1b', p < .32 ? 1 : 0, easeIn(span(p, .01, .225), 1.3), 0]] : [['w2', smooth(span(p, .63, .88)), 0, 0, 3]]; return s; },
  '2>3'(S, p, a, b) { // through the painted glass, down past the seeds, to the floor
    const k = smoother(span(p, .12, .92)), s = both(blend(a, b, k), a, b), z = easeInOut(span(p, 0, .66), 2.2); s.cam[2] = mix(a.cam[2], b.cam[2], z); s.cam[1] = mix(a.cam[1], b.cam[1], smoother(span(p, .25, .95))); s.at[1] = s.cam[1] - mix(a.cam[1] - a.at[1], b.cam[1] - b.at[1], k) - Math.sin(k * PI) * .5; s.at[2] = mix(0, -1, k); s.fov = mix(a.fov, 44, smooth(span(p, .2, .7)));
    s.many = 1; s.show = a.show; s.lift = 7 * easeIn(span(p, .25, 1), 1.6); s.bob = p < .75 ? 1 : 0; s.bobY = 4 * easeIn(span(p, .1, .7)); s.day = a.day; s.glass = s.cam[2] > 3.2 ? 1 : 0; s.bub = 1 - k; s.hero = p > .3 ? b.hero : null; s.specs = 1; s.dill = p > .3 ? 1 : 0; s.col = span(p, .56, 1); s.p3 = p > .34 ? 1 : 0; s.p3y = 9 * Math.pow(1 - span(p, .30, 1), 2.4);
    s.words = [['w2', 1, 0, 0, 3, 1 + 5 * easeIn(span(p, 0, .62), 2.4), 1 - smooth(span(p, .45, .6))]]; if (p > .6) s.words = []; return s; },
  '3>4'(S, p, a, b) { // the spectacles are lifted out of the jar, and become a receiver in the air
    const y = smoother(span(p, .04, .80)), s = both(blend(a, b, smooth(span(p, .30, .62))), a, b); s.cam[0] = mix(a.cam[0], b.cam[0], y); s.cam[1] = mix(a.cam[1], b.cam[1], y); const cy = s.cam[1]; s.cam[2] = cy < 10.4 ? mix(2.75, 1.9, smooth(span(cy, 1.4, 8.2))) : mix(1.9, 9, smoother(span(cy, 10.3, 17.95))); if (p > .8) s.cam[2] = 9;
    const lk = Math.sin(span(p, .04, .80) * PI) * .55; s.at = [s.cam[0], cy + lk * .7 - .08 * (1 - y), s.cam[2] - 4]; s.at = blend(a.at, s.at, smooth(span(p, 0, .15))); if (p > .8) s.at = [0, Y0, 0]; s.fov = mix(44, 33, smooth(span(p, .45, .85)));
    const e = smoother(span(p, .30, .86)), oa = [a.hero.x - a.cam[0], a.hero.y - a.cam[1], a.hero.z - a.cam[2]], ob = [b.hero.x, b.hero.y - Y0, b.hero.z - 9], o = blend(oa, ob, e), lead = Math.sin(span(p, 0, .5) * PI) * .28;
    s.hero = blend(a.hero, b.hero, e); s.hero.x = s.cam[0] + o[0] - Math.sin(e * PI) * .2; s.hero.y = cy + o[1] + lead; s.hero.z = s.cam[2] + o[2]; s.hero.ry += Math.sin(e * PI) * .5; const mo = smoother(span(p, .56, .98)); s.hero.sk = mix(1, b.hero.sk, mo); s.hero.rk = smooth(span(p, .5, .8)); s.hero.rx = mix(a.hero.rx, b.hero.rx, e);
    s.bub = Math.sin(span(p, .04, .46) * PI); s.jarOn = cy < 13 ? 1 : 0; s.water = s.jarOn; s.R = 3; s.wl = 8; s.sun = mix(a.sun, b.sun, smooth(span(p, .25, .5))); s.splash = p > .385 && p < 1 ? span(p, .385, .985) : 0; s.floor = p < .5 ? 1 : 0; s.dill = s.floor; s.col = p < .4 ? 1 : 0; s.colUp = 1.7 * easeIn(span(p, 0, .34), 1.5); s.p3 = p < .4 ? 1 : 0; s.p3y = -3.2 * easeIn(span(p, .0, .4), 1.5); s.wall = p > .45 ? 1 : 0; s.ink = span(p, .62, 1); s.shadow = smooth(span(p, .58, .9)); s.gobo = b.gobo * smooth(span(p, .5, .8)); s.glass = 0; s.gk = 0; s.shaft = mix(.5, 0, span(p, .3, .5)); s.spec = mix(1, b.spec, mo); return s; },
  '4>5'(S, p, a, b) { // the receiver straightens into the beam of a balance; a label unrolls behind it
    const k = smoother(span(p, .05, .72)), s = both(blend(a, b, k), a, b); s.hero = blend(a.hero, b.hero, k); s.hero.rx = mix(a.hero.rx, 0, k); s.hero.ry = a.hero.ry * (1 - k) + Math.sin(k * PI) * .8; s.hero.z += Math.sin(k * PI) * 1.2; s.specs = 1 - span(p, 0, .3); s.hero.sk = a.hero.sk * (1 - smooth(span(p, 0, .4)));
    const sw = span(p, .55, 1); s.tip = b.tip * (sw <= 0 ? 0 : sw >= 1 ? 1 : 1 - Math.exp(-sw * 5) * Math.cos(sw * 15) * (1 - sw * sw)); s.hero.rz = mix(a.hero.rz, 0, span(k, 0, 1)) + s.tip; s.shadow = 1 - smooth(span(p, 0, .35)); s.gobo = a.gobo * (1 - k); s.ink = 1; s.peel = 1 - easeInOut(span(p, .06, .72), 2); s.balY = 9 * Math.pow(1 - span(p, .28, .74), 2.4); s.bal = p > .2 ? 1 : 0; return s; },
  '5>6'(S, p, a, b) { // the label is peeled off: fogged glass behind it
    const s = both(blend(a, b, 0), a, b); s.peel = easeInOut(span(p, .14, .82), 2.1); const f = easeIn(span(p, .02, .55), 2.2) * 11; s.balY = -f; s.hero = { ...a.hero, y: a.hero.y - f, rz: a.hero.rz + f * .10, rx: f * .1 }; s.tip = a.tip + f * .02; if (p > .6) { s.bal = 0; s.hero = null; } s.p5 = p < .84 ? 1 : 0; s.vig = mix(a.vig, b.vig, p); s.wrote = smooth(span(p, .45, .97)); return s; },
  '6>7'(S, p, a, b) { // a hand clears the glass, a red lid rolls across
    const q = span(p, .30, .60), r = span(p, .60, .87), s = both(blend(a, b, p < .59 ? 0 : 1), a, b); s.wipe = easeInOut(span(p, 0, .46), 1.6); s.wrote = 1; s.fog = p < .59 ? 1 : 0; s.fogK = 1; s.cam = [...b.cam]; s.at = [...b.at]; if (p >= .6) { s.cam = b.cam.slice(); }
    const e = easeOut(q, 2.2), g = easeInOut(r, 2.6); s.lid = p < .60 ? [mix(9.4, -1.05, e), 30 + Math.sin(e * PI) * .3, 5.4, PI / 2, mix(-.55, 0, e), 0] : [mix(-1.05, b.lid[0], g), 30, mix(5.4, b.lid[2], g), b.lid[3], b.lid[4] * g, 0]; s.lidS = p < .6 ? mix(-4.6, -1.5, e) : mix(-1.5, 0, backOut(r, 1.2)); if (p >= 1) s.lidS = 0; s.lidOn = p > .28 ? 1 : 0;
    s.words = p > .62 ? [['w7', smooth(span(p, .70, .96)), 0, 0, 1]] : []; s.plug = p > .66 ? mix(8, 1, easeOut(span(p, .66, .98), 3)) : 0; s.cord = p > .66 ? 'left' : null; s.cord2 = p > .66 ? 'right' : null; s.lidT = 1; return s; },
  '7>8'(S, p, a, b) { // one lid among many: back, back, until the cupboard is full; then they close
    const k = smoother(span(p, .06, .66)), s = both(blend(a, b, k), a, b), z = a.cam[2] * Math.pow(b.cam[2] / a.cam[2], k); s.cam = [mix(a.cam[0], b.cam[0], k), mix(30, b.cam[1], k * k), z]; s.at = [mix(a.at[0], b.at[0], k), mix(30, b.at[1], k * k), 0]; const t = smoother(span(p, .02, .40)); s.lid = [0, 30 + Math.sin(t * PI) * 1.2, mix(0, 0, t) + Math.sin(t * PI) * 4, a.lid[3] * (1 - t), a.lid[4] * (1 - t), 0]; s.lidT = 1 - span(p, .5, .9); s.lidOn = s.main = p < .999 ? 1 : 0; s.lidS = -4 * t * (1 - t); s.shelfY = -46 * Math.pow(1 - smooth(span(p, .0, .36)), 1.6); s.close = span(p, .46, 1); s.plug = p < .4 ? 1 + 12 * easeIn(span(p, 0, .35)) : 0; s.cord = s.plug ? 'left' : null; s.cord2 = s.plug ? 'right' : null; s.words = p < .4 ? [['w7', 1, easeIn(span(p, 0, .4), 1.3), 0, 1]] : []; return s; },
  '8>9'(S, p, a, b) { // a cord springs out of the open jar, pulls tight, and drags us in; one straight waterline climbs the picture
    const L = mix(760, -40, easeInOut(span(p, .55, .84), 1.7)), mouth = V(22.65, 19.8 + 8.9, 0); let A = null;
    if (L > -39) { A = { ...a }; const k = easeIn(span(p, .27, .66), 1.9), m = smoother(span(p, .27, .60)), z = Z8 * Math.pow(6.4 / Z8, k) - 2.6 * easeOut(span(p, .66, .84)); A.shelf = 1; A.cam = [mix(a.cam[0], mouth.x, m), mix(a.cam[1], 31.2, m), z]; A.at = [mix(a.at[0], mouth.x, m), mix(a.at[1], 28.4, m), 0]; A.vig = mix(a.vig, .5, p); A.toss = easeOut(span(p, .0, .24)); A.top = blend(a.top, [.30, .56, .07], span(p, .2, .5)); A.low = blend(a.low, [.05, .14, .01], span(p, .2, .5)); A.flat = smooth(span(p, .3, .5));
      const out = easeOut(span(p, .02, .22), 2.6); A.cord = p > .02 ? 'pull' : null; A.pull = { out, taut: smooth(span(p, .16, .27)), hum: p > .22 ? Math.exp(-(p - .22) * 9) : 0, m: mouth }; }
    if (L > 755) return A;
    const s = blend(b, b, 0), lag = Math.max(0, L + 40), e = span(p, .55, 1); s.words = [['w9', smooth(span(p, .68, .97)), 0, 0, 2]]; s.cord = 'down'; s.cam[1] += lag / 304; s.at[1] += lag / 304; s.hero = { ...b.hero, rz: b.hero.rz + .55 * Math.sin(e * 15) * Math.pow(1 - e, 2), rx: b.hero.rx + .3 * Math.sin(e * 11) * Math.pow(1 - e, 2) }; s.rip = 1.2 * (1 - e); s.dens = mix(1.6, b.dens, smooth(e)); if (A) s.split = { L, A }; return s; }
};
const DUR = { '1>2': 3.2, '2>3': 2.6, '3>4': 2.8, '4>5': 2.4, '5>6': 2.4, '6>7': 2.6, '7>8': 2.8, '8>9': 3.0 };
function stateOf(S) {
  if (S.settled || (!S.from && !S.intro)) return PG[S.scene](S);
  if (S.intro) return intro(S);
  const a = Math.min(S.from, S.scene), b = Math.max(S.from, S.scene), f = TURN[a + '>' + b];
  if (f && b === a + 1) return f(S, S.dir > 0 ? S.p : 1 - S.p, PG[a](S), PG[b](S));
  const s = S.p < .10 ? PG[S.from](S) : PG[S.scene](S); s.splash = S.p; return s;   // any other jump: a wave over the lens
}

/* ---------- numbers to pictures ---------- */
const set = (o, a) => o.set(a[0], a[1], a[2]);
function apply(S, s) {
  const T = S.time, tw = T % 1000; U.uTime.value = tw;
  cam.fov = s.fov; set(cam.position, s.cam); cam.lookAt(...s.at); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
  const bu = O.back.material.uniforms; bu.uIVP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); bu.uGobo.value = s.gobo; bu.uWall.value = s.wall; bu.uInk.value = s.ink; bu.uSpec.value = s.spec; bu.uShadow.value = s.shadow; bu.uSh0.value.set(...s.sh); bu.uFloor.value = s.cam[1] < 14 && !s.sea ? 1 : 0;
  U.uWl.value = s.wl; U.uR.value = s.R; U.uSea.value = s.sea; U.uDens.value = s.dens; U.uTilt.value.set(s.tilt[0] + .006 * Math.sin(T * .9), s.tilt[1]); U.uShaft.value = s.shaft; U.uJarOn.value = s.jarOn > .5 ? 1 : 0; U.uEnvK.value = s.envK; set(U.uTopC.value, s.top); set(U.uDeepC.value, s.low); set(U.uBgA.value, s.bgA); set(U.uBgB.value, s.bgB); U.uSunC.value.set(2.5 * s.sun, 2.35 * s.sun, 1.9 * s.sun);
  O.water.visible = !!s.water; O.water.material.uniforms.uRip.value.set(s.ripAt[0], s.ripAt[1], s.rip, 0); O.glass.front.visible = !!s.glass; O.glass.back.visible = !!s.glass; O.glass.back.material.uniforms.uK.value = s.gk; O.glass.front.material.uniforms.uFog.value = s.many ? 1 : 0; O.label.visible = !!s.label; O.label.rotation.y = s.lr + s.jit * .02 * Math.sin(T * 70);
  O.dill.visible = !!s.dill; O.dill.count = s.p3 || S.scene === 3 || S.from === 3 ? 3 : 9; O.floor.visible = !!s.floor; O.bub.visible = s.bub > .01; O.shoal.visible = !!s.shoal; O.fins.visible = s.fin > .01;
  if (s.shoal) shoal(S, s, T);
  // the pickle, its cord, the spectacles that share its frame
  const h = s.hero; O.hero.visible = !!h && h.rk > .01; O.specs.visible = !!h && s.specs > .01 && h.sk > .02;
  { const u = O.hero.material.uniforms; u.uMelt.value = s.melt > 0 ? s.melt : -1; u.uTalk.value = s.talk || 0; if (s.seeds) s.seeds.forEach((q, i) => u.uSock.value[i].set(W.SLICE[i][0], W.SLICE[i][1], q.on)); }
  if (h) { O.hero.position.set(h.x, h.y, h.z); if (h.q) O.hero.quaternion.copy(h.q); else O.hero.rotation.set(h.rx, h.ry, h.rz); O.hero.scale.setScalar(h.s); O.hero.updateMatrixWorld();
    let c = W.CURVE.phone; if (h.bk > 0) c = W.mixCurve(c, W.CURVE.beam, h.bk); if (h.sk > 0) c = W.mixCurve(c, SPEC, smooth(h.sk)); if (h.rk < 1) c = c.map(q => [q[0], q[1], q[2] * h.rk]); W.setCurve(O.hero.P, c); O.hero.material.uniforms.uWart.value = .095 * (1 - .85 * h.sk);
    if (O.specs.visible) { const g = smooth(span(h.sk, .02, .5)); O.specs.matrix.copy(O.hero.matrixWorld).multiply(M4.makeTranslation(0, -.98, 0)).multiply(new THREE.Matrix4().makeRotationX(PI / 2)).multiply(M4.makeScale(1, 1, Math.max(g, .02))); O.specs.children.forEach(m => { const u = m.material.uniforms; }); O.specs.matrixWorldNeedsUpdate = true; if (h.sk < .5) O.specs.matrix.multiply(M4.makeScale(mix(.88, 1, g), mix(.70, 1, g), 1)); } }
  O.cord.visible = !!s.cord; O.cord2.visible = !!s.cord2; O.drops.visible = !s.dry && s.cord === 'jar' || s.hk > -.2 && s.hk < 4 && !!h; O.drops.material.uniforms.uK.value = s.hk;
  if (s.cord === 'jar' && h) { const a = V(2.02, -.52, 0).applyMatrix4(O.hero.matrixWorld), b = V(3.1, -1.0, 0).applyMatrix4(O.hero.matrixWorld); O.cord.set(a, b, V(-.9, 12.3, 1.7), V(.1, 8.2, .3), 17); O.drops.material.uniforms.uFrom.value[0].copy(V(-1.6, -1.5, .1).applyMatrix4(O.hero.matrixWorld)); O.drops.material.uniforms.uFrom.value[1].copy(V(2.0, -.9, 0).applyMatrix4(O.hero.matrixWorld)); O.cord.material.uniforms.uWire.value = .05; }
  if (s.cord === 'down' && h) { const a = V(2.06, -.50, 0).applyMatrix4(O.hero.matrixWorld), b = V(3.2, .3, 0).applyMatrix4(O.hero.matrixWorld), x = .10 + .03 * Math.sin(T * .6); O.cord.set(a, b, V(x + .12, h.y + .75, h.z), V(x, 7.99, h.z + .15), 5.6); O.cord.material.uniforms.uWire.value = .0135; }
  if (s.cord === 'pull') { const q = s.pull, X = V(1, 0, 0).applyQuaternion(cam.quaternion), f = V(0, 0, -1).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion), D = cam.position.distanceTo(q.m), d = Math.min(4.6, D * .30), a = q.m.clone().add(V(0, -1.2, 0)), e = a.clone().lerp(cam.position.clone().addScaledVector(f, d).addScaledVector(up, -d * .36).addScaledVector(X, d * .13), q.out), len = e.distanceTo(a), sag = (1 - q.taut) * len * .16, w = q.hum * .5 * Math.sin(T * 46);
    O.cord.set(a, V(a.x + w, a.y + 3.6 + sag * 1.6, a.z + .2), a.clone().lerp(e, .62).add(V(-w, 1.4 + sag, 0)), e, len * mix(1.9, 1.12, q.taut) + 6); O.cord.material.uniforms.uWire.value = mix(.11, .05, smooth(span(D, 60, 12))); }
  // 1: what it says leaves the mouth as drops, and every drop lands as one syllable
  lens.U.uDn.value = s.say ? 1 : 0; if (s.say && h) { const m = V(1.62, -1.10, .02).applyMatrix4(O.hero.matrixWorld).project(cam), mx = (m.x + 1) * 640, my = (1 - m.y) * 360; s.say.forEach((q, i) => { const f = q.f, r = f <= 0 || q.o > 90 ? 0 : (10 + 24 * smooth(f * 3)) * (1 - q.o / 90 * .8); lens.U.uDr.value[i].set(mix(mx, q.x, f), mix(my, q.y, f) - Math.sin(f * PI) * 70, r, q.o); }); }
  // 7: two loose ends that meet when the lid is pressed
  O.plugA.visible = O.plugB.visible = s.plug > 0 && s.cord === 'left';
  if (s.cord === 'left') { const y = 27.60, z = 1.15; for (const m of [O.cord, O.cord2, O.plugA, O.plugB]) if (m.parent !== scB) scB.add(m); const gap = mix(1.15, .17, clamp(s.press, 0, 1.1)) + (s.plug - 1), sag = .12 * Math.sin(T * 1.3); O.plugA.position.set(-gap - .1, y + sag * (1 - s.press) * .5, z); O.plugB.position.set(gap + .1, y - sag * (1 - s.press) * .5, z); const a = O.plugA.position, b = O.plugB.position; O.cord.set(V(a.x - .4, a.y, z), V(a.x - 2.0, y - .15, z), V(-4.0 - s.plug, y + .25, z - .5), V(-7.5 - s.plug * 2, y + .5, z - 1), 13); O.cord2.set(V(b.x + .4, b.y, z), V(b.x + 2.0, y - .15, z), V(3.4 + s.plug, y + .5, z - .5), V(6.5 + s.plug * 2, y + 1.9, z - 1), 13); O.cord.material.uniforms.uWire.value = O.cord2.material.uniforms.uWire.value = .055; for (const m of [O.plugA, O.plugB]) m.scale.setScalar(1.15); }
  if (s.cord !== 'left' && O.cord !== NONE && O.cord.parent !== scA) scA.add(O.cord);
  O.lid.visible = !!s.lidOn; O.lid.position.set(s.lid[0], s.lid[1], s.lid[2]); O.lid.rotation.set(s.lid[3], s.lid[4], s.lid[5]); O.lid.rotateY(s.lidS); O.lid.material.uniforms.uTxt.value = s.lidT; O.lid.material.uniforms.uPress.value = s.press;
  const fc = 1 / Math.tan(s.fov * PI / 360) / 2; O.bub.material.uniforms.uFocal.value = O.col.material.uniforms.uFocal.value = fc;
  // 2
  O.many.visible = !!s.many; O.many.material.uniforms.uShow.value = s.show; O.many.material.uniforms.uLift.value = s.lift; O.many.material.uniforms.uOv.value = s.seeds ? 1 : 0; if (s.seeds) s.seeds.forEach((q, i) => { O.many.material.uniforms.uO.value[i].set(q.x, q.y, q.z, q.r); O.many.material.uniforms.uE.value[i].set(q.e, q.raw); }); O.bob.visible = O.tag.visible = !!s.bob;
  if (s.bob) { const x = dayX(s.day), y = s.wl + .06 * Math.sin(T * 1.7) + s.bobY, r = .05 * Math.sin(T * 1.3) + (S.user.lean || 0); O.bob.position.set(x, y, 1.5); O.bob.rotation.z = -r; O.tag.position.set(x + r * .6, y - 1.92, 1.62); O.tag.rotation.set(0, .10 * Math.sin(T * .7), r * .8); O.tag.scale.setScalar(.70 * .774); O.tag.position.sub(cam.position).multiplyScalar(.774).add(cam.position); O.tag.s.scale.y = 1.0; const i = Math.round(clamp(s.day, 0, LAST)); O.tag.write(DAYS[i][0], numText(i)); }
  // 3
  O.col.visible = s.col > .001; O.col.material.uniforms.uAmt.value = s.col; O.col.material.uniforms.uUp.value = s.colUp || 0; O.ray.visible = s.p3 > 0; O.ray.position.set(1.5, 8.2, -.9); O.ray.rotation.set(0, 0, -.09 + S.px * .05); O.ray.material.uniforms.uK.value = O.col.visible || S.scene === 3 || S.from === 3 ? clamp(1 - Math.abs(s.p3y) / 3) : 0;
  { const v = V(S.px, -S.py, .5).unproject(cam).sub(cam.position).normalize(), k = (-.35 - cam.position.z) / (v.z || -1); O.col.material.uniforms.uPush.value.set(cam.position.x + v.x * k, cam.position.y + v.y * k, S.px || S.py ? .22 : 0); }
  O.p3.visible = !!s.p3; O.p3.position.set(-.95, 2.50 + s.p3y + .05 * Math.sin(T * .5), -1.35); O.p3.rotation.set(-.07 + .02 * Math.sin(T * .4), .20 + .03 * Math.sin(T * .33), .055 + .02 * Math.sin(T * .47) - s.p3y * .12);
  // 5
  O.p5.visible = !!s.p5; O.p5.position.set(0, Y0, -4.6); O.p5.material.uniforms.uPeel.value = s.peel; O.bal.visible = !!s.bal;
  if (s.bal) { O.bal.position.set(2.0, Y0 + 1.0 + s.balY, 0); O.bal.scale.setScalar(.63); O.bal.needle.rotation.z = s.tip * 1.5; const L = 2.45, x = Math.cos(s.tip) * L, y = Math.sin(s.tip) * L; O.bal.L.position.set(-x, -y - 2.42, .1); O.bal.R.position.set(x, y - 2.42, .1); O.bal.L.rotation.z = .02 * Math.sin(T * 1.4); O.bal.R.rotation.z = .025 * Math.sin(T * 1.2 + 1); const n = 4 + ((S.user.ads && S.user.ads.n) || 0), q = Math.max(0, T - ((S.user.ads && S.user.ads.t0) ?? -99)); let hy = .04; const X = [-.25, .3, .22, .1, .35, -.2, .2, -.05];
    const tall = m => Math.min(1, 4.05 / O.bal.signs.slice(0, m).reduce((a, g) => a + g.userData.h * .93, 0)), sc = mix(tall(Math.max(4, n - 1)), tall(n), smooth(q / .35));   // the pile never leaves the picture
    O.bal.signs.forEach((g, i) => { g.visible = i < n; g.scale.setScalar(sc); const H = g.userData.h * sc, d = i === n - 1 && q < 1 ? 5 * Math.pow(1 - clamp(q / .32), 2) + .12 * Math.sin(clamp((q - .32) / .3) * PI) : 0; g.position.set(X[i], hy + H / 2 + d, .25 - i * .07 + (i % 2) * .16); g.rotation.set(0, (hash(i + 4) - .5) * .5, (hash(i + 11) - .5) * .16 + .015 * Math.sin(T * 1.7 + i)); hy += H * .93; }); }
  // 6
  O.fog.visible = !!s.fog; O.back.visible = !O.fog.visible; if (s.fog) { const u = O.fog.material.uniforms; if (!shop) { shop = P.makeShop(); u.tShop.value = shop.texture; } if (!shop.done) shop.done = shop.shoot(R); u.uFog.value = s.fogK; u.uW.value = s.wrote; u.uScroll.value = s.fogY; u.uKeep.value = S.settled ? 1 : 1 - span(s.wipe, 0, .02); u.uPar.value.set(S.px * .008, -S.py * .006); O.fog.wipe(S.user.strokes, T, s.wipe, s.wrote); }
  // 8
  O.shelf.visible = !!s.shelf; if (s.shelf) shelf(S, s, T);
  // the lens
  lens.U.uLine.value = s.split ? s.split.L : -99;
  lens.hU.uTime.value = lens.U.uTime.value = tw; lens.hU.uDrops.value = s.drops; lens.hU.tW.value = s.words[1] && s.words[1][1] > 0 ? words[s.words[1][0]] : lens.blank; lens.hU.uSplash.value = s.splash; lens.U.uExp.value = s.exp; lens.U.uVig.value = s.vig;
  for (let i = 0; i < 2; i++) { const w = s.words[i], m = w ? w[4] || 0 : 0; lens.U['tW' + i].value = w && w[1] > 0 ? words[w[0]] : lens.blank; lens.U['uA' + i].value.set(w ? w[1] : 0, w ? w[2] : 0, m === 1 || m === 3 ? 1 : 0, m === 2 ? .10 : .16); lens.U['uO' + i].value.set(m === 2 ? 640 : 760, m === 2 ? 150 : 520, 300, w && !m ? .35 + w[3] * .12 : m === 2 ? s.rip * 2.2 + .15 : 0); lens.U['uK' + i].value.set(...(m === 1 ? [.96, .90, .72, .9] : m === 3 ? [.010, .058, .009, .9] : m === 2 ? [2.6, 2.2, 3.2, .92] : [.010, .062, .010, .96])); lens.U['uZ' + i].value.set(w && w[5] || 1, 640, 380); }
}
/* spectacles as a pickle: two slices and a thin bridge */
const SPEC = [[-1.62, -.985, .80], [-1.62, -.95, .79], [-1.60, -.80, .12], [-1.0, -.70, .05], [-.5, -.70, .05], [0, -.70, .05], [.5, -.70, .05], [1.0, -.70, .05], [1.60, -.80, .12], [1.62, -.95, .79], [1.62, -.985, .80]];
const BODY = [[-1.0, 5.2, -1.2, .92, .2, 0], [1.25, 3.4, -.9, .9, -.4, 2], [-.9, 2.2, .3, .85, .5, 4], [.9, 6.4, .2, .8, -.2, 1], [-.2, 4.2, -2.0, .55, .3, 3], [.6, 1.3, -1.2, .7, 2.9, 5]];
const SEA = [[2.9, 5.35, -1.1, .98, -.95, .10], [-3.4, 4.5, -3.4, .8, .5, -.06], [3.2, 6.9, -4.6, .7, -.5, .05], [-1.4, 6.5, -5.2, .55, .45, .1], [1.6, 3.5, -4.4, .5, -.55, -.05], [-2.3, 3.0, -1.6, .34, .6, .05]];
function shoal(S, s, T) {
  let fi = 0; const sw = s.swim;
  BODY.forEach((p, i) => { const ph = p[5], q = SEA[i], d = q[4] < 0 ? 1 : -1, sc = mix(p[3], q[3], sw), se = i ? .5 : 1.15;
    const pos = V(mix(p[0], q[0] + q[4] * s.st * 1.7 * se, sw), mix(p[1], q[1] + s.st * .12, sw) + .10 * Math.sin(T * .5 + ph), mix(p[2], q[2], sw));
    Eu.set((.25 * Math.sin(T * .31 + ph)) * (1 - sw) + .16 * sw, (p[4] + .18 * Math.sin(T * .23 + ph)) * (1 - sw) + (d > 0 ? .22 : PI - .28) * sw, (.5 * Math.sin(ph * 1.7) + .12 * Math.sin(T * .4 + ph)) * (1 - sw) + q[5] * sw); Qn.setFromEuler(Eu); M4.compose(pos, Qn, V(sc, sc, sc)); O.shoal.setMatrixAt(i, M4);
    if (s.fin > .01) { const F = s.fin, tail = .22 * Math.sin(T * 1.9 - 3.4 + ((i * .618 + .13) % 1) * 6.3), add = (x, y, z, rx, ry, rz, k) => { const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(k * F, k * F, k * F)); m.premultiply(M4); O.fins.setMatrixAt(fi++, m); };
      add(-1.35, -.35, .45, .85, 0, PI + .35, 1.25); add(-1.35, -.35, -.45, -.85, 0, PI + .35, 1.1); add(2.8, .1 + tail, 0, 1.15, 0, -.35, .85); add(2.8, .1 + tail, 0, -1.15, 0, -.35, .85); } });
  O.fins.count = fi; O.fins.instanceMatrix.needsUpdate = true; O.shoal.instanceMatrix.needsUpdate = true;
  W.setCurve(O.shoal.P, W.mixCurve(W.CURVE.phone, W.CURVE.whale, s.whale)); O.shoal.material.uniforms.uSwim.value.set(s.swim * .22, 1.9, 3.4, 0); O.shoal.material.uniforms.uDark.value = O.dill.material.uniforms.uDark.value = s.dark;
}
const ORDER = [13, 1, 25, 5, 18, 10, 22, 4, 15, 7, 20, 0, 12, 26, 9, 2, 23, 17, 6, 19, 14, 3, 21, 11, 24, 8, 16];
function shelf(S, s, T) {
  O.shelf.position.y = P.SHY + s.shelfY; const hov = S.user.hov ?? -9, ha = S.user.hovT ?? -99; O.shelf.jars.material.uniforms.uHov.value.set(hov, S.scene === 8 ? 1 : 0, 0, 0); O.shelf.jars.material.uniforms.uFlat.value = s.flat;
  ORDER.forEach((j, o) => { const q = O.shelf.pos(j), t0 = o / 26 * .72, k = span(s.close, t0, t0 + .20); let y = 10.2, rz = 0, rs = 0, rx = 0; const w = 3.6 + 2 * hash(j);
    if (j === P.OPEN) { y += 1.05 + .22 * Math.sin(T * 1.1); rz = -.50 + .05 * Math.sin(T * .8); rx = .45; q.x += 1.3; q.z += 2.4; if (s.toss) { y += 16 * s.toss; q.x += 5 * s.toss; q.z += 9 * s.toss; rz -= 5 * s.toss; rx += 3 * s.toss; } } else if (j === P.HOVER) { const f = k * k; y += w * (1 - f) + (1.75 + .22 * Math.sin(T * 1.0 + 1)) * f; rz = .13 * f + .03 * Math.sin(T * .8); rx = .06 * f; q.z += 5.6 * f; } else if (j !== 13) { const f = k * k, land = span(s.close, t0 + .20, t0 + .28); y += w * (1 - f) + .22 * Math.sin(land * PI); rz = .28 * (hash(j + 3) - .5) * 2 * (1 - f); rs = 5 * (1 - easeOut(span(s.close, t0, t0 + .30))); }
    if (j === Math.round(hov) && S.scene === 8 && j !== P.OPEN) { const d = T - ha, e = Math.exp(-Math.max(0, d) * 2.2); y += .55 * e * Math.abs(Math.sin(d * 13)); rz += .06 * e * Math.sin(d * 21); }
    if (j === 13 && s.main) y = -400; Eu.set(rx, rs, rz, 'ZYX'); Qn.setFromEuler(Eu); M4.compose(V(q.x, q.y + y, q.z), Qn, V(1, 1, 1)); O.shelf.lids.setMatrixAt(j, M4); }); O.shelf.lids.instanceMatrix.needsUpdate = true;
}
function part(rt, y0, y1) { // draw only the rows between y0 and y1 of the picture
  y0 = clamp(y0, 0, 720); y1 = clamp(y1, 0, 720); const k = rt.height / 720; rt.scissorTest = true; rt.scissor.set(0, Math.floor((720 - y1) * k), rt.width, Math.ceil((y1 - y0) * k)); if (y1 > y0) { R.setRenderTarget(rt); R.render(scA, cam); } rt.scissorTest = false; rt.scissor.set(0, 0, rt.width, rt.height);
}
function render() {
  const need = O.lid.visible || O.glass.front.visible || O.drops.visible || O.label.visible || O.tag.visible; R.setRenderTarget(A); R.render(scA, cam); let src = A;
  if (need) { copyQ.material.uniforms.t.value = A.texture; for (const m of [O.glass.front, O.drops]) m.material.uniforms.tA.value = A.texture; R.setRenderTarget(B); R.render(scB, cam); src = B; }
  lens.render(R, src.texture);
}

/* ---------- small print: arrives after the picture, leaves before it ---------- */
const kids = new Map();
function dom(S) {
  for (const n of [S.scene, S.from]) { if (!n) continue; let k = kids.get(n); if (!k) kids.set(n, k = [...document.querySelectorAll(`[data-scene="${n}"] .d`)]);
    k.forEach((e, i) => { const u = n === S.from && !S.settled ? 1 - smooth(span(S.t, 0, .32)) : S.settled ? 1 : easeOut(span(S.t, S.dur - .75 + i * .07, S.dur - .08), 3); const v = u.toFixed(3); if (e.__u !== v) { e.__u = v; e.style.opacity = v; e.style.transform = `translateY(${((1 - u) * 14).toFixed(2)}px)`; } }); }
}
/* ---------- hands ---------- */
let grab = null, taps = 0, seen = 0;   // a quick tap can start and end between two pictures, so taps are counted
window.addEventListener('pointerdown', () => { taps++; }, { passive: true });
function touch(S) {
  if (S.still) return; const n = S.scene, on = S.settled, press = taps > seen, X = S.x, Y = S.y, D = S.user; seen = taps; let cur = '';
  if (!S.down && grab) { if (grab.k === 'hero') D.drag = { ...D.drag, on: 0, t0: S.time }; grab = null; S.touch(); }
  if (on) {
    if (n === 1) { if (X > 700) cur = grab ? 'grabbing' : 'grab'; if (press && X > 700) grab = { k: 'hero', x: X, y: Y }; if (grab && grab.k === 'hero') D.drag = { on: 1, x: clamp((X - grab.x) / 150, -2.2, 1.6), y: clamp(-(Y - grab.y) / 150, -1.6, 1.4), t0: S.time }; }
    if (n === 2) { if (Y < 460) cur = 'ew-resize'; if (press && Y < 520) grab = { k: 'day' }; if (grab && grab.k === 'day') { let b = 0, bd = 1e9; for (let i = 0; i <= LAST; i++) { const sx = 640 + (dayX(i) - .25) / (7.1 * Math.tan(13.5 * PI / 180) * 16 / 9) * 640, d = Math.abs(sx - X); if (d < bd) { bd = d; b = i; } } D.dayTo = b; } }
    if (n === 4) { cur = 'ew-resize'; if (press) grab = { k: 'k4', x: X, v: D.k4 }; if (grab && grab.k === 'k4') D.k4 = clamp(grab.v + (X - grab.x) / 420, 0, 1); }
    if (n === 5) { if (X > 640) cur = 'pointer'; if (press && X > 560) { const a = D.ads || { n: 0 }; D.ads = { n: a.n >= 4 ? 0 : a.n + 1, t0: S.time }; S.touch(); } }
    if (n === 6) { cur = 'grab'; const L = D.strokes || (D.strokes = []), q = L[L.length - 1]; if (!q || Math.hypot(q[0] - X, q[1] - Y) > 7) { if (S.x !== 640 || S.y !== 360) L.push([X, Y, S.time, q && S.time - q[2] < .25 ? 0 : 1]); if (L.length > 420) L.splice(0, L.length - 420); } }
    if (n === 7) { const d = Math.hypot(X - 782, Y - 360); if (d < 175) cur = 'pointer'; if (press && d < 330) { D.ok = { on: D.ok && D.ok.on ? 0 : 1, t0: S.time }; S.touch(); } }
    if (n === 8) { const k = 720 / (2 * Z8 * Math.tan(16.5 * PI / 180)), wx = (X - 640) / k + S.px * 2.2, wy = Y8 - (Y - 360) / k, c = Math.round(wx / P.PX + 4), r = Math.floor((P.SHY + 11.8 - wy) / P.PY), j = (X !== 640 || Y !== 360) && c >= 0 && c < 9 && r >= 0 && r < 3 ? r * 9 + c : -9; if (j !== D.hov) { D.hov = j; D.hovT = S.time; } }
    if (n === 9) { const d = Math.hypot(X - 640, Y - 165); if (d < 150) cur = 'pointer'; if (press && d < 180) { D.ans = { on: D.ans && D.ans.on ? 0 : 1, t0: S.time }; S.touch(); } }
  }
  if (D.dayTo !== undefined && Math.abs(D.day - D.dayTo) > .001) { const q = 1 - Math.exp(-S.dt * 7), v = D.day; D.day += (D.dayTo - D.day) * q; if (Math.abs(D.day - D.dayTo) < .004) D.day = D.dayTo; D.lean = clamp((D.day - v) * -2, -.3, .3); }
  if (document.body.__c !== cur) { document.body.__c = cur; document.body.style.cursor = cur; }
}
function labels(S) { const o = S.user.ok || {}, e = $('#call'), t = o.on ? '승인했습니다.\n전화선이 이어집니다.' : '승인 전에는 전화선이\n이어지지 않습니다.'; if (e && e.textContent !== t) e.textContent = t; const a = S.user.ans || {}, g = $('#ans'), q = a.on ? '받았습니다. 이제 첫마디를 기다립니다.' : '울리는 수화기를 눌러 받아 보세요'; if (g && g.textContent !== q) g.textContent = q; }

createStage({
  slug: '01-pickle', total: TOTAL, intro: INTRO, enter: (() => { const e = { default: 1.6 }; for (const k in DUR) { const [a, b] = k.split('>'); e[k] = DUR[k]; e[b + '>' + a] = Math.max(1.6, DUR[k] * .72); } return e; })(), user: { drag: null, day: LAST, k4: 1, ads: null, strokes: null, ok: null, ans: null }, init, resize, res: 1.5,
  draw(S) { U.uTime.value = S.time % 1000; show(S); touch(S); dom(S); labels(S); const s = stateOf(S); if (s.split) { apply(S, s.split.A); part(A2, 0, s.split.L + 26); apply(S, s); part(A, s.split.L - 26, 720); lens.U.tB2.value = A2.texture; lens.render(R, A.texture); } else { apply(S, s); render(); } }
});
