// solids.js : lead type, furniture, brass, wood. One material, light from core.js
import { THREE, U, COMMON, SHV, SHF, V3 } from './core.js';
import { outlineShapes } from './fx.js';
const VS = `attribute vec3 aUp;varying vec3 vP,vN,vO,vL;varying float vK;uniform float uFace;void main(){vO=position;vL=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vK=aUp.x;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS = COMMON + /* glsl */`varying vec3 vP,vN,vO,vL;varying float vK;uniform vec3 uBase;uniform float uMetal,uRoughS,uInk,uWet,uScale,uSeed,uWood;uniform sampler2D tF;
void main(){
  vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 d=uCam-vP;float dist=length(d);vec3 V=d/dist;
  vec3 a=abs(vL);vec2 q=(a.z>a.x&&a.z>a.y?vO.xy:a.x>a.y?vO.yz:vO.xz)*uScale+uSeed;
  vec4 f1=texture2D(tF,q/420.),f2=texture2D(tF,q/130.+.3);vec4 n=texture2D(tN,q/800.),n2=texture2D(tN,q/170.);
  float inked=vK*uInk;
  vec3 T=normalize(abs(N.y)<.9?cross(vec3(0.,1.,0.),N):cross(vec3(1.,0.,0.),N)),B=cross(N,T);
  float rg=uRoughS+(n.b-.5)*.12+(n2.r-.5)*.22;float br=texture2D(tN,vec2(q.x/11.,q.y/700.)).a-.5;vec2 g=(f1.rg-.5)*.05+(f2.rg-.5)*.06+(vec2(n2.r,n2.b)-.5)*.035+vec2(br*.05,0.);
  if(uWood>0.){float gr=texture2D(tN,vec2(q.x/90.,q.y/1900.)+uSeed).r*.7+texture2D(tN,vec2(q.x/16.,q.y/900.)).b*.5;g+=vec2((gr-.6)*.5,0.);rg=.6;}
  g*=mix(1.,.35,inked*uWet);N=normalize(N+T*g.x+B*g.y);
  vec3 base=uBase*(.88+.22*n.r)*(1.+(n2.b-.5)*.3);if(uWood>0.)base*=.6+.75*texture2D(tN,vec2(q.x/90.,q.y/1900.)+uSeed).r+.25*texture2D(tN,vec2(q.x/16.,q.y/900.)).b;
  float grime=smoothstep(.55,.8,n.b);base=mix(base,base*vec3(.38,.33,.28),grime*.3*uMetal);
  float worn=inked*(1.-.55*smoothstep(.62,.8,f1.b)*(1.-uWet));base=mix(base,INK*.8,worn);float metal=uMetal*(1.-worn);rg=mix(rg,mix(.42,.16,uWet),worn);rg=clamp(rg,.12,1.);
  slope(normalize(vN));float su=sunlit(vP+normalize(vN)*1.5,1.5+uSoft);float nl=max(dot(N,uL),0.);vec3 H=normalize(V+uL);float nv=max(dot(N,V),0.);
  vec3 F0=mix(vec3(.045),base,metal);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-rg*.7);
  vec3 c=base*(1.-metal)*(uSun*nl*su+mix(uBounce,uAmb,N.z*.5+.5));
  c+=uSun*su*nl*min(ggx(max(dot(N,H),0.),rg*rg+.02),4.)*F*.8;
  float ao=mix(.45,1.,smoothstep(0.,90.,vP.z));
  vec3 R=reflect(-V,N);vec3 en=mix(envc(R,rg),sheetSeen(vP,R,rg),smoothstep(.25+rg*.3,-.30-rg*.3,R.z));c+=en*F*ao*mix(1.,1.15,metal);
  if(uFire.w>0.){vec3 dd=uFire.xyz-vP;float qq=dot(dd,dd);c+=(base+F)*vec3(1.,.36,.10)*uFire.w*max(dot(N,normalize(dd)),0.)/(1.+qq/60000.);}
  c=min(c,vec3(.98));gl_FragColor=vec4(haze(c,vP),coc(dist));
}`;
export class Solids {
  constructor(world, tF) { this.w = world; this.tF = tF; }
  mat(o = {}) { return new THREE.ShaderMaterial({ side: o.side ?? THREE.FrontSide, uniforms: { ...U, tF: { value: this.tF }, uBase: { value: o.base || V3(.46, .43, .39) }, uMetal: { value: o.metal ?? 1 }, uRoughS: { value: o.rough ?? .42 }, uInk: { value: o.ink ?? 1 }, uWet: { value: o.wet ?? 0 }, uScale: { value: o.scale ?? 1 }, uSeed: { value: o.seed ?? 0 }, uWood: { value: o.wood ?? 0 } }, vertexShader: VS, fragmentShader: FS }); }
  shMat() { return this._s || (this._s = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uL: U.uL, uShC: U.uShC }, vertexShader: SHV + 'void main(){toShadow((modelMatrix*vec4(position,1.)).xyz);}', fragmentShader: SHF })); }
  /** group with its shadow twin */
  add(geo, mat) { const m = new THREE.Mesh(geo, mat), s = new THREE.Mesh(geo, this.shMat()); m.frustumCulled = s.frustumCulled = false; this.w.scene.add(m); this.w.shScene.add(s); s.matrixAutoUpdate = false; m.matrixAutoUpdate = false; return { m, s, set(mx) { m.matrix.copy(mx); m.matrixWorld.copy(mx); s.matrix.copy(mx); s.matrixWorld.copy(mx); }, show(v) { m.visible = s.visible = v; } }; }
}
/** merge, with aUp.x = 1 on the printing face */
export function merge(list) {
  let n = 0; list.forEach(g => { if (g.geo.index) g.geo = g.geo.toNonIndexed(); n += g.geo.attributes.position.count; }); const p = new Float32Array(n * 3), no = new Float32Array(n * 3), u = new Float32Array(n * 3); let o = 0;
  list.forEach(g => { p.set(g.geo.attributes.position.array, o * 3); no.set(g.geo.attributes.normal.array, o * 3); const c = g.geo.attributes.position.count; if (g.up) for (let i = 0; i < c; i++) { u[(o + i) * 3] = g.up(g.geo.attributes.position.getX(i), g.geo.attributes.position.getY(i), g.geo.attributes.position.getZ(i)); } o += c; });
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(no, 3)); r.setAttribute('aUp', new THREE.BufferAttribute(u, 3)); return r;
}
/** a box with softened edges */
export function block(x0, y0, z0, x1, y1, z1, r = 4) {
  const s = new THREE.Shape(), w = x1 - x0, h = y1 - y0; s.moveTo(r, r); s.lineTo(w - r, r); s.lineTo(w - r, h - r); s.lineTo(r, h - r); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, steps: 1 }); g.translate(x0, y0, z0 + r); return g;
}
/** the body of a sort: a profile with nicks on the belly and a groove between the feet, drawn along x */
function body(x0, y0, z0, x1, y1, z1, r, em) {
  const s = new THREE.Shape(), p = (y, z) => s.lineTo(y, z), n = .016 * em; s.moveTo(y0 + r, z0); // y to the right, z up
  p(y1 - r, z0); p(y1, z0 + r); p(y1, z1 - r); p(y1 - r, z1); const m = (y0 + y1) / 2; p(m + .16 * em, z1); p(m + .12 * em, z1 - .07 * em); p(m - .12 * em, z1 - .07 * em); p(m - .16 * em, z1); p(y0 + r, z1); p(y0, z1 - r);
  for (const k of [.72, .60, .48, .16]) { const z = z0 + (z1 - z0) * k; if (z - n < z0 + r) continue; p(y0, z + n); for (let i = 1; i < 6; i++) { const a = Math.PI / 6 * i; p(y0 + Math.sin(a) * n * 1.5, z + Math.cos(a) * n); } p(y0, z - n); } p(y0, z0 + r); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * .6, bevelOffset: -r * .6, bevelSegments: 2, steps: 1 }); // shape (y,z), along the third axis -> x
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x0 + r, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return g;
}
/** one sort in print pose: the letter reads right from above, its face looks down at z = 0, the body rises to z = em * high */
export function sort(json, i, em, o = {}) {
  const g = json.glyphs[i], beard = (o.beard ?? .13) * em, gap = (o.gap ?? .008) * em, high = (o.high ?? .92) * em, { shapes } = outlineShapes(THREE, json, { only: i });
  // outlineShapes skips the advance of the letters it leaves out, so every sort starts at x = 0
  const list = []; const b = .012 * em;
  shapes.forEach(sh => { const e = new THREE.ExtrudeGeometry(sh, { depth: beard / em, bevelEnabled: true, bevelThickness: b / em, bevelSize: b / em, bevelOffset: -b / em * .6, bevelSegments: 2, curveSegments: o.curve ?? 7 }); e.scale(em, em, em); e.translate(0, 0, b); list.push({ geo: e, up: (x, y, z) => z < b * 1.2 ? 1 : 0 }); });
  const y0 = -.17 * em, y1 = .87 * em; list.push({ geo: body(gap, y0 + gap, beard, g.adv * em - gap, y1 - gap, high, .012 * em, em) });
  return { geo: merge(list), adv: g.adv * em };
}
/** signed distance (world units, + inside) of a word, as texture data and as a function */
export function wordPath(json, em, x0 = 0) { const p = new Path2D(); let x = x0; json.glyphs.forEach(g => { for (const c of g.d) { const X = v => v * em + x, Y = v => -v * em; if (c[0] === 'M') p.moveTo(X(c[1]), Y(c[2])); else if (c[0] === 'L') p.lineTo(X(c[1]), Y(c[2])); else if (c[0] === 'Q') p.quadraticCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4])); else if (c[0] === 'C') p.bezierCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4]), X(c[5]), Y(c[6])); else p.closePath(); } x += g.adv * em; }); return { path: p, width: x - x0 }; }
