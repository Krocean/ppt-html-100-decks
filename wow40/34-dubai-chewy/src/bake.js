/* Surfaces are cooked once on the graphics card: `surf(uv)` gives a point in space (w = how open the spot is, 0 in a crack),
 * `skin(uv, P, cav, ao)` its colour and roughness. From them come the mesh, an object-space normal map with the crevice shade, and a colour map. */
import * as THREE from 'three';
import { COOKING, TIMES } from './glsl.js';
const VS = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
let tri, cam, scn, mesh; const mats = new Map(); // one program for every text: it is made once and gets new values
function pass(gl, frag, uniforms, target) {
  if (!tri) { tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); cam = new THREE.Camera(); scn = new THREE.Scene(); mesh = new THREE.Mesh(tri); mesh.frustumCulled = false; scn.add(mesh); }
  let m = mats.get(frag); if (!m) mats.set(frag, m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms: {}, depthTest: false, depthWrite: false }));
  for (const k in uniforms) (m.uniforms[k] || (m.uniforms[k] = { value: null })).value = uniforms[k].value; m.uniformsNeedUpdate = true; mesh.material = m;
  gl.setRenderTarget(target); gl.render(scn, cam);
}
const grids = {};
/** what every net of nu x nv points has in common: uv and the order of the points */
function grid(nu, nv, flip) {
  const key = nu + 'x' + nv + (flip ? 'f' : ''); if (grids[key]) return grids[key]; const uv = new Float32Array(nu * nv * 2), idx = new Uint32Array((nu - 1) * (nv - 1) * 6);
  for (let j = 0, n = 0; j < nv; j++) for (let i = 0; i < nu; i++, n += 2) { uv[n] = i / (nu - 1); uv[n + 1] = j / (nv - 1); }
  for (let j = 0, k = 0, a = 0; j < nv - 1; j++, a++) for (let i = 0; i < nu - 1; i++, a++, k += 6) { const c = a + nu; idx[k] = a; idx[k + 4] = flip ? c : c + 1; if (flip) { idx[k + 1] = c; idx[k + 2] = idx[k + 3] = a + 1; idx[k + 5] = c + 1; } else { idx[k + 1] = idx[k + 3] = a + 1; idx[k + 2] = idx[k + 5] = c; } }
  return grids[key] = { uv: new THREE.BufferAttribute(uv, 2), idx: new THREE.BufferAttribute(idx, 1) };
}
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
function sphere(p) {
  let x0 = Infinity, y0 = x0, z0 = x0, x1 = -x0, y1 = x1, z1 = x1; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const cx = (x0 + x1) * .5, cy = (y0 + y1) * .5, cz = (z0 + z1) * .5; let m = 0; for (let i = 0; i < p.length; i += 3) { const x = p[i] - cx, y = p[i + 1] - cy, z = p[i + 2] - cz, d = x * x + y * y + z * z; if (d > m) m = d; }
  return new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.sqrt(m));
}
/** o.bare: only the places of the points are wanted, not a mesh that can be drawn */
export function bake(gl, o) {
  const [tw, th] = o.tex, [nu, nv] = o.grid, U = { ...TIMES, ...o.uniforms }, head = 'precision highp float;\n' + COOKING + o.glsl, surf = head + 'uniform vec2 sz;uniform float net;void main(){gl_FragColor=surf((gl_FragCoord.xy-.5*net)/(sz-net));}', v = value => ({ value });
  const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, type: THREE.FloatType, wrapS: o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping };
  // the mesh
  const g = new THREE.WebGLRenderTarget(nu, nv, near), px = new Float32Array(nu * nv * 4);
  pass(gl, surf, { ...U, sz: v(new THREE.Vector2(nu, nv)), net: v(1) }, g);
  gl.readRenderTargetPixels(g, 0, 0, nu, nv, px); g.dispose();
  const pos = new Float32Array(nu * nv * 3), geo = new THREE.BufferGeometry(); for (let i = 0, k = 0; k < px.length; i += 3, k += 4) { pos[i] = px[k]; pos[i + 1] = px[k + 1]; pos[i + 2] = px[k + 2]; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (!o.bare) { const { uv, idx } = grid(nu, nv, o.flip); geo.setAttribute('uv', uv); geo.setIndex(idx); geo.setAttribute('normal', new THREE.BufferAttribute(normals(pos, idx.array), 3)); geo.boundingSphere = sphere(pos); }
  // the maps
  const P = new THREE.WebGLRenderTarget(tw, th, near); pass(gl, surf, { ...U, sz: v(new THREE.Vector2(tw, th)), net: v(0) }, P);
  const mip = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, wrapS: o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, anisotropy: 4 };
  const N = new THREE.WebGLRenderTarget(tw, th, mip), A = new THREE.WebGLRenderTarget(tw, th, mip), e = v(new THREE.Vector2(1 / tw, 1 / th)), tP = v(P.texture);
  pass(gl, `precision highp float;uniform sampler2D tP;uniform vec2 e;uniform vec3 how;   /* side of the surface, reach and strength of the shade */
  void main(){vec2 u=gl_FragCoord.xy*e;vec4 c=texture2D(tP,u);vec3 a=texture2D(tP,u+vec2(e.x,0.)).xyz-texture2D(tP,u-vec2(e.x,0.)).xyz,b=texture2D(tP,u+vec2(0.,e.y)).xyz-texture2D(tP,u-vec2(0.,e.y)).xyz;
  vec3 n=cross(a,b);n=how.x*n/max(length(n),1e-12);float occ=0.;
  for(int i=0;i<20;i++){float f=float(i),r=pow((f+1.)/20.,1.4)*how.y,t=f*2.39996;vec3 q=texture2D(tP,u+vec2(cos(t),sin(t))*r*e).xyz-c.xyz;float l=length(q);occ+=max(dot(q,n)/(l+1e-4)-.06,0.);}
  float ao=clamp(1.-occ/20.*how.z,0.,1.);gl_FragColor=vec4(n*.5+.5,ao*mix(.35,1.,c.w));}`, { tP, e, how: v(new THREE.Vector3(o.flip ? -1 : 1, o.reach || 34, o.occ || 1.9)) }, N);
  pass(gl, head + `uniform sampler2D tP,tN;uniform vec2 e;void main(){vec2 u=gl_FragCoord.xy*e;vec4 c=texture2D(tP,u);vec4 k=skin(u,c.xyz,c.w,texture2D(tN,u).a);gl_FragColor=vec4(sqrt(clamp(k.rgb,0.,1.)),k.a);}`, { ...U, tP, e, tN: v(N.texture) }, A);
  P.dispose(); gl.setRenderTarget(null);
  return { geo, tN: N.texture, tA: A.texture };
}
