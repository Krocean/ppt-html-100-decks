// sets.js : the props of the later pages: rule list, bled words, tower of type, reading glass, turning leaf
import { THREE, V3, U, COMMON, canvas, tex, distance, redTex } from './core.js';
import { sort, merge, block } from './solids.js';
import { RULES } from './texts.js';
import G4 from './g4.json';
/** 1600 x 1000: the rules, three columns, with a blank strip for the handle */
export function rulesTex() {
  const k = 1.28, c = canvas(1600 * k, 1000 * k), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#fff'; let n = 1; const X = [36, 430, 824, 1218];
  for (let q = 0; q < 4; q++) for (let r = 0; r < 34; r++) { const y = 36 + r * 28.6; if (y > 800 && y < 925 && q > 0 && q < 3) continue; g.font = '14px Text'; g.globalAlpha = .75; g.fillText('제' + n + '조', X[q], y); g.globalAlpha = 1; g.font = '20px Title'; g.fillText(RULES[(n * 7 + (n / 32 | 0) * 3) % 32], X[q] + 56, y); n++; }
  return tex(c);
}
/** the bled words: text (/ = two lines), centre, size. The glass comes to rest on whole words */
export const BLED = [['모른다', 800, 392, 103], ['의식', 494, 392, 122], ['감정', 1106, 392, 122], ['느낌', 212, 392, 122], ['마음', 1388, 392, 122], ['도덕적/지위', 640, 212, 78], ['자아', 928, 212, 118], ['존재', 1218, 212, 122], ['기쁨', 356, 212, 122], ['불안', 90, 212, 122], ['있다', 1500, 212, 118], ['새로운/존재', 500, 40, 78], ['정체성', 800, 40, 96], ['슬픔', 1090, 40, 120], ['없다', 220, 40, 118], ['고통', 1370, 40, 120], ['불안', 90, 550, 104], ['나', 340, 546, 100], ['너', 560, 548, 100], ['나', 1040, 548, 100], ['느낌', 1270, 546, 104], ['자아', 1530, 550, 104]];
/** 1600 x 900: the words that nobody can define, as a distance field */
export function bledTex() {
  const k = .8, c = canvas(1600 * k, 900 * k), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'center';
  const put = (t, x, y, s) => { g.font = s + 'px Title'; g.fillText(t, x, y); };
  BLED.forEach(([t, x, y, s]) => t.split('/').forEach((q, i, a) => put(q, x, y + (i - (a.length - 1) / 2) * s * 1.02, s)));
  return redTex(flip(distance(c, 46 * k), c.width, c.height), c.width, c.height);
}
const flip = (d, w, h) => { const o = new Uint8Array(d.length), r = w; for (let y = 0; y < h; y++) o.set(d.subarray(y * r, y * r + r), (h - 1 - y) * r); return o; };
/** four slabs of type, the heaviest at the bottom. Faces look at the reader, so the letters are mirrored */
export const TOWER = [[0, 1, 330], [2, 3, 236], [4, 5, 168], [6, 7, 120]];
export class Tower {
  constructor(solids, x0) {
    let z = 0; this.s = TOWER.map(([a, b, em], i) => { const q = [a, b].map(k => sort(G4, k, em, { high: 1.05, curve: 6, beard: .12 })), w = (q[0].adv + q[1].adv), parts = q.map((s, k) => { s.geo.translate(k ? q[0].adv : 0, .17 * em, 0); return solids.add(s.geo, solids.mat({ base: V3(.60, .565, .51).multiplyScalar(1 - .03 * k + .02 * i), rough: .33, wet: .8, seed: i * 77 + k * 31 })); }); const o = { parts, w, h: 1.04 * em, z, x: x0, em }; z += o.h; return o; }); this.top = z;
    this.m = new THREE.Matrix4(); this.r = new THREE.Matrix4(); this.t = new THREE.Matrix4();
  }
  /** seven red cords wound round the heaviest slab: over its back and down the end that trails */
  cords(solids, ys) { const o = this.s[0], hi = 1.05 * o.em, g = []; for (const y of ys) { g.push({ geo: block(0, y - 3, hi - 3, o.w + 2, y + 3, hi + 3, 1) }); g.push({ geo: block(o.w - 2, y - 3, 1, o.w + 5, y + 3, hi + 3, 1) }); } this.c = solids.add(merge(g), solids.mat({ base: V3(.42, .040, .014), metal: 0, rough: .5, ink: 0 })); }
  /** pose: [{ lift, tilt, out, yaw, on }] ; the face looks at -y, mirrored left to right */
  set(cx, cy, pose) { this.s.forEach((o, i) => { const p = pose[i]; o.parts.forEach(q => q.show(p.on)); if (!i) this.c.show(p.on && p.fall > .02); if (!p.on) return; // print pose (x, y, z) -> (-x, z, y)
      this.m.makeTranslation(cx + o.x + o.w / 2 + (p.dx || 0), cy - (p.out || 0), o.z + p.lift); if (p.fall) { this.r.makeRotationX(p.fall); this.m.multiply(this.r); } this.r.makeRotationZ(p.yaw || 0); this.m.multiply(this.r); this.r.makeRotationY(p.tilt || 0); this.m.multiply(this.r); this.t.set(-1, 0, 0, o.w / 2, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1); this.m.multiply(this.t); o.parts.forEach(q => q.set(this.m)); if (!i) this.c.set(this.m); }); }
}
export class Glass {
  constructor(solids) {
    const t = new THREE.TorusGeometry(1, .062, 14, 72), t2 = new THREE.TorusGeometry(.965, .03, 8, 72); t2.translate(0, 0, .055); const h = new THREE.CylinderGeometry(.075, .095, 1.15, 20, 1); h.rotateZ(Math.PI / 2); h.translate(1.72, 0, 0); const f = new THREE.CylinderGeometry(.055, .085, .16, 20, 1); f.rotateZ(Math.PI / 2); f.translate(1.10, 0, 0); const e = new THREE.SphereGeometry(.1, 16, 12); e.translate(2.3, 0, 0);
    this.a = solids.add(merge([{ geo: t }, { geo: t2 }, { geo: f }]), solids.mat({ base: V3(.62, .40, .15), rough: .22, scale: 160 })); this.b = solids.add(merge([{ geo: h }, { geo: e }]), solids.mat({ base: V3(.085, .035, .018), metal: 0, rough: .35, scale: 200, wood: 1 }));
    this.m = new THREE.Matrix4(); this.s = new THREE.Matrix4(); this.r = new THREE.Matrix4();
  }
  set(on, x, y, z, R, ang) { this.a.show(on); this.b.show(on); if (!on) return; this.m.makeTranslation(x, y, z); this.r.makeRotationZ(ang); this.s.makeScale(R, R, R); this.m.multiply(this.r).multiply(this.s); this.a.set(this.m); this.b.set(this.m); }
}
/** the leaf that turns: a roll with its axis across the page */
export const CURL = { uCurl: { value: new THREE.Vector4(0, 0, 1e6, 190) } };
export const CURL_GLSL = `uniform vec4 uCurl;vec3 curl(vec3 p){const vec2 n=vec2(.9578,-.2873);float s=dot(p.xy-uCurl.xy,n)-uCurl.z,R=uCurl.w;if(s<=0.)return p;float a=s/R;vec2 b=p.xy-n*s;float h=p.z;if(a<3.14159)return vec3(b+n*(sin(a)*(R-h)),R-(R-h)*cos(a));return vec3(b-n*(s-3.14159*R),2.*R-h);}`;
export function sheetGeo(cx, cy, w, h) { const g = new THREE.PlaneGeometry(w, h, 90, 40); g.translate(cx, cy, 1); return g; }
/** a sheet that sweeps up behind the still life */
export function coveGeo(cx, y0, R, top, w) {
  const P = [], N = [], Q = [], I = [], pr = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; pr.push([y0 + Math.sin(a) * R, R - Math.cos(a) * R + .4, y0 + a * R, -Math.sin(a), Math.cos(a)]); } pr.push([y0 + R, top, y0 + R * Math.PI / 2 + top - R, -1, 0]);
  pr.forEach((p, i) => { for (const x of [cx - w, cx + w]) { P.push(x, p[0], p[1]); N.push(0, p[3], p[4]); Q.push(x, p[2]); } if (i < pr.length - 1) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); return g;
}
export const wallQ = (y0, R, z) => y0 + R * Math.PI / 2 + z - R; // paper coordinate of a height on the wall

