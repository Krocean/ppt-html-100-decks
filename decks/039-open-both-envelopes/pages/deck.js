/* 덱 039 공통 모듈 — 규칙 E39, 장 사이 공유 shGet/shSet/shDel, 확인 식 도우미 */
var E39 = (function () {
  var DATA = {
    co: "가름솔", me: "서나윤", ceo: "곽도현", hr: "임채원",
    meet: "2026년 12월 17일 목요일", meetShort: "2026. 12. 17.",
    now: 4800,
    band: { lo: 4500, mid: 5200, hi: 5900, n: 41 },
    axis: [4000, 7000],
    limit: [1000, 30000],
    target: 95,
    start: "2027년 1월",
    review: { d0617: "2027년 6월 17일 목요일", d0701: "2027년 7월 1일 목요일" }
  };
  var CASE = {
    apart: [5400, 5100], over: [5400, 5600], same: [5400, 5400], close: [5400, 5390],
    lowout: [3600, 3900], highout: [7400, 8200], wide: [30000, 1000], rev: [1000, 30000],
    one: [5400, 5401], edge: [7000, 4000]
  };
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function won(v) {
    v = Math.round(v);
    if (v === 0) { return "0원"; }
    var s = v < 0 ? "−" : ""; v = Math.abs(v);
    var e = Math.floor(v / 10000), r = v % 10000;
    if (e === 0) { return s + comma(r) + "만 원"; }
    return s + e + "억" + (r ? " " + comma(r) + "만" : "") + " 원";
  }
  function delta(v) { return v === 0 ? "지금 기본급과 같습니다" : "지금보다 " + (v > 0 ? "+" : "−") + won(Math.abs(v)); }
  function clean(t) {
    if (typeof t === "number") { t = String(t); }
    if (typeof t !== "string") { return null; }
    t = t.replace(/\s/g, "");
    if (!/^\d{1,5}$/.test(t)) { return null; }
    var v = Number(t);
    return (v >= DATA.limit[0] && v <= DATA.limit[1]) ? v : null;
  }
  function why(t) { t = String(t == null ? "" : t).replace(/\s/g, ""); return t === "" ? "empty" : (clean(t) === null ? "range" : ""); }
  function calc(m, c) {
    var kind = m > c ? "apart" : (m < c ? "over" : "same");
    return { m: m, c: c, kind: kind, gap: Math.abs(m - c), mid: Math.round((m + c) / 2), dm: m - DATA.now, dc: c - DATA.now };
  }
  function pos(v) {
    var a = DATA.axis, t = (v - a[0]) / (a[1] - a[0]);
    return { x: Math.round(80 + 1120 * Math.max(0, Math.min(1, t))), pin: t < 0 ? "lo" : (t > 1 ? "hi" : "") };
  }
  function options(p) {
    var raw = p.kind === "same" ? [["m", p.m, "같은 숫자"]]
      : p.kind === "apart" ? [["c", p.c, "회사의 숫자"], ["mid", p.mid, "가운데 값"], ["m", p.m, "제 숫자"]]
      : [["m", p.m, "제 숫자"], ["mid", p.mid, "가운데 값"], ["c", p.c, "회사의 숫자"]];
    var out = [], seen = {};
    raw.forEach(function (o) { if (o[0] !== "mid") { seen[o[1]] = 1; } });
    raw.forEach(function (o) { if (o[0] === "mid" && seen[o[1]]) { return; } out.push(o); });
    return out;
  }
  function plan(p, S) {
    var opts = options(p), base = null;
    opts.forEach(function (o) { if (o[0] === S.base) { base = o[1]; } });
    if (p.kind === "same") { base = p.m; }
    var rest = base === null ? null : Math.max(0, p.m - base);
    var bonus = rest === 0 ? "none" : S.bonus;
    var amt = (rest === null || bonus === "" || bonus === "none") ? 0 : (bonus === "half" ? Math.round(rest / 2) : rest);
    var left = rest === null ? null : rest - amt;
    var l1 = base === null ? "기본급은 아직 고르지 않았습니다." : DATA.start + "부터 기본급 " + won(base) + ".";
    var l2 = rest === null ? "성과급 조건은 기본급을 고른 뒤에 정합니다."
      : rest === 0 ? "남는 간격이 없어 성과급 조건은 두지 않습니다."
      : bonus === "" ? "성과급 조건은 아직 고르지 않았습니다."
      : bonus === "none" ? "성과급 조건은 두지 않습니다."
      : "2027년 계약 갱신율 " + DATA.target + "% 이상이면 성과급 " + won(amt) + ".";
    var l3 = S.review === "" ? "다시 만날 날짜는 아직 고르지 않았습니다."
      : S.review === "none" ? "다시 만날 날짜는 잡지 않습니다."
      : DATA.review[S.review] + "에 다시 만납니다.";
    var ready = base !== null && (rest === 0 || bonus !== "") && S.review !== "";
    var rows = [];
    if (base !== null) {
      if (base > p.m) { rows = [["제 숫자", won(p.m)], ["기본급", won(base)], ["기본급이 더 높음", "+" + won(base - p.m)]]; }
      else {
        rows = [["제 숫자", won(p.m)], ["− 기본급", won(base)]];
        if (amt) { rows.push(["− 성과급(조건)", won(amt)]); }
        rows.push(["= 남는 간격", won(left)]);
      }
    }
    return { base: base, rest: rest, bonus: bonus, amt: amt, left: left, lines: [l1, l2, l3], ready: ready, rows: rows };
  }

  /* 확인 식 도우미 */
  function vis(e) {
    if (!e || !e.offsetParent) { return false; }
    var cur = e;
    while (cur && cur.nodeType === 1) {
      var cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
        return false;
      }
      cur = cur.parentElement;
    }
    return true;
  }

  function boxRect(el) {
    if (el.tagName === "INPUT" || el.tagName === "BUTTON" || el.hasAttribute("data-whole")) {
      return el.getBoundingClientRect();
    }
    var r = document.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect();
  }

  function clash() {
    var els = document.querySelectorAll("[data-box]");
    var items = [], i, j, el, rect;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!vis(el)) { continue; }
      if (el.tagName !== "INPUT" && !el.hasAttribute("data-whole") && !el.textContent.trim()) { continue; }
      rect = boxRect(el);
      if (rect.width <= 0 || rect.height <= 0) { continue; }
      items.push({ el: el, r: rect });
    }
    var c = 0, out = 0, who = [];
    for (i = 0; i < items.length; i++) {
      var a = items[i].r;
      if (a.left < -0.5 || a.top < -0.5 || a.right > 1280.5 || a.bottom > 720.5) {
        out++;
        who.push("OUT:" + (items[i].el.id || items[i].el.className));
      }
      for (j = i + 1; j < items.length; j++) {
        if (items[i].el.contains(items[j].el) || items[j].el.contains(items[i].el)) { continue; }
        var b = items[j].r;
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1) {
          c++;
          who.push((items[i].el.id || items[i].el.className) + "<->" + (items[j].el.id || items[j].el.className));
        }
      }
    }
    api.clashWho = who;
    return "clash=" + c + ",out=" + out;
  }

  function small() {
    var all = document.body.querySelectorAll("*");
    var n = 0, i, j, el, hasText;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-ebar, .ph-pbar")) { continue; }
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (!vis(el)) { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim()) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      if (parseFloat(getComputedStyle(el).fontSize) < 18) { n++; }
    }
    return n;
  }

  function fit() {
    var all = document.body.querySelectorAll("*");
    var n = 0, i, el, cs;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-ebar, .ph-pbar")) { continue; }
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "INPUT") { continue; }
      if (!vis(el)) { continue; }
      cs = getComputedStyle(el);
      if (cs.whiteSpace === "nowrap" && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        n++;
      }
    }
    return n;
  }

  function go(str) {
    var parts = String(str || "").trim().split(/\s+/);
    var i, p, eq, mul, id, val, cnt, k, el;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (!p) { continue; }
      eq = p.indexOf("=");
      if (eq > 0) {
        id = p.slice(0, eq);
        val = p.slice(eq + 1);
        el = document.getElementById(id);
        if (el) {
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } else {
        mul = p.indexOf("*");
        id = mul > 0 ? p.slice(0, mul) : p;
        cnt = mul > 0 ? parseInt(p.slice(mul + 1), 10) : 1;
        for (k = 0; k < cnt; k++) {
          el = document.getElementById(id);
          if (el) { el.click(); }
        }
      }
    }
  }

  function show() { window.dispatchEvent(new Event("pptshow")); }
  function hide() { window.dispatchEvent(new Event("ppthide")); }

  var api = {
    DATA: DATA, CASE: CASE, comma: comma, won: won, delta: delta,
    clean: clean, why: why, calc: calc, pos: pos, options: options, plan: plan,
    vis: vis, clash: clash, clashWho: [], small: small, fit: fit,
    go: go, show: show, hide: hide
  };
  return api;
})();

var NS = "d039.", mem = {};
function shGet(k, d) {
  try {
    var v = localStorage.getItem(NS + k);
    if (v !== null) { return JSON.parse(v); }
  } catch (e) { }
  return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
}
function shSet(k, v) {
  mem[k] = v;
  try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
}
function shDel(k) {
  delete mem[k];
  try { localStorage.removeItem(NS + k); } catch (e) { }
}
