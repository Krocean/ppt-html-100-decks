import { pose, CELLS, N, R } from './world.js';
import { hash } from './stage.js';
const r2 = (a, b) => hash(a * 13.7 + b * 71.3 + 5);
/** the wafer at rest */
export const flat = () => pose((o, n, i, j) => { });
/** 1: the city. A street runs along z; every lot of 3 x 3 dies is one tower with setbacks */
export const city = () => pose((o, n, i, j) => {
  const a = Math.abs(i), sg = i < 0 ? -1 : 1, li = Math.floor((a - 3) / 3) * sg, lj = Math.floor(j / 3), rl = r2(li + 9, lj), rd = r2(i, j), inx = ((a - 3) % 3 + 3) % 3, inz = ((j % 3) + 3) % 3, mid = inx === 1 && inz === 1;
  let h;
  if (a <= 2 && j > -21) h = .08;
  else if (j <= -21 && j > -27 && a <= 5) h = 44 + (a <= 2 ? 5 : 0) + (a < 1 ? 7 : 0) - (a > 4 ? 9 : 0);
  else if (((lj % 4) + 4) % 4 === 1 && inz === 1 && a < 9 && j > -21) h = .08;
  else {
    const near = Math.max(0, 1 - (a - 3) / 20);
    h = (8 + 17 * rl * rl + 9 * near) * (mid ? 1.12 : 1) - (rd > .62 ? 1.4 + 3 * rd : 0);
    if (a < 6 && j > -21 && j < 14) h = 19 + 15 * rl - (inx === 0 && rd > .55 ? 5 + 7 * rd : 0);
  }
  o.h = Math.max(.08, h); o.s = h > 1 ? .985 : .94;
});
/** give a list of parts to the dies: far parts take far dies, so nothing crosses the whole plate */
const HIDE = { thr: 999, h: .05 };
function assign(parts) {
  parts = parts.slice().sort((a, b) => (Math.round(a.z / 2) - Math.round(b.z / 2)) || a.x - b.x);
  const own = new Map(); parts.forEach((p, k) => own.set(Math.floor(k * N / parts.length), p)); return own;
}
function build(parts, rest, own = assign(parts)) {
  return pose((o, n, i, j) => { const p = own.get(n); if (p) Object.assign(o, p); else if (rest) rest(o, n, i, j); else Object.assign(o, HIDE, { x: i * .5, z: j * .5 }); });
}
/** 2: a plate that looks one way; the letters are turned by the shader */
export const names = () => pose((o, n, i, j) => { o.h = .3; o.s = .965; });
/** 3: the same four chips on both sides; under the left ones the plate itself burns */
export const FX = [-13.2, -10.4, -7.6, -4.8], CX = [6.2, 8.8, 11.4, 14.0];
export const heat = () => { const p = []; [2, 1, 3, 4].forEach((q, k) => { p.push({ x: [-9, -6, -12, -3][k], y: 0, z: 0, h: .9, s: 2, glow: 1.5, thr: q === 1 ? 0 : q }); p.push({ x: [9.4, 12, 6.8, 14.6][k], y: 0, z: 0, h: .9, s: 2, glow: 1.5, thr: q === 1 ? 0 : q }); });
  for (let a = -20; a <= 7; a++) for (let b = -6; b <= 4; b++) { const x = -7.5 + a * .62, z = b * .62 - .4, d = Math.hypot((x + 7.5) / 9.5, z / 4.2); if (d > 1 || Math.abs(z) < 1.2) continue; p.push({ x, y: 0, z, h: .12 + .7 * r2(a, b) * (1 - d) + .1, s: .58, heat: Math.max(.05, 1.1 - d) * (.6 + .5 * r2(b, a)) }); }
  // the machines of the next scene already lie under the water, each in its place
  const next = assign(serverParts()); return build(p, (o, n, i, j) => { const q = next.get(n); if (q) Object.assign(o, q, { y: -3.5, thr: 999 }); else Object.assign(o, HIDE, { x: i * .5, z: j * .5 }); }); };
