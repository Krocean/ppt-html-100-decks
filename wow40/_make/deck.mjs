#!/usr/bin/env node
/* deck.mjs : build, photograph, check and pack one deck.
 *
 *   node deck.mjs new   <deck dir>                 empty deck with the current stage.js
 *   node deck.mjs build <deck dir>                 fonts + bundle -> index.html (web), .build/one.html (Windows) and .build/b1..bN.html (Mac)
 *   node deck.mjs shot  <deck dir> "<moments>" out.jpg [--cols 3] [--w 1280] [--cell 640] [--res 1]
 *        moments, separated by ";" :  intro@0,0.4,1,2,3   settled: 3   transition: 2>3@0,0.3,0.6  or in percent 2>3@0%,25%,50%
 *        user state: 4{"k":1}      pointer: 4{"px":0.5,"py":-0.3}     one moment only and no --cols: a full-size picture
 *   node deck.mjs touch <deck dir> "<actions>" out.jpg [--cols 3]      the living page, touched by a real mouse; prints S.user after every picture
 *        pages separated by "|":  "3: drag 250,440 400,440; click #keys button:nth-child(3); shot; click 900,300 | 5: move 640,300; wait 800"
 *        actions: move x,y   drag x,y x,y [x,y ...]   click x,y or a css selector   key ArrowUp   wait ms   shot   (coordinates in the 1280x720 picture)
 *   node deck.mjs film  <deck dir>                 .build/film/: opening.jpg, scenes.jpg, t1-2.jpg ... (all page turns)
 *   node deck.mjs check <deck dir>                 seams, errors, text (size, overflow, overlap, contrast), cost per frame
 *   node deck.mjs pack  <deck dir>                 previews, ONE <file>.pptm for Windows and Mac, then plays the packed file in two simulated slide shows
 *   node deck.mjs clip  <deck dir> out.mp4 [--what intro|all] [--fps 24] [--w 960]
 */
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import os from 'node:os';
import crypto from 'node:crypto'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { execFileSync, spawnSync } from 'node:child_process';
const HERE = path.dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url);
const SKILL = process.env.PPHTML || path.join(HERE, '..', '..', '..', 'PPHTML-BD');
const [cmd, dirArg, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf('--' + n); return i < 0 ? d : rest[i + 1]; };
const args = rest.filter((a, i) => !a.startsWith('--') && !(rest[i - 1] || '').startsWith('--'));
const die = m => { console.error(m); process.exit(1); };
if (!cmd || !dirArg) die(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0]);
const DIR = path.resolve(dirArg), SRC = path.join(DIR, 'src'), OUT = path.join(DIR, '.build');
const cfg = () => JSON.parse(fs.readFileSync(path.join(DIR, 'deck.json'), 'utf8'));
const STEP = 8; // the area of slide n is (n - 1) * STEP pixels (of 1280) taller than the slide: so the one page of the Windows show reads which slide is on
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ---------- one of N browser slots at a time, so that many decks can be made side by side ---------- */
const SLOTS = path.join(HERE, 'slots'), NSLOT = +(process.env.WOW_SLOTS || 5), held = new Set(); let nth = 0;
const QUEUE = path.join(HERE, 'queue'), alive = pid => fs.existsSync('/proc/' + pid);
/** seconds a job is likely to take: short ones may pass long ones, but nobody waits for ever (the place in the line is the time of arrival plus three times this) */
const weight = () => { const a = String(args[0] || ''); return cmd === 'shot' ? 5 + 1.2 * (a.replace(/\{[^}]*\}/g, '').match(/[;,]/g) || []).length : cmd === 'touch' ? 10 + 6 * a.split('|').length : cmd === 'film' ? (opt('only') ? 15 : 60) : ({ check: 70, pack: 110, clip: 150 }[cmd] || 10); };
async function takeSlot() {
  fs.mkdirSync(SLOTS, { recursive: true }); fs.mkdirSync(QUEUE, { recursive: true });
  const me = `${String(Math.round(Date.now() + weight() * 3000)).padStart(14, '0')}-${process.pid}-${++nth}`, ticket = path.join(QUEUE, me); fs.writeFileSync(ticket, ''); held.add(ticket);
  for (let k = 0; ; k++) {
    const line = fs.readdirSync(QUEUE).sort().filter(f => { if (alive(f.split('-')[1])) return true; try { fs.unlinkSync(path.join(QUEUE, f)); } catch { } return false; }), rank = line.indexOf(me); let free = 0;
    for (let i = 0; i < NSLOT; i++) {
      const f = path.join(SLOTS, 's' + i); let t = null; try { t = fs.readFileSync(f, 'utf8'); } catch { }
      if (t !== null) { if (+t && !alive(+t)) { try { fs.unlinkSync(f); } catch { } } else continue; }
      if (rank < ++free) try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); held.add(f); freeSlot(ticket); return f; } catch { }
    }
    if (k === 0) console.error(`(waiting for a free browser slot, ${rank} before me)`);
    await new Promise(r => setTimeout(r, 300 + Math.random() * 300));
  }
}
const freeSlot = f => { if (held.delete(f)) try { fs.unlinkSync(f); } catch { } }, freeAll = () => [...held].forEach(freeSlot);
process.on('exit', freeAll); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { freeAll(); process.exit(130); });

/** The part of the letter size that lies above the base line, the way Chromium reckons "top", "middle" and "bottom" of a line of canvas text: from the typographic numbers in the font (table OS/2 of a woff2 file). stage.js needs it in WebKit, which reckons otherwise. */
function above(base64) {
  const b = Buffer.from(base64, 'base64'); if (b.toString('latin1', 0, 4) !== 'wOF2') return null;
  let p = 48, at = 0, os2 = -1; const num = () => { let r = 0, c; do { c = b[p++]; r = r * 128 + (c & 127); } while (c & 128); return r; };
  for (let i = b.readUInt16BE(12); i > 0; i--) { const f = b[p++], k = f & 63; if (k === 63) p += 4; let n = num(); if (k === 10 || k === 11 ? f >> 6 !== 3 : f >> 6 !== 0) n = num(); if (k === 6) os2 = at; at += n; }
  const d = os2 < 0 ? null : zlib.brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20))), up = d ? d.readInt16BE(os2 + 68) : 0, down = d ? -d.readInt16BE(os2 + 70) : 0;
  return up > 0 && down >= 0 ? +(up / (up + down)).toFixed(4) : null;
}

/* ---------- build ---------- */
async function build(quiet) {
  const c = cfg(), esbuild = (await import('esbuild')).default;
  const n = c.pages.length; if (n < 2 || n > 10) die('deck.json "pages": 2 to 10 pages');
  const f = spawnSync('python3', [path.join(HERE, 'fonts.py'), 'css', DIR], { encoding: 'utf8' });
  if (f.status) die(f.stdout + f.stderr); if (!quiet) console.log(f.stdout.trim());
  const r = await esbuild.build({
    entryPoints: [path.join(SRC, 'main.js')], bundle: true, write: false, minify: true, format: 'iife', target: ['chrome112', 'safari16.4'], legalComments: 'none', logLevel: 'warning',
    nodePaths: [path.join(HERE, 'node_modules')], charset: 'utf8', define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.glsl': 'text', '.vert': 'text', '.frag': 'text', '.wgsl': 'text', '.txt': 'text', '.svg': 'text', '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.avif': 'dataurl', '.bin': 'binary', '.hdr': 'binary', '.exr': 'binary', '.woff2': 'dataurl', '.mp3': 'dataurl', '.wav': 'dataurl' },
    plugins: [{ name: 'one-draw', setup(b) { b.onLoad({ filter: /[\\/]stage\.js$/ }, a => ({ loader: 'js', contents: fs.readFileSync(a.path, 'utf8').replace('draw(); await frames(1); draw(); await frames(2);', 'draw(); if (o.stepped || o.twice) { await frames(1); draw(); } await frames(2);') })); } }] // a photograph needs one picture, not two
  });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  const read = p => fs.existsSync(path.join(SRC, p)) ? fs.readFileSync(path.join(SRC, p), 'utf8') : '';
  const css = read('_fonts.css') + '\n' + read('style.css');
  /** the fonts of the deck as plain data. PowerPoint for Mac shows its pages under a policy that refuses a font behind an address, also one inside the page: there boot.js makes the fonts out of their bytes */
  const faces = [...read('_fonts.css').matchAll(/@font-face\s*\{([^}]*)\}/g)].map(m => { const g = k => ((m[1].match(new RegExp('(?:^|;)\\s*' + k + '\\s*:\\s*([^;]+)')) || [])[1] || '').trim(), u = g('unicode-range'), t = g('font-stretch');
    return { f: g('font-family').replace(/^["']|["']$/g, ''), d: (m[1].match(/base64,([A-Za-z0-9+/=]+)/) || die('a font without its data in _fonts.css'))[1], o: { weight: g('font-weight') || '400', style: g('font-style') || 'normal', display: 'block', ...(t ? { stretch: t } : {}), ...(u ? { unicodeRange: u } : {}) } }; });
  if (faces.length !== (read('_fonts.css').match(/@font-face/g) || []).length) die('_fonts.css: a rule could not be read');
  const lines = Object.fromEntries(faces.map(x => [x.f, above(x.d)]).filter(x => x[1]));
  const body = (read('index.html').match(/<body[^>]*>([\s\S]*)<\/body>/i) || [0, read('index.html')])[1].replace(/<script[^>]*src=[^>]*><\/script>/gi, '');
  const boot = (await esbuild.transform(fs.readFileSync(path.join(HERE, 'kit', 'boot.js'), 'utf8'), { minify: true, target: ['chrome112', 'safari16.4'], charset: 'utf8' })).code.trim();
  fs.mkdirSync(OUT, { recursive: true }); const hash = crypto.createHash('sha1').update(js + css + body).digest('hex').slice(0, 16);
  let pre = null; try { pre = JSON.parse(fs.readFileSync(path.join(OUT, 'pre.json'), 'utf8')); if (pre.hash !== hash) pre = null; } catch { }
  const safe = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' '), bg = c.background || '#000', b64 = f => fs.readFileSync(f).toString('base64');
  /** the stills of the slides, as they are known so far, 0 = the first moment of the opening. d: which folder of sizes */
  const stills = l => { const o = {}; for (const [k, d] of l) { const f = path.join(OUT, d, `${k}.jpg`); if (k >= 0 && k <= n && fs.existsSync(f)) o[k] = 'data:image/jpeg;base64,' + b64(f); } return o; };
  /** mode: web (index.html), one (Windows: one page for the whole show), block (Mac: the page of slide k) */
  const page = (mode, k = 0) => {
    const w = { mode, page: k, total: n, step: STEP, bg, ...(mode === 'block' && k > 1 && pre ? { wait: Math.max(400, Math.round((k === 2 ? pre.durs.intro - .5 : pre.durs[`${k - 2}>${k - 1}`] - .1) * 1000)) } : {}) }, S = stills(mode === 'block' ? [[k - 1, 'mid'], [k, 'mid']] : Array.from({ length: n + 1 }, (_, i) => [i, i ? 'small' : 'posters']));
    const p = pre && (mode === 'block' ? slim(pre, k, n) : { ...pre, ways: undefined, idle: undefined, each: undefined, full: undefined, sh: pre.sh.slice(0, pre.full ? pre.full[1] : 1e9), pr: pre.pr.slice(0, pre.full ? pre.full[0] : 1e9).map(x => x.slice(0, 4)), use: Object.fromEntries(Object.entries(pre.use).filter(([x]) => !/^init\d/.test(x))) }), app = `${p ? `window.__pre=${safe({ ...p, hash: undefined, ms: undefined, durs: undefined })};` : ''}window.__app=function(){${js}\n}`;
    return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(k ? c.pages[k - 1].title : c.title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(c.summary || c.title)}">
<style>html,body{margin:0;height:100%;overflow:hidden;background:${bg};-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}img,canvas,svg{-webkit-user-drag:none}#stage{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;word-break:keep-all;touch-action:none}</style>
<style>${mode === 'block' ? read('style.css') : css}</style></head><body>${body}
<script>window.__wow=${safe(w)};window.__stills=${safe(S)};window.__lines=${safe(lines)};${mode === 'block' ? `window.__fonts=${safe(faces)};` : ''}addEventListener('dragstart',e=>e.preventDefault())</script><script>${boot}</script>${process.env.WOW_LOG && k ? `<script>${fs.readFileSync(path.join(HERE, 'kit', 'log.js'), 'utf8')}</script>` : ''}<script>__boot.start()</script>
${mode === 'block' ? `<i id="__z" hidden style="display:none!important">${zlib.gzipSync(app, { level: 9 }).toString('base64')}</i>` : `<script>${app}</script>`}<script>__boot.whole=1;__boot.came&&__boot.came()</script></body></html>
`; };
  for (const x of fs.readdirSync(OUT)) if (/^[pb]\d+\.html$/.test(x)) fs.unlinkSync(path.join(OUT, x));
  fs.writeFileSync(path.join(DIR, 'index.html'), page('web')); fs.writeFileSync(path.join(OUT, 'one.html'), page('one'));
  for (let k = 1; k <= n; k++) fs.writeFileSync(path.join(OUT, `b${k}.html`), page('block', k));
  const mb = f => (fs.statSync(f).size / 1048576).toFixed(2) + ' MB';
  if (!quiet) console.log(`built: ${n} pages, script ${(js.length / 1024).toFixed(0)} KB, web page ${mb(path.join(DIR, 'index.html'))}, Windows page ${mb(path.join(OUT, 'one.html'))}, Mac pages up to ${Math.max(...Array.from({ length: n }, (_, k) => fs.statSync(path.join(OUT, `b${k + 1}.html`)).size / 1048576)).toFixed(2)} MB${pre ? `, ${pre.pr.length} shader programs known ahead` : ''}`);
  const ext = [...(js + css + body).matchAll(/(?:src|href)=["']https?:[^"']{0,80}|url\(["']?https?:[^)]{0,80}|(?:fetch|import)\(["'`]https?:[^)]{0,80}/g)].map(m => m[0]);
  if (ext.length) console.log('EXTERNAL ADDRESSES (not allowed):', ext.slice(0, 5)); return hash;
}

