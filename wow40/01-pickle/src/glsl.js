/* The shared light and water of the jar. Every fragment works out how much brine the eye looks through, analytically:
 * one cylinder, one moving surface. No sorted transparency, no transmission passes. */
export const COMMON = `
precision highp float;
uniform vec3 uCam, uSun, uSunC, uBgA, uBgB, uTopC, uDeepC;
uniform float uTime, uWl, uDens, uEnvK, uShaft, uJarOn, uSea;
uniform vec2 uTilt;
uniform sampler2D tNoise;
uniform float uR;
#define R uR
vec2 seg(vec3 ro, vec3 rd, float tmax){
  if(uJarOn<.5) return vec2(0.);
  float a=max(dot(rd.xz,rd.xz),1e-5), b=dot(ro.xz,rd.xz), c=dot(ro.xz,ro.xz)-R*R, d=b*b-a*c;
  if(d<=0.) return vec2(0.);
  d=sqrt(d); float t0=max((-b-d)/a,0.), t1=min((-b+d)/a,tmax);
  float h0=ro.y-uWl-dot(uTilt,ro.xz), h1=rd.y-dot(uTilt,rd.xz), tp=-h0/(abs(h1)<1e-5?1e-5:h1);
  if(h0>0.){ if(h1>=0.) return vec2(0.); t0=max(t0,tp);} else if(h1>0.) t1=min(t1,tp);
  if(rd.y<0.) t1=min(t1,(.12-ro.y)/rd.y);
  return vec2(t0,max(t1,t0));
}
vec3 inscat(vec3 ro, vec3 rd, vec2 s){
  float L=s.y-s.x; vec3 p=ro+rd*(s.x+min(L,2.2)*.6);
  float h=clamp(p.y/max(uWl,1.),0.,1.);
  vec3 c=mix(uDeepC,uTopC,smoothstep(.0,1.,h*.8+rd.y*.38+.1));
  c+=uTopC*pow(max(dot(rd,uSun),0.),4.)*1.25;
  return c;
}
vec3 absorb(float L){ return exp(-vec3(.115,.055,.42)*L*(.45+.55*uDens)); }
/* light arriving from wp to the eye through whatever brine is in between */
vec3 brine(vec3 col, vec3 wp){
  vec3 rd=wp-uCam; float l=length(rd); rd/=l; vec2 s=seg(uCam,rd,l); float L=s.y-s.x;
  if(L<=0.) return col;
  return col*absorb(L)+inscat(uCam,rd,s)*(1.-exp(-L*.28*uDens));
}
float under(vec3 p){ return uJarOn*step(dot(p.xz,p.xz),R*R*1.02)*smoothstep(.05,-.05,p.y-uWl-dot(uTilt,p.xz)); }
/* the room: a big soft window high on the left, a thin strip on the right, a lit floor */
vec3 envc(vec3 d, float ro){
  vec3 c=mix(uBgB*.5,uBgA*1.05,smoothstep(-.7,.6,d.y));
  vec3 w=normalize(vec3(-.56,.58,.6)), wx=normalize(cross(vec3(0,1,0),w)), wy=cross(w,wx);
  float k=dot(d,w); vec2 q=vec2(dot(d,wx),dot(d,wy))/max(k,.02); float e=.02+ro*.5;
  vec2 b=smoothstep(vec2(.46,.62)+e,vec2(.46,.62)-e,abs(q));
  float bar=1.-.85*(smoothstep(.03+e,.0,abs(q.x))+smoothstep(.03+e,.0,abs(q.y-.08)))*smoothstep(.3,.02,e);
  c+=step(0.,k)*b.x*b.y*max(bar,0.)*vec3(1.,.97,.86)*6.*uEnvK;
  vec3 v=normalize(vec3(.93,.12,.35)); float k2=dot(d,v); vec2 q2=vec2(dot(d,normalize(cross(vec3(0,1,0),v))),d.y-.12)/max(k2,.02);
  b=smoothstep(vec2(.09,.75)+e,vec2(.09,.75)-e,abs(q2)); c+=step(0.,k2)*b.x*b.y*vec3(.95,1.,.8)*3.*uEnvK;
  return c;
}
float caust(vec3 p){ vec2 q=p.xz*.16+p.y*uSun.xz/uSun.y*-.16; float a=texture2D(tNoise,q+vec2(uTime*.012,uTime*.009)).g, b=texture2D(tNoise,q*1.31+vec2(-uTime*.011,uTime*.013)+.37).g; return min(a,b); }
`;
export const LIGHT = `
vec3 lit(vec3 alb, vec3 n, vec3 wp, float ao, float coat, float ro, vec3 sss){
  vec3 rd=normalize(wp-uCam); float uw=under(wp), ndv=clamp(-dot(n,rd),0.,1.);
  float nl=dot(n,uSun), wrap=max((nl+.35)/1.35,0.); wrap*=wrap;
  float sh=mix(1.,.35+2.1*smoothstep(.25,.75,caust(wp)),uw*.8);
  vec3 amb=mix(uBgB*.42,mix(uBgA,vec3(1.),.35)*.62,n.y*.5+.5);
  amb=mix(amb,mix(uDeepC*.8,uTopC*.95,n.y*.5+.5),uw);
  vec3 c=alb*(uSunC*wrap*sh+amb*ao);
  c+=sss*(pow(clamp(dot(rd,uSun)*.5+.5,0.,1.),2.)*pow(1.-ndv,1.6)*1.4+max(-nl,0.)*.12)*uSunC*ao;
  float F=.045+.955*pow(1.-ndv,5.); vec3 r=reflect(rd,n);
  c+=envc(r,ro)*F*coat*mix(1.,.22,uw)*mix(ao,1.,.4);
  vec3 h=normalize(uSun-rd); c+=uSunC*pow(max(dot(n,h),0.),mix(420.,40.,ro))*coat*mix(1.9,.5,uw);
  return c;
}`;
export const TONE = `
vec3 neutral(vec3 c){ float x=min(c.r,min(c.g,c.b)), o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); const float s=.76; if(p<s) return c; float d=1.-s, np=1.-d*d/(p+d-s); c*=np/p; float g=1.-1./(.15*(p-np)+1.); return mix(c,vec3(np),g); }
vec3 srgb(vec3 c){ return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
vec3 dith(vec3 c,vec2 f){ return c+(fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715))))-.5)/200.; }`;
/* one tube for everything that bends: whale, handset, spectacle temple, balance beam */
export const TUBE = `
uniform vec4 P[13];
uniform vec4 uSwim; /* amp, speed, wave, twist */
vec4 cr(float s){ float f=clamp(s,0.,1.)*10.; float i=min(floor(f),9.); float t=f-i; int k=int(i);
  vec4 a=P[k],b=P[k+1],c=P[k+2],d=P[k+3]; float t2=t*t,t3=t2*t;
  return .5*((2.*b)+(c-a)*t+(2.*a-5.*b+4.*c-d)*t2+(3.*b-a-3.*c+d)*t3); }`;
