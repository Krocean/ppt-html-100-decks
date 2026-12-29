import { MORE } from './pats.js';
/* The brain: a 256 x 320 picture, one pixel per light. 16 boards of 64 x 64 (the machine) + 4 boards for the sign.
 * r = red light, g = amber light, b = height above the board (in light spacings), a = how much of the unlit body shows */
export const HEAD = `precision highp float;precision highp int;out vec4 o;
uniform float T,uK;uniform vec4 U,V,W;uniform sampler2D aux,txt;uniform int uTxt;uniform vec4 uSg;
#define PI 3.14159265
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float line(float d,float w){return 1.-smoothstep(w-.35,w+.35,abs(d));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
/* sparks: every light has its own clock, short pulses */
float spark(vec3 id,float rate,float dens){float h=h3(id+3.7),c=T*rate*(.6+.8*h)+h*17.;float n=floor(c),f=fract(c);return step(1.-dens,h3(id+vec3(n*1.7,n*.3,9.1)))*pow(1.-f,3.)*ss(0.,.08,f);}
`;
/* the sign: letters made of the same lights. uSg = text size (cols, rows), idle shimmer, body */
export const SIGN = `vec4 signAt(int j,vec2 c){float x=float(j)*64.+c.x;vec4 t=texelFetch(txt,ivec2(int(x),uTxt*64+int(c.y)),0);
 float sh=.88+.12*sin(T*2.1-x*.09-c.y*.05);float in_=step(abs(x-127.5),uSg.x*.5+uSg.w)*step(abs(c.y-31.5),uSg.y*.5+uSg.w);return vec4(t.rg*sh,0.,in_);}
`;
const wrap = pat => HEAD + SIGN + pat + `
void main(){ivec2 p=ivec2(gl_FragCoord.xy);int b=p.x/64+(p.y/64)*4;vec2 c=vec2(float(p.x-(p.x/64)*64),float(p.y-(p.y/64)*64));
 if(b>=16){o=signAt(b-16,c);return;}o=pat(b,c);}`;

/* 0: the storm, and the moment when all clocks agree. U: intro time, lock 0..1, common phase, storm density; V: hero red, hero amber, calm */
const P0 = `vec4 pat(int b,vec2 c){float z=(float(b)-7.5)*4.;vec3 p=vec3(c-31.5,z);float h=h3(vec3(c,float(b))*1.31+.5),h_=h3(vec3(c.yx,float(b))*2.17+4.5);
 float hero=length(p-vec3(-.5,.5,-18.));
 float ph=T*(1.1+1.5*h)+h_*7.;
 float own=pow(max(0.,cos(PI*ph)),26.);
 vec3 dir=normalize(vec3(.88,.40,.16));float w=U.z-dot(p,dir)*.0125;float fw=fract(w);
 float wave=(exp(-fw*30.)*ss(0.,.03,fw)*(.10+1.25*step(.5,h))+exp(-fw*3.2)*.13*step(.80,h_))*(.5+.5*h_)+.10*own;
 /* the lamps come on one after another and stay on: the red only rises. Before the wall answers they hold their breath, dimmed but never black */
 float hs=h3(vec3(c.yx,float(b))*1.73+9.2),lit=ss(0.,.018,.17*mix(U.w,pow(U.w,.45),.6)-hs-min(hero*.0011,.03)*(1.-U.w))*(.10+.90*h_*h_)*(.86+.14*cos(PI*ph));
 float I=lit*(1.-.74*ss(0.,.9,U.y))*(1.-ss(-.05,.50,U.z))+max(0.,wave)*step(-.12,U.z)*step(.5,U.y);
 I*=V.z;
 float am=step(.965,h_);am=mix(am,step(.985,h_),U.y);
 float nr=mix(1.-.93*W.y,1.,ss(3.,24.,W.x-z));/* a red disc close to the eye is no brighter than the field behind it; the amber ones keep their light */
 vec4 r=vec4(I*(1.-am)*nr,I*am,0.,1.);
 if(b==3){if(c==vec2(31.,32.))r.r=max(r.r*V.w,V.x);if(c==vec2(33.,31.)){r.g=max(r.g*V.w,V.y);r.r*=V.w;}}
 return r;}`;

/* 1: a tandem on a hill, 128 x 64 lights and 8 layers deep. 
 * Two riders: the machine behind (an outline with lights running inside), the person in front (solid, lit from the upper right).
 * U: angle red, angle amber, push red, push amber. V: flash of the first grip, red rider on 0..1, amber rider on 0..1, distance climbed (lights).
 * W: 0 = two great wheels, 1 = the tandem; how much of the frame is drawn; seconds since both hands hold on */
