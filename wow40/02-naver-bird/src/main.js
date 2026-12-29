import * as THREE from 'three';
import { createStage, sceneBlocks, split, span, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, mix, clamp, seeded } from './stage.js';
import { Flock, N, RIBBON, ribbonAt } from './flock.js';
import { layout, HERO, D, CLOCK, COLS } from './layouts.js';
import { swarmGeometry, featherGeometry } from './geo.js';
import { birdMaterial } from './birds.js';
import { skyMesh } from './sky.js';
import { SCENES, lerpLook, turnOf, gateOf, pastOf, TURNS, daybreak } from './looks.js';
const $ = s => document.querySelector(s), V3 = THREE.Vector3;
const INTRO = 7.6, HOLD = .7; // HOLD: how long the first word stands still before we walk round it
let gl, scene, cam, U, flock, swarm, heroes, solo, sky, show, one;
const v = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
const hex = h => { const c = new THREE.Color(h); return c.convertLinearToSRGB(); };

/* ---------- camera: turn (yaw), distance, focal length, a shifted lens (the horizon goes up and down, uprights stay upright) ---------- */
const eye = new V3(), right = new V3(), up = new V3(), fwd = new V3();
function aim(c) {
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0);
  eye.set(c.x + sy * cp * c.dist, c.y + sp * c.dist, c.z + cy * cp * c.dist);
  cam.position.copy(eye); cam.rotation.set(-(c.pitch || 0), c.yaw, c.roll || 0, 'YXZ'); cam.updateMatrixWorld();
  const n = 4, f = 30000, k = n / c.f, X = 640, Y = 360, sh = c.shift, sx = c.sx; cam.projectionMatrix.makePerspective((-X - sx) * k, (X - sx) * k, (Y - sh) * k, (-Y - sh) * k, n, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  sky.material.uniforms.uTan.value.set(X / c.f, Y / c.f); sky.material.uniforms.uSh.value.set(sx / c.f, sh / c.f); sky.material.uniforms.uPx.value = 1 / c.f;
  U.uEye.value.copy(eye); flock.U.uEye.value.copy(eye); flock.U.uF.value = c.f; flock.U.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); flock.U.uCR.value.setFromMatrixColumn(cam.matrixWorld, 0); flock.U.uCU.value.setFromMatrixColumn(cam.matrixWorld, 1);
}
/** the ray under a stage point */
function ray(x, y, c, out) { return out.set((x - 640 - c.sx) / c.f, (360 - y - c.shift) / c.f, -1).applyQuaternion(cam.quaternion).normalize(); }

