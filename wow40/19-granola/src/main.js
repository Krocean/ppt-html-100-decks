import { createStage, split, span, clamp, mix, smooth, smoother, easeOut, easeIn, easeInOut, hash } from './stage.js';
import { GL, COL } from './gl.js';
import { Shapes } from './shapes.js';
import { Words } from './dom.js';
import { scene1, film1, FILM } from './s1.js';
import { scene2, scene3, scene4, endOf, WAIT4, scene5, st, pctOf, dstate, DR, STEP, stair, topOf, walk5 } from './s2.js';
import { scene6, scene7, scene8, scene9, film8, F8, FACE, SL, wobOf, ONE, U } from './s6.js';
const $ = s => document.querySelector(s), X = { v: 0 }; let secs = [], grow = [], S;
/** a word made of cut paper letters */
X.word = (str, size, x, y, o = {}) => { const w = X.shapes.word(str, size, o), c = Math.cos(o.r || 0), s = Math.sin(o.r || 0), k = o.s || 1; w.forEach((l, i) => { const m = o.each ? o.each(i, l) : null; if (m === false) return; const lx = l.x * k, r = (o.r || 0) + (Math.sin(i * 7.3 + size) * .022) + (m?.r || 0); X.gl.paper({ shape: l.shape, x: x + lx * c + (m?.x || 0), y: y + lx * s + (m?.y || 0) + Math.sin(i * 5.1 + size) * size * .012, r, sx: k * (m?.s ?? 1), sy: k * (m?.s ?? 1) * (m?.sy ?? 1), col: m?.col || o.col, H: m?.H ?? o.H ?? 8, seed: i + size, a: m?.a ?? o.a ?? 1, lit: o.lit, shadow: o.shadow }); }); return w.width * k; };

/* ---------- every scene as it stands ---------- */
const orange = () => X.gl.paper({ x: 640, y: 360, w: 1500, h: 900, col: COL.orange, shadow: 0, rough: 0, seed: 7 });
const behind2 = pct => { if (pct < 1.6) return orange(); scene3(X, S, { tw: -1 }); };
const still = { 1: o => scene1(X, S, 99, o), 2: o => { behind2(pctOf(S)); scene2(X, S, o); }, 3: o => scene3(X, S, o), 4: o => scene4(X, S, o), 5: o => scene5(X, S, o), 6: o => scene6(X, S, o), 7: o => scene7(X, S, o), 8: o => scene8(X, S, o), 9: o => scene9(X, S, o) };
/** page n with its words, as a picture of its own */
function picture(n, words = true, o = {}) { const g = X.gl, back = g.cur, T = g.take(); g.begin(T, [0, 0, 0]); still[n]({ full: true, ...o }); g.flush(); if (words) g.img(X.words.tex(n)); g.flush(); const P = g.cur; g.F = null; g.begin(back); return P; }

