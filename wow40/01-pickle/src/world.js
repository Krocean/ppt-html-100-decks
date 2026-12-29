/* the jar and what is in it. All materials share the uniforms in U. */
import * as THREE from 'three';
import { COMMON, LIGHT, TUBE } from './glsl.js';
import { noiseTex, skinTex, sliceTex, SLICE } from './bake.js';
export { SLICE };
import { seeded, mix, clamp } from './stage.js';
export const lin = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
export const C = { brine: lin('#C7E05A'), dill: lin('#1F4A1D'), milk: lin('#FBF6E3'), red: lin('#E63E27'), mustard: lin('#E3A421') };
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), u = value => ({ value });
export const U = {
  uCam: u(v3()), uSun: u(v3(-.52, .72, .46).normalize()), uSunC: u(v3(2.5, 2.35, 1.9)), uBgA: u(C.brine.clone()), uBgB: u(C.brine.clone().multiplyScalar(.8)),
  uTopC: u(v3(.74, .95, .2)), uDeepC: u(v3(.05, .19, .02)), uTime: u(0), uWl: u(8), uDens: u(1), uEnvK: u(1), uShaft: u(0), uJarOn: u(1), uSea: u(0), uTilt: u(new THREE.Vector2()), uR: u(3), tNoise: u(null), tSkin: u(null), tSlice: u(null)
};
export const mat = (vs, fs, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...uniforms }, vertexShader: COMMON + vs, fragmentShader: COMMON + LIGHT + fs, ...o });

/* ---------- curves (11 points) ---------- */
export const CURVE = {
  phone: [[-1.62, -.98, .60], [-1.68, -.62, .62], [-1.64, -.18, .57], [-1.30, .20, .46], [-.72, .38, .395], [0, .44, .375], [.72, .38, .395], [1.30, .20, .46], [1.64, -.18, .57], [1.68, -.62, .62], [1.62, -.98, .60]],
  whale: [[-2.75, -.16, .24], [-2.60, -.08, .46], [-2.1, .02, .64], [-1.45, .06, .72], [-.75, .06, .68], [.0, .06, .55], [.75, .06, .39], [1.45, .05, .25], [2.05, .05, .145], [2.55, .08, .09], [2.9, .12, .05]],
  beam: [[-2.6, 0, .30], [-2.1, .03, .36], [-1.6, .05, .39], [-1.05, .07, .41], [-.5, .08, .42], [0, .08, .43], [.5, .08, .42], [1.05, .07, .41], [1.6, .05, .39], [2.1, .03, .36], [2.6, 0, .30]]
};
export const mixCurve = (a, b, k, z = 0) => a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k), mix(p[2], b[i][2], k)]);
export function setCurve(arr, c) { // arr: 13 Vector4
  for (let i = 0; i < 11; i++) arr[i + 1].set(c[i][0], c[i][1], c[i][3] || 0, c[i][2]);
  const g = (o, a, b) => { o.copy(a).multiplyScalar(2).sub(b); o.w = a.w; }; g(arr[0], arr[1], arr[2]); g(arr[12], arr[11], arr[10]);
}
const pts = () => Array.from({ length: 13 }, () => new THREE.Vector4());

