import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, easeIn, easeOut, easeInOut, backOut, mix, clamp, seeded } from './stage.js';
import { makePage } from './page.js';
import { Ascii, PAL } from './ascii.js';
import { City, U, TOWERS, TOWER, UNIT, MONTH, fieldAt, FH, P7, X7, ROWS7 } from './city.js';
import { Letters } from './letters.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], D2R = Math.PI / 180, TAU = Math.PI * 2;
const N = 5200, rnd = seeded(1818), R1 = Float32Array.from({ length: N }, rnd), R2 = Float32Array.from({ length: N }, rnd), R3 = Float32Array.from({ length: N }, rnd);
const rgb = a => a.map(v => v / 255), INK = rgb(PAL.ink), BLUE = rgb(PAL.blue), PAPER = rgb(PAL.paper), DEL = rgb(PAL.del), PALE = INK.map((v, i) => mix(v, PAPER[i], .66)), MID = INK.map((v, i) => mix(v, PAPER[i], .4));
const VIBE = `There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists. `;
const CODE = `맡긴다(일)=>{고친다;}확인=true;[0]!==1&&병사.걷는다()await?탭:대화||`;
const S2A = 'Our mission is', S2B = 'to automate coding.';
const CHARS = '|01234567890%?+-' + VIBE + CODE + S2A + S2B + 'Grok BuildCursor' + 'vibe coding가이렇게고쳐줄래안내이전파일시간한칸빨느림당신은무엇을하는가방향정한다확인책임진예상느낌실제억달러';
let gl, page, asc, city, cam, L, show, c, blocks = {}, hits = [];
const mk = () => new Float32Array(N * 14); let A, B, OUT;

/* ---------- cameras: x y z pitch yaw roll fov lift ---------- */
const TOP = [80, 86.4, 45, -90, 0, 0, 55, 0];
const CAM = [0,
  [88, 54, 150, 0, 0, 0, 55, .39],
  [190, 60, 440, 0, 0, 0, 55, .16],
  [34, 104, 92, -52, 0, 0, 55, .06],
  [80, 20, 60, 0, 0, 0, 50, .45],
  [84, 200, 430, 0, 0, 0, 24, 1.667],
  [127, 5, 43, 26, -10, 8, 60, .06],
  [(640 - X7) / P7, 0, 360 / Math.tan(12 * D2R) / P7, 0, 0, 0, 24, 0],
  [80, 40, 70, 0, 0, 0, 50, .93],
  [80, 40, 84, -17, 0, 0, 50, .16]];
const setCam = k => { cam.position.set(k[0], k[1], k[2]); cam.rotation.set(k[3] * D2R, k[4] * D2R, k[5] * D2R, 'YXZ'); cam.fov = k[6]; cam.near = 1; cam.far = 1500; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] -= k[7]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); K = k; };
let K = TOP; const lerpA = (a, b, u) => a.map((v, i) => mix(v, b[i], u));

/* ---------- placing letters ---------- */
const DIST = 40; let e, hh, bx = [0, 0, 0], ox, oy, oz;
function lens() { e = cam.matrixWorld.elements; hh = Math.tan(K[6] * D2R / 2) * DIST; }
function put(b, i, g, x, y, z, xx, xy, xz, yx, yy, yz, col, a) { const o = i * 14; b[o] = x; b[o + 1] = y; b[o + 2] = z; b[o + 3] = g; b[o + 4] = xx; b[o + 5] = xy; b[o + 6] = xz; b[o + 7] = yx; b[o + 8] = yy; b[o + 9] = yz; b[o + 10] = col[0]; b[o + 11] = col[1]; b[o + 12] = col[2]; b[o + 13] = a; }
/** px on the screen -> the world, at arm's length from the camera */
function scr(b, i, g, px, py, w, h, col, a) { const u = (px - 640) / 360 * hh, v = ((360 - py) / 360 - K[7]) * hh, s = hh / 360, ws = w * s, hs = h * s; put(b, i, g, e[12] + e[0] * u + e[4] * v - e[8] * DIST, e[13] + e[1] * u + e[5] * v - e[9] * DIST, e[14] + e[2] * u + e[6] * v - e[10] * DIST, e[0] * ws, e[1] * ws, e[2] * ws, e[4] * hs, e[5] * hs, e[6] * hs, col, a); }
const hideFrom = (b, i) => { for (; i < N; i++) b[i * 14 + 13] = 0; };
const _v = new THREE.Vector3(); const toPx = (x, y, z, C = cam) => { _v.set(x, y, z).applyMatrix4(C.matrixWorldInverse).applyMatrix4(C.projectionMatrix); return [640 + _v.x * 640, 360 - _v.y * 360]; };
const blink = S => { const b = (S.time * .8) % 1; return 1 - smooth(span(b, .60, .64)) * (1 - smooth(span(b, .94, .98))); };
const HEAD = 40, SOL = 8;   // slots 0..7: solids (0 = the caret)

