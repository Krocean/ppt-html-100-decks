/* engine.js : three things draw this world.
 *  Paint  : about 70 000 flat brush strokes (instanced quads). Every scene is one "layout" of the same strokes; a page turn
 *           moves each stroke from its place in one layout to its place in the next. "photo" squeezes the strokes along
 *           the lines of sight of one eye onto the plane of the picture frame: seen from there nothing changes, seen from
 *           anywhere else it is a flat photograph.
 *  Solids : letters, floor, walls, cup, frame: one shader, one hand torch with a shadow map and dust in its beam.
 *  Ground : the painted ground behind it all (sky and sea by direction).
 */
import * as THREE from 'three';
import { seeded, clamp } from './stage.js';

export const N = 66000;
export const OPEN = [1.6, 1.0];               // half size of the hole of the frame
const HEX = new Map();                        // a colour is read once; nobody writes into the array
export const hex = h => { let c = HEX.get(h); if (!c) HEX.set(h, c = [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]); return c; };
export const PAL = { night: hex('#0B1226'), torch: hex('#FFE3A6'), brick: hex('#CF6A3B'), slate: hex('#31607F'), olive: hex('#7E8C4C') };
export const mix3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/* ---------- brush textures ---------- */
function vnoise1(seed) { const r = seeded(seed), t = Array.from({ length: 257 }, () => r()); return x => { const j = Math.floor(x), f = x - j, u = f * f * (3 - 2 * f), i = j & 255; return t[i] + (t[(i + 1) & 255] - t[i]) * u; }; }
export function brushAtlas() {                 // 2 x 4 strokes; R height, G cover, B slope across, A slope along
  const CW = 256, CH = 64, W = CW * 2, H = CH * 4, h = new Float32Array(W * H), a = new Float32Array(W * H);
  const U = new Float64Array(CW), wob = new Float64Array(CW), edge = new Float64Array(CW), load = new Float64Array(CW), fray = new Float64Array(CW); // what depends on the place along the stroke only
  const line = (i, v, n1, ridge, e, s0, s1) => {
    const side = Math.sign(v - .5);
    for (let x = 0; x < CW; x++, i++) {
      const u = U[x], ed = edge[x] - e + wob[x] * side, al = Math.min((u - s0) * 26, (s1 - u) * 20, ed * 11, .35 + (ridge - fray[x]) * 7), rim = Math.exp(-Math.abs(ed - .06) * 26) * .28 + Math.exp(-Math.abs(s1 - u - .02) * 30) * .3;
      a[i] = clamp(al * .5 + .5); h[i] = clamp(.32 + ridge * .62 * load[x] + .08 * n1(u * 30 + v * 9) + rim * load[x]);
    }
  };
  for (let c = 0; c < 8; c++) {
    const n1 = vnoise1(11 + c * 7), n2 = vnoise1(12 + c * 7), n3 = vnoise1(13 + c * 7), n4 = vnoise1(14 + c * 7), ox = (c % 2) * CW, oy = (c >> 1) * CH, dry = .1 + .5 * ((c * 37) % 8) / 8;
    for (let x = 0; x < CW; x++) { const u = U[x] = (x + .5) / CW; wob[x] = (n3(u * 5 + 20) - .5) * .1; edge[x] = .93 - .1 * n4(u * 13 + 7); load[x] = 1 - u * .55; fray[x] = (.16 + dry * .42) * (u * u * 1.15); }
    for (let y = 0; y < CH; y++) {
      const v = (y + .5) / CH, e = Math.abs(v - .5) * 2, s0 = .035 + .085 * n1(v * 7) + .05 * n2(v * 31) + .1 * e * e * e, s1 = .965 - .1 * n3(v * 6) - .17 * n4(v * 27) * (.4 + dry) - .13 * e * e * e;
      line((oy + y) * W + ox, v, n1, .62 * n2(v * 38 + 50) + .38 * n1(v * 17 + 90), e, s0, s1);
    }
  }
  const out = new Uint8Array(W * H * 4);
  const slopes = y => { for (let x = 0, i = y * W, o = i * 4; x < W; x++, i++, o += 4) {
    const up = y ? i - W : i, dn = y < H - 1 ? i + W : i, l = x ? i - 1 : i, m = x < W - 1 ? i + 1 : i;
    out[o] = h[i] * 255; out[o + 1] = a[i] * 255; out[o + 2] = clamp(.5 + (h[dn] - h[up]) * 1.1) * 255; out[o + 3] = clamp(.5 + (h[m] - h[l]) * 2.2) * 255;
  } };
  for (let y = 0; y < H; y++) slopes(y);
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 2; t.needsUpdate = true; return t;
}
/** a tile of plaster / canvas: R large stains, G fine grain, B brush marks lying down. Repeats in both directions. */
export function groundTile() {
  const S = 256, r = seeded(5), a = lattice(r, 4, S), b = lattice(r, 9, S), c = lattice(r, 23, S), d = lattice(r, 61, S), e = lattice(r, 128, S), o = new Uint8Array(S * S * 4), mk = new Float32Array(S * S).fill(.5), of = new Float64Array(16), tone = new Float64Array(16);
  const across = (X, Y0, fade, n) => { for (let j = 0; j < n; j++) { const p = (Math.round(Y0 + j) & 255) * S + X; mk[p] += (tone[j] - mk[p]) * (of[j] * fade * .7); } };
  const mark = k => {
    const x0 = r() * S, y0 = r() * S, L = 14 + r() * 40, w = 2 + r() * 5, v = r(), sl = (r() - .5) * .3; let n = 0;
    for (let j = -w; j <= w; j++, n++) { of[n] = 1 - Math.abs(j / w) ** 3; tone[n] = v * (.85 + .15 * Math.cos(j * 2.3 + k)); }
    for (let i = 0; i < L; i++) { const q = i / L; across(Math.round(x0 + i) & 255, y0 - w + i * sl + S, 1 - q * q * q * q, n); }
  };
  for (let k = 0; k < 1500; k++) mark(k);
  const row = y => { for (let p = y * S, e1 = p + S, i = p * 4; p < e1; p++, i += 4) { o[i] = 255 * (a[p] * .5 + b[p] * .3 + c[p] * .2); o[i + 1] = 255 * (c[p] * .25 + d[p] * .35 + e[p] * .4); o[i + 2] = 255 * mk[p]; o[i + 3] = 255; } };
  for (let y = 0; y < S; y++) row(y);
  const t = new THREE.DataTexture(o, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** soft noise on a grid of n x n that repeats, sampled at S x S points */
function lattice(r, n, S) {
  const t = new Float32Array(n * n), out = new Float64Array(S * S), i0 = new Int32Array(S), i1 = new Int32Array(S), k = new Float64Array(S); for (let i = 0; i < n * n; i++) t[i] = r();
  for (let x = 0; x < S; x++) { const X = x / S * n, i = Math.floor(X), f = X - i; i0[x] = i; i1[x] = (i + 1) % n; k[x] = f * f * (3 - 2 * f); }
  const row = y => { const A = i0[y] * n, B = i1[y] * n, v = k[y], v1 = 1 - v; for (let x = 0, p = y * S; x < S; x++, p++) { const i = i0[x], j = i1[x], u = k[x], u1 = 1 - u; out[p] = (t[A + i] * u1 + t[A + j] * u) * v1 + (t[B + i] * u1 + t[B + j] * u) * v; } };
  for (let y = 0; y < S; y++) row(y);
  return out;
}

/* ---------- a layout: where each stroke is in one scene ---------- */
/** the numbers id in the order of key (Float32Array), equal keys as they came: three rounds of counting over the bits of the numbers */
function byKey(id, key) {
  const n = id.length, bits = new Uint32Array(key.buffer), v = new Uint32Array(n), at = [new Uint32Array(2049), new Uint32Array(2049), new Uint32Array(2049)], [p, q, r] = at; let a = id, b = new Uint32Array(n);
  for (let i = 0; i < n; i++) { let k = bits[i]; k = k === 0x80000000 ? k : k >>> 31 ? ~k >>> 0 : (k | 0x80000000) >>> 0; v[i] = k; p[(k & 2047) + 1]++; q[(k >>> 11 & 2047) + 1]++; r[(k >>> 22) + 1]++; }
  for (const t of at) for (let i = 0; i < 2048; i++) t[i + 1] += t[i];
  for (let s = 0; s < 3; s++) { deal(a, b, v, at[s], s * 11); const t = a; a = b; b = t; }
  return a;
}
function deal(a, b, v, at, s) { for (let i = 0; i < a.length; i++) { const j = a[i]; b[at[v[j] >>> s & 2047]++] = j; } }

export class Layout {
  constructor(n = N) { this.n = n; this.i = 0; this.P = new Float32Array(n * 4); this.T = new Float32Array(n * 4); this.C = new Uint8Array(n * 4); }
  /** len, wid: half sizes. c: sRGB 0..1. kind: see animate() in the shader */
  add(x, y, z, tx, ty, tz, len, wid, c, kind = 0) {
    if (this.i >= this.n) return; const i = this.i++ * 4, m = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1), P = this.P, T = this.T, C = this.C;
    P[i] = x; P[i + 1] = y; P[i + 2] = z; P[i + 3] = len; T[i] = tx * m; T[i + 1] = ty * m; T[i + 2] = tz * m; T[i + 3] = wid;
    C[i] = clamp(c[0]) * 255; C[i + 1] = clamp(c[1]) * 255; C[i + 2] = clamp(c[2]) * 255; C[i + 3] = kind;
  }
  /** order the strokes as a camera sees them (columns, then rows): neighbours stay neighbours when they travel */
  sort(cam, look, fov = 45) {
    const n = this.n, f = norm(sub(look, cam)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = 1 / Math.tan(fov * Math.PI / 360), kx = new Float32Array(n), ky = new Float32Array(n), P = this.P, T = this.T, m = this.i, [cx, cy, cz] = cam, [fx, fy, fz] = f, [rx, ry, rz] = r, [ux, uy, uz] = u;
    const angles = i => { const x = P[i * 4] - cx, y = P[i * 4 + 1] - cy, z = P[i * 4 + 2] - cz, a = x * rx + y * ry + z * rz, d = x * fx + y * fy + z * fz; kx[i] = Math.atan2(a, d); ky[i] = Math.atan2(x * ux + y * uy + z * uz, Math.sqrt(a * a + d * d)) * k; }; for (let i = 0; i < m; i++) angles(i);
    for (let i = m; i < n; i++) { kx[i] = (i * .6180339) % 1 * 2 - 1; ky[i] = (i * .7548776) % 1 * 2 - 1; }
    let id = new Uint32Array(n); for (let i = 0; i < n; i++) id[i] = i; id = byKey(id, kx);
    const cols = 200, per = Math.ceil(n / cols), col = new Uint8Array(n), at = new Uint32Array(cols), out = new Uint32Array(n); for (let i = 0; i < n; i++) col[id[i]] = i / per; for (let c = 0; c < cols; c++) at[c] = c * per;
    id = byKey(id, ky); for (let i = 0; i < n; i++) { const j = id[i]; out[at[col[j]]++] = j; }
    const P1 = new Float32Array(n * 4), T1 = new Float32Array(n * 4), C0 = new Uint32Array(this.C.buffer), C1 = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const j = out[i], a = j * 4, b = i * 4; P1[b] = P[a]; P1[b + 1] = P[a + 1]; P1[b + 2] = P[a + 2]; P1[b + 3] = P[a + 3]; T1[b] = T[a]; T1[b + 1] = T[a + 1]; T1[b + 2] = T[a + 2]; T1[b + 3] = T[a + 3]; C1[i] = C0[j]; }
    this.P = P1; this.T = T1; this.C = new Uint8Array(C1.buffer); return this;
  }
  attrs() { return this._a || (this._a = [new THREE.InstancedBufferAttribute(this.P, 4), new THREE.InstancedBufferAttribute(this.T, 4), new THREE.InstancedBufferAttribute(this.C, 4, true)]); }
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = ([x, y, z]) => { const m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); return [x * m, y * m, z * m]; };

/* ---------- strokes ---------- */
const PAINT_V = `
attribute vec2 q; attribute vec4 aP,aT,aC,bP,bT,bC,aS;
uniform float uK,uMode,uTime,uPhoto,uPoke,uPx,uCoarse,uSwirl,uSize,uStage,uStageW,uFall,uFront,uDay,uStageM,uStageS;uniform vec2 uCut;uniform float uPortal,uThin;uniform vec3 uFacet; uniform vec3 uCam,uEye,uLS,uCup; uniform vec2 uOpen,uBox; uniform mat4 uVP; uniform vec4 uTurn;
varying vec2 vUv; varying vec3 vC; varying vec3 vW; varying vec2 vL; varying float vF; varying vec2 vQ;
const float PI=3.14159265;
vec3 rnd(vec3 p){return vec3(sin(p.y*1.7+p.z*1.1+uTime*.21),sin(p.z*1.5-p.x*1.3+1.7),sin(p.x*1.9+p.y*1.2+4.1-uTime*.17));}
void animate(inout vec3 p,inout vec3 t,inout vec3 c,inout float z,float k,vec4 s){
  if(k<.5)return;
  if(k<1.5){float d=length(p.xz-uCam.xz);float w=uTime*(1.1+s.x*.7)+s.y*6.283;p.y+=sin(w)*.012*min(d,6.);p.x+=sin(w*.5+s.z*6.)*.02*min(d,8.);c*=1.+.2*sin(w*1.3+p.x*2.);return;}
  if(k<2.5){float w=uTime*.05;float a=.02*sin(w+s.x*6.);p.xz+=vec2(p.z,-p.x)*a;p.y+=sin(uTime*.16+s.y*6.)*.35;return;}
  if(k<3.5){p.y+=sin(uTime*.9+floor(p.x*.8)*1.7+floor(p.z*.5))*.018;return;}
  if(k<4.5){p.y+=sin(uTime*2.1+s.x*6.)*.01;c*=.75+.35*sin(uTime*3.+s.y*6.283);return;}
  if(k<5.5){t=normalize(t+vec3(.12,0.,.08)*sin(uTime*.8+p.x*1.3+s.x));return;}
  if(k<6.5){p.y+=sin(uTime*.9)*.03;return;}
  if(k<8.5){float w=k<7.5?0.:sin(uTime*.35+s.x*6.)*.5;p.y+=sin(uTime*.5+p.x*.7+p.z)*.05;t=normalize(t+vec3(.06,0.,.04)*sin(uTime*.6+p.y+p.x*.6)+vec3(.0001));p.x+=w*.1;return;}
  if(k<12.5){float f=k<10.5?uFacet.x:k<11.5?uFacet.y:uFacet.z;z=mix(.30,1.,f);c=mix(mix(c,vec3(.62,.46,.30),.6),c,f);p+=vec3(sin(uTime*.7+s.x*6.),cos(uTime*.6+s.y*6.),sin(uTime*.5+s.z*6.))*mix(.05,.006,f);return;}
  if(k>12.5&&k<14.5){float a=-uTime*.055;vec2 o=vec2(.35,3.75);if(k>13.5){float g=sin(uTime*3.2+floor(p.x*7.)*1.3+step(o.y,p.z)*3.14);t=normalize(t+vec3(g*.45,0.,0.));p.x+=g*.03;}float cs=cos(a),sn=sin(a);vec2 q=p.xz-o;p.xz=o+vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);t.xz=vec2(cs*t.x-sn*t.z,sn*t.x+cs*t.z);return;}
  if(k<20.5)return;
  if(k<30.5){float q=(uFront-p.x-s.x*.35)/.95;if(q<0.){z=s.w>.55?0.:.62*(1.-smoothstep(-.5,0.,q));c=vec3(.035,.065,.13)+dot(c,vec3(.09,.12,.05))*vec3(.8,.95,1.25);return;}q=min(q,1.);float r=1.-q;r*=r;float lo=1.-.92*smoothstep(-1.9,.5,p.y);p+=r*vec3((s.y-.5)*.30,(.15+.75*s.z)*lo,(s.w-.5)*.6*lo);t=normalize(t+r*lo*vec3(.2,1.4,s.x-.5));z=smoothstep(0.,.25,q)*(1.+1.2*r*lo);return;}
  if(k>99.){float d=(k-100.)*322./155.;float on=smoothstep(uDay+1.5,uDay-.5,d);float hot=exp(-abs(d-uDay)*.35);z=mix(.42,1.,on)*(1.+.25*hot);c=mix(mix(c,vec3(.36,.52,.60),.72),c,on);c+=hot*vec3(.25,.18,.05);p.y+=sin(uTime*.3+d*.05)*.05;return;}
  if(k>39.){float g=k-40.;float a=uTime*(.16+.03*mod(g,3.))+g*2.1;p+=vec3(cos(a)*1.6,sin(a*1.7)*.35,sin(a)*1.1);float fl=sin(uTime*(5.+mod(g,2.))+g);p.y+=abs(s.w-.5)*2.*fl*.0;t.y+=fl*.5*sign(t.y+.001);t=normalize(t);}
}
/* the photograph: every corner of every stroke slides along the line of sight of uEye to the plane z = 0 */
vec3 flat3(vec3 p,vec3 off,vec4 s,float inside){
  if(inside>.5){float m=uEye.z/(uEye.z-min(p.z,-.02));vec3 r=uEye+(p-uEye)*m;r.xy=clamp(r.xy,-uOpen*1.005,uOpen*1.005);r.z=.004+.05*m*m;return r;}
  return vec3((s.xy*2.-1.)*uOpen*.96,-.01)+off*.012;
}
void main(){
  float ka=floor(aC.a*255.+.5),kb=floor(bC.a*255.+.5);
  vec3 pa=aP.xyz,ta=aT.xyz,ca=aC.rgb,pb=bP.xyz,tb=bT.xyz,cb=bC.rgb; float za=1.,zb=1.;animate(pa,ta,ca,za,ka,aS); if(uK>0.)animate(pb,tb,cb,zb,kb,aS);
  float la=aP.w*za,wa=aT.w*za,lb=bP.w*zb,wb=bT.w*zb; vec3 p=pa,t=ta,c=ca; float l=la,w=wa,u=0.,arc=0.;
  if(uK>0.){
    float dl=aS.z*.55+.45*fract(aS.w*7.); 
    if(uMode>1.5&&uMode<2.5)dl=.35*aS.z+.65*clamp(length(pa.xz-uCup.xz)*.045,0.,1.);
    if(uMode>4.5&&uMode<5.5)dl=.3*aS.z+.7*clamp((pb.x+3.)/10.,0.,1.);
    u=clamp(uK*1.7-dl*.7,0.,1.);u=u*u*u*(u*(u*6.-15.)+10.);arc=sin(u*PI);
    p=mix(pa,pb,u);vec3 dir=pb-pa;float dd=length(dir);
    if(uMode<1.5){p+=rnd(p*.22)*arc*uSwirl;p.y+=-arc*.6;}
    else if(uMode<2.5){vec2 r=pa.xz-uCup.xz;float rr=min(length(r),13.)*pow(1.-u,1.35);float an=atan(r.y,r.x)+u*(5.5+aS.x*1.5);p.xz=uCup.xz+rr*vec2(cos(an),sin(an))+(pb.xz-uCup.xz)*u;float yf=uCup.y+.05+rr*(.95+.35*aS.y);p.y=mix(p.y,yf,smoothstep(.0,.4,u)*(1.-smoothstep(.95,1.,u)));dir=vec3(-sin(an),-.5,cos(an))*dd;arc*=.35;}
    else if(uMode<3.5){float a=arc*(2.+aS.x*2.);vec2 r=p.xz-uCup.xz;float an=atan(r.y,r.x)+a;p.xz=uCup.xz+length(r)*vec2(cos(an),sin(an));p.y+=arc*(2.6+aS.y*1.6);}
    else p+=rnd(p*.3+aS.xyz*.6)*arc*uSwirl;
    t=normalize(mix(ta,tb,u)+dir/max(dd,.01)*arc*1.6+vec3(.0001));
    l=mix(la,lb,u)*(1.+arc*min(dd*.25,1.4)*step(.0001,la+lb));w=mix(wa,wb,u);c=mix(ca,cb,u);
  }
  l*=uSize;w*=uSize;if(uK>0.&&uMode>1.5&&uMode<2.5){float q=mix(1.,.42,smoothstep(0.,.3,u)*(1.-smoothstep(.8,1.,u)));l*=q;w*=q;}
  /* few, large strokes: an eye that has just opened */
  if(uCoarse>0.){float keep=exp(-uCoarse*4.4);float on=smoothstep(keep*1.02+.0005,keep*.96,aS.w);float g=min(1./sqrt(keep),7.);g*=1.+.4*aS.x*uCoarse;l*=on*mix(1.,g,smoothstep(0.,.2,uCoarse));w*=on*mix(1.,g*1.15,smoothstep(0.,.2,uCoarse));}
  vec3 V=uCam-p;float dist=length(V);V/=max(dist,.001);
  vec3 W=cross(t,V);float wl=length(W);W=wl<.05?normalize(cross(V,vec3(.3,1.,.2))):W/wl;
  float lim=dist*.24;l=min(l,lim);w=min(w,lim*.5);w=max(w,step(.0001,w)*dist*uPx*.75);
  /* outside the picture, or behind the eyelids: nothing more to work out */
  if(uPhoto>=1.&&uStage<-5.&&uFall<=0.){vec4 h=uVP*vec4(p,1.);float m=max(l,w)*3.6,W1=max(h.w,0.)+m;if(l*w<=0.||h.w<-m||abs(h.x)>W1||abs(h.y-uCut.x*h.w)>min(uCut.y,1.+abs(uCut.x))*max(h.w,0.)+m){gl_Position=vec4(2.,2.,2.,1.);return;}
    if(uPortal>.5&&uCam.z<0.&&p.z>.5){float k=-uCam.z/(p.z-uCam.z);vec2 e=abs(uCam.xy+(p.xy-uCam.xy)*k)+max(l,w)*1.15*k;if(e.x<uOpen.x&&e.y<uOpen.y){gl_Position=vec4(2.,2.,2.,1.);return;}}}
  vec3 off=t*q.x*l+W*q.y*w;vec3 P=p+off;
  /* scene 5: photograph, points, grid, surface */
  if(uStage>-5.&&(uStageS<.5?ka:kb)<19.5){
    float st=uStage+(p.x)*uStageW+(aS.x-.5)*.16;float g1=1.,g2=smoothstep(1.62,1.95,st),g3=smoothstep(2.62,2.95,st);
    float dotSize=.013+.012*aS.y;vec3 Rt=normalize(cross(vec3(0.,1.,0.),V)),Up=cross(V,Rt);vec3 D=p+(Rt*q.x+Up*q.y)*dotSize*(1.+.2*dist*.1);
    float cs=uTurn.w;vec3 cell=(floor(p/cs)+.5)*cs;vec3 ax=vec3(0.),bx=vec3(0.),nn=vec3(0.);float f=floor(aS.z*3.);
    vec3 e=sign(uCam-cell);if(f<.5){nn.x=e.x;ax.y=1.;bx.z=1.;}else if(f<1.5){nn.y=e.y;ax.x=1.;bx.z=1.;}else{nn.z=e.z;ax.x=1.;bx.y=1.;}
    vec3 G=cell+(nn*.46+ax*q.x*.46+bx*q.y*.46)*cs;
    g1*=uStageM;g2*=uStageM;vec3 Q=mix(P,D,g1);Q=mix(Q,G,g2);P=mix(Q,P,g3);vQ=vec2(q);vF=g1*(1.-g3);
    float tone=f<.5?.62:f<1.5?1.12:.86;c*=mix(1.,tone,g2*(1.-g3));c=mix(c,c*.92+vec3(.02),g1*(1.-g2));vF=(g1*(1.-g2))+g2*(1.-g3)*2.;
  }else{vF=0.;vQ=q;}
  vec3 F0=P;
  if(uPhoto<1.){
    float m=uEye.z/(uEye.z-min(p.z,-.02));vec2 fl=(uEye+(p-uEye)*m).xy;float ins=(p.z<-.05&&abs(fl.x)<uOpen.x*1.06&&abs(fl.y)<uOpen.y*1.08)?1.:0.;
    float dl=ins>.5?clamp(smoothstep(0.,60.,-p.z)*.45+aS.z*.35,0.,1.):.42+.58*aS.z;float k=clamp(uPhoto*1.75-dl*.75,0.,1.);k=k*k*(3.-2.*k);
    vec3 F=flat3(P,off,aS,ins);vec3 R;
    if(ins>.5)R=mix(F,P,k);
    else{vec3 cp=vec3((aS.xy*2.-1.)*vec2(2.6,1.7),1.6+2.8*aS.z);R=mix(mix(F,cp+off*.4,k),mix(cp+off*.4,P,k),k);}
    R+=rnd(R*.35+aS.xyz*1.2)*sin(k*PI)*(.4+.9*aS.w)*clamp(length(R-uEye)*.12-.2,0.,1.4);
    float kk=uK<.5?ka:kb;if(kk>5.5&&kk<6.5&&uPhoto<.999){vec3 F2=F+vec3(-.1,.0,.55)*uPoke;F2=uEye+(F2-uEye)*(1.+.12*uPoke);R=mix(R,mix(F2,P,k),1.);}
    if(ins<.5&&k<=0.)R=vec3(0.,-90.,0.);
    /* of the strokes that would brush past the lens, a part draws in, and none of the others fills more than about a twelfth of the picture */
    if(uThin>0.){vec3 Fc=flat3(p,vec3(0.),aS,ins),cc=ins>.5?mix(Fc,p,k):mix(mix(Fc,vec3((aS.xy*2.-1.)*vec2(2.6,1.7),1.6+2.8*aS.z),k),mix(vec3((aS.xy*2.-1.)*vec2(2.6,1.7),1.6+2.8*aS.z),p,k),k);cc+=rnd(cc*.35+aS.xyz*1.2)*sin(k*PI)*(.4+.9*aS.w)*clamp(length(cc-uEye)*.12-.2,0.,1.4);float n=sqrt(l*w)*(ins>.5?k:k*(.8+.2*k))/max(length(uCam-cc),.01);R=mix(R,cc,aS.w<uThin?smoothstep(.07,.13,n):smoothstep(0.,.3,uThin)*(1.-min(1.,.24/n)));}
    P=R;F0=ins>.5?flat3(p,vec3(0.),aS,1.):R;
  }
  if(uFall>0.){float d=.15+.85*aS.w;float f=clamp((uFall*1.25-d*.98)/.27,0.,1.);if(f>0.){float gy=-2.55+aS.y*.05;vec3 o=P;float fall=f*f;P.y=mix(o.y,gy,fall);vec2 cc=(F0-o).xy;P.x+=sin(f*7.+aS.x*6.283)*.22*sin(f*PI)+(aS.x-.5)*1.5*fall-cc.x*fall*1.4;P.z+=.1*sin(f*PI)*2.+(.12+aS.z*aS.w*1.5)*fall-cc.y*fall*2.4;float hide=step(.42,fract(aS.x*17.+aS.z*3.))*smoothstep(.7,1.,f);P=mix(P,vec3(P.x,-90.,P.z),step(.5,hide));}}
  vec3 S1=(uVP*vec4(t,0.)).xyw,S2=(uVP*vec4(W,0.)).xyw;vL=vec2(dot(normalize(S1.xy+1e-5),uLS.xy),dot(normalize(S2.xy+1e-5),uLS.xy));
  float cell8=floor(aS.y*7.99);vec2 uv=q*.5+.5;uv.y=mix(uv.y,1.-uv.y,step(.5,aS.x));vUv=(vec2(mod(cell8,2.),floor(cell8*.5))+mix(vec2(.004,.02),vec2(.996,.98),uv))*vec2(.5,.25);
  vC=c*c*(c*.3+.7);vW=P;gl_Position=uVP*vec4(P,1.);if(l*w<=0.)gl_Position=vec4(2.,2.,2.,1.);
}`;
const PAINT_F = `
uniform sampler2D uTex;uniform vec3 uCam,uLS,uTint,uL,uLD;uniform vec2 uOpen;uniform float uPortal,uLit,uLitI,uGain,uCalm,uPix;uniform vec2 uCone;
varying vec2 vUv;varying vec3 vC;varying vec3 vW;varying vec2 vL;varying float vF;varying vec2 vQ;
void main(){
  vec2 jx=dFdx(vUv),jy=dFdy(vUv);vec4 t=texture2D(uTex,vUv);float a=(t.g-.5)/max(fwidth(t.g),.004)+.5;
  float sh=dot(t.ba*2.-1.,vL.yx);vec3 c=vC*(.8+.42*t.r)*max(1.+sh*1.25,.35)+vC*.5*pow(max(sh,0.),2.);
  if(vF>.001){float r=length(vQ);float d=(1.-r)/max(fwidth(r),.001)+.5;float e=max(abs(vQ.x),abs(vQ.y));if(vF<=1.){a=mix(a,d,smoothstep(.2,.7,vF));c=mix(c,vC*.95,vF);}else{float ed=smoothstep(.8,.9,e);a=1.;c=mix(vC*1.02,vC*1.7+vec3(.02),ed);}}
  if(a<=.02)discard;
  if(uPortal>.5&&vW.z>0.&&uCam.z<0.){vec3 d=vW-uCam;vec2 h=uCam.xy+d.xy*(-uCam.z/d.z);if(abs(h.x)<uOpen.x&&abs(h.y)<uOpen.y)discard;}
  c*=uTint*uGain;
  /* strokes that brush past the lens: the part of the picture one of them would fill at this size (the atlas cell is .5 x .25). The larger, the closer all come to one brightness; the hue and the marks of the bristles stay */
  if(uCalm>0.){float A=.125*uPix/max(abs(jx.x*jy.y-jx.y*jy.x),1e-9);float g=uCalm*smoothstep(.0015,.02,A);const vec3 Lu=vec3(.2126,.7152,.0722);float Y=max(dot(vC*uTint*uGain,Lu),.004),k=pow(.14/Y,.88*g);c*=k;c=mix(c,vec3(dot(c,Lu))*vec3(.93,.98,1.20),.42*g*smoothstep(1.,3.,k));}
  if(uLit<1.){vec3 d=uL-vW;float r2=dot(d,d);float s=smoothstep(uCone.x,uCone.y,dot(-d/sqrt(r2),uLD));c*=mix(vec3(1.,.86,.62)*s*uLitI*.34*r2/(r2+7.)/(1.+r2*.0042)+vec3(.012,.016,.03),vec3(1.),uLit);}
  gl_FragColor=vec4(c,clamp(a,0.,1.));
}`;
export class Paint {
  constructor(tex) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.instanceCount = N; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const s = new Uint16Array(N * 4); for (let i = 0, a = 77; i < s.length; i++) { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; s[i] = ((t ^ t >>> 14) >>> 0) / 4294967296 * 65535; } /* = seeded(77), written out */ g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4, true));
    this.u = { uTex: { value: tex }, uVP: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uEye: { value: new THREE.Vector3(0, .1, 3) }, uLS: { value: new THREE.Vector3(-.5, .8, 0) }, uCup: { value: new THREE.Vector3() }, uFacet: { value: new THREE.Vector3(1, 1, 1) }, uOpen: { value: new THREE.Vector2(...OPEN) }, uBox: { value: new THREE.Vector2(9, 9) }, uTurn: { value: new THREE.Vector4(0, 0, 0, .16) }, uCut: { value: new THREE.Vector2(0, 9) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uL: { value: new THREE.Vector3() }, uLD: { value: new THREE.Vector3(0, 0, -1) }, uCone: { value: new THREE.Vector2(.9, .95) } };
    for (const [k, v] of Object.entries({ uK: 0, uMode: 1, uTime: 0, uPhoto: 1, uPoke: 0, uPx: .001, uCoarse: 0, uSwirl: 1, uSize: 1, uStage: -9, uStageW: 0, uFall: 0, uFront: 99, uDay: 999, uStageM: 1, uStageS: 0, uPortal: 0, uLit: 1, uLitI: 1, uGain: 1, uCalm: 0, uThin: 0, uPix: 1e-6 })) this.u[k] = { value: v };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: PAINT_V, fragmentShader: PAINT_F, side: THREE.DoubleSide, alphaToCoverage: true });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.a = this.b = null;
  }
  use(a, b) {
    const g = this.g; if (this.a !== a) { this.a = a; const [p, t, c] = a.attrs(); g.setAttribute('aP', p); g.setAttribute('aT', t); g.setAttribute('aC', c); }
    b = b || a; if (this.b !== b) { this.b = b; const [p, t, c] = b.attrs(); g.setAttribute('bP', p); g.setAttribute('bT', t); g.setAttribute('bC', c); }
  }
}

