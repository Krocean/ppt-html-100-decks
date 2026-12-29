/* world.js : the ground. Everything is painted on it. T = (u: metres to the right, s: metres ahead); world = (u, height, -s). */
import * as THREE from 'three';
import { quad, sdf, GLSL } from './fx.js';
import { CELL } from './figure.js';
export const LANE = 2.4;                                    // width of a painted lane (a lane of this world, not of a stadium)
export const lin = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };   // srgb hex -> linear
export const RED = '#DB452D', WET = '#92211A', WHITE = '#FFF8EE', SHADE = '#3C100D', LIME = '#D9FF45';

/* ---- one set of uniforms, shared by everything that lies on the ground ---- */
export const U = {
  uBend: { value: new THREE.Vector4(0, 0, 0, 0) }, uWhip: { value: new THREE.Vector4() }, uHill: { value: new THREE.Vector4(0, 20, 60, 1) },
  uEye: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunX: { value: new THREE.Vector3() }, uSunY: { value: new THREE.Vector3() },
  uSunC: { value: new THREE.Vector3(.93, .885, .8) }, uAmb: { value: new THREE.Vector3(.075, .04, .036) }, uRed: { value: lin(RED) }, uWhite: { value: lin(WHITE) },
  uHaze: { value: new THREE.Vector4(1, .9, .8, .004) }, tGrain: { value: null }, tWear: { value: null }, tFig: { value: null }, tObj: { value: null },
  uFigA: { value: new THREE.Vector4(0, 0, 0, 1) }, uFigB: { value: new THREE.Vector4(0, 0, 0, 1) }, uFigK: { value: new THREE.Vector4(1, 1, 0, 0) }, uFigS: { value: new THREE.Vector2(1, 1) },
  uObj: { value: new THREE.Vector4(0, 0, 0, 0) }, uObjB: { value: new THREE.Vector4(1, 1, 0, 0) },
  uShade: { value: new THREE.Vector4(1, 0, 1e4, 1) }, uShadeK: { value: 0 }, uStreak: { value: 0 }, uGrain: { value: 1 }, uOct: { value: 1 }, uRelief: { value: 1 }, uWet: { value: 0 }, uSkyC: { value: new THREE.Vector3(1, .9, .8) }, uSkyT: { value: new THREE.Vector3(1, .9, .8) }, uTime: { value: 0 }, uGlow: { value: new THREE.Vector4(0, 0, 1, 0) }
};
export const GROUND = `
uniform vec4 uBend,uWhip,uHill;
float hillf(float x){float c=clamp(x,0.,1.),o=clamp(x-1.,0.,.14);float y=c*c+2.*o-o*o*7.142857;return y*(1.-smoothstep(1.1,1.75,x));}
vec3 ground(vec2 T){float d=max(0.,T.y-uBend.z);vec3 P=vec3(T.x,0.,-T.y);float dl=min(d,110.);P.x+=uBend.x*(dl*dl*.5+dl*(d-dl))+uWhip.x*sin(T.y*uWhip.y-uWhip.z)*smoothstep(1.,26.,d);P.y+=uBend.y*1200.*(1.-exp(-d*d/2400.))+uHill.x*hillf((T.y-uHill.y)/(uHill.z-uHill.y));return P;}
vec3 groundN(vec2 T){vec3 a=ground(T+vec2(.1,0.))-ground(T-vec2(.1,0.)),b=ground(T+vec2(0.,.1))-ground(T-vec2(0.,.1));return normalize(cross(a,b));}`;
export function groundJS(u, s) {
  const b = U.uBend.value, w = U.uWhip.value, h = U.uHill.value, d = Math.max(0, s - b.z), sm = Math.min(1, Math.max(0, (d - 1) / 25)), dl = Math.min(d, 110);
  return new THREE.Vector3(u + b.x * (dl * dl * .5 + dl * (d - dl)) + w.x * Math.sin(s * w.y - w.z) * sm * sm * (3 - 2 * sm), b.y * 1200 * (1 - Math.exp(-d * d / 2400)) + h.x * hillJS((s - h.y) / (h.z - h.y)), -s);
}
export const hillJS = x => { const c = Math.min(1, Math.max(0, x)), o = Math.min(.14, Math.max(0, x - 1)), q = Math.min(1, Math.max(0, (x - 1.1) / .65)); return (c * c + 2 * o - o * o * 7.142857) * (1 - q * q * (3 - 2 * q)); };
export const LIGHT = `
uniform vec3 uSun,uSunX,uSunY,uSunC,uAmb,uRed,uWhite,uSkyC,uSkyT;uniform vec4 uHaze,uFigA,uFigB,uFigK,uObj,uObjB,uShade,uGlow;uniform vec2 uFigS;uniform float uShadeK,uStreak,uGrain,uOct,uRelief,uWet,uTime;uniform sampler2D tGrain,tWear,tFig,tObj;
const vec4 CELL=vec4(${CELL.map(v => v.toFixed(3)).join(',')});
float fig(vec3 P,vec4 F,float k,float slot){if(F.w*uFigS[int(slot)]<.001)return 0.;vec3 g=(P-F.xyz)/(F.w*k);vec2 t=(vec2(dot(g,uSunX),dot(g,uSunY))+CELL.zw)/CELL.xy;if(t.x<.004||t.x>.996||t.y<.004||t.y>.996)return 0.;float d=texture2D(tFig,vec2((t.x+slot)*.5,t.y)).r-.5;float w=uFigK.z+max(0.,t.y-.15)*uFigK.w;return smoothstep(-w,w*.8,d)*uFigS[int(slot)];}
float obj(vec3 P){if(uObj.w<.001)return 0.;vec3 g=P-uObj.xyz;vec2 t=vec2(dot(g,uSunX),dot(g,uSunY))/uObjB.xy+uObjB.zw;if(t.x<.02||t.x>.98||t.y<.02||t.y>.98)return 0.;float s=0.;const float r=.012;s+=texture2D(tObj,t).r*2.;s+=texture2D(tObj,t+vec2(r,0.)).r+texture2D(tObj,t-vec2(r,0.)).r+texture2D(tObj,t+vec2(0.,r)).r+texture2D(tObj,t-vec2(0.,r)).r+texture2D(tObj,t+vec2(r,r)*.7).r+texture2D(tObj,t-vec2(r,r)*.7).r+texture2D(tObj,t+vec2(-r,r)*.7).r+texture2D(tObj,t+vec2(r,-r)*.7).r;return s*.1*uObj.w;}
float shadeAt(vec2 T){return uShadeK*smoothstep(-uShade.w,uShade.w,dot(T,uShade.xy)-uShade.z);}
/* rubber grain: n = tilt of the grain, h = its height, v = its colour */
void grain(vec2 T,out vec2 n,out float h,out float v){vec2 q=T*uGrain;float k=1./(1.+uStreak*7.);q.y*=k;
 vec4 a=texture2D(tGrain,q*1.7),b=texture2D(tGrain,vec2(q.y,-q.x)*.29+.37),c=texture2D(tGrain,q*.052+.11);
 n=((a.xy-.5)*(1.9-.9*uOct)+((b.yx-.5)*.75+(c.xy-.5)*.5)*uOct)*2.;h=mix(a.z,a.z*.5+b.z*.3+c.z*.2,uOct);v=(a.w-.5)*(.8-.3*uOct)+((b.w-.5)*.45+(c.w-.5)*.4)*uOct;}
vec3 lit(vec3 al,vec3 N,vec2 n,vec2 edge,float gloss,vec3 P,vec2 T,vec3 eye){
 vec3 nn=normalize(N+vec3(n.x,0.,-n.y)*.55*uRelief+vec3(edge.x,0.,-edge.y));
 float k=clamp(dot(nn,uSun)/max(uSun.y,.12),0.,2.6);k=k/(1.+.12*k)*1.12;
 float s=max(max(fig(P,uFigA,uFigK.x,0.),fig(P,uFigB,uFigK.y,1.)),max(obj(P),shadeAt(T)));
 vec3 V=normalize(eye-P);float gl=pow(max(dot(nn,normalize(V+uSun)),0.),mix(26.,120.,uWet))*gloss;
 vec3 c=al*(uAmb*(1.+.35*nn.y)+uSunC*k*(1.-s))+uSunC*gl*(1.-s)*.5;
 if(uGlow.w>0.){vec2 g=T-uGlow.xy;c+=al*uGlow.w*exp(-dot(g,g)/(uGlow.z*uGlow.z))*(1.-s*.9);}
 if(uWet>0.){vec3 wn=normalize(mix(N,nn,.22)+vec3(0.));float f=.03+.97*pow(1.-max(dot(V,wn),0.),4.);vec3 R=reflect(-V,wn);vec3 sk=mix(uSkyC,uSkyT,smoothstep(0.,.55,R.y))+uSunC*pow(max(dot(R,uSun),0.),60.)*1.5*(1.-s);float pud=smoothstep(.36,.62,texture2D(tWear,T*.021).x);c=mix(c*mix(1.,.62,uWet),c*.5+sk*f*(1.-s*.8),uWet*mix(.45,1.,pud)*.8);c*=1.-.45*s*uWet;}
 float D=length(eye-P);c=mix(c,uHaze.rgb,1.-exp(-pow(D*uHaze.w,1.5)));return c;}
vec3 fin(vec3 c,vec2 fc){c=max(c,0.);c=mix(c,.75+.25*(1.-exp(-(c-.75)/.25)),step(.75,c));c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715))));return c+(n-.5)/220.;}`;

