/* fx.js : small tested helpers (no look of their own). Copy it into src/ only if the deck needs it, and change it freely.
 *
 *  textCanvas(text, o)      canvas with white text on black (or transparent) ; o: { font:'700 200px Title', w, h, align, x, y, spacing, lines }
 *  sdf(canvas, r)           signed distance field of a canvas mask as Uint8 RGBA data {data,w,h}: 128 = edge, >128 inside, r px = full range
 *  samplePoints(canvas,n)   n points (x,y in -1..1, y up, plus brightness) spread over the bright parts: targets for particles
 *  outlineShapes(json)      glyph outlines of `fonts.py outline` -> { shapes: THREE.Shape[], width } ; em = 1, y up, holes solved
 *  Bloom                    cheap bloom: 5 half-size steps down and up, half float when the machine can
 *  quad(THREE, frag, uniforms)  full-screen pass: { mesh, scene, camera, mat, render(renderer, target) }
 *  GLSL                     strings: hash, noise (value 2D/3D, simplex 3D, fbm, curl), rot, dither, aces, agx, palette
 */
export function textCanvas(text, o = {}) {
  const c = document.createElement('canvas'); c.width = o.w || 1280; c.height = o.h || 720; const g = c.getContext('2d', { willReadFrequently: true });
  if (o.bg !== null) { g.fillStyle = o.bg || '#000'; g.fillRect(0, 0, c.width, c.height); }
  g.fillStyle = o.color || '#fff'; g.font = o.font || '700 200px sans-serif'; g.textBaseline = 'middle'; g.textAlign = o.align || 'center'; if (o.spacing && 'letterSpacing' in g) g.letterSpacing = o.spacing;
  const lines = o.lines || String(text).split('\n'), size = parseFloat((g.font.match(/([\d.]+)px/) || [0, 200])[1]), lh = size * (o.leading || 1.12), x = o.x ?? c.width / 2, y = o.y ?? c.height / 2;
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh)); return c;
}
export function edt(f, w, h, x0 = 0, y0 = 0, x1 = w, y1 = h, cx0 = x0, cx1 = x1) {
  const n = Math.max(w, h), v = new Int32Array(n + 1), z = new Float64Array(n + 2), s = new Float64Array(n + 1);
  const line = (at, step, len) => {
    let k = -1, zero = true;
    for (let q = 0, i = at; q < len; q++, i += step) { const c = s[q] = f[i]; if (c !== 0) { zero = false; if (c >= 1e11) continue; } const cq = c + q * q; let p = -1e20; while (k >= 0) { const r = v[k]; p = (cq - (s[r] + r * r)) / (2 * q - 2 * r); if (p > z[k]) break; k--; } if (k < 0) p = -1e20; k++; v[k] = q; z[k] = p; }
    if (zero || k < 0) return; z[k + 1] = 1e20; k = 0;
    for (let q = 0, i = at; q < len; q++, i += step) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[i] = e * e + s[r]; }
  };
  for (let x = cx0; x < cx1; x++) line(y0 * w + x, w, y1 - y0); for (let y = y0; y < y1; y++) line(y * w + x0, 1, x1 - x0); return f;
}
export function sdf(canvas, r = 32) {
  const w = canvas.width, h = canvas.height, n = w * h, px = canvas.getContext('2d').getImageData(0, 0, w, h).data, a = new Float64Array(n).fill(1e12), b = new Float64Array(n), out = new Uint8Array(n * 4), o = new Uint32Array(out.buffer);
  let l = w, t = h, m = -1, u = -1;                     // the part of the picture that is not empty
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const c = px[i * 4], e = px[i * 4 + 3]; if (!c || !e) continue; const v = c / 255 * (e / 255); if (v > .5) { a[i] = 0; b[i] = v < 1 ? (v - .5) * (v - .5) : 1e12; } else a[i] = (.5 - v) * (.5 - v); if (x < l) l = x; if (x > m) m = x; if (y < t) t = y; u = y; }
  if (m < 0) { o.fill(0xff000000); return { data: out, w, h }; }
  const R = Math.ceil(r * 1.02) + 2, x0 = Math.max(0, l - R), y0 = Math.max(0, t - R), x1 = Math.min(w, m + R + 1), y1 = Math.min(h, u + R + 1); // farther away everything is black
  edt(a, w, h, x0, y0, x1, y1, l, m + 1); edt(b, w, h, Math.max(0, l - 1), Math.max(0, t - 1), Math.min(w, m + 2), Math.min(h, u + 2));
  if (x0 || y0 || x1 < w || y1 < h) o.fill(0xff000000);
  for (let y = y0; y < y1; y++) for (let i = y * w + x0, q1 = y * w + x1; i < q1; i++) { const e = 128 + (Math.sqrt(b[i]) - Math.sqrt(a[i])) / r * 127, q = e <= 0 ? 0 : e >= 255 ? 255 : e + .5 | 0; o[i] = q * 0x010101 + 0xff000000; }
  return { data: out, w, h };
}
export function samplePoints(canvas, n, rnd = Math.random, gamma = 1) {
  const w = canvas.width, h = canvas.height, px = canvas.getContext('2d').getImageData(0, 0, w, h).data, cdf = new Float64Array(w * h); let s = 0;
  for (let i = 0; i < w * h; i++) { const l = (px[i * 4] * .2126 + px[i * 4 + 1] * .7152 + px[i * 4 + 2] * .0722) / 255 * (px[i * 4 + 3] / 255); s += Math.pow(l, gamma); cdf[i] = s; }
  const out = new Float32Array(n * 3); if (!s) return out;
  for (let k = 0; k < n; k++) { const t = (k + rnd()) / n * s; let lo = 0, hi = cdf.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < t) lo = m + 1; else hi = m; } out[k * 3] = ((lo % w) + rnd()) / w * 2 - 1; out[k * 3 + 1] = 1 - (Math.floor(lo / w) + rnd()) / h * 2; out[k * 3 + 2] = px[lo * 4] / 255; }
  for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); for (let q = 0; q < 3; q++) { const t = out[k * 3 + q]; out[k * 3 + q] = out[j * 3 + q]; out[j * 3 + q] = t; } } // shuffled: neighbours in the list are not neighbours in the picture
  return out;
}
/** json: the file of `fonts.py outline`; opts.spacing in em; opts.only = index of one glyph */
export function outlineShapes(THREE, json, opts = {}) {
  const shapes = [], sp = opts.spacing || 0; let x = 0, width = 0;
  json.glyphs.forEach((g, gi) => {
    if (opts.only !== undefined && opts.only !== gi) return; const paths = []; let p = null;
    for (const c of g.d) { if (c[0] === 'M') { p = new THREE.Path(); p.moveTo(c[1] + x, c[2]); paths.push(p); } else if (c[0] === 'L') p.lineTo(c[1] + x, c[2]); else if (c[0] === 'Q') p.quadraticCurveTo(c[1] + x, c[2], c[3] + x, c[4]); else if (c[0] === 'C') p.bezierCurveTo(c[1] + x, c[2], c[3] + x, c[4], c[5] + x, c[6]); }
    const info = paths.map(q => { const pts = q.getPoints(10); let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j].x * pts[i].y - pts[i].x * pts[j].y; return { q, pts, a: Math.abs(a / 2), kids: [] }; }).filter(i => i.a > 1e-6).sort((m, n) => n.a - m.a);
    const inside = (pt, poly) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const A = poly[i], B = poly[j]; if ((A.y > pt.y) !== (B.y > pt.y) && pt.x < (B.x - A.x) * (pt.y - A.y) / (B.y - A.y) + A.x) r = !r; } return r; };
    info.forEach((m, i) => { m.depth = 0; for (let j = i - 1; j >= 0; j--) if (inside(m.pts[0], info[j].pts)) { m.depth = info[j].depth + 1; m.up = info[j]; break; } });
    info.forEach(m => { if (m.depth % 2 === 0) { m.shape = new THREE.Shape(); m.shape.curves = m.q.curves; m.shape.glyph = gi; m.shape.ch = g.ch; shapes.push(m.shape); } else m.up.shape && m.up.shape.holes.push(m.q); });
    x += g.adv + sp; width = x - sp;
  });
  return { shapes, width };
}
export function quad(THREE, frag, uniforms = {}, extra = {}) {
  const mat = new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;\n' + frag, ...extra });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; const scene = new THREE.Scene(); scene.add(mesh); const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return { mesh, scene, camera, mat, render(r, target = null) { r.setRenderTarget(target); r.render(scene, camera); } };
}
/** const bloom = new Bloom(THREE, renderer); bloom.resize(w, h) ; render the world into bloom.input ; bloom.render(target?, {strength, threshold}) writes world + glow (no tone mapping: pass `finish` glsl: vec3 finish(vec3 c, vec2 uv)) */
export class Bloom {
  constructor(THREE, renderer, o = {}) {
    this.T = THREE; this.r = renderer; this.n = o.levels || 5; const type = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rt = (extra = {}) => new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...extra });
    this.input = rt({ depthBuffer: true, samples: o.samples ?? 0 }); this.mips = Array.from({ length: this.n }, () => rt());
    this.down = quad(THREE, `uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 a=texture2D(t,vUv).rgb*4.;a+=texture2D(t,vUv+px*vec2(1.,1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv-px).rgb;a/=8.;if(th>0.){float l=max(a.r,max(a.g,a.b));a*=smoothstep(th,th*2.,l);}gl_FragColor=vec4(min(a,vec3(60.)),1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = quad(THREE, `uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 a=vec3(0.);a+=texture2D(t,vUv+px*vec2(-2.,0.)).rgb+texture2D(t,vUv+px*vec2(2.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,-2.)).rgb+texture2D(t,vUv+px*vec2(0.,2.)).rgb;a+=2.*(texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv-px).rgb);gl_FragColor=vec4(a/12.*k,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.out = quad(THREE, `uniform sampler2D a,b;uniform float s;${o.uniforms || ''}\n${o.finish || 'vec3 finish(vec3 c,vec2 uv){return c;}'}\nuniform vec2 pa;float lu(vec3 c){float l=dot(c,vec3(.3,.6,.1));return sqrt(l/(1.+l));}
vec3 smoothA(vec2 u){vec3 m=texture2D(a,u).rgb,x=texture2D(a,u+pa*vec2(-.75,-.75)).rgb,y=texture2D(a,u+pa*vec2(.75,-.75)).rgb,z=texture2D(a,u+pa*vec2(-.75,.75)).rgb,w=texture2D(a,u+pa*.75).rgb;float M=lu(m),X=lu(x),Y=lu(y),Z=lu(z),W=lu(w);float lo=min(M,min(min(X,Y),min(Z,W))),hi=max(M,max(max(X,Y),max(Z,W)));if(hi-lo<max(.03,hi*.12))return m;
 vec2 d=vec2(-((X+Y)-(Z+W)),(X+Z)-(Y+W));d=clamp(d/(min(abs(d.x),abs(d.y))+max((X+Y+Z+W)*.03,.008)),-5.,5.)*pa;vec3 A=.5*(texture2D(a,u-d*.1667).rgb+texture2D(a,u+d*.1667).rgb),B=A*.5+.25*(texture2D(a,u-d*.5).rgb+texture2D(a,u+d*.5).rgb);float b=lu(B);return b<lo||b>hi?A:B;}
void main(){vec3 c=smoothA(vUv)+texture2D(b,vUv).rgb*s;gl_FragColor=vec4(finish(c,vUv),1.);}`, { a: { value: null }, b: { value: null }, s: { value: .6 }, pa: { value: new THREE.Vector2() }, ...(o.values || {}) });
  }
  resize(w, h) { this.input.setSize(w, h); this.mips.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); }
  render(target = null, { strength = .6, threshold = 0, spread = 1 } = {}) {
    const r = this.r, ac = r.autoClear; r.autoClear = true; let src = this.input;
    this.mips.forEach((m, i) => { this.down.mat.uniforms.t.value = src.texture; this.down.mat.uniforms.px.value.set(1 / src.width, 1 / src.height); this.down.mat.uniforms.th.value = i ? 0 : threshold; this.down.render(r, m); src = m; });
    r.autoClear = false; for (let i = this.n - 1; i > 0; i--) { const s = this.mips[i]; this.up.mat.uniforms.t.value = s.texture; this.up.mat.uniforms.px.value.set(1 / s.width, 1 / s.height); this.up.mat.uniforms.k.value = spread; this.up.render(r, this.mips[i - 1]); }
    r.autoClear = true; const u = this.out.mat.uniforms; u.a.value = this.input.texture; u.b.value = this.mips[0].texture; u.s.value = strength; u.pa.value.set(1 / this.input.width, 1 / this.input.height); this.out.render(r, target); r.autoClear = ac;
  }
}
export const GLSL = {
  hash: `float hash1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}vec2 hash22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}`,
  noise: `float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+vec3(3.1,7.7,1.3);a*=.5;}return s;}`,
  curl: `vec3 nvec(vec3 p){return vec3(vnoise(p),vnoise(p+vec3(31.4,17.1,5.2)),vnoise(p+vec3(9.7,53.3,27.9)))-.5;}vec3 curl(vec3 p){const float e=.12;vec3 dx=vec3(e,0,0),dy=vec3(0,e,0),dz=vec3(0,0,e);vec3 x0=nvec(p-dx),x1=nvec(p+dx),y0=nvec(p-dy),y1=nvec(p+dy),z0=nvec(p-dz),z1=nvec(p+dz);return vec3((y1.z-y0.z)-(z1.y-z0.y),(z1.x-z0.x)-(x1.z-x0.z),(x1.y-x0.y)-(y1.x-y0.x))/(2.*e);}`,
  rot: `mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`,
  dither: `vec3 dither(vec3 c,vec2 fc){float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715))));return c+(n-.5)/255.;}`,
  aces: `vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 toSrgb(vec3 c){return mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}`,
  palette: `vec3 pal(float t,vec3 a,vec3 b,vec3 c,vec3 d){return a+b*cos(6.28318*(c*t+d));}`
};
