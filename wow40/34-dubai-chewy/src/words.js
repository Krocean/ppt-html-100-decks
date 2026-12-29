import { clamp, mix, span, smooth, easeOut, easeIn } from './stage.js';
import { ITEMS, ROWY } from './s6.js';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
let H, sec = [], drag = null, last = {};
const put = (e, k, v) => { if (!e) return; const o = e.__v || (e.__v = {}); if (o[k] !== v) { o[k] = v; if (k === 'text') e.textContent = v; else e.style[k] = v; } };
const YR = r => 360 - ROWY(r) * 100;
const spots = { // things of the picture that can be touched, in picture px
  4: [[1069, 124, 150, 84], [211, 344, 150, 84], [1037, 564, 150, 84]], 9: [[152, 482, 74, 68], [1112, 464, 58, 54], [1177, 566, 42, 40]] };
const hit = (S, x, y) => { switch (S.scene) {
  case 1: return x < 400 || x > 880 ? 'pull' : null;
  case 2: return Math.hypot(x - 1000, y - 412) < (S.user.cut ? 180 : 120) ? 'cut' : null;
  case 3: return x > 50 && x < 540 && y > 546 && y < 606 ? 'm' : null;
  case 4: { const i = spots[4].findIndex(s => Math.abs(x - s[0]) < s[2] && Math.abs(y - s[1]) < s[3]); return i < 0 ? null : 's' + i; }
  case 5: return y > 124 && y < 604 ? 'row' : null;
  case 6: return 'more';
  case 7: return Math.abs(x - 643) < 150 && y > 40 && y < 460 ? 'price' : null;
  case 8: return y > 614 && y < 664 && x > 310 && x < 1116 ? 'day' : null;
  case 9: { const i = spots[9].findIndex((s, i) => !S.user['f' + i] && Math.abs(x - s[0]) < s[2] && Math.abs(y - s[1]) < s[3]); return i < 0 ? null : 'f' + i; } } return null; };
