/* world.js : the pink stage. Everything on it is drawn from lists that are filled again for every picture:
 *   actor()  rubber letters (instanced; bend, twist and squash happen in the vertex shader and, for the strings, in deform())
 *   cord()   red strings (camera-facing ribbons shaded as twisted yarn)
 *   box()    scenery flats and pulleys' beams, disc() wheels, puff() dust, one spotlight cone
 * One lamp with a real shadow (a wider blur the farther the shadow is from its letter), one soft contact shadow taken from below. */
import * as THREE from 'three';
import { body, tie, field } from './glyph.js';
export const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const V3 = THREE.Vector3, Q4 = THREE.Quaternion;

const DEFORM = `
vec3 deform(vec3 p,inout vec3 n,vec4 d,float y0){
  p.y-=y0;float k=d.w,w=1./sqrt(k);p=vec3(p.x*w,p.y*k,p.z*w);n=vec3(n.x/w,n.y/k,n.z/w);
  float a=d.z*p.y,c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;
  float b=abs(d.x)<1e-3?1e-3:d.x;a=b*p.y;c=cos(a);s=sin(a);float r=1./b-p.x;p.xy=vec2(1./b-r*c,r*s);n.xy=vec2(n.x*c+n.y*s,-n.x*s+n.y*c);
  b=abs(d.y)<1e-3?1e-3:d.y;a=b*p.y;c=cos(a);s=sin(a);r=1./b-p.z;p.zy=vec2(1./b-r*c,r*s);n.zy=vec2(n.z*c+n.y*s,-n.z*s+n.y*c);
  return p;}
`;
/** the same bend on the CPU: a point of a letter -> the world */
const _v = new V3();
export function deform(a, x, y, z) {
  const k = a.k ?? 1, w = 1 / Math.sqrt(k); y -= a.o || 0; x *= w; y *= k; z *= w;
  let g = (a.t || 0) * y, c = Math.cos(g), s = Math.sin(g), q = c * x + s * z; z = -s * x + c * z; x = q;
  let b = a.b || 0; if (Math.abs(b) < 1e-3) b = 1e-3; g = b * y; let r = 1 / b - x; x = 1 / b - r * Math.cos(g); y = r * Math.sin(g);
  b = a.f || 0; if (Math.abs(b) < 1e-3) b = 1e-3; g = b * y; r = 1 / b - z; z = 1 / b - r * Math.cos(g); y = r * Math.sin(g);
  const S = a.s ?? 1; _v.set(x * S * (a.wx ?? 1), y * S, z * S).applyQuaternion(a.q); return [_v.x + a.p[0], _v.y + a.p[1], _v.z + a.p[2]];
}
const INST = `attribute vec4 m0,m1,m2,iD,iC;`;
const PLACE = `vec3 n=normal;vec3 q=deform(position,n,iD,iC.w);vec4 h=vec4(q,1.);vec3 wp=vec3(dot(m0,h),dot(m1,h),dot(m2,h));vec3 wn=normalize(vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n)));`;
const LIGHT = `
precision highp sampler2DShadow;
uniform sampler2DShadow uSh;uniform sampler2D uShD,uAO;uniform mat4 uLVP;uniform vec3 uLP,uLD,uCam;uniform vec4 uLight;uniform vec4 uCone;uniform vec4 uAOb;uniform vec3 uShade,uDark,uFloor,uWall;uniform float uFlood,uTime;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 ditherOut(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-(c-.8)*1.9)*.2-.0,step(.8,c));c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));return c+(ign(gl_FragCoord.xy+3.7)-.5)/200.;}
float lampShadow(vec3 wp,vec3 n,float soft){
  vec3 L=uLP-wp;float dist=length(L);vec4 c=uLVP*vec4(wp+n*.012+L/dist*.01,1.);vec3 s=c.xyz/c.w*.5+.5;if(c.w<=0.||s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float d=dist/uLight.w,a=ign(gl_FragCoord.xy)*6.2832,bs=0.,bn=0.;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));
  float sr=uLight.x*.9;
  for(int i=0;i<9;i++){float f=float(i)+.5,r=sqrt(f/9.),t=f*2.39996;float z=texture2D(uShD,s.xy+R*vec2(cos(t),sin(t))*r*sr).r;if(z<d-.004){bs+=z;bn+=1.;}}
  if(bn<.5)return 1.;bs/=bn;float bn0=bn;float pr=clamp((d-bs)/bs*uLight.x*2.2,uLight.y,uLight.x)*soft;float o=0.;
  for(int i=0;i<12;i++){float f=float(i)+.5,r=sqrt(f/12.),t=f*2.39996+1.3;o+=texture(uSh,vec3(s.xy+R*vec2(cos(t),sin(t))*r*pr,s.z-.0006));}
  return mix(1.,o/12.,smoothstep(0.,3.2,bn0));}
float cone(vec3 wp){float c=dot(normalize(wp-uLP),uLD);return smoothstep(uCone.y,uCone.x,c);}
float contact(vec3 wp){vec2 u=(wp.xz-uAOb.xy)/uAOb.z+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 1.;float e=1.6/64.;float a=textureLod(uAO,u,2.6).r*.34;a+=(textureLod(uAO,u+vec2(e,e*.4),4.2).r+textureLod(uAO,u+vec2(-e*.4,e),4.2).r+textureLod(uAO,u-vec2(e,e*.4),4.2).r+textureLod(uAO,u-vec2(-e*.4,e),4.2).r)*.21;return 1.-clamp(a,0.,.86)*smoothstep(1.2,0.,wp.y);}
vec3 tone(vec3 alb,float key,float fl){return alb*mix(mix(uDark,uShade,fl),vec3(1.),clamp(key,0.,1.));}
`;
const mat = (vs, fs, u, extra = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, ...extra });