/* ---------- browser ---------- */
const pw = () => { for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright', '/usr/lib/node_modules/playwright', '/usr/local/lib/node_modules/playwright']) try { return require(p); } catch { } const g = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(); return require(path.join(g, 'playwright')); };
async function browser(w = 1280, h = 720, dpr = 1) {
  const slot = await takeSlot(), T0 = Date.now();
  const srv = await pw().chromium.launchServer({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', '--max-active-webgl-contexts=64'] });
  const b = await pw().chromium.connect(srv.wsEndpoint()); b.__srv = srv;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  const page = await ctx.newPage(); page.setDefaultTimeout(240000);
  const errs = [], fatal = []; page.on('pageerror', e => { fatal.push(Date.now()); errs.push('error: ' + String(e.stack || e).slice(0, 500)); }); page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /webgl|shader|THREE/i.test(m.text()))) errs.push(m.type() + ': ' + m.text().slice(0, 500)); });
  return { b, srv, ctx, page, errs, fatal, async close() { try { const { all } = gpuCpu(srv.process().pid); fs.appendFileSync(path.join(HERE, 'jobs.log'), JSON.stringify({ at: new Date().toISOString().slice(0, 19), deck: path.basename(DIR), cmd, cpu: +all.toFixed(1), wall: +((Date.now() - T0) / 1000).toFixed(1), what: String(args[0] || '').slice(0, 160) }) + '\n'); } catch { } await b.close(); await srv.close(); freeSlot(slot); } };
}
/** the start of the page: an error in it leaves `ready` waiting for ever, so stop then instead of holding a browser slot */
async function started(B) {
  await B.page.waitForFunction(() => window.__stage, null, { timeout: 120000 }).catch(() => die('the page made no stage: ' + B.errs.join('\n')));
  let ok = false, bad = null; const R = B.page.evaluate(() => window.__stage.ready).then(() => { ok = true; }, e => { bad = e; }), t0 = Date.now();
  while (!ok) { await Promise.race([R, new Promise(r => setTimeout(r, 1000))]); if (ok) break; const n = Date.now(); if (bad || (B.fatal.length && n - B.fatal[0] > 8000) || n - t0 > 240000) { const e = [bad, ...B.errs.filter(x => !/GPU stall/.test(x)).slice(0, 4)].filter(Boolean).map(String); await B.close().catch(() => 0); die('the page did not start:\n' + (e.join('\n') || 'no answer for 240 s')); } }
}
async function openWeb(B, res = 1) {
  { const t = f => fs.statSync(f).mtimeMs, src = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? src(path.join(d, e.name)) : e.name === '_fonts.css' ? [] : [path.join(d, e.name)]), out = path.join(DIR, 'index.html');
    if (!fs.existsSync(out) || Math.max(t(path.join(DIR, 'deck.json')), ...src(SRC).map(t)) > t(out)) { console.error('(the source is newer than index.html: building first)'); await build(true); } }
  await B.page.goto('file://' + path.join(DIR, 'index.html') + `?qa=1&res=${res}`);
  await started(B);
  const inf = await B.page.evaluate(() => ({ ...window.__stage.info(), total: window.__stage.total, introDur: window.__stage.introDur }));
  if (inf.failed) die('init failed: ' + inf.failed); return inf;
}
// ---------- what every page needs from the graphics card, played once in a tiny size ----------
/* record.js : runs in the page of a deck during the build. Plays every moment of the deck once in a tiny size and writes
   down which shader programs, textures and vertex arrays each page and page turn needs. The result is window.__pre. */
