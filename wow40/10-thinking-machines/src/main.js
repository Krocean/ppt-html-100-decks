import * as THREE from 'three';
import { createStage, sceneBlocks, span, smooth, smoother, expoOut, mix, clamp } from './stage.js';
import { World, makeText, P } from './engine.js';
import { growAll } from './grow.js';
import { seeded } from './stage.js';
import { SC, TR, GEN, SIGNS, ROWS8, W1, hub, between, newF, cube, wrap, v3, qe, cut3, move4, spin2, wheelAngle, FL } from './scenes.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- the opening ---------- */
const INTRO = 7, TAU2 = Math.PI * 2;
const beat = (t, t0, len = .4) => { const x = t - t0; if (x < 0) return 0; const u = wrap(x, .8); return u < len ? Math.min(1, u / .03) * (1 - .15 * u / len) : Math.exp(-(u - len) * 16); };
function opening(S) {
  const t = S.t, one = SC[1](S), f = newF();
  const spin = mix(0, -.74, smoother(span(t, 2.55, 4.3)));
  cube(f, spin, mix(0, .16, smoother(span(t, 2.7, 4))));
  const open = f.bd.map((o, b) => smoother(span(t, 4.42 + (b % 2 ? .05 : 0) + (b >> 1) * .03, 5.45 + (b >> 1) * .03)));
  f.bd.forEach((o, b) => { const u = open[b], e = one.bd[b]; o.p.lerp(e.p, u); o.p.y += Math.sin(Math.PI * u) * (b % 2 ? .22 : -.22); o.q.slerp(e.q, u); });
  // the eye: a hand's breadth from one lamp, then backwards through the boards, out of the cube, and back in
  const back = Math.pow(span(t, 1.15, 3.25), 2.6), z0 = -.576 + .125 + .035 * smooth(span(t, 0, 1.2));
  const z = mix(z0, 4.45, back) + mix(0, .30, smooth(span(t, 3.2, 4.3))), inn = smoother(span(t, 4.25, 5.75));
  f.cam.p.set(mix(.0, 0, 0), mix(.016, .30, smooth(span(t, 2.3, 3.4))), z).lerp(one.cam.p, inn);
  f.cam.t.set(f.cam.p.x * .0, mix(.016, -.12, smooth(span(t, 2.4, 3.4))), 0).lerp(one.cam.t, inn); if (t < 2.3) f.cam.t.set(0, f.cam.p.y, z - 5);
  f.cam.up = Math.sin(Math.PI * span(t, 1.3, 3.2)) * .5; f.cam.fov = mix(40, 35, inn);
  f.foc = mix(mix(.125, 4.75, smooth(span(t, 1.5, 3.1))), one.foc, inn); f.ap = mix(t < 2.1 ? mix(9, 24, span(t, 1.2, 1.9)) : mix(24, 6, smooth(span(t, 2.1, 2.5))), one.ap, inn);
  f.att = mix(t < 2.2 ? mix(16, 1.6, smooth(span(t, 1.1, 1.8))) : mix(2.5, .9, span(t, 2.75, 3.4)), one.att, inn); f.gain = mix(mix(1.5, 1.5, span(t, 3, 3.5)), one.gain, inn); f.surf = mix(mix(mix(1.1, .5, span(t, 1.2, 1.52)), .11, smooth(span(t, 2.2, 2.55))), one.surf, inn);
  f.floor = smooth(span(t, 2.9, 3.3)) * (1 - smooth(span(t, 4.8, 5.4))); f.fl = -1.32; f.edge = mix(1.8, one.edge, inn); f.par = .02 + .14 * inn;
  const lock = smooth(span(t, 2.2, 2.55)), glow = .5 * Math.exp(-wrap((t - 2.45) / .8) * 3.) * span(t, 2.5, 3);
  f.pl = [[0, 0, 0, 1.4, 3.6 * glow + 1.1, 0]];
  f.pat = { pat: 0, U: [t, lock, (t - 2.62) / .8, span(t, 1.15, 2.3)], V: [t < 2.4 ? beat(t, .0) : 0, t < 2.4 ? beat(t, .64, .36) : 0, 1, span(t, 1.0, 1.3)], W: [t < 2.9 ? z * 32 : 999, smooth(span(t, 1.42, 1.72)), 0, 0], sg: -1 };
  // the last beat: the frame is drawn, the red hand takes its bar, then the amber one; with the second hand the wheels agree and the tandem climbs
  const sync = 6.37, e = t - sync, adv = -6 * (1 - Math.min(1, 1.12 * expoOut(span(t, sync, 6.98)) - .12 * smooth(span(t, sync + .25, 6.98)))), a = -S.time * W1 - adv / 13, off = .9 * (1 - smooth(span(t, sync - .02, sync + .3)));
  one.pat.U = [wrap(a + off, TAU2), wrap(a, TAU2), 0, 0]; one.pat.V = [t > 5.62 ? Math.pow(1 - span(t, 5.62, 6.27), 2) : 0, span(t, 5.12, 5.62), span(t, 5.86, sync), adv]; one.pat.W = [smoother(span(t, 4.55, 5.45)), smooth(span(t, 4.75, 5.6)), e > 0 ? e * 1.6 : -1, 0];
  const q = span(t, 3.55, 4.75);
  if (q > 0) { f.patB = one.pat; f.q = q; f.sq = [0, span(t, 4.7, 6.7)]; f.mode = 0; f.ord = Array.from({ length: 16 }, (_, b) => (b % 2 ? .35 : 0) + (b >> 1) * .06); f.jit = .5; }
  f.pale = mix(.28, one.pale, smooth(span(t, 4.9, 5.7)));
  f.sign = { ...one.sign, body: one.sign.body * span(t, 4.9, 5.5), cam: one.cam };
  if (q >= 1) { f.patB = one.pat; f.q = 1; }
  return f;
}