const RC = R3.map(v => Math.cos(v * TAU)), RS = R3.map(v => Math.sin(v * TAU));
/* ---------- the settled pictures of the loose letters ---------- */
let gV = []; let s2 = [], s2map = [], v3 = [], rings = [];
function layouts(P) {
  gV = [...VIBE].map(ch => L.id(ch === ' ' ? 'e' : ch));
  const z = 104, x0 = 76, y1 = 292, y2 = 424, sp = -.02; const a = L.line(S2A, x0, y1, z, sp), b = L.line(S2B, x0, y2, z, sp); s2 = [...a, ...b]; s2.x0 = x0; s2.ends = [...a.map(q => [q.x + z * .29, y1]), ...b.map(q => [q.x + z * .29, y2])]; s2.y1 = y1; s2.size = z;
  // words of the sentence for the pick: [from, to, px box]
  const w = [[S2A, a, y1], [S2B, b, y2]]; s2.words = []; let n = 0; for (const [t, ln, y] of w) for (const q of t.split(' ')) { const f = ln.slice(0); const g = [...a, ...b].slice(n, n + q.length); s2.words.push({ from: n, to: n + q.length, x: g[0].x - z * .3, w: g[g.length - 1].x - g[0].x + z * .6, y }); n += q.length; }
  const vz = 146, vx = 82; const l1 = L.line('vibe', vx, 272, vz, -.03), l2 = L.line('coding', vx, 416, vz, -.03); v3 = [...l1, ...l2]; v3.boxes = [[vx - 14, 272, l1.end - vx + 24], [vx - 14, 424, l2.end - vx + 24]]; v3.size = vz;
  // which letter of the sentence becomes which letter of the two words
  const pool = [...s2.keys()], take = ch => { let k = pool.findIndex(i => s2[i].c === ch && (ch !== 'c' && ch !== 'o' && ch !== 'd' && ch !== 'n' && ch !== 'g' || i > 20)); if (k < 0) k = 0; return pool.splice(k, 1)[0]; }; const want = [...'coding'].map(take), first = [...'vibe'].map(take); s2map = [...first, ...want, ...pool];
  let x = 76; for (const ch of '당신은 무엇을 하는가') x += (L.adv.get(ch) ?? 1) * 84 - .05 * 84; q9 = [x + 14, 206];
  if (!P || P === 9) shapes9(); names();
  // rings
  let i = HEAD, k = 0; const sig = .066; while (i < N) { const n = Math.round(TAU / (sig * .64)); rings.push([i, Math.min(n, N - i)]); i += n; k++; }
}
// page 1: the old name struck out, the new one typed by the tower itself. k = how much of it stands (0..1)
let nmB = [], nmS = [], nmO = []; const NM = 'Grok Build', RIGHT = 1104;
function names() {
  const wOf = (t, sp) => { let w = 0; for (const c of t) w += (L.adv.get(c) ?? 1) + sp; return w - sp; }, u = wOf(NM, -.03), big = (RIGHT - 74) / u, sm = (RIGHT - 800) / u; nmB = L.line(NM, 74, 188, big, -.03); nmS = L.line(NM, 800, 203, sm, -.03); nmO = L.line('Cursor', 801, 158, 32, -.03);
}
function name1(b, k = 1) {
  const n = nmS.length + nmO.length, m = Math.round(k * n); for (let j = 0; j < nmO.length; j++) { const q = nmO[j]; scr(b, SOL + j, q.g, q.x, q.y, q.s, q.s, MID, j < m ? 1 : 0); }
  for (let j = 0; j < nmS.length; j++) { const q = nmS[j]; scr(b, SOL + 6 + j, q.g, q.x, q.y, q.s, q.s, BLUE, j + 6 < m ? 1 : 0); }
  const x0 = 797, x1 = mix(x0, nmO.end + 4, clamp(m / 6)); scr(b, 1, L.solid, (x0 + x1) / 2, 161, x1 - x0, 4, DEL, m > 0 ? 1 : 0);
}
function F1(b) { hideFrom(b, 0); name1(b); }
function F2(b, S, typed = 99) {
  const n = typed >= s2.length ? s2.length : Math.max(0, typed), pick = S.scene === 2 && S.settled && S.pickW >= 0 ? s2.words[S.pickW] : null;
  const z = s2.size, last = n > 0 ? s2.ends[n - 1] : [s2.x0 - 6, s2.y1];
  scr(b, 0, L.solid, last[0] + 16, last[1], 13, z * 1.02, BLUE, typed < 99 ? 1 : blink(S)); for (let i = 1; i < SOL; i++) b[i * 14 + 13] = 0;
  if (pick) scr(b, 1, L.solid, pick.x + pick.w / 2, pick.y + 2, pick.w + 6, z * 1.16, BLUE, 1);
  for (let j = 0; j < s2.length; j++) { const q = s2[s2map[j]], id = s2map[j], on = pick && id >= pick.from && id < pick.to; scr(b, SOL + j, q.g, q.x, q.y, q.s, q.s, on ? PAPER : INK, id < n ? 1 : 0); }
  for (let i = SOL + s2.length; i < N; i++) { const q = s2[(i * 7) % s2.length]; scr(b, i, gV[i % VIBE.length], q.x + (R1[i] - .5) * 46, q.y + (R2[i] - .5) * 74, 17, 17, INK, 0); }
}
const V3C = [80, 0, 0];
function F3(b, S) {
  const sz = v3.size; scr(b, 0, L.solid, v3.boxes[0][0] + v3.boxes[0][2] / 2, v3.boxes[0][1], v3.boxes[0][2], 145, BLUE, 1); scr(b, 1, L.solid, v3.boxes[1][0] + v3.boxes[1][2] / 2, v3.boxes[1][1], v3.boxes[1][2], 159, BLUE, 1); for (let i = 2; i < SOL; i++) b[i * 14 + 13] = 0;
  for (let j = 0; j < 10; j++) scr(b, SOL + j, v3[j].g, v3[j].x, v3[j].y, sz, sz, PAPER, 1);
  // the pointer pushes the letters aside
  for (let i = SOL + 10; i < HEAD; i++) b[i * 14 + 13] = 0; const V = cam.matrixWorldInverse.elements, P0 = cam.projectionMatrix.elements[0];
  const ray = S.scene === 3 ? ground(S) : null, n = rings.length, flow = S.time * .16;
  for (let k = 0; k < n; k++) {
    const [f, m] = rings[k], kk = ((k - flow) % n + n) % n, r = 128 * Math.pow(1.077, -(n - 1 - kk)), s = r * .066 * (r < 128 ? 1 : 1), w = .02 + 1.9 / (r + 9), th0 = k * .7 + S.time * w * .0 + spinAt(kk, n) + S.time * .05; const fade = clamp((n - 1 - kk) / 1.5) * clamp(kk / 2);
    const ey = Math.exp(-r / 17), y = -95 * ey, dy = 95 / 17 * ey, nl = 1 / Math.hypot(1, dy);
    for (let j = 0; j < m; j++) {
      const i = f + j, th = th0 - j / 149 * TAU, cx = Math.cos(th), sx = Math.sin(th), ci = (j + k * 11) % VIBE.length; let x = V3C[0] + r * cx, z = V3C[2] + r * sx, yy = y, a = VIBE[ci] === ' ' ? 0 : fade;
      if (ray) { const dx = x - ray[0], dz = z - ray[1], d = Math.hypot(dx, dz); if (d < 26) { const q = (1 - d / 26); const p = q * q * 20 / (d + .5); x += dx * p; z += dz * p; yy += q * q * 9; } }
      if (a > 0) { const cz = V[2] * x + V[6] * yy + V[10] * z + V[14], sxx = 640 - (V[0] * x + V[4] * yy + V[8] * z + V[12]) * P0 / cz * 640; a *= smooth((sxx - 588) / 140); }
      put(b, i, gV[ci], x, yy, z, sx * s, 0, -cx * s, -cx * nl * s, -dy * nl * s, -sx * nl * s, INK, a);
    }
  }
}
// rings drift inwards; the turn of a ring is a function of how deep it is, so that inner rings turn faster
const spinAt = (kk, n) => { const u = 1 - kk / n; return u * u * 5.2; };
const _r = new THREE.Vector3(); function ground(S) { _r.set(S.px, -S.py, .5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position); if (_r.y > -.01) return null; const t = -cam.position.y / _r.y; return Math.abs(S.px) + Math.abs(S.py) < .004 ? null : [cam.position.x + _r.x * t, cam.position.z + _r.z * t]; }
const ROW = '이렇게고쳐줄래?', NCOL = 100, RANKS = 51;
const eraK = S => { const u = S.user, k = smoother((S.time - (u.eraAt ?? -1e6)) / .9); return mix(u.eraWas ?? 3, u.era ?? 3, k); };
let g4 = null, c4 = null;
function F4(b, S, era = eraK(S)) {
  if (!g4) { g4 = new Uint8Array(N); for (let i = HEAD; i < N; i++) { const q = i - HEAD; g4[i] = L.id(CODE[(q % NCOL * 7 + Math.floor(q / NCOL) * 13) % CODE.length]); } c4 = [PALE, INK].map(cl => Array.from({ length: RANKS + 2 }, (_, r) => { const f = clamp((r - 6) / 60); return cl.map((v, z) => mix(v, PAPER[z], f)); })); }
  const t = S.time, bl = blink(S);
  // era 1: one letter and the caret that waits for Tab
  const s1 = 15.2, y1 = .36 * s1; for (let i = 0; i < SOL; i++) b[i * 14 + 13] = 0; const x1 = 64.5, z1 = 24;
  put(b, SOL, L.id('가'), x1, y1, z1, s1, 0, 0, 0, s1, 0, INK, 1); put(b, 0, L.solid, x1 + 8.7, y1 + .2, z1, .85, 0, 0, 0, s1 * .92, 0, BLUE, bl);
  // era 2: a line that answers
  for (let j = 0; j < 9; j++) { const s = 6.2, k = clamp((era - 1) * 9 - j * .6), h = Math.abs(Math.sin(t * 2.2 - j * .45)) * .5; if (j < 8) put(b, SOL + 1 + j, L.id(ROW[j]), 76.4 + j * 5.7 + (j > 2 ? 2.6 : 0), .36 * s + h * (k > .99 ? 1 : 0), 8, s, 0, 0, 0, s * k, 0, INK, k > 0 ? 1 : 0); else b[(SOL + 9) * 14 + 13] = 0; }
  // era 3: the troop. 35 of every 100 files walk on their own.
  const k3 = clamp(era - 2), adv = (t * 1.6) % 6;
  for (let i = SOL + 10; i < HEAD; i++) b[i * 14 + 13] = 0;
  for (let i = HEAD; i < N; i++) {
    const q = i - HEAD, col = q % NCOL, rk = Math.floor(q / NCOL), walk = col >= 65; const s = 2.5; let z = -28 - rk * 6, x = 80 + (col - 49.5) * 1.62 + (walk ? 1.6 : -1.6), a = 1, lift = 0, lean = 0;
    if (walk) { z += adv; const ph = t * 5.2 + rk * .0 + (col % 2) * Math.PI; lift = Math.abs(Math.sin(ph)) * .38; lean = Math.sin(ph) * .10; if (rk === 0) a = 1 - adv / 6 * .0; if (rk === RANKS - 1) a = adv / 6; if (rk === 0) a = 1 - smooth(adv / 6); }
    const on = clamp(k3 * 2.4 - rk / RANKS * 1.1 - R1[i] * .3);
    put(b, i, g4[i], x, .36 * s + lift, z, s, lean * s, 0, -lean * s, s * on, 0, c4[walk ? 1 : 0][rk], on > 0 ? a : 0);
  }
}
function F5(b, S) { // where the letters end up when they become floors
  for (let i = 0; i < SOL; i++) b[i * 14 + 13] = 0; caretAt(b, rect5(S));
  for (let i = SOL; i < N; i++) { const h = R1[i], t = h < .62 ? 5 : h < .86 ? 4 : h < .95 ? 3 : h < .98 ? 2 : h < .995 ? 1 : 0, T = TOWERS[t], y = R2[i] * T.v * UNIT; put(b, i, L.id(CODE[i % CODE.length]), T.x + (R3[i] - .5) * T.w * 1.3, y, (T.z ?? 0) + T.w * .36, 1.7, 0, 0, 0, 1.7, 0, INK, 0); }
}
const X5 = TOWERS[5].x, load = S => S.user.load ?? .62;
function F6(b, S) {
  for (let i = 0; i < SOL; i++) b[i * 14 + 13] = 0; const t = S.time, ld = load(S); caretAt(b, rect6(S));
  for (let i = SOL; i < N; i++) {
    const g = L.id(CODE[(i * 5) % CODE.length]), q = i - SOL, s = 1.0 + R3[i] * 1.1;
    if (q < 620) { // pouring out of the lowest floors
      const ph = (t * (.22 + R1[i] * .16) + R2[i]) % 1, y0 = 1.5 + R3[i] * 13, side = R1[i] * TAU, tt = ph * 2.6, r = 5 + tt * (3.2 + 5 * R2[i]); const y = y0 + 2.2 * tt - 4.6 * tt * tt; const x = X5 + Math.cos(side) * r * 1.2, z = Math.abs(Math.sin(side)) * r + 1; const yy = Math.max(.12, y), flat = clamp((.8 - y) / .8); const sp = ph * 7 * (R3[i] - .5) * (1 - flat);
      const cs = Math.cos(sp) * s, sn = Math.sin(sp) * s; put(b, i, g, x, yy, z, cs, sn * (1 - flat), sn * flat, -sn, cs * (1 - flat) + .05, -cs * flat, INK, Math.min(1, ph * 12) * (1 - smooth(span(ph, .88, 1))) * (R1[i] < .25 + ld ? 1 : 0));
    } else if (q < 2300) { // the heap at the foot
      const a = R1[i] * TAU, r = 4 + 30 * Math.pow(R2[i], 1.5) * (.55 + ld * .8), hp = Math.max(0, 3.4 - r * .16) * R3[i] * (.4 + ld); const x = X5 + Math.cos(a) * r * 1.25, z = Math.sin(a) * r * .9, rt = R3[i] * 6; const cs = Math.cos(rt) * s, sn = Math.sin(rt) * s; put(b, i, g, x, .1 + hp, z, cs, .12 * s, sn, sn * .9, .30 * s, -cs * .9, INK, 1);
    } else { const y = R2[i] * 118; put(b, i, g, X5 + (R3[i] - .5) * 11, y, 4.2, 1, 0, 0, 0, 1, 0, INK, 0); }
  }
}
const g7 = S => { const u = S.user, t = S.time - (u.gAt ?? -1e6); return u.guess === 1 ? { hide: smoother(t / .6) } : u.guess === 2 ? { hide: 1 - smoother(t / 1.5) } : { hide: 0 }; };
function F7(b, S, al = 0) {
  for (let i = 0; i < HEAD; i++) b[i * 14 + 13] = 0; const x100 = X7 + 100 * P7, y3 = ROWS7[3][2], h3 = 6.6 * P7; scr(b, 1, L.solid, x100, 240, 2, 76, INK, 1); scr(b, 2, L.solid, x100, y3 - h3 / 2, 2, h3 + 34, INK, 1);
  const u = S.user, gs = u.guess > 0; scr(b, 0, L.solid, gs ? X7 + u.gv * P7 : X7 + 119 * P7 + 9, y3 - h3 / 2 + 2, 8, h3 + 8, BLUE, gs && u.guess === 1 ? 1 : blink(S));
  const s = P7 / .6 * .96; let i = HEAD; ROWS7.forEach(([n, h, y], k) => { const rows = k ? 4 : 1; for (let r = 0; r < rows; r++) for (let j = 0; j < n; j++, i++) { const ch = CODE[(j * 3 + r * 17 + k * 7) % CODE.length]; scr(b, i, L.id(ch), X7 + (j + .5) * P7, y - 9 - r * 15.5, s, s, k === 3 && j >= 100 ? DEL : INK, al); } });
  const m = i; for (; i < N; i++) { const o = (HEAD + (i - m) % (m - HEAD)) * 14; for (let q = 0; q < 14; q++) b[i * 14 + q] = b[o + q]; }
}
function F8(b, S) { for (let i = 0; i < SOL; i++) b[i * 14 + 13] = 0; for (let i = SOL; i < N; i++) { const q = fieldAt((i - SOL) % 100); put(b, i, L.id(CODE[i % CODE.length]), q[0], R1[i] * FH, q[1] + 1.8, 1.4, 0, 0, 0, 1.4, 0, PAPER, 0); } }
let q9 = [0, 0];
// page 9: each choice is drawn by its own words. cells of one page of text, 13 x 19 px
const P9 = ['방향을정한다', '확인한다', '책임진다'], CW = 15, CH = 18, X9 = 742, Y9 = 372, COLS9 = 32, ROW9 = 18; let sh9 = [], n9 = 0;
function shapes9() {
  const c = document.createElement('canvas'); c.width = COLS9 * CW; c.height = ROW9 * CH; const g = c.getContext('2d', { willReadFrequently: true });
  const draw = [() => { g.beginPath(); g.moveTo(0, 104); g.lineTo(262, 104); g.lineTo(262, 0); g.lineTo(480, 162); g.lineTo(262, 324); g.lineTo(262, 220); g.lineTo(0, 220); g.fill(); },
    () => { g.beginPath(); g.moveTo(14, 176); g.lineTo(88, 102); g.lineTo(190, 200); g.lineTo(394, 0); g.lineTo(466, 74); g.lineTo(190, 324); g.fill(); },
    () => { g.fillRect(15, 18, 75, 252); g.fillRect(15, 198, 255, 72); g.fillRect(330, 0, 75, 324); g.fillRect(405, 126, 75, 72); }];
  sh9 = draw.map((f, k) => { g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#000'; f(); const d = g.getImageData(0, 0, c.width, c.height).data, o = []; const ch = [...P9[k]].map(t => L.id(t));
    for (let r = 0; r < ROW9; r++) for (let j = 0; j < COLS9; j++) { let n = 0; for (let y = 2; y < CH; y += 5) for (let x = 2; x < CW; x += 5) n += d[((r * CH + y) * c.width + j * CW + x) * 4 + 3] > 127; if (n >= 6) o.push([X9 + (j + .5) * CW, Y9 + (r + .5) * CH, ch[(j + r) % ch.length]]); } return o; }); n9 = Math.max(...sh9.map(o => o.length));
}
/** the letters of the choice; k: how far they have come out of the caret at (cx, cy) */
function fig9(b, S, k = 1, cx = 0, cy = 0) {
  const u = S.user, t = S.time - (u.pickAt ?? -1e6), A = sh9[u.pickWas ?? 0], B = sh9[u.pick ?? 0];
  for (let j = 0; j < n9; j++) { const i = HEAD + j, p = A[Math.floor(j * A.length / n9)], q = B[Math.floor(j * B.length / n9)], w = smoother(span(t, R1[i] * .35, .6 + R1[i] * .45)), m = w * (1 - w) * 4, z = smoother(span(k, R2[i] * .5, .5 + R2[i] * .5));
    const x = mix(p[0], q[0], w) + RC[i] * m * 46, y = mix(p[1], q[1], w) + RS[i] * m * 46, d = z * (1 - z) * 4; scr(b, i, w < .5 ? p[2] : q[2], mix(cx, x, z) + RC[i] * d * 60, mix(cy, y, z) + RS[i] * d * 60, 18, 18, INK, smooth(span(k, R2[i] * .5, R2[i] * .5 + .12))); }
}
function F9(b, S) { hideFrom(b, 0); const cyc = ((S.time - 97) * .8) % 9, on = cyc < 6 ? blink(S) : 0; scr(b, 0, L.solid, q9[0], q9[1], 13, 88, BLUE, on); fig9(b, S); }
// the caret is the only living thing: it has a place on every page (px: centre x, y, width, height)
const rect5 = S => [mX(S.user.when ?? 14), 612, 8, 36], rect6 = S => [TRK[6].x + load(S) * TRK[6].w, TRK[6].y, 8, 36];
const rect7 = S => [S.user.guess ? X7 + S.user.gv * P7 : X7 + 119 * P7 + 9, ROWS7[3][2] - 6.6 * P7 / 2 + 2, 8, 6.6 * P7 + 8];
const caretAt = (b, r, a = 1) => scr(b, 0, L.solid, r[0], r[1], r[2], r[3], BLUE, a);
const boxOf = (x, y, z, w, h) => { const p = toPx(x - w / 2, y, z), q = toPx(x + w / 2, y + h, z); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0] - p[0], p[1] - q[1]]; };
const F = [0, F1, F2, F3, F4, F5, F6, F7, F8, F9];

