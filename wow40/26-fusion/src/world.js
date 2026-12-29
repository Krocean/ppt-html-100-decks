import * as THREE from 'three';
import { Bloom, outlineShapes, GLSL } from './fx.js';
import { PI, LIGHT, OUT } from './glsl.js';
import { R0, TAU, WALL, PLASMA, COIL, dee, deeEven, skin, coilGeometry, merge, box, person } from './geo.js';
import glyphs from './glyphs.json';
import man from './man.json';
const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4;

/** uniforms that everything shares */
export const U = { uTime: { value: 0 }, uRing: { value: new V4(0, 0, 0, R0) }, uRingI: { value: 1 }, uKey: { value: .5 }, uKeyDir: { value: new V3(-.35, .55, -.76).normalize() }, uFill: { value: new V3(0, 20, .2) }, uHead: { value: 0 }, uFog: { value: .0 }, uPls: { value: 1 }, uSlip: { value: 0 }, uEven: { value: 0 } }; // uSlip: how far the strands travel along with us (turns), uEven: near tiles that rush past run together in brightness
const GL = [];                                           // every shader material: they all get the shared uniforms
export function material(vert, frag, uniforms = {}, o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...uniforms }, vertexShader: PI.replace(/vec2 strands[\s\S]*?return vec2\(\(s1[^}]*}/, '') + vert, fragmentShader: PI + frag, ...o });
  for (const k in U) m.uniforms[k] = U[k]; GL.push(m); return m;
}
export const FILL = `uniform vec3 uFill;float lit(float ph){float d=mod(ph-uFill.x,TAU);return uFill.y>TAU?1.:smoothstep(uFill.y,uFill.y-uFill.z,d)*smoothstep(0.,uFill.z*.5,d);}`;
export const DEE = `vec2 dee(float a,float k,float d,float th){return vec2(a*cos(th+d*sin(th)),a*k*sin(th));}
vec3 tor(float ph,vec2 q){return vec3((R0+q.x)*cos(ph),q.y,-(R0+q.x)*sin(ph));}`;

