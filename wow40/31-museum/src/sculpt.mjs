/* sculpt.mjs : 앉아서 생각하는 두 형상을 거리장으로 빚어 그물(mesh)로 굽는다. 실제 유물을 재거나 그 얼굴과 무늬를 옮기지 않았다.
 *   node src/sculpt.mjs look out.ppm '{"v":0,"az":25,"ey":0.8,"ty":0.55,"fov":24,"L":[[-60,35,0.85]]}'   거리장을 바로 찍어 본다
 *   node src/sculpt.mjs bake [0|1]                                                                       src/figA.bin, src/figB.bin */
import fs from 'node:fs'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { faces, meshOct } from './mesh.js';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { sqrt, max, min, abs, sin, cos, exp, PI, hypot, atan2 } = Math;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * h * k / 6; };
const smax = (a, b, k) => -smin(-a, -b, k);
const cone = (a, b, r1, r2) => { // round cone
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * bx + py * by + pz * bz, zz = yy - l2, qx = px * l2 - bx * yy, qy = py * l2 - by * yy, qz = pz * l2 - bz * yy, x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2; if (Math.sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1; return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
};
const rotM = (rx, ry, rz) => { const cx = cos(rx), sx = sin(rx), cy = cos(ry), sy = sin(ry), cz = cos(rz), sz = sin(rz); // Ry*Rx*Rz
  return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx]; };
const inv = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
const app = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const ell = (c, r, m) => (x, y, z) => { let p = [x - c[0], y - c[1], z - c[2]]; if (m) p = inv(m, ...p); const k0 = hypot(p[0] / r[0], p[1] / r[1], p[2] / r[2]), k1 = hypot(p[0] / (r[0] * r[0]), p[1] / (r[1] * r[1]), p[2] / (r[2] * r[2])); return k1 < 1e-9 ? -min(...r) : k0 * (k0 - 1) / k1; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], lerp3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];


/* 형상: 앞이 +z, 그의 왼쪽이 +x. 한쪽 발목을 다른 무릎에 얹고, 팔꿈치를 무릎에 괴고, 두 손끝이 뺨에 닿는다.
   실제 유물을 재거나 본뜬 것이 아니라 "앉아서 생각하는 자세"만 가져와 새로 빚은 것이다. v 0: 넓고 묵직한 이, v 1: 가늘고 긴 이 */
