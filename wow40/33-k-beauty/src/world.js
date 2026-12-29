/* world.js : one sheet of cream seen by a moving camera.
 *  field pass   what the cream does at every point of the sheet: displacement (x, y, height), serum on top, colour, gloss
 *  normal pass  the slope of it
 *  aux pass     soft shadow, hollow darkness, how far a point stands above its surroundings
 *  sheet        a fine grid laid over what the camera sees, lifted by the field (real silhouettes, real overlaps)
 *  drops        lenses: rays go through an ellipsoid of serum and read the picture behind it, upside down where physics says so
 */
import * as THREE from 'three';
import { NOISE, OUT, LIT } from './glsl.js';
import { FIELD } from './field.js';
import { SECTION } from './section.js';
export const col = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };   // linear
const FW = 1152, FH = 648, AW = 480, AH = 270;
const NDC = { x: 1.18, y0: -1.3, y1: 1.12 };
export const ND = 6;                                       // drops
const vsq = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const GRID = `uniform vec3 uCam,uR0,uRx,uRy;uniform mat4 uVP;uniform float uFar;
vec2 ground(vec2 uv){vec2 n=vec2((uv.x*2.-1.)*${NDC.x},mix(${NDC.y0},${NDC.y1},uv.y));vec3 d=uR0+uRx*n.x+uRy*n.y;float k=length(d.xy)*uCam.z/uFar;float t=uCam.z/max(-d.z,k+1e-5);return uCam.xy+d.xy*t;}
vec2 gridUV(vec2 p){vec4 c=uVP*vec4(p,0.,1.);vec2 n=c.xy/max(c.w,1e-3);return vec2(n.x/${NDC.x}*.5+.5,(n.y-(${NDC.y0}))/${NDC.y1 - NDC.y0});}`;