/* ---------- the page turns: t = seconds forward ; each starts as page a and ends as page b ---------- */
const DUR = { 1: 2.7, 2: 2.5, 3: 2.6, 4: 2.6, 5: 2.6, 6: 2.8, 7: 2.7, 8: 2.8 }, IN = { 1: 2.25, 2: 1.2, 3: 1.75, 4: 1.1, 5: 1.95, 6: 2.2, 7: 1.75, 8: 2.0 };
const turn = {
  1(t) { // meetings fall on the head
    if (t < 1.06) { still[1]({}); X.gl.flush(); X.gl.F = null; if (t >= 1 / 12) X.gl.img(X.words.tex(1)); } else orange(); scene2(X, S, { t: t - .05, pct: 1.5 }); const k = t > 1.4 && t < 2.3 ? .6 * Math.max(...[1.53, 1.72, 1.91, 2.1].map(q => t > q ? Math.exp(-(t - q) * 14) : 0)) : 0; X.shake = k;
  },
  2(t) { const p0 = pctOf(S), pct = p0 + (100 - p0) * easeInOut(span(t, .08, 1.18), 2.4); if (pct < 1.6) orange(); else scene3(X, S, { tw: t - .78 }); if (pct < 99.9) scene2(X, S, { pct, words: t >= 1 / 12 ? X.words.tex(2) : null }); },
  3(t) { // the whole page is crumpled and thrown away
    const q = st(t), P = t < 1.75 ? picture(3, t >= 1 / 12) : null; scene4(X, S, { tw: t - 1.15, noUI: t < 1.9 }); if (!P) return; const u = easeInOut(span(q, .02, .92), 1.25), f = span(q, .92, 1.6), e = easeIn(f, 1.7), x = 640 + e * 900, y = 360 - Math.sin(f * 2.3) * 300 + e * 120, s = 1 - .10 * u + f * .25; if (u <= 0) return X.gl.img(P); X.gl.glow(x + 40 + f * 60, y + 60 + f * 160, mix(700, 230, u), mix(420, 210, u), COL.deep, .42 * (1 - f * .6)); X.gl.crumple(P, { x, y, w: 1280, h: 720, r: u * .5 + f * 4, ry: u * .5 + f * 2, u, s, back: COL.leaf });
  },
  4(t) { // the sheet is cut into strips; each turns over and becomes a step
    const q = st(t), P = t < 1.75 ? picture(4, t >= 1 / 12) : null; if (P && t < 1 / 12) return X.gl.img(P);
    const N0 = -5, bh = 54, put = (i, w, near = 0) => { const T = stair(i, near), y0 = 244 + i * bh, sy = Math.cos(w * Math.PI), H = 8 + Math.sin(w * Math.PI) * 60; // band i of the page: 54 px high
      if (w < .5) X.gl.paper({ x: 640, y: y0 + bh / 2, w: 1280, h: bh + 1, sy: Math.max(.04, sy), full: true, pic: P, uv: [0, y0 / 720, 1, (y0 + bh) / 720], H, rough: 0, lit: w > 0 ? .7 : 0, shade: 1 - w * .4, shadow: w > 0 ? 1 : 0 });
      else if (i >= 0) { const e = easeInOut(span(w, .5, 1), 2), x1 = mix(1290, (i + 1) * STEP, e), W0 = mix(1500, T.w, e); X.gl.paper({ ...T, x: x1 - W0 / 2, w: W0, sy: Math.max(.04, -sy), H: H + 5 }); } }, wi = i => span(q, .08 + (i - N0) * .055, .72 + (i - N0) * .055);
    scene5(X, S, { noMan: t < 1.08, my: t < 1.45 ? -120 * (1 - easeIn(span(q, 1.08, 1.4), 2)) : 0, lit: span(t, 1.45, 1.6), strip: (i, near) => { put(i, wi(i), near); if (i === 0) for (let k = -1; k >= N0; k--) if (wi(k) < .5) put(k, wi(k)); } });
  },
  5(t) { // into the head of the little person
    const g = X.gl; g.mute = true; scene5(X, S, {}); g.mute = false; const [hx, hy] = X.man.head, hd = X.man.hd, a = smoother(span(t, .05, 1.75)), z = Math.exp(Math.log(FACE.r / hd) * a), Hx = mix(hx, FACE.x, smooth(a)), Hy = mix(hy, FACE.y, smooth(a)); if (t >= 1.98) { scene6(X, S, { tw: t - 1.55 }); return; }
    const disc = X.shapes.poly('disc', Array.from({ length: 90 }, (_, i) => { const q = i / 90 * 6.2832; return [Math.cos(q) * 200 * (1 + .012 * Math.sin(q * 5)), Math.sin(q) * 200 * (1 + .012 * Math.cos(q * 4))]; }), 40, .7), op = easeOut(span(t, .12, .5), 2), R = hd * z * .97 * op + 1300 * easeIn(span(t, 1.35, 1.98), 2.2); const P = R > .5 ? picture(6, false, { face: { x: Hx, y: Hy, r: hd * z }, noUI: t < 1.4, tw: t - 1.55 }) : null;
    g.cam = { x: hx - (Hx - 640) / z, y: hy - (Hy - 360) / z, z, r: 0 }; scene5(X, S, {}); g.flush(); if (t >= 1 / 12) g.img(X.words.tex(5), null, { a: 1 }); g.flush(); g.cam = { x: 640, y: 360, z: 1, r: 0 };
    if (P) { const s = R / 200, ox = disc.hw * s, oy = disc.hh * s; g.paper({ shape: disc, x: Hx, y: Hy, s, full: true, pic: P, uv: [(Hx - ox) / 1280, (Hy - oy) / 720, (Hx + ox) / 1280, (Hy + oy) / 720], H: 5, lit: .3 }); }
  },
  6(t) { // folded, folded, folded: a page becomes one sheet
    const g = X.gl, q = st(t, 24), P = t < .5 ? picture(6, t >= 1 / 12) : null; scene7(X, S, { t, tw: t - 1.52, noOne: t < 1.12, noUI: t < 2.0 }); if (t >= 1.12) return; if (t < 1 / 12) return g.img(P);
    const f = (a, b) => easeInOut(span(q, a, b), 1.7), a = f(.08, .42), b = f(.42, .68), c = f(.68, .90), m = f(.90, 1.10), w = smooth(span(q, .55, 1.05)), M = COL.mint.map((k, i) => mix(k, COL.milk[i], w)), bx = (x, y, w, h, o) => g.paper({ x, y, w, h, col: M, H: 14, rough: 0, lit: .8, seed: 40, ...o }), up = u => 14 + 70 * Math.sin(u * Math.PI), k = u => Math.cos(u * Math.PI);
    if (a < 1) { const X0 = 640 + 320 * a, ka = k(a); bx(X0 - 320, 360, 640, 720, { pic: P, full: true, uv: [0, 0, .5, 1], H: 14 + 20 * a }); if (ka > 0) bx(X0 + 320 * ka, 360, 640, 720, { sx: ka, pic: P, full: true, uv: [.5, 0, 1, 1], shade: .75 + .25 * ka, H: up(a) }); else bx(X0 + 320 * ka, 360, 640, 720, { sx: -ka, H: up(a), bend: -.1 * (1 + ka), shade: .9 - .1 * ka }); }
    else if (b < 1) { const Y0 = 360 - 180 * b, kb = k(b); bx(640, Y0 + 180, 640, 360, { H: 30 }); bx(640, Y0 - 180 * kb, 640, 360, { sy: Math.abs(kb), shade: .84 + .16 * Math.abs(kb), H: up(b) }); }
    else if (c < 1) { const X0 = 640 + 160 * c, kc = k(c); bx(X0 - 160, 360, 320, 360, { H: 30 }); bx(X0 + 160 * kc, 360, 320, 360, { sx: Math.abs(kc), shade: .84 + .16 * Math.abs(kc), H: up(c) }); }
    else bx(mix(640, ONE[0], m), mix(360, ONE[1], m) - Math.sin(m * Math.PI) * 50, mix(320, U[0], m), mix(360, U[1], m), { r: -m * .022 - Math.sin(m * Math.PI) * .3, H: 14 + 70 * Math.sin(m * Math.PI) });
  },
  7(t) { // the cellophane sweeps the page away
    const g = X.gl, F = { x: mix(-760, 2060, easeInOut(span(t, .06, 1.75), 1.5)), y: 360, hw: 560, hh: 520, r: .10, on: 1, flex: 1.0, phase: t * 1.6, gloss: 1.2, H: 30 };
    if (t < 1.75) { const B = picture(8, false, { film: null }); still[7]({ full: true, still: 0 }); g.flush(); if (t >= 1 / 12) g.img(X.words.tex(7)); if (F.x > -700) g.film(F, B); return; }
    const d = 1 - easeOut(span(st(t, 24), 1.78, 2.4), 2.6), G = film8(S); G.y -= d * 640; G.r -= d * .5; G.H += d * 50; G.flex += d; scene8(X, S, { film: G });
  },
  8(t) { // the set is struck, the tangle becomes one line
    const g = X.gl; if (t < 1.75) { const G = film8(S), d = easeIn(span(st(t, 24), .06, .62), 2); G.y -= d * 760; G.r += d * .5; G.H += d * 50; scene8(X, S, { out: t < 1 / 12 ? 0 : span(st(t, 24), 1 / 12, 1.7), film: d < 1 ? G : null }); g.flush(); if (t >= 1 / 12) g.img(X.words.tex(8), null, { y: 260 * clamp((span(st(t, 24), 1 / 12, 1.7) - .12) / .32) ** 2 }); } else scene9(X, S, { tw: t - 1.2, mk: 160 * (1 - easeOut(span(st(t), 1.9, 2.4), 3)), man: t > 1.95 ? 1 : 0, my: -46 * (1 - easeIn(span(st(t), 1.95, 2.2), 2)) }); if (t >= 1.2 && t < 1.75) scene9(X, S, { over: true, tw: t - 1.2, man: 0 });
  }
};
function far(a, b, t, d) { const g = X.gl, A = () => { still[a]({ full: true }); g.flush(); g.F = null; g.img(X.words.tex(a)); }; if (t < 1 / 12) return A(); const B = picture(b, true); A(); g.film({ x: mix(-760, 2060, easeInOut(t / d, 1.5)), y: 360, hw: 560, hh: 520, r: .1, on: 1, flex: 1, phase: t, gloss: 1.2, H: 30 }, B); }

