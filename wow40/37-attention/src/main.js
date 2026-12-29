import { createStage, sceneBlocks, split, clamp, mix, span, smooth, smoother, easeOut, easeIn, expoOut, spring, hash } from './stage.js';
import { createWorld } from './world.js';
import { LIME, CORAL, SKY } from './art.js';
import { EYE, MEET, FLOW } from './forms.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], PI = Math.PI, TOTAL = 9;
let world, U, show, units = [], anchors = [], drag = null, lastY = 0;

/* ---------- the opening: speeds, summed once ---------- */
const STOP = 3.8, INTRO = 6.9, DT = 1 / 240, Zt = [], At = [];
const speedZ = t => t < 1 ? 0 : t < 1.5 ? -30 * smooth((t - 1) / .5) : t < 1.95 ? -30 : t < 2.75 ? mix(-30, 44, smoother((t - 1.95) / .8)) : t < 3.5 ? mix(44, 52, smooth((t - 2.75) / .75)) : t < 3.72 ? 52 : t < STOP ? 52 * (1 - smooth((t - 3.72) / (STOP - 3.72))) : 0;
const speedA = t => t < .95 ? 0 : t < 1.7 ? 1.1 * smooth((t - .95) / .75) : t < 3.4 ? mix(1.1, 3.1, smooth((t - 1.7) / 1.7)) : t < 3.72 ? 3.1 : t < STOP ? 3.1 * (1 - smooth((t - 3.72) / (STOP - 3.72))) : 0;
{ let z = 0, a = 0; for (let t = 0; t <= STOP + DT; t += DT) { Zt.push(z); At.push(a); z += speedZ(t) * DT; a += speedA(t) * DT; } const ez = Zt[Zt.length - 1], ea = At[At.length - 1]; for (let i = 0; i < Zt.length; i++) { Zt[i] -= ez; At[i] -= ea; } }
const look = (T, t) => { if (t >= STOP) return 0; const f = Math.max(0, t) / DT, i = Math.min(T.length - 2, Math.floor(f)); return mix(T[i], T[i + 1], f - i); };
/** the thumb: how many pieces have gone by */
const flick = t => { let c = 0; c += easeOut(span(t, .66, .9), 3); c += easeOut(span(t, 1.0, 1.2), 3); if (t > 1.24) c += 17 * Math.pow(t - 1.24, 1.55); return c; };
const feedD = t => .47 * Math.exp(4.35 * smooth(span(t, .92, 2.2)) + .04 * span(t, .6, .92));
const SHOUT = [['헐', LIME, 1.56, .34, .34, 1.0, -.16], ['하나만 더', CORAL, 2.0, .66, .7, .74, .08], ['이거 봐', SKY, 2.44, .3, .68, .8, -.1], ['진짜?', CORAL, 2.88, .68, .36, 1.0, -.08], ['또', SKY, 3.26, .36, .62, 1.35, .14]]; // one word at a time
/* the blink: shut in .12 s, held, open again in .36 s. In the opening it wipes the grey pieces away; at 47 seconds it comes back */
const SHUT = 5.06, lidAt = u => u <= 0 || u >= .62 ? 0 : u < .12 ? easeIn(u / .12, 1.8) : u < .24 ? 1 : 1 - smooth(easeOut((u - .24) / .38, 1.6));

/* ---------- where the camera stands ---------- */
const front = fov => ({ fov, dist: 3.6 / Math.tan(fov * PI / 360), pitch: 0, yaw: 0, tx: 0, ty: 0, roll: 0, push: 0 });
const CAM = [null, front(60), front(34), { ...front(40), pitch: -.16, ty: .1 }, front(52), { fov: 46, dist: 12.3, pitch: 1.0, yaw: 0, tx: 0, ty: 2.35, roll: 0, push: 0 }, front(30), { ...front(40), yaw: -.1, tx: .06 }, { ...front(30), near: .988 }, front(30)];
const SUN = [9.5, -2.2]; // page 5: the light stands low, a standing minute throws its colour far across the day
const DUR = { 2: 1.5, 3: 1.75, 4: 1.7, 5: 2.1, 6: 2.1, 7: 2.4, 8: 2.4, 9: 2.8, '2>1': 1.4, default: 2 };
/* text of a scene: from when to when (share of the page turn) it leaves and arrives, and how */
const TXT = [null,
  { out: [0, .17], in: [.7, 1], fx: 'flip' }, { out: [.0, .3], in: [.66, 1], fx: 'flipx', wave: 1 }, { out: [.02, .4], in: [.5, 1], fx: 'drop' }, { out: [0, .3], in: [.56, 1], ln: .7, fx: 'turn' }, { out: [0, .28], in: [.62, 1], fx: 'rise' },
  { out: [0, .28], in: [.6, 1], fx: 'print' }, { out: [0, .26], in: [.62, 1], fx: 'door' }, { out: [.0, .34], in: [.78, 1], fx: 'float' }, { out: [0, .3], in: [.72, 1], fx: 'still' }];
