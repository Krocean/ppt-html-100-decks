import * as THREE from 'three';
import { createStage, sceneBlocks, split, clamp, mix, span, smooth, smoother, easeOut, easeIn, easeInOut } from './stage.js';
import { World, U, C, N, R, paint } from './core.js';
import { INTRO, setup, drawOne, setCam, mixCam, mix3 } from './opening.js';
import { SC, K, leap, link, press7, SHARE } from './scenes.js';
import { seaShape } from './shapes.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], V = (...a) => new THREE.Vector3(...a);
let W, B, T, show, S0, dom = [];
const painted = new Map(), paintOf = t => { const k = [].concat(t).join('|'); let p = painted.get(k); if (!p) painted.set(k, p = paint(t, { px: Array.isArray(t) ? 170 : 200, lh: 1.16 })); return p; };

/* ---------- how one page turns into the next: q runs 0..1 from the lower page to the higher one ---------- */
const TURN = {
  1: { d: [.2, -1], flood: [.16, .62], w: (i, u) => .55 * (1 - u) + i * .05, cam(c, b) { c.p.y += b * 5; c.p.x += b * 7; } },
  2: { d: [-.9, .45], flood: [.18, .66], w: (i, u) => .7 * Math.abs(u - .5) + i * .05, cam(c, b) { c.p.z += b * 5; c.p.y -= b * 6; c.p.x -= b * 6; } },
  3: { d: [0, 1], extra: 1, flood: [.41, .71], from: .34, w: (i, u) => .5 * (1 - u) + i * .06, path(q, S, a, b) { // down to the rail, up the slope on the front seat, off the end, and down onto the strings
    const x = mix(-12.5, 11.5, easeIn(span(q, .08, .50), 1.3)), h = 1 + Math.max(0, x + 9) * .5, seat = { p: V(x, h + .95 + 3 * smooth(span(x, 8, 11.5)), -.1), t: V(x + 9, h + .95 + 3.6 - 10 * smooth(span(x, 3.5, 10.5)), -.2), u: V(0, 1, -.0), f: 84 };
    const k = smoother(span(q, .02, .19)), m = smoother(span(q, .37, .82)); const c = mixCam(mixCam(a, seat, k), b, m); c.p.y += Math.sin(Math.PI * m) * 4; c.p.z += Math.sin(Math.PI * m) * 1.5; return c; } },
  4: { d: [0, -1], flood: [.22, .62], w: (i, u) => .45 * Math.abs(u - .5) + (i % 2 ? .1 : 0), col: -.12, end: .56, cam(c, b) { c.p.z += b * 1.5; c.p.x -= b * 3; } },
  5: { d: [1, .25], flood: [.15, .6], w: (i, u) => .5 * u + (4 - i) * .07, cam(c, b) { c.p.x += b * 6; c.p.z -= b * 1.5; c.p.y += b * 1; } },
  6: { d: [-1, -.35], flood: [.2, .68], w: (i, u) => .4 * u + i * .06, cam(c, b) { c.p.x -= b * 6; c.p.y -= b * 2.4; } },
  7: { d: [-.4, 1], flood: [.22, .66], w: (i, u) => .5 * (1 - u) + i * .05, cam() { }, col: .34, early: 1, via: { p: V(-5.6, 1.2, 7.4), t: V(4.2, -2.3, -.6), u: V(.24, 1, 0).normalize(), f: 58 } },
  8: { d: [.15, -1], jit: .05, flood: [.22, .62], w: (i, u) => .3 * Math.abs(u - .5) + i * .05, cam() { }, via: { p: V(-5.2, -.15, 1.45), t: V(2.6, -1.5, -.3), u: V(0, 1, .2).normalize(), f: 66 } }
};
const plain = { d: [.5, -.8], flood: [.2, .7], w: (i, u) => .4 * u + i * .06, cam() { } };
const setv = (n, a, b, w) => U[n].value.setRGB(...mix3(a, b, w));

