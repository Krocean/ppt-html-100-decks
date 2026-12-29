import * as THREE from 'three';
import { createStage, sceneBlocks, span, clamp, mix, smooth, smoother, easeOut, easeIn, easeInOut, expoOut, seeded, hash } from './stage.js';
import { U, siUniforms, noiseTexture, plates, digitOutline, digitField, carvedTower, pillars, coin, word, ground, needle, beads, rooms, filler } from './world.js';
import { Scope } from './post.js';
import GL from './glyphs.json';
const $ = s => document.querySelector(s);

/* ---------- the tower: 775 micrometres, one base die and sixteen DRAM dies of 30 ---------- */
const TOP = 775, BASE = 74, GAP = 13.8, TH = 30, TW = 2300, TD = 1250, DEPTH = 120;
const layerY = i => i === 0 ? 0 : BASE + GAP + (i - 1) * (TH + GAP);            // bottom of layer i (0 = base die)
let r, scope, scene, cam, show, W = {}, el = {};

/** keyframes: [t, v0, v1 ...]. Smooth curve through all keys (monotone cubic), channels in `log` move in proportion */
function track(keys, t, log = []) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h, out = [];
  for (let c = 1; c < a.length; c++) {
    const L = log.includes(c - 1), v = k => L ? Math.log(keys[k][c]) : keys[k][c], sl = k => (v(k + 1) - v(k)) / (keys[k + 1][0] - keys[k][0]);
    const tan = k => { if (k <= 0 || k >= n - 1) return 0; const p = sl(k - 1), q = sl(k); if (p * q <= 0) return 0; const w1 = 2 * (keys[k + 1][0] - keys[k][0]) + keys[k][0] - keys[k - 1][0], w2 = keys[k + 1][0] - keys[k][0] + 2 * (keys[k][0] - keys[k - 1][0]); return (w1 + w2) / (w1 / p + w2 / q); };
    const u2 = u * u, u3 = u2 * u, y = (2 * u3 - 3 * u2 + 1) * v(i) + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * v(i + 1) + (u3 - u2) * h * tan(i + 1); out.push(L ? Math.exp(y) : y);
  }
  return out;
}
const v3 = (a, b, c) => new THREE.Vector3(a, b, c), tmp = v3();
const WID = 1.046; // a little more than the frame, so that the bent edge of the lens never runs out of picture
function look(p, t, fov, roll) { cam.position.set(...p); cam.up.set(Math.sin(roll), Math.cos(roll), 0); W.fov = fov; cam.fov = Math.atan(Math.tan(fov * Math.PI / 360) * WID) * 360 / Math.PI; cam.lookAt(...t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uPix.value = 2 * Math.tan(fov * Math.PI / 360) / (720 * (W.res || 1)); }

/* ---------- opening: x20 -> x2,000, down the wall, and up ---------- */
const INTRO = 6.6, SLIT = 640;
const HOME = [-215, 6, 905, -8, 398, 0, 64, -.075];                            // cam xyz, target xyz, fov, roll
const CAM = [
  [0, 330, 40, 6600, 330, 100, 1700, 40, 0],
  [.55, 380, 50, 6000, 380, 110, 1500, 40, 0],
  [1.5, SLIT, 330, 1900, SLIT, 380, 0, 42, .02],
  [2.05, SLIT - 40, 640, 330, SLIT - 60, 690, 0, 44, .05],
  [2.6, SLIT - 60, 736, 62, SLIT - 72, 737, 0, 44, .06],
  [3.2, SLIT - 84, 733, 44, SLIT - 94, 731.5, 0, 44, .06],
  [3.55, SLIT - 150, 700, 92, SLIT - 215, 560, 20, 62, .16],
  [4.0, SLIT - 330, 420, 118, SLIT - 420, 120, 26, 74, .3],
  [4.4, 160, 92, 210, 90, 10, 30, 78, .12],
  [4.72, 60, 40, 330, 10, 150, 0, 72, -.03],
  [5.8, ...HOME], [INTRO, ...HOME]
];
let POLY = [];
const inside = (x, y) => { let c = false; for (const p of POLY) for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const inDigit = (x, y, m = 0) => m ? inside(x - m, y) || inside(x + m, y) || inside(x, y - m) || inside(x, y + m) || inside(x, y) : inside(x, y);
let numC, numT, numS = '';
function number(txt) { if (txt === numS) return; numS = txt; const g = numC.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.font = '130px Title'; g.fillText('×', 10, 226); g.font = '262px Title'; if ('letterSpacing' in g) g.letterSpacing = '-8px'; g.fillText(txt, 108, 226); if ('letterSpacing' in g) g.letterSpacing = '0px'; numT.needsUpdate = true; }
function wallPillars() { // three rows behind the front face; the second row stands free inside the digits
  const p = W.pil; p.begin();
  for (let i = 0; i <= 16; i++) for (let row = 0; row < 2; row++) for (let c = 0; c < 47; c++) { const x = -TW / 2 + 38 + c * 48, y = i === 0 ? 0 : layerY(i) - GAP, z = [-38, -86, -140][row]; if (i === 0 || (row === 0 && inDigit(x, y + 20, 26))) continue; p.add(x, y, z, 9.2, GAP, TH, hash(c * 3.1 + row * 17 + i * .77), row === 1 && inDigit(x, y + 20) ? 2 : [1, .8, .3][row]); }
  p.end();
}

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); const set = (e, s) => { if (e && e.__t !== s) { e.__t = s; e.textContent = s; } };
const wp = tmp.clone(); function at(x, y, z) { wp.set(x, y, z).project(cam); return [(wp.x * WID + 1) * 640, (1 - wp.y * WID) * 360]; }
const tr = (e, x, y, extra = '') => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${extra}`; };
/** lines of text rise out of the scan line one after the other, and sink when the page is left */
function page(S, q, t) {
  const us = S.user; W.lines.forEach((ls, i) => { const n = i + 1; if (n !== S.scene && n !== S.from) return; ls.forEach((e, j) => { const d = +e.dataset.l || 0; let a = 1; if (n === S.scene) a = S.intro ? easeOut(span(t, 5.6 + j * .16, 6.3 + j * .13)) : S.from ? easeOut(span(S.p, .66 + d * .05, .86 + d * .045)) : 1; if (n === S.from && !S.settled) a = 1 - smooth(span(S.p, 0, .16)); e.style.opacity = a.toFixed(3); e.style.transform = `translateY(${((1 - a) * (n === S.from ? -14 : 22)).toFixed(1)}px)`; }); });
  { const n = !S.settled && S.from && S.p < .4 ? S.from : S.scene; set(el.hsub, SRC[n - 1]); el.hsub.style.opacity = !S.settled && S.from ? Math.min(1, Math.abs(S.p - .4) * 5).toFixed(2) : 1; }
  const on = n => n === S.scene || n === S.from, fade = n => S.settled || !S.from ? 1 : n === S.scene ? smooth(span(S.p, .66, .86)) : 1 - smooth(span(S.p, 0, .14));
  if (on(1)) { const a = S.intro ? 1 - smooth(span(t, 1.0, 1.35)) : 0; el.s1c.style.opacity = a.toFixed(3); el.s1c.style.visibility = a > 0 ? '' : 'hidden'; }
  if (on(2)) { set(el.v2, (12 * us.door).toLocaleString()); set(el.v2b, String(us.door)); slide(el.k2, (us.door - 1) / 15); }
  if (on(3)) { const lots = W.lotsOf(us.stk); set(el.v3, lots + '칸'); slide(el.k3, us.stk); }
  if (on(4)) { for (const k of ['r4', 'r4a', 'r4b', 'r4t']) el[k].style.opacity = fade(4); const a = at(-1150, 0, 0), b = at(-1150, 775, 0), h = a[1] - b[1]; tr(el.r4, a[0] - 14, b[1], ` scaleY(${(h / 100).toFixed(4)})`); tr(el.r4a, a[0] - 24, b[1]); tr(el.r4b, a[0] - 24, a[1]); { const h = clamp((us.nv - 8) / 4); tr(el.r4t, a[0] - mix(50, 94, h), b[1] - mix(52, 30, h)); }; set(el.v4, us.n === 16 ? '30μm까지 얇게' : '약 ' + Math.round(thick(us.n)) + 'μm, 우리 계산'); set(el.v4b, ({ 8: '32GB · HBM4E 8단', 12: '36GB · HBM4 12단', 16: '48GB · HBM4 16단' })[us.n]); [8, 12, 16].forEach(m => { el['b' + m].style.opacity = us.n === m ? 1 : .62; el['b' + m].firstElementChild.style.opacity = us.n === m ? 1 : 0; }); }
  if (on(5)) { slide(el.k5, us.st / 3); const s = Math.min(2, Math.floor(us.st)); ['s5a', 's5b', 's5c'].forEach((id, i) => { el[id].firstElementChild.style.opacity = i === s ? 1 : 0; }); }
  if (on(6)) { const L = us.lanes, G = us.gbps, tb = L * G / 8000; set(el.v6, tb.toFixed(tb < 10 ? 1 : 0)); set(el.v6l, L.toLocaleString('en-US')); set(el.v6g, String(G)); set(el.v6m, L === 1024 ? ' · HBM3E' : L === 2048 ? ' · HBM4부터' : ''); set(el.v6h, ({ 8: ' · JEDEC 표준', 9.6: ' · HBM3E', 10: ' 이상 · HBM4 발표', 11.7: ' · HBM4 16단 전시품', 16: ' 이상 · HBM4E' })[G]); slide(el.k6l, (L - 1024) / 1024); slide(el.k6g, (G - 8) / 8); }
  if (on(7)) { el.r7.style.opacity = fade(7); ray.setFromCamera(mouse.set(S.px / WID, -S.py / WID), cam); const o = ray.ray, d = -o.origin.z / o.direction.z, y = clamp((o.origin.y + o.direction.y * d) / JO, 0, 104.6), a = 0, b = 0; const yy = y; const p = at(0, yy * JO, 0); { const x = 640 * smooth((282 - p[1]) / 14); tr(el.r7, x, p[1], ` scaleX(${(1 - x / 1280).toFixed(4)})`); } set(el.v7, yy.toFixed(1) + '조'); }
  if (on(8)) { const d = clamp(4 - us.qv), now = lat(SHARE[Math.floor(us.qv)], SHARE[Math.min(4, Math.floor(us.qv) + 1)], us.qv % 1); [['l80', now], ['l81', 35], ['l82', 21]].forEach(([id, v], i) => { const p = at(TWR[i][0], v * PC - 44, TWR[i][1] - 150); tr(el[id], p[0] - (i ? 60 : 236), Math.max(26, p[1] - (i ? 62 : 44))); el[id].style.opacity = i ? (1 - .42 * d).toFixed(2) : 1; }); set(el.v8s, SHARE[us.qt] + '%'); el.v8n.style.opacity = d.toFixed(2); set(el.v8q, QN[us.qt]); set(el.v8, SHARE[us.qt] + '%'); slide(el.k8, us.qt / 4); }
  if (on(9)) { slide(el.k9, us.up, true); }
}
const SRC = ['현미경 사진이 아니라 코드로 그린 그림', '비유로 그린 그림 · 칸 수는 실제 칩과 다릅니다', '우리 비유 · HBM 구조 설명 ServeTheHome', 'EE Times Japan 2026-01, 한국경제 2026-01-06, SK하이닉스 2026-12-27', 'ServeTheHome, TrendForce · 색은 우리 그림, 틈은 실제보다 크게 벌림', 'SK하이닉스 2025-09-12, 한국경제 2026-01-06, 지디넷코리아 2026-12-27', 'SK하이닉스 실적 발표 2026-10-28 · 회사 공시', '카운터포인트리서치 2026-12-13, 같은 곳 2026년 2분기 자료 · 중앙이코노미뉴스', '코드로 그린 그림 · 회사와 관계없음'];
function slide(k, u) { if (k) k.style.transform = `translateX(${(u * (k.parentElement.offsetW ||= k.parentElement.offsetWidth)).toFixed(1)}px)`; }
function controls(S) {
  W.lotsOf = s => { let c = 0; for (let i = 1; i <= 16; i++) if (smoother(span(s * 26 - i, 0, 10)) < .5) c++; return Math.max(1, c + (c < 16 ? 1 : 0) > 16 ? 16 : c + 1 > 16 ? 16 : c + (c < 16 ? 1 : 0)); };
  const drag = (track, fn) => { if (!track) return; let on = false; for (const k of ['mousedown', 'dragstart', 'selectstart']) track.addEventListener(k, e => e.preventDefault()); const f = e => { const b = track.getBoundingClientRect(); fn(clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)); S.touch(); }; track.addEventListener('pointerdown', e => { on = W.hold = true; try { track.setPointerCapture(e.pointerId); } catch { } f(e); e.stopPropagation(); }); track.addEventListener('pointermove', e => { if (on) f(e); }); const end = () => { on = W.hold = false; }; track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end); };
  const u = S.user; drag(el.d2, x => { u.door = 1 + Math.round(x * 15); }); drag(el.d3, x => { u.stk = x; }); drag(el.d5, x => { u.st = x * 3; }); drag(el.d6l, x => { u.lanes = 1024 + Math.round(x * 16) * 64; }); drag(el.d6g, x => { u.gbps = [8, 9.6, 10, 11.7, 16][[0, .2, .25, .4625, 1].reduce((b, v, i, a) => Math.abs(v - x) < Math.abs(a[b] - x) ? i : b, 0)]; }); drag(el.d8, x => { u.qt = Math.round(x * 4); }); drag(el.d9, x => { u.up = x; });
  for (const n of [8, 12, 16]) el['b' + n].addEventListener('click', () => { u.n = n; S.touch(); });
}

/* ---------- the other eight places of the same world ---------- */
const GX = 700, PLZ = 900, LOT = (i, q) => { const g = smoother(span(q, 2.1, 2.85)), c = (i - 1) % 4 - 1.5, r = Math.floor((i - 1) / 4); return [mix(c * 2620 - 1900, 6500 + c * 2620, g), -44 + TH / 2 + 4, mix(-2500 - r * 1480, 320 - r * 1480, g)]; };
const thick = n => (TOP - BASE - GAP * n) / n;                                    // sixteen dies of 30, or fewer and thicker ones, in the same 775
const SHARE = [56, 57, 58, 50, 44], QN = ['2025년 3분기', '2025년 4분기', '2026년 1분기', '2026년 2분기', '2026년 3분기'];
const FLOOR = layerY(8) + TH, OPEN = 52, FX = 32;                                // the gap above the eighth die
const JO = 6.2, REV = [[79.3, 60.5, -1010, -140], [104.6, 83.3, -10, 860]];      // trillions of won, micrometres per trillion
const PC = 21, TWR = [[300, -60, 300], [-140, -190, 300], [-560, -330, 300]];           // one layer = one per cent
const live = S => S.still ? [0, 0] : [Math.sin(S.time * .31), Math.sin(S.time * .23 + 1)];
function pose(n, S) { const [a, b] = live(S), x = S.px, y = -S.py; switch (n) {
  case 1: return [HOME[0] + x * 46 + a * 9, HOME[1] + y * 20 + 6 + b * 5, HOME[2], HOME[3], HOME[4], HOME[5], HOME[6], HOME[7]];
  case 2: return [-1900 + x * 700 + a * 50, 8900 + y * 420, 9300 + b * 50, -1900 + x * 160, 0, 2800, 42, 0];
  case 3: return [-2750 + x * 260, 560 + 1750 * smooth(clamp(1 - S.user.stk / .56)) + y * 110 + b * 14, 2150, -330, 1010, -500, 56, -.05];
  case 4: return [-2100 + x * 120, 560, 2760, -1130 + x * 60 + a * 5, 560, 0, 27, 0];
  case 5: return [FX + x * 16 + a * 1.5, FLOOR + 24 + y * 3, 160, FX + x * 8, FLOOR + 20, 0, 41, .012 * a];
  case 6: return [-1050 + x * 170 + a * 14, 1090 + y * 110, 820, 560, 600, -560, 47, .05];
  case 7: return [-146 + x * 90, 330 + y * 40, 1900, -76 + x * 26, 372, 0, 33, 0];
  case 8: return [-300 + x * 90 + a * 16, 1660 + y * 60, 790, -230 + b * 10, 480, -240, 60, .20 + .012 * a];
  case 9: return [-1500 + x * 190 + a * 26, 760 + y * 80 + b * 14, 5600, -1010, 690, 0, 31, 0];
} }
const VIA = { // extra camera keys inside a page turn: [u, x,y,z, tx,ty,tz, fov, roll]
  1: [[.16, -120, 120, 1050, 0, 380, 0, 62, -.02], [.55, -900, 2300, 4700, 60, 200, 700, 50, .09]],
  2: [[.42, -2600, 2500, 7000, -200, 500, 600, 46, -.05], [.74, -3300, 900, 3700, -420, 900, -400, 50, -.1]],
  3: [[.38, -1500, 1040, 1500, -500, 760, -300, 48, .05], [.68, -1500, 520, 2300, -900, 450, 0, 34, .01]],
  4: [[.42, -500, FLOOR + 40, 1150, -160, FLOOR + 14, 0, 28, .03], [.76, -20, FLOOR + 18, 330, 10, FLOOR + 14, 0, 34, -.02]],
  5: [[.26, 20, FLOOR + 90, 230, 24, FLOOR + 14, -40, 44, 0], [.62, -420, 1050, 520, 30, 430, -380, 48, .12]],
  6: [[.4, -300, 820, 640, 40, 260, -260, 52, .04], [.7, 0, 420, 1150, 60, 240, 0, 44, -.02]],
  7: [[.4, 300, 640, 700, 240, 560, 0, 46, -.04], [.7, -240, 1360, 760, 60, 760, -160, 56, .1]],
  8: [[.36, -900, 1080, 2300, 0, 430, -60, 50, .1], [.7, -800, 700, 4300, -260, 640, 0, 38, .02]]
};
const lat = (a, b, u) => a + (b - a) * u, sat = (u, a, b) => smoother(span(u, a, b));
const UP = v3(0, 1, 0), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), V1 = v3(), V2 = v3(), V3 = v3();
/** the frame of a camera key, so that something can be placed the way that camera sees it */
function frame(m, k) { V1.set(k[0], k[1], k[2]); V2.set(k[3], k[4], k[5]); V3.set(Math.sin(k[7]), Math.cos(k[7]), 0); return m.lookAt(V1, V2, V3).setPosition(V1); }
const STILL = (n, user) => pose(n, { px: 0, py: 0, time: 0, user, still: 1 });

function dies(q, S) {                                                              // the sixteen dies, wherever they are at this moment
  const P = W.pl, us = S.user, T = S.time; P.begin();
  const low3 = q > 2 ? 1 - .62 * smooth(clamp(1 - us.stk / .56)) : 1;                  // seen from above the plates fly lower, clear of the words
  const i0 = Math.floor(q), u = q - i0, n = q < 3 || q >= 5 ? 16 : q < 4 ? mix(16, us.nv, sat(u, .3, .8)) : mix(us.nv, 16, sat(u, 0, .34)), th = thick(n), lift = q > 4 ? 38.2 * sat(q, 4.3, 4.95) + 5200 * easeIn(span(q, 5.02, 5.6), 2.2) : 0, sink = q > 6 ? -1500 * easeIn(span(q, 6, 6.55), 2) : 0;
  if (q > 1.001 && q < 6.6) { const g = q < 2 ? 1 - sat(u, .3, .7) : q < 3 ? sat(u, .05, .3) : 1; P.add(0, BASE / 2 - (1 - g) * 160 + sink, -TD / 2 + 13, TW + 90, BASE, TD + 26, { seed: .05, ga: q < 3 ? 500 : GAP, gb: 60, plain: 1 }); }
  if (q > 1.001 && q < 6.6) for (let i = 1; i <= 16; i++) {
    let y0 = BASE + GAP + (i - 1) * (th + GAP), y1 = Math.min(y0 + th, TOP); if (y0 > TOP - 1.5) continue; let sx = 0, sy = (y0 + y1) / 2, sz = -TD / 2, t = y1 - y0, L = LOT(i, q), w = 1, air = 0;
    if (q < 2) { const k = 16 - i; w = 1 - sat(u, .16 + k * .024, .52 + k * .024); } else if (q < 4) { const s3 = sat(us.stk * 26 - i, 0, 10); w = q < 3 ? s3 * sat(u, .12 + i * .018, .62 + i * .022) : mix(s3, 1, sat(u, 0, .42 + i * .006)); }
    air = Math.sin(w * Math.PI); const e = w, sw = hash(i * 7.7) - .5, bob = air * Math.sin(T * .9 + i) * 26;
    const x = lat(L[0], sx, e) + air * (560 + sw * 800), y = lat(L[1], sy, Math.pow(e, .8)) + air * (820 + i * 62) * low3 + bob + (i > 8 ? lift : 0) + sink, z = lat(L[2], sz, e) + air * (380 + sw * 500);
    const gA = air > .01 ? 500 : i === 8 && q > 4 ? GAP + lift : GAP, glow = i === 8 && q > 4 && q < 6 ? .0 : 0;
    if (q > 3.3 && q < 4.7 && (i === 16 || y1 + GAP > TOP - 1.5)) { const a = q < 4 ? sat(u, .54, 1) : 1 - sat(u, 0, .34), roll = clamp((n - 8) / 8); if (w > .999 && a > 0) { P.add(0, sy, sz, TW, t, TD, { seed: i * .173 + .05, ga: 500, gb: GAP, k: a * mix(.00013, .00385, Math.pow(roll, 1.5)) + Math.sin(T * .8) * .00005 * a, a: Math.PI + .12, s0: mix(200, 260, roll) }); continue; } }
    P.add(x, y, z, TW, t, TD, { seed: i * .173 + .05, plain: (i === 8 || i === 9) && q > 4 && q < 6 ? (i === 8 ? 3 : 2) * (q < 5 ? (u > .55 ? 1 : 0) : u < .3 ? 1 : 0) : 0, ga: i === 16 || w < .999 ? 500 : gA, gb: w < .5 ? 60 : i === 9 && q > 4 ? GAP + lift : GAP, k: air * .00115 * (sw > 0 ? 1 : .8), a: .5 + sw * 1.6, s0: -TW * .15 + sw * 300, rip: air * 34, ry: air * sw * 1.1, rx: air * (.16 + sw * .3), rz: air * (.18 - sw * .5), glow });
  }
  /* gate and chip */
  if (q > 1.1 && q < 2.95) { const g = q < 2 ? sat(u, .22, .66) : 1 - sat(u, .3, .78), gw = 84 * us.door + 26, yy = -330 * (1 - g); W.plz = yy; P.add(0, -2 + yy, PLZ + 3800, 6700, 84, 7600, { seed: .33, plain: 1 }); const l = GX - gw / 2 + 11000, r2 = 8000 - GX - gw / 2; P.add(-11000 + l / 2, 90 + yy * 1.6, 560, l, 270, 74, { seed: .77 }); P.add(8000 - r2 / 2, 90 + yy * 1.6, 560, r2, 270, 74, { seed: .21 }); W.room.visible = true; W.room.material.uniforms.uY.value = 40 + yy; W.room.material.uniforms.uLitN.value = us.door * 12 * g; } else W.room.visible = false;
  /* page 9: eight dies, and the new one */
  if (q > 8.05) { const g = sat(q, 8.08, 8.5), y0 = -300 * (1 - g), t9 = 30, st = 58; P.add(0, 40 + y0, 0, 2400, 80, 1250, { seed: .05, plain: 1 }); const d = easeIn(span(q, 8.44, 8.8), 1.7), up = us.up * 330, wave = i => .85 * Math.exp(-Math.pow((q - 8.805 - (7 - i) * .015) / .02, 2)) + .9 * us.wv * Math.exp(-Math.pow(((1 - us.wv) * 8 - (7 - i)) / 1.1, 2)), low = us.up > .02 ? 1 - .75 * clamp(us.up * 4) : 1, on9 = smooth(span(q, 8.79, 8.83));
    if (q > 8.7) for (let i = 0; i < 7; i++) P.add(0, 80 + 26 + st * i, 0, 2300, t9, 1200, { seed: i * .2, ga: 28, gb: 28, glow: Math.min(.8, .42 * Math.exp(-(6 - i) * .62) * on9 * smooth(span(q, 8.805 + (6 - i) * .015, 8.85 + (6 - i) * .015)) * low + wave(i)) });
    P.add(0, 80 + 26 + st * 7 + (1 - d) * 1500 + up + (up > 1 ? Math.sin(T * .9) * 5 : 0), 0, 2300, t9, 1200, { seed: .93, ga: 500, gb: 28 + up + (1 - d) * 1500, glow: Math.min(.95, (.72 + .05 * Math.sin(T * .8)) * on9 + wave(7)), k: (1 - d) * .00022 + us.up * .00009, a: 0, s0: -1150, rip: (1 - d) * 26 }); }
  P.end(cam.position);
}
function thin(q, S) {                                                              // strata of money, then the three towers
  const P = W.thin, us = S.user, T = S.time; P.begin(); if (q > 6.3 && q < 8.75) {
    const grow = q < 7 ? span(q, 6.34, 6.97) : 1, m = q > 7 ? q - 7 : 0, fin = q > 8 ? q - 8 : 0; let id = 0; const share = us.qv, sk = clamp(share, 0, 4); const now = lat(SHARE[Math.floor(sk)] ?? 44, SHARE[Math.min(4, Math.floor(sk) + 1)], sk - Math.floor(sk) || 0);
    const v = [now, 35, 21], tw = []; for (let b = 0; b < 3; b++) for (let k = 0; k < (b ? v[b] : 58); k++) tw.push([b, k]);
    let j = 0; for (let b = 1; b >= 0; b--) { const [rev, pro, xa, xb] = REV[b], c = Math.ceil(rev); for (let k = 0; k < c; k++, j++) {
      const hh = Math.min(1, rev - k), w = easeOut(clamp(grow * 1.75 - k / c * .95 + (hash(j) - .5) * .06), 4); if (w <= 0) continue; const X = (xa + xb) / 2, wd = xb - xa, y = (k + .5) * JO, drop = (1 - w) * (900 + 700 * hash(j + 3));
      let o = { seed: hash(j) * .9, ga: 1.8, gb: 1.8, glow: k < pro ? .62 * smooth(span(w, .9, 1)) : 0, plain: 1 }; const shut = smooth(span(q, 6.9, 6.995)) * (1 - smooth(span(m, .005, .07))); let p = [X, y + drop - (1 - hh) * JO / 2, -300, wd, lat(4.5, 6.12, shut) * hh, 600];
      const t = tw[j]; if (m > 0) { const f = sat(m, .08 + (t ? t[1] * .004 : hash(j) * .1), .62 + (t ? t[1] * .005 : .1)); if (t) { const g = tower(t[0], t[1], S, now); const arc = Math.sin(f * Math.PI); p = [lat(p[0], g[0], f) + arc * (hash(j) - .5) * 500, lat(p[1], g[1], f) + arc * 160, lat(p[2], g[2], f), lat(p[3], TWR[t[0]][2], f), lat(p[4], PC - 5, f), lat(p[5], TWR[t[0]][2], f)]; o.ga = o.gb = lat(1.8, 5, f); o.glow *= 1 - f; { const dm = t[0] ? clamp(4 - us.qv) * f : 0; o.plain = dm ? 4 + dm : 0; } o.rx = g[3] * f; o.rz = g[4] * f; o.ry = (g[5] || 0) * f; if (g[6]) o.ga = o.gb = 300; } else { p[1] -= 1600 * easeIn(f, 2); o.glow *= 1 - f; if (f >= 1) continue; } }
      if (fin) { if (t && t[0] === 0 && t[1] < 44) { const g = Math.floor(t[1] * 7 / 44), a0 = Math.ceil(g * 44 / 7), n0 = Math.ceil((g + 1) * 44 / 7) - a0, f = sat(fin, .02 + t[1] * .003, .52 + t[1] * .0035); p = [lat(p[0], 0, f), lat(p[1], 80 + 26 + 58 * g - 15 + (t[1] - a0 + .5) * 30 / n0, f), lat(p[2], 0, f), lat(p[3], 2300, f), lat(p[4], 30 / n0 - .2, f), lat(p[5], 1200, f)]; o.ga = o.gb = lat(5, 28, f); o.rx *= 1 - f; o.rz *= 1 - f; o.k = Math.sin(f * Math.PI) * .0009; o.a = hash(t[1]) * 6; o.s0 = -300; if (fin > .7) continue; } else { const f = easeIn(span(fin, .02 + hash(j) * .22, .5 + hash(j + 7) * .16), 2.2); if (f >= 1) continue; p[1] -= f * 2400; p[0] += f * (hash(j + 2) - .5) * 900; } } P.add(...p, o); } }
  }
  P.end(cam.position);
}
/** place of layer k in tower b: it sways, more at the top; layers above today's share have come loose and fall */
function tower(b, k, S, now) {
  const [x, z] = TWR[b], T = S.time, h = k / 58, amp = (b ? 14 : 34) * h * h * 1.7, a = Math.sin(T * .8 + b * 2) * amp, c = Math.cos(T * .63 + b) * amp * .6; if (b === 0 && k >= now) { const s = hash(k * 3.3), r = hash(k * 9.1), f = clamp((k - now + 1) * 1.2), t = (T * .055 + s) % 1, R = 320 + 260 * r, an = -1.25 + s * 2.5 + Math.sin(T * .12) * .2; const fx = [x + Math.cos(an) * R + 60, 1060 - t * 1100, z + Math.sin(an) * R * .7 + 40, T * .7 * (s - .5) + s * 6, T * .6 * (r - .5) + r * 5, s * 3, 1], g = tower(0, Math.min(k, now - .01), S, 99); return g.length ? fx.map((v, i) => i === 6 ? 1 : f >= 1 ? v : lat([x, (k + .5) * PC - 44, z, 0, 0, 0][i], v, f)) : fx; }
  return [x + a, (k + .5) * PC - 44, z + c, 0, -a * .0009, 0];
}
function data(q, S) {                                                              // beads: a crowd behind the gate, a thin line on the plaza
  const B = W.bead, us = S.user, T = S.time; B.begin(); if (q > 1.35 && q < 2.8) {
    const g = q < 2 ? sat(q, 1.4, 1.95) : 1 - sat(q, 2.02, 2.5), yy = -420 * (1 - g), R = 36;
    for (const c of W.crowd) B.add(c[0] + Math.sin(T * 2.3 + c[2]) * 4, -44 + 46 + yy + c[3], c[1] + Math.cos(T * 1.9 + c[2] * 2) * 4, 46);
    const L = 5600, sp = 330, n = Math.round(us.door), k0 = Math.floor(T * 900 / sp); for (let l = 0; l < n; l++) for (let i = 0; i < L / sp; i++) { const s = ((T * 900) % sp + i * sp + l * 97) % L, z = 420 + s, x = GX + (l - (n - 1) / 2) * 84; const y = z < PLZ - 60 ? -44 : lat(-44, 82, smooth(span(z, PLZ - 60, PLZ + 60))); const h = Math.abs(Math.sin(s * .0145)) * 14, end = 1 - smooth(span(s, L * .93, L)); B.add(x, y + R + h + yy, z, R * end * (g > .98 ? 1 : g)); }
  }
  B.end();
}

const E = {};                                                                      // page turns in seconds
createStage({
  slug: 'hbm4', total: 9, intro: INTRO, res: 1.5, enter: { default: 2.2, 2: 2.8, 3: 2.5, 4: 2.2, 5: 2.1, 6: 2.4, 7: 2.4, 8: 2.5, 9: 2.8 },
  user: { door: 1, stk: .56, n: 16, nv: 16, st: 2.7, lanes: 2048, gbps: 16, qt: 4, qv: 4, up: 0, wv: 0 },
  init(S) {
    r = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' }); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(46, 16 / 9, 4, 60000); U.uN.value = noiseTexture(); scope = new Scope(r, U.uN.value);
    const EM = 556, d = digitOutline(GL, .012), SY = 1.02, X0 = -d.width * EM / 2, Y0 = 212, polys = d.polys.map(p => p.map(v => [v[0] * EM + X0, v[1] * EM * SY + Y0])); POLY = polys;
    numC = document.createElement('canvas'); numC.width = 1024; numC.height = 256; numT = new THREE.CanvasTexture(numC); numT.minFilter = THREE.LinearMipmapLinearFilter; numT.generateMipmaps = true; numT.colorSpace = THREE.NoColorSpace; scope.v.num.value = numT; number('20');
    digitField(polys, X0 - 60, Y0 - 60, X0 + d.width * EM + 60, Y0 + .8 * EM * SY + 60, 1024);
    const L = [{ y0: 0, y1: BASE, w: TW + 90, zf: 26, ga: GAP, gb: 60 }]; for (let i = 1; i <= 16; i++) L.push({ y0: layerY(i), y1: layerY(i) + TH, ga: i === 16 ? 400 : GAP, gb: GAP });
    const put = m => { scene.add(m); return m; };
    W.wall = put(carvedTower(polys, L, TW, TD, DEPTH)); W.pil = pillars(2400, 14); put(W.pil.mesh); wallPillars(); W.coin = coin(); put(W.coin.group);
    W.unit = put(word(['mm'], 'Title', 132, { size: 150, fill: 1.1, rim: 1.2, spacing: .03, anchor: [.5, 0] })); W.unit.position.set(600, 48, 27.5);
    W.gnd = put(ground()); W.gnd.position.y = -44; W.g = W.gnd.material.uniforms; W.g.uBox.value.set(0, -TD / 2, TW / 2 + 40, TD / 2);
    W.feet = pillars(160, 14); put(W.feet.mesh); W.feet.begin(); for (let c = 0; c < 26; c++) for (let q = 0; q < 3; q++) W.feet.add(-TW / 2 + 12 + c * 92, -44, -40 - q * 92, 21, 44, 1, c * .31 + q, [1, .5, .2][q]); W.feet.end(); W.feet.uK.value.y = -44;
    W.nee = put(needle()); W.pl = plates(44, 32, 8); put(W.pl.mesh); W.thin = plates(200, 8, 1); put(W.thin.mesh);
    /* 2 */ W.room = put(rooms(32, 32, 190, 140, 158, 108, 40, 0, PLZ + 110, GX)); W.bead = beads(1200); put(W.bead.mesh); const rn = seeded(31); W.crowd = []; for (let i = 0; i < 900; i++) { const a = rn() * 2 - 1.2, z = 462 - Math.pow(rn(), .9) * 1500, sp = 420 + Math.pow(470 - z, .62) * 72; W.crowd.push([GX + Math.sign(a) * Math.pow(Math.abs(a), 1.25) * sp * (a > 0 ? .24 : 1.15), z, i, rn() > .8 ? 66 : 0]); }
    const flat = (m, x, y, z) => { m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return put(m); };
W.t2 = ['계산하느라', '느린 게', '아니다'].map((l, i) => flat(word([l], 'Title', 1080, { size: 230, fill: i === 2 ? .95 : .5, rim: .85, anchor: [.5, 0] }), -8400 - i * 40, -34, 1700 + i * 1230));
    /* 3 */ W.t3 = [['넓힐 수'], ['없으면'], ['쌓는다']].map((l, i) => { const m = put(word(l, 'Title', 830, { size: 190, fill: i === 2 ? .9 : .42, rim: .8, spacing: .0, anchor: [.5, 0] })); m.position.set(-2835, 2520 - i * 905, -3300); m.rotation.y = -.7; return m; });
    /* 4 */ W.t4 = ['74', '45', '30'].map(l => { const m = put(word([l], 'Title', 400, { size: 330, fill: .62, rim: .9, anchor: [.5, 0] })); m.position.set(-2190, 500, 0); return m; }); W.t4c = put(word(['약'], 'Title', 118, { size: 130, fill: .8, rim: .9, anchor: [.5, 0] })); W.t4c.position.set(-2176, 744, 0); W.t4b = put(word(['마이크로미터'], 'Title', 118, { size: 130, fill: .8, rim: .9, anchor: [.5, 0] })); W.t4b.position.set(-2176, 306, 0);
    /* 5 */ W.t5 = ['뚫고,', '굽고,', '채운다'].map((l, i) => { const m = put(word([l], 'Title', 19.5, { size: 190, fill: .9, rim: .8 })); m.position.set(FX - 64 + i * 64 + (i < 2 ? 1.5 : 0), FLOOR + OPEN + 12.6, .8); return m; });
    W.gapP = pillars(200, 28); put(W.gapP.mesh); W.gapP.begin(); for (let z = 0; z < 9; z++) for (let c = -7; c < 7; c++) W.gapP.add(c * 64 + 64, FLOOR, z ? -20 - z * 64 : -5, 8.6, OPEN, TH + .4, hash(c * 5.1 + z * 13), z ? [1, .85, .62, .45, .33, .25, .2, .16, .12][z] : 1); W.gapP.end(); W.gapP.uK.value.y = FLOOR;
    W.gapL = pillars(20, 24); put(W.gapL.mesh); W.gapL.begin(); for (let c = -7; c < 7; c++) W.gapL.add(c * 64 + 64, FLOOR - TH - .4 - .01, -5, 8.6, .01, TH + .4, hash(c), 1); W.gapL.end(); W.gapL.uK.value.y = FLOOR;
    W.fil = put(filler(420, 420, FLOOR));
    /* 6 */ W.forest = pillars(2048, 9, true); put(W.forest.mesh); W.forest.begin(); { const a = [], b = []; for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) ((i + j) % 2 ? b : a).push([i, j]); const by = v => v.sort((p, q) => Math.hypot(p[0] - 31.5, (p[1] - 15.5) * 2) - Math.hypot(q[0] - 31.5, (q[1] - 15.5) * 2)); [...by(a), ...by(b)].map((v, k) => [...v, k]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).forEach(([i, j, k]) => W.forest.add((i - 31.5) * 35, FLOOR, -TD / 2 + (j - 15.5) * 37, 8.4, 26, 92, hash(i * 3.7 + j * 17.3), k)); } W.forest.end(); W.forest.uK.value.y = FLOOR; W.forest.uLit.value.set(2048, 0, 1, 1);
    W.t6 = put(word(['길을 두 배로'], 'Title', 400, { size: 220, fill: .34, rim: 1, anchor: [0, .5] })); W.t6.position.set(500, FLOOR + 30, -1500); W.t6.rotation.y = -.28; W.t6.material.uniforms.uFill.value = .6;
    /* 7 */ W.t7 = put(word(['104.6조'], 'Title', 212, { size: 240, fill: .92, rim: .8, anchor: [0, 0] })); W.t7.position.set(425, 270, 5); W.t7b = put(word(['79.3조'], 'Title', 212, { size: 240, fill: .8, rim: .85, anchor: [0, 0] })); W.t7b.position.set(-575, 200, 5);
    /* 8 */ W.t8 = put(word(['가장 높은 곳이', '가장 흔들린다'], 'Title', 77, { size: 200, fill: .95, rim: .7, leading: 1.12, anchor: [.5, -.5] })); W.t8n = ['44', '35', '21'].map((l, i) => put(word([l], 'Title', 208, { size: 200, fill: .95, rim: 1 }))); 
    /* 9 */ W.t9 = put(word(['오늘, 다시 한 층'], 'Title', 380, { size: 220, fill: .92, rim: .9 })); W.t9.position.set(0, 1010, -700);
    document.querySelectorAll('[id]').forEach(e => { el[e.id] = e; }); show = sceneBlocks($('#stage')); W.lines = [...document.querySelectorAll('section')].map(s => [...s.querySelectorAll('[data-l]')]);
    W.gnd.renderOrder = 4; for (const k of ['pil', 'feet', 'gapP', 'gapL', 'forest', 'bead']) W[k].mesh.renderOrder = 1; W.fil.renderOrder = 2; W.gapP.mesh.renderOrder = -1; W.forest.mesh.renderOrder = -1;
    look(HOME.slice(0, 3), HOME.slice(3, 6), HOME[6], HOME[7]); { const a = v3(1345 / 640 - 1, 1 - 215 / 360, .5).unproject(cam).sub(cam.position).normalize(); W.arm = cam.position.clone().addScaledVector(a, (330 - cam.position.z) / a.z); }
    W.t3.forEach(m => { m.updateMatrix(); m.userData.home = m.matrix.clone(); m.matrixAutoUpdate = false; });
    frame(M1, STILL(8, S.user)); M2.makeRotationFromEuler(new THREE.Euler(-.42, .10, .03)).setPosition(-652, -128, -700); W.t8.matrixAutoUpdate = false; W.t8.matrix.multiplyMatrices(M1, M2);
    controls(S);
  },
  resize(S) { if (!r) return; W.res = S.res; r.setPixelRatio(S.res); r.setSize(1280, 720, false); scope.resize(Math.round(1280 * S.res), Math.round(720 * S.res)); },
  draw(S) {
    show(S); const v = scope.v, t = S.intro ? S.t : 99, T = S.time, us = S.user;
    /* one number tells where we are: 1 .. 9. Going back is the same way in the other direction */
    const q = S.from && !S.settled ? S.from + (S.scene - S.from) * S.p : S.scene, i0 = Math.min(8, Math.floor(q)), u = q - i0, vis = (a, b) => q > a && q < b;
    if (S.active) { const k = 1 - Math.exp(-S.dt * 7); us.nv += (us.n - us.nv) * k; us.qv += (us.qt - us.qv) * k; if (Math.abs(us.n - us.nv) < .004) us.nv = us.n; if (Math.abs(us.qt - us.qv) < .003) us.qv = us.qt; if (us.up > 0 && !W.hold && S.scene === 9) { us.up = Math.max(0, us.up - S.dt * (.5 + (1 - us.up) * 2.2)); if (!us.up) us.wv = 1; } us.wv = us.wv > .002 ? us.wv * Math.exp(-S.dt * 1.1) - S.dt * .25 : 0; if (us.wv < 0) us.wv = 0; }
    U.uTime.value = T; v.time.value = T; v.smear.value.set(0, .0); v.flash.value = 0;
    /* camera */
    let k; if (S.intro && t < INTRO) { const h = pose(1, S), c = CAM.slice(0, -2); k = track([...c, [5.8, ...h], [INTRO, ...h]], t); if (t > 4.4 && t < 5.4) { const a = t - 4.45; k[1] += Math.sin(a * 34) * 9 * Math.exp(-a * 7) * (a > 0 ? 1 : 0); } }
    else if (u === 0) k = pose(i0, S); else k = track([[0, ...pose(i0, S)], ...(VIA[i0] || []), [1, ...pose(i0 + 1, S)]], u);
    look(k.slice(0, 3), k.slice(3, 6), k[6], k[7]);
    const near = clamp(cam.position.distanceTo(tmp.set(k[3], k[4], k[5])) * .012, 2, 30); if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
    /* page 1 */
    const cut = q < 2 ? 1 - sat(u, 0, .17) : 0, first = q < 1.17; W.wall.visible = first; W.pil.mesh.visible = q < 1.5; W.pil.uK.value.set(1 - sat(q, 1.12, 1.36), 0, 1, 0); W.pil.mesh.visible = q < 1.36; W.feet.mesh.visible = q < 1.7; W.feet.uK.value.set(1 - sat(q, 1.3, 1.6), -44, 1, 0);
    const gate = smoother(span(t, .5, 1.75)); W.coin.group.visible = S.intro && t < 1.9; if (W.coin.group.visible) { W.coin.open(SLIT, 22 + gate * gate * 900, 1700); W.coin.mat.uniforms.uOpen.value = smooth(span(t, .3, .9)); }
    const lv = S.intro ? smooth(span(t, 5.2, INTRO)) : 1; siUniforms.uCut.value = (S.intro ? smooth(span(t, 4.95, 5.9)) : 1) * cut; U.uCarve.value = (S.intro ? smoother(span(t, 4.62, 5.7)) : 1) * cut; W.unit.on((S.intro ? span(t, 5.2, 6.1) : 1) * (1 - span(q, 1.0, 1.12)));
    const fall = span(t, 3.25, 4.5); if (S.intro && t < 4.9) U.uPulse.value.set(k[1] - 160 * fall, 130, 1.1 * smooth(span(t, 3.3, 3.6)) * (1 - smooth(span(t, 4.4, 4.75))), 0); else U.uPulse.value.set(((T * 210) % 1500) - 300, 90, q < 1.4 ? .8 * lv * cut : 0, S.intro ? (1 - span(t, 5, 6.2)) * span(t, 4.7, 5.1) * .5 : 0);
    const nx = 560 + S.px * 520, ny = Math.min(712, 640 - S.py * 330), out = 1 - smoother(span(t, 5.3, 6.4)) + easeIn(span(q, 1, 1.2), 2) * 2.4; W.nee.visible = t > 4.6 && q < 1.2; { const d = tmp.set(W.arm.x - nx, W.arm.y - ny, W.arm.z - 70).normalize(); W.nee.quaternion.setFromUnitVectors(UP, d); W.nee.position.set(nx + d.x * 1000 * out, ny + d.y * 1000 * out, 70 + d.z * 1000 * out + Math.sin(T * 1.7) * 3); }
    /* probe light: under the pointer, on every page */
    ray.setFromCamera(mouse.set(S.px / WID, -S.py / WID), cam); const dist = cam.position.distanceTo(tmp.set(k[3], k[4], k[5])); if (q <= 1) { U.uProbe.value.set(nx, ny, 20); U.uProbeP.value.set(330, .55 * lv); } else { U.uProbe.value.copy(ray.ray.origin).addScaledVector(ray.ray.direction, dist); U.uProbeP.value.set(dist * .22, .28 * Math.min(1, (q - 1) * 3)); }
    /* ground */
    W.gnd.visible = (!S.intro || t > 1.4) && !(vis(4.55, 5.35)); W.gnd.position.y = -44; W.g.uSpill.value = siUniforms.uCut.value; const ft = q < 2 ? 1 - sat(u, .3, .7) : q < 3 ? sat(u, .1, .5) : q < 7 ? 1 : 1 - sat(q, 7, 7.4); W.g.uBox.value.set(0, -TD / 2, (TW / 2 + 40) * Math.max(.001, ft), TD / 2 * Math.max(.001, ft)); W.g.uLines.value = 1; if (q > 8.05) { W.g.uBox.value.set(0, 0, 1200, 625); W.g.uSpill.value = .6 * smooth(span(q, 8.86, 8.97)) * Math.max(.15, 1 - us.up * 1.5) + .4 * us.wv * smooth(span(1 - us.wv, .55, .95)); }
    /* dies, strata, beads */
    if (first) { W.pl.begin(); W.pl.end(); W.room.visible = false; } else dies(q, S); thin(q, S); data(q, S);
    W.t2.forEach((m, i) => { m.on(q < 2 ? span(u, .56 + i * .09, .82 + i * .09) : 1 - span(u, i * .03, .22 + i * .03)); if (!vis(1.5, 2.4)) m.visible = false; });
    if (vis(2.3, 3.5)) { frame(M1, STILL(3, us)); frame(M2, STILL(3, { stk: 1 })); M3.multiplyMatrices(M1, M2.invert()); W.t3.forEach(m => m.matrix.multiplyMatrices(M3, m.userData.home)); }
    W.t3.forEach((m, i) => { m.on(vis(2.3, 3.5) ? (q < 3 ? span(u, .5 + i * .1, .78 + i * .1) : 1 - span(u, .1 + i * .03, .32 + i * .03)) : 0); });
    { const a = vis(3.3, 4.5) ? (q < 4 ? span(u, .5, .85) : 1 - span(u, 0, .3)) : 0; W.t4.forEach((m, i) => m.on(a * clamp(1.15 - Math.abs(us.nv - 8 - i * 4) / 1.2))); W.t4c.on(a * clamp((15 - us.nv) / 1.5)); } W.t4b.on(vis(3.3, 4.5) ? (q < 4 ? span(u, .68, .98) : 1 - span(u, .04, .3)) : 0);
    /* page 5 */
    const p5 = vis(4.2, 5.62), st = q < 5 ? us.st * sat(u, .62, 1) : us.st; W.gapP.mesh.visible = W.gapL.mesh.visible = p5; W.fil.visible = p5 && st > 2; if (p5) {
      const top = FLOOR + OPEN + TH, dr = easeInOut(clamp(st), 2), hot = Math.exp(-Math.pow((st - 1.62) / .42, 2)), away = q > 5 ? easeIn(span(u, .02, .4), 2) : 0; W.gapP.uK.value.set(1 - away, top, Math.max(.001, dr), hot * .8); W.gapL.uK.value.set(1 - away, FLOOR, 1, hot * .35); const bak = q < 5 ? sat(u, .3, .95) : 1; W.gapP.mesh.visible = bak > .4;
      const f = clamp(st - 2); W.fil.material.uniforms.uF.value.set(OPEN * .56 * smooth(span(f, 0, .12)) + 3 * f, FX - 165 + 330 * f, 1, FX); W.fil.material.uniforms.uTouch.value.set(U.uProbe.value.x, Math.min(-6, U.uProbe.value.z), S.scene === 5 && S.settled ? Math.min(1, Math.hypot(S.px, S.py)) * 1.6 : 0, 0); if (away > 0) W.fil.visible = W.fil.visible && away < .35; W.fil.position.y = -away * 60;
      W.t5.forEach((m, i) => { const act = clamp(1 - Math.abs(clamp(st, 0, 2.999) - i - .5) * 1.1 + .1); m.on(q < 5 ? span(u, .72 + i * .06, .9 + i * .05) : 1 - span(u, 0, .16)); m.material.uniforms.uFill.value = st > i ? .72 + .5 * smooth(act) : .16; m.material.uniforms.uRim.value = st > i ? .9 : .5; }); } else W.t5.forEach(m => m.on(0));
    /* page 6 */
    const p6 = vis(5.18, 6.6); W.forest.mesh.visible = p6; if (p6) { const g = q < 6 ? easeOut(span(u, .2, .85), 3) : 1 - easeIn(span(u, .02, .42), 2); W.forest.uK.value.set(1, FLOOR, Math.max(.002, g), 0); W.forest.uLit.value.set(q < 6 ? us.lanes * sat(u, .42, 1) : us.lanes, T * us.gbps * .42, 1, 1); if (q > 6) W.forest.uK.value.y = FLOOR; W.forest.mesh.position.y = 0; }
    W.t6.on(vis(5.4, 6.3) ? (q < 6 ? span(u, .55, .95) : 1 - span(u, 0, .25)) : 0);
    /* page 7, 8, 9 */
    W.t7.on(vis(6.5, 7.4) ? (q < 7 ? span(u, .7, 1) : 1 - span(u, 0, .2)) : 0); W.t7b.on(vis(6.5, 7.4) ? (q < 7 ? span(u, .62, .94) : 1 - span(u, 0, .2)) : 0);
    const p8 = vis(7.5, 8.5); W.t8.on(p8 ? (q < 8 ? span(u, .6, .98) : 1 - span(u, 0, .3)) : 0); if (p8) { const now = lat(SHARE[Math.floor(us.qv)], SHARE[Math.min(4, Math.floor(us.qv) + 1)], us.qv % 1); W.t8n.forEach((m, i) => { const g = tower(i, [Math.ceil(now), 35, 21][i] - 1, S, 99); m.material.uniforms.uFill.value = .95 - (i ? .72 * clamp(4 - us.qv) : 0); m.on(i === 0 && us.qt !== 4 ? 0 : q < 8 ? span(u, .72 + i * .05, .95 + i * .02) : 1 - span(u, 0, .2)); m.position.set(g[0], g[1] + PC / 2 + 7, g[2]); m.rotation.set(-Math.PI / 2, 0, -.30, 'YXZ'); }); } else W.t8n.forEach(m => m.on(0));
    W.t9.position.y = 1010 + us.up * 250; W.t9.on(q > 8.5 ? span(u || 1, .62, .96) : 0);
    /* light and beam */
    const mood = (a => { const f = a[i0 - 1], g = a[Math.min(8, i0)], w = smooth(u); return f.map((x, i) => lat(x, g[i], w)); })([[1.05, .05, .22, 1.6, .5, 1], [1.0, .05, .26, 1.5, .5, .22], [1.05, .05, .22, 1.5, .5, .5], [1.0, .045, .2, 1.4, .5, .8], [1.0, .045, .26, 1.1, .4, 1], [1.05, .05, .34, 1.5, .5, .4], [1.0, .05, .26, 1.2, .4, .4], [1.0, .05, .22, 1.6, .5, .45], [1.0, .045, .3, 1.4, .5, .05]]);
    v.expo.value = mood[0]; v.noise.value = mood[1] * (S.intro ? 1 - .5 * smooth(span(t, 4.8, 6.4)) : S.settled || !S.from ? .5 : .5 + .5 * Math.sin(S.p * Math.PI)); v.glow.value = mood[2]; v.crush.value.set(mood[3], mood[4], 0, 0); W.gnd.material.uniforms.uDim.value = mood[5]; U.uFar.value.set(dist * 1.6, q > 1.2 ? .55 * sat(q, 1.2, 1.8) : 0);
    /* a slow scan makes each new picture sharp */
    let sc = -1, soft = 0; if (S.intro) { const f = (a, b) => t > a && t < b ? span(t, a, b) : -1; sc = Math.max(f(.12, .62), f(1.5, 2), f(2.55, 3.1)); soft = t < .62 ? .9 : t < 1.5 ? .5 * smooth(span(t, .8, 1.4)) : t < 2 ? .55 : t < 2.55 ? .75 * smooth(span(t, 2.1, 2.5)) : t < 3.1 ? .8 : 0; v.expo.value -= .42 * smooth(span(t, 3.3, 3.7)) * (1 - smooth(span(t, 4.2, 4.6))); v.noise.value += t < 3.2 ? .05 * soft : 0; v.smear.value.set(Math.max(0, Math.sin(span(t, 3.35, 4.5) * Math.PI)) * .07, .18); }
    else if (u > 0) { const w = u; soft = .30 * smooth(span(w, .12, .4)); if (w > .56 && w < .98) sc = span(w, .56, .98); else if (w >= .98) soft = 0; v.smear.value.set(.10 * Math.sin(span(w, .05, .62) * Math.PI), 0); }
    if (sc >= 0) { v.scan.value.set(sc * 1.06 - .02, 1, 0); v.blur.value.set(0, soft, 0); } else { v.scan.value.set(-1, 0, 0); v.blur.value.set(soft, soft, 0); }
    const bo = S.intro ? 1 - smoother(span(t, 3.12, 3.42)) : 0;
    /* information strip */
    const field = 2 * Math.tan(W.fov * Math.PI / 360) * 16 / 9 * (t < 3.3 ? cam.position.z - 1700 * (1 - smooth(span(t, .55, 1.45))) : mix(k[2], dist, span(t, 3.3, 4))), mag = 127000 / field; let unit = 1e4; for (const x of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]) if (x / field * 1280 > 90) { unit = x; break; }
    const ms = Math.round(mag < 100 ? mag : mag < 1000 ? Math.round(mag / 5) * 5 : Math.round(mag / 50) * 50).toLocaleString('en-US'); set(el.hmag, '×' + ms); const w = unit / field * 1280; el.hrule.style.transform = `scaleX(${(w / 100).toFixed(4)})`; el.hlen.style.transform = `translateX(${(w + 10).toFixed(1)}px)`; set(el.hlen, unit >= 1000 ? unit / 1000 + ' mm' : unit + ' μm');
    if (bo > 0) number(ms); v.numR.value.set(.034, .085 - smoother(span(t, 3.12, 3.5)) * .5, 1, bo);
    r.setClearColor(0x000000, 1); scope.render(scene, cam);
    page(S, q, t);
  }
});