/* ---------- the one bird ---------- */
const O = { p: v(), h: v(), u: v(), f: v() };
function setOne(m, q) { m.visible = !!q && q.s > 0; if (!m.visible) return; const o = m.material.uniforms; o.o0.value.set(q.p[0], q.p[1], q.p[2], q.s); o.o1.value.set(q.h[0], q.h[1], q.h[2], q.pose || 0); o.o2.value.set(q.u[0], q.u[1], q.u[2], 0); o.o3.value.set(q.ph || 0, q.amp || 0, q.fold || 0, q.tint || 0); o.uHead.value = q.head || 0; o.uTurn.value = q.turn || 0; }
const L3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
/** camera space of the opening ("넓게" side) -> world */
const fromCam = q => [-q[2], q[1], q[0]];
/** sitting on the line: x, z on the ground, facing dir (-1 left, 1 right) in the space of a camera with this yaw */
function perched(x, z, s, dir, yaw, S, id = 0) {
  const c = Math.cos(yaw), si = Math.sin(yaw), T = S.time + id * 3.7, W = q => [q[0] * c + q[2] * si, q[1], -q[0] * si + q[2] * c];
  const beat = Math.floor(T / 1.7), jit = (n, k) => { const x = Math.sin((n + id * 11) * 91.3 + k * 17.7) * 4375.5; return x - Math.floor(x); }, u = smoother(span(T / 1.7 - beat, 0, .16)), g = k => mix(jit(beat - 1, k), jit(beat, k), u);
  const br = .012 * Math.sin(T * 2.1);
  return { p: W([x, s * (.245 + br * .4), z]), s, h: W([dir * .8, .56 + br, .42]), u: W([-dir * .56, .83, 0]), fold: 1, amp: 0, ph: 0, head: (g(1) - .5) * 1.1, turn: (g(2) - .5) * 1.5 };
}
function oneInIntro(t, S) {
  const yaw = -Math.PI / 2, sit = perched(0, 0, ONE0, 1, yaw, { time: 0 });
  if (t < .92) {
    const u = easeOut(span(t, 0, .3), 2.4), a = fromCam([-420, 350, 300]), p = L3(a, sit.p, u); const fold = smooth(span(t, .26, .42)); p[1] += 40 * Math.sin(Math.PI * u) * (1 - u);
    const cr = smooth(span(t, .74, .92)); p[1] -= 13 * cr;
    const hd = t < .42 ? 0 : -.62 * smooth(span(t, .42, .52)) + 1.12 * smooth(span(t, .62, .7));
    return { p, s: ONE0, h: L3(fromCam([.8, -.12 + .1 * u, .35]), sit.h, fold), u: L3([0, 1, 0], sit.u, fold), fold, amp: .95 * (1 - fold), ph: t * 34, pose: .25 * (1 - fold), head: hd * (1 - cr), turn: .75 * smooth(span(t, .5, .62)) };
  }
  if (t < 1.5) {
    const u = easeOut(span(t, .92, 1.34), 1.7), w = span(t, .92, 1.02), z = mix(0, D - 34, u) + 1200 * span(t, 1.34, 1.44); const k = easeOut(span(t, .92, 1.12)), p = fromCam([0, mix(sit.p[1] - 13 + 95 * k, 2, smooth(span(t, 1.0, 1.24))), z]);
    if (z > D + 40) return null;
    const r = smooth(span(t, 1.06, 1.24)); return { p, s: ONE0, h: L3(L3(sit.h, fromCam([.03, .2, 1]), smooth(w)), fromCam([.12, 1, .16]), r), u: L3(L3(sit.u, fromCam([0, 1, -.12]), smooth(w)), fromCam([0, .16, -1]), r), fold: 1 - smooth(w), amp: 1.02, ph: -1.75 + (t - .92) * 17, pose: 0 };
  }
  // home again: it sits down on the line under the first word, and it stays there while we walk round
  const T0 = 4.45, T1 = 5.3; if (t < T0) return null;
  const s2 = perched(ONE1[0], ONE1[1], ONE1[2], -1, 0, S), u = easeOut(span(t, T0, T1), 2.6), fold = smooth(span(t, T1 - .12, T1 + .1)), a = fromCam([760, 330, 620]), p = L3(a, s2.p, u); p[1] += 90 * Math.sin(Math.PI * u) * (1 - u);
  return { ...s2, p, h: L3(fromCam([-.8, -.25 + .25 * u, -.5]), s2.h, fold), u: L3(fromCam([0, 1, .35]), s2.u, fold), fold, amp: .9 * (1 - fold), ph: t * 26 };
}
const ONE0 = 165, ONE1 = [-6, 0, 66];