/** letters travel from picture a to picture b; u(i) = how far, arc = how far they swing out on the way */
function blend(o, a, b, u, arc = 0, spin = 0, up = 0) {
  for (let i = 0; i < N; i++) {
    const k = i * 14; if (a[k + 13] === 0 && b[k + 13] === 0) { o[k + 13] = 0; if (i > HEAD && !blend.all) continue; } const w = u(i);
    if (w <= 0 || w >= 1) { const s = w <= 0 ? a : b; o[k] = s[k]; o[k + 1] = s[k + 1]; o[k + 2] = s[k + 2]; o[k + 3] = s[k + 3]; o[k + 4] = s[k + 4]; o[k + 5] = s[k + 5]; o[k + 6] = s[k + 6]; o[k + 7] = s[k + 7]; o[k + 8] = s[k + 8]; o[k + 9] = s[k + 9]; o[k + 10] = s[k + 10]; o[k + 11] = s[k + 11]; o[k + 12] = s[k + 12]; o[k + 13] = s[k + 13]; continue; }
    const v = 1 - w, m = w * v * 4, q = arc * m * (.3 + R1[i]);
    o[k] = a[k] * v + b[k] * w + RC[i] * q; o[k + 1] = a[k + 1] * v + b[k + 1] * w + RS[i] * q + up * m * (.4 + R2[i]); o[k + 2] = a[k + 2] * v + b[k + 2] * w + (R2[i] - .5) * arc * m; o[k + 3] = w < .5 ? a[k + 3] : b[k + 3];
    const r = spin * m * (R1[i] - .5) * 6, cs = Math.cos(r), sn = Math.sin(r), X = a[k + 4] * v + b[k + 4] * w, Y = a[k + 5] * v + b[k + 5] * w, Z = a[k + 6] * v + b[k + 6] * w, P = a[k + 7] * v + b[k + 7] * w, Q = a[k + 8] * v + b[k + 8] * w, T = a[k + 9] * v + b[k + 9] * w;
    o[k + 4] = X * cs + P * sn; o[k + 5] = Y * cs + Q * sn; o[k + 6] = Z * cs + T * sn; o[k + 7] = P * cs - X * sn; o[k + 8] = Q * cs - Y * sn; o[k + 9] = T * cs - Z * sn;
    o[k + 10] = a[k + 10] * v + b[k + 10] * w; o[k + 11] = a[k + 11] * v + b[k + 11] * w; o[k + 12] = a[k + 12] * v + b[k + 12] * w; o[k + 13] = a[k + 13] * v + b[k + 13] * w;
  }
}
// pictures of letters that never move are worked out once
const kept = {}; const keep = (n, S) => { if (!kept[n]) { kept[n] = mk(); F[n](kept[n], S); } if (n === 5) caretAt(kept[5], rect5(S)); return kept[n]; };

