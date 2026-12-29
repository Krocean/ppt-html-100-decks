/* places2.js : scenes 5 to 9. */
import * as THREE from 'three';
import { mat, U } from './base.js';
import { neon, glyph } from './neon.js';
import { Solid, board, bit } from './props.js';
import { near, sheet, text, shear } from './places.js';
import { seeded, mix, span, smooth, smoother, clamp } from './stage.js';
const DK = '#1c0f22', MD = '#2c1732';
/* ---------- 5. the gauge. value in 100 million dollars, 0..30 over 270 degrees ---------- */
export const A0 = 225, A1 = -45, VMAX = 30; const ang = v => (A0 + (A1 - A0) * v / VMAX) * Math.PI / 180;
export const GX = .30, GY = -.015, GR = .425, CELL = [.336, -.215]; // centre and radius of the dial in camera space at z = -1.2
export function buildGauge(scene) {
  const G = new THREE.Group(); G.matrixAutoUpdate = false; scene.add(G); const Q = new THREE.Group(); G.add(Q); const D = new THREE.Group(); Q.add(D); D.position.set(GX, GY, -1.2);
  const PX = 1200, dial = board(GR * 2, GR * 2, PX / (GR * 2), (g, W, H) => {
    const c = W / 2, r = W / 2; const q = g.createRadialGradient(c, c, 0, c, c, r); q.addColorStop(0, '#2a0f3e'); q.addColorStop(.72, '#1a0829'); q.addColorStop(1, '#0c0314'); g.fillStyle = q; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill();
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(255,190,220,${.012 + .01 * (i % 3)})`; g.lineWidth = 1; g.beginPath(); g.arc(c, c, r * .60 * (i / 90) + 4, 0, 7); g.stroke(); }
    const P = (v, k) => [c + Math.cos(ang(v)) * r * k, c - Math.sin(ang(v)) * r * k];
    for (let v = 0; v <= 30; v += .5) { const M = v % 5 === 0, m = v % 1 === 0; g.strokeStyle = M ? '#ffe6f2' : m ? '#ff9ac4' : '#8d4a80'; g.lineWidth = M ? 11 : m ? 5 : 3; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...P(v, .945)); g.lineTo(...P(v, M ? .845 : m ? .885 : .905)); g.stroke(); }
    text(g, '추정 개발비, 억 달러', c, c * 1.225, 38, { a: 'center', c: '#ff9ac4' });
    text(g, '79.99달러짜리로 셈하면', c, c * 1.34, 38, { a: 'center', c: '#ffc9a0' });
  }, { self: .62, alpha: true }); D.add(dial);
  // the figures float just above the needle, so that it never crosses them
  const figs = board(GR * 2, GR * 2, PX / (GR * 2), (g, W) => { const c = W / 2, r = W / 2; for (let v = 0; v <= 30; v += 5) { const x = c + Math.cos(ang(v)) * r * .70, y = c - Math.sin(ang(v)) * r * .70; g.font = '92px Accent'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#1c0a2c'; g.strokeText(String(v), x, y + 4); g.fillStyle = '#ffe6f2'; g.fillText(String(v), x, y + 4); } }, { self: .62, alpha: true }); figs.position.z = .042; D.add(figs);
  // the two bands of the guesses, as glass tubes
  const arc = (v0, v1, r, w, c, k, n = 60) => { const p = new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const a = ang(v0 + (v1 - v0) * i / n); return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, .012); })); const m = bit(2, { uC: { value: new THREE.Color(c) }, uI: { value: k } }); const me = new THREE.Mesh(new THREE.TubeGeometry(p, n, w, 10), m); D.add(me); return me; };
  const b1 = arc(10, 15, GR * 1.012, .0085, '#ff8a2a', 1.3); const b2 = []; for (let v = 20; v < 29.6; v += 1.0) b2.push(arc(v, v + .55, GR * 1.012, .0085, '#ff3f8a', 1.3 * (1 - (v - 20) / 13), 10));
  const s = new Solid(); const ring = new THREE.TorusGeometry(GR * 1.085, .030, 18, 120); s.add(ring, '#2a1630', new THREE.Matrix4().makeTranslation(0, 0, .0)); const ring2 = new THREE.TorusGeometry(GR * 1.045, .010, 10, 120); s.add(ring2, '#6d4262', new THREE.Matrix4().makeTranslation(0, 0, .015)); const hd = new THREE.Shape(); hd.moveTo(-2.4, -1.3); hd.lineTo(-2.4, .50); hd.quadraticCurveTo(-1.2, .50, -.62, .505); hd.quadraticCurveTo(0, .60, .62, .505); hd.quadraticCurveTo(1.2, .50, 2.4, .50); hd.lineTo(2.4, -1.3); const pl = new THREE.ExtrudeGeometry(hd, { depth: .06, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 4, curveSegments: 40 }); s.add(pl, '#120819', new THREE.Matrix4().makeTranslation(0, 0, -.105)); D.add(s.mesh({ uGloss: { value: 1.7 } }));
  // needle
  const N = new THREE.Group(); D.add(N); const sh = new THREE.Shape([[-.060, -.0085], [.30, -.0042], [.372, 0], [.30, .0042], [-.060, .0085]].map(p => new THREE.Vector2(...p))); const ng = new THREE.ExtrudeGeometry(sh, { depth: .006, bevelEnabled: false }); ng.translate(0, 0, .03); const em = (c, k) => bit(3, { uC: { value: new THREE.Color(c).multiplyScalar(k) } }); N.add(new THREE.Mesh(ng, em('#ff5a3a', 2.6)));
  const hub = new Solid(); hub.cyl(0, 0, .034, .040, .03, '#3a2038', 0, [Math.PI / 2, 0, 0], .036, 40); hub.cyl(0, 0, .052, .016, .01, '#7a4a6a', 0, [Math.PI / 2, 0, 0], .014, 30); D.add(hub.mesh({ uGloss: { value: 2 } }));
  // odometer: five wheels of figures
  const c = document.createElement('canvas'); c.width = 128; c.height = 1280; const g = c.getContext('2d'); g.fillStyle = '#ffe6f2'; g.fillRect(0, 0, 128, 1280); g.fillStyle = '#2a0c36'; g.font = '108px Title'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { g.fillText(String(i), 64, i * 128 + 70); g.fillRect(0, i * 128 - 1, 128, 2); } const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const wheels = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.048, .070), bit(4, { uMap: { value: t }, uD: { value: 0 } })); m.position.set(-.120 + i * .052, -.200, .006); D.add(m); return m; });
  const un = board(.10, .06, 1500, (g, W, H) => text(g, '만 장', W / 2, H * .70, 50, { a: 'center' }), { self: .8, alpha: true }); un.position.set(.106, -.200, .006); D.add(un);
  // left: the title in tubes, and what is known
  const T = neon({ lines: [{ t: '아무도', size: .150, x: 0, y: .115 }, { t: '모르는 값', size: .150, x: 0, y: -.045 }], color: '#ff4f9a', rim: '#ff9a45', r: .024, depth: .075, hot: .6, body: '#210a2c' }); T.position.set(-.708, .135, -1.19); Q.add(T);
  const nt = board(.55, .30, 1500, (g, W, H) => { const L = ['락스타는 GTA VI를 만든 값을', '밝힌 적이 없다.', '널리 도는 추정은 10억~15억 달러,', '비공식 셈은 20억 달러가 넘는다.']; L.forEach((l, i) => text(g, l, 4, 50 + i * 62, 45)); g.fillStyle = '#ff8a2a'; g.fillRect(6, 292, 60, 11); text(g, '10억~15억 분석가 추정', 84, 312, 38, { c: '#ffc9a0' }); g.fillStyle = '#ff3f8a'; for (let i = 0; i < 4; i++) g.fillRect(6 + i * 16, 354, 10, 11); text(g, '20억 넘음 비공식', 84, 374, 38, { c: '#ffc9a0' }); }, { self: .8, alpha: true }); nt.position.set(-.428, -.125, -1.19); Q.add(nt);
  return { G, wheels, digits: t, update(P, light, S, cam) {
    G.visible = P.ga > .001; if (!G.visible) return; shear(G.matrix, cam, P); G.matrixWorldNeedsUpdate = true; const k = Math.tan(P.fov * Math.PI / 360) / Math.tan(20 * Math.PI / 180); const kk = k * P.gk; Q.scale.set(kk, kk, 1); const o = 1 - P.ga; Q.position.set(-.1 * o + P.gx * k, -1.15 * o * o - .25 * o + P.gy * k, P.gz + o * .1); const still = P.ga * (1 - P.gs); Q.rotation.set(-o * .9 + S.py * .02 * still, S.px * .010 * still, 0);
    const free = 14.6 + 3.9 * Math.sin(S.time * .53) * Math.sin(S.time * .31 + 1) + .35 * Math.sin(S.time * 9.1) * Math.sin(S.time * 2.3) + .5 * Math.sin(S.time * 1.7); const h = smoother(clamp((S.time - S.user.bAt) / .6)); let v = S.user.b == null ? free : mix(S.user.b0 ?? free, S.user.b, h); v += P.gs * 34; const vv = Math.min(v + (S.user.b == null ? 0 : .05 * Math.sin(S.time * 11)), 31.5); N.rotation.z = ang(vv); const n = Math.min(v, 30) * 1e8 / 79.99 / 1e4; this.value = v;
    wheels.forEach((w, i) => { const p = 10 ** (3 - i), q = n / p; const lo = Math.floor(q), fr = q - lo; w.material.uniforms.uD.value = i === 3 ? (S.user.b == null || P.gs ? mix(q, Math.round(q), smooth(span(P.gs, .5, 1))) : Math.round(q)) % 10 : (lo % 10) + smooth(span(fr, 1 - 1 / p, 1)); }); T.userData.u.uOn.value = P.gn; b1.material.uniforms.uI.value = 1.3 * P.gn; b2.forEach((b, i) => { b.material.uniforms.uI.value = 1.2 * P.gn * (1 - i / 13); });
  } };
}
/* ---------- 6. the wall of windows ---------- */
export const FS = 4460;
export function buildFacade(scene) {
  const G = new THREE.Group(); G.position.set(0, 0, -FS); scene.add(G); const W = 180, H = 104; const u = { uWave: { value: .5 }, uGate: { value: 1 }, uOpen: { value: 0 }, uNeo: { value: 1 }, uHero: { value: 0 }, uUp: { value: 1 }, uDig: { value: null } };
  const g = new THREE.PlaneGeometry(W, H, 2, 1); g.translate(0, H / 2, 0);
  const half = sd => { const h = new THREE.PlaneGeometry(W / 2, H); h.translate(sd * W / 4, H / 2, 0); return new THREE.Mesh(h, mat(`varying vec3 vP,vO;uniform float uOpen,uSide;void main(){vO=position;vec3 p=position;p.x+=uSide*uOpen;vec4 w=modelMatrix*vec4(p,1.);w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    `varying vec3 vP,vO;uniform float uWave,uNeo,uHero,uUp;uniform sampler2D uDig;
void main(){vec2 C=vec2(2.5,2.9);vec2 q=vec2(vO.x,vO.y)/C;vec2 id=floor(q),f=fract(q);vec3 V=normalize(vP-uCam);float zone=floor((vO.x+90.)/7.5);float r=h21(id),r2=h21(id+37.),r3=h21(id+91.);
 float mx=.10,my=.15;vec2 aa=fwidth(q);vec2 w=smoothstep(vec2(mx)-aa,vec2(mx)+aa,f)*smoothstep(vec2(mx)-aa,vec2(mx)+aa,1.-f);float win=w.x*smoothstep(my-aa.y,my+aa.y,f.y)*smoothstep(.07-aa.y,.07+aa.y,1.-f.y);
 float col=abs(fract((vO.x+90.)/7.5)-.5);float pil=smoothstep(.455,.47,col);win*=1.-pil;
 // the room behind the glass
 vec3 ro=vec3((f-.5)*C,0.),rd=vec3(V.xy,abs(V.z)+1e-3);rd=normalize(rd);vec3 b=vec3(C*.5,2.6);vec3 t3=vec3((sign(rd.x)*b.x-ro.x)/rd.x,(sign(rd.y)*b.y-ro.y)/rd.y,b.z/rd.z);float t=min(t3.x,min(t3.y,t3.z));vec3 h=ro+rd*t;float isC=step(t3.y,min(t3.x,t3.z))*step(0.,rd.y),isB=step(t3.z,min(t3.x,t3.y));
 vec3 room=vec3(.42,.36,.36)*(1.-.22*h.z/2.6);room*=mix(1.,.7,isB);float lamp=isC*step(abs(h.x),.42)*step(abs(h.z-1.2),.7);float desk=isB*step(h.y,-.35-.25*r3)*step(abs(h.x-(r2-.5)),.65);float chair=isB*step(length((h.xy-vec2((r-.5)*1.2,-.62))*vec2(1.,.72)),.26);room*=1.-.72*max(desk,chair);
 float blind=step(.72,r2)*step(1.-f.y,.1+.6*r3);
 // midnight passes: offices go dark, other rooms start to flicker
 float edge=(zone+.5)/24.;float wv=uWave+(r-.5)*.07;float gone=smoothstep(-.012,.012,wv-edge);
 float work=step(.16,r)*(uUp>=1.?1.:max(smoothstep(0.,.22,uUp*1.22-h21(id+53.)),step(abs(id.x-10.)+abs(id.y-20.),.5)));vec3 warm=mix(vec3(1.,.46,.15),vec3(1.,.62,.30),r3);vec3 cOn=(room*warm*1.5+lamp*warm*2.6)*work;cOn=mix(cOn,warm*.62*(.8+.2*step(.3,fract(f.y*16.))),blind*work);
 float home=step(.66,r2)*step(.3,r);float fl=.72+.28*sin(uTime*(1.1+r*1.6)+r*40.)*sin(uTime*.73+r3*20.);vec3 tv=mix(vec3(1.,.16,.45),vec3(.10,.62,.72),step(.62,r3));vec3 cOff=room*tv*home*fl*(1.5+1.2*exp(-dot(h.xy,h.xy)));
 vec3 c=mix(cOn,cOff,gone);
 // glass
 vec3 R=vec3(V.x,V.y,-V.z);float gs=.035+.1*pow(max(1.-abs(V.z),0.),3.);vec3 rf=mix(uHor,uZen,clamp(.4+vO.y/90.+.10*(r-.5),0.,1.))*gs*2.2*uSky;c=c+rf;
 // round the words the rooms are already empty
 vec2 e1=abs(vO.xy-vec2(0.,46.2))-vec2(37.,5.5),e2=abs(vO.xy-vec2(-24.,63.))-vec2(21.,3.);float hush=1.-smoothstep(0.,6.,min(length(max(e1,0.)),length(max(e2,0.))));c*=1.-.90*hush;
 if(uHero>.001&&abs(id.x-10.)+abs(id.y-20.)<.5){vec2 k=(f-.5)*C/vec2(2.,2.917);float a=asin(clamp(k.y*1.84,-1.,1.))/1.168;float s=cos(a*1.25);c=mix(c,textureLod(uDig,vec2(k.x+.5,.95+a*.062),0.).rgb*vec3(1.,.72,.62)*s*s*.85,uHero);}
 // stone
 vec4 n=texture2D(uNoise,vO.xy*.03);vec3 al=vec3(.095,.060,.105)*(.7+.6*n.r)*(1.+.7*pil)*(.85+.3*step(.05,f.y));vec3 st=al*(uAmb*1.6*uSky+lights(vP,vec3(0.,0.,1.),.4));st+=al*warm*.35*(1.-gone)*work*(1.-win)*(1.-.9*hush);
 c=mix(st,c,win);c+=win*lights(vP,vec3(0.,0.,1.),1.)*.012;
 float road=length(max(abs(vO.xy-vec2(0.,4.))-vec2(9.,6.),0.));if(road<1.)discard;c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, { ...u, uSide: { value: sd } })); };
  const L = half(-1), R = half(1); G.add(L, R);
  const n1 = neon({ lines: [{ t: '세계가 자리를 비웠다', size: 6.6, x: 0, y: 0, align: 'c' }], color: '#ff8a2a', rim: '#ff3f8a', r: .024, hot: .5 }), n2 = neon({ lines: [{ t: '1억 2,500만 시간', size: 14, x: 0, y: 0, align: 'c', sp: -.01 }], color: '#ff4f9a', rim: '#ff9a45', r: .023, hot: .6 });
  n1.position.set(-24, 60.5, 1.2); n2.position.set(0, 40.5, 1.2); const nn = new THREE.Group(); nn.add(n1, n2); const s = new Solid(); for (const y of [41.5, 48]) s.box(0, y, .5, 88, .3, .3, DK); for (const y of [61.5, 64.5]) s.box(-24, y, .5, 50, .22, .22, DK); nn.add(s.mesh());
  const pl = board(90, 13.4, 24, (g, w, h) => { g.fillStyle = '#1d0a30'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff8a2a'; g.fillRect(0, 0, 12, h); text(g, '출시 뒤 첫 24시간 동안 생중계를 본 시간의 합이다. (Streams Charts 집계)', 48, 92, 54); text(g, '한 사람이 쉬지 않고 보면 약 1만 4천 년이 걸린다. (우리 계산)', 48, 174, 54); text(g, '출시일에 쉬겠다는 영국 휴가 신청의 4.63%가 이유에 GTA를 적었다. (BrightHR 고객사 집계)', 48, 256, 54, { c: '#ffc9a0' }); }, { self: .55, alpha: true }); pl.position.set(2.0, 26.6, 1.4); nn.add(pl); G.add(nn);
  return { G, u, update(P, light, S) { G.visible = near(P, 3760, FS + 30); if (!G.visible) return; u.uHero.value = P.hero; u.uUp.value = P.up; u.uWave.value = P.wave; u.uOpen.value = P.open * 80; n1.userData.u.uOn.value = P.fn; n2.userData.u.uOn.value = P.fn; const k = P.fn * (1 - smooth(span(P.open, 0, .02))); light(0, -20, 46, -FS + 7, '#ff3f90', k * .7, 16); light(1, 20, 46, -FS + 7, '#ff3f90', k * .7, 16); light(2, -24, 63, -FS + 5, '#ff8a2a', k * .5, 12); } };
}
/* ---------- 7. the road parts ---------- */
export const KS = 5316;
export function buildFork(scene) {
  const G = new THREE.Group(); scene.add(G); const s = new Solid(); const D = 5358;
  const a = neon({ lines: [{ t: '99', size: 27, x: 0, y: 0, align: 'c', sp: -.02 }], color: '#ff4f9a', rim: '#ff9a45', r: .022, hot: .6 }), b = neon({ lines: [{ t: '5.7', size: 27 * .57, x: 0, y: 0, align: 'c', sp: -.02 }], color: '#14c4d0', rim: '#ff5f9c', r: .024, hot: .5, body: '#081c26' }); a.position.set(-23, 11.6, -D); b.position.set(23.5, 13.2, -D); G.add(a, b); const hd = neon({ lines: [{ t: '같은 게임, 두 개의 점수', size: 7.0, x: 0, y: 0, align: 'c' }], color: '#ff8a2a', rim: '#ff3f8a', r: .026, hot: .5 }); hd.position.set(0, 40.6, -D); G.add(hd);
  const pa = board(29, 7.4, 34, (g, w, h) => { sheet(g, w, h, { r: 18 }); text(g, '평론가의 점수', 40, 108, 80); text(g, '100점 만점', w - 40, 106, 62, { a: 'right', c: '#ffc9a0' }); text(g, '비평가 평점을 모은 값', 40, 200, 62, { c: '#ffd9e8' }); }, { self: .45, alpha: true }); pa.position.set(-23, 6.6, -D + .2); const pb = board(29, 7.4, 34, (g, w, h) => { sheet(g, w, h, { r: 18, a: '#0f5a68', b: '#0a3c4a' }); text(g, '이용자의 점수', 40, 108, 80); text(g, '10점 만점', w - 40, 106, 62, { a: 'right', c: '#bdf0f2' }); text(g, '버그, 성능, 시리즈의 변화를 꼽았다', 40, 200, 62, { c: '#e6fbfb' }); }, { self: .45, alpha: true }); pb.position.set(23.5, 6.6, -D + .2); G.add(pa, pb);
  for (const y of [39.4, 47.6]) s.box(0, y, -D - .9, 76, .34, .34, DK); for (const x of [-36.4, 33.6]) s.box(x, 24, -D - 1, .5, 48, .5, DK);
  for (const [x, w, h] of [[-23, 32, 31], [23.5, 24, 24]]) { for (const e of [-1, 1]) s.box(x + e * w * .42, h / 2, -D - 1, .5, h, .5, DK); for (let y = 10; y < h - 1; y += 5.5) s.box(x, y, -D - .9, w * .9, .24, .24, DK); }
  G.add(s.mesh());
  return { a, b, update(P, light, S) { G.visible = near(P, 4470, 5420); if (!G.visible) return; const p = P.side; a.userData.u.uOn.value = P.kn; b.userData.u.uOn.value = P.kn; hd.userData.u.uOn.value = P.kn; a.userData.u.uK.value = 1 - .8 * smooth(clamp(p)); b.userData.u.uK.value = 1 - .8 * smooth(clamp(-p)); pa.userData.u.uSelf.value = .15 + .45 * (1 - smooth(clamp(p))); pb.userData.u.uSelf.value = .15 + .45 * (1 - smooth(clamp(-p))); light(0, -23, 17, -D + 9, '#ff3f8a', P.kn * a.userData.u.uK.value * 2.0, 17); light(1, 23.5, 14, -D + 8, '#12b8c8', P.kn * b.userData.u.uK.value * 2.0, 16); } };
}
/* ---------- 8. behind the cheering ---------- */
export const MS = 6252;
export function buildMotel(scene) {
  const G = new THREE.Group(); G.position.z = -MS; scene.add(G); const s = new Solid(), W = 17 * 4.3; const wall = '#4a2a44';
  s.box(0, 4.3, -3, W + 2, 8.6, 6, wall); s.box(0, 8.9, -2, W + 5, .5, 9.4, '#2a1630'); s.box(0, 4.35, 1.3, W + 2, .3, 3, '#34203a'); for (let i = 0; i <= 17; i++) { const x = -W / 2 + i * 4.3; s.box(x, 4.4, 2.6, .16, 8.8, .16, '#1c0f22'); if (i < 17) for (let k = 0; k < 9; k++) s.box(x + .5 + k * .45, 4.95, 2.6, .05, .9, .05, '#1c0f22'); } s.box(0, 5.42, 2.6, W, .07, .07, '#1c0f22');
  G.add(s.mesh({ uGloss: { value: .5 } }));
  // 34 rooms: a lamp over every door
  const u = { uSpot: { value: new THREE.Vector4(0, 0, 0, 0) }, uAll: { value: 0 } }; const dg = new THREE.PlaneGeometry(4.3, 4.2), off = [], N = 34; const ig = new THREE.InstancedBufferGeometry().copy(dg); for (let f = 0; f < 2; f++) for (let i = 0; i < 17; i++) off.push(-W / 2 + 2.15 + i * 4.3, f ? 6.6 : 2.15, f * 17 + i); ig.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(off), 3)); ig.instanceCount = N;
  const rooms = new THREE.Mesh(ig, mat(`attribute vec3 aI;varying vec2 vQ;varying vec3 vP;varying float vI;void main(){vQ=position.xy;vI=aI.z;vec4 w=modelMatrix*vec4(position+vec3(aI.xy,.04),1.);w.xyz=bend(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, `varying vec2 vQ;varying vec3 vP;varying float vI;uniform vec4 uSpot;
float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;vec2 a=fwidth(p);return smoothstep(a.x,-a.x,d.x)*smoothstep(a.y,-a.y,d.y);}
void main(){vec4 n=texture2D(uNoise,vP.xy*vec2(.3,.09)+vI*.13);vec3 al=vec3(.17,.12,.17)*(.6+.7*n.r)*(.7+.5*n.a);float door=bx(vQ,vec2(-.95,-.60),vec2(.55,1.28)),fr=bx(vQ,vec2(-.95,-.55),vec2(.66,1.40))*(1.-door),wi=bx(vQ,vec2(.95,-.1),vec2(.78,.72)),wf=bx(vQ,vec2(.95,-.1),vec2(.90,.84))*(1.-wi);
 float union_=step(vI,30.5);vec3 dc=mix(vec3(.03,.30,.34),vec3(.42,.035,.10),union_);al=mix(al,dc*(.6+.6*n.g),door);al=mix(al,vec3(.30,.20,.27),max(fr,wf));
 vec3 c=al*(uAmb*1.5*uSky+lights(vec3(vP.x,vP.y*uFlip,vP.z),vec3(0.,0.,1.),.5));
 // curtains, dark glass
 vec3 gl=mix(vec3(.02,.012,.03),uHor*.25*uSky,.5+.5*n.g);float cur=step(.35,h11(vI+2.))*(.5+.5*sin(vQ.x*26.));gl=mix(gl,vec3(.055,.03,.05),cur*.6);c=mix(c,gl,wi);
 // lamp: off, except when our lights pass over it
 vec2 l=vQ-vec2(-.95,1.18);float bulb=smoothstep(.15,.11,length(l));vec2 wp=vec2(vP.x,vP.y*uFlip);float sp=uSpot.w*exp(-pow(length((wp-uSpot.xy)*vec2(1.,1.35))/uSpot.z,2.)*1.4);c+=al*sp*vec3(4.6,3.5,2.2);c=mix(c,vec3(.10,.07,.09)*(1.+uAmb*3.)+sp*vec3(1.8,1.2,.7),bulb);
 float num=bx(vQ,vec2(-.95,.22),vec2(.17,.11));c=mix(c,vec3(.35,.26,.3)*(uAmb*2.+sp*2.),num*.8);c=fog(c,vP);gl_FragColor=vec4(c,1.);}`, u)); rooms.frustumCulled = false; rooms.position.z = 0; G.add(rooms);
  const t = neon({ lines: [{ t: '환호 뒤의 자리', size: 6.4, x: 0, y: 0, align: 'c' }], color: '#ff4f9a', rim: '#c23a70', r: .028, hot: .5, body: '#1c0d22', milk: .55 }); t.position.set(0, 11.6, .4); G.add(t); const q = new Solid(); for (const y of [12.2, 15.6]) q.box(0, y, -.2, 35, .2, .2, DK); for (let i = 0; i < 7; i++) q.box(-16.5 + i * 5.5, 12.5, -.4, .2, 7.6, .2, DK); for (const x of [-31.8, -20.3, 20.3, 31.8]) q.box(x, 13, .4, .3, 9, .3, DK); G.add(q.mesh());
  const mk = (x, y, w, h, d) => { const b = board(w, h, 36, d, { self: .3, alpha: true }); b.position.set(x, y, 0); G.add(b); return b; };
  const sg = new THREE.Group(); G.add(sg);
  // the two sides speak on letter boards, the kind a motel puts out by the road: black letters on a lit sheet with rails
  const say = (head, L, bar) => board(19.2, 10.6, 44, (g, w, h) => { g.fillStyle = '#f3dcd2'; g.fillRect(0, 0, w, h); g.fillStyle = bar; g.fillRect(0, 0, w, 112); g.strokeStyle = '#20101f'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); text(g, head, 44, 82, 66, { c: '#fff1ea' }); L.forEach((l, i) => { const y = 238 + i * 146; g.fillStyle = 'rgba(60,20,50,.22)'; g.fillRect(24, y + 26, w - 48, 4); text(g, l, 44, y, 84, { c: '#14040f', b: 4 }); }); }, { self: .4, lit: .06 });
  const A = say('노조 IWGB의 말', ['노조를 억누르려고', '내보냈다고 한다'], '#b3205c'), B = say('락스타의 말', ['기밀을 흘린 큰 잘못을', '물은 것이라고 한다'], '#0d6675'); A.position.set(-25.0, 15.3, 1); B.position.set(25.0, 15.3, 1); G.add(A, B);
  const line = thread(scene, t);
  return { t, update(P, light, S) { line.update(P); G.visible = near(P, 5440, 6300); if (!G.visible) return; const p = S.px * P.lamp; u.uSpot.value.set(P.x + p * 30, 4.4, 14, P.lamp * 1.0); t.userData.u.uOn.value = 1; const tw = Math.max(0, Math.sin(S.time * .8)) ** 6 * .35 + .60; const fl = smooth(clamp(P.pool * 1.3)); const go = smooth(span(P.un, 0, .06)); t.userData.u.uK.value = Math.max(tw, fl, tw + (1 - tw) * go); t.userData.u.uDead.value = .52; t.userData.u.uRev.value = mix(.42, 1, Math.max(fl, go)); t.userData.u.uCore.value = P.un > .06 ? 0 : 1; t.userData.u.uRim.value = 1 - smooth(span(P.un, .06, .4)); light(1, P.x, 13, -MS + 6, '#ff3f8a', fl * .8, 16); A.userData.u.uSelf.value = .26 + .26 * smooth(clamp(.62 - p * 1.4)); B.userData.u.uSelf.value = .26 + .26 * smooth(clamp(.62 + p * 1.4)); light(0, P.x + p * 26, 5, -MS + 22, '#ffc98a', P.lamp * .8, 15); } };
}
/** the strokes of a neon sign, unrolled one after another into the yellow line of the road ahead */
function thread(scene, t) {
  const L = t.userData.glyphs.flatMap(q => glyph(q.c).s.map(s => { const o = []; for (let i = 0; i < s.p.length; i += 2) o.push([q.x + s.p[i] * q.k, q.y + s.p[i + 1] * q.k + t.position.y]); if (s.c) o.push(o[0]); return o; })).sort((a, b) => a.reduce((v, p) => v + p[0], 0) / a.length - b.reduce((v, p) => v + p[0], 0) / b.length);
  const N = L.length, M = 40, a = [], a1 = [], b = [], b1 = [], k = [], ix = [], S0 = 6268, S1 = 7044.6, z = -MS + .8;
  const on = (P, u) => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const d = u * l[l.length - 1]; let i = 1; while (i < P.length - 1 && l[i] < d) i++; const f = (d - l[i - 1]) / (l[i] - l[i - 1] || 1); return [mix(P[i - 1][0], P[i][0], f), mix(P[i - 1][1], P[i][1], f), z]; };
  const road = v => { const s = S0 + (S1 + 8 - S0) * v; return s < S1 ? [0, .05, -s] : [0, .05 + s - S1, -S1]; };
  L.forEach((P, n) => { for (let i = 0; i <= M; i++) { const u = i / M, e = 1 / M; for (const sd of [-1, 1]) { a.push(...on(P, u)); a1.push(...on(P, Math.min(1, u + e))); b.push(...road((n + u) / N)); b1.push(...road((n + u + e) / N)); k.push(n / N, sd, u); } if (i < M) { const q = (n * (M + 1) + i) * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } });
  const g = new THREE.BufferGeometry(); const at = (n, v) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, 3)); at('position', a); at('a1', a1); at('b0', b); at('b1', b1); at('k', k); g.setIndex(ix); const uni = { uM: { value: 0 }, uF: { value: 1 }, uPx: { value: .001 } };
  const m = mat(`attribute vec3 a1,b0,b1,k;uniform float uM,uPx;varying float vE,vS,vN;varying vec3 vP;vec3 way(vec3 a,vec3 b,float u,float e){float m=smoothstep(.30,1.,e),h=sin(3.14159*e);vec3 p=vec3(mix(a.xy,b.xy,m),mix(a.z,b.z,e*e*e));float w=u*5.+k.x*21.+e*4.;p.x+=h*(sin(w)*5.+(u-.5)*9.);p.y+=h*(8.+cos(w*1.2)*4.);return p;}void main(){float e=smoothstep(0.,1.,clamp((uM-k.x*.5)/.5,0.,1.));vE=e;vS=k.y;vec3 p=bend(way(position,b0,k.z,e)),q=bend(way(a1,b1,k.z+.025,e));vP=p;vec3 V=uCam-p;vN=smoothstep(12.,28.,length(V));vec3 s=cross(q-p,V);float l=length(s);s=l>1e-5?s/l:vec3(1.,0.,0.);p+=s*k.y*max(.20,length(V)*uPx*2.0);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `varying float vE,vS,vN;varying vec3 vP;uniform float uF;void main(){float c=1.-abs(vS);vec3 k=mix(vec3(1.,.13,.42),vec3(1.,.52,.10),smoothstep(.3,.9,vE));gl_FragColor=vec4((k*1.9+vec3(1.,.8,.7)*pow(c,2.5)*1.2)*smoothstep(0.,.5,c)*uF*mix(1.,vN,1.-smoothstep(.96,1.,vE)),1.);}`, uni, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 80; scene.add(me);
  return { update(P) { me.visible = P.un > .06 && P.uf > .004; uni.uM.value = span(P.un, .06, 1); uni.uF.value = P.uf; uni.uPx.value = Math.tan(P.fov * Math.PI / 360) / 360; } };
}
/** rain: streaks in a box round the camera, always straight down */
export function buildRain(scene) {
  const N = 2600, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const R = seeded(5), a = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) a[i] = R(); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = N;
  const m = mat(`attribute vec4 aR;uniform float uKeep;varying float vA;varying vec3 vP;varying vec2 vQ;void main(){vec3 B=vec3(34.,15.,46.);vec3 p=aR.xyz*B;float v=11.+5.*aR.w;p.y=mod(p.y-uTime*v,B.y);vec3 c=uCam;p.x=mod(p.x-c.x,B.x)+c.x-B.x*.5;p.z=c.z-mod(p.z+c.z,B.z)-1.2;p.y+=max(0.,c.y-6.)-.5;float d=c.z-p.z;vec3 w=p;w.x+=position.x*(.0045+.00055*d);w.y+=position.y*(.42+.3*aR.w);vP=w;vQ=position.xy;vA=smoothstep(1.,3.,d)*smoothstep(46.,24.,d);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vec2 nd=gl_Position.xy/max(gl_Position.w,.01);float t1=smoothstep(.26,.34,nd.y)*(1.-smoothstep(.84,.90,nd.y)),t2=(1.-smoothstep(-.60,-.52,nd.y))*(1.-smoothstep(.60,.70,abs(nd.x)));vA*=1.-uKeep*max(t1,t2);}`,
    `varying float vA;varying vec3 vP;varying vec2 vQ;void main(){vec3 c=uHor*.55*uSky+uMid*.4*uSky+lights(vP,vec3(0.,0.,1.),1.)*1.3;gl_FragColor=vec4(c,vA*uRain*.42*(1.-abs(vQ.x))*sin(3.14*clamp(vQ.y,0.,1.)));}`, { uKeep: { value: 0 } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 90; scene.add(me); return me;
}
