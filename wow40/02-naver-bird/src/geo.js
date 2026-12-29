/* The birds. Half a wing span = 1. x: right, y: up, z: forward (beak).
 * Swarm bird: 11 triangles. Feathered bird: every flight feather is a leaf of its own, so that a wing can brush the lens.
 * Attributes: position (open wing), ap = where the feather sits on the folded wing, k = (part, along the feather, across it, seed)
 *   part 0 body, 1 wing, 2 tail, 3 head, 4 beak, 5 leg, 6 eye */
import * as THREE from 'three';

export function swarmGeometry(n) {
  const V = [], K = [], F = [], tri = (a, b, c, part) => { for (const p of [a, b, c]) { V.push(p[0], p[1], p[2]); F.push(...(p[3] || p)); K.push(part, Math.abs(p[0]), 0, 0); } };
  for (const s of [-1, 1]) {
    const Q = (x, z, fx, fy, fz) => [x * s, 0, z, [fx * s, fy, fz]];
    const a = Q(.05, .22, .05, .03, .2), b = Q(.05, -.2, .03, .03, -.3), c = Q(.45, .29, .17, 0, .14), d = Q(.47, -.17, .1, .02, -.3), f = Q(.76, .15, .15, 0, -.22), e = Q(1, -.16, .05, .01, -.78), g1 = Q(.82, -.11, .09, .01, -.5), g2 = Q(.87, -.28, .06, .01, -.7), g3 = Q(.7, -.12, .1, .01, -.42), g4 = Q(.68, -.3, .07, .01, -.58);
    tri(a, c, b, 1); tri(b, c, d, 1); tri(c, f, d, 1); tri(f, e, g1, 1); tri(f, g2, g3, 1); tri(f, g4, d, 1);
  }
  tri([0, .02, .43], [-.075, 0, .1], [.075, 0, .1], 0); tri([-.075, 0, .1], [0, 0, -.32], [.075, 0, .1], 0);
  tri([0, 0, -.2], [-.1, 0, -.52], [.1, 0, -.52], 2); tri([0, .07, .12], [0, -.075, .08], [0, .01, -.3], 0);
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n;
  g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 4)); g.setAttribute('ap', new THREE.Float32BufferAttribute(F, 3)); return g;
}

