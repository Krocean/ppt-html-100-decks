/* 14 atlas : one long take. Every body on the screen is an exposure of the same film; P = 1..9 is the place on that film and
 * every page turn is a stretch of it, so turning back is simply rewinding. */
import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, expoOut, backOut, easeIn, easeOut, easeInOut, mix, clamp, seeded, hash } from './stage.js';
import { World, PAL, lin, NONE } from './world.js';
import { outlineShapes } from './fx.js';
import { keyed, FPS, T_TO, T_LA, T_AIR, T_SQ, T_WALK, T_END, PART } from './robot.js';
import { bbox, box, cyl, merge, lathe, canvas, texture, sole, dial, num as numeral, ruler } from './props.js';
import g98 from './g98.json';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4();
const { orange: OR, conc: CO, oil: OI, chalk: CH, yellow: YE } = PAL, mul = (v, k, a = 0) => [v.x * k + a, v.y * k + a, v.z * k + a], c3 = (...a) => a;
const C = V(0, 0, 0), C2 = V(0, 0, 0), WHITE = V(1, 1, 1);
const ramp = (a, stops, o = C) => { a = clamp(a) * (stops.length - 1); const i = Math.min(stops.length - 2, Math.floor(a)); return o.copy(stops[i]).lerp(stops[i + 1], a - i); };
const T_ST = 3.12, NUM = { n: 44, x: 9, h: 9.0, z: -1.5 };
let W, R, show, texts = [], XE, SH3, num, numF, chips, chipD = [], plates, wall, wallNo = {}, wallRule, disc, dialT, plate3, benchS, trays, tote, slab, door, soles = {}, crowdP = [], cam5, S5K;
const row = t => R.take + clamp(t, 0, T_END) * FPS;

