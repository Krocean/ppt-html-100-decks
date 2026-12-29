// The floor is one height field. Pass 1 writes the height, pass 2 its slope (and the mip chain that gives the soft shade), pass 3 lights it.
export const HEIGHT = `
precision highp float; varying vec2 vUv; uniform vec4 uD; uniform float uEdge, uT;
uniform sampler2D TX, RX;
uniform vec4 uTx;      // amp, reveal radius, reveal centre x, y
uniform float uTe;     // how strongly the still waves ring around the letters
uniform vec4 uSs;      // SSI: amp, scale, x, y
uniform vec4 uPit[3];  // x, y, radius, depth
uniform vec4 uSt;      // stairs: amp, built until x, softness, wander
uniform vec4 uPt[3];   // hills: x, y, amp, radius
uniform float uPm;     // 0 hills, 1 columns
uniform vec4 uRg;      // roots: amp, growth, ground step, -
uniform vec4 uLn;      // path along x: depth, end x, -, -
uniform vec3 uLb;      // its bends towards the pits
uniform vec4 uRd;      // path along y: depth, bend, from y, branches
float sat(float x){return clamp(x,0.,1.);}
float roadX(float y){ float u=max(0.,y+1.2); return uRd.y*(u*u*.055); }
float groove(float d,float w){ return exp(-d*d/(w*w)); }
float bank(float d){ float w=max(d/.27,0.), k=max(.16-abs(w-1.),0.), u=min(w,1.)-k*k*1.56, v=1.-sat((d-.27)/.2); return .97*u*u*(1.8-.8*u)+.03*(1.-v*v); }
vec2 field(vec2 p){
  float h=0., m=0.;
  if(uTx.x>.0005){ vec4 t=texture2D(TX,p/vec2(16.,10.)+.5); float rv=smoothstep(0.,1.5,uTx.y-length(p-uTx.zw)); t.g=length(vec3(t.g,max(abs(p)-vec2(7.95,4.95),0.)));
    float c=.5+.5*cos(t.g*7.4-uT*.55); h+=uTx.x*rv*(bank(t.a)*.62+uTe*.046*(pow(c,3.2)*2.2-.62)*exp(-t.g*.62)*smoothstep(.04,.42,t.g)); }
  if(uSs.x>.0005){ vec2 q=(p-uSs.zw)/uSs.y; if(abs(q.x)<4.&&abs(q.y)<2.4){ float d=texture2D(TX,q/vec2(16.,10.)+.5).b; h+=uSs.x*smoothstep(0.,1.,d); } }
  for(int i=0;i<3;i++){ vec4 q=uPit[i]; if(q.w>.0005){ float d=length(p-q.xy)/q.z; h-=q.w*(1.-smoothstep(.42,1.,d)); h+=q.w*.07*exp(-pow((d-1.13)/.14,2.)); } }
  if(uSt.x>.0005){ // 2012 at -6.5, one year = .77
    float y=(p.x+6.5)/.77, s=0.; for(int i=0;i<5;i++){ float a=8.+float(i)+.0; float b=smoothstep(0.,1.1,uSt.y-(a-.25)); s+=b*smoothstep(-uSt.z,uSt.z,y-a); }
    h+=uSt.x*s; float low=1.-smoothstep(6.6,7.9,y), hi=smoothstep(12.7,14.2,y)*smoothstep(12.,13.,uSt.y);
    float n=sin(p.x*1.9+1.3*sin(p.y*1.1))*sin(p.y*1.7+1.1*sin(p.x*.9+1.)); float n2=sin(p.x*1.1+1.7*sin(p.y*.7+2.))*sin(p.y*1.0+1.2*sin(p.x*.6));
    h+=uSt.w*(low*.10*n+hi*.20*n2)*(1.-smoothstep(5.4,7.2,abs(p.y))); }
  { float c=0.; for(int i=0;i<3;i++){ vec4 q=uPt[i]; if(abs(q.z)>.0005){ float d=length(p-q.xy); float g=exp(-d*d/(2.6*2.6)); float col=1.-smoothstep(q.w-.09,q.w+.05,d); h+=q.z*mix(g,col,uPm); } } }
  if(uRg.x>.0005){ vec4 t=texture2D(RX,p/vec2(16.,10.)+.5); float v=smoothstep(0.,.05,uRg.y-t.g); float one=1.-smoothstep(.096,.104,t.g); m=v*smoothstep(0.015,.05,t.r)*mix(.40,1.,one); h+=uRg.x*t.r*v*mix(.8,1.25,one); }
  if(uRg.z>.0005) h-=uRg.z*smoothstep(.05,-.05,p.y-2.2);
  if(abs(uLn.x)>.0005){ float f=0.,df=0.; for(int i=0;i<3;i++){ float x=p.x-uPit[i].x, g=uLb[i]*uPit[i].y*exp(-x*x/1.5); f+=g; df+=g*(-2.*x/1.5); }
    float d=(p.y-f)/sqrt(1.+df*df); h-=uLn.x*groove(d,.115)*smoothstep(uLn.y+.1,uLn.y-.2,p.x); }
  if(abs(uRd.x)>.0005){ float d=p.x-roadX(p.y); h-=uRd.x*groove(d,.12)*smoothstep(uRd.z-.2,uRd.z+.4,p.y);
    if(uRd.w>.001){ float all=0.; for(int k=0;k<6;k++){ float s=k<3?-1.:1., j=float(k<3?k:k-3), X=s*(4.5+j*2.4), hh=abs(p.x-X-.18*sin(p.y*.5+j*2.+s));
        for(int b=0;b<3;b++){ float y0=-3.6+float(b)*3.1+j*1.15+s*.5, v=p.y-y0; if(v>0.){ float sg=j<.5?s:(mod(float(b)+j,2.)<.5?1.:-1.); float w=v/(v+1.6); hh=min(hh,abs(p.x-X-.18*sin(p.y*.5+j*2.+s)-sg*(.36*v*w))); } } if(s>0.) hh+=(1.-smoothstep(-2.6,-.4,p.y))*.4;
        all=max(all,groove(hh,.085)); } h-=uRd.x*uRd.w*.62*all; } }
  return vec2(h,m); }
void main(){
  vec2 s=vUv*2.-1.; vec2 r=field(uD.xy+s*uD.zw); float e=max(abs(s.x),abs(s.y));
  r.x*=mix(1.,1.-smoothstep(.90,.995,e),uEdge); gl_FragColor=vec4(r,0.,1.); }`;

