// motes.js : loose fibres for the close-up, dust that the press throws up, motes in the sun. All of it is a function of time.
import { THREE, U, COMMON, V3 } from './core.js';
import { seeded } from './stage.js';
export class Hairs { // short curved cotton fibres that stand up from the sheet
  constructor(world, x, y, n = 150) {
    const r = seeded(5), P = [], N = [], I = [];
    for (let i = 0; i < n; i++) {
      const f = r(), an = r() * 6.28, R = 6 + 190 * f * f + 20 * r(), px = x + Math.cos(an) * R * 1.5, py = y + 30 + Math.sin(an) * R, a = r() * 6.28, L = 10 + r() * 34, h = 1.5 + r() * 9, b = (r() - .5) * 2.5, w = .16 + r() * .34, S = 5, M = 12, base = P.length / 3;
      const at = u => V3(px + Math.cos(a + b * u) * L * (u - .5), py + Math.sin(a + b * u) * L * (u - .5), h * Math.sin(Math.PI * Math.min(1, u * 1.15)) - .4 + (u > .8 ? (u - .8) * h * 1.2 : 0));
      for (let j = 0; j <= M; j++) { const p = at(j / M), q = at(j / M + .01), t = q.sub(p).normalize(), s = V3(0, 0, 1).cross(t).normalize(), o = t.clone().cross(s); for (let k = 0; k < S; k++) { const c = Math.cos(k / S * 6.283), d = Math.sin(k / S * 6.283), v = s.clone().multiplyScalar(c).addScaledVector(o, d), rr = w * (1 - .6 * Math.abs(j / M * 2 - 1) ** 3); P.push(p.x + v.x * rr, p.y + v.y * rr, p.z + v.z * rr); N.push(v.x, v.y, v.z); if (j < M) { const A = base + j * S + k, B = base + j * S + (k + 1) % S; I.push(A, B, A + S, B, B + S, A + S); } } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: 'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: COMMON + `varying vec3 vP,vN;void main(){vec3 N=normalize(vN);vec3 d=uCam-vP;float dist=length(d);vec3 V=d/dist;float su=sunlit(vP,3.);float nl=dot(N,uL);float rim=pow(1.-abs(dot(N,V)),2.);vec3 c=PAPER*(uSun*su*(max(nl,0.)*.34+.06+rim*.42*max(dot(-V,uL)+.6,0.))+uAmb*.8);gl_FragColor=vec4(haze(c,vP),coc(dist));}` }));
    this.m.frustumCulled = false; world.scene.add(this.m);
  }
  show(v) { this.m.visible = v; }
}
export class Dust {
  constructor(world, n, make, col) {
    const a = [], b = []; for (let i = 0; i < n; i++) { const q = make(i); a.push(...q.p, q.size); b.push(...q.v, q.seed); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('b', new THREE.Float32BufferAttribute(b, 4));
    this.u = { ...U, uT: { value: 0 }, uK: { value: 0 }, uMode: { value: 0 }, uPx: { value: 720 }, uC: { value: col || V3(.86, .78, .65) } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `attribute vec4 a,b;uniform float uT,uMode,uPx,uTime;varying float vA;varying vec3 vP;varying float vS;
      void main(){vec3 P;float s=b.w;if(uMode<.5){float k=2.4+s*2.;P=a.xyz+b.xyz*(1.-exp(-k*uT))/k;P.z+=18.*uT-26.*uT*uT*(.3+s);P.xy+=vec2(sin(s*40.+uT*2.),cos(s*70.+uT*1.7))*14.*uT;P.z=max(P.z,1.);vA=smoothstep(0.,.06,uT)*exp(-uT*(1.1+1.6*s));}
      else if(uMode>1.5){float L=1.6+1.6*s,t=fract(uTime/L+s*7.);P=a.xyz+vec3(b.xy*t+vec2(sin(t*9.+s*40.),cos(t*8.+s*21.))*22.*t,b.z*t*1.3+4.);vA=smoothstep(0.,.08,t)*pow(1.-t,1.6);}
      else{float t=uTime*.05*(.5+s)+s*9.;P=a.xyz+vec3(sin(t*3.+s*50.)*60.,cos(t*2.3+s*31.)*50.,sin(t*1.7+s*13.)*40.);vA=.35+.65*pow(.5+.5*sin(uTime*.7+s*60.),4.);}
      vP=P;vS=s;vec4 m=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(a.w*(uMode<.5?1.+uT*2.2:1.)*uPx*projectionMatrix[1][1]*.5/-m.z,1.,220.);}`,
      fragmentShader: COMMON + `varying float vA,vS;varying vec3 vP;uniform float uK,uMode;uniform vec3 uC;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float e=uMode<.5?exp(-r*3.5)*(1.-r):smoothstep(1.,.1,r);float al=e*vA*uK*(uMode<.5?.5:.38);float g=gobo(vP.xy-uL.xy/uL.z*vP.z);vec3 c=uC*(uSun*.34*g+uAmb*.8);if(uMode>1.5){al=smoothstep(1.,.2,r)*vA*uK;gl_FragColor=vec4(uC*al*3.2,0.);return;}gl_FragColor=vec4(c*al,al*(uMode<.5?.8:.5));}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 9; world.scene.add(this.m);
  }
  set(k, t, mode, px) { this.m.visible = k > .003; this.u.uK.value = k; this.u.uT.value = t; this.u.uMode.value = mode; this.u.uPx.value = px; }
}