function pluckDisp(S, L, o, u, i) { for (const p of S.user.pl) { if (p.i !== i) continue; const a = S.time - p.t; if (a < 0 || a > 3.2) continue; const d = (u - p.u) * L, y = p.a * Math.exp(-a * 1.5) * Math.sin(a * 17) * Math.exp(-Math.pow(d / (1 + a * 5), 2)) * Math.cos(d * 1.1 / (1 + a)); o[1] += y; o[2] += y * .8; } }
let last = null;
function pluck(S) { // the pointer crosses a band: remember where and how fast
  const p = [S.x, S.y], q = last; last = p; if (!q || S.still || !S.settled || S.dt <= 0) return; const sp = Math.hypot(p[0] - q[0], p[1] - q[1]); if (sp < 3 || sp > 400) return;
  const v = V(); for (let i = 0; i < R; i++) { let was = 0; for (let k = 1; k < 96; k++) { const u = (S.scene === 1 ? .42 + k / 96 * .5 : k / 96), o = B.at(i, u, {}); v.set(o.x, o.y, o.z).project(W.cam); if (v.z > 1) { was = 0; continue; } const x = (v.x + 1) * 640, y = (1 - v.y) * 360; if (was) { const [x0, y0] = was; const d = (a, b) => (x - x0) * (b - y0) - (y - y0) * (a - x0); const e = (a, b) => (p[0] - q[0]) * (b - q[1]) - (p[1] - q[1]) * (a - q[0]); if (d(...p) * d(...q) < 0 && e(x, y) * e(x0, y0) < 0) { const l = S.user.pl.filter(z => S.time - z.t < 3.2 && !(z.i === i && S.time - z.t < .12)).slice(-7); l.push({ i, u, t: +S.time.toFixed(3), a: SC[S.scene].pluck ?? clamp(sp / 60, .25, .7) * (i === 2 && S.scene === 1 ? .8 : 1) }); S.user.pl = l; break; } } was = [x, y]; } }
}