export function makeTextures(r) {
  const n = 1024, rt = () => new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
  const h2 = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  float tn(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,m)),h1(mod(i+vec2(1,0),m)),f.x),mix(h1(mod(i+vec2(0,1),m)),h1(mod(i+vec2(1,1),m)),f.x),f.y);}
  float tf(vec2 p,float m){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*tn(p,m);p*=2.;m*=2.;a*=.5;}return s;}`;
  // granules: rounded crumbs of rubber of two sizes
  const A = rt(), qa = quad(THREE, h2 + `
  vec2 cell(vec2 p,float m){vec2 i=floor(p),f=p-i;float d1=9.,id=0.;float d2=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,m),o=h22(c);vec2 r=g+.15+o*.7-f;float an=h1(c+7.7)*6.28;r=mat2(cos(an),-sin(an),sin(an),cos(an))*r;r.x*=.78+.5*h1(c+3.1);float d=length(r)*(.85+.4*h1(c+9.));if(d<d1){d2=d1;d1=d;id=h1(c+1.3);}else if(d<d2)d2=d;}float b=clamp((d2-d1)*1.6,0.,1.);return vec2(sqrt(b)*(.55+.45*id),id);}
  float H(vec2 u){vec2 a=cell(u*46.,46.),b=cell(u*97.+.5,97.);return max(a.x,b.x*.62)*.8+tn(u*256.,256.)*.12+tf(u*8.,8.)*.25;}
  void main(){float e=1./1024.;float h=H(vUv),hx=H(vUv+vec2(e,0.))-H(vUv-vec2(e,0.)),hy=H(vUv+vec2(0.,e))-H(vUv-vec2(0.,e));vec2 id=cell(vUv*46.,46.);float v=.5+(id.y-.5)*.6*step(.35,id.x)+(h-.55)*.35;if(id.y>.965)v=1.;if(id.y<.03)v=0.;gl_FragColor=vec4(.5-hx*.9,.5-hy*.9,h*.8,v);}`);
  qa.render(r, A);
  // wear: x slow clouds, y scuffs along the run, z cracks and spike holes, w blotches
  const B = rt(), qb = quad(THREE, h2 + `
  void main(){vec2 u=vUv;float c=tf(u*4.,4.);float sc=tf(vec2(u.x*64.,u.y*3.)+vec2(0.,0.),64.);sc=0.;{float a=.5;vec2 p=vec2(u.x*48.,u.y*4.);for(int i=0;i<4;i++){vec2 q=p;vec2 ii=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 m=vec2(48.,4.)*exp2(float(i));sc+=a*mix(mix(h1(mod(ii,m)+float(i)),h1(mod(ii+vec2(1,0),m)+float(i)),f.x),mix(h1(mod(ii+vec2(0,1),m)+float(i)),h1(mod(ii+vec2(1,1),m)+float(i)),f.x),f.y);p*=2.;a*=.5;}}
  float ck=abs(tf(u*6.+3.,6.)-.5);ck=1.-smoothstep(.0,.012,ck);vec2 g=u*40.,i=floor(g);vec2 o=h22(mod(i,40.)+5.);float hole=(1.-smoothstep(.05,.11,length(fract(g)-.2-o*.6)))*step(.62,h1(mod(i,40.)+2.));
  gl_FragColor=vec4(c,sc,max(ck*.8*step(.5,tf(u*3.+9.,3.)),hole),tf(u*13.+1.,13.));}`);
  qb.render(r, B); r.setRenderTarget(null);
  U.tGrain.value = A.texture; U.tWear.value = B.texture;
}

/* ---- the floor ---- */
export function makeFloor() {
  const nx = 72, ny = 168, geo = new THREE.PlaneGeometry(2, 2, nx, ny);
  const u = { ...U, uLines: { value: new THREE.Vector4(LANE, .075, 4, 1) }, uGap: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(1e5, 1e5, 0, 0)) }, uFlood: { value: 0 }, uFloodAt: { value: new THREE.Vector3(0, 0, 0) }, uMarks: { value: 1 }, uSpan: { value: new THREE.Vector4(420, 90, 640, 0) }, uInfield: { value: .6 }, uTick: { value: new THREE.Vector4(10, 0, 1, 1) }, uCross: { value: [0, 1, 2].map(() => new THREE.Vector4(1e5, .1, -20, 20)) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
    vertexShader: GROUND + `uniform vec3 uEye;uniform vec4 uSpan;varying vec2 vT;varying vec3 vP,vN;void main(){vec2 a=position.xy;a.x=sign(a.x)*pow(abs(a.x),2.6)*uSpan.x;float y=a.y;a.y=y<0.?-pow(-y,1.8)*uSpan.y:pow(y,2.6)*uSpan.z;vT=a+uEye.xy;vP=ground(vT);vN=groundN(vT);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: LIGHT + `uniform vec4 uLines,uGap[4],uTick,uCross[3];uniform float uFlood,uMarks,uInfield;uniform vec3 uFloodAt;varying vec2 vT;varying vec3 vP,vN;
    float cov(float d,float hw,float f){return clamp((min(d+f*.5,hw)-max(d-f*.5,-hw))/f,0.,1.);}
    void main(){vec2 T=vT;vec2 fw=max(fwidth(T),vec2(1e-4));vec2 n;float h,v;grain(T,n,h,v);vec4 w=texture2D(tWear,T*vec2(.042,.011)),w2=texture2D(tWear,T*vec2(.19,.13)+.3);
     float L=uLines.x,k=floor(T.x/L+.5),du=T.x-k*L;float on=step(abs(k),uLines.z+.5)*uLines.w;for(int i=0;i<4;i++){vec4 g=uGap[i];on*=1.-step(g.x,T.y)*step(T.y,g.y)*step(g.z,T.x)*step(T.x,g.w);}
     float hw=uLines.y;float fl=uFlood*(1.+(w.w-.5)*.8);hw+=fl*L*.75;float c=cov(du,hw,fw.x)*max(on,step(.3,uFlood));
     float e=.028;vec2 ed=vec2(0.);ed.x=(cov(du+e,hw,max(fw.x,e))-cov(du-e,hw,max(fw.x,e)))*.0+sign(du)*smoothstep(.05,.0,abs(abs(du)-hw))*on*.9*smoothstep(.06,.01,fw.x)*(1.-uFlood);
     /* small marks of a real track: a tick in every lane, a triangle now and then */
     if(uMarks>0.){float per=uTick.x,q=floor(T.y/per+.5),dy=T.y-q*per;float f=fw.y+uStreak;float lane=floor(T.x/L),lu=T.x-(lane+.5)*L;float ok=step(abs(lane+.5),uLines.z);
      float tick=cov(dy,.06,f)*cov(lu,.34,fw.x)*ok;float ty=dy-per*.5;float tr=0.;if(mod(q,3.)<.5){float wd=(.42-ty)*.5;tr=clamp((wd-abs(lu))/fw.x+.5,0.,1.)*clamp((ty+.42)/fw.y+.5,0.,1.)*step(ty,.42)*ok/(1.+uStreak*2.);}
      for(int i=0;i<4;i++){vec4 g=uGap[i];float in_=step(g.x,T.y)*step(T.y,g.y)*step(g.z,T.x)*step(T.x,g.w);tick*=1.-in_;tr*=1.-in_;}c=max(c,max(tick,tr*uTick.z)*uMarks);}
     for(int i=0;i<3;i++){vec4 x=uCross[i];float a=cov(T.y-x.x,x.y,fw.y+uStreak)*step(x.z,T.x)*step(T.x,x.w);c=max(c,a);ed.y+=sign(T.y-x.x)*smoothstep(.05,0.,abs(abs(T.y-x.x)-x.y))*.8*smoothstep(.06,.01,fw.y)*step(x.z,T.x)*step(T.x,x.w);}
     float worn=smoothstep(.2,.34,w.w*.55+h*.35+w.y*.25-.18-w2.z*.25);c*=mix(1.,worn,(1.-.95*uFlood)*smoothstep(.3,.02,fw.x*.6));
     float inf=smoothstep(0.,.3,abs(T.x)-L*uLines.z-.2)*uInfield;
     vec3 red=uRed*(1.+v*.75)*(.8+.42*w.x)*(1.-.2*smoothstep(.45,.75,w.y));red*=mix(1.,.72,w2.z*.8);red=mix(red,red*red*1.1+red*.18,inf*.6);
     vec3 wh=uWhite*(.9+.1*w2.w)*(1.-.10*v*v)*(1.-.12*smoothstep(.55,.8,w.y));
     vec3 al=mix(red,wh,c);vec3 col=lit(al,normalize(vN),n*mix(1.,.5,c),ed,.10*(1.-c)+.03,vP,T,cameraPosition);
     gl_FragColor=vec4(fin(col,gl_FragCoord.xy),1.);}` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; return mesh;
}