const RECORD = () => {
  const R = window.__rec = { gl: null, key: 'init', use: {}, sample: null, sh: [], pr: [], ext: [], canvas: '', type: '', attrs: null };
  const get = HTMLCanvasElement.prototype.getContext, ids = new WeakMap(); let n = 0; const id = o => { let i = ids.get(o); if (!i) ids.set(o, i = ++n); return i; };
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    const gl = get.call(this, type, attrs); if (!gl || R.gl || !/webgl/.test(type) || !this.isConnected) return gl;
    R.gl = gl; R.type = type; R.canvas = this.id ? '#' + this.id : 'canvas'; if (attrs) { R.attrs = {}; for (const k in attrs) if (/^(boolean|string)$/.test(typeof attrs[k])) R.attrs[k] = attrs[k]; }
    const P = Object.getPrototypeOf(gl), W = (name, f) => { const o = P[name]; if (o) gl[name] = function (...a) { return f(o, a); }; };
    const SH = new WeakMap(), PR = new WeakMap(); let cur = null, unit = 0, vao = null; const units = [];
    W('getExtension', (o, a) => { const e = o.apply(gl, a); if (e && !R.ext.includes(a[0])) R.ext.push(a[0]); return e; });
    W('createShader', (o, a) => { const s = o.apply(gl, a); SH.set(s, { t: a[0], src: '' }); return s; });
    W('shaderSource', (o, a) => { SH.get(a[0]).src = a[1]; o.apply(gl, a); });
    W('createProgram', (o, a) => { const p = o.apply(gl, a); PR.set(p, { sh: [], at: [], tf: null, i: -1 }); return p; });
    W('attachShader', (o, a) => { PR.get(a[0]).sh.push(SH.get(a[1])); o.apply(gl, a); });
    W('bindAttribLocation', (o, a) => { PR.get(a[0]).at.push([a[2], a[1]]); o.apply(gl, a); });
    W('transformFeedbackVaryings', (o, a) => { PR.get(a[0]).tf = [a[1], a[2]]; o.apply(gl, a); });
    W('linkProgram', (o, a) => { const p = PR.get(a[0]); p.i = R.pr.push({ v: p.sh.find(s => s.t === gl.VERTEX_SHADER).src, f: p.sh.find(s => s.t === gl.FRAGMENT_SHADER).src, at: p.at.slice(), tf: p.tf }) - 1; note('p' + p.i); o.apply(gl, a); });
    W('useProgram', (o, a) => { cur = a[0]; o.apply(gl, a); });
    W('activeTexture', (o, a) => { unit = a[0]; o.apply(gl, a); });
    W('bindTexture', (o, a) => { units[unit - gl.TEXTURE0 | 0] = a[1]; o.apply(gl, a); });
    W('bindVertexArray', (o, a) => { vao = a[0]; o.apply(gl, a); });
    /* The graphics card makes its code for a program together with the layout of the vertices, the blending and the formats of the picture it is drawn into. So every program is noted with the states it is drawn in:
     * [0 points 1 lines 4 triangles, [[place, size, type, normalized, step, per instance, whole numbers] ...], blending, writes, target]. stage.js draws a dot in the same state ahead of time (the programs of the pages to come). */
    const of = (m, o, make) => { let x = m.get(o); if (!x) m.set(o, x = make()); return x; }, VA = new WeakMap(), FB = new WeakMap(), FM = new WeakMap(), vao0 = {}, cap = {}, bl = { e: [gl.FUNC_ADD, gl.FUNC_ADD], f: [1, 0, 1, 0], m: 15, d: 1 }; let fb = null, rfb = null, rb = null;
    const here = () => vao ? of(VA, vao, () => ({})) : vao0, attr = (i, o) => { const v = here(); v[i] = { size: 4, type: gl.FLOAT, norm: 0, step: 0, div: 0, int: 0, on: 0, ...v[i], ...o }; }, tex = x => { const t = units[unit - gl.TEXTURE0 | 0]; if (t) FM.set(t, x); };
    const N = (name, f) => W(name, (o, a) => { f(...a); return o.apply(gl, a); });
    N('vertexAttribPointer', (i, size, type, norm, step) => attr(i, { size, type, norm: norm ? 1 : 0, step, int: 0 })); N('vertexAttribIPointer', (i, size, type, step) => attr(i, { size, type, norm: 0, step, int: 1 }));
    N('enableVertexAttribArray', i => attr(i, { on: 1 })); N('disableVertexAttribArray', i => attr(i, { on: 0 })); N('vertexAttribDivisor', (i, div) => attr(i, { div }));
    N('enable', c => { cap[c] = 1; }); N('disable', c => { cap[c] = 0; }); N('colorMask', (r, g, b, a) => { bl.m = r | g << 1 | b << 2 | a << 3; }); N('depthMask', d => { bl.d = d ? 1 : 0; });
    N('blendFunc', (s, d) => { bl.f = [s, d, s, d]; }); N('blendFuncSeparate', (...a) => { bl.f = a.slice(0, 4); }); N('blendEquation', e => { bl.e = [e, e]; }); N('blendEquationSeparate', (r, a) => { bl.e = [r, a]; });
    N('texStorage2D', (t, l, f) => tex(['s', f])); N('texStorage3D', (t, l, f) => tex(['s', f])); N('texImage2D', (...a) => { if (!a[1]) tex(a.length > 6 ? ['i', a[2], a[6], a[7]] : ['i', a[2], a[3], a[4]]); }); N('texImage3D', (...a) => { if (!a[1]) tex(['i', a[2], a[7], a[8]]); });
    N('copyTexImage2D', (t, l, f) => { if (!l) tex(['i', f, f, gl.UNSIGNED_BYTE]); });
    N('bindRenderbuffer', (t, r) => { rb = r; }); N('renderbufferStorage', (t, f) => FM.set(rb, ['r', f, 0])); N('renderbufferStorageMultisample', (t, n, f) => FM.set(rb, ['r', f, n]));
    N('bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) fb = f; if (t !== gl.DRAW_FRAMEBUFFER) rfb = f; });
    const put = (t, point, x) => { const f = t === gl.READ_FRAMEBUFFER ? rfb : fb; if (f) { const z = of(FB, f, () => ({ a: {}, b: 0 })); if (x) z.a[point] = x; else delete z.a[point]; } };
    N('framebufferTexture2D', (t, p, k, x) => put(t, p, x)); N('framebufferTextureLayer', (t, p, x) => put(t, p, x)); N('framebufferRenderbuffer', (t, p, k, x) => put(t, p, x)); N('drawBuffers', l => { if (fb) of(FB, fb, () => ({ a: {}, b: 0 })).b = [...l]; });
    const target = () => { const z = fb && FB.get(fb); return z ? [Object.keys(z.a).sort((a, b) => a - b).map(p => [+p, ...(FM.get(z.a[p]) || ['?'])]), z.b] : 0; };
    /** the places of the vertices a program really reads, and its samplers that are no plain pictures (they need a unit of their own) */
    const facts = p => { const n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES), loc = [], sam = [], T = { [gl.SAMPLER_CUBE]: 1, [gl.SAMPLER_2D_SHADOW]: 2, [gl.SAMPLER_3D]: 3, [gl.SAMPLER_2D_ARRAY]: 4, [gl.SAMPLER_2D_ARRAY_SHADOW]: 5, [gl.SAMPLER_CUBE_SHADOW]: 6, [gl.INT_SAMPLER_2D]: 7, [gl.UNSIGNED_INT_SAMPLER_2D]: 8, [gl.INT_SAMPLER_2D_ARRAY]: 9, [gl.UNSIGNED_INT_SAMPLER_2D_ARRAY]: 10, [gl.INT_SAMPLER_3D]: 11, [gl.UNSIGNED_INT_SAMPLER_3D]: 12 };
      for (let i = 0; i < n; i++) { const a = gl.getActiveAttrib(p, i), at = gl.getAttribLocation(p, a.name), w = { [gl.FLOAT_MAT2]: 2, [gl.FLOAT_MAT3]: 3, [gl.FLOAT_MAT4]: 4 }[a.type] || 1; if (at >= 0) for (let k = 0; k < w; k++) loc.push(at + k); }
      for (let i = 0, m = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < m; i++) { const u = gl.getActiveUniform(p, i); if (T[u.type]) sam.push([u.name, T[u.type], u.size]); } return { loc: loc.sort((a, b) => a - b), sam }; };
    const state = mode => { const i = PR.get(cur); if (!i || i.i < 0) return; const e = R.pr[i.i]; if (!e.st) { e.st = new Set(); Object.assign(e, facts(cur)); } const v = here(), on = []; for (const l of e.loc) { const x = v[l]; if (x && x.on) on.push([l, x.size, x.type, x.norm, x.step, x.div, x.int]); }
      e.st.add(JSON.stringify([mode < 1 ? 0 : mode < 4 ? 1 : 4, on, cap[gl.BLEND] ? [...bl.e, ...bl.f] : 0, bl.m | (cap[gl.SAMPLE_ALPHA_TO_COVERAGE] ? 16 : 0) | (cap[gl.DEPTH_TEST] ? 32 : 0) | (bl.d ? 64 : 0) | (cap[gl.RASTERIZER_DISCARD] ? 128 : 0), target()])); };
    const note = x => { (R.use[R.key] = R.use[R.key] || new Set()).add(x); if (R.sample) R.sample.add(x); };
    for (const d of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) W(d, (o, a) => { if (cur && PR.get(cur)) { note('p' + PR.get(cur).i); if (d === 'drawArrays' ? a[2] > 0 : d === 'drawElements' ? a[1] > 0 : d === 'drawArraysInstanced' ? a[2] > 0 && a[3] > 0 : d === 'drawElementsInstanced' ? a[1] > 0 && a[4] > 0 : a[3] > 0) state(a[0]); } if (vao) note('v' + id(vao)); for (const t of units) if (t) note('t' + id(t)); o.apply(gl, a); });
    return gl;
  };
};
/** all moments of the deck, and what they need */
const PLAY = async () => {
  const st = window.__stage, R = window.__rec, S = st.S, N = st.total, at = {}, user = JSON.stringify(S.user), T0 = performance.now(); await st.ready;
  const back = () => { const u = JSON.parse(user); for (const k of Object.keys(S.user)) if (!(k in u)) delete S.user[k]; Object.assign(S.user, u); };
  const keys = [['intro', { scene: 1, intro: true }, st.introDur, 18], ['1']]; for (let n = 1; n < N; n++) keys.push([`${n}>${n + 1}`, { scene: n + 1, from: n }, st.durOf(n, n + 1), 11], [String(n + 1)]); for (let n = 1; n < N; n++) keys.push([`${n + 1}>${n}`, { scene: n, from: n + 1 }, st.durOf(n + 1, n), 7]);
  const known = new Set(R.use.init || []), first = new Set();
  for (const [key, q, dur, m] of keys) {
    R.key = key; const list = [];
    if (!q) { R.sample = null; const e = st.at({ scene: +key }); if (e) return { error: e }; continue; }
    for (let i = 0; i < m; i++) { const u = m > 1 ? .015 + .97 * i / (m - 1) : .5; R.sample = new Set(); const e = st.at({ ...q, t: u * dur }); if (e) return { error: e }; list.push([+u.toFixed(3), R.sample]); }
    R.sample = null; back();
    // the fewest moments that touch everything this page turn touches (for the way back: what the way there did not touch)
    const need = new Set(list.flatMap(([, s]) => [...s])); for (const x of need) if (/^t/.test(x) && first.has(x)) { /* seen before: uploaded already */ } if (/^(\d+)>(\d+)$/.test(key) && +RegExp.$1 > +RegExp.$2) for (const x of first) need.delete(x);
    const pick = []; while (need.size) { const [u, s] = list.map(([u, s]) => [u, s, [...s].filter(x => need.has(x)).length - Math.abs(u - .5) * .01]).sort((a, b) => b[2] - a[2])[0]; pick.push(u); for (const x of s) need.delete(x); }
    at[key] = pick.sort((a, b) => a - b); list.forEach(([, s]) => s.forEach(x => first.add(x)));
    if (performance.now() - T0 > 420000) return { error: 'recording takes too long' };
    await new Promise(r => setTimeout(r, 0));
  }
  // what only a hand on the page brings out: programs alone matter here
  for (let n = 1; n <= N; n++) { R.key = String(n); st.at({ scene: n }); for (const [x, y, d] of [[640, 360, false], [380, 300, true], [900, 420, true], [700, 560, false]]) { S.x = x; S.y = y; S.px = x / 640 - 1; S.py = y / 360 - 1; S.down = d; S.time += .4; const e = st.at({ scene: n, live: true }); if (e) return { error: e }; } S.down = false; S.x = 640; S.y = 360; S.px = S.py = 0; back(); }
  // shader texts share most of their lines: one text, and every shader is a list of stretches of it
  const lines = [], pos = new Map(), parts = src => { const l = src.split('\n'), out = []; for (let i = 0; i < l.length;) { let best = 0, from = 0; for (const p of (pos.get(l[i]) || []).slice(-40)) { let k = 0; while (i + k < l.length && lines[p + k] === l[i + k]) k++; if (k > best) { best = k; from = p; } } if (best && (best > 2 || l[i].length < 3 || i + best === l.length)) { out.push(from, best); i += best; continue; } const p = lines.length; lines.push(l[i]); pos.has(l[i]) ? pos.get(l[i]).push(p) : pos.set(l[i], [p]); const e = out.length; if (e && out[e - 2] + out[e - 1] === p) out[e - 1]++; else out.push(p, 1); i++; } return out; };
  const seen = new Map(), sh = [], shader = (t, s) => { const k = t + s; if (!seen.has(k)) { seen.set(k, sh.length); sh.push([t, parts(s)]); } return seen.get(k); }, G = R.gl;
  const ways = [], wk = new Map(), way = x => { if (!wk.has(x)) { wk.set(x, ways.length); ways.push(JSON.parse(x)); } return wk.get(x); };
  const pr = R.pr.map(p => [shader(G.VERTEX_SHADER, p.v), shader(G.FRAGMENT_SHADER, p.f), p.at, p.tf || 0, [...(p.st || [])].map(way), p.sam && p.sam.length ? p.sam : 0]), use = {}; for (const k in R.use) use[k] = [...R.use[k]].filter(x => x[0] === 'p').map(x => +x.slice(1)).sort((a, b) => a - b);
  const durs = { intro: st.introDur }; for (let n = 1; n < N; n++) durs[`${n}>${n + 1}`] = st.durOf(n, n + 1);
  return { durs, canvas: R.canvas, type: R.type, attrs: R.attrs, ext: R.ext, text: lines.join('\n'), sh, pr, ways, use, at, ms: Math.round(performance.now() - T0) };
};
/** the text of shader i as it was */
const shaderText = (pre, lines = pre.text.split('\n')) => pre.sh.map(([, l]) => { const o = []; for (let i = 0; i < l.length; i += 2) for (let k = 0; k < l[i + 1]; k++) o.push(lines[l[i] + k]); return o.join('\n'); });
/** what the page of slide k on a Mac needs of all that: the programs of its own page turn, their texts, the moments to be drawn ahead. After them (from number `own` on) the programs of the other pages, in the order
 *  in which they come: while nothing moves, stage.js makes each of them once, and the system keeps their code for the pages that need them */
function slim(pre, k, n) {
  const need = k => pre.each ? [] : [k > 1 ? `${k - 1}>${k}` : 'intro', ...(k > 1 ? [String(k - 1)] : []), String(k)], init = k => pre.use['init' + k] || pre.use.init || [], way = k > 1 ? `${k - 1}>${k}` : 'intro', use = { init: init(k), ...(pre.each ? { [way]: init(k), [k]: init(k) } : {}) }, at = pre.at[way] ? { [way]: pre.at[way] } : {}; for (const x of need(k)) if (pre.use[x]) use[x] = pre.use[x];
  const uniq = l => [...new Set(l)], own = uniq(Object.values(use).flat()).sort((a, b) => a - b), turn = Array.from({ length: n }, (_, i) => (k + i) % n + 1).slice(0, -1).sort((a, b) => (a < k) - (b < k) || (a < k ? b - a : a - b));
  const P = uniq([...own, ...turn.flatMap(k => [...need(k).flatMap(x => pre.use[x] || []), ...init(k)]), ...pre.pr.keys()]), S = uniq(P.flatMap(i => pre.pr[i].slice(0, 2))), pi = new Map(P.map((x, i) => [x, i])), si = new Map(S.map((x, i) => [x, i]));
  const lines = pre.text.split('\n'), out = [], li = new Map();
  const sh = S.map(i => { const [t, l] = pre.sh[i], o = []; for (let j = 0; j < l.length; j += 2) for (let q = 0; q < l[j + 1]; q++) { const a = l[j] + q; if (!li.has(a)) { li.set(a, out.length); out.push(lines[a]); } const b = li.get(a), e = o.length; if (e && o[e - 2] + o[e - 1] === b) o[e - 1]++; else o.push(b, 1); } return [t, o]; });
  for (const x in use) use[x] = use[x].map(i => pi.get(i));
  return { ...pre, idle: undefined, each: undefined, full: undefined, text: out.join('\n'), sh, pr: P.map(i => [si.get(pre.pr[i][0]), si.get(pre.pr[i][1]), ...pre.pr[i].slice(2)]), own: own.length, use, at };
}
/** the page of one slide on a Mac plays only its own turn and scene, and a deck may build less there (S.page): each of them is opened once, plays that, and says which programs it really draws with, and in which states.
 *  A program that the page with everything never made comes to the list */
