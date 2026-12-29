// the porch: the one who came, the glass, the night behind, the mat with the question
import * as THREE from 'three';
import { knit, yarn, Cloth, Strand, Swatch, hairMat, PAL, blend, only } from './knit.js';
import { lathe, tube, bez, plane, curve2 } from './shapes.js';
import { skein } from './rooms.js';
import { makeLoops, LH } from './loops.js';
import { seeded, mix, clamp, smoother, span, hash } from './stage.js';
const NIGHT = '#16223F', SNOW = '#B4C8E6';
const V = (x, y, z) => new THREE.Vector3(x, y, z), OAT = blend(PAL.oat, '#ffffff', .18), TAU = Math.PI * 2;

/* ---------- the visitor ---------- */
export const TC = 96, CHEST = { row: 33, y: 1.98, z: 0 };
export function sweater() { // 96 columns round, "안녕" on the chest
  const w = new Swatch(TC, 72, OAT), c = PAL.cherry; w.text('안녕', TC / 2 - 17, 72 - 48 - 1, c, { sp: 2, fat: true });
  const dots = (row, f) => { for (let i = 0; i < TC; i++) if (f(i)) w.put(i, 72 - 1 - row, c); }; // rows counted from the hem
  for (const b of [14, 53]) { dots(b, i => i % 2 === 0); dots(b + 4, i => i % 2 === 0); dots(b + 1, i => i % 8 === 3); dots(b + 2, i => i % 8 >= 2 && i % 8 <= 4); dots(b + 3, i => i % 8 === 3); }
  return w;
}
export function visitor(W) {
  const g = new THREE.Group(), parts = {}, sw = sweater(), map = sw.tex(); const rib = [2, .5, .5];
  const add = (n, c, par = g) => { parts[n] = c; par.add(c.mesh); return c; };
  const body = knit({ map, cols: TC, sheen: .6 }), ribM = () => knit({ color: OAT, cols: TC, rib: [2, .5, .55] }), skin = () => knit({ color: blend(PAL.oat, PAL.wool, .30), cols: 60 }), dark = () => knit({ color: PAL.char, cols: 40, sheen: .9 }), red = () => knit({ color: PAL.cherry, cols: 60, rib: [2, .5, .5] }), redP = () => knit({ color: PAL.cherry, cols: 60 });
  const hd = new THREE.Group(); hd.position.set(0, 2.78, 0); const hdIn = new THREE.Group(); hdIn.position.set(0, -2.78, 0); hd.add(hdIn); g.add(hd);
  const TP = [[.70, 1.0], [.755, 1.2], [.755, 1.5], [.735, 1.85], [.725, 2.15], [.67, 2.40], [.47, 2.58], [.26, 2.67]];
  add('torso', new Cloth(lathe(TP, .70, 2.35), { nu: 72, nv: 44, cols: TC, rows: 62, mat: body, hair: 1500, hairLen: .055, seed: 1, breath: (u, v) => Math.exp(-((v - .5) ** 2) / .05) * (.5 + .5 * Math.cos((u - .5) * TAU)) }));
  add('hem', new Cloth(lathe([[.68, .90], [.705, .94], [.71, 1.0], [.695, 1.06]], .70, 2.35), { nu: 64, nv: 8, cols: TC, rows: 6, mat: ribM(), hair: 200, hairLen: .05, seed: 2 }));
  add('neck', new Cloth(lathe([[.27, 2.60], [.325, 2.64], [.335, 2.73], [.30, 2.80], [.25, 2.80]], .9, 2), { nu: 48, nv: 10, cols: 48, rows: 10, mat: ribM(), hair: 260, hairLen: .05, seed: 3 }));
  add('head', new Cloth(lathe([[.16, 2.72], [.33, 2.80], [.425, 2.98], [.445, 3.17], [.40, 3.36], [.27, 3.50], [.0, 3.56]], .94, 2.1), { nu: 56, nv: 36, cols: 60, rows: 44, mat: skin(), hair: 900, hairLen: .05, seed: 4 }), hdIn);
  const tilt = p => { const y = p.y - 3.3; p.z -= y * .16; p.y += (p.z) * .10; };
  add('brim', new Cloth(lathe([[.44, 3.22], [.485, 3.235], [.495, 3.31], [.475, 3.385], [.43, 3.39]], .95, 2.1, [0, 0, 0], tilt), { nu: 56, nv: 10, cols: 60, rows: 9, mat: red(), hair: 320, hairLen: .05, seed: 5 }), hdIn);
  add('hat', new Cloth(lathe([[.435, 3.36], [.45, 3.44], [.42, 3.58], [.31, 3.72], [.15, 3.79], [.0, 3.80]], .95, 2.1, [0, 0, 0], tilt), { nu: 56, nv: 24, cols: 60, rows: 28, mat: redP(), hair: 500, hairLen: .05, seed: 6 }), hdIn);
  // pompom: nothing but yarn ends
  const pom = new THREE.Group(); hdIn.add(pom);
  { const n = 1500, p = new Float32Array(n * 18), N = new Float32Array(n * 18), h = new Float32Array(n * 18), r = seeded(9); for (let i = 0; i < n; i++) { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), d = [s * Math.cos(a), z, s * Math.sin(a)], L = .125 + r() * .05, b = [(r() - .5) * .05, -.02 - r() * .03, (r() - .5) * .05]; for (let k = 0; k < 6; k++) { const t = ((k + 1) >> 1) / 3, o = (i * 6 + k) * 3; for (let q = 0; q < 3; q++) { p[o + q] = d[q] * L * (.25 + .75 * t) + b[q] * t * t; N[o + q] = d[q]; } h[o] = h[o + 1] = 0; h[o + 2] = t * .35; } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(N, 3)); ge.setAttribute('hs', new THREE.BufferAttribute(h, 3)); const m = new THREE.LineSegments(ge, hairMat({ color: new THREE.Color(PAL.oat) }, { alpha: 1 })); m.frustumCulled = false; m.position.set(0, 3.86, -.085); pom.add(m); const core = new THREE.Mesh(new THREE.SphereGeometry(.105, 20, 14), new THREE.MeshLambertMaterial({ color: PAL.wool })); core.position.copy(m.position); core.castShadow = true; pom.add(core); }
  for (const s of [-1, 1]) {
    add('leg' + s, new Cloth(tube(v => [s * mix(.36, .34, v), mix(.02, 1.05, v), mix(.02, 0, v)], v => .235 + .03 * Math.sin(v * 9 + s) * (1 - v), .95), { nu: 28, nv: 16, cols: 40, rows: 30, mat: dark(), hair: 160, hairLen: .05, seed: 10 + s }));
    add('foot' + s, new Cloth(lathe([[.0, .0], [.20, .02], [.27, .10], [.24, .22], [.12, .30], [.0, .31]], 1.45, 2.2, [s * .36, 0, .12]), { nu: 28, nv: 14, cols: 40, rows: 16, mat: redP(), hair: 160, hairLen: .05, seed: 13 + s }));
  }
  // sleeves and mittens
  const armP = { R: [[.40, 2.30, -.03], [1.02, 2.26, .0], [1.12, 1.72, .25], [.99, 2.20, .55]], L: [[-.40, 2.30, -.03], [-.98, 2.26, 0], [-1.0, 1.75, .06], [-.96, 1.35, .14]] };
  const sleeve = k => { let f = bez(...armP[k]); const P = tube(v => f(v), v => .235 - .075 * Math.pow(v, .7) + .012 * Math.sin(v * 26)); const c = add('arm' + k, new Cloth(P, { nu: 26, nv: 30, cols: 46, rows: 46, mat: ribSl(), ring: true, hair: 360, hairLen: .05, seed: k === 'R' ? 20 : 21 })); return { cloth: c, set(p) { f = bez(...p); c.update(); this.p = p; } , end: () => f(1), dir: () => { const a = f(1), b = f(.94); return V(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(); } }; };
  const ribSl = () => knit({ color: OAT, cols: 46 }); const cuffM = () => knit({ color: PAL.cherry, cols: 32, rib: [2, .5, .6] }), mitM = () => knit({ color: PAL.char, cols: 40, sheen: 1.0 });
  const mitten = (k, s) => { const h = new THREE.Group(); g.add(h); const m = {};
    add('cuff' + k, new Cloth(lathe([[.15, -.13], [.178, -.10], [.182, -.0], [.172, .07], [.15, .09]], .92, 2), { nu: 30, nv: 8, cols: 32, rows: 10, mat: cuffM(), hair: 120, hairLen: .045, seed: 30 }), h);
    add('mit' + k, new Cloth(lathe([[.145, .05], [.185, .14], [.225, .30], [.225, .46], [.18, .60], [.09, .68], [.0, .70]], .56, 2.3), { nu: 34, nv: 26, cols: 40, rows: 30, mat: mitM(), hair: 420, hairLen: .05, seed: 31 }), h);
    const th = new THREE.Group(); th.position.set(s * .15, .20, .02); th.rotation.z = -s * .72; h.add(th); add('th' + k, new Cloth(lathe([[.07, -.04], [.092, .06], [.098, .16], [.075, .26], [.0, .31]], .85, 2), { nu: 22, nv: 14, cols: 20, rows: 14, mat: mitM(), hair: 120, hairLen: .05, seed: 32 }), th);
    return h; };
  const A = { R: sleeve('R'), L: sleeve('L') }, H = { R: mitten('R', -1), L: mitten('L', 1) };
  const up = V(0, 1, 0), q1 = new THREE.Quaternion(), M = new THREE.Matrix4();
  /** put a hand: arm = four points, dir = where the fingers point, palm = where the palm looks */
  const hand = (k, p, dir, palm) => { const same = A[k].p && A[k].p.every((a, i) => a.every((x, j) => Math.abs(x - p[i][j]) < 1e-5)); if (!same) A[k].set(p.map(a => [...a])); const e = p[3], y = V(...dir).normalize(), z = V(...palm); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z); M.makeBasis(x, y, z); H[k].quaternion.setFromRotationMatrix(M); H[k].position.set(...e).addScaledVector(y, .06); };
  hand('R', armP.R, [-.05, 1, .15], [0, 0, 1]); hand('L', armP.L, [.12, -1, .1], [.5, 0, .6]);
  // row of every upright part at a height: to take the clothes off from above
  const cuts = {}; { const p = V(0, 0, 0); for (const n of ['torso', 'hem', 'neck', 'head', 'brim', 'hat', 'leg-1', 'leg1', 'foot-1', 'foot1']) { const c = parts[n], t = []; for (let i = 0; i <= 60; i++) { c.P(.5, i / 60, p); t.push(p.y); } cuts[n] = t; } }
  const setCut = (y, arms = 1) => { for (const n in cuts) { const t = cuts[n], c = parts[n]; let r = 1e5; if (y < 4) { let i = 0; while (i < 60 && t[i] < y) i++; r = i >= 60 ? 1e5 : i === 0 && t[0] >= y ? 0 : i / 60 * c.rows; } c.mat.u.uProg.value = r; c.mesh.visible = r > 0; } pom.visible = y > 3.9; for (const k of ['R', 'L']) for (const [n, a, b] of [['arm', 0, .6], ['cuff', .6, .72], ['mit', .72, 1], ['th', .72, 1]]) { const c = parts[n + k], q = span(arms, a, b); c.mat.u.uProg.value = q >= 1 ? 1e5 : q * c.rows; c.mesh.visible = q > 0; } };
  return { group: g, parts, hand, hd, arms: A, armP, H, setCut, sw, body };
}