const P1 = `
float cp(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r0,r1,h);}
float on(float d){return 1.-smoothstep(-.45,.45,d);}
float wheel(vec2 p,float z,float a,float R,float k){float r=length(p),th=atan(p.y,p.x),az=abs(z),I=0.;
 float d=length(vec2(r-(R-mix(1.5,.0,k)),z*mix(2.0,2.6,k)));float lug=.5+.5*cos((th-a)*24.+sign(z)*1.57);
 I+=(1.-ss(mix(1.5,1.7,k),mix(2.1,2.6,k),d))*mix(.42,1.,ss(.3,.75,lug));
 I+=line(length(vec2(r-(R-mix(4.6,4.,k)),(az-mix(.5,1.15,k))*3.)),.55)*.85;
 float hr=mix(2.6,4.2,k),best=0.,re=R-4.;for(int s=0;s<2;s++){float sd=s==0?1.:-1.;float n=6.;float sw=asin(clamp(hr/max(r,hr),0.,1.));float t2=(th-a+sd*sw*1.05+(s==0?0.:PI/6.))*n/(2.*PI);float kk=.5-abs(fract(t2)-.5);float w=kk*2.*PI/n*r;float zs=sd*mix(mix(1.4,2.6,k),.4,clamp((r-hr)/(re-hr),0.,1.));
  best=max(best,(1.-ss(.45,1.0,w))*(1.-ss(.55,1.15,abs(z-zs)))*step(hr-.4,r)*step(r,re));}
 I+=best*.62;I+=(1.-ss(hr-1.8,hr-.6,r))*(1.-ss(3.1,3.7,az))*mix(.6,1.,k);I+=line(r-hr,.55)*line(az-mix(1.5,2.6,k),.5)*.8;return I;}
/* a limb: x distance, y light on the round surface (it comes from the upper right), z way along it, w distance from the axis */
vec4 limb(vec2 q,vec2 a,vec2 b,float r1,float r2){vec2 p=q-a,d=b-a;float l=length(d),h=clamp(dot(p,d)/(l*l),0.,1.);vec2 v=p-d*h;float r=mix(r1,r2,h),e=length(v);vec2 n=v/r;return vec4(e-r,dot(vec3(n,sqrt(max(0.,1.-dot(n,n)))),vec3(.560,.620,.550)),h*l,e);}
vec4 nea(vec4 a,vec4 b){return a.x<b.x?a:b;}
/* two bones between two joints: where the knee or the elbow is */
vec2 ik(vec2 a,vec2 b,float l1,float l2,float s){vec2 v=b-a;float n=length(v),d=min(n,l1+l2-.05);vec2 u=v/n;float x=(d*d+l1*l1-l2*l2)/(2.*d);return a+u*x+s*sqrt(max(l1*l1-x*x,0.))*vec2(-u.y,u.x);}
/* one part of a body on its own layer; everything behind it goes dark one light beyond its edge */
void part(inout vec2 o,vec4 l,float ly,float dim,bool ai,bool fist,float vis){o*=1.-vis*(1.-ss(.6,1.5,l.x));float I;
 if(fist)I=on(l.x);else if(ai)I=on(abs(l.x+.75)-.35)*.92+step(.7,dim)*on(l.w-.75)*step(mod(l.z-T*9.,5.),1.6)*on(l.x+1.5)*.9;else I=on(l.x)*(.12+.76*pow(clamp(l.y,0.,1.),1.4));
 o.x+=I*dim*ly*vis;}
/* a rider. x: light, y: what is left of the things behind. g: 0 behind the bike .. 1 both hands on the bar */
vec2 rider(vec2 q,float z,vec2 hip,vec2 bb,vec2 grip,float an,float g,bool ai,float vis,float glow){
 float k=1.-ss(0.,.85,g),k2=1.-ss(.45,1.,g),bob=.35*cos(2.*an);hip+=vec2(-9.*k,bob*.5);float le=.80+.14*k;vec2 sh=hip+18.*vec2(cos(le),sin(le))+vec2(0.,bob*.6),mid=(hip+sh)*.5+vec2(-1.6,1.9),head=sh+vec2(5.6,6.6);
 float n=line(z-2.5,.3),m=line(z-.5,.3),f=line(z+1.5,.3);vec2 o=vec2(0.,1.);
 for(int s=1;s>=0;s--){float fa=float(s),a2=an+PI*fa,ly=s==1?f:n,dim=s==1?.55:1.;
  if(s==0){vec4 b=nea(limb(q,hip,mid,4.3,4.9),nea(limb(q,mid,sh,4.9,4.2),limb(q,sh+1.,head,2.,2.)));part(o,b,m,1.,ai,false,vis);
   vec2 e=q-head;e=vec2(e.x*.969+e.y*.247,-e.x*.247+e.y*.969)/vec2(4.2,5.2);float r=length(e);part(o,vec4((r-1.)*4.6,dot(vec3(e,sqrt(max(0.,1.-r*r))),vec3(.560,.620,.550)),0.,9.),m,1.08,ai,false,vis);}
  vec2 ped=bb+6.*vec2(cos(a2),sin(a2)),ank=ped+vec2(-2.6,3.),kn=ik(hip,ank,15.6,16.,1.);
  part(o,nea(limb(q,hip,kn,3.7,2.7),nea(limb(q,kn,ank,2.6,1.7),limb(q,ank+vec2(-.8,-1.2),ped+vec2(2.4,1.),1.5,1.3))),ly,dim,ai,false,vis);
  vec2 h=grip+fa*vec2(4.5,1.1)+k2*vec2(-7.,8.),el=ik(sh,h,10.6,10.,-1.);
  part(o,nea(limb(q,sh,el,2.5,2.1),limb(q,el,h,2.,1.6)),ly,dim,ai,false,vis);
  part(o,limb(q,h+vec2(-.7,.1),h+vec2(.9,-.1),2.45,2.45),ly,(s==1?1.7:2.3)*glow,ai,true,vis);}
 return o;}
/* the wheel of the tandem: thin and clear, so that the legs can be read in front of it */
float wheel2(vec2 p,float z,float a){float r=length(p),th=atan(p.y,p.x)-a;float t=on(abs(r-12.1)-1.15)*mix(.62,1.,step(.5,fract(th*18./(2.*PI))));float s=(.5-abs(fract(th*8./(2.*PI))-.5))*2.*PI/8.*r;
 return t*(line(z-.5,.3)+.5*line(z+.5,.3))+max(on(abs(r-9.7)-.25)*.55,max(on(s-.35)*step(r,9.7)*.55,on(abs(r-1.6)-.7)))*line(z-.5,.3);}
float sg(vec2 p,float ax,float ay,float bx,float by,float r){return cp(p,vec2(ax,ay),vec2(bx,by),r,r);}
float puls(float t){return pow(.5+.5*cos(t*3.92699),4.);}
vec4 pat(int b,vec2 c){int side=b-(b/2)*2;float z=float(b/2)-3.5,az=abs(z),m=W.x;float X=c.x-31.5+(side==0?-32.:32.),y=c.y;float a=side==0?0.:1.;
 vec2 p=vec2(c.x-31.5,c.y-31.5)-m*vec2((side==0?-5.:5.)+V.w,-16.);float R=mix(28.6,13.,m);
 float sy=ss(0.,.12,W.z);float br=mix(puls(T*1.7+.4),puls(T),sy),ba=puls(T);float beatI=side==0?br:ba;
 float cl=ss(.72,1.,m);float I=mix(wheel(p,z,side==0?U.x:U.y,R,1.-m),wheel2(p,z,side==0?U.x:U.y),cl)*mix(.80,.62+.26*beatI,m)*(1.+(side==0?U.z:U.w)*.35);
 vec2 q=vec2(X-V.w,y);float cm=mix(a,ss(-9.,9.,X+(h2(c+7.)-.5)*14.),m);vec4 r=vec4(I*(1.-a),I*a,0.,mix(1.,.55*line(z-.5,.3),m));
 if(W.y>0.){float dr=W.y*66.;float nrh=min(length(q-vec2(-37.,15.5)),length(q-vec2(37.,15.5)));float show=ss(dr,dr-8.,nrh);
  float d=min(min(min(sg(q,-37.,15.5,-19.,11.,.7),sg(q,-37.,15.5,-24.5,29.,.7)),min(sg(q,-19.,11.,-25.5,33.,.7),sg(q,-19.,11.,17.,11.,.7))),min(min(sg(q,-24.5,29.,11.5,30.,.7),sg(q,17.,11.,10.5,33.,.7)),min(sg(q,11.5,30.,32.,33.,.7),sg(q,17.,11.,32.5,30.,.7))));
  d=min(d,min(sg(q,31.5,36.,33.5,29.,1.1),min(sg(q,33.5,29.,36.,20.,.8),sg(q,36.,20.,37.,15.5,.8))));float F=on(d)*step(az,.6)*.72;
  float bars=min(min(sg(q,31.5,36.,34.,39.,.9),sg(q,31.,40.,39.5,39.8,.9)),min(sg(q,11.,32.5,0.,39.,.8),sg(q,-4.5,39.9,4.,39.7,.9)));F=max(F,on(bars)*step(-1.6,z)*step(z,2.6)*.80);
  float sad=min(cp(q,vec2(-30.,34.3),vec2(-21.5,33.8),1.4,.8),cp(q,vec2(6.,34.3),vec2(14.5,33.8),1.4,.8));F=max(F,on(sad)*step(az,1.6)*.8);
  float K=0.;for(int i=0;i<2;i++){vec2 bb=vec2(i==0?-19.:17.,11.);float an=i==0?U.x:U.y;vec2 e=q-bb;K=max(K,on(abs(length(e)-3.)-.5)*step(.4,z)*step(z,1.6)*.8);for(int s=0;s<2;s++){float sd=s==0?1.:-1.;vec2 pd=bb+sd*6.*vec2(cos(an),sin(an));float ly=step(abs(z-sd*1.5),.6);K=max(K,on(cp(q,bb,pd,.6,.6))*ly*.75);K=max(K,on(sg(q,pd.x-2.4,pd.y-.3,pd.x+2.4,pd.y-.3,.7))*ly*.85);}}
  float ch=on(abs(abs(q.y-11.)-3.)-.5)*step(-19.,q.x)*step(q.x,17.)*step(.45,fract((q.x*(q.y>11.?1.:-1.))*.25+U.y*2.5465))*line(z-1.5,.3)*.55;
  F=max(max(F,K),ch)*show*m;r.r+=F*(1.-cm);r.g+=F*cm;
  /* the hill */
  float rd=on(abs(y-1.6)-.55)*.62+step(y,.6)*step(fract(X/11.668+U.y*1.1141),.58)*.34;float sh2=ss(dr,dr-8.,abs(abs(X)-37.));r.rg*=1.-m*on(abs(y-1.6)-1.);r.rg+=vec2(1.-cm,cm)*rd*sh2*m*step(-1.1,z)*step(z,2.6)*(z>2.?.8:.24);
  /* the two riders: the machine gets on first */
  for(int i=0;i<2;i++){float g=i==0?V.y:V.z,dx=i==0?-26.:10.;if(g<=0.||abs(q.x-dx-6.)>36.)continue;float vis=ss(0.,1.,(g*1.9-h2(c+3.)*.5-y*.012)*2.2);
   float hit=i==0?V.x:pow(ss(1.,0.,W.z),2.)*step(.001,W.z);vec2 h=rider(q,z,vec2(dx,37.6),vec2(i==0?-19.:17.,11.),vec2(i==0?-2.5:33.8,39.6),i==0?U.x:U.y,g,i==0,vis,(i==0?1.15:1.35)*(1.+.16*(i==0?br:ba)+1.1*hit));
   r.rg*=h.y;if(i==0)r.r+=h.x;else r.g+=h.x;}
  float ring=length(q-vec2(34.5,39.6))-W.z*150.;float wv=exp(-ring*ring*.010)*ss(1.,.55,W.z)*step(.001,W.z);r.rg*=1.+1.7*wv;r.rg+=vec2(1.-cm,cm)*wv*.10*step(.55,h2(c+z));}
 float em=spark(vec3(c,float(b)),1.3,.018)*.45*(1.-m*(.45+.55*ss(14.,26.,y)));r.r+=em*(1.-a);r.g+=em*a*.8;return r;}`;
