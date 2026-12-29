/* world.js : one renderer for the whole take. Floor, sky, bodies (posed on the GPU from the baked film), solid things, decals,
 * a sun with a soft shadow, contact shade, and the last pass (tone, grain, pencil world). */
import * as THREE from 'three';
import { quad, GLSL } from './fx.js';
import { robotGeometry, humanGeometry, botShadow, bake, N as NP } from './robot.js';
export const lin = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };   // hex -> linear
export const PAL = { orange: lin('#FF5B08'), conc: lin('#BCB6AC'), oil: lin('#2A2623'), chalk: lin('#F6F1E7'), yellow: lin('#FFC21A') };

const COMMON = `
uniform mat4 uSM; uniform sampler2DShadow uSh; uniform vec3 uL,uKey,uSky,uGnd,uHor,uTop,uCam; uniform float uShR,uFog,uFogA; uniform sampler2D uNo;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(vec3 P,vec3 Nn){vec4 q=uSM*vec4(P+Nn*.02+uL*.012,1.);vec3 c=q.xyz*.5+.5;if(c.x<.002||c.y<.002||c.x>.998||c.y>.998||c.z>1.)return 1.;
  float a=ign(gl_FragCoord.xy)*6.2832,s=0.;for(int i=0;i<5;i++){float f=float(i),r=sqrt((f+.5)/5.)*uShR;vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4))*r;s+=texture(uSh,vec3(c.xy+o,c.z-.0006));}vec2 bd=min(c.xy,1.-c.xy);return mix(1.,s*.2,smoothstep(.0,.08,min(bd.x,bd.y)));}
vec3 envm(vec3 R){float up=R.y*.5+.5;vec3 c=mix(uGnd,uSky,smoothstep(.3,.75,up));float a=max(dot(R,normalize(uL+vec3(.0,.5,.0))),0.);c+=uKey*.55*smoothstep(.80,.93,a);c+=uKey*.16*smoothstep(.55,.62,R.y)*smoothstep(.2,.0,abs(fract(R.x*1.7+R.z*.6)-.5)-.22);return c;}
vec3 lit(vec3 P,vec3 Nn,vec3 V,vec3 alb,float ro,float f0,float sh){ro=min(ro,1.);
  float nl=max(dot(Nn,uL),0.);vec3 amb=mix(uGnd,uSky,smoothstep(-1.,1.,Nn.y));vec3 c=alb*(uKey*nl*sh+amb);
  vec3 H=normalize(uL+V);float nh=max(dot(Nn,H),0.),nv=max(dot(Nn,V),.05),a2=ro*ro*ro*ro,d=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*d*d);float F=f0+(min(1.,f0*14.)-f0)*pow(1.-nv,5.);
  c+=uKey*nl*sh*D*F*.25/(max(nl,nv)*.9+.1);c+=envm(reflect(-V,Nn))*F*(1.-ro*.75);return c;}
vec3 fogged(vec3 c,vec3 P){float d=length(P.xz-uCam.xz);float f=1.-exp(-pow(max(d-uFogA,0.)*uFog,1.6));return mix(c,uHor,f);}
float fogk(vec3 P){float d=length(P.xz-uCam.xz);return 1.-exp(-pow(max(d-uFogA,0.)*uFog,1.6));}
`;
/* value noise on a lattice of f x f points that repeats: row(y) mixes the two lattice rows once, then every texel of the row is one mix of two numbers.
 * The lattice is the old hash fract(sin(i * a + j * b + k * c) * s), its sines put together from one table for i and one for j. */
