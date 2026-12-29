// The plate is the plane y = 0. The live part of it (where sand can lie) is 19.2 x 10.8 units: x to the right, z towards us.
export const COMMON = `
precision highp float;precision highp int;precision highp sampler2D;
#define PI 3.14159265
uniform float uTime,uP,uReveal,uFieldAmt,uClear,uBurst,uSing,uTilt,uPour,uCopy,uCrackW,uTrem;
uniform vec4 uFA,uFB;uniform int uSA,uSB;uniform vec4 uHover;
uniform vec4 uGold; // page 9: how far the gold has run, how far it had run before, how much of the old is still there, the ends outside the scale
float gold(float z,float e){return max(max(smoothstep(uGold.x+e,uGold.x-e,z),smoothstep(uGold.y+e,uGold.y-e,z)*uGold.z),smoothstep(4.4-e,4.4+e,abs(z))*uGold.w);}
float h11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
// a tone of the plate: value and gradient. F.x kind: 0 petals (N,k,a), 1 seven-fold lace (N,k,offset), 2 square plate (n,m,sign)
vec3 fld(vec2 p,vec4 F){
  if(F.x<.5){float r=max(length(p),1e-3),t=atan(p.y,p.x),s=min(r/1.5,1.),ds=r<1.5?1./1.5:0.,c=cos(F.y*t),q=F.z*r;
    float f=cos(q+.25)+F.w*c*s,dr=-F.z*sin(q+.25)+F.w*c*ds,dt=-F.w*F.y*sin(F.y*t)*s/r;vec2 e=p/r;return vec3(f,dr*e+dt*vec2(-e.y,e.x));}
  if(F.x<1.5){vec3 o=vec3(-F.w,0,0);float n=F.y;for(int j=0;j<7;j++){if(float(j)>=n)break;float a=2.*PI*float(j)/n+PI*.5;vec2 d=vec2(cos(a),sin(a));float q=F.z*dot(d,p);o.x+=2./n*cos(q);o.yz-=2./n*F.z*sin(q)*d;}return o;}
  float w=PI/2.6;vec2 a=p*w;float n=F.y,m=F.z,s=F.w;
  return vec3(cos(n*a.x)*cos(m*a.y)+s*cos(m*a.x)*cos(n*a.y),w*(-n*sin(n*a.x)*cos(m*a.y)-s*m*sin(m*a.x)*cos(n*a.y)),w*(-m*cos(n*a.x)*sin(m*a.y)-s*n*cos(m*a.x)*sin(n*a.y)));
}
float fldD(vec2 p,vec4 F){vec3 f=fld(p,F);return abs(f.x)/sqrt(dot(f.yz,f.yz)+.05*F.z*F.z);}
// the voice: one line, eight breaths
float vEnv(float x){float e=0.;e=.34+.66*pow(.5+.5*sin(x*2.1+sin(x*.9)*1.7),1.6);return e*(.62+.38*sin(x*5.3+1.3));}
float vLine(float x,float t){return vEnv(x)*(sin(x*17.)*.62+sin(x*27.3+.8)*.3+sin(x*9.1)*.2)*(.82+.18*sin(t*1.3-x*1.4));}
// page 1: the line leaves the last stroke of the sign for the right edge
const float L1X=1.92,L1Z=1.27;
float line1(float x,float t){float a=sm(L1X+.05,L1X+1.5,x);return L1Z+a*.62*vLine(x*1.12+.6,t);}
float rect(vec2 p,vec4 r,float s){vec2 d=max(r.xy-p,p-r.zw);return sm(0.,s,max(d.x,d.y));}
float mask1(vec2 p){float m=rect(p,vec4(1.7,-2.95,6.6,.62),.7)*rect(p,vec4(-7.4,1.72,7.6,4.6),.5);m*=rect(p,vec4(-5.75,-2.3,2.1,1.75),.6);return m*sm(.0,.6,abs(p.y-L1Z)-.35+step(p.x,L1X)*9.);}
// page 2: the eight seconds and two echoes
const float W2=2.3;
float line2(float x,float k,float t){float s=k<.5?1.:.8,u=x/(W2*s);float e=1.-sm(.86,1.,abs(u));return e*s*.62*vLine(u*2.6+3.,t-k*.55);}
vec2 cen2(float k){return k<.5?vec2(-2.05,-.25):k<1.5?vec2(3.75,-1.72):vec2(3.75,.88);}
// pages 4, 5: five streams
float laneZ(float k){return (k-2.)*1.32;}
float squeeze(float x,float b){float a=1.-sm(-5.2,.25,x),o=sm(.9,5.4,x);return mix(a,o,b);}
vec2 lane(float x,float k,float b){float s=squeeze(x,b);float c=laneZ(k)*s;c+=s*.16*sin(x*.9+k*1.7);
  float w=mix(.17/ (1.+0.*k),.31+.12*b,s);float v=.55+.45*vEnv(x*1.25-uTime*1.05+mix(k*2.7,0.,b));w*=mix(1.,v,sm(.05,.5,s));return vec2(c,w);}
// page 8, 9: where the plate is broken
float jag(float z){return .16*sin(z*1.9+.6)+.1*sin(z*4.7+2.)+.055*sin(z*11.3)+.035*(abs(fract(z*2.3)-.5)*4.-1.);}
`;
export const SRGB = `vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
