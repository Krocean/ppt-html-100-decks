/* earth.js : the only colour in the film. Coasts from world-atlas (Natural Earth), clouds, night lights, the thin air. */
import * as THREE from 'three';
import land50 from 'world-atlas/land-50m.json';
import { quad, GLSL } from './fx.js';
import { seeded } from './stage.js';
import { soft } from './terrain.js';
import { bakeWith, paint, soften, bytes, numbers, free } from './bake.js';

const W = 2048, H = 1024;
// lon, lat, weight: where people are
const CITY = '127,37.5,9;129,35.2,4;139.7,35.7,10;135.5,34.7,7;136.9,35.1,4;130.4,33.6,2;141.3,43,2;121.5,31.2,9;120.2,30.3,4;118.8,32,4;116.4,39.9,9;117.2,39.1,5;113.3,23.1,8;114.1,22.4,7;113.6,34.7,3;114.3,30.6,4;104,30.6,5;106.5,29.5,4;108.9,34.3,3;123.4,41.8,3;126.6,45.8,2;125.3,43.9,2;121.5,25,5;120.3,22.6,2;121,14.6,6;106.7,10.8,5;105.8,21,4;100.5,13.7,6;101.7,3.1,4;103.8,1.3,5;106.8,-6.2,8;112.7,-7.3,4;110.4,-7,3;96.2,16.8,2;90.4,23.8,6;88.4,22.6,6;77.2,28.6,9;72.9,19.1,8;80.3,13.1,5;77.6,13,5;78.5,17.4,5;72.6,23,4;75.8,26.9,3;80.9,26.8,4;79.9,6.9,2;67,24.9,6;74.3,31.5,6;73,33.6,3;51.4,35.7,6;44.4,33.3,4;55.3,25.2,5;54.4,24.5,3;46.7,24.7,4;39.2,21.5,3;47.9,29.4,2;50.6,26.2,2;34.8,32.1,3;36.3,33.5,2;31.2,30,8;29.9,31.2,4;31,27,3;32.6,25.7,2;29,41,7;32.9,39.9,3;27.1,38.4,2;23.7,38,3;12.5,41.9,4;9.2,45.5,6;14.3,40.9,3;2.3,48.9,7;4.8,45.7,3;-.1,51.5,8;-2.2,53.5,5;-4.3,55.9,2;-6.3,53.3,2;4.9,52.4,5;4.4,50.9,5;7,51.4,7;8.7,50.1,4;11.6,48.1,4;13.4,52.5,5;10,53.6,4;12.6,55.7,3;18,59.3,3;10.7,59.9,2;25,60.2,2;30.3,59.9,4;37.6,55.8,8;44,56.3,2;49.1,55.8,2;60.6,56.8,2;82.9,55,2;21,52.2,4;19,50.2,4;14.4,50.1,3;16.4,48.2,3;19,47.5,3;26.1,44.4,3;30.5,50.5,3;36.2,50,2;-3.7,40.4,5;2.2,41.4,4;-9.1,38.7,3;-5.9,37.4,2;-7.6,33.6,3;3.1,36.7,3;10.2,36.8,2;3.4,6.5,6;7.5,9,3;-.2,5.6,3;-4,5.3,3;-17.4,14.7,2;38.7,9,2;36.8,-1.3,3;39.3,-6.8,2;32.6,.3,2;15.3,-4.3,3;13.2,-8.8,3;28,-26.2,6;31,-29.9,3;18.4,-33.9,3;151.2,-33.9,5;145,-37.8,5;153,-27.5,3;115.9,-32,2;138.6,-34.9,2;174.8,-36.8,2;-74,40.7,10;-71,42.4,5;-75.2,40,5;-77,38.9,6;-79.4,43.7,5;-73.6,45.5,4;-83,42.3,5;-87.6,41.9,8;-93.3,45,4;-90.2,38.6,3;-84.4,33.7,5;-81.4,28.5,4;-80.2,25.8,5;-90,30,3;-95.4,29.8,6;-97,32.8,6;-104.9,39.7,4;-112,33.4,4;-115.1,36.2,3;-118.2,34,9;-122.4,37.7,6;-122.3,47.6,4;-114,51,2;-99.1,19.4,8;-103.3,20.7,4;-100.3,25.7,3;-90.5,14.6,2;-82.4,23.1,2;-69.9,18.5,2;-66.9,10.5,3;-74.1,4.7,4;-75.6,6.2,3;-79.9,-2.2,2;-77,-12,5;-70.7,-33.4,4;-58.4,-34.6,7;-56.2,-34.9,2;-46.6,-23.5,9;-43.2,-22.9,7;-43.9,-19.9,4;-47.9,-15.8,3;-51.2,-30,3;-49.3,-25.4,3;-34.9,-8,3;-38.5,-13,3;-38.5,-3.7,3;-157.9,21.3,1'.split(';').map(s => s.split(',').map(Number));
const DRY = [[12, 23, 26, 9, 1], [45, 24, 13, 9, 1], [62, 36, 16, 9, .8], [88, 41, 18, 6, .85], [104, 43, 12, 5, .7], [133, -25, 14, 8, .85], [-111, 34, 9, 7, .7], [-69, -24, 3, 9, .9], [21, -24, 7, 6, .6], [70, 26, 5, 5, .6], [-68, -43, 5, 8, .5]];
const ICE = [[-42, 72, 15, 11], [15, 79, 12, 4], [-85, 80, 26, 6], [100, 80, 40, 4]];

