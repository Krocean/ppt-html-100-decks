/* light, linen and stone: every surface of the deck is lit by the same sun, the same sky and the same shadow map */
import * as THREE from 'three';
import { seeded } from './stage.js';

/* smooth noise on n x n random numbers that repeats; n is a power of two */
const lattice = (n, rnd) => { const g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = rnd(); return g; };
function noise(g, n, x, y) { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), x0 = X & n - 1, x1 = X + 1 & n - 1, y0 = (Y & n - 1) * n, y1 = (Y + 1 & n - 1) * n; return (g[y0 + x0] * (1 - u) + g[y0 + x1] * u) * (1 - v) + (g[y1 + x0] * (1 - u) + g[y1 + x1] * u) * v; }
/** a whole row of it into `out`: x = i / N * k + o for i = 0 .. N - 1, all at the same y */
function noiseRow(g, n, N, k, o, y, out) { const Y = Math.floor(y), b = y - Y, v = b * b * (3 - 2 * b), y0 = (Y & n - 1) * n, y1 = (Y + 1 & n - 1) * n; for (let i = 0; i < N; i++) { const x = i / N * k + o, X = Math.floor(x), a = x - X, u = a * a * (3 - 2 * a), x0 = X & n - 1, x1 = X + 1 & n - 1; out[i] = (g[y0 + x0] * (1 - u) + g[y0 + x1] * u) * (1 - v) + (g[y1 + x0] * (1 - u) + g[y1 + x1] * u) * v; } }
function tex(data, n, aniso, srgb) { const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t; }
/** 16 x 16 threads of plain weave: normal xy, height, tint of the thread */
export function weaveTexture(aniso) {
  const n = 256, T = 16, c = n / T, r = seeded(7), h = new Float32Array(n * n), tint = new Float32Array(n * n), wT = [], fT = [], wW = [], fW = []; for (let i = 0; i < T; i++) { wT.push(r()); fT.push(r()); wW.push(.8 + r() * .34); fW.push(.8 + r() * .34); }
  const nz = lattice(16, r), fine = lattice(64, r), half = new Float64Array(n), cosn = new Float64Array(n), W = new Float64Array(T), F = new Float64Array(n * T); // what depends on the row, the column or the thread alone is worked out once
  for (let x = 0; x < n; x++) { half[x] = (x + .5) / c - Math.floor(x / c) - .5; cosn[x] = Math.cos(half[x] * Math.PI) * .42; for (let j = 0; j < T; j++) F[j * n + x] = fW[j] * (.86 + .28 * noise(nz, 16, x / n * 16, j * 3.7 + 5)); }
  for (let y = 0; y < n; y++) {
    const j = Math.floor(y / c), hb = half[y] / .5, cb = cosn[y]; for (let i = 0; i < T; i++) W[i] = wW[i] * (.86 + .28 * noise(nz, 16, i * 3.1, y / n * 16));
    for (let x = 0; x < n; x++) {
      const i = x >> 4, e = half[x] / .5 / W[i], g = hb / F[j * n + x], pa = 1 - e * e, pb = 1 - g * g, s = (i + j) & 1 ? 1 : -1;
      const on1 = pa > 0 ? Math.sqrt(pa) * .62 + s * cb : -1, on2 = pb > 0 ? Math.sqrt(pb) * .62 - s * cosn[x] : -1, h1 = on1 + (noise(fine, 64, x / n * 64 + y / n * 64, y / n * 8) - .5) * .22, h2 = on2 + (noise(fine, 64, x / n * 8, y / n * 64 - x / n * 64) - .5) * .22, m = h1 > h2 ? h1 : h2;
      h[y * n + x] = m > -.55 ? m : -.55; tint[y * n + x] = on1 > on2 ? wT[i] : fT[j];
    }
  }
  const d = new Uint8Array(n * n * 4);
  for (let y = 0, k = 0; y < n; y++) { const up = (y ? -n : n * n - n), dn = (y < n - 1 ? n : n - n * n); for (let x = 0; x < n; x++, k++) { const o = k * 4, dx = (h[x < n - 1 ? k + 1 : k + 1 - n] - h[x ? k - 1 : k + n - 1]) * 1.5, dy = (h[k + dn] - h[k + up]) * 1.5, l = 127 / Math.sqrt(dx * dx + dy * dy + 1), v = (h[k] + .6) / 1.7 * 255; d[o] = 127.5 - dx * l; d[o + 1] = 127.5 - dy * l; d[o + 2] = v < 0 ? 0 : v > 255 ? 255 : v; d[o + 3] = tint[k] * 255; } }
  return tex(d, n, aniso);
}
/** crumple normal xy, linen streaks, soft noise */
export function crumpleTexture(aniso) {
  const n = 512, r = seeded(21), N = [4, 8, 16, 32].map(k => lattice(k, r)), S1 = lattice(128, r), W = lattice(8, r), h = new Float32Array(n * n), d = new Uint8Array(n * n * 4), wx = new Float64Array(n), wy = new Float64Array(n), sum = new Float64Array(n);
  for (let y = 0; y < n; y++) {
    const v = y / n; noiseRow(W, 8, n, 8, 0, v * 8, wx); noiseRow(W, 8, n, 8, 3, v * 8 + 5, wy); for (let x = 0; x < n; x++) { wx[x] = x / n + (wx[x] - .5) * .12; wy[x] = v + (wy[x] - .5) * .12; } sum.fill(0);
    for (let e = 0, a = 1; e < 4; e++, a *= .52) { // four sizes of creases; each looks twice into its numbers, a step apart in x
      const g = N[e], k = 4 << e, M = k - 1; for (let x = 0; x < n; x++) {
        const Y = wy[x] * k, yi = Math.floor(Y), b = Y - yi, t = b * b * (3 - 2 * b), y0 = (yi & M) * k, y1 = (yi + 1 & M) * k;
        let X = wx[x] * k + a, xi = Math.floor(X), f = X - xi, u = f * f * (3 - 2 * f), x0 = xi & M, x1 = xi + 1 & M; const q = Math.abs((g[y0 + x0] * (1 - u) + g[y0 + x1] * u) * (1 - t) + (g[y1 + x0] * (1 - u) + g[y1 + x1] * u) * t - .5) * 4.4;
        X = wx[x] * k + 9; xi = Math.floor(X); f = X - xi; u = f * f * (3 - 2 * f); x0 = xi & M; x1 = xi + 1 & M; const z = (g[y0 + x0] * (1 - u) + g[y0 + x1] * u) * (1 - t) + (g[y1 + x0] * (1 - u) + g[y1 + x1] * u) * t;
        sum[x] += (q < 1 ? a * (1 - q) * (1 - q) * .6 : 0) + a * z * .5; } }
    h.set(sum, y * n);
  }
  for (let y = 0, k = 0; y < n; y++) {
    const up = (y ? -n : n * n - n), dn = (y < n - 1 ? n : n - n * n); noiseRow(S1, 128, n, 128, 0, y / n * 4, wx); noiseRow(S1, 128, n, 3, 7, y / n * 128, wy); // the streaks
    for (let x = 0; x < n; x++, k++) { const o = k * 4, dx = (h[x < n - 1 ? k + 1 : k + 1 - n] - h[x ? k - 1 : k + n - 1]) * 9, dy = (h[k + dn] - h[k + up]) * 9, l = 127 / Math.sqrt(dx * dx + dy * dy + 1), v = h[k] / 2.2 * 255; d[o] = 127.5 - dx * l; d[o + 1] = 127.5 - dy * l; d[o + 2] = (wx[x] + wy[x]) * .5 * 255; d[o + 3] = v < 0 ? 0 : v > 255 ? 255 : v; }
  }
  return tex(d, n, aniso);
}