function draw(S) {
  show(S); U.uTime.value = S.time; T.begin(); pluck(S);
  const open = S.scene === 1 && S.intro && !S.settled, back = S.from && S.scene < S.from, lo = S.settled || !S.from ? S.scene : Math.min(S.scene, S.from), hi = S.settled || !S.from ? S.scene : Math.max(S.scene, S.from), q = lo === hi ? 0 : back ? 1 - S.p : S.p;
  const A = SC[lo], Z = SC[hi], tr = hi === lo + 1 ? TURN[lo] : plain, w = smoother(span(q, .06, .94)), bell = Math.sin(Math.PI * w), al = 1 - span(q, 0, .56), az = span(q, .42, 1);
  K.tr = lo === hi ? 0 : lo; K.q = q;
  // sky and light
  U.uA.value[0].setRGB(...A.bg[0]); U.uA.value[1].setRGB(...A.bg[1]); U.uB.value[0].setRGB(...Z.bg[0]); U.uB.value[1].setRGB(...Z.bg[1]); const dl = Math.hypot(...tr.d); U.uFlood.value.set(tr.d[0] / dl, tr.d[1] / dl, lo === hi ? 0 : easeInOut(span(q, ...tr.flood), 1.6), 0);
  U.uGlow.value.set(mix(A.glow[0], Z.glow[0], w), mix(A.glow[1], Z.glow[1], w), mix(A.glow[2], Z.glow[2], w), 0); setv('uZen', A.zen, Z.zen, w); setv('uHor', A.hor, Z.hor, w); setv('uGnd', A.gnd, Z.gnd, w); U.uHaze.value.set(mix(A.haze[0], Z.haze[0], w), mix(A.haze[1], Z.haze[1], w));
  U.uSun.value.set(...mix3(A.sun, Z.sun, w)).normalize();
  if (open) { drawOne(S, S.t); for (let i = 0; i < R; i++) B.mesh[i].material.uniforms.uOn.value = 0; }
  else {
    U.uFar.value.x = U.uEven.value = 0; for (let i = 0; i < R; i++) B.mesh[i].material.uniforms.uTie.value.x = 0;
    const fa = A.rib(S), fz = lo === hi ? null : Z.rib(S), LEN = [0, seaLen, SC[2].len, 45, 48, 32, 18, 26, 60, 60][S.scene], pl = S.user.pl.length && S.time - S.user.pl[S.user.pl.length - 1].t < 3.2;
    const k = 1.62, delay = tr.w; B.update(fa, fz, (i, u) => smoother(clamp(span(q, tr.from ?? .05, .95) * k - (k - 1) * Math.min(1, delay(i, u) / .8))), pl ? (i, j, o, u) => pluckDisp(S, LEN, o, u, i) : tr.jit && lo !== hi ? (i, j, o) => { o[1] += tr.jit * Math.pow(bell, 2) * Math.sin(o[0] * 2.1 + i * 1.3) * Math.sin(S.time * 41 + i); } : null);
    let c = A.cam(S); if (lo !== hi) { c = mixCam(c, Z.cam(S), w); c = tr.path ? tr.path(q, S, A.cam(S), Z.cam(S)) : c; if (tr.via) { const b = bell * bell * (3 - 2 * bell); c = mixCam(c, tr.via, b); } if (tr.cam) tr.cam(c, bell, q); } setCam(c);
    for (let i = 0; i < R; i++) { const m = B.mesh[i].material.uniforms; m.uCol.value.setRGB(...Z.cols[i]); m.uCol2.value.setRGB(...A.cols[i]); m.uSplit.value = lo === hi ? 1e6 : B.at(i, 1).s * 1.02 * easeInOut(span(q, (tr.col ?? tr.from ?? .1) + i * .03, (tr.end ?? (tr.col ? .86 : .72)) + i * .03), 1.5) - .01; const first = q < .5, sc = first ? A : Z, x = sc.text && sc.text(S, i), rev = lo === hi ? 1 : first ? 1 - span(q, .02, .3) : span(q, .72, 1); if (!x || rev <= 0) { m.uOn.value = 0; continue; } const p = paintOf(x.t), o = B.at(i, .5); let h = x.h; if (x.maxLen) h = Math.min(h, x.maxLen / (2 * o.w * p.asp)); m.uTx.value = p.t; m.uAsp.value = p.asp; m.uOn.value = 1; m.uTc.value.setRGB(...x.c); m.uTr.value.set(x.s, h, x.v || 0, 1); { const full = x.rv ?? 1; m.uRv.value.set(-1, rev >= 1 && full >= 1 ? 2 : easeInOut(rev, 2) * 1.02 * full); } }
    if (al > 0 || (tr.early && lo !== hi)) A.things(S, al, lo !== hi); if (lo !== hi && (az > 0 || tr.early)) Z.things(S, az, false); if (lo !== hi && tr.extra) leap(S, q);
    const g = w; W.light([mix(A.light[0], Z.light[0], g), mix(A.light[1], Z.light[1], g), mix(A.light[2], Z.light[2], g)], mix(A.light[3], Z.light[3], g));
    const wl = lo === hi ? A.wall : q < .5 ? A.wall : Z.wall, wk = lo === hi ? 1 : q < .5 ? 1 - span(q, .0, .3) : span(q, .72, 1); W.wall.visible = !!wl && wk > 0; if (wl) { W.wall.position.set(...wl.p); W.wall.rotation.set(wl.r, 0, 0); W.cu.uCk.value = wl.k * wk; W.cu.uCt.value.setRGB(...wl.c); }
    const sea = lo === 1 && q < .7; W.sea.mesh.visible = W.sea.beads.visible = sea; if (sea) { const e = easeIn(span(q, .04, .66), 2); W.sea.u.value.set(0, -3.5 - 46 * e, 42, 1); W.sea.pu.uGrow.value = 1; W.sea.pu.uWide.value = 1; U.uHaze.value.set(mix(110, 34, e), mix(420, 50, e)); }
  }
  T.end(); W.render(); words(S); knobs(S);
}
const seaLen = 10 / (seaShape.uAt(5) - seaShape.uAt(-5));