/* ---------- small matrix maker ---------- */
const _m = M4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(0, 0, 0), _s = V(1, 1, 1), AX = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) };
const mat = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { _p.set(x, y, z); _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')); Array.isArray(s) ? _s.set(...s) : _s.setScalar(s); return _m.compose(_p, _q, _s); };

/* ================================================================== the looks and the cameras of the nine places */
const LOOK = [], CAM = [];
const RC = 'uniform float uPx;uniform vec4 uC1,uC2;float rc(vec4 r){vec2 q=vec2(gl_FragCoord.x,uPx*720.-gl_FragCoord.y)/uPx;vec2 d=max(r.xy-q,q-r.zw);return smoothstep(0.,50.,max(d.x,d.y));}';
function looks() {
  const L = (floor, k, o) => ({ floor, k, sun: [-.45, .8, -.42], key: c3(1.05, 1.02, .98), sky: c3(.42, .40, .39), gnd: mul(floor, .3), hor: mul(floor, 1), top: mul(floor, 1.06, .012), fog: .02, fogA: 18, shc: [XE, .8, 0], shs: 9, soft: .03, exp: 1, vig: .3, aoR: .35, ao: 1, grid: .5, acc: [OR.x, OR.y, OR.z], ...o });
  LOOK[1] = L(OR, 0, { shc: [3, 1.5, -.6], shs: 13, gnd: mul(OR, .26), grid: .42, vig: .35 });
  LOOK[2] = L(CO, 1, { sun: [-.5, .78, .52], shc: [-1.3, 1.2, 0], shs: 7.2, sky: c3(.40, .41, .43), key: c3(1.12, 1.03, .9), grid: .55, fog: .03, fogA: 20, hor: mul(CO, .9), top: mul(CO, 1.12) });
  LOOK[3] = L(OI, 1, { sun: [-.62, .5, .66], shc: [SH3[0], SH3[1], SH3[2]], shs: .5, soft: .004, key: c3(1.75, 1.55, 1.35), sky: c3(.20, .19, .19), gnd: c3(.10, .05, .03), hor: mul(OI, .55), top: mul(OI, .7), grid: 0, aoR: .03, vig: .7 });
  LOOK[4] = L(CO, 1, { sun: [.66, .62, .5], shc: [XE - .6, 1.3, .6], shs: 5, soft: .02, key: c3(1.25, 1.12, .95), sky: c3(.33, .34, .37), hor: mul(CO, .8), top: mul(CO, .7), grid: .25, vig: .4 });
  LOOK[5] = L(CO, 1, { sun: [-.62, .50, -.30], shc: [XE, .5, 0], shs: 22, soft: .02, key: c3(1.3, 1.12, .9), sky: c3(.34, .37, .42), grid: .55, fogA: 90, fog: .01, vig: .45, aoR: .6 });
  LOOK[6] = L(YE, 0, { sun: [-.42, .72, .55], shc: [XE, .8, 0], shs: 11, soft: .02, gnd: mul(YE, .26), sky: c3(.40, .41, .44), grid: .35, fogA: 160, fog: .01, vig: .3, acc: [OR.x, OR.y, OR.z] });
  LOOK[7] = L(CH, 1, { sun: [-.55, .52, .5], shc: [XE, .7, 0], shs: 6.5, soft: .03, key: c3(1.12, .92, .66), sky: c3(.25, .26, .30), gnd: mul(CH, .14), hor: mul(CH, .88), top: [.80, .73, .62], grid: 0, vig: .4, fogA: 12, fog: .04 });
  LOOK[8] = L(OI, 1, { sun: [-.80, .222, -.03], shc: [XE + .4, .6, -4.9], shs: 7.4, soft: .02, key: c3(3.0, 2.5, 2.0), sky: c3(.36, .38, .44), hor: mul(OI, .8), top: mul(OI, .8), grid: 0, vig: .55, fogA: 60 });
  LOOK[8].floor = CO; LOOK[8].k = 1;
  LOOK[9] = L(CO, 1, { sun: [0, .10, 1], shc: [XE, 1.2, -1], shs: 6, soft: .017, key: c3(1.22, .88, .62), sky: c3(.26, .27, .33), gnd: mul(CO, .2), hor: mul(CO, .5), top: mul(CO, .4), grid: 0, vig: .55 });
  CAM[1] = { at: [0, 1.95, -1.5], az: PI, el: -.03, d: 7.9, fov: 50 };
  CAM[2] = { at: [-1.35, 1.85, 0], az: PI / 2, el: .02, d: 17, fov: 22 };
  CAM[3] = { at: [SH3[0] - .092, SH3[1], SH3[2]], az: PI / 2, el: 0, d: .86, fov: 24 };
  CAM[4] = { at: [XE, 1.36, 1.05], az: 0, el: -.03, d: 6.6, fov: 30 };
  CAM[5] = { at: [XE, 0, 0], az: .62, el: .66, d: 44, fov: 20 };
  CAM[6] = { at: [XE + .1, .95, -.4], az: PI / 2, el: .40, d: 96.6, fov: 5 };
  CAM[7] = { at: [XE, 1.00, 0], az: PI / 2, el: .25, d: 9.2, fov: 24 };
  CAM[8] = { at: [XE, 0, -5.25], az: PI / 2, el: 1.555, d: 12.7, fov: 24 };
  CAM[9] = { at: [XE, 1.55, -2.5], az: PI / 2, el: .03, d: 7.6, fov: 30 };
}
const lerpA = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const orbit = c => [c.at[0] + c.d * Math.cos(c.el) * Math.cos(c.az), c.at[1] + c.d * Math.sin(c.el), c.at[2] + c.d * Math.cos(c.el) * Math.sin(c.az)];
/* the way between two cameras: height of the arc, extra turn, lens */
const VIA = { 1: { d: .04, el: .16 }, 2: { d: -.0, el: .05 }, 3: { d: .62, el: .10, y: -.42 }, 4: { d: .0, el: .12 }, 5: { d: -.26, el: .06 }, 6: { d: -.18, el: -.05 }, 7: { d: .12, el: 0 }, 8: { d: .10, el: 0 } };
function camera(k, u) {
  const a = CAM[k]; if (!u) return { ...a, at: a.at.slice() }; const b = CAM[k + 1], e = smoother(k === 7 ? clamp(u * 1.45) : u), v = VIA[k], hump = Math.sin(PI * e), f = e;
  const o = { at: lerpA(a.at, b.at, f), az: mix(a.az, b.az, f), el: mix(a.el, b.el, f) + v.el * hump, d: Math.exp(mix(Math.log(a.d * Math.tan(a.fov * PI / 360)), Math.log(b.d * Math.tan(b.fov * PI / 360)), f)) * (1 + v.d * hump), fov: mix(a.fov, b.fov, f) };
  const lower = (v.y || 0) * hump; const HA = a.d * Math.tan(a.fov * PI / 360), HB = b.d * Math.tan(b.fov * PI / 360);
  if (k === 2) { const m = .036, q = .60; o.d = Math.exp(f < q ? mix(Math.log(HA), Math.log(m), smooth(f / q)) : mix(Math.log(m), Math.log(HB), smooth((f - q) / (1 - q)))); const wA = clamp((o.d - m) / (HA - m)) * (f < q ? 1 : 0), side = f < q ? 0 : clamp((o.d - m) / (HB - m)); o.at = [mix(SH3[0], a.at[0], wA) + (b.at[0] - SH3[0]) * side, mix(SH3[1], a.at[1], wA), mix(SH3[2], a.at[2], wA)]; }
  else if (Math.max(HA / HB, HB / HA) > 3) o.at = lerpA(b.at, a.at, clamp((o.d - HB) / (HA - HB)));
  o.at[1] += lower; o.d /= Math.tan(o.fov * PI / 360); return o;
}

/* ================================================================== actors */
/** the number that turned over once and left itself behind. q: how far it has come (1 = standing), breathe: slow life */
function numbers(q, time, cam) {
  num.begin(); numF.begin(); if (q <= .001) { num.end(); numF.end(); return; } const n = NUM.n, lead = 1 - q, tick = (time * .16) % 1;
  const eye = orbit(cam), hf = cam.fov * PI / 360, fw = cam.at.map((v, i) => (v - eye[i]) / cam.d), fh = Math.hypot(fw[0], fw[2]), up = [-fw[0] / fh * fw[1], fh, -fw[2] / fh * fw[1]], nt = up.map((v, i) => v * Math.cos(hf) - fw[i] * Math.sin(hf)); // the upper edge of the picture
  for (let i = 0; i <= n; i++) { let k = i / n; const first = i === 0; if (first) k = lead; else if (k <= lead + .004) continue;
    const kk = k * (1 + .012 * Math.sin(time * .8 + k * 5) * (1 - lead)), ph = -PI * 1.16 * Math.pow(Math.max(0, kk), 2.8); _q.setFromAxisAngle(AX.z, ph); _q2.setFromAxisAngle(AX.y, -PI / 2); _q.multiply(_q2); // it goes back faster than it leans: no layer cuts through the one before
    _p.set(NUM.x + kk * 12.4, NUM.h * .355 + Math.sin(kk * PI * .86) * 9, NUM.z); _s.setScalar(NUM.h); _m.compose(_p, _q, _s);
    const above = (_p.x - eye[0]) * nt[0] + (_p.y - eye[1]) * nt[1] + (_p.z - eye[2]) * nt[2] > 6.9;
    if (first) C.set(1.0, .97, .91); else { ramp(Math.pow(k, .62), [OI, lin('#5A514A'), CO, CH, CH]); const b = Math.exp(-Math.pow((((k - (1 - tick) * 1.3 + .15)) * 16), 2)); C.lerp(YE, b * .75); }
    (first ? numF : num).add(_m, C, above ? -1 : 1); }
  num.end(); numF.end();
}
/** paint chips thrown out by the landing */
function chipsAt(l) { // l: seconds since the landing, < 0 none
  chips.begin(); if (l > 0) for (const c of chipD) { const T = c.T, f = l < T ? l : T, y = c.vy * f - 4.9 * f * f, e = l < T ? 0 : Math.exp(-(l - T) * 7); const sl = l < T ? 0 : (1 - e) * .10; const x = c.x + c.vx * (f + sl), z = c.z + c.vz * (f + sl), a = l < T ? c.w * f : c.w * T + 0; const k = l < T ? 1 : e; chips.add(mat(x, Math.max(.012, y + .012), z, mix(c.rx, a, k), c.ry + a * .3, mix(0, a * .7, k), c.s), c.up ? OR : CO, 1); }
  chips.end();
}
const HR = [0, -.09, 0], _a = [0, 0, 0], _b = [0, 0, 0];
const hands = (r, o = [0, 0, 0]) => { W.film.point(r, PART.handR, HR, _a); W.film.point(r, PART.handL, HR, _b); o[0] = (_a[0] + _b[0]) / 2; o[1] = (_a[1] + _b[1]) / 2; o[2] = (_a[2] + _b[2]) / 2; return o; };
let toteY0 = .14, toteX0 = 0;
function toteAt(t, c, al = 1, th = 1) { const h = hands(row(Math.max(t, T_SQ))); if (t < T_SQ) { tote.add(mat(toteX0, toteY0, 0, 0, 0, 0, th), c, al); return; } tote.add(mat(h[0] + .02, h[1] + toteY0 - toteH0, 0, 0, 0, 0, th), c, al); } let toteH0 = 0;

/* ================================================================== the picture for film position (k, u) */
const FILM2 = []; // exposures of the long frieze: [time, colour position, thickness]
function build(page) {
  const need = (...n) => !page || n.some(k => k === page || k === page - 1); // the page of slide K on a Mac shows the turn K-1 > K and scene K: only the things of these two are made there
  num = numF = chips = tote = plates = wall = wallRule = disc = dialT = plate3 = benchS = trays = slab = door = NONE;
  W = new World($('#gl'), need); R = W.film.rows; const end = W.film.point(row(T_END), PART.pelvis, [0, 0, 0], []); XE = end[0]; SH3 = W.film.point(row(T_END), PART.uarmR, [0, 0, 0], []).slice(); looks();
  const h0 = hands(row(T_SQ)); toteX0 = h0[0] + .02; toteH0 = h0[1];
  if (need(1)) { const { shapes, width } = outlineShapes(THREE, g98, { spacing: -.03 }); const mk = (o, m, flat) => { const g = new THREE.ExtrudeGeometry(shapes, o); g.translate(-width / 2, -g98.cap / 2, -.025); return W.solid(g, m, { rough: .55, shadow: flat }); }; numF = mk({ depth: .05, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 7, steps: 1 }, 1); const flat = new THREE.ExtrudeGeometry(shapes, { depth: .06, bevelEnabled: false, curveSegments: 3 }); flat.translate(-width / 2, -g98.cap / 2, -.025); num = mk({ depth: .06, bevelEnabled: true, bevelThickness: .003, bevelSize: .008, bevelSegments: 1, curveSegments: 4, steps: 1 }, NUM.n + 2, flat); }
  if (need(1)) { const rnd = seeded(7), s = new THREE.Shape(); [[1, .1], [.35, .8], [-.6, .7], [-1, -.15], [-.3, -.85], [.6, -.6]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: .10, bevelEnabled: false }); g.rotateX(-PI / 2); chips = W.solid(g, 190, { rough: .5 });
    for (let i = 0; i < 180; i++) { const a = rnd() * TAU, r0 = .3 + rnd() * 1.6, sp = 1.2 + rnd() * 3.6 * (1.3 - r0 * .4), vy = 1.4 + rnd() * 3.8; let vx = Math.cos(a) * sp, vz = Math.sin(a) * sp; const T = vy / 4.9, ex = Math.cos(a) * r0 + vx * T, ez = Math.sin(a) * r0 + vz * T; if (ex < -1.8 || (ez < -.9 && ex < 2.6)) continue; chipD.push({ x: Math.cos(a) * r0, z: Math.sin(a) * r0, vx, vz, vy, T, w: (rnd() - .5) * 26, rx: 0, ry: rnd() * TAU, up: rnd() > .35, s: [.03 + rnd() * rnd() * .13, .13, .03 + rnd() * rnd() * .11] }); } }
  if (need(2)) tote = W.solid(merge([bbox(.36, .26, .40, .012), bbox(.38, .035, .42, .008, 0, .125, 0, [.7, .7, .7]), box(.362, .05, .10, 0, .02, 0, [.25, .25, .25])]), 60, { rough: .6 });
  if (need(4)) { const pr = [[.018, .02], [.06, .02], [.066, .026], [.15, .026], [.158, .018], [.182, .018], [.19, .026], [.204, .026], [.212, .018], [.212, -.018], [.204, -.026], [.018, -.026]]; plates = W.solid(lathe(pr.map(([r, y]) => [r, y]), 36), 5 * 34, { rough: .45, side: THREE.DoubleSide }); }
  if (need(4)) wall = W.solid(box(.5, 5.6, 15), 1, { concrete: 1, rough: .85, spec: .02, head: RC, frag: `vec2 fw=vec2(vL.z,vL.y+2.8);float cl=rc(uC1)*rc(uC2);vec2 pn=vec2(3.,1.4);vec2 ff=abs(fract(fw/pn+.5)-.5)*pn;float jn=min(ff.x,ff.y);alb*=mix(1.,mix(.55,1.,smoothstep(.004,.016,jn)),cl);vec2 ce=(fract(fw/pn)-.5)*pn;ce=abs(ce)-vec2(1.05,.42);float ho=length(ce);alb*=mix(1.,mix(.35,1.,smoothstep(.022,.03,ho)),cl);` });
  if (need(4)) for (const n of page === 5 ? [50] : [10, 20, 30, 40, 50]) wallNo[n] = W.solid(new THREE.PlaneGeometry(5.6, 2.8), 1, { map: texture(numeral(String(n), 1400, 700, 760, '#FF5B08', .55, n)), rough: .7, spec: .02 });
  if (need(4)) wallRule = W.solid(new THREE.PlaneGeometry(.6125, 2.45), 1, { map: texture(ruler([[1.9, '']])), rough: .9, spec: .01 });
  if (need(3)) { const r = .092, h = .02, p = [[0, h], [r * .60, h], [r * .62, h - .003], [r * .655, h - .003], [r * .675, h], [r * .985, h], [r, h - .002], [r, h - .006], [r * 1.05, h - .007], [r * 1.09, h - .012], [r * 1.09, .0], [r * 1.0, -.012]]; const g = lathe(p, 96); g.rotateX(PI / 2); disc = W.solid(g, 1, { rough: .34, spec: .05, side: THREE.DoubleSide }); dialT = W.solid(new THREE.RingGeometry(r * .69, r * .98, 96, 1), 1, { map: texture(dial('rgba(0,0,0,0)', '#F6F1E7', '#FFC21A')), rough: .5 }); const uv = dialT.mesh.geometry.attributes.uv, ps = dialT.mesh.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + ps.getX(i) / (2 * r * .985), .5 + ps.getY(i) / (2 * r * .985)); }
  if (need(3)) plate3 = W.solid(new THREE.PlaneGeometry(2.4, 1.6), 1, { concrete: 0, rough: .8, spec: .02, uniforms: { uA3: { value: 0 }, uC3: { value: V(0, 0, 0) } }, head: 'uniform float uA3,uPx;uniform vec3 uC3;uniform vec4 uC1,uC2;float rc(vec4 r){vec2 q=vec2(gl_FragCoord.x,uPx*720.-gl_FragCoord.y)/uPx;vec2 d=max(r.xy-q,q-r.zw);return smoothstep(0.,50.,max(d.x,d.y));}', frag: `vec2 q3=vP.xy-uC3.xy;float r3=length(q3),a3=atan(q3.y,q3.x)*57.29578;vec4 n3=texture2D(uNo,vP.xy*2.3);alb*=.8+.45*n3.r;float tw=r3*.0174533;float dg=abs(fract(a3/5.+.5)-.5)*5.*tw;float d1=abs(fract(a3/30.+.5)-.5)*30.*tw;float gr3=smoothstep(.34,.6,texture2D(uNo,vP.xy*9.).g);float w3=.00028;float ln=smoothstep(w3*1.8,w3*.6,d1)*step(.10,r3);for(int i=0;i<4;i++){float R3=.128+float(i)*.046;ln=max(ln,smoothstep(w3*1.8,w3*.6,abs(r3-R3)));ln=max(ln,smoothstep(w3*1.8,w3*.6,dg)*step(R3,r3)*step(r3,R3+.006));}if(r3>uA3)discard;ln=max(ln,smoothstep(.004,.002,abs(r3-uA3+.004))*1.5);alb=mix(alb,vec3(.92,.87,.79),min(1.,ln*gr3*.55)*rc(uC1)*rc(uC2));` });
  if (need(7)) { const t = [.92, .92, .92], d = [.16, .15, .14]; benchS = W.solid(merge([bbox(1.7, .055, .78, .008, 0, .90, 0, t), box(1.56, .08, .64, 0, .835, 0, [.3, .28, .26]), ...[[-.76, -.32], [.76, -.32], [-.76, .32], [.76, .32]].map(([x, z]) => box(.055, .87, .055, x, .435, z, d)), box(1.5, .03, .55, 0, .24, 0, [.45, .43, .4]), box(1.5, .035, .035, 0, .16, .3, d)]), 40, { rough: .5 });
    const g = [bbox(1.10, .022, .46, .005, 0, .011, 0, [.5, .48, .45])]; for (let i = 0; i <= 6; i++) g.push(box(.016, .075, .46, -.54 + i * .18, .055, 0, [.75, .72, .66])); for (let j = 0; j <= 2; j++) g.push(box(1.10, .075, .016, 0, .055, -.222 + j * .222, [.75, .72, .66])); trays = W.solid(merge(g), 2, { rough: .6 }); }
  if (need(8)) slab = W.solid(bbox(17, 6.2, .3, .01, 0, 3.1, -.15), 1, { concrete: 1, rough: .85, spec: .02, uniforms: { uDoor: { value: 0 } }, head: 'uniform float uDoor;' + RC, frag: `vec2 fw=vec2(vL.x,vL.y);vec2 pn=vec2(3.4,1.35);vec2 ff=abs(fract(fw/pn+.5)-.5)*pn;alb*=mix(1.,mix(.6,1.,smoothstep(.004,.014,min(ff.x,ff.y))),uDoor*rc(uC1)*rc(uC2));` });
  if (need(9)) { const o = [1, 1, 1], g = [bbox(2.6, 2.9, .10, .012, 0, 1.45, .05, o)]; for (const x of [-1, 1]) for (let i = 0; i < 3; i++) g.push(bbox(1.0, .74, .03, .012, x * .66, .52 + i * .93, .105, [.93, .93, .93])); door = W.solid(merge(g), 1, { rough: .5 }); door.k = W.solid(merge([bbox(.16, 3.1, .16, .01, -1.40, 1.55, .06, [.10, .09, .08]), bbox(.16, 3.1, .16, .01, 1.40, 1.55, .06, [.10, .09, .08]), bbox(2.96, .18, .16, .01, 0, 3.0, .06, [.10, .09, .08]), cyl(.026, .74, 18, 0, 1.36, .22, [.95, .9, .82]), ...[1.05, 1.67].map(y => cyl(.018, .12, 12, 0, y, .16, [.95, .9, .82], 'z'))]), 1, { rough: .35, spec: .08 }); }
  for (const k of ['solid', 'line', 'dash']) if (need(8) || (k === 'line' && need(7))) soles[k] = W.solid(new THREE.PlaneGeometry(1.7, .85), 16, { map: texture(sole(k, k.length)), rough: .9, spec: .01 });
  // exposures of the frieze
  for (let i = 8; i < T_END * FPS; i++) { const t = i / FPS; let on; if (t < T_TO) on = i % 9 === 0; else if (t < T_LA) on = (i - 61) % 7 === 0 && i < 122; else if (t < 4.95) on = i === 129 || i === 262; else on = i % 25 === 0; if (on) FILM2.push(t); }
  // the school: rows of the same practice
  if (!need(5)) return;
  const rnd = seeded(21), sp = 1.3; for (let i = -17; i <= 17; i++) for (let j = -16; j <= 16; j++) crowdP.push({ i, j, x: i * sp, z: j * sp, a: rnd(), b: rnd(), c: rnd(), y: (rnd() - .5) * 5.4, r: Math.hypot(i, j) / 23 });
  cam5 = new THREE.PerspectiveCamera(CAM[5].fov, 16 / 9, .1, 200); cam5.position.set(...orbit(CAM[5])); cam5.lookAt(...CAM[5].at); cam5.updateMatrixWorld(true); cam5.updateProjectionMatrix();
  const sun5 = LOOK[5].sun; for (const c of crowdP) { let near = 99; for (const sh of [0, 1]) for (const y of [0, .9, 1.8]) { _p.set(XE + c.x - (sh ? sun5[0] / sun5[1] * y : 0), sh ? 0 : y, c.z - (sh ? sun5[2] / sun5[1] * y : 0)).project(cam5); const x = (_p.x + 1) * 640, Y = (1 - _p.y) * 360; const dx = Math.max(TX5[0] - x, x - TX5[2]), dy = Math.max(TX5[1] - Y, Y - TX5[3]); near = Math.min(near, Math.max(dx, dy) / (sh ? 14 : 30)); if (!sh && y === .9) { c.sx = x; c.sy = Y; } } c.free = near; }
  crowdP = crowdP.filter(c => c.sx > -70 && c.sx < 1350 && c.sy > -50 && c.sy < 770 && (c.free >= 1 || (c.i + c.j) % 2 === 0));
  S5K = crowdP.reduce((a, c) => { const d = Math.hypot(c.sx - 700, c.sy - 430); return c.free >= 1 && d < a[0] ? [d, c] : a; }, [1e9, null])[1];
}
/** where the words of each page stand (1280 x 720): grid, joints and chalk lines step back there */
const CLEAR = { 1: [[50, 476, 620, 704]], 2: [[60, 588, 560, 694], [760, 588, 1230, 690]], 3: [[50, 190, 440, 520], [50, 650, 440, 692]], 4: [[50, 50, 700, 150], [50, 566, 820, 700]], 5: [[40, 34, 640, 330]], 6: [[700, 398, 1250, 590], [40, 560, 1250, 700]], 9: [[40, 46, 330, 330], [934, 50, 1220, 210]] };
const TX5 = [40, -40, 640, 330]; // where the words of page 5 stand: no bodies there