const FX = {
  flip: (u, i) => [`perspective(700px) rotateX(${((1 - backOut(u)) * -96).toFixed(1)}deg)`, u > .01 ? 1 : 0],
  flipx: (u, i) => [`perspective(800px) rotateY(${((1 - smooth(u)) * 92).toFixed(1)}deg)`, u > .01 ? 1 : 0],
  drop: (u, i) => { const b = u < .62 ? Math.pow(u / .62, 2) : 1 - .09 * Math.sin((u - .62) / .38 * PI); return [`translateY(${((b - 1) * 420).toFixed(1)}px) rotate(${((1 - b) * (i % 2 ? 24 : -18)).toFixed(1)}deg)`, clamp(u * 8)]; },
  turn: (u, i) => [`perspective(900px) rotateY(${((1 - spring(u, 1.1, 5)) * 180).toFixed(1)}deg)`, u > .2 ? 1 : 0],
  rise: (u, i) => [`perspective(600px) translateY(${((1 - easeOut(u)) * 40).toFixed(1)}px) rotateX(${((1 - easeOut(u)) * 88).toFixed(1)}deg)`, clamp(u * 3)],
  print: (u, i) => [`scale(${u < .5 ? 1.35 - .7 * u : 1})`, u > .32 ? 1 : 0],
  door: (u, i) => [`perspective(700px) rotateY(${((1 - easeOut(u)) * -100).toFixed(1)}deg)`, u > .02 ? 1 : 0],
  float: (u, i) => [`translateY(${((1 - easeOut(u, 2)) * 46).toFixed(1)}px)`, smooth(u)],
  still: (u, i) => ['none', smooth(u)]
};
const backOut = u => { u = clamp(u) - 1; return u * u * (2.7 * u + 1.7) + 1; };
const F1 = n => n.toLocaleString('ko-KR');
const RESULT = ['그냥 긴 고양이였다', '그냥 달걀이었다', '그냥 바나나였다', '그냥 양말이었다', '그냥 오리였다', '그냥 푸딩이었다', '그냥 토스트였다'], RART = [2, 4, 6, 14, 21, 18, 10];

/* a switch in S.user: k (0/1) and k + 'At' (when it was thrown). 0..1, a function of the clock */
const lever = (S, k, d) => { const a = S.user[k + 'At']; const u = a == null ? 1 : clamp((S.time - a) / d); return S.user[k] ? u : 1 - u; };
const secs = (S, k) => { const a = S.user[k + 'At']; if (S.user[k]) return a == null ? 1e3 : S.time - a; return a == null ? 0 : Math.max(0, 3.6 - (S.time - a) * 4.5); };
const flipSwitch = (S, k, v) => { if (S.user[k] === v) return; S.user[k] = v; S.user[k + 'At'] = S.time; S.touch(); };

