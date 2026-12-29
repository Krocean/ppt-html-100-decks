import * as THREE from 'three';
import { createStage, sceneBlocks, span, smoother, smooth, easeOut, mix, clamp } from './stage.js';
import { createWorld } from './world.js';
import { makeAtlas, px } from './atlas.js';
import { merge, clone } from './track.js';
import { ST, TR, INTRO, DUR, setup, home, WORDS, DEG, COLH } from './states.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
/* 글이 놓이는 자리에서는 먼지가 비켜 준다 [왼쪽, 위, 오른쪽, 아래] */
const QUIET = { 1: [[520, 120, 1056, 446], [560, 456, 1070, 690]], 2: [[170, 150, 560, 405], [798, 424, 1180, 684]], 3: [[136, 60, 560, 122], [136, 215, 1230, 480]], 4: [[76, 88, 440, 346], [926, 90, 1230, 280]], 5: [[60, 60, 420, 440], [64, 525, 420, 660]], 6: [[64, 40, 480, 262], [900, 40, 1240, 136], [68, 636, 1240, 692]], 7: [[60, 56, 625, 325], [738, 44, 1236, 330]], 8: [[62, 52, 520, 290], [66, 326, 500, 660]], 9: [[62, 38, 615, 325], [778, 570, 1240, 684]] };
let W, show, blocks = [], hv = [-1, -1], wm = null, STAGE;
const N = 9, fmt = n => Math.round(n).toLocaleString('ko-KR');
const YR = { 2023: { v: '418만', s: null, r: '' }, 2024: { v: '379만', s: 213, r: '세계 8위' }, 2025: { v: '650만 7,483', s: 413.37, r: '세계 3위 (아트 뉴스페이퍼 조사)' }, 2026: { v: '700만', s: 442, r: '아직 발표 전' } };

/* ---- 자막과 이름표: 글자가 빛을 받는 차례대로 드러난다 ---- */
function prep() { blocks = $$('#stage section').map(s => ({ n: +s.dataset.scene, els: [...s.querySelectorAll('.l')].map(e => ({ e, k: +(e.dataset.k || 0), o: -1 })) })); }
function labels(S, hide) {
  for (const b of blocks) { const on = b.n === S.scene || (b.n === S.from && !S.settled); if (!on) continue;
    b.els.forEach(q => { let u; if (b.n === S.scene) { const D = S.dur, a = S.intro ? 5.5 + q.k * .22 : D * (b.n === 5 || b.n === 7 ? .80 : .62) + q.k * (b.n === 5 || b.n === 7 ? .04 : .09), len = S.intro ? .8 : .5; u = S.settled ? 1 : smooth(span(S.t, a, Math.min(D - .02, a + len))); } else u = 1 - smooth(span(S.t, q.k * .02, .42 + q.k * .02)); u *= hide; if (Math.abs(u - q.o) > .002 || (u === 0 || u === 1) && q.o !== u) { q.o = u; q.e.style.opacity = u.toFixed(3); } }); }
}
/* ---- 손잡이: 눈금 하나 위의 청동 추 ---- */
const rails = [];
function rail(id, key, lo, hi, f, log) { // log: 처음과 끝의 비율이 큰 손잡이는 로그 눈금. 왼쪽 끝 12px 안은 처음 값에 붙는다
  const U = v => log ? Math.log(v / lo) / Math.log(hi / lo) : (v - lo) / (hi - lo), V = u => log ? (u * el.__w < 12 ? lo : u > .985 ? hi : Math.round(lo * Math.pow(hi / lo, u))) : lo + (hi - lo) * u;
  const el = $(id), knob = el.querySelector('i'), fill = el.querySelector('b'), out = el.querySelector('output'), R = { el, key, last: null, set(S) { const v = S.user[key]; if (R.last === v) return; R.last = v; const u = U(v); knob.style.transform = `translateX(${(u * el.__w).toFixed(1)}px)`; fill.style.transform = `scaleX(${u.toFixed(4)})`; if (out) out.textContent = f(v); } };
  el.__w = +el.dataset.w || 260; let drag = false; const at = () => { const S = STAGE, r = +el.dataset.x || el.offsetLeft; let v = V(clamp((S.x - r) / el.__w)); if (el.dataset.step) v = Math.round(v / +el.dataset.step) * +el.dataset.step; S.user[key] = +v.toFixed(3); S.touch(); };
  el.addEventListener('pointerdown', e => { drag = true; try { el.setPointerCapture(e.pointerId); } catch { } setTimeout(at, 0); e.stopPropagation(); }); el.addEventListener('pointermove', () => { if (drag) setTimeout(at, 0); }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { drag = false; }); rails.push(R);
}
const setDust = (A, a) => { A.array.set(a); A.needsUpdate = true; };
function word(n, r, d, S, hide) { const w = WORDS[n]; if (!w || r <= 0 || d >= 1) return null; const o = { tex: w.tex, x: w.x, y: w.y, h: w.h || 170, col: w.col.map((c, i) => i < 3 ? c * hide : c), r, d: Math.max(d, 1 - hide > .002 ? 0 : 0), sweep: n === 5 || n === 7, pool: [clamp(w.pool[0] + S.px * .4, 0, 1), clamp(w.pool[1] + S.py * .4, 0, 1)] };
  if (hide < 1) o.col[3] = hide; if (w.wall) { if (!wm) { const [x, y, z0, z1] = w.wall, len = z0 - z1, h = len * px(w.tex)[1] / px(w.tex)[0]; wm = new THREE.Matrix4().set(0, 0, 1, x, 0, h, 0, y, -len, 0, 0, (z0 + z1) / 2, 0, 0, 0, 1); } o.m = wm; o.h = 420; } return o; }

