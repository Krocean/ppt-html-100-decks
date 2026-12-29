// core.js : renderer, shared light, soft shadows cast on the sheet, lens blur + finish, camera, text laid on the sheet
import * as THREE from 'three';
import { quad } from './fx.js';
export { THREE };
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lin = h => { const c = new THREE.Color(h); return V3(c.r, c.g, c.b); };
export const COL = { paper: lin('#EFE5D3'), shade: lin('#CDBFA6'), ink: lin('#1C1814'), vine: lin('#41603B'), seal: lin('#B5482C') };

export const U = { // shared by every material
  uL: { value: V3(-.6, -.3, .7) }, uSun: { value: V3(1, 1, 1) }, uAmb: { value: V3(.3, .3, .3) }, uBounce: { value: V3(.3, .25, .2) },
  uCam: { value: V3() }, uTime: { value: 0 }, uFocus: { value: 1000 }, uAper: { value: 0 }, uHaze: { value: V3(1, 1, 1) }, uHazeD: { value: new THREE.Vector2(1e5, 2e5) },
  tSh: { value: null }, uShC: { value: new THREE.Vector4(0, 0, 900, 900) }, uShOn: { value: 1 }, uSoft: { value: 1 }, tN: { value: null }, uFire: { value: new THREE.Vector4(0, 0, 0, 0) }, tG: { value: null }, uG: { value: new THREE.Vector4(0, 0, 1, 1) }, uGobo: { value: new THREE.Vector4(0, 0, 900, 0) }, uRefl: { value: 0 }, uGlow: { value: 0 }
};
export const COMMON = /* glsl */`
precision highp float;
uniform vec3 uL,uSun,uAmb,uBounce,uCam,uHaze;uniform vec2 uHazeD;uniform float uTime,uFocus,uAper,uShOn,uSoft;uniform sampler2D tSh,tN,tG;uniform vec4 uShC,uFire,uG,uGobo;uniform float uRefl;
const vec3 INK=vec3(.0116,.0091,.0070);
const vec3 PAPER=vec3(.863,.783,.651);
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float coc(float d){return clamp((abs(d-uFocus)/d-.02)*uAper,0.,1.);}
// height of what stands between a point and the sun (map of the sheet, thrown along the light)
float shAt(vec2 q){vec2 u=(q-uShC.xy)/uShC.zw*.5+.5;if(u.x<=0.||u.y<=0.||u.x>=1.||u.y>=1.)return 0.;return texture2D(tSh,u).r;}
// the window the sun comes through: soft edged panes of light on the sheet. uGobo = centre, size, strength
float gobo(vec2 q){if(uGobo.w<=0.)return 1.;vec2 d=(q-uGobo.xy)/uGobo.z;vec2 l=normalize(uL.xy);vec2 e=vec2(dot(d,l),dot(d,vec2(-l.y,l.x)));e.x*=.62;
  float s=.035;float w=smoothstep(1.02+s,1.02-s,abs(e.y))*smoothstep(1.6+s*3.,1.6-s*3.,abs(e.x));
  float m=smoothstep(.03-s*.6,.03+s*.9,abs(abs(e.y)-.34))*smoothstep(.05-s,.05+s*1.4,abs(e.x+.35));
  float n=texture2D(tN,q/2300.+vec2(uTime*.0016,0.)).r;float lf=smoothstep(.40,.56,n+.10*texture2D(tN,q/620.+uTime*.003).b);
  return mix(1.,.10+.90*w*mix(.25,1.,m)*mix(.55,1.,lf),uGobo.w);}
vec2 gSl=vec2(0.);void slope(vec3 N){vec2 g=-N.xy*uL.z/max(dot(N,uL),.12);gSl=g/max(1.,length(g)/2.4);}
float sunlit(vec3 P,float bias){
  vec2 q=P.xy-uL.xy/uL.z*P.z;float gb=gobo(q);
  if(uShOn<.5)return gb;float a=ign(gl_FragCoord.xy)*6.2832,b=0.,n=0.;
  float r=uSoft*36.;
  for(int i=0;i<5;i++){float f=(float(i)+.5)/5.;float t=a+float(i)*2.3999;vec2 o=vec2(cos(t),sin(t))*sqrt(f)*r;float h=shAt(q+o)-P.z-dot(gSl,o);if(h>bias){b+=h;n+=1.;}}
  if(n<.5)return gb;
  b/=n;r=clamp(b*.085*uSoft,1.8,36.);float s=0.;
  for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float t=a+1.+float(i)*2.3999;vec2 o=vec2(cos(t),sin(t))*sqrt(f)*r;float h=shAt(q+o)-P.z-dot(gSl,o);s+=1.-clamp((h-bias)/max(b*.6,1.)*1.2-.25,0.,1.);}
  return s/10.*gb;
}
vec3 envc(vec3 r,float rough){ // the room: a tall window by the sun, a dim ceiling, the sheet below
  vec3 warm=uSun/max(max(uSun.r,uSun.g),.001);
  float up=r.z;
  vec3 c=mix(uBounce*.9,uAmb*1.15,smoothstep(-.35-rough*.4,.25+rough*.4,up));
  c*=mix(1.,.35,smoothstep(.2,1.,up)*(1.-rough));
  vec3 w=normalize(vec3(uL.xy*1.2,uL.z*.75+.1));float d=dot(r,w);
  c+=warm*dot(uSun,vec3(.33))*1.5*smoothstep(.86-rough*.6,.97+rough*.2,d)/(1.+rough*5.);
  float band=abs(r.x*.8+r.y*.35-.25);c+=uAmb*1.6*smoothstep(.10+rough*.3,.0,band)*smoothstep(-.35,.15,up)*(1.-rough*.6);
  return c;
}
// what a ray that goes down sees: the lit sheet, with the big word on it
vec3 sheetSeen(vec3 P,vec3 r,float rough){vec3 c=PAPER*(uSun*uL.z*.62+uAmb);if(r.z>=-.01)return mix(uBounce,uAmb,.5)*1.6;float t=P.z/-r.z;vec2 q=P.xy+r.xy*t;
  if(uRefl>0.){vec2 u=(q-uG.xy)/uG.zw*.5+.5;float s=-44.;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.)s=(texture2D(tG,vec2(u.x,1.-u.y)).r-.50196)*88.;float w=4.+rough*t*.16;c*=1.-uRefl*.93*smoothstep(-w,w,s)*exp(-t/2200.);}
  c*=mix(.62,mix(.35,1.,gobo(q)),exp(-t/420.));return mix(c,mix(uBounce,uAmb,.5)*1.6,smoothstep(150.,1500.,t));}
float ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d);}
uniform float uGlow;vec3 sky(vec3 d){float s=max(dot(d,uL),0.);return uHaze*(1.+uGlow*(.55*pow(s,6.)+1.1*pow(s,60.)+5.*smoothstep(.9985,.9992,s)));}
vec3 haze(vec3 c,vec3 P){vec3 d=P-uCam;float l=length(d);return mix(c,sky(d/l),smoothstep(uHazeD.x,uHazeD.y,l));}
`;

