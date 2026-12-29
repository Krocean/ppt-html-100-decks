import * as THREE from 'three';
import { COMMON } from './glsl.js';
import { Bloom, quad } from './fx.js';
export const RX = 9.6, RZ = 5.4, N = 156000;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), v4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
export const PAL = ['#EAD6AE', '#FF2D86', '#8D867B', '#EE9A2B', '#CF4326', '#5C8FC2', '#FFF4DC', '#E9A233', '#A08A60'];
const palGL = 'vec3 pal(float i){' + PAL.map((h, i) => { const c = new THREE.Color(h); return `if(i<${i}.5)return vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)});`; }).join('') + 'return vec3(1.);}\nconst float LC[5]=float[5](3.,5.,1.,4.,6.);';

export const U = {
  uTime: { value: 0 }, uP: { value: 1 }, uReveal: { value: 20 }, uFieldAmt: { value: 1 }, uClear: { value: 1 }, uBurst: { value: 0 }, uSing: { value: 1 }, uTilt: { value: 0 }, uPour: { value: 1 }, uPouring: { value: 0 }, uCopy: { value: 1 }, uCrackW: { value: 0 }, uTrem: { value: 0 },
  uFA: { value: v4(0, 6, 1.8, .9) }, uFB: { value: v4(0, 6, 1.8, .9) }, uSA: { value: 1 }, uSB: { value: 1 }, uHover: { value: v4() },
  t8: { value: null }, tH: { value: null }, tN: { value: null }, uPx: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
  uL: { value: v3(-.6, .35, -.5) }, uKey: { value: v3(1, 1, 1) }, uAmb: { value: v3(.1, .1, .1) }, uLP: { value: v3(-6, 4, -5) }, uPool: { value: v4(0, 0, 6, 1) }, uCam: { value: v3() },
  uDir: { value: v4(0, 0, 0, 0) }, uSpread: { value: .6 }, uHop: { value: v4(1, 2, .3, 0) }, uLift: { value: 0 }, uRate: { value: 0 }, uFall: { value: 0 },
  uSize: { value: .026 }, uProj: { value: 1000 }, uFocus: { value: v4(11, 0, 0, 0) }, uRing: { value: 0 }, uRingF: { value: v4(0, 6, 1.8, .9) },
  uSlab: { value: v4(0, 0, 2.7, 2.7) }, uSlabE: { value: v4(0, 0, 1, 0) }, uJack: { value: 0 }, uPillar: { value: 0 }, uPX: { value: v4(0, 0, 0, 0) }, uPH: { value: v4(0, 0, 0, 0) },
  uC0: { value: Array.from({ length: 6 }, () => v3()) }, uC1: { value: Array.from({ length: 6 }, () => v3()) }, uCO: { value: Array.from({ length: 6 }, () => v4()) }, uMag: { value: 0 }, uGhost: { value: 0 }, uSX: { value: 0 }, uAir: { value: .6 }, uMir: { value: .07 }, uHang: { value: v4(0, 0, 0, 0) }, uSkew: { value: 0 }, uSha: { value: 1 }, tA: { value: null }, tB: { value: null }, tR: { value: null }, tG0: { value: null }, tG1: { value: null }, tG2: { value: null }, tK: { value: null }, uHm: { value: .5 }, uGold: { value: v4(4.4, -99, 0, 1) }, uSeat: { value: 0 }, uUnder: { value: 0 }, uFlood: { value: 0 }, uWait: { value: 0 }
};
const LAYER = palGL + `
uniform float uGhost;uniform vec4 uPX,uPH;
float roof(float d,float w){return max(0.,w-d)*.62;}
vec4 mx(vec4 a,vec4 b){return b.a>a.a?b:a;}
vec4 layer(int S,vec2 p,vec4 F){
  vec4 o=vec4(pal(0.),0.);
#if SA==12||SB==12
  if(S==12){float f=vn(p*.8+7.)*.55+vn(p*2.1+1.)*.45+.09*(vn(p*7.)-.5)+.07*(vn(p*24.)-.5);o.a=.075*sm(.44,.72,f)+.006*vn(p*vec2(5.,16.)+vn(p*2.)*3.)*sm(.4,.6,f);return o;}
#endif
#if SA==10||SB==10
  if(S==10){float d=fldD(p,F);o.a=roof(d,.1);return o;}
#endif
#if SA==1||SB==1
  if(S==1){
    float h=texture2D(t8,p/vec2(19.2,10.8)+.5).r;o.a=h;
    if(uFieldAmt>.01){float m=mask1(p);if(m>.01){float d=fldD(p,F);o=mx(o,vec4(pal(0.)*.34,roof(d,.05)*uFieldAmt*m));}}
    if(p.x>L1X&&p.x<uReveal&&abs(p.y-L1Z)<.85){float e=.02,z=line1(p.x,uTime),s=(line1(p.x+e,uTime)-z)/e;float d=abs(p.y-z)/sqrt(1.+s*s);o=mx(o,vec4(pal(1.),roof(d,.075)*sm(0.,.2,p.x-L1X)));}
  }
#endif
#if SA==2||SB==2
  if(S==2){for(int i=0;i<3;i++){float k=float(i),s=i==0?1.:.8;vec2 c=cen2(k),q=p-c;if(abs(q.x)<W2*s&&abs(q.y)<.8*s){float e=.02,z=line2(q.x,k,uTime),g=(line2(q.x+e,k,uTime)-z)/e;float d=abs(q.y-z)/sqrt(1.+g*g);o=mx(o,vec4(pal(i==0?1.:0.),roof(d,i==0?.055:.036)*(i==0?1.:uClear)));}}}
#endif
#if SA==3||SB==3
  if(S==3){vec2 g=vec2(.235,.175),q=p+vec2(5.24,2.),b=floor(q/vec2(2.71,1.335));if(b.x>=0.&&b.x<4.&&b.y>=0.&&b.y<5.){q-=b*vec2(2.71,1.335);vec2 c=floor(q/g);if(c.x<10.&&c.y<5.){float d=length((q-(c+.5)*g)*vec2(.86,1.15));float s=.8+.4*h21(b*vec2(10.,5.)+c+3.);o.a=max(0.,.085*s-d)*1.2;}}}
#endif
#if SA==4||SB==4||SA==5||SB==5
  if(S==4||S==5){float sq=squeeze(p.x,uBurst);for(int i=0;i<5;i++){float k=float(i);if(abs(p.y-laneZ(k)*sq)>.17+.46*sq)continue;vec2 l=lane(p.x,k,uBurst);float q=(p.y-l.x)/l.y;if(abs(q)<1.){
      float st=.72+.5*vn(vec2((p.x-uTime*.882)*2.6,q*9.+k*13.));vec3 own=pal(LC[i]);float R=sm(.2,1.6,p.x);vec3 c=mix(mix(own,pal(1.),uBurst*(1.-R)),mix(pal(2.),own,sm(.02,.3,uBurst)),R);
      if(uHover.x>-.5)c*=mix(1.,mix(.22,1.25,1.-min(1.,abs(uHover.x-k))),(uBurst<.5?1.-R:R)*uHover.y);
      o=mx(o,vec4(c*st,l.y*.62*(1.-q*q)*(.8+.25*st)));}}}
#endif
#if SA==6||SB==6
  if(S==6){for(int i=0;i<3;i++){float x=i==0?uPX.x:i==1?uPX.y:uPX.z;vec2 q=abs(p-vec2(x,0.))-.47;float d=length(max(q,0.))+min(max(q.x,q.y),0.);float w=.11+.05*vn(p*5.+float(i)*7.);o.a=max(o.a,max(0.,w-max(d,0.))*.42);}}
#endif
#if SA==8||SB==8
  if(S==8){for(int i=0;i<2;i++){vec2 q=p-vec2(i==0?uSlabX.x:uSlabX.y,0.);if(max(abs(q.x),abs(q.y))<2.45){float d=fldD(q,F);o.a=max(o.a,roof(d,.085));}}}
#endif
#if SA==9||SB==9
  if(S==9){float x=p.x-jag(p.y),d=abs(x);float e=.5+.5*vEnv(p.y*1.1+2.);float w=.0;for(int k=0;k<3;k++){float kk=float(k),c=.34+kk*.22*(.72+.5*e);w=max(w,roof(abs(d-c),.066-.012*kk));}o.a=w*sm(5.6,4.,abs(p.y))*(1.-.0*x);}
#endif
  return o;
}`;
const HEAD = COMMON.replace('// page 8, 9', 'uniform vec2 uSlabX;uniform sampler2D t8;\n// page 8, 9');
U.uSlabX = { value: new THREE.Vector2(-2.9, 2.9) };
const DELAY = `uniform vec4 uDir;uniform float uSpread;
float dly(vec2 p,float r){float d=clamp(dot(uDir.xy,p)*.055+.5,0.,1.);d=mix(d,clamp(length(p)/9.,0.,1.),uDir.w);return mix(r,d,uDir.z);}`;