const table = (n, f) => { const s = new Float64Array(n * 2); for (let i = 0; i < n; i++) { s[i * 2] = Math.sin(f(i)); s[i * 2 + 1] = Math.cos(f(i)); } return s; };
function lattice(f, k) {
  const g = new Float64Array(f * f), I = table(f, i => i * 127.1), J = table(f, j => j * 311.7 + k * 74.7), L = new Float64Array(f + 1);
  for (let j = 0, o = 0; j < f; j++) { const s = J[j * 2], c = J[j * 2 + 1]; for (let i = 0; i < f; i++, o++) { const x = (I[i * 2] * c + I[i * 2 + 1] * s) * 43758.5453; g[o] = x - Math.floor(x); } }
  return { f, g, L, row(Y) { const j = Math.floor(Y), v = Y - j, b = v * v * (3 - 2 * v), p = j % f * f, q = (j + 1) % f * f; for (let i = 0; i < f; i++) L[i] = g[p + i] * (1 - b) + g[q + i] * b; L[f] = L[0]; } };
}
/* tiling noise: r soft clouds, g fine grain, b pores and scratches */
function noiseTexture() {
  const n = 512, d = new Uint8Array(n * n * 4), oct = [4, 8, 16, 32, 64, 128].map((f, o) => lattice(f, o)), fine = lattice(256, 11), dots = lattice(n, 9).g, A = lattice(64, 21), B = lattice(128, 23), S = lattice(32, 31), T = lattice(8, 33), c = new Float64Array(n), e = new Float64Array(n), a = new Float64Array(n), p = new Float64Array(n), t8 = new Float64Array(n);
  const add = (l, y, out, k) => { l.row(y * l.f / n); const m = n / l.f, L = l.L; for (let i = 0, x = 0; i < l.f; i++) { const g = L[i] * k, h = L[i + 1] * k - g; for (let j = 0; j < m; j++, x++) { const u = j / m; out[x] += g + h * (u * u * (3 - 2 * u)); } } };
  for (let y = 0, o = 0, q = 0; y < n; y++) {
    c.fill(0); e.fill(0); a.fill(0); p.fill(0); t8.fill(0); oct.forEach((l, i) => add(l, y, c, .5 / (1 << i))); add(fine, y, e, .5); add(A, y, a, 1); add(B, y, p, 1); add(T, y, t8, 1); S.row(y * .2 / 16);
    for (let x = 0; x < n; x++, o += 4, q++) {
      const X = (x + y * .13) / 16, i = X | 0, u = X - i, w = u * u * (3 - 2 * u), I = i & 31, v = Math.abs(S.L[I] * (1 - w) + S.L[I + 1] * w - .5) * 38;
      d[o] = c[x] * 255; d[o + 1] = (dots[q] * .5 + e[x]) * 255; d[o + 2] = p[x] > .86 && a[x] > .5 ? Math.min(1, (p[x] - .86) * 7) * 255 : 0; d[o + 3] = v < 1 ? (1 - v) * t8[x] * 255 : 0;
    }
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/* the place where the landing broke the paint: polar cells. r: distance to the cell border, g: cell number, b: long cracks. The graphics card
 * works it out once; the random numbers (14 rings of 16 cells: place and number; 11 cracks: angle, length, bend) come from here */
export const BREAK_R = 5;
export function breakTexture(gl) {
  const n = 640, RA = 16, h = (i, j, k) => { const x = Math.sin(i * 91.7 + j * 47.3 + k * 13.1) * 24634.6345; return x - Math.floor(x); }, P = new Float32Array(14 * RA * 4), K = [];
  for (let i = 0, o = 0; i < 14; i++) for (let j = 0; j < RA; j++, o += 4) { P[o] = .12 + .76 * h(i - 2, j, 1); P[o + 1] = .12 + .76 * h(i - 2, j, 2); P[o + 2] = h(i - 2, j, 3); }
  for (let i = 0; i < 11; i++) K.push(new THREE.Vector3((i + .7 * h(i, 3, 5)) / 11 * Math.PI * 2, .45 + .5 * h(i, 1, 7), h(i, 2, 9) * 9));
  const cells = new THREE.DataTexture(P, RA, 14, THREE.RGBAFormat, THREE.FloatType); cells.needsUpdate = true;
  const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4 });
  const q = quad(THREE, `precision highp float;uniform highp sampler2D uP;uniform vec3 uK[11];const float TAU=6.283185307;
void main(){vec2 p=gl_FragCoord.xy/${n / 2}.-1.;float r=length(p)+1e-4,th=atan(p.y,p.x)+(sin(p.x*9.+p.y*4.)*.02+sin(p.y*13.-p.x*6.)*.014)*4.;
 float u=log(r*26.+1.)*2.6,v=th/TAU*16.,i0=floor(u),j0=floor(v),f1=9.,f2=9.,id=0.;vec2 f=vec2(u-i0,v-j0),w=vec2(r*.385*1.02,r*TAU/16.);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec4 c=texelFetch(uP,ivec2((int(j0)+j)&15,int(i0)+i+2),0);float d=length((vec2(i,j)+c.xy-f)*w);if(d<f1){f2=f1;f1=d;id=c.z;}else if(d<f2)f2=d;}
 float k=0.;for(int i=0;i<11;i++){vec3 c=uK[i];if(r>=c.y)continue;float a=th-c.x-(.22*sin(r*9.+c.z)+.1*sin(r*23.+c.z*2.)+.05*sin(r*61.+c.z));a-=TAU*floor(a/TAU+.5);k=max(k,1.-abs(a)*r/(.011*(1.-r/c.y)));}
 gl_FragColor=vec4(floor(clamp(vec3((f2-f1)*12.,id,k),0.,1.)*255.)/255.,1.);}`, { uP: { value: cells }, uK: { value: K } });
  q.render(gl, rt); gl.setRenderTarget(null); cells.dispose(); return rt.texture;
}
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), U = v => ({ value: v });

/** stands for a thing that this page never shows */
export const NONE = { begin() { }, add() { }, end() { } }; NONE.k = NONE;

