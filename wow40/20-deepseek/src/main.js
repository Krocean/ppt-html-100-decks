import * as THREE from 'three';
import { createStage, clamp, mix, span, smooth, smoother, seeded, expoOut } from './stage.js';
import { Bloom } from './fx.js';
import { COMMON, WHALE, FINISH } from './glsl.js';
import { buildWhale, fillSeeded, seededAt, EYE } from './whale.js';
import { skinTexture, EYE_FRAG } from './eye.js';
import { quad } from './fx.js';
import { makeWord } from './word.js';
import { makeLamp } from './lamp.js';
import { paintSnow, SNOW_FRAG, FLY_VERT, FLY_FRAG } from './snowword.js';
import { HERO_VERT, HERO_FRAG, COIN_VERT, COIN_FRAG } from './hero.js';
import { makeBg, makeStorm, makeDoor, makeRush } from './water.js';
const V3 = THREE.Vector3, N = 160000, NS = 9, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const v = (x, y, z) => new V3(x, y, z), lerpV = (a, b, u) => a.clone().lerp(b, u), A3 = a => v(a[0], a[1], a[2]);
let gl, scene, over, post, cam, ocam, bloom, U, grains, hero, ghost, fly, body, snow, coins, lamp, eye, bg, storm, door, rush, cells, cellTex, words = {}, nums = [], gauge, secs, dom = {};
const wm = new THREE.Matrix4();

/* ---------- splines ---------- */
/** keys: [[t, pos, target, roll, fov, shift x, shift y], ...]; cubic Hermite, still at both ends */
function rail(keys, t) {
  const n = keys.length, out = k => [k[0], k[1].clone(), k[2].clone(), k[3] || 0, k[4] || 38, k[5] || 0, k[6] || 0]; if (t <= keys[0][0]) return out(keys[0]); if (t >= keys[n - 1][0]) return out(keys[n - 1]); let i = 0; while (keys[i + 1][0] < t) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, p = keys[i - 1], q = keys[i + 2], u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, B = u3 - 2 * u2 + u, C = -2 * u3 + 3 * u2, D = u3 - u2;
  const f = g => { const m1 = p ? (g(b) - g(p)) / (b[0] - p[0]) : 0, m2 = q ? (g(q) - g(a)) / (q[0] - a[0]) : 0; return A * g(a) + B * m1 * h + C * g(b) + D * m2 * h; };
  const V = k => v(f(x => x[k].x), f(x => x[k].y), f(x => x[k].z)), F = (k, d) => f(x => x[k] ?? d); return [t, V(1), V(2), F(3, 0), F(4, 38), F(5, 0), F(6, 0)];
}
/** scalar through [t, value] pairs with a smooth step between neighbours */
function track(t, ...k) { if (t <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) return mix(k[i][1], k[i + 1][1], smooth((t - k[i][0]) / (k[i + 1][0] - k[i][0]))); return k[k.length - 1][1]; }
/** one value per page (index 0 = page 1), smooth in between */
const per = (K, a, e = smoother) => { const i = Math.min(NS - 1, Math.floor(K)), u = e(K - i); return u ? mix(a[i - 1], a[i], u) : a[i - 1]; };
const bump = (x, c, w) => { const d = (x - c) / w; return Math.abs(d) >= 1 ? 0 : (1 - d * d) ** 2; };

/* ---------- the film: camera poses of the pages 1..9 and the way between them ---------- */
const P1 = [1, v(21, -14.5, 9.5), v(3, -2, 0), -.6, 32.5, -14, 62];
const O3 = v(9.5, -52, 6);                                      // where the floor of page 3 lies under the column of page 2
const FILM = [P1,
  [1.22, v(17, -19, 12), v(5, 3, 0), -.35, 42, 0, 0], [1.6, v(9, -22, 20), v(6, 16, -4), .12, 58], [2, v(1.5, -17, 25), v(5.0, 4.5, -8), .03, 58],
  [2.36, v(4, -21, 25), v(11, -24, -8), -.05, 56], [2.68, v(8, -37, 24.6), v(14, -47, -8), .02, 44], [3, v(9.5, -44, 24), v(9.5, -44, -4), 0, 38]];
const FILM2 = [[3, v(0, 8, 18), v(0, 8, -10), 0, 38], [3.4, v(1, 13, 20), v(1.5, 4, -12), .05, 45], [4, v(0, 33, 24), v(0, -1.5, 1.6), 0, 55],
  [4.4, v(-6, 10, 44), v(2, 4, 0), -.14, 50], [5, v(0, 0, 62), v(0, 0, 0), 0, 38],
  [5.4, v(2, -2, 46), v(2, 3, 0), .12, 44], [6, v(4, 3.5, 24), v(-4.5, .8, -6), 0, 44],
  [6.45, v(5, -1, 18), v(-3, -3, -14), -.10, 52], [7, v(0, 0, 0), v(0, 0, -10), 0, 46],
  [7.5, v(-.6, .2, 1), v(1.8, 0, -24), .03, 48], [8, v(0, -2, 0), v(2, 0, -62), 0, 46],
  [8.42, v(10, .5, -40), v(14.4, 1, -62), .03, 46], [8.56, v(3, 3.4, -4), v(0, -10, -20), .05, 46], [9, v(0, 3.6, 4.6), v(0, -17, -9), 0, 42]];
const SHAPE = [0, 1, 2, 3, 4, 1, 6, 7, 8, 1], DUR = { default: 2.4, 2: 2.8, 3: 2.8, 4: 2.4, 5: 2.5, 6: 2.4, 7: 2.4, 8: 2.4, 9: 2.8 };
const MODELS = [[1600, 49], [284, 13], [552, 16]];           // cells of a billion parameters, and how many of them wake
const DOORW = v(15.6, 1, -62);
const FLAP1 = -.66, EYEFAR = 2.25, BEAT = 2, ZERO = v(0, 0, 0), WIPE = [6.0, .3, -2.1];
const AREA4 = [[0, 0, 862, 182], [0, 160, 625, 338], [985, 0, 1280, 300], [0, 428, 850, 590], [0, 570, 700, 720]];   // page 4: where the words are, px
const NOWORD = { set() { }, u: { uTint: { value: new THREE.Color() }, uGain: { value: 1 }, uHand: { value: new THREE.Vector4() } } };
const TRAIL = Array.from({ length: 24 }, () => new THREE.Vector4(0, 0, 99, 0)); let ridge = [];
/** page 6: the way of the front, dn days ago (the same line as in hero.js) */
const wake = (dn, T) => { const p = drift(T); return v(12.5 - dn * .165, 6.6 - dn * .078 + .75 * Math.sin(dn * .046 - p) + .35 * Math.sin(dn * .09 - p + 1), -13 + dn * .085 + 2.2 * Math.cos(dn * .035 - p)); };
const DEPTH = [2400, 0, 3900, 3900, 1200, 1200, 900, 2000, 30];
/** a value that people switch: eases from the old to the new one, as a function of the shared clock */
const eased = (S, k, d = .9) => { const u = S.user, a = u[k + 'At']; if (a === undefined) return u[k]; return mix(u[k + 'Was'] ?? u[k], u[k], smoother(clamp((S.time - a) / d))); };
const flip = (S, k, val, d) => { S.user[k + 'Was'] = eased(S, k, d); S.user[k] = val; S.user[k + 'At'] = S.time; S.touch(); };

