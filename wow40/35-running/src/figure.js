/* figure.js : a runner made of bones. The pose is 3D; what is drawn is only the outline seen from the sun, and that outline is the shadow.
 * poses are plain arrays of angles so that they can be mixed. Units: metres (body 1.78), f forward, y up, r right. */
import * as THREE from 'three';
const D = Math.PI / 180, TAU = Math.PI * 2;
/** periodic smooth curve through [phase, value] keys */
function track(keys) {
  const n = keys.length;
  return ph => {
    ph -= Math.floor(ph); let i = n - 1; for (let k = 0; k < n; k++) if (keys[k][0] <= ph) i = k; if (ph < keys[0][0]) i = n - 1;
    const K = j => { const w = Math.floor(j / n), q = keys[((j % n) + n) % n]; return [q[0] + w, q[1]]; };
    let base = ph; if (ph < keys[0][0]) base = ph + 1;
    const a = K(i - 1), b = K(i), c = K(i + 1), d = K(i + 2), h = c[0] - b[0], u = (base - b[0]) / h;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2;
  };
}
const HIP = track([[0, 34], [.08, 27], [.16, 9], [.28, -22], [.37, -20], [.47, 6], [.57, 34], [.67, 57], [.77, 63], [.87, 52], [.95, 40]]);
const KNEE = track([[0, 14], [.08, 34], [.16, 38], [.28, 12], [.37, 48], [.47, 104], [.57, 124], [.67, 104], [.77, 68], [.87, 26], [.95, 10]]);
const ANK = track([[0, -4], [.08, -10], [.16, -18], [.28, 26], [.38, 28], [.52, 12], [.7, 2], [.87, -4]]);
const HIPW = track([[0, 26], [.3, 0], [.55, -16], [.68, 4], [.85, 28]]), KNEEW = track([[0, 4], [.14, 16], [.35, 5], [.55, 30], [.7, 60], [.86, 26]]), ANKW = track([[0, 0], [.12, 4], [.45, -8], [.6, 16], [.78, 0]]);
// index: 0 lean 1 head 2 hipR 3 kneeR 4 ankR 5 hipL 6 kneeL 7 ankL 8 shR 9 elR 10 shL 11 elL 12 abR 13 abL 14 inR 15 inL 16 twist 17 bob 18 legSpread 19 fists (may be missing)
export const run = ph => {
  const a = Math.cos((ph - .02) * TAU), b = -a, el = 96;
  return [7 + 1.5 * Math.cos(ph * 2 * TAU), 0, HIP(ph), KNEE(ph), ANK(ph), HIP(ph + .5), KNEE(ph + .5), ANK(ph + .5),
    -12 - 46 * a, el + 14 * a * -1, -12 - 46 * b, el + 14 * b * -1, 13, 13, 26 + 8 * -a, 26 + 8 * -b, 13 * a, .035 * Math.cos((ph * 2 - .78) * TAU), 0];
};
export const walk = ph => { const a = Math.cos((ph - .02) * TAU); return [2, 0, HIPW(ph), KNEEW(ph), ANKW(ph), HIPW(ph + .5), KNEEW(ph + .5), ANKW(ph + .5), 2 - 22 * a, 18 - 8 * a, 2 + 22 * a, 18 + 8 * a, 8, 8, 4, 4, 5 * a, .012 * Math.cos(ph * 2 * TAU), 1]; };
export const stand = (br = 0) => [0 + br * .6, 2, 3, 3, 0, -2, 2, 0, 2, 12 + br, -1, 12 + br, 10 + br * .8, 10 + br * .8, 2, 2, 0, 0, 5];
export const win = (br = 0) => [-7 + br, -16, 20, 12, 0, -20, 26, 22, 164 + br * 2, 12, 168 - br * 2, 10, 34 + br, 36 + br, -4, -4, 8, 0, 3];
/** a fist against a wall. r, l: each arm, 0 drawn back beside the head .. 1 on the wall ; l < 0: that arm hangs */
export const knock = (r, l = -1) => {
  const p = stand(0), c = [0, 176, 72, -8], h = [0, 180, 152, -22], rest = l < 0 ? -l : 0, m = (i, u) => c[i] + (h[i] - c[i]) * u, L = Math.max(l, 0);
  [p[8], p[9], p[12], p[14]] = [0, 1, 2, 3].map(i => m(i, r)); const d = [p[10], p[11], p[13], p[15]]; [p[10], p[11], p[13], p[15]] = [0, 1, 2, 3].map(i => m(i, L) + (d[i] - m(i, L)) * rest); p[17] = .03 * Math.max(r, L); p[19] = 1; return p;
};
export const mixPose = (a, b, u) => a.map((v, i) => v + ((b[i] || 0) - v) * u);

