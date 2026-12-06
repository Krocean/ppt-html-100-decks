/* Deck 007 shared data, calculations, storage, and probe helpers */
var NS = "d007.";
var mem = {};

function shGet(k, d) {
  try {
    var v = localStorage.getItem(NS + k);
    if (v !== null) { return JSON.parse(v); }
  } catch (e) { }
  return mem.hasOwnProperty(k) ? mem[k] : d;
}

function shSet(k, v) {
  mem[k] = v;
  try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
}

function shDel(k) {
  delete mem[k];
  try { localStorage.removeItem(NS + k); } catch (e) { }
}

var MB = (function () {
  "use strict";

  var imul = Math.imul || function (a, b) {
    var ah = (a >>> 16) & 0xffff, al = a & 0xffff;
    var bh = (b >>> 16) & 0xffff, bl = b & 0xffff;
    return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0) | 0);
  };

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = imul(a ^ a >>> 15, 1 | a);
      t = t + imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var DATA = {
    app: "모아봄",
    oldPrice: 9900,
    newPrice: 12900,
    diffPrice: 3000,
    members: 30000,
    baseRevMan: 29700,
    pmChurn: 12,
    meetingDate: "2026. 12. 15.",
    launchDate: "2027. 2. 1.",
    graceDate: "2027. 8. 1.",
    checkDate: "2027. 5. 1.",
    roles: ["대표", "재무 책임자", "고객 지원 리더", "마케팅 리더", "개발 리더"],
    rolesShort: ["대표", "재무", "고객 지원", "마케팅", "개발"],
    costs: [
      { year: 2021, server: 1900, rate: 10, fee: 990,  support: 1200, cost: 4090, keep: 5810 },
      { year: 2022, server: 2180, rate: 11, fee: 1089, support: 1270, cost: 4539, keep: 5361 },
      { year: 2023, server: 2520, rate: 13, fee: 1287, support: 1360, cost: 5167, keep: 4733 },
      { year: 2024, server: 2930, rate: 15, fee: 1485, support: 1450, cost: 5865, keep: 4035 },
      { year: 2025, server: 3310, rate: 17, fee: 1683, support: 1560, cost: 6553, keep: 3347 },
      { year: 2026, server: 3640, rate: 18, fee: 1782, support: 1650, cost: 7072, keep: 2828 }
    ],
    costNew: { year: 2026, price: 12900, server: 3640, rate: 18, fee: 2322, support: 1650, cost: 7612, keep: 5288 },
    features: ["계좌·카드 자동 연동", "가족 공유", "영수증 인식", "예산 알림"],
    comps: [
      { id: "moabom", name: "모아봄", base: 12900, old: 9900, add: [0, 0, 0, 0] },
      { id: "gap",    name: "갑",     base: 7900,  add: [3000, 2200, 1500, 0] },
      { id: "eul",    name: "을",     base: 9900,  add: [0, 1500, 800, 0] },
      { id: "byeong", name: "병",     base: 5500,  add: [4400, 2200, 1100, 1100] }
    ]
  };

  /* Generate 300 customer sample points with fixed seed 20261215 */
  var rnd = mulberry32(20261215);
  var C = [];
  var i, u1, u2, u3, d, a, m, s, kind;
  for (i = 1; i <= 300; i++) {
    u1 = rnd();
    u2 = rnd();
    u3 = rnd();
    d = Math.floor(u1 * 31);
    a = Math.floor(u2 * u2 * 9);
    m = 1 + Math.floor(u3 * 60);
    s = 4 * d + 10 * a + Math.min(m, 36);
    kind = d >= 8 ? "free" : "quit";
    C.push({ id: i, d: d, a: a, m: m, s: s, rank: 0, kind: kind, at: 0 });
  }

  var O = C.slice().sort(function (x, y) {
    if (x.s !== y.s) { return x.s - y.s; }
    if (x.m !== y.m) { return x.m - y.m; }
    return x.id - y.id;
  });

  for (i = 0; i < O.length; i++) {
    O[i].rank = i + 1;
    O[i].at = Math.ceil((i + 1) / 3);
  }

  function fmt(n) {
    var neg = n < 0;
    var s0 = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "\u2212" : "") + s0;
  }

  function plain(v) {
    v = Math.round(v);
    if (v === 0) { return "0원"; }
    var neg = v < 0;
    var abs = Math.abs(v);
    var eok = Math.floor(abs / 10000);
    var man = abs % 10000;
    var parts = [];
    if (eok > 0) { parts.push(fmt(eok) + "억"); }
    if (man > 0) { parts.push(fmt(man) + "만"); }
    return (neg ? "\u2212" : "") + parts.join(" ") + " 원";
  }

  function won(v) {
    v = Math.round(v);
    if (v === 0) { return "0원"; }
    return (v > 0 ? "+" : "") + plain(v);
  }

  function sum() {
    var sd = 0, sa = 0, sm = 0, ss = 0, h = 0, j;
    for (j = 0; j < C.length; j++) {
      sd += C[j].d;
      sa += C[j].a;
      sm += C[j].m;
      ss += C[j].s;
    }
    for (j = 0; j < O.length; j++) {
      h = (h * 31 + O[j].id) % 1000003;
    }
    return [C.length, sd, sa, sm, ss, h].join(";");
  }

  function run(p) {
    var k = 3 * p;
    var stay = 300 - k;
    var f = 0, q = 0, j;
    for (j = 0; j < k; j++) {
      if (O[j].kind === "free") { f++; } else { q++; }
    }
    var man = 9000 - 387 * p;
    return { k: k, stay: stay, f: f, q: q, man: man };
  }

  function line(p) {
    var r = run(p);
    return "k=" + r.k + ";stay=" + r.stay + ";f=" + r.f + ";q=" + r.q + ";man=" + r.man + ";loss=" + (r.man < 0 ? 1 : 0);
  }

  function who(rank) {
    var o = O[rank - 1];
    return "id=" + o.id + ";d=" + o.d + ";a=" + o.a + ";m=" + o.m + ";s=" + o.s + ";at=" + o.at + ";kind=" + o.kind;
  }

  function isPct(v) {
    return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= 0 && v <= 100;
  }

  function validPred(arr) {
    if (!Array.isArray(arr) || arr.length !== 5) { return null; }
    var out = [], j, v;
    for (j = 0; j < 5; j++) {
      v = arr[j];
      if (v === null) { out.push(null); }
      else if (isPct(v)) { out.push(v); }
      else { return null; }
    }
    return out;
  }

  function med(arr) {
    if (!Array.isArray(arr)) { return null; }
    var nums = [], j;
    for (j = 0; j < arr.length; j++) {
      if (isPct(arr[j])) { nums.push(arr[j]); }
    }
    if (!nums.length) { return null; }
    nums.sort(function (x, y) { return x - y; });
    return nums[Math.floor((nums.length - 1) / 2)];
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    if (el.disabled) { return false; }
    var ev;
    if (typeof MouseEvent === "function") {
      ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    } else {
      ev = document.createEvent("MouseEvents");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    el.dispatchEvent(ev);
    return true;
  }

  function hasDirectText(el) {
    var n;
    for (n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { return true; }
    }
    return false;
  }

  function small() {
    var root = document.getElementById("page") || document.body;
    var all = root.querySelectorAll("*");
    var cnt = 0, j, el, cs, r, fs;
    for (j = 0; j < all.length; j++) {
      el = all[j];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (!hasDirectText(el) && el.tagName !== "INPUT") { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.95) { cnt++; }
    }
    return cnt;
  }

  function fit() {
    var els = document.querySelectorAll("#page .fit");
    var bad = 0, j, el, cs;
    for (j = 0; j < els.length; j++) {
      el = els[j];
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.clientWidth === 0 && el.clientHeight === 0) { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        bad++;
      }
    }
    return bad;
  }

  function clear(ids) {
    var rects = [], j, k, el, cs, r, hasBox, a, b;
    for (j = 0; j < ids.length; j++) {
      el = document.getElementById(ids[j]);
      if (!el) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) { continue; }
      hasBox = cs.borderTopStyle !== "none" || cs.borderLeftStyle !== "none" || cs.borderRightStyle !== "none" || cs.borderBottomStyle !== "none";
      if (!el.children.length && !el.textContent.trim() && !hasBox) { continue; }
      rects.push(r);
    }
    for (j = 0; j < rects.length; j++) {
      a = rects[j];
      for (k = j + 1; k < rects.length; k++) {
        b = rects[k];
        if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
          return false;
        }
      }
    }
    return true;
  }

  return {
    DATA: DATA,
    C: C,
    O: O,
    fmt: fmt,
    won: won,
    plain: plain,
    sum: sum,
    run: run,
    line: line,
    who: who,
    isPct: isPct,
    validPred: validPred,
    med: med,
    tap: tap,
    small: small,
    fit: fit,
    clear: clear
  };
}());
