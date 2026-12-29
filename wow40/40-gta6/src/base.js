/* base.js : the road everything stands on. Shared uniforms, the bend of the land, light, sky. s = metres along the road (forward = -z). */
import * as THREE from 'three';
export const col = h => new THREE.Color(h);
export const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// hills: [centre s, height, width]
const HILLS = [[610, 15, 95], [5060, 13, 90]];
export const hill = s => HILLS.reduce((a, [c, h, w]) => a + h * Math.exp(-(((s - c) / w) ** 2)), 0);
export const hillD = s => HILLS.reduce((a, [c, h, w]) => a + h * Math.exp(-(((s - c) / w) ** 2)) * -2 * (s - c) / w / w, 0);
const f = n => n.toFixed(4);
export const U = {
  uFlip: { value: 1 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1280, 720) }, uCam: { value: new THREE.Vector3() },
  uSun: { value: new THREE.Vector3(0, .05, -1) }, uZen: { value: col(0) }, uMid: { value: col(0) }, uHor: { value: col(0) }, uHorS: { value: col(0) }, uSunC: { value: col(0) }, uCloudL: { value: col(0) }, uCloudD: { value: col(0) },
  uSky: { value: 1 }, uStars: { value: 0 }, uCloud: { value: .5 }, uCity: { value: 0 }, uSunR: { value: .05 }, uAmb: { value: col(0) }, uFog: { value: .001 },
  uL: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 1)) }, uLC: { value: Array.from({ length: 4 }, () => col(0)) },
  uNoise: { value: null }, uRefl: { value: null }, uWet: { value: 1 }, uRain: { value: 0 }, uHead: { value: 0 }
};
export const COMMON = `
uniform float uFlip,uTime,uSky,uStars,uCloud,uCity,uSunR,uFog,uWet,uRain,uHead;uniform vec2 uRes;uniform vec3 uCam,uSun,uZen,uMid,uHor,uHorS,uSunC,uCloudL,uCloudD,uAmb;uniform vec4 uL[4];uniform vec3 uLC[4];uniform sampler2D uNoise;
float hill(float s){return ${HILLS.map(([c, h, w]) => `${f(h)}*exp(-pow((s-${f(c)})/${f(w)},2.))`).join('+')};}
vec3 bend(vec3 w){w.y=w.y*uFlip+hill(-w.z);return w;}
float h11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
export const LIGHT = `
vec3 fogCol(vec3 d){float a=dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5));return mix(uHor,uHorS,pow(clamp(.5+.5*a,0.,1.),5.))*uSky;}
vec3 fog(vec3 c,vec3 P){vec3 d=P-uCam;float l=length(d);return mix(c,fogCol(d/l),1.-exp(-l*uFog));}
vec3 lights(vec3 P,vec3 N,float wrap){vec3 o=vec3(0.);for(int i=0;i<4;i++){vec3 d=uL[i].xyz-P;if(uFlip<0.)d.y=-uL[i].y-P.y;float l=dot(d,d);o+=uLC[i]*max(0.,(dot(N,d/sqrt(l))+wrap)/(1.+wrap))*uL[i].w*uL[i].w/(l+uL[i].w*uL[i].w*.12);}return o;}
vec3 ambient(vec3 N){return uAmb*(.35+.65*(N.y*uFlip*.5+.5))*uSky;}
vec3 sunlit(vec3 N){return uSunC*max(0.,dot(vec3(N.x,N.y*uFlip,N.z),uSun))*.12*smoothstep(-.06,.04,uSun.y)*uSky;}
`;
export const SKYF = `
vec3 skyBase(vec3 d){float a=dot(normalize(d.xz+1e-5),normalize(uSun.xz+1e-5)),h=max(d.y,0.);float s=pow(clamp(.5+.5*a,0.,1.),5.);
 vec3 hor=mix(uHor,uHorS,s);float k=1.-exp(-h*(8.5-3.6*s));vec3 c=mix(hor,uMid,k);c=mix(c,uZen,smoothstep(.12,.78,h));
 float m=max(dot(d,uSun),0.);c+=uSunC*(.05*pow(m,9.)+.10*pow(m,60.)+.16*pow(m,420.));return c;}
