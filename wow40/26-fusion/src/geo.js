import * as THREE from 'three';
/* the shape of the machine: every ring in this deck has the same main radius and the same D */
export const R0 = 13, TAU = Math.PI * 2;
export const WALL = { a: 3.7, k: 1.36, d: .32 }, PLASMA = { a: 2.85, k: 1.4, d: .4 }, COIL = { a: 4.9, k: 1.26, d: .42 };
export const dee = (s, th, g = 0) => [(s.a + g) * Math.cos(th + s.d * Math.sin(th)), (s.a + g) * s.k * Math.sin(th)];
/** a point of the torus: ph runs to the left when you travel along the inside */
export const torus = (ph, rho, y, out = new THREE.Vector3()) => out.set((R0 + rho) * Math.cos(ph), y, -(R0 + rho) * Math.sin(ph));
/** points of a D at equal distances along the curve, with the outward normal */
export function deeEven(s, n) {
  const P = [], N = 720; let len = 0; for (let i = 0; i <= N; i++) { const th = i / N * TAU, [x, y] = dee(s, th); if (i) len += Math.hypot(x - P[i - 1].x, y - P[i - 1].y); P.push({ x, y, th, l: len }); }
  const out = []; let j = 0; for (let i = 0; i < n; i++) { const L = i / n * len; while (P[j + 1].l < L) j++; const u = (L - P[j].l) / (P[j + 1].l - P[j].l), a = P[j], b = P[j + 1], tx = b.x - a.x, ty = b.y - a.y, q = Math.hypot(tx, ty); out.push({ x: a.x + tx * u, y: a.y + ty * u, th: a.th + (b.th - a.th) * u, nx: ty / q, ny: -tx / q, seg: len / n }); }
  return out;
}
/** the skin of a torus: position is made in the vertex shader from uv, so that it can breathe */
export function skin(nu, nv) {
  const uv = new Float32Array((nu + 1) * (nv + 1) * 2), pos = new Float32Array((nu + 1) * (nv + 1) * 3), ix = []; let k = 0;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv; k++; }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
/** a D-shaped magnet: a chamfered bar bent along the D. x = outward, y = up, z = thickness. aS: way along the D (for bolts and bands) */
export function coilGeometry(s = COIL, w = .72, t = .56, n = 72) {
  const P = deeEven(s, n), c = .16, prof = [[-w, -t + c], [-w, t - c], [-w + c, t], [w - c, t], [w, t - c], [w, -t + c], [w - c, -t], [-w + c, -t]], m = prof.length;
  const pos = [], nor = [], way = [], ix = []; let v = 0;
  for (let e = 0; e < m; e++) { // each face of the bar has its own vertices: hard edges
    const A = prof[e], B = prof[(e + 1) % m], dx = B[0] - A[0], dz = B[1] - A[1], q = Math.hypot(dx, dz), nr = -dz / q, nz = dx / q; const base = v;
    for (let i = 0; i <= n; i++) { const p = P[i % n]; for (const C of [A, B]) { pos.push(p.x + p.nx * C[0], p.y + p.ny * C[0], C[1]); nor.push(p.nx * nr, p.ny * nr, nz); way.push(i / n, C[0] / w, C[1] / t); v++; } }
    for (let i = 0; i < n; i++) { const a = base + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('way', new THREE.Float32BufferAttribute(way, 3)); g.setIndex(ix);
  return g;
}
/** boxes and cylinders glued into one geometry */
export function merge(list) {
  const pos = [], nor = [], way = []; for (let g of list) { g = g.index ? g.toNonIndexed() : g; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) way.push(.5, 0, 0); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('way', new THREE.Float32BufferAttribute(way, 3)); return o;
}
export const box = (w, h, d, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
/** the one person, 1 unit tall, feet at 0, facing -z (baked once from blended round cones: .build/man.mjs) */
export function person(d) {
  const raw = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer, p = new Int16Array(raw(d.p)), m = new Int8Array(raw(d.m)), pos = new Float32Array(d.n * 3), nor = new Float32Array(d.n * 3), way = new Float32Array(d.n * 3);
  for (let i = 0; i < d.n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p[i * 3 + k] / 30000; nor[i * 3 + k] = m[i * 4 + k] / 127; } way[i * 3] = m[i * 4 + 3]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('way', new THREE.BufferAttribute(way, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw(d.i)), 1)); return g;
}
