/* world.js : 우주에 뜬 금 원반 하나와 그 둘레의 것들 (별, 바늘, 벨벳 줄, 번짐) */
import * as THREE from 'three';
import { COMMON, DISC_VERT, DISC_FRAG, ROPE_VERT, ROPE_FRAG, FIN_VERT, FIN_FRAG, RING_FRAG } from './gold.js';
import { Bloom, GLSL } from './fx.js';
import { seeded, mix } from './stage.js';
export const PITCH = .01, R0 = 8.2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function ringNoise() {
  const n = 2048, d = new Uint8Array(n * 4), r = seeded(41); for (let i = 0; i < d.length; i++) d[i] = Math.floor(255 * (r() * .6 + r() * .4));
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/** 상자 번짐 한 번(가로, 세로). 글자가 있는 네모 b = [x0, y0, x1, y1] 안팎 r 까지만 돈다: 그 밖은 0 이다. s 를 고쳐 쓰고 넓어진 네모를 돌려준다 */
function box(s, d, w, h, r, b) {
  const k = 1 / (2 * r + 1), x0 = Math.max(0, b[0] - r), x1 = Math.min(w, b[2] + r), y0 = Math.max(0, b[1] - r), y1 = Math.min(h, b[3] + r), e1 = Math.min(x1, w - r - 1), run = new Float32Array(w), ya = b[1], yb = b[3];
  for (let y = ya; y < yb; y++) { const o = y * w, m = Math.min(e1, r + x0); let sum = 0, x = x0; for (let q = x0; q <= x0 + r && q < w; q++) sum += s[o + q];
    for (; x < m; x++) { d[o + x] = sum * k; sum += s[o + x + r + 1]; } for (; x < e1; x++) { d[o + x] = sum * k; sum += s[o + x + r + 1] - s[o + x - r]; } for (; x < x1; x++) { d[o + x] = sum * k; sum -= x - r >= 0 ? s[o + x - r] : 0; } }
  for (let y = y0; y <= Math.min(y0 + r, h - 1); y++) if (y >= ya && y < yb) for (let x = x0, o = y * w; x < x1; x++) run[x] += d[o + x];
  for (let y = y0; y < y1; y++) { const o = y * w, p = o + (r + 1) * w, m = o - r * w, come = y + r + 1 >= ya && y + r + 1 < yb, go = y - r >= ya && y - r < yb;
    if (come && go) for (let x = x0; x < x1; x++) { const v = run[x]; s[o + x] = v * k; run[x] = v + (d[p + x] - d[m + x]); }
    else if (come) for (let x = x0; x < x1; x++) { const v = run[x]; s[o + x] = v * k; run[x] = v + d[p + x]; }
    else if (go) for (let x = x0; x < x1; x++) { const v = run[x]; s[o + x] = v * k; run[x] = v - d[m + x]; }
    else for (let x = x0; x < x1; x++) s[o + x] = run[x] * k; }
  return [x0, y0, x1, y1];
}
let slate = null, sheets = [];                              // 그림판 하나와 셈판 셋을 돌려 쓴다
/** 글자 그림 → 새김 높이: r 원본, g 좁은 번짐, b 넓은 번짐 */
export function engraveTexture(draw, w = 2048, h = 1024, r1 = 3, r2 = 26) {
  const c = slate || (slate = document.createElement('canvas')); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), N = w * h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; draw(g, w, h);
  const px = new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), f = new Uint8Array(N * 4), out = new Uint32Array(f.buffer).fill(0xff000000), ink = [w, h, 0, 0]; if (!sheets[0] || sheets[0].length < N) sheets = [0, 1, 2].map(() => new Float32Array(N)); const [d, b1, b2] = sheets; b1.fill(0, 0, N); b2.fill(0, 0, N);
  for (let y = 0, i = 0; y < h; y++) { let l = -1, m = 0; for (let x = 0; x < w; x++, i++) { const v = px[i] & 255; if (v) { b1[i] = b2[i] = v; if (l < 0) l = x; m = x; } } if (l >= 0) { if (l < ink[0]) ink[0] = l; if (m >= ink[2]) ink[2] = m + 1; if (y < ink[1]) ink[1] = y; ink[3] = y + 1; } }
  box(b1, d, w, h, r1, box(b1, d, w, h, r1, ink)); const [x0, y0, x1, y1] = box(b2, d, w, h, r2, box(b2, d, w, h, r2, ink));
  // 캔버스는 위가 0줄이다. 텍스처는 아래가 0줄이므로 뒤집는다
  for (let y = y0; y < y1; y++) for (let x = x0, i = y * w + x0, o = (h - 1 - y) * w + x0; x < x1; x++, i++, o++) { const q = b2[i] * 1.6; out[o] = 0xff000000 | (q > 255 ? 255 : q) << 16 | b1[i] << 8 | px[i] & 255; }
  const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

