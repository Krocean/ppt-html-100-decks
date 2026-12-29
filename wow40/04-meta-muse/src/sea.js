/* Page 1: the sea of pearls, the letters that rise out of it, the sky, and the one pearl that splits in the opening. */
import { THREE, U, mat, layer, screen, quadGeo } from './world.js';
import { SPH_V_HEAD, SPH_F_HEAD, PEARL } from './glsl.js';
import { PACK, PEARLS } from './settled.js';
import { seeded, clamp } from './stage.js';
export const O = [0, 15, -46];                            // where the one pearl was
export const wave = (x, z, t) => .40 * Math.sin(x * .11 + z * .16 + t * .55) + .24 * Math.sin(-x * .21 + z * .13 + t * .8 + 1.3) + .10 * Math.sin(x * .43 + z * .37 - t * 1.1);
const WAVE = `float wave(vec2 p){return .40*sin(p.x*.11+p.y*.16+T*.55)+.24*sin(-p.x*.21+p.y*.13+T*.8+1.3)+.10*sin(p.x*.43+p.y*.37-T*1.1);}`;
const BURST = `uniform float uTau;vec3 fly(vec3 to,vec3 from,float d,float h,float r,out float air){
 float s=clamp(uTau/d,0.,1.);air=1.-smoothstep(.96,1.,s);if(s>=1.){float b=uTau-d;float q=b*3.1/(.6+h*.02);float k=floor(q/3.1416);to.y+=abs(sin(q))*h*.055*exp(-k*1.15)*step(k,3.);return to;}
 float e=1.-pow(1.-s,1.35);vec3 p=mix(from,to,e);p.y=mix(from.y,to.y,s*s*.75+.25*s)+h*4.*s*(1.-s)*.5;return p;}`;