export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
    r.autoClear = true; r.setClearColor(0, 1); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = true;
    const half = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 16 / 9, 4, 14000);
    this.main = new THREE.WebGLRenderTarget(4, 4, { type: half, samples: 4 });
    this.mips = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { type: half, depthBuffer: false }));
    this.sh = new THREE.WebGLRenderTarget(1280, 1280, { type: half, format: THREE.RGBAFormat, depthBuffer: true, generateMipmaps: false }); U.tSh.value = this.sh.texture;
    this.shScene = new THREE.Scene(); this.shCam = new THREE.Camera(); this.casters = [];
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD;void main(){vec4 a=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vD=transpose(mat3(viewMatrix))*(a.xyz/a.w);gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: COMMON + 'varying vec3 vD;void main(){gl_FragColor=vec4(sky(normalize(vD)),1.);}' })); bg.frustumCulled = false; bg.renderOrder = -9; this.scene.add(bg);
    this.down = quad(THREE, `uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,vUv)*4.;a+=texture2D(t,vUv+px)+texture2D(t,vUv+px*vec2(-1.,1.))+texture2D(t,vUv+px*vec2(1.,-1.))+texture2D(t,vUv-px);a/=8.;gl_FragColor=vec4(min(a.rgb,vec3(12.)),a.a);}`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.fin = quad(THREE, `uniform sampler2D a,m0,m1,m2,m3;uniform float time,vig,glow,black,dofOn;uniform vec3 tint;
      vec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
      float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec4 s=texture2D(a,vUv);vec4 b0=texture2D(m0,vUv),b1=texture2D(m1,vUv),b2=texture2D(m2,vUv),b3=texture2D(m3,vUv);
      vec3 c=s.rgb;if(dofOn>.5){float k=max(s.a,max(b0.a*.9,b1.a*.8));c=mix(c,b0.rgb,smoothstep(.06,.24,k));c=mix(c,b1.rgb,smoothstep(.2,.48,k));c=mix(c,b2.rgb,smoothstep(.42,.75,k));c=mix(c,b3.rgb,smoothstep(.72,1.,k));}
      c+=max(b2.rgb+b3.rgb-1.75,vec3(0.))*glow*.5;
      vec2 q=vUv-.5;c*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.45);c*=tint;
      c=max(c,vec3(0.));vec3 x=max(c-.62,vec3(0.));c=min(c,vec3(.62))+.38*(1.-exp(-x/.42)); // shoulder
      c=srgb(c);float g=h2(gl_FragCoord.xy+fract(floor(time*12.)*.137)*91.);c+=(g-.5)*.018;c+=(h2(gl_FragCoord.yx+7.)-.5)/255.;
      gl_FragColor=vec4(mix(c,vec3(.200,.128,.078),black),1.);}`, { a: { value: null }, m0: { value: null }, m1: { value: null }, m2: { value: null }, m3: { value: null }, time: { value: 0 }, vig: { value: .5 }, glow: { value: 0 }, black: { value: 0 }, dofOn: { value: 1 }, tint: { value: V3(1, 1, 1) } });
  }
  resize(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); if (this.w === w) return; this.w = w; this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.main.setSize(w, h); this.mips.forEach((m, i) => m.setSize(w >> (i + 1), h >> (i + 1))); }
  setCam(c) { // {x,y,z, d, pitch, yaw, roll, fov}: pitch from straight above
    const p = this.cam, sp = Math.sin(c.pitch), cp = Math.cos(c.pitch), sy = Math.sin(c.yaw), cy = Math.cos(c.yaw);
    p.position.set(c.x + c.d * sp * sy, c.y - c.d * sp * cy, c.z + c.d * cp); p.up.set(-sy, cy, 0); if (c.pitch > .5) p.up.set(0, 0, 1); p.lookAt(c.x, c.y, c.z); p.rotateZ(c.roll || 0);
    if (c.sx || c.sy) { p.translateX(c.sx || 0); p.translateY(c.sy || 0); }
    if (p.fov !== c.fov) { p.fov = c.fov; p.updateProjectionMatrix(); } p.updateMatrixWorld(true); U.uCam.value.copy(p.position);
    this.pv = new THREE.Matrix4().multiplyMatrices(p.projectionMatrix, p.matrixWorldInverse);
  }
  /** css matrix that lays an element (origin top left, px) on a plane: O = world point, ux = right, vy = down, one px = one world unit * s */
  lay(O, ux, vy) {
    const e = this.pv.elements, col = (v, w) => [0, 1, 3].map(r => e[r] * v.x + e[4 + r] * v.y + e[8 + r] * v.z + w * e[12 + r]);
    const f = c => [(c[0] + c[2]) * 640, (c[2] - c[1]) * 360, c[2]], A = f(col(ux, 0)), B = f(col(vy, 0)), C = f(col(O, 1)), k = 1 / (Math.abs(C[2]) || 1), n = v => (v * k).toFixed(7);
    return `matrix3d(${n(A[0])},${n(A[1])},0,${n(A[2])},${n(B[0])},${n(B[1])},0,${n(B[2])},0,0,1,0,${n(C[0])},${n(C[1])},0,${n(C[2])})`;
  }
  project(v) { const q = v.clone().applyMatrix4(this.pv); return [(q.x + 1) * 640, (1 - q.y) * 360]; }
  render(o) {
    const r = this.r;
    if (U.uShOn.value > .5) { r.setRenderTarget(this.sh); r.setClearColor(0, 0); r.clear(); r.render(this.shScene, this.shCam); }
    r.setClearColor(new THREE.Color(U.uHaze.value.x, U.uHaze.value.y, U.uHaze.value.z), 1); r.setRenderTarget(this.main); r.render(this.scene, this.cam);
    let src = this.main; for (const m of this.mips) { this.down.mat.uniforms.t.value = src.texture; this.down.mat.uniforms.px.value.set(1 / src.width, 1 / src.height); this.down.render(r, m); src = m; }
    const u = this.fin.mat.uniforms; u.a.value = this.main.texture; this.mips.forEach((m, i) => u['m' + i].value = m.texture); u.time.value = o.time; u.vig.value = o.vig; u.glow.value = o.glow; u.black.value = o.black || 0; u.dofOn.value = U.uAper.value > .01 ? 1 : 0; if (o.tint) u.tint.value.copy(o.tint);
    this.fin.render(r, null);
  }
}
/** the shadow twin of a mesh: the same vertices thrown along the light on the sheet, colour = height */
export const SHV = /* glsl */`uniform vec3 uL;uniform vec4 uShC;varying float vH;void toShadow(vec3 P){vH=P.z;vec2 q=P.xy-uL.xy/uL.z*P.z;gl_Position=vec4((q-uShC.xy)/uShC.zw,.5-P.z/6000.,1.);}`;
export const SHF = `precision highp float;varying float vH;void main(){if(vH<.2)discard;gl_FragColor=vec4(vH,0.,0.,1.);}`;

