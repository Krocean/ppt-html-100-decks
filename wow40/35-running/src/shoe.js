/* shoe.js : a running shoe that belongs to no brand, in seven layers. x: heel 0 .. toe 1, y up, z across. The inside is imagined. */
import * as THREE from 'three';
import { U, LIGHT, lin, WHITE, LIME, RED, WET, SHADE } from './world.js';
import { mix, clamp, smooth, span } from './stage.js';
const curve = keys => x => { let i = 0; while (i < keys.length - 2 && keys[i + 1][0] < x) i++; const g = k => keys[clamp(k, 0, keys.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = c[0] - b[0], u = clamp((x - b[0]) / h), m1 = (c[1] - a[1]) / ((c[0] - a[0]) || 1) * h, m2 = (d[1] - b[1]) / ((d[0] - b[0]) || 1) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2; };
const HW = curve([[0, .062], [.05, .094], [.14, .112], [.28, .1], [.42, .092], [.56, .116], [.7, .137], [.82, .124], [.91, .092], [.97, .052], [1, .022]]);
const MID = curve([[0, -.006], [.2, -.004], [.45, .012], [.7, .004], [.86, -.016], [1, -.034]]);
const LOW = curve([[0, .062], [.08, .028], [.2, .008], [.4, 0], [.6, .002], [.74, .016], [.86, .046], [.95, .082], [1, .104]]);   // the ground side: a rocker
const TOPF = curve([[0, .2], [.12, .186], [.3, .168], [.5, .142], [.68, .12], [.84, .118], [.95, .128], [1, .138]]);              // where the foot stands
const HI = curve([[0, .24], [.06, .262], [.16, .235], [.26, .196], [.36, .206], [.48, .2], [.6, .155], [.74, .108], [.86, .082], [.95, .05], [1, .018]]); // height of the upper
const GAP = curve([[0, .44], [.08, .5], [.2, .54], [.3, .5], [.38, .34], [.5, .24], [.6, .17], [.66, .0], [1, 0]]);

/** computeVertexNormals() of three, straight on the numbers */
function normals(p, idx) {
  const n = new Float32Array(p.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, X = p[b], Y = p[b + 1], Z = p[b + 2], cx = p[c] - X, cy = p[c + 1] - Y, cz = p[c + 2] - Z, ax = p[a] - X, ay = p[a + 1] - Y, az = p[a + 2] - Z, nx = cy * az - cz * ay, ny = cz * ax - cx * az, nz = cx * ay - cy * ax;
    n[a] += nx; n[a + 1] += ny; n[a + 2] += nz; n[b] += nx; n[b + 1] += ny; n[b + 2] += nz; n[c] += nx; n[c + 1] += ny; n[c + 2] += nz;
  }
  for (let i = 0; i < n.length; i += 3) { const x = n[i], y = n[i + 1], z = n[i + 2], k = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); n[i] = x * k; n[i + 1] = y * k; n[i + 2] = z * k; }
  return n;
}
/** a grid of points -> geometry. rib(a) works out once what all points of one rib have in common and gives back (b, p, o): writes the point b of that rib to p[o..o+2] */
function skin(nx, nv, rib, close) {
  const n = (nx + 1) * (nv + 1), p = new Float32Array(n * 3), uv = new Float32Array(n * 2), id = new Uint16Array(nx * nv * 6);
  for (let i = 0, k = 0; i <= nx; i++) { const f = rib(i / nx); for (let j = 0; j <= nv; j++, k++) { f(j / nv, p, k * 3); uv[k * 2] = i / nx; uv[k * 2 + 1] = j / nv; } }
  for (let i = 0, k = 0; i < nx; i++) for (let j = 0; j < nv; j++, k += 6) { const a = i * (nv + 1) + j, b = a + nv + 1; id[k] = a; id[k + 1] = id[k + 3] = b; id[k + 2] = id[k + 5] = a + 1; id[k + 4] = b + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(id, 1)); g.setAttribute('normal', new THREE.BufferAttribute(normals(p, id), 3));
  if (close) { const n = g.attributes.normal; for (let i = 0; i <= nx; i++) { const a = i * (nv + 1), b = a + nv, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
const sp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), e);
/** a slab between two heights; k: width, e: how square the edge is, x0..x1 */
const slab = (lo, hi, k, e = .5, x0 = 0, x1 = 1, bulge = 0) => skin(72, 26, a => {
  const x = mix(x0, x1, a), cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(a * 2 - 1), 26))), y0 = lo(x), y1 = hi(x), w = HW(x) * k * (cap * .55 + .45), X = x + (cap - 1) * (a < .5 ? -.02 : .02), m = MID(x), end = cap < .02 ? .2 : 1;
  return (b, p, o) => { const A = b * Math.PI * 2, c = Math.cos(A), s = Math.sin(A); p[o] = X; p[o + 1] = (y0 + y1) / 2 + (y1 - y0) / 2 * sp(s, e) * cap; p[o + 2] = m + w * sp(c, e) * (1 + bulge * (1 - s * s)) * end; };
}, true);

