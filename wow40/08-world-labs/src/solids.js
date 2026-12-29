/* solids.js : the store of words (letters as big as houses), the picture frame, the cups */
import * as THREE from 'three';
import glyphs from './glyphs.json';
import { seeded } from './stage.js';
import { OPEN } from './engine.js';
const cache = {};
function shapeOf(ch) {
  const g = glyphs.glyphs.find(q => q.ch === ch), paths = []; let p = null;
  for (const c of g.d) { if (c[0] === 'M') { p = new THREE.Path(); p.moveTo(c[1], c[2]); paths.push(p); } else if (c[0] === 'L') p.lineTo(c[1], c[2]); else if (c[0] === 'Q') p.quadraticCurveTo(c[1], c[2], c[3], c[4]); else if (c[0] === 'C') p.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]); }
  const info = paths.map(q => { const pts = q.getPoints(8); return { q, pts, a: Math.abs(THREE.ShapeUtils.area(pts)) }; }).filter(i => i.a > 1e-5).sort((a, b) => b.a - a.a), out = [];
  const inside = (pt, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const A = poly[i], B = poly[j]; if ((A.y > pt.y) !== (B.y > pt.y) && pt.x < (B.x - A.x) * (pt.y - A.y) / (B.y - A.y) + A.x) r = !r; } return r; };
  const mid = pts => { const a = pts[0], b = pts[1], c = pts[2]; return { x: (a.x * 2 + b.x + c.x) / 4, y: (a.y * 2 + b.y + c.y) / 4 }; };
  info.forEach((m, i) => { let up = null, d = 0; for (let j = i - 1; j >= 0; j--) if (inside(m.pts[0], info[j].pts) || inside(mid(m.pts), info[j].pts) && inside(m.pts[1], info[j].pts)) { up = info[j]; d = up.d + 1; break; } m.d = d; if (d % 2 === 0) { m.s = new THREE.Shape(); m.s.curves = m.q.curves; out.push(m.s); } else up.s.holes.push(m.q); });
  return { shapes: out, adv: g.adv };
}
/** the same solid as THREE.ExtrudeGeometry with one step of bevel inwards and seven pieces to a curve, but straight into typed arrays.
 *  Four rings one behind the other: drawn in by the bevel, full, full, drawn in; a lid at each end (no uv: nobody reads it) */
