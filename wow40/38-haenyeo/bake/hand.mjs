// The reaching hand in a work glove (right hand, fingers to +y, palm to -z). node bake/hand.mjs -> src/hand.bin
import fs from 'node:fs'; import { cone, ell, smin, nets } from './nets.mjs';
const fingers = [[[-.034, .078, 0], [-.043, .118, -.004], [-.047, .146, -.018], [-.047, .162, -.034], .0105], [[-.012, .086, .002], [-.014, .134, .002], [-.015, .168, -.010], [-.015, .188, -.026], .0115], [[.011, .084, .002], [.014, .128, -.004], [.016, .158, -.022], [.016, .172, -.042], .011], [[.032, .074, 0], [.040, .106, -.010], [.044, .126, -.028], [.044, .134, -.044], .0095]];
const f = p => {
  let d = cone(p, [.0, -.42, .02], [0, -.10, .004], .046, .031); d = smin(d, cone(p, [0, -.10, .004], [0, 0, 0], .031, .027), .02);
  let palm = ell(p, [-.002, .044, -.002], [.046, .056, .019]); d = smin(d, palm, .03);
  for (const [a, b, c, e, r] of fingers) { let q = cone(p, a, b, r * 1.15, r * 1.05); q = smin(q, cone(p, b, c, r * 1.05, r * .95), .004); q = smin(q, cone(p, c, e, r * .95, r * .8), .004); d = smin(d, q, .012); }
  let t = cone(p, [-.030, .020, -.006], [-.062, .058, -.022], .0155, .0125); t = smin(t, cone(p, [-.062, .058, -.022], [-.066, .092, -.044], .0125, .0098), .006); d = smin(d, t, .018);
  const cuff = Math.abs(p[1] + .052); d -= .004 * Math.exp(-Math.pow(cuff / .010, 2)) + .0012 * Math.sin(p[1] * 260 + p[0] * 90) * Math.exp(-Math.pow((p[1] + .02) / .05, 2)); return d;
};
const { P, N, I } = nets(f, [-.11, -.40, -.09], [.09, .22, .08], .0062), nv = P.length, b = Buffer.alloc(8 + nv * 10 + I.length * 2); b.writeUInt32LE(nv, 0); b.writeUInt32LE(I.length, 4); let o = 8;
P.forEach((p, i) => { p.forEach((v, k) => b.writeInt16LE(Math.round(v * 60000), o + k * 2)); N[i].forEach((v, k) => b.writeInt8(Math.round(v * 127), o + 6 + k)); o += 10; }); I.forEach((v, k) => b.writeUInt16LE(v, o + k * 2)); fs.writeFileSync(new URL('../src/hand.bin', import.meta.url), b); console.log(nv, I.length / 3, (b.length / 1024).toFixed(0) + ' KB');
