import { P } from './city.js';
const f = x => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
export const COMMON = `
#define PI 3.14159265
const float PER=${f(P)};
uniform float uTime,uBorn,uCab,uPulse,uPulseK;uniform vec2 uAim;uniform float uAimK,uFar;
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
/* the four colours of the deck: distance, not paint */
vec3 ramp(float d){
  vec3 r=toLin(vec3(.957,.247,.227)),y=toLin(vec3(.973,.827,.235)),g=toLin(vec3(.247,.898,.494)),b=toLin(vec3(.176,.439,1.));
  vec3 c=mix(r,vec3(.95,.22,.03),smoothstep(3.,11.,d));c=mix(c,y,smoothstep(9.,20.,d));c=mix(c,g,smoothstep(22.,60.,d));c=mix(c,vec3(.02,.55,.95),smoothstep(58.,92.,d));c=mix(c,b,smoothstep(88.,120.,d));
  return mix(c,b*vec3(.45,.35,.8),smoothstep(130.,260.,d));}
/* the road bends up (k>0) or down around a planet (k<0): s metres ahead, h metres up */
vec3 bend(vec3 p,float k){float s=-p.z,a=s*k,h=p.y,sn=sin(a),cs=cos(a);float q=abs(a)<1e-3?s:sn/k;float up=abs(a)<1e-3?s*a*.5:(1.-cs)/k;return vec3(p.x,up+h*cs,-(q-h*sn));}
float wrapZ(float z,float scroll,float front){return mod(z+scroll+PER*front,PER)-PER*front;}
float riseT(float y){return 1.95*pow(max(y,0.)/110.,.30);}
float riseY(float t){return 110.*pow(max(t,0.)/1.95,3.3333);}
float ringT(float r){return r/(36.+r*.78);}
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h11(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
/* road paint: lane lines, crossings, arrows */
float paint(float x,float z){
  float I=.17,ax=abs(x);float w=.09+.0;
  float l=abs(mod(ax+1.7+1.7,3.4)-1.7);float dash=step(fract(z/10.),.5);
  if(ax<11.)I=max(I,(1.-smoothstep(.10,.20,abs(mod(ax,3.4)-1.7)))*dash*2.4);
  I=max(I,(1.-smoothstep(.09,.17,abs(ax-11.75)))*1.5);
  float zc=mod(z,PER)-PER*.5;
  if(abs(abs(zc)-6.5)<2.2&&ax<12.)I=max(I,step(fract(x/1.0),.5)*2.2);
  if(abs(abs(zc)-10.2)<.25&&ax<12.)I=2.2;
  if(ax>12.4)I=.12;
  return I;}
`;
export const CLOUD_V = `
attribute vec4 aP,bP;attribute vec3 aD,bD;
uniform vec4 uS[2];   /* bend, scroll, front share, colour scale */
uniform vec4 uM[2];   /* gain, three handles of the scene */
uniform vec4 uSense;  /* scene 2: lidar, camera, radar, fog */
uniform float uNight,uU,uPx,uWheel,uDie,uLift,uFlat,uSoft;uniform vec2 uHit;uniform vec3 uHub;uniform float uTilt,uClear,uDive;uniform vec4 uQ[18];uniform float uQw[18];uniform int uQn;
varying vec3 vC;varying float vA;varying float vSoft;
${COMMON}
vec3 place(vec4 q,vec3 D,vec4 S,vec4 M,out float I,out float dist,out float born,out float gray,out float big){
  vec3 p=q.xyz;float k=D.y;I=D.x;born=1e3;gray=0.;big=1.;
  if(k<.5){dist=length(p-vec3(0.,1.2,.9));born=uCab-(.05+.30*length(p-vec3(0.,1.,0.)));}
  else if(k<1.5){float zw=p.z-S.y;I=paint(p.x,zw)*1.15;if(abs(p.x)<12.2&&-p.z>10.&&-p.z<112.)I=mix(I,.20,uClear*step(.001,abs(S.x)));if(uCab>0.&&abs(p.x)<.9&&abs(p.z)<2.3)I=0.;dist=length(p);born=uBorn-ringT(length(p.xz));p=bend(p,S.x);}
  else if(k<3.5){float sc=S.y;if(k>2.5)sc+=D.z*uTime;p.z=wrapZ(p.z,sc,S.z);dist=length(p);if(abs(p.x)<9.6&&-p.z>12.&&-p.z<110.&&p.y<8.)I*=mix(1.,.10,uClear*step(.001,abs(S.x)));born=uBorn-ringT(length(p.xz))-riseT(p.y);if(uDie>-10.&&uDie>ringT(length(p.xz))*.75+q.w*.12)I=0.;p=bend(p,S.x);}
  else if(k<4.5){dist=length(p-vec3(0.,1.2,.9));born=uCab-.45;p-=uHub;float c=cos(uTilt),s=sin(uTilt);p.yz=mat2(c,-s,s,c)*p.yz;float a=uWheel;p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;p.yz=mat2(c,s,-s,c)*p.yz;p+=uHub;}
  else if(k<5.5){dist=length(p);}
  else if(k<6.5){float i=abs(D.z),n=D.z<0.?M.z:M.w,c=(i-.5)/max(n,.5)*${f(253)};float g=clamp((M.y*${f(253)}-c)/3.+1.,0.,1.)*step(i,n+.01);g=g*g*(3.-2.*g);p.z-=c;p.y*=g;I*=step(.02,g);dist=length(p);I*=1.15*pow(min(1.,24./dist),2.1);I*=mix(1.,.2,clamp(uSoft*2.,0.,1.)*smoothstep(26.,56.,dist));}
  else if(k<8.5){float v=smoothstep(-.4,.4,M.y-p.y+.1*q.w);if(k<7.5){float a=D.z*uTime;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;}I*=v;dist=length(p.xz);}
  else if(k<9.5){float n=max(M.y,.001),c=(D.z-.5)/n*${f(253)};float z=mod(-c+S.y+${f(253*.97)},${f(253)})-${f(253*.97)};I*=step(D.z,n+.01);p.y*=smoothstep(-${f(253*.97)},-190.,z);p.z+=z;dist=length(p);}
  else if(k<10.5){float s=-p.z,h=s*${f(15/27)};if(D.z<.5){float t=mix(24.,420.,M.y*M.y);h=t*(1.-exp(-h/t));}p.y+=h;dist=length(p);}
  else if(k<11.5){vec3 o=vec3(uHit,-13.2);float r=length(p-o);float w=0.;for(int i=0;i<3;i++){float fr=mod(uTime*.42+float(i)/3.,1.);w+=exp(-pow((r-fr*34.)*.8,2.))*(1.-fr)*(1.-fr);}
    p.z+=(D.z<.5?1.:0.)*w*1.1;p.y+=(D.z>.5?1.:0.)*w*.25;float ag=fract(uTime*1.26-1.94);float mem=exp(-pow((r-20.)*1.5,2.))*exp(-ag*1.3);I*=1.+w*6.+mem*4.5;dist=max(0.,length(q.xyz-vec3(0.,1.8,0.))-13.2)/S.w*4.6;if(D.z>.5)dist=abs(q.z+13.2)*.2/S.w+max(0.,abs(q.x)-6.)*3.4/S.w;}
  else if(k<12.5){dist=length(p-vec3(0.,2.,0.));{float wr=length(p.xz),wa=abs(atan(p.x,-p.z));I*=1.-.82*step(p.y,.4)*smoothstep(16.2,17.4,wr)*(1.-smoothstep(42.,45.,wr))*(1.-smoothstep(.80,.96,wa));}float f=uSense.w,mv=step(.5,D.z);if(f>0.&&q.w<.16*f){p*=(1.6+9.*q.w/.16)/dist;dist=length(p);I=.5;}
    float L=uSense.x*mix(1.,exp(-pow(dist/30.,2.)),f),C=uSense.y*mix(1.,exp(-pow(dist/17.,2.)),uNight)*mix(1.,exp(-pow(dist/15.,2.)),f),Rr=uSense.z*mv;
    float lone=Rr*(1.-smoothstep(.12,.4,L));vec3 cell=(floor(p/.85)+.5)*.85+(vec3(h11(q.w*7.),h11(q.w*13.),h11(q.w*29.))-.5)*.30;p=mix(p,cell,lone);big=1.+lone*.9;
    gray=smoothstep(.12,.34,C)*(1.-smoothstep(.05,.2,L))*(1.-lone);I*=max(max(L,C*.34),lone*1.25);}
  else if(k<13.5){if(I>9.){float dr=floor(I/10.),an=.22+(dr-1.)*1.570796,f=fract(uTime*(.045+.03*h11(D.z*1.7))+h11(D.z*3.1));I=3.*smoothstep(0.,.07,f)*(1.-smoothstep(.93,1.,f));vec2 dv=vec2(cos(an),sin(an));p.xz+=dv*(f-.5)*7.+vec2(-dv.y,dv.x)*.26;}float on=step(D.z,M.y+.01),sure=step(D.z,105.01);I*=on*mix(.34,1.,sure);p.y=mix(0.,p.y,on);dist=mix(15.,0.,sure)/S.w;big=1.25;}
  else{dist=max(6.,118.-p.y*12.)/S.w;}
  dist*=S.w;I*=M.x;return p;}
void main(){
  float Ia,da,ba,ga,za;vec3 p=place(aP,aD,uS[0],uM[0],Ia,da,ba,ga,za);float I=Ia,d=da,b=ba,gr=ga,big=za,hot=0.;
  if(uU>0.){float Ib,db,bb,gb,zb;vec3 q=place(bP,bD,uS[1],uM[1],Ib,db,bb,gb,zb);float dl=clamp(length(p.xz)/90.,0.,1.)*.42+aP.w*.012;float u=clamp((uU-dl)/.52,0.,1.);float e=u*u*u*(u*(u*6.-15.)+10.);
    float m=4.*e*(1.-e);p=mix(p,q,e);p.y+=m*uLift*(.45+aP.w*.12);p.xz*=1.+m*uFlat*(.06+aP.w*.05);d=mix(da,db,e);I=mix(Ia,Ib,e);gr=mix(ga,gb,e);big=mix(za,zb,e);b=min(ba,bb);hot=m*exp(-u*5.);I+=m*.10;}
  if(b<0.||I<=.004){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vA=0.;vC=vec3(0.);vSoft=0.;return;}
  vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float w=max(-mv.z,.05);
  float ra=aD.y<.5||aD.y>3.5&&aD.y<4.5?1.:0.,rb=bD.y<.5||bD.y>3.5&&bD.y<4.5?1.:0.;float rw=uU<=0.?ra:ra*(1.-smoothstep(0.,.07,uU))+rb*smoothstep(.42,.76,uU);bool room=ra>.5&&uU<=0.;
  float flash=room?1.3*exp(-b*4.):3.2*exp(-b*9.)+.8*exp(-b*2.4);flash+=hot*1.5;
  float rr=d-uPulse;float pl=uPulseK*(exp(-abs(rr)*.9)*1.5+step(rr,0.)*exp(rr*.10)*.55);
  float px=uPx*clamp(16./w,.62,2.3)*big;px=mix(px,uPx*1.05,rw);
  float blur=uSoft*abs(w-uAim.y)/max(uAim.y,1.);float px2=min(px+blur*14.,16.);vSoft=clamp(blur*3.,0.,1.);float thin=(px*px)/(px2*px2);thin=pow(thin,1.1);px=px2;
  gl_PointSize=px;
  float tw=.72+.56*h11(aP.w*91.+floor(uTime*10.)*.37);
  vec3 c=ramp(d);c=mix(c,vec3(.80,.86,.92)*.75,gr);c=mix(c,vec3(1.),clamp(flash*.20,0.,.55)*smoothstep(0.,40.,d+6.));
  vec2 sp=vec2(gl_Position.x,-gl_Position.y)/max(gl_Position.w,1e-3)*vec2(640.,360.)+vec2(640.,360.);float hush=1.;for(int i=0;i<18;i++){if(i>=uQn)break;vec4 r=uQ[i];vec2 o=max(max(r.xy-sp,sp-r.zw),0.);hush*=1.-uQw[i]*(1.-smoothstep(2.,30.,length(o)));}
  vA=1.;float ang=atan(p.x,-p.z);float aim=1.+uPulseK*uAimK*.9*(exp(-pow((ang-uAim.x)*3.,2.))-.25)*step(1.5,w);
  vC=c*(I*(1.+pl)*tw*aim+flash*min(I,1.));
  vC*=1./(1.+pow(d/230.,4.));vC*=hush*thin*mix(pow(min(1.,uFar/w),1.1)*mix(1.,.12+.88*smoothstep(14.,78.,w),uDive),pow(clamp(2.4/w,.02,1.),1.5),rw);   /* uDive: what rushes past the lens in the dive of the opening stays dim */
}`;
export const CLOUD_F = `varying vec3 vC;varying float vA;varying float vSoft;void main(){if(vA<.5)discard;vec2 q=gl_PointCoord-.5;float l=length(q);float a=mix(1.-smoothstep(.30,.52,l),(1.-smoothstep(.44,.5,l))*(.55+1.3*l*l),vSoft);gl_FragColor=vec4(vC*a,1.);}`;
/* black bodies: they hide what a laser could not have seen */
export const BODY_V = `
attribute vec4 iBox;attribute float iH;uniform vec4 uS[2];uniform float uGrow;
${COMMON}
void main(){vec3 p=position;float zc=wrapZ(iBox.y,uS[0].y,uS[0].z);float top=min(iH,riseY(uBorn-ringT(length(vec2(iBox.x,zc)))-.12))*uGrow;
  vec3 q=vec3(iBox.x+p.x*iBox.z,p.y*max(top,0.),zc+p.z*iBox.w);gl_Position=projectionMatrix*viewMatrix*vec4(bend(q,uS[0].x),1.);}`;
