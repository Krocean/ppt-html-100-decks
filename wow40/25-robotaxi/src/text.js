/* The thin writing. It stands up from the road when a scan has passed, and lies down again before the next one. */
import * as THREE from 'three';
import { span, smooth, clamp, mix } from './stage.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const put = (el, s) => { if (el.__t !== s) { el.__t = s; el.textContent = s; } }, v = new THREE.Vector3();
const PINS = [[-1.3, 0, 18, 0], [1.4, -100, -20, 2], [-1.45, 0, 24, 4], [-.1, -50, 0, 30], [-.1, -50, 0, -36], [.9, 0, 26, -6], [1.1, 0, 34, -16]];   // where each week is written: angle on its ring, anchor, offset
let secs, sls, K, nks, marks, weeks, S0;
export function buildText(S, k) {
  K = k; S0 = S;
  secs = $$('section').map(s => ({ n: +s.dataset.scene, els: [...s.querySelectorAll('.a')] }));
  const hold = el => ['touchstart', 'touchend', 'pointerdown', 'pointermove', 'wheel'].forEach(e => el.addEventListener(e, q => { if (e !== 'wheel') q.stopPropagation(); }, { passive: true }));
  sls = $$('.sl').map(el => { const tr = el.querySelector('.tr'), h = tr.querySelector('i'), o = { el, tr, h, key: el.dataset.key, lo: +el.dataset.min, hi: +el.dataset.max, st: +el.dataset.step || 0 }; let on = false;
    const at = e => { const r = tr.getBoundingClientRect(); let u = clamp((e.clientX - r.left) / r.width) * (o.hi - o.lo) + o.lo; if (o.st) u = Math.round(u / o.st) * o.st; S.user[o.key] = u; S.touch(); };
    tr.addEventListener('pointerdown', e => { on = true; tr.setPointerCapture(e.pointerId); at(e); }); tr.addEventListener('pointermove', e => on && at(e)); tr.addEventListener('pointerup', () => { on = false; }); tr.addEventListener('pointercancel', () => { on = false; }); hold(tr); return o; });
  $$('#s2tog button').forEach(b => b.addEventListener('click', () => { S.user[b.dataset.k] = S.user[b.dataset.k] ? 0 : 1; b.blur(); S.touch(); }));
  $$('#s4tog button').forEach(b => b.addEventListener('click', () => { S.user.kind = +b.dataset.kind; b.blur(); S.touch(); }));
  $$('button').forEach(hold);
  $('#stage').addEventListener('pointerdown', () => { if (S.scene !== 7) return; S.user.hx = (S.x / 1280 - .5) * 26; S.user.hy = clamp((.62 - S.y / 720) * 20 + 3, .5, 18); S.touch(); });
  marks = $$('.mk'); nks = $$('.nk'); weeks = K.WEEKS.map(([yr, n, d, s], i) => { const e = document.createElement('div'); e.className = 'wk a'; e.innerHTML = `<b>${s}</b>${d}`; $('#s3m').appendChild(e); return e; });
  secs[2].els = secs[2].els.filter(e => !e.classList.contains('wk'));
}
/* The light keeps clear of the writing: the boxes of a page's text, measured once, padded and merged. */
const QK = { 1: .5, 7: .3, 9: .36 }, zones = {};
function boxes(n) {
  if (zones[n]) return zones[n]; const z = [];
  for (const el of secs[n - 1].els) { const w = el.offsetWidth, h = el.offsetHeight; if (!w) continue; let r = [el.offsetLeft - 8, el.offsetTop - 5, el.offsetLeft + w + 8, el.offsetTop + h + 5]; for (let i = z.length - 1; i >= 0; i--) { const q = z[i], gap = Math.max(q[0], r[0]) - Math.min(q[2], r[2]), gy = Math.max(q[1], r[1]) - Math.min(q[3], r[3]); if (gap < 0 && gy < 14 && Math.abs(q[2] - q[0] - r[2] + r[0]) < 170) { r = [Math.min(q[0], r[0]), Math.min(q[1], r[1]), Math.max(q[2], r[2]), Math.max(q[3], r[3])]; z.splice(i, 1); } } z.push(r); }
  return zones[n] = z;
}
const ROADWORDS = [[538, 84, 746, 262], [490, 284, 850, 332], [436, 332, 904, 402]];   // page 1: where the painted title stands in the picture
export function quiet(A, B, on, uQ, uW) {
  let k = 0; for (const n of A === B ? [A] : [A, B]) { const w = on(n) * (1 - (QK[n] ?? .1)); if (w > .003) for (const r of boxes(n)) if (k < uQ.length) { uQ[k].set(r[0], r[1], r[2], r[3]); uW[k++] = w; } }
  { const w = on(1) * .96; if (w > .003 && (A === 1 || B === 1)) for (const r of ROADWORDS) { uQ[k].set(r[0], r[1], r[2], r[3]); uW[k++] = w; } }
  if (A === 3 || B === 3) for (const e of weeks) { const o = +e.style.opacity; if (o > .01 && k < uQ.length && e.__p) { const x = e.__p[0] + e.__p[2] / 100 * 92, y = e.__p[1]; uQ[k].set(x - 3, y - 24, x + 94, y + 24); uW[k++] = o * .9; } }
  if (A === 2 || B === 2) for (const e of marks) { const o = +e.style.opacity; if (o > .01 && k < uQ.length && e.__p) { uQ[k].set(e.__p[0] - 20, e.__p[1] - 9, e.__p[0] + 20, e.__p[1] + 9); uW[k++] = o * .85; } }
  return k;
}
function pin(el, cam, x, y, z, o, ax = 0, dx = 0, dy = 0) { v.set(x, y, z).project(cam); const vis = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 ? o : 0; el.style.opacity = vis.toFixed(3); el.__p = [(v.x * .5 + .5) * 1280 + dx, (.5 - v.y * .5) * 720 + dy, ax]; if (vis > 0) el.style.transform = `translate(${((v.x * .5 + .5) * 1280 + dx).toFixed(1)}px,${((.5 - v.y * .5) * 720 + dy).toFixed(1)}px) translate(${ax}%,-50%)`; }
export function drawText(S, { A, B, u, cam, on }) {
  const U = S.user;
  for (const { n, els } of secs) { if (n !== A && n !== B) continue;
    els.forEach((el, i) => { let k = 1;
      if (S.intro) k = smooth(span(S.t, 5.7 + i * .16, 6.25 + i * .16)); else if (A !== B) k = n === A ? 1 - smooth(span(u, i * .02, .17 + i * .02)) : smooth(span(u, .64 + i * .03, .80 + i * .03));
      if (el.__k === k) return; el.__k = k; el.style.opacity = (k * k).toFixed(3); el.style.transform = k >= 1 ? 'none' : `perspective(700px) translateY(${((1 - k) * 26).toFixed(1)}px) rotateX(${((1 - k) * 84).toFixed(1)}deg)`; }); }
  for (const o of sls) { const x = ((U[o.key] - o.lo) / (o.hi - o.lo) * 100).toFixed(2) + '%'; if (o.__x !== x) { o.__x = x; o.h.style.left = x; } }
  if (A === 2 || B === 2) {
    $$('#s2tog button').forEach(b => b.classList.toggle('on', !!U[b.dataset.k])); const f = U.fog, nt = U.night;
    let c = 0, h = 0; K.THINGS.forEach((o, i) => { const L = U.lidar * (f ? Math.exp(-((o.d / 30) ** 2)) : 1), C = U.cam * (nt ? Math.exp(-((o.d / 17) ** 2)) : 1) * (f ? Math.exp(-((o.d / 15) ** 2)) : 1); const w = L > .3 || C > .3; if (w) c++; if (w || U.radar) h++; }); put($('#s2cnt b'), String(c)); put($('#s2has'), String(h));
    marks.forEach(m => { const r = +m.dataset.r, a = 1.02; pin(m, cam, Math.sin(a) * r, 0, -Math.cos(a) * r, on(2), -50); }); }
  else marks.forEach(m => { if (m.style.opacity !== '0') m.style.opacity = '0'; });
  if (A === 3 || B === 3) { const o3 = on(3), top = K.yearY(mix(2023.8, 2027, U.year)) + .1; weeks.forEach((e, i) => { const [yr, n] = K.WEEKS[i], r = n * K.RK, y = K.yearY(yr), [a, ax, dx, dy] = PINS[i]; const ca = Math.atan2(cam.position.x, cam.position.z), q = Math.PI - ca + a; pin(e, cam, Math.sin(q) * r, y, -Math.cos(q) * r, o3 * smooth(span(top, y - .4, y + .1)), ax, dx, dy); }); }
  if (A === 6 || B === 6) nks.forEach((e, i) => { const s = 16 + i * K.STEP; if (i) pin(e, cam, -4, s * K.RISE / K.STEP + 17.4, -s, on(6), -50, 0, -22); else pin(e, cam, -4, s * K.RISE / K.STEP - 3.4, -s, on(6), -50); }); else nks.forEach(e => { if (e.style.opacity !== '0') e.style.opacity = '0'; });
  if (A === 4 || B === 4) { const [h, w] = K.claims(S), mi = Math.round(2530 * U.miles); put($('#s4a'), String(h)); put($('#s4b'), String(w)); put($('#s4k'), U.kind ? '대인' : '대물'); $$('#s4tog button').forEach(b => b.classList.toggle('on', +b.dataset.kind === (U.kind | 0))); put($('#s4mi'), `${mi.toLocaleString('en-US')}만 마일: 사람 ${U.miles < .995 ? '약 ' : ''}${Math.round(h * U.miles)}, 웨이모 ${U.miles < .995 ? '약 ' : ''}${Math.round(w * U.miles)}${U.miles < .995 ? ' (우리 계산)' : ''}`); }
  if (A === 8 || B === 8) { const g = K.GJ[Math.round(U.cal)]; put($('#s8n'), String(g[0])); put($('#s8k'), g[2]); put($('#s8w'), g[1]); }
  if (A === 9 || B === 9) { put($('#s9n b'), String(Math.round(U.limit))); put($('#s9live b'), Math.max(0, Math.round((S.time - 40) * 18.63)).toLocaleString('en-US')); }
}