export const seaU = { uTau: { value: 1e3 }, uPt: { value: new THREE.Vector4(0, 0, 0, 1) }, uMask: { value: null }, uBox: { value: new THREE.Vector4(-24, 0, 48, 24) }, uTz: { value: -40 }, uShade: { value: 1 }, uSink: { value: 0 }, uLt: { value: 1e3 } };
export let sea = {}, letters = {}, sky = {}, blob = {};      // empty until made: a page makes only what it shows
export function makeSky() {
  sky = screen(0, `uniform float uFloor;uniform vec3 uFar;uniform float uAt,uMir;
  void main(){vec3 d=normalize(vD);float y=d.y;
   vec3 c=skyL(vec3(d.x,max(y,0.),d.z));
   /* the sky is the inside of a shell: folds of light */
   vec3 q=vec3(d.x*1.5+uAt,y*3.4,d.z*.7);float s=swirl(q*.95+2.,T*.045+uAt);float f=s*.42+y*.9;
   vec3 ed;vec3 st=sheets(s*4.6+y*9.-T*.05,y*.25,ed);vec3 nn=mix(nac(f),st,.34);nn=mix(vec3(dot(nn,vec3(.3,.5,.2))),nn,.86);float band=.5+.5*sin(s*5.2+y*7.);
   float hz=smoothstep(.0,.16,y);
   c*=mix(vec3(1.),nn*1.16,uAur*(.35+.55*hz));c+=nn*uMid*band*band*.10*uAur*hz;c+=ed*uAur*hz*.055;
   float sd=max(dot(d,uSun),0.);c+=uSunC*(pow(sd,40.)*.38+pow(sd,900.)*1.6);
   if(y<0.){float t=uCam.y/max(-y,1e-3);vec3 g=mix(uFar*.42,uFar,smoothstep(10.,120.,t));vec2 p=uCam.xz+d.xz*t;
    if(uMir>0.){vec2 w=vec2(sin(p.x*.35+T*.6)+sin(p.y*.21-T*.5),sin(p.y*.5+p.x*.2+T*.7))*.018;vec3 rd=normalize(vec3(d.x+w.x,-y+abs(w.y)*.6,d.z));vec3 m=skyL(rd);float s3=swirl(vec3(p*.045,0.),T*.05);m*=mix(vec3(1.),nac(s3*.4+rd.y),.35);float sh=exp(-dot((p-vec2(0.,-46.))/vec2(15.,11.),(p-vec2(0.,-46.))/vec2(15.,11.)));m*=mix(vec3(1.),vec3(.62,.50,.72),sh*.8);g=mix(g,m*vec3(.90,.86,.93),uMir);}
   c=mix(g,uHaze+uSunC*pow(sd,10.)*.35,1.-exp(-pow(max(t-uFog.y,0.)*uFog.x,uFog.z)));}
   o_=vec4(c,1.);}`, { uFloor: { value: 1 }, uFar: { value: new THREE.Vector3(.62, .5, .66) }, uAt: { value: 0 }, uMir: { value: 0 } });
}
export function makeSea(bigs) {
  const R = seeded(5), H = .8660254, sp = 1.0, fly = 1500, across = row => Math.ceil(Math.max(6, row * H * sp * .70 + 7) / sp); let cap = fly, k = 0; for (let row = -9; row < 330; row++) cap += 2 * across(row) + 1; const P = new Float32Array(cap * 4), I = new Float32Array(cap * 4);
  for (let row = -9; row < 330; row++) {
    const z = -row * H * sp, n = across(row), near = bigs.filter(b => Math.abs(z - b[2]) < 2 * Math.sqrt(b[3]) + .2);
    if (-z > 285) break;
    for (let i = -n; i <= n; i++) {
      let x = (i + (row & 1) * .5) * sp + (R() - .5) * .26, zz = z + (R() - .5) * .26, r = .44 + R() * .13, bad = false;
      for (const b of near) { const dx = x - b[0], dz = zz - b[2]; if (dx * dx + dz * dz < 4 * b[3] * r * .92) { bad = true; break; } }
      const a = R(), c = R(), e = R(), g = R(); if (bad) continue;
      P[k] = x; P[k + 1] = r; P[k + 2] = zz; P[k + 3] = r; I[k] = Math.floor(a * 15); I[k + 1] = c < .52 ? .92 : c < .8 ? .3 : 0; I[k + 2] = e; I[k + 3] = g; k += 4;
    }
  }
  const n0 = k / 4; for (let i = 0; i < fly; i++, k += 4) { P[k] = (R() - .5) * 60; P[k + 1] = R() * 6; P[k + 2] = 6 + R() * 26; P[k + 3] = .3 + R() * .42; I[k] = Math.floor(R() * 15); I[k + 1] = .95; I[k + 2] = R(); I[k + 3] = R(); }   // these fly over our heads and are never seen again
  const g = quadGeo(); g.setAttribute('aP', new THREE.InstancedBufferAttribute(P.subarray(0, k), 4)); g.setAttribute('aI', new THREE.InstancedBufferAttribute(I.subarray(0, k), 4)); g.instanceCount = k / 4;
  const m = mat(`in vec3 position;in vec4 aP,aI;uniform vec4 uPt,uBox;uniform sampler2D uMask;uniform float uTz,uShade;${WAVE}${BURST}` + SPH_V_HEAD + `
   void main(){vec3 p=aP.xyz;float r=aP.w;
    vec2 dp=p.xz-uPt.xy;float pd=length(dp),pr=uPt.w*(1.+.22*sin(atan(dp.y,dp.x)*3.+aI.w));float push=uPt.z*exp(-pd*pd/(pr*pr));
    p.xz+=dp/max(pd,.05)*push*pr*.85;p.y+=wave(p.xz)+push*(1.-push)*pr*1.3;
    float air=0.;if(uTau<50.){float h1=h11(aI.z*91.+aP.x),h2=h11(aI.w*57.+aP.z),h3=h11(aI.z*13.+aI.w*7.);
     vec3 sg=step(.5,vec3(h2,h3,h1))*2.-1.;vec3 a=normalize(vec3(h1,h2,h3)-.5+vec3(h3,h1,h2)*.001)*pow(h11(aP.x*3.+aP.z),.33)*6.2+vec3(${O.join('.,')}.)+vec3(sg.x*10.4+sg.z*3.4+sg.y*1.5,sg.y*7.2+sg.x*.8+sg.z*2.2,sg.z*7.2);
     float dist=length(p-a);p=fly(p,a,.72+dist*.0105+h3*.55,5.+h2*20.,r,air);}
    float px=r/(uPx*length(p-uCam));
    /* the long shadows of the letters */
    float t=(p.z-uTz)/-uSun.z;float sh=1.;if(t>.0){vec2 q=vec2(p.x+uSun.x*t,p.y+uSun.y*t);vec2 m=(q-uBox.xy)/uBox.zw;if(m.x>0.&&m.x<1.&&m.y<1.)sh=1.-textureLod(uMask,m,clamp(t*.05,0.,4.)).r*uShade*1.05*exp(-t*.006);}
    sh=mix(sh,1.,air);
    /* the road of light under the sun */
    vec2 hd=normalize(p.xz-uCam.xz),hs=normalize(uSun.xz);float sa=1.-dot(hd,hs);float road=exp(-sa*70.)*(.18+1.5*pow(.5+.5*sin(T*(1.+aI.z*2.)+aI.w*44.),6.))*sh*smoothstep(6.,40.,length(p-uCam))*(1.-air);road+=step(.985,h11(aI.z*77.))*pow(.5+.5*sin(T*1.4+aI.w*50.),14.)*.8*sh*(1.-air);
    float k=step(.962,aI.w)*.92;
    sph(p,r,position.xy,vec4(k,aI.x,aI.y*smoothstep(4.,13.,px),aI.z),vec4(mix(mix(.45,1.,smoothstep(3.,12.,px)),.35,air),sh,0.,road),vec4(0.));}`,
    SPH_F_HEAD + PEARL + `void main(){vec3 n,v;vec2 uv;float a;if(!hit(n,v,uv,a))discard;vec3 c=pearl(n,v,uv,vA.x,vA.y,vA.z,vA.w,vB.x,vB.y,0.,mat3(1.),0.)+vec3(1.,.80,.62)*vB.w*max(n.y,0.);o_=vec4(fogc(c,vC),a);}`, seaU, { a2c: true });
  sea = layer(10, new THREE.Mesh(g, m)); sea.n0 = n0; return n0;
}
/** base64 to bytes */
export const unpack = t => { const b = atob(t), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
/** seeded(a) after n calls */
export const ahead = (a, n) => seeded(a + Math.imul(n, 0x6D2B79F5) | 0);
/** letters packed with round pearls: big ones in the stems, small ones out to the thorns */
export function makeLetters(lines, box) {
  const w = 1536, h = Math.round(w * box[3] / box[2]), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), s = w / box[2];
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; for (const l of lines) { g.font = `${l.size * s}px Title`; g.letterSpacing = (l.sp || 0) * l.size * s + 'px'; g.lineWidth = 5; g.lineJoin = 'miter'; g.strokeStyle = '#fff'; g.strokeText(l.text, (l.x - box[0]) * s, h - (l.y - box[1]) * s); g.fillText(l.text, (l.x - box[0]) * s, h - (l.y - box[1]) * s); }
  // the pearls themselves were packed once (pack.js): place, size, and how the edge of the letter runs there
  const { size, front, tries } = PACK, d = new Uint16Array(unpack(PEARLS)), n = d.length / 3, P = new Float32Array(n * 4), A = new Float32Array(n * 4), E = new Float32Array(n * 4), z = seaU.uTz.value; let R = ahead(9, tries[0]);
  for (let i = 0, o = 0, k = 0, left = size[0][1]; i < n; i++, o += 4) {
    while (!left) left = size[++k][1]; left--; if (i === front) R = ahead(9, tries[0] + 5 * front + tries[1]);   // the dice go on where the packing left them
    const q = d[i * 3], e = d[i * 3 + 1], f = d[i * 3 + 2], bx = q & 2047, by = (q >> 11) + ((e & 31) << 5), dx = (e >> 5 & 511) - 256, dy = (f & 511) - 256, r = size[k][0], back = i >= front, X = box[0] + bx / s, Y = box[1] + (h - by) / s, l = Math.sqrt(dx * dx + dy * dy) || 1;
    P[o] = X; P[o + 1] = Y; P[o + 2] = z + (back ? -.42 : (R() - .5) * .10 + (12.5 - r) / s * -.3); P[o + 3] = r / s; A[o] = X + (R() - .5) * 9; A[o + 1] = z + (R() - .3) * 9; A[o + 2] = (X - box[0]) / box[2] * .45 + Y * .012 + R() * .16; A[o + 3] = R(); E[o] = dx / l; E[o + 1] = dy / l; E[o + 2] = back ? 0 : clamp(1.25 - ((f >> 9) / 127 * 60 - r) / 7);
  }
  const mt = new THREE.CanvasTexture(c); mt.flipY = true; mt.generateMipmaps = true; mt.minFilter = THREE.LinearMipmapLinearFilter; seaU.uMask.value = mt; seaU.uBox.value.set(...box);
  const q = quadGeo(); q.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4)); q.setAttribute('aS', new THREE.InstancedBufferAttribute(A, 4)); q.setAttribute('aE', new THREE.InstancedBufferAttribute(E, 4)); q.instanceCount = n;
  const m = mat(`in vec3 position;in vec4 aP,aS,aE;uniform float uLt;uniform vec4 uPt;${WAVE}` + SPH_V_HEAD + `
   void main(){float u=clamp((uLt-aS.z)/1.1,0.,1.);float e=u*u*(3.-2.*u);float o=1.-cos(u*9.)*exp(-4.2*u)*(1.-u);
    vec3 a=vec3(aS.x,aP.w+wave(aS.xy)-.35,aS.y),p=aP.xyz;p.y+=.10*sin(T*.7+p.x*.35)+.02*sin(T*1.9+aS.w*40.);
    vec3 c=vec3(mix(a.x,p.x,e),mix(a.y,p.y,clamp(o,0.,1.2)),mix(a.z,p.z,e)+sin(u*3.1416)*3.5);
    float r=aP.w*mix(.0,1.,smoothstep(0.,.25,u));
    float gl=pow(max(0.,sin(T*.33*3.1416-p.x*.13-p.y*.06)),40.);
    sph(c,r,position.xy,vec4(smoothstep(.15,.8,u),0.,0.,aS.w),vec4(.35,1.,0.,gl*.35),vec4(aE.xyz,smoothstep(.5,1.,u)));}`,
    SPH_F_HEAD + PEARL + `void main(){vec3 n,v;vec2 uv;float a;if(!hit(n,v,uv,a))discard;vec3 c=pearl(n,v,uv,vA.x,0.,0.,vA.w,vB.x,vB.y,0.,mat3(1.),vB.w);
     /* black against the sun: the bodies stay ink, only the thorns that face the sun catch a rim of it */
     float l=dot(c,vec3(.35,.45,.2));vec3 ink=c*vec3(.80,.72,1.)*(.10+.9*smoothstep(.5,1.2,l));
     vec3 s0=uCam+uSun*((vC.z-uCam.z)/uSun.z);vec2 to=s0.xy-vC.xy;float d=length(to);to/=max(d,.01);
     float face=smoothstep(-.1,.85,dot(vD.xy,to))*vD.z,e=1.-max(dot(n,v),0.),side=max(dot(normalize(n.xy+1e-4),to),0.);
     ink+=vec3(1.,.56,.24)*uSunC.x*face*pow(side,5.)*pow(e,2.)*5.5*exp(-d*.03);
     c=mix(c,ink,vD.w);o_=vec4(c,a);}`, seaU, { a2c: true });
  letters = layer(11, new THREE.Mesh(q, m)); return n;
}
export const blobU = { uB: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uK: { value: 1 }, uBound: { value: 14 }, uDet: { value: 2 }, uFl: { value: 0 }, uBc: { value: new THREE.Vector3(...O) } };
export function makeBlob() {
  blob = screen(1, PEARL + `uniform vec4 uB[8];uniform float uK,uBound,uDet,uFl;uniform vec3 uBc;
  float map(vec3 p){float s=0.;for(int i=0;i<8;i++)s+=exp(-(length(p-uB[i].xyz)-uB[i].w)/uK);return -uK*log(s);}
  void main(){vec3 rd=normalize(vD),oc=uCam-uBc;float b=dot(oc,rd),h=b*b-dot(oc,oc)+uBound*uBound;if(h<0.)discard;h=sqrt(h);float t=max(-b-h,0.),te=-b+h;float d=1.,md=1e9,mt=t;
   for(int i=0;i<48;i++){d=map(uCam+rd*t);if(d/t<md){md=d/t;mt=t;}if(d<.0005*t||t>te)break;t+=d*.95;}
   bool ok=d<.0005*t;float al=ok?1.:clamp(1.15-(md/uPx)*.85,0.,1.);if(al<=.01)discard;t=ok?t:mt;
   vec3 p=uCam+rd*t,n=vec3(0.);for(int i=0;i<8;i++){vec3 q=p-uB[i].xyz;float l=length(q);n+=q/l*exp(-(l-uB[i].w)/uK);}n=normalize(n);
   vec3 v=-rd;float nv=max(dot(n,v),0.),e=1.-nv;
   vec3 q=normalize(p-uBc);float s=swirl(q*uDet+vec3(0.,T*.05+uFl*.12,0.),T*.12+uFl);float s2=swirl(q*uDet*2.7+s*.6,T*.09+uFl*.7);
   vec3 ed;vec3 st=sheets(s*4.2+s2*.8-T*.10,e,ed);vec3 film=mix(nac(s*.42+s2*.10+e*.95+.1),st,.5)+ed*.10;film=mix(vec3(dot(film,vec3(.33,.5,.17)))*1.02+.02,film,.80);film=mix(film,vec3(.97,.92,.96),.30);vec3 f2=mix(film,film*film,.62);
   float hemi=n.y*.5+.5,w=max((dot(n,uSun)+.6)/1.6,0.),kl=max((dot(n,uKey)+.35)/1.35,0.);
   vec3 c=f2*(mix(uGnd,uMid*.72+uHor*.34,hemi)*1.16+uKeyC*kl*kl*.36+uSunC*w*w*.4);
   float fold=.5+.5*sin(s2*11.+s*4.);c*=.94+.09*fold;c+=f2*fold*fold*.05;
   vec3 r=reflect(rd,n);float fr=.05+.7*pow(e,3.4);c=mix(c,skyL(r)*mix(vec3(1.),f2,.5),fr);c+=keyL(r)*.38;c+=f2*uSunC*.35*pow(e,2.2);
   o_=vec4(c,al);}`, blobU, { transparent: true, defs: '#define HQ\n' });
}
