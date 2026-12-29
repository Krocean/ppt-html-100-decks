import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, clamp, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, expoInOut, backOut, spring, mix, hash, seeded } from './stage.js';
import { U, LANE, makeTextures, makeFloor, makeSky, paint, groundJS, lin, RED, WET, WHITE, SHADE, LIME } from './world.js';
import { base, blend, apply, sunNow, CREAM, PALE, PEACH, REDV, WHITEV, v as v3 } from './state.js';
import { makeDust, makeTape } from './bits.js';
import { makeShoe, objShadow } from './shoe.js';
import { makeCrowd, makeBibs, makeWind, bibSpots, BIB, RACES, YEARS, RUNNERS } from './people.js';
import { Shadows, bones, run, walk, stand, knock, win, mixPose } from './figure.js';
const $ = s => document.querySelector(s), D = Math.PI / 180;
let gl, scene, cam, floor, sky, shadows, show, big, laneNo = [], dust, tape, slash;
/** stands in for things that the page of a Mac slide never shows: every call and every value set on it goes nowhere */
const NONE = new Proxy(function () { }, { get: (t, k) => k === 'visible' ? false : k === Symbol.toPrimitive ? () => 0 : NONE, set: () => true, apply: () => NONE });
const FIN = 90;                                              // where the finish line lies

/* the run of the opening: speed over time, added up once */
const SPEED = [[0, 0], [.9, 0], [1.02, 14], [1.3, 38], [2.3, 40], [2.9, 20], [3.75, 19], [4.02, 17], [4.22, 1.5], [4.4, 0], [9, 0]];
const TAB = (() => { const v = t => { let i = 0; while (SPEED[i + 1][0] < t) i++; const [a, x] = SPEED[i], [b, y] = SPEED[i + 1]; return mix(x, y, smooth((t - a) / (b - a))); }; const o = [0]; for (let i = 1; i <= 1200; i++) o.push(o[i - 1] + v((i - .5) / 200) / 200); return { at: t => { const x = clamp(t, 0, 5.99) * 200, i = Math.floor(x); return mix(o[i], o[i + 1], x - i); }, v }; })();
const ROAD = TAB.at(5);                                      // length of the whole dash

const env = {};                                              // cam, floor, sky
const figure = (slot, o) => {                                // o: caps, u, s, scale, yaw, k, a ; null: nobody
  if (!o || (o.a ?? 1) <= 0) { U.uFigS.value.setComponent(slot, 0); return; }
  const F = slot ? U.uFigB.value : U.uFigA.value, g = groundJS(o.u, o.s); F.set(g.x, g.y + (o.y || 0), g.z, o.scale); U.uFigK.value.setComponent(slot, o.k || 1); U.uFigS.value.setComponent(slot, o.a ?? 1);
  shadows.draw(slot, o.caps, sunNow, o.yaw || 0, o.k || 1);
};

/* words of the page: they arrive like something that was running and stops: leaning back, sliding, one after the other */
const words = {};
function prep() { document.querySelectorAll('[data-scene]').forEach(sec => { words[sec.dataset.scene] = [...sec.querySelectorAll('[data-in]')].map(el => { const [t, step] = el.dataset.in.split(',').map(Number); return { el, t, cs: el.dataset.by === 'none' ? [el] : split(el, el.dataset.by || 'char'), step: step || .025 }; }); }); }
function say(n, t, _, leave) {                            // t: seconds since the words may come in ; leave: 0..1 (negative: not leaving)
  const out = leave >= 0 ? clamp(leave) : 0; if (leave >= 0) t = 99;
  for (const w of words[n] || []) w.cs.forEach((c, i) => {
    const u = clamp((t - Math.min(w.t + i * w.step, .72)) / .62), e = 1 - Math.pow(1 - u, 4), o = clamp(out * 1.5 - (i / w.cs.length) * .5), k = o * o, x = (1 - e) * -70 + k * -160, sk = (1 - e) * 32 * Math.cos(u * 5.2) + k * 38;
    const key = u >= 1 && o <= 0 ? 'on' : u <= 0 || o >= 1 ? 'off' : ''; if (key && c.__k === key) return; c.__k = key;
    c.style.opacity = key === 'on' ? 1 : key === 'off' ? 0 : Math.min(1, u * 2.2) * (1 - o); c.style.transform = key === 'on' ? 'none' : `translateX(${x.toFixed(2)}px) skewX(${sk.toFixed(2)}deg)`;
  });
}