/* ---------- put a frame into the machine ---------- */
let W, show, lines = []; const sc3 = v3(), fw = v3(), rt = v3(), up = v3(), qc = new THREE.Quaternion(), qr = new THREE.Quaternion(), mm = new THREE.Matrix4(), Y = v3(0, 1, 0);
function aim(cam, c) { mm.lookAt(c.p, c.t, Y); cam.position.copy(c.p); cam.quaternion.setFromRotationMatrix(mm); if (c.up) cam.quaternion.multiply(qr.setFromAxisAngle(v3(0, 0, 1), c.up)); cam.fov = c.fov; }
function put(S, f) {
  const v = W.v, cam = W.cam;
  // the sign hangs in the room, placed by the eye that the scene has at rest
  for (let j = 0; j < 4; j++) v.uBd.value[16 + j].set(0, 0, 0, 1);
  if (f.sign) {
    const s = f.sign, which = f.sq && f.sq[1] > 0 && f.patB ? f.patB.sg : f.pat.sg > 0 ? f.pat.sg : f.patB ? f.patB.sg : 0, X = s.left ? s.X + W.text.size[which][0] / 2 * s.px : s.X;
    aim(cam, s.cam || f.cam); qc.copy(cam.quaternion); fw.set(0, 0, -1).applyQuaternion(qc); rt.set(1, 0, 0).applyQuaternion(qc); up.set(0, 1, 0).applyQuaternion(qc);
    const wpp = 2 * s.D * Math.tan(cam.fov * Math.PI / 360) / 720, k = s.px * wpp / P, q = s.rot ? s.rot : qc.clone(), o = cam.position.clone().addScaledVector(fw, s.D).addScaledVector(rt, (X - 640) * wpp).addScaledVector(up, (360 - s.Y) * wpp);
    for (let j = 0; j < 4; j++) { sc3.set(k, k, k); const p = v3((j - 1.5) * 2 * k, 0, 0).applyQuaternion(q).add(o); v.uM.value[16 + j].compose(p, q, sc3); v.uBd.value[16 + j].set(1, s.body ?? .5, s.gain ?? 1.5, s.rad ?? 1.12); }
  }
  f.bd.forEach((o, b) => { sc3.setScalar(o.s); v.uM.value[b].compose(o.p, o.q, sc3); v.uBd.value[b].set(o.vis, o.body, o.gain, 1); });
  for (let j = 0; j < 8; j++) { const s = f.so[j]; if (s) { v.uSo.value[j].set(s.p[0], s.p[1], s.p[2], s.r); v.uSc.value[j].set(s.red || 0, s.amb || 0, s.body ?? 1, 1); } else v.uSc.value[j].set(0, 0, 0, 0); }
  for (let j = 0; j < 4; j++) { const s = f.pl[j]; if (s) { v.uPl.value[j].set(s[0], s[1], s[2], s[3]); v.uPc.value[j].set(s[4] + s[5], s[4] * .024 + s[5] * .37, s[4] * .01 + s[5] * .012, 1); } else v.uPc.value[j].set(0, 0, 0, 0); }
  const c = f.cam, dist = c.p.distanceTo(c.t), pr = f.par * dist; aim(cam, c); rt.set(1, 0, 0).applyQuaternion(cam.quaternion); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
  aim(cam, { ...c, p: c.p.clone().addScaledVector(rt, S.px * pr).addScaledVector(up, -S.py * pr * .6) });
  W.render({ ...f, a: f.pat, b: f.patB, T: S.time % 4096 });
}
const ray = S => { const c = W.cam, h = Math.tan(c.fov * Math.PI / 360); return { o: c.position.clone(), d: v3((S.x - 640) / 360 * h, (360 - S.y) / 360 * h, -1).applyQuaternion(c.quaternion).normalize() }; };
const toScreen = p => { const q = v3(...p).project(W.cam); return [640 + q.x * 640, 360 - q.y * 360]; };

