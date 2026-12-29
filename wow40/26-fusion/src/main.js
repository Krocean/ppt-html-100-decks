import { createStage, sceneBlocks, split, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, backOut, hash } from './stage.js';
import * as W from './world.js';
import * as X from './more.js';
import * as D from './director.js';
import * as P from './scenes.js';
const { THREE, U, V3, V4, R0, TAU } = W, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let R, cam, scene, show, O = {}, blocks = []; const C = { pos: new V3(), tgt: new V3(), roll: 0, fov: 40 };

/* ---------- things painted on the wall ---------- */
function paint(main, unit, sub, o = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.lineWidth = 9;
  const y = sub ? 330 : 440, big = sub ? 350 : 470; g.font = `${big}px Title`; const w1 = g.measureText(main).width; g.font = `${big * .52}px Title`; const w2 = unit ? g.measureText(unit).width + 14 : 0, k = Math.min(1, 980 / (w1 + w2)), x0 = 512 - (w1 + w2) * k / 2;
  g.save(); g.translate(x0, y); g.scale(k, 1); g.textAlign = 'left'; g.font = `${big}px Title`; o.line ? g.strokeText(main, 0, 0) : g.fillText(main, 0, 0); g.font = `${big * .52}px Title`; if (unit) g.fillText(unit, w1 + 14, 0); g.restore();
  if (sub) { g.font = '84px Text'; g.fillText(sub, 512, 452); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
const unwrap = (n, h) => h < n - 30 ? h + 60 : h > n + 30 ? h - 60 : h;
const WALLS = ['n20', 'n30', 'n48', 'w20', 'w30', 'w48', 'w300', 'ruler'];
function base() { // everything off, everything back to its own place
  for (const k of ['dial', 'wall', 'thread', 'plasma', 'needles', 'tube', 'line', ...WALLS]) O[k].mesh.visible = false; for (const k of ['hall', 'digits', 'sun', 'exit']) O[k].grp.visible = false; O.coils.visible = O.hoops.visible = O.magnet.visible = false; for (const m of O.mini) { m.mesh.visible = false; m.mesh.rotation.set(0, 0, 0); }
  U.uRing.value.set(0, 0, 0, R0); U.uRingI.value = 0; U.uKey.value = .5; U.uFill.value.set(0, 20, .2); U.uHead.value = 0; U.uFog.value = 0; U.uPls.value = 1; U.uSlip.value = U.uEven.value = 0;
  const p = O.plasma; p.u.uIn.value = 0; p.u.uA.value = 1; p.u.uAmp.value = 1; p.u.uMix.value = 0; p.u.uDead.value.set(0, 0, .3); p.mesh.scale.setScalar(1); p.mesh.rotation.set(0, 0, 0); p.mesh.position.set(0, 0, 0);
  O.wall.u.uBlow.value.set(0, 0, -1, 1); O.wall.u.uClip.value = 99; O.wall.u.uLamp.value = 1; O.wall.u.uHot.value.set(0, 0, 0, 0); O.dial.mesh.scale.setScalar(1); O.dial.mesh.position.y = 4.75; O.hall.fl.position.y = 0; O.hall.fl.visible = O.hall.wa.visible = O.hall.stand.visible = O.hall.gan.visible = O.hall.cat.visible = true; O.coils.material.uniforms.uSpotC.value.set(1, 1, 1, 0);
  O.hoops.near.set(.5, 11); O.needles.u.uSize.value = 1; O.needles.u.uBend.value = 1; O.needles.u.uCatch.value = 1; O.needles.u.uPull.value = 0;
  const v = R.V; v.uRush.value.set(.5, .5, 0); v.uFlash.value = 0; v.uExp.value = 1; v.uVig.value = 1; v.uFlood.value.set(0, 0, 0); v.uQA.value.fill(0);
}
function drawIntro(S, t) {
  D.introCam(t, C); const q = t - D.TB;
  if (q < 1.6) { O.wall.mesh.visible = true; O.wall.u.uBlow.value.set(D.OUTPH, C.b ? C.b.pos.y : 0, q < 0 ? -1 : q - .02, .30); }
  const sl = .85 * D.flight(Math.min(t, D.TB)) / TAU; U.uSlip.value = (sl - Math.round(.85 * D.flight(D.TB) / TAU)) * (1 - smoother(span(q, .1, 3.0))); U.uEven.value = smooth(span(t, .45, 1.1)) * (1 - smooth(span(q, .05, .5)));
  if (q < 0) {
    U.uFog.value = mix(.060, .026, smooth(span(t, 1.0, 1.9))); O.thread.mesh.visible = t < 1.7; O.thread.u.uAmp.value = smooth(span(t, .02, .3)) * (1 - smooth(span(t, 1.2, 1.6))) * mix(.9, 1.6, span(t, .4, 1));
    U.uHead.value = smooth(span(t, .28, .6)) * (1 - .85 * smooth(span(t, 1.1, 1.5)));
    U.uRingI.value = O.thread.u.uAmp.value * (t < 1.7 ? .75 + .25 * Math.sin(t * 31) * Math.sin(t * 17) : 0); O.thread.u.uW.value = mix(.02, .055, smooth(span(t, .5, 1.5))); const ig = span(t, 1.05, 1.75); if (ig > 0) { O.plasma.mesh.visible = true; const ph = D.flight(t); U.uFill.value.set(ph - 1.1, ig < 1 ? .1 + easeIn(ig, 1.6) * 6.0 : 20, 1.0); O.plasma.u.uA.value = mix(1.27, 1, smoother(span(t, 1.1, 2.0))); O.plasma.u.uAmp.value = .6; O.plasma.u.uIn.value = 1; U.uPls.value = smooth(ig * 1.4) * .6; } else { U.uPls.value = 0; U.uFill.value.set(0, .0, .1); }
    R.V.uRush.value.set(.36, .5, .05 * smooth(span(t, .5, 1.2)) + .10 * smooth(span(t, 1.8, 3.0)));
    for (const [k, at] of [['n20', 2.16], ['n30', 2.64], ['n48', 3.20]]) { const n = O[k], d = t - at; n.mesh.visible = d > -.7 && d < .3; n.u.uAt.value.set(D.flight(at) + .62, .80, .1, 6.5); { const close = smooth(span(d, -.24, -.06)); n.u.uAmp.value = mix(.95, .62, close) * (1 - smooth(span(d, -.10, .06))); n.u.uCol.value.set(1, mix(.8, .52, close), mix(.95, .86, close)); } }
  } else {
    U.uKey.value = .95; P.hall(O, 1, mix(.62, 1, smooth(span(q, 0, .9))), 0, 48, 0); U.uPls.value = .6; O.plasma.u.uIn.value = 1 - smooth(span(q, .1, .3)); R.V.uRush.value.set(.5, .5, .16 * (1 - smooth(span(q, .1, 1.2)))); R.V.uFlash.value = .06 * Math.exp(-q * 9) * smooth(q * 30);
    const dg = span(t, 4.30, 5.85); if (dg > 0) { const n = 48 * easeOut(dg, 2.2); O.digits.grp.visible = O.dial.mesh.visible = true; O.digits.set(Math.round(n)); O.digits.u.uAmp.value = O.dial.u.uAmp.value = smooth(dg * 2.5); O.dial.u.uSec.value = n; O.dial.u.uHand.value = mix(n, unwrap(n, S.time % 60), smooth(span(dg, .7, 1))); }
    U.uKey.value -= .60 * smooth(span(q, .08, .26)) * (1 - smooth(span(q, .45, .8))); O.hall.u.uHall.value *= 1 + 2.6 * smooth(span(q, .08, .26)) * (1 - smooth(span(q, .45, .9))); { const near = mix(.40, 1, smooth(span(q, .10, .55))); O.plasma.u.uAmp.value *= near; U.uRingI.value *= near; }
    const stop = smooth(span(t, 5.70, 5.78)) * (1 - smooth(span(t, 6.05, 6.45))); if (stop > 0) { const w = 1 - .55 * stop; O.hall.u.uHall.value *= w; U.uKey.value *= w; U.uRingI.value *= w; O.plasma.u.uAmp.value *= w; O.digits.u.uAmp.value *= 1 + .12 * stop; } // 48: the hall holds its breath
  }
}

/* ---------- the words: they swing in and out along a large circle ---------- */
function prepare() {
  blocks = $$('section[data-scene]').map(sec => [...sec.children].map((el, i) => {
    const big = el.classList.contains('big'), b = { el, i, big }; if (big) { b.ch = split(el); b.at = b.ch.map(c => { let x = 0, y = 0, e = c; while (e && e !== sec) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; }); b.ch.forEach((c, j) => { c.style.transformOrigin = `${(640 - b.at[j][0]).toFixed(1)}px ${(1500 - b.at[j][1]).toFixed(1)}px`; }); } return b;
  }));
}
function words(n, k, out) { // k 0..1 how much is there; out: leaving (to the left) or not yet here (from the right)
  const L = blocks[n - 1]; if (!L) return;
  for (const b of L) { if (b.el.dataset.own) continue; if (b.big) b.ch.forEach((c, j) => { const e = Math.min(j * .022, j / b.ch.length * .28), u = out ? 1 - smoother(span(1 - k, e, .62 + e)) : expoOut(span(k, .06 + e, .72 + e)); put(c, u, `rotate(${((out ? -1 : 1) * (1 - u) * 11).toFixed(3)}deg)`); }); else { const d = Math.min(.45, .16 + b.i * .045), u = out ? 1 - smooth(span(1 - k, 0, .5)) : easeOut(span(k, d, d + .5)); put(b.el, u, `translate(${((out ? -1 : 1) * (1 - u) * 46).toFixed(2)}px,${((1 - u) * (out ? -8 : 10)).toFixed(2)}px)`); } }
}
const put = (el, o, tr) => { o = o < .002 ? 0 : o > .998 ? 1 : o; const s = o.toFixed(3); if (el.__o !== s) { el.style.opacity = s; el.__o = s; } if (o === 1) tr = 'none'; if (el.__t !== tr) { el.style.transform = tr; el.__t = tr; } };
const set = (el, t) => { if (el.__h !== t) { el.innerHTML = t; el.__h = t; } };
/* quiet places: the picture itself grows dark around the words [cx, cy, half w, half h, how much] */
const QUIET = { 1: [[290, 90, 210, 40, .6], [1010, 72, 200, 14, .6], [130, 270, 90, 80, .93]], 2: [], 3: [], 4: [], 5: [[250, 95, 230, 40, .985], [140, 235, 80, 40, .985], [250, 630, 230, 55, .985], [1030, 640, 190, 52, .985]], 6: [[290, 560, 260, 100, .96]], 7: [[300, 90, 230, 34, .5], [1140, 90, 70, 40, .5]], 8: [[210, 175, 140, 120, .88], [1060, 130, 130, 60, .85], [250, 590, 170, 80, .9], [1080, 645, 130, 30, .85]], 9: [[640, 330, 220, 190, .75]] };
function quiet(list) { const v = R.V; let i = 0; for (const [n, k] of list) for (const r of QUIET[n] || []) { if (i > 4 || k < .01) continue; v.uQ.value[i].set(r[0], r[1], r[2], r[3]); v.uQA.value[i] = r[4] * k; i++; } }

function live(S, a, u) { // words that carry a value
  const near = n => (a === n && u < .6) || (a + 1 === n && u > .4), U_ = S.user;
  if (near(1)) { const t = P.run(S); set($('#h1t'), t === null ? '고리를 누르면<br>진짜 48초가 흐릅니다' : t < 48 ? `다음 장으로 넘겨도<br>초는 계속 흐릅니다` : `48초가 지났습니다<br>목표는 300초입니다`); }
  if (near(4)) { const b = a === 3 ? (U_.b ?? 1) * easeInOut(span(u, .50, .95), 2.2) : U_.b ?? 1, ca = P.caught(b), s = O.needles.seeds; let c = 0; if (ca < .9999) for (let i = 0; i < X.NEEDLES; i++) { const w = s[i * 4 + 3], z = s[i * 4 + 2] + (S.time % 600) * (.018 + .022 * w); if (z - Math.floor(z) > .5 && w >= ca) c++; } set($('#leak'), c.toLocaleString('en-US')); }
  if (near(5)) { const s = U_.sec ?? 48; set($('#far'), s < 100 ? '목표 300초는 이 커브 너머에 있다.' : s < 285 ? `<b class="num">${Math.round(s)}초</b> <br>아직 불빛이 닿지 않은 곳.<br>300초까지 ${Math.max(0, Math.round(300 - s))}초 남았다.` : '<b class="num">300초</b><br>여기가 목표다.<br>처음에는 2026년까지였고,<br>2025년 12월 보도에서는<br>2030년대 중반쯤이다.'); }
  if (near(6)) { const q = U_.q ?? .67; set($('#qn'), q < 9.95 ? q.toFixed(2) : '10'); set($('#qt'), q < .7 ? '넣은 열이 1일 때 나온 열.<br>핵융합 장치 JET가 세운 자기장 방식의 기록이다.' : q < .97 ? '선까지 조금 남았다.<br>자기장 방식은 아직 이 선을 넘지 못했다.' : q < 1.06 ? '넣은 만큼 나오는 선.<br>자기장 방식은 아직 이 선을 넘지 못했다.' : q < 9.95 ? '자기장 방식으로는 아직 가지 못한 높이다.<br>지금까지의 기록은 0.67에 있다.' : 'ITER의 설계 목표. 50 MW를 넣어 500 MW.<br>아직 짓는 중이고, 이룬 값이 아니다.'); const y = P.lineY(q); const L = $('#tin'), T = $('#tout'); L.__x = Math.min(P.towerX(q, -1), 905 - 62); T.__x = Math.max(P.towerX(q, 1), 905 + 62); L.__y = P.lineY(q, 0) + 26; T.__y = P.lineY(q, 0) + 26; [L, T].forEach((e, i) => { e.style.left = e.__x.toFixed(1) + 'px'; e.style.top = e.__y.toFixed(1) + 'px'; const dx = P.towerX(q, i ? 1 : -1) - e.__x, g = Math.abs(dx); e.firstChild.style.transform = g < 6 ? 'scaleX(0)' : `rotate(${Math.atan2(-22, dx).toFixed(3)}rad) scaleX(${Math.hypot(dx, 22).toFixed(1)})`; }); }
  if (near(7)) { const y = U_.yr ?? P.NOW; set($('#yn'), String(Math.floor(y))); set($('#yt'), y < 2027 ? '지금까지 한 것' : '약속한 해. 아직 오지 않았다'); $$('.site').forEach((e, i) => { const p = P.SITES[i]; const x = SITEPX[i]; e.style.left = x[0] + 'px'; e.style.top = x[1] + 'px'; }); }
  if (near(8)) { const n = a === 7 ? (u < .62 ? 24 : mix(24, P.exitYears(S), easeInOut(span(u, .62, .98), 3))) : P.exitYears(S), far = n > 16.5, mid = n > 9.4 && n < 23.6; set($('#en'), far ? '2050년대' : '2035년'); set($('#el'), mid ? '2035년과 2050년대 사이' : far ? '고리 하나가 1년, 24년 넘게 남았다' : '고리 하나가 1년, 9년 남았다'); const f = mid ? '.35' : '1'; if ($('#en').__f !== f) $('#en').style.opacity = $('#en').__f = f; $('#ex s').style.visibility = far ? 'hidden' : 'inherit'; }
}
const SITEPX = [[44, 536], [356, 536], [668, 536], [964, 536]];
function clock(S) { const t = P.run(S), c = $('#clock'); const on = t !== null && S.scene > 1; const o = on ? 1 : 0; if (c.__o !== o) { c.style.opacity = o; c.__o = o; } if (on) set(c.firstChild, t < 300 ? t.toFixed(1) : '300 지남 ' + Math.floor(t)); }

/* ---------- touching ---------- */
let drag = null;
function hands(S) {
  const el = $('#stage'); el.addEventListener('pointerdown', e => { if (!S.settled) return; drag = { x: S.x, y: S.y, n: S.scene, u: { ...S.user }, m: 0 }; });
  window.addEventListener('pointermove', () => { if (!drag || drag.n !== S.scene) return; const dx = S.x - drag.x, dy = S.y - drag.y, u = S.user; drag.m = Math.max(drag.m, Math.hypot(dx, dy));
    if (S.scene === 3) { const cx = 742, cy = 296, a0 = Math.atan2(-(drag.y - cy), drag.x - cx), a1 = Math.atan2(-(S.y - cy), S.x - cx); let d = a1 - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); u.ang = (u.ang ?? P.MAG0) + d; drag.x = S.x; drag.y = S.y; }
    if (S.scene === 4) { const b0 = drag.u.b ?? 1; let b = clamp(b0 + Math.abs(dx) / 460 * (b0 > .97 ? -1 : 1)); if (b > .965) b = 1; u.b = b; }
    if (S.scene === 5) u.sec = clamp((drag.u.sec ?? 48) - dx * .34, 20, 300);
    if (S.scene === 6) { const l0 = Math.log(drag.u.q ?? .67); let q = Math.exp(clamp(l0 - dy / 330 * Math.log(10 / .67), Math.log(.67), Math.log(10))); if (Math.abs(q - 1) < .035) q = 1; if (q > 9.6) q = 10; u.q = q; }
    if (S.scene === 7) u.yr = clamp((drag.u.yr ?? P.NOW) + dx / 100, P.NOW, 2035);
    if (S.scene === 8) u.exit = P.stay(clamp((drag.u.exit ?? 9) - dy / 18, 9, 24)); S.touch(); });
  const up = () => { if (drag && drag.m < 6 && drag.n === 1 && S.scene === 1) { S.user.run = P.run(S) === null || P.run(S) > 53 ? S.time : null; S.touch(); } drag = null; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}

function look() { cam.fov = C.fov; cam.position.copy(C.pos); cam.up.set(0, 1, 0); cam.lookAt(C.tgt); cam.rotateZ(C.roll); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }

createStage({
  slug: 'fusion', total: 9, intro: D.INTRO, user: { run: null }, enter: { default: 2.4, '1>2': 2.6, '2>1': 2.2, '2>3': 2.4, '3>4': 2.8, '4>5': 2.8, '5>6': 2.9, '6>7': 2.8, '7>8': 2.8, '8>9': 2.8 },
  init(S) {
    R = W.makeRenderer($('#gl')); O.R = R; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 16 / 9, .15, 420);
    O.plasma = W.makePlasma(); O.thread = W.makeThread(); O.wall = W.makeWall(); O.hall = W.makeHall(); O.coils = W.makeCoils(); O.digits = W.makeDigits(); O.dial = W.makeDial(); O.needles = X.makeNeedles(); O.sun = X.makeSun(); O.magnet = X.makeMagnet(); O.tube = X.makeTube(); O.hoops = X.makeHoops(240); O.line = X.makeLine(); O.exit = X.makeExit(); O.mini = [0, 1, 2].map(() => W.makePlasma(120, 28));
    for (const n of [20, 30, 48]) O['n' + n] = W.wallPatch(paint(String(n)), { ph: 0, w: .6, y: 0, h: 5, gap: .2 });
    const d = Math.PI / 180, w = (k, a, b, c, s, W_, h, y, o) => { O[k] = W.wallPatch(paint(a, b, c, o), { ph: s * d, w: W_ * d, y, h, gap: .16 }); }; w('w20', '20', '초', '2020년', 20, 9.4, 2.2, .35); w('w30', '30', '초', '2021년', 30, 10.4, 2.5, .4); w('w48', '48', '초', '2024년 발표', 48, 22, 4.6, .75); w('w300', '300', '초', '목표', 300, 24, 4.6, .75, { line: 1 }); O.w300.u.uCol.value.set(.25, .9, 1);
    O.ruler = W.wallPatch(null, { ph: 157 * d, w: 316 * d, y: -2.0, h: 1.1, gap: .16, mode: 1, seg: 320 });
    for (const k in O) { const o = O[k]; if (k === 'R') continue; if (k === 'mini') o.forEach(m => scene.add(m.mesh)); else scene.add(o.mesh || o.grp || o); }
    show = sceneBlocks($('#stage')); prepare(); hands(S);
  },
  resize(S) { if (!R) return; const w = Math.round(1280 * S.res), h = Math.round(720 * S.res); R.r.setPixelRatio(1); R.r.setSize(w, h, false); R.bloom.resize(w, h); },
  draw(S) {
    show(S); base(); const tm = S.time % 600; U.uTime.value = tm; O.needles.u.uT.value = tm; R.V.uT.value = S.time % 10;
    if (S.scene === 9 && S.active) { const g = S.down && S.settled ? 1 : 0, f = S.user.fire || 0; S.user.fire = clamp(f + (g ? S.dt / .9 : -S.dt / 1.6)); }
    let a, u, k = 1, dark = 0; const from = S.from && !S.settled ? S.from : 0;
    if (S.intro && !S.settled) { a = 1; u = 0; k = span(S.t, 4.75, 6.05); drawIntro(S, S.t); }
    else if (!from) { a = Math.min(8, S.scene); u = S.scene === 9 ? 1 : 0; P.play(a, u, S, O, C); }
    else { const f = S.scene > from; let p = clamp(S.t / S.dur); if (Math.abs(S.scene - from) === 1) { a = Math.min(from, S.scene); u = f ? p : 1 - p; } else { dark = 1 - Math.abs(2 * p - 1); if (p < .5) { a = Math.min(8, from); u = from === 9 ? 1 : 0; } else { a = Math.min(8, S.scene); u = S.scene === 9 ? 1 : 0; } } P.play(a, u, S, O, C); }
    /* words */
    const q = []; for (let n = 1; n <= 9; n++) { if (n !== S.scene && n !== from) continue; let o, out; if (S.intro && !S.settled) { o = k; out = false; } else if (!from) { o = 1; out = false; } else if (dark > 0 || Math.abs(S.scene - from) !== 1) { const p = clamp(S.t / S.dur); o = n === S.scene ? span(p, .5, 1) : 1 - span(p, 0, .5); out = n === from; } else { const last = n === a; o = last ? 1 - span(u, 0, n === 3 ? .24 : .34) : span(u, [0, 0, .60, .62, .62, .70, .74, .70, .62, .60][n], 1); out = last; } words(n, o, out); q.push([n, smooth(o)]); }
    quiet(q); if (S.user.sec > 90) { const f = q.find(x => x[0] === 5); if (f) { R.V.uQ.value[4].set(130, 385, 90, 80); R.V.uQA.value[4] = .97 * f[1] * smooth(span(S.user.sec, 90, 130)); } } live(S, a, u); clock(S); R.V.uExp.value *= 1 - .97 * smooth(dark * 1.5);
    look();
    R.r.setRenderTarget(R.bloom.input); R.r.clear(); R.r.render(scene, cam); R.bloom.render(null, { strength: .26, spread: .95 });
  }
});