export const COMMON = `
uniform vec3 uSun,uEye;uniform vec3 uSunC,uSkyC,uBounce;uniform sampler2D tShadow;uniform mat4 uSM;uniform vec4 uSP;uniform float uExpo,uGobo,uTime;uniform vec2 uGoboO;uniform float uFog;uniform vec3 uFogC;uniform vec4 uKeep[10];uniform float uKeepW[10];uniform vec3 uSill;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
/* soft shadow: a few looks for what stands in the way, then a disc as wide as the distance to it */
float shadow(vec3 P,vec3 N,float off){vec4 q=uSM*vec4(P+N*off,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998)return 1.;
 float a=ign(gl_FragCoord.xy)*6.2832,z=s.z-uSP.x;float b=0.,k=0.;
 for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*uSP.y;float t=float(i)*2.39996+a;float d=texture2D(tShadow,s.xy+vec2(cos(t),sin(t))*r).r;if(d<z){b+=d;k+=1.;}}
 if(k<.5)return 1.;float w=clamp((z-b/k)*uSP.z,uSP.w,uSP.y);float o=0.;
 for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*w;float t=float(i)*2.39996+a;o+=step(z,texture2D(tShadow,s.xy+vec2(cos(t),sin(t))*r).r);}return o/14.;}
/* the window: bars of shade that lie over everything */
float gobo(vec3 P){float sill=uSill.z>0.?mix(1.,smoothstep(uSill.x,uSill.y,P.z),uSill.z):1.;if(uGobo<=0.)return sill;vec2 q=(P.xy-uSun.xy/uSun.z*P.z)-uGoboO;float c=cos(.42),s=sin(.42);q=mat2(c,-s,s,c)*q;q.x+=q.y*.35;float w=.42;vec2 f=abs(fract(q/vec2(6.4,7.6))-.5)*vec2(6.4,7.6);float bar=smoothstep(.18-w*.5,.18+w,f.x)*smoothstep(.2-w*.5,.2+w,f.y);float far=1.-smoothstep(9.,17.,length(q*vec2(1.,1.15)));float k=uGobo;for(int i=0;i<10;i++){if(uKeepW[i]>0.)k*=1.-uKeepW[i]*(1.-smoothstep(.0,1.5,length(max(abs(P.xy-uKeep[i].xy)-uKeep[i].zw,0.))));}return sill*mix(1.,bar*far,k);}
vec3 grade(vec3 c){c*=uExpo;c=c*(1.+c*.12)/(1.+c*.82);c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));return c+(ign(gl_FragCoord.xy+17.)-.5)/200.;}
vec3 air(vec3 c,vec3 P){return uFog>0.?mix(uFogC,c,exp(-max(length(P-uEye)-8.,0.)*uFog)):c;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
`;
const hex = s => { const c = new THREE.Color(s); return new THREE.Vector3(c.r, c.g, c.b); };   // linear
export const PAL = { cobalt: '#1C40D8', shade: '#101F6E', stone: '#D8D1C5', thread: '#FBF8F1', clip: '#FF9A1F' };