/* page 6: two rows of the same walk, [z, step between two exposures]; w = 0 the oldest .. 1 the newest body */
const ROW6 = [[-3.7, 1.02], [2.0, .51]], N6 = 13;
const at6 = (z, sp, w, spr) => { const inv = (96.6 - (z + .4) * Math.cos(.4)) / (96.6 - 2.4 * Math.cos(.4)), d = w * N6 * sp * spr; return { x: XE + .1 + (-6.7 + d) * inv, p: d * inv / 1.36, th: mix(.45, 1, Math.pow(clamp(w), .8)), al: smooth(span(w, 0, .05)) * smooth(span(1 - w, 0, .03)) }; };
/** which body of the slow row will be its first one when the page is settled, and where that body is now */
const leadW = (S, T) => { const T1 = S.from > S.scene ? T - S.t : T + Math.max(0, S.dur - S.t), f = (T1 * .55) % 1, w1 = (f > .68 ? N6 - 2 + f : N6 - 1 + f) / N6; return w1 + (T - T1) * .55 / N6; };
const Y4 = -1.12, Z4 = -.75, stackPos = l => { const h = hands(R.lift + l * 64), d = h[0] + .02; return [XE + Math.cos(Y4) * d, h[1] + .06, Z4 - Math.sin(Y4) * d]; };
const FR = { 1: [0, 0, 26], 2: [3.7, 0, 9], 3: [3.7, 0, 26], 4: [3.7, 0, 60], 5: [3.7, 0, 46], 6: [3.7, 0, 40], 7: [3.7, -4, 26], 8: [3.7, -2, 20] }; // floor fronts: centre and reach
function frame(S) {
  const f = S.from || S.scene, P0 = mix(f, S.scene, S.p), adj = Math.abs(S.scene - f) <= 1; let k, u; const P = adj ? P0 : mix(f, S.scene, smoother(S.p));
  k = Math.min(8, Math.floor(P + 1e-9)); u = clamp(P - k); if (S.settled) { k = Math.min(8, S.scene); u = S.scene === 9 ? 1 : 0; }
  const U = S.user, T = S.time, it = S.intro ? S.t : 99, near = n => (k === n ? 1 : k === n - 1 && u > 0 ? 2 : 0); // near(n): scene n is on the way out (1) or on the way in (2)
  const a = LOOK[k], b = LOOK[Math.min(9, k + 1)], e = smoother(k === 3 ? clamp(u * 1.45) : u), L = {}; for (const q of ['sun', 'key', 'sky', 'gnd', 'hor', 'top', 'shc', 'acc']) L[q] = lerpA(a[q], b[q], e); for (const q of ['fog', 'fogA', 'soft', 'exp', 'vig', 'ao', 'grid']) L[q] = mix(a[q], b[q], e); L.shs = Math.exp(mix(Math.log(a.shs), Math.log(b.shs), e)); L.aoR = Math.exp(mix(Math.log(a.aoR), Math.log(b.aoR), e));
  const cam = camera(k, u), g = W.ghost, h = W.hero, cr = W.crowd, all = [g, h, cr, W.man, W.layer, W.far, W.bot, num, numF, chips, tote, plates, wall, wallRule, disc, dialT, plate3, benchS, trays, slab, door, door.k, ...Object.values(wallNo), ...Object.values(soles)]; all.forEach(o => o.begin()); const F = W.F, q = { shadowOnly: [] }; let pen = -9;
  F.uA.value.copy(a.floor); F.uB.value.copy(b.floor); F.uKA.value = a.k; if (k >= 7) F.uA.value.lerp(b.floor, e); F.uKB.value = b.k; { const r = FR[k]; F.uFC.value.set(r[0], r[1]); F.uFR.value = u <= 0 || k >= 7 ? -99 : u >= 1 ? 999 : mix(-1.2, r[2], easeIn(span(u, .08, .92), 1.7)); F.uFW.value = Math.min(1, .25 + Math.max(0, F.uFR.value) * .05); }
  F.uGrid.value = L.grid; F.uC1.value.set(0, 0, -99, -99); F.uC2.value.set(0, 0, -99, -99); { const near2 = u > .5 ? k + 1 : k, v = !u ? 1 : u > .5 ? smooth(span(u, .55, .8)) : 1 - smooth(span(u, .2, .45)); [F.uC1, F.uC2].forEach((c, i) => { const q = (CLEAR[near2] || [])[i]; if (!q) return; const cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2, hx = mix(-60, (q[2] - q[0]) / 2, v), hy = mix(-60, (q[3] - q[1]) / 2, v); c.value.set(cx - hx, cy - hy, cx + hx, cy + hy); }); } F.uCk.value = F.uBk.value = 0;

  /* 1 : the leap, the sculpture, the number ----------------------------------------------------------------- */
  if (near(1)) {
    const out = k === 1 ? u : 0, dr = clamp(U.drag) * (1 - smooth(out * 2.5));
    
    if (it < 6) opening(it, cam, T, F);
    else {
      F.uBk.value = .8; F.uCk.value = .8; chipsAt(9); numbers(1 - smooth(clamp(dr * 1.15)) - (1 - smooth(clamp(dr * 1.15))) * smoother(span(out, 0, .62)), T, cam);
      const tau = mix(T_ST, .12, Math.pow(dr, .8)); if (dr > .002) { const n0 = Math.ceil(tau * FPS); for (let i = n0; i <= T_LA * FPS; i += 1) { const t = i / FPS; if (t < T_TO && i % 5) continue; const s = span(dr, 0, .12); (i - n0 < 10 ? g : W.layer).add(0, 0, 0, 0, row(t), 1, mix(.5, .95, t / T_LA), s, ramp(t / T_LA, [OI, CO, CH]), i % 2 ? 2 : 0); } cam.d *= 1 + .18 * smooth(dr); }
      if (k === 1 && u < .02 || !u) h.add(0, 0, 0, .035 * Math.sin(T * .6), row(tau), 1, 1, 1, CO);
    }
  }
  /* 2 : the frieze: a drawing on the left, a working day on the right ---------------------------------------- */
  if (near(2)) {
    const inn = k === 1 ? u : 1, out = k === 2 ? u : 0; pen = mix(-.25, U.cut, smoother(span(inn, .35, .95))); pen = mix(pen, -.3, smoother(span(out, 0, .45)));
    const cutT = mix(-.2, 1.2, 0); const run = (T % 9.6) - .4, play = run < 0 ? .13 : Math.min(run, T_END), hero = mix(mix(T_ST, play, smooth(span(inn, .5, 1))), T_END, smooth(span(out, 0, .3)));
    const cov = out < .555 ? 1 : 0, go = cov;
    for (const t of FILM2) { const w = smoother(span(inn, .0 + .16 * Math.abs(t - T_ST) / 5.6, .48 + .46 * Math.abs(t - T_ST) / 5.6)), tt = mix(T_ST, t, w), al = go; if (w <= 0 || !cov) continue; const work = span(t, T_LA, T_END); if (work > 0) ramp(Math.pow(work, 1.2), [CO, CO, OR]); else C.copy(CO); const th = t < T_LA ? mix(.55, .85, t / T_LA) : mix(.72, .95, work); g.add(0, 0, 0, 0, row(tt), 1, mix(1, th, w), al, C); if (t > 3.3) toteAt(tt, ramp(work, [CO, YE]), al * (t >= T_SQ - .3 ? 1 : 0)); }
    if (inn > .12) toteAt(hero, YE, 1, backOut(span(inn, .12, .34)));
    if (cov > 0) h.add(0, 0, 0, 0, row(hero), 1, 1, 1, ramp(span(inn, 0, .4), [CO, OR]));
  }
  /* 3 : one joint, the whole picture ------------------------------------------------------------------------- */
  if (near(3)) {
    const inn = k === 2 ? u : 1, out = k === 3 ? u : 0, A = U.spin + T * 16, ring = clamp((Math.abs(U.spin) - 360) / 90), s = .3, open = smoother(span(inn, .60, 1)) * (1 - smoother(span(out, 0, .32))), z = SH3[2] + .058 , on = inn >= .30 ? 1 : 0, pl = inn >= .555 && out < .42 ? 1 : 0;
    const O = W.film.point(R.spin, PART.uarmR, [0, 0, 0], []), n = 56, dA = 5.05, W0 = -148, frac = ((A % dA) + dA) % dA; // the arms stand from W0 (upper left, turning over the top) around to the lower left; the words have the rest
    if (on > 0) {
      for (let i = 0; i < n; i++) { const deg = -(i * dA + frac) + 142, w = (i + frac / dA) / n; const ed = smooth(span(w, 0, .04)) * smooth(span(1 - w, 0, .04)), aa = mix(-90, deg, open), pit = (aa + 90) * PI / 180; const rw = R.spin + ((pit / TAU % 1 + 1) % 1) * 64; ramp(1 - w, [OI, lin('#7A3A14'), OR, YE, CH]); if (w < .02) C.copy(CH); g.add(SH3[0] - O[0] * s, SH3[1] - O[1] * s, z - .006 - w * .040 - O[2] * s, 0, rw, s, 1.05 * ed * (.3 + .7 * open), (inn >= .555 ? 1 : 0) * (out < .5 ? 1 : 0) * (ed > .02 ? 1 : 0) * (1 - span(out, .30, .36)), C, 1); }
      if (ring > 0 && inn === 1 && out < .3) for (let i = n - 1; i < n + 15; i++) { const w = i + frac / dA - n + .8, on3 = smooth(clamp(ring * 17 - w)) * smooth(clamp(w)) * smooth(clamp(15.6 - w)) * (1 - span(out, 0, .2)); if (on3 < .02) continue; const pit = (-(i * dA + frac) + 142 + 90) * PI / 180; g.add(SH3[0] - O[0] * .26, SH3[1] - O[1] * .26, z - .040 - w * .0006 - O[2] * .26, 0, R.spin + ((pit / TAU % 1 + 1) % 1) * 64, .26, .55, on3, C.copy(CO).multiplyScalar(.62), 1); } // past a full turn the ring closes, in chalk
      plate3.add(mat(SH3[0], SH3[1], SH3[2] - .02), ramp(1, [OI, OI]), pl); plate3.u.uC3.value.set(SH3[0], SH3[1], 0); plate3.u.uA3.value = out > 0 ? Math.exp(mix(Math.log(1.6), Math.log(.02), smooth(span(out, .16, .42)))) : 9;
      const fly = smoother(span(out, .30, .60)), grow = inn < .555 ? .74 : mix(.74, 1, smooth(span(inn, .6, .85))), hp = fly > 0 ? stackPos(0) : SH3, g0 = mix(grow * mix(1, .80, smooth(span(out, .1, .3))), 2.12, fly), px = mix(SH3[0], hp[0], fly), py = mix(SH3[1], hp[1], fly) + Math.sin(fly * PI) * .22, pz = mix(z, hp[2], fly);
      if (out < .60) { disc.add(mat(px, py, pz, -PI / 2 * fly, 0, -A * PI / 180, g0), OR, 1); dialT.add(mat(px, py + .0203 * g0 * fly, pz + .0203 * g0 * (1 - fly), -PI / 2 * fly, 0, -A * PI / 180, g0), WHITE, (inn < .555 ? 0 : smooth(span(inn, .6, .75))) * (1 - span(fly, .5, .9))); }
    }
    if (inn < 1) { const c = LOOK[inn < .555 ? 2 : 3]; for (const q of ['key', 'sky', 'gnd', 'hor', 'top']) L[q] = c[q]; L.sun = lerpA(LOOK[2].sun, LOOK[3].sun, smooth(span(inn, .2, .55))); F.uFR.value = inn < .555 ? -99 : 999; }
  }
  /* 4 : the lift --------------------------------------------------------------------------------------------- */
  if (near(4)) {
    const inn = k === 3 ? u : 1, out = k === 4 ? u : 0, kg = U.kg, np = Math.round(kg / 10), up = smoother(span(inn, .60, 1)), dn = smoother(span(out, 0, .45)), wy = mix(-5.7, 0, easeOut(span(inn, .30, .72), 3)) - 5.8 * easeIn(span(out, .05, .5), 2);
    if (wy > -5.6) { wall.add(mat(XE - 1.75, 2.8 + wy, .5), CO, 1); const al = smooth(span(inn, .66, .9)); wallNo[np * 10].add(mat(XE - 1.497, 1.46 + wy, 2.02, 0, PI / 2, 0, .94), WHITE, al); wallRule.add(mat(XE - 1.497, 1.225 + wy, -2.05, 0, PI / 2, 0), OI, al * .95); }
    const n = 26, sway = kg > 30 ? .010 * Math.sin(T * 9) : 0, lift = up * (1 - dn), top = (kg > 30 ? 1 : .93 + .07 * Math.sin(T * 1.5)); const hd = [0, 0, 0];
    const stack = (r, y0, c, al, th) => { hands(r, hd); for (let j = 0; j < np; j++) plates.add(mat(XE + Math.cos(Y4) * (hd[0] + .02), hd[1] + .06 + j * .054 * th + y0, Z4 - Math.sin(Y4) * (hd[0] + .02), 0, j * .7, 0, [1, th, 1]), c, al); };
    if (inn > .04) { const a0 = 1, a1 = inn >= .60 ? 1 : 0; for (let i = 0; i < n; i++) { const w = i / n, r = R.lift + Math.min(w, lift) * 64 * top; if (w > lift + .02 || out > .45) continue; ramp(Math.pow(w, 1.4), [CO, CO, CH]); g.add(XE, 0, Z4, Y4, r, 1, mix(.34, .7, w), a0, C); if (i % 5 === 0 && w < lift - .06) stack(r, 0, ramp(w, [lin('#5A2408'), lin('#C24A0A')]), a1, .62); }
      const r = R.lift + lift * 64 * top + sway * 60; h.add(XE, 0, Z4 * (1 - smooth(out * 2)), Y4 * (1 - smooth(out * 2)), clamp(r, R.lift, R.lift + 63.9), 1, 1, a0 * (1 - span(out, .5, .6)), ramp(out * 2, [CO, OR])); stack(clamp(r, R.lift, R.lift + 63.9), 0, OR, a1 * (1 - span(out, .1, .3)), 1); }
  }
  /* 5 : the school ------------------------------------------------------------------------------------------- */
  if (near(5)) {
    const inn = k === 4 ? u : 1, out = k === 5 ? u : 0, chaos = 1 - clamp(U.prac) * smoother(span(inn, .62, 1)), ph = T / 3.4; 
    { const ca = Math.cos(cam.az), sa = Math.sin(cam.az); for (const c of crowdP) c.key = c.x * ca + c.z * sa; crowdP.sort((a, b) => b.key - a.key || a.i - b.i || a.j - b.j); } // nearest first: hidden bodies cost nothing
    const gray = lin('#8A8378'), at5 = c => { const e0 = smoother(span(inn, .22 + .34 * c.r, .62 + .34 * c.r)), ks = chaos * (.25 + .75 * c.b); return { e0, ks, x: XE + mix(0, c.x + (c.a - .5) * 1.5 * ks, e0), z: mix(0, c.z + (c.c - .5) * 1.5 * ks, e0), yaw: c.y * ks, f: ((ph + c.a * ks * 1.5) % 1 + 1) % 1 }; };
    for (const c of crowdP) {
      if (c === S5K || out > .42 || (c.free < 1 && out > 0)) continue; const q5 = at5(c), e0 = q5.e0; if (e0 <= 0 || (e0 < .10 && (c.i * 3 + c.j * 5) % 4)) continue; const lane = c.j === 3 || c.j === -3, o1 = lane ? 0 : smooth(span(out, .02 + .25 * c.a, .18 + .25 * c.a)), al = 1 - Math.max(o1, c.free < 1 ? smooth(span(inn, .60, .84)) : 0, smooth(span(out, .28, .42))); if (al <= .01) continue;
      C.copy(CO).lerp(CH, .45 + .55 * c.a).lerp(gray, clamp(q5.ks * 1.1) * .8); (c.sy < 360 || e0 < .5 ? W.far : cr).add(q5.x, 0, q5.z, q5.yaw, R.work + q5.f * 64, 1, 1, al, C);
    }
    { const q5 = at5(S5K); if (q5.e0 > 0 && out < 1) { let { x, z, yaw } = q5, r = R.work + q5.f * 64, th = 1, al = 1; // the one robot: it walks out of the school and leads the slow row of the next page
      if (out > 0) { const [zt, sp] = ROW6[1], w = leadW(S, T), t6 = at6(zt, sp, w, 1), m = smoother(span(out, .10, .84)), g0 = span(out, .5, 1), pt = ((t6.p % 1) + 1) % 1; x = mix(x, t6.x, m); z = mix(z, zt, m); yaw *= 1 - smooth(span(out, 0, .4)); th = mix(1, t6.th, m); al = mix(1, t6.al, smooth(span(out, .7, 1)));
        r = out < .22 ? R.work + mix(q5.f, 1, smooth(span(out, 0, .22))) * 63.99 : out < .5 ? R.toWalk + smooth(span(out, .22, .5)) * 63.99 : R.walk + ((g0 * g0 * (3 - 2 * g0) * (1 + pt)) % 1) * 64; }
      g.add(x, 0, z, yaw, r, 1, th, al, out > .9 ? ramp(leadW(S, T), [YE, lin('#C98A10'), OI]).lerp(OR, mix(1, smooth(span(leadW(S, T), .893, .904)), smooth(span(out, .9, 1)))) : OR); } }
  }
  /* 6 : two walkers, the same time --------------------------------------------------------------------------- */
  if (near(6)) {
    const inn = k === 5 ? u : 1, out = k === 6 ? u : 0, hrs = mix(8, U.hours, 1) / 8, away = easeIn(span(out, 0, .62), 1.6), al = smooth(span(inn, .28, .42)), spr = mix(.2, 1, smoother(span(inn, .32, .92))), lead = inn < 1 ? leadW(S, T) : -9;
    if (al > 0) ROW6.forEach(([z, sp], col) => { for (let i = 0; i < N6; i++) { const w = (i + (T * .55) % 1) / N6; if (col && Math.abs(w - lead) < .5 / N6) continue; const lim = smooth(span(hrs + .04 - w, 0, .04)), q6 = at6(z, sp, w, spr), a6 = q6.al * lim * al; if (a6 < .02) continue;
      if (col) ramp(w, [YE, lin('#C98A10'), OI]).lerp(OR, smooth(span(w, .893, .904)) * smooth(span(inn, .9, 1))); else ramp(w, [YE, lin('#F0D9A0'), CH]); g.add(q6.x + away * (16 + (1 - w) * 4 * sp), 0, z, 0, R.walk + (((q6.p + away * 13.2) % 1 + 1) % 1) * 64, 1, q6.th, a6, C); } });
  }
  /* 7 : two empty benches ------------------------------------------------------------------------------------ */
  if (near(7)) {
    const inn = k === 6 ? u : 1, out = k === 7 ? u : 0; L.sun = lerpA(L.sun, [S.px * 1.1 - .75, .42, .42], (k === 6 ? smooth(span(inn, .4, 1)) : 1) * (1 - e * (k === 7 ? 1 : 0)));
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const lag = i * .035, w = expoOut(span(inn, .30 + lag, .72 + lag)), o = easeIn(span(out, .04 + (8 - i) * .015, .60 + (8 - i) * .015), 2.4), x = XE + s * (1.78 + (1 - w) * 7 + o * 9); if (i && w > .995 && o < .001) continue; if (w <= 0) continue; benchS.add(mat(x, 0, 0, 0, -s * .42, 0, 1 - i * .006), ramp(i / 8, [CH, YE, OR]), 1); if (!i) { trays.add(mat(x, .928, 0, 0, -s * .42), OR, 1); if (!out) for (const f of [-1, 1]) for (const j of [0, .011]) soles.line.add(mat(x - s * .34 + f * .21 + j, .006 + j * .1, .84 + j, -PI / 2, -s * .42, PI / 2, [.46, .46 * -f, .46]), OI, smooth(span(inn, .72, .92))); } }
  }
  /* 8 : four prints on one long sheet ------------------------------------------------------------------------ */
  const SX = [-3.52, -1.76, 0, 3.52].map(x => XE + x), zs = -4.62;
  if (near(8)) {
    const inn = k === 7 ? u : 1, out = k === 8 ? u : 0, sl = inn > .13 ? 1 : 0, zz = -17 * (1 - easeOut(span(inn, .13, .48), 2.4)), ang = -PI / 2 * (1 - smoother(span(out, .14, .80)));
    slab.add(mat(XE, .012, -2.5 + zz, ang, 0, 0), ramp(smooth(span(out, .2, .8)), [lin('#3A3430'), CO]), sl); slab.u.uDoor.value = smooth(span(out, .5, .9));
    const fade = 1 - smooth(span(out, .30, .55)), edge = -2.5 + zz, q8 = _qa.setFromAxisAngle(AX.x, -PI / 2);
    for (let i = 0; i < 4 && fade > 0; i++) { const s = i < 2 ? -1 : 1, f = i % 2 ? 1 : -1, w = smoother(span(inn, .06 + i * .05, .60 + i * .05)), arc = Math.sin(w * PI), st = i ? 0 : span(inn, .78, .88), da = i === 3 ? smooth(span(inn, .66, .80)) : 0;
      if (k === 7) { const zz1 = -4.8 - f * .30, z = mix(.84, zz1, w), sc = mix(.46, 1, w), dark = smooth(span(edge - z, -.25, .25)); _q.setFromEuler(_e.set(-PI / 2, -s * .42, PI / 2, 'YXZ')).slerp(q8, w); C2.copy(OI).lerp(CH, dark);
        for (const j of [0, .011]) { const a = j ? 1 - smooth(span(inn, .06, .30)) : 1; _p.set(mix(XE + s * 1.44 + f * .21 + j, SX[i], w), mix(.006, .016 + i * .001, clamp(w * 9)) + .16 * arc + j * .1, z + j); _s.set(sc, -f * sc, sc); _m.compose(_p, _q, _s); soles.line.add(_m, C2, a * (1 - st) * (1 - da)); if (da > 0 && !j) soles.dash.add(_m, C2, da); } }
      const b8 = q => M4().makeTranslation(XE, .012, -2.5).multiply(M4().makeRotationX(ang)).multiply(M4().makeTranslation(SX[i] - XE, 2.30 + f * .30, .004 + i * .001)).multiply(M4().makeScale(q, -f * q, q));
      if (!i) { if (st > 0) soles.solid.add(b8(mix(1.45, 1, easeOut(st, 4))), OR, Math.min(1, st * 2) * fade); } else if (k === 8) soles[i === 3 ? 'dash' : 'line'].add(b8(1), CH, fade); }
    const yr = clamp((U.year - 2026) / 4), xw = SX[0] + yr * 7.04, run = easeIn(span(out, 0, .30), 1.4) * 12, come = (1 - easeOut(span(inn, .12, .70), 2.2)) * -3.9, x = xw + run + come; const mv = Math.abs(come) > .002 || run > .002 ? 1 : 0;
    const ghosts = mv ? 7 : 0; for (let i = ghosts; i >= 0; i--) { const xx = x - i * .34 * Math.min(1, (Math.abs(come) * .5 + run) * .8); if (inn > .14) (i ? g : h).add(xx, .012, -6.12, 0, R.walk + ((((xx - SX[0]) / 1.36 + .22) % 1 + 1) % 1) * 64, 1, i ? .6 : 1, out < .34 ? 1 : 0, i ? CO : OR); }
  }
  /* 9 : who opens the door ----------------------------------------------------------------------------------- */
  if (k === 8 && u > 0) {
    const inn = u, d = inn > .22 ? 1 : 0, dx = 11 * (1 - easeOut(span(inn, .22, .80), 2.6)), ang = -PI / 2 * (1 - smoother(span(inn, .14, .80))), who = U.hand, a0 = smoother(span(inn, .66, 1)); const B = M4().makeTranslation(XE, 0, -2.5).multiply(M4().makeRotationX(ang)).multiply(M4().makeTranslation(dx, 0, 0)); door.add(B, OR, d); door.k.add(B, WHITE, d);
    if (inn > .55) { const f = i => clamp(i) * 31.9, br = .02 * Math.sin(T * .9), away = (1 - a0) * 3.2; W.bot.add(XE - .93 - away, 0, .4, 0, R.doorR + f(.62 + .5 * Math.max(0, -who) - .62 * Math.max(0, who) + br), 1.18, 1, 1, CO); W.man.add(XE + .97 + away, 0, .4, PI, R.doorM + f(.62 + .5 * Math.max(0, who) - .62 * Math.max(0, -who) - br), 1.045, 1, 1, CO); q.shadowOnly.push(W.bot.mesh, W.man.mesh); }
    L.sun = lerpA(L.sun, [S.px * .16, .10 + S.py * .02, 1], smooth(span(inn, .6, 1)));
  }
  if (it < 6 && S.intro) numbersIntro(it, T, cam);
  all.forEach(o => o.end()); if (U.cam && S.still) { const c = U.cam; q.eye = c.slice(0, 3); q.at = c.slice(3, 6); q.fov = c[6]; } else { q.eye = orbit(cam); q.at = cam.at; q.fov = cam.fov; if (cam.roll) q.roll = cam.roll; }
  if (cam.dim > 0) { const m = (v, k) => v.map((x, i) => x * mix(1, k[i], cam.dim)); F.uA.value.multiplyScalar(mix(1, .40, cam.dim)); L.hor = m(L.hor, [.30, .22, .5]); L.top = m(L.top, [.10, .08, .3]); L.gnd = m(L.gnd, [.55, .5, .5]); L.key = m(L.key, [1.22, 1.15, 1.02]); L.sky = m(L.sky, [.62, .62, .66]); L.grid = 0; F.uGrid.value *= mix(1, .8, cam.dim); }
  const t3 = v => ({ x: v[0], y: v[1], z: v[2] });
  W.render({ ...q, time: T, pen, sun: L.sun, key: t3(L.key), sky: t3(L.sky), gnd: t3(L.gnd), hor: t3(L.hor), top: t3(L.top), acc: t3(L.acc), fog: L.fog, fogA: L.fogA, sh: { c: L.shc, s: L.shs, soft: L.soft }, exp: L.exp * (cam.exp ?? 1), vig: L.vig, aoR: L.aoR, ao: L.ao });
  return { k, u, P };
}

