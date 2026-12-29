/* world.js : the inside of an electron microscope. 1 unit = 1 micrometre.
   Every surface is drawn the way secondary electrons draw it: tilt = bright, edge = burning, crevice = dark. Only copper has a colour. */
import * as THREE from 'three';
import { seeded } from './stage.js';
import { sdf } from './fx.js';

export const U = {                                     // shared by all materials
  uN: { value: null }, uPix: { value: .001 }, uTime: { value: 0 }, uProbe: { value: new THREE.Vector3() }, uProbeP: { value: new THREE.Vector2(200, 0) },
  uDet: { value: new THREE.Vector3(-.5, .62, .6).normalize() }, uGain: { value: 1 }, uPulse: { value: new THREE.Vector4(0, 100, 0, 0) }, uCarve: { value: 1 }, uCu: { value: 1 }, uFar: { value: new THREE.Vector2(4000, 0) }
};
// one row at a time in small functions of their own: browsers make those fast after a few calls, a long loop only when it is nearly over
const stretch = (g, o, c, R, q, X, S, n) => { for (let x = 0; x < n; x++) { const i = X[x], a = g[o + i]; R[q + x] = a + (g[o + (i + 1 < c ? i + 1 : 0)] - a) * S[x]; } };
const mixRows = (f, o, R, p, q, a, s, n) => { for (let x = 0; x < n; x++) { const t = R[p + x]; f[o + x] += a * (t + (R[q + x] - t) * s); } };
const toBytes = (d, ch, f, s, k, i, e) => { for (; i < e; i++) { const v = ((f[i] / s - .5) * k + .5) * 255; d[i * 4 + ch] = v < 0 ? 0 : v > 255 ? 255 : v; } };
export function noiseTexture(n = 512) {                 // four different tiling noises, mip-mapped: detail appears as the magnification rises
  const r = seeded(77), d = new Uint8Array(n * n * 4), f = new Float32Array(n * n), oct = [[4, .5], [9, .3], [31, .28], [128, .3]];
  for (let ch = 0; ch < 4; ch++) {
    f.fill(0); let s = 0;
    for (const [c, a] of ch === 3 ? [[256, 1]] : oct) {
      // first every row of the lattice is stretched to the full width, then two of them are mixed for each row of the picture
      const g = new Float64Array(c * c), R = new Float64Array(c * n), X = new Int32Array(n), S = new Float64Array(n); for (let i = 0; i < c * c; i++) g[i] = Math.fround(r()); s += a;
      for (let x = 0; x < n; x++) { const u = x / n * c, fx = u - (u | 0); X[x] = u; S[x] = fx * fx * (3 - 2 * fx); }
      for (let y = 0; y < c; y++) stretch(g, y * c, c, R, y * n, X, S, n);
      for (let y = 0; y < n; y++) { const v = y / n * c, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy); mixRows(f, y * n, R, y0 * n, (y0 + 1) % c * n, a, sy, n); }
    }
    const k = ch === 3 ? 1 : 2.1; for (let y = 0; y < n; y++) toBytes(d, ch, f, s, k, y * n, y * n + n);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export const HEAD = `
uniform sampler2D uN;uniform float uPix,uTime,uGain,uCarve,uCu;uniform vec3 uProbe,uDet;uniform vec2 uProbeP,uFar;uniform vec4 uPulse;
float edge(float d,float w){return exp(-max(d,0.)/w);}
float yieldOf(vec3 N,vec3 V){float nv=abs(dot(N,V));return (.13+.87*pow(1.-nv,1.9))*(.52+.48*dot(N,uDet));}
float probe(vec3 P){vec3 q=P-uProbe;return uProbeP.y*exp(-dot(q,q)/(uProbeP.x*uProbeP.x));}
vec4 beam(vec3 c,vec3 P){float z=length(P-cameraPosition);c*=uGain;c*=mix(1.,exp(-max(z-uFar.x,0.)/uFar.x*1.4),uFar.y);return vec4(c,clamp(log2(z)/16.,0.,1.));}
vec3 copper(float l){l=min(l,1.12);vec3 a=vec3(.20,.040,.004),b=vec3(1.12,.225,.028),c=vec3(1.7,.80,.36);return l<.5?mix(a*.35,b*.8,l*2.):mix(b*.8,c,min((l-.5)*1.1,1.4));}
`;
const base = (vs, fs, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: vs, fragmentShader: HEAD + fs, side: o.side ?? THREE.FrontSide, ...(o.extra || {}) });