export const PATS = [P0, P1, ...MORE].map(wrap);
export { wrap };

/* the mix between the pictures of two scenes: columns turn over, the clocks fall apart and agree again */
export const COMP = `precision highp float;precision highp int;out vec4 o;uniform sampler2D A,B;uniform float q,T,uJit;uniform int uMode;uniform float uOrd[16];uniform vec2 uSq;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);int b=p.x/64+(p.y/64)*4;vec2 c=vec2(float(p.x-(p.x/64)*64),float(p.y-(p.y/64)*64));vec4 a=texelFetch(A,p,0),n=texelFetch(B,p,0);
 float h=h3(vec3(c,float(b))+1.7);
 if(b>=16){float x=(float(b-16)*64.+c.x)/256.;float so=clamp((uSq.x*1.25-x-h*.05)*5.,0.,1.),si=clamp((uSq.y*1.25-x-h*.05)*5.,0.,1.);
  vec4 ra=a*(1.-so);ra.rg+=a.rg*so*(1.-so)*3.;vec4 rb=n*si;rb.rg+=n.rg*si*(1.-si)*3.;rb.r+=step(.5,uSq.x)*step(.5,n.a)*si*(1.-si)*1.1*h;/* in the opening only the letters light up, not the panel */o=uSq.y>0.?rb:ra;return;}
 float d=uMode==1?length(c-31.5)/45.:uMode==2?h3(vec3(floor(c/4.),float(b))):uMode==3?1.-c.y/63.:c.x/63.;
 d=clamp(d*.42+uOrd[b]*.5+h*.08,0.,1.);float w=clamp((q*1.22-d)/.22,0.,1.);
 float k=smoothstep(.25,.75,w);o=mix(a,n,k);o.b=mix(a.b,n.b,smoothstep(0.,1.,w));
 float m=w*(1.-w)*4.;float tk=floor(T*9.+h*7.);float r=step(.72,h3(vec3(c,float(b))+tk*.37));
 o.rg+=(max(a.rg,n.rg)*.9+vec2(.55*(1.-step(.93,h)),.6*step(.93,h))*r*uJit)*m;}`;

