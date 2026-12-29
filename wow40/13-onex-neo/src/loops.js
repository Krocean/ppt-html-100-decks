// the very close view: real loops of yarn, drawn through each other one by one
import * as THREE from 'three';
import { yarn, G, PAGE } from './knit.js';
import { seeded } from './stage.js';
export const LH = .80; // height of a row, in stitch widths
const PARS = `varying float vFd;attribute vec2 yv;attribute vec3 iId;attribute vec3 iCol;varying vec2 vYv;varying vec3 vC;uniform float uPr,uRad,uCurve;uniform vec2 uWin;
float ez(float u){u=clamp(u,0.,1.);float w=1.-pow(1.-u,3.);return w+sin(u*3.14159)*.10*u;}
vec3 lp(float t,vec3 id,float m,float far){float T=t*6.2831853;vec3 q;float j=fract(sin(id.x*12.7+id.y*78.3)*4375.5)-.5;
 q.x=id.x+t-.5+.118*m*sin(2.*T);q.y=id.y*${LH.toFixed(2)}-.60+m*(.60+j*.03)*(1.-cos(T));q.z=-.20*m*cos(2.*T)+(1.-m)*.30;
 q.z+=far*far*.022;q.y+=far*far*.0105;q.z-=q.x*q.x*uCurve;return q;}
float mm(){return ez(uPr-iId.z);}
float ff(){return max(0.,iId.z-uPr);}
void frm(float t,out vec3 c,out vec3 n,float a){float m=mm(),f=ff()+(iId.z>uPr?t-.5:0.);f=max(0.,f);c=lp(t,iId,m,f);vec3 d=lp(t+.004,iId,m,f)-lp(t-.004,iId,m,f);d=normalize(d);vec3 b=normalize(cross(d,vec3(0.,0.,1.)));vec3 e=cross(b,d);n=b*cos(a)+e*sin(a);}
`;
export function makeLoops(cols, rows, colour) {
  if (PAGE.away) return Object.assign(new THREE.Group(), { window() { }, u: null, hair: null });
  const id = [], col = [], c = new THREE.Color();
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { id.push(i - cols / 2 + .5, r, r * cols + (r % 2 ? cols - 1 - i : i)); c.set(colour(i, r)); col.push(c.r, c.g, c.b); }
  const u = { uPr: { value: 0 }, uRad: { value: .175 }, uCurve: { value: 0 }, uWin: { value: new THREE.Vector2(0, 1e9) }, uFade: { value: 1 } };
  const mat = yarn({ color: '#ffffff', key: 'loop', depth: .62, fibre: 2.1, sheen: .6, uniforms: u, vary: 'varying vec3 vC;varying float vFd;uniform float uFade;', tint: `if(uFade<.999&&vFd>uFade*1.7)discard;diffuseColor.rgb*=vC;`,
    vertex: { pars: PARS, normal: `vec3 lc,ln;frm(yv.x,lc,ln,yv.y);vec3 objectNormal=ln;`, begin: `float ls=yv.x*15.+iId.x*15.;float lk,lx;float lh=plyH(yv.y,ls,uPly.x,uPly.y,lk,lx);vec3 transformed=lc+ln*uRad*(1.+(lh-.75)*.30)*step(iId.z,uPr+5.);vYv=vec2(ls,yv.y);vC=iCol;vFd=length(vec2(iId.x/20.,(iId.y-19.)/13.))+.25*fract(sin(iId.z*12.9898)*43758.5);` } });
  const dm = new THREE.MeshDepthMaterial(); dm.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFade;\n' + PARS).replace('#include <begin_vertex>', 'vec3 lc,ln;frm(yv.x,lc,ln,yv.y);vec3 transformed=lc+ln*uRad*.95*step(iId.z,uPr+5.);vYv=yv;vC=iCol;if(uFade<.999&&length(vec2(iId.x/20.,(iId.y-19.)/13.))+.25*fract(sin(iId.z*12.9898)*43758.5)>uFade*1.7)transformed=vec3(0.,-9e3,0.);'); }; dm.customProgramCacheKey = () => 'loopd';
  const mk = (ts, as) => { const g = new THREE.InstancedBufferGeometry(), y = [], ix = []; for (let i = 0; i <= ts; i++) for (let j = 0; j <= as; j++) { y.push(i / ts, j / as * 6.28318531); if (i < ts && j < as) { const a = i * (as + 1) + j, b = a + as + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(y.length / 2 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(y.length / 2 * 3), 3)); g.setAttribute('yv', new THREE.BufferAttribute(new Float32Array(y), 2)); g.setIndex(ix); return g; };
  const group = new THREE.Group(), ID = new Float32Array(id), CO = new Float32Array(col);
  /** a window of the stitches: only what the camera can see */
  const part = (g, max, rad) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), b = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iId', a); g.setAttribute('iCol', b); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.customDepthMaterial = dm; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; group.add(m); return { m, a, b, max }; };
  const hi = part(mk(84, 20), 150), lo = part(mk(30, 8), cols * rows);
  // wool haze: loose hairs on every loop
  const HN = 26, HS = 5, r = seeded(11), hy = [], hk = []; for (let i = 0; i < HN; i++) { const t = r(), a = r() * 6.283, s = r(), q = r(); for (let k = 0; k < HS; k++) for (const e of [k, k + 1]) { hy.push(t, a); hk.push(e / HS, s, q); } }
  const hg = new THREE.InstancedBufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hy.length / 2 * 3), 3)); hg.setAttribute('yv', new THREE.BufferAttribute(new Float32Array(hy), 2)); hg.setAttribute('hk', new THREE.BufferAttribute(new Float32Array(hk), 3)); hg.setAttribute('iId', lo.a); hg.setAttribute('iCol', lo.b);
  const hs = { ...u, uA: { value: .5 }, uL: G.uL, uLc: G.uLc, uAm: G.uAm };
  const hm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: hs, vertexShader: PARS + `attribute vec3 hk;varying float vK;varying vec3 vN,vV;void main(){vec3 c,n;frm(yv.x,c,n,yv.y);float k=hk.x;vec3 s=normalize(vec3(sin(hk.y*40.+iId.x*3.),cos(hk.z*37.+iId.y*5.),sin(hk.z*19.+iId.x)));vec3 p=c+n*uRad*.98+(n*(k*.9-k*k*.45)+s*k*.8)*(.05+hk.y*hk.y*.22);vK=k;vC=iCol;vYv=yv;vN=n;vec4 w=modelMatrix*vec4(p,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;if(iId.z>uPr+4.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying float vK;varying vec3 vN,vV,vC;varying vec2 vYv;uniform vec3 uL,uLc,uAm;uniform float uA,uFade;void main(){float l=clamp(dot(vN,uL)*.7+.3,0.,1.);float rim=pow(1.-abs(dot(vN,vV)),2.);gl_FragColor=vec4(vC*(uAm+uLc*l*.4)*(1.+rim),uA*uFade*(1.-vK*.7)*(.35+.65*rim));}` });
  const hair = new THREE.LineSegments(hg, hm); hair.frustumCulled = false; hair.renderOrder = 6; group.add(hair);
  let key = '';
  /** x0..x1, y0..y1: columns (from the middle) and rows in view */
  group.window = (x0, x1, y0, y1, near) => {
    const k = [x0, x1, y0, y1].map(Math.floor).join() + near; if (k === key) return; key = k; let n = 0; const P = near ? hi : lo, o = near ? lo : hi;
    for (let r = Math.max(0, Math.floor(y0)); r < Math.min(rows, Math.ceil(y1)); r++) for (let i = Math.max(0, Math.floor(x0 + cols / 2)); i < Math.min(cols, Math.ceil(x1 + cols / 2)); i++) { if (n >= P.max) break; const s = (r * cols + i) * 3; for (let q = 0; q < 3; q++) { P.a.array[n * 3 + q] = lo.a.array[n * 3 + q] = ID[s + q]; P.b.array[n * 3 + q] = lo.b.array[n * 3 + q] = CO[s + q]; } n++; }
    P.a.needsUpdate = P.b.needsUpdate = lo.a.needsUpdate = lo.b.needsUpdate = true; P.m.geometry.instanceCount = n; o.m.geometry.instanceCount = 0; o.m.visible = false; P.m.visible = true; hg.instanceCount = near ? n : Math.min(n, 700);
  };
  group.u = u; group.hair = hair; return group;
}