export const WAVES = `
precision highp float; varying vec2 vUv; uniform vec4 uD; uniform float uEdge; uniform sampler2D LX;
uniform vec4 uW[9], uCr, uRi, uDe;   // rings: x, y, age, amp ; crown ; the one big wave ; dent under the ball
float ring(vec2 p, vec4 s){
  float t=s.z, r=length(p-s.xy); if(r>2.55*t+1.3+.9*t) return 0.; float a=s.w*exp(-t*.62)*smoothstep(0.,.22,t)/(1.+.22*r); float h=0.;
  float x=r-2.55*t, w=.42+.30*t; h+=cos(3.1*x)*exp(-x*x/(w*w));
  x=r-1.75*t; w=.34+.26*t; h+=.72*cos(5.2*x)*exp(-x*x/(w*w));
  x=r-1.05*t; w=.30+.22*t; h+=.42*cos(8.4*x)*exp(-x*x/(w*w));
  return a*h; }
float crown(vec2 p){
  vec2 q=p-uCr.xy; float t=uCr.z, r=length(q), th=atan(q.y,q.x);
  float R=.42+2.05*(1.-exp(-2.1*t)), H=t/.34*exp(1.-t/.34), k=.10+.26*t;
  float sp=.62+.38*pow(abs(cos(th*8.+.6*sin(th*3.+1.))),2.2)+.16*sin(th*5.+2.);
  R+=.07*sin(th*8.+1.)*t; float d=r-R; float wall=exp(-d*d/(k*k)*(d>0.?1.2:.55));
  float bowl=-(1.-smoothstep(0.,R,r))*.55*exp(-t*1.4)*smoothstep(0.,.10,t);
  return uCr.w*(H*1.35*sp*wall+bowl); }
void main(){ vec2 c=texture2D(LX,vUv).rg; vec2 q=vUv*2.-1., p=uD.xy+q*uD.zw; float h=0., e=max(abs(q.x),abs(q.y));
  for(int i=0;i<9;i++){ vec4 s=uW[i]; if(s.w>.0008&&s.z>0.) h+=ring(p,s); }
  if(uCr.w>.001) h+=crown(p);
  if(uRi.w>.0005){ float d=length(p-uRi.xy)-uRi.z; h+=uRi.w*(exp(-d*d/.36)-.42*exp(-(d+1.15)*(d+1.15)/.42)-.25*exp(-(d-1.)*(d-1.)/.5)); }
  if(uDe.w>.0005){ float d=length(p-uDe.xy)/uDe.z; h-=uDe.w*exp(-d*d*.9); h+=uDe.w*.22*exp(-pow((d-1.9)/.5,2.)); }
  h*=mix(1.,1.-smoothstep(.90,.995,e),uEdge); gl_FragColor=vec4(c.r+h,c.g,0.,1.); }`;

