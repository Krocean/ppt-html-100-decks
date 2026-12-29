// The matter of this world: knitted cloth, plied yarn, wool haze.
import * as THREE from 'three';
import { GLYPHS } from './glyphs.js';
import { seeded, mix, clamp } from './stage.js';

export const PAL = { oat: '#EADFCB', wool: '#B8A284', cherry: '#C6143C', char: '#3C3631', glow: '#FFE6A0' };
const HEX = new Map(), hex = s => { let q = HEX.get(s); if (!q) { const n = parseInt(s.slice(1), 16); HEX.set(s, q = [n >> 16, n >> 8 & 255, n & 255]); } return q; };
/** n: the slide this page belongs to, 0 = all of them. only(5, 6): what is made from here on is shown on the pages of slides 5 and 6; on every other page it is an empty shell that takes orders and holds no stitches */
export const PAGE = { n: 0, away: false }, only = (...n) => { PAGE.away = PAGE.n > 0 && !n.includes(PAGE.n); };
/** mix two hex colours */
export const blend = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], u)).toString(16).padStart(2, '0')).join(''); };

/* ---------- a small picture, one dot = one stitch ---------- */
export class Swatch {
  constructor(w, h, base) { this.w = w; this.h = h; this.away = PAGE.away; this.d = new Uint8Array(this.away ? 4 : w * h * 4); this.q = new Uint32Array(this.d.buffer); this.fill(0, 0, w, h, base); }
  put(x, y, c, e = 0) { x |= 0; y |= 0; if (this.away || x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = ((this.h - 1 - y) * this.w + x) * 4, q = typeof c === 'string' ? hex(c) : c; this.d[i] = q[0]; this.d[i + 1] = q[1]; this.d[i + 2] = q[2]; this.d[i + 3] = e; }
  /** whole numbers only */
  fill(x, y, w, h, c, e = 0) {
    if (this.away) return this; const [r, g, b] = hex(c), v = (r | g << 8 | b << 16 | e << 24) >>> 0, x0 = Math.max(0, x), x1 = Math.min(this.w, x + w); if (x1 <= x0) return this;
    for (let j = Math.max(0, y), y1 = Math.min(this.h, y + h); j < y1; j++) { const o = (this.h - 1 - j) * this.w; this.q.fill(v, o + x0, o + x1); } return this;
  }
  frame(x, y, w, h, c) { this.fill(x, y, w, 1, c).fill(x, y + h - 1, w, 1, c).fill(x, y, 1, h, c).fill(x + w - 1, y, 1, h, c); return this; }
  static width(s, sp = 0) { return [...s].reduce((a, c) => a + (c === ' ' ? 8 : (GLYPHS[c] || [8])[0]) + sp, -sp); }
  /** alt: another drawing of the same letters (more dots high) */
  /** knitted word: k = dots per dot, sp = extra columns, fat = strokes one stitch taller */
  text(s, x, y, c, { k = 1, ky = k, sp = 0, fat = false, e = 0, alt = '' } = {}) {
    if (this.away) return x; for (const ch of s) {
      const g = GLYPHS[alt + ch] || GLYPHS[ch]; if (!g) { if (ch !== ' ') console.warn('no knit letter ' + ch); x += (8 + sp) * k; continue; }
      const row = j => j >= 0 && j < g.length - 1 ? g[j + 1] : 0; for (let b = 0; b < g.length - 1; b++) { let m = row(b); if (fat) m |= row(b - 1) & ~row(b + 1) & ~(row(b - 3) & ~row(b - 2)); for (let a = 0; a < g[0]; a++) if (m >> a & 1) this.fill(x + a * k, y + b * ky, k, ky, c, e); }
      x += (g[0] + sp) * k;
    } return x;
  }
  tex() { const k = this.away, t = new THREE.DataTexture(this.d, k ? 1 : this.w, k ? 1 : this.h, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; this.t = t; return t; }
}

/* ---------- shared by every material ---------- */
export const G = { uFib: { value: null }, uTime: { value: 0 }, uKn: { value: new THREE.Vector4(0, 0, 0, 0) }, uKa: { value: 0 }, uL: { value: new THREE.Vector3(0, 1, 0) }, uLc: { value: new THREE.Color(1, 1, 1) }, uAm: { value: new THREE.Color(.4, .4, .4) } };
export function initFibre() { // R: long wavy fibres, G: clouds, B: fleck
  const N = 256, d = new Uint8Array(N * N * 4), r = seeded(7), a = new Float32Array(N * N);
  // n x n random numbers, smoothly joined
  const lat = (n, s) => { const q = seeded(s), v = new Float64Array(n * n), o = new Float64Array(N * N), at = new Int32Array(N), to = new Int32Array(N), w = new Float64Array(N); for (let i = 0; i < n * n; i++) v[i] = q(); for (let x = 0; x < N; x++) { const X = x / N * n, i = Math.floor(X), f = X - i; at[x] = i; to[x] = (i + 1) % n; w[x] = f * f * (3 - 2 * f); }
    for (let y = 0, i = 0; y < N; y++) { const p = at[y] * n, q = to[y] * n, g = w[y]; for (let x = 0; x < N; x++, i++) { const A = v[p + at[x]], B = v[q + at[x]], u = w[x], l = A + (v[p + to[x]] - A) * u; o[i] = l + (B + (v[q + to[x]] - B) * u - l) * g; } } return o; };
  for (let k = 0; k < 900; k++) {
    const x = r() * N; let y = r() * N; const L = 60 + r() * 150, s = (r() - .5) * .32, w = r() * 6, b = (r() - .42) * 1.1;
    const da = Math.PI / L, ca = Math.cos(da), sa = Math.sin(da), cb = Math.cos(.06), sb = Math.sin(.06); let f = 0, F = 1, h = Math.sin(w), H = Math.cos(w);   // two sines that go on by a small turn at every step
    for (let t = 0; t < L; t++) { y += s + h * .22; const j = Math.floor(y), g = y - j, i = Math.floor(x + t + 1) & 255; a[(j & 255) * N + i] += b * (1 - g) * f; a[(j + 1 & 255) * N + i] += b * g * f; const f1 = f * ca + F * sa, h1 = h * cb + H * sb; F = F * ca - f * sa; f = f1; H = H * cb - h * sb; h = h1; }
  }
  const c1 = lat(4, 3), c2 = lat(9, 5), c3 = lat(23, 6); for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { d[i * 4] = clamp(128 + a[i] * 62, 0, 255); d[i * 4 + 1] = 255 * (c1[i] * .5 + c2[i] * .32 + c3[i] * .18); d[i * 4 + 2] = 255 * c2[x * N + y]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; G.uFib.value = t;
}
const COMMON = `
uniform sampler2D uFib;uniform float uTime;
float kh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// tilt a normal by a height given in the units of the surface coordinate (a = du, dv of the height)
vec3 kbump(vec3 P,vec3 N,vec2 st,vec2 a){vec3 px=dFdx(P),py=dFdy(P);vec2 sx=dFdx(st),sy=dFdy(st);vec3 r1=cross(py,N),r2=cross(N,px);float det=dot(px,r1);if(abs(det)<1e-14)return N;vec3 gu=(r1*sx.x+r2*sy.x)/det,gv=(r1*sx.y+r2*sy.y)/det;float s=inversesqrt(max(dot(gu,gu),1e-12));return normalize(N-(gu*a.x+gv*a.y)*s);}
`;
const LEG = `
// one arm of the V: q.x >= 0 from the middle of the stitch, q.y 0..1 from its foot
bool kleg(vec2 q,float sd,vec2 id,inout float H,inout vec4 o){const vec2 A=vec2(.385,.923);const vec2 B=vec2(.923,-.385);float j=kh(id+sd*.5)-.5;
 vec2 c=q-vec2(.247+j*.012,.5+j*.05);float s=dot(c,A),d=dot(c,B);d+=.10*s*s-.018;float e=s/.80;float w2=1.-e*e;if(w2<=0.)return false;float w=(.290+j*.022)*sqrt(w2)*(1.-.16*e);float k=d/w;if(abs(k)>=1.)return false;
 float p=sqrt(1.-k*k);float h=.27*p*sqrt(w2)+.20*w2-.10*e;if(h<=H)return false;H=h;o=vec4(s,k,w,sd);return true;}
`;
export function knit(o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color || '#ffffff', side: o.side ?? THREE.FrontSide });
  const u = m.u = { uMap: { value: o.map || null }, uMs: { value: new THREE.Vector4(1, 1, 0, 0) }, uCols: { value: o.cols || 100 }, uProg: { value: 1e5 }, uFrom: { value: -1e5 }, uRib: { value: new THREE.Vector3(o.rib?.[0] || 2, o.rib?.[1] ?? .5, o.rib?.[2] ?? 0) }, uGlow: { value: new THREE.Color(o.glow || 0) }, uSheen: { value: o.sheen ?? .55 }, uBreath: { value: 0 }, uEmi: { value: o.emi ?? 0 }, uBump: { value: o.bump ?? 1 }, uTone: { value: new THREE.Color(1, 1, 1) }, uFade: { value: 1 }, uRecol: { value: new THREE.Vector4(0, 0, 0, -1) }, uHole: { value: new THREE.Vector4(0, 0, 0, 0) }, uDr: { value: -1 }, uLay: { value: new THREE.Vector3(1, 1, 1) }, uInk0: { value: new THREE.Color(o.mask?.[0] || 0) }, uInk1: { value: new THREE.Color(o.mask?.[1] || 0) }, uInk2: { value: new THREE.Color(o.mask?.[2] || 0) } };
  if (o.map) u.uMs.value.set(o.map.image.width, o.map.image.height, o.off?.[0] || 0, o.off?.[1] || 0);
  const D = [o.map && 'KMAP', o.rib && 'KRIB', o.glow && 'KGLOW', o.fade && 'KFADE', o.recol && 'KRECOL', o.hole && 'KHOLE', o.hole === 'round' && 'KROUND', o.cable && 'KCABLE', o.solid && 'KSOLID', o.mask && 'KMASK'].filter(Boolean).map(s => `#define ${s}\n`).join('');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, G);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 st;attribute float brz;varying vec2 vSt;uniform vec4 uKn;uniform float uKa,uBreath;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSt=st;transformed+=objectNormal*uBreath*brz;{vec3 wq=(modelMatrix*vec4(transformed,1.)).xyz;float r=distance(wq,uKn.xyz);float q=(r-uKn.w)*7.;transformed+=objectNormal*uKa*exp(-q*q*.5)*cos(q*1.7)/(1.+r*.8);}`);
    sh.fragmentShader = D + sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vSt;uniform sampler2D uMap;uniform vec4 uMs,uRecol,uHole;uniform float uCols,uProg,uFrom,uSheen,uBump,uFade,uEmi,uDr;uniform vec3 uRib,uGlow,uTone,uLay,uInk0,uInk1,uInk2;${COMMON}${LEG}`)
      .replace('#include <map_fragment>', `
        vec2 kst=vSt;vec2 dx=dFdx(vSt),dy=dFdy(vSt);float fw=max(length(dx),length(dy));float lod=1.-smoothstep(.20,.62,fw);
        vec4 cl=texture2D(uFib,kst*vec2(.021,.027));kst+=(cl.gb-.5)*vec2(.30,.36);
        #ifdef KCABLE
        float cbx=mod(vSt.x+9.,18.)-9.,cbt=0.,cbd=0.;vec2 cbg=vec2(0.);if(abs(cbx)<6.){float ph=vSt.y*.2618;float c1=sin(ph)*2.4,c2=-c1;float z1=cos(ph)*.8,z2=-z1;float h1=sqrt(max(0.,1.-pow((cbx-c1)/2.9,2.)))*1.7+z1,h2=sqrt(max(0.,1.-pow((cbx-c2)/2.9,2.)))*1.7+z2;float on1=step(abs(cbx-c1),2.9),on2=step(abs(cbx-c2),2.9);h1=mix(-1.,h1,on1);h2=mix(-1.,h2,on2);float cc=h1>h2?c1:c2,cs=h1>h2?1.:-1.;float hh=max(h1,h2);if(hh>-.99){kst.x+=-cc;cbg=vec2(-(cbx-cc)/4.95/max(.25,sqrt(max(.05,1.-pow((cbx-cc)/2.9,2.))))*1.2,0.);cbd=.55+.45*smoothstep(-.6,1.,hh);cbg.x*=1.;kst.y+=(cbx-cc)*cs*cos(ph)*.12;}else{cbd=.45;}}else{cbd=1.-.35*smoothstep(7.6,6.,abs(cbx));}
        #endif
        vec2 cell=floor(kst);vec2 f=vec2(kst.x-cell.x-.5,kst.y-cell.y);float sd=f.x<0.?-1.:1.;float ax=abs(f.x);
        float KH=-.12;vec4 ko=vec4(0.,0.,1.,sd);vec2 id=cell;
        if(lod>.001){if(kleg(vec2(ax,f.y),sd,cell,KH,ko))id=cell;vec2 c2=cell+vec2(0.,f.y<.5?-1.:1.);if(kleg(vec2(ax,f.y<.5?f.y+1.:f.y-1.),sd,c2,KH,ko))id=c2;}
        bool gap=KH<=-.12;
        float kfr=mod(id.y,2.)<.5?(id.x+.5)/uCols:1.-(id.x+.5)/uCols;float ord=id.y+clamp(kfr,0.,.999);
        #ifndef KSOLID
        if(ord>uProg||ord<uFrom)discard;if(gap&&(id.y+1.>uProg))discard;
        #endif
        #ifdef KHOLE
        if(uHole.w>0.){vec2 hq=(vSt-uHole.xy)/uHole.zw;
#ifdef KROUND
if(dot(hq,hq)<1.)discard;
#else
if(max(abs(hq.x),abs(hq.y))<1.)discard;
#endif
}
        #endif
        #ifdef KFADE
        if(uFade<.999){float th=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(th>uFade)discard;}
        #endif
        vec2 kg=vec2(0.);float kao=.74,kfb=.5;
        if(!gap&&lod>.001){float s=ko.x,k=ko.y,w=ko.z;float e=s/.8;float p=sqrt(max(.06,1.-k*k));float gd=-.27*k/(p*w)*.62;float gs=-.62*e-.12;
          float ph=s*12.5+ko.w*k*2.1+kh(id)*6.;float cp=cos(ph),sp=sin(ph);float det=lod*(1.-smoothstep(.06,.2,fw));gs+=cp*.34*det;gd+=ko.w*cp*.22*det;
          vec2 fu=vec2(s*.42+ko.w*k*.05,k*.16+ko.w*s*.34+kh(id+3.)*7.);kfb=mix(.5,texture2D(uFib,fu).r,1.);gd+=(kfb-.5)*2.2*det;
          kg=vec2(ko.w*(gs*.385+gd*.923),gs*.923-gd*.385)*lod;
          kao=mix(.74,smoothstep(-.10,.40,KH)*.86+.14,lod)*mix(1.,.70+.30*smoothstep(-1.,-.1,sp),det);}
        else if(lod>.001){kao=mix(.74,.10,lod*(1.-smoothstep(.07,.26,fw)));}
        #ifdef KMAP
        {vec2 mu=(id+.5-uMs.zw)/uMs.xy;vec2 mv=(vSt-uMs.zw)/uMs.xy;mu=mix(mv,mu,step(.04,lod));vec4 mc=textureGrad(uMap,mu,dx/uMs.xy*.75,dy/uMs.xy*.75);
#ifdef KMASK
vec3 ks=mc.rgb*uLay*((uDr<0.||length(id)<uDr)?1.:0.);mc.rgb=mix(mix(mix(uRecol.rgb,uInk0,ks.r),uInk1,ks.g),uInk2,ks.b);mc.a=0.;
#elif defined(KROUND)
if(uDr>=0.)mc.rgb=mix(uRecol.rgb,mc.rgb,step(length(id),uDr));
#endif
diffuseColor.rgb*=mc.rgb;totalEmissiveRadiance+=mc.rgb*mc.a*uEmi*(.35+.65*kao);}
        #endif
        #ifdef KRECOL
        diffuseColor.rgb=mix(diffuseColor.rgb,uRecol.rgb,step(ord,uRecol.w));
        #endif
        diffuseColor.rgb*=uTone;diffuseColor.rgb*=1.+(kh(id+11.)-.5)*.13*lod+(cl.g-.5)*.16;diffuseColor.rgb*=mix(1.,.80+.40*kfb,lod);
        #ifdef KRIB
        {float rp=vSt.x/uRib.x*6.2831853;float rc=cos(rp);kg.x+=-sin(rp)*uRib.z*1.1;kao*=mix(1.,smoothstep(-1.1,.35,rc),.72*min(1.,uRib.z*1.4));}
        #endif
        #ifdef KCABLE
        kg=kg*.9+cbg*1.0;kao*=cbd;
        #endif
      `)
      .replace('#include <normal_fragment_maps>', `vec3 gN=normal;normal=kbump(-vViewPosition,normal,vSt,kg*.62*uBump);`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=kao;reflectedLight.directDiffuse*=mix(1.,kao,.62);
        {float irr=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(1.))/max(.03,dot(diffuseColor.rgb,vec3(1.)));totalEmissiveRadiance+=vec3(1.,.93,.85)*irr*(.016+.05*kfb*kfb*kao);
        float nv=saturate(dot(gN,normalize(vViewPosition)));float rim=pow(1.-nv,3.);vec3 lum=reflectedLight.indirectDiffuse*1.4+reflectedLight.directDiffuse*.9+diffuseColor.rgb*.02;totalEmissiveRadiance+=lum*rim*uSheen*1.5;}
        #ifdef KGLOW
        totalEmissiveRadiance+=uGlow*(gap?1.:pow(1.-smoothstep(-.12,.45,KH),2.)*.55+.30);
        #endif`);
  };
  m.customProgramCacheKey = () => 'knit' + D;
  // the shadow of a half-knitted piece is half a shadow
  const dm = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); dm.onBeforeCompile = sh => { sh.uniforms.uProg = u.uProg; sh.uniforms.uFrom = u.uFrom; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 st;varying vec2 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt=st;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSt;uniform float uProg,uFrom;').replace('#include <map_fragment>', 'if(vSt.y>uProg||vSt.y<uFrom)discard;'); };
  dm.customProgramCacheKey = () => 'knitd'; m.dm = dm;
  return m;
}

