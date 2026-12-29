/* stage.js : the plumbing between slides. It draws nothing itself.
 *
 * A deck is ONE world with N scenes in ONE document. Three ways to run it (window.__boot, made by boot.js):
 *   web    index.html: the page turns the pages itself.
 *   one    PowerPoint for Windows: one page for the whole show. The slide is read from the height of the window, so a
 *          page turn loads nothing, starts no browser view and compiles nothing.
 *   block  PowerPoint for Mac: every slide has a browser view of its own that hears nothing from the others. The page
 *          that comes in draws the picture of the page that goes out and then plays the transition itself.
 *
 * What makes a show stutter is work that is done for the first time while something moves: linking shader programs,
 * uploading textures, allocating targets. So all of it is done behind a still picture before the opening starts, in the
 * order in which it will be needed; what does not fit into that time is done in small pieces while a page stands still.
 *
 * The contract: draw(s) is a function of s. s.t = seconds since this scene was entered, s.time = the shared ambient
 * clock, s.from = the scene we come from (0 = none), s.p = 0..1 progress of the transition. At s.t = 0 the picture must
 * equal the settled picture of s.from; from s.t >= s.dur on it must equal the settled picture of s.scene.
 */
export const W = 1280, H = 720;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, u) => a + (b - a) * u;
export const span = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
export const smooth = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const smoother = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
export const easeOut = (u, k = 3) => 1 - Math.pow(1 - clamp(u), k);
export const easeIn = (u, k = 3) => Math.pow(clamp(u), k);
export const easeInOut = (u, k = 3) => { u = clamp(u); return u < .5 ? .5 * Math.pow(2 * u, k) : 1 - .5 * Math.pow(2 - 2 * u, k); };
export const expoOut = u => { u = clamp(u); return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); };
export const expoInOut = u => { u = clamp(u); return u <= 0 ? 0 : u >= 1 ? 1 : u < .5 ? Math.pow(2, 20 * u - 10) / 2 : (2 - Math.pow(2, -20 * u + 10)) / 2; };
export const backOut = (u, s = 1.70158) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };
/** a damped spring from 0 to 1; exactly 1 from u = 1 on */
export const spring = (u, freq = 2.2, damp = 6) => { u = clamp(u); return u >= 1 ? 1 : 1 - Math.cos(u * freq * Math.PI * 2) * Math.exp(-damp * u) * (1 - u); };
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
/* WebKit takes the "middle", "top" and "bottom" of a line of canvas text from other numbers of the font than Chromium, in which the still pictures are made: titles stood up to half a letter
 * higher or lower there and would jump when the still goes away. __lines (deck.mjs): the part of the letter size above the base line, by font. */
const LINES = window.__lines, WEBKIT = /AppleWebKit\//.test(navigator.userAgent) && !/Chrom(e|ium)\//.test(navigator.userAgent);
if (LINES && WEBKIT) for (const name of ['fillText', 'strokeText']) {
  const P = CanvasRenderingContext2D.prototype, own = P[name];
  P[name] = function (text, x, y, ...more) {
    const base = this.textBaseline, m = base === 'middle' || base === 'top' || base === 'bottom' ? /([\d.]+)px(?:\s*\/\s*\S+)?\s+["']?([^"',]+)/.exec(this.font) : null, up = m ? LINES[m[2].trim()] : 0;
    if (!up) return own.call(this, text, x, y, ...more);
    this.textBaseline = 'alphabetic'; own.call(this, text, x, y + m[1] * (base === 'top' ? up : base === 'bottom' ? up - 1 : up - .5), ...more); this.textBaseline = base;
  };
}
/** What draw(g) paints, blurred by px. WebKit leaves the filter of a canvas out without a word: there it is painted aside and put together out of shifted copies, first across, then down. */
let filters = null;
export function blurred(g, px, draw) {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: w < 20 }); };
  if (filters === null) { const t = mk(12, 12); t.filter = 'blur(2px)'; t.fillRect(5, 5, 2, 2); filters = t.getImageData(3, 6, 1, 1).data[3] > 0; }
  if (filters) { g.filter = `blur(${px}px)`; draw(g); g.filter = 'none'; return; }
  const { width: w, height: h } = g.canvas, a = mk(w, h), b = mk(w, h), n = Math.ceil(px * 2.6), k = []; let sum = 0; for (let i = -n; i <= n; i++) { k.push(Math.exp(-i * i / (2 * px * px))); sum += k[k.length - 1]; }
  a.setTransform(g.getTransform()); for (const p of ['font', 'fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'textAlign', 'textBaseline', 'letterSpacing']) if (g[p] !== undefined) a[p] = g[p];
  draw(a); a.setTransform(1, 0, 0, 1, 0, 0); const pass = (to, from, x, y) => { to.globalCompositeOperation = 'lighter'; k.forEach((v, i) => { to.globalAlpha = v / sum; to.drawImage(from.canvas, (i - n) * x, (i - n) * y); }); };
  pass(b, a, 1, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, w, h); pass(a, b, 0, 1); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a.canvas, 0, 0); g.restore();
}
/** seeded random generator (mulberry32) */
export const seeded = (a = 1) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** Split the text of an element into spans. by: "char" | "word". Returns the spans. White space keeps its width and
 *  Korean words stay together on a line. The element keeps an aria-label with the whole text. */
export function split(el, by = 'char') {
  const out = [], text = el.textContent;
  if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', text.trim());
  const walk = node => {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const ws = document.createElement('span'); ws.style.cssText = 'display:inline-block;white-space:nowrap'; ws.setAttribute('aria-hidden', 'true');
          if (by === 'word') { ws.textContent = w; out.push(ws); }
          else [...w].forEach(ch => { const s = document.createElement('span'); s.style.cssText = 'display:inline-block'; s.textContent = ch; ws.appendChild(s); out.push(s); });
          frag.appendChild(ws);
        });
        node.replaceChild(frag, c);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
  };
  walk(el);
  return out;
}

/** The DOM blocks of the scenes: <section data-scene="2">. Call the returned function in draw(): only the blocks of the
 *  scene in play and of the one we come from are visible (visibility, no layout). */
export function sceneBlocks(root) {
  const els = [...root.querySelectorAll('[data-scene]')];
  return S => { for (const e of els) { const n = +e.dataset.scene, on = n === S.scene || (n === S.from && !S.settled); if (e.__on !== on) { e.__on = on; e.style.visibility = on ? 'visible' : 'hidden'; e.style.pointerEvents = n === S.scene ? '' : 'none'; } else if (on && n !== S.scene) e.style.pointerEvents = 'none'; } };
}

/* ---------- the shader programs of the deck, linked ahead and side by side ----------
 * window.__pre is made by the build, which plays the whole deck once: every program and the scenes that use it. They are
 * asked for as soon as the page starts, those of the opening first, and the browser links them on other threads. When the
 * deck makes the same program later, it is given the finished one. A program that is not in the list is made as usual. */
