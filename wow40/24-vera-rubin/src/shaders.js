const NOISE = `
highp uint hz(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h21(vec2 p){return float(hz(hz(uint(int(floor(p.x*8.+.5))+7919))^uint(int(floor(p.y*8.+.5))+104729))>>8)/16777216.;}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
`;
/* the light of one spiral galaxy, seen from above: rgb = light, a = how many stars */
export const BAKE_GALAXY = `in vec2 uv;out vec4 o;uniform float small;${NOISE}
const float TP=.255;
void main(){
  vec2 p=(uv*2.-1.)*1.7;float r=length(p)+1e-4,th=atan(p.y,p.x),lr=log(r);
  vec2 w=vec2(fbm(p*2.2+3.),fbm(p*2.2+19.))-.5;
  float ph=th+lr/TP+w.x*1.15+(fbm(p*5.+40.)-.5)*.7;
  float a2=.5+.5*cos(2.*ph);
  float a4=.5+.5*cos(4.*ph+1.1+w.y*2.);
  // streaks that run along the arms
  vec2 al=vec2(cos(ph),sin(ph));
  float st=fbm(vec2(al.x*2.4+lr*5.5,al.y*2.4+lr*1.4)*1.7+w*2.);
  float fil=fbm(p*16.+w*3.);
  float env=exp(-r/.44)*smoothstep(1.62,.95,r+w.x*.35);
  float ring=smoothstep(.10,.30,r);
  float arm=pow(a2,2.4)*1.15+pow(a4,3.)*.62*smoothstep(.22,.6,r);
  arm*=.35+1.25*smoothstep(.28,.72,st);arm*=.55+.9*fil;
  float disc=env*(.26+1.6*arm*ring);
  // dust: dark lanes on the inner side of the arms, and feathers that cross them
  float lane=pow(.5+.5*cos(2.*ph+1.25),7.)*smoothstep(.09,.22,r)*smoothstep(1.25,.5,r);
  float fea=smoothstep(.52,.70,fbm(vec2(ph*3.2-lr*4.,lr*9.)+w*2.5))*smoothstep(.12,.3,r)*smoothstep(1.2,.5,r);
  float dust=clamp(lane*(.55+.9*st)+fea*.55,0.,1.);
  float bul=1.35*exp(-r/.055)+.62*exp(-r/.13);
  bul*=1.-.55*pow(.5+.5*cos(2.*ph+1.9),5.)*smoothstep(.03,.12,r);
  float L=disc*3.1*(1.-.86*dust)+bul*2.6;
  // knots of young stars along the arms
  float kn=0.;vec2 g=p*13.;for(int i=0;i<9;i++){vec2 c=floor(g)+vec2(i%3-1,i/3-1),q=c+h22(c);float s=h21(c+9.);float d=length(g-q);kn+=step(.62,s)*exp(-d*d/(.012+.05*s*s))*(.4+s);}
  kn*=smoothstep(.30,.75,a2)*env*2.8*ring;
  vec3 warm=vec3(1.,.80,.56),blue=vec3(.60,.78,1.12),pink=vec3(1.15,.46,.44);
  float core=exp(-r/.19);
  vec3 c=mix(blue,warm,clamp(core*1.5+.16,0.,1.))*L*mix(vec3(1),vec3(1.06,.93,.80),dust);
  c+=kn*mix(blue*1.3,pink,step(.5,h21(floor(g))));
  float dn=clamp((disc*(1.-.8*dust)*2.4+bul*1.1+kn*.8),0.,60.);o=small>.5?vec4(0.,0.,0.,dn/(1.+dn)):vec4(c,dn);
}`;
/* one glass plate: r tone, g scratches, b dust, a grain */
export const BAKE_PLATE = `in vec2 uv;out vec4 o;${NOISE}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){
  vec2 p=uv*vec2(1280.,720.);
  float t=.5+.55*(fbm(p/310.)-.5)+.35*(fbm(p/90.+30.)-.5);
  // the developer ran down the glass
  t+=.10*(fbm(vec2(p.x/26.,p.y/420.)+80.)-.5);
  float s=0.;
  for(int i=0;i<34;i++){float f=float(i);vec2 a=h22(vec2(f,3.))*vec2(1280.,720.);float an=(h21(vec2(f,7.))-.5)*1.1+(h21(vec2(f,9.))>.75?1.5:.15),l=30.+430.*pow(h21(vec2(f,11.)),3.);vec2 dir=vec2(cos(an),sin(an));
    vec2 q=p+vec2(0.,6.*sin(dot(p-a,dir)/90.+f));float d=seg(q,a,a+dir*l);float w=.35+.45*h21(vec2(f,13.));s+=smoothstep(w+.55,w-.2,d)*(.25+.75*h21(vec2(f,5.)))*smoothstep(.22,.5,vn(vec2(dot(p-a,dir)/7.,f)));}
  // a hair or two
  float b=0.;for(int i=0;i<4;i++){float f=float(i)+50.;vec2 a=h22(vec2(f,3.))*vec2(1180.,640.)+40.;vec2 q=p-a;float an=6.28*h21(vec2(f,4.));q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float y=q.y-14.*sin(q.x/19.+f)-5.*sin(q.x/7.);b+=smoothstep(1.25,.3,abs(y)*.8)*smoothstep(46.,40.,abs(q.x))*.8;}
  for(int k=0;k<3;k++){float sc=k==0?74.:k==1?31.:12.;vec2 g=p/sc,c=floor(g),q=c+.15+.7*h22(c+float(k)*17.);float r=h21(c+float(k)*5.+2.);float R=(k==0?2.3:k==1?1.4:.8)*(.4+r);float d=length((g-q)*sc*vec2(1.,.7+.6*r));b+=step(k==2?.86:.72,h21(c+31.+float(k)))*smoothstep(R+.5,R-.4,d+1.2*(vn(p*.9)-.5))*(.35+.65*r);}
  float g=.5*h21(floor(uv*vec2(2048.,1152.))+.5)+.5*vn(uv*vec2(2048.,1152.)*.55+9.);
  o=vec4(clamp(t,0.,1.),clamp(s,0.,1.),clamp(b,0.,1.),g);
}`;

