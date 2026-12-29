import * as THREE from 'three';
import { createStage, sceneBlocks, span, smooth, smoother, easeOut, mix, clamp, seeded } from './stage.js';
import { World, lin, textRelief } from './world.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let W, show, S0, texts = {}, drag = null;
/* ---------- the look and the camera of every scene ---------- */
const dirOf = (az, el) => { az *= Math.PI / 180; el *= Math.PI / 180; return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; }; // az 0 = straight ahead, -90 = left
const look = o => [[...lin(o.cloth), o.seam || 0], [...lin(o.moon || '#F6EDD6', o.mk), o.win || 0], [...lin(o.amb, o.ak), o.sand || 0], [...lin(o.mist, o.mm ?? 1), o.mistK], [...lin(o.zen), o.stars || 0], [...lin(o.tint || '#F6EDD6'), o.glow || 0], [...lin(o.hor), o.disc || 0], [o.sheen ?? .5, 0, o.weave ?? .5, o.crease ?? .85]].flat();
const DESERT = { L: [-30, 15], moon: [-13, 12.5], look: look({ cloth: '#BFB9D8', moon: '#F3E9DC', mk: 2.7, amb: '#5A5590', ak: .42, sand: 1, mist: '#6A6399', mistK: .027, zen: '#141229', stars: 1.2, hor: '#7F78AC', disc: 1, sheen: .45, weave: 0, tint: '#E4E0EE' }) };
const C = {
  1: { q: 1.15, p: [.35, 13.6, 9.4], t: [.35, 0, -1.05], f: 38, L: [-64, 31], look: look({ cloth: '#BFB9D8', seam: 1, mk: 2.9, win: 1, amb: '#7672A2', ak: .30, mist: '#24223F', mistK: .018, zen: '#1A1833', hor: '#2D2B4F', tint: '#EDE8EE', sheen: .6, crease: .9 }) },
  2: { q: 1.0, p: [0, 4.4, 14.6], t: [0, 1.6, 0], f: 44, hm: 1, L: [-58, 26], moon: [30, 14], look: look({ cloth: '#A9A2CC', seam: .8, mk: 1.9, amb: '#5F5A92', ak: .42, mist: '#4B4778', mistK: .036, zen: '#1D1B38', stars: .9, hor: '#5A5587', tint: '#DCA3B6', glow: .05, sheen: .6, crease: .88 }) },
  3: { q: 0, p: [0, 9.3, 7.7], t: [0, 0, .42], f: 40, L: [-38, 34], look: look({ cloth: '#D8D3E6', mk: 1.9, amb: '#A7A1CC', ak: .52, mist: '#CBC8DE', mistK: .004, zen: '#CBC8DE', hor: '#CBC8DE', tint: '#F8F2E2', sheen: .35, weave: .9, crease: .86 }) },
  4: { q: 1.5, p: [0, 11.6, 6.6], t: [0, 0, -.35], f: 40, L: [34, 38], moon: [27, 58], look: look({ cloth: '#7F79AE', seam: .5, mk: 1.25, amb: '#4A4676', ak: .46, mist: '#1E1C3A', mistK: .012, zen: '#1E1C3A', hor: '#2D2B4F', tint: '#7F79AE', sheen: .3, crease: .6 }) },
  5: { q: 0, p: [0, 11.2, 8.2], t: [0, 0, .25], f: 40, hm: 2.4, L: [-58, 34], look: look({ cloth: '#D3CCE4', mk: 1.45, amb: '#8781B2', ak: .46, mist: '#8F89BC', mistK: .003, zen: '#2D2B4F', hor: '#2D2B4F', tint: '#37335F', sheen: .4, weave: .9, crease: .8 }) },
  6: { q: 0, p: [0, 25, 12], t: [0, 9.2, 0], f: 31, L: [-62, 33], moon: [60, 30], look: look({ cloth: '#F1E3CC', moon: '#FFEBCB', mk: 2.1, amb: '#A68BBE', ak: .40, sand: .55, mist: '#F6EDD6', mm: 1.6, mistK: .004, zen: '#F6E9CC', hor: '#FFF9EA', tint: '#33285C', glow: .45, sheen: .2, weave: 0, crease: 1 }) },
  7: { q: .6, p: [0, 23, 7.6], t: [0, 0, .05], f: 22.5, L: [-60, 36], look: look({ cloth: '#E3DDEC', seam: .9, mk: 1.5, amb: '#8882B4', ak: .36, mist: '#2D2B4F', mistK: .001, zen: '#2D2B4F', hor: '#2D2B4F', tint: '#322F57', sheen: .5, crease: .9 }) },
  8: { q: .70, p: [0, 8.4, 13.6], t: [0, 1.35, 0], f: 38, hm: 1, L: [-52, 36], look: look({ cloth: '#DDA4B7', seam: 1, moon: '#FFF1DC', mk: 2.0, amb: '#A8759E', ak: .42, mist: '#E3B2C2', mm: 1.1, mistK: .013, zen: '#DCA3B6', hor: '#EBC4D0', tint: '#FBF3DE', glow: .55, sheen: .5 }) },
  9: { q: 1.4, p: [0, 3.9, 14.6], t: [0, 3.5, 0], f: 46, hm: 2, L: [30, 12], moon: [24, 16], look: look({ cloth: '#A7A0CC', mk: 1.5, amb: '#4A4676', ak: .26, mist: '#2E2A55', mistK: .024, zen: '#07070F', stars: .8, hor: '#15132A', tint: '#E8DDEE', glow: .55, sheen: .4 }) }
};
const still = k => Object.assign(k, { rest: 1 }); // a key where the camera all but stops
const OPEN = [[0, -4.6, 2.9, 21, -.5, 2.15, 2, 48], [1.6, -1.9, 2.5, 15.2, .5, 1.95, -3.6, 48], [2.6, -.4, 3.5, 13.4, .5, 1.35, -4, 46], still([3.7, .3, 12.6, 10.9, .35, .1, -1.5, 39]), still([4.3, .32, 12.9, 10.6, .35, .06, -1.35, 38.6]), [5.6, .35, 13.6, 9.4, .35, 0, -1.05, 38]];
const OPENV = [1.5, -.2, -3.4, .5, 0, -3, 0];
/** values through keys [[t, v]], each step with a soft start and end */
const steps = (k, t) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return mix(k[i - 1][1], k[i][1], smooth((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const GUST = 3.42; // the moment the sand is swept off
/* how one scene breathes into the next: where the breath starts, how far, how soft, the ridge it pushes, the swell, the bend in the camera's way */
const TURN = {
  '1>2': { c: [5, -1.5], R: 15, w: 13, sw: .9, h: 1.5, r: 5, arc: [0, -1.0, 2.2], d: 2.8 },
  '2>3': { c: [4.6, 1.5], R: 14, w: 14, sw: .5, h: 1.1, r: 6, arc: [1.4, .6, -1.6], d: 2.6 },
  '3>4': { c: [-3.5, -1.2], R: 13, w: 9, sw: -.5, h: -.5, r: 5, arc: [0, -2.4, 0], d: 2.8 },
  '4>5': { k: 1, c: [0, 0], R: 9.5, w: 2.4, sw: 1.5, h: 0, r: 4, arc: [0, 2.2, 0], d: 2.6 },
  '5>6': { c: [0, -12], R: 30, w: 11, sw: 1.0, h: 1.2, r: 4, arc: [0, -1.5, -1.5], d: 2.8 },
  '6>7': { k: 2, c: [2, 15], R: 28, w: 4, sw: .5, h: .6, r: 7, arc: [0, 3, 2], d: 2.8 },
  '7>8': { c: [3.5, 0], R: 14, w: 12, sw: .7, h: .9, r: 4, arc: [0, -3, 3], d: 2.8 },
  '8>9': { c: [3.9, -1.5], R: 19, w: 14, sw: .9, h: 2.6, r: 5, arc: [0, 1.6, 1.5], d: 2.8 }
};
/** smooth camera path through keys [[t, ...values]] */
function path(keys, t, v0) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  const m = (k, j) => k === 0 ? (v0 ? v0[j - 1] : 0) : k === n - 1 ? 0 : keys[k].rest ? (keys[k + 1][j] - keys[k][j]) * .5 : (keys[k + 1][j] - keys[k - 1][j]) / (keys[k + 1][0] - keys[k - 1][0]);
  return a.slice(1).map((v, j) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m(i, j + 1) + (-2 * u3 + 3 * u2) * b[j + 1] + (u3 - u2) * h * m(i + 1, j + 1));
}
const breath = t => { const f = (t / 6.4) % 1; return f < .42 ? smooth(f / .42) : 1 - smooth((f - .42) / .58); };
const setA = (dst, l) => { for (let i = 0; i < 8; i++) dst[i].set(l[i * 4], l[i * 4 + 1], l[i * 4 + 2], l[i * 4 + 3]); };
const lerpA = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
/* ---------- scene 2: the night. An average model: 90 minutes a cycle, deep sleep early, dreams late ---------- */
const DEEP = [44, 30, 14, 2, 0, 0, 0], REM = [8, 14, 20, 26, 32, 32, 32], HX = h => (h - 27) * 1.7;
let profKey = '', profTex = null;
const night = (bed, wake) => { let d = 0, r = 0; const n = (wake - bed) * 60; for (let c = 0; c < 7; c++) { const s = c * 90; d += clamp(n - s - 14, 0, DEEP[c]); r += clamp(n - s - (90 - REM[c]), 0, REM[c]); } return { n: Math.round(n), d: Math.round(d), r: Math.round(r) }; };
function profile(bed, wake) {
  const key = bed.toFixed(3) + '/' + wake.toFixed(3); if (key === profKey) return; profKey = key;
  const N = 1024, a = new Float32Array(N), g = new Float32Array(N), z = new Float32Array(N), n = (wake - bed) * 60;
  for (let i = 0; i < N; i++) {
    const h = 27 + (i / (N - 1) - .5) * 10, t = (h - bed) * 60; let y = .62;
    if (t >= 0 && t <= n) { z[i] = 1; const c = Math.min(6, Math.floor(t / 90)), m = t - c * 90; y = -.42; if (m < 6 && c === 0) y = .2; if (m >= 14 && m < 14 + DEEP[c]) y = -1.38; if (m >= 90 - REM[c]) { y = .26; g[i] = 1; } }
    a[i] = y;
  }
  const R = 22, k = []; let ks = 0; for (let i = -R; i <= R; i++) { const v = Math.exp(-i * i / 90); k.push(v); ks += v; }
  const blur = s => { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let v = 0; for (let j = -R; j <= R; j++) v += s[clamp(i + j, 0, N - 1)] * k[j + R]; o[i] = v / ks; } return o; };
  const A = blur(a), G = blur(g), Z = blur(z), d = profTex.image.data, f = THREE.DataUtils.toHalfFloat;
  for (let i = 0; i < N; i++) { d[i * 4] = f(A[i]); d[i * 4 + 1] = f(smooth((G[i] - .25) / .5)); d[i * 4 + 2] = f(Z[i]); } profTex.needsUpdate = true;
}
const hm = h => { const m = Math.round(h * 60) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }, dur = m => (m >= 60 ? Math.floor(m / 60) + '시간' : '') + (m % 60 ? (m >= 60 ? ' ' : '') + m % 60 + '분' : '');
/* ---------- scene 4: twenty seconds ---------- */
const tide = T => { const f = ((T + 4.2) / 20) % 1; const s = f < .34 ? smoother(f / .34) : f < .46 ? 1 : 1 - smoother((f - .46) / .46); return mix(-.72, 1.02, s); };
const wet = T => { let m = tide(T); for (let k = 1; k <= 8; k++) m = Math.max(m, tide(T - k) - k * .10); return m; };
/* ---------- scene 5 ---------- */
const jn = s => `<span class="nb">『${s}』</span>`;
/** year, whose side (0 it cleans, 1 it does not, -1 neither: it watched the water, not the cleaning), words, words on the other side */
const EV = [
  ['2013', 0, `2013년, 쥐. 잠든 동안 뇌세포 사이 공간이 약 60% 넓어지고 베타아밀로이드가 더 빨리 빠졌다. ${jn('사이언스')}`],
  ['2019', -1, `2019년, 사람 13명. 신경이 조용해지고, 피가 빠지고, 그 자리에 뇌척수액이 밀려들었다. ${jn('사이언스')}`, '물의 흐름을 봤다.<br>청소를 잰 것은 아니다.'],
  ['2024', 1, `2024년, 쥐. 자거나 마취된 동안 뇌 청소가 오히려 줄었다고 발표했다. ${jn('네이처 뉴로사이언스')}<br>네더가드 쪽은 실험 방법이 틀렸다고 반박했다.`],
  ['2025', 0, `2025년, 쥐. 노르에피네프린의 느린 출렁임이 혈관을 펌프처럼 움직여 청소를 이끈다. ${jn('셀')}`],
  ['2026', 0, `2026년, 사람 39명. 잘 잔 다음 날 아침 피에서 아밀로이드·타우 관련 지표가 밤샘 뒤보다 높았다. 뇌에서 빠져나왔다는 해석이다. 관련 기업과 이해관계가 있다. ${jn('네이처 커뮤니케이션스')}`]];
/* ---------- scene 6: twenty-six beds, nine, eight and nine: the middle of each, as in S6 ---------- */
const LIE = [9, 8, 9].flatMap((n, r) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 2.62, -7.16 + 3.5 * r]));
const NAT = [
  ['일본과 영국의 차이는 하루 66분.<br>1년이면 약 402시간,', '16.7일', 16.7], ['한국과 영국의 차이는 하루 37분.<br>1년이면 약 225시간,', '9.4일', 9.4], ['셋 가운데 가장 길게 자는 영국이<br>비교의 기준이다.', '508분', 0]];