const QA = /[?&]qa\b/.test(location.search);
/* pow() of a negative number is not defined in a shader. The machine that drew the finished pictures takes |x|, the graphics card of a Mac leaves a black hole there. So every pow() of a shader says |x| itself. */
const POW = ['float', 'vec2', 'vec3', 'vec4'].map(t => `highp ${t} pow_(highp ${t} a,highp ${t} b){return pow(max(abs(a),1e-30),b);}`).join('\n');
const safe = x => {
  if (!/\bpow\s*\(/.test(x) || x.includes(' pow_(highp ')) return x; const l = x.split('\n'); let at = -1; l.forEach((y, i) => { if (/^\s*#\s*(version|extension)\b/.test(y)) at = i; });
  return [...l.slice(0, at + 1), POW, l.slice(at + 1).join('\n').replace(/\bpow(?=\s*\()/g, 'pow_')].join('\n');
};
for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (C) { const f = C.prototype.shaderSource; C.prototype.shaderSource = function (s, x) { return f.call(this, s, safe(x)); }; }
const GL = (() => {
  const P = { gl: null, lost: false, onlost: null, ask() { }, done: () => true, next: () => 0, ration() { }, left: 0, hit: 0, miss: 0, others: null, made: 0, dots: 0, open: 0 };
  const get = HTMLCanvasElement.prototype.getContext, pre = !QA || /[?&]pre\b/.test(location.search) ? window.__pre : null, B = QA ? null : window.__boot;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    if (/webgl/.test(type) && !P.gl) attrs = { ...attrs, powerPreference: 'high-performance' }; // a notebook with two graphics cards takes the stronger one
    const gl = get.call(this, type, attrs);
    if (gl && !P.gl && /webgl/.test(type) && this.isConnected) {
      P.gl = gl; this.addEventListener('webglcontextlost', () => { P.lost = true; if (P.onlost) P.onlost(); });
      if (pre && !gl.isContextLost()) try { attach(gl); } catch (e) { console.error(e); }
    }
    return gl;
  };
  function attach(gl) {
    const proto = Object.getPrototypeOf(gl), R = {}; for (const n of ['getExtension', 'createShader', 'shaderSource', 'compileShader', 'deleteShader', 'getShaderSource', 'getShaderParameter', 'getShaderInfoLog', 'createProgram', 'attachShader', 'detachShader', 'bindAttribLocation', 'transformFeedbackVaryings', 'linkProgram', 'getProgramParameter', 'useProgram', 'deleteProgram', 'getParameter']) if (proto[n]) R[n] = proto[n].bind(gl);
    const par = R.getExtension('KHR_parallel_shader_compile'); (pre.ext || []).forEach(n => R.getExtension(n));
    const text = pre.text.split('\n'), src = pre.sh.map(([, l]) => { const o = []; for (let i = 0; i < l.length; i += 2) for (let k = 0; k < l[i + 1]; k++) o.push(text[l[i] + k]); return safe(o.join('\n')); }), known = new Set(src), made = new Map();
    const all = pre.pr.map(([v, f, at, tf, ways, sam]) => ({ v, f, at, tf, ways, sam, p: null, owner: null, ok: false })), by = new Map(), own = pre.own === undefined ? all : all.slice(0, pre.own); // own: those of this page, after them the ones of the other pages
    const name = (v, f, at, tf) => v + '\0' + f + '\0' + JSON.stringify(at) + '\0' + JSON.stringify(tf || 0);
    for (const e of all) { const k = name(src[e.v], src[e.f], e.at, e.tf), l = by.get(k); if (l) l.push(e); else by.set(k, [e]); }
    const shader = i => { let s = made.get(i); if (!s) { s = R.createShader(pre.sh[i][0]); R.shaderSource(s, src[i]); R.compileShader(s); made.set(i, s); } return s; };
    const link = e => { if (e.p) return; const p = e.p = R.createProgram(); R.attachShader(p, e.vs); R.attachShader(p, e.fs); for (const [n, l] of e.at) R.bindAttribLocation(p, l, n); if (e.tf) R.transformFeedbackVaryings(p, e.tf[0], e.tf[1]); R.linkProgram(p); };
    const ask = list => { const l = list.filter(e => !e.p); for (const e of l) { e.vs = shader(e.v); e.fs = shader(e.f); } l.forEach(link); };
    const done = e => e.ok || (!!e.p && (e.ok = par ? !!R.getProgramParameter(e.p, par.COMPLETION_STATUS_KHR) : true));
    const uses = keys => [...new Set(keys.flatMap(k => pre.use[k] || []))].map(i => all[i]);
    P.ask = keys => ask(uses(keys)); P.done = keys => uses(keys).every(done);
    P.next = (width = 1) => { const left = own.filter(e => !e.p); if (left.length && own.filter(e => e.p && !done(e)).length < width) ask([left[0]]); return left.length; };
    // what the deck's own calls get to see
    const SH = new WeakMap(), PR = new WeakMap(); let current = null; const real = p => { const i = p && PR.get(p); return i && i.e ? i.e.p : p; };
    const compile = i => { if (i.made) return; i.made = true; R.shaderSource(i.s, i.src); R.compileShader(i.s); };
    gl.createShader = t => { const s = R.createShader(t); if (s) SH.set(s, { s, t, src: '', made: false }); return s; };
    gl.shaderSource = (s, x) => { const i = SH.get(s); i.src = safe(x); i.made = false; };
    gl.getShaderSource = s => SH.get(s).src;
    gl.compileShader = s => { const i = SH.get(s); if (!known.has(i.src)) compile(i); };
    gl.getShaderParameter = (s, n) => { const i = SH.get(s); return !i.made && n === gl.COMPILE_STATUS ? true : R.getShaderParameter(s, n); };
    gl.getShaderInfoLog = s => SH.get(s).made ? R.getShaderInfoLog(s) : '';
    gl.createProgram = () => { const p = R.createProgram(); if (p) PR.set(p, { sh: [], at: [], tf: null, e: null }); return p; };
    gl.attachShader = (p, s) => { PR.get(p).sh.push(SH.get(s)); R.attachShader(p, s); };
    gl.bindAttribLocation = (p, l, n) => { PR.get(p).at.push([n, l]); R.bindAttribLocation(p, l, n); };
    if (R.transformFeedbackVaryings) gl.transformFeedbackVaryings = (p, n, m) => { PR.get(p).tf = [n, m]; R.transformFeedbackVaryings(p, n, m); };
    gl.linkProgram = p => {
      const i = PR.get(p), v = i.sh.find(s => s.t === gl.VERTEX_SHADER), f = i.sh.find(s => s.t === gl.FRAGMENT_SHADER); if (i.e) { i.e.owner = null; i.e = null; }
      const e = v && f && (by.get(name(v.src, f.src, i.at, i.tf)) || []).find(e => !e.owner);
      if (e) { P.hit++; e.owner = p; i.e = e; ask([e]); return; }
      P.miss++; i.sh.forEach(compile); R.linkProgram(p);
    };
    gl.getProgramInfoLog = p => { const i = PR.get(p); return i && i.e ? '' : proto.getProgramInfoLog.call(gl, p); };
    gl.useProgram = p => { current = p; R.useProgram(real(p)); };
    gl.deleteProgram = p => { const i = p && PR.get(p); if (i && i.e) { i.e.owner = null; i.e = null; } R.deleteProgram(p); };
    gl.getParameter = n => n === gl.CURRENT_PROGRAM ? current : R.getParameter(n);
    /* The first use of a program is dear: only then the card gets its final code for it, and until that is done nothing else is drawn, not even the slide on the screen, which is another page. ration(n): from now
     * on a picture takes in new programs with n characters of text at most (one always); what needs another one is left out, and left counts it. ration(0): everything is drawn again. */
    const used = new Set(), size = p => { const i = p && PR.get(p), e = i && i.e; return e ? src[e.f].length + src[e.v].length : 4e3; }, draws = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements'].filter(n => proto[n]); let room = 0, some = false;
    P.ration = n => {
      P.left = 0; room = n; some = false; if (!n) { for (const d of draws) delete gl[d]; return; }
      for (const d of draws) { const f = proto[d]; gl[d] = (...a) => { if (!used.has(current)) { const z = size(current); if (some && z > room) { P.left++; return; } some = true; room -= z; used.add(current); } f.apply(gl, a); }; }
    };
    for (const n of ['getProgramParameter', 'getActiveAttrib', 'getActiveUniform', 'getAttribLocation', 'getUniformLocation', 'getUniform', 'getUniformBlockIndex', 'getUniformIndices', 'getActiveUniforms', 'getActiveUniformBlockParameter', 'getActiveUniformBlockName', 'uniformBlockBinding', 'getFragDataLocation', 'getTransformFeedbackVarying', 'validateProgram']) if (proto[n]) { const f = proto[n]; gl[n] = (p, ...a) => f.call(gl, real(p), ...a); }
    /* The programs of the other pages. What the system has once made out of a program it keeps, for all pages and for the next day too. So a page of a Mac that has nothing else to do makes each of them once and draws a
     * dot with it in the states in which it will be used: the page that needs it later finds everything there, also in the very first show. It has a context of its own for that, the one of the deck is not touched.
     * o: calm() waits until there is time, wait(ms), side() how many at once, gap() a break after each. */
    if (own.length < all.length && pre.ways && pre.type === 'webgl2') P.others = async o => {
      await o.calm(); const c = document.createElement('canvas'); c.width = c.height = 4; const g = get.call(c, pre.type, pre.attrs || undefined), q = g && g.getExtension('KHR_parallel_shader_compile'), lose = g && g.getExtension('WEBGL_lose_context'); if (!g) return;
      (pre.ext || []).forEach(n => g.getExtension(n)); const todo = all.slice(own.length), run = [], frames = new Map(), sh = new Map(), room = g.createBuffer(); P.open = todo.length; g.bindBuffer(g.ARRAY_BUFFER, room); g.bufferData(g.ARRAY_BUFFER, 4096, g.STATIC_DRAW); g.viewport(0, 0, 1, 1);
      const shader = i => { let s = sh.get(i); if (!s) { s = g.createShader(pre.sh[i][0]); g.shaderSource(s, src[i]); g.compileShader(s); sh.set(i, s); } return s; }, turn = (what, on) => { if (on) g.enable(what); else g.disable(what); };
      const start = e => { const p = g.createProgram(); g.attachShader(p, shader(e.v)); g.attachShader(p, shader(e.f)); for (const [n, l] of e.at) g.bindAttribLocation(p, l, n); g.linkProgram(p); return { e, p }; };
      const target = t => {
        if (!t) { g.bindFramebuffer(g.FRAMEBUFFER, null); return true; } const k = JSON.stringify(t); let f = frames.get(k); if (f !== undefined) { g.bindFramebuffer(g.FRAMEBUFFER, f); return !!f; }
        f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f);
        for (const [point, kind, a, b, c] of t[0]) if (kind === 'r') { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); if (b) g.renderbufferStorageMultisample(g.RENDERBUFFER, b, a, 4, 4); else g.renderbufferStorage(g.RENDERBUFFER, a, 4, 4); g.framebufferRenderbuffer(g.FRAMEBUFFER, point, g.RENDERBUFFER, r); }
          else if (kind !== '?') { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); if (kind === 's') g.texStorage2D(g.TEXTURE_2D, 1, a, 4, 4); else g.texImage2D(g.TEXTURE_2D, 0, a, 4, 4, 0, b, c, null); g.framebufferTexture2D(g.FRAMEBUFFER, point, g.TEXTURE_2D, x, 0); g.bindTexture(g.TEXTURE_2D, null); }
        if (t[1]) g.drawBuffers(t[1]); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) f = null; frames.set(k, f); return !!f;
      };
      const dot = ([mode, on, blend, w, t]) => {
        if (!target(t)) return; const v = g.createVertexArray(); let many = false; g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, room);
        for (const [i, size, type, norm, step, div, int] of on) { g.enableVertexAttribArray(i); if (int) g.vertexAttribIPointer(i, size, type, step, 0); else g.vertexAttribPointer(i, size, type, !!norm, step, 0); if (div) { g.vertexAttribDivisor(i, div); many = true; } }
        turn(g.BLEND, blend); if (blend) { g.blendEquationSeparate(blend[0], blend[1]); g.blendFuncSeparate(blend[2], blend[3], blend[4], blend[5]); } g.colorMask(!!(w & 1), !!(w & 2), !!(w & 4), !!(w & 8));
        turn(g.SAMPLE_ALPHA_TO_COVERAGE, w & 16); turn(g.DEPTH_TEST, w & 32); g.depthMask(!!(w & 64)); turn(g.RASTERIZER_DISCARD, w & 128);
        if (many) g.drawArraysInstanced(mode, 0, 3, 1); else g.drawArrays(mode, 0, 3); g.bindVertexArray(null); g.deleteVertexArray(v); P.dots++;
      };
      const drawn = async () => { const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); for (let i = 0; f && i < 300; i++) { await o.wait(4); if (g.isContextLost() || g.getSyncParameter(f, g.SYNC_STATUS) === g.SIGNALED) break; } if (f) g.deleteSync(f); };
      while ((todo.length || run.length) && !g.isContextLost()) {
        await o.calm(); while (todo.length && run.length < o.side()) run.push(start(todo.shift()));
        const i = run.findIndex(x => !q || g.getProgramParameter(x.p, q.COMPLETION_STATUS_KHR)); if (i < 0) { await o.wait(8); continue; }
        const { e, p } = run.splice(i, 1)[0]; P.open = todo.length + run.length;
        if (g.getProgramParameter(p, g.LINK_STATUS)) { g.useProgram(p); for (const [n, unit, k] of e.sam || []) { const l = g.getUniformLocation(p, n); if (l) g.uniform1iv(l, new Int32Array(k).fill(unit)); } for (const w of e.ways || []) { await o.calm(); g.useProgram(p); dot(pre.ways[w]); await drawn(); if (o.gap()) await o.wait(o.gap()); } P.made++; }
        g.deleteProgram(p); if (o.gap()) await o.wait(o.gap());
      }
      P.error = g.getError(); if (lose) lose.loseContext(); c.width = c.height = 1;
    };
  }
  if (pre) { const c = document.querySelector(pre.canvas); if (c) try {
    c.getContext(pre.type, pre.attrs || undefined); const first = B && B.first || 'intro', n = Math.max(1, ...Object.keys(pre.use).map(k => +k || 0)), k = first === 'intro' ? 1 : +first.split('>').pop() || 1, order = [String(k)];
    if (!B || B.mode !== 'block') { for (let i = k; i < n; i++) order.push(`${i}>${i + 1}`, String(i + 1)); for (let i = k; i > 1; i--) order.push(String(i - 1), `${i - 1}>${i}`); for (let i = 1; i < n; i++) order.push(`${i + 1}>${i}`); }
    P.ask(['init', first]); P.ask(order);               // first what comes first; the rest while the deck is being built
  } catch (e) { console.error(e); } }
  return P;
})();

