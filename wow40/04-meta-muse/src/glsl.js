export const COMMON = `
precision highp float; precision highp sampler2DArray;
uniform float T; uniform vec3 uCam,uR,uU,uF; uniform vec2 uTan; uniform vec2 uRes; uniform float uPx;
uniform vec3 uZen,uHor,uMid,uGnd,uSun,uSunC,uKey,uKeyC,uHaze; uniform vec4 uFog; uniform float uAur;
uniform sampler2D uNac; uniform sampler2DArray uImg;
float h11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 nac(float t){return texture(uNac,vec2(t,.5)).rgb;}
/* folds of mother-of-pearl: a cheap warped field */
float swirl(vec3 p,float t){vec3 q=p;q+=.62*sin(q.yzx*1.7+vec3(0.,1.3,2.1)+t);q+=.40*sin(q.zxy*2.9+vec3(1.1,.2,2.6)-t*.8);q+=.23*sin(q.yzx*5.3+vec3(.4,2.2,.9)+t*.6);q+=.11*sin(q.zxy*10.7+t*.3);return q.x*.6+q.y*.9+q.z*.5;}
#ifdef FRAG
/* layers of nacre: the field cut into thin sheets, each sheet a colour of its own, the edges split into red, green, blue */
vec3 sheets(float h,float e,out vec3 edge){float id=floor(h),f=fract(h);vec3 a=nac(id*.61803+e*1.34),b=nac((id+1.)*.61803+e*1.34);
 vec3 g=vec3(fract(h-.03),f,fract(h+.03));float w=clamp(fwidth(h)*1.2,.012,.5);edge=smoothstep(vec3(w+.05),vec3(0.),g)+.55*smoothstep(vec3(1.-w*2.5-.10),vec3(1.),g);
 return mix(a,b,smoothstep(.55,1.,f));}
#endif
vec3 skyL(vec3 d){float y=d.y;vec3 c=mix(uHor,uMid,smoothstep(0.,.32,y));c=mix(c,uZen,smoothstep(.25,.95,y));
 float s=max(dot(d,uSun),0.);float s2=s*s,s8=s2*s2*s2*s2;c+=uSunC*(s8*.22+s8*s8*s8*.35);
 c=mix(c,mix(uGnd,uHor,.12),smoothstep(.02,-.22,y));return c;}
/* the key light is a tall window with four panes */
vec3 keyL(vec3 d){float k=dot(d,uKey);vec3 a=normalize(cross(uKey,vec3(0.,1.,0.))),b=cross(a,uKey);vec2 q=vec2(dot(d,a),dot(d,b))/max(k,.2);
 vec2 w2=smoothstep(vec2(.21,.27),vec2(.15,.21),abs(q));float w=w2.x*w2.y*step(0.,k)*(1.-.5*max(smoothstep(.028,.012,abs(q.x)),smoothstep(.028,.012,abs(q.y))));
 return uKeyC*(w*1.25+pow(max(k,0.),14.)*.30)+uSunC*smoothstep(.992,.9985,dot(d,uSun))*3.;}
`;
/* one pearl. n: normal, v: to the eye, uv: the disc (-1..1), k: kind (0 white .. 1 black), im: picture layer, ia: how clear the picture is */
export const PEARL = `
vec3 pearl(vec3 n,vec3 v,vec2 uv,float k,float im,float ia,float rn,float ao,float sh,float glow,mat3 roll,float lit){
 float nv=max(dot(n,v),0.),e=1.-nv,e2=e*e;
 vec3 r=reflect(-v,n);
 float sw=0.;
 #ifdef HQ
 vec3 q=roll*n;sw=swirl(q*1.15+rn*9.,T*.05);
 float fine=sin(sw*26.+q.y*9.)*.5+.5;
 vec3 ed;vec3 sheet=sheets(sw*3.4-T*.04,e,ed);sw=sw*.55+fine*.035;
 #else
 sw=n.y*.35+n.x*.12;
 #endif
 vec3 film=nac(rn+sw*.42+e*.92);
 #ifndef HQ
 film=mix(film,vec3(1.03,.98,1.01),.36*(1.-k));
 #endif
 #ifdef HQ
 film=mix(film,sheet,.42)+ed*.10;film=mix(film,vec3(.99,.95,.98),.34*(1.-k));
 #endif
 float hemi=n.y*.5+.5;
 float below=mix(1.,smoothstep(-.62,.62,n.y),ao);
 vec3 amb=mix(uGnd*.95,mix(uMid,uZen,.4)*.62+uHor*.42,hemi*hemi*.8+.2*hemi);
 float dl=dot(n,uSun),w=max((dl+.55)/1.55,0.);
 float kl=max((dot(n,uKey)+.35)/1.35,0.);
 vec3 body=mix(vec3(1.04,1.0,1.02),vec3(.050,.030,.062),k)*mix(vec3(1.),vec3(1.08,.80,.62),lit);
 vec3 f2=mix(film,film*film*1.05,.6);
 vec3 c=body*mix(vec3(1.),f2,.75+.25*k)*(amb*1.05+uSunC*w*w*.62*sh+uKeyC*kl*kl*.30);
 /* light that wanders inside the shell and leaves on the far side */
 c+=(1.-k)*f2*(uSunC*.16*sh+uHor*.10)*pow(e,1.6);
 /* the landscape hanging upside down inside */
 #ifdef HQ
 /* two refractions, in and out: the far world turns over by itself */
 float rr=dot(uv,uv);vec3 pl=vec3(uv,sqrt(max(1.-rr,0.)));vec3 d1=refract(vec3(0.,0.,-1.),pl,1./1.42),q2=pl-2.*dot(pl,d1)*d1;vec3 d2=refract(d1,-q2,1.42);
 vec2 iu=d2.xy/max(-d2.z,.25);iu*=.85/(1.+.55*dot(iu,iu));iu=vec2(.5+iu.x,.5-iu.y);iu=abs(iu);iu=1.-abs(1.-iu);
 if(im>14.5&&im<15.5){vec2 ax=normalize(roll[0].xy+vec2(1e-5,0.));iu-=.5;iu=vec2(ax.x*iu.x+ax.y*iu.y,ax.x*iu.y-ax.y*iu.x)+.5;}
 vec3 g1;if(im>15.5){float w=fract(im)*1.35;g1=mix(texture(uImg,vec3(iu,16.)).rgb,texture(uImg,vec3(iu,17.)).rgb,smoothstep(0.,.3,w-iu.x+.03*sin(iu.y*60.)));}else g1=texture(uImg,vec3(iu,im)).rgb;
 g1=g1*g1*1.06;float mk=ia*smoothstep(1.,.70,sqrt(rr)+.03*sin(sw*7.));
 c=mix(c,g1*mix(vec3(1.),film,.28)*(1.02+.25*uSunC),mk*.95);
 #else
 if(ia>.02){float rr=dot(uv,uv);float m=.42+.16*rr;vec3 g1=texture(uImg,vec3(.5-uv.x*m,.5+uv.y*m,im)).rgb;g1*=g1*1.15;c=mix(c,g1,ia*.92*smoothstep(1.,.62,sqrt(rr)));}
 #endif
 /* mirror of the world on the skin */
 vec3 en=skyL(r)*mix(1.,.55,smoothstep(.0,-.5,r.y));
 float fr=mix(.045,.09,k)+mix(.62,.95,k)*pow(e,mix(3.6,2.6,k));
 c=mix(c,en*mix(vec3(1.),f2*1.12,.55+.35*k),clamp(fr,0.,1.)*mix(1.,below,.8));
 c+=k*f2*f2*vec3(.62,.86,.98)*(.10+.55*e*(1.-e)*2.)*(uMid*.5+uKeyC*.25)*(.35+.65*hemi);
 c+=keyL(r)*(.42+.5*fr)*mix(1.,.65,ia*.4)*max(sh,.25);
 c*=mix(vec3(.17,.10,.22),vec3(1.),below);
 c*=mix(vec3(.40,.31,.52),vec3(1.),sh);
 c+=glow*mix(vec3(1.,.78,.55),film,.25)*(.35+.9*nv*nv);
 c+=lit*vec3(1.,.62,.36)*.22*w;
 return c;}
`;
/* instanced spheres: a quad that faces the eye, the sphere found by its ray */
export const SPH_V_HEAD = `
out vec3 vP;flat out vec3 vC,vRi,vUp;flat out vec4 vA,vB;flat out vec4 vD;flat out float vR,vPxl;
void sph(vec3 c,float r,vec2 k,vec4 A,vec4 B,vec4 D){
 vec3 o=uCam-c;float d=length(o);vC=c;vR=r;vA=A;vB=B;vD=D;
 float zv=dot(c-uCam,uF);
 if(r<1e-4||d<r*1.03||zv<-r){gl_Position=vec4(0.,0.,2.,1.);return;}
 vec3 f=o/d;vec3 rt=normalize(cross(uU,f)),up=cross(f,rt);vRi=rt;vUp=up;
 float px=uPx*d;vPxl=px;float s=r*d/sqrt(d*d-r*r)+px*1.2;
 vP=c+(rt*k.x+up*k.y)*s;
 vec3 q=vP-uCam;float z=dot(q,uF);
 vec3 cc=c-uCam;float zc=max(dot(cc,uF)-r*.0,.02);
 gl_Position=vec4(dot(q,uR)/uTan.x,dot(q,uU)/uTan.y,0.,z);
 gl_Position.z=(1.-2.*.05/max(zc-r*.18,.06))*z; /* depth of the centre, near plane .05, infinite far */
}`;
export const SPH_F_HEAD = `
in vec3 vP;flat in vec3 vC,vRi,vUp;flat in vec4 vA,vB;flat in vec4 vD;flat in float vR,vPxl;layout(location=0) out vec4 o_;
bool hit(out vec3 n,out vec3 v,out vec2 uv,out float a){
 vec3 rd=normalize(vP-uCam),oc=uCam-vC;vec3 q=oc-dot(oc,rd)*rd;float h=length(q);
 a=clamp((vR-h)/vPxl+.5,0.,1.);if(a<.02)return false;
 h=min(h,vR*.9999);q=normalize(q)*h;n=(q-rd*sqrt(vR*vR-h*h))/vR;v=-rd;uv=vec2(dot(n,vRi),dot(n,vUp));return true;}
vec3 fogc(vec3 c,vec3 p){float d=length(p-uCam);float f=1.-exp(-pow(max(d-uFog.y,0.)*uFog.x,uFog.z));vec3 h=uHaze;vec3 dir=(p-uCam)/d;float s=max(dot(dir,uSun),0.);h+=uSunC*pow(s,10.)*.35;return mix(c,h,f*uFog.w);}
`;
export const FINISH = `
uniform float uVig,uGrain,uFade;uniform vec3 uFadeC;
vec3 finish(vec3 c,vec2 uv){
 vec2 q=uv-.5;c*=1.-uVig*smoothstep(.25,.95,length(q*vec2(1.05,.95))*1.25);
 c=mix(c,uFadeC,uFade);
 c=mix(c,1.-(.28)*exp(-(c-.72)/.28),step(.72,c)); /* soft shoulder */
 c=clamp(c,0.,1.);
 c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 return c+(n-.5)/255.+g*uGrain;}
`;
