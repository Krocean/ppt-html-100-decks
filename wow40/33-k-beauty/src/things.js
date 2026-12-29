/* things.js : grains of rice, red beans and a ginseng root (page 4), white tubes (page 7). */
import * as THREE from 'three';
import { seeded } from './stage.js';
const setA = (g, n, a, s) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a, s));
/** the open book: rice is the paper, beans are the lines of writing */
export function book(W) {
  const rnd = seeded(33), G = new THREE.Group(), PW = 3.3, PH = 5.1, un = { uOut: { value: 0 }, uWhirl: { value: new THREE.Vector4() }, uPk: { value: new THREE.Vector4() }, uSink: { value: 0 } };
  const vhead = `attribute vec4 iA,iB;uniform float uOut,uSink,uTime;uniform vec4 uWhirl,uPk;varying float vS;mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`;
  const vert = `vS=iB.x;p*=iB.y;float cs=cos(iB.z),sn_=sin(iB.z);p.xy=vec2(p.x*cs-p.y*sn_,p.x*sn_+p.y*cs);n.xy=vec2(n.x*cs-n.y*sn_,n.x*sn_+n.y*cs);`;
  const vpost = `vec3 c=iA.xyz;float ed=iA.w;float a=iB.w;
c.xy+=vec2(sin(uTime*.35+a*40.),cos(uTime*.3+a*31.))*(.03+.42*ed*ed);c.z+=.05*sin(uTime*.7+a*20.)*(1.+ed*2.);
c.xy+=normalize(c.xy-vec2(3.,0.)+1e-3)*ed*ed*(1.1+2.*a)*(1.+.12*sin(uTime*.4+a*9.));
float o=smoothstep(a*.45,a*.45+.55,uOut);c.xy+=(vec2(cos(a*61.),sin(a*61.))*3.2+vec2(0.,2.))*o;c.z+=o*7.;
vec2 q=c.xy-uPk.xy;float d=length(q);float k=uPk.z*exp(-d*d*.34);c.xy=uPk.xy+r2(k*2.6)*q*(1.+k*.35);c.z+=k*.5;
vec2 w=c.xy-uWhirl.zw;float r=length(w);float t=uWhirl.x;float sp=smoothstep(a*.25,.70+a*.30,t);w=r2((uWhirl.y*2.2)/(.6+r*.30))*w*(1.-sp*.985);c.xy=uWhirl.zw+w;c.z-=3.*t*exp(-dot(w,w)*.10);float sc=(1.-smoothstep(.62,1.,sp))*(1.-smoothstep(.6,1.,o));
vP=c+(vP)*sc*(1.);`;
  const mk = (geo, list, col, o) => { const g = new THREE.InstancedBufferGeometry().copy(geo); g.instanceCount = list.length; const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4); list.forEach((l, i) => { A.set(l.slice(0, 4), i * 4); B.set(l.slice(4, 8), i * 4); }); setA(g, 'iA', A, 4); setA(g, 'iB', B, 4); const m = new THREE.Mesh(g, W.solid({ col, vhead, vert, vpost, head: 'varying float vS;', uniforms: un, side: THREE.FrontSide, ...o })); m.frustumCulled = false; G.add(m); return m; };
  const rice = [], bean = [], edge = (x, y) => { const e = Math.max(0, (x - 1.1) / PW * .95 - .25 + (-y) / PH * .75); return Math.min(1, e * e * 1.6 * (.4 + rnd())); };
  const pg = x => .06 + 1.05 * (1 - Math.exp(-x * 5)) * Math.exp(-x * .62);
  for (const s of [-1, 1]) for (let y = -PH / 2; y < PH / 2; y += .092) for (let x = .10; x < PW; x += .27) {
    const X = s * (x + (Math.round((y + 9) / .092) % 2) * .135) + (rnd() - .5) * .04, Y = y + (rnd() - .5) * .03, z = pg(x);
    rice.push([X, Y, z, s > 0 ? edge(x, y) : Math.max(0, .5 - x * .0 - (x < PW - .4 ? 9 : 0)) * rnd(), rnd(), .92 + rnd() * .2, (rnd() - .5) * .34, rnd()]);
  }
  for (const s of [-1, 1]) for (let c = 0; c < 5; c++) { const x = .58 + c * .60; let y = PH / 2 - .48; while (y > -PH / 2 + .35) { const n = 2 + (rnd() * 3 | 0), h = .36; for (let k = 0; k < n; k++) bean.push([s * x + (rnd() - .5) * .17, y - rnd() * h * .8, pg(x) + .13, s > 0 ? edge(x, y) : 0, rnd(), .85 + rnd() * .4, rnd() * 6.3, rnd()]); y -= h + .07; if (rnd() < .05) y -= .45; } }
  const rg = new THREE.IcosahedronGeometry(1, 1); rg.scale(.160, .058, .050); const bg = new THREE.IcosahedronGeometry(1, 2); bg.scale(.098, .070, .066);
  mk(rg, rice, [.98, .90, .78], { gloss: .55, sss: .10, frag: 'alb*=mix(.93,1.05,vS);ao=mix(.62,1.,smoothstep(-.6,.5,N.z));' });
  mk(bg, bean, [.30, .035, .040], { gloss: .95, frag: 'alb*=mix(.75,1.35,vS);ao=mix(.5,1.,smoothstep(-.7,.4,N.z));' });
  /* the root: a body, four limbs, hair */
  const root = [], tube = (pts, r0, r1, seg, rad, wob) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, 1, rad), P = g.attributes.position, pt = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, pt); const u = i / seg, r = (r0 + (r1 - r0) * Math.pow(u, .7)) * (1 + wob * (Math.sin(u * 46) * .25 + Math.sin(u * 19 + 1) * .5)) * (u < .04 ? .55 + u * 11 : 1); for (let k = 0; k <= rad; k++) { const n = i * (rad + 1) + k; P.setXYZ(n, pt.x + (P.getX(n) - pt.x) * r, pt.y + (P.getY(n) - pt.y) * r, pt.z + (P.getZ(n) - pt.z) * r); } } g.computeVertexNormals(); root.push(g); };
  tube([[-.05, 2.5, .8], [.02, 1.7, .8], [-.05, .8, .8], [.05, 0, .75], [.0, -.5, .7]], .30, .36, 60, 14, .10);
  tube([[.0, -.4, .7], [.45, -1.2, .7], [.55, -2.1, .65], [1.0, -2.9, .55], [1.1, -3.5, .4]], .25, .035, 50, 10, .10);
  tube([[-.02, -.3, .7], [-.35, -1.2, .7], [-.32, -2.0, .65], [-.75, -2.8, .55], [-.70, -3.5, .4]], .24, .03, 50, 10, .10);
  tube([[.15, .6, .75], [.7, .2, .75], [1.0, -.5, .7], [1.55, -.9, .6]], .13, .02, 34, 8, .12);
  tube([[-.15, .9, .75], [-.75, .6, .75], [-1.0, .0, .7], [-1.6, -.3, .6]], .12, .02, 34, 8, .12);
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, y = -1.4 - rnd() * 2, x = s * (.35 + (-y - 1.4) * .3), a = rnd() * 1.4 - .3; tube([[x, y, .55], [x + s * .3 * (1 - a), y - .3 - rnd() * .2, .5], [x + s * (.5 + rnd() * .5), y - .5 - rnd() * .5, .4]], .022, .006, 12, 4, 0); }
  const rm = W.solid({ col: [.82, .50, .25], gloss: .45, sss: .06, uniforms: un, vhead: 'uniform float uOut,uTime;uniform vec4 uWhirl;mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}', vpost: 'vec3 c=vP;c.x+=.05*sin(c.y*1.3+uTime*.5);c.z+=uOut*uOut*9.;c.y+=uOut*2.;vec2 w=c.xy-uWhirl.zw;float r=length(w);float sp=smoothstep(.05,.75,uWhirl.x);w=r2((uWhirl.y*2.2)/(.6+r*.30))*w*(1.-sp*.97);c.xy=uWhirl.zw+w;c.z-=4.*uWhirl.x*exp(-dot(w,w)*.10)+sp*2.;vP=c;', frag: 'float rg=vn(vec2(vP.y*9.,vP.x*3.));alb*=mix(.72,1.12,rg);alb=mix(alb,vec3(.45,.17,.07),smoothstep(.75,.95,vn(vec2(vP.y*16.,vP.x*2.+4.)))*.6);ao=mix(.55,1.,smoothstep(-.5,.5,N.z));' });
  root.forEach(g => { g.scale(.86, .86, .8); g.rotateZ(-.16); g.translate(4.75, .1, -.15); const m = new THREE.Mesh(g, rm); m.frustumCulled = false; G.add(m); });
  W.scene.add(G); G.un = un; G.visible = false; return G;
}
/** 29 x 20 = 580, spaced so that the head of every one is on the screen */
export const TUBE = { dx: .58, dy: .54, y0: 1.2, fan: .018, h: 1.95 * .54 };
/** a plain white tube, standing on its cap. axis = z, length 1, radius .17 */
function tubeGeo(ns, nr, ch = .15, cr = .135, fl = .085, few = false) {
  const P = [], I = [], U = [], add = (z, rx, ry, u) => { for (let k = 0; k <= nr; k++) { const a = k / nr * Math.PI * 2; P.push(Math.cos(a) * rx, Math.sin(a) * ry, z); U.push(k / nr, u); } };
  if (few) { add(0, .0001, .0001, -1); add(0, cr, cr, -1); add(ch, cr, cr, -1); add(ch + .004, cr - .012, cr - .012, 0); add(ch + .02, .165, .165, 0); add(ch + .04, .172, .172, .02); }   // small and far: no fine edges to see
  else { add(0, 0.0001, .0001, -1); add(0, cr - .01, cr - .01, -1); add(.012, cr, cr, -1); add(ch, cr, cr, -1); add(ch + .01, cr - .007, cr - .007, -1); add(ch + .012, cr - .015, cr - .015, 0); add(ch + .02, .165, .165, 0); add(ch + .04, .172, .172, .02); }
  for (let i = 1; i <= ns; i++) { const u = i / ns, q = Math.pow(u, 1.5); add(ch + .04 + (.94 - ch - .04) * u, .172 + fl * q, .172 * (1 - .93 * q), .02 + .9 * u); }
  add(1, .172 + fl, .011, 1); add(1, .0001, .0001, 1); const rows = P.length / 3 / (nr + 1); for (let j = 0; j < rows - 1; j++) for (let k = 0; k < nr; k++) { const a = j * (nr + 1) + k; I.push(a, a + nr + 1, a + 1, a + 1, a + nr + 1, a + nr + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function shelf(W) {
  const G = new THREE.Group(), un = { uPk: { value: new THREE.Vector4() }, uIn: { value: 1 }, uSk: { value: 0 }, uLv: { value: .94 } }, base = tubeGeo(3, 10, .26, .166, .030, true), g = new THREE.InstancedBufferGeometry().copy(base), COL = 29, ROW = 20, N = COL * ROW, A = new Float32Array(N * 4), rnd = seeded(7);
  for (let i = 0; i < N; i++) { const c = i % COL, r = (i / COL) | 0; A.set([((c - (COL - 1) / 2) * TUBE.dx + (r % 2 ? .25 : -.25) * TUBE.dx) * (1 + r * TUBE.fan), TUBE.y0 + r * TUBE.dy, rnd(), r], i * 4); }
  g.instanceCount = N; setA(g, 'iA', A, 4);
  const m = new THREE.Mesh(g, W.solid({ col: [1, .97, .94], gloss: .8, side: THREE.FrontSide, uniforms: un, vhead: 'attribute vec4 iA;uniform vec4 uPk;uniform float uTime,uIn,uSk;varying float vR;', vert: 'vR=iA.z;p*=vec3(1.80,1.80,1.95)*.54;n.z/=1.08;',
    vpost: `vec3 c=vec3(iA.xy,0.);float ph=uTime*.9-iA.x*.22-iA.y*.12;float hop=pow(max(sin(ph),0.),14.)*.30;float d=length(iA.xy-uPk.xy);hop+=uPk.z*exp(-d*d*.8)*(.55+.25*sin(uTime*5.+iA.z*6.));float dl=iA.z*.35+iA.y*.010;float u=clamp((uIn-dl)/.5,0.,1.);float b=1.-pow(1.-u,3.);c.z+=hop-(1.-b)*3.2-uSk*(4.6+iA.z*1.2);float a=(iA.z-.5)*.5+.08*sin(uTime*.6+iA.z*30.)+hop*.3;float cs=cos(a),sn_=sin(a);vP.xy=vec2(vP.x*cs-vP.y*sn_,vP.x*sn_+vP.y*cs);vN.xy=vec2(vN.x*cs-vN.y*sn_,vN.x*sn_+vN.y*cs);vP+=c;`,
    head: 'varying float vR;', frag: 'if(vU.y<-.5){alb=vec3(.86,.30,.055);}float gz=smoothstep(-.1,.62,vP.z);ao=mix(.46,1.,gz);if(vU.y>0.){vec3 tn=vR<.10?vec3(.42,.055,.075):vR<.24?vec3(.92,.42,.24):vR<.46?vec3(1.,.72,.55):vec3(1.,.96,.92);alb=mix(alb,tn,smoothstep(.055,.07,vU.y)*(1.-smoothstep(.22,.235,vU.y)));}' })); m.frustumCulled = false; G.add(m);
  /* the big one in front, lying down; a clear window shows how full it is */
  const big = new THREE.Mesh(tubeGeo(24, 64), W.solid({ col: [1, .975, .95], gloss: .75, uniforms: un, head: 'uniform float uLv;', frag: `if(vU.y<-.5){alb=vec3(.86,.28,.05);alb*=.86+.14*smoothstep(-.3,.3,sin(vU.x*402.));}
float wx=(vU.y-.115)/.70,wy=(vU.x-.122)/.0125;float bx=max(abs(wx-.5)-.5,(abs(wy)-1.)*.022);float inw=smoothstep(.004,-.002,bx);if(vU.y>0.&&inw>0.){float lv=uLv+.006*sin(uTime*1.6+wy*3.);float s=smoothstep(lv+.003,lv-.003,wx);vec3 se=mix(vec3(.95,.40,.06),vec3(.70,.17,.02),smoothstep(-1.,1.,wy)*.7);se+=vec3(.5,.3,.12)*smoothstep(.03,.0,abs(wx-lv))*s;alb=mix(alb,mix(vec3(.93,.80,.72),se,s),inw);alb*=1.-.35*smoothstep(.55,1.,wy)*inw;}ao=mix(.55,1.,smoothstep(-.8,.3,N.z));` }));
  big.frustumCulled = false; G.add(big); G.big = big; W.scene.add(G); G.un = un; G.visible = false; return G;
}