/* ---------- the solid world, settled ---------- */
const sun = new THREE.Vector3(), aim = (az, el) => sun.set(Math.sin(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R));
const heights = (S, when = S.user.when ?? 14) => TOWERS.map((t, i) => { const m = [0, 8, 12, 0, 5, 14][i]; return t.v * UNIT * smoother(span(when, m - .9, m + .01)); });
const FIELD = (() => { const o = [...Array(100).keys()], r = seeded(48); for (let i = 99; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } // seven that stand well apart come first
  const pickd = [4, 14], rest = []; for (const i of o) { if (i === 4 || i === 14) continue; const c = i % 20, r = Math.floor(i / 20); if (pickd.length < 7 && c > 1 && c < 18 && pickd.every(k => Math.abs(k % 20 - c) > 1 && (Math.abs(k % 20 - c) > 4 || Math.floor(k / 20) !== r)) && pickd.filter(k => Math.floor(k / 20) === r).length < 2) pickd.push(i); else rest.push(i); } return [...pickd, ...rest]; })();
const HERO8 = FIELD[0];
const sureK = S => { const u = S.user, k = span(S.time - (u.sureAt ?? -1e6), 0, 1.1); return mix(u.sure ? 0 : 1, u.sure ? 1 : 0, k); };
const vals = new Float32Array(100); function lights(S, k = 1, extra) { const s = sureK(S); FIELD.forEach((i, n) => { let v = n < 7 ? 1 : n < 48 ? clamp(s * 41 - (n - 7)) : 0; vals[i] = extra ? extra(i, n, v) : v * k; }); city.glow(vals); }

/* W: everything the drawing of one moment needs; the settled pages fill it, the page turns bend it */
let W; const base = () => ({ cam: null, solid: false, only: [], az: 76, el: 25, cx: 84, cz: 40, shadow: 1, rise: 1, gone: -1, top: 0, name: -1, sel: 0, shock: -1, tower: 1, lit: 1, grow: [0, 0, 0, 0, 0, 0], bars: [1, 1, 1, 1], tilt: 0, melt: 0, fall: 0, del: -1, delDir: [0, 1, .2], keep: 0, add: 9, addDir: [0, 1, .2], night: 0, flat: 0, zoom: 1, off: [0, 0], type: 0, row: -1, caret: [0, 0, 0, 0], line: 0, gut: 1, black: -20, sh: 0, wide: 1, shade: .56, foot: 0, ghost: [0, 0], fog: [130, 400] });
const ghostAt = S => S.time * .55; // the machine writes on: a line every 1.8 s
const WORLD = [0,
  S => ({ ...base(), cam: CAM[1], solid: true, only: ['words', 'ground', 'name', 'pit', 'floor', 'tower'], az: 76 + S.px * 80 + 9 * Math.sin((S.time - 100) * .16), el: 25 - S.py * 13, lit: 1 - .85 * (1 - blink(S)) }),
  S => ({ ...base(), cam: CAM[2], line: 60, ghost: [9, ghostAt(S)] }),
  S => ({ ...base(), cam: CAM[3], line: 120 }),
  S => ({ ...base(), cam: CAM[4], line: 180, sh: .30, az: 62 + S.px * 60, el: 24 }),
  S => ({ ...base(), cam: CAM[5], solid: true, only: ['ground', 'stack'], line: 240, az: 69 + S.px * 26, el: 67 - S.py * 8, cx: 84, cz: 20, wide: 1.36, shade: .15, grow: heights(S), fog: [600, 900] }),
  S => ({ ...base(), cam: CAM[6], solid: true, only: ['ground', 'stack'], line: 300, az: 72 + S.px * 40, el: 34, cx: 140, cz: 0, grow: [0, 0, 0, 0, 0, 600 * UNIT], tilt: mix(.35, 2.5, load(S)), melt: 1, fog: [600, 900], sh: .32 }),
  S => ({ ...base(), cam: CAM[7], solid: true, only: ['bars', 'wall'], line: 360, az: 150, el: 34, shade: .14, cx: 60, cz: 0, bars: [1, 1, 1, 1 - g7(S).hide], fog: [600, 900] }),
  S => ({ ...base(), cam: CAM[8], solid: true, only: ['field', 'nground'], line: 420, night: 1, shadow: 0, foot: 1, fog: [600, 900] }),
  S => ({ ...base(), cam: CAM[9], line: 480 })];