export const SLOPE = `
precision highp float; varying vec2 vUv; uniform sampler2D HX; uniform vec2 px; uniform vec4 uD;
void main(){
  vec2 c=texture2D(HX,vUv).rg; vec2 s=2.*uD.zw*px;
  float a=texture2D(HX,vUv+vec2(px.x,0.)).r,b=texture2D(HX,vUv-vec2(px.x,0.)).r,u=texture2D(HX,vUv+vec2(0.,px.y)).r,d=texture2D(HX,vUv-vec2(0.,px.y)).r;
  gl_FragColor=vec4(c.r,(a-b)/(2.*s.x),(u-d)/(2.*s.y),c.g); }`;

export const COMMON = `
precision highp float;
uniform sampler2D GX; uniform vec4 uD, uB; uniform vec3 uL, uSh; uniform vec3 uShL, uShA; uniform float uEdge, uLo;
vec2 toUv(vec2 p){ return (p-uD.xy)/uD.zw*.5+.5; }
vec4 land(vec2 p,float lod){ return textureLod(GX,clamp(toUv(p),.002,.998),lod+uLo*min(lod,1.)); }
float tile(vec2 p){ p=mod(floor(p),4.); vec2 a=mod(p,2.), b=floor(p*.5); return (4.*(2.*a.x+3.*a.y-4.*a.x*a.y)+2.*b.x+3.*b.y-4.*b.x*b.y+.5)/16.; }
vec3 srgb(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float sunBall(vec3 p,vec3 L){ vec3 q=uB.xyz-p; float b=dot(q,L); if(b<-uB.w) return 1.; float d=length(q-b*L), pen=.015+max(b,0.)*uSh.y*1.15; float k=uB.w*uB.w/((uB.w+pen)*(uB.w+pen)); return 1.-k*(1.-smoothstep(max(uB.w-pen,0.),uB.w+pen,d)); }
`;