/* ---------- textures made by code ---------- */
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = o.aniso ?? 8; t.generateMipmaps = o.mip ?? true; t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return t; }
export function dataTex(data, w, h, o = {}) { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = o.mip ?? true; t.anisotropy = o.aniso ?? 8; t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; }
/** one row on the way down (or up) all columns: squared distance to the edge. S side of the last row, E its value, D rows since the last edge */
function drop(p, f, i, S, D, E, w) {
  for (let x = 0; x < w; x++, i++) {
    const c = p[i] & 255, s = c >> 7; let v; if (s !== S[x]) { S[x] = s; D[x] = 0; E[x] = 0; }
    if (c > 0 && c < 255) { v = c / 255 - .5; v *= v; D[x] = 0; } else v = E[x] + 2 * ++D[x] - 1;
    E[x] = v; if (v < f[i]) f[i] = v;
  }
}
/** the cells x0 .. x1 of a row, all on one side: the lower envelope of the parabolas over them (Felzenszwalb) and over the cells i0, i1 - 1 beside them. far = 255 inside, 0 outside */
function envelope(R, i0, i1, x0, x1, v, z, lim, k, far, out, y0) {
  let n = -1; for (let q = i0; q < i1; q++) { const s = R[q]; if (s >= lim) continue; const c = s + q * q; let e = -1e20; while (n >= 0) { const o = v[n]; e = (c - R[o] - o * o) / (2 * (q - o)); if (e > z[n]) break; n--; } if (n < 0) e = -1e20; n++; v[n] = q; z[n] = e; }
  if (n < 0) { out.fill(far, y0 + x0, y0 + x1); return; } z[n + 1] = 1e20; n = 0;
  for (let q = x0; q < x1; q++) { while (z[n + 1] < q) n++; const o = v[n], e = (q - o) * (q - o) + R[o]; if (e >= lim) out[y0 + q] = far; else { const c = 128.5 + k * Math.sqrt(e); out[y0 + q] = c > 255 ? 255 : c < 0 ? 0 : c; } }
}
/** signed distance of a white shape on black, one byte a pixel, first row on top: 128 = edge, more inside, r px = full range. The same numbers as sdf() in fx.js,
 *  but down the columns the nearest edge is found by counting, and along a row only the stretch between two shapes is looked at */
