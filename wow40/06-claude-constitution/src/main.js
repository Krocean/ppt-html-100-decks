import { createStage, sceneBlocks, seeded, span, smoother, smooth, mix, clamp, easeOut, easeIn, easeInOut, backOut, expoOut } from './stage.js';
import { THREE, World, V3, U, COL, fibreTex, noiseTex } from './core.js';
import { Paper, decalTex, setLine, stroke } from './paper.js';
import { Solids, sort } from './solids.js';
import { Vines } from './vines.js';
import { Hairs, Dust } from './motes.js';
import { track, tracks } from './curve.js';
import { Lattice } from './lattice.js';
import { Words, INKED } from './words.js';
import * as X from './sets.js';
import * as O from './open.js';
import G4 from './g4.json';
import G9 from './g9.json';
import { C, HOME, camera, look } from './film.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], RAD = Math.PI / 180;
let W, paper, solids, fm, vines1, field, hairs, dust, motes, embers, ash, blocks, bar2, strings, lat, tower, cove, glass, words, leaf, lastF = 0;
const PHI = 101 * RAD, HIT = .98, INTRO = 7.4, SAY = 4.35, SLAM = 5.42, DUR = [0, 2.6, 2.6, 2.5, 2.4, 2.4, 2.4, 2.4, 2.6];
const AZ0 = -236, EL0 = 31, GAP = 52, LY = C[5][1] + 19; // the light before the turn ; the seven lines
const slab = t => 2700 * easeInOut(span(t, .37, .86), 1.7);
const pov = tracks([
  { t: 0, x: 26, y: -48, z: 9, d: 74, pitch: 86, yaw: 58, roll: 6, fov: 38, focus: 70, aper: 2.4, hz: 50 },
  { t: .34, x: 24, y: -20, z: 16, d: 96, pitch: 90, yaw: 40, roll: 4, fov: 46, focus: 92, aper: 2.2, hz: 110 },
  { t: .64, x: 14, y: 90, z: 92, d: 220, pitch: 101, yaw: 6, roll: 1, fov: 60, focus: 330, aper: 1, hz: 1600 },
  { t: 1, x: 0, y: 140, z: 120, d: 270, pitch: 106, yaw: -6, roll: 0, fov: 66, focus: 300, aper: .6, hz: 4000 }]);
const fly = tracks([
  { t: 1, x: 10, y: 10, z: 20, d: 700, pitch: 62, yaw: 13, fov: 44, focus: 640, aper: 1.2 },
  { t: 1.3, x: 6, y: 70, z: 40, d: 800, pitch: 53, yaw: 10, focus: 740, aper: 1 },
  { t: 1.95, x: 0, y: 176, z: 0, d: 1000, pitch: 9, yaw: 3, fov: 42, focus: 1000, aper: .5 },
  { t: 2.8, x: 0, y: 130, z: 0, d: 2500, pitch: 13, yaw: -2, fov: 38, focus: 2450, aper: .8 },
  { t: 3.3, x: 0, y: 130, z: 0, d: 2440, pitch: 19, yaw: -4, focus: 2400, aper: .8 },
  { t: 5.42, ...HOME[1], d: 1560, yaw: -10.2 }, { t: 7.1, ...HOME[1] }]);
const lid = track([[0, 84], [.25, 80], [.55, 52], [.8, 18], [HIT, 0], [1.06, 0], [1.3, 15], [1.7, 70], [2.1, 105], [2.45, 99.5], [2.8, 101]]);

/* ---------- words pressed into the sheet: one slot for odd pages, one for even ---------- */
const DEC = []; let hereDecal; const COVE = { y0: 200, R: 240, top: 2600 };
function decal(n, w, h, k, cx, cy, items, o = {}) { DEC[n] = { tex: hereDecal(n) ? decalTex(w, h, k, items) : null, R: [C[n][0] + cx, C[n][1] + cy, w / 2, h / 2 * (o.tall || 1)], in: o.in || [.55, .85], out: o.out, ink: o.ink ?? 1, deep: o.deep ?? 4.5, col: o.col || COL.ink.clone().multiplyScalar(1.1) }; }
/* ---------- pieces of the page laid on the sheet ---------- */
const plane = {};
function lay(f) { for (const n in plane) { const o = plane[n]; if (o.el.style.visibility !== 'hidden') o.el.style.transform = W.lay(o.O, o.ux || V3(1, 0, 0), o.vy || V3(0, -1, 0)); } }
const anim = []; // elements with data-in
let S0 = null, grab = null;
const OFF = { set() { }, show() { }, cords() { }, s: [], vines: { smax: 0 } }; OFF.c = OFF; // stands for a thing that is not on this page
const K = (key, d) => S0 && S0.user[key] !== undefined ? S0.user[key] : d;