/* ---------------- where a star stands ---------------- */
/* One program for the two ways of standing that a page turn joins (MA, MB), not one program with all six: that one took Windows two and a half seconds to translate */
const WAY = ['galaxy(C,R,tau)', 'many(C,R,tau)', 'digits(tau)', 'machine(C,R,tau)', 'sky(C,R,tau)', 'lineS(tau)'], way = (m, k) => WAY[m].replace('C', 'cam' + k).replace('R', 'rot' + k);
const PLACE = (MA, MB) => `#define MA ${MA}
#define MB ${MB}
uniform vec4 camA,rotA,camB,rotB;uniform float morph,uTime,dgt,rate,count,lineY,star,fld;uniform vec4 swirl,pull,off;uniform vec2 fldO;
struct St{vec2 p;float s;float l;vec3 c;float q;};
const float TAU=6.2831853;
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float hh(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
vec3 tint(float r,float h){return h>.985?vec3(1.2,.5,.45):mix(vec3(.62,.80,1.12),vec3(1.05,.84,.60),clamp(exp(-r/.22)*1.4+h*.35,0.,1.));}
St galaxy(vec4 cam,vec4 rot,float tau){
  St o;float r=aG.x,m=aG.w,life=fract(uTime*.022+aS.x),arc=(life-.5)*.11+tau,rr=sqrt(r*r+.0144);
  float th=aG.y+rot.z+arc/rr,ci=cos(rot.x),si=sin(rot.x),cp=cos(rot.y),sp=sin(rot.y);
  vec3 d=vec3(r*cos(th),r*sin(th),aG.z);
  float ow=off.x>0.?max(0.,off.x*(1.+.12*uTime*0.)+tau*3.*step(.001,off.x))*smoothstep(off.y,off.y+.16,r)*(.45+1.1*aS.y):0.;
  d.xy+=vec2(-sin(th),cos(th))*ow*off.z+vec2(cos(th),sin(th))*ow*off.z*.28;
  vec3 v=vec3(d.x,d.y*ci-d.z*si,d.y*si+d.z*ci);float w=max(.12,1.+cam.w*v.z);
  vec2 q=v.xy/w;q=mat2(cp,sp,-sp,cp)*q;
  o.p=cam.xy+cam.z*q;float big=pow(m,26.);
  float big2=pow(m,90.);o.s=mix(.85,1.55,m*m)+big*1.25+big2*2.6;o.s*=clamp(1./w,.6,2.6)*clamp(cam.z/420.,.55,1.5);
  o.l=(.13+.34*m*m+big*1.5)*clamp(cam.z/760.,1.,1.9)*smoothstep(0.,.14,life)*smoothstep(1.,.86,life)*(off.x>0.?mix(1.,.8,smoothstep(0.,1.,off.x)):1.);
  o.c=tint(r,aS.w);o.q=0.;return o;}
/* 21 galaxies: 8 x 3 plates, the first three hold the title */
vec4 cellInfo(float k){return vec4(hh(k+1.),hh(k+31.),hh(k+61.),hh(k+91.));}
St many(vec4 cam,vec4 rot,float tau){
  St o;float k=floor(aS.z*21.);float n=k+3.;vec2 c=vec2(mod(n,8.),floor(n/8.));vec4 h=cellInfo(k);
  float r=aG.x*(.8+.35*h.w),life=fract(uTime*.022+aS.x),arc=(life-.5)*.16+tau;float th=aG.y*(h.x>.5?1.:-1.)+(h.x>.5?1.:-1.)*(arc/sqrt(r*r+.03))+rot.z+h.y*6.28+log(r+.05)*(h.z-.5)*2.6;
  float inc=.15+1.2*h.y,ci=cos(inc),pa=(h.w-.5)*2.6;vec2 d=vec2(r*cos(th),r*sin(th)*ci-aG.z*sin(inc)*.7);d=mat2(cos(pa),sin(pa),-sin(pa),cos(pa))*d;
  float sc=mix(40.,62.,h.z);o.p=(c+.5)*vec2(160.,240.)+vec2(0.,-30.)+d*sc;
  o.s=1.05+pow(aG.w,20.)*1.7;o.l=(.13+.32*aG.w*aG.w+pow(aG.w,26.)*1.3)*smoothstep(0.,.14,life)*smoothstep(1.,.86,life)*cam.w;o.c=tint(aG.x,aS.w);o.q=0.;return o;}
St digits(float tau){
  St o;float e=smoothstep(0.,1.,clamp(dgt*1.5-aS.y*.5,0.,1.));vec2 a=aD.xy,b=aD.zw;vec2 p=mix(a,b,e);float an=sin(3.1416*e)*(1.2+aS.z);vec2 c=vec2(640.,330.);p=c+mat2(cos(an),sin(an),-sin(an),cos(an))*(p-c)*(1.-.25*sin(3.1416*e));
  p+=vec2(sin(uTime*.7+aS.x*40.),cos(uTime*.6+aS.y*40.))*(.5+1.6*aS.z*aS.z);
  o.p=p+vec2(tau*200.,0.);o.s=mix(1.0,1.7,aG.w*aG.w)+pow(aG.w,40.)*4.5;o.l=.07+.26*aG.w*aG.w+pow(aG.w,40.)*4.;o.c=tint(.12+aS.x*aS.x*.9,aS.w);o.q=0.;return o;}
/* electrons, a ring of 72 blocks, tokens */
St machine(vec4 cam,vec4 rot,float tau){
  St o;vec2 c=cam.xy;float R=cam.z;o.q=0.;o.c=vec3(.72,.86,1.12);
  if(aS.z<.26){float s=clamp(fract(aS.x+uTime*.045)+tau*.35,0.,1.);float d=(aS.y-.5);float lane=floor(aS.y*46.)/46.-.5;d=lane+(aS.w-.5)*.006;
    float rho=mix(R*3.0,R*.98,pow(s,.85));float an=3.1416+d*(1.15+.2*sin(lane*40.))*mix(1.,2.2,s*s)-1.75*pow(s,2.6)-.02;
    o.p=c+rho*vec2(cos(an),-sin(an));o.s=1.6+1.3*step(.93,aG.w);o.l=(.30+.8*step(.93,aG.w))*smoothstep(0.,.08,s)*smoothstep(1.,.97,s);}
  else if(aS.z<.82){float f=(aS.z-.26)/.56;bool cpu=f<.13;float N=cpu?36.:72.;float k=floor(aS.x*N);float u=fract(aS.x*N);
    float g=cpu?.80:.76;float r0=cpu?.34:.55,r1=cpu?.46:1.;float r=sqrt(mix(r0*r0,r1*r1,aS.y));float an=(k+.5+(u-.5)*g)/N*TAU+rot.z*(cpu?-1.6:1.)+tau*.0;
    o.p=c+R*r*vec2(cos(an),sin(an));float puls=.5+.5*sin(uTime*1.6-k*TAU/N*3.);o.s=1.35;o.l=(.17+.30*aG.w*aG.w)*(cpu?.8:.75+.45*puls);if(aG.w>.985){o.s=2.6;o.l=1.;}}
  else{float row=floor(aS.y*10.),slot=floor(aS.x*30.);float x=fract((slot+hh(row)*.9)/30.+uTime*.028+tau*.2);float rowY=(row-4.5)*28.+6.;
    float x0=sqrt(max(0.,R*R*1.02-rowY*rowY))+8.;float sx=mix(x0,660.,x);o.p=c+vec2(sx,rowY);
    o.s=12.;o.q=1.;o.l=(1.-smoothstep(rate-.5,rate+.02,rowOrder(row)))*step(aG.w,.12)*.42*smoothstep(0.,.05,x)*(tau!=0.?0.:1.);}
  return o;}
St sky(vec4 cam,vec4 rot,float tau){
  St o;vec2 p=vec2(aS.x,aS.y)*vec2(1560.,1560.);vec2 c=vec2(780.);float rim=1.-smoothstep(752.,790.,length(p-c));float an=rot.z+tau*.25;p=cam.xy+mat2(cos(an),sin(an),-sin(an),cos(an))*(p-c);if(rot.x>0.){float tz=(p.y-cam.y)*sin(rot.x)/1100.;p=cam.xy+(p-cam.xy)*vec2(1.,cos(rot.x))/max(.35,1.+.55*tz);}
  o.p=p;o.s=1.5+aG.w*.9+pow(aG.w,30.)*3.;o.l=rim*(.42+.5*aG.w)*(1.-smoothstep(count-.004,count+.002,aS.z));o.c=mix(vec3(.75,.88,1.1),vec3(1.1,.9,.7),aS.w);o.q=0.;return o;}
St lineS(float tau){
  St o;float x=fract(aS.x+uTime*.006*(.4+aS.w))+tau*.03;x=x*1400.-60.;float g=(aS.y+aS.z-1.);float th=mix(2.2,5.5,aS.w)*(.7+.3*sin(x*.013));
  float y=lineY+g*th+pow(abs(g),6.)*sign(g)*60.;y+=pull.y*exp(-pow((x-pull.x)/pull.z,2.));
  o.p=vec2(x,y);o.s=1.2+aG.w*aG.w+pow(aG.w,26.)*2.4;o.l=(.10+.26*aG.w*aG.w+pow(aG.w,26.)*1.2);o.c=tint(.5,aS.w);o.q=0.;return o;}
St lone(){St o;o.p=fract(aS.xy+fldO*(.35+aS.z)/vec2(1600.,1000.))*vec2(1600.,1000.)-vec2(160.,140.);float m2=aG.w;o.s=1.1+1.1*m2*m2*m2+pow(m2,40.)*5.;o.l=(.30+.7*m2*m2+pow(m2,60.)*3.)*fld;if(m2>.9984){o.s=mix(34.,92.,aS.w*aS.w);o.l=2.4*fld;}o.c=mix(vec3(.7,.84,1.15),vec3(1.15,.86,.6),aS.w);o.q=0.;return o;}
St blend(float tau){
  if(aG.x<0.)return lone();
  St a=St(vec2(0.),0.,0.,vec3(0.),0.),b=a;if(morph<1.)a=${way(MA, 'A')};if(morph<=0.)return a;b=${way(MB, 'B')};if(morph>=1.)return b;
  bool g21=MA==1||MB==1;float sd=g21?hh(floor(aS.z*21.)+7.):aS.y;float e=clamp(morph*1.45-sd*.45,0.,1.);e=e*e*e*(e*(e*6.-15.)+10.);float hold=MA==1?.10+.90*smoothstep(.10,.75,aG.x):1.;float an=swirl.z*sin(3.14159*e)*(1.+.6*(aS.x-.5)*hold);
  St o;float e2=MA==1?e*e*mix(1.,e,aS.x*hold):MB==1?1.-(1.-e)*(1.-e)*mix(1.,1.-e,aS.x):e;vec2 p=mix(a.p,b.p,e2)-swirl.xy;float k=1.-swirl.w*sin(3.14159*e);o.p=swirl.xy+mat2(cos(an),sin(an),-sin(an),cos(an))*p*k;
  o.s=mix(a.s,b.s,e);o.l=mix(a.l,b.l,e);if(MB==4)o.l*=mix(1.,step(length(aS.xy*1560.-780.),770.),smoothstep(.1,.55,e));o.c=mix(a.c,b.c,e);o.q=mix(a.q,b.q,step(.8,e));if(o.q<.5)o.s=min(o.s,7.);return o;}
`.replace('St machine(', 'float rowOrder(float r){float d=r-4.5;return d>0.?d*2.-1.:-d*2.;}\nSt machine(');
export const STAR_VS = (a, b) => `layout(location=0)in vec4 aG;layout(location=1)in vec4 aS;layout(location=2)in vec4 aD;uniform float res;out vec3 vc;out float vq,vs;
${PLACE(a, b)}
void main(){St s=blend(0.);float g=aG.x<0.?1.:star;s.l*=g;vec2 n=s.p/vec2(1280.,720.)*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);if(s.l<.004)gl_Position=vec4(3.,3.,0.,1.);
 float d=s.s*res*(s.q>.5?1.:1.5);float m=max(d,1.6);vc=s.c*s.l*(d/m)*(d/m);vs=s.s;vq=s.q;gl_PointSize=m;}`;