export const SHADE = COMMON + `
varying vec2 vUv; uniform vec3 uL2, uL3; uniform vec4 uBox, uBox2, uS; uniform float uTop, uLod, uFar, uMaxT, uGi; uniform int uCnt; float hit;
float march(vec3 p, vec3 L, vec4 box, int cnt){       // walks to the sun over the relief, only where there is relief
  float ca=length(L.xy); vec2 dir=L.xy/max(ca,1e-4)+vec2(1e-5,1.3e-5); float k=L.z/max(ca,1e-4), s=1., soft=uSh.y;
  vec2 a=(box.xy-box.zw-p.xy)/dir, b=(box.xy+box.zw-p.xy)/dir, lo=min(a,b), hi=max(a,b); float J=uLo>0.?tile(gl_FragCoord.xy):ign(gl_FragCoord.xy); hit=0.; float t0=max(max(lo.x,lo.y),0.), t1=min(min(hi.x,hi.y),min(uMaxT,(uTop-p.z)/k)); if(t1<=t0) return 1.;
  float in0=step(t0,1e-4);
  for(int i=0;i<34;i++){ if(i>=cnt) break; float u=(float(i)+J)/float(cnt); float t=t0+(t1-t0)*mix(u,u*mix(.45+.55*u,.16+.84*u,uGi),in0)+.012; float z=p.z+t*k; float h=land(p.xy+dir*t,clamp(log2(1.+t*soft*26.),0.,uLod)).r;
    float c=(z-h)/(t*soft+.012); if(c<s){ s=c; hit=t; } if(s<-1.) break; }
  return smoothstep(-1.,1.,s); }
void main(){ vec2 p=uS.xy+(vUv*2.-1.)*uS.zw; vec2 q=abs(p-uD.xy)/uD.zw; vec4 g=land(p,0.); float h=g.r; float steep=smoothstep(1.2,4.,length(g.yz)); if(steep>0.) g.yz=mix(g.yz,land(p,2.).yz,steep);
  if(max(q.x,q.y)>=1.) g.yz*=1.-uEdge; vec3 n=normalize(vec3(-g.yz,1.)); vec3 p0=vec3(p,h)+n*(.012+.10*steep*(1.-.8*uGi));
  float cav=((land(p,2.6).r-h)*1.6+(land(p,4.).r-h)*.85+(land(p,5.2).r-h)*.45)*(1.-.88*steep);
  float m1=march(p0,uL,uBox,uCnt), far1=hit; gl_FragColor=vec4(m1,uFar>.5?march(p0,uL2,uBox2,10):far1,uFar>.5?march(p0,uL3,uBox2,10):1.,cav); }`;

// the jittered walk is smoothed here, on the small map, not on the big picture
export const SOFT = `precision highp float; varying vec2 vUv; uniform sampler2D MR; uniform vec2 rp; uniform float uLo, uFar;
void main(){ if(uLo>0.){ // near its wall a shadow keeps its edge, far away it is smoothed
    vec4 c=texture2D(MR,vUv), s=(texture2D(MR,vUv+rp*vec2(-1.5))+texture2D(MR,vUv+rp*vec2(.5,-1.5))+texture2D(MR,vUv+rp*vec2(-1.5,.5))+texture2D(MR,vUv+rp*.5))*.25; float k=uFar>.5?1.:smoothstep(.12,.7,max(c.g,s.g)); c.r=mix(c.r,s.r,k); c.a=s.a; c.gb=uFar>.5?s.gb:vec2(1.); gl_FragColor=c; return; }
 gl_FragColor=(texture2D(MR,vUv+rp*vec2(-1.5,-.5))+texture2D(MR,vUv+rp*vec2(.5,-1.5))+texture2D(MR,vUv+rp*vec2(1.5,.5))+texture2D(MR,vUv+rp*vec2(-.5,1.5)))*.25; }`;

// what the shade is really lit by: how much sky every place sees, and the sunlight that the white walls and the floor throw back into it
export const GATHER = COMMON + `
varying vec2 vUv; uniform vec4 uS; uniform sampler2D MX;
void main(){ vec2 p=uS.xy+(vUv*2.-1.)*uS.zw; vec4 g=land(p,.6); float h=g.r+.004; vec3 n=normalize(vec3(-g.yz,1.)); float r=tile(gl_FragCoord.xy), r2, vis=0., bn=0.;
  for(int i=0;i<8;i++){ float a=(float(i)+r)*.7853982; vec2 d=vec2(cos(a),sin(a)); float nd=dot(n.xy,d), eh=atan(-nd,n.z), s=sin(eh), F0=nd*(eh*.5+.5*s*cos(eh))+n.z*.5*s*s; r2=fract(r*7.+.31+float(i)*.618034); float t=.032*(1.+.68*r2);
    for(int j=0;j<8;j++){ vec2 q=p+d*t; vec4 k=land(q,log2(1.+t*5.)); float z=k.r-h, e=atan(z,t); if(e>eh){ float L2=1./(z*z+t*t), F1=nd*(e*.5+.5*z*t*L2)+n.z*.5*z*z*L2; float sun=clamp(dot(normalize(vec3(-k.yz,1.)),uL)/uL.z,0.,3.2)*texture2D(MX,clamp((q-uS.xy)/uS.zw*.5+.5,.002,.998)).r; bn+=(F1-F0)*sun; eh=e; F0=F1; } t*=1.68; }
    vis+=nd*.7853982+n.z*.5-F0; }
  gl_FragColor=vec4(vis*.25,bn*.25,0.,1.); }`;
