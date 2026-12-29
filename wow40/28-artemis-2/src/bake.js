/* bake.js : a relief of terrain.js, worked out by the graphics card.
 * terrain.js only decides (noise lattices, where the craters and rocks are, how big); here three small passes turn that list into the
 * texture: the heights, the highest points per 8 and per 64 texels of a row, and with their help the horizon map. The page has nothing to
 * compute then. A card that cannot paint 32-bit floats gets the same relief from the loops in terrain.js. */
import * as THREE from 'three';
import { quad } from './fx.js';

const CELL = 16, WIDE = 1024;     // side of the squares that know which craters touch them; width of the lists as textures
let R = null, able = null, Q = null;
/** hand over the renderer; true if this card can do it */
export function bakeWith(renderer) {
  if (R === renderer && able !== null) return able; R = renderer; able = false; const g = R.getContext(); if (/[?&]nobake\b/.test(location.search) || !g.getExtension('EXT_color_buffer_float')) return false;
  const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.R32F, 4, 4); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
  able = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, null); g.deleteFramebuffer(f); g.deleteTexture(t); R.resetState(); return able;
}
const data = (a, w, h, format, type, internal) => { const t = new THREE.DataTexture(a, w, h, format, type); if (internal) t.internalFormat = internal; t.needsUpdate = true; return t; };
const floats = (a, w, h) => data(a, w, h, THREE.RedFormat, THREE.FloatType);
const field = (w, h, format = THREE.RedFormat) => new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, format, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

