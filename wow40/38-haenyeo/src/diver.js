// The diver: skinned by 18 matrices, posed by directions ("the left shin points there"), lit only by the sea.
import * as THREE from 'three';
import raw from './diver.bin';
import rig from './diver.json';
import { HEAD } from './water.js';
const NB = 18, V = (x, y, z) => new THREE.Vector3(x, y, z);
let geo = null;
function geometry() {
  if (geo) return geo;
  const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), nv = dv.getUint32(0, true), ni = dv.getUint32(4, true), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), Q = new Float32Array(nv), B = new Float32Array(nv * 4), W = new Float32Array(nv * 4), I = new Uint16Array(ni);
  let o = 8; for (let i = 0; i < nv; i++, o += 18) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = dv.getInt16(o + k * 2, true) / 12000; N[i * 3 + k] = dv.getInt8(o + 6 + k) / 127; } Q[i] = raw[o + 9]; for (let k = 0; k < 4; k++) { B[i * 4 + k] = raw[o + 10 + k]; W[i * 4 + k] = raw[o + 14 + k] / 255; } } for (let i = 0; i < ni; i++, o += 2) I[i] = dv.getUint16(o, true);
  geo = new THREE.BufferGeometry(); const a = (n, d, k) => geo.setAttribute(n, new THREE.BufferAttribute(d, k)); a('position', P, 3); a('normal', N, 3); a('part', Q, 1); a('bi', B, 4); a('bw', W, 4); geo.setIndex(new THREE.BufferAttribute(I, 1)); return geo;
}
const J = rig.joints.map(j => V(...j)), PAR = rig.parents;
const REST = J.map((j, i) => { const kid = PAR.indexOf(i, i + 1); return kid > 0 ? J[kid].clone().sub(j).normalize() : i === 3 ? V(0, 1, 0) : i === 6 || i === 9 ? j.clone().sub(J[i - 1]).normalize() : V(0, -1, .05).normalize(); });
REST[0] = V(0, 1, 0); REST[1] = V(0, 1, 0); REST[2] = V(0, 1, 0);
export class Diver {
  constructor(U, o = {}) {
    this.b = Array.from({ length: NB }, () => new THREE.Matrix4()); this.q = Array.from({ length: NB }, () => new THREE.Quaternion());
    this.pos = V(0, 0, 0); this.rot = new THREE.Quaternion(); this.scale = 1;
    this.u = { uBone: { value: this.b }, uLit: { value: 1 }, uFade: { value: 1 }, uOld: { value: 0 }, uRim: { value: 0 }, uInk: { value: new THREE.Color(.010, .017, .019) } };
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...U, ...this.u }, side: THREE.DoubleSide,
      vertexShader: `attribute float part;attribute vec4 bi,bw;uniform mat4 uBone[${NB}];varying vec3 vP,vN,vR;varying float vK;void main(){mat4 m=uBone[int(bi.x+.5)]*bw.x+uBone[int(bi.y+.5)]*bw.y+uBone[int(bi.z+.5)]*bw.z+uBone[int(bi.w+.5)]*bw.w;vec4 p=m*vec4(position,1.);vP=p.xyz;vN=mat3(m)*normal;vR=position;vK=part;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: HEAD + `varying vec3 vP,vN,vR;varying float vK;uniform vec3 uInk;uniform float uLit,uFade,uOld,uRim;
      void main(){ float sd=lensH(scr()); vec3 n=normalize(vN), v=normalize(uC-vP); if(!gl_FrontFacing) n=-n; if(dot(n,v)<0.&&vK<1.5) n=normalize(n-v*dot(n,v)*1.02);
        vec3 al=uInk; float gl=.35; int k=int(vK+.5);
        if(k==1){ al=vec3(.20,.25,.235); gl=.1; } else if(k==2){ al=vec3(.02,.045,.05)*(1.+.9*smoothstep(.55,.9,abs(fract((vR.x-.11*sign(vR.x))*22.+.5)*2.-1.))); gl=.6; } else if(k==3){ al=vec3(.02,.04,.045); gl=.7; } else if(k==4){ al=vec3(.01,.05,.055); gl=2.2; } else if(k==5){ al=vec3(.10,.115,.115); gl=.5; }
        else { float sm=smoothstep(.0035,.0,abs(abs(vR.x)-.062-.02*vR.y))*step(-.05,vR.y)*step(vR.y,.4); al*=1.+sm*.8; if(uOld>0.){ float fo=.80+.35*texture(tNoi,vR.xy*vec2(3.,2.)+vR.z).x; vec3 scarf=vec3(3.0,.80,.70)*fo, top=vec3(1.35,.36,.32)*fo; float hd=smoothstep(.565,.58,vR.y), tp=smoothstep(.02,.035,vR.y); al=mix(al*1.6,mix(top,scarf,hd),tp); gl=mix(gl,.12,tp); } }
        float fr=pow(1.-max(dot(n,v),0.),3.2); vec3 c;
        if(vP.y<0.03&&sd<0.||vP.y<0.){ vec3 L=down(vP,n)*uWat*7.; vec3 up=inscat(vP.y,vec3(0.,.9,0.),12.), am=mix(inscat(vP.y,vec3(0.,-.7,0.),20.),up,n.y*.5+.5); c=al*(L*3.2+am*1.6)*uLit; vec3 r=reflect(-v,n); c+=(fr*.85+.03)*gl*inscat(vP.y,r,14.)*uLit*1.6+gl*L*pow(max(dot(r,uSunW),0.),9.)*.10; c+=uRim*vec3(.035,.34,.32)*pow(1.-max(dot(n,v),0.),2.2)*smoothstep(-.1,.8,n.y); }
        else { float l=max(dot(n,uSun),0.); vec3 r=reflect(-v,n); c=al*(uSunC*l*2.+sky(n,0.)*.9)+(.02+fr*.55)*gl*min(sky(normalize(vec3(r.x,abs(r.y)+.03,r.z)),0.),vec3(3.)); }
        if(uFade<1.) c=mix(vec3(0.),c,uFade);
        gl_FragColor=vec4(medium(c,vP,sd),1.); }` });
    this.mesh = new THREE.Mesh(geometry(), this.mat); this.mesh.frustumCulled = false;
  }
  /** pose: { trunk:[lean of spine, chest, head as unit directions], ua, fa, ha, th, sh, ft, fn: [left, right] } directions in the frame of the body (y to the head, z to the front, x to her left) */
  pose(p) {
    const D = this.D || (this.D = REST.map(v => v.clone())); const set = (i, d) => { if (d) D[i].set(d[0], d[1], d[2]).normalize(); };
    set(1, p.spine || [0, 1, 0]); set(2, p.chest || p.spine || [0, 1, 0]); set(3, p.head || p.chest || [0, 1, 0]);
    [['ua', 4, 7], ['fa', 5, 8], ['ha', 6, 9], ['th', 10, 14], ['sh', 11, 15], ['ft', 12, 16], ['fn', 13, 17]].forEach(([n, l, r]) => { if (p[n]) { set(l, p[n][0]); set(r, p[n][1]); } });
    const M = this._m || (this._m = new THREE.Matrix4()), T = this._t || (this._t = new THREE.Matrix4()), q = this._q || (this._q = new THREE.Quaternion()), s = V(this.scale, this.scale, this.scale);
    for (let i = 0; i < NB; i++) {
      if (!i) { this.b[0].compose(this.pos, this.rot, s); this.q[0].identity(); continue; }
      const pa = PAR[i]; this.q[i].setFromUnitVectors(REST[i], D[i]);                             // absolute in the body frame
      if (i >= 4 && i <= 9 || i >= 10) { /* limbs: free of the trunk's own turn */ }
      if (p.twist && (i === 5 || i === 8 || i === 6 || i === 9)) { q.setFromAxisAngle(D[i], p.twist * (i < 7 ? 1 : -1)); this.q[i].premultiply(q); }
      if (p.headYaw && i === 3) { q.setFromAxisAngle(D[3], p.headYaw); this.q[i].premultiply(q); }
      q.copy(this.q[pa]).invert().multiply(this.q[i]); M.makeRotationFromQuaternion(q); T.makeTranslation(J[i].x, J[i].y, J[i].z); M.premultiply(T); T.makeTranslation(-J[i].x, -J[i].y, -J[i].z); M.multiply(T); this.b[i].multiplyMatrices(this.b[pa], M);
    }
  }
}
const S = Math.sin, C = Math.cos;
/** legs of a flutter kick. w: phase, a: how wide */
export function kick(w, a = .34, spread = .07) {
  const leg = (ph, x) => { const th = a * S(ph), kn = a * 1.5 * (.5 + .5 * S(ph - 1.5)) + .05, sh = th - kn, ft = sh + .12 - a * .9 * S(ph - 2.0), fn = ft - a * 1.1 * S(ph - 2.6); const d = (g, k = 1) => [x * spread * k, -C(g), S(g)]; return [d(th), d(sh, .7), d(ft, .5), d(fn, .4)]; };
  const l = leg(w, 1), r = leg(w + Math.PI, -1); return { th: [l[0], r[0]], sh: [l[1], r[1]], ft: [l[2], r[2]], fn: [l[3], r[3]] };
}
const UPR = [0, 1, 0];
export const mixPose = (a, b, u) => { const o = {}; a = { spine: UPR, ...a }; b = { spine: UPR, ...b }; a = { head: a.spine, ...a }; b = { head: b.spine, ...b }; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] ?? b[k], y = b[k] ?? a[k]; if (typeof x === 'number') o[k] = x + (y - x) * u; else if (typeof x[0] === 'number') o[k] = x.map((v, i) => v + (y[i] - v) * u); else o[k] = x.map((v, i) => v.map((q, j) => q + (y[i][j] - q) * u)); } return o; };