/* ================================================================== the opening */
const OC = [ // t, camera of the first six seconds
  [0, { x: -4.7, y: 1.1, z: 0, az: -PI / 2 + .5, el: -.10, d: 3.1, f: 50, r: .05 }],
  [.7, { x: -3.5, y: 1.55, z: 0, az: -PI / 2 + .25, el: -.05, d: 4.7, f: 46, r: .02 }],
  [1.5, { x: -1.75, y: 2.05, z: 0, az: -PI / 2 + .06, el: -.07, d: 5.0, f: 46, r: 0 }],
  [2.05, { x: -1.5, y: 2.1, z: 0, az: -PI / 2 + .75, el: -.24, d: 3.9, f: 58, r: -.12 }],
  [2.55, { x: -1.2, y: 2.2, z: 0, az: .28, el: -.16, d: 3.5, f: 66, r: -.16 }],
  [3.05, { x: -1.5, y: 2.05, z: 0, az: 1.25, el: .52, d: 3.3, f: 56, r: .05 }],
  [3.5, { x: -1.6, y: 1.8, z: 0, az: 2.1, el: .95, d: 4.2, f: 48, r: .0 }],
  [4.0, { x: -.7, y: 1.55, z: 0, az: 2.85, el: .42, d: 5.4, f: 48, r: 0 }],
  [4.42, { x: 0, y: 1.35, z: -.3, az: PI, el: .09, d: 5.4, f: 48, r: 0 }],
  [5.1, { x: 0, y: 1.95, z: -1.35, az: PI, el: -.03, d: 7.6, f: 50, r: 0 }],
  [6, { x: 0, y: 1.95, z: -1.5, az: PI, el: -.03, d: 7.9, f: 50, r: 0 }]];
