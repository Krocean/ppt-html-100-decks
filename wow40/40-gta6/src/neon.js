/* neon.js : glass tubes bent along the centre lines of the letters, in open channel letters, on a sign. */
import * as THREE from 'three';
import { mat } from './base.js';
import GL from './glyphs.json';
export const glyph = c => GL.g[c];
export function layout(lines) { // [{t,size,x,y,align,sp}] -> placed glyphs
  const out = [];
  for (const l of lines) { let w = 0; const sp = l.sp || 0; const T = l.g || l.t; for (const c of T) w += (c === ' ' ? GL.space : GL.g[c].a / 1000) + sp; w -= sp; let x = l.x - (l.align === 'c' ? w * l.size / 2 : l.align === 'r' ? w * l.size : 0); l.w = w * l.size; l.x0 = x; for (const c of T) { if (c !== ' ') out.push({ c, x, y: l.y, k: l.size / 1000, line: l }); x += ((c === ' ' ? GL.space : GL.g[c].a / 1000) + sp) * l.size; } }
  return out;
}
const pts = (p, g) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([g.x + p[i] * g.k, g.y + p[i + 1] * g.k]); return o; };
class Geo {
  constructor() { this.p = []; this.n = []; this.a = []; this.i = []; }
  v(p, n, a) { this.p.push(...p); this.n.push(...n); this.a.push(...a); return this.p.length / 3 - 1; }
  tube(P, closed, r, z, q, kind, seed, seg = 7) {
    const N = P.length, ring = [], L = [0]; for (let i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const tot = L[N - 1] + (closed ? Math.hypot(P[0][0] - P[N - 1][0], P[0][1] - P[N - 1][1]) : 0) || 1;
    const add = (c, t, rr, dz, u, back) => { const nx = -t[1], ny = t[0], row = []; for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28318, cx = Math.cos(a), cz = Math.sin(a); row.push(this.v([c[0] + nx * cx * rr, c[1] + ny * cx * rr, z + cz * rr + dz], [nx * cx + t[0] * back, ny * cx + t[1] * back, cz], [u, q, kind, seed])); } ring.push(row); };
    const T = i => { const a = P[closed ? (i - 1 + N) % N : Math.max(0, i - 1)], b = P[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    if (!closed) { const t = T(0); for (const k of [1, .7, .35]) { const s = Math.sqrt(1 - k * k); add([P[0][0] - t[0] * r * k, P[0][1] - t[1] * r * k], t, r * Math.max(s, .02), 0, 0, -k); } }
    for (let i = 0; i < N; i++) add(P[i], T(i), r, 0, L[i] / tot, 0);
    if (closed) add(P[0], T(0), r, 0, 1, 0); else { const t = T(N - 1); for (const k of [.35, .7, 1]) { const s = Math.sqrt(1 - k * k); add([P[N - 1][0] + t[0] * r * k, P[N - 1][1] + t[1] * r * k], t, r * Math.max(s, .02), 0, 1, k); } }
    for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < seg; j++) { const a = ring[i][j], b = ring[i][j + 1], c = ring[i + 1][j], d = ring[i + 1][j + 1]; this.i.push(a, c, b, b, c, d); }
  }
  wall(P, z0, z1, q, kind, seed) { const N = P.length; let prev = null, first = null; for (let i = 0; i <= N; i++) { const p = P[i % N], a = P[(i - 1 + N) % N], b = P[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0]; const u = i / N, v0 = this.v([p[0], p[1], z0], n, [u, q, kind, seed]), v1 = this.v([p[0], p[1], z1], n, [u, q, kind + .5, seed]); if (prev) this.i.push(prev[0], v0, prev[1], prev[1], v0, v1); prev = [v0, v1]; } }
  face(shape, z, q, kind, seed) { const g = new THREE.ShapeGeometry(shape, 1), p = g.attributes.position, b = this.p.length / 3; for (let i = 0; i < p.count; i++) this.v([p.getX(i), p.getY(i), z], [0, 0, 1], [0, q, kind, seed]); for (const i of g.index.array) this.i.push(b + i); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); return g; }
}
const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]); return Math.abs(a / 2); };
const inside = (pt, q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > pt[1]) !== (q[j][1] > pt[1]) && pt[0] < (q[j][0] - q[i][0]) * (pt[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r; };
export function shapesOf(list) { // contours -> shapes with holes
  const s = list.map(p => ({ p, a: area(p), k: [] })).sort((a, b) => b.a - a.a); s.forEach((m, i) => { m.d = 0; for (let j = i - 1; j >= 0; j--) if (inside(m.p[0], s[j].p)) { m.d = s[j].d + 1; m.up = s[j]; break; } });
  const out = []; s.forEach(m => { const v = m.p.map(q => new THREE.Vector2(...q)); if (m.d % 2 === 0) { m.s = new THREE.Shape(v); out.push(m.s); } else m.up.s.holes.push(new THREE.Path(v)); }); return out;
}
export const contoursOf = (g, key) => glyph(g.c)[key].map(p => pts(p, g));
export const FRAG_TUBE = `uniform float uHot;
vec3 tube(vec3 colr,float nv,float on,vec3 N,vec3 V,vec3 P){float c=clamp(nv,0.,1.);vec3 hot=colr*(.8+1.5*c)+vec3(1.,.80,.86)*pow(c,3.4)*uHot;
 float fr=pow(1.-c,2.5);vec3 R=reflect(-V,N);float sp=pow(max(dot(R,normalize(vec3(-.3,.8,.5))),0.),40.);vec3 off=(vec3(.10,.075,.095)+colr*.05)*(ambient(N)*2.+lights(P,N,.5)*.35)+(fr*.8+sp*1.2)*(uAmb*.8*uSky+lights(P,vec3(0.,0.,1.),1.)*.05);return mix(off,hot*1.35,on)+off*.2;}
float ignite(float on,float q,float sd,float u){float x=clamp((on*1.35-q)/.35,0.,1.);float a=step(.001,x);float fl=x>=1.?1.:x<.16?.55*a:x<.34?.05:x<.52?.8:x<.62?.25:mix(.72,1.,(x-.62)/.38);return fl;}
`;
/** o: { lines, r (tube radius in em), depth, color, rim, second } ; returns mesh with uniforms on, glass, k */
export function neon(o) {
  const g = new Geo(), gs = layout(o.lines); let total = 0; const R = o.r || .021, D = o.depth ?? .10; gs.forEach(q => total += glyph(q.c).s.length); let n = 0;
  gs.forEach((q, gi) => {
    const em = q.k * 1000, G = glyph(q.c);
    if (!o.bare) { const cs = contoursOf(q, 'o').filter(p => area(p) > em * em * .0012); shapesOf(cs).forEach(s => g.face(s, .012 * em, gi / gs.length, 3, gi)); cs.forEach(p => { g.wall(p, 0, D * em, gi / gs.length, 1, gi); if (o.rim) g.tube(p, true, R * em * .42, D * em, gi / gs.length, 2, gi + .5, 5); }); }
    G.s.forEach((s, i) => g.tube(pts(s.p, q), !!s.c, R * em * (q.line.r || 1), D * em * .62, (n++) / total * .96, 0, h(gi * 7 + i)));
  });
  const uni = { uOn: { value: 1 }, uK: { value: 1 }, uGlass: { value: 1 }, uC: { value: new THREE.Color(o.color || '#ff629f') }, uC2: { value: new THREE.Color(o.rim || '#ffa045') }, uBody: { value: new THREE.Color(o.body || '#180a20') }, uDead: { value: 0 }, uRev: { value: .42 }, uCore: { value: 1 }, uRim: { value: 1 }, uMilk: { value: o.milk || 0 }, uHot: { value: o.hot ?? .9 }, uFar: { value: o.far ? 1 : 0 } };
  const m = mat(`attribute vec4 aA;varying vec4 vA;varying vec3 vN,vP;void main(){vA=aA;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vN.y*=uFlip;w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec4 vA;varying vec3 vN,vP;uniform float uOn,uK,uGlass,uDead,uMilk,uRev,uCore,uRim,uFar;uniform vec3 uC,uC2,uBody;${FRAG_TUBE}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);float k=vA.z;vec3 c;float on=ignite(uOn,vA.y,vA.w,vA.x)*uK;
 if(uDead>0.)on*=mix(uRev,1.,step(uDead,h11(floor(vA.w*97.))));
 if(k<.25){if(min(uGlass,uCore)<.02)discard;float e=smoothstep(.0,.035,vA.x)*smoothstep(1.,.965,vA.x);c=tube(uC,dot(N,V),on*mix(.25,1.,e),N,V,vP)*mix(.35,1.,uGlass);c+=uMilk*(1.-clamp(on,0.,1.))*e*vec3(1.,.86,.84)*(.45+.55*clamp(dot(N,V),0.,1.))*(uAmb*uSky+lights(vP,vec3(0.,0.,1.),1.)*.2);}
 else if(k>1.9&&k<2.4){if(uGlass<.02)discard;c=tube(uC2,dot(N,V),on*.8*uRim,N,V,vP)*mix(.35,1.,uGlass);}
 else if(k<1.8){float d=(k-1.)*2.;c=uBody*(ambient(N)*2.+lights(vP,N,.2))+uC*on*.30*(1.-d*.6);}
 else c=uBody*.8*(ambient(vec3(0.,.3,1.))+lights(vP,vec3(0.,0.,1.),.3)*.5)+uC*on*.085;
 if(uFar<.5)c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, uni);
  const me = new THREE.Mesh(g.done(), m); me.userData.u = uni; me.userData.glyphs = gs; me.userData.w = o.lines[0].w; return me;
}
const h = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
/** the wall of the opening: the letters are windows with two tubes round each */
export function windowWall(o) {
  const g = new Geo(), t = new Geo(), gs = layout(o.lines); const all = [], infos = []; gs.forEach((q, gi) => { const em = q.k * 1000; const cs = contoursOf(q, o.key || 'o').filter(p => area(p) > em * em * .004); all.push(...cs); infos.push({ q, cs, em }); });
  const S = new THREE.Shape([[-o.w, 0], [o.w, 0], [o.w, o.h], [-o.w, o.h]].map(p => new THREE.Vector2(...p))), outer = shapesOf(all); // islands inside a letter stay wall
  const isl = []; outer.forEach(s => { S.holes.push(new THREE.Path(s.getPoints())); s.holes.forEach(h => isl.push(new THREE.Shape(h.getPoints()))); });
  g.face(S, 0, 0, 0, 0); isl.forEach(s => g.face(s, 0, 0, 0, 0));
  const D = o.thick; all.forEach(p => g.wall(p, -D, 0, 0, 1, 0));
  let n = 0; const N = all.length; infos.forEach(({ q, cs, em }, gi) => { cs.forEach((p, i) => { const e = contoursOf(q, 'f').filter(r => area(r) > em * em * .004); const st = o.start[gi], du = o.dur[gi]; t.tube(rot(p, o.turn?.[gi] || 0), true, o.r * em, o.r * em * 2.2, st + du * .22, 0, gi, 9); if (e[i]) t.tube(rot(e[i], o.turn?.[gi] || 0), true, o.r * em * 1.25, o.r * em * 2.6, st, 1, gi, 9); }); });
  return { wall: g.done(), tubes: t.done(), glyphs: gs, contours: all, infos };
}
const rot = (p, u) => { const k = Math.floor(p.length * u); return [...p.slice(k), ...p.slice(0, k)]; };