const ONE9 = [-392, 0, 92];
const RACE = 26, WELL = { P: 2 * Math.PI * 520 / 22 / Math.sqrt(3) * 1.5, V: 34 };
const raceFast = S => S.user.fp0 + (S.time - S.user.rAt) * S.user.r / RACE;
const batonOf = S => { const u = S.user, a = S.time - u.bAt; if (a < 9 && a >= 0) { const q = QS[u.bk]; return [mix(-.04, q, easeInOut(span(a, 0, .5 + q * 2.2), 2)), 1 - smooth(span(a, 8, 9))]; } return [((S.time * .115) % 1.3) - .12, 1]; };
const QS = [.14, .39, .64, .89], TASKS = ['찾아보기', '비교하기', '일정 잡기', '예약하기', '로그인', '결제하기', '해지하기'], STEP0 = 428, STEP = 126, FIRST = STEP0 + STEP * 2.5 - 640; // the first line stands between 일정 잡기 and 예약하기
/** the nearest gap between two steps */
const gapAt = x => STEP0 + STEP * (clamp(Math.round((x + 640 - STEP0) / STEP - .5), -1, 6) + .5) - 640;
const clockOf = S => { const u = S.user, a = S.time - u.wAt; return a >= 0 && a < 1e5 ? [a < u.w ? a / u.w : a < u.w + 1.5 ? 1 : ((a - u.w - 1.5) / u.w) % 1] : [(S.time / u.w) % 1]; }; // the ring closes, rests, and starts again from the top
/** the hawk of page 6: out of the sun, through the flock, over our heads, once in 7.5 seconds */
function hawkOf(S) {
  const T = S.time - 100 + 5.0, u = ((T / 7.5) % 1 + 1) % 1, z = mix(-3000, 1500, Math.pow(u, .82)) - 0, w = Math.sin(u * 9);
  return { p: [240 + 46 * Math.sin(u * 7 + 1), 262 + 40 * Math.sin(u * 5 + .4) + 190 * smooth(span(u, .68, .9)), z], s: 150 * smooth(span(u, 0, .08)), h: [.16 * w, .06, 1], u: [.25 * Math.cos(u * 8), 1, -.42], fold: 0, amp: .42 + .3 * Math.sin(u * 13), ph: (S.time - 100) * 9 + 5.75, pose: .05, tint: .3, k: smooth(span(u, .04, .2)) * (1 - smooth(span(u, .86, .99))) };
}
/** the hole it tore: as wide as it was for three seconds, then the flock heals slowly */
const HOLE = (() => { const u = Math.pow(2880 / 4500, 1 / .82), T = u * 7.5; return { T, x: 240 + 46 * Math.sin(u * 7 + 1), y: 262 + 40 * Math.sin(u * 5 + .4) }; })();
const holeOf = S => { const a = (((S.time - 95 - HOLE.T) % 7.5) + 7.5) % 7.5; return a < 3 ? 1 : 1 - .82 * smooth((a - 3) / 2.7) * (1 - smooth(span(a, 6.7, 7.5))); };
/** the one bird, page by page (null: it is somewhere else) */
function oneAt(n, S) {
  const T = S.time;
  if (n === 1) return perched(ONE1[0], ONE1[1], ONE1[2], -1, 0, S);
  if (n === 2) { const [q, k] = batonOf(S), at = s => { const c = ribbonAt(s), i = clamp(s, 0, .9999) * 5, f = Math.floor(i), d = Math.exp(mix(Math.log(RIBBON[f][2]), Math.log(RIBBON[f + 1][2]), smooth(i - f))); return [c[0] * d / D, c[1] * d / D + 26, D - d + 60]; }; const a = at(q), b = at(q + .02), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return { p: a, s: 58 * smooth(span(q, .0, .06)) * smooth(span(1 - q, 0, .06)) * k, h: b.map((x, i) => (x - a[i]) / l), u: [0, .8, .6], fold: 0, amp: .75, ph: T * 9, tint: 0 }; }
  if (n === 6) return hawkOf(S);
  if (n === 7) { const a = clockOf(S)[0] * Math.PI * 2; return { p: [CLOCK[0] + Math.sin(a) * CLOCK[2], CLOCK[1] + Math.cos(a) * CLOCK[2], 10], s: 46, h: [Math.cos(a), -Math.sin(a), .12], u: [0, .35, 1], fold: 0, amp: .8, ph: T * 8.5, tint: .35 }; }
  if (n === 9) return perched(ONE9[0], ONE9[1], ONE9[2], 1, 0, S, 2);
  return null;
}
const AWAY = { 1: 0, 2: [760, 420, 500], 3: [900, 700, 300], 4: [-900, 500, 300], 5: [0, 500, 0], 6: [0, 300, 1500], 7: [-700, 500, 200], 8: [900, 300, 700], 9: [900, 500, 200] };
function oneBetween(a, b, S) {
  let A = oneAt(a, S), B = oneAt(b, S); if (!A && !B) return null; const u = smoother(span(S.t, 0, S.dur)), aw = q => ({ p: AWAY[A ? b : a], s: q.s, h: [.9, .1, .2], u: [0, 1, .3], fold: 0, amp: .9, ph: q.ph });
  A = A || aw(B); B = B || aw(A); const bell = Math.sin(Math.PI * u), fly = smooth(span(S.t, 0, .3)) * (1 - smooth(span(S.t, S.dur - .3, S.dur))), g = (k, d = 0) => mix(A[k] ?? d, B[k] ?? d, u);
  const p = L3(A.p, B.p, u); p[1] += 130 * bell; p[2] += 220 * bell; const dir = [B.p[0] - A.p[0], B.p[1] - A.p[1] + 260 * (1 - 2 * u), (B.p[2] - A.p[2]) * .5], l = Math.hypot(...dir) || 1;
  return { p, s: g('s'), h: L3(L3(A.h, B.h, u), dir.map(x => x / l), fly * .9), u: L3(L3(A.u, B.u, u), [0, 1, .5], fly * .7), fold: g('fold') * (1 - fly), amp: mix(g('amp'), .9, fly), ph: mix(A.ph || 0, S.time * 9, 0) + S.t * 14, pose: g('pose'), head: g('head') * (1 - fly), turn: g('turn') * (1 - fly), tint: g('tint') };
}

