import * as THREE from 'three';
import { createStage, sceneBlocks, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, mix, clamp, hash } from './stage.js';
import { sdf, sdf2 } from './fx.js';
import { sheetOf, BALLV, BALLF, POLEF, FLAGV, FLAGF } from './shader.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], DEG = Math.PI / 180;
const FLAT = { p: [0, 0, 1343.6], t: [0, 0, 0], f: 30, r: 0 };
const TW = 2048, TH = 1056, TR = 30, TG = 190;           // title texture and the range of its distance field (texture px)
const RECT = [0, 90, 1900, 980];                // the title on the sheet
let gl, scene, cam, paper, sheet, ball, ghost, leak, U, BU, GU, show, heads = [], texts = [], hitTex, ray = new THREE.Raycaster(), drag = null, live = {}, STOP = [594, -240], five = [], poles = [];
const N8 = [[2e7, '2,000만', '2019년 추정, RSA-2048 암호'], [1e6, '100만 미만', '2025년 추정, RSA-2048 암호'], [5e5, '50만 미만', '2026년 추정, 타원곡선 암호'], [105, '105', '오늘의 구글 윌로']];
const cat = (k, t) => { // smooth path through keys [t, ...values]
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)], h = c[0] - b[0], u = clamp((t - b[0]) / h), u2 = u * u, u3 = u2 * u;
  return b.slice(1).map((_, j) => { const n = j + 1, m0 = i ? (c[n] - a[n]) / (c[0] - a[0]) * h : 0, m1 = i + 2 < k.length ? (d[n] - b[n]) / (d[0] - b[0]) * h : 0; return (2 * u3 - 3 * u2 + 1) * b[n] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[n] + (u3 - u2) * m1; }); };
const v3 = (a, b, u) => a.map((x, i) => mix(x, b[i], u));
/* ------------------------------------------------------------------ the scenes */
const KAP = Math.log(20) / 2 / 130;
const cam1 = S => ({ p: [S.px * 70, -930 + S.py * 12, 700 - S.py * 14], t: [S.px * 16, 110, 40], f: 46, r: -S.px * .012 });
const FR = [0, 0, 700, 400], WX = 246, PY = -66, C5 = [0, 0], RB = 50, C8 = [232, -62], R8 = 270, LY = -176;
const POLES = [[-400, 0, 150], [-180, 0, 150], [150, 0, 420], [292, 25, 420], [436, 50, 420]];   // sheet x, y, height
const FLAGS = [
  ['2026년, IBM 쿠카부라', '2026년 예정이었지만 11월의 새 로드맵에서<br>빠졌다는 분석이 있다. IBM의 설명은 찾지 못했다.', '분석. postquantum.com'],
  ['2027년, 한국의 계획', 'KISTI가 100큐비트급 서비스를 계획한다. KRISS의<br>2026년 말 50큐비트급 시연은 확인하지 못했다.', 'zdnet.co.kr, 2025-03-12 · 2026-09-04'],
  ['2029년, IBM 스타링', '논리 큐비트 200개로 연산 1억 번.<br>2025년 6월에 밝힌 회사 목표다.', '회사 목표. ibm.com/quantum/blog/large-scale-ftqc, 2025-06-10 · 점선 막대: postquantum.com, zdnet.co.kr'],
  ['2029년, 퀀티넘', '2026년 12월, 오류를 실시간으로 풀며<br>계산했다고 발표했다. 목표 해는 2029년.', '회사 목표(첫 기계 아폴로). prnewswire.com, 2026-12-02 · 점선 막대: postquantum.com, zdnet.co.kr'],
  ['2029년, 마이크로소프트', '마요라나 2의 목표 해. 이 칩이 정말<br>큐비트인지는 아직 논쟁 중이다.', '회사 발표와 비판. thequantuminsider.com, 2026-06-02 · 점선 막대: postquantum.com, zdnet.co.kr']];
const MEET = 372;       // where the two waves of the last page meet
const wave = (x, S) => { let h = 0; for (const [c0, sp, a, w] of [[-900, 95, 13, 120], [1100, -70, 9, 150]]) { const L = 2600, c = ((c0 + sp * S.time + 1300) % L + L) % L - 1300, d = (x - c) / w; h += a * Math.exp(-d * d) * Math.cos((x - c) * .045); } const u = S.user, t = S.time - u.pt;
  if (t > 0 && t < 9) { const d = Math.abs(x - u.px9), s = d - 330 * t; h += u.pa * .5 * Math.exp(-t * .9) * Math.exp(-s * s / 12800) * Math.cos(s * .05) + u.pa * .6 * Math.exp(-t * 1.6) * Math.exp(-d * d / 9000) * Math.cos(t * 7);
    const g = smooth(span(t, 0, .35)) * (1 - smooth(span(t, 3.2, 4.6))) * u.pa * .72; for (const k of [-1, 1]) { const e = x - MEET - k * (t - 1.7) * 640; h += g * Math.exp(-e * e / 9800) * Math.cos(e * .045); } } return h; };
const C5cam = { p: [0, -720, 860], t: [0, 40, -60], f: 42, r: 0 }, DEEP = { 3: 80, 5: 165, 7: 255 };
/** the radius of a ball whose picture covers exactly the area of a disc of radius R (screen px), for a camera c and a centre that depends on the radius */
function ballSize(R, c, at) { const L = Math.hypot(c.t[0] - c.p[0], c.t[1] - c.p[1], c.t[2] - c.p[2]), n = c.t.map((x, i) => (x - c.p[i]) / L), F = 360 / Math.tan(c.f * DEG / 2); let a = .1, b = 420;
  for (let i = 0; i < 34; i++) { const r = (a + b) / 2, q = at(r), v = q.map((x, i) => x - c.p[i]), z = v[0] * n[0] + v[1] * n[1] + v[2] * n[2], d2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; if (F * F * r * r * Math.sqrt(d2 - r * r) / (z * z - r * r) ** 1.5 > R * R) b = r; else a = r; } return a; }
const chance = L => Math.exp(-2 * KAP * L), P2 = 3.6; // page 2: one try every 3.6 s
function try2(S) { const k = Math.floor(S.time / P2), c = S.time / P2 - k; if (live.k2 !== k) { live.k2 = k; live.L2 = S.user.L; } const thru = n => hash(n * 7.31 + 2) < chance(live.L2), go = thru(k), was = thru(k - 1), L = S.user.L, X0 = WX - 292, X1 = WX - 48;
  const u = c / .45, x = c < .45 ? mix(X0, X1, u ** 1.5) : go ? mix(X1, WX + L + 230, span(c, .45, .97)) : mix(X1, X0, 1 - (1 - span(c, .45, 1)) ** 1.7);
  const s = span(c, .43, .9), amp = Math.sqrt(chance(L)); return { x, r: 48 * (was ? smooth(span(c, 0, .12)) : 1) * (go ? 1 - smooth(span(c, .88, .97)) : 1), hit: go ? 0 : Math.exp(-(((c - .455) / .02) ** 2)), lx: mix(WX + 10, WX + L + 170, s), la: go || s <= 0 ? 0 : clamp(amp * 2.1, .1, .85) * smooth(span(s, 0, .16)) * (1 - smooth(span(s, .55, 1))) }; }
