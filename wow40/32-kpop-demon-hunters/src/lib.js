import * as THREE from 'three';
import { sdf } from './fx.js';
import { seeded } from './stage.js';
export { THREE };
/* ---- colours: linear light everywhere, one finish at the end ---- */
const lin = v => Math.pow(v / 255, 2.2);
export const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
export const col = h => `vec3(${rgb(h).map(v => v.toFixed(5)).join(',')})`;
export const NIGHT = '#2B0A35', MAGENTA = '#E5178F', GOLD = '#F4B833', INK = '#100C15', JADE = '#1FA8A1';

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function tex(src, o = {}) {
  const t = src.data && src.w ? new THREE.DataTexture(src.data, src.w, src.h, src.format || THREE.RGBAFormat, src.type || THREE.UnsignedByteType) : new THREE.CanvasTexture(src);
  t.minFilter = o.mip === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = o.mip !== false;
  t.wrapS = o.rx ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = o.ry ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.flipY = !!o.flip; t.anisotropy = o.aniso || 4; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t;
}
/* tiling noise: r soft fbm, g a second soft fbm, b fine fbm, a white grain */
export function noiseTexture(N = 512) {
  const out = new Uint8Array(N * N * 4), acc = new Float32Array(N * N), U = new Float64Array(N), E = new Int32Array(N);
  // one row of pixels: the four corners change only where a new cell begins. U = the eased place in the cell, E = where a cell ends
  const row = (i, g, p, q, f, v, amp) => { for (let x0 = 0, x = 0; x0 < f; x0++) { const x1 = x0 + 1 === f ? 0 : x0 + 1, a = g[p + x0], B = g[p + x1], C = g[q + x0], b = B - a, c = (C - a) * v, d = a - B - C + g[q + x1], e = E[x0]; for (; x < e; x++) { const u = U[x]; acc[i + x] += amp * (a + b * u + c + d * u * v); } } };
  const last = (sum, k) => { for (let i = 0, j = k; i < N * N; i++, j += 4) { const e = ((acc[i] / sum - .5) * 1.55 + .5) * 255; out[j] = e < 0 ? 0 : e > 255 ? 255 : e; } };
  const ch = (seed, f0, oct, k) => {
    let amp = 1, sum = 0; acc.fill(0);
    for (let o = 0; o < oct; o++) {
      const f = f0 << o, r = seeded(seed + o * 17), g = new Float32Array(f * f); for (let i = 0; i < f * f; i++) g[i] = r();
      const s = f / N; for (let x = 0; x < N; x++) { const x0 = x * s | 0, u = x * s - x0; U[x] = u * u * (3 - 2 * u); E[x0] = x + 1; }
      for (let y = 0; y < N; y++) { const y0 = y * s | 0; let v = y * s - y0; v = v * v * (3 - 2 * v); row(y * N, g, y0 * f, (y0 + 1) % f * f, f, v, amp); }
      sum += amp; amp *= .5;
    }
    last(sum, k);
  };
  ch(3, 4, 6, 0); ch(91, 6, 5, 1); ch(47, 32, 4, 2); const r = seeded(7); for (let i = 3; i < N * N * 4; i += 4) out[i] = r() * 255;
  return tex({ data: out, w: N, h: N }, { rx: true, ry: true });
}
/* the pelt: tapered ink strokes as a distance field. x tiles (along the spine), y = 0 spine .. 1 belly. r = distance, 128 = edge */
export function stripeTexture() {
  const W = 1024, H = 512, P = 48, c = canvas(W + P * 2, H), g = c.getContext('2d', { willReadFrequently: true }), R = seeded(11);
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, H); g.fillStyle = '#fff';
  const stroke = (pts, w, a = .16, b = .62) => { // pts: 4 bezier points; thick between a and b, sharp ends
    const L = [], Q = []; const n = 44, ph = R() * 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t, B = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t]; let x = 0, y = 0; for (let k = 0; k < 4; k++) { x += B[k] * pts[k][0]; y += B[k] * pts[k][1]; }
      const e = .01, t2 = t + e, m2 = 1 - t2, B2 = [m2 * m2 * m2, 3 * m2 * m2 * t2, 3 * m2 * t2 * t2, t2 * t2 * t2]; let x2 = 0, y2 = 0; for (let k = 0; k < 4; k++) { x2 += B2[k] * pts[k][0]; y2 += B2[k] * pts[k][1]; }
      const l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l;
      const up = Math.min(1, t / a), dn = Math.min(1, (1 - t) / (1 - b)), q = Math.pow(up, .6) * Math.pow(dn, .85) * w * (1 + .16 * Math.sin(t * 11 + ph) + .08 * Math.sin(t * 27 + ph * 2));
      L.push([x + nx * q, y + ny * q]); Q.push([x - nx * q, y - ny * q]);
    }
    for (const dx of [-W, 0, W]) { g.beginPath(); L.concat(Q.reverse()).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + dx + P, p[1])); g.closePath(); g.fill(); Q.reverse(); }
  };
  const n = 11, step = W / n;
  for (let i = 0; i < n; i++) {
    const x = (i + .5 + (R() - .5) * .3) * step, lean = 40 + R() * 46, w = 15 + R() * 9, len = H * (.5 + R() * .24);
    const p = [[x, -18], [x - lean * .1, len * .3], [x + lean * .75, len * .62], [x + lean * .4, len]];
    if (i % 3 === 1) { // a stripe that opens into a loop
      stroke([[x, -18], [x - 10, 30], [x + 8, 56], [x + 14, 96]], w, .1, .7);
      stroke([[x + 6, 62], [x - 34, len * .4], [x - 8, len * .74], [x + lean * .5, len]], w * .52, .3, .55); stroke([[x + 10, 62], [x + 46, len * .42], [x + 52, len * .7], [x + lean * .5 + 4, len * .98]], w * .56, .3, .55);
    } else { stroke(p, w, .05, .3); if (i % 3 === 0) stroke([[x + lean * .2, len * .34], [x + lean * .9, len * .46], [x + lean * 1.25, len * .62], [x + lean * 1.1, len * .84]], w * .5, .3, .4); }
    const x2 = x + step * (.42 + (R() - .5) * .2), l2 = H * (.3 + R() * .26);
    stroke([[x2, H + 18], [x2 - 18, H - l2 * .4], [x2 + 30, H - l2 * .7], [x2 - 6, H - l2]], w * .82, .05, .3);
    if (R() > .3) { const y = H * (.3 + R() * .3), x3 = x + step * .58; stroke([[x3, y - 46], [x3 + 13, y - 14], [x3 - 9, y + 22], [x3 + 8, y + 62]], 5 + R() * 4, .35, .5); }
  }
  const s = new Uint32Array(sdf(c, 40).data.buffer), out = new Uint8Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0, j = y * c.width + P; x < W; x++) out[i++] = s[j++]; // the lowest byte is red
  return tex({ data: out, w: W, h: H, format: THREE.RedFormat }, { rx: true });
}
export function textSDF(lines, o = {}) {
  const w = o.w || 1024, h = o.h || 512, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(l => { g.font = `${l.size}px Title`; if ('letterSpacing' in g) g.letterSpacing = (l.sp ?? -.03) + 'em'; g.fillText(l.t, l.x ?? w / 2, l.y); });
  const s = new Uint32Array(sdf(c, o.r || 28).data.buffer), out = new Uint8Array(w * h); for (let y = h - 1, j = 0; y >= 0; y--) for (let x = 0, i = y * w; x < w; x++) out[i++] = s[j++];
  return tex({ data: out, w, h, format: THREE.RedFormat }, { mip: o.mip });
}
/* mountain ridges as heights: one texture row, four layers in r g b a */
export function ridgeTexture() {
  const W = 1024, d = new Uint16Array(W * 4), R = seeded(29), layers = [
    [[0, .9, .30], [.0, .5, .16], [-.72, .42, .2], [.7, .45, .2], [-1.35, .7, .3], [1.32, .72, .3], [-1.9, .95, .34], [1.9, .95, .34]],
    [[-.42, .52, .2], [.4, .56, .2], [-1.0, .62, .24], [1.02, .58, .24], [-1.62, .8, .3], [1.6, .84, .3]],
    [[-.2, .3, .17], [.18, .26, .15], [-.66, .42, .2], [.68, .4, .2], [-1.2, .55, .26], [1.24, .5, .26], [-1.84, .7, .3], [1.86, .72, .3]],
    [[-.45, .2, .2], [.42, .22, .2], [-.95, .32, .24], [.98, .3, .24], [-1.5, .44, .3], [1.5, .46, .3]]
  ];
  for (let i = 0; i < W; i++) { const x = (i + .5) / W * 4 - 2; layers.forEach((L, k) => { let h = 0; for (const [c, a, w] of L) { const u = (x - c) / w; h = Math.max(h, a * Math.max(0, 1 - Math.pow(Math.abs(u) * .62, 2.3))); } d[i * 4 + k] = THREE.DataUtils.toHalfFloat(h); }); }
  const t = new THREE.DataTexture(d, W, 1, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export const COMMON = `
precision highp float;
uniform sampler2D nz, stp; uniform float time; uniform vec2 ptr;
#define PI 3.14159265
float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 N(vec2 p){return texture2D(nz,p);}
float sat(float x){return clamp(x,0.,1.);}
float inkD(vec2 uv){return (texture2D(stp,uv).r*255.-128.)/127.;}
/* ink 0..1 ; grow -1 nothing .. 0 as drawn .. 1 all black */
float ink(vec2 uv,float grow,float soft,float bleed){float d=inkD(uv)+grow*1.05+(N(uv*vec2(3.1,1.6)).b-.5)*bleed;return smoothstep(-soft,soft,d);}
/* what a polished surface sees in the dark room: one warm window that moves, a magenta floor */
uniform vec3 key;
vec3 room(vec3 r){
  float k=exp(-pow(length((r.xy-key.xy)*vec2(1.,.55))*1.7,2.));
  float w=smoothstep(-.25,.95,r.y)*.34+.1;
  vec3 c=vec3(1.,.93,.82)*(w+k*key.z);
  c+=vec3(.9,.12,.5)*.32*smoothstep(.1,-.8,r.y)+vec3(.5,.08,.5)*.18*smoothstep(.35,.95,abs(r.x));
  return c;}
/* gold leaf: squares laid by hand, each with its own tilt; the red ground shows through where the leaf broke */
vec3 goldLeaf(vec2 p,vec3 n,vec3 v,float worn){
  vec2 q=p/.5; q+=(N(floor(q)*.173+.31).rg-.5)*.0; vec2 id=floor(q); q+=(vec2(h2(id+3.3),h2(id+9.1))-.5)*.05; vec2 f=clamp(q-id,0.,1.);
  vec4 a=N(p*.21+id*.37),b=N(p*.9+.13*id);
  vec2 tilt=(vec2(h2(id),h2(id+7.7))-.5)*.17+(a.rg-.5)*.42+(b.bg-.5)*.20;
  vec3 m=normalize(n+vec3(tilt,0.)); vec3 r=reflect(-v,m);
  vec3 e=room(r); vec3 c=e*mix(vec3(1.05,.36,.028),vec3(1.12,.62,.15),sat(e.g*.62));
  vec2 ed=min(f,1.-f)+(b.rg-.5)*.035; float s=min(ed.x,ed.y);
  c*=1.+.22*smoothstep(.020,.006,s)-.20*smoothstep(.05,.03,s)*smoothstep(.012,.03,s);
  float br=smoothstep(.70,.83,b.b+a.g*.18-s*.7+worn)*.75;
  c=mix(c,vec3(.10,.012,.02)*(e*1.4+.25),br);
  return c*(.94+.12*N(p*2.7).a);}
`;
export const VQUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
