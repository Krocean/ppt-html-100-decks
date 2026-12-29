/* gold.js : 금 원반의 재질. 멀리서는 홈의 기울기 분포로 부챗살 반사를 계산하고, 가까이서는 실제 높이가 있는 협곡의 법선을 쓴다. */
export const COMMON = `
uniform float uTime;
#define PI 3.14159265
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h11(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
const vec3 GOLD=vec3(1.,.60,.19);
`;
/* 홈 하나의 모양. g = 홈 번호(정수가 골의 한가운데), s = 홈을 따라간 길이. 단위는 홈 간격 1 */
export const GROOVE = `
uniform float uFlat;            // 1 이면 골이 메워진다
uniform float uBend;            // 골짜기 전체가 굽이치는 정도. main.js 의 BEND 와 같은 식
float bend(float s){return uBend*(1.2*sin(s*.115+.6)+.4*sin(s*.23+2.));}
float gB=1.;                    // 버팀벽의 세기. 달리는 동안 카메라 바로 옆 벽은 매끈하게: 벽 전체가 껌벅이지 않고 잔결만 흐른다
float wav(float id,float s){float a=h11(id+3.7)*6.28,b=h11(id+9.1);return sin(s*.19+a)*.62+sin(s*(.29+.07*b)+a*2.3)*.33+sin(s*1.13+a*4.1)*mix(.04,.34,gB);}
float gF=0.;                    // 달리는 동안의 큰 주름: 모양과 부드러운 그늘에만 쓰고 센 반사에는 쓰지 않는다
float grooveH(float g,float s){g-=bend(s);
  float id=floor(g+.5),x=g-id;
  float env=.5+.5*sin(s*.045+id*2.1);
  float o=.10*wav(id,s)*(.35+.65*env);
  float side=x>o?1.:-1.;
  float a1=sin(s*2.9*(1.+.13*side)+id*1.7+side*1.3+sin(s*.17)*2.6),a2=sin(s*.24+side*2.+id*5.1),a3=sin(s*7.7+side*4.+id*2.3+a2*1.5);
  float loud=.25+.75*smoothstep(-.4,.9,sin(s*.105+side*1.1+id));
  float d0=abs(x-o)/.40;                                      // 0 골짜기, 1 등성이
  float but=(a1*abs(a1)*.10*gB+a2*.05*mix(.8,1.,gB)+a3*.022*gB)*loud+(gF>0.?gF*.075*sin(s*.42*(1.+.13*side)+id*1.7+side*1.3+sin(s*.11)*1.2):0.);             // 소리가 밀어낸 버팀벽
  float d=d0+but*2.1*(1.-d0*.45)*smoothstep(.02,.35,d0);
  float p=1.-smoothstep(0.,1.,clamp(d,0.,1.)*.86+.07)*1.0;
  p=mix(p,clamp(1.02-d,0.,1.),.62);
  p+=.018*sin(d0*24.+a2)*smoothstep(1.,.5,d0)*smoothstep(.04,.2,d0);  // 켜켜이 깎인 결
  return -1.35*p*(1.-uFlat);
}
`;
export const DISC_VERT = `
#ifdef FINE
attribute vec2 ga;               // dg, psi
uniform float uR0,uS0,uG0,uCalm,uFold;
varying vec2 vG;
varying float vK;
${''}
#endif
varying vec3 vP; varying vec3 vV;
uniform vec3 uCam;
#ifndef FINE
uniform float uSq;
#endif
#define SQC .535
#ifdef FINE
COMMON_
GROOVE_
#endif
void main(){
#ifdef FINE
  float dg=ga.x,psi=ga.y,sp=sin(psi*.5);
  float s=psi*uR0+uS0,g=dg;
  float keep=1.-smoothstep(11.,19.,abs(dg));keep*=1.-smoothstep(200.,500.,abs(psi*uR0));
  gB=mix(1.,smoothstep(1.5,7.,abs(s-uS0)),uCalm);gF=uFold;
  float h=keep>0.?grooveH(g+uG0,s)*keep:0.;
  vec3 lp=vec3(dg*cos(psi)-2.*uR0*sp*sp,h,(uR0+dg)*sin(psi));
  vG=vec2(g,s);vK=keep;
  vec4 mv=modelViewMatrix*vec4(lp,1.);
  vP=(modelMatrix*vec4(lp,1.)).xyz;
#else
  vec3 q=position;{float l=length(q.xz);if(l>1e-4&&uSq>.001){vec2 d=abs(q.xz)/l;q.xz/=mix(1.,max(max(d.x,d.y),(d.x+d.y)*SQC),uSq);}}
  vec4 mv=modelViewMatrix*vec4(q,1.);
  vP=q;
#endif
  vV=(-mv.xyz)*mat3(viewMatrix);
  gl_Position=projectionMatrix*mv;
}`.replace('COMMON_', COMMON).replace('GROOVE_', GROOVE);