export class World {
  /** need(n, ...): is scene n ever seen in this page? What is not needed becomes NONE */
  constructor(canvas, need = () => true) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false }); r.autoClear = false; r.info.autoReset = true; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true; this.cam = new THREE.PerspectiveCamera(35, 16 / 9, .05, 400); this.sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 80);
    const SN = 2048; this.shRT = new THREE.WebGLRenderTarget(SN, SN, { depthBuffer: true, generateMipmaps: false, format: THREE.RedFormat, type: THREE.UnsignedByteType }); const dt = this.shRT.depthTexture = new THREE.DepthTexture(SN, SN, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.rt.depthTexture.minFilter = this.rt.depthTexture.magFilter = THREE.NearestFilter;
    this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RedFormat });
    const no = noiseTexture(); this.film = bake();
    const G = this.G = { uSM: U(new THREE.Matrix4()), uSh: U(dt), uL: U(V3(0, 1, 0)), uKey: U(V3(1, 1, 1)), uSky: U(V3()), uGnd: U(V3()), uHor: U(V3()), uTop: U(V3()), uCam: U(V3()), uShR: U(.0015), uFog: U(.03), uFogA: U(12), uNo: U(no), uPose: U(this.film.tex), uAcc: U(PAL.orange.clone()), uDark: U(PAL.oil.clone().multiplyScalar(.6)), uTime: U(0) };
    // sky
    this.sky = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new THREE.ShaderMaterial({ uniforms: { ...G, uInv: U(new THREE.Matrix4()) }, depthTest: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, vertexShader: 'varying vec3 vD;uniform mat4 uInv;uniform vec3 uCam;void main(){vec4 q=uInv*vec4(position.xy,1.,1.);vD=q.xyz/q.w-uCam;gl_Position=vec4(position.xy,.9999999,1.);}', fragmentShader: `varying vec3 vD;uniform vec3 uHor,uTop;void main(){float y=normalize(vD).y;gl_FragColor=vec4(mix(uHor,uTop,smoothstep(.0,.62,y)),1.);}` })); this.sky.frustumCulled = false; this.sky.renderOrder = 3; this.scene.add(this.sky);
    // floor
    const fl = this.F = { uA: U(PAL.orange.clone()), uB: U(PAL.conc.clone()), uKA: U(0), uKB: U(1), uFC: U(new THREE.Vector2()), uFR: U(-99), uFW: U(.5), uGrid: U(.5), uGridC: U(PAL.chalk.clone()), uBr: U(need(1) ? breakTexture(this.r) : null), uBk: U(0), uCk: U(0), uC1: U(new THREE.Vector4(0,0,-9,-9)), uC2: U(new THREE.Vector4(0,0,-9,-9)), uPx: U(1), uBC: U(new THREE.Vector2()), uGA: U(0) };
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...G, ...fl }, vertexShader: 'varying vec3 vP;void main(){vec4 q=modelMatrix*vec4(position,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: COMMON + `varying vec3 vP;
uniform vec3 uA,uB,uGridC;uniform float uKA,uKB,uFR,uFW,uGrid,uBk,uCk,uGA;uniform vec2 uFC,uBC;uniform sampler2D uBr;uniform vec4 uC1,uC2;uniform float uPx;
float rc(vec4 r){vec2 q=vec2(gl_FragCoord.x,uPx*720.-gl_FragCoord.y)/uPx;vec2 d=max(r.xy-q,q-r.zw);return smoothstep(0.,60.,max(d.x,d.y));}
float paint(vec2 p){vec2 q=(p-uBC)/${BREAK_R.toFixed(1)};float r=length(q);if(r>.98||uBk<=0.)return 1.;float g=texture2D(uBr,q*.5+.5).g;float lim=mix(1.3,-.35,smoothstep(.12,.80,r))*uBk*mix(.18,1.,smoothstep(-1.7,-.6,p.y-uBC.y));return step(lim,g);}
vec3 conc(vec2 p,vec3 base,out float bump){vec4 a=texture2D(uNo,p*.11),b=texture2D(uNo,p*.47+.3),c=texture2D(uNo,p*2.1);bump=c.b*.6+(c.g-.5)*.25;float v=.74+.36*a.r+.22*(b.r-.5)+.10*(c.g-.5)-.28*c.b-.10*b.a;return base*v;}
vec3 coat(vec2 p,vec3 base){vec4 a=texture2D(uNo,p*.13+.2),c=texture2D(uNo,p*1.3);float v=.93+.12*a.r+.05*(c.g-.5)-.05*c.a;return base*v;}
vec3 surf(vec2 p,vec3 base,float k,inout float bump){if(k<=0.)return coat(p,base);vec3 c=base*conc(p,vec3(1.),bump);return k>=1.?c:mix(coat(p,base),c,k);}
void main(){vec2 p=vP.xz;vec3 V=normalize(uCam-vP),Nn=vec3(0,1,0);float bump=0.,n=0.,fr=uFR>500.?1.:0.;bool both=uFR>-50.&&uFR<500.;
 if(both){n=texture2D(uNo,p*.09).r-.5+.35*(texture2D(uNo,p*.6).r-.5);fr=smoothstep(-.5,.5,(uFR-length(p-uFC)+n*uFW*6.)/fwidth(length(p-uFC)));}
 vec3 alb=both?mix(surf(p,uA,uKA,bump),surf(p,uB,uKB,bump),fr):uFR>500.?surf(p,uB,uKB,bump):surf(p,uA,uKA,bump);float ro=mix(mix(.42,.8,uKA),mix(.42,.8,uKB),fr);
 float edge=both?smoothstep(.5,0.,abs(uFR-length(p-uFC)+n*uFW*6.)):0.;
 vec2 g=abs(fract(p-.5)-.5),w=fwidth(p);vec2 l=smoothstep(w*1.2+.006,w*.2+.002,g);float gl=max(l.x,l.y);gl*=clamp(.022/max(w.x,w.y),0.,1.)*uGrid;
 if(gl>.002){float ch=smoothstep(.28,.62,texture2D(uNo,p*1.7).g*.6+texture2D(uNo,p*.8).r*.5);alb=mix(alb,uGridC,gl*ch*rc(uC1)*rc(uC2));}
 float sh=shadow(vP,Nn);float rel=1.;
 if(uCk>0.){vec2 q=(p-uBC)/${BREAK_R.toFixed(1)};float r=length(q);if(r<1.){vec4 t=texture2D(uBr,q*.5+.5);float h=paint(p);vec2 lo=uL.xz*.028;float h1=paint(p+lo);
   vec3 cn=conc(p*1.7+3.,${'vec3(.503,.468,.413)'},bump);float inn=smoothstep(uCk,uCk*.8,r);alb=mix(cn*(.86+.2*t.g),alb,h);ro=mix(.85,ro,h);if(h<.5&&h1>.5)rel*=.38;if(h>.5&&h1<.5)rel*=1.35;
   float ln=(1.-smoothstep(.0,.055,t.r))*inn*smoothstep(1.,.35,r)*step(t.g,.35+1.1*uBk*smoothstep(1.,.1,r));rel*=1.-.7*ln*mix(.5,1.,h)*mix(.25,1.,smoothstep(-2.1,-.9,p.y-uBC.y));float ck=smoothstep(.15,.7,t.b)*inn*smoothstep(-2.1,-.9,p.y-uBC.y);alb=mix(alb,vec3(.018,.012,.01),ck*.92);}}
 if(bump!=0.)Nn=normalize(vec3(0.,1.,0.)+vec3(bump*.10*(texture2D(uNo,p*2.1+.01).g-.5),0.,bump*.1*(texture2D(uNo,p*2.1+.37).g-.5)));
 vec3 c=lit(vP,Nn,V,alb*rel,ro+.25,.012,sh)*(1.-edge*.25);
 float k=fogk(vP);gl_FragColor=vec4(mix(c,uHor,k),mix(mix(.50,1.,sh),1.,max(k,smoothstep(19.,26.,length(vP.xz-uCam.xz)))));}` })); this.floor.renderOrder = 2; this.scene.add(this.floor);
    // bodies
    const bodyV = `attribute vec2 aPM;attribute vec4 iA,iB,iC;uniform sampler2D uPose;