/* ---------- the night outside ---------- */
function night(W) {
  const g = new THREE.Group(), r = seeded(4);
  const w = 260, h = 120, s = new Swatch(w, h, NIGHT); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h * .8; s.put(x, y, blend('#7E93B4', '#E6EDF6', r())); }
  for (let i = 0; i < 9; i++) { const x = 14 + r() * (w - 28), y = 8 + r() * 60, c = '#E6EDF6'; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]]) s.put(x + a, y + b, c); }
  const dn = new Swatch(w, h, '#F3B79C'); for (let y = 0; y < h; y++) { const t = y / h, c = t < .45 ? blend('#B9A6C6', '#E9A9A6', t / .45) : blend('#E9A9A6', '#FFD9AE', (t - .45) / .55), c2 = blend(c, '#FFFFFF', .10); for (let x = 0; x < w; x++) dn.put(x, y, r() < .5 ? c : c2); }
  const skyM = knit({ map: s.tex(), cols: w, sheen: 0, solid: true }), dawnM = knit({ map: dn.tex(), cols: w, sheen: 0, solid: true }); const sky = new Cloth(plane([-17, -1, -15], [34, 0, 0], [0, 14, 0], (p, u) => { p.z += Math.pow(Math.abs(u - .5) * 2, 2) * 6; }), { nu: 24, nv: 2, cols: w, rows: h, mat: skyM, shadow: false }); g.add(sky.mesh);
  const snowM = knit({ color: SNOW, cols: 200, sheen: .4, solid: true }); const ground = (x, z) => .26 * Math.sin(x * .55 + 1.2) * Math.cos(z * .5) * clamp((-z - 1.2) / 4) + .12 * Math.sin(x * 1.3 + z) * clamp((-z - 1.2) / 3) + .05 * clamp(-z / .3) - .012 + .02 * Math.sin(x * 5 + z * 3) * clamp(-z / .5); const snow = new Cloth(plane([-17, 0, -.05], [34, 0, 0], [0, 0, -15.4], p => { p.y = ground(p.x, p.z); }), { nu: 60, nv: 30, cols: 400, rows: 200, mat: snowM, shadow: false, hair: 0 }); g.add(snow.mesh);
  // small houses with a light on
  const hs = [[-7.6, -9.5, 1.35, 0], [-4.4, -11.2, 1.1, 1], [-2.45, -8.2, 1.0, 2], [2.5, -8.8, 1.15, 1], [4.6, -10.6, 1.25, 0], [7.4, -9.2, 1.2, 2]]; const cols = [blend('#5B6B86', PAL.char, .25), blend(PAL.cherry, '#141B2E', .48), blend('#8D9DB6', PAL.char, .30)];
  const maps = cols.map((c, k) => { const q = new Swatch(80, 26, c); for (let f = 0; f < 4; f++) for (const x of k === 1 ? [7] : [3, 12]) { q.fill(f * 20 + x, 8, 5, 7, PAL.glow, 255).fill(f * 20 + x + 2, 8, 1, 7, c).fill(f * 20 + x, 11, 5, 1, c); } for (let i = 0; i < 80; i += 2) q.put(i, 22, PAL.oat); return knit({ map: q.tex(), cols: 80, emi: 5.5, sheen: .4 }); }), roof = knit({ color: SNOW, cols: 40, sheen: .4 });
  hs.forEach(([x, z, k, c], i) => { const H = 1.25 * k, a = .8 * k, y0 = ground(x, z) - .06, ry = .5 + hash(i) * .5; const rot = (px, pz) => [x + px * Math.cos(ry) + pz * Math.sin(ry), z - px * Math.sin(ry) + pz * Math.cos(ry)];
    const box = new Cloth((u, v, p) => { const t = u * 4, f = Math.min(3, Math.floor(t)), e = (t - f) * 2 - 1, q = [[e, 1], [1, -e], [-e, -1], [-1, e]][f], [X, Z] = rot(q[0] * a, q[1] * a * .8); p.set(X, y0 + v * H, Z); }, { nu: 48, nv: 4, cols: 80, rows: 26, mat: maps[c] }); g.add(box.mesh);
    const rf = new Cloth((u, v, p) => { const e = (u * 2 - 1) * 1.18, t = v * 2 - 1, [X, Z] = rot(e * a, t * a * 1.05); p.set(X, y0 + H + (1 - Math.abs(t)) * .85 * k - .10 + .05 * Math.cos(t * 5), Z); }, { nu: 10, nv: 14, cols: 34, rows: 40, mat: roof, hair: 120, hairLen: .1, seed: 50 + i, flip: false }); rf.mesh.material.side = THREE.DoubleSide; g.add(rf.mesh); });
  // falling snow: little wool balls
  const n = 420, p = new Float32Array(n * 3), q = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = (r() - .5) * 16; p[i * 3 + 1] = r() * 8; p[i * 3 + 2] = -.9 - Math.pow(r(), 1.4) * 11; q[i] = r(); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); ge.setAttribute('q', new THREE.BufferAttribute(q, 1));
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, k: { value: 720 }, c: { value: new THREE.Color('#DCE6F4') }, a: { value: 1 } }, vertexShader: `attribute float q;uniform float t,k;varying float vq;void main(){vec3 p=position;p.y=mod(p.y-t*(.34+q*.3),8.)-.1;p.x+=sin(t*(.5+q)+q*40.)*.22;p.z+=cos(t*.4+q*70.)*.2;vq=q;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=k*(.045+q*.05)/-m.z*projectionMatrix[1][1]*.5;}`,
    fragmentShader: `varying float vq;uniform vec3 c;uniform float a;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),an=atan(p.y,p.x);float e=.72+.16*sin(an*9.+vq*30.)+.1*sin(an*17.);float m=smoothstep(e,e-.45,r);float l=.65+.35*dot(normalize(vec3(p,sqrt(max(0.,1.-r*r)))),vec3(-.3,-.5,.8));gl_FragColor=vec4(c*l*1.15,m*a*.95);}` }); const fl = new THREE.Points(ge, fm); fl.frustumCulled = false; g.add(fl);
  sky.mesh.renderOrder = 4; snow.mesh.renderOrder = 3; return { group: g, fm, sky: sky.mesh, skyM, dawnM, mats: [snowM, roof, ...maps] };
}

