/* What pages 2 to 9 are made of besides pearls: the floor (mirror, contact shadows, the wall with its gate), the room inside a pearl, the slope with engraved words, the string. */
import { THREE, U, C, mat, layer, screen, quadGeo, project } from './world.js';
import { blurred } from './stage.js';
import { SPH_V_HEAD, SPH_F_HEAD, PEARL } from './glsl.js';
export const fl = { uH: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uHk: { value: new Float32Array(16) }, uHn: { value: 0 }, uWall: { value: 0 }, uGate: { value: new THREE.Vector4(3.4, 3.35, -8, 3.2) }, uOut: { value: new THREE.Vector3(1, .8, .6) }, uFl: { value: new THREE.Vector3(.9, .84, .91) }, uCrisp: { value: 0 }, uLine: { value: new THREE.Vector2(3.75, 0) }, uCalm: { value: 1 }, uGl: { value: 0 } };
export let floor = {}, room = {}, slope = {}, pass = {};     // empty until made: a page makes only what it shows
const SHELL = `
uniform vec4 uH[16];uniform float uHk[16];uniform int uHn;uniform vec3 uFl;uniform float uCalm,uCrisp;uniform vec2 uLine;
vec3 back(vec3 d){float y=max(d.y,0.);vec3 c=skyL(vec3(d.x,y,d.z));vec3 q=vec3(d.x*1.2,y*2.2,d.z*.6);float s=swirl(q*.8+4.,T*.035);vec3 ed;vec3 st=sheets(s*3.2+y*5.-T*.03,y*.2,ed);st=mix(vec3(dot(st,vec3(.3,.5,.2))),st,.8);
 float hz=smoothstep(.0,.25,y);c*=mix(vec3(1.),st*1.10,uAur*(.18+.5*hz));c+=ed*uAur*hz*.035;return c;}
vec3 ground(vec3 p,vec3 d){
 vec3 r=vec3(d.x,-d.y,d.z);float s3=swirl(vec3(p.xz*.16,1.7),T*.03);vec3 ed;vec3 st=sheets(s3*1.6,.1,ed);
 vec3 m=skyL(r);float occ=1.,shd=1.;vec3 hitc=vec3(0.);float hitA=0.,best=1e9;
 for(int i=0;i<uHn;i++){vec4 h=uH[i];if(h.w<.02)continue;vec3 q=h.xyz-p;float d2=dot(q,q);
  float c=q.y/sqrt(d2);occ*=1.-clamp(c,0.,1.)*clamp(h.w*h.w/d2,0.,1.)*.92;
  float b=dot(q,uSun),hh=length(q-uSun*b);if(b>0.)shd*=mix(1.,smoothstep(h.w*mix(.62-min(b*.012,.4),.94,uCrisp),h.w*mix(1.12+b*.05,1.01+b*.004,uCrisp),hh),mix(.55/(1.+b*.03),.85,uCrisp));
  float br=dot(q,r),dd=dot(q,q)-br*br;if(br>0.&&dd<h.w*h.w&&br<best){best=br;vec3 n=(r*(br-sqrt(h.w*h.w-dd))-q)/h.w;float e=1.-max(-dot(n,r),0.);vec3 f=nac(float(i)*.17+e+n.y*.2);vec3 cc=mix(f*mix(uGnd*.8,uMid*.8+uHor*.3,n.y*.5+.5),vec3(.08,.05,.10),uHk[i]);cc=mix(cc,skyL(reflect(r,n)),.1+.5*e*e*e);hitc=cc;hitA=smoothstep(h.w,h.w*.94,sqrt(dd));}}
 m=mix(m,hitc,hitA);
 float fr=.16+.62*pow(1.-abs(d.y),4.);
 vec3 base=uFl*mix(vec3(1.),st,.34)*(uMid*.45+uHor*.55)+ed*.04;
 vec3 c=mix(base,m,fr);c*=mix(vec3(.26,.17,.33),vec3(1.),occ);c*=mix(mix(vec3(.62,.50,.70),vec3(.50,.60,.66),uCrisp),vec3(1.),shd);return c;}
`;
export function makeFloor() {
  floor = screen(0, SHELL + `uniform float uWall,uGl;uniform vec4 uGate;uniform vec3 uOut;
  void main(){vec3 d=normalize(vD);vec3 c;float dep=1.;
   float tg=d.y<-1e-4?uCam.y/-d.y:1e9;
   vec3 ro=uCam;bool out_=true;float tw=1e9;
   if(uWall>0.&&d.z<-1e-4){tw=(uGate.z-ro.z)/d.z;vec3 w=ro+d*tw;vec2 g=w.xy-uGate.xy;float R=length(g);
     if(tw>0.&&tw<tg&&R>uGate.w){ /* the wall: growth rings of a shell around the opening */
       float an=atan(g.y,g.x);float s=swirl(vec3(w.xy*.13,.4),T*.02);float h=log(R/uGate.w)*7.+s*.55+.16*sin(an*7.+s*2.);vec3 ed;vec3 st=sheets(h,.0,ed);
       float slab=fract(h);float lip=smoothstep(.0,.18,slab)*smoothstep(1.,.8,slab);
       float gl=uGl*(exp(-(R-uGate.w)*1.5)*1.6+exp(-(R-uGate.w)*.34)*.42);
       float up=clamp((w.y)/14.,0.,1.);
       float cm=smoothstep(-2.,-8.,w.x)*uWall;st=mix(st,vec3(.80,.72,.86),cm*.62);lip=mix(lip,.8,cm*.8);c=mix(vec3(.93),st,.62)*(uMid*(.62+.34*up)+uHor*.20)*(.80+.24*lip);c*=mix(.62,1.,smoothstep(0.,3.4,w.y));c+=ed*.05*uMid;c+=uOut*gl*mix(vec3(1.),st,.4);
       float rim=smoothstep(.16,.0,R-uGate.w);c=mix(c,uOut*1.15,rim*uGl*.8);
       dep=1.-.05/(tw*dot(d,uF));c=mix(back(d),c,uWall);out_=false;}
     else if(tw>0.&&tw<tg){ /* through the opening */
       float A=dot(d.xy,d.xy),B=dot(g,d.xy),Cc=dot(g,g)-uGate.w*uGate.w;float tt=(-B+sqrt(max(B*B-A*Cc,0.)))/max(A,1e-6);vec3 e=w+d*tt;
       if(tt<1.6/-d.z){float z=(uGate.z-e.z)/1.6;c=mix(vec3(.93),nac(z*.8+atan(e.y-uGate.y,e.x-uGate.x)*.3),.4)*mix(uMid*.6,uOut*1.2,z*uGl+.1);dep=1.-.05/((tw+tt)*dot(d,uF));out_=false;}
       else{vec3 ou=mix(uOut*1.25,uZen*1.1,smoothstep(-.1,.42,d.y));float sd=max(dot(d,normalize(vec3(uGate.xy-uCam.xy+vec2(0.,-.6),uGate.z-uCam.z))),0.);ou+=uSunC*pow(sd,50.)*.8;c=mix(back(d),ou,uWall);dep=.9999;out_=false;}
     }}
   if(out_){if(tg<1e8){vec3 p=uCam+d*tg;c=ground(p,d);if(uLine.y>0.){float lx=abs(p.x-uLine.x),px=uPx*tg*1.2;c*=mix(vec3(1.),vec3(.42,.33,.50),uLine.y*smoothstep(.045+px,.045-px*.3,lx)*smoothstep(-16.,-6.,p.z));}if(uWall>0.){float gd=length(vec2(p.x-uGate.x,(p.z-uGate.z)*.55));c*=mix(1.,.62,uWall*smoothstep(3.,0.,p.z-uGate.z)*.8);c+=uWall*uGl*uOut*.55*exp(-gd*.42);}
      float f=1.-exp(-pow(max(tg-uFog.y,0.)*uFog.x,uFog.z));c=mix(c,back(vec3(d.x,.012,d.z)),f);dep=1.-.05/(tg*dot(d,uF));}else c=back(d);}
   o_=vec4(c,1.);gl_FragDepth=clamp(dep-.00002,0.,.99999);}`, fl, { depthTest: true, depthWrite: true });
  floor.obj.material.depthFunc = THREE.AlwaysDepth;
}
export function makeRoom() {
  room = screen(0, PEARL + `uniform vec3 uRc;uniform float uRr,uRot,uOp;uniform sampler2D uTxt;uniform vec3 uHole;uniform float uInk;
  const float L0=.415,SL=.275/6.28318,RH=.170;
  float ink(vec3 p){float lon=atan(p.x,-p.z)+uRot;lon=mod(lon,6.28318);float lat=asin(clamp(p.y,-1.,1.));float k=clamp(floor(((L0-lat)/SL-lon)/6.28318+.5),0.,1.);float an=lon+6.28318*k;float v=(lat-(L0-SL*an))/RH+.5;if(v<0.||v>1.)return 0.;float s=an/12.56637*8.,row=floor(s);return textureLod(uTxt,vec2(clamp(fract(s),.0006,.9994),1.-(row+1.-v)/8.),.35).r;}
  vec3 wall(vec3 p,vec3 v,out float hole){float s=swirl(p*1.5+3.,T*.03);vec3 ed;float al=acos(clamp(dot(p,uHole),-1.,1.));float hh=al*5.5+s*1.15-T*.05;vec3 st=sheets(hh,.0,ed);float ff=fract(hh);
   float l=.5+.5*dot(p,uHole);vec3 c=mix(vec3(.95,.90,.96),st*st*1.12,.66)*(.80+.26*smoothstep(0.,.22,ff)*smoothstep(1.,.55,ff))*(1.-.34*exp(-ff*11.))*(mix(uGnd*1.0,uHor*.62+uMid*.42,l*l*(3.-2.*l)));c+=ed*.07*l;
   hole=smoothstep(.182,.17,al);float rim=smoothstep(.32,.17,al);c+=uSunC*rim*.4+uSunC*exp(-al*1.7)*.30;c=mix(c,vec3(.80,.70,.84),smoothstep(-.02,-.36,p.y)*.80);return c;}
  void main(){vec3 d=normalize(vD),o=(uCam-uRc)/uRr;float b=dot(o,d),di=b*b-dot(o,o)+1.,t=-b+sqrt(max(di,0.));float seen=dot(o,o)<1.?1.:b>0.?0.:smoothstep(0.,.02,di);if(seen<.004)discard;vec3 p=normalize(o+d*t);float ho;vec3 c=wall(p,-d,ho);
   vec3 r=reflect(d,-p);float t2=-2.*dot(p,r);vec3 p2=normalize(p+r*t2);float h2;vec3 c2=wall(p2,-r,h2);float fr=.10+.55*pow(1.-abs(dot(d,p)),3.);
   float i1=ink(p),i2=ink(p2)*smoothstep(-.12,.06,p.y);c2=mix(c2,vec3(.20,.12,.24),i2*.7*uInk);c2=mix(c2,vec3(1.,.93,.86)*1.2,h2);
   c=mix(c,c2,fr);
   /* the drilled hole of the pearl: outside, the sea it came from, upside down */
   vec3 ax=normalize(cross(vec3(0.,1.,0.),uHole)),ay=cross(uHole,ax);vec2 q=vec2(dot(p,ax),dot(p,ay))/.17;vec3 im=texture(uImg,vec3(.5+q.x*.46,.5+q.y*.46,0.)).rgb;im=mix(im*im*1.5+.10,vec3(1.18,1.02,.92),.62);c=mix(c,im,ho);c=mix(c,vec3(.050,.020,.070)+c2*.05+c2*c2*vec3(1.1,.6,.9)*.10,i1*.97*uInk);
   /* daylight coming in through the hole, in shafts */
   vec3 h0=normalize(uRc+uHole*uRr-uCam);float ca=dot(d,h0);vec3 pr=d-h0*ca;float rg=atan(dot(pr,ay),dot(pr,ax)),rl=acos(clamp(ca,-1.,1.));float ray=.5+.5*sin(rg*7.+T*.11)*sin(rg*11.-T*.07+1.);c+=vec3(1.,.72,.52)*ray*ray*smoothstep(.16,.34,rl)*exp(-rl*2.1)*.62*(1.-i1*.55);
   o_=vec4(c,uOp*seen);}`, { uRc: { value: new THREE.Vector3(0, 100, 0) }, uRr: { value: 10 }, uRot: { value: 0 }, uOp: { value: 1 }, uTxt: { value: null }, uHole: { value: new THREE.Vector3(.60, .13, -.79).normalize() }, uInk: { value: 1 } }, { transparent: true });
}
export function makeSlope() {
  slope = screen(1, `uniform sampler2D uWords;uniform vec4 uBall;uniform float uOn,uOp,uGlow,uLim;
  /* a letter lights up when the pearl has rolled past it, then cools slowly */
  float heat(float x){float a=(uBall.x-x)/2.7;return max(step(0.,a)*smoothstep(0.,.35,a)*exp(-a/3.1),exp(-(a+12.78)/3.1)*step(-12.,a));}
  float ht(vec2 p){vec2 q=(p-vec2(-15.,-6.6))/vec2(30.,7.5);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture(uWords,vec2(q.x,1.-q.y)).r;}
  void main(){vec3 d=normalize(vD);if(d.y>-.01)discard;float t=uCam.y/-d.y;vec3 p=uCam+d*t;
   float e=.045;float h=ht(p.xz);vec2 g=vec2(ht(p.xz+vec2(e,0.))-ht(p.xz-vec2(e,0.)),ht(p.xz+vec2(0.,e))-ht(p.xz-vec2(0.,e)));
   float tr=(p.z-uBall.z)/1.05;float gv=exp(-tr*tr*1.8);float gz=-2.*tr*1.8*gv*.32;
   vec3 n=normalize(vec3(g.x*2.3,1.,g.y*2.3-gz));
   float s=swirl(vec3(p.xz*.22,2.),0.);vec3 ed;vec3 st=sheets(s*2.4+p.z*.1,.2,ed);st=mix(vec3(dot(st,vec3(.33))),st,.75);
   vec3 L=uBall.xyz+vec3(0.,.9,0.)-p;float d2=dot(L,L);vec3 l=L/sqrt(d2);float nl=max(dot(n,l),0.);
   vec3 warm=vec3(1.25,.80,.52);float att=uGlow*9./(5.+d2*.9);
   vec3 v=-d;float ink=smoothstep(.42,.60,h);float grain=swirl(vec3(p.xz*1.9,.6),0.);vec3 e2;vec3 sh=sheets(grain*2.1+dot(v,vec3(1.3,.6,.9))*2.6+p.x*.22+T*.05,.1,e2);sh=mix(sh,sh*sh,.5);
   vec3 lac=mix(vec3(.165,.085,.215),st*vec3(.34,.22,.40),.30);
   vec3 c=lac*uMid*(1.15+3.6*uOn)*(.55+.45*dot(n,normalize(vec3(-.4,.7,-.5))))+uKeyC*.030*pow(max(dot(reflect(-v,n),normalize(vec3(-.2,.8,-.7))),0.),6.);
   c+=lac*warm*att*nl*2.1;vec3 hv=normalize(l+v);float sp=max(dot(n,hv),0.);c+=warm*att*(pow(sp,60.)*1.1+pow(sp,9.)*.10);
   vec3 inl=sh*(uMid*(2.3+3.*uOn)+vec3(.045,.035,.06))+sh*warm*att*(.42+.75*nl)+e2*(.05+.25*att)+warm*att*pow(sp,24.)*.7;float ho=max(heat(p.x),uOn*.85);inl=inl*(.11+1.6*ho)+sh*vec3(1.30,.74,.42)*ho*(.46+.22*uGlow);c+=warm*ho*(1.-ink)*smoothstep(.02,.42,h)*.10;c=mix(c,inl,ink);
   float con=length(p-uBall.xyz)/uBall.w;c*=mix(1.,smoothstep(.85,2.1,con),.72);
   c+=ed*.006*(1.-ink);
   float vg=length((p.xz-uCam.xz*vec2(1.,0.)));c*=1.;
   o_=vec4(c,uOp*mix(1.,smoothstep(-7.05,-6.95,p.z),uLim));}`, { uLim: { value: 0 }, uWords: { value: null }, uBall: { value: new THREE.Vector4(0, 1, 0, 1) }, uOn: { value: 0 }, uOp: { value: 1 }, uGlow: { value: 1 } }, { transparent: true });
}
/** flying through the shell: a pearl is layer on layer, and we go through all of them */
export function makePass() {
  pass = screen(20, `uniform float uZ,uIn,uHoleR,uTw;uniform vec2 uCtr;
  void main(){vec2 p=(gl_FragCoord.xy/uRes-.5)*vec2(16./9.,1.)*2.-uCtr;float an=atan(p.y,p.x),r=length(p);
   float w=swirl(vec3(p*.55/(r*.35+.5),uZ*.12),0.)*.17+.05*sin(an*3.+uZ*.7+uTw)+.03*sin(an*7.-uZ);float R=r*(1.+w);
   float h=log(max(R,.004))*3.1-uZ;vec3 ed;vec3 st=sheets(h,.12,ed);float f=fract(h);
   float th=smoothstep(0.,.16,f)*smoothstep(1.,.62,f);float lit=.5+.5*cos(an-2.2);float kk=clamp(uIn,.10,1.);
   vec3 c=mix(vec3(.97,.93,.97),st,.60)*(.60+.34*th+.20*lit*smoothstep(.25,.0,f));c*=mix(vec3(1.28,1.12,1.02),vec3(.70,.60,.82),smoothstep(.0,1.9,R/kk));
   c+=ed*.13+vec3(1.,.86,.72)*exp(-R*3.2/kk)*.75;c*=1.-.42*exp(-f*13.)*smoothstep(.02,.3,R);
   float a=smoothstep(uIn,uIn-.06*(uIn+.2),R)*smoothstep(uHoleR-.04,uHoleR+.10*(uHoleR+.05),R);
   float rim=exp(-abs(R-uHoleR-.03)*26.)*step(.001,uHoleR);c+=vec3(1.,.90,.80)*rim*.5;
   if(a<.004)discard;o_=vec4(c,a);}`, { uZ: { value: 0 }, uIn: { value: 0 }, uHoleR: { value: 0 }, uTw: { value: 0 }, uCtr: { value: new THREE.Vector2() } }, { transparent: true });
}
/** the letter that runs round the wall: 8 strips of a quarter turn */
export function letterTexture(text) {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.fillStyle = '#fff'; g.font = '196px Title'; g.textBaseline = 'alphabetic';
  const w = g.measureText(text).width, tot = 2048 * 8, k = (tot - 500) / w; for (let r = 0; r < 8; r++) { g.save(); g.beginPath(); g.rect(0, r * 256, 2048, 256); g.clip(); g.translate(250 - r * 2048, r * 256 + 186); g.scale(k, Math.min(k, 1.06)); g.fillText(text, 0, 0); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.format = THREE.RGBAFormat; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; room.u.uTxt.value = t; return w / 210 * k;
}
/** words cut into the slope: a soft edged relief */
export function wordsTexture(list) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 512); const s = 2048 / 30; g.textBaseline = 'alphabetic';
  for (const [blur, a] of [[3.2, 1], [1.2, .6]]) blurred(g, blur, g => { g.globalAlpha = a; g.fillStyle = '#fff'; for (const w of list) { g.font = `${w.size * s}px Title`; g.letterSpacing = -.03 * w.size * s + 'px'; g.fillText(w.t, (w.x + 15) * s, (w.z + 6.6) * s); } });
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; slope.u.uWords.value = t;
}
/** silk: polylines given as lists of points, drawn as thin round ribbons that face the eye */
export class Threads {
  constructor(order, cap = 700) {
    this.cap = cap; const g = this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(cap * 2 * 3), 3); this.s = new THREE.BufferAttribute(new Float32Array(cap * 2 * 2), 2); this.p.setUsage(THREE.DynamicDrawUsage); this.s.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('aS', this.s); this.ix = new THREE.BufferAttribute(new Uint16Array(cap * 6), 1); g.setIndex(this.ix);
    const m = mat(`in vec3 position;in vec2 aS;uniform float uBack;out vec2 vS;out vec3 vW;void main(){vS=aS;vW=position;vec3 q=position-uCam;float z=dot(q,uF);gl_Position=vec4(dot(q,uR)/uTan.x,dot(q,uU)/uTan.y,(1.-.1/max(z+uBack,.03))*z,z);}`,
      `in vec2 vS;in vec3 vW;uniform float uLite;layout(location=0) out vec4 o_;void main(){float a=1.-vS.x*vS.x;float tw=.5+.5*sin(vS.y*36.+vS.x*2.6);vec3 c=mix(mix(vec3(.23,.10,.24),vec3(.40,.33,.44),uLite),mix(vec3(.95,.62,.50),vec3(1.25,1.10,1.04),uLite),sqrt(max(a,0.))*mix(.75,1.,uLite)*(.45+.55*tw));o_=vec4(c,clamp(a*3.,0.,1.));}`, this.u = { uBack: { value: 1.4 }, uLite: { value: 0 } }, { transparent: true, depthWrite: false });
    this.l = layer(order, new THREE.Mesh(g, m)); this.n = 0;
  }
  begin() { this.n = 0; this.k = 0; }
  add(pts, w) {                                          // pts: [[x,y,z],...], w: width in world units, at least 1.3 px
    if (pts.length < 2 || this.n + pts.length > this.cap) return; const P = this.p.array, S = this.s.array, I = this.ix.array, cam = U.uCam.value; let L = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i]; const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], vx = cam.x - p[0], vy = cam.y - p[1], vz = cam.z - p[2]; let nx = ty * vz - tz * vy, ny = tz * vx - tx * vz, nz = tx * vy - ty * vx; const l = Math.hypot(nx, ny, nz) || 1, d = Math.hypot(vx, vy, vz), h = Math.max(w / 2, d * U.uPx.value * .9); nx *= h / l; ny *= h / l; nz *= h / l; if (i) { const q = pts[i - 1]; L += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
      const k = (this.n + i) * 6, j = (this.n + i) * 4; P[k] = p[0] + nx; P[k + 1] = p[1] + ny; P[k + 2] = p[2] + nz; P[k + 3] = p[0] - nx; P[k + 4] = p[1] - ny; P[k + 5] = p[2] - nz; S[j] = 1; S[j + 1] = L; S[j + 2] = -1; S[j + 3] = L; if (i) { const v = (this.n + i) * 2; I[this.k++] = v - 2; I[this.k++] = v - 1; I[this.k++] = v; I[this.k++] = v; I[this.k++] = v - 1; I[this.k++] = v + 1; } }
    this.n += pts.length;
  }
  end() { this.l.on = this.k > 0; this.g.setDrawRange(0, this.k); this.p.needsUpdate = this.s.needsUpdate = this.ix.needsUpdate = true; }
}
/** the soft shadow and the mirror image of many small pearls on the floor */
export function underBeads(beads) {
  const g = beads.g, m = mat(`in vec3 position;in vec4 aP;out vec2 vK;out float vO;void main(){vK=position.xy;float h=max(aP.y-aP.w,0.);float r=aP.w*(1.75+h*.5/max(aP.w,.05)*.35);vec2 off=-uSun.xz/max(uSun.y,.35)*(h+aP.w*.35);vO=.62/(1.+h*h*1.4/(aP.w*aP.w+.001)*.35);vec3 p=vec3(aP.x+off.x+position.x*r,.012,aP.z+off.y+position.y*r);vec3 q=p-uCam;float z=dot(q,uF);if(aP.w<.001||z<.1){gl_Position=vec4(0.,0.,2.,1.);return;}gl_Position=vec4(dot(q,uR)/uTan.x,dot(q,uU)/uTan.y,(1.-.1/z)*z,z);}`,
    `in vec2 vK;in float vO;uniform float uOp;layout(location=0) out vec4 o_;void main(){float r=length(vK);float a=exp(-r*r*3.2)*smoothstep(1.,.7,r)*vO*uOp;o_=vec4(vec3(.105,.05,.135),a);}`, { uOp: { value: 1 } }, { transparent: true, depthWrite: false });
  const l = layer(3, new THREE.Mesh(g, m)); l.u = m.uniforms;
  const m2 = mat(`in vec3 position;in vec4 aP,aA,aB,aQ;` + SPH_V_HEAD + `void main(){sph(vec3(aP.x,-aP.y,aP.z),aP.w,position.xy,aA,aB,aQ);gl_Position.z=.9998*gl_Position.w;}`, SPH_F_HEAD + PEARL + `uniform float uOp;void main(){vec3 n,v;vec2 uv;float a;if(!hit(n,v,uv,a))discard;n.y=-n.y;v.y=-v.y;vec3 c=pearl(n,v,uv,vA.x,0.,0.,vA.w,.3,1.,vB.z,mat3(1.),vB.w);o_=vec4(c,a*uOp*(.16+.4*pow(1.-abs(v.y),3.))*exp(-abs(vC.y)*.10));}`, { uOp: m.uniforms.uOp }, { transparent: true, depthWrite: false, depthTest: false });
  const l2 = layer(2, new THREE.Mesh(g, m2)); return { set(on, op) { l.on = l2.on = on && op > .01; m.uniforms.uOp.value = op; } };
}