/* ---------- the words on the page ---------- */
const vis = {}; const showSec = (n, on) => { if (vis[n] !== on) { vis[n] = on; secs[n].style.visibility = on ? 'visible' : 'hidden'; } };
const css = (e, k, v) => { if (e['__' + k] !== v) { e['__' + k] = v; e.style[k] = v; } }, txt = (e, v) => { if (e.__t !== v) { e.__t = v; e.innerHTML = v; } };
function live() { // words that follow the hand
  const pct = pctOf(S), n2 = $('#note2'), w = pct / 100 * 1280, L = 884 - w * 884 / 1280; css(n2, 'transform', pct > 1.5 ? `translateX(${((L + w) - 889.95).toFixed(1)}px)` : 'none'); const s = `지금 틈은 화면의 ${pct < 10 ? pct.toFixed(1) : Math.round(pct)}%`; if ($('#pct').__t !== s) { txt($('#pct'), s); X.words.mark(2); } css($('#pay2'), 'opacity', String(+(pct > 88)));
  const e = endOf(S), p = e ? Math.max(0, S.time - e) : -1, k = Math.floor(p * 24); if (grow.k !== k && !(grow.k > 99 && k > 99)) { grow.k = k; grow.forEach((cs, i) => cs.forEach((c, j) => css(c, 'opacity', k >= 0 && k / 24 > .5 + i * .3 + j * .022 ? '1' : '0'))); X.words.mark(4); } txt($('#h4'), e ? '굵은 글씨는 그대로입니다. 다시 누르면 지워집니다.' : '회의가 끝났다면 누르세요.');
  const wb = wobOf(S), t6 = wb < .12 ? '매끈해지자, 누구의 얼굴도 아니게 됐습니다.' : wb < .97 ? '떨림이 줄어들고 있습니다.' : '손잡이를 왼쪽으로 끌어 보세요.'; if ($('#h6').__t !== t6) { txt($('#h6'), t6); X.words.mark(6); }
  const iv = S.user.inv ? S.time - S.user.inv : -1, a = String(+(iv > .6)), b = String(+(iv > 1.6)); if ($('#i1').__opacity !== a || $('#i2').__opacity !== b) { css($('#i1'), 'opacity', a); css($('#i2'), 'opacity', b); X.words.mark(7); } const it = S.user.inv ? '칠한 넓이는<br>우리 계산' : '받은<br>투자금만큼<br>칠해 보기'; if ($('#invt').__t !== it) { txt($('#invt'), it); X.words.mark(7); }
  const o8 = (S.user.f8 || [0])[0] > 420, t8 = o8 ? '말해 주지 않으면 모를 수 있습니다.<br>그래서 마지막 장은 묻는 말입니다.' : '셀로판을 든 쪽만 읽을 수 있습니다.<br>상대 쪽으로 넘겨 보세요.'; if ($('#t8').__t !== t8) { txt($('#t8'), t8); X.words.mark(8); }
}

