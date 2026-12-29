import { createStage, sceneBlocks, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, hash } from './stage.js';
import { makeGL, FULL } from './gl.js';
import * as X from './shaders.js';
import { inkCanvas, drawItems, mirror } from './ink.js';
import { WORDS, PLATE_NOTE } from './words.js';
import { sceneP, turn, opening, strokes, live, touch, press, DOOR } from './scenes.js';

const SHOW_DOM = false, N = 150000, TN = 7000, TOTAL = 9;
const cv = document.getElementById('gl'), root = document.getElementById('stage');
let vaE, G, gl, pr, tex = {}, light = null, va, vaT, pbuf, pva, texts = {}, said, blocks, liveC, liveG, liveT, liveKey = '';

/** px: how many stars stand where, seen from above; words: does this page show them as numbers and as a name (plate 6)? Without them the same stars stand in the same places, the random numbers of the words are only counted */
function makeStars(px, n, words) {
  const lv = [new Float64Array(n * n)]; for (let i = 0; i < n * n; i++) { const t = Math.min(px[i * 4 + 3] / 255, .985); lv[0][i] = t / (1 - t); } // the light, and its sums over 2 x 2, 4 x 4 ... cells
  for (let m = n; m > 1; m >>= 1) { const a = lv[lv.length - 1], h = m >> 1, b = new Float64Array(h * h); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) { const i = 2 * y * m + 2 * x; b[y * h + x] = a[i] + a[i + 1] + a[i + m] + a[i + m + 1]; } lv.push(b); }
  let sd = 1928; const r = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, skip = n => { sd = sd + Math.imul(n, 0x6D2B79F5) | 0; }; // the generator of stage.js, which can also leave numbers out
  const cell = [0, 0], find = () => { let x = 0, y = 0; for (let l = lv.length - 2, m = 2; l >= 0; l--, m *= 2) { const a = lv[l]; x *= 2; y *= 2; const i = y * m + x, up = a[i] + a[i + 1], dn = a[i + m] + a[i + m + 1]; let q = r() * (up + dn); if (q >= up) { q -= up; y++; } if (r() * (a[y * m + x] + a[y * m + x + 1]) >= a[y * m + x]) x++; } cell[0] = x; cell[1] = y; };
  const a = new Float32Array(N * 12), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());
  const nm = (words, name) => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; words(g); const d = g.getImageData(0, 0, 640, 360).data, q = []; let t = 0; for (let i = 0; i < 640 * 360; i++) { t += d[i * 4 + 3] / 255; q.push(t); } return k => { const v = k * t; let lo = 0, hi = q.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (q[m] < v) lo = m + 1; else hi = m; } return [((lo % 640) + r()) * 2, (Math.floor(lo / 640) + r()) * 2]; }; };
  const num = words && nm(g => { g.font = '400 222px Accent'; g.textBaseline = 'alphabetic'; g.letterSpacing = '-6px'; const c = (t, x) => g.fillText(t, x - g.measureText(t).width / 2, 224); c('67', 152); c('21', 490); });
  const name = words && nm(g => { g.font = '400 128px Accent'; g.textBaseline = 'alphabetic'; g.fillText('RUBIN', 640 / 2 - g.measureText('RUBIN').width / 2, 200); });
  for (let k = 0; k < N; k++) {
    const o = k * 12, bright = k < TN, u = bright ? .72 + .28 * r() : r(); let rr, th, z;
    if (k % 150000 >= N - 5200) { rr = -1; th = 0; z = 0; }
    else {
      find(); let x = ((cell[0] + r()) / n * 2 - 1) * 1.7, y = ((cell[1] + r()) / n * 2 - 1) * 1.7; if (k % 26 === 0 || (bright && k % 3 === 0)) { const q = Math.sqrt(r()) * 1.55, w = r() * 6.2832; x = q * Math.cos(w); y = q * Math.sin(w); }
      rr = Math.hypot(x, y) + 1e-4; th = Math.atan2(y, x); z = gauss() * (.011 + .10 * Math.exp(-rr / .10));
    }
    if (words) { const A = num(r()), B = name(r()); if (r() < .13) { const j = 6 + 30 * r(); A[0] += gauss() * j; A[1] += gauss() * j; B[0] += gauss() * j; B[1] += gauss() * j; } a[o + 8] = A[0]; a[o + 9] = A[1]; a[o + 10] = B[0]; a[o + 11] = B[1]; } else { skip(6); if (r() < .13) skip(9); }
    a[o] = rr; a[o + 1] = th; a[o + 2] = z; a[o + 3] = u; a[o + 4] = r(); a[o + 5] = r(); a[o + 6] = r(); a[o + 7] = r();
  }
  return a;
}
function starArrays(buf, inst) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); if (inst) gl.vertexAttribDivisor(i, 1); } return v; }