export const DISC_FRAG = `
${COMMON}
${GROOVE}
varying vec3 vP; varying vec3 vV;
#ifdef FINE
varying vec2 vG; varying float vK; uniform float uG0,uS0,uCalm,uFold;
#endif
uniform vec3 uL[4]; uniform vec3 uLc[4];
uniform sampler2D tN;            // 고리마다 다른 결 (1차원 잡음)
uniform sampler2D tE;            // 새김: r 또렷한 모양, g 조금 번진 모양, b 넓게 번진 모양
uniform vec4 uERect;             // 새김이 놓인 자리: 가운데 x,z, 반너비, 반높이
uniform float uE,uEx,uEglow,uEdark;     // 깊이, 새기는 바늘의 위치, 달궈진 정도
uniform float uTrain,uNear,uSunK,uAmb,uGain,uPitch,uSig,uSpin;
uniform float uPulse,uPulseK,uHead;     // 홈을 따라 달리는 빛: 위치, 세기
uniform vec3 uTouch;             // 닿은 점에서 퍼지는 빛: 반지름, 세기, 폭
uniform float uGlit;
uniform float uSide,uSq,uCh,uBlk,uN,uFin,uScr,uWin,uERot,uMarks,uDim;   // 면, 네모, 넓은 홈 셋, 칩 무늬, 일감, 음표 그림자, 고리 어긋남, 빈 창, 새김의 방향, 가장자리 점
uniform vec4 uArcA,uArcB;                              // 호: 반지름, 시작, 길이, 세기
uniform vec4 uFinA[59];
uniform sampler2D tW;
uniform float uWinHot;uniform vec4 uSpot;
uniform vec2 uLn;uniform float uEx2,uQt,uCell;          // 두 줄의 뜨거움, 둘째 줄을 새기는 자리, 글 둘레의 고요, 칸의 각
uniform vec4 uPol;uniform vec3 uGear;                   // 고리를 따라 도는 새김(번, 반지름, 반높이, 방향), 톱니(수, 세기, 깊이)
vec2 gdX,gdY;
#define TE(p) textureGrad(tE,p,gdX,gdY)

float ringRot(float r){float id=floor(r*12.),w=exp(-pow((r-mod(uTime*1.5+7.,16.)+2.)/.8,2.))*.07;float a=(h11(id)-.5)*2.;return a*uScr*3.+sign(a)*w;}
vec2 eUv(vec2 p){if(uERot!=0.)p=uERot*vec2(uSide*p.y,-p.x);return vec2((p.x-uERect.x)/uERect.z*.5+.5,.5-(p.y-uERect.y)/uERect.w*.5);}
float up0(vec3 v){return max(v.y,.08);}
uniform float uAhead;
vec3 envm(vec3 d){               // 가까이서 보는 금 벽이 비추는 것: 띠처럼 긴 빛, 아래쪽은 다른 벽의 금빛
  float up=d.y;
  vec3 c=vec3(.016,.012,.018);
  float a=atan(d.x,d.z);
  float strip=exp(-pow((up-.62-.1*sin(a*2.+1.))/.10,2.))*(.4+.6*mix(smoothstep(-.2,.9,sin(a*1.5+.6)),.45,smoothstep(2.0,3.1,abs(a))));
  c+=vec3(1.,.80,.48)*strip*(1.1+1.9*smoothstep(-.3,.5,d.x));
  c+=vec3(1.,.93,.78)*exp(-pow((up-.93)/.05,2.))*2.2;
  c+=vec3(.9,.42,.12)*.20*smoothstep(-.1,.5,up);
  {float q=1.-dot(d,normalize(vec3(.10,.10,1.)));c*=1.-.75*uAhead;c+=(vec3(1.,.88,.64)*exp(-q*70.)*7.+vec3(1.,.55,.18)*exp(-q*7.)*1.5)*uAhead;}
  c=mix(c,vec3(.42,.19,.045)*(1.-.6*uAhead)*(.35+.65*smoothstep(-1.,.1,up)),smoothstep(.12,-.12,up));
  return c;
}
void main(){
  vec3 V=normalize(vV);V.y*=uSide;
  float r=length(vP.xz);
#ifndef FINE
  float r0=r;vec2 bxd=vec2(0.);
  if(uSq>.001){vec2 q=abs(vP.xz),sg=sign(vP.xz);float m=max(q.x,q.y),c=(q.x+q.y)*.535;bxd=c>m?normalize(vec2(1.))*sg:(q.x>q.y?vec2(sg.x,0.):vec2(0.,sg.y));r=mix(r,max(m,c),uSq);}
#endif
  if(r>10.02||r<.18)discard;
  float gEdge=0.;
#ifndef FINE
  if(uGear.y>.001){float dp=uGear.z*uGear.y,p=(atan(vP.z,vP.x)+uSpin)/(2.*PI)*uGear.x,tri=abs(fract(p)-.5)*2.,q=clamp((r-(10.-dp))/dp,0.,1.);
    float dg=min((tri-mix(.66,.34,q))*PI*10./uGear.x,r-(10.-dp));if(dg>0.)discard;gEdge=exp(-pow(dg/(uGear.z*.09),2.))*uGear.y;}
#endif
  vec3 rh=vec3(vP.x,0.,vP.z)/max(length(vP.xz),1e-4);
#ifndef FINE
  if(uSq>.001){vec2 q=normalize(mix(rh.xz,bxd,uSq)+1e-5);rh=vec3(q.x,0.,q.y);}
#endif
  vec3 th=vec3(-rh.z,0.,rh.x);
  float fr=fwidth(r);
  float lab=smoothstep(3.22,3.2,r);                       // 가운데 라벨
  float dead=smoothstep(3.2,3.24,r)*smoothstep(3.92,3.88,r); // 소리 없는 매끈한 띠
  float rim=smoothstep(9.62,9.66,r);
  float grv=(1.-lab)*(1.-rim)*(1.-dead*.85);
  // 고리마다의 결
  float nA=texture2D(tN,vec2(r*.043,.5)).r-.5,nB=texture2D(tN,vec2(r*.31+.37,.5)).g-.5,nC=texture2D(tN,vec2(r*2.3,.5)).b-.5;
  float gap=0.;for(int i=0;i<5;i++){float q=float(i);gap+=smoothstep(.022+fr,.0,abs(r-(4.78+q*.97+.21*sin(q*2.7))));}
  gap=min(gap,1.);
  float ang=atan(vP.z,vP.x)+uSpin;
  vec2 md=vec2(cos(ang),sin(ang))*2.7;float mod1=vn(md*1.0+vec2(r*4.3,-r*3.1))-.5;                   // 소리의 크고 작음
  float jit=(nA*.30+nB*.26+nC*.36)*grv+mod1*.10*grv;
  vec3 col=vec3(0.);
  float up=max(V.y,.02);

  // ---- 새김
  vec2 ep=vP.xz;float gapR=0.;if(uScr>.0001){float a=ringRot(r),c=cos(a),q=sin(a);ep=mat2(c,-q,q,c)*ep;gapR=smoothstep(.10,.0,min(fract(r*12.),1.-fract(r*12.))*1.)*min(uScr*8.,1.);}vec2 euv=eUv(ep);float pk=0.;
  if(uPol.x>0.){float a1=atan(vP.z,vP.x),a2=atan(-vP.z,-vP.x);vec2 d1=vec2(dFdx(a1),dFdy(a1)),d2=vec2(dFdx(a2),dFdy(a2)),da=dot(d1,d1)<dot(d2,d2)?d1:d2;pk=uPol.x/(2.*PI)*uPol.w;
    euv=vec2(fract(ang*pk),.5+uPol.w*(r-uPol.y)/uPol.z*.5);gdX=vec2(da.x*pk,dFdx(r)*uPol.w/uPol.z*.5);gdY=vec2(da.y*pk,dFdy(r)*uPol.w/uPol.z*.5);}
  else{gdX=dFdx(euv);gdY=dFdy(euv);}
  vec3 e=vec3(0.);float lk=1.,exq=uEx;float inside=0.,wallK=0.;vec2 eg=vec2(0.);float carve=0.,hot=0.;
  if(uE>.001&&euv.x>0.&&euv.x<1.&&euv.y>0.&&euv.y<1.){
    vec2 sc=.5/uERect.zw;vec2 st=vec2(sc.x,-sc.y);
    e=TE(euv).rgb;
    {float up1=smoothstep(.45,.50,euv.y);lk=mix(uLn.y,uLn.x,up1);exq=up1>.5?uEx:uEx2;
    carve=mix(smoothstep(uEx2+.004,uEx2-.012,euv.x),smoothstep(uEx+.004,uEx-.012,euv.x),up1);
    hot=exp(-max(exq-euv.x,0.)*11.)*carve;}
    if(e.b>.004){
      vec2 px=vec2(1./2048.,1./1024.)*1.5;
      eg=vec2(TE(euv+vec2(px.x,0.)).g-TE(euv-vec2(px.x,0.)).g,TE(euv-vec2(0.,px.y)).g-TE(euv+vec2(0.,px.y)).g);
      float dep=.055*uE*carve;                            // 판 깊이
      vec2 off=-V.xz/up*dep;off*=min(1.,.22/max(length(off),1e-4));
      float m=e.r;
      vec2 ou=uPol.x>0.?vec2(dot(off,vec2(-vP.z,vP.x))/(r*r)*pk,dot(off,vP.xz)/r*uPol.w/uPol.z*.5):off*st;float d2=TE(euv+ou*.34).r,d3=TE(euv+ou*.67).r,d4=TE(euv+ou).r;
      inside=smoothstep(.45,.6,m)*carve;
      wallK=1.-min(min(d2,d3),d4);                         // 바닥이 아니라 벽을 본다
      wallK*=inside;
    }
  }
  float polish=clamp(lab*.0,0.,1.);

  // ---- 칩: 켜마다 결의 방향이 다른 구역들
  float tone=1.,trace=0.,chk=0.,chE=0.,chL=0.;
#ifndef FINE
  if(uBlk>.001){
    vec2 a=vec2(-9.6),b=vec2(9.6),q=vP.xz;float id=1.;
    for(int i=0;i<7;i++){vec2 d=b-a;float h=h11(id*1.31+.7);float c=mix(.30,.70,h);
      if(d.x*(.8+.4*h11(id+4.))>d.y){float m=a.x+d.x*c;if(q.x<m){b.x=m;id=id*2.;}else{a.x=m;id=id*2.+1.;}}
      else{float m=a.y+d.y*c;if(q.y<m){b.y=m;id=id*2.;}else{a.y=m;id=id*2.+1.;}}
      if(min(b.x-a.x,b.y-a.y)<.42)break;}
    float hh=h11(id+2.3),hv=h11(id+8.1);vec2 e2=min(q-a,b-q);float bd=min(e2.x,e2.y);
    vec3 dir=hh>.5?vec3(1.,0.,0.):vec3(0.,0.,1.);
    float inB=uBlk*smoothstep(3.45,3.35,r);
    th=normalize(mix(th,dir,inB));rh=normalize(mix(rh,vec3(-dir.z,0.,dir.x),inB));
    float cr=hh>.5?q.y:q.x,al=hh>.5?q.x:q.y,pt=mix(9.,34.,hv);float fw=fwidth(cr)*pt;
    float ln=mix(smoothstep(.12,.30,abs(fract(cr*pt)-.5)),.6,smoothstep(.3,1.,fw));
    float seg=step(.22,h21(vec2(floor(cr*pt),floor(al*mix(1.2,5.,h11(id+5.))))));
    tone=mix(1.,(.35+1.5*hv*hv)*(.35+.9*ln*seg),inB);trace=inB*smoothstep(.030+fr,.012,bd);
    jit=mix(jit,(nB+nC)*.12+(hv-.5)*.5,inB);lab*=1.-inB;dead*=1.-inB;
  }
  if(uCh>.001){
    // 넓은 홈 셋. 폭은 1.6 : 2.1 : 5.0
    vec3 c0=vec3(3.95,5.05,6.45),wd=vec3(.672,.882,2.10);float l=dot(vP.xz,vec2(1.,0.));
    for(int i=0;i<3;i++){float x=(r-c0[i])/wd[i];if(x>-.12&&x<1.12){
        float bd=min(x,1.-x)*wd[i];chk=smoothstep(-.004,.02+fr,bd);chE=exp(-pow((bd)/.035,2.));
        float front=step(0.,vP.z)*step(abs(vP.x),r*.9);
        float s=vP.x+8.;                                     // 왼쪽 끝에서부터의 길이
        float fill=smoothstep(.03,-.03,(vP.x+5.2)-uN*.44)*step(-5.2,vP.x)*front;
        float row=floor(x*wd[i]*7.),sp=1.9*(.75+.5*h11(row*7.+float(i)*31.));
        float q=(s-uTime*sp)*1.15+h11(row*3.1+float(i)*17.)*9.;float ci=floor(q);
        vec2 f=vec2(fract(q)-.5,fract(x*wd[i]*7.)-.5);
        float on=step(.32,h21(vec2(ci,row+float(i)*50.)));
        float tail=smoothstep(-.5,.32,f.x)*smoothstep(.46,.36,f.x);
        chL=on*tail*exp(-f.y*f.y*26.)*(.05+1.55*fill)*step(.0,vP.z)+.16*fill+.0;
        chL*=chk;}}
    chk*=uCh;chE*=uCh;chL*=uCh;
  }
#endif
  // ---- 빈 창
  float foil=0.,wEdge=0.,wIn=0.;vec2 wuv=vec2(0.);
#ifndef FINE
  if(uWin>.001){
    float a0=atan(vP.z,vP.x)-PI*.5;float st=.60,ci=clamp(floor(a0/st+.5),-1.,1.);float a=a0-ci*st;
    vec2 q=vec2(a*r,r-6.35),hs=vec2(1.62*(r/6.35)*.98,1.25);vec2 d=abs(q)-hs*uWin+.12;float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-.12;
    wuv=vec2((ci+1.+ .5+q.x/hs.x*.5)/3.,q.y/hs.y*.5+.5);
    float m=texture2D(tW,wuv).r;m-=uWinHot*step(abs(ci),.5)*(1.6-length(q)*.35+vn(q*5.)*.8);m=smoothstep(.40,.58,m+(vn(q*26.)-.5)*.20);
    wIn=step(sd,0.);
    if(sd<0.){vec2 off=-V.xz/up0(V)*.16;vec2 o2=vec2(dot(vec3(off.x,0.,off.y),vec3(-rh.z,0.,rh.x))*-1.,dot(off,rh.xz));
      vec2 d2=abs(q+vec2(-o2.x,o2.y))-hs*uWin+.12;float s2=length(max(d2,0.))+min(max(d2.x,d2.y),0.)-.12;
      foil=m;if(m<.5&&s2<0.)discard;
      if(m<.5){float k=clamp(1.-s2/.3,0.,1.);col=GOLD*(.10+.55*pow(vn(vec2(a*40.,3.)),2.))*(.4+.6*k);gl_FragColor=vec4(col+vec3(1.,.8,.5)*exp(-pow(sd/.02,2.))*.8,1.);return;}
    }
    wEdge=exp(-pow(sd/.035,2.))*uWin;lab*=1.-smoothstep(.3,.0,sd);
  }
#endif

  // ---- 멀리서: 홈의 기울기 분포
  float sig=uSig*(1.+nB*.9)*mix(1.,.62,lab)*mix(1.,.5,dead);
  vec3 far=vec3(0.);
#ifdef FINE
  float fg=max(fwidth(vG.x),fwidth(vG.y)*.35),near=(1.-smoothstep(.10,.42,fg))*grv;   // 가까운 결이 다 덮는 자리는 먼 빛을 계산하지 않는다
  if(near<.999)
#endif
  for(int i=0;i<4;i++){
    vec3 Lv=uL[i]-vP;Lv.y*=uSide;vec3 H=normalize(normalize(Lv)+V);
    float Ht=dot(H,th)+jit*.42,Hr=dot(H,rh),Hn=max(H.y,.05),a=Hr/Hn;
    float core=exp(-Ht*Ht/(sig*sig)),halo=exp(-abs(Ht)/(sig*2.6))*.085;
    float land=exp(-a*a*mix(26.,5.,lab)),wall=exp(-pow((abs(a)-.75)/.55,2.));
    float D=mix(.16+land*1.0+wall*.62,.05+land*1.25,max(lab,dead));
    far+=uLc[i]*(core+halo)*D;
  }
  float ringv=1.+(nC*1.1+nB*.7)*grv;
  far=far*GOLD+max(far-.55,0.)*vec3(.30,.42,.40);far*=ringv*(1.-gap*.72);
  // 주변의 어둠이 비친 금
  float fres=pow(1.-up,4.);
  vec3 amb=GOLD*mix(vec3(.050,.034,.030),vec3(.16,.11,.08),fres)*uAmb*(1.+nA*.8+nB*.7*grv+mod1*.5*grv)*(1.-gap*.6);
  amb*=mix(1.,.75,lab);
  // 라벨의 새긴 가는 원
  float fine=0.;{float q=abs(fract(r*4.+.5)-.5)/4.;fine=lab*smoothstep(.012+fr,.004,q)*.0;}
  far*=tone;amb*=mix(1.,tone,.7);
  if(uQt>.001){float qz=(vP.z-.45)/2.1,qx=vP.x;far*=1.-uQt*exp(-qz*qz*qz*qz)*smoothstep(9.2,7.,abs(qx))*mix(.42,.94,smoothstep(.0,3.0,qx));}
  float spot=mix(1.,exp(-dot(vP.xz-uSpot.xy,vP.xz-uSpot.xy)/(uSpot.z*uSpot.z)),uSpot.w);
  far*=uDim*spot;amb*=mix(1.,uDim,.8)*mix(.35,1.,spot);
  col=far*uGain+amb;
#ifndef FINE
  if(uBlk>.001)col+=GOLD*trace*(.10+.9*dot(far,vec3(.33)))*.8;col*=mix(1.,spot,.45*uBlk);
  if(uCh>.001){col*=1.-.90*chk;col+=GOLD*chE*(.25+dot(far,vec3(.6)))*.9*mix(.25,1.,spot);col+=mix(vec3(1.,.46,.10),vec3(1.,.84,.52),clamp(chL,0.,1.))*chL*1.5*mix(1.,spot,.85);}
  if(uFin>.001){                                          // 음표가 선 자리의 그늘
    float st=2.*PI/59.;float fi=floor(mod(ang-uSpin,2.*PI)/st+.5),a=mod(ang-uSpin,2.*PI)-fi*st;vec4 F=uFinA[int(mod(fi,59.))];
    vec2 q=vec2(a*r,r-(7.4+F.y));col*=1.-uFin*.80*exp(-dot(q,q)*16.);
    {float d=length(q);col+=vec3(.80,.03,.06)*uFin*F.x*(exp(-pow((d-.34)/.035,2.))*.9+exp(-d*d*5.)*.35);col+=GOLD*uFin*(1.-F.x)*exp(-pow((d-.20)/.025,2.))*.35;}
    col+=GOLD*F.z*uFin*exp(-dot(q,q)*3.)*1.6;}
  if(uMarks>.001){                                        // 가장자리의 점: 도는 빠르기가 보인다
    float n=180.,q=ang/(2.*PI)*n;vec2 f=vec2((fract(q)-.5)*2.*PI*r/n,r-9.78);float dt=smoothstep(.095,.075,length(f*vec2(1.,1.)));col+=vec3(1.,.84,.5)*dt*uMarks*.9;
    float hv=step(.965,h11(floor(ang/(2.*PI)*60.)+floor(r*2.)*7.));}
  for(int k=0;k<2;k++){vec4 A=k==0?uArcA:uArcB;if(A.w>.001){float a=mod(ang-uSpin-A.y,2.*PI);float w=uCell>0.?.36:.17;float q=abs(r-A.x);float on=smoothstep(w+fr,w,q);float inA=step(a,A.z);
    float bd=uCell>0.?on*step(a,uCell*21.)*.90:0.;
    if(uCell>0.){float cq=fract(a/uCell),cw=fwidth(ang)/uCell;on*=smoothstep(.04,.07+min(cw,.2),cq)*smoothstep(.96,.93-min(cw,.2),cq)*step(a,uCell*(k==0?10.:13.));}float hd=exp(-pow((A.z-a)*r/.5,2.))*inA;
    vec3 cc=k==0?vec3(.80,.055,.10):vec3(1.,.62,.20);col=mix(col,vec3(.012,.006,.006),max(on*.75,bd)*A.w);col+=on*inA*cc*(.85+.25*sin(a*60.-uTime*6.))*A.w;col+=vec3(1.,.8,.5)*hd*on*2.2*A.w;col+=cc*inA*exp(-q*q*16.)*.16*A.w;}}
#endif
  col*=1.-gapR*.55;
  { // 아주 작은 반짝임: 먼 도시의 불빛처럼
    vec2 q=vec2(r*38.,0.);q.y=ang*floor(q.x);vec2 id=floor(vec2(q.x,q.y*.5));float hh=h21(id+7.);
    vec2 f=fract(vec2(q.x,q.y*.5))-.5;float lodk=1.-smoothstep(.28,1.0,fr*38.);
    float gl=step(.955-.07*vn(vec2(r*1.7,ang*3.)),hh)*exp(-dot(f,f)*(22.))*(.5+.5*sin(uTime*(.4+hh*2.)+hh*900.));
    col+=vec3(1.,.72,.34)*gl*grv*lodk*uGlit*(.35+far);
  }
  col+=GOLD*gEdge*(.25+dot(far,vec3(1.1)));
  float edge=smoothstep(.05+fr,.0,abs(r-3.21))+smoothstep(.04+fr,.0,abs(r-3.9))*.6+smoothstep(.035+fr,0.,abs(r-9.64))*.8;
  col*=1.+edge*.9;col+=GOLD*edge*.02*uAmb;{vec3 sd=normalize(vec3(uL[0].x,0.,uL[0].z));float k=pow(max(dot(rh,sd),0.),18.);col+=vec3(1.,.74,.40)*rim*k*uSunK*2.2;}
  col=mix(col,col*vec3(1.05,.92,.80),lab*.5);

#ifdef FINE
  // ---- 가까이서: 협곡
  {
    if(near>.001){
      float g=vG.x+uG0,s=vG.y,gb=g-bend(s),ep=max(.012,fg*.7);gB=mix(1.,smoothstep(1.5,7.,abs(s-uS0)),uCalm);
      float fold=0.,h0=grooveH(g,s),hg=grooveH(g+ep,s)-h0,hs=grooveH(g,s+ep)-h0;
      vec3 N=normalize(rh*(-hg/ep)+vec3(0.,1.,0.)+th*(-hs/ep));
      float gk=1.-smoothstep(.004,.03,fg);float grain=(vn(vec2(g*140.,s*2.2))-.5)*.16*gk+(vn(vec2(g*46.,s*.7))-.5)*(.16+.12*uCalm)*(1.-smoothstep(.01,.08,fg));float pit=(vn(vec2(g*90.,s*50.))-.5)*.07*gk;
      N=normalize(N+rh*grain+th*(grain*.2+pit));
      vec3 R=reflect(-V,N);R=vec3(dot(R,rh),R.y,dot(R,th));
      float dpt=clamp(-h0/1.33,0.,1.);
      float cur=grooveH(g,s+.5)+grooveH(g,s-.5)-2.*h0+(grooveH(g+.10,s)+grooveH(g-.10,s)-2.*h0)*.35;float ao=mix(1.,.34,dpt*dpt)*clamp(1.-cur*1.9,.10,1.35);
      vec3 ev=envm(R),c=ev*GOLD*ao*uNear;
      float f=pow(1.-max(dot(N,V),0.),5.);c+=ev*f*.5*ao*uNear;
      if(uFold>.001){                                       // 주름의 그늘: 밝기 차이를 작게 묶어 벽 전체가 껌벅이지 않는다
        gF=uFold;float f0=grooveH(g,s),fs=(grooveH(g,s+.2)-f0)/.2;gF=0.;
        fold=clamp(-fs*3.2-(f0-h0)*1.2,-1.,1.);}
      // 홈을 달리는 빛
      float ds=uPulse-s;                                  // 빛 머리보다 뒤에 있으면 양수
      float lit=ds>0.?(.10+.55*exp(-ds*.05)):exp(ds*.55);
      float tr=fract((s-uTrain)/62.),trd=(1.-tr)*62.;            // 뒤따라 달리는 빛들: 머리 뒤로 꼬리가 길다
      float tl=exp(-trd*.16)+exp(-tr*62.*.35);lit+=tl*step(0.,ds)*1.0;
      vec3 Lp=normalize(vec3(-(gb-floor(gb+.5)),.35-h0*.4,0.)+vec3(0.,0.,clamp(ds,-3.,3.)*.25));
      vec3 Nl=vec3(dot(N,rh),N.y,dot(N,th));
      float own=exp(-pow(g-uG0,2.)*.05);
      float dif=max(dot(Nl,Lp),0.);
      c+=vec3(1.,.50,.13)*dif*lit*uPulseK*uHead*own*ao;
      c+=vec3(1.,.8,.45)*pow(max(dot(R,normalize(vec3(0.,.25,1.))),0.),24.)*lit*uPulseK*uHead*1.8*own;
      c*=mix(1.,.10+.90*lit,uPulseK);c*=1.;
      float bed=exp(-pow((gb-floor(gb+.5)-.10*wav(floor(gb+.5),s)*(.675+.325*sin(s*.045+floor(gb+.5)*2.1)))/.022,2.));
      c+=vec3(1.,.62,.2)*bed*own*uPulseK*(exp(-max(ds,0.)*.16)*step(0.,ds)*3.4+(.35+tl*7.)*step(0.,ds));
      if(uFold>.001)c*=1.+fold*uFold*min(.8,.03/max(dot(c,vec3(.2126,.7152,.0722)),.001));
      col=mix(col,c,near);
    }
  }
#endif
  // ---- 고리로 퍼지는 빛
  if(uTouch.y>.001){float q=(r-uTouch.x)/uTouch.z;float wv=exp(-q*q)+.35*exp(-max(q,0.)*1.3)*step(0.,q)*0.;col+=(GOLD*1.6+vec3(.5,.5,.35)*wv)*wv*uTouch.y*(1.+(nC*1.6+nB)*grv)*(.35+.65*vn(vec2(ang*5.,r*.6)));}
  // ---- 새김의 색
  if(uE>.001){
    vec2 gdir=eg;                                          // 기울기(모양 안쪽을 향함)
    float gl=length(gdir);
    float bev=smoothstep(.05,.45,gl)*carve*uE;
    vec3 L0=normalize(uL[0]-vP);
    float lamb=dot(normalize(vec3(gdir.x,.35,gdir.y)),L0);
    col*=1.-uEdark*smoothstep(0.,.42,e.b)*carve*uE;        // 글자 둘레는 어둡게 가라앉는다
    col+=GOLD*bev*max(lamb,0.)*.42*(1.-inside);
    float core=smoothstep(.55,1.,e.g),flow=.85+.3*vn(euv*vec2(60.,30.)+uTime*.25);
    vec3 floorC=mix(vec3(1.,.55,.16),vec3(1.,.86,.55),core)*uEglow*lk*(.75+.75*core)*flow;
    vec3 wallC=vec3(1.,.30,.045)*uEglow*mix(.6,1.,min(lk,1.))*.34;
    vec3 t=mix(floorC,wallC,clamp(wallK*1.15,0.,1.));
    t+=vec3(1.,.72,.36)*hot*5.;
    col=mix(col,t,inside*uE);
    col+=GOLD*vec3(1.,.7,.4)*e.b*carve*uE*uEglow*lk*.055*(1.-inside);    // 새어 나온 빛
    float nib=exp(-pow((euv.x-exq)*90.,2.))*step(.002,exq)*step(exq,1.02);
    col+=vec3(1.,.75,.4)*nib*e.b*1.4;
  }
#ifndef FINE
  if(uWin>.001){
    if(foil>.5){                                            // 긁는 금박
      float sh=vn(wuv*vec2(210.,70.))*.5+vn(wuv*vec2(33.,11.)+4.)*.5;float dg=fract((wuv.x*3.*1.4+wuv.y)*9.);
      float b=dot(far,vec3(.33));vec3 c=vec3(1.,.66,.30)*(.13+.30*sh*sh+.05*smoothstep(.42,.5,abs(dg-.5)));float gl=exp(-pow((wuv.x*3.-floor(wuv.x*3.)+wuv.y*.55-.75-.25*sin(uTime*.4+floor(wuv.x*3.)))/.16,2.));c+=vec3(1.,.80,.50)*(gl*.55*(.5+sh)+b*.12);c+=vec3(1.,.8,.5)*step(.985,h21(floor(wuv*vec2(420.,120.))))*.5*(.5+.5*sin(uTime*2.+wuv.x*300.));
      float m=texture2D(tW,wuv).r;c*=.65+.5*smoothstep(.5,.9,m);col=c;}
    col+=vec3(1.,.72,.34)*wEdge*(.30+dot(far,vec3(.5)))*1.1;
  }
#endif
  gl_FragColor=vec4(max(col,0.),1.);
}`;
export const FIN_VERT=`
attribute vec4 qa;                                         // 음의 각, 높이, 틀림, 빛남
attribute vec3 qb;                                         // 기울기, 바깥으로 밀린 거리, 뜬 높이
attribute float part;                                      // 0 대, 1 머리
uniform float uFin,uMir;varying vec3 vN,vV;varying vec2 vQ;varying float vY,vPt,vH;
void main(){
  vec3 p=position,n=normal;float H=max(qa.y*uFin,.001);if(part<.5)p.y*=H;else{p*=mix(.2,1.,clamp(uFin*1.4,0.,1.));p.y+=H;}
  vPt=part;
  float c=cos(qb.x),s=sin(qb.x);p.yz=mat2(c,s,-s,c)*p.yz;n.yz=mat2(c,s,-s,c)*n.yz;
  p.x+=7.4+qb.y;p.y+=qb.z*uFin;vY=p.y;vH=H;p.y*=uMir;n.y*=uMir;
  float a=qa.x,ca=cos(a),sa=sin(a);mat3 R=mat3(ca,0.,sa,0.,1.,0.,-sa,0.,ca);
  p=R*p;n=R*n;vN=n;vQ=qa.zw;vec4 m=modelViewMatrix*vec4(p,1.);vV=-m.xyz*mat3(viewMatrix);gl_Position=projectionMatrix*m;
}`;
export const FIN_FRAG=`
${COMMON}
uniform float uFin,uMir;uniform vec3 uL[4],uLc[4];varying vec3 vN,vV;varying vec2 vQ;varying float vY,vPt,vH;
void main(){
  vec3 N=normalize(vN),V=normalize(vV);vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);
  vec3 F0=mix(GOLD,vec3(.86,.035,.075),vQ.x);
  vec3 c=vec3(0.);
  // 위는 검은 우주와 몇 줄의 빛, 아래는 금 원반
  float a=atan(R.z,R.x);
  c+=vec3(.05,.035,.03)*(1.+R.y);
  c+=GOLD*(.10+.55*pow(.5+.5*sin(a*2.+R.y*3.),3.))*smoothstep(.12,-.25,R.y)*(.35+.65*smoothstep(-1.,-.1,R.y));
  c+=vec3(1.,.9,.7)*exp(-pow((R.y-.06)/.035,2.))*.35;
  for(int i=0;i<4;i++){vec3 L=normalize(uL[i]);float q=max(dot(R,L),0.);c+=uLc[i]*(pow(q,220.)*16.+pow(q,22.)*1.3+pow(q,4.)*.14);}
  vec3 F=F0+(1.-F0)*pow(1.-nv,5.);
  c*=F;c+=F0*(.020+.05*vQ.x);
  if(vPt<.5){c*=.55+.45*smoothstep(0.,1.,vY);}
  c+=mix(vec3(1.,.70,.30),vec3(1.,.22,.18),vQ.x)*vQ.y*(.5+2.6*pow(1.-nv,1.6))*(vPt>.5?1.:.4);
  if(uMir<0.)c*=.30*exp(-vY*1.1);
  gl_FragColor=vec4(c,1.);
}`;
export const RING_FRAG=`
uniform float uK,uH,uSig,uTime,uSq,uAll;uniform vec2 uDir;varying vec2 v;
void main(){
  vec2 av=abs(v);float r=mix(length(v),max(max(av.x,av.y),(av.x+av.y)*.535),uSq),n=r/uH,fw=max(fwidth(n),1e-5);float id=floor(n+.5),q=abs(n-id)/fw;
  if(id<.5||id>24.5)discard;
  float six=step(mod(id+.5,6.),1.);float day=step(23.5,id);
  float ln=smoothstep(1.35,.35,q);
  float near=exp(-pow((n-uSig*24.)*1.1,2.));
  float dirK=pow(max(dot(normalize(v),uDir)*.5+.5,0.),26.);
  vec3 c=vec3(1.,.66,.26)*ln*(.030+.05*six+.30*day)*(.55+.45*dirK)*uAll;
  c+=vec3(1.,.72,.34)*ln*near*(.10+.9*dirK)*.8;
  float fr=(n-uSig*24.)/fw;c+=vec3(1.,.86,.56)*exp(-fr*fr*.6)*(.12+1.7*dirK);
  c+=vec3(1.,.55,.18)*exp(-max(uSig*24.-n,0.)*1.5)*step(n,uSig*24.)*dirK*.05;
  gl_FragColor=vec4(c*uK,1.);
}`;