/** 4: two lanes with the same amount of power. 1 unit of length = 2 kW: a server is as long as the power it takes */
export const KW = 40, LEN = .75, LZ = [-3.6, 3.6];
const serverParts = () => { const p = [];
  for (let s = 0; s < 13; s++) { const x0 = -15 + s * 3 * LEN, thr = (s + 1) * 3; p.push({ x: x0 + 1.125, y: 0, z: LZ[0], h: .3, sx: 2.02, sz: 4.6, thr }); for (let c = 0; c < 8; c++) p.push({ x: x0 + .27 + c * .244, y: .3, z: LZ[0], h: 2.0, sx: .10, sz: 4.2, glow: .8, col: 1, thr }); }
  for (let s = 0; s < 4; s++) { const x0 = -15 + s * 10 * LEN, thr = (s + 1) * 10; p.push({ x: x0 + 3.75, y: 0, z: LZ[1], h: .3, sx: 7.26, sz: 4.6, thr }); for (let c = 0; c < 8; c++) p.push({ x: x0 + .63 + c * .891, y: .3, z: LZ[1], h: 2.0, sx: .60, sz: 4.2, glow: .72, col: 3, thr }); }
  for (let k = 0; k < KW; k++) { for (const z of [-.45, .45]) p.push({ x: -15 + (k + .5) * LEN, y: .02, z, h: .06, sx: .5, sz: .16, glow: 1.1, thr: k + 1 }); for (const z of LZ) p.push({ x: -15 + (k + .5) * LEN, y: 0, z, h: .02, sx: LEN * .94, sz: 4.6, glow: .02 }); }
  return p; };
export const servers = () => build(serverParts());
/** 5: four chiplets of 16 x 16 dies, each with a stack of twelve memory layers */
export const HBMX = 10.1;
export const quad4 = () => { const p = [];
  for (let g = 0; g < 4; g++) { const gx = g & 1, gz = g >> 1, ox = gx ? 0 : -8, oz = gz ? 0 : -8;
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) p.push({ x: ox + a * .5 + .25, z: oz + b * .5 + .25, h: .7, s: .5, grp: g + 1, mu: a * .5 + .25, mv: b * .5 + .25 });
    for (let k = 0; k < 12; k++) p.push({ x: gx ? HBMX : -HBMX, y: k * .17, z: gz ? 4 : -4, h: .12, sx: 3.2, sz: 4.4, grp: g + 1 }); }
  for (let k = 0; k < 14; k++) { const q = (k < 7 ? -7.3 + k * 1.02 : 1.18 + (k - 7) * 1.02); p.push({ x: 0, y: .62, z: q, h: .14, sx: .62, sz: .20, glow: 1.6, thr: 1 }); p.push({ x: q, y: .62, z: 0, h: .14, sx: .20, sz: .62, glow: 1.6, thr: 1 }); }
  return build(p); };
/** 6: an island of dark blocks in a black sea. 1 : 2.25 towers, forty small ones, one light far away */
export const island = () => { const own = new Map(), key = (i, j) => i + ',' + j;
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { own.set(key(-7 + a, b), { h: 7.2, s: .99, glow: .30, dead: .9 }); own.set(key(-1 + a, b), { h: 16.2, s: .99, glow: .95, col: 3 }); }
  for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) own.set(key(8 + a * 2, -1 + b * 2), { h: 2.4, s: .9, glow: 1.25, col: 3 });
  let far = 0; const pick = CELLS.map(([i, j], n) => [Math.hypot(i + 27, j + 27), n]).sort((a, b) => a[0] - b[0]).slice(0, 9).map(q => q[1]);
  return pose((o, n, i, j) => { const k = own.get(key(i, j)), d = Math.hypot(i * .92, j * 1.35), f = pick.indexOf(n); if (f >= 0) { Object.assign(o, { x: -27 + f % 3, z: -26 + Math.floor(f / 3), h: f === 4 ? 6 : 2.2 + 1.6 * r2(f, 3), s: .96, glow: 1.3, col: 3 }); return; } if (k) { Object.assign(o, k); return; }
    if (d > 25 + 2.5 * r2(i, 7) - 2 * r2(7, j)) { Object.assign(o, HIDE); return; }
    const inSk = i >= 5 && i <= 25 && j >= -4 && j <= 11, inLg = i >= -8 && i <= 3 && j >= -1 && j <= 5; o.h = inSk || inLg ? .16 : .3 + 3.4 * Math.pow(r2(Math.floor(i / 2), Math.floor(j / 2)), 2) * (j < 0 ? 1.7 : .7) + .18 * r2(i, j); o.s = .93; if (i >= 5 && (j > 8 || i > 23) || i >= 4 && j < -3) o.h = Math.min(o.h, .5); }); };