/* ---------- plied yarn on a tube: yv = (length along / radius, angle) ---------- */
const PLY = `
float plyH(float a,float s,float n,float tw,out float k,out float ix){float sec=6.2831853/n;float q=(a+s*tw)/sec;ix=floor(q);k=(q-ix)*2.-1.;return sqrt(max(0.,1.-.86*k*k));}
`;
const PLYFRAG = `
  {float k,ix;float n=uPly.x;float hh=plyH(vYv.y,vYv.x,n,uPly.y,k,ix);float sec=6.2831853/n;float ga=-.86*k/max(.38,hh)*2./sec*uPly.z;vec2 dx=dFdx(vYv),dy=dFdy(vYv);dx.y=mod(dx.y+3.14159,6.2831853)-3.14159;dy.y=mod(dy.y+3.14159,6.2831853)-3.14159;float fw=max(length(dx),length(dy));float lod=1.-smoothstep(.35,1.3,fw);
   vec2 fu=vec2(vYv.x*.050+k*.05,k*.13+ix*.37+vYv.x*.028);float fb=texture2D(uFib,fu).r,fb2=texture2D(uFib,fu*vec2(2.3,2.9)+.3).r;kfb=mix(.5,fb*.6+fb2*.4,lod);ga+=(fb-.5)*uPly.w*lod+(fb2-.5)*uPly.w*.8*lod;
   kg=vec2(ga*uPly.y,ga)*mix(.25,1.,lod);kao=mix(.8,.30+.70*smoothstep(.34,.92,hh),lod);}
`;
export function yarn(o = {}) {
  const m = new THREE.MeshLambertMaterial({ color: o.color || PAL.cherry });
  const u = m.u = { uPly: { value: new THREE.Vector4(o.plies || 3, o.twist ?? .62, o.depth ?? .5, o.fibre ?? 1.5) }, uDisp: { value: o.disp ?? .16 }, uSheen: { value: o.sheen ?? .5 } };
  const body = o.vertex || { pars: 'attribute vec2 yv;varying vec2 vYv;', normal: '#include <beginnormal_vertex>', begin: `vec3 transformed=position;vYv=yv;` };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, G, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 uPly;uniform float uDisp;${PLY}${body.pars}`).replace('#include <beginnormal_vertex>', body.normal).replace('#include <begin_vertex>', body.begin);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vYv;uniform vec4 uPly;uniform float uSheen;${o.vary || ''}${COMMON}${PLY}`)
      .replace('#include <map_fragment>', `vec2 kg=vec2(0.);float kao=1.,kfb=.5;${o.tint || ''}${PLYFRAG}diffuseColor.rgb*=.66+.72*kfb;`)
      .replace('#include <normal_fragment_maps>', `vec3 gN=normal;{vec2 yy=vYv;normal=kbump(-vViewPosition,normal,yy,kg*.55);}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=kao;reflectedLight.directDiffuse*=mix(1.,kao,.6);{float irr=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(1.))/max(.03,dot(diffuseColor.rgb,vec3(1.)));totalEmissiveRadiance+=vec3(1.,.93,.85)*irr*(.012+.075*kfb*kfb*kao);float nv=saturate(dot(gN,normalize(vViewPosition)));float rim=pow(1.-nv,2.6);totalEmissiveRadiance+=(reflectedLight.indirectDiffuse*1.3+reflectedLight.directDiffuse)*rim*uSheen*1.8;}`);
  };
  m.customProgramCacheKey = () => 'yarn' + (o.key || '');
  return m;
}

