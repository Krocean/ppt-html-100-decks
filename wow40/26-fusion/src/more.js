import { THREE, V2, V3, V4, R0, TAU, U, material, solidMesh, DEE } from './world.js';
import { OUT } from './glsl.js';
import { WALL, merge, box, skin } from './geo.js';
import { seeded } from './stage.js';
export const NEEDLES = 5200, LTUBE = TAU * R0;

/* one body of needles for the whole deck. mode 0: the funnel under the star, 1: the field of the magnet and the sun, 2: beads in the tube / ring */
export function makeNeedles() {
  const n = NEEDLES, rnd = seeded(26), S = new Float32Array(n * 4), G = new Float32Array(n * 2), cols = 98, rows = 53;
  for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) S[i * 4 + k] = rnd(); const c = i % cols, r = Math.floor(i / cols); G[i * 2] = (c + .5 + (r % 2) * .5 + (rnd() - .5) * .55) / cols - .5; G[i * 2 + 1] = (r + .5 + (rnd() - .5) * .55) / rows - .5; }
  const o = new THREE.OctahedronGeometry(.5, 0), g = new THREE.InstancedBufferGeometry(); g.attributes.position = o.attributes.position; g.attributes.normal = o.attributes.normal;
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('iG', new THREE.InstancedBufferAttribute(G, 2)); g.instanceCount = n;
  const u = { uFrom: { value: 0 }, uTo: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uAmp: { value: 1 }, uSun: { value: new V4(0, 0, 0, 1) }, uMag: { value: new V4(0, 0, 0, 5) }, uView: { value: new V4(0, 0, 54, 30) }, uBend: { value: 1 }, uCatch: { value: 1 }, uPull: { value: 0 }, uAv: { value: Array.from({ length: 5 }, () => new V4(9, 9, 0, 0)) }, uSize: { value: 1 }, uField: { value: 1 } };
  const m = material(`attribute vec4 iS;attribute vec2 iG;varying vec3 vC;varying float vE;uniform float uFrom,uTo,uK,uT,uBend,uPull,uCatch,uSize,uField;uniform vec4 uSun,uMag,uView,uAv[5];
  const float LT=81.6814;
  vec3 tube(float s,float ang,float r){float k=max(uBend,1e-3)/R0,a=k*LT*s;vec3 c=vec3(sin(a)/k,0.,-R0+(1.-cos(a))/k),N=vec3(sin(a),0.,-cos(a));return c+(N*cos(ang)+vec3(0.,sin(ang),0.))*r;}
  vec3 fun(float q){float k=1.-q;float h=1.-sin(k*1.5708);float r=.03+.55*k+pow(k,5.5)*30.*(.10+.90*iS.x);float a=iS.y*TAU+iS.x*1.2-k*7.+uT*.10;float bend=sin(k*4.2)*2.3*k-1.5*k*k;float zz=r*sin(a);return vec3(bend*(1.-.35*smoothstep(.6,1.,k))+r*cos(a),-15.*(1.-h)+zz*.22,zz);}
  void mode(float md,out vec3 p,out vec3 d,out vec2 z,out vec3 c){
    if(md<.5){float q=fract(iS.z+uT*(.010+.012*iS.w)*(1.+0.*uPull));p=fun(q);d=normalize(fun(min(q+.01,1.))-p+vec3(0.,1e-4,0.));float br=pow(q,5.);z=vec2(.030+.028*iS.w,.30+.55*iS.w)*(smoothstep(0.,.08,q)*smoothstep(1.,.985,q))*step(fract(iS.w*17.),.46);c=mix(MAG*.55,WHT*1.1,br)*(.10+.9*iS.w*iS.w*iS.w+uPull*.7+br*.5);}
    else if(md<1.5){p=vec3(uView.xy+iG*uView.zw,(iS.x-.5)*1.5);vec2 g=uSun.xy-p.xy;float gd=length(g);vec2 grav=g/gd;vec2 ax=vec2(cos(uMag.z),sin(uMag.z))*uMag.w;vec2 a=p.xy-(uMag.xy+ax),b=p.xy-(uMag.xy-ax);vec2 f=a/max(dot(a,a),.3)-b/max(dot(b,b),.3);float fm=length(f);f/=max(fm,1e-4);
      float w=smoothstep(uSun.w*1.02,uSun.w*1.02+9.,gd);vec2 dd=normalize(mix(grav,f*(dot(f,grav)<0.&&w<.5?-1.:1.),w)+1e-4);dd=normalize(dd+.10*vec2(sin(uT*1.3+iS.y*40.),cos(uT*1.1+iS.z*40.))*(1.-smoothstep(.1,.6,fm)));d=vec3(dd,0.);
      float hot=smoothstep(.05,.9,fm);z=vec2(.13,.60+.25*hot)*(.75+.5*iS.w)*smoothstep(uSun.w*1.01,uSun.w*1.06+.4,gd)*smoothstep(1.5,2.3,length(p.xy-uMag.xy));
      float gl=1.-pow(dot(normalize(dd),vec2(.62,.78)),2.);float sunl=exp(-(gd-uSun.w)*.22);vec3 bs=mix(vec3(.10,.075,.17),vec3(.30,.09,.30),hot);c=bs*(.55+1.7*gl*gl)+MAG*hot*hot*.75*(.3+gl)+mix(MAG,WHT,.5)*sunl*(.35+.7*gl)+CYA*.10*gl*gl;z*=uField;}
    else{float sg=iS.x<.5?-1.:1.,pr=fract(iS.z+uT*(.018+.022*iS.w)),ang=iS.y*TAU,r=2.5*sqrt(fract(iS.x*2.)),s=sg*pr;float q=3.;
      vec3 a=tube(s,ang+s*TAU*3.*uBend,r),b=tube(s+sg*.004,ang+(s+sg*.004)*TAU*3.*uBend,r);float br=.7;
      if(pr>.5&&iS.w>=uCatch){float e=(pr-.5)*LT;vec3 E=tube(sg*.5,ang,r),E2=tube(sg*.505,ang,r);vec3 T=normalize(E2-E)*1.;vec3 ax=normalize(E-tube(sg*.5,0.,0.)+1e-4);vec3 v=normalize(T+ax*(.16+.22*fract(iS.y*7.))*(r/2.5)+vec3(0.,.10*(fract(iS.y*13.)-.5),0.));a=E+v*e;b=a+v*.3;br=1.25*exp(-e*.035);}
      p=a;d=normalize(b-a);z=vec2(.105,.62)*(.7+.6*iS.w);z*=mix(.62,1.,step(1.,br));c=mix(mix(MAG,WHT,.45),CYA,step(.72,iS.y)*.85)*br*(.35+.9*iS.w*iS.w);}
  }
  void main(){vec3 p,d,c,p2,d2,c2;vec2 z,z2;mode(uFrom,p,d,z,c);float amp=1.;if(uK>0.){mode(uTo,p2,d2,z2,c2);float st=iS.w*.4,k=smoothstep(st,st+.6,uK);vec3 mid=(p+p2)*.5;float sw=sin(k*3.14159)*.35;vec3 pp=mix(p,p2,k);vec2 rel=pp.xy-mid.xy;/* they turn while they travel */float cs=cos(sw),sn=sin(sw);pp.xy=mid.xy+vec2(cs*rel.x-sn*rel.y,sn*rel.x+cs*rel.y);vec3 tr=p2-p;d=normalize(mix(d,d2*(dot(d,d2)<0.?-1.:1.),k)+normalize(tr+1e-4)*sin(k*3.14159)*1.2+1e-4);p=pp;z=mix(z,z2,k);c=mix(c,c2,k)*(1.+sin(k*3.14159)*.5);}
    vec4 cc=projectionMatrix*viewMatrix*vec4(p,1.);vec2 nd=cc.xy/cc.w;for(int i=0;i<5;i++){vec2 q=abs(nd-uAv[i].xy)-uAv[i].zw;float e=max(q.x*1.78,q.y);if(uAv[i].z>0.)z*=smoothstep(-.02,.30,e);}
    vec3 e=normalize(cameraPosition-p),sd=normalize(cross(d,e)+1e-5),up=cross(sd,d);vec3 l=position.x*sd*z.x+position.y*d*z.y+position.z*up*z.x;l*=2.*uSize;vE=position.y;vec3 n=normalize(normal.x*sd+normal.y*d*.3+normal.z*up);float sh=.55+.6*max(dot(n,normalize(vec3(-.3,.8,.5))),0.);
    vC=c*sh;gl_Position=projectionMatrix*viewMatrix*vec4(p+l,1.);}`,
    `varying vec3 vC;varying float vE;uniform float uAmp;void main(){vec3 c=vC*uAmp*(.75+.9*max(vE,0.));${OUT}}`, u);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; return { mesh, u, seeds: S };
}
/* ---------- the sun, the star, and any small ball of fire ---------- */
export function makeSun() {
  const u = { uAmp: { value: 1 }, uC: { value: new V4(0, 0, 0, 1) }, uStar: { value: 1 }, uSurf: { value: 1 } };
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 48), material(`varying vec3 vP,vN;uniform vec4 uC;void main(){vN=normal;vP=uC.xyz+position*uC.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP,vN;uniform float uAmp,uTime,uSurf;float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    float vn3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){return (vn3(p)*.5+vn3(p*2.03+3.1)*.27+vn3(p*4.1+7.7)*.15)/.92;}
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float mu=max(dot(n,v),0.);vec3 q=n*5.;q.xz=mat2(cos(uTime*.02),-sin(uTime*.02),sin(uTime*.02),cos(uTime*.02))*q.xz;
      float a=fbm(q+vec3(0.,uTime*.05,0.)),b=fbm(q*4.3+a*2.6-uTime*.06);float g=smoothstep(.22,.75,b*.65+a*.35);float spot=smoothstep(.30,.24,a);float fil=pow(1.-abs(2.*b-1.),6.);
      vec3 c=mix(MAG*.16,mix(MAG,WHT,.16)*.62,g)+mix(MAG,WHT,.6)*pow(g,5.)*.42+WHT*fil*.10;c*=1.-.8*spot;c*=mix(.30,1.,pow(mu,.55));c+=MAG*pow(1.-mu,3.)*1.0+WHT*pow(1.-mu,9.)*.6;c=mix(WHT*2.,c,uSurf);c*=uAmp;${OUT}}`, u)); ball.frustumCulled = false; ball.renderOrder = 1;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material(`varying vec2 vU;uniform vec4 uC;uniform float uStar;void main(){vU=position.xy*mix(2.2,26.,uStar);vec4 c=viewMatrix*vec4(uC.xyz,1.);c.xy+=position.xy*uC.w*mix(2.2,26.,uStar);gl_Position=projectionMatrix*c;}`,
    `varying vec2 vU;uniform float uAmp,uStar,uTime;void main(){float r=length(vU);float an=atan(vU.y,vU.x);float n=vn(vec2(cos(an),sin(an))*5.+uTime*.05),n2=vn(vec2(cos(an),sin(an))*17.-uTime*.08);float e=max(r-1.,0.);
      float cor=step(1.,r)*(exp(-e*7.)*.55+exp(-e*(2.6+3.*n))*.30*(n*n2*3.))*smoothstep(2.2,1.6,r);
      float st=exp(-r*r*.5)*2.2+1.1/(1.+r*r*1.6)*smoothstep(26.,2.,r)+.16*exp(-r*.20);st*=.94+.06*sin(uTime*2.3)*sin(uTime*1.7);
      vec3 c=mix(mix(MAG,WHT,.25)*cor,mix(MAG,WHT,smoothstep(9.,0.,r))*st*1.1,uStar);gl_FragColor=vec4(c*uAmp,1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.frustumCulled = false; halo.renderOrder = 4;
  const grp = new THREE.Group(); grp.add(ball, halo); return { grp, ball, halo, u };
}
/* ---------- the magnet you can turn ---------- */
export function makeMagnet() {
  const L = []; for (const s of [-1, 1]) { const c = new THREE.CylinderGeometry(1.05, 1.05, 2.2, 40); c.rotateZ(Math.PI / 2); c.translate(s * 5.3, 0, 0); const d = new THREE.CylinderGeometry(1.32, 1.32, .5, 40); d.rotateZ(Math.PI / 2); d.translate(s * 6.2, 0, 0); const e = new THREE.CylinderGeometry(.8, 1.05, .35, 40); e.rotateZ(s * Math.PI / 2); e.translate(s * 4.05, 0, 0); L.push(c, d, e); }
  return solidMesh(merge(L));
}
/* ---------- the bowl of glass: a straight tube that bends until its ends meet ---------- */
export function makeTube() {
  const u = { uBend: { value: 1 }, uAmp: { value: 1 }, uFade: { value: 1 } };
  const m = material(`varying vec3 vP,vN;varying vec2 vU;uniform float uBend;void main(){float s=uv.x-.5,an=uv.y*TAU,k=max(uBend,1e-3)/R0,a=k*81.6814*s;vec3 c=vec3(sin(a)/k,0.,-R0+(1.-cos(a))/k),N=vec3(sin(a),0.,-cos(a));vec3 n=N*cos(an)+vec3(0.,sin(an),0.);vN=n;vP=c+n*3.1;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    `varying vec3 vP,vN;varying vec2 vU;uniform float uAmp,uBend,uTime;void main(){vec3 v=normalize(cameraPosition-vP);float f=1.-abs(dot(normalize(vN),v));float x=vU.x*40.,w=fwidth(x);float hoop=smoothstep(.035+w,.035,abs(fract(x)-.5));float ends=smoothstep(.0035,.001,min(vU.x,1.-vU.x))*(1.-smoothstep(.985,1.,uBend));
      vec3 c=CYA*(pow(f,3.4)*.34+.006+hoop*(.04+.22*f))+mix(CYA,WHT,.5)*(pow(f,16.)*.8+ends*2.2);gl_FragColor=vec4(c*uAmp,1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(skin(200, 32), m); mesh.frustumCulled = false; mesh.renderOrder = 5; return { mesh, u };
}
/* ---------- hoops of light: one hoop = one tenth of what goes in ---------- */
export function makeHoops(max = 150) {
  const g = new THREE.TorusGeometry(1, .035, 5, 64), mesh = new THREE.InstancedMesh(g, null, max), look = new Float32Array(max * 4), near = new V2(.5, 11); g.setAttribute('iK', new THREE.InstancedBufferAttribute(look, 4)); // x: hue (0 magenta, 1 cyan), y: brightness, z: how much of the circle, w: spare
  mesh.material = material(`attribute vec4 iK;varying vec4 vI;varying vec2 vU;varying float vF,vD;void main(){vI=iK;vU=uv;vec4 w=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);vF=abs(dot(n,normalize(cameraPosition-w.xyz)));vD=length(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec4 vI;varying vec2 vU;varying float vF,vD;uniform float uTime;uniform vec2 uNear;void main(){if(vU.x>vI.z)discard;float s=.75+.45*vn(vec2(vU.x*24.-uTime*1.6,vI.w*9.))+.0*vF;vec3 c=mix(mix(MAG,WHT,.30),mix(CYA,WHT,.10),vI.x)*vI.y*s*(.5+.7*vF);c+=WHT*vI.y*pow(vF,4.)*.35;c*=mix(uNear.x,1.,smoothstep(1.5,uNear.y,vD)); /* what rushes past our nose is dimmer: no flicker */${OUT}}`, { uNear: { value: near } }, { side: THREE.DoubleSide });
  mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.look = look; mesh.near = near; return mesh;
}
/* one bright line across the whole picture: as much out as in */
export function makeLine() {
  const u = { uAmp: { value: 1 }, uLeft: { value: 0 } }, mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material(`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying vec2 vU;uniform float uAmp,uTime,uLeft;void main(){float d=abs(vU.y-.5)*2.;float a=smoothstep(.16,.10,d)+.35*exp(-d*7.);a*=mix(1.,smoothstep(585.,650.,905.+(vU.x-.5)*3024.),uLeft);gl_FragColor=vec4(WHT*a*uAmp*(.85+.15*vn(vec2(vU.x*30.-uTime,1.))),1.);}`, u, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); mesh.frustumCulled = false; mesh.renderOrder = 7; return { mesh, u };
}
/* ---------- the way out: a door of light in the shape of the D, and the floor that mirrors it ---------- */
export function makeExit() {
  const u = { uAmp: { value: 1 }, uFlood: { value: 0 } }, sh = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const th = i / 90 * TAU, x = 4.15 * Math.cos(th + .42 * Math.sin(th)), y = 4.15 * 1.26 * Math.sin(th); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const door = new THREE.Mesh(new THREE.ShapeGeometry(sh, 40), material(`varying vec3 vL;void main(){vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying vec3 vL;uniform float uAmp,uTime,uFlood;void main(){float r=length(vL.xy*vec2(1.,.8))/4.2;float n=vn(vL.xy*1.3+uTime*.3);vec3 c=mix(WHT*1.7,mix(CYA,WHT,.5)*1.2,smoothstep(.5,1.05,r+n*.12));vec2 st=strands(atan(vL.y,vL.x)/TAU+.5,r*.10,uTime);c=mix(c,MAG*(.10+.36*st.y*st.y)+mix(MAG,WHT,.40)*st.x*.9,uFlood)*uAmp;${OUT}}`, u, { side: THREE.DoubleSide })); door.frustumCulled = false; door.renderOrder = 2;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), material(`varying vec2 vU;void main(){vU=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying vec2 vU;uniform float uAmp,uTime,uFlood;void main(){float r=length(vU*vec2(1.,.8));float an=atan(vU.y,vU.x);float ray=vn(vec2(an*7.+uTime*.10,2.))*vn(vec2(an*19.-uTime*.16,5.));float a=exp(-r*.34)*.42+exp(-r*.13)*.34*ray;gl_FragColor=vec4(mix(mix(CYA,WHT,.35),MAG,max(smoothstep(3.,20.,r)*.7,uFlood))*a*(1.-.55*uFlood)*uAmp*smoothstep(23.,14.,r),1.);}`, u, { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); glow.frustumCulled = false; glow.renderOrder = 6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 130, 1, 1).rotateX(-Math.PI / 2).translate(0, -4.5, -62), material(`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, `varying vec3 vP;uniform float uAmp,uTime,uFlood;uniform vec4 uEx;void main(){float d=vP.z-uEx.z;if(d<0.)discard;vec2 q=vP.xz;float n=vn(q*vec2(6.,.8)),n2=vn(q*vec2(1.4,1.1));float D=length(cameraPosition-vP);float plate=smoothstep(.47,.5,abs(fract(vP.z/3.2)-.5));float cr=exp(-pow(vP.x/(1.9+d*.05),2.));vec3 c=mix(mix(CYA,WHT,.6),mix(MAG,WHT,.25)*.8,uFlood)*cr*(.20+.55*n*n2)*(1.4/(1.+d*.05))*(1.-.7*plate)*uAmp*uEx.w+TUN*.05;c*=smoothstep(4.5,3.6,abs(vP.x));${OUT}}`, { ...u, uEx: { value: new V4(0, 0, -30, 1) } })); fl.frustumCulled = false; fl.renderOrder = 0;
  const grp = new THREE.Group(); grp.add(door, glow, fl); return { grp, door, glow, fl, u, ex: fl.material.uniforms.uEx.value };
}
/* the light spills over everything (between page 8 and 9), and quiet places for the words: done in the finish */