/* How the stars stand on each plate (shaders.js: WAY), and the programs for two neighbouring plates. A plate at rest borrows the programs of the turn that leads to it */
const MODE = [0, 0, 0, 0, 1, 0, 2, 3, 4, 5], pairs = {};
const starsOf = (a, b) => pairs['star' + a + b] ||= G.program(X.STAR_VS(a, b), X.STAR_FS), trailsOf = (a, b) => pairs['trail' + a + b] ||= G.program(X.TRAIL_VS(a, b), X.TRAIL_FS);

async function init(S) {
  const on = (...n) => !S.page || n.includes(S.page) || n.includes(S.page - 1); // the page of plate k in PowerPoint for Mac shows the turn from k - 1 and plate k: it makes only what these two show
  G = makeGL(cv); gl = G.gl;
  pr = { gal: G.program(FULL, X.BAKE_GALAXY.replace('uniform', 'uniform')), plate: G.program(FULL, X.BAKE_PLATE), glow: G.program(FULL, X.GLOW_FS), leaf: G.program(X.LEAF_VS, X.LEAF_FS), pencil: G.program(X.PENCIL_VS, X.PENCIL_FS), out: G.program(FULL, X.PLATE_FS) };
  vaE = gl.createVertexArray(); gl.disable(gl.BLEND);
  tex.gal = G.target(1536, 1536, { half: true, mip: true }); G.quad(pr.gal, { small: 0 }, tex.gal); gl.bindTexture(gl.TEXTURE_2D, tex.gal.tex); gl.generateMipmap(gl.TEXTURE_2D);
  const s = G.target(512, 512); G.quad(pr.gal, { small: 1 }, s); const px = new Uint8Array(512 * 512 * 4); gl.readPixels(0, 0, 512, 512, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.deleteFramebuffer(s.fb); gl.deleteTexture(s.tex);
  tex.plate = G.target(2048, 1152, { mip: true, wrap: 'mirror' }); G.quad(pr.plate, {}, tex.plate); gl.bindTexture(gl.TEXTURE_2D, tex.plate.tex); gl.generateMipmap(gl.TEXTURE_2D);
  const buf = gl.createBuffer(), data = makeStars(px, 512, on(6)); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); va = starArrays(buf, false); vaT = starArrays(buf, true);
  pbuf = gl.createBuffer(); pva = gl.createVertexArray(); gl.bindVertexArray(pva); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.bindVertexArray(null);
  tex.none = G.fromCanvas(Object.assign(document.createElement('canvas'), { width: 4, height: 4 }), null, true);
  said = document.createElement('p'); said.style.cssText = 'position:absolute;left:0;top:0;opacity:0;margin:0;font-size:20px;pointer-events:none'; root.appendChild(said);
  liveC = document.createElement('canvas'); liveC.width = 1920; liveC.height = 1080; liveG = liveC.getContext('2d', { alpha: false }); liveT = tex.none;
  for (let n = 1; n <= TOTAL; n++) if (WORDS[n] && on(n)) mirror(root, n, WORDS[n], SHOW_DOM); blocks = sceneBlocks(root);
}
const textOf = n => n ? texts[n] || (texts[n] = G.fromCanvas(inkCanvas(n === 'note' ? PLATE_NOTE : WORDS[n] || []), null, true)) : tex.none;

