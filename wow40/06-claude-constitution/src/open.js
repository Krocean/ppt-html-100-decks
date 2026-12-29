// open.js : the first page. A forme of lead type falls on the sheet like a lid, opens like the cover of a book, and ivy grows out of the print.
import { THREE, V3, U, canvas, tex, distance, redTex } from './core.js';
import { sort, block, merge, wordPath } from './solids.js';
import { Vines } from './vines.js';
import { LETTER } from './texts.js';
import G1 from './g1.json';
export const EM = 452, HINGE = 424;
const adv = G1.glyphs.map(g => g.adv * EM), WID = adv.reduce((a, b) => a + b), X0 = -WID / 2 + 6;
export const R1 = { x: 0, y: 178, hw: 680, hh: 290 };
const GR = 44;
export function wordField() { // distance to the edge of the word, + inside, world units
  const k = 1.18, W = Math.round(R1.hw * 2 * k), H = Math.round(R1.hh * 2 * k), c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.setTransform(k, 0, 0, k, (R1.hw - R1.x) * k, (R1.y + R1.hh) * k); g.fillStyle = '#fff'; g.fill(wordPath(G1, EM, X0).path, 'nonzero');
  const f = distance(c, GR * k), at = (x, y) => { const u = (x - R1.x + R1.hw) * k, v = (R1.y + R1.hh - y) * k; if (u < 1 || v < 1 || u > W - 2 || v > H - 2) return -GR; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * W + i; return ((f[q] * (1 - a) + f[q + 1] * a) * (1 - b) + (f[q + W] * (1 - a) + f[q + W + 1] * a) * b - 128) / 127 * GR; };
  return { tex: redTex(f, W, H), at };
}
/** small print: columns of 480 every 520, lines every 12 */
export function printTex(k, x0, y1, w, h, blocked, seed, extra) {
  const c = canvas(w * k, h * k), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#fff'; g.font = '9.1px Text'; g.textBaseline = 'alphabetic';
  const words = LETTER.split(' ').filter(Boolean), ww = words.map(t => g.measureText(t).width), sp = 2.7; let i = seed;
  for (let col = 0; col < w / 520; col++) for (let l = 0; l < h / 12; l++) {
    const y = l * 12 + 9, wy = y1 - y + 4; let x = col * 520 + 20; const end = x + 480;
    while (x < end) { // next free run on this line
      const free = q => !blocked || (!blocked(x0 + q, wy) && !blocked(x0 + q, wy - 5) && !blocked(x0 + q, wy + 5)); while (x < end && !free(x)) x += 3; let e = x; while (e < end && free(e)) e += 4; if (e < end) e -= 6; if (e - x < 26) { x = Math.max(e, x + 4); continue; }
      const run = []; let sum = 0; while (sum + ww[i % words.length] + (run.length ? sp : 0) <= e - x) { sum += ww[i % words.length] + (run.length ? sp : 0); run.push(i % words.length); i++; } if (!run.length) { x = e + 4; continue; }
      const gap = run.length > 1 ? Math.min(sp + (e - x - sum) / (run.length - 1), 9) : sp; let q = x; run.forEach(n => { g.fillText(words[n], q, y); q += ww[n] + gap; }); x = e + 4; }
  }
  if (extra) extra(g); return tex(c, { wrap: !blocked });
}
/** the forme: three sorts and the furniture that locks them */
export function forme(solids) {
  const parts = []; let x = X0; const lead = i => solids.mat({ base: V3(.66, .625, .565).multiplyScalar(.93 + .06 * i), metal: 1, rough: .34, wet: 1, seed: i * 137.7 });
  G1.glyphs.forEach((g, i) => { const s = sort(G1, i, EM, { high: .62 }); s.geo.translate(x, -HINGE, [0, 1.5, -.8][i]); parts.push(solids.add(s.geo, lead(i))); x += adv[i]; });
  const y0 = -.17 * EM - HINGE, y1 = .87 * EM - HINGE, z0 = .19 * EM, z1 = .6 * EM, fur = [], wood = [];
  const L = X0, R = X0 + WID; for (const [a, b] of [[-64, 0], [-190, -66], [-420, -192]]) wood.push({ geo: block(L + a, y0 + 3, z0 + (a < -400 ? 14 : 0), L + b - 2, y1 - 3, z1, 5) }); for (const [a, b] of [[0, 64], [66, 190], [192, 420]]) wood.push({ geo: block(R + a + 2, y0 + 3, z0 + (b > 400 ? 14 : 0), R + b, y1 - 3, z1, 5) });
  for (let i = 0; i < 3; i++) fur.push({ geo: block(L - 420, y0 - 16 - i * 15, z0 - 18 + i * 9, R + 420, y0 - 2 - i * 15, z0 + 74 - i * 12, 3) });
  parts.push(solids.add(merge(wood), solids.mat({ base: V3(.20, .115, .06), metal: 0, rough: .6, wood: 1, seed: 40 }))); parts.push(solids.add(merge(fur), solids.mat({ base: V3(.5, .47, .42), metal: 1, rough: .5, seed: 11 })));
  const a = new THREE.Matrix4(), b = new THREE.Matrix4();
  return { set(phi, lift) { a.makeTranslation(0, HINGE, lift); b.makeRotationX(-phi); a.multiply(b); parts.forEach(p => p.set(a)); }, show(v) { parts.forEach(p => p.show(v)); } };
}
/** drawing -> world: below the hinge it is the sheet, above it climbs the standing forme */
export const FOLD = (phi) => `
vec3 mapP(vec3 a){float v=a.y-${HINGE.toFixed(1)};if(v<=0.)return a;const float ph=${phi.toFixed(4)};vec2 up=vec2(-cos(ph),sin(ph)),n=vec2(-sin(ph),-cos(ph));float r=smoothstep(0.,30.,v);
 vec2 q=up*v+n*(a.z+${(-.19 * EM + 26).toFixed(1)})*r+vec2(0.,a.z*(1.-r));return vec3(a.x,${HINGE.toFixed(1)}+q.x,max(q.y,2.));}`;