function extrude(shapes, depth, bevel) {
  const parts = shapes.map(s => {
    const { shape, holes } = s.extractPoints(7), rings = [THREE.ShapeUtils.isClockWise(shape) ? shape : shape.reverse(), ...holes.map(h => THREE.ShapeUtils.isClockWise(h) ? h.reverse() : h)]; rings.forEach(thin);
    const small = rings.map(q => q.map((p, i) => drawnIn(q[(i || q.length) - 1], p, q[(i + 1) % q.length], bevel))), n = rings.reduce((m, q) => m + q.length, 0), xy = new Float64Array(n * 4); let k = 0;
    for (const set of [small, rings]) for (const q of set) for (const p of q) { xy[k++] = p.x; xy[k++] = p.y; }
    return { n, xy, at: rings.map(q => q.length), faces: THREE.ShapeUtils.triangulateShape(small[0], small.slice(1)) };
  });
  const count = parts.reduce((m, p) => m + p.faces.length * 6 + p.n * 18, 0), P = new Float32Array(count * 3), M = new Float32Array(count * 3), Z = [-bevel, 0, depth, depth + bevel]; let o = 0;
  for (const { n, xy, at, faces } of parts) {
    const v = (ring, i) => { const q = (ring === 1 || ring === 2 ? n + i : i) * 2; P[o++] = xy[q]; P[o++] = xy[q + 1]; P[o++] = Z[ring]; }, tri = (r1, a, r2, b, r3, c) => { v(r1, a); v(r2, b); v(r3, c); across(P, M, o - 9); };
    for (const f of faces) tri(0, f[2], 0, f[1], 0, f[0]); for (const f of faces) tri(3, f[0], 3, f[1], 3, f[2]);
    let l = 0; for (const m of at) { for (let i = m - 1; i >= 0; i--) { const j = l + i, k = l + (i || m) - 1; for (let s = 0; s < 3; s++) { tri(s, j, s, k, s + 1, j); tri(s, k, s + 1, k, s + 1, j); } } l += m; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 3)); return g;
}
/** no two neighbours in one place */
function thin(q) { let p = q[0]; for (let i = 1; i <= q.length; i++) { const k = i % q.length, c = q[k], x = c.x - p.x, y = c.y - p.y, m = 1e-10 * Math.max(Math.abs(c.x), Math.abs(c.y), Math.abs(p.x), Math.abs(p.y)); if (x * x + y * y <= m * m) { q.splice(k, 1); i--; } else p = c; } }
/** the corner b between a and c, moved inwards by d from both edges */
function drawnIn(a, b, c, d) {
  const px = b.x - a.x, py = b.y - a.y, nx = c.x - b.x, ny = c.y - b.y, l2 = px * px + py * py, turn = px * ny - py * nx, E = Number.EPSILON; let x, y, k = 1;
  if (Math.abs(turn) > E) {
    const pl = Math.sqrt(l2), nl = Math.sqrt(nx * nx + ny * ny), ax = a.x - py / pl, ay = a.y + px / pl, f = ((c.x - ny / nl - ax) * ny - (c.y + nx / nl - ay) * nx) / turn; x = ax + px * f - b.x; y = ay + py * f - b.y; const q = x * x + y * y; if (q > 2) k = Math.sqrt(q / 2);
  } else if (px > E ? nx > E : px < -E ? nx < -E : Math.sign(py) === Math.sign(ny)) { x = -py; y = px; k = Math.sqrt(l2); } else { x = px; y = py; k = Math.sqrt(l2 / 2); }
  return new THREE.Vector2(b.x + x / k * -d, b.y + y / k * -d);
}
/** the normal of the triangle at P[o], for its three corners */
function across(P, M, o) {
  const bx = P[o + 3], by = P[o + 4], bz = P[o + 5], cx = P[o + 6] - bx, cy = P[o + 7] - by, cz = P[o + 8] - bz, ax = P[o] - bx, ay = P[o + 1] - by, az = P[o + 2] - bz, x = Math.fround(cy * az - cz * ay), y = Math.fround(cz * ax - cx * az), z = Math.fround(cx * ay - cy * ax), k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
  for (let i = o; i < o + 9; i += 3) { M[i] = x * k; M[i + 1] = y * k; M[i + 2] = z * k; }
}
export function letter(ch, depth = .34, bevel = .012) {
  const k = ch + depth; if (cache[k]) return cache[k]; const { shapes, adv } = shapeOf(ch);
  const g = extrude(shapes, depth, bevel); g.computeBoundingBox(); return (cache[k] = { g, adv, box: g.boundingBox });
}
export const advOf = ch => ch === ' ' ? .34 : (glyphs.glyphs.find(q => q.ch === ch) || { adv: .9 }).adv;

