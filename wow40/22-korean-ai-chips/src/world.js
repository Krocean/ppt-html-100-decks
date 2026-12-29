/* world.js : the one mirror. 4,537 dies as instanced boxes; a scene is a list of poses, the graphics card mixes two of them. */
import * as THREE from 'three';
import { quad, Bloom, GLSL } from './fx.js';
import { seeded } from './stage.js';
export const R = 38;
export const CELLS = [];
for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R + 2) CELLS.push([i, j]);
export const N = CELLS.length, COLS = 64, ROWS = Math.ceil(N / COLS);

/** one pose list: 4 texels per die: [x y z h] [rx ry rz sx] [glow heat dead sz] [threshold group mu mv]. Without a floor plan (mu < -5) mv is the colour of the glow: 0 white, 1 teal (FuriosaAI), 2 violet (Rebellions), 3 amber (NVIDIA; warm windows) */
export function pose(fn) {
  const d = new Float32Array(COLS * 4 * ROWS * 4), o = {};
  for (let n = 0; n < N; n++) {
    const [i, j] = CELLS[n];
    Object.assign(o, { x: i, y: 0, z: j, h: .12, rx: 0, ry: 0, rz: 0, s: .94, sx: 0, sz: 0, glow: 0, heat: 0, dead: 0, thr: 0, grp: 0, mu: -9, mv: 0, col: 0 });
    fn(o, n, i, j);
    const p = n * 16;
    d[p] = o.x; d[p + 1] = o.y; d[p + 2] = o.z; d[p + 3] = o.h; d[p + 4] = o.rx; d[p + 5] = o.ry; d[p + 6] = o.rz; d[p + 7] = o.sx || o.s;
    d[p + 8] = o.glow; d[p + 9] = o.heat; d[p + 10] = o.dead; d[p + 11] = o.sz || o.s; d[p + 12] = o.thr; d[p + 13] = o.grp; d[p + 14] = o.mu; d[p + 15] = o.mu < -5 ? o.col : o.mv;
  }
  const t = new THREE.DataTexture(d, COLS * 4, ROWS, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}

/** the floor plan of a chip: blocks with their own grating direction (as cos2a, sin2a), line spacing and strength */
function floorplan(size, seed, minBlock) {
  const rnd = seeded(seed), px = new Uint8Array(size * size * 4), all = new Uint32Array(px.buffer), blocks = [];
  const cut = (x, y, w, h, depth) => {
    if ((w <= minBlock * 2 && h <= minBlock * 2) || (depth > 3 && rnd() < .22)) { blocks.push([x, y, w, h]); return; }
    const u = .3 + rnd() * .4;
    if (w > h) { const c = Math.round(w * u); cut(x, y, c, h, depth + 1); cut(x + c, y, w - c, h, depth + 1); } else { const c = Math.round(h * u); cut(x, y, w, c, depth + 1); cut(x, y + c, w, h - c, depth + 1); }
  };
  const m = Math.round(size * .035); cut(m, m, size - 2 * m, size - 2 * m, 0); all.fill(26 << 24 | 90 << 16 | 128 << 8 | 128);
  for (const [x, y, w, h] of blocks) {
    const k = rnd(), a = k < .46 ? 0 : k < .8 ? Math.PI / 2 : k < .9 ? Math.PI / 4 : -Math.PI / 4, sp = rnd(), amp = .35 + .65 * rnd(), kind = rnd(), per = 3 + Math.floor(rnd() * 5), gap = Math.max(1, Math.round(size / 340));
    const rest = (128 + 127 * Math.cos(2 * a) & 255) | (128 + 127 * Math.sin(2 * a) & 255) << 8 | (255 * sp & 255) << 16, hue = v => rest | (255 * v & 255) << 24, dark = hue(amp * .25), odd = hue(amp * (.8 + .2 * 1)), even = hue(amp * (.8 + .2 * 0)), line = hue(amp * .3), full = hue(amp * 1), r3 = per * 3, r2 = per * 2;
    for (let q = gap; q < h - gap; q++) { let i = (y + q) * size + x + gap; const e = i + w - 2 * gap;
      if (kind < .4) { if (q % r2 < 1) { all.fill(dark, i, Math.max(i, e)); continue; } let c = gap % r3, b = Math.floor(gap / r3) + Math.floor(q / r2) & 1; for (; i < e; i++) { all[i] = c < 2 ? dark : b ? odd : even; if (++c === r3) { c = 0; b ^= 1; } } }
      else if (kind < .7) { if (a === 0) all.fill(q % per === 0 ? line : full, i, Math.max(i, e)); else for (let c = gap % per; i < e; i++) { all[i] = c === 0 ? line : full; if (++c === per) c = 0; } }
      else for (; i < e; i++) all[i] = rest | (255 * (amp * (.6 + .4 * rnd())) & 255) << 24;
    }
  }
  const t = new THREE.DataTexture(px, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const COMMON = `
const vec3 VI=vec3(.27,.115,1.),TE=vec3(.055,.86,.72),AM=vec3(1.,.58,.115),RO=vec3(1.,.115,.27);
vec3 spec(float w){vec4 d=(vec4(w)-vec4(.425,.503,.586,.655))/vec4(.036,.038,.036,.04);d=exp(-d*d);return VI*d.x*1.25+TE*d.y+AM*d.z+RO*d.w;}
vec3 foil(float p){float k=abs(fract(p)*2.-1.);return spec(mix(.41,.67,k));}
vec3 grate(vec3 h,vec3 t,vec3 b,float d,float ro){float w=dot(h,b),k=exp(-w*w/(ro*ro));if(k<.002)return vec3(0.);float u=abs(dot(h,t));return (spec(d*u)+spec(d*u*.5)*.6)*k;}
const vec3 VG=vec3(.40,.20,1.);
float bx(vec2 p,vec2 b){vec2 q=abs(p)-b;return max(q.x,q.y);}
`;
export const VERT_POSE = `
precision highp float;precision highp sampler2D;
in float iid;uniform sampler2D A,B;uniform float P,spread,flip,time,jit,fy;uniform vec2 bud,macS;uniform vec4 wv,arc;uniform vec4 grp[6];uniform float gh,dg;
uniform sampler2D txt;uniform mat4 prA,prB;uniform vec4 mA,mB;uniform float tiltTxt;
struct Pose{vec4 a,b,c,d;};
Pose rd(sampler2D s,int n){ivec2 q=ivec2((n%64)*4,n/64);Pose p;p.a=texelFetch(s,q,0);p.b=texelFetch(s,q+ivec2(1,0),0);p.c=texelFetch(s,q+ivec2(2,0),0);p.d=texelFetch(s,q+ivec2(3,0),0);return p;}
highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(float n){return float(hu(uint(int(floor(n*64.+.5))+424242))>>8)/16777216.;}
`;
const VS = `
invariant gl_Position;
out vec3 vW;
out vec3 vN,vU,vV;out vec2 vUv,vMac;flat out vec4 vS;flat out vec4 vR;flat out float vFace;flat out vec3 vC,vG;flat out float vH;
vec3 pal(float i){return i<.5?vec3(.95,1.,1.05):i<1.5?vec3(.055,.86,.72):i<2.5?vec3(.40,.20,1.):vec3(1.,.58,.115);}
// how much of its height a die shows while its threshold is not reached: a machine lies flat, a won of 2025 is lower, a hole of 2025 is still filled
float hf(float t,float o){return t<-1.5?mix(45.5,1.,o):t<0.?mix(.775,1.,o):mix(.02,1.,o);}
float mk(mat4 p,vec3 w,vec4 m){if(m.x<=0.)return 0.;vec4 c=p*vec4(w,1.);vec2 q=c.xy/c.w*.5+.5;if(c.w<=0.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;vec4 t=texture(txt,q);return smoothstep(.47,.53,dot(t.rgb,m.yzw))*m.x;}
void main(){
  int n=int(iid+.5);Pose b=rd(B,n),a=b;if(P<1.)a=rd(A,n);/* at rest there is only one pose to read */float r1=h1(iid),r2=h1(iid+77.);
  float d=clamp(.5+dot(wv.xyz,vec3(b.a.x/38.,b.a.z/38.,length(b.a.xz)/19.-1.))*.5+(r1-.5)*wv.w,0.,1.);if(b.d.y>4.5)d=dg;
  float u=clamp(P*(1.+spread)-d*spread,0.,1.);u=u*u*u*(u*(u*6.-15.)+10.);
  vec4 p0=mix(a.a,b.a,u),p1=mix(a.b,b.b,u),p2=mix(a.c,b.c,u),p3=mix(a.d,b.d,u);
  float ta=a.d.x<0.?1.:a.d.x,tb=b.d.x<0.?1.:b.d.x;float oa=smoothstep(ta-.6,ta+.02,bud.x+step(ta,.001)),ob=smoothstep(tb-.6,tb+.02,bud.y+step(tb,.001)),on=mix(oa,ob,u);
  float sh=mix(a.d.x<0.?1.:step(.02,oa),b.d.x<0.?1.:step(.02,ob),tb>1500.?smoothstep(.75,1.,u):u),hk=mix(hf(a.d.x,oa),hf(b.d.x,ob),u);if(tb>1500.)hk=1.;
  // a rope: its die shrinks away, then the rope is drawn from one corner post to the next
  bool ro=tb>99.5&&tb<150.;float rk=1.;if(ro){rk=clamp(bud.y-(tb-100.),0.,1.);sh=u<.9?1.-smoothstep(0.,.35,u):step(.001,rk);hk=1.;}
  float dd=(a.d.x<0.?(1.-oa)*(1.-u):0.)+(b.d.x<0.?(1.-ob)*u:0.);
  float hp=sin(3.14159*u);p0.y+=arc.x*hp*(.4+r2);p0.xz*=1.+arc.z*hp;p1.x+=arc.y*6.28319*u;p1.z+=arc.w*hp*(r2-.5);
  int g=int((u<.5?a.d.y:b.d.y)+.5);vec4 go=grp[g];
  float gs=u<.5?1.-smoothstep(0.,.5,u):smoothstep(.5,1.,u);
  vec3 sz=vec3(p1.w,max(p0.w,.001)*hk,p2.w);sz.xz*=sh;
  vec3 c0=p0.xyz+vec3(go.x,0.,go.y)*gs;if(ro&&u>=.9){if(sz.x>sz.z){c0.x+=sign(c0.z)*(1.-rk)*.5*sz.x;sz.x*=rk;}else{c0.z-=sign(c0.x)*(1.-rk)*.5*sz.z;sz.z*=rk;}}
  float mt=max(mk(prA,c0,mA),mk(prB,c0,mB));p1.x+=tiltTxt*mt+jit*(r1-.5);p1.z+=jit*(r2-.5);
  vec3 l=vec3(position.x*sz.x,(position.y-.5)*sz.y,position.z*sz.z);
  vec3 s=sin(p1.xyz),c=cos(p1.xyz);
  mat3 rx=mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x),ry=mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y),rz=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);
  mat3 M=ry*rx*rz;vec3 w=M*l+c0+vec3(0.,sz.y*.5,0.);
  vec3 nn=normal;vec3 tu=abs(nn.y)>.5?vec3(1,0,0):abs(nn.x)>.5?vec3(0,0,1):vec3(1,0,0),tv=abs(nn.y)>.5?vec3(0,0,1):vec3(0,1,0);
  vFace=nn.y>.5?0.:nn.y<-.5?2.:1.;
  vUv=vFace==1.?vec2((dot(position,tu)+.5)*dot(sz,tu)+floor(r1*9.),position.y*sz.y):position.xz+.5;
  vMac=p3.z<-5.?vec2(-9.):(p3.zw+(position.xz)*vec2(sz.x,sz.z))*(u<.5?macS.x:macS.y);
  vN=M*nn;vU=M*tu;vV=M*tv;vC=c0;
  if(flip>.5){vN.y=-vN.y;vU.y=-vU.y;vV.y=-vV.y;}
  float ug=mix(u,smoothstep(.55,1.,u),gh);vG=mix(pal(a.d.z<-5.?a.d.w:0.)*a.c.x,pal(b.d.z<-5.?b.d.w:0.)*b.c.x,ug);
  vG*=1.-dd;vS=vec4(mix(a.c.x,b.c.x,ug),p2.y,max(mix(a.c.z,b.c.z,ug),dd),go.z*gs);vR=vec4(r1,r2,h1(iid+31.),mt);vH=hp;
  if(flip>.5)w.y=2.*fy-w.y;
  vW=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const FS = `
precision highp float;precision highp sampler2D;
in vec3 vN,vW,vU,vV;in vec2 vUv,vMac;flat in vec4 vS;flat in vec4 vR;flat in float vFace;flat in vec3 vC,vG;flat in float vH;out vec4 o;
uniform sampler2D plan,txt;uniform mat4 prA,prB,prR;uniform vec4 mR;uniform vec4 mA,mB;uniform vec4 L[3];uniform float rough,rain,wall,macro,fog,time,mirr,outer,edge,grain,flip;uniform vec3 fogC;
uniform vec4 cut;uniform vec4 Q[4];uniform vec4 Qa;uniform vec2 vp;uniform vec4 spot;uniform vec3 chip;uniform vec4 heatW;uniform float strip,fy,refw,rise,deep,hot,flash;uniform vec4 tA,tB;
${COMMON}
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float mk(mat4 p,vec3 w,vec4 m,out float d){d=0.;if(m.x<=0.)return 0.;vec4 c=p*vec4(w,1.);vec2 q=c.xy/c.w*.5+.5;if(c.w<=0.||q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;d=dot(texture(txt,q).rgb,m.yzw);float f=max(fwidth(d),.004);return smoothstep(.5-f,.5+f,d)*m.x;}
vec3 env(vec3 r){
  vec3 c=mix(vec3(.004,.004,.009),vec3(.028,.031,.05),smoothstep(-.4,1.,r.y));
  for(int i=0;i<3;i++)if(L[i].w>.001){float k=max(dot(r,L[i].xyz),0.);k*=k;k*=k*k;k*=k*k;/*18*/k=max(k,1e-9);c+=(k*k*k*.10+k*.05)*L[i].w*vec3(.92,.96,1.);}
  if(strip>.001){float s=r.x*.42+r.z*.9;c+=strip*(smoothstep(.07,0.,abs(s-.38))*.5+smoothstep(.03,0.,abs(s+.24))*.35)*smoothstep(-.1,.4,r.y)*vec3(.8,.88,1.);}
  return c;
}
// how deep the ray to the lamp runs inside a standing chip
float slab(vec3 p,vec3 l,vec3 k){float c=cos(k.y),s=sin(k.y);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);l.xz=vec2(c*l.x-s*l.z,s*l.x+c*l.z);vec3 inv=1./(l+1e-5),a0=(vec3(-k.z,.02,-.22)-p)*inv,a1=(vec3(k.z,2.62,.22)-p)*inv,mn=min(a0,a1),mx=max(a0,a1);float tn=max(max(mn.x,mn.y),mn.z),tf=min(min(mx.x,mx.y),mx.z);return smoothstep(-.03,.16,tf-max(tn,.06));}
void main(){
#ifdef MIRROR
  if(vW.y>fy)discard;
#endif
  vec3 V=normalize(cameraPosition-vW),n=normalize(vN),tu=normalize(vU),tv=normalize(vV);float top=vFace<.5?1.:0.,side=vFace==1.?1.:0.;
  vec2 uv=top>.5?vUv:vUv*.31;vec4 g=texture(plan,uv);
  float mac=macro*step(-5.,vMac.x)*top;if(mac>0.)g=mix(g,texture(plan,vMac),mac);
  float cd=length(cameraPosition-vW);vec4 g2=vec4(.5);if(side*wall>0.&&cd<22.){g2=texture(plan,vUv*1.37+vR.xy*3.);float nr=(1.-smoothstep(9.,22.,cd))*wall;g.a=mix(g.a,g.a*(.30+1.05*g2.a),nr);g.xyz=mix(g.xyz,g2.xyz,nr*step(.5,fract(g.z*7.)));}
  float da,db;float ma=mk(prA,vW,mA,da),mb=mk(prB,vW,mB,db),mt=max(ma,mb);
  float q=0.;{vec2 f=gl_FragCoord.xy/vp*vec2(1280.,720.);f.y=720.-f.y;for(int i=0;i<4;i++)if(Qa[i]>.001){float e=bx(f-Q[i].xy,Q[i].zw);q=max(q,(1.-smoothstep(-6.,54.,e+(vR.x-.5)*34.*top))*Qa[i]);}}
  vec2 c2=g.xy*2.-1.;float co=length(c2),an=.5*atan(c2.y,c2.x+1e-5),d=mix(1.02,1.42,g.z),amp=g.a*smoothstep(0.,.35,co);
  float gw=grain;an=mix(an,mix(0.,1.5708,step(.5,mt)),gw);d=mix(d,1.5,gw);
  float fl=.5+.5*sin((mt>.5?vW.x:vW.z)*62.);float fr=fwidth(vW.x*62.);amp=mix(amp,mix(.75,.55+.45*fl,clamp(1.6-fr*.6,0.,1.)),gw);
  vec3 t=cos(an)*tu+sin(an)*tv,b=cross(n,t);
  vec3 col=vec3(0.),r=reflect(-V,n);float fres=pow(1.-max(dot(n,V),0.),5.);
  float refl=mix(.34,1.,fres)*mix(1.,.55+.45*g.a,.7);
  col+=env(r)*refl*mirr;
  float amt=amp*rain;
  float lt=mt;amt*=mix(outer,2.1,lt);
  for(int i=0;i<3;i++)if(L[i].w>.001){float nl=max(dot(n,L[i].xyz),0.);if(nl*amt>0.)col+=grate(L[i].xyz+V,t,b,d,rough)*amt*L[i].w*smoothstep(0.,.25,nl);}
  // a company's chip keeps the company's colour
  if(tA.w*top>0.){vec4 tc=vC.x<0.?tA:tB;float y=dot(col,vec3(.42,.40,.30));col=mix(col,tc.rgb*(y*1.7+y*y*.6)+y*.10,tc.w*max(mac,(1.-vS.z)*step(vS.x,.001)*.9));}
  // walls: storeys, buses, a few lit rooms
  if(side>.5){
    float fw=fwidth(vUv.y)+fwidth(vUv.x);
    vec2 cu=vUv*vec2(9.,6.);vec2 ci=floor(cu),cf=fract(cu);float h=hh(ci+vR.xy*91.);float lit=step(.978,h)*smoothstep(.16,.24,cf.x)*smoothstep(.84,.76,cf.x)*smoothstep(.3,.38,cf.y)*smoothstep(.72,.64,cf.y);
    float ln=smoothstep(.12,.03,abs(cf.y-.05));float vis=clamp(1.5-fw*4.,0.,1.);
    float ao=.10+.90*smoothstep(0.,7.,vW.y);
    col*=mix(1.,ao,wall);float near=smoothstep(4.,13.,cd);
    col+=wall*vis*(lit*mix(AM,TE,step(.72,vR.z))*1.5*near+ln*mix(.012,.034,near)*mix(vec3(.5,.7,1.),vec3(1.,.6,.8),vR.y))*(1.-lt);
    // each storey and each tower holds its mirror at a slightly different angle
    float pid=hh(floor(vUv*vec2(.999,.5))+vR.xy*17.),ph=vW.y*.034+vW.z*.058+abs(vW.x)*.03-(time+6.8)*.045+vR.x*.30+(pid-.5)*.16+g.z*.20+n.x*.12;
    float pan=.30+.95*g.a*g.a;vec2 bg=fract(vUv*vec2(1.,.5));float jo=smoothstep(.0,.035,bg.x)*smoothstep(1.,.965,bg.x)*smoothstep(0.,.02,bg.y)*smoothstep(1.,.98,bg.y);
    if(lt>.001){float lw=lt*wall*flash;float rows=mix(.8,.45+.55*smoothstep(.10,.2,cf.y)*smoothstep(1.,.9,cf.y),vis);
    float ang=.35+.65*pow(max(dot(n,V),0.),.7);
    col+=lw*foil(ph)*pan*jo*rows*ang*(.55+.9*pid)*mix(1.,.5,step(.88,fract(pid*13.7)))*2.45;
    col+=lw*pow(max(0.,1.-abs(fract(ph*2.)-.5)*9.),2.)*.55*pan*jo;}
    // the opposite wall comes back in the black glass
    if(refw>0.&&abs(n.x)>.5&&mR.x>.001){float xp=n.x*refw,tt=(xp-vW.x)/(r.x+1e-4);if(tt>0.){vec3 hp=vW+r*tt;hp.y+=(pid-.5)*.8;float dq;mk(prR,hp,mR,dq);float am=smoothstep(.30,.62,dq)*mR.x*step(0.,hp.y);
      if(am>.001){float p2=hp.y*.030+hp.z*.040-(time+6.8)*.045+.35;col+=wall*(1.-lt)*am*foil(p2+pid*.12)*(.10+.75*fres)*(.35+.65*g.a)*jo*mix(ao,1.,.5)*exp(-tt*.03)*2.7;}}}
    // inner rim of the letters: the wall just outside catches a little of their light
    float dd=max(da*step(.001,mA.x),db*step(.001,mB.x));if(dd>.10)col+=wall*max(1.-lt,0.)*smoothstep(.10,.5,dd)*foil(ph+.1)*.07*g.a;
  }
  // a face that was cut a moment ago is still bright
  if(side>.5&&rise+hot>.001)col+=(rise*vH*vH+hot)*foil(vW.y*.10+vR.x*.5+vC.x*.02)*(.25+.75*g.a)*.85;
  if(top>.5&&refw>0.&&mR.x>.001&&vW.y<.5&&abs(vW.x)<refw){float xp=sign(r.x)*refw,tt=(xp-vW.x)/(r.x+1e-4);if(tt>0.&&tt<60.){vec3 hp=vW+r*tt;hp.y+=(g.a-.5)*.7;float dq;mk(prR,hp,mR,dq);float am=smoothstep(.30,.62,dq)*mR.x;
    if(am>.001)col+=wall*am*foil(hp.y*.034+hp.z*.058-(time+6.8)*.045+.35)*(.25+.75*fres)*(.4+.6*g.a)*1.5;}}
  if(top>.5){
    if(lt*gw>.001)col+=lt*gw*foil(vW.x*.021+vW.z*.034-time*.05+(vR.x-.5)*.10)*(.34+.62*fl)*.95;
    if(lt*(1.-wall)*(1.-gw)>.001)col+=lt*(1.-wall)*(1.-gw)*foil(vC.x*.013+vC.z*.021-time*.16+(vR.x-.5)*.22+g.z*.12)*(.12+1.25*g.a)*(.55+.9*vR.y)*1.25;
    vec2 e=min(vUv,1.-vUv);float ed=1.-smoothstep(.0,.035+fwidth(vUv.x)*.8,min(e.x,e.y));
    col+=edge*ed*vG*2.2;
    // the white cut runs over the plate
    if(cut.z>0.){vec2 lot=abs(fract(vW.xz/3.+.5)-.5)*3.;float w=.05+fwidth(vW.x)*.9;float f1=cut.x-(vW.z+38.),f2=cut.y-(vW.x+38.);
      float k1=smoothstep(w,w*.2,lot.x)*step(0.,f1)*(exp(-f1*.12)*5.+.5),k2=smoothstep(w,w*.2,lot.y)*step(0.,f2)*(exp(-f2*.12)*5.+.5);col+=cut.z*(k1+k2)*vec3(1.,.97,.92);}
  }
  // heat: the die itself glows
  if(vS.y>0.){float k=vS.y;float hz=.75+.25*sin(vR.x*40.+time*2.);col+=mix(RO*vec3(.9,.45,.35),AM*1.1,k*k*.85)*k*k*2.2*hz*mix(.92+.08*g.a,.35+.65*g.a,top)*(side>.5?.55+.45*smoothstep(0.,1.6,vUv.y):1.);}
  if(vS.x>0.){float sg=.16;if(side>.5&&wall>0.){vec2 cu=vUv*vec2(4.,2.6),cf=fract(cu);float h=hh(floor(cu)+vR.xy*53.),wv2=clamp(1.4-(fwidth(cu.x)+fwidth(cu.y))*1.1,0.,1.);float wn=step(.30,h)*smoothstep(.10,.2,cf.x)*smoothstep(.9,.8,cf.x)*smoothstep(.22,.32,cf.y)*smoothstep(.86,.76,cf.y)*(.45+.9*fract(h*17.));sg=mix(.34,wn,wv2)*.95+.03;}
    col+=vG*(top>.5?mix(.5+.8*g.a,.10+1.5*g.a*g.a,edge):sg)*1.3;}
  if(deep>0.)col*=mix(1.,.05+.95*smoothstep(-9.5,-.3,vW.y),deep);
  // one lamp over the ring
  if(spot.w>0.){vec3 lp=spot.xyz-vW;float ld=length(lp);lp/=ld;float cone=smoothstep(.62,.90,dot(lp,normalize(spot.xyz)));float nl=max(dot(n,lp),0.);
    float sh=max(slab(vW-vec3(-chip.x,0.,0.),lp,chip),slab(vW-vec3(chip.x,0.,0.),lp,chip));
    vec3 H=normalize(lp+V);col+=spot.w*cone*nl*(1.-sh*.96)*(vec3(.105,.097,.085)*(.6+.4*g.a)+pow(max(dot(n,H),0.),40.)*.35+grate(lp+V,t,b,d,.8)*amp*.55)*150./(ld*ld);}
  col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(.92,.95,1.05)+vec3(.012,.013,.017)*top*(.5+g.a),vS.z);
  if(vS.w>0.)col*=1.-.86*vS.w;
  col*=1.-q*.93;
  float dist=length(cameraPosition-vW);col=mix(fogC,col,exp(-dist*fog));
  o=vec4(min(col,vec3(9.)),1.);
}`;

export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .05, 400); this.cam.matrixAutoUpdate = false;
    const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    const g = new THREE.InstancedBufferGeometry(), ix = [...box.index.array]; g.setIndex([...ix.slice(0, 18), ...ix.slice(24), ...ix.slice(18, 24)]); /* the undersides come last, so they can be left out */ g.setAttribute('position', box.attributes.position); g.setAttribute('normal', box.attributes.normal);
    const id = new Float32Array(N); for (let i = 0; i < N; i++) id[i] = i; g.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1)); g.instanceCount = N;
    const v4 = (a = 0, b = 0, c = 0, d = 0) => new THREE.Vector4(a, b, c, d), U = this.u = {};
    Object.entries({ A: null, B: null, P: 0, spread: .6, flip: 0, bud: new THREE.Vector2(), jit: 0, fy: 0, macS: new THREE.Vector2(1, 1), refw: 0, rise: 0, deep: 0, time: 0, wv: v4(), arc: v4(), grp: [v4(), v4(), v4(), v4(), v4(), v4()], gh: 0, dg: 0, hot: 0, flash: 1, tA: v4(), tB: v4(), txt: null, prA: new THREE.Matrix4(), prB: new THREE.Matrix4(), prR: new THREE.Matrix4(), mR: v4(), mA: v4(), mB: v4(), tiltTxt: 0,
      plan: floorplan(512, 7, 26), L: [v4(0, 1, 0, 1), v4(0, 1, 0, 0), v4(0, 1, 0, 0)], rough: .4, rain: 1, wall: 0, macro: 0, fog: 0, mirr: 1, outer: 1, edge: 0, grain: 0, fogC: new THREE.Vector3(), cut: v4(), Q: [v4(), v4(), v4(), v4()], Qa: v4(), vp: new THREE.Vector2(1280, 720), spot: v4(), chip: new THREE.Vector3(), heatW: v4(), strip: 0 }).forEach(([k, v]) => { U[k] = { value: v }; });
    const mat = this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: VERT_POSE + VS, fragmentShader: FS });
    const mir = this.mir = mat.clone(); mir.side = THREE.BackSide; mir.uniforms = { ...U, flip: { value: 1 } }; mir.defines = { MIRROR: 1 }; mat.depthFunc = mir.depthFunc = THREE.LessEqualDepth;
    // depth first with an empty shader: every pixel is lit only once
    const first = (m, src) => { const k = m.clone(); k.side = m.side; k.uniforms = m.uniforms; k.fragmentShader = src; k.colorWrite = false; return k; };
    const pre = first(mat, 'precision highp float;out vec4 o;void main(){o=vec4(0.);}'), preM = first(mir, 'precision highp float;in vec3 vW;uniform float fy;out vec4 o;void main(){if(vW.y>fy)discard;o=vec4(0.);}');
    this.geo = g; this.dies = new THREE.Mesh(g, mat); this.dies.frustumCulled = false; this.scene.add(this.dies);
    this.twin = new THREE.Mesh(g, mir); this.twin.frustumCulled = false; this.twin.renderOrder = -2; this.scene.add(this.twin);
    const d1 = new THREE.Mesh(g, pre), d2 = new THREE.Mesh(g, preM); d1.frustumCulled = d2.frustumCulled = false; d1.renderOrder = -4; /* the real dies lay their depth first, so their mirror image is only lit where it can be seen */ d2.renderOrder = -3; this.scene.add(d1); this.twin.add(d2);
    // black mirror water under everything that stands
    this.fu = { a: { value: 0 }, tint: { value: new THREE.Vector3(.004, .004, .008) }, time: U.time, k: { value: .8 }, spot: U.spot, fy: U.fy };
    const fm = new THREE.ShaderMaterial({ uniforms: this.fu, transparent: true, depthWrite: true, vertexShader: 'varying vec3 w;uniform float fy;void main(){w=position+vec3(0.,fy,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform vec3 tint;uniform float a,k;void main(){vec3 v=normalize(cameraPosition-w);float f=mix(k,.38,pow(1.-abs(v.y),3.));float ds=length(cameraPosition-w);gl_FragColor=vec4(tint*exp(-ds*ds*.0006),mix(1.,f,a));}` });
    const fg = new THREE.PlaneGeometry(600, 600); fg.rotateX(-Math.PI / 2); this.floor = new THREE.Mesh(fg, fm); this.floor.renderOrder = -1; this.floor.frustumCulled = false; this.scene.add(this.floor);
    // the rim of the wafer
    const pr = [[38.62, .02], [38.95, .06], [39.12, 0], [39.02, -.2], [38.7, -.3], [30, -.3]].map(p => new THREE.Vector2(p[0], p[1])); const lg = new THREE.LatheGeometry(pr, 360);
    this.ru = { time: U.time, a: { value: 0 }, sw: { value: 0 }, arcW: { value: 1 } };
    this.rim = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: this.ru, side: THREE.DoubleSide, vertexShader: 'varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 w,n;uniform float time,a,sw,arcW;${COMMON}void main(){float g=atan(w.x,w.z);vec3 v=normalize(cameraPosition-w);float d=abs(mod(g-sw+3.14159,6.28318)-3.14159);float k=exp(-pow(d/arcW,2.));vec3 c=foil(g*1.1+v.y*.8+sw*.5)*1.9+vec3(.9)*exp(-pow(d/(arcW*.22),2.));float l=length(w.xz),e=smoothstep(38.86,38.95,l)+.10*smoothstep(38.6,38.8,l);gl_FragColor=vec4(c*k*a*e*3.,1.);}` })); this.rim.frustumCulled = false; this.scene.add(this.rim);
    this.bloom = new Bloom(THREE, r, { samples: 4, levels: 6, uniforms: 'uniform float ex,vig,fade;uniform vec2 px;uniform vec3 lift;' + GLSL.dither + GLSL.aces, values: { ex: { value: 1 }, vig: { value: .35 }, fade: { value: 1 }, px: { value: new THREE.Vector2() }, lift: { value: new THREE.Vector3(.0030, .0030, .0056) } },
      finish: `vec3 finish(vec3 c,vec2 uv){vec2 q=uv-.5;c*=ex*(1.-vig*dot(q,q)*2.2);c=(c+lift)*fade+lift*(1.-fade);c=toSrgb(aces(c));vec2 f=gl_FragCoord.xy;float n=fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715))));float m=fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453);return c+(n+m-1.)*(1.4/255.);}` });
    this.o = this.bloom.out.mat.uniforms;
  }
  size(S) { const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.bloom.resize(w, h); this.u.vp.value.set(w, h); }
  /** cam: { x,y,z (what we look at), d, az, el, roll, fov } in degrees; el < 0 looks up from below */
  static matrix(c, cam) {
    const D = Math.PI / 180, a = c.az * D, e = c.el * D, se = Math.sin(e), ce = Math.cos(e), sa = Math.sin(a), ca = Math.cos(a);
    const z = new THREE.Vector3(ce * sa, se, ce * ca), y = new THREE.Vector3(-se * sa, ce, -se * ca), x = new THREE.Vector3().crossVectors(y, z);
    const ro = (c.roll || 0) * D, cr = Math.cos(ro), sr = Math.sin(ro), X = x.clone().multiplyScalar(cr).addScaledVector(y, sr), Y = y.clone().multiplyScalar(cr).addScaledVector(x, -sr);
    cam.fov = c.fov; cam.updateProjectionMatrix(); cam.matrix.makeBasis(X, Y, z).setPosition(c.x + z.x * c.d, c.y + z.y * c.d, c.z + z.z * c.d); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert(); return cam;
  }
  static projector(c) { const k = World.matrix(c, Object.assign(new THREE.PerspectiveCamera(40, 16 / 9, .05, 400), { matrixAutoUpdate: false })); return new THREE.Matrix4().multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); }
  render(bl) {
    const r = this.r; r.setRenderTarget(this.bloom.input); r.setClearColor(0x000000, 1); r.clear(); r.render(this.scene, this.cam); this.bloom.render(null, bl);
  }
}
