// gfx.js : the printing press. Scenes are drawn as TONE (R 0 dark .. 1 fog, G amber light, B moss) into two pictures A and B;
// then the plate prints them as mezzotint dots, and between two scenes every dot leaves its place and flies a straight line to its new one:
// place = (1 - u) * from + u * to
import * as THREE from 'three';
import { W, H } from './stage.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const U = { uT: { value: 0 }, uCam: { value: V3() }, uNoise: { value: null }, uBark: { value: null }, uBough: { value: null }, uFir: { value: null }, uPlate: { value: null }, uWind: { value: 0.3 } };

export const COMMON = /* glsl */`
precision highp float; precision highp int;
uniform float uT, uWind; uniform vec3 uCam; uniform sampler2D uNoise, uBark, uBough, uFir;
#define sat(x) clamp(x,0.,1.)
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(uvec3 v){return vec3(pcg(v)>>8u)/16777216.;}
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
`;
export function mat(o) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...(o.u || {}) }, vertexShader: COMMON + o.v, fragmentShader: COMMON + 'out vec4 o_;\n' + o.f, side: o.side ?? THREE.DoubleSide, transparent: !!o.blend, depthWrite: o.dw ?? !o.blend, depthTest: o.dt ?? true, blending: o.blend || THREE.NoBlending, alphaToCoverage: !!o.a2c, defines: o.d || {} });
}
const VQ = `out vec2 vUv; void main(){vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,DEPTH,1.);}`;
export function screenMesh(f, u, o = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, mat({ v: VQ, f: 'in vec2 vUv;\n' + f, u, d: { DEPTH: o.depth || '0.9999' }, blend: o.blend, dt: o.dt ?? true, dw: false })); m.frustumCulled = false; m.renderOrder = o.order ?? 0; return m; }

