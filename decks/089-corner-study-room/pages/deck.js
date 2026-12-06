/* 덱 089 공통 자료 · 상태 공유 · 계산 · 확인 식 도우미 (window.MC) */
(function (window, document) {
  "use strict";

  var NS = "d089.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function fmt(n) {
    var num = Math.round(Number(n) || 0);
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var DATA = {
    org: "모퉁이 공부방",
    date: "2026-08-21",
    closeDate: "2026-08-31",
    daysLeft: 10,
    children: 20,
    daysPerMonth: 20,
    mealsPerMonth: 400,
    monthCost: 640,
    goalTotal: 2560,
    securedMonths: 8,
    securedTotal: 5120,
    targetMonths: [9, 10, 11, 12],
    budget: [
      {
        id: "staff",
        name: "선생님·조리사 인건비",
        shortName: "선생님·조리사",
        amount: 352,
        pct: 55,
        color: "#B8381E",
        ink: "#9E2B14",
        soft: "#FCEAE4",
        onFill: "#FFFDF8",
        rows: [
          ["전담 교사 1명 (주 35시간 · 4대보험)", "192만 원"],
          ["학습·돌봄 교사 1명 (주 20시간 · 4대보험)", "96만 원"],
          ["저녁밥 조리 선생님 1명 (주 15시간)", "64만 원"]
        ],
        principle: "인건비를 줄이면 아이들을 기다려 줄 어른이 사라집니다."
      },
      {
        id: "rent",
        name: "공간 월세·관리비",
        shortName: "월세·관리비",
        amount: 128,
        pct: 20,
        color: "#D99B26",
        badgeBg: "#D99B26",
        ink: "#754E04",
        soft: "#FBF1D4",
        onFill: "#26211C",
        rows: [
          ["솔밭동 2층 공부방 월세 (전용 28평)", "110만 원"],
          ["건물 관리비 · 공용 유지", "14만 원"],
          ["수도 · 청소 · 정화조", "4만 원"]
        ],
        principle: "아이들이 학교 끝나고 걸어올 수 있는 5분 거리 2층 자리입니다."
      },
      {
        id: "meal",
        name: "아이들 저녁밥·간식",
        shortName: "저녁밥·간식",
        amount: 96,
        pct: 15,
        color: "#346E4B",
        badgeBg: "#346E4B",
        ink: "#245437",
        soft: "#E1EFE6",
        onFill: "#FFFDF8",
        rows: [
          ["평일 저녁 식재료 (20명×20일=400끼×2,000원)", "80만 원"],
          ["오후 간식 · 제철 과일 (400회×400원)", "16만 원"],
          ["지역 시장 협동구매 할인 (1끼 합계 2,400원)", "반영"]
        ],
        principle: "400끼 모두 반조리 대신 그날 끓인 국과 반찬으로 차립니다."
      },
      {
        id: "heat",
        name: "난방·전기·교재",
        shortName: "난방·교재",
        amount: 64,
        pct: 10,
        color: "#2F557F",
        badgeBg: "#2F557F",
        ink: "#244468",
        soft: "#E1EAF4",
        onFill: "#FFFDF8",
        rows: [
          ["전기 · 도시가스 냉난방비 (월 평균)", "32만 원"],
          ["공책 · 색종이 · 학습 교재 (아이 20명)", "20만 원"],
          ["어린이 안전보험 · 통신 · 소모품", "12만 원"]
        ],
        principle: "겨울에도 발 시리지 않게 보일러를 켜고, 색종이를 아끼지 않습니다."
      }
    ],
    monthsInfo: {
      9: {
        m: 9,
        short: "9월",
        title: "가을 학기 열기",
        color: "#D96B38",
        badgeBg: "#923A12",
        ink: "#923A12",
        soft: "#FAE6D9",
        onFill: "#FFFDF8",
        lesson: "새 학기 숙제 돌봄 · 받아쓰기 짝꿍 수업",
        meal: "햇감자 된장국과 계란말이 (400끼)",
        event: "추석 송편 빚기와 동네 어르신 나눔",
        quote: "새 학기 받아쓰기 연습, 여기서 선생님하고 같이 해요.",
        speaker: "2학년 민재"
      },
      10: {
        m: 10,
        short: "10월",
        title: "한글날·가을 소풍",
        color: "#D99B26",
        badgeBg: "#D99B26",
        ink: "#754E04",
        soft: "#FBF1D4",
        onFill: "#26211C",
        lesson: "동화책 함께 읽기 · 색종이 가을 달력 만들기",
        meal: "닭곰탕과 제철 단감 간식 (400끼)",
        event: "솔밭공원 가을 소풍과 김밥 도시락",
        quote: "소풍 가는 날 김밥 싸 주신다고 해서 어젯밤부터 못 잤어요.",
        speaker: "4학년 하윤"
      },
      11: {
        m: 11,
        short: "11월",
        title: "김장·겨울 준비",
        color: "#346E4B",
        badgeBg: "#346E4B",
        ink: "#245437",
        soft: "#E1EFE6",
        onFill: "#FFFDF8",
        lesson: "기초 연산 보충 · 그림일기 문집 꾸미기",
        meal: "수육과 겉절이, 따뜻한 어묵국 (400끼)",
        event: "이웃과 함께 담그는 공부방 김장날",
        quote: "밖은 추운데 계단 올라오면 국 냄새가 먼저 반겨 줘요.",
        speaker: "3학년 지우"
      },
      12: {
        m: 12,
        short: "12월",
        title: "성탄·한 해 매듭",
        color: "#2F557F",
        badgeBg: "#2F557F",
        ink: "#244468",
        soft: "#E1EAF4",
        onFill: "#FFFDF8",
        lesson: "한 해 배움 정리 · 6학년 졸업 편지 쓰기",
        meal: "소고기 미역국과 겨울 귤 바구니 (400끼)",
        event: "작은 발표회와 새해 달력 오리기",
        quote: "올해도 안 닫아서 다행이에요. 내년 달력도 같이 오려요.",
        speaker: "6학년 서준"
      }
    }
  };

  var PRESETS = {
    s0: [],
    s1: [{ id: 1, table: 2, amount: 200 }],
    s2: [
      { id: 1, table: 2, amount: 200 },
      { id: 2, table: 5, amount: 440 }
    ],
    s3: [
      { id: 1, table: 2, amount: 200 },
      { id: 2, table: 5, amount: 440 },
      { id: 3, table: 7, amount: 800 }
    ],
    s4: [
      { id: 1, table: 1, amount: 100 },
      { id: 2, table: 2, amount: 200 },
      { id: 3, table: 3, amount: 150 },
      { id: 4, table: 4, amount: 180 },
      { id: 5, table: 5, amount: 240 },
      { id: 6, table: 6, amount: 120 },
      { id: 7, table: 7, amount: 150 },
      { id: 8, table: 8, amount: 250 },
      { id: 9, table: 9, amount: 160 },
      { id: 10, table: 10, amount: 220 },
      { id: 11, table: 11, amount: 280 },
      { id: 12, table: 12, amount: 200 },
      { id: 13, table: 1, amount: 100 },
      { id: 14, table: 5, amount: 200 },
      { id: 15, table: 7, amount: 150 }
    ]
  };

  function sanitize(arr) {
    if (!Array.isArray(arr)) { return []; }
    var out = [], i, item, t, a;
    for (i = 0; i < arr.length && out.length < 80; i++) {
      item = arr[i];
      if (!item || typeof item !== "object") { continue; }
      t = Math.floor(Number(item.table));
      a = Math.floor(Number(item.amount));
      if (t >= 1 && t <= 12 && a >= 1 && a <= 2560) {
        out.push({ id: item.id || (out.length + 1), table: t, amount: a });
      }
    }
    return out;
  }

  function calc(pledges) {
    var list = sanitize(pledges);
    var total = 0, i, p;
    var byTable = [];
    for (i = 0; i < 12; i++) { byTable.push({ table: i + 1, total: 0, count: 0 }); }
    for (i = 0; i < list.length; i++) {
      p = list[i];
      total += p.amount;
      byTable[p.table - 1].total += p.amount;
      byTable[p.table - 1].count += 1;
    }
    var months = [], litCount = 0;
    for (i = 0; i < 4; i++) {
      var m = DATA.targetMonths[i];
      var filled = Math.max(0, Math.min(DATA.monthCost, total - i * DATA.monthCost));
      var lit = filled >= DATA.monthCost;
      var pct = lit ? 100 : Math.floor((filled / DATA.monthCost) * 100);
      if (lit) { litCount++; }
      months.push({
        month: m,
        filled: filled,
        remain: DATA.monthCost - filled,
        pct: pct,
        ratio: filled / DATA.monthCost,
        lit: lit
      });
    }
    var activeTables = 0;
    for (i = 0; i < 12; i++) { if (byTable[i].count > 0) { activeTables++; } }
    return {
      total: total,
      count: list.length,
      litCount: litCount,
      openMonths: DATA.securedMonths + litCount,
      extra: Math.max(0, total - DATA.goalTotal),
      remainGoal: Math.max(0, DATA.goalTotal - total),
      meals: litCount * DATA.mealsPerMonth,
      days: litCount * DATA.daysPerMonth,
      activeTables: activeTables,
      months: months,
      byTable: byTable
    };
  }

  function windowSvg(lit, size, accentColor) {
    var s = size || 64;
    var glass = lit ? "#F4C44E" : "#36312C";
    var bar = lit ? "#7A4E05" : "#5A5248";
    var frame = lit ? (accentColor || "#923A12") : "#6B5F52";
    var sill = lit ? "#FFFDF8" : "#EBE2D0";
    var rays = lit
      ? '<g class="mc-win-rays" fill="#F4C44E">'
        + '<polygon points="48,2 53,12 43,12"/>'
        + '<polygon points="94,48 84,53 84,43"/>'
        + '<polygon points="2,48 12,43 12,53"/>'
        + '<polygon points="82,14 77,24 71,18"/>'
        + '<polygon points="14,14 25,18 19,24"/>'
        + '</g>'
      : '<g class="mc-win-rays" fill="#F4C44E">'
        + '<polygon points="48,2 53,12 43,12"/>'
        + '<polygon points="94,48 84,53 84,43"/>'
        + '<polygon points="2,48 12,43 12,53"/>'
        + '</g>';
    var innerGlow = lit
      ? '<rect x="26" y="24" width="18" height="20" rx="2" fill="#FFF3B8"/>'
        + '<rect x="52" y="24" width="18" height="20" rx="2" fill="#FFF3B8"/>'
        + '<rect x="26" y="50" width="18" height="20" rx="2" fill="#FBE18A"/>'
        + '<rect x="52" y="50" width="18" height="20" rx="2" fill="#FBE18A"/>'
      : '<rect x="26" y="24" width="18" height="20" rx="2" fill="#46403A"/>'
        + '<rect x="52" y="24" width="18" height="20" rx="2" fill="#46403A"/>'
        + '<rect x="26" y="50" width="18" height="20" rx="2" fill="#3D3732"/>'
        + '<rect x="52" y="50" width="18" height="20" rx="2" fill="#3D3732"/>';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 96 96" aria-hidden="true">'
      + rays
      + '<g class="mc-win-inner">'
      + '<rect x="18" y="16" width="60" height="62" rx="5" fill="' + frame + '"/>'
      + '<rect x="22" y="20" width="52" height="54" rx="3" fill="' + glass + '"/>'
      + innerGlow
      + '<rect x="46" y="20" width="4" height="54" fill="' + bar + '"/>'
      + '<rect x="22" y="45" width="52" height="4" fill="' + bar + '"/>'
      + '<rect x="13" y="75" width="70" height="8" rx="3" fill="' + sill + '" stroke="' + frame + '" stroke-width="2"/>'
      + '</g></svg>';
  }

  function renderHeader(pageNum) {
    var host = document.getElementById("mcHeader");
    if (!host) { return; }
    var tabs = [
      [1, "하루"],
      [2, "운영비"],
      [3, "달력"],
      [4, "교실"],
      [5, "약정"]
    ];
    var navHtml = "";
    for (var i = 0; i < tabs.length; i++) {
      var n = tabs[i][0], label = tabs[i][1];
      navHtml += '<button type="button" class="mc-nav-btn' + (n === pageNum ? ' is-on' : '') + '" data-goto="' + n + '">' + label + '</button>';
    }
    host.innerHTML =
      '<div class="mc-brand">'
      + '<svg class="mc-brand-icon" viewBox="0 0 28 28" aria-hidden="true">'
      + '<polygon points="14,3 26,13 2,13" fill="#B8381E"/>'
      + '<rect x="5" y="12" width="18" height="13" rx="1.5" fill="#FFFDF8" stroke="#554A3E" stroke-width="2"/>'
      + '<rect x="10" y="16" width="8" height="6" rx="1" fill="#F4C44E"/>'
      + '</svg>'
      + '<span>모퉁이 공부방 · 2026 후원의 밤</span>'
      + '</div>'
      + '<nav class="mc-nav" aria-label="장 이동">' + navHtml + '</nav>';
  }

  /* ---------- 확인 식용 검증 도우미 ---------- */
  function isKitOverlay(el) {
    if (!el || !el.closest) { return false; }
    return !!el.closest(".ph-dock, .ph-picker, .ph-editbar, .ph-hint, .ph-shade, .ph-pen, .ph-ring");
  }

  function countSmallText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node, el, cs, bad = 0;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
      el = node.parentElement;
      if (!el) { continue; }
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") { continue; }
      if (isKitOverlay(el)) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function checkBounds() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) { return false; }
    var boxes = document.querySelectorAll("[data-box]");
    for (var i = 0; i < boxes.length; i++) {
      var r = boxes[i].getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) {
        return false;
      }
    }
    return true;
  }

  function checkNoClip() {
    var all = document.querySelectorAll("body *");
    var bad = 0, i, el, cs;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.namespaceURI === "http://www.w3.org/2000/svg") { continue; }
      if (isKitOverlay(el)) { continue; }
      if (el.tagName === "INPUT" || el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (cs.whiteSpace === "nowrap" && (cs.overflowX === "hidden" || cs.overflow === "hidden")) {
        if (el.scrollWidth > el.clientWidth + 1) { bad++; }
      }
    }
    return bad;
  }

  window.MC = {
    DATA: DATA,
    PRESETS: PRESETS,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    fmt: fmt,
    sanitize: sanitize,
    calc: calc,
    windowSvg: windowSvg,
    renderHeader: renderHeader,
    countSmallText: countSmallText,
    checkBounds: checkBounds,
    checkNoClip: checkNoClip
  };
}(window, document));