S = createStage({
  slug: '19-granola', total: 9, intro: 6, enter: Object.fromEntries([['default', 2.4], ...Object.entries(DUR).flatMap(([a, d]) => [[`${a}>${+a + 1}`, d], [`${+a + 1}>${a}`, d * .8]])]), user: { f1: [0, 0], gap: 1.5, d: [], end: 0, trip: null, wob: 1, inv: 0, f8: [0, 0], ink: [] },
  init(s) { S = s; X.gl = new GL($('#gl')); X.shapes = new Shapes(X.gl); document.querySelectorAll('section').forEach(e => { secs[+e.dataset.scene] = e; }); grow = [...document.querySelectorAll('.grow')].map(g => split(g)); X.words = new Words(X.gl, $('#stage'), S); X.gl.size(S.res); wire(); },
  resize(s) { if (X.gl) X.gl.size(s.res); },
  draw(s) {
    S = s; const g = X.gl; X.v = Math.floor(S.time * 8) % 3; g.nv = 0; g.F = null; g.mute = false; g.cam = { x: 640, y: 360, z: 1, r: 0 }; X.shake = 0; for (const t of g.pool) t.busy = false;
    if (S.active && !S.still) { // nobody has to press the button: after a while the meeting ends by itself ; coming from the page before, it starts anew
      if (S.scene === 4 && S.settled && S.user.end === 0 && S.t - S.dur > WAIT4) { S.user.end = S.time; S.touch(); } else if (S.scene === 4 && S.from === 3 && !S.settled && S.user.end) S.user.end = 0;
    } live(); g.begin(g.take(), [0, 0, 0]); let sx = 0, sy = 0, dim = 0; const n = S.scene, m = S.from;
    const only = (...on) => { for (let i = 1; i <= 9; i++) showSec(i, on.includes(i)); };
    if (S.intro && !S.settled) { const t = S.t; only(1); X.words.reveal(1, t - 3.34, .42); scene1(X, S, t); const k = (t > 1.4 && t < 2 ? Math.exp(-(t - 1.4) * 8) : 0) + (t > 2.92 && t < 3.6 ? 1.15 * Math.exp(-(t - 2.92) * 7) : 0); sx = Math.sin(t * 70) * 8 * k; sy = Math.cos(t * 58) * 11 * k; }
    else if (S.settled || !m) { only(n); X.words.reveal(n, true); still[n]({}); }
    else {
      const fw = n > m, a = Math.min(m, n), b = Math.max(m, n);
      if (b - a === 1) { const D = DUR[a], t = fw ? S.t : D * (1 - S.t / S.dur), on = t < 1 / 12 ? [a] : t >= IN[a] ? [b] : []; only(...on); if (a === 4) dim = smooth(t / D); if (a === 5) dim = 1 - smooth(t / D); if (on[0] === a) X.words.reveal(a, true); if (on[0] === b) X.words.reveal(b, t - IN[a], Math.min(.1, (D - IN[a] - .27) / Math.max(1, X.words.sec[b].bl.length - 1))); turn[a](t); }
      else { only(S.t < 1 / 12 ? m : 0); X.words.reveal(m, true); far(m, n, S.t, S.dur); }
      sx = Math.sin(S.t * 90) * 5 * X.shake; sy = Math.cos(S.t * 80) * 9 * X.shake;
    }
    g.flush(); g.F = null; g.last(g.cur, { sx, sy, vig: n === 5 && (S.settled || !m) ? .34 : .17 + .17 * dim });
  }
});

