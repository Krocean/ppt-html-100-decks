/* cabin.js : a room of four couches seen from above, one window. The couches are a relief (height field + horizon map),
 * so the patch of sunlight that walks over them throws the same razor shadows as on the moon. */
import * as THREE from 'three';
import { plate, soft, red } from './terrain.js';
import { paint, soften, picture, fours, free } from './bake.js';
import { seeded } from './stage.js';
const W = 12, H = 6.6, NX = 1536, NY = 845, K = NX / W, CS = 56;
export const CREW = [['리드 와이즈먼', '선장'], ['빅터 글로버', '조종사'], ['크리스티나 코크', '임무 전문가'], ['제러미 핸슨', '임무 전문가 · 캐나다']];
const CX = [-3.98, -1.33, 1.33, 3.98];
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); };
// every layer: [draw(g, cx), height, pillow radius px, colour, from y, to y]
const LAYERS = [
  [(g, x) => { rr(g, x, .16, 2.42, 5.1, .28); g.fill(); }, .22, 2, '#24262b', -2.4, 2.72],
  [(g, x) => { rr(g, x, .16, 2.2, 4.86, .2); g.fill(); }, .12, 2, '#16181c', -2.28, 2.6],
  [(g, x) => { rr(g, x, .10, 1.86, 1.62, .24); g.fill(); rr(g, x - .48, 1.72, .86, 1.36, .22); g.fill(); rr(g, x + .48, 1.72, .86, 1.36, .22); g.fill(); rr(g, x, -1.22, 1.3, .62, .24); g.fill(); }, .52, 13, '#5b5c60', -1.54, 2.41],
  [(g, x) => { g.lineCap = 'round'; g.lineWidth = .19; g.beginPath(); g.moveTo(x - .42, -1.0); g.bezierCurveTo(x - .5, -.5, x - .34, .1, x - .06, .52); g.moveTo(x + .42, -1.0); g.bezierCurveTo(x + .5, -.5, x + .34, .1, x + .06, .52); g.moveTo(x - .98, .74); g.quadraticCurveTo(x - .5, .78, x - .1, .6); g.moveTo(x + .98, .74); g.quadraticCurveTo(x + .5, .78, x + .1, .6); g.moveTo(x, .6); g.lineTo(x, 1.2); g.stroke(); }, .15, 2, '#b9a273', -1.11, 1.31],
  [(g, x) => { g.beginPath(); g.arc(x, .58, .17, 0, 7); g.fill(); rr(g, x - .43, -.42, .27, .15, .03); g.fill(); rr(g, x + .43, -.42, .27, .15, .03); g.fill(); }, .17, 1, '#8d8f92', -0.51, 0.76],
  [(g, x) => { rr(g, x, -1.86, 2.12, .74, .05); g.fill(); }, .10, 1, '#b3a994', -2.24, -1.48]
];
/** the points around that can be the nearest one somewhere in a small square: only a few */
function nearest(P, grid, gx, gy, X, Y, x1, y1) {
  const cx = X / CS | 0, cy = Y / CS | 0, list = [], from = []; let far = 1e9;
  for (let j = Math.max(0, cy - 1); j <= Math.min(gy - 1, cy + 1); j++) for (let i = Math.max(0, cx - 1); i <= Math.min(gx - 1, cx + 1); i++) for (const n of grid[j * gx + i]) {
    const a = P[n] - X, b = x1 - P[n], c = P[n + 1] - Y, d = y1 - P[n + 1], u = a > b ? a : b, v = c > d ? c : d, s = a < 0 ? a : b < 0 ? b : 0, t = c < 0 ? c : d < 0 ? d : 0, e = u * u + v * v; if (e < far) far = e; list.push(n); from.push(s * s + t * t);
  }
  return list.filter((n, i) => from[i] <= far);
}
function facet(h, o, x, e, y, P, list) { // the plane of the nearest point, along a piece of a row
  const N = list.length; if (N === 1) { const n = list[0], v = ((y - P[n + 1]) * P[n + 3] - P[n] * P[n + 2]) * .22 + P[n + 4] * 1.6, d = P[n + 2] * .22; for (; x < e; x++) h[o + x] = x * d + v; return; }
  for (; x < e; x++) { let q = 0, b = 1e9; for (let i = 0; i < N; i++) { const n = list[i], u = P[n] - x, v = P[n + 1] - y, d = u * u + v * v; if (d < b) { b = d; q = n; } } h[o + x] = ((x - P[q]) * P[q + 2] + (y - P[q + 1]) * P[q + 3]) * .22 + P[q + 4] * 1.6; }
}
function waves(sum, a, b, y, w) { // three waves |sin|, step by step: sin(p + d) = 2 cos d sin p - sin(p - d)
  const st = v => { const d = Math.cos(v[0]) * v[1], p = (a * Math.cos(v[0]) + y * Math.sin(v[0])) * v[1] + v[2]; return [2 * Math.cos(d), Math.sin(p), Math.sin(p - d)]; }, A = st(w[0]), B = st(w[1]), C = st(w[2]), c = A[0], d = B[0], e = C[0]; let s = A[1], t = A[2], u = B[1], v = B[2], p = C[1], q = C[2];
  for (let x = a; x < b; x++) { sum[x] += (s < 0 ? -s : s) + (u < 0 ? -u : u) + (p < 0 ? -p : p); t = c * s - t; v = d * u - v; q = e * p - q; const i = s, j = u, k = p; s = t; u = v; p = q; t = i; v = j; q = k; }
}
function across(h, c, a, b, k) { for (let i = a; i < b; i++) c[i] = (h[i - 2] + h[i + 2] + 2 * (h[i - 1] + h[i + 1]) + 3 * h[i]) * k; }
function down(h, c, o, a, b, nx, k) { for (let i = o + a, e = o + b; i < e; i++) h[i] = (c[i - 2 * nx] + c[i + 2 * nx] + 2 * (c[i - nx] + c[i + nx]) + 3 * c[i]) * k; }
/** crinkled foil: folded planes (every texel belongs to the nearest of the points in the nine cells around it) and long waves, softened by a texel.
 * It is made only where the couches (mask m) do not hide it, and two texels further, for the blur */
