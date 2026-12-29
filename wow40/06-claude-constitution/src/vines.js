// vines.js : ivy that grows along drawn paths. The path lives in a flat drawing (x, y, height); `map` (glsl) folds that drawing into the world.
import { THREE, U, COMMON, SHF, V3 } from './core.js';
const TUBE = map => `attribute vec3 aC,aD;attribute vec4 aR;uniform float uGrow,uTime2;varying vec3 vP,vN;varying float vS;varying float vYoung;${map}
void body(){float g=uGrow-aR.w;float r=aR.z*smoothstep(0.,150.,g)*(.55+.45*smoothstep(100.,900.,g));vec3 P=mapP(aC),Q=mapP(aD);
 vec3 T=normalize(Q-P+vec3(1e-4,0.,0.));vec3 A=normalize(cross(T,abs(T.z)<.9?vec3(0.,0.,1.):vec3(0.,1.,0.))),B=cross(A,T);
 vec3 n=A*aR.x+B*aR.y;vN=n;vP=P+n*(g<=0.?0.:max(r,.25));vS=aR.w;vYoung=1.-smoothstep(0.,420.,g);}`;
const LEAF = map => `attribute vec3 iC;attribute vec4 iA;attribute vec4 iS;uniform float uGrow,uTime2;varying vec3 vP,vN;varying vec2 vQ;varying vec3 vTint;${map}
void body(){float g=(uGrow-iS.x)/210.;float k=g<=0.?0.:1.-pow(1.-clamp(g,0.,1.),3.)*cos(clamp(g,0.,1.)*7.);k*=step(.001,g);
 float sw=sin(uTime2*1.1+iS.z*6.28+iC.x*.011)*.5+sin(uTime2*2.3+iS.z*17.)*.25;
 vec3 e=vec3(1.5,0.,0.);vec3 P=mapP(iC),X=normalize(mapP(iC+e.xyy)-P),Y=normalize(mapP(iC+e.yxy)-P),Z=normalize(cross(X,Y));
 float az=iA.x+sw*.06,tl=iA.y+(1.-clamp(g,0.,1.))*1.1+sw*.07,ro=iA.z+sw*.05;
 vec3 d=X*sin(az)+Y*cos(az),sd=X*cos(az)-Y*sin(az);vec3 l=d*cos(tl)+Z*sin(tl),n=Z*cos(tl)-d*sin(tl);vec3 s2=sd*cos(ro)+n*sin(ro);n=n*cos(ro)-sd*sin(ro);
 float z=iA.w*k;vP=P+(s2*position.x+l*position.y+n*position.z)*z;vN=s2*normal.x+l*normal.y+n*normal.z;vQ=vec2(position.x,position.y);vTint=vec3(iS.y,iS.z,1.-smoothstep(.6,3.6,g));}`;
const TF = COMMON + `varying vec3 vP,vN;varying float vS,vYoung;void main(){vec3 N=normalize(vN);vec3 d=uCam-vP;float dist=length(d);vec3 V=d/dist;float n=texture2D(tN,vec2(vS/60.,dot(N,vec3(.3)))).r;
 vec3 b=mix(vec3(.105,.085,.042),vec3(.16,.24,.06),vYoung)*(.6+.8*n);float su=sunlit(vP,3.);float nl=max(dot(N,uL),0.);vec3 c=b*(uSun*nl*su+mix(uBounce,uAmb,N.z*.5+.5));c+=uSun*su*nl*ggx(max(dot(N,normalize(V+uL)),0.),.4)*.03;gl_FragColor=vec4(haze(c,vP),coc(dist));}`;