function init(S) {
  const r = gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
  r.setClearColor(0, 1); scene = new THREE.Scene(); over = new THREE.Scene(); post = new THREE.Scene(); cam = new THREE.PerspectiveCamera(38, 16 / 9, .05, 400); ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const V = (x = 0) => ({ value: x }), V4 = () => ({ value: new THREE.Vector4() });
  U = { uT: V(), uPx: V(1), uPx1: V(1), uLampPx: V(v(0, 0, 0)), uM: V(wm), uSwim: V4(), uFlap: V(new THREE.Vector2(-.5, .12)), uLamp: V(v(0, 0, 0)), uLampI: V(1), uFront: V(9), uBio: V(1), uSky: V(.1), uStreak: V(v(0, 0, 0)), uTravel: V(v(0, 0, 0)), uSnow: V(1),
    uMix: V(1), uOrd: V(new THREE.Vector2()), uSwirl: V(1), uSwDir: V(v(0, 0, 0)), uCount: V(1600), uScore: V(0), uDoorOpen: V(1), uMouse: V(v(0, 0, 0)), uDoorW: V(DOORW), uFl: V(v(0, 0, 0)), uRip: V4(), uGate: V(new THREE.Vector2(9, 999)), uGn: V(1), uPart: V(0), uFin: V(1), uTan: V(new THREE.Vector2()), uCells: V(null), uBody: V(1) };
  bg = makeBg(U); bg.mat.uniforms.uTan = U.uTan; bg.mesh.renderOrder = -10; scene.add(bg.mesh);
  storm = makeStorm(U); storm.mat.uniforms.uCam = bg.mat.uniforms.uCam; storm.mat.uniforms.uTan = bg.mat.uniforms.uTan; storm.mesh.renderOrder = -9; storm.mat.depthTest = true; storm.mat.vertexShader = storm.mat.vertexShader.replace(/gl_Position\s*=[^;]*;/, 'gl_Position=vec4(position.xy,.99999,1.);'); scene.add(storm.mesh);
  door = makeDoor(r, U); door.mesh.renderOrder = -8; scene.add(door.mesh);
  // --- the whale: a dark body that hides, and the grains that shine
  // (the grains of the pages 3 and 4 are never a whale)
  const near = n => !S.page || n === S.page || n === S.page - 1, skin = S.page !== 3 && S.page !== 4, w = skin ? buildWhale(N) : { mesh: { pos: new Float32Array(3), nor: new Float32Array(3), meta: new Float32Array(3), idx: new Uint32Array(3) }, pts: { pos: new Float32Array(N * 3) } }, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(w.mesh.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(w.mesh.nor, 3)); g.setAttribute('aM', new THREE.BufferAttribute(w.mesh.meta, 3)); g.setIndex(new THREE.BufferAttribute(w.mesh.idx, 1));
  body = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: COMMON + WHALE + `attribute vec3 aM;uniform mat4 uM;varying vec3 vN,vP,vL;
    void main(){vec3 p=position,n=normal;vL=p;gS=uSwim;gF=uFlap;whaleDeform(p,n,aM.x,aM.y);vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: COMMON + `uniform vec3 uLamp;uniform float uLampI,uBio,uSky,uBody;varying vec3 vN,vP,vL;
    void main(){ if(h21(floor(gl_FragCoord.xy))>uBody)discard; vec3 n=normalize(vN),v=normalize(cameraPosition-vP),l=uLamp-vP;float d2=dot(l,l);l=normalize(l);float f=1.-abs(dot(n,v));
      float tex=.55+.9*vn(vL.xz*150.)*vn(vL.xy*60.);
      vec3 c=vec3(.0010,.0042,.0088)*tex*(.4+1.1*max(0.,n.y))*(.3+uSky*2.4)+vec3(.003,.04,.065)*pow(f,3.5)*uBio;
      c+=vec3(1.,.55,.2)*max(0.,dot(n,l))*uLampI/(d2+.5)*tex*.11; gl_FragColor=vec4(c,1.);}` })); body.frustumCulled = false; scene.add(body);
  const h = new THREE.BufferGeometry(), R = seededAt(9, N * 4), rnd = fillSeeded(new Float32Array(N * 4), 9), ai = new Float32Array(N); for (let i = 0; i < N; i++) ai[i] = i;
  h.setAttribute('position', new THREE.BufferAttribute(w.pts.pos, 3)); if (skin) { h.setAttribute('aN', new THREE.BufferAttribute(w.pts.nor, 3)); h.setAttribute('aM', new THREE.BufferAttribute(w.pts.meta, 4)); } h.setAttribute('aR', new THREE.BufferAttribute(rnd, 4)); h.setAttribute('aI', new THREE.BufferAttribute(ai, 1));
  const pointMat = (vs, fs, u) => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vs, fragmentShader: fs });
  grains = p => grains[p] ||= pointMat(HERO_VERT(SHAPE[p], SHAPE[p + 1]), HERO_FRAG, U);   // p: the page turn that starts at page p; a page at rest borrows the program of the turn that leads to it
  h.boundingSphere = new THREE.Sphere(); hero = new THREE.Points(h, grains(Math.max(1, (S.page || 1) - 1))); hero.frustumCulled = false; hero.renderOrder = 2; scene.add(hero);
  ghost = new THREE.Points(h, pointMat(HERO_VERT(1, 2), HERO_FRAG, { ...U, uMix: V(0), uGn: V(1) })); ghost.frustumCulled = false; ghost.renderOrder = 2; scene.add(ghost); // the whale while it swims past the lens
  // --- the field of parameters: 40 x 40 cells, ranked from the middle outwards
  cells = Array.from({ length: 1600 }, (_, i) => { const x = i % 40, y = Math.floor(i / 40); return { i, d: Math.hypot((x - 19.5) / 20, (y - 19.5) / 20) + .02 * R() }; }).sort((a, b) => a.d - b.d); cells.forEach((c, r) => { c.r = r; });
  cellTex = new THREE.DataTexture(new Float32Array(1600 * 4), 40, 40, THREE.RGBAFormat, THREE.FloatType); cells.forEach(c => { cellTex.image.data[c.i * 4] = c.r; }); cellTex.needsUpdate = true; U.uCells.value = cellTex;
  { const q = FILM2.find(k => k[0] === 4), c4 = new THREE.PerspectiveCamera(q[4], 16 / 9, .1, 400); c4.position.copy(q[1]); c4.lookAt(q[2]); c4.updateMatrixWorld(); // cells that light up keep clear of the words
    cells.forEach(c => { const x = c.i % 40, y = Math.floor(c.i / 40), p = v(((x + .5) / 40 - .5) * 88, 1.2, ((y + .5) / 40 - .5) * 58).project(c4), X = (p.x * .5 + .5) * 1280, Y = (.5 - p.y * .5) * 720; c.free = X > 40 && X < 1240 && Y > 40 && Y < 690 && !AREA4.some(a => X > a[0] && X < a[2] && Y > a[1] && Y < a[3]); }); }
  // --- 5,890 lights
  { const n = 5890, q = new Float32Array(n * 4), p = new Float32Array(n * 3); for (let i = 0; i < n * 4; i++) q[i] = R(); const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(p, 3)); cg.setAttribute('aR', new THREE.BufferAttribute(q, 4)); cg.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); coins = new THREE.Points(cg, pointMat(COIN_VERT, COIN_FRAG, { uT: U.uT, uPx: U.uPx, uPx1: U.uPx1, uMouse: U.uMouse, uFl: U.uFl, uTan: U.uTan, uS: V(0), uGo: V(0), uTr: { value: TRAIL }, uAmt: V(0) })); coins.frustumCulled = false; coins.renderOrder = 3; scene.add(coins); }
  // --- marine snow
  { const n = 9000, p = new Float32Array(n * 3), q = new Float32Array(n * 4); for (let i = 0; i < n * 3; i++) p[i] = R(); for (let i = 0; i < n * 4; i++) q[i] = R(); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(p, 3)); sg.setAttribute('aR', new THREE.BufferAttribute(q, 4));
    snow = new THREE.Points(sg, pointMat(COMMON + `attribute vec4 aR;uniform float uT,uPx,uPx1,uLampI,uSnow;uniform vec3 uLamp,uStreak,uTravel;varying vec3 vC;varying vec2 vD;varying float vS;
      void main(){ float L=aR.w<.35?7.:34.; vec3 w=position*L+vec3(sin(uT*.21+aR.x*6.)*.3,-uT*(.10+.22*aR.y),cos(uT*.17+aR.z*6.)*.3)+uTravel; w=mod(w-cameraPosition,L)-L*.5+cameraPosition;
        float D=length(w-cameraPosition); vec3 l=uLamp-w; float d2=dot(l,l); float edge=smoothstep(L*.5,L*.36,D); vec3 c=vec3(1.,.66,.35)*uLampI/(d2+.35)*.55+vec3(.03,.16,.24)*.30*uSnow;
        vec4 m=viewMatrix*vec4(w,1.),s2=viewMatrix*vec4(w+uStreak,1.); gl_Position=projectionMatrix*m; vec4 pp=projectionMatrix*s2; vec2 dv=(pp.xy/max(.01,pp.w)-gl_Position.xy/gl_Position.w)*vec2(uPx*.6,uPx*.35);
        float base=(.010+.022*aR.x*aR.x)*uPx/D; float focus=abs(1./D-1./6.)*uPx*.012*step(D,4.); float s=max(1.3*uPx1,base+focus); float k=min(1.,base*base/(s*s)+.004); float sl=min(length(dv),120.*uPx1); vD=sl>.5?normalize(dv):vec2(0.,1.); float tot=s+sl; vS=tot/s; k*=min(1.,1.6/(1.+sl/s*.35));
        vC=c*edge*k*smoothstep(.15,.5,D)*(.35+aR.y); gl_PointSize=min(tot,150.*uPx1); if(m.z>-.1)gl_Position=vec4(2.,2.,2.,1.); }`,
      `varying vec3 vC;varying vec2 vD;varying float vS;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;vec2 p=vec2(dot(q,vD),dot(q,vec2(-vD.y,vD.x))*vS);float r=dot(p,p);if(r>1.)discard;float a=1.-r;gl_FragColor=vec4(vC*a*a*1.6,1.);}`, U)); snow.frustumCulled = false; snow.renderOrder = 3; scene.add(snow); }
  // --- eye, lamp, rush of plankton
  eye = quad(THREE, EYE_FRAG, { uSkin: V(skinTexture(r)), uC: V(new THREE.Vector2()), uInv: V(new THREE.Matrix2()), uOpen: V(1), uFade: V(1), uR: V(5), uGlow: V(0), uWave: V(0), uPupil: V(.15), uGaze: V(new THREE.Vector2()), uL: V(v(0, 0, 0)), uLI: V(1), uSkinG: V(1), uSp: V(1), uT: U.uT }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); eye.mesh.renderOrder = 4; scene.add(eye.mesh);
  lamp = makeLamp({ uT: U.uT, uPx: U.uPx }); scene.add(lamp.group); rush = makeRush(U, seeded); scene.add(rush.mesh);
  // --- words
  const sh = { uT: U.uT, uLampPx: U.uLampPx, uPx1: U.uPx1 };
  /* the page of one slide has its own words and those of the slide before */ const word = (k, o) => { if (!near(parseInt(k))) { words[k] = NOWORD; return; } const q = words[k] = makeWord(o, sh); post.add(q.mesh); if (q.pts) over.add(q.pts); };
  word(1, { lines: ['닫힌 문은', '오래 버티지 못한다'], size: 90, x: 64, y: 402, leading: 1.12, n: 9000 });
  word(2, { way: 2, lines: ['5,890억 달러가', '가라앉았다'], size: 116, x: 60, y: 140, leading: 1.08, spacing: -.045, n: 12000 });
  word(3, { lines: ['“진짜 격차는', '독창과 모방의 차이다”'], size: 112, x: 64, y: 130, leading: 1.14, spacing: -.03, n: 6000, frag: SNOW_FRAG, paint: (g, c, k) => { ridge = paintSnow(g, c, k); } }); words[3].u.uTr = { value: TRAIL };
  if (near(3)) { const bx = words[3].u.uBox.value; ridge = ridge.map(([x, y, h]) => [x + bx.x, y + bx.y, h]); // where the 5,890 lights end: on the floor, some on the letters
    const at = coins.geometry.attributes.aT.array, tops = ridge.filter(e => e[2] > 4); for (let i = 0; i < 5890; i++) { const a = R() * 6.2832, wide = R() < .16, r = wide ? 3 + 26 * R() : 6.6 * Math.pow(R(), .62); let q = [Math.cos(a) * r, wide ? 0 : Math.pow(R(), .3), Math.sin(a) * r * (wide ? .6 : .8), 0]; if (i % 11 === 0) { const e = tops[Math.floor(R() * tops.length)]; q = [e[0] + R() * 2, e[1] - 1 + 5 * R(), 0, 1]; } at.set(q, i * 4); } }
  { const n = 24 * 90, p = new Float32Array(n * 3), q = new Float32Array(n * 4); for (let i = 0; i < n; i++) p[i * 3] = Math.floor(i / 90); for (let i = 0; i < n * 4; i++) q[i] = R(); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(p, 3)); fg.setAttribute('aR', new THREE.BufferAttribute(q, 4)); fly = new THREE.Points(fg, pointMat(FLY_VERT, FLY_FRAG, { uTr: { value: TRAIL }, uPx1: U.uPx1 })); fly.material.depthTest = false; fly.frustumCulled = false; fly.renderOrder = 9; post.add(fly); }
  for (const [k, t] of [[4, '약 3%만 깨운다'], ['4b', '약 5%만 깨운다']]) word(k, { lines: [t], size: 120, x: 60, y: 46, spacing: -.04, n: k === 4 ? 9000 : 3000 });
  word(5, { way: 2, lines: ['값은', '4분의 1'], size: 96, x: 62, y: 44, leading: 1.06, spacing: -.04, n: 8000 });
  word('5a', { way: 2, lines: ['$3.48'], size: 64, x: 1150, y: 608, align: 'right', n: 2000 }); word('5b', { way: 2, lines: ['$0.87'], size: 140, x: 1150, y: 127, align: 'right', spacing: -.04, n: 5000 });
  word(6, { way: 1, lines: ['석 달 뒤, 같은 자리'], size: 92, x: 62, y: 58, spacing: -.04, n: 8000 }); word('6b', { way: 1, lines: ['점수로는 아직 18점'], size: 92, x: 62, y: 58, spacing: -.04, n: 10 });
  word(7, { way: 1, lines: ['혼자가 아니다'], size: 168, x: 616, y: 256, align: 'center', spacing: -.045, n: 12000 });
  word(8, { way: 1, lines: ['열어 둔 문으로는', '누구나 들어온다'], size: 84, x: 62, y: 38, leading: 1.12, n: 9000 }); word('8b', { way: 1, lines: ['23센트'], size: 128, x: 60, y: 238, spacing: -.04, n: 10 }); words['8b'].u.uTint.value.setRGB(1, .74, .40);
  word(9, { lines: ['당신은 무엇을', '열어 두겠는가'], size: 104, x: 62, y: 112, leading: 1.12, spacing: -.04, n: 9000 });
  nums = (S.page > 1 ? [] : ['200', '900', '2,400']).map(t => { const q = makeWord({ lines: [t], size: 400, x: 640, y: 160, align: 'center', spacing: -.05, n: 0 }, sh); q.u.uLit.value = 1; over.add(q.mesh); return q; });
  bloom = new Bloom(THREE, r, { finish: FINISH + `vec3 finish(vec3 c,vec2 uv){vec2 q=uv-.5;c*=1.-dot(q,q)*.55;vec2 P=vec2(uv.x,1.-uv.y)*vec2(1280.,720.);float M=0.;for(int i=0;i<14;i++){if(uTA[i]>0.){vec2 d=max(abs(P-uTB[i].xy)-uTB[i].zw,0.);M=max(M,uTA[i]*(1.-smoothstep(2.,uSpread,length(d))));}}float L=dot(c,vec3(.3,.59,.11));c*=mix(1.,min(1.,uCap/max(L,1e-4)),M);c=toSrgb(aces(c));float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));return c+(n-.5)/200.;}`, uniforms: 'uniform vec4 uTB[14];uniform float uTA[14];uniform float uCap,uSpread;', values: { uTB: TXT.b, uTA: TXT.a, uCap: TXT.cap, uSpread: TXT.spread } });
  // --- the page: small texts, handles
  secs = $$('section').map(s => { const n = +s.dataset.scene; return { n, el: s, on: null, kids: [...s.children].map((e, j) => ({ e, j, v: -1 })) }; });
  gauge = $('#gauge').getContext('2d'); handles(S);
}
function handles(S) {
  $$('#pick button').forEach(b => b.addEventListener('click', () => flip(S, 'model', +b.dataset.m, 1.2)));
  $$('#tab button').forEach(b => b.addEventListener('click', () => flip(S, 'score', +b.dataset.s, 1.4)));
  const drag = (sel, f) => { const e = $(sel); let on = false; const go = () => { f(S.x); S.touch(); }; e.addEventListener('pointerdown', q => { on = true; try { e.setPointerCapture(q.pointerId); } catch { } setTimeout(go, 0); }); e.addEventListener('pointermove', () => { if (on) setTimeout(go, 0); }); const off = () => { on = false; }; e.addEventListener('pointerup', off); e.addEventListener('pointercancel', off); };
  drag('#rope', x => { S.user.tok = clamp((x - 78) / 450); }); drag('#door', x => { S.user.door = clamp((x - 710) / 380); }); drag('#lid', x => { S.user.lid = clamp((x - 830) / 330); });
  document.addEventListener('pointermove', () => setTimeout(() => { if (S.scene !== 3 || S.from) return; const t = S.user.trail || (S.user.trail = []), l = t[t.length - 1]; if (l && Math.hypot(l[0] - S.x, l[1] - S.y) < 34 && S.time - l[2] < .5) return; let n = 0; for (const e of ridge) if (Math.abs(e[0] - S.x) < 46 && Math.abs(e[1] - S.y) < 48) n++; t.push([S.x, S.y, S.time, clamp(n / 45)]); if (t.length > 24) t.shift(); S.touch(); }, 0));
  dom = { spans: $$('#say span'), picks: $$('#pick button'), tabs: $$('#tab button'), m4: $('#m4'), n6: $('#n6'), s4a: $('#s4a'), cost: $('#cost'), rope: $('#rope'), d6: $('#d6'), p6: $('#p6'), l1: $('#l1'), gap: $('#gap'), l2: $('#l2'), doort: $('#doort') };
  dom.rope.innerHTML = '<svg width="470" height="88"><path id="rp" fill="none" stroke="#5fb9d4" stroke-width="1.6"/><path id="rq" fill="none" stroke="#ffd79e" stroke-width="2.4"/><g id="rb"><circle cy="15" r="22" fill="#ffd79e" opacity=".12"/><circle cy="15" r="14" fill="#ffd79e" opacity=".16"/><path d="M0 -1V4" stroke="#ffd79e" stroke-width="1.6"/><path d="M-8 9C-8 2 8 2 8 9Z" fill="#c79a5c"/><path d="M-6.5 10H6.5V22H-6.5Z" fill="#fff0d2"/><path d="M-3 10V22M3 10V22" stroke="#a8773a" stroke-width="1.2"/><path d="M-8 22H8V25.5H-8Z" fill="#c79a5c"/></g></svg>'; dom.rp = $('#rp'); dom.rq = $('#rq'); dom.rb = $('#rb');
}
function resize(S) { if (!gl) return; const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); gl.setPixelRatio(1); gl.setSize(w, h, false); bloom.resize(w, h); U.uPx1.value = S.res; const c = $('#gauge'), k = S.res2; c.width = Math.round(130 * k); c.height = Math.round(720 * k); }

/* ---------- the body of the whale, also in js (for the eye) ---------- */
function bodyAt(p, n) {
  const s = .42 - p[0], [ph, amp, bz, by] = U.uSwim.value.toArray(), e = amp * (.010 + .085 * s * s), m = s - .35, a = ph - 5.2 * s, de = amp * .17 * s;
  const Y = e * Math.sin(a) + bz * m * m, dY = -(de * Math.sin(a) - 5.2 * e * Math.cos(a) + 2 * bz * m), Z = by * m * m, dZ = -2 * by * m;
  const T = v(1, dY, dZ).normalize(), Up = v(0, 1, 0).addScaledVector(T, -T.y).normalize(), B = T.clone().cross(Up);
  const P = v(p[0], Y, Z).addScaledVector(Up, p[1]).addScaledVector(B, p[2]), Nn = T.clone().multiplyScalar(n[0]).addScaledVector(Up, n[1]).addScaledVector(B, n[2]);
  P.applyMatrix4(wm); Nn.transformDirection(wm); const X = T.transformDirection(wm); X.addScaledVector(Nn, -X.dot(Nn)).normalize(); return { p: P, n: Nn, x: X, y: Nn.clone().cross(X) };
}
const toPx = p => { const q = p.clone().project(cam); return [(q.x * .5 + .5) * 1280, (.5 - q.y * .5) * 720, q.z]; };
/** the point that is seen at stage pixel x, y at a distance (along the view axis) */
const fromPx = (x, y, d) => { const q = v(x / 640 - 1, 1 - y / 360, .5).unproject(cam).sub(cam.position), f = cam.getWorldDirection(v(0, 0, 0)); return q.multiplyScalar(d / q.dot(f)).add(cam.position); };

/* ---------- draw: a function of K (1..9), of the opening second I, of the ambient clock and of what people did ---------- */
function draw(S) {
  const T = S.time, K = S.from ? mix(S.from, S.scene, S.p) : S.scene, seg = Math.min(NS - 1, Math.floor(K)), u = K - seg, I = S.intro && !S.settled ? S.t : 99, open = I < 90, dbg = S.user;
  const near = n => Math.max(0, 1 - Math.abs(K - n) * 2.2), rate = S.from && !S.settled ? (S.scene - S.from) / S.dur : 0;
  U.uT.value = T;
  const rs = seg + (u ? smoother(u) * .55 + smooth(u) * .45 : 0); let pose = rail(seg < 3 ? FILM : FILM2, rs), fall = 0, lampAt = null; U.uFl.value.copy(seg < 3 ? O3 : ZERO); const turn1 = K > 1 && K < 2;
  /* the whale of pages 1, 5 and 9 */
  const lid = S.user.lid, dopen = S.user.door; let bodyOn = 0;
  if (K < 3) { wm.compose(v(0, 0, 0), new THREE.Quaternion(), v(30, 30, 30)); U.uSwim.value.set(T, open ? track(I, [2.6, .12], [5.8, .55]) : .55, open ? track(I, [3.4, 0], [4.15, .95], [4.88, -.95], [6.4, 0]) : 0, 0); U.uFlap.value.set(FLAP1 + (open ? track(I, [3, .2], [4.4, -.4], [6.6, 0]) : 0), .12); bodyOn = K < 1.93 ? 1 : 0;
    if (turn1) { // it swims past the lens and wipes the page away
      const d = pose[2].clone().sub(pose[1]).normalize(), r = d.clone().cross(v(Math.sin(pose[3]), Math.cos(pose[3]), 0)).normalize(), up = r.clone().cross(d), w = smoother(span(u, 0, .34)), tilt = .16;
      const ax = r.clone().addScaledVector(up, tilt).normalize(), bz = d.clone().negate(), by = bz.clone().cross(ax).normalize(), q = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, by, bz)), w);
      const c = pose[1].clone().addScaledVector(d, WIPE[0]).addScaledVector(up, WIPE[1]).addScaledVector(ax, mix(-14, 30, (u - .24) / .58)); wm.compose(v(0, 0, 0).lerp(c, w), q, v(30, 30, 30)); U.uFlap.value.set(mix(FLAP1, WIPE[2], w), .12); } }
  else if (K < 7) { const rise = smoother(span(K, 4.2, 5)), up = smoother(span(K, 5.0, 5.62)); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), roll = new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), -2.25 + .10 * Math.sin(T * .17)); wm.compose(v(6.2, -2.3 - (1 - rise) * 22 + up * 8, 0), q.multiply(roll), v(25.5, 25.5, 25.5)); U.uSwim.value.set(T * 1.15, .42, .10, .14); U.uFlap.value.set(-.75, .16); bodyOn = smooth(span(K, 4.86, 4.99)) * (1 - smooth(span(K, 5.05, 5.25))); }
  else { wm.compose(v(6, -56, -17), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 1.15, .12, 'YZX')), v(30, 30, 30)); U.uSwim.value.set(T * .9, .6, 0, .35 + .1 * Math.sin(T * .13)); U.uFlap.value.set(-.2, .2); bodyOn = smooth(span(K, 8.9, 8.99)); }
  U.uFront.value = open ? track(I, [2.3, 0], [3.1, .35], [4.4, 1.3]) : 9;
  /* what the grains are */
  const mx = span(u, .06, .94), rest = !u && seg > 1, cut = m => { U.uMix.value = m; }; cut(rest ? 1 : mx); hero.material = grains(rest ? seg - 1 : seg); U.uGn.value = 1; U.uGate.value.set(9, 999); U.uPart.value = 0; ghost.visible = turn1 && u < .93;
  if (turn1) { cut(1); U.uGn.value = smooth(span(u, .30, .48)); }                                                            // 1>2: the whale passes, the column stands behind it
  else if (seg === 6 && u) { cut(u < .40 ? 0 : 1); U.uGate.value.set(mix(1.12, -.06, span(u, .0, .40)), 20 + 110 * Math.pow(span(u, .40, .98), 1.2)); if (u > .985) U.uGate.value.y = 999; } // 6>7: the light goes out along the wake, and is lit again at another depth
  else if (seg === 7 && u) { U.uPart.value = smooth(span(u, .02, .74)); cut(u < .72 ? 0 : 1); U.uGn.value = u < .72 ? 1 - smooth(span(u, .52, .72)) : smooth(span(u, .72, .98)); }                         // 7>8: the pod parts, and the gap is the door U.uSwirl.value = [0, 1.4, 1, .25, 1.5, 1.3, 1.6, 1.2, 1][seg]; U.uSwDir.value.set(...[[0, 0, 0], [0, 26, 0], [0, -10, 0], [0, 0, 0], [0, -16, 0], [0, 14, 0], [14, 0, 0], [0, 0, 6], [0, -8, 0]][seg]);
  U.uOrd.value.set(...[[0, 0], [0, 1], [0, 0], [1, 0], [1, 0], [0, 1], [1, 0], [0, 0], [1, 0]][seg]);
  hero.visible = !(open && I < 2.2); U.uFin.value = open ? track(I, [2.85, 1], [3.05, .34], [3.5, .34], [3.9, 1]) : 1; // the flipper that sweeps past the lens stays as bright as the skin behind it
  body.visible = bodyOn > 0; U.uBody.value = bodyOn; U.uBio.value = K > 7 ? mix(.10, 1.25, smooth(lid)) : 1;
  /* camera */
  const h = .315, E = K < 2 ? bodyAt(EYE.p, EYE.n) : null, inE = E && ((x, y, z) => E.p.clone().addScaledVector(E.x, x).addScaledVector(E.y, y).addScaledVector(E.n, z));

  const LP = [[838, 590, 20, .55, 14, 1], [1040, 650, 17, .40, 6, 1], [1092, 196, 13, .46, 16, 1], [1330, -160, 20, .3, 2, 0], [846, 92, 52, 1.2, 18, 1], [640, 300, 24, .5, 5, 0], [1030, 470, 30, .7, 14, 1], [870, 330, 40, .5, 10, 0], [985, 340, 1.75, 1, .8, 1]];
  let lampS = per(K, LP.map(q => q[3])), lampI = per(K, LP.map(q => q[4])), lampP = per(K, LP.map(q => q[5]));
  if (open) {
    fall = 95 * Math.pow(1 - clamp(I / 1.45), 2.2);
    pose = rail([[0, inE(.10, .10, 2.5), inE(.10, .02, 0), 0, 38], [1.2, inE(.06, .05, 2.3), inE(.05, 0, 0), .02, 38], [2.05, inE(0, .01, .50), inE(0, .01, 0), -.04, 38], [2.28, inE(0, .01, .47), inE(0, .01, 0), -.05, 38], [2.50, inE(0, .01, .39), inE(0, .01, 0), -.06, 38], [2.66, inE(-.06, -.05, .86), inE(-.12, -.03, 0), -.055, 39],
      [3.05, inE(-.6, -.6, 4.4), inE(-1.0, -.3, 0), -.04, 44], [3.60, v(-1, -3.0, 6.6), v(-3.4, .1, 0), .16, 56], [4.05, v(-13.6, -2.2, 6.4), v(-11.6, 2.4, 0), .34, 66], [4.45, v(-23.6, -.6, 3.4), v(-13, 1.6, 0), .10, 64], [4.75, v(-24.5, -4, 3.4), v(-13, -.8, 0), -.08, 58], [5.4, v(-9, -19, 9.5), v(-3, 0, 0), -.35, 54], [6.6, ...P1.slice(1)], [7, ...P1.slice(1)]], I);
    pose[1].y += fall; pose[2].y += fall;
  }
  if (dbg.cam) pose = [0, A3(dbg.cam), A3(dbg.cam.slice(3)), dbg.cam[7] || 0, dbg.cam[6], dbg.cam[8] || 0, dbg.cam[9] || 0];
  const live = open ? smooth(span(I, 5.5, 7)) : 1, swx = per(K, [.35, .6, .15, .5, .5, .5, .25, .5, .05]), swp = per(K, [.5, 1.6, .5, 2.2, 2.5, 2.2, .7, 1.4, .12]);
  cam.fov = pose[4]; cam.position.copy(pose[1]); cam.position.x += (Math.sin(T * .23) * swx + S.px * swp) * live; cam.position.y += (Math.cos(T * .19) * swx * .8 - S.py * swp * .7) * live;
  cam.up.set(Math.sin(pose[3]), Math.cos(pose[3]), 0); cam.lookAt(pose[2]); const sx = pose[5] || 0, sy = pose[6] || 0; if (sx || sy) cam.setViewOffset(1280, 720, sx, sy, 1280, 720); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const tf = Math.tan(cam.fov * Math.PI / 360); U.uPx.value = 720 * S.res / (2 * tf); bg.mat.uniforms.uTan.value.set(tf * 16 / 9, tf); bg.mat.uniforms.uCam.value.setFromMatrix4(cam.matrixWorld);
  /* the pointer, in the world of each page */
  { const m = U.uMouse.value, hv = (S.px || S.py) ? 1 : 0; const plane = (o, n) => { const a = fromPx((S.px * .5 + .5) * 1280, (S.py * .5 + .5) * 720, 1).sub(cam.position), t = o.clone().sub(cam.position).dot(n) / a.dot(n); return cam.position.clone().addScaledVector(a, t); };
    if (K < 3) { const q = plane(v(18.5, 0, -8), v(0, 0, 1)); m.set(q.x, q.y, hv * smooth(near(2) * 1.6)); } else if (K < 5) { const q = plane(v(0, 0, 0), v(0, 1, 0)); m.set(q.x, q.z, hv * smooth(near(4) * 1.6)); } else { const a = fromPx((S.px * .5 + .5) * 1280, (S.py * .5 + .5) * 720, 1).sub(cam.position); m.set(a.x / -a.z, a.y / -a.z, hv * smooth(near(7) * 1.6)); } }
  /* the lamp */
  const li = Math.min(NS - 1, seg), le = smoother(u), lq = [0, 1, 2].map(i => i === 2 ? Math.exp(mix(Math.log(LP[li - 1][2]), Math.log(LP[li][2]), le)) : mix(LP[li - 1][i], LP[li][i], le)); let lp;
  { const w1 = smooth(near(1) * 1.4), w3 = smooth(near(3) * 1.4); lp = fromPx(lq[0] + live * (w1 * S.px * 560 + w3 * S.px * 160), lq[1] + live * (w1 * (S.py * 330 - Math.max(0, -S.py) * 60) + w3 * S.py * 90), lq[2]); }
  if (turn1) { const q = smooth(span(u, .06, .28)) * (1 - smooth(span(u, .58, .86))); lp.lerp(fromPx(mix(300, 900, u), 560, 1.9), q); lampS = mix(lampS, .11, q); lampI = mix(lampI, 1.2, q); }
  if (K > 5 && K < 7) { const q = smooth(span(K, 5.35, 5.9)) * (K < 6.31 ? 1 : 0), sc = smoother(eased(S, 'score', 1.4)), dn = 106, f = wake(dn, T).lerp(v(5.1, -4.9, 1), sc); lp = q > 0 ? lerpV(lp, f, q) : lp; lampP = Math.max(lampP, q); if (q > 0) { lampS = mix(lampS, .62, q); lampI = mix(lampI, 5, q); } }
  if (open) {
    const k = smooth(span(I, 1.0, 2.1)), go = smooth(span(I, 2.5, 6.4)); lp = lerpV(inE(mix(-.02, -.40, k), mix(.05, .17, k), mix(1.05, .40, k)), lp, go); lampS = mix(.20, lampS, go); lampI = mix(.36, lampI, go * go); lampP = smooth(span(I, 0, .22)); lp.y += fall + (1 - smooth(span(I, 0, .5))) * .75;
  }
  if (seg === 6 && u) lampP = u < .31 ? 1 - smooth(span(u, .20, .30)) : smooth(span(u, .31, .42));
  if (K > 8) lampP *= smooth(span(K, 8.5, 8.7));
  const w9 = smooth(near(9) * 1.3); lp.x += Math.sin(T * .7) * .05 * lampS * (1 - .6 * w9); lamp.set(lp, lampS, lampP * (open ? track(I, [1.55, 1], [1.8, .45], [2.4, .45], [2.6, .2], [2.95, .2], [3.4, 1]) : 1) * mix(1, mix(.45, 1, lid), w9), Math.sin(T * .8) * .05 * (1 - .5 * w9), Math.sin(T * .63) * .07 * (1 - .5 * w9), mix(T * .1, .25 + .12 * Math.sin(T * .2), w9), mix(1, lid, w9), smooth(near(9) * 1.6)); lamp.group.visible = lampP > .002;
  const ld = lp.distanceTo(cam.position), front = lp.clone().sub(cam.position).dot(cam.getWorldDirection(v(0, 0, 0))) > 0, lx = toPx(lp); U.uLamp.value.copy(lp); U.uLampI.value = lampI * lampP; U.uLampPx.value.set(front ? lx[0] : -3000, lx[1], lampP * mix(1, .25 + .75 * lid, w9)); bg.mat.uniforms.uScat.value = clamp(lampS * 2200 / Math.max(ld, .3), 110, 540); lamp.gu.uSize.value = lampS * mix(2.6, 5.5, smooth(span(ld, 2, 18)));
  /* water */
  U.uSky.value = open ? track(I, [2.4, 0], [5.5, .20]) : per(K, [.20, .6, .22, .05, 1.2, .35, .5, .10, .25]); bg.mat.uniforms.uRays.value = per(K, [0, 0, 0, 0, 1, 0, 0, 0, 0]); U.uSnow.value = per(K, [1, .8, 1.2, .2, .9, .6, .3, .8, 1]);
  const trav = k => [per(k, [0, 0, 0, 0, 0, -44, -44, -44, -44]), per(k, [0, -190, 40, 20, -70, -70, -70, -70, -120]), per(k, [0, 0, 0, 34, 34, 34, 96, 170, 230])], t0 = trav(K), t1 = trav(Math.min(NS, K + .01)); U.uTravel.value.set(...t0);
  const vf = open && I < 1.45 ? 95 * 2.2 / 1.45 * Math.pow(1 - I / 1.45, 1.2) * .012 : 0, ex = rate * .014 / .01; U.uStreak.value.set((t1[0] - t0[0]) * ex, (t1[1] - t0[1]) * ex + vf, (t1[2] - t0[2]) * ex);
  const sa = smooth(span(K, 1.28, 1.5)) * (1 - smooth(span(K, 2.08, 2.5))); storm.mesh.visible = sa > 0; storm.mat.uniforms.uAmt.value = sa; storm.mat.uniforms.uEye.value.copy(cam.position);
  coins.visible = K > 1.3 && K < 3.75; { const c = coins.material.uniforms; c.uAmt.value = smooth(span(K, 1.32, 1.5)); c.uS.value = smooth(span(K, 2.04, 2.95)) * .35 + .65 * span(K, 2.04, 2.95); c.uGo.value = span(K, 3.03, 3.72); }
  /* the rush of plankton past the lens: in the opening behind the tail, and in the turns of the pages */
  { const R = (x, y, s, a, ph) => { rush.u.uW.value.set(x, y, s, a); rush.u.uPh.value = ph; }; rush.u.uWarm.value = .08;
    if (open && I > 4.3) { const a = track(I, [4.32, 0], [4.50, .10], [4.76, .55], [5.15, .20], [5.8, 0]); R(-.45, -.9, 1.25 * track(I, [4, .2], [5, 1], [6.6, .2]), a, smooth(span(I, 4.3, 6.6)) * 1.5); }
    else { const c = [[], [-1, -.2, .2, .012], [0, 1, -.1, .010], [0, -.6, .3, .006], [.2, -1, .8, .006], [-.2, -1, .5, .010], [0, 1, .3, .012], [.6, 0, .2, .008], [0, 1, .6, .0]][seg], a = u ? bump(u, .48, .44) : 0; R(c[0], c[1], c[2], c[3] * a, u * 1.5); }
    rush.mesh.visible = rush.u.uW.value.w > .002; }
  /* page 4: which cells are awake */
  if (K > 3 && K < 5) { const mt = eased(S, 'model', 1.2), a = Math.floor(clamp(mt, 0, 2)), f = mt - a, m = S.user.model, bt = (T + 1.2) / BEAT, step = Math.floor(bt); U.uCount.value = mix(MODELS[a][0], MODELS[Math.min(2, a + 1)][0], f);
    const key = step + ':' + m; if (cellTex.key !== key) { cellTex.key = key; const d = cellTex.image.data, pool = cells.filter(c => c.r < MODELS[m][0] && c.free); for (let i = 0; i < 1600; i++) d[i * 4 + 1] = d[i * 4 + 2] = 0; [[step - 1, 1], [step, 2]].forEach(([s, c]) => { const R = seeded(s * 31 + m * 7 + 1), used = new Set(); let tries = 0; while (used.size < MODELS[m][1]) { const i = pool[Math.floor(R() * pool.length)].i; if (tries++ < 1500 && [1, -1, 40, -40, 41, -41, 39, -39].some(k => used.has(i + k))) continue; used.add(i); } used.forEach(i => { d[i * 4 + c] = 1; }); }); cellTex.needsUpdate = true; }
    const e = dom.spans[step % 5], o = e.parentNode, a4 = fromPx(o.offsetLeft + e.offsetLeft + e.offsetWidth / 2, o.offsetTop + 30, 1).sub(cam.position), t4 = -cam.position.y / Math.min(-.01, a4.y); U.uRip.value.set(cam.position.x + a4.x * t4, cam.position.z + a4.z * t4, (bt - step) * BEAT, smooth(near(4) * 1.6)); }
  U.uScore.value = eased(S, 'score', 1.4);
  /* page 8: the door */
  const dw = smooth(span(K, 7.10, 7.34)) * (1 - smooth(span(K, 8.52, 8.80))); door.mesh.visible = dw > 0; U.uDoorOpen.value = mix(1, dopen, smooth(near(8) * 1.6));
  if (dw > 0) { const f = DOORW.clone().sub(cam.position).dot(cam.getWorldDirection(v(0, 0, 0))), c = toPx(DOORW), k = 720 / (2 * tf) / Math.max(f, .6), g = smoother(span(K, 7.42, 7.99)), gh = smoother(span(K, 7.08, 7.5)), du = door.u; du.uDoor.value.set(f > .3 ? c[0] : 640, f > .3 ? c[1] : 360, Math.max(2.2, 10.2 * k * mix(.018, 1, g)), Math.max(12, 19.6 * k * mix(.45, 1, gh))); const flood = smooth(span(K, 8.33, 8.43)); du.uFlood.value = flood * (1 - smooth(span(K, 8.50, 8.74))); du.uAmt.value = dw; const op = U.uDoorOpen.value; du.uAng.value = mix(.10, 2.02, smooth(op));
    const D = du.uDoor.value, sc = D.w / 230, on = K > 8.3 ? 0 : 1; [[.031, .39, 470, -.18, 1], [.043, .55, 214, .30, -1], [.027, .93, 140, -.74, 1], [.052, .30, 112, .60, 1]].forEach((q, i) => { const s = ((T * q[0] + q[1]) % 1) * 2 - 1, x = s * 560 * q[4]; du.uS.value[i].set(D.x + x * sc * 1.1, D.y + (q[3] + .05 * Math.sin(T * .5 + i)) * D.w, Math.max(24, q[2] * sc) * q[4] * (op > .12 || Math.abs(x) > 140 ? 1 : .2) * (on ? 1 : .2), i * 2.1); }); du.uKeep.value = smooth(near(8) * 1.8); door.pre(); }
  /* the eye */
  eye.mesh.visible = false;
  const far = (open ? I > 5.7 : K < 1.86); if ((open && I > 1.05 && I < 3.4) || far) {
    const eh = h * (far ? mix(EYEFAR, 1, smooth(span(K, 1.05, 1.3))) : 1), eu = eye.mat.uniforms, c = toPx(E.p), a = toPx(E.p.clone().addScaledVector(E.x, eh * .1)), b = toPx(E.p.clone().addScaledVector(E.y, eh * .1)), f = S.res; eu.uC.value.set(c[0] * f, (720 - c[1]) * f);
    const m0 = (a[0] - c[0]) * 10 * f, m1 = (b[0] - c[0]) * 10 * f, m2 = -(a[1] - c[1]) * 10 * f, m3 = -(b[1] - c[1]) * 10 * f, dt = m0 * m3 - m1 * m2; eu.uInv.value.set(m3 / dt, -m1 / dt, -m2 / dt, m0 / dt); const rel = lp.clone().sub(E.p);
    eu.uL.value.set(rel.dot(E.x) / h, rel.dot(E.y) / h, rel.dot(E.n) / h); eu.uLI.value = lampI / (h * h) * lampP; eye.mesh.visible = true; eu.uSkinG.value = far ? 1 : track(I, [1.62, 1], [1.95, .5], [2.42, .5], [2.6, .13]); eu.uSp.value = far ? 1 : track(I, [1.7, .6], [2.1, 0]); // the lids stay calm and the mirror stays on the pupil while the eye grows and falls back
    if (far) { const c1 = smooth(span(K, 1.05, 1.3)), vw = cam.position.clone().sub(E.p).normalize(), bl = ((T + 2.45) % 9) / .34, o = open ? track(I, [5.8, 0], [6.15, 1], [6.52, 1], [6.64, 0], [6.70, 0], [6.9, 1]) : 1, L2 = eu.uL.value.lengthSq() + .35; eu.uOpen.value = o * (bl < 1 ? Math.abs(1 - bl * 2) : 1); eu.uGaze.value.set(vw.dot(E.x) * .20, vw.dot(E.y) * .16); eu.uPupil.value = .17; eu.uGlow.value = mix(1.15, .8, c1); eu.uWave.value = 0; eu.uR.value = mix(1.22, 2.3, c1); eu.uFade.value = smooth(span(vw.dot(E.n), .05, .3)) * (open ? smooth(span(I, 5.7, 5.95)) : 1); eu.uLI.value = Math.max(eu.uLI.value, mix(.22, .42, c1) * L2); }
    else { eu.uOpen.value = track(I, [1.62, 0], [1.82, .42], [1.9, .40], [2.12, 1]); eu.uGaze.value.set(track(I, [2.10, -.09], [2.34, .0]), track(I, [2.10, .05], [2.34, .0])); eu.uPupil.value = track(I, [1.7, .24], [2.3, .14], [2.5, .18]); eu.uGlow.value = track(I, [2.2, 0], [2.6, 1]); eu.uWave.value = track(I, [2.36, 0], [2.75, 2.2], [3.2, 9]); eu.uR.value = track(I, [2.5, 9], [3.1, 4.5]); eu.uFade.value = track(I, [2.75, 1], [3.3, .0]); }
  }
  /* words */
  const DIR = [[0, 0], [.7, -.5], [0, 1], [0, 1], [0, .4], [0, -1], [0, 1], [.9, 0], [.3, -.6], [0, 1]];
  const wu = (n, a = n === 2 ? .70 : n === 7 ? .60 : .56, b = .985, c = .015, d = .36) => K <= n - 1 || K >= n + 1 ? 0 : K < n ? smooth(span(K - n + 1, a, b)) : 1 - smooth(span(K - n, c, d));
  for (let n = 1; n <= NS; n++) words[n].set(n === 1 && open ? smooth(span(I, 5.0, 6.8)) : wu(n), DIR[n]); { const p = S.user.modelAt === undefined ? 1 : smoother(clamp((T - S.user.modelAt) / 1.2)), b5 = mix(Math.round(S.user.modelWas ?? 0) === 1 ? 1 : 0, S.user.model === 1 ? 1 : 0, p), w4 = wu(4), w6 = wu(6), sc = smoother(eased(S, 'score', 1.4)); words[4].set(w4 * clamp(1 - b5 * 1.6), DIR[4]); words['4b'].set(w4 * clamp(b5 * 1.6 - .6), DIR[4]); words[6].set(w6 * clamp(1 - sc * 1.9), DIR[6]); words['6b'].set(w6 * clamp(sc * 1.9 - .9), DIR[6]); words['8b'].set(wu(8, .64), DIR[8]); }
  words['5a'].set(wu(5, .62), [0, -1]); words['5b'].set(wu(5, .52), [0, -1]); words['5b'].u.uTint.value.setRGB(.86, .90, .98); words['5a'].u.uGain.value = .72;
  words[3].u.uHand.value.set((S.px * .5 + .5) * 1280, (S.py * .5 + .5) * 720, S.px || S.py ? smooth(near(3) * 1.6) : 0, 0);
  { const t = K > 2.5 && K < 3.6 ? S.user.trail || [] : []; let live3 = false; for (let i = 0; i < 24; i++) { const q = t[i], a = q ? T - q[2] : 99; if (q && a >= 0 && a < 5.2) { TRAIL[i].set(q[0], q[1], a, q[3]); live3 = true; } else TRAIL[i].set(0, 0, 99, 0); } fly.visible = live3; }
  nums.forEach((q, i) => { const a = (I - .02 - i * .42) / .52; q.mesh.visible = open && a > 0 && a < 1; if (q.mesh.visible) { q.u.uU.value = 1; q.u.uOff.value.set(0, (a < .5 ? Math.pow(1 - a * 2, 2.2) : -Math.pow(a * 2 - 1, 2.6)) * 620); q.u.uGain.value = lampP * (i === 2 ? .88 : .80); } });
  if (dbg.noText) Object.values(words).forEach(q => { if (q.mesh) { q.mesh.visible = false; if (q.pts) q.pts.visible = false; } });
  page(S, T, K, seg, u, I, open);
  gl.setRenderTarget(bloom.input); gl.autoClear = true; gl.render(scene, cam); gl.autoClear = false; gl.render(over, ocam); gl.autoClear = true;
  bloom.render(null, { strength: .3 });
  gl.setRenderTarget(null); gl.autoClear = false; gl.render(post, ocam); gl.autoClear = true;
}
/* ---------- the small texts, the handles, the gauge ---------- */
const st = (e, k, val) => { const c = e.__c || (e.__c = {}); if (c[k] !== val) { c[k] = val; e.style[k] = val; } }, tx = (e, val) => { if (e.__t !== val) { e.__t = val; e.textContent = val; e.parentNode.__b = null; } };
/* the small texts tell the picture where they are, and the light keeps quiet there */
const box = e => e.__b || (e.__b = [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2, e.offsetWidth / 2, e.offsetHeight / 2]);
const quiet = K => { let i = 0; const b = TXT.b.value, al = TXT.a.value; for (const s of secs) if (s.on) for (const { e } of s.kids) { if (i > 13 || e.className === 'grab') continue; const a = parseFloat((e.__c || {}).opacity ?? 0); if (!(a > .01)) continue; const q = box(e), p = e.__p || [0, 0]; b[i].set(q[0] + p[0], q[1] + p[1], q[2], q[3]); al[i++] = smooth(a); } while (i < 14) al[i++] = 0; TXT.cap.value = per(K, [.045, .05, .022, .045, .30, .035, .035, .06, .016]); TXT.spread.value = per(K, [84, 84, 84, 84, 84, 84, 84, 190, 110]); };
const drift = T => 2.30 + .32 * Math.sin(T * .3 - 30);
const near5 = K => Math.max(0, 1 - Math.abs(K - 5) * 2.6);
const TRY = [0, 1, 1, .5, -1, 1, 0, 0, -.6], TRX = [0, 0, 0, 0, 0, 0, 1, .5, 0], money = x => '$' + (x < 10 ? x.toFixed(2) : Math.round(x).toLocaleString('en-US'));
const TXT = { b: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, a: { value: new Array(14).fill(0) }, cap: { value: .04 }, spread: { value: 84 } };
const thou = n => n > 999 ? Math.floor(n / 1000) + ',' + String(n % 1000).padStart(3, '0') : String(n); // up to 999,999
function page(S, T, K, seg, u, I, open) {
  for (const s of secs) {
    const n = s.n, on = Math.abs(K - n) < 1; if (s.on !== on) { s.on = on; s.el.style.visibility = on ? 'visible' : 'hidden'; } if (!on) continue; s.kids.forEach(({ e, j }) => { const d = Math.min(j, 7) * .028; let a, sg, k;
      if (n === 1 && open) { a = expoOut(span(I, 5.9 + j * .13, 6.86 + j * .02)); sg = 1; k = 0; } else if (K < n) { { const l = n === 3 ? .13 : 0; a = expoOut(span(u, .60 + l + d, .93 + l * .3 + d * .3)); } sg = 1; k = seg; } else { a = K === n ? 1 : 1 - smooth(span(u, d * .4, .20 + d * .5)); sg = -1; k = seg; }
      if (e === dom.d6 || e === dom.p6 || e === dom.l1 || e === dom.gap || e === dom.l2) { e.__a = a; return; } st(e, 'opacity', a.toFixed(3)); st(e, 'transform', a >= 1 ? 'none' : `translate(${(TRX[k] * sg * (1 - a) * 60).toFixed(1)}px,${(TRY[k] * sg * (1 - a) * 44).toFixed(1)}px)`); }); s.el.style.pointerEvents = 'none';
  }
  if (K > 3 && K < 5) { const b = (T + 1.2) / BEAT, i = Math.floor(b) % 5; dom.spans.forEach((e, j) => { const cur = j === i, pv = j === (i + 4) % 5, f = clamp((b % 1) / .14); st(e, 'opacity', (cur ? mix(.40, 1, f) : pv ? mix(1, .40, f) : .40).toFixed(2)); }); dom.picks.forEach((e, j) => st(e, 'opacity', j === S.user.model ? '1' : '.55'));
    if (dom.m !== S.user.model) { dom.m = S.user.model; dom.s4a.__b = null; const t = [['1.6조', '490억 개뿐이다', 'V4-Pro', '1.6조 가운데 490억, 3.1%'], ['2,840억', '130억 개다', 'V4-Flash', '2,840억 가운데 130억, 4.6%'], ['5,520억', '160억 개다', 'V4.1-Flash', '5,520억 가운데 160억, 2.9%']][dom.m]; dom.s4a.innerHTML = `DeepSeek ${t[2]}는 숫자(파라미터) ${t[0]} 개를 갖고 있다.<br>그런데 글 한 토막(토큰)을 쓸 때 깨우는 것은 ${t[1]}.<br>다음 토막에는 다른 자리가 깬다.`; tx(dom.m4, t[3]); dom.m4.parentNode.__b = null; } }
  if (K > 4 && K < 6) { const q = S.user.tok, n = Math.round(Math.pow(10, q * 4)), rn = n < 100 ? n : Math.round(n / 10 ** (Math.floor(Math.log10(n)) - 1)) * 10 ** (Math.floor(Math.log10(n)) - 1), k = rn < 100 ? `${rn}00만` : rn >= 10000 ? '100억' : rn % 100 ? `${Math.floor(rn / 100)}억 ${rn % 100}00만` : `${rn / 100}억`; const key = rn; if (dom.k !== key) { dom.k = key; dom.cost.innerHTML = `${k} 토큰을 쓰면<br>${money(rn * 3.48)}에서 <em>${money(rn * .87)}</em>로`; }
    const x = 10 + q * 450; let a = '', c = ''; for (let i = 0; i <= 46; i++) { const px = 10 + i * 9.7826, d = Math.abs(px - x), y = 38 + Math.sin(i * .5 + T * 1.3) * 1.6 + 9 * Math.exp(-d * d / 1100); a += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + y.toFixed(1); if (px <= x) c += (c ? 'L' : 'M') + px.toFixed(1) + ' ' + y.toFixed(1); } dom.rp.setAttribute('d', a); dom.rq.setAttribute('d', c); dom.rb.setAttribute('transform', `translate(${x.toFixed(1)},${(40 + Math.sin(T * 1.3 + q * 23) * 1.4).toFixed(1)}) rotate(${(Math.sin(T * 1.1) * 5).toFixed(1)})`); }
  if (K > 5 && K < 7) { const sc = smoother(eased(S, 'score', 1.4)); dom.tabs.forEach((e, j) => st(e, 'opacity', j === S.user.score ? '1' : '.5')); st(dom.d6, 'opacity', (dom.d6.__a * clamp(1 - sc * 2)).toFixed(3)); st(dom.p6, 'opacity', (dom.p6.__a * clamp(sc * 2 - 1)).toFixed(3));
    const p1 = toPx(wake(0, T).lerp(v(2.6, -4.7 + 65 * .172, 0), sc)), p2 = toPx(wake(106, T).lerp(v(7.6, -4.7 + 47 * .172, 0), sc));
    const put = (e, p, a, dx, dy, z = '') => { st(e, 'opacity', a.toFixed(3)); const X = clamp(p[0] + dx, 40, 1096), Y = clamp(p[1] + dy, 40, 600); e.__p = [X, Y]; st(e, 'transform', `translate(${clamp(p[0] + dx, 40, 1096).toFixed(1)}px,${clamp(p[1] + dy, 40, 600).toFixed(1)}px)${z}`); }; put(dom.l1, p1, dom.l1.__a, mix(-150, 62, sc), mix(-96, -34, sc)); put(dom.l2, [p2[0], Math.min(p2[1], mix(442, 700, sc))], dom.l2.__a, mix(-70, 84, sc), mix(78, -20, sc)); const s = sc > .5; { const mid = 1 - bump(sc, .5, .5), qx = (p1[0] + p2[0]) / 2; put(dom.gap, s ? [p2[0] - 46, (p1[1] + p2[1]) / 2 - 12] : [clamp(qx + 90, 700, 900), 0], dom.gap.__a * mid, 0, s ? 0 : 392 - (1 - mid) * 14, s ? ' scale(.54)' : ''); tx(dom.gap.firstChild, s ? '18점' : '106일'); tx(dom.gap.lastChild, s ? '' : '앞선 빛과 뒤따르는 빛 사이'); tx(dom.n6, s ? '두 기둥의 높이는 실제 점수 비율이다.' : '높이는 그림이고, 가로 간격이 날수다.'); } tx(dom.l1.firstChild, s ? '닫힌 최전선 65' : '닫힌 최전선'); tx(dom.l2.firstChild, s ? '열린 모델 47' : '열린 모델'); tx(dom.l1.lastChild, s ? 'Claude Fable 5.2' : '오늘의 자리'); tx(dom.l2.lastChild, s ? 'Kimi K3.1 Pro' : '106일 전, 앞선 빛이 있던 자리'); }
  if (K > 7 && K < 9) tx(dom.doort, S.user.door > .75 ? '문짝을 좌우로 끌어 여닫아 보세요' : S.user.door > .12 ? '문이 좁아지면 상어도, 배우러 온 이도 줄어든다' : '닫으면 상어도, 배우러 온 이도 들어오지 못한다');
  quiet(K);
  // the depth gauge
  { const g = gauge, k = S.res2, dep = open ? track(I, [0, 40], [.3, 200], [.45, 215], [.72, 900], [.86, 930], [1.15, 2400]) : per(K, DEPTH), a = (open ? smooth(span(I, 0, .3)) * (1 - .8 * bump(I, 2.2, .9)) : 1) * per(K, [1, 1, 1, 0, 0, 0, 1, 1, 1]); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 130, 720); if (a > .01) {
      g.globalAlpha = a; const px = .62, y0 = 360; g.fillStyle = '#9fd6ea'; g.font = '13px Text'; g.textAlign = 'right'; g.textBaseline = 'middle'; const a0 = Math.max(0, Math.ceil((dep - 360 / px) / 20)), a1 = Math.floor((dep + 360 / px) / 20);
      for (let i = a0; i <= a1; i++) { const y = y0 + (i * 20 - dep) * px, big = i % 10 === 0, mid = i % 5 === 0, f = .75 * (1 - Math.pow(Math.abs(y - y0) / 360, 2)); if (Math.abs(y - y0) < 17) continue; g.globalAlpha = a * f * (big ? 1 : .55); g.fillRect(130 - (big ? 26 : mid ? 17 : 10), y - .5, big ? 26 : mid ? 17 : 10, 1); if (big && Math.abs(y - y0) > 30) g.fillText(thou(i * 20), 98, y); }
      g.globalAlpha = a; g.fillStyle = '#ffd79e'; g.fillRect(92, y0 - .75, 38, 1.5); g.font = '20px Title'; g.fillText(thou(Math.round(dep)) + ' m', 86, y0 + 1); g.globalAlpha = 1; }
    const pa = smooth(near5(K)); if (pa > .01) { g.fillStyle = '#cfeaf5'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '13px Text'; const y0 = 64.5, pp = 170; for (let i = 0; i <= 36; i++) { const y = y0 + i * .1 * pp, big = i % 10 === 0; if (y > 712) break; g.globalAlpha = pa * (big ? .9 : .4); g.fillRect(130 - (big ? 26 : i % 5 ? 10 : 17), y - .5, big ? 26 : i % 5 ? 10 : 17, 1); if (big) g.fillText('$' + i / 10, 98, y); } g.fillStyle = '#ffd79e'; g.globalAlpha = pa; for (const q of [.87, 3.48]) g.fillRect(84, y0 + q * pp - .75, 46, 1.5); g.globalAlpha = 1; } }
}
createStage({ slug: '20-deepseek', total: NS, intro: 7, enter: DUR, user: { model: 0, tok: .5, score: 0, door: 1, lid: .85 }, init, resize, draw });