/* a, b: the two scenes that a page turn joins. One program for every two; with all of them in one program Windows needed two and a half seconds to translate it */
const heightF = (a, b) => `#define SA ${a}
#define SB ${b}
` + HEAD + LAYER + DELAY + `uniform float uLift;
varying vec2 vUv;
void main(){vec2 p=(vUv-.5)*vec2(19.2,10.8);p.y=-p.y;vec4 a,b;float ka=0.,kb=1.;
  if(uP<1.){float d=dly(p,.45),q=uP*(1.+uSpread);ka=1.-sm(0.,.34,q-d*uSpread);kb=sm(.62,1.,(q-dly(p,.5)*uSpread));}
  b=kb>0.?layer(SB,p,uFB):vec4(0);b.a*=kb;a=vec4(b.rgb,0.);if(ka>0.){a=layer(SA,p,uFA);if(SA==12){float t=sm(.0,.25,uP);a.a=t>0.?max(0.,a.a-t*(.02+.07*vn(p*13.)+.08*vn(p*47.)))*(1.-t):a.a;}else a.a*=ka;}
  if(uLift>0.){float lv=clamp(1.-uLift*2.2,0.,1.);if(SA==10)a.a*=lv;if(SB==10)b.a*=lv;} // what is in the air does not lie on the plate
  vec4 o=b.a>a.a?b:a;if(o.a<=0.){gl_FragColor=vec4(o.rgb,0.);return;}float e=sm(9.6,9.2,abs(p.x))*sm(5.4,5.1,abs(p.y));o.a*=e;
  o.a*=.86+.28*vn(p*9.)+.1*(vn(p*31.)-.5);gl_FragColor=o;}`;
const normF = HEAD + `varying vec2 vUv;uniform sampler2D tH;uniform vec2 uPx;uniform vec3 uL;uniform float uHm;
float H(vec2 u){return texture2D(tH,u).a;}
void main(){vec2 u=vUv;float h=H(u);vec2 e=uPx*1.1,c=vec2(19.2,10.8);float dx=(H(u+vec2(e.x,0.))-H(u-vec2(e.x,0.)))/(2.*e.x*c.x),dz=(H(u-vec2(0.,e.y))-H(u+vec2(0.,e.y)))/(2.*e.y*c.y);
  float s=1.;vec2 d=uL.xz;float l=length(d);d/=l;float tn=uL.y/l,j=h21(gl_FragCoord.xy);for(int i=0;i<13;i++){float t=.03+(float(i)+j)*.026*(1.+float(i)*.22);if(h+t*tn>uHm)break;float hh=H(u+vec2(d.x,-d.y)*t/c);s=min(s,1.-clamp((hh-h-t*tn)*(26./(1.+t*7.)),0.,1.));}
  gl_FragColor=vec4(dx,dz,s,h);}`;

const PLATE_V = HEAD + `uniform sampler2D tN;varying vec3 vP;uniform float uRing;uniform vec4 uRingF;
void main(){vec3 p=vec3(position.x,0.,-position.y);vec2 u=vec2(p.x/19.2+.5,.5-p.z/10.8);if(abs(p.x)<9.6&&abs(p.z)<5.4)p.y=texture2D(tN,u).a;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const PLATE_F = HEAD + palGL + `uniform sampler2D tK;float vt(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tK,(i+f+.5)/1024.).r;}

