/* One sheet of rubbery paper, printed with black and white lines. Every scene is a way to print the lines (field) and a way
 * to push the sheet up (height). A page turn mixes two of them: either the phases slide, or the two waves are laid on top of each other. */
/* The program of the sheet knows only two neighbouring pages, a and b = a + 1: with all nine in one program Windows needs ten seconds to translate it. Page 1 and the turn to 2 are one program, page 3
 * and the turn from 2 to 3 the next one, and so on. */
const common = (a, b) => `
precision highp float; precision highp int; precision highp sampler2D;
const float TAU=6.2831853;
uniform float T;
uniform vec2 uS1,uS2,uQ1,uQ2; uniform float uFr,uSweep,uFly,uHill,uLift,uRide; uniform vec3 uTrail; // Q: the two sources at the start of the ride, S: those of the cover
uniform sampler2D uTitle; uniform vec4 uTR;
uniform vec3 uWall;
uniform sampler2D uHit; uniform float uDome,uRim;
uniform float uN;
uniform float uDa,uDb,uDm,uErr,uDeep,uDot; uniform vec2 uC5;
uniform float uMir,uTw,uNumR,uSq; uniform sampler2D uNum;
uniform float uZoom; uniform vec2 uC8;
uniform float uStop; uniform vec4 uPl;
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h11(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
float h21(vec2 p){return float(hu(hu(uint(int(floor(p.x*64.+.5))+7919))^uint(int(floor(p.y*64.+.5))+104729))>>8)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y)*2.-1.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float titleSd(vec2 p){ vec2 q=(p-uTR.xy)/uTR.zw+.5; vec2 c=clamp(q,.002,.998); float o=length((q-c)*uTR.zw), k=2.*uTR.z/TITLE_W; vec2 t=texture(uTitle,c).rg-.50196;
  float f=t.x*k*TITLE_R,g=t.y*k*TITLE_G; return -mix(f,g,smoothstep(.38,.47,abs(t.x)))+o*.9; }
/* ------- height ------- */
float bell(vec2 p,vec2 c,vec2 r,float a){ vec2 q=(p-c)/r; float d=dot(q,q); return a*exp(-d*1.6); }
float hills(vec2 p){
  float t=T*.42;
  float h=bell(p,vec2(-1230,900),vec2(640,560),800.*(1.+.05*sin(t)));
  h+=bell(p,vec2(1290,980),vec2(660,600),920.*(1.+.05*sin(t+3.1)));
  h+=bell(p,vec2(-430,1240),vec2(430,360),330.*(1.+.07*sin(t+1.7))); h+=bell(p,vec2(380,1450),vec2(430,380),380.*(1.+.06*sin(t+.6)));
  h+=bell(p,vec2(-1150,1900),vec2(600,450),700.); h+=bell(p,vec2(1250,2050),vec2(650,450),760.);
  h+=bell(p,vec2(-1330,-60),vec2(360,420),300.*(1.+.07*sin(t+4.)));
  h+=bell(p,vec2(1350,40),vec2(380,420),320.*(1.+.07*sin(t+5.2)));
  return h; }
float axis(float y){ return 150.*sin(y*.0031+.4); }
float valley(vec2 p){ float m=axis(p.y), d=abs(p.x-m), w=smoothstep(40.,560.,d), sd=sign(p.x-m);
  return w*w*(3.-2.*w)*(470.+250.*sin(p.y*.0072+sd*1.4+.8)+90.*sin(p.x*.011+p.y*.004))*smoothstep(-760.,-1300.,p.y); }
float swell(vec2 p,vec2 a,vec2 b){ return sin(length(p-a)*.021-T*.5)+sin(length(p-b)*.021-T*.5); }
float height1(vec2 p){ vec2 bq=abs(p-vec2(-10.,95.))-vec2(850.,330.); float sd=length(max(bq,0.))+min(max(bq.x,bq.y),0.)-40., calm=smoothstep(-20.,150.,sd);
  float sw=swell(p,uS1,uS2); if(uRide>.5){ float q=smoothstep(-1250.,-650.,p.y); sw=mix(swell(p,uQ1,uQ2),sw,q); }
  return uHill*hills(p)*smoothstep(0.,240.,sd)+(uFly>0.?uFly*valley(p):0.)+uLift*sw*9.*calm; }
vec4 dome(vec2 p){ // lattice 15 x 7: local xy, r, id
  vec2 g=p/86.+vec2(7.5,3.5); vec2 id=clamp(floor(g),vec2(0),vec2(14,6)); vec2 q=(g-id-.5)*86.; return vec4(q,length(q)/36.,id.y*15.+id.x); }
vec2 hit(float id){ return texelFetch(uHit,ivec2(int(mod(id,15.)+.5),int(id/15.+.001)),0).rg; }
float height3(vec2 p){ vec4 d=dome(p); float n=h11(d.w); vec2 c=hit(d.w); vec2 w=vec2(sin(T*1.1+n*40.),cos(T*.9+n*70.))*3.*(1.-c.x); float r=length(d.xy+w)/33.8; float k=max(0.,1.-r*r); // the steep foot stays inside the black rim, where the mesh cannot be seen
  return uDome*(34.*pow(k,.72)*(1.+.13*sin(T*1.3+n*50.))*(1.-.86*c.x)); }
float height5(vec2 p){ float r=length(p-uC5); return -uDeep*exp(-r*r/57800.)+13.*cos(r*TAU/170.-T*.5)*smoothstep(700.,200.,r)*smoothstep(0.,130.,r); }
float height7(vec2 p){ float far=smoothstep(60.,1300.,p.y); return 6.*sin(p.y*.013+T*.35+sin(p.x*.003)*1.2)+5.*sin(p.x*.008-T*.3+p.y*.004)+far*(78.*sin(p.x*.0036+T*.13+p.y*.0011)+58.*sin(p.x*.0021-T*.1+2.+p.y*.0026)+45.); }
float height8(vec2 p){ float r=length(p-uC8)*uZoom; return 26.*smoothstep(278.,262.,r); }
float height(int id,vec2 p){
  ${[a, b].filter(n => n % 2 && n < 9).map(n => `if(id==${n}) return height${n}(p);`).join(' ')} return 0.; }
`;
const vert = (a, b) => common(a, b) + `
uniform int uA,uB; uniform float uEg,uEh; uniform vec4 uRa,uRb; uniform vec3 uWa,uWb;
out vec2 vP; out vec3 vN; out vec3 vW;
vec2 place(vec2 u,vec4 r,vec3 w){ float v=u.y+w.x*(u.y*u.y-1.)*.5; return vec2(r.x+u.x*r.z*(1.+w.y*(v+1.)*.5),r.y+v*r.w); }
float hh(vec2 p){ float a=uEh<1.?height(uA,p):0.; if(uA==uB) return height(uA,p); return mix(a,uEh>0.?height(uB,p):0.,uEh); }
vec2 sway(float id){ float n=h11(id); vec2 c=hit(id); return vec2(sin(T*1.1+n*40.),cos(T*.9+n*70.))*3.*(1.-c.x); } // as in height3
void main(){ vec2 u=position.xy; float how=position.z; vec2 p=how<.5?mix(place(u,uRa,uWa),place(u,uRb,uWb),uEg):how<1.5?u:how<2.5?u-sway(dome(u).w):uC8+u/uZoom; float e=2.5; float h=hh(p);
  float hx=hh(p+vec2(e,0)),hy=hh(p+vec2(0,e)); vN=normalize(vec3(h-hx,h-hy,e)); vP=p; vW=vec3(p,h); gl_Position=projectionMatrix*viewMatrix*vec4(p,h,1.); }`;
