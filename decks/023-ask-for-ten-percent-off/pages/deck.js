var D23 = (function () {
  var T = {
    qs: [20, 25, 30, 35, 40, 45, 50],                                    /* 월 수량 구간(만 개) */
    body: { 20: 111, 25: 106, 30: 102, 35: 99, 40: 96, 45: 93, 50: 90 }, /* 컵 본체, 원/개 */
    print: { 1: 6, 2: 12, 3: 18 },                                       /* 인쇄 도수 */
    lead: { 2: 6, 3: 3, 4: 0 },                                          /* 납기(주) */
    term: -6,                                                            /* 12개월 약정 */
    months: 12
  };
  var BASE = { q: 30, p: 3, l: 2 };                                      /* 첫 견적 */
  function ok(c) { return !!c && T.body.hasOwnProperty(c.q) && T.print.hasOwnProperty(c.p) && T.lead.hasOwnProperty(c.l); }
  function price(c) { return T.body[c.q] + T.print[c.p] + T.lead[c.l] + T.term; }
  function month(c) { return price(c) * c.q * 10000; }
  function year(c) { return month(c) * T.months; }
  function climb(c, from, ask) {             /* 수량을 from 부터 올려 가며 ask 에 닿는 첫 구간 */
    var i, q;
    for (i = 0; i < T.qs.length; i++) {
      q = T.qs[i];
      if (q < from) { continue; }
      c.q = q;
      if (price(c) <= ask) { return { ok: 1, q: c.q, p: c.p, l: c.l, price: price(c) }; }
    }
    c.q = T.qs[T.qs.length - 1];
    return { ok: 0, q: c.q, p: c.p, l: c.l, price: price(c) };
  }
  function solve(f, ask) {                   /* f = 지금 조건, ask = 닿으려는 값. 길 셋. 없는 길은 null */
    var top = T.qs[T.qs.length - 1];
    return {
      a: f.q >= top ? null : climb({ q: f.q, p: f.p, l: f.l }, f.q + 1, ask),      /* 가: 수량만 */
      b: f.p <= 1 ? null : climb({ q: f.q, p: f.p - 1, l: f.l }, f.q, ask),        /* 나: 인쇄 한 도 줄이고 */
      c: f.l >= 4 ? null : climb({ q: f.q, p: f.p, l: f.l + 1 }, f.q, ask)         /* 다: 납기 한 주 늦추고 */
    };
  }
  function way(x) { return x ? ((x.ok ? "" : "!") + x.q + "/" + x.p + "/" + x.l + "/" + x.price) : "-"; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function eok(n) {                          /* 432000000 -> "4억 3,200만" */
    var e = Math.floor(n / 100000000), m = Math.round((n % 100000000) / 10000), s = "";
    if (e) { s = e + "억"; }
    if (m) { s += (s ? " " : "") + fmt(m) + "만"; }
    return s || "0";
  }
  function pct(from, to) {                   /* 120, 108 -> "10.0" */
    var t = Math.round((from - to) * 1000 / from);
    return Math.floor(t / 10) + "." + (t % 10);
  }
  function parseAsk(text) {                  /* 글자 -> 정수 원. 못 읽으면 NaN */
    var s = String(text == null ? "" : text).replace(/[\s,원]/g, "");
    return /^\d{1,3}$/.test(s) ? Number(s) : NaN;
  }
  return { T: T, BASE: BASE, ok: ok, price: price, month: month, year: year, solve: solve, way: way, fmt: fmt, eok: eok, pct: pct, parseAsk: parseAsk };
})();

(function () {
  var NS = "d023.", mem = {};
  D23.shGet = function (k, d) { try { var v = localStorage.getItem(NS + k); if (v !== null) { return JSON.parse(v); } } catch (e) { } return mem.hasOwnProperty(k) ? mem[k] : d; };
  D23.shSet = function (k, v) { mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { } };
  D23.deal = function (x) {            /* 받은 값을 믿지 않는다: 모양과 범위를 보고 깨끗한 사본을 돌려준다. 어긋나면 null */
    if (!x || x.v !== 1 || !D23.ok(x)) { return null; }
    var ask = (typeof x.ask === "number" && x.ask > 0 && x.ask < 1000 && Math.floor(x.ask) === x.ask) ? x.ask : 0;
    var pick = (ask && (x.pick === "a" || x.pick === "b" || x.pick === "c")) ? x.pick : "";
    return { v: 1, q: x.q, p: x.p, l: x.l, ask: ask, pick: pick };
  };
  D23.poke = function () {           /* 확인 식과 보기용 사본이 쓴다: id 를 차례로 누르고 그 장의 상태 한 줄을 돌려준다 */
    var i, e;
    for (i = 0; i < arguments.length; i++) { e = document.getElementById(arguments[i]); if (e) { e.click(); } }
    return D23.probe();
  };
  D23.fit = function () {            /* [data-fit] 가운데 넘치는 요소의 수 */
    var els = document.querySelectorAll("[data-fit]"), i, n = 0, e;
    for (i = 0; i < els.length; i++) {
      e = els[i];
      if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) { n++; }
    }
    return n;
  };
})();