/* ---------- words: they land like birds, letter by letter, and fly up again ---------- */
const words = {}, rooms = {};
/** where the words of every page stand (measured once), so that the birds can leave room for them */
function measureRooms() {
  const o = $('#stage').getBoundingClientRect(), k = o.width / 1280 || 1;
  for (const sec of document.querySelectorAll('section')) {
    let list = [...sec.querySelectorAll('h1 span,h2 span,p,.st,.keep')].filter(e => !e.closest('[data-free]')).map(e => { const r = document.createRange(); r.selectNodeContents(e); const q = [...r.getClientRects()].filter(b => b.width > 1); return [Math.min(...q.map(b => b.left)) - o.left, Math.min(...q.map(b => b.top)) - o.top, Math.max(...q.map(b => b.right)) - o.left, Math.max(...q.map(b => b.bottom)) - o.top].map(x => x / k); }).filter(q => isFinite(q[0]));
    for (let again = true; again;) { again = false; for (let i = 0; i < list.length && !again; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j]; if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 20 && Math.max(a[1], b[1]) - Math.min(a[3], b[3]) < 22 && Math.abs(a[0] - b[0]) < 30) { list[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; list.splice(j, 1); again = true; break; } } }
    rooms[sec.dataset.scene] = list.slice(0, 12).map(([l, t, r, b]) => [(l + r) / 2 - 640, 360 - (t + b) / 2, (r - l) / 2, (b - t) / 2 - 2]);
  }
}
function setRooms(S) {
  const F = flock.U, out = !S.settled && S.from && S.t < .45, n = out ? S.from : S.scene, w = S.settled ? 1 : S.intro ? smooth(span(S.t, INTRO - 1, INTRO - .1)) : out ? 1 - smooth(S.t / .45) : smooth(span(S.t, S.dur - 1.25, S.dur - .1)), r = rooms[n] || [];
  r.forEach((q, i) => F.uK.value[i].set(...q)); F.uKn.value = r.length; F.uKw.value.set(w, n === 5 ? 1 : 0, n === 1 || n === 8 ? 10 : 24, 0);
}
function prepare() {
  for (const sec of document.querySelectorAll('section')) {
    const n = +sec.dataset.scene, r = seeded(n * 31), list = words[n] = [];
    for (const el of sec.querySelectorAll('[data-in]')) {
      const big = el.tagName === 'SPAN', parts = big ? split(el) : el.tagName === 'P' ? split(el, 'word') : [el], at = +el.dataset.in, m = parts.length;
      parts.forEach((e, i) => list.push({ e, at: at + (big ? i * .034 : m > 1 ? .28 * i / m : 0), big, x: (r() - .3) * (big ? 70 : 18), y: -(big ? 54 + 50 * r() : 14 + 10 * r()), a: (r() - .5) * (big ? 70 : 10), d: r() * .16, last: '' }));
    }
    list.max = Math.max(.1, ...list.map(q => q.at));
  }
}
function setWords(S) {
  for (const n of [S.scene, S.settled ? 0 : S.from]) {
    if (!n) continue; const list = words[n];
    for (const q of list) {
      let u, out = false; if (n === S.scene) { if (S.settled) u = 1; else if (S.intro) u = span(S.t, q.at, q.at + .5); else { const lim = S.dur - .52, a = n === 1 ? (q.at - 6.65) / (list.max - 6.65) * (lim - .7) + .7 : list.max > lim ? q.at * lim / list.max : q.at; u = span(S.t, a, a + .5); } } else { out = true; u = 1 - span(S.t, q.d, q.d + .42); }
      const e = out ? 1 - (1 - u) * (1 - u) : easeOut(u, 3), o = out ? u : Math.min(1, u * 2.2), k = 1 - e, sw = out ? 0 : Math.sin(u * Math.PI * 2) * (1 - u) * 5 * (q.big ? 1 : 0), key = u >= 1 ? 'x' : u <= 0 ? '0' : k.toFixed(4) + o.toFixed(3) + out;
      if (key === q.last) continue; q.last = key; q.e.style.opacity = o.toFixed(3); q.e.style.transform = u >= 1 ? 'none' : `translate(${(q.x * k).toFixed(1)}px,${(q.y * k * (out ? 1.4 : 1)).toFixed(1)}px) rotate(${(q.a * k + sw).toFixed(2)}deg)`;
    }
  }
}
const put = (e, k, v) => { if (e['_' + k] === v) return; e['_' + k] = v; if (k === 'text') e.textContent = v; else e.style[k] = v; };
/** 0..1: how much of page n is there */
const near = (n, S, a = .9, b = 1.9) => S.settled && S.scene === n ? 1 : S.scene === n ? (S.intro ? 0 : smooth(span(S.t, a, Math.min(b, S.dur)))) : S.from === n ? 1 - smooth(span(S.t, 0, .45)) : 0;

