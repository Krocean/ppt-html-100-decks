const NOISE = `
float h1(float n){return fract(sin(n*127.1+3.17)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}`;

/* a stroke: two ends in the world, two radii; the quad around it is built on the picture plane, in px of the 1280x720 picture */
const EXPAND = `
uniform mat3 uR;uniform vec3 uP;uniform float uF,uPx,uRim,uDof,uFocus,uTime,uSway;uniform int uErase;
out vec2 vP;flat out vec2 vA,vB;flat out vec4 vR;flat out vec4 vD;flat out vec4 vN;flat out vec3 vX;
void place(vec3 a,vec3 b,float ra,float rb){
  a=uR*(a-uP);b=uR*(b-uP);float za=-a.z,zb=-b.z;const float NEAR=.25;
  if(za<NEAR&&zb<NEAR){gl_Position=vec4(3.,3.,0.,1.);return;}
  if(za<NEAR){float t=(NEAR-za)/(zb-za);a=mix(a,b,t);ra=mix(ra,rb,t);za=NEAR;}else if(zb<NEAR){float t=(NEAR-zb)/(za-zb);b=mix(b,a,t);rb=mix(rb,ra,t);zb=NEAR;}
  vec2 A=a.xy*uF/za,B=b.xy*uF/zb;float Ra=ra*uF/za,Rb=rb*uF/zb,z=.5*(za+zb);
  float blur=uDof*abs(uFocus/z-1.);float lim=max(Ra,Rb)*2.2+3.;blur=min(blur,lim);
  float m=.62/uPx;vec2 th=vec2(min(1.,Ra/m),min(1.,Rb/m));Ra=max(Ra,m);Rb=max(Rb,m);
  float pad=1.6+blur+(uErase==1?uRim:max(Ra,Rb)*.35);vec2 d=B-A;float L=length(d);d=L>1e-4?d/L:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);float R=max(Ra,Rb)+pad;
  vec2 p=mix(A-d*R,B+d*R,q.x)+n*q.y*R;
  if(max(A.x,B.x)+R<-642.||min(A.x,B.x)-R>642.||max(A.y,B.y)+R<-362.||min(A.y,B.y)-R>362.){gl_Position=vec4(3.,3.,0.,1.);return;}
  vP=p;vA=A;vB=B;vR=vec4(Ra,Rb,blur,z);vX=vec3(th,uF/z);gl_Position=vec4(p/vec2(640.,360.),0.,1.);
}`;

export const STROKE_VS = `
in vec2 q;in vec4 a,b,c;uniform vec4 uN[96];uniform vec4 uG;uniform int uOne;
${EXPAND}
void main(){
  vec4 N=uOne==1?uG:uN[int(c.z+.5)];vN=N;vD=vec4(c.x,c.y,uOne==1?c.z:0.,c.w);
  if(c.x>N.x){gl_Position=vec4(3.,3.,0.,1.);return;}
  vec3 A=a.xyz,B=b.xyz;
  if(uSway>0.){A.xy+=uSway*(sin(vec2(.7,.55)*uTime+A.yx*.35+A.z)*clamp(c.x*.02,0.,.2));B.xy+=uSway*(sin(vec2(.7,.55)*uTime+B.yx*.35+B.z)*clamp(c.y*.02,0.,.2));}
  place(A,B,a.w,b.w);
}`;

const HEAT = `
/* the temperature of what was written: white where the brush has just been, then electric blue, then navy, then ink. uHeat = hot end, way to cool down, strength */
uniform vec4 uHeat;
vec2 heat(float d){if(uHeat.z<=0.)return vec2(0.);float t=clamp(1.-(uHeat.x-d)/max(uHeat.y,1e-4),0.,1.);return uHeat.z*vec2(max(.12*smoothstep(0.,.1,t),smoothstep(.14,.66,t)),smoothstep(.80,.985,t));}
`;
/* what every stroke does: a pen edge that is never quite straight, solid shadow and hatched light on thick limbs, a tapering tip
 * while it grows; the electricity runs inside the ink. Channels: r ink, g electricity, b white heat */