/* ---------- the painted ground: colour by direction ---------- */
export const SKYF = `
uniform vec3 uTop,uMid,uLow,uTop2,uMid2,uLow2,uSea,uSea2,uSun,uSunC;uniform float uSunR,uGlow,uTile;
vec3 ground(vec3 d,sampler2D tile){
  float az=atan(d.x,d.z),el=asin(clamp(d.y,-1.,1.));vec2 uv=vec2(az/6.28318*8.,el*1.5);vec3 n=texture2D(tile,uv).rgb;vec3 n2=texture2D(tile,uv*vec2(2.,3.)+.37).rgb;
  float e=el+(n.b-.5)*.09*uTile;float sd=dot(normalize(d.xz+1e-5),normalize(uSun.xz));sd=smoothstep(-.35,1.,sd+(n.r-.5)*.3*uTile);
  vec3 up=mix(mix(uLow,uMid,smoothstep(.0,.26,e)),uTop,smoothstep(.16,.85,e));vec3 up2=mix(mix(uLow2,uMid2,smoothstep(.0,.26,e)),uTop2,smoothstep(.16,.85,e));
  vec3 c=mix(up2,up,sd);float a=acos(clamp(dot(d,uSun),-1.,1.));c+=uSunC*uGlow*(exp(-a*5.)*.55+exp(-a*16.)*.5);
  c=mix(mix(uSea2,uSea,sd*sd),c,smoothstep(-.012,.006,el));
  c*=1.+((n.b-.5)*.34+(n2.b-.5)*.22)*uTile;return c;
}`;
const GROUND_V = 'uniform mat4 uIV;varying vec3 vD;uniform vec3 uCam;void main(){vec4 p=uIV*vec4(position.xy,1.,1.);vD=p.xyz/p.w-uCam;gl_Position=vec4(position.xy,1.,1.);}';
export class Ground {
  constructor(tile) {
    this.u = { uIV: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, tile: { value: tile }, uSun: { value: new THREE.Vector3(0, .1, 1) }, uSunR: { value: .07 }, uGlow: { value: 1 }, uTile: { value: 1 }, uGain: { value: 1 } };
    for (const k of ['uTop', 'uMid', 'uLow', 'uTop2', 'uMid2', 'uLow2', 'uSea', 'uSea2', 'uSunC']) this.u[k] = { value: new THREE.Vector3() };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: GROUND_V, fragmentShader: `varying vec3 vD;uniform sampler2D tile;uniform float uGain;${SKYF}
      void main(){gl_FragColor=vec4(ground(normalize(vD),tile)*uGain,1.);}`, depthFunc: THREE.LessEqualDepth, depthWrite: false })); this.mesh.frustumCulled = false;
  }
}

