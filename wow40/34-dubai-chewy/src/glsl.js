const noise = head => `${head}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* smooth noise between random numbers at the corners of a grid, h4: four corners at once. vn stands dozens of times in the big program of kinds.js, and the graphics card has to make its code anew each time: so it is kept short */
vec4 h4(vec2 x,vec2 y,float z){vec2 u=x*(z+31.32),v=y*(y+31.32),w=z*(x+31.32);vec4 d=u.xyxy+v.xxyy+w.xyxy;return fract((x.xyxy+d+(y.xxyy+d))*(z+d));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec3 a=fract(i*.1031),b=fract((i+1.)*.1031);vec2 x=vec2(a.x,b.x),y=vec2(a.y,b.y);vec4 h=h4(x,y,a.z),k=h4(x,y,b.z),m=mix(vec4(h.xz,k.xz),vec4(h.yw,k.yw),f.x);vec2 n=mix(m.xz,m.yw,f.y);return mix(n.x,n.y,f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=p*2.03+vec3(3.1,7.7,1.3);a*=.5;}return s/.9375;}
/* F1, F2, id of the nearest */
vec3 wor(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int n=0;n<CELLS;n++){vec3 g=vec3(n/9-1,(n/3)%3-1,n%3-1),o=h33(i+g),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
/** for everything that is drawn: how often the loops run is fixed, the compiler writes them out */
export const NOISE = noise('#define CELLS 27\n#define OCT 4');
/** for what is cooked once: the loops are told from outside how often they run (TIMES), so they stay loops. Windows wrote them out, 27 cells at a time, and the first picture waited two seconds for it */
export const COOKING = noise('uniform int CELLS,OCT;'), TIMES = { CELLS: { value: 27 }, OCT: { value: 4 } };
/* what stands behind everything: the same function paints the backdrop and the haze, so the ground melts into the back wall */
export const BACK = `
uniform vec3 uBgA,uBgB,uGlow;uniform vec4 uGlowAt;uniform vec2 uPx;
vec3 back(vec2 fc){vec2 u=fc*uPx;vec2 d=(u-uGlowAt.xy)*vec2(1.7778,1.);return mix(uBgB,uBgA,smoothstep(0.,1.,u.y))+uGlow*exp(-dot(d,d)*uGlowAt.z);}
`;