createStage({
  slug: 'attention', total: TOTAL, intro: INTRO, enter: DUR, res: 1.5,
  user: { c0: null, mark: null, pull: 0, floor: 0, floorAt: null, flips: 0, flipAt: null, mins: 200, brain: 0, yaw: 0, w7: 1, w7At: null, w8: 1, w8At: null, off: 0, offAt: null },
  async init(S) {
    world = await createWorld($('#gl'), SHOUT, S.page); U = world.U; show = sceneBlocks($('#stage'));
    for (let n = 1; n <= TOTAL; n++) { const s = $('#s' + n), list = []; s.querySelectorAll('.ch').forEach(el => split(el).forEach(c => list.push({ el: c, ch: true, x: 0 }))); const L = [...s.querySelectorAll('.ln')]; const chars = list.length; L.forEach(el => list.push({ el, ch: false })); if (n === 1) { list.push({ el: $('#ask'), ch: false, fade: true }); } units[n] = { list, chars, lines: list.length - chars }; }
    /* the one dot: the full stop of every title */
    const k = 1 / (S.scale || 1), st = $('#stage').getBoundingClientRect(); for (let n = 2; n < 9; n++) { const r = $('#s' + n + ' .dot').getBoundingClientRect(); anchors[n] = [((r.left + r.right) / 2 - st.left) * k, ((r.top + r.bottom) / 2 - st.top) * k, r.width / 2 * k]; } anchors[1] = [640, 344, 104]; units[2].list.forEach(x => { x.x = (x.el.getBoundingClientRect().left - st.left) * k / 1280; }); anchors[9] = [640, 268, 26];
    /* hands */
    const stage = $('#stage'); const x = () => S.x;
    $('#t5').addEventListener('pointerdown', () => { drag = 't5'; }); $('#t6').addEventListener('pointerdown', () => { drag = 't6'; });
    stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; if (S.user.off) { flipSwitch(S, 'off', 0); return; }
      if (S.scene === 1 && S.settled) { S.user.mark = S.user.mark == null ? count(S) : null; if (S.user.mark == null) S.user.c0 = S.time; S.touch(); }
      else if (S.scene === 3 && !drag) { drag = 'pull'; lastY = null; } else if (S.scene === 6 && !drag) { drag = 'yaw'; lastY = null; }
      else if (S.scene === 4 && S.settled) { if (S.user.flipAt == null || S.time - S.user.flipAt > 1.9) { S.user.flips++; S.user.flipAt = S.time; S.touch(); } } });
    window.addEventListener('pointerup', () => { drag = null; }); window.addEventListener('pointercancel', () => { drag = null; });
    $('#floor').addEventListener('click', () => flipSwitch(S, 'floor', S.user.floor ? 0 : 1)); $('#off').addEventListener('click', () => flipSwitch(S, 'off', 1));
    $$('#s7 button').forEach(b => b.addEventListener('click', () => flipSwitch(S, 'w7', +b.dataset.w))); $$('#s8 button').forEach(b => b.addEventListener('click', () => flipSwitch(S, 'w8', +b.dataset.w)));
  },
  resize(S) { if (world) world.resize(1280, 720, S.res); },
  draw
});
const AGE = .6; // the watch when the opening has landed
const count = S => clamp(Math.floor(S.time - (S.user.c0 ?? S.time - AGE)), 0, 47);
function hands(S) {
  if (S.still || !drag) return;
  if (drag === 't5') { S.user.mins = Math.round(clamp((S.x - 642) / 560) * 1440); if (Math.abs(S.user.mins - 200) < 12) S.user.mins = 200; }
  else if (drag === 't6') S.user.brain = clamp((S.x - 480) / 320);
  else if (drag === 'pull') { if (lastY != null && !S.user.floor) S.user.pull += Math.max(0, S.y - lastY); lastY = S.y; }
  else if (drag === 'yaw') { if (lastY != null) S.user.yaw += (S.x - lastY) * .008; lastY = S.x; }
}
const setT = (el, v) => { if (el.__t !== v) { el.__t = v; el.textContent = v; } };
const css = (el, t, o) => { if (el.__tr !== t) { el.__tr = t; el.style.transform = t; } o = o.toFixed(3); if (el.__o !== o) { el.__o = o; el.style.opacity = o; } };

