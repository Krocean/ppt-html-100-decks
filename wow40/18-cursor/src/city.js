// Solid things of the glyph world: the city (every word of the page is a building), the name, the tower.
import * as THREE from 'three';
import { seeded, smooth } from './stage.js';
import nameJson from './name.json';
import { outlineShapes } from './fx.js';

export const NAME = { x0: 12, em: 36.7, ez: 47, base: 73, H: 21, D: 34 };
export const TOWER = { x: 157, z: 60, w: 5.5, d: 9, h: 66 };
export const UNIT = .2, FLOOR = .8, MONTH = 11;
export const TOWERS = [ // hundred million dollars; x = month since 2025-06
  { v: 5, x: 21, w: 9, z: 9 }, { v: 20, x: 8 * MONTH, w: 9, z: 9 }, { v: 40, x: 12 * MONTH - 1, w: 9, z: 9 }, { v: 99, x: 0, w: 18 }, { v: 293, x: 5 * MONTH, w: 18 }, { v: 600, x: 14 * MONTH, w: 18 }];
const TOWERS_X5 = 14 * MONTH;
export const FH = 12;
// page 7: time as length. One column of text = one hundredth of the time without AI.
export const P7 = 9.5, X7 = 92, ROWS7 = [[100, 1.8, 222], [76, 6.6, 338], [80, 6.6, 452], [119, 6.6, 588]]; // columns, height, px of the foot
export const fieldAt = i => { const r = Math.floor(i / 20), c = i % 20; const z = 14 - r * 15, sp = (70 - z) * .080; return [80 + (c - 9.5 + (r % 2 ? .25 : -.25)) * sp, z]; };
export const U = {
  uSun: { value: new THREE.Vector3(.4, .5, -.7) }, uSM: { value: new THREE.Matrix4() }, tSh: { value: null }, tMask: { value: null }, uShadow: { value: 1 },
  uRise: { value: 1 }, uTop: { value: 0 }, uName: { value: 1 }, uSel: { value: 0 }, uShock: { value: -1 }, uGone: { value: -1 }, uFog: { value: new THREE.Vector2(130, 400) }, uEye: { value: new THREE.Vector3() },
  uTower: { value: 1 }, uLit: { value: 1 }, uPit: { value: 1 }, uTime: { value: 0 }, uSwell: { value: 0 },
  uGrow: { value: [0, 0, 0, 0, 0, 0] }, uTilt: { value: 0 }, uMelt: { value: 0 }, uFall: { value: 0 }, uField: { value: 1 }, uBars: { value: [1, 1, 1, 1] }, uWide: { value: 1 }, uGlow: { value: 1 }, uShade: { value: .56 }, uFoot: { value: 0 }, tLight: { value: null }, uPlain: { value: 0 }
};
const COMMON = `
precision highp float; precision highp int;
uniform vec3 uSun,uEye; uniform mat4 uSM; uniform float uRise,uTop,uName,uSel,uShock,uGone,uTower,uLit,uPit,uTime,uSwell,uShadow; uniform vec2 uFog; uniform float uGrow[6]; uniform float uWide,uShade,uFoot; uniform float uBars[4]; uniform float uTilt,uMelt,uFall,uField,uGlow,uPlain; uniform sampler2D tLight;
float h21(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y*17.17);}
// the blow that runs through the ground when the name falls
float quake(vec2 p){ if(uShock<0.||uShock>1.) return 0.; float d=length((p-vec2(80.,60.))*vec2(.62,1.)); float r=uShock*330.; float x=(d-r)/15.; return exp(-x*x)*(1.-uShock)*13.*smoothstep(8.,40.,d+10.)-exp(-(x+2.)*(x+2.))*(1.-uShock)*3.; }
`;
const VBOX = `out vec3 wp; out vec3 wn; out vec2 fuv; flat out float kind; flat out float vB; flat out float vC; in vec4 iA; in vec4 iB;`;
const FRAG = `
precision highp sampler2D; in vec3 wp; in vec3 wn; in vec2 fuv; flat in float kind; flat in float vB; flat in float vC; out vec4 o; uniform sampler2D tSh,tMask;
float maskAt(vec2 p){ vec2 q=vec2((p.x-0.)/160.,1.-(p.y-30.)/60.); if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return 0.; return step(.5,texture(tMask,q).r); }
float shadow(vec3 p,vec3 n){ if(uShadow<.5) return 1.; vec4 q=uSM*vec4(p+n*.5,1.); vec3 s=q.xyz/q.w*.5+.5; if(s.x<.004||s.y<.004||s.x>.996||s.y>.996||s.z>1.) return 1.; float a=0.; for(int i=0;i<4;i++){ vec2 f=(vec2(float(i&1),float(i>>1))-.5)*.0009; a+=step(s.z-.0018,texture(tSh,s.xy+f).r);} return a*.25; }
void main(){
  vec3 n=normalize(wn); if(!gl_FrontFacing) n=-n; vec3 L=normalize(uSun); float d,blue=0.,red=0.; float ndl=max(dot(n,L),0.);
  if(kind<.5){ // ground
    if(uPit>.5&&maskAt(wp.xz)>.5) discard;
    float s=shadow(wp,vec3(0.,.2,0.)); d=mix(uShade,.0,s); d=mix(d,.02,uTop);
    float tb=uTower*uLit*exp(-length((wp.xz-vec2(${TOWER.x}.,${TOWER.z}.))*vec2(1.,1.))/7.); blue=smoothstep(.12,.4,tb); d=max(d,tb*.5);
    // the selection lies on the ground like a wash
    if(uSel>0.){ float e=step(160.-uSel*162.,wp.x)*step(36.,wp.z)*step(wp.z,76.5)*step(wp.x,152.); d=mix(d,.62,e); blue=max(blue,e); }
    float q=quake(wp.xz); d+=abs(q)*.05;
  } else if(kind<1.5){ // words
    float s=shadow(wp,n)*ndl; float top=step(.5,n.y);
    d=mix(mix(.80,.90,abs(n.z)),.07,min(1.,s*2.2)); if(top>.5) d=mix(.50,.02,min(1.,s*2.8));
    else { float fl=fract(wp.y*.5+.2), wx=fract((abs(n.z)>.5?wp.x:wp.z)*.42+kind); d+=(step(.5,fl)*step(.35,wx)-.4)*.16*(1.-.6*s); d+=.12*(1.-smoothstep(0.,2.5,wp.y)); }
    d=mix(d,top>.5?.60:.5,uTop);
  } else if(kind<2.5){ // the name: walls, tops, and the hole it leaves
    float top=step(.5,n.y);
    if(wp.y>.02){ float s=shadow(wp,n)*ndl; d=mix(.93,.20,min(1.,s*1.25)); if(top>.5) d=mix(.5,.03,min(1.,s*2.)); d=mix(d,top>.5?.92:.8,uTop);
      if(uSel>0.){ float e=step(160.-uSel*162.,wp.x); blue=e; d=mix(d,top>.5?.62:.93,e); } }
    else { float t=-wp.y/L.y; vec2 q=wp.xz+L.xz*t; float lit=maskAt(q)*ndl; float deep=clamp(-wp.y/${NAME.D}.,0.,1.); d=mix(.86,1.,smoothstep(0.,.12,deep)); d-=step(.62,fract(wp.y*.55+.2))*.22*(1.-smoothstep(0.,.4,deep)); d=mix(d,.10+deep*.7,min(1.,lit*1.4)); if(top>.5) d=.99;
      if(uSel>0.) { blue=step(160.-uSel*162.,wp.x); } }
  } else { // the tower: the one living thing
    float s=min(1.,shadow(wp,n)*ndl*1.6); float top=step(.5,n.y); d=mix(.90,.50,s); if(top>.5) d=.3; d+=(step(.82,fract(wp.y*.25))-.2)*.07; d=mix(d,.95,uTop); d=mix(d*.30,d,uLit); blue=1.; 
    float e=min(fuv.x,1.-fuv.x); if(e<.10) d=mix(d,1.,.5);
  }
  if(kind>3.5&&kind<4.5){ // floors: every floor is a line of text
    float s=min(1.,shadow(wp,n)*ndl*1.9), top=step(.5,n.y); d=mix(mix(.90,.74,step(.5,abs(n.x))),.10,s); if(top>.5) d=mix(.5,.02,s); float g=step(.62,h21(floor(vec2((abs(n.z)>.5?wp.x:wp.z)*1.3,vB*7.)))); d-=g*.16; if(fuv.y<.16) d*=.35; blue=vC; if(vC>.5) d=max(d,.72); }
  if(kind>4.5&&kind<5.5){ // night: here the value is light, not ink
    float top=step(.5,n.y); float up=wp.y/12.; d=mix((.05+.05*step(.5,abs(n.z)))*(.25+.95*up),1.,vC*uGlow); if(top>.5) d=mix(.30,.12,vC*uGlow); else if(abs(n.z)<.5) d*=1.-.75*vC; blue=vC*uGlow; }
  if(kind>6.5){ // columns of time
    if(n.z>.5){ d=.93-step(.58,h21(floor(vec2(wp.x*2.2,wp.y*1.25+vB*9.))))*.2; } else d=mix(.62,.10,min(1.,shadow(wp,n)*ndl*2.)); red=vC; blue=0.; }
  else if(kind>5.5){ vec2 q=vec2((wp.x+20.)/200.,(wp.z+90.)/150.); float l=0.; if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.) l=texture(tLight,q).r; d=l/(1.+2.2*l)*uGlow*.95; d*=1.-uFoot*smoothstep(16.2,19.5,wp.z); blue=1.; }
  float f=smoothstep(uFog.x,uFog.y,length(wp-uEye)); if(kind<2.5) d=mix(d,.0,f*(1.-uTop)); 
  o=vec4(clamp(d,0.,1.),blue,red,1.); }`;

