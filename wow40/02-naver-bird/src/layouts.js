/* The shapes the flock sits down in. Each returns two arrays (4 numbers per bird): place + kind, size + extras.
 * Stage pixels, x right, y up, y = 0 is the horizon. The first 160 birds are the ones with real feathers. */
import { seeded } from './stage.js';
import { SIDE } from './birds.js';
const N = SIDE * SIDE;
export const D = 1250;                                   // eye distance at which 1 unit = 1 stage pixel
export const HERO = 160;
export const CLOCK = [-318, 270, 186];
export const COLS = [{ n: 34, x: 168, name: '버드' }, { n: 114, x: 292, name: '에이닷올' }, { n: 141, x: 416, name: '뮤즈' }, { n: 268, x: 540, name: '피클' }];
/** ink of a text as a grid (1 cell = q px), the strokes made fatter by `fat` px */
export function ink(text, { size, fat = 0, w = 1280, h = 720, q = 2, cx = 0, base = 0, spacing = 0, sx = 1, sy = 1, cut = 0 }) {
  const c = document.createElement('canvas'); c.width = w / q; c.height = h / q; const g = c.getContext('2d', { willReadFrequently: true });
  g.scale(1 / q, 1 / q); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = fat; g.lineJoin = g.lineCap = 'round'; g.font = `400 ${size}px Title`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  g.translate(w / 2 + cx, h - base); g.scale(sx, sy); const say = () => { g.fillText(text, 0, 0); if (fat) g.strokeText(text, 0, 0); };
  if (!cut) say(); else { // the letter 넓: its lower right part (ㅂ) stands a little apart from ㄹ, or a thick stroke makes one lump of the two
    const x0 = -g.measureText(text).width / 2, P = new Path2D(), L = new Path2D(), k = size / 556, X = v => x0 + v * k, Y = v => v * k; // glyph units: right of the pen, above the base line
    P.moveTo(X(259), Y(-147)); P.lineTo(X(259), Y(-75)); P.lineTo(X(302), Y(-75)); P.lineTo(X(302), Y(95)); P.lineTo(X(510), Y(95)); P.lineTo(X(510), Y(-147)); P.closePath();
    L.addPath(P); L.rect(-3000, -3000, 6000, 6000); g.textAlign = 'left'; const at = d => { g.fillText(text, x0 + d, 0); g.strokeText(text, x0 + d, 0); };
    g.save(); g.clip(L, 'evenodd'); at(0); g.fillStyle = '#000'; g.fillRect(X(291), Y(-74), 14 * k, 170 * k); g.restore(); g.save(); g.translate(cut, 0); g.clip(P); g.fillStyle = '#fff'; at(0); g.restore();
  }
  const d = g.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] > 110 ? 1 : 0;
  return { a, w: c.width, h: c.height, q, has(x, y) { const i = Math.floor((x + w / 2) / q), j = Math.floor((h - y) / q); return i >= 0 && j >= 0 && i < c.width && j < c.height ? a[j * c.width + i] : 0; } }; // x from the centre, y from the bottom
}
export function cells(m) { const out = []; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.a[j * m.w + i]) out.push((i + .5) * m.q - m.w * m.q / 2, (m.h - j - .5) * m.q); return out; }