export function createLook(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), weave = weaveTexture(aniso), crumple = crumpleTexture(aniso);
  const U = { uSun: { value: new THREE.Vector3(-.62, .46, .56).normalize() }, uEye: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Vector3(2.75, 2.6, 2.35) }, uSkyC: { value: new THREE.Vector3(.36, .44, .62) }, uBounce: { value: new THREE.Vector3(.24, .21, .18) }, tShadow: { value: null }, uSM: { value: new THREE.Matrix4() }, uSP: { value: new THREE.Vector4(.002, .012, .3, .0012) }, uExpo: { value: 1 }, uGobo: { value: 0 }, uGoboO: { value: new THREE.Vector2() }, uTime: { value: 0 }, uUp: { value: new THREE.Vector3(0, 0, 1) }, uKeep: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uKeepW: { value: new Float32Array(10) }, uSill: { value: new THREE.Vector3(0, 1, 0) }, uFog: { value: 0 }, uFogC: { value: new THREE.Vector3(1.5, 1.4, 1.24) }, tWeave: { value: weave }, tCrumple: { value: crumple } };
  const SZ = 1536, rt = new THREE.WebGLRenderTarget(SZ, SZ, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(SZ, SZ, THREE.UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter; U.tShadow.value = rt.depthTexture;
  const lcam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100), casters = new THREE.Scene(), casters2 = new THREE.Scene(), v = new THREE.Vector3();
  /** the box that throws shadows: centre and half size (world), seen from the sun */
  function shadowPass(cx, cy, hw, hh, depth = 34, set = casters) {
    v.copy(U.uSun.value).multiplyScalar(depth * .5); lcam.position.set(cx + v.x, cy + v.y, v.z); lcam.up.set(0, 1, 0); lcam.lookAt(cx, cy, 0); const e = Math.max(hw, hh); lcam.left = -hw; lcam.right = hw; lcam.top = hh; lcam.bottom = -hh; lcam.near = .1; lcam.far = depth * 1.5; lcam.updateProjectionMatrix(); lcam.updateMatrixWorld();
    U.uSM.value.multiplyMatrices(lcam.projectionMatrix, lcam.matrixWorldInverse); const far = lcam.far; U.uSP.value.set(.05 / far, .62 / e / 2, far / e / 2 * .13, .018 / e);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(set, lcam); renderer.setRenderTarget(null);
  }
  const mat = (vs, fs, u = {}, extra = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: vs, fragmentShader: COMMON + fs, ...extra });
  const depthMat = (vs, u = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false });
  return { U, weave, crumple, mat, depthMat, shadowPass, casters, casters2, hex, SZ };
}

