/* hand.js : brush writing. The shape of a letter is the true outline of Nanum Brush Script; its centre lines (.build/strokes.py)
 * are only the clock: every point of a letter knows how far along the writing it lies. So a word can be written, glow where the
 * brush has just been, and cool to ink, like a branch of the forest. */
import HAND from './hand.json';
const LIFT = .4, PAD = .1, FAT = 15; // FAT: the brush is pressed a little harder than in the font (1/1000 em)
/** how far one goes to write a letter (em), and where each of its strokes begins on that way */
const way = g => { if (g.len) return g; let d = 0, last = null; g.at = g.s.map(s => { if (last) d += Math.min(.6, Math.hypot(s[0] - last[0], s[1] - last[1]) / 1000) * LIFT; const from = d, D = [d]; for (let i = 3; i < s.length; i += 3) { d += Math.hypot(s[i] - s[i - 3], s[i + 1] - s[i - 2]) / 1000; D.push(d); } last = [s[s.length - 3], s[s.length - 2]]; return D; }); g.len = Math.max(d, .02); return g; };
const need = {}, here = new Set();                       // every letter of the deck with its largest size, and those that this page writes
/** a text that another page writes: its letters keep their places on the sheet, but get no clock */
export const wants = (text, size) => { for (const ch of text) if (ch !== ' ' && ch !== '\n') need[ch] = Math.max(need[ch] || 0, size); };
/** text -> { S: centre lines [ax,ay,az,ra,bx,by,bz,rb,da,db,jump,seed], G: letters [ch,x,y,size,d0,d1], len, w, end }. px of the 1280x720 picture, y down.
 *  o: size, x, y (top left of the em box), track (em), space (em), leading, jumps: keep the way through the air as a hair line, path: only its outlines are used, not the sheet */
export function write(text, o) {
  const k = o.size / 1000, S = [], G = [], x0 = o.x || 0; let x = x0, y = o.y || 0, d = 0, last = null, w = 0;
  for (const line of text.split('\n')) {
    x = x0;
    for (const ch of line) {
      if (ch === ' ') { x += o.size * (o.space ?? .2); continue; }
      const g = way(HAND[ch]); need[ch] = Math.max(need[ch] || 0, o.size); if (!o.path) here.add(ch);
      if (last) { const a = [x + g.s[0][0] * k, y + g.s[0][1] * k], L = Math.hypot(a[0] - last[0], a[1] - last[1]), c = Math.min(L, o.size * .6) * LIFT; if (o.jumps) air(S, last, a, d, c, o.size); d += c; }
      const d0 = d; g.s.forEach((s, j) => { const p = i => [x + s[i * 3] * k, y + s[i * 3 + 1] * k, s[i * 3 + 2] * k], D = g.at[j]; if (j && o.jumps) air(S, last, p(0), d0 + (g.at[j - 1].at(-1)) * o.size, (D[0] - g.at[j - 1].at(-1)) * o.size, o.size); for (let i = 1; i < D.length; i++) { const a = p(i - 1), b = p(i); S.push([a[0], a[1], 0, a[2], b[0], b[1], 0, b[2], d0 + D[i - 1] * o.size, d0 + D[i] * o.size, 0, (S.length * .618) % 1]); } last = p(D.length - 1); });
      d = d0 + g.len * o.size; G.push([ch, x, y, o.size, d0, d]); x += g.w * k + o.size * (o.track || 0); w = Math.max(w, x - x0);
    }
    y += o.size * (o.leading || 1);
  }
  return { S, G, w, len: d, end: last };
}
function air(S, a, b, d, c, size) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = 6, up = Math.min(L * .35, size * .3); if (L < size * .05) return; let q = a; for (let i = 1; i <= m; i++) { const u = i / m, r = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * up]; S.push([q[0], q[1], 0, .8, r[0], r[1], 0, .8, d + c * (i - 1) / m, d + c * u, 1, .4]); q = r; } }
/** the outline as a path, for other canvases */
export const outline = ch => HAND[ch].p;
/** where the ink of a text really is: [left, top, right, bottom] in px */
export function extent(G) { let b = [1e9, 1e9, -1e9, -1e9]; for (const [ch, x, y, s] of G) { const q = bounds(HAND[ch]), k = s / 1000; b = [Math.min(b[0], x + q[0] * k), Math.min(b[1], y + q[1] * k), Math.max(b[2], x + q[2] * k), Math.max(b[3], y + q[3] * k)]; } return b; }
function bounds(g) { if (g.b) return g.b; const n = g.p.match(/-?\d+/g).map(Number), b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n.length; i += 2) { b[0] = Math.min(b[0], n[i]); b[2] = Math.max(b[2], n[i]); b[1] = Math.min(b[1], n[i + 1]); b[3] = Math.max(b[3], n[i + 1]); } return g.b = b; }

