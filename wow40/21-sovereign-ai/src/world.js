/* world.js : one sheet of land. The grid is laid out for the camera (rows about two pixels apart), the land comes from textures. */
import * as THREE from 'three';
import { quad, Bloom, GLSL } from './fx.js';
import { clamp } from './stage.js';
export const COL = { night: '#10403D', jade: '#74BBA6', hanji: '#EAE3D0', ink: '#17211F', seal: '#C43D24' };
const NC = 352, NR = 360, ASP = 1280 / 720, DEG = Math.PI / 180;
const c3 = h => new THREE.Color(h);

const LAND = `
uniform sampler2D tA,tB,tLo,tN;uniform vec4 rA,rB;uniform float aA,aB,uEX,uRv,uRw;uniform vec2 natOn;
vec4 slot(sampler2D t,vec4 r,vec2 p){vec2 q=(p-r.xy)*r.zw+.5;vec2 e=step(vec2(0.),q)*step(q,vec2(1.));return SMP(t,q)*e.x*e.y;}
uniform vec4 uPk[4];uniform float uPkOn;uniform vec4 uFz;uniform float uFzA;uniform vec2 uFzO;uniform vec4 uCl;
float inFz(vec2 p){vec2 q=abs(p-uFz.xy);return step(max(q.x,q.y),uFz.z)*uFzA;}
float rimFz(vec2 p){vec2 q=abs(p-uFz.xy);return smoothstep(0.,3.2,uFz.z-max(q.x,q.y));}
vec4 landA(vec2 p){if(aA<=0.&&uFzA<=0.)return vec4(0.);float f=uFzA>0.?inFz(p):0.,k=mix(aA,1.,f);vec4 s=slot(tA,rA,p+uFzO*step(.01,f))*vec4(k,k,k,min(1.,k));if(f>.01)s.x*=rimFz(p);return s;}
vec4 landB(vec2 p){if(aB<=0.)return vec4(0.);vec4 b=slot(tB,rB,p)*vec4(aB,aB,aB,min(1.,aB));b.x=max(0.,b.x-.75*aB*(1.-aB));if(uPkOn>0.)for(int i=0;i<4;i++)if(length(p-uPk[i].xy)<uPk[i].z)b*=vec4(uPk[i].www,smoothstep(0.,.1,uPk[i].w));return b;}
vec2 loUv(vec2 p){return vec2(p.x/720.+.5,p.y/1152.+.5);}
`;
const CLOUD = `float cloudH(vec2 p,float l){return uCl.x+uCl.y*((textureLod(tN,p*.0021+vec2(uT*.0006,0.),l).a-.5)*1.7+(textureLod(tN,p.yx*.0058-vec2(uT*.0009,0.),l).a-.5)*.75+(textureLod(tN,p*.017+uT*.0011,l).a-.5)*.22);}
`;
const TV = `precision highp float;precision highp int;
uniform sampler2D tRow;uniform vec2 uG,uF;uniform vec3 cam;uniform float uNR,uPx,uLodK;float gLod;
#define SMP(t,q) textureLod(t,q,gLod)
uniform float uT;${LAND}${CLOUD}
void main(){vec4 r=texelFetch(tRow,ivec2(int(position.y+.5),0),0);vec2 p=uG+uF*r.x+vec2(-uF.y,uF.x)*position.x*r.y;gLod=clamp(log2(length(vec3(p.x,0.,p.y)-cam)*uPx*3.4/.5625*uLodK),0.,5.);
 vec4 a=landA(p),b=landB(p);float rv=1.;
 if(uRv<1.5){float d=texture2D(tLo,loUv(p)).r;float u=clamp((uRv-d)/uRw,0.,1.);rv=u*u*(3.-2.*u)*(1.+.35*sin(u*3.14159)*(1.-u));}
 float h=max((a.x+b.x)*uEX*rv,0.);if(uFzA>0.)h+=uFz.w*inFz(p);if(uCl.z>0.){float ch=cloudH(p,max(gLod-1.,0.));h=max(h,ch);}gl_Position=projectionMatrix*viewMatrix*vec4(p.x,h,p.y,1.);}`;

