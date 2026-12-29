/* 6 to 9. A wall of chocolate with a bite in it, a hill of pistachio, a board of grains that go by halves, and the empty wrapper. */
import * as THREE from 'three';
import { bake } from './bake.js';
import { edible, Many, NONE } from './mats.js';
import { HH, GX, GD, EB } from './kinds.js';
import { CRUST, crumbGeo } from './cookie.js';
import { Tubes } from './tubes.js';
import { field, print } from './letters.js';
import { seeded, clamp, mix, smooth, easeOut, easeIn, easeInOut, backOut } from './stage.js';

/* ---------- the bite ---------- */
const BITE = `${CRUST}
vec4 surf(vec2 uv){float t=uv.x*6.2831853;vec2 d=vec2(cos(t),sin(t));float cav=1.;
  float te=pow(abs(sin(t*10.+.4)),.6),big=pow(abs(sin(t*2.5+.55)),.55);vec2 hole=vec2(4.12,2.22)*d*(1.+.040*(te-.6)+.15*(big-.75)+.07*(vn(vec3(d*2.2,3.))-.5));vec2 dir=normalize(hole),p=hole;vec3 P;float a=(uv.y-.58)/.42,c0;
  if(uv.y<.58){a=1.-pow(1.-uv.y/.58,1.45);p=mix(vec2(9.4,6.2)*d,hole,a);}
  float h=crust(vec3(p*.52,1.7),c0)*1.9,n=vn(vec3(p*3.,1.));
  if(uv.y<.58){float e=smoothstep(.72,1.,a);h-=.16*e*e+.10*e*n;P=vec3(p,h);cav=c0;}
  else{float h0=h-.16-.10*n;float in1=0.,rg=(vn(vec3(hole*7.,a*2.))-.5)*.05+(vn(vec3(hole*16.,a*11.))-.5)*.035;
    float m1=smoothstep(.10,.17,a)*smoothstep(.36,.29,a),m2=smoothstep(.78,.84,a)*smoothstep(1.02,.95,a),gr=smoothstep(.30,.38,a)*smoothstep(.84,.76,a);
    vec3 w=wor(vec3(hole*2.3,a*4.6));in1=m1*(.17+.05*vn(vec3(hole*2.5,5.)))+m2*.15+gr*(.05+.13*(1.-smoothstep(.1,.8,w.x)))+rg*(1.-m1)*(1.-m2)+a*.16;
    P=vec3(hole-dir*in1,mix(h0,-1.75,a));cav=mix(1.,.6,gr*smoothstep(.4,.9,w.x));}
  return vec4(P,cav);}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){
  vec4 c=crustSkin(vec3(P.xy*.52,1.7),uv.y<.58?cav:1.,ao);if(uv.y>.56){float a=(uv.y-.58)/.42,j=(vn(vec3(P.xy*6.,a*3.))-.5)*.035;float g=vn(P*21.);
    vec4 cr=vec4(mix(vec3(.09,.03,.012),vec3(.26,.11,.045),g),.8);c=mix(c,cr,smoothstep(-.02,.03,a));float b=a+j;
    vec4 mm=vec4(mix(vec3(.72,.53,.36),vec3(.86,.76,.64),ao),.24);vec3 w=wor(P*vec3(2.3,2.3,4.));vec3 gc=mix(vec3(.17,.27,.018),vec3(.44,.60,.06),ao*(.5+.5*vn(P*4.)));gc=mix(gc,vec3(.62,.74,.16),smoothstep(.6,.9,vn(P*9.))*.5);
    float gl=smoothstep(.62,.70,vn(vec3(P.xy*2.,P.z*13.)+vn(P*3.)*2.));gc=mix(gc,mix(vec3(.72,.33,.05),vec3(.92,.58,.17),g),gl);
    c=mix(c,mm,smoothstep(.115,.135,b));c=mix(c,vec4(gc,.30),smoothstep(.315,.335,b));c=mix(c,mm,smoothstep(.795,.815,b));}
  return c;}`;
