// Words. They obey the sea: when we go down they are lifted out of sight by their own air, when we rise they stay behind and sink.
import { split, span, smoother, easeIn, clamp } from './stage.js';
export function makeUI(root) {
  const items = [];
  root.querySelectorAll('section[data-scene]').forEach(sec => { const n = +sec.dataset.scene; sec.querySelectorAll('[data-t]').forEach(el => { const kind = el.dataset.t, d = +(el.dataset.d || 0), parts = kind === 'char' ? split(el) : kind === 'word' ? split(el, 'word') : [el]; if (kind === 'char') parts.forEach(p => { p.style.willChange = 'transform,opacity'; if (el.matches('.v,#s3t') && !/[.,]/.test(p.textContent)) p.className = 'u'; }); items.push({ n, el, kind, d, parts, last: -9 }); }); });
  const back = u => { u = clamp(u); const v = 1 - u; return 1 - v * v * v * (1 + 2.1 * u) * Math.cos(u * 2.2); };
  /** n: scene; k: 0 hidden .. 1 in place; way: +1 comes from below, -1 from above; out: leaving */
  return function draw(S, state) {
    for (const it of items) {
      const st = state(it.n), key = st.k >= 1 ? 1e6 : st.k <= 0 ? -1e6 : st.k * 1e3 + (st.out ? 2e3 : 0) + st.way * 1e4; if (key === it.last) continue; it.last = key;
      const m = it.parts.length, amp = it.kind === 'char' ? 74 : it.kind === 'word' ? 30 : 36;
      it.parts.forEach((p, i) => {
        let u, dy, rot = 0, dx = 0; const lag = it.kind === 'line' ? 0 : i / Math.max(1, m - 1) * Math.min(.34, m * .03), s = Math.sin(i * 12.9 + it.n) ;
        if (st.k >= 1) { u = 1; dy = 0; } else if (st.k <= 0) { u = 0; dy = 0; }
        else if (!st.out) { const a = span(st.k, .10 + it.d * .12 + lag, .62 + it.d * .12 + lag * .95 + .0); u = smoother(clamp(a * 1.5)); const e = back(a); dy = (1 - e) * amp * st.way * (1 + .35 * s); rot = (1 - e) * 9 * s; dx = (1 - e) * 16 * Math.sin(i * 4.1); }
        else { const a = 1 - st.k, b = span(a, it.d * .06 + lag * .5, .62 + lag * .8); u = 1 - smoother(b); const e = easeIn(b, 2.1); dy = -e * amp * 1.7 * st.way * (1 + .4 * s); rot = e * 16 * s; dx = e * 22 * Math.sin(i * 4.1 + a * 5); }
        p.style.opacity = u >= 1 ? '' : u.toFixed(3); p.style.transform = st.k >= 1 ? '' : `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
      });
    }
  };
}