STAGE = createStage({
  slug: 'museum', total: N, intro: 7, enter: { ...DUR, default: 2.4 },
  user: { eye: 0, walk: 0, tilt: 1, keep: 0, year: 2026, n: 38104, vis: 700, th: -1e6, yp: 2026, yt: -1e6, lt: -1e6 },
  async init(S) {
    const atlas = makeAtlas(); W = await createWorld($('#gl'), atlas, S.page || 0); setup(); show = sceneBlocks($('#stage')); prep();
    rail('#walk', 'walk', 0, 1, v => v < .02 ? '끌어서 걸어 들어가 보기' : v > .98 ? '두 점 앞에 섰다' : '걷는 중');
    rail('#tilt', 'tilt', 0, 6, v => v.toFixed(1).replace('.0', '') + '°');
    rail('#keep', 'keep', 0, 1, v => v < .01 ? '둘만 남음' : `진열장 ${Math.round(v * 100)}%`);
    rail('#coin', 'n', 60, 38104, v => fmt(v) + '개', true);
    rail('#vis', 'vis', 200, 700, v => fmt(v) + '만 명');
    $$('#years button').forEach(b => { b.addEventListener('click', e => { const y = +b.dataset.y, u = STAGE.user; if (y !== u.year) { u.yp = u.year; u.yt = STAGE.time; u.year = y; } STAGE.touch(); b.blur(); }); });
    $('#level').addEventListener('click', e => { STAGE.user.tilt = STAGE.user.tilt > .01 ? 0 : 1; STAGE.user.lt = STAGE.time; STAGE.touch(); e.currentTarget.blur(); });
    $('#think').addEventListener('click', e => { STAGE.user.th = STAGE.time; STAGE.touch(); e.currentTarget.blur(); });
  },
  resize(S) { W && W.resize(S); },
  draw(S) {
    show(S); const u = S.user, n = S.scene, f = S.settled ? 0 : S.from; let s;
    if (S.intro && !S.settled) s = INTRO(S.t); else if (f) s = (TR[f + '>' + n] || (() => clone(ST[n])))(S.t); else s = clone(ST[n]);
    const e = smoother(S.p), w = k => (n === k ? (f ? e : 1) : 0) + (f === k ? 1 - e : 0); // how much of scene k is in the picture
    /* 먼지: 앞 장의 자리에서 이 장의 자리로 */
    const a = f || n, b = n; if (hv[0] !== a) { hv[0] = a; setDust(W.dustA, home(a, W.coinXZ)); } if (hv[1] !== b) { hv[1] = b; setDust(W.dustB, home(b, W.coinXZ)); }
    const show7 = k => k === 6 ? 21477 : k === 8 ? u.vis * 10 : 7000; W.dU.uShow.value = show7(a); W.dU.uShowB.value = show7(b); W.dU.uMix.value = f ? S.p : 1; W.dU.uSwirl.value = f ? .5 : 0;
    /* 만질 것 */
    const w1 = S.intro ? smooth(span(S.t, 5.5, 7)) : w(1), w9 = w(9);
    if (S.active && !S.still && n === 1 && S.settled) u.eye = Math.min(1, u.eye + S.dt / 14); // 머무를수록 눈이 어둠에 익는다
    if (w1) { const k = smooth(u.eye) * w1; s.amb += .040 * k; s.fill += .11 * k; s.eye = [S.px * .09 * w1, -S.py * .08 * w1, 2.6]; }
    if (w1) { const o = Math.sin(S.time * .42) * w1; s.A.i *= 1 + .08 * o; s.B.box = [s.B.box[0] + .03 * o, ...s.B.box.slice(1)]; s.k0[3] *= 1 + .5 * Math.sin(S.time * .31 + 1) * w1; s.k1[3] *= 1 - .45 * Math.sin(S.time * .31 + 1) * w1; } // 멈춘 뒤에도 등불은 천천히 흔들린다
    if (w(2)) { const k = w(2); const g = u.walk * k, h = g * g * (3 - 2 * g); s.c = [mix(s.c[0], .62, g), mix(s.c[1], 1.30, g), mix(s.c[2], .4, g)]; s.t = [mix(s.t[0], 1.35, h), mix(s.t[1], .54, h), mix(s.t[2], -7, h)]; s.fov = mix(s.fov, 42, h); s.focus = mix(s.focus, 7, h); s.A.i *= 1 + .5 * h; s.k0[3] *= 1 - .6 * h; s.k1[3] *= 1 - .6 * h; s.t[0] += S.px * 1.4 * k; s.t[1] -= S.py * .6 * k; }
    if (w(3)) { const k = w(3); s.eye = [S.px * .5 * k, -S.py * .22 * k, 7.3]; if (s.A.tex === ST[3].A.tex) s.A.eye = [-S.px * 1.0 * k, S.py * .7 * k, 3]; }
    const roll4 = (u.tilt - 1) * DEG * w(4); s.roll += roll4; if (w(4)) { s.eye = [S.px * .35 * w(4), 0, 10]; }
    if (w(5)) s.keep = Math.max(s.keep, u.keep * (n === 5 && f ? smooth(span(S.p, .8, 1)) : f === 5 ? 1 - smooth(span(S.p, 0, .3)) : 1));
    if (w(5)) { s.eye = [S.px * 1.2 * w(5), -S.py * .8 * w(5), 21]; }
    if (w(6)) { const k = smooth(span(S.time - u.yt, 0, .6)), a = q => q === 3 ? .5 : .46, g = i => mix(i === u.yp - 2023 ? 1 : a(i), i === u.year - 2023 ? 1 : a(i), k); W.dU.uYr.value.set(g(0), g(1), g(2), g(3)); }
    W.dU.uAsh.value = n === 6 ? (f ? smooth(span(S.p, .55, .95)) : 1) : f === 6 ? 1 - smooth(span(S.p, .05, .4)) : 0; // 지난 해는 재빛, 올해만 금빛. 고른 해의 기둥이 밝아진다
    if (w(6)) s.eye = [S.px * .5 * w(6), -S.py * .2 * w(6), 11];
    if (w(7)) { const k = (1 - smooth(span(Math.log(u.n), Math.log(60), Math.log(3000)))) * w(7); s.c = [mix(s.c[0], .0, k), mix(s.c[1], .74, k), mix(s.c[2], 4.5, k)]; s.t = [mix(s.t[0], .12, k), mix(s.t[1], .47, k), mix(s.t[2], 2.4, k)]; s.focus = mix(s.focus, 1.5, k); // 적게 남길수록 몸을 숙여 손의 무늬를 본다
      s.coins = Math.min(s.coins, mix(38104, u.n, w(7) > .98 ? 1 : smooth(span(w(7), .5, 1)))); s.B.p = [s.B.p[0] + S.px * 4 * w(7), s.B.p[1], s.B.p[2] + S.py * 2 * w(7)]; }
    if (w(8)) { const k = (u.vis - 200) / 500, q = w(8); s.haze = mix(s.haze, s.haze * (.08 + .92 * k * k * k), q); s.B.vol = mix(s.B.vol, s.B.vol * (.12 + .88 * k * k * k), q); s.ink *= mix(1, smooth(span(k, .45, .8)), q); const g = q * (1 - smooth(span(k, 0, .55))); if (g > .001) { s.k0 = [-.7, .5, .35, 1.1 * g]; s.k1 = [-.7, .5, .35, 1.1 * g]; s.m0 = [.7, .5, -.6, 2.4 * g]; s.m1 = [.7, .5, -.6, 2.4 * g]; } s.eye = [S.px * .4 * q, -S.py * .15 * q, 7.5]; }
    /* 사유: 10초 동안 글이 사라진다 */
    const th = S.time - u.th, hide = n === 9 || f === 9 ? 1 - smooth(span(th, 0, 1.4)) * (1 - smooth(span(th, 11.4, 13))) : 1, hush = (1 - hide) * w9;
    if (w9) { const br = q => { const c = ((q % 14) + 14) % 14; return smooth(span(c, 1.2, 5.6)) * (1 - smooth(span(c, 7.8, 12.4))); }; // 14초 숨: 켜짐과 꺼짐의 끝에서 쉰다
      const g = .62 + .38 * br(S.time); s.B.i *= mix(1, g * (1 - .93 * hush), w9); s.k0[3] = mix(s.k0[3], s.k0[3] * (1 + 1.8 * hush), w9); s.k1[3] = mix(s.k1[3], s.k1[3] * (1 + 1.8 * hush), w9); s.dust *= 1 + hush; s.eye = [S.px * .16 * w9, -S.py * .06 * w9, 4]; }
    /* 큰 말 */
    s.words = [f ? word(f, 1, smooth(span(S.t, 0, S.dur * .46)), S, 1) : null, word(n, f ? smooth(span(S.t, S.dur * .50, S.dur - .02)) : 1, 0, S, n === 9 ? hide : 1)];
    s.quiet = []; for (const k of [n, f]) if (k) { const q = k === n ? (S.settled ? 1 : S.intro ? smooth(span(S.t, 5, 6.4)) : smooth(span(S.p, .45, .9))) : 1 - smooth(span(S.p, .05, .3)); for (const r of QUIET[k]) s.quiet.push([...r, .94 * q * (k === 9 ? hide : 1)]); }
    const d = u.dbg; if (d) s = merge(s, d);
    W.render(s, S); labels(S, hide); overlay(S, s, w, u);
  }
});