const WALL = `${CRUST}
vec4 surf(vec2 uv){vec2 p=(uv-.5)*vec2(14.,8.4);float cav;float h=crust(vec3(p*.52,1.7),cav)*1.9;return vec4(p,h,cav);}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){return crustSkin(vec3(P.xy*.52,1.7),cav,ao);}`;
/** all = false: only the bitten wall (page 7 of a Mac) */
export function makeBite(gl, all = true) {
  const b = bake(gl, { glsl: BITE, tex: [2048, 1024], grid: [420, 170], wrap: true, reach: 26, occ: 2.0 }), u = { uB: { value: 1 } };
  const mesh = new THREE.Mesh(b.geo, edible({ kind: 'bite', baked: b, sss: .10, sssTint: '#fff0d0', uniforms: u })); mesh.receiveShadow = true; mesh.frustumCulled = false; if (!all) return { mesh, u, wall: NONE };
  // the whole wall, before anyone has bitten: it pours down, sets, and goes in three bites
  const w = bake(gl, { glsl: WALL, tex: [1664, 1024], grid: [280, 170], reach: 26, occ: 2.0 }), v = { uPour: { value: 1 }, uWet: { value: 0 }, uC: { value: new THREE.Vector3() } };
  const wall = new THREE.Mesh(w.geo, edible({ kind: 'wall', baked: w, uniforms: v })); wall.receiveShadow = true; wall.frustumCulled = false;
  return { mesh, u, wall, v };
}

/* ---------- the hill, the board, the wrapper ---------- */
export const YG = -2.7, HILL = [2.55, -6.2], ZB = -1.2, TOP = 13.43;
export { HH };
const HILLG = `vec4 surf(vec2 uv){vec2 p=(uv-.5)*vec2(17.,15.);float l=length(p*vec2(1.,1.06));float a=atan(p.y,p.x);float rid=vn(vec3(cos(a)*2.4,sin(a)*2.4,l*.25))*.9+vn(vec3(cos(a)*6.,sin(a)*6.,l*.5))*.35;
  float h=${HH.toFixed(2)}-sqrt(l*l+.05)*(.80+.16*(rid-.6));h+=.06*sin(l*3.4+rid*4.)*smoothstep(.4,2.,l)*0.;float s1=1.35-length(p-vec2(-4.6,1.9))*.86-.25*vn(vec3(p*1.3,2.)),s2=1.0-length(p-vec2(4.9,2.6))*.84-.2*vn(vec3(p*1.4,5.));
  float k=.35;h=log(exp(h/k)+exp(s1/k)+exp(s2/k)+exp(-.06/k))*k-.10;float on=smoothstep(.02,.3,h);h+=on*((fbm(vec3(p*1.1,1.))-.5)*.34+(vn(vec3(p*6.,2.))-.5)*.055+(vn(vec3(p*17.,2.))-.5)*.030+(vn(vec3(p*38.,2.))-.5)*.018);
  return vec4(p.x,h-.03,-p.y,1.);}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){float g=vn(P*13.),q=vn(P*41.);vec3 c=mix(vec3(.24,.36,.030),vec3(.43,.57,.075),fbm(P*1.3)*.8+.3*g);c=mix(c,vec3(.17,.26,.02),smoothstep(.70,.80,vn(P*24.)));c=mix(c,vec3(.68,.76,.24),smoothstep(.72,.84,q)*.7);c=mix(c,vec3(.78,.44,.12),smoothstep(.80,.86,vn(P*29.+5.))*.8);return vec4(c*mix(.5,1.,ao),.86);}`;
const PAPER = `float tri(vec2 p){vec2 s=p+(p.x+p.y)*.36602540,i=floor(s),f=s-i;return f.x>f.y?h12(i)*(1.-f.x)+h12(i+vec2(1,0))*(f.x-f.y)+h12(i+1.)*f.y:h12(i)*(1.-f.y)+h12(i+vec2(0,1))*(f.y-f.x)+h12(i+1.)*f.x;}
float ln(vec2 p,float a,float o,float w){float d=p.x*cos(a)+p.y*sin(a)-o;return max(0.,1.-abs(d)/w);}
/* foil: wide flat facets, straight folds, a crimped strip at both ends */
float hp(vec2 p){float h=tri(p*.50+1.7)*.60+tri(mat2(.8,.6,-.6,.8)*p*1.05+3.)*.24+tri(mat2(.6,.8,-.8,.6)*p*2.3+7.)*.055;
  h+=ln(p,.31,2.6,.34)*.13+ln(p,.42,-3.1,.30)*.12+ln(p,1.32,1.9,.26)*.11+ln(p,1.18,-2.2,.30)*.12+ln(p,2.2,.9,.24)*.09+ln(p,2.55,3.6,.3)*.12+ln(p,2.71,-2.9,.28)*.11+ln(p,.05,4.7,.22)*.09+ln(p,.1,-4.6,.22)*.09+ln(p,1.75,3.1,.26)*.10+ln(p,1.9,-3.4,.26)*.10+ln(p,.78,4.4,.24)*.08+ln(p,.9,-4.9,.24)*.08+ln(p,2.0,-.6,.18)*.05;
  float en=smoothstep(5.55,5.65,abs(p.x));return mix(h,.42+.022*sin(p.x*62.),en);}
vec4 surf(vec2 uv){vec2 p=(uv-.5)*vec2(16.,9.);float flat_=1.-.66*smoothstep(3.1,1.6,abs(p.y+.8))*smoothstep(5.4,3.8,abs(p.x));flat_*=1.-.60*smoothstep(-.5,-1.1,p.y)*smoothstep(5.4,3.9,abs(p.x));return vec4(p.x,hp(p)*.62*flat_-.35,-p.y,1.);}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){vec2 p=(uv-.5)*vec2(16.,9.);float e=.045,rg=smoothstep(.006,.030,hp(p)-.25*(hp(p+vec2(e,0.))+hp(p-vec2(e,0.))+hp(p+vec2(0.,e))+hp(p-vec2(0.,e))))*step(abs(p.x),5.55);
  vec3 c=mix(vec3(.38,.018,.040),vec3(.46,.030,.058),vn(vec3(p*.9,1.)));c*=.97+.05*vn(vec3(p*vec2(70.,70.),1.));c=mix(c,vec3(.86,.42,.38),rg*.55);return vec4(c*mix(.72,1.,ao),mix(.42,.18,rg));}`;
