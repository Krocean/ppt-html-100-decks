/* Deck 087 shared model, storage, formatting, and probe helpers */
var NS = "d087.", mem = {};
function shGet(k, d) { try { var v = localStorage.getItem(NS + k); if (v !== null) { return JSON.parse(v); } } catch (e) { } return mem.hasOwnProperty(k) ? mem[k] : d; }
function shSet(k, v) { mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { } }
function shDel(k) { delete mem[k]; try { localStorage.removeItem(NS + k); } catch (e) { } }

(function () {
  "use strict";
  if (!window.__ihErr) { window.__ihErr = []; }

  var C = {
    A0: 36, A1: 100, GAP: 2,
    KID_AGE: 4, KID_LAST: 21,
    K2_YEARS: 22, K2_AMT: 60,
    CARE_YEARS: 5, CARE_AMT: 150,
    HOME_FROM: 65, INS_LAST: 56, INS_COV: 70, PEN_FROM: 65
  };

  var DEF = {
    now: {
      w1: 440, w2: 380, ret1: 57, ret2: 60,
      live: 420, kid: 90, loan: 145, loanEnd: 56,
      cash: 8000, pen1: 85, pen2: 75
    },
    as: { ror: 30, inf: 20, after: 90 },
    ev: {
      kid2: { on: 0, age: 40 },
      retire: { on: 0, age: 55, who: 1 },
      care: { on: 0, age: 58 }
    },
    lv: {
      cut: { on: 0, amt: 30 },
      home: { on: 0, amt: 100 },
      ins: { on: 0, amt: 8 }
    }
  };

  var RNG = {
    now: {
      w1: { min: 0, max: 1500, step: 10 },
      w2: { min: 0, max: 1500, step: 10 },
      ret1: { min: 45, max: 70, step: 1 },
      ret2: { min: 45, max: 70, step: 1 },
      live: { min: 100, max: 1000, step: 10 },
      kid: { min: 0, max: 300, step: 5 },
      loan: { min: 0, max: 500, step: 5 },
      loanEnd: { min: 36, max: 75, step: 1 },
      cash: { min: 0, max: 100000, step: 500 },
      pen1: { min: 0, max: 300, step: 5 },
      pen2: { min: 0, max: 300, step: 5 }
    },
    as: {
      ror: { min: 0, max: 60, step: 5 },
      inf: { min: 0, max: 40, step: 5 },
      after: { min: 60, max: 100, step: 5 }
    },
    ev: {
      kid2: { min: 37, max: 45, step: 1 },
      retire: { min: 40, max: 60, step: 1 },
      care: { min: 40, max: 80, step: 1 }
    },
    lv: {
      cut: { min: 10, max: 100, step: 10 },
      home: { min: 50, max: 200, step: 10 },
      ins: { min: 3, max: 20, step: 1 }
    }
  };

  var ORDER = ["kid2", "retire", "care"];

  function comma(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function isIntIn(v, min, max) {
    return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= min && v <= max;
  }

  function run(now, as, ev, lv) {
    var C = D87.C, r10 = as.ror - as.inf, bal = {}, a, h, w1, w2, inc, out, liv, c, prev, dep = 0, peak = now.cash, lastWork = 0;
    var s1 = (ev.retire.on && ev.retire.who === 1) ? ev.retire.age : 999, s2 = (ev.retire.on && ev.retire.who === 2) ? ev.retire.age : 999;
    bal[C.A0] = now.cash;
    for (a = C.A0 + 1; a <= C.A1; a++) {
      h = a - C.GAP;
      w1 = (a <= now.ret1 && a < s1); w2 = (h <= now.ret2 && a < s2);
      if (w1 || w2) { lastWork = a; }
      inc = 12 * ((w1 ? now.w1 : 0) + (w2 ? now.w2 : 0) + (a >= C.PEN_FROM ? now.pen1 : 0) + (h >= C.PEN_FROM ? now.pen2 : 0));
      if (lv.home.on && a >= C.HOME_FROM) { inc += 12 * lv.home.amt; }
      liv = now.live - (lv.cut.on ? lv.cut.amt : 0); if (liv < 0) { liv = 0; }
      out = 12 * liv * ((a <= now.ret1 || h <= now.ret2) ? 100 : as.after) / 100;
      if (C.KID_AGE + (a - C.A0) <= C.KID_LAST) { out += 12 * now.kid; }
      if (a <= now.loanEnd) { out += 12 * now.loan; }
      if (ev.kid2.on && a >= ev.kid2.age && a < ev.kid2.age + C.K2_YEARS) { out += 12 * C.K2_AMT; }
      if (ev.care.on && a >= ev.care.age && a < ev.care.age + C.CARE_YEARS) { c = 12 * C.CARE_AMT; if (lv.ins.on) { c = c * (100 - C.INS_COV) / 100; } out += c; }
      if (lv.ins.on && a <= C.INS_LAST) { out += 12 * lv.ins.amt; }
      prev = bal[a - 1];
      bal[a] = Math.round(prev + (prev > 0 ? prev * r10 / 1000 : 0) + inc - out);
      if (!dep && bal[a] < 0) { dep = a; }
      if (bal[a] > peak) { peak = bal[a]; }
    }
    return { bal: bal, dep: dep, end: bal[C.A1], peak: peak, lastWork: lastWork };
  }

  function won(v) {
    var n = Math.round(Math.abs(v));
    if (n === 0) { return "0원"; }
    var eok = Math.floor(n / 10000), man = n % 10000;
    if (eok && man) { return comma(eok) + "억 " + comma(man) + "만 원"; }
    if (eok) { return comma(eok) + "억 원"; }
    return comma(man) + "만 원";
  }

  function axis(v) {
    if (v < 10000) { return comma(v) + "만"; }
    return (v / 10000).toFixed(2).replace(/\.?0+$/, "") + "억";
  }

  function top(peak, share) {
    var need = Math.max(peak, 0) / share;
    var mults = [1, 2, 2.5, 5], k, i, step;
    for (k = 3; k < 15; k++) {
      var pow = Math.pow(10, k);
      for (i = 0; i < mults.length; i++) {
        step = mults[i] * pow;
        if (step * 4 >= need) { return step * 4; }
      }
    }
    return 4000;
  }

  function evKey(ev) {
    var p = [];
    if (ev.kid2.on) { p.push("k" + ev.kid2.age); }
    if (ev.retire.on) { p.push("r" + ev.retire.age + "." + ev.retire.who); }
    if (ev.care.on) { p.push("c" + ev.care.age); }
    return p.length ? p.join(" ") : "-";
  }

  function asKey(as) {
    return (as.ror / 10).toFixed(1) + "/" + (as.inf / 10).toFixed(1) + "/" + as.after;
  }

  function lvKey(lv) {
    var p = [];
    if (lv.cut.on) { p.push("cut" + lv.cut.amt); }
    if (lv.home.on) { p.push("home" + lv.home.amt); }
    if (lv.ins.on) { p.push("ins" + lv.ins.amt); }
    return p.length ? p.join("+") : "-";
  }

  function eff(offDep, onDep) {
    if (!offDep && !onDep) { return "이미 남습니다"; }
    if (offDep && !onDep) { return "100세 너머로"; }
    if (!offDep && onDep) { return "100세 안으로"; }
    if (onDep > offDep) { return "+" + (onDep - offDep) + "년"; }
    if (onDep < offDep) { return "\u2212" + (offDep - onDep) + "년"; }
    return "그대로";
  }

  function tail(r) {
    if (r.dep) { return "100세까지 " + (101 - r.dep) + "년이 빕니다."; }
    if (r.end === 0) { return "100세에 남는 돈이 0원입니다."; }
    return "100세에 " + won(r.end) + "이 남습니다.";
  }

  function fixNow(o) {
    var out = {}, k, r;
    var ok = o && typeof o === "object";
    for (k in DEF.now) {
      if (DEF.now.hasOwnProperty(k)) {
        r = RNG.now[k];
        out[k] = (ok && isIntIn(o[k], r.min, r.max)) ? o[k] : DEF.now[k];
      }
    }
    return out;
  }

  function fixAs(o) {
    var out = {}, k, r;
    var ok = o && typeof o === "object";
    for (k in DEF.as) {
      if (DEF.as.hasOwnProperty(k)) {
        r = RNG.as[k];
        out[k] = (ok && isIntIn(o[k], r.min, r.max)) ? o[k] : DEF.as[k];
      }
    }
    return out;
  }

  function fixEv(o) {
    var out = {}, i, id, src, r, item;
    var ok = o && typeof o === "object";
    for (i = 0; i < ORDER.length; i++) {
      id = ORDER[i];
      src = (ok && o[id] && typeof o[id] === "object") ? o[id] : {};
      r = RNG.ev[id];
      item = {
        on: src.on === 1 ? 1 : 0,
        age: isIntIn(src.age, r.min, r.max) ? src.age : DEF.ev[id].age
      };
      if (id === "retire") {
        item.who = src.who === 2 ? 2 : 1;
      }
      out[id] = item;
    }
    return out;
  }

  function fixLv(o) {
    var ids = ["cut", "home", "ins"], out = {}, i, id, src, r;
    var ok = o && typeof o === "object";
    for (i = 0; i < ids.length; i++) {
      id = ids[i];
      src = (ok && o[id] && typeof o[id] === "object") ? o[id] : {};
      r = RNG.lv[id];
      out[id] = {
        on: src.on === 1 ? 1 : 0,
        amt: isIntIn(src.amt, r.min, r.max) ? src.amt : DEF.lv[id].amt
      };
    }
    return out;
  }

  function replay(el, cls) {
    if (!el || (window.PH && PH.still && PH.still())) { return; }
    if (window.PH && PH.remove) {
      PH.remove(el, cls);
      void el.getBoundingClientRect();
      PH.add(el, cls);
    } else if (el.classList) {
      el.classList.remove(cls);
      void el.getBoundingClientRect();
      el.classList.add(cls);
    }
  }

  function clearDetail() {
    var items = [], issues = [], els, i, j, el, cs, r, a, b, ox, oy;
    els = document.querySelectorAll("[data-clear]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!el.textContent || !el.textContent.trim()) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") { continue; }
      r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      items.push({ el: el, r: r, id: el.id || el.tagName + ":" + el.textContent.trim().slice(0, 10) });
      if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) {
        issues.push("oob:" + (el.id || el.textContent.trim().slice(0, 12)));
      }
    }
    for (i = 0; i < items.length; i++) {
      a = items[i];
      for (j = i + 1; j < items.length; j++) {
        b = items[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) { continue; }
        ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (ox > 1 && oy > 1) {
          issues.push("ov:" + a.id + "&" + b.id + "(" + ox.toFixed(1) + "x" + oy.toFixed(1) + ")");
        }
      }
    }
    els = document.querySelectorAll("[data-fit]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!el.textContent || !el.textContent.trim()) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.scrollWidth > el.clientWidth + 1) {
        issues.push("fit:" + (el.id || el.textContent.trim().slice(0, 12)) + "(" + el.scrollWidth + ">" + el.clientWidth + ")");
      }
    }
    return issues;
  }

  var D87 = window.D87 = {
    C: C,
    DEF: DEF,
    RNG: RNG,
    ORDER: ORDER,
    comma: comma,
    run: run,
    won: won,
    axis: axis,
    top: top,
    evKey: evKey,
    asKey: asKey,
    lvKey: lvKey,
    eff: eff,
    tail: tail,
    fixNow: fixNow,
    fixAs: fixAs,
    fixEv: fixEv,
    fixLv: fixLv,
    replay: replay,
    clearDetail: clearDetail,

    tap: function (id) {
      var el = document.getElementById(id);
      if (!el) {
        if (!window.__ihErr) { window.__ihErr = []; }
        window.__ihErr.push("missing id: " + id);
        return;
      }
      el.click();
    },
    show: function () {
      window.dispatchEvent(new Event("ppthide"));
      window.dispatchEvent(new Event("pptshow"));
    },
    taps: function (s) {
      var ids = String(s).trim().split(/\s+/), i;
      for (i = 0; i < ids.length; i++) {
        if (ids[i]) { D87.tap(ids[i]); }
      }
    },
    t: function (id) {
      var el = document.getElementById(id);
      return el ? el.textContent : "?";
    },
    at: function (id, name) {
      var el = document.getElementById(id);
      if (!el) { return "?"; }
      var v = el.getAttribute(name);
      return v === null ? "?" : v;
    },
    has: function (id, cls) {
      var el = document.getElementById(id);
      return !!(el && el.classList && el.classList.contains(cls));
    },
    off: function (id) {
      var el = document.getElementById(id);
      return !!(el && el.disabled);
    },
    type: function (id, v) {
      var el = document.getElementById(id);
      if (!el) {
        if (!window.__ihErr) { window.__ihErr = []; }
        window.__ihErr.push("missing id: " + id);
        return;
      }
      el.value = String(v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    },
    err: function () {
      return " err=" + (window.__ihErr ? window.__ihErr.length : 0);
    },
    clear: function () {
      return "clear=" + clearDetail().length;
    }
  };
}());