export class World {
  constructor(canvas, sets) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.toneMapping = THREE.NoToneMapping;
    this.cam = new THREE.PerspectiveCamera(30, 16 / 9, .05, 120); this.lcam = new THREE.PerspectiveCamera(40, 1, 1, 60); this.bcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1.3);
    const SM = 1536; this.shadow = new THREE.WebGLRenderTarget(SM, SM, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    if (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')) { this.shadow.dispose(); this.shadow = new THREE.WebGLRenderTarget(SM, SM, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
    const dt = new THREE.DepthTexture(SM, SM); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter; this.shadow.depthTexture = dt;
    this.ao = new THREE.WebGLRenderTarget(256, 256, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
    const U = this.U = { uSh: { value: dt }, uShD: { value: this.shadow.texture }, uAO: { value: this.ao.texture }, uLVP: { value: new THREE.Matrix4() }, uLP: { value: new V3() }, uLD: { value: new V3() }, uCam: { value: new V3() }, uLight: { value: new THREE.Vector4() }, uCone: { value: new THREE.Vector4() }, uAOb: { value: new THREE.Vector4() },
      uShade: { value: new V3() }, uDark: { value: new V3() }, uFloor: { value: new V3() }, uWall: { value: new V3() }, uFlood: { value: 1 }, uTime: { value: 0 }, uWallZ: { value: -5 }, uRev: { value: new THREE.Vector4(0, 0, 0, 0) }, uMir: { value: .2 }, uGel: { value: new V3(1, .94, .9) }, uConeK: { value: 0 }, uBase: { value: 0 }, uCapY: { value: 3 }, uRamp: { value: new THREE.Vector4() }, uSoftBox: { value: 1 }, uGloss: { value: 0 }, uWave: { value: new THREE.Vector4(0, 0, 0, 0) }, uIris: { value: new THREE.Vector4(0, 0, 0, 0) }, uFloor2: { value: new V3() }, uWall2: { value: new V3() } };
    this.main = new THREE.Scene(); this.dep = new THREE.Scene(); this.bot = new THREE.Scene(); this.mir = new THREE.Scene(); [this.main, this.dep, this.bot, this.mir].forEach(s => { s.matrixAutoUpdate = false; });

    /* ---- letters ---- */
    const shade = `
      vec3 N=normalize(vN),V=normalize(uCam-vP),L=normalize(uLP-vP);if(dot(N,V)<0.)N=normalize(N+V*(.02-dot(N,V)));
      
      float nv=max(dot(N,V),0.),nl=dot(N,L),sh=nl>-.1?lampShadow(vP,N,1.2)*smoothstep(-.05,.18,nl):0.,k=uLight.z*cone(vP)*sh;
      vec3 R=reflect(-V,N);float fr=.05+.95*pow(1.-nv,4.2)*.62;
      float up=smoothstep(-.35,.45,R.y);vec3 fl=tone(uFloor,uLight.z*cone(vP)*.75,uFlood),wl=tone(uWall,uLight.z*cone(vP)*.8,uFlood);
      vec3 env=mix(fl*mix(.55,1.,smoothstep(0.,.5,vP.y)),wl,up)*mix(1.,.45,smoothstep(.5,1.,R.y));
      // a wide cream softbox hangs over the front of the house, a narrow one stands at the left
      float bx=smoothstep(.2,.42,R.y)*smoothstep(.86,.62,R.y)*smoothstep(-.7,-.45,R.x)*smoothstep(.8,.5,R.x)*smoothstep(-.05,.2,R.z);bx*=.72+1.5*smoothstep(.36,.45,R.y)*smoothstep(.6,.5,R.y);
      float by=smoothstep(-.98,-.84,R.x)*smoothstep(-.5,-.7,R.x)*smoothstep(-.35,.0,R.y)*smoothstep(.95,.5,R.y);
      bx*=mix(1.,.3,uGloss);by*=mix(1.,.45,uGloss);float lv=uFlood*.95+uLight.z*cone(vP)*.3;
      vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),sp=mix(pow(nh,40.)*.5+pow(nh,8.)*.02,pow(nh,150.)*1.9+pow(nh,24.)*.05,uGloss);
      vec3 alb=vC;float wrap=clamp(nl*.7+.3,0.,1.);
      vec3 c=alb*(k*wrap*1.1*uGel+(uFlood*.62+.06)*mix(uShade,vec3(1.),.35)*(.6+.4*N.y)*mix(.6,1.,smoothstep(0.,.6,vP.y)));
      c+=env*fr*.62*mix(.35,1.,smoothstep(.06,.4,fr));c+=uGel*(bx*.12+by*.07)*uSoftBox*lv*(.5+fr*2.4);c+=uGel*sp*k*.34;c+=uGel*k*pow(1.-nv,mix(2.2,4.,uGloss))*max(nl,0.)*mix(.55,.42,uGloss);`;
    const vsMain = INST + `uniform vec3 uCam;varying vec3 vP,vN,vC,vO;` + DEFORM + `void main(){` + PLACE + `vP=wp;vN=wn;vC=iC.rgb;vO=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
    this.mats = {
      main: mat(vsMain, LIGHT + `varying vec3 vP,vN,vC,vO;uniform vec3 uGel;uniform float uSoftBox,uGloss;void main(){` + shade + `gl_FragColor=vec4(ditherOut(c),1.);}`, U),
      mir: mat(INST + `uniform float uBase;varying vec3 vP,vN,vC;` + DEFORM + `void main(){` + PLACE + `vP=wp;vN=wn;vC=iC.rgb;gl_Position=projectionMatrix*viewMatrix*vec4(wp.x,2.*uBase-wp.y,wp.z,1.);}`, LIGHT + `varying vec3 vP,vN,vC;uniform float uBase;void main(){if(vP.y<uBase)discard;float k=uLight.z*cone(vP);vec3 f=tone(uFloor,k,uFlood);float h=vP.y-uBase;vec3 c=mix(f,vC*1.6+f*.06,exp(-h*2.1));gl_FragColor=vec4(ditherOut(c),1.);}`, U, { side: THREE.BackSide }),
      dep: mat(INST + `uniform vec3 uLP;uniform vec4 uLight;varying float vD;` + DEFORM + `void main(){` + PLACE + `vD=length(uLP-wp)/uLight.w;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`, `varying float vD;void main(){gl_FragColor=vec4(vD,0.,0.,1.);}`, U, { side: THREE.DoubleSide }),
      bot: mat(INST + `varying float vY;` + DEFORM + `void main(){` + PLACE + `vY=wp.y;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`, `varying float vY;void main(){float k=clamp(1.-vY/.95,0.,1.);gl_FragColor=vec4(vec3(k*k),1.);}`, U, { side: THREE.DoubleSide })
    };
    this.sets = {}; this.order = [];
    this.kit = sets; for (const [name, o] of Object.entries(sets)) for (const ch of o.now ?? o.chars) this.get(name, ch);

    /* ---- the stage: floor, cove, wall in one sweep ---- */
    { const R = 3, prof = []; prof.push([44, 0], [0, 0]); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; prof.push([-Math.sin(a) * R, R - Math.cos(a) * R]); } prof.push([-R, 46]);
      const P = [], N = [], I = []; prof.forEach(([z, y], i) => { const a = i < 2 ? 0 : i > 26 ? Math.PI / 2 : (i - 2) / 24 * Math.PI / 2; for (const x of [-60, 60]) { P.push(x, y, z); N.push(0, Math.cos(a), Math.sin(a)); } if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
      this.stage = new THREE.Mesh(g, mat(`uniform float uWallZ;uniform vec4 uRamp;varying vec3 vP,vN;void main(){vP=position;vP.z+=uWallZ+3.;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, LIGHT + `
        varying vec3 vP,vN;uniform vec4 uRev,uIris,uWave;uniform vec3 uGel;uniform vec3 uFloor2,uWall2;uniform float uMir;
        void main(){vec3 N=normalize(vN);float w=smoothstep(.15,.85,1.-N.y);vec3 L=normalize(uLP-vP);
          float sh=lampShadow(vP,N,1.),c=cone(vP),ao=contact(vP);
          vec3 alb=mix(uFloor,uWall,w);if(uIris.w>0.){float d=distance(vP,vec3(uIris.x,0.,uIris.y)),e=fwidth(d)*.7+.004;alb=mix(alb,mix(uFloor2,uWall2,w),smoothstep(uIris.w+e,uIris.w-e,d));}
          float r=length(vP.xz-uRev.xy),px=fwidth(r),gr=smoothstep(px*1.2+.012,.004,abs(r-uRev.z))*step(vP.y,.01);   // the edge of the turning floor
          float key=uLight.z*c*sh*mix(1.,.92,w);vec3 col=tone(alb,key,uFlood*mix(.35,1.,ao));col*=mix(vec3(1.),uShade,(1.-ao)*.72);
          col*=1.-.34*gr;if(uWave.w>.002&&vP.y<.6){float ws=smoothstep(.6,.0,vP.y);float q=(length((vP.xz-uWave.xy)*vec2(1.,1.15))-uWave.z)/(.16+uWave.z*.09);col=mix(col,uGel*.94,uWave.w*exp(-q*q*3.)*.6*ws);col*=1.+uWave.w*(-exp(-(q-1.3)*(q-1.3)*2.4)*.5-exp(-(q+1.3)*(q+1.3)*2.4)*.32)*(1.-w);}col*=mix(1.,smoothstep(26.,4.,vP.y)*.16+.84,w);
          vec3 V=normalize(uCam-vP);float f=uMir*(1.-w)*(.35+.65*pow(1.-max(V.y,0.),3.));
          gl_FragColor=vec4(ditherOut(col),1.-f);}`, U, { transparent: true })); this.stage.frustumCulled = false; this.stage.renderOrder = 1; this.main.add(this.stage); }

    /* ---- flats and beams ---- */
    { const mk = (geo, cap) => { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position); g.setAttribute('normal', geo.attributes.normal); const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 20), 20); buf.setUsage(THREE.DynamicDrawUsage); ['m0', 'm1', 'm2', 'iD', 'iC'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, i * 4))); return { geo: g, buf, cap, n: 0 }; };
      const VS = `vec3 q=position*iD.xyz;vec3 n=normal/max(iD.xyz,vec3(1e-3));vec4 h=vec4(q,1.);vec3 wp=vec3(dot(m0,h),dot(m1,h),dot(m2,h));vec3 wn=normalize(vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n)));`;
      const mm = mat(INST + `varying vec3 vP,vN,vC,vO;varying float vG;void main(){` + VS + `vP=wp;vN=wn;vC=iC.rgb;vG=iC.w;vO=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`, LIGHT + `varying vec3 vP,vN,vC,vO;varying float vG;uniform vec3 uGel;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;vec3 L=normalize(uLP-vP);float nl=dot(N,L);float k=uLight.z*cone(vP)*smoothstep(0.,.35,nl)*(vG>1.5?1.:nl>0.?lampShadow(vP,N,1.):0.);float ao=mix(1.,contact(vP),step(.6,N.y));vec3 c=tone(vC,k,uFlood*mix(.62,1.,abs(N.z)*.5+.5*max(N.y,0.))*ao);c*=mix(vec3(1.),uShade,(1.-ao)*.7);if(vG>.5){vec3 H=normalize(L+V);c+=uGel*pow(max(dot(N,H),0.),40.)*.3*k;c+=tone(uWall,.7*uLight.z,uFlood)*pow(1.-max(dot(N,V),0.),4.)*.4;}gl_FragColor=vec4(ditherOut(c),1.);}`, U);
      const dm = mat(INST + `uniform vec3 uLP;uniform vec4 uLight;varying float vD;void main(){` + VS + `vD=length(uLP-wp)/uLight.w;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`, `varying float vD;void main(){gl_FragColor=vec4(vD,0.,0.,1.);}`, U, { side: THREE.DoubleSide });
      this.solidMat = mm; this.solidMat.side = THREE.DoubleSide; this.solidDep = dm; this.solids = { box: mk(new THREE.BoxGeometry(1, 1, 1), 160), disc: mk(new THREE.CylinderGeometry(.5, .5, 1, 56, 1).rotateX(Math.PI / 2), 24) };
      for (const s of Object.values(this.solids)) { const a = new THREE.Mesh(s.geo, mm), b = new THREE.Mesh(s.geo, dm); [a, b].forEach(m => { m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; }); this.main.add(a); this.dep.add(b); } }

    /* ---- the slope ---- */
    this.hills = [0, 1].map(() => { const h = {}; const N = this.hN = 170, g = new THREE.InstancedBufferGeometry(), P = h.p = new Float32Array((N + 1) * 4 * 3), R = h.r = new Float32Array((N + 1) * 4 * 3), I = []; g.setAttribute('position', h.pa = new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', h.ra = new THREE.BufferAttribute(R, 3));
      for (let i = 0; i < N; i++) for (const o of [0, 2]) { const a = i * 4 + o; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } g.setIndex(I); const one = (n, v) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(v), 4)); one('m0', [1, 0, 0, 0]); one('m1', [0, 1, 0, 0]); one('m2', [0, 0, 1, 0]); one('iD', [1, 1, 1, 0]); h.c = new THREE.InstancedBufferAttribute(new Float32Array(4), 4); g.setAttribute('iC', h.c); g.instanceCount = 1;
      const a = h.mesh = new THREE.Mesh(g, this.solidMat), b = h.shadow = new THREE.Mesh(g, this.solidDep); [a, b].forEach(m => { m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; }); this.main.add(a); this.dep.add(b); return h; });

    /* ---- strings ---- */
    { const cap = this.ccap = 9000, g = this.cgeo = new THREE.BufferGeometry(); this.cb = new THREE.InterleavedBuffer(new Float32Array(cap * 2 * 9), 9); this.cb.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position', new THREE.InterleavedBufferAttribute(this.cb, 3, 0)); g.setAttribute('tan', new THREE.InterleavedBufferAttribute(this.cb, 3, 3)); g.setAttribute('inf', new THREE.InterleavedBufferAttribute(this.cb, 3, 6)); this.ci = new THREE.BufferAttribute(new Uint32Array(cap * 6), 1); this.ci.setUsage(THREE.DynamicDrawUsage); g.setIndex(this.ci);
      const m = mat(`attribute vec3 tan,inf;uniform vec3 uCam;uniform float uPx;varying vec3 vP;varying vec2 vS;varying vec3 vT,vB;void main(){vec3 v=uCam-position;float d=length(v);vec3 b=normalize(cross(tan,v));float w=max(abs(inf.x),d*uPx);vP=position+b*w*sign(inf.x);vS=vec2(sign(inf.x),inf.y);vT=tan;vB=b;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, LIGHT + `varying vec3 vP,vT,vB;varying vec2 vS;uniform vec3 uGel;uniform vec3 uRed;void main(){vec3 V=normalize(uCam-vP),B=normalize(vB),F=normalize(cross(B,normalize(vT)));if(dot(F,V)<0.)F=-F;float s=clamp(vS.x,-1.,1.);vec3 N=normalize(B*s+F*sqrt(max(1.-s*s,0.)));
        float tw=sin((vS.y*70.+s*1.6)*1.),fade=clamp(1.6-fwidth(vS.y*70.),0.,1.);vec3 L=normalize(uLP-vP);float k=uLight.z*cone(vP);float df=clamp(dot(N,L)*.6+.5,0.,1.);vec3 c=uRed*mix(1.,.72+.28*tw,fade)*(mix(.16,.52,uFlood)+k*df*.75);c+=uRed*pow(1.-max(dot(N,V),0.),2.)*.25*(uFlood*.5+k);gl_FragColor=vec4(ditherOut(c),1.);}`, { ...U, uPx: this.uPx = { value: .0008 }, uRed: { value: new V3(...lin('#E2202F')) } }, { side: THREE.DoubleSide });
      const md = mat(`attribute vec3 tan,inf;uniform vec3 uLP;uniform vec4 uLight;varying float vD;void main(){vec3 v=uLP-position;float d=length(v);vec3 b=normalize(cross(tan,v));vec3 p=position+b*max(abs(inf.x),d*.00045)*sign(inf.x);vD=length(uLP-p)/uLight.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `varying float vD;void main(){gl_FragColor=vec4(vD,0.,0.,1.);}`, U, { side: THREE.DoubleSide });
      const a = new THREE.Mesh(g, m), b = new THREE.Mesh(g, md); [a, b].forEach(x => { x.frustumCulled = false; x.matrixAutoUpdate = false; x.renderOrder = 3; }); this.main.add(a); this.dep.add(b); }

    /* ---- dust ---- */
    { const cap = 140, q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 8), 8); buf.setUsage(THREE.DynamicDrawUsage); q.setAttribute('a', new THREE.InterleavedBufferAttribute(buf, 4, 0)); q.setAttribute('b', new THREE.InterleavedBufferAttribute(buf, 4, 4)); this.dust = { geo: q, buf, cap, n: 0 };
      const m = this.dustMesh = new THREE.Mesh(q, mat(`attribute vec4 a,b;varying vec2 v;varying vec3 vP;varying vec2 vI;void main(){v=position.xy;vI=b.xy;vec4 e=viewMatrix*vec4(a.xyz,1.);e.xy+=position.xy*a.w;vP=a.xyz+vec3(0.,position.y*a.w,0.);gl_Position=projectionMatrix*e;}`, LIGHT + `varying vec2 v,vI;varying vec3 vP;uniform vec3 uGel;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
        void main(){vec2 p=v+vec2(ns(v*2.+vI.y*17.),ns(v*2.+vI.y*31.+9.))*.7-.35;float r=length(p),n=ns(v*3.1+vI.y*50.)*.6+ns(v*7.+vI.y*20.)*.4;float a=smoothstep(1.,.15,r+n*.35)*vI.x*smoothstep(0.,.12,vP.y);if(a<.004)discard;vec3 c=tone(mix(uFloor,uGel*vec3(1.,.97,.95),.85),uLight.z*cone(vP)*(.45+.55*smoothstep(-.6,.7,v.y-n*.5)),uFlood);gl_FragColor=vec4(ditherOut(c),a);}`, U, { transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; this.main.add(m); }

    /* ---- the beam ---- */
    { const g = new THREE.CylinderGeometry(1, 1, 1, 72, 24, true); const m = this.beam = new THREE.Mesh(g, mat(`uniform vec3 uLP,uLD;uniform vec4 uCone;uniform float uLen;varying vec3 vP,vN;varying float vU;void main(){vec3 up=abs(uLD.y)>.99?vec3(1.,0.,0.):vec3(0.,1.,0.);vec3 a=normalize(cross(uLD,up)),b=cross(uLD,a);float u=position.y+.5,ta=sqrt(1.-uCone.y*uCone.y)/uCone.y*.93;float d=u*uLen;vec3 r=a*position.x+b*position.z;vP=uLP+uLD*d+r*(d*ta+.05);vN=normalize(r-uLD*ta);vU=u;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, LIGHT + `varying vec3 vP,vN;varying float vU;uniform float uConeK;uniform vec3 uGel;void main(){vec3 V=normalize(uCam-vP);float f=pow(abs(dot(normalize(vN),V)),2.2);float a=f*uConeK*uLight.z*smoothstep(0.,.02,vU)*mix(1.,.28,vU)*smoothstep(0.,.5,vP.y);gl_FragColor=vec4(uGel*a+(ign(gl_FragCoord.xy)-.5)/160.*step(.002,a),1.);}`, { ...U, uLen: { value: 12 } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide })); m.frustumCulled = false; m.renderOrder = 7; this.main.add(m); }
    this.m4 = new THREE.Matrix4(); this.sv = new V3(); this.pv = new V3();
  }
  resize(res) { this.r.setPixelRatio(res); this.r.setSize(1280, 720, false); this.res = res; }
  begin() { this.order.forEach(e => { e.n = 0; }); this.solids.box.n = this.solids.disc.n = 0; this.dust.n = 0; this.cn = 0; this.cin = 0; }
  /** a letter of a set; the ones that this page does not show (sets: now) are only made if somebody asks for them */
  get(set, ch) { return this.sets[set + ch] || (this.kit[set].chars.includes(ch) ? this.letter(set, ch, this.kit[set]) : null); }
  letter(name, ch, o) {
    const b = body(ch, o.sy, o.cell), cap = o.cap || 40, geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(b.position, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(b.normal, 3)); geo.setIndex(new THREE.BufferAttribute(b.position.length / 3 < 65536 ? new Uint16Array(b.index) : b.index, 1));
    const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(cap * 20), 20); buf.setUsage(THREE.DynamicDrawUsage); ['m0', 'm1', 'm2', 'iD', 'iC'].forEach((n, i) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, i * 4)));
    const e = { ch, w: b.w, h: b.h, base: b.base, adv: b.adv, sy: o.sy, geo, buf, cap, n: 0, ties: {} };
    for (const [k, s] of [['main', this.main], ['dep', this.dep], ['bot', this.bot], ['mir', this.mir]]) { const m = new THREE.Mesh(geo, this.mats[k]); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; s.add(m); }
    this.sets[name + ch] = e; this.order.push(e); return e;
  }
  _put(e, p, q, sx, sy, sz, d0, d1, d2, d3, c, o) {
    if (e.n >= e.cap) return; const a = e.buf.array; let i = e.n++ * 20; const m = this.m4.compose(this.pv.set(p[0], p[1], p[2]), q, this.sv.set(sx, sy, sz)).elements;
    a[i++] = m[0]; a[i++] = m[4]; a[i++] = m[8]; a[i++] = m[12]; a[i++] = m[1]; a[i++] = m[5]; a[i++] = m[9]; a[i++] = m[13]; a[i++] = m[2]; a[i++] = m[6]; a[i++] = m[10]; a[i++] = m[14];
    a[i++] = d0; a[i++] = d1; a[i++] = d2; a[i++] = d3; a[i++] = c[0]; a[i++] = c[1]; a[i++] = c[2]; a[i] = o;
  }
  /** a: { set, ch, p:[x,y,z], q:Quaternion, s, b (lean), f (bow), t (twist), k (squash), o (origin height), c (linear rgb) } */
  actor(a) { const e = this.get(a.set, a.ch); if (!e) return; const s = a.s ?? 1; if (s < 1e-4) return; this._put(e, a.p, a.q, s * (a.wx ?? 1), s, s, a.b || 0, a.f || 0, a.t || 0, a.k ?? 1, a.c || BLACK, a.o || 0); }
  box(p, size, c, q = QI, gloss = 0) { this._put(this.solids.box, p, q, 1, 1, 1, size[0], size[1], size[2], 0, c, gloss); }
  disc(p, rad, thick, c, q = QI, g = 1) { this._put(this.solids.disc, p, q, 1, 1, 1, rad * 2, rad * 2, thick, 0, c, g); }
  /** the slope: y = f(x) between x0 and x1, from the floor up */
  hill(f, x0, x1, z0, z1, c, n = 0) { const h = this.hills[n];
    const N = this.hN, P = h.p, R = h.r; let j = 0; const set = (x, y, z, a, b, d) => { P[j] = x; R[j++] = a; P[j] = y; R[j++] = b; P[j] = z; R[j++] = d; };
    for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, y = f(x), s = (f(x + .01) - f(x - .01)) / .02, l = Math.hypot(1, s); set(x, y, z1, 0, 0, 1); set(x, 0, z1, 0, 0, 1); set(x, y, z0, -s / l, 1 / l, 0); set(x, y, z1, -s / l, 1 / l, 0); }
    h.pa.needsUpdate = h.ra.needsUpdate = true; h.c.array.set([...c, 0]); h.c.needsUpdate = true; h.on = true;
  }
  puff(x, y, z, r, a, seed) { const d = this.dust; if (d.n >= d.cap || a <= .003) return; d.buf.array.set([x, y, z, r, a, seed, 0, 0], d.n++ * 8); }
  /** f(u) -> [x,y,z] or a list of points; w = radius */
  cord(f, n, w) {
    const pts = typeof f === 'function' ? Array.from({ length: n + 1 }, (_, i) => f(i / n)) : f; const N = pts.length; if (N < 2 || (this.cn + N) * 2 > this.ccap * 2 - 4) return;
    const a = this.cb.array, I = this.ci.array, o = this.cn * 2; let len = 0;
    for (let i = 0; i < N; i++) { const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(N - 1, i + 1)]; let tx = r[0] - q[0], ty = r[1] - q[1], tz = r[2] - q[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; if (i) len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); const W = typeof w === 'function' ? w(i / (N - 1)) : w;
      for (const s of [1, -1]) { let j = (this.cn * 2 + (s < 0 ? 1 : 0)) * 9; a[j++] = p[0]; a[j++] = p[1]; a[j++] = p[2]; a[j++] = tx; a[j++] = ty; a[j++] = tz; a[j++] = W * s; a[j++] = len; a[j] = 0; } this.cn++;
      if (i) { const v = o + i * 2; I[this.cin++] = v - 2; I[this.cin++] = v - 1; I[this.cin++] = v; I[this.cin++] = v - 1; I[this.cin++] = v + 1; I[this.cin++] = v; } }
  }
  /** k: the look (see main.js), c: { pos, look, fov, roll } */
  render(k, c, time) {
    const U = this.U, r = this.r; const cam = this.cam; cam.position.set(...c.pos); cam.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uCam.value.copy(cam.position); U.uTime.value = time; this.uPx.value = Math.tan(c.fov * Math.PI / 360) / 720 * (k.minPx ?? 1.1);
    const L = this.lcam; L.position.set(...k.lamp); L.up.set(0, 0, -1); L.lookAt(...k.aim); L.fov = k.lfov; L.near = k.lnear || 2; L.far = k.lfar || 40; L.updateProjectionMatrix(); L.updateMatrixWorld();
    U.uLP.value.copy(L.position); U.uLD.value.set(k.aim[0] - k.lamp[0], k.aim[1] - k.lamp[1], k.aim[2] - k.lamp[2]).normalize(); U.uLVP.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); U.uLight.value.set(k.soft, .0009, k.key, L.far); const ci = Math.cos(k.cone[0]), co = Math.cos(k.cone[1]); U.uCone.value.set(ci, co, 0, 0);
    const b = this.bcam, [ax, az, as] = k.ao; b.left = -as / 2; b.right = as / 2; b.top = as / 2; b.bottom = -as / 2; b.position.set(ax, -.02 + (k.base || 0), az); b.up.set(0, 0, 1); b.lookAt(ax, 1, az); b.updateProjectionMatrix(); b.updateMatrixWorld(); U.uAOb.value.set(ax, az, as, 0);
    U.uShade.value.set(...k.shade); U.uDark.value.set(...k.dark); U.uFloor.value.set(...k.floor); U.uWall.value.set(...k.wall); U.uFlood.value = k.flood; U.uWallZ.value = k.wallZ; U.uRev.value.set(...k.rev); U.uMir.value = k.mir; U.uConeK.value = k.beam; U.uBase.value = k.base || 0; U.uSoftBox.value = k.box ?? 1; U.uGloss.value = k.gloss || 0; U.uWave.value.set(...(k.wave || [0, 0, 0, 0])); U.uIris.value.set(...(k.iris || [0, 0, 0, 0])); if (k.floor2) { U.uFloor2.value.set(...k.floor2); U.uWall2.value.set(...k.wall2); } this.hills.forEach(h => { h.mesh.visible = h.shadow.visible = !!h.on; h.on = false; });
    this.order.forEach(e => { e.geo.instanceCount = e.n; if (e.n) { e.buf.clearUpdateRanges(); e.buf.addUpdateRange(0, e.n * 20); e.buf.needsUpdate = true; } });
    for (const e of [...Object.values(this.solids), this.dust]) { e.geo.instanceCount = e.n; const st = e === this.dust ? 8 : 20; if (e.n) { e.buf.clearUpdateRanges(); e.buf.addUpdateRange(0, e.n * st); e.buf.needsUpdate = true; } }
    this.cgeo.setDrawRange(0, this.cin); if (this.cin) { this.cb.clearUpdateRanges(); this.cb.addUpdateRange(0, this.cn * 18); this.cb.needsUpdate = true; this.ci.clearUpdateRanges(); this.ci.addUpdateRange(0, this.cin); this.ci.needsUpdate = true; }
    this.beam.visible = k.beam > .002; this.dustMesh.visible = this.dust.n > 0; this.stage.visible = !k.noStage;
    r.setClearColor(0xffffff, 1); r.setRenderTarget(this.shadow); r.clear(); r.render(this.dep, L);
    r.setClearColor(0x000000, 1); r.setRenderTarget(this.ao); r.clear(); r.render(this.bot, b);
    const f = lvl => { const q = x => { x = Math.max(0, x); return x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - .055; }; return new THREE.Color().setRGB(q(lvl[0]), q(lvl[1]), q(lvl[2])); };
    r.setRenderTarget(null); const m = mixT(k, .7 * k.key); r.setClearColor(f([k.floor[0] * m[0], k.floor[1] * m[1], k.floor[2] * m[2]]), 1); r.clear(); if (k.mir > .004) { r.render(this.mir, cam); } r.render(this.main, cam);
  }
}
const mixT = (k, key) => [0, 1, 2].map(i => { const a = k.dark[i] + (k.shade[i] - k.dark[i]) * k.flood; return a + (1 - a) * Math.min(1, key); });
export const QI = new Q4(), BLACK = lin('#151115');
