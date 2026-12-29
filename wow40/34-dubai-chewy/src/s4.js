/* 4 and 5. Three signboards, thirteen sweets under each. The boards are square beams: turned by a quarter they show a side of white cream with a groove, and the grooves fill with raspberry. */
import * as THREE from 'three';
import { edible, Many } from './mats.js';
import { PH, X5, U5 } from './kinds.js';
import { field, print } from './letters.js';
import { clamp, mix, smooth, easeOut, easeIn, easeInOut, backOut, hash } from './stage.js';
export { PH, X5, U5 };
export const COLS = 13, RC = .31, DAYS = [3.5, 4.9, 5.5];
const DARK = new THREE.Color('#a67d4c'), DARKS = new THREE.Color('#826045');
const rows = [
  { a: '#3c1e13', b: '#fff3e4', w: [] },
  { a: '#f0546e', b: '#fff3e4', w: [{ t: '이불집이', x: 640, y: 94, size: 150, sp: -4 }], s: 0 },
  { a: '#abc640', b: '#3c1e13', w: [{ t: '쿠키를', x: 1230, y: 94, size: 150, sp: -4 }], s: 1 },
  { a: '#db9d40', b: '#3c1e13', w: [{ t: '팔았다', x: 640, y: 94, size: 150, sp: -4 }], s: 2 },
  { a: '#3c1e13', b: '#fff3e4', w: [] }
];
const side = [{ row: 1, x: 3.35, n: '이불', c: '#3c1e13', k: '#fff3e4', f: ['이불집도', '1월에', '쿠키를 팔았다'] }, { row: 2, x: -3.35, n: '닭발', c: '#fff3e4', k: '#d23b56', f: ['닭발집도', '1월에', '쿠키를 팔았다'] }, { row: 3, x: 3.1, n: '초밥', c: '#f0546e', k: '#fff3e4', f: ['가장 잘 팔리는 메뉴', '매출 30% 증가', '한 초밥집 주인의 말'] }];
/** boards = false: only the sweets (pages 7 and 8 of a Mac) */
export function makeFour(ck, boards = true) {
  const root = new THREE.Group(), beams = [], len = [{ value: 0 }, { value: 0 }, { value: 0 }, { value: 0 }, { value: 0 }];
  const face = new THREE.PlaneGeometry(12.4, PH), creamG = new THREE.PlaneGeometry(22, PH), box = new THREE.BoxGeometry(22, PH, PH - .01), shelf = new THREE.BoxGeometry(22, .07, 1.06), W = 2048, Hh = 284;
  if (boards) rows.forEach((r, i) => {
    const g = new THREE.Group(), lit = { value: 1 }, ca = new THREE.Color(r.a), cs = new THREE.Color('#6b3820'); g.position.y = (2 - i) * PH; root.add(g);
    const body = new THREE.Mesh(box, edible({ color: r.a, rough: .5 })); body.castShadow = body.receiveShadow = true; g.add(body);
    const has = r.w.length > 0, tS = has ? field(W, Hh, r.w, 16) : null;
    const sign = new THREE.Mesh(face, edible({ kind: 'sign', color: '#ffffff', rough: .34, uniforms: { uHas: { value: has ? 1 : 0 }, tP: { value: tS }, cA: { value: new THREE.Color(r.a) }, cB: { value: new THREE.Color(r.b) }, uLit: lit, cU: { value: DARK } } }));
    sign.position.z = PH / 2 + .002; sign.receiveShadow = true; g.add(sign);
    const u = { uLen: len[i], uOn: { value: 1 }, uHas: { value: i > 0 && i < 4 ? 1 : 0 } };
    const cr = new THREE.Mesh(creamG, edible({ kind: 'groove', color: '#fff4e8', rough: .42, sss: .10, sssTint: '#ffe4cc', uniforms: u }));
    cr.rotation.x = Math.PI / 2; cr.position.y = -PH / 2 - .002; cr.receiveShadow = true; g.add(cr);
    const sf = new THREE.Mesh(shelf, edible({ color: '#6b3820', rough: .45 })); sf.position.set(0, -PH / 2 + .03, PH / 2 + .53); sf.castShadow = sf.receiveShadow = true; sf.visible = i > 0 && i < 4; g.add(sf);
    beams.push({ g, sf, u, sign, cr, i, light: v => { lit.value = v; body.material.color.lerpColors(DARK, ca, v); sf.material.color.lerpColors(DARKS, cs, v); } });   // v = 0: a signboard whose light is still off has the colour of the wall it falls past
  });
  const plates = !boards ? [] : side.map((s, k) => {
    const mk = (bg, fg, dr) => print(640, 356, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 9; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 26); g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; dr(g, w, h); });
    const A = mk(s.c, s.k, (g, w, h) => { g.font = '400 236px Accent'; g.fillText(s.n, w / 2, h / 2 + 8); }), B = mk(s.k, s.c, (g, w, h) => s.f.forEach((t, i) => { const big = k === 2 ? i === 1 : i === 2; g.font = big ? '400 100px Accent' : '400 62px Text'; g.fillText(t, w / 2, h / 2 + (i - 1) * (k === 2 ? 98 : 88) + 4, w - 70); })); A.colorSpace = B.colorSpace = THREE.SRGBColorSpace;
    const pv = new THREE.Group(), geo = new THREE.BoxGeometry(2.28, 1.27, .13), mm = t => edible({ kind: 'print', rough: .28, uniforms: { tP: { value: t } } }), edge = edible({ color: '#4a2616', rough: .5 });
    const m = new THREE.Mesh(geo, [edge, edge, edge, edge, mm(A), mm(B)]); m.castShadow = m.receiveShadow = true; pv.add(m); pv.position.set(s.x, .10, PH / 2 + 1.02); beams[s.row].g.add(pv); return { pv, ...s };
  });
  // whole sweets, coarse copies of the big one
  const thin = b => { const p = b.geo.attributes.position, uv = b.geo.attributes.uv, nr = b.geo.attributes.normal, nu = 330, step = 6, cu = [], cv = []; for (let i = 0; i < nu - 1; i += 7) cu.push(i); cu.push(nu - 1); for (let j = 0; j <= 142; j += 6) cv.push(j); cv.push(142); const P = [], U = [], N = [], I = []; cv.forEach(j => cu.forEach(i => { const k = j * nu + i; P.push(p.getX(k), p.getY(k), p.getZ(k)); U.push(uv.getX(k), uv.getY(k)); N.push(nr.getX(k), nr.getY(k), nr.getZ(k)); })); const n = cu.length, fl = b === ck.bl; for (let j = 0; j < cv.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, c = a + n; fl ? I.push(a, c, a + 1, a + 1, c, c + 1) : I.push(a, a + 1, c, a + 1, c + 1, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  const NC = 3 * COLS, coat = b => { const m = new Many(thin(b), edible({ kind: 'berry', baked: b, sss: .02 }), NC); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); return { m, a: m.tint }; };
  const cl = coat(ck.bl), cr = coat(ck.br), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const home = i => { const r = Math.floor(i / COLS), c = i % COLS; return [(c - (COLS - 1) / 2) * .86, (1 - r) * PH - PH / 2 + .065 + RC * .93, PH / 2 + .56]; };
  function put(i, x, y, z, s, ry, rz = 0, b = 0, rx = 0) { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(s, s * .92, s)); cl.m.setMatrixAt(i, M); cr.m.setMatrixAt(i, M); const k = 1 + b, j = i * 4; for (const { a } of [cl, cr]) { a.array[j] = Q.x * k; a.array[j + 1] = Q.y * k; a.array[j + 2] = Q.z * k; a.array[j + 3] = Q.w * k; } }   // b: how far it is a raspberry (kinds.js, berry)
  const done = n => { [cl, cr].forEach(c => { c.m.count = n; c.m.visible = n > 0; c.m.instanceMatrix.needsUpdate = true; c.a.needsUpdate = true; }); };
  // which sweets were still one at a given step: [row], then halves of the row
  const cuts = [[0, 13], [0, 7, 13], [0, 4, 7, 10, 13], [0, 2, 4, 6, 7, 9, 10, 12, 13]]; const grp = (c, l) => { const k = cuts[l]; for (let i = 0; i < k.length - 1; i++) if (c < k[i + 1]) return [k[i], k[i + 1]]; };
  const cen = (c, l) => { if (l > 3) return [(c - 6) * .86, 1, c]; const [a, b] = grp(c, l); return [((a + b - 1) / 2 - 6) * .86, b - a, a]; };
  return { root, beams, plates, len, home, put, done, cen, NC, rows };
}
