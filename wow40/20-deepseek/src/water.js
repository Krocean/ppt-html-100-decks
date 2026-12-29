// Full-screen water: the dark, the storm seen from below, the door and its rays.
import * as THREE from 'three';
import { quad } from './fx.js';
import { COMMON } from './glsl.js';
const ADD = { transparent: true, blending: THREE.AdditiveBlending };
export const makeBg = U => quad(THREE, COMMON + `uniform mat3 uCam;uniform vec2 uTan;uniform vec3 uLampPx;uniform float uT,uSky,uScat,uPx1,uRays;
void main(){ vec3 d=normalize(uCam*vec3((vUv*2.-1.)*uTan,-1.)); vec3 c=vec3(.0006,.0030,.0070); float n=fbm(vUv*vec2(3.2,1.8)+vec2(uT*.012,-uT*.02));
  c+=vec3(.0040,.0225,.052)*uSky*pow(smoothstep(-.38,1.,d.y),1.6)*(.7+.6*n);
  if(uRays>0.){ vec2 q=vUv-vec2(.60,1.25); float a=atan(q.x,-q.y); float s=vn(vec2(a*17.,uT*.11))*vn(vec2(a*41.+4.,-uT*.16)); float f=smoothstep(-.1,1.05,vUv.y); c+=vec3(.014,.066,.135)*uRays*(pow(f,2.2)*(.55+.4*n)+1.3*s*pow(f,1.5)*exp(-a*a*2.)); }
  vec2 q=vec2(gl_FragCoord.x,720.*uPx1-gl_FragCoord.y)/uPx1-uLampPx.xy; float r=length(q)/uScat; float g=1./(1.+r*r*9.)*smoothstep(1.3,.0,r*.5);
  c+=(vec3(.020,.052,.058)*g+vec3(.12,.058,.020)*g*g*g)*uLampPx.z*(.55+.9*n); gl_FragColor=vec4(c,1.); }`, { uCam: { value: new THREE.Matrix3() }, uTan: { value: new THREE.Vector2() }, uScat: { value: 300 }, uRays: { value: 0 }, uT: U.uT, uSky: U.uSky, uLampPx: U.uLampPx, uPx1: U.uPx1 });
/** the storm: the underside of the sea at height uY */
export const makeStorm = U => quad(THREE, COMMON + `uniform mat3 uCam;uniform vec2 uTan;uniform float uT,uAmt,uY;uniform vec3 uEye;uniform vec2 uHole;
void main(){ vec3 d=normalize(uCam*vec3((vUv*2.-1.)*uTan,-1.)); if(d.y<.02)discard; float t=(uY-uEye.y)/d.y; vec2 p=(uEye+d*t).xz; float far=exp(-t*.0125);
  vec2 h=p-uHole; float r=length(h); float sw=1.9*exp(-r*.10); float cs=cos(sw),sn=sin(sw); vec2 q=uHole+mat2(cs,-sn,sn,cs)*h;
  float a=fbm(q*vec2(.055,.085)+vec2(uT*.10,uT*.06)),b=fbm(q*vec2(.17,.22)-vec2(uT*.16,-uT*.09)+a*2.2),c=fbm(q*.55+vec2(uT*.25,-uT*.2)+b*1.5);
  float w=a*.55+b*.32+c*.17; float ve=1.-abs(w*2.-1.05)*1.6; float net=pow(clamp(ve,0.,1.),5.); float cr=pow(clamp(1.-abs(b*2.-1.)*1.9,0.,1.),4.)*clamp(c*1.4,0.,1.);
  float up=pow(clamp(d.y,0.,1.),1.3);
  float t1=uT*.21,k=floor(t1),fl=fract(t1); float l1=exp(-fl*9.)+.6*exp(-abs(fl-.11)*28.); vec2 lp=vec2(h11(k)*80.-50.,h11(k+3.)*-60.-6.); float li=l1*step(.25,h11(k+9.))*exp(-dot(p-lp,p-lp)/900.);
  vec3 col=vec3(.004,.022,.040)*(.2+1.2*w)+vec3(.018,.095,.150)*net*(.25+.75*a)+vec3(.06,.18,.24)*cr*.6; col*=(.25+1.1*up)*far; col*=smoothstep(.25,.62,a+.25*exp(-r*r/300.)); col+=vec3(.55,.85,1.)*li*(.05+.9*net+.5*cr)*far;
  float hole=exp(-r*r/26.); col+=vec3(.55,.80,.82)*(exp(-pow((r-5.2-1.6*b)/1.5,2.))*.20*(b+.2)+hole*.16)*far; col*=.10+.90*smoothstep(.46,.80,vUv.x+.06*(1.-vUv.y)); gl_FragColor=vec4(col*uAmt*.85,1.); }`, { uCam: { value: null }, uTan: { value: null }, uAmt: { value: 0 }, uY: { value: 25 }, uEye: { value: new THREE.Vector3() }, uHole: { value: new THREE.Vector2(18.5, -8) }, uT: U.uT }, ADD);