async function perPage(B, T, N) {
  const src = shaderText(T), name = (v, f, at, tf) => [v, f, JSON.stringify(at), JSON.stringify(tf || 0)].join('\0'), ids = new Map(); T.pr.forEach(([v, f, at, tf], i) => { const k = name(src[v], src[f], at, tf); ids.has(k) ? ids.get(k).push(i) : ids.set(k, [i]); });
  const sh = new Map(T.sh.map(([t], i) => [t + src[i], i])), wk = new Map(T.ways.map((w, i) => [JSON.stringify(w), i])), way = x => { if (!wk.has(x)) { wk.set(x, T.ways.length); T.ways.push(JSON.parse(x)); } return wk.get(x); };
  const text = T.text.split('\n'), pos = new Map(); text.forEach((l, i) => { if (!pos.has(l)) pos.set(l, []); pos.get(l).push(i); }); let news = 0;
  const shader = (t, s) => { if (sh.has(t + s)) return sh.get(t + s); const l = s.split('\n'), o = []; for (let i = 0; i < l.length;) { let best = 0, from = 0; for (const p of (pos.get(l[i]) || []).slice(0, 60)) { let k = 0; while (i + k < l.length && text[p + k] === l[i + k]) k++; if (k > best) { best = k; from = p; } } if (!best) { from = text.push(l[i]) - 1; pos.set(l[i], [from]); best = 1; } const e = o.length; if (e && o[e - 2] + o[e - 1] === from) o[e - 1] += best; else o.push(from, best); i += best; } sh.set(t + s, T.sh.length); T.sh.push([t, o]); return T.sh.length - 1; };
  const one = async k => { const p = await B.ctx.newPage(); p.setDefaultTimeout(240000); try { await p.addInitScript(RECORD); await p.goto('file://' + path.join(DIR, 'index.html') + `?qa=1&res=.1&as=${k}#${k}`); await p.waitForFunction(() => window.__stage); await p.evaluate(() => window.__stage.ready);
    const l = await p.evaluate(([k, at]) => { const st = window.__stage, R = window.__rec, S = st.S, G = R.gl, q = k > 1 ? { scene: k, from: k - 1 } : { scene: 1, intro: true }, d = k > 1 ? st.durOf(k - 1, k) : st.introDur, F = st.info().failed; if (F) return { error: F }; if (!G) return [];
      for (const u of [0, ...at, 1]) { const e = st.at({ ...q, t: u * d }); if (e) return { error: e }; }
      for (const [x, y, w] of [[640, 360, false], [380, 300, true], [900, 420, true], [700, 560, false]]) { const e = st.at({ scene: k }); if (e) return { error: e }; S.x = x; S.y = y; S.px = x / 640 - 1; S.py = y / 360 - 1; S.down = w; S.time += .4; const f = st.at({ scene: k, live: true }); if (f) return { error: f }; }
      return [...(R.use.init || [])].filter(x => x[0] === 'p').map(x => R.pr[+x.slice(1)]).map(e => ({ v: e.v, f: e.f, at: e.at, tf: e.tf, st: [...(e.st || [])], sam: e.sam, V: G.VERTEX_SHADER, F: G.FRAGMENT_SHADER })); }, [k, T.at[k > 1 ? `${k - 1}>${k}` : 'intro'] || []]);
    if (l.error) die(`recording the page of slide ${k} on a Mac: ${l.error}`);
    const got = new Map(), o = [], idle = []; for (const e of l) { const n = name(e.v, e.f, e.at, e.tf), c = got.get(n) || 0; got.set(n, c + 1); let i = (ids.get(n) || [])[c]; if (i === undefined) { i = T.pr.push([shader(e.V, e.v), shader(e.F, e.f), e.at, e.tf || 0, [], e.sam && e.sam.length ? e.sam : 0]) - 1; ids.has(n) ? ids.get(n).push(i) : ids.set(n, [i]); news++; } T.pr[i][4] = [...new Set([...T.pr[i][4], ...e.st.map(way)])]; if (!T.pr[i][5] && e.sam && e.sam.length) T.pr[i][5] = e.sam; o.push(i); if (!e.st.length) idle.push(i); }
    T.use['init' + k] = o.sort((a, b) => a - b); if (idle.length) T.idle['p' + k] = idle; } finally { await p.close(); } };
  T.idle = {}; T.full = [T.pr.length, T.sh.length]; const todo = Array.from({ length: N }, (_, i) => i + 1); await Promise.all([0, 1, 2].map(async () => { while (todo.length) await one(todo.shift()); })); T.text = text.join('\n'); T.each = 1;
  if (news) console.log(`${news} programs only in the pages of the Mac`); if (Object.keys(T.idle).length) console.log('made on a Mac but nothing is drawn with them: ' + Object.entries(T.idle).map(([k, l]) => k + ' ' + l.length).join(', '));
}
async function record(hash) {
  const B = await browser(320, 180); try {
    await B.page.addInitScript(RECORD); await openWeb(B, .1); const r = await B.page.evaluate(PLAY);
    if (r.error) die('recording: ' + r.error); const T = { hash, ...r };
    await perPage(B, T, cfg().pages.length); fs.writeFileSync(path.join(OUT, 'pre.json'), JSON.stringify(T));
    console.log(`recorded: ${r.pr.length} shader programs (${(r.text.length / 1024).toFixed(0)} KB of text), to be drawn ahead: ${Object.entries(r.at).filter(([k]) => k === 'intro' || +k.split('>')[0] < +k.split('>')[1]).map(([k, l]) => k + ' ' + l.length).join(', ')}; ${(r.ms / 1000).toFixed(1)} s`);
  } finally { await B.close(); }
}
const seek = (B, q) => B.page.evaluate(q => window.__stage.seek(q), q);
const durs = B => B.page.evaluate(() => { const s = window.__stage, o = {}; for (let i = 1; i <= s.total; i++) for (let j = 1; j <= s.total; j++) if (i !== j) o[i + '>' + j] = s.durOf(i, j); return o; });

function moments(spec, inf, D) {
  const out = [];
  for (let part of spec.split(';').map(s => s.trim()).filter(Boolean)) {
    let extra = {}; const j = part.match(/\{.*\}/); if (j) { extra = JSON.parse(j[0]); part = part.replace(j[0], ''); }
    const { px, py, time, ...user } = extra; const base = { px, py, time, user: Object.keys(user).length ? user : undefined };
    const [head, ts] = part.split('@'); let q, dur;
    if (head === 'intro') { q = { scene: 1, intro: true }; dur = inf.introDur; }
    else if (head.includes('>')) { const [a, b] = head.split('>').map(Number); q = { scene: b, from: a }; dur = D[a + '>' + b]; if (!dur) die('no such page turn: ' + head); }
    else { out.push({ label: 'page ' + head, ...base, scene: +head }); continue; }
    for (const t of (ts || '0%,20%,40%,60%,80%,100%').split(',')) { const v = t.trim().endsWith('%') ? parseFloat(t) / 100 * dur : parseFloat(t); out.push({ label: `${head}  ${v.toFixed(2)}s / ${dur}s`, ...base, ...q, t: v }); }
  }
  return out;
}
const SHEET = `
import sys, json
from PIL import Image, ImageDraw, ImageFont
spec = json.load(sys.stdin); cell = spec['cell']; cols = spec['cols']; fr = spec['frames']
ims = [Image.open(f['f']).convert('RGB') for f in fr]; h = round(cell * ims[0].height / ims[0].width); rows = -(-len(ims) // cols); lab = 20 if spec['labels'] else 0
s = Image.new('RGB', (cols * cell + (cols - 1) * 6, rows * (h + lab) + (rows - 1) * 6), (24, 24, 24)); d = ImageDraw.Draw(s)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
except Exception: font = ImageFont.load_default()
for i, im in enumerate(ims):
    x = (i % cols) * (cell + 6); y = (i // cols) * (h + lab + 6)
    s.paste(im.resize((cell, h), Image.LANCZOS), (x, y + lab))
    if lab: d.text((x + 4, y + 3), fr[i]['label'], fill=(235, 235, 235), font=font)
s.save(spec['out'], quality=88)
`;
function sheet(frames, out, cols, cell, labels = true) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); const r = spawnSync('python3', ['-c', SHEET], { input: JSON.stringify({ frames, out, cols, cell, labels }), encoding: 'utf8' }); if (r.status) die(r.stderr); console.log('wrote', out); }
const tmpdir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wow-'));
async function photograph(B, list, dir, tag = 'f') {
  const fr = [];
  for (let i = 0; i < list.length; i++) { const { label, ...q } = list[i]; const inf = await seek(B, q); if (inf.failed) die('draw failed at ' + label + ': ' + inf.failed); const f = path.join(dir, `${tag}${i}.png`); await B.page.screenshot({ path: f }); fr.push({ f, label }); }
  return fr;
}

