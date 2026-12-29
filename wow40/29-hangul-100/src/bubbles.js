/* bubbles.js : speech bubbles that hold nothing. Packed once with a fixed seed; the picture is a distance field. */
import { seeded, clamp } from './stage.js';
const big = { x: -176, y: 66, a: 352, b: 206, tx: -40, ty: -238 };
export const BUB = (() => {
  const r = seeded(41), out = [big], fits = (x, y, a, b, m) => out.every(o => { const dx = Math.abs(x - o.x) / (a + o.a + m), dy = Math.abs(y - o.y) / (b + o.b + m); return dx > 1 || dy > 1 || Math.pow(dx, 2.6) + Math.pow(dy, 2.6) > 1; });
  for (const [size, tries, m] of [[150, 260, 26], [104, 700, 24], [72, 1200, 20], [48, 2000, 16], [31, 2600, 13]]) for (let i = 0; i < tries; i++) {
    const a = size * (.85 + r() * .4), b = a * (.62 + r() * .22), x = (r() - .5) * 1440, y = (r() - .5) * 860 + 18;
    if (!fits(x, y, a, b * 1.18, m)) continue; const s = r() > .5 ? 1 : -1, t = a * (.25 + r() * .35) * s; out.push({ x, y, a, b, tx: x + t, ty: y - b * 1.3 });
  }
  return out;
})();
const N = 2.7, px = (o, x) => Math.pow(Math.abs(x - o.x) / o.a, N), py = (o, y) => Math.pow(Math.abs(y - o.y) / o.b, N);
const body = (o, s) => (1 - Math.pow(s, 1 / N)) * Math.min(o.a, o.b);
const tail = (o, x, y) => { const bx = o.x + (o.tx - o.x) * .42, by = o.y - o.b * .72, w = o.a * .2, t = clamp((y - o.ty) / (by - o.ty), 0, 1), cx = o.tx + (bx - o.tx) * t; return Math.min(w * t - Math.abs(x - cx), (y - o.ty) * .5, (o.y - y)); };
const dBub = (o, x, y) => Math.max(body(o, px(o, x) + py(o, y)), tail(o, x, y)); // rounded body and a tail
export const FW = 1536, FH = 896, STEP = 2;
/** one row of points against bubble number i: where it is deeper than what is there, it takes over. The fourth root is quick and never says less than body(): most points are out without the power */
const row = (best, id, k, o, i, P, x0, x1, y) => { const q = py(o, y), m = Math.min(o.a, o.b); for (let x = x0; x < x1; x++) { const s = P[x] + q, b = best[k + x]; let d = tail(o, (x + .5) * STEP - FW / 2, y); if (s < 1 || (1 - Math.sqrt(Math.sqrt(s))) * m + .001 > b) d = Math.max(d, body(o, s)); if (d > b) { best[k + x] = d; id[k + x] = i; } } };
const pairs = (f, best, id, R, half, k, e) => { for (; k < e; k++) { f[k * 2] = half(best[k]); f[k * 2 + 1] = R[best[k] > -90 ? id[k] : BUB.length]; } };
export function bubbleField(half) {
  const w = FW / STEP, h = FH / STEP, f = new Uint16Array(w * h * 2), id = new Uint8Array(w * h), best = new Float32Array(w * h).fill(-90), P = new Float64Array(w), R = Uint16Array.from([...BUB.map(o => Math.min(o.a, o.b)), 30], half); // R: the size of each bubble, 30 where there is none
  BUB.forEach((o, i) => { const m = 60, x0 = Math.max(0, Math.floor((o.x - o.a - m + FW / 2) / STEP)), x1 = Math.min(w, Math.ceil((o.x + o.a + m + FW / 2) / STEP)), y0 = Math.max(0, Math.floor((o.y - o.b * 1.5 - m + FH / 2) / STEP)), y1 = Math.min(h, Math.ceil((o.y + o.b + m + FH / 2) / STEP));
    for (let x = x0; x < x1; x++) P[x] = px(o, (x + .5) * STEP - FW / 2);
    for (let y = y0; y < y1; y++) row(best, id, y * w, o, i, P, x0, x1, (y + .5) * STEP - FH / 2); });
  for (let y = 0; y < h; y++) pairs(f, best, id, R, half, y * w, y * w + w);
  return { f, id, w, h };
}
export function hitBubble(x, y) { let b = -1, m = 0; BUB.forEach((o, i) => { const d = dBub(o, x, y); if (d > m) { m = d; b = i; } }); return b; }
