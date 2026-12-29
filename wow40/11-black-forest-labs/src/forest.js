// forest.js : the first scene. Sixty-metre trunks; the sentence is cut through all of them by projection from ONE place to stand.
import * as THREE from 'three';
import { seeded, clamp, mix, W, H } from './stage.js';
import { mat, U, V3, screenMesh } from './gfx.js';
import { sdf } from './fx.js';

const F = 891; // px per unit slope of the sweet camera (fov 44)
export const EYE = V3(0, 2.2, 0), AIM = V3(0, 11.7, -60);

export const FOG = /* glsl */`
uniform float uClear,uOpen,uDimS; uniform vec3 uSunW;
float fogAmt(vec3 w){ float d=distance(w,uCam); float n=texture(uNoise,w.xz*.011+vec2(uT*.006,uT*.002)).b; float low=exp(-max(w.y,0.)/3.4)*smoothstep(6.,46.,d)*(.45+.9*n); return max(1.-exp(-pow(d/max(mix(17.,78.,uClear),1.4),1.6)-low*1.15),smoothstep(.55,1.,uOpen)); }
float fogTone(vec3 w){ vec3 v=normalize(w-uCam); float s=max(dot(v,normalize(uSunW-uCam)),0.); return mix(.70+.12*pow(s,6.)+.10*pow(s,40.)+.10*sat(v.y*1.5),.95,uOpen); }
`;
export const CARVE = /* glsl */`
uniform mat4 uSweet; uniform sampler2D uWord; uniform float uCarve;
float word(vec3 w,float rough){ if(uCarve<.01) return 0.; vec4 c=uSweet*vec4(w,1.); if(c.w<2.) return 0.; vec2 q=c.xy/c.w*.5+.5; if(q.x<.02||q.x>.98||q.y<.26||q.y>.96) return 0.; float k0=texture(uWord,q).r; if(k0<.33||k0>.66) return k0; vec4 a=texture(uNoise,vec2(q.x*4.,q.y*2.5+w.z*.01)), b=texture(uNoise,vec2(q.x*9.+.3,q.y*5.)); return k0+((a.a-.5)*1.3+(b.a-.5)*1.1)*rough; }
`;