/* ---------- commands ---------- */
async function shot() {
  const spec = args[0] || die('which moments?'), out = args[1] || die('which file?');
  const many = /;|@[^;{]*,|>[^;@{]*$/.test(spec), cellW = +opt('cell', 640), small = many && cellW <= 800; // a sheet of small pictures needs fewer pixels
  const w = +opt('w', small ? 960 : 1280), B = await browser(w, Math.round(w * 9 / 16)), T = tmpdir();
  try {
    const inf = await openWeb(B, +opt('res', small ? .56 : 1)), list = moments(spec, inf, await durs(B)), fr = await photograph(B, list, T);
    if (list.length === 1 && !opt('cols')) sheet(fr, out, 1, w, false); else sheet(fr, out, +opt('cols', Math.min(3, list.length)), +opt('cell', 640));
    { const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels/.test(x)); if (e.length) console.log('CONSOLE:\n' + e.slice(0, 8).join('\n')); }
  } finally { await B.close(); fs.rmSync(T, { recursive: true, force: true }); }
}
/* the page under a real mouse. Its loop runs, but only for as many pictures as a touch needs: requestAnimationFrame and Date.now go through a gate */
const GATE = () => {
  const R = window.requestAnimationFrame.bind(window), C = window.cancelAnimationFrame.bind(window), D = Date.now.bind(Date), q = new Map(); let id = 1e9, on = false, vt = 0, v0 = 0, d0 = 0;
  window.requestAnimationFrame = f => { if (!on) return R(f); q.set(++id, f); return id; }; window.cancelAnimationFrame = k => { if (!q.delete(k)) C(k); };
  window.__gate = { off() { on = false; q.clear(); Date.now = D; }, on() { on = true; vt = v0 = performance.now(); d0 = D(); Date.now = () => d0 + (vt - v0); }, async step(n) { for (; n > 0; n--) { vt += 50; const c = [...q.values()]; q.clear(); for (const f of c) f(vt); await new Promise(r => R(r)); } } };
};
async function touch() {
  const spec = args[0] || die('which actions?'), out = args[1] || die('which file?'), B = await browser(1280, 720), T = tmpdir(), P = B.page, fr = [];
  const xy = a => { const v = String(a).split(',').map(Number); if (v.length !== 2 || v.some(isNaN)) die('not a place: ' + a); return v; }, step = n => P.evaluate(n => window.__gate.step(n), n);
  try {
    await P.addInitScript(GATE); await openWeb(B, +opt('res', .5)); const user0 = await P.evaluate(() => JSON.stringify(window.__stage.S.user));
    for (const part of spec.split('|').map(s => s.trim()).filter(Boolean)) {
      const m = part.match(/^(\d+)\s*:\s*([\s\S]*)$/) || die('a part starts with its page number: ' + part), n = +m[1]; let k = 0;
      await P.mouse.move(640, 360); await P.evaluate(async ([n, u]) => { const s = window.__stage; window.__gate.off(); for (const k of Object.keys(s.S.user)) delete s.S.user[k]; await s.seek({ scene: n, user: JSON.parse(u) }); window.__gate.on(); s.resume(); await window.__gate.step(2); }, [n, user0]);
      const shoot = async label => { const f = path.join(T, `h${fr.length}.png`); await P.screenshot({ path: f }); fr.push({ f, label }); const i = await P.evaluate(() => ({ ...window.__stage.info(), user: JSON.stringify(window.__stage.S.user) })); console.log(`${label}   ${i.failed ? 'FAILED ' + i.failed : ''}  S.user ${String(i.user).slice(0, 400)}`); };
      const acts = m[2].split(';').map(s => s.trim()).filter(Boolean); if (!acts.length || acts[acts.length - 1] !== 'shot') acts.push('shot');
      for (const act of acts) {
        const [w, ...r] = act.split(/\s+/), rest = act.slice(w.length).trim();
        if (w === 'shot') { await step(4); await shoot(`page ${n}, ${++k}`); }
        else if (w === 'wait') await step(Math.min(80, Math.ceil(+rest / 50)));
        else if (w === 'move') { await P.mouse.move(...xy(r[0]), { steps: 3 }); await step(8); }
        else if (w === 'key') { await P.keyboard.press(rest); await step(8); }
        else if (w === 'down') { await P.mouse.move(...xy(r[0])); await step(1); await P.mouse.down(); await step(2); }   // press and hold: down x,y; wait 3000; shot; up
        else if (w === 'up') { await P.mouse.up(); await step(8); }
        else if (w === 'click') { if (/^[\d.]+,[\d.]+$/.test(rest)) await P.mouse.click(...xy(rest)); else await P.click(rest, { timeout: 20000 }); await step(8); }
        else if (w === 'drag') { const pts = r.map(xy); await P.mouse.move(...pts[0]); await step(1); await P.mouse.down(); await step(1); for (let i = 1; i < pts.length; i++) for (let j = 1; j <= 4; j++) { await P.mouse.move(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * j / 4, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * j / 4); await step(1); } await P.mouse.up(); await step(8); }
        else die('unknown action: ' + act);
      }
    }
    sheet(fr, out, +opt('cols', Math.min(3, fr.length)), +opt('cell', 640));
    { const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels/.test(x)); console.log(e.length ? 'CONSOLE:\n' + e.slice(0, 8).join('\n') : 'console clean'); }
  } finally { await B.close(); fs.rmSync(T, { recursive: true, force: true }); }
}
async function film() {
  const B = await browser(960, 540), T = tmpdir(), F = path.join(OUT, 'film'); if (!opt('only')) fs.rmSync(F, { recursive: true, force: true });
  try {
    const inf = await openWeb(B, +opt('res', .52)), D = await durs(B), only = opt('only');
    const I = inf.introDur, at = [0, .06, .13, .2, .28, .36, .45, .55, .66, .78, .9, 1].map(u => (u * I).toFixed(2)).join(',');
    if (!only || only === 'opening') sheet(await photograph(B, moments('intro@' + at, inf, D), T, 'i'), path.join(F, 'opening.jpg'), 3, 640);
    if (!only || only === 'scenes') sheet(await photograph(B, moments(Array.from({ length: inf.total }, (_, i) => i + 1).join(';'), inf, D), T, 's'), path.join(F, 'scenes.jpg'), 3, 640);
    for (let a = 1; a < inf.total; a++) { const k = `t${a}-${a + 1}`; if (only && only !== k) continue; sheet(await photograph(B, moments(`${a}>${a + 1}@0%,10%,22%,35%,48%,61%,74%,87%,100%`, inf, D), T, k), path.join(F, k + '.jpg'), 3, 560); }
    { const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels/.test(x)); if (e.length) console.log('CONSOLE:\n' + e.slice(0, 8).join('\n')); }
  } finally { await B.close(); fs.rmSync(T, { recursive: true, force: true }); }
}
const DIFF = `
import sys, json
from PIL import Image, ImageChops, ImageFilter
import numpy as np
out, soft = [], float(sys.argv[1])
for a, b in json.load(sys.stdin):
    x = Image.open(a).convert('RGB').filter(ImageFilter.GaussianBlur(1.2)); y = Image.open(b).convert('RGB').filter(ImageFilter.GaussianBlur(1.2))
    if soft:
        # what is brighter or darker than everything within one pixel of it in the other picture
        def off(p, q): lo, hi, p = (np.asarray(v, np.int16) for v in (q.filter(ImageFilter.MinFilter(3)), q.filter(ImageFilter.MaxFilter(3)), p)); return np.maximum(np.maximum(lo - p, p - hi), 0).max(axis=2)
        d = np.maximum(off(x, y), off(y, x))
    else: d = np.asarray(ImageChops.difference(x, y)).max(axis=2)
    h, w = d.shape; k = w // 32; m = (d > 22)[:h // k * k, :w // k * k].reshape(h // k, k, -1, k).mean(axis=(1, 3))
    i = np.unravel_index(m.argmax(), m.shape); out.append([float((d > 14).mean() * 100), float(m.max() * 100), int((i[1] + .5) * k * 1280 / w), int((i[0] + .5) * k * 1280 / w)])
print(json.dumps(out))
`;
/** soft: the pictures were made in different sizes, the edges of their letters may differ */
const diff = (pairs, soft = 0) => JSON.parse(spawnSync('python3', ['-c', DIFF, String(soft)], { input: JSON.stringify(pairs), encoding: 'utf8', maxBuffer: 1e8 }).stdout);
/** text on the page: size, overflow, overlap; plus what is behind it for the contrast */
const TEXTS = () => {
  const root = document.getElementById('stage'), out = [], sc = window.__stage.S.scale || 1;
  const vis = el => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
  const seen = new Set(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode; if (!n.nodeValue.trim()) continue; let el = n.parentElement; if (!el || /^(SCRIPT|STYLE|OPTION)$/.test(el.tagName)) continue;
    while (el.parentElement && el.parentElement !== root && /^inline/.test(getComputedStyle(el).display)) el = el.parentElement;
    if (seen.has(el)) continue; seen.add(el);
    const o = vis(el); if (o < .35 || el.closest('[data-decor]')) continue;
    const r = document.createRange(); r.selectNodeContents(el); const rs = [...r.getClientRects()].filter(q => q.width > 1 && q.height > 1); if (!rs.length) continue;
    const cs = getComputedStyle(n.parentElement), b = { l: Math.min(...rs.map(q => q.left)), t: Math.min(...rs.map(q => q.top)), r: Math.max(...rs.map(q => q.right)), b: Math.max(...rs.map(q => q.bottom)) };
    out.push({ text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), len: el.textContent.trim().length, size: parseFloat(cs.fontSize), weight: +cs.fontWeight || 400, color: cs.webkitTextFillColor || cs.color, font: cs.fontFamily, opacity: o, box: b, keep: cs.wordBreak, clip: /(hidden|clip)/.test(getComputedStyle(el).overflow) && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3), vertical: cs.writingMode !== 'horizontal-tb' });
  }
  return out;
};
const CONTRAST = `
import sys, json, re
from PIL import Image
import numpy as np
d = json.load(sys.stdin); im = np.asarray(Image.open(d['img']).convert('RGB')).astype(float) / 255
lin = np.where(im <= .03928, im / 12.92, ((im + .055) / 1.055) ** 2.4); L = lin @ np.array([.2126, .7152, .0722]); out = []
for t in d['texts']:
    m = re.findall(r'[\\d.]+', t['color']); c = [float(v) / 255 for v in m[:3]] if len(m) >= 3 else [1, 1, 1]; a = (float(m[3]) if len(m) > 3 else 1) * t['opacity']
    b = t['box']; y0, y1, x0, x1 = [int(max(0, v)) for v in (b['t'], b['b'], b['l'], b['r'])]; reg = L[y0:max(y1, y0 + 1), x0:max(x1, x0 + 1)]
    if reg.size == 0: out.append(0); continue
    lc = sum(k * (v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4) for k, v in zip((.2126, .7152, .0722), c))
    bg = np.concatenate([np.percentile(reg, [15, 50, 85])]); r = []
    for q in bg:
        f = lc * a + q * (1 - a); r.append((max(f, q) + .05) / (min(f, q) + .05))
    out.append(round(float(np.sort(r)[0] * .5 + np.sort(r)[1] * .5), 2))
print(json.dumps(out))
`;
function gpuCpu(root) { // cpu seconds of the browser's gpu process and of all its other children
  const kids = {}, st = {}; for (const p of fs.readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = fs.readFileSync(`/proc/${p}/stat`, 'utf8'), f = s.slice(s.lastIndexOf(')') + 2).split(' '); (kids[f[1]] = kids[f[1]] || []).push(p); st[p] = (+f[11] + +f[12]) / 100; } catch { }
  let gpu = 0, all = 0; const go = p => { try { const c = fs.readFileSync(`/proc/${p}/cmdline`, 'utf8'); all += st[p] || 0; if (c.includes('--type=gpu-process')) gpu += st[p] || 0; } catch { } (kids[p] || []).forEach(go); }; go(String(root)); return { gpu, all };
}
/* node deck.mjs cost <deck> ["intro@50%;8>9@50%;9"]: the work of one picture at 1920x1080 in cpu seconds of the software renderer, told as on a quiet computer: a known picture is drawn
   before and after every one of them and gives the scale. Without a list: every page, the middle of the opening and of every page turn */
const KNOWN = async n => { const c = window.__known = window.__known || (() => { const c = document.createElement('canvas'); c.width = c.height = 900; c.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:900px;z-index:99999;display:none'; document.body.appendChild(c); const g = c.getContext('webgl2'), p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;uniform float t;out vec4 o;void main(){vec3 q=vec3(gl_FragCoord.xy*.01,t);for(int i=0;i<40;i++){q=abs(q)/dot(q,q)-.7;q.xy+=sin(q.zx*1.3+t);}o=vec4(fract(q),1);}']]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); }
  g.linkProgram(p); g.useProgram(p); c.g = g; c.t = g.getUniformLocation(p, 't'); return c; })(), f = () => new Promise(r => requestAnimationFrame(r)); c.style.display = 'block'; for (let i = 0; i < n; i++) { c.g.uniform1f(c.t, i * .1); c.g.drawArrays(c.g.TRIANGLES, 0, 3); await f(); } const x = new Uint8Array(4); c.g.readPixels(0, 0, 1, 1, c.g.RGBA, c.g.UNSIGNED_BYTE, x); c.style.display = 'none'; await f(); };