export const STAR_FS = `in vec3 vc;in float vq,vs;out vec4 o;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;
 if(vq>.5){vec2 q=abs(p);a=step(max(q.x,q.y),.92)*(1.-.75*step(max(q.x,q.y),.60)*step(.2,max(q.x,q.y)));}
 else if(vs>30.){float sp=exp(-abs(p.x)*34.)*pow(max(0.,1.-abs(p.y)),2.5)+exp(-abs(p.y)*34.)*pow(max(0.,1.-abs(p.x)),2.5);a=smoothstep(.17,.11,r)*3.+.16*exp(-pow((r-.36)*13.,2.))+.55*exp(-r*7.)*smoothstep(1.,.5,r)+sp*.9;}
 else a=smoothstep(1.,.15,r);
 o=vec4(vc*a,0.);}`;
/* the path of a star, drawn as a ribbon: 9 steps from tail to head */
export const TRAIL_VS = (a, b) => `layout(location=0)in vec4 aG;layout(location=1)in vec4 aS;layout(location=2)in vec4 aD;uniform float res;uniform vec4 trail;out vec3 vc;out float va;
${PLACE(a, b)}
void main(){float k=float(gl_VertexID/2)/9.,sd=float(gl_VertexID%2)*2.-1.;float t0=trail.x*(k-1.)+trail.w,e=trail.x*.06+1e-4;St a=blend(t0),b=blend(t0+e);
 vec2 d=b.p-a.p;float l=length(d);d=l>1e-4?d/l:vec2(1,0);float w=(trail.z*(.55+1.1*aS.w))*.5+.7/res;vec2 p=a.p+vec2(-d.y,d.x)*sd*w;
 vec2 n=p/vec2(1280.,720.)*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);va=sd*w;float f0=trail.y*star*(MB==0?smoothstep(.06,.34,aG.x):1.)*step(0.,aG.x),f=f0*k*k*clamp(a.l*1.6+.12,0.,1.);vc=a.c*f*min(1.,trail.z*(.55+1.1*aS.w)*res);if(f0<.004||trail.x<=0.)gl_Position=vec4(3.,3.,0.,1.);}`;