/* ---------- the pickle ---------- */
function tubeGeo(nu, nv) {
  const rows = []; const row = (s, q, cap) => { rows.push([s, q, cap]); };
  [0, .3, .62, .85].forEach(q => row(0, q, -1)); row(0, .96, -1); for (let i = 0; i <= nv; i++) row(i / nv, 1, 0); row(1, .96, 1);[.85, .62, .3, 0].forEach(q => row(1, q, 1));
  const n = rows.length * (nu + 1), a = new Float32Array(n * 4), idx = new (n > 65535 ? Uint32Array : Uint16Array)((rows.length - 1) * nu * 6); let o = 0, p = 0;
  for (const [s, q, c] of rows) for (let j = 0; j <= nu; j++, o += 4) { a[o] = s; a[o + 1] = j / nu; a[o + 2] = q; a[o + 3] = c; } o = 0;
  for (let i = 0; i < rows.length - 1; i++, p++) for (let j = 0; j < nu; j++, p++, o += 6) { idx[o] = p; idx[o + 1] = idx[o + 3] = p + 1; idx[o + 2] = idx[o + 5] = p + nu + 1; idx[o + 4] = p + nu + 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aT', new THREE.BufferAttribute(a, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(v3(), 1e4); return g;
}
const PICKLE_VS = TUBE + `
uniform float uWart; uniform sampler2D tSkin; attribute vec4 aT; 
#ifdef USE_INSTANCING
attribute float aSeed;
#else
uniform float uSeed;
#endif
varying vec3 vW, vN, vTa, vBi; varying vec4 vT; varying float vSeed; varying float vIn;
vec4 at(float s, float sd){ vec4 p=cr(s); p.y+=uSwim.x*s*s*sin(uTime*uSwim.y-s*uSwim.z+sd*6.3); return p; }
void main(){
#ifdef USE_INSTANCING
  float sd=aSeed; mat4 M=modelMatrix*instanceMatrix;
#else
  float sd=uSeed; mat4 M=modelMatrix;
#endif
  vSeed=sd; vT=aT; float s=aT.x; vec4 p=at(s,sd), p1=at(min(s+.012,1.),sd), p0=at(max(s-.012,0.),sd);
  vec3 T=normalize(p1.xyz-p0.xyz), B=vec3(0,0,1), N=normalize(cross(B,T)); B=cross(T,N);
  float a=aT.y*6.2831853, r=p.w; float e=min(s,1.-s); r*=1.-.13*pow(clamp(1.-e/.03,0.,1.),2.);
  vec3 o=cos(a)*N+sin(a)*B;
  float h=textureLod(tSkin,vec2(aT.y,s*2.+sd*3.7),1.).b;
  r+=(aT.w==0.?(h-.32)*uWart*smoothstep(0.,.03,e):0.);
  r*=1.+.03*sin(a*3.+sd*9.+s*5.);
  vec3 q=p.xyz+o*r*aT.z; if(aT.w!=0.) q+=T*aT.w*(.045*(1.-aT.z*aT.z)+(aT.z<.98?.03:0.));
  vec3 n=aT.w==0.?o:T*aT.w; if(aT.w==0.) n=normalize(o-T*((p1.w-p0.w)/max(length(p1.xyz-p0.xyz),1e-4))); if(aT.w!=0.&&aT.z>.9) n=normalize(n+o*.8);
  mat3 m=mat3(M); vN=normalize(m*n); vTa=normalize(m*T); vBi=normalize(m*cross(T,o));
  vIn=dot(o,normalize(vec3(0.,-1.,0.)))*smoothstep(1.7,.3,abs(p.x));
  vec4 w=M*vec4(q,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;
const PICKLE_FS = `
uniform sampler2D tSkin, tSlice; uniform float uDark, uAge, uTalk, uMelt; uniform vec3 uSock[6];
varying vec3 vW, vN, vTa, vBi; varying vec4 vT; varying float vSeed; varying float vIn;
void main(){
  vec3 n=normalize(vN), alb, sss; float ao=1., ro=.04, coat=1., rim=0.;
  if(uMelt>=0.&&vT.w>-.5) discard;   /* the slice is all that is left: it fills the picture and then melts */
  if(vT.w==0.){
    vec4 k=texture2D(tSkin,vec2(vT.y,vT.x*2.+vSeed*3.7)); vec2 b=(k.rg-.5)*2.; n=normalize(n+vBi*b.x*.85+vTa*b.y*.85);
    float f=texture2D(tNoise,vec2(vT.y*5.,vT.x*11.)).b-.5; n=normalize(n+(vBi*f+vTa*(texture2D(tNoise,vec2(vT.y*5.+.4,vT.x*11.)).b-.5))*.16);
    float t=clamp(k.a+(vSeed-.5)*.18+uAge,0.,1.);
    alb=mix(vec3(.022,.075,.006),vec3(.10,.21,.014),smoothstep(.05,.42,t)); alb=mix(alb,vec3(.34,.46,.045),smoothstep(.42,.80,t)); alb=mix(alb,vec3(.66,.72,.20),smoothstep(.80,1.,t));
    alb*=.86+.5*f; float end=smoothstep(.06,.0,min(vT.x,1.-vT.x)); alb=mix(alb,vec3(.40,.50,.09),end*.55);
    ao=mix(.55,1.,smoothstep(.08,.42,k.b)); sss=vec3(.20,.36,.02); ro=.03+.10*texture2D(tNoise,vec2(vT.y*2.,vT.x*4.)).r;
  } else {
    float a=vT.y*6.2831853; vec2 q=vec2(cos(a),sin(a))*vT.z*.5; if(uTalk>.001&&vT.w>.5){ float b=smoothstep(.06,.14,length(q))*smoothstep(.36,.26,length(q)); q*=1.-uTalk*b*(.20+.05*sin(uTime*75.+a*9.)); q+=uTalk*b*.010*vec2(sin(uTime*83.+a*3.),cos(uTime*91.+a*3.)); }
    if(uMelt>0.){ float z=texture2D(tNoise,q*.55+.2).r*.75+texture2D(tNoise,q*1.7+.6).r*.25, nr=9., th=mix(-.5,1.05,uMelt); for(int i=0;i<6;i++) nr=min(nr,length(q*2.-uSock[i].xy)); z-=.4*smoothstep(.42,.04,nr); if(z<th) discard; rim=smoothstep(th+.10,th,z); }
    alb=texture2D(tSlice,q+.5).rgb; float e=.004;
    float l=dot(alb,vec3(.4)), lx=dot(texture2D(tSlice,q+.5+vec2(e,0)).rgb,vec3(.4)), ly=dot(texture2D(tSlice,q+.5+vec2(0,e)).rgb,vec3(.4));
    vec3 N0=vBi*-sin(a)+cross(vBi,vTa)*0.; n=normalize(n+(vBi*cos(a)-cross(vTa,vBi)*sin(a))*(ly-l)*1.6); sss=alb*.5; ro=.06; ao=.92; if(uMelt>=0.) for(int i=0;i<6;i++){ float d=length((q*2.-uSock[i].xy)*vec2(1.,1.)); alb=mix(alb,vec3(.13,.19,.025)*(.6+.8*smoothstep(.0,.075,d)),uSock[i].z*smoothstep(.085,.065,d)); } alb=mix(alb,vec3(.95,.85,.12),rim*.8);
  }
  ao*=mix(1.,.62,clamp(vIn,0.,1.));
  vec3 c=lit(alb,n,vW,ao,coat,ro,sss);
  c=mix(c,vec3(.012,.05,.02),uDark);
  gl_FragColor=vec4(brine(c,vW),uMelt>=0.||vW.z>3.1&&uJarOn>.5?3.:1.);   /* alpha 3 = in front of the glass */
}`;
export function makePickle(o = {}) { // single, high detail
  const P = pts(); setCurve(P, CURVE.phone);
  const m = mat(PICKLE_VS, PICKLE_FS, { P: u(P), uSwim: u(new THREE.Vector4(0, 1.6, 4, 0)), uWart: u(o.wart ?? .15), uSeed: u(o.seed ?? .3), uDark: u(0), uAge: u(0), uTalk: u(0), uMelt: u(-1), uSock: u(Array.from({ length: 6 }, () => v3())) });
  const g = new THREE.Mesh(tubeGeo(o.nu || 144, o.nv || 288), m); g.frustumCulled = false; g.P = P; return g;
}
export function makeShoal(n) {
  const P = pts(); setCurve(P, CURVE.phone);
  const m = mat(PICKLE_VS, PICKLE_FS, { P: u(P), uSwim: u(new THREE.Vector4(0, 1.6, 4, 0)), uWart: u(.13), uDark: u(0), uAge: u(0), uTalk: u(0), uMelt: u(-1), uSock: u(Array.from({ length: 6 }, () => v3())) });
  const geo = tubeGeo(40, 96); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => (i * .618 + .13) % 1)), 1));
  const g = new THREE.InstancedMesh(geo, m, n); g.frustumCulled = false; g.P = P; return g;
}

/* ---------- the curled cord: a tendril ---------- */
export function makeCord(turns = 24) {
  const nt = turns * 18, na = 7, a = [], idx = []; for (let i = 0; i <= nt; i++) for (let j = 0; j <= na; j++) a.push(i / nt, j / na);
  for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) { const p = i * (na + 1) + j; idx.push(p, p + na + 1, p + 1, p + 1, p + na + 1, p + na + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a.length / 2 * 3), 3)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(a), 2)); g.setIndex(idx);
  const B = [v3(), v3(), v3(), v3()];
  const m = mat(`attribute vec2 aT; uniform vec3 uB[4]; uniform float uTurns,uCoil,uWire,uGrow; varying vec3 vW,vN; varying vec2 vT;
  void main(){ float t=aT.x*uGrow, k=1.-t; vec3 c=uB[0]*k*k*k+uB[1]*3.*k*k*t+uB[2]*3.*k*t*t+uB[3]*t*t*t; vec3 d=3.*(k*k*(uB[1]-uB[0])+2.*k*t*(uB[2]-uB[1])+t*t*(uB[3]-uB[2]));
  float L=length(d); vec3 T=d/max(L,1e-4), N1=normalize(cross(abs(T.z)>.95?vec3(1,0,0):vec3(0,0,1),T)), N2=cross(T,N1); float f=uTurns*6.2831853*t; float hr=uCoil*smoothstep(0.,.045,t)*smoothstep(1.,.955,t);
  vec3 e=cos(f)*N1+sin(f)*N2; vec3 wt=normalize((-sin(f)*N1+cos(f)*N2)*hr*6.2831853*uTurns+T*L); vec3 e2=normalize(cross(wt,e)); float a=aT.y*6.2831853; vec3 n=cos(a)*e+sin(a)*e2; float wr=uWire*(1.+.18*sin(t*90.));
  vN=n; vT=vec2(t,aT.y); vW=(modelMatrix*vec4(c+e*hr+n*wr,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    `uniform float uCordK; varying vec3 vW,vN; varying vec2 vT; void main(){ vec3 n=normalize(vN); float g=texture2D(tNoise,vec2(vT.x*30.,vT.y)).b; vec3 al=mix(vec3(.10,.24,.015),vec3(.36,.55,.05),g*.8+.1); vec3 c=lit(al,n,vW,.9,.8,.08,vec3(.3,.5,.03)); gl_FragColor=vec4(brine(c,vW),1.);}`,
    { uB: u(B), uTurns: u(turns), uCoil: u(.16), uWire: u(.05), uGrow: u(1), uCordK: u(1) }, { side: THREE.DoubleSide });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.B = B; s.turns = turns;
  s.set = (a, b, c, d, len) => { B[0].copy(a); B[1].copy(b); B[2].copy(c); B[3].copy(d); const L = (a.distanceTo(d) + a.distanceTo(b) + b.distanceTo(c) + c.distanceTo(d)) / 2, w = len / turns, h = Math.sqrt(Math.max(w * w - (L / turns) ** 2, .0009)) / 6.2831853; m.uniforms.uCoil.value = Math.min(h, .3); };
  return s;
}

/* ---------- dill: the kelp of the false sea ---------- */
export function makeDill(list) {
  const r = seeded(11), pos = [], nor = [], idx = []; let n = 0;
  const rib = (p, w0, w1) => { for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], T = b.clone().sub(a).normalize(), S = v3(-T.y, T.x, 0).normalize(), w = mix(w0, w1, i / (p.length - 1)); const l = p[i].clone().addScaledVector(S, w), q = p[i].clone().addScaledVector(S, -w); pos.push(l.x, l.y, l.z, q.x, q.y, q.z); nor.push(-.6, .2, .75, .6, .2, .75); if (i) idx.push(n + i * 2 - 2, n + i * 2 - 1, n + i * 2, n + i * 2 - 1, n + i * 2 + 1, n + i * 2); } n += p.length * 2; };
  const stem = []; for (let i = 0; i <= 14; i++) stem.push(v3(Math.sin(i * .32) * .12, i / 14 * 4.2, 0)); rib(stem, .035, .012);
  for (let i = 2; i < 40; i++) { const f = i / 40, y = f * 4.2, bx = Math.sin(f * 14 * .32) * .12, s = i % 2 ? 1 : -1, L = (.95 - f * .6) * (.7 + r() * .5), br = []; for (let k = 0; k <= 4; k++) { const q = k / 4; br.push(v3(bx + s * L * q, y + L * .55 * q + L * .3 * q * q, (r() - .5) * .3 * q)); } rib(br, .014, .005); for (let k = 1; k <= 6; k++) { const q = k / 6.2, o = v3(bx + s * L * q, y + L * .55 * q + L * .3 * q * q, 0); for (const z of [-1, 1]) { const l = L * .34 * (1.1 - q * .6); rib([o.clone(), o.clone().add(v3(s * l * .5 - z * l * .12, l * (.35 + z * .45), z * .06)), o.clone().add(v3(s * l * .85, l * (.62 + z * .85), z * .1))], .009, .003); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = mat(`varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); float h=position.y/4.2; float ph=instanceMatrix[3].x*3.+instanceMatrix[3].z*2.; w.x+=h*h*(sin(uTime*.7+ph+h*2.)*.35+.1); w.z+=h*h*cos(uTime*.55+ph)*.25; w.xz*=min(1.,2.8/max(length(w.xz),.01)); vN=normalize(mat3(modelMatrix*instanceMatrix)*normal); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    `uniform float uDark; varying vec3 vW,vN; void main(){ vec3 n=normalize(vN); vec3 c=lit(vec3(.05,.14,.012),n,vW,1.,.15,.4,vec3(.25,.5,.03)); c=mix(c,vec3(.02,.075,.02),uDark); gl_FragColor=vec4(brine(c,vW),1.);}`, { uDark: u(0) }, { side: THREE.DoubleSide });
  const g2 = new THREE.InstancedMesh(g, m, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); list.forEach((l, i) => { M.compose(v3(l[0], l[1], l[2]), Q.setFromAxisAngle(v3(0, 1, 0), l[4] || 0), v3(l[3], l[3], l[3])); g2.setMatrixAt(i, M); }); g2.frustumCulled = false; return g2;
}

/* ---------- jar, water, lid ---------- */
export const prof = (p, n = 90) => new THREE.CatmullRomCurve3(p.map(q => v3(q[0], q[1], 0)), false, 'centripetal').getPoints(n).map(q => new THREE.Vector2(Math.max(q.x, 0), q.y));
export const JAR = prof([[0, 0], [2.2, .0], [2.75, .05], [3.05, .3], [3.16, .75], [3.16, 2.5], [3.16, 5], [3.16, 7.4], [3.13, 7.9], [2.98, 8.4], [2.72, 8.85], [2.6, 9.15], [2.58, 9.4], [2.66, 9.5], [2.58, 9.62], [2.58, 9.8], [2.62, 9.98], [2.52, 10.08], [2.42, 9.98], [2.42, 9.6]]);
export const LV = `varying vec3 vW,vN,vO; varying vec2 vU; void main(){ vU=uv; vO=position; mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vec4 w=M*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(M)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export function makeGlass() {
  const g = new THREE.LatheGeometry(JAR, 96);
  const front = new THREE.Mesh(g, mat(LV, `uniform sampler2D tA; uniform vec2 uPx; uniform float uFog; varying vec3 vW,vN,vO; varying vec2 vU;
  void main(){ vec3 n=normalize(vN), rd=normalize(vW-uCam); float bk=dot(n,rd)>0.?1.:0.; if(bk>.5) n=-n; float ndv=clamp(-dot(n,rd),0.,1.);
    vec3 vn=(viewMatrix*vec4(n,0.)).xyz; vec2 uv=gl_FragCoord.xy*uPx; vec4 raw=texture2D(tA,uv); if(raw.a>2.){ gl_FragColor=vec4(raw.rgb,1.); return; } float w=smoothstep(uWl+.05,uWl-.05,vW.y);
    float e=1.-ndv; vec2 off=-vn.xy*(mix(.012,.05,w)*e+ .16*pow(e,4.))*(1.-.92*uFog);   /* uFog = 1: no doubles at the edge, so that seeds can be counted */
    vec3 c=texture2D(tA,uv+off).rgb; 
    vec3 tint=mix(vec3(.80,.93,.74),vec3(.30,.52,.10),w); c*=mix(vec3(1.),tint,smoothstep(.45,1.,e)); c=mix(c,uDeepC*1.4+uBgB*.12,smoothstep(.80,.97,e)*.75); 
    c+=uTopC*.55*smoothstep(.90,.99,e)*smoothstep(1.,.97,e); float rm=smoothstep(9.35,9.45,vW.y); c=mix(c,c*vec3(.30,.55,.12),rm*(.15+.85*smoothstep(.2,.7,e))); c+=rm*vec3(1.,1.,.8)*(.30*pow(max(n.y,0.),6.)+.12*smoothstep(.3,.0,abs(n.y+.2))*e);
    float F=.04+.96*pow(e,5.); c+=envc(reflect(rd,n),.03)*F*(bk>.5?.25:1.)*.9;
    gl_FragColor=vec4(c,1.); }`, { tA: u(null), uPx: u(new THREE.Vector2()), uFog: u(0) }));
  const back = new THREE.Mesh(g, mat(LV, `uniform float uK; varying vec3 vW,vN,vO; varying vec2 vU; void main(){ vec3 n=-normalize(vN), rd=normalize(vW-uCam); float e=1.-clamp(-dot(n,rd),0.,1.); vec3 c=envc(reflect(rd,n),.06)*(.03+.5*pow(e,4.))*.6; float a=smoothstep(.6,1.,e)*.35; gl_FragColor=vec4(c+uBgB*.2*a,a)*uK; }`, { uK: u(1) }, { side: THREE.BackSide, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  return { front, back };
}
export function makeWater() {
  const g = new THREE.CircleGeometry(3.02, 72); g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, mat(`varying vec3 vW; void main(){ vec3 p=position; p.xz*=uR/3.; p.y=uWl+dot(uTilt,p.xz); vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    `uniform vec4 uRip; varying vec3 vW; float hh(vec2 p){ float r=length(p-uRip.xy); return texture2D(tNoise,p*.11+vec2(uTime*.02,uTime*.013)).r*.30+texture2D(tNoise,p*.27-vec2(uTime*.03,.0)).r*.12+uRip.z*sin(r*7.-uTime*9.)*exp(-r*.8)*.12; }
    void main(){ vec2 e=vec2(.05,0.); float h=hh(vW.xz); vec3 n=normalize(vec3((h-hh(vW.xz+e.xy))/e.x*.8-uTilt.x,1.,(h-hh(vW.xz+e.yx))/e.x*.8-uTilt.y)); vec3 rd=normalize(vW-uCam); float up=rd.y<0.?1.:-1.; n*=up; float nv=clamp(-dot(rd,n),0.,1.);
    float F; vec3 c; if(up>0.){ F=.03+.97*pow(1.-nv,5.); c=envc(reflect(rd,n),.05)+uSunC*pow(max(dot(reflect(rd,n),uSun),0.),300.)*4.; float rim=smoothstep(.9,1.,length(vW.xz)/uR); F=mix(F,1.,rim*.4); c=mix(c,uTopC*1.2,rim*.5); }
    else { F=smoothstep(.75,.5,nv); vec3 t=uTopC*(.9+1.6*pow(nv,2.)); c=mix(t*1.25,mix(uTopC,uDeepC,.35),F); c+=vec3(1.,1.,.75)*pow(max(dot(refract(rd,n,1.2),uSun),0.),12.)*1.6; F=1.; c=brine(c*mix(1.,1.7,uShaft),vW-vec3(0.,.02,0.)); F*=mix(1.,smoothstep(13.,3.,length(vW-uCam)),uSea); }
    gl_FragColor=vec4(c*F,F); }`, { uRip: u(new THREE.Vector4(0, 0, 0, 0)) }, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
}
export function makeLid(inst) { // origin: middle of the underside plane of the top; y up
  const p = prof([[0, .62], [.95, .62], [1.05, .60], [1.12, .55], [2.2, .55], [2.32, .58], [2.45, .68], [2.62, .72], [2.76, .66], [2.82, .5], [2.82, .1], [2.82, -.3], [2.86, -.36], [2.80, -.44], [2.74, -.36], [2.74, .3], [2.6, .5], [1.2, .5], [0, .52]], inst ? 34 : 90);
  const g = new THREE.LatheGeometry(p, inst ? 72 : 160), m = mat(LV, `uniform mat4 modelMatrix; uniform sampler2D tLid; uniform float uTxt,uPress; varying vec3 vW,vN,vO; varying vec2 vU;
  void main(){ vec3 n=normalize(vN), rd=normalize(vW-uCam); float in_=0.; if(dot(n,rd)>0.) n=-n; float r=length(vO.xz), a=atan(vO.z,vO.x); in_=step(vO.y,.505)*step(r,2.79);
    vec3 al=mix(vec3(.50,.020,.008),vec3(.72,.70,.55),in_); 
    if(in_<.5&&r>2.78&&vO.y<.5&&vO.y>-.3){ float k=sin(a*72.); vec3 t=normalize(vec3(-vO.z,0.,vO.x)); n=normalize(n+(mat3(modelMatrix)*t)*cos(a*72.)*.75*(.5+.5*k)); al*=.72+.36*k; }
    vec2 q=vO.xz*.17+.5; float f=texture2D(tNoise,vO.xz*.9).b-.5; n=normalize(n+vec3(f,0.,texture2D(tNoise,vO.xz*.9+.3).b-.5)*.03);
    if(uTxt>.0&&in_<.5&&vO.y>.5&&r<2.3){ vec2 t=vec2(vO.x,vO.z)/4.8+.5; float e=.0022; vec4 K=texture2D(tLid,t); float dx=texture2D(tLid,t+vec2(e,0.)).r-texture2D(tLid,t-vec2(e,0.)).r, dz=texture2D(tLid,t+vec2(0.,e)).r-texture2D(tLid,t-vec2(0.,e)).r; mat3 m3=mat3(modelMatrix); n=normalize(n-(m3*vec3(dx,0.,dz))*2.4*uTxt); float ed=smoothstep(.46,.54,K.r); al=mix(al,vec3(.86,.80,.62),ed*uTxt); al*=1.-.45*uTxt*smoothstep(.2,.46,K.r)*smoothstep(.54,.46,K.r); }
    if(in_<.5&&vO.y>.52) al*=1.-.18*smoothstep(1.02,1.1,r)*smoothstep(1.2,1.1,r);
    vec3 c=lit(al,n,vW,1.,in_>.5||r<2.5?.32:.9,.10,al*.2); gl_FragColor=vec4(brine(c,vW),1.); }`, { tLid: u(null), uTxt: u(0), uPress: u(0) }, { side: THREE.DoubleSide });
  const s = inst ? new THREE.InstancedMesh(g, m, inst) : new THREE.Mesh(g, m); s.frustumCulled = false; return s;
}

/* ---------- paper: labels, tags. A grid on a cylinder of radius rad (or flat), that can be peeled ---------- */
export function paper(w, h, rad, tex, o = {}) {
  const g = new THREE.PlaneGeometry(w, h, o.seg || 72, o.segy || 4);
  const m = mat(`uniform float uRad,uPeel,uPr,uTiltK; varying vec3 vW,vN; varying vec2 vU; varying float vB; void main(){ vU=uv; float x=position.x, y=position.y, hw=${(w / 2).toFixed(3)}; float r=uPr; float f=mix(hw+.02,-hw-4.*r-.4,uPeel)+(y/${(h / 2).toFixed(3)})*uTiltK*sin(uPeel*3.1416); float d=x-f, out_=0., th=0.; vB=0.; if(d>0.){ th=d/r; if(th<3.1416){ x=f+r*sin(th); out_=r*(1.-cos(th)); } else { x=f-(d-3.1416*r); out_=2.*r+ (d-3.1416*r)*.12; th=3.1416; } vB=th; }
    vec3 p,n; if(uRad>0.){ float a=x/uRad; vec3 e=vec3(sin(a),0.,cos(a)), t=vec3(cos(a),0.,-sin(a)); p=e*(uRad+out_)+vec3(0,y,0); n=e*cos(th)-t*sin(th); } else { p=vec3(x,y,out_); n=vec3(-sin(th),0.,cos(th)); }
    vec4 q=modelMatrix*vec4(p,1.); vW=q.xyz; vN=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*q; }`,
    `uniform sampler2D tP; uniform float uAl,uSh,uDis; varying vec3 vW,vN; varying vec2 vU; varying float vB; void main(){ vec4 k=texture2D(tP,vU); if(k.a<.5) discard; if(uDis>0.){ vec2 a=min(vU,1.-vU)*vec2(${(w / h).toFixed(3)},1.); float eg=min(a.x,a.y)+(texture2D(tNoise,vU*vec2(${(w / h).toFixed(3)},1.)*.7).r-.5)*.5*uDis+(texture2D(tNoise,vU*vec2(${(w / h).toFixed(3)},1.)*2.7).b-.5)*.10*uDis; if(eg<.10*uDis) discard; k.rgb*=mix(1.,smoothstep(.10*uDis,.10*uDis+.05,eg)*.35+.65,1.); } vec3 n=normalize(vN); vec3 al=k.rgb; if(!gl_FrontFacing){ n=-n; al=vec3(.80,.76,.62)*(.9+.2*texture2D(tNoise,vU*3.).b); } float g=texture2D(tNoise,vU*vec2(5.,2.5)*${o.grain || 1}.).b-.5; al*=1.+g*.10; n=normalize(n+vec3(g,texture2D(tNoise,vU*vec2(5.,2.5)+.3).b-.5,0.)*.10); vec3 c=lit(al,n,vW,1.,${o.coat ?? .25},.35,al*.35); c*=uSh; gl_FragColor=vec4(brine(c,vW),1.); }`,
    { tP: u(tex), uRad: u(rad), uPeel: u(0), uPr: u(o.pr || .32), uTiltK: u(o.tilt || 0), uAl: u(1), uSh: u(1), uDis: u(0) }, { side: THREE.DoubleSide });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; return s;
}
export function print(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textBaseline = 'alphabetic'; draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.c = c; t.g = g; return t; }

/* ---------- fins that turn a cucumber into a whale for one second ---------- */
export function makeFins(n) {
  const pos = [], idx = []; const N = 14; for (let i = 0; i <= N; i++) { const f = i / N, w = .30 * Math.pow(Math.sin(Math.PI * Math.pow(f * .97 + .03, .55)), .8), sw = .55 * f * f; pos.push(sw - w * .5, f, 0, sw + w * .5, f, 0); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = mat(`varying vec3 vW; void main(){ vec3 p=position; p.z+=p.y*p.y*.25*sin(uTime*1.9+instanceMatrix[3].x*.3); vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `varying vec3 vW; void main(){ gl_FragColor=vec4(brine(vec3(.008,.035,.012),vW),1.); }`, {}, { side: THREE.DoubleSide });
  const s = new THREE.InstancedMesh(g, m, n); s.frustumCulled = false; return s;
}

/* ---------- mustard seeds and bubbles ---------- */
export function makeSeeds(list) { // list: [x,y,z,r,order,parent]. A seed that is not shown yet waits inside its parent and splits off it
  const g = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), mat(`attribute float aK; attribute vec3 aH; varying vec3 vW,vN,vP; varying float vK,vRaw; uniform float uShow,uLift,uOv; uniform vec4 uO[6]; uniform vec2 uE[6]; void main(){ vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float r=length(instanceMatrix[0].xyz); float ph=aK*17.; float on=clamp(uShow-aK,0.,1.); on=on*on*(3.-2.*on); c=mix(aH,c,on); on*=1.+.35*sin(on*3.1416); c+=vec3(sin(uTime*.5+ph),sin(uTime*.37+ph*2.),cos(uTime*.43+ph))*.05; c.y+=uLift*(.7+.6*fract(ph*.31)); vRaw=0.;
    if(uOv>.5&&aK<5.5){ int i=int(aK+.5); c=mix(uO[i].xyz,c,uE[i].x); r=mix(uO[i].w,r,uE[i].x); on=1.; vRaw=uE[i].y; }
    vP=position; vN=normal; vK=aK; vec3 w=c+position*r*on; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    `varying vec3 vW,vN,vP; varying float vK,vRaw; void main(){ vec3 n=normalize(vN); vec2 q=vec2(atan(vP.z,vP.x)*.3,vP.y*.5)+vK; float f=texture2D(tNoise,q*2.).b; n=normalize(n+(vec3(f,texture2D(tNoise,q*2.+.3).b,texture2D(tNoise,q*2.+.6).b)-.5)*.35); vec3 al=mix(vec3(.62,.27,.008),vec3(.92,.50,.03),f); al=mix(al,vec3(.80,.80,.42),vRaw); vec3 c=lit(al,n,vW,.95,.7,.12,vec3(.7,.35,.01)); gl_FragColor=vec4(brine(c,vW),vW.z>3.1?3.:1.);}`, { uShow: u(999), uLift: u(0), uOv: u(0), uO: u(Array.from({ length: 6 }, () => new THREE.Vector4())), uE: u(Array.from({ length: 6 }, () => new THREE.Vector2())) }), list.length);
  const M = new THREE.Matrix4(); list.forEach((l, i) => { M.makeScale(l[3], l[3], l[3]); M.setPosition(l[0], l[1], l[2]); g.setMatrixAt(i, M); }); g.geometry.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(list.map((l, i) => l[4] ?? i)), 1)); g.geometry.setAttribute('aH', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => { const p = l[5] === undefined ? l : list[l[5]]; return [p[0], p[1], p[2]]; })), 3)); g.frustumCulled = false; return g;
}
export function makeBubbles(n, sd = 3) {
  const r = seeded(sd), a = []; for (let i = 0; i < n; i++) { const q = Math.sqrt(r()) * 2.7, t = r() * 6.283; a.push(Math.cos(t) * q, r(), Math.sin(t) * q, .25 + Math.pow(r(), 3)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(a), 4));
  const p = new THREE.Points(g, mat(`attribute vec4 aB; uniform float uSize,uSpd,uPxH,uFocal; varying vec3 vW; varying float vA; void main(){ float t=fract(aB.y+uTime*uSpd*(.4+aB.w)); vec3 w=vec3(aB.x+sin(uTime*1.3+aB.y*40.)*.06,.3+t*(uWl-.35),aB.z+cos(uTime*1.1+aB.y*30.)*.06); vW=w; vec4 v=viewMatrix*vec4(w,1.); vA=smoothstep(0.,.05,t)*smoothstep(1.,.97,t)*smoothstep(.25,.8,-v.z); gl_Position=projectionMatrix*v; gl_PointSize=clamp(uSize*aB.w*uPxH*uFocal/max(-v.z,.2),1.,90.); }`,
    `varying vec3 vW; varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float z=sqrt(1.-d); vec3 c=uTopC*(pow(1.-z,2.)*.9)+vec3(1.,1.,.85)*(smoothstep(.12,.0,length(q-vec2(-.35,-.4)))*1.6+.35*smoothstep(.5,.0,length(q-vec2(.3,.45)))); vec3 rd=vW-uCam; float f=exp(-length(rd)*.2*uDens); gl_FragColor=vec4(c*vA*f,1.); }`, { uSize: u(.07), uSpd: u(.05), uPxH: u(720), uFocal: u(2) }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.frustumCulled = false; return p;
}

/* ---------- brine in the air: drops thrown out by the burst, then a slow drip ---------- */
export function makeDrops(n) {
  const r = seeded(77), a = [], b = []; for (let i = 0; i < n; i++) { const t = r() * 6.283, q = .3 + r() * 1.7; a.push(Math.cos(t) * q * 1.1, 6.2 + r() * 6.5, Math.sin(t) * q * 1.1, .035 + Math.pow(r(), 3.2) * .19); b.push(r(), r(), r(), i); }
  const g = new THREE.InstancedBufferGeometry(), ic = new THREE.IcosahedronGeometry(1, 4); g.index = ic.index; g.setAttribute('position', ic.attributes.position); g.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = n;
  const m = mat(`attribute vec4 aV,aR; uniform float uK; uniform vec3 uFrom[2]; varying vec3 vW,vN; void main(){ float sz=aV.w; vec3 p, v; float ph=aR.x*6.28;
    if(aR.w<26.){ float k=uK*(.9+.2*aR.y); v=vec3(aV.x,aV.y-9.8*k,aV.z); p=vec3(aV.x*.5,9.6,aV.z*.5)+vec3(aV.x,aV.y,aV.z)*k-vec3(0.,4.9*k*k,0.); if(uK<=0.||p.y<8.) sz=0.; }
    else { float T=1.7+aR.z*1.2, f=fract(uTime/T+aR.y), k=max(f-.45,0.)*T; int w=aR.w<30.?0:1; p=uFrom[w]+vec3((aR.x-.5)*.55,-.02-4.9*k*k,(aR.z-.5)*.35); v=vec3(0.,-9.8*k,0.); sz=(.045+.05*aR.x)*smoothstep(0.,.42,f)*step(8.05,p.y)*step(4.,uK); }
    float sp=length(v), st=1.+min(sp*.07,.9); vec3 d=sp>.01?v/sp:vec3(0,1,0); vec3 q=position*(1.+.16*sin(position.y*3.+uTime*9.+ph)+.1*sin(position.x*4.-uTime*7.+ph)); float al=dot(q,d); vec3 o=q-d*al; q=o/sqrt(st)+d*al*st; vN=normalize(o*sqrt(st)+d*al/st); vW=p+q*sz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    `uniform sampler2D tA; uniform vec2 uPx; varying vec3 vW,vN; void main(){ vec3 n=normalize(vN), rd=normalize(vW-uCam); float ndv=clamp(-dot(n,rd),0.,1.), e=1.-ndv; vec3 vn=(viewMatrix*vec4(n,0.)).xyz; vec3 c=texture2D(tA,gl_FragCoord.xy*uPx-vn.xy*.07*(.3+e)).rgb; c*=mix(vec3(.80,.92,.35),vec3(.20,.42,.05),pow(e,1.5)); c+=uTopC*.9*pow(max(-dot(n,uSun),0.),1.5)*(1.-pow(e,3.)); c+=envc(reflect(rd,n),.02)*(.05+.95*pow(e,5.)); c+=uSunC*pow(max(dot(n,normalize(uSun-rd)),0.),300.)*2.; gl_FragColor=vec4(c,1.); }`,
    { tA: u(null), uPx: u(new THREE.Vector2()), uK: u(0), uFrom: u([v3(), v3()]) });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; return s;
}

/* ---------- behind everything: the room, seen through the jar ---------- */
export function makeBackdrop() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = mat(`varying vec2 vQ; void main(){ vQ=position.xy; gl_Position=vec4(position.xy,1.,1.); }`,
    `uniform mat4 uIVP; uniform float uFloor,uGlow,uGobo; uniform vec2 uGoboP; uniform float uWall,uInk,uSpec,uShadow; uniform sampler2D tWall; uniform vec4 uSh0; uniform vec2 uShR;
    float sdSeg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); } varying vec2 vQ;
    vec3 room(vec3 ro, vec3 rd){ float h=rd.y; if(uSea>.99) return vec3(0.); vec3 c=mix(uBgB,uBgA,smoothstep(-.35,.5,h)); float s=max(dot(rd,normalize(vec3(-.45,.25,-.85))),0.); c+=uBgA*.35*pow(s,4.)*uGlow;
      if(uGobo>.01&&rd.z<-.2){ vec2 q=vec2(rd.x-ro.x*.006,rd.y)/-rd.z-uGoboP; q.x-=q.y*.42; float bl=.035+.02*q.y; vec2 a=abs(q); float win=smoothstep(.40+bl,.40-bl,a.x)*smoothstep(.33+bl,.33-bl,a.y)*(1.-.9*smoothstep(.022+bl*.5,.0,abs(q.x)))*(1.-.9*smoothstep(.020+bl*.5,.0,abs(q.y-.02))); vec2 l=q*vec2(1.6,1.6)+vec2(sin(uTime*.35)*.02,0.); float lf=smoothstep(.50,.66,texture2D(tNoise,vec2(l.x*.55+l.y*.25,l.y*.20+.1)).r+.25*texture2D(tNoise,l*.9).r-.12); c*=1.-.13*uGobo; c+=uBgA*vec3(1.,.93,.75)*win*(1.-.75*lf)*.55*uGobo; }
      if(uWall>0.&&rd.z<0.){ vec3 p=ro+rd*((-5.-ro.z)/rd.z); float g=texture2D(tNoise,p.xy*.21).b-.5; c*=1.+g*.05*uWall; vec2 w=(p.xy-vec2(0.,18.))/vec2(16.,9.)+.5; if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){ float d=texture2D(tWall,vec2(w.x,1.-w.y)).r; float th=.5+(1.-uInk)*(.55+.5*(texture2D(tNoise,p.xy*.35).r-.5)); c=mix(c,vec3(.022,.085,.018),smoothstep(th-.035,th+.035,d+g*.04)*step(.001,uInk)*.96); }
        if(uShadow>0.){ vec2 q=p.xy-uSh0.xy; float cs=cos(uSh0.w), sn=sin(uSh0.w); q=mat2(cs,-sn,sn,cs)*q/uSh0.z; float bl=.09; vec2 a=vec2(abs(q.x),q.y);
          float r1=abs(length(a-vec2(1.62,0.))-.86)-.075; float br=max(abs(length(q-vec2(0.,-.62))-1.02)-.07,-(q.y-.12)); float t1=sdSeg(a,vec2(2.46,.22),vec2(3.3,.55))-.07, t2=sdSeg(a,vec2(3.3,.55),vec2(3.75,.35))-.07; float g1=min(min(r1,br),min(t1,t2)); float lens=length(a-vec2(1.62,0.))-.8;
          float h1=min(length(a-vec2(1.62,-.1))-.66, sdSeg(a,vec2(1.55,.35),vec2(.9,.72))-.42); h1=min(h1,sdSeg(a,vec2(.9,.72),vec2(0.,.8))-.38);
          float sg=smoothstep(bl,-bl,g1)+.22*smoothstep(bl,-bl,lens), sh=smoothstep(bl,-bl,h1); float k=mix(min(sg,1.),sh,uSpec); c*=mix(vec3(1.),vec3(.34,.27,.22),k*uShadow); } }
      if(uFloor>.5&&rd.y<0.){ float t=-ro.y/rd.y; vec3 p=ro+rd*t; float d=length(p.xz); vec3 f=mix(uBgB*1.02,uBgA,.25); vec2 q=p.xz-vec2(2.6,-2.3); float ca=exp(-dot(q*vec2(.30,.24),q*vec2(.30,.24))); float w=texture2D(tNoise,p.xz*.09+uTime*.004).g; f=mix(f,f*vec3(.42,.55,.25),smoothstep(3.9,2.8,length(p.xz-vec2(.35,-.3)))*.95); f+=vec3(.9,1.05,.18)*ca*(.12+w*.9)*.55*uJarOn; c=mix(c,f,exp(-t*.012)*smoothstep(0.,-.09,rd.y)); }
      return c; }
    void main(){ vec4 a=uIVP*vec4(vQ,1.,1.); vec3 rd=normalize(a.xyz/a.w-uCam), ro=uCam; vec2 s=seg(ro,rd,1e3); float L=s.y-s.x; vec3 c=room(ro,rd);
      if(L>0.){ vec3 T=absorb(L); L=min(L,7.); vec3 i=inscat(ro,rd,s); float sh=0.; if(uShaft>.01){ vec3 r=normalize(cross(uSun,vec3(0,0,1))), v=cross(r,uSun); for(int k=0;k<5;k++){ vec3 p=ro+rd*(s.x+L*(float(k)+.5)/5.); vec2 q=vec2(dot(p,r),dot(p,v))*.11; float n=texture2D(tNoise,q+vec2(uTime*.006,0.)).r*.6+texture2D(tNoise,q*2.7+vec2(-uTime*.011,.4)).r*.4; sh+=pow(smoothstep(.40,.72,n),1.4)*exp(-float(k)*.18)*smoothstep(-.5,uWl,p.y); } i+=mix(uTopC,vec3(.9,1.,.5),.35)*sh*.55*uShaft; }
        c=c*T*(1.-uSea)+i*(1.-exp(-L*.28*uDens)); }
      gl_FragColor=vec4(c,1.); }`, { uIVP: u(new THREE.Matrix4()), uFloor: u(1), uGlow: u(1), uGobo: u(0), uGoboP: u(new THREE.Vector2()), uWall: u(0), uInk: u(0), uSpec: u(0), uShadow: u(0), tWall: u(null), uSh0: u(new THREE.Vector4(0, 18, 1, 0)), uShR: u(new THREE.Vector2()) }, { depthTest: false, depthWrite: false });
  const s = new THREE.Mesh(g, m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
export function initTextures(skin) { U.tNoise.value = noiseTex(); if (skin) { U.tSkin.value = skinTex(); U.tSlice.value = sliceTex(); } }

export function solid(col, o = {}) { return mat(LV, `uniform vec3 uCol; uniform float uRo,uCo,uSs; varying vec3 vW,vN,vO; varying vec2 vU; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 al=uCol; ${o.fs || ''} vec3 c=lit(al,n,vW,1.,uCo,uRo,al*uSs); gl_FragColor=vec4(brine(c,vW),1.); }`, { uCol: u(col.clone()), uRo: u(o.ro ?? .08), uCo: u(o.coat ?? 1), uSs: u(o.sss ?? .3), ...(o.u || {}) }, { side: THREE.DoubleSide }); }
