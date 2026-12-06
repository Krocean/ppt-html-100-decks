/* Deck 082 shared data, rules, pictograms, storage, and probe helpers */
(function (window, document) {
  "use strict";

  var NS = "d082.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function dn(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ""));
    if (!m) { return NaN; }
    return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
  }

  function pad2(v) { return v < 10 ? "0" + v : String(v); }

  function parts(n) {
    var dt = new Date(n * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), w: dt.getUTCDay() };
  }

  function iso(n) {
    if (n === null || n === undefined || isNaN(n)) { return ""; }
    var p = parts(n);
    return p.y + "-" + pad2(p.m) + "-" + pad2(p.d);
  }

  var WK = ["일", "월", "화", "수", "목", "금", "토"];

  function wd(n) { return parts(n).w; }

  function md(n) {
    var p = parts(n);
    return p.m + "월 " + p.d + "일";
  }

  function mdw(n) {
    var p = parts(n);
    return p.m + "월 " + p.d + "일 " + WK[p.w] + "요일";
  }

  function sd(n) {
    var p = parts(n);
    return p.m + "/" + p.d;
  }

  function span(days) {
    var n = Math.max(0, Math.round(days));
    if (n < 14) { return n + "일"; }
    var w = Math.floor(n / 7);
    var r = n % 7;
    return r ? (w + "주 " + r + "일") : (w + "주");
  }

  var D0_ISO = "2030-06-12";
  var OPA_ISO = "2030-06-26";
  var END_ISO = "2031-06-11";
  var D0 = dn(D0_ISO);
  var OPA = dn(OPA_ISO);
  var END = dn(END_ISO);

  var C = {
    aid: 42,
    settle: 91,
    swell: 182,
    c1: 14,
    c2: 70,
    gap: 91,
    lead: 7,
    wait: 7,
    help: 42
  };

  var DATA = {
    hospital: "열두계단정형외과의원",
    doctor: "정형외과 전문의 봉선우",
    patient: "구영순",
    patientAge: 67,
    daughter: "노은재",
    intakeMemo: "67세 · 오른쪽 무릎 퇴행성 관절염 말기 · 약과 물리치료 3년 · 가을에 따님 결혼식(날짜는 진료 때 확인)",
    D0_ISO: D0_ISO,
    OPA_ISO: OPA_ISO,
    END_ISO: END_ISO,
    D0: D0,
    OPA: OPA,
    END: END,
    C: C,
    months: [
      { ym: "2030-06", label: "6월", start: D0 },
      { ym: "2030-07", label: "7월", start: dn("2030-07-01") },
      { ym: "2030-08", label: "8월", start: dn("2030-08-01") },
      { ym: "2030-09", label: "9월", start: dn("2030-09-01") },
      { ym: "2030-10", label: "10월", start: dn("2030-10-01") },
      { ym: "2030-11", label: "11월", start: dn("2030-11-01") },
      { ym: "2030-12", label: "12월", start: dn("2030-12-01") },
      { ym: "2031-01", label: "1월", start: dn("2031-01-01") },
      { ym: "2031-02", label: "2월", start: dn("2031-02-01") },
      { ym: "2031-03", label: "3월", start: dn("2031-03-01") },
      { ym: "2031-04", label: "4월", start: dn("2031-04-01") },
      { ym: "2031-05", label: "5월", start: dn("2031-05-01") }
    ],
    paths: {
      A: { id: "A", name: "A 지금 수술", sub: "6월 26일 수술", nextWhy: "수술 전 검사와 수술 날 확정" },
      B: { id: "B", name: "B 결혼식 뒤 수술", subEmpty: "수술 날 미정", nextWhy: "그때까지의 통증 조절과 수술 날 예약" },
      C: { id: "C", name: "C 주사와 운동", sub: "13주마다 주사", nextWhy: "주사 맞는 날" },
      W: { id: "W", name: "더 생각해 보고 정함", nextWhy: "가족과 상의한 뒤 다시 상담" }
    },
    stages: {
      pain: { id: "pain", hd: "지금과 같은 통증", sub: "계단과 오래 걷기가 지금처럼 힘듭니다", tone: "hard", pic: "pain" },
      r1: { id: "r1", hd: "보행기·지팡이로 걷는 때", sub: "집에서 도와줄 사람이 필요합니다", tone: "r1", pic: "walker" },
      r2: { id: "r2", hd: "지팡이를 떼어 보는 때", sub: "운전도 보통 이 무렵부터입니다", tone: "mid", pic: "cane" },
      r3: { id: "r3", hd: "지팡이 없이 걷는 때", sub: "오래 서 있으면 붓고 뻐근할 수 있습니다", tone: "good", pic: "walk" },
      r4: { id: "r4", hd: "일상으로 돌아온 때", sub: "무릎에 무리가 큰 운동은 계속 피합니다", tone: "good", pic: "walk" },
      c1: { id: "c1", hd: "주사 효과를 기대하는 때", sub: "듣지 않는 분도 있습니다", tone: "good", pic: "syringe" },
      c2: { id: "c2", hd: "효과가 남았을 수도 있는 때", sub: "빠지는 때는 사람마다 다릅니다", tone: "mid", pic: "syringe" },
      c3: { id: "c3", hd: "주사 효과가 빠진 때", sub: "지금과 같은 통증으로 돌아옵니다", tone: "hard", pic: "pain" }
    },
    cant: [
      { id: "stairs", label: "계단 오르내리기", pic: "stairs" },
      { id: "walk", label: "20분 넘게 걷기", pic: "walk" },
      { id: "stand", label: "오래 서 있기", pic: "stand" },
      { id: "floor", label: "바닥에 앉았다 일어나기", pic: "floor" },
      { id: "night", label: "밤에 깨지 않고 자기", pic: "bed" },
      { id: "car", label: "운전하기", pic: "car" }
    ],
    questions: [
      "왼쪽 무릎도 언젠가 수술해야 하나요",
      "인공관절은 얼마나 오래 쓰나요",
      "수술하면 바닥에 앉거나 무릎을 꿇을 수 있나요",
      "주사를 맞고 식을 치른 뒤에 수술해도 되나요",
      "수술 전에 해 두면 좋은 운동이 있나요",
      "퇴원하면 누가 얼마나 돌봐야 하나요"
    ]
  };

  function toDn(v) {
    if (v === null || v === undefined || v === "") { return null; }
    if (typeof v === "number") { return isNaN(v) ? null : v; }
    if (typeof v === "string") {
      var n = dn(v);
      return isNaN(n) ? null : n;
    }
    return null;
  }

  function valid(str) {
    if (typeof str !== "string") { return false; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) { return false; }
    var n = dn(str);
    if (isNaN(n) || iso(n) !== str) { return false; }
    return n > D0 && n <= END;
  }

  function opB(date) {
    var n = toDn(date);
    if (n === null) { return null; }
    var base = n + C.wait;
    var diff = (3 - wd(base) + 7) % 7;
    var cand = base + diff;
    return cand < OPA ? OPA : cand;
  }

  function shots(date) {
    var n = toDn(date);
    var base = (n === null) ? D0 : Math.max(D0, n - C.lead);
    var d = base;
    while (d - C.gap >= D0) { d -= C.gap; }
    var out = [];
    while (d < END) {
      if (d >= D0) { out.push(d); }
      d += C.gap;
    }
    return out;
  }

  function stage(path, d, date) {
    var day = toDn(d);
    var dateDn = toDn(date);
    if (day === null) { return ""; }
    if (path === "A" || path === "B") {
      var op = (path === "A") ? OPA : opB(dateDn);
      if (op === null || day < op) { return "pain"; }
      var diff = day - op;
      if (diff < C.aid) { return "r1"; }
      if (diff < C.settle) { return "r2"; }
      if (diff < C.swell) { return "r3"; }
      return "r4";
    }
    if (path === "C") {
      var list = shots(dateDn);
      var last = null;
      var i;
      for (i = 0; i < list.length; i++) {
        if (list[i] <= day) { last = list[i]; } else { break; }
      }
      if (last === null) { return "pain"; }
      var cdiff = day - last;
      if (cdiff < C.c1) { return "c1"; }
      if (cdiff < C.c2) { return "c2"; }
      return "c3";
    }
    return "";
  }

  function x(d) {
    return Math.round((d - D0) * 712 / 364);
  }

  function why(path, at, date) {
    var atDn = toDn(at);
    var dateDn = toDn(date);
    if (atDn === null) { return ""; }
    if (path === "A" || path === "B") {
      var op = (path === "A") ? OPA : opB(dateDn);
      if (op === null) { return "수술 날이 아직 없습니다"; }
      if (atDn >= op) { return "수술(" + md(op) + ") 뒤 " + span(atDn - op); }
      return "수술(" + md(op) + ") " + span(op - atDn) + " 전";
    }
    if (path === "C") {
      var list = shots(dateDn);
      var last = null;
      var i;
      for (i = 0; i < list.length; i++) {
        if (list[i] <= atDn) { last = list[i]; } else { break; }
      }
      if (last === null) { return "첫 주사 전"; }
      return "주사(" + md(last) + ") 맞은 지 " + span(atDn - last);
    }
    return "";
  }

  /* Pictogram SVG generator (brief.md 5.3) */
  function H(cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r || 4.5) + '" fill="currentColor" stroke="none"/>';
  }
  function L(pts, w) {
    return '<polyline points="' + pts + '"' + (w ? ' stroke-width="' + w + '"' : "") + "/>";
  }

  var PICS = {
    walk: function () {
      return H(26, 8) + L("25,16 22,29") + L("17,25 25,18 32,23") + L("15,43 22,29 29,35 31,43");
    },
    cane: function () {
      return H(24, 8) + L("23,16 20,29") + L("15,25 23,18 30,22 34,26") + L("13,43 20,29 26,35 27,43") + L("34,26 36,43", 3);
    },
    walker: function () {
      return H(17, 9) + L("17,17 16,30") + L("17,20 27,25") + L("12,43 16,30 21,43") +
        L("27,25 39,25", 3) + L("29,25 29,43", 3) + L("38,25 40,43", 3) + L("29,35 39,35", 3);
    },
    stand: function () {
      return H(24, 8) + L("24,16 24,30") + L("17,27 24,18 31,27") + L("20,43 24,30 28,43");
    },
    stairs: function () {
      return L("5,42 15,42 15,33 25,33 25,24 35,24 35,15 44,15") + L("9,24 24,9") + L("15,9 24,9 24,18");
    },
    car: function () {
      return '<path d="M7 33 V27 Q7 24 10 24 H38 Q41 24 41 27 V33 Z" fill="currentColor" stroke="none"/>' +
        L("12,24 16,15 32,15 36,24") +
        '<circle cx="15" cy="35" r="4.5" fill="var(--pic-bg, #FFFFFF)" stroke-width="3"/>' +
        '<circle cx="33" cy="35" r="4.5" fill="var(--pic-bg, #FFFFFF)" stroke-width="3"/>';
    },
    syringe: function () {
      return L("14,34 30,18", 9) + L("30,18 37,11", 3) + L("33,7 41,15", 4) + L("14,34 7,41", 2.5);
    },
    bed: function () {
      return L("6,34 42,34") + L("8,22 8,41") + L("40,34 40,41") + H(15, 28, 4) + L("22,30 38,30", 5) +
        '<path d="M38 6 a8 8 0 1 0 5 12 a6.5 6.5 0 0 1 -5 -12 Z" fill="currentColor" stroke="none"/>';
    },
    helper: function () {
      return H(14, 11, 4) + L("14,18 14,31") + L("10,43 14,31 18,43") +
        H(32, 9) + L("32,17 32,31") + L("28,43 32,31 36,43") + L("14,21 24,25 32,20");
    },
    floor: function () {
      return H(15, 20) + L("15,27 17,39") + L("17,39 30,39 30,31 38,39") + L("15,29 24,33") +
        L("5,43 43,43", 2) + L("40,26 40,9") + L("35,14 40,9 45,14");
    },
    pain: function () {
      return L("10,12 27,23 23,43", 5) +
        '<circle cx="27" cy="23" r="6" fill="var(--pic-bg, #FFFFFF)" stroke-width="3"/>' +
        L("36,15 41,11", 3) + L("38,23 44,23", 3) + L("36,31 41,35", 3);
    },
    warn: function () {
      return '<path d="M24 7 L43 40 H5 Z"/>' + L("24,19 24,29") + H(24, 35, 2.5);
    },
    coin: function () {
      return '<circle cx="24" cy="24" r="16"/>' +
        '<text x="24" y="30" text-anchor="middle" fill="currentColor" stroke="none" font-size="16" font-weight="700" font-family="Noto Sans KR, Malgun Gothic, sans-serif">원</text>';
    }
  };

  function pic(name) {
    var fn = PICS[name];
    var inner = fn ? fn() : "";
    return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>";
  }

  function tap(id) {
    var el = document.getElementById(id);
    if (!el || el.disabled) { return false; }
    el.click();
    return true;
  }

  function txt(ids) {
    var list = String(ids || "").trim().split(/\s+/);
    var out = [], i, el;
    for (i = 0; i < list.length; i++) {
      if (!list[i]) { continue; }
      el = document.getElementById(list[i]);
      out.push(el ? el.textContent.replace(/\s+/g, " ").trim() : "");
    }
    return out.join(" / ");
  }

  function fit(sel) {
    var list = document.querySelectorAll(sel), i, el;
    if (!list.length) { return false; }
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) { return false; }
    }
    return true;
  }

  function flow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function blink() {
    window.dispatchEvent(new Event("ppthide"));
    window.dispatchEvent(new Event("pptshow"));
    return window.D82 && window.D82.probe ? window.D82.probe() : "";
  }

  function type(id, text) {
    var el = document.getElementById(id);
    if (!el) { return false; }
    el.value = String(text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }

  function go(steps, obj) {
    var D = window.D82;
    if (D.zero) { D.zero(); }
    if (obj && D.set) { D.set(obj); }
    var list = String(steps || "").trim().split(/\s+/), i, s;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      if (!s) { continue; }
      if (s.charAt(0) === "@") {
        if (D.pick) { D.pick(s.slice(1)); }
      } else {
        tap(s);
      }
    }
    return D.probe ? D.probe() : "";
  }

  window.D82 = {
    DATA: DATA,
    WK: WK,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    dn: dn,
    iso: iso,
    wd: wd,
    md: md,
    mdw: mdw,
    sd: sd,
    span: span,
    valid: valid,
    opB: opB,
    shots: shots,
    stage: stage,
    x: x,
    why: why,
    pic: pic,
    tap: tap,
    txt: txt,
    fit: fit,
    flow: flow,
    blink: blink,
    type: type,
    go: go
  };
}(window, document));