/* soft light that a board catches from its own lights */
export const BLUR = `precision highp float;precision highp int;out vec4 o;uniform sampler2D S;uniform float uR;
void main(){vec2 f=gl_FragCoord.xy*2.;vec2 t=floor(f/64.);vec2 c=f-t*64.;vec3 a=vec3(0.);float n=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 d=vec2(i,j)*uR;vec2 q=c+d;if(q.x<0.||q.y<0.||q.x>63.||q.y>63.)continue;float g=exp(-dot(d,d)*.09/(uR*uR)*1.4);a+=vec3(min(texelFetch(S,ivec2(t*64.+q),0).rg,vec2(3.)),0.)*g;n+=1.;}
 o=vec4(a/20.,1.);}`;

export const LED_V = `precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uS,uG;uniform mat4 uM[20],uVP;uniform vec4 uBd[20],uSo[8],uSc[8];uniform vec3 uCam,uFwd;uniform vec4 uRes;/* w,h,px per unit at distance 1,px scale to 720 */
uniform vec4 uOp;/* focus, aperture, gain, mirror */uniform float uFl,uRad,uAtt,uNear,uPale;
out vec2 q;flat out vec4 vR;flat out vec3 vI;flat out vec4 vO;flat out vec3 vL;
const vec3 RED=vec3(1.,.024,.010),AMB=vec3(1.,.37,.012);
void main(){int id=gl_VertexID/3,k=gl_VertexID-id*3;vec2 cr=k==0?vec2(-1.7321,-1.):k==1?vec2(1.7321,-1.):vec2(0.,2.);
 vec3 w;vec4 s;float rad,face=1.,body,gain=1.,solo=0.,glow=1.;vec3 nr=vec3(0.,0.,1.);
 gl_Position=vec4(9.,9.,9.,1.);q=cr;vR=vec4(0.);vI=vec3(0.);vO=vec4(0.);vL=vec3(0.);vec2 g=vec2(0.);
 if(id>=81920){int j=id-81920;if(j>=8||uSc[j].a<=0.)return;w=uSo[j].xyz;rad=uSo[j].w;s=vec4(uSc[j].rg,0.,uSc[j].b);body=uSc[j].b;solo=1.;g=uSc[j].rg*.3;}
 else{int b=id/4096,m=id-b*4096;ivec2 c=ivec2(m-(m/64)*64,m/64);vec4 bd=uBd[b];if(bd.x<=0.)return;s=texelFetch(uS,ivec2((b-(b/4)*4)*64+c.x,(b/4)*64+c.y),0);body=s.a*bd.y;if(max(s.r,s.g)<.004&&body<.004)return;
  mat4 M=uM[b];w=(M*vec4((vec2(c)-31.5)*.03125,s.b*.03125,1.)).xyz;float sc=length(M[0].xyz);nr=M[2].xyz/sc;rad=uRad*.03125*sc*(b>=16?bd.w:1.);gain=bd.x*bd.z;g=textureLod(uG,(vec2(float(b-(b/4)*4),float(b/4))*64.+clamp(vec2(c)+.5,1.,63.))/vec2(256.,320.),0.).rg*uOp.z;
 }
 float up=w.y-uFl;if(uOp.w>.5)w.y=2.*uFl-w.y;
 vec3 v=w-uCam;float d=dot(v,uFwd);if(d<uNear)return;
 if(solo<.5){vec3 n2=nr;if(uOp.w>.5)n2.y=-n2.y;float f=dot(normalize(-v),n2);face=f>0.?mix(.5,1.,f):mix(.42,.22,-f);}
 float px=uRes.z/d,rb=rad*px;float coc=min(uOp.y*uRes.w*abs(d-uOp.x)/d,110.*uRes.w);if(id>=65536&&solo<.5)coc*=.12;if(uOp.w>.5)coc+=(1.2+up*9.)*px*.018;
 if(solo<.5&&id<65536)body*=smoothstep(.45,.85,d/uOp.x);
 vec3 I=(RED*s.r+AMB*s.g)*uOp.z*gain*face;float lum=max(s.r,s.g)*uOp.z*gain;
 I*=exp(-max(0.,d-uOp.x)*uAtt);
 if(uOp.w>.5){I*=.42*exp(-up*.42);body=0.;if(up<0.)return;}
 float r0=max(rb,.62),en=(rb*rb)/(r0*r0);
 float R=sqrt(r0*r0+coc*coc);float spread=r0*r0/(R*R);float halo=lum>.02?mix(1.35,2.6,ss(5.,26.,rb)):1.15;
 if(lum*spread*en<.0025&&body*rb<.55)return;
 float Rs=R*halo+1.2;
 vec4 cp=uVP*vec4(w,1.);vec2 nd=cp.xy/cp.w;vec2 pr=Rs/uRes.xy*2.;if(any(greaterThan(abs(nd)-pr,vec2(1.))))return;
 nd+=cr*pr;gl_Position=vec4(nd,0.,1.);vR=vec4(Rs,r0,coc,rb);vI=I*en;vL=(RED*g.r+AMB*g.g)*exp(-max(0.,d-uOp.x)*uAtt);vO=vec4(body*exp(-max(0.,d-uOp.x)*uAtt*2.2)*(face<.45?.3:1.),spread,s.g>s.r?1.:0.,max(s.r,s.g));if(id>=65536&&solo<.5&&lum>.75)vI=mix(vI,vec3(1.,.80,.60)*lum*en*exp(-max(0.,d-uOp.x)*uAtt),uPale);}`.replace('ss(5.,26.,rb)', 'smoothstep(5.,26.,rb)');