function foil(h, nx, ny, m, full, P, grid, gx, gy, wv) {
  const S = 8, run = new Int16Array(ny * 16), cnt = new Uint8Array(ny), sum = new Float64Array(nx), sq = [];
  for (let y = 0; y < ny; y++) {
    const o = y * nx, u = Math.max(0, y - 2) * nx, d = Math.min(ny - 1, y + 2) * nx, k = y * 16; let n = 0, x = 0;
    while (x < nx) { while (x < nx && m[o + x] >= full && m[u + x] >= full && m[d + x] >= full) x++; if (x >= nx) break; const a = Math.max(0, x - 2); while (x < nx && (m[o + x] < full || m[u + x] < full || m[d + x] < full)) x++; const b = Math.min(nx, x + 2); if (n && a <= run[k + n - 1]) run[k + n - 1] = b; else { run[k + n++] = a; run[k + n++] = b; } }
    cnt[y] = n; if (y % S === 0) sq.length = 0; const Y = y - y % S, yb = Math.min(ny, Y + S) - 1;
    for (let r = 0; r < n; r += 2) {
      const a = run[k + r], b = run[k + r + 1];
      for (let X = a - a % S; X < b; X += S) facet(h, o, Math.max(a, X), Math.min(b, X + S), y, P, sq[X / S] || (sq[X / S] = nearest(P, grid, gx, gy, X, Y, Math.min(nx, X + S) - 1, yb)));
      sum.fill(0, a, b); for (let i = 0; i < 9; i += 3) waves(sum, a, b, y, wv.slice(i, i + 3)); for (let x = a; x < b; x++) h[o + x] += sum[x] * 1.1;
    }
  }
  const c = new Float32Array(h.length), k = 1 / 9;      // 1 2 3 2 1 across and down; the outermost two texels fade to nothing anyway
  for (let y = 0; y < ny; y++) for (let r = y * 16; r < y * 16 + cnt[y]; r += 2) across(h, c, y * nx + Math.max(2, run[r]), y * nx + Math.min(nx - 2, run[r + 1]), k);
  for (let y = 2; y < ny - 2; y++) for (let r = y * 16; r < y * 16 + cnt[y]; r += 2) down(h, c, y * nx, run[r], run[r + 1], nx, k);
}
/** put one row of a layer on what is there */
function under(h, s, o, p, x0, x1, k, a) { for (let x = x0; x <= x1; x++) { let v = s[p + x] * k; if (v > .004) { v *= 1.4; h[o + x] = v >= 1 ? a : h[o + x] + (a - h[o + x]) * v; } } }
function flat(h, s, o, p, x0, x1, k, a) { for (let x = x0; x <= x1; x++) { const v = s[p + x] * k; if (v > .004) h[o + x] += a * v; } }
function pillow(h, s, o, p, x0, x1, k, a, px) { for (let x = x0; x <= x1; x++) { const e = px[p + x]; if (!e) continue; let v = s[p + x] * k * 1.9 - .9; v = .35 / 255 * e + .65 * (v < 0 ? 0 : v > 1 ? 1 : v); if (v > .004) h[o + x] += a * v; } }
/** THREE.PlaneGeometry without its lists and its normals, which nobody here needs */
function sheet(w, h, nx, ny) {
  const g = new THREE.BufferGeometry(), p = new Float32Array((nx + 1) * (ny + 1) * 3), t = new Float32Array((nx + 1) * (ny + 1) * 2), q = new Uint32Array(nx * ny * 6);
  for (let y = 0, i = 0, j = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { p[i++] = x * (w / nx) - w / 2; p[i++] = h / 2 - y * (h / ny); i++; t[j++] = x / nx; t[j++] = 1 - y / ny; }
  for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + nx + 1; q[i++] = a; q[i++] = b; q[i++] = a + 1; q[i++] = b; q[i++] = b + 1; q[i++] = a + 1; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2)); g.setIndex(new THREE.BufferAttribute(q, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(w, h) / 2); return g;
}
const FOIL = `uniform sampler2D p,c;uniform vec3 w[9];                  // see foil()
void main(){vec2 x=vec2(P);ivec2 C=P/${CS},m=textureSize(c,0);float b=1e9;vec4 q=vec4(0.);float e=0.;
  for(int n=0;n<9;n++){ivec2 D=C+ivec2(n%3,n/3)-1;if(D.x<0||D.y<0||D.x>=m.x||D.y>=m.y)continue;vec2 r=texelFetch(c,D,0).rg;for(int i=int(r.x);i<int(r.y);i++){vec4 t=texelFetch(p,ivec2(i,0),0);vec2 d=t.xy-x;float l=dot(d,d);if(l<b){b=l;q=t;e=texelFetch(p,ivec2(i,1),0).r;}}}
  float s=0.;for(int i=0;i<9;i++)s+=abs(sin((x.x*cos(w[i].x)+x.y*sin(w[i].x))*w[i].y+w[i].z));o.r=dot(x-q.xy,q.zw)*.22+e*1.6+s*1.1;}`;
