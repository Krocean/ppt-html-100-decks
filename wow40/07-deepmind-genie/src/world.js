/* world.js : the engine of the diorama. A pool of hexagonal columns whose height is worked out once per tile in a small float picture ("state"),
 * toys that stand on those tiles, big letters, one sun with a shadow picture, and a lens with a shallow field. */
import * as THREE from 'three';
import { seeded, hash } from './stage.js';
import { TOYS } from './geo.js';
export const DX = 1.04, DZ = .9, COLS = 128, ROWS = 1024, S0 = -36, PW = 124, PH = 128;
export const tileX = (c, r) => (c - 64 + .5 * (r & 1)) * DX, tileS = r => r * DZ + S0;
export const tileOf = (x, s) => { const r = Math.round((s - S0) / DZ); return [Math.round(x / DX + 64 - .5 * (r & 1)), r]; };
const lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
/* tile kinds : top colour, second top colour, side colour */
export const KIND = { sea: 0, grass: 1, sand: 2, rock: 3, path: 4, wheat: 5, wood: 6, coral: 7, road: 8, cream: 9, line: 10, deep: 11, moss: 12, mint: 13 };
const KINDS = [['#1693A3', '#23A9B4', '#0F7C8B'], ['#74C264', '#A5D75F', '#DDB076'], ['#FFE2A6', '#FFF0C9', '#E2B273'], ['#EAD3AE', '#FFF3DF', '#CFA77C'], ['#FFD98A', '#FFEDBE', '#D9A05C'], ['#FFCB3D', '#FFE07A', '#E2AC5C'], ['#4FA85B', '#77BE60', '#C08E5C'], ['#FF7A59', '#FF9A7A', '#C64F35'], ['#2F6F78', '#3A7E86', '#1E525B'], ['#FFF3DF', '#FFFAEF', '#E6CDA6'], ['#FFF3DF', '#FFFFFF', '#C9B28E'], ['#0E6A76', '#157F89', '#0A4C57'], ['#A9D86A', '#CBE58A', '#DDB076'], ['#8ADBC4', '#B2EBD6', '#4FA69A']];
export const GLSL = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform sampler2D uNoise; uniform vec3 uSun,uSunC,uSkyC,uGndC,uFogC,uVoidC; uniform vec4 uFog; uniform float uTime; uniform vec3 uEye; uniform vec4 uBm; uniform vec3 uBmK; uniform sampler2D uInkT; uniform vec4 uInk;
#ifdef FRAG
uniform sampler2DShadow uShadow; uniform mat4 uSM; uniform float uBias;
float shade(vec3 P,vec3 N){ vec4 q=uSM*vec4(P+N*uBias,1.); vec3 s=q.xyz*.5+.5; if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.) return 1.; float z=s.z-.0009; vec2 px=vec2(1.3/2048.);
 float a=texture(uShadow,vec3(s.xy+px*vec2(-.9,-.4),z))+texture(uShadow,vec3(s.xy+px*vec2(.9,.4),z))+texture(uShadow,vec3(s.xy+px*vec2(-.4,.9),z))+texture(uShadow,vec3(s.xy+px*vec2(.4,-.9),z))+texture(uShadow,vec3(s.xy,z));
 vec2 e=smoothstep(vec2(.5),vec2(.42),abs(s.xy-.5)); return mix(1.,a/5.,e.x*e.y); }
vec3 lit(vec3 alb,vec3 N,vec3 P,float ao,float gloss,float wrap){
 float sh=shade(P,N), nl=dot(N,uSun), d=clamp((nl+wrap)/(1.+wrap),0.,1.);
 vec3 amb=mix(uGndC,uSkyC,N.y*.5+.5); vec3 c=alb*(uSunC*d*mix(1.,sh,smoothstep(-.1,.15,nl+wrap*.5))+amb*ao);
 c+=alb*alb*uSunC*.10*ao*(1.-sh*.6);                                   // light that came through the neighbours
 vec3 V=normalize(uEye-P),H=normalize(V+uSun); float nv=clamp(dot(N,V),0.,1.),f=.035+.75*pow(1.-nv,5.),p=mix(12.,320.,gloss*gloss);
 c+=uSunC*sh*pow(clamp(dot(N,H),0.,1.),p)*(p+8.)*.012*mix(.12,1.,gloss)*step(0.,nl);
 vec3 R=reflect(-V,N); c+=mix(uGndC,uSkyC,smoothstep(-.3,.6,R.y))*f*mix(.12,1.,gloss)*ao; return c; }
// the light of the lighthouse on the ground: a wedge from uBm.xy in the direction uBm.zw ; uBmK: strength in front, behind, and how dark it is where it has not been yet
vec3 lamp(vec3 c,vec3 alb,vec3 P){ if(uBmK.x+uBmK.y+uBmK.z<.002) return c; vec2 d=P.xz-uBm.xy; float a=dot(d,uBm.zw),p=d.x*uBm.w-d.y*uBm.z,w=.8+.075*abs(a),g=exp(-p*p/(w*w))*smoothstep(1.,9.,abs(a))*smoothstep(110.,30.,abs(a)); c*=1.-uBmK.z*smoothstep(-.4*w,.6*w,p); return c+(alb*2.6+.22)*vec3(1.,.86,.5)*g*(a>0.?uBmK.x:uBmK.y); }
vec3 air(vec3 c,vec3 P){ float d=length(P-uEye); float f=1.-exp(-pow(max(d-uFog.x,0.)*uFog.y,1.4)); c=mix(c,uFogC,clamp(f,0.,1.)*uFog.w); float v=smoothstep(uFog.z,uFog.z-13.,P.y); return mix(c,uVoidC,v); }
#endif`;
const STATE = /* glsl */`
uniform sampler2D uState; uniform ivec2 uOrg;
vec4 tileAt(ivec2 p){ if(p.x<0||p.y<0||p.x>=${PW}||p.y>=${PH}) return vec4(-60.,0.,0.,0.); return texelFetch(uState,p,0); }
vec2 tilePos(ivec2 t){ return vec2((float(t.x)-64.+.5*float(t.y&1))*${DX.toFixed(3)},-(float(t.y)*${DZ.toFixed(3)}+(${S0.toFixed(1)}))); }`;

