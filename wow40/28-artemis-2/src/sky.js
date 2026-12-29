/* sky.js : flat layers drawn over or behind the world: the 57 lines, the stars with a hole in them, the fire and the sea. */
import * as THREE from 'three';
import { quad, GLSL, textCanvas, sdf } from './fx.js';
const HEAD = `precision highp float;uniform vec2 uPix;uniform float uTime;${GLSL.hash}${GLSL.noise}\nvec2 P(){return vec2(vUv.x*1280.,(1.-vUv.y)*720.);}\n`;
const f = v => ({ value: v }), add = { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false };
export const LINES = { x0: 118, w: 1096, y0: 572, dy: 5, gap: 6, end: 118 + 1096 * 248655 / 252756, x1: 1214 };
/** the height of a year's line: ten years make a bundle */
export const rowY = i => LINES.y0 - LINES.dy * i - LINES.gap * Math.floor(i / 10);
export const rowAt = y => { const k = LINES.y0 - y, B = 10 * LINES.dy + LINES.gap, b = Math.max(0, Math.min(5, Math.floor((k + 3) / B))); return b * 10 + Math.max(0, Math.min(9, Math.round((k - b * B) / LINES.dy))); };
const F = x => x.toFixed(3);
export const lines = () => quad(THREE, `${HEAD}uniform float uN,uGold,uHi,uBright,uFlat,uLine;uniform vec4 uZoom;uniform vec2 uPan;uniform sampler2D uSil;   // zoom: centre x, y, scale
float seg(float d,float w,float z){return smoothstep(w+uPix.x*.9/z,w-uPix.x*.3/z,d);}
float sil(float x){float u=clamp(x/1280.,0.,1.)*127.,i=floor(u);return mix(texelFetch(uSil,ivec2(int(i),0),0).r,texelFetch(uSil,ivec2(int(min(127.,i+1.)),0),0).r,u-i);}
void main(){vec2 p=P();float z=uZoom.z;p=uZoom.xy+(p-uZoom.xy-uPan)/z;vec3 c=vec3(0.);
  float k=${F(LINES.y0)}-p.y,B=${F(10 * LINES.dy + LINES.gap)},b=clamp(floor((k+3.)/B),0.,5.),i=b*10.+clamp(floor((k-b*B)/${F(LINES.dy)}+.5),0.,9.);
  float y=${F(LINES.y0)}-i*${F(LINES.dy)}-b*${F(LINES.gap)},d=abs(p.y-y);bool dec=mod(i,10.)<.5;
  if(i<56.&&d<4.){float w=(dec?.95:.46)*max(uPix.x/z,.45);float dr=clamp(uN-i,0.,1.);dr=1.-pow(1.-dr,2.4);float e=mix(${F(LINES.x0)},${F(LINES.end)},dr);float on=smoothstep(.4,-.4,p.x-e)*step(${F(LINES.x0)},p.x)*step(.001,dr);
    float far=clamp((p.x-${F(LINES.x0)})/1090.,0.,1.);float h=dec?.40+.10*far:.062+.055*far+.02*hash1(i+3.);
    float wv=i-mod(uTime*7.,92.)+18.;h+=(dec?.10:.07)*exp(-wv*wv*.05);h+=(1.-dr)*1.4*exp(-(e-p.x)*.012);
    float hi=1.-smoothstep(.45,.55,abs(i-uHi));c+=vec3(.96,.93,.86)*(h+hi*1.5)*seg(d,w+hi*.5,z)*on;
    c+=vec3(1.,.96,.88)*smoothstep(1.75+uPix.x,1.75-uPix.x,length(p-vec2(e,y)))*(dec||hi>.5?1.1:.42)*step(.001,dr);}      // every year stops at the same point
  if(uLine>0.){float ys=mix(sil(p.x),${F(LINES.y0)},uFlat),sl=(sil(p.x+5.)-sil(p.x-5.))*.1*(1.-uFlat);float ds=abs(p.y-ys)/sqrt(1.+sl*sl);float xa=mix(-20.,${F(LINES.x0)},uFlat),xb=mix(1300.,${F(LINES.end)},uFlat);
    float gl=mix(.12+1.5*pow(vnoise(vec2(p.x*.031,2.)),1.5)+.9*vnoise(vec2(p.x*.13,5.)),1.,smoothstep(0.,.5,uFlat));float on=smoothstep(-.4,.4,p.x-xa)*smoothstep(.4,-.4,p.x-xb);
    c+=vec3(1.,.93,.80)*(seg(ds,mix(.70,.95*max(uPix.x,.45),uFlat),1.)*mix(1.25,.45,smoothstep(.6,1.,uFlat))+exp(-ds*.30)*.16*(1.-uFlat))*gl*uLine*on;}
  float yg=${F(rowY(56))};float dg=abs(p.y-yg);float eg=${F(LINES.x0)}+${F(LINES.w)}*uGold;float og=smoothstep(.5,-.5,p.x-eg)*step(${F(LINES.x0)},p.x)*step(.0001,uGold);
  float head=exp(-max(0.,eg-p.x)*.03);
  c+=vec3(1.,.70,.30)*(seg(dg,1.05,z)*1.25+exp(-dg*.42)*.10*(.4+head*1.2))*og;c+=vec3(1.,.78,.42)*exp(-length(p-vec2(eg,yg))*.42)*step(.001,uGold)*.8;
  float tk=smoothstep(.96,1.,uGold)*smoothstep(-1.,1.,p.y-${F(rowY(56) - 24)})*smoothstep(1.,-1.,p.y-${F(rowY(56) - 5)});c+=vec3(.96,.93,.86)*.7*seg(abs(p.x-${F(LINES.end)}),.6,z)*tk+vec3(1.,.70,.30)*seg(abs(p.x-${F(LINES.x1)}),.6,z)*tk;   // the two ticks: 4,101 miles apart
  gl_FragColor=vec4(c*uBright,0.);}`, { uPix: { value: new THREE.Vector2(1, 1) }, uTime: f(0), uN: f(56), uGold: f(1), uHi: f(-9), uBright: f(1), uFlat: f(0), uLine: f(0), uPan: { value: new THREE.Vector2() }, uZoom: { value: new THREE.Vector4(640, 360, 1, 1) }, uSil: f(new THREE.DataTexture(new Float32Array(128 * 4), 128, 1, THREE.RGBAFormat, THREE.FloatType)) }, add);
