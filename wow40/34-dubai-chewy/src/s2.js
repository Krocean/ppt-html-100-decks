/* 2 and 3. The writing melts into a plate; on the plate the sweet begins to swell: the plate has become an oven dish. */
import * as THREE from 'three';
import { edible, Many } from './mats.js';
import { field } from './letters.js';
import { Tubes } from './tubes.js';
import { FLOOR } from './s1.js';
import { clamp, mix, smooth, seeded } from './stage.js';
import { crumbGeo } from './cookie.js';
export const PLATE = 8.1;
/** Seen from both sides with a program that draws fronts only: every face once more, turned over, right after itself. The turned points have uv.y + 2 (kinds.js, plate) */
const both = g => {
  const n = g.attributes.position.count, I = g.index.array, J = new Uint32Array(I.length * 2), twice = (a, k, more = 0) => { const b = new Float32Array(a.length * 2); b.set(a); b.set(a, a.length); for (let i = a.length + 1; more && i < b.length; i += k) b[i] += more; return new THREE.BufferAttribute(b, k); };
  for (let i = 0, k = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; for (const v of [a, b, c, a + n, c + n, b + n]) J[k++] = v; }
  const r = new THREE.BufferGeometry(); r.setIndex(new THREE.BufferAttribute(J, 1)); r.setAttribute('position', twice(g.attributes.position.array, 3)); r.setAttribute('uv', twice(g.attributes.uv.array, 2, 2)); r.setAttribute('normal', twice(g.attributes.normal.array, 3)); return r;
};
export function makeTwo(ck) {
  const root = new THREE.Group(); root.position.y = FLOOR;
  // chocolate sauce: 9.6 x 4.8 of the plate, left of the middle
  const tS = field(1536, 768, [{ t: '두바이에는 없던', x: 768, y: 236, size: 186, sp: -5 }, { t: '두바이 쿠키', x: 768, y: 520, size: 250, sp: -8 }], 26);
  const u = { tP: { value: tS }, uSauce: { value: 1 }, uMelt: { value: 0 }, uIron: { value: 0 }, uRing: { value: new THREE.Vector2(9, 0) }, uAt: { value: new THREE.Vector4(-1.55, -1.42, 9.6, 4.8) } };
  const prof = [[0, .06], [3, .06], [5.6, .06], [6.0, .075], [6.35, .16], [6.8, .33], [7.5, .47], [7.95, .53], [8.06, .52], [8.1, .47], [8.05, .41], [7.4, .30], [6.5, .02], [5.5, -.02]].map(p => new THREE.Vector2(...p));
  const pts = new THREE.SplineCurve(prof).getPoints(120), geo = both(new THREE.LatheGeometry(pts, 160));
  const plate = new THREE.Mesh(geo, edible({ kind: 'plate', color: '#fffbf5', rough: .2, sss: .06, sssTint: '#fff6ea', uniforms: u })); plate.receiveShadow = true; plate.castShadow = true; root.add(plate);
  // what fell off on the way to the plate, clear of every line of text
  const rnd = seeded(212), N = 130, bitsM = new Many(crumbGeo(5, 1), edible({ kind: 'grain', rough: .6, sss: .06 }), N), curlM = new Many(ck.curls[1], ck.gold, 34), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), C = new THREE.Color(), tone = ['#3c1e13', '#54291a', '#abc640', '#8aa52c', '#7a4327', '#c4d85e'];
  const spot = () => { for (;;) { const a = rnd() * 6.283, l = .95 + Math.pow(rnd(), 1.7) * 3.6, x = 4.05 + Math.cos(a) * l, z = 1.15 + Math.sin(a) * l; if (Math.hypot(x, z) < 5.7 && x > 2.95 && z > .1 && z < 1.75) return [x, z]; } };
  const at = Array.from({ length: N + 34 }, (_, i) => { const [x, z] = spot(); return { x, z, s: i < N ? .016 + Math.pow(rnd(), 3) * .085 : .7 + rnd() * .6, a: rnd() * 6.28, b: rnd() * 6.28, y: i < N ? .5 : .03 }; });
  for (let i = 0; i < N; i++) bitsM.setColorAt(i, C.set(tone[Math.floor(rnd() * 6)])); for (let i = 0; i < 34; i++) curlM.setColorAt(i, C.set(ck.golds[i % 5])); [bitsM, curlM].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); }); let was = -1;
  const dust = v => { bitsM.visible = curlM.visible = v > .02; if (v === was || v <= .02) return; was = v; at.forEach((o, i) => { const k = smooth(clamp(v * 1.6 - (i % 17) / 17 * .6)), c = i >= N; M.compose(P.set(o.x, .06 + (c ? .03 : o.s * o.y) + (1 - k) * 1.6, o.z), Q.setFromEuler(E.set(c ? 0 : o.a, o.b, 0)), Sc.setScalar(o.s * k)); (c ? curlM : bitsM).setMatrixAt(c ? i - N : i, M); }); bitsM.instanceMatrix.needsUpdate = curlM.instanceMatrix.needsUpdate = true; };
  // the oven: two glowing bars on the back wall
  const hot = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){gl_FragColor=vec4(c*(.45+.75*abs(dot(normalize(n),normalize(v)))),v.z);}' }), coil = new Tubes(4200, 26000, hot); coil.begin(); const b = new Float32Array(200 * 4);
  { const n = 200; for (let i = 0; i < n; i++) { const s = i / (n - 1), a = clamp((s - .44) / .12), x0 = -.6, r = .85; b[i * 4] = s < .44 ? mix(16, x0, s / .44) : s < .56 ? x0 - Math.sin(a * 3.1416) * r : mix(x0, 16, (s - .56) / .44); b[i * 4 + 1] = 5.75 + Math.cos(a * 3.1416) * r; b[i * 4 + 2] = -8.6; b[i * 4 + 3] = .10; } coil.add(b, n, 8); } coil.end(); coil.mesh.castShadow = false; coil.mesh.receiveShadow = false; root.add(coil.mesh);
  return { root, plate, u, dust, coil: coil.mesh, heat: k => { u.uIron.value = k; coil.mesh.visible = k > .001; hot.uniforms.c.value.setRGB(7 * k + .02, 1.5 * k * k + .01, .16 * k * k); } };
}
