/* core.js : the candy world. Five bands that can be strings, ribbons, rails or bars; letters and beads; one sun, one shadow map. */
import * as THREE from 'three';
export const N = 512, R = 5;
export const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const HEX = { lemon: '#FFDA3D', pink: '#FF74B5', tomato: '#F2402F', sky: '#44ACF6', ink: '#1C1626', cream: '#FFF6D6', peach: '#FFB03A', milk: '#FFE98A' };
export const C = Object.fromEntries(Object.entries(HEX).map(([k, v]) => [k, lin(v)]));

/* ---------- shared light ---------- */
export const U = {
  uSun: { value: new THREE.Vector3(-.42, .72, .62).normalize() }, uShadow: { value: null }, uSM: { value: new THREE.Matrix4() }, uShR: { value: .0012 }, uShK: { value: 1 },
  uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() }, uHaze: { value: new THREE.Vector2(60, 220) }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1280, 720) },
  uA: { value: [new THREE.Color(), new THREE.Color()] }, uB: { value: [new THREE.Color(), new THREE.Color()] }, uFlood: { value: new THREE.Vector4(1, 1, 0, 0) }, uGlow: { value: new THREE.Vector4(.5, .3, .5, 0) },
  uCx: { value: new THREE.Vector3() }, uCy: { value: new THREE.Vector3() }, uCz: { value: new THREE.Vector3() }, uFar: { value: new THREE.Vector2(0, -19) }, uEven: { value: 0 },
};
const COMMON = `
uniform vec3 uSun,uZen,uHor,uGnd;uniform sampler2D uShadow;uniform mat4 uSM;uniform float uShR,uShK,uTime;uniform vec2 uHaze,uRes;
uniform vec3 uA[2],uB[2];uniform vec4 uFlood,uGlow;uniform vec3 uCx,uCy,uCz;uniform vec2 uFar;uniform float uEven;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 srgb(vec3 c){c=max(c,0.);c=mix(c,.82+.18*(1.-exp(-(c-.82)/.18)),step(.82,c));return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float shadow(vec3 p,vec3 n){
  vec3 q=(uSM*vec4(p+n*.07,1.)).xyz*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;
  float a=ign(gl_FragCoord.xy)*6.2832,s=0.;
  for(int i=0;i<7;i++){float r=sqrt((float(i)+.5)/7.)*uShR,t=a+float(i)*2.39996;s+=step(q.z-.0012,texture2D(uShadow,q.xy+vec2(cos(t),sin(t))*r).r);}
  float e=smoothstep(.01,.06,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
  return mix(1.,s/7.,e*uShK);
}
vec3 bgSet(vec3 lo,vec3 hi,vec2 uv){vec3 c=mix(lo,hi,smoothstep(0.,1.,uv.y));vec2 d=(uv-uGlow.xy)*vec2(1.78,1.);float g=exp(-dot(d,d)*2.6);return c+(vec3(1.,.97,.62)-c)*g*uGlow.z*.55;}
vec3 farSea(vec3 a,vec2 uv){ // stripes that run to the horizon, so that a camera on its head has something to be upside down against
  vec3 d=normalize(uCz+uCx*(uv.x*2.-1.)+uCy*(uv.y*2.-1.));float w=fwidth(d.y)+1e-5;
  vec3 sky=mix(mix(vec3(1.,.93,.55),vec3(1.,.80,.24),uEven),a,smoothstep(0.,.30,d.y));sky=mix(sky,vec3(1.,.435,.015)+vec3(0.,.02,.03)*(1.-smoothstep(0.,.35,d.y)),uEven);float dy=max(-d.y,.0015),tt=(cameraPosition.y-uFar.y)/dy;vec2 p=cameraPosition.xz+d.xz*tt;
  float v=(p.y+7.*sin(p.x*.021)+3.*sin(p.x*.05+1.))/9.,k=floor(v),f=v-k,g=clamp(fwidth(v)*1.3,0.,1.),h=fract(sin(k*12.99)*437.5),h2=fract(sin((k+1.)*12.99)*437.5);
  #define FC(q) (q<.34?mix(vec3(1.,.23,.42),vec3(1.,.385,.55),uEven):q<.62?mix(vec3(1.,.42,.05),vec3(1.,.38,.05),uEven):mix(vec3(1.,.70,.05),vec3(1.,.42,.025),uEven))
  vec3 s=mix(FC(h),FC(h2),smoothstep(1.-max(g,.03),1.,f));s=mix(s,mix(vec3(1.,.58,.09),vec3(1.,.44,.07),uEven),smoothstep(.25,1.,g));s=mix(mix(vec3(1.,.80,.24),vec3(1.,.435,.05),uEven),s,exp(-max(tt-120.,0.)*.0030));
  return mix(a,mix(s,sky,smoothstep(-w,w,d.y)),uFar.x);
}
vec3 bgCol(vec2 fc){
  vec2 uv=fc/uRes;vec3 a=bgSet(uA[0],uA[1],uv);if(uFar.x>0.)a=farSea(a,uv);if(uFlood.z<=0.)return a;
  vec3 b=bgSet(uB[0],uB[1],uv);if(uFlood.z>=1.)return b;
  vec2 q=(uv-.5)*vec2(1.78,1.);float al=dot(q,uFlood.xy),ac=dot(q,vec2(-uFlood.y,uFlood.x));
  float bow=sin(3.1416*uFlood.z);float edge=mix(-1.45,1.45,uFlood.z)+bow*(.34*cos(ac*1.9)-.1+.07*sin(ac*5.+uFlood.z*9.));
  float w=1.5/uRes.y;return mix(b,a,smoothstep(edge-w,edge+w,al));
}
vec3 envc(vec3 r,float s){
  vec3 c=mix(uGnd,uHor,smoothstep(-.5,.12,r.y));c=mix(c,uZen,smoothstep(.05,.95,r.y));
  vec3 x=normalize(vec3(.8,.0,.6)),d1=normalize(vec3(-.62,.62,.48));vec3 bx=normalize(cross(vec3(0,1,0),d1)),by=cross(d1,bx);
  float f=max(dot(r,d1),0.001);vec2 q=vec2(dot(r,bx),dot(r,by))/f;float e=.04+s;
  float b=smoothstep(.62+e,.62-e,abs(q.x))*smoothstep(.36+e,.36-e,abs(q.y))*step(.02,f);
  b*=1.-.55*smoothstep(.05,.02,abs(q.x));
  vec3 d2=normalize(vec3(.75,.35,.55));vec3 cx=normalize(cross(vec3(0,1,0),d2)),cy=cross(d2,cx);float f2=max(dot(r,d2),.001);vec2 k=vec2(dot(r,cx),dot(r,cy))/f2;
  float b2=smoothstep(.13+e,.13-e,abs(k.x))*smoothstep(.75+e,.75-e,abs(k.y))*step(.02,f2);
  return c+vec3(1.,.98,.92)*(b*1.5+b2*.8);
}
float gEven=0.;   // on the ride the bands keep one brightness while they roll through sun and shade
vec3 candy(vec3 base,vec3 n,vec3 p,float gloss,float ao){
  vec3 v=normalize(cameraPosition-p);float ndv=max(dot(n,v),0.),ndl=dot(n,uSun);
  float sh=ndl>-.1?shadow(p,n):1.;float lit=mix(smoothstep(-.25,.75,ndl)*sh,.80,gEven);
  vec3 dark=base*mix(vec3(.5,.33,.5),vec3(.78,.60,.50),smoothstep(.3,.6,base.b)*smoothstep(.5,.8,base.r)*smoothstep(.55,.8,base.g))+vec3(.012,.0,.02);
  vec3 c=mix(dark,base*1.03,lit);
  c+=base*uGnd*max(-n.y,0.)*.42+base*uZen*max(n.y,0.)*.10*(1.-lit);
  c+=base*pow(1.-ndv,2.2)*.28;
  c*=mix(1.,ao,.75);
  gloss*=mix(.42,1.,smoothstep(.0,.12,dot(base,vec3(.3,.6,.1))));gloss*=1.-.85*gEven;float F=.035+.7*pow(1.-ndv,5.);vec3 r=reflect(-v,n);
  vec3 h=normalize(v+uSun);float nh=max(dot(n,h),0.);
  c=mix(c,envc(r,.12),clamp(F*gloss,0.,1.))+envc(r,.05)*.030*gloss;
  c+=vec3(1.,.97,.9)*(pow(nh,260.)*1.1+pow(nh,38.)*.13)*sh*gloss;
  return c;
}
vec3 finish(vec3 c,vec3 p){float d=distance(p,cameraPosition);float f=smoothstep(uHaze.x,uHaze.y,d);vec3 o=mix(c,bgCol(gl_FragCoord.xy),f);return srgb(o)+(ign(gl_FragCoord.xy+7.)-.5)/255.;}
`;
const mk = (vs, fs, u = {}, x = {}) => {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, ...u }, vertexShader: vs, fragmentShader: COMMON + fs, ...x });
  const d = new THREE.ShaderMaterial({ uniforms: m.uniforms, vertexShader: vs, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', colorWrite: false, side: x.side ?? THREE.FrontSide });
  return [m, d];
};

/* ---------- five bands ---------- */
export class Bands {
  constructor(scene) {
    this.data = new Float32Array(N * R * 3 * 4); this.tex = new THREE.DataTexture(this.data, N, R * 3, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this.a = new Float32Array(N * R * 8); this.b = new Float32Array(N * R * 8);
    const ring = []; const arc = (c, a0, a1, n) => { for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; ring.push([c, Math.cos(a), Math.sin(a)]); } };
    for (const c of [-.6, -.2, .2, .6]) ring.push([c, 0, 1]); arc(1, Math.PI / 2, -Math.PI / 2, 6); ring.push([0, 0, -1]); arc(-1, -Math.PI / 2, -Math.PI * 1.5, 6); ring.push([-.6, 0, 1]);
    const K = ring.length, idx = new Float32Array(N * K), rg = new Float32Array(N * K * 3), ix = [];
    for (let j = 0; j < N; j++) for (let k = 0; k < K; k++) { const o = j * K + k; idx[o] = j; rg.set(ring[k], o * 3); if (j < N - 1 && k < K - 1) ix.push(o, o + K, o + 1, o + 1, o + K, o + K + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rg, 3)); g.setAttribute('idx', new THREE.BufferAttribute(idx, 1)); g.setIndex(ix);
    const vs = `attribute float idx;uniform sampler2D uFr;uniform float uRow;varying vec3 vP,vN,vSd;varying vec4 vQ;varying float vF;
      void main(){int j=int(idx+.5),r=int(uRow+.5)*3;vec4 a=texelFetch(uFr,ivec2(j,r),0),b=texelFetch(uFr,ivec2(j,r+1),0),c=texelFetch(uFr,ivec2(j,r+2),0);
      vec3 nor=cross(c.xyz,b.xyz);float w=max(a.w,b.w),h=b.w;vec3 rg=position;
      vP=a.xyz+b.xyz*(rg.x*(w-h)+rg.y*h)+nor*(rg.z*h);vN=b.xyz*rg.y+nor*rg.z;vSd=b.xyz;vF=rg.z;vQ=vec4((rg.x*(w-h)+rg.y*h)/w,c.w,w,h);
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
    const fs = `uniform vec3 uCol,uTc,uCol2;uniform sampler2D uTx;uniform vec4 uTr;uniform float uOn,uAsp,uSplit;uniform vec2 uRv,uTie;varying vec3 vP,vN,vSd;varying vec4 vQ;varying float vF;
      void main(){gEven=uEven;vec3 n=normalize(vN);float fat=smoothstep(.12,.4,vQ.z);float x=vQ.x;
      vec3 col=mix(uCol,uCol2,smoothstep(uSplit-.004,uSplit+.004,vQ.y));
      float flat1=smoothstep(.75,.97,abs(vF));
      float gr=sin(x*vQ.z*26.);n=normalize(n+vSd*gr*.022*fat*flat1);
      vec3 base=col;
      float e=abs(x)*vQ.z;float ln=smoothstep(.022,.008,abs(vQ.z-e-.115));
      base=mix(base,mix(col,vec3(1.),.42),ln*fat*.8);
      base=mix(base,mix(col,vec3(1.,.96,.85),.30),(1.-flat1)*fat*(.55+.45*smoothstep(.35,.15,abs(vF))));
      if(uTie.x>0.&&abs(vF)>.5){float fw=fwidth(vQ.y),d=abs(fract(vQ.y/4.8)-.5)*4.8,b=.05+fw*.8+uTie.y,cl=smoothstep(26.,9.,distance(vP,cameraPosition));base=mix(base,vec3(1.,.185,.115),uTie.x*smoothstep(12.,4.5,distance(vP,cameraPosition)));float hw=mix(.30,mix(.30,.055,smoothstep(.74,.66,abs(x))),cl),b2=min(b,hw*.9);float ti=smoothstep(hw+b2,hw-b2,d)*(1.-smoothstep(.7,1.6,fw))*smoothstep(.84,.80,abs(x));base=mix(base,vec3(1.,.92,.66),ti*uTie.x);}   // close to the eye the sleepers are thin and only their two ends stay wide: speed without a flashing floor; the red itself warms to a lighter coral right under the eye
      if(uOn>.001&&vF>.5){vec2 t=vec2((vQ.y-uTr.x)/(uTr.y*vQ.z*2.*uAsp),(x-uTr.z)/uTr.y*.5+.5);if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float a=texture2D(uTx,t).a;a*=smoothstep(uRv.x-.01,uRv.x,t.x)*smoothstep(uRv.y,uRv.y-.01,t.x);base=mix(base,uTc,a*uOn);}}
      gl_FragColor=vec4(finish(candy(base,n,vP,mix(.7,.62,fat*smoothstep(.4,1.2,vQ.z)),1.),vP),1.);}`;
    this.mesh = Array.from({ length: R }, (_, i) => {
      const [m, d] = mk(vs, fs, { uFr: { value: this.tex }, uRow: { value: i }, uCol: { value: new THREE.Color() }, uCol2: { value: new THREE.Color() }, uSplit: { value: 1e6 }, uTc: { value: new THREE.Color() }, uTx: { value: null }, uTr: { value: new THREE.Vector4(0, .8, 0, 1) }, uOn: { value: 0 }, uAsp: { value: 1 }, uRv: { value: new THREE.Vector2(-1, 2) }, uTie: { value: new THREE.Vector2(0, 0) } }, { side: THREE.DoubleSide });
      const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.userData.d = d; scene.add(e); return e;
    });
    this.P = new Float32Array(N * R * 3); this.len = new Float32Array(N * R);
  }
  /** shapes write 8 numbers per point: position, half width, side, half thickness. mixf(i,u) = how far b has replaced a. disp(i,j,o) may push a point. */
  update(fa, fb, mixf, disp) {
    const { a, b, data, P, len } = this, o = new Float32Array(8), q = new Float32Array(8);
    for (let i = 0; i < R; i++) {
      for (let j = 0; j < N; j++) {
        const u = j / (N - 1), k = (i * N + j) * 8; fa(i, u, o, j);
        if (fb) { const w = mixf(i, u); if (w >= 1) fb(i, u, o, j); else if (w > 0) { fb(i, u, q, j); for (let c = 0; c < 8; c++) o[c] += (q[c] - o[c]) * w; } }
        if (disp) disp(i, j, o, u);
        a.set(o, k);
      }
      let s = 0;
      for (let j = 0; j < N; j++) {
        const k = (i * N + j) * 8, k0 = (i * N + Math.max(0, j - 1)) * 8, k1 = (i * N + Math.min(N - 1, j + 1)) * 8;
        let tx = a[k1] - a[k0], ty = a[k1 + 1] - a[k0 + 1], tz = a[k1 + 2] - a[k0 + 2]; let l = Math.hypot(tx, ty, tz) || 1e-6; tx /= l; ty /= l; tz /= l;
        let sx = a[k + 4], sy = a[k + 5], sz = a[k + 6]; const d = sx * tx + sy * ty + sz * tz; sx -= tx * d; sy -= ty * d; sz -= tz * d; l = Math.hypot(sx, sy, sz); if (l < 1e-4) { sx = 0; sy = 1; sz = 0; l = 1; } sx /= l; sy /= l; sz /= l;
        if (j) s += Math.hypot(a[k] - a[k0], a[k + 1] - a[k0 + 1], a[k + 2] - a[k0 + 2]);
        const r = i * 3 * N * 4 + j * 4, r1 = r + N * 4, r2 = r1 + N * 4;
        data[r] = a[k]; data[r + 1] = a[k + 1]; data[r + 2] = a[k + 2]; data[r + 3] = a[k + 3]; data[r1] = sx; data[r1 + 1] = sy; data[r1 + 2] = sz; data[r1 + 3] = a[k + 7]; data[r2] = tx; data[r2 + 1] = ty; data[r2 + 2] = tz; data[r2 + 3] = s;
      }
    }
    this.tex.needsUpdate = true;
  }
  /** point, tangent, side, half width, length so far at u */
  at(i, u, o = {}) {
    const f = Math.max(0, Math.min(N - 1.001, u * (N - 1))), j = Math.floor(f), w = f - j, d = this.data, r = i * 3 * N * 4 + j * 4, r1 = r + N * 4, r2 = r1 + N * 4, m = (p, k) => d[p + k] + (d[p + k + 4] - d[p + k]) * w;
    o.x = m(r, 0); o.y = m(r, 1); o.z = m(r, 2); o.w = m(r, 3); o.sx = m(r1, 0); o.sy = m(r1, 1); o.sz = m(r1, 2); o.h = m(r1, 3); o.tx = m(r2, 0); o.ty = m(r2, 1); o.tz = m(r2, 2); o.s = m(r2, 3); return o;
  }
}
/* ---------- words painted on a band ---------- */
export function paint(text, o = {}) {
  const px = o.px || 300, font = `${o.weight || 400} ${px}px ${o.font || 'Title'}`, lines = [].concat(text), lh = o.lh || 1.12, c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = font; if ('letterSpacing' in g) g.letterSpacing = (o.sp ?? -.02) * px + 'px'; let w = Math.max(...lines.map(l => g.measureText(l).width)) + px * .1, h = px * (lh * lines.length + .06);
  const k = Math.min(1, 2048 / w, 2048 / h); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); g.scale(k, k); g.font = font; if ('letterSpacing' in g) g.letterSpacing = (o.sp ?? -.02) * px + 'px'; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = o.align || 'left';
  lines.forEach((l, i) => g.fillText(l, o.align === 'center' ? w / 2 : px * .05, h / 2 + (i - (lines.length - 1) / 2) * lh * px + px * (o.dy ?? .02)));
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; return { t, asp: w / h };
}

/* ---------- puffy things: letters blown up like candy, balls, pegs, keys ---------- */
/* one canvas and one set of tables for all letters */
const INK = {}, inkOf = M => INK[M] || (INK[M] = { al: new Float32Array(M * M), full: new Float64Array(M * M), ...Object.fromEntries(['at', 'up', 'dn'].map(k => [k, new Int32Array(M * M)])), ...Object.fromEntries(['d', 'u', 'r', 'z', 'p', 'q'].map(k => [k, new Float64Array(M * M)])) });
let pen = null;
/** the letter in the canvas and its sizes. ~ and ! are big, = is big with open grooves, everything else is small */
function measure(k) {
  const big = k.length > 1, ch = big ? k[1] : k, M = big ? 236 : 138, fs = M * .8, g = pen || (pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }));
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `400 ${fs}px Title`; const mt = g.measureText(ch), hh = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent, sc = 1 / fs;
  return { big, thin: k[0] === '=', G: big ? k[0] === '~' ? 72 : 124 : 46, ch, M, fs, sc, x: M / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, y: M / 2 + hh / 2 - mt.actualBoundingBoxDescent, box: { w: (mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight) * sc, h: hh * sc, adv: mt.width * sc } };
}
/** a soap skin over the letter: in every inner dot 4u - (its four neighbours) = 1, outside u = 0. Conjugate gradients with an incomplete Cholesky factor: a dozen rounds instead of hundreds of sweeps.
 * The inner dots lie one behind the other (at: where), with an empty place after every piece of a row; up and dn: the neighbours above and below, 0 = outside. Every loop is a function of its own: small ones are fast from the second round on */
const lineUp = (M, al, at, up, dn, d, x0, y0, x1, y1) => { let n = 1; at.fill(0); for (let y = y0; y < y1; y++) for (let i = y * M + x0, e = y * M + x1, was = 0; i <= e; i++) {
  if (i < e && al[i] > .5) { const o = at[i - M], c = was ? d[n - 1] : 0, b = d[o]; let v = 4 - c - b; at[i] = n; up[n] = o; dn[n] = 0; if (o) dn[o] = n; if (al[i - 1 + M] > .5) v -= .99 * c; if (al[i - M + 1] > .5) v -= .99 * b; d[n++] = 1 / v; was = 1; }
  else if (was) { d[n] = 0; up[n] = dn[n] = 0; n++; was = 0; } } return n; };
const forth = (n, a, d, u, r, z, p, q, up) => { let w = 0; for (let k = 1; k < n; k++) { u[k] += a * p[k]; const v = r[k] - a * q[k]; r[k] = v; z[k] = w = (v + w + z[up[k]]) * d[k]; } };
const back = (n, d, r, z, dn) => { let s = 0, w = 0; for (let k = n - 1; k > 0; k--) { w = z[k] + (w + z[dn[k]]) * d[k]; z[k] = w; s += r[k] * w; } return s; };
const steer = (n, b, z, p, q, up, dn) => { let s = 0, l = 0, v = z[1]; for (let k = 1; k < n; k++) { const e = z[k + 1], w = 4 * v - l - e - z[up[k]] - z[dn[k]] + b * q[k], o = v + b * p[k]; p[k] = o; q[k] = w; s += o * w; l = v; v = e; } return s; };   // the new direction p and q = what the net makes of it
const spread = (e, at, u, f) => { for (let i = 0; i < e; i++) f[i] = u[at[i]]; };
function skin(M, I, x0, y0, x1, y1) {
  const { al, full, at, up, dn, d, u, r, z, p, q } = I, n = lineUp(M, al, at, up, dn, d, Math.max(1, x0), Math.max(1, y0), Math.min(M - 1, x1), Math.min(M - 1, y1)); u.fill(0, 0, n + 1); z.fill(0, 0, n + 1); p.fill(0, 0, n + 1); q.fill(0, 0, n + 1); r.fill(1, 0, n + 1);
  for (let it = 0, a = 0, rz = 0, end = 0; it < 40; it++) { forth(n, a, d, u, r, z, p, q, up); const s = back(n, d, r, z, dn); if (!it) end = s * 1e-8; else if (s < end) break; a = s / steer(n, it ? s / rz : 0, z, p, q, up, dn); rz = s; }
  spread(M * M, at, u, full); return full;
}
/** the value between four dots */
function smp(f, M, x, y) { if (x < 0) x = 0; else if (x > M - 1.001) x = M - 1.001; if (y < 0) y = 0; else if (y > M - 1.001) y = M - 1.001; const a = x | 0, b = y | 0, p = x - a, q = y - b, i = b * M + a; return (f[i] * (1 - p) + f[i + 1] * p) * (1 - q) + (f[i + M] * (1 - p) + f[i + M + 1] * p) * q; }
const NET = 125, corner = new Int32Array(NET * NET), across = new Int32Array(NET * NET), along = new Int32Array(NET * NET), level = new Float64Array(NET * NET);   // the points that exist already: on the corners of the net, on its lines to the right and on its lines down
const vP = new Float32Array(3 * 20000), vN = new Float32Array(3 * 20000), vA = new Float32Array(20000), poly = new Int32Array(8), ix = new Uint32Array(3 * 40000);
const clip = (x, M) => Math.max(0, Math.min(M, Math.floor(x))), alpha = (px, al, M, x0, y0, x1, y1) => { al.fill(0); let j = 3; for (let y = y0; y < y1; y++) for (let i = y * M + x0, e = i + x1 - x0; i < e; i++, j += 4) al[i] = px[j] / 255; };
const heights = (al, M, st, W, j) => { for (let i = 0, o = j * W; i < W; i++) level[o++] = smp(al, M, i * st, j * st) - .5; };
function inflate(k) {
  const { big, thin, G, ch, M, fs, sc, x: tx, y: ty, box } = measure(k), g = pen, I = inkOf(M), al = I.al;
  if (g.canvas.width !== M) g.canvas.width = g.canvas.height = M; else g.clearRect(0, 0, M, M);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `400 ${fs}px Title`; g.fillText(ch, tx, ty);
  if (thin) { g.globalCompositeOperation = 'destination-out'; g.lineWidth = fs * .034; g.lineJoin = 'round'; g.strokeText(ch, tx, ty); }   // open the grooves
  const x0 = clip(M / 2 - box.w * fs / 2 - 3, M), y0 = clip(M / 2 - box.h * fs / 2 - 3, M), x1 = clip(M / 2 + box.w * fs / 2 + 4, M), y1 = clip(M / 2 + box.h * fs / 2 + 4, M);   // nothing but the box of the letter
  alpha(g.getImageData(x0, y0, x1 - x0, y1 - y0).data, al, M, x0, y0, x1, y1);
  const u = skin(M, I, x0, y0, x1, y1), H = big ? 2.4 : 1, st = (M - 1) / G, K = thin ? .0207 : big ? .0345 : .058, W = G + 1; let n = 0, m = 0;
  const vert = (x, y, edge) => {
    const e = 1.6, gx = smp(al, M, x + e, y) - smp(al, M, x - e, y), gy = smp(al, M, x, y + e) - smp(al, M, x, y - e), uu = Math.max(0, smp(u, M, x, y));
    let nx, ny, nz; if (edge || uu < .3) { nx = -gx; ny = gy; nz = edge ? 0 : .25; } else { const ux = (smp(u, M, x + H, y) - smp(u, M, x - H, y)) / 2 / H / sc, uy = (smp(u, M, x, y + H) - smp(u, M, x, y - H)) / 2 / H / sc, d = K / (2 * Math.sqrt(uu)); nx = -ux * d; ny = uy * d; nz = 1; }
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, o = n * 3, q = Math.min(1, Math.max(0, (nz / l) / .62)); vP[o] = (x - M / 2) * sc; vP[o + 1] = (M / 2 - y) * sc; vP[o + 2] = edge ? 0 : Math.sqrt(uu) * K; vN[o] = nx / l; vN[o + 1] = ny / l; vN[o + 2] = nz / l; vA[n] = .42 + .58 * q * q * (3 - 2 * q); return n++; };
  corner.fill(-1); across.fill(-1); along.fill(-1); for (let j = 0; j < W; j++) heights(al, M, st, W, j);
  const cell = (i, j) => {
    const o = j * W + i; if (level[o] <= 0 && level[o + 1] <= 0 && level[o + W] <= 0 && level[o + W + 1] <= 0) return; let c = 0;
    for (let s = 0; s < 4; s++) { // once round the cell: down, right, up, left
      const ax = s >> 1, ay = s === 1 || s === 2 ? 1 : 0, bx = s === 1 || s === 2 ? 1 : 0, by = s < 2 ? 1 : 0, oa = o + ay * W + ax, ob = o + by * W + bx, va = level[oa], vb = level[ob];
      if (va > 0) { if (corner[oa] < 0) corner[oa] = vert((i + ax) * st, (j + ay) * st, false); poly[c++] = corner[oa]; }
      if (va > 0 !== vb > 0) { const t = ax === bx ? along : across, w = oa < ob ? oa : ob; if (t[w] < 0) { const f = va / (va - vb); t[w] = vert((i + ax + (bx - ax) * f) * st, (j + ay + (by - ay) * f) * st, true); } poly[c++] = t[w]; } }
    for (let s = 2; s < c; s++) { ix[m] = poly[0]; ix[m + 1] = poly[s - 1]; ix[m + 2] = poly[s]; m += 3; }
  };
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) cell(i, j);
  // the back is the front in a mirror
  const P = new Float32Array(n * 6), Q = new Float32Array(n * 6), A = new Float32Array(n * 2), X = new (n * 2 > 65535 ? Uint32Array : Uint16Array)(m * 2); P.set(vP.subarray(0, n * 3)); P.set(vP.subarray(0, n * 3), n * 3); Q.set(vN.subarray(0, n * 3)); Q.set(vN.subarray(0, n * 3), n * 3); A.set(vA.subarray(0, n)); A.set(vA.subarray(0, n), n);
  for (let i = n * 3 + 2; i < n * 6; i += 3) { P[i] = -P[i]; Q[i] = -Q[i]; } X.set(ix.subarray(0, m)); for (let i = 0; i < m; i += 3) { X[m + i] = ix[i] + n; X[m + i + 1] = ix[i + 2] + n; X[m + i + 2] = ix[i + 1] + n; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setAttribute('ao', new THREE.BufferAttribute(A, 1)); geo.setIndex(new THREE.BufferAttribute(X, 1)); return geo;
}
function rbox(w, h, d, r) { // a rounded box with soft edges
  const g = new THREE.BoxGeometry(2, 2, 2, 8, 8, 8), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), H = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const f = x => Math.sign(x) * (Math.abs(x) > .74 ? 1 : Math.abs(x) / .74), s = x => Math.max(0, Math.abs(x) - .74) / .26 * Math.sign(x); c.set(f(v.x) * H[0], f(v.y) * H[1], f(v.z) * H[2]); v.set(s(v.x), s(v.y), s(v.z)); if (v.lengthSq() < 1e-6) v.fromBufferAttribute(n, i); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r); }
  return g;
}
const PARTS = {
  ball: () => new THREE.IcosahedronGeometry(1, 4), ballS: () => new THREE.IcosahedronGeometry(1, 2),
  post: () => { const g = new THREE.CylinderGeometry(1, 1, 1, 14, 1); g.translate(0, .5, 0); return g; },
  pawn: () => { const pts = [[0, 0], [.34, 0], [.38, .05], [.36, .12], [.25, .3], [.17, .5], [.14, .64], [.2, .68], [.25, .76], [.29, .88], [.27, 1.02], [.2, 1.13], [.1, 1.19], [0, 1.2]].map(a => new THREE.Vector2(...a)); return new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(30), 20); },
  bar: () => rbox(2, 2, 2, .5), white: () => rbox(.94, .5, 4.2, .1), black: () => rbox(.56, .52, 2.5, .1),
};
export class Things {
  constructor(scene) {
    this.scene = scene; this.kinds = new Map();
    const vs = `attribute vec3 iP,iS,iC;attribute vec4 iQ;attribute float ao;varying float vA;varying vec3 vP,vN,vC;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
      void main(){vA=ao;vC=iC;vP=iP+qr(iQ,position*iS);vN=qr(iQ,normal/iS);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
    [this.mat, this.dep] = mk(vs, `varying vec3 vP,vN,vC;varying float vA;void main(){vec3 b=vC*mix(vec3(1.02,.66,.56),vec3(1.),vA);gl_FragColor=vec4(finish(candy(b,normalize(vN),vP,1.15,vA),vP),1.);}`);
  }
  /** a letter or a part. at = the scene that shows it (0: the opening). Its sizes are known at once, its body is made when it is needed */
  kind(k, at = -1) { let e = this.kinds.get(k); if (!e) this.kinds.set(k, e = { cap: 0, n: 0, box: PARTS[k] ? {} : measure(k).box, a: {}, at: new Set(), mesh: null }); if (at >= 0) e.at.add(at); return e; }
  body(k, e) {
    const src = PARTS[k] ? PARTS[k]() : inflate(k), g = new THREE.InstancedBufferGeometry(); g.index = src.index; g.setAttribute('position', src.attributes.position); g.setAttribute('normal', src.attributes.normal); g.setAttribute('ao', src.attributes.ao || new THREE.BufferAttribute(new Float32Array(src.attributes.position.count).fill(1), 1));
    const cap = PARTS[k] ? (k === 'ballS' ? 1000 : 260) : 64; e.cap = cap;
    for (const [n, s] of [['iP', 3], ['iQ', 4], ['iS', 3], ['iC', 3]]) { const at = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, at); e.a[n] = at; }
    e.mesh = new THREE.Mesh(g, this.mat); e.mesh.frustumCulled = false; e.mesh.userData.d = this.dep; this.scene.add(e.mesh);
  }
  parts() { for (const k in PARTS) this.kind(k); }
  begin() { for (const e of this.kinds.values()) e.n = 0; }
  add(k, x, y, z, q, sx, sy, sz, c) { const e = this.kind(k); if (!e.mesh) this.body(k, e); const i = e.n; if (i >= e.cap || !(sx > 1e-4)) return; e.n++; e.a.iP.array.set([x, y, z], i * 3); e.a.iQ.array.set(q, i * 4); e.a.iS.array.set([sx, sy, sz], i * 3); e.a.iC.array.set(c, i * 3); }
  end() { for (const e of this.kinds.values()) if (e.mesh) { e.mesh.visible = e.n > 0; e.mesh.geometry.instanceCount = e.n; if (e.n) for (const k in e.a) { const t = e.a[k]; t.clearUpdateRanges(); t.addUpdateRange(0, e.n * t.itemSize); t.needsUpdate = true; } } }
}
export const Q0 = [0, 0, 0, 1];
export const quat = (ax, ay, az, a) => { const s = Math.sin(a / 2), l = Math.hypot(ax, ay, az) || 1; return [ax / l * s, ay / l * s, az / l * s, Math.cos(a / 2)]; };
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];