/** stars; a black disc with a torn edge stands in front of them. The disc also hides the earth, so it is drawn last. */
export const stars = () => quad(THREE, `${HEAD}uniform float uBright,uBand,uClr;uniform vec2 uShift;uniform vec4 uDisc,uClear;
void main(){vec2 p=P()+uShift;vec3 c=vec3(0.);for(int k=0;k<3;k++){float s=k==0?23.:k==1?41.:79.;vec2 q=p/s,i=floor(q);vec2 r=hash22(i+float(k)*17.);vec2 d=(fract(q)-.15-.7*r)*s;float m=hash2(i+9.+float(k)*5.);float b=pow(m,k==0?9.:k==1?7.:4.)*(k==2?1.5:.8);float w=(k==2?1.:.62)*max(1.,uPix.x);
    float tw=.8+.2*sin(uTime*(.7+m*2.)+m*40.);c+=mix(vec3(.72,.84,1.),vec3(1.,.90,.74),r.x)*b*tw*exp(-dot(d,d)/(w*w));}
  if(uBand>.001){vec2 b=vec2((p.x-640.)*.90+(p.y-346.)*-.436,(p.x-640.)*.436+(p.y-346.)*.90);float w=b.y+(vnoise(b*.006+3.)-.5)*90.;float g=exp(-w*w/26000.);float n=vnoise(b*.011)*.5+vnoise(b*.027+9.)*.28+vnoise(b*.063+5.)*.15+vnoise(b*.15)*.07;
    float lane=vnoise(vec2(b.x*.008,b.y*.022)+20.)*.6+vnoise(vec2(b.x*.022,b.y*.05)+7.)*.4;lane=smoothstep(.36,.62,lane+.0016*abs(w));float core=exp(-b.x*b.x/380000.);
    c+=mix(vec3(.30,.36,.46),vec3(.62,.50,.36),n*core)*g*n*n*(.25+.75*lane)*(.35+.75*core)*.62*uBand;
    vec2 q=mat2(.83,.56,-.56,.83)*p/5.5,i=floor(q),r=hash22(i+71.);vec2 d=(fract(q)-.1-.8*r)*5.5;c+=vec3(1.,.95,.88)*pow(hash2(i+3.),24.)*g*(.3+.7*lane)*.6*exp(-dot(d,d)/max(.5,uPix.x*uPix.x))*uBand;}
  vec2 z=(P()-uClear.xy)/uClear.zw;c*=mix(1.,smoothstep(.8,1.25,length(z)),uClr);gl_FragColor=vec4(c*uBright,1.);}`, { uClear: { value: new THREE.Vector4(-900, 0, 1, 1) }, uPix: { value: new THREE.Vector2(1, 1) }, uTime: f(0), uBright: f(1), uBand: f(0), uClr: f(1), uShift: { value: new THREE.Vector2() }, uDisc: { value: new THREE.Vector4() } });
