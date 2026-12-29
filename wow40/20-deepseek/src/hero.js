// The 160,000 grains. One set of points, eight things to be: 1 whale, 2 falling column, 3 snow, 4 field of parameters, 6 wake, 7 pod, 8 stream to the door.
import { COMMON, WHALE } from './glsl.js';
const FLOOR = `
// the floor of the sea: page 3 stands on it, and the same 1,600 squares of grains rise to be the field of page 4
const vec2 HEAP=vec2(9.,-14.);
float floorH(vec2 g){ vec2 a=g-vec2(21.,-21.),b=g-vec2(-27.,-25.); return 1.0*sin(g.x*.12+1.3*sin(g.y*.10))+.5*sin(g.y*.27+g.x*.08)+.20*sin(g.x*.85+g.y*.5+2.*sin(g.y*.22))+3.4*exp(-(a.x*a.x/150.+a.y*a.y/70.))+1.6*exp(-(b.x*b.x/220.+b.y*b.y/60.)); }
float heapH(float r){ return 3.5*exp(-r*r/17.); }
`;
/* a, b: the two things that a page turn joins. One program for every two; with all eight in one program Windows needed two seconds to translate it */
export const HERO_VERT = (a, b) => `#define uA ${a}
#define uB ${b}
` + COMMON + WHALE + FLOOR + `
attribute vec3 aN;attribute vec4 aM,aR;attribute float aI;
uniform mat4 uM;uniform float uMix,uSwirl,uT,uPx,uLampI,uBio,uFront,uCount,uScore,uDoorOpen;uniform vec3 uLamp,uMouse,uDoorW,uSwDir,uFl;uniform vec4 uRip;uniform vec2 uGate;uniform float uGn,uPart,uFin;uniform sampler2D uCells;
uniform vec2 uOrd;varying vec3 vC;float gO;
const vec3 CY=vec3(.12,.8,1.),GR=vec3(.35,.93,.55),WA=vec3(1.,.62,.27);
vec3 g1(){return mix(CY,GR,step(.86,aR.w));}
float gr1(){return aR.z*aR.z;}
float twinkle(){float ph=fract(aR.x+uT*(.05+.05*aR.y));return smoothstep(0.,.006,ph)*smoothstep(.03,.012,ph);}
void shape(int id,out vec3 w,out vec3 c,out float s,out float f){
  f=1.; gO=aR.w; float gr=aR.z*aR.z,big=pow(aR.y,5.);
#if uA==1||uB==1
  if(id==1){ gO=clamp(aM.w*1.12,0.,1.); vec3 p=position,n=aN;gS=uSwim;gF=uFlap;whaleDeform(p,n,aM.x,aM.y);w=(uM*vec4(p,1.)).xyz;float sc=length(uM[0].xyz)/30.;n=normalize(mat3(uM)*n);vec3 v=normalize(cameraPosition-w);
    float nv=dot(n,v),rim=pow(1.-clamp(nv,0.,1.),2.),lit=twinkle();f=smoothstep(-.05,.2,nv);
    vec3 l=uLamp-w;float d2=dot(l,l),lam=max(0.,dot(n,normalize(l)))*uLampI/(d2+.6),nr=uLampI*exp(-d2/22.)*.055;
    float band=.5+.5*sin(aM.w*13.-uT*.8+2.2*sin(position.x*7.+position.y*20.)),wave=.10+.90*band*band;
    float st=clamp((aM.z-.3)*1.1,0.,1.),fr=uFront-aM.w-.05*aR.w,aw=smoothstep(0.,.03,fr),spark=aw*exp(-fr*13.);
    float dim=(.03+.55*st)*(.25+1.1*gr)*(.12+wave)+rim*(.10+.75*gr)*(.35+.65*wave)+.06*max(0.,n.y)*gr;
    c=mix(vec3(.012,.16,.36),vec3(.08,.72,1.),clamp(st*.7+rim*.5+wave*.25,0.,1.))*dim*1.15;
    c+=g1()*lit*(.5+.9*st+7.*big)*(.25+.75*wave);
    c=c*aw*uBio+vec3(.25,.85,1.)*spark*(.15+2.*gr)*uBio+WA*lam*(.10+1.3*st+.5*gr)*1.6+vec3(.10,.7,.85)*nr*step(.72,aR.x)*(.3+2.*gr); if(aM.x>.5)c*=uFin; // the lamp wakes the skin that is near
    s=(.030+.05*max(lit*(.4+2.*big),spark*gr)+.012*st)*sc;w+=v*.004*length(cameraPosition-w); }
#endif
#if uA==2||uB==2
  if(id==2){ float q=fract(aR.x+uT*(.030+.018*aR.y)); float y=mix(25.,-36.,pow(q,1.2)); float R=1.9+10.*q*q+4.5*exp(-(25.-y)*.30); float a=aR.z*6.283+y*.20+uT*.12; float r=pow(aR.w,.6)*R;
    float lump=vn(vec2(a*1.2,y*.22+uT*.55)); w=vec3(18.5+cos(a)*r,y,-8.+sin(a)*r); w+=swirl(w*.30+vec3(0.,uT*.5,0.),uT*.6)*(.25+2.3*q);
    vec2 d=w.xy-uMouse.xy; w.xy+=normalize(d+.001)*exp(-dot(d,d)/14.)*3.4*uMouse.z;
    float top=smoothstep(-34.,24.,y); c=mix(vec3(.02,.13,.24),vec3(.30,.62,.72),top*top)*(.03+.55*gr*gr)*(.15+1.5*smoothstep(.35,.85,lump))*(.35+1.3*top)*1.25; s=.045+.05*gr; }
#endif
#if uA==3||uB==3
  if(id==3){ float cell=floor(aI/100.),k=aI-cell*100.; vec2 cc=vec2(mod(cell,40.),floor(cell/40.)); vec2 j=vec2(mod(k,10.),floor(k/10.))+.5+(aR.xy-.5)*1.15; vec2 g=((cc*10.+j)/400.-.5)*vec2(88.,58.); float h=floorH(g); vec2 hp=g-HEAP; float hr=length(hp);
    gO=clamp(hr/52.,0.,1.); w=uFl+vec3(g.x,h,g.y); vec3 n=normalize(vec3(h-floorH(g+vec2(.5,0.)),.5,h-floorH(g+vec2(0.,.5)))); vec3 l=uLamp-w; float d2=dot(l,l); float lam=max(0.,dot(n,normalize(l+vec3(0.,1.5,0.)))); float D=length(cameraPosition-w);
    float gl=exp(-hr*.17)*(.35+.65*max(0.,dot(n,normalize(vec3(-hp.x,3.,-hp.y))))); float tw=twinkle();
    c=mix(vec3(.02,.15,.24),vec3(.06,.36,.48),smoothstep(-1.5,2.5,h))*(.30+1.0*gr)*(.35+.9*n.y*n.y)*.62+WA*lam*uLampI*(.10+.9*gr)*3.2/(d2+40.)+vec3(1.,.55,.20)*gl*(.12+1.1*gr)*.85+vec3(.2,.9,1.)*tw*big*2.; c*=exp(-max(0.,D-20.)*.034)*smoothstep(31.,26.,-g.y+2.*aR.w); s=.070+.045*gr; }
#endif
#if uA==4||uB==4
  if(id==4){ float cell=floor(aI/100.),k=aI-cell*100.; vec2 cc=vec2(mod(cell,40.),floor(cell/40.)); vec4 t=texture2D(uCells,(cc+.5)/40.); gO=t.r/1600.;
    vec2 j=vec2(mod(k,10.),floor(k/10.))+.5+(aR.xy-.5)*1.15; vec2 uv=(cc*10.+j)/400.-.5; 
    float on=1.-smoothstep(uCount-1.,uCount,t.r+.5),lit=0.;
    w=vec3(uv.x*88.,0.,uv.y*58.); float rd=uRip.z*62.-length(vec2((cc+.5)/40.-.5)*vec2(88.,58.)-uRip.xy); lit=mix(t.g,t.b,smoothstep(0.,1.,rd/7.-.3*aR.w))*on; float ring=exp(-rd*rd/16.)*exp(-uRip.z*1.5)*uRip.w*on; float wv=sin(w.x*.16+uT*.5+sin(w.z*.13))*1.1+sin(w.z*.24-uT*.42+w.x*.05)*.8; vec2 dm=w.xz-uMouse.xy; float ms=exp(-dot(dm,dm)/40.)*uMouse.z;
    w.y=wv+lit*(1.0+1.8*aR.z*aR.z*aR.z)+ms*2.0+ring*1.5-(1.-on)*(3.+9.*aR.w); float bl=clamp((wv+1.9)/3.8,0.,1.);
    c=mix(vec3(.012,.10,.20),vec3(.045,.38,.55),bl*bl)*(.60+1.45*gr)*(.55+1.1*bl)*on; vec4 sp=projectionMatrix*viewMatrix*vec4(w.x,0.,w.z,1.); vec2 n2=sp.xy/sp.w; float tx=max(smoothstep(.34,-.02,n2.x)*smoothstep(.12,.34,n2.y),smoothstep(-.38,-.62,n2.y)*smoothstep(.62,.30,n2.x)); tx=max(tx,smoothstep(.36,.56,n2.x)*smoothstep(.08,.26,n2.y)); c*=1.-.7*tx; c+=vec3(.10,.55,.75)*ring*(.15+1.4*gr); c+=mix(CY,vec3(.55,1.,.95),aR.y)*lit*(.60+3.2*big+1.3*gr); c+=vec3(.02,.2,.3)*ms*gr*on; c+=vec3(.010,.05,.09)*.10*(1.-on);
    s=.095+lit*(.030+.09*big); }
#endif
#if uA==6||uB==6
  if(id==6){ gO=aR.x; float dn=aR.x*360.,ph=2.30+.32*sin(uT*.3-30.); float sm=smoothstep(0.,1.,uScore); vec3 h=vec3(12.5-dn*.165,6.6-dn*.078+.75*sin(dn*.046-ph)+.35*sin(dn*.09-ph+1.),-13.+dn*.085+2.2*cos(dn*.035-ph)); 
    float a=aR.z*6.283+dn*.09,ro=(.10+dn*.0095)*pow(aR.y,.8)*(1.+.4*sin(dn*.4+uT)); vec3 o=vec3(.25*sin(a*2.),cos(a),sin(a))*ro; w=h+o+swirl(h*.7+o,uT*.4)*dn*.0011;
    float A=exp(-dn/46.),B=smoothstep(105.,107.,dn)*exp(-(dn-106.)/40.); float g=.10+1.3*gr+7.*big*twinkle();
    c=(vec3(.10,.66,1.)*(A*1.5+.07)+mix(GR,WA,.35)*B*1.9)*g*(.30+.7*exp(-aR.y*2.)); s=.035+.03*gr;
    // the scores: two standing columns, 65 to 47
    float R=step(65./112.,aR.w); float hh=mix(65.,47.,R); float yy=aR.x*hh; float a2=aR.z*6.283+yy*.25+uT*.3; float r2=(.75+.25*sin(yy*.6+uT))*sqrt(aR.y); vec3 w2=vec3(mix(2.6,7.6,R)+cos(a2)*r2,-4.7+yy*.172,sin(a2)*r2);
    float tip=smoothstep(hh-7.,hh,yy); vec3 c2=mix(vec3(.10,.66,1.),mix(GR,WA,.15),R)*(.10+.8*gr+1.1*tip)*(.25+.35*yy/hh+.5*tip); w=mix(w,w2,sm); c=mix(c,c2,sm); float gd=dn/230.-uGate.x; c*=1.-smoothstep(-.05,0.,gd); c+=vec3(1.,.62,.27)*exp(-gd*gd*900.)*gr*.9*step(uGate.x,1.05); }
#endif
#if uA==7||uB==7
  if(id==7){ float j,per; if(aI<64000.){j=floor(aI/1600.);per=1.;}else{j=40.+floor((aI-64000.)/52.3732);per=0.;}
    vec3 h=h31(j+1.),h2=h31(j*1.7+300.); gO=h2.x; float us=step(1150.,mod(j*769.,1873.));                      // exactly 1,150 and 723
    float z=per>.5?mix(13.,34.,pow(h.z,.7)):mix(30.,112.,sqrt(h.z)); float hw=z*.80+4.; float x=fract(h.x+uT*(.010+.006*h.y)*30./z+h2.x)*2.-1.;
    float yb=us>.5?mix(.16,.92,pow(h.y,.9)):mix(-.98,.13,h.y); yb+=.07*sin(x*3.+h2.y*2.+uT*.12);
    vec3 ce=vec3(x*hw,yb*z*.43,-z); float pa=0.; if(uPart>0.){ float sx=ce.x/z-.235; pa=smoothstep(0.,1.,clamp(uPart*2.-abs(sx)*.55-.25*h2.y,0.,1.)); ce.x+=(sx>0.?1.:-1.)*z*pa*(.10+.50*pa*pa); ce.y+=z*.10*pa*sin(h2.z*6.); ce.z-=6.*pa; } vec2 dm=ce.xy/z-uMouse.xy; float ms=exp(-dot(dm,dm)/.020)*uMouse.z; ce.xy+=normalize(dm+.0001)*ms*z*.16;
    vec3 p=position,n=aN; gS=vec4(uT*(1.5+h2.y)+h.x*40.,.75,.0,(h2.x-.5)*1.2); gF=vec2(-.45+.4*(h2.z-.5),.25); whaleDeform(p,n,aM.x,aM.y);
    float ya=(h2.x-.5)*.75*(1.-pa)-.1+ms*1.2*sign(dm.x)+pa*(ce.x/z>.235?.5:2.5),pt=.16*cos(x*3.+h2.y*2.)+.35*(h2.y-.5)+ms*.8*sign(dm.y),ro=(h2.z-.5)*1.3; p.yz=rot(ro)*p.yz;n.yz=rot(ro)*n.yz;p.xy=rot(-pt)*p.xy;n.xy=rot(-pt)*n.xy;p.xz=rot(ya)*p.xz;n.xz=rot(ya)*n.xz;
    float len=6.2; w=ce+p*len; vec3 v=normalize(cameraPosition-w); float nv=dot(n,v),rim=pow(1.-clamp(nv,0.,1.),2.); f=smoothstep(-.1,.25,nv); float st=clamp((aM.z-.3)*1.1,0.,1.);
    float ed=smoothstep(1.,.93,abs(x)); float fog=exp(-max(0.,z-18.)*.017); vec3 k=us>.5?vec3(1.,.60,.24):mix(vec3(.08,.66,1.),vec3(.25,.95,.75),h2.y*h2.y);
    c=k*(per>.5?(.08+.8*st)*(.3+1.1*gr)+rim*1.3+7.*twinkle()*big:(.42+.9*st+.7*rim))*ed*fog*(per>.5?2.3:1.); s=per>.5?.048:.12; vec4 sp=projectionMatrix*viewMatrix*vec4(w,1.); vec2 n2=sp.xy/sp.w*vec2(640.,-360.)+vec2(640.,360.); float tx=smoothstep(560.,430.,n2.x)*smoothstep(170.,130.,n2.y)+smoothstep(760.,620.,n2.x)*smoothstep(490.,525.,n2.y)+smoothstep(620.,700.,n2.x)*smoothstep(490.,525.,n2.y)*smoothstep(1190.,1140.,n2.x); c*=1.-.84*clamp(tx,0.,1.); float gd=uGate.y-length(w-uLamp)-5.*h.x; c*=smoothstep(0.,9.,gd); c+=k*exp(-gd*gd*.02)*step(0.,gd)*(.3+st)*.8*step(uGate.y,900.); }
#endif
#if uA==8||uB==8
  if(id==8){ float q=fract(aR.x+uT*(.035+.045*aR.y)); float e=1.-pow(1.-q,1.6); vec2 a=vec2(aR.z*6.283+q*2.2,sqrt(aR.w)); vec3 st=vec3(cos(a.x)*a.y*46.,sin(a.x)*a.y*30.-3.,14.); vec3 en=uDoorW+vec3((aR.z-.5)*12.*uDoorOpen,(aR.w-.5)*24.,-4.);
    w=mix(st,en,e)+swirl(st*.09+vec3(0.,0.,q*5.),uT*.3)*3.4*sin(q*3.1416)*(.4+.6*aR.y); float on=step(aR.y*.97,uDoorOpen); float near=smoothstep(.45,1.,e);
    c=mix(g1()*.55,vec3(1.,.66,.30),near)*(.03+.32*gr+2.0*big*twinkle())*smoothstep(0.,.12,q)*smoothstep(.985,.60,e)*(.35+.9*near)*mix(.03,1.,on); s=.045+.05*gr+.06*near*gr; }
#endif
}
void main(){
  vec3 wa,ca,wb,cb;float sa,sb,fa,fb; float oa=0.; if(uMix<1.){shape(uA,wa,ca,sa,fa);oa=gO;} else {wa=vec3(0.);ca=vec3(0.);sa=0.;fa=0.;} float q=0.;
  if(uMix>0.){ shape(uB,wb,cb,sb,fb); if(uMix>=1.){wa=wb;ca=cb;sa=sb;fa=fb;} else {
#if uA==2&&uB==3
    // the column falls to the floor and runs out over it
    float d=.42*clamp((25.-wa.y)/61.,0.,1.)*-1.+.42+.50*gO+.08*aR.y; float r=clamp(uMix*2.-d,0.,1.),qf=clamp(r/.5,0.,1.),qs=clamp((r-.36)/.64,0.,1.),qo=1.-pow(1.-qs,2.4),m=sin(qs*3.14159);
    vec3 g=vec3(mix(wa.xz,wb.xz,qo),0.).xzy; g.y=mix(mix(wa.y,uFl.y+1.5+2.*aR.z,qf*qf),wb.y,qs*qs)+m*(.6+5.*aR.w*aR.w)*(1.-.6*gO); g+=swirl(g*.22,uT)*m*1.1; wa=g; ca=mix(ca,cb,qs)*(1.+.7*m)+vec3(1.,.62,.30)*m*gr1()*.18; sa=mix(sa,sb,qs); fa=mix(fa,fb,qs); } }
#else
    float d=uOrd.x<.5?oa:gO; if(uOrd.y>.5)d=1.-d; d=mix(d,aR.y,.16); q=clamp(uMix*2.25-d*1.25,0.,1.); q=q*q*(3.-2.*q); float m=sin(q*3.14159); 
      vec3 cen=mix(wa,wb,q); wa=cen+(swirl(cen*.11+aR.xyz*.5,uT*.5)*3.2+uSwDir*(aR.x-.3))*m*uSwirl; ca=mix(ca,cb,q)*(1.+.5*m)+vec3(.04,.30,.42)*m*aR.z*aR.z*.35; sa=mix(sa,sb,q); fa=mix(fa,fb,q); fa=max(fa,m*.8); } }
#endif
  vec4 mv=viewMatrix*vec4(wa,1.); float D=max(.001,-mv.z); gl_Position=projectionMatrix*mv; float s=sa*uPx/D,k=min(1.,s/1.5); vC=uGn*ca*fa*k*k*smoothstep(.25,1.2,D); gl_PointSize=clamp(s,1.5,26.*uPx/1000.); if(fa<=0.||mv.z>-.2||max(vC.r,max(vC.g,vC.b))<.0006)gl_Position=vec4(2.,2.,2.,1.);
}`;
export const HERO_FRAG = `varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=1.-r;gl_FragColor=vec4(vC*a*a*1.4,1.);}`;
// the 5,890 lights of page 2: long drops of warm light in the same column; they land on the floor of page 3 and on its letters
export const COIN_VERT = COMMON + FLOOR + `attribute vec4 aR,aT;uniform float uT,uPx,uAmt,uPx1,uS,uGo;uniform vec3 uMouse,uFl;uniform vec2 uTan;uniform vec4 uTr[24];varying vec3 vC;varying float vS;
void main(){ float q=fract(aR.x+uT*(.055+.03*aR.y)); float y=mix(24.,-34.,pow(q,1.45)); float R=1.+5.6*q*q; float a=aR.z*6.283+y*.14; float r=pow(aR.w,.55)*R; vec3 w=vec3(18.5+cos(a)*r,y,-8.+sin(a)*r); w+=swirl(w*.22+vec3(0.,uT*.3,0.),uT*.4)*(.1+1.6*q);
  vec2 d=w.xy-uMouse.xy; w.xy+=normalize(d+.001)*exp(-dot(d,d)/14.)*3.8*uMouse.z; float s=clamp(uS*2.-.62*(y+34.)/58.-.38*aR.w,0.,1.),lt=step(.5,aT.w); vec3 t=vec3(aT.x+HEAP.x,0.,aT.z+HEAP.y); t.y=floorH(t.xz)+heapH(length(aT.xz))*aT.y+.1; 
  float go=clamp(uGo*1.5-.5*aR.x,0.,1.); t.xz+=normalize(aT.xz+.01)*go*go*(16.+34.*aR.y); t.y+=1.4*sin(go*3.14)*aR.z; t+=uFl; float sx=smoothstep(.15,1.,s);
  w=mix(vec3(mix(w.x,t.x,sx),mix(w.y,t.y,s*s),mix(w.z,t.z,sx)),w,lt*step(s,0.)); vec4 mv=viewMatrix*vec4(w,1.); if(lt>.5&&s>0.){ vec3 lp=vec3((aT.x/640.-1.)*uTan.x,(1.-(aT.y+go*go*500.)/360.)*uTan.y,-1.)*18.; mv.xyz=mix(mv.xyz,lp,s*s); }
  float D=-mv.z; gl_Position=projectionMatrix*mv; float sz=(.10+.16*aR.y*aR.y)*uPx/D*mix(1.,mix(1.15,.62,lt),s); float len=mix(1.6+3.2*(1.-q),1.,smoothstep(.75,1.,s)); vS=len; sz=max(sz,1.5*uPx1); gl_PointSize=min(sz*len,110.);
  float tw=.55+.45*sin(uT*(.8+1.6*aR.y)+aR.z*40.); vC=mix(vec3(1.,.62,.25),vec3(1.,.86,.62),aR.y*aR.y)*mix((.30+2.0*pow(aR.z,6.))*smoothstep(0.,.04,q)*smoothstep(1.,.86,q),(.16+1.7*pow(aR.z,5.)*tw)*mix(.75,1.3,lt),smoothstep(.0,.8,s))*(1.-go*go)*uAmt; if(lt>.5&&s>=1.){ float hd=0.; for(int i=0;i<24;i++){ vec2 e=aT.xy-uTr[i].xy; hd=max(hd,exp(-dot(e,e)/4600.)*(1.-smoothstep(1.7,4.8,uTr[i].z))); } vC*=1.-min(1.,hd*1.5); } if(uAmt<=0.||D<.3||go>=1.)gl_Position=vec4(2.,2.,2.,1.); }`;
export const COIN_FRAG = `varying vec3 vC;varying float vS;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;float y=q.y*.5+.5;float yy=y*vS,x=q.x*vS*.5;float hd=max(0.,1.-dot(vec2(x,yy-.5),vec2(x,yy-.5))*4.);float wd=mix(.34,.05,y);float tl=max(0.,1.-x*x/(wd*wd))*pow(1.-y,2.6)*step(.5,yy)*.55;gl_FragColor=vec4(vC*(hd*hd+tl)*1.7,1.);}`;