/* ---------- silicon plates ---------- */
const SI = `
varying vec3 vP,vN,vL,vH;varying vec4 vI;varying vec2 vG2;                  // world, normal, local, half size; vI: seed, gap above, gap below, face kind
uniform sampler2D uSdf;uniform vec4 uSdfR;                  // digits: distance field and where it lies on the wall
uniform float uPattern,uCut;
vec3 silicon(){
  vec3 V=normalize(cameraPosition-vP),N=normalize(vN),aL=abs(vL/vH);float z=length(vP-cameraPosition),px=max(z*uPix,.02);
  float pl=vG2.x>3.5?0.:min(vG2.x,1.),dim=vG2.x>3.5?1.-.8*(vG2.x-4.):1.;          // 4 + d: a plate that steps back by d
  float w=max(1.5,px*1.15);vec3 q=vH-abs(vL);vec3 fn=vec3(0.);
  float kind=vI.w,d,inset,lum=yieldOf(N,V),top=0.;vec2 uv;
  if(kind<.5||kind>3.5){                                     // top and bottom
    d=min(q.x,q.z);inset=d;uv=vL.xz;top=1.;
    float g=vL.y>0.?vI.y:vI.z;lum/=pow(1.+max(inset,0.)/(g*.9+2.),1.35);
  }else{d=min(q.y,kind<1.5?q.x:kind>2.5?q.z:q.x);uv=kind>2.5?vL.zy:vL.xy;inset=0.;}
  float s1=texture2D(uN,uv*vec2(.0051,.0009)+vI.x*.37).r,s2=texture2D(uN,uv*vec2(.031,.0061)+vI.x*.71).g,s3=texture2D(uN,uv*.021+vI.x*.13).b,s4=texture2D(uN,uv*.17+.3).r;
  float tex;
  if(top>.5){
    vec2 c=vL.xz/vec2(118.,96.);vec2 f=abs(fract(c)-.5),fw=vec2(px)/vec2(118.,96.);float fade=smoothstep(.35,.05,max(fw.x,fw.y));
    float street=smoothstep(.44-fw.x,.44+fw.x,f.x)+smoothstep(.43-fw.y,.43+fw.y,f.y);
    vec2 c2=vL.xz/7.;float fine=smoothstep(.3,.5,abs(fract(c2.y)-.5))*smoothstep(.3,.02,px/7.);
    tex=.72+.5*s3+.35*s4;tex=mix(tex,tex*(1.-.42*fine),uPattern*(1.-pl))+street*fade*.75*uPattern*(1.-pl);
    if(vL.y<0.)tex=.8+.4*s3;
    lum=lum*1.05+.022;
  }else{
    tex=.46+.62*s1+.42*(s2-.3)+.34*(s4-.5);
    float fromTop=vH.y-vL.y;                                // metal layers near the top of each die
    float ml=smoothstep(6.2,5.4,fromTop)*smoothstep(1.6,.25,px);tex*=1.+ml*(.8*step(.5,fract(fromTop*.8))-.25);
    float grit=smoothstep(.62,.9,texture2D(uN,uv*.063+vI.x).b);tex+=grit*.5;
    lum=lum*.8+.02;
  }
  lum*=tex*(.78+.44*fract(vI.x*7.31));
  float bw=min(w*5.,max(vH.y*.3,1.));float e=edge(d,w)*(.55+.45*smoothstep(1.,5.,vH.y/w))+.26*edge(d,bw)*smoothstep(1.,3.,bw/w);
  if(kind>.5&&kind<1.5&&uCarve>.001){                         // the front wall, where the digits are cut out
    vec2 t=(vP.xy-uSdfR.xy)/uSdfR.zw;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float sd=-(texture2D(uSdf,t).r-.5)*2.*uSdfP;float k=smoothstep(0.,.12,uCarve);e+=k*(1.7*edge(sd,w*1.3)+.35*edge(sd,min(w*8.,11.)));}
  }
  vec3 bounce=vec3(0.);if(kind>1.5&&kind<3.5&&vI.w!=1.6&&uCarve>.001){float dz=clamp(-vP.z/120.,0.,1.);if(kind<2.5){lum*=.10;e*=.16;}if(kind<2.5||dz<1.02)bounce=vec3(1.,.235,.035)*uCut*(kind<2.5?.36+.24*s2:1.*dz*dz);}
  e*=(.75+.5*s2)*(1.-.93*min(vG2.y*1.7,1.));lum*=1.-.93*min(vG2.y*1.5,1.);if(vG2.x>1.5&&vG2.x<3.5)lum*=.2;
  float pr=probe(vP);
  lum+=e*(1.45+3.2*pr)+pr*lum*1.8;
  float pu=exp(-pow((vP.y-uPulse.x)/uPulse.y,2.))*uPulse.z;if(pu>.004)bounce+=vec3(1.,.24,.035)*pu*(top>.5?1.5/(1.+inset/22.):kind<3.5?.8*edge(d,3.)+.012:0.);
  if(vG2.y>.001)bounce+=vec3(1.,.20,.022)*vG2.y*(top>.5?1.5/(1.+max(inset,0.)/14.):kind<3.5?1.25*edge(d,max(1.7,px*.9))+.10:0.);
  if(vG2.x>2.5&&vG2.x<3.5)lum*=.55;
  return (vec3(lum)+bounce)*dim;
}`;
export const siUniforms = { uSdf: { value: null }, uSdfR: { value: new THREE.Vector4(0, 0, 1, 1) }, uSdfP: { value: 38 }, uPattern: { value: 1 }, uCut: { value: 0 } };
const SIF = `uniform float uSdfP;` + SI;