/* ---- the sky ---- */
export function makeSky() {
  const u = { ...U, inv: { value: new THREE.Matrix4() }, uDisc: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: true, depthWrite: false,
    vertexShader: 'uniform mat4 inv;varying vec3 vD;void main(){vec4 a=inv*vec4(position.xy,1.,1.),b=inv*vec4(position.xy,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(position.xy,.9999999,1.);}',
    fragmentShader: LIGHT + `uniform float uDisc;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(uHaze.rgb,uSkyC,smoothstep(-.02,.12,d.y));c=mix(c,uSkyT,smoothstep(.05,.75,d.y));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,900.)*3.+pow(s,40.)*.35+pow(s,6.)*.16)*uDisc;c*=1.+(texture2D(tWear,vec2(atan(d.x,-d.z)*.3,d.y*1.4)).x-.5)*.05;gl_FragColor=vec4(fin(c,gl_FragCoord.xy),1.);}` }));
  m.frustumCulled = false; m.renderOrder = 1; return m;
}

/* ---- paint on the floor: words and figures ---- */
const cache = {};
export function textSDF(text, o = {}) {
  const key = text + JSON.stringify(o); if (cache[key]) return cache[key]; const box = text.startsWith('#') ? text.slice(1).split(':').map(Number) : null;   // '#8:1' = a painted bar
  const fs = o.px || 200, pad = o.pad || 26, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), font = `${o.weight || 400} ${fs}px ${o.font || 'Title'}`;
  g.font = font; if (o.spacing) g.letterSpacing = o.spacing + 'px'; const lines = text.split('\n'), ms = lines.map(l => g.measureText(l)), lead = fs * (o.leading || 1.1);
  const wd = Math.max(...ms.map(m => m.actualBoundingBoxRight + m.actualBoundingBoxLeft)), asc = Math.max(...ms.map(m => m.actualBoundingBoxAscent)), des = Math.max(...ms.map(m => m.actualBoundingBoxDescent));
  if (box) { c.width = 40 * box[0] / box[1] + pad * 2; c.height = 40 + pad * 2; g.fillStyle = '#fff'; g.fillRect(pad, pad, c.width - pad * 2, 40); } else {
  c.width = Math.ceil(wd + pad * 2); c.height = Math.ceil(asc + des + lead * (lines.length - 1) + pad * 2); g.font = font; if (o.spacing) g.letterSpacing = o.spacing + 'px'; g.fillStyle = '#fff';
  lines.forEach((l, i) => g.fillText(l, pad + ms[i].actualBoundingBoxLeft + (o.align === 'center' ? (wd - ms[i].width) / 2 : 0), pad + asc + lead * i)); }
  const R = o.range || 22, f = sdf(c, R), one = new Uint8Array(f.w * f.h), d = f.data; for (let y = f.h - 1, i = 0; y >= 0; y--) for (let k = y * f.w, e = k + f.w; k < e; k++, i += 4) one[k] = d[i];
  const t = new THREE.DataTexture(one, f.w, f.h, THREE.RedFormat); t.unpackAlignment = 1; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return cache[key] = { tex: t, w: f.w, h: f.h, pad, R, tw: f.w - pad * 2, th: f.h - pad * 2 };
}
const DV = GROUND + `uniform vec4 uAt,uSize;uniform vec2 uPad,uWarp;varying vec2 vQ,vT;varying vec3 vP,vN;uniform float uStreak;
 void main(){vec2 q=uv;q=(q-.5)*(1.+2.*uPad)+.5;vQ=q;vec2 l=(q-vec2(uSize.z,.5))*uSize.xy;vec2 ax=vec2(cos(uAt.z),sin(uAt.z)),ay=vec2(-ax.y,ax.x);vec2 T=uAt.xy+ax*l.x+ay*l.y;T.y-=uWarp.x*l.x*l.x+uWarp.y*l.y*l.y;vT=T;vP=ground(T);vN=groundN(T);vP+=vN*.012;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const DF = LIGHT + `uniform sampler2D tSdf;uniform vec4 uAt,uSize,uCol;uniform vec4 uTex;uniform vec3 uCut;uniform float uWear,uBlur,uFade;varying vec2 vQ,vT;varying vec3 vP,vN;
 float sd(vec2 q){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return -1.;return (texture2D(tSdf,q).r-.502)*2.;}
 void main(){vec2 T=vT,q=vQ;vec2 sc=uTex.xy/uSize.xy;/* texels per unit */vec2 fw=fwidth(q)*uTex.xy;float w=clamp(max(fw.x,fw.y)*.5/uTex.z,.02,.9);
  float c=0.,d0=sd(q);
  float far=uBlur*.5*max(sc.x,sc.y)/uTex.z+w+.06;/* further from every edge than the smear reaches: nothing to add up */
  if(d0<-far&&far<.95)discard;
  if(uBlur>.02&&!(d0>far&&far<.95)){vec2 ax=vec2(cos(uAt.z),sin(uAt.z));vec2 dq=vec2(ax.y,ax.x)*uBlur/uSize.xy;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<8;i++){float d=sd(q+dq*((float(i)+j)/8.-.5));c+=smoothstep(-w,w,d);}c/=8.;}
  else c=smoothstep(-w,w,d0);
  if(c<.004)discard;
  vec2 n;float h,v;grain(T,n,h,v);vec4 wr=texture2D(tWear,T*vec2(.045,.03)+.13),w2=texture2D(tWear,T*.17+.3);
  float fn=smoothstep(.4,.03,max(fwidth(T.x),fwidth(T.y)*.4));
  float worn=smoothstep(.0,.13,wr.w*.62+h*.34+wr.y*.2-.26-w2.z*.3+min(d0+.1,.25)*.3-(uWear-.5)*.5);c*=mix(1.,worn,fn*step(.001,uWear));
  vec2 e=1.5/uTex.xy;vec2 g=vec2(sd(q+vec2(e.x,0.))-sd(q-vec2(e.x,0.)),sd(q+vec2(0.,e.y))-sd(q-vec2(0.,e.y)));vec2 ax=vec2(cos(uAt.z),sin(uAt.z)),ay=vec2(-ax.y,ax.x);vec2 gT=ax*g.x+ay*g.y;float rim=smoothstep(uCut.z>1.?.34:.17,.0,abs(d0-.05))*step(uBlur,.05);vec2 ed=-gT*rim*3.2*uCut.z;
  vec3 al=uCol.rgb*(.92+.08*w2.w)*(1.-.12*v*v);vec3 col=lit(al,normalize(vN),n*.42,ed,.03,vP,T,cameraPosition);
  float a=c*uCol.a*uFade;a*=smoothstep(uCut.x-uCut.y,uCut.x,q.x)*1.;gl_FragColor=vec4(fin(col,gl_FragCoord.xy),a);}`;
const dgeo = new THREE.PlaneGeometry(1, 1, 40, 14);
/** paint(scene, 'text', { h: height in metres, s, u, rot: 0 = read from left to right of the runner, 90 = read along the run, stretch, x: anchor 0..1 }) */
export function paint(scene, text, o = {}) {
  const T = textSDF(text, o.sdf || {}), m = new THREE.Mesh(dgeo, new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: DF, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20, side: THREE.DoubleSide,
    uniforms: { ...U, tSdf: { value: T.tex }, uAt: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector4(1, 1, 0, 0) }, uTex: { value: new THREE.Vector4(T.w, T.h, T.R, T.pad) }, uCol: { value: new THREE.Vector4(1, 1, 1, 1) }, uPad: { value: new THREE.Vector2() }, uWarp: { value: new THREE.Vector2() }, uCut: { value: new THREE.Vector3(-1, .01, 1) }, uWear: { value: o.wear ?? .5 }, uBlur: { value: 0 }, uFade: { value: 1 } } }));
  m.frustumCulled = false; m.renderOrder = 2; scene.add(m); const u = m.material.uniforms, c = lin(o.color || WHITE); u.uCol.value.set(c.x, c.y, c.z, 1);
  const P = { mesh: m, u, T, s: o.s || 0, u0: o.u || 0, rot: o.rot || 0, h: o.h || 1, stretch: o.stretch || 1, x: o.x ?? .5,
    /** size of the letters themselves in metres */
    get width() { return P.h / (T.th / T.tw) * P.stretch; },
    set(q = {}) {
      Object.assign(P, q); const k = P.h / T.th, kx = k * P.stretch, W = T.w * kx, H = T.h * k; u.uAt.value.set(P.u0, P.s, P.rot * Math.PI / 180, 0);
      u.uSize.value.set(W, H, (T.pad + P.x * T.tw) / T.w, 0); const b = q.blur || 0; u.uBlur.value = b; const sn = Math.abs(Math.sin(u.uAt.value.z)), cs = Math.abs(Math.cos(u.uAt.value.z)); u.uPad.value.set(b * .55 * sn / W, b * .55 * cs / H);
      u.uFade.value = q.fade ?? 1; m.visible = u.uFade.value > .003 && q.on !== false; u.uWarp.value.set(q.warpX || 0, q.warpY || 0); return P;
    } };
  P.set(); return P;
}
export { GLSL };
