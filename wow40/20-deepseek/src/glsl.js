// shared shader code
export const COMMON = `
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h11(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
vec3 h31(float n){return vec3(h11(n+11.25),h11(n+183.5),h11(n+371.75));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
// a cheap divergence-free looking swirl made of sines
vec3 swirl(vec3 p,float t){return vec3(sin(p.y*1.7+t*.7+1.3*sin(p.z*1.1+t*.31)),sin(p.z*1.9-t*.53+1.1*sin(p.x*1.3-t*.23)),sin(p.x*1.6+t*.61+1.2*sin(p.y*1.2+t*.37)));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
// the living whale: local model space, length 1, head at +x, up +y, sides +-z
export const WHALE = `
uniform vec4 uSwim;   // phase, tail amplitude, bend up/down, bend sideways
uniform vec2 uFlap;   // flipper angle, flipper beat
vec4 gS; vec2 gF; // what is used: copies of the uniforms, or the values of one whale of the pod
void whaleDeform(inout vec3 p,inout vec3 n,float part,float span){
  if(part>.5&&part<2.5){ // flippers: 1 left (+z), 2 right (-z)
    float sg=part<1.5?1.:-1.; vec3 r=vec3(.135,-.040,.078*sg);
    float a=(gF.x+gF.y*sin(gS.x*.5-span*1.6))*(.25+.75*span); a*=sg;
    vec3 q=p-r; float c=cos(a),s=sin(a);
    q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z)*1.; n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z); p=r+q;
  }
  float s=.42-p.x, e=gS.y*(.010+.085*s*s), ph=gS.x-5.2*s, m=s-.35;
  float de=gS.y*.17*s;
  float Y=e*sin(ph)+gS.z*m*m, dY=-(de*sin(ph)-5.2*e*cos(ph)+2.*gS.z*m);
  float Z=gS.w*m*m, dZ=-2.*gS.w*m;
  vec3 T=normalize(vec3(1.,dY,dZ)), U=normalize(vec3(0.,1.,0.)-T*T.y), B=cross(T,U);
  vec3 q=vec3(p.x-.0*Y,Y,Z)+U*p.y+B*p.z; n=normalize(T*n.x+U*n.y+B*n.z); p=q;
}
`;
export const FINISH = `
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 toSrgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
`;
