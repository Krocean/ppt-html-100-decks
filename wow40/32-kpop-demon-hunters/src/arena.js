/* the arena: a valley of lights that is the back of an animal */
import { THREE, COMMON, VQUAD, col, NIGHT, MAGENTA, GOLD, INK, JADE } from './lib.js';
import { seeded } from './stage.js';
const PELT = `
uniform vec3 pw; uniform float amp,brth;
float land_(vec2 x){ /* x = world x,z */
  float a=abs(x.x), b=smoothstep(0.,1.,clamp((a-6.)/32.,0.,1.)); float y=27.*pow(b,1.45);
  float w=sin(time*.62), s1=-13.+w*6., s2=-13.-w*6.; /* two shoulders, walking */
  vec2 p=(x-vec2(-6.2,s1))*vec2(.23,.15), q=(x-vec2(6.2,s2))*vec2(.23,.15);
  y+=amp*(2.5*exp(-dot(p,p))*(1.+.35*cos(time*.62))+2.5*exp(-dot(q,q))*(1.-.35*cos(time*.62)));
  y-=amp*1.1*exp(-x.x*x.x*.10)*smoothstep(-60.,-20.,x.y);
  y+=amp*.34*sin(x.y*.42+time*1.05+a*.16);
  y+=brth*(3.4*exp(-pow((a-13.)*.13,2.))-1.2*exp(-a*a*.03))*smoothstep(-62.,-30.,x.y); float d=length(x-pw.xy); y+=pw.z*exp(-d*.17)*sin(d*1.15-time*4.4)*1.25;
  return y; }
vec2 pelt(vec2 x){ float w=max(18.-x.y,0.); return vec2(.50*log(1.+w*.085)-time*.0085+sqrt(x.x*x.x+9.)*.010+(N(x*.011).r-.5)*.11, abs(x.x)/(17.+w*.24)); }
`;
export const SKY = `
varying vec2 vUv; uniform float asp,hz,sunR,sunG,stamp,beam,burst,mtn,skyK,inkOut,dusk; uniform vec2 sun,par; uniform sampler2D ridge,ttl;
float beamF(vec2 p,vec2 o,float a,float w){ vec2 d=p-o; float an=atan(d.x,d.y)-a; return exp(-an*an/(w*w))*smoothstep(-.02,.25,d.y)*exp(-length(d)*.55); }
vec4 mount(vec2 p,int k){ float f=float(k); vec2 q=p; q.x+=par.x*(.010+.012*f); q.y-=hz-.02*f+par.y*.006*f; float sc=mix(.60,.42,f/3.);
  vec4 r=texture2D(ridge,vec2(q.x/4.+.5,.5)); float h=(k==0?r.r:k==1?r.g:k==2?r.b:r.a)*sc*mtn-.02; float d=h-q.y+(N(q*vec2(1.3,2.)).b-.5)*.008;
  if(d<0.) return vec4(0.);
  vec3 top=k==0?${col(NIGHT)}*2.0:k==1?${col(JADE)}*.62:k==2?mix(${col(JADE)},${col(NIGHT)},.45)*.8:${col(JADE)}*.26; vec3 low=mix(${col(MAGENTA)}*.32,${col(NIGHT)},.35);
  vec3 c=mix(top,low,smoothstep(0.,.30,d)); c*=.72+.55*N(q*vec2(1.6,.5)+f).b;
  float l=0.; for(int j=0;j<4;j++){ float g=.030+.042*float(j)*(1.+.25*float(j)); l+=smoothstep(.0055,.0015,abs(d-g+(N(q*1.2+float(j)).r-.5)*.02))*(.6-.13*float(j)); }
  c+=${col(GOLD)}*l*(.30+.5*sunG); c+=vec3(1.,.72,.30)*smoothstep(.010,.002,d)*(.4+1.3*sunG);
  c+=vec3(1.,.42,.14)*sunG*exp(-length(p-sun)*1.7)*.22;
  return vec4(c,smoothstep(0.,.004,d)); }
void main(){
  vec2 p=(vUv*2.-1.)*vec2(asp,1.); float y=p.y-hz; vec3 c=mix(${col(NIGHT)}*1.25,${col(NIGHT)}*.22,smoothstep(0.,1.15,y));
  c+=${col(MAGENTA)}*.34*exp(-max(y,0.)*2.6)*skyK*(.7+.5*N(p*.13+time*.002).r);
  float ds=length(p-sun)/sunR;
  c+=vec3(1.,.105,.16)*sunG*(.62*exp(-max(ds-1.,0.)*3.0)+.20*exp(-max(ds-1.,0.)*.9)); c+=vec3(1.,.42,.06)*sunG*.7*exp(-max(ds-1.,0.)*13.);
  c+=vec3(1.,.12,.36)*.10*sunG*smoothstep(.02,.0,abs(fract((ds-1.)*5.-time*.05)-.5)*.2)*exp(-max(ds-1.,0.)*2.2)*step(1.,ds);
  c*=skyK*.9+.1;
  vec4 m=mount(p,0); c=mix(c,m.rgb,m.a*skyK);
  // the sun: a disc of gold leaf
  float e=smoothstep(1.,1.-.006/sunR,ds);
  if(e>0.&&sunG>0.){ vec2 q=(p-sun)/sunR; vec3 n=normalize(vec3(q*.55,1.)); vec3 g=goldLeaf(q*1.9+vec2(3.1,1.7),n,vec3(0.,0.,1.),-.10); g=g*1.0+vec3(1.,.36,.03)*(.34+.20*q.y); g*=.92+.50*smoothstep(1.05,.1,ds);
    g=g/(1.+.30*g); g+=vec3(1.,.55,.16)*smoothstep(.93,1.,ds)*1.1;
    float rg=smoothstep(.006,.002,abs(ds-.955)); g=mix(g,vec3(.32,.03,.03),rg*.8);
    if(stamp>0.){ vec2 t=(q-vec2(0.,.235))/vec2(.92,.46)*.5+.5; t+=(N(q*.9).rg-.5)*.004; float s=(texture2D(ttl,t).r*255.-128.)/127.; s+=(N(q*2.6).b-.5)*.10; float inside=step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.);
      float k=smoothstep(-.03,.05,s-inkOut)*inside; float dry=smoothstep(.80,.93,N(q*vec2(1.1,3.7)).b+.1*N(q*4.).a); float wet=smoothstep(-.42,.0,s-inkOut)*inside;
      g*=1.-.30*wet*stamp; g=mix(g,vec3(.0035,.0015,.004),k*stamp*(1.-.30*dry)); }
    c=mix(c,g*sunG,e); }
  if(beam>0.){ vec3 b=vec3(0.); for(int i=0;i<7;i++){ float f=float(i); vec2 o=vec2((f-3.)*.30,hz-.03); float a=(f-3.)*.20+sin(time*(.23+.03*f)+f*1.9)*.26; b+=mix(${col(MAGENTA)},f==2.||f==5.?${col(JADE)}:vec3(1.,.35,.2),.35)*beamF(p,o,a,.035+.01*sin(f*3.))*(.55+.45*sin(time*.5+f*2.4)); } c+=b*beam*1.25*(1.-.8*e); }
  for(int k=1;k<4;k++){ m=mount(p,k); c=mix(c,m.rgb*mix(.35,1.,skyK),m.a); }
  c+=${col(MAGENTA)}*.42*exp(-abs(y+.02)*16.)*skyK;
  c+=(vec3(1.,.16,.50)*exp(-length(p-vec2(0.,hz+.1))*1.1)*1.0+vec3(1.,.02,.24)*.55+vec3(1.,.50,.40)*exp(-length(p-vec2(0.,hz+.1))*2.2)*2.2)*burst;
  gl_FragColor=vec4(c,1.); }
`;
export class Arena {
  constructor(shared, ridge, ttl) {
    const v2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
    this.s = { ...shared, asp: { value: 16 / 9 }, hz: { value: -.1 }, sunR: { value: .7 }, sunG: { value: 1 }, stamp: { value: 1 }, brth: { value: 0 }, beam: { value: 1 }, burst: { value: 0 }, mtn: { value: 1 }, skyK: { value: 1 }, inkOut: { value: 0 }, dusk: { value: 0 }, sun: { value: v2(0, .28) }, par: { value: v2() }, ridge: { value: ridge }, ttl: { value: ttl } };
    const g3 = new THREE.BufferGeometry(); g3.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g3.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    const sky = new THREE.Mesh(g3, new THREE.ShaderMaterial({ uniforms: this.s, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,.99999,1.);}', fragmentShader: COMMON + SKY, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = 1; // after the body: only what the body leaves open is shaded
    this.p = { ...shared, pw: { value: new THREE.Vector3(0, 0, 0) }, amp: { value: 1 }, brth: { value: 0 }, on: { value: 1 }, px: { value: 360 }, sunK: { value: 1 }, wave: { value: v2(-1, 0) }, fade: { value: 1 }, glare: { value: 0 } };
    // the body
    const pg = new THREE.PlaneGeometry(1, 1, 120, 120), pa = pg.attributes.position; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i) * 2, t = pa.getY(i) + .5; pa.setXYZ(i, Math.sign(u) * Math.pow(Math.abs(u), 1.25) * 40, 0, 20 - 82 * Math.pow(t, 1.35)); }
    const body = new THREE.Mesh(pg, new THREE.ShaderMaterial({ uniforms: this.p, side: THREE.DoubleSide, vertexShader: COMMON.replace('precision highp float;', '') + PELT + `varying vec3 vW; varying float vH; void main(){ vec3 p=position; p.y=land_(p.xz)-.25; vW=p; vH=(land_(p.xz+vec2(0.,.8))-p.y-.25)/.8; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: COMMON + PELT + `varying vec3 vW; varying float vH; uniform float on,sunK,fade,glare; void main(){ vec2 uv=pelt(vW.xz); float i=ink(uv,.05+brth*.26,.10,.25); float d=length(cameraPosition-vW); vec3 c=mix(vec3(.80,.17,.012),${col(NIGHT)}*.05,i)*.42; c*=.45+1.5*sat(.35-vH*1.1); c*=on; c*=.75+.5*N(vW.xz*vec2(.31,.9)).b; c+=${col(NIGHT)}*.10; float hz=smoothstep(22.,80.,d); c=mix(c,${col(MAGENTA)}*.13*(.3+on*.7)*(1.-i*.6),hz*.55); c+=vec3(1.,.40,.10)*sunK*exp(-vW.x*vW.x*.012)*smoothstep(-15.,-60.,vW.z)*.16*(1.-i*.8); c=mix(c,vec3(1.,.02,.24)*(.62-.4*i),glare); gl_FragColor=vec4(c*fade,1.); }` })); body.frustumCulled = false; body.renderOrder = 0;
    // the lights
    const NR = 168, NC = 372, n = NR * NC, pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4), R = seeded(5); let k = 0;
    for (let r = 0; r < NR; r++) { const t = Math.pow(r / (NR - 1), .82), d = 1 / (1 / 7.5 + (1 / 82 - 1 / 7.5) * t), z = 22 - d, hw = Math.min(38, Math.max(15, d * .86)); for (let c = 0; c < NC; c++) { const u = (c + .5 + (r % 2) * .5 + (R() - .5) * .55) / NC * 2 - 1; pos[k * 3] = u * hw; pos[k * 3 + 1] = 0; pos[k * 3 + 2] = z + (R() - .5) * d * .012; for (let q = 0; q < 4; q++) rnd[k * 4 + q] = R(); k++; } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('r', new THREE.BufferAttribute(rnd, 4));
    const crowd = new THREE.Points(cg, new THREE.ShaderMaterial({ uniforms: this.p, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
      vertexShader: COMMON.replace('precision highp float;', '') + PELT + `attribute vec4 r; uniform float on,px,sunK,fade; uniform vec2 wave; varying vec3 vC; varying float vS;
      void main(){ vec3 p=position; p.x+=sin(time*(1.6+r.x*.8)+r.y*6.28)*.05; p.y=land_(p.xz)+.12+r.z*.16; vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; gl_Position=projectionMatrix*v;
        vec2 uv=pelt(p.xz); float i=ink(uv,.05+brth*.26,.07,.16);
        float t0=smoothstep(0.,1.,(on*1.35-(22.-p.z)/82.-r.w*.12)/.10);
        float fl=.72+.28*sin(time*(1.1+r.w*1.4)+r.x*6.28);
        vec3 g=mix(vec3(1.,.20,.012),vec3(1.,.50,.07),r.x+.05); g=mix(g,vec3(1.,.86,.62),step(.955,r.y)*.9);
        vec3 m=mix(vec3(.9,.03,.32),vec3(.32,.02,.42),r.y);
        vec3 c=mix(g*fl*2.1,m*.20*step(.30,r.z),i);
        float dw=length(p.xz-pw.xy); c*=1.+pw.z*1.6*exp(-dw*.2)*max(0.,sin(dw*1.15-time*4.4));
        float wv=exp(-pow((length(p.xz-vec2(0.,-60.))-wave.x)*.16,2.))*wave.y; c+=vec3(1.,.55,.30)*wv*1.4;
        c*=1.+sunK*1.1*exp(-p.x*p.x*.018)*smoothstep(-5.,-62.,p.z);
        c=mix(c,c*vec3(1.,.42,.62),smoothstep(30.,80.,d)*.45);
        float s=(.21+.09*r.y)*(1.+wv*.7); float z=s*px/d*2.75; vS=z; float mn=2.0; float a=1.; if(z<mn){ a=(z*z)/(mn*mn); z=mn; } float cut=46.; if(z>cut) z=cut; a*=smoothstep(1.2,4.5,d); vC=c*t0*a*fade*(.62+.38*smoothstep(3.,20.,d)); gl_PointSize=t0*fade>0.?z:0.; if(vC.r+vC.b<.004) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `precision highp float; varying vec3 vC; varying float vS; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float b=smoothstep(8.,26.,vS); float f=mix(exp(-d*5.)*1.7,smoothstep(1.,.72,d)*.42+exp(-d*9.)*.8,b)*(1.-d*.6); gl_FragColor=vec4(vC*f,0.); }` })); crowd.frustumCulled = false; crowd.renderOrder = 5;
    // the stage and the one who stands on it
    this.stage = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.p, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: COMMON + `varying vec2 vUv; uniform float on,sunK,fade,glare; void main(){ vec2 p=(vUv-.5)*vec2(30.,8.); float b=smoothstep(.05,-.05,abs(p.x)-(11.-p.y*.0))*step(p.y,-1.3); vec3 c=${col(INK)}*.7; float a=b; float l=smoothstep(.16,.03,abs(p.y+1.42))*step(abs(p.x),11.); c+=vec3(1.,.55,.25)*l*2.4*on; float l2=smoothstep(.10,.02,abs(p.y+2.3))*step(abs(p.x),11.); c+=vec3(1.,.08,.4)*l2*1.8*on;
      vec2 q=(p-vec2(0.,-1.35))/1.0; float w=max(max(smoothstep(.02,-.02,length((q-vec2(0.,1.92))*vec2(1.12,1.))-.17),smoothstep(.03,-.03,abs(q.x)-mix(.34,.20,sat((q.y-.8)/.9)))*step(.75,q.y)*step(q.y,1.76)),smoothstep(.03,-.03,abs(abs(q.x)-.16-.05*(1.-q.y))-.115)*step(0.,q.y)*step(q.y,.82)); a=max(a,w); c=mix(c,vec3(.006,.002,.008),w); c=mix(c,vec3(1.,.02,.24)*.5,glare*(1.-w)); gl_FragColor=vec4(c*fade,a*sat(fade*4.)); }` })); this.stage.position.set(0, 3.6, -61); this.stage.scale.set(30, 8, 1); this.stage.renderOrder = 2;
    this.scene = new THREE.Scene(); this.scene.add(sky, body, this.stage, crowd); this.crowd = crowd; this.body = body; this.sky = sky;
    this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .3, 300); this.n = n;
  }
}