const FR = `varying vec3 vP,vN,vL;varying vec2 vU;uniform vec3 uC1,uC2;uniform float uKind,uDim;
void main(){vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vP);if(!gl_FrontFacing)N=-N;vec3 al=uC1;float sp=.12,po=24.;
 if(uKind<.5){vec4 g=texture2D(tGrain,vec2(vL.x*3.2,(vL.y*1.3+vL.z)*3.2));N=normalize(N+vec3(g.x-.5,g.y-.5,g.z*.3-.15)*.34);al=mix(uC1,uC2,smoothstep(.35,.85,g.w)*.22);sp=.10;}           /* foam: small beads */
 else if(uKind<1.5){float a=vL.x*78.,b=vU.y*62.;float ff=1.-smoothstep(.5,1.6,max(fwidth(a),fwidth(b)));float k=sin(a+sin(b)*1.2)*sin(b)*ff;float h=sin(a*.25)*sin(b*.5+1.57);N=normalize(N+vec3(cos(a)*.16,k*.2,cos(b)*.16)*ff);al=mix(uC1,uC2,smoothstep(.5,.95,h)*.45);al*=.88+.12*smoothstep(-.6,.5,k);sp=.05;}     /* knit */
 else if(uKind<2.5){float s=sin((vL.x+vL.z)*330.)*.5+.5,q=sin((vL.x-vL.z)*330.)*.5+.5;al=mix(uC1,uC2,s*q*.55);sp=.6;po=60.;}                                       /* woven plate */
 else if(uKind<3.5){float r=smoothstep(.32,.5,abs(fract(vL.x*22.+abs(vL.z)*9.)-.5));al=mix(uC1,uC2,r);N=normalize(N+vec3((r-.5)*.2,0.,0.));sp=.16;}               /* rubber with a tread */
 else {al=mix(uC1,uC2,smoothstep(.2,.8,sin(vU.x*240.+vU.y*12.)*.5+.5)*.25);sp=.08;}                                                                          /* lace, cloth */
 float d=dot(N,uSun),k=smoothstep(-.35,1.,d);k*=k*1.25;float hemi=.5+.5*N.y;vec3 sky=mix(uRed*.42,uSkyC*.62,hemi);
 float fr=pow(1.-max(dot(N,V),0.),4.);vec3 c=al*(uSunC*k*1.05+sky*.62)*uDim+uSkyC*fr*.22+uSunC*pow(max(dot(N,normalize(V+uSun)),0.),po)*sp;gl_FragColor=vec4(fin(c,gl_FragCoord.xy),1.);}`;
const mat = (kind, a, b) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, uKind: { value: kind }, uC1: { value: lin(a) }, uC2: { value: lin(b) }, uDim: { value: 1 } },
  vertexShader: 'varying vec3 vP,vN,vL;varying vec2 vU;void main(){vU=uv;vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: LIGHT + FR });