export const TRAIL_FS = `in vec3 vc;in float va;uniform float res;uniform vec4 trail;out vec4 o;void main(){float a=clamp((trail.z*.55+.7/res-abs(va))*res,0.,1.);o=vec4(vc*a,0.);}`;

/* smooth light: the disc between the stars */
export const GLOW_FS = `in vec2 uv;out vec4 o;uniform sampler2D tGal;uniform vec4 camA,rotA,camB,rotB,dif,off;uniform float gridL,uTime;
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float hh(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
vec3 disc(vec2 s,vec4 cam,vec4 rot){
 vec2 q=(s-cam.xy)/cam.z;float cp=cos(rot.y),sp=sin(rot.y);q=mat2(cp,-sp,sp,cp)*q;float ci=max(cos(rot.x),.035),si=sin(rot.x);
 float den=ci-cam.w*q.y*si;if(den<.02)return vec3(0.);float b=q.y/den,a=q.x*(1.+cam.w*b*si);
 // the bulge is round, not flat
 vec2 bq=q*vec2(1.,1.35);float bl=exp(-length(bq)/.075)*1.9+exp(-length(bq)/.17)*.42;
 float t=rot.z;vec2 d=mat2(cos(t),-sin(t),sin(t),cos(t))*vec2(a,b);vec2 u=d/3.4+.5;vec3 c=vec3(0.);
 if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){c=texture(tGal,u).rgb;float r=length(d);c*=mix(1.,smoothstep(off.y+.14,off.y-.04,r),smoothstep(0.,.35,off.x));}
 return c*min(1.,.35+.65*ci*1.6)+bl*vec3(1.05,.84,.60);}
void main(){vec2 s=vec2(uv.x*1280.,(1.-uv.y)*720.);vec3 c=vec3(0.);
 if(dif.x>0.)c+=disc(s,camA,rotA)*dif.x;if(dif.y>0.)c+=disc(s,camB,rotB)*dif.y;
 if(gridL>0.){vec2 g=floor(s/vec2(160.,240.));float k=g.y*8.+g.x-3.;if(k>=0.&&k<21.){vec4 h=vec4(hh(k+1.),hh(k+31.),hh(k+61.),hh(k+91.));float inc=.15+1.2*h.y,pa=(h.w-.5)*2.6,sc=mix(40.,62.,h.z)*(.8+.35*h.w);
  vec2 q=(s-(g+.5)*vec2(160.,240.)+vec2(0.,30.))/sc;q=mat2(cos(pa),-sin(pa),sin(pa),cos(pa))*q;float bl=exp(-length(q)/.09)*1.5;q.y/=cos(inc);float r=length(q);if(r<1.65){float an=(h.x>.5?1.:-1.)*(atan(q.y,q.x)-0.)-(h.x>.5?1.:-1.)*(h.y*6.28+log(r*.95+.05)*(h.z-.5)*2.6);
  c+=texture(tGal,vec2(cos(an),sin(an))*r/3.4+.5).rgb*gridL*.62;}c+=bl*vec3(1.05,.84,.6)*gridL;}}
 o=vec4(c,0.);}`;