export const EVEN = `precision highp float; varying vec2 vUv; uniform sampler2D BR; uniform vec2 bp; uniform vec2 uEv;
void main(){ vec2 a=bp*uEv.x, b=bp*uEv.y; gl_FragColor=(texture2D(BR,vUv+a)+texture2D(BR,vUv+vec2(b.x,a.y))+texture2D(BR,vUv+vec2(a.x,b.y))+texture2D(BR,vUv+b))*.25; }`;

export const FLOOR_V = `
precision highp float; uniform sampler2D GX; uniform vec4 uD; attribute vec2 far; varying vec3 P0;
void main(){ vec2 s=position.xy; vec2 uv=clamp(s*.5+.5,.002,.998); float h=textureLod(GX,uv,0.).r; P0=vec3(uD.xy+s*uD.zw*(1.+far*14.),h); gl_Position=projectionMatrix*viewMatrix*vec4(P0,1.); }`;

export const FLOOR_F = COMMON + `
varying vec3 P0; uniform vec3 uL2, uL3, uEye; uniform sampler2D MX; uniform vec4 uS; uniform float uMany, uAo, uSss; uniform vec2 uFog; uniform vec4 uRingInk, uCont; uniform vec4 uGround; uniform vec4 uKeep[3]; uniform vec2 uKeepS[3]; uniform float uKeepH, uTone, uMach, uGi; uniform sampler2D BX, NX; uniform vec2 rp; uniform vec4 uPt[3];
void main(){
  vec3 P=P0, V=uEye-P; float dist=length(V); V/=dist;
  if(uGi>.02&&V.z>.5) for(int i=0;i<3;i++){ vec4 k=land(P.xy,0.); P+=V*uGi*clamp((k.r-P.z)/max(V.z-dot(k.yz,V.xy),.35),-.2,.2); } // the grid is coarse, the look goes on to the true surface
  vec3 paper=vec3(0.955991,0.955991,0.938578)*(1.-.14*uGi);
  float f=smoothstep(uFog.x,uFog.y,dist); 
  { vec2 sp=vec2(gl_FragCoord.x,uKeepH-gl_FragCoord.y)/uKeepH*720.; for(int i=0;i<3;i++){ vec4 k=uKeep[i]; vec2 a=uKeepS[i]; if(a.x>.001){ vec2 d=max(max(k.xy-sp,sp-k.zw),0.); f=max(f,a.x*(1.-smoothstep(0.,a.y,length(d)))); } } } // mist where words stand
  if(f>.9995){ gl_FragColor=vec4(srgb(paper)+(ign(gl_FragCoord.xy)-.5)*.6/255.,1.); return; }
  vec4 g=land(P.xy,0.); vec2 q=abs(P.xy-uD.xy)/uD.zw; float out1=step(1.,max(q.x,q.y)); 
  float steep=smoothstep(1.2,4.,length(g.yz))*(1.-uGi); vec2 mu=clamp((P.xy-uS.xy)/uS.zw*.5+.5,.003,.997); vec4 M=texture2D(MX,mu);
  if(steep>0.){ vec2 tn=normalize(vec2(-g.z,g.y)+1e-5); vec4 a=land(P.xy+tn*.05,2.), b=land(P.xy-tn*.05,2.), c2=land(P.xy+tn*.12,2.6), d=land(P.xy-tn*.12,2.6); g.yz=mix(g.yz,(a.yz+b.yz+c2.yz+d.yz)*.25,steep); // a wall is read along itself: no grain
    vec2 k=.5/uS.zw; vec4 ma=texture2D(MX,mu+tn*.07*k)+texture2D(MX,mu-tn*.07*k)+texture2D(MX,mu+tn*.16*k)+texture2D(MX,mu-tn*.16*k); M=mix(M,ma*.25,steep); } vec3 n=normalize(vec3(-g.yz*(1.-out1*uEdge),1.)); float h=P.z;
  float j=(ign(gl_FragCoord.xy)-.5)*.6;
  M.rgb=mix(M.rgb,vec3(1.),steep*.7); float cav=M.a; float ao=clamp(cav,0.,1.6)*uAo; float ridge=clamp(-cav,0.,1.);
  float w=uSh.x;
  float s1=clamp((dot(n,uL)+w)/(uL.z+w),0.,1.25), sh=M.r*sunBall(P,uL); float light=s1*sh;
  if(uMany>.001){ float a=clamp((dot(n,uL2)+w)/(uL2.z+w),0.,1.25)*M.g*sunBall(P,uL2), b=clamp((dot(n,uL3)+w)/(uL3.z+w),0.,1.25)*M.b*sunBall(P,uL3); light=mix(light,(light+a+b)/3.,uMany); }
  light=mix(light,max(light,.0)+ridge*.22,uSss);                       // milk: thin crests let the light through
  vec3 bd=uB.xyz-P; float bl=length(bd); float bao=clamp(dot(n,bd/bl),0.,1.)*uB.w*uB.w/(bl*bl); bao=min(bao,1.);
  ao+=bao*.95+clamp(-h-.25,0.,2.)*.34*uAo;
  vec3 back=normalize(vec3(-uL.xy*1.1,.75)); float form=dot(n,back)/back.z; // the sky fills the shade: its shapes stay readable
  vec3 shade=uShL*clamp(.86+.30*(form-1.)+.16*clamp(-cav,0.,1.),.45,1.25); shade*=mix(1.,mix(1.45,.42,clamp(h/3.5,0.,1.)),uTone); float pen=light*(1.-light)*4.; vec3 c=mix(shade,paper,min(light,1.)); c*=mix(vec3(1.),vec3(1.012,1.,.985),pen); c+=max(light-1.,0.)*.06;
  c*=mix(vec3(1.),uShA,1.-exp(-ao*1.25));
  if(uGi>.001){ // the first picture: sun, sky and the light the white walls give each other
    vec2 up=land(P.xy,2.6).yz; up*=min(1.,1.5/(length(up)+1e-4)); float sun1=texture2D(MX,clamp(mu+up*rp*2.,.003,.997)).r; sun1=mix(sun1,1.,smoothstep(.46,.54,h))*sunBall(P,uL); vec2 G=texture2D(BX,mu).rg;
    vec2 gr=(texture2D(NX,P.xy*.47).rg*.6+texture2D(NX,P.yx*1.31+.37).rg)*.0045*(1.-out1); vec3 m=normalize(vec3(-g.yz-gr,1.)); float s=max(dot(m,uL)+.02,0.)/(uL.z+.02)*sun1;
    s=s<1.?s:1.+.32*(1.-exp(-(s-1.)*.9)); vec3 sky=vec3(.076,.094,.132); float wall=max(smoothstep(.25,1.3,length(g.yz)),smoothstep(.30,.5,h)), see=G.r*(1.-bao*.85);
    vec3 e=(1.-sky)*s+sky*mix(see*see*see*1.5,see*1.75,wall)+vec3(.42,.385,.34)*G.g*mix(smoothstep(-.1,.5,see),1.55,wall)*(1.-bao*.6); vec2 o=vec2(.019,0.); float rim=smoothstep(.0010,.0055,g.r-.25*(land(P.xy+o,0.).r+land(P.xy-o,0.).r+land(P.xy+o.yx,0.).r+land(P.xy-o.yx,0.).r))*(1.-smoothstep(.5,1.6,length(g.yz))); e+=rim*vec3(.34,.33,.31)*(.30+.70*min(s,1.));
    c=mix(c,paper*e,uGi); }
  // gloss of wet milk
  vec3 R=reflect(-V,n); float F=.03+.97*pow(1.-max(dot(n,V),0.),5.); vec3 Hf=normalize(uL+V); float sp=pow(max(dot(n,Hf),0.),180.)*sh*(1.-smoothstep(.985,1.,n.z)); c+=sp*.35;
  { vec3 o=P-uB.xyz; float b=dot(o,R), cc=dot(o,o)-uB.w*uB.w, dd=b*b-cc; if(dd>0.&&b<0.) c*=1.-smoothstep(0.,uB.w*uB.w*.6,dd)*min(F*1.1,.7)*exp(-max(-b-sqrt(dd),0.)*1.1); }
  // underground
  if(uGround.x>.001){ float d=smoothstep(.02,-.02,P.y-2.2); float deep=clamp((2.2-P.y)/7.,0.,1.); vec3 earth=mix(vec3(0.499458,0.562317,0.655931),vec3(0.214041,0.268526,0.360937),deep); vec3 lit=c*mix(vec3(1.),earth,(1.-g.a*.93)); c=mix(c,lit,d*uGround.x); }
  // ink that lies on the floor: contour lines, the zero, the one red dot
  vec3 ink=vec3(0.003335,0.003335,0.003671);
  if(uCont.x>.001){ float f=h/uCont.y+.5, fw=fwidth(f)+1e-5; float a=abs(fract(f-.5)-.5)/fw; float big=step(.5,abs(mod(floor(f+.5),5.))); float ln=(1.-smoothstep(.55+(1.-big)*.7,1.15+(1.-big)*.9,a))*(big>.5?.34:.72); ln*=(1.-smoothstep(.5,1.1,fw))*smoothstep(.0015,.006,fw); c=mix(c,ink,ln*uCont.x*smoothstep(uCont.z,uCont.z-1.,length(P.xy-uD.xy)*1.)); }
  if(uRingInk.w>.001){ vec2 e=(P.xy-uRingInk.xy)/vec2(.76,1.); float d=length(e)-uRingInk.z, fw=fwidth(d); float a=1.-smoothstep(.016,.016+fw*1.2,abs(d)); c=mix(c,ink,a*uRingInk.w); }
  if(uMach>.001){ for(int i=0;i<3;i++){ vec2 e=P.xy-uPt[i].xy; float d=length(e), fw=fwidth(d)/.24+1e-5; if(d<1.5){ float a=atan(e.y,e.x), x=(d-.42)/.24, k=floor(x+.5); if(k>=0.&&k<=3.){ float ln=(1.-smoothstep(.6,1.5,abs(x-k)/fw))*smoothstep(-.12,.12,cos(a*(8.+4.*k))); c=mix(c,vec3(0.106539,0.187317,0.393123),ln*uMach*.6); } } } }
  c=mix(c,paper,f);
  gl_FragColor=vec4(srgb(c)+(j)/255.,1.); }`;