/* ===== page 1 : the wall is the floor ===== */
const POSTER = [0, 31.2, FIN - 7.6, 0, -90, 90, 36], START = FIN - 2.2 - ROAD, U0 = LANE / 2;
/** two blows: 0 drawn back .. 1 on the wall */
const blow = (t, at) => easeIn(span(t, at - .1, at), 2.4) * (1 - smooth(span(t, at + .1, at + .26)));
function page1(S, t = 99) {                                  // t: time of the opening (99: settled)
  const st = base(), T = S.time, go = TAB.at(Math.min(t, 6)), v = TAB.v(Math.min(t, 8)) / 40;
  // a: the wall falls and is a road ; tilt: the world lies on its side ; up: we rise until the whole time can be read
  const a = smoother(span(t, .9, 1.55)), tilt = smoother(span(t, 1.75, 2.75)), up = easeInOut(span(t, 3.5, 5.0), 2.3), thud = Math.exp(-Math.pow((t - .22) / .045, 2)) * .6 + Math.exp(-Math.pow((t - .64) / .05, 2)), px = S.px, py = S.py, live = smoother(span(t, 4.4, 5.3));
  // over the painted figures the eye rides 1.4 m higher: same speed, but fewer than six changes of red and white in a second in any third of the picture
  const run_ = [mix(U0, mix(.2, -.6, tilt), a), mix(mix(3.15, 3.1, a), 5.2 + 1.4 * smoother(span(t, 2.3, 3.1)), tilt), START + go + (1 - a) * .96, 0, mix(mix(-90, -21, a), -38, tilt), mix(0, 90, tilt) + Math.sin(t * 21) * v * .5 * (1 - tilt) + thud * .7, mix(mix(46 - thud * 1.5, 70 + 10 * v, a), 60, tilt)];
  st.cam = run_.map((x, i) => mix(x, POSTER[i], i === 4 ? easeInOut(span(t, 3.4, 4.7), 2.2) : up));
  st.cam[1] += Math.sin(T * .35) * .2 * live; st.cam[5] += (Math.sin(T * .27) * .3 - px * .5) * live; st.cam[0] += py * .12 * live;
  const wob = smoother(span(t, 1.15, 1.6)) * (1 - smoother(span(t, 2.4, 3.0))), dawn = 1 - smoother(span(t, .9, 1.7));
  st.bend = [-.012 * smoother(span(t, 1.5, 2.1)) * (1 - smoother(span(t, 2.35, 2.95))), .004 * wob, st.cam[2] + 3]; st.whip = [1.1 * wob, .11, t * 17];
  st.sun = [mix(mix(mix(180, 152, a), 82, smoother(span(t, 1.7, 2.65))), 64 + Math.sin(T * .22) * 2.5 + px * (px > 0 ? 38 : 34), smoother(span(t, 3.3, 4.8))), mix(mix(45, 27, smoother(span(t, .9, 2.6))), 35 - 1.5 * Math.sin(T * .31) + py * 9, smoother(span(t, 3.5, 4.7)))];
  st.sunc = st.sunc.map(x => x * (1 - .19 * up)); st.haze = [mix(CREAM[0], .92, dawn), mix(CREAM[1], .62, dawn), mix(CREAM[2], .43, dawn), mix(.012, .0004, up)]; st.skyC = CREAM.map((x, i) => mix(x, PALE[i], dawn)); st.skyT = PALE.map((x, i) => mix(x, PEACH[i], dawn));
  st.streak = v * .5; st.grain = mix(1, .115, up); st.oct = 1 - .85 * up; st.relief = mix(1.25, 1.1, up); st.glow = [-4, FIN + 4, 15, .34 * up];
  st.shade = [.963, -.27, -14.6 - .5 * Math.sin(T * .22) + px * 1.6, mix(.3, .5, up)]; st.shadeK = smoother(span(t, 3.6, 4.6)); st.line = [mix(mix(.06, .07, a), .075, up), 4, 1];
  st.cross = [[FIN, .2, -LANE * 4 - .075, LANE * 4 + .075], ...(t < 3 ? [[START, .055, -40, 40]] : [])];
  st.gaps = [[FIN - 25.7, FIN - .2, -big.h / 2 - .5, 40], [FIN - 25.7, FIN - 13.5, -40, -LANE * 2.2], ...(t < 3 ? [[START - 6, START - .03, -40, 40], [START + .03, START + 2.6, -40, 40]] : [])]; st.marks = smooth(span(t, .95, 1.2));
  const g = smoother(span(t, 1.45, 2.7)), w = smoother(span(t, 4.0, 4.8)), away = smoother(span(t, .72, 1.02));
  const kn = knock(Math.max(blow(t, .2), blow(t, .62)), t < .4 ? -1 : mix(-1, 0, smooth(span(t, .36, .5))) + blow(t, .62));
  st.figs[0] = { pose: mixPose(mixPose(kn, run(t < 9 ? t * 1.55 + .2 : 0), away), win(Math.sin(T * 1.7)), w), u: mix(U0, 7.9, g), s: mix(START + go + mix(4.4 * smoother(span(t, .82, 1.6)), 9.6, smoother(span(t, 1.6, 2.7))), FIN + 6.1, easeOut(span(t, 3.7, 4.7), 2.2)), scale: mix(1 + 2 * a, 5.1, g), yaw: -76 * w, a: 1 };
  st.v = v; return st;
}
function props1(S, st, t, on = 1) {                          // paint, tape and dust of page 1
  const v = st.v || 0, T = S.time;
  big.set({ blur: v * .9 + Math.abs(st.streak2 || 0), warpY: .012 * v, on: on > 0 }); laneNo.forEach(p => p.set({ blur: v * .55, warpX: .1 * v, on: on > 0 && t < 2.6 }));
  tape.fade(on * smooth(span(t, 2.7, 3.1)));
  if (tape.visible) { tape.shape({ line: FIN, u: 1.5, h: 6.2, pull: 2.4 * easeIn(span(t, 3.66, 3.84), 1.4), e: smoother(span(t, 3.82, 4.16)), T, w: .5, rest: easeInOut(span(t, 4.2, 5.3), 2) }); }
  const du = dust.material.uniforms; dust.visible = on > 0 && ((t > .2 && t < 1.6) || (t > 3.9 && t < 5.8)); if (t < 1.6) { const k = t < .62; du.uB.value.set(U0 + (k ? .47 : 0), .04, START + 2, t - (k ? .2 : .62)); du.uV.value.set(k ? .3 : .75, k ? .5 : 1.1, .3, (k ? .5 : .85) * smooth(span(t - (k ? .2 : .62), .01, .09))); du.uLife.value = k ? .5 : .9; }
  else if (dust.visible) { du.uB.value.set(4, .1, FIN + 1.5, t - 3.92); du.uV.value.set(5, 7, 3.4, .85 * smooth(span(t, 3.93, 4.05))); du.uLife.value = 1.25; }
}