/* ---------- the printed text: it is there or not, line by line, like a lamp behind a mask ---------- */
function texts(S) {
  for (const l of lines) {
    let u = 0; const i = l.i;
    if (l.n === S.scene) { if (S.settled) u = 1; else if (S.intro) u = span(S.t, 5.7 + i * .12, 6.15 + i * .12); else if (S.from) u = span(S.p, .70 + i * .045, .84 + i * .045); }
    else if (l.n === S.from && !S.settled) u = 1 - span(S.p, i * .02, .12 + i * .02);
    if (l.u === u) continue; l.u = u; const e = expoOut(u); l.el.style.opacity = u >= 1 ? 1 : (Math.floor(u * 6) % 2 ? .55 : 1) * smooth(u); l.el.style.transform = `translate3d(${((1 - e) * -14).toFixed(1)}px,0,0)`;
  }
  if (S.scene === 3 || S.from === 3) set('#w3', (2.2 - cut3(S)).toFixed(1));
  if (S.scene === 5 || S.from === 5) { const k = S.user.k5g ? 1 : 0; set('#m5', k ? 'Inkling 2 Small' : 'Inkling'); set('#a5', k ? '5,940억 가운데 170억' : '9,750억 가운데 410억'); set('#d5', k ? '2026-11-05' : '2026-07-15'); set('#h5', k ? '눌러서 Inkling으로\n돌아가기 (975개 가운데 41개)' : '눌러서 Inkling 2 Small과\n바꿔 보기 (594개 가운데 17개)'); }
  if (S.scene === 2 || S.from === 2) { const k = (S.user.k2 || 0) > .92; set('#b2', k ? '사람이 들어가자 기계가 사람의 박자로 뛴다.\n불빛이 안쪽부터 함께 물든다.' : '사람을 뺀 기계는 혼자서도 잘 돈다.\n사람은 바깥에서 지켜보는 불빛 하나로 남는다.'); set('#h2', k ? '왼쪽으로 끌면 다시 바깥으로 나온다.\n우리가 만든 비유.' : '호박색 불을 오른쪽으로 끌어 기계 안에 넣어 보세요.\n사람이 들어가면 기계가 사람의 박자로 뛴다. 우리가 만든 비유.'); const u = 1 - smooth(span(S.user.k2 || 0, .04, .2)); $('#l2').style.opacity = u; }
  if (S.scene === 4 || S.from === 4) set('#h4', S.user.h4 && S.user.h4.on ? '멈추자 사라졌다.\n그대로 남은 것은 아래 한 줄.' : '꾹 눌러 멈추면 붉은 글자가 사라집니다.\n움직이는 동안에만 보입니다.');
  if (S.scene === 7 || S.from === 7) set('#h7', (S.user.k7 ?? 1) < .3 ? '한 곳의 무늬가 열여섯 번 찍혔다.\n오른쪽으로 끌면 저마다 자란다.' : '왼쪽으로 끌면 한곳에서 빚은 AI,\n오른쪽으로 끌면 저마다 자란 AI.');
  if (S.scene === 6 || S.from === 6) set('#h6', (S.user.k6 ?? 1) < .15 ? '손을 떼면 바다뿐, 비용은 큰 모델 그대로 100.\n아래로 끌면 판단이 다시 새겨진다.' : '위아래로 끌어 누르는 힘을 바꿔 보세요.');
  if (S.scene === 6 || S.from === 6) { const v = 100 - 85 * (S.user.k6 ?? 1); set('#c6', String(Math.round(v))); const g6 = $('#g6').style; g6.opacity = 1 - smooth(span(v, 72, 88)); g6.transform = `translateY(${((100 - v) * 1.1).toFixed(1)}px)`; $('#f6').style.transform = `scaleY(${(v / 100).toFixed(3)})`; }
}
const cache = {}; function set(q, t) { if (cache[q] !== t) { cache[q] = t; $(q).textContent = t; } }