/* one light: an epoxy dome over a small bright cup. Near: every part of it. Far: a round spark. Out of focus: a disc of light */
export const LED_F = `precision highp float;in vec2 q;flat in vec4 vR;flat in vec3 vI;flat in vec4 vO;flat in vec3 vL;out vec4 o;uniform float uBig;float sq(float x){return x*x;}
void main(){float dn=length(q);if(dn>1.)discard;float d=dn*vR.x,r0=vR.y,coc=vR.z;float R=sqrt(r0*r0+coc*coc);float bl=clamp(coc/r0,0.,1.);
 float soft=.6+mix(.30,.10,bl)*R;float disc=1.-smoothstep(R-soft,R+soft*.6,d);
 float big=smoothstep(9.,30.,r0)*(1.-smoothstep(.1,.7,coc/r0));
 vec3 c=vec3(0.);float lum=max(vI.r,vI.g);vec3 hue=vI/max(lum,1e-4);
 vec3 hot=mix(hue,vec3(1.,.62,.42),.45);
 float ring=1.+.55*bl*smoothstep(.55,.95,d/R);
 float t=d/R;
 vec3 lit=mix(vI,hot*lum,(1.-smoothstep(0.,.75,t))*(1.-bl)*.75)*mix(1.45*(1.-.62*t*t),1.,bl);
 c+=lit*disc*ring*vO.y*(1.-big);
 float hl=exp(-2.6*max(0.,d-R*.85)/R)*(1.-smoothstep(.72,1.,dn));c+=vI*hl*.10*vO.y*(1.-bl)*smoothstep(1.2,4.,r0);
 /* the unlit body */
 vec2 u=q*vR.x/r0;float ur=length(u);
 float bodyA=(1.-smoothstep(1.-1.2/r0,1.+.6/r0,ur))*(1.-smoothstep(.0,1.4,coc/r0));
 vec3 glass=mix(vec3(.020,.0026,.0018),vec3(.026,.0090,.0012),vO.z);
 float rim=smoothstep(.62,.98,ur);float spec=exp(-dot(u-vec2(-.36,.42),u-vec2(-.36,.42))*16.);
 vec3 am=vec3(.08,.05,.042)+vL*5.;float sm=mix(.30,1.,smoothstep(2.,8.,r0));c+=sm*(glass*(.35+.7*rim*(.6+.4*u.y))+vL*(.05+.22*rim*rim)+am*spec*.13)*bodyA*vO.x*(1.-big);
 if(big>0.){ /* the macro view */
  float on=lum;vec2 w=u*(1.-.30*ur*ur);float wr=length(w);
  float dome=1.-smoothstep(1.-1.6/r0,1.+.4/r0,ur);
  float cup=1.-smoothstep(.50,.56,wr);float cupR=exp(-sq((wr-.53)/.035));
  vec2 di=abs(w-vec2(.0,.0));float die=1.-smoothstep(.13,.16,max(di.x,di.y));
  float wire=(1.-smoothstep(.012,.035,abs(w.y-.16-.30*w.x*(1.-w.x*1.4))))*step(.02,w.x)*step(w.x,.62);
  float ang=atan(w.y,w.x);float facets=.75+.25*cos(ang*12.)*smoothstep(.15,.5,wr);
  vec3 am=vec3(.055,.034,.028)+min(vL,vec3(.4))*9.;vec3 off=glass*(.35+.75*rim)+am*(vec3(.30,.22,.18)*cupR*.45+vec3(.26,.17,.12)*die+vec3(.7,.55,.36)*wire*.5+.07*rim*rim);
  float cr2=exp(-sq((ur-.93)/.05))*(.4+.6*smoothstep(-1.,1.,u.y+u.x*.4));
  float soft1=smoothstep(.20,.0,abs(u.x+.36+.10*u.y))*smoothstep(.30,.0,abs(u.y-.50))*(1.-smoothstep(.7,.9,ur));
  float k2=exp(-dot(u-vec2(.44,-.52),u-vec2(.44,-.52))*22.);
  vec3 sp=am*(vec3(1.,.8,.7)*(soft1*1.5+k2*.35)+cr2*.45);
  vec3 em=hue*on*(.16+.42*cup*facets+.30*cupR+.55*exp(-wr*wr*5.))+hot*on*1.9*die+hot*on*.75*exp(-wr*wr*16.)+hue*on*.42*cr2;
  c+=((off+sp)*vO.x*(1.-.4*min(on,1.))+em*(1.-.55*wire*(1.-die)*min(on,1.)))*dome*big;
  float out_=max(0.,ur-1.);c+=vI*big*(1.-dome)*(.17*exp(-out_*2.4)+.05*exp(-out_*.9))*(1.-smoothstep(.78,1.,dn));
 }
 o=vec4(max(c,vec3(0.)),1.);if(!(c.r<1e4&&c.g<1e4&&c.b<1e4))o=vec4(0.);}`;