function passes(profile) {
  if (Q) return Q; const f = value => ({ value }), lut = floats(new Float32Array(profile), profile.length, 1);
  const high = quad(THREE, `precision highp float;precision highp int;precision highp usampler2D;
uniform sampler2D uLat,uStone,uLut,uBase;uniform usampler2D uCell;uniform ivec2 uN;uniform ivec3 uG[8];uniform float uA[8],uU,uFade,uGain;uniform int uL,uBig,uCount,uHas;
float lat(int i){return texelFetch(uLat,ivec2(i%${WIDE},i/${WIDE}),0).r;}
uint cell(int i){return texelFetch(uCell,ivec2(i%${WIDE},i/${WIDE}),0).r;}
vec4 stone(int i){return texelFetch(uStone,ivec2(i%${WIDE},i/${WIDE}),0);}
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
  ivec2 P=ivec2(gl_FragCoord.xy);vec2 p=vec2(P);float h=uHas>0?texelFetch(uBase,P,0).r*uGain:0.;
  for(int k=0;k<8;k++){if(k>=uL)break;ivec3 g=uG[k];vec2 q=p/vec2(uN)*vec2(g.xy);ivec2 i=ivec2(q),j=ivec2((i.x+1)%g.x,(i.y+1)%g.y);vec2 a=q-vec2(i),s=a*a*a*(a*(a*6.-15.)+10.);int u=g.z+i.y*g.x,v=g.z+j.y*g.x;
    h+=mix(mix(lat(u+i.x),lat(u+j.x),s.x),mix(lat(v+i.x),lat(v+j.x),s.x),s.y)*uA[k];}
  int c=P.x/${CELL}+P.y/${CELL}*((uN.x+${CELL - 1})/${CELL}),e=int(cell(c+1));
  for(int i=int(cell(c));i<e;i++){                       // the craters and rocks that reach into this square
    int n=int(cell(i));vec4 s=stone(n);vec2 d=p-s.xy;float r=s.z,q=dot(d,d)/(r*r);
    if(r<0.){if(q<1.)h+=pow(1.-q,.42)*s.w;continue;}
    q*=163.84;if(n<uBig){if(q>=1100.||max(abs(d.x),abs(d.y))>r*2.5)continue;   // the rim of a big one swings with sin 3t, 5t, 11t
      vec2 z=d*inversesqrt(dot(d,d)),z2=mul(z,z),z3=mul(z2,z),z5=mul(z3,z2),z11=mul(mul(z3,z3),z5);vec4 a=stone(uCount+n*2),b=stone(uCount+n*2+1);q*=1.+dot(z3.yx,a.xy)+dot(z5.yx,a.zw)+dot(z11.yx,b.xy);}
    if(q<1024.){int j=int(q);h+=mix(texelFetch(uLut,ivec2(j,0),0).r,texelFetch(uLut,ivec2(j+1,0),0).r,q-float(j))*s.w;}}
  h*=uU;if(uFade>0.){ivec2 m=min(P,uN-1-P);float d=float(min(m.x,m.y))/uFade;if(d<1.)h*=d*d*(3.-2.*d);}
  gl_FragColor=vec4(h,0.,0.,1.);}`, { uLat: f(null), uStone: f(null), uLut: f(lut), uBase: f(null), uCell: f(null), uN: { value: new THREE.Vector2() }, uG: f(new Int32Array(24)), uA: f(new Float32Array(8)), uU: f(1), uFade: f(0), uGain: f(1), uL: f(0), uBig: f(0), uCount: f(0), uHas: f(0) });
  const top = quad(THREE, `precision highp float;precision highp int;uniform sampler2D uH;uniform int uW;
void main(){ivec2 P=ivec2(gl_FragCoord.xy);float m=-1e9;for(int i=0;i<8;i++){int x=P.x*8+i;if(x<uW)m=max(m,texelFetch(uH,ivec2(x,P.y),0).r);}gl_FragColor=vec4(m,0.,0.,1.);}`, { uH: f(null), uW: f(0) });
  // +x points away from the sun: what comes earlier on the row stands between a texel and the sun. Walk towards it; a group whose highest point could not beat what was found is passed in one step
  const sweep = quad(THREE, `precision highp float;precision highp int;uniform sampler2D uH,uT,uTT;uniform ivec2 uN;uniform int uWrap;uniform float uU;
float at(int x,int y){return texelFetch(uH,ivec2(x,y),0).r;}
bool low(float m,float d,float w,float b){return m<=b*(m>0.?d:d+w);}
void main(){ivec2 P=ivec2(gl_FragCoord.xy);int x=P.x,y=P.y,W=uN.x;float v=at(x,y),b=uWrap>0?0.:-1e9;int p=x-1,end=uWrap>0?x-W:0;
  for(int g=0;g<4096;g++){if(p<end)break;int q=p<0?p+W:p;float d=float(x-p);
    if((q&63)==63&&p-63>=end&&low(texelFetch(uTT,ivec2(q>>6,y),0).r-v,d,63.,b)){p-=64;continue;}
    if((q&7)==7&&p-7>=end&&low(texelFetch(uT,ivec2(q>>3,y),0).r-v,d,7.,b)){p-=8;continue;}
    b=max(b,(at(q,y)-v)/d);p--;}
  int l=x-1,r=x+1,o=y-1,n=y+1;if(uWrap>0){l=(l+W)%W;r%=W;o=(o+uN.y)%uN.y;n%=uN.y;}else{l=max(l,0);r=min(r,W-1);o=max(o,0);n=min(n,uN.y-1);}
  gl_FragColor=uintBitsToFloat(floatBitsToUint(vec4(v,(at(r,y)-at(l,y))*.5/uU,(at(x,n)-at(x,o))*.5/uU,b<-1e8?-2.:b/uU))&0xffffe000u);}   // the bits a half float cannot hold are cut off, as in terrain.js: every card rounds them its own way`, { uH: f(null), uT: f(null), uTT: f(null), uN: { value: new THREE.Vector2() }, uWrap: f(0), uU: f(1) });
  const coarse = quad(THREE, `precision highp float;precision highp int;uniform sampler2D uH;void main(){ivec2 P=ivec2(gl_FragCoord.xy)*8;float s=0.;for(int i=0;i<64;i++)s+=texelFetch(uH,P+ivec2(i&7,i>>3),0).r;gl_FragColor=vec4(s/64.,0.,0.,1.);}`, { uH: f(null) });
  return Q = { high, top, sweep, coarse };
}

const SHOP = new Map();
/** one pass: work out w x h texels with a shader (main() sees the texel as ivec2 P and sets o) and keep one 32-bit float of each, or all four numbers in the target given */
export function paint(frag, values, w, h, target = field(w, h)) {
  let q = SHOP.get(frag); if (!q) SHOP.set(frag, q = quad(THREE, `precision highp float;precision highp int;${frag.replace('main(){', 'main(){ivec2 P=ivec2(gl_FragCoord.xy);vec4 o=vec4(0.,0.,0.,1.);').replace(/}\s*$/, 'gl_FragColor=o;}')}`, Object.fromEntries(Object.keys(values).map(k => [k, { value: null }]))));
  for (const k in values) q.mat.uniforms[k].value = values[k]; q.render(R, target); R.setRenderTarget(null); return target.texture;
}
/** textures and targets that are no longer needed */
export const free = (...l) => l.forEach(t => (t.renderTarget || t).dispose());
/** one number per texel, as bytes or floats; four of them; a canvas, the way it lies in memory */
export const bytes = (a, w, h) => data(a, w, h, THREE.RedFormat, THREE.UnsignedByteType), numbers = floats, fours = (a, w, h) => data(a, w, h, THREE.RGBAFormat, THREE.FloatType);
export function picture(c) { const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; return t; }
/** box-blurred twice per axis, like soft() in terrain.js: the red alone or all channels at once. */
export function soften(t, w, h, r, all) {
  const A = field(w, h, all ? THREE.RGBAFormat : THREE.RedFormat), B = A.clone(); let a = t, b = A;
  for (const d of [[1, 0], [1, 0], [0, 1], [0, 1]]) { paint('uniform sampler2D t;uniform ivec2 d,m;uniform int r;void main(){o.a=0.;for(int i=-r;i<=r;i++)o+=texelFetch(t,clamp(P+d*i,ivec2(0),m),0);o/=float(2*r+1);}', { t: a, d: new THREE.Vector2(...d), m: new THREE.Vector2(w - 1, h - 1), r }, w, h, b); a = b.texture; b = b === A ? B : A; }
  free(A); return B.texture;
}

