/* props.js : palms, steel, painted boards, cars, rails. */
import * as THREE from 'three';
import { mat, lin } from './base.js';
import { seeded } from './stage.js';
/* ---------- merged solids ---------- */
export class Solid {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  add(g, color, m, em = 0) { if (m) g.applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, c = lin(color); for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(...c, em); } if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this; }
  box(x, y, z, w, h, d, color, em = 0, rot = null) { const g = new THREE.BoxGeometry(w, h, d); const m = new THREE.Matrix4(); if (rot) m.makeRotationFromEuler(new THREE.Euler(...rot)); m.setPosition(x, y, z); return this.add(g, color, m, em); }
  cyl(x, y, z, r, h, color, em = 0, rot = null, r2 = r, seg = 10) { const g = new THREE.CylinderGeometry(r2, r, h, seg); const m = new THREE.Matrix4(); if (rot) m.makeRotationFromEuler(new THREE.Euler(...rot)); m.setPosition(x, y, z); return this.add(g, color, m, em); }
  beam(a, b, r, color) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const g = new THREE.BoxGeometry(r, L, r); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return this.add(g, color, new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1))); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(this.c, 4)); g.setIndex(this.i); return g; }
  mesh(u) { return new THREE.Mesh(this.geo(), solidMat(u)); }
}
export function solidMat(u = {}) {
  const uni = { uEm: { value: 1 }, uGloss: { value: .25 }, ...u };
  const m = mat(`attribute vec4 aC;varying vec4 vC;varying vec3 vN,vP;void main(){vC=aC;mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
 mm=mm*instanceMatrix;
#endif
 vec4 w=mm*vec4(position,1.);vN=normalize(mat3(mm)*normal);vN.y*=uFlip;w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec4 vC;varying vec3 vN,vP;uniform float uEm,uGloss;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(!gl_FrontFacing)N=N;float n=texture2D(uNoise,vP.xy*.13+vP.z*.11).r;vec3 al=vC.rgb*(.7+.6*n);
 float rim=pow(max(1.-abs(dot(N,V)),0.),3.);vec3 c=al*(ambient(N)*1.2+sunlit(N)*8.+lights(vP,N,.12)*1.2);float bk=pow(max(dot(-V,uSun),0.),6.);c+=uSunC*rim*bk*.10*uSky*smoothstep(-.06,.02,uSun.y);
 vec3 R=reflect(-V,N);c+=uGloss*(.04+.5*rim)*mix(uHor,uMid,clamp(R.y*2.,0.,1.))*uSky;c+=vC.rgb*vC.a*uEm;c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, uni);
  m.userData = uni; return m;
}
/** the small things that shine by themselves, all with one program. kind 0 warning lamp, 1 strip, 2 band of glass, 3 needle, 4 wheel of the counter. road: lies along the road and bends with it */
export function bit(kind, u = {}, road = 0) {
  return mat(`varying vec3 vN,vV;varying vec2 vU;uniform float uRoad;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(uCam-w.xyz);if(uRoad>.5)w.xyz=bend(w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vN,vV;varying vec2 vU;uniform vec3 uC;uniform float uI,uD,uKind;uniform sampler2D uMap;void main(){vec3 c;
 if(uKind<.5){float f=.4+.6*abs(vN.z);c=mix(vec3(.25,.09,.03),vec3(5.5,2.0,.35)*f,uI);}
 else if(uKind<1.5)c=vec3(2.6,.42,1.1)*uI;
 else if(uKind<2.5){float q=clamp(dot(normalize(vN),vV),0.,1.);c=uC*(.8+1.6*q)*uI+vec3(1.,.8,.86)*pow(q,3.5)*.7*uI;}
 else if(uKind<3.5)c=uC*(.6+.4*abs(vN.z));
 else{float y=(vU.y-.5)*2.;float a=asin(clamp(y*.92,-1.,1.))/1.168;float v=uD-a*.62;vec3 t=texture2D(uMap,vec2(vU.x,1.-(v+.5)/10.)).rgb;float sh=cos(a*1.25);float e=smoothstep(0.,.06,vU.x)*smoothstep(1.,.94,vU.x);c=t*vec3(1.,.72,.62)*sh*sh*(.30+.55*e);}
 gl_FragColor=vec4(c,1.);}`, { uC: { value: new THREE.Color(1, 1, 1) }, uI: { value: 0 }, uD: { value: 0 }, uMap: { value: null }, uKind: { value: kind }, uRoad: { value: road }, ...u });
}
/* ---------- painted boards ---------- */
export function board(w, h, ppm, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * ppm); c.height = Math.round(h * ppm); const g = c.getContext('2d'); g.scale(c.width / (o.vw || c.width), c.width / (o.vw || c.width)); draw(g, o.vw || c.width, (o.vw || c.width) * h / w);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  const uni = { uMap: { value: t }, uLit: { value: o.lit ?? .25 }, uA: { value: 1 }, uGlowT: { value: o.glow || null }, uGlow: { value: new THREE.Color(0, 0, 0) }, uGlowM: { value: o.glowM || new THREE.Matrix3() }, uSelf: { value: o.self ?? 0 } };
  const m = mat(`varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vN.y*=uFlip;w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec2 vU;varying vec3 vN,vP;uniform sampler2D uMap;uniform float uLit,uA,uSelf;uniform vec3 uGlow;uniform mat3 uGlowM;uniform sampler2D uGlowT;
void main(){vec4 t=texture2D(uMap,vU);if(t.a<.01)discard;vec3 N=normalize(vN),V=normalize(uCam-vP);float n=texture2D(uNoise,vU*vec2(1.7,1.1)+.3).r,dr=texture2D(uNoise,vec2(vU.x*3.,vU.y*.13)).a;vec3 al=t.rgb*(.72+.5*n)*(.8+.35*dr);
 vec3 c=al*(ambient(N)*2.2+sunlit(N)*5.+lights(vP,N,.2)+vec3(uLit));if(dot(uGlow,vec3(1.))>0.)c+=(al+.075)*(uGlowM*(texture2D(uGlowT,vU).rgb*uGlow))*(.7+.5*n);
 vec3 R=reflect(-V,N);float fr=pow(max(1.-abs(dot(N,V)),0.),4.);c+=fr*.25*mix(uHor,uMid,clamp(R.y,0.,1.))*uSky;c+=t.rgb*uSelf;c=fog(c,vP);gl_FragColor=vec4(c,t.a*uA);}`, uni, { transparent: !!o.alpha });
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.userData.u = uni; me.userData.redraw = d2 => { g.clearRect(0, 0, 1e4, 1e4); d2(g, o.vw || c.width, (o.vw || c.width) * h / w); t.needsUpdate = true; }; return me;
}
/** picture of the light a neon sign throws on the board behind it (r,g,b = line 1,2,3) */
export function glowMap(w, h, strokesByChannel, spread = 1) {
  const W = 256, H = Math.round(256 * h / w), out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  const cols = ['#f00', '#0f0', '#00f']; strokesByChannel.forEach((st, ch) => { g.strokeStyle = g.shadowColor = cols[ch]; g.lineCap = g.lineJoin = 'round'; for (const [b, a, lw] of [[34 * spread, .5, 4], [14 * spread, .55, 3], [5 * spread, .5, 2]]) { g.globalAlpha = a; g.shadowBlur = b; g.lineWidth = lw; g.shadowOffsetX = 1000; g.beginPath(); st.forEach(p => p.forEach((q, i) => { const x = (q[0] / w + .5) * W - 1000, y = (.5 - q[1] / h) * H; i ? g.lineTo(x, y) : g.moveTo(x, y); })); g.stroke(); } });
  const t = new THREE.CanvasTexture(out); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}
/* ---------- palms ---------- */
/** lod 0: every leaflet; 1: every second one, twice as wide; 2: one in four, as a single triangle. The same chance numbers are drawn each time: it is the same palm, seen from farther away */
export function palmGeo(seed, lod = 0) {
  const R = seeded(seed), P = [], N = [], C = [], I = []; const v = (p, n, c) => { P.push(...p); N.push(...n); C.push(...c); return P.length / 3 - 1; };
  const H = 11.5, lean = 1.3 + R() * .9, seg = [14, 7, 5][lod], rad = [7, 5, 4][lod], rib = [1, 2, 5][lod], top = [];
  for (let i = 0; i <= seg; i++) { const u = i / seg, x = lean * u * u, y = H * u, r = (.27 - .12 * u + .16 * Math.exp(-u * 16)) * (lod ? 1.025 : 1 + (i % 2) * .05); for (let j = 0; j <= rad; j++) { const a = j / rad * 6.283; v([x + Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a), .1, Math.sin(a)], [u * .3, 0, 0, 0]); } if (i) for (let j = 0; j < rad; j++) { const a = (i - 1) * (rad + 1) + j, b = a + rad + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } top[0] = x; top[1] = y; }
  const nF = 21; for (let f = 0; f < nF; f++) { // fronds
    const az = f / nF * 6.283 * 2.618 + R() * .5, el = f < 5 ? 1.05 + R() * .3 : f < 13 ? .55 + R() * .35 : -.05 + R() * .3, L = (f < 5 ? 3.3 : 4.5) * (.85 + R() * .3), droop = (f < 5 ? 1.0 : 1.5) + R() * .5, tw = (R() - .5) * .8, n = 26; const dx = Math.cos(az), dz = Math.sin(az), sx = -dz, sz = dx; let px = top[0], py = top[1] + .1, pz = 0, prev = null; const ph = R();
    for (let i = 0; i <= n; i++) {
      const u = i / n, e = el - droop * u * u * 1.15, st = L / n; if (i) { px += dx * Math.cos(e) * st; pz += dz * Math.cos(e) * st; py += Math.sin(e) * st; }
      const w = .035 * (1 - u) + .008, up = [-dx * Math.sin(e), Math.cos(e), -dz * Math.sin(e)]; if (i % rib === 0 || i === n) { const a = v([px - sx * w, py, pz - sz * w], up, [.35, u, ph, 1]), b = v([px + sx * w, py, pz + sz * w], up, [.35, u, ph, 1]); if (prev) I.push(prev[0], prev[1], a, prev[1], b, a); prev = [a, b]; }
      if (i > 2) for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { // leaflets hang from the rib
        const ll = 1.05 * Math.pow(Math.sin(Math.PI * Math.min(1, u * .86 + .12)), .7) * (.8 + R() * .4), fw = .45 + .4 * u, hang = -.34 - .5 * R() + tw * s * .5; if (lod && (q || lod > 1 && (i + (s > 0 ? 1 : 0)) % 2)) continue;
        const o = ((lod ? .5 : q) * .5) * st, bx = px + dx * Math.cos(e) * o, by = py + Math.sin(e) * o, bz = pz + dz * Math.cos(e) * o, hw = [.055, WIDE[0], WIDE[1]][lod];
        const tx = bx + (sx * s * .85 + dx * fw) * ll, ty = by + (hang + Math.sin(e) * fw) * ll, tz = bz + (sz * s * .85 + dz * fw) * ll; const nn = [up[0] * .8 + sx * s * .3, up[1] * .8, up[2] * .8 + sz * s * .3];
        const A = v([bx - dx * hw, by, bz - dz * hw], nn, [.6, u, ph, 1]), B = v([bx + dx * hw, by, bz + dz * hw], nn, [.6, u, ph, 1]); if (lod > 1) { I.push(A, B, v([tx, ty - .1 * ll, tz], nn, [1, u + .2, ph, 1])); continue; }
        const M1 = v([(bx + tx) / 2 + dx * hw * .9, (by + ty) / 2 + .06, (bz + tz) / 2 + dz * hw * .9], nn, [.8, u + .1, ph, 1]), T = v([tx, ty - .1 * ll, tz], nn, [1, u + .2, ph, 1]); I.push(A, B, M1, A, M1, T); }
    } }
  for (let f = 0; f < 9; f++) { const az = R() * 6.283, l = 1.4 + R(); const x = top[0] - .1, y = top[1]; const a = v([x + Math.cos(az) * .15, y, Math.sin(az) * .15], [Math.cos(az), .2, Math.sin(az)], [.1, .1, .5, 1]), b = v([x + Math.cos(az + .7) * .4, y - l * .6, Math.sin(az + .7) * .4], [Math.cos(az), .2, Math.sin(az)], [.1, .3, .5, 1]), c = v([x + Math.cos(az) * .42, y - l, Math.sin(az) * .42], [Math.cos(az), .2, Math.sin(az)], [.1, .4, .5, 1]); I.push(a, b, c); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}
const WIDE = [.10, .26]; // half the width of a leaflet in the two coarser palms: together they cover as much sky as all the thin ones
export function palms(max, seed, geo, o, one) {
  const g = geo || palmGeo(seed), off = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), ex = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); g.setAttribute('aO', off); g.setAttribute('aE', ex); off.setUsage(THREE.DynamicDrawUsage); ex.setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0;
  const m = one || mat(`attribute vec4 aC,aO;attribute vec3 aE;varying vec4 vC;varying vec3 vN,vP;varying float vF;void main(){vC=aC;vF=aE.z;vec3 p=position*aO.w;float ph=aE.y*6.283+aO.z*.05;float t=uTime;float w=pow(position.y/11.5,2.);p.x+=w*(sin(t*.7+ph)*.16+.05*sin(t*1.9+ph));if(aC.w>.5){float f=aC.y*aC.y;p.y+=f*sin(t*2.1+aC.z*20.+ph)*.16;p.x+=f*sin(t*1.7+aC.z*13.+ph)*.14;p.z+=f*cos(t*1.5+aC.z*17.+ph)*.10;}
 float c=cos(aE.x),s=sin(aE.x);p.xz=mat2(c,-s,s,c)*p.xz;vN=normal;vN.xz=mat2(c,-s,s,c)*vN.xz;vN.y*=uFlip;p+=vec3(aO.x,aO.y,-aO.z);p=bend(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec4 vC;varying vec3 vN,vP;varying float vF;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);float leaf=vC.w;vec3 al=mix(vec3(.055,.034,.042),vec3(.020,.034,.032),leaf);float bk=pow(max(dot(-V,uSun),0.),5.);
 vec3 c=al*(ambient(N)*1.6+sunlit(N)*6.+lights(vP,N,.45)*1.3);c+=uSunC*uSky*smoothstep(-.05,.03,uSun.y)*(leaf*vC.x*bk*.030*vec3(1.,.42,.30)+(1.-leaf)*pow(max(1.-abs(dot(N,V)),0.),3.)*.10*bk);c+=pow(max(1.-abs(dot(N,V)),0.),4.)*uMid*.12*uSky*(1.-leaf);c=fog(c,vP);gl_FragColor=vec4(c,vF);}`, {}, o);
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.userData = { off, ex, max }; return me;
}
/** one kind of palm: a mesh for near, middle and far, each with a list of its own; and the same three lists once more with the next coarser palm, for the mirror in the road */
export function palmSet(seed, max = [20, 36, 60]) {
  const geos = [0, 1, 2].map(l => palmGeo(seed, l)), own = []; max.forEach((m, l) => own.push(palms(m, 0, geos[l], {}, own[0] && own[0].material)));
  const mir = own.map((m, l) => { const q = geos[Math.min(2, l + 1)], g = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'aC']) g.setAttribute(n, q.getAttribute(n)); g.setIndex(q.index); g.setAttribute('aO', m.userData.off); g.setAttribute('aE', m.userData.ex); g.instanceCount = 0; const me = new THREE.Mesh(g, m.material); me.frustumCulled = false; return me; });
  return { geos, own, mir };
}
/** the same palms once more, see-through: the ones that go by too fast to be sharp. First their depth, then their colour, so that leaves do not pile up */
export function ghosts(ms, max) {
  return ms.map((m, i) => { const g = new THREE.InstancedBufferGeometry(), q = m.geos[1]; for (const n of ['position', 'normal', 'aC']) g.setAttribute(n, q.getAttribute(n)); g.setIndex(q.index); const c = palms(max, 0, g, { transparent: true }), k = c.material, d = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: k.uniforms, vertexShader: k.vertexShader, fragmentShader: k.fragmentShader, side: k.side, transparent: true, colorWrite: false })); d.frustumCulled = false; d.renderOrder = 10 + i * 2; c.renderOrder = 11 + i * 2; c.add(d); return c; });
}
/** fill the palms round the camera. list gives {x,s,k,r,h}; run = metres the camera covers during one picture: near palms melt into the sky, far ones stay sharp. Palms out of sight are left out, far ones are drawn with fewer leaves */
export function fillPalms(ms, list, gs, run, S, X, cam, res, hill) {
  const E = cam.projectionMatrix.elements, M = cam.matrixWorldInverse.elements, c = E[8], l1 = Math.hypot(E[0], c - 1), l2 = Math.hypot(E[0], c + 1), zoom = E[5] * .4348 * res;
  const n = ms.map(() => [0, 0, 0]), f = ms.map(() => 0), put = (m, k, p, a) => { m.userData.off.setXYZW(k, p.x, p.y || 0, p.s, p.k); m.userData.ex.setXYZ(k, p.r, p.h, a); }, soft = [];
  for (const p of list) {
    const r = 13 * p.k + 1, y = hill(p.s), x = M[0] * p.x + M[4] * y - M[8] * p.s + M[12], z = M[2] * p.x + M[6] * y - M[10] * p.s + M[14]; // a ball round the foot holds the palm and its mirror image
    if (z > r || E[0] * x + (c - 1) * z < -r * l1 || -E[0] * x - (c + 1) * z < -r * l2) continue;
    const i = p.v % ms.length, d = Math.hypot(p.s - S, p.x - X); let a = 1; if (run > .02) { const u = Math.min(1, Math.max(0, (run / d - .035) / .115)); a = 1 - .64 * u * u * (3 - 2 * u); }
    if (a <= .995) { soft.push([p, a, i]); continue; } let l = d < 60 * zoom ? 0 : d < 170 * zoom ? 1 : 2; const o = ms[i].own; while (l < 3 && n[i][l] >= o[l].userData.max) l++; if (l < 3) put(o[l], n[i][l]++, p, 1);
  }
  for (let j = soft.length - 1; j >= 0; j--) { const [p, a, i] = soft[j]; if (f[i] < gs[i].userData.max) put(gs[i], f[i]++, p, a); }
  gs.forEach((m, i) => { m.geometry.instanceCount = f[i]; m.visible = f[i] > 0; m.userData.off.needsUpdate = m.userData.ex.needsUpdate = f[i] > 0; });
  ms.forEach((s, i) => s.own.forEach((m, l) => { const k = n[i][l]; m.geometry.instanceCount = s.mir[l].geometry.instanceCount = k; m.visible = s.mir[l].visible = k > 0; m.userData.off.needsUpdate = m.userData.ex.needsUpdate = k > 0; }));
}
/** the low plants beside the road */
export function fillPlants(m, list) { let n = 0; for (const p of list) if (n < m.userData.max) { m.userData.off.setXYZW(n, p.x, p.y || 0, p.s, p.k); m.userData.ex.setXYZ(n++, p.r, p.h, 1); } m.geometry.instanceCount = n; m.visible = n > 0; m.userData.off.needsUpdate = m.userData.ex.needsUpdate = n > 0; }
/* ---------- a plain car, seen from behind ---------- */
export function car() {
  const s = new Solid(), body = [[-2.2, .35], [-2.25, .75], [-2.1, .98], [-1.45, 1.04], [-.75, 1.42], [.55, 1.44], [1.25, 1.02], [2.05, .92], [2.25, .7], [2.22, .35]];
  const sh = new THREE.Shape(body.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: true, bevelSize: .13, bevelThickness: .16, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -.75); g.rotateY(Math.PI / 2); s.add(g, '#150a1c'); // nose = -z... rear at +z
  s.box(0, 1.2, 1.18, 1.36, .34, .1, '#0a0710', 0, [-.55, 0, 0]); s.box(-.62, .8, 2.36, .46, .13, .06, '#ff1830', 9); s.box(.62, .8, 2.36, .46, .13, .06, '#ff1830', 9); s.box(0, .82, 2.35, .7, .035, .06, '#ff1830', 5); s.box(0, .5, 2.36, 1.7, .16, .1, '#120a14'); for (const x of [-.8, .8]) for (const z of [-1.35, 1.35]) s.cyl(x, .34, z, .34, .24, '#0a080b', 0, [0, 0, Math.PI / 2], .34, 18);
  const m = s.mesh({ uGloss: { value: .5 } }); return m;
}
