import { createStage, sceneBlocks, split, span, smoother, smooth, mix, clamp, easeOut, backOut, hash } from './stage.js';
import { World } from './world.js';
import { pack } from './actors.js';
import { rest1, opening, sunAt, quoteSide, INTRO, SUN, SUND, HZ } from './opening.js';
import * as SC from './scenes.js';
import { TURN, DUR } from './turns.js';
import { CHO, JUNG, JONG } from './letters.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const REST = [null, rest1, SC.rest2, SC.rest3, SC.rest4, SC.rest5, SC.rest6, SC.rest7, SC.rest8, SC.rest9];
const enter = { default: 2.4 }; for (const k in DUR) { enter[k] = DUR[k]; const [a, b] = k.split('>'); enter[b + '>' + a] = Math.round(DUR[k] * .66 * 100) / 100; }
let W, show, S0, T = [], dials = [], grab = null, inkN = -1;

/* ---------- the words: letters stand up, drop or roll like the blocks do ---------- */
function gather() { T = $$('section').map(sec => { const n = +sec.dataset.scene, items = []; [...sec.children].forEach(el => { if (el.id === 'ink' || el.id === 'dial' || el.getAttribute('aria-label')) return; if (el.dataset.fx) items.push({ el, fx: el.dataset.fx, ch: split(el) }); else items.push({ el, fx: 'line' }); }); return { n, items, u: -1 }; }); }
function words(n, t, rev) { // t: seconds since this page's words began to come in (or a big number)
  const p = T[n - 1]; if (!p || p.u === t) return; p.u = t;
  p.items.forEach((it, k) => {
    if (it.fx === 'line') { const u = easeOut(span(t, .12 + k * .05, .55 + k * .05), 3); it.o = u; it.el.style.opacity = u; it.el.style.transform = u >= 1 ? 'none' : `translateY(${((1 - u) * 22).toFixed(1)}px)`; return; }
    it.ch.forEach((c, i) => { const a = i * .026, u = span(t, a, a + .42), e = u >= 1 ? 1 : backOut(u, 1.9); let tr = 'none';
      if (u < 1) tr = it.fx === 'stand' ? `rotate(${((1 - e) * -92).toFixed(1)}deg)` : it.fx === 'drop' ? `translateY(${((1 - e) * -90).toFixed(1)}px) scaleY(${(1 + (1 - u) * .5).toFixed(3)})` : `translateX(${((1 - e) * 130).toFixed(1)}px) rotate(${((1 - e) * 180).toFixed(1)}deg)`;
      c.style.transformOrigin = it.fx === 'stand' ? '0% 88%' : '50% 60%'; c.style.transform = tr; c.style.opacity = u <= 0 ? 0 : Math.min(1, u * 4); });
  });
}
/* ---------- small live readings ---------- */
const setText = (el, s) => { if (el.__t !== s) { el.__t = s; el.innerHTML = s; } };
const ORG = ['혀뿌리가 목구멍을<br>막는 모양', '혀끝이 윗잇몸에<br>붙는 모양', '입 모양', '이 모양', '목구멍 모양'];
function live(S) {
  const U = S.user, on = n => S.scene === n || S.from === n;
  if (on(1)) { const [am, w] = quoteSide(sunAt(S)[0]), q = $('#q1'); q.style.opacity = am * (T[0].items[0].o ?? 1); const pos = w ? 'translateX(-682px)' : 'none'; if (q.__p !== pos) { q.__p = pos; [...q.children].forEach(c => { c.style.transform = pos; }); } }
  if (on(3)) { setText($('#org'), ORG[U.j]); [...$('#keys').children].forEach((b, i) => { b.className = i === U.j ? 'on' : ''; }); }
  if (on(4)) setText($('#vow'), SC.vowelName(S));
  if (on(5)) {
    const f = SC.dial(S), p = SC.pick(f), c = SC.code(p); setText($('#nth'), `지은 글자는 그 가운데<br>${(c + 1).toLocaleString('en-US')}번째`);
    const [x, y] = W.toScreen(SC.DX, SC.DY, 22), vis = S.scene === 5 ? (S.from ? smooth(span(S.t, S.dur - .55, S.dur)) : 1) : 1 - smooth(span(S.t, 0, .16)); $('#dial').style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${mix(.7, 1.03, vis).toFixed(3)})`; $('#dial').style.opacity = vis;
    dials.forEach((d, i) => { const a = -f[i] * d.step; if (d.a !== a) { d.a = a; d.el.style.transform = `rotate(${a.toFixed(2)}deg)`; } if (d.p !== p[i]) { if (d.p !== undefined) d.sp[d.p].className = ''; d.sp[p[i]].className = 'on'; d.p = p[i]; } });
  }
  if (on(6)) setText($('#hn'), U.house === 10 ? '기와집 열 채 = 1만 원' : `기와집 ${U.house}채 = ${(U.house * 1000).toLocaleString('en-US')}원 (우리 계산)`);
  if (on(7)) { const [ox, oy] = SC.plate(S), q = `translate(${(ox / 2).toFixed(1)}px,${(-oy / 2).toFixed(1)}px)`; $$('.hole i').forEach(e => { if (e.__q !== q) { e.__q = q; e.style.transform = q; } }); }
  if (on(8)) { let n = 0; for (let i = 0; i < 6; i++) n += U.six >> i & 1; setText($('#six'), n ? `지금은 점 ${n}개, 64가지 가운데 하나` : '지금은 빈칸, 이것도 64가지 가운데 하나'); }
  if (on(9)) { const L = U.ink, k = L.length * 1e4 + (L.length ? L[L.length - 1].length : 0); if (k !== inkN) { inkN = k; $('#ink path').setAttribute('d', L.map(p => { let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`; return p.length === 2 ? d + 'l.1 0' : d; }).join('')); } $('#ink').style.opacity = S.scene === 9 ? (S.from ? span(S.t, S.dur - .4, S.dur) : 1) : 1 - span(S.t, 0, .3); $('#wipe').style.visibility = L.length ? 'inherit' : 'hidden'; }
}