/* ---------- words: the letters of the big lines fall and land like the rest, small lines ride in after them ---------- */
function words(S) {
  for (const e of dom) {
    let a = 0, out = false; if (e.n === S.scene) a = S.settled ? 1 : S.intro ? span(S.t, 6.0, INTRO) : S.from ? span(S.p, .56, 1) : 1; else if (e.n === S.from && !S.settled) { a = 1 - span(S.p, 0, .34); out = true; }
    if (e.a === a && e.o === out) continue; e.a = a; e.o = out;
    e.chars.forEach((c, k) => { const m = e.chars.length, r = k % 2 ? 1 : -1; if (a >= 1) { c.style.transform = 'none'; c.style.opacity = 1; return; } if (out) { const x = clamp((1 - a) * 1.5 - .5 * k / m); c.style.transform = `translateY(${(420 * x * x).toFixed(1)}px) rotate(${(r * 50 * x).toFixed(1)}deg)`; c.style.opacity = 1 - span(x, .5, 1); } else { const x = clamp(a * 1.8 - .8 * k / m), y = x < .45 ? -230 * (1 - Math.pow(x / .45, 2)) : -26 * Math.abs(Math.sin((x - .45) / .55 * Math.PI * 2)) * (1 - x); c.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(r * 24 * (1 - span(x, 0, .5))).toFixed(1)}deg)`; c.style.opacity = span(x, .04, .2); } });
    for (const c of e.still) c.style.opacity = out ? clamp(a * 2 - 1) : span(a, .7, 1);
    e.rest.forEach((c, k) => { const m = e.rest.length, x = a >= 1 ? 1 : out ? clamp(a * 1.5 - .5 * (1 - k / m)) : smoother(clamp(a * 2.2 - .9 - .3 * k / m)); c.style.opacity = x; c.style.transform = x >= 1 ? 'none' : `translateY(${((1 - x) * (out ? 26 : -26)).toFixed(1)}px)`; });
  }
}
const pv = V(), at = (x, y, z) => { pv.set(x, y, z).project(W.cam); return [(pv.x + 1) * 640, (1 - pv.y) * 360]; };
const place = (e, x, y, vis = 1) => { e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; e.style.visibility = vis ? '' : 'hidden'; };
function knobs(S) {
  for (const s of $$('.sl')) { const v = S.user[s.dataset.k], u = (v - +s.dataset.a) / (s.dataset.b - s.dataset.a); const t = `translateX(${(u * +s.dataset.w).toFixed(1)}px)`; if (s.__t !== t) { s.__t = t; $('i', s).style.transform = t; } }
  if (S.scene === 3 || S.from === 3) { const p = at(-9, 0, 2.6), q = at(10.6, 10, 2.6), k = S.user.seat; place($('#n1'), p[0] - 28, p[1] - 246, k < .3); place($('#n2'), q[0] - 540, q[1] - 24, k < .3); $('#n3').style.visibility = k < .5 ? '' : 'hidden'; $('#seatn').style.visibility = k > .75 ? '' : 'hidden'; }
  if (S.scene === 6 || S.from === 6) { const k = Math.round(S.user.date), n = $('#dat'), t = ['2025-10', '2025-11', '2026-08', '2026-09'][k]; if (n.textContent !== t) n.textContent = t; $('#suit').style.visibility = $('#deny').style.visibility = S.user.date > 2.9 ? '' : 'hidden'; $('#court').style.visibility = k > 1 ? '' : 'hidden'; }
  if (S.scene === 8 || S.from === 8) $$('#mo button').forEach((b, k) => { const on = k === Math.round(S.user.mo); if (b.__on !== on) { b.__on = on; b.setAttribute('aria-pressed', on); } });
  if (S.scene === 8 || S.from === 8) { const n = $('#pct'), t = ['39', '44', '50'][Math.round(S.user.mo)]; if (n.textContent !== t) n.textContent = t; $('#plus').style.visibility = S.user.mo > 1.5 ? '' : 'hidden'; $('#mon').textContent = ['2026년 1월', '2026년 4월', '2026년 7월'][Math.round(S.user.mo)]; }
}

/* ---------- sound: off until somebody asks for it ---------- */
let ac = null, bus = null;
function sound(on) { if (on && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); bus.gain.value = .22; bus.connect(ac.destination); } if (ac) on ? ac.resume() : ac.suspend(); }
function note(n) { if (!ac || !S0.user.snd) return; const f = 261.63 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][n] / 12), t = ac.currentTime; for (let k = 1; k < 7; k++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k * Math.sqrt(1 + .0004 * k * k); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5 / k * Math.abs(Math.sin(k * Math.PI * .22)), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6 / Math.pow(k, .7)); o.connect(g).connect(bus); o.start(t); o.stop(t + 1.8); } }

function hands(S) {
  $$('.sl').forEach(s => { const go = e => { const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / S.scale - +s.dataset.p, u = clamp(x / +s.dataset.w), a = +s.dataset.a, b = +s.dataset.b; S.user[s.dataset.k] = +(a + u * (b - a)).toFixed(3); S.touch(); }; let on = false; s.addEventListener('pointerdown', e => { on = true; s.setPointerCapture(e.pointerId); go(e); }); s.addEventListener('pointermove', e => on && go(e)); s.addEventListener('pointerup', () => { on = false; const st = s.dataset.s; if (st) { const k = s.dataset.k, a = S.user[k], b = Math.round(a / st) * st, t0 = performance.now(), n = go.n = (go.n || 0) + 1, step = () => { if (on || go.n !== n) return; const u = clamp((performance.now() - t0) / 420); S.user[k] = u >= 1 ? b : +mix(a, b, smoother(u)).toFixed(3); S.touch(); if (u < 1) requestAnimationFrame(step); }; step(); } }); s.addEventListener('pointercancel', () => { on = false; }); });
  $$('#mo button').forEach((b, k) => b.addEventListener('click', () => { S.user.mo = k; S.touch(); b.blur(); }));
  $('#keys').addEventListener('pointerdown', e => { let m = 0, d = 1e9; for (let n = 0; n < 10; n++) { const p = at(1.15 + n * .86, -2.7, 1.2); const q = Math.abs(p[0] - S.x); if (q < d) { d = q; m = n; } } S.user.key = { n: m, t: +S.time.toFixed(3) }; note(m); S.touch(); });
  $('#snd').addEventListener('click', e => { S.user.snd = S.user.snd ? 0 : 1; sound(S.user.snd); e.target.textContent = S.user.snd ? '소리 끄기' : '소리 켜기'; e.target.blur(); });
  $('#drop').addEventListener('pointerdown', () => { if ((S.time - (S.user.tap || 0)) % 12 > 1.05) { S.user.tap = +S.time.toFixed(3); S.touch(); } });
}

S0 = createStage({
  slug: '17-suno', total: 9, intro: INTRO, enter: { default: 2.5, '3>4': 2.8, '4>3': 2.4, '1>2': 2.8, '2>1': 2.6, '4>5': 2.4 },
  user: { pl: [], seat: 0, tug: .5, date: 3, mo: 2, key: null, snd: 0, tap: 0 },
  init(S) {
    W = new World($('#gl')); B = W.bands; T = W.things; setup(W); link(W); show = sceneBlocks($('#stage'));
    dom = $$('section[data-scene]').map(s => { const big = $$('.big', s), chars = big.flatMap(b => split(b)); return { n: +s.dataset.scene, chars, still: $$('.still', s).filter(c => c.classList.contains('src') || c.classList.contains('tag')), rest: [...s.children].filter(c => !c.classList.contains('big') && !c.classList.contains('sr') && !c.classList.contains('still')), a: -1, o: null }; });
    const near = n => !S.page || n === S.page || n === S.page - 1;   // the page of slide K on a Mac shows the turn K-1 > K and scene K
    for (let n = 1; n <= 9; n++) if (SC[n].text && near(n)) for (let i = 0; i < R; i++) { const x = SC[n].text(S, i); if (x) paintOf(x.t); }
    hands(S); W.warm(near);
  },
  resize(S) { if (W) W.size(S.res); }, draw
});