/** 8 x 8 points of the clock: the letter starts at ox, oy and stands r large at qx, qy on the sheet. (A small function that is called often: the browser compiles it at once.) */
function square(T, M, u0, v0, u1, v1, ox, oy, qx, qy, r, len, seg, pick) {
  const cx = ox + (u0 * 4 + 16 - qx) / r, cy = oy + (v0 * 4 + 16 - qy) / r, ns = seg.length; let top = 1e9, np = 0;         // only the pieces that can be the nearest somewhere in the square
  for (let i = 0; i < ns; i += 14) { const x = cx - seg[i + 11], y = cy - seg[i + 12], d = Math.sqrt(x * x + y * y) + seg[i + 13]; if (d < top) top = d; } top += 8 * 1.4143 * 4 / r;
  for (let i = 0; i < ns; i += 14) { const x = cx - seg[i + 11], y = cy - seg[i + 12], d = top + seg[i + 13]; if (x * x + y * y <= d * d) pick[np++] = i; }
  for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) {
    const px = ox + (u * 4 + 2 - qx) / r, py = oy + (v * 4 + 2 - qy) / r; let best = 1e9, t = 0, off = 0, at = 0;
    for (let j = 0; j < np; j++) { const i = pick[j], ax = seg[i], ay = seg[i + 1], bx = seg[i + 2], by = seg[i + 3], l = seg[i + 4]; let h = l ? ((px - ax) * bx + (py - ay) * by) / l : 0; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - ax - bx * h, dy = py - ay - by * h, D = Math.sqrt(dx * dx + dy * dy), R = seg[i + 5] + seg[i + 6] * h, e = D - R;
      if (e < best) { best = e; at = i; t = seg[i + 7] + seg[i + 8] * h; off = D / (R > .008 ? R : .008) * (bx * dy - by * dx < 0 ? -1 : 1); } }
    const o = (v * M + u) * 4, along = (t - seg[at + 9]) / seg[at + 10], near = 1 - best / PAD; off = off < -1.4 ? -1 : off > 1.4 ? 1 : off / 1.4;
    T[o] = Math.round(t / len * 255); T[o + 1] = Math.round(255 * (near < 0 ? 0 : near > 1 ? 1 : near)); T[o + 2] = Math.round(127.5 + 127.5 * off); T[o + 3] = Math.round(255 * along);
  }
}
/** all letters that were asked for, on one sheet: shape (N x N, one channel) and clock (N/4 x N/4: time in the letter, nearness of ink) */
export function sheet(N = 2048) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), cells = {}; let scale = 1.4, list;
  for (; ; scale *= .94) { // letters are kept as fine as they are used
    let x = 0, y = 0, h = 0; list = Object.keys(need).map(ch => { const b = bounds(HAND[ch]), r = Math.max(96, Math.min(330, need[ch] * scale)), w = Math.ceil(((b[2] - b[0]) / 1000 + PAD * 2) * r / 4) * 4, hh = Math.ceil(((b[3] - b[1]) / 1000 + PAD * 2) * r / 4) * 4; return { ch, r, w, h: hh, b }; }).sort((a, b) => b.h - a.h);
    for (const q of list) { if (x + q.w > N) { x = 0; y += h; h = 0; } q.x = x; q.y = y; x += q.w; h = Math.max(h, q.h); } if (y + h <= N) break;
  }
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff'; const M = N / 4, T = new Uint8Array(M * M * 4); // r way, g nearness, b across the stroke, a along this one stroke
  for (const q of list) {
    const ox = q.b[0] / 1000 - PAD, oy = q.b[1] / 1000 - PAD; cells[q.ch] = { ...q, ox, oy }; const G = way(HAND[q.ch]); g.setTransform(q.r / 1000, 0, 0, q.r / 1000, q.x - ox * q.r, q.y - oy * q.r); { const P = new Path2D(G.p); g.fill(P); g.lineWidth = FAT; g.miterLimit = 5; g.strokeStyle = '#fff'; g.stroke(P); }
    if (!here.has(q.ch)) continue;                      // the shape of every letter, because it shines into its neighbours in the smaller copies of the sheet; the clock only where it is read
    // the pieces of the centre lines: start, way to the end, 1 / length squared, radius and its change, clock and its change, start and length of the whole stroke, middle, reach around it
    const parts = []; G.s.forEach((s, j) => { const D = G.at[j]; for (let i = 1; i < D.length; i++) { const a = (i - 1) * 3, ax = s[a] / 1000, ay = s[a + 1] / 1000, bx = s[a + 3] / 1000 - ax, by = s[a + 4] / 1000 - ay, l = bx * bx + by * by, r = s[a + 2] / 1000, R = s[a + 5] / 1000; parts.push(ax, ay, bx, by, l, r, R - r, D[i - 1], D[i] - D[i - 1], D[0], Math.max(D.at(-1) - D[0], .001), ax + bx / 2, ay + by / 2, Math.sqrt(l) / 2 + Math.max(r, R) + 1e-9); } });
    const seg = new Float64Array(parts), pick = new Int32Array(seg.length / 14), x0 = q.x / 4, y0 = q.y / 4, x1 = (q.x + q.w) / 4, y1 = (q.y + q.h) / 4;
    for (let v = y0; v < y1; v += 8) for (let u = x0; u < x1; u += 8) square(T, M, u, v, Math.min(x1, u + 8), Math.min(y1, v + 8), ox, oy, q.x, q.y, q.r, G.len, seg, pick);
  }
  return { canvas: c, clock: T, N, M, cells };
}
/** letters -> instances of 12 floats for the brush program. pos(x, y) = px -> world; k = world units per px */
export function letters(G, A, pos, k, d0 = 0, id = 0) { const o = []; for (const [ch, x, y, s, a, b] of G) { const c = A.cells[ch], p = pos(x + c.ox * s, y + c.oy * s); o.push([p[0], p[1], p[2], s * k / c.r, c.x / A.N, c.y / A.N, (c.x + c.w) / A.N, (c.y + c.h) / A.N, d0 + a * k, d0 + b * k, c.r, id + (x * .013) % 1]); } return o; }