/* ---------- the plasma: bright only where you look along its skin, empty inside ---------- */
export function makePlasma(nu = 288, nv = 56) {
  const u = { uAmp: { value: 1 }, uA: { value: 1 }, uDead: { value: new V3(0, 0, .3) }, uMix: { value: 0 }, uIn: { value: 0 }, uShift: { value: 0 }, uClose: { value: 0 } };
  const m = material(`varying vec3 vP,vN;varying vec2 vU;uniform float uA,uTime;uniform vec3 uDead;${DEE}
  vec3 at(float ph,float th){float w=1.+.022*sin(3.*ph-2.*th+uTime*1.1)+.014*sin(7.*ph+3.*th-uTime*1.7);vec2 q=dee(${PLASMA.a}*uA*w,${PLASMA.k},${PLASMA.d},th);return tor(ph,q);}
  void main(){float ph=uv.x*TAU,th=uv.y*TAU;vec3 p=at(ph,th),a=at(ph+.01,th)-p,b=at(ph,th+.02)-p;vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*cross(b,a));vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vN;varying vec2 vU;uniform float uAmp,uMix,uTime,uIn,uClose,uSlip;uniform vec3 uDead;${FILL}
  void main(){float ph=vU.x*TAU;vec3 e=cameraPosition-vP;float D=length(e);e/=D;float f=1.-abs(dot(normalize(vN),e));vec2 s=strands(vU.x-uSlip,vU.y,uTime);
    float rim=pow(f,3.2),rim2=pow(f,9.);float l=lit(ph);
    float dd=abs(mod(ph-uDead.x+3.14159265,TAU)-3.14159265);l*=uDead.y>0.?smoothstep(uDead.y-uDead.z,uDead.y,dd):1.;
    /* the foot of the plasma burns brighter, as it does in the real machine */
    float foot=exp(-pow((vU.y-.735)/.045,2.));
    float I=rim*(.12+1.9*s.x)+rim2*.75+s.x*(.10+.10*uIn)+.012+foot*(.12+s.x*.8)*(.25+.75*f);
    I*=l;float nearC=mix(1.,smoothstep(.6,3.4,D),uIn);
    vec3 c=MAG*I*1.15+WHT*(pow(I,3.)*.5)+CYA*(rim2*.55*(1.-s.y)+pow(f,5.)*.05)*l;
    c=mix(c,CYA*I*1.2+WHT*pow(I,2.6)*.6,uMix);
    gl_FragColor=vec4(c*uAmp*nearC,1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(skin(nu, nv), m); mesh.frustumCulled = false; mesh.renderOrder = 5; return { mesh, u };
}
/* ---------- the first light: one thin thread along the middle of the tube ---------- */
export function makeThread() {
  const u = { uAmp: { value: 1 }, uW: { value: .02 } };
  const m = material(`varying vec2 vU;varying float vD;uniform float uW,uTime;void main(){vU=uv;float ph=uv.x*TAU;float r=R0+sin(ph*9.+uTime*3.)*.05;vec3 c=vec3(r*cos(ph),sin(ph*13.-uTime*2.)*.05,-r*sin(ph));vec4 v=viewMatrix*vec4(c,1.);vD=-v.z;v.xy+=vec2(cos(uv.y*TAU),sin(uv.y*TAU))*(uW+vD*.0008);gl_Position=projectionMatrix*v;}`,
    `varying vec2 vU;varying float vD;uniform float uAmp;void main(){vec3 c=mix(WHT,MAG,smoothstep(2.,26.,vD));gl_FragColor=vec4(c*uAmp*smoothstep(2.5,9.,vD),1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(skin(360, 4), m); mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, u };
}
/* ---------- the wall: tungsten tiles, one by one ---------- */
export function makeWall(cols = 90, rows = 26) {
  const P = deeEven(WALL, rows), n = cols * rows, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 2); let k = 0;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const p = P[j]; A.set([(i + .5) / cols * TAU, j, p.x, p.y], k * 4); B.set([p.nx, p.ny, TAU / cols * (R0 + p.x), p.seg], k * 4); C.set([Math.abs(Math.sin(i * 91.7 + j * 37.3) * 4375.5) % 1, Math.abs(Math.sin(i * 17.1 + j * 71.9) * 9375.5) % 1], k * 2); k++; }
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.BoxGeometry(1, 1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.normal = b.attributes.normal; g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(C, 2)); g.instanceCount = n;
  const u = { uBlow: { value: new V4(0, 0, -1, 1) }, uClip: { value: 99 }, uHot: { value: new V4(0, 0, 0, 0) }, uLamp: { value: 1 } };
  const m = material(`attribute vec4 iA,iB;attribute vec2 iC;varying vec3 vP,vN,vL;varying vec4 vI;varying float vGo;uniform vec4 uBlow;uniform float uTime,uClip;
  mat3 ax(vec3 a,float r){float c=cos(r),s=sin(r),o=1.-c;return mat3(o*a.x*a.x+c,o*a.x*a.y-a.z*s,o*a.z*a.x+a.y*s,o*a.x*a.y+a.z*s,o*a.y*a.y+c,o*a.y*a.z-a.x*s,o*a.z*a.x-a.y*s,o*a.y*a.z+a.x*s,o*a.z*a.z+c);}
  void main(){float ph=iA.x;vec3 er=vec3(cos(ph),0.,-sin(ph)),et=vec3(-sin(ph),0.,-cos(ph)),N=er*iB.x+vec3(0.,iB.y,0.),T=cross(et,N);
    vec3 c=er*(R0+iA.z)+vec3(0.,iA.w,0.);float q=(iC.x-.5)*.10;vec3 s=vec3(iB.z*.955,.34,iB.w*.945);vec3 l=position*s;vec3 off=et*l.x+N*(l.y+.2+q)+T*l.z,nn=et*normal.x+N*normal.y+T*normal.z;
    float dph=abs(mod(ph-uBlow.x+3.14159265,TAU)-3.14159265);float dy=(iA.w-uBlow.y)*.09;float d=sqrt(dph*dph+dy*dy);float t=uBlow.z-d*uBlow.w-iC.y*.07;vGo=1.;
    if(t>0.&&uBlow.z>=0.){vec3 a=normalize(vec3(iC.x-.5,iC.y-.5,fract(iC.x*7.7)-.5)+.01);mat3 M=ax(a,t*(4.+9.*iC.y));off=M*off;nn=M*nn;float hard=exp(-d*3.);
      c+=N*(t*(5.+9.*iC.x)+hard*t*22.)+et*t*(iC.y-.35)*14.+vec3(0.,(iC.y-.4)*6.*t-6.*t*t,0.);vGo=1.-smoothstep(.55,1.25+.5*iC.x,t);vGo*=smoothstep(1.2,4.5,length(c-cameraPosition));off*=vGo;}
    vec3 p=c+off;vP=p;vN=nn;vL=position;vI=vec4(ph,iA.y,iC);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(vGo<=.001||iA.w>uClip)gl_Position=vec4(2.,2.,2.,0.);}`,
    `varying vec3 vP,vN,vL;varying vec4 vI;varying float vGo;uniform float uHead,uPls,uFog,uClip,uLamp,uSlip,uEven;uniform vec4 uBlow,uHot;${LIGHT}${FILL}
  void main(){vec3 v=cameraPosition-vP;float D=length(v);v/=D;vec3 n=normalize(vN);
    /* bevel and scratches */
    vec2 e=abs(vL.xz)*2.;float in1=step(vL.y,-.49);vec2 bv=smoothstep(.86,1.,e)*sign(vL.xz)*in1;vec3 et=vec3(-sin(vI.x),0.,-cos(vI.x));n=normalize(n+et*bv.x*.55+cross(n,et)*bv.y*.55);
    float gr=vn(vec2(vL.x*4.+vI.z*50.,vL.z*70.+vI.w*90.)),cl=vn(vL.xz*5.+vI.zw*40.);float ro=clamp(.34+.3*cl+.14*(gr-.5)+(vI.z-.5)*.25,.12,.95);
    float ev=uEven*smoothstep(20.,6.,D),tw=mix(vI.w,.5,ev),tz=mix(vI.z,.5,ev);vec3 base=TUN*(.62+.75*tw)*(.75+.5*gr);
    float ph=vI.x+vL.x*.07,u=ph/TAU,w=atan(vP.y/${WALL.k},length(vP.xz)-R0)/TAU;float l=lit(ph)*uPls;
    vec2 s=strands(u-uSlip,w+.5,uTime);s=mix(s,vec2(.16,.5),ev*.35);
    vec3 c=vec3(0.);
    /* light of the plasma right in front of the tile: soft, plus the strands passing by */
    float face=.55+.45*abs(dot(n,v));c+=base*mix(MAG,WHT,.06)*l*(.06+.5*s.y*s.y*s.y+4.2*s.x)*face*(.25+1.2*tw);
    vec3 r=reflect(-v,n);float sp=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);c+=mix(MAG,WHT,.3)*l*(sp*(.10+1.5*s.x)*(1.-ro*.7)+.07*s.x*(1.-ro))*(.4+.9*tz);
    c+=CYA*l*sp*.05;
    /* our own small lamp, before there is any other light */
    float hd=uHead/(1.+D*D*.035);c+=base*hd*(vec3(.72,.62,1.)*(.05+.30*pow(max(dot(n,v),0.),1.6)))*(2.2+5.*tw*tw);
    float col=floor(vI.x/TAU*90.),row=floor(vI.y+.5);float port=step(fract(col/3.+.1),.25)*(step(abs(row-3.),.5)+step(abs(row-22.),.5)+step(abs(row-10.),.5)+step(abs(row-16.),.5));c+=mix(CYA,WHT,.25)*port*in1*(1.-smoothstep(.07,.13,abs(vL.z)))*(1.-smoothstep(.40,.46,abs(vL.x)))*(uHead*2.6*(1.-l)+l*2.6)*uLamp;c+=vec3(.55,.45,1.)*hd*pow(max(dot(r,v),0.),6.+22.*(1.-ro))*.55;
    /* edges glow by friction when they fly */
    float fly=smoothstep(0.,.2,uBlow.z)*(1.-vGo);c+=mix(MAG,WHT,.4)*fly*(.4+.8*max(e.x,e.y)*max(e.x,e.y));
    if(uBlow.z>=0.||uClip<50.)c+=base*ringLight(vP,n,v,ro,.8)*(uClip<50.?.35:1.2);
    if(uBlow.z>0.)c*=mix(1.,mix(.5,1.,smoothstep(3.,17.,D)),smoothstep(.45,.75,uBlow.z)); /* a piece that whirls past our nose is dimmer */
    if(uBlow.z<0.&&uClip>50.&&uRingI>0.){vec3 q=ringLight(vP,n,v,ro,.92);float ql=dot(q,vec3(.33));c+=(base*1.4+.004)*q*(.05+.10*smoothstep(1.2,3.6,ql))*(.35+1.1*vI.w*vI.w);}
    if(uHot.w>0.){float dh=abs(mod(vI.x+vL.x*.07-uHot.x+3.14159265,TAU)-3.14159265)*(R0+3.);float q=dh*dh*.10+(vP.y-uHot.y)*(vP.y-uHot.y)*.16;float tq=exp(-q)*(.75+.5*cl)*(.8+.4*vI.w);c+=uHot.w*(MAG*tq*1.1+WHT*pow(tq,3.)*1.1)*(1.-.5*max(bv.x*bv.x,bv.y*bv.y));}
    if(uClip<50.)c+=base*vec3(.4,.7,1.)*uKey*(.10+.5*pow(max(dot(n,uKeyDir),0.),2.));
    c*=exp(-D*uFog);c+=VOI*.5;${OUT}}`, u, { side: THREE.FrontSide });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; return { mesh, u };
}
/* ---------- writing on the curved wall ---------- */
export function wallPatch(tex, o) {
  const u = { map: { value: tex }, uAt: { value: new V4(o.ph, o.w, o.y || 0, o.h) }, uCol: { value: new V3(1, .8, .95) }, uAmp: { value: 1 }, uGap: { value: o.gap ?? .1 }, uDraw: { value: 1 }, uMode: { value: o.mode || 0 } };
  const m = material(`varying vec2 vU;varying float vPh;uniform vec4 uAt;uniform float uGap;${DEE}void main(){vU=uv;float ph=uAt.x+(.5-uv.x)*uAt.y;vPh=ph;float y=uAt.z+(uv.y-.5)*uAt.w;float th=asin(clamp(y/${(WALL.a * WALL.k).toFixed(4)},-.98,.98));vec2 q=dee(${WALL.a}-uGap,${WALL.k},${WALL.d},th);q.y=y;gl_Position=projectionMatrix*viewMatrix*vec4(tor(ph,q),1.);}`,
    `varying vec2 vU;varying float vPh;uniform sampler2D map;uniform vec3 uCol;uniform float uAmp,uDraw,uMode,uPls;uniform vec4 uAt;${FILL}
    void main(){float l=lit(vPh)*uPls;if(uMode>.5){ /* the ruler: one stroke per second */
        float s=(uAt.x+uAt.y*.5-vPh)*0.+degrees(vPh);float f=abs(fract(s+.5)-.5),w=max(fwidth(s),.0001);float s0=floor(s+.5);float t10=1.-step(.5,mod(s0,10.)),t5=1.-step(.5,mod(s0,5.));float len=mix(mix(.34,.55,t5),1.,t10);
        float a=smoothstep(.10+w,.10,f)*step(1.-vU.y,len)*min(1.,.12/w+.2);float on=step(s,uDraw);if(a<.02)discard;gl_FragColor=vec4(mix(CYA*.35,WHT*1.5,on)*a*uAmp,a);return;}
      vec4 t=texture2D(map,vU);float a=t.a;if(a<.02)discard;gl_FragColor=vec4(uCol*uAmp*t.rgb,a);}`, u, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, o.seg || 24, 10), m); mesh.frustumCulled = false; mesh.renderOrder = 3; return { mesh, u };
}
/* ---------- metal bodies lit by the ring: magnets, stands, people ---------- */
export const SOLID = (extra = '') => `varying vec3 vP,vN,vW;varying vec4 vI;uniform vec3 uSpot;uniform vec4 uSpotC;uniform float uSolid;${LIGHT}
  void main(){vec3 v=cameraPosition-vP;float D=length(v);v/=D;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
    float gr=vn(vP.xy*vec2(7.,1.6)+vP.z*3.),big=vn(vP.zy*.7+vP.x*.6);float ro=.42+.3*(big-.5)+.2*(gr-.5);
    vec3 base=TUN*(.55+.5*big)*(.85+.3*gr);
    /* bands and bolts along the magnet */
    float b=vW.x*36.;float fb=abs(fract(b)-.5);float band=smoothstep(.44,.47,fb);base*=1.-.55*band;vec2 bl=vec2((fract(b)-.5)*1.15,abs(vW.y)>.98?vW.z*.6:vW.y*.62);float bolt=smoothstep(.085,.06,length(vec2(abs(bl.x)-.26,abs(bl.y)-.42)));base=mix(base,base*2.2,bolt*step(.001,abs(vW.y)));ro-=bolt*.15;
    vec3 c=base*.04*vec3(.5,.5,1.);vec3 L=ringLight(vP,n,v,ro,.85);c+=base*L*L*.30+base*L*.16+L*L*.006;
    float k=max(dot(n,uKeyDir),0.),fr=pow(1.-max(dot(n,v),0.),4.);vec3 h=normalize(uKeyDir+v);c+=uKey*(base*k*vec3(.35,.8,1.)*1.6+CYA*.55*pow(max(dot(n,h),0.),30.)+CYA*fr*.22*(.3+k));
    vec3 sl=uSpot-vP;float sd=length(sl);sl/=sd;c+=base*uSpotC.rgb*uSpotC.a*(max(dot(n,sl),0.)*.9+.1+pow(max(dot(normalize(sl+v),n),0.),24.)*1.2)/(1.+sd*sd*.02);
    ${extra}
    c*=exp(-D*uFog*.35);${OUT}}`.replace('uniform float uSolid;', 'uniform float uSolid,uFog;');