`;
// a pixel at the rim of a triangle can blow up; keep every value finite
const SAFE = 'vec3 z_=gl_FragColor.rgb;if(any(isnan(z_))||any(isinf(z_)))z_=vec3(0.);gl_FragColor.rgb=clamp(z_,0.,40.);}';
export function mat(vs, fs, uniforms = {}, extra = {}) {
  return new THREE.ShaderMaterial({ uniforms: { ...U, ...uniforms }, vertexShader: COMMON + vs, fragmentShader: COMMON + LIGHT + fs.trimEnd().replace(/\}$/, SAFE), side: THREE.DoubleSide, blending: extra.transparent ? THREE.NormalBlending : THREE.NoBlending, ...extra });
}
/* ---------- baked noise: r cloud, g long streaks, b fine grain, a puddles ---------- */
export function bakeNoise(r) {
  const rt = new THREE.WebGLRenderTarget(1024, 1024, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false }); rt.texture.anisotropy = 8;
  const m = new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;
float h(vec2 p,float P){p=mod(p,P);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,P),h(i+vec2(1,0),P),f.x),mix(h(i+vec2(0,1),P),h(i+vec2(1,1),P),f.x),f.y);}
float fbm(vec2 p,float P,int o){float a=.5,s=0.,t=0.;for(int i=0;i<9;i++){if(i>=o)break;s+=a*n(p+float(i)*17.3,P);t+=a;a*=.52;p*=2.;P*=2.;}return s/t;}
void main(){vec2 w=vec2(fbm(v*4.,4.,5),fbm(v*4.+9.,4.,5))-.5;float c=fbm(v*5.+w*2.2,5.,8);float k=fbm(vec2(v.x*3.+w.x*1.2,v.y*26.+w.y*5.),1024.,5);k=fbm(vec2(v.x*4.,v.y*32.)+w*vec2(1.5,3.),4.,1)*.0+k;
 float g=n(v*256.,256.)*.5+n(v*512.,512.)*.5;float p=fbm(v*6.+w*.8+3.,6.,6);gl_FragColor=vec4(c,fbm(vec2(v.x*3.,v.y*24.)+w*vec2(1.6,4.),24.,6),g,p);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); s.add(q); q.frustumCulled = false;
  r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.setRenderTarget(null); m.dispose(); return rt.texture;
}
/* ---------- sky ---------- */
export function makeSky() {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uInvP: { value: new THREE.Matrix4() }, uCamW: { value: new THREE.Matrix4() } }, depthWrite: false, depthTest: true,
    vertexShader: `varying vec3 vD;uniform mat4 uInvP,uCamW;void main(){vec4 p=uInvP*vec4(position.xy,1.,1.);vD=mat3(uCamW)*(p.xyz/p.w);gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: COMMON + SKYF + `varying vec3 vD;
void main(){vec3 d=normalize(vD);d.y*=uFlip;float h=d.y;vec3 c=skyBase(d);vec2 sx=normalize(uSun.xz+1e-5);float az=atan(d.x*-sx.y+d.z*sx.x,dot(d.xz,sx));
 float m=dot(d,uSun);
 // sun: a wide, low, soft disc; redder at its foot
 float ang=acos(clamp(m,-1.,1.)),R=uSunR;float aa=max(fwidth(ang),.0004);float disc=1.-smoothstep(R-aa*1.5,R+aa*1.5,ang);float vy=(d.y-uSun.y)/R*.5+.5;vec3 sc=mix(vec3(1.,.13,.10),vec3(1.,.40,.085),smoothstep(.12,1.,vy))*dot(uSunC,vec3(.20))*(1.+.9*exp(-dot(uSunC,vec3(1.))*.5));
 if(h>-.02){
 // high clouds on a flat ceiling, lit from below by the sun
 if(uCloud>.01){vec2 q=d.xz/(max(h,0.)+.09)*.052+vec2(uTime*.0006,0.);vec2 t=-sx*.012;float a=texture2D(uNoise,q).r,b=texture2D(uNoise,q+t).r,e=texture2D(uNoise,q*3.1+.3).r;float dn=a+(e-.5)*.22;float cv=smoothstep(.62-uCloud*.26,.92-uCloud*.22,dn)*smoothstep(.015,.10,h);
  float lit=clamp((a-b)*7.+.42+.30*(1.-smoothstep(.4,.8,dn)),0.,1.);float near=pow(max(m,0.),3.);vec3 cc=mix(uCloudD,uCloudL*(.55+1.5*near),lit*lit*(.35+.65*near)*1.35+.06);c=mix(c,cc,cv*.92);
  // long bars above the horizon
  float g=texture2D(uNoise,vec2(az*.16+.13,h*1.35+.21)).g;float bar=smoothstep(.55,.70,g)*smoothstep(.0,.035,h)*(1.-smoothstep(.12,.32,h))*uCloud*1.5;disc*=1.-.62*clamp(bar,0.,1.);c=mix(c,mix(uCloudD*1.05,uCloudL*1.25,smoothstep(.25,1.,near*(.5+g))),clamp(bar,0.,1.)*.72);}
 c=mix(c,sc*1.25,disc);
 if(uStars>.01){vec2 q=vec2(atan(d.x,d.z)*90.,h*150.);vec2 i=floor(q);float r=h21(i);vec2 o=fract(q)-vec2(h21(i+3.),h21(i+7.))*.6-.2;float s=smoothstep(.16,.0,length(o))*step(.955,r)*smoothstep(.06,.4,h);c+=s*uStars*(.5+.9*h21(i+11.))*vec3(1.,.86,.95);}
 // a far town along the bay
 if(uCity>.01&&h<.12){float x=az*74.;float id=floor(x),fx=fract(x);float hh=0.;for(int k=0;k<2;k++){float kk=float(k);float X=x*(1.-.37*kk)+kk*13.7,I=floor(X),fr=fract(X);float bh=(.005+.034*pow(h11(I+kk*50.),2.6))*smoothstep(-1.75,-.9,az)*smoothstep(-.02,-.25,az)*(1.+1.4*exp(-pow((az+.62)*6.,2.)));float w=step(.08,fr)*step(fr,.92);if(h<bh*w){hh=1.;vec2 cell=vec2(floor(fr*4.),floor(h*620.));float on=step(.70,h21(cell+I*7.3+kk*91.));vec2 cf=vec2(fract(fr*4.),fract(h*620.));vec3 bc=mix(uCloudD*.35,uHor*.16,.4);c=bc+on*step(.25,cf.x)*step(.3,cf.y)*mix(vec3(1.,.55,.28),vec3(1.,.42,.7),step(.8,h21(vec2(I,kk))))*1.6*uCity;}}}
 }
 gl_FragColor=vec4(c*uSky,1.);}` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 50; return q;
}
/* ---------- road, land, sea ---------- */
function strip(nx, nz) { const g = new THREE.PlaneGeometry(1, 1, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, -.5); return g; }
export const uS0 = { value: 0 };
export function makeRoad(o = {}) {
  const g = strip(6, 220);
  const fork = { value: o.fork || 0 }, amt = { value: o.split || 0 }, uLot = { value: 0 }, uPool = { value: 0 }, uSpl = { value: 0 };
  const m = mat(`uniform float uS0,uFork,uSplit,uLot;varying vec3 vP;varying vec2 vR;void main(){float z=-position.z;float s=uS0-14.+z*z*1500.;vR=vec2(position.x*(15.6+uLot*130.*step(s,6266.)),s);vec3 p=vec3(vR.x,0.,-s);if(uFork!=0.){float q=max(0.,s-uSplit);p.x+=uFork*(q*q*.0062/(1.+q*.0075));p.y+=.012*(1.+uFork);if(s<uSplit-1.)p.y-=.05;}p=bend(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `uniform sampler2D uRefl;uniform float uLot,uPool,uSpl;varying vec3 vP;varying vec2 vR;
float bandA(float x,float c,float w){float a=fwidth(x)*.8+.004;return smoothstep(w+a,w-a,abs(x-c));}
vec2 ripple(vec2 p,float k){vec2 o=vec2(0.);for(int j=0;j<2;j++){vec2 q=p*(1.6+float(j)*1.1)+float(j)*7.;vec2 i=floor(q),f=fract(q)-.5;float r=h21(i+float(j)*31.);vec2 c=f-(vec2(h21(i+5.),h21(i+9.))-.5)*.5;float t=fract(uTime*(.55+.4*r)+r*9.);float l=length(c);float w=sin((l-t*.55)*60.)*exp(-pow((l-t*.55)*16.,2.))*(1.-t);o+=c/(l+.02)*w;}return o*k;}
void main(){vec3 V=normalize(uCam-vP);float dist=length(uCam-vP);vec2 p=vR;
 vec4 n1=texture2D(uNoise,p*vec2(.055,.022)),n2=texture2D(uNoise,p*vec2(.42,.42)*.6);
 float gr=n2.b;float rut=exp(-pow((abs(abs(p.x)-3.6)-.95)*1.6,2.));
 float pud=smoothstep(.50,.62,n1.a+rut*.10+(uRain*.09)+uPool*.6)*uWet;
 float wet=clamp(uWet*(.42+.4*n1.r)+pud,0.,1.);
 vec3 al=mix(vec3(.030,.026,.036),vec3(.055,.046,.058),gr*.7+n1.r*.5);al*=mix(1.,.55,wet);al*=.85+.3*rut;
 // cracks and tar seams
 float seam=smoothstep(.012,.0,abs(n2.r-.5))*.6;al*=1.-seam*.5;
 // paint
 float worn=smoothstep(.22,.5,n2.a*.6+gr*.5);float yl=max(bandA(p.x,.16,.055),bandA(p.x,-.16,.055));float dash=smoothstep(.0,.02,.27-fract(p.y/12.));float wl=max(bandA(abs(p.x),7.05,.075),bandA(abs(p.x),3.6,.06)*dash);
 vec3 paint=(vec3(.62,.27,.045)*yl+vec3(.50,.40,.45)*wl)*(.45+.55*worn);float pa=max(yl,wl)*(.5+.5*worn)*(1.-smoothstep(0.,.05,uLot));al=mix(al,paint,pa*.9);
 vec3 N=vec3(0.,1.,0.);vec2 bump=(n2.rb-.5)*.05*(1.-pud*.96)+(n1.ra-.5)*.010;if(uRain>.01&&dist<42.)bump+=ripple(p,.16*uRain*smoothstep(42.,10.,dist))*(.35+.65*pud);
 if(uSpl>.001){vec2 z=p-vec2(uCam.x,-uCam.z+1.3);float l=length(z)+.001;bump+=z/l*sin(l*13.-uSpl*9.)*exp(-l*.35)*uSpl*.12+(texture2D(uNoise,p*.21).ra-.5)*uSpl*.35;}float ct=max(V.y,.0);float F=mix(.022+.978*pow(max(1.-ct,0.),5.),.92,uPool*pud);
 vec2 uv=gl_FragCoord.xy/uRes;uv+=vec2(bump.x*1.1,bump.y*1.6);float sp=mix(.020,.0010,pud)*(1.-.4*uRain*0.);float jit=(h21(gl_FragCoord.xy)-.5);
 vec3 rf=vec3(0.);float ws=0.;float lod=mix(2.6,.0,pud);for(int i=0;i<5;i++){float k=(float(i)-1.6+jit)*1.;float w=exp(-k*k*.22);rf+=textureLod(uRefl,clamp(uv+vec2(0.,k*sp),.002,.998),lod).rgb*w;ws+=w;}rf/=ws;
 vec3 c=al*(ambient(N)*1.5+sunlit(vec3(0.,1.,0.))*2.+lights(vP,N,.15));
 // headlight pool
 if(uHead>.001){vec2 q=vec2(p.x-uCam.x*.6,p.y+uCam.z);float b=smoothstep(3.,14.,q.y)*exp(-q.y*.028)*exp(-pow(q.x/(1.8+q.y*.16),2.));c+=al*uHead*b*vec3(3.6,3.,2.6);c+=pa*paint*uHead*b*vec3(2.4,2.,1.7);}
 c+=rf*F*mix(.10,1.,wet)*(1.-pa*.35);
 c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, { uS0, uFork: fork, uSplit: amt, uLot, uPool, uSpl, uRefl: U.uRefl });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.userData.ground = true; Object.assign(r.userData, { uLot, uPool, uSpl }); return r;
}
export function makeLand() {
  const g = strip(90, 130);
  const uLand = { value: 1 }, uOpen = { value: 1 };
  const m = mat(`uniform float uS0,uLand;varying vec3 vP;varying float vX;float prof(float x,float s){float r=0.;if(x<0.)r=-smoothstep(9.,30.,-x)*3.6;else r=smoothstep(26.,150.,x)*(5.+9.*texture2D(uNoise,vec2(s*.0009,x*.0011)).r)*uLand;return r-.12-.10*smoothstep(7.8,9.,abs(x));}
void main(){float z=-position.z;float s=uS0-30.+z*z*1500.;float t=position.x*2.;float x=sign(t)*(7.7+pow(abs(t),2.6)*430.);vec3 p=vec3(x,prof(x,s),-s);vX=x;p=bend(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP;varying float vX;void main(){vec4 n=texture2D(uNoise,vP.xz*.06),n2=texture2D(uNoise,vP.xz*.7);vec3 dx=dFdx(vP),dy=dFdy(vP);vec3 N=normalize(cross(dx,dy)+vec3(0.,1e-5,0.));if(N.y<0.)N=-N;N=normalize(N+vec3(n2.r-.5,0.,n2.g-.5)*.9);
 vec3 al=mix(vec3(.050,.034,.052),vec3(.105,.066,.070),n2.b*.6+n.r*.5);float sand=smoothstep(-14.,-22.,vX);al=mix(al,vec3(.16,.095,.10),sand);
 vec3 c=al*(ambient(N)*1.1+sunlit(N)*7.+lights(vP,N,.3));c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, { uS0, uLand });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.userData.ground = true; r.userData.uLand = uLand; return r;
}
export function makeSea() {
  const g = strip(8, 60);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uS0 }, vertexShader: COMMON + `uniform float uS0;varying vec3 vP;void main(){float z=-position.z;float s=uS0-60.+z*z*3200.;float x=-19.-pow(.5-position.x,2.)*2600.;vP=vec3(x,-3.1,-s);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: COMMON + SKYF + LIGHT + `varying vec3 vP;void main(){vec3 V=normalize(vP-uCam);float d=length(vP-uCam);vec2 q=vP.xz;float t=uTime;
 vec2 a=texture2D(uNoise,q*vec2(.010,.030)+vec2(t*.004,t*.010)).rg-.5,b=texture2D(uNoise,q*vec2(.045,.11)+vec2(-t*.012,t*.02)).rg-.5,c2=texture2D(uNoise,q*vec2(.0021,.0052)+vec2(t*.001)).rg-.5;
 vec3 N=normalize(vec3((a.x*.20+b.x*.18+c2.x*.12),1.,(a.y*.42+b.y*.30+c2.y*.2)));vec3 R=reflect(V,N);R.y=abs(R.y)+.004;float F=.03+.97*pow(max(1.-max(dot(-V,N),0.),0.),5.);
 vec3 c=skyBase(normalize(R))*uSky*F*.9+mix(vec3(.004,.030,.040),vec3(.01,.10,.115),.35)*uAmb*1.6*uSky;
 float g=pow(max(dot(normalize(R),uSun),0.),240.);float sp=smoothstep(.56,.86,texture2D(uNoise,q*vec2(.10,.24)+vec2(t*.02,-t*.03)).b+.22*b.x);c+=uSunC*g*(.5+5.*sp)*uSky*.9;
 float foam=smoothstep(.55,.75,texture2D(uNoise,vec2(q.y*.02,q.x*.12+t*.02)).r)*smoothstep(-30.,-21.,vP.x);c+=foam*uHorS*.10*uSky;
 float l=length(vP-uCam);c=mix(c,fogCol(V),1.-exp(-l*uFog*.7));gl_FragColor=vec4(c,1.);}` });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.userData.ground = true; return r;
}