export const GLOBE_V = `uniform float uK,uRoll,uPx,uOn,uPulse;varying vec3 vC;varying float vA;varying float vSoft;
${COMMON.replace(/uniform float uTime[^;]*;/,'uniform float uTime,uPulseK;')}
void main(){float R=1./max(-uK,1e-4);vec3 p=position;float c=cos(uRoll),s=sin(uRoll);p.yz=mat2(c,s,-s,c)*p.yz;float d=acos(clamp(p.y,-1.,1.))*R;p*=R*.985;p.y-=R;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*1.3;vA=1.;vSoft=0.;vC=ramp(d*.8)*uOn*1.25;}`;
export const SKIN_V = `uniform float uSink;void main(){vec3 p=position;p.y*=1.-uSink;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const BLACK_F = `void main(){gl_FragColor=vec4(0.,0.,0.,1.);}`;
/* words painted on the road, measured in rows of dots like everything else */
export const PAINT_V = `
uniform vec4 uBox;uniform float uK,uMode,uRad,uTaper;varying vec2 vT;varying vec2 vQ;varying float vR,vD;
${COMMON}
void main(){vT=uv;vec2 q=uBox.xy+(uv-.5)*uBox.zw;vec3 p;
  if(uMode<.5){q.x*=mix(uTaper,1.,uv.y);float s0=uBox.y-uBox.w*.5,s1=uBox.y+uBox.w*.5;if(s0>1.)q.y=exp(mix(log(s0),log(s1),mix(uv.y,uv.y*uv.y,.12)));p=bend(vec3(q.x,.03,-q.y),uK);vR=length(q);vD=vR;vQ=q;}
  else if(uMode<1.5){p=vec3(sin(q.x)*q.y,.05,-cos(q.x)*q.y);vR=q.y;vD=q.y;vQ=vec2(q.x*q.y,q.y);}
  else if(uMode<2.5){p=vec3(sin(q.x)*uRad,q.y,-cos(q.x)*uRad);vR=abs(q.x-uBox.x)*uRad;vD=uRad;vQ=vec2(q.x*uRad,q.y);}
  else{p=vec3(q.x,q.y,uRad);vR=length(q);vD=vR;vQ=q;}
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const PAINT_F = `
uniform sampler2D uTex;uniform float uFront,uInner,uScale,uGain,uMode,uLat,uWhite;varying vec2 vT;varying vec2 vQ;varying float vR,vD;
${COMMON}
void main(){if(vR>uFront||vR<uInner)discard;
  float m=texture2D(uTex,vT).r;m=smoothstep(.36,.60,m);if(m<.01)discard;
  float g=uMode<1.5?log(max(vR,.1))*uLat:vQ.y*uLat;float fw=fwidth(g);float row=smoothstep(.62,.30,abs(fract(g)-.5)*1.25);row=mix(row,.62,smoothstep(.28,.6,fw));
  float u=uMode<1.5?vQ.x/(max(vR,.1)*.0065):vQ.x*uLat*1.4;float fu=fwidth(u);float dots=mix(.65+.5*step(.25,fract(u+floor(g)*.5)),1.,smoothstep(.25,.6,fu));
  float d=vD*uScale;vec3 c=mix(ramp(d),vec3(1.),uWhite);float rr=d-uPulse;float pl=uPulseK*(exp(-abs(rr)*.6)*.9+step(rr,0.)*exp(rr*.10)*.35);
  float e=exp(-(uFront-vR)*.22)+exp(-(vR-uInner)*.3)*smoothstep(0.,5.,uInner);
  gl_FragColor=vec4(c*m*(row*dots*1.25+.16)*uGain*(1.+pl+2.*e),1.);}`;
/* the red car's one lap of the planet: a line that closes behind it */
export const LAP_V = `uniform float uK,uHead;varying float vS,vN;
${COMMON}
void main(){vS=position.z;float w=position.x<9.?1.:0.;vec3 q=bend(vec3(normal.x*.6,1.6+normal.y*.6,-position.z),uK);if(w<.5){float h=uHead-1e-3;q=bend(vec3(0.,1.8,-h),uK)+normal*1.9;vS=h;}vN=1.-w;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
export const LAP_F = `uniform float uHead,uOn,uShut;varying float vS,vN;
${COMMON}
void main(){if(vS>uHead)discard;float b=(uHead-vS)/PER;vec3 r=toLin(vec3(.957,.247,.227));vec3 c=mix(r*(1.1+2.6*exp(-b*9.)+1.6*uShut),vec3(4.,2.2,1.9),vN);gl_FragColor=vec4(c*uOn,1.);}`;
export const LINE_V = `attribute float w;varying float vW;uniform float uFanT;varying float vL;attribute float l;void main(){vW=w;vL=l;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export const LINE_F = `varying float vW,vL;uniform float uFanT,uOn;${COMMON}void main(){float gro=smoothstep(0.,.28,uFanT);if(vL>gro)discard;float cold=smoothstep(.38,.66,uFanT);float a=mix(.30,exp(-vW*7.)*1.7,cold)*(1.-smoothstep(.9,1.,uFanT))*(1.-vL*.6)*(1.-smoothstep(.46,.62,vL));gl_FragColor=vec4(mix(ramp(vL*26.),vec3(1.),.25)*a*uOn,1.);}`;
export const FINISH = `
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 finish(vec3 c,vec2 uv){
  c*=1.12;float m=max(c.r,max(c.g,c.b));c=c/(1.+m*.55);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(max(m/(1.+m*.55),l)),smoothstep(1.1,4.2,m)*.55);
  c=pow(max(c,0.),vec3(1./2.2));vec2 q=uv-.5;c*=1.-dot(q,q)*.42;c+=vec3(.0196,.0235,.0314);
  c+=(hh(gl_FragCoord.xy)-.5)/170.;return c;}`;
