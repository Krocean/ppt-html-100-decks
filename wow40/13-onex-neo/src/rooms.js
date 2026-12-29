// the other places of the knitted world: the ball, the hand, the kitchens, the house, the shutter, the empty floor
import * as THREE from 'three';
import { knit, yarn, Cloth, Strand, Swatch, PAL, blend, PAGE, only } from './knit.js';
import { lathe, tube, plane, curve2 } from './shapes.js';
import { seeded, mix, clamp, smoother, smooth, span, hash } from './stage.js';
const TAU = Math.PI * 2, OAT = blend(PAL.oat, '#ffffff', .18), NIGHTC = blend(PAL.char, '#0d0b0c', .45);
const pillow = (w, h, d, o, r = .07) => lathe([[.0, 0], [w * .55, 0], [w - r, .0], [w, r], [w, h * .5], [w, h - r], [w - r, h], [w * .55, h], [.0, h]], d / w, 7, o);
/** several static yarn tubes in one mesh. curves: [{pts, r}] */
export function skein(curves, mat, seg, rad = 6) {
  const K = PAGE.away ? 0 : curves.length, m1 = rad + 1, V = K * (seg + 1) * m1, p = new Float32Array(V * 3), n = new Float32Array(V * 3), y = new Float32Array(V * 2), ix = new (V > 65535 ? Uint32Array : Uint16Array)(K * seg * rad * 6), a = new THREE.Vector3(), t = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(), cs = Array.from({ length: m1 }, (_, j) => j / rad * TAU), sn = cs.map(Math.sin), co = cs.map(Math.cos);
  for (let c = 0, v = 0, k = 0; c < K; c++) {
    const { f, r } = curves[c]; let L = c * 3.1, w = null;
    for (let i = 0; i <= seg; i++) {
      const q = f(i / seg), e = f(i / seg + .002); a.set(...q); t.set(e[0] - q[0], e[1] - q[1], e[2] - q[2]).normalize(); up.copy(a).normalize(); if (w) { const X = q[0] - w[0], Y = q[1] - w[1], Z = q[2] - w[2]; L += Math.sqrt(X * X + Y * Y + Z * Z); } w = q; B.crossVectors(t, up).normalize(); N.crossVectors(B, t);
      for (let j = 0; j < m1; j++, v++) { const C = co[j], S = sn[j], X = N.x * C + B.x * S, Y = N.y * C + B.y * S, Z = N.z * C + B.z * S; p[v * 3] = q[0] + X * r; p[v * 3 + 1] = q[1] + Y * r; p[v * 3 + 2] = q[2] + Z * r; n[v * 3] = X; n[v * 3 + 1] = Y; n[v * 3 + 2] = Z; y[v * 2] = L / r; y[v * 2 + 1] = -cs[j]; if (i < seg && j < rad) { const s = v + m1; ix[k++] = v; ix[k++] = v + 1; ix[k++] = s; ix[k++] = v + 1; ix[k++] = s + 1; ix[k++] = s; } }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('yv', new THREE.BufferAttribute(y, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.per = seg * rad * 6; m.count = curves.length; if (!K) m.layers.mask = 0; return m;
}
const put = (g, c) => { g.add(c.mesh); return c; };
const show = (m, on) => { m.visible = on; };

/* ---------- 2: the ball of thirty kilograms ---------- */
export const B2 = { x: 17.75, y: 5.05, a: 1.72, R: .74, k: .0335 }; // pegs: middle, height, half distance ; ball radius ; sag per kilogram
export function ballSet() {
  only(2, 3); const g = new THREE.Group(), st = .075, rw = .0645, X0 = 9.6, W = 14.4, H = 6.5, cols = Math.round(W / st), rows = Math.round(H / rw), nx = Math.round((10.95 - X0) / st), top = 13;
  const sw = new Swatch(cols, rows, PAL.oat); let shown = -1;
  const number = n => { if (n === shown) return; shown = n; sw.fill(nx - 2, top - 4, 100, 40, PAL.oat); const s = String(n), k = 4; sw.text(s, nx + (s.length < 2 ? 32 : 0), top - 18, PAL.cherry, { k }); if (sw.t) sw.t.needsUpdate = true; };
  number(30); sw.text('킬로그램', nx, top + 36, PAL.cherry, { alt: 'T' });
  const wallM = knit({ map: sw.tex(), cols, sheen: .35, solid: true }), wall = put(g, new Cloth(plane([X0, 0, 0], [W, 0, 0], [0, H, 0]), { nu: 8, nv: 6, cols, rows, mat: wallM, hair: 2600, hairLen: .07, seed: 101 }));
  const floorM = knit({ color: blend(PAL.wool, PAL.char, .30), cols: 260, rib: [6, .5, .35], sheen: .3, solid: true }); put(g, new Cloth(plane([7, 0, 6.4], [18, 0, 0], [0, 0, -6.45]), { nu: 4, nv: 4, cols: 330, rows: 130, mat: floorM, shadow: false }));
  // the sling: its stitches stretch with the weight
  const slM = knit({ color: blend(PAL.wool, PAL.char, .18), cols: 26, side: THREE.DoubleSide, sheen: .5 }); let sag = 1; const { a, R } = B2;
  const line = v => { // v 0..1 along the sling, tangents and an arc under the ball
    const cy = -sag + R, d = Math.hypot(a, cy), al = Math.atan2(cy, a), be = Math.asin(Math.min(1, R / d)), len = Math.sqrt(Math.max(0, d * d - R * R)), tx = -a + Math.cos(al - be) * len, ty = Math.sin(al - be) * len, w0 = Math.atan2(ty - cy, tx), arc = R * Math.max(.02, (w0 < 0 ? w0 + Math.PI / 2 : w0 - Math.PI * 1.5) * -1), half = len + arc, m = v <= .5, s = (m ? v : 1 - v) * 2 * half; let x, y;
    if (s <= len) { x = -a + (tx + a) * s / len; y = ty * s / len; } else { const q = w0 < 0 ? w0 + (-Math.PI / 2 - w0) * (s - len) / arc : w0 + (Math.PI * 1.5 - w0) * (s - len) / arc; x = Math.cos(q) * R; y = cy + Math.sin(q) * R; } return [m ? x : -x, y]; };
  const sling = put(g, new Cloth((u, v, p) => { const [x, y] = line(v), e = (u - .5) * 2, near = Math.sin(clamp(v) * Math.PI), wd = .62 * mix(.35, 1, smooth(near * 1.6)); return p.set(B2.x + x, B2.y + y + e * e * .16 * near, .95 + e * wd); }, { nu: 14, nv: 72, cols: 26, rows: 74, mat: slM, hair: 0, seed: 102 }));
  const pegM = new THREE.MeshPhongMaterial({ color: '#4a4039', specular: '#ffe9cc', shininess: 40 }); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.075, 1.5, 6, 16), pegM); c.rotation.x = Math.PI / 2; c.position.set(B2.x + s * a, B2.y + .02, .8); c.castShadow = true; g.add(c); }
  // the ball: windings, no two on the same axis
  const r = seeded(21), rd = yarn({ color: PAL.cherry, depth: .5, fibre: 1.6 }), cv = []; for (let i = 0; i < 118; i++) { const lay = i / 118, fam = Math.floor(i / 9), q = seeded(fam * 13 + 3), z = q() * 2 - 1, an = q() * TAU, s = Math.sqrt(1 - z * z), ax = new THREE.Vector3(s * Math.cos(an), z, s * Math.sin(an)), e1 = new THREE.Vector3(ax.y, -ax.x, .3).cross(ax).normalize(), e2 = new THREE.Vector3().crossVectors(ax, e1), off = ((i % 9) - 4) * .062 + (r() - .5) * .02, Rr = R - .045 + lay * .035 + r() * .012, ph = r() * TAU, w = r() * .03; cv.push({ r: .036, f: t => { const h = t * TAU + ph, o = off + Math.sin(h * 2 + ph) * w, c = Math.sqrt(Math.max(0, Rr * Rr - o * o)); return [0, 1, 2].map(k => e1.getComponent(k) * Math.cos(h) * c + e2.getComponent(k) * Math.sin(h) * c + ax.getComponent(k) * o); } }); }
  const ball = new THREE.Group(), wind = skein(cv, rd, 46, 6), core = new THREE.Mesh(new THREE.SphereGeometry(R - .05, 40, 28), new THREE.MeshLambertMaterial({ color: blend(PAL.cherry, PAL.char, .45) })); core.castShadow = true; ball.add(core, wind); g.add(ball);
  const yM = yarn({ color: PAL.cherry }), tail = new Strand({ seg: 160, rad: 10, mat: yM }); g.add(tail.mesh);
  // marks on the wall: what 30 and 90 do to the same sling
  const mk = yarn({ color: PAL.char }), marks = [30, 90].map(k => { const y = B2.y - k * B2.k, s = new Strand({ seg: 20, rad: 6, mat: mk }); s.set([[B2.x + 2.02, y, .05], [B2.x + 2.7, y + .012, .06], [B2.x + 3.30, y, .05]], .022); g.add(s.mesh); return y; });
  return { group: g, wallM, wall, ball, wind, core, sling, tail, marks, number, setSag(s) { if (Math.abs(s - sag) > 1e-5) { sag = s; sling.update(); } }, sag: () => sag };
}

/* ---------- 3: the hand that is pulled ---------- */
export const H3 = { x: 33.1, z: 1.7 };
export function handSet() {
  only(3, 4); const g = new THREE.Group(), st = .062, rw = .0535, X0 = 24, W = 17, H = 8, cols = Math.round(W / st), rows = Math.round(H / rw);
  const sw = new Swatch(cols, rows, NIGHTC), nx = Math.round((26.75 - X0) / st), ny = 34; sw.text('뼈가 아니라', nx, ny, PAL.oat, { fat: true }); sw.text('힘줄', nx - 2, ny + 20, PAL.cherry, { k: 2, ky: 1, alt: 'F' });
  const wallM = knit({ map: sw.tex(), cols, sheen: .25, solid: true }); put(g, new Cloth(plane([X0, -1, 0], [W, 0, 0], [0, H, 0]), { nu: 8, nv: 6, cols, rows, mat: wallM, hair: 1800, hairLen: .08, seed: 120 }));
  const h = new THREE.Group(); g.add(h); h.position.set(H3.x, -.55, H3.z); h.scale.setScalar(1.12); const skin = () => knit({ color: blend(PAL.oat, PAL.wool, .12), cols: 46, sheen: .7, side: THREE.DoubleSide }), cuff = knit({ color: PAL.char, cols: 60, rib: [2, .5, .6], sheen: .9, side: THREE.DoubleSide });
  const palm = put(h, new Cloth(lathe([[.60, -.2], [.66, .25], [.86, .8], [1.02, 1.5], [1.06, 2.05], [.98, 2.42], [.62, 2.6], [.0, 2.62]], .44, 2.5), { nu: 60, nv: 40, cols: 84, rows: 74, mat: skin(), hair: 900, hairLen: .06, seed: 121 }));
  const cuffC = put(h, new Cloth(lathe([[.70, -1.4], [.74, -.9], [.74, -.2], [.72, .12], [.64, .18]], .72, 2.2), { nu: 48, nv: 16, cols: 72, rows: 40, mat: cuff, hair: 420, hairLen: .06, seed: 122 }));
  const F = [[-.76, 2.12, 1.55, .245, -.07], [-.27, 2.34, 1.95, .262, -.02], [.24, 2.32, 1.82, .258, .03], [.73, 2.06, 1.42, .232, .09]]; const N = 30;
  const fingers = F.concat([[-.84, .72, 1.30, .28, -.72]]).map(([x, y, L, r, lean], i) => {
    const c = Array.from({ length: N + 1 }, () => [0, 0, 0, 0]), th = i === 4; let cu = 0;
    const bend = k => { cu = k; let py = 0, pz = 0; for (let j = 0; j <= N; j++) { const v = j / N, w = k * (th ? 1.0 * smooth(span(v, .02, .3)) + 1.1 * smooth(span(v, .45, .75)) : 1.45 * smooth(span(v, .02, .20)) + 1.75 * smooth(span(v, .34, .54)) + 1.0 * smooth(span(v, .66, .84))); if (j) { py += Math.cos(w) * L / N; pz += Math.sin(w) * L / N; } c[j][0] = py; c[j][1] = pz; c[j][2] = Math.sin(w); c[j][3] = Math.cos(w); } }; bend(.2);
    const cl = Math.cos(lean), sl = Math.sin(lean), at = (v, off, ox, p) => { const q = clamp(v) * N, k = Math.min(N - 1, Math.floor(q)), f = q - k, A = c[k], B = c[k + 1], Y = mix(A[0], B[0], f) - off * mix(A[2], B[2], f), Z = mix(A[1], B[1], f) + off * mix(A[3], B[3], f); p.set(x + ox * cl + Y * sl, y + Y * cl - ox * sl, .02 + Z); return p; };
    const rad = v => { const e = clamp((1 - v) * L / r); return r * (1 + .05 * Math.cos(v * 19)) * Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); };
    const cloth = put(h, new Cloth((u, v, p) => { const w = (u - .5) * TAU, R = rad(v); return at(v, Math.cos(w) * R, Math.sin(w) * R, p); }, { nu: 22, nv: 26, cols: 34, rows: Math.round(L / .038), mat: skin(), hair: 130, hairLen: .055, seed: 130 + i }));
    let last = -1; return { set(k) { if (Math.abs(k - last) > 4e-4) { last = k; bend(k); cloth.update(); } }, front: (v, p) => at(v, rad(v) + .045, 0, p), x, y, cloth };
  });
  const yM = yarn({ color: PAL.cherry }), cords = fingers.map(() => { const s = new Strand({ seg: 54, rad: 8, mat: yM }); h.add(s.mesh); return s; }), rope = new Strand({ seg: 80, rad: 14, mat: yM }), tas = new THREE.Group(); g.add(rope.mesh, tas);
  { const r = seeded(33), cv = Array.from({ length: 26 }, () => { const a = r() * TAU, q = .03 + r() * .10, l = .5 + r() * .12, b = (r() - .5) * .1; return { r: .022, f: t => [Math.cos(a) * q * (.4 + t * 1.1) + b * t * t + .0001, -l * t, Math.sin(a) * q * (.4 + t * 1.1)] }; }); const m = skein(cv, yarn({ color: PAL.cherry }), 8, 5); tas.add(m); const knot = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), new THREE.MeshLambertMaterial({ color: PAL.cherry })); knot.castShadow = true; tas.add(knot); }
  const v = new THREE.Vector3();
  const setKnit = k => { cuffC.mat.u.uProg.value = k >= .28 ? 1e5 : k / .28 * cuffC.rows; palm.mat.u.uProg.value = k >= .62 ? 1e5 : span(k, .22, .62) * palm.rows; fingers.forEach((f, i) => { const q = span(k, .54 + i * .03, .82 + i * .03); f.cloth.mat.u.uProg.value = q >= 1 ? 1e5 : q * f.cloth.rows; f.cloth.mesh.visible = q > 0; }); };
  return { group: g, wallM, setKnit, palm, fingers, hand: h, tas, rope, cords,
    pull(curl, T) { // T: where the tassel is (world)
      fingers.forEach((f, i) => { f.set(clamp(curl[i])); const P = []; for (const q of [.93, .70, .50, .27, .06]) { f.front(q, v); P.push([v.x, v.y, v.z]); } const t = i === 4; P.push(t ? [-.62, .85, .56] : [f.x * .80, 1.75, .56], t ? [-.42, .45, .47] : [f.x * .5, 1.0, .53], [(i - 2) * .07, .30, .50], [(i - 2) * .055, .05, .58]); cords[i].set(P, .034); });
      h.updateMatrixWorld(); v.set(0, .06, .60); h.localToWorld(v); const a = [v.x, v.y, v.z]; const s = Math.sign(T[0] - a[0]); rope.set([[a[0], a[1] + .1, a[2]], a, [a[0] + .15 * s, a[1] - .42, a[2] + .25], [mix(a[0], T[0], .55), a[1] - .30, mix(a[2], T[2], .6)], [T[0] - .22 * s, mix(a[1], T[1], .55), T[2]], [T[0] - .12 * s, T[1] + .22, T[2]], [T[0] - .02 * s, T[1] + .12, T[2]], [T[0], T[1], T[2]]], .075); tas.position.set(...T); } };
}