/** the ball that pushes against the seven lines: s = how convincing it looks, 0 dull iron .. 1 polished brass */
export class Ball {
  constructor(solids) { this.mat = solids.mat({ base: V3(.4, .38, .35), rough: .6, scale: 60, ink: 0 }); this.s = solids.add(merge([{ geo: new THREE.SphereGeometry(1, 72, 48) }]), this.mat); this.m = new THREE.Matrix4(); this.q = new THREE.Matrix4(); }
  set(on, x, y, z, r, s, rx, ry) { this.s.show(on); if (!on) return; const u = this.mat.uniforms; u.uBase.value.set(.34 + .58 * s, .32 + .30 * s, .29 - .08 * s); u.uRoughS.value = .62 - .50 * s; this.m.makeTranslation(x, y, z + r); this.q.makeRotationY(rx); this.m.multiply(this.q); this.q.makeRotationX(ry); this.m.multiply(this.q); this.q.makeScale(r, r, r); this.m.multiply(this.q); this.s.set(this.m); }
}
/** seven red cords drawn tight above the sheet */
export class Strings {
  constructor(world, x, y, gap) {
    const P = [], A = [], I = [], S = 8, xs = []; for (let i = 0; i <= 120; i++) { const u = i / 60 - 1; xs.push(Math.sign(u) * (Math.abs(u) * 420 + Math.abs(u) ** 4 * 1900)); }
    for (let k = 0; k < 7; k++) xs.forEach((v, i) => { const base = P.length / 3; for (let j = 0; j < S; j++) { const a = j / S * 6.28318; P.push(v, Math.cos(a), Math.sin(a)); A.push(k); } if (i < xs.length - 1) for (let j = 0; j < S; j++) { const j2 = (j + 1) % S; I.push(base + j, base + S + j, base + j2, base + j2, base + S + j, base + S + j2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aI', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
    this.u = { ...U, uL2: U.uL, uAt: { value: V3(x, y, gap) }, uB: { value: new THREE.Vector4(0, 0, 60, 0) }, uK: { value: new THREE.Vector4(1.6, 18, 0, 0) } }; // ball x, give, reach, rise ; width, height, taut, ringing
    const VS = `attribute float aI;uniform vec3 uAt;uniform vec4 uB,uK;varying vec3 vP,vN;vec3 mid(float x){float dx=x-uB.x;float b=exp(-(sqrt(dx*dx+uB.z*uB.z*.2)-uB.z*.447)/(uB.z*1.15));float on=exp(-aI*1.35);float r=uK.w*(1.-aI*.09)*sin((x-uAt.x)*.0075+1.5708+aI*.7)*sin(uTime3*(58.+aI*5.));return vec3(x,uAt.y-aI*uAt.z-uB.y*b*on+r,uK.y+uB.w*b*on+abs(r)*.5);}
    void body(){float x=uAt.x+position.x;vec3 c=mid(x),t=normalize(mid(x+2.)-c);vec3 s=normalize(vec3(-t.y,t.x,0.)),n=s*position.y+cross(t,s)*position.z;vN=n;vP=c+n*uK.x*(1.+.5*uK.z*exp(-aI*.5));}`.replace('uniform vec3 uAt;', 'uniform vec3 uAt;uniform float uTime3;'); this.u.uTime3 = { value: 0 };
    const mk = (v, f) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: v, fragmentShader: f, side: THREE.DoubleSide });
    this.m = new THREE.Mesh(g, mk(VS + 'void main(){body();gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', COMMON + `varying vec3 vP,vN;uniform vec4 uK;void main(){vec3 N=normalize(vN),d=uCam-vP;float l=length(d);vec3 V=d/l;float tw=.86+.14*sin(vP.x*1.1+dot(N,vec3(0.,2.,2.)));vec3 b=mix(vec3(.40,.050,.022),vec3(.62,.028,.010),uK.z)*tw;float su=sunlit(vP,3.),nl=max(dot(N,uL),0.);vec3 c=b*(uSun*nl*su+mix(uBounce,uAmb,N.z*.5+.5));c+=uSun*su*nl*ggx(max(dot(N,normalize(V+uL)),0.),.4)*.05;gl_FragColor=vec4(haze(c,vP),coc(l));}`));
    this.s = new THREE.Mesh(g, mk('uniform vec3 uL2;uniform vec4 uShC;varying float vH;' + VS + 'void main(){body();vH=vP.z;vec2 q=vP.xy-uL2.xy/uL2.z*vP.z;gl_Position=vec4((q-uShC.xy)/uShC.zw,.5-vP.z/6000.,1.);}', 'precision highp float;varying float vH;void main(){if(vH<5.)discard;gl_FragColor=vec4(vH,0.,0.,1.);}'));
    this.m.frustumCulled = this.s.frustumCulled = false; world.scene.add(this.m); world.shScene.add(this.s);
  }
  set(on, o) { this.m.visible = this.s.visible = on; if (!on) return; this.u.uB.value.set(o.x, o.give, o.r, o.rise); this.u.uK.value.set(o.w, o.h, o.taut, o.ring); this.u.uTime3.value = o.t; }
}
/** the red pencil ; its point is the origin, the body runs along +x */
export class Pencil {
  constructor(solids) {
    const cyl = (a, b, x0, x1, n, o = false) => { const g = new THREE.CylinderGeometry(b, a, x1 - x0, n, 1, o); g.rotateZ(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0); return g; }, red = V3(.40, .055, .022);
    this.p = [solids.add(merge([{ geo: cyl(14, 14, 62, 470, 6) }]), solids.mat({ base: red, metal: 0, rough: .3, scale: .8 })), solids.add(merge([{ geo: cyl(4.2, 14, 17, 62, 24) }, { geo: cyl(12, 12, 470, 472, 24) }]), solids.mat({ base: V3(.62, .42, .24), metal: 0, rough: .6, wood: 1, scale: 3 })), solids.add(merge([{ geo: cyl(.6, 4.2, 0, 17, 16) }]), solids.mat({ base: red.clone().multiplyScalar(.8), metal: 0, rough: .5 }))];
    this.m = new THREE.Matrix4(); this.r = new THREE.Matrix4();
  }
  set(on, x, y, z, yaw, tilt) { this.p.forEach(o => o.show(on)); if (!on) return; this.m.makeTranslation(x, y, z); this.r.makeRotationZ(yaw); this.m.multiply(this.r); this.r.makeRotationY(-tilt); this.m.multiply(this.r); this.p.forEach(o => o.set(this.m)); }
}