export function distance(c, r) {
  const w = c.width, h = c.height, p = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), f = new Float32Array(w * h).fill(1e12), out = new Uint8Array(w * h), R = new Float64Array(w), lim = (r * 1.02) ** 2, v = new Int32Array(w + 1), z = new Float64Array(w + 2);
  for (const up of [false, true]) { const S = new Int32Array(w), D = new Int32Array(w), E = new Float64Array(w).fill(1e12), a = up ? (h - 1) * w : 0; for (let x = 0; x < w; x++) S[x] = p[a + x] >> 7 & 1; for (let y = 0; y < h; y++) drop(p, f, (up ? h - 1 - y : y) * w, S, D, E, w); }
  for (let y = 0; y < h; y++) {
    const y0 = y * w; R.set(f.subarray(y0, y0 + w));
    for (let x = 0; x < w;) { const s = p[y0 + x] & 128, x0 = x; while (x < w && (p[y0 + x] & 128) === s) x++; const l = x0 ? x0 - 1 : 0, e = x < w ? x + 1 : w; if (x0) R[l] = 0; if (x < w) R[x] = 0; envelope(R, l, e, x0, x, v, z, lim, (s ? 127 : -127) / r, s ? 255 : 0, out, y0); if (x < w) R[x] = f[y0 + x]; }
  }
  return out;
}
/** a texture of one channel */
export function redTex(d, w, h) { const t = dataTex(d, w, h, { mip: false }); t.format = THREE.RedFormat; return t; }
/** cotton fibres, tileable: rg = slope, b = height, a = flecks */
export function fibreTex(rnd, N = 1024) {
  const c = canvas(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#777'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  const grey = Array.from({ length: 256 }, (_, i) => `rgb(${i},${i},${i})`);
  const line = (n, w0, w1, l0, l1, a) => { g.globalAlpha = a; for (let i = 0; i < n; i++) { const x = rnd() * N, y = rnd() * N, an = rnd() * 6.283, L = l0 + (l1 - l0) * rnd() ** 2, b = (rnd() - .5) * 2.4, w = w0 + (w1 - w0) * rnd() ** 2, v = Math.round(60 + 190 * (i / n * .6 + rnd() * .4)), x1 = Math.cos(an) * L, y1 = Math.sin(an) * L, x2 = x1 + Math.cos(an + b) * L, y2 = y1 + Math.sin(an + b) * L;
    // drawn again on the other side only where it really reaches over the edge (the box round its three points and half its width)
    const m = w / 2 + 2, l = x - m + Math.min(0, x1, x2), r = x + m + Math.max(0, x1, x2), t = y - m + Math.min(0, y1, y2), u = y + m + Math.max(0, y1, y2);
    for (let ox = r > N ? -N : 0; ox <= (l < 0 ? N : 0); ox += N) for (let oy = u > N ? -N : 0; oy <= (t < 0 ? N : 0); oy += N) { const X = x + ox, Y = y + oy; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + x1, Y + y1, X + x2, Y + y2); g.lineWidth = w; g.strokeStyle = grey[v * .6 | 0]; g.stroke(); g.lineWidth = w * .55; g.strokeStyle = grey[v]; g.stroke(); } } };
  line(900, 5, 16, 30, 130, .5); line(2600, 2.5, 8, 20, 110, .7); line(5200, 1.2, 4, 14, 80, .8); const px = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer);
  // flecks: a few dark hairs and seeds in the pulp
  g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); for (let i = 0; i < 90; i++) { const x = 30 + rnd() * (N - 60), y = 30 + rnd() * (N - 60), an = rnd() * 6.28, L = 4 + rnd() * 20; g.strokeStyle = `rgba(255,255,255,${.25 + rnd() * .6})`; g.lineWidth = .8 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * L, y + Math.sin(an) * L, x + Math.cos(an + .7) * L * 1.4, y + Math.sin(an + .7) * L * 1.4); g.stroke(); }
  const fp = new Uint32Array(g.getImageData(0, 0, N, N).data.buffer), out = new Uint8Array(N * N * 4), o = new Uint32Array(out.buffer);
  // height, softened with 1 2 1 across and down, and its slopes, row by row: three softened rows are enough
  const F = Float32Array.from({ length: 256 }, (_, i) => i / 255), S = new Float64Array(N + 2), rows = [0, 1, 2].map(() => new Float32Array(N + 2)), M = N - 1;
  const soft = y => { const T = rows[(y + 3) % 3], m = (y & M) * N, u = (y - 1 & M) * N, d = (y + 1 & M) * N; for (let x = 0; x < N; x++) S[x + 1] = F[px[u + x] & 255] + 2 * F[px[m + x] & 255] + F[px[d + x] & 255]; S[0] = S[N]; S[N + 1] = S[1]; for (let x = 1; x <= N; x++) T[x] = (S[x - 1] + 2 * S[x] + S[x + 1]) / 16; T[0] = T[N]; T[N + 1] = T[1]; };
  const pack = (y, u, T, d) => { for (let x = 1, i = y * N; x <= N; x++, i++) { const a = 128 + (T[x + 1] - T[x - 1]) * 420 + .5, b = 128 + (d[x] - u[x]) * 420 + .5; o[i] = (a < 0 ? 0 : a > 255 ? 255 : a | 0) | (b < 0 ? 0 : b > 255 ? 255 : b | 0) << 8 | (T[x] * 255 + .5 | 0) << 16 | (fp[i] & 255) << 24; } };
  soft(-1); soft(0); for (let y = 0; y < N; y++) { soft(y + 1); pack(y, rows[(y + 2) % 3], rows[y % 3], rows[(y + 1) % 3]); }
  return dataTex(out, N, N, { wrap: true });
}
/** r = soft noise, g = ridged noise, b = another soft noise, a = grain ; tileable 512 */
export function noiseTex(renderer) {
  const rt = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  const q = quad(THREE, `float h(vec2 p,float s){vec3 q=fract(vec3(p.xyx+s*17.13)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float vn(vec2 p,float P,float s){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h(a,s),h(vec2(b.x,a.y),s),f.x),mix(h(vec2(a.x,b.y),s),h(b,s),f.x),f.y);}
    float fb(vec2 u,float P,float s){float a=.5,r=0.;for(int i=0;i<7;i++){r+=a*vn(u*P,P,s+float(i));P*=2.;a*=.5;}return r;}
    float rd(vec2 u,float P,float s){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*(1.-abs(2.*vn(u*P,P,s+float(i))-1.));P*=2.;a*=.5;}return r;}
    void main(){gl_FragColor=vec4(fb(vUv,4.,1.),rd(vUv,3.,20.),fb(vUv,5.,40.),h(floor(vUv*512.),3.));}`);
  q.render(renderer, rt); renderer.setRenderTarget(null); q.mat.dispose(); return rt.texture;
}