/* ---------- hands ---------- */
let drag = null;
function hands(S) {
  const cv = $('#gl');
  cv.addEventListener('pointerdown', () => {
    const n = S.scene, u = S.user, t = S.time; if (!S.settled && n !== 1) return;
    if (n === 1) { const D2 = i => { const [x, y] = toScreen(hub(S, i)); return Math.hypot(x - S.x, y - S.y); }, side = D2(0) < D2(1) ? 0 : 1; u.w = { a: wheelAngle(S), v: 0, at: t, side, held: 1 }; drag = { n, ang: angle(S, side), side, last: t, v: 0 }; }
    if (n === 2) drag = { n, k: u.k2 || 0, x: S.x };
    if (n === 3) drag = { n };
    if (n === 4) { const m = move4(S); u.h4 = { d: m.d, at: t, on: true }; drag = { n }; }
    if (n === 5) { u.k5g = u.k5g ? 0 : 1; u.k5t = t; }
    if (n === 6) { drag = { n, y: S.y, k: u.k6 ?? 1, moved: 0 }; const r = ray(S), e = -(r.o.y - .5) / r.d.y, q = r.o.add(r.d.multiplyScalar(e)); u.tap6 = { x: clamp(q.x * 32, -127, 127), y: clamp(-q.z * 32, -127, 127), at: t }; }
    if (n === 7) drag = { n };
    if (n === 8) seat(S);
    if (n === 9) { const o = u.tap9, d = o ? t - o.at : 9, per = d > .45 && d < 2.6 ? Math.max(.7, d) : o ? o.per : 1.6; const rp = o ? (t - o.at) / o.per + o.off * Math.exp(-(t - o.at) * .75) : t / 1.6; let off = wrap(rp); if (off > .5) off -= 1; if (Math.abs(off) < .12) off = .33; u.tap9 = { at: t, per, off }; }
    onMove(S); S.touch();
  });
  window.addEventListener('pointermove', () => { if (S.scene === 8 && S.settled) seat(S); if (drag) onMove(S); });
  const end = () => { if (!drag) return; const u = S.user; if (drag.n === 1 && u.w) u.w = { a: u.w.a, v: clamp(drag.v, -9, 9), at: S.time, side: drag.side, held: 0 }; if (drag.n === 4) { const m = move4(S); u.h4 = { d: m.d, at: S.time, on: false }; } drag = null; S.touch(); };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
}
const angle = (S, side) => { const [x, y] = toScreen(hub(S, side)); return Math.atan2(-(S.y - y), S.x - x); };
function seat(S) { let best = -1; if (S.x > 620) ROWS8.forEach((y, i) => { if (S.y > y - 5 && S.y < y + 35) best = i; }); if (best >= 0) { const h = S.user.seat; if (!h || h.i !== best || S.time - h.at > .5) S.user.seat = { i: best, at: S.time }; } }
function onMove(S) {
  if (!drag || drag.n !== S.scene) { drag = null; return; } const u = S.user, t = S.time;
  if (drag.n === 1) { let d = angle(S, drag.side) - drag.ang; d = wrap(d + Math.PI, Math.PI * 2) - Math.PI; drag.ang += d; const dt = Math.max(.008, t - drag.last); drag.last = t; drag.v = mix(drag.v, d / dt, .3); u.w = { a: u.w.a + d, v: 0, at: t, side: drag.side, held: 1 }; }
  if (drag.n === 2) { const k0 = u.k2 || 0, k = clamp(drag.k + (S.x - drag.x) / 520), a = spin2(S); u.k2 = k; u.s2 = 0; u.s2 = a - spin2(S); }
  if (drag.n === 3) { const r = ray(S), q = qe(0, 1.03, 0), n = v3(0, 0, 1).applyQuaternion(q), d = v3(1, 0, 0).applyQuaternion(q), c = v3(-1.35, 0, -2.9), e = c.clone().sub(r.o).dot(n) / r.d.dot(n); if (e > 0) u.t3 = clamp((r.o.addScaledVector(r.d, e).sub(c).dot(d) / 2.05 + .5) * .2, .2, 1.4); }
  if (drag.n === 6) { drag.moved = Math.max(drag.moved, Math.abs(S.y - drag.y)); if (drag.moved > 8) u.k6 = clamp(drag.k + (S.y - drag.y) / 260); }
  if (drag.n === 7) u.k7 = clamp((S.x - 240) / 800);
}