const TF = `precision highp float;
uniform sampler2D tZ;uniform vec2 uZ;uniform vec3 uFw,uRt,uUp;uniform float uTan;uniform vec4 uBk,uRf;uniform float uBkA,uTrunk;uniform vec3 uTint,uLm;uniform sampler2D tFill;
float gL;
#define SMP(t,q) textureLod(t,q,gL)
uniform float uBias,uLd,uInk,uMnK,uTL,uDawn;uniform float uT;${LAND}${CLOUD}
uniform vec3 cam,uL,uM,cNight,cJade,cHanji,cInk,cSeal;uniform float uDay,uWL,uFog,uFogH,uHaze,uLine,uLineA,uRiver,uGlow,uSea,uPx,uStroke,uContour,uLand;
uniform vec4 uLt;uniform vec3 uLw;                       // lights: origin xz, seconds since the switch, speed ; from, to, level
uniform sampler2D tT;uniform vec4 uTM;uniform vec4 uTS;  // fog letters: centre xz, cos, sin ; half width, half depth, amount, height
uniform vec4 uGl;                                        // red light of the switch on the mist: xz, radius, amount
uniform vec4 uMist;                                      // extra low mist: centre xz, radius, amount
uniform vec3 uSky;
${GLSL.dither}
float strokes(vec2 p,vec2 g,float sc){float a=atan(g.y,g.x)/.3926991+16.;float i=floor(a),f=smoothstep(.3,.7,a-i);float s=0.;
 for(int k=0;k<2;k++){if((k==0?1.-f:f)<=0.)continue;float t=(i+float(k))*.3926991;float c=cos(t),n=sin(t);vec2 q=vec2(-p.x*n+p.y*c,p.x*c+p.y*n);s+=(k==0?1.-f:f)*texture2D(tN,q*sc+vec2(.37,.11)*float(k)).b;}return s;}
float lineAt(vec2 p){if(uFzA>0.)p+=uFzO*step(.01,inFz(p));return aA>0.&&aB<=.05?textureLod(tA,(p-rA.xy)*rA.zw+.5,0.).w*min(1.,aA):aB>0.&&aA<=.05?textureLod(tB,(p-rB.xy)*rB.zw+.5,0.).w*min(1.,aB):textureLod(tA,(p-rA.xy)*rA.zw+.5,0.).w*min(1.,aA)+textureLod(tB,(p-rB.xy)*rB.zw+.5,0.).w*min(1.,aB);}
vec3 dawn(vec2 d,float e){float a=max(dot(normalize(d),normalize(uM.xz)),0.);return uDawn*(vec3(1.,.42,.13)*pow(a,16.)*exp(-e*17.)*.62+vec3(.50,.16,.15)*pow(a,3.)*exp(-e*8.)*.20);}
float lampOn(vec2 p){float d=length(p-uLt.xy)/uLt.w*uLm.x+uLm.z*texture2D(tLo,loUv(p)).r;if(uLm.y>0.)d+=uLm.y*texture2D(tFill,loUv(p)).r;return mix(uLw.x,uLw.y,smoothstep(0.,.35,uLt.z-d));}
void main(){
 float zb=texture2D(tZ,vUv).r;if(zb>=1.)discard;gl_FragDepth=zb;
 float w0=uZ.x/(uZ.y-zb);vec2 sq=(vUv*2.-1.)*vec2(${ASP.toFixed(4)},1.)*uTan;vec3 vP=cam+(uFw+uRt*sq.x+uUp*sq.y)*w0;
 vec2 p=vP.xz;vec3 E=cam-vP;float D=length(E);vec3 V=E/D;gL=max(log2(D*uPx*1.2/.5625)+uBias,0.);float vR=1.;if(uRv<1.5){float u=clamp((uRv-texture2D(tLo,loUv(p)).r)/uRw,0.,1.);vR=u*u*(3.-2.*u)*(1.+.35*sin(u*3.14159)*(1.-u));}
 vec4 T=landA(p)+landB(p);T.xyz*=vec3(1.,vR,vR);
 bool cov=false;float c0=0.,vCd=-99.;if(uCl.z>0.){c0=cloudH(p,1.5);vCd=c0-T.x*uEX*vR;cov=vCd>1.2&&uCl.z>=1.;}                         // under the clouds nothing has to be painted
 if(cov){float e=2.5,cx=cloudH(p+vec2(e,0.),1.5),cz=cloudH(p+vec2(0.,e),1.5);vec3 CN=normalize(vec3((c0-cx)/e*1.6,1.,(c0-cz)/e*1.6));float cl=smoothstep(-.35,.95,dot(CN,uL)),deepc=smoothstep(-.7,.7,(c0-uCl.x)/max(uCl.y,.1));
  vec3 cn=mix(cNight*.55,mix(cJade*.6,cHanji*.62,cl*deepc),cl*(.35+.65*deepc)),cd=mix(mix(cHanji,cJade,.35)*.8,cHanji*1.05,cl),c=mix(cn,cd,uDay)*mix(vec3(1.),uTint,cl)*uWL;
  c=mix(c,uSky*mix(uWL,1.,uDay),clamp(1.-exp(-pow(D*uHaze,1.6)),0.,1.));gl_FragColor=vec4(clamp(c,0.,30.),1.);return;}
 vec2 lu=loUv(p);float inM=step(abs(lu.x-.5),.5)*step(abs(lu.y-.5),.5);float nat=natOn.x;vec4 lo=vec4(1.,1.,0.,1.);if(nat>0.||uSea>0.||uRv<1.5)lo=mix(lo,texture2D(tLo,lu),inM);
 float px=D*uPx;                                          // km per pixel
 float land=smoothstep(.0002,.0012,T.x);float sea=(1.-land)*uSea;
 vec2 g=T.yz*uEX;float sl=length(g);
 // finer relief than the data has, only where the camera is close
 float near=1.-smoothstep(.12,.9,px);
 vec4 n1=vec4(.5),n2=vec4(.5);if(uSea>0.||sl>.004){n1=texture2D(tN,p*.021);if(land>0.)n2=texture2D(tN,p.yx*.063+.3);}
 vec2 dg=((n1.xy-.5)*(.35+.5*near)+(n2.xy-.5)*near*1.);g+=dg*min(1.,sl*1.4)*land;
 vec3 N=normalize(vec3(-g.x,1.,-g.y));
 float nl=dot(N,uL),nv=max(dot(N,V),0.);
 float lit=smoothstep(-.15,.85,nl);
 float H=vP.y;float up=clamp(T.x/1.9,0.,1.);
 // brush strokes that run down the slope, one size on the paper whatever the distance
 float lod=log2(max(px,.01)*2.2);float lf=floor(lod),lm=smoothstep(.36,.64,lod-lf);float s0=.30/exp2(lf+3.);
 float st=0.;if(!cov&&sl>.05&&land>0.&&uStroke>0.)st=lm<=0.?strokes(p,g,s0):lm>=1.?strokes(p,g,s0*.5):mix(strokes(p,g,s0),strokes(p,g,s0*.5),lm);
 float dark=(1.-lit)*smoothstep(.05,.5,sl);
 float hatch=smoothstep(.62-.5*dark,.78-.42*dark,st)*smoothstep(.06,.34,sl)*uStroke;
 // ridges: one tree of ink, thick at the trunk
 float F=max(T.w,0.);float wob=texture2D(tN,p*.05).a-.5;float ridge=0.,side=0.;
 if(F>.012&&!cov){float dl=max(px*uLine*(.45+4.*F*F)*(1.+wob*1.1),.42);vec4 q;q.x=lineAt(p+vec2(dl,0.));q.y=lineAt(p-vec2(dl,0.));q.z=lineAt(p+vec2(0.,dl));q.w=lineAt(p-vec2(0.,dl));
  vec4 q0=max(q,0.);vec4 od=abs(q0-F);float gm=length(q0.xz-q0.yw)*.5/max(max(max(od.x,od.y),max(od.z,od.w))*1.02,1e-4);float aa=clamp(px/dl*.7,.08,.5);ridge=(1.-smoothstep(.40-aa*.5,.40+aa*.5+.06,gm))*smoothstep(.012,.05,F)*uLineA;side=(1.-smoothstep(.5,1.02,gm))*uLineA;
  if(uTrunk>0.){float tw=.70+wob*.12,fw=max(fwidth(F),.004);float tr=smoothstep(tw-fw,tw+fw,F)*uTrunk*uLineA;ridge=max(ridge,tr);side=max(side,smoothstep(tw-.22,tw,F)*uTrunk);}
  float on=smoothstep(0.,.0006,T.x);ridge*=on;side*=on;}
 float rv2=max(-T.w,0.);float river=smoothstep(.1,.24,rv2)*uRiver*land;
 // night: jade under the moon
 float valley=exp(-H/(uFogH*.55));
 vec3 nc=vec3(0.),dc=vec3(0.);if(uDay<1.){vec3 deep=mix(cNight*.13,vec3(.007,.010,.022),uDawn),mid=mix(cNight*.62,cJade*.40,lit),hi=mix(cJade*.62,cHanji*.5,smoothstep(.6,1.2,lit+up*.3));
 nc=mix(deep,mid,smoothstep(.02,.55,lit));nc=mix(nc,hi,smoothstep(.5,.98,lit)*(.38+.62*up));
 nc=mix(nc,cInk*.13,clamp(hatch*.82,0.,1.));
 float rim=pow(clamp(1.-nv,0.,1.),3.)*lit;nc+=mix(cJade*.35,vec3(1.,.40,.16)*.16,uDawn)*rim;
 nc*=(1.-.5*side*(1.-ridge))*uLd;nc=mix(nc,cHanji*(.6+.5*lit)*(.30+1.25*F)*uInk,ridge*.95);
 nc=mix(nc,cJade*1.1+cHanji*.18,river*.9);}
 // day: ink on hanji with a wash of jade
 if(uDay>0.){float grain=texture2D(tN,p*(.0021/max(uPx*600.,.05))*.6).a;
 vec3 paper=cHanji*(.93+.1*(grain-.5));
 dc=mix(paper,cJade*.74,smoothstep(.02,.75,up*.7+sl*.12)*.62*land);dc*=mix(.62,1.05,lit);
 dc=mix(dc,cInk*.55,clamp(hatch*.9,0.,1.));dc=mix(dc,cInk*.35,ridge);dc=mix(dc,mix(cNight,cJade,.45),river*.92);
 dc=mix(dc,paper,(1.-land)*(1.-uSea));
 float ct=abs(fract(T.x*uContour)-.5)/max(fwidth(T.x*uContour),1e-4);if(uContour>0.)dc=mix(dc,cInk,(1.-smoothstep(.4,1.3,ct))*.35*land);}
 nc*=mix(vec3(1.),uTint,lit);vec3 c=mix(nc,dc,uDay);
 if(uRf.x>0.){float wf=uRf.y+(texture2D(tN,p*.013).a-.5)*14.;float w=smoothstep(.32,.40,rv2),wet=1.-smoothstep(wf-5.,wf,p.x);float fl=texture2D(tN,vec2(p.y*.055+wob*.05,p.x*.0052-uT*.011)).b,f2=texture2D(tN,vec2(p.y*.021,p.x*.003-uT*.007)).b;
  c=mix(c,cNight*.20+cInk*.05,(1.-land)*uRf.x*(1.-smoothstep(.08,.3,rv2)*.0));c+=cJade*.22*smoothstep(.09,.16,rv2)*(1.-smoothstep(.28,.32,rv2))*uRf.x;
  vec3 wc=mix(cNight*.8,cJade*1.02,smoothstep(.30,.85,rv2))+cHanji*smoothstep(.60,.80,fl*.6+f2*.4)*.75*smoothstep(.4,.8,rv2);wc+=cHanji*1.4*exp(-abs(p.x-wf+6.)*.16)*step(p.x,wf);
  float dry=w*(1.-wet)*smoothstep(.5,.6,fract(p.x*.13+p.y*.13))*(1.-smoothstep(.94,1.,fract(p.x*.13+p.y*.13)));c=mix(c,cJade*.30+cHanji*.05,(dry*.85+w*(1.-wet)*.10)*uRf.z);c=mix(c,wc,w*wet*uRf.x);}
 if(uBkA>0.){float bk=step(length(p-uBk.xy),uBk.z)*uBkA*(1.-smoothstep(uBk.w-1.2,uBk.w,H))*smoothstep(.6,5.,H);float cc=abs(fract(H*.25)-.5)/max(fwidth(H*.25),1e-4);vec3 bc=cNight*.07+cJade*.34*(1.-smoothstep(.5,1.5,cc))*(.3+.7*(1.-nv));c=mix(c,bc,bk);}
 if(uFzA>0.){vec2 q=abs(p-uFz.xy);float m=max(q.x,q.y),e=max(px*1.6,.25);float bd=smoothstep(uFz.z-e*4.4,uFz.z-e*3.4,m)*step(m,uFz.z);c=mix(c,cSeal*.9,bd*uFzA);c=mix(c,c*vec3(1.10,.80,.68),step(m,uFz.z)*uFzA*.75);}

 // the sea
 if(sea>0.&&!cov){
  float cd=lo.a*25.5;                                    // cells from the coast
  float lines=0.;{float q=pow(cd,.72)*1.9;float w=fwidth(q);lines=(1.-smoothstep(.08,.08+w*1.6,abs(fract(q+(n1.a-.5)*.9)-.5)))*exp(-cd*.11)*(1.-smoothstep(.35,.9,w));}
  vec3 W=normalize(vec3((texture2D(tN,p*.012+uT*.0016).xy-.5)*.55+(texture2D(tN,p.yx*.041-uT*.0031).xy-.5)*.5,1.).xzy);
  vec3 R=reflect(-V,W);float sp=pow(max(dot(R,uM),0.),60.);float fr=pow(1.-max(V.y,0.),4.);
  vec3 s=(cNight*(.07+.13*fr)+cJade*(lines*.16+fr*.05))*mix(1.,uLd,.8)+(cJade*sp*.55+cHanji*pow(sp,5.)*1.1)*uMnK;
  vec3 sd=mix(cHanji*.86,cJade*.7,.34)*(1.-lines*.35);
  s=mix(s,sd,uDay);c=mix(c,s,sea);
 }
 // mist that lies in the valleys; the lamps colour it from inside
 float lamp=lo.b*uLw.z*nat;if(lamp>0.)lamp*=lampOn(p);
 vec3 fogC=mix(mix(cNight*.8,cJade*.42,.3+.3*uL.y),mix(cHanji,vec3(1.),.35)*.94,uDay);fogC*=mix(1.,uLd,.75);fogC=mix(fogC,vec3(.013,.015,.036)+uSky*.05,uDawn*.85);
 float fn=.5;if(H<uFogH*1.6||uGl.w>0.||uMist.w>0.)fn=texture2D(tN,p*.0065+vec2(uT*.0011,0.)).a*.65+texture2D(tN,p*.019-vec2(uT*.0021,uT*.0007)).a*.35;
 float fh=uFogH*(.45+1.1*fn);float fa=1.-exp(-max(0.,fh-H)/uFogH*2.6*uFog*mix(1.,land+.25,uSea));
 fa*=mix(1.,smoothstep(.02,.4,lo.g),nat)*mix(1.,.12+.88*land,uSea);
 if(uMist.w>0.){float md=length(p-uMist.xy)/uMist.z;fa=max(fa,uMist.w*smoothstep(.55,1.05,md+(fn-.5)*.5));}
 c=mix(c,fogC,clamp(fa,0.,1.)*.86);
 if(uGl.w>0.){float gd=length((p-uGl.xy)*vec2(1.,.8))/uGl.z;c+=vec3(1.,.17,.07)*uGl.w*(exp(-gd*gd*2.4)*.7+exp(-gd*1.6)*.3)*(.30+.70*clamp(fa,0.,1.))*(.55+.9*fn);}
 vec3 warm=vec3(1.,.47,.13);c+=warm*lamp*(uGlow*(.25+.75*valley)*(.4+.6*lamp)+fa*mix(.12,.03,uDawn));
 if(uCl.z>0.&&vCd>-5.){float e=2.5;float cx=cloudH(p+vec2(e,0.),1.5),cz=cloudH(p+vec2(0.,e),1.5);vec3 CN=normalize(vec3((c0-cx)/e*1.6,1.,(c0-cz)/e*1.6));float cl=smoothstep(-.35,.95,dot(CN,uL)),deepc=smoothstep(-.7,.7,(c0-uCl.x)/max(uCl.y,.1));
  vec3 cn=mix(cNight*.55,mix(cJade*.6,cHanji*.62,cl*deepc),cl*(.35+.65*deepc));vec3 cd=mix(mix(cHanji,cJade,.35)*.8,cHanji*1.05,cl);float ca=smoothstep(-5.,1.2,vCd)*uCl.z;c=mix(c,mix(cn,cd,uDay)*mix(vec3(1.),uTint,cl),ca);}
 c*=uWL;
 // the line that runs ahead when the land comes back
 if(uRv<1.5){float d=uRv-lo.r;float hd=exp(-abs(d-.004)*90.);float tail=exp(-max(d,0.)*13.)*step(0.,d);
  float ln=ridge+side*.12;float on=smoothstep(-.002,.02,d);
  c*=smoothstep(0.,.075,d);c+=(cHanji*1.1+warm*.5)*ln*(tail*.9+hd*2.6)*on*(.3+F*1.3);}
 // letters of fog on the water and between the mountains
 bool inT=false;if(uTS.z>0.){float y=uTS.w*.5,t=(cam.y-y)/max(cam.y-H,.01);vec2 r=cam.xz+(p-cam.xz)*t-uTM.xy;inT=abs(r.x*uTM.z+r.y*uTM.w)<uTS.x*1.12&&abs(-r.x*uTM.w+r.y*uTM.z)<uTS.y*1.16;}
 if(inT){float acc=0.;vec3 K=vec3(0.);float hh=uTS.w;
  for(int i=0;i<4;i++){float y=hh*(.25+.17*float(i));if(cam.y<=y||H>y)continue;float t=(cam.y-y)/(cam.y-H);vec2 q=cam.xz+(p-cam.xz)*t;
   vec2 r=q-uTM.xy;vec2 u=vec2(r.x*uTM.z+r.y*uTM.w,-r.x*uTM.w+r.y*uTM.z)/uTS.xy;if(abs(u.x)>1.||abs(u.y)>1.)continue;
   vec2 fq=q*.02+vec2(uT*.004,float(i)*.21);float nz=texture2D(tN,fq).a*.6+texture2D(tN,q*.063-vec2(uT*.006,0.)).a*.4;
   vec2 wv=(vec2(texture2D(tN,q*.011+uT*.0013).a,texture2D(tN,q.yx*.013-uT*.001).a)-.5)*.03*vec2(.5,1.);
   float m=texture2D(tT,(u+wv)*.5+.5).r;float e=m-.5-(1.-min(uTS.z,1.))*.62+(nz-.5)*(.10+.07*float(i))-float(i)*.012;
   float al=smoothstep(-.015,.045,e)*min(1.,uTS.z*4.);float halo=smoothstep(-.42,.05,e)*.055*min(1.,uTS.z*2.);
   vec3 lc=mix(cJade*.42,cHanji*1.0,clamp(.08+float(i)*.2+smoothstep(.0,.22,e)*.42+(nz-.5)*1.1,0.,1.));
   float A=clamp(al*.72+halo,0.,1.);K+=(1.-acc)*A*lc;acc+=(1.-acc)*A;}
  c=c*(1.-acc)+K*(.25+.75*uWL)*uTL;}
 // distance
 float hz=1.-exp(-pow(D*uHaze,1.6+1.8*uDawn));float edge=mix(0.,1.-smoothstep(.05,.6,lo.g),nat)*land;if(uRv<1.5)edge*=smoothstep(0.,.075,uRv-lo.r);
 vec3 far=uSky;if(uDawn>0.)far+=dawn(-E.xz,0.);c=mix(c,far*mix(uWL,1.,uDay),clamp(max(hz,edge),0.,1.));
 gl_FragColor=vec4(clamp(c,0.,30.),1.);}`;

