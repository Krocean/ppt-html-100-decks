// night.js : scene 4. The darkest page: three houses, three lights, one path of years.
import * as THREE from 'three';
import { seeded, W, H, mix } from './stage.js';
import { mat, V3, screenMesh } from './gfx.js';
import { FOG, trunkMesh, boughMesh, youngMesh, instanced } from './forest.js';

/** a Black Forest farmhouse: one huge roof, small windows. R coverage, G light, B window */
function houseTexture() {
  const w = 1024, h = 720, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), r = seeded(6); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const col = (t, b = 0) => `rgb(255,${t * 255 | 0},${b})`, poly = (p, f) => { g.fillStyle = f; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); };
  poly([[190, 700], [190, 360], [512, 150], [834, 360], [834, 700]], col(.30)); // wall
  for (let y = 300; y < 560; y += 11) { g.fillStyle = col(.20 + r() * .16); g.fillRect(190, y, 644, 9); g.fillStyle = col(.10); g.fillRect(190, y + 9, 644, 2); }
  for (let i = 0; i < 260; i++) { g.fillStyle = col(.26 + r() * .26); g.fillRect(190 + r() * 630, 566 + r() * 128, 18 + r() * 30, 9 + r() * 10); }
  for (const x of [190, 318, 446, 566, 694, 820]) { g.fillStyle = col(.09); g.fillRect(x, 300, 15, 262); } for (const y of [430, 556]) { g.fillStyle = col(.08); g.fillRect(170, y, 684, 13); }
  g.fillStyle = col(.12); g.fillRect(150, 442, 724, 8); for (let x = 156; x < 870; x += 15) g.fillRect(x, 450, 5, 40); g.fillRect(150, 488, 724, 7); // balcony
  const win = (x, y, a, b, on = 1) => { g.fillStyle = col(.06); g.fillRect(x - 7, y - 7, a + 14, b + 14); g.fillStyle = on ? col(.9, 255) : col(.13); g.fillRect(x, y, a, b); g.fillStyle = col(.08); g.fillRect(x + a / 2 - 2.5, y, 5, b); g.fillRect(x, y + b * .42 - 2, a, 5); };
  [232, 360, 610, 736].forEach((x, i) => win(x, 586, 58, 66, i !== 3)); [250, 340, 470, 582, 716].forEach((x, i) => win(x, 506, 48, 42, i === 1)); [400, 484, 568].forEach((x, i) => win(x, 366, 50, 48, i === 1)); win(487, 262, 50, 50, 0);
  poly([[486, 700], [486, 590], [552, 590], [552, 700]], col(.07)); // door
  // the roof comes far down on both sides
  const roof = [[60, 520], [120, 420], [428, 92], [470, 70], [554, 70], [596, 92], [904, 420], [964, 520], [930, 528], [820, 402], [560, 168], [464, 168], [204, 402], [94, 528]]; poly(roof, col(.22)); g.save(); g.beginPath(); roof.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.clip(); for (let i = 0; i < 2200; i++) { const x = r() * w, y = 60 + r() * 470; g.fillStyle = col(.12 + r() * .30); g.fillRect(x, y, 5 + r() * 9, 3 + r() * 8); } g.restore();
  poly([[640, 130], [640, 50], [684, 50], [684, 172]], col(.14)); g.fillStyle = col(.07); g.fillRect(634, 42, 56, 12);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