/* the boards: smoked glass that catches the light of its own lamps, bright on the cut edges */
export const BD_V = `precision highp float;precision highp int;uniform mat4 uM[20],uVP;uniform vec4 uBd[20];uniform vec4 uOp;uniform float uFl;uniform vec3 uCam,uFwd;out vec2 c;flat out int b;out vec3 wp;flat out vec4 bd;
void main(){int k=gl_VertexID-(gl_VertexID/6)*6;b=gl_VertexID/6;bd=uBd[b];vec2 p=k==0?vec2(-1.,-1.):k==1?vec2(1.,-1.):k==2?vec2(1.,1.):k==3?vec2(-1.,-1.):k==4?vec2(1.,1.):vec2(-1.,1.);
 c=p*32.7;vec4 w=uM[b]*vec4(c*.03125,0.,1.);if(uOp.w>.5)w.y=2.*uFl-w.y;wp=w.xyz;gl_Position=uVP*w;if(bd.x<=0.||b>=16)gl_Position=vec4(9.,9.,9.,1.);}`;
export const BD_F = `precision highp float;precision highp int;in vec2 c;flat in int b;in vec3 wp;flat in vec4 bd;uniform sampler2D uG;uniform vec4 uOp;uniform float uAtt,uFl,uEdge,uSurf;uniform vec3 uCam,uFwd;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 g=clamp(c+32.,vec2(1.),vec2(63.));vec2 uv=(vec2(float(b-(b/4)*4),float(b/4))*64.+g)/vec2(256.,320.);vec3 s=texture(uG,uv).rgb;vec3 L=vec3(1.,.024,.010)*s.r+vec3(1.,.37,.012)*s.g;
 float d=dot(wp-uCam,uFwd);if(d<.02)discard;vec2 a=abs(c);float m=max(a.x,a.y);vec2 fw=fwidth(c);float f=max(fw.x,fw.y);
 vec2 ed=(32.7-a)/max(fw,vec2(1e-4));float e=1.-smoothstep(.6,1.9,min(ed.x,ed.y));
 vec2 cell=floor(c+32.);float tex=.72+.28*h2(cell*vec2(1.,.13)+float(b));float gr=1.-smoothstep(.0,.10+f*.8,min(abs(fract(c.x+.5)-.5),abs(fract(c.y+.5)-.5)));gr*=1.-smoothstep(.12,.45,f);
 float at=exp(-max(0.,d-uOp.x)*uAtt);
 vec3 col=L*uSurf*tex*(1.+.8*gr)*at;
 col+=(L*1.5+vec3(.022,.0075,.0055))*e*uEdge*at*(.6+.4*c.y/32.);
 col+=vec3(.0006,.00026,.00022)*uSurf*at;
 if(uOp.w>.5)col*=.32*exp(-(uFl*2.-wp.y-uFl)*0.-max(0.,uFl-wp.y)*.5);
 o=vec4(col*bd.x,1.);}`;

