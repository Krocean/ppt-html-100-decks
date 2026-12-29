/* The sweet itself: two halves that fit into each other. Outside a crust like a lava field, then the marshmallow skin, inside pistachio cream with toasted kadaif. */
import * as THREE from 'three';
import { bake } from './bake.js';
import { edible, Many } from './mats.js';
import { seeded } from './stage.js';
const CRUST = `
float crust(vec3 p,out float cav){
  vec3 q=p*3.0+.5*(vec3(vn(p*3.1),vn(p*3.1+17.),vn(p*3.1+31.))-.5);
  vec3 w=wor(q);float e=w.y-w.x;float k=smoothstep(.0,.15,e);
  vec3 w2=wor(p*8.6+vec3(vn(p*9.),0.,vn(p*9.+5.))*.35);float e2=w2.y-w2.x;float m=smoothstep(.42,.62,vn(p*2.1+9.));float k2=mix(1.,smoothstep(0.,.11,e2),m);
  float f=fbm(p*5.);float rope=sin(dot(p,vec3(7.,19.,5.))+f*9.)*(1.-m);
  cav=k*mix(.45,1.,k2);
  return (k-1.)*.050+smoothstep(0.,.75,e)*.026+(k2-1.)*.022*m+(f-.5)*.055+rope*.0035*k+(vn(p*31.)-.5)*.0075+(vn(p*83.)-.5)*.0032;
}
vec4 crustSkin(vec3 P,float cav,float ao){
  float f=fbm(P*4.3+3.),g=vn(P*27.),dust=smoothstep(.42,.72,f+.25*(g-.5))*smoothstep(.55,.95,cav)*ao;
  vec3 c=mix(vec3(.050,.0135,.0055),vec3(.022,.0058,.0028),smoothstep(.35,.7,vn(P*7.)));
  c=mix(c,vec3(.150,.055,.024),dust*.75);c*=mix(.32,1.,cav);
  return vec4(c,mix(.30,.78,dust)+.12*(g-.5)+.2*(1.-cav));
}`;
/* the same shell a second later: a thin skin of marshmallow and chocolate, round and soft, dusted with cocoa */
const SOFT = `
/* h, cav: what crust() says about the same point */
float softy(vec3 p,float h,inout float cav){float f=fbm(p*1.7+2.);cav=mix(1.,cav,.18);return h*.075+(f-.5)*.090+(vn(p*5.2+3.)-.5)*.014+(vn(p*50.)-.5)*.0014+(vn(p*130.)-.5)*.0016;}
vec4 softSkin(vec3 P,float cav,float ao){float f=fbm(P*2.6+7.),g=vn(P*70.),g2=vn(P*150.),rub=smoothstep(.56,.70,f+.12*(g-.5));
  vec3 c=mix(vec3(.120,.046,.022),vec3(.185,.084,.042),smoothstep(.25,.75,vn(P*9.)*.5+g*.5));c=mix(c,vec3(.30,.165,.095),smoothstep(.62,.92,g2)*.45);c=mix(c,vec3(.066,.022,.010),rub*.75);
  return vec4(c*mix(.62,1.,cav*ao),mix(.94,.44,rub));}`;
