/* strands.js : sixty-four threads. They are the traces of a brain signal, then the threads of an implant, then the word lines
 * of nineteen months, then the layers of a section. One material, four places; the vertex shader knows all four. */
import { EXPAND, NOISE } from './shaders.js';
export const NS = 64, SEG = 240;
/** order: which threads slip out first (54 of 64); the last ten stay */
export function strandData(order) {
  const f = new Float32Array(NS * SEG * 12); let o = 0;
  for (let k = 0; k < NS; k++) for (let i = 0; i < SEG; i++) { f.set([k, i / SEG, (i + 1) / SEG, order[k], 0, 0, 0, 0, 0, 0, 0, (k * .618) % 1], o); o += 12; }
  return f;
}
export const STRAND_VS = `
in vec2 q;in vec4 a,b,c;
uniform vec4 uW;            /* how much of each place: trace, thread, ring, layer */
uniform vec3 uO;uniform float uK;        /* picture px -> world */
uniform vec4 uTrace;        /* row pitch, middle y, front of the decoded part (px), noise px */
uniform float uFan,uHead,uRush;   /* 0 one bundle .. 1 sixty-four rows ; how far the traces have grown 0..1 */
uniform vec4 uThread;       /* pulled 0..1, tip y, spread, retuned light */
uniform vec4 uRing;         /* centre x, y, inner radius, pitch */
uniform vec2 uCurl;         /* how far a thread is wound (from the side), (from the top) */
uniform float uAlpha,uGap;
${EXPAND}${NOISE}
flat out vec4 vK;out float vU;flat out vec2 vC;
float spike(float x,float k){float s=0.;for(int i=0;i<3;i++){float f=float(i);s+=(n1(x*(.012+.017*f)+k*17.3+f*9.)-.5)*(1.1-.2*f);}float z=n1(x*.021+k*5.1+3.);s+=pow(z,9.)*3.4*sin(x*.16+k);return s;}
vec3 trace(float k,float u){float x=mix(-700.,1340.,u);float free=smoothstep(uTrace.z-150.,uTrace.z+70.,x);float amp=mix(2.1,uTrace.w,free);
  float y=uTrace.y+(k-31.5)*uTrace.x*uFan+spike(x-uTime*46.,k)*amp*mix(.35,1.,uFan);return vec3(x,y,1.);}
float pulled(float ord){return smoothstep(0.,1.,uThread.x*(54.+6.)/6.-ord/6.*1.)*step(ord,53.5);}
vec3 thread(float k,float u,float ord){float p=pulled(ord);float x0=640.+(k-31.5)*uThread.z;float tip=mix(uThread.y+9.*sin(k*2.4),74.+34.*n1(k*3.7),p);float v=u;float y=mix(-70.,tip,v);
  float sw=sin(uTime*.7+k*.6)*mix(3.,9.,p)*v*v;x0+=sw+p*v*v*v*(26.*sin(k*1.9)+20.*sin(v*7.+k));return vec3(x0+6.*(n1(v*7.+k*3.)-.5),y,1.);}
float rad(float t){float m=(uRing.z*t+uRing.w*t*t*.5)/(uRing.z*64.+uRing.w*2048.)*19.;return uRing.z+uRing.w*t+uGap*(floor(m)+smoothstep(.93,1.,fract(m)));}
vec2 wind(float s,float r,float m){float kap=max(m,1e-3)/r;return vec2((1.-cos(kap*s))/kap,sin(kap*s)/kap);} /* arc that starts straight */
vec3 ring(float k,float u,float um,bool top){float r=rad(k+u);
  if(!top){float s=(u-.5)*6.2831853*r;vec2 w=wind(s,r,uCurl.x);return vec3(uRing.x-r+w.x,uRing.y+w.y,1.);}
  float v=um<.25?u+.75:u-.25;float s=(v-.5)*6.2831853*r;vec2 w=wind(s,r,uCurl.y);return vec3(uRing.x+w.y,uRing.y-r+w.x,1.);}
uniform vec4 uLay;          /* y of the skull, membrane, brain surface, bottom */
vec3 layer(float k,float u){float x=mix(-60.,1340.,u);float y;float w=9.*sin(x*.0052+.6)+5.*sin(x*.013+k*.05);
  if(k<20.)y=mix(uLay.x-150.,uLay.x,k/19.)+w*.55;else if(k<28.)y=mix(uLay.y-7.,uLay.y+7.,(k-20.)/7.)+w*.8;else {float t=(k-28.)/35.;y=mix(uLay.z,uLay.w,t*t*.55+t*.45)+(w*1.5+7.*sin(x*.021))*(1.-t*.5);}
  return vec3(x,y+3.*(n1(x*.03+k*7.)-.5),1.);}
vec3 at(float k,float u,float um,float ord){vec3 p=vec3(0.);float st=.5+.5*sin(k*12.9);
  if(uW.x>0.){vec3 q=trace(k,u);q.z=0.;if(uRush>0.){float an=k*2.399963,R=250.+190.*n1(k*7.3)+60.*sin(u*9.+k);vec3 t=vec3(640.+cos(an)*R*1.5,360.+sin(an)*R,(1.-u)*6000.-300.);float st=.5+.5*sin(k*12.9);float m=1.-uRush;m=smoothstep(st*.3,.7+st*.3,m);q=mix(t,q,m);}p+=uW.x*q;}if(uW.y>0.)p+=uW.y*vec3(thread(k,u,ord).xy,0.);if(uW.z>0.)p+=uW.z*vec3(ring(k,u,um,uCurl.y>=0.).xy,0.);if(uW.w>0.)p+=uW.w*vec3(layer(k,u).xy,0.);return p;}
void main(){float k=a.x,um=.5*(a.y+a.z);vec3 A=at(k,a.y,um,a.w),B=at(k,a.z,um,a.w);
  float p=pulled(a.w);vK=vec4(k,a.w,p,c.w);vC=vec2(a.y,a.z);vU=0.;
  if(a.y>uHead+.03*sin(k*3.)){gl_Position=vec4(3.,3.,0.,1.);return;}
  float r=dot(uW,vec4(.5*uTrace.x+.2,2.3,2.5,1.5));vD=vec4(a.y,a.z,0.,c.w);vN=vec4(0.);
  place(vec3(uO.x+(A.x-640.)*uK,uO.y+(360.-A.y)*uK,uO.z+A.z*uK),vec3(uO.x+(B.x-640.)*uK,uO.y+(360.-B.y)*uK,uO.z+B.z*uK),r*uK,r*uK);
}`;
export const STRAND_FS = `
in vec2 vP;flat in vec2 vA,vB;flat in vec4 vR;flat in vec4 vD;flat in vec4 vN;flat in vec3 vX;flat in vec4 vK;in float vU;flat in vec2 vC;out vec4 o;
uniform vec4 uW,uTrace,uThread,uRing;uniform float uPx,uTime,uK,uAlpha,uHead,uWords,uMonth,uLit,uFront;uniform sampler2D uMask;uniform vec3 uP,uO;uniform mat3 uR;uniform float uF;uniform vec2 uCurl;uniform int uErase;
${NOISE}
void main(){vec2 ba=vB-vA,pa=vP-vA;float l2=dot(ba,ba),h=l2>1e-6?clamp(dot(pa,ba)/l2,0.,1.):0.;float dist=length(pa-ba*h),z=vR.w,sc=uF/z*uK,aa=.75/uPx;float u=mix(vC.x,vC.y,h),k=vK.x,seed=vK.w;
  /* back to picture px of this plane */
  vec3 w=transpose(uR)*vec3(vP*z/uF,-z)+uP;vec2 pp=vec2(640.+(w.x-uO.x)/uK,360.-(w.y-uO.y)/uK);
  float r=0.,ink=0.,en=0.,hot=0.;float wob=(n1(u*190.+seed*40.)-.5);
  /* traces: thin and restless; inside the letters they press down */
  if(uW.x>0.){float m=texture(uMask,pp/vec2(1280.,720.)).r;float dec=1.-smoothstep(uTrace.z-110.,uTrace.z+30.,pp.x);m=smoothstep(.35,.65,m)*dec;float rt=mix(.62,uTrace.x*.40,m);r+=uW.x*rt;ink+=uW.x*mix(.78,1.,m);
    float ed=exp(-pow((pp.x-uTrace.z)/26.,2.));en=max(en,uW.x*max(m*.9,ed*.55));hot=max(hot,uW.x*m*(exp(-pow((pp.x-uTrace.z+20.)/46.,2.))+.8*exp(-pow((fract((pp.x*.8+k*2.-uTime*150.)/1500.)-.5)*22.,2.))));}
  if(uW.y>0.){float p=vK.z;float bead=smoothstep(.60,.62,u)*(.5+.5*cos((u-.61)/.39*6.2831853*16.+3.14159));bead=smoothstep(.55,.9,bead);r+=uW.y*(1.0+wob*.5+1.5*bead);ink+=uW.y*mix(1.,.62,p);
    float stay=step(53.5,vK.y);float f=fract(u*1.1-uTime*.42+seed);float pulse=exp(-(1.-f)*7.);float base=mix(.55*(1.-uThread.x)*(1.-p),max(uThread.w,.55*(1.-uThread.x)),stay);en=max(en,uW.y*base*(.55+.75*pulse));hot=max(hot,uW.y*base*pow(pulse,5.)*step(.05,base));}
  if(uW.z>0.){float R=uRing.z+uRing.w*(k+u),turns=(k+u);float arc=6.2831853*(uRing.z*turns+uRing.w*turns*turns*.5),tot=6.2831853*(uRing.z*64.+uRing.w*2048.);float word=arc/tot*19602.,i=floor(word),f=fract(word)*tot/19602.;float len=1.6+3.6*h1(i*1.37);
    float month=word/19602.*19.,mi=floor(month),mf=fract(month);float d=mix(1.,smoothstep(len+.5,len-.3,f)*smoothstep(-.4,.5,f),uWords);float late=.20+.80*pow(mf,1.8);
    float yy=sin(f*3.4+h1(i)*6.)*.55*uWords;r+=uW.z*mix(1.,.75+1.35*mf,uWords);dist+=yy*0.;ink+=uW.z*d*mix(1.,late,uWords);
    float on=uMonth>=0.?1.-smoothstep(uMonth-.02,uMonth+.02,month):0.;float edge=exp(-abs(month-uMonth)*3.)*step(month,uMonth+.02);en=max(en,uW.z*d*(on*.32+edge*.9)*step(0.,uMonth));hot=max(hot,uW.z*d*exp(-abs(month-uMonth)*26.)*step(month,uMonth+.02));
    float run=fract((turns-uTime*1.3)/64.);en=max(en,uW.z*d*uLit*exp(-(1.-run)*90.));}
  if(uW.w>0.){float br=k<28.?1.:smoothstep(.42,.55,n1(u*(150.+k*3.)+k*31.));float rl=k<20.?.75+.35*wob:k<28.?1.5:.85;r+=uW.w*rl;ink+=uW.w*br*(k<20.?.62:k<28.?1.:mix(.85,.45,(k-28.)/35.));}
  r=max(r*sc,.55/uPx);float cov=1.-smoothstep(r-aa,r+aa,dist);if(cov<=.003)discard;
  float tip=uHead<1.05?smoothstep(uHead+.002,uHead-.004,u):1.;float hd=uHead<1.05?exp(-max(uHead-u,0.)*34.):0.;en=max(en,hd);hot=max(hot,exp(-max(uHead-u,0.)*160.)*step(uHead,1.05));
  cov*=tip*uAlpha;o=vec4(ink*cov,min(en,1.2)*cov,min(hot,1.)*cov,1.);}`;
