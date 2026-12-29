// Ink on the floor: it floats, so it arrives with a wave, leaves by sinking, and bobs when the floor is touched.
import { split, span, smooth, clamp, W as SW } from './stage.js';
import * as K from './world.js';
export function panels(S, W) {
  const $ = (n, s) => document.querySelector(`[data-scene="${n}"] ${s}`), secs = [...document.querySelectorAll('section')], bits = [];
  const add = (n, el, x, y, z) => bits.push({ n, el, x, y, last: '', lo: -1, rail: z });
  secs.forEach((sec, i) => {
    const n = i + 1; [...sec.children].forEach(el => {
      if (el.classList.contains('rail') || el.classList.contains('at')) { add(n, el, 0, 0, el.classList.contains('at') ? 2 : 1); return; }
      const host = [el];
      host.forEach(h => { const num = h.querySelector('.num'); if (num) num.style.display = 'inline-block'; (h === el ? split(h, h.tagName === 'H2' ? 'char' : 'word') : [h]).forEach(s => { let x = s.offsetWidth / 2, y = 10, o = s; while (o && o !== sec) { x += o.offsetLeft; y += o.offsetTop; o = o.offsetParent; } add(n, s, x, y, 0); }); if (num) h.removeAttribute('aria-label'); });
    });
  });
  // the first word of a number that changes is one span: keep hold of it
  const live = {}; document.querySelectorAll('.num[data-k]').forEach(e => { live[e.dataset.k] = e.firstElementChild || e; }); const say = (k, v) => { const e = live[k]; if (e && e.__v !== v) { e.__v = v; e.textContent = v; } };
  const at = {}; bits.filter(b => b.rail === 2).forEach(b => { at[b.el.dataset.k] = b; b.wx = b.wy = 0; b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; b.mid = b.el.classList.contains('mid'); });
  const pin = (k, x, y, z, dx = 0, dy = 0) => { const b = at[k], q = W.project(x, y, z); b.wx = q[0] + dx - (b.mid ? b.w / 2 : 0); b.wy = q[1] + dy; };
  const rails = {}; document.querySelectorAll('.rail').forEach(e => { rails[e.dataset.k] = { e, knob: e.querySelector('s'), x: parseFloat(e.style.left), y: parseFloat(e.style.top), w: parseFloat(e.style.width) }; });
  const railOf = { 6: 'price', 7: 'rootg', 8: 'bend' }, get = k => k === 'rootg' ? (S.user.rootg - .1) / .9 : S.user[k], set = (k, v) => { v = clamp(v); S.user[k] = k === 'rootg' ? .1 + .9 * v : v; };

  /* touching */
  let grab = null;
  const spot = () => { const r = document.documentElement; void r; return [S.x, S.y]; };
  addEventListener('pointerdown', () => {
    const [x, y] = spot(), P = W.world(); if (!P || !S.settled) return; grab = null; const n = S.scene, rk = railOf[n];
    if (rk) { const r = rails[rk]; if (x > r.x - 24 && x < r.x + r.w + 24 && y > r.y - 18 && y < r.y + 46) { grab = { rail: rk }; move(); return; } }
    if (n === 5) { let best = 60; S.user.pts.forEach((p, i) => { const w = K.solve(S.user.pts), q = W.project(p[0], p[1], K.hillAt(S.user.pts, w, p[0], p[1])), d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; grab = { pt: i, z: K.hillAt(S.user.pts, w, p[0], p[1]) }; } }); if (grab) return; }
    if (n === 4) { const q = W.project(P.bx, P.by, P.bz); if (Math.hypot(q[0] - x, q[1] - y) < 90) { grab = { ball: 1 }; return; } }
    if (n === 3) { const w = W.pick(x, y); let hit = -1; K.PITS.forEach((q, i) => { if (Math.hypot(w[0] - q[0], w[1] - q[1]) < q[2] * 1.05) hit = i; }); if (hit >= 0) { const to = S.user.pit[hit] > .5 ? 0 : 1; grab = { pit: hit }; anim = { i: hit, a: S.user.pit[hit], b: to, t: S.time }; return; } }
    const w = W.pick(x, y); if (w[2] && Math.abs(w[0]) < 11 && Math.abs(w[1]) < 11) { S.user.rip = [...S.user.rip.filter(r => S.time - r[2] < 7), [w[0], w[1], S.time]].slice(-3); S.touch(); }
  });
  let anim = null; const veil = {}, hidden = new Map(); bits.forEach(b => { const h = b.el.closest('[data-hide]'); if (h) hidden.set(b, h.dataset.hide); });
  const move = () => {
    if (!grab) return; const [x, y] = spot();
    if (grab.rail) { const r = rails[grab.rail]; set(grab.rail, (x - r.x) / r.w); }
    else if (grab.pt !== undefined) { const w = W.pick(x, y, grab.z); S.user.pts[grab.pt] = [clamp(w[0], -6.6, 6.6), clamp(w[1], -3, 4)]; }
    else if (grab.ball) { let best = 1e9, e = S.user.era; for (let k = 0; k <= 1.0001; k += .005) { const X = K.yearX(K.eraYear(k)), q = W.project(X, K.LANE, K.stairH(X, 40) + .4), d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; e = k; } } S.user.era = e; }
    S.touch();
  };
  addEventListener('pointermove', () => { if (S.down) move(); }); addEventListener('pointerup', () => { grab = null; });

  return (S, P) => {
    if (anim) { const u = span(S.time, anim.t, anim.t + .9); S.user.pit[anim.i] = anim.a + (anim.b - anim.a) * (1 - Math.cos(u * 5) * Math.exp(-3.6 * u) * (1 - u)); if (u >= 1) { S.user.pit[anim.i] = anim.b; anim = null; S.touch(); } }
    const on = n => n === S.scene || (n === S.from && !S.settled);
    if (on(2)) { if (S.scene === 2) S.user.sun = 10 + S.px * 11 * (S.settled ? smooth(span(S.t - S.dur, 0, .9)) : 0); const e = [[P.la, 5.0], [P.la2, 2.05], [P.la3, 5.0]]; ['s1', 's2', 's3'].forEach((k, i) => { const a = e[i][0] * K.RAD, r = e[i][1]; pin(k, -Math.cos(a) * r, -Math.sin(a) * r, 0, [-50, 30, -20][i], [-26, -34, -26][i]); }); at.s1.dim = 1 - smooth(span(at.s1.wy, 330, 400)); at.s3.dim = 1 - smooth(span(at.s3.wy, 330, 400)); }
    if (on(3)) { ['p1', 'p2', 'p3'].forEach((k, i) => pin(k, K.PITS[i][0], K.PITS[i][1], -P['p' + i], -30, -82)); { const L = K.roadLen(P); say('len', L.toFixed(2) + '배'); veil.len = smooth(span(L, 1.004, 1.03)); } }
    if (on(4)) { pin('e1', -1.4, 1.2, 0, 0, -20); { const x = K.yearX(2022) - .02, a = W.project(x, 2.2, 1.78), c = W.project(x, -2.2, 1.78); pin('e2', x, 1.9, 1.80, 0, -14); at.e2.rot = Math.atan2(c[1] - a[1], c[0] - a[0]); } pin('e3', K.yearX(2025.5), K.LANE - .8, 3.6, 0, -58); pin('yr', P.bx, P.by, P.bz + .4, 0, -44); { const y = K.eraYear(S.user.era); at.e1.dim = .3 + .7 * smooth(span(y, 2012, 2013.5)); at.e2.dim = .28 + .72 * smooth(span(y, 2019.8, 2021.4)); at.e3.dim = (.28 + .72 * smooth(span(y, 2024, 2025))) * (1 - smooth(span(Math.abs(P.bx - K.yearX(y)), .02, .2))); } say('year', String(Math.min(2026, Math.floor(K.eraYear(S.user.era))))); }
    if (on(5)) { at.rg.wx = 64; at.rg.wy = 673; }
    if (on(6)) { [0, 1, 2].forEach(i => pin('v' + i, P['q' + i + 'x'], P['q' + i + 'y'], P['q' + i], 0, -92)); [0, 1, 2].forEach(i => { at['v' + i].dim = smooth(span(P['q' + i] / K.PRICE[i], .9, .995)); }); pin('z', K.ZERO[0], K.ZERO[1], 0, 96, -30); }
    if (on(7)) { say('root', (S.user.rootg * 10).toFixed(S.user.rootg > .995 ? 0 : 1)); pin('g1', 1.15, 1.35, 0, 0, -16); pin('g2', 5.0, 1.35, 0, 0, -20); at.g2.dim = smooth(span(S.user.rootg, .12, .2)); }
    if (on(8)) {
      const e = k => at[k].el.offsetWidth, x = y => K.roadX(P, y);
      pin('r1', x(-1.9) - .6, -1.9, 0, -24 - e('r1'), -30); pin('r2', x(.6) - .5, .6, 0, -42 - e('r2'), -40); pin('r4', Math.min(x(5), .3) - .5, 5, 0, -24 - e('r4'), -34); pin('goal', K.GOAL[0], K.GOAL[1], K.GOAL[2], 32, -20);
      at.r3.wx = 880; at.r3.wy = 316;                       // somebody else's words: away from the road
    }
    const rk = railOf[S.scene]; for (const k in rails) if (on(+Object.keys(railOf).find(n => railOf[n] === k))) rails[k].knob.style.transform = `translateX(${(get(k) * rails[k].w).toFixed(1)}px)`;
    // u: the way from the lower to the higher of the two scenes
    const run = S.from && !S.settled, lo = Math.min(S.from || S.scene, S.scene), u = run ? (S.dir > 0 ? S.p : 1 - S.p) : 1, q = W.project(P.bx, P.by, 0), wet = S.user.rip.some(r => S.time - r[2] < 5);
    for (const b of bits) {
      if (!on(b.n)) continue; let o = 1, y = 0, sy = 1; const bx = b.rail === 2 ? b.wx : b.x;
      if (S.intro && !S.settled) { const w = span(S.t, 5.1 + bx / SW * .5, 5.5 + bx / SW * .5); o = smooth(w * 1.4); y = 22 * Math.pow(1 - w, 2) * Math.cos(w * 7); }
      else if (run && b.n === lo) { const d = clamp(Math.abs(bx - 640) / 640) * .10, w = span(u, .02 + d, .20 + d); o = 1 - smooth(w); y = 14 * w * w; sy = 1 - .5 * w * w; }
      else if (run) { const d = clamp(Math.abs(bx - 200) / 1100) * .20, w = span(u, .60 + d, .80 + d); o = smooth(w * 1.5); y = 26 * Math.pow(1 - w, 2) * Math.cos(w * 7.5); }
      if (b.dim !== undefined) o *= b.dim; if (hidden.has(b)) o *= veil[hidden.get(b)];
      if (wet) y -= W.swell(S, ...W.pick(bx, b.rail === 2 ? b.wy : b.y).slice(0, 2)) * 13;
      const tr = b.rail === 2 ? `translate(${b.wx.toFixed(1)}px,${(b.wy + y).toFixed(1)}px)` + (b.rot ? ` rotate(${b.rot.toFixed(4)}rad)` : '')  : y || sy !== 1 ? `translateY(${y.toFixed(2)}px) scaleY(${sy.toFixed(3)})` : 'none';
      if (tr !== b.last) { b.last = tr; b.el.style.transform = tr; } if (o !== b.lo) { b.lo = o; b.el.style.opacity = o.toFixed(3); }
    }
  };
}
