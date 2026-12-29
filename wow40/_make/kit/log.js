/* log.js : only for tests in the real program (WOW_LOG=1): notes what happens to a page. It writes on the page only while nothing is being measured: text that changes is painted, and painting is what is measured. */
(function () {
  var B = window.__boot, el = null, L = [], seen = 0, r = Math.round, visits = 0, T = [], P = window.__wow.page, loud = false;
  var now = function () { return performance.now(); }, dark = function () { return document.visibilityState === 'hidden'; };
  var show = function () { if (!loud) return; if (!el) { el = document.createElement('pre'); el.style.cssText = 'position:fixed;left:4px;top:4px;z-index:200000;margin:0;padding:4px 6px;font:10px/1.2 Menlo,monospace;background:rgba(0,0,0,.8);color:#fff;white-space:pre-wrap;pointer-events:none;width:560px;box-sizing:border-box'; document.body.appendChild(el); } el.style.display = ''; el.textContent = L.join('\n'); };
  var put = function (s) { var d = new Date(), p = function (x, n) { return ('00' + x).slice(-n); }; L.push(p(d.getMinutes(), 2) + ':' + p(d.getSeconds(), 2) + '.' + p(d.getMilliseconds(), 3) + ' +' + r(now()) + ' ' + s); if (L.length > 34) L.splice(1, 1); show(); };
  var size = function () { return B.view().w.toFixed(1) + 'x' + B.view().h.toFixed(0); }, S = function () { return window.__stage; };
  put('PAGE ' + P + ' wait ' + window.__wow.wait + ' ' + document.visibilityState + ' screen ' + screen.width + 'x' + screen.height + ' view ' + size());
  var state = function () { var s = S(); return s ? 'scene ' + s.S.scene + ' t ' + s.S.t.toFixed(2) + ' n ' + s.stat.n + ' worst ' + r(s.stat.worst * 1000) + ' res ' + s.S.res.toFixed(2) + (s.tick ? ' ' + s.tick() : '') : 'no stage'; };
  ['uncover', 'run', 'fail'].forEach(function (k) { var f = B[k]; B[k] = function (a, b) { if (k !== 'run' || !B.started) put(k + (a === undefined ? '' : ' ' + String(a && a.stack || a).slice(0, 200))); return f.apply(B, arguments); }; });
  var prog = B.progress; B.progress = function (u) { if (u < .5) put(u < .1 ? 'heavy part starts' : u < .4 ? 'script is there' : 'init is done'); return prog.apply(B, arguments); };
  var on = null, rd = null; Object.defineProperty(B, 'on', { configurable: true, get: function () { return on; }, set: function (f) { on = function (w, ms) { put('stage ' + w + ' ' + (ms || 0)); var x = f(w, ms); return x; }; } });
  Object.defineProperty(B, 'ready', { configurable: true, get: function () { return rd; }, set: function (f) { rd = function () { var i = S().info(); put('READY after ' + r(now() - B.started) + ' ms, ' + document.visibilityState + ', res ' + i.res + ' left ' + i.left + ' linked ' + i.linked + '/' + i.extra + ' cost ' + JSON.stringify(S().stat.cost || '') + ' ink ' + JSON.stringify(S().stat.ink || '') + (i.failed ? ' FAILED ' + i.failed.slice(0, 160) : '')); return f(); }; } });
  var ch = new MessageChannel(), at = 0, ping = 0, gm = []; ch.port1.onmessage = function () { var t = now(); if (t - at > 45) gm.push(r(at - seen) + '>' + r(t - seen)); at = t; if (t < ping) setTimeout(function () { ch.port2.postMessage(0); }, 4); };
  document.addEventListener('visibilitychange', function () {
    var v = document.visibilityState; T.forEach(clearTimeout); T = []; loud = false; if (v === 'hidden') { put(v + ' ' + size() + ' ' + state()); if (el) el.style.display = 'none'; return; }
    if (el) el.style.display = 'none'; put(v + ' ' + size() + ' focus ' + document.hasFocus());
    var t0 = seen = now(), me = ++visits, n0 = S() ? S().stat.n : 0, moved = 0, last = t0, gr = [], gs = [], first = []; if (S()) S().stat.worst = 0;
    requestAnimationFrame(function f() { var t = now(); if (me !== visits || t - t0 > 2600) return; if (last === t0) put('  first rAF after ' + r(t - t0) + ' ms'); else if (t - last > 50) gr.push(r(last - t0) + '>' + r(t - t0)); last = t; requestAnimationFrame(f); }); // the gaps between two pictures, and whether the page itself could work in them
    at = t0; ping = t0 + 2500; gm = []; ch.port2.postMessage(0);
    var sn = n0, st = t0, poll = setInterval(function () { if (me !== visits || now() - t0 > 2600) return clearInterval(poll); var s = S(); if (!s || s.stat.n === sn) return; if (first.length < 12) first.push(r(now() - t0)); if (s.stat.n > sn + 1 || moved) { if (!moved) { moved = 1; put('  moves after ' + r(now() - t0) + ' ms'); } else if (now() - st > 60) gs.push(r(st - t0) + '>' + r(now() - t0)); } sn = s.stat.n; st = now(); }, 8);
    [400, 1000, 2000].forEach(function (ms) { T.push(setTimeout(function () { var s = S(), n = s ? s.stat.n : 0; put('  +' + ms + ' ms: ' + r((n - n0) / (now() - t0) * 1000) + ' pictures/s; ' + state()); }, ms)); });
    T.push(setTimeout(function () { put('  pictures at ' + first.join(' ')); put('  gaps: raf ' + gr.join(' ') + ' | scripts ' + gm.join(' ') + ' | stage ' + gs.join(' ')); }, 2700));
    T.push(setTimeout(function () { var s = S(), n = s ? s.stat.n : 0; loud = true; put('  +3500 ms: ' + r((n - n0) / (now() - t0) * 1000) + ' pictures/s; ' + state()); }, 3500));
  });
  ['resize', 'pptshow', 'ppthide', 'pointerdown', 'blur', 'focus'].forEach(function (k) { window.addEventListener(k, function () { put(k + ' ' + size() + (B.state ? ' [' + B.state() + ']' : '')); }, true); });
  window.addEventListener('error', function (e) { var m = String(e.message); if (/ResizeObserver loop|^Script error/.test(m)) return; put('ERROR ' + m.slice(0, 160)); }, true);
})();