export function instanced(base, n, attrs) { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal', 'uv']) if (base.attributes[k]) g.setAttribute(k, base.attributes[k]); for (const [k, s, a] of attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), s)); g.instanceCount = n; return g; }

/** the sentence as a mask over the picture of the sweet camera */
function wordTexture() {
  const w = 1280, h = 720, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  const line = (t, size, sy, x, y, ls) => { g.save(); g.font = `${size}px Title`; g.letterSpacing = ls + 'px'; g.translate(x, y); g.scale(1, sy); g.fillText(t, 0, 0); g.restore(); };
  line('모든 그림은', 262, 1.0, 58, 262, 0); line('소음에서 시작한다', 203, 1.10, 62, 486, 0);
  const s = sdf(c, 22), u = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) u.set(s.data.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  const t = new THREE.DataTexture(u, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function walkerTexture() { // a very small person with a lantern: coat, hat, no face
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgb(255,20,0)'; g.strokeStyle = 'rgb(255,20,0)'; g.lineCap = 'round';
  g.beginPath(); g.ellipse(56, 34, 12, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(56, 25, 23, 4.5, -.08, 0, 7); g.fill(); g.beginPath(); g.ellipse(56, 18, 12, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(47, 48); g.quadraticCurveTo(30, 56, 32, 92); g.lineTo(24, 178); g.quadraticCurveTo(56, 188, 86, 176); g.lineTo(78, 92); g.quadraticCurveTo(80, 56, 65, 48); g.fill();
  g.lineWidth = 15; g.beginPath(); g.moveTo(47, 176); g.lineTo(42, 246); g.moveTo(66, 176); g.lineTo(74, 244); g.stroke(); g.lineWidth = 11; g.beginPath(); g.moveTo(74, 64); g.lineTo(90, 92); g.lineTo(104, 84); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(104, 84); g.lineTo(104, 98); g.stroke(); g.fillRect(97, 98, 14, 20);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export function trunkMesh(T, u) {
  const far = T.filter(t => Math.hypot(t.x, t.z) > 27), near = T.filter(t => !far.includes(t)), G = new THREE.Group();
  const geoOf = (T, a, b) => { const cyl = new THREE.CylinderGeometry(1, 1, 1, a, b, true); cyl.translate(0, .5, 0); return instanced(cyl, T.length, [['iA', 4, T.flatMap(t => [t.x, t.z, t.R, t.h])], ['iB', 2, T.flatMap(t => [t.s, t.near])]]); };
  const V = `invariant gl_Position; in vec4 iA; in vec2 iB; out vec3 vW,vN,vF; out vec2 vT; out float vS; ${FOG}
    void main(){ float y=pow(position.y,1.9)*iA.w; float a=atan(position.z,position.x); float r=iA.z*(1.-.80*pow(y/iA.w,1.15)); float fl=exp(-y/.75)*(.55+.5*sin(a*5.+iB.x*40.)+.25*sin(a*3.+iB.x*9.)); r*=1.+fl*.62; r*=1.+.05*sin(y*1.3+iB.x*50.)+.04*sin(a*4.+y*.7+iB.x*20.);
     vec3 w=vec3(iA.x+cos(a)*r,y-.25,iA.y+sin(a)*r); w.x+=(iB.x-.5)*.035*y+.25*sin(y*.09+iB.x*30.); w.z+=(fract(iB.x*7.)-.5)*.03*y; vW=w; vN=vec3(cos(a),.12,sin(a)); vT=vec2(a/6.2831853*ceil(iA.z*5.+1.)+iB.x,y*.16+iB.x*3.); vS=iB.x; vF=vec3(fogAmt(w),fogTone(w),smoothstep(38.,44.,distance(w,uCam))); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
  const F2 = `in vec3 vW,vN,vF; in vec2 vT; in float vS; uniform float uDimS,uOpen; uniform vec3 uSunW; ${CARVE}
    void main(){ float k=word(vW,.105)*uCarve; vec3 v=normalize(uCam-vW), n=normalize(vN); vec4 b=texture(uBark,vT); bool fine=vF.z<1.; float bs=fine?(b.r-texture(uBark,vT+vec2(.012,0.)).r)*(1.-vF.z):0.; 
     vec3 tn=normalize(vec3(-n.z,0.,n.x)); n=normalize(n+tn*bs*1.8); vec3 L=normalize(uSunW-vW); float nv=abs(dot(n,v)); float back=pow(1.-nv,2.6)*(.35+.65*sat(dot(n,L)*.6+.5)); float t=.012+.075*b.r*(.55+.45*n.x)+back*.46*(.25+.75*b.r)+.03*b.b; float moss=vW.y>22.||!fine?0.:(1.-vF.z)*smoothstep(.45,.75,texture(uNoise,vW.xy*.09+vS).r)*exp(-vW.y/7.)*.9; t+=moss*.05;
     float hal=pow(sat(k*2.),2.2); t+=hal*.13*(.4+b.r); 
     float f=vF.x; t=mix(t,vF.y*mix(.92,1.,uOpen),f); o_=vec4(t*uDimS,0.,moss*(1.-f),1.); }`;
  // first only the shape with the sentence cut out, then the bark once for each pixel that is really seen: trunks stand many deep
  const cut = mat({ u, side: THREE.FrontSide, v: V, f: `in vec3 vW; ${CARVE} void main(){ if(word(vW,.105)*uCarve>.5) discard; o_=vec4(0.); }` }); cut.colorWrite = false;
  const wood = mat({ u, side: THREE.FrontSide, dw: false, v: V, f: F2 }); wood.depthFunc = THREE.EqualDepth;
  const gs = [geoOf(near, 18, 14), geoOf(far, 10, 9)]; [cut, wood].forEach((m, i) => gs.forEach(g => { const b = new THREE.Mesh(g, m); b.frustumCulled = false; b.renderOrder = -3 + i; G.add(b); }));
  return G;
}
export function boughMesh(nb, A1, A2, A3, u) {
  const strip = new THREE.PlaneGeometry(1, 1, 5, 1); strip.translate(.5, 0, 0);
  const bo = new THREE.Mesh(instanced(strip, nb, [['iA', 4, A1], ['iB', 4, A2], ['iC', 2, A3]]), mat({ u, a2c: true,
    v: `in vec4 iA,iB; in vec2 iC; uniform float uNear; out vec3 vW; out vec2 vT; out vec3 vF; out float vS,vK; ${FOG}
    void main(){ float q=position.x, v=position.y; vec3 d=vec3(cos(iA.w),0.,sin(iA.w)), s=vec3(-d.z,0.,d.x); float sw=sin(uT*(.7+iC.x*.5)+iC.x*30.)*uWind*.10; float dr=iB.y+sw; vec3 c=vec3(iA.x,iA.y,iA.z)+d*(q*iB.x*(iB.y<-.9?.45:1.)+max(iC.y,0.)*.3)-vec3(0.,1.,0.)*iB.x*(dr*q+.22*q*q); float H=iB.x*(iB.z>1.5&&iB.z<2.5?.8:.92);
     vec3 ac=iB.w>.5?vec3(0.,1.,0.):normalize(s+vec3(0.,(iC.x-.5)*.5,0.)); float vv=iB.z>.5&&iB.z<1.5?v-.32:v; vec3 w=c+ac*vv*H; if(iC.y<-.5&&iA.y>3.) w.y+=(1.-uNear)*3.2; vW=w; float tx=mod(iB.z,2.), ty=floor(iB.z/2.+.01); vT=vec2((tx+q*.98+.01)*.5,1.-(ty+(.5-v)*.98+.01)*.5); vS=iC.x; vK=iC.y; vec3 fv=normalize(w-uCam); vF=vec3(fogAmt(w),fogTone(w),pow(sat(dot(fv,normalize(uSunW-uCam))),8.)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec3 vW,vF; in vec2 vT; in float vS,vK; uniform float uDimS; ${CARVE}
    void main(){ vec4 b=texture(uBough,vT); float a=smoothstep(.22,.5,b.r); if(a<.08) discard; float k=vK<0.?0.:word(vW,.105)*uCarve; if(k>.5) discard; float f=vF.x, s=vF.z; float t=.05+.16*b.g*(.4+.8*s)+.03*vS; if(vK<0.) t*=.42; t+=pow(sat(k*2.),2.2)*.12; t=mix(t,vF.y,f); o_=vec4(t*uDimS,0.,.35*(1.-f),a); }` }));
  bo.frustumCulled = false; return bo;
}
export function youngMesh(Y, u) {
  const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .5, 0);
  const yo = new THREE.Mesh(instanced(card, Y.length, [['iA', 4, Y.flat()]]), mat({ u, a2c: true,
    v: `in vec4 iA; out vec3 vW; out vec2 vT,vF; out float vS; ${FOG} void main(){ float h=iA.z; vec3 w=vec3(iA.x+position.x*h*.5*(1.+.3*iA.w)+sin(uT*.8+iA.w*20.)*uWind*.04*h*position.y*position.y,position.y*h-.2,iA.y); vW=w; vT=vec2((floor(iA.w*3.99)+(iA.w*7.-floor(iA.w*7.)>.5?uv.x:1.-uv.x))*.25,uv.y); vS=iA.w; vF=vec2(fogAmt(w),fogTone(w)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec3 vW; in vec2 vT,vF; in float vS; uniform float uDimS; ${CARVE} void main(){ vec4 b=texture(uFir,vT); float a=smoothstep(.2,.5,b.r); if(a<.08) discard; if(word(vW,.105)*uCarve>.5) discard; float f=vF.x; float t=.04+.17*b.g+.03*vS; t=mix(t,vF.y,f); o_=vec4(t*uDimS,0.,.5*(1.-f),a); }` }));
  yo.frustumCulled = false; return yo;
}

/** what the forest and the night have in common; words: false where nobody sees the sentence */
export function forestUniforms(words) {
  const sweet = new THREE.PerspectiveCamera(44, W / H, .3, 400); sweet.position.copy(EYE); sweet.lookAt(AIM); sweet.updateMatrixWorld(); const uSweet = { value: new THREE.Matrix4().multiplyMatrices(sweet.projectionMatrix, sweet.matrixWorldInverse) };
  return { uClear: { value: 1 }, uSunW: { value: V3(6, 26, -120) }, uSweet, uWord: { value: words ? wordTexture() : null }, uCarve: { value: 1 }, uNear: { value: 1 }, uOpen: { value: 0 }, uDimS: { value: 1 }, uWalk: { value: walkerTexture() } };
}
export function makeForest(u) {
  const r = seeded(2024), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, W / H, .3, 400);

  // ---- where the trunks stand: layers, so that together they close the view, except on the line to the small person
  const WALK = V3(8.6, 0, -31), px = (x, z) => 640 + F * x / -z, T = [];
  const put = (x, z, R, h, near) => T.push({ x, z, R, h, near, s: r() });
  put(-9.0, -12.6, .78, 62, 1); put(8.95, -12.4, .74, 60, 1); put(-12.6, -11, 1.0, 64, 1); put(12.4, -11.5, .9, 60, 1); put(6.9, -17.5, .62, 58, 1); put(-5.6, -16.4, .5, 56, 1);
  for (const [z, gap, R] of [[-18, 2.5, .50], [-23, 2.2, .46], [-29, 2.3, .52], [-36, 2.1, .50], [-44, 2.3, .54], [-54, 2.4, .56], [-66, 2.8, .6]]) {
    const half = -z * .86 + 5; for (let x = -half + r() * gap; x < half; x += gap * (.55 + .95 * r())) { const zz = z + (r() - .5) * 5, X = px(x, zz), R1 = R * (.62 + .85 * r() * r() + .1); if (zz > WALK.z - 7 && Math.abs(X - px(WALK.x, WALK.z)) < 46 + F * R1 / -zz) continue; if (Math.abs(x) < 1.5 && zz > -26) continue; put(x, zz, R1, 50 + 16 * r(), 0); }
  }
  for (let i = 0; i < 26; i++) { const a = -Math.PI * .02 + i / 26 * Math.PI * 1.04, d = 5.5 + 13 * r(); put(-5 + Math.cos(a) * d * 1.15, Math.sin(a) * d + 1.4, .42 + .5 * r(), 52 + 14 * r(), 1); } // behind and beside: seen only when looking up
  T.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));

  const trunks = trunkMesh(T, u); scene.add(trunks);

  // ---- boughs: two crossed strips each, bent by their own weight
  let A1 = [], A2 = [], A3 = [], nb = 0; const HI = [[], [], []]; // HI: crowns so high above that only the look-up sees them
  const bough = (t, y, az, len, droop, tile, roll, s) => { if (y > 7.5 + .80 * Math.hypot(t.x, t.z)) { HI[0].push(t.x + (t.s - .5) * .035 * y, y, t.z, az); HI[1].push(len, droop, tile, roll); HI[2].push(s, t.R); return; } if (Math.hypot(t.x, t.z) > 44 && s < .5) return; /* deep in the fog half of them do */ A1.push(t.x + (t.s - .5) * .035 * y, y, t.z, az); A2.push(len, droop, tile, roll); A3.push(s, t.R); nb++; };
  T.forEach((t, i) => { const d = Math.hypot(t.x, t.z), near = t.near || d < 24; if (d > 60) return; const y0 = near ? 26 + 12 * t.s : 13 + d * .17 + 9 * t.s, n = near ? 30 : 13, y1 = near ? t.h * .99 : Math.min(t.h, y0 + 24);
    for (let k = 0; k < n; k++) { const q = (k + r() * .8) / n, y = mix(y0, y1, q), len = (near ? 3.7 : 4.6) * (1 - .72 * Math.pow(q, 1.3) * (near ? 1 : .4)) * (.7 + .55 * r()), az = k * 2.399 + r(); bough(t, y, az, len, .18 + .28 * r(), r() < .5 ? 0 : 3, 0, r()); if (!near || k % 2) bough(t, y, az, len, .2 + .25 * r(), 1, 1, r()); }
    const m = near ? 16 : 7; for (let k = 0; k < m; k++) { const y = 3.6 + (y0 - 1) * r(), az = r() * 6.283; bough(t, y, az, .8 + 2.2 * r() * (near ? 1 : 1.1), -.05 + .3 * r(), 2, 1, r()); } });
  const near = (x, y, z, az, len, droop, tile, roll) => { A1.push(x, y, z, az); A2.push(len, droop, tile, roll); A3.push(r(), -1); nb++; };
  near(5.7, 6.5, -6, 3.0, 3.0, .10, 1, 1); near(6.1, 5.9, -6.6, 2.8, 2.5, .30, 1, 1); near(5.2, 6.7, -5.6, 3.3, 1.9, .55, 0, 0); near(-5.4, 6.3, -6, .15, 1.5, .02, 1, 1); near(-5.6, 6.0, -6.3, -.1, 1.0, .5, 3, 0); near(1.2, 6.6, -6.2, .3, 1.7, .05, 1, 1);
  for (let i = 0; i < 12; i++) near(3.0 + 2.6 * r(), -.15, -5.6 - .8 * r(), r() * 6.28, 1.05 + .4 * r(), -1.2 - .3 * r(), r() < .5 ? 0 : 3, 0);
  for (let i = 0; i < 64; i++) { const x = (r() * 2 - 1) * 6.4, e = Math.abs(x) / 6.4; if (Math.abs(x - .4) < 1.3 && r() < .75) continue; near(x, -.15, -5.4 - 1.6 * r(), r() * 6.28, (1.0 + .62 * e + .35 * r()) * (.9), -1.05 - .5 * r(), r() < .5 ? 0 : 3, 0); }
  scene.add(boughMesh(nb, A1, A2, A3, u)); const high = boughMesh(HI[2].length / 2, ...HI, u); scene.add(high);

  // ---- young firs at the feet
  const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .5, 0); const Y = [];
  for (let i = 0; i < 90; i++) { const z = -13 - 58 * Math.pow(r(), .8), x = (r() * 2 - 1) * (-z * .8 + 2), h = 1.6 + 5.4 * r() * r() + (-z) * .035, X = px(x, z); if (Math.abs(X - px(WALK.x, WALK.z)) < 60 + F * h * .2 / -z && z > WALK.z - 12) continue; if (Math.abs(x) < 2 && z > -24) continue; Y.push([x, z, h, r()]); }
  Y.sort((a, b) => b[1] - a[1]);
  scene.add(youngMesh(Y, u));

  // ---- the ground, with the sentence lying on it as light
  const gp = new THREE.PlaneGeometry(260, 170, 60, 40); gp.rotateX(-Math.PI / 2); gp.translate(0, 0, -70);
  const HILL = `float hill(vec2 p){ return (texture(uNoise,p*.013).r-.5)*1.5*smoothstep(3.,20.,length(p))+(texture(uNoise,p*.07).r-.5)*.35; }`;
  const ground = new THREE.Mesh(gp, mat({ u, v: `out vec3 vW; ${HILL} void main(){ vec3 w=position; w.y=hill(w.xz)-.05; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec3 vW; ${FOG}${CARVE} void main(){ vec3 n4=texture(uNoise,vW.xz*.21).rgb; vec4 n5=texture(uNoise,vW.xz*vec2(1.9,.9)); float g=n5.g, g2=n4.g; float t=.05+.10*g*g2*2.+.05*n4.r; 
      vec3 L=normalize(vec3(uSunW.x*.6,30.,uSunW.z)-vW); float k=(-24.-vW.z)/L.z; vec3 h=vW+L*k; float wl=0.; if(vW.z>-24.){ vec4 c=uSweet*vec4(h,1.); vec2 q=c.xy/c.w*.5+.5; q.x+=(g-.5)*.012; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) wl=smoothstep(.42,.60,textureLod(uWord,q,2.2).r); }
      float lit=wl*uCarve*(.45+.75*g)*(.6+.6*n4.r); float moss=smoothstep(.4,.7,n4.r); t+=lit*.55; t*=mix(1.,.45,smoothstep(-16.,-9.,vW.z)); float f=fogAmt(vW); t=mix(t,fogTone(vW),f*mix(.93,1.,uOpen)); o_=vec4(t*uDimS,0.,moss*(1.-f)*.8,1.); }` }));
  ground.frustumCulled = false; scene.add(ground);

  // ---- the person
  const walker = new THREE.Mesh(card.clone(), mat({ u, a2c: true, v: `out vec2 vT; out vec3 vW; void main(){ vec3 w=vec3(${WALK.x.toFixed(2)}+position.x*.92,position.y*1.84-.12,${WALK.z.toFixed(2)}); vW=w; vT=uv; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, f: `uniform sampler2D uWalk; in vec2 vT; in vec3 vW; ${FOG} void main(){ vec4 b=texture(uWalk,vT); float a=smoothstep(.3,.6,b.r); if(a<.08) discard; o_=vec4(mix(.05,fogTone(vW),fogAmt(vW)*smoothstep(.95,.2,uClear)),0.,0.,a);} ` })); walker.frustumCulled = false; scene.add(walker);
  const LAMP = V3(WALK.x + (104 / 128 - .5) * .92, 1.84 * (1 - 107 / 256) - .12, WALK.z);

  const M = []; for (let i = 0; i < 420; i++) M.push(r(), r(), r(), r());
  const dust = new THREE.Mesh(instanced(new THREE.PlaneGeometry(1, 1), 420, [['iA', 4, M]]), mat({ u, dw: false, blend: THREE.NormalBlending, v: `in vec4 iA; out vec2 vT; out float vA; void main(){ float z=-5.-26.*iA.z; float q=fract(iA.y+uT*(.006+.010*iA.w)); vec3 w=vec3((iA.x-.5)*(-z)*1.6+q*2.2,-.2+q*(3.+.45*-z),z); vT=position.xy*2.; vA=sin(q*3.1416)*(.45+.55*iA.w); vec4 c=viewMatrix*vec4(w,1.); c.xy+=position.xy*(.012+.030*iA.w*iA.w)*(1.+.02*-z); gl_Position=projectionMatrix*c; }`,
    f: `in vec2 vT; in float vA; void main(){ float d=dot(vT,vT); if(d>1.) discard; o_=vec4(.99,0.,0.,(1.-d)*vA); }` })); dust.frustumCulled = false; dust.renderOrder = 30; scene.add(dust);

  // ---- behind everything: more forest than anyone can count, and behind that the light
  const far = screenMesh(`uniform mat4 uInv; ${FOG}${CARVE} float col(float x,float y,float s,float dens){ float i=floor(x*s), f=fract(x*s); float r=h1(i+s*3.7); float c=.5+(h1(i+9.)-.5)*.5+(r-.5)*.04*y*.02, w=(.10+.22*h1(i+3.))*(1.-y*.006); return step(1.-dens,r)*smoothstep(w,w*.72,abs(f-c)); }
    void main(){ vec4 a=uInv*vec4(vUv*2.-1.,1.,1.); vec3 v=normalize(a.xyz/a.w-uCam); float sky=fogTone(uCam+v*100.); float t=sky+.06; float g=0.;
     if(v.z<-.121){ vec3 w=uCam+v*((-112.-uCam.z)/v.z); float up=sat(1.-w.y/75.); float n=texture(uNoise,w.xy*vec2(.008,.004)+vec2(uT*.004,0.)).b; float c1=col(w.x,w.y,.62,.86), c2=col(w.x+31.,w.y,.41,.8); float wood=mix(.50,.37,c1); wood=mix(wood,.30,c2*.9); wood+=.20*(n-.45); float mist=exp(-max(w.y,0.)/7.); wood=mix(wood,.86,mist*.9); float can=smoothstep(26.,52.,w.y+14.*(n-.5)); wood=mix(wood,.36+.12*n,can); t=mix(t,wood,smoothstep(78.,62.,w.y)*uClear*smoothstep(-.12,-.34,v.z)); float st=(w.x+w.y*.03)*.34, sid=floor(st+.35*sin(st*2.1)); vec3 wk=uCam+v*((-mix(34.,104.,h1(sid+3.))-uCam.z)/v.z); float k=word(wk,.10)*uCarve; float c3=col(w.x+7.,w.y,.27,.55)*smoothstep(-.2,.9,1.-w.y/60.); vec3 sd=normalize(uSunW-uCam); float hot=pow(max(dot(v,sd),0.),26.); float inn=.915+.10*hot+.05*(n-.5)-.10*c3*(1.-.8*hot); inn=mix(inn,.95,mist*.5); t=mix(t,inn,smoothstep(.44,.54,k)); }
     t=mix(t,.95,uOpen); o_=vec4(t*uDimS,0.,0.,1.); }`, { ...u, uInv: { value: new THREE.Matrix4() } }, { depth: '0.99999', order: 10 });
  scene.add(far);

  const tmp = V3(), inv = far.material.uniforms.uInv.value;
  return {
    scene, cam, LAMP, u, high, count: [T.length, nb, HI[2].length / 2],
    /** eye position and what it looks at */
    view(eye, aim, roll = 0) { cam.position.copy(eye); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(aim); cam.updateMatrixWorld(); inv.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); },
    toPx(p, out) { tmp.copy(p).project(cam); out.x = (tmp.x * .5 + .5) * W; out.y = (.5 - tmp.y * .5) * H; out.z = tmp.z; return out; }
  };
}