async function cost() {
  const B = await browser(1920, 1080), pid = B.srv.process().pid, QUIET = +(process.env.WOW_QUIET || .11), out = [];
  try {
    const inf = await openWeb(B, 1), D = await durs(B), N = inf.total, spec = args[0] || ['intro@50%', ...Array.from({ length: N }, (_, i) => i + 1), ...Array.from({ length: N - 1 }, (_, i) => `${i + 1}>${i + 2}@50%`)].join(';'), list = moments(spec, inf, D);
    const known = async () => { const a = gpuCpu(pid); await B.page.evaluate(KNOWN, 3); return (gpuCpu(pid).gpu - a.gpu) / 3; }; await known(); let before = await known();
    for (const { label, ...q } of list) {
      await seek(B, q); await B.page.evaluate(async () => { const s = window.__stage, f = () => new Promise(r => requestAnimationFrame(r)); s.S.time += 1 / 60; s.draw(); await f(); await f(); }); const a = gpuCpu(pid);
      await B.page.evaluate(async () => { const s = window.__stage, f = () => new Promise(r => requestAnimationFrame(r)); for (let i = 0; i < 3; i++) { s.S.time += 1 / 60; s.draw(); await f(); } const g = document.querySelector('canvas'); await f(); }); await B.page.screenshot({ type: 'jpeg', quality: 20, clip: { x: 0, y: 0, width: 32, height: 32 } });
      const raw = (gpuCpu(pid).gpu - a.gpu) / 3, after = await known(), k = QUIET / ((before + after) / 2); before = after; out.push([label.trim(), raw * k, raw, k]);
    }
    out.sort((a, b) => b[1] - a[1]); console.log(`${path.basename(DIR)}: cpu seconds per picture at 1080p, as on a quiet computer (aim < 1.0): ` + out.map(([l, v]) => `${l.replace(/ \d.*s \/.*/, '')} ${v.toFixed(2)}`).join(', ')); console.log(`  (scale ${Math.min(...out.map(x => x[3])).toFixed(2)} to ${Math.max(...out.map(x => x[3])).toFixed(2)})`);
  } finally { await B.close(); }
}
async function check() {
  const B = await browser(1280, 720), T = tmpdir(); let bad = 0; const say = (ok, m) => { console.log((ok ? '  ok   ' : '  FAIL ') + m); if (!ok) bad++; }; const warn = m => console.log('  look ' + m);
  try {
    const RES = .6, UP = 2.25 / (RES * RES), pid = B.srv.process().pid;
    const inf = await openWeb(B, RES), D = await durs(B), N = inf.total, c = cfg();
    console.log(`${c.slug || path.basename(DIR)}: ${N} pages, opening ${inf.introDur}s`);
    if (c.pages.length !== N) say(false, `deck.json has ${c.pages.length} pages, the stage ${N}`);
    await B.page.addStyleTag({ content: '.__nt, .__nt *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}' });
    const drawMs = n => B.page.evaluate(async n => { const s = window.__stage, f = () => new Promise(r => requestAnimationFrame(r)); let best = 1e9; for (let i = 0; i < n; i++) { await f(); const t = performance.now(); s.S.dt = 1 / 60; s.S.time += 1 / 60; s.draw(); best = Math.min(best, performance.now() - t); } await f(); return best; }, n);
    const cost = [], priced = async (k, q, label, i) => { const a = gpuCpu(pid), [f] = await photograph(B, [{ label: '', ...q }], T, 'c' + i + '_'), b = gpuCpu(pid); if (k) cost.push({ k, q, est: (b.gpu - a.gpu) / 2 * UP }); return f; };
    const script = async e => { let ms = await drawMs(1); if (ms > 6) ms = Math.min(ms, await drawMs(3)); e.js = ms; };
    // seams, and the text of each page while it is on the screen
    const list = [], pairs = []; const add = (label, q) => { list.push({ label, q }); return list.length - 1; };
    for (let a = 1; a <= N; a++) { const s = add('s' + a, { scene: a, time: 100 }); if (a > 1) { const at = n => list.findIndex(x => x.label === 's' + n), p = add('', { scene: a, from: a - 1, t: 0, time: 100 }); pairs.push([`${a - 1}>${a} starts from page ${a - 1}`, at(a - 1), p]); const e = add('', { scene: a, from: a - 1, t: D[`${a - 1}>${a}`], time: 100 - D[`${a - 1}>${a}`] }); pairs.push([`${a - 1}>${a} ends as page ${a}`, s, e]); const bk = add('', { scene: a - 1, from: a, t: 0, time: 100 }); pairs.push([`${a}>${a - 1} (back) starts from page ${a}`, s, bk]); const be = add('', { scene: a - 1, from: a, t: D[`${a}>${a - 1}`], time: 100 - D[`${a}>${a - 1}`] }); pairs.push([`${a}>${a - 1} (back) ends as page ${a - 1}`, at(a - 1), be]); } }
    const ie = add('', { scene: 1, intro: true, t: inf.introDur, time: 100 - inf.introDur }); pairs.push(['opening ends as page 1', 0, ie]);
    const fr = [], small = {}, kept = {}; let tiny = 0; const later = [];
    for (let i = 0; i < list.length; i++) {
      const { label, q } = list[i], a = label ? +label.slice(1) : 0; fr.push(await priced(a ? 'page ' + a : '', q, label, i)); if (!a) continue;
      const tx = await B.page.evaluate(TEXTS); await B.page.evaluate(() => document.getElementById('stage').classList.add('__nt')); const img = path.join(T, 'bg.png'); await B.page.screenshot({ path: img }); await B.page.evaluate(() => document.getElementById('stage').classList.remove('__nt'));
      await script(cost[cost.length - 1]);
      for (const what of ['behind', 'size']) { const f = path.join(T, `k${what}${a}.png`); await seek(B, q); const x = await B.page.evaluate(async ([w, a, N]) => { const s = window.__stage, l = w === 'size' ? 'size' : ['intro']; if (w !== 'size') for (let n = 1; n <= N; n++) { if (n !== a) l.push(String(n)); if (n < N) l.push(`${n}>${n + 1}`); } s.upset(l); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return s.info().failed; }, [what, a, N]); if (x) die(`page ${a}, ${what}: ${x}`); await B.page.screenshot({ path: f }); (kept[what] = kept[what] || []).push([a, f]); }
      const cr = JSON.parse(spawnSync('python3', ['-c', CONTRAST], { input: JSON.stringify({ img, texts: tx }), encoding: 'utf8' }).stdout || '[]'), F = (...x) => later.push(() => say(false, ...x)), L = (...x) => later.push(() => warn(...x));
      tx.forEach((t, i) => {
        const b = t.box, q = `page ${a} "${t.text.slice(0, 34)}"`;
        if (b.l < -1 || b.t < -1 || b.r > 1281 || b.b > 721) F(`${q}: runs out of the picture (${[b.l, b.t, b.r, b.b].map(Math.round)}). Mark pure decoration with data-decor`);
        if (t.clip) F(`${q}: cut off by its box`);
        if (t.size < 15) (small[a] = small[a] || []).push(`${+t.size.toFixed(1)}px "${t.text.slice(0, 24)}"`); else if (t.size < 17) tiny++;
        const big = t.size >= 30 || (t.size >= 24 && t.weight >= 600), need = big ? 2.6 : 4; if (cr[i] && cr[i] < need) F(`${q}: contrast ${cr[i]} (needs ${need})`);
        if (/[가-힣]/.test(t.text) && t.keep !== 'keep-all' && t.len > 14) L(`${q}: word-break is not keep-all`);
        for (let k = i + 1; k < tx.length; k++) { const o = tx[k].box, w = Math.min(b.r, o.r) - Math.max(b.l, o.l), h = Math.min(b.b, o.b) - Math.max(b.t, o.t); if (w > 6 && h > 6 && w * h > .12 * Math.min((b.r - b.l) * (b.b - b.t), (o.r - o.l) * (o.b - o.t))) L(`${q} lies over "${tx[k].text.slice(0, 26)}"`); }
      });
      if (!tx.length) L(`page ${a}: no readable text in the page (text drawn in a canvas needs an aria-label)`);
    }
    const dd = diff(pairs.map(p => [fr[p[1]].f, fr[p[2]].f]));
    const jump = d => d[0] > 1.2 || d[1] > 14; pairs.forEach((p, i) => { const d = dd[i]; if (jump(d)) say(false, `seam: ${p[0]}: ${d[0].toFixed(1)}% of the picture jumps, most of it near x ${d[2]}, y ${d[3]}`); }); if (!dd.some(jump)) say(true, `${pairs.length} seams (page turns forward and back, opening): no jump`);
    for (const [what, l] of Object.entries(kept)) { const d = diff(l.map(([a, f]) => [fr[list.findIndex(x => x.label === 's' + a)].f, f])), b = l.filter((_, i) => jump(d[i])); if (b.length) say(false, `another picture after ${what === 'size' ? 'the targets were made small and large again' : 'other pages were drawn behind it'}: page ${b.map(x => `${x[0]} (${d[l.indexOf(x)][0].toFixed(1)}%, near x ${d[l.indexOf(x)][2]}, y ${d[l.indexOf(x)][3]})`).join(', ')}`); else say(true, `${l.length} pages: the same picture after ${what === 'size' ? 'the targets were made small and large again' : 'all other pages were drawn behind them'}`); }
    later.forEach(f => f()); for (const k in small) say(false, `page ${k}: ${small[k].length} text(s) too small to read from a seat (notes and sources 15px or more, hints 17px or more, body 20px or more; pure decoration: data-decor): ${small[k].slice(0, 5).join(', ')}`);
    if (tiny > 12) warn(`${tiny} texts smaller than 17px`);
    // cost: cpu time of the software renderer per picture at 1920x1080 (a laptop GPU is roughly 25 times faster). First an estimate for every page and page turn, then the dearest ones for real
    let k = 0; for (const [n, q] of [['opening', { scene: 1, intro: true, t: inf.introDur * .5 }], ...Array.from({ length: N - 1 }, (_, i) => [`${i + 1}>${i + 2}`, { scene: i + 2, from: i + 1, t: D[`${i + 1}>${i + 2}`] * .5 }])]) { await priced(n, q, '', 'm' + k++); await script(cost[cost.length - 1]); }
    cost.sort((x, y) => y.est - x.est); let up = 1, measured = 0; const guess = x => x.gpu ?? x.est * up; // "up": how much of the estimate turned out to be true so far
    if (cost[0].est > .8) { // the same states drawn larger: what grows with the pixels is told apart from what does not, and carried on to 1080p
      await B.page.goto('file://' + path.join(DIR, 'index.html') + '?qa=1&res=1'); await started(B);
      while (measured < 5) {
        const x = cost.filter(x => x.gpu === undefined && (measured < 2 ? x.est > .8 : x.est * up > .9)).sort((x, y) => y.est - x.est)[0]; if (!x) break;
        await seek(B, x.q); const a = gpuCpu(pid); await B.page.evaluate(async () => { const s = window.__stage; const f = () => new Promise(r => requestAnimationFrame(r)); for (let i = 0; i < 3; i++) { s.S.time += 1 / 60; s.draw(); await f(); } await f(); }); await B.page.screenshot({ type: 'jpeg', quality: 20 }); const b = gpuCpu(pid), t1 = (b.gpu - a.gpu) / 3.6, t0 = x.est / UP;
        x.gpu = 1.15 * (t1 + Math.max(0, t1 - t0) * 1.25 / (1 - RES * RES)) + .04; /* 1.15: compared with pictures really drawn at 1080p */ measured++; up = Math.max(...cost.filter(x => x.gpu !== undefined).map(x => x.gpu / x.est)) * 1.05;
      }
    }
    const worst = [...cost].sort((x, y) => guess(y) - guess(x)), wj = [...cost].sort((x, y) => y.js - x.js), top = Math.max(0, ...cost.map(x => x.gpu ?? 0));
    console.log('  cost (software renderer, cpu seconds per 1080p picture; aim < 1.0, limit 1.8; ~ is an estimate): ' + worst.slice(0, 5).map(x => `${x.k} ${x.gpu === undefined ? '~' : ''}${guess(x).toFixed(2)}`).join(', ')); console.log('  script time per picture (aim < 6 ms, limit 12): ' + wj.slice(0, 4).map(x => `${x.k} ${x.js.toFixed(1)}`).join(', '));
    say(top <= 1.8, `drawing cost ${top ? top.toFixed(2) : 'below 0.8'}`); say(wj[0].js <= 12, `script time ${wj[0].js.toFixed(1)} ms`);
    const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels/.test(x)); say(!e.length, 'console ' + (e.length ? '\n' + e.slice(0, 6).join('\n') : 'clean'));
  } finally { await B.close(); fs.rmSync(T, { recursive: true, force: true }); }
  console.log(bad ? `RESULT: ${bad} problem(s)` : 'RESULT: pass'); process.exitCode = bad ? 1 : 0;
}

/* the stills: posters 1600x900 (on the slides), mid (in the Mac pages), small (in the Windows page and in the web version: under a jump, and for a computer without
   WebGL). Still 0 is the first moment of the opening. first: what PowerPoint for Mac shows until the page of slide k is there: the slide before it, and below it the
   strip by which the area is taller */
const STILLS = `
import sys, json
from PIL import Image
d = json.load(sys.stdin); prev = None
for k, f in enumerate(d['png']):
    im = Image.open(f).convert('RGB').resize((1600, 900), Image.LANCZOS); im.save(f"{d['posters']}/{k}.jpg", quality=82, optimize=True); im.save(f"{d['mid']}/{k}.jpg", quality=74, optimize=True); im.resize((1280, 720), Image.LANCZOS).save(f"{d['small']}/{k}.jpg", quality=72, optimize=True)
    if k:
        h = round((k - 1) * d['step'] * 1600 / 1280); s = Image.new('RGB', (1600, 900 + h), tuple(d['strip'])); s.paste(prev, (0, 0)); s.save(f"{d['first']}/{k}.jpg", quality=78, optimize=True)
    prev = im
`;
async function pack(only) {
  await known(); const c = cfg(), N = c.pages.length, dir = n => { const d = path.join(OUT, n); fs.mkdirSync(d, { recursive: true }); return d; }, T = tmpdir();
  const B = await browser(1600, 900), png = [];
  try { await openWeb(B, 1.5); const I = await B.page.evaluate(() => window.__stage.introDur); for (let k = 0; k <= N; k++) { const inf = await seek(B, k ? { scene: k } : { scene: 1, intro: true, t: 0, time: 100 - I }); if (inf.failed) die(inf.failed); png.push(path.join(T, k + '.png')); await B.page.screenshot({ path: png[k] }); } } finally { await B.close(); }
  { const r = spawnSync('python3', ['-c', STILLS], { input: JSON.stringify({ png, posters: dir('posters'), mid: dir('mid'), small: dir('small'), first: dir('first'), step: STEP, strip: [0, 0, 0] }), encoding: 'utf8' }); if (r.status) die(r.stderr); }
  fs.rmSync(T, { recursive: true, force: true }); fs.copyFileSync(path.join(OUT, 'posters', '1.jpg'), path.join(DIR, 'cover.jpg')); if (only) return console.log('the stills are new'); await build(false);
  const name = c.file || path.basename(DIR), file = path.join(DIR, name + '.pptm'), job = path.join(OUT, 'job.json');
  fs.writeFileSync(job, JSON.stringify({ out: file, title: c.title, one: path.join(OUT, 'one.html'), background: c.background || '#000000', step: STEP * .75, slides: c.pages.map((p, i) => ({ title: p.title, summary: p.summary || p.alt || '', block: path.join(OUT, `b${i + 1}.html`), still: path.join(OUT, 'posters', `${i + 1}.jpg`), first: path.join(OUT, 'first', `${i + 1}.jpg`), ground: !i })) }));
  const r = spawnSync('python3', [path.join(HERE, 'pack_one.py'), job], { encoding: 'utf8', env: { ...process.env, PPHTML: SKILL } }); if (r.status) die(r.stdout + r.stderr); console.log(r.stdout.trim());
  for (const f of [name + '_Mac.pptm']) if (fs.existsSync(path.join(DIR, f))) fs.unlinkSync(path.join(DIR, f)); // the second file of the way this was done before
  await Promise.all([show(file, N), showMac(file, N)]);
}

