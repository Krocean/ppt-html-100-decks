/* The paper theatre's drawing table: raw WebGL2, everything in stage pixels (1280 x 720, y down).
 * paper()  a cut piece: a signed distance (box or texture) gives the body, the cut edge, the contact shadow and the soft shadow in one quad
 * stroke() a brush line with pressure, collected in one buffer; flush() draws it. Orange ink disappears where the cellophane lies
 * film()   the cellophane: a full pass that reads the picture so far
 * crumple() a sheet folded over and over into a ball
 */
import { seeded, clamp } from './stage.js';
export const COL = { mint: [.796, .910, .847], orange: [1, .373, .220], forest: [.078, .235, .180], chest: [.42, .165, .118], milk: [.984, .965, .914], deep: [.045, .150, .115], leaf: [.55, .76, .66], sage: [.33, .52, .44], blush: [1, .66, .52], night: [.028, .098, .076] };
const LX = .5, LY = .866;                                   // where shadows fall (light from the upper left)
const HEAD = '#version 300 es\nprecision highp float;precision highp sampler2D;\n';
const CAM = 'uniform vec4 uCam;uniform vec2 uCR;vec4 toClip(vec2 p){vec2 q=(p-uCam.xy)*uCam.z;q=vec2(q.x*uCR.x-q.y*uCR.y,q.x*uCR.y+q.y*uCR.x);return vec4(q.x/640.,-q.y/360.,0.,1.);}\n';
const SH = {
  paper: [`${HEAD}${CAM}layout(location=0) in vec2 a;uniform vec2 uPos,uRot,uHalf,uScl;out vec2 vP;out vec2 vW;
void main(){vP=a*uHalf;vec2 q=vP*uScl;vec2 w=uPos+vec2(q.x*uRot.x-q.y*uRot.y,q.x*uRot.y+q.y*uRot.x);vW=w;gl_Position=toClip(w);}`,
  `${HEAD}in vec2 vP;in vec2 vW;out vec4 o;
uniform sampler2D uTile,uSdf,uPic;uniform int uMode,uPicOn;uniform vec2 uBox,uRot,uScl;uniform vec4 uCol;uniform vec4 uSeed;uniform vec3 uCore;uniform vec4 uPicUV;uniform float uH,uBend,uPx,uShade,uShadow,uRough,uLit;
float D(vec2 p){ if(uMode==1) return texture(uSdf,p/uBox*.5+.5).r;
  float w=(texture(uTile,(p.yx+uSeed.xy)/760.).a-.5)*uRough+(texture(uTile,(p+uSeed.yx)/150.).a-.5)*uRough*.28;
  vec2 q=abs(p)-uBox; w*=min(1.,min(uBox.x,uBox.y)/12.); float d=length(max(q,0.))+min(max(q.x,q.y),0.); return -(d+w); }
void main(){
  float s=min(abs(uScl.x),abs(uScl.y)); vec2 L=vec2(${LX}*uRot.x+${LY}*uRot.y,-${LX}*uRot.y+${LY}*uRot.x)/max(abs(uScl),vec2(.05))*sign(uScl);
  float d=D(vP)*s, cover=smoothstep(-.5*uPx,.6*uPx,d);
  float sh=0.; if(uShadow>0.&&cover<.999){ float b1=2.5+uH*.10,b2=4.+uH*.85; float s1=smoothstep(-b1,b1,D(vP-L*(1.2+uH*.10))*s)*.34, s2=smoothstep(-b2,b2,D(vP-L*uH)*s)*(.46/(1.+uH*.007)); sh=(1.-(1.-s1)*(1.-s2))*uShadow; }
  vec3 c=vec3(0.);
  if(cover>0.){
    vec4 t=texture(uTile,(vP*max(s,.35)+uSeed.xy)/520.), g=texture(uTile,(vP*max(s,.35)+uSeed.yx)/1500.);
    c=uCol.rgb; if(uPicOn>0){ vec2 uv=vP/uBox*.5+.5; vec4 pc=texture(uPic,mix(uPicUV.xy,uPicUV.zw,uv)); if(uPicOn==2) c=pc.rgb; else c=c*(1.-pc.a)+pc.rgb; }
    float n=dot(t.rg*2.-1.,vec2(-.6,-.8)); float lum=dot(c,vec3(.3,.6,.1));
    float k=uPicOn==2?.0:1.;
    c*=1.+k*(n*.13+(g.a-.5)*.13); c+=k*(t.b-.5)*(.05+.03*lum);
    c*=1.+uBend*(vP.x/uBox.x*.5+vP.y/uBox.y*.35);
    float dl=D(vP+L*1.6/s)*s-d; float rim=1.-smoothstep(.5+uH*.012,1.7+uH*.02,d); c=mix(c,dl>0.?uCore:c*.72,rim*(uLit)*min(1.,abs(dl)*1.1));
    c*=uShade;
  }
  float a=uCol.a; o=vec4(c*cover+vec3(.030,.105,.082)*sh*(1.-cover),cover+sh*(1.-cover))*a;
}`],
  ink: [`${HEAD}${CAM}layout(location=0) in vec4 a;layout(location=1) in vec3 b;out vec2 vS;out vec3 vB;out vec2 vW;void main(){vS=a.zw;vB=b;vW=a.xy;gl_Position=toClip(a.xy);}`,
  `${HEAD}in vec2 vS;in vec3 vB;in vec2 vW;out vec4 o;uniform sampler2D uTile;uniform vec3 uPal[10];uniform float uPx;uniform vec4 uF;uniform vec4 uF2;
void main(){ float hw=max(vB.x,.05),e=hw-abs(vS.x),nv=abs(vS.x)/hw; int k=int(vB.y+.02); float tone=fract(vB.y+.02)-.02; vec4 t=texture(uTile,vec2(vS.y,vS.x+vS.y*.13)/210.),g=texture(uTile,vec2(vS.y*.22,vS.x*3.2)/300.);
  float r=min(hw*.35,1.7); float a=smoothstep(-.15*uPx,1.1*uPx,e-t.a*r*.9+r*.18)*vB.z; vec3 c=uPal[k];
  c*=1.-.17*smoothstep(.74,1.,nv)*step(1.8,hw)-tone*.42; c*=.95+.13*g.b+.04*(t.b-.5); c*=1.-.10*smoothstep(.52,.75,g.a)*step(4.,hw); a*=1.-.5*smoothstep(.70,.90,g.a)*step(5.,hw);
  if(k==0&&uF2.y>0.){ vec2 q=vW-uF.xy; q=vec2(q.x*uF2.z+q.y*uF2.w,-q.x*uF2.w+q.y*uF2.z); vec2 z=abs(q)-uF.zw; float d=max(z.x,z.y); a*=mix(1.,smoothstep(-.6*uPx,.6*uPx,d),uF2.y); }
  o=vec4(c*a,a); }`],
  img: [`${HEAD}${CAM}layout(location=0) in vec2 a;uniform vec2 uPos,uRot,uHalf,uScl;uniform vec4 uUV;out vec2 vU;void main(){vec2 q=a*uHalf*uScl;vU=mix(uUV.xy,uUV.zw,a*.5+.5);gl_Position=toClip(uPos+vec2(q.x*uRot.x-q.y*uRot.y,q.x*uRot.y+q.y*uRot.x));}`,
  `${HEAD}in vec2 vU;out vec4 o;uniform sampler2D uPic;uniform vec4 uTint;void main(){vec4 c=texture(uPic,vU);o=vec4(mix(c.rgb,uTint.rgb*c.a,step(0.,uTint.r)),c.a)*uTint.a;}`],
  film: [`${HEAD}layout(location=0) in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
  `${HEAD}in vec2 v;out vec4 o;uniform sampler2D uA,uB,uTile,uCrease;uniform vec4 uCam;uniform vec2 uCR;uniform vec4 uF,uF2;uniform vec4 uG;uniform float uPx,uTwo;
void main(){ vec2 s=vec2(v.x-.5,.5-v.y)*vec2(1280.,720.); vec2 w=vec2(s.x*uCR.x+s.y*uCR.y,-s.x*uCR.y+s.y*uCR.x)/uCam.z+uCam.xy;
  vec2 q=w-uF.xy; q=vec2(q.x*uF2.z+q.y*uF2.w,-q.x*uF2.w+q.y*uF2.z);
  vec2 z=abs(q)-uF.zw; float d=-(length(max(z,0.))+min(max(z.x,z.y),0.));
  float fl=uG.x; vec4 n=texture(uCrease,(q+vec2(q.y*.12,0.))/980.+.31), n2=texture(uTile,q/vec2(5200.,1700.)+.7); vec2 fn=n.rg*2.-1.;
  float in1=smoothstep(-.5*uPx,.5*uPx,d);
  vec2 off=fn*vec2(2.6,2.2)*min(fl,1.5)*in1; off+=normalize(q+.001)*(1.-smoothstep(0.,7.,d))*in1*2.2;
  vec2 uv=v+vec2(off.x/1280.,-off.y/720.); vec3 A=texture(uA,uv).rgb; vec3 c=A;
  if(uTwo>.5){ float side=uTwo>1.5?step(q.x,0.):step(0.,q.x); vec3 B=texture(uB,uv).rgb; c=mix(B,A,mix(side,0.,in1)); }
  { vec2 q2=q-vec2(${LX}*uF2.z+${LY}*uF2.w,-${LX}*uF2.w+${LY}*uF2.z)*uG.w; vec2 z2=abs(q2)-uF.zw; float d2=-(length(max(z2,0.))+min(max(z2.x,z2.y),0.)); float sh=smoothstep(-uG.w*.9-3.,uG.w*.8+3.,d2)*(1.-in1); c*=mix(vec3(1.),vec3(.98,.60,.47),sh*.62*uF2.y); }
  if(in1>0.){ float l=dot(c,vec3(.80,.16,.04)); float m=smoothstep(.10,.74,l); vec3 f=mix(vec3(.330,.112,.080),vec3(1.,.373,.215),m); f=mix(f,vec3(1.,.435,.265),smoothstep(.80,.97,l)); f=mix(vec3(.25,.075,.055),f,smoothstep(.02,.12,l));
    float ph=q.x*.0031+q.y*.0019+(n2.a-.5)*.9+uG.y; float tl=dot(fn,vec2(.8,.6)); float b=pow(.5+.5*sin(ph*3.1+tl*1.5*(.5+fl)),18.); float bb=pow(.5+.5*sin(ph*3.1+2.4+tl*2.6),60.);
    float gl=b*(.50+.35*tl)+bb*.6; float cr=n.b*n.b*(.10+.75*b+.35*bb); f*=1.+tl*.055*(.6+fl);
    f+=vec3(1.,.84,.72)*(gl*.42+cr*.55)*uG.z*(.26+.22*m)*(.75+.22*fl);
    { float a=q.x/uF.z-q.y/uF.w+tl*.10+.05*sin(uG.y*1.7); float g1=smoothstep(1.24,1.27,a)*(1.-smoothstep(1.47,1.49,a)), g2=smoothstep(1.56,1.58,a)*(1.-smoothstep(1.63,1.65,a)), g3=smoothstep(1.50,1.53,-a)*(1.-smoothstep(1.66,1.68,-a)); f+=vec3(1.,.80,.66)*(g1*.26+g2*.20+g3*.14)*(.55+.5*m)*min(uG.z,1.2)*(1.+.5*tl); }
    float ed=1.-smoothstep(.8,2.4,d); float lit=step(0.,-(q.x/uF.z+q.y/uF.w)); f=mix(f,mix(vec3(.80,.20,.08),vec3(1.,.82,.70),lit),ed*.85); f*=1.-.10*(1.-smoothstep(2.,13.,d));
    c=mix(c,f,in1*uF2.y); }
  o=vec4(c,1.); }`],
  last: [`${HEAD}layout(location=0) in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
  `${HEAD}in vec2 v;out vec4 o;uniform sampler2D uA,uTile;uniform vec4 uL;uniform vec2 uSh;void main(){ vec3 c=texture(uA,v+uSh).rgb; vec2 p=(v-uL.xy)*vec2(1.,.62); float r=length(p); c*=mix(1.045,1.-uL.z,smoothstep(.12,1.02,r))*uL.w; float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; o=vec4(c+d/255.,1.); }`],
  ball: [`${HEAD}${CAM}layout(location=0) in vec2 a;layout(location=1) in vec3 b1;layout(location=2) in vec3 b2;layout(location=3) in vec3 b3;uniform vec2 uPos,uHalf;uniform vec4 uQ;uniform float uU;uniform vec4 uUV;out vec2 vU;out vec3 vN;
void main(){ vec3 f=vec3(a,0.),p; if(uU<.33) p=mix(f,b1,uU/.33); else if(uU<.66) p=mix(b1,b2,(uU-.33)/.33); else p=mix(b2,b3,(uU-.66)/.34);
  p.y*=mix(uHalf.y/uHalf.x/.5625,1.,smoothstep(.0,.66,uU)); p*=uHalf.x; float c=cos(uQ.x),s=sin(uQ.x); p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c); c=cos(uQ.y);s=sin(uQ.y); p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c); p*=uQ.z; vN=p; vec4 q=toClip(uPos+p.xy); q.z=clamp(-p.z/1600.,-.99,.99); gl_Position=q; vU=mix(uUV.xy,uUV.zw,a*vec2(.5,.5/.5625)+.5); }`,
  `${HEAD}in vec2 vU;in vec3 vN;out vec4 o;uniform sampler2D uPic,uTile;uniform float uU;uniform vec4 uBack,uBase;void main(){ vec3 n=normalize(cross(dFdx(vN),dFdy(vN))); n*=sign(n.z)*1.; vec3 L=normalize(vec3(-.55,-.8,.9)); float k=dot(n,L); float w=smoothstep(0.,.16,uU);
  vec4 pc=texture(uPic,vU); vec3 c=gl_FrontFacing?uBack.rgb:pc.rgb+uBase.rgb*(1.-pc.a); vec4 t=texture(uTile,vU*2.); float li=.60+.66*max(k,0.); li=mix(1.,li*(.93+.14*t.b),w); float dz=smoothstep(-260.,160.,vN.z); c*=li*mix(1.,.72+.34*dz,w); o=vec4(c,1.); }`]
};
/** seeded() of the engine, which can also throw n numbers at once: each times k, plus o */
const dice = a => {
  const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.fill = (n, k, o) => { const L = new Float32Array(n); let s = a; for (let i = 0; i < n; i++) { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; L[i] = ((t ^ t >>> 14) >>> 0) / 4294967296 * k + o; } a = s; return L; }; return r;
};
export class GL {
  constructor(cv) {
    const g = this.g = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!g) throw new Error('no WebGL2');
    this.cv = cv; this.P = {}; this.res = 1; this.pool = []; this.cam = { x: 640, y: 360, z: 1, r: 0 }; this.F = null; this.calls = 0;
    for (const k in SH) this.P[k] = this.prog(SH[k][0], SH[k][1]);
    this.quad = g.createVertexArray(); g.bindVertexArray(this.quad); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.MAXV = 60000; this.buf = new Float32Array(this.MAXV * 7); this.nv = 0; this.ivao = g.createVertexArray(); g.bindVertexArray(this.ivao); this.ibuf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.ibuf); g.bufferData(g.ARRAY_BUFFER, this.buf.byteLength, g.DYNAMIC_DRAW);
    g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 28, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 28, 16); g.bindVertexArray(null);
    this.tile = this.makeTile(); this.crease = null; this.ballMesh = null;
    this.pal = new Float32Array(30);['orange', 'forest', 'milk', 'mint', 'chest', 'leaf', 'sage', 'blush', 'deep', 'night'].forEach((k, i) => this.pal.set(COL[k], i * 3));
    this.X = new Float32Array(8192); this.Y = new Float32Array(8192);
    this.nz = dice(77).fill(4096, 2, -1);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(), sh = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h) + s.split('\n').slice(2, 6).join('\n')); g.attachShader(p, h); };
    sh(g.VERTEX_SHADER, v); sh(g.FRAGMENT_SHADER, f); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = g.getUniformLocation(p, n); }
    p.u = u; return p;
  }
  /** paper: normal (rg), fibres and grain (b), slow clouds (a) ; seamless */
  makeTile() {
    const N = 1024, r = dice(5), H = new Float32Array(N * N), A = new Float32Array(N * N);
    // a row of the lattice is stretched to the full width once; every row of the picture is a mix of two such rows
    const I = new Int32Array(N), J = new Int32Array(N), F = new Float64Array(N), oct = (out, cells, amp) => {
      const L = r.fill(cells * cells, 1, -.5), k = cells / N; for (let x = 0; x < N; x++) { const fx = x * k, ix = fx | 0, u = fx - ix; I[x] = ix; J[x] = (ix + 1) % cells; F[x] = u * u * (3 - 2 * u); }
      const wide = (c, o) => { c *= cells; for (let x = 0; x < N; x++) { const u = F[x]; o[x] = L[c + I[x]] * (1 - u) + L[c + J[x]] * u; } return o; }; let a = new Float64Array(N), b = wide(0, new Float64Array(N)), at = -1;
      for (let y = 0, i = 0; y < N; y++) { const fy = y * k, iy = fy | 0; let v = fy - iy; v = v * v * (3 - 2 * v); const w = 1 - v; if (iy !== at) { at = iy; const t = a; a = b; b = wide((iy + 1) % cells, t); } for (let x = 0; x < N; x++, i++) out[i] += amp * (a[x] * w + b[x] * v); }
    };
    oct(A, 4, 1.1); oct(A, 9, .7); oct(A, 21, .4); oct(A, 47, .22); oct(H, 128, .5); oct(H, 256, .8); oct(H, 512, .9);
    const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
    for (let i = 0; i < 5200; i++) { const px = r() * N, py = r() * N, a = r() * 6.283, l = 6 + r() * 26, b = (r() - .5) * 1.6, up = r() > .45; x.strokeStyle = up ? `rgba(255,255,255,${.10 + r() * .22})` : `rgba(0,0,0,${.06 + r() * .16})`; x.lineWidth = .6 + r() * 1.1; for (const [ox, oy] of [[0, 0], [px > N - 40 ? -N : px < 40 ? N : 0, py > N - 40 ? -N : py < 40 ? N : 0]]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + Math.cos(a) * l * .5, py + oy + Math.sin(a) * l * .5, px + ox + Math.cos(a + b) * l, py + oy + Math.sin(a + b) * l); x.stroke(); } }
    const d = x.getImageData(0, 0, N, N).data, out = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) H[i] += (d[i * 4] - 128) / 64;
    for (let y = 0, i = 0, o = 0; y < N; y++) for (let X = 0, up = (y + N - 1) % N * N, dn = (y + 1) % N * N, l = i + N - 1; X < N; X++, i++, o += 4) { const n = H[X === N - 1 ? i + 1 - N : i + 1] - H[l], m = H[dn + X] - H[up + X], h = 128 + H[i] * 60, c = 128 + A[i] * 128, p = 128 + n * 62, q = 128 + m * 62; l = i; out[o] = p < 0 ? 0 : p > 255 ? 255 : p; out[o + 1] = q < 0 ? 0 : q > 255 ? 255 : q; out[o + 2] = h < 0 ? 0 : h > 255 ? 255 : h; out[o + 3] = c < 0 ? 0 : c > 255 ? 255 : c; }
    const t = this.tex(out, N, N, { repeat: true, mip: true }); return t;
  }
  /** cellophane that has been folded and smoothed again: flat facets (rg = tilt), sharp creases (b), slow clouds (a) ; seamless */
  makeCrease() {
    const N = 512, r = seeded(31), out = new Uint8Array(N * N * 4), lay = (c, st) => { const X = [], n = []; for (let i = 0; i < c * c; i++) { X.push(r(), r()); const a = r() * 6.283, q = Math.sqrt(r()); n.push(Math.cos(a) * q, Math.sin(a) * q); }
      const W = c + 2, px = new Float64Array(W * W), py = new Float64Array(W * W), id = new Int32Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const a = ((j - 1 + c) % c) * c + (i - 1 + c) % c, k = j * W + i; px[k] = i - 1 + X[a * 2]; py[k] = j - 1 + X[a * 2 + 1]; id[k] = a * 2; } // the points with a rim of neighbours from the other side
      return { c, W, px, py, id, n }; }, A = lay(5, 1), B = lay(12, .45), res = new Float64Array(3);
    /** tilt of the nearest facet and how far its edge is -> res */
    const near = (L, x, y) => {
      const { c, W, px, py } = L, u = x * c, v = y * c, iu = u | 0, iv = v | 0; let d1 = 81, d2 = 81, k = 0;
      for (let j = 0, r = iv * W + iu; j < 3; j++, r += W) for (let a = r; a < r + 3; a++) { const dx = (px[a] - u) * .62, dy = py[a] - v, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; k = a; } else if (d < d2) d2 = d; }
      k = L.id[k]; res[0] = L.n[k]; res[1] = L.n[k + 1]; res[2] = (Math.sqrt(d2) - Math.sqrt(d1)) / c;
    }, wy = new Float64Array(N); for (let x = 0; x < N; x++) wy[x] = .02 * Math.sin(x / N * 6.283);
    for (let y = 0, i = 0; y < N; y++) { const w = .012 * Math.sin(y / N * 12.566), Y = y / N; for (let x = 0; x < N; x++, i += 4) { near(A, x / N, (Y + wy[x] + 1) % 1); const p = res[0], q = res[1], e = res[2]; near(B, (x / N + w + 1) % 1, Y); out[i] = 128 + 127 * clamp(p * .72 + res[0] * .28, -1, 1); out[i + 1] = 128 + 127 * clamp(q * .72 + res[1] * .28, -1, 1); out[i + 2] = 255 * clamp(Math.max(1 - e * 210, (1 - res[2] * 260) * .55)); out[i + 3] = 255; } }
    return this.tex(out, N, N, { repeat: true, mip: true });
  }
  tex(src, w, h, o = {}) {
    const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
    if (o.r16) g.texImage2D(g.TEXTURE_2D, 0, g.R16F, w, h, 0, g.RED, g.FLOAT, src);
    else if (src && src.getContext) { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, src);
    const wr = o.repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wr); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wr); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, o.mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (o.mip) g.generateMipmap(g.TEXTURE_2D);
    return t;
  }
  update(t, canvas, mip) { const g = this.g; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (mip) g.generateMipmap(g.TEXTURE_2D); }
  size(res) { const w = Math.round(1280 * res), h = Math.round(720 * res); this.res = res; if (this.cv.width === w && this.cv.height === h && this.w === w) return; this.cv.width = this.w = w; this.cv.height = this.h = h; const g = this.g; for (const t of this.pool) { g.deleteTexture(t.tex); g.deleteFramebuffer(t.fb); g.deleteRenderbuffer(t.db); } this.pool = []; }
  /** a free picture to draw into */
  take() {
    let t = this.pool.find(t => !t.busy);
    if (!t) { const g = this.g; t = { tex: this.tex(null, this.w, this.h), fb: g.createFramebuffer(), db: g.createRenderbuffer(), rt: true }; g.bindFramebuffer(g.FRAMEBUFFER, t.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t.tex, 0); g.bindRenderbuffer(g.RENDERBUFFER, t.db); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, this.w, this.h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, t.db); this.pool.push(t); }
    t.busy = true; return t;
  }
  free(t) { if (t) t.busy = false; }
  begin(t, clear) { const g = this.g; this.cur = t; g.bindFramebuffer(g.FRAMEBUFFER, t ? t.fb : null); g.viewport(0, 0, this.w, this.h); if (clear) { g.clearColor(clear[0], clear[1], clear[2], clear[3] ?? 1); g.clear(g.COLOR_BUFFER_BIT); } }
  use(k) { const g = this.g, p = this.P[k]; g.useProgram(p); const u = p.u, c = this.cam; if (u.uCam) { g.uniform4f(u.uCam, c.x, c.y, c.z, 0); g.uniform2f(u.uCR, Math.cos(c.r), Math.sin(c.r)); } if (u.uPx) g.uniform1f(u.uPx, 1 / this.res / c.z); if (u.uTile) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tile); g.uniform1i(u.uTile, 1); } return u; }
  bind(unit, t, loc) { const g = this.g; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(loc, unit); }
  /** o: shape | w,h ; x,y,r,s|sx,sy ; col ; H height ; seed ; bend ; pic, uv, full ; a ; shade ; shadow ; rough ; lit */
  paper(o) {
    this.flush(); if (this.mute) return; const g = this.g, u = this.use('paper'), sh = o.shape, H = Math.min(o.H ?? 8, sh ? sh.m / 1.95 : 999), m = H * 1.95 + 14, r = o.r || 0; let sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1; if (Math.abs(sx) < .004 || Math.abs(sy) < .004) return;
    const bx = sh ? sh.hw : o.w / 2 * Math.abs(sx), by = sh ? sh.hh : o.h / 2 * Math.abs(sy); if (!sh) sx = sy = 1; let ox = 0, oy = 0; if (sh) { ox = sh.ox; oy = sh.oy; }
    const c = Math.cos(r), s = Math.sin(r), px = o.x + (ox * sx) * c - (oy * sy) * s, py = o.y + (ox * sx) * s + (oy * sy) * c;
    const col = o.col || COL.milk, k = sh ? 0 : 1; g.uniform2f(u.uPos, px, py); g.uniform2f(u.uRot, c, s); g.uniform2f(u.uScl, sx, sy); g.uniform2f(u.uBox, bx, by);
    const mm = o.shadow === 0 ? 3 : m; g.uniform2f(u.uHalf, sh ? bx : bx + mm / Math.max(.05, Math.abs(sx)), sh ? by : by + mm / Math.max(.05, Math.abs(sy)));
    g.uniform1i(u.uMode, sh ? 1 : 0); g.uniform4f(u.uCol, col[0], col[1], col[2], o.a ?? 1); const e = o.core || [col[0] * .45 + .55, col[1] * .45 + .54, col[2] * .45 + .50]; g.uniform3f(u.uCore, e[0], e[1], e[2]);
    const sd = o.seed || 0; g.uniform4f(u.uSeed, (sd * 137.3) % 997, (sd * 71.7) % 991, 0, 0); g.uniform1f(u.uH, H); g.uniform1f(u.uBend, o.bend || 0); g.uniform1f(u.uShade, o.shade ?? 1); g.uniform1f(u.uShadow, o.shadow ?? 1); g.uniform1f(u.uRough, o.rough ?? 5); g.uniform1f(u.uLit, o.lit ?? .85);
    if (sh) this.bind(2, sh.tex, u.uSdf); else this.bind(2, this.tile, u.uSdf);
    if (o.pic) { const rt = o.pic.rt, uv = o.uv || [0, 0, 1, 1]; this.bind(3, rt ? o.pic.tex : o.pic, u.uPic); g.uniform1i(u.uPicOn, o.full ? 2 : 1); if (rt) g.uniform4f(u.uPicUV, uv[0], 1 - uv[1], uv[2], 1 - uv[3]); else g.uniform4f(u.uPicUV, ...uv); } else { this.bind(3, this.tile, u.uPic); g.uniform1i(u.uPicOn, 0); }
    g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); this.calls++;
  }
  /** a picture as it is (text): src rect in stage px of the 1280x720 picture, moved by x,y,r,s about its centre */
  img(tex, rc, o = {}) {
    this.flush(); const g = this.g, u = this.use('img'), [x, y, w, h] = rc || [0, 0, 1280, 720], r = o.r || 0; g.uniform2f(u.uPos, x + w / 2 + (o.x || 0), y + h / 2 + (o.y || 0)); g.uniform2f(u.uRot, Math.cos(r), Math.sin(r)); g.uniform2f(u.uHalf, w / 2, h / 2); g.uniform2f(u.uScl, o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1);
    if (tex.rt) g.uniform4f(u.uUV, x / 1280, 1 - y / 720, (x + w) / 1280, 1 - (y + h) / 720); else g.uniform4f(u.uUV, x / 1280, y / 720, (x + w) / 1280, (y + h) / 720); const t = o.tint; g.uniform4f(u.uTint, t ? t[0] : -1, t ? t[1] : 0, t ? t[2] : 0, o.a ?? 1); this.bind(3, tex.rt ? tex.tex : tex, u.uPic);
    g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); this.calls++;
  }
  /** part uv [u0,v0,u1,v1] of a picture as a w x h piece around x,y */
  imgAt(tex, uv, o) {
    this.flush(); if (this.mute) return; const g = this.g, u = this.use('img'), r = o.r || 0; g.uniform2f(u.uPos, o.x, o.y); g.uniform2f(u.uRot, Math.cos(r), Math.sin(r)); g.uniform2f(u.uHalf, o.w / 2, o.h / 2); g.uniform2f(u.uScl, o.s ?? 1, o.s ?? 1); g.uniform4f(u.uUV, ...uv); const t = o.tint; g.uniform4f(u.uTint, t ? t[0] : -1, t ? t[1] : 0, t ? t[2] : 0, o.a ?? 1); this.bind(3, tex, u.uPic); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); this.calls++;
  }
  /** a soft light or shade */
  glow(x, y, rx, ry, c, a, r = 0) { if (!this.soft) { const n = 96, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = Math.min(1, Math.hypot(i - n / 2 + .5, j - n / 2 + .5) / (n / 2)), v = 255 * Math.pow(1 - q * q, 2.2); d.fill(v, (j * n + i) * 4, (j * n + i) * 4 + 4); } this.soft = this.tex(d, n, n); } this.imgAt(this.soft, [0, 0, 1, 1], { x, y, w: rx * 2, h: ry * 2, r, tint: c, a }); }
  /** brush line. P: Float32Array x,y,... ; o: w, c (palette index), seed, boil (px), v (boil frame), a,b (drawn part 0..1), taper (px), al (opacity), press (0..1), pw: per point width factors */
  stroke(P, o = {}) {
    if (this.mute) return;
    const n = P.length >> 1; if (n < 2) return; const X = this.X, Y = this.Y, nz = this.nz, a = clamp(o.a ?? 0), b = clamp(o.b ?? 1); if (b <= a) return;
    const f0 = a * (n - 1), f1 = b * (n - 1), i0 = Math.floor(f0), i1 = Math.min(n - 1, Math.ceil(f1)), m = i1 - i0 + 1; if (m < 2) return; if (this.nv + m * 2 + 4 > this.MAXV) this.flush();
    const boil = o.boil ?? 1.6, sd = ((o.seed || 0) * 131 + (o.v || 0) * 977) | 0, fr = o.fr ?? .03, w = (o.w ?? 6) / 2, col = o.c ?? 0, al = o.al ?? 1, tp = o.taper ?? w * 5, pr = o.press ?? .3, pw = o.pw;
    const N = (k, off) => { const j = Math.floor(k), u = k - j, A = nz[(j + off) & 4095]; return A + (nz[(j + 1 + off) & 4095] - A) * u; };
    let q0 = 0; for (let i = 0; i < m; i++) { const j = i + i0; if (i) q0 += Math.hypot(P[j * 2] - P[j * 2 - 2], P[j * 2 + 1] - P[j * 2 - 1]); let x = P[j * 2], y = P[j * 2 + 1]; if (i === 0 && f0 > i0) { const u = f0 - i0; x += (P[j * 2 + 2] - x) * u; y += (P[j * 2 + 3] - y) * u; } if (i === m - 1 && f1 < i1) { const u = i1 - f1; x += (P[j * 2 - 2] - x) * u; y += (P[j * 2 - 1] - y) * u; } if (boil) { x += N(q0 * fr, sd) * boil; y += N(q0 * fr, sd + 1511) * boil; } X[i] = x; Y[i] = y; }
    let len = 0; for (let i = 1; i < m; i++) len += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); if (len < .5) return;
    const B = this.buf; let q = this.nv * 7, s = 0; const put = (x, y, v, S, h) => { B[q++] = x; B[q++] = y; B[q++] = v; B[q++] = S; B[q++] = h; B[q++] = col; B[q++] = al; };
    const so = (o.seed || 0) * 37;
    for (let i = 0; i < m; i++) {
      const p = i ? i - 1 : 0, e = i < m - 1 ? i + 1 : i; let dx = X[e] - X[p], dy = Y[e] - Y[p]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; if (i) s += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]);
      const t0 = Math.min(1, s / tp), t1 = Math.min(1, (len - s) / tp); let h = w * (1 + pr * N((i + i0) * .13, sd + 700)) * Math.sqrt(Math.max(0, t0 * (2 - t0))) * Math.sqrt(Math.max(0, t1 * (2 - t1))); if (pw) h *= pw[i + i0]; if (h < .02) h = .02;
      const h2 = h + .8, v = h2; const ax = X[i] - dy * h2, ay = Y[i] + dx * h2, bx = X[i] + dy * h2, by = Y[i] - dx * h2; if (!i) put(ax, ay, v, s + so, h); put(ax, ay, v, s + so, h); put(bx, by, -v, s + so, h); if (i === m - 1) put(bx, by, -v, s + so, h);
    }
    this.nv = q / 7;
  }
  flush() {
    if (!this.nv) return; const g = this.g, u = this.use('ink'), n = this.nv; this.nv = 0; g.uniform3fv(u.uPal, this.pal); const F = this.F; if (F) { g.uniform4f(u.uF, F.x, F.y, F.hw, F.hh); g.uniform4f(u.uF2, 0, F.on ?? 1, Math.cos(F.r), Math.sin(F.r)); } else g.uniform4f(u.uF2, 0, 0, 1, 0);
    g.bindVertexArray(this.ivao); g.bindBuffer(g.ARRAY_BUFFER, this.ibuf); g.bufferSubData(g.ARRAY_BUFFER, 0, this.buf, 0, n * 7); g.drawArrays(g.TRIANGLE_STRIP, 0, n); this.calls++;
  }
  full(k) { const g = this.g; g.disable(g.BLEND); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND); this.calls++; }
  /** lay the cellophane on the picture so far. F: x,y,hw,hh,r, on, flex, phase, gloss, H. B: a second picture for the side of the film the sweep has passed (left) */
  film(F, B) {
    this.flush(); const src = this.cur, dst = this.take(); this.begin(dst); const g = this.g, u = this.use('film'); this.bind(4, src.tex, u.uA); this.bind(5, (B || src).tex, u.uB); this.bind(6, this.crease || (this.crease = this.makeCrease()), u.uCrease); g.uniform1f(u.uTwo, B ? (F.back ? 2 : 1) : 0);
    g.uniform4f(u.uF, F.x, F.y, F.hw, F.hh); g.uniform4f(u.uF2, 0, F.on ?? 1, Math.cos(F.r), Math.sin(F.r)); g.uniform4f(u.uG, F.flex ?? .4, F.phase || 0, F.gloss ?? 1, F.H ?? 12); this.full(); this.free(src); return dst;
  }
  last(t, o = {}) { this.flush(); this.begin(null); const g = this.g, u = this.use('last'); this.bind(4, t.tex, u.uA); g.uniform4f(u.uL, o.lx ?? .36, o.ly ?? .68, o.vig ?? .17, o.gain ?? 1); g.uniform2f(u.uSh, (o.sx || 0) / 1280, (o.sy || 0) / 720); this.full(); }
  /** a sheet w x h around x,y carrying part uv of a picture, crumpled by u (0 flat .. 1 ball) */
  crumple(pic, o) {
    this.flush(); const g = this.g; if (!this.ballMesh) this.ballMesh = this.makeBall(); const M = this.ballMesh, u = this.use('ball'), uv = o.uv || [0, 0, 1, 1], rt = pic.rt; this.bind(3, rt ? pic.tex : pic, u.uPic);
    g.uniform2f(u.uPos, o.x, o.y); g.uniform2f(u.uHalf, o.w / 2, o.h / 2); g.uniform4f(u.uQ, o.r || 0, o.ry || 0, o.s ?? 1, 0); g.uniform1f(u.uU, o.u); const c = o.back || COL.milk; g.uniform4f(u.uBack, c[0], c[1], c[2], 1); const bs = o.base || COL.milk; g.uniform4f(u.uBase, bs[0], bs[1], bs[2], 1); if (rt) g.uniform4f(u.uUV, uv[0], 1 - uv[1], uv[2], 1 - uv[3]); else g.uniform4f(u.uUV, ...uv);
    g.enable(g.DEPTH_TEST); g.clearDepth(1); g.clear(g.DEPTH_BUFFER_BIT); g.bindVertexArray(M.vao); g.drawElements(g.TRIANGLES, M.n, g.UNSIGNED_SHORT, 0); g.disable(g.DEPTH_TEST); this.calls++;
  }
  makeBall() {
    const g = this.g, nx = 64, ny = 36, r = seeded(9), as = 9 / 16, V = [], f = 12; const pl = [];
    for (let k = 0; k < 34; k++) { const z = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - z * z * .8), rad = k < 5 ? .55 : k < 14 ? .34 : .2; pl.push([q * Math.cos(a), q * Math.sin(a), z * .9, (r() - .3) * rad]); }
    const fold = (p, from, to, am) => { for (let k = from; k < to; k++) { const [a, b, c, e] = pl[k], l = Math.hypot(a, b, c), d = (p[0] * a + p[1] * b + p[2] * c) / l - e; if (d > 0) { const m = 2 * d * am / l; p[0] -= a * m; p[1] -= b * m; p[2] -= c * m; } } return p; };
    const jit = seeded(4), q = [], mean = [0, 0, 0]; let far = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const e = i === 0 || j === 0 || i === nx || j === ny, x = (i + (e ? 0 : (jit() - .5) * .9)) / nx * 2 - 1, y = ((j + (e ? 0 : (jit() - .5) * .9)) / ny * 2 - 1) * as, p3 = fold([x, y, 0], 0, 34, .93); q.push([x, y, p3]); p3.forEach((v, k) => { mean[k] += v; }); }
    const wave = (x, y, s) => { let h = 0; for (let k = 0; k < 6; k++) { const [a, b, , e] = pl[(k * 5 + s) % 34], t = (x * a + y * b) * (1.6 + k * .7) + e * 9; h += (Math.abs((t % 1 + 1) % 1 - .5) * 2 - .5) * (.34 - k * .035); } return h; };
    for (const o of q) { o[2] = o[2].map((v, k) => v - mean[k] / q.length); far = Math.max(far, Math.hypot(...o[2])); }
    for (const [x, y, c] of q) { const l = Math.hypot(...c) || 1e-3, h = wave(x, y, 0), h2 = wave(y, -x, 7), a = x * 2.75 + h * .5, b = y / as * 1.35 + h2 * .4, R = .34 * (.80 + .22 * h + .16 * h2); // wrapped round a rough ball, pulled about by the folds
      const S = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)].map((v, k) => v * .82 + c[k] / l * .30), sl = Math.hypot(...S) || 1, p3 = S.map(v => v / sl * R), p1 = [x * .94 + h2 * .02, y * .94 + h * .02, h * .085], p2 = [x * .40 + p3[0] * .62 + h2 * .07, y * .44 + p3[1] * .62 + h * .07, h * .22 + p3[2] * .5]; V.push(x, y, ...p1, ...p2, ...p3); }
    const I = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if ((i * 7 + j * 3) % 2) I.push(a, b, c, b, d, c); else I.push(a, b, d, a, d, c); }
    const vao = g.createVertexArray(); g.bindVertexArray(vao); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(V), g.STATIC_DRAW); [[0, 2, 0], [1, 3, 8], [2, 3, 20], [3, 3, 32]].forEach(([l, n, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, 44, o); });
    const ib = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), g.STATIC_DRAW); g.bindVertexArray(null); return { vao, n: I.length };
  }
}
