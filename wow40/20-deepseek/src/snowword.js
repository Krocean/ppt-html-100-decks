// The quotation on which the marine snow settles. r: letters, g: snow (255 at the edge it lies on, 0 at the top of the pile)
import { seeded } from './stage.js';
import { COMMON } from './glsl.js';
export function paintSnow(g, c, K, H = 13) {
  const w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), px = new Uint32Array(im.data.buffer), R = seeded(4), HH = H * K;
  // top edges with free water above: found row by row, then put in the order of the columns
  const up = new Float32Array(w).fill(1e3), fx = [], fy = [], ff = [], col = new Int32Array(w + 1);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if ((px[i] & 255) > 120) { if (up[x] > 7 * K) { fx.push(x); fy.push(y); ff.push(up[x]); col[x + 1]++; } up[x] = 0; } else up[x]++;
  const n = fx.length, X = new Int32Array(n), Y = new Int32Array(n), F = new Float32Array(n), L = new Int32Array(n).fill(-1), N = new Int32Array(n).fill(-1), A = new Int32Array(n), B = new Int32Array(n), E = new Float64Array(n), T = new Float64Array(n);
  for (let x = 0; x < w; x++) col[x + 1] += col[x]; { const at = col.slice(); for (let i = 0; i < n; i++) { const o = at[fx[i]]++; X[o] = fx[i]; Y[o] = fy[i]; F[o] = ff[i]; } }
  // joined into runs along x
  const near = Math.max(2.2, 3 * K); for (let x = 1; x < w; x++) for (let e = col[x]; e < col[x + 1]; e++) for (let p = col[x - 1]; p < col[x]; p++) if (N[p] < 0 && Math.abs(Y[p] - Y[e]) <= near) { N[p] = e; L[e] = p; break; }
  for (let e = 0; e < n; e++) A[e] = L[e] < 0 ? 0 : A[L[e]] + 1; for (let e = n - 1; e >= 0; e--) B[e] = N[e] < 0 ? 0 : B[N[e]] + 1;
  const nz = Array.from({ length: 512 }, () => R()), ns = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return nz[i & 511] * (1 - s) + nz[(i + 1) & 511] * s; };
  for (let e = 0; e < n; e++) { const len = A[e] + B[e] + 1; if (len < 3 * K) continue; const xx = (A[e] - B[e]) / len, sl = L[e] >= 0 && N[e] >= 0 ? Math.abs(Y[N[e]] - Y[L[e]]) / 2 : 0, t = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(xx), 2.6)), .55) * (1 - Math.min(.7, sl * .35)); E[e] = Math.min(Math.min(HH, len * .42) * t * (.80 + .32 * ns(X[e] / (13 * K) + Y[e])), F[e] * .7); T[e] = Y[e] - E[e]; }
  const mid = []; for (let e = 0; e < n; e++) if (L[e] >= 0 && N[e] >= 0 && E[e] > 0 && E[L[e]] > 0 && E[N[e]] > 0) mid.push(e);
  for (let k = 0; k < 14 * K; k++) for (let i = 0; i < mid.length; i++) { const e = mid[i]; T[e] = T[e] * .4 + (T[L[e]] + T[N[e]]) * .3; }
  // red: the letters, green: the snow, no blue
  for (let i = 0; i < px.length; i++) px[i] = px[i] & 255 | 0xff000000;
  const o = 2.2 * K, out = []; for (let e = 0; e < n; e++) if (E[e] > 0) { const ye = Y[e], hh = Math.max(1, ye - T[e]); for (let y = Math.max(0, Math.floor(ye - hh)); y < ye + o && y < h; y++) { const v = Math.round((.12 + .88 * (y >= ye ? 1 : 1 - (ye - y) / (hh + 1))) * 255), i = y * w + X[e]; if (v > (px[i] >> 8 & 255)) px[i] = px[i] & 255 | v << 8 | 0xff000000; } out.push([X[e] / K, T[e] / K, E[e] / K]); }
  g.putImageData(im, 0, 0); return out;
}
export const SNOW_FRAG = `uniform sampler2D t;uniform float uU,uT,uGain;uniform vec4 uBox,uHand,uTr[24];uniform vec3 uLampPx;varying vec2 v,vP;
void main(){ vec4 a=texture2D(t,v); vec2 e=1./uBox.zw; float r=length(vP-uLampPx.xy); float L=uLampPx.z/(1.+r*r*.0000105);
  float hand=.8*exp(-dot(vP-uHand.xy,vP-uHand.xy)/2600.)*uHand.z; for(int i=0;i<24;i++){ vec4 q=uTr[i]; if(q.z<4.8){ vec2 e=vP-q.xy; hand=max(hand,exp(-dot(e,e)/4600.)*(1.-smoothstep(1.7,4.8,q.z+.8*vn(vP*.05)))*smoothstep(0.,.12,q.z)); } } hand=min(1.,hand*1.35); float lev=clamp(uU*1.5-.35-.15*vn(vP*.02),0.,1.)*(1.-.95*hand);
  float th=1.02-lev*.92; float s=smoothstep(th-.03,th+.03,a.g)*step(.004,a.g); 
  float up=texture2D(t,v+vec2(0.,3.)*e).g,dn=texture2D(t,v+vec2(uLampPx.x>vP.x?4.:-4.,2.)*e).g; float rim=clamp((a.g-dn)*2.2+.25,0.,1.);
  float m=a.r; float mr=texture2D(t,v+normalize(uLampPx.xy-vP)*vec2(1.,-1.)*2.2*e).r; float edge=clamp(m-mr,0.,1.);
  float gr=.88+.24*vn(vP*.9); float show=smoothstep(0.,.5,uU-.25*vn(vP*.012+3.));
  vec3 ink=vec3(.27,.46,.58)*(.66+.34*fbm(vP*.03))+vec3(.55,.35,.17)*L*1.05; ink+=vec3(.95,.66,.36)*edge*L*.8; 
  vec3 sn=(vec3(.66,.86,.96)*(.55+.45*rim)+vec3(.62,.36,.14)*L*(.35+.9*rim))*gr; float sp=step(.985,h21(floor(vP*1.2)+7.))*(.5+.5*sin(uT*1.7+vP.x)); sn+=sp*vec3(.5,.45,.35);
  float mm=m*show; vec3 c=ink*mm; float al=mm*.96; c=mix(c,sn,s*show); al=max(al,s*show); gl_FragColor=vec4(c*uGain,al*uGain); }`;

// what the hand sweeps off the letters: 24 places on its way, 60 grains from each; where a grain is follows from the age of its place alone
export const FLY_VERT = COMMON + `attribute vec4 aR;uniform vec4 uTr[24];uniform float uPx1;varying vec3 vC;void main(){ int i=int(position.x+.5); vec4 q=uTr[i]; float a=q.z,L=1.6+1.9*aR.w; vec2 p=q.xy+(aR.xy-.5)*vec2(92.,84.); float e=1.-exp(-a*1.9);
  p+=vec2((aR.x-.5)*230.+60.*(aR.z-.4),-24.-130.*(1.-aR.y)*(.3+aR.w))*e+vec2(sin(a*2.3+aR.z*40.)*16.*a,26.*a*a); float k=q.w*smoothstep(0.,.08,a)*smoothstep(L,L*.35,a); vC=mix(vec3(.62,.86,1.),vec3(1.,.80,.52),aR.z*aR.z)*k*(.5+.7*aR.y); gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.); gl_PointSize=(3.+7.*aR.w*aR.w)*uPx1; if(k<=.003)gl_Position=vec4(2.,2.,2.,1.); }`;
export const FLY_FRAG = `varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC*(1.-r),1.);}`;