varying vec3 vP;uniform sampler2D tN,tH;uniform vec3 uL,uKey,uAmb,uLP,uCam;uniform vec4 uPool,uRingF,uSlab,uSlabE,uPX,uPH;uniform float uRing,uJack,uPillar,uMag,uPouring,uFlood,uWait;
float bx(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float hitB(vec3 o,vec3 d,out float ty){float best=1e9;ty=0.;for(int i=0;i<4;i++){float x=i==0?uPX.x:i==1?uPX.y:i==2?uPX.z:uPX.w,h=i==0?uPH.x:i==1?uPH.y:i==2?uPH.z:uPH.w;if(h<.01)continue;vec3 a=(vec3(x-.47,0.,-.47)-o)/d,b=(vec3(x+.47,h,.47)-o)/d,mn=min(a,b),mxx=max(a,b);float t0=max(max(mn.x,mn.y),mn.z),t1=min(min(mxx.x,mxx.y),mxx.z);if(t1>max(t0,0.)&&t0<best){best=t0;ty=o.y+d.y*t0;}}return best;}
void main(){
  if(length(uCam-vP)-uPool.z*3.4>34.){gl_FragColor=vec4(0,0,0,1);return;}
  vec2 p=vP.xz;vec2 u=vec2(p.x/19.2+.5,.5-p.y/10.8);bool in0=abs(p.x)<9.58&&abs(p.y)<5.38;vec4 n4=in0?texture2D(tN,u):vec4(0,0,1,0);vec3 tint=in0?texture2D(tH,u).rgb:vec3(0);float h=n4.a,sh=n4.z;
  vec3 V=normalize(uCam-vP),Ld=normalize(uLP-vP*.35);float dist=length(uCam-vP);
  float pool=exp(-dot((p-uPool.xy),(p-uPool.xy))/(uPool.z*uPool.z))*uPool.w;
  // the hit: the plate itself stands in waves for a moment
  vec2 rg=vec2(0);if(uRing>.001){vec3 f=fld(p,uRingF);rg=f.yz*uRing*(.10/uRingF.z);}
  // brushed black iron
  float far=clamp(dist*.03,0.,1.);
  float fa=sm(5.,14.,dist);float hl=mix(vt(vec2(p.x*2.3,p.y*150.)),.5,fa)*.35+mix(vt(vec2(p.x*.7+3.,p.y*47.)),.5,sm(12.,30.,dist))*.4+vt(vec2(p.x*.4,p.y*19.))*.25;float hl2=vt(vec2(p.x*.25,p.y*23.));
  vec3 N=normalize(vec3(-rg.x+(hl2-.5)*.012,1.,-rg.y+(hl-.5)*.16));vec3 Hh=normalize(Ld+V);
  float ax=.075,az=.42;float e=(Hh.x*Hh.x/(ax*ax)+(Hh.z-N.z)*(Hh.z-N.z)/(az*az))/max(dot(Hh,N)*dot(Hh,N),.02);
  float eb=exp(-e*.125),e2=eb*eb,e4=e2*e2;float sp=e4*e4*.55+eb*.085;float fr=1.-max(dot(V,N),0.);fr*=fr;fr*=fr;
  vec3 iron=vec3(.0046,.0040,.0056)*(.7+.6*hl)+uKey*sp*(.12+1.25*hl*hl)*vec3(.185,.185,.205)*(.2+pool)+uAmb*vec3(.034,.028,.036)*(.25+.9*hl2)*(pool*.8+.1);
  iron+=uKey*fr*.02;
  iron+=uKey*vec3(.0085,.0082,.0092)*(.45+1.1*hl)*pool*max(Ld.y,0.)*(.6+.8*hl2);if(uFlood>.001)iron+=uKey*vec3(.034,.032,.037)*(.65+.6*hl)*uFlood*(.25+pool);iron*=mix(.06,1.,sh);
  // scratches and stray dust
  float sc=vt(vec2(p.x*3.+p.y*1.7,p.y*61.-p.x*37.));sc*=sc;sc*=sc;sc*=sc;iron+=uKey*sc*sc*.022*pool;
  vec2 g=p*46.;vec2 id=floor(g);float r=h21(id);if(r>.9965){float d=length(fract(g)-.5-.3*(h22(id)-.5));iron+=sm(.42,.1,d)*pal(0.)*uKey*(.05+.3*pool)*sh*sm(26.,8.,dist);}
  float slab=1.;
  if(uSlabE.x>.001){float ex=(1.-uSlabE.x)*14.;float jg=jag(p.y)*uSlabE.y;float out_=uSlabE.z;
    float l=max(max(p.x-(uSlabX.x+uSlab.z+jg)-ex,(uSlabX.x-uSlab.z*out_)-p.x-ex),abs(p.y)-uSlab.w*out_-ex),rr=max(max((uSlabX.y-uSlab.z+jg)-p.x-ex,p.x-(uSlabX.y+uSlab.z*out_)-ex),abs(p.y)-uSlab.w*out_-ex);
    float d=min(l,rr);float edge=sm(.045,0.,-d)*step(d,0.);iron+=edge*uKey*vec3(.5,.44,.38)*(.12+.8*pool)*(.4+.8*hl);
    slab=sm(.004,-.004,d);float wall=sm(.0,.05,d)*sm(.16,.05,d);iron=mix(vec3(.0012,.001,.0016)+wall*vec3(.02,.017,.02)*pool,iron,slab);
    if(uCrackW>.001){float x=p.x-jag(p.y);iron+=pal(7.)*exp(-abs(x)*5.)*.045*gold(p.y,.25)*uCrackW*12.;if(abs(x)<uCrackW*1.5){float nn=vt(p*vec2(26.,9.))*.5+vt(p*70.)*.5,w=uCrackW*(.75+.6*vt(vec2(p.y*2.3,3.)));float m=sm(w,w*.72,abs(x))*gold(p.y,.025);float q=x/w;vec3 gn=normalize(vec3(q*1.1+(nn-.5)*.9,1.,(nn-.5)*.7));vec3 rf=reflect(-V,gn);float sp2=pow(max(dot(rf,Ld),0.),9.)+.35*pow(max(dot(rf,normalize(vec3(.7,.6,-.3))),0.),4.);
      iron=mix(iron,pal(7.)*(.13+.6*max(dot(gn,Ld),0.))*uKey+vec3(1.,.78,.36)*sp2*uKey*1.5,m);}}
  }
  if(uJack>.001&&abs(p.y-.4)<1.&&abs(p.x)<7.2){for(int i=0;i<7;i++){float k=float(i),big=i==0?1.:0.,cx=i==0?0.:i<4?-1.2-1.6*k:1.6*k-3.6,rr=mix(.215,.40,big);vec2 q=(p-vec2(cx,.4))/rr;float d=length(q);if(d>2.4)continue; // Seoul and the six sockets
      vec2 e=q/max(d,1e-3);float ring=sm(.27,.21,abs(d-1.))*uJack;vec3 bn=normalize(vec3(e.x*(d-1.)*7.,1.,e.y*(d-1.)*7.));float bs=pow(max(dot(reflect(-V,bn),Ld),0.),10.),wt=i>3?1.+1.1*uWait:1.;
      iron*=1.-uJack*.6*sm(1.7,1.2,d);iron=mix(iron,vec3(.0005),sm(.86,.80,d)*uJack);iron=mix(iron,(pal(7.)*(.09+.30*max(dot(bn,Ld),0.)+.10*e.y*(d-1.)*4.)+vec3(1.,.8,.45)*bs*.8)*uKey*(.3+pool*.6)*wt,ring);}}
  // a sound seen as light on the metal
  if(uMag>.001){float z0=0.;float g1=uSB==1||uSA==1?exp(-abs(p.y-L1Z)*2.4)*sm(L1X-.4,L1X+1.,p.x)*sm(uReveal+.3,uReveal-1.,p.x):0.;iron+=pal(1.)*g1*uMag*(.05+.12*hl);}
  if(uPillar>.001){float ty;vec3 rd=reflect(-V,normalize(vec3((hl2-.5)*.02,1.,(hl-.5)*.05)));float t=hitB(vP+vec3(0,.002,0),rd,ty);if(t<50.){float ly=fract(ty/.25);vec3 c=pal(0.)*(.10+.32*uKey*max(uL.z+.35,.1))*sm(.02,.1,ly)*sm(1.,.9,ly);iron+=c*exp(-ty*.42)*.34*uPillar;}
    float t2=hitB(vP+vec3(0,.002,0),normalize(uLP-vec3(uPX.y,0.,0.)),ty);if(t2<50.){sh*=mix(1.,.08,uPillar);iron*=mix(1.,.16,uPillar);}}
  vec3 c=iron;
  if(h>.0015&&slab>.5){
    vec2 gp=p*(uSA==12?210.:62.);vec2 a=h22(floor(gp)),b=h22(floor(gp*2.1+9.));float nr=sm(30.,7.,dist);
    vec3 n=normalize(vec3(-n4.x+(a.x-.5)*.9*nr,1.,-n4.y+(a.y-.5)*.9*nr));vec3 L=normalize(mix(uL,normalize(uLP-vP),.35));
    float df=max(dot(n,L),0.)*sh;float wrap=max(dot(n,L)*.5+.5,0.);float gr=.62+.38*a.x+.3*(b.x-.5);
    vec3 s=tint*(uKey*df*1.05*(.18+pool)+uAmb*(.35+.5*wrap)*(.3+pool*.8))*gr;
    if(b.y>.985)s+=pow(max(dot(reflect(-V,normalize(n+vec3(b.x-.5,0.,a.y-.5))),L),0.),18.)*uKey*2.2*sh*pool;
    c=mix(c,s,sm(.0015,.012,h));}
  float fog=dist>uPool.z*3.4?exp(-(dist-uPool.z*3.4)*.16):1.;gl_FragColor=vec4(c*fog,1.);
}`;

const GRAIN_C = HEAD + palGL + DELAY + `
layout(location=0) out highp vec4 o0;layout(location=1) out highp vec4 o1;layout(location=2) out highp vec4 o2;
uniform sampler2D tA,tB,tR;uniform sampler2D tN;uniform vec3 uL,uKey,uAmb,uLP,uCam,uC0[6],uC1[6];uniform vec4 uHop,uFocus,uPool,uCO[6],uPX;uniform float uLift,uRate,uFall,uSize,uProj,uPouring,uGhost,uSkew;uniform float uSX,uAir,uSeat;
vec2 settle(vec2 p,vec4 F){for(int i=0;i<5;i++){vec3 f=fld(p,F);vec2 d=f.x*f.yz/(dot(f.yz,f.yz)+.06*F.z*F.z);float l=length(d);d*=min(1.,.55/max(l,1e-4));p-=d;}return p;}
vec3 place(int S,vec4 a,vec4 r,vec4 F,out vec3 col,out float sc){
  sc=1.;col=pal(0.);vec2 base=(r.xy*2.-1.)*vec2(9.6,5.4);
  if(S==12){vec2 j=(h22(vec2(floor(uTime*24.),r.z*917.))-.5)*.014*uTrem;return vec3(base.x+j.x,abs(j.y)*1.6*uTrem,base.y+j.y);}
  if(S==10||int(a.w)==3){vec2 q=settle(base,F);vec3 f=fld(q,F);vec2 n=f.yz/max(length(f.yz),1e-3);float g=(r.z+r.w-1.);q+=n*g*(S==10?.085:.045);if(r.w>.93)q=mix(q,base,.6);if(S==10)return vec3(q.x,0.,q.y);
    float m=mask1(q);sc=uFieldAmt*m*(.8);col=pal(0.)*.36;return vec3(q.x,0.,q.y);}
  int k=int(a.w);col=pal(floor(fract(a.w)*20.+.5));vec3 p=a.xyz;
  if(k==6){sc=0.;}
  else if(k==1){float ly=fract(p.y/.25);col*=mix(.22,1.,sm(.04,.20,ly)*sm(1.04,.84,ly));} // the layers can be counted
  else if(k==2){float x=a.x,e=.015,z=line1(x,uTime),s=(line1(x+e,uTime)-z)/e;vec2 n=vec2(-s,1.)/sqrt(1.+s*s);p=vec3(x+n.x*a.y*.07,0.,z+n.y*a.y*.07);sc=sm(uReveal+.05,uReveal-.02,x);p.y+=sm(.5,0.,uReveal-x)*r.z*.55*step(x,uReveal);}
  else if(k==4){float x=-9.8+19.6*fract(a.x+uTime*.045);vec2 l=lane(x,a.y,uBurst);p=vec3(x,abs(a.z)>.9?r.w*r.w*.28:0.,l.x+a.z*l.y);int i=int(a.y+.5);vec3 own=pal(LC[i]);float R=sm(.2,1.6,x);col=mix(mix(own,pal(1.),uBurst*(1.-R)),mix(pal(2.),own,sm(.02,.3,uBurst)),R);if(uHover.x>-.5)col*=mix(1.,mix(.22,1.25,1.-min(1.,abs(uHover.x-a.y))),(uBurst<.5?1.-R:R)*uHover.y);}
  else if(k==5){float q=a.x,t=uTime;float am=(1.-pow(abs(q),2.6))*(.22+.78*pow(abs(sin(q*8.+sin(t*.5+q*3.)*.7)*cos(q*3.7-t*.31)),.75))*(.75+.25*sin(q*31.+t*1.1))*uSing*mix(1.,.6,sm(.18,.36,q));float v=a.y;p=vec3(q*4.7+.06*sin(v*7.+t),3.5*am*pow(v,.72),-3.1+a.z*.22*(1.+v)+.16*sin(q*7.+t*.6));col=mix(pal(1.),pal(6.),pow(v,5.)*.8);col*=.45+1.0*pow(1.-v,.7)+.5*v*v;}
  else if(k==7){vec2 q=vec2(a.x,a.z);float d=clamp((q.x+5.6)/7.2+(r.w-.5)*.16*sm(1.,.75,uClear)*sm(0.,.12,uClear),0.,1.);float u=sm(0.,1.,uClear*3.4-d*2.4);vec2 to=vec2(1.05+.25*r.x,-.25+(q.y+.25)*.9);p=vec3(mix(q.x,to.x,u),.05+.012*r.w+sin(PI*u)*(.08+.4*r.z*r.z)+.25*u*r.y,mix(q.y,to.y,u));vec2 j=(h22(vec2(floor(uTime*12.),r.z*917.))-.5)*.05*(1.-u);p.xz+=j;sc=1.-sm(.72,1.,u);}
  else if(k==8){float s=a.z<.5?1.:.8,e=.015;float z=line2(a.x*s,a.z,uTime),g=(line2(a.x*s+e,a.z,uTime)-z)/e;vec2 n=vec2(-g,1.)/sqrt(1.+g*g),c=cen2(a.z);p=vec3(c.x+a.x*s+n.x*a.y*.05*s,0.,c.y+z+n.y*a.y*.05*s);sc=a.z<.5?1.:.85*(.3+.7*uClear);col*=a.z<.5?1.:.3+.7*uClear;}
  else if(k==9){int i=int(a.x+.5);vec3 A=uC0[i],B=uC1[i];vec4 o=uCO[i];float s=a.y;bool late=i>2;p=mix(A,B,s);p.y+=4.*s*(1.-s)*o.x+o.w*s*s;vec3 t=normalize(B-A);vec3 sd=vec3(-t.z,0.,t.x);float wv=sin(s*PI*3.)*sin(uTime*3.+a.x)*.03*o.y;
    float plug=sm(.90,.912,s)*sm(.975,.962,s),rd=mix(.078,.15,plug)*mix(1.,.45,sm(.962,.975,s));vec2 tn=normalize(vec2(abs(B.x-A.x),4.*(1.-2.*s)*o.x+2.*o.w*s));vec3 nu=vec3(-tn.y*sign(B.x-A.x),tn.x,0.);p+=sd*cos(a.z)*rd+nu*sin(a.z)*rd+vec3(0,wv,0)+(vec3(r.x,r.y,r.z)-.5)*.02;p.y=max(p.y,.01);
    float pu=exp(-pow(s-fract(uTime*.22+a.x*.31)*1.1,2.)*160.)*(late?sm(.9,.6,s):1.);col=mix(pal(0.)*mix(.12,1.02,o.y),pal(1.)*1.6,pu*o.y);float tp=sm(.90,.912,s);
    col=mix(col,late?pal(1.)*(.55+1.1*(.5+.5*sin(uTime*2.4+a.x*.9)))*mix(.45,1.,o.y):pal(7.)*1.2,tp);}
  else if(k==10){p=vec3(jag(a.z)+a.x*uCrackW*1.35,.01+.03*r.z,a.z);sc=gold(a.z,.012)*.9;}
  else if(k==11){float f=fract(r.x+uTime*1.1),zf=uGold.x;p=vec3(jag(zf)+(r.y-.5)*.09*(1.+f),4.4*(1.-f*f),zf+(r.z-.5)*.08);sc=uPouring*.38;}
  else if(k==12){p=vec3(a.x+(a.y<.5?uSlabX.x:uSlabX.y),0.,a.z);}
  else if(k==13){float f=floor(a.y),lay=(f+.5+.55*(fract(a.y)-.5))*.25,on=sm(0.,1.,uGhost*2.2-f/30.*1.2);p=vec3(uPX.w+a.x*(.47+.05*sin(uTime*1.7+f)),mix(.012*r.z,lay+.02*sin(uTime*2.+f*.7),on),a.z*.47);sc=on;col=pal(1.);}
  return p;}
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy);vec4 aA=texelFetch(tA,at,0),aB=texelFetch(tB,at,0),r=texelFetch(tR,at,0);vec3 ca,cb;float za=1.,zb=1.;vec3 A,B,pos,vel=vec3(0);float u=1.,sc;
  B=place(uSB,aB,r,uFB,cb,zb);pos=B;sc=zb;vec3 col=cb;float lift=0.;
  if(uP<1.){A=place(uSA,aA,r,uFA,ca,za);float d=dly(A.xz,r.z);if(uSkew>.5)d=clamp(B.y/5.2*.72+r.z*.28,0.,1.);bool born=false;if(uSkew<-.5){d=clamp((1.-A.y/5.2)*.72+(int(aB.w)==9?1.-aB.y:r.z)*.28,0.,1.);if(A.y<.012)d=.1+.5*r.z;if(za<.02){born=true;A=B;d=.5;}}u=clamp(uP*(1.+uSpread)-d*uSpread,0.,1.);if(born)zb*=sm(.72,1.,uP);
    float e=uFall>.5?u*u*(3.-2.*u):u*u*u*(u*(u*6.-15.)+10.),de=uFall>.5?6.*u*(1.-u):30.*u*u*(1.-u)*(1.-u);
    vec3 dl=B-A;pos=A+dl*e;sc=born?zb:mix(za,zb,sm(.3,.8,u));col=mix(ca,cb,sm(.25,.75,u));
    float q=uHop.x*(.25+1.3*r.w*r.w),n=uHop.y,s=sin(PI*n*u),y=abs(s)*(1.-.62*u)*q;pos.y+=y;vel=dl*de*uRate;vel.y+=(PI*n*cos(PI*n*u)*sign(s)*(1.-.62*u)*q)*uRate;
    vec2 tw=vec2(sin(r.x*40.+u*5.),cos(r.y*40.+u*4.))*sin(PI*u)*uHop.z;pos.xz+=tw;
    if(uHop.w>0.){float an=uHop.w*sin(PI*u);float c=cos(an),s2=sin(an);pos.xz=mat2(c,-s2,s2,c)*pos.xz;}
  }
  if(uLift!=0.){float am=r.w<.88?.86+.07*r.z*r.x:.86*sqrt(r.w*8.33-7.33)*r.z+.05;am+=.05*sin(pos.x*1.3+1.)*cos(pos.z*1.1);pos.y+=uLift*am;pos.xz+=(r.xy-.5)*uLift*.03*(r.w<.88?1.:3.);vel.y+=uHover.z*am;}
  r.x=fract(r.x*113.7+r.z*7.3);r.y=fract(r.y*91.3+r.w*5.7); // looks must not depend on the place a grain was dealt
  if(uSA==8||uSB==8){vec2 k8=(uSB==8?aB:aA).xz;r=mix(r,vec4(h22(k8*91.7+300.),h22(k8*47.3+500.)),uSA==uSB?1.:uSB==8?sm(.5,1.,u):1.-sm(0.,.5,u));} // page 8: the two plates are the same down to the size and the shade of every grain
  vec2 uv=vec2(pos.x/19.2+.5,.5-pos.z/10.8);vec4 g=abs(pos.x)<9.55&&abs(pos.z)<5.35?texture2D(tN,uv):vec4(0,0,1,0);
  float up=sm(.02,.22,pos.y);
  vec3 rn=normalize(vec3(r.x-.5,r.y-.35,r.z-.5)+1e-3);vec3 nn=normalize(mix(vec3(-g.x,1.,-g.y)+rn*.55,rn+vec3(0,.4,0),up));
  if(uSX>.0&&pos.y>.03){float cx=pos.x<(uPX.x+uPX.y)*.5?uPX.x:pos.x<(uPX.y+uPX.z)*.5?uPX.y:pos.x<(uPX.z+uPX.w)*.5?uPX.z:uPX.w;vec3 fn=pos.z>.468?vec3(0,0,1):pos.x-cx>.468?vec3(1,0,0):pos.x-cx<-.468?vec3(-1,0,0):vec3(0,1,0);nn=normalize(mix(nn,fn+rn*.28,uSX));up*=1.-uSX;g.z=1.;}
  float sh=mix(g.z,1.,up),gs=mix(.55+.9*r.x*r.x+.3*r.w+.8*step(.96,r.z),.42+1.1*r.x*r.x*r.x+.2*r.w+1.2*step(.982,r.z),uSeat)*mix(1.,uAir,up);
  vec3 L=normalize(mix(uL,normalize(uLP-pos),.35));vec3 V=normalize(uCam-pos);float pool=exp(-dot(pos.xz-uPool.xy,pos.xz-uPool.xy)/(uPool.z*uPool.z))*uPool.w;pool=mix(pool,max(pool,.35*uPool.w),up);
  float df=max(dot(nn,L),0.)*sh;float gl=pow(max(dot(reflect(-V,nn),L),0.),22.)*sh*step(.8,r.y);
  vec3 c=col*(uKey*df*1.25*(.2+pool)+uAmb*(.55+.3*nn.y)*(.35+pool))*(.6+.75*r.z);c*=1.-.25*up;c+=col*uKey*.05*up*(.3+pool);c+=uKey*gl*1.6*pool;
  o0=vec4(pos,sc<.02?0.:floor(gs*512.)+min(sc*.5,.99));o1=vec4(vel,up);o2=vec4(c,g.a);
}`;
// drawn from those textures: small round points when nothing moves, long quads along the way of each grain when it does
const GRAIN_V = `precision highp float;precision highp int;precision highp sampler2D;
#define sm(a,b,x) smoothstep(a,b,x)
uniform sampler2D tG0,tG1,tG2;uniform vec3 uL;uniform vec4 uFocus;uniform float uKind,uSize,uProj,uMir,uSha,uSeat,uUnder;
varying vec4 vC;varying vec4 vS;varying vec3 vN;varying vec3 vQ;
void main(){
  int id=int(position.x+.5);
#ifdef QUAD
  int cn=id&3;id>>=2;
#endif
  ivec2 at=ivec2(id%400,id/400);vec4 g0=texelFetch(tG0,at,0);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;if(g0.w<.5)return;
  vec4 g1=texelFetch(tG1,at,0),g2=texelFetch(tG2,at,0);vec3 pos=g0.xyz,vel=g1.xyz;float up=g1.w,sc=fract(g0.w)*2.,gs=floor(g0.w)/512.;
  if(uKind<.5)pos.y+=g2.a+mix(.004,uSize*gs*.42,uSeat);else if(uKind<1.5){if(up<.004)return;vec2 o=clamp(-uL.xz/max(uL.y,.12)*pos.y,-4.5,4.5);pos.xz+=mix(o,vec2(.10,.06)*pos.y,uUnder);pos.y=.012;gs*=1.35;}else{if(pos.y<.012)return;pos.y=-pos.y;}
  vec4 mv=viewMatrix*vec4(pos,1.),cp=projectionMatrix*mv;float z=-mv.z;if(z<.2)return;
  float R=uSize*gs*uProj/max(z,.15)*.5;float co=abs(z-uFocus.x)/max(z,.3)*uFocus.y;float R2=min(sqrt(R*R+co*co),46.);
  vec2 s=vec2(0.);float sl=0.;
  if(uFocus.z>0.){vec4 m2=projectionMatrix*viewMatrix*vec4(pos-vel*uFocus.z,1.);s=(cp.xy/cp.w-m2.xy/max(m2.w,.1))*.5*vec2(uFocus.w*1.7778,uFocus.w);sl=min(length(s),46.);s=normalize(s+1e-5)*sl;R/=sqrt(1.+.22*sl/max(R,.7));R2=min(sqrt(R*R+co*co),46.);}
  float al=1.;if(R2<.72){al=R2/.72;R2=.72;}al*=clamp(R*R/(R2*R2)*2.2,.0,1.);al*=R2*2./(R2*2.+sl*.55);
  R2*=sqrt(min(sc,1.4));vS=vec4(s.x,-s.y,R2,2.*R2+sl+1.5);float soft=clamp(co/max(R,1.),0.,1.);vQ=vec3(0.,0.,soft);
  vec3 c=g2.rgb;if(uKind>.5&&uKind<1.5){c=vec3(0.);al=min(1.,min(1.,al*2.3)*.5*sm(0.,.1,up)*uSha);}if(uKind>1.5){al*=uMir*sm(.01,.2,-pos.y)*exp(pos.y*(uMir>.2?.25:1.1));}
  if(al<.008)return;
#ifdef QUAD
  vec2 d=sl>.05?s/sl:vec2(1.,0.),w=vec2(-d.y,d.x);vec2 q=d*(sl*.5+R2+.75)*((cn&1)==0?-1.:1.)+w*(R2+.75)*(cn<2?-1.:1.);vQ.xy=vec2(q.x,-q.y);cp.xy+=q/(.5*vec2(uFocus.w*1.7778,uFocus.w))*cp.w;
#endif
  gl_Position=cp;gl_PointSize=vS.w;vec3 L=normalize(uL);vC=vec4(c,al);vN=vec3(L.xy,fract(float(id)*.618)*40.);
}`;
const GRAIN_F = `precision highp float;varying vec4 vC;varying vec4 vS;varying vec3 vN;varying vec3 vQ;
void main(){float vSoft=vQ.z;
#ifdef QUAD
  vec2 p=vQ.xy;
#else
  vec2 p=(gl_PointCoord-.5)*vS.w;
#endif
 vec2 a=vS.xy*.5;float l=dot(a,a);float t=l>.01?clamp(dot(p,a)/l,-1.,1.):0.;vec2 q=p-a*t;float d=length(q);float R=vS.z/(1.+.75*vSoft);
  float fd=1.;if(l>.25){float sl=sqrt(l),v=dot(p,a)/(sl*(sl+R)),k=min(1.,sl/(R*2.));v=max(0.,1.-v*v);fd=mix(1.,v,k);R*=mix(1.,.4+.6*v,k);} // a moving grain is a stroke that thins out at both ends
  else if(R>3.5){float an=atan(q.y,q.x);R*=.93+.05*sin(an*3.+vN.z)+.035*sin(an*4.+vN.z*2.);}
  float e=mix(.55,R*.75,vSoft);float m=smoothstep(R+e,R-e,d);if(m<.01)discard;vec3 c=vC.rgb;
  if(R>2.2){vec2 n=q/max(R,1.);float f=.72+.65*dot(n,normalize(vec2(-.6,-.7)))*(1.-vSoft);c*=max(f,.12);}
  gl_FragColor=vec4(c,vC.a*m*fd);}`;

/** the highest relief of each picture: shadows need not be looked for above it */
export const HM = [0, .5, .11, .15, .32, .32, .1, .02, .09, .08, .1, .02, .09];
const ramp = (n, k) => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i * k; return a; };
/** PlaneGeometry of three.js, number for number, written straight into its arrays; it lies round 0, so there is nothing to measure either */
export function plane(w, h, a, b) {
  const n = (a + 1) * (b + 1), P = new Float32Array(n * 3), M = new Float32Array(n * 3), T = new Float32Array(n * 2), I = new Uint16Array(a * b * 6), g = new THREE.BufferGeometry();
  for (let y = 0, i = 0; y <= b; y++) for (let x = 0; x <= a; x++, i++) { P[i * 3] = x * (w / a) - w / 2; P[i * 3 + 1] = -(y * (h / b) - h / 2); M[i * 3 + 2] = 1; T[i * 2] = x / a; T[i * 2 + 1] = 1 - y / b; }
  for (let y = 0, i = 0; y < b; y++) for (let x = 0; x < a; x++) { const p = x + (a + 1) * y, q = p + a + 1; I[i++] = p; I[i++] = q; I[i++] = p + 1; I[i++] = q; I[i++] = q + 1; I[i++] = p + 1; }
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(M, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.boundingSphere = new THREE.Sphere(); return g;
}
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.autoClear = false;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(36, 16 / 9, .1, 90);
    const rt = (w = 1280, h = 720) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.h = rt(); this.n = rt(); this.h2 = rt(960, 540); this.n2 = rt(960, 540); U.tH.value = this.h.texture; U.tN.value = this.n.texture;
    this.heights = {}; this.qn = quad(THREE, normF.replace('varying vec2 vUv;', ''), U);
    const pm = this.pm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: PLATE_V, fragmentShader: PLATE_F });
    { const n = new Uint8Array(1 << 20); let a = 7; for (let i = 0; i < n.length; i++) { a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d) + 0x6D2B79F5 | 0; n[i] = (a ^ a >>> 13) >>> 11 & 255; } const t = U.tK.value = new THREE.DataTexture(n, 1024, 1024, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; }
    const near = this.near = [[320, 180], [112, 63]].map(a => { const m = new THREE.Mesh(plane(19.2, 10.8, ...a), pm); m.frustumCulled = false; this.scene.add(m); return m; });
    const sh = new THREE.Shape([[-60, -60], [60, -60], [60, 60], [-60, 60]].map(a => new THREE.Vector2(...a))); sh.holes.push(new THREE.Path([[-9.6, -5.4], [-9.6, 5.4], [9.6, 5.4], [9.6, -5.4]].map(a => new THREE.Vector2(...a))));
    const far = new THREE.Mesh(new THREE.ShapeGeometry(sh), pm); far.frustumCulled = false; this.scene.add(far);
    const tr = this.gr = new THREE.WebGLRenderTarget(400, N / 400, { count: 3, type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); U.tG0.value = tr.textures[0]; U.tG1.value = tr.textures[1]; U.tG2.value = tr.textures[2];
    this.qg = quad(THREE, GRAIN_C, U, { glslVersion: THREE.GLSL3 });
    const pts = k => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ramp(N / k, k), 1)); g.boundingSphere = new THREE.Sphere(); return g; }, gp = pts(1), g3 = pts(3);
    const at = new THREE.BufferAttribute(ramp(N * 4, 1), 1), gq = [1, 3].map(k => { const n = N / k, ix = new Uint32Array(n * 6); for (let v = 0, j = 0; j < n * 6; v += k * 4) { ix[j++] = v; ix[j++] = v + 1; ix[j++] = v + 2; ix[j++] = v + 2; ix[j++] = v + 1; ix[j++] = v + 3; } const q = new THREE.BufferGeometry(); q.setAttribute('position', at); q.boundingSphere = gp.boundingSphere; q.setIndex(new THREE.BufferAttribute(ix, 1)); return q; });
    const mk = (kind, extra) => { const o = { uniforms: { ...U, uKind: { value: kind } }, vertexShader: GRAIN_V, fragmentShader: GRAIN_F, transparent: true, depthWrite: false, ...extra }; const pt = new THREE.Points(kind === 1 ? g3 : gp, new THREE.ShaderMaterial(o)), q = new THREE.Mesh(gq[kind === 1 ? 1 : 0], new THREE.ShaderMaterial({ ...o, side: THREE.DoubleSide, defines: { QUAD: 1 } })); for (const m of [pt, q]) { m.frustumCulled = false; m.renderOrder = kind === 0 ? 5 : kind; this.scene.add(m); } return on => { const f = U.uFocus.value.z > 0 && this.long; pt.visible = on && !f; q.visible = on && f; }; };
    this.grains = mk(0); this.shadow = mk(1, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.mirror = mk(2, { depthTest: false });
    this.bloom = new Bloom(THREE, r, { levels: 5, uniforms: 'uniform float uT,uFade,uExp;', values: { uT: U.uTime, uFade: { value: 1 }, uExp: { value: 1 } }, finish: `
      float gh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 finish(vec3 c,vec2 uv){c*=uExp*uFade;vec2 q=uv-.5;c*=1.-.55*dot(q,q)*1.6;vec3 x=c*1.05;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);vec3 s1=sqrt(x),s2=sqrt(s1),s3=sqrt(s2);x=max(vec3(0.),.662002687*s1+.684122060*s2-.323583601*s3-.0225411470*x);x=max(x,vec3(.045,.038,.05)*.55);float n=gh(gl_FragCoord.xy+fract(uT*7.)*91.);return x+(n-.5)*.022;}` });
  }
  size(res) { this.r.setPixelRatio(1); this.r.setSize(Math.round(1280 * res), Math.round(720 * res), false); this.bloom.resize(Math.round(1280 * res), Math.round(720 * res)); this.pxH = 720 * res; }
  buffers(list, R) { const f = a => { const t = new THREE.DataTexture(a, 400, N / 400, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }; this.buf = list.map(a => a && f(a)); U.tR.value = f(R); }
  use(a, b) { U.tA.value = this.buf[a]; U.tB.value = this.buf[b]; }
  view(c) { // c: { t:[x,y,z], d, el, yaw, fov } in degrees
    const el = c.el * Math.PI / 180, yw = c.yaw * Math.PI / 180, ce = Math.cos(el), se = Math.sin(el), k = this.cam, x = c.t[0] + c.d * ce * Math.sin(yw), y = c.t[1] + c.d * se, z = c.t[2] + c.d * ce * Math.cos(yw);
    k.fov = c.fov; k.position.set(x, y, z); k.up.set(-se * Math.sin(yw), ce, -se * Math.cos(yw)); k.lookAt(c.t[0], c.t[1], c.t[2]); if (c.roll) k.rotateZ(c.roll * Math.PI / 180); k.updateProjectionMatrix(); k.updateMatrixWorld();
    U.uCam.value.copy(k.position); U.uProj.value = this.pxH / Math.tan(k.fov * Math.PI / 360) / 2; U.uFocus.value.w = this.pxH;
  }
  /** the program for the sand of this moment. A page at rest borrows the one of the turn that leads to it (only its second scene is drawn then) */
  height() { const a = U.uSA.value, b = U.uSB.value, x = a !== b || U.uP.value < 1 || b > 9 ? a : b > 1 ? b - 1 : 10; return this.heights[x + '>' + b] ||= quad(THREE, heightF(x, b).replace('varying vec2 vUv;', ''), U); }
  render(o) {
    const r = this.r; this.grains(true); this.shadow(o.shadow > .002); this.mirror(o.mirror > .002); U.uSha.value = o.shadow; U.uMir.value *= Math.min(1, o.mirror);
    const hm = U.uHm.value = Math.max(HM[U.uSA.value], HM[U.uSB.value]) * 1.15; this.near[0].visible = hm > .12; this.near[1].visible = hm <= .12;
    const small = !!o.small, H = small ? this.h2 : this.h, M = small ? this.n2 : this.n, key = o.keep ? [U.uSA.value, U.uSB.value, U.uSlabX.value.x, U.uSlabX.value.y, small].join() : 0; // sand that lies still is not worked out again
    U.tH.value = H.texture; U.tN.value = M.texture; U.uPx.value.set(1 / H.width, 1 / H.height); if (!key || key !== this.key) { this.height().render(r, H); this.qn.render(r, M); } this.key = key; this.qg.render(r, this.gr);
    r.setRenderTarget(this.bloom.input); r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, this.cam);
    this.bloom.out.mat.uniforms.uFade.value = o.fade ?? 1; this.bloom.out.mat.uniforms.uExp.value = o.exp ?? 1; this.bloom.render(null, { strength: o.bloom ?? .12, threshold: o.th ?? .7, spread: 1 });
  }
}