export const NC = 24;                                       // capsules of one body
/** pose -> capsules [ax,ay,az, bx,by,bz, ra, rb] in (r, y, f) */
export function bones(P) {
  const out = [], c = (a, b, ra, rb) => out.push([...a, ...b, ra, rb]), add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const le = P[0] * D, up = [0, Math.cos(le), Math.sin(le)], tw = P[16] * D, hipTw = -tw * .55;
  const leg = (side, h, k, an) => {
    const hip = [side * .088 * Math.cos(hipTw), 0, -side * .088 * Math.sin(hipTw)], sp = side * Math.sin(P[18] * D), H = h * D, S = (h - k) * D, F = (h - k - an) * D;
    const kn = add(hip, [sp, -Math.cos(H), Math.sin(H)], .44), an_ = add(kn, [sp * .8, -Math.cos(S), Math.sin(S)], .43), dir = [side * .1, Math.sin(F), Math.cos(F)], dn = [0, -Math.cos(F), Math.sin(F)];
    const heel = add(add(an_, dir, -.055), dn, .045), ball = add(add(an_, dir, .135), dn, .055), toe = add(add(an_, dir, .2), dn, .045);
    return { hip, kn, an: an_, heel, ball, toe };
  };
  const R = leg(1, P[2], P[3], P[4]), L = leg(-1, P[5], P[6], P[7]);
  const low = Math.min(R.heel[1], R.ball[1], R.toe[1], L.heel[1], L.ball[1], L.toe[1]) - .035, base = Math.max(.88, Math.min(.99, -low)) * .75 + .94 * .25 + P[17];
  const Y = p => [p[0], p[1] + base, p[2]], pel = [0, base + .02, 0];
  const mid = add(pel, up, .22), ch = add(pel, up, .4), nk = add(pel, up, .535);
  const hA = le + P[1] * D, hu = [0, Math.cos(hA), Math.sin(hA)], hf = [0, -Math.sin(hA), Math.cos(hA)];
  const hd = add(add(nk, hu, .16), hf, .025), chin = add(add(nk, hu, .085), hf, .055);
  const sh = s => add(add(pel, up, .485), [s * .185 * Math.cos(tw), 0, -s * .185 * Math.sin(tw)]);
  const arm = (side, b, e, ab, inn) => {
    const s = sh(side), B = b * D, E = (b + e) * D, A = ab * D, I = inn * D;
    const el = add(s, [side * Math.sin(A), -Math.cos(B) * Math.cos(A), Math.sin(B) * Math.cos(A)], .29), wr = add(el, [-side * Math.sin(I), -Math.cos(E) * Math.cos(I), Math.sin(E) * Math.cos(I)], .245);
    const hn = add(wr, [-side * Math.sin(I) * .8, -Math.cos(E + .25), Math.sin(E + .25)], .085); return { s, el, wr, hn };
  };
  const AR = arm(1, P[8], P[9], P[12], P[14]), AL = arm(-1, P[10], P[11], P[13], P[15]);
  c(hd, chin, .098, .062); c(add(nk, up, -.03), add(nk, hu, .1), .058, .05);                        // head, neck
  const q = .098 * Math.cos(tw), z = .098 * Math.sin(tw);
  c(add(ch, [q, 0, -z]), add(mid, [.045, 0, 0]), .096, .082); c(add(ch, [-q, 0, z]), add(mid, [-.045, 0, 0]), .096, .082); c(mid, pel, .098, .108);
  c(add(sh(1), up, -.015), add(sh(-1), up, -.015), .062, .062);
  for (const g of [R, L]) {
    const h = Y(g.hip), k = Y(g.kn), a = Y(g.an), sh1 = [k[0] - h[0], k[1] - h[1], k[2] - h[2]], cf = [a[0] - k[0], a[1] - k[1], a[2] - k[2]], bk = [0, -cf[2] * .06, cf[1] * .06];
    c(h, add(h, sh1, .52), .1, .092); c(add(h, sh1, .3), k, .083, .053);                              // shorts, thigh
    c(k, a, .05, .031); c(add(add(k, cf, .16), bk, 1), add(add(k, cf, .5), bk, .8), .05, .038);       // shin, calf
    c(Y(g.heel), Y(g.ball), .041, .043); c(Y(g.ball), Y(g.toe), .041, .026);                          // shoe
  }
  const fist = P[19] || 0; for (const a of [AR, AL]) { c(a.s, a.el, .053, .039); c(a.el, a.wr, .039, .025); c(a.wr, add(a.wr, [a.hn[0] - a.wr[0], a.hn[1] - a.wr[1], a.hn[2] - a.wr[2]], 1 - .35 * fist), .031 + .008 * fist, .024 + .028 * fist); }
  return out;                                                                                       // 6 + 12 + 6 = 24
}
export function sunBasis(az, el) {                          // az: 0 = the sun stands ahead (+s), 90 = to the right (+u)
  const a = az * D, e = el * D, ce = Math.cos(e), se = Math.sin(e), hx = Math.sin(a), hz = -Math.cos(a);
  return { L: [hx * ce, se, hz * ce], X: [-hz, 0, hx], Y: [-hx * se, ce, -hz * se] };                 // world x = u, z = -s
}
/** the table of outlines: every slot is a signed distance picture of one body, seen from the sun */
export const CELL = [2.4, 2.9, 1.2, .5];                    // metres: width, height, x origin, y origin
export class Shadows {
  constructor(r, slots = 2, w = 416, h = 504) {
    this.r = r; this.n = slots; this.w = w; this.h = h;
    this.rt = new THREE.WebGLRenderTarget(w * slots, h, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.a = Array.from({ length: NC }, () => new THREE.Vector4()); this.b = Array.from({ length: NC }, () => new THREE.Vector4());
    const mat = this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { A: { value: this.a }, B: { value: this.b }, C: { value: new THREE.Vector4() }, sm: { value: 1 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform vec4 A[${NC}],B[${NC}],C;uniform float sm;
      void main(){vec2 p=v*C.xy-C.zw;float d=9.;for(int i=0;i<${NC};i++){vec2 a=A[i].xy,e=B[i].xy-a,q=p-a;float h=clamp(dot(q,e)/max(dot(e,e),1e-6),0.,1.);float k=length(q-e*h)-mix(A[i].z,B[i].z,h);float m=max(C.x*.0075*sm-abs(d-k),0.);d=min(d,k)-m*m/(C.x*.03*sm);}
      gl_FragColor=vec4(vec3(.5-d/(C.x*.2)),1.);}` });
    this.scene = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.frustumCulled = false; this.scene.add(m); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  /** caps: from bones(); sun: from sunBasis; yaw: turn of the body in degrees; k: cell scale */
  draw(slot, caps, sun, yaw = 0, k = 1) {
    const { X, Y } = sun, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
    for (let i = 0; i < NC; i++) {
      const q = caps[i], f = (r, y, z, w, rad) => { const x = r * cy + z * sy, s = z * cy - r * sy; w.set(x * X[0] - s * X[2], x * Y[0] + y * Y[1] - s * Y[2], rad, 0); };
      f(q[0], q[1], q[2], this.a[i], q[6]); f(q[3], q[4], q[5], this.b[i], q[7]);
    }
    this.mat.uniforms.sm.value = k < .9 ? .5 : 1; this.mat.uniforms.C.value.set(CELL[0] * k, CELL[1] * k, CELL[2] * k, CELL[3] * k);
    this.rt.viewport.set(slot * this.w, 0, this.w, this.h); this.rt.scissor.set(slot * this.w, 0, this.w, this.h); this.rt.scissorTest = true;
    this.r.setRenderTarget(this.rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null);
  }
}