export function makeShoe() {
  const g = new THREE.Group(), L = []; const add = (parts, lift, tilt) => { const q = new THREE.Group(); parts.forEach(([geo, m]) => { const me = new THREE.Mesh(geo, m); me.frustumCulled = false; q.add(me); }); q.lift = lift; q.tilt = tilt; g.add(q); L.push(q); };
  const s1 = x => LOW(x) + .014, foamT = x => mix(LOW(x), TOPF(x), .56), foamU = x => mix(LOW(x), TOPF(x), .62);
  add([[slab(LOW, s1, .97, .35, .015, .985), mat(3, SHADE, '#7a2017')]], 0, [0, 0, -.02]);
  add([[slab(s1, foamT, 1.04, .42, 0, .995, .05), mat(0, WHITE, '#F3CDB6')]], .17, [.01, 0, .015]);
  add([[slab(x => foamT(x) + .002 - .02 * Math.sin(x * 3.1), x => foamT(x) + .011 - .02 * Math.sin(x * 3.1), .84, .3, .07, .96), mat(2, '#3a1512', '#8a3a30')]], .4, [-.02, 0, -.03]);
  add([[slab(foamU, TOPF, 1.03, .42, 0, 1, .045), mat(0, LIME, '#f4ffb8')]], .57, [.02, 0, .02]);
  add([[slab(x => TOPF(x) + .001, x => TOPF(x) + .011, .84, .4, .03, .95), mat(4, RED, WET)]], .8, [-.015, 0, -.015]);
  // the upper: one shell with a throat
  const rib = x => {
    const w = HW(x) * .985, H = HI(x), T = TOPF(x), M = MID(x);
    return (ph, p, o) => { const A = ph * Math.PI / 2, c = Math.cos(A), lean = x < .34 ? .34 * Math.pow(c, 2.2) * (1 - x / .34 * .6) : .08 * c; p[o] = x + (x < .12 ? (.12 - x) * .32 * c * (1 - c) * 1.4 : 0); p[o + 1] = T - .012 + (H + .012) * Math.pow(Math.max(0, c), .62); p[o + 2] = M + w * sp(Math.sin(A), .72) * (1 - lean); };
  }, wall = (x, ph) => { const q = [0, 0, 0]; rib(x)(ph, q, 0); return q; };
  const half = sgn => skin(96, 26, a => { const x = Math.pow(a, 1.08), gp = Math.max(.0, GAP(x)), f = rib(x); return (b, p, o) => f(sgn * mix(1.0, gp, b), p, o); });
  const heel = skin(18, 26, a => { const ph = mix(-1, 1, a), y0 = TOPF(0) - .012, h = (HI(0) + .012) * Math.pow(Math.max(0, Math.cos(.44 * Math.PI / 2)), .62), x = -.03 * Math.cos(ph * Math.PI / 2), z0 = MID(0), z = HW(0) * .985 * Math.sin(ph * Math.PI / 2); return (b, p, o) => { p[o] = x * (1 + .5 * Math.sin(b * 2.4)) - .012 * b; p[o + 1] = y0 + h * b; p[o + 2] = z0 + z * (1 - .3 * b); }; });
  const knit = mat(1, WHITE, '#F2B79C'); const rimPts = []; for (let i = 0; i <= 40; i++) { const x = mix(.655, 0, i / 40); rimPts.push(new THREE.Vector3(...wall(x, Math.max(.002, GAP(x))))); }
  const rim2 = rimPts.map(p => new THREE.Vector3(p.x, p.y, 2 * MID(p.x) - p.z)).reverse(); const back = new THREE.Vector3(-.045, rimPts[40].y + .012, MID(0));
  const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...rimPts, back, ...rim2]), 150, .0072, 8);
  add([[half(1), knit], [half(-1), knit], [heel, knit], [rim, mat(4, RED, WET)]], 1.0, [.01, 0, .035]);
  // tongue and laces
  const tongue = skin(30, 10, a => { const x = mix(.64, .27, a), h = TOPF(x) + HI(x) * (.98 - .02 * a) + .02 * a, m = MID(x); return (b, p, o) => { const z = (b * 2 - 1) * .036; p[o] = x - a * .012; p[o + 1] = h - z * z * 6 + .035 * a * a; p[o + 2] = m + z; }; }); const parts = [[tongue, mat(4, '#F7C9AE', WHITE)]];
  const lace = mat(4, LIME, '#f7ffd0'), eye = (x, s) => { const q = wall(x, s * (Math.max(.05, GAP(x)) + .11)); return new THREE.Vector3(q[0], q[1] + .008, q[2]); };
  const xs = [.62, .565, .51, .455, .4, .35]; xs.forEach((x, i) => { const tube = (a, b) => { const m = a.clone().add(b).multiplyScalar(.5); m.y += .02; parts.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 16, .0068, 7), lace]); }; tube(eye(x, 1), eye(x, -1)); if (i < xs.length - 1) { tube(eye(x, 1), eye(xs[i + 1], -1)); tube(eye(x, -1), eye(xs[i + 1], 1)); } });
  const top = eye(.35, 1).clone().lerp(eye(.35, -1), .5); [[.07, .05, .1], [.07, .05, -.1], [.02, -.05, .14], [.02, -.05, -.13]].forEach(d => { const e = top.clone().add(new THREE.Vector3(d[0], d[1] * .6, d[2])), m = top.clone().add(new THREE.Vector3(d[0] * .4, .09, d[2] * .6)); parts.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(top, m, e), 18, .0062, 7), lace]); });
  add(parts, 1.26, [-.02, 0, .06]);
  /** ex: 0 closed .. 1 taken apart ; order runs from the sole upwards */
  g.explode = (ex, T = 0) => L.forEach((q, i) => { const u = clamp(ex * 1.35 - i * .05), e = u < 1 ? 1 - Math.pow(1 - u, 3) : 1; q.position.set(0, (q.lift - .56) * .53 * e + Math.sin(T * .7 + i * .8) * .008 * e, 0); q.rotation.set(q.tilt[0] * e * 2.2 + Math.sin(T * .5 + i) * .012 * e, q.tilt[1] * e, q.tilt[2] * e * 2); });
  g.parts = L; return g;
}
/** the outline of an object seen from the sun -> its shadow on the ground */
export function objShadow(gl, size = 512) {
  const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false }), white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 200), sc = new THREE.Scene(); sc.overrideMaterial = white; U.tObj.value = rt.texture;
  return (obj, sun, at, span_, strength) => {
    U.uObj.value.set(at.x, 0, at.z, strength); U.uObjB.value.set(-span_ * 2, span_ * 2, .5, .5); if (strength <= .001) return;
    cam.left = cam.bottom = -span_; cam.right = cam.top = span_; cam.up.set(...sun.Y); cam.position.set(at.x + sun.L[0], sun.L[1], at.z + sun.L[2]); cam.lookAt(at.x, 0, at.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const par = obj.parent; sc.add(obj); const c = new THREE.Color(); gl.getClearColor(c); const a = gl.getClearAlpha(); gl.setClearColor(0, 1); gl.setRenderTarget(rt); gl.clear(); gl.render(sc, cam); gl.setRenderTarget(null); gl.setClearColor(c, a); par.add(obj);
  };
}
