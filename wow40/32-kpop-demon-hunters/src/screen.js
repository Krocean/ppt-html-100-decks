/* the folding screen: eight panels, one object from the first picture to the last */
import { THREE, COMMON, col, NIGHT, MAGENTA, GOLD, INK, JADE } from './lib.js';
export const CLAW = `
uniform vec4 claw; /* open 0..1, push, width, - */
/* >0 inside a claw mark, in units; p: x 0..8, y 0..4.5 from the middle */
float slash(vec2 p){
  vec2 d=normalize(vec2(-.80,-.60)),n=vec2(-d.y,d.x); p-=vec2(4.1,.05); float best=-9.;
  for(int i=0;i<5;i++){ float k=float(i)-2.; float L=(5.9-abs(k-.3)*.75); vec2 c=n*k*.78+d*(k*.24);
    float s=dot(p-c,d)/L, q=dot(p-c,n)-.18*sin((s+.5)*3.)+.025*sin(s*31.+k*4.)+.012*sin(s*83.+k);
    float o=sat((claw.x*1.5-float(i)*.055-(s+.5)*.8)/.22); 
    float w=claw.z*(.22-.025*abs(k))*pow(max(0.,sin(PI*clamp(s+.5,0.,1.))),.62)*o*(1.+.3*sin(s*17.+k*2.));
    best=max(best,w-abs(q)-max(0.,abs(s)-.5)*L); }
  return best;}
`;
const VS = `
varying vec3 vP,vN; varying vec2 vU; varying float vI,vF;
uniform float H; uniform vec4 bulge; uniform float breath;
float swell(vec2 a){ float x=(a.x-bulge.x)/bulge.z; return bulge.y*exp(-x*x)*(1.-pow(abs(a.y/2.6),3.))*(.8+.2*sin(a.x*2.6+1.)); }
float zz(vec2 a,float u){ float e=sin(3.14159*u); e=pow(max(e,0.),.55); return (swell(a)+breath*sin(time*1.25+a.x*.35)*(1.-a.y*a.y*.1))*e; }
void main(){
  vI=float(gl_InstanceID); vF=normal.z; vec3 p=position; p.y*=H; float u=p.x+.5; vec2 a=vec2(vI+u,p.y);
  vec3 n=normal;
  if(abs(normal.z)>.5){ float e=.02; float z0=zz(a,u),zx=zz(a+vec2(e,0.),u+e),zy=zz(a+vec2(0.,e),u); p.z+=z0; n=normalize(vec3(-(zx-z0)/e*normal.z,-(zy-z0)/e*normal.z,normal.z)); if(normal.z<0.) n=vec3(-n.xy,n.z); }
  mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(p,1.); vP=w.xyz; vN=normalize(mat3(m)*n); vU=vec2(u,p.y);
  gl_Position=projectionMatrix*viewMatrix*w; }
`;
const FS = `
varying vec3 vP,vN; varying vec2 vU; varying float vI,vF;
uniform float H,art,artLag,stripeK,follow,dim,glow,flowX,alphaCut,seep; uniform vec4 bulge; uniform vec3 lamp; uniform sampler2D map; uniform vec3 dot_; uniform float back,mirror,fy;
vec3 brocade(vec2 p){ vec2 q=p*vec2(34.,34.); q.x+=step(1.,mod(q.y,2.))*.5; vec2 f=fract(q)-.5; float w=N(p*9.).a*.3; float d=abs(length(f)-.3); return mix(${col(MAGENTA)}*.42,${col(GOLD)}*.8,smoothstep(.1,.04,d))*(.75+w); }
vec3 silk(vec2 p){ float th=N(p*vec2(.9,7.)).b*.6+N(p*vec2(7.,.9)).b*.6; float cl=N(p*.11).r; vec3 c=mix(vec3(.86,.50,.36),vec3(1.,.72,.52),cl); return c*(.86+.16*th)*(1.-.18*smoothstep(.62,.8,N(p*.23+.3).g)); }
void main(){
  vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vP); if(dot(n,v)<0.) n=-n; vec2 a=vec2(vI+vU.x,vU.y); vec3 c;
  float hole=-9.;
  ${''}
  if(claw.x>0.){ hole=slash(a); if(hole>0.&&(abs(vF)>.5||true)) discard; }
  float eu=min(vU.x,1.-vU.x), ev=H*.5-abs(vU.y), ed=min(eu,ev);
  if(abs(vF)<.5||ed<.022){ // lacquer
    vec3 r=reflect(-v,n); vec3 e=room(r); float f=.05+.95*pow(1.-max(dot(n,v),0.),5.);
    c=${col(INK)}*.8+e*(.035+f*.25); c+=${col(GOLD)}*.5*smoothstep(.006,.0,abs(ed-.018))*step(.5,abs(vF));
  } else if(vF<0.){ // back: plain dark silk with one gold line
    c=${col(NIGHT)}*(1.2+N(a*vec2(.8,9.)).b)*(.35+room(reflect(-v,n))*.8); c=mix(c,brocade(a*.8)*(.12+.55*room(reflect(-v,n)).g),.6); c+=${col(GOLD)}*.6*smoothstep(.01,.004,abs(ed-.09));
  } else {
    float k=sat(art*(1.+artLag)-artLag*vI/7.);
    vec3 cg=vec3(0.),cm=vec3(0.);
    if(k<1.){
      cg=goldLeaf(a+vec2(0.,.17),n,v,0.);
      float bx=(a.x-bulge.x)/bulge.z; float env=exp(-bx*bx*.8);
      vec2 su=vec2(mix(a.x/8.+flowX,(a.x-bulge.x)/8.+.5,follow),.5-a.y/4.9);
      float g=mix(stripeK,mix(-1.2,.1,sat(env*1.6)),seep);
      float i=ink(su,g,.045,.15), wet=ink(su,g+.10,.22,.6)-i;
      cg=mix(cg,cg*vec3(.45,.24,.20),wet*.7*step(-1.,g)); vec3 r=reflect(-v,n);
      cg=mix(cg,${col(INK)}*.55+room(r)*.022*(.6+N(a*1.7).b),i*.985);
    }
    if(k>0.){
      cm=silk(a)*(.30+.55*max(0.,dot(n,normalize(lamp-vP))))*1.0;
      vec2 mu=vec2(a.x/8.,.5+a.y/H); vec4 t=texture2D(map,mu); float ld=t.r+(N(a*1.1).b-.5)*.16; float land=smoothstep(.47,.53,ld); float rim=smoothstep(.36,.47,ld)-land;
      vec3 gd=goldLeaf(a*1.6,n,v,.02); cm=mix(cm,gd*.8+.02,land*.94); cm=mix(cm,cm*vec3(.34,.42,.42),rim*.55);
      cm*=1.-.28*smoothstep(.012,.0,abs(fract(mu.x*12.)-.5)*.6)*.25;
      float dl=length(vP.xy-lamp.xy); cm*=.24+1.45*exp(-dl*dl*.13);
      vec2 dp=a-dot_.xy; float dr=length(dp)+(N(dp*.55+.4).b-.5)*.05+(N(dp*2.2).g-.5)*.025; float dk=smoothstep(dot_.z,dot_.z*.82-.004,dr); float hal=smoothstep(dot_.z*1.9+.02,dot_.z*.8,dr)*step(.001,dot_.z);
      cm=mix(cm,cm*vec3(.42,.34,.40),hal*.65); cm=mix(cm,${col(INK)}*.32,dk);
    }
    c=mix(cg,cm,k);
    float br=smoothstep(.022,.026,ed)*smoothstep(.085,.081,ed); if(br>0.){ vec3 b=brocade(a)*(.25+1.1*room(reflect(-v,n)).g+.4*k*exp(-dot(vP.xy-lamp.xy,vP.xy-lamp.xy)*.16)); c=mix(c,b,br); c+=${col(GOLD)}*.35*smoothstep(.005,.0,abs(ed-.084))*room(reflect(-v,n)).g; }
    // the fold is dark, the silk glows where something bright stands behind it
    c*=.55+.45*smoothstep(0.,.30,eu);
  }
  if(claw.x>0.){ float rim=smoothstep(-.05,-.004,hole); c=mix(c,vec3(1.,.62,.36)*(.5+.9*N(a*2.).b),rim*.85); c+=vec3(1.,.03,.26)*exp(hole*9.)*1.1*glow; }
  c+=vec3(1.,.02,.22)*glow*.03;
  c*=dim; if(mirror>0.) c*=mirror*exp((vP.y-fy)*1.7);
  gl_FragColor=vec4(c,1.);
}`;
export class Byeongpung {
  constructor(shared, map) {
    const geo = new THREE.BoxGeometry(1, 1, .045, 14, 30, 1);
    this.u = { ...shared, H: { value: 5.2 }, bulge: { value: new THREE.Vector4(-4, 0, 1.6, 0) }, breath: { value: 0 }, art: { value: 0 }, artLag: { value: 0 }, stripeK: { value: -2 }, follow: { value: 0 }, seep: { value: 0 }, flowX: { value: 0 }, dim: { value: 1 }, glow: { value: 0 }, claw: { value: new THREE.Vector4(0, 0, 1, 0) }, lamp: { value: new THREE.Vector3(0, .5, 3) }, map: { value: map }, dot_: { value: new THREE.Vector3(5.2, .4, 0) }, back: { value: 0 }, mirror: { value: 0 }, fy: { value: -1.15 }, alphaCut: { value: 0 } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'uniform float time;' + VS, fragmentShader: COMMON + CLAW + FS });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, 8); this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene(); this.group = new THREE.Group(); this.group.add(this.mesh); this.scene.add(this.group);
    this.cam = new THREE.PerspectiveCamera(30, 16 / 9, .05, 100); this.cam.position.set(0, 0, 8.397);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.one = new THREE.Vector3(1, 1, 1);
    this.pose = Array.from({ length: 8 }, () => ({ x: 0, z: 0, r: 0 }));
  }
  /** a walk of eight steps from (x, z); r(i) = the heading of panel i */
  chain(x, z, r, from = 0, to = 8, sgn = 1) {
    if (sgn > 0) for (let i = from; i < to; i++) { const a = r(i), dx = Math.cos(a), dz = -Math.sin(a); this.pose[i] = { x: x + dx / 2, z: z + dz / 2, r: a }; x += dx; z += dz; }
    else for (let i = to - 1; i >= from; i--) { const a = r(i), dx = Math.cos(a), dz = -Math.sin(a); this.pose[i] = { x: x - dx / 2, z: z - dz / 2, r: a }; x -= dx; z -= dz; }
    return x;
  }
  /** curtains: both outer edges stay, th = fold angle left and right */
  curtain(edge, thL, thR = thL, z = 0) { this.chain(-edge, z, i => (i % 2 ? -1 : 1) * (typeof thL === 'function' ? thL(i) : thL), 0, 4, 1); this.chain(edge, z, i => (i % 2 ? -1 : 1) * (typeof thR === 'function' ? thR(7 - i) : thR), 4, 8, -1); }
  row(th, cx = 0, z = 0) { const w = 8 * Math.cos(th); this.chain(cx - w / 2, z, i => (i % 2 ? -1 : 1) * th); }
  apply() { this.pose.forEach((p, i) => { this.e.set(0, p.r, 0); this.q.setFromEuler(this.e); this.p.set(p.x, p.y || 0, p.z); this.m.compose(this.p, this.q, this.one); this.mesh.setMatrixAt(i, this.m); }); this.mesh.instanceMatrix.needsUpdate = true; }
}