const PILE = `uniform sampler2D f,a,b,c,d;uniform float t[6];float on(float v){return v>.004?v:0.;}
void main(){float h=texelFetch(f,P,0).r;vec3 A=texelFetch(a,P,0).rgb,B=texelFetch(b,P,0).rgb;float C=texelFetch(c,P,0).b,D=texelFetch(d,P,0).b;
  if(A.r>.004)h=mix(h,t[0],min(1.,A.r*1.4));h+=on(A.g)*t[1]+on(A.b)*t[3]+on(B.r)*t[4]+on(B.g)*t[5];if(D>0.)h+=on(.35*D+.65*clamp(C*1.9-.9,0.,1.))*t[2];o.r=h;}`;
export class Cabin {
  constructor(gl) {
    const [cc, k] = canvas(2048, Math.round(2048 * H / W)); const kk = 2048 / W, rnd = seeded(9);
    k.fillStyle = '#9a7432'; k.fillRect(0, 0, cc.width, cc.height); k.setTransform(kk, 0, 0, kk, cc.width / 2, cc.height / 2);
    const nx = NX, ny = NY, gx = Math.ceil(nx / CS) + 1, gy = Math.ceil(ny / CS) + 1, grid = [...Array(gx * gy)].map(() => []), wv = [], P = new Float64Array(1500 * 5);
    for (let i = 0; i < P.length; i += 5) { P[i] = rnd() * nx; P[i + 1] = rnd() * ny; P[i + 2] = (rnd() - .5) * 1.1; P[i + 3] = (rnd() - .5) * 1.1; P[i + 4] = rnd() * .5; grid[(P[i + 1] / CS | 0) * gx + (P[i] / CS | 0)].push(i); }
    for (let i = 0; i < 9; i++) wv.push([rnd() * 6.28, .006 + rnd() * .02, rnd() * 6.28]);
    for (const [draw, , , col] of LAYERS) { k.fillStyle = k.strokeStyle = col; CX.forEach(x => draw(k, x)); }
    const black = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, nx, ny); g.setTransform(K, 0, 0, K, nx / 2, ny / 2); };
    this.tex = plate(gl, {
      nx, ny, w: W, seed: 3, cover: 0, rmax: .001, rough: 0,
      paint: () => {
        const pts = new Float32Array(1500 * 8), at = new Float32Array(gx * gy * 4); let n = 0; grid.forEach((c, i) => { at[i * 4] = n; for (const p of c) { pts.set(P.subarray(p, p + 4), n * 4); pts[(1500 + n) * 4] = P[p + 4]; n++; } at[i * 4 + 1] = n; });
        const tp = fours(pts, 1500, 2), ta = fours(at, gx, gy), raw = paint(FOIL, { p: tp, c: ta, w: new Float32Array(wv.flat()) }, nx, ny);
        // three layers share one picture, each in a colour of its own
        const [s, q] = [[0, 1, 3], [4, 5, 2]].map(l => { const [c, g] = canvas(nx, ny); black(g); g.globalCompositeOperation = 'screen'; l.forEach((n, i) => { g.fillStyle = g.strokeStyle = ['#f00', '#0f0', '#00f'][i]; CX.forEach(x => LAYERS[n][0](g, x)); }); return picture(c); });
        const f = soften(raw, nx, ny, 1), a = soften(s, nx, ny, 2, true), b = soften(q, nx, ny, 1, true), c = soften(q, nx, ny, 13, true);
        const h = paint(PILE, { f, a, b, c, d: q, t: new Float32Array(LAYERS.map(l => l[1] * K)) }, nx, ny); free(tp, ta, raw, s, q, f, a, b, c); return [h, 1];
      },
      base: h => { // the same with loops
        const g = canvas(nx, ny)[1], mask = ([draw, , r, , t, b]) => { // paint a layer as a soft mask. t..b: the rows it lies in (with room for the blur)
          const y0 = Math.max(0, Math.floor(ny / 2 + t * K) - 4 * r - 6), h = Math.min(ny, Math.ceil(ny / 2 + b * K) + 4 * r + 6) - y0;
          black(g); g.fillStyle = g.strokeStyle = '#fff'; CX.forEach(x => draw(g, x)); const px = red(g, 0, y0, nx, h), m = soft(px, nx, h, r); return { px, s: m.s, k: m.k, x0: m.x0, x1: m.x1, y0: m.y0, y1: m.y1, top: y0 };
        };
        const base = mask(LAYERS[0]), all = new Int32Array(nx * ny); all.set(base.s, base.top * nx); foil(h, nx, ny, all, Math.ceil(1 / 1.4 / base.k), P, grid, gx, gy, wv);
        for (let y = base.y0; y <= base.y1; y++) under(h, base.s, (y + base.top) * nx, y * nx, base.x0, base.x1, base.k, LAYERS[0][1] * K);
        for (const l of LAYERS.slice(1)) { const m = mask(l); for (let y = m.y0; y <= m.y1; y++) (l[2] > 6 ? pillow : flat)(h, m.s, (y + m.top) * nx, y * nx, m.x0, m.x1, m.k, l[1] * K, m.px); }
      }
    });
    // seams, wear, words
    k.lineCap = 'round'; CX.forEach((x, i) => {
      k.strokeStyle = 'rgba(20,18,14,.5)'; k.lineWidth = .018; for (const y of [-.32, .16, .56]) { k.beginPath(); k.moveTo(x - .88, y); k.lineTo(x + .88, y); k.stroke(); }
      k.strokeStyle = 'rgba(120,110,90,.55)'; k.lineWidth = .014; k.setLineDash([.05, .035]); rr(k, x, -1.86, 2.02, .64, .03); k.stroke(); k.setLineDash([]);
      k.save(); k.translate(x, -1.86); k.scale(.01, .01); k.fillStyle = '#131316'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '400 31px Title'; k.letterSpacing = '-0.5px'; k.fillText(CREW[i][0], 0, -11); k.font = '400 20px Text'; k.letterSpacing = '0px'; k.fillStyle = k.strokeStyle = '#131316'; k.lineWidth = .7; k.fillText(CREW[i][1], 0, 18); k.strokeText(CREW[i][1], 0, 18); k.restore();
    });
    this.col = new THREE.CanvasTexture(cc); this.col.flipY = false; this.col.anisotropy = 8; this.col.generateMipmaps = true; this.col.minFilter = THREE.LinearMipmapLinearFilter;
    const f = v => ({ value: v }); this.scene = new THREE.Scene();
    this.u = { tp: f(this.tex), col: f(this.col), uPatch: { value: new THREE.Vector4(0, 0, 1.45, 2.0) }, uE: f(.5), uAmb: f(1), uHel: { value: new THREE.Vector4(3.4, -1.0, 2.3, 1) }, uSunI: f(1), uRot: f(.2), uSeep: f(1) };
    const LIGHT = `uniform vec4 uPatch,uHel;uniform float uE,uAmb,uSunI,uRot,uSeep;
vec3 sunL(){return normalize(vec3(-cos(uE),.0,sin(uE)));}
float patchAt(vec3 p){vec3 L=sunL();vec2 q=p.xy-L.xy/L.z*p.z-uPatch.xy;float c=cos(uRot),s=sin(uRot);q=mat2(c,-s,s,c)*q;q.x+=q.y*.16;float r=.42;vec2 d=abs(q)-uPatch.zw+r;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-r;return smoothstep(.022,-.022,e);}`;
    this.wall = new THREE.Mesh(sheet(W, H, 640, 352), new THREE.ShaderMaterial({ uniforms: this.u,
      vertexShader: `uniform sampler2D tp;varying vec3 vP;varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);float h=textureLod(tp,v,1.).r;vP=vec3(position.xy,h);gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);}`,
      fragmentShader: `precision highp float;uniform sampler2D tp,col;varying vec3 vP;varying vec2 v;${LIGHT}
void main(){vec4 t=texture2D(tp,v);vec3 a=texture2D(col,v).rgb;a*=a;vec3 L=sunL(),V=normalize(cameraPosition-vP);vec3 n=normalize(vec3(-t.y,t.z,1.));
  float foil=smoothstep(.16,.34,(a.r-a.b)/(a.r+a.b+.02))*step(a.g,a.r*.9);
  float w=.006+fwidth(t.a)*.6,lit=smoothstep(-w,w,tan(uE)-t.a)*patchAt(vP);
  vec3 h=vP-uHel.xyz;float bb=dot(h,L);float hd=length(h-L*bb);lit*=1.-smoothstep(uHel.w*1.02,uHel.w*.985,hd)*step(bb,0.);
  float df=max(dot(n,L),0.);vec3 hv=normalize(L+V);float sp=pow(max(dot(n,hv),0.),mix(18.,60.,foil));
  vec3 sun=vec3(1.,.955,.87)*4.2*uSunI;vec3 c=a*df*lit*sun+mix(vec3(.02),vec3(1.,.72,.32)*1.6,foil)*sp*lit*sun*.5;
  vec2 dp=vP.xy-uPatch.xy;float bo=exp(-dot(dp,dp)/11.);float occ=.45+.55*smoothstep(0.,.75,vP.z)+.0;
  vec3 am=mix(vec3(.075,.10,.15),vec3(.62,.50,.33),bo*uSunI)*uAmb;float up=.55+.45*dot(n,normalize(vec3(.2,.55,.8)));
  float tape=smoothstep(1.50,1.56,vP.y)*smoothstep(2.22,2.16,vP.y)*(1.-foil);c+=a*(am+vec3(.17,.155,.13)*tape*uAmb)*up*occ;   // names stay readable in the shade
  vec3 r=reflect(-V,n);float gl=pow(clamp(dot(r,normalize(vec3(dp.x*-.25,dp.y*-.25,1.))),0.,1.),9.);c+=foil*vec3(.55,.34,.11)*gl*(.10+.9*bo*uSunI)*uAmb*.55*occ;
  gl_FragColor=vec4(c,1.);}` })); this.wall.frustumCulled = false; this.scene.add(this.wall);
    this.hu = { ...this.u, uView: f(null), uMixV: f(0), uGold: f(1), uM: { value: new THREE.Matrix3() }, uRes: { value: new THREE.Vector2(1280, 720) }, uBulge: f(1) };
    this.helmet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({ uniforms: this.hu,
      vertexShader: `varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `precision highp float;varying vec3 vN,vP;uniform sampler2D uView;uniform float uMixV,uGold,uBulge;uniform mat3 uM;uniform vec2 uRes;${LIGHT}
vec3 env(vec3 r){                                            // what the visor sees: the couches, the patch, the window
  vec3 c=mix(vec3(.012,.014,.02),vec3(.10,.075,.045),smoothstep(-.2,-1.,r.z));
  if(r.z<0.){vec2 h=vP.xy+r.xy*(vP.z/max(-r.z,.05));float s=patchAt(vec3(h,.3));float st=smoothstep(.05,.12,abs(fract(h.x/2.65)-.5));c+=(vec3(.9,.8,.62)*s*1.6+vec3(.10,.085,.06))*st*exp(-dot(h,h)*.012);}
  vec3 L=sunL();vec3 w=normalize(L+vec3(.0,.25,.0));vec3 x=normalize(cross(vec3(0.,1.,0.),w)),y=cross(w,x);vec2 q=vec2(dot(r,x),dot(r,y))/max(dot(r,w),.01);vec2 d=abs(q)-vec2(.20,.27)+.08;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.08;
  if(dot(r,w)>0.){c+=vec3(1.,.96,.88)*9.*smoothstep(.02,-.02,e)*uSunI;c=mix(c,vec3(.03),smoothstep(.02,.03,e)*smoothstep(.09,.07,e));}
  return c;}
void main(){vec3 n=normalize(vN),V=normalize(cameraPosition-vP),L=sunL();vec3 l=uM*n;           // l: direction on the helmet itself
  float vis=length(vec2(atan(l.x,l.z)/1.16,(l.y-.02)/.64));float rim=smoothstep(1.,.985,vis),edge=smoothstep(1.09,1.075,vis)*(1.-rim);
  float s=patchAt(vP);vec3 sun=vec3(1.,.955,.87)*4.2*uSunI;float df=max(dot(n,L),0.);vec2 dp=vP.xy-uPatch.xy;float bo=exp(-dot(dp,dp)/11.)*uSunI;
  vec3 am=(mix(vec3(.05,.06,.08),vec3(.34,.27,.17),bo)*(.6-.4*n.z)+vec3(.05,.055,.065)*(.6+.4*n.y))*uAmb;
  float line=smoothstep(.012,.006,abs(l.y+.70))+smoothstep(.010,.005,abs(abs(atan(l.x,l.z))-1.85));vec3 sh=vec3(.80,.78,.73)*(1.-.6*clamp(line,0.,1.));
  if(l.y<-.76)sh=vec3(.32,.33,.35);
  vec3 c=sh*(df*s*sun+am)+vec3(1.)*pow(max(dot(n,normalize(L+V)),0.),50.)*s*.9;
  vec3 r=reflect(-V,n);float fr=.55+.45*pow(1.-max(dot(n,V),0.),3.);
  vec3 g=env(r)*mix(vec3(1.),vec3(1.,.70,.30),uGold)*fr+vec3(.05,.032,.010)*uGold;
  if(uMixV>0.){vec2 q=gl_FragCoord.xy/uRes;vec2 o=(q-.5);q=.5+o*(1.+uBulge*dot(o,o)*2.2)/(1.+uBulge*.62);vec2 qe=min(q,1.-q);vec3 b=texture2D(uView,q).rgb*smoothstep(0.,.02,min(qe.x,qe.y)+(1.-uBulge)*.05)*mix(vec3(1.),vec3(1.05,.74,.36),uGold);g=mix(g,b,uMixV);}
  c=mix(c,vec3(.035,.033,.03)*(1.+df*s*6.),edge);c=mix(c,g,rim);gl_FragColor=vec4(c,1.);}` })); this.scene.add(this.helmet);
    this.cam = new THREE.PerspectiveCamera(37.2, 16 / 9, .02, 60); this.e = new THREE.Euler(); this.m4 = new THREE.Matrix4();
  }
}