/** 다 새겼으면 판을 돌려준다 */
export const engraveDone = () => { slate = null; sheets = []; };

function fineGeometry() {
  const xs = [], lo = -(R0 - 3.92) / PITCH, hi = (10 - R0) / PITCH;
  for (let i = 0; i <= 26; i++) xs.push(lo + (-20 - lo) * (1 - Math.pow(1 - i / 26, 3)));
  for (let g = -20; g < -8; g += 1 / 10) xs.push(g); for (let g = -8; g < 8; g += 1 / 30) xs.push(g); for (let g = 8; g < 20; g += 1 / 10) xs.push(g);
  for (let i = 0; i <= 22; i++) xs.push(20 + (hi - 20) * Math.pow(i / 22, 3));
  xs.sort((a, b) => a - b); const ax = xs.filter((x, i) => !i || x - xs[i - 1] > 1e-4), ys = [], m = 424, K = 9.2;
  for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1; ys.push(Math.sign(u) * Math.PI * Math.sinh(Math.abs(u) * K) / Math.sinh(K) + 0); }
  const nx = ax.length, ny = ys.length, a = new Float32Array(nx * ny * 2), idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { a[(j * nx + i) * 2] = ax[i]; a[(j * nx + i) * 2 + 1] = ys[j]; }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = j * nx + i; idx[k++] = p; idx[k++] = p + nx; idx[k++] = p + 1; idx[k++] = p + 1; idx[k++] = p + nx; idx[k++] = p + nx + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('ga', new THREE.BufferAttribute(a, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(V3(), 1e9); return g;
}

export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 16 / 9, .1, 3000); this.cam.matrixAutoUpdate = true;
    this.bloom = new Bloom(THREE, r, { levels: 6, samples: 4,
      uniforms: `uniform float uT,uBlur,uFade,uExp;uniform vec2 uC;uniform vec3 uBg;${GLSL.dither}${GLSL.aces}`,
      values: { uT: { value: 0 }, uBlur: { value: 0 }, uFade: { value: 1 }, uExp: { value: 1 }, uC: { value: new THREE.Vector2(.5, .5) }, uBg: { value: V3(.0019, .0015, .0031) } },
      finish: `vec3 finish(vec3 c,vec2 uv){
        if(uBlur>.001){vec2 d=(uC-uv)*uBlur;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 q=vec3(0.);for(int i=0;i<9;i++)q+=min(texture2D(a,uv+d*(float(i)+j)/9.).rgb,vec3(12.));c+=q/9.-texture2D(a,uv).rgb;}
        c=max(c,0.)*uExp+uBg;
        vec2 v=(uv-.5)*vec2(1.,.8);c*=1.-dot(v,v)*.75;
        c=toSrgb(aces(c));float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;float L=max(c.r,max(c.g,c.b));c+=g*.010*smoothstep(.1,.3,L);c=mix(vec3(.0235,.0196,.0392),c,smoothstep(.035,.095,L));
        return dither(c*uFade,gl_FragCoord.xy);}` });
    this.time = { value: 0 };
    const nt = ringNoise();
    const L = () => V3();
    this.u = { uTime: this.time, uFlat: { value: 0 }, uBend: { value: 0 }, uCalm: { value: 0 }, uFold: { value: 0 }, uR0: { value: R0 / PITCH }, uS0: { value: 0 }, uG0: { value: 0 }, uCam: { value: V3() }, uL: { value: [L(), L(), L(), L()] }, uLc: { value: [L(), L(), L(), L()] }, tN: { value: nt }, tE: { value: null }, uERect: { value: new THREE.Vector4(0, 0, 8, 4) }, uE: { value: 0 }, uEx: { value: 2 }, uEglow: { value: 1 }, uEdark: { value: .8 }, uAmb: { value: 1 }, uGain: { value: 1 }, uPitch: { value: PITCH }, uSig: { value: .1 }, uSpin: { value: 0 }, uPulse: { value: 1e5 }, uPulseK: { value: 0 }, uHead: { value: 0 }, uTouch: { value: V3() }, uGlit: { value: 1 }, uNear: { value: 1 }, uAhead: { value: 0 }, uTrain: { value: 0 }, uSide: { value: 1 }, uSq: { value: 0 }, uCh: { value: 0 }, uBlk: { value: 0 }, uN: { value: 10 }, uFin: { value: 0 }, uScr: { value: 0 }, uWin: { value: 0 }, uERot: { value: 0 }, uMarks: { value: 0 }, uDim: { value: 1 }, uArcA: { value: new THREE.Vector4() }, uArcB: { value: new THREE.Vector4() }, uFinA: { value: Array.from({ length: 59 }, () => new THREE.Vector4()) }, tW: { value: null }, uWinHot: { value: 0 }, uSpot: { value: new THREE.Vector4(0, 0, 1, 0) }, uSunK: { value: 1 }, uLn: { value: new THREE.Vector2(1, 1) }, uEx2: { value: 2 }, uQt: { value: 0 }, uCell: { value: 0 }, uPol: { value: new THREE.Vector4() }, uGear: { value: V3(70, 0, .6) } };
    const mk = (fine) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, defines: fine ? { FINE: 1 } : {}, side: THREE.DoubleSide });
    const q = new THREE.CircleGeometry(10.02, 128); q.rotateX(-Math.PI / 2);
    this.disc = new THREE.Mesh(q, mk(false)); this.disc.renderOrder = -1; this.scene.add(this.disc);
    this.fine = new THREE.Mesh(fineGeometry(), mk(true)); this.fine.matrixAutoUpdate = false; this.fine.frustumCulled = false; this.fine.renderOrder = -2; this.scene.add(this.fine);
    // 뒷면과 옆면, 그리고 작은 원반
    const own = (o) => { const u = { ...this.u }; for (const k in o) u[k] = { value: o[k] }; return u; };
    this.ub = own({ uSide: -1, tW: null, uSpot: new THREE.Vector4(0, 0, 1, 0), tE: null, uE: 0, uERot: 0, uERect: new THREE.Vector4(0, 0, 9, 4.5), uFin: 0, uCh: 0, uLn: new THREE.Vector2(1, 1), uPol: new THREE.Vector4(), uGear: V3(70, 0, .6), uQt: 0 });
    const mb = new THREE.ShaderMaterial({ uniforms: this.ub, vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, side: THREE.DoubleSide });
    this.back = new THREE.Mesh(q, mb); this.back.position.y = -.2; this.scene.add(this.back);
    this.us = own({ uSpot: new THREE.Vector4(0, 0, 1, 0), uSq: 0, uWin: 0, uL: [L(), L(), L(), L()], uE: 0, uSpin: 0, uFin: 0, uMarks: 0, uCh: 0, uBlk: 0, uArcA: new THREE.Vector4(), uArcB: new THREE.Vector4(), uScr: 0, uTouch: V3(), uSunK: 0, uGlit: 0, tE: null, uEx: 1.2, uEglow: 1, uEdark: .7, uERot: 0, uLn: new THREE.Vector2(1, 1), uEx2: 2, uPol: new THREE.Vector4(), uGear: V3(42, 1, 1.0), uQt: 0, uCell: 0 });
    const ms = new THREE.ShaderMaterial({ uniforms: this.us, vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, side: THREE.DoubleSide });
    this.small = new THREE.Group(); this.small.add(new THREE.Mesh(q, ms)); this.scene.add(this.small);
    const rimG = new THREE.CylinderGeometry(10, 10, .2, 256, 1, true); rimG.translate(0, -.1, 0);
    this.rimU = { uTime: this.time, uL: this.u.uL, uLc: this.u.uLc, uSpin: this.u.uSpin, uSunK: this.u.uSunK, uEd: { value: 0 }, uSq: this.u.uSq, uGear: this.u.uGear };
    const rm = this.rimMat = new THREE.ShaderMaterial({ uniforms: this.rimU, side: THREE.DoubleSide, vertexShader: 'uniform float uSq;varying vec3 vP,vV;void main(){vec3 q=position;vec2 d=abs(q.xz)/10.;q.xz/=mix(1.,max(max(d.x,d.y),(d.x+d.y)*.535),uSq);vec4 m=modelViewMatrix*vec4(q,1.);vP=q;vV=-m.xyz*mat3(viewMatrix);gl_Position=projectionMatrix*m;}',
      fragmentShader: `${COMMON}uniform vec3 uL[4],uLc[4];uniform float uSpin,uEd;uniform vec3 uGear;varying vec3 vP,vV;void main(){if(uGear.y>.02&&abs(fract((atan(vP.z,vP.x)+uSpin)/6.2831853*uGear.x)-.5)*2.>mix(1.,.34,uGear.y))discard;vec3 V=normalize(vV);float a=atan(vP.z,vP.x);vec3 n=vec3(cos(a),0.,sin(a)),t=vec3(-n.z,0.,n.x);float y=(vP.y+.1)/.1;vec3 c=GOLD*vec3(.03,.02,.014);float j=(vn(vec2((a+uSpin)*90.,y*2.))-.5)*.3;for(int i=0;i<4;i++){vec3 H=normalize(normalize(uL[i]-vP)+V);float ht=dot(H,t)+j*.3;c+=uLc[i]*GOLD*exp(-ht*ht*16.)*(.35+exp(-H.y*H.y*3.));}c*=.4+.6*exp(-pow(abs(y)-.55,2.)*14.)+.5*exp(-y*y*30.);c+=vec3(1.,.74,.36)*uEd*(exp(-y*y*2.2)*.9+exp(-y*y*26.)*2.2)*(.45+.75*vn(vec2((a+uSpin)*7.,uTime*.3)));gl_FragColor=vec4(c,1.);}` });
    this.rim = new THREE.Mesh(rimG, rm); this.scene.add(this.rim); const rs = rm.clone(); rs.uniforms = { ...this.rimU, uSq: { value: 0 }, uSpin: this.us.uSpin, uL: this.us.uL, uSunK: { value: 0 }, uGear: this.us.uGear }; this.small.add(new THREE.Mesh(rimG, rs));
    this.fins(); this.rings();
    this.stars(); this.sun(); this.needle(); this.rope();
  }
  fins() {
    const n = 59, r = seeded(12), bad = new Set([4, 9, 13, 14, 21, 26, 33, 38, 39, 47, 52, 56]);
    const rod = new THREE.CylinderGeometry(.034, .06, 1, 10, 1, true).toNonIndexed(), ball = new THREE.SphereGeometry(.245, 36, 24).toNonIndexed(); rod.translate(0, .5, 0);
    const cat = k => { const A = rod.attributes[k].array, B = ball.attributes[k].array, o = new Float32Array(A.length + B.length); o.set(A); o.set(B, A.length); return new THREE.BufferAttribute(o, 3); }, na = rod.attributes.position.count, nb = ball.attributes.position.count, part = new Float32Array(na + nb).fill(1, na);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', cat('position')); g.setAttribute('normal', cat('normal')); g.setAttribute('part', new THREE.BufferAttribute(part, 1)); g.instanceCount = n;
    this.qa = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.qb = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); this.qa.setUsage(THREE.DynamicDrawUsage); this.qb.setUsage(THREE.DynamicDrawUsage); g.setAttribute('qa', this.qa); g.setAttribute('qb', this.qb);
    this.notes = Array.from({ length: n }, (_, i) => { const q = i / n * Math.PI * 2, m = 1.45 + .62 * Math.sin(q * 3 + .6) + .28 * Math.sin(q * 7 + 1); const up = r() > .42 ? 1 : -.62; return { a: i * 2 * Math.PI / n, h: m, bad: bad.has(i), t: (r() - .5) * .9, o: (r() - .5) * .9, l: 0, dh: up * (.75 + .55 * r()), d: r() }; });
    this.fu = { uTime: this.time, uFin: this.u.uFin, uMir: { value: 1 }, uL: this.u.uL, uLc: this.u.uLc };
    const mk = (mir) => new THREE.ShaderMaterial({ uniforms: { ...this.fu, uMir: { value: mir } }, vertexShader: FIN_VERT, fragmentShader: FIN_FRAG, side: THREE.DoubleSide, depthWrite: mir > 0, depthTest: mir > 0, blending: mir < 0 ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.finM = new THREE.Mesh(g, mk(1)); this.finR = new THREE.Mesh(g, mk(-1)); [this.finM, this.finR].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 2 - i; this.scene.add(m); });
  }
  rings() {
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
    this.gu = { uTime: this.time, uK: { value: 0 }, uH: { value: 60 }, uSig: { value: 0 }, uDir: { value: new THREE.Vector2(0, 1) }, uSq: this.u.uSq, uAll: { value: 1 } };
    this.ringM = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.gu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'uniform float uH;varying vec2 v;void main(){vec3 p=position*uH*28.;v=p.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: RING_FRAG })); this.ringM.frustumCulled = false; this.ringM.renderOrder = 6; this.scene.add(this.ringM);
  }
  stars() {
    const n = 3600, p = new Float32Array(n * 3), a = new Float32Array(n * 2), r = seeded(7);
    for (let i = 0; i < n; i++) { const z = r() * 2 - 1, f = r() * 6.2832, q = Math.sqrt(1 - z * z); let band = r() < .45; let y = band ? z * .16 : z; const h = Math.sqrt(1 - y * y); const v = V3(h * Math.cos(f), y, h * Math.sin(f)); if (band) v.applyEuler(new THREE.Euler(.9, .3, .5)); p.set([v.x * 900, v.y * 900, v.z * 900], i * 3); a[i * 2] = Math.pow(r(), 7); a[i * 2 + 1] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 2));
    this.su = { uTime: this.time, uRes: { value: 1 }, uK: { value: 1 }, uMk: { value: 0 }, uRc: { value: Array.from({ length: 12 }, () => new THREE.Vector4(9, 9, 9, 9)) } };
    const m = new THREE.ShaderMaterial({ uniforms: this.su, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec2 a;uniform float uTime,uRes,uMk;uniform vec4 uRc[12];varying vec3 c;varying float sz;void main(){vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*mat3(modelMatrix)*position,1.);q.z=q.w*.999999;gl_Position=q;float s=(1.1+1.9*a.x)*uRes;sz=s;gl_PointSize=max(s*1.6,1.6);float tw=.75+.25*sin(uTime*(.6+2.*a.y)+a.y*40.);c=mix(vec3(1.,.80,.55),vec3(1.,.95,.88),a.y)*(.05+.16*a.y+2.4*a.x)*tw;vec2 n=q.xy/q.w;for(int i=0;i<12;i++){vec4 b=uRc[i];if(q.w>0.&&n.x>b.x&&n.x<b.z&&n.y>b.y&&n.y<b.w)c*=1.-uMk;}}`,
      fragmentShader: `uniform float uK;varying vec3 c;varying float sz;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);gl_FragColor=vec4(c*uK*exp(-d*2.6)*(1.-smoothstep(.7,1.,d)),1.);}` });
    this.star = new THREE.Points(g, m); this.star.frustumCulled = false; this.star.renderOrder = 5; this.scene.add(this.star);
  }
  sun() {
    this.sunU = { uK: { value: 1 }, uTime: this.time, uSz: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.sunU, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uSz;varying vec2 v;void main(){v=position.xy;vec4 c=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*uSz*c.w;gl_Position=c;}`,
      fragmentShader: `uniform float uK,uTime;varying vec2 v;void main(){float d=length(v);float a=atan(v.y,v.x);
        float core=exp(-d*d*2600.)*46.;float halo=.020/(d*d*26.+.012)*.055;float ray=pow(abs(cos(a*2.+.35)),160.)*exp(-d*7.)*.55+pow(abs(cos(a*3.-.6)),90.)*exp(-d*13.)*.35;
        float f=smoothstep(1.,.35,d);vec3 c=vec3(1.,.95,.84)*core+vec3(1.,.66,.30)*halo*f+vec3(1.,.78,.45)*ray*f*(.9+.1*sin(uTime*2.1));gl_FragColor=vec4(c*uK,1.);}` });
    const s = this.sunM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); s.frustumCulled = false; s.renderOrder = 4; this.scene.add(s);
  }
  needle() {
    // 다이아몬드 바늘: 깎인 면이 있는 뿔과 그것을 문 대롱. 단위는 홈 간격
    const g = this.nd = new THREE.Group(); g.matrixAutoUpdate = false; this.scene.add(g);
    const pos = [], fc = [], sides = 8, rings = [[0, .035], [.5, .30], [2.1, 1.02], [2.75, 1.10], [3.4, .86]]; const pt = (k, j) => { const a = (j + (k % 2) * .5) / sides * 6.2832; return V3(rings[k][1] * Math.cos(a), rings[k][0], rings[k][1] * Math.sin(a)); };
    const tri = (a, b, c) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); };
    for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < sides; j++) { const sh = k % 2 ? 1 : 0; const a = pt(k, j), b = pt(k, j + 1), c = pt(k + 1, j + sh), d = pt(k + 1, j + sh + (k % 2 ? 0 : 0)); tri(a, c, b); tri(b, c, pt(k + 1, j + 1 + sh)); void d; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.computeVertexNormals();
    this.nu = { uTime: this.time, uK: { value: 1 }, uHot: { value: 0 }, uTb: { value: 99 } };
    const dm = new THREE.ShaderMaterial({ uniforms: this.nu, side: THREE.DoubleSide, transparent: true,
      vertexShader: `varying vec3 vN,vV,vO;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix)*normal)*mat3(viewMatrix);vV=-m.xyz*mat3(viewMatrix);vO=position;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `${COMMON}
      uniform float uK,uHot;varying vec3 vN,vV,vO;
      float bx(vec3 d,vec3 c,float s,float k){return pow(max(dot(d,normalize(c)),0.),s)*k;}
      vec3 en(vec3 d){float a=bx(d,vec3(-.8,.35,.3),220.,34.)+bx(d,vec3(-.62,.62,.5),30.,1.5)+bx(d,vec3(.9,.25,-.3),160.,20.)+bx(d,vec3(.2,-.6,.8),50.,2.2)+bx(d,vec3(-.3,-.2,-1.),90.,6.)+bx(d,vec3(.1,1.,.1),40.,3.)+bx(d,vec3(.8,-.5,.5),260.,26.)+bx(d,vec3(-.5,.1,-.8),120.,9.);return vec3(a)+vec3(.004,.0035,.006);}
      float fc(vec3 T,float k){                                      // 안쪽 면에서 되튄 빛
        float a=atan(T.z,T.x)*k,ia=floor(a),y=floor(T.y*5.+ia*.37+vO.y*.9);vec3 q=normalize(vec3(sin(ia*2.399+1.),.15+.7*sin(y*3.1+ia),cos(ia*2.399)));vec3 I=reflect(T,q);return en(I).r*.7+en(reflect(I,q.zyx)).r*.45;}
      void main(){vec3 V=normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;
        vec3 R=reflect(-V,N);float f=.12+.88*pow(1.-max(dot(N,V),0.),4.);
        vec3 c=en(R)*f*vec3(1.,.95,.86);
        for(int k=0;k<3;k++){float n=k==0?.430:k==1?.412:.392;vec3 T=refract(-V,N,n);c[k]+=(fc(T,2.546)*.55+fc(T.zxy,3.4)*.35)*(1.-f);}
        c=min(c,vec3(14.));
        float hh=exp(-vO.y*1.5);c+=(vec3(1.,.50,.12)*hh*1.6+vec3(1.,.8,.5)*fc(normalize(N+vec3(0.,vO.y,0.)),2.546)*exp(-vO.y*.7)*.6)*uHot*3.;
        gl_FragColor=vec4(c*uK,1.);}` });
    g.add(new THREE.Mesh(geo, dm));
    const tube = new THREE.CylinderGeometry(1.02, 1.02, 16, 40, 1, true); tube.translate(0, 11.1, 0);
    const tm = new THREE.ShaderMaterial({ uniforms: this.nu, transparent: true, vertexShader: dm.vertexShader, fragmentShader: `${COMMON} uniform float uK,uTb;varying vec3 vN,vV,vO;void main(){if(vO.y>uTb)discard;vec3 V=normalize(vV),N=normalize(vN),R=reflect(-V,N);float b=vn(vec2(vO.y*9.,atan(vO.z,vO.x)*2.));vec3 c=GOLD*(pow(max(dot(R,normalize(vec3(-.7,.35,.4))),0.),26.)*2.4+pow(max(dot(R,normalize(vec3(.95,.05,-.1))),0.),60.)*2.+.012)*(.7+.6*b);c*=1.-smoothstep(3.3,3.1,vO.y);c+=GOLD*.5*exp(-pow((vO.y-3.25)*9.,2.));gl_FragColor=vec4(c*uK,smoothstep(uTb,uTb*.5,vO.y));}` });
    g.add(new THREE.Mesh(tube, tm)); g.children.forEach(m => { m.frustumCulled = false; m.renderOrder = 3; }); g.visible = false;
    // 불꽃과 금가루
    const n = 420, p = new Float32Array(n * 4), r = seeded(99); for (let i = 0; i < n; i++) p.set([r(), r(), r(), r()], i * 4);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); sg.setAttribute('q', new THREE.BufferAttribute(p, 4));
    this.pu = { uTime: this.time, uAge: { value: -1 }, uRes: { value: 1 }, uK: { value: 1 } };
    this.spark = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: this.pu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec4 q;uniform float uAge,uRes;varying float k;void main(){float t=max(uAge,0.);float a=q.x*6.2832,sp=2.+11.*q.y*q.y;vec3 v=vec3(cos(a)*sp*(.4+.6*q.z),4.+10.*q.w,sin(a)*sp);float dr=1.-exp(-t*2.6);vec3 p=v*dr/2.6;p.y-=4.5*t*t;p.y=max(p.y,0.)-.8*exp(-t*9.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float lf=.35+.75*q.w;k=step(0.,uAge)*pow(max(1.-t/lf,0.),1.5);gl_PointSize=clamp((.05+.10*q.z)*900.*uRes/max(-m.z/length(modelViewMatrix[0].xyz),.01)*k,0.,34.*uRes);}`,
      fragmentShader: `varying float k;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.||k<=0.)discard;gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.86,.6),k)*exp(-d*3.)*6.*k,1.);}` }));
    this.spark.matrixAutoUpdate = false; this.spark.frustumCulled = false; this.spark.visible = false; this.spark.renderOrder = 6; this.scene.add(this.spark);
  }
  rope() {
    const g = new THREE.PlaneGeometry(1, Math.PI * 2, 220, 26); g.translate(.5, 0, 0);
    this.ru = { uTime: this.time, uA: { value: V3() }, uB: { value: V3() }, uSag: { value: 1 }, uRad: { value: .1 }, uW1: { value: 0 }, uW2: { value: 0 }, uPl: { value: 0 }, uPx: { value: .5 }, uSway: { value: new THREE.Vector2() }, uRk: { value: 1 }, uRl: { value: V3(0, 1, -.6) }, uFuzz: { value: 0 } };
    this.ropeM = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.ru, vertexShader: ROPE_VERT, fragmentShader: ROPE_FRAG, side: THREE.DoubleSide })); this.ropeM.frustumCulled = false; this.ropeM.renderOrder = 8; this.scene.add(this.ropeM);
  }
  /** 홈 위의 자리: r0 와 각도에서 지역 좌표(x 바깥, y 위, z 앞)의 행렬 */
  frame(phi, m = new THREE.Matrix4()) { const c = Math.cos(phi), s = Math.sin(phi); return m.set(c * PITCH, 0, -s * PITCH, c * R0, 0, PITCH, 0, 0, s * PITCH, 0, c * PITCH, s * R0, 0, 0, 0, 1); }
  resize(res) { this.r.setPixelRatio(res); this.r.setSize(1280, 720, false); this.bloom.resize(Math.round(1280 * res), Math.round(720 * res)); this.su.uRes.value = this.pu.uRes.value = res; }
  render(o) {
    const u = this.bloom.out.mat.uniforms; u.uT.value = o.time; u.uBlur.value = o.blur || 0; u.uFade.value = o.fade ?? 1; u.uExp.value = o.exp ?? 1; u.uC.value.set(o.cx ?? .5, o.cy ?? .5);
    this.r.setRenderTarget(this.bloom.input); this.r.setClearColor(0, 1); this.r.clear(); this.r.render(this.scene, this.cam); this.bloom.render(null, { strength: o.glow ?? .05, spread: 1 });
  }
}