export function initWords(S, h) {
  H = h; const box = $('#rows'); ITEMS.forEach(([n, d], i) => { const b = document.createElement('button'), e = document.createElement('em'); b.innerHTML = `${n}<span>${d}일</span>`; b.setAttribute('aria-label', `${n}, 반감기 ${d}일`); b.style.top = e.style.top = (YR(i) - 32) + 'px'; b.addEventListener('pointerdown', ev => { ev.stopPropagation(); S.user.day = d; S.user.pick = i; S.touch(); }); box.append(b, e); });
  for (let n = 1; n <= 9; n++) sec[n] = all(`#s${n} > :not(.free)`);
  const set = (x, y) => { const u = S.user; if (drag.k === 'pull') u.q = clamp(drag.q + (drag.x < 640 ? -1 : 1) * (x - drag.x) / 470); else if (drag.k === 'm') u.m = clamp((x - 76) / 430); else if (drag.k === 'day') { u.day = clamp((x - 330) / 766) * 60; if (Math.abs(u.day - Math.round(u.day)) < .5) u.day = Math.round(u.day); u.pick = -1; } else if (drag.k === 'price') u.price = clamp(drag.q + (y - drag.y) / 250); S.touch(); };
  window.addEventListener('pointerdown', () => { if (!S.settled) return; const k = hit(S, S.x, S.y), u = S.user; if (!k) return; if (k === 'pull' || k === 'm' || k === 'day' || k === 'price') { drag = { k, x: S.x, y: S.y, q: k === 'pull' ? u.q : u.price }; if (k === 'm' || k === 'day') set(S.x, S.y); } else if (k === 'row') { const r = clamp(Math.floor((S.y - 124) / 168), 0, 2); u.row = u.row === r ? -1 : r; } else u[k] = u[k] ? 0 : 1; S.touch(); }, { passive: true });
  window.addEventListener('pointermove', () => { if (drag) set(S.x, S.y); else put($('#stage'), 'cursor', S.settled && hit(S, S.x, S.y) ? (/pull|m$|day|price/.test(hit(S, S.x, S.y)) ? 'grab' : 'pointer') : 'default'); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => { drag = null; }, { passive: true }));
}
const DUR = [[.60, .92], [.74, .97], [.60, .92], [.74, .98], [.70, .97], [.86, .995], [.62, .95], [.70, .96], [.72, .97]];
export function words(S, day, sw) {
  const u = S.user, st = S.settled || !S.from;
  if (S.scene === 1 && S.settled && S.active && !S.still && !(drag && drag.k === 'pull') && u.q < 1) { u.q = Math.min(1, u.q + S.dt * (.10 + .9 * (1 - u.q))); }
  for (const n of [S.scene, S.from]) if (n) { const inn = n === S.scene, [a, b] = DUR[n - 1]; sec[n].forEach((e, i) => {
    let k = 1; const m = e.dataset.m;
    if (n === 1 && inn && S.intro) k = easeOut(span(S.t, 4.9 + i * .10, 5.6 + i * .10)); else if (!st) k = inn ? easeOut(span(S.p, a + i * .025, Math.min(1, b + i * .01)), 3) : 1 - easeIn(span(S.p, i * .012, .17 + i * .012), 2);
    if (n === 1 && S.scene === 1 && !S.intro && st) k *= 1 - smooth(clamp((.985 - u.q) * 22));
    const d = 1 - k; put(e, 'opacity', k.toFixed(3)); put(e, 'transform', d < .001 ? 'none' : m === 'rise' ? `translateY(${(d * 24).toFixed(1)}px) scale(${(1 - d * .05).toFixed(3)},${(1 + d * .16).toFixed(3)})` : inn ? `translateY(${(-d * 22).toFixed(1)}px) scaleY(${(1 + d * .35).toFixed(3)})` : `translateY(${(d * 40).toFixed(1)}px) scaleY(${(1 + d * .12).toFixed(3)})`); }); }
  const has = n => S.scene === n || S.from === n, vis = n => st ? 1 : S.scene === n ? smooth(span(S.p, DUR[n - 1][0], DUR[n - 1][1])) : 1 - smooth(span(S.p, 0, .15));
  if (has(1)) { const q = S.intro ? H.pull(S.t) : clamp(u.q), on = S.intro ? smooth(span(S.t, 2.22, 2.34)) * (1 - smooth(span(S.t, 4.75, 5.05))) : st ? smooth(clamp((.985 - q) * 22)) : 0; put($('#count'), 'opacity', on.toFixed(3)); if (on > 0) put($('#count'), 'text', H.snapped(q) + '일째'); }
  if (has(2)) { const c = sw.cut || 0; put($('#cut'), 'opacity', (vis(2) * smooth(span(c, .55, 1))).toFixed(3)); const t = $('#s2 .c'); put(t, 'opacity', ((st ? 1 : +(t.__v?.opacity ?? 1)) * (1 - smooth(c * 2))).toFixed(3)); }
  if (has(3)) { const m = clamp(u.m); put($('#tl u'), 'left', (m * 100).toFixed(2) + '%'); all('#ev li').forEach((e, i) => put(e, 'opacity', m >= [0, .20, .66, .985][i] ? '1' : '.32')); }
  if (has(5)) all('#s5 .row').forEach((e, i) => { const k = +(e.__v?.opacity ?? 1); if (st) put(e, 'opacity', u.row < 0 || u.row === i ? '1' : '.28'); });
  if (has(6)) put($('#q2'), 'opacity', (vis(6) * smooth(span(sw.more || 0, .5, 1))).toFixed(3));
  if (has(7)) { const p = Math.round(mix(7000, 2000, clamp(u.price)) / 500) * 500; put($('#pr'), 'text', p <= 2000 ? '12월, 2,000원. 그래도 “안 팔려요”' : p >= 7000 ? '값을 내리기 전, 7,000원' : '값은 내려가고, 과자는 그대로'); }
  if (has(8)) { const v = vis(8); put($('#rows'), 'opacity', v.toFixed(3)); put($('#rows'), 'pointerEvents', S.scene === 8 ? '' : 'none'); put($('#dl u'), 'left', (day / 60 * 100).toFixed(2) + '%'); put($('#dn'), 'left', (day / 60 * 100).toFixed(2) + '%'); put($('#dn'), 'text', Math.round(day) + '일째'); const em = all('#rows em'), bt = all('#rows button'); ITEMS.forEach(([, d], i) => { put(em[i], 'text', Math.round(100 * Math.pow(2, -day / d)) + '알'); const on = u.pick === i; if (bt[i].__on !== on) { bt[i].__on = on; bt[i].classList.toggle('on', on); em[i].classList.toggle('on', on); } }); }
  if (has(9)) { const n = [0, 1, 2].filter(i => u['f' + i]).length; put($('#fl'), 'text', ['남은 조각을 눌러 치워 보세요', '두 조각 남았습니다', '마지막 한 조각 남았습니다', '빈 포장지만 남았다. 다음 줄은 어디에 생길까.'][n]); }
}