/** stands for a thing of a scene that this page never shows (world.away): it takes orders and does nothing */
export const nobody = () => ({ set() { }, touch() { }, run() { }, material: { uniforms: {} } });
export class World {
  constructor(canvas) {
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
    gl.autoClear = false; gl.info.autoReset = true; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .3, 420); this.sunCam = new THREE.OrthographicCamera(-40, 40, 40, -40, 1, 260);
    // tileable noise: r fine, g soft, b streaks, a white
    const n = 256, d = new Uint8Array(n * n * 4), rnd = seeded(3);
    // k x k random numbers, smoothly joined, laid over the picture: across = where the columns of the picture meet them
    const axis = (k, f) => { const a = new Int32Array(n), b = new Int32Array(n), w = new Float64Array(n); for (let q = 0; q < n; q++) { const x = (f(q / n) * k) % k, i = Math.floor(x), u = x - i; a[q] = i % k; b[q] = (i + 1) % k; w[q] = u * u * (3 - 2 * u); } return [a, b, w]; }, id = u => u;
    const lat = (k, s, across = id) => { const a = new Float32Array(k * k), r = seeded(s), o = new Float64Array(n * n), [xa, xb, xw] = axis(k, across), [ya, yb, yw] = axis(k, id); for (let i = 0; i < a.length; i++) a[i] = r(); for (let y = 0, i = 0; y < n; y++) { const p = ya[y] * k, q = yb[y] * k, g = yw[y]; for (let x = 0; x < n; x++, i++) { const A = xa[x], B = xb[x], f = xw[x]; o[i] = (a[p + A] * (1 - f) + a[p + B] * f) * (1 - g) + (a[q + A] * (1 - f) + a[q + B] * f) * g; } } return o; };
    const [L0, L1, L2, L3] = [8, 16, 32, 64].map((k, i) => lat(k, 40 + i)), str = lat(64, 77, u => u * .125 + .1), st2 = lat(32, 78, u => u * .25 + .3);
    for (let q = 0, i = 0; q < n * n; q++, i += 4) { d[i] = 255 * (L2[q] * .55 + L3[q] * .45); d[i + 1] = 255 * (L0[q] * .55 + L1[q] * .3 + L2[q] * .15); d[i + 2] = 255 * (str[q] * .6 + st2[q] * .4); d[i + 3] = 255 * rnd(); }
    const nt = this.noise = new THREE.DataTexture(d, n, n); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.anisotropy = 4; nt.needsUpdate = true;
    this.base = new Float32Array(COLS * ROWS * 4); this.baseT = new THREE.DataTexture(this.base, COLS, ROWS, THREE.RGBAFormat, THREE.FloatType); this.baseT.magFilter = this.baseT.minFilter = THREE.NearestFilter;
    this.state = new THREE.WebGLRenderTarget(PW, PH, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    const sh = this.shadow = new THREE.WebGLRenderTarget(2048, 2048, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RedFormat, type: THREE.UnsignedByteType }); sh.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType); sh.depthTexture.compareFunction = THREE.LessEqualCompare; sh.depthTexture.magFilter = sh.depthTexture.minFilter = THREE.LinearFilter;
    const V3 = c => ({ value: new THREE.Vector3(...(c || [0, 0, 0])) }), V4s = k => ({ value: Array.from({ length: k }, () => new THREE.Vector4(0, 0, 0, 0)) });
    this.u = { uNoise: { value: nt }, uSun: V3([.5, .7, .3]), uSunC: V3([3, 2.8, 2.4]), uSkyC: V3([.5, .8, .9]), uGndC: V3([.4, .35, .25]), uFogC: V3(), uVoidC: V3(), uFog: { value: new THREE.Vector4(60, .01, -3, 1) }, uTime: { value: 0 }, uEye: V3(), uBm: { value: new THREE.Vector4(0, 0, 1, 0) }, uBmK: V3(), uInkT: { value: null }, uInk: { value: new THREE.Vector4(0, 0, 0, 0) }, uShadow: { value: sh.depthTexture }, uSM: { value: new THREE.Matrix4() }, uBias: { value: .07 }, uState: { value: this.state.texture }, uOrg: { value: [0, 0] },
      uBase: { value: this.baseT }, uBlob: V4s(5), uRip: V4s(10), uMnd: V4s(12), uOver: { value: 1 }, uTitle: { value: 0 }, uA: V4s(4), uRoot: { value: 1 }, uGrp: V4s(10), uPal: { value: KINDS.flatMap(k => k.map(c => new THREE.Vector3(...lin(c)))) }, uSkyA: V3(), uSkyB: V3(), uSkyH: { value: 0 }, uInv: { value: new THREE.Matrix4() } };
    this.depthMats = new Map(); this.meshes = []; this.toys = {}; this.sprites = [];
    this._statePass(); this._tiles(); this._sky(); this._post();
  }
  mat(name, vert, frag, o = {}) {
    const u = { ...this.u, ...(o.uniforms || {}) }, defs = o.defines || {};
    const m = new THREE.ShaderMaterial({ name, uniforms: u, defines: defs, vertexShader: GLSL + STATE + vert, fragmentShader: '#define FRAG\n' + GLSL + frag, glslVersion: THREE.GLSL3, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, blending: o.blending ?? THREE.NormalBlending });
    const d = new THREE.ShaderMaterial({ name: name + '-shadow', uniforms: u, defines: { ...(o.shadowDefines || defs), DEPTH: 1 }, vertexShader: GLSL + STATE + vert, fragmentShader: 'precision mediump float;out vec4 o;void main(){o=vec4(1.);}', glslVersion: THREE.GLSL3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
    this.depthMats.set(m, d); return m;
  }
  _statePass() {
    this.sm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;precision highp int;uniform sampler2D uBase;uniform ivec2 uOrg;uniform vec4 uBlob[5],uRip[10],uMnd[12],uA[4];uniform float uTime,uOver,uTitle;out vec4 o;
void main(){ ivec2 t=ivec2(gl_FragCoord.xy)+uOrg; if(t.x<0||t.y<0||t.x>=${COLS}||t.y>=${ROWS}){o=vec4(-60.,0.,0.,0.);return;}
 vec4 B=texelFetch(uBase,t,0); vec2 P=vec2((float(t.x)-64.+.5*float(t.y&1))*${DX.toFixed(3)},-(float(t.y)*${DZ.toFixed(3)}+(${S0.toFixed(1)}))); float rnd=fract(B.y),ty=floor(B.y),h=B.x,g=B.w,sh=B.z,b=0.;
 for(int i=0;i<5;i++){vec4 q=uBlob[i]; if(q.z>0.&&(g!=90.||i==2)) b=max(b,clamp((q.z-length((P-q.xy)*(i==4?vec2(1.6,1.):vec2(1.))))/q.w+(rnd-.5)*.55,0.,1.));}
 if(ty==0.){ float w=sin(P.x*.31+uTime*.9)*sin(P.y*.27-uTime*.7)*.16+sin(P.x*.9-P.y*.7+uTime*1.7)*.05; h+=w*(1.-sh*.6); }
 if(g==1.){ sh*=uTitle; h+=sh*.12; } if(g<0.) { b=0.; }
 for(int i=0;i<12;i++){ vec4 q=uMnd[i]; if(q.w>0.){ float d=length(P-q.xy)/q.w,m=smoothstep(1.15,.35,d+(rnd-.5)*.35)*clamp(q.z,0.,9.); if(m>.12){ h=max(h,-.2+m*1.0+(rnd-.5)*.3*m); ty=m>.5?1.:2.; sh=0.; b=1.; } else sh=max(sh,smoothstep(1.7,1.,d)*min(q.z,1.)); } }
 if(g>=40.&&g<44.){ vec4 q=uA[int(g-40.)]; float k=clamp((q.x-sh)*q.y+(rnd-.5)*.5+.5,0.,1.); b*=k; sh=0.; }        // the four islands
 if(g==80.){ float k=clamp(uA[0].x*2.2-rnd*1.2,0.,1.); h-=k*k*uA[0].y; b*=1.-smoothstep(.85,1.,k)*uA[0].z; }        // the ground that fell in one day
 if(g==20.){ vec2 d=P-uA[0].xy; float l=length(d),a=dot(d/max(l,.01),uA[0].zw),k=clamp((a-.93)*14.,0.,1.); k*=smoothstep(uA[1].x,uA[1].x-7.,l+rnd*3.); if(k>.3&&l>.5){ if(a>.985||l<2.5) {ty=4.;h=.1;} } b*=smoothstep(.1,.6,k); }   // the way that follows the hand
 if(g==70.&&uA[2].x>rnd*.7+.05){ ty=0.; sh=.35; h=.02+sin(P.x*.8+uTime*1.6)*.05+sin(P.y*.9-uTime*1.2)*.04; }
 float s=b; b=clamp(b,0.,1.); float u=b-1.,bo=1.+u*u*((1.7*uOver+1.)*u+1.7*uOver); if(b>=1.) bo=1.;
 float y=mix(h-12.-rnd*8.,h,bo);
 for(int i=0;i<10;i++){vec4 q=uRip[i]; if(q.w!=0.){ float d=length(P-q.xy),f=q.z*30.-d; float e=exp(-f*f/20.)*exp(-d*.045)*q.w; y+=e*(.8+.4*rnd)*step(0.,q.z); }}
 o=vec4(y,b,ty+rnd*.99,sh); }` });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.tri = g; const m = this.stMesh = new THREE.Mesh(g, this.sm); m.frustumCulled = false; this.stScene = new THREE.Scene(); this.stScene.add(m); this.flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  _tiles() {
    // corner i at angle 30+60i ; the side i lies between corner i and i+1 and looks at neighbour i (angle 60(i+1))
    const p = [], n = [], q = [], idx = []; const R = .592, I = .5, B = .085; const ang = i => (30 + 60 * i) * Math.PI / 180;
    const v = (x, l, z, nx, ny, nz, a, b) => { p.push(x, l, z); n.push(nx, ny, nz); q.push(a, b); return p.length / 3 - 1; };
    const c = v(0, 0, 0, 0, 1, 0, -1, -1), inn = [], out = []; for (let i = 0; i < 6; i++) { const a = ang(i), x = Math.cos(a), z = -Math.sin(a); inn.push(v(x * I, 0, z * I, x * .12, 1, z * .12, (i + 5) % 6, i)); }
    for (let i = 0; i < 6; i++) { const a = ang(i), x = Math.cos(a), z = -Math.sin(a); out.push(v(x * R, 1, z * R, x * .85, .7, z * .85, (i + 5) % 6, i)); }
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; idx.push(c, inn[i], inn[j], inn[i], out[i], out[j], inn[i], out[j], inn[j]); }
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, m = (60 * (i + 1)) * Math.PI / 180, nx = Math.cos(m), nz = -Math.sin(m), a = ang(i), b = ang(j); const t0 = v(Math.cos(a) * R, 1, -Math.sin(a) * R, nx, 0, nz, i, i), t1 = v(Math.cos(b) * R, 1, -Math.sin(b) * R, nx, 0, nz, i, i), b0 = v(Math.cos(a) * R * .93, 2, -Math.sin(a) * R * .93, nx, 0, nz, i, i), b1 = v(Math.cos(b) * R * .93, 2, -Math.sin(b) * R * .93, nx, 0, nz, i, i); idx.push(t0, b0, b1, t0, b1, t1); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(q), 2)); g.setIndex(idx);
    const ij = new Float32Array(PW * PH * 2); for (let k = 0; k < PW * PH; k++) { ij[k * 2] = k % PW; ij[k * 2 + 1] = Math.floor(k / PW); } g.setAttribute('aT', new THREE.InstancedBufferAttribute(ij, 2)); g.instanceCount = PW * PH; this.tileG = g;
    const mat = this.mat('tiles', `
in vec2 aQ,aT; uniform vec3 uPal[${KINDS.length * 3}]; uniform float uRoot; out vec3 vP,vN,vC,vC2; out vec4 vA; flat out vec2 vK;
ivec2 nb(ivec2 t,int k){ int o=(t.y+uOrg.y)&1; if(k==0) return t+ivec2(o,1); if(k==1) return t+ivec2(o-1,1); if(k==2) return t+ivec2(-1,0); if(k==3) return t+ivec2(o-1,-1); if(k==4) return t+ivec2(o,-1); return t+ivec2(1,0); }
void main(){ ivec2 t=ivec2(aT); vec4 s=texelFetch(uState,t,0); if(s.y<=.001){ gl_Position=vec4(2.,2.,2.,1.); vK=vec2(0.); vA=vec4(0.); vP=vN=vC=vC2=vec3(0.); return; }
 float ty=floor(s.z),rnd=fract(s.z),pop=smoothstep(0.,.3,s.y),y=s.x; vec2 xz=tilePos(t+uOrg)+position.xz*pop; float bot=min(y,0.)-(3.5+rnd*rnd*8.)*uRoot; float yy=position.y<.5?y:position.y<1.5?y-.085:bot;
 vP=vec3(xz.x,yy,xz.y); vN=normal; float ao=1.,ny=-60.;
#ifndef DEPTH
 if(aQ.x>-.5){ vec4 a=tileAt(nb(t,int(aQ.x))); if(position.y<1.5&&aQ.x!=aQ.y){ vec4 b=tileAt(nb(t,int(aQ.y))); float m=max(a.y>.1?a.x:-60.,b.y>.1?b.x:-60.); ao=1.-.62*clamp((m-y)*.9,0.,1.); } else ny=a.y>.1?a.x:-60.; }
 int k=int(ty+.1)*3; vC=mix(uPal[k],uPal[k+1],rnd); vC2=uPal[k+2]*(.86+.24*rnd); vK=vec2(ty,rnd);
#endif
 vA=vec4(ao,ny,s.w,normal.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
in vec3 vP,vN,vC,vC2; in vec4 vA; flat in vec2 vK; out vec4 o;
void main(){ vec3 N=normalize(vN),c; float ao=vA.x,gl=.16,top=smoothstep(.3,.75,vA.w); vec4 n=texture(uNoise,vP.xz*.11+vK.y*.37),n2=texture(uNoise,vP.xz*.027);
 if(vK.x<.5){ c=vC; float s=vA.z; c=mix(c,vec3(.13,.62,.60),smoothstep(.05,.8,s+n.g*.2-.1)); c=mix(c,vec3(.006,.050,.070),clamp(-s,0.,1.)); float fo=smoothstep(.80,.99,s+(n.r-.5)*.5+.05*sin(uTime*1.3+vK.y*6.)); c=mix(c,vec3(1.,.96,.88),fo*top); gl=mix(.12,.8,top); N=normalize(mix(N,vec3(0.,1.,0.),.8*top)+vec3(n.r-.5,0.,n.g-.5)*.22*top); c=mix(vC2*1.1,c,.35+.65*top); }
 else { c=vC*(.80+.40*n.r)*(.86+.28*n2.g); if(vK.x<1.5||(vK.x>5.5&&vK.x<6.5)||vK.x>11.5) c=mix(c,vec3(.62,.80,.22),smoothstep(.6,.85,n.g)*.35);
  vec4 m=texture(uNoise,vec2((vP.x+vP.z)*.09,vP.y*.33+vK.y)); vec3 sd=vC2*(.72+.5*m.b); sd=mix(sd,sd*vec3(1.12,.92,.78),step(.55,fract(vP.y*.45+m.g*.5+vK.y*.2))); if(vK.x>12.5) sd=vC2*1.05; c=mix(sd,c,top); }
 if(vA.y>-50.) ao*=mix(.32,1.,smoothstep(-.1,1.9,vP.y-vA.y));
 vec3 col=lamp(lit(c,N,vP,ao,gl,.12),c,vP);
 if(uInk.w>.001){ vec2 I=uEye.xz+(vP.xz-uEye.xz)*(uEye.y-.62)/max(uEye.y-vP.y,.1); float s=-I.y,x=(I.x-uInk.x)/uInk.z,g=clamp(uInk.w*1.7-x*.7,0.,1.),b=s>537.2?537.8:529.4,q=b+(s-b)/max(g,.02),y=(q-uInk.y)/(uInk.z*.5); if(x>0.&&x<1.&&y>0.&&y<1.) col=mix(col,vec3(.015,.090,.032),texture(uInkT,vec2(x,y)).r); }   // the words that lie on the meadow like a shadow
 o=vec4(air(col,vP),length(vP-uEye)); }`);
    const m = this.tileM = new THREE.Mesh(g, mat); m.frustumCulled = false; this.scene.add(m); this.meshes.push(m);
  }
  /** kind: key of TOYS ; list of {x, s, y, k (scale), r (rotation), t (tint), g (group), d (delay), b (bob)} ; group: 0 stands on its tile, 9 floats at y, 1..7 rides on uGrp[g] = (height, grow) */
  toy(kind, list, o = {}) {
    if (this.away) return nobody();
    const src = this.toys[kind] || (this.toys[kind] = TOYS[kind]()); const g = new THREE.InstancedBufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    const n = o.max || list.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4), T = new Float32Array(n * 4); g.instanceCount = list.length;
    const m = new THREE.Mesh(g, this.toyMat(o.gloss ?? .3, o)); m.frustumCulled = false; m.renderOrder = -1; m.A = A; m.B = B; m.T = T;
    m.set = (i, q) => { A.set([q.x, -q.s, q.y || 0, q.k ?? 1], i * 4); B.set([q.r || 0, q.g || 0, q.d || 0, q.b || 0], i * 4); const t = q.t ? q.t.map ? q.t : lin(q.t) : [1, 1, 1]; T.set([...t, q.q ?? hash(i * 3.3 + q.x)], i * 4); };
    list.forEach((q, i) => m.set(i, q)); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iT', new THREE.InstancedBufferAttribute(T, 4));
    m.touch = () => { g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = g.attributes.iT.needsUpdate = true; }; m.cast = o.cast !== false; this.scene.add(m); this.meshes.push(m); return m;
  }
  toyMat(gloss, o) {
    const key = gloss + '|' + [!!o.cloud, !!o.swirl, !!o.local]; this._tm = this._tm || {}; if (this._tm[key]) return this._tm[key]; // (the shine is a number, not another program)
    return this._tm[key] = this.mat('toy', `
in vec3 aC; in vec4 aE,iA,iB,iT; uniform vec4 uGrp[10]; out vec3 vP,vN,vC; out vec4 vX;
vec3 roty(vec3 p,float a){ float c=cos(a),s=sin(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); }
void main(){ float g=iB.y,y=iA.z,k=1.; vec3 p=position,n=normal;
 if(g<.5||g>9.5){ int r=int(floor((-iA.y-(${S0.toFixed(1)}))/${DZ.toFixed(3)}+.5)); int c=int(floor(iA.x/${DX.toFixed(3)}+64.-.5*float(r&1)+.5)); vec4 s=tileAt(ivec2(c,r)-uOrg); y+=s.x; k=clamp((s.y-.35-iB.z*.35)*3.2,0.,1.); if(g>10.5&&g<11.5) k*=uGrp[9].y; }
 else if(g<2.5){ vec4 q=uGrp[int(g+.1)]; y+=q.x; k=clamp((q.y-iB.z)*5.,0.,1.); }
 else if(g<8.5){ vec4 q=uGrp[int(g+.1)]; y+=q.x; k=clamp(q.y*(1.+iB.z*2.)-iB.z*2.,0.,1.); }
 if(k<=0.){ gl_Position=vec4(2.,2.,2.,1.); vP=vN=vC=vec3(0.); vX=vec4(0.); return; }
 float u=k-1.,bo=k>=1.?1.:1.+u*u*(3.2*u+2.2); vec3 sc=vec3(mix(.6,1.,bo),bo,mix(.6,1.,bo))*iA.w;
 if(aE.y>.5){ float a=uTime*(1.1+iT.w)+iT.w*9.; float c=cos(a),s=sin(a); p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y); n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y); p+=vec3(0.,2.55,.13); }
 p.xz+=aE.x*vec2(sin(uTime*1.5+iA.x*.5+iA.y*.3),cos(uTime*1.2+iA.x*.4))*.55;
 if(iB.w>0.){ float a=sin(uTime*1.1+iT.w*20.)*.07*iB.w; p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy; float e=sin(uTime*.9+iT.w*13.)*.05*iB.w; p.yz=mat2(cos(e),-sin(e),sin(e),cos(e))*p.yz; }
 vN=normalize(roty(n/sc,iB.x)); vP=roty(p*sc,iB.x)+vec3(iA.x,y+(g>7.5&&g<9.5?sin(uTime*.7+iT.w*17.)*.35*iB.w:0.),iA.y);
#ifdef SWIRL
 { float hh=iB.w,a=-uTime*(3.6-2.2*hh)-iT.w*6.283,rr=(.35+pow(hh,1.35)*4.5)*mix(.86,1.12,fract(iT.w*7.7)); vec3 ctr=vec3(iA.x+sin(uTime*.7+hh*2.6)*hh*1.5,y+hh*10.4,iA.y+cos(uTime*.55+hh*2.2)*hh*1.1); float ca=cos(a*2.),sa=sin(a*2.); vec3 lp=p*sc; lp.yz=mat2(ca,-sa,sa,ca)*lp.yz; vP=roty(lp,a)+ctr+vec3(cos(a)*rr,sin(a*1.7)*.2,sin(a)*rr); vN=roty(vec3(n.x,ca*n.y+sa*n.z,-sa*n.y+ca*n.z),a); }
#endif
#ifdef FLOAT
 vP.x+=sin(uTime*.05+iT.w*30.)*2.2; vP.y+=sin(uTime*.21+iT.w*17.)*.35;
#endif
 vC=aC*iT.rgb; { float fade=g>11.5?clamp(uGrp[8].z*(1.5+iB.z)-iB.z,0.,1.):g>8.5&&g<9.5?iB.z:0.; vC=mix(vC,vec3(.80,.76,.66)*(.55+.5*dot(vC,vec3(.33))),fade); } vX=vec4(aE.z,iT.w,position.y,position.x+position.z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`, `
in vec3 vP,vN,vC; in vec4 vX; out vec4 o;
uniform float uGloss;
void main(){ vec3 N=normalize(vN); 
#ifdef LOCAL
 vec4 n=texture(uNoise,vec2(vX.w,vX.z)*.23);
#else
 vec4 n=texture(uNoise,vec2(vP.x+vP.z,vP.y)*.23+vX.y);
#endif
 vec3 c=vC*(.84+.32*n.r);
#ifdef FLOAT
 vec4 m=texture(uNoise,vec2(vP.x+vP.z*.6,vP.y+vP.z*.3)*.06); N=normalize(N+(m.rgb-.5)*.5); vec3 col=c*(uSunC*.44*clamp(dot(N,uSun)*.55+.45,0.,1.)+mix(uGndC*1.2,uSkyC*1.25,N.y*.5+.5)*.9);
#else
 vec3 col=lit(c,N,vP,mix(.62,1.,clamp(N.y*.5+.75,0.,1.)),uGloss,.22);
#endif
 col+=c*vX.x*1.4; o=vec4(air(col,vP),length(vP-uEye)); }`, { uniforms: { uGloss: { value: +gloss.toFixed(2) } }, defines: { ...(o.cloud ? { FLOAT: 1 } : {}), ...(o.swirl ? { SWIRL: 1 } : {}), ...(o.local ? { LOCAL: 1 } : {}) } });
  }
  /** a row of thick letters in one mesh. glyphs: [{geo, col}] ; mats: list of Matrix4 set by the caller ; mode 0 painted wood, 1 land (grass on top, layers on the sides) */
  letters(glyphs, o = {}) {
    let all = 0; for (const g of glyphs) all += g.geo.attributes.position.count; const n = glyphs.length, N = Math.max(n, 17), full = f => Array.from({ length: N }, (_, i) => f(glyphs[i])), p = new Float32Array(all * 3), nn = new Float32Array(all * 3), ig = new Float32Array(all), u = { uGR: { value: o.grain || 1 }, uGM: { value: full(() => new THREE.Matrix4()) }, uGC: { value: full(g => new THREE.Vector3(...(g ? lin(g.col) : [0, 0, 0]))) }, uFill: { value: full(g => g && g.fill || 0) }, uMoss: { value: 0 }, uAlpha: { value: 1 } };
    all = 0; glyphs.forEach((g, i) => { const P = g.geo.attributes.position, c = all + P.count; p.set(P.array, all * 3); nn.set(g.geo.attributes.normal.array, all * 3); ig.fill(i, all, c); all = c; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('aG', new THREE.BufferAttribute(ig, 1));
    const mat = this.mat('letters', `
in float aG; uniform mat4 uGM[${N}]; uniform vec3 uGC[${N}]; uniform float uFill[${N}]; out vec3 vP,vN,vC,vL,vM; out float vF;
void main(){ int i=int(aG+.5); mat4 m=uGM[i]; vec4 w=m*vec4(position,1.); vP=w.xyz; mat3 r=mat3(m); vN=normalize(transpose(inverse(r))*normal); vC=uGC[i]; vF=uFill[i]; vL=position; vM=normal; gl_Position=projectionMatrix*viewMatrix*w; }`, `
in vec3 vP,vN,vC,vL,vM; in float vF; uniform float uMoss,uGR; out vec4 o;
void main(){ vec3 N=normalize(vN),c=vC; float gl=.62,ao=1.;
#if MODE==2
 o=vec4(air(c*(.45+.55*step(.5,N.x)),vP),length(vP-uEye)); return;
#endif
#if MODE==1
 vec4 n=texture(uNoise,vP.xz*.16),n2=texture(uNoise,vP.xz*.045); float top=smoothstep(.55,.8,N.y); vec4 m=texture(uNoise,vec2((vP.x+vP.z)*.12,vP.y*.4)); vec3 g=vC*(.80+.34*n.r); g=mix(g,vec3(1.,.93,.55)*vC+.12,smoothstep(.5,.72,n2.g)*.45);
 vec3 sd=mix(vec3(.030,.010,.010),vec3(.17,.040,.022),smoothstep(-.4,.75,vP.y+(m.g-.5)*.5))*(.72+.42*m.b); c=mix(sd,g,top); gl=.12; ao=mix(.45,1.,smoothstep(-.6,.6,vP.y));
#else
 vec4 n=texture(uNoise,vL.xy*vec2(.9,.12)*uGR+vL.z),n1=texture(uNoise,vL.xy*.5*uGR); c*=.86+.26*n.b; c*=.94+.12*n1.g; float edge=1.-abs(vM.z); edge=smoothstep(.12,.5,edge)*smoothstep(.98,.6,edge); c=mix(c,min(c*1.25+.08,vec3(1.)),edge*.7); gl=mix(.75,.35,n1.r);
 float mo=smoothstep(.35,.75,N.y)*smoothstep(1.-uMoss*1.3,1.15-uMoss*1.3,n1.g*.7+.3*N.y); c=mix(c,mix(vec3(.17,.45,.12),vec3(.38,.66,.15),n1.r),mo); gl=mix(gl,.1,mo);
#endif
 vec3 col=lit(c,N,vP,ao*mix(.55,1.,N.y*.5+.5),gl,.1); col+=c*uSunC*vF*smoothstep(.3,-.2,dot(N,uSun))*(1.-abs(N.y)); if(vF>0.){ const vec3 Y=vec3(.2126,.7152,.0722); float q=dot(vC*(uSunC*.55+(uGndC+uSkyC)*.4),Y); col*=min(1.,q/max(dot(col,Y),.001)); }   // vF: warm light thrown back onto the side away from the sun, and no edge much brighter than the lit front
#if MODE==1
 col=lamp(col,c,vP);
#endif
 o=vec4(air(col,vP),length(vP-uEye)); }`, { uniforms: u, defines: { MODE: o.mode || 0 }, shadowDefines: {}, side: THREE.FrontSide });
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -2; m.gm = u.uGM.value; m.gc = u.uGC.value; m.moss = u.uMoss; m.n = n; m.cast = o.cast !== false; this.scene.add(m); this.meshes.push(m); return m;
  }
  /** a cone of light */
  beam(len = 34, wide = 3.4, dip = .05) {
    const g = new THREE.CylinderGeometry(wide, .22, len, 20, 1, true); g.translate(0, len / 2, 0); g.rotateZ(-Math.PI / 2 - dip); const u = { uK: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: u, vertexShader: 'out vec2 v;out vec3 n,e;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'precision highp float;in vec2 v;in vec3 n,e;uniform float uK;out vec4 o;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.6);o=vec4(vec3(1.,.86,.48)*f*pow(1.-v.y,1.7)*uK,0.);}' });
    const m = new THREE.Mesh(g, mat); m.renderOrder = 60; m.isBeam = true; m.frustumCulled = false; m.k = u.uK; this.scene.add(m); return m;
  }
  _sky() {
    this.sky = new THREE.Mesh(this.tri, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthWrite: false, depthFunc: THREE.LessEqualDepth, uniforms: this.u, vertexShader: 'uniform mat4 uInv;out vec3 vD;void main(){vec4 a=uInv*vec4(position.xy,1.,1.);vec4 b=uInv*vec4(position.xy,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `precision highp float;in vec3 vD;uniform vec3 uSkyA,uSkyB,uVoidC,uSun,uSunC;uniform sampler2D uNoise;uniform float uTime,uSkyH;out vec4 o;
void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z);vec4 n=texture(uNoise,vec2(a*.35,d.y*.8)),m=texture(uNoise,vec2(a*.12+.3,d.y*.35));float y=d.y-uSkyH+(m.g-.5)*.05;vec3 c=mix(uSkyB,uSkyA,smoothstep(.0,.62,y));c=mix(c,uVoidC,smoothstep(.02,-.38,y));c*=1.+(n.b-.5)*.05+(n.r-.5)*.03;
float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,12.)*.035+pow(s,260.)*.25);o=vec4(c,600.);}` })); this.sky.frustumCulled = false; this.sky.renderOrder = 50; this.scene.add(this.sky);
  }
  _post() {
    const T = THREE.HalfFloatType, rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: T, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.dots = {}; this.main = rt({ depthBuffer: true, samples: 4 }); this.h1 = rt(); this.h2 = rt(); this.pu = { uDof: { value: new THREE.Vector4(50, 0, 0, 0) }, uT: { value: null }, uB: { value: null }, uPx: { value: new THREE.Vector2() }, uDir: { value: new THREE.Vector2() }, uLook: { value: new THREE.Vector4(1, 0, 0, 0) }, uPix: { value: new THREE.Vector4(0, 0, 0, 0) }, uTint: { value: new THREE.Vector4(1, .95, .87, 0) }, uTime: this.u.uTime, uRes: { value: new THREE.Vector2(1280, 720) }, uPalP: { value: ['#0C3C45', '#0F5E68', '#1FA6AE', '#35C6C8', '#8ADBC4', '#2F8455', '#7CC36A', '#C5E27A', '#C64F35', '#FF7A59', '#FFB59A', '#D9A05C', '#FFD54A', '#FFE99A', '#FFF3DF', '#FFFFFF'].map(c => new THREE.Vector3(...new THREE.Color(c).convertLinearToSRGB().toArray())) } };
    const mk = f => { const m = new THREE.Mesh(this.tri, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: this.pu, vertexShader: 'out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT,uB;uniform vec2 uPx,uDir,uRes;uniform vec4 uDof,uLook,uPix,uTint;uniform float uTime;\nfloat coc(float d,float y){float c=(d-uDof.x)/max(d,.5)*uDof.y;c=clamp(abs(c)-.12,0.,1.);return max(c,uDof.z*smoothstep(.55,1.,abs(y-uDof.w)*2.));}\n' + f })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return s; };
    this.pDown = mk('void main(){vec4 a=texture(uT,v+uPx*vec2(-.5,-.5)),b=texture(uT,v+uPx*vec2(.5,-.5)),c=texture(uT,v+uPx*vec2(-.5,.5)),d=texture(uT,v+uPx*vec2(.5,.5));vec3 s=(min(a,8.).rgb+min(b,8.).rgb+min(c,8.).rgb+min(d,8.).rgb)*.25;o=vec4(s,coc(min(min(a.a,b.a),min(c.a,d.a)),v.y));}');
    this.pBlur = mk('void main(){vec4 s=texture(uT,v);float k=1.,r=max(s.a,.05);vec3 c=s.rgb;float A=s.a;for(int i=1;i<14;i++){float f=float(i),a=f*2.39996,q=sqrt(f/13.);vec4 t=texture(uT,v+uDir*vec2(cos(a),sin(a))*q);float w=smoothstep(q*.8-.15,q*.8+.2,t.a)+.02;c+=t.rgb*w;A+=t.a*w;k+=w;}o=vec4(c/k,A/k);}');
    this.pOut = mk(`uniform vec3 uPalP[16];
vec3 tone(vec3 x){ x*=uLook.x; float l=max(x.r,max(x.g,x.b)); vec3 a=clamp((x*(2.35*x+.05))/(x*(2.25*x+.62)+.10),0.,1.); float t=(l*(2.35*l+.05))/(l*(2.25*l+.62)+.10); vec3 b=x/max(l,1e-4)*t; return mix(a,clamp(b,0.,1.),.45); }
vec3 srgb(vec3 c){ return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
float bayer(ivec2 p){ int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[(p.y&3)*4+(p.x&3)])+.5)/16.; }
void main(){ vec2 u=v; vec2 pq=vec2(0.); if(uPix.x>1.){ pq=floor(v*vec2(1280.,720.)/uPix.x); u=(pq+.5)*uPix.x/vec2(1280.,720.); } vec3 c;
 if(uPix.w>1.5) c=texture(uT,u).rgb; else {   // the palette was already chosen, once for each block
 vec4 a=texture(uT,u),b=texture(uB,u); float k=smoothstep(.04,.42,max(coc(a.a,u.y),b.a)); if(uPix.x>1.) k*=1.-uPix.y; c=mix(a.rgb,b.rgb,k); c+=max(b.rgb-1.05,0.)*.35;
 c=tone(c); float g=dot(c,vec3(.25,.65,.1)); c=mix(vec3(g),c,uLook.y); c=srgb(clamp(c,0.,1.));
 if(uPix.y>0.){ float gy=.248*uPix.z+.0083*step(.5,fract(floor(u.x*64.)*.618+.1)); if(uPix.z>0.&&u.y<gy) c=u.y>gy-.012?vec3(.486,.765,.416):vec3(.541,.859,.769); vec3 e=c+(bayer(ivec2(pq))-.5)*.07; float best=9.; vec3 q=c; for(int i=0;i<16;i++){ vec3 d=e-uPalP[i]; float s=dot(d*d,vec3(.8,1.4,.6)); if(s<best){best=s;q=uPalP[i];} } c=mix(c,q,uPix.y); }
 if(uPix.w>.5){ o=vec4(c,1.); return; } }
 vec2 w=(v-.5)*vec2(1.,.8); c*=1.-uLook.z*smoothstep(.12,.62,dot(w,w)*1.6); c=mix(c,uTint.rgb,uTint.a);
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); o=vec4(c+(n-.5)/255.,1.); }`);
  }
  resize(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); if (w === this.w) return; this.w = w; this.h = h; this.gl.setPixelRatio(1); this.gl.setSize(w, h, false); this.main.setSize(w, h); this.h1.setSize(w >> 1, h >> 1); this.h2.setSize(w >> 1, h >> 1); }
  /** where the pool of tiles lies: rows from the arc length s, drawn up to the arc length end */
  pool(s, end) { let r = Math.floor((s - S0) / DZ); r = Math.max(0, Math.min(ROWS - PH, r - (r & 1))); this.u.uOrg.value[0] = 2; this.u.uOrg.value[1] = r; this.tileG.instanceCount = PW * Math.max(2, Math.min(PH, Math.ceil((end - tileS(r)) / DZ) + 2)); }
  render(o) {
    const gl = this.gl, u = this.u, cam = this.cam; cam.updateMatrixWorld(); cam.updateProjectionMatrix(); u.uEye.value.copy(cam.position); u.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    const a = gl.getRenderTarget(); gl.setRenderTarget(this.state); gl.render(this.stScene, this.flatCam);
    // the sun looks at the middle of the scene; its picture moves in whole texels so that edges stand still
    const sc = this.sunCam, S = o.sunSize, f = o.sunAt, sun = u.uSun.value; u.uBias.value = Math.max(S * .0016, .0005) * 1.0; sc.left = sc.bottom = -S; sc.right = sc.top = S; sc.position.copy(f).addScaledVector(sun, Math.min(120, S * 3)); sc.near = S * .05; sc.far = Math.min(260, S * 7); sc.up.set(0, 0, -1); sc.lookAt(f); sc.updateMatrixWorld(); const px = 2 * S / 2048, l = f.clone().applyMatrix4(new THREE.Matrix4().extractRotation(sc.matrixWorld).transpose()); const dx = l.x - Math.round(l.x / px) * px, dy = l.y - Math.round(l.y / px) * px; sc.translateX(-dx); sc.translateY(-dy); sc.updateMatrixWorld(); sc.updateProjectionMatrix(); u.uSM.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse);
    const keep = []; this.scene.children.forEach(m => { if (!m.isMesh) return; const d = this.depthMats.get(m.material), v = m.visible; keep.push([m, m.material, v]); if (d && v && m.cast !== false) m.material = d; else m.visible = false; });
    gl.setRenderTarget(this.shadow); gl.clear(true, true, false); gl.render(this.scene, sc); keep.forEach(([m, k, v]) => { m.material = k; m.visible = v && !m.only; });
    gl.setRenderTarget(this.main); gl.clear(true, true, false); gl.render(this.scene, cam); keep.forEach(([m, k, v]) => { m.visible = v; });
    const p = this.pu, w = this.w, h = this.h; p.uDof.value.set(...o.dof); p.uLook.value.set(o.exposure, o.sat, o.vig, 0); p.uPix.value.set(...(o.pix || [0, 0, 0, 0])); p.uRes.value.set(w, h); p.uTint.value.w = o.tint || 0;
    p.uT.value = this.main.texture; p.uPx.value.set(1 / w, 1 / h); gl.setRenderTarget(this.h1); gl.render(this.pDown, this.flatCam);
    p.uT.value = this.h1.texture; const R = o.blur || .011; const flat = o.pix && o.pix[1] >= 1; p.uDir.value.set(R, R * 16 / 9); if (!flat) { gl.setRenderTarget(this.h2); gl.render(this.pBlur, this.flatCam); }   // the pixel page needs no blur
    p.uT.value = this.main.texture; p.uB.value = (flat ? this.h1 : this.h2).texture;
    if (flat && o.pix[0] > 3 && 720 % o.pix[0] === 0) { const k = o.pix[0], R = this.dots[k] = this.dots[k] || new THREE.WebGLRenderTarget(1280 / k, 720 / k, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); p.uPix.value.w = 1; gl.setRenderTarget(R); gl.render(this.pOut, this.flatCam); p.uT.value = R.texture; p.uPix.value.w = 2; }
    gl.setRenderTarget(null); gl.render(this.pOut, this.flatCam);
  }
}