const SHELL = `uniform float side,soft;${CRUST}${SOFT}
float rip(vec2 d){return (fbm(vec3(d*1.6,3.1))-.5)*.36+(vn(vec3(d*5.,1.))-.5)*.08+(vn(vec3(d*15.,5.))-.5)*.03;}
/* crust() is long: it is asked once, and the branches come after it. Written into every branch it would be compiled as often */
float sk(vec3 p,out float cav){float h=crust(p,cav);if(soft>.5)h=softy(p,h,cav);return h;}
vec4 surf(vec2 uv){
  float ph=(uv.x-.5)*6.2831853,th=ph-.5*sin(ph);vec2 d=vec2(sin(th),cos(th));float f=rip(d),cav=1.,o=-side;vec3 P,S=vec3(f,d),n=vec3(0.);
  if(uv.y<.62){float a=uv.y/.62,al=1.5707963*mix(a,1.-(1.-a)*(1.-a),.72),s=sin(al),c=cos(al);S=vec3(side*c+f*pow(s,9.),s*d);n=normalize(vec3(side*c,s*d));}
  float c0,h=sk(S,c0);
  if(uv.y<.62){P=S+n*h;cav=c0;}
  else{
    if(uv.y<.70){float a=(uv.y-.62)/.08,g=((vn(vec3(d*38.,a*4.))-.5)*.05+(vn(vec3(d*90.,a*9.))-.5)*.022)*mix(1.,.35,soft);float r=mix(1.+h,.905,a);P=vec3(f+(g+o*.014)*sin(3.14159*a),r*d);cav=mix(c0,1.,a);}
    else{float a=(uv.y-.70)/.30,r=mix(.905,.80,a),nn=vn(vec3(d*3.2,7.)),pk=pow(vn(vec3(d*7.5,2.)),3.);float b=pow(sin(3.14159*min(a*1.18,1.)),.62);
      P=vec3(f*(1.-a)+o*(b*(.034+.045*nn+.075*pk)-.13*smoothstep(.68,1.,a)),r*d);P+=.010*(vec3(vn(vec3(d*22.,a*2.)),vn(vec3(d*22.,a*2.+4.)),vn(vec3(d*22.,a*2.+8.)))-.5);cav=1.;}}
  return vec4(P,cav);}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){
  vec4 c=soft>.5?softSkin(P,cav,ao):crustSkin(P,cav,ao);
  if(uv.y>.62){float a=(uv.y-.62)/.08,g=vn(P*46.);vec3 cr=mix(vec3(.10,.034,.014),vec3(.22,.09,.036),g);c=mix(c,vec4(cr,.62),smoothstep(0.,.35,a));}
  if(uv.y>.692){float a=(uv.y-.70)/.30,sm=smoothstep(.26,.0,a+.26*(vn(P*13.)-.5))*.85+.14*smoothstep(.5,.9,vn(P*21.))*smoothstep(.8,.1,a);vec3 m=mix(vec3(.84,.66,.47),vec3(.90,.81,.68),ao);c=mix(c,vec4(mix(m,vec3(.24,.10,.045),sm),mix(.34,.6,sm)),smoothstep(.692,.712,uv.y));}
  return c;}`;