/* ---------- 4: a wall of kitchens ---------- */
export const Q4 = { c: 12, r: 7, w: 40, h: 34, st: .046, rw: .0405 }; Q4.W = Q4.c * Q4.w * Q4.st; Q4.H = Q4.r * Q4.h * Q4.rw;
const HEAD = { c0: 1, r0: 1, c: 5, r: 3 }, FLAP = { c: 8, r: 3 };
function kitchen(s, x0, y0, seed) { // one kitchen in 40 x 34 stitches, seen from the front
  if (s.away) return; const r = seeded(seed * 7919 + 17), pick = a => a[Math.floor(r() * a.length)], { w, h } = Q4;
  const walls = [PAL.oat, blend(PAL.oat, PAL.wool, .45), PAL.wool, blend(PAL.wool, PAL.char, .45), PAL.char, blend(PAL.cherry, PAL.oat, .72), PAL.cherry, blend(PAL.glow, PAL.oat, .35)], wall = pick(walls), dark = [PAL.char, walls[3], PAL.cherry].includes(wall);
  const main = dark ? pick([PAL.oat, PAL.wool, PAL.glow]) : pick([PAL.char, PAL.cherry, blend(PAL.wool, PAL.char, .5), PAL.wool]), acc = dark ? pick([PAL.oat, PAL.glow]) : pick([PAL.cherry, PAL.char]), light = PAL.glow, F = (x, y, a, b, c) => s.fill(x0 + x, y0 + y, a, b, c), fl = blend(wall, PAL.char, dark ? .45 : .30);
  F(0, 0, w, h, wall); const tile = Math.floor(r() * 4), fy = h - 5; if (tile) for (let j = 0; j < fy; j++) for (let i = 0; i < w; i++) if (tile === 1 ? (i % 6 === 0 && j % 2 === 0) : tile === 2 ? ((i + j) % 8 === 0) : (j % 7 === 3 && i % 4 < 2)) s.put(x0 + i, y0 + j, blend(wall, dark ? PAL.oat : PAL.wool, .28));
  F(0, fy, w, 5, fl); for (let i = r() * 3 | 0; i < w; i += 5) F(i, fy + 1, 1, 4, blend(fl, PAL.char, .3));
  // the row of things along the wall, in a new order each time
  const base = 9 + (r() * 4 | 0), top = fy - base; let x = 1 + (r() * 3 | 0); const it = ['fridge', 'stove', 'sink', 'drawer', 'drawer', 'gap', 'shelf', 'table'].map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); let win = false;
  for (const t of it) {
    const wd = t === 'fridge' ? 7 + (r() * 3 | 0) : t === 'gap' ? 2 + (r() * 4 | 0) : 6 + (r() * 5 | 0); if (x + wd > w - 1) continue;
    if (t === 'fridge') { const fh = 17 + (r() * 6 | 0); F(x, fy - fh, wd, fh, main); F(x, fy - fh + (fh * .35 | 0), wd, 1, wall); F(x + wd - 2, fy - fh + 2, 1, 3, wall); F(x + wd - 2, fy - fh + (fh * .35 | 0) + 2, 1, 5, wall); }
    else if (t === 'gap') { if (r() < .5) { F(x, fy - 5, 1, 5, acc); F(x + 1, fy - 5, 2, 1, acc); } }
    else if (t === 'table') { F(x, top + 2, wd, 1, acc); F(x + 1, top + 3, 1, base - 3, acc); F(x + wd - 2, top + 3, 1, base - 3, acc); F(x + (wd >> 1), top, 2, 2, light); }
    else { F(x, top, wd, 1, acc); F(x, top + 1, wd, base - 1, main); if (t === 'drawer') for (let k = 3; k < base - 1; k += 3) { F(x, top + k, wd, 1, wall); } if (t === 'stove') { F(x + 1, top + 4, wd - 2, base - 6, dark ? PAL.char : light); F(x + 1, top - 3, 4, 3, acc); F(x + 5, top - 2, 1, 1, acc); F(x + 1, 3 + (r() * 3 | 0), wd - 2, 3, main); } if (t === 'sink') { F(x + (wd >> 1), top - 4, 1, 4, acc); F(x + (wd >> 1), top - 4, 3, 1, acc); if (!win) { win = true; const k = 5 + (r() * 3 | 0); F(x, 3, wd, k, light); F(x + (wd >> 1), 3, 1, k, main); F(x, 3 + (k >> 1), wd, 1, main); } } if (t === 'shelf') { F(x, 6, wd, 1, acc); for (let k = 0; k < wd - 1; k += 2) F(x + k, 6 - 1 - (r() * 3 | 0), 1, 4, pick([main, acc, light])); F(x, 7, wd, 1, acc); } }
    x += wd + (r() < .3 ? 1 : 0);
  }
  if (r() < .55) { const lx = 5 + (r() * 30 | 0); F(lx, 0, 1, 3 + (r() * 3 | 0), acc); F(lx - 2, 4, 5, 1, light); F(lx - 1, 3, 3, 1, light); }
}
export function quiltSet() {
  only(4, 5); const g = new THREE.Group(), { c, r, w, h, W, H } = Q4, s = new Swatch(c * w, r * h, PAL.oat), seeds = []; const inHead = (i, j) => i >= HEAD.c0 && i < HEAD.c0 + HEAD.c && j >= HEAD.r0 && j < HEAD.r0 + HEAD.r;
  const seam = (i, j) => { for (let k = 0; k < w; k++) if (k % 4 < 2) { s.put(i * w + k, j * h, PAL.oat); } for (let k = 0; k < h; k++) if (k % 4 < 2) s.put(i * w, j * h + k, PAL.oat); };
  const patch = (i, j, q) => { kitchen(s, i * w, j * h, q); seam(i, j); };
  for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { seeds.push(1 + j * c + i); if (!inHead(i, j)) patch(i, j, 1 + j * c + i); }
  s.fill(HEAD.c0 * w, HEAD.r0 * h, HEAD.c * w, HEAD.r * h, OAT); s.text('같은 부엌은', HEAD.c0 * w + 13, HEAD.r0 * h + 15, PAL.cherry, { k: 2, fat: true }); s.text('하나도 없다', HEAD.c0 * w + 13, HEAD.r0 * h + 54, PAL.cherry, { k: 2, fat: true });
  const m = knit({ map: s.tex(), cols: c * w, sheen: .4, hole: true });
  const puff = (u, v) => { const x = u * c, y = (1 - v) * r, i = Math.min(c - 1, Math.floor(x)), j = Math.min(r - 1, Math.floor(y)); let a = x - i, b = y - j; if (inHead(i, j)) { a = (x - HEAD.c0) / HEAD.c; b = (y - HEAD.r0) / HEAD.r; const e = Math.min(a * HEAD.c, (1 - a) * HEAD.c, b * HEAD.r, (1 - b) * HEAD.r); return .13 * (1 - Math.exp(-e * 7)); } const e = Math.min(a, 1 - a, b, 1 - b); return (.10 + .04 * hash(i * 3 + j * 17)) * (1 - Math.exp(-e * 7)); };
  const cl = put(g, new Cloth(plane([-W / 2, -H / 2, 0], [W, 0, 0], [0, H, 0], (p, u, v) => { p.z += puff(u, v) + .10 * Math.sin(u * 9 + 1) * Math.sin(v * 5); }), { nu: c * 10, nv: r * 9, cols: c * w, rows: r * h, mat: m, hair: 3200, hairLen: .06, seed: 140 }));
  // the one patch that comes open
  const fm = knit({ map: s.t, cols: c * w, sheen: .4, side: THREE.DoubleSide }), fw = w * Q4.st, fh = h * Q4.rw, fx = -W / 2 + FLAP.c * fw, fy = H / 2 - (FLAP.r + 1) * fh; let open = 0;
  const flap = put(g, new Cloth((u, v, p) => { const R = .32, L = v * fh, cut = fh * (1 - open); let y = L, z = .12; if (L > cut) { const a = (L - cut) / R; if (a < 3.4) { y = cut + Math.sin(a) * R; z = .12 + (1 - Math.cos(a)) * R; } else { y = cut + Math.sin(3.4) * R - (a - 3.4) * R * .96; z = .12 + (1 - Math.cos(3.4)) * R + (a - 3.4) * R * .26; } } return p.set(fx + u * fw, fy + y, z + .09 * hash(FLAP.c * 3 + FLAP.r * 17) * (Math.sin(u * Math.PI))); }, { nu: 12, nv: 40, cols: w, rows: h, mat: fm, st0: [FLAP.c * w, (r - 1 - FLAP.r) * h] }));
  const yM = yarn({ color: PAL.cherry }), rip = new Strand({ seg: 160, rad: 10, mat: yM }); g.add(rip.mesh);
  const wants = i => { };
  return { group: g, m, fm, cl, flap, rip, seeds, inHead, center: [fx + fw / 2, fy + fh / 2], fw, fh, fx, fy, setOpen(o) { if (Math.abs(o - open) > 1e-4) { open = o; flap.update(); } m.u.uHole.value.set((FLAP.c + .5) * w, (r - 1 - FLAP.r + .5) * h, w / 2 - .6, o > 0 ? h / 2 - .6 : 0); },
    reseed(list) { let ch = false; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const k = j * c + i, q = 1 + k + (list[k] || 0) * 97; if (seeds[k] !== q && !inHead(i, j)) { seeds[k] = q; patch(i, j, q); ch = true; } } if (ch) s.t.needsUpdate = true; } };
}