void body(out vec3 P,out vec3 Nn){int row=int(floor(iB.x)),p=int(aPM.x+.5)*3;float u=fract(iB.x);vec4 a=mix(texelFetch(uPose,ivec2(p,row),0),texelFetch(uPose,ivec2(p,row+1),0),u),b=mix(texelFetch(uPose,ivec2(p+1,row),0),texelFetch(uPose,ivec2(p+1,row+1),0),u),c=mix(texelFetch(uPose,ivec2(p+2,row),0),texelFetch(uPose,ivec2(p+2,row+1),0),u);
 vec3 q=position;float th=iB.z;int pt=int(aPM.x+.5);if(pt!=4)q.xz*=th;else q*=mix(1.,th,.35);if(iC.w>.5&&iC.w<1.5&&(pt<5||pt>7))q*=0.;
 vec3 s=vec3(dot(a,vec4(q,1.)),dot(b,vec4(q,1.)),dot(c,vec4(q,1.)));vec3 m=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));float cy=cos(iA.w),sy=sin(iA.w);s*=iB.y;P=vec3(cy*s.x+sy*s.z,s.y,-sy*s.x+cy*s.z)+iA.xyz;Nn=vec3(cy*m.x+sy*m.z,m.y,-sy*m.x+cy*m.z);}`;
    const bodyU = { ...G }, bm = new THREE.ShaderMaterial({ uniforms: bodyU, vertexShader: bodyV + 'varying vec3 vP,vN,vL;varying vec4 vC;varying float vA;void main(){vec3 P,Nn;body(P,Nn);vP=P;vN=Nn;vL=position+aPM.x*.37;vC=vec4(iC.rgb,aPM.y);vA=iB.w;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
      fragmentShader: COMMON + `varying vec3 vP,vN,vL;varying vec4 vC;varying float vA;uniform vec3 uAcc,uDark;