function sharkTexture() { // side view, nose to the right
  const c = document.createElement('canvas'); c.width = 512; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 200); g.fillStyle = '#fff'; g.beginPath();
  g.moveTo(502, 101); g.bezierCurveTo(474, 82, 420, 66, 352, 62); g.bezierCurveTo(338, 60, 326, 59, 318, 59); g.bezierCurveTo(302, 36, 282, 18, 262, 8); g.bezierCurveTo(268, 28, 266, 46, 260, 62); g.bezierCurveTo(214, 70, 168, 80, 138, 87); g.bezierCurveTo(134, 80, 128, 77, 122, 75); g.bezierCurveTo(124, 82, 123, 87, 121, 91);
  g.bezierCurveTo(106, 95, 92, 97, 82, 97); g.bezierCurveTo(66, 74, 44, 46, 12, 24); g.bezierCurveTo(28, 58, 40, 84, 47, 104); g.bezierCurveTo(44, 124, 38, 142, 28, 158); g.bezierCurveTo(52, 146, 72, 128, 86, 111); g.bezierCurveTo(110, 113, 134, 118, 152, 122); g.lineTo(146, 137); g.bezierCurveTo(160, 134, 172, 129, 180, 126); g.bezierCurveTo(222, 133, 268, 138, 306, 138);
  g.bezierCurveTo(300, 158, 286, 178, 270, 192); g.bezierCurveTo(306, 182, 342, 160, 364, 136); g.bezierCurveTo(414, 132, 468, 120, 502, 101); g.fill();
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const DOOR = `uniform vec4 uDoor;uniform float uAng,uT;uniform sampler2D uShark;uniform vec4 uS[4];
// p in stage px (y down). x: light through the opening, y: shark in front, z: leaf, w: brightness on the leaf
uniform float uKeep;
float shark(vec2 p){ float m=0.; for(int i=0;i<4;i++){ vec4 s=uS[i]; vec2 q=(p-s.xy)/abs(s.z); if(s.z<0.)q.x=-q.x; q.y=-q.y; q.x+=.5; if(q.x>0.&&q.x<1.){ float tl=1.-q.x; q.y+=.075*sin(uT*2.4+s.w-tl*3.4)*tl*tl*1.6; q=vec2(q.x,q.y*512./200.+.5); if(q.y>0.&&q.y<1.)m=max(m,texture2D(uShark,q).r); } } return m*mix(1.,smoothstep(676.,716.,p.x),uKeep); }
vec3 door(vec2 p,float px){ vec2 c=uDoor.xy,h=uDoor.zw; vec2 q=abs(p-c)-h; float in1=smoothstep(px,-px,max(q.x,q.y));
  float hx=c.x+h.x,W=2.*h.x,cs=cos(uAng),sn=sin(uAng); float z=1./(1.-.30*sn); float fx=hx-W*cs*z; float u=(p.x-hx)/(fx-hx); float hh=mix(h.y,h.y*z,clamp(u,0.,1.)); float e=px/abs(fx-hx);
  float leaf=smoothstep(-e,e,u)*smoothstep(1.+e,1.-e,u)*smoothstep(px,-px,abs(p.y-c.y)-hh); return vec3(in1*(1.-leaf),leaf,clamp(u,-1.,2.)); }
`;
const DU = () => ({ uKeep: { value: 0 }, uDoor: { value: new THREE.Vector4(870, 330, 110, 210) }, uAng: { value: 1.9 }, uShark: { value: sharkTexture() }, uS: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 100, 0)) } });
export function makeDoor(gl, U) {
  const u = { ...DU(), uT: U.uT, uAmt: { value: 0 }, uPx1: U.uPx1, uFlood: { value: 0 }, uLampPx: U.uLampPx }, o = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const a = new THREE.WebGLRenderTarget(400, 225, o), b = new THREE.WebGLRenderTarget(400, 225, o);
  const mask = quad(THREE, COMMON + DOOR + `void main(){vec2 p=vec2(vUv.x,1.-vUv.y)*vec2(1280.,720.);vec3 d=door(p,3.);float s=shark(p);gl_FragColor=vec4(d.x*(1.-s),0.,0.,1.);}`, u);
  const blur = quad(THREE, `uniform sampler2D t;uniform vec4 uDoor;uniform float uT;void main(){vec2 c=vec2(uDoor.x/1280.,1.-uDoor.y/720.);vec2 d=(c-vUv);float s=0.,w=1.;vec2 p=vUv;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))));p+=d*j/30.;for(int i=0;i<30;i++){s+=texture2D(t,p).r*w;w*=.955;p+=d/30.;}gl_FragColor=vec4(vec3(s/16.),1.);}`, { t: { value: a.texture }, uDoor: u.uDoor, uT: U.uT });
  const comp = quad(THREE, COMMON + DOOR + `uniform sampler2D tR;uniform float uAmt,uPx1,uFlood;uniform vec3 uLampPx;
  void main(){ vec2 p=vec2(vUv.x,1.-vUv.y)*vec2(1280.,720.); vec3 d=door(p,1.); float s=shark(p); vec2 c=p-uDoor.xy; float r=length(c/vec2(uDoor.z*1.6,uDoor.w*1.3));
    float ray=texture2D(tR,vUv).r; float n=fbm(p*.006+vec2(uT*.05,-uT*.03)); vec3 warm=vec3(1.,.70,.38);
    vec3 col=warm*(ray*ray*.9+ray*.10)*(.35+.9*n)*mix(.30,.22,uKeep)*exp(-r*mix(.34,.62,uKeep*step(c.x,0.)))+vec3(.02,.13,.19)*ray*(.12+.5*ray)*.5*exp(-r*.16);
    float v=(p.y-uDoor.y)/uDoor.w; float cau=pow(clamp(1.-abs(fbm(p*.017+vec2(uT*.2,uT*.13))*2.-1.)*1.5,0.,1.),3.);
    float gx=(p.x-uDoor.x)/uDoor.z; col=mix(col,mix(vec3(1.,.72,.38),vec3(.95,.48,.16),smoothstep(-.6,1.,v+.35*n-.1))*mix(1.,.44,uKeep)*(.34+.22*n-.08*v+.62*cau*(1.-.4*abs(v))),d.x); 
    // the open leaf, lit from the side
    float pl=smoothstep(.022,.0,abs(abs(d.z-.5)-.36))*step(abs(abs(v)-.45),.42)+smoothstep(.016,.0,abs(abs(abs(v)-.45)-.42))*step(abs(d.z-.5),.36); float pan=smoothstep(.0,.03,.36-abs(d.z-.5))*smoothstep(0.,.05,.42-abs(abs(v)-.45)); float wd=.75+.5*vn(vec2(d.z*26.,p.y*.012)); vec3 lf=vec3(.95,.48,.17)*(.42*exp(-d.z*2.4)+.012)*wd*(.62+.38*pan+.9*pl)+vec3(.004,.022,.034); col=mix(col,lf*(uAng>1.35?1.:.22),d.y);
    float ed=smoothstep(5.,0.,abs(p.x-(uDoor.x-uDoor.z)))*step(abs(c.y),uDoor.w); col+=warm*ed*.5*step(.2,uAng);
    col*=mix(1.,.004,s); col*=mix(1.,.22,smoothstep(590.,655.,p.y)*(1.-clamp((uDoor.w-250.)/120.,0.,1.))); if(uFlood>0.){ vec2 fc=(p-uLampPx.xy)/vec2(640.,520.); float fr=length(fc),an=atan(fc.y,fc.x); float ca=pow(clamp(1.-abs(fbm(p*.0062+vec2(uT*.3,-uT*.2)+n)*2.-1.)*1.35,0.,1.),3.); float sh=vn(vec2(an*5.,uT*.3))*vn(vec2(an*13.+3.,-uT*.4)); vec3 fl=vec3(1.,.47,.13)*(.030+.48*exp(-fr*fr*5.)+.42*sh*exp(-fr*1.5)+.34*ca*(.12+.88*exp(-fr*1.4)))+vec3(.002,.030,.045)*min(fr,1.4); col=mix(col,fl,uFlood); } gl_FragColor=vec4(col*uAmt,1.); }`, { ...u, tR: { value: b.texture } }, ADD);
  return { u, mesh: comp.mesh, pre() { mask.render(gl, a); blur.render(gl, b); gl.setRenderTarget(null); } };
}
// plankton that streams past the lens (view space): uW = direction x, y, swirl, amount ; uPh = how far it has gone
export function makeRush(U, seeded) {
  const n = 22000, p = new Float32Array(n * 3), q = new Float32Array(n * 4), R = seeded(77); for (let i = 0; i < n * 3; i++) p[i] = R(); for (let i = 0; i < n * 4; i++) q[i] = R(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(q, 4));
  const u = { uW: { value: new THREE.Vector4() }, uPh: { value: 0 }, uWarm: { value: 0 }, uT: U.uT, uPx: U.uPx, uPx1: U.uPx1 };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: COMMON + `attribute vec4 aR;uniform vec4 uW;uniform float uPh,uT,uPx,uPx1,uWarm;varying vec3 vC;varying vec2 vD;varying float vS;
    void main(){ float z=1.2+13.*pow(position.z,1.3); vec2 L=vec2(1.9,1.2)*(z*.55+1.2); vec2 b=position.xy*L; vec2 mv=uW.xy*uPh*(5.+4.*aR.x); b=mod(b+mv,L)-L*.5; float r=length(b)/z; float a=uW.z*exp(-r*2.2)*2.4; b=rot(a)*b; vec3 s=swirl(vec3(b*.8,z*.4+uPh*2.),uT*.8); b+=s.xy*.30*(1.+abs(uW.z)); 
      vec4 q=vec4(b,-z,1.); gl_Position=projectionMatrix*q; vec2 d=uW.xy+normalize(vec2(-b.y,b.x)+.001)*uW.z*exp(-r*2.)+s.yz*.16; float sp=length(d); vD=normalize(d); float cl=smoothstep(.25,.75,vn(vec2(b*.5+uPh*1.5)+aR.w*.6)); 
      float w=(.006+.026*pow(aR.y,6.))*uPx/z; w=max(w,1.3*uPx1); vS=1.+min(sp*5.*(1.-uW.w*.0),9.); gl_PointSize=min(w*vS,90.); vC=mix(mix(vec3(.10,.70,1.),vec3(.40,1.,.60),step(.6,aR.z)),vec3(1.,.66,.32),step(aR.w,uWarm))*(.10+1.6*aR.y*aR.y*aR.y)*(.15+1.3*cl)*uW.w*smoothstep(1.2,2.4,z); if(uW.w<=.001)gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec3 vC;varying vec2 vD;varying float vS;void main(){vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;vec2 p=vec2(dot(q,vD),dot(q,vec2(-vD.y,vD.x))*vS);float r=dot(p,p);if(r>1.)discard;float a=1.-r;gl_FragColor=vec4(vC*a*a*1.6,1.);}` })); m.frustumCulled = false; m.renderOrder = 8; return { mesh: m, u };
}