const lookNow = {}, enter = { default: 2.4 };
for (const k in TURNS) if (k !== 'any') { const [a, b] = k.split('-'); enter[a + '>' + b] = TURNS[k].dur; enter[b + '>' + a] = Math.min(2.4, TURNS[k].dur); }
let E = {};
function build(S) {
  const el = id => document.getElementById(id);
  QS.forEach((q, i) => { const c = ribbonAt(q), e = el('w' + i), size = [66, 60, 52, 44][i], at = [[262, 520], [560, 30], [1090, 96], [1124, 232]][i]; e.style.fontSize = size + 'px'; e.style.left = at[0] + 'px'; e.style.top = at[1] + 'px'; e.onclick = () => { S.user.bk = i; S.user.bAt = S.time; S.touch(); }; });
  E = { rk: el('rk'), rn: el('rn'), pass: el('pass'), sn: el('sn'), sec: el('sec'), ans: el('ans'), p7b: el('p7b'), gates: [0, 1, 2, 3].map(i => el('g' + i)) };
  E.gates.forEach((g, i) => { g.style.left = 490 + i * 200 + 'px'; g.style.top = '520px'; g.line = g.querySelector('i'); g.word = g.querySelector('span'); });
  el('cols').innerHTML = COLS.map((c, i) => `<button class="col" data-i="${i}" data-in="${1.5 + i * .06}" style="left:${(640 + c.x * 1.053 - 64).toFixed(1)}px;top:602px"><b>${c.n}만</b> ${c.name}</button>`).join('');
  document.querySelectorAll('.col').forEach(b => { b.onpointerenter = () => { S.user.col = +b.dataset.i; S.touch(); }; b.onpointerleave = () => { S.user.col = -9; S.touch(); }; });
  document.querySelectorAll('.t').forEach(b => b.onclick = () => { S.user.w = +b.dataset.w; S.user.wAt = S.time; S.touch(); });
  el('tasks').innerHTML = TASKS.map((w, i) => `<span class="task" data-in="${1.5 + i * .05}" style="left:${STEP0 + i * STEP - 60}px;top:470px">${w}</span>`).join('');
  el('src').innerHTML = SOURCES.map(l => `<div>${l}</div>`).join('');
  E.pass.onclick = () => { const u = S.user; if (S.time - u.gt < 2.4) return; const g = u.gb; u.ga = g > 3 ? 4 : g; u.gb = g > 3 ? 0 : g + 1; u.gt = S.time; S.touch(); };
  /* hands */
  let drag = null; const pad = el('pad'), u = S.user;
  pad.addEventListener('pointerdown', e => {
    const x = S.x, y = S.y, U_ = S.user; pad.setPointerCapture(e.pointerId);
    if (S.scene === 1) { const t0 = turnOf(S); U_.ta = U_.tb = t0; drag = { x, t0 }; }
    if (S.scene === 4) E.pass.onclick();
    if (S.scene === 5) { const d = ray(x, y, camNow, new V3()), o = eye, a = d.x * d.x + d.z * d.z, b = 2 * (o.x * d.x + o.z * d.z), c = o.x * o.x + o.z * o.z - 520 * 520, k = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a), px = o.x + d.x * k, py = o.y + d.y * k, pz = o.z + d.z * k; const row = Math.round((260 - py + S.time * WELL.V) / WELL.P), ang = Math.atan2(pz, px) - S.time * .012; let col = Math.round(ang / (2 * Math.PI / 22) - (((row % 2) + 2) % 2) * .5); col = ((col % 22) + 22) % 22; U_.cc = col; U_.cr = row; U_.cAt = S.time; S.touch(); }
    if (S.scene === 9) { const wx = x - 640, l = U_.lx; let k = l.findIndex(q => Math.abs(q - wx) < 34); if (k < 0) k = l.findIndex(q => q < -5000); if (k < 0) k = l.map((q, i) => [Math.abs(q - wx), i]).sort((a, b) => a[0] - b[0])[0][1]; U_.hand = 1; if (l[k] < -5000) { U_.lt[k] = S.time; l[k] = gapAt(wx); drag = { k, x }; } else drag = { k, x, moved: 1 }; U_.sk = -1; S.touch(); }
  });
  pad.addEventListener('pointermove', () => { if (!drag) return; const U_ = S.user; if (S.scene === 1 && drag.t0 !== undefined) { U_.ta = U_.tb = clamp(drag.t0 + (S.x - drag.x) / 620 * (drag.t0 > .5 ? (S.x > drag.x ? -1 : 1) : 1)); } if (S.scene === 9 && drag.k !== undefined && Math.abs(S.x - drag.x) > 6) { drag.go = 1; U_.lx[drag.k] = clamp(S.x - 640, -600, 600); } });
  const up = () => { if (drag && S.scene === 1) { const U_ = S.user, a = turnOf(S); U_.ta = a; U_.tb = a < .02 || a > .98 ? Math.round(a) : (drag.t0 > .5 ? (a < .85 ? 0 : 1) : (a > .15 ? 1 : 0)); U_.tt = S.time; S.touch(); } if (drag && drag.go && S.scene === 9) { const U_ = S.user, k = drag.k; U_.sk = k; U_.sf = U_.lx[k]; U_.sa = S.time; U_.lx[k] = gapAt(U_.lx[k]); S.touch(); } drag = null; };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  let hold = false; E.rk.addEventListener('pointerdown', e => { hold = true; E.rk.setPointerCapture(e.pointerId); e.stopPropagation(); });
  E.rk.addEventListener('pointermove', () => { if (!hold) return; const r = clamp(Math.round((S.x - 67) / 352 * 7) + 1, 1, 8); if (r !== S.user.r) { S.user.fp0 = raceFast(S); S.user.rAt = S.time; S.user.r = r; S.touch(); } });
  const off = () => { hold = false; }; E.rk.addEventListener('pointerup', off); E.rk.addEventListener('pointercancel', off);
}
const SOURCES = [
  '비공식 발표 자료. 각 회사·기관과 관계없음. 사실은 2026-12-27 기준, 표기된 출처를 따름.',
  '‘새’는 우리 비유이며 서비스 이름의 뜻은 확인되지 않았다. 화면의 새는 65,536마리.',
  '출처: 네이버 보도자료(국문·영문), 플래텀, 아주프레스, 디지털투데이 영문판, 디지털데일리, 지디넷코리아, 연합뉴스 계열, 메타뉴스. 모두 2026-12.'
];
let camNow = null, late = false;