/* grease pencil: polylines -> triangles. A stroke: { p: [[x,y]...], w, k: 0 red / 1 silver, a, u: how much of it is drawn } */
let pen = new Float32Array(6 * 6 * 9000);
function penData(list) {
  let n = 0; const put = (x, y, s, h, k, a) => { pen[n++] = x; pen[n++] = y; pen[n++] = s * (h + 1); pen[n++] = h; pen[n++] = k; pen[n++] = a; };
  for (const q of list) {
    const u = q.u ?? 1, P = q.p; if (u <= 0 || (q.a ?? 1) <= 0.01) continue; const m = P.length - 1, end = u * m, h = q.w / 2; let pl = null;
    const at = i => { const j = Math.min(Math.floor(i), m - 1), f = i - j; return [mix(P[j][0], P[j + 1][0], f), mix(P[j][1], P[j + 1][1], f)]; };
    const nr = i => { const a = at(Math.max(0, i - .5)), b = at(Math.min(m, i + .5)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    for (let i = 0; ; i++) {
      const e = Math.min(i, end), c = at(e), v = nr(e), hw = h * (q.t ? .55 + .45 * Math.sin(Math.min(1, e / m) * 3.1) : 1), H = hw + 1, cur = [c[0] + v[0] * H, c[1] + v[1] * H, c[0] - v[0] * H, c[1] - v[1] * H, hw];
      if (pl) { if (n + 36 > pen.length) { const b = new Float32Array(pen.length * 2); b.set(pen); pen = b; } const k = q.k || 0, a = q.a ?? 1; put(pl[0], pl[1], 1, pl[4], k, a); put(pl[2], pl[3], -1, pl[4], k, a); put(cur[0], cur[1], 1, hw, k, a); put(cur[0], cur[1], 1, hw, k, a); put(pl[2], pl[3], -1, pl[4], k, a); put(cur[2], cur[3], -1, hw, k, a); }
      pl = cur; if (i >= end) break;
    }
  }
  return n;
}
function size(S) {
  const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  if (!light || light.w !== w) { if (light) { gl.deleteTexture(light.tex); gl.deleteFramebuffer(light.fb); } light = G.target(w, h, { half: true, mip: true, wrap: 'mirror' }); }
}
function drawAll(S) {
  size(S); if (S.active) touch(S); if (blocks) blocks(S);
  const P = S.intro && !S.settled ? opening(S) : S.settled || !S.from ? sceneP(S, S.scene) : S.scene > S.from ? turn(S, S.from, S.scene, S.p) : turn(S, S.scene, S.from, 1 - S.p);
  const lv = P.liveOf ? live(S, P.liveOf, P) : null, key = lv ? JSON.stringify(lv) : '';
  if (key && key !== liveKey) { liveKey = key; said.textContent = lv.map(i => [].concat(i.t).join(' ')).join('. '); liveG.globalCompositeOperation = 'source-over'; liveG.fillStyle = '#000'; liveG.fillRect(0, 0, 1920, 1080); liveG.globalCompositeOperation = 'lighten'; drawItems(liveG, lv); liveT = G.fromCanvas(liveC, liveT === tex.none ? null : liveT, true); }
  Object.assign(P, { res: S.res, uTime: S.time, tGal: tex.gal, tPlate: tex.plate, tLight: light, tA: textOf(P.textA), tB: textOf(P.textB), tLive: key ? liveT : tex.none, live: key ? P.live : 0 });
  gl.disable(gl.BLEND); G.quad(pr.glow, P, light);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const hi = S.from && !S.settled ? Math.max(S.from, S.scene) : Math.max(2, S.scene), a = MODE[hi - 1], b = MODE[hi], M = a === b || P.modeA !== P.modeB ? P : { ...P, morph: P.modeA === b ? 1 : 0 };
  G.use(starsOf(a, b), M); gl.bindVertexArray(va); gl.drawArrays(gl.POINTS, 0, N);
  if (P.trail[0] > 0 && P.trail[1] > 0) { G.use(trailsOf(a, b), M); gl.bindVertexArray(vaT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 20, P.trailN || TN); }
  const st = strokes(S, P), n = st.length ? penData(st) : 0;
  if (n) { G.use(pr.pencil, P); gl.bindVertexArray(pva); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, pen.subarray(0, n), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 6); }
  gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, light.tex); gl.generateMipmap(gl.TEXTURE_2D);
  G.quad(pr.out, P, null);
  if (P.leaf[0] > 0) { const f = P.leaf[1], w = DOOR.x1 - DOOR.x0, fx = 640 + (DOOR.x1 - w * Math.cos(f) - 640) / (1 - .35 * Math.sin(f)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindFramebuffer(gl.FRAMEBUFFER, null); G.use(pr.leaf, { leaf: P.leaf, leafR: [DOOR.x0, DOOR.y0, DOOR.x1, DOOR.y1], back: fx > DOOR.x1 ? 1 : 0, tPlate: tex.plate }); gl.bindVertexArray(vaE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
}
const stage = createStage({ slug: 'vera-rubin', total: TOTAL, intro: 7.0, res: 1.5, enter: { 2: 2.8, 3: 2.7, 4: 2.8, 5: 2.6, 6: 2.6, 7: 2.7, 8: 2.6, 9: 3.2, '2>1': 2.4, '3>2': 2.4, '4>3': 2.4, '5>4': 2.4, '6>5': 2.4, '7>6': 2.4, '8>7': 2.4, '9>8': 2.4, default: 2.4 }, user: {}, init, draw: drawAll });
window.addEventListener('pointerdown', () => press(stage), { passive: true });