const LETTERS = n => n !== 1 && n !== 5 && n !== 8;
/* ---------- page turns n -> n + 1, as a function of q = 0..1 (played backwards when going back) ---------- */
const X = {
  1(q, S) { // the rows of the city are struck out from the horizon on; the tower shrinks to the bar at the end of a line
    const a = WORLD[1](S), w = a; const u = smoother(span(q, .10, .82)); w.cam = lerpA(CAM[1], CAM[2], easeInOut(u, 1.6)); w.cam[0] += Math.sin(u * Math.PI) * 26; w.cam[1] += Math.sin(u * Math.PI) * 18; w.lit = mix(a.lit, 1, span(q, 0, .1));
    w.gone = span(q, .30, .80) * 1.05; w.del = span(q, .02, .80) * 1.5 - .1; w.delDir = [.12, 1, .25]; w.keep = 1; w.line = Math.round(60 * easeInOut(q, 3)); if (q >= .8) { w.solid = false; w.del = -1; } if (q <= 0) w.del = -1, w.gone = -1;
    setCam(w.cam); lens(); const typed = Math.floor(span(q, .72, .97) * (s2.length + .99)); F2(OUT, S, typed >= s2.length && q >= .97 ? (q >= 1 ? 99 : 98) : typed);
    if (q < .72) { const p0 = toPx(TOWER.x, 0, TOWER.z + TOWER.d / 2), p1 = toPx(TOWER.x, TOWER.h, TOWER.z + TOWER.d / 2), pw = toPx(TOWER.x + TOWER.w, 0, TOWER.z + TOWER.d / 2)[0] - p0[0]; const k = smoother(span(q, .36, .72)), tx = s2.x0 + 10, ty = s2.y1; hideFrom(OUT, 0); if (q > .28) { scr(OUT, 0, L.solid, mix(p0[0], tx, k), mix((p0[1] + p1[1]) / 2, ty, k), mix(pw, 13, k), mix(p0[1] - p1[1], s2.size * 1.02, k), BLUE, span(q, .28, .36)); } if (q < .16) name1(OUT, 1 - span(q, 0, .13)); }
    w.ghost = [span(q, .74, .98) * 9, ghostAt(S)];
    if (q > .36) w.only = w.only.filter(n => n !== 'tower');
    return w;
  },
  2(q, S) { // the sentence breaks; its dust is drawn into a whirl
    const w = { ...base() }; w.cam = lerpA(CAM[2], CAM[3], smoother(span(q, .12, .80))); w.line = Math.round(60 + 60 * easeInOut(q, 3)); setCam(w.cam); lens(); F2(A, S); F3(B, S);
    const big = span(q, .30, .92); blend(OUT, A, B, i => { if (i < 2) return i === 0 ? smoother(span(q, .60, .84)) : 0; if (i < SOL + 10) return smoother(span(q, .16 + (i - SOL) * .025, .66 + (i - SOL) * .022)); if (i < SOL + s2.length) return smoother(span(q, .05 + R1[i] * .1, .5 + R1[i] * .2)); const d = .06 + R1[i] * .34; return smoother(span(q, d, d + .56)); }, 34, 1.2, 10);
    for (let i = SOL + s2.length; i < N; i++) { const o = i * 14 + 13; OUT[o] = B[o] * smooth(span(q, .06 + R1[i] * .34, .12 + R1[i] * .34)); }
    // the caret widens into a selection
    const g = smoother(span(q, .84, .97)); if (q > .60) { const x0 = v3.boxes[0][0], h = smoother(span(q, .60, .84)); const wd = mix(13, v3.boxes[0][2], g); if (h >= 1) scr(OUT, 0, L.solid, x0 + wd / 2, v3.boxes[0][1], wd, 145, BLUE, 1); else { const l = s2.ends[s2.ends.length - 1]; scr(OUT, 0, L.solid, mix(l[0] + 16, x0 + 7, h), mix(l[1], v3.boxes[0][1], h), 13, mix(106, 145, h), BLUE, 1); } const g2 = smoother(span(q, .88, 1)); scr(OUT, 1, L.solid, x0 + v3.boxes[1][2] * g2 / 2, v3.boxes[1][1], v3.boxes[1][2] * g2, 159, BLUE, g2 > 0 ? 1 : 0); }
    for (let j = 0; j < 10; j++) { const k = v3[j], on = q > .84 && (j < 4 ? k.x < v3.boxes[0][0] + v3.boxes[0][2] * g : k.x < v3.boxes[1][0] + v3.boxes[1][2] * smoother(span(q, .88, 1))) ? 1 : 0; const o = (SOL + j) * 14 + 10; for (let z = 0; z < 3; z++) OUT[o + z] = on ? PAPER[z] : INK[z]; }
    if (q < .16) w.ghost = [9 * (1 - span(q, 0, .14)), ghostAt(S)]; return w;
  },
  3(q, S) { // the whirl unrolls into ranks
    const w = WORLD[4](S), b4 = CAM[4]; w.cam = lerpA(CAM[3], b4, smoother(span(q, .10, .86))); w.cam[1] += Math.sin(smooth(q) * Math.PI) * 16; w.line = Math.round(120 + 60 * easeInOut(q, 3)); w.sh = .30 * smooth(span(q, .6, .95)); setCam(w.cam); lens(); F3(A, S); F4(B, S);
    blend(OUT, A, B, i => { if (i === 0) return smoother(span(q, .0, .42)); if (i === 1) return 1 * (q > .10 ? 1 : 0); if (i < SOL + 10) return smoother(span(q, .02 + (i - SOL) * .02, .5 + (i - SOL) * .03)); const d = R2[i] * .10 + ((i - SOL - 10) / N) * .34; return smoother(span(q, d, d + .54)); }, 10, .5, 16);
    if (q > 0 && q < .42) { const k = smoother(span(q, 0, .12)), x0 = v3.boxes[0][0], wd = mix(v3.boxes[0][2], 13, k); scr(A, 0, L.solid, x0 + wd / 2, 318, wd, 145, BLUE, 1); const m = smoother(span(q, .10, .42)), o = 0; for (let z = 0; z < 14; z++) OUT[o + z] = z === 3 ? L.solid : mix(A[z], B[z], m); OUT[13] = mix(1, B[13], m); const w2 = v3.boxes[1][2] * (1 - k); scr(OUT, 1, L.solid, x0 + w2 / 2, 470, w2, 159, BLUE, k < 1 ? 1 : 0); for (let j = 0; j < 10; j++) { const kx = v3[j].x - x0, on = kx < (j < 4 ? wd : w2), oo = (SOL + j) * 14 + 10; if (!on) { OUT[oo] = INK[0]; OUT[oo + 1] = INK[1]; OUT[oo + 2] = INK[2]; } } }
    return w;
  },
  4(q, S) { // the troop runs in and piles up into towers
    const w = WORLD[5](S), u = smoother(span(q, .05, .80)); w.cam = lerpA(CAM[4], CAM[5], u); w.cam[1] += Math.sin(u * Math.PI) * 12; w.line = Math.round(180 + 60 * easeInOut(q, 3)); w.sh = .30 * (1 - smooth(span(q, 0, .4))); const full = heights(S), g = i => smoother(span(q, .34 + (i % 3) * .07, .80 + (i % 3) * .08)); w.grow = full.map((h, i) => h * g(i)); w.solid = q > .3; w.shadow = 1; setCam(w.cam); lens(); F4(A, S); const b5 = keep(5, S);
    blend(OUT, A, b5, i => { const d = R2[i] * .40; return smooth(span(q, d, d + .46)); }, 26, .8, 34); for (let i = 1; i < N; i++) { const d = R2[i] * .40, o = i * 14 + 13, p = span(q, d, d + .46); OUT[o] = p <= 0 ? A[o] : p >= 1 ? 0 : A[o] * (1 - smooth(span(p, .86, 1))); }
    { const k = smoother(span(q, .02, .82)); caretAt(OUT, rect5(S)); for (let j = 0; j < 14; j++) OUT[j] = mix(A[j], OUT[j], k); }
    { const a = WORLD[4](S), k = smooth(span(q, 0, .3)); w.az = mix(a.az, w.az, k); w.el = mix(a.el, w.el, k); } return w;
  },
  5(q, S) { // the camera dives to the foot of the tallest one
    const a = WORLD[5](S), b = WORLD[6](S), u = easeInOut(span(q, .02, .84), 1.7), w = { ...b }; w.cam = lerpA(CAM[5], CAM[6], u); const k = Math.sin(u * Math.PI); w.cam[2] = CAM[5][2] * Math.pow(CAM[6][2] / CAM[5][2], u); w.cam[1] += k * 8; w.cam[0] += k * 22; w.cam[4] += k * 10; w.cam[5] += k * 5; w.line = Math.round(240 + 60 * easeInOut(q, 3)); w.az = mix(a.az, b.az, u); w.el = mix(a.el, b.el, u); w.cx = mix(a.cx, b.cx, u); w.cz = mix(a.cz, b.cz, u); w.wide = mix(a.wide, 1, u); w.shade = mix(a.shade, b.shade, u); w.cam[7] += k * .55; w.grow = a.grow.map((h, i) => i === 5 ? mix(h, 600 * UNIT, u) : h * (1 - smoother(span(q, .1, .5)))); const m = smoother(span(q, .34, 1)); w.melt = m; w.tilt = b.tilt * m; w.sh = b.sh * m; setCam(w.cam); lens(); F6(OUT, S); for (let i = SOL; i < N; i++) OUT[i * 14 + 13] *= smooth(span(q, .42 + R2[i] * .3, .55 + R2[i] * .4)); caretAt(OUT, lerpA(rect5(S), rect6(S), smoother(span(q, .15, .8)))); return w;
  },
  6(q, S) { // the tower falls over and lies there as lines of text
    const a = WORLD[6](S), w = { ...a }; const f = easeIn(span(q, .04, .46), 2.4); w.fall = f * Math.PI / 2; w.tilt = a.tilt * (1 - f); w.melt = 1; const u = smoother(span(q, .02, .52)); const MIDC = [92, 26, 150, 0, 0, 0, 46, .1]; w.cam = q < .52 ? lerpA(CAM[6], MIDC, u) : lerpA(MIDC, CAM[7], smoother(span(q, .52, .9))); w.line = Math.round(300 + 60 * easeInOut(q, 3)); w.sh = a.sh * (1 - span(q, .4, .55)); w.del = q > .47 && q < .64 ? span(q, .47, .64) * 1.45 : -1; w.delDir = [-1, 0, .3]; if (q >= .64) { const b = WORLD[7](S); w.only = b.only; w.az = b.az; w.el = b.el; w.cx = b.cx; w.cz = b.cz; w.shade = b.shade; w.bars = b.bars.map((v, i) => v * smoother(span(q, .64 + i * .035, .88 + i * .035))); } const hit = q > .455 ? Math.exp(-(q - .455) * 26) * Math.sin((q - .455) * 150) : 0; w.cam = [...w.cam]; w.cam[1] += hit * 2.2; w.cam[5] += hit * .8; setCam(w.cam); lens(); F6(A, S); F7(B, S);
    // on the ground the tower is a long low band: every letter first lies there
    const up = 1 - f; for (let i = SOL; i < N; i++) { const k = i * 14, y = R2[i] * 118; const x = X5 - 6 - y, yy = 1 + R3[i] * 11; if (q > .455) { put(A, i, B[k + 3], x, yy, 5, 1.6, 0, 0, 0, 1.6, 0, INK, 1); } }
    if (q > .455) for (let i = HEAD; i < N; i++) B[i * 14 + 13] = 1 - smooth(span(q, .80 + R1[i] * .06, .9 + R1[i] * .08));
    blend(OUT, A, B, i => q <= .455 ? 0 : i === 0 ? 1 : i < SOL ? smooth(span(q, .9, 1)) : smoother(span(q, .47 + R2[i] * .14, .84 + R2[i] * .15)), 14, .9, 12); if (q > 0 && q < 1) caretAt(OUT, lerpA(rect6(S), rect7(S), smoother(span(q, .30, .95))), 1); return w;
  },
  7(q, S) { // the lines stand up as a hundred bars, and the light goes out
    const b = WORLD[8](S), w = { ...b, foot: span(q, .7, 1) }; const u = smoother(span(q, .08, .85)); w.cam = lerpA(CAM[7], CAM[8], u); if (q < .30) { const a = WORLD[7](S); w.only = a.only; w.az = a.az; w.el = a.el; w.cx = a.cx; w.cz = a.cz; w.shadow = 1; w.shade = a.shade; w.bars = a.bars.map((v, i) => v * (1 - smoother(span(q, .02 + i * .02, .2 + i * .02)))); } w.line = Math.round(360 + 60 * easeInOut(q, 3)); w.night = easeInOut(span(q, .22, .70), 2) * 1.0; setCam(w.cam); lens(); F7(A, S, 1); const b8 = keep(8, S);
    blend(OUT, A, b8, i => i < SOL ? smooth(span(q, 0, .2)) : smoother(span(q, R1[i] * .22, .42 + R1[i] * .28)), 9, .7, 14); const V = cam.matrixWorldInverse.elements, P0 = cam.projectionMatrix.elements[0]; for (let i = SOL; i < N; i++) { const o = i * 14, p = span(q, R1[i] * .22, .42 + R1[i] * .28); OUT[o + 13] = p >= 1 ? 0 : A[o + 13] * smooth(span(q, .02, .10)) * (1 - smooth(span(p, .88, 1))); if (OUT[o + 13] <= 0) continue; const cz = V[2] * OUT[o] + V[6] * OUT[o + 1] + V[10] * OUT[o + 2] + V[14], px = 640 - (V[0] * OUT[o] + V[4] * OUT[o + 1] + V[8] * OUT[o + 2] + V[12]) * P0 / cz * 640; const dark = 1 - px / 1280 < w.night * 1.1 - .05; if (dark) { OUT[o + 10] = PAPER[0]; OUT[o + 11] = PAPER[1]; OUT[o + 12] = PAPER[2]; } }
    for (let i = 0; i < 100; i++) city.rise.array[i] = backOut(span(q, .34 + R1[i] * .24, .62 + R1[i] * .24), 1.2); city.rise.needsUpdate = true; w.riseSet = true; { const h = fieldAt(HERO8), bx8 = boxOf(h[0], 0, h[1] + 1.7, 2, FH), a = [X7 + 119 * P7 + 9, ROWS7[3][2] - 6.6 * P7 / 2 + 2, 8, 6.6 * P7 + 8]; if (S.user.guess) a[0] = X7 + S.user.gv * P7; if (q > 0) caretAt(OUT, lerpA(a, bx8, smoother(span(q, .05, .70))), 1 - smooth(span(q, .72, .78))); }
    lights(S, 1, (i, n, v) => v * smooth(span(q, .70 + (n % 7) * .035, .74 + (n % 7) * .035))); return w;
  },
  8(q, S) { // one bar stays, and the paper comes back
    const a = WORLD[8](S), w = { ...a, foot: 1 - smooth(span(q, 0, .2)) }; const h = fieldAt(HERO8), u = easeInOut(span(q, .06, .60), 2.4); const NEAR = [h[0] + 1.2, 7, h[1] + 24, 0, 0, 0, 50, .05]; w.cam = lerpA(CAM[8], NEAR, u); w.line = Math.round(420 + 60 * easeInOut(q, 3)); lights(S, 1, (i, n, v) => n === 0 ? 1 : v * (1 - smooth(span(q, .02 + ((n * 7) % 48) / 48 * .26, .08 + ((n * 7) % 48) / 48 * .26)))); w.lights = true; for (let i = 0; i < 100; i++) city.rise.array[i] = i === HERO8 ? 1 : 1 - easeIn(span(q, .10 + R1[i] * .22, .26 + R1[i] * .26), 2); city.rise.needsUpdate = true; w.riseSet = true;
    w.night = 1 - easeInOut(span(q, .40, .74), 2); w.solid = q < .80; w.del = q > .40 ? span(q, .44, .76) * 1.35 : -1; w.delDir = [1, 0, .2]; w.keep = 1; setCam(w.cam); lens(); hideFrom(OUT, 0);
    const p0 = toPx(h[0] - 1, 0, h[1] + 1.7), p1 = toPx(h[0], FH, h[1] + 1.7), pw = toPx(h[0] + 1, 0, h[1] + 1.7)[0] - p0[0]; if (q > .44) { const k = smoother(span(q, .52, .80)); scr(OUT, 0, L.solid, mix((p0[0] + p0[0] + pw) / 2, q9[0], k), mix((p0[1] + p1[1]) / 2, q9[1], k), mix(pw, 13, k), mix(p0[1] - p1[1], 88, k), BLUE, smooth(span(q, .44, .52))); if (q > .52) w.solid = false; F9(B, S); OUT[13] = mix(OUT[13], B[13], span(q, .92, 1)); fig9(OUT, S, span(q, .60, 1), mix((p0[0] + p0[0] + pw) / 2, q9[0], k), mix((p0[1] + p1[1]) / 2, q9[1], k)); }
    return w;
  }
};