/* ---------- the packed file, played the way PowerPoint plays it ----------
 * Windows: ONE page in one browser view; a page turn is nothing but another height of its window. Mac: a view for every slide, the next one loaded while it is hidden.
 * Counted is what a page turn still has to do for the first time: shader programs linked, large textures and buffers handed over. Every one of these is a stutter on a real computer. */
const WATCH = () => { const C = window.__count = { link: 0, tex: 0, buf: 0, gaps: [], what: [] }, P = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype; if (!P) return;
  const size = a => { for (const x of a) { if (x && x.byteLength) return x.byteLength; if (x && x.width && x.height) return x.width * x.height * 4; } return typeof a[3] === 'number' && typeof a[4] === 'number' ? a[3] * a[4] * 4 : 0; };
  for (const [n, k, big] of [['linkProgram', 'link', 0], ['texImage2D', 'tex', 3e5], ['texStorage2D', 'tex', 3e5], ['texSubImage2D', 'tex', 3e5], ['bufferData', 'buf', 2e5]]) { const f = P[n]; P[n] = function (...a) { if (!big || size(a) > big) { C[k]++; if (C.what.length < 40) C.what.push(n + (big ? ' ' + Math.round(size(a) / 1e3) + 'k' : '')); } return f.apply(this, a); }; }
  let last = 0; const f = t => { if (last) C.gaps.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); C.zero = () => { C.link = C.tex = C.buf = 0; C.gaps = []; C.what = []; }; };