function boxGeo() { // unit box standing on y = 0, without the bottom
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); const idx = [...g.index.array].filter((_, i) => Math.floor(i / 6) !== 3); g.setIndex(idx); return g;
}
const CITY = 21505; // so many random numbers go into the city of words; where it is not built, the generator starts behind them (each call only adds the same step to its seed)
export class City {
  /** old: the city of words with the name is shown on this page */
  constructor(page, old = true) {
    this.scene = new THREE.Scene(); const S = this.scene; const rnd = seeded(old ? 77 : 77 + Math.imul(CITY, 0x6D2B79F5) | 0), A = [], B = [];
    if (old) {
    const noise = (() => { const g = Array.from({ length: 4096 }, rnd); const at = (x, y) => g[((y & 63) << 6) + (x & 63)]; return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; })();
    const tall = (x, z) => { const dx = Math.max(0, 6 - x, x - 164), dz = Math.max(0, 36 - z); const dist = Math.hypot(dx, dz), far = smooth((dist - 2) / 60); const n = noise(x * .05 + 9, z * .05 + 40), m = noise(x * .4 + 3, z * .3 + 5); let h = 1 + far * (2.5 + 26 * n * n * (.25 + m)) + rnd() * 1.4; if (rnd() < .07 * far) h = h * 1.9 + 6; return Math.min(h, z < -40 && x > 125 && x < 150 ? 62 : 46 + (z + 60) * .02); };
    const put = (x, z, w, d, h) => { A.push(x + w / 2, z, w, d); B.push(h, rnd(), 0, 1); };
    // near the name every word is a low house; farther away every paragraph is a block
    for (let r = 0; r < 60; r++) { const z = r * 1.5 + .75; if (z < 25 || (z > 35 && z < 78)) continue; for (const [x, w] of page.rows[r].words) put(x, z, w - .3, 1.12, .7 + rnd() * (z > 78 ? 1.5 : 3)); }
    for (let z = -300, zi = 0; z < 128; z += 7.5, zi++) { const wide = 120 + (130 - z) * 1.1; let x = 80 - wide - rnd() * 8; while (x < 80 + wide) { const w = 5 + rnd() * 12, side = x + w < -3 || x > 167; if (z < 22 || side) { const back = z < 22; const hh = tall(x + w / 2, z); put(x, z, w, 5, back ? hh : x > 120 ? 1 + rnd() * 2 : Math.min(hh, 3 + hh * .4)); if (hh > 12 && rnd() < .6) put(x + w * .2, z, w * .55, 2.8, Math.min(hh * (1.12 + rnd() * .25), x > 122 ? 60 : 47)); } x += w + 2.2 + (rnd() < .16 ? 5 : 0); } }
    }
    this.count = A.length / 4;
    const g = boxGeo(), ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.attributes.position = g.attributes.position; ig.attributes.normal = g.attributes.normal; ig.attributes.uv = g.attributes.uv;
    ig.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); ig.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); ig.instanceCount = this.count;
    const mat = (vs, extra = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: COMMON + vs, fragmentShader: COMMON + FRAG, ...extra });
    const vBox = VBOX + `void main(){ vec3 p=position; float dl=h21(iA.xy); float r=clamp((uRise*1.5-dl*.5),0.,1.); r=1.-pow(1.-r,3.); float hh=iB.x*r;
      float gone=smoothstep(0.,1.,clamp((uGone*430.-(iA.y+260.)-dl*30.)/40.,0.,1.)); hh*=1.-gone; hh=max(hh,.02);
      wp=vec3(iA.x+p.x*iA.z,p.y*hh+quake(iA.xy)*step(.1,r),iA.y+p.z*iA.w); wn=normal; fuv=uv; kind=1.; vB=0.; vC=0.; if(gone>=1.) wp.y=-1.; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }`;
    const vPlain = (kind, body) => `out vec3 wp; out vec3 wn; out vec2 fuv; flat out float kind; flat out float vB; flat out float vC; void main(){ vec3 p=position; wn=normal; fuv=uv; kind=${kind}.; vB=0.; vC=0.; ${body} wp=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
    this.words = old ? new THREE.Mesh(ig, mat(vBox)) : new THREE.Object3D(); S.add(this.words);
    // ground
    const gg = new THREE.PlaneGeometry(1600, 1200); gg.rotateX(-Math.PI / 2); gg.translate(80, 0, -260); this.ground = new THREE.Mesh(gg, mat(vPlain(0, ''))); S.add(this.ground);
    // the name
    if (old) {
    const { shapes } = outlineShapes(THREE, nameJson), geos = shapes.map(s => new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 6 }));
    const pos = [], nor = [], uv = []; for (const q of geos) { const t = q.index ? q.toNonIndexed() : q; const P = t.attributes.position.array, N = t.attributes.normal.array; for (let i = 0; i < P.length; i += 3) { pos.push(NAME.x0 + P[i] * NAME.em, P[i + 2], NAME.base - P[i + 1] * NAME.ez); nor.push(N[i], N[i + 2], -N[i + 1]); uv.push(0, 0); } }
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ng.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.name = new THREE.Mesh(ng, mat(vPlain(2, `p.y=mix(-${NAME.D}.,${NAME.H}.,p.y); p.y=p.y>-1.? (uName>=0.? ${NAME.H}.*uName : -uName*-${NAME.D + 2}.) : p.y-3.;`))); S.add(this.name);
    this.pit = new THREE.Mesh(ng, mat(vPlain(2, `p.y=mix(-${NAME.D}.,-.01,p.y); if(wn.y>.5) p.y=-${NAME.D}.;`), { side: THREE.BackSide })); S.add(this.pit);
    } else S.add(this.name = new THREE.Object3D(), this.pit = new THREE.Object3D());
    const fl = new THREE.PlaneGeometry(170, 60); fl.rotateX(-Math.PI / 2); fl.translate(80, -NAME.D, 60); this.floor = new THREE.Mesh(fl, mat(vPlain(2, ''))); S.add(this.floor);
    // the tower
    const tg = boxGeo(); this.tower = new THREE.Mesh(tg, mat(vPlain(3, `p=vec3(${TOWER.x}.+p.x*${TOWER.w},p.y*max(.02,${TOWER.h}.*uTower)+quake(vec2(${TOWER.x}.,${TOWER.z}.))*.2,${TOWER.z}.+p.z*${TOWER.d}.);`))); S.add(this.tower);
    // six towers with the true proportions: 0.2 units = 100 million dollars. Floors are lines of text.
    const inst = (a, b) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k of ['position', 'normal', 'uv']) q.attributes[k] = g.attributes[k]; q.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); q.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); q.instanceCount = a.length / 4; return q; };
    const sa = [], sb = []; TOWERS.forEach((t, i) => { const n = Math.max(1, Math.round(t.v * UNIT / FLOOR)), fh = t.v * UNIT / n; for (let k = 0; k < n; k++) { const ww = t.w * (k % 9 === 8 ? .55 + rnd() * .3 : .86 + rnd() * .14); sa.push(t.x + (ww - t.w) / 2, t.z ?? 0, ww, t.w * .5); sb.push(k * fh, fh, i, rnd()); } });
    this.stack = new THREE.Mesh(inst(sa, sb), mat(VBOX + `void main(){ vec3 p=position; int id=int(iB.z+.5); float H=uGrow[id]; float y=iB.x, r=iB.w; float on=clamp((H-y)/(iB.y*3.),0.,1.); on=on*on*(3.-2.*on); vec3 q=vec3(iA.x+p.x*iA.z*on*uWide,y+p.y*iB.y*on,iA.y+p.z*iA.w*on*uWide); kind=4.; vB=r*61.+y; vC=id<3?1.:0.; wn=normal; fuv=vec2(uv.x,p.y);
      if(id==5){ float low=1.-smoothstep(4.,26.,y); float w=sin(uTime*1.7+y*.35+r*3.)*.5+sin(uTime*.9+y*.13)*.5; float m=uMelt*low; vec2 c=vec2(${TOWERS_X5}.,0.); vec2 e=q.xz-c; float sh=1.-m*(.25+.6*r); e*=sh; q.xz=c+e; q.x+=m*(r-.5)*9.+w*m*.5; q.z+=m*(fract(r*7.)-.5)*6.; q.y-=m*(1.6*r+.4)*step(.5,y);
        float a=uTilt*.0022*y; q.x+=y*a*.9+sin(uTime*.8)*uTilt*y*y*.00004; q.y-=y*a*a*.5;
        float f=uFall; vec2 v=vec2(q.x-(c.x-6.),q.y); float C=cos(f),Sn=sin(f); q.x=c.x-6.+v.x*C-v.y*Sn; q.y=v.x*Sn+v.y*C; wn=vec3(wn.x*C-wn.y*Sn,wn.x*Sn+wn.y*C,wn.z); }
      wp=q; gl_Position=on<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(wp,1.); }`)); S.add(this.stack);
    const ba = [], bb = []; ROWS7.forEach(([n, h, py], r) => { for (let j = 0; j < n; j++) { const hh = r ? h * (.80 + .20 * rnd()) : h; ba.push(j + .5, (360 - py) / P7, .84, 5); bb.push(hh, rnd(), r, j); } });
    this.bars = new THREE.Mesh(inst(ba, bb), mat(VBOX + `void main(){ int r=int(iB.z+.5); float len=r==0?100.:r==1?76.:r==2?80.:119.; float k=clamp(uBars[r]*1.6-iB.w/len*.6,0.,1.); k=1.-pow(1.-k,3.); vec3 p=position; wn=normal; fuv=uv; kind=7.; vB=iB.y; vC=r==3&&iB.w>99.5?1.:0.; wp=vec3(iA.x+p.x*iA.z,iA.y+p.y*iB.x*k,(p.z-.5)*iA.w); gl_Position=k<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(wp,1.); }`)); S.add(this.bars);
    const wg = new THREE.PlaneGeometry(700, 500); wg.translate(60, 0, -2.6); this.wall = new THREE.Mesh(wg, mat(vPlain(0, ''))); S.add(this.wall);
    // a hundred bars in the dark
    const fa = [], fb = []; for (let i = 0; i < 100; i++) { const q = fieldAt(i); fa.push(q[0], q[1], 1.42, 3.4); fb.push(FH, rnd(), 0, i); }
    const fg = inst(fa, fb); this.lit = new THREE.InstancedBufferAttribute(new Float32Array(100), 1); this.lit.setUsage(THREE.DynamicDrawUsage); fg.setAttribute('iL', this.lit); this.rise = new THREE.InstancedBufferAttribute(new Float32Array(100).fill(1), 1); this.rise.setUsage(THREE.DynamicDrawUsage); fg.setAttribute('iR', this.rise);
    this.field = new THREE.Mesh(fg, mat(VBOX + `in float iL; in float iR; void main(){ vec3 p=position; kind=5.; vB=iB.y; vC=iL; wn=normal; fuv=uv; wp=vec3(iA.x+p.x*iA.z,p.y*iB.x*iR,iA.y+p.z*iA.w); gl_Position=iR<=.001?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(wp,1.); }`)); S.add(this.field);
    this.nground = new THREE.Mesh(gg, mat(vPlain(6, ''))); S.add(this.nground);
    this.lm = new Float32Array(96 * 72); const lt = new THREE.DataTexture(new Uint8Array(96 * 72), 96, 72, THREE.RedFormat); lt.unpackAlignment = 1; lt.minFilter = lt.magFilter = THREE.LinearFilter; lt.needsUpdate = true; U.tLight.value = lt; this.lt = lt;
    S.children.forEach(m => { m.frustumCulled = false; });
    // where the ground is open: a mask of the name
    if (old) { const c = document.createElement('canvas'); c.width = 2048; c.height = 768; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 2048, 768); q.fillStyle = '#fff'; q.setTransform(12.8, 0, 0, 12.8, 0, -30 * 12.8); q.beginPath(); let X = NAME.x0;
    for (const gl of nameJson.glyphs) { for (const d of gl.d) { const x = i => X + d[i] * NAME.em, y = i => NAME.base - d[i] * NAME.ez; if (d[0] === 'M') q.moveTo(x(1), y(2)); else if (d[0] === 'L') q.lineTo(x(1), y(2)); else if (d[0] === 'Q') q.quadraticCurveTo(x(1), y(2), x(3), y(4)); else if (d[0] === 'C') q.bezierCurveTo(x(1), y(2), x(3), y(4), x(5), y(6)); else q.closePath(); } X += gl.adv * NAME.em; }
    q.fill(); const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; U.tMask.value = t; }
    // the sun's own view
    this.sun = new THREE.OrthographicCamera(-150, 150, 95, -95, 1, 520);
    const dt = new THREE.DepthTexture(1536, 1024); dt.minFilter = dt.magFilter = THREE.NearestFilter; this.sh = new THREE.WebGLRenderTarget(1536, 1024, { depthTexture: dt, depthBuffer: true }); U.tSh.value = dt; this.dt = dt;
  }
  only(...names) { for (const k of ['words', 'ground', 'name', 'pit', 'floor', 'tower', 'stack', 'field', 'nground', 'bars', 'wall']) this[k].visible = names.includes(k); }
  /** which bars glow (0..1 each) -> the light that lies on the ground */
  glow(vals) {
    let same = true; for (let i = 0; i < 100; i++) if (Math.abs(this.lit.array[i] - vals[i]) > .002) { same = false; break; } if (same) return; this.lit.array.set(vals); this.lit.needsUpdate = true;
    const d = this.lt.image.data; const on = []; for (let i = 0; i < 100; i++) if (vals[i] > .01) { const q = fieldAt(i); on.push(q[0], q[1], vals[i]); }
    for (let y = 0; y < 72; y++) for (let x = 0; x < 96; x++) { const wx = -20 + (x + .5) / 96 * 200, wz = -90 + (y + .5) / 72 * 150; let l = 0; for (let k = 0; k < on.length; k += 3) { const a = wx - on[k], b = (wz - on[k + 1]) * 1.1, r = a * a + b * b; l += on[k + 2] * 9 / (r + 11); } d[y * 96 + x] = Math.min(255, l * 255); } this.lt.needsUpdate = true;
  }
  light(gl, dir, cx = 84, cz = 40, cy = 0) {
    const c = this.sun; U.uSun.value.copy(dir).normalize(); const L = U.uSun.value; c.position.set(cx, cy, cz).addScaledVector(L, 260); c.up.set(0, 1, 0); c.lookAt(cx, cy, cz); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); U.uSM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const vis = [this.ground.visible, this.pit.visible, this.floor.visible, this.wall.visible, this.tower.visible]; this.ground.visible = this.pit.visible = this.floor.visible = this.wall.visible = this.tower.visible = false; // the caret is light: it throws no shadow
    U.tSh.value = null; gl.setRenderTarget(this.sh); gl.clear(); gl.render(this.scene, c); [this.ground.visible, this.pit.visible, this.floor.visible, this.wall.visible, this.tower.visible] = vis; U.tSh.value = this.dt;
  }
}