export function figure(v = 0) {
  const T = v ? { sh: .140, sy: .800, chest: [.116, .122, .080], waist: .078, head: [-.036, .972, .154], hs: .99, tilt: [.46, -.16, .12], arm: .030, folds: 27 }
    : { sh: .148, sy: .775, chest: [.126, .118, .086], waist: .084, head: [-.044, .944, .172], hs: 1.06, tilt: [.50, -.14, .13], arm: .033, folds: 23 };
  const hd = rotM(...T.tilt), H = T.head, hs = T.hs, hp = p => add(H, app(hd, [p[0] * hs, p[1] * hs, p[2] * hs]));
  // legs
  const lk = [.158, .428, .285], la = [.146, .10, .270], rk = [-.292, .468, .180], ra = [.118, .500, .306];
  const thL = cone([.080, .455, -.01], lk, .098, .074), shL = cone(lk, [la[0], .150, la[2] - .004], .072, .060), thR = cone([-.080, .460, -.01], rk, .100, .076), shR = cone(rk, ra, .071, .042);
  const ankL = cone([la[0], .16, la[2]], [la[0] + .002, .062, la[2] - .004], .034, .032), ftL = [cone([la[0], .050, la[2] - .02], [la[0] + .012, .030, la[2] + .085], .034, .022), ell([la[0] + .012, .024, la[2] + .080], [.037, .018, .040])];
  const toesL = [0, 1, 2, 3, 4].map(i => ell([la[0] - .016 + i * .0148, .020 - i * .0008, la[2] + .122 - i * i * .0022 - i * .001], [i ? .0072 : .0105, i ? .0085 : .0105, .013]));
  const ftR = [cone(ra, [.205, .490, .326], .037, .027), ell([.212, .488, .331], [.050, .030, .024])], toesR = [0, 1, 2, 3, 4].map(i => ell([.262 - i * i * .0018, .510 - i * .0125, .330 - i * .002], [.013, i ? .0070 : .0100, .0085]));
  // torso
  const cz = v ? .040 : .046, chest = [-.006, T.sy - .096, cz], tor = [ell([0, .478, -.022], [.134, .080, .112]), ell([0, .580, .004], [T.waist, .105, .066]), ell(chest, T.chest, rotM(.30, 0, .04)), ell([-.008, T.sy - .018, cz + .010], [T.sh * .97, .036, .050], rotM(.1, 0, .03))];
  const nb = [-.012, T.sy + .004, cz + .022], neck = cone(nb, hp([0, -.050, -.020]), .041, .034);
  // arms
  const cheek = hp([-.0555, -.034, .0600]), rs = [-T.sh + .012, T.sy - .030, cz + .010], re = [-.268, .566, .212], wr = add(cheek, [-.050, -.124, .034]);
  const ls = [T.sh - .012, T.sy - .030, cz + .008], le = [.258, .572, .064], lw = [.150, .574, .270];
  const upper = [cone(rs, re, T.arm + .004, T.arm - .004), cone(ls, le, T.arm + .004, T.arm - .004)], fore = [cone(re, wr, T.arm - .002, .0175), cone(le, lw, T.arm - .002, .0185)];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / hypot(...a)), crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // right hand. u: toward the cheek, s: toward the thumb, n: the back of the hand
  const U = nrm(sub(cheek, wr)); let NN = [-.62, .05, .78]; NN = nrm(sub(NN, mul(U, dot(NN, U)))); const TH = mul(crs(U, NN), -1), at = (u, s, n) => add(wr, add(mul(U, u), add(mul(TH, s), mul(NN, n)))), LEN = hypot(...sub(cheek, wr)), kn = LEN - .068;
  const palm = [cone(at(.002, .004, 0), at(kn - .008, .011, .002), .0160, .0150), cone(at(.002, -.004, 0), at(kn - .012, -.012, .001), .0155, .0140)], fg = [];
  const seg = (r, ...p) => { for (let i = 0; i < p.length - 1; i++) fg.push([cone(p[i], p[i + 1], r * (1 - i * .10), r * (1 - (i + 1) * .10)), p.f]); };
  seg(.0094, at(kn, .0155, .003), at(kn + .028, .0125, .0085), at(kn + .050, .0070, .0065), at(LEN + .001, .0025, .0010));
  seg(.0096, at(kn + .001, .0015, .004), at(kn + .030, -.0010, .0105), at(kn + .053, -.0045, .0080), at(LEN + .001, -.0075, .0015));
  seg(.0092, at(kn - .003, -.0115, .003), at(kn + .022, -.0150, .0105), at(kn + .033, -.0160, -.0060), at(kn + .020, -.0145, -.0170));
  seg(.0082, at(kn - .009, -.0230, .000), at(kn + .011, -.0270, .0070), at(kn + .020, -.0275, -.0070), at(kn + .008, -.0250, -.0165));
  seg(.0095, at(.020, .0170, -.004), at(.040, .0270, -.010), at(.058, .0260, -.0130), at(.072, .0200, -.0135));
  // left hand lies over the ankle
  const lh = []; { const q = [.128, .570, .318]; lh.push(cone(lw, q, .0185, .0190), ell([.118, .566, .322], [.034, .0125, .026], rotM(.30, 0, .10))); for (let i = 0; i < 4; i++) { const x = .092 + i * .0175, z = .338 - Math.abs(i - 1.4) * .003, r = .0088 - (i === 0 ? .0008 : 0); lh.push(cone([x, .563, z], [x - .007, .552, z + .024], r, r * .95), cone([x - .007, .552, z + .024], [x - .011, .530, z + .034], r * .95, r * .80)); } lh.push(cone([.098, .566, .306], [.066, .558, .322], .0100, .0088), cone([.066, .558, .322], [.050, .546, .336], .0088, .0072)); }
  // head (its own coordinates: y up the face, z out of it)
  const skull = ell([0, .004, -.002], [.0800, .0890, .0900]), jaw = ell([0, -.040, .0190], [.0635, .0580, .0610]), chin = ell([0, -.0820, .0540], [.0210, .0140, .0160]), cheekL = ell([.034, -.038, .0500], [.0300, .0290, .0260]);
  const ridge = cone([0, .026, .0810], [0, -.020, .0945], .0050, .0070), tip = ell([0, -.0235, .0950], [.0086, .0066, .0078]), wing = ell([.0096, -.0258, .0868], [.0060, .0054, .0078]);
  const lid = ell([.0335, .0000, .0640], [.0215, .0150, .0142]), lipU = ell([0, -.0490, .0822], [.0165, .0040, .0070]), lipD = ell([0, -.0580, .0782], [.0125, .0044, .0070]);
  const ear = ell([.0805, -.018, -.008], [.0080, .036, .0185]), lobe = ell([.0800, -.058, -.002], [.0065, .022, .0100]), earIn = ell([.0885, -.012, -.004], [.0060, .022, .0095]);
  const cap = ell([0, .052, -.006], [.0700, .042, .0780]), hillH = v ? .050 : .040;
  const headD = (x, y, z) => { // x is folded: the face is the same on both sides
    const ax = sqrt(x * x + 9e-7); let h = smin(skull(x, y, z), jaw(x, y, z), .050); h = smin(h, chin(x, y, z), .030); h = smin(h, cheekL(ax, y, z), .040);
    if (z > .02) {
      // under the arch of the brow the face falls back; the arch runs into the nose without a break
      const q = (ax - .0355) / .0345, by = .0330 - .0150 * q * q - .008 * max(0, -q) ** 3, s = by - y, wx = ss(.0760, .0520, ax) * ss(.0005, .0110, ax);
      h += .0058 * ss(-.0060, .0080, s) * ss(.044, .012, s) * wx; h -= .0008 * exp(-(((s + .0030) / .0055) ** 2)) * wx;
      h = smin(h, lid(ax, y, z), .0085); h = smin(h, ridge(x, y, z), .0170); h = smin(h, tip(x, y, z), .0080); h = smin(h, wing(ax, y, z), .0060);
      const ly = -.0062 - .0040 * (1 - ((ax - .0335) / .0190) ** 2); h += .0019 * exp(-(((y - ly) / .0018) ** 2)) * ss(.0550, .0490, ax) * ss(.0125, .0175, ax);
      h = smin(h, lipU(x, y, z), .0095); h = smin(h, lipD(x, y, z), .0095); const my = -.0538 + 10 * x * x; h += .0011 * exp(-(((y - my) / .0021) ** 2)) * ss(.0215, .0150, ax); h += .0016 * exp(-(((y + .0690) / .0050) ** 2) - ((x / .014) ** 2)); h += .0012 * exp(-(((ax - .0215) / .0040) ** 2) - (((y + .0485) / .0045) ** 2));
    }
    let e = smin(ear(ax, y, z), lobe(ax, y, z), .014); e = smax(e, -earIn(ax, y, z), .006); h = smin(h, e, .010);
    // the crown: a plain band that swells into three soft hills
    const cz2 = z + .004, an = atan2(x, cz2), q = hypot(x, cz2 * .885), one = (c, w) => { const u = (an - c) / w; return u * u < 1 ? sqrt(1 - u * u) : 0; }, m0 = one(0, .66), m1 = max(one(1.10, .62), one(-1.10, .62)), hill = smax(m0 * (v ? 1.24 : .96), m1 * (v ? .60 : .86), .20), top = (v ? .062 : .061) + hillH * hill - .022 * ss(1.45, 2.1, abs(an));
    const R = .0715 - .0040 * ss(1.5, 2.2, abs(an)) - (.10 + .22 * ss(.7, 1.4, abs(an))) * (y - .05) + .0050 * hill * ss(.05, .075, y); let cr = smax(abs(q - R) - .0088, max(y - top, .046 - y) * .62, .0130); cr = smin(cr, cap(x, y, z), .012);
    const band = smax(abs(q - .0760) - .0045, abs(y - .0500) - .0075, .006); h = smin(h, cr, .006); h = smin(h, band, .0045);
    return h;
  };
  const rid = q => 1 - (1 - abs(sin(q))) ** 1.6; // round backs, narrow valleys
  return (x, y, z) => {
    let d = 1e9;
    // bare body
    let t = 1e9; for (const e of tor) t = smin(t, e(x, y, z), .050); t = smin(t, neck(x, y, z), .034); for (const e of upper) t = smin(t, e(x, y, z), .040);
    if (y > .64) { const px = x - nb[0], pz = z - nb[2] + .004, py = y - nb[1], h = py * .80 + pz * .60, lo = hypot(px, py - h * .80, pz - h * .60), a = .0042 * exp(-(((lo - .0700) / .0042) ** 2)) + .0026 * exp(-(((lo - .0815) / .0030) ** 2)); if (abs(t) < .03) t -= a * ss(-.085, -.050, h); }
    // cloth. it begins at a rolled edge under the waist
    const wy = .546 + .10 * (z - .02) - .02 * cos(x * 9), below = ss(wy + .010, wy - .008, y);
    if (y > .44 && y < .64) t -= ss(.20, .165, hypot(x, z)) * .0060 * below + ss(.20, .165, hypot(x, z)) * .0070 * exp(-(((y - wy + .004) / .0110) ** 2));
    // the seat: a rounded bell of cloth, pleats deeper toward a wavy hem
    const sx = x * .93, sz = z - .010, an = atan2(sx, sz), rr = hypot(sx, sz), ph = an * T.folds * .5 + .9 * sin(an * 3 + v) + .5 * sin(an * 5 + 2) + 1.2 * (y - .3) * sin(an * 2 + 1), pl = rid(ph), bell = .150 + .078 * ss(.500, .385, y) - .012 * ss(.38, .24, y) + .030 * ss(.26, .08, y), fr = ss(.17, .10, abs(x + .088 - .02)) * ss(.05, .12, z), dep = (.0035 + .0155 * ss(.40, .10, y)) * (1 - .85 * fr * ss(.17, .25, y));
    let sk = rr - bell + .016 * fr * ss(.14, .22, y) - dep * (pl - .55); sk = smax(sk, max(y - .500, .078 + .016 * pl + .006 * sin(an * 4 + 1) - y), .022) * .72;
    // legs under cloth
    let l = smin(thL(x, y, z), thR(x, y, z), .05); let sL = shL(x, y, z), sR = shR(x, y, z);
    { const a2 = atan2(x - la[0], z - la[2] + .02), q = a2 * 3.2 + 5.5 * (y - .3) + .7 * sin(a2 * 2 + 1); sL -= (.0010 + .0062 * ss(.40, .18, y)) * (rid(q) - .5) + .016 * ss(.24, .125, y); sL = smax(sL, .118 + .010 * rid(q) - y, .012) * .85; }
    { const u = clamp((x - rk[0]) / .41), dy = y - mix(rk[1], ra[1], u), q = (dy + .10 * (u - .25) * (1 - u)) * 105 + .9 * sin(u * 9); sR -= .0032 * (rid(q) - .5) * ss(.045, -.005, dy) * ss(1.0, .75, u) * ss(-.02, .22, u); }
    // from the raised shin the cloth hangs in slow U folds, then falls and ends in waves
    { const u = clamp((x + .285) / .40), zc = mix(.170, .268, u), top = mix(.468, .492, u), w = x + .088, s = top - y, U1 = y - 2.7 * w * w * ss(.0, .16, s) + .010 * sin(x * 13 + 1), fold = rid(U1 / .0465 * PI + .5), sw = ss(.012, .06, s) * ss(.262, .205, s), low = ss(.17, .245, s), pv = .5 + .5 * sin(x * 66 + 1.2 * sin(x * 23)), hem = .182 + .074 * ss(.02, .16, abs(w)) - .012 * pv;
      let c = abs(z - zc + .030 * ss(.02, .22, s) - .012 * low) - .030 - .0165 * (fold - .55) * sw - .0130 * (pv - .5) * low; c = smax(c, abs(w) - .196 + .055 * ss(.03, .22, s), .050); c = smax(c, max(y - top, hem - y), .012) * .66; sR = smin(sR, c, .046); }
    l = smin(l, sR, .030); l = smin(l, sL, .030);
    d = smin(t, l, .040); d = smin(d, sk, mix(.045, .012, fr * ss(.36, .28, y)));
    d = smin(d, smax(hypot(sx, sz) - (.196 + .030 * ss(.075, .02, y)), max(-y, y - .30), .020), .010); // the foot of the stool
    // limbs in the open
    let a = min(fore[0](x, y, z), fore[1](x, y, z)); d = smin(d, a, .018);
    if (y < .26) { d = smin(d, ankL(x, y, z), .006); let q = smin(ftL[0](x, y, z), ftL[1](x, y, z), .02); for (const e of toesL) q = smin(q, e(x, y, z), .005); d = smin(d, q, .008); }
    if (y > .40 && y < .64) { let q = smin(ftR[0](x, y, z), ftR[1](x, y, z), .02); for (const e of toesR) q = smin(q, e(x, y, z), .005); d = smin(d, q, .007); let h = 1e9; for (const e of lh) h = smin(h, e(x, y, z), .0070); d = smin(d, h, .005); }
    if (y > .70) {
      let q = smin(palm[0](x, y, z), palm[1](x, y, z), .018); q = smin(q, fore[0](x, y, z), .018); for (const [e] of fg) q = smin(q, e(x, y, z), .0042); d = smin(d, q, .0030 * ss(.70, .76, y) + 1e-5);
      const p = inv(hd, (x - H[0]) / hs, (y - H[1]) / hs, (z - H[2]) / hs), b = hypot(...p) - .175; d = smin(d, b > .02 ? b * hs : headD(...p) * hs, .0045 + .012 * ss(-.045, -.075, p[1]) * ss(.045, .0, p[2]));
    }
    return d;
  };
}
const grad = (f, x, y, z, e = 7e-4) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); let n = [a - b - c + d, -a - b + c + d, -a + b - c + d]; const l = hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };


/* 거리장을 바로 찍는다. o: { v, az, ey, D, tx, ty, tz, fov, w, h, L: [[방위, 높이, 세기], ...], amb } */
function look(out, o) {
  o = { v: 0, az: 25, ey: .65, D: 3, tx: 0, ty: .55, tz: .08, fov: 24, w: 480, h: 480, amb: .10, L: [[-60, 35, .85]], ...o };
  const f = figure(o.v), a = o.az * PI / 180, tg = [o.tx, o.ty, o.tz], eye = [o.tx + sin(a) * o.D, o.ey, o.tz + cos(a) * o.D]; const nz = q => { const l = hypot(...q); return q.map(e => e / l); }, w = nz([0, 1, 2].map(i => tg[i] - eye[i])), u = nz([-w[2], 0, w[0]]), vv = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const LS = o.L.map(([z, e, k]) => [[sin(z * PI / 180) * cos(e * PI / 180), sin(e * PI / 180), cos(z * PI / 180) * cos(e * PI / 180)], k]), buf = Buffer.alloc(o.w * o.h * 3), s = Math.tan(o.fov * PI / 360), far = o.D + 1.2;
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
    const X = (i + .5 - o.w / 2) / (o.h / 2) * s, Y = (o.h / 2 - j - .5) / (o.h / 2) * s, r = nz([0, 1, 2].map(k => w[k] + u[k] * X + vv[k] * Y)); let t = max(.05, o.D - .75), hit = false;
    for (let k = 0; k < 110 && t < far; k++) { const y = eye[1] + r[1] * t, d = f(eye[0] + r[0] * t, y, eye[2] + r[2] * t); if (d < 3e-4) { hit = true; break; } t += d * .85; }
    let c = .035; if (hit) { const p = [0, 1, 2].map(k => eye[k] + r[k] * t), n = grad(f, ...p); c = o.amb * (.8 + .4 * n[1]); const fr = (1 - max(0, -(n[0] * r[0] + n[1] * r[1] + n[2] * r[2]))) ** 3; c += .10 * fr;
      for (const [L, kk] of LS) { const nl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; if (nl <= 0) continue; let sh = 1, q = .008; for (let k = 0; k < 40 && q < .9; k++) { const d = f(p[0] + n[0] * .003 + L[0] * q, p[1] + n[1] * .003 + L[1] * q, p[2] + n[2] * .003 + L[2] * q); sh = min(sh, 18 * d / q); if (d < 3e-4) { sh = 0; break; } q += max(.006, d); }
        const hv = nz([L[0] - r[0], L[1] - r[1], L[2] - r[2]]), nh = max(0, n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]); c += kk * max(0, sh) * (nl * .7 + .5 * nh ** 22); } }
    const g = Math.round(255 * clamp(c) ** (1 / 2.2)), o3 = (j * o.w + i) * 3; buf[o3] = g; buf[o3 + 1] = g * .95; buf[o3 + 2] = g * .86;
  }
  fs.writeFileSync(out, Buffer.concat([Buffer.from(`P6 ${o.w} ${o.h} 255\n`), buf]));
}
/* 굽기: 몸은 성긴 격자로, 머리와 두 손은 촘촘한 격자로 따로 굽는다(mesh.js 의 parts). 안팎을 가르는 부호, 칸 안의 자리, 면에서 구한 법선과의 차이, 그늘만 적는다 */
const PARTS = [
  [{ h: .0096, box: [-.398, -.010, -.285, .325, 1.095, .425], hole: [-.215, .750, .035, .085, 1.10, .345] }, { h: .0034, box: [-.225, .740, .025, .095, 1.095, .355] }, { h: .0046, box: [.030, .508, .255, .208, .606, .386] }],
  [{ h: .0112, box: [-.398, -.010, -.285, .325, 1.135, .425], hole: [-.205, .785, .030, .085, 1.14, .330] }, { h: .0060, box: [-.215, .773, .018, .097, 1.135, .342] }]];
