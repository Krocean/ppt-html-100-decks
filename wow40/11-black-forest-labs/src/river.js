// river.js : scene 3. The forest from above. A winding river and a straight canal join the same two places;
// the steps over them are a real Euler integration of the two paths.
import * as THREE from 'three';
import { seeded, W, H, clamp, blurred } from './stage.js';
import { mat, V3, screenMesh } from './gfx.js';

export const L = 240, C0 = { eye: V3(-14.9, 9.82, 35.88), aim: V3(-14.9, 9.82, 0) };
export const C1 = { eye: V3(-196, 142, 128), aim: V3(-116, 0, -17) };
const za = 30, zb = 12, zc = -34, PI = Math.PI;
export const curve = s => [-L * (1 - s), za * Math.sin(PI * s) + zb * Math.sin(2 * PI * s) + zc * Math.sin(3 * PI * s)];
export const slope = s => [L, PI * (za * Math.cos(PI * s) + 2 * zb * Math.cos(2 * PI * s) + 3 * zc * Math.cos(3 * PI * s))];
/** n Euler steps along the winding path; returns the places and the miss as a share of the straight distance */
export function euler(n) { let x = -L, z = 0; const p = [[x, z]]; for (let i = 0; i < n; i++) { const v = slope(i / n); x += v[0] / n; z += v[1] / n; p.push([x, z]); } return { p, miss: Math.hypot(x, z) / L }; }

