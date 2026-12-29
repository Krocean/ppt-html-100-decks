// paper.js : the sheet. Cotton fibres in raking light, letters pressed into it, ink, burning, bleeding, ruled lines.
import { THREE, U, COMMON, SHV, SHF, V3 } from './core.js';
import { blurred } from './stage.js';
const v4 = (a = 0, b = 0, c = 1, d = 1) => new THREE.Vector4(a, b, c, d);
export const FIBRE = /* glsl */`
uniform sampler2D tF;
vec3 fibre(vec2 p,out float occ,out float fleck){ // slope xy, occlusion
  vec4 a=texture2D(tF,p/45.),b=texture2D(tF,p.yx/190.+.31),c=texture2D(tF,p/760.+.17);
  vec2 g=(a.rg-.5)*1.5+(b.gr-.5)*.95+(c.rg-.5)*.20;
  occ=1.+(a.b-.5)*.5+(b.b-.5)*.34+(c.b-.5)*.06;fleck=c.a*.55+b.a*.12;
  vec4 n=texture2D(tN,p/2600.);vec4 n2=texture2D(tN,p/900.+.4);
  return vec3(g+(vec2(n.r,n.b)-.5)*.22+(vec2(n2.b,n2.r)-.5)*.10,0.);
}`;
const FRAG = COMMON + FIBRE + /* glsl */`
varying vec3 vP,vN,vT;varying vec2 vQ;
#define PI2 6.28318
uniform vec4 uGK; // press, ink, wet, -
uniform sampler2D tT,tT2;uniform vec4 uTR;uniform vec2 uTA;
uniform sampler2D tD0,tD1;uniform vec4 uD0R,uD1R,uD0K,uD1K;uniform vec3 uD0C,uD1C;
uniform vec4 uRing;   // x,y,radius,strength of the shock that runs through the sheet
uniform float uRough,uLeaf;uniform vec4 uLid; // hinge y, length, angle, half width
#ifdef BURN
uniform sampler2D tR;uniform vec4 uBurn; // centre, how far, glow
float burn(vec2 p){vec2 d=(p-uBurn.xy)/vec2(640.,300.);float r=length(d*d*vec2(1.,1.));r=sqrt(r);float n=texture2D(tN,p/980.).g*.62+texture2D(tN,p/360.+.3).g*.20+texture2D(tN,p/120.).r*.10;vec2 z=max(abs(p-uBurn.xy-vec2(-140.,-352.))-vec2(290.,14.),0.);float f=r*.66+(n-.56)*.95;vec2 y=max(abs(p-uBurn.xy-vec2(-120.,-84.))-vec2(345.,196.),0.);f=min(f,.44+2.*smoothstep(0.,150.,length(y)));return f+.95*smoothstep(50.,4.,length(z));}
#endif
#ifdef LINES
uniform vec4 uLn,uLe;uniform float uBleed;
#endif
#ifdef INKED
uniform sampler2D tW;uniform vec4 uLens,uInkC;uniform float uClear;float lensK=0.,lensR=0.;vec2 lensP=vec2(0.);
#endif
#ifdef STAMP
uniform vec4 uSt[8];uniform sampler2D tWhy;uniform vec3 uStC;
#endif
const float GR=44.,GD=17.;
float gS(vec2 p){vec2 u=(p-uG.xy)/uG.zw*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return -GR;return (texture2D(tG,vec2(u.x,1.-u.y)).r-.50196)*2.*GR;}
float gH(float s){return -GD*uGK.x*smoothstep(-2.5,10.,s)+1.9*uGK.x*exp(-(s+7.)*(s+7.)/38.);}
vec2 dUV(vec2 p,vec4 R){return (p-R.xy)/R.zw*.5+.5;}
void decal(sampler2D t,vec4 R,vec4 K,vec3 C,vec2 p,inout vec2 g,inout vec3 alb,inout float sh,inout float gloss){
  if(K.x<=0.)return;vec2 u=dUV(p,R);if(u.x<.002||u.y<.002||u.x>.998||u.y>.998)return;
  vec4 c=texture2D(t,u);if(c.g<.004&&c.r<.004)return;
  float k=smoothstep(c.b,c.b+.14,K.x*1.14);float over=1.+.35*sin(clamp((K.x*1.14-c.b)/.3,0.,1.)*3.1416);
  vec2 e=1.6/R.zw*.5;float hx=texture2D(t,u+vec2(e.x,0.)).g-texture2D(t,u-vec2(e.x,0.)).g,hy=texture2D(t,u+vec2(0.,e.y)).g-texture2D(t,u-vec2(0.,e.y)).g;
  g-=vec2(hx,hy)/3.2*K.z*k*over;
  vec2 l=normalize(uL.xy)*min(length(uL.xy)/uL.z,2.4)*K.z*.55;float up=texture2D(t,u+l/R.zw*.5).g;sh*=1.-.62*k*clamp((c.g-up)*1.5,0.,1.);
  float n=texture2D(tN,p/150.).a*.5+texture2D(tN,p/37.).b*.9;float cov=c.r*k*K.y*(1.-.34*smoothstep(.74,1.02,n));
  alb=mix(alb,C,cov);gloss=max(gloss,cov*.35);
}
void main(){
  vec2 p=vQ,p0=vQ;float dist=length(uCam-vP);vec3 V=(uCam-vP)/dist;
  float occ,fl;vec2 g=fibre(p,occ,fl).xy*uRough;
  vec3 alb=PAPER*mix(1.,occ,.75);alb=mix(alb,vec3(.42,.27,.15),fl*.6);
  alb*=mix(vec3(1.),vec3(.965,.94,.9),texture2D(tN,p/1700.+.2).r);
  float sh=1.,gloss=0.,wet=0.;
#ifdef LETTER
  // the small print of the letter
  if(uTA.x>0.){vec2 u=dUV(p,uTR);if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){float c=texture2D(tT,u).r*uTA.x;alb=mix(alb,INK*2.2,c*.92);}
    else if(uTA.y>0.&&p.y>-2352.){vec2 w=p;float col=floor((w.x+780.)/520.);float hh=fract(sin(col*91.7)*437.5);w.y+=floor(hh*70.)*12.;vec2 q=vec2(fract((w.x+780.)/1560.),fract(w.y/840.));float c=texture2D(tT2,q).r*uTA.y;alb=mix(alb,INK*2.2,c*.92);}}
  // the one word, pressed deep
  if(uGK.x>0.){vec2 a=abs(p-uG.xy)-uG.zw;if(max(a.x,a.y)<40.){
    float s=gS(p),e=1.1;float h=gH(s);vec2 gg=vec2(gH(gS(p+vec2(e,0.)))-gH(gS(p-vec2(e,0.))),gH(gS(p+vec2(0.,e)))-gH(gS(p-vec2(0.,e))))/(2.*e);
    if(s>-GR+1.){
      vec2 st=uL.xy/uL.z;float dark=0.;if(s>-9.)for(int i=1;i<=9;i++){float z=float(i)/9.*GD*1.05;float hq=gH(gS(p+st*z));dark=max(dark,clamp((hq-(h+z))/2.2+.4,0.,1.)*step(0.,-h-z+2.5));}
      sh*=1.-dark*.9;
      float rag=(texture2D(tN,p/70.).r-.5)*5.+(texture2D(tN,p/23.).b-.5)*2.2;
      float cov=smoothstep(-.7,.9,s+rag*.55)*uGK.y;float spread=smoothstep(-5.,0.,s+rag*1.6)*uGK.y;
      float dry=1.-uGK.z;float salt=smoothstep(.62,.84,texture2D(tF,p/95.).b)*.5+smoothstep(.66,.8,texture2D(tN,p/310.).b)*.12;
      alb=mix(alb,alb*vec3(.42,.36,.30),spread*.55);
      float rim=smoothstep(9.,0.,abs(s-3.));
      vec3 ink=INK*(.75+dry*1.1)+vec3(.05,.042,.034)*salt*dry*(1.-rim);
      alb=mix(alb,ink,cov*(1.-.25*salt*dry*(1.-rim)));
      float film=cov*uGK.z;wet=film;gloss=max(gloss,cov*mix(.4,1.,uGK.z));
      vec2 blob=vec2(texture2D(tN,p/210.).r-texture2D(tN,p/210.+vec2(.012,0.)).r,texture2D(tN,p/210.).r-texture2D(tN,p/210.+vec2(0.,.012)).r)*3.2;
      g=mix(g,g*.10+blob,film);
    }
    g+=gg;}}
#endif
#ifdef BURN
  float burnGlow=0.;
  { // two sheets: the list on top, burning; the reason below
    const float DEEP=26.;vec2 c=uBurn.xy;vec2 q=p-V.xy/V.z*DEEP;float f=burn(p),b=uBurn.z;float e=f-b;
    vec2 a=abs(p-c)-vec2(1060.,690.);float in1=step(max(a.x,a.y),0.);
    if(in1>0.&&e>0.){ // the sheet that is still there
      float lr=texture2D(tR,dUV(p,vec4(c,800.,500.))).r*step(max(a.x+260.,a.y+190.),0.);alb=mix(alb,INK*1.8,lr*.95);
      float n=texture2D(tN,p/120.).r;float w=smoothstep(.02,.115,e+(n-.5)*.05);vec3 ch=mix(vec3(.010,.007,.005),vec3(.16,.075,.030),smoothstep(.03,.10,e));alb=mix(ch,alb*mix(vec3(.72,.52,.34),vec3(1.),smoothstep(.08,.26,e)),w);
      vec2 d=vec2(burn(p+vec2(5.,0.))-f,burn(p+vec2(0.,5.))-f)/5.;g+=d*exp(-e*26.)*46.;g+=(vec2(texture2D(tN,p/60.).r,texture2D(tN,p/60.).b)-.5)*1.6*(1.-w);
      float pulse=.55+.45*sin(uTime*2.1+n*22.);burnGlow=uBurn.w*(exp(-e*150.)*1.9*smoothstep(.30,.62,n+.12*pulse)+smoothstep(.07,.0,e)*smoothstep(.54,.66,texture2D(tN,p/70.+uTime*.004).b)*1.1*pulse);
      p0=vec2(1e5);
    }else if(in1>0.){ // through the hole
      p=q;p0=q;fibre(q,occ,fl);alb=PAPER*mix(1.,occ,.75);vec2 l=uL.xy/uL.z*DEEP;float h=burn(q+l)-b,h2=burn(q+l*.5)-b;sh*=1.-.72*max(smoothstep(-.02,.03,h),smoothstep(-.02,.03,h2)*.7);
      alb*=mix(.52,1.,smoothstep(.0,-.10,e));float as=texture2D(tN,q/75.).a*.6+texture2D(tN,q/33.).r*.6;alb=mix(alb,vec3(.03,.026,.022),smoothstep(.80,.92,as)*smoothstep(-.30,-.02,e)*.8);
      burnGlow=uBurn.w*exp(e*60.)*.35;
    }}
#endif
#ifdef LINES
  { // seven red lines that do not give way
    float y=p.y-uLn.y,best=1e3,sg=0.;
    for(int i=0;i<7;i++){float fi=float(i);float d=y+fi*uLn.z;if(abs(d)<abs(best)){best=d;sg=fi;}}
    float on=step(uLe.x,p.x)*step(p.x,uLn.x)*uLn.w;
    float n=texture2D(tN,p/90.).r-.5,n3=texture2D(tN,p/420.+sg*.13).r-.5;float w=2.+n*1.3+uLe.y*n3*2.;float sp=uBleed*uBleed*190.;w+=sp*(.55+n3*2.6+n*.8);
    float cv=smoothstep(w+1.1+sp*.12,w-1.1-sp*.05,abs(best))*on;alb=mix(alb,mix(vec3(.462,.058,.022),INK*1.3,smoothstep(.15,.8,uBleed+n3*.6)),cv*(.95-.25*smoothstep(.6,.8,texture2D(tN,p/40.).a)));
    g.y+=on*(1.-uBleed)*(smoothstep(6.,0.,abs(best-3.))-smoothstep(6.,0.,abs(best+3.)))*(.55+uLe.y*.9);gloss=max(gloss,cv*uBleed*.7);
  }
#endif
#ifdef INKED
  { // words that bled until nobody can read them ; the glass makes them sharp again
    vec2 pl=p+V.xy/V.z*uLens.w-uLens.xy;float r=length(pl)/uLens.z,near=smoothstep(2.7,1.05,r);float in2=smoothstep(1.,.985,r);
    vec2 q=p-uInkC.xy;vec2 ql=uLens.xy+pl*(.62+.30*r*r*r*r)-uInkC.xy;
    float k=uInkC.z;vec2 u=q/vec2(800.,450.)*.5+.5;
    vec2 wa=vec2(texture2D(tN,q/520.).r,texture2D(tN,q/520.+.37).b)-.5;vec2 wb=vec2(texture2D(tN,q/150.).b,texture2D(tN,q/150.+.21).r)-.5;
    float s=(texture2D(tW,u+(wa*84.+wb*34.)/vec2(1600.,900.)*mix(1.,.42,near)).r-.5)*2.;float d=texture2D(tN,q/300.+wa*.2).r;
    float front=smoothstep(0.,.5,k*1.9-length(q*vec2(.8,1.))/900.*.9-d*.35+.05);
    float s1=s+((d-.5)*.7+wb.x*.4)*mix(1.,.5,near);float low=smoothstep(-226.,-160.,q.y+(d-.5)*120.);
    float core=smoothstep(mix(-.62,-.34,near),mix(.10,.06,near),s+(d-.5)*.55+wb.y*.5);float bone=smoothstep(-.10,.22,s+(d-.5)*.2);float halo=smoothstep(-1.,-.62,s1);float edge=halo*smoothstep(-.60,-.70,s1);float cv=(core*.50+bone*.62+halo*.13+edge*.05)*front*low;
    vec3 wash=exp(-vec3(4.3,3.75,3.0)*cv*(1.2+.6*(d-.5)));
    float s2=(texture2D(tW,ql/vec2(800.,450.)*.5+.5).r-.5)*2.;float cl=smoothstep(-.03,.03,s2)*front;
    vec3 a1=alb*wash,a2=mix(PAPER*1.06*occ,INK,cl);
    if(uClear>0.)a2=mix(a2,PAPER*occ,uClear);
    alb=mix(a1,a2,in2);gloss=mix(max(gloss,cv*.35),0.,in2);g*=mix(1.,.5,in2);
    float caus=smoothstep(.55,1.02,1.-abs(length(p-uLens.xy+uL.xy/uL.z*uLens.w)/uLens.z-.52)*1.2);
    alb*=mix(1.,mix(.80,1.22,smoothstep(.95,.3,r)),in2*(1.-uClear));
    lensK=in2*(1.-uClear);lensR=r;lensP=pl/uLens.z;
  }
#endif
#ifdef STAMP
  for(int i=0;i<8;i++){vec4 st=uSt[i];if(st.w<=0.)continue;vec2 d=p-st.xy;float c=cos(st.z),s=sin(st.z);d=mat2(c,-s,s,c)*d;vec2 a=abs(d)/vec2(155.,95.);if(max(a.x,a.y)>1.)continue;vec2 u=d/vec2(310.,190.)+.5;
    vec4 t=texture2D(tWhy,u);float e=.012;g-=vec2(texture2D(tWhy,u+vec2(e,0.)).g-texture2D(tWhy,u-vec2(e,0.)).g,texture2D(tWhy,u+vec2(0.,e)).g-texture2D(tWhy,u-vec2(0.,e)).g)*1.1*min(st.w,1.);
    float n=texture2D(tN,p/60.).a*.4+texture2D(tN,p/29.).b;alb=mix(alb,uStC,t.r*min(st.w,1.)*(1.-.4*smoothstep(.62,.95,n)));}
#endif
  if(p0.x<9e4){p=p0;
#ifndef CURL
    decal(tD0,uD0R,uD0K,uD0C,p,g,alb,sh,gloss);if(uLeaf<.5)
#endif
    decal(tD1,uD1R,uD1K,uD1C,p,g,alb,sh,gloss);}
  if(uRing.w>0.){vec2 d=p-uRing.xy;float r=length(d),x=(r-uRing.z)/90.;g+=d/max(r,1.)*sin(x*3.1416)*exp(-x*x)*uRing.w;}
  vec3 N0=normalize(vN);vec3 T=normalize(vT-N0*dot(vT,N0)),B=cross(N0,T);if(!gl_FrontFacing){N0=-N0;g*=-.6;}vec3 N=normalize(N0-(T*g.x+B*g.y));
  float nl=max(dot(N,uL),0.);nl=mix(nl,smoothstep(-.12,1.,dot(N,uL)),.25);
  float su=sunlit(vP,1.2)*sh;
#ifdef INKED
  su=mix(su,1.,lensK*.78);
#endif

  float ao=1.;if(uLid.w>0.){float iy=uLid.x-p.y,ix=smoothstep(uLid.w+60.,uLid.w-60.,abs(p.x));float in1=smoothstep(uLid.y+40.,uLid.y-60.,iy)*step(0.,iy)*ix;ao=1.-in1*(1.-smoothstep(0.,1.1,uLid.z))*.97;ao*=1.-.55*ix*exp(-abs(iy)/90.);}
  vec3 light=uSun*nl*su+uAmb*(.78+.22*N.z)*mix(1.,sh,.35)*ao;
  vec3 c=alb*light;
  // fire light, when there is one
  if(uFire.w>0.){vec3 d=vec3(uFire.xy,uFire.z)-vP;float q=dot(d,d);c+=alb*vec3(1.,.36,.10)*uFire.w*max(dot(N,normalize(d)),0.)/(1.+q/60000.);}
  if(gloss>0.){vec3 Hh=normalize(V+uL);float a=mix(.55,.13,wet);float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);
    c+=uSun*su*nl*min(ggx(max(dot(N,Hh),0.),a),14.)*f*gloss*.9;c+=envc(reflect(-V,N),mix(.75,.12,wet))*f*gloss*mix(.35,1.6,wet);}
#ifdef BURN
  c+=vec3(1.,.30,.055)*burnGlow*2.2;
#endif
#ifdef INKED
  if(lensK>0.){vec2 l=lensP;float rim=smoothstep(.72,1.,lensR);c+=uSun*lensK*(.10*smoothstep(.16,.0,abs(length(l-vec2(.12,-.10))-.80))*smoothstep(-.1,.8,dot(normalize(l+1e-4),normalize(uL.xy)))+.05*rim);c*=1.-.25*rim*lensK;}
#endif
  if(!gl_FrontFacing)c*=.80;
  gl_FragColor=vec4(haze(c,vP),coc(dist));
}`;
export class Paper {
  constructor(world, tF) {
    this.u = { ...U, tF: { value: tF }, uGK: { value: v4(0, 0, 0, 0) }, tT: { value: null }, tT2: { value: null }, uTR: { value: v4() }, uTA: { value: new THREE.Vector2() },
      tD0: { value: null }, tD1: { value: null }, uD0R: { value: v4() }, uD1R: { value: v4() }, uD0K: { value: v4(0, 0, 0, 0) }, uD1K: { value: v4(0, 0, 0, 0) }, uD0C: { value: V3() }, uD1C: { value: V3() }, uRing: { value: v4(0, 0, 0, 0) }, uRough: { value: 1 }, uLeaf: { value: 0 }, uLid: { value: v4(0, 0, 0, 0) }, tR: { value: null }, uBurn: { value: v4(0, 0, 0, 0) }, uLn: { value: v4(0, 0, 0, 0) }, uLe: { value: v4(0, 0, 0, 0) }, uBleed: { value: 0 }, tW: { value: null }, uLens: { value: v4(0, 0, 1, 0) }, uInkC: { value: v4(0, 0, 0, 0) }, uClear: { value: 0 }, uBend: { value: V3(0, 1, 1) }, uSt: { value: Array.from({ length: 8 }, () => v4(0, 0, 0, 0)) }, tWhy: { value: null }, uStC: { value: V3() } };
    this.mats = {}; this.world = world; const g = new THREE.PlaneGeometry(26000, 26000, 8, 8); this.mesh = this.add(g);
  }
  /** a piece of sheet; attribute aQ (optional) = where on the paper a vertex is */
  add(g) { const n = g.attributes.position.count; if (!g.attributes.aQ) { const q = new Float32Array(n * 2); for (let i = 0; i < n; i++) { q[i * 2] = g.attributes.position.getX(i); q[i * 2 + 1] = g.attributes.position.getY(i); } g.setAttribute('aQ', new THREE.BufferAttribute(q, 2)); }
    const m = new THREE.Mesh(g, this.mat('LETTER')); m.frustumCulled = false; this.world.scene.add(m); return m; }
  mat(key, extra) { const k = key + (extra ? '|curl' : ''); if (this.mats[k]) return this.mats[k]; const defines = {}; key.split(' ').filter(Boolean).forEach(d => { defines[d] = 1; });
    return this.mats[k] = new THREE.ShaderMaterial({ defines, side: extra ? THREE.DoubleSide : THREE.FrontSide, uniforms: this.u, vertexShader: `attribute vec2 aQ;uniform vec3 uBend;varying vec3 vP,vN,vT;varying vec2 vQ;${extra || ''}
void main(){vQ=aQ;
#ifdef CURL
vec3 e=vec3(2.,0.,0.);vP=curl(position);vT=normalize(curl(position+e.xyy)-vP);vN=normalize(cross(vT,curl(position+e.yxy)-vP));
#elif defined(COVE)
float s=aQ.y-uBend.x,R=uBend.y,A=max(uBend.z,1e-4)*1.5708,a=clamp(s/R,0.,A),r=max(s-R*A,0.);vP=vec3(position.x,uBend.x+sin(a)*R+cos(A)*r,.4+(1.-cos(a))*R+sin(A)*r);vN=vec3(0.,-sin(a),cos(a));vT=vec3(1.,0.,0.);
#else
vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vT=vec3(1.,0.,0.);
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fragmentShader: FRAG }); }
}
/** a printed piece of the sheet: draw(g) paints white on black, item by item; r = ink, g = soft depth, b = when it is pressed (0..1) */
export function decalTex(w, h, k, items) {
  const W = Math.round(w * k), H = Math.round(h * k), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); return [c, g]; };
  const [a, ga] = mk(), [o, go] = mk(), [b, gb] = mk(); ga.setTransform(k, 0, 0, k, 0, 0); go.setTransform(k, 0, 0, k, 0, 0); go.fillStyle = '#000'; go.fillRect(0, 0, w, h);
  items.forEach(it => { ga.fillStyle = '#fff'; it.draw(ga); if (it.ord) it.ord(go, v => { const q = Math.round(clamp01(v) * 215); return `rgb(${q},${q},${q})`; }); else if (it.box) { const v = Math.round(clamp01(it.at) * 215); go.fillStyle = `rgb(${v},${v},${v})`; go.fillRect(...it.box); } });
  blurred(gb, +(1.5 * k).toFixed(2), q => q.drawImage(a, 0, 0));
  const px = g => new Uint32Array(g.getImageData(0, 0, W, H).data.buffer), A = px(ga), B = px(gb), O = px(go), out = new Uint8Array(W * H * 4), p = new Uint32Array(out.buffer);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0, j = (H - 1 - y) * W; x < W; x++, i++, j++) p[j] = A[i] >>> 24 | B[i] >>> 24 << 8 | (O[i] & 255) << 16 | 0xff000000;
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
/** a line drawn by hand: pts in px, w = width; it appears along its length between a0 and a1 */
export function stroke(pts, w, a0, a1, rnd) {
  const n = 26, P = [], L = pts.length - 1; for (let i = 0; i <= n; i++) { const u = i / n * L, k = Math.min(L - 1, Math.floor(u)), f = u - k, q = j => pts[Math.max(0, Math.min(L, j))], c = d => { const [a, b, e, g] = [q(k - 1)[d], q(k)[d], q(k + 1)[d], q(k + 2)[d]]; return .5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f * f * f); }; P.push([c(0) + (rnd() - .5) * 1.3, c(1) + (rnd() - .5) * 1.3, w * (.55 + .6 * Math.sin(Math.PI * Math.min(1, .12 + i / n * .95)) + (rnd() - .5) * .22)]); }
  const seg = (g, i, k) => { g.lineWidth = P[i][2] * k; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); };
  return { P, a0, a1, draw: g => { g.lineCap = 'round'; g.strokeStyle = '#fff'; for (let i = 0; i < n; i++) seg(g, i, 1); }, ord: (g, col) => { g.lineCap = 'round'; for (let i = 0; i < n; i++) { g.strokeStyle = col(a0 + (a1 - a0) * i / n); seg(g, i, 5); } } };
}
/** letters laid out one by one with letter spacing; returns items for decalTex */
export function setLine(g, text, font, x, y, sp, at0, at1, size) {
  g.font = font; const chars = [...text], out = []; let cx = x; const n = chars.filter(c => c.trim()).length; let i = 0;
  for (const ch of chars) { const w = g.measureText(ch).width; if (ch.trim()) { const X = cx; out.push({ at: at0 + (at1 - at0) * (n > 1 ? i / (n - 1) : 0), box: [X - sp / 2 - 3, y - size * 1.02, w + sp + 6, size * 1.4], draw: q => { q.font = font; q.fillText(ch, X, y); } }); i++; } cx += w + sp; }
  out.width = cx - x - sp; return out;
}
export { SHV, SHF };