const T_FRZ = T_TO + .70 * T_AIR;
function opening(t, cam, T, F) {
  const g = W.ghost, h = W.hero, c = keyed(OC, t); Object.assign(cam, { at: [c.x, c.y, c.z], az: c.az, el: c.el, d: c.d, fov: c.f, roll: c.r });
  const run = clamp((t + .22) / 1.62), now = run < 1 ? T_FRZ * (1 - Math.pow(1 - run, 1.35)) * 1 : T_FRZ, end = mix(now, T_LA, smooth(span(t, 1.7, 2.6))), rel = easeIn(span(t, 3.86, 4.28), 2.4), hit = t - 4.28;
  if (t < 4.28) { const eye = orbit(cam), L = [], lit = 1 - .92 * smooth(span(t, 3.55, 4.08)); for (let i = 2; i / FPS <= end; i++) { const a = i / FPS; if (a < T_TO - .1 && i % 4) continue; const e = clamp(rel * 1.0 + rel * (1 - rel) * (a / T_LA) * .9), tau = mix(a, T_LA, e), p = W.film.point(row(tau), PART.pelvis, [0, 0, 0], _a); L.push({ i, a, tau, d: Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]) }); }
    L.sort((a, b) => a.d - b.d).forEach((o, n) => { const age = clamp((end - o.a) / 1.0); ramp(1 - age * .9 * lit, [OI, OI, CO, CH, CH]); (n < 8 || age < .10 ? g : W.layer).add(0, 0, 0, 0, row(o.tau), 1, mix(1, .5, smooth(age * 1.1)), 1, C, o.i % 2 ? 2 : 0); }); // nearest first: what is hidden costs little
    h.add(0, 0, 0, 0, row(Math.min(end, T_LA)), 1, 1, 1, CH); }
  else { const s = Math.max(0, Math.exp(-hit * 5.5)) * Math.sin(hit * 46) * .09; cam.at[1] += s; cam.roll = s * .12; h.add(0, 0, 0, 0, row(mix(T_LA, T_ST, easeOut(span(t, 4.28, 5.75), 1.25))), 1, 1, 1, ramp(span(t, 4.28, 5), [CH, CO])); }
  if (hit < 0) { F.uC1.value.set(46, 40, 290, 130); F.uC2.value.set(0, 0, -99, -99); }
  if (hit > 0) { F.uCk.value = .8 * easeOut(span(hit, 0, .5), 3); F.uBk.value = .8 * easeOut(span(hit, 0, .35), 2); chipsAt(hit); }
  cam.exp = t < 1.6 ? 1 + .20 * Math.exp(-((t * 2.5 + .02) % 1) * 5) * (1 - span(t, 1.3, 1.6)) : 1 + .35 * Math.exp(-Math.max(0, hit) * 9) * (hit > 0 ? 1 : 0); cam.dim = smooth(span(t, 1.45, 1.95)) * (1 - smooth(span(t, 3.3, 4.24)));
}
function numbersIntro(t, T, cam) { const q = span(t, 4.5, 5.35); numbers(t >= 6 ? 1 : easeInOut(q, 2.6), T, cam); }