/* ===== page 2 : the hill ===== */
const HILL = [18, 128, 154], KM = 26 / 42.195, kmS = k => HILL[1] + k * KM, DARK = v3(SHADE);
const paceAt = km => km < 21.0975 ? [172.0, '전반 평균'] : km < 35 || km > 40 ? [168.9, '후반, 이 구간을 뺀 평균'] : [164.4, '35~40km 구간'];
function page2(S) {
  const st = base(), T = S.time, km = S.user.km; st.cam = [S.px * .5, 3.1 - S.py * .35, 120.2, S.px * 1.1, 13.5 + Math.sin(T * .3) * .2, 0, 56]; st.hill = [...HILL];
  st.sun = [238 + Math.sin(T * .2) * 3 + S.px * 14, 33]; st.haze = [...CREAM, .0006]; st.skyT = PEACH; st.grain = .5; st.oct = .5; st.relief = 1.25; st.marks = 0; st.line = [.07, 4, 1]; st.sunc = [.86, .81, .73];
  st.gaps = [[HILL[1] + 1.2, kmS(32.4), -LANE * 4 - .3, LANE * 4 + .3], [110, 100, 0, 0]]; st.glow = [6, 150, 9, .22];
  st.figs[0] = { pose: run(T * 1.3), u: mix(10.9, LANE * 2.5 - .5, smoother(span(km, 29.5, 35))), s: kmS(km) - .6, scale: 3.1, yaw: 0, a: 1 }; return st;
}
const P2 = {};
function build2() {
  const o = { sdf: { px: 240, range: 24, pad: 28 }, wear: .5 }, L = -LANE * 4 + .1;
  P2.a = paint(scene, '가장 힘든 곳에서', { h: 2.7, s: HILL[1] + 15.7, u: -.4, x: .5, stretch: 1.12, ...o }); P2.b = paint(scene, '가장 빨랐다', { h: 3.7, s: HILL[1] + 11.0, u: -.4, x: .5, stretch: 1.22, ...o });
  const w1 = 15.9, w2 = w1 * 3541 / 3629; P2.r1 = paint(scene, `#${w2.toFixed(3)}:1.7`, { h: 1.7, s: HILL[1] + 6.35, u: L, x: 0, wear: .4, color: LIME }); P2.r2 = paint(scene, `#${w1}:1.7`, { h: 1.7, s: HILL[1] + 4.35, u: L, x: 0, wear: .4 });
  P2.r3 = paint(scene, `#${(w1 - w2).toFixed(3)}:1.7`, { h: 1.7, s: HILL[1] + 4.35, u: L + w2, x: 0, wear: .2, color: SHADE }); P2.t3 = paint(scene, '88초', { h: 1.0, s: HILL[1] + 4.35, u: L + w1 + .25, x: 0, stretch: 1.15, ...o });
  P2.t1 = paint(scene, '전반 60:29', { h: 1.12, s: HILL[1] + 4.35, u: L + .7, x: 0, color: SHADE, stretch: 1.25, ...o }); P2.t2 = paint(scene, '후반 59:01', { h: 1.12, s: HILL[1] + 6.35, u: L + .7, x: 0, color: SHADE, stretch: 1.25, ...o });
  P2.k = paint(scene, `#2.2:${(5 * KM).toFixed(2)}`, { h: 5 * KM, s: kmS(37.5), u: LANE * 2.5, x: .5, stretch: 1, color: LIME, wear: .45 });
}
function props2(S, st, on, q) { for (const k in P2) { P2[k].set({ on: on > 0, fade: smoother(span(on, .3, .7)), blur: 0 }); P2[k].mesh.renderOrder = k[0] === 't' ? 4 : k === 'r3' ? 3 : 2; } }

/* ===== page 3 : the shoe ===== */
const B3 = 452, SHOE = [4.0, 6.5, B3 + 21], SK = 8.7;
let shoe, shoeShadow, sixty;
function page3(S) {
  const st = base(), T = S.time; st.cam = [S.px * .7, 7.4 - S.py * .4, B3, S.px * 1.4, -7, 0, 41]; st.sun = [222 + S.px * 12, 46]; st.haze = [...CREAM, .0045]; st.skyC = CREAM; st.skyT = PALE; st.grain = .45; st.oct = .6; st.marks = 0; st.line = [.08, 4, 1]; st.disc = 0; st.sunc = [.78, .735, .665];
  st.gaps = [[B3 - 150, B3 + 34.6, -LANE * 4 - .3, LANE * 4 + .3]]; return st;
}
function shoeAt(S, st, o) {                                  // o: x,y,s, rot[x,y,z], k scale, ex, sh
  shoe.visible = o.on !== false; if (!shoe.visible) { U.uObj.value.w = 0; return; }
  shoe.scale.setScalar(o.k); shoe.position.set(0, 0, 0); shoe.rotation.set(o.rot[0], o.rot[1], o.rot[2], 'YXZ'); shoe.explode(o.ex, S.time);
  const m = new THREE.Vector3(-.5, .14 - .0, 0).applyEuler(shoe.rotation).multiplyScalar(o.k); shoe.position.set(o.x + m.x, o.y + m.y - .28 * o.k, -o.s + m.z);
  shoeShadow(shoe, sunNow, { x: o.x, z: -o.s }, o.k * 1.25, o.sh ?? 1); if (shoe.parent !== scene) scene.add(shoe);
}
const shoeRest = S => ({ x: SHOE[0], y: SHOE[1] + Math.sin(S.time * .6) * .12, s: SHOE[2], rot: [.30 + S.py * .12, -.42 + Math.sin(S.time * .23) * .1 + S.px * .45, .05], k: SK, ex: S.user.ex });

/* ===== page 4 : the river ===== */
const CR = { sun: [218, 21], s0: 427, s1: 546, l0: -6, l1: 0, r0: 26, r1: 70, isl: [437, 450, -56, -2] };
let crowd, bibs, wind;
function page4(S) {
  const st = base(); st.cam = [S.px * 1.4, 44 - S.py * .8, 404, S.px * .6, -38, 0, 44]; st.sun = CR.sun; st.haze = [...v3('#C9573F'), .0032]; st.skyC = v3('#F0A07E'); st.skyT = v3('#92211A'); st.grain = .2; st.oct = .5; st.marks = 0; st.infield = 0; st.line = [.07, 60, 1]; st.sunc = [.44, .31, .27]; st.amb = [.06, .026, .026]; st.glow = [40, 520, 60, .5];
  st.gaps = [[463, 900, -400, -3], [400, 437, -60, -7]]; return st;
}

/* ===== page 5 : lanes become a graph ===== */
const B5 = BIB.s;
function page5(S) {
  const st = base(); st.cam = [16.6, 17.4 - S.py * .7, B5 + 8.4 + S.px * .8, -80 + S.px * 1.4, -46, 0, 50]; st.sun = [205 + S.px * 10, 38]; st.haze = [...CREAM, .0016]; st.grain = .5; st.oct = .5; st.marks = 1; st.tri = 0; st.tick = 5; st.infield = .3; st.line = [.07, 3, 1]; st.sunc = [.79, .745, .67];
  st.gaps = [[B5 - 1, B5 + 100, LANE * 2.2, 100], [B5 - 40, B5 - .1, -100, 100]]; st.shade = [-1, 0, 13, 6]; st.shadeK = .6; return st;
}
const P5 = [];
function build5() {
  RACES.forEach((n, i) => P5.push(paint(scene, String(n), { h: 1.42, s: B5 + n * BIB.d + 1.35, u: BIB.u(i) - .42, rot: 90, x: 0, stretch: 1.15, wear: .45, color: i === 4 ? LIME : WHITE, sdf: { px: 240, range: 24, pad: 28 } })));
  YEARS.forEach((y, i) => P5.push(paint(scene, String(y), { h: .95, s: B5 - .45, u: BIB.u(i), rot: 90, x: 1, stretch: 1.1, wear: .3, color: i === 4 ? LIME : WHITE, sdf: { px: 200, range: 20, pad: 24 } })));
  [50, 100, 150, 200, 250].forEach(n => P5.push(paint(scene, String(n), { h: .72, s: B5 + n * BIB.d + .12, u: LANE * 2 + .62, rot: 90, x: 0, stretch: 1.1, wear: .2, sdf: { px: 200, range: 20, pad: 24 } })));
}

