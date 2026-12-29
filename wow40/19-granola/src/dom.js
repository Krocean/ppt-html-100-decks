/* The page's words are DOM text. When the paper they stand on is folded, thrown or cut, the same words are needed as a picture:
 * every letter is drawn at its own place from the layout, so that picture and page match. */
export class Words {
  constructor(gl, root, S) { this.gl = gl; this.root = root; this.S = S; this.sec = {}; root.querySelectorAll('section[data-scene]').forEach(e => { this.sec[+e.dataset.scene] = { el: e, tex: null, dirty: true, bl: [...e.querySelectorAll('.r')] }; }); }
  mark(n) { if (this.sec[n]) this.sec[n].dirty = true; }
  /** the picture of all words of page n (1280x720, transparent) */
  tex(n) {
    const s = this.sec[n]; if (!s) return null; if (s.tex && !s.dirty) return s.tex; const K = 1.5, c = this.cv || (this.cv = document.createElement('canvas')); c.width = 1280 * K; c.height = 720 * K; const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, 1280, 720); g.textBaseline = 'alphabetic';
    const keep = s.bl.map(b => [b, b.style.opacity, b.style.transform]); keep.forEach(([b]) => { b.style.opacity = ''; b.style.transform = ''; });
    const R = this.root.getBoundingClientRect(), k = this.root.offsetWidth ? R.width / this.root.offsetWidth || 1 : 1, w = document.createTreeWalker(s.el, NodeFilter.SHOW_TEXT), r = document.createRange();
    while (w.nextNode()) { const t = w.currentNode; if (!t.nodeValue.trim()) continue; const e = t.parentElement, cs = getComputedStyle(e); if (cs.display === 'none' || e.closest('[data-live]')) continue; let op = 1; for (let q = e; q && q !== s.el; q = q.parentElement) op *= +getComputedStyle(q).opacity; if (op < .02) continue; g.globalAlpha = op; g.fillStyle = cs.color; g.font = `${cs.fontSize} ${cs.fontFamily}`; const m = g.measureText('가'), as = m.fontBoundingBoxAscent; let i = 0; for (const ch of t.nodeValue) { const j = i + ch.length; if (ch.trim()) { r.setStart(t, i); r.setEnd(t, j); const b = r.getClientRects()[0]; if (b) g.fillText(ch, (b.left - R.left) / k, (b.top - R.top) / k + as); } i = j; } }
    keep.forEach(([b, o, f]) => { b.style.opacity = o; b.style.transform = f; });
    if (s.tex) this.gl.update(s.tex, c); else s.tex = this.gl.tex(c); s.dirty = false; return s.tex;
  }
  /** blocks (.r) come in one after the other, in three stop-motion steps ; t = seconds since the first */
  reveal(n, t, gap = .16) { const s = this.sec[n]; if (!s) return; s.bl.forEach((b, i) => { const k = t === true ? 9 : Math.floor((t - i * gap) * 12); const o = k < 0 ? '0' : '1', f = k < 0 || k > 2 ? 'none' : ['translate(4px,-7px) rotate(-.9deg)', 'translate(-2px,3px) rotate(.4deg)', 'translate(1px,-1px) rotate(-.15deg)'][k]; if (b.__o !== o) { b.__o = o; b.style.opacity = o; } if (b.__f !== f) { b.__f = f; b.style.transform = f; } }); }
}