export class World {
  constructor(canvas) {
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    const f32 = gl.extensions.has('EXT_color_buffer_float') && gl.extensions.has('OES_texture_float_linear'), type = f32 ? THREE.FloatType : THREE.HalfFloatType;
    const opt = { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rtF = new THREE.WebGLRenderTarget(FW, FH, { ...opt, count: 2 });
    this.rtN = new THREE.WebGLRenderTarget(FW, FH, { ...opt, type: THREE.HalfFloatType });
    this.rtF2 = new THREE.WebGLRenderTarget(FW / 2, FH / 2, { ...opt, count: 2 }); this.rtN2 = new THREE.WebGLRenderTarget(FW / 2, FH / 2, { ...opt, type: THREE.HalfFloatType });   // for the page whose sheet is a bare floor
    this.rtA = new THREE.WebGLRenderTarget(AW, AH, { ...opt, type: THREE.HalfFloatType });
    this.rtS = new THREE.WebGLRenderTarget(1280, 720, { samples: 4, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const V = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
    this.cam = new THREE.PerspectiveCamera(32, 16 / 9, .1, 400);
    const u = this.u = {
      uCam: V(), uR0: V(), uRx: V(), uRy: V(), uVP: { value: new THREE.Matrix4() }, uFar: { value: 60 }, uTime: { value: 0 },
      uL: V(-.45, .55, .62), uKey: V(1, 1, 1), uAmb: V(1, 1, 1), uSkyT: V(1, 1, 1), uSkyB: V(1, 1, 1), uSoft: { value: new THREE.Vector4(.5, .5, .1, 8) },
      uBg0: V(), uBg1: V(), uFog: { value: new THREE.Vector3(30, 60, 0) },
      tF: { value: this.rtF.textures[0] }, tC: { value: this.rtF.textures[1] }, tN: { value: this.rtN.texture }, tA: { value: this.rtA.texture }, tS: { value: this.rtS.texture },
      uDrop: { value: Array.from({ length: ND }, () => new THREE.Vector4()) }, uDropB: { value: Array.from({ length: ND }, () => new THREE.Vector4()) },
      uAn: { value: 20 }, uFx: { value: 1 / FW }, uRes: { value: new THREE.Vector2(1280, 720) }
    };
    this.pass = (frag, extra = {}) => { const mat = new THREE.ShaderMaterial({ uniforms: { ...u, ...extra }, vertexShader: vsq, fragmentShader: frag, depthTest: false, depthWrite: false, glslVersion: extra.__3 ? THREE.GLSL3 : null }); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); return { mat, s }; };
    this.ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    /* field */
    this.fu = {};                                          // the uniforms of field.js, filled by the deck
    const FU = FIELD.uniforms(THREE); Object.assign(this.fu, FU);
    /* One program for every two neighbouring scenes. With all nine scenes in one program Windows needed fifteen seconds to translate it, and the opening waited for that.
     * p: the first scene of the pair. A page at rest borrows the program of the turn that leads to it; scene 3 stands on the card of scene 2 */
    const fields = {}, HOME = { 1: 1, 2: 1, 3: 1, 4: 4, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8 }, all = { ...u, ...FU };
    this.fieldNow = () => { const a = FU.uA.value, b = FU.uB.value, p = a === b ? HOME[a] : a; if (a === b) FU.uM.value = a === p ? 0 : 1; return fields[p] ||= this.fieldOf(p); };
    this.fieldOf = p => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: all, defines: { FA: 'f' + p, FB: 'f' + (p + 1), uMode: p }, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;in vec2 vUv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform float uTime;${GRID}${NOISE}${OUT}${FIELD.glsl}
void main(){vec2 g=ground(vUv);F f=field(g);o0=vec4(f.o,f.s);o1=vec4(f.a,f.g);}` });
    this.fieldS = new THREE.Scene(); { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2)); const m = this.fieldM = new THREE.Mesh(g, this.fieldNow()); m.frustumCulled = false; this.fieldS.add(m); }

    /* normals: xyz of the visible surface (cream + serum), w = slope of the bed under the serum along the light */
    this.nrm = this.pass(`varying vec2 vUv;uniform sampler2D tF;uniform vec3 uL;${GRID}
vec3 P(vec2 uv,out float b){vec4 f=texture2D(tF,uv);b=f.z;return vec3(ground(uv)+f.xy,f.z+f.w);}
void main(){vec2 e=vec2(1.4/${FW}.,1.4/${FH}.);float a,b,c,d;vec3 dx=P(vUv+vec2(e.x,0.),a)-P(vUv-vec2(e.x,0.),b),dy=P(vUv+vec2(0.,e.y),c)-P(vUv-vec2(0.,e.y),d);
vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,1e-9));vec2 g=vec2((a-b)/max(length(dx.xy),1e-4),(c-d)/max(length(dy.xy),1e-4));gl_FragColor=vec4(n,-dot(g,uL.xy));}`);

    /* soft shadow (x), hollow (y), height above the surroundings (z) */
    this.aux = this.pass(`varying vec2 vUv;uniform sampler2D tF;uniform vec3 uL;uniform vec2 uAuxR;uniform float uAn;${GRID}
float H(vec2 p){vec4 f=texture2D(tF,clamp(gridUV(p),.001,.999));return f.z+f.w;}
void main(){if(uAn<.5){gl_FragColor=vec4(1.,1.,0.,1.);return;}vec2 g=ground(vUv);vec4 f=texture2D(tF,vUv);vec3 p=vec3(g+f.xy,f.z+f.w);float sh=1.,dt=uAuxR.x/16.;
for(int i=1;i<=16;i++){float t=dt*float(i)*(.35+.65*float(i)/16.);vec3 q=p+uL*t;float d=q.z-H(q.xy);sh=min(sh,.5+.5*clamp((d+.02)/(t*.30+.03),-1.,1.));}
float ao=0.,m=0.;for(int i=0;i<20;i++){float wt=clamp(uAn-float(i),0.,1.);if(wt<=0.)break;float a=float(i)*2.399+.3,r=uAuxR.y*(.14+.86*sqrt((float(i)+.5)/uAn));vec2 o=vec2(cos(a),sin(a))*r;float h=H(p.xy+o);ao+=clamp((h-p.z)/r,-.0,1.3)*wt;m+=h*wt;}
gl_FragColor=vec4(smoothstep(0.,1.,sh),clamp(1.-ao/uAn*1.45,.0,1.),(p.z-m/uAn),1.);}`, { uAuxR: { value: new THREE.Vector2(3, .5) } });

    /* the sheet */
    this.scene = new THREE.Scene();
    const grid = (NX, NY) => { const geo = new THREE.BufferGeometry(), pos = new Float32Array(NX * NY * 3), idx = new Uint32Array((NX - 1) * (NY - 1) * 6);
    for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++) { pos[k++] = i / (NX - 1); pos[k++] = j / (NY - 1); pos[k++] = 0; }
    for (let j = 0, k = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; idx[k++] = a; idx[k++] = a + 1; idx[k++] = a + NX; idx[k++] = a + 1; idx[k++] = a + NX + 1; idx[k++] = a + NX; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(.5, .5, 0), Math.SQRT1_2); return geo; };
    this.geoH = grid(448, 336); this.geoL = grid(96, 72); const geo = this.geoH;
    this.sheetU = { uThin: { value: .55 }, tP: { value: null }, uPrint: { value: 0 }, uPK: { value: 0 }, uPrintR: { value: new THREE.Vector4(-8, -4.5, 16, 9) }, uInk: V(.2, .02, .03), uSkin: { value: 0 }, uAb: V(1.85, 8.3, 26), uGlo: { value: 1 }, uGlx: { value: new THREE.Vector2(-9, 0) } };
    this.sheet = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...u, ...this.sheetU },
      vertexShader: `varying vec2 vG;varying vec3 vP;uniform sampler2D tF;${GRID}void main(){vG=position.xy;vec4 f=texture2D(tF,vG);vP=vec3(ground(vG)+f.xy,f.z+f.w);gl_Position=uVP*vec4(vP,1.);}`,
      fragmentShader: `varying vec2 vG;varying vec3 vP;uniform sampler2D tF,tC,tN,tA,tP;uniform float uThin,uPrint,uPK,uSkin,uTime;uniform vec4 uPrintR;uniform vec3 uCam,uBg0,uBg1,uFog,uInk;uniform vec2 uGlx;uniform vec3 uAb;uniform float uGlo;uniform vec2 uRes;uniform vec4 uDrop[${ND}],uDropB[${ND}];${NOISE}${OUT}${LIT}
void main(){vec4 f=texture2D(tF,vG),c=texture2D(tC,vG),n4=texture2D(tN,vG),a=texture2D(tA,vG);vec3 N=normalize(n4.xyz),V=normalize(uCam-vP);
if(!gl_FrontFacing)N=N;float s=max(f.w,0.);float sh=a.x,ao=a.y;vec3 alb=c.rgb;
if(uSkin>0.){vec2 q=vP.xy*4.6+.3*sn(vP.xy*2.);float g=0.;vec2 ip=floor(q),fp=fract(q);float m1=9.,m2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 r=o+hash22(ip+o)-fp;float d=dot(r,r);if(d<m1){m2=m1;m1=d;}else if(d<m2)m2=d;}g=smoothstep(0.,.22,sqrt(m2)-sqrt(m1));alb*=mix(1.,mix(.925,1.012,g),uSkin);}
if(uPrint>0.){vec2 q=(vP.xy-uPrintR.xy)/uPrintR.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec3 pt=texture2D(tP,q).rgb;float k=max(pt.r,mix(pt.g,pt.b,uPK))*uPrint;alb=mix(alb,uInk,k);}}
float thick=s*1.0;vec3 T=exp(-uAb*thick);float wet=smoothstep(.0,.05,s);
/* drops: a dark foot, and inside it the light the drop has gathered */
vec3 mul=vec3(1.),add=vec3(0.);for(int i=0;i<${ND};i++){vec4 d=uDrop[i];if(d.w<=0.)continue;float hz=max(d.z-vP.z,0.);vec2 sd=uL.xy/max(uL.z,.2);vec2 q=vP.xy-d.xy+sd*hz*.75;vec2 ax=normalize(sd);vec2 e=vec2(dot(q,ax)/(1.+.25*length(sd)),dot(q,vec2(-ax.y,ax.x)))/d.w;float r=length(e),lift=clamp((d.z-uDropB[i].x)/d.w,0.,2.);float soft=.16+.5*lift;
 float foot=1.-smoothstep(1.-soft,1.+soft,r);vec2 fc=e+vec2(.34,0.);float ca=exp(-dot(fc,fc)*5.5)*1.5+.55*exp(-pow((length(fc)-.52)/.16,2.));float A=uDropB[i].y;ca*=uDropB[i].z;
 mul*=mix(vec3(1.),mix(vec3(.74,.40,.27),vec3(1.10,.58,.21),clamp(ca,0.,1.)),foot*A);add+=vec3(1.,.42,.07)*ca*foot*A*.30/(1.+lift*1.5);}
float inner=clamp(n4.w,-1.5,1.5);vec3 bed=alb*T;
vec3 col=cream(wet>.5?normalize(mix(N,vec3(0.,0.,1.),.45)):N,V,bed,c.a*(1.-wet),mix(sh,1.,wet*.55),mix(ao,1.,wet*.6),a.z*uThin*(1.-wet));
if(wet>0.){float g=1.+.55*inner*smoothstep(0.,.3,s);col*=mix(1.,max(g,1.-.65*uGlo)*1.25,wet);float F=fres(dot(N,V),.04);col+=wet*envB(reflect(-V,N),.02,vec4(.16,.34,.05,16.))*F*mix(.5,1.,sh)*uGlo;
/* the light of a window lying across the liquid: two panes, slanting over both lines */
if(uGlx.y>0.){float gx=vP.x*.80+vP.y*.60-uGlx.x;float gl=smoothstep(.80,.62,abs(gx))+.75*smoothstep(.26,.14,abs(gx-1.28));col+=vec3(1.,.95,.86)*gl*uGlx.y*wet*smoothstep(.05,.20,s)*mix(.55,1.,sh)*(.86+.14*sn(vP.xy*1.7+uTime*.4));}}
col=col*mul+alb*add*mix(1.,.6,wet);
float fz=length(vP-uCam);float fg=smoothstep(uFog.x,uFog.y,fz);col=mix(col,mix(uBg1,uBg0,smoothstep(.35,1.1,gl_FragCoord.y/uRes.y)),fg);
gl_FragColor=vec4(fin(col),1.);}` })); this.sheet.frustumCulled = false; this.sheet.renderOrder = 9; this.scene.add(this.sheet);
    /* solid things: lacquer, glaze, plastic */
    this.solid = (o = {}) => { const w = { uCol: V(...(o.col || [1, 1, 1])), uGl: { value: o.gloss ?? .9 }, uF0: { value: o.f0 ?? .05 }, uSss: { value: o.sss ?? 0 } }; const m = new THREE.ShaderMaterial({ side: o.side ?? THREE.DoubleSide, uniforms: { ...u, ...w, ...(o.uniforms || {}) }, defines: o.defines || {},
      vertexShader: `varying vec3 vP,vN;varying vec2 vU;varying vec3 vI;${o.vhead || ''}void main(){vU=uv;vI=vec3(1.);vec3 p=position,n=normal;${o.vert || ''}
#ifdef USE_INSTANCING
mat4 mm=modelMatrix*instanceMatrix;
#else
mat4 mm=modelMatrix;
#endif
vec4 wp0=mm*vec4(p,1.);vP=wp0.xyz;vN=normalize(mat3(mm)*n);${o.vpost || ''}gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader: `varying vec3 vP,vN;varying vec2 vU;varying vec3 vI;uniform vec3 uCol,uCam,uBg0,uBg1,uFog;uniform vec2 uRes;uniform float uGl,uF0,uSss,uTime;${NOISE}${OUT}${LIT}${o.head || ''}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;vec3 alb=uCol;float gl=uGl,ao=1.,sh=1.,al=1.;${o.frag || ''}
vec3 col=cream(N,V,alb,0.,sh,ao,uSss);float F=fres(dot(N,V),uF0);col+=env(reflect(-V,N),mix(.8,.02,gl))*F*gl*1.2*ao;${o.post || ''}
col=mix(col,mix(uBg1,uBg0,smoothstep(.35,1.1,gl_FragCoord.y/uRes.y)),smoothstep(uFog.x,uFog.y,length(vP-uCam)));gl_FragColor=vec4(fin(col),al);}` }); m.w = w; return m; };
    this.back = this.pass(`varying vec2 vUv;uniform vec3 uBg0,uBg1;${OUT}void main(){vec3 c=mix(uBg1,uBg0,smoothstep(.35,1.1,vUv.y));gl_FragColor=vec4(fin(c),1.);}`);
    this.blit = this.pass(`varying vec2 vUv;uniform sampler2D tS;void main(){gl_FragColor=vec4(texture2D(tS,vUv).rgb,1.);}`);

    this.sec = this.pass(SECTION, { uSurf: { value: 5.6 }, uBot: { value: -9 }, uK: { value: 8 }, uKy: { value: 6 }, uKr: { value: .8 }, uCare: { value: 1 }, uEdge: { value: 0 }, uAl: { value: 1 } }); this.sec.mat.transparent = true; this.sec.on = false;
    /* the drop that carries the next page inside it, upside down, until we pass through */
    this.rtC = new THREE.WebGLRenderTarget(1280, 720, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); this.frozen = null;
    this.port = this.pass(`varying vec2 vUv;uniform sampler2D tS,tB;uniform vec4 uPt;uniform vec3 uPq;${NOISE}${OUT}${LIT}
void main(){vec2 as=vec2(16./9.,1.);vec2 p=(vUv-uPt.xy)*as/uPt.z;float r=length(p);vec3 o=texture2D(tB,vUv).rgb;float w=1.5/(720.*uPt.z);float in_=smoothstep(1.+w,1.-w,r);float k=uPt.w;
if(in_>0.){float z=sqrt(max(1.-r*r,0.));vec3 n=normalize(vec3(p,z+.02));vec2 q=p*(.55+.75*pow(r,3.5)*k);q=rot(uPq.x)*q;vec2 uv=.5+q*uPq.y/as;uv=abs(uv);uv=1.-abs(1.-uv);vec3 c=toL(texture2D(tS,clamp(uv,.003,.997)).rgb);
c*=mix(vec3(1.),exp(-vec3(.05,.42,1.25)*(z*1.3+.15)),k);c=mix(c,c*vec3(.60,.30,.16),smoothstep(.72,1.,r)*k);c+=vec3(1.,.5,.14)*pow(max(-p.y*.75+p.x*.45,0.),3.)*.6*k;vec3 R=reflect(vec3(0.,0.,-1.),n);R=vec3(R.x,R.y*.6+R.z*.8,R.z*.6-R.y*.8);c+=env(R,.02)*fres(z,.03)*1.3*k;o=mix(o,toS(toneC(c)),in_);}
else{float sh=exp(-pow((r-1.)*5.,2.))*.35*k;o*=1.-sh*vec3(.4,.7,.8);}
gl_FragColor=vec4(o,1.);}`, { tB: { value: this.rtC.texture }, uPt: { value: new THREE.Vector4(.5, .5, .2, 1) }, uPq: V(0, 1, 0) }); this.port.on = false;
    /* a drop: ray through an ellipsoid */
    const dv = `uniform vec4 uBox;varying vec2 vN;void main(){vN=mix(uBox.xy,uBox.zw,uv);gl_Position=vec4(vN,0.,1.);}`;
    const df = `varying vec2 vN;uniform vec3 uCam,uR0,uRx,uRy,uC,uRad,uTint,uBg0;uniform mat4 uVP;uniform sampler2D tS;uniform float uFlo,uGz,uAl,uIor,uDens,uWob,uTime,uDeep;${NOISE}${OUT}${LIT}
vec3 grad(vec3 q){vec3 n=q;float a=uWob;return normalize(n+a*vec3(sin(q.y*4.+uTime*1.3)*.5,sin(q.x*3.4-uTime*1.1)*.5,sin((q.x+q.y)*3.+uTime)*.4));}
void main(){vec3 d=normalize(uR0+uRx*vN.x+uRy*vN.y);vec3 o=(uCam-uC)/uRad,dd=d/uRad;float A=dot(dd,dd),B=dot(o,dd),C=dot(o,o)-1.,D=B*B-A*C;
float ed=D/(B*B-A*C+A);/* distance to the silhouette */float px=sqrt(max(dot(o,o)-B*B/A,0.));float w=fwidth(px)*1.2+1e-5;float al=smoothstep(1.,1.-w,px);if(al<=0.)discard;D=max(D,0.);
float t=(-B-sqrt(D))/A;if(t<0.)t=0.;vec3 q=o+dd*t;vec3 N=normalize(grad(q)/uRad);vec3 P=uC+q*uRad;vec3 V=-d;
vec3 r=refract(d,N,1./uIor);vec3 ro=q,rd=r/uRad;float a2=dot(rd,rd),b2=dot(ro,rd);float t2=max(-2.*b2/a2,0.);vec3 q2=ro+rd*t2;vec3 P2=uC+q2*uRad;
float cut=0.;if(P2.z<uGz&&P.z>uGz){cut=smoothstep(0.,.35,(uGz-P2.z)/uRad.z);float k=(uGz-P.z)/min(r.z,-1e-3);t2=min(t2,max(k,0.));P2=P+r*t2;}
vec3 N2=normalize(q2/uRad);vec3 o2=refract(r,-N2,uIor);if(dot(o2,o2)<.01)o2=reflect(r,-N2);o2=normalize(mix(o2,r,cut));
vec3 bg=env(o2,.12)*.85;float gk=smoothstep(-.03,-.30,o2.z);if(gk>0.){vec3 h=P2+o2*((uGz-P2.z)/min(o2.z,-.02));vec4 c=uVP*vec4(h,1.);vec2 s=c.xy/c.w;vec2 uv=s*.5+.5;uv=abs(uv);uv=1.-abs(1.-uv);uv=clamp(uv,.004,.996);vec3 b2=toL(texture2D(tS,uv).rgb);b2=mix(b2,uBg0,smoothstep(12.,60.,length(h-uCam)));bg=mix(bg,b2,gk);}bg=max(bg,uBg0*uFlo);
float len=t2/max(uRad.x,1e-3);vec3 T=exp(-vec3(.05,.60,1.75)*len*uDens);vec3 c=bg*mix(vec3(1.),T,uTint.x)*1.06;
/* light gathered low on the far side */
float glow=pow(clamp(dot(normalize(q2),-uL)*.5+.5,0.,1.),5.);c+=vec3(1.,.44,.09)*glow*.42*uTint.x*(1.-uDeep);c*=mix(vec3(1.),vec3(.72,.42,.32),uDeep*.5);
float nv=dot(N,V),F=fres(nv,.03);c=mix(c,c*vec3(.62,.36,.22),smoothstep(.45,.0,nv)*.75*uTint.x);c+=env(reflect(d,N),.0)*F*1.35;
gl_FragColor=vec4(fin(c),al*uAl);}`;
    this.dropS = new THREE.Scene(); this.drops = [];
    for (let i = 0; i < ND; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const du = { uBox: { value: new THREE.Vector4(-1, -1, 1, 1) }, uC: V(), uRad: V(1, 1, 1), uTint: V(1, 0, 0), uGz: { value: 0 }, uAl: { value: 1 }, uIor: { value: 1.36 }, uDens: { value: 1 }, uWob: { value: .02 }, uDeep: { value: 0 }, uFlo: { value: 0 } }; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...u, ...du }, vertexShader: dv, fragmentShader: df, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = i; m.visible = false; this.dropS.add(m); this.drops.push({ m, u: du }); }
    this.v = new THREE.Vector3();
  }
  resize(S) { this.gl.setPixelRatio(1); const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); this.gl.setSize(w, h, false); this.rtS.setSize(w, h); this.rtC.setSize(w, h); this.frozen = null; this.u.uRes.value.set(w, h); }
  /** c: { x, y (look at), z, d (distance), pitch (0 = straight down, 90 = level), yaw, roll, fov } in degrees */
  camera(c) {
    const r = Math.PI / 180, p = c.pitch * r, y = (c.yaw || 0) * r, cam = this.cam, z = c.z || 0;
    cam.fov = c.fov || 32; cam.position.set(c.x + Math.sin(y) * Math.sin(p) * -c.d, c.y - Math.cos(y) * Math.sin(p) * c.d, z + Math.cos(p) * c.d);
    cam.up.set(Math.sin(y) * Math.cos(p), Math.cos(y) * Math.cos(p), Math.sin(p)); cam.lookAt(c.x, c.y, z); if (c.roll) cam.rotateZ(c.roll * r);
    cam.near = .05; cam.far = 400; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const u = this.u, e = cam.matrixWorld.elements, th = Math.tan(cam.fov * r / 2);
    u.uCam.value.copy(cam.position); u.uRx.value.set(e[0], e[1], e[2]).multiplyScalar(th * cam.aspect); u.uRy.value.set(e[4], e[5], e[6]).multiplyScalar(th); u.uR0.value.set(-e[8], -e[9], -e[10]);
    u.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }
  /** a point of the world -> stage pixels */
  toStage(x, y, z = 0) { const v = this.v.set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * 1280, (.5 - v.y * .5) * 720]; }
  /** stage pixels -> a point of the ground */
  toGround(sx, sy, z = 0) { const u = this.u, nx = sx / 640 - 1, ny = 1 - sy / 360, d = u.uR0.value.clone().addScaledVector(u.uRx.value, nx).addScaledVector(u.uRy.value, ny); if (d.z > -.02) d.z = -.02; const t = (z - u.uCam.value.z) / d.z; return [u.uCam.value.x + d.x * t, u.uCam.value.y + d.y * t]; }
  /** list of { x, y, z, r, rx, ry, rz, a, gz, tint, dens, wob, foot, ior, deep } */
  setDrops(list) {
    const u = this.u, v = this.v;
    for (let i = 0; i < ND; i++) {
      const d = list[i], m = this.drops[i]; m.m.visible = !!(d && d.r > .001 && (d.a ?? 1) > .003); u.uDrop.value[i].w = 0; if (!m.m.visible) continue;
      const rx = d.rx ?? d.r, ry = d.ry ?? d.r, rz = d.rz ?? d.r, gz = d.gz ?? 0;
      u.uDrop.value[i].set(d.x, d.y, d.z, (rx + ry) / 2); u.uDropB.value[i].set(gz + rz, (d.foot ?? 1) * (d.a ?? 1), d.caus ?? 1, 0);
      m.u.uC.value.set(d.x, d.y, d.z); m.u.uRad.value.set(rx, ry, rz); m.u.uTint.value.x = d.tint ?? 1; m.u.uGz.value = gz; m.u.uAl.value = d.a ?? 1; m.u.uDens.value = d.dens ?? 1; m.u.uWob.value = d.wob ?? .015; m.u.uIor.value = d.ior ?? 1.36; m.u.uDeep.value = d.deep ?? 0; m.u.uFlo.value = d.flo ?? 0;
      let x0 = 9, y0 = 9, x1 = -9, y1 = -9, bad = false; for (let k = 0; k < 8; k++) { v.set(d.x + (k & 1 ? rx : -rx), d.y + (k & 2 ? ry : -ry), d.z + (k & 4 ? rz : -rz)); const dz = v.clone().sub(this.cam.position).dot(u.uR0.value); if (dz < .06) { bad = true; break; } v.project(this.cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      if (bad) { x0 = y0 = -1; x1 = y1 = 1; } m.u.uBox.value.set(Math.max(-1, x0 - .01), Math.max(-1, y0 - .01), Math.min(1, x1 + .01), Math.min(1, y1 + .01));
    }
  }
  quad(p, target) { this.gl.setRenderTarget(target); this.gl.render(p.s, this.ortho); }
  /** the picture. keep: into the frozen picture (rtC) instead of onto the canvas. flat: the sheet hardly rises, a coarse grid is enough.
   *  sheetY / secY: [low, high] part of the picture (0..1 from the bottom) where the world / the cut can be seen at all */
  render(o = {}) {
    const g = this.gl, rt = this.rtS, w = rt.width, h = rt.height, cut = r => { if (!r) { rt.scissorTest = false; } else { const a = Math.max(0, Math.floor(r[0] * h)), b = Math.min(h, Math.ceil(r[1] * h)); rt.scissor.set(0, a, w, Math.max(0, b - a)); rt.scissorTest = true; } g.setRenderTarget(rt); };
    if (o.sheet !== false) { this.sheet.visible = true; this.sheet.geometry = o.flat ? this.geoL : this.geoH; const F = o.low ? this.rtF2 : this.rtF, N = o.low ? this.rtN2 : this.rtN; this.u.tF.value = F.textures[0]; this.u.tC.value = F.textures[1]; this.u.tN.value = N.texture; g.setRenderTarget(F); this.fieldM.material = this.fieldNow(); g.render(this.fieldS, this.ortho); this.quad(this.nrm, N); this.quad(this.aux, this.rtA); } else this.sheet.visible = false;
    cut(null); g.clear(); g.render(this.back.s, this.ortho); if (o.sheetY) cut(o.sheetY); if (o.sheet !== false || o.things !== false) g.render(this.scene, this.cam);
    if (this.sec.on) { cut(o.secY || null); g.render(this.sec.s, this.ortho); } if (rt.scissorTest) cut(null);
    if (o.keep) { this.quad(this.blit, this.rtC); g.render(this.dropS, this.ortho); return; }
    if (this.port.on) this.quad(this.port, null); else this.quad(this.blit, null);
    g.render(this.dropS, this.ortho);
  }
}