const NTH = ['', '첫', '두', '세', '네', '다섯'];
const once = (el, k, f) => { if (el.__k !== k) { el.__k = k; f(el); } };
const at = (el, x, y) => { const s = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (el.__t !== s) { el.__t = s; el.style.transform = s; } };
const op = (el, o) => { const s = o.toFixed(3); if (el.__o !== s) { el.__o = s; el.style.opacity = s; el.style.pointerEvents = o < .3 ? 'none' : ''; } };
/** how much of the words of scene n is there, for part k (0..1) of the block */
function here(S, n, k) {
  const t = S.t; if (S.scene === n) return S.settled ? 1 : S.intro ? smoother(span(t, 5.25 + k * .3, 6.05 + k * .35)) : S.from ? smoother(span(t, S.dur * (.60 + k * .15), S.dur * (.85 + k * .15))) : 1;
  return n === S.from ? 1 - smoother(span(t, k * .18, .5 + k * .18)) : 0;
}
function say(S, n) {
  const inn = S.scene === n; if (!inn && n !== S.from) return;
  for (const c of texts[n]) { const u = here(S, n, c.k); if (c.u !== u) { c.u = u; c.e.style.opacity = u.toFixed(3); c.e.style.transform = u >= 1 ? 'none' : `translateY(${((1 - u) * (inn ? 18 : -14)).toFixed(2)}px)`; } }
}
createStage({
  slug: '36-sleep', total: 9, intro: 6.4, res: 1.5,
  enter: Object.fromEntries(Object.entries(TURN).flatMap(([k, v]) => { const [a, b] = k.split('>'); return [[k, v.d], [b + '>' + a, v.d]]; }).concat([['default', 2.6]])),
  user: { bed: 23, wake: 30.5, ev: 2, nap: -1, napT: -99, nat: 0, natK: 0, yr: 1, yrK: 1, wave: 0, waveK: 0 },
  init(S) {
    S0 = S; W = new World($('#gl'), S.page); show = sceneBlocks($('#stage'));
    if (W.has(1)) W.u.txt.value = textRelief(['오늘 밤,', '몇 번째', '물결까지'], { w: 1280, h: 1024, size: 296, lead: 1.1, x: 24 });
    profTex = new THREE.DataTexture(new Uint16Array(4096), 1024, 1, THREE.RGBAFormat, THREE.HalfFloatType); profTex.minFilter = profTex.magFilter = THREE.LinearFilter; W.u.prof.value = profTex; profile(23, 30.5);
    $$('section').forEach(s => { const n = +s.dataset.scene, els = [...s.children].filter(e => !e.classList.contains('sr') && !('live' in e.dataset)); texts[n] = els.map((e, i) => ({ e, k: els.length > 1 ? i / (els.length - 1) : 0, u: -1 })); });
    const hold = (el, k) => el.addEventListener('pointerdown', e => { drag = k; e.preventDefault(); }); hold($('#hBed'), 'bed'); hold($('#hWake'), 'wake');
    EV.forEach((e, i) => { const b = document.createElement('button'); b.textContent = e[0]; b.onclick = () => { S.user.ev = i; S.touch(); }; $('#yrs').appendChild(b); });
    $$('#yk button').forEach(b => { b.onclick = () => { S.user.yr = +b.dataset.y; S.touch(); }; });
    window.addEventListener('pointerdown', () => {
      if (!S.settled || !S.active) return;
      if (S.scene === 6 && S.y > 290) { const g = W.ground(S.x, S.y, .35); let b = 0, bd = 1e9; LIE.forEach((q, i) => { const d = Math.hypot((g[0] - q[0]) * 1.6, g[1] - q[1]); if (d < bd) { bd = d; b = i; } }); S.user.nap = b; S.user.napT = S.time; S.touch(); }
      if (S.scene === 7 && S.x > 520) { const g = W.ground(S.x, S.y, .3), i = clamp(Math.floor((g[0] - .62) / 2.86 + .5), 0, 2); S.user.nat = S.user.nat === i + 1 ? 0 : i + 1; S.touch(); }
      if (S.scene === 9 && S.y > 300 && S.y < 616) { let b = 0, bd = 1e9; for (let i = 0; i < 5; i++) { const y = ridgeY(i); const d = Math.abs(S.y - y - 14); if (d < bd) { bd = d; b = i + 1; } } S.user.wave = S.user.wave === b ? 0 : b; S.touch(); }
    }, { passive: true });
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    show(S);
    const u = W.u, U = S.user, a = S.from || S.scene, b = S.scene, T = S.time, turning = !!S.from && !S.settled, P = turning ? S.p : 1, e = smoother(P), sa = turning ? a : b;
    const has = n => sa === n || b === n, wt = n => (b === n ? e : 0) + (turning && a === n ? 1 - e : 0), kd = 1 - Math.exp(-S.dt * 3.2);
    const ez = (k, to) => { U[k] = Math.abs(to - U[k]) < .002 ? to : U[k] + (to - U[k]) * kd; };
    let cam, L, MD, br = breath(T), bk = 1, lkA = null, lkB = null, mode = 1, amt = 0, dim = 1; const mx = S.px, my = S.py, win = [.62, -1.12, 7.5, 4.64];
    u.sa.value = sa; u.sb.value = b; u.TP.value = turning ? P : 0; u.TK.value = 0; u.SM.value = turning ? e : 0; u.time.value = T;
    u.SW.value.set(0, 0, 1, 0); u.swf.value = 0; u.TX.value.set(-2.95, -.13, 4.3, 3.44); u.DY.value.set(1, 1, 1); u.ST.value.set(0, 1, 0, 1); u.Ua0.value.set(0, 0, 0, 0); u.Ub0.value.set(0, 0, 0, 0);
    if (S.intro && !S.settled) {
      const t = S.t, sand = t < GUST + .56; cam = path(OPEN, t, OPENV);
      // the sand breathes in, sinks a little, breathes in deeper, then drops; the gust of that breath sweeps it off and there is a bed
      const w = smoother(span(t, 4.0, 5.0)), L1 = dirOf(C[1].L[0] + mx * 34, C[1].L[1] - my * 8), g = t - GUST;
      const bed = C[1].look.slice(); bed[7] = w; for (let i = 4; i < 7; i++) bed[i] *= mix(.74, 1, w); lkA = sand ? DESERT.look : bed; lkB = bed;
      u.Ua0.value.x = sand ? 1 : 0; if (sand && g > 0) { u.TP.value = clamp(g / .56, 0, .9999); u.TK.value = 3; u.TR.value.set(1.5, -1, 16, 1.3); } u.SM.value = sand ? smooth(span(t, 3.0, 3.98)) : 0;
      const l0 = dirOf(...DESERT.L); L = l0.map((q, i) => mix(q, L1[i], smoother(span(t, 2.7, 4.7)))); MD = dirOf(...DESERT.moon);
      u.SW.value.set(1.5, .4, 7.5, steps([[.9, 0], [1.75, 1.25], [2.2, .95], [3.4, 2.5], [3.58, -.22], [3.86, .06], [4.1, 0]], t));
      bk = smoother(span(t, 4.7, 6.4)); br = breath(T) * bk + steps([[3.9, 0], [4.15, .9], [4.7, 0]], t);
      u.DY.value.set(...[0, 1, 2].map(i => smoother(span(t, 4.95 + i * .22, 5.75 + i * .22))));
      const tr = span(t, 3.9, 4.45); u.ST.value.set(.34 * (1 - smoother(tr)) - .07 * Math.sin(Math.PI * span(t, 4.3, 4.8)), easeOut(span(t, 4.05, 5.0)), smooth(span(t, 4.0, 4.25)) * (1 - smooth(span(t, 5.5, 6.3))), smoother(span(t, 2.2, 3.4)));
      win[0] += mx * .35; win[1] += my * .1 - .22 * Math.max(0, -mx) * (1 + 2.2 * Math.max(0, my)); win[2] += 7 * (1 - w); win[3] += 7 * (1 - w); mode = g < 0 ? 0 : t < 4.6 ? 2 : 1; amt = mode === 1 ? smoother(span(t, 5, 6.3)) : 1; u.GT.value = g; dim = smooth(span(t, -.6, .3));
    } else {
      const A0 = C[sa], A1 = C[b], tr = TURN[sa + '>' + b] || TURN[b + '>' + sa], hump = turning ? Math.sin(Math.PI * smooth(P)) : 0;
      cam = [...A0.p, ...A0.t, A0.f].map((v, i) => mix(v, [...A1.p, ...A1.t, A1.f][i], e)); if (turning) { for (let i = 0; i < 3; i++) cam[i] += tr.arc[i] * hump; u.TR.value.set(tr.c[0], tr.c[1], tr.R, tr.w); u.TK.value = tr.k || 0; u.swf.value = tr.sw * .55; u.SW.value.set(tr.c[0], tr.c[1], tr.r, tr.h * hump); }
      const l0 = dirOf(A0.L[0] + mx * 34, A0.L[1] - my * 8), l1 = dirOf(A1.L[0] + mx * 34, A1.L[1] - my * 8); L = l0.map((q, i) => mix(q, l1[i], e)); const m0 = dirOf(...(A0.moon || A0.L)), m1 = dirOf(...(A1.moon || A1.L)); MD = m0.map((q, i) => mix(q, m1[i], e));
      win[0] += mx * .35; win[1] += my * .1 - .22 * Math.max(0, -mx) * (1 + 2.2 * Math.max(0, my));
      if (has(1)) { const w = wt(1), o = b === 1 ? smoother(span(P, .55, 1)) : 1 - smoother(span(P, 0, .5)); u.DY.value.set(o, o, o); amt = o; }
    }
    setA(u.A.value, lkA || C[sa].look); setA(u.B.value, lkB || C[b].look); const nb = n => n === 1 || n === 7 ? .3 : 1; u.Q.value.set(C[sa].q, C[b].q, S.intro && !S.settled ? mix(1, .3, smooth(span(S.t, 3.4, 4.2))) : mix(nb(sa), nb(b), e), 0);
    /* values of the scenes */
    const val = (n, v0, v1) => { if (sa === n) { u.Ua0.value.set(...v0); u.Ua1.value.set(...(v1 || [0, 0, 0, 0])); } if (b === n) { u.Ub0.value.set(...v0); u.Ub1.value.set(...(v1 || [0, 0, 0, 0])); } };
    const reach = smooth(span(Math.hypot(mx, my), .04, .22));
    if (has(2)) {
      if (drag && !S.down) { drag = null; S.touch(); }
      if (drag && S.scene === 2) { const p0 = W.project(0, 0, 3.1)[0], p1 = W.project(1, 0, 3.1)[0], h = 27 + (S.x - p0) / (p1 - p0) / 1.7, q = Math.round(h * 12) / 12; if (drag === 'bed') U.bed = clamp(q, 22.25, U.wake - 1.5); else U.wake = clamp(q, U.bed + 1.5, 31.75); }
      profile(U.bed, U.wake);
    }
    if (has(3)) { // eyes: quick jumps, short rests
      const n = Math.floor(T / .62), rnd = k => { const x = Math.sin(k * 91.7 + 4.1) * 43758.5453; return x - Math.floor(x); }, rest = k => (Math.floor(k / 9) % 3 === 2 ? .12 : 1), pos = k => [(rnd(k) * 2 - 1) * 1.15 * rest(k), (rnd(k + 500) * 2 - 1) * .22 * rest(k)], f = smooth(clamp((T / .62 - n) / .22)), p0 = pos(n - 1), p1 = pos(n);
      val(3, [mix(mix(p0[0], p1[0], f), mx * 1.35, reach), mix(mix(p0[1], p1[1], f), my * .5, reach), 0, 0]);
    }
    if (has(4)) val(4, [tide(T), wet(T), 0, 0], [0, 0, 0, .62 * reach]);
    if (has(5)) { const s = EV[U.ev][1], k = .5 + .5 * Math.sin(T * .7), q = s < 0 ? .3 + .1 * k : .1; val(5, [s === 0 ? .5 + .3 * k : q, s === 1 ? .5 + .3 * k : q, U.ev, 0]); }
    if (has(6)) { const f = (T + 3) % 8.3, n = T - U.napT; val(6, [U.nap, n >= 0 && n < 1.2 ? smooth(n / .12) * (1 - smooth((n - .7) / .5)) : 0, 1 * (.30 + .70 * smooth(f / .14) * (1 - smooth((f - .45) / .3))), 0]); }
    if (has(7)) { ez('natK', U.nat ? 1 : 0); const k = 7 / 508; val(7, [442 * k, 471 * k, 508 * k, U.natK], [U.nat ? U.nat - 1 : 9, 0, 0, 0]); }
    if (has(8)) val(8, [1, 0, 0, 0]);
    if (has(9)) { ez('waveK', U.wave); const auto = 5.4 * (.5 - .5 * Math.cos((T + 9) * Math.PI / 10)); val(9, [U.wave ? U.waveK : auto, smooth(clamp(U.waveK)), 0, 0]); }
    /* boxes */
    W.strands.forEach(s => { s.visible = has(s.userData.k); }); W.boxScene.visible = has(8);
    if (has(8)) {
      ez('yrK', U.yr); const inn = b === 8, off9 = turning && (a === 9 || b === 9), k = turning ? (inn ? P : 1 - P) : 1;
      u.LS.value.w = smoother(span(k, .55, 1)); u.bmix.value = U.yrK;
      W.setBoxes((i, q) => {
        const late = i / 50, y1 = i >= 30 ? 1 - smoother(span(U.yrK, (i - 30) / 40, .5 + (i - 30) / 40)) : 0; let y = y1 * 9, x = 0, z = 0, r = 0, s = y1 > .98 ? 0 : 1;
        if (k < 1) { const w = span(k, .30 + late * .34, .66 + late * .34); if (off9) { const g = 1 - span(k, .25 + (1 - late) * .15, .85 + (1 - late) * .15); x = g * g * (q.x - 1.2) * 2.4; y += 1.8 * Math.sin(Math.PI * Math.min(1, g * 1.3)) - 7 * g * g * g; z = g * g * (q.z + 3) * 1.1; r = g * g * (q.c - .5) * 7; } else { const f = 1 - w; y += 15 * f * f; r = f * (q.c - .5) * 1.4; if (w <= 0) s = 0; } }
        return { x, y, z, r, s };
      });
    } else u.LS.value.w = 0;
    if (b === 9 || (turning && a === 9)) dim = mix(1, mix(.62, 1, .5 + .5 * Math.sin(T * Math.PI / 5)), wt(9));
    cam[1] += .05 * Math.sin(T * .37); cam[0] += .05 * Math.sin(T * .23); // the camera itself breathes a little
    u.br.value = br; u.bk.value = bk; u.L.value.set(...L).normalize(); u.MD.value.set(...MD).normalize(); u.WN.value.set(...win); u.mode.value = mode; u.amt.value = amt; W.dust.visible = amt > .01; W.dustGeo.setDrawRange(0, mode === 1 ? 2400 : 9000);
    W.view([cam[0], cam[1], cam[2]], [cam[3], cam[4], cam[5]], cam[6], (S.intro && !S.settled) ? 1.8 : Math.max(C[sa].hm ?? 1.6, C[b].hm ?? 1.6), 70, 1.12 + (turning ? .4 * Math.sin(Math.PI * e) : 0));
    W.moon(MD, cam[6]);
    if (has(4)) { const g = W.ground(640 + mx * 640, 360 + my * 360); for (const v of [sa === 4 ? u.Ua1.value : null, b === 4 ? u.Ub1.value : null]) if (v) { v.x = g[0]; v.y = g[1]; } }
    W.fin.tm.value = T % 10; W.fin.dim.value = dim; W.fin.vig.value = mix(sa === 6 ? .12 : sa === 3 || sa === 8 ? .25 : .5, b === 6 ? .12 : b === 3 || b === 8 ? .25 : .5, e);
    W.render({ bloom: .22 - .12 * (S.intro && !S.settled ? smooth(span(S.t, 4, 5)) : wt(1)), threshold: .8 });
    /* words that move with the picture */
    for (let n = 1; n <= 9; n++) say(S, n);
    if (has(2)) {
      const o = here(S, 2, .7), m = night(U.bed, U.wake), y0 = .62, k1 = W.project(HX(U.bed), y0, 3.1), k2 = W.project(HX(U.wake), y0, 3.1); at($('#hBed'), k1[0], k1[1]); at($('#hBed b'), Math.max(-78, 44 - k1[0]), 0); at($('#hWake'), k2[0], k2[1]); op($('#hBed'), o); op($('#hWake'), o);
      const c = Math.min(4, Math.floor(m.n / 90 - .12)), d = W.project(HX(U.bed + (14 + 22) / 60), -1.38, 3.2), r = W.project(HX(U.bed + (c * 90 + 90 - REM[c] / 2) / 60), .1, 3.2), lr = $('#remL');
      at($('#deepL'), d[0] - 30, d[1] + 8); op($('#deepL'), o); at(lr, r[0] - 60, r[1] + 58); op(lr, o * (m.r > 30 ? 1 : 0));
      once($('#hBed span'), U.bed, x => { x.textContent = hm(U.bed); }); once($('#hWake span'), U.wake, x => { x.textContent = hm(U.wake); });
      once($('#sumA'), m.n, x => { x.textContent = dur(m.n) + '을 자면'; });
      once($('#sumB'), m.r + '/' + m.d, x => { const lr = Math.round((1 - m.r / 100) * 100), ld = Math.round((1 - m.d / 90) * 100); x.innerHTML = `<span class="rose">꿈 ${m.r}분</span>, <span class="lav">깊은 잠 ${m.d}분</span>` + (m.n < 440 ? `. 7시간 30분 잘 때보다 꿈은 ${lr}% 적고 깊은 잠은 ${ld > 0 ? ld + '% 적다' : '그대로다'}` : ''); });
    }
    if (has(4)) { const f = ((T + 4.2) / 20) % 1, k = [bump(f, .74, .98), bump(f, .90, 1.10), bump(f, .06, .46)], el = $('#ph').children; for (let i = 0; i < 3; i++) { const s = (.62 + .38 * k[i]).toFixed(3); if (el[i].__o !== s) { el[i].__o = s; el[i].style.opacity = s; } } }
    if (has(5)) {
      const o = here(S, 5, .8), el = $('#yrs').children; op($('#yrs'), o); for (let i = 0; i < 5; i++) { const q = W.project(0, .1, -3.0 + 1.52 * i); at(el[i], q[0], q[1] - 34); const s = U.ev === i ? '1' : '.82'; if (el[i].__o !== s) { el[i].__o = s; el[i].style.opacity = s; } }
      const E = EV[U.ev]; once($('#evL'), U.ev, x => { x.innerHTML = E[1] <= 0 ? E[2] : ''; }); once($('#evR'), U.ev, x => { x.innerHTML = E[1] === 1 ? E[2] : E[1] < 0 ? E[3] : ''; }); op($('#evL'), o); op($('#evR'), o);
    }
    if (has(7)) {
      const o = here(S, 7, .5), k = U.natK; op($('#n0'), o * (1 - smooth(k * 2))); op($('#n1'), o * smooth(k * 2 - 1));
      if (U.nat) once($('#n1'), U.nat, () => { const n = NAT[U.nat - 1]; $('#nA').innerHTML = n[0]; $('#nB').textContent = n[1]; let s = ''; for (let i = 0; i < Math.floor(n[2]); i++) s += '<i></i>'; if (n[2] % 1 > .01) s += `<i style="width:${(22 * (n[2] % 1)).toFixed(1)}px"></i>`; $('#nC').innerHTML = s; });
      for (let i = 0; i < 3; i++) { const q = W.project(.62 + 2.86 * i, 0, 3.98); at($('#t' + i), q[0] - 58, q[1] - 13); op($('#t' + i), o); }
    }
    if (has(8)) { op($('#yk'), here(S, 8, 1) * (turning && b === 8 ? smooth(span(P, .92, 1)) : 1)); once($('#yk'), U.yr, () => { $$('#yk button').forEach(q => q.classList.toggle('on', +q.dataset.y === U.yr)); $('#mk').textContent = U.yr ? '한국 수면 시장은 약 5조 원으로 보도됐다.' : '협회 자료로는 2021년에 3조 원이었다.'; }); }
    if (has(9)) { const o = here(S, 9, .5), k = smooth(clamp(U.waveK)); op($('#w0'), o * (1 - k)); op($('#w1'), o * k); if (U.wave) once($('#w1'), U.wave, x => { x.textContent = `${NTH[U.wave]} 번째 물결까지, 약 ${dur(U.wave * 90)}`; }); }
  }
});
const bump = (f, a, b) => { const q = f < a - .5 ? f + 1 : f; return smooth(span(q, a, a + .05)) * (1 - smooth(span(q, b - .05, b))); };
const ridgeY = i => { const z = [6.0, 2.4, -2.2, -8.0, -16][i], H = [1.5, 1.66, 2.17, 3.07, 4.43][i]; return W.project(0, H, z)[1]; };