export const disc = () => quad(THREE, `${HEAD}uniform vec4 uDisc;uniform vec3 uGlow;uniform float uRim,uTorn;uniform vec2 uGp;
float edge(float x){float s=0.,a=1.;for(int i=0;i<5;i++){s+=a*(vnoise(vec2(x,float(i)*7.))-.5);x*=2.13;a*=.5;}return s;}
void main(){vec2 p=P(),d=p-uDisc.xy;float r=length(d),an=atan(d.x,-d.y);float R=uDisc.z+uTorn*edge(an*uDisc.w+40.);float e=r-R;float a=smoothstep(uPix.x*.7,-uPix.x*.7,e);
  float g=exp(-length(p-uGp)*.0052);float l=exp(-max(0.,-e)*.16);float tx=vnoise(vec2(an*900.,-e*.35))*.7+.3*vnoise(p*.35);
  vec3 c=uGlow*(l*.9*tx+exp(-max(0.,-e)*.02)*.10*tx)*g+vec3(1.,.95,.86)*uRim*exp(-max(0.,-e)*.9)*smoothstep(.35,.9,vnoise(vec2(an*160.,3.)));
  gl_FragColor=vec4(c*a,a);}`, { uPix: { value: new THREE.Vector2(1, 1) }, uTime: f(0), uDisc: { value: new THREE.Vector4(640, 360, 500, 6) }, uGlow: { value: new THREE.Vector3() }, uRim: f(0), uTorn: f(0), uGp: { value: new THREE.Vector2(640, 300) } }, { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
/** the way home: 0 fire, 1 the sea from above. The letters burn: their mask is dragged along the flow. */
export function fire() {
  const c = textCanvas('마하 33', { w: 1024, h: 256, font: '400 214px Title', spacing: '-8px', y: 136 }), s = sdf(c, 26); const t = new THREE.DataTexture(s.data, s.w, s.h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return quad(THREE, `${HEAD.replace('uniform vec2 uPix;', 'uniform vec2 uPix;uniform int OCT;').replace('i<5', 'i<OCT')}uniform sampler2D txt;uniform float uIn,uBurn,uSea,uS,uUp,uPart,uWord,uRing,uRingR,uOver;uniform vec2 uC,uAng;
float word(vec2 p){vec2 q=(p-vec2(96.,150.))/vec2(1090.,272.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(txt,q).r;}
vec3 heat(float t){return vec3(1.9,.30,.055)*smoothstep(0.,.42,t)*t+vec3(1.4,.85,.22)*smoothstep(.30,.85,t)+vec3(.9,1.1,1.2)*smoothstep(.72,1.25,t);}
void main(){
  vec2 p=P();vec3 c=vec3(0.);float burn=uIn*uBurn;
  if(uSea>.002){
    const vec2 O=vec2(890.,330.);vec2 w=(p-O)*uS+vec2(250.,-30.)+vec2(uTime*5.,uTime*2.),P2=O+(p-O)*uS;
    float a=0.;vec2 g=vec2(0.);mat2 m=mat2(.8,.6,-.6,.8);vec2 x=w*.011;float am=1.,fl=1./(1.+.35*(uS-1.));for(int i=0;i<OCT;i++){vec2 dr=vec2(uTime*.22,uTime*.13)*float(i+1)*.55;float n=vnoise(x+dr);float n2=vnoise(x+vec2(.12,0.)+dr),n3=vnoise(x+vec2(0.,.12)+dr);g+=vec2(n2-n,n3-n)*am;a+=n*am;x=m*x*1.93;am*=.62*mix(1.,fl,.5);}
    vec3 n=normalize(vec3(-g*2.6*fl,1.));vec3 L=normalize(vec3(-.62,-.5,.6));float sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),150.);
    vec3 s=mix(vec3(.004,.030,.075),vec3(.012,.115,.215),smoothstep(.8,1.9,a))+vec3(.02,.07,.11)*max(dot(n,L),0.);s+=vec3(1.,.94,.82)*sp*1.5*smoothstep(560.,60.,length((p-vec2(1060.,250.))*vec2(1.,.8)));
    // three canopies from above and their shadow on the water
    float sway=sin(uTime*.5)*8.;vec2 C=O+vec2(sway,0.);if(distance(P2,C)<330.){
    for(int i=0;i<3;i++){float ang=float(i)*2.094+.5+.06*sin(uTime*.4);vec2 o=C+vec2(cos(ang),sin(ang))*66.;vec2 sh=P2-o-vec2(118.,96.);s*=1.-.55*smoothstep(62.,46.,length(sh));}
    for(int i=0;i<3;i++){float ang=float(i)*2.094+.5+.06*sin(uTime*.4);vec2 o=C+vec2(cos(ang),sin(ang))*66.;vec2 q=P2-o;float r=length(q),t=atan(q.y,q.x)+float(i);float go=abs(fract(t/6.2831853*20.)-.5)*2.;float R=60.+2.2*go;float k=smoothstep(R+uS,R-uS,r)*smoothstep(5.,7.,r);
      float stripe=step(.5,fract(t/6.2831853*10.))*step(r,46.)*step(24.,r)+step(r,14.);vec3 al=mix(vec3(.93,.90,.84),vec3(.85,.50,.12),stripe);vec3 nn=normalize(vec3(q/62.,.75));float df=max(dot(nn,L),0.);float seam=.72+.28*smoothstep(.0,.35,go);s=mix(s,al*(df*1.15+.20)*seam,k);}}
    // cloud: lumps that are bright towards the sun and blue-grey below; two sheets that we pass through on the way up
    if(uPart>.002){vec2 y=(p-O)*mix(1.,uS,.35)*.0042+vec2(uTime*.05,3.);float f0=fbm(y),f1=fbm(y+vec2(-.16,-.13));float cl=smoothstep(.62,.30,1.-f0-uPart*.62+.18);float sh=clamp(.55+(f0-f1)*3.6,0.,1.);
      vec3 k=mix(vec3(.055,.085,.14),vec3(.80,.80,.80),pow(sh,1.6)*(.12+1.1*f0))*(1.-.80*burn);k+=vec3(2.6,.85,.20)*burn*exp(-max(0.,abs((p.y-uC.y)+(p.x-uC.x)*.38)-90.)*.0075)*(.25+.9*sh);s=mix(s,k,cl);}
    for(int j=0;j<2;j++){float k=(uUp-.10-.26*float(j))/.62;if(k>0.){float zz=.0011*exp(k*3.4);vec2 y=(p-O)*zz+float(j)*vec2(7.3,2.1)+4.;float f0=fbm(y),f1=fbm(y+vec2(-.12,-.10));float cl=mix(smoothstep(.44,.66,f0),.42,smoothstep(.64,1.10,k))*smoothstep(.12,1.06,k);   // what is close is thin mist, what is far gathers: the picture grows lighter once, it does not blink
      float sh=clamp(.6+(f0-f1)*3.4,0.,1.);s=mix(s,mix(vec3(.13,.20,.31),vec3(.92,.92,.92),pow(sh,1.3)),cl*.95);}}
    c=s*uSea;
  }
  if(burn>.003||uRing>0.){
    vec2 d=p-uC;float r=length(d);float ca=cos(uAng.x),sa=sin(uAng.x);vec2 q=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca);  // q.x runs down the wake
    float spd=uTime;float X=max(q.x+34.,0.),l=log(1.+X/150.);
    float half_=58.+pow(X,.80)*1.42;float y=q.y+(vnoise(vec2(q.x*.0036-spd*4.2,1.))-.5)*110.*smoothstep(30.,760.,X);float e=y/half_;
    e+=(vnoise(vec2(l*3.1-spd*3.6,e*2.2))-.5)*.62*smoothstep(0.,1.1,l)+(vnoise(vec2(l*8.-spd*8.,e*6.))-.5)*.16*smoothstep(0.,.8,l);   // threads are thin at the shield and wide far behind
    float lump=vnoise(vec2(l*2.2-spd*2.4,e*1.5+9.));lump=smoothstep(.16,.84,lump);
    float f1=vnoise(vec2(l*2.6-spd*4.6,e*4.6+3.)),f2=vnoise(vec2(l*5.2-spd*8.4,e*11.+7.)),f3=1.-abs(2.*vnoise(vec2(l*4.4-spd*7.,e*23.))-1.);f3*=f3;f3*=f3;
    float st=f1*.58+f2*.32+f3*.13*(.35+f1);float env=1.-smoothstep(.42,1.04,abs(e)+(f2-.5)*.24);
    float bx=q.x+78.-q.y*q.y*.0050;                                                   // the shock stands off the shield, a dark gap behind it
    float gap=smoothstep(12.,34.,bx+max(0.,abs(q.y)-56.)*.5);
    float t=gap*env*(.10+1.32*st)*mix(.40,1.42,lump)*exp(-X*.00052);
    t+=gap*exp(-abs(abs(e)-.52)*7.)*.50*(.4+f1)*exp(-X*.0016);                        // the shear layer off the two shoulders
    t+=exp(-length(vec2(q.x-120.,q.y*1.2))*.0085)*gap*.42;
    float hot=exp(-abs(bx)*(bx<0.?.34:.13))*exp(-q.y*q.y*.000085);
    float out_=pow(vnoise(vec2(q.x*.0016-spd*9.,q.y*.17+20.)),6.)*1.5*smoothstep(700.,60.,abs(q.y));t+=out_*.34*smoothstep(-500.,60.,q.x);
    {vec2 z=abs(p-vec2(650.,285.))-vec2(330.,70.);float zo=length(max(z,0.));t*=mix(1.,mix(.40,1.,smoothstep(0.,150.,zo)),uWord);}
    vec3 fc=heat(t*mix(.35,1.05,uIn))+vec3(2.3,1.95,1.55)*hot;
    // the capsule: the blunt shield leads, the cone hides behind it
    float sx=q.x+38.-q.y*q.y*.0030,hh=mix(60.,25.,clamp((q.x+26.)/96.,0.,1.));float cone=smoothstep(-1.2,1.2,sx)*smoothstep(1.2,-1.2,abs(q.y)-hh)*smoothstep(71.,69.,q.x);
    vec3 cc=vec3(.030,.016,.012)+vec3(.10,.05,.028)*smoothstep(.2,1.,abs(q.y)/hh)+heat(.62)*exp(-max(0.,hh-abs(q.y))*.42)*.55*(.5+f1);cc*=.78+.22*step(.12,fract(q.x*.045));cc+=vec3(2.4,1.5,.62)*exp(-max(sx,0.)*.34)+vec3(.5,.16,.05)*exp(-max(sx,0.)*.09);
    fc=mix(fc,cc,cone*uIn);
    vec2 sp=vec2(q.x*.0085-spd*15.,q.y*.085+vnoise(vec2(q.x*.004,q.y*.01))*1.5);vec2 ic=floor(sp);float fx=fract(sp.x),h=hash2(ic);float sk=step(.975,h)*pow(max(0.,sin(3.1416*fx)),2.4)*(.35+.65*fx)*exp(-pow(abs(fract(sp.y)-.5)*(6.+30.*fract(h*91.)),2.));fc+=vec3(1.7,1.05,.45)*sk*1.9*smoothstep(-60.,220.,q.x)*(1.-cone);
    if(uWord>0.){float a=0.;vec2 dir=vec2(ca,sa);float j=hash2(gl_FragCoord.xy);for(int i=0;i<12;i++){float k=(float(i)+j)/12.;float w=smoothstep(.44,.56,word(p-dir*k*230.-vec2(-sa,ca)*(vnoise(vec2(p.x*.02-spd*12.,p.y*.05+k*2.))-.5)*46.*k));a+=w*(1.-k)/12.;}
      float ero=(1.-uWord)*(.05+.75*vnoise(vec2(p.x*.02-spd*3.,p.y*.05))+.35*(1.-uWord));float core=word(p)-ero;float m=smoothstep(.47,.53,core)*step(.001,uWord);float hush=smoothstep(.0,.42,core);
      fc*=1.-.90*hush*uWord;fc+=heat(a*2.1*(.6+.7*vnoise(vec2(p.x*.012-spd*11.,p.y*.11))))*uWord*1.1;fc=mix(fc,vec3(2.6,2.35,1.95),m);}
    c=c*(1.-cone*min(1.,burn*1.8))+fc*burn;
    if(uRing>0.){float rr=abs(r-uRingR);c+=vec3(1.7,1.05,.5)*(exp(-rr*.13)*(.6+.6*vnoise(vec2(atan(d.y,d.x)*9.,uTime*2.)))+exp(-r*.045)*.8+exp(-r*.012)*.10)*uRing;}
  }
  gl_FragColor=vec4(c*mix(1.,uOver,step(-.5,uOver)),max(0.,uOver));}`, { uPix: { value: new THREE.Vector2(1, 1) }, OCT: f(5), uTime: f(0), txt: f(t), uIn: f(1), uBurn: f(1), uSea: f(0), uS: f(1), uUp: f(0), uPart: f(0), uWord: f(1), uRing: f(0), uRingR: f(150), uOver: f(1), uC: { value: new THREE.Vector2(330, 470) }, uAng: { value: new THREE.Vector2(-.42, 0) } }, { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false });
}