/** the same bites as in the shader of the board (kinds.js) */
export function eatenAt(x, y, e) { let d = 9; EB.forEach(([cx, cy, o], i) => { const k = 1 - Math.pow(1 - clamp((e - o) / .16), 3); if (k <= 0) return; const a = Math.atan2(y - cy, x - cx); d = Math.min(d, Math.hypot(x - cx, y - cy) - k * (2.56 + .17 * Math.pow(Math.abs(Math.sin(a * 8 + i)), .6))); }); return d; }
export const ITEMS = [['버터떡', 10], ['피자설기', 16], ['두쫀쿠', 17], ['우베', 35], ['양즈깐루', 56]], ROWY = r => 1.55 - r * .88;
/** hilly: hill, flags, price tag (pages 7 and 8); eaten: wrapper and bitten pieces (page 9). One of them can be left out on a Mac */
export function makeRest(gl, ck, hilly = true, eaten = true) {
  const root = new THREE.Group(); root.position.y = YG;
  const uh = { uUp: { value: 1 }, uSlide: { value: 0 }, uBand: { value: 1 } };
  let hill = NONE; if (hilly) { const hb = bake(gl, { glsl: HILLG, tex: [1280, 1280], grid: [300, 280], reach: 40, occ: 1.7 }); hill = new THREE.Mesh(hb.geo, edible({ kind: 'hill', baked: hb, sss: .20, sssTint: '#f0ffb0', uniforms: uh })); hill.position.set(HILL[0], 0, HILL[1]); hill.castShadow = hill.receiveShadow = true; root.add(hill); }
  const us = { uEat: { value: 0 }, uDent: { value: 1 } };
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), edible({ kind: 'slab', color: '#35180d', rough: .3, uniforms: us })); slab.rotation.x = -Math.PI / 2; slab.position.z = ZB; slab.receiveShadow = true; root.add(slab);
  // grains: a hundred for every sweet
  const N = 500, rnd = seeded(8), geo = crumbGeo(12, 1), gm = edible({ kind: 'grain', rough: .5, sss: .16, sssTint: '#f0ffb0' }), grains = new Many(geo, gm, N); grains.frustumCulled = false; grains.castShadow = grains.receiveShadow = true; root.add(grains);
  const rank = Array.from({ length: 5 }, () => { const a = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }), C = new THREE.Color(), tn = ['#abc640', '#c4d85e', '#94b032', '#b7cf4e', '#809a28', '#d6e27e'];
  const gd = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / 100), k = i % 100, a = rnd() * 6.283, l = Math.sqrt(rnd()) * 4.6; grains.setColorAt(i, C.set(tn[Math.floor(rnd() * 6)])); return { r, k, rk: rank[r][k], x: GX + (k % 50) * GD, y: ROWY(r) + (k < 50 ? .12 : -.12), s: .080 + rnd() * .014, a: rnd() * 6.28, b: rnd() * 6.28, hx: HILL[0] + Math.cos(a) * l, hz: HILL[1] + Math.sin(a) * l * .8 + 1, hy: Math.max(.1, HH - l * .86), d: rnd(), fx: (rnd() - .5) * .5, fz: (rnd() - .5) * .5 }; });
  // the wrapper with the question pressed into it
  const up = { tP: { value: null }, uInk: { value: 1 }, uEat: { value: 0 } };
  let paper = NONE; if (eaten) { const pb = bake(gl, { glsl: PAPER, tex: [2048, 1152], grid: [260, 150], reach: 30, occ: 1.5 }); up.tP.value = field(2048, 1152, [{ t: '맛을 사는가,', x: 1024, y: 432, size: 158, sp: -5 }, { t: '순간을 사는가', x: 1024, y: 612, size: 158, sp: -5 }], 14);
    paper = new THREE.Mesh(pb.geo, edible({ kind: 'paper', baked: pb, sss: .06, sssTint: '#ffb0b8', uniforms: up })); paper.position.set(0, -.5, ZB); paper.receiveShadow = true; root.add(paper); }
  // three bitten pieces, the cut face up
  const crumbs = !eaten ? [] : [[-4.95, 1.25, .62], [4.80, 1.05, .47], [5.45, 2.10, .33]].map(([x, z, s], i) => { const g = new THREE.Group(), h = (ck.fresh || [ck.L, ck.R])[i === 1 ? 1 : 0].clone(); h.rotation.set(0, 0, (i === 1 ? -1 : 1) * 1.5708); h.traverse(o => { if (o.isMany) { o.count = 64; o.scale.x = 1; } }); g.add(h); root.add(g); return { g, x, z, s }; });
  if (!hilly) return { root, hill, uh, slab, us, grains, gd, N, paper, up, crumbs, flags: [], TP: NONE, string: NONE, rule: NONE };
  // price tags of card, on a string
  const shape = new THREE.Shape(); shape.moveTo(-.9, -.5); shape.lineTo(.9, -.5); shape.lineTo(.9, .28); shape.lineTo(.66, .5); shape.lineTo(-.66, .5); shape.lineTo(-.9, .28); shape.closePath(); const ho = new THREE.Path(); ho.absarc(0, .36, .055, 0, 6.2832, true); shape.holes.push(ho); const tg = new THREE.ExtrudeGeometry(shape, { depth: .03, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1, curveSegments: 14 });
  const tag = (bg, fg, dr) => { const c = document.createElement('canvas'); c.width = 720; c.height = 400; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(tg, edible({ kind: 'tag', rough: .7, uniforms: { tP: { value: t } } })); m.castShadow = true; const G = new THREE.Group(); m.position.y = -.36; G.add(m); let was = null; const set = v => { if (v === was) return; was = v; g.fillStyle = bg; g.fillRect(0, 0, 720, 400); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; dr(g, v); t.needsUpdate = true; }; return { G, set }; };
  const T26 = tag('#fff3e4', '#3c1e13', g => { g.font = '400 74px Text'; g.fillText('2026년 1월, 1톤', 360, 146); g.font = '400 138px Accent'; g.fillStyle = '#c0243f'; g.fillText('2,800만 원', 360, 274); }), T25 = tag('#fff3e4', '#3c1e13', g => { g.font = '400 74px Text'; g.fillText('2025년 1월, 1톤', 360, 146); g.font = '400 138px Accent'; g.fillText('1,500만 원', 360, 274); });
  T26.set(1); T25.set(1); const TP = tag('#f0546e', '#fff3e4', (g, v) => { g.font = '400 70px Text'; g.fillText('쿠키 한 개', 360, 140); g.font = '400 160px Accent'; g.fillText(v, 360, 272); });
  const wood = edible({ color: '#c98a4a', rough: .6 }), pole = h => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, h, 10), wood); m.castShadow = true; return m; };
  const flags = [T26, T25].map((t, i) => { const g = new THREE.Group(), p = pole(1.9); p.position.y = .35; g.add(p); t.G.position.set(i ? .80 : .98, i ? .98 : 1.02, .06); t.G.scale.setScalar(i ? .96 : 1.18); g.add(t.G); root.add(g); return { g, t }; });
  // a ruler from one and the same ground line up to both prices, a tick for every five million won
  const red = edible({ color: '#c0243f', rough: .7 }), rule = new THREE.Group(), bar = (w, h, x, y, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), red); m.position.set(x, y, z); rule.add(m); }; rule.position.set(HILL[0], 0, HILL[1]); root.add(rule);
  { const X = 4.72, h1 = HH * 15 / 28; bar(.035, HH, X, HH / 2); bar(.9, .035, X - .2, .02); for (let v = 5; v <= 25; v += 5) bar(v % 15 ? .16 : .3, .028, X + (v % 15 ? .08 : 0), HH * v / 28); bar(X - .55, .024, .55 + (X - .55) / 2, HH - .03); bar(X - 2.75, .024, 2.75 + (X - 2.75) / 2, h1); }
  TP.G.scale.setScalar(1.06); root.add(TP.G);
  const string = new Tubes(400, 2400, edible({ color: '#fff3e4', rough: .7 })); root.add(string.mesh);
  return { root, hill, uh, slab, us, grains, gd, N, paper, up, crumbs, flags, TP, string, rule };
}