/* ---------- the room side: wall, frame, mat, lamp ---------- */
export const MAT = { c: 236, r: 28 }, FLOOR = blend(PAL.wool, PAL.char, .30);
export function matSwatch(text = '당신은 문을 열어 주겠습니까') { const s = new Swatch(MAT.c, MAT.r, PAL.cherry), w = Swatch.width(text, 0); s.text(text, Math.round((MAT.c - w) / 2), 6, blend(PAL.oat, '#ffffff', .25), { fat: false }); for (let x = 0; x < MAT.c; x++) { if (x % 4 < 2) { s.put(x, 1, PAL.oat); s.put(x, MAT.r - 2, PAL.oat); } } return s; }
export function doorSet(W) {
  only(1, 2, 5, 6, 7, 8, 9); const g = new THREE.Group(), v = visitor(W); only(1, 2, 9); const n = night(W); only(1, 2, 3, 9); v.group.position.set(0, 0, -.62); g.add(n.group); W.scene.add(v.group);
  const wallM = knit({ color: PAL.oat, cols: 200, cable: true, sheen: .35, solid: true }), frameM = knit({ color: blend(PAL.wool, PAL.char, .28), cols: 24, rib: [4, .5, .5], sheen: .6, solid: true }), floorM = knit({ color: FLOOR, cols: 260, rib: [6, .5, .35], sheen: .3, solid: true });
  const DW = 2.02, DH = 4.16, u = .052; // half width and height of the opening, size of a wall stitch
  const wall = (x0, x1, y0, y1) => { const c = new Cloth(plane([x0, y0, 0], [x1 - x0, 0, 0], [0, y1 - y0, 0]), { nu: 6, nv: 6, cols: (x1 - x0) / u, rows: (y1 - y0) / u / .86, mat: wallM, st0: [x0 / u, y0 / u / .86], hair: Math.round((x1 - x0) * (y1 - y0) * 34), hairLen: .07, seed: Math.round(x0 * 10 + 90) }); g.add(c.mesh); return c; };
  wall(-7, -DW, 0, 6.5); wall(DW, 9.6, 0, 6.5); wall(-DW, DW, DH, 6.5);
  // fat rolled frame
  const path = [[-DW, 0], [-DW, DH * .5], [-DW, DH - .55], [-DW + .16, DH - .16], [-DW + .55, DH], [0, DH], [DW - .55, DH], [DW - .16, DH - .16], [DW, DH - .55], [DW, DH * .5], [DW, 0]]; const pf = curve2(path);
  const fr = new Cloth(tube(q => { const a = pf(q); return [a[0], a[1], .03]; }, () => .155, 1), { nu: 24, nv: 130, cols: 24, rows: 230, mat: frameM, hair: 1300, hairLen: .06, seed: 60 }); g.add(fr.mesh);
  const floor = new Cloth(plane([-7, 0, 6.4], [14, 0, 0], [0, 0, -6.45]), { nu: 8, nv: 8, cols: 260, rows: 130, mat: floorM, shadow: false }); g.add(floor.mesh);
  // the mat
  const ms = matSwatch(), matM = knit({ map: ms.tex(), cols: MAT.c, sheen: .5 }); const MW = 8.7, MZ = 2.42, MZ0 = 2.98;
  const matP = plane([-MW / 2, .07, MZ0], [MW, 0, 0], [0, 0, -MZ], (p, a, b) => { p.y += .012 * Math.sin(a * 23) * Math.sin(b * 5) + .05 * Math.pow(Math.abs(a * 2 - 1), 14); const e = Math.min(a, 1 - a, b * .35, (1 - b) * .35) * 60; p.y -= .055 * Math.exp(-e); });
  const mat = new Cloth(matP, { nu: 120, nv: 26, cols: MAT.c, rows: MAT.r, mat: matM, hair: 1800, hairLen: .06, seed: 70 }); g.add(mat.mesh);
  // what the mat was lying on: a line knitted into the floor itself
  const UC = 262, us = new Swatch(UC, 28, FLOOR), ut = '값은 2만 달러, 그리고 당신의 집'; us.text(ut, Math.round((UC - Swatch.width(ut)) / 2), 7, '#FFF6E2'); const uw = MW / UC, off = Math.round((7 - MW / 2) / uw), underM = knit({ map: us.tex(), cols: UC, off: [off, 0], rib: [6 * 14 / 260 / uw, .5, .35], sheen: .3, solid: true });
  const under = new Cloth(plane([-MW / 2, .012, MZ0], [MW, 0, 0], [0, 0, -MZ]), { nu: 6, nv: 4, cols: UC, rows: 28, st0: [off, 0], mat: underM, shadow: false }); g.add(under.mesh);
  // fringe at both ends
  { const fy = yarn({ color: PAL.cherry }), r = seeded(8), N = 56, S = 10, R = 6, p = [], nn = [], y = [], ix = []; for (let i = 0; i < N; i++) { const side = i % 2 ? 1 : -1, z = MZ0 - .06 - (i >> 1) / (N / 2 - 1) * (MZ - .12), L = .30 + r() * .12, dz = (r() - .5) * .16, cv = (r() - .5) * .10, b0 = p.length / 3; for (let k = 0; k <= S; k++) { const t = k / S; for (let j = 0; j <= R; j++) { const a = j / R * TAU, w = .021 * (1 + t * .25); p.push(side * (MW / 2 - .05 + L * t), .055 - .02 * t + .015 * Math.sin(t * 6 + i) + Math.sin(a) * w, z + dz * t * t + cv * Math.sin(t * 5) + Math.cos(a) * w * side); nn.push(0, Math.sin(a), Math.cos(a) * side); y.push(L * t / .021, a); if (k < S && j < R) { const q = b0 + k * (R + 1) + j, e = q + R + 1; ix.push(q, e, q + 1, q + 1, e, e + 1); } } } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); ge.setAttribute('yv', new THREE.Float32BufferAttribute(y, 2)); ge.setIndex(ix); fy.side = THREE.DoubleSide; const m = new THREE.Mesh(ge, fy); m.castShadow = m.receiveShadow = true; g.add(m); var fringe = m; }
  // lamp on a red strand
  const lampM = knit({ color: blend(PAL.glow, PAL.oat, .4), cols: 48, glow: '#ffc36a', sheen: .3, side: THREE.DoubleSide }), LP = [-3.35, 3.62, 1.15]; const lamp = new Cloth(lathe([[.62, -.36], [.60, -.30], [.47, .05], [.27, .32], [.10, .40]], 1, 2, LP), { nu: 44, nv: 16, cols: 48, rows: 15, mat: lampM, hair: 300, hairLen: .07, seed: 80, shadow: false }); g.add(lamp.mesh);
  const yM = yarn({ color: PAL.cherry }), cord = new Strand({ seg: 40, rad: 8, mat: yM, shadow: false }); cord.set([[LP[0], LP[1] + .38, LP[2]], [LP[0] + .01, LP[1] + 1.4, LP[2]], [LP[0], LP[1] + 3, LP[2]]], .035); g.add(cord.mesh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.20, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd58a').multiplyScalar(3.2) })); bulb.position.set(LP[0], LP[1] - .20, LP[2]); g.add(bulb);
  // a needle: dark steel
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 9, 24, 1), new THREE.MeshPhongMaterial({ color: '#4a4039', specular: '#ffe9cc', shininess: 60 })); { const p = needle.geometry.attributes.position; void p; } const tipG = new THREE.SphereGeometry(.07, 24, 16); tipG.scale(1, 6, 1); const tip = new THREE.Mesh(tipG, needle.material); tip.position.y = -4.5; needle.add(tip); needle.castShadow = tip.castShadow = true; const nG = new THREE.Group(); needle.position.y = 4.5 + .55; nG.add(needle); g.add(nG);
  // a peg on the wall for the loose end
  const peg = new THREE.Mesh(new THREE.SphereGeometry(.075, 18, 12), new THREE.MeshPhongMaterial({ color: '#4a4039', specular: '#ffe9cc', shininess: 40 })); peg.position.set(2.62, 1.74, .10); peg.castShadow = true; g.add(peg);
  const tassel = new THREE.Group(); { const r = seeded(33), cv = Array.from({ length: 18 }, () => { const a = r() * TAU, q = .015 + r() * .045, l = .24 + r() * .06; return { r: .012, f: t => [Math.cos(a) * q * (.4 + t * 1.1) + .0001, -l * t, Math.sin(a) * q * (.4 + t * 1.1)] }; }); tassel.add(skein(cv, yarn({ color: PAL.cherry }), 8, 5)); const kn = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshLambertMaterial({ color: PAL.cherry })); kn.castShadow = true; tassel.add(kn); } g.add(tassel);
  // the closed door of the last page: hinge on the left, handle on our side
  only(3, 9); const LW = 3.86, LHt = 4.0, lc = 126, lr = 116, ls = new Swatch(lc, lr, PAL.cherry), DK = blend(PAL.cherry, PAL.char, .45); ls.frame(4, 4, lc - 8, lr - 8, DK).frame(6, 6, lc - 12, lr - 12, DK); ls.text('손잡이는', 12, 15, blend(PAL.oat, '#ffffff', .25)); ls.text('당신 쪽에', 12, 37, blend(PAL.oat, '#ffffff', .25)); ls.text('있다', 12, 58, blend(PAL.oat, '#ffffff', .25));
  const leaf = new THREE.Group(); leaf.position.set(-LW / 2, .11, -.02); g.add(leaf); const leafM = knit({ map: ls.tex(), cols: lc, sheen: .5, hole: 'round', side: THREE.DoubleSide }); leafM.u.uHole.value.set(lc - 13.5, 50, 0, 0);
  const lf = new Cloth(plane([0, 0, 0], [LW, 0, 0], [0, LHt, 0], (p, a, b) => { const e = Math.min(a, 1 - a, b, 1 - b); p.z += .07 * (1 - Math.exp(-e * 40)); }), { nu: 40, nv: 40, cols: lc, rows: lr, mat: leafM, hair: 1500, hairLen: .06, seed: 95 }); leaf.add(lf.mesh);
  const edge = new Cloth(tube(v => { const q = v * 4, k = Math.min(3, Math.floor(q)), f = q - k; return [[f * LW, 0, .02], [LW, f * LHt, .02], [LW * (1 - f), LHt, .02], [0, LHt * (1 - f), .02]][k]; }, () => .06, 1), { nu: 10, nv: 160, cols: 10, rows: 360, mat: knit({ color: DK, cols: 10 }) }); leaf.add(edge.mesh);
  const hdl = new THREE.Group(); hdl.position.set(LW - .42, 2.02, .10); leaf.add(hdl); const wrapM = knit({ color: PAL.oat, cols: 22, rib: [2, .5, .4], sheen: .7 }), rosM = knit({ color: PAL.char, cols: 40, sheen: .9 }); const ros = new Cloth(lathe([[.0, 0], [.18, .0], [.215, .03], [.20, .075], [.12, .10], [.0, .105]], 1, 2), { nu: 36, nv: 14, cols: 40, rows: 12, mat: rosM, hair: 120, hairLen: .04, seed: 96 }); ros.mesh.rotation.x = Math.PI / 2; hdl.add(ros.mesh); const lever = new THREE.Group(); hdl.add(lever); const lev = new Cloth(tube(v => { const a = [[0, 0, .05], [0, 0, .20], [-.04, 0, .29], [-.16, 0, .335], [-.45, .005, .34], [-.80, .0, .33], [-.90, -.01, .30]], t = v * 6, k = Math.min(5, Math.floor(t)), f = t - k; return a[k].map((x, i) => x + (a[k + 1][i] - x) * f); }, v => .082 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (v - .93) / .07), 2))), 1), { nu: 18, nv: 44, cols: 22, rows: 44, mat: wrapM, hair: 260, hairLen: .035, seed: 97 }); lever.add(lev.mesh);
  const dark = new THREE.Mesh(new THREE.CircleGeometry(.12, 24), new THREE.MeshBasicMaterial({ color: '#0d0907' })); dark.position.set((lc - 13.5) / lc * LW - LW / 2, .11 + 50 / lr * LHt, -.07); g.add(dark); const keyhole = () => [dark.position.x, dark.position.y, .05];
  // light that comes in under the door, and the two feet in it
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, o: { value: 0 }, x: { value: 0 }, c: { value: new THREE.Color('#ffdf9e') } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float k,o,x;uniform vec3 c;void main(){float z=1.-v.y;float X=(v.x-.5)*4.6;float spread=.02+z*.5;float side=smoothstep(1.93+spread*.35,1.93-spread*.35,abs(X));float f=exp(-z*mix(4.2,1.6,o));float a=0.;for(int i=0;i<2;i++){float q=(i==0?-.36:.36)+x;a+=smoothstep(.27+spread*.22,.27-spread*.22,abs(X-q*(1.+z*.25)));}float m=side*f*(1.-.95*min(a,1.)*(1.-z*.35));gl_FragColor=vec4(c*m*k,1.);}` })); spill.rotation.x = -Math.PI / 2; spill.position.set(0, .012, 1.28); g.add(spill);
  // the mitten string: one strand from cuff to cuff, behind the neck
  only(1, 2, 5, 6, 7, 8, 9); const string = new Strand({ seg: 90, rad: 8, mat: yM }); v.group.add(string.mesh);
  // the end one can pull
  only(1, 2, 3, 9); const loose = new Strand({ seg: 80, rad: 10, mat: yM }); g.add(loose.mesh);
  // macro loops in front of the chest
  only(1); const LC = 46, LR = 36, r0 = 22; const loops = makeLoops(LC, LR, (i, r) => { const a = v.sw.d, x = Math.round(TC / 2 - LC / 2 + i), y = r + r0, o = (y * TC + x) * 4; return '#' + [0, 1, 2].map(k => a[o + k].toString(16).padStart(2, '0')).join(''); });
  g.add(loops); const T = v.parts.torso, A = T.at(.5 - 4 / TC, .55), B = T.at(.5 + 4 / TC, .55), qx = (B.x - A.x) / 8, C0 = T.at(.5, r0 / T.rows), C1 = T.at(.5, (r0 + 20) / T.rows), qy = (C1.y - C0.y) / 20; const cal = { qx, qy, y0: C0.y, z0: C0.z - .62 + .004 };
  return { under: under.mesh, cal, nG, leaf, leafM, lever, hdl, spill, LW, LHt, dark, keyhole, cord, bulb, peg, tassel, group: g, v, n, mat, matM, wallM, frameM, floorM, lampM, lamp, LP, string, loose, loops, r0, LC, LR, fringe, MW, MZ, MZ0, yM, ms };
}