/* ---------- surfaces: P(u, v, out) with u, v in 0..1 ; cols x rows stitches ---------- */
const V3 = () => new THREE.Vector3();
/** the corners of a net of nu x nv fields, two triangles each */
const net = (nu, nv, flip) => { const n = (nu + 1) * (nv + 1), ix = new (n > 65535 ? Uint32Array : Uint16Array)(nu * nv * 6); for (let j = 0, o = 0; j < nv; j++) for (let a = 0; a < nu; a++, o += 6) { const p = j * (nu + 1) + a, r = p + nu + 1; ix[o] = p; ix[o + 1] = flip ? r : p + 1; ix[o + 2] = flip ? p + 1 : r; ix[o + 3] = p + 1; ix[o + 4] = flip ? r : r + 1; ix[o + 5] = flip ? r + 1 : r; } return new THREE.BufferAttribute(ix, 1); };
/** a surface that comes as columns and rows (lathe, tube: see shapes.js) is asked once per column and once per row, any other one five times per point */
export class Cloth {
  constructor(P, { nu = 32, nv = 32, cols, rows, mat, breath, hair = 0, hairLen = .05, seed = 1, st0 = [0, 0], flip = false, shadow = true, receive = true, ring = false }) {
    Object.assign(this, { P, nu, nv, cols, rows, st0, flip, ring }); const n = (nu + 1) * (nv + 1), g = this.geo = new THREE.BufferGeometry(); this.away = PAGE.away;
    this.mat = mat; this.mesh = new THREE.Mesh(g, mat); this.mesh.customDepthMaterial = mat.dm; this.mesh.castShadow = shadow; this.mesh.receiveShadow = receive; this.mesh.frustumCulled = false; this.a = V3(); this.b = V3(); this.c = V3(); this.d = V3(); if (this.away) { this.mesh.layers.mask = 0; return; }   // (not on this page: it stays in the tree, but the camera passes it by, and no program is made for it)
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); const st = new Float32Array(n * 2), col = new Float32Array(n);
    for (let j = 0, i = 0; j <= nv; j++) for (let a = 0; a <= nu; a++, i++) { st[i * 2] = st0[0] + a / nu * cols; st[i * 2 + 1] = st0[1] + j / nv * rows; if (breath) col[i] = breath(a / nu, j / nv); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('st', new THREE.BufferAttribute(st, 2)); g.setAttribute('brz', new THREE.BufferAttribute(col, 1)); g.setIndex(net(nu, nv, flip));
    if (hair) {
      const r = seeded(seed * 77 + 5), hr = this.hr = new Float64Array(hair * 5), h = this.hg = new THREE.BufferGeometry(), s = new Float32Array(hair * 36); this.hn = hair; this.hl = hairLen; this.hp = new Float32Array(hair * 36); this.hN = new Float32Array(hair * 36); for (let i = 0; i < hr.length; i++) hr[i] = r();   // five numbers for every hair
      for (let i = 0, o = 0; i < hair; i++) { const x = st0[0] + hr[i * 5] * cols, y = st0[1] + hr[i * 5 + 1] * rows; for (let k = 0; k < 12; k++, o += 3) { s[o] = x; s[o + 1] = y; s[o + 2] = (k + 1 >> 1) / 6; } }
      h.setAttribute('position', new THREE.BufferAttribute(this.hp, 3)); h.setAttribute('normal', new THREE.BufferAttribute(this.hN, 3)); h.setAttribute('hs', new THREE.BufferAttribute(s, 3)); this.hm = hairMat(mat); this.hair = new THREE.LineSegments(h, this.hm); this.hair.frustumCulled = false; this.hair.renderOrder = 5; this.mesh.add(this.hair);
    }
    this.update();
  }
  /** a point (and the normal) of the cloth */
  at(u, v, p = V3(), N) { this.P(u, v, p); if (N) { const e = 1e-3; this.P(Math.min(1, u + e), v, this.a); this.P(Math.max(0, u - e), v, this.b); this.P(u, Math.min(1, v + e), this.c); this.P(u, Math.max(0, v - e), this.d); this.across(N); } return p; }
  /** the normal from four points around: a right, b left, c above, d below */
  across(N) { const { a, b, c, d } = this, k = this.flip ? -1 : 1, ax = a.x - b.x, ay = a.y - b.y, az = a.z - b.z, cx = c.x - d.x, cy = c.y - d.y, cz = c.z - d.z, x = (ay * cz - az * cy) * k, y = (az * cx - ax * cz) * k, z = (ax * cy - ay * cx) * k, l = Math.sqrt(x * x + y * y + z * z), q = 1 / l; if (l > 1e-12) { N.x = x * q; N.y = y * q; N.z = z * q; } else { N.x = N.z = 0; N.y = 1; } }
  /** a closed sleeve that moves in every picture: each point is worked out once, the normals and the hairs come from the net of points */
  updateRing() {
    const { nu, nv, pos, nor, P } = this, p = this.a, w = nu + 1, { col, row, put } = P, C = new Float64Array(w * 2), R = new Float64Array(12); for (let a = 0; a <= nu; a++) col(a / nu, C, a * 2);
    for (let j = 0, i = 0; j <= nv; j++) { row(j / nv, R, 0); for (let a = 0; a <= nu; a++, i += 3) { put(C, a * 2, R, 0, p, a / nu, j / nv); pos[i] = p.x; pos[i + 1] = p.y; pos[i + 2] = p.z; } }
    for (let j = 0, i = 0; j <= nv; j++) for (let a = 0; a <= nu; a++, i += 3) { const l = (j * w + (a ? a - 1 : nu - 1)) * 3, r = (j * w + (a < nu ? a + 1 : 1)) * 3, d = (Math.max(0, j - 1) * w + a) * 3, u = (Math.min(nv, j + 1) * w + a) * 3, ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2], bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const k = (this.flip ? -1 : 1) / (Math.sqrt(x * x + y * y + z * z) || 1); nor[i] = x * k; nor[i + 1] = y * k; nor[i + 2] = z * k; }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; if (!this.hr) return; const { hp, hN, hr } = this, g = [0, 0, 0, 0, 0, 0];
    for (let i = 0, o = 0; i < hr.length; i += 5) { const h4 = hr[i + 4], U = hr[i] * nu, W = hr[i + 1] * nv, a = Math.min(nu - 1, Math.floor(U)), j = Math.min(nv - 1, Math.floor(W)), s = U - a, t = W - j, q = (j * w + a) * 3, c0 = (1 - s) * (1 - t), c1 = s * (1 - t), c2 = (1 - s) * t, c3 = s * t, e = w * 3; for (let k = 0; k < 3; k++) { g[k] = pos[q + k] * c0 + pos[q + 3 + k] * c1 + pos[q + e + k] * c2 + pos[q + e + 3 + k] * c3; g[k + 3] = nor[q + k] * c0 + nor[q + 3 + k] * c1 + nor[q + e + k] * c2 + nor[q + e + 3 + k] * c3; }
      const l = 1 / (Math.sqrt(g[3] * g[3] + g[4] * g[4] + g[5] * g[5]) || 1), nx = g[3] * l, ny = g[4] * l, nz = g[5] * l, an = hr[i + 2] * 6.283, L = this.hl * (.35 + hr[i + 3] * hr[i + 3] * 1.3); let tx = Math.cos(an), ty = Math.sin(an), tz = Math.sin(an * 1.7 + 1); const f = tx * nx + ty * ny + tz * nz; tx -= f * nx; ty -= f * ny; tz -= f * nz; const wx = ny * tz - nz * ty, wy = nz * tx - nx * tz, wz = nx * ty - ny * tx;
      for (let k = 0; k < 12; k++, o += 3) { const v = ((k + 1) >> 1) / 6, A = L * (v * .75 - v * v * .28 * h4), B = L * v * .9, C = L * .45 * Math.sin(v * 3 + h4 * 6) * v; hp[o] = g[0] + nx * A + tx * B + wx * C; hp[o + 1] = g[1] + ny * A + ty * B + wy * C; hp[o + 2] = g[2] + nz * A + tz * B + wz * C; hN[o] = nx; hN[o + 1] = ny; hN[o + 2] = nz; } }
    this.hg.attributes.position.needsUpdate = this.hg.attributes.normal.needsUpdate = true;
  }
  update() {
    if (this.away) return; if (this.ring) return this.updateRing(); const { nu, nv, pos, nor, P, a, b, c, d } = this, p = V3(), N = V3(), e = 1e-3, { col, row, put } = P, R = new Float64Array(36);
    if (put) {
      const C = new Float64Array((nu + 1) * 6); for (let i = 0; i <= nu; i++) { const u = i / nu; col(u, C, i * 6); col(Math.min(1, u + e), C, i * 6 + 2); col(Math.max(0, u - e), C, i * 6 + 4); }
      for (let j = 0, i = 0; j <= nv; j++) { const v = j / nv, v1 = Math.min(1, v + e), v0 = Math.max(0, v - e); row(v, R, 0); row(v1, R, 12); row(v0, R, 24); for (let q = 0; q <= nu; q++, i += 3) { const u = q / nu, o = q * 6; put(C, o, R, 0, p, u, v); put(C, o + 2, R, 0, a, Math.min(1, u + e), v); put(C, o + 4, R, 0, b, Math.max(0, u - e), v); put(C, o, R, 12, c, u, v1); put(C, o, R, 24, d, u, v0); this.across(N); pos[i] = p.x; pos[i + 1] = p.y; pos[i + 2] = p.z; nor[i] = N.x; nor[i + 1] = N.y; nor[i + 2] = N.z; } }
    } else for (let j = 0, i = 0; j <= nv; j++) for (let q = 0; q <= nu; q++, i += 3) { this.at(q / nu, j / nv, p, N); pos[i] = p.x; pos[i + 1] = p.y; pos[i + 2] = p.z; nor[i] = N.x; nor[i + 1] = N.y; nor[i + 2] = N.z; }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; if (!this.hr) return; const { hr, hp, hN, hl } = this, C = new Float64Array(6);
    for (let i = 0, o = 0; i < hr.length; i += 5) {
      const u = hr[i], v = hr[i + 1], h4 = hr[i + 4], an = hr[i + 2] * 6.283, L = hl * (.35 + hr[i + 3] * hr[i + 3] * 1.3);
      if (put) { const u1 = Math.min(1, u + e), u0 = Math.max(0, u - e), v1 = Math.min(1, v + e), v0 = Math.max(0, v - e); col(u, C, 0); col(u1, C, 2); col(u0, C, 4); row(v, R, 0); row(v1, R, 12); row(v0, R, 24); put(C, 0, R, 0, p, u, v); put(C, 2, R, 0, a, u1, v); put(C, 4, R, 0, b, u0, v); put(C, 0, R, 12, c, u, v1); put(C, 0, R, 24, d, u, v0); this.across(N); } else this.at(u, v, p, N);
      const nx = N.x, ny = N.y, nz = N.z; let tx = Math.cos(an), ty = Math.sin(an), tz = Math.sin(an * 1.7 + 1); const f = -(tx * nx + ty * ny + tz * nz); tx += nx * f; ty += ny * f; tz += nz * f; const wx = ny * tz - nz * ty, wy = nz * tx - nx * tz, wz = nx * ty - ny * tx;
      for (let k = 0; k < 7; k++) {                      // seven points, six lines: the points between are the end of one and the start of the next
        const t = k / 6, A = L * (t * .75 - t * t * .28 * h4), B = L * t * .9, D = k ? L * .45 * Math.sin(t * 3 + h4 * 6) * t : 0, x = p.x + nx * A + tx * B + wx * D, y = p.y + ny * A + ty * B + wy * D, z = p.z + nz * A + tz * B + wz * D;
        for (let m = k === 0 || k === 6 ? 1 : 2; m > 0; m--, o += 3) { hp[o] = x; hp[o + 1] = y; hp[o + 2] = z; hN[o] = nx; hN[o + 1] = ny; hN[o + 2] = nz; }
      }
    }
    this.hg.attributes.position.needsUpdate = this.hg.attributes.normal.needsUpdate = true;
  }
}
export function hairMat(src, extra = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: src.color }, uTone: src.u?.uTone || { value: new THREE.Color(1, 1, 1) }, uMap: src.u?.uMap || { value: null }, uMs: src.u?.uMs || { value: new THREE.Vector4(1, 1, 0, 0) }, uProg: src.u?.uProg || { value: 1e5 }, uFrom: src.u?.uFrom || { value: -1e5 }, uCols: src.u?.uCols || { value: 1 }, uA: { value: extra.alpha ?? .34 }, uL: G.uL, uLc: G.uLc, uAm: G.uAm }, defines: src.u?.uMap?.value ? { KMAP: '' } : {},
    vertexShader: `attribute vec3 hs;varying vec3 vN;varying vec3 vH;varying vec3 vV;void main(){vH=hs;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vN,vH,vV;uniform vec3 uCol,uTone,uL,uLc,uAm;uniform float uA,uProg,uFrom,uCols;uniform vec4 uMs;uniform sampler2D uMap;void main(){vec2 id=floor(vH.xy);if(id.y+1.>uProg||id.y<uFrom)discard;vec3 c=uCol*uTone;\n#ifdef KMAP\nc*=texture2D(uMap,(id+.5-uMs.zw)/uMs.xy).rgb;\n#endif\nfloat l=clamp(dot(normalize(vN),uL)*.75+.25,0.,1.);float rim=pow(1.-abs(dot(normalize(vN),vV)),2.);vec3 x=c*(uAm+uLc*l*.42)*(1.+rim*.9);gl_FragColor=vec4(x,uA*(1.-vH.z*.75)*(.45+.55*rim));}` });
}