/** ivy that follows the edges of the pressed strokes, crosses them, and climbs */
export function ivy(at, rnd) {
  const wall = (x, y) => y > HINGE ? at(x, 2 * HINGE - y) : at(x, y), out = [];
  const grow = (x, y, dir, len, o = {}) => {
    const pts = []; let a = dir, side = o.side || 1, h = 2, cross = 0, w = rnd() * 9; const st = 7;
    for (let d = 0; d < len; d += st) {
      const s = wall(x, y), e = 5, gx = wall(x + e, y) - wall(x - e, y), gy = wall(x, y + e) - wall(x, y - e), gl = Math.hypot(gx, gy);
      let want = a; if (gl > .5 && cross <= 0 && s > -34) { const nx = gx / gl, ny = gy / gl, er = Math.max(-1, Math.min(1, (s + (o.off ?? 15)) / 14)); let tx = -ny * side - nx * er * 1.2, ty = nx * side - ny * er * 1.2; want = Math.atan2(tx, ty); }
      else if (o.to) want = Math.atan2(o.to[0] - x, o.to[1] - y);
      let da = Math.atan2(Math.sin(want - a), Math.cos(want - a)); a += Math.max(-.32, Math.min(.32, da * .35)) + Math.sin(d / 46 + w) * .07 + Math.sin(d / 19 + w * 2) * .05;
      if (o.leave && d > o.leave && cross <= 0) cross = 1e4; cross -= st;
      const up = y > HINGE ? (s > -6 ? 36 : -10) : (s > -3 ? 11 : 6); h += (up + 5 * Math.sin(d / 33 + w) - h) * .16; pts.push([x, y, h]); x += Math.sin(a) * st; y += Math.cos(a) * st;
    }
    const b = { pts, s0: o.s0 || 0, r0: o.r0 || 6, r1: o.r1 || 1.8, leaf: { every: o.every || 30, size: o.size || 46, from: o.from ?? 24 } }; out.push(b); return b;
  };
  const twig = (b, u, dir, len, o = {}) => { const i = Math.floor(b.pts.length * u), p = b.pts[i]; let s = b.s0; for (let k = 1; k <= i; k++) s += Math.hypot(b.pts[k][0] - b.pts[k - 1][0], b.pts[k][1] - b.pts[k - 1][1]); return grow(p[0], p[1], dir, len, { s0: s, r0: 3.6, r1: 1.3, ...o }); };
  return { grow, twig, out };
}
/** the second, smaller forme: six plain backs of type that strike the last words */
export function bar(solids, x0, x1, y0, y1) {
  const n = 6, w = (x1 - x0) / n, g = []; for (let i = 0; i < n; i++) { g.push({ geo: block(x0 + i * w + 1, y0, 2, x0 + (i + 1) * w - 1, (y0 + y1) / 2 - 9, 118, 4) }); g.push({ geo: block(x0 + i * w + 1, (y0 + y1) / 2 + 9, 2, x0 + (i + 1) * w - 1, y1, 118, 4) }); g.push({ geo: block(x0 + i * w + 1, y0 + 6, 2, x0 + (i + 1) * w - 1, y1 - 6, 104, 3) }); }
  g.push({ geo: block(x0 - 34, y0 - 4, 14, x0 - 2, y1 + 4, 100, 4) }); g.push({ geo: block(x1 + 2, y0 - 4, 14, x1 + 34, y1 + 4, 100, 4) });
  const p = solids.add(merge(g), solids.mat({ base: V3(.62, .59, .53), rough: .36, seed: 61, ink: 0 })), m = new THREE.Matrix4(); return { set(on, z, yaw, x) { p.show(on); if (!on) return; m.makeTranslation(x, 0, z); m.multiply(new THREE.Matrix4().makeRotationX(yaw)); p.set(m); } };
}
export { X0, WID, adv };