/* the floor of the dark room */
export const FL_V = `precision highp float;uniform mat4 uVP;uniform float uFl;uniform vec3 uCam;out vec3 w;void main(){int k=gl_VertexID;vec2 p=k==0?vec2(-1.,-1.):k==1?vec2(3.,-1.):vec2(-1.,3.);p=k==0?vec2(-1.,-1.):k==1?vec2(1.,-1.):k==2?vec2(1.,1.):k==3?vec2(-1.,-1.):k==4?vec2(1.,1.):vec2(-1.,1.);w=vec3(p.x*60.,uFl,p.y*60.);gl_Position=uVP*vec4(w,1.);}`;
export const FL_F = `precision highp float;in vec3 w;uniform vec4 uPl[4],uPc[4];uniform vec3 uCam;uniform float uFa;out vec4 o;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=normalize(uCam-w);vec3 c=vec3(0.);float n=vn(w.xz*3.)*.5+vn(w.xz*11.)*.3+vn(w.xz*vec2(60.,7.))*.2;for(int i=0;i<4;i++){vec3 l=uPl[i].xyz-w;float d2=dot(l,l);vec3 L=l/sqrt(d2);vec3 h=normalize(L+v);float s=pow(max(h.y,0.),mix(60.,200.,n));c+=uPc[i].rgb*(max(L.y,0.)*.10*(.6+.8*n)+s*.5*(.5+n))/(uPl[i].w+d2);}
 float far=exp(-length(w-uCam)*.05);o=vec4(c*uFa*far,1.);}`;

export const FINISH = `uniform float uT,uVg,uEx,uD;uniform sampler2D uDS;
vec3 finish(vec3 c,vec2 uv){vec2 p=uv-.5;c*=uEx*(1.-uVg*dot(p,p)*1.5);
 float l=max(c.r,max(c.g,c.b));float m=l*(1.+.05*l)/(1.+.50*l+.05*l*l);vec3 hue=c/max(l,1e-4);/* the hue stays, very strong light turns pale as on film */
 float pale=smoothstep(1.8,8.,l)*.66;vec3 x=mix(hue,vec3(1.,.80,.64),pale)*m;x=mix(12.92*x,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));
 vec2 fc=gl_FragCoord.xy;float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715))));float g=fract(sin(dot(fc+uT,vec2(12.9898,78.233)))*43758.5453);
 x+=vec3(.0315,.0275,.0275)*(1.-x);x+=(n-.5)/255.+(g-.5)*.012*(.4+x.r);
 if(uD>.5){vec4 z=texture2D(uDS,uv);if(uD<1.5)return z.rgb;if(!(l<1e5))return vec3(1.,0.,1.);if(uD<2.5)return texture2D(a,uv).rgb*3.;}return x;}`;