/* ---------- one strand of yarn along a curve, rebuilt every picture it moves ---------- */
export class Strand {
  constructor({ seg = 200, rad = 14, mat, shadow = true }) {
    this.seg = seg; this.rad = rad; this.away = PAGE.away; const n = this.away ? 0 : (seg + 1) * (rad + 1); this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.yv = new Float32Array(n * 2);
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('yv', new THREE.BufferAttribute(this.yv, 2)); if (n) g.setIndex(net(rad, seg, false)); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.mat = mat; if (this.away) this.mesh.layers.mask = 0;
    this.P = new Float32Array(n ? (seg + 1) * 3 : 0);
  }
  /** pts: array of [x,y,z]; r: radius or (t) => radius; from, to: the part that exists (0..1 of the control polygon) */
  set(pts, r, from = 0, to = 1, phase = 0) {
    const { seg, rad, P, pos, nor, yv } = this, n = pts.length - 1; if (this.away || n < 1 || to - from < 1e-4) { this.mesh.visible = false; return this; } this.mesh.visible = true;
    { const K = this.key ||= [], N = n * 3 + 6; let same = K.length === N + 1 && K[N] === r; for (let i = 0, k = 0; i <= n; i++) for (let q = 0; q < 3; q++, k++) if (K[k] !== pts[i][q]) { same = false; K[k] = pts[i][q]; } if (K[N - 3] !== from || K[N - 2] !== to || K[N - 1] !== phase) same = false; K.length = N + 1; K[N - 3] = from; K[N - 2] = to; K[N - 1] = phase; K[N] = r; if (same) return this; } /* nothing moved: the yarn stays as it was drawn */ const R = typeof r === 'function' ? r : () => r;
    const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i <= seg; i++) { const t = mix(from, to, i / seg) * n, k = Math.min(n - 1, Math.floor(t)), f = t - k, a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], d = pts[Math.min(n, k + 2)]; for (let q = 0; q < 3; q++) P[i * 3 + q] = cr(a[q], b[q], c[q], d[q], f); }
    let nx = 0, ny = 0, nz = 0, L = 0; const cs = this.cs ||= Array.from({ length: rad + 1 }, (_, j) => [Math.cos(j / rad * 6.28318531), Math.sin(j / rad * 6.28318531)]);
    for (let i = 0; i <= seg; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(seg, i + 1) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (!i) { if (Math.abs(ty) < .9) { nx = tz; ny = 0; nz = -tx; } else { nx = 1; ny = 0; nz = 0; } } else L += Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]);
      const dt = nx * tx + ny * ty + nz * tz; nx -= dt * tx; ny -= dt * ty; nz -= dt * tz; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, w = R(mix(from, to, i / seg)), s = (L + phase) / (R(.5) || 1);
      for (let j = 0; j <= rad; j++) { const o = i * (rad + 1) + j, c = cs[j][0], q = cs[j][1], X = nx * c + bx * q, Y = ny * c + by * q, Z = nz * c + bz * q, sec = 2.0943951, k = ((j / rad * 6.28318531 + s * .62) / sec % 1 + 1) % 1 * 2 - 1, h = w * (1 + (Math.sqrt(1 - .86 * k * k) - .75) * .30); pos[o * 3] = P[i * 3] + X * h; pos[o * 3 + 1] = P[i * 3 + 1] + Y * h; pos[o * 3 + 2] = P[i * 3 + 2] + Z * h; nor[o * 3] = X; nor[o * 3 + 1] = Y; nor[o * 3 + 2] = Z; yv[o * 2] = s; yv[o * 2 + 1] = j / rad * 6.28318531; }
    }
    this.len = L; const A = this.geo.attributes; A.position.needsUpdate = A.normal.needsUpdate = A.yv.needsUpdate = true; return this;
  }
}