const INKFS = `
in vec2 vP;flat in vec2 vA,vB;flat in vec4 vR;flat in vec4 vD;flat in vec4 vN;flat in vec3 vX;out vec4 o;
uniform float uPx,uTime,uRim,uFogA,uFogB,uTail,uTaper,uInner,uHatch,uRun,uInkK,uRunLen,uCut,uSoft,uCore,uWob;uniform int uErase;
${NOISE}${HEAT}
void main(){
  vec2 ba=vB-vA,pa=vP-vA;float l2=dot(ba,ba),h=l2>1e-6?clamp(dot(pa,ba)/l2,0.,1.):0.;vec2 e=pa-ba*h;float dist=length(e),r=mix(vR.x,vR.y,h),d=mix(vD.x,vD.y,h),side=sign(ba.x*pa.y-ba.y*pa.x),aa=.75/uPx+vR.z;
  float g=vN.x-d;
  if(uErase==1){float k=1.-smoothstep(r,r+uRim,dist);k*=smoothstep(0.,uTaper*.5+1e-4,g)*step(uCut,d+1e-4);k*=k;o=vec4(0.,0.,0.,k*min(1.,vX.x*vX.x));return;}
  if(g<0.||dist>r*1.35+.9+aa)discard;
  float tip=clamp(g/uTaper,0.,1.);r*=.25+.75*sqrt(tip);
  float k=vX.z;                                   /* px per world unit */
  float wob=n1(d*9.+vD.w*13.+side*37.)-.5+.5*(n1(d*31.+side*11.)-.5);r+=uWob*wob*min(r*.34,.9+r*.05);
  float cov=1.-smoothstep(r-aa,r+aa,dist);if(vR.z>1.5)cov*=mix(1.,r/(r+vR.z*.7),.3);
  if(cov<=.002||g<0.)discard;
  float ink=cov*mix(vX.x,vX.y,h)*uInkK;
  if(uHatch>0.&&r>4.5){                           /* the lit flank of a thick limb: outline, then hatching, then paper */
    vec2 nn=dist>1e-4?e/dist:vec2(0.,1.);float lit=dot(nn,normalize(vec2(.62,.78)))*min(dist/r,1.);float w=smoothstep(4.5,11.,r)*uHatch;
    float hs=abs(fract((vP.x*.72-vP.y*1.)/ (5.2+r*.02)+ .12*n1(vP.y*.2))-.5)*2.;float th=smoothstep(.16,.82,lit);float line=1.-smoothstep(1.-th*1.05-.12,1.-th*1.05+.12,hs);
    float edge=smoothstep(r-2.1,r-.9,dist);ink*=mix(1.,max(max(line,edge),.16),w*smoothstep(.12,.3,lit));
  }
  float fog=smoothstep(uFogA,uFogB,vR.w);ink*=mix(1.,.2,fog);
  /* electricity */
  float s=vN.y-d,en=0.,hot=0.;
  if(vN.z>0.){float tail=s>0.?exp(-s/uTail):exp(s/(uTail*.035));en=vN.z*tail;hot=vN.z*(s>0.?exp(-s/(uTail*.14)):tail);}
  if(vN.w>0.){float beh=smoothstep(-.02,uTail*.12,s);float cr=.5+.5*n1(d*1.4-uTime*2.2+vD.w)+.25*n1(d*7.+uTime*5.);en=max(en,vN.w*beh*cr);hot=max(hot,vN.w*beh*smoothstep(.62,1.1,cr)*.5*smoothstep(.8,3.,r));if(uRun>0.){float f=fract((d-uTime*uRun)/uRunLen);float pk=exp(-(1.-f)*uRunLen/.55)*step(.0,1.);hot=max(hot,pk*vN.w*beh);en=max(en,min(1.2,vN.w*beh*(1.+pk)));}}
  vec2 ht=heat(d);en=max(en,ht.x);hot=max(hot,ht.y);
  if(vD.z>.5){ink=0.;float j=s>0.?exp(-s/(uTail*.5)):0.;en=min(1.,en)*j*1.4;hot*=j;}
  float ri=r*mix(uInner,uInner*.62,smoothstep(3.,16.,r))+.35/uPx;float ec=1.-smoothstep(ri-aa,ri+aa,dist);ec*=mix(1.,.45,fog)*max(mix(vX.x,vX.y,h),.45);
  float cr2=clamp(dist/max(ri,.01),0.,1.);en*=1.-uSoft*cr2*cr2;hot=max(hot,(1.-vD.z)*vN.w*uCore*(1.-smoothstep(0.,.62,cr2))*smoothstep(3.,9.,r)*smoothstep(-.02,uTail*.12,s));
  if(uCut>0.){float q=d-uCut;if(q<0.)discard;float f=exp(-q/(uTail*.4));en=max(en,f*step(q,1e3));}
  o=vec4(ink,min(en,1.3)*ec,min(hot,1.)*ec,1.);
}`;
export const STROKE_FS = INKFS;
export { NOISE, EXPAND };

