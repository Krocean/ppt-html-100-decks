/* glsl.js : the light of this world. Cream, serum, softboxes. Shared by the sheet of cream, the drops and the solid things. */
export const NOISE = `
float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
float sn(vec2 p){return vn(p)*2.-1.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float gau(float x){return exp(-x*x);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float seg(vec2 p,vec2 a,vec2 b,out float u){vec2 d=b-a;u=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*u);}
`;
export const OUT = `
vec3 toneC(vec3 c){vec3 s=.62+.38*(1.-exp(-(c-.62)/.38));return mix(c,s,step(.62,c));}
vec3 toS(vec3 c){c=max(c,0.);return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 toL(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
float ign(vec2 f){return fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715))));}
vec3 fin(vec3 c){return toS(toneC(c))+(ign(gl_FragCoord.xy)-.5)/200.;}
`;
/** uL key light; uKey, uAmb colours; uSoft = softbox half width, half height, softness, power; uSky top / bottom colours of the reflected room */
export const LIT = `
uniform vec3 uL,uKey,uAmb,uSkyT,uSkyB;uniform vec4 uSoft;
vec3 envB(vec3 r,float rough,vec4 bx){
  vec3 U=normalize(vec3(uL.y,-uL.x,0.)+vec3(1e-4,0.,0.)),W=cross(U,uL);
  float d=dot(r,uL);vec2 q=vec2(dot(r,U),dot(r,W))/max(d,.05);float s=bx.z+rough;
  float b=smoothstep(bx.x+s,bx.x-s,abs(q.x))*smoothstep(bx.y+s,bx.y-s,abs(q.y))*step(.05,d);
  vec3 L2=normalize(vec3(.86,.18,.42));float d2=dot(r,L2);vec2 q2=vec2(dot(r,vec3(.2,-.97,0.)),r.z-.42*d2)/max(d2,.05);
  float b2=smoothstep(.55+s,.55-s,abs(q2.x))*smoothstep(.10+s,.10-s,abs(q2.y))*step(.05,d2);
  return mix(uSkyB,uSkyT,smoothstep(-.35,.95,r.z))+(b*bx.w+b2*bx.w*.35/(1.+rough*4.))*vec3(1.,.965,.92);
}
vec3 env(vec3 r,float rough){return envB(r,rough,uSoft);}
float fres(float nv,float f0){return f0+(1.-f0)*pow(1.-clamp(nv,0.,1.),5.);}
/* light comes back out of the cream: the red goes farthest */
vec3 cream(vec3 N,vec3 V,vec3 alb,float gloss,float sh,float ao,float thin){
  float ndl=dot(N,uL);vec3 w=vec3(.80,.52,.40);
  vec3 dif=pow(clamp((ndl+w)/(1.+w),0.,1.),vec3(1.35));
  vec3 shc=vec3(pow(sh,.42),pow(sh,.95),pow(sh,1.25)),aoc=vec3(pow(ao,.35),pow(ao,.85),pow(ao,1.1));
  vec3 c=alb*(uKey*dif*mix(vec3(.74,.42,.31),vec3(1.),shc)+uAmb*(.62+.38*N.z)*aoc);
  c+=alb*vec3(1.,.40,.22)*max(thin,0.)*uKey*.5;
  float nv=dot(N,V),F=min(fres(nv,.045),.5);vec3 R=reflect(-V,N);
  c+=env(R,mix(.75,.16,max(gloss,0.)))*F*mix(.35,.8,gloss)*mix(.35,1.,ao)*mix(.55,1.,sh);
  return c;
}
/* amber serum of thickness s over a bed */
vec3 through(float s){return exp(-vec3(.50,2.25,7.)*s);}
`;
