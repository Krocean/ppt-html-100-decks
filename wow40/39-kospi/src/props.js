// two crowds of small things: the sand on the scale (page 4) and the boxes of borrowed money on the bridge (page 7)
import * as THREE from 'three';
import { U } from './world.js';
import { seeded } from './stage.js';
export const GR = 7.6, NG = 400;
export const UNIT = NG * Math.PI * GR * GR / 42.9;                       // px² per 1% of the market
export const stoneR = share => Math.sqrt(share * UNIT / 2 / Math.PI);
const HEAD = `precision highp float; uniform vec3 uRose,uInk,uUp,uDown,uGold; uniform sampler2D uTile; uniform float uPx,uDark,uTime;`;
const quad = n => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; };
export function sand() {
  const R = seeded(5), pts = []; let H = 150; const lay = h => { const o = []; for (let j = 0; ; j++) { const y = GR + j * GR * 1.735; if (y > h - GR) break; const w = 238 * Math.sqrt(1 - y / h), n = Math.max(1, Math.floor(w / GR + .5)); for (let i = 0; i < n; i++) o.push([(i - (n - 1) / 2) * GR * 2.02 + (j & 1 ? GR * .5 : -GR * .5), y]); } return o; };
  while (lay(H).length < NG) H += 1; lay(H).slice(0, NG).forEach(p => pts.push(p));
  const a = new Float32Array(NG * 4); pts.forEach((p, i) => a.set([p[0] + (R() - .5) * 1.2, p[1], R(), R()], i * 4)); const g = quad(NG); g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4));
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, uPl: { value: new THREE.Vector4() }, uK: { value: 1 }, uIn: { value: 1 }, uOut: { value: 0 }, uFrom: { value: new THREE.Vector3(-520, -200, 818) } },
    vertexShader: `precision highp float; uniform mat4 uV; uniform vec4 uPl; uniform float uK,uIn,uOut; uniform vec3 uFrom; in vec4 aP; out vec2 vQ,vN; out vec2 vR;
    void main(){ vec2 q=aP.xy*uK; q.x+=302.; q.y+=2.; float a=uPl.w,ca=cos(a),sa=sin(a); vec2 p=uPl.xy+mat2(ca,sa,-sa,ca)*q;
      float t=clamp(uIn*1.6-.6*(1.-aP.y/260.)*.0-.6*aP.z,0.,1.); float th=-.5+aP.w*1.2; vec2 s=uFrom.xy+uFrom.z*vec2(cos(th),sin(th)); float e=t*t*(3.-2.*t); vec2 c=vec2(mix(s.x,p.x,.75),p.y+330.+180.*aP.z); vec2 b=mix(mix(s,c,e),mix(c,p,e),e);
      b.x+=uOut*uOut*(260.+900.*aP.z); b.y-=uOut*uOut*(900.+500.*aP.w)-uOut*(1.-uOut)*160.; float r=${GR.toFixed(1)}*uK*smoothstep(0.,.12,uIn); vQ=position.xy*(1.+1.5/${GR.toFixed(1)}); vN=b; vR=vec2(r,aP.z); gl_Position=uV*vec4(b+vQ*r,0.,1.); if(uIn<.001||uOut>.999) gl_Position=vec4(9.); }`,
    fragmentShader: HEAD + `in vec2 vQ,vN,vR; out vec4 o; void main(){ float r=vR.x,px=uPx,d=length(vQ)*r; float a=clamp((r-d)*px+.5,0.,1.); if(a<.01) discard; float sh=dot(vQ,normalize(vec2(.62,-.78))); float ln=abs(fract((vQ.x*.6+vQ.y)*r/2.3)-.5)*2.3; float k=clamp((smoothstep(-.35,1.,sh)*1.25-ln)*px+.5,0.,1.); k=max(k,clamp((1.05-abs(d-r+.5))*px+.5,0.,1.)); vec3 ink=mix(uInk,mix(uGold*.8,uUp,step(.8,vR.y)),step(.6,vR.y)); vec3 c=mix(mix(uRose,vec3(1.,.97,.93),.55),ink,k); o=vec4(c,a); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 22; return mesh;
}
/** in the place of a crowd that this page never shows */
export const nobody = () => { const o = new THREE.Object3D(); o.visible = false; return o; };
export const BOX = 35;
export function boxes() {
  // 38.6 boxes piled on the deck, 6.3 falling under it
  const rows = [11, 9, 8, 6, 4], a = []; rows.forEach((n, j) => { for (let i = 0; i < n; i++) a.push([(i - (n - 1) / 2) * BOX, j, 1, 0]); }); a.push([BOX * -.2, 5, .6, 0]);
  const f = [[0, 0], [1.35, -.75], [2.5, .35], [-.55, -1.7], [.85, -2.35], [2.1, -1.75], [1.7, -3.2]]; f.forEach((p, i) => a.push([p[0] * 50, p[1] * 37, i === 6 ? .3 : 1, 1 + i]));
  const n = a.length, b = new Float32Array(n * 4); a.forEach((v, i) => b.set(v, i * 4)); const g = quad(n); g.setAttribute('aP', new THREE.InstancedBufferAttribute(b, 4)); const v4 = () => ({ value: new THREE.Vector4() });
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, uIn: { value: 1 }, uOut: { value: 0 }, uBr: v4(), uFall: { value: new THREE.Vector2(140, -146) } },
    vertexShader: `precision highp float; uniform mat4 uV; uniform vec4 uBr; uniform vec2 uFall; uniform float uIn,uOut,uTime; in vec4 aP; out vec2 vQ,vN; out vec3 vF;
    float deck(float x){ float u=clamp(x/640.,-1.,1.); return uBr.x-uBr.y*(1.-u*u)*(1.-.25*u*u); }
    void main(){ float B=${BOX}.; vec2 h=vec2(B*.5*aP.z,B*.5); vec2 c; float a=0.,vis=1.; if(aP.w<.5){ c=vec2(aP.x,deck(aP.x)+B*(aP.y+.5)+1.); float d=clamp(uIn*2.2-aP.y*.17-abs(aP.x)*.0008,0.,1.); c.y+=(1.-d)*(1.-d)*150.; h*=smoothstep(0.,.35,d); a=(1.-d)*(aP.x*.004+.5); vis=step(.001,d); a+=uOut*aP.x*.01; c.y-=uOut*uOut*(900.+aP.y*120.); c.x+=uOut*aP.x*1.2; }
      else { float d=clamp(uIn*1.9-.7-aP.w*.03,0.,1.); float e=1.-(1.-d)*(1.-d); c=uFall+vec2(aP.x,aP.y+(1.-e)*330.+7.*sin(uTime*.7+aP.w*2.1)); a=.35*sin(aP.w*2.4)+.10*sin(uTime*.45+aP.w); vis=smoothstep(0.,.1,d); c.y-=uOut*uOut*900.; }
      float ca=cos(a),sa=sin(a); vec2 q=position.xy*(h+3.); vQ=q; vF=vec3(h,aP.w); vN=c+mat2(ca,sa,-sa,ca)*q; gl_Position=uV*vec4(vN,0.,1.); if(vis<.01||uOut>.999) gl_Position=vec4(9.); }`,
    fragmentShader: HEAD + `in vec2 vQ,vN; in vec3 vF; out vec4 o; void main(){ vec2 h=vF.xy; vec2 q=abs(vQ)-h+.9; float d=max(q.x,q.y),px=uPx; float a=clamp((.9-d)*px+.5,0.,1.); if(a<.01) discard; bool fall=vF.z>.5; vec3 pap=fall?mix(uDown,vec3(.55,.70,.95),.62):mix(uRose,vec3(1.),.15); vec3 ink=uInk;
      float k=clamp((1.0-abs(d+.2))*px+.5,0.,1.); float inn=max(abs(vQ.x)-h.x+6.,abs(vQ.y)-h.y+6.); if(h.x>8.){ k=max(k,clamp((.5-abs(inn))*px+.5,0.,1.)); float cross=min(abs(vQ.x*h.y/h.x-vQ.y),abs(vQ.x*h.y/h.x+vQ.y)); if(inn<0.){ float ln=abs(fract((vQ.y-vQ.x)/3.)-.5)*3.; k=max(k,clamp((.25+.75*smoothstep(-1.,1.,(vQ.x-vQ.y)/h.y)-ln)*px+.5,0.,1.)); k*=smoothstep(1.4,2.4,cross); k=max(k,clamp((.55-abs(cross-1.9))*px+.5,0.,1.)); } }
      o=vec4(mix(pap,ink,k),a); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 24; return mesh;
}
