/* Where bird i is, for two neighbouring scenes (SA, SB; 0 = the opening) and every time. d, e: its two numbers-of-the-layout; r: its four random numbers.
 * One program per pair: a program with all ten scenes in it took Windows seconds to translate. iW: 1 = from SA to SB, -1 = back, 0 = SB alone. */
export const PLACE = (SA, SB) => `
#define SA ${SA}
#define SB ${SB}
#define HAS(n) (SA==n||SB==n)
precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
uniform sampler2D tR,dA,eA,dB,eB;uniform int iW;uniform float uT,ut,uIn;uniform vec4 uW,uSweep,uC,uAx,uArc,uNo,uHawk,u1,u2,u3,u4,u5,uLx,uLt,uGx,uHk;uniform float uPuff,uF;uniform mat4 uVP;uniform vec4 uK[12];uniform int uKn;uniform vec4 uKw;uniform vec3 uCR,uCU;uniform vec4 uHo;uniform vec4 uCt[6];uniform vec3 uEye,uRay;
const float PI=3.14159265,TAU=6.2831853;
struct Bird{vec3 p;float s;vec3 h;float amp;vec3 up;float fold;float tint;float still;float pose;};
float sat(float x){return clamp(x,0.,1.);}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
float ss(float u){u=sat(u);return u*u*u*(u*(u*6.-15.)+10.);}
vec3 rotA(vec3 p,vec3 a,float g){return p*cos(g)+cross(a,p)*sin(g)+a*dot(a,p)*(1.-cos(g));}
vec3 toEye(vec3 p){return normalize(uEye-p);}
/** the coherent wind: neighbours feel the same push */
vec3 wind(vec3 p,float t){return vec3(sin(p.y*1.7+t*1.1)+.5*sin(p.z*2.9-t*1.7+1.),sin(p.x*1.3-t*.9+2.)+.5*sin(p.z*2.3+t*1.3),sin(p.x*1.9+t*1.2+4.)+.5*sin(p.y*2.7-t*1.5))*.66;}

/* the opening, in the space of the camera that looks at "넓게": X right, Y up, Z towards us */
vec3 fromCam(vec3 q){return vec3(-q.z,q.y,q.x);}
vec3 murmur(vec4 r,float t,float big){
  float c=r.x*2.-1.,a=r.y*TAU,rad=pow(r.z,.37); vec3 q=vec3(c,sqrt(1.-c*c)*vec2(cos(a),sin(a)))*rad;
  q.x+=.13*sin(q.x*7.5-t*5.2+q.y*2.)+.05*sin(q.x*17.-t*8.);
  float wx=1.+.12*sin(t*1.7); vec3 p=vec3(q.x*690.*wx,q.y*(175.+95.*sin(q.x*3.1+t*2.1)),q.z*(300.+110.*sin(q.x*2.3-t*1.5)));
  float tw=q.x*2.7+t*2.1; p.yz=mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*p.yz;
  p.y+=150.*sin(q.x*2.7-t*2.3)*(1.-.3*abs(q.x)); p.z+=170.*cos(q.x*2.1-t*1.9);
  float ro=-.32+.4*sin(t*1.25); p.xy=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*p.xy;
  return p*big+vec3(70.*sin(t*1.4),205.,-60.);
}
Bird opening(vec4 d,vec4 e,vec4 r,vec4 r2,float t,bool hero){
  Bird b; float tau=1.05+pow(r2.x,1.1)*.82; if(hero)tau=1.12+r2.x*.7;
  float a=r2.y*TAU,rh=hero?(80.+240.*sqrt(r2.z)):(45.+640.*pow(r2.z,.6)); float k=max(t-tau,0.);
  float go=(hero?3400.:2500.+900.*r2.w)*(1.-exp(-k*1.25))/1.0; float z=1560.-go;
  float fl=1.+.35*sin(k*3.+r.x*3.); vec3 q=vec3(cos(a)*rh*1.35*fl,sin(a)*rh*fl+40.,z); q+=60.*wind(q*.004,t)*sat(k*2.);
  float u=ss((t-tau-.2-.2*r.w)/1.15); vec3 m=murmur(r,t,1.); vec3 p=mix(q,m,u);
  b.p=fromCam(p); b.s=(hero?34.:mix(13.,30.,r2.w*r2.w))*(t<tau?0.:1.); b.s=mix(b.s,hero?13.:mix(6.,10.,r2.w),u);
  b.h=fromCam(mix(vec3(cos(a),sin(a)+.25,-.75),vec3(.9,.1,-.35),u)); float fw=sin(r.x*8.-t*4.6+r.y*2.)+.45*(r2.y-.5); fw=mix(r2.w>.93?1.:0.,fw,u);
  b.up=normalize(mix(vec3(0.,1.,0.),toEye(b.p)*(fw>.72?-1.:1.),.8)); b.amp=.7; b.fold=0.; b.tint=0.; b.still=.75*(1.-u); b.pose=0.; return b;
}

/* 2: the ribbon. Its control points are screen x, screen y, depth, twist */
vec4 cat(vec4 a,vec4 b,vec4 c,vec4 d,float u){return .5*((2.*b)+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);}
vec4 ribbonS(float s){float q=clamp(s,0.,1.)*5.;int i=int(min(floor(q),4.));return cat(uCt[max(i-1,0)],uCt[i],uCt[i+1],uCt[min(i+2,5)],q-float(i));}
vec3 unproj(vec4 c){float d=exp(c.z);return vec3(c.x*d/1250.,c.y*d/1250.,1250.-d);}
vec3 eight(float th,float w,float w2){ // the race track: a figure 8 that leans back
  float c=cos(th),k=1.-.04*c; vec2 q=vec2(200.*sin(2.*th)*k,470.*c),d=normalize(vec2(400.*cos(2.*th)*k,-470.*sin(th))); q+=vec2(-d.y,d.x)*w; float a=.8,z=-q.y*sin(a)*1.25; return vec3(196.*(1250.-z)/1250.+q.x,366.+q.y*cos(a),z+w2);
}
const float WR=520.,WC=22.,WN=92.; // the well: radius, cells round, rows
Bird place(int s,vec4 d,vec4 e,vec4 r,vec4 r2,float T,bool hero){
  Bird b; b.p=d.xyz; b.s=e.x; b.h=vec3(.8,.1,.5); b.amp=.6; b.up=vec3(0.,1.,0.); b.fold=0.; b.tint=0.; b.still=0.; b.pose=0.;
#if HAS(0)
  if(s==0) return opening(d,e,r,r2,uIn-(uT-T),hero);
#endif
#if HAS(1)
  if(s==1){
    float ph=r.x*TAU;
    if(d.w<.5){ // a bird of the word: it hangs in its place and beats its wings
      b.p+=e.y*vec3(sin(T*1.3+ph),sin(T*1.7+ph*2.3),sin(T*1.1+ph*3.1));
      float wv=sin(b.p.x*.0052+b.p.z*.0045+b.p.y*.006-T*1.15)+.55*(r.y-.5); b.tint=0.;
      b.h=normalize(vec3(.72,.28+.5*(r.z-.5),.72)+.55*vec3(r2.x-.5,r2.y-.5,r2.z-.5));
      b.up=normalize(mix(vec3(0.,1.,0.),toEye(b.p)*(wv>.86?-1.:1.),.62+.2*r.w)); b.amp=.62+.3*r.z;
    } else if(d.w<1.5){ // it falls from the foot of a stroke: depth
      float v=150.+60.*r.y,H=e.y,q=mod(T*v+r.z*H,H); float n=q/H; b.p.y=d.y-q; float w=n*n; b.p.x+=(26.*w)*sin(T*.7+q*.009)+34.*w*(r2.x-.5)*2.; b.p.z+=(26.*w)*cos(T*.6+q*.01)+34.*w*(r2.y-.5)*2.;
      b.s*=sm(0.,.05,n)*sm(1.,.8,n)*u1.x; b.fold=.35+.35*sin(ph+T*2.); b.h=normalize(vec3(.3*sin(ph),-1.,.3*cos(ph))); b.up=normalize(toEye(b.p)*(r.w>.8?-1.:1.)+vec3(.3*sin(ph*3.),.1,0.)); b.amp=.3; b.still=1.;
    } else { // far away, or close to the lens
      b.p+=e.y*vec3(sin(T*.31+ph),.5*sin(T*.43+ph*2.),cos(T*.29+ph)); b.h=normalize(vec3(cos(T*.31+ph),.12,.6)); b.up=normalize(mix(vec3(0.,1.,0.),toEye(b.p),.55)); b.amp=.7;
    }
    return b;
  }
#endif
  float ph=r.x*TAU;
#if HAS(2)
  if(s==2){
    if(d.w>.5){ b.p+=e.y*vec3(sin(T*.31+ph),.5*sin(T*.43+ph*2.),cos(T*.29+ph)); b.h=normalize(vec3(.9,.05,-.4)); b.up=normalize(vec3(0.,1.,0.)+toEye(b.p)*.8); return b; }
    float q=fract(d.x+T*(hero?.05:.042)); q=q-.016*sin(q*TAU*4.-3.52); vec4 k=ribbonS(q),k2=ribbonS(q+.012); vec3 p=unproj(k),tg=normalize(unproj(k2)-p+1e-4); float dep=exp(k.z);
    float tw=k.w+.1*sin(q*9.-T*.7); vec3 sd=normalize(cross(tg,vec3(0.,1.,0.))),nu=cross(sd,tg); vec3 W=sd*cos(tw)+nu*sin(tw),Nn=cross(W,tg);
    float wid=(hero?90.:120.)*(.55+.45*cos(q*TAU*4.-3.52))+40.+dep*.05; b.p=p+W*(d.y)*wid+Nn*(d.z*22.+14.*sin(d.y*5.+q*30.-T*2.)); b.p+=vec3(sin(T+ph),cos(T*1.3+ph),0.)*3.;
    b.h=tg; b.up=normalize(Nn*(dot(Nn,vec3(0.,1.,0.))<0.?1.:1.)+.25*toEye(b.p)); b.s=e.x*(1.+q*2.4)*sm(0.,.03,q)*sm(1.,.95,q); b.amp=.6;
    float w=q-u2.x; float wv=exp(-w*w*(w<0.?260.:1500.))*u2.y; if(wv>.3+.35*r2.x)b.up=-b.up; b.s*=1.+.35*wv; return b;
  }
#endif
#if HAS(3)
  if(s==3){
    if(d.w>2.5){ b.p+=e.y*vec3(sin(T*.31+ph),.5*sin(T*.43+ph*2.),cos(T*.29+ph)); b.h=normalize(vec3(.9,.05,-.4)); b.up=normalize(vec3(0.,1.,0.)+toEye(b.p)*.8); return b; }
    float th,w=d.y; if(d.w<.5){ th=d.x+T*.02; b.amp=.5; w+=2.*sin(T*1.4+ph); } else { float lead=d.w<1.5?u3.x:u3.y,tail=d.x*(d.w<1.5?.5:1.15*u3.z); th=(lead*TAU)-tail; w*=d.w<1.5?mix(1.,.55,d.x)*sm(-.05,.1,d.x):mix(.6,1.25,d.x)*sm(-.035,.06,d.x); w+=(3.+7.*d.x)*sin(th*7.-T*7.+ph*.4)*(d.w<1.5?.2:1.); b.amp=d.w<1.5?.5:.95; b.tint=d.w<1.5?0.:.92; }
    b.p=eight(th,w,d.z); vec3 t2=eight(th+.02,w,d.z)-b.p; b.h=normalize(t2); vec3 fc=normalize(vec3(0.,sin(.8)*1.1,cos(.8))); b.up=normalize(mix(fc,toEye(b.p),.35)+.5*(r2.xyz-.5)); b.still=1.; return b;
  }
#endif
#if HAS(4)
  if(s==4){
    if(d.w>.5){ b.pose=.5*sin(ph); b.amp=0.; b.h=normalize(vec3(1.,.1,.2)); b.up=normalize(vec3(0.,1.,.3)); b.still=1.; return b; }
    float lag=r2.w*.9+sat(-d.x/900.)*.7,w=ss((T-u4.z-lag)/1.5),a=u4.x,c2=u4.y; vec4 gx=uGx; // gate places
    #define GX(q) (q<.5?gx.x:q<1.5?gx.y:q<2.5?gx.z:gx.w)
    #define PX(q) (q<3.5?d.x*mix(1.,.86,q*.25)+GX(q):gx.w+34.+980.*pow(r.x,.66)) // behind a gate; or past the last one, in the open
    float mv=(u4.x==u4.y)?0.:16.*w*w*(1.-w)*(1.-w); if(u4.y<u4.x)w=ss((T-u4.z)/1.6);
    b.p.x=mix(PX(a),PX(c2),w); float open=mix(step(3.5,a),step(3.5,c2),w); b.p.y+=mv*24.*sin(ph+d.x*.01); b.p.z+=mv*50.*cos(ph*2.);
    { float f=sat((b.p.x-gx.w-60.)/950.); b.p.y=40.+(b.p.y-40.)*(1.+.95*f*f)+150.*f*f*f; } // past the last line they rise
    float bk=exp(d.x/46.)*(1.-open); b.h=normalize(vec3(1.-.3*bk,.22*sin(d.y*.013+d.x*.006)+.55*bk*(r.z-.35),.3*sin(d.y*.01+2.)+.5*bk*(r2.z-.5))); b.up=normalize(mix(vec3(0.,1.,0.),toEye(b.p),.55)+.5*(r2.xyz-.5)); b.up=normalize(mix(b.up,b.h*-.2+vec3(-.35,1.,0.),bk*.5));
    b.p+=open*(9.*wind(b.p*.012,T)+vec3(0.,5.*sin(T*1.6+ph),0.)); b.pose=mix(-.75,.95,r2.x)*(1.-max(mv,open)); b.amp=max(mv*.9,open*.8); b.still=1.-mv; b.tint=(r2.y>.985)?.9:0.; return b;
  }
#endif
#if HAS(5)
  if(s==5){
    float P=TAU*WR/WC/1.7320508*1.5,L=P*WN,sc=T*34.; float y0=e.y*P-sc,lap=floor(y0/L); float dy=y0-lap*L; float rowAbs=e.y-lap*WN; // the cells come up out of the dark
    float a=d.x,oy=d.y,rr=WR+d.z; float me=0.; { float per=floor((T+4.)/9.),x=T+4.-per*9.,row=floor((per*9.+.5)*34./P)+10.,col=floor(fract(sin(per*12.9898)*43758.5)*WC); if(abs(rowAbs-row)<.5&&abs(e.z-col)<.5)me=sm(.6,1.6,x)*sm(8.6,7.4,x); }
    if(abs(rowAbs-u5.y)<.5&&abs(e.z-u5.x)<.5)me=max(me,sm(0.,.7,T-u5.z)*sm(11.,9.,T-u5.z));
    float ang=a+T*.012; float yy=-dy-oy+260.; vec3 out_=vec3(cos(ang),0.,sin(ang)); b.p=out_*rr+vec3(0.,yy,0.);
    vec3 tan_=vec3(-sin(ang),0.,cos(ang)); 
    if(d.w>.5){ b.p-=out_*(10.+6.*sin(T*1.3+ph)); b.h=normalize(tan_*(r2.x>.5?1.:-1.)*.9+vec3(0.,.55*(r.y-.3),0.)); b.up=normalize(-out_+vec3(0.,.35,0.)); b.amp=.55+.3*r.z; b.p-=out_*me*(170.+30.*sin(T*2.))-vec3(0.,40.*me,0.); b.tint=me; b.s*=1.+.7*me; }
    else { vec3 sc2=(r2.xyz-.5); b.p+=me*(sc2*150.-out_*70.*r.y+vec3(0.,30.,0.)); b.h=normalize(tan_*cos(e.w)+vec3(0.,sin(e.w),0.)); b.up=normalize(-out_+.3*sc2); b.amp=.22+.5*me; b.tint=me*.85; }
    b.s*=sm(0.,60.,dy); b.still=1.; return b;
  }
#endif
#if HAS(6)
  if(s==6){
    vec3 q=d.xyz; float tw=T*.16+q.z*.0012; float rad=length(q.xy); q.xy=mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*q.xy; float az=atan(q.y,q.x);
    q.xy*=1.+.13*sin(az*2.+T*.5)+.09*sin(az*3.-T*.7)+.05*sin(rad*.03-T*2.2); q.z+=60.*sin(az*2.-T*.9)+40.*sin(rad*.02-T*1.7);
    vec3 cc=vec3(232.,258.,-120.); float hz=(1250.-(q.z+cc.z))/max(1250.-uHk.z,160.); vec3 hk=vec3(uHk.xy*hz,uHk.z)-cc; vec2 o=q.xy-hk.xy; float dd=length(o)+1e-3; float dz=q.z-hk.z; dz/=dz>0.?1150.:430.; float g=exp(-dz*dz)*uHk.w; g=g*sm(.03,.16,g); float R=205.;
    { float hh=(1250.-(q.z+cc.z))/1370.; vec2 ho=uHo.xy*hh-cc.xy; float big=uHo.z; float a2=big*(1.-g); hk.xy=mix(hk.xy,ho,a2/(a2+g+1e-3)); g=max(g,big); o=q.xy-hk.xy; dd=length(o)+1e-3; } // the hole it tore stays open for a while
    float nd=mix(dd,sqrt(dd*dd+R*R)*(1.+.12*exp(-pow((dd-40.)/120.,2.))),g); q.xy=hk.xy+o/dd*nd; q.z+=g*90.*exp(-dd/160.)*(r.y-.2);
    b.p=cc+q; b.h=normalize(vec3(-sin(az)+.3*cos(az)*g,cos(az)+.3*sin(az)*g,.25*sin(rad*.02))); float fl=sin(rad*.018-T*1.6+az)+.5*(r2.x-.5); b.up=normalize(mix(vec3(0.,1.,.2),toEye(b.p)*(fl>.95?-1.:1.),.75)); b.amp=.75; b.tint=0.; b.still=.6; return b;
  }
#endif
#if HAS(7)
  if(s==7){
    if(d.w<.5){ float bt=T+r.x*9.; b.fold=1.; b.amp=0.; b.h=normalize(vec3(e.y*.8,.56+.03*sin(bt),.42)); b.up=normalize(vec3(-e.y*.56,.83,0.)); b.still=1.; b.p.y+=.4*sin(bt*2.1); return b; }
    if(d.w<1.5){ float on=sm(0.,.03,u2.z-e.z); float k=e.z*TAU; b.s*=mix(.36,1.,on); b.h=normalize(vec3(cos(k),-sin(k),.25)); b.up=normalize(toEye(b.p)+vec3(0.,.2,0.)); b.amp=.5; b.p+=vec3(sin(T*1.7+ph),cos(T*1.4+ph),0.)*1.6; b.still=1.; return b; }
    b.p+=e.y*vec3(sin(T*.13+ph),.3*sin(T*.21+ph*2.+d.x*.0005),0.); b.p.y+=260.*sin(d.x*.0007+T*.12); b.h=normalize(vec3(.9,.05,-.4)); b.up=normalize(vec3(0.,1.,0.)+toEye(b.p)*.8); return b;
  }
#endif
#if HAS(8)
  if(s==8){
    if(d.w<.5){ b.p+=vec3(sin(T*1.1+ph),sin(T*1.5+ph*2.),sin(T*.9+ph*3.))*2.2; float hz=sin(d.x*.013+T*.5)*.5; b.h=normalize(vec3(e.y,.25+.3*(r.z-.5),.5)); b.up=normalize(mix(vec3(0.,1.,0.),toEye(b.p),.7)+.35*(r2.xyz-.5)); b.amp=.5; b.tint=e.z; return b; }
    if(d.w<1.5){ // through the gap, towards us, and round into the open
      float q=fract(d.x+T*.085); vec4 k0=vec4(-268.,150.,-900.,0.),k1=vec4(-262.,170.,120.,0.),k2=vec4(-230.,120.,720.,0.),k3=vec4(60.,-420.,1220.,0.); float v=1.-q; vec3 c=v*v*v*k0.xyz+3.*v*v*q*k1.xyz+3.*v*q*q*k2.xyz+q*q*q*k3.xyz;
      vec3 tg=normalize(3.*v*v*(k1-k0).xyz+6.*v*q*(k2-k1).xyz+3.*q*q*(k3-k2).xyz); float sp=mix(.16,1.,sm(.3,.62,q)); vec3 sd=normalize(cross(tg,vec3(0.,1.,0.)));
      b.p=c+sd*d.y*sp*46.+vec3(0.,1.,0.)*d.z*mix(150.,60.,sm(.15,.5,q)); b.p+=8.*wind(b.p*.01,T); b.still=.62; b.h=normalize(tg+vec3(.5*sin(ph),.95,0.)); b.up=normalize(vec3(0.,1.,.3)+.9*toEye(b.p)*(sin(q*40.-T*3.+ph*.2)>.6?-1.:1.)); b.amp=.8; b.s*=sm(0.,.05,q)*sm(1.,.9,q); b.tint=.95-.25*sm(.1,.75,q); return b; }
    if(d.w<2.5){ b.p+=vec3(sin(T*1.7+ph),cos(T*1.4+ph),0.)*1.1; b.h=normalize(vec3(.6,.35,.5)); float me=1.-sat(abs(u4.w-e.y)); b.up=normalize(toEye(b.p)*mix(1.,-1.,step(.5,me))+vec3(0.,.3,0.)); b.amp=.55; b.tint=mix(e.z>.5?1.:-.85,e.z>.5?1.:.95,me); return b; }
    b.p+=e.y*vec3(sin(T*.13+ph),.5*sin(T*.2+ph*2.),0.); return b;
  }
#endif
#if HAS(9)
  if(s==9){
    if(d.w<3.5){ int k=int(d.w); float x=k==0?uLx.x:k==1?uLx.y:k==2?uLx.z:uLx.w,at=k==0?uLt.x:k==1?uLt.y:k==2?uLt.z:uLt.w; if(x<-5000.){ b.p=vec3(d.x*40.,900.+d.y,-300.); b.s=0.; return b; }
      float u=ss((T-at-r2.x*.55)/1.1),tp=x<0.?150.:640.,H=tp+92.,q=mod(T*(46.+30.*r.y)+r.z*H,H); float y=tp-q; b.p=vec3(x+d.x*(1.+2.*(1.-u)*9.),y+900.*(1.-u)*(1.-u),d.z); b.s*=sm(0.,.1,u)*sm(0.,60.,q)*sm(H,H-80.,q); b.h=normalize(vec3(.25*sin(ph),-1.,.25*cos(ph))); b.up=normalize(toEye(b.p)*(r.w>.82?-1.:1.)); b.fold=.35+.35*sin(ph+T*2.); b.amp=.3; b.still=1.; return b; }
    b.p+=e.y*vec3(sin(T*.13+ph),.3*sin(T*.21+ph*2.+d.x*.0005),0.); b.p.y+=170.*sin(d.x*.0011+T*.1); b.h=normalize(vec3(.9,.05,-.4)); b.up=normalize(vec3(0.,1.,0.)+toEye(b.p)*.8); return b;
  }
#endif
  return b;
}
Bird path(vec4 a,vec4 ae,vec4 c,vec4 ce,vec4 r,vec4 r2,float T,float t,bool hero){
  Bird B=place(SB,c,ce,r,r2,T,hero); if(iW==0) return B;
  Bird A=place(SA,a,ae,r,r2,T,hero); if(iW<0){ Bird q=A; A=B; B=q; }
  float sw=dot(A.p-uC.xyz,uSweep.xyz)/uSweep.w*.5+.5; float dl=clamp(mix(r2.w,sw,uW.w),0.,1.);
  float u=sat((t-uW.x-dl*uW.z)/(uW.y-uW.z)),e=ss(u),bell=16.*u*u*(1.-u)*(1.-u);
  vec3 p=mix(A.p,B.p,e);
  if(uAx.w!=0.){ vec3 q=p-uC.xyz; q=rotA(q,normalize(uAx.xyz),uAx.w*(fract(uAx.w/TAU+.001)<.01?e:bell*.5))*(1.+uC.w*bell); p=uC.xyz+q; }
  else p+=(p-uC.xyz)*uC.w*bell;
  p+=bell*uArc.xyz*mix(1.,.35+1.3*r.x,uArc.w)+bell*uNo.x*wind(p*uNo.y,T*uNo.z+t*1.4)+bell*uNo.w*(r.xyz-.5);
  Bird b; b.p=p; b.s=mix(A.s,B.s,e)*(1.+uPuff*bell*(.4+r.z)); b.h=mix(A.h,B.h,e)+vec3(1e-4); b.amp=mix(mix(A.amp,B.amp,e),.95,bell); b.up=mix(A.up,B.up,e); 
  float fl=sin(dot(p,vec3(.007,.005,.006))-t*7.); if(fl>.55)b.up=mix(b.up,-toEye(p),bell); else b.up=mix(b.up,toEye(p),bell*.6); b.up=normalize(b.up+vec3(0.,1e-4,2e-4));
  b.fold=mix(A.fold,B.fold,e); b.tint=mix(A.tint,B.tint,e); b.still=mix(A.still,B.still,e); b.pose=mix(A.pose,B.pose,e); return b;
}
vec3 hawk(vec3 p,vec4 r,float T){ // the pointer is a hawk: the birds round its line of sight open and close again
  if(uHawk.x<=.001) return p; vec3 q=p-uEye; float along=max(dot(q,uRay),1.); vec3 o=q-uRay*along; float d=length(o)+1e-3,R=uHawk.y*along/1250.; float g=exp(-d*d/(R*R)*1.1);
  return p+o/d*R*1.05*g*uHawk.x*(.75+.5*r.x)+uRay*R*.9*g*uHawk.x*(r.y-.5);
}
/** the birds leave room for the words: whoever comes near a line of text goes round it (uKw.y = 1: is not there) */
vec3 room(vec3 p,inout float s){
  if(uKw.x<=0.) return p; vec4 c=uVP*vec4(p,1.); if(c.w<30.) return p; vec2 q=c.xy/c.w*vec2(640.,360.),q0=q; float pr=min(s*uF/c.w,90.),keep=1.;
  for(int i=0;i<12;i++){ if(i>=uKn)break; vec2 o=q-uK[i].xy,h=uK[i].zw,a=abs(o)-h; float M=uKw.z+pr*1.3,m0=5.+pr*.8; if(max(a.x,a.y)>M)continue; float d=length(max(a,0.))+min(max(a.x,a.y),0.); if(d>M)continue;
    float In=min(h.x,h.y); if(uKw.y>.5){ keep*=sm(-4.,34.,d); continue; }
    vec2 n=(a.x>0.&&a.y>0.)?normalize(a):(a.x>a.y?vec2(1.,0.):vec2(0.,1.)); n*=vec2(o.x<0.?-1.:1.,o.y<0.?-1.:1.); keep*=sm(-.98*In,-.35*In,d); q+=n*(m0+(d+In)/(M+In)*(M-m0)-d)*uKw.x; }
  s*=mix(1.,keep,uKw.x); vec2 dq=(q-q0)*c.w/uF; return p+uCR*dq.x+uCU*dq.y;
}
void main(){
  ivec2 uv=ivec2(gl_FragCoord.xy); int id=uv.x+uv.y*256; bool hero=id<160; vec4 r=texelFetch(tR,uv,0),r2=texelFetch(tR,ivec2((uv.x+97)%256,(uv.y+31)%256),0);
  vec4 a=texelFetch(dA,uv,0),ae=texelFetch(eA,uv,0),c=texelFetch(dB,uv,0),ce=texelFetch(eB,uv,0);
  const float D=.02; Bird b=path(a,ae,c,ce,r,r2,uT,ut,hero),z=path(a,ae,c,ce,r,r2,uT-D,ut-D,hero);
  b.p=hawk(b.p,r,uT); z.p=hawk(z.p,r,uT); b.p=room(b.p,b.s); { float zs=b.s; z.p=room(z.p,zs); }
  vec3 v=(b.p-z.p)/D; float sp=length(v); float k=sm(25.,190.,sp)*(1.-b.still); vec3 h=normalize(mix(normalize(b.h),v/max(sp,1e-3),k));
  if(abs(dot(h,b.up))>.985) b.up=normalize(b.up+vec3(.21,.13,.32));
  float f=(5.2+3.4*r.y)*(b.s>20.?.55:1.); float ph=r.w*TAU+uT*f*1.0; 
  if(!hero)b.s=min(b.s,distance(uEye,b.p)*.105);
  if(b.s<.05)b.s=0.; 
#if SA==0
  if(uIn>0.&&iW==1&&z.s<.05)b.s=0.;
#endif

  o0=vec4(b.p,b.s); o1=vec4(h,b.pose); o2=vec4(b.up,0.); o3=vec4(ph,b.amp,b.fold,b.tint);
}`;