export const SPOT = { uSpot: { value: new V3(0, 0, 0) }, uSpotC: { value: new V4(1, 1, 1, 0) }, uSolid: { value: 1 } };
export function makeCoils(max = 40) {
  const g = coilGeometry(), mesh = new THREE.InstancedMesh(g, null, max), look = new Float32Array(max * 4).fill(0); g.setAttribute('iK', new THREE.InstancedBufferAttribute(look, 4)); // x: ghost 0..1, y: heat, z: seed, w: alpha of the ghost
  mesh.material = material(`attribute vec3 way;attribute vec4 iK;varying vec3 vP,vN,vW;varying vec4 vI;void main(){vec4 w=instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vW=way;vI=iK;gl_Position=projectionMatrix*viewMatrix*w;}`,
    SOLID(`if(vI.x>.01){float ed=max(smoothstep(.90,.985,abs(vW.y)),smoothstep(.86,.97,abs(vW.z)));float ln=smoothstep(.40,.5,abs(fract(vW.x*72.)-.5));vec3 gh=CYA*(ed*.9+.05+ln*.10)*vI.w;if(vI.x>.5&&h21(gl_FragCoord.xy)>.35+ed)discard;c=mix(c,gh,vI.x);}float inn=step(vW.y,-.98);if(uRingI>.01&&uRing.y<.5){vec3 q=(vP-uRing.xyz)*(R0/uRing.w),rr=reflect(-v,n);q+=rr*1.7;vec2 st=strands(atan(-q.z,q.x)/TAU+.5,atan(q.y/1.4,length(q.xz)-R0)/TAU+.5,uTime);c+=inn*uRingI*mix(MAG,WHT,.4)*(st.x*st.x*(1.-ro)*.9+.05*st.y*st.y);}c+=mix(MAG,WHT,.4)*vI.y*(.2+pow(1.-abs(dot(n,v)),2.));`), SPOT, { side: THREE.DoubleSide });
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.look = look; return mesh;
}
export function solidMesh(geo) {
  const m = material(`attribute vec3 way;varying vec3 vP,vN,vW;varying vec4 vI;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vW=vec3(way.x,0.,0.);vI=vec4(0.);gl_Position=projectionMatrix*viewMatrix*w;}`, SOLID(), SPOT, { side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = 1; return mesh;
}
/* ---------- the hall ---------- */
export function makeHall() {
  const grp = new THREE.Group(), u = { uHall: { value: 1 }, uLamps: { value: 1 }, uTick: { value: 48 } };
  const fl = new THREE.Mesh(new THREE.CircleGeometry(120, 64).rotateX(-Math.PI / 2).translate(0, -8.6, 0), material(`varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP;uniform float uHall,uTick,uFog;${LIGHT}
    void main(){vec3 v=cameraPosition-vP;float D=length(v);v/=D;float r=length(vP.xz),an=atan(-vP.z,vP.x);
      vec2 g=abs(fract(vP.xz/3.2)-.5);vec2 fw=fwidth(vP.xz/3.2);float line=max(smoothstep(.5-.012-fw.x,.5,g.x),smoothstep(.5-.012-fw.y,.5,g.y))*exp(-D*.02);
      float n1=vn(vP.xz*.55),n2=vn(vP.xz*vec2(3.,.7));float ro=.2+.45*n1;
      vec3 base=TUN*(.35+.25*n1+.1*n2)*(1.-.6*line);
      /* the ring seen in the polished floor */
      vec3 q=vP-uRing.xyz;float h=q.y;vec3 rr=reflect(-v,normalize(vec3((n1-.5)*.05,1.,(n2-.5)*.05)));float t=-h/max(rr.y,.02);vec3 m=q+rr*t;float md=(length(m.xz)-uRing.w);float w=2.1+ro*3.2;float refl=exp(-md*md/(w*w));
      float fres=.10+.9*pow(1.-max(v.y,0.),4.);
      /* pool of light under it, with the shadows of the magnets */
      float pd=(length(q.xz)-uRing.w)/uRing.w*13.;float pool=1./(1.+pd*pd*.05);float sh=1.-.62*smoothstep(.36,.47,abs(fract(an/TAU*16.)-.5))*smoothstep(3.,9.,abs(pd));
      vec3 c=base*mix(MAG,WHT,.06)*pool*sh*.85*uRingI+mix(MAG,WHT,.12)*refl*fres*uRingI*(.5-.34*ro)*sh;
      c+=base*vec3(.3,.6,1.)*.10*uKey;
      c*=uHall*exp(-max(D-30.,0.)*.018);c+=VOI*uHall;${OUT}}`, u)); fl.renderOrder = 0; grp.add(fl);
  const wa = new THREE.Mesh(new THREE.CylinderGeometry(66, 66, 90, 96, 1, true).translate(0, 36, 0), material(`varying vec3 vP;varying vec2 vU;void main(){vU=uv;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP;varying vec2 vU;uniform float uHall,uLamps;${LIGHT}
    void main(){float x=vU.x*96.,y=vP.y/5.;float fx=fwidth(x),fy=fwidth(y);float col=smoothstep(.40-fx,.40+fx,abs(fract(x)-.5)),bay=step(.8,fract(floor(x)/6.)+.001);
      float gal=smoothstep(.06+fy,.06,abs(fract(y/2.)-.12))*1.,rail=smoothstep(.02+fy,.02,abs(fract(y/2.)-.24));
      float lampx=abs(fract(x/2.)-.5)*2.,id=h21(floor(vec2(x/2.,y/2.)));float lamp=smoothstep(.10,.02,length(vec2((fract(x/2.)-.5)*8.6,(fract(y/2.)-.30)*10.)))*step(.62,id);
      float up=exp(-max(vP.y+8.,0.)*.026);vec3 base=TUN*(.35+.5*col+.25*bay+.6*gal);
      vec3 c=base*mix(MAG,WHT,.1)*uRingI*.12*up+base*vec3(.4,.7,1.)*.035*uKey+CYA*rail*.012*uKey;c*=uHall;c+=VOI*uHall*.8;c+=mix(CYA,WHT,.55)*lamp*(.9+.5*id)*.9*uLamps;${OUT}}`, u, { side: THREE.BackSide })); wa.renderOrder = 0; grp.add(wa);
  /* stands, struts, cable trays, a gantry: what tells how big it is */
  const L = []; for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, c = Math.cos(a), s = -Math.sin(a); L.push(box(1.5, 2.2, 1.5, c * (R0 + 1.2), -7.6, s * (R0 + 1.2), a)); L.push(box(.35, 1.4, .35, c * (R0 + 4.6), -7.9, s * (R0 + 4.6), a)); }
  const stand = solidMesh(merge(L)); grp.add(stand);
  const G = []; for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) G.push(box(.5, 34, .5, s * 29, 8.4, -32 + i * 9)); G.push(box(1.1, .5, 84, s * 29, 11, 2), box(.16, .16, 84, s * 27.6, 12.3, 2), box(3, .22, 84, s * 28, 11.1, 2)); }
  G.push(box(60, 1.3, 1.1, 0, 25, -8), box(60, 1.3, 1.1, 0, 25, -4.6), box(3.4, 1.6, 4.6, 7.5, 24.6, -6.3), box(.14, 9, .14, 7, 20, -6.3), box(.14, 9, .14, 8, 20, -6.3)); const gan = solidMesh(merge(G)); grp.add(gan);
  /* one person at the true size: the magnet of the real machine is 4.2 m tall, here 13.8, so 1.7 m is 5.6 */
  const p = new THREE.Mesh(person(man), material(`attribute vec3 way;varying vec3 vP,vN,vL;varying float vM;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vM=way.x;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vN,vL;varying float vM;uniform float uHall;${LIGHT}
    void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);vec3 left=normalize(vec3(v.z,0.,-v.x))*-1.;float nl=dot(n,left),e=pow(1.-max(dot(n,v),0.),2.6),e2=e*e;
      float hat=step(.5,vM)*step(vM,1.5),band=step(1.5,vM)*step(vM,2.5);float cl=vn(vL.xy*vec2(46.,60.)+vL.z*40.);
      vec3 hot=mix(MAG,WHT,.18),c=vec3(.0042,.0024,.0075)*(.6+.8*cl);
      float rim=smoothstep(.15,.95,nl);c+=hot*rim*(e*3.2+e2*9.)*(.7+.3*cl)*uRingI;c+=hot*max(nl-.35,0.)*.012*uRingI;
      c+=hot*smoothstep(.2,.95,-nl)*e2*.30*uRingI;                       /* the far side: only a breath of it */
      c+=hat*(mix(MAG,WHT,.35)*(.006+.014*max(n.y,0.)+.10*pow(max(dot(n,normalize(left*.9+vec3(0.,.8,0.)+v*.5)),0.),9.))*uRingI);
      c+=band*mix(MAG,WHT,.55)*(.02+.30*pow(max(nl,0.),2.)+.03*max(dot(n,v),0.))*uRingI;
      c+=CYA*pow(max(dot(n,normalize(uKeyDir+v)),0.),18.)*.035*uKey;c+=CYA*rim*e*.9*uKey*(1.-clamp(uRingI*1.3,0.,1.));c*=min(uHall*uHall,1.);c+=hat*hot*(.006+.022*max(n.y,0.))*uRingI;c-=vec3(.050,.016,.046)*uRingI*(1.-.7*hat)*(1.-clamp(rim*e*4.,0.,1.));gl_FragColor=vec4(c,1.);/* a little below zero: the haze of the ring does not wash him out */}`, u)); p.frustumCulled = false; p.renderOrder = 1;
  p.scale.setScalar(5.6); p.position.set(-5.5, 0, 0); p.rotation.y = .2;
  const cat = new THREE.Group(), K = [box(26, .22, 2.3, 4, -.11, 0), box(26, .14, .14, 4, 3.38, -1.03), box(26, .09, .09, 4, 1.75, -1.03), box(26, .34, .05, 4, .17, -1.08)]; for (let i = 0; i < 9; i++) K.push(box(.12, 3.4, .12, -8.6 + i * 3.1, 1.7, -1.03)); K.push(box(.4, 12, .4, -7.5, -6.2, 0), box(.4, 12, .4, 6.5, -6.2, 0));
  cat.add(solidMesh(merge(K)), p); cat.position.set(12.0, 4.6, 19.6); cat.rotation.y = .16; grp.add(cat);
  return { grp, u, fl, wa, stand, gan, man: p, cat };
}
/* ---------- 48초: a body of white fire ---------- */
export function makeDigits() {
  const grp = new THREE.Group(), all = {}, u = { uAmp: { value: 1 }, uCool: { value: 0 }, uCut: { value: 1 } };
  const m = material(`varying vec3 vP,vN,vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vN,vL;uniform float uAmp,uCool,uCut,uFog;${LIGHT}
    void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);float face=smoothstep(.75,.97,n.z);if(vL.y>uCut)discard;
      float a=vL.y*9.+vL.x*3.;float n1=vn(vec2(a-uTime*.9,vL.x*1.6-vL.y*.8+uTime*.25)),s=pow(1.-abs(2.*n1-1.),5.);float n2=vn(vec2(a*2.3+uTime*1.3,vL.x*3.));s+=.6*pow(1.-abs(2.*n2-1.),7.);
      float g=smoothstep(-.1,.75,vL.y);
      float bev=smoothstep(.30,.62,n.z)*(1.-smoothstep(.93,.995,n.z));
      vec3 hot=mix(mix(MAG,WHT,.06)*.55,mix(MAG,WHT,.62)*.52,smoothstep(.0,.66,vL.y))*(.55+.6*n1)+mix(MAG,WHT,.8)*s*1.0;hot+=WHT*smoothstep(.06,.0,uCut-vL.y)*3.*step(uCut,.98);
      hot=mix(hot,WHT*1.9,bev);face=max(face,bev);
      vec3 side=mix(MAG*.55,VOI,smoothstep(.02,-.55,vL.z))*(.5+.7*s)+TUN*ringLight(vP,n,v,.35,.9)*.9;
      vec3 metal=TUN*(.4+ringLight(vP,n,v,.4,.85)*1.3)+TUN*uKey*.5*max(dot(n,vec3(-.3,.6,.7)),0.);
      vec3 c=mix(mix(side,hot,face)*uAmp,metal,uCool);${OUT}}`, u);
  for (const g of glyphs.glyphs) { const one = { ...glyphs, glyphs: [g] }, { shapes } = outlineShapes(THREE, one), geo = new THREE.ExtrudeGeometry(shapes, { depth: .24, bevelEnabled: true, bevelThickness: .022, bevelSize: .016, bevelSegments: 1, curveSegments: 5 }); geo.translate(0, 0, -.275); all[g.ch] = { geo, adv: g.adv }; }
  const slots = [0, 1, 2].map(() => { const x = new THREE.Mesh(all['0'].geo, m); x.frustumCulled = false; x.renderOrder = 2; grp.add(x); return x; });
  const set = n => { n = Math.max(0, Math.min(99, Math.floor(n))); const t = String(n), a = [t.length > 1 ? t[0] : '', t[t.length - 1], '초'], w = [.80, .80, 1.12], tot = w[0] + w[1] + w[2] + .06; let x = -tot / 2; a.forEach((ch, i) => { const s = slots[i]; s.visible = !!ch; if (ch) { s.geometry = all[ch].geo; s.position.x = x + (w[i] - all[ch].adv) / 2 + (i === 2 ? .06 : 0); } x += w[i]; }); };
  set(48); return { grp, u, set, m };
}
/* ---------- the dial: sixty strokes around the ring, and the hand ---------- */
export function makeDial() {
  const u = { uSec: { value: 48 }, uHand: { value: 0 }, uAmp: { value: 1 } }, g = new THREE.RingGeometry(9.6, 16.6, 180, 1).rotateX(-Math.PI / 2);
  const m = material(`varying vec3 vL;void main(){vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying vec3 vL;uniform float uSec,uHand,uAmp;
    void main(){float r=length(vL.xz),s=fract(atan(vL.x,-vL.z)/TAU+1.)*60.;float s0=floor(s+.5),f=abs(s-s0);float big=1.-step(.5,mod(s0,5.));float w=fwidth(s);if(w>1.)w=.05;s0=mod(s0,60.);
      float a=smoothstep(mix(.10,.17,big)+w,mix(.10,.17,big),f)*step(mix(13.6,12.6,big),r)*step(r,15.6);float on=step(s0,uSec+.001)*step(.5,s0);
      vec3 c=mix(CYA*.16,mix(MAG,WHT,.8)*1.5,on)*a;float d=mod(uHand-s+60.,60.);float hd=min(d,60.-d);c+=WHT*2.4*smoothstep(.09+w,.05,hd)*step(9.9,r)*step(r,16.3)+mix(MAG,WHT,.3)*.5*exp(-d*.55)*step(12.6,r)*step(r,15.6);
      gl_FragColor=vec4(c*uAmp,1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m); mesh.position.y = 4.75; mesh.frustumCulled = false; mesh.renderOrder = 6; return { mesh, u };
}
/* ---------- renderer and finish ---------- */
export function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.setClearColor(0x000000, 1); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
  const V = { uRush: { value: new V3(0, 0, 0) }, uSat: { value: 1 }, uExp: { value: 1 }, uFlash: { value: 0 }, uT: { value: 0 }, uVig: { value: 1 }, uFlood: { value: new V3(0, 0, 0) }, uQ: { value: Array.from({ length: 5 }, () => new V4()) }, uQA: { value: new Float32Array(5) } };
  const bloom = new Bloom(THREE, r, { levels: 6, samples: 4, uniforms: 'uniform vec3 uRush;uniform float uSat,uExp,uFlash,uT,uVig;uniform vec3 uFlood;uniform vec4 uQ[5];uniform float uQA[5];' + GLSL.aces, values: V, finish: `
  vec3 finish(vec3 c,vec2 uv){
    if(uRush.z>.002){vec2 d=(uv-uRush.xy)*uRush.z;vec3 s=c;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=1;i<8;i++){vec2 q=uv-d*(float(i)-j)*.143;s+=texture2D(a,q).rgb+texture2D(b,q).rgb*.35;}c=s/8.;}
    float r=length((uv-.5)*vec2(1.78,1.));c*=mix(1.,1.-.46*smoothstep(.45,1.15,r),uVig);c*=uExp;
    vec2 px=vec2(uv.x*1280.,(1.-uv.y)*720.);for(int i=0;i<5;i++)if(uQA[i]>.002){vec2 q=max(abs(px-uQ[i].xy)-uQ[i].zw,0.);float m=1.-smoothstep(0.,130.,length(q));c*=1.-uQA[i]*m;}
    c=max(c,vec3(0.));c+=uFlash*vec3(1.,.8,.95);if(uFlood.z>0.){vec2 w=(uv-.5)*vec2(1.78,1.);float q=length(w*vec2(1.,1.06));float k=smoothstep(uFlood.x,uFlood.x+.06+uFlood.x*.12,q)*(1.-smoothstep(uFlood.y,uFlood.y+.2,q));c=mix(c,vec3(.75,.20,.62),k*uFlood.z);}
    c=aces(c*.92);c=toSrgb(c);float g=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT*7.)*61.,vec2(.06711056,.00583715))));c+=(g-.5)*(.012+.012*(1.-max(c.r,c.b)));return c;}` });
  return { r, bloom, V };
}
export { THREE, V2, V3, V4, R0, TAU };