const SF = `precision highp float;uniform vec3 uTop,uFw,uRt,uUp,uM,cNight,cJade,cHanji,uSky;uniform float uTan,uDay,uWL,uT,uMoon,uCloud,uMR,uHz,uMnK,uDawn;uniform sampler2D tN;${GLSL.hash}
vec3 dawn(vec2 d,float e){float a=max(dot(normalize(d),normalize(uM.xz)),0.);return uDawn*(vec3(1.,.42,.13)*pow(a,16.)*exp(-e*17.)*.62+vec3(.50,.16,.15)*pow(a,3.)*exp(-e*8.)*.20);}
void main(){vec2 q=(vUv*2.-1.)*vec2(${ASP.toFixed(4)},1.)*uTan;vec3 d=normalize(uFw+uRt*q.x+uUp*q.y);float e=max(d.y+uHz,0.);
 vec3 top=uTop,c=mix(uSky,top,1.-exp(-e*(5.5+4.5*uDawn)));vec3 pd=mix(uSky,cHanji*1.02,1.-exp(-e*4.));c=mix(c,pd,uDay);
 vec2 s=vec2(atan(d.x,-d.z)*60.,d.y*70.);vec2 i=floor(s);vec2 o=hash22(i)-.5;float h=hash2(i+7.);float st=(1.-smoothstep(.0,.10,length(fract(s)-.5-o*.7)))*step(.82,h)*smoothstep(.04,.3,e);c+=cHanji*st*(h-.8)*3.*(1.-uDay);
 float md=9.;{float w=dot(uM,uFw);if(w>.05)md=length(uRt*q.x+uUp*q.y-vec3(uRt*dot(uM,uRt)+uUp*dot(uM,uUp))/w)*.94;}float disc=1.-smoothstep(uMR*.975,uMR,md);vec3 mr=normalize(cross(uM,vec3(0.,1.,0.)));vec2 mp=vec2(dot(d,mr),dot(d,cross(mr,uM)))/uMR;float mn=texture2D(tN,mp*.17+.2).a*.7+texture2D(tN,mp*.5+.6).a*.3;
 c=mix(c,mix(cHanji,cJade,.12)*(.98+.9*(mn-.5))*(1.-.25*dot(mp,mp))*mix(1.,uMnK,.4),disc*uMoon);float hal=max(md-uMR,0.);c+=(cJade*.5+cHanji*.2)*(exp(-hal*5.)*.16+exp(-hal*22.)*.22)*uMoon*mix(1.,uMnK,.3)*(1.-disc);
 if(uDawn>0.)c+=dawn(d.xz,e);
 if(uCloud>0.){float cl=textureLod(tN,d.xz/(e+.16)*vec2(.05,.10)+uT*.0004,0.).a;c=mix(c,uSky*1.25+cJade*.06,smoothstep(.5,.85,cl)*uCloud*smoothstep(.0,.08,e)*exp(-e*3.));}
 gl_FragColor=vec4(c*mix(uWL,1.,uDay),1.);}`;