const LF = COMMON + `varying vec3 vP,vN;varying vec2 vQ;varying vec3 vTint;
float seg(vec2 p,vec2 a,vec2 b,out float t){vec2 e=b-a;t=clamp(dot(p-a,e)/dot(e,e),0.,1.);return length(p-a-e*t);}
void main(){vec3 N=normalize(vN);vec3 d=uCam-vP;float dist=length(d);vec3 V=d/dist;float face=dot(N,V)<0.?-1.:1.;vec3 M=N*face;
 vec2 p=vQ-vec2(0.,.22);float t,v=1e3;p.x=abs(p.x);
 v=min(v,seg(p,vec2(0.),vec2(0.,1.),t)-.018*(1.-t));v=min(v,seg(p,vec2(0.),vec2(.62,.56),t)-.013*(1.-t));v=min(v,seg(p,vec2(0.),vec2(.52,-.13),t)-.011*(1.-t));
 for(int i=1;i<4;i++){float f=float(i)*.2;v=min(v,seg(p,vec2(0.,f),vec2(.2,f+.17),t)-.004*(1.-t));v=min(v,seg(p,vec2(.62,.56)*f*1.1,vec2(.62,.56)*f*1.1+vec2(.01,.18),t)-.004*(1.-t));}
 float vein=1.-smoothstep(.0,.014,v);float n=texture2D(tN,vQ*.35+vTint.y).r,n2=texture2D(tN,vQ*1.7+vTint.y).b;
 vec3 old=mix(vec3(.030,.078,.026),vec3(.060,.125,.040),vTint.x),yng=vec3(.17,.27,.055);
 vec3 b=mix(old,yng,clamp(vTint.z*.95+step(.93,vTint.y)*.25,0.,1.))*(.62+.62*n)*(.85+.3*n2);b=mix(b,mix(b*2.6,vec3(.24,.31,.13),.5),vein*.75);
 float edge=smoothstep(.0,.35,v);b*=mix(1.,.82,edge);if(vTint.y>.955)b=mix(b,vec3(.33,.13,.03)*(.6+.7*n2),.55);
 float su=sunlit(vP,5.);float nl=dot(M,uL);
 vec3 c=b*(uSun*max(nl,0.)*su+mix(uBounce,uAmb,M.z*.5+.5)*1.05);
 c+=vec3(1.7,1.75,.45)*b*uSun*max(-nl,0.)*su*(1.-vein*.55)*.62;
 vec3 H=normalize(V+uL);c+=uSun*su*max(nl,0.)*ggx(max(dot(M,H),0.),.36+.2*n2)*.045*(face>0.?1.:.3);
 c+=envc(reflect(-V,M),.6)*.05*pow(1.-max(dot(M,V),0.),2.)*(face>0.?1.:.4);
 gl_FragColor=vec4(haze(c,vP),coc(dist));}`;

