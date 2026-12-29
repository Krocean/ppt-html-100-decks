/* ink.js : the typed text. Every scene is one picture of 1920 x 1080: red channel = black ink, green = grease pencil red,
 * blue = the order in which the letters are typed. The plate shader reads it, so the letters bend with the light. */
const K = 1.5;
export function drawItems(g, items) {
  for (const it of items) {
    const lines = Array.isArray(it.t) ? it.t : [it.t], n = lines.reduce((a, l) => a + l.length, 0), [o0, o1] = it.o || [.02, .6]; let i = 0;
    g.font = `400 ${it.s * K}px ${it.f || 'Text'}, serif`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    lines.forEach((l, li) => {
      const adv = [...l].map(c => g.measureText(c).width + (it.sp || 0) * it.s * K), w = adv.reduce((a, b) => a + b, 0) - (it.sp || 0) * it.s * K;
      let x = (it.x + (it.dx ? it.dx[li] : 0)) * K; const y = (it.y + li * it.s * (it.lh || 1.5)) * K; if (it.al === 'r') x -= w; else if (it.al === 'c') x -= w / 2;
      [...l].forEach((c, ci) => {
        const o = o0 + (o1 - o0) * (n > 1 ? i / (n - 1) : 0); i++; const b = Math.round(255 * Math.min(.985, Math.max(.012, o)));
        g.fillStyle = it.c === 'r' ? `rgb(0,255,${b})` : `rgb(255,0,${b})`;
        if (c.trim()) {
          const r = Math.sin(i * 12.9898 + it.y * 78.233) * 43758.5453, h = r - Math.floor(r), j = it.j ?? (it.f === 'Accent' ? .6 : 0);
          g.save(); g.translate(x, y + (h - .5) * j * it.s * .07 * K); if (j) g.rotate((h - .5) * j * .035); g.fillText(c, 0, 0); if (it.b) { g.lineWidth = it.b * it.s * K; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle; g.strokeText(c, 0, 0); } g.restore();
        }
        x += adv[ci];
      });
      it.w = Math.max(it.w || 0, w / K);
    });
  }
}
export function inkCanvas(items) { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const g = c.getContext('2d', { alpha: false }); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080); g.globalCompositeOperation = 'lighten'; drawItems(g, items); return c; }
/** the same words for screen readers (and for the text check: SHOW = true) */
export function mirror(root, n, items, SHOW) {
  const s = document.createElement('section'); s.dataset.scene = n; s.style.cssText = 'position:absolute;inset:0;margin:0;pointer-events:none' + (SHOW ? '' : ';opacity:0');
  for (const it of items) (Array.isArray(it.t) ? it.t : [it.t]).forEach((l, li) => { const e = document.createElement(it.s >= 40 ? 'h2' : 'p'); e.textContent = l; e.style.cssText = `position:absolute;margin:0;white-space:nowrap;word-break:keep-all;font:400 ${it.s}px/1 ${it.f || 'Text'},serif;letter-spacing:${it.sp || 0}em;color:${it.c === 'r' ? '#D33F38' : '#131313'};top:${it.y + li * it.s * (it.lh || 1.5) - it.s * .86}px;` + (it.al === 'r' ? `right:${1280 - it.x}px` : it.al === 'c' ? `left:${it.x}px;transform:translateX(-50%)` : `left:${it.x + (it.dx ? it.dx[li] : 0)}px`); s.appendChild(e); });
  root.appendChild(s);
}