/* ---------- text on the page ---------- */
const TX = []; // per scene: { els: [{n, chars, a, b, big}] }
function texts() {
  $$('section').forEach(sec => { sec.id = 's' + sec.dataset.scene; const n = +sec.dataset.scene; TX[n] = [...sec.querySelectorAll('[data-t]')].map(el => { const [a, b] = el.dataset.t.split(',').map(Number); return { el, chars: el.dataset.whole !== undefined ? null : split(el), a, b, last: -2 }; }); });
}
/** v: 0 = not written yet, 1 = stands ; out = it is being taken away */
function write(n, v, out) {
  for (const t of TX[n] || []) {
    const k = out ? span(v, 0, .8) : span(v, t.a, t.b);
    if (!t.chars) { const o = k >= 1 ? 1 : k <= 0 ? 0 : k; if (o !== t.last) { t.last = o; t.el.style.opacity = o; } continue; }
    const N = t.chars.length, m = Math.round(k * N); if (m === t.last) continue; for (let i = 0; i < N; i++) { const on = i < m; if (t.last < 0 || (i < t.last) !== on) t.chars[i].style.opacity = on ? 1 : 0; } t.last = m;
  }
}
const WIN = { 2: [.8, 1], 3: [.72, 1], 4: [.66, 1], 5: [.6, 1], 6: [.62, 1], 7: [.62, 1], 8: [.74, 1], 9: [.70, 1] };