/** 7: a board with a chip on either side */
export const board = () => pose((o, n, i, j) => { const l = Math.abs(i + 19) <= 6 && Math.abs(j) <= 6, r = Math.abs(i - 19) <= 6 && Math.abs(j) <= 6; o.h = .1; o.s = .985; o.dead = .55; if (l || r) { o.dead = 0; o.h = 1.1; o.s = 1; o.mu = (l ? i + 25 : i - 13) + .5; o.mv = j + 6.5; } });
/** 8: one die = 100 million won. 2,069 dies are missing, 320 stand. thr -1 and -2: only in 2025 */
export const LOSS = 2069, SALES = 320, SALES0 = 103, PIT = [11.6, 0], REV = [-25.4, 5];
export const gray = () => { const near = (c, not) => CELLS.map(([i, j], n) => [Math.hypot(i - c[0], j - c[1]), n]).filter(q => !not || !not.has(q[1])).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[1]);
  const rev = near(REV).slice(0, SALES), rs = new Map(rev.map((n, k) => [n, k])), pit = new Set(near(PIT, rs).slice(0, LOSS));
  return pose((o, n, i, j) => { o.y = -9; o.h = 9.1; o.s = .955; o.dead = 1; if (pit.has(n)) { o.h = .2; o.dead = .9; o.thr = -2; } else if (rs.has(n)) { o.h = 11.74; o.dead = 0; o.glow = .2; o.col = 2; o.thr = rs.get(n) < SALES0 ? 0 : -1; } }); };
/** 9: the ring. The floor of the hole comes up in one piece; the ropes are NVIDIA's amber, the two small chips are the two companies */
export const CHIP = { x: 1.75, ry: .62, w: 1.1 };
export const ring = () => { const p = [], own = new Map(), idx = new Map(CELLS.map((c, n) => [c[0] + ',' + c[1], n])), at = (i, j) => idx.get(i + ',' + j);
  for (let a = 0; a < 24; a++) for (let b = 0; b < 24; b++) own.set(at(a, b - 12), { x: (a - 11.5) * .8, y: -1.8, z: (b - 11.5) * .8, h: 1.8, s: .786, grp: 5 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) p.push({ x: x * 9.3, y: 0, z: z * 9.3, h: 4.6, s: .42, grp: 5 });
  // the ropes are drawn one side after the other, three at a time
  [1.5, 2.7, 3.9].forEach((y, k) => [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([x, z], s) => p.push({ x: x * 9.3, y, z: z * 9.3, h: .055, sx: z ? 18.4 : .055, sz: z ? .055 : 18.4, glow: 1.2, col: 3, thr: 100 + s + k * .3, grp: 5 })));
  // a chip stands on its edge: its top face, with the floor plan on it, looks at us
  [-1, 1].forEach(s => p.push({ x: s * CHIP.x, y: 1.09, z: 0, h: .42, sx: CHIP.w * 2, sz: 2.6, rx: Math.PI / 2, ry: CHIP.ry, glow: .5, col: s < 0 ? 1 : 2, grp: 5 }));
  p.forEach((q, k) => own.set(at(3 + k, k < 16 ? 13 : 14), q));
  return pose((o, n, i, j) => { const q = own.get(n); if (q) Object.assign(o, q); else Object.assign(o, { y: -23, h: 9.1, s: .955, dead: 1, thr: 1999 }); }); };
