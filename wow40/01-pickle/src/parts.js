/* the props of pages 2 to 9 */
import * as THREE from 'three';
import { mat, solid, lin, C, U, LV, prof, JAR, paper, print, makeLid, setCurve, CURVE, makePickle } from './world.js';
import { seeded, hash, mix, blurred, complete } from './stage.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), u = value => ({ value });
const M = (g, m) => { const s = new THREE.Mesh(g, m); s.frustumCulled = false; return s; };
const lathe = (p, n = 48, k = 60) => new THREE.LatheGeometry(prof(p, k), n);
const box = (w, h, d, r = .06) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * .9, bevelOffset: -r * .9, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -d / 2 + r); return g; };

/* 2: the float and its price tag */
export function makeBobber() {
  const g = M(lathe([[0, -1.05], [.03, -1.0], [.035, -.6], [.06, -.5], [.24, -.36], [.36, -.08], [.36, .12], [.24, .38], [.09, .5], [.045, .62], [.04, 1.5], [.06, 1.56], [0, 1.62]], 48), solid(C.red, { fs: 'al=mix(vec3(.86,.80,.60),vec3(.62,.028,.010),smoothstep(-.012,.012,vO.y-.02)); al=mix(al,vec3(.80,.40,.02),step(.60,vO.y)*step(vO.y,1.44)); al*=1.-.55*smoothstep(.03,.0,abs(vO.y-.02));', ro: .04 }));
  return g;
}
export function makeTag() {
  const t = print(1024, 600, () => { }), g = new THREE.Group(), p = paper(2.5, 1.465, 0, t, { grain: 1 }); const s = M(new THREE.CylinderGeometry(.012, .012, 1, 6).translate(0, .5, 0), solid(C.milk, { coat: .2 })); g.add(p, s); s.position.set(0, .60, .01); g.p = p; g.s = s; g.key = '';
  g.write = (date, num) => { const k = date + num; if (k === g.key) return; g.key = k; const c = t.g, w = 1024, h = 600; c.clearRect(0, 0, w, h); c.fillStyle = '#FBF6E3'; c.beginPath(); c.moveTo(0, 90); c.lineTo(110, 0); c.lineTo(w - 110, 0); c.lineTo(w, 90); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill(); c.fillStyle = '#E63E27'; c.fillRect(0, h - 34, w, 34); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(w / 2, 52, 20, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#E3A421'; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, 52, 27, 0, 7); c.stroke(); c.fillStyle = '#1F4A1D'; c.textAlign = 'center'; c.font = '400 92px Text'; c.letterSpacing = '-2px'; c.fillText(date + ' 하루', w / 2, 205); c.font = '400 196px Title'; c.letterSpacing = '-11px'; c.fillText(num, w / 2 - 6, 400); c.font = '400 62px Text'; c.letterSpacing = '-1px'; c.fillText('명 (와이즈앱·리테일 추정)', w / 2, 508); t.needsUpdate = true; };
  return g;
}

/* 3: spectacles. Drawn in the plane z = 0, one unit = the receiver's unit */
export function makeSpecs() {
  const g = new THREE.Group(), m = solid(lin('#efe7cd'), { ro: .06, sss: .5 }), tube = (p, r) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => v3(...q))), 40, r, 10), m);
  for (const s of [-1, 1]) { const r = M(new THREE.TorusGeometry(.86, .085, 14, 72), m); r.position.x = s * 1.62; g.add(r); g.add(tube([[s * 2.46, .22, 0], [s * 2.66, .26, -.12], [s * 2.70, .26, -.6], [s * 2.62, .24, -2.0], [s * 2.55, .10, -2.9], [s * 2.5, -.45, -3.35]], .075));
    const l = M(new THREE.CircleGeometry(.82, 48), mat(LV, `varying vec3 vW,vN,vO; varying vec2 vU; void main(){ vec3 n=normalize(vN+vec3(vO.xy*.25,0.)), rd=normalize(vW-uCam); if(dot(n,rd)>0.) n=-n; float e=1.-clamp(-dot(n,rd),0.,1.); vec3 c=envc(reflect(rd,n),.05)*(.05+.9*pow(e,4.))*uTopC*1.6+uTopC*.10; gl_FragColor=vec4(brine(c,vW)*.55,.22); }`, {}, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); l.position.x = s * 1.62; g.add(l); }
  const b = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (.5 + (i / 10 - .5) * .52); b.push([-Math.cos(a) * 1.02, -.62 + Math.sin(a) * 1.02, .02]); } g.add(tube(b, .085)); return g;
}
/** one bubble for every refund, strung like the beads in a glass of champagne: list of [x, y, z, chain, row, rows] */
export function makeColumn(list) {
  const n = list.length, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap(q => [q[0], q[1], q[2]])), 3)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(list.flatMap(q => [q[3], q[4] / q[5], hash(q[3] * 31 + q[4]), 0])), 4));
  const p = new THREE.Points(g, mat(`attribute vec4 aB; uniform float uPxH,uFocal,uAmt,uUp; uniform vec3 uPush; varying float vA,vL; varying vec3 vW; void main(){ float d0=fract(aB.x*.618), k=clamp((uAmt*1.75-.75*aB.y*.8-.15*d0)/.8,0.,1.); k=1.-pow(1.-k,3.);
      vec3 w=position; w.y=mix(.35,w.y,k)+uUp*(1.+.5*d0); w.x+=.050*sin(w.y*2.3-uTime*.8+aB.x*.10)+.004*sin(w.y*5.-uTime*1.7+aB.x*.9)+(1.-k)*.10*sin(w.y*7.+aB.x); w.y+=.007*sin(uTime*2.1-aB.y*9.+aB.x*1.7);
      vec2 d=w.xy-uPush.xy; float q=length(d); w.xy+=d/max(q,.01)*uPush.z*exp(-q*q*7.); vW=w; vec4 v=viewMatrix*vec4(w,1.); vA=smoothstep(0.,.10,k)*smoothstep(1.6,.2,uUp); vL=pow(.5+.5*sin(uTime*1.9-aB.y*6.283*1.0+d0*6.283),6.); gl_Position=projectionMatrix*v; gl_PointSize=(.029+.022*aB.y+.004*aB.z)*uPxH*uFocal/max(-v.z,.2); }`,
    `varying vec3 vW; varying float vA,vL; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.||vA<.01) discard; float z=sqrt(1.-d); vec3 c=vec3(.75,1.,.35)*(pow(1.-z,1.25)*(1.45+.9*vL)+.17)+vec3(1.,1.,.85)*(smoothstep(.20,.0,length(q-vec2(-.35,-.4)))*2.4+.7*smoothstep(.5,.0,length(q-vec2(.3,.45)))); gl_FragColor=vec4(c*vA*exp(-length(vW-uCam)*.05*uDens),1.); }`, { uPxH: u(720), uFocal: u(2), uAmt: u(1), uUp: u(0), uPush: u(v3()) }, { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; p.renderOrder = 30; return p;
}
export function makeBeam() { // one shaft of light, soft at its edges
  const g = new THREE.CylinderGeometry(.35, 1.55, 9, 40, 1, true).translate(0, -4.5, 0);
  return M(g, mat(LV, `uniform float uK; varying vec3 vW,vN,vO; varying vec2 vU; void main(){ float e=abs(dot(normalize(vN),normalize(vW-uCam))); float n=texture2D(tNoise,vec2(vU.x*2.,uTime*.01)).r*.6+.4*texture2D(tNoise,vec2(vU.x*5.,.3-uTime*.008)).r; gl_FragColor=vec4(uTopC*vec3(1.5,1.35,1.4)*pow(e,2.2)*smoothstep(.25,.75,n)*smoothstep(0.,.35,vU.y)*.75*uK,1.); }`, { uK: u(1) }, { side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}

/* 5: the balance. The beam itself is the pickle; this is what hangs from it */
export function makeBalance() {
  const g = new THREE.Group(), en = solid(C.dill, { ro: .05 }), red = solid(lin('#c8301c'), { ro: .05 }), brass = solid(C.mustard, { ro: .12 }), str = solid(lin('#8a9a4a'), { coat: .2, ro: .4 });
  const post = M(lathe([[.16, 1.0], [.20, .8], [.17, .2], [.20, -3], [.26, -5], [.5, -5.6], [1.4, -6.0]], 40), en); g.add(post);
  const boss = M(lathe([[0, .30], [.30, .28], [.42, .18], [.44, 0], [.40, -.2], [0, -.22]], 40).rotateX(Math.PI / 2), brass); boss.position.z = .55; g.add(boss);
  const needle = new THREE.Group(); { const s = new THREE.Shape(); s.moveTo(-.075, 0); s.lineTo(0, 1.85); s.lineTo(.075, 0); needle.add(M(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015 }), red)); needle.position.z = .62; } g.add(needle);
  const arc = M(new THREE.TorusGeometry(1.72, .022, 8, 60, 1.2).rotateZ(Math.PI / 2 - .6), en); arc.position.z = .5; g.add(arc); for (let i = -4; i <= 4; i++) { const t = M(box(.03, i ? .13 : .26, .03, .008), en), a = i * .14; t.position.set(Math.sin(a) * 2.05, Math.cos(a) * 1.72, .5); t.rotation.z = -a; g.add(t); }
  const pan = () => { const p = new THREE.Group(); p.add(M(lathe([[0, -.30], [.8, -.27], [1.25, -.10], [1.42, .10], [1.47, .12], [1.42, .03], [1.2, -.16], [.8, -.33], [0, -.36]], 64), brass)); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, q = v3(Math.cos(a) * 1.44, .1, Math.sin(a) * 1.44), top = v3(0, 2.3, 0), d = top.clone().sub(q), c = M(new THREE.CylinderGeometry(.014, .014, d.length(), 6), str); c.position.copy(q).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); p.add(c); } return p; };
  g.L = pan(); g.R = pan(); g.add(g.L, g.R);
  const seed = M(new THREE.IcosahedronGeometry(.40, 5), solid(C.mustard, { ro: .10, fs: 'float f=texture2D(tNoise,vO.xy*1.6).b; al=mix(vec3(.60,.26,.008),vec3(.92,.50,.03),f); n=normalize(n+(vec3(f,texture2D(tNoise,vO.yz*1.6).b,texture2D(tNoise,vO.xz*1.6).b)-.5)*.3);' })); seed.position.y = .12; g.L.add(seed);
  const flag = paper(1.0, 1.0, 0, print(256, 256, c => { c.fillStyle = '#E63E27'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#FBF6E3'; c.font = '400 200px Title'; c.textAlign = 'center'; c.fillText('나', 126, 198); })); flag.position.set(.62, 1.42, .02); g.L.add(flag); const pole = M(new THREE.CylinderGeometry(.018, .018, 1.6, 8), str); pole.position.set(.10, 1.13, .0); g.L.add(pole);
  g.signs = []; const names = ['가게', '플랫폼', '통신사', '가게', '플랫폼', '통신사', '가게', '플랫폼'], cols = ['#1F4A1D', '#E3A421', '#E63E27', '#FBF6E3'];
  names.forEach((t, i) => { const w = [1.9, 2.1, 1.85, 2.2, 1.7, 2.0, 1.6, 2.3][i], h = [.8, .6, .7, .85, .62, .7, .62, .8][i], q = new THREE.Group(), bg = cols[i % 4], fg = i % 4 === 3 ? '#1F4A1D' : i % 4 === 1 ? '#1F4A1D' : '#FBF6E3'; const pr = print(Math.round(w * 240), Math.round(h * 240), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = fg; c.textAlign = 'center'; const z = Math.min(H * .62, W / (t.length * .98)); c.font = `400 ${z}px Title`; c.letterSpacing = '-4px'; c.fillText(t, W / 2, H / 2 + z * .35); });
    q.add(M(box(w + .06, h + .06, .12, .03), brass)); const f = paper(w, h, 0, pr, { seg: 1, segy: 1, coat: .5 }); f.position.z = .075; q.add(f); q.userData = { w, h }; g.signs.push(q); g.R.add(q); });
  g.needle = needle; return g;
}

/* 6: a shop, a counter, someone who picks up the phone. A picture that is taken once, when the fog is first drawn, then only ever seen through it.
 * shoot() says whether everything was in it: while a page of a Mac gets ready it takes in its shader programs a few at a time, then the picture is taken once more */
export function makeShop() {
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 16 / 9, .1, 100); cam.position.set(0, 2.6, 11.5); cam.lookAt(0, 2.1, 0); cam.updateMatrixWorld();
  const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const s = M(g, m); s.position.set(x, y, z); s.rotation.set(rx, ry, rz); S.add(s); return s; };
  const wall = solid(lin('#8a5a22'), { coat: .1, ro: .6, fs: 'float g=texture2D(tNoise,vO.xy*.12).r; al=mix(vec3(.012,.045,.010),vec3(.030,.085,.018),g); al*=.75+1.5*exp(-dot(vO.xy-vec2(2.4,3.4),vO.xy-vec2(2.4,3.4))*.10); al*=1.-.35*step(vO.y,-.2);' });
  add(new THREE.PlaneGeometry(26, 14), wall, 0, 3, -4);
  const wood = solid(lin('#7a4316'), { ro: .25, coat: .6, fs: 'al*=.7+.6*texture2D(tNoise,vec2(vO.x*.06,vO.y*.7+vO.z*.7)).r;' }), dark = solid(lin('#1c2c12'), { ro: .1 }), red = solid(lin('#cf3520'), { ro: .5, coat: .2 }), shirt = solid(lin('#f3ead0'), { ro: .6, coat: .1 }), skin = solid(lin('#c98d5a'), { ro: .5, coat: .25, sss: .6 }), hair = solid(lin('#22180d'), { ro: .3, coat: .6 }), lamp = mat(LV, 'varying vec3 vW,vN,vO; varying vec2 vU; void main(){ gl_FragColor=vec4(vec3(5.,3.6,1.5),1.); }');
  add(box(20, .35, 3, .08), wood, 0, .15, 1.2); add(box(20, 4, .3, .05), wood, 0, -2, 2.4);
  for (const y of [5.05]) { add(box(7.5, .14, 1, .04), wood, -5.2, y, -3.4); for (let i = 0; i < 8; i++) { const h = .7 + hash(i + y) * .5; add(new THREE.CylinderGeometry(.28, .30, h, 20), solid(lin(['#7e9a26', '#b5721a', '#a5301b', '#d9cda4', '#4c6a1c'][Math.floor(hash(i * 3 + y) * 5)]), { ro: .06 }), -8.4 + i * .8, y + .08 + h / 2, -3.3); } }
  for (const x of [-4.6, .4, 5.4]) { add(new THREE.CylinderGeometry(.015, .015, 5, 6), dark, x, 8.2, .2); add(lathe([[.05, .5], [.12, .42], [.55, 0], [.58, -.03], [.5, 0], [.1, .36]], 32), dark, x, 5.3, .2); add(new THREE.SphereGeometry(.24, 20, 14), lamp, x, 5.22, .2); }
  // the person, seen from behind the shoulder: no face
  const X = 2.9; add(lathe([[0, -1.6], [1.12, -1.55], [1.18, -.6], [1.0, .6], [.98, 1.35], [.80, 1.72], [.36, 1.95], [.30, 2.12]], 48), shirt, X, 1.4, -.8).scale.z = .72;
  add(lathe([[1.14, -1.6], [1.215, -.6], [1.04, .5], [1.0, .95]], 48), red, X, 1.4, -.8).scale.z = .74;
  add(new THREE.CylinderGeometry(.27, .31, .6, 24), skin, X, 3.6, -.8); add(new THREE.SphereGeometry(.60, 40, 30), skin, X, 4.25, -.78).scale.set(.92, 1.08, .98); const hr = add(new THREE.SphereGeometry(.66, 40, 30), hair, X + .03, 4.36, -.70); hr.scale.set(.98, 1.04, 1.04); add(new THREE.SphereGeometry(.30, 24, 18), hair, X + .1, 5.05, -.62);
  const arm = (p, m, r) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => v3(...q))), 40, r, 14), m); arm([[X - .85, 2.95, -.8], [X - 1.45, 2.2, -.4], [X - 1.55, 1.75, .1]], shirt, .29); arm([[X - 1.55, 1.8, .05], [X - 1.35, 2.7, .1], [X - .85, 3.85, -.2]], skin, .17); arm([[X + .85, 2.95, -.8], [X + 1.3, 1.9, -.4], [X + .9, .7, .5]], shirt, .28); arm([[X + .95, .75, .45], [X + .2, .55, .9]], skin, .17); add(new THREE.SphereGeometry(.22, 20, 14), skin, X - .80, 3.98, -.2);
  arm([[X - .72, 4.62, -.2], [X - .98, 4.55, -.12], [X - 1.08, 4.1, -.05], [X - .98, 3.62, .02], [X - .74, 3.5, .06]], dark, .12);
  // the phone body, a notepad, an empty stool
  add(box(1.0, .4, .8, .12), dark, .8, .55, 1.1); add(new THREE.CylinderGeometry(.27, .27, .06, 28), shirt, .8, .72, 1.42, 1.0); add(box(1.1, .05, .8, .02), shirt, 2.4, .36, 1.5, 0, .3); add(new THREE.CylinderGeometry(.34, .30, .6, 28), solid(C.milk, { ro: .1 }), 6.4, .62, 1.0);
  const rt = new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType, samples: 4 }), blur = new THREE.WebGLRenderTarget(1024, 576, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false });
  const q = M(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: u(rt.texture) }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.)),1.);}', depthTest: false })), sc = new THREE.Scene(); sc.add(q);
  const shoot = R => {
    const keep = {}; for (const k of ['uCam', 'uSun', 'uSunC', 'uBgA', 'uBgB']) keep[k] = U[k].value.clone(); const jo = U.uJarOn.value, ek = U.uEnvK.value;
    U.uJarOn.value = 0; U.uEnvK.value = 1; U.uBgA.value.set(.95, .66, .30); U.uBgB.value.set(.34, .16, .05); U.uSun.value.set(.35, .75, .55).normalize(); U.uSunC.value.set(2.7, 2.0, 1.15); U.uCam.value.copy(cam.position);
    const ok = complete(() => { R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(blur); R.render(sc, cam); R.setRenderTarget(null); });
    for (const k in keep) U[k].value.copy(keep[k]); U.uJarOn.value = jo; U.uEnvK.value = ek; if (ok) { rt.dispose(); S.traverse(o => { o.geometry && o.geometry.dispose(); }); } return ok;
  };
  return { texture: blur.texture, shoot, done: false };
}
export function makeFog(word) {
  // a few runs of water, each one starting at the foot of a letter
  const foot = (x, y) => { while (y > 0 && word.image.data[(y * 1280 + x) * 4] < 150) y--; return y; }, drips = [[163, 330, 30], [312, 330, 20], [498, 330, 34], [652, 330, 24], [560, 526, 10], [686, 526, 8]].map(([x, y, l]) => new THREE.Vector3(x, foot(x, y), l));
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.flipY = false; const g = c.getContext('2d');
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const s = M(geo, mat('varying vec2 vQ; void main(){ vQ=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.); }', `uniform sampler2D tShop,tWord,tWipe; uniform float uFog,uScroll,uW,uClear,uKeep; uniform vec3 uDrip[6]; uniform vec2 uPar; varying vec2 vQ;
  float wd(vec2 p){ return (texture2D(tWord,p/vec2(1280.,720.)).r*255.-128.)/127.*40.; }
  vec3 blr(vec2 q,float l){ vec2 e=vec2(1./1024.,1./576.)*exp2(l)*.7; return (textureLod(tShop,q+e*vec2(1.,.4),l).rgb+textureLod(tShop,q+e*vec2(-.4,1.),l).rgb+textureLod(tShop,q+e*vec2(-1.,-.4),l).rgb+textureLod(tShop,q+e*vec2(.4,-1.),l).rgb)*.25; }
  void main(){ vec2 uv=vQ; uv.y-=uScroll; vec2 p=vec2(uv.x*1280.,(1.-uv.y)*720.);
    float d=wd(p); 
    float drip=0., dw=smoothstep(.55,1.,uW); for(int i=0;i<6;i++){ vec3 D=uDrip[i]; float l=D.z*dw, y=clamp(p.y,D.y-12.,D.y+l), dd=length(p-vec2(D.x+1.2*sin(p.y*.09+D.x),y)); drip=max(drip,smoothstep(1.,-1.,dd-mix(3.4,2.4,clamp((p.y-D.y)/max(l,1.),0.,1.)))); drip=max(drip,smoothstep(1.,-1.,length((p-vec2(D.x,D.y+l))*vec2(1.,.8))-3.9)); } drip*=dw;
    float ed=(texture2D(tNoise,p/420.).r-.5)*9.; float w=smoothstep(-2.5,2.5,d+ed+2.6)*uW; w=max(w,drip*.9); w=max(w,texture2D(tWipe,p/vec2(1280.,720.)).r*(1.-uKeep*smoothstep(690.,650.,p.x)*smoothstep(525.,550.,p.y))); w=max(w,uClear);
    float f=uFog*(1.-w);
    float b1=texture2D(tNoise,p/300.+.6).b, b2=texture2D(tNoise,p/300.+.3).b; vec3 bead=vec3(0.); for(int k=0;k<2;k++){ float cs=k==0?8.:15.; vec2 g=p/cs+float(k)*.37, ig=floor(g); vec4 r=texture2D(tNoise,(ig+.5)/256.+float(k)*.31), r2=texture2D(tNoise,(ig+vec2(97.5,31.5))/256.); vec2 o=g-ig-.3-.4*vec2(r.a,r2.a); float R2=(.12+.22*fract(r.a*7.7))*step(k==0?.30:.62,fract(r2.a*5.3))*(1.-step((ig.x+1.)*cs,720.)*step(525.,(ig.y+1.)*cs)); float q=length(o)/max(R2,.001); if(q<1.) bead=vec3(o/max(R2,.001),sqrt(1.-q*q)); } float bd=(1.-bead.z)*step(.001,bead.z)*f;   
    vec2 sh=(uv-.5)*.94+.5+uPar; vec2 rf=vec2(texture2D(tNoise,p/700.).r-.5,texture2D(tNoise,p/700.+.4).r-.5)*.010*w;
    vec3 sharp=blr(sh+rf,.4)*1.05, soft=blr(sh+vec2(b2-.5,b1-.5)*.0025,4.5);
    vec3 veil=mix(vec3(.66,.74,.40),vec3(.92,.93,.70),smoothstep(.0,.9,uv.y+.25*texture2D(tNoise,p/1500.).r));
    vec3 fg=mix(soft*1.25,veil,.56)+(b2-.5)*.04; float on=step(.001,bead.z); fg=mix(fg,fg*.90+soft*.10,on); fg*=1.-.20*bd*step(0.,-bead.y+.2); fg+=vec3(1.,1.,.85)*on*(smoothstep(.45,.0,length(bead.xy-vec2(-.35,-.4)))*.30+smoothstep(.2,1.,bead.y)*.10);
    vec3 c=mix(sharp,fg,f); float rim=smoothstep(.15,.5,w)*smoothstep(.95,.5,w); c=mix(c,c*.62,rim*.55*uFog); c+=vec3(1.,.95,.7)*rim*.06;
    gl_FragColor=vec4(c,1.); }`, { tShop: u(null), tWord: u(word), tWipe: u(t), uFog: u(1), uScroll: u(0), uW: u(1), uClear: u(0), uKeep: u(1), uPar: u(new THREE.Vector2()), uDrip: u(drips) }, { depthTest: false, depthWrite: false }));
  s.renderOrder = -9; s.key = '';
  const SW = [[197, 22], [256, 12], [205, 38], [266, 36], [206, 58], [272, 62], [214, 84], [276, 88], [216, 110], [272, 114]].map(q => v3(q[0], q[1], 0)), SC = new THREE.CatmullRomCurve3(SW, false, 'catmullrom', .35).getSpacedPoints(120);
  s.wipe = (list, now, big, base = 0) => { const live = (list || []).filter(p => now - p[2] < 9 && now - p[2] > -.5), key = live.length ? now.toFixed(2) : 'e' + big.toFixed(3) + base.toFixed(3); if (key === s.key) return; s.key = key; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'lighten'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 1; i < live.length; i++) { const a = live[i - 1], b = live[i]; if (b[3]) continue; const k = Math.min(1, (9 - (now - b[2])) / 4), v = Math.round(255 * Math.max(0, k)); for (const [w, m] of [[25, .2], [21, 1]]) { g.strokeStyle = `rgb(${v * m | 0},${v * m | 0},${v * m | 0})`; g.lineWidth = w; g.beginPath(); g.moveTo(a[0] / 4, a[1] / 4); g.lineTo(b[0] / 4, b[1] / 4); g.stroke(); } }
    if (base > 0) for (const [w, m] of [[25, .2], [20, 1]]) { g.strokeStyle = `rgb(${255 * m | 0},${255 * m | 0},${255 * m | 0})`; g.lineWidth = w * Math.min(1, base * 12); g.beginPath(); g.moveTo(SC[0].x, SC[0].y); for (let i = 1; i <= base * 120; i++) g.lineTo(SC[i].x, SC[i].y); g.stroke(); }
    if (big > 0) { const P = []; for (let i = 0; i <= 60; i++) { const q = i / 60; P.push([mix(-30, 350, .5 - .5 * Math.cos(q * Math.PI * 5)), mix(-10, 195, q)]); } const n = big * 60; for (const [w, m] of [[64, .16], [58, 1]]) { g.strokeStyle = `rgb(${255 * m | 0},${255 * m | 0},${255 * m | 0})`; g.lineWidth = w; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i <= n; i++) g.lineTo(...P[i]); const f = n - Math.floor(n), i = Math.min(59, Math.floor(n)); g.lineTo(mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)); g.stroke(); } }
    t.needsUpdate = true; };
  return s;
}