/* ---------- the ocean of ribbons and the river of songs ---------- */
export const SEA = `float sea(vec2 p,float t){return mix(1.,.45,smoothstep(-15.,1.,p.y))*(1.7*sin(p.x*.085+p.y*.05+t*.22)+1.*sin(p.x*.16-p.y*.10+t*.31+1.7)+.55*sin(p.y*.26+p.x*.06-t*.42));}
vec2 seaD(vec2 p,float t){float a=1.7*cos(p.x*.085+p.y*.05+t*.22),b=1.*cos(p.x*.16-p.y*.10+t*.31+1.7),c=.55*cos(p.y*.26+p.x*.06-t*.42);return vec2(a*.085+b*.16+c*.06,a*.05-b*.10+c*.26);}
float river(float z){return -6.+(13.-z*.10)*sin(z*.030+.35);}`;
export class Sea {
  constructor(scene) {
    const ROW = 118, SEG = 150, ring = [[-1, 0, 1], [0, 0, 1], [1, 0, 1], [1, .7, .7], [1, 1, 0], [1, .7, -.7], [-1, -.7, -.7], [-1, -1, 0], [-1, -.7, .7], [-1, 0, 1]], K = ring.length, p = [], ix = [];
    for (let j = 0; j <= SEG; j++) for (let k = 0; k < K; k++) { p.push(j / SEG * 2 - 1, k, 0); if (j < SEG && k < K - 1) { const o = j * K + k; ix.push(o, o + 1, o + K, o + 1, o + K + 1, o + K); } }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const row = new Float32Array(ROW); for (let i = 0; i < ROW; i++) row[i] = i; g.setAttribute('row', new THREE.InstancedBufferAttribute(row, 1)); g.setIndex(ix); g.instanceCount = ROW;
    const pal = [C.lemon, C.milk, C.lemon, C.peach, C.lemon, C.milk, C.pink, C.lemon];
    const [m] = mk(`attribute float row;uniform vec4 uSea;uniform float uTime;varying vec3 vP,vN,vC;varying float vX;${SEA}
      const vec3 R0[10]=vec3[10](${ring.map(r => `vec3(${r.map(x => x.toFixed(2)).join()})`).join()});const vec3 PL[8]=vec3[8](${pal.map(r => `vec3(${r.map(x => x.toFixed(4)).join()})`).join()});
      void main(){vec3 rg=R0[int(position.y+.5)];float z=uSea.z-row*2.1-row*row*.018;float sc=(2.1+row*.036)/2.1;float half1=95.+max(0.,40.-z)*1.1;float x=position.x*half1;vec2 q=vec2(x,z);vec2 d=seaD(q,uTime);float y=sea(q,uTime)+uSea.y;
      float lift=mod(row,2.)*.26+.2*sin(x*.11+row*1.9+uTime*.5);vec3 T=normalize(vec3(1.,d.x,0.)),S=normalize(vec3(0.,-d.y,-1.));float roll=.16*sin(x*.07+row*2.4+uTime*.3);vec3 nn=normalize(cross(T,S));if(nn.y<0.)nn=-nn;S=normalize(S*cos(roll)+nn*sin(roll));nn=normalize(cross(T,S));if(nn.y<0.)nn=-nn;
      vP=vec3(x,y+lift,z)+S*(rg.x*.96+rg.y*.14)*sc+nn*rg.z*.14;vN=S*rg.y+nn*rg.z;vX=rg.x;vC=PL[int(mod(row*5.+floor(row/8.)*3.,8.)+.5)];gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      `varying vec3 vP,vN,vC;varying float vX;void main(){gEven=uEven;vec3 n=normalize(vN);vec3 b=mix(vC,vec3(1.,.95,.7),smoothstep(.86,.9,abs(vX))*smoothstep(1.,.95,abs(vX))*.6);float bl=dot(b,vec3(.2126,.7152,.0722));b=mix(b,bl>.53?mix(vec3(1.,.42,.02),b,.22):b*1.08,uEven);gl_FragColor=vec4(finish(candy(b,n,vP,.85,1.),vP),1.);}`, { uSea: { value: new THREE.Vector4(0, -5, 6, 1) } }, { side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; scene.add(this.mesh); this.u = m.uniforms.uSea;
    /* 70,000 beads: one for a hundred songs */
    const n = 70000, a = new Float32Array(n * 3); let s = 9; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n * 3; i++) a[i] = rnd();
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const pm = new THREE.ShaderMaterial({ uniforms: { ...U, uSea: this.u, uPx: { value: 1 }, uGrow: { value: 1 }, uWide: { value: 1 } }, vertexShader: `uniform vec4 uSea;uniform float uTime,uPx,uGrow,uWide;varying vec3 vP,vC;varying float vR;${SEA}
      highp uint hu(highp uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}float h1(float n){return float(hu(uint(int(floor(n*64.+.5))+7919))>>8)/16777216.;}
      void main(){float q=fract(position.x+uTime*.0035);float z=uSea.z-4.-352.*pow(q,1.3);float h=position.y*2.-1.;float wd=6.+2.5*sin(z*.05+1.)+(-z)*.075;float x=river(z)+h*wd*uWide+.6*sin(uTime*.7+position.z*40.);
      float heap=(1.-h*h);float y=sea(vec2(x,z),uTime)+uSea.y+.35+position.z*1.5*heap;float hop=max(0.,sin(uTime*(1.3+position.z)+position.x*300.));y+=hop*hop*hop*.7*step(.86,position.z);
      vP=vec3(x,y-(1.-uGrow)*14.,z);float r=(.17+.09*h1(position.z*7.+position.y))*(1.+max(0.,-z-40.)*.006)*mix(1.,1.3,clamp(uWide-1.,0.,1.));vR=r;float k=h1(position.x*31.+position.y*17.);
      vC=k<.44?vec3(${C.pink}):k<.62?vec3(${C.tomato}):k<.76?vec3(${C.sky}):vec3(${C.cream});
      vec4 e=viewMatrix*vec4(vP,1.);gl_Position=projectionMatrix*e;gl_PointSize=max(1.3*uPx,r*projectionMatrix[1][1]*uRes.y/-e.z);}`.replace('uniform vec4 uSea;', 'uniform vec4 uSea;uniform vec2 uRes;'),
      fragmentShader: COMMON + `varying vec3 vP,vC;varying float vR;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;vec3 n=vec3(q.x,-q.y,sqrt(1.-r));n=normalize((vec4(n,0.)*viewMatrix).xyz);
      float l=smoothstep(-.3,.8,dot(n,uSun));vec3 v=normalize(cameraPosition-vP);vec3 c=mix(vC*vec3(.45,.3,.45),vC*1.05,l);c+=vC*uHor*max(-n.y,0.)*.4;float nh=max(dot(n,normalize(v+uSun)),0.);c+=vec3(1.,.97,.9)*pow(nh,60.)*.8;gl_FragColor=vec4(finish(c,vP),1.);}` });
    this.beads = new THREE.Points(pg, pm); this.beads.frustumCulled = false; this.beads.visible = false; scene.add(this.beads); this.pu = pm.uniforms;
  }
}

/* ---------- renderer ---------- */
export class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(45, 16 / 9, .1, 600); this.sc = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
    this.sm = new THREE.WebGLRenderTarget(1536, 1536, { depthBuffer: true, depthTexture: new THREE.DepthTexture(1536, 1536, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); U.uShadow.value = this.sm.depthTexture;
    const bg = new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'void main(){gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: COMMON + 'void main(){gl_FragColor=vec4(srgb(bgCol(gl_FragCoord.xy))+(ign(gl_FragCoord.xy)-.5)/255.,1.);}' });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.bg = new THREE.Mesh(q, bg); this.bg.frustumCulled = false; this.bg.renderOrder = -10; this.scene.add(this.bg);
    /* the catcher: a wall or a floor with the colour of the sky, so that only the shadows on it can be seen */
    this.cu = { uCk: { value: 0 }, uCt: { value: new THREE.Color(.8, .5, .3) } };
    const cm = new THREE.ShaderMaterial({ uniforms: { ...U, ...this.cu }, vertexShader: 'varying vec3 vP,vN;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: COMMON + 'uniform float uCk;uniform vec3 uCt;varying vec3 vP,vN;void main(){float s=1.-shadow(vP,normalize(vN));vec3 c=bgCol(gl_FragCoord.xy);c*=mix(vec3(1.),uCt,s*uCk);gl_FragColor=vec4(srgb(c)+(ign(gl_FragCoord.xy)-.5)/255.,1.);}' });
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), cm); this.wall.renderOrder = -5; this.scene.add(this.wall);
    this.bands = new Bands(this.scene); this.things = new Things(this.scene); this.sea = new Sea(this.scene); this.nocast = new Set([this.bg, this.wall, this.sea.mesh, this.sea.beads]);
  }
  /** one picture with everything in it, before the show: shaders, buffers and textures exist from the first frame on */
  warm(near) { // near(n): this page shows scene n
    this.things.parts(); this.things.begin(); for (const [k, e] of this.things.kinds) if (PARTS[k] || [...e.at].some(near)) this.things.add(k, 0, 0, 0, [0, 0, 0, 1], 1, 1, 1, [1, 1, 1]); this.things.end(); const on = [this.wall, this.sea.mesh, this.sea.beads], was = on.map(o => o.visible); on.forEach(o => { o.visible = true; });
    this.bands.tex.needsUpdate = true; this.light([0, 0, 0], 12); this.render(); on.forEach((o, i) => { o.visible = was[i]; }); this.things.begin(); this.things.end();
  }
  size(res) { this.r.setPixelRatio(res); this.r.setSize(1280, 720, false); U.uRes.value.set(1280 * res, 720 * res); this.sea.pu.uPx.value = res; }
  light(c, e) { // the sun looks at a round piece of the world: centre c, radius e
    const s = U.uSun.value; this.sc.left = this.sc.bottom = -e; this.sc.right = this.sc.top = e; this.sc.near = 1; this.sc.far = e * 5; this.sc.position.set(c[0] + s.x * e * 2.5, c[1] + s.y * e * 2.5, c[2] + s.z * e * 2.5); this.sc.up.set(0, 1, 0); this.sc.lookAt(c[0], c[1], c[2]); this.sc.updateProjectionMatrix(); this.sc.updateMatrixWorld();
    U.uSM.value.multiplyMatrices(this.sc.projectionMatrix, this.sc.matrixWorldInverse); U.uShR.value = .15 / e;
  }
  render() {
    const { r, scene } = this, vis = [];
    scene.traverse(o => { if (o.isMesh || o.isPoints) { if (!o.visible) return; if (this.nocast.has(o)) { vis.push([o, null]); o.visible = false; } else { vis.push([o, o.material]); o.material = o.userData.d; } } });
    r.setRenderTarget(this.sm); r.clear(); r.render(scene, this.sc); r.setRenderTarget(null);
    for (const [o, m] of vis) { o.visible = true; if (m) o.material = m; }
    r.clear(); r.render(scene, this.cam);
  }
}