function bake(v, out) {
  const f = figure(v), t0 = Date.now(), bufs = [], head = Buffer.alloc(4); head.writeUInt32LE(PARTS[v].length); bufs.push(head); let total = 0;
  const dirs = Array.from({ length: 48 }, (_, i) => { const y = (i + .5) / 48, a = i * 2.399963, r = sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; });
  for (const p of PARTS[v]) {
    const { h } = p, lo = p.box.slice(0, 3), n = [0, 1, 2].map(q => Math.ceil((p.box[q + 3] - lo[q]) / h)), hole = p.hole || [9, 9, 9, 9, 9, 9], g = { h: Math.fround(h), lo: lo.map(Math.fround), n, hole: hole.map(Math.fround) }, M = (n[0] + 1) * (n[1] + 1) * (n[2] + 1), S = new Float32Array(M), bits = new Uint8Array(M); let t = 0;
    for (let k = 0; k <= n[2]; k++) for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { S[t] = f(g.lo[0] + i * h, g.lo[1] + j * h, g.lo[2] + k * h); bits[t] = S[t] < 0 ? 1 : 0; t++; }
    const { nv, cell, I } = faces(bits, n, g), P = new Float64Array(nv * 3), A = new Uint8Array(nv * 7), nor = new Int8Array(nv * 2), a1 = n[0] + 1, a2 = a1 * (n[1] + 1); let far = 0, px = [0, 0];
    for (let i = 0; i < nv; i++) { const c = [cell[i * 3], cell[i * 3 + 1], cell[i * 3 + 2]], id = c[0] + a1 * c[1] + a2 * c[2], s = []; for (let q = 0; q < 8; q++) s.push(S[id + (q & 1) + (q >> 1 & 1) * a1 + (q >> 2) * a2]); let x = 0, y = 0, z = 0, w = 0;
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((s[a] < 0) !== (s[b] < 0)) { const u = s[a] / (s[a] - s[b]); x += mix(a & 1, b & 1, u); y += mix(a >> 1 & 1, b >> 1 & 1, u); z += mix(a >> 2, b >> 2, u); w++; }
      let m = [x / w, y / w, z / w].map((e, q) => g.lo[q] + (c[q] + e) * h); for (let q = 0; q < 3; q++) { const d = f(...m), G = grad(f, ...m); m = m.map((e, r) => e - G[r] * d * .7); }
      for (let q = 0; q < 3; q++) { const base = g.lo[q] + (c[q] + .5) * g.h, r = Math.round((m[q] - base) / g.h * 32); far = max(far, abs(r)); A[q * nv + i] = clamp(r, -127, 127) + 128; P[i * 3 + q] = base + (A[q * nv + i] - 128) / 32 * g.h; }
      const G = grad(f, ...m, min(.0022, h * .30)), s1 = abs(G[0]) + abs(G[1]) + abs(G[2]); let ox = G[0] / s1, oy = G[1] / s1; if (G[2] < 0) { const a = (1 - abs(oy)) * (ox < 0 ? -1 : 1), b = (1 - abs(ox)) * (oy < 0 ? -1 : 1); ox = a; oy = b; } nor[i * 2] = Math.round(ox * 127); nor[i * 2 + 1] = Math.round(oy * 127);
      const tt = abs(G[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [tt[1] * G[2] - tt[2] * G[1], tt[2] * G[0] - tt[0] * G[2], tt[0] * G[1] - tt[1] * G[0]]; const ul = hypot(...u); u = u.map(q => q / ul); const ww = [G[1] * u[2] - G[2] * u[1], G[2] * u[0] - G[0] * u[2], G[0] * u[1] - G[1] * u[0]];
      let o = 0; for (const d of dirs) { const r = [0, 1, 2].map(q => u[q] * d[0] + G[q] * d[1] + ww[q] * d[2]); let l = .010, vis = 1; for (let k = 0; k < 14 && l < .5; k++) { const e = f(m[0] + r[0] * l, m[1] + r[1] * l, m[2] + r[2] * l); if (e < 1e-3 || m[1] + r[1] * l < 0) { vis = clamp((l - .02) / .5) * .7; break; } l += max(e, .012); } o += vis; }
      const cu = f(m[0] - G[0] * .012, m[1] - G[1] * .012, m[2] - G[2] * .012) + .012, cv = .012 - f(m[0] + G[0] * .012, m[1] + G[1] * .012, m[2] + G[2] * .012), ac = [Math.round(clamp(o / dirs.length) * 63), Math.round(clamp(.5 + (cu - cv) * 60) * 63)]; for (let q = 0; q < 2; q++) { A[(5 + q) * nv + i] = ac[q] - px[q]; px[q] = ac[q]; } }
    const nn = meshOct(P, I, nv); for (let i = 0; i < nv; i++) for (let q = 0; q < 2; q++) A[(3 + q) * nv + i] = nor[i * 2 + q] - nn[i * 2 + q];
    const hd = Buffer.alloc(52); hd.writeFloatLE(h, 0); lo.forEach((e, q) => hd.writeFloatLE(e, 4 + q * 4)); n.forEach((e, q) => hd.writeUInt32LE(e, 16 + q * 4)); hole.forEach((e, q) => hd.writeFloatLE(e, 28 + q * 4));
    const b8 = Buffer.alloc((M + 7) >> 3); for (let i = 0; i < M; i++) if (bits[i]) b8[i >> 3] |= 1 << (i & 7); bufs.push(hd, b8, Buffer.from(A)); total += nv; if (nv > 65535) throw new Error('too many points ' + nv);
    const par = Int32Array.from({ length: nv }, (_, i) => i), fd = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (let i = 0; i < I.length; i += 3) { par[fd(I[i])] = fd(I[i + 1]); par[fd(I[i + 1])] = fd(I[i + 2]); } const cnt = {}; for (let i = 0; i < nv; i++) { const r = fd(i); cnt[r] = (cnt[r] || 0) + 1; } console.log(' part', n.join('x'), nv, 'points, far', far, 'pieces', Object.values(cnt).sort((a, b) => b - a).slice(0, 6).join(' '));
  }
  const gz = zlib.gzipSync(Buffer.concat(bufs), { level: 9 }); fs.writeFileSync(out, gz); console.log(path.basename(out), total, 'points', (gz.length / 1024).toFixed(0), 'KB', ((Date.now() - t0) / 1000).toFixed(0), 's');
}
const [c, ...a] = process.argv.slice(2);
if (c === 'look') look(a[0], JSON.parse(a[1] || '{}'));
if (c === 'bake') { if (!a[0] || a[0] === '0') bake(0, path.join(HERE, 'figA.bin')); if (!a[0] || a[0] === '1') bake(1, path.join(HERE, 'figB.bin')); }