export function featherGeometry(n, fine = 1) {
  const V = [], A = [], K = [], I = []; let c = 0;
  const put = (p, q, part, l, w, seed) => { V.push(...p); A.push(...q); K.push(part, l, w, seed); return c++; };
  const SEG = fine > 1 ? 9 : fine ? 5 : 3;
  /** one feather: root + angle (0 = outwards along x, PI/2 = straight back) in the open wing and in the folded one */
  function feather(s, part, o, f, len, wid, seed, lift = 0, sweep = .12) {
    const at = (m, l, w, fold) => {
      const bend = sweep * l * l * (fold ? .3 : 1), ang = m.a + bend, dx = Math.cos(ang), dz = -Math.sin(ang), L = (m.len || len) * l, W = (m.wid || wid) * w;
      return [(m.x + dx * L - dz * W * -1) * s, m.y + (lift + .05 * l * l * (part === 1 ? 1 : 0)) - .012 * Math.abs(w), m.z + dz * L + dx * W * 1];
    };
    let prev = null;
    for (let i = 0; i <= SEG; i++) {
      const l = i / SEG, prof = Math.pow(Math.sin(Math.PI * Math.min(1, .13 + .87 * Math.pow(l, .78))), .55) * (l > .985 ? .12 : 1), lead = .36, trail = .64;
      const row = [put(at(o, l, prof * lead, 0), at(f, l, prof * lead, 1), part, l, 1, seed), put(at(o, l, 0, 0), at(f, l, 0, 1), part, l, 0, seed), put(at(o, l, -prof * trail, 0), at(f, l, -prof * trail, 1), part, l, -1, seed)];
      if (prev) for (const j of [0, 1]) I.push(prev[j], row[j], prev[j + 1], prev[j + 1], row[j], row[j + 1]);
      prev = row;
    }
  }
  const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 4375.5; return x - Math.floor(x); }, mixp = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u });
  const sh = { x: .055, y: .02, z: .17 }, el = { x: .24, y: .02, z: .1 }, wr = { x: .47, y: .02, z: .235 }, ht = { x: .64, y: .02, z: .16 };         // open arm
  const fsh = { x: .075, y: .045, z: .16 }, fel = { x: .1, y: .02, z: -.06 }, fwr = { x: .1, y: .015, z: .15 }, fht = { x: .115, y: -.005, z: .02 }; // folded arm
  for (const s of [-1, 1]) {
    const NP = 10, NS = fine ? 11 : 8;
    for (let i = 0; i < NP; i++) { const u = i / (NP - 1), o = mixp(wr, ht, u), f = mixp(fwr, fht, u); o.a = 1.36 - 1.12 * Math.pow(u, .85); f.a = 1.5 + .03 * u; f.y -= .012 * u; f.len = .4 + .3 * u; f.wid = .06; const len = .34 + .2 * Math.sin(Math.PI * (.22 + .5 * u)) - (i === NP - 1 ? .05 : 0); feather(s, 1, o, f, len, .088 - .022 * u, i + 1 + rnd(i) * .5, .004 * i); }
    for (let i = 0; i < NS; i++) { const u = i / (NS - 1), o = u < .45 ? mixp(sh, el, u / .45) : mixp(el, wr, (u - .45) / .55), f = u < .45 ? mixp(fsh, fel, u / .45) : mixp(fel, fwr, (u - .45) / .55); o.a = 1.66 - .24 * u; f.a = 1.46 + .06 * u; f.y += .02 * (1 - u); f.len = .3 + .1 * u; f.wid = .075; feather(s, 1, o, f, .3 + .05 * u + .03 * Math.sin(u * 9), .1, 20 + i + rnd(i + 40) * .5, .002 + .003 * i, .02); }
    if (fine) for (let r = 0; r < 2; r++) { const NC = 12; for (let i = 0; i < NC; i++) { const u = i / (NC - 1), pt = (S, E, W, H) => u < .3 ? mixp(S, E, u / .3) : u < .72 ? mixp(E, W, (u - .3) / .42) : mixp(W, H, (u - .72) / .28), o = pt(sh, el, wr, ht), f = pt(fsh, fel, fwr, fht); o.z += .025 - r * .01; o.a = 1.62 - .5 * u - (u > .72 ? 1.3 * (u - .72) : 0); f.a = 1.48; f.y += .012 + .008 * r; f.len = .16; feather(s, 1, o, f, (r ? .11 : .19) * (1 - .15 * u), .078, 60 + r * 20 + i + rnd(i + r * 9) * .5, .012 + .008 * r, .02); } }
    { const N = 6; let prev = null; const pts = [sh, el, wr, ht], fp = [fsh, fel, fwr, fht]; for (let i = 0; i < 4; i++) { const o = pts[i], f = fp[i], th = [.05, .042, .032, .012][i]; const row = [put([o.x * s, .02 + th * .5, o.z], [f.x * s, f.y + th * .7, f.z], 1, .1, .5, 99), put([o.x * s, .01, o.z + th], [f.x * s + .012 * s, f.y, f.z + th * .5], 1, .1, 1, 99), put([o.x * s, -.012, o.z - th * .4], [f.x * s, f.y - th * .5, f.z - th * .3], 1, .1, .5, 99)]; if (prev) for (const j of [0, 1]) I.push(prev[j], row[j], prev[j + 1], prev[j + 1], row[j], row[j + 1]); prev = row; } }
  }
  { const N = fine ? 9 : 6; for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, o = { x: .02 * u, y: .0, z: -.24, a: Math.PI / 2 - u * .36 }, f = { x: .016 * u, y: -.004 * Math.abs(u), z: -.24, a: Math.PI / 2 - u * .07 }; feather(1, 2, o, f, .33 - .02 * u * u, .075, 120 + i, .006 * (1 - Math.abs(u)), 0); } }
  // body, neck and head: a loft along z
  const rings = [[-.34, .006, .0, .012], [-.27, .03, .0, .03], [-.16, .066, -.004, .062], [-.02, .094, -.012, .09], [.1, .1, -.012, .1], [.2, .086, .0, .086], [.265, .066, .014, .066], [.32, .062, .03, .06], [.375, .06, .038, .058], [.425, .046, .036, .046], [.455, .022, .03, .024], [.462, .004, .028, .006]];
  const R = fine > 1 ? 18 : fine ? 9 : 5; let pr = null;
  rings.forEach(([z, rx, y, ry]) => { const row = []; for (let j = 0; j <= R; j++) { const a = j / R * Math.PI * 2, p = [Math.sin(a) * rx, y + Math.cos(a) * ry, z]; row.push(put(p, p, z > .25 ? 3 : 0, (z + .34) / .8, Math.cos(a), 0)); } if (pr) for (let j = 0; j < R; j++) I.push(pr[j], row[j], pr[j + 1], pr[j + 1], row[j], row[j + 1]); pr = row; });
  const cone = (z0, r0, y0, z1, y1, part) => { const M = 6, row = []; for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, p = [Math.sin(a) * r0, y0 + Math.cos(a) * r0 * .8, z0]; row.push(put(p, p, part, 0, Math.cos(a), 0)); } const t = put([0, y1, z1], [0, y1, z1], part, 1, 0, 0); for (let j = 0; j < M; j++) I.push(row[j], t, row[j + 1]); };
  cone(.447, .021, .03, .53, .016, 4);
  if (fine > 1) {
    for (const s of [-1, 1]) { const E = 8, q = [s * .056, .05, .388], c0 = put([q[0] + s * .006, q[1], q[2]], [q[0] + s * .006, q[1], q[2]], 6, 0, 0, 0); let f = null; for (let j = 0; j <= E; j++) { const a = j / E * Math.PI * 2, p = [q[0] - s * .002, q[1] + Math.sin(a) * .0115, q[2] + Math.cos(a) * .0115], v = put(p, p, 6, 1, 0, 0); if (f !== null) I.push(c0, f, v); f = v; } }
    for (const s of [-1, 1]) { const q = [s * .035, -.08, 0], w = .0055, a = put([q[0] - w, q[1], q[2]], [q[0] - w, q[1], q[2]], 5, 0, 0, 0), b = put([q[0] + w, q[1], q[2]], [q[0] + w, q[1], q[2]], 5, 0, 0, 0), d = put([q[0] - w, q[1], q[2]], [q[0] - w, q[1], q[2]], 5, 1, 0, 0), e = put([q[0] + w, q[1], q[2]], [q[0] + w, q[1], q[2]], 5, 1, 0, 0); I.push(a, b, d, b, e, d); }
  }
  const g = n ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); if (n) g.instanceCount = n;
  g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('ap', new THREE.Float32BufferAttribute(A, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); return g;
}