/** ivy leaf: petiole + five lobes, folded along the middle, edge slightly waved */
function leafGeo() {
  const A = 34, R = 4, P = [], I = [], lobe = [[0, 1.0, 2.5], [.86, .84, 2.9], [-.86, .84, 2.9], [1.86, .54, 3.0], [-1.86, .54, 3.0]];
  const rad = th => { let s = 0; for (const [a, L, k] of lobe) { let d = Math.abs(th - a); s += Math.pow(L / (1 + k * Math.pow(d, 1.35)), 7); } return Math.pow(s, 1 / 7) * (1 - .82 * Math.pow(Math.abs(th) / Math.PI, 14)); };
  const zz = (x, y, th, k) => .20 * Math.abs(x) - .20 * Math.max(0, y) ** 2 - .16 * x * x + .035 * k * Math.sin(th * 7);
  P.push(0, .22, 0); for (let r = 1; r <= R; r++) for (let i = 0; i <= A; i++) { const th = -Math.PI + 2 * Math.PI * i / A, k = Math.pow(r / R, .85), q = rad(th) * k, x = Math.sin(th) * q, y = Math.cos(th) * q; P.push(x, y + .22, zz(x, y, th, k)); }
  const id = (r, i) => 1 + (r - 1) * (A + 1) + i; for (let i = 0; i < A; i++) { I.push(0, id(1, i + 1), id(1, i)); for (let r = 1; r < R; r++) I.push(id(r, i), id(r, i + 1), id(r + 1, i + 1), id(r, i), id(r + 1, i + 1), id(r + 1, i)); }
  const b = P.length / 3; P.push(-.016, 0, .0, .016, 0, 0, .012, .24, .006, -.012, .24, .006); I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** branches: [{ pts: [[x,y,h],...], s0, r0, r1, leaf: {every, size, from} }] */
export class Vines {
  constructor(world, branches, map, uniforms, rnd, o = {}) {
    const C = [], D = [], R = [], I = [], S = o.sides || 6, lc = [], la = [], ls = []; let smax = 0;
    branches.forEach(b => {
      let s = b.s0 || 0; const n = b.pts.length, base = C.length / 3; let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(b.pts[i][0] - b.pts[i - 1][0], b.pts[i][1] - b.pts[i - 1][1]); let acc = 0, nextLeaf = b.leaf ? b.leaf.from ?? 20 : 1e9, side = rnd() < .5 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const p = b.pts[i], q = i < n - 1 ? b.pts[i + 1] : [2 * p[0] - b.pts[i - 1][0], 2 * p[1] - b.pts[i - 1][1], p[2]]; if (i) { const e = Math.hypot(p[0] - b.pts[i - 1][0], p[1] - b.pts[i - 1][1], p[2] - b.pts[i - 1][2]); s += e; acc += e; }
        const r = b.r0 + (b.r1 - b.r0) * Math.min(1, acc / L);
        for (let k = 0; k < S; k++) { const a = k / S * 6.28318; C.push(...p); D.push(...q); R.push(Math.cos(a), Math.sin(a), r, s); }
        if (i < n - 1) for (let k = 0; k < S; k++) { const k2 = (k + 1) % S, a = base + i * S; I.push(a + k, a + S + k, a + k2, a + k2, a + S + k, a + S + k2); }
        if (acc >= nextLeaf && i < n - 1) { const dir = Math.atan2(q[0] - p[0], q[1] - p[1]), u = acc / L, sz = b.leaf.size * (.55 + .8 * rnd()) * (1.12 - .72 * u * u); lc.push(p[0], p[1], p[2] + r * .5); la.push(dir + side * (.75 + rnd() * .75), .12 + rnd() * .5, (rnd() - .5) * .7, sz); ls.push(s, rnd(), rnd(), 0); side = -side; nextLeaf = acc + b.leaf.every * (.6 + rnd() * .8); }
      }
      // the young tip carries two small leaves
      if (b.leaf) { const p = b.pts[n - 1], q = b.pts[n - 2], dir = Math.atan2(p[0] - q[0], p[1] - q[1]); for (const k of [-.5, .4]) { lc.push(p[0], p[1], p[2]); la.push(dir + k, .5, 0, b.leaf.size * .42); ls.push(s - 40, rnd() * .9, rnd() * .9, 0); } }
      smax = Math.max(smax, s);
    });
    this.smax = smax; this.u = { ...U, uGrow: { value: 0 }, uTime2: U.uTime, ...uniforms };
    const g = new THREE.BufferGeometry(); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(R, 4)); g.setAttribute('position', g.getAttribute('aC')); g.setIndex(I);
    const lg = leafGeo(); lg.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(lc), 3)); lg.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(la), 4)); lg.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(ls), 4)); lg.instanceCount = lc.length / 3; this.leaves = lc.length / 3;
    const T = TUBE(map), F = LEAF(map), end = 'void main(){body();gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', se = `varying float vH;uniform vec4 uShC;void main(){body();vH=vP.z;vec2 q=vP.xy-uL2.xy/uL2.z*vP.z;gl_Position=vec4((q-uShC.xy)/uShC.zw,.5-vP.z/6000.,1.);}`;
    this.u.uL2 = U.uL; const mk = (v, f, side) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: v, fragmentShader: f, side });
    const add = (geo, m, s) => { const a = new THREE.Mesh(geo, m), b = new THREE.Mesh(geo, s); a.frustumCulled = b.frustumCulled = false; world.scene.add(a); world.shScene.add(b); return [a, b]; };
    this.meshes = [...add(g, mk(T + end, TF, THREE.FrontSide), mk('uniform vec3 uL2;' + T + se, SHF, THREE.DoubleSide)), ...add(lg, mk(F + end, LF, THREE.DoubleSide), mk('uniform vec3 uL2;' + F + se, SHF, THREE.DoubleSide))];
  }
  set(grow) { const on = grow > 0; this.meshes.forEach(m => { m.visible = on; }); this.u.uGrow.value = grow; }
}
