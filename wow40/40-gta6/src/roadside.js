/* roadside.js : rail along the sea, low plants. */
import * as THREE from 'three';
import { mat, U, uS0 } from './base.js';
import { seeded } from './stage.js';
/** the beam (one long strip that slides along with the camera) and its posts: one program, aI says which */
export function buildRail(scene) {
  const g = new THREE.PlaneGeometry(1, 1, 6, 160); g.rotateX(-Math.PI / 2); g.translate(0, 0, -.5); const N = 90, inst = (src, ids) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', src.attributes.position); q.setAttribute('normal', src.attributes.normal); q.setIndex(src.index); q.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(ids), 1)); q.instanceCount = ids.length; return q; };
  const m = mat(`attribute float aI;uniform float uS0;varying vec3 vP,vN,vO;varying float vK;float zone(float s){return max(step(18.,s)*step(s,1040.),max(step(5480.,s)*step(s,5500.),step(6330.,s)*step(s,6900.)));}
void main(){float s;vec3 p;vN=normal;if(aI<-99.){float z=-position.z,u=position.x+.5;s=uS0-14.+z*z*700.;vK=-9.;vO=vec3(u,0.,0.);p=vec3(-9.1+.07*abs(sin(u*6.283)),.46+u*.36,-s);}
 else{float i=floor(uS0/4.)+aI;s=i*4.;vK=mod(i,3.);vO=position;p=position+vec3(-9.22,.42,-s);}p.y-=20.*(1.-zone(s));p=bend(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying vec3 vP,vN,vO;varying float vK;void main(){vec3 c;if(vK<-5.){float k=cos(vO.x*6.283*2.);vec3 N=normalize(vec3(1.,k*.9,0.)),V=normalize(uCam-vP),al=vec3(.20,.15,.20)*(.6+.6*texture2D(uNoise,vP.zy*vec2(.1,.7)).r),R=reflect(-V,N);c=al*(ambient(N)*1.3+lights(vP,N,.2))+(.05+.5*pow(max(1.-max(dot(N,V),0.),0.),4.))*mix(uHorS,uMid,clamp(R.y,0.,1.))*uSky*.6;}
 else{c=vec3(.05,.03,.05)*(ambient(vN)*2.+lights(vP,vN,.2));if(vK<.5&&vO.y>.30&&vO.z>.0)c+=vec3(1.6,.45,.16);}c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, { uS0 });
  for (const q of [inst(g, [-100]), inst(new THREE.BoxGeometry(.12, .9, .14), Array.from({ length: N }, (_, i) => i - 4))]) { const me = new THREE.Mesh(q, m); me.frustumCulled = false; scene.add(me); }
}
export function agaveGeo(seed) {
  const R = seeded(seed), P = [], N = [], C = [], I = []; const v = (p, n, c) => { P.push(...p); N.push(...n); C.push(...c); return P.length / 3 - 1; };
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + R(), el = .25 + 1.1 * (i / 26) + R() * .15, L = 1.1 + R() * .5, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx; let p = null; for (let k = 0; k <= 4; k++) { const u = k / 4, r = u * L * Math.cos(el), y = u * L * Math.sin(el) - .22 * u * u * L, w = .085 * (1 - u) * (1 + 1.4 * u); const A = v([dx * r - sx * w, y, dz * r - sz * w], [0, 1, 0], [.4 + .5 * u, 0, 0, 1]), B = v([dx * r + sx * w, y, dz * r + sz * w], [dx * .5, .8, dz * .5], [.4 + .5 * u, 0, 0, 1]); if (p) I.push(p[0], p[1], A, p[1], B, A); p = [A, B]; } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}