const FILL = `
vec3 lump(vec3 p){return wor(p*8.5+.4*vec3(vn(p*6.),vn(p*6.+7.),vn(p*6.+13.)));}
/* short toasted threads, thrown in */
float shred(vec2 p,float s,float k){vec2 g=p*s,i=floor(g),f=fract(g);float m=0.;for(int n=0;n*3<CELLS;n++){vec2 c=vec2(n/3-1,n%3-1);vec3 o=h33(vec3(i+c,k));float a=o.z*6.2832;vec2 u=vec2(cos(a),sin(a)),d=f-c-o.xy;float t=clamp(dot(d,u),-.78,.78);vec2 e=d-u*t+vec2(-u.y,u.x)*(t*t-.25)*(o.x-.5)*.9;m=max(m,(.55+.45*o.y)*sqrt(max(0.,1.-dot(e,e)/.0042)));}return m;}
float nest(vec2 r){return max(shred(r,7.5,3.)*smoothstep(.30,.60,vn(vec3(r*3.4,4.))),max(shred(r+.3,9.,17.)*smoothstep(.36,.66,vn(vec3(r*3.1,14.))),shred(r+.7,11.,29.)*.8));}
/* the cream as a spoon leaves it: broad strokes laid over each other */
float spoon(vec2 r){vec2 q=r+.22*vec2(vn2(r*1.9+3.)-.5,vn2(r*1.9+8.)-.5);float a=vn(vec3(q*mat2(.8,.6,-.6,.8)*vec2(1.3,4.2),1.)),b=vn(vec3(q*mat2(.5,-.866,.866,.5)*vec2(1.5,4.8),6.));return max(smoothstep(.15,.85,a),smoothstep(.25,.95,b)*.9);}
vec4 surf(vec2 uv){
  vec2 r=(uv-.5)*1.92;float l=length(r);if(l>.90){r*=.90/l;l=.90+.05*(l-.90);}vec3 p=vec3(r,.0);vec3 w=lump(p);float nut=step(.92,w.z)*(1.-smoothstep(.12,.55,w.x));
  float fb=nest(r),sp=spoon(r);
  float h=.035+.10*(vn(vec3(r*2.2,1.))-.5)+.105*sp+.030*(1.-smoothstep(.1,.75,w.x))+nut*.040+fb*.013+(vn(vec3(r*60.,3.))-.5)*.0035;
  h-=.34*smoothstep(.75,.88,l)+.03;return vec4(h,r.y,r.x,mix(.62,1.,smoothstep(0.,.6,sp+fb*.5)));}
vec4 skin(vec2 uv,vec3 P,float cav,float ao){
  vec2 r=(uv-.5)*1.92;vec3 w=lump(vec3(r,0.));float nut=step(.92,w.z)*(1.-smoothstep(.12,.55,w.x)),fb=nest(r),sp=spoon(r);
  vec3 g=mix(vec3(.20,.23,.05),vec3(.40,.46,.13),ao*(.35+.65*sp));g=mix(g,vec3(.52,.56,.22),smoothstep(.55,.95,vn(vec3(r*7.,8.))*.5+sp*.5)*.5);g=mix(g,vec3(.30,.26,.07),smoothstep(.70,.85,vn(vec3(r*38.,4.)))*.55);
  g=mix(g,mix(vec3(.16,.21,.035),vec3(.36,.38,.07),vn(vec3(r*30.,4.))),nut);g=mix(g,mix(vec3(.60,.33,.085),vec3(.84,.58,.24),vn(vec3(r*17.,5.))),smoothstep(.15,.7,fb)*.80);
  return vec4(g*mix(.55,1.,ao),mix(.34,.24,sp)+.22*smoothstep(.3,.6,fb));}`;