export const BALL_V = `precision highp float; varying vec3 P,N; void main(){ vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; N=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const BALL_F = COMMON + `
varying vec3 P,N; uniform vec3 uEye, uCx, uCy; uniform float uWord; uniform sampler2D TX;
vec3 sky(vec3 r){ // a dark studio above the white floor: one long window, the sun, a bright horizon
  float z=r.z; vec3 c=mix(vec3(.95),vec3(.045,.05,.06),smoothstep(.0,.26,z)); float a=dot(r,uL); c+=vec3(9.)*smoothstep(.985,.993,a)+vec3(.5)*smoothstep(.75,1.,a);
  vec3 u=normalize(vec3(-uL.y,uL.x,0.)), w=normalize(vec3(-uL.xy*.55,.83)); vec3 f=cross(u,w); float d=dot(r,w); if(d>0.){ vec2 q=vec2(dot(r,u),dot(r,f))/d; float win=smoothstep(.02,-.02,abs(q.x)-.62)*smoothstep(.02,-.02,abs(q.y+.05)-.16); c+=win*(1.-uWord)*vec3(2.1)*(.55+.45*smoothstep(-.6,.6,q.x)); }
  return c; }
void main(){
  vec3 n=normalize(N), V=normalize(uEye-P); float nv=max(dot(n,V),0.); 
  vec3 r=reflect(-V,n); vec3 e; 
  if(r.z>.0) e=sky(r); else { float t=(P.z-land(P.xy,3.).r)/max(-r.z,.02); vec2 h=P.xy+r.xy*t; vec4 g=land(h,1.2); vec3 gn=normalize(vec3(-g.yz,1.)); float s=clamp((dot(gn,uL)+uSh.x)/(uL.z+uSh.x),0.,1.2); s*=sunBall(vec3(h,g.r),uL); float near=smoothstep(0.,1.6,length(h-uB.xy)/uB.w); e=mix(uShL*.75,vec3(1.),s)*mix(.12,1.,near); }
  float F=.030+.55*pow(1.-nv,4.5); vec3 c=vec3(.0031)+e*F; vec3 body=vec3(.0033)*(1.+.8*max(dot(n,uL),0.)); c=body+e*F*.92;
  if(uWord>.001){ // the word on the floor bends over the black glass
    vec2 q=vec2(dot(n,uCx),dot(n,uCy)); float k=dot(q,q); vec2 t=q*7.4*(1.+1.15*k)+vec2(0.,-1.7+6.6*q.x*q.x); vec2 uv=t/vec2(16.,10.)+.5;
    if(all(lessThan(abs(uv-.5),vec2(.5)))){ float a=textureLod(TX,uv,0.).r, b=textureLod(TX,uv+vec2(-.022,.026),0.).r; float on=smoothstep(.22,.50,a), lit=clamp(.62+(a-b)*1.5,.25,1.1); c+=vec3(.93,.95,1.)*on*lit*uWord*(1.-.75*smoothstep(.12,.62,k))*(1.-smoothstep(.7,.95,k)); } }
  gl_FragColor=vec4(srgb(c)+(ign(gl_FragCoord.xy)-.5)/255.,1.); }`;
export const DROP_V = `precision highp float; varying vec3 N,P; void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); P=w.xyz; N=normalize(mat3(instanceMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const DROP_F = COMMON + `
varying vec3 N,P; uniform vec3 uEye; uniform float uInk;
void main(){ vec3 n=normalize(N),V=normalize(uEye-P); float s=clamp((dot(n,uL)+.55)/1.35,0.,1.); vec3 c=mix(uShL*.8,vec3(.97),s); c*=.72+.28*smoothstep(-1.,.3,n.z); vec3 H=normalize(uL+V); c+=pow(max(dot(n,H),0.),90.)*.5;
  vec3 k=vec3(.004)+pow(1.-max(dot(n,V),0.),5.)*.8+pow(max(dot(n,H),0.),60.)*.35+.03*max(n.z,0.); c=mix(c,k,uInk); gl_FragColor=vec4(srgb(c),1.); }`;

// the three columns are real solids that stand exactly over the columns of the height field (which still throw the shadows)
export const COL_V = `precision highp float; attribute vec4 prof; uniform vec4 uCol; varying vec3 P,N; varying float vH; void main(){ float r=max(0.,uCol.z+prof.x); P=vec3(uCol.xy+position.xy*r,max(0.,position.z*uCol.w+prof.y*min(1.,uCol.w*4.))); N=vec3(position.xy*prof.z,prof.w); vH=uCol.w; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
export const COL_F = COMMON + `
varying vec3 P,N; varying float vH; uniform vec3 uEye; uniform float uAo;
void main(){ vec3 n=normalize(N),V=normalize(uEye-P); float w=uSh.x, light=clamp((dot(n,uL)+w)/(uL.z+w),0.,1.); vec3 back=normalize(vec3(-uL.xy*1.1,.75)); float form=dot(n,back)/back.z;
  vec3 paper=vec3(0.955991,0.955991,0.938578), shade=uShL*clamp(.90+.22*(form-1.),.5,1.2); vec3 c=mix(shade,paper,light);
  float ao=.55*exp(-P.z*2.4)*(1.-n.z)+.14*pow(1.-max(dot(n,V),0.),1.6)*(1.-n.z*.6)+.05*(1.-n.z); c*=mix(vec3(1.),uShA,1.-exp(-ao*1.15)); c+=pow(max(dot(n,normalize(uL+V)),0.),70.)*.10;
  gl_FragColor=vec4(srgb(c)+(ign(gl_FragCoord.xy)-.5)/255.,1.); }`;

export const GOAL_F = `precision highp float; varying vec3 N,P; void main(){ gl_FragColor=vec4(1.,.227,.110,1.); }`; // the one vermilion thing of the deck: no mist, no shade
export const INK_F = `precision highp float; void main(){ gl_FragColor=vec4(.043,.043,.047,1.); }`; // the lens inside the ball