const SC = {
  1: { cam: cam1, R: [0, 780, 1150, 1400], W: [.42, 2.2], sky: [0, 2100, 3600, 1], ball: S => ({ p: [STOP[0], STOP[1], 42], r: 42 }), isl: [[130, 684, 190, 52, 40, 30, 1], [560, 648, 430, 36, 34, 60, 1], [1130, 654, 140, 26, 26, 60, 1], [-14, 448, 34, 46, 30, 26, 1], [1286, 462, 62, 60, 30, 26, 1]] },
  2: { cam: () => FLAT, R: FR, W: [0, 0], sky: [1, 9000, 9900, 0], isl: [[270, 360, 330, 420, 6, 30, -1, 'L']], ball: S => { const t = try2(S); return { p: [t.x, PY, 48], r: t.r, clip: 1, sq: t.hit }; } },
  3: { cam: S => ({ p: [-120 + S.px * 90, -900, 900 - S.py * 40], t: [S.px * 10, 95, 0], f: 40, r: 0 }), R: [0, 0, 730, 380], W: [0, 0], sky: [1, 9000, 9900, 0], isl: [[640, 90, 720, 128, 6, 30, -1, 'T']], ball: S => { const k = live.k3 || 0; return { p: [mix(258, live.x3 || 0, k), mix(-172, live.y3 || 0, k), 74 + 5 * Math.sin(S.time * .9)], r: 33 }; } },
  4: { cam: () => FLAT, R: FR, W: [0, 0], sky: [1, 9000, 9900, 0], isl: [[292, 372, 330, 330, 330, 14, -1], [1130, 578, 190, 108, 60, 60, 1]], ball: S => ({ p: [150 + 12 * Math.sin(S.time * .3), 214 + 8 * Math.cos(S.time * .37), 34], r: 34 }) },
  5: { cam: () => C5cam, R: [0, 160, 1150, 1000], W: [.25, 0], sky: [1, 9000, 9900, 0], isl: [[180, 108, 214, 108, 90, 84, -1, 'F'], [1060, 98, 236, 92, 90, 84, -1, 'F'], [190, 650, 262, 136, 110, 84, -1, 'F'], [1070, 672, 260, 90, 80, 84, -1, 'F']],
    ball: S => { const at = r => [C5[0], C5[1], r - live.deep], r = ballSize(RB * Math.sqrt(live.err / .143), C5cam, at), j = (live.err - .143) * 16; return { p: [C5[0] + j * Math.sin(S.time * 5.3), C5[1] + j * Math.cos(S.time * 4.4), r - live.deep], r, fz: (live.err - .143) * .5 }; } },
  6: { cam: () => FLAT, R: FR, W: [0, 0], sky: [1, 9000, 9900, 0], isl: [[640, 360, 262, 262, 262, 46, -1], [640, 716, 760, 70, 4, 58, -1, 'D']], ball: S => ({ p: [-84, 176, 15], r: 15 }) },
  7: { cam: S => ({ p: [S.px * 60, -1000, 190 - S.py * 30], t: [0, 0, 215], f: 36, r: 0 }), R: [0, 1500, 1500, 2350], W: [.85, 1.2], sky: [0, 1500, 4200, 1], isl: [[640, 676, 700, 52, 20, 46, 1], [290, 190, 270, 150, 20, 60, 1, 'F']], ball: S => { const f = POLES[S.user.f], g = live.pole || [f[0], f[1], f[2]]; return { p: [g[0], g[1], g[2] + 17], r: 17 }; } },
  8: { cam: () => FLAT, R: FR, W: [0, 0], sky: [1, 9000, 9900, 0], isl: [[270, 360, 322, 420, 10, 30, -1, 'L']], ball: S => { const R = R8 * Math.sqrt(105 / 2e7) / live.z, k = R / 1343.6, r = R * (Math.sqrt(k * k + 1) - k); return { p: [C8[0] * (1 - r / 1343.6), C8[1] * (1 - r / 1343.6), r], r }; } },
  9: { cam: () => FLAT, R: FR, W: [0, 0], sky: [1, 9000, 9900, 0], isl: [], ball: S => ({ p: [372, LY + 27 + wave(372, S), 26], r: 26 }) }
};
const INTRO = 6.4, RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; // less motion asked for: no flight, no page turns, only the settled pages
/* the ride: the ball is born in the right target, falls off the ridge, runs down the valley, sweeps the title floor and stops as the full stop */
const Q0 = -2400, RUN = [[1.1, 300, Q0], [1.5, 285, Q0], [1.85, 150, -2330], [2.2, 50, -2050], [2.55, 135, -1680], [2.9, 50, -1240], [3.2, -190, -830], [3.5, -640, -430], [3.8, -960, -60], [4.08, -830, 60], [4.42, -60, 70], [4.76, 640, 40], [5.1, 850, -130], [5.45, 700, -262], [5.8, 594, -240]];
const axis = y => 150 * Math.sin(y * .0031 + .4);
const uni = () => ({ T: { value: 0 }, uS1: { value: new THREE.Vector2() }, uS2: { value: new THREE.Vector2() }, uQ1: { value: new THREE.Vector2(-300, Q0) }, uQ2: { value: new THREE.Vector2(300, Q0) }, uSweep: { value: 9999 }, uRide: { value: 0 }, uTrail: { value: new THREE.Vector3() }, uMn: { value: -1 }, uNight: { value: 0 }, uDim: { value: .35 }, uNd: { value: new THREE.Vector2(1500, 650) }, uPr: { value: 0 }, uDawn: { value: -1 }, uNumR: { value: 9999 }, uSq: { value: 1 }, uDeep: { value: 200 }, uDot: { value: 1 }, uW9: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uP9: { value: new THREE.Vector4() }, uFr: { value: 9999 }, uFly: { value: 0 }, uHill: { value: 1 }, uLift: { value: 1 },
  uTitle: { value: null }, uTR: { value: new THREE.Vector4(...RECT) }, uWall: { value: new THREE.Vector3(60, 120, .012) }, uHit: { value: null }, uDome: { value: 1 }, uRim: { value: 1 }, uN: { value: 5 }, uDa: { value: 7 }, uDb: { value: 7 }, uDm: { value: 0 }, uErr: { value: .14 }, uC5: { value: new THREE.Vector2(250, 0) },
  uMir: { value: 6 }, uTw: { value: 0 }, uNum: { value: null }, uZoom: { value: 1 }, uC8: { value: new THREE.Vector2(270, -50) }, uStop: { value: 1 }, uPl: { value: new THREE.Vector4(0, -60, 0, 0) },
  uA: { value: 1 }, uB: { value: 1 }, uE: { value: 0 }, uEg: { value: 0 }, uEh: { value: 0 }, uSup: { value: 0 }, uRate: { value: 0 }, uOff: { value: 0 }, uGrey: { value: 0 }, uPx: { value: new THREE.Vector2(1, 720) }, uEye: { value: new THREE.Vector3() }, uBall: { value: new THREE.Vector4() }, uSkyFog: { value: new THREE.Vector4() },
  uRa: { value: new THREE.Vector4() }, uRb: { value: new THREE.Vector4() }, uWa: { value: new THREE.Vector3() }, uWb: { value: new THREE.Vector3() }, uIs: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uIp: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } });
const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.flipY = false; t.needsUpdate = true; return t; };
function flipped(o) { const { data, w, h } = o, r = new Uint8Array(data.length); for (let y = 0; y < h; y++) r.set(data.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4); return tex(r, w, h); }
/* One sheet in several nets. A point of the picture is worked out again for every triangle that touches it: triangles smaller than the points of the screen cost many times the picture. So the net is
 * wide where the sheet lies flat or only swells (steps 20 and 2), and the 105 domes and the round edge of the lock have nets of their own: close where the sheet is steep, wide everywhere else.
 * position.z says how a point is meant. 0: share of the region, 1: units of the sheet, 2: the same, going along with the trembling of its dome, 3: units of the lock, around its middle */
const tie = (p, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); return g; }, TAU = Math.PI * 2;
const NETS = {
  plain(s) { const X = 440 / s, Y = 300 / s, P = [], I = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) P.push(i / X * 2 - 1, j / Y * 2 - 1, 0); for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i, d = a + X + 1; I.push(a, a + 1, d + 1, a, d + 1, d); } return tie(P, I); },
  domes() { const P = [], I = [], N = 24, R = [.24, .46, .64, .78, .88, .95, 1, 1.06];   // each: rings around its middle, then the square of its cell, with the same points on the border as its neighbours
    for (let j = 0; j < 7; j++) for (let i = 0; i < 15; i++) { const x = (i - 7) * 86, y = (j - 3) * 86, o = P.length / 3; P.push(x, y, 2);
      for (const r of R) for (let n = 0; n < N; n++) P.push(x + r * 33.8 * Math.cos(n / N * TAU), y + r * 33.8 * Math.sin(n / N * TAU), 2);
      for (let n = 0; n < N; n++) { const c = Math.cos(n / N * TAU), t = Math.sin(n / N * TAU), m = 43 / Math.max(Math.abs(c), Math.abs(t)); P.push(x + c * m, y + t * m, 1); }
      for (let n = 0; n < N; n++) { const m = (n + 1) % N; I.push(o, o + 1 + n, o + 1 + m); for (let r = 0; r < R.length; r++) { const a = o + 1 + r * N; I.push(a + n, a + N + n, a + N + m, a + n, a + N + m, a + m); } } }
    const L = [], T = [-43, ...[-30, -15, 0, 15, 30].map(d => 43 * Math.tan(d * DEG))]; for (const [q, w, e] of [[15, 1, 0], [7, 0, 1], [15, -1, 0], [7, 0, -1]]) for (let i = 0; i < q; i++) for (const t of T) { const v = (i - (q - 1) / 2) * 86 + t; L.push(w ? [v * w, -301 * w] : [645 * e, v * e]); }   // around all of them, against the clock: a frame out to the border of the region
    const o = P.length / 3; for (const [x, y] of L) P.push(x, y, 1, x / 645, y / 301, 0); L.forEach((_, i) => { const a = o + i * 2, b = o + (i + 1) % L.length * 2; I.push(a, a + 1, b + 1, a, b + 1, b); }); return tie(P, I); },
  lock() { const N = 120, R = [120, 200, 255, 262, 264.5, 267, 270, 273, 275.5, 278, 285], P = [0, 0, 3], I = []; for (const r of R) for (let n = 0; n < N; n++) P.push(r * Math.cos(n / N * TAU), r * Math.sin(n / N * TAU), 3);
    for (let n = 0; n < N; n++) { const c = Math.cos(n / N * TAU), t = Math.sin(n / N * TAU), m = Math.min((c > 0 ? FR[2] - C8[0] : FR[2] + C8[0]) / Math.max(Math.abs(c), 1e-9), (t > 0 ? FR[3] - C8[1] : FR[3] + C8[1]) / Math.max(Math.abs(t), 1e-9)); P.push((C8[0] + c * m) / FR[2], (C8[1] + t * m) / FR[3], 0); }
    for (let n = 0; n < N; n++) { const m = (n + 1) % N; I.push(0, 1 + n, 1 + m); for (let r = 0; r < R.length; r++) { const a = 1 + r * N; I.push(a + n, a + N + n, a + N + m, a + n, a + N + m, a + m); } } return tie(P, I); } };