export function makeRiver() {
  const r = seeded(9), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, W / H, 1, 1400), u = { uGrow: { value: 1 }, uNight: { value: 0 }, uOpen: { value: 0 }, uHero: { value: 1 }, uLine: { value: 1 }, uAll: { value: 0 }, uCan: { value: 1 }, uPole: { value: V3() } };
  const X0 = -420, X1 = 190, Z0 = -330, Z1 = 130, mw = 1220, mh = 920, c = document.createElement('canvas'); c.width = mw; c.height = mh; const g = c.getContext('2d'), sx = x => (x - X0) / (X1 - X0) * mw, sz = z => (z - Z0) / (Z1 - Z0) * mh;
  g.fillStyle = '#000'; g.fillRect(0, 0, mw, mh); g.lineCap = 'round'; g.lineJoin = 'round';
  const ext = []; for (let i = 0; i <= 200; i++) ext.push(curve(i / 200)); const strokeCurve = (col, w, q = g) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); ext.forEach((p, i) => i ? q.lineTo(sx(p[0]), sz(p[1])) : q.moveTo(sx(p[0]), sz(p[1]))); q.stroke(); };
  blurred(g, 3, q => { strokeCurve('rgb(150,0,0)', 30, q); q.lineWidth = 26; q.beginPath(); q.moveTo(sx(-L), sz(0)); q.lineTo(sx(0), sz(0)); q.stroke(); });
  strokeCurve('rgb(255,0,0)', 18); g.lineWidth = 15; g.strokeStyle = 'rgb(255,0,0)'; g.beginPath(); g.moveTo(sx(-L), sz(0)); g.lineTo(sx(0), sz(0)); g.stroke();
  g.fillStyle = 'rgb(255,0,0)'; g.beginPath(); g.ellipse(sx(-L), sz(0), 26, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(sx(0), sz(4), 15, 12, 0, 0, 7); g.fill();
  const mask = new THREE.CanvasTexture(c); mask.flipY = false; mask.generateMipmaps = true; mask.minFilter = THREE.LinearMipmapLinearFilter; mask.anisotropy = 4; u.uMask = { value: mask };
  const FOG3 = `uniform float uNight,uOpen,uAll; float mist(vec3 w){ float d=distance(w,uCam); return (1.-exp(-pow(d/430.,2.2)))*(1.-uNight*.8); } vec2 muv(vec2 p){ return (p-vec2(${X0}.,${Z0}.))/vec2(${X1 - X0}.,${Z1 - Z0}.); }`;
  const pg = new THREE.PlaneGeometry(1600, 1600); pg.rotateX(-PI / 2); pg.translate(-120, 0, -300);
  const ground = new THREE.Mesh(pg, mat({ u, v: `out vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
    f: `in vec3 vW; uniform sampler2D uMask; uniform float uGrow,uLine,uCan; ${FOG3} void main(){ vec2 q=muv(vW.xz); float m=0.; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) m=texture(uMask,q).r; float d=length(vW.xz); float gr=smoothstep(0.,40.,uGrow*520.-d); float n=texture(uNoise,vW.xz*.02).b, n2=texture(uNoise,vW.xz*vec2(.012,.05)+vec2(uT*.01,0.)).g; float t=mix(.93,.10+.10*n,gr); float bank=smoothstep(.3,.62,m), wat=smoothstep(.62,.9,m); t=mix(t,mix(.40,t,1.-gr),bank*.8); t=mix(t,.90+.10*(n2-.5),wat*gr); t=mix(t,.62,wat*(1.-gr)*.45*uLine); t=mix(t,.80,mist(vW)*.96); t*=1.-uNight*.55*(1.-wat*.6); t=mix(t,.95,uOpen); float cn=wat*smoothstep(7.,3.,abs(vW.z))*step(-246.,vW.x)*step(vW.x,4.); o_=vec4(t,cn*uNight*uCan*(.42+.5*n2),.35*gr*(1.-wat),1.); }` }));
  ground.frustumCulled = false; scene.add(ground); scene.add(screenMesh(`uniform float uOpen,uNight; void main(){ float n=texture(uNoise,vUv*vec2(1.2,.7)).b; float t=.80+.10*vUv.y+.05*(n-.5); t*=1.-uNight*.55; o_=vec4(mix(t,.95,sat(uOpen*3.)),0.,0.,1.); }`, u, { depth: '0.99999', order: 9 }));
  // trees: jittered grid, none on the water
  const T = [], ex = Float64Array.from(ext, p => p[0]), ez = Float64Array.from(ext, p => p[1]), hyp = (x, z) => Math.sqrt(x * x + z * z);
  /** is the winding river closer than d? Its places follow each other in equal steps of x: only those within d count */
  const near = (x, z, d) => { const st = L / 200, i1 = Math.min(200, Math.ceil((x + d + L) / st)); for (let i = Math.max(0, Math.floor((x - d + L) / st)) & ~1; i <= i1; i += 2) { const a = ex[i] - x, b = ez[i] - z; if (a * a + b * b < d * d) return true; } return false; };
  for (let z = -330; z < 122; z += 6.4) for (let x = -430; x < 200; x += 6.4) { const X = x + (r() - .5) * 6, Z = z + (r() - .5) * 6, far = Z < -190; if (far && r() < .35) continue; if (Z > 40 && X < -330) continue; const s0 = r(), s1 = r(); let hh = 13 + 13 * s0 * s0 + (s1 < .05 ? 7 : 0); if (Math.abs(Z) < 4.2 && X > -L - 4 && X < 4) continue; if (hyp(X + L, Z) < 14 || hyp(X, Z - 3) < 11) continue; if (Z > -60 && Z < 95 && X > -L - 8 && X < 8 && near(X, Z, 7.4)) continue; { const dx = X - C1.eye.x, dz = Z - C1.eye.z, l = hyp(dx, dz); for (let d = 5; d < 34; d += 4) { const x1 = X + dx / l * d, z1 = Z + dz / l * d, c = Math.abs(z1) < 3.6 && x1 > -L && x1 < 0, w = z1 > -40 && z1 < 80 && x1 > -L && x1 < 0 && near(x1, z1, 4); if (c || w) { hh = Math.min(hh, 2.5 + d * .62); break; } } } T.push([X, Z, hh, r(), hyp(X - C1.eye.x, Z - C1.eye.z)]); }
  T.sort((a, b) => a[4] - b[4]);
  const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .5, 0);
  const flat4 = A => { const o = new Float32Array(A.length * 4); A.forEach((a, i) => { for (let k = 0; k < 4; k++) o[i * 4 + k] = a[k]; }); return o; };
  const inst = (A, hero) => { const q = new THREE.InstancedBufferGeometry(); q.index = card.index; q.setAttribute('position', card.attributes.position); q.setAttribute('uv', card.attributes.uv); q.setAttribute('iA', new THREE.InstancedBufferAttribute(flat4(A), 4)); q.instanceCount = A.length;
    const m = new THREE.Mesh(q, mat({ u, a2c: true, d: hero ? { HERO: 1 } : {}, v: `in vec4 iA; uniform float uGrow; out vec2 vT; out vec3 vW; out vec3 vK; void main(){ vec3 b=vec3(iA.x,0.,iA.y); float d=length(b.xz); float g=1.;
      #ifndef HERO
        g=smoothstep(0.,1.,sat((uGrow*560.-d-iA.w*30.)/70.)); g*=1.+.10*sin(g*3.1416);
      #endif
      vec3 v=uCam-b; vec3 s=normalize(vec3(v.z,0.,-v.x)); float el=normalize(v).y; vec3 up=normalize(vec3(0.,1.,0.)+normalize(vec3(-v.x,0.,-v.z))*el*.75); float h=iA.z*g; vec3 w=b+s*position.x*h*.625*(1.+.25*iA.w)+up*position.y*h; vW=w; 
      #ifdef HERO
        w=b+s*position.x*h*.625+vec3(0.,1.,0.)*position.y*h; vW=w; vT=vec2(uv.x*.25+.25,uv.y);
      #else
        vT=vec2((floor(iA.w*3.99)+uv.x)*.25,uv.y);
      #endif
      vK=vec3(position.y,iA.w,g); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      f: `in vec2 vT; in vec3 vW,vK; uniform float uHero; ${FOG3} void main(){ vec4 b=texture(uFir,vT); float a=smoothstep(.16,.42,b.r); 
      #ifdef HERO
        a*=uHero;
      #endif
      a*=1.-uAll; if(a<.08||vK.z<.02) discard; float t=.02+.05*vK.y+(.05+.30*b.g)*vK.x*vK.x*(.6+.4*vK.y); float n=texture(uNoise,vW.xz*.009).r; t+=.09*smoothstep(.45,.8,n)*vK.x; t+=.10*exp(-vK.x*7.)*(1.-uNight);
      #ifdef HERO
        t*=.45;
      #endif
      t=mix(t,.80,mist(vW)); t*=1.-uNight*.6; t=mix(t,.95,max(uOpen*smoothstep(8.,60.,distance(vW,uCam)),uAll)); o_=vec4(t,0.,.55,a); }` })); m.frustumCulled = false; scene.add(m); return m; };
  inst([[0, 0, 24, .0]], true); inst(T, false);
  const tmp = V3();
  return { scene, cam, u, count: T.length, view(e, a) { cam.position.copy(e); cam.up.set(0, 1, 0); cam.lookAt(a); cam.updateMatrixWorld(); }, px(x, z, y = 0) { tmp.set(x, y, z).project(cam); return [(tmp.x * .5 + .5) * W, (.5 - tmp.y * .5) * H, tmp.z]; } };
}
