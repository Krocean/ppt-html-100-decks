/* actors.js : the blocks on the stage as plain objects, and how to get from one arrangement to the next */
import { N, K, C } from './world.js';
import { mix, clamp, span, smoother } from './stage.js';
export const PI = Math.PI;
/** a block: middle x,y ; z of its foot ; r angle ; rx,ry tumble ; L length, W width, H height ; b bend ; s shear ; st style ; c colour ; k shadow 0..1 */
export const bar = (x, y, L, W, o) => ({ x, y, z: 0, r: 0, rx: 0, ry: 0, L, W, H: 46, b: 0, s: 0, st: 0, c: C.ink, k: 1, ...o });
export const disc = (x, y, D, o) => bar(x, y, PI * D / 2, D / 2, { r: -PI / 2, b: 2 * PI, ...o });
export const ring = (x, y, D, w, o) => bar(x, y, PI * (D - w), w, { r: -PI / 2, b: 2 * PI, ...o });
export const from = (st, o) => st.map(k => bar(k.x, k.y, k.L, k.W, { r: k.r, b: k.b, s: k.s, g: k.g, ch: k.ch, i: k.i, ...(typeof o === 'function' ? o(k) : o) }));
/** the pool is always full: what a scene does not need hides inside blocks it does use, so that strokes split and merge instead of appearing */
export function fill(list, a = 0, b = list.length) { const n = list.length; for (let i = n; i < N; i++) { const p = list[a + (i * 7) % (b - a)]; list.push({ ...p, W: p.W * .94, H: p.H * .9, L: p.L * .985, k: 0, hid: 1 }); } return list; }
export function pack(list, data, max = N) {
  for (let i = 0; i < max; i++) { const a = list[i], o = i * K; if (!a) { data[o + 6] = 0; data[o + 7] = 0; continue; }
    data[o] = a.x; data[o + 1] = a.y; data[o + 2] = a.z; data[o + 3] = a.r; data[o + 4] = a.rx; data[o + 5] = a.ry; data[o + 6] = a.L; data[o + 7] = a.W; data[o + 8] = a.H; data[o + 9] = a.b; data[o + 10] = a.s; data[o + 11] = a.st; data[o + 12] = a.c[0]; data[o + 13] = a.c[1]; data[o + 14] = a.c[2]; data[o + 15] = a.k; }
}
export const mixC = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]);
/** halfway between two blocks; o: { lift, spin (extra half turns of r), tx, ty (whole tumbles), arc (sideways) } */
export function blend(a, b, u, o = {}) {
  if (u <= 0) return a; if (u >= 1) return b;
  const h = Math.sin(PI * u), dx = b.x - a.x, dy = b.y - a.y, arc = (o.arc || 0) * h, cu = smoother(clamp((u - .46) / .08)); // a block changes its ink at once, it does not fade
  let r = mix(a.r, b.r, u);
  return { x: mix(a.x, b.x, u) - dy * arc, y: mix(a.y, b.y, u) + dx * arc, z: mix(a.z, b.z, u) + (o.lift || 0) * h, r: r + (o.spin || 0) * PI * u, rx: mix(a.rx, b.rx, u) + (o.tx || 0) * 2 * PI * u, ry: mix(a.ry, b.ry, u) + (o.ty || 0) * 2 * PI * u,
    L: mix(a.L, b.L, u), W: mix(a.W, b.W, u), H: mix(a.H, b.H, u), b: mix(a.b, b.b, u), s: mix(a.s, b.s, u), st: u < .5 ? a.st : b.st, c: mixC(a.c, b.c, cu), k: mix(a.k, b.k, u) };
}
export const at = (t, a, d, e = smoother) => e(span(t, a, a + d));