/* ================================================================== words: every line comes as a strip of exposures */
function words(S, k, u) {
  { const o = S.intro ? smooth(span(S.t, 1.95, 2.25)) * (1 - smooth(span(S.t, 3.75, 3.98))) : 0, n = $('#note'); if (n.__o !== o) { n.__o = o; n.style.opacity = o; n.style.visibility = o > 0 ? '' : 'hidden'; } }
  const vis = n => { if (S.intro && n === 1) return span(S.t, 5.0, 5.9); if (S.settled) return n === S.scene ? 1 : 0; if (n === k) return -(1 - span(u, .0, .24)) || 0; if (n === k + 1) return span(u, .66, 1); return 0; };
  for (const t of texts) {
    let w = vis(t.n), out = w < 0 || Object.is(w, -0); w = Math.abs(w); const key = out ? -w : w; if (t.last === key) continue; t.last = key; const n = t.g.length, sg = out || (t.n === 6 && t.big) ? 1 : -1, w1 = clamp(w * (1 + t.d * .5) - t.d * .5);
    for (let i = 0; i < n; i++) { const e = expoOut(clamp(w1 * 1.45 - i * .09)), x = t.still ? 0 : sg * (1 - e) * (t.big ? 240 : 110), el = t.g[i]; const o = i ? (w1 >= 1 || w1 <= 0 ? 0 : (.42 - i * .08) * Math.min(1, w1 * 5) * (1 - span(w1, .7, 1))) : clamp(w1 * 3.2); el.style.opacity = o.toFixed(3); el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; }
  }
}

