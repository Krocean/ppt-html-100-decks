// lattice.js : one set of slats, riveted like an expanding fence. Shut and rolled up it is a cage, opened out it is a trellis.
import { THREE, U, COMMON, SHF, V3 } from './core.js';
import { Vines } from './vines.js';
export const P = 20, Q = 6, A = 97;
export const MAP = /* glsl */`
uniform vec4 uLat; // x, y of the foot ; open 0..1 ; rise 0..1
vec3 mapP(vec3 a){float k=uLat.z;float th=mix(.43,.93,k);float W=${(P * A).toFixed(1)}*sin(th);float x=(a.x-${(P * A / 2).toFixed(1)})*sin(th),z=a.y*cos(th);
 float un=smoothstep(.0,.92,k);float H=${(Q * A).toFixed(1)}*cos(th);float kp=6.2832/W*(1.-un);float R=1./max(kp,1e-5);
 float t=clamp((z/H-.62)/.38,0.,1.);float dome=mix(1.,sqrt(max(1.-t*t*.985,0.)),smoothstep(.55,.0,un));
 vec2 c;vec2 n;if(kp<2e-5){c=vec2(x,0.);n=vec2(0.,-1.);}else{float q=x*kp;c=vec2(sin(q)*R,(1.-cos(q))*R);n=vec2(sin(q),-cos(q));c=vec2(0.,R)+(c-vec2(0.,R))*dome;}
 c+=n*a.z;float lean=.10*un;z=max(z,0.)*uLat.w;
 return vec3(uLat.x+c.x,uLat.y+c.y+z*lean,z+2.);}`;
const VS = `attribute vec3 aC,aD;attribute vec4 aX;varying vec3 vP,vN,vO;varying float vS;${MAP}
void body(){vec3 a=mapP(aC),b=mapP(aD);vec3 T=normalize(b-a);vec3 up=normalize(mapP(aC+vec3(0.,0.,4.))-a);vec3 sd=normalize(cross(T,up));up=cross(sd,T);vP=a+sd*aX.x+up*aX.y;vN=sd*aX.z+up*aX.w;vS=length(aC.xy);vO=vec3(aX.x,aC.x+aC.y,aX.y);}`;
const FS = COMMON + `varying vec3 vP,vN,vO;varying float vS;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 d=uCam-vP;float dist=length(d);vec3 V=d/dist;
 float g1=texture2D(tN,vec2(vO.x/50.+vO.z*.03,vO.y/1500.)).r,g2=texture2D(tN,vec2(vO.x/9.+vO.z*.1,vO.y/600.)).b;vec3 b=vec3(.115,.056,.024)*(.45+.8*g1+.35*g2);
 float su=sunlit(vP,17.);float nl=max(dot(N,uL),0.);vec3 c=b*(uSun*nl*su+mix(uBounce,uAmb,N.z*.5+.5)*1.1);vec3 H=normalize(V+uL);c+=uSun*su*nl*ggx(max(dot(N,H),0.),.5)*.05;c+=uSun*su*.08*pow(1.-max(dot(N,V),0.),3.)*max(dot(-V,uL),0.);
 gl_FragColor=vec4(haze(c,vP),coc(dist));}`;
export class Lattice {
  constructor(world, rnd) {
    this.u = { ...U, uLat: { value: new THREE.Vector4(0, 0, 1, 1) } };
    const C = [], D = [], X = [], I = [];
    const bar = (p0, q0, p1, q1, h) => { const n = Math.max(4, Math.ceil(Math.hypot(p1 - p0, q1 - q0) * 5)), w = 8.5, t = 3.6, sec = [[-w, -t, 0, -1], [w, -t, 0, -1], [w, -t, 1, 0], [w, t, 1, 0], [w, t, 0, 1], [-w, t, 0, 1], [-w, t, -1, 0], [-w, -t, -1, 0]], base = C.length / 3; const ex = .16;
      const L = Math.hypot(p1 - p0, q1 - q0), dx = (p1 - p0) / L, dy = (q1 - q0) / L; if (q0 > 0) { p0 -= dx * ex; q0 -= dy * ex; } p1 += dx * ex; q1 += dy * ex;
      for (let i = 0; i <= n; i++) { const u = i / n, a = [mix(p0, p1, u) * A, mix(q0, q1, u) * A, h], b = [mix(p0, p1, u + .02) * A, mix(q0, q1, u + .02) * A, h]; for (const s of sec) { C.push(...a); D.push(...b); X.push(...s); } if (i < n) for (let k = 0; k < 4; k++) { const a0 = base + i * 8 + k * 2, b0 = a0 + 1; I.push(a0, b0, a0 + 8, b0, b0 + 8, a0 + 8); } } };
    for (let c = -Q; c <= P; c += 2) { const p0 = Math.max(0, c), p1 = Math.min(P, c + Q); if (p1 > p0) bar(p0, p0 - c, p1, p1 - c, 5.5); }
    for (let c = 0; c <= P + Q; c += 2) { const p0 = Math.min(P, c), p1 = Math.max(0, c - Q); if (p0 > p1) bar(p0, c - p0, p1, c - p1, -5.5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('position', g.getAttribute('aC')); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('aX', new THREE.Float32BufferAttribute(X, 4)); g.setIndex(I);
    this.u.uL2 = U.uL; const mk = (v, f, s) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: v, fragmentShader: f, side: s });
    this.m = new THREE.Mesh(g, mk(VS + 'void main(){body();gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', FS, THREE.DoubleSide)); this.s = new THREE.Mesh(g, mk(`uniform vec3 uL2;uniform vec4 uShC;varying float vH;` + VS + 'void main(){body();vH=vP.z;vec2 q=vP.xy-uL2.xy/uL2.z*vP.z;gl_Position=vec4((q-uShC.xy)/uShC.zw,.5-vP.z/6000.,1.);}', SHF, THREE.DoubleSide));
    this.m.frustumCulled = this.s.frustumCulled = false; world.scene.add(this.m); world.shScene.add(this.s);
    // ivy: up the slats, from crossing to crossing
    const br = []; const climb = (p, q, s0, steps, sz) => { const pts = []; let x = p, y = q, dx = rnd() < .5 ? 1 : -1, h = 10; for (let i = 0; i < steps; i++) { if (y >= Q - .02 && i) { dx = rnd() < .5 ? 1 : -1; } let dy = y >= Q - .5 ? -1 : y < .5 ? 1 : rnd() < .72 ? 1 : -1; if (rnd() < .3) dx = -dx; if (x + dx < 0 || x + dx > P) dx = -dx; for (let j = 0; j < 9; j++) { const u = j / 9, w = Math.sin(u * Math.PI * 2 + i) * .07; pts.push([(x + dx * u + w) * A, Math.max(0, (y + dy * u - w)) * A, 13 * Math.cos(u * Math.PI + i * Math.PI) + 5]); } x += dx; y += dy; } br.push({ pts, s0, r0: 6, r1: 1.7, leaf: { every: 27, size: sz, from: 16 } }); };
    for (const [p, st, sz] of [[1, 12, 50], [3, 9, 44], [6, 12, 54], [7, 7, 40], [10, 13, 52], [13, 10, 46], [15, 13, 54], [18, 11, 50], [19, 8, 42]]) climb(p, 0, rnd() * 160, st, sz);
    this.vines = new Vines(world, br, MAP, { uLat: this.u.uLat }, rnd);
  }
  set(on, x, y, open, rise, grow) { this.m.visible = this.s.visible = on; this.u.uLat.value.set(x, y, open, rise); this.vines.set(on ? grow : 0); }
}
const mix = (a, b, u) => a + (b - a) * u;