/* 7: the words pressed into the lid, and the two loose ends of the cord */
export const lidPrint = () => { const c = document.createElement('canvas'); c.width = c.height = 1280; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 1280); g.fillStyle = '#fff'; g.textAlign = 'center'; const k = 1280 / 4.8; const line = (t, y, z, sp) => { g.font = `400 ${z * k}px Title`; g.letterSpacing = `${sp * z * k}px`; g.fillText(t, 640 + sp * z * k / 2, 640 + y * k); }; line('걸기 전에,', -1.80, .34, -.05); line('먼저 묻는다', -1.28, .49, -.05); line('첫마디에,', 1.42, .34, -.05); line('AI라고 밝힌다', 1.88, .43, -.05); line('승인', .30, .86, -.06);
  const b = document.createElement('canvas'); b.width = b.height = 1280; const h = b.getContext('2d'); blurred(h, 2.2, q => q.drawImage(c, 0, 0)); const t = new THREE.CanvasTexture(b); t.flipY = false; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
export function makePlug() { return M(lathe([[0, .34], [.14, .32], [.20, .2], [.21, -.1], [.17, -.24], [.09, -.3], [.08, -.42]], 28).rotateZ(-Math.PI / 2), solid(C.milk, { ro: .08 })); }

/* 8: the cupboard */
export const COLS = 9, ROWS = 3, PX = 7.55, PY = 12.4, SHY = 19.8 + PY;
const TXT = ['', '문', '이', '', '닫', '히', '기', '', '', '', '', '시', '작', '했', '다', '', ['당신'], '', '', ['SKT'], ['KT'], ['LG유플러스'], ['네이버'], ['쿠팡'], ['정부'], '', ''];
export const OPEN = 16, HOVER = 24; // the jar that is still open: yours. And the one whose lid has not come down yet: the government is still writing its rules
export function makeShelf() {
  const g = new THREE.Group(), n = COLS * ROWS, cell = 340, ch = 290, A = document.createElement('canvas'); A.width = 2040; A.height = 1450; const c = A.getContext('2d'); c.textAlign = 'center';
  const lab = []; TXT.forEach((t, i) => { if (!t) return; const k = lab.length, x = (k % 6) * cell, y = Math.floor(k / 6) * ch; lab.push(i); const mine = i === OPEN; c.fillStyle = mine ? '#E63E27' : '#FBF6E3'; c.fillRect(x + 2, y + 2, cell - 4, ch - 4); c.fillStyle = mine ? '#FBF6E3' : typeof t === 'string' ? '#E63E27' : '#E3A421'; c.fillRect(x + 2, y + 2, cell - 4, 14); c.fillRect(x + 2, y + ch - 16, cell - 4, 14); c.fillStyle = mine ? '#FBF6E3' : '#1F4A1D'; if (typeof t === 'string') { c.font = '400 236px Title'; c.fillText(t, x + cell / 2, y + 228); } else { c.letterSpacing = '-5px'; c.font = '400 100px Title'; const z = Math.min(150, 100 * 288 / c.measureText(t[0]).width); c.font = `400 ${z}px Title`; if (t[0] === 'LG유플러스') { c.font = '400 104px Title'; c.fillText('LG', x + cell / 2, y + 126); c.letterSpacing = '-8px'; c.font = '400 88px Title'; c.fillText('유플러스', x + cell / 2 - 3, y + 232); } else c.fillText(t[0], x + cell / 2, y + 145 + z * .37); c.letterSpacing = '0px'; } });
  const at = new THREE.CanvasTexture(A); at.colorSpace = THREE.SRGBColorSpace; at.anisotropy = 8; at.generateMipmaps = true; at.minFilter = THREE.LinearMipmapLinearFilter;
  const pos = i => v3((i % COLS - (COLS - 1) / 2) * PX, -Math.floor(i / COLS) * PY, 0); g.pos = pos;
  const jm = mat(`attribute float aI; uniform vec4 uHov; varying vec3 vW,vN,vO; varying vec2 vU; varying float vI; ` + `void main(){ vI=aI; vO=position; vU=uv; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    `uniform vec4 uHov; uniform float uFlat; varying vec3 vW,vN,vO; varying vec2 vU; varying float vI; void main(){ vec3 n=normalize(vN), rd=normalize(vW-uCam); if(dot(n,rd)>0.) n=-n; float ndv=clamp(-dot(n,rd),0.,1.), e=1.-ndv; float wl=7.9+.12*sin(vI*5.); float w=smoothstep(wl+.05,wl-.05,vO.y); float hv=smoothstep(1.2,0.,abs(vI-uHov.x))*uHov.y;
      vec2 q=vec2(vO.x/3.1,vO.y/8.); vec3 b=mix(vec3(.05,.13,.008),vec3(.42,.60,.06),smoothstep(-.1,1.05,q.y+.18*(1.-e))); float s=0., id=floor(vI+.5); for(int k=0;k<4;k++){ float f=float(k)+id*4.; vec2 c=vec2((fract(sin(f*12.9)*43.7)-.5)*1.1,.14+float(k)*.21), d=q-c; float a=(fract(sin(f*7.1)*91.3)-.5)*1.6; d=mat2(cos(a),-sin(a),sin(a),cos(a))*(d*vec2(1.,2.58)); d.y+=d.x*d.x*.7-.1; float r=.20+.09*smoothstep(.35,.7,abs(d.x)); s=max(s,smoothstep(.05,-.04,length(vec2(max(abs(d.x)-.55,0.),d.y))-r)); }
      b=mix(b,vec3(.020,.060,.006)+.05*texture2D(tNoise,q*2.+vI*.1).b*vec3(.5,1.,.1),s*.8*(1.-.4*e)); b=mix(b,mix(uTopC,uDeepC,.25)*1.0,uFlat*step(abs(vI-${OPEN}.),.5));
      vec3 air=vec3(.055,.10,.03)+uBgB*.15; vec3 c=mix(air,b*(1.+hv*.9),w); c+=uTopC*.35*smoothstep(.10,.0,abs(vO.y-wl))*(1.-e); c=mix(c,vec3(.012,.035,.008),smoothstep(.62,.98,e)*.85*(1.-uFlat*step(abs(vI-${OPEN}.),.5))); c+=vec3(.6,.8,.3)*smoothstep(.93,1.,e)*.35; c+=envc(reflect(rd,n),.05)*(.035+.6*pow(e,5.))*(.75+hv*.5)*(1.-.8*uFlat*step(abs(vI-${OPEN}.),.5)); c*=.80+.2*smoothstep(0.,1.5,vO.y); gl_FragColor=vec4(c,1.); }`, { uHov: u(new THREE.Vector4(-9, 0, 0, 0)), uFlat: u(0) });
  const jars = new THREE.InstancedMesh(new THREE.LatheGeometry(JAR.filter((_, i) => i % 2 === 0), 44), jm, n), T = new THREE.Matrix4(); jars.frustumCulled = false; for (let i = 0; i < n; i++) { T.makeTranslation(...pos(i)); jars.setMatrixAt(i, T); } jars.geometry.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i)), 1));
  const lids = makeLid(n);
  const lg = new THREE.PlaneGeometry(1, 1, 24, 1); lg.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(lab.flatMap((_, k) => [k % 6 / 6, 1 - (Math.floor(k / 6) + 1) / 5])), 2));
  const labels = new THREE.InstancedMesh(lg, mat(`attribute vec2 aA; varying vec3 vW,vN; varying vec2 vU; void main(){ float a=position.x*2.06; vec3 p=vec3(sin(a)*3.2,position.y*5.7+4.3,cos(a)*3.2); vN=vec3(sin(a),0.,cos(a)); vU=aA+uv*vec2(1./6.,1./5.); vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, `uniform sampler2D tP; varying vec3 vW,vN; varying vec2 vU; void main(){ vec3 al=texture2D(tP,vU).rgb*(1.+(texture2D(tNoise,vU*9.).b-.5)*.08); gl_FragColor=vec4(lit(al,normalize(vN),vW,1.,.2,.35,al*.2),1.); }`, { tP: u(at) }), lab.length); labels.frustumCulled = false; lab.forEach((i, k) => { T.makeTranslation(...pos(i)); labels.setMatrixAt(k, T); });
  const wood = solid(lin('#4a5a1e'), { ro: .3, coat: .35, fs: 'float w=texture2D(tNoise,vec2(vO.x*.02,vO.y*.5+vO.z*.35)).r; al=mix(vec3(.030,.058,.012),vec3(.10,.15,.03),w); ' });
  for (let r = -1; r <= ROWS; r++) { const b = M(box(90, .9, 9, .12), wood); b.position.set(0, -r * PY - .46, 0); g.add(b); }
  const wallM = solid(lin('#16300f'), { ro: .5, coat: .05, fs: 'float w=texture2D(tNoise,vec2(vO.x*.09,vO.y*.012)).r; al=vec3(.012,.034,.008)*(.6+.9*w); al*=1.-.5*smoothstep(.0,.03,.03-abs(fract(vO.x/7.)-.5));' }); const wl = M(new THREE.PlaneGeometry(120, 70), wallM); wl.position.set(0, -10, -4.4); g.add(wl);
  // a notice hung over two of the empty jars: the line that ties this page to the one before
  const nt = paper(16.4, 7.3, 0, print(1312, 584, (c, w, h) => { c.fillStyle = '#FBF6E3'; c.fillRect(0, 0, w, h); c.fillStyle = '#E63E27'; c.fillRect(0, 0, w, 20); c.fillRect(0, h - 20, w, 20); c.fillStyle = '#1F4A1D'; c.strokeStyle = '#1F4A1D'; c.lineWidth = 2; c.textAlign = 'center'; c.font = '400 106px Text'; c.letterSpacing = '-5px'; ['규칙과 별개로,', '회사들은 AI의 전화와', '접속을 막기 시작했다'].forEach((q, i) => { c.fillText(q, w / 2, 178 + i * 146); c.strokeText(q, w / 2, 178 + i * 146); }); }), { seg: 8, segy: 2, coat: .2 }); nt.position.set(26.4, 5.0, 4.4); g.add(nt); g.note = nt;
  for (const s of [-1, 1]) { const r = M(new THREE.CylinderGeometry(.06, .06, 6, 6), solid(C.milk, { coat: .2 })); r.position.set(26.4 + s * 6.4, 11.6, 4.3); g.add(r); }
  g.add(jars, lids, labels); g.jars = jars; g.lids = lids; g.n = n; return g;
}