export const PENCIL_VS = `layout(location=0)in vec4 aP;layout(location=1)in vec2 aK;out vec4 v;out vec2 k;void main(){v=aP;k=aK;vec2 n=aP.xy/vec2(1280.,720.)*2.-1.;gl_Position=vec4(n.x,-n.y,0.,1.);}`;
export const PENCIL_FS = `in vec4 v;in vec2 k;uniform sampler2D tPlate;uniform float res;out vec4 o;void main(){float g=texture(tPlate,v.xy/vec2(1280.,720.)*vec2(1.,-1.)).a,g2=texture(tPlate,v.xy/vec2(420.,236.)).a;float e=v.w-abs(v.z);float a=clamp(e*res+.3,0.,1.);
 if(k.x<.5){a*=smoothstep(.12,.52,g*.55+g2*.45+.22*clamp(e/1.6,0.,1.));o=vec4(0.,0.,0.,a*k.y);}else o=vec4(vec3(a*k.y*3.),0.);}`;

/* everything above is light. This pass is the glass plate that caught it. */
export const PLATE_FS = `in vec2 uv;out vec4 o;uniform sampler2D tLight,tPlate,tA,tB,tLive;uniform float inv,flash,grid,cinv,winA,uTime,live,rimA,edge,lightK,wet;uniform vec4 M0,M1,C0,C1,C2,C3,halo,win,taX,taP,tbX,tbP,plate,dev,haloC;uniform vec2 taR,tbR;uniform float res,core,fadeA,clrK;uniform vec4 fade,spill;uniform float ghost;uniform vec2 hl;
${NOISE}
vec2 lens(vec2 q,vec4 M){if(M.z<=.01)return q;vec2 d=q-M.xy;float r=length(d);float f=M.z*exp(-r*r/(M.w*M.w));return M.xy+d*(1.-f/sqrt(r*r+M.z*M.z*core));}
vec3 ink(sampler2D t,vec2 p,vec4 X,vec4 P,vec2 R,float nz,out float clr){
 clr=0.;if(R.x<=0.||R.y>=1.)return vec3(0.);vec2 d=p-P.xy-X.xy;float r=length(d);float a=-(X.z+P.z*exp(-r/260.));d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;d/=max(.001,X.w)*(1.-P.w*exp(-r/220.));vec2 q=P.xy+d;vec2 u=vec2(q.x/1280.,1.-q.y/720.);
 if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(0.);
 vec4 c=texture(t,u);float m=max(c.r,c.g);float od=m>.02?c.b/m:0.;float on=smoothstep(od-.004,od+.012,R.x*1.03);on*=smoothstep(R.y*1.35-.35,R.y*1.35,nz*.8+.1);
 vec2 e=vec2(12./1280.,12./720.);vec4 n4=textureLod(t,u,4.)*.5+.125*(textureLod(t,u+e*.5,4.)+textureLod(t,u-e*.5,4.)+textureLod(t,u+e*vec2(.5,-.5),4.)+textureLod(t,u-e*vec2(.5,-.5),4.));
 vec4 w=textureLod(t,u+e*vec2(2.4,.8),6.)+textureLod(t,u-e*vec2(2.4,.8),6.)+textureLod(t,u+e*vec2(.8,-2.4),6.)+textureLod(t,u-e*vec2(.8,-2.4),6.)+textureLod(t,u,5.)*2.;w/=6.;
 float nm=max(n4.r,n4.g),wm=max(w.r,w.g),wo=wm>.004?w.b/wm:0.;
 clr=max(smoothstep(.0,.11,nm)*.96,smoothstep(.0,clrK,wm)*.94);clr*=smoothstep(wo-.02,wo+.10,R.x*1.12)*(1.-smoothstep(.2,.8,R.y))*smoothstep(.25,.95,X.w)*(1.-smoothstep(.15,1.2,abs(P.z)));
 return vec3(c.r,c.g,1.)*on;}
float circ(vec2 p,vec4 C){return C.w<=0.?0.:smoothstep(C.z+.8,C.z-.8,length(p-C.xy))*C.w;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 p=vec2(uv.x*1280.,(1.-uv.y)*720.),q=p;vec2 pu=p+plate.xy;float cp=cos(plate.z),sp=sin(plate.z);pu=mat2(cp,sp,-sp,cp)*(pu-vec2(640.,360.))+vec2(640.,360.);
 vec4 pl=texture(tPlate,pu/vec2(1280.,720.));pl.gb=textureLod(tPlate,fract(pu/vec2(1280.,720.)),0.).gb;float nz=pl.r;
 // the developer runs over the glass
 float gain=1.,liq=0.,lspec=0.;
 if(dev.y>0.){float w=vn(p/95.+4.)*.6+vn(p/34.+9.)*.25+.15*vn(p/12.);float f=(p.x+p.y*.42)/1580.+(w-.5)*.16;float tl=dev.x-f;gain=smoothstep(0.,.42,tl);
  float th=smoothstep(0.,.025,tl)*(exp(-max(tl,0.)*5.)*.9+.12*smoothstep(2.0,.6,dev.x));liq=th;
  float m=exp(-pow((tl-.012)/.011,2.));float rp=vn(vec2(p.x/40.-tl*30.,p.y/70.)+3.);q+=vec2(-26.,-9.)*m+vec2(rp-.5,vn(p/50.+20.)-.5)*22.*th;
  lspec=m*1.0+pow(rp,7.)*th*2.4;lspec-=exp(-pow((tl+.006)/.012,2.))*.55;}
 // the round mirrors bend what they hold
 float rim=0.,shade=0.;
 if(rimA>0.)for(int i=0;i<3;i++){vec4 C=i==0?C0:i==1?C1:C2;if(C.w<=0.||C.z>900.)continue;vec2 d=p-C.xy;float r=length(d)/C.z;if(r<1.){q=C.xy+d*(1.-.30*pow(r,8.)*rimA);shade=max(shade,rimA*(.55*pow(r,10.)));}
   float wd=5./C.z,ro=1.;for(int j=0;j<3;j++){if(j==i)continue;vec4 Q=j==0?C0:j==1?C1:C2;if(Q.w>0.)ro*=smoothstep(Q.z-1.5,Q.z+1.5,length(p-Q.xy));}rim=max(rim,ro*rimA*C.w*smoothstep(wd,wd*.55,abs(r-1.-wd*.6)));}
 vec2 q0=q;q=lens(lens(q,M0),M1);float bend=length(q-q0);
 // the unseen mass pulls the stars behind it into arcs along its edge
 vec2 qp=q;if(hl.x>0.&&halo.w>0.){vec2 d=q-halo.xy;float r=length(d)/halo.z;q=halo.xy+d*(1.-hl.x*halo.w*smoothstep(.50,.97,r)*(1.-smoothstep(1.0,1.015,r)));}
 vec2 lu=vec2(q.x/1280.,1.-q.y/720.);
 float sp2=0.;if(spill.z>0.){float d=p.y-win.w,ww=win.z-win.x,fd=max(spill.y-win.w,1.);float l=win.x-d*spill.w,r=d<fd?win.z+(spill.x-win.z)*d/fd:spill.x-(d-fd)*spill.w*.4;float en=spill.z*ww*.62;
  sp2=smoothstep(-.7,.7,d)*smoothstep(l-1.2,l+1.2,p.x)*(1.-smoothstep(r-1.2,r+1.2,p.x))*(1.-smoothstep(en-1.,en+1.,d+(nz-.5)*8.));
  if(sp2>0.){vec2 m=vec2((win.x+win.z)*.5+(p.x-(win.x+win.z)*.5+d*spill.w*.7)*.92+sin(d*.5+uTime*.8)*1.2,win.w-d*2.6-ww*.12);m.x=win.z-4.-abs(win.z-4.-m.x);m.x=win.x+4.+abs(m.x-win.x-4.);lu=vec2(m.x/1280.,1.-m.y/720.);}}
 vec4 L=texture(tLight,lu);if(hl.x>0.)L.a=texture(tLight,vec2(qp.x/1280.,1.-qp.y/720.)).a;
 float px=1.5/720.;vec3 h1=(textureLod(tLight,lu+vec2(px,px)*2.,3.).rgb+textureLod(tLight,lu-vec2(px,px)*2.,3.).rgb+textureLod(tLight,lu+vec2(px,-px)*2.,3.).rgb+textureLod(tLight,lu-vec2(px,-px)*2.,3.).rgb)*.25;
 vec3 h2=(textureLod(tLight,lu+vec2(px,px)*9.,5.).rgb+textureLod(tLight,lu-vec2(px,px)*9.,5.).rgb+textureLod(tLight,lu+vec2(px,-px)*9.,5.).rgb+textureLod(tLight,lu-vec2(px,-px)*9.,5.).rgb)*.25;
 float c1,c2,c3;vec3 t1=ink(tA,q,taX,taP,taR,nz,c1),t2=ink(tB,q,tbX,tbP,tbR,nz,c2);vec3 t3=ink(tLive,q,vec4(0,0,0,1),vec4(640.,360.,0,0),vec2(live,0.),nz,c3);c3*=live;t3*=live;
 float clear=max(max(c1,c2),c3);float ka=max(t1.r,max(t2.r,t3.r)),kr=max(t1.g,max(t2.g,t3.g));
 // which parts of the plate are turned over
 float iv=max(max(inv,circ(p,C0)),max(max(circ(p,C1),circ(p,C2)),(C3.w<=0.?0.:smoothstep(C3.z+22.,C3.z-22.,length(p-C3.xy)+(fbm(p/120.+5.)-.5)*300.+(fbm(p/22.+2.)-.5)*60.)*C3.w)));
 float wn=0.;if(winA>0.){vec2 a=smoothstep(win.xy-.7,win.xy+.7,p)*(1.-smoothstep(win.zw-.7,win.zw+.7,p));wn=max(a.x*a.y,sp2);iv=max(iv,wn*min(1.,winA*1.5));}
 vec2 gc=floor(p/vec2(160.,240.));float gh=h21(gc+3.);if(cinv>0.){vec2 gp=fract(p/vec2(160.,240.));float w=cinv*1.9-gh*.9;iv=max(iv,smoothstep(0.,.06,w-gp.x*.35-.10*(nz-.5)));}
 float lk=lightK*gain*mix(1.,wn,winA);
 {vec2 fd=(q-fade.xy)/fade.zw;float f2=dot(fd,fd);lk*=1.-fadeA*exp(-f2*f2);}
 lk*=1.-ghost*(1.-iv);
 lk*=1.-clear*.97;
 vec3 lt=L.rgb*lk,hal=(h1*.20+h2*.22)*lk;float l=dot(lt+hal*.8,vec3(.36,.42,.22));
 float gr=pl.a-.5;
 // negative: light has turned the silver black
 float D=1.-exp(-l*1.45);D=smoothstep(.0,1.,D);D=mix(D,D*D*(3.-2.*D),.35);D=clamp(D+gr*.42*D*(1.-D)*2.2+gr*.035,0.,1.);
 vec2 c=p/vec2(1280.,720.)-.5;float vg=dot(c*vec2(1.,.9),c*vec2(1.,.9));
 vec3 base=mix(vec3(.918,.910,.876),vec3(.70,.685,.635),clamp(vg*1.15+(nz-.5)*.34,0.,1.));
 float ed=min(min(p.x,1280.-p.x),min(p.y,720.-p.y))+(nz-.5)*46.+(pl.a-.5)*5.;
 float sil=smoothstep(26.,-6.,ed)*edge;base=mix(base,base*vec3(.70,.69,.68),sil*.85);base+=vec3(-.035,-.01,.04)*smoothstep(44.,14.,ed)*smoothstep(-2.,16.,ed)*edge;
 if(grid>0.){vec2 gp=p-gc*vec2(160.,240.);bool tl=gc.y<.5&&gc.x<2.5;float dx=min(gp.x,160.-gp.x);if(tl){dx=min(p.x,480.-p.x);}float dg=min(dx,min(gp.y,240.-gp.y));base*=1.+grid*(gh-.5)*.13;
  vec3 tb=vec3(.985,.98,.955);float gap=smoothstep(3.6,2.6,dg);base=mix(base,tb,gap*grid);base*=1.-.22*grid*smoothstep(8.,3.6,dg)*(1.-gap);D*=1.-gap*grid;ka*=1.-0.*gap;iv*=1.-gap*grid*.0;}
 vec3 neg=base*(1.-D)+vec3(.052,.050,.050)*D;
 if(halo.w>0.){float d=length(p-halo.xy)+(nz-.5)*20.+(pl.a-.5)*7.;float rr=length(p-halo.xy)/halo.z,fl=fbm(p/54.+halo.z*.0)*.6+fbm(p/13.+9.)*.4;float hz=smoothstep(halo.z+2.,halo.z-6.,d);hz*=.40+.62*pow(smoothstep(1.02,.30,rr),1.25)+.26*smoothstep(.945,.995,rr)*smoothstep(1.03,.99,rr)+(fl-.5)*.42;hz*=(.80+.42*pl.a)*halo.w;if(haloC.y>0.)hz*=1.-.94*haloC.y*smoothstep(3.,-3.,d-(nz-.5)*20.-haloC.x);neg=mix(neg,neg*vec3(.205,.46,.77),clamp(hz,0.,1.));}
 vec3 x=(lt*1.15+hal*1.25)*mix(1.,1.,iv);vec3 pos=aces(x*1.05);pos=pos+vec3(.020,.022,.030)+gr*.030*(1.-pos);pos*=1.-vg*.35;
 float scr=pl.g,du=pl.b;
 neg=mix(neg,neg*.52,du*.62*(1.-clear));neg+=vec3(.10)*scr*(.5+.5*D)*(1.-clear);neg=mix(neg,vec3(.93,.92,.89),scr*D*.55*(1.-clear));
 pos+=vec3(.16,.17,.19)*scr*.35+du*.05;
 neg*=1.-.16*liq;neg=mix(neg,neg*vec3(.93,.95,.92),liq);neg+=lspec*vec3(.30,.31,.30);
 vec3 col=mix(neg,pos,iv);
 col=mix(col,vec3(.045),shade*(1.-iv)*0.);col+=shade*iv*vec3(.10,.13,.17);
 // rims of the mirrors
 col=mix(col,vec3(.11,.108,.10)+.35*pow(max(0.,sin(atan(p.y-C0.y,p.x-C0.x)*2.+.8)),8.),rim);
 // grease pencil, ink
 float wx=clamp(L.a*mix(1.,wn,winA*0.),0.,1.);
 col=mix(col,mix(vec3(.800,.215,.185),vec3(.93,.33,.27),iv),clamp(max(wx*.95,kr*(.9+.2*pl.a)),0.,1.));
 float kk=ka*clamp(.93+.35*(pl.a-.35),.80,1.);vec3 kc=mix(vec3(.055,.052,.050),vec3(.945,.935,.90),iv);col=mix(col,kc,kk);
 col=mix(col,vec3(1.,.995,.97),flash);
 col*=1.-wet;col+=(h21(gl_FragCoord.xy)-.5)/255.;
 o=vec4(col,1.);}`;