/* ---------- opening ---------- */
const T0 = 4.98; // the first letter of the new name
function opening(S) {
  const t = S.t, w = WORLD[1](S); const tilt = smoother(span(t, 2.2, 4.1)); w.cam = lerpA(TOP, CAM[1], tilt); w.lit = t < S.dur ? 1 : w.lit;
  w.top = 1 - smooth(span(t, 2.55, 3.15)); w.rise = smooth(span(t, 2.25, 3.7)); w.name = t < 4.5 ? Math.max(0, easeOut(span(t, 2.25, 3.5))) : t < 5 ? 1 - 2 * easeIn(span(t, 4.5, 5), 2.4) : -1; w.tower = easeOut(span(t, 2.35, 3.9), 4); w.sel = t < 5 ? easeInOut(span(t, 3.85, 4.38), 2) : 0; const sk = span(t, 4.66, 6.3); w.shock = sk > 0 && sk < 1 ? sk : -1;
  const k = t < .55 ? 0 : t < 1.2 ? Math.floor(span(t, .55, 1.2) * 24) : 24 + easeIn(span(t, 1.2, 1.55), 2) * 150, z = mix(8, 1, easeInOut(span(t, 1.12, 1.72), 3)); w.type = 5 + k; w.row = t < 1.25 ? -1 : easeIn(span(t, 1.25, 1.95), 1.7) * 68; w.zoom = z < 1.001 ? 1 : z; const f = (8 - w.zoom) / 7; w.off = [mix(-232, 0, f), mix(112, 0, f)]; w.flat = t < 2.7 ? 1.001 * (1 - smooth(span(t, 2.26, 2.66))) : 0; w.caret = [5 + k, 0, .16, t < 1.3 && !(t < .5 && t % .28 > .17) ? 1 : 0]; w.gut = t < .55 ? 0 : 1; w.black = mix(-9, 72, easeIn(span(t, 1.78, 2.24), 1.6));
  if (t < 2.05) w.solid = false;
  if (t > T0 && t < 6) { const a = (t - T0) % .055, i = Math.floor((t - T0) / .055); if (i < 11) { w.cam = [...w.cam]; w.cam[1] += Math.sin(a * 90) * Math.exp(-a * 30) * .5; } }
  setCam(w.cam); lens(); hideFrom(OUT, 0); w.letters = 0;
  if (t > 4.6) { // what was written there flies up as loose letters
    const n = 420; w.letters = HEAD + n; if (t < 6.45) for (let i = HEAD; i < HEAD + n; i++) { const d = 4.62 + (1 - R3[i]) * .14, a = t - d; if (a <= 0) continue; const x0 = 14 + R1[i] * 134, z0 = 41 + R2[i] * 32, v = 74 + 116 * R3[i], y = -2 + v * a - 112 * a * a; if (y < -2) continue; const s = 1.8 + 5.5 * R2[i] * R2[i], r = (R1[i] * 9 + a * (R2[i] - .5) * 9), cs = Math.cos(r) * s, sn = Math.sin(r) * s; put(OUT, i, L.id('cursor01{}=>;가'[i % 14]), x0 + (R2[i] - .5) * 26 * a, y, z0 + (R1[i] - .3) * 12 * a, cs, sn, 0, -sn, cs, 0, BLUE, 1); }
    // the tower is a caret: it types the new name across the whole sky, then the name steps back to its place
    for (let j = 0; j < nmB.length; j++) { const p = nmB[j], q = nmS[j], a = t - T0 - (j + (j > 3 ? 1 : 0)) * .055; if (a < 0) continue; const h = smoother(span(t, 5.90 + (8 - j) * .012, 6.30 + (8 - j) * .012)), s = mix(p.s * (1 + .5 * Math.pow(1 - span(a, 0, .16), 3)), q.s, h), cl = [0, 1, 2].map(c => mix(INK[c], BLUE[c], h)); scr(OUT, SOL + 6 + j, p.g, mix(p.x, q.x, h), mix(p.y, q.y, h) - 46 * h * (1 - h), s, s, cl, 1); }
    const o = span(t, 6.36, 6.52), m = Math.round(o * 6); for (let j = 0; j < m; j++) { const q = nmO[j]; scr(OUT, SOL + j, q.g, q.x, q.y, q.s, q.s, MID, 1); } const x1 = mix(797, nmO.end + 4, easeOut(span(t, 6.56, 6.74), 3)); if (x1 > 798) scr(OUT, 1, L.solid, (797 + x1) / 2, 161, x1 - 797, 4, DEL, 1);
  }
  return w;
}

/* ---------- draw ---------- */
function draw(S) {
  show(S); const from = S.from, to = S.scene; let w; S.pick9 = S.user.pick ?? 0; S.pickW = to === 2 && S.settled ? overWord(S) : -1; let count = N;
  if (S.intro && !S.settled) { w = opening(S); count = w.letters; write(1, span(S.t, 6.18, 7)); }
  else if (S.settled || !from) { w = WORLD[to](S); setCam(w.cam); lens(); if (to === 5) { hideFrom(OUT, 0); caretAt(OUT, rect5(S)); count = 1; } else if (LETTERS(to)) { F[to](OUT, S); if (to === 9) count = HEAD + n9; } else if (to === 1) { F1(OUT); count = HEAD; } else count = 0; write(to, 1); }
  else if (Math.abs(from - to) === 1) { const lo = Math.min(from, to), q = to > from ? S.p : 1 - S.p; w = X[lo](q, S); write(lo, 1 - span(q, 0, .16), true); write(lo + 1, span(q, ...WIN[lo + 1])); }
  else { const q = S.p, hf = q < .5, n = hf ? from : to; w = WORLD[n](S); w.line = Math.round(mix(from - 1, to - 1, smoother(q)) * 60); setCam(w.cam); lens(); F[n](OUT, S); if (hf) { w.del = q <= 0 ? -1 : q * 2 * 1.35; } else w.add = q >= 1 ? 9 : (q - .5) * 2 * 1.35; for (let i = 0; i < N; i++) { const k = i * 14; OUT[k + 13] *= hf ? 1 - smooth(span(q, R1[i] * .3, .15 + R1[i] * .35)) : smooth(span(q, .5 + R1[i] * .3, .65 + R1[i] * .35)); if (n === 5 || n === 8) OUT[k + 13] = 0; } write(from, 1 - span(q, 0, .2), true); write(to, span(q, .72, 1)); }
  if (to === 8 && S.settled || (Math.abs(from - to) > 1 && !S.settled && w.night)) lights(S); if (!w.riseSet && city.rise.array[0] !== 1) { city.rise.array.fill(1); city.rise.needsUpdate = true; }
  if (!w.riseSet) { let f = false; for (let i = 0; i < 100; i++) if (city.rise.array[i] !== 1) { city.rise.array[i] = 1; f = true; } if (f) city.rise.needsUpdate = true; }
  // hand it to the shaders
  U.uEye.value.copy(cam.position); U.uTop.value = w.top; U.uRise.value = w.rise; U.uName.value = w.name; U.uSel.value = w.sel; U.uShock.value = w.shock; U.uGone.value = w.gone; U.uTower.value = w.only.includes('tower') ? w.tower : 0; U.uLit.value = w.lit; U.uShadow.value = w.shadow; U.uTime.value = S.time % 1000; U.uFog.value.set(w.fog[0], w.fog[1]); U.uGrow.value = w.grow; U.uBars.value = w.bars; U.uWide.value = w.wide; U.uShade.value = w.shade; U.uFoot.value = w.foot; U.uTilt.value = w.tilt; U.uMelt.value = w.melt; U.uFall.value = w.fall; U.uPit.value = w.only.includes('pit') ? 1 : 0;
  const v = c; v.uDel.value = w.del; v.uDelDir.value.set(...w.delDir); v.uAdd.value = w.add; v.uAddDir.value.set(...w.addDir); v.uKeep.value = w.keep; v.uNight.value = w.night; v.uFlat.value = w.flat; v.uZoom.value = w.zoom; v.uOff.value.set(...w.off); v.uType.value = w.type; v.uRow.value = w.row; v.uCaret.value.set(...w.caret); v.uLine.value = w.line; v.uGut.value = w.gut; v.uBlack.value = w.black; v.uGhost.value.set(...w.ghost);
  aim(w.az, w.el); city.only(...w.only); if (w.solid && w.shadow > 0) city.light(gl, sun, w.cx, w.cz); else U.uSun.value.copy(sun).normalize();
  asc.render(city.scene, cam, w.solid); if (count > HEAD) { L.data.set(OUT.subarray(HEAD * 14, count * 14)); L.data.set(OUT.subarray(0, HEAD * 14), (count - HEAD) * 14); } else L.data.set(OUT.subarray(0, count * 14)); L.uni.uSh.value = w.sh; L.uni.uL.value.copy(sun).normalize(); L.render(gl, cam, count); ui(S);
}
function overWord(S) { if (Math.abs(S.px) + Math.abs(S.py) < .004 && !S.moved) return -1; return s2.words.findIndex(q => S.x > q.x && S.x < q.x + q.w && Math.abs(S.y - q.y) < 62); }