createStage({
  slug: 'naver-bird', total: 9, intro: INTRO, enter, res: 1.5,
  user: { ta: 1, tb: 1, tt: 0, hAt: -1e9, bk: 0, bAt: -1e9, r: 8, fp0: .3, rAt: 0, ga: 0, gb: 0, gt: -1e9, cc: -9, cr: -99, cAt: -1e9, w: 30, wAt: -1e9, col: -9, lx: [FIRST, -1e4, -1e4, -1e4], lt: [-1e6, 0, 0, 0], hand: 0, sk: -1, sf: 0, sa: 0 },
  init(S) {
    const canvas = $('#gl'); gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(); cam.matrixAutoUpdate = true;
    const c = () => ({ value: new THREE.Color() });
    U = { sTop: c(), sMid: c(), sHor: c(), sGr0: c(), sGr1: c(), sGlow: c(), sG: { value: v() }, uInk: c(), uCoral: { value: hex('#FF6B4A') }, uAmb: c(), uSunC: c(), uSun: { value: new V3() }, uLamp: { value: v() }, uLampC: c(), sDeep: { value: v() }, uEye: { value: new V3() }, uAir: { value: new THREE.Vector2(1e4, 1e4) }, t0: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, uHead: { value: 0 }, uTurn: { value: 0 } };
    const SU = { ...U, uCamW: { value: cam.matrixWorld }, uTan: { value: new THREE.Vector2() }, uSh: { value: new THREE.Vector2() }, uSlit: { value: v() }, uTime: { value: 0 }, uCloud: { value: 0 }, uLine: { value: 1 }, uStars: { value: 0 }, uPx: { value: 1 }, uGrain: { value: .02 }, uLineC: c(), uCloudC: c(), uVig: { value: v() } };
    sky = skyMesh(SU); scene.add(sky);
    flock = new Flock(gl, seeded(7), layout);
    swarm = new THREE.Mesh(swarmGeometry(N - HERO), birdMaterial(U, {}, { uFirst: { value: HERO } })); heroes = new THREE.Mesh(featherGeometry(HERO, 0), birdMaterial(U, { FEATHERS: 1 }, { uFirst: { value: 0 } }));
    const own = () => ({ o0: { value: v() }, o1: { value: v() }, o2: { value: v() }, o3: { value: v() }, uHead: { value: 0 }, uTurn: { value: 0 } });
    one = new THREE.Mesh(featherGeometry(0, 2), birdMaterial(U, { FEATHERS: 1, SOLO: 1 }, own()));
    for (const m of [swarm, heroes, one]) { m.frustumCulled = false; scene.add(m); }
    [U.t0, U.t1, U.t2, U.t3].forEach((u, i) => { u.value = flock.rt.textures[i]; });
    build(S); measureRooms(); prepare(); show = sceneBlocks($('#stage'));
    addEventListener('pointermove', () => { S.user.hAt = S.time; }, { passive: true });
  },
  resize(S) { if (gl) { gl.setPixelRatio(S.res); gl.setSize(1280, 720, false); } },
  reset(S) { late = S.active && S.scene === 9 && S.from > 0 && !S.user.hand; },
  draw(S) {
    if (late) { late = false; S.user.lt[0] = S.time + S.dur - S.t + 2; S.touch(); } // two seconds after we arrive the first line comes down by itself
    show(S); setWords(S);
    const t = S.t, F = flock.U, n = S.scene, from = S.settled ? 0 : S.from, intro = S.intro && !S.settled;
    F.uT.value = S.time; F.ut.value = t; F.uIn.value = intro ? Math.max(t, 1e-4) : 0;
    /* camera */
    let c; const base = SCENES[n].cam(S);
    if (intro) {
      const o = smoother(span(t, 4.95 + HOLD, 6.45 + HOLD)), pre = SCENES[1].cam({ ...S, user: { ...S.user, ta: 0, tb: 0 } }); c = { ...base };
      c.yaw = mix(pre.yaw, base.yaw, o); const dip = Math.sin(Math.PI * o);
      c.dist = D - 260 * dip; c.f = D - 330 * dip; c.roll = -.05 * dip;
      const a = smoother(span(t, 1.0, 2.0)); c.shift = mix(-40, base.shift, a);
    } else if (from) { const e = smoother(S.p), A = SCENES[from].cam(S); c = {}; for (const k in base) c[k] = mix(A[k], base[k], e); const b = Math.sin(Math.PI * S.p) ** 2; c.roll += .05 * b * (n % 2 ? 1 : -1); if (from !== 5 && n !== 5) c.dist -= 170 * b; } else c = base;
    camNow = c; aim(c); setRooms(S);
    /* light and air */
    const look = from ? lerpLook(SCENES[from].look, SCENES[n].look, smoother(S.p), lookNow) : SCENES[n].look, sk = sky.material.uniforms;
    if (from && from + n === 17) daybreak(look, Math.sin(Math.PI * S.p) ** 1.5);
    for (const k of ['sTop', 'sMid', 'sHor', 'sGr0', 'sGr1', 'sGlow', 'uInk', 'uAmb', 'uSunC', 'uLampC']) U[k].value.setRGB(...look[k]);
    U.sG.value.set(...look.sG); U.sDeep.value.set(...look.sDeep); sk.uSlit.value.set(...look.uSlit); U.uSun.value.set(Math.sin(look.sG[0]), look.sG[1] + .12, -Math.cos(look.sG[0])).normalize(); U.uAir.value.set(...look.uAir); U.uLamp.value.set(...look.uLamp);
    sk.uLineC.value.setRGB(...look.uLineC); sk.uCloudC.value.setRGB(...look.uCloudC); sk.uVig.value.set(...look.uVig); sk.uCloud.value = look.uCloud; sk.uLine.value = look.uLine; sk.uStars.value = look.uStars; sk.uTime.value = S.time;
    { const w = n === 1 ? (from ? smoother(S.p) : 1) : from === 1 ? 1 - smoother(S.p) : 0; if (w) U.sG.value.x += w * (Math.PI / 2 - .1 - SCENES[1].look.sG[0]) * (intro ? 1 - smoother(span(t, 4.95 + HOLD, 6.45 + HOLD)) : 1 - turnOf(S)); }
    /* pointer as a hawk */
    ray(S.x, S.y, c, F.uRay.value); const idle = S.time - S.user.hAt; F.uHawk.value.set(idle < 0 ? 0 : (1 - smooth((idle - .5) / 1.6)) * (intro || (n === 8 && S.x > 650) ? 0 : 1), 120, 0, 0); // the columns of page 8 are a count: nobody leaves its place
    /* the flock */
    F.u1.value.x = intro ? smoother(span(t, 5.3 + HOLD, 6.6 + HOLD)) : turnOf(S);
    const u = S.user, sl = S.time / RACE + .77, fa = raceFast(S), bt = batonOf(S), ck = clockOf(S);
    F.u2.value.set(bt[0], bt[1], ck[0], 0); F.u3.value.set(sl - Math.floor(sl), fa - Math.floor(fa), .35 + .65 * u.r / 8, 0); F.u4.value.set(u.ga, u.gb, u.gt, u.col); F.u5.value.set(u.cc, u.cr, u.cAt, 0); { const l = u.lx.slice(); if (u.sk >= 0) l[u.sk] = mix(u.sf, l[u.sk], easeOut((S.time - u.sa) / .45)); F.uLx.value.set(...l); } F.uLt.value.set(...u.lt);
    if (n === 6 || from === 6) { const h = hawkOf(S); F.uHk.value.set(h.p[0], h.p[1], h.p[2], h.k); F.uHo.value.set(HOLE.x, HOLE.y, holeOf(S), 0); }
    if (intro) { F.uW.value.set(3.35, 1.35, .5, .7); F.uSweep.value.set(0, 0, 1, 700); F.uC.value.set(0, 230, 0, 0); F.uAx.value.set(0, 1, 0, 0); F.uArc.value.set(0, 60, 0, 1); F.uNo.value.set(70, .005, 0, 0); F.uPuff.value = 0; flock.render(0, 1); }
    else if (from) { const q = TURNS[from + '-' + n] || TURNS[n + '-' + from] || TURNS.any; F.uW.value.set(0, S.dur, q.spread * S.dur / q.dur, q.share); F.uSweep.value.set(...q.sweep); F.uC.value.set(...q.c, q.ex); F.uAx.value.set(...q.ax); F.uArc.value.set(...q.arc); F.uNo.value.set(...q.no); F.uPuff.value = q.puff || 0; flock.render(from, n); }
    else flock.render(-1, n);
    setOne(one, intro ? oneInIntro(t, S) : from ? oneBetween(from, n, S) : oneAt(n, S));
    /* words that follow the picture */
    if (n === 3 || from === 3) { put(E.rk, 'transform', `translateX(${((u.r - 1) / 7 * 352).toFixed(1)}px)`); put(E.rn, 'text', String(u.r)); }
    if (n === 4 || from === 4) { const g = gateOf(S), k = near(4, S, .6, 1.9); E.gates.forEach((e, i) => { const on = smooth(span(k, i * .14, .55 + i * .14)); put(e.line, 'transform', `scaleY(${on.toFixed(4)})`); put(e.word, 'opacity', on.toFixed(3)); put(e, 'transform', `translateX(${(-440 * pastOf(S)).toFixed(1)}px)`); }); put(E.pass, 'transform', `translateX(${(u.gb > 3 ? -440 : g * 200).toFixed(1)}px)`); put(E.pass, 'visibility', S.time - u.gt < 2.4 ? 'hidden' : 'inherit'); put(E.pass.firstChild, 'text', u.gb > 3 ? '처음부터 다시' : '눌러서 보내 주기'); }
    if (n === 7 || from === 7) { const a = S.time - u.wAt, on = a >= 0 && a < u.w + 1.5; put(E.sec, 'visibility', on ? 'inherit' : 'hidden'); put(E.sec, 'opacity', near(7, S).toFixed(3)); put(E.ans, 'visibility', on ? 'hidden' : 'inherit'); put(E.sn, 'text', String(on ? Math.min(u.w, Math.floor(a)) : 0)); put(E.p7b, 'text', on ? (a < u.w ? '지금 기다리는 중' : '여기까지가 한 번의 답') : '답 하나를 기다린 시간'); }
    swarm.visible = heroes.visible = !(intro && t < 1.04);
    gl.clear(); gl.render(scene, cam);
  }
});
