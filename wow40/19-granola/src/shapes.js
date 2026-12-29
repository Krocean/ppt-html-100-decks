/* cut-out shapes (signed distance textures), scribbles and the little walking person */
import { seeded, clamp, mix, smooth } from './stage.js';
function edt(f, w, h, x0 = 0, y0 = 0, x1 = w, y1 = h, cx0 = x0, cx1 = x1) {
  const n = Math.max(w, h), v = new Int32Array(n + 1), z = new Float64Array(n + 2), s = new Float64Array(n + 1);
  const line = (at, step, len) => {
    let k = -1, zero = true;
    for (let q = 0, i = at; q < len; q++, i += step) { const c = s[q] = f[i]; if (c !== 0) { zero = false; if (c >= 1e11) continue; } const cq = c + q * q; let p = -1e20; while (k >= 0) { const r = v[k]; p = (cq - (s[r] + r * r)) / (2 * q - 2 * r); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; k++; v[k] = q; z[k] = p; }
    if (zero || k < 0) return; z[k + 1] = 1e20; k = 0;
    for (let q = 0, i = at; q < len; q++, i += step) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[i] = e * e + s[r]; }
  };
  for (let x = cx0; x < cx1; x++) line(y0 * w + x, w, y1 - y0); for (let y = y0; y < y1; y++) line(y * w + x0, 1, x1 - x0); return f;
}
/** squared distance to the cut inside one texel, for every grey value: seen from outside, from inside */
const OUT = new Float64Array(256), IN = new Float64Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; OUT[i] = v > .5 ? 0 : v > 0 ? (.5 - v) ** 2 : 1e12; IN[i] = v <= .5 ? 0 : v < 1 ? (v - .5) ** 2 : 1e12; }
export class Shapes {
  constructor(gl) { this.gl = gl; this.m = new Map(); }
  /** draw(ctx) paints the body in stage px ; the box x0,y0,x1,y1 must leave room for the shadow */
  make(key, draw, x0, y0, x1, y1, scale = .6, fat = 0, m = 60) {
    let s = this.m.get(key); if (s) return s; const w = Math.round((x1 - x0) * scale), h = Math.round((y1 - y0) * scale), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.scale(scale, scale); g.translate(-x0, -y0); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineJoin = 'round'; draw(g);
    const px = g.getImageData(0, 0, w, h).data, a = new Float64Array(w * h), b = new Float64Array(w * h); for (let i = 0; i < w * h; i++) { const v = px[i * 4]; a[i] = OUT[v]; b[i] = IN[v]; }
    edt(a, w, h); edt(b, w, h); const o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const d = (Math.sqrt(b[i]) - Math.sqrt(a[i])) / scale; o[i] = (d < -400 ? -400 : d > 400 ? 400 : d) + fat; }
    const up = new Float64Array(w); for (let k = 0; k < 2; k++) { for (let y = 0; y < h; y++) { let q = o[y * w]; for (let x = 1; x < w - 1; x++) { const i = y * w + x, c = o[i]; o[i] = (q + 2 * c + o[i + 1]) / 4; q = c; } } up.set(o.subarray(0, w)); for (let y = 1, i = w; y < h - 1; y++) for (let x = 0; x < w; x++, i++) { const c = o[i]; o[i] = (up[x] + 2 * c + o[i + w]) / 4; up[x] = c; } } // no stair steps along the cut
    s = { tex: this.gl.tex(o, w, h, { r16: true }), hw: (x1 - x0) / 2, hh: (y1 - y0) / 2, ox: (x0 + x1) / 2, oy: (y0 + y1) / 2, m }; this.m.set(key, s); return s;
  }
  poly(key, pts, m = 60, scale = .6) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const r of [].concat(Array.isArray(pts[0][0]) ? pts : [pts])) for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return this.make(key, g => { for (const r of Array.isArray(pts[0][0]) ? pts : [pts]) { g.beginPath(); r.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (r.hole) { g.fillStyle = '#000'; g.fill(); g.fillStyle = '#fff'; } else g.fill(); } }, x0 - m, y0 - m, x1 + m, y1 + m, scale, 0, m); }
  /** letters of a word, one shape each: [{ch, shape, x}] with x relative to the word's centre ; .width */
  word(str, size, o = {}) {
    const key = 'w:' + str + size + (o.fat || 0) + (o.font || ''); let r = this.m.get(key); if (r) return r; const f = `${size}px ${o.font || 'Title'}`, c = this.cx || (this.cx = document.createElement('canvas').getContext('2d')); c.font = f; const sp = (o.spacing || 0) * size; let x = 0; r = [];
    for (const ch of str) { const w = c.measureText(ch).width; if (ch.trim()) r.push({ ch, x: x + w / 2, w, shape: this.make('l:' + ch + size + (o.fat || 0) + (o.font || ''), g => { g.font = f; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, size * .34); }, -w / 2 - size * .22 - 14, -size * .62 - 14, w / 2 + size * .22 + 14, size * .62 + 14, o.scale || 1, o.fat || 0, size * .16 + 14) }); x += w + sp; }
    r.width = x - sp; r.forEach(l => { l.x -= r.width / 2; }); this.m.set(key, r); return r;
  }
}
/** smooth closed or open curve through points, then cut into short straight snips like scissors do */
export function snip(P, step = 20, wob = 1.2, closed = true, seed = 3) {
  const r = seeded(seed), n = P.length, out = [], g = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; let acc = step;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(2, Math.ceil(L / 3)); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, q = e => .5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t3); acc += L / k; if (acc >= step) { acc = 0; out.push([q(0) + (r() - .5) * wob * 2, q(1) + (r() - .5) * wob * 2]); } } }
  return out;
}
export const flat = P => { const o = new Float32Array(P.length * 2); P.forEach((p, i) => { o[i * 2] = p[0]; o[i * 2 + 1] = p[1]; }); return o; };
/** the same path with n points at equal distances */
export function resample(P, n, closed) {
  const Q = closed ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const T = L[L.length - 1], o = new Float32Array(n * 2); let k = 1;
  for (let i = 0; i < n; i++) { const d = T * i / (n - 1); while (k < Q.length - 1 && L[k] < d) k++; const u = (d - L[k - 1]) / (L[k] - L[k - 1] || 1); o[i * 2] = mix(Q[k - 1][0], Q[k][0], u); o[i * 2 + 1] = mix(Q[k - 1][1], Q[k][1], u); } return o;
}
/** one hand that cannot stop: loops, then furious hatching, then loops again, kept inside an ellipse */
export function tangle(n, o) {
  const r = seeded(o.seed || 1), P = new Float32Array(n * 2), { cx, cy, rx, ry, step } = o, zig = o.zig ?? .5; let a = r() * 6.283, k = 0, kt = 0, x = cx + (r() - .5) * rx, y = cy + (r() - .5) * ry, left = 0, mode = 0, leg = 0, legN = 0, turn = 0, sg = 1; const inside = o.inside;
  for (let i = 0; i < n; i++) {
    P[i * 2] = x; P[i * 2 + 1] = y;
    if (left-- <= 0) { mode = r() < zig ? 1 : 0; if (mode) { left = 40 + r() * 60; legN = 5 + r() * 9; leg = 0; turn = 0; } else { left = 14 + r() * 40; kt = (r() < .5 ? -1 : 1) * (o.curl || .3) * (.25 + r() * 1.1); } }
    const f = 4, X = x + Math.cos(a) * step * f, Y = y + Math.sin(a) * step * f, out = (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 > 1) || (inside && !inside(X, Y));
    if (mode) { if (turn > 0) { a += sg * 2.86 / 3; turn--; if (!turn) sg = -sg; } else if (++leg > legN || (out && leg > 3)) { leg = 0; legN = (5 + r() * 9); turn = 3; } else { a += (r() - .5) * .16; if (out) { let q = Math.atan2(cy - y, cx - x) - a; q = Math.atan2(Math.sin(q), Math.cos(q)); a += clamp(q, -.7, .7); } } }
    else { k += (kt - k) * .3; if (out) { let q = Math.atan2(cy + (r() - .5) * ry * .8 - y, cx + (r() - .5) * rx * .8 - x) - a; q = Math.atan2(Math.sin(q), Math.cos(q)); a += clamp(q, -.6, .6); } else a += k + (r() - .5) * .22; }
    x += Math.cos(a) * step; y += Math.sin(a) * step;
  }
  return P;
}
/** corners off: twice the points */
export function soften(P) { const n = P.length >> 1, o = new Float32Array((n * 2 - 2) * 2); let q = 0; for (let i = 0; i < n - 1; i++) { const x = P[i * 2], y = P[i * 2 + 1], X = P[i * 2 + 2], Y = P[i * 2 + 3]; o[q++] = x * .75 + X * .25; o[q++] = y * .75 + Y * .25; o[q++] = x * .25 + X * .75; o[q++] = y * .25 + Y * .75; } return o; }
export const lerpP = (A, B, u, out) => { const n = Math.min(A.length, B.length); out = out || new Float32Array(n); for (let i = 0; i < n; i++) out[i] = A[i] + (B[i] - A[i]) * u; return out; };