void main(){if(vA<.999&&ign(floor(gl_FragCoord.xy*.5))>=vA)discard;vec3 Nn=normalize(vN),V=normalize(uCam-vP);float m=floor(vC.a+.5);vec4 t=texture2D(uNo,vL.xy*1.1+vL.z);vec3 alb;float ro,f0;
 if(m<.5){alb=vC.rgb*(.90+.2*t.r);ro=.42+.2*t.g;f0=.045;alb*=1.-.22*t.a;}else if(m<1.5){alb=uDark;ro=.5;f0=.05;}else if(m<2.5){alb=uAcc;ro=.38;f0=.05;}else{alb=vec3(.006);ro=.12;f0=.09;}
 float sh=shadow(vP,Nn);vec3 c=lit(vP,Nn,V,alb,ro,f0,sh);float nl=max(dot(Nn,uL),0.);float tone=(m<.5?1.:m<1.5?.42:m<2.5?.72:.16)*(.34+.66*nl*sh+.12*Nn.y);gl_FragColor=vec4(fogged(c,vP),clamp(tone,0.,1.));}` });
    const bd = new THREE.ShaderMaterial({ uniforms: bodyU, vertexShader: bodyV + 'varying float vA;void main(){vec3 P,Nn;body(P,Nn);vA=iB.w;gl_Position=iC.w>1.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}', fragmentShader: 'varying float vA;void main(){if(vA<.999&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=vA)discard;gl_FragColor=vec4(1.);}', side: THREE.DoubleSide });
    this.bodyMats = [bm, bd]; this.casters = [];
    const mk = (geo, max, geoS) => { const s = {}; for (const k of ['iA', 'iB', 'iC']) { s[k] = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); s[k].setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, s[k]); if (geoS) geoS.setAttribute(k, s[k]); } geo.instanceCount = 0; if (geoS) geoS.instanceCount = 0; const m = new THREE.Mesh(geo, bm); m.frustumCulled = false; this.scene.add(m); this.casters.push([m, bm, bd, geo, geoS || geo]);
      const o = { mesh: m, n: 0, max, begin() { o.n = 0; }, add(x, y, z, yaw, row, sc, th, al, c, flag = 0) { if (o.n >= max || al <= .004) return; const i = o.n++ * 4, A = s.iA.array, B = s.iB.array, C = s.iC.array; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = yaw; B[i] = row; B[i + 1] = sc; B[i + 2] = th; B[i + 3] = al; C[i] = c.x; C[i + 1] = c.y; C[i + 2] = c.z; C[i + 3] = flag; }, end() { geo.instanceCount = o.n; if (geoS) geoS.instanceCount = o.n; m.visible = o.n > 0; if (o.n) for (const k in s) { s[k].clearUpdateRanges(); s[k].addUpdateRange(0, o.n * 4); s[k].needsUpdate = true; } } }; return o; };
    const made = {}, bot = level => { const b = made[level] || (made[level] = robotGeometry(level)), g = new THREE.InstancedBufferGeometry(); g.index = b.index; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); return g; }; // the same body for several rows of instances
    this.hero = mk(bot(2), 4, bot(1)); this.ghost = mk(bot(1), 200, bot(0)); this.layer = need(1) ? mk(bot(.5), 420, bot(-.5)) : NONE; this.crowd = need(5) ? mk(bot(0), 700, bot(-1)) : NONE; this.far = need(5) ? mk(bot(-.5), 900, bot(-1)) : NONE; this.man = need(9) ? mk(humanGeometry(), 1) : NONE; this.bot = need(9) ? mk(botShadow(), 1) : NONE;
    // passes
    this.aoQ = quad(THREE, `uniform sampler2D d;uniform vec4 pr;uniform vec2 px;uniform float uRad,uZm;vec2 sn(vec2 u){return (floor(u/px)+.5)*px;}float zl(vec2 u){float z=texture2D(d,u).r*2.-1.;return pr.w/(z+pr.z);}
void main(){vec2 uu=sn(vUv);float z=zl(uu);if(z>uZm){gl_FragColor=vec4(1.);return;}vec2 sc=vec2(pr.x,pr.y);vec3 P=vec3((uu*2.-1.)/sc*z,z);vec3 dx=dFdx(P),dy=dFdy(P);
 float zl1=zl(uu-vec2(px.x,0.)),zr=zl(uu+vec2(px.x,0.)),zd=zl(uu-vec2(0.,px.y)),zu=zl(uu+vec2(0.,px.y));
 vec3 a=abs(zl1-z)<abs(zr-z)?P-vec3(((uu-vec2(px.x,0.))*2.-1.)/sc*zl1,zl1):vec3(((uu+vec2(px.x,0.))*2.-1.)/sc*zr,zr)-P,b=abs(zd-z)<abs(zu-z)?P-vec3(((uu-vec2(0.,px.y))*2.-1.)/sc*zd,zd):vec3(((uu+vec2(0.,px.y))*2.-1.)/sc*zu,zu)-P;
 vec3 n=normalize(cross(a,b));if(n.z>0.)n=-n;float R=uRad,s=0.;vec2 rr=clamp(R/z*sc*.5,px*2.,vec2(.14,.25));vec2 ip=mod(floor(gl_FragCoord.xy),4.);float an=(ip.x*4.+ip.y+mod(ip.x*3.+ip.y*2.,5.))*.3927;
 for(int i=0;i<9;i++){float f=(float(i)+.6)/9.;vec2 o=vec2(cos(an+float(i)*2.4),sin(an+float(i)*2.4))*rr*f;vec2 q=sn(vUv+o);vec2 cq=clamp(q,px,1.-px);if(cq!=q)continue;float zz=zl(q);vec3 v=vec3((q*2.-1.)/sc*zz,zz)-P;float l2=dot(v,v);s+=max(dot(v,n)/sqrt(l2+1e-5)-.12-z*z*4.5e-3/(pr.y*pr.y),0.)*smoothstep(R*R*2.,R*R*.2,l2);}
 gl_FragColor=vec4(clamp(1.-s/9.*2.6,0.,1.));}`, { d: U(this.rt.depthTexture), pr: U(new THREE.Vector4()), px: U(new THREE.Vector2()), uRad: U(.35), uZm: U(45) });
    this.outQ = quad(THREE, `uniform sampler2D c,a,d,uNo;uniform vec2 px,ap;uniform vec4 pr;uniform float uT,uExp,uPen,uVig,uFlash,uAO,uSat;uniform vec3 uTint;${GLSL.dither}