export { CRUST, SOFT };
/** three numbers for every corner point laid out as four, like the ones of a thread (tubes.js): then one state of the graphics card serves both */
const wide = a => { const n = a.count, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) b[i * 4 + k] = a.array[i * 3 + k]; return new THREE.BufferAttribute(b, 4); };
/** raw: with the crust it has before it turns soft (pages 1, 3, 4); full: with cream and kadaif (the pages where it stands open) */
export function makeCookie(gl, raw = true, full = true) {
  const q = 1024, sh = (s, soft) => bake(gl, { bare: !soft, glsl: SHELL, tex: [q * 2, q], grid: [330, 230], wrap: true, flip: s < 0, uniforms: { side: { value: s }, soft: { value: soft } } });
  const rough = raw ? [sh(-1, 0), sh(1, 0)] : [], bl = sh(-1, 1), br = sh(1, 1), bf = full && bake(gl, { glsl: FILL, tex: [1280, 1280], grid: [190, 190], flip: true, reach: 30, occ: 2.0 });
  const uMicro = { value: 0 }, uGlowIn = { value: 0 }, uGrow = { value: 1 }, uSoft = { value: 1 }, uPale = { value: 0 };
  const mk = (b, hard) => { if (hard) b.geo.setAttribute('aA', wide(hard.geo.attributes.position));
    const m = new THREE.Mesh(b.geo, edible({ kind: 'shell', baked: b, sss: .0, uniforms: { uGlowIn, uMicro, uSoft, uPale, ...(hard ? { tN2: { value: hard.tN }, tA2: { value: hard.tA } } : {}) } })); m.castShadow = m.receiveShadow = true; return m; };
  const mf = full && edible({ kind: 'fill', baked: bf, sss: .26, sssTint: '#f6f6c4' });
  const root = new THREE.Group(), L = new THREE.Group(), R = new THREE.Group(); root.add(L, R);
  const l = mk(bl, rough[0]), r = mk(br, rough[1]); L.add(l); R.add(r); if (full) { const fl = new THREE.Mesh(bf.geo, mf), fr = new THREE.Mesh(bf.geo, mf); fl.receiveShadow = fr.receiveShadow = true; fr.rotation.set(1.9, Math.PI, 0, 'YXZ'); L.add(fl); R.add(fr); }
  // toasted kadaif: hair-thin threads of dough, lying in tufts that point one way, most of them sunk in the cream
  const rnd = seeded(34), curls = [0, 1, 2].map(k => { const pts = []; for (let i = 0; i <= 5; i++) { const s = i / 5; pts.push(new THREE.Vector3((s - .5) * .34, Math.sin(s * 3.1 + k) * (.05 + k * .018), Math.cos(s * (4 + k)) * .030)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, .0052, 4); });
  const gold = edible({ kind: 'grain', rough: .46, sss: .26, sssTint: '#ffd9a0' });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), C = new THREE.Color(), kad = [];
  const golds = ['#dba24c', '#eabf72', '#c98f3e', '#e3b060', '#f0cd8c'];
  if (full) [L, R].forEach((H, h) => { const N = 396, per = N / 3, ims = curls.map(g => { const im = new Many(g, gold, per); im.receiveShadow = true; im.frustumCulled = false; H.add(im); kad.push(im); return im; }); let tuft = 0, a = 0, ro = 0, ang = 0, left = 0;
    for (let i = 0; i < N; i++) { if (!left) { left = 6 + Math.floor(rnd() * 5); a = rnd() * 6.283; ro = Math.sqrt(rnd()) * .76; ang = rnd() * 3.14159; tuft++; } left--; const y = ro * Math.sin(a) + (rnd() - .5) * .16, z = ro * Math.cos(a) + (rnd() - .5) * .16, up = i % 5 < 2; E.set(ang + (rnd() - .5) * .5, (rnd() - .5) * (up ? .9 : .3), 1.5708 + (rnd() - .5) * (up ? .7 : .25), 'XYZ'); V.set((h ? -1 : 1) * ((up ? .115 : .080) + rnd() * .05 - .25 * Math.max(0, Math.hypot(y, z) - .70)), y, z); Sc.setScalar(.7 + rnd() * .75); M.compose(V, Q.setFromEuler(E), Sc); const im = ims[i % 3], j = Math.floor(i / 3); im.setMatrixAt(j, M); im.setColorAt(j, C.set(golds[Math.floor(rnd() * 5)])); } });
  return { root, L, R, uMicro, uGlowIn, uGrow, uSoft, uPale, curls, gold, bl, br, bf, shellMat: l.material, fillMat: mf, golds, kad };
}
/** an irregular crumb */
const crumbs = {};
export function crumbGeo(seed = 1, d = 1) { const id = seed + ',' + d; if (crumbs[id]) return crumbs[id]; const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, m = new Map(), r = seeded(seed); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!m.has(k)) m.set(k, .68 + r() * .5); const f = m.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * .82, p.getZ(i) * f); } g.computeVertexNormals(); const n = g.attributes.normal, a = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), v = a.get(k) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); a.set(k, v); } for (let i = 0; i < p.count; i++) { const v = a.get(key(i)), l = Math.hypot(...v) || 1; n.setXYZ(i, v[0] / l * .7 + n.getX(i) * .3, v[1] / l * .7 + n.getY(i) * .3, v[2] / l * .7 + n.getZ(i) * .3); } return crumbs[id] = g; }