export function makePress(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false;
  const mk = (s, q) => new THREE.WebGLRenderTarget(4, 4, { samples: s, depthBuffer: q, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  const A = mk(4, true), B = mk(4, true), R = mk(0, false), cam2 = new THREE.Camera(), S1 = new THREE.Scene(), S2 = new THREE.Scene(), S3 = new THREE.Scene();
  const ray = { tB: { value: B.texture }, uSun: { value: new THREE.Vector2(.5, .55) }, uRayLo: { value: .86 } };
  S1.add(screenMesh(`uniform sampler2D tB; uniform vec2 uSun; uniform float uRayLo;
  void main(){ vec2 d=(uSun-vUv)/36.*.96; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec2 p=vUv+d*j; float s=0.,w=1.,k=0.;
   for(int i=0;i<36;i++){ vec4 c=texture(tB,p); s+=smoothstep(uRayLo,1.,c.r)*w; k+=w; w*=.989; p+=d; } o_=vec4(s/k,0.,0.,1.); }`, ray, { dt: false }));

  const P = { // the press
    tA: { value: A.texture }, tB: { value: B.texture }, tR: { value: R.texture }, uPlate: U.uPlate, uRes: { value: 1 },
    uGo: { value: -1 },            // seconds since the flight began; < 0: only picture B
    uFly: { value: new THREE.Vector4(1, .9, .5, .7) },   // x: spread of the start by front, y: random spread, z: flight time, w: + per length
    uFront: { value: new THREE.Vector4(.5, .5, 0, 0) },  // origin (0..1), zw: direction mode
    uWay: { value: new THREE.Vector4(0, 0, .2, 0) },     // xy: common shift, z: random radius, w: radial share
    uVP: { value: new THREE.Vector4(.5, .5, .2, 1.8) },  // vanishing point, min and max of the radial factor
    uRay: { value: 0 }, uGrain: { value: .5 }, uPaper: { value: .9 }, uTV: { value: 0 }, uSeed: { value: 0 }, uTint: { value: 0 },
    uLamp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) },  // x, y (stage px), radius, strength
    uCalm: { value: new THREE.Vector3(0, 0, 0) }, uLow: { value: 0 }, uMul: { value: 0 }, uOver: { value: 0 }, uAK: { value: 1 }, uVeil: { value: 0 }, uQuiet: { value: [0, 1].map(() => new THREE.Vector4(0, 0, 1, 1)) }, uQuietT: { value: [0, 1].map(() => new THREE.Vector2()) }, uDim: { value: 1 }, uEnd: { value: 0 }, uCalmBox: { value: new THREE.Vector4(640, 360, 300, 100) }, uHole: { value: new THREE.Vector4(0, 0, 100, 0) }, uSelf: { value: new THREE.Vector4(0, 0, 60, 0) }, uCurve: { value: 2 }, uTone: { value: 0 }, uWipe: { value: 0 }, uTrail: { value: new THREE.Vector4() }, uTrailA: { value: 0 }
  };
  const FLY = /* glsl */`
  uniform vec4 uFly,uFront,uWay,uVP; uniform float uGo,uCurve,uTone; uniform sampler2D tB;
  const float C=2.9; const ivec2 GN=ivec2(442,249);
  vec2 S2(){return vec2(1280.,720.);}
  float front(vec2 p){ vec2 q=p/S2(); return uFront.w>.5? dot(q-uFront.xy,vec2(cos(uFront.z),sin(uFront.z))) : length((q-uFront.xy)*vec2(1.,.5625)); }
  void grain(ivec2 c,out vec2 a,out vec2 b,out float t0,out float t1,out vec3 h,out vec3 g){
    h=h3(uvec3(c,7u)); g=h3(uvec3(c,91u)); b=(vec2(c)+.5+(h.xy-.5)*.7)*C;
    float an=g.x*6.2831853, r=sqrt(g.y)*uWay.z; vec2 vp=uVP.xy*S2(); vec2 rad=vp+(b-vp)*mix(uVP.z,uVP.w,g.y);
    a=mix(b+uWay.xy*(.55+.9*g.z)+vec2(cos(an),sin(an))*r, rad, uWay.w);
    t0=uFly.x*max(front(a),0.)+uFly.y*pow(h.z,uCurve); t1=t0+uFly.z+uFly.w*(.3+.7*g.z);
    if(uTone>0.){ // what will be dark leaves first, from the roots up; the light fills in between
      float l=textureLod(tB,vec2(b.x,720.-b.y)/S2(),0.).r, dk=1.-step(uTone+(h.x-.5)*.05,l), md=1.-smoothstep(.62,.80,l), root=1.-sat(length((b/S2()-uVP.xy)*vec2(1.,.8))/.62);
      t0=dk>.5? .34*root+.14*h.z : mix(1.02+.42*h.z,.66+.40*h.z,md); t1=t0+(dk>.5? .32+.14*g.z : mix(.42,.36,md)+.22*g.z); if(dk<.5) a=mix(b,a,.16); } }
  float eas(float u){u=sat(u);return u<.5?4.*u*u*u:1.-pow(2.-2.*u,3.)*.5;}
  `;
  S2.add(screenMesh(/* glsl */`uniform sampler2D tA,tR,uPlate; uniform float uAK,uVeil,uWipe; uniform vec4 uQuiet[2]; uniform vec2 uQuietT[2]; uniform float uOver,uEnd,uMul,uDim,uLow,uRes,uRay,uGrain,uPaper,uTV,uSeed,uTint; uniform vec4 uLamp[4]; uniform vec3 uCalm; uniform vec4 uTrail,uCalmBox,uHole,uSelf; uniform float uTrailA;
  ${FLY}
  vec3 pal(float t,float moss){ vec3 ink=vec3(.071,.094,.078),deep=vec3(.128,.165,.130),mos=vec3(.290,.357,.235),mf=vec3(.663,.710,.667),fog=vec3(.894,.910,.886),lit=vec3(.985,.990,.968);
    vec3 c=mix(ink,deep,sat(t/.18)); vec3 mid=mix(vec3(.37,.42,.375),mos,moss); c=mix(c,mid,sat((t-.12)/.3)); c=mix(c,mix(mf,vec3(.60,.66,.50),moss*.8),sat((t-.38)/.32)); c=mix(c,fog,sat((t-.66)/.24)); return mix(c,lit,sat((t-.90)/.10)); }
  void main(){ vec2 fc=gl_FragCoord.xy, st=vec2(vUv.x,1.-vUv.y)*S2(); vec4 v=texture(tB,vUv); float seen=1.; if(uOver>.5){ vec4 f=texture(tA,min(vUv,vec2(.997))*uAK); float open=smoothstep(.30,.90,f.r); float under=mix(1.,sat(v.r/.93),uMul); v=vec4(f.r*under,max(f.g,v.g*open*uMul),mix(f.b,v.b,open*uMul),1.); if(uWipe>0.){ float nz=texture(uNoise,st*vec2(.0009,.0016)).b; float w=smoothstep(0.,.34,uWipe*1.75-st.y/720.-.5*(nz-.3)); vec4 o=texture(tB,vUv); o.g=max(o.g,f.g); v=mix(v,o,w); } }
    if(uEnd>0.){ vec3 n=h3(uvec3(ivec2(st/2.1),uint(uSeed))), n2=h3(uvec3(ivec2(st/1.05+7.),uint(uSeed)+31u)); float k=smoothstep(.22,.78,n.x*.62+n2.y*.38)*.9+.05; float ss=texture(uPlate,st/700.).g; vec2 e=max(abs(st-uCalmBox.xy)-uCalmBox.zw,0.); float cal=smoothstep(210.,20.,length(e)+(n.z-.5)*110.); k=mix(k,.93,cal);
      k=mix(k,.88+.1*n.x,uSelf.w*smoothstep(uSelf.z,uSelf.z*.3,length(st-uSelf.xy))); float ho=smoothstep(uHole.z,uHole.z*.82,length(st-uHole.xy)+(n.y-.5)*46.)*uHole.w*(1.-cal); v=mix(vec4(k,0.,0.,1.),v,ho); }
    if(uGo>=0.){ ivec2 c=ivec2(floor(st/C)); vec2 a,b; float t0,t1; vec3 h,g; float rA=0.,rB=0.; 
      grain(c,a,b,t0,t1,h,g); vec2 e=st-(vec2(c)+.5)*C; float d=length(e);
      rB=(uGo-t1)*22.; float la=uFly.x*max(front(st),0.)+uFly.y*pow(h.y,uCurve); rA=1.-(uGo-la)*9.;
      float iB=smoothstep(d-.5,d+.5,rB), iA=smoothstep(d-.6,d+.6,rA*3.2);
      vec4 pa=vec4(uPaper,0.,0.,1.); v=mix(mix(pa,texture(tA,vUv),iA),v,iB); seen=mix(iA,1.,iB); }
    if(uTV>0.){ vec2 q=st/2.1; vec3 n=h3(uvec3(ivec2(q),uint(uSeed))), n2=h3(uvec3(ivec2(st/1.05+7.),uint(uSeed)+31u)); float k=n.x*.62+n2.y*.38; k=smoothstep(.22,.78,k)*.9+.05; if(uTone>0.) k=mix(k,.50+.46*k,smoothstep(.45,.95,uGo)); float cd=length(st-uCalm.xy); k=mix(k,.86+.1*n.x,uCalm.z*smoothstep(34.,10.,cd)); 
      float keep=1.; if(uGo>=0.){ ivec2 c=ivec2(floor(st/C)); vec3 h=h3(uvec3(c,7u)); float la=uFly.x*max(front(st),0.)+uFly.y*pow(h.y,uCurve); keep=step(uGo,la); if(uTone>0.){ vec2 a,b; float t0,t1; vec3 h2,g2; grain(c,a,b,t0,t1,h2,g2); vec2 e=st-b; keep=smoothstep(-.5,.5,length(e)-(uGo-t1)*30.); } } v.r=mix(v.r,k,uTV*keep*(1.-(uGo>=0.?0.:0.))); v.gb*=1.-uTV*keep; }
    float t=v.r, rr=0.; if(uRay>0.){ vec2 e=.8/vec2(textureSize(tR,0)); /* four soft reads: the scatter of the rays must not show as a weave */ rr=.25*(texture(tR,vUv+e*vec2(1.,.45)).r+texture(tR,vUv+e*vec2(-.45,1.)).r+texture(tR,vUv+e*vec2(-1.,-.45)).r+texture(tR,vUv+e*vec2(.45,-1.)).r); } t+=rr*uRay*(1.-t)*mix(.24,1.7,uLow*smoothstep(440.,600.,st.y))*.8;
    vec4 pl=texture(uPlate,st/360.);
    float qk=0.; for(int i=0;i<2;i++){ if(uQuietT[i].y>0.){ float k=uQuietT[i].y*smoothstep(1.,.25,length((st-uQuiet[i].xy)/uQuiet[i].zw)+(pl.g-.5)*.25); t=mix(t,uQuietT[i].x,k); qk=max(qk,k); } }
    float dk=1.-t; float ink=smoothstep(pl.r-.10,pl.r+.10,dk*1.02); float dots=mix(.985,.03,ink);
    float g=uGrain*(1.-.7*qk)*(1.-uTV)*(.22+.78*smoothstep(.06,.34,dk)); float tt=mix(t,dots,g*.62*(1.-.35*smoothstep(.6,1.,dk))); tt+=(pl.g-.5)*.035*uGrain;
    vec3 col=pal(sat(tt),v.b);
    float am=v.g; for(int i=0;i<4;i++){ vec4 L=uLamp[i]; if(L.w>0.){ float d=length(st-L.xy); am+=L.w*(1.6*smoothstep(L.z+.8,L.z-.8,d)+.55*exp(-d/(L.z*3.2))+.22*exp(-d/(L.z*14.))*(.55+.9*step(pl.r,.5))); } }
    if(uTrailA>0.){ vec2 pa=st-uTrail.xy, ba=uTrail.zw-uTrail.xy; float hh=sat(dot(pa,ba)/max(dot(ba,ba),.01)); float d=length(pa-ba*hh); am+=uTrailA*hh*(1.3*smoothstep(2.3,1.1,d)+.35*exp(-d/9.)); }
    vec3 amb=vec3(1.,.667,.212); col=mix(col,amb*mix(.75,1.05,sat(tt)),sat(am*.9)); col=mix(col,vec3(1.,.90,.66),sat(am-1.15)*.9);
    col=mix(col,vec3(.894,.910,.886),uVeil);
    col+=(fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715))))-.5)/200.; o_=vec4(col,1.); }`, P, { dt: false }));

  // the flying grains: one instance per cell of the plate, stretched between where it was a moment ago and where it is
  const ig = new THREE.InstancedBufferGeometry(); ig.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); ig.setIndex([0, 1, 2, 0, 2, 3]); ig.instanceCount = 442 * 249;
  const gm = new THREE.Mesh(ig, mat({ blend: THREE.CustomBlending, dt: false, dw: false, u: { ...P, uStreak: { value: .10 }, uInk: { value: 0 }, uFat: { value: 1 } },
    v: `uniform sampler2D tA; uniform float uStreak,uFat,uTV,uInk,uEnd; ${FLY}
    out vec3 vC; out vec2 vQ; flat out float vL;
    void main(){ int id=gl_InstanceID; ivec2 c=ivec2(id%GN.x,id/GN.x); vec2 a,b; float t0,t1; vec3 h,g; grain(c,a,b,t0,t1,h,g); float u=(uGo-t0)/(t1-t0); gl_Position=vec4(2.,2.,0.,1.); vC=vec3(0.); vQ=vec2(0.); vL=0.;
     if(u<=0.||u>=1.) return; float e1=eas(u), e0=eas(u-uStreak); 
     vec4 cb=texture(tB,vec2(b.x,720.-b.y)/S2()), ca=texture(tA,clamp(vec2(a.x,720.-a.y)/S2(),0.,1.)); if(uTV>.5) ca=vec4(step(.5,g.x)*.8+.08,0.,0.,1.); if(uEnd>.5) cb=vec4(step(.5,g.y)*.8+.08,0.,0.,1.);
     if(uTone>0.&&cb.r>uTone) ca=cb; vec4 cc=mix(ca,cb,smoothstep(.15,.7,u)); cc.r=mix(cc.r,.05+(uEnd>.5?.62*g.z*g.x:.24*g.z),uInk*(uTone>0.?step(cb.r,uTone+.03):1.)*smoothstep(0.,.25,u)*(1.-smoothstep(.72,1.,u))); float dk=1.-cc.r; float w=(.45+1.15*sat(dk*1.2)*(.55+.6*h.x))*uFat; if(dk<.16&&cc.g<.1) return;
     vec2 p1=mix(a,b,e1), p0=mix(a,b,e0), d=p1-p0; float L=length(d); vec2 n=L>.01?d/L:vec2(1.,0.); w*=mix(1.,.8,sat(L/60.)); vL=L/w;
     vec2 q=mix(p0-n*w,p1+n*w,position.x)+vec2(-n.y,n.x)*position.y*w; vQ=vec2(mix(-1.,vL+1.,position.x),position.y); vC=vec3(cc.r,cc.g,smoothstep(0.,.06,u)*mix(1.,.78,sat(L/260.)));
     gl_Position=vec4(q.x/640.-1.,1.-q.y/360.,0.,1.); }`,
    f: `in vec3 vC; in vec2 vQ; flat in float vL; void main(){ float dx=max(max(-vQ.x,vQ.x-vL),0.), d=length(vec2(dx,vQ.y)); if(d>1.) discard; float head=mix(.25,1.,sat(vQ.x/max(vL,.001))); vec3 c=mix(vec3(.071,.094,.078),vec3(.60,.65,.60),sat(vC.r*1.1)); c=mix(c,vec3(1.,.667,.212),vC.g); o_=vec4(c,vC.z*head*(1.-d*d*.5)); }` }));
  gm.material.blendSrc = THREE.SrcAlphaFactor; gm.material.blendDst = THREE.OneMinusSrcAlphaFactor; gm.material.blendSrcAlpha = THREE.ZeroFactor; gm.material.blendDstAlpha = THREE.OneFactor; /* the canvas stays closed: no page colour shines through */ gm.frustumCulled = false; S3.add(gm);

  return {
    gl, A, B, P, cam2, grains: gm, ray,
    size(res) { this.aKey = null; gl.setPixelRatio(res); gl.setSize(W, H, false); const k = res > 1 ? Math.max(1, res * .8) : res, w = Math.round(W * k), h = Math.round(H * k); A.setSize(w, h); B.setSize(w, h); R.setSize(Math.round(w / 4), Math.round(h / 4)); P.uRes.value = res; },
    half(rt, k) { const w = Math.round(rt.width * k), h = Math.round(rt.height * k); rt.viewport.set(0, 0, w, h); P.uAK.value = rt === A ? w / rt.width : 1; },
    begin(rt) { if (rt === A) this.aKey = null; gl.setRenderTarget(rt); gl.setClearColor(0xffffff, 1); gl.clear(true, true, false); },
    print(over) { ray.tB.value = P.uOver.value > .5 ? A.texture : B.texture; if (P.uRay.value > 0) { gl.setRenderTarget(R); gl.render(S1, cam2); } gl.setRenderTarget(null); gl.render(S2, cam2); if (P.uGo.value >= 0) gl.render(S3, cam2); if (over) over(); }
  };
}