/* ================================================================== hands on */
function drags(S) {
  const st = $('#stage'); let d = null; const hit = e => { const r = st.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720]; };
  st.addEventListener('pointerdown', e => { const [x, y] = hit(e); d = { x, y, u: JSON.parse(JSON.stringify(S.user)), n: S.scene }; if (S.scene === 6 && y > 560) d.u.hours = S.user.hours = clamp((x - 92) / 1096) * 8; });
  window.addEventListener('pointerup', () => { d = null; });
  window.addEventListener('pointermove', e => { if (!d || d.n !== S.scene) return; const [x, y] = hit(e), dx = x - d.x, dy = y - d.y, U = S.user, u = d.u;
    if (d.n === 1) U.drag = clamp(u.drag - dx / 620); else if (d.n === 2) U.cut = clamp(u.cut + dx / 1280, .06, .97); else if (d.n === 3) { const a = Math.atan2(y - 360, x - 824), a0 = d.a ?? Math.atan2(d.y - 360, d.x - 824); let q = a - a0; q = Math.atan2(Math.sin(q), Math.cos(q)); d.a = a; U.spin += q * 180 / PI; } else if (d.n === 4) U.kg = clamp(Math.round((u.kg - dy / 9) / 10) * 10, 10, 50); else if (d.n === 5) U.prac = clamp(u.prac + dx / 620); else if (d.n === 6) U.hours = clamp((x - 92) / 1096) * 8; else if (d.n === 8) U.year = clamp(u.year + dx / 234.6, 2026, 2030); else if (d.n === 9) U.hand = clamp(u.hand - dx / 300, -1, 1); S.touch(); });
}
const set = (el, v) => { if (el && el.__v !== v) { el.__v = v; el.textContent = v; } };
let hud = {};
function readouts(S) { const U = S.user; set(hud.deg, Math.round(Math.abs(U.spin)).toLocaleString('ko-KR') + '도'); set(hud.kg, U.kg <= 30 ? '계속 들 수 있는 무게. 순간에는 50kg까지' : '순간 들 수 있는 무게. 계속은 30kg까지'); const hr = Math.round(U.hours * 3) / 3, n = Math.round(U.hours * 3); set(hud.hrs, `${Math.floor(hr + .001)}시간${Math.round((hr % 1) * 60) % 60 ? ' ' + Math.round((hr % 1) * 60) + '분' : ''} 일하면 약 ${n}번`); if (hud.n !== n) { hud.n = n; hud.marks.forEach((m, i) => { m.style.opacity = i < n ? 1 : .22; }); hud.knob.style.transform = `translateX(${(U.hours / 8 * 1096).toFixed(1)}px)`; } else hud.knob.style.transform = `translateX(${(U.hours / 8 * 1096).toFixed(1)}px)`; const y = Math.round(U.year); if (hud.y !== y) { hud.y = y; $$('.yr').forEach(e => e.classList.toggle('on', +e.dataset.y === y)); } }

