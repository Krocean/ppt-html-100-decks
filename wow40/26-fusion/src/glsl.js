/* shared shader text */
export const PI = `
#define TAU 6.2831853
#define R0 13.
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
/* value noise that closes: per = whole numbers */
float pn(vec2 p,vec2 per){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
/* strands that follow the magnetic field: three times round the long way for each turn the short way. u = the long way 0..1, v = the short way 0..1.
   x: sharp strands, y: soft clouds */
vec2 strands(float u,float v,float t){
  float a=48.*v+16.*u,b=81.*v+27.*u;float fa=fwidth(a),fb=fwidth(b);if(fa>8.)fa=.0;if(fb>8.)fb=.0;
  float n1=pn(vec2(a+t*.35,u*22.-t*2.2),vec2(16.,22.)),n2=pn(vec2(b-t*.5,u*31.-t*3.4),vec2(27.,31.)),n3=pn(vec2(18.*v+6.*u-t*.22,u*9.+t*.7),vec2(6.,9.));
  float s1=pow(1.-abs(2.*n1-1.),7.),s2=pow(1.-abs(2.*n2-1.),9.);
  s1=mix(s1,.2,smoothstep(.35,1.4,fa));s2=mix(s2,.17,smoothstep(.35,1.4,fb));
  return vec2((s1+.7*s2)*(.35+1.3*n3*n3),n3);}
const vec3 MAG=vec3(1.,.105,.70),WHT=vec3(1.,.72,.93),CYA=vec3(.055,.76,1.),TUN=vec3(.115,.088,.135),VOI=vec3(.0052,.0022,.0105);
/* light of a glowing ring on a point: c = middle, r = radius */
vec3 uRingDummy;
`;
/* light from the plasma ring, for everything solid. q: world point, n: normal, v: to the eye, ro: roughness */
export const LIGHT = `
uniform vec4 uRing; /* xyz middle, w radius */
uniform float uRingI,uTime,uKey;uniform vec3 uKeyDir;
vec3 ringLight(vec3 q,vec3 n,vec3 v,float ro,float metal){
  vec3 p=q-uRing.xyz;float s=uRing.w;vec2 d=normalize(p.xz+vec2(1e-4));vec3 sum=vec3(0.);float a0=atan(d.y,d.x);
  for(int i=0;i<5;i++){float a=a0+(i==0?0.:i==1?.5:i==2?-.5:i==3?1.25:-1.25);vec3 l=vec3(cos(a)*s,0.,sin(a)*s)-p;float L=length(l),e=max(L-s*.2,s*.045)/s*13.;l/=L;
    float w=i==0?1.:i<3?.8:.5;sum+=vec3(max(dot(n,l)*.85+.15,0.))*w*7./(e*e+3.);}
  vec3 r=reflect(-v,n);float g=0.;
  /* where the mirrored ray crosses the plane of the ring, and where it passes closest to the near part */
  float t=-p.y/(abs(r.y)<1e-3?1e-3:r.y);if(t>0.){vec3 h=p+r*t;float m=(length(h.xz)-s)/s*13.;float w=2.2+ro*9.;g+=exp(-m*m/(w*w))*exp(-t/s*.25);}
  vec3 near=vec3(d.x*s,0.,d.y*s)-p;float tc=max(dot(near,r),0.);vec3 cl=near-r*tc;float m2=length(cl)/s*13.;float w2=2.+ro*7.;g+=1.1*exp(-m2*m2/(w2*w2));
  vec3 c=mix(MAG,WHT,.16);
  return uRingI*(sum*c*(1.-metal*.5)+g*mix(MAG,WHT,.3)*metal*(1.25-ro*.8));}
`;
export const OUT = `gl_FragColor=vec4(max(c,vec3(0.)),1.);`;