/* a letter: one quad that shows its true outline (uShape) and knows for every point when the brush was there (uClock.r) and how near the ink is (uClock.g).
 * instance: a = top left corner in the world, world units per texel | b = its rectangle on the sheet | c = way at its begin, at its end, texels per em, seed */
export const GLYPH_VS = `
in vec2 q;in vec4 a,b,c;uniform mat3 uR;uniform vec3 uP;uniform float uF;uniform vec4 uG;
out vec2 vU;out vec2 vL;flat out vec4 vC;flat out float vS;
void main(){vec2 t=vec2(q.x,q.y*.5+.5),px=(b.zw-b.xy)*2048.;vec3 w=uR*(vec3(a.xy+vec2(t.x*px.x,-t.y*px.y)*a.w,a.z)-uP);
  if(c.x>uG.x||w.z>-.25){gl_Position=vec4(3.,3.,0.,1.);return;}
  vU=mix(b.xy,b.zw,t);vC=c;vS=a.w*75.;vL=t*px*vS;gl_Position=vec4(w.xy*uF/-w.z/vec2(640.,360.),0.,1.);}`;
export const GLYPH_FS = `
in vec2 vU;in vec2 vL;flat in vec4 vC;flat in float vS;out vec4 o;
uniform sampler2D uShape,uClock;uniform vec4 uG;uniform float uTail,uTaper,uInkK,uCut,uWet,uRim;uniform int uErase;
${NOISE}${HEAT}
void main(){
  vec4 ck=texture(uClock,vU);if(ck.g<.02)discard;float d=mix(vC.x,vC.y,ck.r),g=uG.x-d,cut=uCut>0.?d-uCut:1.;if(g<0.||cut<0.)discard;
  float open=smoothstep(0.,uTaper,g);
  if(uErase==1){o=vec4(0.,0.,0.,smoothstep(1.-uRim,.86,ck.g)*open*uInkK);return;}
  /* the edge: ink that ran a little way into the paper */
  vec2 p=vL+vC.w*91.;float big=clamp(vC.z*vS/230.,.3,1.);vec2 j=.55*(vec2(n2(p*.8),n2(p*.8+37.))-.5)+1.5*(vec2(n2(p*.11+5.),n2(p*.11+71.))-.5);vec2 uv=vU+j*uWet*big/(vS*2048.);
  float c=texture(uShape,uv).r,b=texture(uShape,uv,2.2).r,w=texture(uShape,uv,3.6).r;
  float tooth=n2(p*1.1+9.),cov=smoothstep(.24,.60,c*.76+b*.24+(tooth-.5)*.20*big);
  float soak=smoothstep(.08,.5,w)*smoothstep(.46,.82,n2(p*vec2(.8,.30)+3.)*.55+tooth*.45)*.26;
  /* the hairs of the brush: full and wet where a stroke begins, split and dry where it leaves the paper */
  float off=ck.b*2.-1.,hair=.62*n2(vec2(off*5.2+vC.w*31.,d*1.5))+.38*n2(vec2(off*12.+vC.w*57.,d*2.6+7.)),dry=smoothstep(.42,1.,ck.a)*big;
  float split=smoothstep(.60,.70,hair+.17*dry-.05)*smoothstep(.25,.75,dry+.25)*.92;cov*=1.-split;
  float ink=max(cov*(.88+.12*n2(p*.07)),soak)*uInkK*open;if(ink<.003)discard;
  vec2 ht=heat(d);float s=uG.y-d,pu=uG.z*(s>0.?exp(-s/uTail):exp(s/(uTail*.03)));
  /* light pools along the rim and runs in the hairs */
  float pool=mix(1.12,.80,smoothstep(.5,.98,b))+.34*(hair-.5)+.10*(n2(p*.05)-.5);
  float en=max(ht.x*mix(1.,pool,smoothstep(.3,.8,ht.x)),pu),hot=max(ht.y,uG.z*(s>0.?exp(-s/(uTail*.22)):0.));
  if(uCut>0.)en=max(en,exp(-cut/(uTail*.4)));
  hot*=smoothstep(.5,.95,b*.6+c*.4+.3*(hair-.5));o=vec4(ink,min(en,1.2)*cov*open*step(.01,uInkK),min(hot,1.)*cov*open,1.);
}`;

