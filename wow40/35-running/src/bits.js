/* bits.js : dust and the finishing tape */
import * as THREE from 'three';
import { U, GROUND, LIGHT, lin, LIME, WHITE } from './world.js';
import { seeded } from './stage.js';

/** dust: every speck knows its own path. uB: centre (u, h, s), age ; uV: size of the burst, speed along the run, lift, amount */
export function makeDust(n = 900) {
  const g = new THREE.BufferGeometry(), R = seeded(11), a = new Float32Array(n * 3), b = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const t = R() * 6.283, r = Math.sqrt(R()); a.set([Math.cos(t) * r, Math.pow(R(), 2), Math.sin(t) * r], i * 3); b.set([R(), R(), R(), R()], i * 4); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uB: { value: new THREE.Vector4() }, uV: { value: new THREE.Vector4(1, 1, 1, 1) }, uPx: { value: 1 }, uCol: { value: lin('#F7B59A') }, uLife: { value: 1 } },
    vertexShader: `attribute vec4 b;uniform vec4 uB,uV;uniform float uPx,uLife,uTime;varying float vA;varying float vS;void main(){float t=uB.w/(.35+b.x*.9)/uLife;float e=1.-exp(-t*3.);vec3 p=vec3(uB.x,uB.y,-uB.z)+position*uV.x*(.25+e*(.8+b.y));p.y=uB.y+position.y*uV.z*e*1.6+b.z*.1-0.*t;p.z-=e*uV.y*(.3+b.y);p.x+=sin(uTime*.7+b.w*20.)*.08*uV.x*e;vA=uV.w*(1.-smoothstep(.15,1.,t))*step(0.,uB.w)*(.25+.75*b.z);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vS=b.y;gl_PointSize=clamp(uPx*uV.x*(b.w*b.w*.16+.012)*(1.+t*1.4)/-v.z,1.,220.);}`,
    fragmentShader: LIGHT + `uniform vec3 uCol;varying float vA,vS;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||vA<.004)discard;float a=vA*(1.-r)*(1.-r)*(.25+.5*vS);gl_FragColor=vec4(fin(uCol*(uAmb+uSunC*.9),gl_FragCoord.xy),a);}` }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}

/** a lime tape: first tight across the line, then carried off by nobody */
export function makeTape(FIN) {
  const N = 151, M = 75, g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), nor = new Float32Array((N + 1) * 6), idx = [];
  for (let i = 0; i < N; i++) if (i !== M) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uCol: { value: lin(LIME) }, uFade: { value: 1 } }, transparent: true,
    vertexShader: 'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: LIGHT + 'uniform vec3 uCol;uniform float uFade;varying vec3 vP,vN;void main(){vec3 N=normalize(vN);float k=abs(dot(N,uSun));float back=.35;gl_FragColor=vec4(fin(uCol*(uAmb*2.+uSunC*(.28+.85*k)),gl_FragCoord.xy),uFade);}' });
  const shm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uFade: { value: 1 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -40,
    vertexShader: 'uniform vec3 uSun;void main(){vec3 p=position;p-=uSun*(p.y/uSun.y);p.y=.02;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float uFade;void main(){gl_FragColor=vec4(.235,.062,.05,.8*uFade);}' });
  const m = new THREE.Mesh(g, mat), s = new THREE.Mesh(g, shm); m.frustumCulled = s.frustumCulled = false; m.renderOrder = 5; s.renderOrder = 3;
  const P = new Float32Array((N + 1) * 3), grp = new THREE.Group(); grp.add(s, m);
  /** o: line (s of the finish), u: where the chest meets it, h: its height ; pull: how far the chest has carried it ; e: 0 whole .. 1 two loose halves in the air ; rest: 0..1 fallen ; T: clock ; w: width */
  grp.shape = o => {
    const L = 9.6;
    for (let i = 0; i <= N; i++) {
      const k = i > M ? 1 : 0, l = k ? (i - M - 1) / (N - M - 1) : i / M, p = (k + l) / 2, x0 = (p * 2 - 1) * L, near = Math.exp(-(Math.hypot(x0 - o.u, 1.1) - 1.1) / 2.4), z = o.rest;
      let x = x0, h = o.h, s = o.line + o.pull * near;
      if (o.e > 0) {                                        // two halves: each turns about its own middle and flutters
        const m = (k ? l - .55 : l - .45) * 7.6, a = k ? -1.15 * o.e : 1.0 * o.e, c = k ? [3.6, 3.6, o.line + 5.4] : [-1.6, 4.4, o.line + 2.2], r = m * 1.25 - o.T * 5 + k * 2, y = Math.sin(r) * .75;
        const X = c[0] + Math.cos(a) * m - Math.sin(a) * y, H = c[1] + Math.cos(r * .8) * .6, Q = c[2] + Math.sin(a) * m + Math.cos(a) * y; x += (X - x) * o.e; h += (H - h) * o.e; s += (Q - s) * o.e;
      }
      if (z > 0) { const y = p + (k ? .03 : -.03), ru = 9.1 - 4.4 * y + Math.sin(y * 9.4 + .4) * 1.05, rs = FIN + 1.5 + 9.3 * y + Math.sin(y * 12.2) * .75, rh = .14 + .5 * Math.pow(Math.sin(y * 14 + 1), 2) * (1 + .25 * Math.sin(o.T * 1.3 + i * .05)); x += (ru - x) * z; h += (rh - h) * z * z; s += (rs - s) * z; }
      P[i * 3] = x; P[i * 3 + 1] = h; P[i * 3 + 2] = -s;
    }
    const t = new THREE.Vector3(), up = new THREE.Vector3(), nn = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const a = (i === M + 1 ? i : Math.max(0, i - 1)) * 3, c = (i === M ? i : Math.min(N, i + 1)) * 3; t.set(P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]).normalize(); const tw = Math.sin(i * .11 + o.T * .8) * .9 * o.e + .9 * o.e * (1 - o.rest);
      up.set(0, Math.cos(tw), 0).addScaledVector(nn.set(-t.z, 0, t.x), Math.sin(tw)); up.addScaledVector(t, -up.dot(t)).normalize(); nn.crossVectors(t, up);
      for (let k = 0; k < 2; k++) { const e = (k - .5) * o.w, j = i * 6 + k * 3; pos[j] = P[i * 3] + up.x * e; pos[j + 1] = Math.max(.03, P[i * 3 + 1] + up.y * e); pos[j + 2] = P[i * 3 + 2] + up.z * e; nor[j] = nn.x; nor[j + 1] = nn.y; nor[j + 2] = nn.z; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  grp.fade = f => { mat.uniforms.uFade.value = shm.uniforms.uFade.value = f; grp.visible = f > .003; };
  return grp;
}