const LV = `precision highp float;attribute vec4 att;uniform float uShare,uShareOn;uniform vec3 uLm;uniform sampler2D tFill;uniform float uH,uEX,uT,uRv,uRw,uBlk,uSizeK,uMinS,uCap,uNat;uniform vec4 uLt;uniform vec3 uLw;uniform sampler2D tLo;varying vec3 vC;varying float vA;
void main(){vec3 p=position;float d0=texture2D(tLo,vec2(p.x/720.+.5,p.z/1152.+.5)).r;float rv=1.;if(uRv<1.5)rv=smoothstep(0.,1.,(uRv-d0-.05)/.05);
 p.y=p.y*uEX*(uRv<1.5?smoothstep(0.,1.,(uRv-d0)/uRw):1.)+.25;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 float capital=att.w;vec2 lu=vec2(p.x/720.+.5,p.z/1152.+.5);float d=length(p.xz-uLt.xy)/uLt.w*uLm.x+uLm.y*texture2D(tFill,lu).r+uLm.z*d0+att.y*.22;float on=mix(uLw.x,uLw.y,smoothstep(0.,.1,uLt.z-d));
 float fl=uLt.z-d;on*=1.+1.6*exp(-max(fl,0.)*5.)*step(0.,fl)*step(uLw.x,uLw.y-.01);on*=uLw.z*uNat*rv;
 if(capital>.5){float b=uBlk-att.z-att.y*.05;on=uCap*(1.-smoothstep(0.,.045,b)+.55*step(.07,b)*step(b,.10))*mix(uLw.x,uLw.y,smoothstep(0.,.1,uLt.z-d));}
 float tw=.86+.14*sin(uT*(1.+att.y*2.4)+att.y*41.);float s=att.x*uSizeK/(-v.z);float k=max(s,uMinS);gl_PointSize=k*uH;
 vC=mix(vec3(1.,.36,.085),vec3(1.,.72,.40),att.y);if(att.y>.965)vC=vec3(.55,.95,.8);if(uShareOn>0.){float q=fract(att.y*37.7+att.x*11.3);vC=mix(vC,q<uShare?mix(vec3(1.,.30,.045),vec3(1.,.43,.10),att.y)*1.4:vec3(.58,.66,.78)*.55,uShareOn);}vA=on*tw*min(1.,s*s/(k*k)*1.);if(on<.003)gl_Position=vec4(2.,2.,2.,1.);}`;