/* the forest gives way around the words: an own pass that thins ink and light inside soft, ragged clearings */
export const ZONE_FS = `in vec2 uv;out vec4 o;uniform vec4 uZone[8];uniform float uZoneK[8];${NOISE}
void main(){vec2 p=(uv-.5)*vec2(1280.,720.);float a=1.;for(int i=0;i<8;i++)if(uZoneK[i]>0.){vec2 q=max(abs(p-uZone[i].xy)-uZone[i].zw,0.);float f=length(q)+46.*(n2(p*.016+float(i)*7.)-.5)+16.*(n2(p*.07)-.5);a*=1.-(1.-smoothstep(-10.,96.,f))*uZoneK[i];}o=vec4(0.,0.,0.,1.-a);}`;

export const FULL_VS = `in vec2 q;out vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0.,1.);}`;

/* the sheet itself, baked once: amber pulp, long fibres, foxing, tide lines of an old wash. alpha = tooth of the paper */
export const PAPER_FS = `in vec2 uv;out vec4 o;${NOISE}
void main(){vec2 p=uv*vec2(16.,9.);float big=fbm(p*.42+3.),mid=fbm(p*1.7+11.);
  vec3 c=mix(vec3(.835,.590,.215),vec3(.930,.725,.330),smoothstep(.25,.75,big));c*=.955+.09*mid;
  vec2 q=p+1.6*vec2(fbm(p*.5+20.),fbm(p*.5+40.));float w=fbm(q*.55+7.);float tide=smoothstep(.50,.515,w)*(1.-smoothstep(.515,.60,w));c=mix(c,c*vec3(.80,.68,.50),tide*.30);c*=1.-.035*smoothstep(.5,.54,w);
  float w2=fbm(q*.8+31.);float t2=smoothstep(.62,.63,w2)*(1.-smoothstep(.63,.70,w2));c=mix(c,c*vec3(.82,.70,.52),t2*.22);
  float fib=0.;for(int i=0;i<4;i++){float f=float(i);float a=f*.9+.3+1.5*n2(p*.35+f*9.);mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 r=m*p*vec2(3.2,46.)+f*17.;fib+=smoothstep(.80,.97,n2(r))*(n2(p*9.+f)-.35);}
  c*=1.+.10*fib;float sp=0.;for(int i=0;i<2;i++){vec2 g=p*(1.3+float(i)*1.9)+float(i)*5.3;vec2 id=floor(g);vec2 f=fract(g)-.5;vec2 off=vec2(h2(id),h2(id+9.))-.5;float s=h2(id+3.);sp+=step(.80,s)*(1.-smoothstep(.0,.09+.22*(s-.8)*4.,length(f-off*.7)+.05*n2(p*20.)));}
  c=mix(c,c*vec3(.74,.55,.36),clamp(sp,0.,1.)*.42);
  float tooth=.5*n2(uv*vec2(1600.,900.)*.55)+.5*n2(uv*vec2(1600.,900.)*.23+9.);c*=.972+.056*tooth;o=vec4(c,clamp(.5+.8*(tooth-.5)+.4*fib,0.,1.));}`;

export const DOWN_FS = `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform int first;void main(){vec4 a=texture(t,uv)*4.;a+=texture(t,uv+px*vec2(1.,1.))+texture(t,uv+px*vec2(-1.,1.))+texture(t,uv+px*vec2(1.,-1.))+texture(t,uv-px);a/=8.;o=first==1?vec4(a.g+a.b*.9):a;}`;
export const UP_FS = `in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec4 a=texture(t,uv+px*vec2(-2.,0.))+texture(t,uv+px*vec2(2.,0.))+texture(t,uv+px*vec2(0.,-2.))+texture(t,uv+px*vec2(0.,2.));a+=2.*(texture(t,uv+px*vec2(-1.,1.))+texture(t,uv+px)+texture(t,uv+px*vec2(1.,-1.))+texture(t,uv-px));o=a/12.*k;}`;