const nets = {}, netOf = k => nets[k] ||= k === 'domes' || k === 'lock' ? NETS[k]() : NETS.plain(k), WIDE = { 1: 2, 2: 20, 4: 20, 5: 2, 6: 20, 7: 2, 8: 1, 9: 20 };
/** the net for page A, or for the turn between A and B (A < B) */
const netFor = (A, B) => netOf(A === 3 || B === 3 ? 'domes' : A === 8 ? 'lock' : Math.min(WIDE[A], WIDE[B]));
function init(S) {
  gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 16 / 9, 8, 9000);
  // the title: letters stretched along the sheet, because the camera sees the sheet at a slant
  // (the page of one slide on a Mac makes only the textures that its slide and the turn into it show: the title is on slide 1, the numbers in the rings are on slide 6)
  U = uni(); const near = n => !S.page || S.page === n || S.page === n + 1, none = tex(new Uint8Array(4), 1, 1);
  if (!near(1)) U.uTitle.value = none; else { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.lineWidth = 11;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = '-9px'; if ('wordSpacing' in g) g.wordSpacing = '-62px';
  const ku = TW / RECT[2], tx = x => (x - RECT[0]) * ku + TW / 2, ty = y => TH / 2 - (y - RECT[1]) * ku; // sheet -> texture
  const put = (s, x, w, y, h) => { g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 200px Title'; const z = 200 * w * ku / (g.measureText(s).width + 9); g.font = `400 ${z}px Title`; g.lineWidth = z * .06; g.setTransform(1, 0, 0, h * ku / (.84 * z), tx(x), ty(y)); g.fillText(s, 0, 0); g.strokeText(s, 0, 0); };
  put('자연은 고전적이지', -862, 1716, 100, 370); { const w = 1180, h = 286, x = -640, y = -250, s = '않다고, 젠장'; g.setTransform(1, 0, 0, 1, 0, 0); g.font = '400 200px Title'; const z = 200 * w * ku / (g.measureText(s).width + 9); g.font = `400 ${z}px Title`; g.lineWidth = z * .06; g.setTransform(1, 0, 0, h * ku / (.84 * z), tx(x), ty(y));
    const a = g.measureText('않다고').width, b = g.measureText('않다고, ').width; for (const [q, o] of [['않다고', 0], ['젠장', b]]) { g.fillText(q, o, 0); g.strokeText(q, o, 0); }
    const r = z * .088, cx = a + z * .12, cy = -r * 1.15; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + r, cy); g.quadraticCurveTo(cx + r * 1.1, cy + r * 2.1, cx - r * 1.05, cy + r * 2.75); g.lineTo(cx - r * 1.3, cy + r * 2.25); g.quadraticCurveTo(cx - r * .05, cy + r * 1.9, cx, cy + r * .6); g.closePath(); g.fill(); }
  U.uTitle.value = flipped(sdf2(c, TR, TG)); }
  if (!near(6)) U.uNum.value = none; else { const c = document.createElement('canvas'); c.width = 1152; c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, 1152, 256); g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [s, z, x, y, a] of [['53', 236, 192, 132, 0], ['127', 236, 576, 132, 0], ['433', 236, 960, 132, 0]]) { g.save(); g.translate(x, y); g.rotate(a); g.font = `400 ${z}px Title`; g.lineWidth = z * .07; g.fillText(s, 0, 0); g.strokeText(s, 0, 0); g.restore(); } U.uNum.value = flipped(sdf(c, 40)); U.uNum.value.wrapS = THREE.RepeatWrapping; }
  U.uHit.value = hitTex = new THREE.DataTexture(new Uint8Array(15 * 7 * 4), 15, 7, THREE.RGBAFormat); hitTex.needsUpdate = true;
  const geo = netOf(20);
  const defs = { TITLE_R: TR.toFixed(1), TITLE_W: TW.toFixed(1), TITLE_G: TG.toFixed(1) };
  const sheets = {}; paper = (a, b) => { if (a === b) a = Math.max(1, b - 1); b = a + 1; return sheets[a] ||= new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, ...sheetOf(a, b), defines: defs, side: THREE.DoubleSide }); };
  sheet = new THREE.Mesh(geo, paper(S.page || 1, S.page || 1)); sheet.frustumCulled = false; scene.add(sheet);
  const sg = new THREE.SphereGeometry(1, 48, 32), s5 = new THREE.SphereGeometry(1, 28, 18), bm = (gh) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uEye: U.uEye, uGhost: { value: gh }, T: U.T, uA: { value: 1 }, uPxs: { value: 1 }, uLy: { value: .36 }, uClip: { value: new THREE.Vector2(1e5, 1e5) }, uFuzz: { value: 0 } }, vertexShader: BALLV, fragmentShader: BALLF, transparent: true, depthWrite: !gh, depthFunc: gh ? THREE.GreaterDepth : THREE.LessEqualDepth });
  ghost = new THREE.Mesh(sg, bm(1)); ghost.renderOrder = 2; ball = new THREE.Mesh(sg, bm(0)); ball.renderOrder = 3; leak = new THREE.Mesh(sg, bm(1)); leak.material.depthFunc = THREE.AlwaysDepth; leak.renderOrder = 2; scene.add(ghost, ball, leak); leak.visible = false; BU = ball.material.uniforms; GU = ghost.material.uniforms;
  for (let i = 1; i < 5; i++) { const m = new THREE.Mesh(s5, ball.material); m.renderOrder = 3; scene.add(m); five.push(m); }
  const pg = new THREE.CylinderGeometry(1, 1, 1, 20, 1).rotateX(Math.PI / 2).translate(0, 0, .5), fg = new THREE.PlaneGeometry(1, 1, 60, 24).translate(.5, 0, 0);
  POLES.forEach((p, i) => { const pole = new THREE.Mesh(pg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uDim: { value: i < 2 ? 1 : 0 } }, vertexShader: BALLV, fragmentShader: POLEF })); pole.position.set(p[0], p[1], 0); scene.add(pole); let flag = null;
    if (i > 1) { flag = new THREE.Mesh(fg, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { T: U.T, uK: { value: i }, uG: { value: 1 }, uSel: { value: 0 } }, vertexShader: FLAGV, fragmentShader: FLAGF })); flag.position.set(p[0], p[1], p[2] - 62); flag.scale.set(126, 1, 100); flag.frustumCulled = false; scene.add(flag); } poles.push({ pole, flag, h: p[2] }); });
  $$('#keys button').forEach(b => b.addEventListener('click', e => { st.user.d = +b.dataset.d; st.touch(); }));
  $('#yrs').innerHTML = [['2026 IBM 쿠카부라', '새 로드맵에서 빠졌다는 분석'], ['2027 한국', '계획'], ['2029 세 회사', '회사 목표']].map(y => `<p class="t yr">${y[0]}<br><small>${y[1]}</small></p>`).join('');
  $('#rings5').innerHTML = [[5, 1], [3, 2]].map(([d, k]) => { const r = RB * Math.sqrt(2.14 ** k); return `<g data-k="${k}"><circle r="${r}" fill="none" stroke="#FBFBF8" stroke-width="6"/><circle r="${r}" fill="none" stroke="#6A2CFF" stroke-width="2.4"/></g>`; }).join('');
  $('#lab8').innerHTML = `<svg width="1280" height="720" aria-hidden="true">${N8.map(() => '<path fill="none" stroke="#FBFBF8" stroke-width="6"/><path fill="none" stroke="#6A2CFF" stroke-width="2.2"/>').join('')}</svg>` + N8.map((n, i) => `<p class="t row8" style="left:66px;top:${372 + i * 42}px"><b>${n[1]}</b><span>${n[2]}</span></p>`).join('');
  const cm = e => { e.innerHTML = e.innerHTML.replace(/,/g, '<i class="cm">,</i>'); }; $$('.h, .row8 b').forEach(cm);
  show = sceneBlocks($('#stage'));
  $$('.h').forEach(h => { const s = h.textContent; const html = h.innerHTML; h.setAttribute('aria-label', s.trim()); h.innerHTML = `<span class="o">${html}</span><span class="a" aria-hidden="true" data-decor>${html}</span><span class="b" aria-hidden="true" data-decor>${html}</span>`; const m = (o) => `repeating-linear-gradient(180deg,${o ? 'transparent 0 7px,#000 7px 14px' : '#000 0 7px,transparent 7px 14px'})`; h.children[1].style.webkitMaskImage = m(0); h.children[2].style.webkitMaskImage = m(1); heads.push({ el: h, o: h.children[0], a: h.children[1], b: h.children[2], n: +h.closest('section').dataset.scene, d: +(h.dataset.d || 0), dir: +(h.dataset.dir || 1) }); });
  $$('.t').forEach(e => { const n = +e.closest('section').dataset.scene, i = texts.filter(x => x.n === n).length; texts.push({ el: e, n, i, at: e.dataset.at ? +e.dataset.at : 0, c: e.classList.contains('c') }); });
  const cv = $('#stage'); cv.addEventListener('pointerdown', () => down(st)); window.addEventListener('pointermove', () => { if (drag) drag(st); else touch3(st); if (st.scene === 9 && st.settled) { const y = 360 - st.y, x = st.x - 640; if (Math.abs(y - LY) < 30 && st.time - st.user.pt > 5) pluck(x); } }); window.addEventListener('pointerup', () => { drag = null; st.touch(); });
}
/* ------------------------------------------------------------------ touch */
const onSheet = (S, z = 0) => { ray.setFromCamera(new THREE.Vector2(S.x / 640 - 1, 1 - S.y / 360), cam); const o = ray.ray.origin, d = ray.ray.direction, k = (z - o.z) / d.z; return [o.x + d.x * k, o.y + d.y * k]; };
const tmp = new THREE.Vector3(), toScreen = (x, y, z) => { tmp.set(x, y, z).project(cam); return [640 + tmp.x * 640, 360 - tmp.y * 360]; };
const HILLS = [[-1230, 900, 640, 560, 800], [1290, 980, 660, 600, 920], [-430, 1240, 430, 360, 330], [380, 1450, 430, 380, 380], [-1150, 1900, 600, 450, 700], [1250, 2050, 650, 450, 760], [-1330, -60, 360, 420, 300], [1350, 40, 380, 420, 320]];
const hillAt = (x, y) => { let h = 0; for (const [a, b, r, s, z] of HILLS) { const u = (x - a) / r, v = (y - b) / s; h += z * Math.exp(-(u * u + v * v) * 1.6); } const bx = Math.abs(x + 10) - 850, by = Math.abs(y - 95) - 330, d = Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - 40; return h * smooth(span(d, 0, 240)); };
const onHill = S => { ray.setFromCamera(new THREE.Vector2(S.x / 640 - 1, 1 - S.y / 360), cam); const o = ray.ray.origin, d = ray.ray.direction; let k = 300; for (let i = 0; i < 260; i++, k += 10) if (o.z + d.z * k < hillAt(o.x + d.x * k, o.y + d.y * k)) break; return [o.x + d.x * k, o.y + d.y * k]; };
const pluck = x => { st.user.px9 = x; st.user.pt = st.time; st.user.pa = 34; };
/** height of the sheet of page 1 (the same sums as in the shader), so that the ball lies on it */
const ground = (S, x, y) => { const T = S.time, t = T * .42, W = [[.05, 0], [.05, 3.1], [.07, 1.7], [.06, .6], [0, 0], [0, 0], [.07, 4], [.07, 5.2]], bx = Math.abs(x + 10) - 850, by = Math.abs(y - 95) - 330, sd = Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - 40;
  let h = 0; HILLS.forEach(([a, b, r, s, z], i) => { const u = (x - a) / r, v = (y - b) / s; h += z * (1 + W[i][0] * Math.sin(t + W[i][1])) * Math.exp(-(u * u + v * v) * 1.6); }); h *= U.uHill.value * smooth(span(sd, 0, 240));
  const m = axis(y), d = Math.abs(x - m), w = smooth(span(d, 40, 560)), g = Math.sign(x - m); h += U.uFly.value * w * w * (3 - 2 * w) * (470 + 250 * Math.sin(y * .0072 + g * 1.4 + .8) + 90 * Math.sin(x * .011 + y * .004)) * smooth(span(y, -760, -1300));
  const sw = (a, b) => Math.sin(Math.hypot(x - a.x, y - a.y) * .021 - T * .5) + Math.sin(Math.hypot(x - b.x, y - b.y) * .021 - T * .5); return h + U.uLift.value * 9 * mix(sw(U.uQ1.value, U.uQ2.value), sw(U.uS1.value, U.uS2.value), smooth(span(y, -1250, -650))) * smooth(span(sd, -20, 150)); };