const EXTRACT = `
import sys, zipfile, re
from xml.etree import ElementTree as ET
z = zipfile.ZipFile(sys.argv[1]); n = m = 0
for name in z.namelist():
    if name.startswith('customXml/item') and 'Props' not in name and name.endswith('.xml'):
        r = ET.fromstring(z.read(name))
        if 'inlineHtml' in r.tag:
            for p in r: n += 1; d = {c.tag.split('}')[-1]: c.text or '' for c in p}; open(f'{sys.argv[2]}/w{n}.html', 'w', encoding='utf-8').write(d.get('htmlm') or d.get('html'))
def page(x):
    for e in x.iter():
        for v in [e.text or ''] + list(e.attrib.values()):
            if v.startswith('"') and '__wow' in v: import json; return json.loads(v)
            if '<html' in v and '__wow' in v: return v
for name in sorted(z.namelist()):
    g = re.fullmatch(r'ppt/webextensions/webextension(\\d+)\\.xml', name)
    if g: h = page(ET.fromstring(z.read(name))); assert h, name; m += 1; open(f'{sys.argv[2]}/m{g[1]}.html', 'w', encoding='utf-8').write(h)
print(n, m, all(b'HtmlPage' not in z.read(t) or b'val="1"' in z.read(t) for t in z.namelist() if t.startswith('ppt/tags/')))`;
async function show(file, N) {
  const T = tmpdir(), r = spawnSync('python3', ['-I', '-c', EXTRACT, file, T], { encoding: 'utf8' }); if (r.status) die(r.stderr); const [pages, blocks] = r.stdout.trim().split(' ').map(Number); if (pages !== 1 || blocks !== N) die(`the file holds ${pages} Windows page(s) and ${blocks} Mac pages, expected 1 and ${N}`);
  const FAKE = `<script>(function(){var L=[];window.chrome=window.chrome||{};Object.defineProperty(window.chrome,'webview',{value:{postMessage:function(m){parent.postMessage({m:m},'*')},addEventListener:function(t,f){L.push(f)}},configurable:true});window.addEventListener('message',function(e){if(e.source===parent&&e.data&&e.data.__host){L.forEach(function(f){f({data:e.data.__host})})}})})();</script>`;
  const HOST = `<!DOCTYPE html><body style="margin:0;background:#f0f;overflow:hidden"><script>
var F,got=[];addEventListener('message',function(e){if(e.data&&e.data.m)got.push([performance.now(),String(e.data.m).split('\\n')[0]])});
function make(){F=document.createElement('iframe');F.style.cssText='position:absolute;left:0;top:0;width:1280px;height:720px;border:0;visibility:hidden';F.src='/w1.html?res=.45';document.body.appendChild(F)}
function has(m){return got.some(function(g){return g[1]===m})}
function say(m){F.contentWindow.postMessage({__host:m},'*')}
function slide(n){F.style.height=720+(n-1)*${STEP}+'px'}
</script>`;
  const srv = http.createServer((q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.setHeader('cache-control', 'no-store'); const m = q.url.match(/^\/([wm]\d+)\.html/); if (!m) return s.end(HOST); const h = fs.readFileSync(path.join(T, m[1] + '.html'), 'utf8'); s.end(m[1][0] === 'w' ? h.replace(/(<head[^>]*>)/i, x => x + FAKE) : h); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
  const B = await browser(1280, 720), P = B.page; let bad = 0; const fail = (...m) => { bad++; console.log('  FAIL', ...m); }, url = `http://127.0.0.1:${srv.address().port}/`, num = l => { const s = [...l].sort((a, b) => a - b); return s.length ? `${s[s.length >> 1].toFixed(0)}/${s[s.length - 1].toFixed(0)}` : '-'; };
  try {
    await P.addInitScript(WATCH); await P.goto(url); await P.evaluate(() => make()); const t0 = Date.now(); await P.waitForFunction(() => has('ready'), null, { timeout: 120000 }); await P.evaluate(() => { F.style.visibility = 'visible'; say('show'); });
    const W = P.frames().find(f => f.url().includes('/w1.html')), inf = () => W.evaluate(() => window.__stage ? window.__stage.info() : { ready: false });
    await W.waitForFunction(() => window.__stage && window.__stage.info().ready && window.__stage.info().active, null, { timeout: 240000 }); let i = await inf(); const ahead = ((Date.now() - t0) / 1000).toFixed(1);
    if (!(i.intro && i.scene === 1) || i.failed) fail('the opening does not start', JSON.stringify(i)); if (i.extra) console.log(`  look ${i.extra} shader program(s) were not known ahead`);
    await W.evaluate(() => window.__stage.hurry(4)); if (i.left) await W.evaluate(() => { const s = window.__stage; while (s.jobs.length) s.warmBehind([s.jobs[0]]); }); // this machine has no graphics card: a real one is through with it before the opening
    const turn = async (n, from) => { await W.evaluate(() => { window.__stage.S.touch(); window.__count.zero(); }); if (n) await P.evaluate(n => slide(n), n); await W.waitForFunction(([n, f]) => { const s = window.__stage.S; return s.scene === (n || 1) && (!n || s.from === f); }, [n, from], { timeout: 20000 }).catch(() => fail(`slide ${from} -> ${n}: the page did not notice`)); await W.waitForFunction(() => window.__stage.S.settled, null, { timeout: 120000 }); const c = await W.evaluate(() => { const c = window.__count; return { link: c.link, tex: c.tex, buf: c.buf, gaps: c.gaps, what: c.what }; }); return c; };
    const rows = [['opening', await turn(0, 0)]]; for (let n = 2; n <= N; n++) rows.push([`${n - 1}>${n}`, await turn(n, n - 1)]); rows.push([`${N}>${N - 1}`, await turn(N - 1, N)]);
    { const at = async n => { await P.evaluate(n => slide(n), n); await W.waitForFunction(n => window.__stage.S.scene === n && window.__stage.S.settled, n, { timeout: 120000 }).catch(() => fail('jump to slide ' + n)); }; await at(1); await at(Math.min(N, 5)); }
    i = await inf(); if (i.failed) fail('the page gave up:', i.failed); const work = rows.filter(([, c]) => c.link || c.tex || c.buf);
    console.log(`  Windows: one page for ${N} slides; ready ${ahead} s after the start (software renderer); pictures in ms, usual/longest: ${rows.map(([k, c]) => k + ' ' + num(c.gaps)).join(', ')}`);
    if (work.length) console.log('  look work left for the moment of movement: ' + work.map(([k, c]) => `${k}: ${c.link} programs, ${c.tex} textures, ${c.buf} buffers (${[...new Set(c.what)].slice(0, 5).join(', ')})`).join('; ')); else console.log('  ok   nothing is compiled, uploaded or allocated while a page turns');
    const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels|Content Security/.test(x)); if (e.length) fail('errors in the packed page:\n' + e.slice(0, 5).join('\n'));
  } finally { await B.close(); srv.close(); fs.rmSync(T, { recursive: true, force: true }); }
  console.log(bad ? `SLIDE SHOW: ${bad} problem(s)` : `SLIDE SHOW: one file, one living page, every slide grows out of the one before (${N} slides, forward, back and jumps)`); if (bad) process.exitCode = 1;
}
/* PowerPoint for Mac: every slide is a browser view of its own. The first one is made in the editing view, the others hidden, one slide ahead. What happens to them, and in which
   order, was written down in the real program: the size comes before the page is shown, the start of the show is nothing but another size, the timers of a hidden page go off once a second. */
async function showMac(file, N) {
  const T = tmpdir(), r = spawnSync('python3', ['-I', '-c', EXTRACT, file, T], { encoding: 'utf8' }); if (r.status) die(r.stderr);
  const FAKE = `<script>(function(){var edit=/&edit/.test(location.search),st=edit?'visible':'hidden',q=[],inT=0,R=requestAnimationFrame.bind(window),S=setTimeout.bind(window),g=function(o,k,f){Object.defineProperty(o,k,{configurable:true,get:f})};
g(Document.prototype,'visibilityState',function(){return st});g(Document.prototype,'hidden',function(){return st==='hidden'});g(Screen.prototype,'width',function(){return 1920});g(Screen.prototype,'height',function(){return 1080});g(Screen.prototype,'availWidth',function(){return 1920});g(Screen.prototype,'availHeight',function(){return edit?1055:1080});g(Screen.prototype,'availTop',function(){return edit?25:0});g(Screen.prototype,'availLeft',function(){return 0});
window.requestAnimationFrame=function(f){if(st==='hidden'){q.push(f);return 0}return R(f)};window.setTimeout=function(f,ms){var a=[].slice.call(arguments,2),d=st==='hidden'&&inT?Math.max(1000,ms||0):ms;return S(function(){inT++;try{typeof f==='function'?f.apply(null,a):eval(f)}finally{inT--}},d)};
(function(){var v;Object.defineProperty(window,'__stage',{configurable:true,get:function(){return v},set:function(x){v=x;try{window.__user=JSON.stringify(x.S.user)}catch(e){}}})})(); /* the state every deck starts with, as in the stills */
window.__vis=function(v){st=v;document.dispatchEvent(new Event('visibilitychange'));if(v==='visible')q.splice(0).forEach(function(f){R(f)})}})();</script>`;
  /* what PowerPoint for Mac lets its pages do: no font, script, worker or data from any address, pictures only from inside the page */
  const POLICY = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src 'none'; connect-src 'none'; worker-src 'none'">`;
  const HOST = `<!DOCTYPE html><body style="margin:0;background:#0b0;overflow:hidden"><script>var F={};
function make(k,edit){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;border:0;visibility:hidden;width:0;height:0';f.src='/m'+k+'.html?res=.3'+(edit?'&edit':'');document.body.appendChild(f);F[k]=f;if(edit)size(k,960);if(edit)f.style.visibility='visible'}
function size(k,w){F[k].style.width=w+'px';F[k].style.height=(540+(k-1)*${STEP * .75})*w/960+'px'}
function vis(k,v){F[k].style.visibility=v?'visible':'hidden';F[k].contentWindow.__vis(v?'visible':'hidden')}</script>`;
  const srv = http.createServer((q, s) => { s.setHeader('content-type', 'text/html; charset=utf-8'); s.setHeader('cache-control', 'no-store'); const m = q.url.match(/^\/(m\d+)\.html/); if (!m) return s.end(HOST); s.end(fs.readFileSync(path.join(T, m[1] + '.html'), 'utf8').replace(/(<head[^>]*>)/i, x => x + POLICY + FAKE)); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
  const B = await browser(964, 600), P = B.page, SHOW = 961; let bad = 0; const fail = (...m) => { bad++; console.log('  FAIL Mac:', ...m); }, rows = [], secs = [], work = [], pics = []; const wait = ms => new Promise(r => setTimeout(r, ms));
  const fr = k => P.frames().find(f => f.url().includes(`/m${k}.html`)), st = k => fr(k).evaluate(() => { const b = window.__boot, s = window.__stage; return { state: b.state(), covered: b.covered(), started: !!b.started, ready: !!b.isReady, gaveUp: b.gaveUp, ...(s ? s.info() : {}) }; }), born = async k => { for (let i = 0; i < 400 && !(fr(k) && await fr(k).evaluate(() => !!(window.__boot && window.__boot.state)).catch(() => 0)); i++) await wait(25); }, until = (k, f, ms, what) => fr(k).waitForFunction(f, null, { timeout: ms, polling: 20 }).then(() => true, () => { fail(`slide ${k}: ${what}`); return false; });
  const grab = async (k, name, w = 961) => { const f = path.join(T, name + '.png'); await P.screenshot({ path: f, clip: { x: 0, y: 0, width: w, height: 540 } }); return f; };
  try {
    await P.addInitScript(WATCH); await P.goto(`http://127.0.0.1:${srv.address().port}/`);
    await P.evaluate(() => make(1, true)); await born(1); await wait(300); let s = await st(1); if (s.state !== 'edit' || s.covered !== 1 || s.active) fail('in the editing view the finished slide should rest', JSON.stringify(s));
    pics.push(['slide 1 in the editing view', await grab(1, 'e1', 960), 1, 960]); await until(1, () => window.__boot.isReady, 240000, 'not ready in the editing view'); s = await st(1); if (s.active || s.covered !== 1) fail('the page moves in the editing view', JSON.stringify(s));
    if (s.others) { const t = Date.now(); await until(1, () => window.__stage.info().others[3] !== undefined, 180000, 'the programs of the other pages are not finished'); s = await st(1); const [made, dots, open, err] = s.others; console.log(`  Mac: in the editing view slide 1 made ${made} programs of the other pages ahead (${dots} dots), ${((Date.now() - t) / 1000).toFixed(1)} s with a software renderer`); if (open || err) fail(`programs of the other pages: ${open} left, error ${err}`); if (s.active || s.covered !== 1) fail('the page moves in the editing view', JSON.stringify(s)); }
    const enter = async (k, how) => { // the show arrives at slide k
      await fr(k).evaluate(() => { window.__count.zero(); const s = window.__stage; if (s && s.S.user && !window.__user) window.__user = JSON.stringify(s.S.user); }); const t = Date.now(); await how(); const ok = await until(k, () => window.__stage.S.active, 5000, 'does not start to move'); if (!ok) return; const ms = Date.now() - t, a = await st(k); if (k > 1 && !(a.from === k - 1 && a.scene === k)) fail(`slide ${k} does not come from slide ${k - 1}`, JSON.stringify(a)); if (k === 1 && !a.intro) fail('the opening does not play', JSON.stringify(a)); await fr(k).evaluate(() => window.__stage.hurry(4));
      await until(k, () => window.__boot.covered() < 0, 3000, 'the still picture stays'); await until(k, () => window.__stage.S.settled, 240000, 'the page turn does not end'); const c = await fr(k).evaluate(() => { const c = window.__count; return { link: c.link, tex: c.tex, buf: c.buf, gaps: c.gaps.slice(2), what: c.what }; }); rows.push([k, c]); if (c.link || c.tex || c.buf) work.push(`${k}: ${c.link} programs, ${c.tex} textures, ${c.buf} buffers (${[...new Set(c.what)].slice(0, 5).join(', ')})`);
      await fr(k).evaluate(k => { const s = window.__stage; s.sharp(1.5); if (window.__user) { for (const x in s.S.user) delete s.S.user[x]; Object.assign(s.S.user, JSON.parse(window.__user)); } /* what comes by itself some seconds after the arrival is not in the still */ s.S.px = s.S.py = 0; s.S.time = 100; s.at({ scene: k }); s.draw(); }, k); await wait(120); pics.push([`slide ${k}`, await grab(k, 'p' + k + '_' + rows.length), k]); await fr(k).evaluate(() => { window.__stage.sharp(.3); window.__stage.resume(); }); return ms;
    };
    const ahead = async k => { await P.evaluate(k => make(k), k); await born(k); if (!await until(k, () => window.__boot && window.__boot.isReady, 240000, 'does not get ready while it is hidden')) return; const i = await st(k); secs.push(await fr(k).evaluate(() => (performance.now() - window.__boot.started) / 1000)); if (i.failed || i.gaveUp) fail(`slide ${k} gave up:`, i.failed); if (i.left > 1) fail(`slide ${k}: ${i.left} parts are not drawn ahead`); };
    await enter(1, () => P.evaluate(w => size(1, w), SHOW));
    for (let k = 2; k <= N; k++) { await ahead(k); await P.evaluate(([k, w]) => size(k, w), [k, SHOW * 1]); await wait(180); s = await st(k); if (s.covered !== k - 1) fail(`slide ${k} waits with picture ${s.covered}, not ${k - 1}`); await enter(k, () => P.evaluate(k => { vis(k, 1); vis(k - 1, 0); }, k)); }
    // back to the editing view, and a second show from the start
    await P.evaluate(([N]) => { vis(N, 0); size(N, 963); }, [N]); await wait(150); await P.evaluate(([N]) => { size(N, 965); vis(N, 1); }, [N]); await wait(250); s = await st(N); if (s.state !== 'edit' || s.covered !== N || s.active) fail('back in the editing view the last slide should rest', JSON.stringify(s));
    await P.evaluate(N => { vis(N, 0); }, N); await enter(1, () => P.evaluate(() => vis(1, 1)));
    // a slide that nobody saw coming (a jump): its page starts while it is on the screen
    { const k = Math.min(N, 5); await P.evaluate(([k, w]) => { F[k].remove(); make(k); size(k, w); }, [k, SHOW]); await wait(100); await born(k); await P.evaluate(k => { vis(1, 0); vis(k, 1); }, k); await until(k, () => window.__stage && window.__stage.S.active && window.__boot.covered() < 0, 240000, 'does not come to life after a jump'); s = await st(k); if (s.scene !== k || s.failed) fail('after a jump', JSON.stringify(s)); }
    const d = diff(pics.map(([, f, k, w]) => [f, still(k, T, w)]), 1); pics.forEach(([n, f, k, w], i) => { if (d[i][1] > 45 || d[i][0] > 6) { const o = path.join(OUT, 'diff'); fs.mkdirSync(o, { recursive: true }); fs.copyFileSync(f, path.join(o, `${k}-show.png`)); fs.copyFileSync(still(k, T, w), path.join(o, `${k}-still.png`)); fail(`${n} is not the picture of the web version: ${d[i][0].toFixed(1)}%, most of it near x ${d[i][2]}, y ${d[i][3]} (.build/diff/${k}-show.png)`); } });
    const num = l => { const s = [...l].sort((a, b) => a - b); return s.length ? `${s[s.length >> 1].toFixed(0)}/${s[s.length - 1].toFixed(0)}` : '-'; };
    console.log(`  Mac: ${N} pages, each ready ${Math.min(...secs).toFixed(1)} to ${Math.max(...secs).toFixed(1)} s after its start, hidden (software renderer); pictures in ms, usual/longest: ${rows.map(([k, c]) => k + ' ' + num(c.gaps)).join(', ')}`);
    if (work.length) console.log('  look Mac: work left for the moment of movement: ' + work.join('; ')); else console.log('  ok   Mac: nothing is compiled, uploaded or allocated while a page turns');
    const e = [...new Set(B.errs)].filter(x => !/GPU stall|ReadPixels/.test(x)); if (e.length) fail('errors in the pages:\n' + e.slice(0, 5).join('\n'));
  } finally { await B.close(); srv.close(); fs.rmSync(T, { recursive: true, force: true }); }
  console.log(bad ? `MAC SHOW: ${bad} problem(s)` : `MAC SHOW: every slide takes over from the one before, in the editing view the pages rest (${N} slides, a second show, a jump)`); if (bad) process.exitCode = 1;
}
/** the still of slide k in the size of the simulated Mac show */
const still = (k, T, w = 961) => { const f = path.join(T, `still${k}-${w}.png`); if (!fs.existsSync(f)) { const r = spawnSync('python3', ['-c', `import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert('RGB').resize((int(sys.argv[3]), 541 if sys.argv[3] == '961' else 540), Image.LANCZOS).crop((0, 0, int(sys.argv[3]), 540)).save(sys.argv[2])`, path.join(OUT, 'posters', k + '.jpg'), f, String(w)], { encoding: 'utf8' }); if (r.status) die(r.stderr); } return f; };
async function clip() {
  const out = args[0] || die('which file?'), fps = +opt('fps', 24), w = +opt('w', 960), what = opt('what', 'intro'), B = await browser(w, Math.round(w * 9 / 16)), T = tmpdir();
  try {
    const inf = await openWeb(B, +opt('res', 1)), D = await durs(B); let n = 0, time = 100; const hold = +opt('hold', 1);
    const run = async (q, dur) => { for (let t = 0; t < dur; t += 1 / fps) { await seek(B, { ...q, t, time }); await B.page.screenshot({ path: path.join(T, `v${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }); } time += dur; };
    if (what === 'intro' || what === 'all') await run({ scene: 1, intro: true }, inf.introDur + hold);
    if (what === 'all') for (let a = 1; a < inf.total; a++) await run({ scene: a + 1, from: a }, D[`${a}>${a + 1}`] + hold); else for (const m of what.matchAll(/(\d+)-(\d+)/g)) await run({ scene: +m[2], from: +m[1] }, D[`${m[1]}>${m[2]}`] + hold); // --what 7-8,8-9: only these page turns
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(T, 'v%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', opt('crf', '23'), '-preset', 'slow', '-movflags', '+faststart', out], { encoding: 'utf8' }); if (r.status) die(r.stderr); console.log(`wrote ${out}: ${n} pictures, ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
  } finally { await B.close(); fs.rmSync(T, { recursive: true, force: true }); }
}
function create() {
  if (fs.existsSync(path.join(DIR, 'deck.json'))) die('there is a deck already'); fs.mkdirSync(SRC, { recursive: true });
  fs.copyFileSync(path.join(HERE, 'kit', 'stage.js'), path.join(SRC, 'stage.js'));
  for (const f of ['deck.json', 'src/index.html', 'src/style.css', 'src/main.js']) fs.copyFileSync(path.join(HERE, 'kit', 'blank', f), path.join(DIR, f)); console.log('new deck in', DIR);
}
const known = async () => { const hash = await build(true); let k = null; try { k = JSON.parse(fs.readFileSync(path.join(OUT, 'pre.json'), 'utf8')).hash; } catch { } if (k !== hash) await record(hash); };
const C = { new: create, build: () => build(false), record: known, stills: () => pack(true), shot, touch, film, check, cost, pack: () => pack(false), clip, show: () => { const c = cfg(), a = [path.join(DIR, (c.file || path.basename(DIR)) + '.pptm'), c.pages.length]; return opt('only') === 'mac' ? showMac(...a) : opt('only') === 'windows' ? show(...a) : Promise.all([show(...a), showMac(...a)]); } };
if (!C[cmd]) die('unknown command ' + cmd); await C[cmd]();
