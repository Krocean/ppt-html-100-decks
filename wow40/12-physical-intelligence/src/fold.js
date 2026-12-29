/* folding a sheet by hand of nobody: two bends, each one a curve that is walked along the cloth, so nothing stretches */
import { clamp, smooth, smoother, mix } from './stage.js';
const PI = Math.PI;
let cy, cz, dx, dz, da, sag;
/* a sine read from a table, straight lines between its 2048 steps: the waves ask for a hundred thousand of them in one picture */
const TAB = new Float32Array(2049); for (let i = 0; i <= 2048; i++) TAB[i] = Math.sin(i / 2048 * PI * 2);
const sine = v => { v = v * 325.94932345220167 + 2048000; const i = v | 0, u = v - i, k = i & 2047; return TAB[k] + (TAB[k + 1] - TAB[k]) * u; };
/** c: Cloth ; a, b: progress of the first (far half over the near half) and the second fold (right over left), 0..1
 *  o: { wave, time, open } ; the packet ends centred on 0,0 and lies on z = 0 */
export function foldInto(c, a, b, o = {}) {
  const { nu, nv, lx, ly, p } = c, H = nv >> 1, I = nu >> 1, hy = ly / (nv - 1), hx = lx / (nu - 1), r1 = .115, r2 = .345;
  if (!cy || cy.length < nu * nv) { cy = new Float32Array(nu * nv); cz = new Float32Array(nu * nv); }
  if (!dx || dx.length < nu) { dx = new Float32Array(nu); dz = new Float32Array(nu); da = new Float32Array(nu); }
  if (!sag || sag.nu !== nu) { sag = new Float32Array(nu * nv * 3); sag.nu = nu; for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k++) { const X = i > I ? nu - 1 - i : i, Y = j > H ? nv - 1 - j : j, x = (X - I) * hx, y = (Y - H) * hy, L = (i > I ? 2 : 0) + ((i > I) === (j > H) ? 0 : 1), a = Math.min(1, -x / 2.4), b = Math.min(1, -y / 2); sag[k * 3] = (.07 * Math.sin(L * 2.4 + 1) + .05 * Math.sin(y * .9 + L * 2)) * a; sag[k * 3 + 1] = (.11 * Math.sin(L * 1.9 + .5) + .06 * Math.sin(x * .7 + L * 1.7)) * b; sag[k * 3 + 2] = .16 * (.5 + .5 * Math.sin(x * .8 + y * .6 + 1)); } }
  const La = 1.5 * Math.sin(PI * clamp(a)) ** 1.2, Lb = 1.25 * Math.sin(PI * clamp(b)) ** 1.2;
  // first fold: every column is walked on its own, the corners go first
  for (let i = 0; i <= I; i++) {
    const e = Math.abs(i / (nu - 1) - .5) * 2, u = smooth(clamp(a * 1.28 - .28 * (1 - e * e))), A = PI * u, arc = r1 * PI; let y = 0, z = 0;
    for (let j = 0; j < nv; j++) { const k = j * nu + i; if (j <= H) { cy[k] = (j - H) * hy; cz[k] = 0; } else { const s = (j - H - .5) * hy, th = A * Math.min(1, s / arc) - La * (s / (ly / 2)) ** 1.5; y += Math.cos(th) * hy; z += Math.sin(th) * hy; cy[k] = y; cz[k] = Math.max(z, u > .5 ? .02 : 0); } const m = k + nu - 1 - 2 * i; cy[m] = cy[k]; cz[m] = cz[k]; }
  }
  // second fold
  { const B = PI * smooth(b), arc = r2 * PI; let x = 0, z = 0; for (let i = 0; i < nu; i++) { if (i <= I) { dx[i] = (i - I) * hx; dz[i] = 0; da[i] = 0; } else { const s = (i - I - .5) * hx, th = B * Math.min(1, s / arc) - Lb * (s / (lx / 2)) ** 1.5; x += Math.cos(th) * hx; z += Math.sin(th) * hx; dx[i] = x; dz[i] = z; da[i] = B * Math.min(1, (s + hx * .5) / arc) - Lb * (s / (lx / 2)) ** 1.5; } } }
  const ox = lx / 4 * smoother(b), oy = ly / 4 * smoother(a), w = o.wave || 0, t = o.time || 0, set = o.settle || 0, t31 = t * 3.1, t23 = t * 2.3, t42 = t * 4.2;
  const sn = da.map(Math.sin), cs = da.map(Math.cos);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * nu + i, q = k * 3; let z0 = cz[k], y = cy[k]; const s = sn[i], cc = cs[i]; let x = dx[i] - s * z0, z = dz[i] + cc * z0;
    if (set) { x += set * sag[q]; y += set * sag[q + 1]; z *= 1 - set * sag[q + 2]; } // folded linen is never quite in line, and lower where nothing holds it up
    if (w) z += w * (sine(x * .42 + t31) * .8 + sine(y * .55 - t23 + x * .2) * .7 + sine(x * .9 - y * .6 + t42) * .25);
    p[q] = x + ox; p[q + 1] = y + oy; p[q + 2] = z + .03;
  }
}
/** roll a corner up, as a page is lifted: corner (cx, cy), inward direction (dirx, diry), how far (s0), radius, from which height on */
/** the points a curl of up to s0 can move, and their neighbours */
export function reach(c, cx, cy0, ux, uy, s0, z0, W = 3) {
  const { p, nu, nv } = c, on = new Uint8Array(c.N), near = new Uint8Array(c.N);
  for (let k = 0; k < c.N; k++) { const q = k * 3; if (p[q + 2] >= z0 && (p[q] - cx) * ux + (p[q + 1] - cy0) * uy < s0) { on[k] = 1; const j = (k / nu) | 0, i = k - j * nu; for (let d = -W; d <= W; d++) { near[j * nu + Math.min(nu - 1, Math.max(0, i + d))] = 1; near[Math.min(nv - 1, Math.max(0, j + d)) * nu + i] = 1; } } }
  const list = a => Uint32Array.from(a.reduce((r, v, k) => { if (v) r.push(k); return r; }, [])); return { move: list(on), near: list(near) };
}
export function curl(c, cx, cy0, ux, uy, s0, R, z0, list = null) {
  if (s0 <= 0) return; const p = c.p;
  for (let e = 0, E = list ? list.length : c.N; e < E; e++) { const q = (list ? list[e] : e) * 3; if (p[q + 2] < z0) continue; const s = (p[q] - cx) * ux + (p[q + 1] - cy0) * uy; if (s >= s0) continue; const d = s0 - s, a = Math.min(d / R, PI * .82), rest = d - a * R, h = p[q + 2] - z0, rr = R - h; const ds = Math.sin(a) * rr + Math.cos(a) * rest, dz_ = R - Math.cos(a) * rr + Math.sin(a) * rest; const sn = s0 - ds; p[q] += (sn - s) * ux; p[q + 1] += (sn - s) * uy; p[q + 2] = z0 + dz_; }
}
