// The diver: one smooth body from blended capsules (surface nets), skinned to 18 bones. node bake/diver.mjs -> src/diver.bin
import fs from 'node:fs';
const V = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
// joints (metres, pelvis = origin, y up, she looks to +z; the feet are pointed)
const J = { pelvis: V(0, 0, 0), spine: V(0, .13, 0), chest: V(0, .29, -.005), head: V(0, .5, .0) };
for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R'; J['ua' + k] = V(.155 * s, .425, -.005); J['fa' + k] = V(.325 * s, .215, -.005); J['ha' + k] = V(.47 * s, .035, .005); J['th' + k] = V(.082 * s, -.03, 0); J['sh' + k] = V(.098 * s, -.42, .008); J['ft' + k] = V(.104 * s, -.80, -.01); J['fn' + k] = V(.11 * s, -1.02, .012); }
const END = { head: V(0, .72, .02), haL: V(.555, -.075, .02), haR: V(-.555, -.075, .02), fnL: V(.118, -1.5, .04), fnR: V(-.118, -1.5, .04) };
const BONES = [['pelvis', 'spine'], ['spine', 'chest'], ['chest', 'head'], ['head', 'END'], ['uaL', 'faL'], ['faL', 'haL'], ['haL', 'END'], ['uaR', 'faR'], ['faR', 'haR'], ['haR', 'END'], ['thL', 'shL'], ['shL', 'ftL'], ['ftL', 'fnL'], ['fnL', 'END'], ['thR', 'shR'], ['shR', 'ftR'], ['ftR', 'fnR'], ['fnR', 'END']];
const PAR = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 12, 0, 14, 15, 16];
const seg = BONES.map(([a, b]) => [J[a], b === 'END' ? END[a] : J[b]]);
const cone = (p, a, b, r1, r2) => { const ba = sub(b, a), l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, pa = sub(p, a), y = dot(pa, ba), z = y - l2, t = [pa[0] * l2 - ba[0] * y, pa[1] * l2 - ba[1] * y, pa[2] * l2 - ba[2] * y], x2 = dot(t, t), y2 = y * y * l2, z2 = z * z * l2, k = Math.sign(rr) * rr * rr * x2; if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2; if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1; return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1; };
const ell = (p, c, r) => { const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]], k0 = len(q), k1 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function body(p) {
  let d = ell(p, [0, .34, -.012], [.148, .17, .098]);                                            // rib cage
  d = smin(d, ell(p, [0, .40, .03], [.12, .085, .082]), .07);                                      // breast
  d = smin(d, ell(p, [0, .15, .0], [.122, .15, .088]), .10);                                       // belly
  d = smin(d, ell(p, [0, -.01, -.012], [.158, .125, .112]), .09);                                  // hips
  d = smin(d, cone(p, [0, .44, -.008], [0, .57, .004], .062, .05), .06);                           // neck
  let h = ell(p, [0, .655, .004], [.089, .118, .106]); h = smin(h, ell(p, [0, .605, .035], [.062, .066, .07]), .05); d = smin(d, h, .045);
  for (const s of [1, -1]) {
    const k = s > 0 ? 'L' : 'R', hd = END['ha' + k];
    d = smin(d, ell(p, [.128 * s, .425, -.005], [.068, .055, .058]), .06);
    let a = cone(p, J['ua' + k], J['fa' + k], .052, .040); a = smin(a, cone(p, J['fa' + k], J['ha' + k], .043, .029), .03);
    const m = [J['ha' + k][0] + (hd[0] - J['ha' + k][0]) * .42, J['ha' + k][1] + (hd[1] - J['ha' + k][1]) * .42, .014];
    let H = cone(p, J['ha' + k], m, .028, .040); H = smin(H, cone(p, m, hd, .037, .019), .02); H = smin(H, cone(p, [m[0] - .01 * s, m[1] + .02, .03], [m[0] + .012 * s, m[1] - .035, .066], .016, .011), .016); a = smin(a, H, .02);
    d = smin(d, a, .055);
    let l = cone(p, J['th' + k], J['sh' + k], .092, .054); l = smin(l, ell(p, [.098 * s, -.53, -.018], [.05, .13, .054]), .05); l = smin(l, cone(p, J['sh' + k], J['ft' + k], .051, .036), .04);
    l = smin(l, cone(p, J['ft' + k], [J['fn' + k][0], -.96, .02], .040, .044), .05); l = smin(l, ell(p, [.108 * s, -.965, .012], [.062, .07, .032]), .04);
    d = smin(d, l, .05);
  }
  return d;
}
// surface nets
const R = +process.argv[2] || .0165, lo = [-.62, -1.07, -.17], hi = [.62, .81, .17], n = lo.map((v, i) => Math.ceil((hi[i] - v) / R) + 1), id = (x, y, z) => x + n[0] * (y + n[1] * z);
const F = new Float32Array(n[0] * n[1] * n[2]); for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) F[id(x, y, z)] = body([lo[0] + x * R, lo[1] + y * R, lo[2] + z * R]);
const P = [], N = [], part = [], I = [], cell = new Int32Array(F.length).fill(-1);
const grad = p => { const e = .002, g = [0, 1, 2].map(i => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return body(a) - body(b); }), l = len(g) || 1; return g.map(v => v / l); };
for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) {
  const c = []; for (let k = 0; k < 8; k++) c.push(F[id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]); let s = 0; c.forEach(v => { if (v < 0) s++; }); if (!s || s === 8) continue;
  let m = [0, 0, 0], q = 0; for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || (c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); const pa = [a & 1, a >> 1 & 1, a >> 2], pb = [b & 1, b >> 1 & 1, b >> 2]; m = m.map((v, i) => v + pa[i] + (pb[i] - pa[i]) * t); q++; }
  let p = [lo[0] + (x + m[0] / q) * R, lo[1] + (y + m[1] / q) * R, lo[2] + (z + m[2] / q) * R]; for (let k = 0; k < 2; k++) { const g = grad(p), d = body(p); p = p.map((v, i) => v - g[i] * d * .9); }
  cell[id(x, y, z)] = P.length; P.push(p); N.push(grad(p)); part.push(0);
}
for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) {
  const a = F[id(x, y, z)]; for (const [dx, dy, dz, u, v] of [[1, 0, 0, [0, 1, 0], [0, 0, 1]], [0, 1, 0, [0, 0, 1], [1, 0, 0]], [0, 0, 1, [1, 0, 0], [0, 1, 0]]]) {
    const b = F[id(x + dx, y + dy, z + dz)]; if ((a < 0) === (b < 0)) continue; const c = (i, j) => cell[id(x - u[0] * i - v[0] * j, y - u[1] * i - v[1] * j, z - u[2] * i - v[2] * j)], q = [c(0, 0), c(1, 0), c(1, 1), c(0, 1)]; if (q.some(k => k < 0)) continue;
    if (a < 0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]);
  }
}
// weights: the nearest bone and its relatives
const dseg = (p, [a, b]) => { const ba = sub(b, a), pa = sub(p, a), t = Math.max(0, Math.min(1, dot(pa, ba) / dot(ba, ba))); return len(sub(pa, ba.map(v => v * t))); };
const rad = [.12, .11, .12, .1, .05, .04, .035, .05, .04, .035, .08, .05, .04, .05, .08, .05, .04, .05];
const W = P.map(p => { const d = seg.map((s, i) => dseg(p, s) / rad[i]); let b = 0; d.forEach((v, i) => { if (v < d[b]) b = i; }); const ok = seg.map((_, i) => i === b || PAR[i] === b || PAR[b] === i); const w = d.map((v, i) => ok[i] ? 1 / Math.pow(v + .02, 5) : 0); const s = w.reduce((x, y) => x + y); return w.map((v, i) => [v / s, i]).sort((x, y) => y[0] - x[0]).slice(0, 4); });
const add = (p, nn, k, w) => { P.push(p); N.push(nn); part.push(k); W.push(w); return P.length - 1; }, only = b => [[1, b], [0, 0], [0, 0], [0, 0]];
// belly line of the suit: gloves
P.forEach((p, i) => { if (part[i] === 0 && Math.abs(p[0]) > .458 && p[1] < .06) part[i] = 1; });
// fins: a thin ribbed blade
for (const s of [1, -1]) { const ft = s > 0 ? 12 : 16, fn = ft + 1, nx = 14, ny = 16, x0 = .109 * s;
  for (const side of [1, -1]) { const base = P.length; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1, v = j / ny, w = .046 + .066 * Math.pow(Math.sin(Math.min(1, v * 1.25 + .12) * Math.PI / 2), 1.2), y = -.93 - .52 * v - (1 - u * u) * .035 * v + .02 * Math.cos(u * 6.28) * v, th = (.012 * (1 - v) + .003) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 6))) + .006 * Math.exp(-Math.pow((Math.abs(u) - .93) * 9, 2)); const w1 = Math.max(0, Math.min(1, (v - .05) / .6)); add([x0 + u * w + s * .01 * v, y, .014 + .03 * v + side * th], [u * .15, 0, side], 2, [[1 - w1, ft], [w1, fn], [0, 0], [0, 0]]); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (side > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } } }
// the one-glass mask: rim (3) and pane (4)
{ const nu = 28, nv = 8, rx = .073, ry = .05, cy = .652, zf = x => .112 - x * x * 3.2; const base = P.length;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu * 6.2832, b = j / nv * 6.2832, e = Math.pow(Math.abs(Math.cos(a)), .75) * Math.sign(Math.cos(a)), f = Math.pow(Math.abs(Math.sin(a)), .75) * Math.sign(Math.sin(a)), r = .0125, nx = e * Math.cos(b), ny = f * Math.cos(b), nz = Math.sin(b), x = e * rx + nx * r, y = cy + f * ry + ny * r; add([x, y, zf(e * rx) + nz * r * 1.5 - .006], [nx, ny, nz], 3, only(3)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * nv + j, b = base + ((i + 1) % nu) * nv + j, c = base + i * nv + (j + 1) % nv, d = base + ((i + 1) % nu) * nv + (j + 1) % nv; I.push(a, b, c, b, d, c); }
  const c0 = add([0, cy, .116], [0, 0, 1], 4, only(3)), r0 = P.length; for (let i = 0; i < nu; i++) { const a = i / nu * 6.2832, e = Math.pow(Math.abs(Math.cos(a)), .75) * Math.sign(Math.cos(a)), f = Math.pow(Math.abs(Math.sin(a)), .75) * Math.sign(Math.sin(a)); add([e * rx, cy + f * ry, zf(e * rx) + .004], [e * .5, f * .3, .85], 4, only(3)); } for (let i = 0; i < nu; i++) I.push(c0, r0 + i, r0 + (i + 1) % nu);
  // strap
  const s0 = P.length, ns = 20; for (let i = 0; i <= ns; i++) { const a = -.35 + (Math.PI + .7) * i / ns, x = Math.cos(a) * .0945, z = .004 - Math.sin(a) * .1115; for (const dy of [-.011, .011]) add([x, cy + dy, z], [Math.cos(a), 0, -Math.sin(a)], 3, only(3)); } for (let i = 0; i < ns; i++) { const a = s0 + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
// lead belt (5)
{ const nu = 40, base = P.length; for (let i = 0; i < nu; i++) { const a = i / nu * 6.2832, lump = Math.pow(Math.max(0, Math.sin(i / nu * 6.2832 * 5)), .4) * .014, ex = .137 + lump, ez = .101 + lump; for (const [dy, o] of [[-.028, -.012], [-.02, .008], [.02, .008], [.028, -.012]]) add([Math.cos(a) * (ex + o), .075 + dy, -.004 + Math.sin(a) * (ez + o)], [Math.cos(a), dy * 12, Math.sin(a)], 5, [[.6, 0], [.4, 1], [0, 0], [0, 0]]); } for (let i = 0; i < nu; i++) for (let j = 0; j < 3; j++) { const a = base + i * 4 + j, b = base + (i + 1) % nu * 4 + j; I.push(a, a + 1, b, b, a + 1, b + 1); } }
// write: u32 nv, ni ; per vertex i16x3 pos*12000, i8x3 normal, u8 part, u8x4 bone, u8x4 weight ; u16 index
const nv = P.length, buf = Buffer.alloc(8 + nv * 18 + I.length * 2); buf.writeUInt32LE(nv, 0); buf.writeUInt32LE(I.length, 4); let o = 8;
P.forEach((p, i) => { p.forEach((v, k) => buf.writeInt16LE(Math.round(v * 12000), o + k * 2)); const l = len(N[i]) || 1; N[i].forEach((v, k) => buf.writeInt8(Math.round(v / l * 127), o + 6 + k)); buf[o + 9] = part[i]; const q = W[i].map(w => Math.round(w[0] * 255)); q[0] += 255 - q.reduce((a, b) => a + b); W[i].forEach((w, k) => { buf[o + 10 + k] = w[1]; buf[o + 14 + k] = q[k]; }); o += 18; }); I.forEach((v, k) => buf.writeUInt16LE(v, o + k * 2));
fs.writeFileSync(new URL('../src/diver.bin', import.meta.url), buf); console.log(nv, 'vertices', I.length / 3, 'triangles', (buf.length / 1024).toFixed(0), 'KB');
fs.writeFileSync(new URL('../src/diver.json', import.meta.url), JSON.stringify({ joints: BONES.map(([a]) => J[a].map(v => +v.toFixed(4))), parents: PAR }));