const HIGH = [[88, 33.5, 14, 5.2, 1], [79, 40, 13, 3, .75], [101, 31, 5, 6, .8], [104, 47, 11, 4, .45], [-72, -16, 4, 14, .9], [-70, -33, 2.4, 12, .8], [-111, 43, 8, 12, .55], [10, 46.5, 5, 1.6, .8], [45, 41, 8, 2.4, .7], [38, 9, 5, 5, .5], [57, 33, 8, 4, .5], [138, 36.2, 1.6, 1.4, .5], [128.4, 37.6, .7, 1.8, .35], [115, 60, 26, 7, .3], [138, -5, 6, 1.4, .5]];
let RINGS = null;
/** the coasts of the world, ring by ring: [lon, lat, lon, lat ...]. A ring runs on over the date line instead of jumping back, and one that goes once around the earth is closed below the pole */
function rings() {
  if (RINGS) return RINGS; RINGS = [];
  const { arcs, transform: { scale: [kx, ky], translate: [tx, ty] }, objects } = land50; // an arc is a list of steps in whole numbers; ~a means arc a backwards
  for (const g of objects.land.geometries) for (const poly of g.type === 'Polygon' ? [g.arcs] : g.arcs) for (const ring of poly) {
    let n = 0; for (const a of ring) n += arcs[a < 0 ? ~a : a].length; const p = new Float64Array(n * 2 + 4); let k = 0;
    for (const a of ring) { const A = arcs[a < 0 ? ~a : a], m = A.length; if (k) k -= 2; for (let i = 0, x = 0, y = 0; i < m; i++) { const o = k + (a < 0 ? m - 1 - i : i) * 2; p[o] = (x += A[i][0]) * kx + tx; p[o + 1] = (y += A[i][1]) * ky + ty; } k += m * 2; }
    let last = p[0], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < k; i += 2) { let a = p[i]; const b = p[i + 1]; while (a - last > 180) a -= 360; while (a - last < -180) a += 360; last = p[i] = a; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    if (Math.abs(last - p[0]) > 180) { p[k++] = last; p[k++] = -90; p[k++] = p[0]; p[k++] = -90; y0 = -90; }
    RINGS.push({ p, k, x0, x1, y0, y1 });
  }
  return RINGS;
}
/** One edge of a polygon, added into the picture A: every row it crosses gets the part of the texel that lies to the right of it, the rest goes to the texel after it.
 * The running sum along a row is then how much of each texel is covered: the soft edge a canvas paints, without the canvas and without reading its pixels back */