/* paper + ink + light -> the picture */
export const FINAL_FS = `in vec2 uv;out vec4 o;uniform sampler2D uInk,uGlow,uPaper;uniform vec4 uSun;uniform vec3 uPan;uniform float uDusk,uGlowK,uVig,uPx;uniform vec4 uNightC,uDayC;uniform vec4 uWash;
${NOISE}
void main(){
  vec2 p=(uv-.5)*vec2(1280.,720.);
  vec4 pa=texture(uPaper,abs(mod(uv*uPan.z+uPan.xy+1.,2.)-1.));float tooth=pa.a-.5;
  vec2 wob=vec2(n2(p*.45+9.),n2(p*.45+70.))-.5;vec4 k=texture(uInk,uv+wob*vec2(1.5/1280.,1.5/720.));float g=texture(uGlow,uv).r;
  float ink=k.r;float night=0.,rimN=0.;vec2 np=p*.0075;float ne=(uNightC.z>0.&&uNightC.z<1900.)||uDayC.z>0.?230.*(fbm(np+3.)-.5)+60.*(n2(p*.035)-.5):0.;
  if(uNightC.z>0.){float q=length(p-uNightC.xy)+ne;night=1.-smoothstep(uNightC.z-26.,uNightC.z,q);rimN=smoothstep(uNightC.z+70.,uNightC.z,q);}
  if(uDayC.z>0.){float q=length(p-uDayC.xy)+ne;float dd=1.-smoothstep(uDayC.z-26.,uDayC.z,q);rimN=max(rimN*(1.-dd),0.);night*=1.-dd;}night*=uNightC.w;
  float sun=exp(-dot((p-uSun.xy)/uSun.z,(p-uSun.xy)/uSun.z))*uSun.w;
  vec3 c=pa.rgb;c=mix(c,vec3(.985,.868,.585)*(.93+.14*pa.a)*(.70+.30*pa.g/.68),clamp(sun,0.,1.));
  vec2 v=uv-.5;float vg=smoothstep(.28,.80,length(v*vec2(1.,.86)))*uVig;c*=mix(vec3(1.),vec3(.66,.47,.29),vg);
  if(uWash.w>0.){float yy=360.-p.y;float xx=p.x+640.;float ys=uWash.x+14.*sin(xx*.0052+.6)+7.*sin(xx*.021);float q=smoothstep(-2.,9.,(yy-ys)*uWash.z);float ed=exp(-max((yy-ys)*uWash.z,0.)/26.)*q;c=mix(c,c*vec3(.80,.62,.46),(q*(.55+.25*n2(p*.012))+ed*.35)*uWash.w);}
  c*=mix(vec3(1.),vec3(.150,.105,.105),uDusk);c*=mix(vec3(1.),vec3(.62,.47,.34),rimN*(1.-night)*uNightC.w);
  vec3 inkc=vec3(.106,.075,.051);
  /* night: the plate is ink, the lines are left in amber */
  vec3 nb=mix(vec3(.066,.046,.036),vec3(.105,.074,.050),pa.g)+.02*tooth;vec3 nl=vec3(.90,.66,.27);
  ink*=1.+tooth*.5*(1.-ink);ink=clamp(ink,0.,1.);
  vec3 day=mix(c,c*vec3(.60,.42,.26),smoothstep(0.,.42,ink));day=mix(day,mix(inkc,c*.16,.35)*(.92+.2*tooth),smoothstep(.30,.96,ink));
  vec3 nig=mix(nb,nl*(.9+.2*tooth),smoothstep(0.,1.,ink)*.92);
  c=mix(day,nig,night);
  /* light */
  g*=uGlowK;float lum=dot(c,vec3(.3,.6,.1));float dark=1.-smoothstep(.05,.62,lum);
  c=mix(c,vec3(.13,.31,.93),clamp(1.-exp(-g*1.05),0.,.86)*(1.-dark));c+=vec3(.055,.23,1.)*g*(1.05*dark+.10);
  float e=clamp(k.g,0.,1.);c=mix(c,mix(vec3(.07,.24,.93),vec3(.24,.50,1.),smoothstep(.35,1.,e)),smoothstep(0.,.42,e));c=mix(c,vec3(.90,.96,1.),smoothstep(.25,.95,k.b+.35*max(k.g-1.,0.)));
  c+=(h2(gl_FragCoord.xy)-.5)/200.;o=vec4(c,1.);
}`;
