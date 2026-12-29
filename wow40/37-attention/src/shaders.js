export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
#define PI 3.14159265
vec4 qmul(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec4 qax(vec3 x,float a){return vec4(x*sin(a*.5),cos(a*.5));}
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 qmix(vec4 a,vec4 b,float u){if(dot(a,b)<0.)b=-b;return normalize(mix(a,b,u));}
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float sm(float u){u=clamp(u,0.,1.);return u*u*(3.-2.*u);}
float smr(float u){u=clamp(u,0.,1.);return u*u*u*(u*(u*6.-15.)+10.);}
float seg(float t,float a,float b){return clamp((t-a)/(b-a),0.,1.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
vec3 sky(vec2 p,float uTime){float h=(p.y+3.6)/7.2;vec3 c=mix(vec3(.36,.78,1.),vec3(.085,.56,.98),smoothstep(0.,1.,h));vec2 q=p*vec2(.3,.62)+vec2(uTime*.012,0.);float wq=vn(q*1.7)*.56+vn(q*3.7+4.)*.22;float n=fbm(q+wq*.55);float m=smoothstep(.5,.74,n);float lit=smoothstep(-.12,.2,n-(vn(q+wq*.4+vec2(-.12,.2))*.5+vn((q+vec2(-.12,.2))*2.05+3.)*.26+.12));vec3 cl=mix(vec3(.74,.9,1.),vec3(1.),lit);return mix(c,cl,m*.94);}
const vec3 LIME=vec3(.824,1.,.2),CORAL=vec3(1.,.361,.314),SKY=vec3(.133,.667,1.),GRAPE=vec3(.557,.18,.863),PAPER=vec3(.949,.941,.925),INKC=vec3(.09,.05,.135);
`;
/* the light is slanted: a point (x, y, z) throws its shadow on the paper at (x + .34 z, y - .5 z) */
export const LIGHT = `uniform vec2 uSL;
#define SL uSL
const vec2 SE=vec2(8.2,5.2);const float ZL=-1.,ZH=8.;`;

export const VERT = /* glsl */`
in vec3 position;
uniform sampler2D uF;uniform int uA,uB,uKey;uniform float uQ,uTime,uT,uSpeed;uniform vec4 uStorm;uniform mat4 uVP;uniform vec3 uCam;uniform vec2 uPtr;uniform vec4 uU3,uU4,uU5,uU6,uU7,uU8;uniform float uFeed,uHero,uSoft,uWave;uniform vec2 uLid;
out vec2 vUv;out vec3 vN;out vec3 vW;flat out float vL;flat out vec4 vS;out vec2 vSky;flat out float vId;flat out vec3 vSub;
struct P{vec3 p;float s;vec4 q;float layer,sat,sky,dl;vec4 m;};
P rd(int f,int i){int c=i%1200,r=i/1200;P a;vec4 x=texelFetch(uF,ivec2(c,(f*4)*3+r),0);a.p=x.xyz;a.s=x.w;a.q=texelFetch(uF,ivec2(c,(f*4+1)*3+r),0);x=texelFetch(uF,ivec2(c,(f*4+2)*3+r),0);a.layer=x.x;a.sat=x.y;a.sky=x.z;a.dl=x.w;a.m=texelFetch(uF,ivec2(c,(f*4+3)*3+r),0);return a;}
const vec3 CUP=vec3(2.75,0.,1.9);
P pose(int s,int i){
  P a=rd(s,i);float fi=float(i),t=uTime;if(a.s<=0.&&s!=7)return a;
  if(s==1){float k=h1(fi);a.p.xy-=uPtr*vec2(.075,-.05)*a.p.z;a.p+=vec3(sin(t*.5+k*40.),cos(t*.43+k*70.),0.)*.012*(1.+a.p.z*1.6);a.q=qmul(qax(normalize(vec3(h1(fi+.3)-.5,h1(fi+.7)-.5,.4)),.055*sin(t*.6+k*60.)),a.q);}
  else if(s==2){vec2 w=vec2(uPtr.x*6.4,-uPtr.y*3.6);float d=length((a.p.xy-w)*vec2(1.,.8)),f=smr(1.-seg(d,.5,2.))*a.m.x;a.q=qmul(a.q,qax(vec3(0,1,0),PI*f));a.p.z+=.55*sin(PI*f)+.1*f;}
  else if(s==3){
    float ph=fract(a.m.x+uU3.x),y=4.9-ph*9.8,wob=sin(t*1.3+fi)*.05;float neck=smoothstep(4.6,1.7,y);float r=mix(2.1,.92,neck);r=mix(r,.8,smoothstep(1.4,-1.7,y));r=mix(r,1.05,smoothstep(-2.,-4.6,y));
    vec3 st=vec3(CUP.x+a.m.y*r+wob,y,CUP.z+a.m.z*min(r,1.1));vec4 sq=qmul(qax(normalize(vec3(h1(fi)-.5,h1(fi+2.)-.5,h1(fi+4.)-.5)),1.15*sin(t*(.7+h1(fi+9.))+uU3.y*3.+fi)),a.q);
    float k=a.m.w;if(uU3.z>0.){if(k>=0.){float lv=floor(k/9.),an=k*2.39996,lr=(1.02+.3*lv/13.)*sqrt(h1(fi+5.)*.9+.1)*.8;vec3 pile=vec3(CUP.x+cos(an)*lr,-1.72+lv*.25,CUP.z+sin(an)*lr);float u=sm((uU3.z-k*.022)/.5);st=mix(st,pile,u);sq=qmix(sq,normalize(qmul(qmul(qax(vec3(0,1,0),(h1(fi+6.)-.5)*1.5),qax(vec3(1,0,0),-.75*h1(fi))),qax(vec3(0,0,1),h1(fi+7.)*6.28))),u);}
      else{float u=sm((uU3.z-.4-h1(fi)*1.6)/.9);st.y=mix(st.y,5.6+h1(fi+3.)*2.,u);if(u>=.999)a.s=0.;}}
    a.p=st;a.q=sq;}
  else if(s==4){if(a.m.w>1.5){a.q=qmul(qax(vec3(0,1,0),uU4.x),a.q);a.layer=uU4.y;a.sat=uU4.z;a.p.y+=.03*sin(t*.9);}}
  else if(s==5){float on=smr(uU5.x-a.m.x);float hop=sin(PI*smr((uU5.x-a.m.x)/26.))*step(a.m.x,uU5.x);
    float pick=step(a.m.x,uU5.y);vec4 up=qmul(qax(vec3(1,0,0),1.12+.05*sin(t*1.1+fi*.7)),vec4(0,0,0,1));a.q=qmix(a.q,up,on);a.s*=mix(1.,mix(1.5,1.,mod(a.m.x,20.)/19.),on);a.p.y+=on*(mod(floor(a.m.x/20.),2.)-.5)*.13;a.p.x+=on*.1;a.p.z+=on*(a.s*.8+uWave*mix(1.,.15,mod(a.m.x,20.)/19.)*pow(.5+.5*sin(t*2.-a.m.x*.05),3.))+hop*.25;a.sat=mix(.12,1.,on);}
  else if(s==6){vec3 b=a.m.xyz;float w=uU6.y;a.p=mix(a.p,b,w);if(w>0.){float lo=(floor(a.m.w)/100.-.5)*2.*PI,la=fract(a.m.w)/.99*PI;vec3 nb=vec3(cos(lo)*sin(la),cos(la),sin(lo)*sin(la)),na=qrot(a.q,vec3(0,0,1));vec3 cr=cross(na,nb);float dt=dot(na,nb);vec4 dq=normalize(vec4(cr,1.+dt+1e-4));a.q=qmix(a.q,qmul(dq,a.q),w);}
    vec4 r=qmul(qax(vec3(1,0,0),uU6.z),qax(vec3(0,1,0),uU6.x));a.p=qrot(r,a.p);a.q=qmul(r,a.q);a.p+=vec3(BX,BY,2.1);a.dl=a.dl;}
  else if(s==7){if(a.m.w>.5){float u=clamp(uU7.x*1.55-(a.m.w-1.)*1.1,0.,1.),g=u*u;vec3 f=a.p;a.p=vec3(mix(a.m.x,f.x,sm(u)),mix(a.m.y,f.y,g),mix(a.m.z,f.z,u)+.9*sin(PI*u));a.q=qmix(vec4(0,0,0,1),a.q,sm(u));a.sat=mix(.62,0.,sm(u*2.));}}
  else if(s==8){if(a.m.x>.5){float u=smr(uU8.x*1.9-a.dl*.9);a.q=qmul(a.q,qax(vec3(0,1,0),PI*(1.-u)));a.p.z+=.5*sin(PI*u);}}
  return a;}
P mixP(P a,P b,float u){P r;r.p=mix(a.p,b.p,u);r.s=mix(a.s,b.s,u);r.q=qmix(a.q,b.q,u);r.layer=a.layer;r.sat=mix(a.sat,b.sat,u);r.sky=b.sky>.5||a.sky>.5?1.:mix(a.sky,b.sky,u);r.dl=b.dl;r.m=b.m;return r;}
vec3 sub=vec3(.5,.5,1.);
P travel(int i){
  P a=pose(uA,i);if(uKey==0)return a;P b=pose(uB,i),r;float fi=float(i),k1=h1(fi+.11),k2=h1(fi+.37),k3=h1(fi+.73),q=uQ;bool ea=a.s<=.0001,eb=b.s<=.0001;if(ea&&eb){r=a;r.s=0.;return r;}
  if(uKey==1){float u=smr((q*1.32-k1*.24)/.56);
    if(eb){r=a;vec2 d=normalize(a.p.xy+vec2(.001));float e=seg(q,k1*.12,.5+k1*.12);r.p.xy+=d*7.*e*e;r.p.z+=4.5*e*e;r.q=qmul(qax(vec3(d.y,-d.x,.3),e*2.4),a.q);r.s=e>=1.?0.:a.s;return r;}
    vec4 bf=qmul(b.q,qax(vec3(0,1,0),PI));P bb=b;bb.q=bf;r=mixP(a,bb,u);float an=(1.-u)*u*2.2;r.p.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*r.p.xy;r.p.z+=sin(PI*u)*1.3*(.4+k2);
    float f=smr((q-.42-b.dl*.28)/.2);r.q=qmul(r.q,qax(vec3(0,1,0),PI*f));r.p.z+=.75*sin(PI*f);return r;}
  if(uKey==2){ // the wall lets go and pours into the glass
    if(eb){float e=seg(q,.03+k1*.2,.62+k1*.2);r=a;r.p+=vec3(0.,-9.*e*e,1.6*e);r.q=qmul(qax(vec3(1,k2-.5,0),e*4.),a.q);r.s=e>=1.?0.:a.s;return r;}
    if(ea){float e=seg(q,.42+k1*.2,.8+k1*.2);r=b;r.p.y+=9.*(1.-e)*(1.-e);r.s=e<=0.?0.:b.s;return r;}
    float d0=clamp((a.p.y+4.)/8.,0.,1.)*.1+(1.-clamp((a.p.x+6.8)/13.6,0.,1.))*.2+k1*.06,u=smr((q-d0*.9)/.64);vec3 c=vec3(CUP.x+(k2-.5)*1.4,4.6,2.6);vec3 c0=mix(vec3(-3.4,.4,3.2),c,clamp((a.p.x+6.8)/13.6,0.,1.));vec3 m1=mix(a.p,c0,u),m2=mix(c,b.p,u);r=mixP(a,b,u);r.p=mix(m1,m2,u);r.p.z+=sin(PI*u)*1.2;r.q=qmul(qax(normalize(vec3(k1-.5,k2-.5,k3-.5)),sin(PI*u)*2.6),r.q);r.s=mix(a.s,b.s,sm(u*1.6));return r;}
  if(uKey==3){if(eb){float e=seg(q,k1*.22,.6+k1*.22);r=a;r.p+=vec3((k2-.5)*2.*e,-10.*e*e,1.5*e);r.s=e>=1.?0.:a.s;return r;}
    float u=sm(q*1.12);r=mixP(a,b,u);r.q=qmix(a.q,b.q,sm(u*4.));vec3 cp=vec3(-6.4,1.9,4.6);r.p=mix(mix(a.p,cp,u),mix(cp,b.p,u),u);r.q=qmul(qax(normalize(vec3(.15,-1,-.25)),.75*sin(PI*u)),r.q);r.layer=b.layer;return r;}
  if(uKey==4){float fall=q/.46,G=3.95;
    if(!ea){r=a;float e=clamp(fall,0.,1.),g=e*e*(1.+.0*e);vec4 lie=vec4(0,0,0,1);r.p=mix(a.p,vec3(1.2,.2,.03),smr(e));r.p.z=mix(a.p.z,.03,g)+sin(g*PI)*1.4;r.q=qmix(a.q,lie,smr(e));r.sat=a.sat;r.s=e>=1.?0.:G;return r;}
    if(fall<1.){r=b;r.s=0.;return r;}float u=smr((q-.46)/.36-b.dl*.5);vec3 l=vec3(1.2+b.m.y*G,.2+b.m.z*G*16./9.,.03);float s0=G/38.;r=b;vec4 ba=vec4(0,0,0,1);r.p=mix(l,b.p,u);float hop=sin(PI*u);r.p.z=mix(l.z,b.p.z,smoothstep(.6,1.,u))+hop*(.5+.9*k1);r.s=mix(s0,b.s,u);r.q=qmul(qax(normalize(vec3(.4,1.,.1)),hop*hop*PI*2.*step(.5,k2)),qmix(ba,b.q,smoothstep(.7,1.,u)));r.sat=b.sat;if(u<.5){sub=vec3(b.m.y+.5,b.m.z+.5,1./38.);r.layer=uU4.y;r.sat=1.;}return r;}
  if(uKey==5){float d=clamp(length(a.p.xy*vec2(.8,1.))/6.,0.,1.),u=smr((q*1.4-d*.34-k1*.06)/1.);r=mixP(a,b,u);r.p.z+=sin(PI*u)*(1.6+1.2*d);float an=u*(1.-u)*2.4*(1.-d);r.p.xy=mat2(cos(an),-sin(an),sin(an),cos(an))*(r.p.xy);r.q=qmul(qax(normalize(vec3(k1-.5,1.,k3-.5)),sin(PI*u)*1.8),r.q);return r;}
  if(uKey==6){ // peeled: one long ribbon leaves the top first and is laid down as two doors
    float u=smr((q*1.62-a.dl*.62)/1.);r=mixP(a,b,u);vec3 c=vec3(-3.4+2.*sin(a.dl*9.),3.6-1.2*cos(a.dl*7.),3.1);vec3 c2=vec3(b.p.x*1.05,4.4,2.6);vec3 m=mix(mix(a.p,c,u),mix(c,c2,u),u),n=mix(mix(c,c2,u),mix(c2,b.p,u),u);r.p=mix(m,n,u);if(eb){r.s=mix(a.s,.27,u);if(u>=.999)r.s=0.;}r.sat=mix(a.sat,b.sat,smoothstep(.5,1.,u));return r;}
  if(uKey==7){float u=smr((q-.28-b.dl*.28)/.42);r=mixP(a,b,u);float sgn=a.p.x>2.5?1.:-1.;float op=smr(q/.5)*1.75;float hx=a.p.x>2.5?HB:HA;vec3 l=a.p-vec3(hx,0,0);vec4 hq=qax(vec3(0,1,0),a.p.x>2.5?op:-op);vec3 hp=vec3(hx,0,0)+qrot(hq,l);if(a.m.w>.5){hp=a.p;hq=vec4(0,0,0,1);}
    if(eb){r=a;r.p=hp;r.q=qmul(hq,a.q);r.p.z+=6.*smr((q-.3)/.4)*step(.5,1.);r.s=q>.66?0.:a.s;return r;}
    if(ea&&!eb){r.s=b.s*step(.001,u)*mix(.7,1.,u);}
    r.p=mix(hp,b.p,u);r.p.z+=sin(PI*u)*(1.+1.4*k1);r.q=qmix(qmul(hq,a.q),b.q,u);r.q=qmul(r.q,qax(vec3(0,1,0),sin(PI*u)*.0));r.sky=u;return r;}
  if(uKey==8){float x=(a.p.x+6.4)/12.8,d=mix(1.-x,.5+x*.2,0.);float u=smr((q*1.45-(1.-x)*.45*1.-0.)/.62-.0);u=smr((q-(1.-x)*.36)/.42);r=a;r.q=qmul(a.q,qax(vec3(0,1,0),PI*.5*u));r.p.z+=.55*sin(PI*.5*u);r.sat=0.;r.s=u>=.999?0.:a.s;return r;}
  float u=smr((q*1.3-k1*.3));r=mixP(a,b,u);r.p.z+=sin(PI*u)*2.;return r;}
P storm(int i){
  P v=rd(0,i),r=v;float fi=float(i),k1=h1(fi+.11),k2=h1(fi+.37),t=uT;
  if(i>2){ // the flight: along the axis, and round it
    float L=54.7,z0=-46.,z=v.p.z+uStorm.y;z=z0+mod(z-z0,L);float rr=length(v.p.xy),an=uStorm.z*(3.2/(rr+1.2));mat2 m=mat2(cos(an),sin(an),-sin(an),cos(an));r.p.xy=m*v.p.xy;r.p.z=z;if(v.m.x<.5&&i>47)r.s*=1.-smoothstep(mix(2.5,1.4,min(1.,abs(uSpeed)*.05)),mix(3.2,3.1,min(1.,abs(uSpeed)*.05)),z);float bend=smoothstep(4.,-30.,z);r.p.xy+=vec2(sin(z*.09+uTime*.9),cos(z*.075+uTime*.7))*1.7*bend*bend*uStorm.w;
    r.q=qmul(qax(vec3(0,0,1),-an*-1.),v.q);r.q=qmul(r.q,qax(vec3(1,.2,0),sin(uTime*2.+k1*40.)*.35*min(1.,abs(uSpeed)*.05)));}
  if(i<48&&uFeed>0.){ // the feed: one long column of pieces, flicked by a thumb
    float n=float(i),c=uHero,H=1.86;float k=mod(n-c+20.,48.)-20.;vec3 p=vec3(0.,-k*H*uU3.w,uCam.z-uU4.w);r.q=qmix(r.q,vec4(0,0,0,1),uFeed);r.p=mix(r.p,p,uFeed);r.s=mix(v.s,1.,uFeed);}
  if(i==0&&uFeed<=0.){r=v;float e=uU5.w;r.p.z=mix(-40.,v.p.z,e);r.p.y=mix(1.5,v.p.y,e);r.q=qmul(qax(vec3(0,0,1),(1.-e)*9.),v.q);if(e<=0.)r.s=0.;}
  if(v.m.x<.5){ // after the stop: the ones in the middle lose colour, then hold, then fall
    float d=i==0?9.:4.72+k1*.9;float e=max(0.,t-d);r.sat=1.-sm((t-(i==0?4.55:3.88)-k2*.4)/.4);r.p.y-=9.5*e*e;r.p.x+=(k2-.5)*1.2*e;r.q=qmul(qax(normalize(vec3(k1-.5,.2,k2-.5)),e*(1.5+3.*k1)),r.q);if(uLid.y>.5)r.s=0.;float z1=r.p.z-5.*sm((t-4.8)/.24),f=(CAMZ-z1)/(CAMZ-min(r.p.z,CAMZ-.5));r.p.xy*=f;r.s*=f;r.p.z=z1;}
  return r;}
float lidc(float x){return pow(max(0.,cos(clamp(x/EA,-1.,1.)*PI*.5)),.86);}
/* the lids: the row of lashes comes down, and the pieces behind it unfold between the lashes and the frame */
P blink(P a,int i){P v=rd(0,i);float C=uLid.x,k=h1(float(i)+.21);
  if(v.m.x>.5){float z=(CAMZ-v.p.z)/CAMZ,l=lidc(v.p.x/z),sd=v.p.y/z>EYY?1.:-1.;a.p.y-=(sd>0.?(EUP+MEET*ELO)*l:-(1.-MEET)*ELO*l)*z*C*.2;return a;}
  if(abs(v.m.w)<.5)return a;float sd=sign(v.m.w),l=lidc(v.m.y),yt=sd>0.?EUP*l:-ELO*l,e=mix(yt,-MEET*ELO*l,C);
  if(v.m.w>1.5){ // ink: the line of the lid, and the lashes: up when it is open, down when it is shut
    float dx=.05,sl=(lidc(v.m.y+dx)-lidc(v.m.y-dx))/(2.*dx)*mix(EUP,-MEET*ELO,C);float z=.8+v.m.z*.02,s=(CAMZ-z)/CAMZ,b=v.m.z;float dir=mix(.35,-1.,sm(C*1.3));
    float an=b<.5?atan(sl)+PI*.5:-(v.m.y/EA)*.75*dir;float w=b<.5?.30:.22+.06*k;vec2 c=vec2(v.m.y,EYY+e+(b<.5?.02:dir*(.30+.05*k)));if(b>.5)c.x+=v.m.y/EA*.16;a.p=vec3(c*s,z);a.q=qax(vec3(0,0,1),an);a.s=w*s*sm(C*4.)*(b<.5?1.:sm(l*3.));a.sat=-1.;a.sky=0.;return a;}
  float yc=mix(-MEET*ELO*l,sd>0.?EUP*l:-ELO*l,v.m.z),g=.8+.12*k,ed=mix(g*sm(C*3.5)*.89-.08,.22,smoothstep(.75,1.,C)),y=mix(e+sd*ed,yt+sd*.22,v.m.z),z=.1+(1.-v.m.z)*.3+k*.03,s=(CAMZ-z)/CAMZ;
  a.p=vec3(v.m.y*s,(EYY+y)*s,z);a.s=g*s*sm(C*3.5);float an=(k-.5)*.22;a.q=qmul(qax(vec3(0,0,1),an),qax(vec3(1,0,0),-sd*.1));a.sat=1.;a.sky=0.;
  vec2 at=vec2(v.m.y,yc+sd*.22);sub=vec3(at,-g);return a;}
void main(){
  int i=gl_InstanceID;P a;if(uStorm.x>.5)a=storm(i);else a=travel(i);if(uLid.x>0.)a=blink(a,i);
  float fi=float(i);vUv=position.xy+.5;vId=fi;vL=a.layer;vS=vec4(a.sat,a.sky,h1(fi+.5),a.s);
  vec3 l=vec3(position.x,position.y*16./9.,0.);float bk=(uStorm.x>.5?.55:0.)*(h1(fi+3.)-.4);
#ifdef BEND
  bk+=.34*uSoft*(h1(fi+8.)-.5);
#endif
  float ay=l.y*bk;vec3 n=vec3(0.,sin(ay),1.);if(abs(bk)>.001){l.z=-l.y*l.y*bk*.5;}
  vN=qrot(a.q,normalize(n));vec3 w=a.p+qrot(a.q,l)*a.s;
  if(uStorm.x>.5&&i>47)w.z+=position.y*uSpeed*.028*a.s*(abs(vN.z)<.99?1.:0.);
  vW=w;vec3 rs=rd(8,i).p;vSky=rs.xy+position.xy*vec2(.4,.7111);vSub=sub;
  if(sub.z<0.){float low=step(rd(0,i).m.w,0.);vec2 c=sub.xy-sub.z*position.xy*vec2(1.,16./9.);vSky=vec2(.5+c.x*(.385/EA),.5-(-.21+(c.y+MEET*ELO)*(.46/(EUP+MEET*ELO)))*(16./9.));vSky=mix(vSky,vec2(.05),low);} // together the pieces of the lid are the first picture of the deck
  if(a.s<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
#ifdef SHADOW
  if(w.z<-.3||a.s<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=vec4((w.xy+SL*w.z)/SE,1.-2.*(w.z-ZL)/(ZH-ZL),1.);
#else
  gl_Position=uVP*vec4(w,1.);
#endif
}`;

export const FRAG = /* glsl */`
in vec2 vUv;in vec3 vN;in vec3 vW;flat in float vL;flat in vec4 vS;in vec2 vSky;flat in float vId;flat in vec3 vSub;out vec4 o;
uniform mediump sampler2DArray uArt,uBig;uniform sampler2DShadow uSD;uniform vec3 uCam;uniform float uTime,uT,uFog,uShade,uShK,uBlink,uGrow,uCrease;uniform vec2 uLook,uRes,uLid;uniform vec4 uStorm;uniform float uSkyK,uSpeed,uDay;uniform sampler2D uSC;
void main(){
  vec2 p=(vUv-.5)*vec2(1.,16./9.),hs=vec2(.5,16./18.);float rc=.045;vec2 e=abs(p)-hs+rc;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-rc;float aa=fwidth(d);float d0=d;if(vS.y>.5&&uSkyK>.5){d=-1.;}
  float cov=clamp(.5-d/max(aa,1e-5),0.,1.);if(cov<=0.02)discard;
  bool fr=gl_FrontFacing;vec3 N=normalize(vN)*(fr?1.:-1.),V=normalize(uCam-vW),L=normalize(vec3(-.34,.5,1.));vec3 c;
  if(fr){
    vec2 uv=vSub.xy+(vUv-.5)*vSub.z;
    if(vS.y>.5){c=sky(vSky,uTime);}
    else if(vS.x<0.)c=INKC;
    else if(vSub.z<0.)c=mix(textureLod(uBig,vec3(.05,.05,3.),0.).rgb,texture(uBig,vec3(vSky,3.)).rgb,smoothstep(.7,.95,uLid.x));
    else{
    c=texture(uArt,vec3(uv.x,1.-uv.y,vL)).rgb;
    if(vId<2.5&&uStorm.x>.5){vec2 b=vec2(uv.x,.5-(uv.y-.5)*(16./9.)/(9./16.));if(b.y>.002&&b.y<.998)c=texture(uBig,vec3(b.x,b.y,vL)).rgb;}
    if(vL<.5&&vSub.z>.9){ // the eye: always sharp, it blinks and it looks
      vec2 q=p-vec2(0.,.0);float lo=mix(.0,1.,uBlink),R=.385;float up=.25*(1.-pow(abs(q.x/R),2.1)),dn=-.21*(1.-pow(abs(q.x/R),2.3));float top=mix(up,dn+.012,lo);float w=fwidth(q.x)*1.1+.0006;float in1=smoothstep(-w,w,top-q.y)*smoothstep(-w,w,q.y-dn);
      vec2 g=uLook*.09;float r=length((q-g)*vec2(1.,1.)),an=atan(q.y-g.y,q.x-g.x);vec3 ey=vec3(1.);ey=mix(ey,vec3(.86,.82,.95),smoothstep(.02,-.07,up-q.y-.09));float gr=1.+uGrow*.0;vec3 ir=mix(GRAPE,vec3(.98,.36,.6),smoothstep(.09,.17,r)*(.55+.45*sin(an*26.+sin(an*7.)*2.)));ir=mix(ir,INKC,smoothstep(.165,.178,r));ey=mix(ey,ir,smoothstep(w,-w,r-.182));ey=mix(ey,INKC*.6,smoothstep(w,-w,r-.1));ey=mix(ey,vec3(1.),smoothstep(w,-w,length(q-g-vec2(.055,.06))-.032));ey=mix(ey,vec3(1.),smoothstep(w,-w,length(q-g+vec2(.06,.05))-.014)*.8);
      float lash=min(abs(q.y-top),abs(q.y-dn));float lw=.017+.012*smoothstep(R,0.,abs(q.x));float ln=smoothstep(lw+w,lw-w,q.y>0.||lo>.5?abs(q.y-top):abs(q.y-dn))*step(abs(q.x),R);vec3 skin=c;vec3 lw3=texture(uBig,vec3(uv.x,.5-(q.y+.0)*(16./9.),3.)).rgb;vec3 lidc=mix(skin,lw3,step(q.y,up)*step(top,q.y)*step(abs(q.x),R));c=mix(lidc,ey,in1*step(abs(q.x),R));c=mix(c,INKC,max(ln,smoothstep(.013+w,.013-w,abs(q.y-dn))*step(abs(q.x),R)));
      if(abs(q.x)<R+.02){float a=q.x/R;for(int j=-3;j<=3;j++){float fj=float(j)/3.4;vec2 b=vec2(fj*R,mix(.25*(1.-pow(abs(fj),2.1)),-.21*(1.-pow(abs(fj),2.3)),lo));vec2 dir=normalize(vec2(fj*1.1,mix(1.,-1.,lo)));vec2 z=q-b;float l=clamp(dot(z,dir),0.,.085);c=mix(c,INKC,smoothstep(.011+w,.011-w,length(z-dir*l)+l*.06));}}}
    float lum=dot(c,vec3(.32,.55,.13));vec3 gray=mix(INKC*1.3+.06,PAPER*1.02,pow(lum,.85));c=mix(gray,c,vS.x);}
  }else{float n=h2(floor(vUv*vec2(220.,390.))+vId);c=mix(vec3(.975,.97,.957),vec3(.94,.935,.922),vS.z*.5)+(n-.5)*.018;if(vS.y>.5&&vS.x>.5&&uSkyK>.5){vec3 t=texture(uArt,vec3(1.-vUv.x,1.-vUv.y,vL)).rgb;float lm=dot(t,vec3(.32,.55,.13));c=mix(mix(vec3(.42,.38,.48),PAPER,pow(lm,.8)),t,.3);}}
  float nl=dot(N,L)/length(L);float dif=mix(.9+.1*nl,.1+1.02*smoothstep(-.3,1.,nl),uShade);vec3 shd=mix(mix(vec3(.55,.42,.72),vec3(.2,.14,.27),uShade),vec3(1.05),clamp(dif,0.,1.));if(vS.y<.5)shd*=1.-1.55*vS.y*uCrease;c*=shd;
  vec3 r=reflect(-V,N);float sh=smoothstep(.25,.0,abs(r.x*.7+r.y*.55-.42))*.16+smoothstep(.06,.0,abs(r.x*.7+r.y*.55-.02))*.1;if(fr&&vS.y<.5)c+=sh*(1.-uShade)*mix(.45,1.,abs(vS.x))*(1.-uFog*.4);
  vec3 sc=vec3((vW.xy+SL*vW.z)/SE*.5+.5,1.-(vW.z-ZL)/(ZH-ZL)-.012-.002*uShade);float oc=0.;if(uShK>0.&&vW.z>-.3&&sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.){vec2 t=vec2(1./1024.,1./650.)*1.5;float j=h2(gl_FragCoord.xy)*6.28;vec2 q=vec2(cos(j),sin(j));sc.z=min(sc.z,1.);oc=texture(uSD,sc+vec3(q*t,0.))+texture(uSD,sc+vec3(-q*t,0.))+texture(uSD,sc+vec3(q.yx*vec2(-1,1)*t*2.,0.))+texture(uSD,sc+vec3(q.yx*vec2(1,-1)*t*2.,0.));oc=1.-oc*.25;}
  c*=mix(vec3(1.),vec3(.62,.6,.68),oc*uShK*(1.-uDay*step(vS.x,.6)));
  if(uDay>0.&&vS.x<.6){vec2 u=sc.xy;vec4 a=textureLod(uSC,u,.6),b=textureLod(uSC,u,3.2);vec4 s=a*.62+b*.38;vec3 tn=s.rgb/(s.a+.001);tn=clamp(mix(vec3(dot(tn,vec3(.33))),tn,1.75)+.02,0.,1.);tn=mix(tn,tn*tn,.6);float k=clamp(s.a*2.4,0.,1.)*uDay*(1.-smoothstep(.1,.6,vS.x));c=mix(c,c*mix(vec3(1.),tn,.96)*1.02,k);}
  if(uDay>0.&&vS.x<.6)c*=1.-.34*uDay*smoothstep(-.09,-.02,d0);c=mix(c,fr?c*1.12+.04:c*.93,smoothstep(-.02,-.006,d0)*(vS.y>.5?.4:.6));
  if(uStorm.x>.5){float y=dot(c*c,vec3(.21,.72,.07));c*=mix(1.,clamp(pow(.3/(y+.02),.2),.8,1.3),min(1.,abs(uSpeed)*.05));} // in flight bright and dark pieces come closer together: less flicker
  if(uFog>0.){float z=uCam.z-vW.z;float f=smoothstep(6.,34.,z);vec3 fc=mix(vec3(.26,.05,.46),vec3(.44,.1,.72),smoothstep(10.,36.,z));fc=mix(fc,vec3(.95,1.,.62),smoothstep(30.,47.,z));c=mix(c,fc,f*.93*uFog);}
#ifdef A2C
  o=vec4(c,cov);
#else
  o=vec4(c,1.);
#endif
}`;

export const SFRAG = /* glsl */`
in vec2 vUv;in vec3 vN;in vec3 vW;flat in float vL;flat in vec4 vS;in vec2 vSky;flat in float vId;out vec4 o;uniform vec3 uTint[24];uniform float uSoft,uDay;
void main(){if(uDay>0.&&vS.x<.5&&h2(gl_FragCoord.xy+vId)<uDay*1.01)discard;vec2 p=(vUv-.5)*vec2(1.,16./9.),e=abs(p)-vec2(.5,.8889)+.045;if(length(max(e,0.))-.045>0.)discard;vec3 t=uTint[int(vL+.5)];if(vS.y>.5)t=SKY;float toPaper=vN.z<0.?(vS.y>.5?.25:1.):.35;t=mix(vec3(.8),t,max(vS.x,0.)*toPaper);float al=mix(1.,smoothstep(1.25,.35,vW.z),uSoft);al*=mix(1.,.22+.78*smoothstep(.6,.04,vW.z),uDay);o=vec4(t*al,al);}`;

/* the paper itself: grain, slanted light, soft coloured shadows; and the dark of the storm before the paper appears */
export const PVERT = /* glsl */`in vec3 position;uniform mat4 uVP;out vec3 vW;void main(){vW=position*vec3(40.,40.,0.);gl_Position=uVP*vec4(vW,1.);}`;
export const PFRAG = /* glsl */`
in vec3 vW;out vec4 o;uniform sampler2D uSC,uGrain;uniform vec4 uStorm;uniform float uOpen,uTime,uBounce,uSh,uDeep,uFlood,uSoft,uDay;uniform vec4 uGlow;uniform vec2 uRes;uniform vec3 uCam;
vec4 blur(vec2 uv,float l){vec2 s=exp2(l)/vec2(1024.,650.)*.75;return .25*(textureLod(uSC,uv+s*vec2(.4,1.),l)+textureLod(uSC,uv+s*vec2(-1.,.4),l)+textureLod(uSC,uv+s*vec2(1.,-.4),l)+textureLod(uSC,uv+s*vec2(-.4,-1.),l));}
void main(){
  vec2 f=gl_FragCoord.xy/uRes,s=(f-.5)*vec2(16./9.,1.)*2.;vec3 g=texture(uGrain,vW.xy*.31).rgb;float gr=(g.r-.5)*.034+(g.g-.5)*.03;
  vec3 c=PAPER+gr;float lg=dot(vW.xy,vec2(-.028,.05));c*=1.+clamp(lg,-.4,.3)*.13;c=mix(c,c*vec3(.93,.915,.95),smoothstep(3.5,9.,length(vW.xy*vec2(.8,1.)))*.7);
  if(uGlow.w>0.){ // the light that leaks from a piece on the point of turning
    vec2 q=vW.xy-uGlow.xy;float a=q.y*.24+.5+.05*sin(uTime*.5);float side=q.x<0.?1.:.8;float w=abs(q.x);float bands=q.y*.33+.13*w*sign(q.x)+uTime*.05;vec3 h=mix(LIME,CORAL,smoothstep(.0,.16,fract(bands))*smoothstep(.5,.34,fract(bands)));h=mix(h,SKY,smoothstep(.34,.5,fract(bands))*smoothstep(.8,.66,fract(bands)));h=mix(h,GRAPE,smoothstep(.66,.8,fract(bands))*smoothstep(1.,.9,fract(bands)));
    float I=exp(-w*w*.13)*smoothstep(4.25,1.2,w)*uGlow.w;c=mix(c,mix(h,vec3(1.),.05)*(.97+gr),clamp(I*1.25,0.,1.));}
  vec2 uv=vW.xy/SE*.5+.5;if(uSh>0.&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){float j=(h2(gl_FragCoord.xy)-.5)*.8;vec4 a=textureLod(uSC,uv+vec2(.002,.001),1.5+j)*.5+textureLod(uSC,uv-vec2(.002,.001),1.9+j)*.5,b=blur(uv,4.2+j*.6),e=textureLod(uSC,uv,5.4);vec3 tn=(b.rgb+e.rgb*.8+.001)/(b.a+e.a*.8+.001);float k=a.a*.42+b.a*.5;float edge=(1.-uDay*smoothstep(-2.7,-2.95,vW.y))*smoothstep(0.,.06,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    vec3 dk=mix(vec3(1.),vec3(.5,.4,.62),k*edge);vec3 bn=mix(vec3(1.),tn,clamp((b.a*.75+e.a*.5)*uBounce*edge,0.,1.));c*=mix(vec3(1.),dk,uSh)*mix(vec3(1.),bn,uSh);}
  if(uStorm.x>.5){float r=length(s*vec2(.62,1.)-vec2(0.,.03)),an=atan(s.y,s.x);vec3 dk=mix(vec3(.16,.02,.3),vec3(.34,.06,.58),smoothstep(1.4,.15,r));dk=mix(dk,vec3(.95,1.,.62),smoothstep(.16,.0,r)*.9);float w=uOpen*2.3;float m=smoothstep(w,w-.55-.12*sin(an*5.+w*3.),r+.14*fbm(s*3.+w));c=mix(dk,c,uOpen<=0.?0.:uOpen>=1.?1.:m);}
  c=mix(c,INKC*.25,uDeep);
  o=vec4(c+(h2(gl_FragCoord.xy+.5)-.5)/255.,1.);
}`;

/* glass and doors */
export const GVERT = /* glsl */`in vec3 position;in vec3 normal;uniform mat4 uVP,uM;out vec3 vN,vW,vO;void main(){vO=position;vec4 w=uM*vec4(position,1.);vW=w.xyz;vN=mat3(uM)*normal;gl_Position=uVP*w;}`;
export const GLASS = /* glsl */`in vec3 vN,vW,vO;out vec4 o;uniform vec3 uCam;uniform float uK,uFlr;void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);float f=abs(dot(N,V));float rim=pow(1.-f,2.6);float st=smoothstep(.055,.0,abs(N.x*.8+.46))*.55+smoothstep(.02,.0,abs(N.x*.8+.3))*.4;float a=rim*.85+.05;vec3 c=mix(vec3(.75,.8,.95),vec3(.13,.07,.22),smoothstep(.15,.75,rim));c=mix(c,vec3(1.),st*(1.-rim));a=max(a,st*.8);o=vec4(c,a*uK);}`;
export const SOLID = /* glsl */`in vec3 vN,vW,vO;out vec4 o;uniform vec3 uCam,uCol;uniform float uK;uniform sampler2DShadow uSD;void main(){vec3 N=normalize(vN),L=normalize(vec3(-.34,.5,1.)),V=normalize(uCam-vW);float d=.5+.5*clamp(dot(N,L),-1.,1.);vec3 sc=vec3((vW.xy+SL*vW.z)/SE*.5+.5,1.-(vW.z-ZL)/(ZH-ZL)-.012);float s=texture(uSD,sc);vec3 c=uCol*mix(vec3(.45,.36,.6),vec3(1.05),d*mix(.55,1.,s));float sp=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.4,.6,.8)))),26.);c+=sp*.35;o=vec4(c,uK);}`;

export const HOLE = /* glsl */`in vec3 vN,vW,vO;out vec4 o;uniform float uK,uTime;uniform sampler2D uSC;void main(){vec3 c=sky(vW.xy,uTime);float a=textureLod(uSC,vW.xy/SE*.5+.5,3.5).a;c*=mix(vec3(1.),vec3(.55,.6,.85),a*.5);o=vec4(c,uK);}`;

/* the shouted words: drawn before the show starts, thrown at the lens */
export const WVERT = /* glsl */`in vec3 position;uniform vec4 uAt,uRot;out vec2 vUv;void main(){vUv=position.xy+.5;vec2 p=position.xy*uAt.zw;p=vec2(uRot.x*p.x+uRot.y*p.y,-uRot.y*p.x+uRot.x*p.y);gl_Position=vec4((p+vec2(uAt.x,-uAt.y))/vec2(640.,360.)+vec2(-1.,1.),0.,1.);}`;
export const WFRAG = /* glsl */`in vec2 vUv;out vec4 o;uniform sampler2D uWord;uniform vec4 uRot;void main(){o=texture(uWord,vUv)*uRot.z;}`;