/* ---------- solids and the torch ---------- */
const SOLID_V = 'varying vec3 vW,vN;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}';
const SOLID_F = `
varying vec3 vW,vN;varying vec2 vU;
uniform vec3 uCam,uL,uLD,uBase,uAmb,uAmbUp,uSunD,uSunK,uDoor;uniform vec2 uCone,uOpen;uniform float uDustN,uConeA,uI,uClip,uRough,uDust,uKind,uEnv,uBump,uTime,uRuler;uniform mat4 uLM;uniform sampler2D uSh,tile,uWord;uniform vec4 uCupA,uCupB,uWordR,uWash;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float sh1(vec3 q){return q.z-.0009<texture2D(uSh,q.xy).r?1.:0.;}
float shade(vec3 w,float r){vec4 h=uLM*vec4(w,1.);vec3 q=h.xyz/h.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float a=ign(gl_FragCoord.xy)*6.283;vec2 d=vec2(cos(a),sin(a))*r;vec2 e=vec2(-d.y,d.x);return .25*(sh1(vec3(q.xy+d,q.z))+sh1(vec3(q.xy-d,q.z))+sh1(vec3(q.xy+e*.5,q.z))+sh1(vec3(q.xy-e*.5,q.z)));}
/* the lens of a cheap torch: hot centre, faint rings, a soft rim */
float torch(vec3 w){vec3 d=w-uL;float c=dot(normalize(d),uLD);if(c<=uCone.x)return 0.;float o=acos(min(c,1.))/uConeA;float e=1.-smoothstep(.86,1.,o);return e*(.34+.8*exp(-o*o*5.)+.1*cos(o*19.)*exp(-o*1.4)+.16*smoothstep(.7,.86,o));}
void main(){
  vec3 V=uCam-vW;float dist=length(V);V/=dist;vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
  float t0=0.;
  if(uClip>.5&&uCam.z<0.){if(vW.z<0.)discard;vec3 d=vW-uCam;float k=-uCam.z/d.z;vec2 h=uCam.xy+d.xy*k;if(abs(h.x)>uOpen.x||abs(h.y)>uOpen.y)discard;t0=k*dist;}
  vec3 an=abs(N);vec2 uv=an.y>an.x&&an.y>an.z?vW.xz:an.x>an.z?vW.zy:vW.xy;vec3 tx=texture2D(tile,uv*.11).rgb,t2=texture2D(tile,uv*.47+.3).rgb;
  float wear=(tx.r-.5)*.5+(t2.g-.5)*.35+(t2.b-.5)*.14*uBump;vec3 alb=uBase*(1.+wear*(.7+.5*uBump));
  vec3 bt=vec3(t2.b-.5,t2.g-.5,tx.b-.5)*.28*uBump;N=normalize(N+bt-N*dot(bt,N));
  vec3 L=uL-vW;float r2=dot(L,L),r1=sqrt(r2);L/=r1;float nl=max(dot(N,L),0.);float tc=torch(vW);float s=tc*nl>0.?shade(vW+N*.012,.0011):0.;
  float word=0.;
  if(uKind>1.5&&uKind<2.5){ /* the table: the shadow of the cup is a sentence */
    vec4 h=uLM*vec4(0.);vec2 b=uCupA.xz;vec2 away=normalize(b-uL.xz);float hL=uL.y-uCupA.y;vec2 side=vec2(-away.y,away.x);vec2 r=vW.xz-b;float al=dot(r,away),sd=dot(r,side);
    vec2 w=vec2(1.-(al-uWordR.x)/uWordR.y,.5+sd/(uWordR.z*(1.+al*.11)));if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)word=texture2D(uWord,w).r*uWordR.w;
    s*=1.-word*.985;
    if(uRuler>0.){vec2 A=uCupA.xz,B=uCupB.xz,ab=B-A;float L2=length(ab);vec2 d=ab/L2;vec2 q=vW.xz-A-d*.33;L2-=.66;float x=dot(q,d),y=abs(dot(q,vec2(-d.y,d.x)));float on=step(0.,x)*step(x,L2*uRuler);float fw=fwidth(y)+.001;float ln=1.-smoothstep(.012,.012+fw,y);float tk=1.-smoothstep(.008,.008+fw,abs(fract(x/.5+.5)-.5)*.5);tk*=1.-smoothstep(.07,.07+fw,y);alb=mix(alb,vec3(.95,.24,.06)*1.3,max(ln,tk)*on);}
  }
  vec3 H=normalize(L+V);float m=mix(180.,7.,uRough);float sp=pow(max(dot(N,H),0.),m)*(m+2.)*.016*(1.-uRough*.75);float fr=pow(1.-max(dot(N,V),0.),5.);sp*=1.+fr*5.;
  vec3 tcol=vec3(1.,.80,.46);float fall=r2/(r2+7.)/(1.+r2*.0042);
  vec3 col=(alb*nl+sp)*tcol*tc*s*fall*uI;
  /* bounced light keeps the shadows from being holes; the open frame lets a little evening in */
  col+=alb*(uAmb+uAmbUp*(N.y*.5+.5));
  if(uDoor.x+uDoor.y>0.){vec3 o=vec3(0.,0.,0.)-vW;float d2=dot(o,o);o/=sqrt(d2);col+=alb*uDoor*max(dot(N,o),0.)*max(-o.z,0.)*3.2/(1.+d2*.55);}
  if(uEnv>0.){float k=max(dot(N,uSunD),0.);float ks=pow(max(dot(N,normalize(uSunD+V)),0.),26.);col+=(alb*(uSunK*(k*1.1+.12+.5*fr)+vec3(.10,.17,.26)*(N.y*.4+.6))+uSunK*ks*.35)*uEnv;}
  /* dust in the beam: samples gathered near the torch (equal angles) */
  if(uDust>0.){vec3 rd=-V;vec3 ro=uCam+rd*t0;float far=dist-t0;float tc0=dot(uL-ro,rd);float D=length(ro+rd*tc0-uL)+.02;float a0=atan(-tc0,D),a1=atan(far-tc0,D);float j=ign(gl_FragCoord.xy+3.7);float sum=0.;const float M=5.;
    for(float i=0.;i<M;i++){if(i>=uDustN)break;float th=mix(a0,a1,(i+j)/uDustN);vec3 p=uCam+rd*(t0+tc0+D*tan(th));float k=torch(p);if(k>.0){vec4 h=uLM*vec4(p,1.);vec3 q=h.xyz/h.w*.5+.5;k*=step(q.z,texture2D(uSh,q.xy).r);k*=.55+.9*texture2D(tile,p.xy*.13+p.z*.07+uTime*.004).g;k*=smoothstep(.2,3.,length(p-uL));}sum+=k;}
    col+=tcol*sum/uDustN*(a1-a0)/D*uDust*uI;}
  col=mix(col,uWash.rgb,uWash.a);gl_FragColor=vec4(col,1.);
}`;
export class Solids {
  constructor(tile) {
    this.sm = new THREE.WebGLRenderTarget(1024, 1024, { depthTexture: new THREE.DepthTexture(1024, 1024, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.lcam = new THREE.PerspectiveCamera(50, 1, .15, 60);
    const V = (...a) => ({ value: new THREE.Vector3(...a) });
    this.u = { uCam: V(), uL: V(), uLD: V(0, 0, -1), uAmb: V(), uAmbUp: V(), uSunD: V(0, 0, -1), uSunK: V(), uDoor: V(), uCone: { value: new THREE.Vector2(.9, .95) }, uOpen: { value: new THREE.Vector2(...OPEN) }, uConeA: { value: .5 }, uDustN: { value: 5 }, uI: { value: 1 }, uClip: { value: 0 }, uDust: { value: 0 }, uTime: { value: 0 }, uRuler: { value: 0 }, uLM: { value: new THREE.Matrix4() }, uSh: { value: this.sm.depthTexture }, tile: { value: tile }, uWord: { value: null }, uCupA: { value: new THREE.Vector4() }, uCupB: { value: new THREE.Vector4() }, uWordR: { value: new THREE.Vector4(0, 1, 1, 0) }, uWash: { value: new THREE.Vector4(0, 0, 0, 0) } };
    this.depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); this.scene = new THREE.Scene(); this.groups = {};
  }
  mat(base, o = {}) { return new THREE.ShaderMaterial({ uniforms: { ...this.u, uBase: { value: new THREE.Vector3(...base) }, uRough: { value: o.rough ?? .8 }, uKind: { value: o.kind ?? 0 }, uEnv: { value: o.env ?? 0 }, uBump: { value: o.bump ?? 1 }, ...(o.uniforms || {}) }, vertexShader: SOLID_V, fragmentShader: SOLID_F, side: o.side ?? THREE.DoubleSide }); }
  group(n) { if (!this.groups[n]) { this.groups[n] = new THREE.Group(); this.groups[n].visible = false; this.scene.add(this.groups[n]); } return this.groups[n]; }
  shadow(r) { // the torch is rounded to less than half a grain of the map: the map depends on nothing but the state, and holds while the torch hardly moves
    const u = this.u, c = this.lcam, q = (v, g) => Math.round(v / g) * g, L = u.uL.value.toArray().map(v => q(v, .001)), Q = u.uLD.value.toArray().map(v => q(v, .0004)), cast = []; this.scene.traverse(o => { if (o.isMesh && !o.userData.noShadow) cast.push(o); });
    const any = cast.some(o => { let v = true; for (let q = o; q && q !== this.scene; q = q.parent) v = v && q.visible; return v; }), key = any ? [Object.entries(this.groups).filter(([, g]) => g.visible).map(([n]) => n).join(), cast.map(o => o.visible ? 1 : 0).join(''), ...L, ...Q, u.uCone.value.x].join(' ') : 'none';
    if (this.kept && this.kept.key === key) { u.uLM.value.copy(this.kept.M); return; }
    this.kept = { key, M: new THREE.Matrix4() }; c.position.set(...L); c.fov = Math.min(150, Math.acos(u.uCone.value.x) * 2 * 57.2958 + 2); c.updateProjectionMatrix(); c.up.set(0, 1, 0); if (Math.abs(Q[1]) > .98) c.up.set(0, 0, 1); c.lookAt(L[0] + Q[0], L[1] + Q[1], L[2] + Q[2]); c.updateMatrixWorld();
    u.uLM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.kept.M.copy(u.uLM.value); const no = []; this.scene.traverse(o => { if (o.isMesh && o.userData.noShadow && o.visible) { o.visible = false; no.push(o); } });
    this.scene.overrideMaterial = this.depthMat; r.setRenderTarget(this.sm); r.clear(); r.render(this.scene, c); this.scene.overrideMaterial = null; no.forEach(o => { o.visible = true; });
  }
}