export const FLOOR = -2.6;
export function store(so) {
  const g = so.group('store'), m = so.mat([.62, .60, .55], { rough: .72, side: THREE.FrontSide }), add = (geo, mat, x, y, z, ns) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.userData.noShadow = !!ns; g.add(q); return q; };
  // the title, facing the frame: read from the painted side, seen from behind on the way in
  const H = 2.82, rows = [['AI는', 5.52, .2, -.04], ['어둠 속의', 2.80, 0, -.25], ['글쟁이다', .05, .1, -.06]], left = 3.55;
  rows.forEach(([txt, y, zz, dx], ri) => { let x = dx; [...txt].forEach((ch, i) => { const sp = ri === 2 && i === 2 ? .10 : 0; x += sp; if (ch !== ' ') { const l = letter(ch), q = new THREE.Mesh(l.g, m); q.scale.setScalar(H); q.rotation.y = Math.PI + [0, .05, -.04, .03, -.02][(i + ri) % 5]; q.rotation.z = [0, .012, -.016, .01][(i * 2 + ri) % 4]; q.position.set(left - x * H, FLOOR + .5 + y, 16.6 + zz + ((i * 7 + ri * 3) % 4) * .12); g.add(q); } x += advOf(ch) * .985; }); });
  // loose words all over the hall
  const r = seeded(21), bag = [...'말글뜻낱우리는기계에게세계를보여줄어떤것'];
  const put = [[-10.4, 0, 6.5, .9, 3.4, 0], [9.8, 0, 7.5, -.8, 3.8, 0], [10.6, 0, 13, -.5, 4.6, 0], [-7.4, 0, 3.6, 1.35, 2.2, .1], [7.3, 0, 3.9, -1.2, 2.4, -.1], [-11, 0, 30, 2.7, .05, 0], [4.2, 0, 26.5, 3.4, 4.4, 0], [10.5, 0, 24, -2.2, 4, 0], [-1.9, 0, 28, 2.9, 3.2, 0], [10.2, 4.3, 13, -.7, 2.8, -.06], [5.1, 0, 9.7, -.35, 1.5, 0], [4.9, 0, 6.8, -.6, 1.0, 0]];
  put.forEach(([x, y, z, ry, h, rz], i) => { const l = letter(bag[i % bag.length]), q = new THREE.Mesh(l.g, m); q.scale.setScalar(h); q.rotation.set(0, ry + Math.PI, rz); q.position.set(x + Math.cos(ry) * .45 * h, FLOOR + y - l.box.min.y * h, z); g.add(q); });
  for (let i = 0; i < 16; i++) { const l = letter(bag[(i * 5 + 3) % bag.length]), q = new THREE.Mesh(l.g, m), h = .8 + r() * 1.5, a = r() * 6.28, sd = i % 2 ? 1 : -1; q.scale.setScalar(h); q.rotation.set(-Math.PI / 2, 0, a); q.position.set(sd > 0 ? 4.6 + r() * 6 : -7.2 - r() * 4, FLOOR + .01, 4 + r() * 10); g.add(q); }
  // the room
  const wall = so.mat([.17, .19, .25], { rough: .9 }), floor = so.mat([.26, .27, .31], { rough: .42, bump: .6 }), W = 13, Hh = 12.5, Z = 32, P = (w, h) => new THREE.PlaneGeometry(w, h);
  let q = add(P(W * 2, Z), floor, 0, FLOOR, Z / 2, 1); q.rotation.x = -Math.PI / 2; q = add(P(W * 2, Z), wall, 0, FLOOR + Hh, Z / 2, 1); q.rotation.x = Math.PI / 2;
  q = add(P(Z, Hh), wall, -W, FLOOR + Hh / 2, Z / 2, 1); q.rotation.y = Math.PI / 2; q = add(P(Z, Hh), wall, W, FLOOR + Hh / 2, Z / 2, 1); q.rotation.y = -Math.PI / 2;
  q = add(P(W * 2, Hh), wall, 0, FLOOR + Hh / 2, Z, 1); q.rotation.y = Math.PI;
  front(so, g, wall, W, Hh); g.children.forEach(c => { if (c.material !== m) c.renderOrder = 1; }); // what is hidden behind the letters comes after them
  return g;
}
function front(so, g, mat, W, Hh) { // the wall with the hole of the frame
  const s = new THREE.Shape(); s.moveTo(-W, FLOOR); s.lineTo(W, FLOOR); s.lineTo(W, FLOOR + Hh); s.lineTo(-W, FLOOR + Hh); const h = new THREE.Path(), [a, b] = OPEN; h.moveTo(-a, -b); h.lineTo(-a, b); h.lineTo(a, b); h.lineTo(a, -b); s.holes.push(h);
  const q = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); q.position.z = .001; q.userData.noShadow = true; q.userData.front = true; g.add(q); g.userData.front = q; return q;
}
export { front };
/** a moulded frame, mitred, the same on both sides. o: outwards, z: depth */
export function frame(so) {
  const prof = [[0, -.075], [.012, -.10], [.035, -.105], [.05, -.085], [.075, -.082], [.10, -.10], [.135, -.135], [.17, -.14], [.195, -.12], [.205, -.07], [.205, .07], [.195, .12], [.17, .14], [.135, .135], [.10, .10], [.075, .082], [.05, .085], [.035, .105], [.012, .10], [0, .075], [0, -.075]], pos = [], nor = [], uv = [], [a, b] = OPEN;
  const C = o => [[-a - o, -b - o], [a + o, -b - o], [a + o, b + o], [-a - o, b + o]], out = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let s = 0; s < 4; s++) for (let i = 0; i < prof.length - 1; i++) {
    const [o0, z0] = prof[i], [o1, z1] = prof[i + 1], A = C(o0), B = C(o1), n2 = (s + 1) % 4, no = [z1 - z0, -(o1 - o0)], m = Math.hypot(...no), N = [out[s][0] * no[0] / m, out[s][1] * no[0] / m, no[1] / m];
    const v = [[...A[s], z0], [...A[n2], z0], [...B[n2], z1], [...A[s], z0], [...B[n2], z1], [...B[s], z1]]; v.forEach(q => { pos.push(...q); nor.push(...N); uv.push(q[0], q[1]); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mat = so.mat([.80, .72, .58], { rough: .45, env: 1, uniforms: { uClip: { value: 0 }, uDust: { value: 0 } } }), q = new THREE.Mesh(g, mat), G = so.group('frame'); q.userData.noShadow = true; G.add(q); G.mat = mat; return G;
}

/* ---------- scene 3: a table, two cups; the shadow of the first cup is a sentence ---------- */
export const CUPR = .33, TABLE = -12, CUP = [-2.25, TABLE, .55], CUP2 = [-1.25, TABLE, 2.35], CUPH = .92;
export function table(so) {
  const G = so.group('table'), m = so.mat([.86, .80, .70], { rough: .3, bump: .35, env: .16 }), m2 = so.mat([.72, .34, .20], { rough: .4, bump: .4, env: .16 }), f = so.mat([.80, .72, .58], { rough: .7, kind: 2, bump: .7 });
  const pr = [[0, .0], [.30, .0], [.33, .02], [.345, .06], [.40, .28], [.445, .58], [.465, .90], [.455, .92], [.435, .90], [.41, .58], [.365, .30], [.30, .10], [0, .08]].map(p => new THREE.Vector2(...p));
  const cup = (p, mat, a) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.LatheGeometry(pr, 56), mat), h = new THREE.Mesh(new THREE.TorusGeometry(.215, .048, 14, 34, Math.PI * 1.25), mat); h.position.set(.44, .50, 0); h.rotation.z = -Math.PI * .62; h.scale.set(1, 1.15, 1); g.add(c, h); g.position.set(...p); g.rotation.y = a; G.add(g); return g; };
  cup(CUP, m, 2.6).traverse(o => { o.userData.noShadow = true; }); cup(CUP2, m2, .5);
  const q = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), f); q.rotation.x = -Math.PI / 2; q.position.set(0, TABLE, 0); q.userData.noShadow = true; q.renderOrder = 1; G.add(q);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#fff'; g.font = '200px Title'; g.textBaseline = 'middle'; g.textAlign = 'left'; const s = '탁자 위에 컵이 있다', w = g.measureText(s).width; g.setTransform(1980 / w, 0, 0, 1, 30, 136); g.fillText(s, 0, 0);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; so.u.uWord.value = t;
  so.u.uCupA.value.set(CUP[0], TABLE, CUP[2], 0); so.u.uCupB.value.set(CUP2[0], TABLE, CUP2[2], 0); return G;
}
/* ---------- scene 8: the wall with the lights on ---------- */
export function litwall(so) { const G = so.group('wall'), m = so.mat([.40, .066, .040], { rough: .9, bump: .8 }), f = so.mat([.15, .085, .06], { rough: .5, bump: .6 }); front(so, G, m, 18, 14); const q = new THREE.Mesh(new THREE.PlaneGeometry(36, 30), f); q.rotation.x = -Math.PI / 2; q.position.set(0, FLOOR, 15); q.userData.noShadow = true; G.add(q); return G; }
/* ---------- scene 9: a sentence that lies on the floor of a dark hall ---------- */
export const ASK = [0, -9, -20], ASKH = 1.62, LINES = [['우리는 기계에게', 1.62], ['어떤 세계를', -.18], ['보여 줄 것인가', -1.98]];
export function askLayout() { const out = []; LINES.forEach(([s, z]) => { let w = 0; for (const c of s) w += advOf(c); let x = -w / 2; for (const c of s) { if (c !== ' ') out.push([c, x * ASKH, z]); x += advOf(c); } }); return out; }
export function ask(so) {
  const G = so.group('ask'), m = so.mat([.60, .58, .54], { rough: .7, side: THREE.FrontSide }), f = so.mat([.30, .31, .36], { rough: .5, bump: .7 });
  askLayout().forEach(([c, x, z], i) => { const l = letter(c), q = new THREE.Mesh(l.g, m), h = [.55, .8, .62, .95, .7][(i * 3) % 5]; q.scale.set(ASKH, ASKH, ASKH * h); q.rotation.x = -Math.PI / 2; q.position.set(ASK[0] + x, ASK[1], ASK[2] - z + .55); q.userData.h = h; G.add(q); });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), f); q.rotation.x = -Math.PI / 2; q.position.set(...ASK); q.userData.noShadow = true; q.renderOrder = 1; G.add(q); return G;
}
export const askTop = i => ASK[1] + (.34 + .012) * [.55, .8, .62, .95, .7][(i * 3) % 5] * ASKH;
