// A humpback, built from curves: body, flippers, flukes, dorsal fin. Length 1, head at x = .42, tail notch at x = -.58.
import { seeded, clamp, mix } from './stage.js';
const S0 = [
  // s, top, bottom, half width, axis y
  [0, .003, .004, .006, -.012], [.012, .012, .016, .024, -.013], [.035, .020, .032, .040, -.015], [.08, .029, .052, .055, -.015], [.14, .041, .070, .068, -.012],
  [.20, .054, .083, .079, -.008], [.27, .067, .092, .088, -.004], [.35, .077, .094, .092, 0], [.44, .080, .087, .088, .002], [.53, .074, .074, .077, .003], [.62, .062, .060, .062, .003],
  [.70, .050, .047, .046, .002], [.78, .038, .036, .031, .001], [.86, .029, .028, .019, 0], [.92, .022, .021, .012, 0], [.965, .013, .012, .009, 0], [1, .003, .003, .004, 0]];
// monotone-ish Catmull-Rom over the table: the slopes at both ends of every stretch, columns 1..4
const CN = S0.length - 1, C0 = new Float64Array(CN + 1), CH = new Float64Array(CN), CB = new Float64Array(CN * 16);
for (let i = 0; i <= CN; i++) C0[i] = S0[i][0];
for (let i = 0; i < CN; i++) {
  const a = S0[Math.max(0, i - 1)], b = S0[i], c = S0[i + 1], d = S0[Math.min(CN, i + 2)], h = CH[i] = c[0] - b[0];
  for (let k = 1; k < 5; k++) { const o = i * 16 + (k - 1) * 4; CB[o] = b[k]; CB[o + 1] = (c[k] - a[k]) / (c[0] - a[0] || 1) * h; CB[o + 2] = c[k]; CB[o + 3] = (d[k] - b[k]) / (d[0] - b[0] || 1) * h; }
}
function axisY(s) { // column 4 alone
  let i = 0; while (i < CN - 1 && C0[i + 1] < s) i++; const u = clamp((s - C0[i]) / CH[i]), u2 = u * u, u3 = u2 * u, o = i * 16 + 12;
  return (2 * u3 - 3 * u2 + 1) * CB[o] + (u3 - 2 * u2 + u) * CB[o + 1] + (-2 * u3 + 3 * u2) * CB[o + 2] + (u3 - u2) * CB[o + 3];
}
const TAU = Math.PI * 2, sst = (a, b, x) => { const u = (x - a) / (b - a); return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); };
/** where the mouth line runs, as an angle from the side (0 = side, + up) */
const mouthAng = s => mix(.50, -.16, sst(0, .15, s)) - .55 * sst(.135, .20, s);
const GROOVES = 15;                                       // per side, below the mouth line
/** s along the body, v 0..1 around, 0 = belly, .5 = back. Every shape writes x, y, z, glow, kind, span into o. It runs once per grain: a term that comes out as nothing is not worked out */
function body(s, v, o) {
  const a = v * TAU - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), up = sa > 0, ac = ca < 0 ? -ca : ca, as = up ? sa : -sa;
  let i = 0; while (i < CN - 1 && C0[i + 1] < s) i++;
  let u = (s - C0[i]) / CH[i]; u = u < 0 ? 0 : u > 1 ? 1 : u; const u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, B = u3 - 2 * u2 + u, C = -2 * u3 + 3 * u2, D = u3 - u2, q = i * 16, e = q + (up ? 0 : 4);
  const hh = A * CB[e] + B * CB[e + 1] + C * CB[e + 2] + D * CB[e + 3], w = A * CB[q + 8] + B * CB[q + 9] + C * CB[q + 10] + D * CB[q + 11], y0 = A * CB[q + 12] + B * CB[q + 13] + C * CB[q + 14] + D * CB[q + 15];
  let x1 = ac, y1 = as; if (!up || s < .3) { const n = 2 / (up ? 1.55 + .45 * sst(.05, .3, s) : 2.15); x1 = Math.pow(ac, n); y1 = Math.pow(as, n); } // the rostrum is flat and ridged, the throat round
  const ww = up ? w * mix(.80, 1, sst(0, .22, s) + (1 - sa) * .25) : w; let z = (ca < 0 ? -x1 : x1) * ww, y = y0 + (up ? y1 : -y1) * hh;
  let g = .30, bump = 0;
  if (s < .95) {
    const side = Math.atan2(sa * hh, ac * ww), m = mouthAng(s), below = m - side;
    // throat pleats
    if (s > .012 && s < .60 && below > 0) { const env = sst(.012, .05, s) * (1 - sst(.50, .60, s)) * sst(0, .12, below), c = Math.cos(below / (Math.PI / 2 + m) * GROOVES * TAU), c2 = c * c; bump += .0021 * c * env; g += env * ((c > 0 ? c2 * c2 * c2 * 1.25 : 0) - .17); }
    // the lip
    if (s < .19) { const f = 1 - sst(.165, .19, s), p = (side - m) / .055, r = (side - m - .1) / .05; if (p * p < 40) bump -= .0032 * Math.exp(-p * p) * f; if (r * r < 40) g += Math.exp(-r * r) * .8 * f; }
    // knobs of the head
    if (s < KEND) { const aa = ca < 0 ? Math.PI - a : a; for (let k = 0; k < KNOBS.length; k += 2) { const ds = s - KNOBS[k], da = aa - KNOBS[k + 1], d2 = ds * ds / 2.6e-5 + da * da / .0065; if (d2 < 9) { bump += .0038 * Math.exp(-d2); g += 1.5 * Math.exp(-d2 * 1.6); } } }
    // the row of lights along the flank
    if (s > .24) { const p = (side - .10 - .25 * sst(.3, .9, s)) / .028; if (p * p < 40) g += Math.exp(-p * p) * .9 * sst(.24, .32, s) * (1 - sst(.86, .95, s)) * (.55 + .45 * Math.cos(s * 260)); }
  }
  if (sa > .92 && s > .2) { const p = (sa - 1) / .012; g += Math.exp(-p * p) * .7 * sst(.2, .5, s); } // back ridge behind the dorsal fin
  o[0] = .42 - s; o[1] = y + sa * bump; o[2] = z + ca * bump; o[3] = g; o[4] = 0; o[5] = 0;
}
const KNOBS = (() => { const r = seeded(5), o = []; for (let i = 0; i < 9; i++) o.push([.02 + i * .0165, Math.PI / 2]); for (let i = 0; i < 8; i++) o.push([.022 + i * .017 + r() * .004, .98 - i * .02]); for (let i = 0; i < 7; i++) o.push([.018 + i * .016 + r() * .005, .60 - i * .028]); for (let i = 0; i < 9; i++) o.push([.018 + i * .014, -.02 - i * .05]); return new Float64Array(o.flat()); })();
const KEND = Math.max(...KNOBS.filter((k, i) => i % 2 === 0)) + .0154;
/** an aerofoil loop, u 0..1 round the section: chord c = .5 - .5 cos, 0 (front) .. 1 (back); this is the thickness -1..1 */
const thickOf = (a, c) => Math.sin(a) * Math.pow(1 - c, .35) * 1.5 * Math.pow(c + .02, .18);
function flipper(sg) { return (u, v, o) => {
  const sp = Math.pow(v, .92), len = .325, a = u * TAU, c = .5 - .5 * Math.cos(a), th = thickOf(a, c), d = 1 - c, sp2 = sp * sp, d2 = d * d, d4 = d2 * d2, c2 = c * c, c4 = c2 * c2, w = sp * Math.PI * 7.2 + .4;
  const ch = (mix(.060, .066, sst(0, .25, sp)) * (1 - .30 * sst(.3, .8, sp)) * Math.sqrt(Math.max(0, 1 - sp2 * sp2 * sp2)) + .001);
  const lead = .030 - .060 * sp - .085 * sp * sp - .030 * sp * sp * sp;                  // sweeps back
  const kn = Math.pow(Math.abs(Math.sin(w)), 1.6) * .0085 * sst(.06, .2, sp) * (1 - sst(.93, 1, sp)), front = d2 * d;
  const tr = Math.sin(sp * 61) * .0016 * c * c, thick = mix(.0125, .0030, Math.pow(sp, .7)); let k = Math.cos(w); k *= k; k *= k; k *= k;
  o[0] = .135 + lead - c * ch + kn * front - tr; o[1] = -.040 + th * thick - .030 * sp - .020 * sp * sp + (.5 - c) * .010; o[2] = (.070 + sp * len * .97) * sg;
  o[3] = .28 + 1.5 * d4 * d2 * d * sst(.03, .12, sp) + 1.0 * c4 * c4 * c2 + .55 * k * d * sst(.1, .2, sp) + .35 * sst(.85, 1, sp); o[4] = sg > 0 ? 1 : 2; o[5] = sp;
}; }
function fluke(sg) { return (u, v, o) => {
  const a = u * TAU, c = .5 - .5 * Math.cos(a), th = thickOf(a, c), sp = v, half = .172, d = 1 - c, d2 = d * d, d4 = d2 * d2, c2 = c * c, c4 = c2 * c2;
  const lead = -.505 - .030 * sp - .090 * sp * Math.sqrt(sp) + .012 * Math.sin(sp * Math.PI);
  const trail = -.578 + .020 * Math.exp(-sp * sp / .006) - .066 * Math.sin(Math.min(1, sp * 1.06) * Math.PI) * .9 - .046 * sp * sp + Math.sin(sp * 74) * .0018 * sst(.05, .15, sp) * (1 - sst(.9, 1, sp));
  let k = Math.sin(sp * 23 + c * 2); k *= k; k *= k; // to the 12th
  o[0] = mix(lead, Math.min(trail, lead - .001), c); o[1] = th * mix(.0115, .0016, Math.pow(sp, .6)) + .012 * sp * sp; o[2] = (sp * half + .0001) * sg;
  o[3] = .28 + 1.4 * c4 * c4 * c + .9 * d4 * d4 + .5 * k * k * k * c; o[4] = 0; o[5] = 0;
}; }
const dorsal = (u, v, o) => { const a = u * TAU, c = .5 - .5 * Math.cos(a), th = thickOf(a, c), ch = .078 * (1 - .80 * v), x0 = .42 - .615 - .045 * v - .012 * v * v; o[0] = x0 - c * ch; o[1] = .058 + v * .030 - c * .012; o[2] = th * .0075 * (1 - v * .75); o[3] = .35 + 1.0 * Math.pow(c, 6) + .8 * Math.pow(v, 5); o[4] = o[5] = 0; };