/** Draw a picture that is needed only once (into a texture that is kept). True if everything is in it: a page of a Mac that gets ready takes in its programs a few at a time and leaves out what needs another one.
 *  Then the picture has to be drawn once more, the next time: if (!pic.done) pic.done = complete(() => R.render(...)) */
export const complete = f => { const n = GL.left; f(); return GL.left === n; };

export function createStage(o) {
  const BOOT = QA ? null : window.__boot || null, MODE = BOOT ? BOOT.mode : 'web', K = MODE === 'block' ? BOOT.page : 0, pinned = MODE !== 'web', OFFICE = !!(window.chrome && window.chrome.webview);
  const qs = new URLSearchParams(location.search), pre = window.__pre || {}, tick = () => performance.now();
  const root = typeof o.root === 'string' ? document.querySelector(o.root) : (o.root || document.getElementById('stage'));
  const introDur = o.intro ?? 6;
  const durOf = (a, b) => { const e = o.enter || {}; return e[a + '>' + b] ?? e[b] ?? e.default ?? 1.8; };

  const S = {                                           // page: the slide of a Mac this page is for, 0: it plays all of them
    W, H, total: o.total, page: QA ? +qs.get('as') || 0 : K, scene: K || QA && +qs.get('as') || 1, from: 0, dir: 1, t: 0, dur: 0, p: 1, time: 100, dt: 0,
    intro: false, settled: true, still: false, skip: false, active: false,
    user: JSON.parse(JSON.stringify(o.user || {})),
    x: 640, y: 360, down: false,                        // pointer in stage px (raw)
    px: 0, py: 0,                                       // pointer -1..1, smoothed (0,0 = centre)
    scale: 1, res: 1, res2: 1,                          // device px per stage px: for WebGL (res) and for fine 2D canvases (res2)
    host: MODE === 'one' ? 'powerpoint' : MODE === 'block' ? 'mac' : 'web',
    next: () => go(goal() + 1), prev: () => go(goal() - 1), go: n => go(n),
    touch: () => { touched = tick(); },                 // call it after changing s.user
    ease: { smooth, smoother, easeOut, easeIn, easeInOut, expoOut, expoInOut, backOut, spring }
  };
  const stat = { n: 0, worst: 0, long: 0, init: 0, ready: 0 };
  let last = 0, ready = false, rush = 0, pending = 0, target = 0, landing = 0, hold = 0, tx = 0, ty = 0, touched = 0, bad = 0, failed = null;
  /** the scene we are on the way to */
  const goal = () => target || pending || S.scene, hidden = () => document.visibilityState === 'hidden';

  /* ---------- size and quality ---------- */
  const caps = +qs.get('res') || o.res || 1.5, STEPS = [1.5, 1.25, 1, .8, .64], AIM = 13.5;   // ms a picture may take
  let level = 0, wide = 0, small = false, full = 1.5; // full: as fine as this screen can show it
  /** how wide PowerPoint for Mac makes a block in the show: 960 z + 2 points, drawn z times as large, z cut after two digits (see boot.js). A page made ahead has no size of its own before it is called */
  const coming = () => { const z = Math.min(screen.width / 960, screen.height / 540); return z > 0 ? (960 * z + 2) / (Math.floor(z * 100 + 1e-6) / 100) : W; };
  let shape = '';
  /** gentle: only if something is another size than before (the call to the screen should cost nothing) */
  function measure(gentle) {
    let w = window.innerWidth, h = window.innerHeight; wide = w; if (K && w < 2 && hidden()) { w = coming(); h = w * H / W; } const was = small; small = false;
    if (w >= 2 && h >= 2) {
      S.scale = pinned ? w / W : Math.min(w / W, h / H);
      if (root) { const x = pinned ? 0 : (w - W * S.scale) / 2, y = pinned ? 0 : (h - H * S.scale) / 2; root.style.transformOrigin = '0 0'; root.style.transform = Math.abs(S.scale - 1) < 1e-4 && !x && !y ? 'none' : `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${S.scale.toFixed(5)})`; }
    }
    // PowerPoint for Mac lays a block out small and enlarges it: there the size of the screen counts, not that of the page
    const d = (window.devicePixelRatio || 1) * (MODE === 'block' ? Math.max(S.scale, Math.min(screen.width / W, screen.height / H)) : S.scale);
    full = Math.min(Math.max(d, .5), caps); S.res = QA ? caps : Math.min(full, STEPS[level]);
    S.res2 = QA ? Math.max(1, caps) : Math.min(Math.max(d, 1), 2);
    const now = [S.scale.toFixed(3), S.res.toFixed(3), S.res2.toFixed(3)].join(' '); if (gentle && !was && now === shape) return; shape = now; if (o.resize) o.resize(S);
  }
  /** the targets of a page that has gone take little room: PowerPoint for Mac keeps every page of the deck alive */
  function shrink(keep) { if (small || failed || !o.resize) return; small = true; const r = S.res; S.res = .3; o.resize(S); if (!keep) S.res = r; }
  function softer() { const r = S.res; while (level < STEPS.length - 1 && STEPS[level] > r - .01) level++; if (STEPS[level] > r - .01) return false; measure(); return true; }
  let beat = 1 / 60, fN = 0, fT = 0, fP = 0, fWait = 40; // beat: seconds between two pictures of this screen
  function governor(dt) {                               // pictures too late for a while: draw WebGL at a lower resolution
    if (fWait > 0) { fWait--; return; }
    if (dt > .15) fP++; else { fN++; fT += dt; }        // a single long pause comes from elsewhere (the program loads its next page), and fewer points would not make it shorter
    if (fN + fP >= 12) { const b = clock.slow() ? 1 / 30 : beat, avg = fP > 3 ? 1 : fT / fN; fN = fT = fP = 0; if (avg > Math.max(b * 1.45, b + .008, .021) && softer()) { if (ups) least = level; fWait = 20; S.dt = 0; draw(); } }  // new targets are empty: the same picture once more, or the page would be blank for a moment
  }

  /* ... and finer again, once what made it slow is over (the start of the show, the next page of the deck being loaded). While a page rests, one picture is drawn and waited for: if there is
   * room enough, the next step is taken. What turned out too slow after that is not tried again. */
  let ups = 0, least = 0, upAt = 0;
  function sharper() {
    upAt = tick(); if (level <= least || S.res > full - .01 || ups > 7) return; const next = Math.min(full, STEPS[level - 1]), dt = S.dt; S.dt = 0;
    sync(); const t0 = tick(); draw(); const js = tick() - t0; sync(); const ms = js + (tick() - t0 - js) * (next / S.res) ** 2;
    if (ms < 9 && !failed) { level--; if (next > S.res + .01) ups++; measure(); draw(); fWait = 20; fN = fT = fP = 0; } S.dt = dt;
  }

  /* ---------- state ---------- */
  function setState(scene, from, t, intro) {
    S.scene = scene; S.from = from; S.intro = !!intro; S.t = t; S.dir = from ? Math.sign(scene - from) || 1 : 1;
    S.dur = intro ? introDur : from ? durOf(from, scene) : 0;
    S.settled = S.t >= S.dur; S.p = S.dur ? clamp(S.t / S.dur) : 1;
  }
  function draw() {
    if (failed) return;
    try { o.draw(S); bad = 0; } catch (e) { if (QA || ++bad > 2) fail(e); else console.error(e); }
  }
  /** no WebGL, or an error that stays: the still pictures take over, the keys keep working */
  function fail(e) { if (failed) return; failed = String(e && e.stack || e); console.error(e); if (BOOT && ready && !hidden()) BOOT.cover(S.scene, 250); }
  GL.onlost = () => { if (!QA) fail('the graphics card was reset'); };
  if (GL.lost) GL.onlost();

  /* ---------- everything that is drawn for the first time, ahead of time ----------
   * A job is one page ("3"), one page turn ("2>3") or the opening ("intro"). window.__pre.at says which moments of it are
   * enough to touch every program, texture and buffer it needs. The page of one slide on a Mac needs only its own. */
  const JOBS = (() => {
    if (K) return [K > 1 ? `${K - 1}>${K}` : 'intro', String(K)];
    const l = [], k = QA ? 1 : MODE === 'web' ? clamp(parseInt((location.hash || '').slice(1), 10) || 1, 1, o.total) : BOOT.slide() || 1;
    if (k === 1) l.push('intro'); l.push(String(k)); for (let n = k; n < o.total; n++) l.push(`${n}>${n + 1}`, String(n + 1)); for (let n = k; n > 1; n--) l.push(String(n - 1), `${n - 1}>${n}`); for (let n = 1; n < o.total; n++) l.push(`${n + 1}>${n}`); return l;
  })();
  const px = new Uint8Array(4), user0 = JSON.stringify(S.user);
  /** give s.user its values back; what did not change stays the same object, a deck may hold on to it */
  function putBack(user) { for (const k of Object.keys(S.user)) if (!(k in user)) delete S.user[k]; else if (JSON.stringify(S.user[k]) !== JSON.stringify(user[k])) S.user[k] = user[k]; for (const k in user) if (!(k in S.user)) S.user[k] = user[k]; }
  /** wait until the graphics card has drawn */
  function sync() { const g = GL.gl; if (!g || GL.lost) return; try { if (g.getParameter(g.PIXEL_PACK_BUFFER_BINDING)) return; const f = g.getParameter(g.READ_FRAMEBUFFER_BINDING); if (f) g.bindFramebuffer(g.READ_FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (f) g.bindFramebuffer(g.READ_FRAMEBUFFER, f); } catch { } }
  function poses(key) {
    const m = key.match(/^(\d+)>(\d+)$/), at = pre.at && pre.at[key];
    if (key === 'intro') return (at || [0, .12, .25, .4, .5, .62, .75, .88, 1]).map(u => [1, 0, u * introDur, true]);
    if (m) { const a = +m[1], b = +m[2]; return (at || (b > a ? [.05, .2, .35, .5, .65, .8] : [])).map(u => [b, a, u * durOf(a, b), false]); }
    return [[+key, 0, 1e3, false]];
  }
  const pose = ([n, a, t, i]) => { setState(n, a, t, i); if (o.reset) o.reset(S); draw(); };
  /** draw a job once, and once more to see how long it takes: a picture that takes too long is drawn at a lower resolution from then on */
  function warm(key) {
    const list = poses(key), mid = list.length >> 1; S.dt = 0;
    list.forEach((p, j) => {
      pose(p); if (failed || j !== mid || QA) return; sync();
      for (let tries = 0; tries < 4; tries++) { const t0 = tick(); draw(); const js = tick() - t0; sync(); let ms = tick() - t0 - js * .5; if (ms > AIM) { const t1 = tick(); draw(); const j2 = tick() - t1; sync(); ms = Math.min(ms, tick() - t1 - j2 * .5); } stat.cost = [+ms.toFixed(1), +js.toFixed(1), S.res]; if (ms <= AIM || failed || !softer()) break; draw(); sync(); }
    });
  }
  /** the same in small pieces, with a turn for the browser in between: a page in PowerPoint for Mac has to answer at any moment */
  async function warmSoft(key) {
    const list = poses(key), mid = list.length >> 1, turn = () => new Promise(r => soon(() => { piece = tick(); r(); })), one = () => { const t0 = tick(); S.dt = 0; draw(); const js = tick() - t0; sync(); return [tick() - t0 - js * .5, js]; };
    for (let j = 0; j < list.length && !failed; j++) {
      S.dt = 0; pose(list[j]); sync(); await turn(); if (j !== mid) continue;
      for (let tries = 0; tries < 4 && !failed; tries++) { let [ms, js] = one(); await turn(); if (ms > AIM) { ms = Math.min(ms, one()[0]); await turn(); } stat.cost = [+ms.toFixed(1), +js.toFixed(1), S.res]; if (ms <= AIM || failed || !softer()) break; S.dt = 0; draw(); sync(); await turn(); }
    }
  }
  /** do something else with the scenes in the middle of a show, while the picture stands still: nobody sees it, the page on the screen is drawn again at once */
  function behind(f) {
    const keep = { scene: S.scene, from: S.from, t: S.t, intro: S.intro, time: S.time, dt: S.dt }, user = JSON.parse(JSON.stringify(S.user)), act = S.active, still = S.still;
    S.still = true; S.active = false; S.dt = 0; f(); putBack(user);
    S.time = keep.time; setState(keep.scene, keep.from, keep.t, keep.intro); if (o.reset) o.reset(S); draw(); S.still = still; S.active = act; draw(); S.dt = keep.dt; if (failed && BOOT) BOOT.cover(S.scene, 0);
  }
  let bit = null;
  const drop = k => { const i = JOBS.indexOf(k); if (i >= 0) JOBS.splice(i, 1); if (bit && bit.key === k) bit = null; return i >= 0; };
  const warmBehind = keys => behind(() => { for (const k of keys) if (drop(k)) { GL.ask([k]); warm(k); } });
  /** one moment of a job that is still open: so little that a page which stands still does not stumble */
  function warmBit() {
    if (!bit) { const k = JOBS.find(k => GL.done([k])); if (!k) return; bit = { key: k, list: poses(k) }; }
    const p = bit.list.shift(); if (p) behind(() => pose(p)); if (bit && !bit.list.length) drop(bit.key);
  }
  let piece = tick();                                   // when the piece of work that runs now began
  const nap = window.setTimeout.bind(window), paint = window.requestAnimationFrame.bind(window), chan = 'MessageChannel' in window ? new MessageChannel() : null, queue = [];
  /** f, but never in the first moment of a page on the screen (boot.js: B.quiet) */
  const quiet = f => { if (BOOT && BOOT.quiet) BOOT.quiet(f); else f(); };
  if (chan) chan.port1.onmessage = () => { const f = queue.shift(); if (f) f(); };
  /** at once, but after what is waiting. The timers of a hidden page go off once a second, this does not wait for them */
  const soon = f => { if (!chan) { nap(f, 0); return; } queue.push(f); chan.port2.postMessage(0); };
  /** the moment in which PowerPoint takes the page of a Mac slide to the screen: it has to answer at once */
  const called = () => K > 1 && hidden() && BOOT.due && tick() - BOOT.due < 200;
  /** let the browser do its own work: until the next picture, or at once where nothing is shown */
  const pause = () => new Promise(r => { let d = false; const p0 = tick() - piece; if (p0 > stat.long) stat.long = p0; const f = () => { if (!d) { d = true; piece = tick(); r(); } }, w = () => { if (called()) soon(() => nap(w, 5)); else quiet(f); }; if (hidden() || K > 1 && !(BOOT.state && BOOT.state() === 'edit')) return soon(w); if (BOOT && BOOT.fresh && BOOT.fresh()) return quiet(f); paint(f); nap(f, 60); });
  /** a break of so many ms. In a page that nobody sees a timer is exact only if a message starts it */
  const wait = ms => new Promise(r => soon(() => nap(() => { piece = tick(); quiet(r); }, ms)));
  const until = async (ok, ms) => { for (const t0 = tick(); !ok() && tick() - t0 < ms;) await (K > 1 ? wait(6) : pause()); return ok(); };
  /** until the graphics card has drawn what was asked for. Nobody stands still for it: all pages of the program share one line to the card, a call that waits there holds up the slide on the screen */
  async function drawn(ms = 1000) { const g = GL.gl; if (!g || GL.lost || !g.fenceSync) return pause(); const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); const t = tick(); do await wait(3); while (f && !GL.lost && tick() - t < ms && g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED); if (f) g.deleteSync(f); }
  /* The page of the next slide on a Mac. PowerPoint makes it one slide ahead; the system gives it less than a second of full speed, then a slow one, and three seconds after its load it is put to rest until it is
   * called. So it gets ready first, with as little as possible: what the page turn needs is touched once in small pictures (the graphics card belongs to the slide on the screen), then its first picture is
   * drawn in full size. What only makes it better comes after that, as long as nobody calls. */
  const user1 = () => putBack(JSON.parse(user0)), first = () => pose([K, K - 1, 0, false]);
  async function ahead() {
    const way = JOBS.shift(), hurry = () => BOOT.due && tick() - BOOT.due > 160; S.still = true; S.dt = 0; GL.ask([way, ...JOBS]); await until(() => GL.done([way]), 5000); stat.linked = tick();
    shrink(true); for (const p of poses(way)) for (let i = 0; i < 40; i++) { if (failed || hurry()) break; GL.ration(o.whole ? 0 : 7e3); pose(p); const more = GL.left; GL.ration(0); await drawn(); if (!more) break; } // a few new programs at a time: the slide on the screen gets its pictures in between
    stat.touched = tick(); measure(); first(); await drawn(); S.still = false; user1();
  }
  async function better() {
    const free = () => hidden() && !BOOT.due && !S.active && !failed && !small, look = p => { S.still = true; S.dt = 0; pose(p); }, back = () => { first(); S.still = false; user1(); };
    const l = poses(`${K - 1}>${K}`), mid = l[l.length >> 1];
    /** how long does a picture of the page turn take? The best of n tries counts, others draw too. Too long: fewer points */
    const fit = async (most, n) => { for (let tries = 0; tries < 4 && free(); tries++) { let ms = 1e3, js = 0; for (let i = 0; i < n && free() && ms > most; i++) { look(mid); await drawn(); if (!free()) return; S.dt = 0; sync(); const t0 = tick(); draw(); js = tick() - t0; sync(); ms = Math.min(ms, tick() - t0 - js * .5); back(); await wait(8); } if (ms === 1e3) return; stat.cost = [+ms.toFixed(1), +js.toFixed(1), S.res]; if (ms <= most || !softer()) return; back(); await drawn(); } };
    await fit(22, 2);                                   // a slide is still moving on the screen: only what is far too slow
    for (const k of JOBS.slice()) for (const p of poses(k)) { if (!free()) return; look(p); back(); await drawn(); } JOBS.length = 0;
    while (free() && tick() < BOOT.easy) await wait(60);
    await fit(AIM, 3);                                  // it has arrived: now exactly
  }
  /** the programs of the other pages: at full speed while the page stands in the editing view; in the show only while its slide rests and the next page has had time to get ready, one after the other with breaks */
  let movedAt = 0;
  const others = () => {
    if (!K || OFFICE || !GL.others || failed) return; const edit = () => BOOT.state() === 'edit' && !hidden(), took = stat.ready - (BOOT.started || BOOT.t0), cores = navigator.hardwareConcurrency || 4;
    const free = () => edit() || BOOT.state() === 'show' && !hidden() && S.active && S.settled && !pending && !target && !S.down && tick() - touched > 1500 && tick() - movedAt > clamp(took * 1.2, 2500, 8000);
    const calm = async () => { while (!free()) await new Promise(r => nap(r, 250)); piece = tick(); };
    return GL.others({ calm, wait, side: () => edit() ? clamp(cores - 1, 1, 6) : 1, gap: () => edit() ? 0 : 160 }).then(() => { stat.others = tick(); });
  };
  async function warmUp() {
    const side = Math.max(1, (navigator.hardwareConcurrency || 4) - 2), must = JOBS.slice(0, JOBS[0] === 'intro' ? 4 : 3), all = JOBS.length, LIMIT = 2600, t0 = BOOT ? BOOT.started || BOOT.t0 : 0, past = () => tick() - t0 > LIMIT;
    const told = () => { if (BOOT) BOOT.progress(.45 + .55 * Math.max((all - JOBS.length) / all, clamp((tick() - t0) / LIMIT) * must.filter(k => !JOBS.includes(k)).length / must.length)); };
    if (K > 1) return ahead();
    S.still = true; GL.ask(['init', ...must]); await until(() => { GL.next(side); return GL.done(must.slice(0, 2)); }, 6000);
    while (JOBS.length && !failed) {
      GL.next(side); let i = JOBS.findIndex(k => GL.done([k])); const need = must.some(k => JOBS.includes(k));
      if (!need && past()) break; if (i < 0 || (need && past() && !must.includes(JOBS[i]))) { if (past() && tick() - t0 > LIMIT * 2) i = 0; else { await pause(); continue; } }
      const k = JOBS.splice(i, 1)[0]; if (K) await warmSoft(k); else warm(k); told(); await pause();
    }
    if (MODE !== 'block') { const flip = () => new Promise(r => { paint(r); nap(r, 150, 0); }), l = []; let a = hidden() ? 0 : await flip(); for (let i = 0, b; a && i < 6 && (b = await flip()); i++) { l.push(b - a); a = b; } if (l.length > 4) beat = clamp(l.sort((x, y) => x - y)[2] / 1000, 1 / 240, 1 / 24); }
    S.still = false; putBack(JSON.parse(user0)); if (o.reset) o.reset(S);
  }

  function begin(scene, from, intro) {
    pending = target = 0; rush = 0; const cold = [intro ? 'intro' : from ? from + '>' + scene : '', String(scene)].filter(k => JOBS.includes(k));
    if (cold.length && ready && !failed && !K) warmBehind(cold);  // not drawn ahead yet: now, while the picture stands still, rather than in the middle of the movement
    if (from) setState(scene, from, 0, false); else if (intro) setState(scene, 0, 0, true); else setState(scene, 0, 1e3, false);
    if (o.reset) o.reset(S);
    document.documentElement.setAttribute('data-scene', scene);
    if (MODE === 'web') { try { history.replaceState(null, '', '#' + scene); } catch { } }
    if (failed && BOOT) BOOT.cover(scene, 300);
  }
  /** go to a scene from the state we are in; a transition that still runs is finished quickly first */
  function travel(scene) {
    touched = tick(); if (scene === goal()) return; if (target || Math.abs(scene - S.scene) !== 1) return jump(scene);
    if (S.t < S.dur - .02) { pending = scene; rush = Math.max(1, (S.dur - S.t) / .28); hold = 0; }
    else begin(scene, S.scene, false);
  }
  /** to a slide that is no neighbour: its still picture comes, the living one is behind it */
  function jump(scene) {
    pending = 0; target = scene; clearTimeout(landing); const land = () => { begin(scene, 0, false); draw(); if (BOOT && !failed) BOOT.uncover(260); };
    if (BOOT && !failed && BOOT.cover(scene, 240)) landing = nap(land, 260); else land();
  }
  function go(n) {
    n = Math.round(n); if (n < 1 || n > o.total || n === goal()) return; const p = window.pptHtml;
    if (pinned && p) { if (n === goal() + 1) p.next(); else if (n === goal() - 1) p.prev(); else p.gotoSlide(n); return; } // PowerPoint turns the slides
    travel(n);
  }

  /* ---------- the loop ---------- */
  /* PowerPoint for Mac hands a page that nobody has clicked only every second picture (WebKit holds requestAnimationFrame back in the frames of another origin). A ResizeObserver
     is served with every picture there: something out of sight changes its width every time. Elsewhere requestAnimationFrame it is. */
  const clock = (() => {
    let f = null, id = 0, el = null, w = 0, was = 0, even = 0, at = 0, seen = 0, lame = false, times = 0; const own = MODE === 'block' && !OFFICE && 'ResizeObserver' in window;
    const flip = () => { w = was ^ 1; el.style.width = 10 + w + 'px'; }; // always another width than the one that was seen last
    // the next width is set in a task of its own: set in the callback itself, the browser would report an error with every picture ("ResizeObserver loop ...")
    const line = own && 'MessageChannel' in window ? new MessageChannel() : null, turn = () => { if (line) line.port2.postMessage(0); else flip(); }; if (line) line.port1.onmessage = () => { if (f) flip(); };
    // the clock of a page there counts whole milliseconds: the pictures come at even steps all the same
    const beatOf = t => { const d = t - even, b = beat * 1000; even = d > b * 1.6 || d < b * .3 ? t : even + b + (d - b) * .12; return even; };
    const step = t => { id = paint(step); if (!own) return f(t); seen++; if (lame) f(tick()); };
    return {
      start(g) {
        f = g; cancelAnimationFrame(id); id = paint(step); if (!own) return; even = at = tick(); seen = 0; if (el) return flip();
        el = document.createElement('i'); el.style.cssText = 'position:fixed;left:-60px;top:0;width:10px;height:4px;visibility:hidden;pointer-events:none'; document.body.appendChild(el);
        new ResizeObserver(() => { was = w; if (!f) return; lame = false; seen = 0; turn(); at = tick(); f(beatOf(at)); }).observe(el);
        // It must never stand still. Where pictures do come and this does not, the other clock takes over until it does; a pause in which no picture comes at all (the program is busy with the next page) says nothing about it
        setInterval(() => { if (!f || hidden() || tick() - at < 400) return; if (seen > 11 && !lame) { lame = true; times++; } was = w; flip(); }, 200);
      },
      stop() { cancelAnimationFrame(id); id = 0; f = null; }, slow: () => lame, info: () => (own && !lame ? 'ro' : 'raf') + ' lame ' + ((lame ? 4 : 0) + Math.min(3, times))
    };
  })();
  let jobAt = 0, speed = 1; 
  function loop(ms) {
    const real = Math.max(0, (ms - last) / 1000), dt = Math.min(real, 1 / 20); last = ms; if (!S.active) return;
    S.dt = dt; S.time += dt; const k = 1 - Math.exp(-dt * 5); S.px += (tx - S.px) * k; S.py += (ty - S.py) * k;
    if (hold > 0) hold -= dt; else S.t += dt * (rush || speed);
    S.settled = S.t >= S.dur; S.p = S.dur ? clamp(S.t / S.dur) : 1; if (!S.settled) movedAt = ms;
    if (pending && S.settled) begin(pending, S.scene, false);
    draw(); stat.n++; if (real > stat.worst) stat.worst = real; if (!S.still) governor(real);
    if (JOBS.length && S.settled && !pending && !target && !S.down && tick() - touched > 1200 && tick() - jobAt > 140) { GL.next(1); warmBit(); fWait = 8; jobAt = tick(); }
    else if (level > least && !JOBS.length && S.settled && !pending && !target && !S.down && tick() - touched > 1500 && tick() - upAt > 3200) sharper();
  }
  const run = () => { last = upAt = tick(); fWait = 30; fN = fT = fP = 0; clock.start(loop); };
  const stop = () => clock.stop();
  /** the show arrives at scene k with nothing before it: the opening plays, or the page stands there finished. The still picture goes when the live one is behind it. */
  function play(k) {
    const intro = k === 1; S.active = true; S.time = intro ? 100 - introDur : 100; begin(k, 0, intro); hold = intro ? .2 : 0; draw(); run();
    if (BOOT && !failed) BOOT.uncover(intro ? 160 : 240);
  }

  /* ---------- PowerPoint for Windows: one page for the whole show ---------- */
  let seen = 0;
  function look() {                                     // which slide is on the screen now?
    if (window.innerWidth !== wide) measure();
    const n = BOOT.slide(); if (!n) return 0; seen = n;
    if (ready && S.active) { if (n !== goal()) travel(n); } else if (!ready && BOOT.covered() >= 0) BOOT.cover(n === 1 ? 0 : n, 0);
    return n;
  }
  let played = false;
  const showOne = () => { const n = look() || seen || 1; if (!ready || S.active) return; if (played) { S.active = true; if (n !== goal()) travel(n); run(); } else { played = true; play(n); } };
  if (MODE === 'one') {
    BOOT.alive = true; window.addEventListener('pptshow', showOne); window.addEventListener('ppthide', () => { S.active = false; S.down = false; stop(); });
    window.addEventListener('resize', look); if (window.visualViewport) window.visualViewport.addEventListener('resize', look); setInterval(look, 200);
  } else window.addEventListener('resize', () => { if (!K || !small) measure(!!K); });

  /* ---------- PowerPoint for Mac: boot.js says when this page is in the show ----------
   * Every time it comes up it takes over the picture of the slide before and plays the way from there; slide 1 plays the opening. */
  if (K) { let start = 0, rest = 0; BOOT.alive = true;
    BOOT.on = (what, ms) => {
      clearTimeout(start); clearTimeout(rest);
      if (what === 'hide') { S.active = false; S.down = false; stop(); rest = nap(shrink, 5000); return; } // (giving back so much room holds up the whole graphics card for a moment: not while the next slide moves. Some seconds later the system puts the page to rest)
      if (!ready) return; S.still = false; if (small) measure();
      const late = what === 'late', intro = K === 1 && !late; S.active = true; S.px = S.py = tx = ty = 0; putBack(JSON.parse(user0)); // (the clock of the deck starts anew with every visit: what was noted on the old one would lie in the future)
      S.time = intro ? 100 - introDur : 100; begin(K, late || intro ? 0 : K - 1, intro); hold = intro ? .2 : .03; draw(); if (failed) return;
      const off = () => { run(); BOOT.uncover(late ? 260 : intro ? 160 : 90); }; if (ms) start = nap(off, ms + 20); else off();
    };
  }

  /* ---------- input ---------- */
  const toStage = e => { const w = window.innerWidth, h = window.innerHeight; S.x = (e.clientX - (pinned ? 0 : (w - W * S.scale) / 2)) / S.scale; S.y = (e.clientY - (pinned ? 0 : (h - H * S.scale) / 2)) / S.scale; tx = clamp(S.x / W * 2 - 1, -1, 1); ty = clamp(S.y / H * 2 - 1, -1, 1); touched = tick(); };
  window.addEventListener('pointermove', toStage, { passive: true });
  window.addEventListener('pointerdown', e => { toStage(e); S.down = true; }, { passive: true });
  window.addEventListener('pointerup', () => { S.down = false; }, { passive: true });
  window.addEventListener('pointercancel', () => { S.down = false; }, { passive: true });
  if (MODE === 'web') {                                  // the web version turns the pages itself
    window.addEventListener('keydown', e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
      const k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown' || (k === ' ' && e.target.tagName !== 'BUTTON')) go(goal() + 1);
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') go(goal() - 1);
      else if (k === 'Home') go(1); else if (k === 'End') go(o.total);
      else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
      else if (k === 'r' || k === 'R') { S.scene === 1 ? begin(1, 0, true) : begin(S.scene, S.scene - 1, false); }
      else return;
      e.preventDefault();
    });
    let wheelAt = 0;
    window.addEventListener('wheel', e => { if (e.ctrlKey || e.defaultPrevented) return; const n = Date.now(); if (n - wheelAt < 900 || Math.abs(e.deltaY) < 8) return; wheelAt = n; go(goal() + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
    let x0 = 0, y0 = 0;
    window.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy)) go(goal() + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- for the build and the checks ---------- */
  const frames = n => new Promise(r => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  let readyDone; const readyP = new Promise(r => { readyDone = r; });
  /** Draw one moment at once, without a picture on the screen: for the list of what is needed when (build) */
  const at = q => { stop(); S.active = !!q.live; S.still = !q.live; pending = 0; setState(q.scene, q.from || 0, q.t ?? 1e3, q.intro); S.dt = q.live ? 1 / 60 : 0; if (o.reset && !q.live) o.reset(S); draw(); return failed; };
  /** Draw one moment and hold it. q: { scene, from = 0, t = settled, intro = false, time = 100, user, px, py } */
  async function seek(q) {
    await readyP; stop(); S.active = false; S.still = true; pending = 0; rush = 0; hold = 0; putBack(JSON.parse(user0));
    if (q.user) Object.assign(S.user, q.user);
    S.px = tx = q.px || 0; S.py = ty = q.py || 0;
    const T = q.t ?? 1e3, base = q.time ?? 100;
    setState(q.scene, q.from || 0, 0, q.intro);
    S.time = base; S.dt = 0; if (o.reset) o.reset(S);
    if (o.stepped && T < 60) { S.skip = true; const h = 1 / 60; for (let t = 0; t < T - h; t += h) { S.t = t; S.dt = h; S.time = base + t; S.settled = S.t >= S.dur; S.p = S.dur ? clamp(S.t / S.dur) : 1; draw(); } S.skip = false; }
    S.t = T; S.dt = 1 / 60; S.time = base + (T < 60 ? T : 0); S.settled = S.t >= S.dur; S.p = S.dur ? clamp(S.t / S.dur) : 1;
    draw(); await frames(1); draw(); await frames(2);
    return info();
  }
  const info = () => ({ slug: o.slug, mode: MODE, page: K, scene: S.scene, from: S.from, t: +S.t.toFixed(3), dur: S.dur, intro: S.intro, settled: S.settled, active: S.active, time: +S.time.toFixed(2), res: S.res, host: S.host, failed, ready, left: JOBS.length, linked: GL.hit, extra: GL.miss, others: GL.others ? [GL.made, GL.dots, GL.open, GL.error] : 0, beat: +beat.toFixed(4) });
  /** for the check: the page on the screen after other pages were drawn behind it, or after its targets were made small and large again */
  const upset = what => { if (what === 'size') { shrink(); measure(); draw(); } else behind(() => { for (const k of what) poses(k).forEach(pose); }); draw(); };
  const sharp = r => { S.res = r; if (o.resize) o.resize(S); draw(); };
  window.__stage = { S, stat, total: o.total, introDur, durOf, ready: readyP, seek, at, info, go, draw, upset, sharp, hurry: x => { speed = x; }, warmBehind, soften: softer, jobs: JOBS, resume() { S.still = false; S.active = true; run(); }, tick: clock.info };

  (async () => {
    measure(); if (root && QA) root.style.visibility = 'hidden';
    try { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); } catch { }
    // the timers of a hidden page go off once a second and its pictures never come: a deck that rests between two steps of its start does not wait for them
    const own = [window.setTimeout, window.requestAnimationFrame];
    if (K) { window.setTimeout = (f, ms, ...a) => typeof f !== 'function' ? nap(f, ms, ...a) : hidden() && !(ms > 40) ? (soon(() => quiet(() => f(...a))), 0) : nap(() => quiet(() => f(...a)), ms); window.requestAnimationFrame = f => hidden() ? (soon(() => quiet(() => f(tick()))), 0) : paint(f); }
    const i0 = tick(); try { if (o.init) await o.init(S); } catch (e) { fail(e); } stat.built = tick(); stat.init = stat.built - i0; piece = tick();
    if (K) [window.setTimeout, window.requestAnimationFrame] = own; if (BOOT) BOOT.progress(.45);
    measure(); if (!QA && !failed) await warmUp();
    stat.ready = tick(); ready = true; if (root) root.style.visibility = ''; readyDone(true);
    const first = clamp(parseInt((location.hash || '').slice(1), 10) || 1, 1, o.total);
    if (QA) { setState(first, 0, first === 1 ? 0 : 1e3, first === 1); draw(); return; }
    if (MODE === 'web') play(first); else if (MODE === 'one') { if (BOOT.shown || !window.__ihWv) showOne(); } else { BOOT.ready(); (K > 1 ? better() : Promise.resolve()).then(others).catch(e => console.error(e)); }
  })();
  return S;
}