function down(S) {
  if (S.scene === 9 && Math.abs(360 - S.y - LY) < 110) { if (S.time - S.user.pt > 1.2) pluck(S.x - 640); return; }
  if (S.scene === 1) { const u = S.user, far = k => { const x = u[k + 'x'], y = u[k + 'y'], c = toScreen(x, y, hillAt(x, y)); return Math.hypot(c[0] - S.x, c[1] - S.y); }, da = far('a'), db = far('b'), k = da < db ? 'a' : 'b'; if (Math.min(da, db) > 90) return; drag = S => { const q = onHill(S); u[k + 'x'] = clamp(q[0], -1000, 1000); u[k + 'y'] = clamp(q[1], -420, 900); }; }
  const u = S.user, x0 = S.x;
  if (S.scene === 2 && S.x > 720) { const L0 = u.L; drag = S => { u.L = clamp(L0 + (S.x - x0) * (x0 > 640 + WX + L0 * .5 ? 1 : 1), 40, 200); }; }
  if (S.scene === 4) { const n0 = u.n; drag = S => { u.n = clamp(n0 + (S.x - x0) / 90, 1, 9); }; }
  if (S.scene === 6) { const n0 = u.tw; drag = S => { u.tw = n0 + (S.x - x0) / 260; }; }
  if (S.scene === 7) { let bi = -1, bd = 70; POLES.forEach((p, i) => { const a = toScreen(p[0], p[1], 0), b = toScreen(p[0], p[1], p[2]), y = clamp(S.y, b[1], a[1]), d = Math.hypot(S.x - a[0] - 20, S.y - y); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) u.f = bi; }
  if (S.scene === 8) { const n0 = u.z; drag = S => { u.z = clamp(n0 + (S.x - x0) / 620, 0, 1); }; }
}
/* values that glide to what was touched */
const ERR = { 3: .143 * 2.14 * 2.14, 5: .143 * 2.14, 7: .143 }, Z8 = u => Math.exp(-u * Math.log(230));
function easeLive(S, A, B) {
  const u = S.user, snap = S.still || live.n === undefined || !S.active, k = snap ? 1 : 1 - Math.exp(-S.dt * 6), go = (n, v) => { live[n] = live[n] === undefined || snap ? v : mix(live[n], v, k); };
  go('n', u.n); go('err', ERR[u.d]); go('deep', DEEP[u.d]); go('tw', u.tw); go('lz', u.z); live.z = Z8(live.lz);
  if (snap || live.db === undefined) { live.da = live.db = u.d; live.dm = 0; } else if (live.db !== u.d) { live.da = live.dm > .5 ? live.db : live.da; live.db = u.d; live.dm = 0; } live.dm = snap ? 0 : Math.min(1, live.dm + S.dt * 1.8); if (live.dm >= 1) { live.da = live.db; live.dm = 0; }
  const p = POLES[u.f]; live.pole = live.pole && !snap ? live.pole.map((x, i) => mix(x, p[i], k)) : [...p]; if (!snap) live.pole[2] += 0;
  const on = S.scene === 3 && S.settled && live.touch3 && !S.still; live.k3 = snap ? 0 : mix(live.k3 || 0, on ? 1 : 0, k);
}
function hits(S) { // a touched dot has fallen to one colour; it goes back after a while
  const d = hitTex.image.data, h = S.user.hit; let n = 0;
  for (let i = 0; i < 105; i++) { const t = h[i], age = t === undefined ? 1e3 : S.time - t, on = t === undefined ? 0 : t > 1e8 ? 1 : age < 0 ? 0 : easeOut(span(age, 0, .35)) * (1 - smooth(span(age, 9, 11))); if (on > .5) n++; d[i * 4] = on * 255; d[i * 4 + 1] = (i === 41 || i === 26 || (i !== 40 && i !== 56 && hash(i * 3.7 + 1) > .5)) ? 255 : 0; }
  hitTex.needsUpdate = true; if (live.cnt !== n) { live.cnt = n; $('#n3').textContent = n; }
}
function touch3(S) { if (S.scene !== 3 || !S.settled || S.still) return; const p = onSheet(S, 40); if (Math.abs(p[0]) > 660 || Math.abs(p[1]) > 320) { live.touch3 = false; return; } live.touch3 = true; live.x3 = p[0]; live.y3 = p[1]; const i = Math.floor(p[0] / 86 + 7.5), j = Math.floor(p[1] / 86 + 3.5); if (i < 0 || i > 14 || j < 0 || j > 6) return; const k = j * 15 + i, dx = p[0] - (i - 7) * 86, dy = p[1] - (j - 3) * 86; if (dx * dx + dy * dy < 1500 && !(S.user.hit[k] > 1e8) && !(S.time - S.user.hit[k] < 8)) S.user.hit[k] = S.time; }
/* ------------------------------------------------------------------ draw */
let st;
function text(S) {
  const io = (n, i, at) => { // 0 hidden .. 1 shown, and the side it goes to
    if (S.settled || RM) return [n === S.scene ? 1 : 0, 0];
    if (n === S.scene) { const D = S.dur, a = S.intro ? at || 5.0 + i * .14 : D * (n === 9 ? .7 : .64) + i * .08; return [span(S.t, a, Math.min(D, a + (S.intro ? .9 : .8))), 1]; }
    return n === 1 ? [1 - span(S.t, 0, .26), -1] : [1 - span(S.t, i * .03, .42 + i * .03), -1]; }; // on the cover the letters themselves move, so the small text clears the way first
  for (const h of heads) { if (h.n !== S.scene && h.n !== S.from) continue; const [u, w] = io(h.n, h.d), on = u >= 1; h.o.style.opacity = on ? 1 : 0; h.a.style.visibility = h.b.style.visibility = on || u <= 0 ? 'hidden' : 'inherit'; if (!on && u > 0) { const e = w > 0 ? 1 - easeOut(u, 4) : easeIn(1 - u, 3), x = e * 150 * h.dir, al = clamp(u * 2.2); h.a.style.opacity = h.b.style.opacity = al; h.a.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; h.b.style.transform = `translate3d(${(-x).toFixed(2)}px,0,0)`; } }
  for (const x of texts) { if (x.n !== S.scene && x.n !== S.from) continue; const [u, w] = io(x.n, x.i + 1, x.at), e = easeOut(u, 3); x.el.style.opacity = w < 0 ? u : e; x.el.style.transform = `${x.c ? 'translateX(-50%) ' : ''}translate3d(0,${((1 - e) * (w < 0 ? -10 : 18)).toFixed(2)}px,0)`; }
}
const DR = { 1: -.08, 2: -.05, 4: -.02, 5: -.05, 6: -.05 }; // slow drift of the lines, cycles per second
const arc = { // how the pages turn. q runs 0..1 from the lower page to the higher one
  d: { e: q => smoother(q), sup: 0, g: q => smoother(q), h: q => smoother(q), off: 0 },
  '1>2': { e: q => smoother(span(q, .12, .95)), sup: 0, g: q => smoother(q), h: q => smoother(span(q, 0, .8)), off: 12, c: q => smoother(span(q, 0, .9)), roll: q => .25 * Math.sin(q * Math.PI) },
  '2>3': { e: q => smoother(span(q, .14, .82)), sup: 0, g: q => smoother(q), h: q => backOut(span(q, .35, 1), 1.2), off: 0, hop: q => 120 * Math.sin(q * Math.PI) },
  '3>4': { e: q => smoother(span(q, .1, .9)), sup: 1, g: q => smoother(q), h: q => smoother(span(q, 0, .6)), off: 0, roll: q => -.4 * Math.sin(q * Math.PI) },
  '4>5': { e: q => smoother(span(q, .32, 1)), sup: 0, g: q => smoother(span(q, 0, .2)), h: q => smoother(span(q, .35, 1)), off: 0, c: q => smoother(span(q, .02, .72)) },
  '5>6': { e: q => smoother(span(q, .12, .86)), sup: 0, g: q => smoother(span(q, .8, 1)), h: q => smoother(span(q, 0, .62)), off: 0, c: q => smoother(span(q, 0, .86)), b: q => smoother(span(q, .1, .8)), mn: 1 },
  '6>7': { e: q => smoother(span(q, .3, .82)), sup: 1, g: q => smoother(span(q, 0, .22)), h: q => smoother(span(q, .35, 1)), off: 0, c: q => smoother(span(q, .06, .94)) },
  '7>8': { e: q => smoother(span(q, .15, 1)), sup: 0, g: q => smoother(span(q, .78, 1)), h: q => smoother(span(q, 0, .7)), off: 68 },
  '8>9': { e: q => smoother(span(q, 0, .62)), sup: 0, g: q => q, h: q => smoother(q), off: 0 } };
const pc = p => p >= 10 ? p.toFixed(0) : p >= .95 ? p.toFixed(1) : p.toFixed(2), put = (id, s) => { const e = $(id); if (e.__s !== s) { e.__s = s; e.innerHTML = s.replace(/(\d)\.(\d)/g, '$1<i class="d">.</i>$2'); } };
/** the small things of single scenes, and the words that follow the hand */
function extras(S, A, B, q) {
  const u = S.user, w = n => A === B ? (A === n ? 1 : 0) : A === n ? 1 - smoother(span(q, 0, .45)) : B === n ? smoother(span(q, .5, 1)) : 0, on = n => A === n || B === n;
  const k6 = A === B ? w(6) : A === 6 ? 1 - smoother(span(q, 0, .35)) : B === 6 ? smoother(span(q, .62, 1)) : 0; five.forEach((m, i) => { m.visible = k6 > .01; const g = easeOut(span(k6, i * .12, .5 + i * .12)); m.position.set(-84 + (i + 1) * 42 * g, 176, 15); m.scale.setScalar(15 * smooth(span(k6, 0, .3))); });
  const k7 = w(7); poles.forEach((p, i) => { const g = easeOut(span(k7, i * .09, .55 + i * .09), 3); p.pole.visible = g > .01; p.pole.scale.set(3.2, 3.2, Math.max(.01, p.h * g)); if (p.flag) { p.flag.visible = g > .3; p.flag.position.z = p.h * g - 62; p.flag.material.uniforms.uG.value = smoother(span(k7, .4 + i * .07, .8 + i * .05)); p.flag.material.uniforms.uSel.value = u.f === i ? 1 : 0; } });
  if (on(2)) { put('#n2', pc(100 * chance(u.L))); const t = A === B && A === 2 ? try2(S) : null; leak.visible = !!t && t.la > .01; if (t) { leak.position.set(t.lx, PY, 48); leak.scale.setScalar(46); leak.material.uniforms.uA.value = t.la; } } else leak.visible = false;
  if (on(4)) { const n = Math.round(live.n), m = 2 ** (n - 1); put('#n4b', String(m)); put('#n4', pc(100 * (1 - .99 ** m)).replace(/\.0$/, '')); }
  if (!on(5)) [...$('#rings5').children].forEach(g => { g.style.opacity = 0; }); if (!on(8)) $('#lab8 svg').style.opacity = 0; // the first instant of a turn is still the page before
  if (on(5)) { const c5 = toScreen(...ball.position.toArray()); [...$('#rings5').children].forEach(g => { g.setAttribute('transform', `translate(${c5[0].toFixed(2)} ${c5[1].toFixed(2)})`); g.style.opacity = (A === B ? 1 : A === 5 ? 1 - smooth(span(q, 0, .12)) : smooth(span(q, .86, 1))) * (+g.dataset.k > (7 - u.d) / 2 ? 1 : 0); }); put('#n5', ERR[u.d].toFixed(3)); put('#n5b', u.d === 7 ? '7×7 격자가 한 주기에 틀리는 비율. 논문 값' : `${u.d}×${u.d} 격자가 한 주기에 틀리는 비율. 계산값`); $$('#keys button').forEach(b => b.classList.toggle('sel', +b.dataset.d === u.d)); }
  if (on(7)) { const f = FLAGS[u.f]; put('#f7h', f[0].replace(/,/g, '<i class="cm">,</i>')); put('#f7t', f[1]); put('#f7s', f[2]); [...$('#yrs').children].forEach((e, i) => { const p = POLES[[0, 1, 3][i]], a = toScreen(p[0], [0, 1, 3][i] === 3 ? 10 : p[1], 0); e.style.left = (a[0] - 130).toFixed(1) + 'px'; e.style.top = '626px'; }); }
  if (on(8)) { const k = 540 / 1280 / live.z; put('#h8', k < 1 ? '옆으로 끌면 오늘의 105개까지 다가갑니다.' : `이 크기로 보면 2,000만의 원은 화면 너비의 <b>${k < 10 ? k.toFixed(1) : Math.round(k)}배</b>.`); $('#lab8 svg').style.opacity = w(8) ** 2; const ps = $$('#lab8 path'); N8.forEach((n, i) => { const r = R8 * Math.sqrt(n[0] / 2e7) / live.z, cx = 640 + C8[0], cy = 360 - C8[1], y0 = 390 + i * 42, x0 = 468, ang = [3.33, 3.98, 3.68, 0][i]; let x = i < 3 ? cx + r * Math.cos(ang) : cx, y = i < 3 ? cy + r * Math.sin(ang) : cy; const out = x < 500; const d = out ? `M${x0} ${y0}h34` : `M${x0} ${y0}H${Math.min(520, x - 20).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`; ps[i * 2].setAttribute('d', d); ps[i * 2 + 1].setAttribute('d', d); }); }
}
function draw(S) {
  st = S; show(S); text(S); const u = S.user; let A = S.scene, B = S.scene, q = 0, dq = 0;
  const calm = RM && !S.settled; if (S.from && !S.settled && !calm) { A = Math.min(S.from, S.scene); B = Math.max(S.from, S.scene); q = S.scene > S.from ? S.p : 1 - S.p; dq = 1 / S.dur; if (q <= 0) B = A; if (q >= 1) A = B; }
  const sa = SC[A], sb = SC[B], tr = arc[A + '>' + B] || arc.d, e = A === B ? 0 : tr.e(q), t = S.t;
  easeLive(S, A, B); hits(S);
  let ride = null; let C = sa.cam(S); if (A !== B) { const D = sb.cam(S), w = tr.c ? tr.c(q) : smoother(q); const l = tr.lift ? tr.lift(q) : 0; C = { p: v3(C.p, D.p, w), t: v3(C.t, D.t, w), f: mix(C.f, D.f, w), r: mix(C.r, D.r, w) + (tr.roll ? tr.roll(q) : 0) }; C.p[2] += l; }
  let b = sa.ball(S); if (A !== B) { const d = sb.ball(S), w = tr.b ? tr.b(q) : smoother(q); b = { p: v3(b.p, d.p, w), r: mix(b.r, d.r, w), a: mix(b.a ?? 1, d.a ?? 1, w), clip: b.clip || d.clip, sq: 0, fz: mix(b.fz || 0, d.fz || 0, w) }; if (tr.hop) b.p[2] += tr.hop(q); }
  U.T.value = S.time; U.uS1.value.set(u.ax, u.ay); U.uS2.value.set(u.bx, u.by); U.uFr.value = 9999; U.uSweep.value = 9999; U.uRide.value = 0; U.uTrail.value.set(0, 0, 0); U.uNight.value = A === 6 && B === 7 ? smooth(span(q, .1, .3)) * (1 - smooth(span(q, .72, .97))) : 0; U.uDawn.value = A === 7 && B === 8 ? 1700 * easeIn(span(q, .3, .74), 1.7) : -1; U.uNd.value.set(9e4, 8e4); U.uFly.value = 0; U.uHill.value = 1; U.uLift.value = 1;
  const w2 = A === 2 ? 1 - smoother(span(q, 0, .6)) : B === 2 ? smoother(span(q, .3, 1)) : 0; U.uWall.value.set(WX, Math.max(.5, u.L * (A === B ? 1 : w2)), KAP); U.uPl.value.set(0, PY, 0, 0);
  const cl = b.clip && (A === B || w2 > .02) ? [WX, WX + u.L * (A === B ? 1 : w2)] : [1e5, 1e5]; BU.uClip.value.set(...cl); GU.uClip.value.set(...cl); ghost.material.depthFunc = b.clip ? THREE.AlwaysDepth : THREE.GreaterDepth;
  U.uN.value = A === 4 && B === 5 ? mix(live.n, 1, smoother(span(q, 0, .5))) : A === 3 && B === 4 ? mix(1, live.n, smoother(span(q, .35, 1))) : live.n;
  U.uDa.value = live.da; U.uDb.value = live.db; U.uDm.value = live.dm; U.uErr.value = live.err; U.uTw.value = live.tw + (A === 5 && B === 6 ? (1 - smoother(q)) * -.35 : 0); U.uNumR.value = A === 5 && B === 6 ? 120 + 1150 * smoother(span(q, .3, .95)) : 9999; U.uSq.value = A === 6 && B === 7 ? mix(1, .5, smoother(span(q, .12, .65))) : 1; U.uMn.value = A !== B && tr.mn !== undefined ? tr.mn : -1;
  U.uDeep.value = live.deep; U.uDot.value = A === B ? 1 : A === 5 ? 1 - smoother(span(q, 0, .3)) : B === 5 ? smoother(span(q, .72, 1)) : 1;
  [[-900, 95, 13, 120], [1100, -70, 9, 150]].forEach((k, i) => U.uW9.value[i].set(((k[0] + k[1] * S.time + 1300) % 2600 + 2600) % 2600 - 1300, k[2], k[3], 0)); U.uP9.value.set(u.px9, S.time - u.pt, u.pa, MEET);
  U.uZoom.value = live.z; U.uStop.value = A === B ? 1 : smoother(span(q, .3, .78)); U.uC5.value.set(...C5); U.uC8.value.set(...C8);
  BU.uLy.value = mix(.36, -.62, A === B ? (A === 7 ? 1 : 0) : A === 7 ? 1 - smoother(q) : B === 7 ? smoother(q) : 0);
  let sky = A === B ? sa.sky : v3(sa.sky, sb.sky, smoother(q)), clear = sky[0]; // the paper covers the picture at 6 and 8, so the black of 7 is there from the start
  if (A !== B && (A === 7 || B === 7)) { const g = smoother(A === 7 ? span(q, .45, .85) : 1 - span(q, .15, .55)); sky = [0, 1500, 4200, 1 - g]; clear = 0; }
  if (S.intro && !RM) {
    const run = x => { const k = cat(RUN, clamp(x, 1.1, 5.8)); return k; }, D = cam1(S), k0 = smoother(span(t, 1.05, 2.4)), k1 = smoother(span(t, 3.0, 4.75)), P = run(t), L = run(t - .1), F = run(t + .42);
    U.uRide.value = t < 5.4 ? 1 : 0; U.uFr.value = 16 + easeIn(span(t, .15, 1.6), 1.3) * 1500 + easeIn(span(t, 1.2, 2.2), 2) * 6000; U.uFly.value = smoother(span(t, 1.0, 2.55)) * (1 - smoother(span(t, 4.7, 5.35))); U.uHill.value = smoother(span(t, 1.0, 2.6)); U.uLift.value = smoother(span(t, .4, 1.6));
    const cx = mix(axis(L[1] - 480), L[0], .35), chase = { p: [cx, L[1] - 500, 215 + 60 * Math.sin(L[1] * .002)], t: [mix(L[0], F[0], .6), F[1] + 120, 95], f: 66, r: clamp((F[0] - L[0]) * -.0007, -.2, .2) }, top = { p: [0, Q0, 1343.6 - 90 * smooth(span(t, 0, 1.6))], t: [0, Q0, 0], f: 30, r: .03 * smooth(span(t, .2, 1.8)) };
    const m = (a, b, w) => ({ p: v3(a.p, b.p, w), t: v3(a.t, b.t, w), f: mix(a.f, b.f, w), r: mix(a.r, b.r, w) }); C = m(m(top, chase, k0), D, k1);
    const y0 = C.p[1] - mix(760, 260, k0), kr = smoother(span(t, 3.7, 4.9)); ride = [[mix(0, sa.R[0], kr), mix(y0 + 2700, sa.R[1], kr), mix(1750, sa.R[2], kr), mix(2700, sa.R[3], kr)], [mix(0, sa.W[0], kr), mix(0, sa.W[1], kr)]];
    U.uSweep.value = t > 5.4 ? 9999 : mix(-1500, 1900, span(t, 3.72, 5.1)); U.uTrail.value.set(P[2 - 1], mix(120, 210, span(t, 1.8, 3)), smooth(span(t, 1.7, 2.1)) * (1 - smooth(span(t, 4.4, 5))));
    { const g = smooth(span(t, 1.9, 2.7)); const h = smooth(span(t, 2.9, 3.4)); U.uNd.value.set(mix(mix(4200, 1500, g), 2050, h), mix(mix(2400, 650, g), 950, h)); } U.uNight.value = smoother(span(t, .75, 1.4)) * (1 - smoother(span(t, 3.9, 5.2)));
    sky = v3([1, 2600, 5200, 1], sa.sky, smoother(span(t, 1.0, 1.7))); clear = sky[0];
    const st0 = smooth(span(t, 5.3, 5.8)); b = { p: [mix(P[0], STOP[0], st0), mix(P[1], STOP[1], st0), 0], r: Math.max(.01, 42 * backOut(span(t, 1.05, 1.5), 1.4)) }; b.p[2] = ground(S, b.p[0], b.p[1]) + b.r;
    if (t >= 5.8) b.p[2] = 42;
  }
  sheet.geometry = netFor(A, B); sheet.material = paper(A, B);
  U.uA.value = A; U.uB.value = B; U.uE.value = e; U.uSup.value = tr.sup; U.uOff.value = tr.off + Math.round(((DR[A] || 0) - (DR[B] || 0)) * (S.time - S.t)); U.uRim.value = A === B ? 1 : A === 3 ? 1 - smooth(span(q, .15, .5)) : B === 3 ? smooth(span(q, .3, .75)) : 1; U.uRate.value = 0; U.uPr.value = A === B ? 0 : Math.abs(tr.e(clamp(q + .01)) - tr.e(clamp(q - .01))) / .02 * dq; U.uEg.value = A === B ? 0 : tr.g(q); U.uEh.value = A === B ? 0 : tr.h(q);
  U.uRa.value.set(...sa.R); U.uRb.value.set(...sb.R); U.uWa.value.set(sa.W[0], sa.W[1], 0); U.uWb.value.set(sb.W[0], sb.W[1], 0); U.uSkyFog.value.set(...sky); if (ride) { U.uRa.value.set(...ride[0]); U.uRb.value.copy(U.uRa.value); U.uWa.value.set(...ride[1], 0); U.uWb.value.copy(U.uWa.value); }
  const intro = S.intro && !RM; let n = 0;
  // islands: 'L' and 'T' slide in, 'D' comes up from below, 'F' lets the lines run thin where they are
  const isl = (sc, l, w) => l.forEach((i, j) => { const m = i[7]; let W = w; if (intro) W = j === 0 ? smooth(span(t, 2.1, 2.7)) : smooth(span(t, 4.5, 5.3)); else if (A !== B && m === 'F') W = sc === A ? 1 - smooth(span(q, .14, .42)) : smooth(span(q, .6, .9)); else if (A !== B && m === 'D') W = sc === A ? 1 - smooth(span(q, .16, .36)) : smooth(span(q, .66, .86));
    const g = m ? 1 - W : 0; let x = i[0] - (m === 'L' ? g * 760 : 0), y = i[1] - (m === 'T' ? g * 420 : 0) + (m === 'D' ? g * 190 : 0), rx = i[2], ry = i[3], rr = i[4], sf = i[5] + g * (m === 'F' ? 90 : m === 'D' ? 30 : 170), ww = m === 'F' ? W : m ? smooth(W * 5) : W;
    if (A === 5 && B === 6 && j === 0 && sc === 6) { const o = smoother(span(q, .3, .78)), c = toScreen5; x = mix(c[0], x, o); y = mix(c[1], y, o); rx = ry = rr = 262 * o; ww = smooth(span(o, 0, .08)); sf = 10 + 36 * o; }
    U.uIs.value[n].set(x, y, rx, ry); U.uIp.value[n].set(rr, sf, i[6], ww); n++; });
  const wa = A === B ? 1 : 1 - smooth(span(q, A > 1 && sa.isl[0] && sa.isl[0][7] ? .2 : .02, .46)), wb = smooth(span(q, .36, .7)); let toScreen5 = [640, 360];
  cam.fov = C.f; cam.updateProjectionMatrix(); cam.position.set(...C.p); cam.up.set(Math.sin(C.r), Math.cos(C.r), 1); cam.lookAt(...C.t); cam.updateMatrixWorld(); U.uEye.value.copy(cam.position);
  toScreen5 = toScreen(...b.p); isl(A, sa.isl, wa); if (A !== B) isl(B, sb.isl, wb); for (; n < 8; n++) U.uIp.value[n].w = 0;
  ball.position.set(...b.p); ball.scale.setScalar(Math.max(b.r, .01)); if (b.sq) ball.scale.x *= 1 - .12 * b.sq; BU.uFuzz.value = b.fz > .003 ? b.fz : 0; ghost.position.copy(ball.position); ghost.scale.copy(ball.scale); BU.uA.value = GU.uA.value = b.a ?? 1; ball.visible = b.r > .2; ghost.visible = b.r > .2 && (A === 1 && !intro || !!b.clip); U.uBall.value.set(b.p[0], b.p[1], b.p[2], b.r > .2 ? b.r * (b.a ?? 1) : 0);
  gl.setClearColor(new THREE.Color(clear * .984, clear * .984, clear * .972 + (1 - clear) * .004)); extras(S, A, B, q); gl.render(scene, cam);
}
createStage({ slug: '27-quantum', total: 9, intro: INTRO, enter: { default: 2.9, 2: 2.6, 3: 2.6, 5: 2.8, 6: 2.9, 7: 2.8, 8: 2.8, 9: 3 }, user: { ax: -590, ay: 680, bx: 650, by: 640, L: 130, hit: { 41: 1e9, 40: 1e9, 56: 1e9, 26: 1e9 }, n: 7, d: 7, tw: 0, f: 2, z: 0, px9: 0, pt: -99, pa: 0 }, init, draw,
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); const w = gl.domElement.width; U.uPx.value.set(1280 / w, gl.domElement.height); BU.uPxs.value = GU.uPxs.value = 1280 / w; } } });