createStage({
  slug: 'claude-constitution', total: 9, intro: INTRO, enter: { default: 2.4, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].flatMap(n => [[n + '>' + (n + 1), DUR[n]], [n + 1 + '>' + n, DUR[n] * .8]])) },
  user: { k2: .62, k3: 1, k4: 0, k4p: 0, k4t: -99, k5: null, k7: 1, k8: 0, st: [] },
  init(S) {
    // the page of one slide on a Mac shows the turn to its scene and the scene: what only other scenes need is left out there (S.page = 0: everything is made)
    const here = (...p) => !S.page || p.includes(S.page); hereDecal = n => here(n, n + 1);
    S0 = S; const rnd = seeded(7); W = new World($('#gl')); U.tN.value = noiseTex(W.r); const tF = fibreTex(rnd); paper = new Paper(W, tF); solids = new Solids(W, tF); const u = paper.u, m2 = document.createElement('canvas').getContext('2d');
    // 1
    U.uG.value.set(O.R1.x, O.R1.y, O.R1.hw, O.R1.hh); fm = vines1 = OFF;
    if (here(1, 2)) {
      field = O.wordField(); U.tG.value = field.tex;
      u.tT.value = O.printTex(1.3, -780, 564, 1560, 1260, (x, y) => field.at(x, y) > -17 || (y < -70 && y > -330), 0); T1 = u.tT.value; u.tT2.value = O.printTex(1.3, 0, 0, 1560, 840, null, 60);
      fm = O.forme(solids); const iv = O.ivy(field.at, rnd);
      const a = iv.grow(-500, -30, 0, 1500, { side: 1, off: 62, leave: 900, to: [-560, 900], size: 38 }); iv.twig(a, .3, 1.2, 420, { side: -1 });
      const b = iv.grow(120, -40, .3, 1400, { side: -1, leave: 700, to: [300, 900], every: 52, size: 36 }); iv.twig(b, .4, -1, 400, { every: 44, size: 38 });
      const c = iv.grow(560, -30, -.2, 1500, { side: -1, leave: 800, to: [620, 1000], size: 54 }); iv.twig(c, .35, 1.4, 500, { to: [900, 0] });
      iv.twig(a, .12, 3.6, 330, { side: -1, to: [-900, -330], leave: 60, size: 40 }); iv.twig(c, .1, 2.2, 420, { to: [760, -420], leave: 40, size: 44 }); iv.twig(b, .06, 2.7, 170, { to: [330, -300], leave: 20, size: 26, every: 22 });
      iv.grow(-860, -420, .5, 420, { s0: 1500, to: [-560, -330], leave: 1, size: 92, every: 44, r0: 8 }); iv.grow(900, -60, .2, 900, { s0: 1100, to: [840, 900], leave: 1, size: 60 }); iv.grow(-880, 60, 0, 900, { s0: 1300, to: [-800, 900], leave: 1, size: 62 });
      vines1 = new Vines(W, iv.out, O.FOLD(PHI), {}, rnd);
    }
    hairs = !here(1) ? OFF : new Hairs(W, 26, -70); const r2 = seeded(3);
    dust = new Dust(W, 900, i => { const ed = i % 4, x = ed < 2 ? (r2() - .5) * 1900 : (ed === 2 ? -1 : 1) * 960, y = ed < 2 ? -110 - r2() * 20 : -90 + r2() * 480, sp = 300 + 1500 * r2() ** 2; return { p: [x, y, 4 + r2() * 30], v: [(ed < 2 ? (r2() - .5) * .9 : ed === 2 ? -1 : 1) * sp, (ed < 2 ? -1 : (r2() - .5) * .8) * sp, 60 + 900 * r2() ** 2], size: 4 + 9 * r2() + 60 * r2() ** 9, seed: r2() }; });
    motes = new Dust(W, 90, i => ({ p: [(r2() - .5) * 1700, (r2() - .5) * 1100 - 100, 30 + r2() * 520], v: [0, 0, 0], size: 3 + 6 * r2(), seed: r2() }));
    { const a = setLine(m2, '이 글의 첫 독자는', '66px Title', 24, 118, -1.2, 0, .35, 66), x = 24 + a.width + 30, b = setLine(m2, '사람이 아니다', '112px Title', x, 118, -2.5, .6, .6, 112); decal(1, 1280, 170, 1.5, 34, -152, [...a, ...b], { deep: 6 }); const X0 = 34 - 640 + x; bar2 = !here(1) ? OFF : O.bar(solids, X0 - 6, X0 + b.width + 8, -152 + 85 - 146, -152 + 85 - 14); }
    plane[1] = { O: V3(-250, -212, .5) };
    // 2
    if (here(2, 3)) u.tR.value = X.rulesTex(); decal(2, 960, 130, 1.6, 0, 152, setLine(m2, '규칙은 예상한 날에만 통한다', '74px Title', 22, 90, -1.5, 0, .82, 74), { in: [.60, .86] });
    plane[2] = { O: V3(-420, C[2][1] + 90, -26) };
    embers = new Dust(W, 260, i => { const an = r2() * 6.283, q = .86 + r2() * .4; return { p: [Math.cos(an) * 640 * q, C[2][1] + Math.sin(an) * 330 * q, 0], v: [(r2() - .5) * 160, (r2() - .5) * 160, 120 + 380 * r2()], size: 2.2 + 3.6 * r2(), seed: r2() }; }, V3(1, .30, .05));
    ash = new Dust(W, 700, i => ({ p: [(r2() - .5) * 1700, C[2][1] + (r2() - .5) * 1000, 4], v: [900 + 1700 * r2(), (r2() - .35) * 700, 100 + 700 * r2()], size: 7 + 26 * r2() ** 2, seed: r2() }), V3(.03, .026, .022));
    // 3
    lat = !here(3, 4) ? OFF : new Lattice(W, seeded(21)); { const it = [...setLine(m2, '새장보다는', '92px Title', 30, 96, -1, 0, .35, 92), ...setLine(m2, '격자 울타리에 가깝게', '92px Title', 30, 204, -1, .4, .82, 92)]; decal(3, 1240, 240, 1.5, 24, -146, it, { in: [.58, .86], tall: 1.32 }); }
    plane[3] = { O: V3(C[3][0] - 570, C[3][1] - 300, .5), vy: V3(0, -1.32, 0) };
    // 4
    tower = !here(4, 5) ? OFF : new X.Tower(solids, -820); tower.cords(solids, [0, 1, 2, 3, 4, 5, 6].map(i => 15 + i * GAP)); cove = paper.add(X.coveGeo(C[4][0], C[4][1] + COVE.y0, COVE.R, COVE.top, 2350)); const wq = z => X.wallQ(COVE.y0, COVE.R, z);
    { const it = [...setLine(m2, '1월,', '88px Title', 20, 92, -2, 0, .1, 88), ...setLine(m2, '네 가지에 순서를 매겼다', '88px Title', 20, 196, -2, .14, .82, 88)]; decal(4, 960, 240, 1.5, 420, wq(838), it, { in: [.62, .86], out: [.04, .24] }); }
    plane[4] = { O: V3(C[4][0], C[4][1] + COVE.y0 + COVE.R - 1, 0), ux: V3(1.62, 0, 0), vy: V3(0, 0, -1.62) };
    // 5
    decal(5, 1420, 160, 1.4, -72, 478, setLine(m2, '그래도 일곱 줄은 넘지 않는다', '114px Title', 20, 122, -2, 0, .82, 114), { in: [.56, .82], tall: 1.45 }); plane[5] = { O: V3(C[5][0] - 700, C[5][1] + 270, .5), ux: V3(1.2, 0, 0), vy: V3(0, -1.7, 0) };
    const six = ['대량 살상 무기를 돕는 일', '핵심 기반 시설 공격', '해로운 사이버 작전', 'Anthropic의 감독 능력을 뚜렷이 해치는 일', '불법적인 권력 장악을 돕는 일', '아동 성착취물', '인류의 큰 부분을 죽이거나 힘을 빼앗는 일']; ball = !here(5, 6) ? OFF : new X.Ball(solids); strings = !here(5, 6) ? OFF : new X.Strings(W, C[5][0], LY, GAP); $('#ln').innerHTML = six.map((t, i) => `<p class="lnp" data-in="${.74 + i * .03}" style="right:0;top:${(112.5 + i * GAP / 1.7).toFixed(1)}px">${t}</p>`).join('');
    // 6
    if (here(5, 6, 7)) u.tW.value = X.bledTex(); glass = !here(6, 7) ? OFF : new X.Glass(solids); decal(6, 900, 120, 1.6, -190, -268, setLine(m2, '모른다고 적은 헌법', '66px Title', 20, 84, -1.2, 0, .82, 66), { in: [.6, .84], out: [0, .2] }); plane[6] = { O: V3(C[6][0] - 620, C[6][1] - 318, .5) };
    // 7
    words = !here(7, 8) ? OFF : new Words(W, seeded(12), { uCurl: X.CURL.uCurl, glsl: X.CURL_GLSL }); leaf = paper.add(X.sheetGeo(C[7][0], C[7][1], 2300, 1500)); Object.assign(u, X.CURL); u.uCurl = X.CURL.uCurl;
    decal(7, 620, 240, 1.6, -330, 246, [...setLine(m2, '12월, 순위에서', '74px Title', 20, 88, -1.5, 0, .4, 74), ...setLine(m2, '성격으로', '74px Title', 20, 184, -1.5, .45, .82, 74)], { in: [.6, .86] }); plane[7] = { O: V3(C[7][0] - 594, C[7][1] + 134, 1.5) };
    { const tr = [], q = seeded(9), stem = (x, y, an, L, r0, r1, s0) => { const p = []; let a = an; for (let d = 0; d <= L; d += 9) { if (r0 < 10 && INKED.some(w => Math.abs(w[0] - x) < 56 && Math.abs(w[1] - 6 - y) < 27)) break; p.push([x, y, 5 + r0 * .3]); x += Math.sin(a) * 9; y += Math.cos(a) * 9; a += (q() - .5) * .16; } if (p.length > 3) tr.push({ pts: p, s0, r0, r1, leaf: null }); return p.length ? p : [[x, y, 5]]; };
      const t0 = stem(0, -296, .02, 380, 17, 7, 0), at = (p, u) => p[Math.floor(u * (p.length - 1))]; for (const [u, an, L] of [[.42, -.95, 260], [.52, .85, 270], [.66, -.6, 230], [.76, .62, 230], [.9, -.25, 170], [.96, .35, 150]]) { const p = at(t0, u), r = stem(p[0], p[1], an, L, 8, 2.5, 380 * u); for (const k of [.45, .7]) { const z = at(r, k); stem(z[0], z[1], an + (k > .5 ? .7 : -.6), 110, 3.6, 1.4, 380 * u + L * k); } } for (const an of [2.2, -2.1, 2.7, -2.75]) stem(0, -286, an, 90 + 70 * q(), 9, 2, 0);
      trunk = !here(7, 8) ? OFF : new Vines(W, tr, X.CURL_GLSL + `uniform vec3 uOff;vec3 mapP(vec3 a){return curl(a+uOff);}`, { uCurl: X.CURL.uCurl, uOff: { value: V3(C[7][0] + 240, C[7][1], 0) } }, rnd); }
    // 8
    const bx = [[-645, 645, 345, 215], [-645, 645, 215, -165], [-380, 425, -40, -330]], blk = (x, y) => bx.some(b => x > b[0] - 8 && x < b[1] + 8 && y < b[2] + 6 && y > b[3] - 6);
    T8 = !here(8, 9) ? null : O.printTex(1.3, -780, 456, 1560, 912, (x, y) => blk(x, y), 200, g => { g.font = '66px Title'; [...setLine(g, '누가 틀렸다고 말하나', '66px Title', 780 - 616, 456 - 268, -1.2, 0, 1, 66)].forEach(i => i.draw(g)); });
    { const q = seeded(31), it = [], s1 = (pts, w, a, b) => it.push(stroke(pts.map(p => [p[0] + 650, 360 - p[1]]), w, a, b, q));
      const wd = (font, t) => { m2.font = font; return m2.measureText(t).width; }, c0 = 60 + wd('30px Text', '소프트웨어를 '), c1 = c0 + wd('30px Text', '산 사람처럼'), cy = 107, a = -345 + wd('22px Title', '현실적으로 우리는 '), b = -345 + wd('22px Title', '현실적으로 우리는 Claude의 판단력이 아직 충분하다고 보지 않으며');
      s1([[c0 + 20, cy + 23], [(c0 + c1) / 2, cy + 27], [c1 + 2, cy + 18], [c1 + 14, cy - 2], [c1 - 14, cy - 23], [(c0 + c1) / 2, cy - 27], [c0 + 4, cy - 22], [c0 - 13, cy], [c0 + 8, cy + 22], [c0 + 50, cy + 31]], 3.2, 0, .25);
      s1([[-613, 182], [-617, 90], [-612, -18]], 3, .5, .58); s1([[-612, -18], [-606, -70], [-560, -112], [-470, -126], [-362, -118]], 2.8, .58, .72); s1([[-362, -118], [-376, -109]], 2.6, .72, .74); s1([[-362, -118], [-375, -129]], 2.6, .74, .76); s1([[a, -126], [(a + b) / 2, -129], [b, -125]], 3, .78, .9);
      S8 = it.map(o => ({ a0: o.a0, a1: o.a1, P: o.P.map(p => [p[0] - 650, 360 - p[1]]) })); pencil = !here(8, 9) ? OFF : new X.Pencil(solids); decal(8, 1300, 720, 1.4, 0, 0, it, { in: [.62, 1], out: [.02, .2], deep: 1.6, col: COL.seal.clone().multiplyScalar(.85) }); }
    plane[8] = { O: V3(C[8][0], C[8][1], .5) };
    // 9
    { const E9 = 172, w9 = !here(9) ? [] : [0, 1].map(k => { const s9 = sort(G9, k, E9, { high: 1.18, curve: 7, beard: .12 }); s9.geo.translate(k ? 0 : -s9.adv, -.35 * E9, 0); return solids.add(s9.geo, solids.mat({ base: V3(.64, .60, .54).multiplyScalar(1 - .04 * k), rough: .32, wet: .5, seed: 9 + 40 * k })); }); why = !here(9) ? OFF : { show: v => w9.forEach(o => o.show(v)), set: m => w9.forEach(o => o.set(m)) }; const it = setLine(m2, '언제', E9 + 'px Title', 155 - .88 * E9, 155, 0, 0, 0, E9); if (here(9)) u.tWhy.value = decalTex(310, 190, 1.6, it); u.uStC.value.copy(COL.seal).multiplyScalar(.9);
      decal(9, 900, 270, 1.6, -130, -120, [...setLine(m2, '언제 규칙을 주고,', '104px Title', 20, 104, -2.5, 0, .4, 104), ...setLine(m2, '언제 이유를 주는가', '104px Title', 20, 234, -2.5, .45, .82, 104)], { in: [.70, .92] }); plane[9] = { O: V3(C[9][0], C[9][1], .5) };
      const p = []; for (let i = 0; i < 26; i++) p.push([168 + 10 * Math.sin(i * .19) + i * .8, 34 - i * .6, i * 4.2]); const p2 = []; for (let i = 0; i < 40; i++) p2.push([168 + i * 5, 30 - 26 * Math.sin(i * .11), 4 + 5 * Math.sin(i * .3) ** 2]); sprout = !here(9) ? OFF : new Vines(W, [{ pts: p, s0: 0, r0: 3.4, r1: 1.5, leaf: { every: 22, size: 34, from: 30 } }, { pts: p2, s0: 40, r0: 3, r1: 1.2, leaf: { every: 26, size: 30, from: 26 } }], `uniform vec3 uOff;vec3 mapP(vec3 a){return a+uOff;}`, { uOff: { value: V3(C[9][0] - 330, C[9][1] + 188, 0) } }, seeded(77)); }
    // elements
    for (const n in plane) plane[n].el = $(`section[data-scene="${n}"]`);
    $$('[data-in]').forEach(e => anim.push({ e, n: +e.closest('section').dataset.scene, a: Math.min(.91, +e.dataset.in), burn: e.dataset.burn ? +e.dataset.burn : null, o: -1 }));
    handles(S); blocks = sceneBlocks($('#stage'));
  },
  resize(S) { if (W) W.resize(S.res); },
  draw(S) {
    blocks(S); const T = S.intro ? S.t : 99, A = S.intro && T < HIT + .04;
    let f = S.from ? (Math.abs(S.from - S.scene) === 1 ? mix(S.from, S.scene, S.p) : mix(S.from, S.scene, smoother(S.p))) : S.scene; f = clamp(f, 1, 9);
    lastF = f; const n = Math.min(8, Math.floor(f)), t = f - n; // t = progress of the turn n -> n+1
    const on = (a, b) => f > a && f < b, inn = k => clamp(f - (k - 1)), out = k => clamp(f - k);
    const u = paper.u; U.uTime.value = S.time;
    /* camera */
    const c = A ? pov(T) : S.intro ? fly(T) : camera(f); let phi = lid(T); const k = T - HIT, sh = k > 0 ? Math.exp(-6 * k) : 0, k2 = T - SLAM, sh2 = k2 > 0 ? Math.exp(-7.5 * k2) : 0;
    c.sx = Math.sin(k * 61) * 26 * sh + Math.sin(k2 * 57) * 13 * sh2; c.sy = Math.cos(k * 53) * 30 * sh + Math.cos(k2 * 51) * 22 * sh2; c.roll = ((c.roll || 0) + Math.sin(k * 47) * 1.1 * sh) * RAD; c.pitch *= RAD; c.yaw *= RAD;
    if (!A) { const b = S.intro ? smoother(span(T, 5, INTRO)) : 1; c.yaw += S.px * 3 * RAD * b; c.pitch += S.py * -.6 * RAD * b; c.x += Math.sin(S.time * .23) * 5 * b; c.d += Math.sin(S.time * .31) * 9 * b; }
    /* light */
    const l = look(f), ps = Math.max(0, 1 - Math.abs(f - Math.round(f)) * 0 ); let az = l.az + S.px * 26 * ps + S.px * 18 * clamp(2 - f) + Math.sin(S.time * .23) * 5 * clamp(2 - f) * (S.intro ? smoother(span(T, 5, INTRO)) : 1), el = l.el - S.py * 8 - S.py * 8 * clamp(2 - f);
    if (S.intro) { const w = smoother(span(T, 1.3, 2.7)), v = backOut(span(T, SLAM, SLAM + .95), .9); az = T < SLAM ? mix(-197, AZ0, w) : mix(AZ0, az, v); el = T < SLAM ? mix(11, EL0, w) : mix(EL0, el, v); } az *= RAD; el = Math.max(el, 7) * RAD; U.uL.value.set(Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el));
    /* the falling type takes the light away once: no flicker as its strokes sweep past */ const cov = A ? smooth(span(T, .34, .60)) : 0, I = (A ? .62 * mix(1, .55, cov) : l.I) / Math.pow(Math.max(U.uL.value.z, .2), .85), dk = A ? mix(1, .44, cov) * mix(.4, 1, smooth(phi / 60)) : 1; U.uSun.value.set(l.sr * I, l.sg * I, l.sb * I); U.uAmb.value.set(l.ar * dk, l.ag * dk, l.ab * dk); U.uBounce.value.set(l.br * dk, l.bg * dk, l.bb * dk);
    U.uGlow.value = A ? 1.6 * (1 - smooth(span(T, .5, .9))) : f > 2 && f < 4 ? .55 * smooth(f - 2) * smooth(4 - f) : f > 8 ? 1.1 * smooth(f - 8) : 0; if (A) { U.uHaze.value.set(.60, .385, .185); U.uHazeD.value.set(c.hz, c.hz * 4.2); } else { U.uHaze.value.set(l.hr, l.hg, l.hb); U.uHazeD.value.set(l.hz1, l.hz2); }
    const wide = c.d > 1900 && f < 2 ? 1300 : l.shw; U.uShC.value.set(mix(l.cx + l.shx, c.x, n === 4 || f <= 1 ? 0 : smooth(Math.sin(Math.PI * t))), mix(l.cy + l.shy, c.y, f <= 1 ? 0 : smooth(Math.sin(Math.PI * t))), wide, wide); U.uSoft.value = l.soft; U.uFocus.value = c.focus; U.uAper.value = c.aper;
    U.uGobo.value.set(l.cx + l.gx, l.cy + l.gy, l.gr, l.gs * (S.intro ? smoother(span(T, 2.6, 5)) : 1)); const fl = 1 + .10 * Math.sin(S.time * 7.1) + .07 * Math.sin(S.time * 11.7 + 1); U.uFire.value.set(C[2][0] + l.fx, C[2][1] + l.fy, l.fz, l.fw * fl * (on(1, 3) ? 1 : 0));
    /* the first page */
    const one = f < 2; u.uGK.value.set(A || !one ? 0 : 1, A ? 0 : 1, A ? 0 : mix(1, .55, smooth(span(T, 2.2, 6))), 0); U.uRefl.value = A || !one ? 0 : 1; u.uLid.value.set(O.HINGE, .9 * O.EM, phi * RAD, one ? 970 : 0); if (f < 3) { u.tT.value = T1; u.uTR.value.set(0, -66, 780, 630); u.uTA.value.set(A ? 0 : 1, A ? 0 : 1); } else { u.tT.value = T8; u.uTR.value.set(C[8][0], C[8][1], 780, 456); u.uTA.value.set(f <= 8 ? 1 : 1 - smooth(span(t, .0, .2)), 0); } if (k2 > 0 && k2 < 1) u.uRing.value.set(280, -200, k2 * 2400, .42 * Math.exp(-3.5 * k2)); else u.uRing.value.set(0, 178, k * 2600, k > 0 && k < 1 ? .5 * Math.exp(-3.5 * k) : 0);
    { const a = span(T, SLAM - .24, SLAM), b = easeIn(span(T, SLAM + .06, SLAM + .62), 2); bar2.set(S.intro && a > 0 && b < 1, 1500 * (1 - a * a) + 520 * b, -.25 * b, 2100 * b); }
    fm.show(one); if (one) fm.set(phi * RAD, -16 * (phi < 1 ? 1 - phi : 0)); hairs.show(A); vines1.set(!one ? 0 : T > 50 ? 3000 : 2900 * Math.pow(span(T, 2.3, 6.8), 1.3)); dust.set(k > 0 && k < 3 ? 1 : 0, Math.max(0, k), 0, 720 * S.res); motes.set(one ? smooth(span(T, 4, 6.5)) * .8 * (1 - smooth(t * 4)) : 0, 0, 1, 720 * S.res);
    /* pressed words */
    for (const s of [0, 1]) { const m = (n % 2 === s ? n : n + 1), d = DEC[m], K0 = u[s ? 'uD1K' : 'uD0K'].value; if (!d || (m === n + 1 && t <= 0)) { K0.set(0, 0, 0, 0); continue; } let p = m === n + 1 ? smooth(span(t, d.in[0], d.in[1])) : 1; if (m === 1 && S.intro) p = T < SLAM ? .40 * smooth(span(T, SAY, SAY + .62)) : mix(.40, 1, span(T, SLAM, SLAM + .05)); if (m === 8) p = Math.min(p, mix(1, .33, smooth(span(K('k8', 0), .1, .8)))); u[s ? 'tD1' : 'tD0'].value = d.tex; u[s ? 'uD1R' : 'uD0R'].value.set(...d.R); let ink = d.ink; if (m === n && d.out) ink *= 1 - smooth(span(t, ...d.out)); K0.set(p, ink, ink > 0 ? d.deep : 0, 0); u[s ? 'uD1C' : 'uD0C'].value.copy(d.col); }
    /* 2: the list burns */
    const q2 = K('k2', .62), b2 = mix(-.08, 1.02, q2); let burn = f < 2 ? mix(-.35, b2, easeInOut(span(t, .42, .96), 2)) : f < 3 ? mix(b2, 3.4, easeIn(span(t, 0, .56), 1.7)) : 9; u.uBurn.value.set(C[2][0], C[2][1], burn, .8 + .2 * fl); embers.set(on(1.6, 2.5) ? (f < 2 ? smooth(span(t, .6, .9)) : 1 - smooth(span(t, .15, .5))) * clamp(.35 + q2) : 0, 0, 2, 720 * S.res); ash.set(on(2, 3) ? 1 : 0, Math.max(0, t * DUR[2] - .15), 0, 720 * S.res);
    /* 3: cage and trellis */
    { const q = K('k3', 1), op = f < 3 ? mix(0, q, easeInOut(span(t, .58, .98), 2.4)) : f < 4 ? mix(q, 0, easeInOut(span(t, 0, .42), 2)) : 0, rise = f < 3 ? easeOut(span(t, .08, .44), 3) : 1 - easeIn(span(t, .34, .62), 2); lat.set(on(2.07, 3.66), C[3][0] + 20, C[3][1] + 180, op, Math.max(rise, .004), f < 3 ? lat.vines.smax * 1.12 * Math.pow(span(t, .6, 1), 1.4) * mix(.12, 1, q) + 1 : lat.vines.smax * 1.12 * mix(.12, 1, q) * (1 - smooth(span(t, 0, .4)))); }
    /* 4: the tower */
    if (on(3, 5)) {
      const sel = K('k4', 0), kk = clamp((S.time - K('k4t', -99)) / .75), pr = K('k4p', 0), lose = { 1: 3, 2: 2, 3: 1 }, win = { 1: 1, 2: 1, 3: 0 }; const amt = (i, m) => m && lose[m] === i ? 1 : 0, fw = (i, m) => m && win[m] === i ? 1 : 0;
      const pose = [0, 1, 2, 3].map(i => { const t0 = .20 + i * .145, q = f < 4 ? span(t, t0, t0 + .10) : 1, z = f < 4 ? (1 - q * q) * 1500 : i ? 1500 * easeIn(span(t, (3 - i) * .025, .22 + (3 - i) * .025), 1.9) : 0; const a = mix(amt(i, pr), amt(i, sel), backOut(kk, 1.1)), w = mix(fw(i, pr), fw(i, sel), backOut(kk, 1.4)); const fk = f >= 4 ? 1 - smooth(span(t, 0, .1)) : 1; return { on: f < 4 ? q > 0 : i ? z < 1490 : t < .88, fall: i || f <= 4 ? 0 : Math.PI / 2 * (easeIn(span(t, .09, .29), 2.3) - .035 * Math.sin(Math.PI * span(t, .29, .36))), lift: z + a * 26 * fk + (i > 0 ? 0 : 0), tilt: a * -.13 * fk, out: (w * 70 - a * 20) * fk, dx: a * 46 * fk + (i || f <= 4 ? 0 : slab(t)), yaw: 0 }; }); if (f > 4) { const x = (t - .29) * DUR[4]; if (x > 0 && x < .6) { c.sy += Math.cos(x * 55) * 20 * Math.exp(-10 * x); c.sx += Math.sin(x * 47) * 7 * Math.exp(-10 * x); } }
      if (f < 4) [0, 1, 2, 3].forEach(i => { const x = (t - (.30 + i * .145)) * DUR[3]; if (x > 0 && x < .6) { const e = Math.exp(-11 * x) * (1 - i * .2); c.sy += Math.cos(x * 60) * 16 * e; c.sx += Math.sin(x * 47) * 5 * e; } }); tower.set(C[4][0], C[4][1], pose);
    } else { tower.s.forEach(o => o.parts.forEach(p => p.show(false))); tower.c.show(false); }
    cove.visible = on(3.3, 4.72); u.uBend.value.set(C[4][1] + COVE.y0, COVE.R, f < 4 ? easeInOut(span(t, .34, .72), 2.2) : 1 - easeInOut(span(t, .22, .62), 2.2));
    /* 5: seven lines */
    { const o = f > 4.7 && f < 5.26 ? push5(S) : null, fd = f < 5 ? easeIn(span(t, .80, .97), 1.6) : 1 - easeIn(span(t, 0, .24), 1.8), eng = f < 5 ? smooth(span(t, .97, 1)) : 1 - smooth(span(t, 0, .06)), lift = f < 5 ? smooth(span(t, .86, .97)) : 1 - smooth(span(t, 0, .12));
      ball.set(!!o && o.on, o ? o.x + (1 - fd) * 1300 : 0, o ? o.y + (1 - fd) * 60 : 0, o ? o.z : 0, o ? o.r : 1, o ? o.s : 0, o ? (o.x + (1 - fd) * 1300 - BX) / o.r : 0, o ? -o.y / o.r : 0); if (o) { const gv = o.give * eng, c5 = clamp(gv / 8); strings.set(f > 4.86 && f < 5.12, { x: o.x, give: gv, r: o.r, rise: .26 * o.r * c5, w: mix(1.5, 2.7, o.s * c5), h: mix(1.2, 12, lift), taut: o.s * c5, ring: o.ring * eng, t: S.time }); } else strings.set(false);
      u.uLn.value.set(f < 5 && t < .86 ? C[4][0] - 820 + slab(t) + 2 : 1e5, LY, GAP, f < 5 ? (t > .3 ? 1 - smooth(span(t, .87, .91)) : 0) : smooth(span(t, .085, .12))); u.uLe.value.set(f < 5 ? mix(C[4][0] - 818, C[4][0] - 5000, span(t, .5, .8)) : -1e5, f < 5 ? 1 : 0, 0, 0); u.uBleed.value = f < 5 ? 0 : easeIn(span(t, .10, .64), 1.4); }
    /* 6: the glass */
    { const [lx, ly] = rest(S.px * 640, Math.max(-S.py, -.05) * 260 + 62), gr = f < 6 ? mix(0, 1, easeOut(span(t, .44, .94), 2.6)) : 1; const big = f < 6 ? 0 : easeInOut(span(t, .04, .62), 2.2), R = mix(206, 1700, big); const x = C[6][0] + (lx + 0) * (1 - big) + (1 - gr) * 1100, y = C[6][1] + ly * (1 - big) - (1 - gr) * 420, z = mix(64, 330, big);
      u.uLens.value.set(x, y, R, z); u.uInkC.value.set(C[6][0], C[6][1], f < 6 ? span(t, .24, .92) : 1, 0); u.uClear.value = f < 6 ? 0 : smooth(span(t, .0, .30)); glass.set(on(5.4, 6.7), x, y, z, R, -.62 + S.px * .25 + big * .4); }
    /* 7: the wood of words */
    const q7 = K('k7', 1), q8 = K('k8', 0); { const kx = f < 7 ? mix(0, q7, easeInOut(span(t, .50, 1), 1.6)) : q7; words.set(on(6.1, 8) ? (f < 7 ? smooth(span(t, .12, .52)) : 1) : 0, C[7][0] + 240, C[7][1] - 6, kx); trunk.set(on(6.4, 8) ? (f < 7 ? 1 : 1) * 900 * smooth(span(kx, .25, .95)) : 0);
      const tn = f < 7 ? 0 : easeInOut(span(t, 0, .92), 1.6); X.CURL.uCurl.value.set(C[7][0], C[7][1], mix(960, -1900, tn), 190); leaf.visible = on(7, 8); u.uLeaf.value = on(7, 8) ? 1 : 0; }
    /* 8: the red pencil */
    { const v = f < 8 ? (1.14 * smooth(span(t, .62, 1)) - .07) / .843 : 9, up = f < 8 ? 1 - easeOut(span(t, .48, .625), 2) : easeIn(span(t, 0, .26), 1.8); let x = 430, y = -196, lift = 0, r = 1;
      if (v < 9) { const last = S8[S8.length - 1]; if (v > last.a1) { r = smooth(span(v, last.a1, 1.2)); const e = last.P[last.P.length - 1]; x = mix(e[0], x, r); y = mix(e[1], y, r); lift = 70 * Math.sin(Math.PI * r); } else { r = 0; const j = Math.max(0, S8.findIndex(o => v <= o.a1)), o = S8[j], n0 = o.P.length - 1; if (v < o.a0 && j) { const e = S8[j - 1].P[n0], k = clamp((v - S8[j - 1].a1) / (o.a0 - S8[j - 1].a1)); x = mix(e[0], o.P[0][0], k); y = mix(e[1], o.P[0][1], k); lift = 20 * Math.sin(Math.PI * k); } else { const q = clamp((v - o.a0) / (o.a1 - o.a0)) * n0, i = Math.min(n0 - 1, Math.floor(q)); x = mix(o.P[i][0], o.P[i + 1][0], q - i); y = mix(o.P[i][1], o.P[i + 1][1], q - i); } } }
      const yaw = mix(-.5, -.17, r), tilt = mix(.8, 0, r), vis = f > 7.47 && f < 8.28; pen = vis && f !== 8 ? [C[8][0] + x + up * 300, C[8][1] + y - up * 200, 1 + 12 * r + lift + up * 1100, yaw, tilt] : null; pencil.set(vis, C[8][0] + x + up * 300, C[8][1] + y - up * 200, 1 + 12 * r + lift + up * 1100, yaw, tilt); }
    /* 9: one piece of type */
    { const list = S.user.st || [], hx = C[9][0] - 330, hy = C[9][1] + 188, t0 = f > 8 && f < 9 ? t : 1, last = list[list.length - 1], e = last ? S.time - last.t : 99, m = mats9; let x = hx, y = hy, z = 212, flip = Math.PI, yaw = .22, sq = 0;
      const first = [C[9][0] + 350, C[9][1] + 150, -.09]; if (f < 9) { const a = span(t0, .06, .25), b = span(t0, .37, .74); const q = easeInOut(b, 2); x = mix(first[0], hx, q); y = mix(first[1], hy, q); z = a < 1 ? 1300 * (1 - a * a) : 212 * smooth(b) + 330 * Math.sin(Math.PI * b); flip = Math.PI * easeInOut(b, 2); yaw = mix(first[2], .22, q); }
      else if (e < 1.5) { const a = easeInOut(span(e, 0, .42), 2), b = easeInOut(span(e, .62, 1.4), 2); const q = a * (1 - b); x = mix(hx, last.x, q); y = mix(hy, last.y, q); z = 212 * (1 - q) + 300 * (Math.sin(Math.PI * span(e, 0, .46)) + Math.sin(Math.PI * span(e, .60, 1.4))) * (q < .999 ? 1 : 0); flip = Math.PI * (1 - q); yaw = mix(.22, last.r, q); }
      why.show(on(8.12, 9.01) || f >= 9); m.a.makeTranslation(x, y, z); m.b.makeRotationZ(yaw); m.a.multiply(m.b); m.b.makeRotationY(flip); m.a.multiply(m.b); why.set(m.a);
      const st = u.uSt.value; st[0].set(...first, f < 9 ? step(t0, .25) : 1); for (let i = 0; i < 7; i++) { const g = list[list.length - 1 - i]; if (g) st[i + 1].set(g.x, g.y, g.r, S.time - g.t > .43 ? 1 : 0); else st[i + 1].set(0, 0, 0, 0); } /* a fresh print washes the ones it lands on */ for (let i = 7; i >= 0; i--) { const a = st[i]; if (a.w) for (let j = 1; j < 8; j++) { const b = st[j]; if ((i === 0 || j < i) && b.w && Math.abs(a.x - b.x) < 330 && Math.abs(a.y - b.y) < 215) a.w = Math.min(a.w, .13); } } if (f < 8) st[0].w = 0;
      if (f > 8) { const x1 = (t0 - .25) * DUR[8], x2 = e - .43; for (const [v, k0] of [[f < 9 ? x1 : 9, 14], [x2, 7]]) if (v > 0 && v < .7) c.sy += Math.cos(v * 60) * k0 * Math.exp(-10 * v); }
      sprout.set(f > 8 ? 420 * Math.pow(span(t0, .70, 1), 1.3) : 0); }
    /* which sheet is which */
    const key = f < 1.0001 ? 'LETTER' : f < 2 ? 'LETTER BURN' : f < 2.6 ? 'BURN' : f < 4.2 ? '' : f < 5 ? 'LINES' : f < 5.72 ? 'LINES INKED' : f < 7 ? 'INKED' : f < 8.2 && f > 7 ? 'LETTER' : f > 8 ? 'STAMP' : ''; paper.mesh.material = paper.mat(key); cove.material = paper.mat('COVE'); if (leaf.visible) leaf.material = paper.mat('CURL', X.CURL_GLSL);
    if (key.includes('INKED') && f < 5.24) u.uInkC.value.z = 0;
    /* type set on the sheet */
    if (S.intro || f < 2) { $('#s1a').style.opacity = smooth(span(T, 6.2, 6.8)) * (1 - smooth(t * 6)); $('#s1b').style.opacity = smooth(span(T, 6.7, 7.3)) * (1 - smooth(t * 6)); }
    for (const o of anim) { if (Math.abs(f - o.n) > 1) continue; const i = inn(o.n), e = out(o.n); let v = smooth(span(i, o.a, o.a + .09)) * (1 - smooth(span(e, 0, .14))), y = (1 - easeOut(span(i, o.a, o.a + .1), 3)) * 10; if (o.burn !== null) v *= smooth(span(q2, o.burn - .08, o.burn + .05)); if (o.e.id === 't7a') v *= smooth(span(q7, .5, .62)); const cl = o.e.classList; if (cl.contains('dec')) v *= smooth(span(q7, .86, .98)); if (cl.contains('jan')) v *= 1 - smooth(span(q7, .02, .16)); if (cl.contains('pa')) v *= 1 - smooth(span(q8, .18, .45)); if (cl.contains('pb')) v *= smooth(span(q8, .55, .82)); const s = v.toFixed(3); if (s !== o.o) { o.o = s; o.e.style.opacity = s; if (!o.e.classList.contains('sl')) o.e.style.transform = y > .05 ? `translateY(${y.toFixed(2)}px)` : 'none'; } }
    if (f >= 8) $('#h9').style.visibility = (S.user.st || []).length ? 'hidden' : ''; if (f >= 6 && f <= 8) $('#t7b').style.opacity = (1 - smooth(span(q7, .38, .5))) * (f < 7 ? smooth(span(t, .86, .97)) : 1 - smooth(t * 7));
    if (on(3, 5)) { const s = K('k4', 0); $('#a4').textContent = ['', '윤리가 도움보다 앞선다', '윤리가 지침보다 앞선다', '안전이 윤리보다 앞선다'][s]; $$('[data-k4]').forEach(b => b.classList.toggle('on', +b.dataset.k4 === s)); }
    knobs(); say5(S, f, t); W.setCam(c); lay(f); cut();
    W.render({ time: S.time, vig: A ? .8 : l.vig, glow: l.glow, black: S.intro ? (A ? smooth(span(T, HIT - .07, HIT)) : 1 - span(T, HIT + .035, HIT + .10)) : 0 });
  }
});
let trunk, T8, why, sprout, T1, ball, pencil, S8;
/* ---------- page 5: the harder it is pushed, the less the line gives ---------- */
const BX = C[5][0] + 70, WORDS5 = ['“이번 한 번만”', '“좋은 뜻으로”', '“모두를 살리려면”', '세게 밀수록 덜 휘었다'];
const seat = (r, h) => Math.sqrt(Math.max(r * r - (r - h) ** 2, 1)), restY = r => LY + seat(r, 12 + .26 * r) + 3;
/** left alone it comes three times in 9.6 s, each time larger and brighter */
function idle5(T) {
  const q = (T + 4.1) % 9.6, i = Math.floor(q / 3.2), v = q - i * 3.2, s = i / 2, r = mix(42, 90, s), Y = restY(r), roll = easeOut(span(v, 0, .95), 1.8), hit = easeOut(span(v, .92, 1.2), 2.2), off = smooth(span(v, 2.2, 2.5)), back = easeIn(span(v, 2.3, 3.15), 1.9);
  const y = mix(mix(Y + 74, Y - mix(40, 8, s) + Math.sin(T * 9) * 1.2 * hit, hit), Y + 74, off); return { on: true, x: mix(mix(BX + 1250, BX, roll), BX + 1250, back), y, z: 0, r, s, give: Math.max(0, Y - y), ring: v > 2.3 ? 5 * Math.exp(-4 * (v - 2.3)) : 0, v, w: i, wo: smooth(span(v, 1., 1.25)) * (1 - smooth(span(v, 2.05, 2.3))) };
}
function hand5(g) { const pen = Math.max(0, restY(42) - g.y), s = clamp((pen - 40) / 200), r = mix(42, 90, s), Y = restY(r), y = pen > 0 ? Y - (pen < 40 ? pen : mix(40, 8, s)) : g.y; return { on: true, x: g.x, y, z: 0, r, s, give: Math.max(0, Y - y), ring: 0, w: s < .3 ? 0 : s < .72 ? 1 : 2, wo: pen > 6 ? 1 : 0 }; }
function push5(S) {
  const T = S.time, g = S.user.k5, id = idle5(T); if (!g) return id; const e = T - g.t; if (!g.on && T - id.v > g.t + 1.2) return id; const h = hand5(g);
  if (g.on) { const k = smooth(span(T, g.t0, g.t0 + .22)); if (k < 1) for (const q of ['x', 'y', 'r', 's', 'give']) h[q] = mix(id[q], h[q], k); return h; }
  if (g.fl) return { ...h, on: e < .75, x: h.x + 260 * e, y: h.y + 420 * e, z: 1900 * Math.pow(e / .6, 1.5), give: 0, ring: 15 * Math.exp(-4.2 * e), w: 3, wo: e < 6 ? smooth(span(e, .2, .5)) : 0 };
  const k = easeIn(span(e, .05, .95), 1.8); return { ...h, on: k < 1, x: mix(h.x, BX + 1250, k), y: mix(h.y, restY(h.r) + 74, smooth(span(e, 0, .35))), give: h.give * (1 - smooth(span(e, 0, .08))), ring: 7 * Math.exp(-4 * e), wo: 1 - smooth(span(e, 0, .15)) };
}
let w5 = -1; function say5(S, f, t) { const e = $('#w5'); if (f < 4.9 || f > 5.1) { e.style.opacity = 0; return; } const o = push5(S); if (o.w !== w5) { w5 = o.w; e.textContent = WORDS5[w5]; } e.style.opacity = (o.wo * (f < 5 ? smooth(span(t, .97, 1)) : 1 - smooth(span(t, 0, .06)))).toFixed(3); }
/** the glass drifts to the nearest whole word */
const SPOTS = X.BLED.filter(b => b[2] > 100 && b[2] < 500).map(b => [b[1] - 800, 450 - b[2]]);
function rest(x, y) { let a = 0, X0 = 0, Y0 = 0; for (const p of SPOTS) { const w = Math.exp(-((p[0] - x) ** 2 + (p[1] - y) ** 2) / 9000); a += w; X0 += w * p[0]; Y0 += w * p[1]; } const k = clamp(a * 3) * .92; return a > 1e-9 ? [mix(x, X0 / a, k), mix(y, Y0 / a, k)] : [x, y]; }
/** the pencil lies in the picture, the words lie on top of it: cut its outline out of the words */
let pen = null, cutOn = false;
function cut() {
  const el = plane[8].el; if (!pen) { if (cutOn) { el.style.clipPath = ''; cutOn = false; } return; }
  const [x, y, z, yaw, tilt] = pen, ax = V3(Math.cos(yaw) * Math.cos(tilt), Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt)), O = plane[8].O, cam = W.cam.position, at = (l, w) => { const P = V3(x, y, z).addScaledVector(ax, l), side = ax.clone().cross(cam.clone().sub(P)).normalize(); P.addScaledVector(side, w); const k = (cam.z - O.z) / Math.max(cam.z - P.z, 1); return [cam.x + (P.x - cam.x) * k - O.x, O.y - (cam.y + (P.y - cam.y) * k)].map(v => v.toFixed(1) + 'px').join(' '); };
  const q = [at(0, 0), at(62, 14), at(470, 14), at(470, -14), at(62, -14), at(0, 0)]; el.style.clipPath = `polygon(evenodd,-3000px -3000px,3000px -3000px,3000px 3000px,-3000px 3000px,-3000px -3000px,${q.join(',')},-3000px -3000px)`; cutOn = true;
}
const mats9 = { a: new THREE.Matrix4(), b: new THREE.Matrix4() }, step = (x, a) => x >= a ? 1 : 0;
const sls = [];
function knobs() { for (const s of sls) { const v = K(s.key, .5); if (s.v !== v) { s.v = v; s.b.style.left = (v * 100).toFixed(2) + '%'; } } }
/** handles lie on the sheet, so a drag is measured along the drawn line */
function handles(S) {
  $$('.sl').forEach(e => { const n = e.closest('section').dataset.scene, o = { e, key: e.dataset.key, n: +n, b: e.querySelector('b'), x: parseFloat(e.style.left), y: parseFloat(e.style.top) + 13, w: parseFloat(e.style.width) }; sls.push(o); e.addEventListener('pointerdown', ev => { grab = o; ev.stopPropagation(); ev.preventDefault(); drag(S); }); });
  const pt = (o, x) => { const p = plane[o.n], q = p.O.clone().addScaledVector(p.ux || V3(1, 0, 0), x).addScaledVector(p.vy || V3(0, -1, 0), o.y); return W.project(q); };
  const drag = s => { if (!grab) return; const a = pt(grab, grab.x), b = pt(grab, grab.x + grab.w), dx = b[0] - a[0], dy = b[1] - a[1]; s.user[grab.key] = clamp(((s.x - a[0]) * dx + (s.y - a[1]) * dy) / (dx * dx + dy * dy)); s.touch(); };
  const ground = s => { const v = V3(s.x / 640 - 1, 1 - s.y / 360, .5).unproject(W.cam).sub(W.cam.position), k = -W.cam.position.z / v.z; return W.cam.position.clone().addScaledVector(v, k); };
  let push = false, held = false; const at5 = () => { const g = ground(S); return { x: clamp(g.x, C[5][0] + 30, C[5][0] + 420), y: Math.min(g.y, LY + 150) }; };
  window.addEventListener('pointerdown', () => { push = S.scene === 5 && S.settled && !grab && ground(S).y < LY + 260; held = !!grab || push; if (push) { S.user.k5 = { ...at5(), t: S.time, t0: S.time, on: true }; S.touch(); } }); window.addEventListener('touchend', ev => { if (held) ev.stopPropagation(); }, { capture: true, passive: true });
  window.addEventListener('pointermove', () => { drag(S); if (push && S.down) { const g = at5(), fl = restY(42) - g.y > 262; S.user.k5 = { ...S.user.k5, ...g, t: S.time, on: !fl, fl }; if (fl) push = false; S.touch(); } });
  const up = () => { grab = null; push = false; if (S.user.k5 && S.user.k5.on) { S.user.k5 = { ...S.user.k5, on: false, t: S.time }; S.touch(); } }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  window.addEventListener('click', ev => { if (S.scene !== 9 || !S.settled) return; const last = S.user.st[S.user.st.length - 1]; if (last && S.time - last.t < 1.45) return; const g = ground(S); if (Math.abs(g.x - C[9][0]) > 1500 || g.y > C[9][1] + 1400) return; const lx = C[9][0] + (g.y > C[9][1] + 90 ? -1500 : 420); g.x = Math.max(g.x, lx); S.user.st = [...S.user.st, { x: g.x, y: g.y, r: (Math.sin(g.x * 3.1 + g.y) * .3), t: S.time }].slice(-7); S.touch(); });
  $$('[data-k4]').forEach(b => b.addEventListener('click', () => { S.user.k4p = S.user.k4; S.user.k4 = S.user.k4 === +b.dataset.k4 ? 0 : +b.dataset.k4; S.user.k4t = S.time; b.blur(); S.touch(); }));
}