/* ---------- hands ---------- */
function hands(S) {
  const cv = $('#stage'), U = S.user, tag = () => performance.now();
  const free = e => S.settled && !/^(BUTTON|A)$/.test(e.target.tagName);
  window.addEventListener('pointerdown', e => {
    if (!free(e)) return; const [x, y] = W.toPaper(S.x, S.y), z = S.scene;
    if (z === 1) { const [sx, sy] = sunAt(S); if (Math.hypot(x - sx, y - sy) < SUND * .62) { grab = { k: 'sun', dx: x - sx, dy: y - sy }; U.sx = sx; U.sy = sy; U.auto = -1; } }
    if (z === 3) { const gx = x - SC.JX, gy = y - SC.JY; if (gx > -30 && gy > -30 && gx < SC.JS + 30 && gy < SC.JS + 30) { U.gP = [U.j, U.g]; U.g = (U.g + 1) % SC.GROW[U.j].length; U.gA = S.time; S.touch(); } }
    if (z === 4) {
      const [px, py] = W.toPaper(S.x, S.y, 90), D = SC.dotState(S); let hit = -1; D.forEach((d, i) => { if (Math.hypot(px - d.X, py - d.Y) < 100) hit = i; });
      if (hit >= 0) { const d = U['d' + (hit + 1)]; grab = { k: 'dot', i: hit, dx: px - D[hit].X, dy: py - D[hit].Y }; d.x = D[hit].X; d.y = D[hit].Y; d.side = 0; d.at = -99; }
      else { const a = SC.barAngle(S), dx = px - SC.BX, dy = py - SC.BY, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(u) < 350 && Math.abs(v) < 95) { U.rot++; U.rA = S.time; S.touch(); } }
    }
    if (z === 5) { const dx = x - SC.DX, dy = y - SC.DY, r = Math.hypot(dx, dy); if (r > 130 && r < 356) { const i = r > 282 ? 2 : r > 212 ? 1 : 0; grab = { k: 'dial', i, a: Math.atan2(dy, dx), f: U.f[i], moved: 0, r, dx, dy }; U.fp = [...U.f]; U.fA = -99; } }
    if (z === 7) grab = { k: 'plate', x: x - U.ox, y: y - U.oy };
    if (z === 8) { const i = SC.SIX.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 96); if (i >= 0) { U.six ^= 1 << i; U.xI = i; U.xA = S.time; S.touch(); } else if (x > SC.MX - 20 && x < SC.MX + SC.MS + 20 && y > SC.MY - 20 && y < SC.MY + SC.MS + 20) { U.mm = 1 - U.mm; U.mA = S.time; S.touch(); } }
    if (z === 9 && Math.abs(x - SC.QX) < SC.QS / 2 - 16 && Math.abs(y - SC.QY) < SC.QS / 2 - 16) { grab = { k: 'ink' }; U.ink.push([Math.round(S.x), Math.round(S.y)]); if (U.ink.length > 40) U.ink.shift(); }
  });
  window.addEventListener('pointermove', () => {
    if (!grab || !S.settled) return; const [x, y] = W.toPaper(S.x, S.y, grab.k === 'dot' ? 90 : 0);
    if (grab.k === 'sun') { U.sx = clamp(x - grab.dx, -600, 600); U.sy = clamp(y - grab.dy, HZ + 90, 330); }
    if (grab.k === 'dot') { const d = U['d' + (grab.i + 1)]; d.x = clamp(x - grab.dx, -580, 600); d.y = clamp(y - grab.dy, -330, 330); }
    if (grab.k === 'dial') { let a = Math.atan2(y - SC.DY, x - SC.DX) - grab.a; a = Math.atan2(Math.sin(a), Math.cos(a)); grab.moved = Math.max(grab.moved, Math.abs(a)); const w = String.fromCharCode(0xac00 + SC.code(SC.pick(U.f))); U.f[grab.i] = grab.f + a * 180 / Math.PI / dials[grab.i].step; U.fp = [...U.f]; swap(S, w); }
    if (grab.k === 'plate') { U.ox = U.oP[0] = clamp(x - grab.x, -96, 96); U.oy = U.oP[1] = clamp(y - grab.y, -70, 70); }
    if (grab.k === 'ink') { const L = U.ink[U.ink.length - 1], q = L.length; const cx = clamp(S.x, 640 + SC.QX - SC.QS / 2 + 24, 640 + SC.QX + SC.QS / 2 - 24), cy = clamp(S.y, 360 - SC.QY - SC.QS / 2 + 24, 360 - SC.QY + SC.QS / 2 - 24); if (Math.hypot(L[q - 2] - cx, L[q - 1] - cy) > 4 && q < 500) L.push(Math.round(cx), Math.round(cy)); }
  });
  const up = () => {
    if (!grab) return;
    if (grab.k === 'dot') { const d = U['d' + (grab.i + 1)], a = SC.barAngle(S), dx = d.x - SC.BX, dy = d.y - SC.BY, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a); if (Math.abs(u) < 330 && Math.abs(v) < 215) { d.side = v < 0 ? 1 : -1; d.at = S.time; } else d.side = 0; }
    if (grab.k === 'dial') { const w = String.fromCharCode(0xac00 + SC.code(SC.pick(U.f))), i = grab.i; U.fp = [...U.f]; if (grab.moved < .03) { const st = dials[i].step; U.f[i] = Math.round(U.f[i] + (90 - Math.atan2(grab.dy, grab.dx) * 180 / Math.PI + 540) % 360 / st - 180 / st); } else U.f[i] = Math.round(U.f[i]); U.fA = S.time; swap(S, w); }
    grab = null; S.touch();
  };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  [...$('#keys').children].forEach((b, i) => b.addEventListener('click', () => { if (i === U.j) return; U.gP = [U.j, U.g]; U.jP = U.j; U.j = i; U.g = 0; U.jA = U.gA = S.time; S.touch(); b.blur(); }));
  $$('#hb button').forEach(b => b.addEventListener('click', () => { const n = clamp(U.house + +b.dataset.h, 0, 10); b.blur(); if (n === U.house) return; U.hP = U.house; U.house = n; U.hA = S.time; S.touch(); }));
  $('#wipe').addEventListener('click', e => { U.ink = []; e.target.blur(); S.touch(); });
}
function swap(S, was) { const now = String.fromCharCode(0xac00 + SC.code(SC.pick(S.user.f))); if (now !== was) { S.user.sw = was; S.user.sA = S.time; } }