let last = {}; const once = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
function overlay(S, s, w, u) {
  for (const r of rails) r.set(S);
  const deg = (s.roll / DEG).toFixed(3); once('roll', deg, v => $$('.roll').forEach(e => { e.style.transform = `rotate(${v}deg)`; }));
  if (!w(4)) once('hzo', 'off', () => { $('#hz').style.opacity = $('#vt').style.opacity = 0; });
  if (w(4)) { const h = smooth(span(w(4), .86, 1)), fl = 1 - smooth(span(S.time - u.lt, 1, 1.8)); once('hzo', h.toFixed(2) + '|' + fl.toFixed(2), q => { const v = +q.split('|')[0], b = +q.split('|')[1]; $('#hz').style.opacity = (.75 + .25 * b) * v; $('#hz').style.height = b > .02 ? '3px' : '1px'; $('#vt').style.opacity = .55 * v; }); const p = W.project(s.t[0], 0, -11.55), q = W.project(.40, 0, -11.55); $('#hz').style.transform = `translate(0px,${p[1].toFixed(1)}px)`; $('#vt').style.transform = `translate(${q[0].toFixed(1)}px,0px)`; once('lv', u.tilt > .01, v => { $('#level').textContent = v ? '바로 세워 보기' : '다시 1도 기울이기'; }); once('px', Math.round(Math.tan(u.tilt * DEG) * 1280), v => { $('#px').innerHTML = v ? `화면 왼쪽 끝과 오른쪽 끝의<br>높이 차이 ${v}픽셀(우리 계산)` : '이제 바닥과 수평선이 겹친다'; }); }
  if (w(8)) { once('dk', u.vis > 520, v => $('#s8').classList.toggle('dark', v)); once('vs', Math.round(u.vis), v => { $('#s8 em').textContent = fmt(v) + '만'; $('#over').textContent = v >= 700 ? '올해 넘친 500만은 집 밖에 떠 있다.' : v <= 200 ? '넘친 사람이 없으면, 고요가 돌아온다.' : `${fmt(v)}만 명이면 넘친 ${fmt(v - 200)}만이 집 밖에 뜬다.`; }); }
  if (w(2)) once('wk', Math.round(smooth(span(u.walk, .72, .96)) * 50), v => { $('#arrive').style.setProperty('--a', v / 50); });
  if (w(6)) { const yk = smooth(span(S.time - u.yt, 0, .35)); for (let i = 0; i < 4; i++) { const y = 2023 + i, on = (y === u.yp ? 1 - yk : 0) + (y === u.year ? yk : 0), h = [4180, 3790, 6507, 7000][i] / 7000 * COLH, k = (80 - h) / 80, t = W.project((i - 1.5) * 3.01 * k, h, .5), b = W.project((i - 1.5) * 3.01, 0, .62); const e = $(`#y${y}`); e.style.transform = `translate(${t[0].toFixed(1)}px,${t[1].toFixed(1)}px) scale(${(1 + .42 * on).toFixed(3)})`; const g = $(`#years button[data-y="${y}"]`); g.style.transform = `translate(${b[0].toFixed(1)}px,${b[1].toFixed(1)}px)`; }
    once('year', u.year, y => { $$('#years button').forEach(b => b.classList.toggle('on', +b.dataset.y === y)); const d = YR[y]; $('#ya').textContent = d.v + (y === 2026 ? ' 명 돌파 (12월 16일)' : ' 명'); $('#yb').textContent = d.s ? (d.s === 413.37 ? '413억 3,700만 원' : d.s + '억 원') + (y === 2026 ? ' (12월 7일까지)' : '') : '확인 안 됨. 빈칸으로 둔다'; $('#yr').textContent = d.r || '확인 안 됨'; }); }
}