/* ===== page 6 : the void ===== */
const B6 = 448;
function page6(S) {
  const st = base(), T = S.time, w = v3('#FBF6EE'); st.cam = [0, 13, B6, S.px * 1.2, -15, 0, 36]; st.sun = [208 + S.px * 16, 21]; st.haze = [...w, .006]; st.skyC = w; st.skyT = v3('#FFFDF8'); st.disc = 0; st.flood = 1; st.marks = 0; st.infield = 0; st.line = [.07, 80, 1]; st.sunc = [.9, .885, .86]; st.amb = [.36, .27, .245]; st.relief = .55; st.grain = .5; st.oct = .4; st.soft = [.012, .05];
  st.figs[0] = { pose: run(T * .82), u: Math.max(5.5, 8.5 + S.px * 7), s: B6 + 33 - S.py * 6, scale: 1.9, yaw: 0, a: .92 }; return st;
}

/* ===== page 7 : five hundred metres ===== */
const B7 = 560;
function page7(S) {
  const st = base(), T = S.time; st.cam = [0, 6.4, B7, S.px * .7, -7.6, 0, 44]; st.sun = [9 + S.px * 7, 10.8]; st.haze = [...v3('#B8583F'), .0042]; st.skyC = v3('#C9654A'); st.skyT = v3('#2A0A08'); st.red = v3('#7C1C16'); st.sunc = [.62, .46, .36]; st.amb = [.07, .035, .032]; st.wet = 1; st.marks = 0; st.line = [.075, 4, 1]; st.grain = .7; st.oct = .7; st.relief = .8; st.infield = .3; st.soft = [.01, .03];
  st.gaps = [[B7 - 5, B7 + 42, -LANE * 9, -LANE * .4]]; st.cross = [[B7 + 56, 1.3, -LANE * 4, LANE * 4]];
  st.figs[0] = { pose: stand(), u: 6.6, s: B7 + 43, scale: 3.1, yaw: 0, a: 0 }; return st;   // nobody: the body is only here for the page that follows
}

/* ===== page 8 : the wind ===== */
const B8 = 640, BODY = [3.9, B8 + 18.6];
const slowMix = v => { const r = clamp((v - .5) * 2), w = clamp(1 - Math.abs(v - .45) * 2.4); return [r, w]; };
function gait(S, v) { const T = S.time, W = walk(T * .86), R = run(T * 1.38), Z = stand(Math.sin(T * 1.1)); const a = smoother(span(v, .02, .34)), b = smoother(span(v, .5, .92)); return mixPose(mixPose(Z, W, a), R, b); }
function page8(S) {
  const st = base(), v = S.user.v; st.cam = [-3, 9.6 - S.py * .4, B8, -4 + S.px * .8, -23, 0, 46]; st.sun = [212 + S.px * 8, 31]; st.haze = [...CREAM, .0011]; st.grain = .5; st.oct = .5; st.marks = 0; st.line = [.07, 6, 0]; st.infield = 0; st.sunc = [.84, .79, .71]; st.shade = [-1, .05, .05 * B8 + 1, 9]; st.shadeK = .45;
  st.figs[0] = { pose: gait(S, v), u: BODY[0], s: BODY[1], scale: 4.3, yaw: 0, a: 1 }; return st;
}

/* ===== page 9 : side by side ===== */
const B9 = 804.6, K9 = 29.4 / 42.195, at9 = k => B9 + k * K9, HIS = 7170 / 42.195;
/** 0..1 of his run. It starts again when we arrive here and when the knob is let go (S.user.go: the clock at that moment), then every 12 s */
const race = S => { const c = S.time - S.user.go, k = c - Math.floor(c / 12) * 12; return c < 0 ? 1 : k < .45 ? 1 - smoother(k / .45) : clamp((k - .55) / 3.4); };
function page9(S) {
  const st = base(), T = S.time, r = race(S), me = clamp(r * HIS / S.user.pace, 0, 1) * 42.195, he = r * 42.195; st.cam = [0, 31.2, 820, 0, -90, 90, 36]; st.sun = [84 + S.px * 14, 47]; st.haze = [...CREAM, .0004]; st.grain = .115; st.oct = .15; st.marks = 0; st.infield = 0; st.lane = 3.5; st.line = [.075, 1, 1]; st.sunc = [.67, .63, .565]; st.glow = [0, 836, 14, .3];
  st.cross = [[at9(0), .09, -3.55, 3.55], [at9(42.195), .16, -3.55, 3.55]]; st.gaps = [[780, B9 - .09, -40, 40], [at9(42.195), 860, -40, 40]]; st.shade = [.95, -.31, -244.6, .5]; st.shadeK = 1;
  const done = smoother(span(r, .97, 1)); st.figs[0] = { pose: mixPose(run(T * 1.45), win(Math.sin(T * 1.7)), done), u: -.42, s: at9(he) + 1.0 * done, scale: 2.0, yaw: -40 * done, a: 1 }; st.figs[1] = { pose: run(T * 1.32 + .3), u: 3.08, s: at9(me), scale: 2.0, yaw: 0, a: 1 }; return st;
}
const P9 = {};
function build9() {
  const o = { sdf: { px: 200, range: 20, pad: 24 } }; [0, 10, 20, 30, 40].forEach(k => { P9['n' + k] = paint(scene, k ? k + 'km' : '출발', { h: .5, s: at9(k), u: 4.15, rot: 90, x: k ? .5 : 0, wear: .1, ...o }); P9['t' + k] = paint(scene, '#.07:.5', { h: .5, s: at9(k), u: 3.55, rot: 90, x: .5, wear: 0 }); }); P9.me = paint(scene, '#.18:3.5', { h: 3.5, s: at9(0), u: 1.75, rot: 90, x: .5, wear: .1, color: LIME }); }