/* ---------- linen ---------- */
export const CLOTH_VS = `attribute vec4 aN;varying vec3 vP,vN;varying vec2 vC;varying float vA;uniform float uRip,uTime;void main(){vec3 q=position,m=aN.xyz;if(uRip>0.){float a=uv.x*.42+uTime*.55,b=uv.y*.7-uTime*.43+uv.x*.25;q.z+=uRip*(1.7+sin(a)+.7*sin(b));m.x-=uRip*(.42*cos(a)+.175*cos(b));m.y-=uRip*.49*cos(b);}vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;vN=mat3(modelMatrix)*m;vA=aN.w;vC=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const CLOTH_FS = `
varying vec3 vP,vN;varying vec2 vC;varying float vA;uniform vec3 uA,uA2,uB;uniform sampler2D tWeave,tCrumple,tMark,tMark2;uniform float uFront,uGrid,uMark2;uniform vec3 uUp;uniform vec4 uMarkR2;uniform float uDens,uCrum,uThin,uMark,uPrint;uniform vec4 uMarkR;uniform vec3 uMarkC;uniform float uCloseup,uHem;uniform vec2 uSize;
void main(){
 vec3 V=normalize(uEye-vP),Ng=normalize(vN);float side=gl_FrontFacing?1.:-1.;
 vec3 q1=dFdx(vP),q2=dFdy(vP);vec2 d1=dFdx(vC),d2=dFdy(vC);float dt=d1.x*d2.y-d1.y*d2.x;vec3 T=normalize((q1*d2.y-q2*d1.y)*(dt<0.?-1.:1.)+1e-9),B=normalize((q2*d1.x-q1*d2.x)*(dt<0.?-1.:1.)+1e-9);
 vec3 N=Ng*(dot(Ng,V)<0.?-1.:1.);
 vec4 we=texture2D(tWeave,vC*uDens),cr=texture2D(tCrumple,vC*.17);vec4 cr2=texture2D(tCrumple,vC*.53+.37);
 vec2 fz=fwidth(vC)*uDens*16.;float near=1.-smoothstep(.16,.42,max(fz.x,fz.y));we=mix(vec4(.5,.5,.58,.5),we,.12+.88*near);
 vec2 nw=(we.xy*2.-1.)*.62,nc=(cr.xy*2.-1.)*uCrum+(cr2.xy*2.-1.)*uCrum*.55;
 vec2 ed=uSize*.5-abs(vC);float em=min(ed.x,ed.y);vec2 en=ed.x<ed.y?vec2(sign(vC.x),0.):vec2(0.,sign(vC.y));float hs=0.,hk=0.;if(uHem>0.&&em<uHem*2.){float hd=em-uHem;float fw=fwidth(em);nc-=en*(exp(-hd*hd*900.)*.9)*smoothstep(.12,.0,fw);float al=ed.x<ed.y?vC.y:vC.x;float sd=abs(em-uHem*.8),dash=smoothstep(.32,.25,abs(fract(al*3.4)-.5));hs=smoothstep(.022+fw,.012,sd)*dash;hk=smoothstep(.07,.02,sd)*.35*(1.-hs);nc+=en*(em-uHem*.8)*hs*22.;}
 /*MARK*/
 vec3 n=normalize(N+T*(nw.x+nc.x)+B*(nw.y+nc.y));
 float nl=dot(n,uSun),gl=dot(N,uSun);
 float sh=shadow(vP,uSun,.06)*gobo(vP);
 float occ=vA*(dot(Ng,V)<0.?-1.:1.);float ao=1./(1.+max(occ,0.)*1.5);ao*=ao*(1.+clamp(-occ,0.,1.)*.25);
 float thr=(we.a-.5)*.2+(cr.b-.5)*.55;                       /* no two threads took the dye alike */
 vec3 dye=mix(uA,uA2,smoothstep(.5,-.5,vC.x-uFront+(cr.b-.5)*1.6));vec3 base=dye*(1.+thr);base=mix(base,uB*1.25,(1.-we.b)*.42);
 base*=1.-hk;base=mix(base,uMarkC*.82,hs);
 /*PRINT*/
 float lit=max(nl*.88+.12,0.)*smoothstep(-.12,.22,gl);
 vec3 c=base*(uSunC*lit*sh);
 float up=dot(n,uUp)*.5+.5;c+=base*(uSkyC*mix(.32,1.,up)+uBounce*(1.-up)*1.1)*mix(.16,1.,ao)*.62;
 /* sun through the cloth: thin places and the gaps between threads */
 float back=max(-gl,0.);float gap=1.-smoothstep(.12,.55,we.b);c+=uThin*sh*back*uSunC*(uA*vec3(1.25,1.5,1.12)*(.52+.7*(1.-we.b))+gap*vec3(.34,.42,.62)*1.1)*(.8+cr.b*.45);
 /* light that turned corners inside the folds stays blue */
 c+=uA*uSunC*.05*(1.-ao)*sh;
 float f=pow(1.-max(dot(n,V),0.),3.4);c+=f*(uSkyC*.1+uSunC*sh*.03)*mix(vec3(1.),uA*4.,.86)*ao;
 vec3 H=normalize(V+uSun);c+=pow(max(dot(n,H),0.),18.)*sh*max(gl,0.)*uSunC*.02*(.5+we.b);
 /*OVER*/
 gl_FragColor=vec4(grade(air(c,vP)),1.);}`;

/* ---------- stone table ---------- */
export const STONE_VS = `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const STONE_FS = `varying vec3 vP;uniform vec3 uStone,uTint;uniform sampler2D tCrumple,tWeave;
void main(){vec2 p=vP.xy;vec4 a=texture2D(tCrumple,p*.021+.13),b=texture2D(tCrumple,p*.083+a.a*.05),d=texture2D(tCrumple,mat2(.8,.6,-.6,.8)*p*.41),e=texture2D(tCrumple,mat2(.6,-.8,.8,.6)*p*1.7);
 float m=a.a*.55+b.a*.3+d.a*.15;vec3 s=uStone*(.86+.26*m);
 float pit=smoothstep(.70,.86,e.a*.62+d.a*.42);s*=1.-.16*pit;s=mix(s,uStone*vec3(1.04,.97,.88),smoothstep(.52,.75,b.a)*.28);
 float vein=smoothstep(.035,.0,abs(a.a-.5+(b.a-.5)*.2))*.5;s*=1.-.07*vein;s*=1.+(e.b-.5)*.06;
 /*WET*/
 vec3 V=normalize(uEye-vP),n=normalize(vec3((e.xy*2.-1.)*.05+(d.xy*2.-1.)*.03,1.));
 float sh=shadow(vP,uSun,.02)*gobo(vP);vec3 c=s*(uSunC*max(dot(n,uSun),0.)*sh+uSkyC*.42+uBounce*.12);
 vec3 H=normalize(V+uSun);c+=pow(max(dot(n,H),0.),42.)*sh*uSunC*.05;float fr=pow(1.-max(dot(n,V),0.),4.);c+=uSkyC*fr*.12;
 /*OVER*/
 gl_FragColor=vec4(grade(air(c,vP)),1.);}`;
