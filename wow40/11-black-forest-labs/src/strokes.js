// strokes.js : straight strokes with round ends, tens of thousands of them, painted by the graphics card into a texture.
// The same picture as stroke() on a canvas: the exact share of every pixel that the outline covers, one stroke over the other, only that nobody waits for it.
import * as THREE from 'three';

const VERT = /* glsl */`precision highp float; in vec4 iP,iQ; uniform vec2 uSize; uniform vec4 uCell; flat out vec4 vE[7],vC; flat out vec4 vM; flat out vec3 vL; vec2 E[14];
void put(int i,vec2 p){ E[i]=vec2(p.x,floor(p.y*4.+.5)*.25); }
/* half a circle around c, from +n over d to -n: two quadratic curves of two pieces, the one with the highest or lowest point is cut there */
void cap(int k,vec2 c,vec2 n,vec2 d){ put(k,c+n); int i=k+1; for(int s=0;s<2;s++){ vec2 a=s==0?n:d, b=s==0?d:-n, m=a+b; float t=a.y*b.y>0.?b.y/m.y:0.;
  if(t>0.){ vec2 p=mix(a,m,t), q=mix(m,b,t), h=mix(p,q,t); put(i,c+vec2(a.x+2.*p.x+h.x,a.y+3.*h.y)*.25); put(i+1,c+h); put(i+2,c+vec2(h.x+2.*q.x+b.x,3.*h.y+b.y)*.25); i+=3; }
  else { put(i,c+(a+2.*m+b)*.25); i++; } put(i,c+b); i++; } for(;i<k+7;i++) put(i,c-n); }
void main(){ int f=int(iQ.w+.5); vec2 d=iP.zw-iP.xy; float l=length(d); d=l>0.?d/l:vec2(1.,0.); vec2 n=vec2(d.y,-d.x);
  cap(0,iP.zw,n*iQ.y,(f&16)>0?vec2(0.):d*iQ.y); cap(7,iP.xy,-n*iQ.x,(f&8)>0?vec2(0.):-d*iQ.x); for(int i=0;i<7;i++) vE[i]=vec4(E[i*2],E[i*2+1]);
  float t=float(f&7), w=floor(uSize.x/uCell.x+.5); vec2 o=vec2(mod(t,w),floor(t/w+.001))*uCell.xy; vC=vec4(o+uCell.zw,o+uCell.xy-uCell.zw); vL=iQ.xyz; vM=iP;
  vec2 p=mix(iP.xy-d*(iQ.x+.9),iP.zw+d*(iQ.y+.9),position.x)+n*position.y*(max(iQ.x,iQ.y)+.9); gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0.,1.); }`;
const FRAG = /* glsl */`precision highp float; flat in vec4 vE[7],vC; flat in vec4 vM; flat in vec3 vL; uniform vec2 uSize; out vec4 o_;
float G(float x){ return x<0.?0.:x<1.?.5*x*x:x-.5; }
float side(vec2 p,vec2 q){ float a=clamp(p.y,0.,1.), b=clamp(q.y,0.,1.); if(a==b) return 0.; float k=(q.x-p.x)/(q.y-p.y), x=p.x+(a-p.y)*k, y=p.x+(b-p.y)*k; return (b-a)*(abs(y-x)<.02?clamp((x+y)*.5,0.,1.):(G(y)-G(x))/(y-x)); }
void main(){ vec2 o=vec2(floor(gl_FragCoord.x),uSize.y-1.-floor(gl_FragCoord.y)); if(o.x<vC.x||o.y<vC.y||o.x>=vC.z||o.y>=vC.w) discard; float s=side(vE[6].zw-o,vE[0].xy-o)+side(vE[3].xy-o,vE[3].zw-o); // the two long sides; the round ends only where they are near, else they are cut straight
  if(distance(vM.zw,o+.5)<vL.y+.9){ s+=side(vE[0].xy-o,vE[0].zw-o)+side(vE[0].zw-o,vE[1].xy-o)+side(vE[1].xy-o,vE[1].zw-o)+side(vE[1].zw-o,vE[2].xy-o)+side(vE[2].xy-o,vE[2].zw-o)+side(vE[2].zw-o,vE[3].xy-o); } else s+=side(vE[0].xy-o,vE[3].xy-o);
  if(distance(vM.xy,o+.5)<vL.x+.9){ s+=side(vE[3].zw-o,vE[4].xy-o)+side(vE[4].xy-o,vE[4].zw-o)+side(vE[4].zw-o,vE[5].xy-o)+side(vE[5].xy-o,vE[5].zw-o)+side(vE[5].zw-o,vE[6].xy-o)+side(vE[6].xy-o,vE[6].zw-o); } else s+=side(vE[3].zw-o,vE[6].zw-o);
  float a=floor(abs(s)*255.+.5); if(a<1.) discard; o_=vec4(floor(255.*(a+1.)/256.),floor(vL.z*(a+1.)/256.),0.,floor(255.*(a+1.)/256.))/255.; }`;

/** a picture of W x H, black, divided into cells of cw x ch with a margin that stays free: { line, chain, done } */
export function strokes(gl, W, H, cw, ch, mx, my, o = {}) {
  const N = 1 << 16, A = new Float32Array(N * 4), B = new Float32Array(N * 4), g = new THREE.InstancedBufferGeometry(), a = new THREE.InstancedBufferAttribute(A, 4), b = new THREE.InstancedBufferAttribute(B, 4); let n = 0, cell = 0, x0 = 0, y0 = 0;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iP', a); g.setAttribute('iQ', b); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { uSize: { value: new THREE.Vector2(W, H) }, uCell: { value: new THREE.Vector4(cw, ch, mx, my) } }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false;
  const S = new THREE.Scene(), cam = new THREE.Camera(), rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: o.aniso || 1 }); S.add(m);
  gl.setRenderTarget(rt); gl.setClearColor(0, 1); gl.clear(true, false, false);
  const flush = () => { if (!n) return; g.instanceCount = n; a.clearUpdateRanges(); b.clearUpdateRanges(); a.addUpdateRange(0, n * 4); b.addUpdateRange(0, n * 4); a.needsUpdate = b.needsUpdate = true; gl.setRenderTarget(rt); gl.render(S, cam); n = 0; };
  /** r0, r1: half the width at both ends; flat: 1 the start, 2 the end is cut straight */
  const line = (ax, ay, bx, by, r0, r1, light, flat = 0) => { const i = n * 4; A[i] = ax + x0; A[i + 1] = ay + y0; A[i + 2] = bx + x0; A[i + 3] = by + y0; B[i] = r0; B[i + 1] = r1; B[i + 2] = light; B[i + 3] = cell + flat * 8; if (++n === N) flush(); };
  return {
    line, cell(i, dx = 0, dy = 0) { cell = i; const w = Math.round(W / cw); x0 = i % w * cw + dx; y0 = Math.floor(i / w) * ch + dy; },
    done() { flush(); gl.setRenderTarget(null); m.material.dispose(); g.dispose(); return rt; }
  };
}