/* the leaf of the door, a real thing in front of the plate: its hinge is on the right */
export const LEAF_VS = `out vec2 uv;uniform vec4 leafR;uniform vec3 leaf;void main(){vec2 t=vec2(gl_VertexID&1,gl_VertexID>>1);uv=t;float f=1.-t.x,w=leafR.z-leafR.x,cs=cos(leaf.y),sn=sin(leaf.y);vec2 P=vec2(leafR.z-w*cs*f,mix(leafR.y,leafR.w,t.y));float k=1.-.35*sn*f;vec2 c=vec2(640.,383.);P=c+(P-c)/k;vec2 z=vec2(905.,350.);P=z+(P-z)*leaf.z;vec2 n=P/vec2(1280.,720.)*2.-1.;gl_Position=vec4(vec2(n.x,-n.y)*k,0.,k);}`;
export const LEAF_FS = `in vec2 uv;out vec4 o;uniform vec3 leaf;uniform float back;uniform sampler2D tPlate;${NOISE}
float box(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
float sg(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
void main(){vec2 p=uv*vec2(160.,410.);float aa=fwidth(p.x)+.25;float gr=fbm(vec2(p.x*.22+fbm(p*vec2(.03,.012))*7.,p.y*.010)*3.)-.5;
 float lt=.40+.13*uv.x+gr*.20;                                    // wood, turned over by the negative
 for(int i=0;i<2;i++){vec2 c=vec2(80.,i==0?118.:310.),h=vec2(54.,i==0?88.:72.);float d=box(p,c,h);lt+=smoothstep(3.,0.,abs(d+1.5))*(p.y<c.y&&abs(p.x-c.x)<h.x+2.||p.x<c.x-h.x+4.?.30:-.22);lt+=smoothstep(9.,0.,abs(d+10.))*(p.x>c.x?.09:-.07);}
 vec3 c=mix(vec3(.10,.098,.094),vec3(.80,.785,.74),clamp(lt,0.,1.));
 c*=1.-.5*smoothstep(.55,1.45,leaf.y)*(1.-back*.3);
 {float d=length(p-vec2(15.,215.))-5.5;c=mix(c,vec3(.07),smoothstep(aa,-aa,d));c=mix(c,vec3(.93),smoothstep(2.4,.6,length(p-vec2(13.4,213.2))));}
 if(back<.5){ // paper: a man on the door, and the skirt that was stuck on him
  vec2 q=p-vec2(80.,104.);float sh=box(q-vec2(4.,6.),vec2(0.),vec2(39.,56.));c*=1.-.45*smoothstep(8.,-4.,sh);float pd=box(q,vec2(0.),vec2(39.,56.));vec3 pp=vec3(.955,.945,.91)-.05*fbm(q*.2)-.02*vn(q*2.);c=mix(c,pp,smoothstep(aa,-aa,pd));
  float m=length(q-vec2(0.,-36.))-9.;m=min(m,sg(q,vec2(0.,-15.),vec2(0.,6.),10.));m=min(m,sg(q,vec2(-14.,-19.),vec2(-17.,8.),3.6));m=min(m,sg(q,vec2(14.,-19.),vec2(17.,8.),3.6));m=min(m,sg(q,vec2(-5.,6.),vec2(-5.5,43.),4.4));m=min(m,sg(q,vec2(5.,6.),vec2(5.5,43.),4.4));c=mix(c,vec3(.075),smoothstep(aa,-aa,m));
  float an=-.11;vec2 s=mat2(cos(an),-sin(an),sin(an),cos(an))*(q-vec2(1.,8.));float hw=mix(9.,29.,clamp((s.y+12.)/36.,0.,1.));hw+=.9*sin(s.y*.7);float sk=max(abs(s.x)-hw,abs(s.y-6.)-18.);vec2 s2=s-vec2(2.5,4.);float hw2=mix(9.,29.,clamp((s2.y+12.)/36.,0.,1.));float sk2=max(abs(s2.x)-hw2,abs(s2.y-6.)-18.);c*=1.-.40*smoothstep(4.,-3.,sk2);
  c=mix(c,vec3(.80,.205,.175)*(.93+.14*fbm(s*.35))*(1.-.10*smoothstep(1.5,0.,abs(s.x-6.-s.y*.2))-.10*smoothstep(1.5,0.,abs(s.x+6.+s.y*.2))),smoothstep(aa,-aa,sk));
  float tp=box(mat2(.96,.28,-.28,.96)*(q-vec2(0.,-54.)),vec2(0.),vec2(17.,6.));c=mix(c,vec3(.86,.83,.72),smoothstep(aa,-aa,tp)*.72);}
 c+=(texture(tPlate,uv*vec2(.31,.8)).a-.5)*.09;float e=min(p.x,160.-p.x);c=mix(c,vec3(.06),smoothstep(2.4,.8,e));
 float n=texture(tPlate,uv*vec2(.2,.6)).r;float a=smoothstep(0.,.25,leaf.x*1.3-n*.3-(1.-uv.x)*0.);o=vec4(c*a,a);}`;