/** plates that can bend: x runs along the bend. N instances, everything in instance attributes */
export function plates(max, nx = 36, nz = 12) {
  const g0 = new THREE.BoxGeometry(1, 1, 1, nx, 1, nz), g = new THREE.InstancedBufferGeometry(), gi = g0.index.array, gp = [4, 2, 0, 1, 3, 5].flatMap(k => { const q = g0.groups[k]; return [...gi.slice(q.start, q.start + q.count)]; }); g.setIndex(gp); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal);
  const at = {}; for (const [k, n] of [['iPos', 3], ['iQ', 4], ['iDim', 3], ['iBend', 4], ['iMisc', 4], ['iGl', 2]]) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); }
  const mat = base(`attribute vec3 iPos,iDim;attribute vec4 iQ,iBend,iMisc;attribute vec2 iGl;uniform float uTime;varying vec3 vP,vN,vL,vH;varying vec4 vI;varying vec2 vG2;
  vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
  vec3 bend(vec3 p){ // iBend: curvature, angle, start, ripple
    vec2 u=vec2(cos(iBend.y),sin(iBend.y));float s=dot(p.xz,u),k=iBend.x,t=s-iBend.z;vec3 o=p;
    if(t>0.&&abs(k)>1e-7){float a=k*t,n=p.y;float sx=sin(a)/k-sin(a)*n,sy=(1.-cos(a))/k+cos(a)*n;o.xz=p.xz+u*(iBend.z+sx-s);o.y=sy;}
    o.y+=iBend.w*sin(p.x*.0037+iMisc.x*5.+uTime*1.3)*cos(p.z*.0041+iMisc.x*3.-uTime*.9);return o;}
  void main(){vec3 l=position*iDim;vec3 a=abs(normal.x)>.5?vec3(0,1,0):vec3(1,0,0),b=cross(normal,a);
    vec3 p=bend(l),n=normal;if(abs(iBend.x)>1e-7||abs(iBend.w)>1e-4){vec3 p1=bend(l+a*2.)-p,p2=bend(l+b*2.)-p;n=normalize(cross(p1,p2));}
    vG2=iGl;vL=l;vH=iDim*.5;vI=vec4(iMisc.xyz,abs(normal.y)>.5?0.:abs(normal.z)>.5?1.:3.);
    vec3 w=qr(iQ,p)+iPos;vP=w;vN=qr(iQ,n);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    SIF + `void main(){gl_FragColor=beam(silicon(),vP);}`, { uniforms: siUniforms });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; g.instanceCount = 0;
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  const list = []; for (let i = 0; i < max; i++) list.push({ v: new Float32Array(20), d: 0 }); let order = [];
  return { mesh: m, at, n: 0, begin() { this.n = 0; }, add(x, y, z, w, t, d, o = {}) { if (this.n >= max) return; const l = list[this.n++], v = l.v; q.setFromEuler(e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')); v[0] = x; v[1] = y; v[2] = z; v[3] = q.x; v[4] = q.y; v[5] = q.z; v[6] = q.w; v[7] = w; v[8] = t; v[9] = d; v[10] = o.k || 0; v[11] = o.a || 0; v[12] = o.s0 ?? -1e5; v[13] = o.rip || 0; v[14] = o.seed ?? this.n * .173; v[15] = o.ga ?? 400; v[16] = o.gb ?? 400; v[17] = 0; v[18] = +(o.plain || 0); v[19] = o.glow || 0; },
    end(c) { const n = this.n; order = list.slice(0, n); if (c) { for (const l of order) { const v = l.v, dx = v[0] - c.x, dy = v[1] - c.y, dz = v[2] + v[9] / 2 - c.z; l.d = dx * dx + dy * dy + dz * dz; } order.sort((a, b) => a.d - b.d); } order.forEach((l, i) => { const v = l.v; at.iPos.array.set(v.subarray(0, 3), i * 3); at.iQ.array.set(v.subarray(3, 7), i * 4); at.iDim.array.set(v.subarray(7, 10), i * 3); at.iBend.array.set(v.subarray(10, 14), i * 4); at.iMisc.array.set(v.subarray(14, 18), i * 4); at.iGl.array.set(v.subarray(18, 20), i * 2); }); g.instanceCount = n; for (const k in at) { at[k].clearUpdateRanges(); at[k].addUpdateRange(0, n * at[k].itemSize); at[k].needsUpdate = true; } m.visible = n > 0; } };
}

/* ---------- the wall with the digits cut out of it: exact geometry, layer by layer ---------- */
export function digitOutline(json, spacing) {
  const polys = []; let x = 0;
  json.glyphs.forEach(g => {
    let p = null, cx = 0, cy = 0; const out = [];
    for (const c of g.d) {
      if (c[0] === 'M') { p = []; out.push(p); p.push([c[1] + x, c[2]]); cx = c[1]; cy = c[2]; } else if (c[0] === 'L') { p.push([c[1] + x, c[2]]); cx = c[1]; cy = c[2]; }
      else if (c[0] === 'Q') { for (let i = 1; i <= 9; i++) { const t = i / 9, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; p.push([a * cx + b * c[1] + d * c[3] + x, a * cy + b * c[2] + d * c[4]]); } cx = c[3]; cy = c[4]; }
      else if (c[0] === 'C') { for (let i = 1; i <= 10; i++) { const t = i / 10, s = 1 - t, a = s * s * s, b = 3 * s * s * t, e = 3 * s * t * t, d = t * t * t; p.push([a * cx + b * c[1] + e * c[3] + d * c[5] + x, a * cy + b * c[2] + e * c[4] + d * c[6]]); } cx = c[5]; cy = c[6]; }
    }
    polys.push(...out); x += g.adv + spacing;
  });
  return { polys, width: x - spacing };
}
export function carvedTower(polys, layers, W, D, depth) {
  const P = [], N = [], A = [], B = [], C = []; const r = seeded(5);
  const E = []; for (const p of polys) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; if (Math.abs(a[1] - b[1]) > 1e-6) E.push(a[1] < b[1] ? [a, b] : [b, a]); }
  const at = (e, y) => e[0][0] + (e[1][0] - e[0][0]) * (y - e[0][1]) / (e[1][1] - e[0][1]);
  layers.forEach((L, li) => {
    const w = L.w || W, zf = L.zf ?? (r() - .5) * 7, x0 = -w / 2 + (r() - .5) * 8, x1 = w / 2 + (r() - .5) * 8, zb = -D, cy = (L.y0 + L.y1) / 2, hy = (L.y1 - L.y0) / 2, cx = (x0 + x1) / 2, cz = (zf + zb) / 2, hx = (x1 - x0) / 2, hz = (zf - zb) / 2;
    const quad = (a, b, c, d, n, kind) => { for (const v of [a, b, c, a, c, d]) { P.push(v[0], v[1], v[2]); N.push(n[0], n[1], n[2]); A.push(v[0] - cx, v[1] - cy, v[2] - cz, v[3] || 0); B.push(hx, hy, hz, kind); C.push(li * .173 + .05, L.ga, L.gb); } };
    const ys = [L.y0, L.y1]; for (const e of E) for (const v of e) if (v[1] > L.y0 && v[1] < L.y1) ys.push(v[1]); ys.sort((a, b) => a - b); const Y = ys.filter((y, i) => !i || y - ys[i - 1] > .02); Y[Y.length - 1] = L.y1;
    const cross = (ya, yb) => E.filter(e => e[0][1] <= ya + .03 && e[1][1] >= yb - .03).map(e => [at(e, ya), at(e, yb)]).sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    let first = null, lastS = null;
    for (let s = 0; s < Y.length - 1; s++) {
      const ya = Y[s], yb = Y[s + 1], c = cross(ya, yb); if (!first) first = c; lastS = c; const cut = [[x0, x0], ...c, [x1, x1]];
      for (let i = 0; i < cut.length - 1; i += 2) quad([cut[i][0], ya, zf], [cut[i + 1][0], ya, zf], [cut[i + 1][1], yb, zf], [cut[i][1], yb, zf], [0, 0, 1], 1);
      for (let i = 0; i + 1 < c.length; i += 2) {
        const l = c[i], q = c[i + 1]; quad([l[0], ya, zf, 1], [q[0], ya, zf, 1], [q[1], yb, zf, 1], [l[1], yb, zf, 1], [0, 0, 1], 2);
        const h = yb - ya, nl = Math.hypot(h, l[1] - l[0]), nr = Math.hypot(h, q[1] - q[0]);
        quad([l[0], ya, zf, 0], [l[0], ya, zf, 1], [l[1], yb, zf, 1], [l[1], yb, zf, 0], [h / nl, -(l[1] - l[0]) / nl, 0], 3); quad([q[0], ya, zf, 1], [q[0], ya, zf, 0], [q[1], yb, zf, 0], [q[1], yb, zf, 1], [-h / nr, (q[1] - q[0]) / nr, 0], 3);
      }
    }
    const lid = (c, k, y, up) => { const xs = [x0, ...c.map(v => v[k]), x1], n = [0, up ? 1 : -1, 0]; const f = (a, b, z0, f0, z1, f1) => up ? quad([a, y, z0, f0], [b, y, z0, f0], [b, y, z1, f1], [a, y, z1, f1], n, 0) : quad([a, y, z1, f1], [b, y, z1, f1], [b, y, z0, f0], [a, y, z0, f0], n, 0); for (let i = 0; i < xs.length - 1; i++) { if (i % 2 === 0) f(xs[i], xs[i + 1], zf, 0, zb, 0); else f(xs[i], xs[i + 1], zf, 1, zb, 0); } };
    lid(lastS, 1, L.y1, true); lid(first, 0, L.y0, false);
    quad([x1, L.y0, zf], [x1, L.y0, zb], [x1, L.y1, zb], [x1, L.y1, zf], [1, 0, 0], 3); quad([x0, L.y0, zb], [x0, L.y0, zf], [x0, L.y1, zf], [x0, L.y1, zb], [-1, 0, 0], 3);
    quad([x1, L.y0, zb], [x0, L.y0, zb], [x0, L.y1, zb], [x1, L.y1, zb], [0, 0, -1], 1.6);
  });
  const tri = P.length / 9, rk = t => (B[t * 12 + 3] === 1 ? 0 : B[t * 12 + 3] >= 2 ? 1 : 2), ord = [...Array(tri).keys()].sort((x, y) => rk(x) - rk(y) || x - y);
  const g = new THREE.BufferGeometry(); g.setIndex(ord.flatMap(t => [t * 3, t * 3 + 1, t * 3 + 2])); const f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', P, 3); f('normal', N, 3); f('aA', A, 4); f('aB', B, 4); f('aC', C, 3);
  const mat = base(`attribute vec4 aA,aB;attribute vec3 aC;uniform float uCarve;varying vec3 vP,vN,vL,vH;varying vec4 vI;varying vec2 vG2;void main(){vG2=vec2(0.);float z=-aA.w*uCarve*${depth.toFixed(1)};vec3 p=position+vec3(0.,0.,z);vP=p;vN=normal;vL=aA.xyz+vec3(0.,0.,z);vH=aB.xyz;vI=vec4(aC,aB.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    SIF + `void main(){gl_FragColor=beam(silicon(),vP);}`, { uniforms: siUniforms, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
export function digitField(polys, x0, y0, x1, y1, w) {
  const h = Math.round(w * (y1 - y0) / (x1 - x0)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath();
  for (const p of polys) { p.forEach((v, i) => { const x = (v[0] - x0) / (x1 - x0) * w, y = (y1 - v[1]) / (y1 - y0) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } g.fill('evenodd');
  const s = sdf(c, 28), t = new THREE.DataTexture(s.data, w, h, THREE.RGBAFormat); t.flipY = false; // rows run down: flip by hand
  const f = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) f.set(s.data.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4); t.image.data = f; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  siUniforms.uSdf.value = t; siUniforms.uSdfR.value.set(x0, y0, x1 - x0, y1 - y0); siUniforms.uSdfP.value = 28 * (x1 - x0) / w; return t;
}

/* ---------- copper pillars: a solder bump in the gap, then the column through the silicon ---------- */
export function pillars(max, radial = 12, simple = false) {
  const own = { uK: { value: new THREE.Vector4(1, 0, 1, 0) }, uLit: { value: new THREE.Vector4(1e9, 0, 0, 0) } }; // uK: radius, anchor y, height scale, heat. uLit: how many are on, pulse speed clock, on = 1 to use it
  const ring = simple ? [[0, 1.3], [1, 1.3], [1, 1], [2, 1], [2, .001]] : [[0, 1.25], [.12, 1.62], [.3, 1.78], [.5, 1.7], [.72, 1.72], [.9, 1.42], [1, 1.3], [1, 1], [2, 1], [2, .001]], pos = [], nor = [], idx = [];
  ring.forEach(([y, r], j) => { for (let i = 0; i <= radial; i++) { const a = i / radial * Math.PI * 2; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); const p = ring[Math.max(0, j - 1)], q = ring[Math.min(ring.length - 1, j + 1)]; let ny = -(q[1] - p[1]) / Math.max(.18, q[0] - p[0]); if (j === ring.length - 1) ny = 9; if (y > 0 && j < ring.length - 1 && (r === 1 || (simple && r > 1))) ny = 0; const l = Math.hypot(1, ny); nor.push(Math.cos(a) / l, ny / l, Math.sin(a) / l); } });
  for (let j = 0; j < ring.length - 1; j++) for (let i = 0; i < radial; i++) { const a = j * (radial + 1) + i, b = a + radial + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  const at = {}; for (const [k, n] of [['iPos', 4], ['iGeo', 4]]) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); g.setAttribute(k, at[k]); }
  const mat = base(`attribute vec4 iPos,iGeo;varying vec3 vP,vN;varying vec4 vI;varying float vG,vI2,vOn;uniform vec4 uK,uLit;                       // iPos xyz + inset, iGeo: radius, gap, column, seed
  void main(){float y=position.y<=1.?position.y*iGeo.y:iGeo.y+(position.y-1.)*iGeo.z;vec3 p=vec3(position.x*iGeo.x*uK.x,y,position.z*iGeo.x*uK.x)+iPos.xyz;p.y=uK.y+(p.y-uK.y)*uK.z;vOn=uLit.z<.5?1.:smoothstep(0.,24.,uLit.x-iPos.w);if(uLit.z>.5){float a=fract(iGeo.w*7.13);p.y+=(position.y>1.?1.:0.)*vOn*uLit.w*(8.*sin(uLit.y*(1.+.25*a)+a*6.283));}vP=p;vN=normal;vG=position.y;vI=vec4(iGeo.w,min(iPos.w,1.),iGeo.yz);vI2=uLit.z<.5?step(1.5,iPos.w):0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP,vN;varying vec4 vI;varying float vG,vI2,vOn;uniform float uCut2;uniform vec4 uK,uLit;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float nv=abs(dot(N,V));float z=length(vP-cameraPosition);
    float t=texture2D(uN,vec2(atan(N.z,N.x)*.11+vI.x,vP.y*.011)).g,f=texture2D(uN,vP.xy*.12+vI.x).r;
    float l=(.10+.42*pow(1.-nv,1.6)+.26*max(dot(N,uDet),0.))*(.6+.55*t+.35*(f-.4));
    float seam=vG<=1.?edge(abs(vG-.62)*vI.z,1.2)*.5:0.;l+=seam*.35+smoothstep(.86,1.,1.-nv)*.34;
    if(uLit.z>.5){float a=fract(vI.x*7.13);float w=fract(vP.y*.0042-uLit.y*.159*(1.+.25*a)+a);l=l*mix(.16,.95,vOn)+vOn*(.10+1.05*smoothstep(.72,.98,w)*step(w,.985));}else l*=vI.y;l+=uK.w*(.55+.45*smoothstep(1.2,.2,abs(vG-.5)));float pu=exp(-pow((vP.y-uPulse.x)/uPulse.y,2.))*uPulse.z;pu*=.6+.8*fract(vI.x*13.7);
    float pr=probe(vP);l=l*(1.+pr*1.2+pu*1.8)+pu*.42*vI.y;l+=uPulse.w*vI.y+vI2*uCut2*.6*(.75+.25*sin(vP.y*.02-uTime*2.2+vI.x*6.));vec3 c=copper(l)*uCu;c=mix(vec3(dot(c,vec3(.35,.5,.15))*1.2),c,uCu);gl_FragColor=beam(c,vP);}`, { uniforms: { uCut2: siUniforms.uCut, ...own } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; g.instanceCount = 0;
  return { mesh: m, at, ...own, n: 0, begin() { this.n = 0; }, add(x, y, z, r, gap, h, seed = 0, occ = 1) { const i = this.n++; at.iPos.setXYZW(i, x, y, z, occ); at.iGeo.setXYZW(i, r, gap, h, seed); }, end() { g.instanceCount = this.n; at.iPos.needsUpdate = at.iGeo.needsUpdate = true; m.visible = this.n > 0; } };
}

/* ---------- the reeded edge of a coin, seen as a mountain range. Two halves that open like a gate ---------- */
export function coin() {
  const nx = 150, ny = 96, X = 5200, Y0 = -3000, Y1 = 1500, pitch = 520, r = seeded(9), group = new THREE.Group();
  const n1 = (() => { const g = Float32Array.from({ length: 4096 }, r); return (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (i, j) => g[((i & 63) + (j & 63) * 64)]; return (h(a, b) * (1 - s) + h(a + 1, b) * s) * (1 - t) + (h(a, b + 1) * (1 - s) + h(a + 1, b + 1) * s) * t; }; })();
  const H = (x, y) => { // depth of the edge towards the camera
    const u = x / pitch, f = u - Math.floor(u), id = Math.floor(u), tri = Math.abs(f - .5) * 2, ridge = Math.pow(1 - tri, .62); // valley at 0, ridge in the middle
    const worn = n1(id * 3.7 + 9, y / 900 + 20) * .4 + .8, chip = Math.max(0, n1(x / 160 + 40, y / 190 + 40) - .7) * 330;
    const topR = Math.max(0, (y - 640) / 860), lip = Math.exp(-Math.pow((y - 760) / 120, 2)) * 170;
    return ridge * 400 * worn * (1 - Math.min(1, topR * 1.15)) + lip - topR * topR * 1500 - chip + n1(x / 60, y / 60) * 26 + n1(x / 19, y / 23) * 9 + (n1(x / 300, y / 1400) - .5) * 110;
  };
  const mat = base(`varying vec3 vP,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vN,vL;uniform float uFade,uOpen,uLip;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float z=length(vP-cameraPosition);float a=texture2D(uN,vL.xy*vec2(.0031,.00043)).r,b=texture2D(uN,vL.xy*.0013).g,c=texture2D(uN,vL.xy*mat2(.0031,.0012,-.0011,.0027)).b,d=texture2D(uN,vL.xy*vec2(.0067,.00061)).r;
    vec3 M=normalize(N+vec3((a-.5)*.75+(d-.5)*.5,(b-.5)*.5+(c-.5)*.5,0.));float nv=abs(dot(M,V));float l=(.10+1.5*pow(1.-nv,2.1))*(.42+.58*dot(M,uDet))*(.55+.5*b+.5*(c-.3));
    l+=.75*smoothstep(.62,.95,1.-abs(dot(N,V)))*(.6+.8*c);l+=.2*smoothstep(.66,.8,c)*b;float cut=edge(abs(vL.x),max(10.,z*uPix*1.6));float th=step(.9,abs(N.x));l=mix(l+cut*.9*uOpen,(.05+.5*d*c)*exp(-max(0.,uLip-vP.z)/420.),th);l*=1.+probe(vP)*2.;gl_FragColor=beam(vec3(max(l,0.))*uFade,vP);}`, { uniforms: { uFade: { value: 1 }, uOpen: { value: 0 }, uLip: { value: 1700 } }, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const P = [], N = [], I = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = side * X * Math.pow(i / nx, 1.12), y = Y0 + (Y1 - Y0) * j / ny, e = 14, h = H(x, y), hx = (H(x + e, y) - H(x - e, y)) / (2 * e), hy = (H(x, y + e) - H(x, y - e)) / (2 * e), l = Math.hypot(hx, hy, 1); P.push(x, y, h); N.push(-hx / l, -hy / l, 1 / l); }
    const w = nx + 1; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
    const s = P.length / 3; for (let j = 0; j <= ny; j++) { const y = Y0 + (Y1 - Y0) * j / ny, h = H(0, y); for (let k = 0; k <= 6; k++) { P.push(0, y, h - k * k * 60); N.push(-side, 0, 0); } }
    for (let j = 0; j < ny; j++) for (let k = 0; k < 6; k++) { const a = s + j * 7 + k; I.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; group.add(m);
  }
  return { group, mat, open(x, gap, z) { group.children[0].position.set(x - gap / 2, 0, z); group.children[1].position.set(x + gap / 2, 0, z); } };
}

/* ---------- words that belong to a surface: struck into it, the rim burns ---------- */
export function wordTexture(lines, font, o = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), fs = o.size || 150, lh = fs * (o.leading || 1.14), pad = fs * .22; g.font = `${fs}px ${font}`; if ('letterSpacing' in g) g.letterSpacing = (o.spacing ?? -.035) * fs + 'px';
  const w = Math.max(...lines.map(l => g.measureText(l).width)); c.width = Math.min(2048, Math.ceil(w + pad * 2)); c.height = Math.ceil(lh * lines.length + pad * 2); g.font = `${fs}px ${font}`; if ('letterSpacing' in g) g.letterSpacing = (o.spacing ?? -.035) * fs + 'px';
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; lines.forEach((l, i) => { const x = o.align === 'center' ? (c.width - g.measureText(l).width) / 2 : o.align === 'right' ? c.width - pad - g.measureText(l).width : pad; g.fillText(l, x, pad + fs * .86 + i * lh); });
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return { t, w: c.width / fs, h: c.height / fs };
}
export function word(lines, font, em, o = {}) {
  const k = wordTexture(lines, font, o), g = new THREE.PlaneGeometry(k.w * em, k.h * em, 1, o.seg || 1); if (o.anchor) g.translate((o.anchor[0]) * k.w * em, o.anchor[1] * k.h * em, 0);
  const mat = base(`varying vec2 vU;varying vec3 vP;uniform vec2 uSway;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);if(uSway.x!=0.){float h=(w.y+44.)/1218.;w.xz+=uSway*h*h;}vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec2 vU;varying vec3 vP;uniform sampler2D t;uniform float uOn,uFill,uRim;uniform vec3 uTint;uniform vec2 uWipe;void main(){float m=texture2D(t,vU).r;float b=texture2D(t,vU,1.5).r,h=texture2D(t,vU,4.2).r;float g=texture2D(uN,vP.xy*.02+vP.z*.013).g,gg=texture2D(uN,vP.zx*.004+vP.y*.004).r;
    float on=smoothstep(0.,.22,uOn*1.25-(uWipe.x*vU.x+uWipe.y*(1.-vU.y)+.16*gg));float burn=on*(1.-on)*4.;
    float a=smoothstep(.36,.62,m);float rim=a*(1.-smoothstep(.55,.99,b));float l=uFill*(.72+.4*g+.2*gg)+rim*uRim+burn*1.6;l*=1.+probe(vP)*1.5;
    float shade=smoothstep(.02,.6,h)*(1.-a)*.72;vec3 c=uTint*l;float al=max(a,shade)*on;gl_FragColor=vec4(beam(c*a/max(max(a,shade),1e-3),vP).rgb,al);}`,
    { uniforms: { t: { value: k.t }, uOn: { value: 1 }, uSway: { value: new THREE.Vector2() }, uFill: { value: o.fill ?? .62 }, uRim: { value: o.rim ?? .9 }, uTint: { value: new THREE.Color(...(o.tint || [1, 1, .985])) }, uWipe: { value: new THREE.Vector2(1, 0) } }, side: THREE.DoubleSide, extra: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 5; m.on = v => { mat.uniforms.uOn.value = v; m.visible = v > .002; }; m.size = [k.w * em, k.h * em]; return m;
}

/* ---------- the ground: wiring of the board far below the magnification of the eye ---------- */
export function ground(size = 40000) {
  const g = new THREE.PlaneGeometry(size, size, 1, 1); g.rotateX(-Math.PI / 2);
  const mat = base(`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP;uniform vec4 uBox;uniform float uSpill,uLines,uDim;void main(){vec3 V=normalize(cameraPosition-vP);float z=length(cameraPosition-vP),px=z*uPix/max(V.y,.05);vec2 p=vP.xz;
    float a=texture2D(uN,p*.00061).r,b=texture2D(uN,p*.0071).g,c=texture2D(uN,p*.043).b;
    float lane=floor(p.x/420.);float jog=smoothstep(.0,1.,clamp((p.y-(texture2D(uN,vec2(lane*.137,.5)).r-.5)*5200.)/160.,0.,1.))*62.;float f=abs(fract((p.x+jog)/31.)-.5),fw=px/31.;float ln=smoothstep(.30-fw,.30+fw,f);float eg=1.-smoothstep(.02+fw,.07+fw*1.5,abs(f-.3));
    float fade=smoothstep(.55,.08,fw)*step(.32,fract(lane*.618));float l=.055+.10*a+.09*b*c;l*=1.-.35*ln*fade*uLines;l+=eg*fade*.24*uLines*(.5+b);
    l+=.10*pow(1.-V.y,3.);
    vec2 q=max(abs(p-uBox.xy)-uBox.zw,0.);float dd=length(q);l*=1.-.86*exp(-dd/85.);
    float sp=uSpill*exp(-dd/360.)*(1.-.6*exp(-dd/60.));vec3 col=vec3(l*uDim*(1.+probe(vP)*2.))+vec3(1.,.27,.05)*sp*(.10+.35*eg*fade*uLines+.10*c);gl_FragColor=beam(col,vP);}`,
    { uniforms: { uBox: { value: new THREE.Vector4(0, -600, 1100, 600) }, uSpill: { value: 0 }, uLines: { value: 1 }, uDim: { value: 1 } } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
/* a tungsten needle, the hand of the microscope. Tip at the origin, body along +y */
export function needle() {
  const prof = [[0, 0], [1.2, 1.5], [2.6, 12], [6, 60], [13, 190], [26, 460], [44, 900], [60, 1500], [66, 5200]].map(v => new THREE.Vector2(v[0], v[1])), g = new THREE.LatheGeometry(prof, 28);
  const mat = base(`varying vec3 vP,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vN,vL;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float nv=abs(dot(N,V));float a=texture2D(uN,vec2(atan(vL.x,vL.z)*.3,vL.y*.0011)).r,b=texture2D(uN,vec2(atan(vL.x,vL.z)*.8,vL.y*.013)).g;float l=(.05+1.1*pow(1.-nv,2.4))*(.5+.5*dot(N,uDet))*(.5+a+.4*(b-.3))+.16*smoothstep(.6,.9,b);l+=1.1*exp(-vL.y/26.);gl_FragColor=beam(vec3(l),vP);}`);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}

/* ---------- data: copper beads ---------- */
export function beads(max) {
  const g0 = new THREE.IcosahedronGeometry(1, 2), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', a);
  const mat = base(`attribute vec4 iP;varying vec3 vP,vN;varying float vS;void main(){vN=position;vS=iP.x*.013+iP.z*.017;vec3 p=position*iP.w+iP.xyz;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP,vN;varying float vS;uniform float uHot;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float nv=abs(dot(N,V));float t=texture2D(uN,N.xy*.3+vS).g;float l=(.16+.75*pow(1.-nv,1.7)+.34*max(dot(N,uDet),0.))*(.55+.7*t)*(.45+.55*smoothstep(-.9,.3,N.y))+uHot;gl_FragColor=beam(copper(l)*(1.+probe(vP)),vP);}`, { uniforms: { uHot: { value: .12 } } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; g.instanceCount = 0;
  return { mesh: m, mat, n: 0, begin() { this.n = 0; }, add(x, y, z, r) { if (this.n < max) a.setXYZW(this.n++, x, y, z, r); }, end() { g.instanceCount = this.n; a.needsUpdate = true; m.visible = this.n > 0; } };
}
/* ---------- 1,024 empty rooms of the computing chip ---------- */
export function rooms(nx, nz, px, pz, w, d, h, x0, z0, gateX) {
  const P = [], N = [], K = [], q = (a, b, c, e, n, k) => { for (const v of [a, b, c, a, c, e]) { P.push(...v); N.push(...n); K.push(k); } }, X = w / 2, Z = d / 2, t = 11, x = X - t, z = Z - t;
  q([-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z], [0, 0, 1], 0); q([X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z], [0, 0, -1], 0); q([X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z], [1, 0, 0], 0); q([-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z], [-1, 0, 0], 0);
  q([x, 2, z], [-x, 2, z], [-x, h, z], [x, h, z], [0, 0, -1], 1); q([-x, 2, -z], [x, 2, -z], [x, h, -z], [-x, h, -z], [0, 0, 1], 1); q([x, 2, -z], [x, 2, z], [x, h, z], [x, h, -z], [-1, 0, 0], 1); q([-x, 2, z], [-x, 2, -z], [-x, h, -z], [-x, h, z], [1, 0, 0], 1);
  q([-X, h, Z], [X, h, Z], [x, h, z], [-x, h, z], [0, 1, 0], 2); q([X, h, -Z], [-X, h, -Z], [-x, h, -z], [x, h, -z], [0, 1, 0], 2); q([X, h, Z], [X, h, -Z], [x, h, -z], [x, h, z], [0, 1, 0], 2); q([-X, h, -Z], [-X, h, Z], [-x, h, z], [-x, h, -z], [0, 1, 0], 2); q([-x, 2, z], [x, 2, z], [x, 2, -z], [-x, 2, -z], [0, 1, 0], 3);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(K), 1));
  const c = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const cx = x0 + (i + .5 - nx / 2) * px, cz = z0 + (j + .5) * pz; c.push([cx, cz, Math.round(Math.abs(cx - gateX) / px) * 1e3 + j]); } const ord = c.map((v, i) => i).sort((a, b) => c[a][2] - c[b][2]); ord.forEach((i, k) => { c[i][3] = k; });
  g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(c.flatMap(v => [v[0], v[1], v[3]])), 3)); g.instanceCount = nx * nz;
  const mat = base(`attribute float aK;attribute vec3 iC;uniform float uY;varying vec3 vP,vN,vL;varying vec2 vC;void main(){vec3 p=position+vec3(iC.x,uY,iC.y);vP=p;vL=position;vN=normal;vC=vec2(aK,iC.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP,vN,vL;varying vec2 vC;uniform float uLitN;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float t=texture2D(uN,vP.xz*.0031+vP.y*.01).r,f=texture2D(uN,vP.xz*.021).g;float l=yieldOf(N,V)*(.7+.6*t);float on=smoothstep(1.,0.,vC.y-uLitN);on*=.72+.28*sin(uTime*2.+vC.y*1.7);float H=${h.toFixed(1)};vec3 c;
    if(vC.x>2.5){l=.012+.03*t*f;c=vec3(l)+on*vec3(1.2,.30,.05)*(.75+.6*f);}else if(vC.x>1.5){l=.30+.42*f+.2*t;c=vec3(l);}else if(vC.x>.5){l*=.35*smoothstep(-.1,1.,vL.y/H);c=vec3(l)+on*vec3(1.,.25,.04)*.55*(1.-.6*vL.y/H);}else c=vec3(l*.6*(.3+.7*vL.y/H)+.02);
    c*=1.+probe(vP)*2.;gl_FragColor=beam(c,vP);}`, { uniforms: { uY: { value: 0 }, uLitN: { value: 12 } } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
/* ---------- the filler that runs between two dies: a surface with waves and a cut front ---------- */
export function filler(X, Z, y0) {
  const nx = 110, nz = 46, P = [], K = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { P.push((i / nx - .5) * X, 0, -Z * Math.pow(j / nz, 1.6)); K.push(0); } const w = nx + 1; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const s = P.length / 3; for (let i = 0; i <= nx; i++) { P.push((i / nx - .5) * X, 0, 0, (i / nx - .5) * X, 0, 0); K.push(1, 2); } for (let i = 0; i < nx; i++) { const a = s + i * 2; I.push(a + 1, a + 3, a, a + 3, a + 2, a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(K), 1)); g.setIndex(I);
  const mat = base(`attribute float aK;uniform vec4 uF,uTouch;uniform float uTime,uPitch;varying vec3 vP,vN;varying vec3 vK;
    float hh(vec2 p){float run=smoothstep(uF.y+26.,uF.y-34.,p.x+9.*sin(p.y*.05+1.)+5.*sin(p.y*.021));float a=uF.x*run;float w=(1.7*sin(p.x*.071-uTime*2.1)+1.1*sin(p.x*.043+p.y*.05-uTime*1.5)+.8*sin(p.y*.09+uTime*1.9))*uF.z*run;vec2 c=vec2((fract(p.x/uPitch)-.5)*uPitch,(fract((p.y+20.)/uPitch)-.5)*uPitch);float men=3.4*exp(-max(length(c)-10.,0.)/3.6)*run;float r=length(p-uTouch.xy);w+=uTouch.z*sin(r*.22-uTime*9.)*exp(-r*.03)*run;return max(a+w+men,0.);}
    void main(){vec3 p=position;p.x+=uF.w;float h=hh(p.xz);if(aK>1.5)h=0.;float e=1.2;vec3 n=normalize(vec3(hh(p.xz-vec2(e,0.))-hh(p.xz+vec2(e,0.)),2.*e,hh(p.xz-vec2(0.,e))-hh(p.xz+vec2(0.,e))));vN=aK>.5?vec3(0.,0.,1.):n;vK=vec3(aK,h,hh(p.xz));p.y=${y0.toFixed(2)}+h;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP,vN,vK;uniform float uPitch;uniform vec4 uF;void main(){if(vK.z<.35)discard;vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float t=texture2D(uN,vP.xz*.013).g,f=texture2D(uN,vP.xy*vec2(.03,.05)).r;vec2 c=vec2((fract(vP.x/uPitch)-.5)*uPitch,(fract((vP.z+20.)/uPitch)-.5)*uPitch);float near=exp(-max(length(c)-9.,0.)/13.);vec3 col;
    if(vK.x<.5){float fr=pow(1.-abs(dot(N,V)),3.);vec3 R=reflect(-V,N);float st=smoothstep(.0,.9,R.y);col=vec3(.035+.95*fr*(.45+.55*st)+.5*pow(max(dot(R,normalize(vec3(-.35,.35,-.8))),0.),18.))*(.75+.5*t)+vec3(1.,.25,.04)*near*(.20+.6*fr);col*=.35+.65*exp(vP.z/230.);}
    else{float up=vK.z-vK.y;float dp=vP.y-(${y0.toFixed(2)});col=vec3(.05+.075*f+.05*t)*(.6+.02*dp)+vec3(1.,.25,.04)*exp(-abs(c.x)/8.)*.16+vec3(1.15)*exp(-max(vK.z-dp,0.)/.75);col+=smoothstep(.72,.95,texture2D(uN,vP.xy*.021).b)*.10;}
    gl_FragColor=beam(col*(1.+probe(vP)*1.2),vP);}`, { uniforms: { uF: { value: new THREE.Vector4(30, 0, 1, 0) }, uTouch: { value: new THREE.Vector4() }, uPitch: { value: 64 } }, side: THREE.DoubleSide });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
