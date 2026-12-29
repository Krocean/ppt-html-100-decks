/* boot.js : the first thing a page does.
 *
 * A picture is on the screen at once: before the opening its first moment, everywhere else the finished slide. The heavy
 * part (the script of the deck, WebGL, the shader programs) starts after that picture has been painted, and never where
 * nobody would see it: not in the editing view of PowerPoint while somebody works there, and not behind a page turn that
 * is still running.
 *
 * window.__wow: { mode, page, total, step, wait, bg }     window.__stills: { 0: first moment of the opening, 1: slide 1, ... }
 *   web    index.html: all scenes in one document, it turns the pages itself
 *   one    PowerPoint for Windows: one page for the whole show. The area of slide n is (n - 1) * step pixels taller than
 *          the slide, so the height of the window tells the slide. Nothing is loaded or swapped when a slide is turned.
 *   block  PowerPoint for Mac: every slide has its own browser view that hears nothing from the others
 */
(function () {
  var D = window.__wow || {}, doc = document, MODE = D.mode || 'web', STEP = D.step || 8, N = D.total || 9, pinned = MODE !== 'web', OFFICE = !!(window.chrome && window.chrome.webview);
  var now = function () { return performance.now(); }, hidden = function () { return doc.visibilityState === 'hidden'; };
  var bytes = function (t) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(t); var s = atob(t), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  var IH = Object.getOwnPropertyDescriptor(window, 'innerHeight') || Object.getOwnPropertyDescriptor(Window.prototype, 'innerHeight');
  var rawH = function () { return IH && IH.get ? IH.get.call(window) : window.innerHeight; };
  var B = window.__boot = { t0: now(), mode: MODE, page: D.page || 0, now: -1, started: 0, first: null, gaveUp: false, alive: false };
  /** size of the window in CSS px, as exact as the browser says it */
  B.view = function () { var v = window.visualViewport, w = window.innerWidth, h = rawH(); if (v && Math.abs(v.scale - 1) < .001 && Math.abs(v.width - w) < 1.5 && Math.abs(v.height - h) < 1.5) { w = v.width; h = v.height; } return { w: w, h: h }; };
  /** one page for the whole show: the number of the slide on the screen, 0 = cannot be read (the window is still being made) */
  B.slide = function () { var s = B.view(); if (s.w < 40 || s.h < 20) return 0; var i = (s.h - s.w * .5625) / STEP - .06, k = Math.round(i); return k < 0 || k >= N || Math.abs(i - k) > .47 ? 0 : k + 1; };
  // the pages of a deck work with a window of the shape of the slide; what is taller than that is not theirs
  if (pinned) try { Object.defineProperty(window, 'innerHeight', { configurable: true, get: function () { return Math.round(window.innerWidth * .5625); } }); } catch (e) { }

  /* ---------- the fonts of a page in PowerPoint for Mac ----------
   * Its policy refuses every font that comes from an address, also from one inside the page (font-src): the texts would stand there in the fonts of the system. A font made out of its bytes asks for no address. */
  (window.__fonts || []).forEach(function (x) { try { var f = new FontFace(x.f, bytes(x.d).buffer, x.o); doc.fonts.add(f); f.load().catch(function (e) { console.error('font ' + x.f + ': ' + e); }); } catch (e) { console.error('font ' + x.f + ': ' + e); } });
  window.__fonts = null;

  /* ---------- the still picture over everything ---------- */
  var box = doc.createElement('div'), pics = {}, gone = 0, swap = 0, bar = null, part = 0;
  box.id = '__cover'; doc.body.appendChild(box);
  box.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:' + (pinned ? '56.25vw' : '100vh') + ';z-index:99999;overflow:hidden;pointer-events:none;background:' + (D.bg || '#000');
  /** the picture of a slide, taken apart once and kept: it has to be there without a wait */
  var pic = function (k) { var i = pics[k], s = window.__stills && window.__stills[k]; if (i || !s) return i; i = pics[k] = doc.createElement('img'); i.alt = ''; i.decoding = 'sync'; i.src = s; i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:' + (pinned ? 'fill' : 'contain'); if (MODE === 'block') { i.style.willChange = 'transform'; if (i.decode) i.decode().catch(function () { }); } return i; }; // (a picture that is a layer of its own is not painted, it is handed on as it is)
  var only = function (i) { while (box.firstChild && box.firstChild !== i) box.removeChild(box.firstChild); while (i && i.nextSibling) box.removeChild(i.nextSibling); };
  /** show the still of slide k (0: the first moment of the opening); ms: how long it takes to come */
  B.cover = function (k, ms) {
    var i = pic(k); if (!i) return false; clearTimeout(gone); clearTimeout(swap); var had = B.now >= 0, same = B.now === k; B.now = k; box.style.display = '';
    if (same) { box.style.transition = 'none'; box.style.opacity = 1; return true; }
    if (ms && had) {                                    // over the one that is there
      i.style.transition = 'none'; i.style.opacity = 0; box.appendChild(i); box.style.transition = 'none'; box.style.opacity = 1; i.getBoundingClientRect(); i.style.transition = 'opacity ' + ms + 'ms ease-out'; i.style.opacity = 1; swap = setTimeout(function () { only(i); }, ms + 60);
      return true;
    }
    i.style.transition = 'none'; i.style.opacity = 1; box.appendChild(i); only(i); box.style.transition = 'none';
    if (ms) { box.style.opacity = 0; box.getBoundingClientRect(); box.style.transition = 'opacity ' + ms + 'ms ease-out'; } box.style.opacity = 1; return true;
  };
  B.uncover = function (ms) {
    if (bar) { bar.style.opacity = 0; } if (B.now < 0) return; B.now = -1; clearTimeout(gone); clearTimeout(swap);
    var end = function () { box.style.display = 'none'; only(null); }; if (!ms) return end();
    box.style.transition = 'opacity ' + ms + 'ms ease-in-out'; box.style.opacity = 0; gone = setTimeout(end, ms + 40);
  };
  /** the still that is on the screen, -1 = none */
  B.covered = function () { return B.now; };
  /** a hairline at the lower edge tells how far the start is; a short start shows none */
  B.progress = function (u) {
    part = Math.max(part, u); if (MODE === 'block' && (D.page > 1 || !B.state || B.state() !== 'show') || B.now < 0 || B.gaveUp) return;
    if (!bar) { if (now() - B.t0 < 750) return; bar = doc.createElement('div'); bar.style.cssText = 'position:fixed;left:0;width:100vw;height:2px;top:calc(' + (pinned ? '56.25vw' : '100vh') + ' - 2px);z-index:100001;pointer-events:none;background:#fff;mix-blend-mode:difference;opacity:0;transform:scaleX(0);transform-origin:0 0;transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .4s'; doc.body.appendChild(bar); bar.getBoundingClientRect(); }
    bar.style.opacity = .55; bar.style.transform = 'scaleX(' + part + ')';
  };
  if (pinned) { var rim = B.rim = doc.createElement('div'); rim.style.cssText = 'position:fixed;left:0;right:0;top:56.25vw;bottom:0;z-index:100000;background:#000;pointer-events:none'; doc.body.appendChild(rim); }

  /* ---------- when the heavy part starts ---------- */
  /** the deck cannot run here: the finished slides stand there as pictures, and the slides can still be turned */
  B.fail = function (e) { if (B.gaveUp) return; B.gaveUp = true; if (e) console.error(e); if (bar) bar.style.opacity = 0; var k = MODE === 'block' ? D.page : MODE === 'one' ? B.slide() || 1 : B.at || 1; if (MODE !== 'block' || !hidden()) B.cover(k, 300); };
  var asked = false, wait = function (f, ms) { return setTimeout(f, ms); };
  /** do f as soon as the page may be busy (see block) */
  B.quiet = function (f) { f(); };
  var run = function () {
    if (B.started) return; if (!B.whole) { B.came = function () { B.quiet(run); }; return; } // (the page is still on its way in: its script is a long text that comes in pieces, and only the line after it knows that all of it is there)
    B.started = now(); B.progress(.06);
    var go = function () { try { window.__app(); B.progress(.14); } catch (e) { B.fail(e); } };
    if (window.__app) return go();
    var z = doc.getElementById('__z'), a;       // the page of a block carries the script compressed: PowerPoint for Mac takes longer over a large page
    try { a = bytes(z.textContent); z.remove();
      var u = new DecompressionStream('gzip'), w = u.writable.getWriter(); w.write(a).catch(function () { }); w.close().catch(function () { }); // (not by way of a Blob: its bytes would travel through another process and back)
      new Response(u.readable).text().then(function (t) { B.quiet(function () { var t0 = now(), e = doc.createElement('script'); e.textContent = t; doc.head.appendChild(e); go(); B.work = now() - t0; }); }).catch(B.fail);
    } catch (e) { B.fail(e); }
  };
  /** after the still has been painted (a hidden page paints nothing: then at once) */
  B.run = function () {
    if (asked) return; asked = true; var once = 0, go = function () { if (!once) { once = 1; wait(function () { B.quiet(run); }, 0); } }, painted = function () { if (hidden()) return go(); requestAnimationFrame(function () { requestAnimationFrame(go); }); wait(go, 350); };
    if (MODE !== 'one') return painted();
    // PowerPoint for Windows puts the page on the screen as soon as it says that its fonts are there: that first, then the work
    var f = 0, on = function () { if (!f) { f = 1; wait(painted, 30); } }; try { Promise.all([].map.call(Array.from(doc.fonts), function (x) { return x.load().catch(function () { }); })).then(on, on); } catch (e) { on(); } wait(on, 700);
  };
  B.start = function () {
    if (MODE === 'block') return block(); if (/[?&]qa\b/.test(location.search)) { box.style.display = 'none'; B.run(); return; }
    var k = MODE === 'one' ? B.slide() || 1 : Math.min(N, Math.max(1, parseInt((location.hash || '').slice(1), 10) || 1)); B.at = k; B.first = k === 1 ? 'intro' : String(k);
    window.addEventListener('pptshow', function () { B.shown = true; }); window.addEventListener('ppthide', function () { B.shown = false; }); // the show may begin before the deck itself is there to hear it
    B.cover(k === 1 ? 0 : k, 0) || B.cover(k, 0); if (MODE === 'one') window.addEventListener('resize', function () { var n = B.slide(); if (n && (B.gaveUp || !B.alive)) { if (n !== 1) B.first = String(n); B.cover(n === 1 && !B.gaveUp && pics[0] ? 0 : n, B.gaveUp ? 200 : 0); } });
    window.addEventListener('error', function (e) { if (!B.alive && B.started) B.fail(e.error || e.message); }); B.run();
  };

  /* ---------- PowerPoint for Mac ----------
   * A block lives in two places. In the editing view it shows the finished still of its slide and rests. In the slide show it takes over the picture of the
   * slide before and moves on from there, every time it comes up: a page that was seen once stays alive until the file is closed, also from one show to the
   * next. PowerPoint does not say where the page is. What tells it is the size: PowerPoint makes a block (960 z + 2) / z points wide, z cut after two digits,
   * and in the show z is the screen divided by the slide. A page that was loaded during a show also sees a screen without menu bar and dock. */
  function block() {
    var k = D.page, prev = k - 1, state = '', last = 0, rest = 0, born = 0, late = false, T = {}, dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches, desk = dark ? '#1f1f1f' : '#f5f5f5', m0 = null;
    var full = screen.width > 0 && !screen.availTop && !screen.availLeft && screen.availHeight === screen.height && screen.availWidth === screen.width;
    var after = function (n, ms, f) { clearTimeout(T[n]); T[n] = wait(f, ms); }, off = function (n) { clearTimeout(T[n]); };
    /* A page that is busy in the moment in which it comes to the screen for the first time may never get a picture again: WebKit drops the first signal of the screen as long as the page has not
     * been idle once, and waits for ever for the answer to it. So a page that comes up for the first time does nothing that takes time until it has got its first picture. */
    var fresh = true, met = false, line = [], turn = 0;
    var awake = function () { if (!fresh) return; fresh = false; var l = line; line = []; l.forEach(function (f) { f(); }); };
    var meet = function () { if (met || hidden()) return; met = true; B.met = now(); requestAnimationFrame(awake); wait(awake, 700); };
    /* The same loss without any work of the page: its first painting takes long, and where WebKit asks for the next picture in the middle of it, the signals of that time come before it listens. A request that waits
     * already while nobody sees the page is passed on in the very moment in which the page comes up, before anything is painted. So one always waits. */
    var ask = function () { requestAnimationFrame(function () { if (hidden()) return ask(); meet(); awake(); }); }; if (hidden()) ask();
    B.fresh = function () { return fresh && !hidden(); }; B.quiet = function (f) { if (fresh && !hidden()) { meet(); line.push(f); } else f(); };
    var on = function (what, ms) { var me = ++turn; B.quiet(function () { if (me === turn && state === 'show') B.on(what, ms); }); };
    var fits = function (w, sw, sh, e) { var z = Math.min(sw / 960, sh / 540), f = Math.floor(z * 100 + 1e-6) / 100; return w > 960.3 && Math.abs(w - (960 * z + e) / f) < .05; }; // (960 itself is the width in the editing view)
    /** is a page of this width in the show? 0 no, 1 yes, 2 perhaps */
    var where = function (w) {
      if (OFFICE) return window.outerWidth >= .8 * screen.width || window.outerHeight >= .8 * screen.height ? 1 : 0; // PowerPoint for Windows with macros blocked
      var first = full && !born && w > 960.3; if (first) born = w; // loaded during a show: its first size is that of the show
      if (first || full && Math.abs(born - w) < .05 || fits(w, screen.width, screen.height, 2) || fits(w, screen.width, screen.height, 1) || fits(w, screen.width, screen.height, 0)) return 1;
      // seen in the editing view with another size before: now it may be on a second screen, of which the page does not know the size yet
      return rest && Math.abs(rest - w) > .05 && [1024, 1280, 1360, 1366, 1440, 1600, 1680, 1920, 2048, 2560, 3840].some(function (s) { return fits(w, s, 1e5, 2); }) ? 2 : 0;
    };
    var enter = function (ms) {                         // in the show; ms: how long the picture of the slide before takes to come
      state = 'show'; late = false; B.rim.style.background = '#000'; ['run', 'ahead', 'late'].forEach(off); B.cover(prev, ms);
      if (B.isReady) { on('enter', ms); return; }
      B.run(); after('late', k > 1 ? 900 : 15000, function () { if (state === 'show' && !B.isReady) { late = true; B.cover(k, 420); } });
    };
    var settle = function () {                          // in the editing view
      var was = state; state = 'edit'; turn++; off('late'); off('ahead'); B.rim.style.background = desk; B.cover(k, 0); if (was === 'show' && B.on) B.on('hide');
      if (!OFFICE) after('run', k > 1 ? 1800 : 900, B.run); // while nobody waits for it: then the show starts at once
    };
    var look = function () {
      if (hidden()) return; meet(); var w = B.view().w; if (w < 40) { after('size', 60, look); return; } var same = Math.abs(w - last) < .05, at = where(w), in_ = function () { enter(B.now === k ? 260 : 0); }; last = w; off('doubt');
      if (at === 2 && state === 'edit') { after('doubt', 450, function () { if (!hidden() && Math.abs(B.view().w - w) < .05) in_(); }); return; }
      if (at) { if (state !== 'show' || !same) in_(); } else { rest = w; if (state !== 'edit') settle(); }
    };
    var leave = function () { if (!state) return; state = ''; turn++; ['late', 'run', 'size', 'doubt'].forEach(off); B.cover(prev, 0); if (B.on) B.on('hide'); };
    B.first = k === 1 ? 'intro' : prev + '>' + k; pic(prev); pic(k); B.state = function () { return state; };
    B.ready = function () { B.isReady = true; off('late'); if (state === 'show') on(late ? 'late' : 'enter', 0); };
    B.cover(full || !hidden() && where(B.view().w) ? prev : k, 0); B.rim.style.background = full ? '#000' : desk;
    doc.addEventListener('visibilitychange', function () { if (hidden()) leave(); else look(); });
    window.addEventListener('pptshow', look); window.addEventListener('ppthide', function () { if (hidden() || OFFICE && state === 'show') leave(); });
    window.addEventListener('resize', function () { if (hidden()) { if (B.view().w > 40 && full) { B.due = now(); if (!B.due0) B.due0 = B.due; B.run(); } return; } look(); [150, 500, 1200].forEach(function (ms) { after('again' + ms, ms, look); }); }); // (a hidden page that gets a size is about to come up)
    // where the pointer is on the page and on the screen tells how large the page is drawn: nearly as wide as the screen is no editing view
    window.addEventListener('pointermove', function (e) { if (state !== 'edit' || OFFICE) return; if (!m0) { m0 = [e.clientX, e.screenX]; return; } var d = e.clientX - m0[0]; if (Math.abs(d) < 60) return; var f = (e.screenX - m0[1]) / d; m0 = null; if (960 * f > .86 * screen.width) enter(260); }, true);
    window.addEventListener('pointerdown', function () { if (state === 'edit') enter(260); }, true); // somebody works with it in the editing view
    /* Loaded ahead, while the turn to the slide before (or the opening) is on the screen. The system lets a page that nobody sees work at full speed for one second after its load and puts it to rest after
     * three: so it begins at once and gets ready with as little as possible (stage.js: ahead). B.easy: until when something moves on the screen. */
    if (!hidden()) look(); else { B.easy = now() + (D.wait || 2500); B.run(); }
  }
})();