float zl(vec2 u){float z=texture2D(d,u).r*2.-1.;return pr.w/(z+pr.z);}
float stripe(float x,float w){float f=abs(fract(x)-.5);float aw=fwidth(x);return smoothstep(w+aw,w-aw*.5,f);}
vec3 toS(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 tone(vec3 x){vec3 y=max(x-.72,0.);return min(x,vec3(.72))+.28*(1.-exp(-y/.28*.8));}
void main(){vec2 fc=gl_FragCoord.xy;vec4 w4=texture2D(c,vUv);vec3 w=w4.rgb*uExp;float o=0.;o+=texture2D(a,vUv+ap*vec2(-1.,-1.)).r+texture2D(a,vUv+ap*vec2(1.,-1.)).r+texture2D(a,vUv+ap*vec2(-1.,1.)).r+texture2D(a,vUv+ap).r;o*=.25;o=mix(1.,o,uAO);
 vec2 vv=vUv-.5;vec3 col=w*mix(vec3(o*o*.6+o*.4),vec3(o),.35)*mix(vec3(1.),vec3(1.,.93,.88),1.-o);col*=1.-uVig*dot(vv,vv)*1.5;col=tone(col);
 col=toS(col);
 if(uPen>-1.){float bt=floor(uT*8.);float wob=(texture2D(uNo,vec2(vUv.y*.55+bt*.137,.3+bt*.071)).r-.5)*.09+(texture2D(uNo,vec2(vUv.y*3.+bt*.31,.7)).r-.5)*.02;float e=(uPen+wob-vUv.x);if(e>-.02){
  vec2 j=vec2(texture2D(uNo,vUv*1.4+bt*.23).r,texture2D(uNo,vUv*1.4+.5+bt*.23).r)*px*5.-px*2.5;vec2 u=vUv+j;vec2 q=px*1.15;float z=zl(u),z1=zl(u+vec2(q.x,0.)),z2=zl(u-vec2(q.x,0.)),z3=zl(u+vec2(0.,q.y)),z4=zl(u-vec2(0.,q.y));float lap=(abs(z1+z2-2.*z)+abs(z3+z4-2.*z))/z;float ed=smoothstep(.010,.045,lap)*.9*step(max(max(z1,z2),max(z3,z4)),60.);
  vec2 q2=px*2.6;float s=texture2D(c,u).a,sx=texture2D(c,u+vec2(q2.x,0.)).a-texture2D(c,u-vec2(q2.x,0.)).a,sy=texture2D(c,u+vec2(0.,q2.y)).a-texture2D(c,u-vec2(0.,q2.y)).a;ed=max(ed,smoothstep(.30,.75,length(vec2(sx,sy)))*.45);
  s*=mix(.72,1.,o);float asp=px.y/px.x;vec2 g=vec2(vUv.x*asp,vUv.y);float gr=texture2D(uNo,g*2.6).g,pg=texture2D(uNo,g*1.7).r;vec2 sg=g+(pg-.5)*.012;
  float h=0.;h=max(h,smoothstep(.86,.70,s)*stripe((sg.x+.72*sg.y)*92.,.17)*.62);h=max(h,smoothstep(.62,.44,s)*stripe((sg.x-.95*sg.y)*84.,.20)*.72);h=max(h,smoothstep(.40,.2,s)*stripe((sg.x*.2+sg.y)*110.,.27)*.85);
  float ink=max(ed*.95,h)*(.55+.75*smoothstep(.25,.62,gr));vec3 pap=vec3(.955,.93,.875)*(.955+.075*pg)-.03*(gr-.5);
  vec2 mg=abs(fract(g*18.)-.5);float ml=smoothstep(.035,.0,min(.5-mg.x,.5-mg.y));pap=mix(pap,vec3(.80,.52,.38),ml*.16);
  vec3 pc=mix(pap,vec3(.145,.13,.125),clamp(ink,0.,1.));float m=smoothstep(-.0012,.0012,e+(gr-.5)*.010);float rim=smoothstep(.012,.0,abs(e))*.5;col=mix(col*(1.-.5*smoothstep(-.02,.0,e)*(1.-m)),pc,m);}}
 col+=uFlash;float gn=texture2D(uNo,fc/512.+fract(floor(uT*12.)*vec2(.371,.713))).g-.5;col+=gn*.035;gl_FragColor=vec4(dither(col,fc),1.);}`, { c: U(this.rt.texture), a: U(this.ao.texture), d: U(this.rt.depthTexture), uNo: U(no), px: U(new THREE.Vector2()), ap: U(new THREE.Vector2()), pr: U(new THREE.Vector4()), uT: U(0), uExp: U(1), uPen: U(-9), uVig: U(.25), uFlash: U(0), uAO: U(1), uSat: U(1), uTint: U(V3(1, 1, 1)) });
    this.lk = { t: V3() };
  }
  /** instanced solid thing. o: { rough, spec, max, cast, side } ; returns { set(i, matrix, color, alpha), count } */
  solid(geo, max = 1, o = {}) {
    const g = geo.clone(), C = new THREE.InstancedBufferAttribute(new Float32Array(max * 4).fill(1), 4), u = { ...this.G, uRo: U(o.rough ?? .5), uF0: U(o.spec ?? .045), uKo: U(o.concrete ?? 0), uMap: U(o.map || null), uLit: U(o.lit ?? 1), uTone: U(o.tone ?? 1) };
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); g.setAttribute('iCol', C); const gs = o.shadow || null; if (gs) gs.setAttribute('iCol', C);
    u.uC1 = this.F.uC1; u.uC2 = this.F.uC2; u.uPx = this.F.uPx; const def = { USE_MAPA: o.map ? 1 : 0, CONC: o.concrete ? 1 : 0, EXTRA: o.frag ? 1 : 0 };
    const m = new THREE.ShaderMaterial({ defines: def, uniforms: Object.assign(u, o.uniforms || {}), side: o.side ?? (o.map ? THREE.DoubleSide : THREE.FrontSide), transparent: !!o.map, depthWrite: !o.map, polygonOffset: !!o.map, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexColors: false,
      vertexShader: 'attribute vec4 iCol;attribute vec3 color;varying vec3 vP,vN,vL;varying vec4 vC;varying vec2 vU;void main(){vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);vP=q.xyz;vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;vL=position;vC=vec4(iCol.rgb*color,iCol.a);vU=uv;gl_Position=iCol.a<0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*q;}',
      fragmentShader: COMMON + `varying vec3 vP,vN,vL;varying vec4 vC;varying vec2 vU;uniform float uRo,uF0,uKo,uLit,uTone;uniform sampler2D uMap;${o.head || ''}
void main(){vec3 Nn=normalize(vN);
#if !USE_MAPA
 if(!gl_FrontFacing)Nn=-Nn;
#endif
 vec3 V=normalize(uCam-vP);vec3 alb=vC.rgb;float al=vC.a,ro=uRo,f0=uF0;vec3 an=abs(Nn);vec2 tp=an.y>.6?vP.xz:an.x>.6?vP.zy:vP.xy;
#if USE_MAPA
 vec4 mp=texture2D(uMap,vU);al*=mp.a;alb*=mp.rgb;if(al<.004)discard;
#else
 if(al<.999&&ign(floor(gl_FragCoord.xy*.5))>=al)discard;
#endif
#if CONC
 vec4 a=texture2D(uNo,tp*.13),b=texture2D(uNo,tp*.53+.3),c1=texture2D(uNo,tp*2.3);alb*=.74+.36*a.r+.2*(b.r-.5)+.1*(c1.g-.5)-.26*c1.b-.1*b.a;
#else
 vec4 t=texture2D(uNo,tp*.7);alb*=.92+.14*t.r;ro+=.1*(t.g-.5);
#endif
 vec3 emi=vec3(0.);float sh=shadow(vP,Nn);
#if EXTRA
 ${o.frag || ''}
#endif
 vec3 c=mix(alb,lit(vP,Nn,V,alb,ro,f0,sh),uLit)+emi;gl_FragColor=vec4(fogged(c,vP),
#if USE_MAPA
 al
#else
 clamp(uTone*(.4+.6*max(dot(Nn,uL),0.)*sh+.1*Nn.y),0.,1.)
#endif
 );}` });
    const d = new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 iCol;varying float vA;void main(){vA=abs(iCol.a);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying float vA;void main(){if(vA<.5)discard;gl_FragColor=vec4(1.);}', side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(g, m, max); im.frustumCulled = false; im.count = 0; im.visible = false; if (o.order) im.renderOrder = o.order; if (o.map) im.renderOrder = o.order ?? 5; this.scene.add(im); if (o.cast !== false && !o.map) this.casters.push(gs ? [im, m, d, g, gs] : [im, m, d]); else im.layers.set(1);
    const T = { mesh: im, mat: m, u, n: 0, max, begin() { T.n = 0; }, add(mat4, c, al = 1) { if (T.n >= max || (al <= .004 && al > -.5)) return; const i = T.n++; mat4.toArray(im.instanceMatrix.array, i * 16); const k = i * 4; C.array[k] = c.x; C.array[k + 1] = c.y; C.array[k + 2] = c.z; C.array[k + 3] = al; }, end() { im.count = T.n; im.visible = T.n > 0; if (T.n) { im.instanceMatrix.needsUpdate = true; C.needsUpdate = true; } } }; return T;
  }
  resize(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); if (this.w === w) return; this.w = w; this.h = h; this.F.uPx.value = w / 1280; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.rt.setSize(w, h); this.ao.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  /** q: camera { eye, at, fov, roll }, sun { dir, key, c:[x,y,z], s, soft }, colours, floor, post */
  render(q) {
    const { r, G, F, cam, sun } = this, set = (u, v) => u.value.copy(v);
    cam.fov = q.fov; cam.position.set(...q.eye); cam.up.set(0, 1, 0); if (q.up) cam.up.set(...q.up); this.lk.t.set(...q.at); cam.lookAt(this.lk.t); if (q.roll) cam.rotateZ(q.roll); const dist = cam.position.distanceTo(this.lk.t); cam.near = q.near ?? Math.max(.01, Math.min(.6, dist * .05)); cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); if (q.shift) { cam.projectionMatrix.elements[8] = q.shift[0]; cam.projectionMatrix.elements[9] = q.shift[1]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
    G.uL.value.set(...q.sun).normalize(); set(G.uKey, q.key); set(G.uSky, q.sky); set(G.uGnd, q.gnd); set(G.uHor, q.hor); set(G.uTop, q.top); G.uCam.value.copy(cam.position); G.uFog.value = q.fog; G.uFogA.value = q.fogA; G.uTime.value = q.time; set(G.uAcc, q.acc || PAL.orange); if (q.dark) set(G.uDark, q.dark);
    const s = q.sh.s; sun.left = -s; sun.right = s; sun.top = s; sun.bottom = -s; sun.near = 0; sun.far = 90; const c = q.sh.c; sun.position.set(c[0] + G.uL.value.x * 45, c[1] + G.uL.value.y * 45, c[2] + G.uL.value.z * 45); sun.up.set(0, Math.abs(G.uL.value.y) > .97 ? 0 : 1, Math.abs(G.uL.value.y) > .97 ? 1 : 0); this.lk.t.set(...c); sun.lookAt(this.lk.t); sun.updateProjectionMatrix(); sun.updateMatrixWorld(true); G.uSM.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse); G.uShR.value = (q.sh.soft ?? .03) / s;
    // shadow
    this.floor.visible = this.sky.visible = false; const hid = this.scene.children.filter(m => m.isMesh && m.visible && m.layers.mask !== 1); hid.forEach(m => m.visible = false); this.casters.forEach(([m, , d, , gs]) => { m.material = d; if (gs) m.geometry = gs; });
    r.setRenderTarget(this.shRT); r.clear(true, true, false); r.render(this.scene, sun); this.casters.forEach(([m, a, , go]) => { m.material = a; if (go) m.geometry = go; }); hid.forEach(m => m.visible = true); this.floor.visible = q.floor !== false; this.sky.visible = true; const only = (q.shadowOnly || []).filter(m => m.visible); only.forEach(m => m.visible = false);
    // picture
    this.sky.material.uniforms.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); cam.layers.enable(1);
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(true, true, false); r.render(this.scene, cam); only.forEach(m => m.visible = true);
    const P = cam.projectionMatrix.elements, a = this.aoQ.mat.uniforms, o = this.outQ.mat.uniforms; a.pr.value.set(P[0], P[5], P[10], -P[14] * -1); a.pr.value.w = P[14]; a.px.value.set(1 / this.w, 1 / this.h); a.uRad.value = q.aoR ?? .35; a.uZm.value = Math.max(45, dist * 1.6);
    r.setRenderTarget(this.ao); r.render(this.aoQ.scene, this.aoQ.camera);
    o.pr.value.copy(a.pr.value); o.px.value.set(1 / this.w, 1 / this.h); o.ap.value.set(1 / this.ao.width, 1 / this.ao.height); o.uT.value = q.time; o.uExp.value = q.exp ?? 1; o.uPen.value = q.pen ?? -9; o.uVig.value = q.vig ?? .3; o.uFlash.value = q.flash ?? 0; o.uAO.value = q.ao ?? 1;
    r.setRenderTarget(null); r.render(this.outQ.scene, this.outQ.camera);
  }
  /** picture position (1280 x 720) of a world point, after render or setCam */
  project(v, out = {}) { const p = this.lk.t.set(v[0], v[1], v[2]).project(this.cam); out.x = (p.x + 1) * 640; out.y = (1 - p.y) * 360; out.z = p.z; return out; }
}