createStage({
  slug: '14-atlas', total: 9, intro: 6, enter: { 1: 2.4, 2: 2.6, 3: 2.5, 4: 2.5, 5: 2.6, 6: 2.3, 7: 2.2, 8: 2.4, 9: 2.7, default: 2.4 }, res: 1.5,
  user: { drag: 0, cut: .555, spin: 0, kg: 50, prac: 1, hours: 8, year: 2026, hand: 0 },
  init(S) {
    build(S.page); show = sceneBlocks($('#stage'));
    const mk = $('#marks'); for (let i = 1; i <= 24; i++) { const e = document.createElement('i'); e.style.left = (i / 24 * 1096) + 'px'; mk.appendChild(e); } hud = { deg: $('#deg'), kg: $('#kg'), hrs: $('#hrs'), marks: [...mk.children], knob: $('#knob') };
    $$('section').forEach(s => { const n = +s.dataset.scene; [...s.querySelectorAll('[data-t]')].forEach((el, i) => { const big = el.dataset.t === 'big', gs = [el]; if (big) for (let j = 1; j < 5; j++) { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-decor', ''); c.removeAttribute('data-t'); c.style.opacity = 0; el.after(c); gs.push(c); } texts.push({ n, el, g: gs, big, still: el.dataset.t === 'still', d: Math.min(1, i * .22) }); }); });
    drags(S);
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) { show(S); const { k, u } = frame(S); words(S, k, u); readouts(S); if (k === 3 || (k === 2 && u > .5)) { const p = W.project([SH3[0], SH3[1], SH3[2] + .078]), q = W.project([SH3[0] + .1, SH3[1], SH3[2] + .078]), s = clamp((q.x - p.x) / 200, .1, 3) || 1; $('#hub').style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) scale(${s.toFixed(4)})`; } }
});