/* ---------- the little person: head, body, two arms, two legs, drawn with the same boiling pen ---------- */
const ik = (x0, y0, x1, y1, l1, l2, side) => { let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || .01; const D = Math.min(d, (l1 + l2) * .999); dx /= d; dy /= d; const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return [[x0, y0], [x0 + dx * a - dy * h * side, y0 + dy * a + dx * h * side], [x0 + dx * D, y0 + dy * D]]; };
const curve3 = (p, n = 9) => { const o = new Float32Array(n * 2), [a, b, c] = p; for (let i = 0; i < n; i++) { const t = i / (n - 1), u = t < .5 ? mix(0, 1, t * 2) : 1, v = t < .5 ? 0 : (t - .5) * 2, bx = v ? mix(b[0], c[0], v) : mix(a[0], b[0], u), by = v ? mix(b[1], c[1], v) : mix(a[1], b[1], u); o[i * 2] = bx; o[i * 2 + 1] = by; } return o; };
/** o: x,y (ground under the hips), s (height in px), dir, ph (steps, 1 = one full cycle), go (0 standing .. 1 walking), lean, pose: {armL:[x,y], armR:[x,y], footL, footR, hip, tilt} in units of the height, ground(x) */
export function person(gl, o) {
  const s = o.s, d = o.dir || 1, v = o.v || 0, c = o.c ?? 1, w = o.w ?? Math.max(2.6, s * .052), go = o.go ?? 0, ph = o.ph || 0, p = o.pose || {}, G = o.ground || (() => o.y);
  const cy = Math.sin(ph * 12.566) * .018 * go, hipX = 0 + (p.hx || 0), hipY = -.42 + (p.hip || 0) + cy, lean = (o.lean || 0) + .07 * go, neckX = hipX + Math.sin(lean) * .30, neckY = hipY - Math.cos(lean) * .30, hd = .135, headX = neckX + Math.sin(lean * 1.4 + (p.tilt || 0)) * (hd + .02), headY = neckY - Math.cos(lean * 1.4 + (p.tilt || 0)) * (hd + .015);
  const R = o.r || 0, cr = Math.cos(R), sr = Math.sin(R), T = ([x, y]) => { x *= d; const X = x * cr - y * sr, Y = x * sr + y * cr; return [o.x + X * s, o.y + Y * s]; };
  const foot = q => { q -= Math.floor(q); const st = .5; if (q < st) return [mix(.17, -.17, q / st), 0]; const u = (q - st) / st; return [mix(-.17, .17, smooth(u)), -Math.sin(u * Math.PI) * .10]; };
  const f = [foot(ph), foot(ph + .5)], rest = [[-.07, 0], [.08, 0]], gy = (x, y) => { const X = o.x + x * d * s; return y + (G(X) - o.y) / s; };
  const feet = [0, 1].map(i => { const P = i ? p.footR : p.footL; if (P) return P; const x = mix(rest[i][0], f[i][0], go), y = mix(rest[i][1], f[i][1], go); return [x, o.ground ? gy(x, y) : y]; });
  const sw = Math.sin(ph * 6.283) * .16 * go, hands = [p.armL || [neckX - .10 - sw, neckY + .29], p.armR || [neckX + .10 + sw, neckY + .29]];
  const seg = (a, sd, ww) => gl.stroke(resample(a.map(T), Math.max(5, Math.ceil(a.length * 1.5)), false), { w: ww, c, seed: sd, v, boil: s * .012, taper: ww * .26, press: .14, fr: 1 / (s * .22) });
  const smoothLeg = (q, sd) => { const C = curve3(q), P = []; for (let i = 0; i < C.length; i += 2) P.push([C[i], C[i + 1]]); for (let k = 0; k < 2; k++) for (let i = 1; i < P.length - 1; i++) P[i] = [(P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4]; seg(P, sd, w); };
  smoothLeg(ik(hipX, hipY, feet[0][0], feet[0][1] - .01, .23, .23, -1), 11); smoothLeg(ik(hipX, hipY, feet[1][0], feet[1][1] - .01, .23, .23, -1), 12);
  for (const q of feet) seg([[q[0] - .015, q[1] - .012], [q[0] + .035, q[1] - .014], [q[0] + .075, q[1] - .006]], 13, w);
  seg([[hipX, hipY], [(hipX + neckX) / 2 - .012, (hipY + neckY) / 2], [neckX, neckY]], 14, w * 1.1);
  const A0 = ik(neckX, neckY + .04, hands[0][0], hands[0][1], .165, .165, 1), A1 = ik(neckX, neckY + .04, hands[1][0], hands[1][1], .165, .165, 1); smoothLeg(A0, 15); smoothLeg(A1, 16);
  const H = []; for (let i = 0; i <= 22; i++) { const a = -1.9 + i / 21 * 6.45; H.push([headX + Math.cos(a) * hd * (1 + .03 * Math.sin(a * 2 + 1)), headY + Math.sin(a) * hd * 1.04]); } seg(H, 17, w);
  if (o.face !== 0) { const e = o.look || [0, 0], ex = headX + .035 + e[0] * .02, ey = headY - .01 + e[1] * .02; if (o.blink) { seg([[ex - .035, ey], [ex - .02, ey + .002], [ex - .005, ey]], 18, w * .6); seg([[ex + .025, ey], [ex + .04, ey + .002], [ex + .055, ey]], 19, w * .6); } else { seg([[ex - .02, ey - .014], [ex - .02, ey], [ex - .02, ey + .014]], 18, w * .8); seg([[ex + .04, ey - .014], [ex + .04, ey], [ex + .04, ey + .014]], 19, w * .8); } }
  return { head: T([headX, headY]), hd: hd * s, hands: [T(A0[2]), T(A1[2])], hip: T([hipX, hipY]) };
}