S0 = createStage({
  slug: 'hangul-100', total: 9, intro: INTRO, enter,
  user: { sx: SUN[0], sy: SUN[1], auto: 0, j: 0, jP: 0, jA: -99, g: 0, gP: [0, 0], gA: -99, rot: 0, rA: -99, d1: { x: 100, y: 0, side: 1, at: -99 }, d2: { x: SC.LOOSE[0], y: SC.LOOSE[1], side: 0, at: -99 }, f: [9, 8, 4], fp: [9, 8, 4], fA: -99, sw: '', sA: -99, house: 10, hP: 10, hA: -99, ox: 50, oy: -34, oP: [50, -34], oA: -99, six: 63, xI: -1, xA: -99, mm: 1, mA: -99, ink: [] },
  init(S) {
    W = new World($('#gl')); show = sceneBlocks($('#stage'));
    $('#keys').innerHTML = SC.BASIC.map(c => `<button aria-label="${c}">${c}</button>`).join('');
    [[CHO, 178, 32], [JUNG, 247, 32], [JONG, 318, 30]].forEach(([L, r, z]) => { const el = document.createElement('div'), st = 360 / L.length; el.innerHTML = L.map((c, i) => `<span style="font-size:${c ? z : 20}px;transform:rotate(${(i * st).toFixed(2)}deg) translateY(${-r}px)">${c || '없음'}</span>`).join(''); $('#dial').appendChild(el); dials.push({ el, sp: [...el.children], step: st }); });
    gather(); hands(S);
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    show(S); let f; const U = S.user; if (S.scene === 1 && U.auto >= 0) { if (S.intro && !S.settled) U.auto = 0; else if (S.settled && (!U.auto || U.auto > S.time + .1)) U.auto = S.time; } // the moment the picture came to rest
    if (S.settled || (!S.from && !S.intro)) { f = REST[S.scene](S); words(S.scene, 1e3); }
    else if (S.intro) { f = opening(S.t, S); words(1, S.t - 6.2); }
    else {
      const fw = S.scene > S.from, a = fw ? S.from : S.scene, b = fw ? S.scene : S.from, k = a + '>' + b, D = DUR[k], t = fw ? S.t : D * (1 - S.t / S.dur);
      f = TURN[k](REST[a](S), REST[b](S), t, S); const o = 1 - span(t, 0, .42); words(a, o >= 1 ? 1e3 : o * 1.0); words(b, t >= D ? 1e3 : (t - (D - (b === 5 ? .98 : 1.12))));
    }
    if (f.mult) pack(f.mult, W.mult, 14); f.view.useMult = !!(f.mult && f.mult.length);
    if (f.flat) pack(f.flat, W.flat, 14); f.view.useFlat = !!(f.flat && f.flat.length);
    pack(f.list, W.data); W.render(f.view, S.time); live(S);
  }
});