function props9(S, on) { if (!P9.me) return; const r = race(S), me = clamp(r * HIS / S.user.pace, 0, 1) * 42.195; for (const k in P9) P9[k].set({ on: on > 0, fade: smoother(span(on, .45, .85)) }); P9.me.set({ s: at9(me), on: on > 0, fade: smoother(span(on, .6, .95)) }); }

const PAGE = [null, page1, page2, page3, page4, page5, page6, page7, page8, page9], N = PAGE.length - 1;
/** everything that is not ground: how it stands on page n ; w: 0..1 how much this page is there */
function props(S, st, n, q) {                                // n: lower page, q: 0..1 towards n + 1
  const w = k => k === n ? 1 - q : k === n + 1 ? q : 0;
  props2(S, st, w(2), q);
  // shoe and its number
  let so = { on: false }; const a3 = w(3);
  if (n === 3 && q === 0) so = shoeRest(S);
  else if (n === 2 && q > 0) {
    const R = shoeRest(S), e = smoother(span(q, .13, .84)), c = st.cam, rel = [mix(-.6, R.x - B3C[0], e), mix(5.2, R.y - 7.4, Math.pow(e, .8)) + Math.sin(e * 3.14) * -1.2, mix(-7, R.s - B3, e)], tn = 1 - smoother(span(q, .3, .92));
    so = { ...R, on: q > .13, x: c[0] + rel[0], y: c[1] + rel[1], s: c[2] + rel[2], rot: [R.rot[0] + tn * -1.1, R.rot[1] - tn * 1.1, R.rot[2] + tn * .5], ex: R.ex * backOut(span(q, .72, 1), 1.1), sh: smoother(span(q, .6, .95)) };
  } else if (n === 3) {
    const R = shoeRest(S), f = easeIn(span(q, .1, .27), 2.6), z = easeIn(span(q, .30, .56), 1.7); so = { ...R, on: q < .56, ex: R.ex * (1 - easeIn(span(q, 0, .12), 3)), y: mix(R.y + Math.sin(span(q, 0, .16) * 3.14) * .9, .28 * SK, f) + z * 34, s: R.s + z * 34, x: R.x + z * 5, rot: [mix(R.rot[0], 0, f), mix(R.rot[1], -1.2, f), mix(R.rot[2], 0, f) - smooth(span(q, .29, .42)) * .9], sh: 1 - z };
  }
  shoeAt(S, st, so); sixty.set({ on: a3 > 0, fade: n === 2 ? smoother(span(q, .55, .85)) : 1 - smoother(span(q, .2, .4)), blur: n === 2 ? (1 - span(q, .5, .95)) * 5 : 0 });
  const d3 = n === 3 && q > .26 && q < .9, du = dust.material.uniforms; if (d3) { dust.visible = true; du.uB.value.set(SHOE[0], .1, SHOE[2], (q - .265) * 2.6); du.uV.value.set(13, 0, 5, .9); du.uLife.value = 1.35; }
  // people
  const c4 = w(4), cu = crowd.u; crowd.visible = c4 > 0 || (n === 4 && q < 1); if (crowd.visible) {
    cu.uBorn.value = n === 3 ? clamp((q - .27) / .73) : 1; cu.uTo.value = n === 4 ? clamp(q / .62) : 0; cu.uPick.value = S.user.pick * (n === 4 ? 1 - smooth(span(q, 0, .15)) : 1); cu.uShow.value = 1; cu.uSize.value = 1.5; cu.uAt.value.set(SHOE[0], SHOE[2]);
    const g = q === 0 && n === 4 ? aim(S.px, S.py) : null; cu.uMouse.value.set(g ? g[0] : 0, g ? g[1] : 0, g && S.touched ? 1 : 0); if (cu.uTo.value >= 1) crowd.visible = false; }
  // bibs
  const bu = bibs.u; bibs.visible = w(5) > 0; if (bibs.visible) { bu.uYear.value = S.user.year + 1; bu.uPop.value = n === 4 ? span(q, .34, .96) : 1; bu.uFly.value = n === 5 ? span(q, 0, .92) : 0; if (n === 5 && q > .92) bibs.visible = false; const ov = n === 5 ? 1 - smooth(span(q, 0, .1)) : smooth(span(q, .84, 1)), g = ov > 0 ? aim(S.px, S.py + .06) : null; bu.uHov.value.set(g ? g[0] : 0, g ? Math.round((g[1] - BIB.s) / BIB.d) * BIB.d + BIB.s : 0, ov); }
  P5.forEach((p, i) => { const y = i < 5 ? smooth(clamp(S.user.year + 1 - i - .55) / .45) : 1; p.set({ on: w(5) > 0, fade: y * (n === 4 ? smoother(span(q, .7, .96)) : 1 - smoother(span(q, 0, .3))) }); });
  // wind
  const wu = wind.u, w8 = w(8); wind.visible = w8 > 0; if (w8 > 0) { const v = S.user.v; const fo = q > 0 ? st.figs[0] : { u: BODY[0], s: BODY[1] }; wu.uC.value.set(fo.u, fo.s, 2.05, 4.2); wu.uLift.value = n === 7 ? smoother(span(q, .3, .95)) : 1 - smoother(span(q, .05, .6)); wu.uFast.value = smoother(span(v, .05, .95)); wu.uFade.value = n === 7 ? smoother(span(q, .22, .5)) : 1 - smoother(span(q, .5, .78)); wu.uW.value = .15; }
  props9(S, w(9));
}
const B3C = [0, 7.4, B3];
const ray = new THREE.Vector3(), aim = (x, y) => { ray.set(x, -y, .5).unproject(cam).sub(cam.position); const k = -cam.position.y / Math.min(ray.y, -.001); return [cam.position.x + ray.x * k, -(cam.position.z + ray.z * k)]; };
/** a path through keys [q, value], smooth */
const way = (q, ...k) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] < q) i++; const g = j => k[clamp(j, 0, k.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = c[0] - b[0], u = clamp((q - b[0]) / h), m1 = a === b ? 0 : (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = c === d ? 0 : (d[1] - b[1]) / (d[0] - b[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m2; };

const A0 = st => st.cam[2];
function turn(S, n, q) {                                     // page n -> n + 1 , q 0..1
  const A = PAGE[n](S), B = PAGE[n + 1](S), T = S.time, e = smoother(q), sp = Math.sin(Math.PI * clamp(q)); let st;
  const carry = (o, pose) => { const f = A.figs[0], g = B.figs[0]; return { ...f, u: mix(f.u, g.u, e), s: mix(f.s, g.s, e), scale: mix(f.scale, g.scale, e), yaw: mix(f.yaw, g.yaw, e), a: 1, pose, ...o }; };
  if (n === 1) {                                             // the ground gets up
    st = blend(A, B, { '*': e, cam: [e, smoother(span(q, 0, .72)), smoother(span(q, .1, 1)), e, smoother(span(q, .0, .82)), smoother(span(q, .02, .7)), e], hill: smoother(span(q, .1, .85)), shadeK: smoother(span(q, 0, .35)) });
    st.hill[1] = HILL[1]; st.hill[2] = HILL[2]; st.streak = sp * .35; st.streak2 = sp * .6; st.cam[6] += sp * 16; const k = smoother(span(q, 0, .3));
    st.figs[0] = carry({ s: mix(A.figs[0].s, B.figs[0].s, smoother(span(q, .1, 1))), yaw: mix(A.figs[0].yaw, 0, k) }, mixPose(win(Math.sin(T * 1.7)), run(T * 1.3), k)); { const f = st.figs[0]; f.u = mix(f.u, 11.6, smooth(span(f.s, 108, 130)) * (1 - smooth(span(f.s, 146, 150.4)))); }
  } else if (n === 2) {                                      // over the top: a foot passes above us
    st = blend(A, B, { '*': e, hill: smoother(span(q, .5, .9)), sun: smoother(span(q, .2, .9)), lane: e }); st.hill[1] = HILL[1]; st.hill[2] = HILL[2]; const a = A.cam, b = B.cam;
    st.cam = [mix(a[0], b[0], e), way(q, [0, a[1]], [.26, 21.5], [.46, 23], [1, b[1]]), way(q, [0, a[2]], [.26, HILL[2] - 6], [.46, HILL[2] + 60], [1, b[2]]), mix(a[3], b[3], e), way(q, [0, a[4]], [.2, 16], [.42, -4], [1, b[4]]), Math.sin(q * 6.28) * 5, mix(a[6], b[6], e) + sp * 18];
    st.streak = Math.sin(Math.PI * span(q, .15, .95)) * .9; const f = A.figs[0]; st.figs[0] = { ...f, s: mix(f.s, kmS(46), easeIn(span(q, 0, .3), 1.6)), a: 1 - smooth(span(q, .3, .36)) };
  } else if (n === 3) {                                      // the shoe stamps, and the dust is people
    st = blend(A, B, { '*': smoother(span(q, .22, .95)), cam: smoother(span(q, .24, 1)), sun: smoother(span(q, .3, .8)), line: smoother(span(q, .3, .6)) }); const hit = Math.exp(-Math.pow((q - .285) / .03, 2)); st.cam[1] += -hit * .8 + Math.sin(Math.PI * span(q, 0, .24)) * -.8; st.cam[5] += Math.sin(q * 150) * hit * .8; st.gaps = q < .5 ? A.gaps : B.gaps;
  } else if (n === 4) {                                      // everybody finds a lane
    st = blend(A, B, { '*': e, cam: [.05, .05, .05, .08, .08, .1, .1].map(x => smoother(span(q, x, .86))), line: [e, smoother(span(q, .1, .7)), 1], sunc: smoother(span(q, .2, .8)) }); st.cam[5] = sp * -7; st.gaps = B.gaps.concat(q < .3 ? A.gaps : []);
  } else if (n === 5) {                                      // the white lines swallow the red
    st = blend(A, B, { '*': smoother(span(q, .25, .95)), flood: easeInOut(span(q, .06, .66), 1.6), cam: smoother(span(q, .12, 1)), line: [e, smoother(span(q, 0, .3)), 1] }); st.flood = Math.max(st.flood, 0); st.infield *= 1 - smoother(span(q, 0, .25)); { const k = smoother(span(q, 0, .3)), [a, b] = A.gaps; st.gaps = k < 1 ? [[a[0], a[1], mix(a[2], 60, k), a[3]], [b[0], mix(b[1], b[0], k), b[2], b[3]]] : []; } const f = B.figs[0]; const D0 = B6 + 33 - A0(st), ya = Math.max(-50, st.cam[3]) * D + Math.atan2(f.u, 33); st.figs[0] = { ...f, u: st.cam[0] + Math.tan(ya) * D0, a: f.a * smoother(span(q, .28, .5)) };
  } else if (n === 6) {                                      // a small shadow grows until there is nothing else
    const g = easeIn(span(q, 0, .4), 2.2), h = smoother(span(q, .34, .74)), ink = smoother(span(q, .05, .28)); st = blend(A, B, { '*': q < .4 ? 0 : 1 });
    if (q < .4) { const f = A.figs[0]; st.cam = A.cam.map((x, i) => mix(x, [f.u + .9, 5, f.s - 14, 0, -20, 0, 40][i], smoother(span(q, 0, .42)))); st.sun = [mix(A.sun[0], 180, g), mix(A.sun[1], 9, g)]; st.amb = A.amb.map((x, i) => mix(x, [.05, .022, .02][i], ink)); const sc = f.scale * (1 + 60 * g * g), reach = (sun, k) => { const d = 1.05 * k / Math.tan(sun[1] * D); return [-Math.sin(sun[0] * D) * d, -Math.cos(sun[0] * D) * d]; }, r0 = reach(A.sun, f.scale), r1 = reach(st.sun, sc), c = smoother(span(q, .02, .34));
      st.figs[0] = { ...f, a: mix(f.a, 1, ink), scale: sc, u: mix(f.u + r0[0], st.cam[0], c) - r1[0], s: mix(f.s + r0[1], st.cam[2] + 11, c) - r1[1],   // it swells around its own chest until the chest is all we see
        pose: mixPose(run(T * .82), stand(0), smoother(span(q, .1, .4))) }; st.shade = [0, 1, f.s - 20, 6]; st.shadeK = smoother(span(q, .32, .40)); st.haze[3] = mix(A.haze[3], .03, 0); ['haze', 'skyC', 'skyT'].forEach(k => { st[k] = A[k].map((x, i) => i === 3 ? x : mix(x, [.045, .012, .01][i], smoother(span(q, .27, .4)))); }); }
    else { const k = 1 - h; st.amb = B.amb.map((x, i) => mix(x, [.05, .022, .02][i], k)); ['haze', 'skyC', 'skyT'].forEach(z => { st[z] = B[z].map((x, i) => i === 3 ? x : mix([.045, .012, .01][i], x, h)); }); st.disc = smoother(span(q, .40, .46)); st.sunc = B.sunc.map(x => x * smoother(span(q, .37, .6))); st.sun[1] = mix(3.5, B.sun[1], smoother(span(q, .4, 1))); st.cam[4] = B.cam[4]; st.figs[0] = null; st.cam[2] = B.cam[2] - 9 * (1 - h); }
  } else if (n === 7) {                                      // the lanes leave the ground
    st = blend(A, B, { '*': e, cam: [e, e, smoother(span(q, .0, .9)), e, smoother(span(q, 0, .74)), e, e], line: [e, 1, smoother(span(q, .2, .45))], wet: smoother(span(q, .1, .7)), sunc: smoother(span(q, .15, .9)), shadeK: smoother(span(q, .5, 1)), sun: smoother(span(q, .04, .54)) }); st.cam[1] += sp * 3; st.streak = sp * .2; st.line[2] = 1 - smoother(span(q, .2, .42)); const old = q < .4; st.gaps = old ? A.gaps : B.gaps; st.cross = old ? A.cross.map(c => [c[0], c[1] * (1 - smoother(span(q, 0, .34))), c[2], c[3]]) : [];
    st.figs[0] = carry({ a: smoother(span(q, .42, .62)) }, gait(S, S.user.v));   // somebody comes only when the shadow can stand upright
  } else if (n === 8) {                                      // one shadow becomes two
    st = blend(A, B, { '*': e, cam: [e, smoother(span(q, 0, .8)), e, e, smoother(span(q, .06, .9)), smoother(span(q, .15, .95)), e], line: [e, 1, smoother(span(q, .45, .8))], shadeK: smoother(span(q, .2, 1)) }); st.gaps = B.gaps; st.cross = q > .4 ? B.cross.map(c => [c[0], c[1] * smoother(span(q, .4, .7)), c[2], c[3]]) : []; const g = B.figs[1], f = A.figs[0], k = smoother(span(q, .25, .9));
    st.figs[0] = carry({}, mixPose(gait(S, S.user.v), B.figs[0].pose, smoother(span(q, .1, .6)))); st.figs[1] = { ...g, u: mix(st.figs[0].u, g.u, k), s: mix(st.figs[0].s, g.s, k), scale: st.figs[0].scale, a: smoother(span(q, .22, .4)), pose: mixPose(st.figs[0].pose, g.pose, k) };
  }
  return st;
}
function render(S, st) {
  apply(st, env); st.figs.forEach((f, i) => { if (f && !f.caps) f.caps = bones(f.pose); figure(i, f); });
}
/* ===== small things to hold: a lane with a lime mark on it ===== */
const RAIL = { pick: [0, 1], year: [0, 4], v: [0, 1], pace: [180, 540] }, rails = [];
const mmss = x => { const s = Math.round(x); return Math.floor(s / 60) + '분 ' + String(s % 60).padStart(2, '0') + '초'; };
function wire(S) {
  document.querySelectorAll('.rail').forEach(el => { const k = el.dataset.key, [a, b] = RAIL[k], knob = el.querySelector('i'); const at = () => { const r = el.getBoundingClientRect(); return clamp((S.x - r.left / S.scale - 14 + (S.ox || 0)) / (r.width / S.scale - 28)); };
    let hold = false; const mv = e => { if (!hold) return; const r = el.getBoundingClientRect(), u = clamp((e.clientX - r.left) / r.width); const x = a + (b - a) * u; S.user[k] = k === 'pace' ? Math.round(x / 5) * 5 : x; S.touch(); }; el.addEventListener('pointerdown', e => { hold = true; try { el.setPointerCapture(e.pointerId); } catch { } mv(e); }); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', () => { if (hold && k === 'pace') { S.user.go = S.time; S.touch(); } hold = false; }); el.addEventListener('pointercancel', () => { hold = false; });
    rails.push(() => { const u = (S.user[k] - a) / (b - a); knob.style.transform = `translateX(${(u * (el.offsetWidth || 1)).toFixed(1)}px)`; }); });
  window.addEventListener('pointermove', () => { S.touched = true; }, { passive: true, once: true });
  let dy0 = null; window.addEventListener('pointerdown', () => { dy0 = [S.y, S.user.ex]; }); window.addEventListener('pointerup', () => { dy0 = null; });
  window.addEventListener('pointermove', () => { if (!S.down || !S.settled) return; if (S.scene === 3 && dy0) { S.user.ex = clamp(dy0[1] + (dy0[0] - S.y) / 320); S.touch(); } if (S.scene === 2) climb(S); }); window.addEventListener('pointerdown', () => { if (S.scene === 2 && S.settled) climb(S); });
}
const pt = new THREE.Vector3(), toPx = (u, s, h = 0) => { pt.copy(groundJS(u, s)); pt.y += h; pt.project(cam); return [(pt.x + 1) * 640, (1 - pt.y) * 360]; };
function climb(S) { let best = 1e9, k = 0; for (let i = 0; i <= 120; i++) { const km = 16 + i / 120 * 26.195, y = toPx(LANE * 2.5, kmS(km))[1]; const d = Math.abs(y - S.y); if (d < best) { best = d; k = km; } } S.user.km = k; S.touch(); }
const put = (sel, v) => { const e = put[sel] || (put[sel] = $(sel)); if (e && e.__v !== v) { e.__v = v; e.textContent = v; } };
function numbers(S) {
  rails.forEach(f => f());
  if (S.scene === 2 || S.from === 2) { const km = S.user.km, [p, l] = paceAt(km), e = put.tag || (put.tag = $('.s2t')); put('.s2t b', mmss(p)); put('.s2t em', `${km.toFixed(1)}km 지점 · ${l}`); }
  if (S.scene === 5 || S.from === 5) { const y = clamp(Math.round(S.user.year), 0, 4); put('.s5n b', RACES[y] + '회'); put('.s5n em', YEARS[y] + '년, 참가자 ' + RUNNERS[y].toLocaleString('en-US') + '명'); }
  if (S.scene === 4 || S.from === 4) { const k = S.user.pick > .6; put('.s4b', k ? '점 200개 = 2만 명. 보통 뽑히는 사람은 이보다 적다' : '점 하나가 100명, 13,385개가 흐른다'); }
  if (S.scene === 8 || S.from === 8) { const v = S.user.v; put('.s8v', v > .72 ? '달린다' : v > .1 ? (v > .5 ? '늦춘다' : '걷는다') : '멈췄다. 바람도 잔다'); }
  if (S.scene === 9 || S.from === 9) { const p = S.user.pace, k = 7170 / p, m = Math.round(p * 42.195 / 60); put('.s9k', k.toFixed(1) + 'km'); put('.s9p', mmss(p)); put('.s9t', `이 속도로 끝까지 가면 ${Math.floor(m / 60)}시간 ${m % 60}분 (우리 계산)`); }
}

createStage({
  slug: '35-running', total: 9, intro: 6.1, enter: { 2: 2.2, 3: 2.5, 4: 2.8, 5: 2.5, 6: 2.8, 7: 2.7, 8: 2.4, 9: 2.4, default: 1.6 }, user: { km: 37.5, ex: 1, pick: 0, year: 4, v: .85, pace: 360, go: 0 },
  reset(S) { if (S.scene === 9) S.user.go = S.time - Math.min(S.t, S.dur) + S.dur; else if (S.from === 9 && S.still) S.user.go = S.time; },
  init(S) {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, stencil: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(36, 1280 / 720, .02, 900);
    makeTextures(gl); floor = makeFloor(); sky = makeSky(); scene.add(sky, floor); shadows = new Shadows(gl, 2); U.tFig.value = shadows.rt.texture;
    // the page of slide K on a Mac plays only the turn K-1 > K and scene K: only the things of these two are made there. The other pages play everything; what page 1 does not show is compiled when it is first drawn ahead
    const later = new Set(), on = (pages, make) => { if (S.page && !pages.includes(S.page)) return NONE; const n = scene.children.length, o = make(); if (o && o.isObject3D && !o.parent) scene.add(o); if (!S.page && !pages.includes(1)) scene.children.slice(n).forEach(c => later.add(c)); return o; };
    big = on([1, 2], () => paint(scene, '1:59:30', { h: 10.2, s: FIN - 24.2, u: -.25, wear: .72, rot: 90, x: 0, stretch: .8, sdf: { px: 300, range: 30, pad: 34 } }));
    big.set({ stretch: 23.2 / big.width * big.stretch });
    on([1], () => [1, 2, 3, 1, 2, 3].forEach((n, i) => laneNo.push(paint(scene, String(n), { h: 4.6, s: START + 9 + i * 7.5, u: LANE * ((i % 3) - 1.5), rot: 0, stretch: .42, sdf: { px: 300, range: 30, pad: 34 } }))));
    dust = on([1, 4], makeDust); tape = on([1, 2], () => makeTape(FIN)); Object.assign(env, { cam, floor, sky }); on([2, 3], build2); on([5, 6], build5); on([9], build9);
    shoe = on([3, 4], makeShoe); shoeShadow = on([3, 4], () => objShadow(gl)); sixty = on([3, 4], () => paint(scene, '65초', { h: 13.5, s: B3 + 26.2, u: -4.6, x: .5, stretch: .6, wear: .6, sdf: { px: 300, range: 30, pad: 34 } }));
    crowd = on([4, 5], () => makeCrowd(gl, CR.sun, CR, bibSpots)); bibs = on([5, 6], makeBibs); wind = on([8, 9], () => makeWind()); wire(S); prep();
    // nothing is made for the first time while something moves: every shader is compiled and every picture sent to the card here; what the engine's own warm-up may miss (dust, tape, shoe) is drawn once on one pixel
    const was = [], now = scene.children.filter(o => !later.has(o)); now.forEach(c => c.traverse(o => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; const u = o.material && o.material.uniforms; if (u) for (const k in u) if (u[k].value && u[k].value.isTexture && !u[k].value.isRenderTargetTexture) gl.initTexture(u[k].value); }));
    now.forEach(o => gl.compile(o, cam, scene)); scene.children.forEach(o => { if (later.has(o)) was.push([o, o.visible, o.frustumCulled]); o.visible = o === dust || o === tape || (o === shoe && !later.has(o)); }); gl.setViewport(0, 0, 1, 1); gl.render(scene, cam); was.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
    slash = $('#slash'); show = sceneBlocks($('#stage'));
  },
  resize(S) { if (gl) { dust.material.uniforms.uPx.value = 900 * S.res; gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); } },
  draw(S) {
    show(S); U.uTime.value = S.time;
    const far = S.from && Math.abs(S.scene - S.from) > 1 && !S.settled, lo = Math.min(S.scene, S.from || S.scene); let n = S.scene, q = 0;
    if (far) n = S.p < .5 ? S.from : S.scene; else if (S.from && !S.settled) { n = lo; q = S.dir > 0 ? S.p : 1 - S.p; if (q >= 1) { n = lo + 1; q = 0; } }
    const st = S.intro ? page1(S, S.t) : q > 0 ? turn(S, n, q) : PAGE[n](S); st.lane ??= LANE;
    render(S, st); props1(S, st, S.intro ? S.t : 99, n === 1 && q < .75 ? 1 : 0); props(S, st, n, q);
    const cut = far ? clamp(1 - Math.abs(S.p - .5) * 3.2) : 0; slash.style.transform = cut > 0 ? `translateX(${((S.p < .5 ? cut - 1 : 1 - cut) * 1900).toFixed(0)}px) skewX(-24deg)` : ''; slash.style.visibility = cut > 0 ? 'visible' : 'hidden';
    for (let k = 1; k <= N; k++) { const inn = k === S.scene, dur = S.dur || 1; say(k, inn ? (S.intro ? S.t - 4.55 : S.settled ? 99 : k === 6 ? (S.t - (S.dir > 0 ? .61 : .45) * dur) * 1.25 : S.t - (dur - 1.35)) : -1, 0, !inn && k === S.from ? S.t / (dur * .36) : -1); }
    numbers(S);
    sky.material.uniforms.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    gl.setRenderTarget(null); gl.clear(); gl.render(scene, cam);
  }
});