/** One cloud, two words: from the front it reads A, from the left side B. Both views are true perspective. */
function twoFaced(A, B, n, rnd) {
  const pa = cells(A), pb = cells(B), rows = M => { const r = Array.from({ length: M.h }, () => []); for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) if (M.a[j * M.w + i]) r[j].push((i + .5) * M.q - M.w * M.q / 2); return r; }, ra = rows(A), rb = rows(B);
  const G = 8, gw = 1280 / G, ca = new Uint16Array(gw * 100), cb = new Uint16Array(gw * 100), cell = (u, v) => Math.floor((u + 640) / G) + gw * Math.floor(v / G), out = new Float32Array(n * 3); let k = 0, miss = 0;
  while (k < n && miss < n * 3) {
    const front = rnd() < .5, src = front ? pa : pb, other = front ? rb : ra, OM = front ? B : A, oc = front ? cb : ca, i = Math.floor(rnd() * src.length / 2) * 2, u = src[i] + rnd() * 2 - 1, v = src[i + 1] + rnd() * 2 - 1; let best = 1e9, bx = 0, by = 0, bz = 0, bu = 0, bv = 0;
    for (let c = 0; c < 9; c++) {
      const r = other[Math.min(OM.h - 1, Math.max(0, OM.h - 1 - Math.floor((v * (.62 + rnd() * .8)) / OM.q)))]; if (!r || !r.length) continue; const o = r[Math.floor(rnd() * r.length)] + rnd() * 2 - 1;
      const uu = front ? u : o, up = front ? o : u, x = (uu - uu * up / D) / (1 + uu * up / D / D), z = up * (1 + x / D); let y, vo;
      if (front) { y = v * (D - z) / D; vo = y * D / (D + x); if (!B.has(up, vo)) continue; } else { y = v * (D + x) / D; vo = y * D / (D - z); if (!A.has(uu, vo)) continue; }
      const s = oc[cell(front ? up : uu, vo)]; if (s < best) { best = s; bx = x; by = y; bz = z; bu = front ? up : uu; bv = vo; }
    }
    if (best > 1e8) { miss++; continue; }
    ca[cell(front ? u : bu, front ? v : bv)]++; cb[cell(front ? bu : u, front ? bv : v)]++; out[k * 3] = bx; out[k * 3 + 1] = by; out[k * 3 + 2] = bz; k++;
  }
  return { p: out, n: k };
}
export function layout(n) {
  const a = new Float32Array(N * 4), e = new Float32Array(N * 4), rnd = seeded(40 + n * 17), R = (x, y) => x + (y - x) * rnd();
  const put = (i, x, y, z, k, s, f = 0, g = 0, h = 0) => { a.set([x, y, z, k], i * 4); e.set([s, f, g, h], i * 4); };
  if (n === 1) {
    const o = { size: 556, fat: 16, base: 72, spacing: -14 }, A = ink('깊게', { ...o, sx: 1.02 }), B = ink('넓게', { ...o, sx: 1.13, spacing: -6, cut: 17 });
    const core = twoFaced(A, B, 46000, rnd); let i = HERO;
    for (let k = 0; k < core.n; k++, i++) { const j = rnd() < .07 ? 8 + 34 * rnd() * rnd() : Math.pow(rnd(), 2.4) * 8, t = rnd() * 6.283; put(i, core.p[k * 3] + Math.cos(t) * j, core.p[k * 3 + 1] + Math.sin(t) * j, core.p[k * 3 + 2] + Math.sin(t * 1.7) * j, 0, R(5, 8.5), R(1, 3)); }
    // the last upright stroke does not end: it goes on falling, through the horizon and out of the picture
    { let x0 = 1e9, x1 = -1e9; const c = cells(A); for (let q = 0; q < c.length; q += 2) if (c[q + 1] > 150 && c[q + 1] < 160 && c[q] > 380) { x0 = Math.min(x0, c[q]); x1 = Math.max(x1, c[q]); }
      const nf = 6500; for (let k = 0; k < nf && i < N; k++, i++) { const z = R(-330, 330) * rnd(), m = (D - z) / D, y = 300 + 190 * rnd(); put(i, (x0 + (x1 - x0) * (.08 + .84 * rnd())) * m, y * m, z, 1, R(5, 9), (y + 330 + 260 * rnd()) * m); } }
    for (; i < N; i++) { const far = rnd(); put(i, R(-2600, 2600), 60 + Math.pow(rnd(), 2) * 900, -R(1500, 5200), 2, far < .12 ? R(6, 10) : 0, R(20, 90)); }
    for (i = 0; i < HERO; i++) { const on = i < 26, s = i % 2 ? 1 : -1, z = R(300, 760), m = (D - z) / D; i < 4 ? put(i, ...[[-655, 428, 900, 2, 62, 8], [612, 560, 830, 2, 48, 9], [-600, 120, 700, 2, 24, 16], [560, 130, 800, 2, 34, 20]][i].map((q, j) => j < 2 ? q * [350, 420, 550, 450][i] / 1250 : q)) : on ? put(i, s * R(455, 640) * m, R(70, 370) * m, z, 2, R(12, 22), R(14, 30)) : put(i, R(-560, 560), R(60, 560), R(-500, 200), 2, R(8, 13), 12); }
  } else if (n === 2) {
    for (let i = 0; i < N; i++) { const h = i < HERO; if (!h && rnd() < .1) { put(i, R(-3000, 3000), 100 + rnd() * rnd() * 1500, -R(2500, 9000), 1, R(8, 16), R(20, 200)); continue; } const w = (rnd() + rnd() - 1) * 1.25; put(i, h ? (i < 40 ? rnd() * .34 : rnd()) : rnd(), w, rnd() * 2 - 1, 0, h ? R(12, 17) : R(6, 11)); }
  } else if (n === 3) {
    for (let i = 0; i < N; i++) { const q = rnd(), g = () => rnd() + rnd() + rnd() - 1.5; if (i < HERO) { put(i, i < 130 ? rnd() : Math.pow(rnd(), 1.3), g() * 30, g() * 60, i < 130 ? 2 : 1, R(13, 19)); continue; }
      if (q < .1) put(i, rnd() * 6.2832, g() * 15, g() * 22, 0, R(5, 8.5)); else if (q < .2) put(i, Math.pow(rnd(), 1.4), g() * 26, g() * 40, 1, R(6, 9)); else if (q < .56) { const m = Math.pow(rnd(), 1.8), l = rnd() < .1 ? 1.7 : 1; put(i, m, g() * 19 * l, g() * 40 * l, 2, R(6, 10.5)); } else { const z = -R(3000, 9000); put(i, R(-4200, 4200), 40 + rnd() * rnd() * 90 * (1250 - z) / 1250, z, 3, q < .64 ? R(7, 15) : 0, R(20, 200)); } }
  } else if (n === 4) {
    for (let i = 0; i < N; i++) { const h = i < HERO; if (h && i < 5) { put(i, ...[[-560, 300, 700], [-300, 90, 640], [-820, 470, 420], [-700, 60, 520], [-420, 520, 300]][i], 1, [64, 40, 34, 30, 24][i]); continue; }
      const press = rnd() < .42, x = press ? -Math.pow(rnd(), 1.9) * 230 - 3 : -Math.pow(rnd(), .85) * 2100, z = R(-420, 420); // never higher than the names of the four places, never lower than the line: measured in the picture, not in the world
      const top = 322 + 26 * Math.sin(x * .006 + z * .004) + 16 * Math.sin(z * .013 + 1) - 70 * Math.max(0, -x / 2100), y = 12 + (top - 12) * Math.pow(rnd(), .85); put(i, x - (h ? 16 : 6), 40 + y * (1250 - z) / 1250, z, 0, h ? R(11, 16) : R(6, 11)); }
  } else if (n === 5) {
    const WC = 22, WN = 92, C = 2 * Math.PI * 520, wide = C / WC, side = wide / Math.sqrt(3); let i = 0; const da = 2 * Math.PI / WC;
    const cell = []; for (let r = 0; r < WN; r++) for (let c = 0; c < WC; c++) cell.push([r, c]);
    const res = (i, r, c, s) => put(i, (c + (r % 2) * .5) * da, 0, 0, 1, s, r, c, 0);
    // residents: the feathered ones are spread over the depth
    const order = cell.map((q, k) => [rnd(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); order.forEach(([r, c], k) => { if (i < N) res(i++, r, c, k < HERO ? 34 : R(27, 34)); });
    // three walls of every cell, each a row of birds
    const cx = (r, c) => (c + (r % 2) * .5) * da, E = [[-.5, .5, .0, 1], [.0, 1, .5, .5], [.5, .5, .5, -.5]]; let k = 0;
    while (i < N) { const [r, c] = cell[k % cell.length], w = k % 3, m = Math.floor(k / cell.length), u = ((m * .381966 + rnd() * .06) % 1), [x0, y0, x1, y1] = E[w]; const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; put(i++, cx(r, c) + x * da, y * side, R(-5, 5), 0, R(6, 9), r, c, Math.atan2(-(y1 - y0) * side, (x1 - x0) * wide)); k++; }
  } else if (n === 6) {
    for (let i = 0; i < N; i++) { const h = i < HERO, a = rnd() * 6.2832, r = 318 * Math.pow(rnd(), .56), z = (rnd() + rnd() - 1) * 230 * Math.sqrt(1 - r / 400); put(i, Math.cos(a) * r * 1.25, Math.sin(a) * r * .82, h ? z + 120 : z, 0, h ? R(11, 15) : R(5.5, 9)); }
  } else if (n === 7) {
    for (let i = 0; i < N; i++) { if (i < 34) put(i, -583 + i * 35.3 + R(-5, 5), 8.6, 0, 0, 35, rnd() < .62 ? 1 : -1); else if (i < 94) { const k = (i - 34) / 60, a = k * 6.2832; put(i, CLOCK[0] + Math.sin(a) * CLOCK[2], CLOCK[1] + Math.cos(a) * CLOCK[2], 0, 1, i % 5 === 4 ? 10 : 7, 0, k); } else put(i, R(-9000, 9000), R(300, 1500) + 300 * rnd(), -R(16000, 21000), 2, i % 3 ? 0 : R(14, 26), R(50, 500)); }
  } else if (n === 8) {
    const W = [-760, 28], gap = -268, H = 560; let i = 0; const cols = COLS; let q = 0; const small = [];
    cols.forEach((c, k) => { for (let m = 0; m < c.n; m++) small.push([c.x - 31.5 + (m % 8) * 9 + ((Math.floor(m / 8) % 2) * 3), 12 + Math.floor(m / 8) * 10.2, k]); });
    for (; i < N; i++) {
      if (i < HERO) { put(i, rnd(), rnd() * 2 - 1, rnd() * 2 - 1, 1, R(12, 20)); continue; }
      if (q < small.length) { const s = small[q++]; put(i, s[0], s[1], 60, 2, 6.2, s[2], s[2] === 0 ? 1 : 0); continue; }
      if (rnd() < .0045) { const t = rnd() * 6.283, r = 15 + 5 * rnd(); put(i, gap + 48 + Math.cos(t) * r, 276 + Math.sin(t) * r, 26, 0, R(4, 6), .8, .95); continue; }
      if (rnd() < .11) { put(i, rnd(), rnd() * 2 - 1, rnd() * 2 - 1, 1, R(5, 9)); continue; }
      // two leaves of a door: frame, panels, the gap between them
      const left = rnd() < .62, x0 = left ? W[0] : gap + 11, x1 = left ? gap - 11 : W[1]; let x = R(x0, x1), y = R(4, H); if (rnd() < .2) x = rnd() < .5 ? x0 + 16 * rnd() * rnd() : x1 - 16 * rnd() * rnd();
      const lw = x1 - x0, px = (x - x0) / lw, frame = Math.min(px, 1 - px) * lw < 44 || y < 52 || y > H - 48 || Math.abs(y - 250) < 26; put(i, x, y, frame ? R(-6, 10) : R(-42, -26), 0, R(6, 9.5), left ? .8 : -.8, frame ? -.11 : 0);
    }
  } else if (n === 9) {
    for (let i = 0; i < N; i++) { if (i >= HERO && i < HERO + 12000) put(i, (rnd() + rnd() + rnd() - 1.5) * 8, 0, R(-10, 10), i % 4, R(4, 7)); else put(i, R(-9000, 9000), R(200, 1300), -R(15000, 21000), 4, i % 3 ? 0 : R(14, 24), R(50, 500)); }
  } else { for (let i = 0; i < N; i++) put(i, R(-600, 600), R(0, 500), R(-300, 300), 2, 6, 10); }
  return [a, e];
}