/** the letter of page 2, sign by sign: every glyph is a small card of its own, so it can leave the wall and settle on a pearl */
export class Glyphs {
  constructor(order, text) {
    const N = 13, C = 157, c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048); g.fillStyle = '#fff'; g.textAlign = 'left';
    g.font = '196px Title'; const W = g.measureText(text).width, k = (2048 * 8 - 500) / W, all = [...text]; this.at = []; const uv = []; let pre = '';
    for (const ch of all) { const x0 = g.measureText(pre).width; pre += ch; const x1 = g.measureText(pre).width; if (ch === ' ') continue; const n = this.at.length; this.at.push((250 + k * (x0 + x1) / 2) / 16384 * 4 * Math.PI); uv.push(n % N * C / 2048, Math.floor(n / N) * C / 2048); }
    g.font = '112px Title'; g.textAlign = 'center'; this.at.forEach((_, n) => 0); let n = 0; for (const ch of all) { if (ch === ' ') continue; g.fillText(ch, (n % N + .5) * C, Math.floor(n / N) * C + 119); n++; }
    this.n = n; this.half = [C / 2 * 196 * k / 112 / 16384 * 4 * Math.PI, C / 2 * 196 * Math.min(k, 1.06) / 112 / 256 * .170];
    const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
    const q = this.g = quadGeo(); q.instanceCount = n; q.setAttribute('aU', new THREE.InstancedBufferAttribute(new Float32Array(uv), 2)); this.d = {}; for (const [k2, s] of [['aP', 4], ['aX', 3], ['aY', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); q.setAttribute(k2, a); this.d[k2] = a; }
    const m = mat(`in vec3 position;in vec4 aP;in vec3 aX,aY;in vec2 aU;out vec2 vU;out float vA;void main(){vA=aP.w;vU=aU+(vec2(position.x,-position.y)*.5+.5)*${(C / 2048).toFixed(6)};vec3 q=aP.xyz+aX*position.x+aY*position.y-uCam;float z=dot(q,uF);gl_Position=aP.w<.003?vec4(0.,0.,2.,1.):vec4(dot(q,uR)/uTan.x,dot(q,uU)/uTan.y,(1.-.1/max(z,.03))*z,z);}`,
      `in vec2 vU;in float vA;uniform sampler2D uG;layout(location=0) out vec4 o_;void main(){float a=texture(uG,vU).r*vA;if(a<.004)discard;o_=vec4(vec3(.060,.024,.082),a);}`, { uG: { value: t } }, { transparent: true, depthWrite: false, depthTest: false });
    this.l = layer(order, new THREE.Mesh(q, m)); this.l.on = false;
  }
  put(i, p, x, y, a) { const j = i * 4, k = i * 3, { aP, aX, aY } = this.d; aP.array[j] = p[0]; aP.array[j + 1] = p[1]; aP.array[j + 2] = p[2]; aP.array[j + 3] = a; for (let q = 0; q < 3; q++) { aX.array[k + q] = x[q]; aY.array[k + q] = y[q]; } }
  end() { this.l.on = true; for (const k in this.d) this.d[k].needsUpdate = true; }
}