/** from heights (a texture with 32-bit floats) to the texture of the relief */
function horizon(H, nx, ny, u, wrap) {
  const T = field(Math.ceil(nx / 8), ny), TT = field(Math.ceil(nx / 64), ny), { top, sweep } = Q, s = sweep.mat.uniforms;
  top.mat.uniforms.uH.value = H; top.mat.uniforms.uW.value = nx; top.render(R, T); top.mat.uniforms.uH.value = T.texture; top.mat.uniforms.uW.value = T.width; top.render(R, TT);
  const side = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, out = new THREE.WebGLRenderTarget(nx, ny, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: side, wrapT: side, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 2 });
  s.uH.value = H; s.uT.value = T.texture; s.uTT.value = TT.texture; s.uN.value.set(nx, ny); s.uWrap.value = wrap ? 1 : 0; s.uU.value = u; sweep.render(R, out); T.dispose(); TT.dispose(); return out.texture;
}
/** collects what a relief is made of, then bakes it: the same calls as Loops in terrain.js */
export class Bake {
  constructor(nx, ny, u, wrap, profile) { passes(profile); Object.assign(this, { nx, ny, u, wrap, base: null, G: [], A: [], lat: new Float32Array(1 << 17), n: 0, S: new Float32Array(1 << 18), N: 0, rims: new Float32Array(1 << 14), big: 0 }); }
  /** heights to start from: numbers, or a texture (gain: what its numbers are multiplied by) */
  heights(h, gain = 1) { this.base = h.isTexture ? h : floats(h, this.nx, this.ny); this.gain = gain; }
  noise(cells, amp, rnd) { const cy = Math.max(1, Math.round(cells * this.ny / this.nx)), m = cells * cy; this.lat = room(this.lat, this.n + m); this.G.push(cells, cy, this.n); this.A.push(amp); fill(this.lat, this.n, this.n += m, rnd); }
  /** x, y, radius (negative: a rock), height. What reaches (R) over the edge of a tile comes again on the other side */
  put(x, y, r, f, R) {
    const { nx, ny } = this; this.one(x, y, r, f); if (!this.wrap) return; const a = x + R >= nx ? -nx : x - R < 0 ? nx : 0, b = y + R >= ny ? -ny : y - R < 0 ? ny : 0;
    if (a) this.one(x + a, y, r, f); if (b) this.one(x, y + b, r, f); if (a && b) this.one(x + a, y + b, r, f);
  }
  one(x, y, r, f) { const a = this.N++ * 4; if (a + 4 > this.S.length) this.S = room(this.S, a + 4); const S = this.S; S[a] = x; S[a + 1] = y; S[a + 2] = r; S[a + 3] = f; }
  crater(x, y, r, f, rnd) {
    const a = rnd() * 6.28, b = rnd() * 6.28, w1 = .05 + rnd() * .06, w2 = .03 + rnd() * .04, n = this.N; this.put(x, y, r, r * f, r * 2.5); if (r <= 9) return;
    this.rims = room(this.rims, this.N * 8); for (let k = n; k < this.N; k++) this.rims.set([w1 * Math.cos(a), w1 * Math.sin(a), w2 * Math.cos(b), w2 * Math.sin(b), .02 * Math.cos(a + b), .02 * Math.sin(a + b)], k * 8);
    if (n > this.big) for (let k = n; k < this.N; k++) this.swap(k); else this.big = this.N;
  }
  /** the uneven craters stand first in the list, so that the place in the list is enough to find the rim */
  swap(k) { const { S, rims } = this, b = this.big++; for (let i = 0; i < 4; i++) { const t = S[b * 4 + i]; S[b * 4 + i] = S[k * 4 + i]; S[k * 4 + i] = t; } rims.copyWithin(b * 8, k * 8, k * 8 + 8); }
  rock(x, y, r, tall) { this.put(Math.floor(x), Math.floor(y), -r, r * tall, Math.ceil(r)); }
  finish(fade, coarse) {
    const { nx, ny, u, wrap, N, big } = this, n = Math.ceil((N + big * 2 + 1) / WIDE) * WIDE * 4, F = room(this.S, n).subarray(0, n); F.set(this.rims.subarray(0, big * 8), N * 4);
    const L = squares(F, N, Math.ceil(nx / CELL), Math.ceil(ny / CELL)), m = Q.high.mat.uniforms, H = field(nx, ny), rows = Math.ceil(this.n / WIDE) || 1;
    const tex = [floats(room(this.lat, rows * WIDE).subarray(0, rows * WIDE), WIDE, rows), data(F, WIDE, n / 4 / WIDE, THREE.RGBAFormat, THREE.FloatType), data(L, WIDE, L.length / WIDE, THREE.RedIntegerFormat, THREE.UnsignedIntType, 'R32UI'), ...this.base ? [this.base] : []];
    [m.uLat.value, m.uStone.value, m.uCell.value] = tex; m.uBase.value = tex[3] || tex[0]; m.uHas.value = tex[3] ? 1 : 0; m.uN.value.set(nx, ny); m.uG.value.fill(1); m.uG.value.set(this.G); m.uA.value.set(this.A); m.uL.value = this.A.length; m.uU.value = u; m.uFade.value = fade; m.uGain.value = this.gain; m.uBig.value = big; m.uCount.value = N;
    Q.high.render(R, H); const out = horizon(H.texture, nx, ny, u, wrap);
    if (coarse) { const c = field(nx / 8, ny / 8, THREE.RGBAFormat); Q.coarse.mat.uniforms.uH.value = H.texture; Q.coarse.render(R, c); let a = null; out.lowN = c.width; Object.defineProperty(out, 'low', { get: () => { if (!a) { const b = new Float32Array(c.width * c.height * 4); R.readRenderTargetPixels(c, 0, 0, c.width, c.height, b); a = b.filter((v, i) => !(i & 3)); } return a; } }); }
    R.setRenderTarget(null); H.dispose(); free(...tex); return out;
  }
}
const room = (a, n) => { if (n <= a.length) return a; const b = new Float32Array(Math.max(n, a.length * 2)); b.set(a); return b; };
function fill(a, i, e, rnd) { for (; i < e; i++) a[i] = rnd() * 2 - 1; }
// one box at a time in small functions: browsers make those fast after a few calls, a long loop only when it is nearly over
function count(n, w, x0, x1, y0, y1) { for (let v = y0; v <= y1; v++) for (let i = v * w + x0, z = v * w + x1; i <= z; i++) n[i]++; }
function enter(L, end, k, w, x0, x1, y0, y1) { for (let v = y0; v <= y1; v++) for (let i = v * w + x0, z = v * w + x1; i <= z; i++) L[end[i]++] = k; }
/** Which stones reach into which square of the picture. First come the starts of all squares, then the numbers of the stones */
function squares(F, N, w, h) {
  const n = w * h + 1, start = new Uint32Array(n), box = new Uint8Array(N * 4); let sum = 0;
  for (let a = 0, e = N * 4; a < e; a += 4) {
    const r = F[a + 2], R = r < 0 ? 1 - r : r * 2.5, x = F[a], y = F[a + 1], x0 = x < R ? 0 : x - R >> 4, y0 = y < R ? 0 : y - R >> 4; let x1 = x + R >> 4, y1 = y + R >> 4; if (x1 >= w) x1 = w - 1; if (y1 >= h) y1 = h - 1; box[a] = x0; box[a + 1] = x1; box[a + 2] = y0; box[a + 3] = y1;
    if (x1 < x0 || x + R < 0 || y + R < 0) { box[a] = 1; box[a + 1] = 0; continue; } sum += (x1 - x0 + 1) * (y1 - y0 + 1); count(start, w, x0, x1, y0, y1);
  }
  const L = new Uint32Array(Math.ceil((n + sum) / WIDE) * WIDE); let p = n; for (let i = 0; i < n; i++) { const c = start[i]; start[i] = p; p += c; } const end = start.slice();
  for (let a = 0, k = 0; k < N; a += 4, k++) enter(L, end, k, w, box[a], box[a + 1], box[a + 2], box[a + 3]);
  // of a big one the corners of its box stay empty: the shader finds that out by itself
  L.set(start); return L;
}