export const EYE = (() => { // on the right side of the head too; the film uses the left one (+z)
  const at = (s, v) => { const o = []; body(s, v, o); return o; }, s = .188, v = .25 + (-.035) / TAU, p = at(s, v), e = 1e-3, a = at(s + e, v), b = at(s, v + e);
  const du = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], dv = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
  let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; const l = Math.hypot(...n); n = n.map(x => x / l); if (n[2] < 0) n = n.map(x => -x);
  return { s, p: p.slice(0, 3), n };
})();

const PARTS = [{ f: body, nu: 190, nv: 168, w: 1 }, { f: flipper(1), nu: 28, nv: 70, w: 1.5, flip: 0 }, { f: flipper(-1), nu: 28, nv: 70, w: 1.5, flip: 1 }, { f: fluke(1), nu: 26, nv: 48, w: 1.5 }, { f: fluke(-1), nu: 26, nv: 48, w: 1.5, flip: 1 }, { f: dorsal, nu: 20, nv: 10, w: 1.4 }];
/** what seeded(a) gives one after the other, straight into a list: many times faster than a call for each */
export function fillSeeded(out, a) {
  for (let i = 0; i < out.length; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; out[i] = ((t ^ t >>> 14) >>> 0) / 4294967296; } return out;
}
/** the generator seeded(a) after n calls */
export const seededAt = (a, n) => seeded(a + Math.imul(n, 0x6D2B79F5) | 0);
/** the mesh, and N grains spread evenly over its surface */
export function buildWhale(N, seed = 3) {
  let nV = 0, nT = 0; for (const P of PARTS) { P.base = nV; P.first = nT; nV += (P.nu + 1) * (P.nv + 1); nT += P.nu * P.nv * 2; }
  const pos = new Float64Array(nV * 3), nor = new Float64Array(nV * 3), meta = new Float32Array(nV * 3), idx = new Uint32Array(nT * 3), cdf = new Float64Array(nT), o = new Float64Array(6); let sum = 0;
  PARTS.forEach((P, pi) => {
    const { f, nu, nv, base } = P, row = nv + 1, end = (base + (nu + 1) * row) * 3;
    for (let i = 0, k = base * 3; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { f(i / nu, j / nv, o); pos[k] = o[0]; pos[k + 1] = o[1]; pos[k + 2] = o[2]; meta[k] = o[4]; meta[k + 1] = o[5]; meta[k + 2] = o[3]; }
    // the middle of the part beside every triangle: the axis of the body, or the mean of the section
    const mid = new Float64Array((nu + 1) * row * 3); if (pi === 0) for (let i = 0; i <= nu; i++) { const y = axisY(clamp(.42 - pos[i * row * 3])); for (let j = 0; j <= nv; j++) mid[(i * row + j) * 3 + 1] = y; }
    else for (let j = 0; j < nv; j++) { let x = 0, y = 0, z = 0; for (let q = 0; q < nu; q += 7) { const b = (base + q * row + j) * 3; x += pos[b]; y += pos[b + 1]; z += pos[b + 2]; } const m = Math.ceil(nu / 7); for (let i = 0; i < nu; i++) { const b = (i * row + j) * 3; mid[b] = x / m; mid[b + 1] = y / m; mid[b + 2] = z / m; } }
    // face normals, summed up at the corners
    let test = 0, t = P.first; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (let h = 0; h < 2; h++, t++) {
      const v0 = base + i * row + j, a = (v0 + h) * 3, b = (h ? v0 + row + 1 : v0 + 1) * 3, c = (v0 + row) * 3, ax = pos[a], ay = pos[a + 1], az = pos[a + 2], ux = pos[b] - ax, uy = pos[b + 1] - ay, uz = pos[b + 2] - az, vx = pos[c] - ax, vy = pos[c + 1] - ay, vz = pos[c + 2] - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, m = (i * row + j) * 3; if (pi) test += nx * (ax - mid[m]); test += ny * (ay - mid[m + 1]) + nz * (az - mid[m + 2]);
      nor[a] += nx; nor[a + 1] += ny; nor[a + 2] += nz; nor[b] += nx; nor[b + 1] += ny; nor[b + 2] += nz; nor[c] += nx; nor[c + 1] += ny; nor[c + 2] += nz;
      sum += Math.sqrt(nx * nx + ny * ny + nz * nz) / 2 * P.w * (pi === 0 ? 1 + 1.1 * (1 - sst(.16, .3, .42 - ax)) : 1); cdf[t] = sum; idx[t * 3] = a / 3; idx[t * 3 + 1] = b / 3; idx[t * 3 + 2] = c / 3;
    }
    // the winding differs from part to part, so point every normal away from the inside of its part
    if (test < 0) { for (let q = P.first * 3; q < t * 3; q += 3) { const b = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = b; } for (let k = base * 3; k < end; k++) nor[k] = -nor[k]; }
  });
  for (let i = 0; i < nor.length; i += 3) { const x = nor[i], y = nor[i + 1], z = nor[i + 2], l = Math.sqrt(x * x + y * y + z * z) || 1; nor[i] = x / l; nor[i + 1] = y / l; nor[i + 2] = z / l; }
  // the seam of the body loop: same normals on both edges
  { const { nu, nv } = PARTS[0], row = nv + 1; for (let i = 0; i <= nu; i++) { const a = i * row, b = a + nv; for (let q = 0; q < 3; q++) { const m = nor[a * 3 + q] + nor[b * 3 + q]; nor[a * 3 + q] = nor[b * 3 + q] = m / 2; } } }
  // points
  const r = fillSeeded(new Float64Array(N * 4), seed), P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), M = new Float32Array(N * 4), order = new Uint32Array(N); for (let i = 0; i < N; i++) order[i] = i;
  let ri = 0; for (let i = N - 1; i > 0; i--) { const j = Math.floor(r[ri++] * (i + 1)), q = order[i]; order[i] = order[j]; order[j] = q; }
  const ex = EYE.p[0], ey = EYE.p[1], ez = EYE.p[2]; let q = 0, k = 0, target = r[ri++] / N * sum;
  for (const { f, nu, nv, first } of PARTS) for (const last = first + nu * nv * 2; q < N;) { // one part after the other: the loop knows its shape
    while (k < nT - 1 && cdf[k] < target) k++; if (k >= last) break;
    let r1 = r[ri], r2 = r[ri + 1]; if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const t = k - first, h = t & 1, cell = t >> 1, i0 = Math.floor(cell / nv), u = (i0 + (h ? 1 - r1 : r2)) / nu, v = (cell - i0 * nv + (h ? 1 - r2 : r1)) / nv;
    f(u < 0 ? 0 : u > 1 ? 1 : u, v < 0 ? 0 : v > 1 ? 1 : v, o); const i = order[q] * 3, m = order[q] * 4, a = idx[k * 3] * 3, b = idx[k * 3 + 1] * 3, c = idx[k * 3 + 2] * 3;
    const nx = nor[a] + nor[b] + nor[c], ny = nor[a + 1] + nor[b + 1] + nor[c + 1], nz = nor[a + 2] + nor[b + 2] + nor[c + 2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, x = o[0], y = o[1], z = o[2];
    P[i] = x; P[i + 1] = y; P[i + 2] = z; Nn[i] = nx / l; Nn[i + 1] = ny / l; Nn[i + 2] = nz / l;
    const dx = x - ex, dy = y - ey, dz = Math.min(Math.abs(z - ez), .1) * .6; M[m] = o[4]; M[m + 1] = o[5]; M[m + 2] = o[3]; M[m + 3] = Math.sqrt(dx * dx + dy * dy + dz * dz);
    q++; target = (q + r[ri + 2]) / N * sum; ri += 3;
  }
  return { mesh: { pos: new Float32Array(pos), nor: new Float32Array(nor), meta, idx }, pts: { pos: P, nor: Nn, meta: M } };
}