function draw(S) {
  hands(S); show(S);
  const it = S.intro, t = S.t, lo = S.from ? Math.min(S.from, S.scene) : S.scene, hi = S.from ? Math.max(S.from, S.scene) : S.scene, q = S.from && !S.settled ? (S.dir > 0 ? S.p : 1 - S.p) : S.scene === hi && S.from ? 1 : S.from ? 0 : 0;
  const moving = !!S.from && !S.settled, A = moving ? lo : S.scene, B = moving ? hi : S.scene, key = !moving ? 0 : hi - lo === 1 ? lo : 9, e = smoother(q);
  const pres = n => n === A && n === B ? 1 : n === A ? 1 - e : n === B ? e : 0, uu = S.user;
  /* the clock of page 1 */
  if (it) uu.c0 = S.time - t + INTRO - AGE; else if (S.scene === 1 && S.from && (S.still || !S.settled)) { uu.c0 = S.time - t + S.dur - AGE; uu.mark = null; } else if (uu.c0 == null || (S.still && S.scene === 1 && !S.from)) uu.c0 = S.time - (uu.age ?? AGE); else if (uu.c0 > S.time + 1) uu.c0 = S.time; // the clock was set back
  const ring = !it && uu.mark == null && (A === 1 || B === 1) ? S.time - uu.c0 - 47 : -1, C = it ? lidAt(t - SHUT) : lidAt(ring); U.uLid.value.set(C, it && t > SHUT + .12 ? 1 : 0);

  /* ---------- camera ---------- */
  const a = CAM[A], b = CAM[B], c = {}; for (const k in a) c[k] = mix(a[k], b[k], e); if (moving && A !== B) { const f = v => Math.tan(v * PI / 360); c.fov = Math.atan(mix(f(a.fov), f(b.fov), e)) * 360 / PI; if (!a.pitch && !b.pitch) c.dist = 3.6 / f(c.fov); }
  const live = pres(7) + pres(6) + pres(5) + pres(3); c.yaw += S.px * .05 * live; c.pitch += -S.py * .035 * live;
  if (key === 7) { const w = Math.sin(PI * smooth(span(q, .1, .95))); c.push = 2.6 * w; c.tx = mix(c.tx, 2.5, w); }
  if (key === 3) c.roll = .1 * Math.sin(PI * e); if (key === 1) c.roll = -.12 * Math.sin(PI * e); { const n = mix(a.near ?? 1, b.near ?? 1, e); c.dist *= n; }
  if (it) { const f = span(t, 1, 3.7), sh = smooth(span(t, 1.4, 3.5)) * (t < STOP ? 1 : 0), j = t >= STOP ? Math.exp(-(t - STOP) * 9) * Math.sin((t - STOP) * 46) : 0; c.fov = 60 + 34 * smooth(f) * (1 - smooth(span(t, 3.62, 3.95))); const D = c.dist; c.roll = -.5 * Math.sin(smooth(span(t, 1, 3.8)) * PI) + .03 * j; c.tx = .06 * sh * Math.sin(t * 31) + .08 * j; c.ty = .06 * sh * Math.cos(t * 27) - .16 * j; c.dist = D; }
  world.camera(c);

  /* ---------- pieces ---------- */
  U.uA.value = A; U.uB.value = B; U.uKey.value = key; U.uQ.value = q; U.uTime.value = S.time; U.uT.value = t; U.uPtr.value.set(S.px, S.py);
  const storm = it && t < INTRO ? 1 : 0; U.uStorm.value.set(storm, storm ? look(Zt, t) : 0, storm ? look(At, t) : 0, storm ? 1 - smooth(span(t, 3.2, STOP)) : 0); U.uSpeed.value = storm ? speedZ(t) : 0;
  const pullS = uu.pull / 1500, u3 = U.uU3.value, u4 = U.uU4.value, u5 = U.uU5.value;
  u3.set(S.time * .05 + pullS, pullS * 9, S.scene === 3 || S.from === 3 ? secs(S, 'floor') : 0, 1);
  if (storm) { U.uFeed.value = 1 - smoother(span(t, 1.75, 2.35)); U.uHero.value = flick(t); u3.w = 1; u4.w = feedD(t); u5.w = t < 3.3 ? 0 : easeIn(span(t, 3.3, STOP), 1.6); } else { U.uFeed.value = 0; u5.w = 1; }
  // the piece on the point of turning
  const ft = uu.flipAt == null ? 1e3 : S.time - uu.flipAt, idle = .86 + .05 * Math.sin(S.time * 1.7) + .02 * Math.sin(S.time * 4.1), edge = 1.053, n = uu.flips;
  let ang = idle, sat = 1, lay = RART[n % 7], hot = 1; if (n > 0 && ft < 2.6) { const r = spring(span(ft, 0, .8), 1, 5), back = smoother(span(ft, 1.9, 2.6)); ang = ft < 1.9 ? mix(.86, -.42, r) : back < .5 ? mix(-.42, edge, back * 2) : mix(edge, idle, back * 2 - 1); lay = RART[(ft >= 1.9 && back > .5 ? n : n - 1) % 7]; hot = 1 - smooth(span(ft, .12, .5)) + smooth(span(ft, 2.1, 2.6)); sat = hot; }
  u4.x = ang; u4.y = lay; u4.z = clamp(sat); const p4 = pres(4);
  U.uGlow.value.set(3.95, 0, 0, clamp(hot * (key === 4 ? 1 - smooth(span(q, 0, .4)) : key === 3 ? smooth(span(q, .55, 1)) : p4)));
  u5.x = uu.mins; u5.y = 0; const uyaw = uu.yaw + S.time * .1; U.uU6.value.set(key === 5 || key === 6 || pres(6) ? uyaw : 0, smooth(uu.brain), -.0 + .16, 0);
  const w7 = lever(S, 'w7', 1.3), w8 = lever(S, 'w8', 1.5); U.uU7.value.set(w7, 0, 0, 0); U.uU8.value.set(w8, 0, 0, 0);
  const L = [.82, .55]; U.uLook.value.set(it ? mix(mix(0, -.55, smooth(span(t, .12, .2))) + .55 * smooth(span(t, .44, .5)), 0, 0) : S.px * .6, 0);
  U.uBlink.value = it ? Math.max(smooth(span(t, .14, .22)) * (1 - smooth(span(t, .5, .6))), Math.sin(PI * span(t, 4.28, 4.46))) : 0;
  U.uFog.value = storm ? 1 - smooth(span(t, 4.1, 4.9)) : 0; U.uOpen.value = storm ? span(t, 4.05, 5.0) : 0;
  U.uShK.value = storm ? mix(.22, .55, smooth(span(t, 3.6, 5))) : .75 - .2 * pres(1); U.uSh.value = (storm ? smooth(span(t, 4.5, 5.2)) : 1) * (1 - .2 * (it ? 1 : pres(1)) - .8 * pres(8));
  U.uShade.value = pres(6) + pres(3) * .25; U.uSkyK.value = pres(8); U.uBounce.value = mix(.35, 1.15, pres(2) + pres(8) * .3) + .8 * pres(5); U.uWave.value = .6; { const k = pres(5); U.uSL.value.set(mix(.34, SUN[0], k), mix(-.5, SUN[1], k)); U.uDay.value = k; } U.uDeep.value = 0; U.uCrease.value = pres(6) * smooth(uu.brain); U.uSoft.value = storm ? 1 : pres(1);
  const last = world.F.last; const st = { count: storm ? last[0] : C > 0 ? last[0] : Math.max(last[A], last[B]), cup: { k: key === 2 ? smooth(span(q, .3, .7)) : key === 3 ? 1 - smooth(span(q, .1, .5)) : pres(3), y: key === 2 ? (1 - easeOut(span(q, .25, .8))) * -6 : key === 3 ? -9 * easeIn(span(q, .02, .55), 2) : 0 }, door: { k: key === 6 ? smooth(span(q, .42, .72)) : key === 7 ? 1 - smooth(span(q, .5, .66)) : pres(7), open: key === 7 ? smoother(span(q, 0, .5)) * 1.75 : 0 }, floor: S.scene === 3 || S.from === 3 ? clamp(secs(S, 'floor') / .35) : 0 };
  shouts(it, t); world.render(st);

  /* ---------- words ---------- */
  for (let n = 1; n <= TOTAL; n++) if (n === S.scene || (n === S.from && !S.settled)) {
    const T = TXT[n], X = units[n], out = moving && n === lo, inn = moving && n === hi; X.list.forEach((x, i) => {
      let u = 1; const k = x.ch ? (n === 3 && inn ? (i + 3) % X.chars : i) / Math.max(1, X.chars) : (i - X.chars) / Math.max(1, X.lines);
      if (it) u = x.ch ? span(t, 5.54 + k * .38, 5.98 + k * .38) : span(t, 6.05, 6.45); else if (out) { const [p0, p1] = T.out, w = (p1 - p0) * .55; u = 1 - span(q, p0 + k * (p1 - p0 - w), p0 + k * (p1 - p0 - w) + w); } else if (inn && T.wave && x.ch) { u = span(q, .64 + .27 * x.x, .73 + .27 * x.x); } else if (inn) { const [pa, p1] = T.in, p0 = x.ch ? pa : T.ln ?? pa, w = (p1 - p0) * (x.ch ? .5 : .45); const o = x.ch ? p0 + k * (p1 - p0 - w) * .8 : p0 + .1 * (p1 - p0) + k * (p1 - p0 - w - .1 * (p1 - p0)); u = span(q, o, o + w); }
      if (x.ch) { const [tr, o] = u >= 1 ? ['none', 1] : u <= 0 ? ['none', 0] : FX[T.fx](u, i); css(x.el, tr, o); } else { const v = smooth(u); css(x.el, u >= 1 ? 'none' : `translateY(${((1 - v) * (out ? -14 : 14)).toFixed(1)}px)`, x.fade ? v : v); }
    });
  }

  /* ---------- the dot ---------- */
  { const p = anchors[A], r = anchors[B], m = smoother(moving ? span(q, .06, .94) : 0); let x = mix(p[0], r[0], m), y = mix(p[1], r[1], m) - Math.sin(PI * m) * (moving ? 70 : 0), R = Math.exp(mix(Math.log(p[2]), Math.log(r[2]), m)), o = 1, sq = 1;
    const free = pres(1) + pres(9); x += S.px * 9 * free; y += S.py * 6 * free;
    if (pres(9) > .99) { const bl = S.time % 7.3; sq = 1 - .9 * Math.sin(PI * span(bl, .3, .48)); }
    if (it) { R = t < 4.62 ? 0 : mix(31.7, 104, spring(span(t, 4.88, 5.5), 1.2, 6)); o = t < 4.62 ? 0 : 1; }
    const off = lever(S, 'off', 1.5) * (S.scene === 9 ? 1 : 0), go = easeIn(off, 2.4); if (off > 0) { R = mix(R, 980, go); sq = 1; }
    css($('#dot'), `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(R / 120).toFixed(4)},${(R / 120 * sq).toFixed(4)})`, o);
    const sec = $('#sec'), s1 = it ? smooth(span(t, 5.18, 5.24)) : A === 1 && B === 1 ? 1 : A === 1 ? 1 - span(q, 0, .2) : 0; css(sec, 'none', s1); setT(sec, String(uu.mark != null ? uu.mark : count(S)));
    css($('#black'), 'none', smooth(span(off, .8, 1))); const at = uu.offAt == null ? 1e3 : S.time - uu.offAt; css($('#wake'), 'none', S.scene === 9 && uu.off ? smooth(span(at, 1.6, 2.1)) * (1 - smooth(span(at, 4.6, 5.6))) : 0); $('#black').style.pointerEvents = off > .5 ? 'auto' : 'none';
  }

  /* ---------- page 1: my seconds on top of 150, 75 and 47 ---------- */
  if (S.scene === 1 || lo === 1) { const cnt = count(S), done = uu.mark != null || ring > .2, v = done ? (moving ? 1 - span(q, 0, .2) : it ? 0 : 1) : 0, me = uu.mark ?? cnt; css($('#scale'), 'none', v); if (done) css($('#ask'), 'none', 0); if (done) { css($('#scale .me'), `scaleX(${(me / 150).toFixed(4)})`, 1); setT($('#s1 .say'), uu.mark != null ? `나는 ${me}초. 화면을 바꾸는 간격일 뿐, 뇌의 한계는 아니다.` : '47초가 지났다. 2016~2020년에 잰,\n한 화면에 머무는 평균 시간이다.'); } }
  if (S.scene === 3 || S.from === 3) { const f = secs(S, 'floor'), on = clamp(f / .6), nP = Math.floor(uu.pull / 1500 * FLOW); const bodies = $$('#s3 .body'); const base = +(bodies[0].__o ?? 1); const v2 = uu.floor ? smooth(on) : 0; bodies[0].style.opacity = base * (1 - v2) * (nP > 100 && !uu.floor ? 0 : 1); bodies[1].style.opacity = uu.floor || nP > 100 ? base * (uu.floor ? v2 : 1) : 0;
    setT(bodies[1], uu.floor ? '바닥이 생기자, 가득 찬 것이 보인다. 그제야 그만 부을 수 있다.' : `당신은 조각 ${F1(nP)}장을 더 끌어내렸다. 잔은 아직 비어 있다.`); setT($('#floor'), uu.floor ? '바닥 빼기' : '바닥 놓기'); setT($('#s3 .hint'), uu.floor ? '바닥을 빼면 다시 쏟아집니다.' : '화면을 아래로 끌면 더 쏟아집니다.'); }
  if (S.scene === 4 || S.from === 4) { const k = Math.min(n, 99); setT($('#s4 .say4'), n === 0 ? '색이 가장 진한 때는, 뒤집히기 직전이다.' : ft < 2.1 ? `${RESULT[(n - 1) % 7]}.` : k >= 5 ? `${k}번 모두 별것 아니었다. 그런데 다음 장이 궁금하다.` : `${k}번 뒤집었다. 다음은, 혹시.`); }
  if (S.scene === 5 || S.from === 5) { const m = uu.mins, h = (m === 200 ? 200.6 : m) * 365 / 60; setT($('#s5 .n5'), m === 200 ? '200.6분' : `${F1(m)}분`); setT($('#s5 .y5'), `약 ${F1(m === 200 ? 1220 : Math.round(h))}시간, ${F1(Math.round(h / 24))}일`); $('#t5 u').style.transform = `translateX(${(m / 1440 * 560).toFixed(1)}px)`; }
  if (S.scene === 6 || S.from === 6) $('#t6 u').style.transform = `translateX(${(uu.brain * 320).toFixed(1)}px)`;
  if (S.scene === 7 || S.from === 7) { const k = uu.w7; setT($('#s7 .dl.a span'), k ? '52.4% → 42.1%' : '52.4%'); setT($('#s7 .dl.b span'), k ? '85.9% → 81.5%' : '85.9%'); $$('#s7 button').forEach(b => b.classList.toggle('on', +b.dataset.w === k)); }
  if (S.scene === 8 || S.from === 8) $$('#s8 button').forEach(b => b.classList.toggle('on', +b.dataset.w === uu.w8));

  /* ---------- the lids pass over the words and the dot ---------- */
  { const w = (1 - smooth(C * 2.4)).toFixed(3), el = $('#s1'); if (el.__c !== w) { el.__c = w; el.style.opacity = w; }
    const y1 = 360 - (EYE.y + mix(EYE.up, -MEET * EYE.lo, C)) * 100, y2 = 360 - (EYE.y + mix(-EYE.lo, -MEET * EYE.lo, C)) * 100, cut = C > 0 ? `inset(${(clamp((y1 - 240) / 208) * 100).toFixed(1)}% 0 ${(clamp((448 - y2) / 208) * 100).toFixed(1)}% 0)` : 'none'; const d = $('#dot'); if (d.__cut !== cut) { d.__cut = cut; d.style.clipPath = cut; } }
}
/** one word at a time: it lands, trembles, and flies past the lens */
function shouts(it, t) {
  world.shout.forEach((m, i) => { const [, , at, fx, fy, k, r] = SHOUT[i], d = t - at, on = it && d > 0 && d < .42; m.visible = on; if (!on) return; const p = backOut(span(d, 0, .13)), z = d < .24 ? 1 + d * .5 : 1.12 * Math.exp((d - .24) * 8), s = k * p * z * .72, X = mix(640, fx * 1280, .55 + z * .45), Y = mix(360, fy * 720, .55 + z * .45), a = r + (d < .24 ? .02 * Math.sin(d * 60) : 0); m.material.uniforms.uAt.value.set(X, Y, m.w * s, m.h * s * (d < .07 ? .6 : 1)); m.material.uniforms.uRot.value.set(Math.cos(a), Math.sin(a), d < .39 ? 1 : 0, 0); });
}