createStage({
  slug: 'thinking-machines', total: 9, intro: INTRO, res: 1.5, enter: Object.fromEntries([['default', 2], ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap(n => [[`${n}>${n + 1}`, TR[n].dur], [`${n + 1}>${n}`, TR[n].dur * .85]])]), user: {},
  init(S) {
    const aux = new Float32Array(256 * 320 * 4).fill(-1), g = growAll();
    for (let b = 0; b < 16; b++) for (let i = 0; i < 4096; i++) { const X = (b % 4) * 64 + i % 64, Yy = (b >> 2) * 64 + (i >> 6), k = (Yy * 256 + X) * 4; aux[k + 2] = g[b][i]; aux[k + 3] = g[0][i]; }
    const order = (n, w, x0, y0, ch, seed) => { const a = Array.from({ length: n }, (_, i) => i), r = seeded(seed); for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < n; i++) aux[((y0 + (i / w | 0)) * 256 + x0 + i % w) * 4 + ch] = a[i]; };
    order(975, 39, 12, 19, 0, 41); order(594, 33, 15, 23, 1, 17);
    const t = new THREE.DataTexture(aux, 256, 320, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
    W = new World($('#gl'), t, makeText(SIGNS)); show = sceneBlocks($('#stage'));
    $$('section').forEach(s => [...s.querySelectorAll('.l')].forEach((el, i) => lines.push({ el, i, n: +s.dataset.scene, u: -1 }))); hands(S);
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    show(S); if (S.user.k5t !== undefined) { const e = smoother(span(S.time - S.user.k5t, 0, .9)); S.user.k5 = S.user.k5g ? e : 1 - e; }
    let f; if (S.settled || (!S.from && !S.intro)) f = SC[S.scene](S);
    else if (S.intro) f = opening(S);
    else { const lo = Math.min(S.from, S.scene), hi = Math.max(S.from, S.scene), p = S.dir > 0 ? S.p : 1 - S.p; f = between(SC[lo](S), SC[hi](S), p, hi - lo === 1 ? TR[lo] : GEN); }
    f.dbg = S.user.dbg || 0; texts(S); put(S, f);
  }
});
