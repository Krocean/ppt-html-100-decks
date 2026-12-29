/* Hair and lashes: thin ribbons that lie on the height map, so they ride on whatever breathes or slides beneath them. */
import * as THREE from 'three';
import { seeded } from './stage.js';
const lin = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** list of { p: [[x, z, lift], ...], w: [half width at the root, at the tip], c: [r, g, b] } -> geometry */
function ribbons(list) {
  let n = 0, t = 0; for (const s of list) { n += s.p.length * 2; t += (s.p.length - 1) * 6; }
  const pos = new Float32Array(n * 3), at = new Float32Array(n * 4), col = new Float32Array(n * 4), ix = new Uint32Array(t); let v = 0, k = 0;
  for (const s of list) {
    const m = s.p.length; for (let i = 0; i < m; i++) {
      const a = s.p[Math.max(0, i - 1)], b = s.p[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (m - 1), w = (s.w[0] + (s.w[1] - s.w[0]) * u ** 1.5) * (s.even ? 1 : sm(-.02, .12, u) * .5 + .5);
      for (let e = -1; e < 2; e += 2) { pos.set(s.p[i], v * 3); at.set([(b[0] - a[0]) / l, (b[1] - a[1]) / l, e, u], v * 4); col.set([...s.c, w], v * 4); v++; }
      if (i) { const o = v - 4; ix.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], k); k += 6; }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.BufferAttribute(at, 4)); g.setAttribute('cl', new THREE.BufferAttribute(col, 4)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
/** the back of the sleeper's head: fine hair that starts at the crown, runs one way over the round of the head to the nape, and lets its last ends go on the pillow; the rim of an ear */
export function hair(cx, cz) {
  const r = seeded(361), out = [], C = [-.06, -.58], E = [.47, .16], M = 18, val = (() => { const g = Array.from({ length: 1024 }, () => r()); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j), h = (a, b) => g[(a & 31) + (b & 31) * 32]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; })();
  const rad = (x, z) => Math.hypot((x * .985 + z * .17) / .86, (z * .985 - x * .17) / 1.0), line = x => .62 + .42 * sm(-.12, -.48, x) - .42 * sm(.12, .52, x) - .10 * x;
  const one = (x, z, len, w, tone, lift, own) => { // follow the fall of the hair
    const ds = .035, p = [[x, z]]; let dx = 0, dz = 0, free = 0;
    for (let l = 0; l < len; l += ds) {
      const rx = x - C[0], rz = z - C[1], rl = Math.hypot(rx, rz) + 1e-3, near = sm(.62, .10, rl), rr = rad(x, z), off = sm(.80, 1.05, rr);
      let tx = rx / rl * (.30 + near) - .20 - .62 * off, tz = rz / rl * near + (1 - near) * (.85 - .45 * off); const a = Math.atan2(tz, tx) + (val(x * 2.6 + 9, z * 1.5 + 5) - .5) * 1.0 + (val(x * 7 + 3, z * 3.2) - .5) * .45 + own + (val(x * 1.9 + 20, z * 1.9 + 7) - .5) * 1.7 * off; tx = Math.cos(a); tz = Math.sin(a);
      dx = dx * .72 + tx * .28; dz = dz * .72 + tz * .28; const q = Math.hypot(dx, dz) || 1; x += dx / q * ds; z += dz / q * ds;
      if (z > line(x) + .10 * (tone - .9) && rr < 1.02) break; if (Math.hypot((x - E[0]) / .13, (z - E[1]) / .20) < 1) break;
      if (z > .72 + .08 * sm(-.2, -.5, x) + .05 * (tone - .9)) break; if (rr > 1) { free += ds; if (free > lift.free) break; } p.push([x, z]);
    }
    if (p.length < 6) return; const q = []; for (let k = 0; k < M; k++) { const f = k / (M - 1) * (p.length - 1), a = Math.min(p.length - 2, Math.floor(f)), u = f - a; q.push([cx + p[a][0] + (p[a + 1][0] - p[a][0]) * u, cz + p[a][1] + (p[a + 1][1] - p[a][1]) * u, lift.y * (1 - .6 * k / (M - 1))]); }
    out.push({ p: q, w, c: lin('#4A3D47', tone) });
  };
  for (let j = 0; j < 980; j++) {
    let x, z; if (j < 430) { const a = j * 2.39996, d = .03 + .34 * Math.sqrt(j / 430); x = C[0] + Math.cos(a) * d; z = C[1] + Math.sin(a) * d * .9; } else { const a = r() * 6.2832, d = .97 * Math.sqrt(r()); x = d * Math.cos(a) * .86; z = d * Math.sin(a); }
    const f = r(); one(x, z, 1.0 + .9 * r(), [.0125, .0062], .70 + .55 * r() * (.6 + .8 * val(x * 6, z * 6)), { y: .010 + .034 * r(), free: f < .50 ? .04 + .12 * r() : f < .85 ? .18 + .36 * r() : .50 + .60 * r() }, (r() - .5) * .10);
  }
  for (let j = 0; j < 34; j++) { const a = 2.7 + 1.7 * r(), x = Math.cos(a) * .80, z = Math.sin(a) * .93; one(x, z, 1.5, [.0080, .0055], .95, { y: .02, free: .55 + .75 * r() }, (r() - .5) * .9); } // single hairs
  // the ear: an outer rim, a lobe, a fold inside
  const arc = (a0, a1, rx, rz, li, w, hex, k) => { const p = []; for (let i = 0; i < 18; i++) { const a = (a0 + (a1 - a0) * i / 17) * Math.PI / 180, x = Math.cos(a) * rx, z = Math.sin(a) * rz, ca = Math.cos(.30), sa = Math.sin(.30); p.push([cx + E[0] + x * ca - z * sa, cz + E[1] + x * sa + z * ca, li * (.7 + .3 * Math.sin(i / 17 * 3.14))]); } out.push({ p, w, c: lin(hex, k), even: 1 }); };
  arc(95, 88, .02, .135, .045, [.080, .080], '#C08E88', .55); arc(265, 262, .02, .120, .045, [.070, .070], '#C08E88', .50); arc(160, 415, .100, .175, .085, [.022, .032], '#E8BDB0', .78); arc(415, 470, .075, .165, .075, [.036, .050], '#E8BDB0', .74); arc(215, 385, .046, .098, .070, [.014, .014], '#D9A79D', .60);
  return ribbons(out);
}
/** the lashes of a closed lid. K, centre and radii as in S3 */
export function lashes(K, cx, cz, rx, rz, bend) {
  const r = seeded(77), out = [], at = a => { const x = Math.cos(a) * rx, y = Math.sin(a) * rz; return [cx + K * x, cz + K * (y - bend * x * x)]; };
  const line = []; for (let i = 0; i < 70; i++) { const u = i / 69; line.push([...at(-.02 + u * 3.1816), .022]); }
  const taper = line.map((q, i) => i); void taper;
  for (let k = 0; k < 2; k++) { const half = line.map(q => q.slice()); if (k) half.reverse(); out.push({ p: half.slice(0, 36).reverse(), w: [.034, .006], c: lin('#4A4170', 1), even: 1 }); }
  for (let i = 0; i < 74; i++) {
    const u = (i + .5 + (r() - .5) * .7) / 74, a = .07 + u * 3.0, q = at(a), q2 = at(a + .02), tx = q2[0] - q[0], tz = q2[1] - q[1], tl = Math.hypot(tx, tz); let nx = tz / tl, nz = -tx / tl; if (nz < 0 && Math.sin(a) > .15) { nx = -nx; nz = -nz; } if (Math.sin(a) <= .15 && nx * Math.cos(a) < 0) { nx = -nx; nz = -nz; }
    const side = Math.cos(a), len = (.46 + .52 * sm(-1, .9, side)) * (.66 + .50 * r()) * (.55 + .45 * sm(0, .35, Math.sin(a))), sw = side * .95 + (r() - .5) * .55, p = []; let x = q[0], z = q[1], an = Math.atan2(nz, nx) - sw * .25; const M = 12;
    for (let k = 0; k < M; k++) { const s = k / (M - 1); p.push([x, z, .02 + .10 * Math.sin(s * 2.6)]); an -= sw * 1.15 / M; x += Math.cos(an) * len / (M - 1); z += Math.sin(an) * len / (M - 1); }
    out.push({ p, w: [.021, .006], c: lin('#4A4170', .85 + .3 * r()) });
  }
  return ribbons(out);
}