// house: x, ground y, z, width; window: the one whose light we follow
export const HOUSES = [{ x: -31, z: -76, w: 13.2 }, { x: -6.3, z: -44, w: 13.2 }, { x: 5.6, z: -21, w: 12.6 }];
export const WIN = V3(5.6 + (384 + 5 - 512) / 1024 * 12.6, 0, -20.98); // set below: the lit window at the ground floor
export function makeNight(shared) {
  const r = seeded(404), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, W / H, .1, 300), u = { ...shared, uClear: { value: 1 }, uOpen: { value: 0 }, uDimS: { value: .52 }, uCarve: { value: 0 }, uNear: { value: 1 }, uGlow: { value: new THREE.Vector3(1, 1, 1) }, uHouse: { value: houseTexture() }, uSunW: { value: V3(-60, 22, -120) } };
  const F = 891, px = (x, z) => 640 + F * x / -z, T = []; const clear = HOUSES.map(h => [px(h.x, h.z), F * h.w * .52 / -h.z, h.z]);
  const put = (x, z, R, h, near) => T.push({ x, z, R, h, near, s: r() }); put(-5.1, -9.4, .62, 60, 1); put(8.6, -12, .8, 60, 1); put(-10.8, -17, .6, 58, 1); put(-1.2, -30, .42, 55, 0); put(12.5, -17, .6, 50, 1);
  for (let z = -15; z > -100; z -= 5.5) { const half = -z * .82 + 3; for (let x = -half + r() * 3; x < half; x += 2.1 + 3.2 * r()) { const zz = z + (r() - .5) * 4, X = px(x, zz), R = .3 + .34 * r(); if (clear.some(c => Math.abs(X - c[0]) < c[1] * (.96) + F * R / -zz && zz > c[2] - 5)) continue; put(x, zz, R, 48 + 14 * r(), 0); } }
  T.sort((a, b) => b.z - a.z); scene.add(trunkMesh(T, u));
  const A1 = [], A2 = [], A3 = []; let nb = 0; const bough = (x, y, z, az, len, dr, tile, roll, s, R) => { A1.push(x, y, z, az); A2.push(len, dr, tile, roll); A3.push(s, R); nb++; };
  T.forEach(t => { if (t.z < -62) return; const y0 = 8 + -t.z * .15 + 5 * t.s; for (let k = 0; k < 12; k++) bough(t.x, y0 + k * 1.5, t.z, k * 2.4 + r(), 3 + 2.4 * r(), .15 + .3 * r(), r() < .5 ? 1 : 0, r() < .6 ? 1 : 0, r(), t.R); for (let k = 0; k < 5; k++) bough(t.x, 2.5 + y0 * r(), t.z, r() * 6.28, .8 + 1.8 * r(), .1 * r(), 2, 1, r(), t.R); });
  scene.add(boughMesh(nb, A1, A2, A3, u));
  const Y = []; for (let i = 0; i < 70; i++) { const z = -11 - 70 * r(), x = (r() * 2 - 1) * (-z * .8 + 2), h = 1.2 + 4.6 * r() * r(), X = px(x, z); if (clear.some(c => Math.abs(X - c[0]) < c[1] * .9 + F * h * .25 / -z && z > c[2] - 2)) continue; Y.push([x, z, h, r()]); } Y.sort((a, b) => b[1] - a[1]); scene.add(youngMesh(Y, u));
  const gp = new THREE.PlaneGeometry(260, 160, 40, 30); gp.rotateX(-Math.PI / 2); gp.translate(0, 0, -72);
  const L = i => `vec3(${HOUSES[i].x.toFixed(2)},0.,${HOUSES[i].z.toFixed(2)})`;
  const ground = new THREE.Mesh(gp, mat({ u, v: `out vec3 vW; void main(){ vec3 w=position; w.y=(texture(uNoise,w.xz*.07).r-.5)*.3-.05; vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec3 vW; uniform vec3 uGlow; ${FOG} void main(){ float g=texture(uNoise,vW.xz*vec2(1.6,.8)).g, n=texture(uNoise,vW.xz*.2).r; float t=.05+.16*g*g; float f=fogAmt(vW); t=mix(t,fogTone(vW),f*.9)*uDimS; float am=0.; 
      for(int i=0;i<3;i++){ vec3 h=i==0?${L(0)}:i==1?${L(1)}:${L(2)}; vec2 d=(vW.xz-h.xz-vec2(0.,3.5))/vec2(7.5,6.); float k=exp(-dot(d,d)*1.1); k*=.55+.45*smoothstep(.25,.75,abs(fract(vW.x*.42-(vW.x-h.x)*.02)-.5)*2.); am+=k*uGlow[i]*(.35+.75*g); } o_=vec4(t+am*.32,am*.62*(1.-f*.4),.6*(1.-am),1.); }` })); ground.frustumCulled = false; scene.add(ground);
  const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .5, 0);
  HOUSES.forEach((h, i) => { const m = new THREE.Mesh(card, mat({ u, a2c: true, v: `out vec2 vT; out vec3 vW; void main(){ vec3 w=vec3(${h.x.toFixed(2)}+position.x*${h.w.toFixed(2)},position.y*${(h.w * 720 / 1024).toFixed(3)}-.25,${h.z.toFixed(2)}); vW=w; vT=uv; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec2 vT; in vec3 vW; uniform sampler2D uHouse; uniform vec3 uGlow; ${FOG} void main(){ vec4 b=texture(uHouse,vT); float a=smoothstep(.3,.7,b.r); if(a<.08) discard; float w=smoothstep(.3,.7,b.b); float f=fogAmt(vW)*.8; float t=mix(b.g*.95,fogTone(vW),f)*uDimS; vec4 bl=textureLod(uHouse,vT,4.5); float sp=bl.b*(1.-w); t+=sp*.30*uGlow[${i}]*(b.g*2.2); o_=vec4(mix(t,.80,w*uGlow[${i}]),max(w*uGlow[${i}]*.98,sp*.75*uGlow[${i}]),.2,a); }` })); m.frustumCulled = false; scene.add(m); });
  // ---- three people on the lit ground, one of them carries the grain of light
  const folk = [[-1.05, -16.3, 1.80, 1], [-.12, -15.6, 1.72, 1], [.86, -16.6, 1.86, 1]].map(([x, z, h, d], i) => { const m = new THREE.Mesh(card, mat({ u, a2c: true, v: `out vec2 vT; void main(){ float st=sin(uT*.9+${(i * 2.1).toFixed(1)}); vec3 w=vec3(${x.toFixed(2)}+position.x*${(h * .5 * d).toFixed(3)}+position.y*position.y*.03*st,position.y*${h.toFixed(2)}-.1,${z.toFixed(2)}); vT=uv; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    f: `in vec2 vT; uniform sampler2D uWalk; void main(){ vec4 b=texture(uWalk,vT); float a=smoothstep(.3,.6,b.r); ${i ? 'if(vT.x>.74&&vT.y<.68) a=0.;' : ''} if(a<.08) discard; float rim=smoothstep(.95,.5,texture(uWalk,vT+vec2(.045,.0)).r); o_=vec4(.03+.10*rim,rim*.30,.0,a); }` })); m.frustumCulled = false; scene.add(m); return V3(x + (104 / 128 - .5) * h * .5, h * (1 - 107 / 256) - .1, z); });
  const inv = { value: new THREE.Matrix4() };
  scene.add(screenMesh(`uniform mat4 uInv; ${FOG} float col(float x,float s,float d){ float i=floor(x*s), f=fract(x*s), r=h1(i+s*3.7); return step(1.-d,r)*smoothstep(.2,.14,abs(f-.5-(h1(i+9.)-.5)*.4)); } void main(){ vec4 a=uInv*vec4(vUv*2.-1.,1.,1.); vec3 v=normalize(a.xyz/a.w-uCam); float t=fogTone(uCam+v*100.); if(v.z<-.13){ vec3 w=uCam+v*((-104.-uCam.z)/v.z); float n=texture(uNoise,w.xy*vec2(.01,.006)).b; float wood=mix(.62,.48,col(w.x,.55,.8)); wood=mix(wood,.38,col(w.x+31.,.37,.7)); wood=mix(wood,.84,exp(-max(w.y,0.)/8.)*.8)+.14*(n-.5); t=mix(t,wood,smoothstep(60.,30.,w.y)); } t=mix(t,.95,uOpen); o_=vec4(t*uDimS,0.,0.,1.); }`, { ...u, uInv: inv }, { depth: '0.99999', order: 10 }));
  const tmp = V3(), hw = HOUSES[2].w, hh = hw * 720 / 1024; WIN.set(HOUSES[2].x + (389 / 1024 - .5) * hw, (1 - 619 / 720) * hh - .25, HOUSES[2].z);
  const size = { w: 58 / 1024 * hw, h: 66 / 720 * hh };
  return { scene, cam, u, size, lantern: folk[0], view(e, a) { cam.position.copy(e); cam.up.set(0, 1, 0); cam.lookAt(a); cam.updateMatrixWorld(); inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); }, px(v) { tmp.copy(v).project(cam); return [(tmp.x * .5 + .5) * W, (.5 - tmp.y * .5) * H, tmp.z]; }, lamps: HOUSES.map((h, i) => V3(h.x + ([389, 511, 389][i] / 1024 - .5) * h.w, (1 - [619, 390, 619][i] / 720) * h.w * 720 / 1024 - .25, h.z)) };
}