export const ROPE_VERT = `
${COMMON}
uniform vec3 uA,uB; uniform float uSag,uRad,uW1,uW2,uPl,uPx; uniform vec2 uSway;
varying vec3 vN,vQ; varying vec2 vS;
vec3 ctr(float s){
  float q=4.*s*(1.-s);
  vec3 c=mix(uA,uB,s);c.y-=uSag*(q*.86+.14*q*q);
  c.y+=uW1*sin(PI*s)+uW2*sin(2.*PI*s);
  float w=s-uPx;c.y+=uPl*(w<0.?smoothstep(0.,1.,s/max(uPx,.001)):smoothstep(0.,1.,(1.-s)/max(1.-uPx,.001)));
  c.x+=uSway.x*q;c.z+=uSway.y*q;return c;}
void main(){
  float s=position.x,a=position.y;
  vec3 c=ctr(s),t=normalize(ctr(s+.004)-ctr(s-.004));
  vec3 b=normalize(cross(t,vec3(0.,0.,1.))),n=cross(b,t);
  vec3 d=b*cos(a)+n*sin(a);
  float L=length(uB-uA);
  float fold=vn(vec2(s*L*7.,a*1.1))*.6+vn(vec2(s*L*19.+3.,a*2.))*.4;
  float rr=uRad*(.93+.13*fold);
  vN=d;vS=vec2(s*L,a);vQ=c+d*rr;
  gl_Position=vec4(vQ.x*2.475/1.7777,vQ.y*2.475,vQ.z*(.94)+0.,-vQ.z);gl_Position.z=-vQ.z*(-.999+.0006*(-vQ.z));
}`;
export const ROPE_FRAG = `
${COMMON}
varying vec3 vN,vQ; varying vec2 vS; uniform float uRk,uRad; uniform vec3 uRl; uniform float uFuzz;
void main(){
  vec2 q=vec2(vS.x/uRad,vS.y);
  float fold=vn(vec2(q.x*.62,q.y*1.1))*.6+vn(vec2(q.x*1.7+3.,q.y*2.))*.4;
  float f1=vn(vec2(q.x*.62+.06,q.y*1.1))*.6+vn(vec2(q.x*1.7+3.16,q.y*2.))*.4-fold;
  float pile=vn(vec2(q.x*30.+q.y*6.,q.y*22.))*.55+vn(vec2(q.x*80.,q.y*56.))*.45;pile=smoothstep(.12,.88,pile);
  vec3 N=normalize(vN+vec3(-f1*3.2,0.,0.)+(pile-.5)*.30);
  vec3 V=normalize(-vQ);float nv=clamp(dot(N,V),0.,1.);
  float sheen=pow(1.-nv,2.1);
  vec3 L1=normalize(uRl),L2=normalize(vec3(-.35,.9,.42));
  float d1=max(dot(N,L1),0.),d2=max(dot(N,L2)*.7+.3,0.);
  vec3 base=vec3(.40,.0052,.018);
  float cre=smoothstep(.62,.30,fold);
  vec3 c=base*(.035+.50*d2*(.30+.70*sheen))*(.45+1.0*fold);
  c+=vec3(1.,.060,.095)*sheen*(.05+.70*d2)*(.35+1.1*pile)*(1.-.55*cre);
  c+=vec3(1.,.42,.14)*pow(d1,2.)*(.05+sheen)*1.15*(.35+1.1*pile);
  float low=max(dot(N,normalize(vec3(.1,-.8,-.25))),0.);c+=vec3(1.,.33,.07)*pow(low,1.6)*sheen*.75*(.4+.9*pile);
  gl_FragColor=vec4(c*uRk,1.);
}`;