function edge(A, w, h, x0, y0, x1, y1) {
  let s = 1; if (y0 > y1) { s = -1; let t = x0; x0 = x1; x1 = t; t = y0; y0 = y1; y1 = t; } if (y1 <= 0 || y0 >= h) return;
  const m = (x1 - x0) / (y1 - y0); if (y0 < 0) { x0 -= y0 * m; y0 = 0; } if (y1 > h) y1 = h;
  for (let y = y0 | 0, x = x0, a = y0; a < y1; y++) {
    const b = y + 1 < y1 ? y + 1 : y1, d = (b - a) * s, z = x + (b - a) * m; let l = x < z ? x : z, r = x < z ? z : x; x = z; a = b; if (l < 0) l = 0; else if (l > w) l = w; if (r < 0) r = 0; else if (r > w) r = w;
    let i = l | 0; const n = r | 0, o = y * (w + 2);
    if (n === i) { const f = d * ((l + r) * .5 - i); A[o + i] += d - f; A[o + i + 1] += f; }
    else { const k = .5 / (r - l); let g = 0, was = 0; for (; i <= n; i++) { const X = i + 1, G = X < r ? (X - l) * (X - l) * k : X - (l + r) * .5, c = G - g; g = G; A[o + i] += d * (c - was); was = c; } A[o + n + 1] += d * (1 - was); }
  }
}
/** the land of a piece of the world (west, south, width, height in degrees), w x h texels, 0..255. Heights count in quarters of a texel, as in a canvas */
function coast(w, h, we, so, dw, dh) {
  const A = new Float32Array((w + 2) * h), out = new Uint8Array(w * h), kx = w / dw, ky = h / dh * 4, no = so + dh;
  for (const { p, k, x0, x1, y0, y1 } of rings()) { if (y1 < so || y0 > no) continue; for (let t = -360; t <= 360; t += 360) { if (x0 + t > we + dw || x1 + t < we) continue; const o = t - we; let x = (p[k - 2] + o) * kx, y = Math.floor((no - p[k - 1]) * ky + .5) * .25; for (let i = 0; i < k; i += 2) { const u = (p[i] + o) * kx, v = Math.floor((no - p[i + 1]) * ky + .5) * .25; if (v !== y) edge(A, w, h, x, y, u, v); x = u; y = v; } } }
  for (let y = 0; y < h; y++) fillRow(A, out, y * (w + 2), y * w, w);
  return out;
}
function fillRow(A, out, i, j, w) { for (let s = 0, e = j + w; j < e; i++, j++) { s += A[i]; const v = (s < 0 ? -s : s) * 255 + .5; out[j] = v > 255 ? 255 : v; } }
const EX = new Float64Array(64);
const glow = (L, o, n, f) => { for (let i = 0; i <= n; i++) L[o + i] += EX[i] * f; };
/** a soft spot of light around the texel (x, y), added into L. kx: wider in x; cut off at R; on a map that goes around the earth it goes around as well */
function spot(L, w, h, x, y, r, v, R, s, kx, round) {
  const a = Math.ceil(R * kx), e = Math.min(a, Math.floor(R * kx)), q = 1 / (r * r); for (let i = -a; i <= e; i++) EX[i + a] = Math.exp(-(i * i / kx / kx) * q * s) * v;
  for (let j = Math.max(-R, -y); j <= R && y + j < h; j++) { const f = Math.exp(-(j * j) * q * s), o = (y + j) * w; if (x >= a && x + e < w) glow(L, o + x - a, a + e, f); else for (let i = -a; i <= e; i++) { let X = x + i; if (X < 0 || X >= w) { if (!round) continue; X = (X % w + w) % w; } L[o + X] += EX[i + a] * f; } }
}
export const ASIA = [92, 2, 60, 52]; // west, south, width, height of the close map
/** the piece of the world the last page looks at, three times finer */
function close(gl) {
  const n = 1024, [w, so, dw, dh] = ASIA, X = lo => (lo - w) / dw * n, Y = la => (so + dh - la) / dh * n, px = coast(n, n, w, so, dw, dh), L = new Float32Array(n * n), rnd = seeded(5), dot = (x, y, r, v) => spot(L, n, n, Math.round(x), Math.round(y), r, v, Math.ceil(r * 2.6), 1.5, 1, false);
  for (const [lo, la, q] of CITY) { if (lo < w - 4 || lo > w + dw + 4 || la < so - 4 || la > so + dh + 4) continue; dot(X(lo), Y(la), 1.5 + q * .42, .30 + q * .07); const m = 40 + q * 34; for (let k = 0; k < m; k++) { const d = Math.pow(rnd(), 1.7) * (2.4 + q * .95), t = rnd() * 6.283, x = X(lo + Math.cos(t) * d), y = Y(la + Math.sin(t) * d * .8), i = Math.round(y) * n + Math.round(x); if (!(px[i] > 152)) continue; dot(x, y, .75 + rnd() * .9, .10 + .55 * Math.pow(rnd(), 3)); } }
  if (bakeWith(gl)) return mingle(px, L, 190, 26, n, n, false);
  const t = new THREE.DataTexture(weave(px, null, L, 190, soft(px, n, n, 26), n, n), n, n, THREE.RGBAFormat, THREE.UnsignedByteType); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/** put the maps into one picture, turned upside down: land, dry, light, near a coast (world) or land, near a coast, light (close map) */
function weave(px, dry, L, gain, b, w, h) {
  const o = new Uint32Array(w * h), k = b.k * 255 * (1 + 1e-9); for (let y = 0; y < h; y++) (dry ? row4 : row3)(o, (h - 1 - y) * w - y * w, y * w, y * w + w, px, L, gain, b.s, k, dry); return new Uint8Array(o.buffer);
}
function row4(o, up, i, e, px, L, gain, s, k, dry) { for (; i < e; i++) { let l = L[i]; if (l > 0) { l *= gain; l = l > 255 ? 255 : l | 0; } o[i + up] = px[i] | dry[i] << 8 | l << 16 | (s[i] * k | 0) << 24; } }
function row3(o, up, i, e, px, L, gain, s, k) { for (; i < e; i++) { let l = L[i]; if (l > 0) { l *= gain; l = l > 255 ? 255 : l | 0; } o[i + up] = px[i] | (s[i] * k | 0) << 8 | l << 16 | 0xff000000; } }
/** the same on the graphics card, dry land included */
function mingle(px, L, gain, r, w, h, world) {
  const land = bytes(px, w, h), l = numbers(L, w, h), near = soften(land, w, h, r), rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: world ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping });
  paint(`uniform sampler2D land,l,near;uniform float gain;uniform vec2 size;uniform int world;uniform vec4 D[${DRY.length}];uniform float k[${DRY.length}];
void main(){ivec2 Q=ivec2(P.x,int(size.y)-1-P.y);vec3 a=floor(vec3(texelFetch(land,Q,0).r*255.+.5,texelFetch(near,Q,0).r*255.+.002,min(255.,texelFetch(l,Q,0).r*gain)));o=vec4(a,255.);
  if(world>0){vec2 e=vec2(Q)/size*vec2(360.,-180.)+vec2(-180.,90.);float d=0.;for(int i=0;i<${DRY.length};i++){vec2 q=(e-D[i].xy)/D[i].zw;d=max(d,k[i]*clamp(1.5-dot(q,q)*.8,0.,1.));}o=vec4(a.r,floor(d*255.),a.b,a.g);}o/=255.;}`, { land, l, near, gain, size: new THREE.Vector2(w, h), world: world ? 1 : 0, D: new Float32Array(DRY.flatMap(e => e.slice(0, 4))), k: new Float32Array(DRY.map(e => e[4])) }, w, h, rt);
  free(land, l, near); return rt.texture;
}
/** where it is dry: ellipses, each only in its own box */
function desert() {
  const dry = new Uint8Array(W * H);
  for (const [lo, la, a, b, v] of DRY) {
    const R = 1.37, y1 = Math.min(H - 1, Math.ceil((90 - la + b * R) / 180 * H)), x0 = Math.max(0, Math.floor((lo + 180 - a * R) / 360 * W)), x1 = Math.min(W - 1, Math.ceil((lo + 180 + a * R) / 360 * W));
    for (let y = Math.max(0, Math.floor((90 - la - b * R) / 180 * H)); y <= y1; y++) { const p = ((90 - y / H * 180 - la) / b) ** 2; for (let x = x0; x <= x1; x++) { const e = (x / W * 360 - 180 - lo) / a, q = 1.5 - (e * e + p) * .8; if (q <= 0) continue; const t = v * (q < 1 ? q : 1) * 255 | 0, i = y * W + x; if (t > dry[i]) dry[i] = t; } }
  }
  return dry;
}
function surface(gl) {
  const n = W * H, px = coast(W, H, -180, -90, 360, 180), L = new Float32Array(n);
  px[1134209] = 126; px[545828] = 128;                 // two texels on the edge between land and sea, as a canvas rounds them: every light after them hangs on it
  const rnd = seeded(77), dot = (lo, la, r, v) => spot(L, W, H, Math.round((lo + 180) / 360 * W), Math.round((90 - la) / 180 * H), r, v, Math.ceil(r * 2.4), 1.6, 1 / Math.max(.3, Math.cos(la * Math.PI / 180)), true);
  for (const [lo, la, w] of CITY) { dot(lo, la, .8 + w * .16, .35 + w * .075); const m = 16 + w * 13; for (let k = 0; k < m; k++) { const d = Math.pow(rnd(), 1.6) * (2.2 + w * 1.05), t = rnd() * 6.283, x = lo + Math.cos(t) * d, y = la + Math.sin(t) * d * .72, i = Math.min(H - 1, Math.max(0, Math.round((90 - y) / 180 * H))) * W + ((Math.round((x + 180) / 360 * W) % W) + W) % W; if (px[i] < 128) continue; dot(x, y, .55 + rnd() * .5, .1 + .5 * Math.pow(rnd(), 3)); } }
  // ice and high ground: soft enough for an eighth of the size
  const w2 = W / 8, h2 = H / 8, m2 = new Uint8Array(w2 * h2 * 4);
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
    const lo = (x * 8 + 4) / W * 360 - 180, la = 90 - (y * 8 + 4) / H * 180, i = ((h2 - 1 - y) * w2 + x) * 4; let ice = la < -64 ? 1 : la > 74 ? .8 : la > 62 ? (la - 62) / 26 : 0, hi = 0;
    for (let k = 0; k < ICE.length; k++) { const e = ICE[k], a = (lo - e[0]) / e[2], b = (la - e[1]) / e[3], q = a * a + b * b; if (q < 2) ice = Math.max(ice, Math.min(1, 2 - q * 1.2)); }
    for (let k = 0; k < HIGH.length; k++) { const e = HIGH[k], a = (lo - e[0]) / e[2], b = (la - e[1]) / e[3], q = a * a + b * b; if (q < 3) hi = Math.max(hi, e[4] * Math.exp(-q * 1.1)); }
    m2[i] = Math.min(1, ice) * 255; m2[i + 1] = hi * 255; m2[i + 3] = 255;
  }
  const zone = new THREE.DataTexture(m2, w2, h2, THREE.RGBAFormat, THREE.UnsignedByteType); zone.wrapS = THREE.RepeatWrapping; zone.minFilter = zone.magFilter = THREE.LinearFilter; zone.needsUpdate = true;
  if (bakeWith(gl)) { const t = mingle(px, L, 200, 9, W, H, true); t.zone = zone; return t; }
  const t = new THREE.DataTexture(weave(px, desert(), L, 200, soft(px, W, H, 9), W, H), W, H, THREE.RGBAFormat, THREE.UnsignedByteType); t.zone = zone; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function clouds(r) {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.wrapT = THREE.MirroredRepeatWrapping;
  // four storms only (lon, lat, size), the rest is weather
  const cy = [[151, 22, .060], [-38, 47, .17], [-163, 47, .12], [70, -46, .16]].map(([lo, la, r]) => { lo *= Math.PI / 180; la *= Math.PI / 180; return new THREE.Vector4(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), r * Math.sign(la)); });
  // OCT = 4: a number that the translator cannot know, so that it keeps the loop. Written out, the eleven clouds of noise took Windows 1.3 s to translate
  const q = quad(THREE, `${GLSL.hash}uniform int OCT;${GLSL.noise.replace('i<4', 'i<OCT')}
uniform vec4 c[4];
void main(){
  float lo=(vUv.x-.5)*6.2831853,la=(vUv.y-.5)*3.14159265;vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)),p0=p;float eye=0.,near=0.;
  for(int i=0;i<4;i++){float r=abs(c[i].w),d=distance(p0,c[i].xyz);if(d<r*2.6){float k=smoothstep(r*2.6,0.,d);float a=sign(c[i].w)*2.3*k*k;vec3 x=c[i].xyz;p=x*dot(x,p)*(1.-cos(a))+p*cos(a)+cross(x,p)*sin(a);eye+=k*k*.34*smoothstep(r*.05,r*.16,d);near=max(near,k);}}
  vec3 w=vec3(fbm(p*2.1+3.),fbm(p*2.1+9.),fbm(p*2.1+17.))-.47;vec3 w2=vec3(fbm(p*7.+31.),fbm(p*7.+5.),fbm(p*7.+23.))-.47;
  float big=fbm(p*vec3(2.4,4.6,2.4)+w*1.5+2.);                                     // where the weather is
  float mid=fbm(p*vec3(8.,15.,8.)+w*2.2+w2*1.5);float sm=fbm(p*vec3(27.,40.,27.)+w2*4.);float fi=fbm(p*vec3(88.,112.,88.)+w2*7.);
  float band=.085*exp(-pow((la-.10)/.13,2.))+.075*exp(-pow((abs(la)-.95)/.24,2.))-.075*exp(-pow((abs(la)-.42)/.16,2.));
  float cover=big+band+eye-.17*exp(-dot(p0-vec3(.63,.60,-.49),p0-vec3(.63,.60,-.49))*22.);  // clear skies over Korea and Japan
float dens=smoothstep(.40,.66,cover*.62+mid*.38+(sm-.47)*.20);
  float v=dens*(.30+.95*smoothstep(.30,.68,mid*.45+sm*.55))*(.55+.85*fi);          // torn, never cream
  float pop=smoothstep(.55,.70,fi*.6+sm*.4)*smoothstep(.36,.50,cover)*(1.-dens);v+=pop*.62;   // fields of small cumulus
  float ci=smoothstep(.52,.74,fbm(p*vec3(6.,30.,6.)+w*3.+40.))*smoothstep(.40,.6,big);v=max(v,ci*.30);
  gl_FragColor=vec4(clamp(v,0.,1.),mid,fi,sm);
}`, { c: { value: cy }, OCT: { value: 4 } });
  q.render(r, rt); r.setRenderTarget(null); return rt.texture;
}
export class Earth {
  constructor(renderer) {
    const f = x => ({ value: x });
    const sf = surface(renderer); this.u = { land: f(sf), zone: f(sf.zone), asia: f(close(renderer)), uAsia: { value: new THREE.Vector4((ASIA[0] + 180) / 360, (ASIA[1] + 90) / 180, 360 / ASIA[2], 180 / ASIA[3]) }, cloud: f(clouds(renderer)), uM: { value: new THREE.Matrix3() }, uL: { value: new THREE.Vector3(1, 0, 0) }, uPx: f(.01), uExp: f(1), uNight: f(1), uCl: f(0), uHalo: f(1), uK: f(1.3), uFade: f(1), uTint: { value: new THREE.Vector3(1, 1, 1) }, uCloudAmt: f(1) };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 v;uniform float uK;void main(){v=position.xy*uK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*uK,0.,1.);}',
      fragmentShader: `precision highp float;varying vec2 v;uniform sampler2D land,cloud,zone,asia;uniform vec4 uAsia;uniform mat3 uM;uniform vec3 uL,uTint;uniform float uPx,uExp,uNight,uCl,uHalo,uFade,uCloudAmt;
vec2 ll(vec3 p){return vec2(atan(p.x,p.z)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5);}
void main(){
  float r2=dot(v,v),r=sqrt(r2);float aa=uPx*1.1;float disk=1.-smoothstep(1.-aa,1.,r);
  vec3 col=vec3(0.);float day=0.;
  if(r<1.){
    vec3 n=vec3(v,sqrt(max(0.,1.-r2)));vec3 p=uM*n;vec2 q=ll(p);
    float lod=log2(max(1.,326.*uPx/max(n.z,.22)));
    vec4 s=textureLod(land,q,lod);vec4 cl=textureLod(cloud,q+vec2(uCl,0.),lod);vec4 zn=textureLod(zone,q,0.);
    vec2 aq=(q-uAsia.xy)*uAsia.zw,ae=min(aq,1.-aq);float ak=smoothstep(0.,.06,min(ae.x,ae.y));if(ak>0.){vec4 t=textureLod(asia,aq,log2(max(1.,978.*uPx/max(n.z,.22))));s.r=mix(s.r,t.r,ak);s.a=mix(s.a,t.g,ak);s.b=mix(s.b,t.b,ak);}
    vec3 nx=textureLod(cloud,q*vec2(7.,7.)+.3,lod+1.5).rgb;float e=.10+min(.38,lod*.09);float ld=smoothstep(.5-e,.5+e,s.r+(nx.b-.5)*.16);
    float nz=textureLod(cloud,q*vec2(3.,3.)+.7,lod+.6).g;float nf=textureLod(cloud,q*vec2(11.,9.)+.2,lod+2.).b;float ice=zn.r;float shelf=smoothstep(.02,.55,s.a)*(1.-ld);
    vec3 sea=mix(vec3(.0045,.022,.070),vec3(.012,.080,.125),shelf*shelf*.85);sea*=.86+.28*nz;
    float pack=smoothstep(.30,.62,ice+(nf-.5)*.55+(nz-.5)*.35);sea=mix(sea,mix(vec3(.20,.27,.34),vec3(.62,.68,.73),nf),pack);     // the north is ice, not paint
    vec3 grn=mix(vec3(.020,.044,.016),vec3(.082,.084,.036),smoothstep(.30,.66,nz*.6+nf*.4)),dry=mix(vec3(.27,.175,.090),vec3(.44,.32,.18),nz*.5+nf*.5);
    vec4 n5=textureLod(cloud,q*vec2(2.,2.)+.41,lod);float br=ld>.01?(textureLod(cloud,q*vec2(6.,6.)+.13,lod+1.).g-.47)*3.6+(n5.a-.47)*2.8+(n5.b-.47)*1.6:0.;float hi=zn.g*(.55+.9*nf);float dr=smoothstep(.30,.72,s.g+br*.62*smoothstep(0.,.25,s.g)*(1.3-s.g));hi=clamp(hi+br*.45*smoothstep(.03,.3,hi),0.,1.3);  // deserts and ranges fray at the edge
    vec3 gd=mix(grn,dry,dr*clamp(.62+(n5.b-.47)*1.3,.3,1.));gd=mix(gd,mix(vec3(.12,.095,.062),vec3(.30,.27,.23),smoothstep(.55,1.15,hi+(n5.b-.47)*1.1)),smoothstep(.18,.62,hi));gd=mix(gd,vec3(.66,.71,.76)*(.8+.35*nf),smoothstep(.22,.66,ice+(nz-.5)*.5+hi*.15));
    vec3 base=mix(sea,gd,ld);
    float mu=dot(n,uL);day=smoothstep(-.075,.22,mu);float dif=max(mu,0.);
    vec3 h=normalize(uL+vec3(0.,0.,1.));vec3 hn=normalize(n+vec3(nx.b-.5,nf-.5,0.)*.10);float sp=(pow(max(dot(hn,h),0.),70.)*.13+pow(max(dot(n,h),0.),14.)*.022)*(1.-ld)*(1.-pack)*(.25+1.4*nx.b);
    float csh=textureLod(cloud,q+vec2(uCl,0.)+(uM*uL).xy*vec2(-.0022,.0022),lod).r*uCloudAmt;
    vec3 li=vec3(1.,.965,.90)*(dif*1.1+.03*day)*2.6;
    vec3 lit=base*li*(1.-.55*csh)+sp*vec3(1.,.93,.8)*day*(1.-csh);
    float cv=cl.r*uCloudAmt;cv=cv*cv*(3.-2.*cv)*.5+cv*.5;
    vec3 warm=mix(vec3(1.,.50,.26),vec3(1.),smoothstep(.0,.26,mu));
    lit=mix(lit,vec3(.86,.89,.93)*warm*(pow(dif,.75)*1.75+.02*day),clamp(cv,0.,1.)*.95);
    float fr=pow(1.-n.z,2.6),f2=pow(1.-n.z,1.2);
    lit=mix(lit,vec3(.16,.40,.92)*(dif*1.9+.12*day)*1.25,clamp(fr*.54+f2*.12,0.,.70));
    lit+=vec3(.20,.52,1.)*pow(1.-n.z,6.)*day*.75;
    float nt=1.-smoothstep(-.16,.05,mu);
    float lg=s.b*(.55+.9*textureLod(cloud,q*vec2(23.,23.),lod+1.).b)*(1.-cv*.75);
    lit+=nt*uNight*(vec3(1.,.64,.27)*pow(lg,1.35)*2.2+vec3(1.,.9,.7)*pow(lg,4.)*2.);
    lit+=nt*vec3(.0025,.006,.014)*(1.+cv*2.+f2*1.6);
    col=lit*uExp;
  }
  float o=max(0.,r-1.);vec2 dir=v/max(r,1e-4);float hd=dot(vec3(dir,0.),uL);float hl=smoothstep(-.28,.5,hd);
  float ha=(exp(-o*95.)*.60+exp(-o*30.)*.07+exp(-o*8.)*.010)*hl*uHalo*(1.-disk);ha*=smoothstep(1.3,1.12,r);
  vec3 c=col*disk+vec3(.17,.46,1.)*ha*uExp*1.25;
  gl_FragColor=vec4(c*uTint*uFade,disk*uFade);
}` });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
    this._e = new THREE.Euler(); this._m = new THREE.Matrix4(); this._v = new THREE.Vector3();
  }
  /** lon/lat (degrees) at the middle of the disc, roll (radians) */
  face(lon, lat, roll = 0) { const a = this._m.makeRotationFromEuler(this._e.set(-lat * Math.PI / 180, lon * Math.PI / 180, 0, 'YXZ')); const z = new THREE.Matrix4().makeRotationZ(-roll); a.multiply(z); this.u.uM.value.setFromMatrix4(a); }
  /** direction to the sun as seen on the disc: x right, y up, z towards us */
  light(x, y, z) { this.u.uL.value.set(x, y, z).normalize(); }
  /** hang it in the sky: pos (world), radius (world), camera; px = pixels per radius */
  put(pos, rad, cam, px) { this.mesh.position.copy(pos); this.mesh.scale.setScalar(rad); this.mesh.quaternion.copy(cam.quaternion); this.u.uPx.value = 1 / Math.max(1, px); }
}
