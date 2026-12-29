/* world.js : the press. One kind of block (a bar that can be bent until it is a ring or a disc), one light, one sheet of paper.
 * All shadows are true projections from the light onto the sheet, printed as a halftone. */
import * as THREE from 'three';
import { atlas, COLS, TILE } from './letters.js';
import { bubbleField, FW, FH } from './bubbles.js';
export const N = 150, NF = 14, K = 16, D0 = 1444;
export const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
export const C = { paper: hex('#F8F5EE'), ink: hex('#121212'), red: hex('#E5251B'), blue: hex('#0B3FAE'), yel: hex('#FFB912') };
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

function barGeometry(seg) {
  const pos = [], face = [], idx = []; let n = 0;
  const strip = (f, a, b) => { for (let i = 0; i <= seg; i++) { const u = i / seg - .5; pos.push(u, a[0], a[1], u, b[0], b[1]); face.push(f, f); if (i < seg) { const k = n + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } n += (seg + 1) * 2; };
  strip(0, [-.5, 1], [.5, 1]); strip(1, [.5, 1], [.5, 0]); strip(2, [-.5, 0], [-.5, 1]); strip(5, [.5, 0], [-.5, 0]);
  for (const [f, u] of [[3, .5], [4, -.5]]) { pos.push(u, -.5, 0, u, .5, 0, u, -.5, 1, u, .5, 1); face.push(f, f, f, f); idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('face', new THREE.Float32BufferAttribute(face, 1)); g.setIndex(idx); return g;
}
function withInstances(base, data, count) {
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.face = base.attributes.face;
  const ib = new THREE.InstancedInterleavedBuffer(data, K, 1); ib.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < 4; i++) g.setAttribute('i' + i, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)); g.instanceCount = count; g.userData.ib = ib; return g;
}
/** paper fibres, ink clouds, specks and white noise in one tile */
function grain() {
  const n = 256, d = new Uint8Array(n * n * 4); let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const field = (cell) => { const m = n / cell, g = Array.from({ length: m * m }, r), f = (x, y) => g[((y + m) % m) * m + ((x + m) % m)]; return (x, y) => { const a = x / cell, b = y / cell, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (f(i, j) * (1 - p) + f(i + 1, j) * p) * (1 - q) + (f(i, j + 1) * (1 - p) + f(i + 1, j + 1) * p) * q; }; };
  const a = field(64), b = field(16), c = field(4), e = field(2), fib = new Float32Array(n * n);
  for (let k = 0; k < 900; k++) { let x = r() * n, y = r() * n, h = r() * 6.28; const l = 8 + r() * 26, w = (r() - .5) * .16; const v = r() > .5 ? 1 : -1; for (let t = 0; t < l; t++) { fib[((y | 0) & 255) * n + ((x | 0) & 255)] += v * .5; h += w; x += Math.cos(h); y += Math.sin(h); } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, q = c(x, y); d[i] = 128 + 60 * Math.max(-1, Math.min(1, fib[y * n + x])) + 40 * (q - .5); d[i + 1] = 255 * (a(x, y) * .5 + b(x, y) * .3 + q * .2); d[i + 2] = 255 * (q * .45 + e(x, y) * .55); d[i + 3] = r() * 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const BEND = `
uniform vec3 uL;
in vec4 i0,i1,i2,i3; in float face;
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void block(out vec3 P,out vec3 Nn,out vec2 loc){
  float L=i1.z,W=i1.w,H=i2.x,b=i2.y,sh=i2.z,u=position.x,v=position.y; vec2 q,tan_,nor;
  if(abs(b)<.002){q=vec2(u*L,v*W+sh*u*L);tan_=vec2(1.,0.);nor=normalize(vec2(-sh,1.));}
  else{float R=L/b,a=u*b,m=R*(1.-sin(b*.5)/(b*.5));q=vec2(R*sin(a),R*(1.-cos(a))-m);tan_=vec2(cos(a),sin(a));nor=vec2(-sin(a),cos(a));q+=nor*v*W;}
  vec3 p=vec3(q,(position.z-.5)*H-((face>.5&&face<4.5&&position.z>.5)?min(1.,H*.2):0.));
  Nn=face<.5?vec3(0.,0.,1.):face<1.5?vec3(nor,0.):face<2.5?vec3(-nor,0.):face<3.5?vec3(tan_,0.):face<4.5?vec3(-tan_,0.):vec3(0.,0.,-1.);
  mat3 M=rotZ(i0.w)*rotY(i1.y)*rotX(i1.x); P=M*p+vec3(i0.xyz)+vec3(0.,0.,H*.5); Nn=M*Nn; loc=(M*vec3(q,0.)).xy;
}`;
const TONE = `
uniform sampler2D uG; uniform float uPx;
float screenDots(vec2 p,float pitch){p=mat2(.7071,.7071,-.7071,.7071)*p*6.28318/pitch;return .5+.25*(cos(p.x)+cos(p.y));}
float tone(vec2 p,float pitch,float k){float v=screenDots(p,pitch);float w=max(fwidth(v),.001)*.9;return smoothstep(1.-k-w,1.-k+w,v);}
`;
export const LAYERS = 6;
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.sortObjects = true;
    this.cam = new THREE.PerspectiveCamera(28, 16 / 9, 10, 12000); this.scene = new THREE.Scene();
    const G = grain(), u = this.u = {
      uL: { value: new THREE.Vector3(300, 600, 900) }, uG: { value: G }, uPx: { value: 1 }, uTime: { value: 0 }, uShadow: { value: V3(C.blue) }, uShK: { value: 1 }, uShLen: { value: 420 },
      uInk: { value: V3(C.ink) }, uPaper: { value: V3(C.paper) }, uYel: { value: V3(C.yel) }, uRed: { value: V3(C.red) }, uBlue: { value: V3(C.blue) },
      uBase: { value: V3(C.paper) }, uLa: { value: Array.from({ length: LAYERS }, () => new THREE.Vector4()) }, uLb: { value: Array.from({ length: LAYERS }, () => new THREE.Vector4(0, 0, 0, 0)) },
      uGlow: { value: new THREE.Vector4(0, 0, 1, 0) }, uGlowC: { value: V3(C.yel) }, uShock: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uShockC: { value: V3(C.ink) },
      uAt: { value: null }, uWS: { value: 10 }, uWO: { value: new THREE.Vector4() }, uRev: { value: new THREE.Vector4(0, 0, 1e4, 0) }, uM0: { value: new THREE.Vector4() }, uM1: { value: new THREE.Vector4() }, uM2: { value: new THREE.Vector4() }, uMix: { value: new THREE.Vector4() }, uSel: { value: new THREE.Vector4(-1, -1, -1, 0) }, uWave: { value: new THREE.Vector4() },
      uBf: { value: null }, uBi: { value: null }, uSheet: { value: V3(C.blue) }, uHo: { value: new THREE.Vector4(1, 0, -1, 0) }, uFl: { value: new THREE.Vector4() }, uFlC: { value: V3(C.red) }, uPt: { value: new THREE.Vector4() },
      uClr: { value: new THREE.Vector4() }, uClrA: { value: 0 }, uFin: { value: new THREE.Vector4(0, 0, 300, 0) }, uField: { value: 0 }
    };
    const at = atlas(), tx = new THREE.DataTexture(at.data, at.w, at.h, THREE.RedFormat); tx.minFilter = THREE.LinearMipmapLinearFilter; tx.magFilter = THREE.LinearFilter; tx.generateMipmaps = true; tx.unpackAlignment = 1; tx.needsUpdate = true; u.uAt.value = tx;
    const bf = bubbleField(THREE.DataUtils.toHalfFloat), t1 = new THREE.DataTexture(bf.f, bf.w, bf.h, THREE.RGFormat, THREE.HalfFloatType), t2 = new THREE.DataTexture(bf.id, bf.w, bf.h, THREE.RedFormat); t1.minFilter = t1.magFilter = THREE.LinearFilter; t1.needsUpdate = true; t2.unpackAlignment = 1; t2.needsUpdate = true; u.uBf.value = t1; u.uBi.value = t2;
    const mk = (vs, fs, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: vs, fragmentShader: 'out vec4 O;\n' + fs, side: THREE.DoubleSide, ...o });
    /* ----- paper ----- */
    const plane = new THREE.PlaneGeometry(1, 1);
    this.paper = new THREE.Mesh(plane, mk(`out vec2 p;void main(){p=position.xy*9000.;gl_Position=projectionMatrix*viewMatrix*vec4(p,0.,1.);}`, `
      in vec2 p; uniform vec3 uBase,uGlowC,uShockC; uniform vec4 uLa[${LAYERS}],uLb[${LAYERS}],uGlow,uShock[2],uFin,uClr; uniform float uField,uClrA; uniform float uTime;
      ${TONE}
      void main(){
        vec4 g=texture(uG,p/256.),g2=texture(uG,p/1100.); vec3 c=uBase; float e=(g.b-.5)*3.;
        for(int i=0;i<${LAYERS};i++){ vec4 a=uLa[i],b=uLb[i]; int ty=int(floor(b.w+.5)); if(ty==0)continue; vec2 q=p-a.xy; float d;
          if(ty==1)d=a.z-length(q);
          else if(ty==2){float ang=atan(q.y,q.x),h=mod(ang-a.w,3.14159265),s=a.z-a.w; d=min(h,s-h); d*=max(length(q),1.); if(h>s)d=-min(h-s,3.14159265-h)*length(q);}
          else if(ty==3)d=dot(q,vec2(cos(a.z),sin(a.z)))+a.w;
          else if(ty==4)d=a.z-abs(q.x);
          else if(ty==5)d=min(a.z-q.x,-q.y); else d=a.z-abs(q.y);
          float w=max(fwidth(d),.6); c=mix(c,b.rgb,smoothstep(-w,w,d+e));
        }
        if(uGlow.w>.001){float l=length(p-uGlow.xy); float k=uGlow.w*pow(clamp(1.-(l-uGlow.z*.35)/uGlow.z,0.,1.),1.35)*smoothstep(153.,205.,l); if(uClrA>.001){vec2 b=max(abs(p-uClr.xy)-uClr.zw,0.); k*=1.-uClrA*(1.-smoothstep(4.,150.,length(b)));} c=mix(c,uGlowC,tone(p,11.,k*.96));}
        for(int i=0;i<2;i++){vec4 s=uShock[i]; if(s.w>.001){float l=length(p-s.xy)-s.z; float k=s.w*exp(-l*l/9000.)*step(l,130.); c=mix(c,uShockC,tone(p,13.,k*.9));}}
        if(uField>.001){ // the 64 shapes of six dots, felt only under the finger
          vec2 cs=vec2(80.,150.),q=p+vec2(640.,300.),ce=floor(q/cs),f=q-(ce+.5)*cs; float id=mod(ce.x+16.*(3.-ce.y),64.);
          if(ce.y>=0.&&ce.y<4.&&ce.x>=0.&&ce.x<16.){ vec2 g3=vec2(f.x<0.?0.:1.,f.y>19.?0.:f.y>-19.?1.:2.); vec2 o=vec2(f.x<0.?-19.:19.,(1.-g3.y)*38.); float bit=mod(floor(id/exp2(g3.x*3.+g3.y)),2.); float r=length(f-o);
            vec2 at=(ce+.5)*cs-vec2(640.,300.)+o; float off=max(step(-48.,at.x)*step(at.x,560.)*step(.5,step(104.,at.y)+step(at.y,-160.)),step(44.,at.x)*step(at.x,336.)*step(-176.,at.y)*step(at.y,112.)); // no dots under the words, none around the letter
            float fin=exp(-dot(p-uFin.xy,p-uFin.xy)/(uFin.z*uFin.z)); vec2 ld=normalize(uFin.xy-p+.01); float dome=clamp(dot((f-o)/12.,ld)*.6+.45,0.,1.);
            if(off<.5&&r<mix(4.5,12.,bit)) c=mix(c,mix(uGlowC,vec3(1.,.97,.9),.4),tone(p,5.5,fin*(bit>.5?dome:.2)*uField*(1.-off))); }
        }
        c*=1.+(g.r-.5)*.045+(g2.g-.5)*.05; c+=(g.a-.5)*.012; O=vec4(c,1.);
      }`, { depthTest: false, depthWrite: false }));
    /* ----- wall of 11,172 ----- */
    this.wall = new THREE.Mesh(plane, mk(`uniform float uWS;uniform vec4 uWO;out vec2 p;const float A=.919;void main(){vec2 c=position.xy+.5;p=vec2(c.x*147.,(1.-c.y)*76.);vec2 w=uWO.xy+vec2((p.x-uWO.z)*A,-(p.y-uWO.w))*uWS;gl_Position=projectionMatrix*viewMatrix*vec4(w,0.,1.);}`, `
      in vec2 p; uniform sampler2D uAt; uniform float uWS,uTime; uniform vec4 uWO,uRev,uM0,uM1,uM2,uMix,uSel,uWave; uniform vec3 uInk,uPaper,uYel,uRed,uBlue;
      ${TONE}
      float h1(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float tile(float id,vec2 q,vec2 dx,vec2 dy){ if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -1.; vec2 o=vec2(mod(id,${COLS}.),floor(id/${COLS}.)); vec2 s=vec2(${COLS}.,14.); return textureGrad(uAt,(o+clamp(q,.012,.988))/s,dx/s,dy/s).r*2.-1.; }
      void main(){
        vec2 cell=floor(p),f=fract(p); float mag=1.; vec2 sc=vec2(uSel.y*7.+mod(uSel.z,7.),uSel.x*4.+floor(uSel.z/7.))+.5,dq=abs(p-sc); float ms=mix(1.,3.6,smoothstep(.45,1.,uSel.w)); bool lens=uSel.w>.45&&max(dq.x,dq.y)<ms*.5; if(lens){cell=floor(sc);f=(p-sc)/ms+.5;mag=ms;}
        if(cell.x<0.||cell.y<0.||cell.x>146.||cell.y>75.)discard;
        float jung=floor(cell.x/7.),cho=floor(cell.y/4.),jong=mod(cell.x,7.)+7.*mod(cell.y,4.);
        float t=(jung<7.5||jung>19.5)?0.:(jung==8.||jung==12.||jung==13.||jung==17.||jung==18.)?1.:2., fin=step(.5,jong);
        float rnd=h1(cell),rn2=h1(cell+71.);
        vec2 wc=uWO.xy+vec2((cell.x+.5-uWO.z)*.919,-(cell.y+.5-uWO.w))*uWS;            // middle of the cell on the sheet
        // cells arrive around the first one
        vec2 dc=(cell+.5-uRev.xy)*vec2(.919,1.); float ap=clamp((uRev.z-length(dc)-rnd*uRev.w)/(1.5+uRev.w*.4),0.,1.); ap=ap>=1.?1.:1.-pow(1.-ap,3.)*cos(ap*5.);
        ap*=1.-smoothstep(0.,1.,clamp(uMix.z*1.7-rnd*.45-.25*(1.-abs(wc.x)/640.),0.,1.)); if(ap<=.02)discard;
        vec2 q=(f-.5)*vec2(.919,-1.)/ap; vec2 em=q/.80+.5; em=em/1.2+.1/1.2;             // glyph box -> tile
        vec2 dx=dFdx(p)*vec2(.919,-1.)/(.96*mag),dy=dFdy(p)*vec2(.919,-1.)/(.96*mag);
        float px=max(length(dx),length(dy)); float aa=clamp(px*1.2/.16*1.2,.04,3.);
        float a0=19.*(t*2.+fin)+cho,a1=114.+21.*fin+jung,a2=155.+jong;
        float d0=tile(a0,em,dx,dy),d1=tile(a1,em,dx,dy),d2=fin>.5?tile(a2,em,dx,dy):-1.;
        float c0=smoothstep(-aa*.5,aa*.5,d0),c1=smoothstep(-aa*.5,aa*.5,d1),c2=smoothstep(-aa*.5,aa*.5,d2);
        float near=smoothstep(14.,46.,uWS*uPx);
        // mosaic: the whole wall draws one giant letter
        vec2 m=wc-uM0.xy; float ring=step(abs(length(m)-uM0.z),uM0.w); vec2 b1=abs(wc-uM1.xy)-uM1.zw,b2=abs(wc-uM2.xy)-uM2.zw; float v1=step(max(b1.x,b1.y),0.),v2=step(max(b2.x,b2.y),0.);
        float wv=dot(wc,normalize(vec2(1.,-.55))); float on=smoothstep(0.,60.,uWave.x-wv-rnd*90.);
        float front=exp(-pow((uWave.x-wv-rnd*60.)/70.,2.))*uWave.z;
        vec3 bg=uPaper,i0=uInk,i1=uRed,i2=uBlue; 
        float acc=step(rn2,uMix.y); if(acc>.5){ float w=fract(rnd*7.3); bg=w<.34?uRed:w<.67?uBlue:uYel; i0=i1=i2=w<.67?uPaper:uInk; }
        if(front>.35){ bg=uYel;i0=i1=i2=uInk; }
        if(cell.x==floor(uRev.x)&&cell.y==floor(uRev.y)&&uWave.w>.5){bg=uRed;i0=i1=i2=uPaper;acc=1.;}
        float pic=on*uWave.y; float gw=mix(1.,mix(.38,1.,near),max(acc*.6,pic*step(.5,ring+v1+v2))); if(pic>.5){ if(ring>.5){bg=uRed;i0=i1=i2=uPaper;} else if(v1>.5){bg=uInk;i0=i1=i2=uPaper;} else if(v2>.5){bg=uBlue;i0=i1=i2=uPaper;} else {bg=uYel;i0=i1=i2=uInk;} acc=0.; }
        // chosen row band, column band and cell
        if(uSel.w>.001){ float inR=step(abs(cell.y-(uSel.x*4.+1.5)),2.),inC=step(abs(cell.x-(uSel.y*7.+3.)),3.5); float me=step(abs(cell.x-(uSel.y*7.+mod(uSel.z,7.))),.4)*step(abs(cell.y-(uSel.x*4.+floor(uSel.z/7.))),.4);
          vec3 b=bg; if(inR+inC>1.5){b=uYel;} else if(inR>.5)b=uInk; else if(inC>.5)b=uRed; if(me>.5)b=uBlue; if(inR+inC>.5){ bg=mix(bg,b,step(rnd,uSel.w)); vec3 ii=(inR+inC>1.5&&me<.5)?uInk:uPaper; i0=i1=i2=mix(i0,ii,step(rnd,uSel.w)); } }
        if(lens)gw=1.;
        vec4 g=texture(uG,p*uWS/256.);
        vec3 c=bg;
        if(near>.01){ vec2 so=vec2(-.055,.075); vec2 e2=em+so; float s=max(max(tile(a0,e2,dx,dy),tile(a1,e2,dx,dy)),fin>.5?tile(a2,e2,dx,dy):-1.); vec2 e3=em+so*.5; s=max(s,max(max(tile(a0,e3,dx,dy),tile(a1,e3,dx,dy)),fin>.5?tile(a2,e3,dx,dy):-1.)); c=mix(c,mix(uBlue,uInk,acc*.7),smoothstep(-aa*.5,aa*.5,s)*near*tone(p*uWS*.919,6.5,.62)); }
        c=mix(c,i0,c0*gw); c=mix(c,i1,c1*gw); c=mix(c,i2,c2*gw);
        float ed=min(min(f.x,1.-f.x)*.919,min(f.y,1.-f.y)); c=mix(c,uInk,.16*near*(1.-smoothstep(0.,max(px*1.3,.004),ed)));
        if(lens&&max(abs(f.x-.5),abs(f.y-.5))>.44)c=uPaper;
        c*=1.+(g.r-.5)*.05; 
        float al=uMix.w; if(uMix.z>.12&&pic>.5&&ring+v1+v2>.5)al=0.;
        vec2 cq=abs(q*ap)-vec2(.4595,.5)*ap; if(max(cq.x,cq.y)>0.)discard;
        if(al<.5)discard; O=vec4(c,1.);
      }`, { depthTest: false, depthWrite: false }));
    /* ----- a sheet with speech bubbles cut out of it ----- */
    this.sheet = new THREE.Mesh(plane, mk(`out vec2 p;void main(){p=position.xy*vec2(6000.,4000.);gl_Position=projectionMatrix*viewMatrix*vec4(p,0.,1.);}`, `
      in vec2 p; uniform sampler2D uBf,uBi; uniform vec3 uSheet,uPaper,uInk,uRed,uFlC,uL; uniform vec4 uHo,uFl,uPt; uniform float uTime;
      ${TONE}
      float fd(vec2 q){ vec2 t=(q+vec2(${FW}.,${FH}.)*.5)/vec2(${FW}.,${FH}.); if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)return -60.; vec2 s=texture(uBf,t).rg; float u=clamp(uHo.x*1.35-(1.-s.g/206.)*.35,0.,1.); return s.r-(1.-u)*(s.g+30.); }
      void main(){
        vec4 g=texture(uG,p/256.); if(uHo.w>.5&&uHo.y-abs(p.y-uHo.z)+(g.b-.5)*5.<0.)discard; float d=fd(p),w=max(fwidth(d),.5); vec3 c=uSheet*(1.+(g.g-.5)*.12+(g.r-.5)*.05); c=mix(c,uPaper,smoothstep(.80,.87,g.b)*.28);
        c=mix(c,uSheet*.55,(1.-smoothstep(0.,3.,-d))*step(d,0.)*.8);
        if(d>-w){ vec3 h=vec3(0.); const float DP=78.; vec2 v=(p-cameraPosition.xy)/cameraPosition.z*DP; float hit=1.; for(int i=1;i<=6;i++){float s=float(i)/6.; if(fd(p+v*s)<0.){hit=s-.08;break;}}
          if(hit<1.){ h=mix(uSheet*.62,uInk,.25+.55*tone(gl_FragCoord.xy/uPx,4.4,.25+.5*hit)); }
          else { vec2 q=p+v; vec3 fl=uPaper; if(uFl.z>0.){float e=uFl.z-dot(q-uFl.xy,vec2(-.34,.94))+(g.b-.5)*3.; fl=mix(fl,uFlC,smoothstep(-1.,1.,e));}
            fl*=1.+(g.r-.5)*.05; vec2 l=normalize(uL.xy-q)*DP*.62; float sh=1e3; for(int i=1;i<=6;i++){float s=float(i)/6.; sh=min(sh,fd(q+l*s));} float k=smoothstep(3.,-14.,sh);
            fl=mix(fl,uSheet*.8,tone(p,6.6,k*.86));
            if(uPt.w>.001){ float id=floor(texture(uBi,(q+vec2(${FW}.,${FH}.)*.5)/vec2(${FW}.,${FH}.)).r*255.+.5); if(abs(id-uPt.z)<.5){ float r=length(q-uPt.xy); float a=.5+.5*sin(r*.17-uTime*8.); fl=mix(fl,uRed,tone(p,6.6,a*uPt.w*exp(-r/120.)*.9)); } }
            h=fl; }
          c=mix(c,h,smoothstep(-w,w*.4,d)); }
        O=vec4(c,1.);
      }`, { depthTest: false, depthWrite: false }));
    /* ----- blocks ----- */
    this.data = new Float32Array(N * K); this.flat = new Float32Array(NF * K); this.mult = new Float32Array(NF * K);
    const bar = barGeometry(72), vs = BEND + `
      out vec3 vC,vN,vP; out vec2 vLoc; out vec3 vF; flat out vec4 vS; out float vY;
      void main(){vec3 P,n;vec2 loc;block(P,n,loc);vC=i3.rgb;vN=n;vP=P;vLoc=loc;vF=vec3(position.x*i1.z,position.y*i1.w,face);vS=vec4(i1.z,i1.w,i2.x,floor(i2.w+.5));vY=position.z*i2.x;if(i1.z<=.01||i1.w<=.01||(i2.x<.02&&face>.5)){gl_Position=vec4(0.,0.,-2.,1.);return;}gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`;
    const INKF = `
      in vec3 vC,vN,vP; in vec2 vLoc; in vec3 vF; flat in vec4 vS; in float vY; uniform vec3 uInk,uPaper,uYel,uBlue,uRed,uL; uniform vec4 uFin; uniform float uTime;
      ${TONE}
      vec3 ink(out float side){
        vec4 g=texture(uG,vLoc/256.+vS.xy*.0131); vec3 c=vC; side=0.; float face=vF.z;
        vec3 l=normalize(uL-vP); float nl=dot(normalize(vN),l);
        if(face<.5||face>4.5){
          float lum=dot(c,vec3(.3,.59,.11));
          if(vS.w>.5&&vS.w<1.5){ float R=vS.x/3.14159; float k=clamp(.56-vLoc.y/(R*2.)*1.05,0.,1.); c=mix(c,uRed,tone(vLoc,9.,k*.92)); }
          float sp=smoothstep(.79,.86,g.b)*.55+smoothstep(.55,.9,g.g)*.05; c=mix(c,mix(uPaper,c,.35),sp*(1.-lum*.75));
          c*=1.+(g.g-.5)*.10; c+=(g.r-.5)*.03;
          if(vS.w>1.5){ float R=vS.x/3.14159; vec2 dl=uFin.xy-vP.xy; float fin=exp(-dot(dl,dl)/(uFin.z*uFin.z)); vec2 q=vLoc/R; float r2=dot(q,q); 
            vec3 n3=normalize(vec3(q*1.25,sqrt(max(.02,1.-r2*.86)))); vec3 l3=normalize(vec3(dl,150.)); float k=vS.w<2.5?pow(max(dot(n3,l3),0.),1.6):.72; k*=fin*uFin.w; c=mix(c,mix(uYel,uPaper,clamp(k*1.25-.3,0.,1.)),tone(vP.xy,6.6,k*1.05)); }
          if(vN.z<.93){ float k=face>4.5?.62:clamp((.62-nl)*.85,0.,.7); c=mix(c,mix(uShadowC(),c,.1),tone(gl_FragCoord.xy/uPx,4.8,k)); }
        } else { side=1.;
          float sh=clamp(.80-nl*.9,.0,.95); float k=clamp(sh*(.72+.5*(1.-vY/max(vS.z,1.))),0.,1.);
          vec3 deep=mix(uShadowC(),c,.12); c=mix(mix(c,uPaper,.12),deep,tone(gl_FragCoord.xy/uPx,4.4,k)); if(vS.w>1.5){vec2 dl=uFin.xy-vP.xy; float fin=exp(-dot(dl,dl)/(uFin.z*uFin.z))*uFin.w; c=mix(vC*.8,uYel,tone(gl_FragCoord.xy/uPx,4.4,fin*clamp(dot(normalize(vN.xy+1e-4),normalize(dl)),0.,1.)*.8)); } }
        if(vS.w>3.5)c=mix(uYel*(1.+(texture(uG,vP.xy/1100.).g-.5)*.05),uInk,tone(vP.xy,6.6,vC.r)); return c; }`;
    const frag = INKF.replace('vec3 ink(', 'uniform vec3 uShadow; vec3 uShadowC(){return uShadow;}\n      vec3 ink(') + `void main(){float s;O=vec4(ink(s),1.);}`;
    this.blocks = new THREE.Mesh(withInstances(bar, this.data, N), mk(vs, frag));
    this.flats = new THREE.Mesh(withInstances(bar, this.flat, NF), mk(vs, frag, { depthTest: false, depthWrite: false }));
    this.mults = new THREE.Mesh(withInstances(bar, this.mult, NF), mk(vs, frag, { depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendEquation: THREE.AddEquation }));
    this.shadows = new THREE.Mesh(this.blocks.geometry, mk(BEND + `
      out vec2 p; out float k;
      void main(){vec3 P,n;vec2 loc;block(P,n,loc); if(i1.z<=.01||i1.w<=.01||i3.w<=.001||P.z<-1.){gl_Position=vec4(0.,0.,-2.,1.);return;}
        float z=clamp(P.z,0.,uL.z*.93); vec2 q=uL.xy+(P.xy-uL.xy)*uL.z/(uL.z-z); p=q; float d=length(q-P.xy); k=i3.w*(1.-smoothstep(0.,1.,z/uL.z)*.0); vec2 dir=normalize(i0.xy-uL.xy+1e-4); 
        p=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,0.,1.); vD=max(0.,length(q-uL.xy)-length(i0.xy-uL.xy)); vK=i3.w;}`.replace('out float k;', 'out float k; out float vD; out float vK;'), `
      in vec2 p; in float k,vD,vK; uniform vec3 uShadow; uniform float uShK,uShLen; ${TONE}
      void main(){ float g=texture(uG,p/256.).b; float d=clamp(1.02-vD/uShLen,.12,1.02)*vK*uShK; float a=tone(p,6.6,d+(g-.5)*.10); if(d>.93)a=1.; if(a<.06)discard; O=vec4(uShadow*(1.+(g-.5)*.08),a); }`, { depthTest: false, depthWrite: false, alphaToCoverage: true }));
    const order = [this.paper, this.wall, this.sheet, this.flats, this.mults, this.shadows, this.blocks]; order.forEach((m, i) => { m.renderOrder = i; m.frustumCulled = false; this.scene.add(m); });
  }
  resize(res) { this.r.setPixelRatio(res); this.r.setSize(1280, 720, false); this.u.uPx.value = res; }
  /** a point of the screen (stage px) on the sheet z = h */
  toPaper(x, y, h = 0) { const v = new THREE.Vector3(x / 640 - 1, 1 - y / 360, .5).unproject(this.cam), p = this.cam.position; const k = (h - p.z) / (v.z - p.z); return [p.x + (v.x - p.x) * k, p.y + (v.y - p.y) * k]; }
  toScreen(x, y, z = 0) { const v = new THREE.Vector3(x, y, z).project(this.cam); return [(v.x + 1) * 640, (1 - v.y) * 360]; }
  /** v: { cam:{x,y,d,tilt,yaw,roll}, light:[x,y,z], shadow:[rgb], shK, shLen, base:[rgb], layers:[[type,cx,cy,a,b,rgb]], glow, shock, wall } */
  render(v, time) {
    const u = this.u, c = v.cam, cam = this.cam, d = c.d || D0; u.uTime.value = time;
    const st = Math.sin(c.tilt || 0), ct = Math.cos(c.tilt || 0), sy = Math.sin(c.yaw || 0), cy = Math.cos(c.yaw || 0), ro = c.roll || 0;
    const dir = [sy * ct, -st, cy * ct]; cam.position.set((c.x || 0) + dir[0] * d, (c.y || 0) + dir[1] * d, (c.z || 0) + dir[2] * d);
    cam.up.set(Math.sin(ro), Math.cos(ro), .0001); cam.near = Math.max(4, d * .02); cam.far = d * 8 + 3000; cam.updateProjectionMatrix(); cam.lookAt(c.x || 0, c.y || 0, c.z || 0); cam.updateMatrixWorld();
    u.uL.value.fromArray(v.light); u.uShadow.value.fromArray(v.shadow); u.uShK.value = v.shK ?? 1; u.uShLen.value = v.shLen ?? 420; u.uBase.value.fromArray(v.base);
    for (let i = 0; i < LAYERS; i++) { const l = v.layers && v.layers[i]; if (l && l[0]) { u.uLa.value[i].set(l[1], l[2], l[3], l[4]); u.uLb.value[i].set(l[5][0], l[5][1], l[5][2], l[0]); } else u.uLb.value[i].w = 0; }
    const g = v.glow; if (g) { u.uGlow.value.set(g[0], g[1], g[2], g[3]); if (g[4]) u.uGlowC.value.fromArray(g[4]); u.uClrA.value = g[5] ? g[5][4] : 0; if (g[5]) u.uClr.value.set(g[5][0], g[5][1], g[5][2], g[5][3]); } else u.uGlow.value.w = 0; if (v.glowC) u.uGlowC.value.fromArray(v.glowC);
    for (let i = 0; i < 2; i++) { const s = v.shock && v.shock[i]; if (s) u.uShock.value[i].set(s[0], s[1], s[2], s[3]); else u.uShock.value[i].w = 0; } if (v.shockC) u.uShockC.value.fromArray(v.shockC);
    const w = v.wall; this.wall.visible = !!w; if (w) { u.uWS.value = w.s; u.uWO.value.set(...w.o); u.uRev.value.set(...(w.rev || [0, 0, 1e4, 0])); u.uMix.value.set(...(w.mix || [1, .1, 0, 1])); u.uSel.value.set(...(w.sel || [-9, -9, -9, 0])); u.uWave.value.set(...(w.wave || [0, 0, 0, 0])); if (w.m) { u.uM0.value.set(...w.m[0]); u.uM1.value.set(...w.m[1]); u.uM2.value.set(...w.m[2]); } }
    const h = v.sheet; this.sheet.visible = !!h; if (h) { u.uHo.value.set(h.open, h.clip ? h.clip[0] : 0, h.clip ? h.clip[1] : 0, h.clip ? 1 : 0); u.uFl.value.set(...(h.floor || [0, 0, 0, 0])); if (h.floorC) u.uFlC.value.fromArray(h.floorC); u.uPt.value.set(...(h.pt || [0, 0, -1, 0])); }
    const fi = v.finger; if (fi) { u.uFin.value.set(...fi); u.uField.value = fi[3]; } else { u.uFin.value.w = 0; u.uField.value = 0; }
    this.flats.visible = !!v.useFlat; this.mults.visible = !!v.useMult;
    for (const [m, a] of [[this.blocks, 1], [this.flats, v.useFlat], [this.mults, v.useMult]]) if (a) m.geometry.userData.ib.needsUpdate = true;
    this.r.setRenderTarget(null); this.r.clear(); this.r.render(this.scene, cam);
  }
}