/** strokes in stage pixels: capsules (x0,y0,x1,y1) (width, tone, amber, alpha). Fill `push`, then draw. */
export function makeInk(max = 400) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', a); g.setAttribute('iQ', b);
  const m = new THREE.Mesh(g, mat({ blend: THREE.NormalBlending, dt: false, dw: false, v: `in vec4 iP,iQ; out vec2 vQ; flat out float vL; out vec3 vC; void main(){ vec2 d=iP.zw-iP.xy; float L=length(d); vec2 n=L>.01?d/L:vec2(1.,0.); float w=iQ.x+.7; vL=L/w; vec2 q=mix(iP.xy-n*w,iP.zw+n*w,position.x)+vec2(-n.y,n.x)*position.y*w; vQ=vec2(mix(-1.,vL+1.,position.x),position.y); vC=iQ.yzw; gl_Position=vec4(q.x/640.-1.,1.-q.y/360.,0.,1.); }`,
    f: `in vec2 vQ; flat in float vL; in vec3 vC; void main(){ float dx=max(max(-vQ.x,vQ.x-vL),0.), d=length(vec2(dx,vQ.y)); float a=smoothstep(1.,.62,d); if(a<.01) discard; o_=vec4(vC.x,vC.y,0.,vC.z*a); }` })); m.frustumCulled = false; m.renderOrder = 60; let n = 0;
  return { mesh: m, clear() { n = 0; }, push(x0, y0, x1, y1, w, tone, amber = 0, al = 1) { if (n >= max) return; a.array.set([x0, y0, x1, y1], n * 4); b.array.set([w, tone, amber, al], n * 4); n++; }, done() { g.instanceCount = n; m.visible = n > 0; a.needsUpdate = b.needsUpdate = true; } };
}
