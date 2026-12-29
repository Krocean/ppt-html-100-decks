/* letters leave and arrive in the manner of each place */
import { split, span, smooth, smoother, expoOut, easeOut, easeIn, easeInOut, backOut, mix } from './stage.js';
const L = [];
/* u: 1 at rest, 0 away ; i: index in the line */
const HOW = {
  fold: (u, i) => [`perspective(500px) rotateY(${((1 - u) * (i % 2 ? 92 : -92)).toFixed(2)}deg)`, u > .02 ? Math.min(1, u * 1.6) : 0],
  stand: (u, i) => [`translateY(${((1 - u) * 30).toFixed(2)}px) scaleY(${Math.max(.001, u).toFixed(3)})`, Math.min(1, u * 2)],
  ink: (u, i) => [`translate(${((1 - u) * -26).toFixed(2)}px,${((1 - u) * (i % 3 - 1) * 16).toFixed(2)}px) rotate(${((1 - u) * (i % 2 ? 9 : -7)).toFixed(2)}deg)`, smooth(u)],
  slide: (u, i) => [`translateX(${((1 - u) * 120).toFixed(2)}px)`, smooth(u)],
  card: (u, i) => [`perspective(400px) rotateX(${((1 - u) * -95).toFixed(2)}deg)`, Math.min(1, u * 1.8)],
  rise: (u, i) => [`translateY(${((1 - u) * (60 + (i * 37 % 40))).toFixed(2)}px)`, smooth(u)],
  step: (u, i) => [`translateY(${((1 - u) * 90).toFixed(2)}px)`, Math.min(1, u * 1.7)]
};
const HOWN = { 1: 'fold', 2: 'stand', 3: 'ink', 4: 'ink', 5: 'slide', 6: 'card', 7: 'rise', 8: 'step', 9: 'fold' };
export function initText(on) { // on(n): is plate n ever seen in this page?
  document.querySelectorAll('#stage section').forEach(sec => { const n = +sec.dataset.scene; if (!on(n)) return; let g = 0;
    [...sec.querySelectorAll('[data-t]')].forEach(el => { const by = el.dataset.t, parts = by === 'char' || by === 'word' ? split(el, by) : [el]; if (by === 'el' && el.matches('.v')) split(el); parts.forEach(p => { p.style.transformOrigin = HOWN[n] === 'stand' ? '50% 100%' : HOWN[n] === 'fold' ? '0% 50%' : '50% 60%'; }); L.push({ n, parts, how: HOW[el.dataset.how || HOWN[n]], at: +(el.dataset.at || g * .05), gap: by === 'char' ? .034 : by === 'word' ? .022 : 0, last: [] }); g++; }); });
}
const IN = { 1: .60, 2: .66, 3: .62, 4: .58, 5: .62, 6: .62, 7: .56, 8: .56, 9: .75 }, OUT = { 1: .22, 2: .24, 3: .26, 4: .24, 5: .22, 6: .24, 7: .20, 8: .24, 9: .30 };
export function drawText(S, extra) {
  for (const l of L) {
    const here = l.n === S.scene, was = l.n === S.from && !S.settled; if (!here && !was) continue;
    const m = l.parts.length, len = l.gap * (m - 1);
    for (let i = 0; i < m; i++) {
      let u = 1;
      if (here && !S.settled) { const d = S.dur, a = S.intro ? 5.55 : d * IN[l.n], room = d - a, one = room * .5, st = Math.min(room - one, (l.at + l.gap * i) * Math.min(1, (room - one) / Math.max(.001, len + .3))); u = expoOut(span(S.t, a + st, a + st + one)); }
      else if (was) { const a = S.dur * OUT[l.n]; u = 1 - easeIn(span(S.t, a * .4 * i / m, a * (.6 + .4 * i / m)), 2.2); }
      const [t, o] = l.how(u, i), k = t + o; if (l.last[i] !== k) { l.last[i] = k; const s = l.parts[i].style; s.transform = u >= 1 ? 'none' : t; s.opacity = u >= 1 ? 1 : o.toFixed(3); }
    }
  }
  extra(S);
}