/* ---------- things to touch ---------- */
const set = (el, k, v) => { if (el && el['__' + k] !== v) { el['__' + k] = v; if (k === 'text') el.textContent = v; else el.style[k] = v; } };
const GLOSS = ['우리의', '사명은', '~이다', '~하는 것', '자동화하다', '코딩을'];
let drag = null;
const TRK = { 6: { x: 72, w: 300, y: 558 } };
const mX = m => 640 + (m * MONTH - CAM[5][0]) / CAM[5][2] * 360 / Math.tan(12 * D2R);
function wire(S) {
  $$('[data-act]').forEach(el => el.addEventListener('pointerdown', ev => {
    const [k, v] = el.dataset.act.split(':'), u = S.user; ev.stopPropagation();
    if (k === 'era' && u.era !== +v) { u.eraWas = eraK(S); u.era = +v; u.eraAt = S.time; }
    if (k === 'sure' && u.sure !== +v) { u.sure = +v; u.sureAt = S.time; }
    if (k === 'pick' && u.pick !== +v) { u.pickWas = u.pick; u.pick = +v; u.pickAt = S.time; }
    if (k === 'guess') { u.guess = u.guess === 1 ? 2 : 1; u.gAt = S.time; }
    S.touch();
  }));
  window.addEventListener('pointerdown', () => { if (S.scene === 5 && S.y > 560 && S.y < 655) drag = 'when'; else if (S.scene === 6 && Math.abs(S.y - TRK[6].y) < 40 && S.x < 420) drag = 'load'; else if (S.scene === 7 && S.user.guess === 1 && S.y > 490 && S.y < 620) drag = 'gv'; move(S); });
  window.addEventListener('pointermove', () => { S.moved = true; move(S); }); window.addEventListener('pointerup', () => { drag = null; });
}
function move(S) { if (!drag) return; const u = S.user; if (drag === 'when') u.when = clamp((S.x - mX(0)) / (mX(1) - mX(0)), 0, 14); if (drag === 'load') u.load = clamp((S.x - TRK[6].x) / TRK[6].w); if (drag === 'gv') u.gv = Math.round(clamp((S.x - X7) / P7, 40, 122)); S.touch(); }
function ui(S) {
  const on = n => S.scene === n || S.from === n, u = S.user;
  if (on(2)) { set($('#k2 span') ? $('#k2') : null, 'opacity', S.pickW >= 0 ? '0' : '1'); const g = $('#g2'); set(g, 'opacity', S.pickW >= 0 ? '1' : '0'); if (S.pickW >= 0) { set(g, 'text', GLOSS[S.pickW]); set(g, 'transform', `translateX(${s2.words[S.pickW].x.toFixed(0)}px)`); } }
  if (on(4)) { const k = eraK(S); $$('#s4 .era').forEach((el, i) => set(el, 'color', Math.abs(u.era - i - 1) < .5 ? '#1F3DFF' : '#15161A')); set($('#p4'), 'opacity', smooth(clamp(k - 2) * 2 - 1).toFixed(3)); }
  if (on(5)) { const w = u.when; $$('#s5 [data-m]').forEach(el => set(el, 'opacity', w >= +el.dataset.m - .02 ? '1' : '0')); set($('#hd5'), 'transform', `translateX(${mX(w).toFixed(1)}px)`); const y = 2025 + Math.floor((5 + Math.round(w)) / 12), mo = (5 + Math.round(w)) % 12 + 1; set($('#d5'), 'text', `${y}-${String(mo).padStart(2, '0')}`); }
  if (on(7)) { const h = g7(S), G = u.guess; set($('#r7'), 'opacity', (1 - h.hide).toFixed(3)); set($('#l73'), 'text', G === 1 ? '실제 ?' : '실제 19% 느려졌다'); set($('#b7'), 'text', G === 1 ? '실제 결과 열기' : G === 2 ? '다시 가리고 맞히기' : '실제를 가리고 맞혀 보기'); const v = u.gv, d = 100 - v; set($('#g7'), 'text', G === 0 ? '' : G === 1 ? `파란 막대를 끌어 보세요. 내 예상은 ${v}칸, ${d === 0 ? '그대로' : Math.abs(d) + '% ' + (d > 0 ? '빨라짐' : '느려짐')}` : `내 예상 ${v}칸, 실제 119칸. 차이는 ${Math.abs(119 - v)}칸`); }
  if (on(8)) { const k = sureK(S), n = Math.round(mix(7, 48, k)); set($('#v8'), 'text', String(n)); set($('#y8'), 'visibility', n === 7 ? '' : 'hidden'); $$('#s8 .sw').forEach((el, i) => set(el, 'opacity', (u.sure ? 1 : 0) === i ? '1' : '.5')); }
  if (on(9)) $$('#s9 .ch').forEach((el, i) => { set(el, 'color', u.pick === i ? '#F3F1EB' : '#15161A'); set(el, 'background', u.pick === i ? '#1F3DFF' : 'transparent'); set(el.querySelector('small'), 'opacity', u.pick === i ? '1' : '0'); });
}

createStage({
  slug: 'cursor', total: 9, intro: 7, enter: { 2: 2.8, 3: 2.8, 4: 2.8, 5: 2.6, 6: 2.4, 7: 2.8, 8: 2.6, 9: 2.6, default: 2.4 },
  user: { era: 3, when: 14, load: .62, sure: 0, pick: 0, guess: 0, gv: 76 },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    page = makePage(); const K_ = S.page || 0; /* the page of slide K on a Mac plays only the turn K-1 > K and scene K */ asc = new Ascii(gl, page, K_ !== 3 && K_ !== 4, K_ <= 3); city = new City(page, K_ <= 2); L = new Letters(N, CHARS + ' cursor01{}=>;가', 'Title'); c = asc.cMat.uniforms; cam = new THREE.PerspectiveCamera(55, 16 / 9, 1, 1500); L.uni.uShC.value.setRGB(...INK);
    A = mk(); B = mk(); OUT = mk(); layouts(S.page); show = sceneBlocks($('#stage')); texts(); wire(S);
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); asc.resize(S.res); } },
  draw
});