/* ---------- hands ---------- */
function wire() {
  let drag = null; const cv = document.body, near = (F, x, y, m = 0) => { const c = Math.cos(F.r), s = Math.sin(F.r), dx = x - F.x, dy = y - F.y; return Math.abs(dx * c + dy * s) < F.hw + m && Math.abs(-dx * s + dy * c) < F.hh + m; }, at = () => [S.x, S.y];
  window.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('button')) return; const [x, y] = at(), n = S.scene; if (!S.settled) return;
    if (n === 1 && near(film1(S, 99), x, y)) { const f = S.user.f1 || [0, 0]; drag = { n, x0: x - f[0], y0: y - f[1] }; }
    if (n === 2) drag = { n, x0: x, p0: pctOf(S) };
    if (n === 3) for (const i of [1, 0]) { const D = DR[i], d = dstate(S, i); if (!d && Math.abs(x - D.x) < D.w / 2 && Math.abs(y - D.y) < D.h / 2) { drag = { n, i, x0: x, y0: y }; break; } }
    if (n === 5 && X.man && Math.hypot(x - X.man.hip[0], y - X.man.hip[1]) < 110) { const W = walk5(S); if (W.q < 0) S.user.trip = [S.time, W.x]; S.touch(); }
    if (n === 6 && y > 610) { drag = { n }; wob(x); }
    if (n === 8 && near(film8(S), x, y)) { const f = S.user.f8 || [0, 0]; drag = { n, x0: x - f[0], y0: y - f[1] }; }
    if (n === 9 && y < 590 && y > 372) { drag = { n, len: 0 }; S.user.ink = [...(S.user.ink || []).slice(-2), [Math.round(x), Math.round(Math.max(385, y))]]; }
  });
  const wob = x => { S.user.wob = clamp((x - SL[0]) / (SL[1] - SL[0])); };
  window.addEventListener('pointermove', () => {
    const [x, y] = at(); if (!drag || S.scene !== drag.n) { drag = null; cur(x, y); return; }
    if (drag.n === 1) S.user.f1 = [clamp(x - drag.x0, -450, 90), clamp(y - drag.y0, -230, 120)];
    if (drag.n === 2) { const d = Math.abs(x - drag.x0), s = x >= drag.x0 ? 1 : (drag.p0 > 4 ? -1 : 1); S.user.gap = clamp(drag.p0 + s * d / 5.2, 1.5, 100); }
    if (drag.n === 3) { const a = [...(S.user.d || [])]; a[drag.i] = [1, Math.round(x - drag.x0), Math.round(y - drag.y0), S.time]; S.user.d = a; }
    if (drag.n === 6) wob(x);
    if (drag.n === 8) S.user.f8 = [clamp(x - drag.x0, -120, 830), clamp(y - drag.y0, -120, 50)];
    if (drag.n === 9) { const a = S.user.ink, p = a[a.length - 1], X1 = Math.round(clamp(x, 20, 1260)), Y1 = Math.round(clamp(y, 385, 585)); if (p.length < 180 && Math.hypot(X1 - p[p.length - 2], Y1 - p[p.length - 1]) > 13) p.push(X1, Y1); }
  });
  const up = () => { if (drag && drag.n === 3) { const a = [...(S.user.d || [])], d = a[drag.i]; a[drag.i] = d && Math.hypot(d[1], d[2]) < 60 && Math.hypot(d[1], d[2]) > 8 ? null : [2, d ? d[1] : 0, d ? d[2] : 0, S.time]; S.user.d = a; } if (drag && drag.n === 9) S.user.ink = S.user.ink.filter(p => p.length > 5); if (drag) S.touch(); drag = null; };
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  const cur = (x, y) => { const n = S.scene, on = n === 1 ? near(film1(S, 99), x, y) : n === 2 ? true : n === 3 ? DR.some((D, i) => !dstate(S, i) && Math.abs(x - D.x) < D.w / 2 && Math.abs(y - D.y) < D.h / 2) : n === 5 ? X.man && Math.hypot(x - X.man.hip[0], y - X.man.hip[1]) < 110 : n === 6 ? y > 610 && x > 680 : n === 8 ? near(film8(S), x, y) : false; const c = n === 9 && y > 372 && y < 590 ? 'crosshair' : n === 2 ? 'ew-resize' : on ? 'grab' : 'default'; if (cv.__c !== c) { cv.__c = c; cv.style.cursor = c; } };
  $('#end').addEventListener('click', e => { S.user.end = endOf(S) ? -1 : S.time; e.currentTarget.blur(); S.touch(); });
  $('#inv').addEventListener('click', e => { S.user.inv = S.user.inv ? 0 : S.time; e.currentTarget.blur(); S.touch(); });
}