const frag = (a, b) => { const hard = [a, b].some(n => n === 3 || n === 8); return common(a, b) + `
uniform int uA,uB; uniform float uE,uSup,uRate,uEh,uOff,uMn,uNight,uDim,uPr,uDawn; uniform vec2 uNd; /* uDawn: from page 7 to 8 the day opens as a circle around the lock */ uniform vec2 uPx; uniform vec3 uEye; uniform vec4 uBall; uniform vec4 uSkyFog;
uniform vec4 uIs[8]; uniform vec4 uIp[8]; // islands: centre, half size ; radius, soft, polarity, weight
in vec2 vP; in vec3 vN; in vec3 vW; out vec4 o;
struct F{float f,s,b,x,m,n;};
float ring(float d){ return 24.*log(1.+d/(24.*44.)); }
float gOl=1.,gF2=0.,gW2=0.; // how far the title floor has gone quiet ; phase and weight of the start pattern
void pat(vec2 p,vec2 s1,vec2 s2,float fr,float fan,out F r){ float d1=length(p-s1),d2=length(p-s2); float a=ring(d1)-T*.08,b=ring(d2)-T*.08+.5;
  float w1=smoothstep(fr,fr-60.,d1),w2=smoothstep(fr,fr-60.,d2),w=min(w1,w2);
  r.f=(a+b)*.5+vW.z*.004; r.s=clamp(cos(TAU*(a-b)*.5*mix(1.,fan*(1.-.6*smoothstep(700.,1700.,d1+d2-length(s1-s2))),smoothstep(30.,560.,d1+d2-length(s1-s2))))*1.9,-1.,1.)*w;
  r.x=(w1-w)*cos(TAU*a)+(w2-w)*cos(TAU*b); r.b=-1.2*(1.-max(w1,w2)); float dt=min(d1,d2); r.m=clamp((15.-dt)*.4,-3.,3.); r.n=max(clamp(abs(dt-22.)-6.,-3.,3.),-3.+6.*step(30.,dt)+3.*step(dt,16.)); }
F f1(vec2 p){ float sd=titleSd(p); F r; pat(p,uS1,uS2,9999.,.3,r);
  vec2 bq=abs(p-vec2(-20.,104.))-vec2(800.+.2*p.y,372.); float bx=length(max(bq,0.))+min(max(bq.x,bq.y),0.), ol=smoothstep(0.,1.,(uSweep-p.x)/300.); gOl=ol;
  r.b+=ol*2.2*(1.-smoothstep(44.,118.,min(sd,bx+44.))); r.s*=mix(1.,.55+.45*smoothstep(0.,120.,sd),ol);
  float nt=clamp((sd-mix(-17.,-1.,ol))*.3,-3.,3.); if(ol<=0.) nt=3.; r.n=min(r.n,nt);
  if(uRide>.5){ float q=smoothstep(-1250.,-650.,p.y); if(q<1.){ F g; pat(p,uQ1,uQ2,uFr,.62,g); gF2=g.f; gW2=1.-q; r.x=r.x*q+(1.-q)*(g.s*cos(TAU*g.f)+g.x); r.s*=q; r.b=mix(g.b,r.b,q); r.m=max(mix(-3.,r.m,q),mix(-3.,g.m,1.-q)); r.n=min(mix(3.,r.n,q),mix(3.,g.n,1.-q)); }
    float t=uTrail.z*(1.-smoothstep(uTrail.y*.35,uTrail.y,abs(p.x-axis(p.y))))*smoothstep(uTrail.x+20.,uTrail.x-150.,p.y); r.b+=t*2.3; gOl=max(gOl,t); }
  return r; }
F f2(vec2 p){ F r; float x=p.x-uWall.x,L=uWall.y; float amp=x<0.?1.:x<L?exp(-uWall.z*x):exp(-uWall.z*L);
  vec2 c=vec2(uWall.x+L*.5,uPl.y); float R=length(p-c); float env=smoothstep(338.,324.,R);
  r.f=p.x/30.-T*.05; r.x=0.; r.m=-3.; r.n=3.; float in1=step(0.,x)*step(x,L);
  r.s=mix(1.,-1.,in1); float a=amp*env; r.b=mix(-1.+a*1.0,1.-a*1.0,in1)-(1.-env)*(1.-in1)*.4+(1.-env)*in1*.4; return r; }
F f3(vec2 p){ F r; vec4 d=dome(p); float n=h11(d.w),n2=h11(d.w+9.); vec2 c=hit(d.w); vec2 w=vec2(sin(T*1.1+n*40.),cos(T*.9+n*70.))*3.*(1.-c.x); vec2 q=d.xy+w; float R=length(q)/36.;
  float out_=smoothstep(0.,60.,max(abs(p.x)-645.,abs(p.y)-301.));
  float an=(n-.5)*1.5+.32*sin(T*.8+n2*60.); float z=asin(clamp(dot(q,vec2(cos(an),sin(an)))/36.,-1.,1.));
  bool in_=R<1.; r.f=in_?z*1.05+n2+T*.1*(n-.5):p.y/43.; r.s=1.; r.b=-1.6*out_*(in_?0.:1.); r.x=0.; r.m=-3.; r.n=3.;
  float e=(1.-R)*36.; if(!in_&&e>-4.) r.n=mix(3.,-1.,uRim);
  if(in_){ r.s=1.-c.x; r.b=(c.y*2.-1.)*c.x*1.4; r.m=clamp((4.6*uRim-e)*.8-3.*(1.-uRim),-3.,3.); }
  return r; }
F f4(vec2 p){ F r; r.f=abs(p.x*.94+p.y*.33)/36.-T*.02; r.s=1.; r.b=-.3; r.x=0.; r.n=3.; float m=-3.; float gx=(p.x+640.)/1280.;
  for(int i=1;i<9;i++){ float fi=float(i); float on=clamp(uN-fi,0.,1.); on*=smoothstep(0.,.1,gx-.4-fi*.062); float a=fi*2.399+.3; vec2 d=vec2(cos(a),sin(a)); float P=30.+4.*sin(fi*3.7);
    m=max(m,cos(TAU*(dot(p,d)/P+T*.015*(mod(fi,2.)*2.-1.)))-.5-2.2*(1.-on)); }
  r.m=m; return r; }
float lat(vec2 p,float d){ float c=430./d; vec2 g=p/c+d*.5; vec2 i=clamp(floor(g),vec2(0),vec2(d-1.)); vec2 q=(g-i-.5)*c; return length(q)-c*.31*uDot; }
F f5(vec2 p){ F r; vec2 q=p-uC5; float R=length(q); float e=uErr; vec2 k=q*.012; float nz=vn(k+T*.12)+.6*vn(k*2.3-T*.1+7.);
  r.f=R/42.-T*.05+e*nz*1.05; r.s=1.; float Re=length((p-uC5)*vec2(.92,p.y>uC5.y?1.12:1.62)); r.b=-.86*smoothstep(240.,600.,Re)-1.2*smoothstep(560.,690.,Re); r.x=0.; r.m=-3.; r.n=3.;
  float l=mix(lat(q,uDa),lat(q,uDb),uDm); if(uDot<.02) l=9.; r.s=clamp(l*.35,-1.,1.); return r; }
F f6(vec2 p){ F r; float R0=length(p); p.x*=uSq; float R=max(length(p),1.),rt=uTw*.3+T*.009,a=atan(p.y,p.x)+rt; float w=TAU/uMir; a=abs(mod(a,w)-w*.5); vec2 q=R*vec2(cos(a),sin(a));
  float an=a-w*.25; float X=log(R/250.)/.66-.2-uTw*.8-.12*sin(T*.11)+1.5*mod(floor((atan(p.y,p.x)+rt)/w),3.), Y=tan(an)/.33; // numbers run outwards and grow with the distance
  vec2 u=vec2(fract(X/4.5),Y*.5+.5); float n=(texture(uNum,u).r-.5)*2.*(step(abs(Y),.98)*2.-1.<0.?0.:1.); if(abs(Y)>.98) n=-1.; n-=1.6*max(smoothstep(uNumR-110.,uNumR,R0),smoothstep(190.,130.,R0)); n=max(n,-1.);
  r.f=(q.x*.86+q.y*.9)/44.-T*.05+.35*sin(uTw+T*.02+R*.004); r.s=1.; r.b=0.; r.x=0.; float px=fwidth(n)+1e-4; r.m=clamp(n*7.,-3.,3.); r.n=clamp(max(n*7.,(-n-.34)*9.),-3.,3.); return r; }
F f7(vec2 p){ F r; float d=p.y+1000.,ys=210520./max(d,120.); r.f=10.*log(max(d,120.))+.32*sin(p.x*.0045+T*.22)*smoothstep(3000.,300.,d)+.2*sin(p.x*.011-T*.17+p.y*.006); r.s=1.; r.f-=vW.z*.012; r.b=.25+1.2*smoothstep(105.,45.,ys); r.x=0.; r.m=-3.; r.n=3.; return r; }
F f8(vec2 p){ F r; vec2 q=p-uC8; float R=length(q),z=uZoom,R0=R*z; float l=log2(z*1.0001),fr=l-floor(l); r.f=R*exp2(fr)/40.; r.x=0.; r.m=-3.; r.n=3.;
  float two=1.-smoothstep(0.,.55,fr); r.f*=1.; r.s=1.-two; r.x=two*cos(TAU*2.*r.f);
  float fl=(R0<60.374?-1.:1.)*(R0<42.69?-1.:1.); r.s*=fl; r.x*=fl; float px=1./z;
  float e=min(abs(R0-60.374),min(abs(R0-42.69),abs(R0-270.)))/z; if(R0<275.) r.m=clamp(3.2-e,-3.,3.);
  vec2 k=q*z; float ax=abs(k.x); float leg=k.y>250.?abs(length(k-vec2(0.,250.))-150.):abs(ax-150.); float sh=(leg-36.)/z; 
  if(R0>270.){ if(sh<0.&&k.y>0.){ r.f=(leg*2.+4.)/24./1.; r.s=1.; r.x=0.; r.b=0.; r.m=max(r.m,clamp(sh+5.,-3.,3.)); } else { r.s=0.; r.x=0.; r.b=-1.; if(k.y>0.) r.m=max(r.m,clamp(3.-sh*3.,-3.,3.)); } } else r.b=0.;
  return r; }
uniform vec4 uW9[2]; uniform vec4 uP9; // P: x touched, seconds since, strength, x where the two waves meet
float wv(float x){ float h=0.; for(int i=0;i<2;i++){ float d=(x-uW9[i].x)/uW9[i].z; h+=uW9[i].y*exp(-d*d)*cos((x-uW9[i].x)*.045); } float t=uP9.y; if(t>0.&&t<9.){ float d=abs(x-uP9.x),s=d-330.*t; h+=uP9.z*.5*exp(-t*.9)*exp(-s*s/12800.)*cos(s*.05)+uP9.z*.6*exp(-t*1.6)*exp(-d*d/9000.)*cos(t*7.);
    float g=smoothstep(.0,.35,t)*smoothstep(4.6,3.2,t)*uP9.z*.72; for(int i=0;i<2;i++){ float e=(x-uP9.w)-(float(i)*2.-1.)*(t-1.7)*640.; h+=g*exp(-e*e/9800.)*cos(e*.045); } } return h; }
F f9(vec2 p){ F r; float row=floor(p.y/30.+.5); float n=h11(row*1.7+3.); float live=smoothstep(n*.8,n*.8+.2,1.-uStop); r.f=p.y/30.; r.s=1.; r.b=-1.3+live*1.2; r.x=0.; r.n=3.; r.m=clamp(2.6-abs(p.y+176.-wv(p.x))*.9,-3.,3.);
  float t=uP9.y; if(t>1.2&&t<5.){ float B=smoothstep(1.2,2.1,t)*smoothstep(4.9,3.3,t); vec2 c=vec2(uP9.w,-176.),q=p-c; float R=length(q),d1=length(q-vec2(-92.,0.)),d2=length(q-vec2(92.,0.)),a=d1/27.-t*.7,b=d2/27.-t*.7+.5; float v=clamp(cos(TAU*(a-b)*.5)*1.9,-1.,1.)*cos(TAU*(a+b)*.5)-2.4*smoothstep(172.*B-70.,172.*B,R)-.02; r.m=max(r.m,v); }
  return r; }
float gIs=0.,gUg=0.;
float val(F f){ return min(max(f.s*cos(TAU*f.f)+f.b+f.x,f.m),f.n); }
float gDens=0.,gRate=0.;
/** the ink at a point of the sheet: one scene, or two on their way into each other */
float ink(vec2 p,bool full){ F b; ${a === 1 ? 'if(uB==1){ b=f1(p); gUg=b.s*cos(TAU*b.f); } else b=f2(p);' : `b=f${b}(p);`} // page ${b} stands still (page 1 has no program before it)
  if(uA==uB){ if(full){ gDens=fwidth(b.f); ${a === 1 ? 'if(uB==1&&uRide>.5) gDens=mix(gDens,fwidth(gF2),gW2);' : ''} } return val(b); }
  F a=f${a}(p); ${a === 1 ? 'gUg=a.s*cos(TAU*a.f);' : ''} b.f+=uOff; float e=uE; F m; m.f=mix(a.f,b.f,e); m.s=mix(a.s,b.s,e); m.b=mix(a.b,b.b,e); m.x=mix(a.x,b.x,e); float en=uMn<0.?e:uMn; m.m=mix(a.m,b.m,en); m.n=mix(a.n,b.n,en);
  float up=val(m), k=smoothstep(0.,1.,e), us=(val(a)*(1.-k)+val(b)*k)/max(.62,sqrt((1.-k)*(1.-k)+k*k));
  if(full) gDens=mix(fwidth(m.f),max(fwidth(a.f)*(1.-smoothstep(.12,.36,e)),fwidth(b.f)*smoothstep(.6,.9,e)),uSup);
  return mix(up,us,uSup)-2.7*smoothstep(1.3,2.9,abs(b.f-a.f)*uPr*(1.-uSup))*(uDawn<0.?1.:2.*smoothstep(uDawn+30.,uDawn-30.,length(p-uC8))-1.); } // where the lines would rush past the eye the ink runs dry instead
${hard ? `/** smooth borders for the scenes with hard edges: several looks inside one pixel */
float fine(vec2 p){ vec2 gx=dFdx(vP),gy=dFdy(vP); float s=0.; int n=uA==uB?8:2; for(int i=0;i<n;i++){ float fi=float(i),N=float(n); vec2 o=vec2(fract(fi*(n==8?.375:.5)+.5/N),(fi+.5)/N)-.5; s+=smoothstep(-.22,.22,ink(p+gx*o.x*1.25+gy*o.y*1.25,false)+gIs); } return s/float(n); }` : ''}
float rbox(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 p=vP; float u=ink(p,true),dens=gDens; float ol1=gOl;
  if(uA!=uB) dens*=uRim; ${hard ? 'if(uA==3||uA==8||uB==3||uB==8) dens*=uA==7&&dens<1.5?.3:0.; // a border is no moire' : ''}
  vec2 sp=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)*uPx.x; float flatk=0.;
  float keep=1.; ${a === 1 ? 'if(uA==1) keep=1.-ol1*(1.-smoothstep(0.,.3,uE))*(1.-smoothstep(4.,22.,titleSd(vP))); // the quiet ground for the small text never eats into the letters' : ''}
  for(int i=0;i<8;i++){ if(uIp[i].w<=.001) continue; float d=rbox(sp-uIs[i].xy,uIs[i].zw,uIp[i].x); float s=uIp[i].y; float q=1.-smoothstep(-s*.25,s,d); q*=uIp[i].w*keep; gIs+=uIp[i].z*q*6.6; flatk=max(flatk,q); } u+=gIs;
  float w=fwidth(u)*.75+1e-4; float k=smoothstep(-w,w,u); ${hard ? 'if(uA==3||uA==8||uB==3||uB==8) k=mix(k,fine(p),uA==uB?1.:.67);' : ''} k=mix(k,.5,smoothstep(.3,.62,dens)*(1.-flatk));
  vec3 N=normalize(vN); vec3 L=normalize(vec3(-.52,.36,.66)); vec3 V=normalize(uEye-vW);
  float lam=dot(N,L); float lit=smoothstep(-1.,.62,lam); lit*=lit; lit*=mix(1.,.5+.5*smoothstep(-40.,420.,vW.z),clamp(uFly,0.,1.)); lit=mix(lit,smoothstep(0.,1.,lit),.5); lit=mix(lit,1.,flatk*flatk);
  vec3 sheen=vec3(0.);
${a === 1 ? `  if(uA==1){ float ug=gUg+.12, wg=fwidth(ug)*.8+1e-4, sd=titleSd(vP); float g=(1.-smoothstep(-wg,wg,ug))*(1.-smoothstep(.3,.62,dens))*smoothstep(9.,40.,sd)*gOl*(1.-smoothstep(0.,.5,uE))*(1.-flatk); sheen=vec3(.125,.118,.158)*g*smoothstep(-.6,.6,lam); }` : ''}
  vec3 H=normalize(L+V); float sp1=pow(max(dot(N,H),0.),26.)*(1.-N.z*N.z*.96); float rim=pow(1.-max(dot(N,V),0.),3.)*(1.-N.z);
  vec3 cw=mix(vec3(.29,.27,.38),vec3(.984,.984,.972),lit), cb=mix(vec3(.016,.016,.02),vec3(.075,.07,.1),lit)+sp1*vec3(.34,.33,.4)+rim*vec3(.14,.13,.18)+sheen;
  float lamp=0.; if(uNight>0.){ float D=length(uBall.xyz-vW); lamp=uBall.w>1.?exp(-D*D/80000.):0.; float nd=uNight*smoothstep(uNd.x,uNd.y,length(uEye-vW)); cw*=mix(vec3(1.),mix(uDim*vec3(1.,.97,1.13),vec3(.86,.78,1.),lamp),max(nd,.12*uNight)); }
  if(uBall.w>1.){ vec3 d=uBall.xyz-vW; float D=length(d); float oc=clamp(dot(N,d/D),0.,1.)*uBall.w*uBall.w/(D*D); oc=clamp(oc,0.,1.);
    vec3 sh=vW-(uBall.xyz-L*dot(uBall.xyz-vW,L)); sh=(uBall.xyz-vW)-L*dot(uBall.xyz-vW,L); float s=smoothstep(uBall.w*1.05,uBall.w*.7,length(sh))*step(0.,dot(uBall.xyz-vW,L)); s=max(s*.62,oc*.9);
    cw=mix(cw,cw*vec3(.36,.27,.62),s); cb+=vec3(.12,.03,.3)*oc; }
  vec3 c=mix(cw,cb,k); float dist=length(uEye-vW); c=mix(c,vec3(uSkyFog.x)*vec3(1.,1.,.99)+vec3(.0,.0,.004),smoothstep(uSkyFog.y,uSkyFog.z,dist)*uSkyFog.w);
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.014; o=vec4(c,1.); }`; };
export const sheetOf = (a, b) => ({ vertexShader: vert(a, b), fragmentShader: frag(a, b) });
export const BALLV = `out vec3 vN,vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const BALLF = `precision highp float; in vec3 vN,vW; out vec4 o; uniform vec3 uEye; uniform float uGhost,T,uA,uFuzz; uniform float uPxs,uLy; uniform vec2 uClip;
void main(){ vec3 N=normalize(vN),V=normalize(uEye-vW),L=normalize(vec3(-.52,uLy,.66)); vec3 R=reflect(-V,N);
  bool inW=vW.x>uClip.x&&vW.x<uClip.y; if(uClip.x<9e4&&(uGhost>.5?!inW:inW)) discard;
  if(uGhost>.5){ float s=sin((gl_FragCoord.x*.5+gl_FragCoord.y)*uPxs*.42-T*1.5); float f=pow(1.-max(dot(N,V),0.),1.5); if(s<.1-f*1.5) discard; o=vec4(mix(vec3(.416,.173,1.),vec3(.7,.55,1.),f),uA); return; }
  float lam=max(dot(N,L),0.), wrap=smoothstep(-.6,1.,dot(N,L)); float fr=.04+.96*pow(1.-max(dot(N,V),0.),4.);
  float st=smoothstep(-.25,.25,sin(R.y*13.+R.x*4.)); float env=mix(.12,1.,st)*smoothstep(-.9,.3,R.z)*(.4+.6*smoothstep(-.4,.8,R.z));
  vec3 c=mix(vec3(.10,.02,.36),vec3(.416,.173,1.),wrap); c=mix(c,vec3(.55,.36,1.),pow(lam,3.)*.5); c+=env*fr*.75+env*.035; c+=vec3(1.)*pow(max(dot(R,L),0.),180.)*1.1+vec3(.7,.6,1.)*pow(max(dot(R,L),0.),14.)*.22;
  c+=vec3(.25,.18,.5)*max(-N.z,0.)*.5; c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.014; o=vec4(c,uA*(uFuzz>0.?smoothstep(0.,uFuzz,dot(N,V)):1.)); }`;

export const POLEF = `precision highp float; in vec3 vN,vW; out vec4 o; uniform float uDim; void main(){ if(uDim>.5&&fract(vW.z/17.)>.58) discard; float l=dot(normalize(vN),normalize(vec3(-.52,-.6,.5))); o=vec4(mix(vec3(.17,.16,.21),vec3(.984,.984,.972),smoothstep(-.4,.7,l))*(uDim>.5?.62:1.),1.); }`;
export const FLAGV = `uniform float T,uK,uG; out vec2 v; out float vS; float w(vec2 u){ return (sin(u.x*6.5-T*1.5+uK*1.7)+.35*sin(u.x*11.-T*2.1+u.y*2.))*u.x; } void main(){ v=uv; vec3 p=position; p.x*=uG; float a=w(uv),b=w(uv+vec2(.02,0.)); vS=(b-a)/.02; vec4 m=modelMatrix*vec4(p.x,0.,p.y+.05*a-.06*uv.x*uv.x,1.); m.y+=a*17.; m.x-=abs(a)*4.; gl_Position=projectionMatrix*viewMatrix*m; }`;
export const FLAGF = `precision highp float; uniform float T,uK,uSel; in vec2 v; in float vS; out vec4 o; void main(){ vec2 p=(v-.5)*vec2(150.,100.); float f=uK<2.5?p.y/25.+.25:uK<3.5?length(p-vec2(-20.,0.))/25.:(p.x+p.y)/32.; float u=cos(6.2831853*f),w=fwidth(u)*.8; float k=smoothstep(-w,w,u); vec2 e=min(v,1.-v)*vec2(150.,100.); k=max(k,0.); float b=min(e.x,e.y); k=b<2.5?0.:k; float l=clamp(.78+vS*.045,.3,1.); vec3 c=mix(vec3(.984,.984,.972)*mix(vec3(.62,.6,.74),vec3(1.),l),vec3(.04,.04,.045)+.08*l,k); if(uSel>.5) c=mix(c,k>.5?vec3(.416,.173,1.)*(.55+.45*l):c,1.); o=vec4(c,1.); }`;