const LF = `precision highp float;varying vec3 vC;varying float vA;uniform float uLampI;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);float a=exp(-r*7.)*1.6+exp(-r*2.2)*.22;a*=(1.-smoothstep(.6,1.,r));gl_FragColor=vec4(vC*a*vA*uLampI,0.);}`;

const RR=(w,h,r)=>{const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s;};
/** the switch: a seal of red stone. 1 unit = its height */
export class Seal {
  constructor(tex) {
    const U = this.U = { map: { value: tex }, uL: { value: new THREE.Vector3(-.4, .6, .7) }, cS: { value: c3(COL.seal) }, cH: { value: c3(COL.hanji) }, uOn: { value: 1 }, uI: { value: 1 }, uAmb: { value: .3 }, uW: { value: new THREE.Vector4(0, 0, 0, 0) } };
    const vs = `varying vec3 vN,vQ,vV;varying float vFr;void main(){vQ=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
    const fs = k => `varying vec3 vN,vQ,vV;uniform sampler2D map;uniform vec3 uL,cS,cH;uniform float uOn,uI,uAmb;${GLSL.hash}${GLSL.noise}
void main(){vec3 N=normalize(vN),V=normalize(vV);vec2 u=vec2(vQ.x/.72+.5,vQ.y+.5);vec4 m=texture2D(map,vec2((u.x+${k}.)*.5,u.y));float front=step(${k ? '.085' : '.055'},vQ.z);float gr=fbm(vQ.xy*9.+${k}.)*.5+fbm(vQ.xy*43.)*.22;
 float e=.004;vec2 dm=vec2(texture2D(map,vec2((u.x+e+${k}.)*.5,u.y)).r-m.r,texture2D(map,vec2((u.x+${k}.)*.5,u.y+e)).r-m.r);N=normalize(N+front*vec3(dm*.9,0.));
 float d=max(dot(N,normalize(uL)),0.),sp=pow(max(dot(reflect(-normalize(uL),N),V),0.),28.);vec3 c=cS*(.35+.95*gr)*(uAmb+d*.8);c=mix(c,cH*(uAmb*.9+d*.9)*(.8+.3*gr),m.r*front*.96);c+=cH*sp*.16;
 float lamp=m.g*front;c*=.72+.28*uOn;c+=uOn*vec3(1.,.42,.12)*${k ? '.05*(1.-m.r)+m.r*step(.5,u.y)*front*.35*uOn*vec3(1.,.7,.35)' : '.0'};gl_FragColor=vec4(c*uI*.62,1.);}`;
    const mat = k => new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs(k) });
    const ex = (w, h, r, d, b) => { const g = new THREE.ExtrudeGeometry(RR(w - 2 * b, h - 2 * b, r), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 6 }); return g; };
    this.g = new THREE.Group(); const plate = new THREE.Mesh(ex(.72, 1, .05, .05, .018), mat(0)); this.rock = new THREE.Mesh(ex(.40, .68, .025, .08, .016), mat(1)); this.rock.position.z = .035; this.g.add(plate, this.rock); this.g.renderOrder = 0; this.g.traverse(o => { o.frustumCulled = false; o.renderOrder = 0; });
  }
  static face(font) { const c = document.createElement('canvas'); c.width = 1024; c.height = 712; const g = c.getContext('2d'), k = 712; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 712); const rr = (x, y, w, h, l) => { g.lineWidth = l; g.strokeStyle = '#f00'; g.strokeRect(x, y, w, h); };
    rr(34, 34, 444, 644, 13); rr(58, 58, 396, 596, 4); g.fillStyle = '#f00'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 168px ' + font; g.fillText('켬', 768, 232); g.fillText('끔', 768, 486); g.fillRect(660, 354, 216, 5); g.fillStyle = '#0f0'; g.beginPath(); g.arc(256, 94, 0, 0, 7); g.fill(); return c; }
}

export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = true; r.setClearColor(0x000000, 1);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, ASP, 1.5, 4000);
    this.bloom = new Bloom(THREE, r, { samples: 0, levels: 5, uniforms: 'uniform float uG,uVg;uniform vec4 uVeil,uSh[6];uniform float uSA[6];' + GLSL.hash + GLSL.noise + GLSL.aces + GLSL.dither, values: { uG: { value: 0 }, uVg: { value: 1 }, uVeil: { value: new THREE.Vector4(0, 0, 0, 0) }, uSh: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 1)) }, uSA: { value: [0, 0, 0, 0, 0, 0] } },
      finish: `vec3 finish(vec3 c,vec2 uv){vec2 q=uv-.5;c*=1.-uVg*dot(q,q)*1.15;for(int i=0;i<6;i++)if(uSA[i]>0.){vec2 d=(uv-uSh[i].xy)/uSh[i].zw;float k=dot(d,d);c*=1.-uSA[i]*exp(-k*k);}if(uVeil.a>0.){float n=vnoise(uv*vec2(3.2,1.9)+uG)*.65+vnoise(uv*vec2(7.,4.)-uG*1.7)*.35;c=mix(c,uVeil.rgb*(.9+.2*n),smoothstep(0.,1.,clamp(uVeil.a*1.7-n*.7,0.,1.)));}c=max(c,0.);c=c/(1.+c*.16);c=toSrgb(clamp(1.-exp(-c*1.6),0.,1.)*1.05);c=mix(c,c*c*(3.-2.*c),.45);c=clamp(c,0.,1.);c+=(hash2(gl_FragCoord.xy)-.5)*.018;return dither(c,gl_FragCoord.xy);}` });
    const U = this.U = {};
    const C = { cNight: c3(COL.night), cJade: c3(COL.jade), cHanji: c3(COL.hanji), cInk: c3(COL.ink), cSeal: c3(COL.seal) };
    const u = (o) => { for (const k in o) U[k] = { value: o[k] }; return U; };
    const V2 = THREE.Vector2, V3 = THREE.Vector3, V4 = THREE.Vector4;
    this.rows = new Float32Array(NR * 4); this.rowT = new THREE.DataTexture(this.rows, NR, 1, THREE.RGBAFormat, THREE.FloatType); this.rowT.needsUpdate = true;
    u({ ...C, tA: null, tB: null, tLo: null, tN: null, tT: null, rA: new V4(0, 0, 1, 1), rB: new V4(0, 0, 1, 1), aA: 1, aB: 0, uEX: 14, uRv: 9, uRw: .12, natOn: new V2(1, 0), tRow: this.rowT, uG: new V2(), uF: new V2(), uNR: NR,
      cam: new V3(), uL: new V3(0, 1, 0), uM: new V3(0, 1, 0), uMR: .066, uHz: 0, uT: 0, uDay: 0, uWL: 1, uFog: 1, uFogH: 5, uHaze: .0006, uLine: .1, uLineA: 1, uRiver: .5, uGlow: .5, uSea: 1, uPx: .001, uBias: 1.1, uStroke: 1, uContour: 0, uLand: 1, uLt: new V4(0, 0, 999, 300), uLw: new V3(1, 1, 1), uTM: new V4(0, 0, 1, 0), uTS: new V4(1, 1, 0, 6), uMist: new V4(0, 0, 1, 0), tZ: null, uZ: new V2(), uGl: new V4(0, 0, 1, 0), uSky: new V3(),
      uFw: new V3(), uRt: new V3(), uUp: new V3(), uTan: 1, uMoon: 1, uCloud: .5, uH: 1, uBlk: 99, uSizeK: 900, uMinS: 1.3, uCap: 0, uLodK: 1, uLd: 1, uInk: 1, uMnK: 1, uTL: 1, uDawn: 0, uLn: null, uNat: 1, uLampI: 1, uPk: { }, uPkOn: 0, uFz: new V4(0, 0, 1, 0), uFzA: 0, uFzO: new V2(-60, -400), uCl: new V4(0, 1, 0, 0), uBk: new V4(0, 0, 1, 0), uBkA: 0, uRf: new V4(0, 0, 0, 0), uTrunk: 0, uTint: new V3(1, 1, 1), uLm: new V3(1, 0, 0), tFill: null, uShare: 1, uShareOn: 0, uTop: new V3(.0009, .008, .0074) }); U.uLn.value = [0, 1, 2, 3, 4].map(() => new V4()); U.uPk.value = [0, 1, 2, 3].map(() => new V4(0, 0, 1, 1));
    // land grid
    const pos = new Float32Array(NC * NR * 3), idx = new Uint32Array((NC - 1) * (NR - 1) * 6); let k = 0;
    for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) { pos[k++] = i / (NC - 1) * 2 - 1; pos[k++] = j; pos[k++] = 0; } k = 0;
    for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NC - 1; i++) { const a = j * NC + i; idx[k++] = a; idx[k++] = a + 1; idx[k++] = a + NC; idx[k++] = a + 1; idx[k++] = a + NC + 1; idx[k++] = a + NC; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    // the sheet is drawn twice: first only its depth, then every pixel of the picture is painted once
    this.land = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: TV, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false })); this.land.frustumCulled = false; this.under = new THREE.Scene(); this.under.add(this.land);
    this.zt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); const zt = this.zt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType); zt.format = THREE.DepthFormat; zt.minFilter = zt.magFilter = THREE.NearestFilter; U.tZ.value = zt;
    this.paint = quad(THREE, TF, U, { depthTest: true, depthWrite: true, depthFunc: THREE.LessEqualDepth }); this.paint.mesh.renderOrder = 1; this.scene.add(this.paint.mesh);
    this.sky = quad(THREE, SF, U, { depthTest: true, depthFunc: THREE.LessEqualDepth, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}' }); this.sky.mesh.renderOrder = 2; this.scene.add(this.sky.mesh);
  }
  tex(data, w, h, half, repeat) { const t = new THREE.DataTexture(data, w, h, data.length === w * h ? THREE.RedFormat : THREE.RGBAFormat, half ? THREE.HalfFloatType : THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
  lamps(L) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(L.pos, 3)); g.setAttribute('att', new THREE.BufferAttribute(L.att, 4));
    this.pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: LV, fragmentShader: LF, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor })); this.pts.frustumCulled = false; this.pts.renderOrder = 5; this.scene.add(this.pts);
  }
  resize(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.bloom.resize(w, h); this.zt.setSize(w, h); this.U.uH.value = res; this.res = res; }
  /** c: { x,y,z, tx,ty,tz, fov, roll } */
  look(c) {
    const cam = this.cam, U = this.U; cam.fov = c.fov; cam.position.set(c.x, c.y, c.z); cam.up.set(0, 1, 0);
    const dx = c.tx - c.x, dy = c.ty - c.y, dz = c.tz - c.z, L = Math.hypot(dx, dy, dz);
    if (Math.abs(dy) / L > .996) cam.up.set(Math.sin(c.yaw || 0), 0, -Math.cos(c.yaw || 0));
    cam.lookAt(c.tx, c.ty, c.tz); if (c.roll) cam.rotateZ(c.roll); cam.updateProjectionMatrix(); { const n = cam.near, f = cam.far; U.uZ.value.set(f * n / (f - n), f / (f - n)); } cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const e = cam.matrixWorld.elements, tan = Math.tan(c.fov * DEG / 2); U.uRt.value.set(e[0], e[1], e[2]); U.uUp.value.set(e[4], e[5], e[6]); U.uFw.value.set(-e[8], -e[9], -e[10]); U.uTan.value = tan; U.cam.value.set(c.x, c.y, c.z); U.uPx.value = 2 * tan / 720; U.uHz.value = c.y / Math.hypot(c.y, c.far || 1500);
    // rows of the grid along the ground
    let fx = -e[8], fz = -e[10], fl = Math.hypot(fx, fz); if (fl < .02) { fx = e[4]; fz = e[6]; fl = Math.hypot(fx, fz); } fx /= fl; fz /= fl;
    const sp = clamp(e[9], -1, 1), cp = Math.sqrt(1 - sp * sp), cy = Math.max(c.y, .5), Hm = Math.min(c.hm ?? 34, cy * .92), far = c.far || 1500, m = 1.04 + Math.abs(c.roll || 0) * 1.7;
    const zAt = (Y, y) => { const q = sp - Y * tan * cp; return q < 1e-3 ? far : (cy - y) * (cp + Y * tan * sp) / q; };
    const z0 = Math.min(zAt(-m, Hm), zAt(-m, 0)), z1 = Math.min(far, Math.max(z0 + 5, zAt(m, 0)));
    const mk = Math.min(1, c.made || 0), D0 = Math.hypot(c.x, c.z), near = z => clamp((165 - Math.abs(z - D0)) / 30, 0, 1); // rows stand closer where the made mountains are, so that no summit falls between two rows
    const M = 1400, cum = new Float32Array(M + 1), zs = new Float32Array(M + 1); let s = 0;
    for (let i = 0; i <= M; i++) { const u = i / M, z = z0 + (z1 - z0) * (u * u * .75 + u * .25); zs[i] = z; if (i) { const zz = (z + zs[i - 1]) / 2, dep = zz * cp + cy * sp, a = .0042 * dep * dep * tan / cy, b = .0062 * Math.hypot(zz, cy) + .05; s += (z - zs[i - 1]) / (Math.min(a, b) * (1 + mk * (1 - 1.58 * near(zz)))); } cum[i] = s; }
    let q = 0; for (let j = 0; j < NR; j++) { const t = j / (NR - 1) * s; while (q < M - 1 && cum[q + 1] < t) q++; const f = (t - cum[q]) / (cum[q + 1] - cum[q] || 1), z = zs[q] + (zs[q + 1] - zs[q]) * f, dep = Math.max(z * cp + cy * sp, 1); this.rows[j * 4] = z; this.rows[j * 4 + 1] = dep * tan * ASP * (1.12 + Math.abs(c.roll || 0) * 1.2) + 2; }
    this.rowT.needsUpdate = true; U.uG.value.set(c.x, c.z); U.uF.value.set(fx, fz);
  }
  project(x, y, z, out = {}) { const v = this._v || (this._v = new THREE.Vector3()); v.set(x, y, z).project(this.cam); out.x = (v.x + 1) * 640; out.y = (1 - v.y) * 360; out.on = v.z < 1; return out; }
  render(o) { const U = this.U; const q = this.bloom.out.mat.uniforms; q.uG.value = o.g || 0; q.uVg.value = o.vig ?? 1; q.uVeil.value.set(...(o.veil || [0, 0, 0, 0])); for (let i = 0; i < 6; i++) { const h = o.shade && o.shade[i]; q.uSA.value[i] = h ? h[4] : 0; if (h) q.uSh.value[i].set(h[0] / 1280, 1 - h[1] / 720, h[2] / 1280, h[3] / 720); } this.r.setRenderTarget(this.zt); this.r.render(this.under, this.cam); this.r.setRenderTarget(this.bloom.input); this.r.render(this.scene, this.cam); this.bloom.render(null, { strength: o.bloom ?? .5, threshold: 0 }); this.r.setRenderTarget(null); }
}

/* ---------- short strokes on paper (page 3): scattered they mean nothing, combed along the slopes they are a land ---------- */
export class Strokes {
  constructor(W, seeded, box, n = 62000) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new Float32Array(n * 4), r = seeded(33), nx = Math.ceil(Math.sqrt(n * box.w / box.h)), nz = Math.ceil(n / nx); 
    for (let i = 0; i < n; i++) { a[i * 4] = box.x + ((i % nx + r()) / nx - .5) * box.w; a[i * 4 + 1] = box.z + ((Math.floor(i / nx) + r()) / nz - .5) * box.h; a[i * 4 + 2] = r() * Math.PI; a[i * 4 + 3] = r(); }
    { const o = new Float64Array(n), b = a.slice(); for (let i = 0; i < n; i++) { const x = b[i * 4 + 3] * 57.31; o[i] = Math.floor((x - Math.floor(x)) * 0x2000000000) * 65536 + i; } // sorted as numbers: the fraction in the upper 37 bits, whose it is in the lower 16
      o.sort(); for (let i = 0; i < n; i++) { const p = o[i] % 65536 * 4; for (let k = 0; k < 4; k++) a[i * 4 + k] = b[p + k]; } } this.n = n; this.g = g; // the ones that become water come first
    g.setAttribute('ia', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.u = { uK: { value: 1 }, uGo: { value: 0 }, uA: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, W.U, this.u), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `precision highp float;
#define SMP(t,q) textureLod(t,q,0.)
attribute vec4 ia;uniform float uK,uGo,uT;uniform vec3 uL;uniform vec4 uLn[5],uRf;varying vec2 vQ;varying vec4 vI;${LAND}
void main(){vec2 p=ia.xy;float s=ia.w,s2=fract(s*57.31);float fz=inFz(p);float k=max(fz,smoothstep(0.,1.,clamp(uK*1.6-s*.6,0.,1.)));
 vec4 T=textureLod(tA,(p+uFzO*step(.01,fz)-rA.xy)*rA.zw+.5,1.4);vec2 g=T.yz*uEX;float sl=length(g);float tg=atan(g.y,g.x);float d=mod(tg-ia.z+1.5708,3.14159)-1.5708;float a=ia.z+d*k+sin(uT*.6+s*40.)*.05*(1.-k);
 vec3 N=normalize(vec3(-g.x,1.,-g.y));float dark=1.-smoothstep(-.1,.75,dot(N,uL));dark=max(dark,smoothstep(.12,.9,max(T.w,0.))*.9);float flat_=smoothstep(.05,.30,sl);
 float len=mix(.85+s2*.7,(.48+.50*min(sl,1.2))*(.7+.6*s2),k),wid=mix(.13,.05+.13*dark,k)*(.75+.5*s);float vis=mix(1.,flat_*smoothstep(.002,.014,T.x)*smoothstep(.0,.35,dark+.28*s2),k);len*=smoothstep(0.,.4,vis);
 p+=(vec2(fract(s*91.7),fract(s*37.1))-.5)*9.*(1.-k);float go=smoothstep(0.,1.,clamp(uGo*1.7-s*.7,0.,1.));float keep=1.;
 if(go>0.){int ln=int(fract(s*913.7)*4.999);vec4 L=uLn[ln];float X=mix(-188.,ln<3?152.:-80.,s2/.2*.98+.01),z=L.x+L.y*sin(X*L.z+L.w)+(fract(s*377.1)-.5)*13.;float w=go*go*(3.-2.*go);p=mix(p,vec2(X,z),w)+vec2(0.,sin(go*3.1416)*16.*(s-.5));a=mix(a,atan(L.y*L.z*cos(X*L.z+L.w)),go);if(s2>.2)keep=1.-smoothstep(.0,.55,go);else keep=1.-smoothstep(-14.,6.,uRf.y-p.x)*step(.5,go);len*=step(.01,keep);}
 vec2 e=vec2(cos(a),sin(a)),f=vec2(-e.y,e.x);vec2 q=p+e*position.x*len*(1.+3.*go)+f*position.y*wid*(1.+3.4*go);float h=T.x*uEX*mix(aA,1.,fz)*mix(1.,rimFz(p),fz)+uFz.w*fz;
 vQ=position.xy;vI=vec4(mix(.30+.32*s2,.16+.60*vis*(.4+.6*dark),k)*mix(1.,1.5,go)*keep,s,fz,go);gl_Position=projectionMatrix*viewMatrix*vec4(q.x,h+.45,q.y,1.);vec2 sc=gl_Position.xy/gl_Position.w;vI.x*=1.-.86*(1.-k)*smoothstep(.10,.34,sc.x+.25*max(0.,sc.y));}`,
      fragmentShader: `precision highp float;varying vec2 vQ;varying vec4 vI;uniform float uA;uniform vec3 cInk,cSeal,cJade,cHanji;uniform sampler2D tN;void main(){float t=vQ.x*.5+.5;float w=sqrt(clamp(1.-abs(vQ.x),0.,1.))*(.55+.45*t);if(abs(vQ.y)>w)discard;float n=texture2D(tN,vec2(vQ.y*.09+vI.y*7.,vQ.x*.05+vI.y*3.)).b;float a=(1.-smoothstep(w*.55,w,abs(vQ.y)))*smoothstep(.18,.52,n+.35*(1.-t)+.15);gl_FragColor=vec4(mix(mix(cInk*.6,cSeal*.42,vI.z),cJade*.95+cHanji*.22*fract(vI.y*77.),smoothstep(.1,.6,vI.w)),a*vI.x*uA);}` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; W.scene.add(this.m);
  }
}
/* ---------- beacon fires (page 2) ---------- */
export class Fires {
  constructor(W, tops) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -.28, 0, 1, -.28, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.n = tops.length; g.setAttribute('il', new THREE.InstancedBufferAttribute(new Float32Array(tops.map(t => t[4] || 1)), 1));
    g.setAttribute('ip', new THREE.InstancedBufferAttribute(new Float32Array(tops.flatMap(t => [t[0], t[1], t[2], t[3] || 1])), 4)); this.on = new THREE.InstancedBufferAttribute(new Float32Array(this.n), 1); g.setAttribute('io', this.on); g.instanceCount = this.n;
    this.u = { uWind: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({}, W.U, this.u), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 ip;attribute float io,il;uniform vec3 uRt;varying vec2 vQ;varying vec3 vI;void main(){vQ=position.xy;vI=vec3(io,ip.x,il);vec3 r=normalize(vec3(uRt.x,0.,uRt.z));vec3 w=ip.xyz+r*position.x*26.*ip.w+vec3(0.,position.y*74.*ip.w-1.2,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `precision highp float;varying vec2 vQ;varying vec3 vI;uniform float uT,uWind;uniform sampler2D tN;uniform vec3 cHanji,cJade;void main(){float y=vQ.y,o=vI.x,rg=length(vec2(vQ.x,(y-.05)*2.6));if(rg>.62&&(y>vI.z||abs(vQ.x-(uWind*.55+.10)*y*y*1.3)>.05+.62*y))discard;float ph=vI.y*.013;float sw=(uWind*.55+.10)*y*y*1.3+(texture2D(tN,vec2(ph,y*.22-uT*.035)).a-.5)*.9*y;float x=vQ.x-sw;
 float fy=y/(.10+.13*o),fx=vQ.x-uWind*.05*fy;float n=texture2D(tN,vec2(fx*.35+ph,y*.9-uT*.42)).a*.6+texture2D(tN,vec2(fx*.9+ph*2.,y*1.9-uT*.8)).a*.4;float body=(1.-smoothstep(0.,1.,length(vec2(fx*9.5,(fy-.30)*1.25))));float f=smoothstep(.36,.95,body*1.05+(n-.5)*(.5+fy*1.1))*o*smoothstep(0.,.14,body)*step(0.,y)*(1.-smoothstep(.17,.25,y));
 vec3 fire=mix(vec3(1.4,.20,.03),vec3(2.6,1.35,.45),smoothstep(.2,.9,f))*f*2.1;float glow=exp(-rg*9.)*o;fire+=vec3(1.,.34,.08)*glow*.8;
 float wd=.035+.19*y;float sm=(1.-smoothstep(.2,1.,abs(x)/wd));float sn=texture2D(tN,vec2(x*.45+ph,y*.5-uT*.05)).a;sm*=smoothstep(.30,.72,sn+.18)*smoothstep(.03,.16,y)*(1.-smoothstep(.5*vI.z,vI.z,y))*smoothstep(0.,.5,o);float a=sm*.55;vec3 sc=mix(cHanji*.55,cJade*.40,y)+vec3(1.,.35,.1)*.5*exp(-y*13.)*o;gl_FragColor=vec4(sc*a+fire,a);}` })); this.m.frustumCulled = false; this.m.renderOrder = 6; W.scene.add(this.m);
  }
}
/* ---------- the giant's lamps (page 7): one lamp = a hundred million parameters ---------- */
export class Cells {
  constructor(W, pts) {
    const n = pts.length / 3, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3)); g.setAttribute('id', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1));
    this.u = { uN: { value: 7500 }, uOnN: { value: 370 }, uQ0: { value: new THREE.Vector2(1, 0) }, uQ1: { value: new THREE.Vector2(1, 0) }, uQT: { value: 99 }, uQP: { value: new THREE.Vector2() }, uA: { value: 1 }, uRise: { value: 0 } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: Object.assign({}, W.U, this.u), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: `precision highp float;precision highp int;attribute float id;uniform float uN,uOnN,uQT,uA,uH,uEX,uRise,uT;uniform vec2 uQ0,uQ1,uQP;varying vec3 vC;varying float vA;
float lit(vec2 q){int k=(int(id)*int(q.x)+int(q.y))%int(uN);return float(k)<uOnN?1.:0.;}
void main(){vec3 p=position;p.y=p.y*uEX+.8;float sd=fract(sin(id*12.9898)*43758.5453);p.y+=uRise*(20.+60.*sd);p.x+=sin(sd*40.+uRise*3.)*30.*uRise;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=length(p.xz-uQP)/210.;float w=smoothstep(0.,.18,uQT-d-sd*.12);float a=mix(lit(uQ0),lit(uQ1),w);float fl=a*exp(-max(uQT-d-sd*.12,0.)*3.)*1.6*step(d+sd*.12,uQT);
 float s=(a>.5?12.:3.1)+fl*5.;s*=260./(-v.z);gl_PointSize=s*uH;vC=a>.5?mix(vec3(1.,.40,.10),vec3(1.,.70,.36),sd)*(1.7+fl):vec3(.26,.66,.56)*1.05;vA=uA*(.9+.1*sin(uT*2.+sd*30.));if(id>=uN||uA<.004)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: LF.replace('*uLampI', '') })); this.m.frustumCulled = false; this.m.renderOrder = 5; W.scene.add(this.m);
  }
}
