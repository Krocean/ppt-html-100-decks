/* 덱 015 공통 자료·공유 저장·계산·확인 도우미 */
(function (window, document) {
  "use strict";

  var NS = "d015.";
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

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  var PEOPLE = [
    { id: "p1",   name: "서지훈", dept: "기획",     role: "프로젝트 PM",    color: "#1D4ED8", baseHrs: 24, spec: "일정·범위 조율, 전체 진행", ext: false },
    { id: "p2",   name: "오하린", dept: "기획",     role: "구독 상품 기획", color: "#1D4ED8", baseHrs: 20, spec: "가격·도서 구성, 사전 알림", ext: false },
    { id: "p3",   name: "강민재", dept: "개발",     role: "결제 백엔드",    color: "#0F766E", baseHrs: 24, spec: "정기결제 API·송장 연동",   ext: false },
    { id: "p4",   name: "유채은", dept: "개발",     role: "웹 프론트엔드",  color: "#0F766E", baseHrs: 20, spec: "구독 신청·마이페이지 화면", ext: false },
    { id: "p5",   name: "배성우", dept: "디자인",   role: "패키지 디자인",  color: "#7C3AED", baseHrs: 16, spec: "상자 규격·인쇄 감리",      ext: false },
    { id: "p6",   name: "임소연", dept: "디자인",   role: "상세·UI 디자인", color: "#7C3AED", baseHrs: 16, spec: "상세페이지·안내 엽서 시안", ext: false },
    { id: "p7",   name: "조태현", dept: "물류",     role: "포장·출고 운영", color: "#B45309", baseHrs: 20, spec: "시험 포장·출고 현장 지휘", ext: false },
    { id: "p8",   name: "한예지", dept: "물류",     role: "도서 매입·재고", color: "#B45309", baseHrs: 16, spec: "도서 발주·입고 불량 검수", ext: false },
    { id: "p9",   name: "노경민", dept: "고객센터", role: "구독 CS·교환",   color: "#0369A1", baseHrs: 12, spec: "교환 기준·고객 응대 답변", ext: false },
    { id: "ext1", name: "외부 A", dept: "외부",     role: "인쇄·상자 제작소", color: "#475569", baseHrs: 0, spec: "상자 인쇄·가공 외주",     ext: true  },
    { id: "ext2", name: "외부 B", dept: "외부",     role: "정산·법무 자문",   color: "#475569", baseHrs: 0, spec: "정기결제 약관·법무 검토", ext: true  }
  ];

  var PEOPLE_BY_ID = {};
  PEOPLE.forEach(function (p) { PEOPLE_BY_ID[p.id] = p; });

  var SCOPES = [
    { id: "s1", no: "제외 01", title: "개인 맞춤 도서 추천", desc: "첫 호는 전 구독자 공통 3권 구성으로 나갑니다. 취향별 추천은 2단계로 미룹니다." },
    { id: "s2", no: "제외 02", title: "모바일 앱 전용 기능", desc: "구독 신청과 해지는 기존 모바일 웹에서만 받습니다. 앱 신규 화면은 만들지 않습니다." },
    { id: "s3", no: "제외 03", title: "해외·제주 당일 배송", desc: "1호 상자는 국내 일반 택배로만 발송합니다. 도서산간 익일 특송은 출시 뒤 검토합니다." }
  ];

  var WEEKS = [
    { w: 1, d: "3/8" },  { w: 2, d: "3/15" }, { w: 3, d: "3/22" }, { w: 4, d: "3/29" },
    { w: 5, d: "4/5" },  { w: 6, d: "4/12" }, { w: 7, d: "4/19" }, { w: 8, d: "4/26" },
    { w: 9, d: "5/3" },  { w: 10, d: "5/10" }, { w: 11, d: "5/17" }, { w: 12, d: "5/24" }
  ];

  var GATES = [
    {
      id: "g1", short: "관문 1", name: "상품·규격 확정", range: "일 1~4번",
      desc: "가격·도서 3권·약관·상자 발주",
      opts: [
        { val: "3/24", label: "3/24 (수)", sub: "3주차 · 빠른안", day: 16, week: 3 },
        { val: "3/26", label: "3/26 (금)", sub: "3주차 · 기준안", day: 18, week: 3 },
        { val: "3/31", label: "3/31 (수)", sub: "4주차 · 여유안", day: 23, week: 4 }
      ]
    },
    {
      id: "g2", short: "관문 2", name: "결제·화면 완료", range: "일 5~8번",
      desc: "정기결제·웹·상세·송장 연동",
      opts: [
        { val: "4/16", label: "4/16 (금)", sub: "6주차 · 기준안", day: 39, week: 6 },
        { val: "4/21", label: "4/21 (수)", sub: "7주차 · 5일 여유", day: 44, week: 7 },
        { val: "4/23", label: "4/23 (금)", sub: "7주차 · 최대 여유", day: 46, week: 7 }
      ]
    },
    {
      id: "g3", short: "관문 3", name: "시험 포장 통과", range: "일 9~12번",
      desc: "50상자 시험 배송·CS 기준표",
      opts: [
        { val: "5/7",  label: "5/7 (금)",  sub: "9주차 · 기준안", day: 60, week: 9 },
        { val: "5/12", label: "5/12 (수)", sub: "10주차 · 5일 여유", day: 65, week: 10 },
        { val: "5/14", label: "5/14 (금)", sub: "10주차 · 최대 여유", day: 67, week: 10 }
      ]
    },
    {
      id: "g4", short: "관문 4", name: "1호 상자 발송", range: "일 13~14번",
      desc: "재고 1,500부 검수·첫 출고",
      opts: [
        { val: "5/26", label: "5/26 (수)", sub: "12주차 · 이틀 당김", day: 79, week: 12 },
        { val: "5/28", label: "5/28 (금)", sub: "12주차 · 목표일", day: 81, week: 12 },
        { val: "6/2",  label: "6/2 (수)",  sub: "13주차 · 순연안", day: 86, week: 12 }
      ]
    }
  ];

  var GATE_DAY = {};
  GATES.forEach(function (g) {
    g.opts.forEach(function (o) { GATE_DAY[g.id + ":" + o.val] = o; });
  });

  var TASKS = [
    { id: "t01", no: "01", title: "구독 가격·혜택 확정", meta: "1주 · 관문 1",   gate: "g1", week1: true,  desc: "구독권 월 요금과 첫 달 혜택을 최종 확정한다" },
    { id: "t02", no: "02", title: "첫 호 도서 3권 선정", meta: "1주 · 관문 1",   gate: "g1", week1: true,  desc: "1호 상자에 담을 도서 3권과 선정 기준을 정한다" },
    { id: "t03", no: "03", title: "정기결제 약관 검토",  meta: "1~2주 · 관문 1", gate: "g1", week1: true,  desc: "자동 결제·중도 해지·환불 고지 문구를 확정한다" },
    { id: "t04", no: "04", title: "상자 규격·인쇄 발주", meta: "2~3주 · 관문 1", gate: "g1", week1: false, desc: "도서 3권과 엽서가 들어갈 상자 규격을 발주한다" },
    { id: "t05", no: "05", title: "정기결제 연동 개발",  meta: "4~5주 · 관문 2", gate: "g2", week1: false, desc: "월 1회 자동 승인·재시도·해지 API를 개발한다" },
    { id: "t06", no: "06", title: "구독 신청 화면 구현", meta: "4~6주 · 관문 2", gate: "g2", week1: false, desc: "상품 소개·신청·마이페이지 화면을 구현한다" },
    { id: "t07", no: "07", title: "상세·엽서 시안 완성", meta: "4~5주 · 관문 2", gate: "g2", week1: false, desc: "상세페이지와 동봉 안내 엽서 디자인을 마친다" },
    { id: "t08", no: "08", title: "물류 송장 자동 연동", meta: "5~6주 · 관문 2", gate: "g2", week1: false, desc: "구독 주문을 창고 송장 시스템에 자동 연결한다" },
    { id: "t09", no: "09", title: "50상자 시험 포장",   meta: "7주 · 관문 3",   gate: "g3", week1: false, desc: "사내 50상자를 포장·배송해 파손 여부를 본다" },
    { id: "t10", no: "10", title: "결제·배송 통합 점검", meta: "7~8주 · 관문 3", gate: "g3", week1: false, desc: "결제 승인부터 송장·배송 알림까지 전 구간 점검" },
    { id: "t11", no: "11", title: "CS 응대·교환 기준표", meta: "8~9주 · 관문 3", gate: "g3", week1: false, desc: "파본 교환·주소 변경·건너뛰기 처리 기준 확정" },
    { id: "t12", no: "12", title: "사전 알림 신청 오픈", meta: "8~9주 · 관문 3", gate: "g3", week1: false, desc: "기존 회원 대상 사전 알림 페이지와 안내 발송" },
    { id: "t13", no: "13", title: "1호 재고 입고·검수",  meta: "10~11주 · 관문 4", gate: "g4", week1: false, desc: "도서 1,500부와 상자·엽서 입고 및 불량 검수" },
    { id: "t14", no: "14", title: "1호 상자 첫 발송",    meta: "12주 · 관문 4",  gate: "g4", week1: false, desc: "5월 28일 첫 출고 포장·택배 인계·오류 대응" }
  ];

  var RULES = [
    {
      key: "cadence", no: "약속 01", title: "회의 주기",
      question: "진행 점검은 언제, 얼마나 모입니까?",
      note: "예외 메모: 연휴 주간은 전날 같은 시각으로 당깁니다.",
      opts: [
        { id: "c1", label: "매주 화·목 10:00 (15분)", short: "화·목 10:00 (15분)", desc: "주 2회 서서 진행 · 막힌 일만 확인" },
        { id: "c2", label: "매주 월 10:00 (30분)",    short: "매주 월 10:00 (30분)", desc: "주 1회 정기 점검 · 관문별 진척 확인" },
        { id: "c3", label: "매일 09:40 (10분)",       short: "매일 09:40 (10분)",   desc: "매일 아침 짧은 체크 · 막판 집중" }
      ]
    },
    {
      key: "blocker", no: "약속 02", title: "막히면 누구에게",
      question: "결정이 24시간 멈추면 누구에게 올립니까?",
      note: "예외 메모: 긴급 장애는 시각과 무관하게 전화로 알립니다.",
      opts: [
        { id: "b1", label: "서지훈 PM → 4시간 내 조율",    short: "서지훈 PM (4시간 내)", desc: "일정·범위 충돌은 PM이 당일 중재" },
        { id: "b2", label: "해당 일 '정하는 사람' 직접 호출", short: "정하는 사람 직접 호출", desc: "선발 명단의 결정권자가 24시간 내 판정" },
        { id: "b3", label: "직군 리드 2인 합의 (PM 배석)",  short: "직군 리드 2인 합의",   desc: "개발·물류 교차 이슈는 양쪽이 즉시 합의" }
      ]
    },
    {
      key: "record", no: "약속 03", title: "결정은 어디에",
      question: "바뀐 결정은 어디를 정본으로 봅니까?",
      note: "예외 메모: 구두 합의는 적기 전까지 결정으로 보지 않습니다.",
      opts: [
        { id: "r1", label: "이 킥오프 파일 + 사내 위키",   short: "킥오프 파일 + 위키",   desc: "명단은 이 파일, 세부 안건은 위키" },
        { id: "r2", label: "메신저 #구독상자-결정방",      short: "#구독상자-결정방 고정", desc: "결정 한 줄만 날짜와 함께 고정" },
        { id: "r3", label: "주간 회의록 문서 한 곳",       short: "주간 회의록 상단 누적", desc: "매주 월요일 회의록 상단에 누적" }
      ]
    }
  ];

  var RULE_BY_ID = {};
  RULES.forEach(function (r) {
    r.opts.forEach(function (o) { RULE_BY_ID[o.id] = o; });
  });

  function emptyRoster() {
    var r = {};
    TASKS.forEach(function (t) { r[t.id] = { d: "", w: "" }; });
    return r;
  }

  function defaultHours() {
    var h = {};
    PEOPLE.forEach(function (p) { if (!p.ext) { h[p.id] = p.baseHrs; } });
    return h;
  }

  function makePreset(pairs) {
    var r = emptyRoster(), k;
    for (k in pairs) {
      if (pairs.hasOwnProperty(k) && r[k]) {
        r[k].d = pairs[k][0] || "";
        r[k].w = pairs[k][1] || "";
      }
    }
    return r;
  }

  var PRESETS = {
    empty: emptyRoster(),
    overload: makePreset({
      t01: ["p1", "p2"], t02: ["p2", "p8"], t05: ["p3", "p3"],
      t06: ["p3", "p4"], t08: ["p3", "p3"], t10: ["p3", ""]
    }),
    full: makePreset({
      t01: ["p1", "p2"], t02: ["p2", "p8"], t03: ["p1", "ext2"], t04: ["p5", "ext1"],
      t05: ["p3", "p3"], t06: ["p2", "p4"], t07: ["p6", "p5"],   t08: ["p7", "p3"],
      t09: ["p7", "p7"], t10: ["p1", "p4"], t11: ["p9", "p9"],   t12: ["p2", "p6"],
      t13: ["p8", "p8"], t14: ["p1", "p7"]
    }),
    "full-over": makePreset({
      t01: ["p1", "p2"], t02: ["p2", "p8"], t03: ["p1", "ext2"], t04: ["p5", "ext1"],
      t05: ["p3", "p3"], t06: ["p3", "p4"], t07: ["p6", "p5"],   t08: ["p7", "p3"],
      t09: ["p7", "p7"], t10: ["p3", "p4"], t11: ["p9", "p9"],   t12: ["p3", "p6"],
      t13: ["p8", "p8"], t14: ["p1", "p7"]
    })
  };

  function normRoster(raw) {
    var r = emptyRoster();
    if (!raw || typeof raw !== "object") { return r; }
    TASKS.forEach(function (t) {
      var slot = raw[t.id];
      if (slot && typeof slot === "object") {
        if (slot.d && PEOPLE_BY_ID[slot.d]) { r[t.id].d = slot.d; }
        if (slot.w && PEOPLE_BY_ID[slot.w]) { r[t.id].w = slot.w; }
      }
    });
    return r;
  }

  function calcRoster(raw) {
    var r = normRoster(raw);
    var counts = {}, unassigned = 0, filled = 0, overloaded = [];
    PEOPLE.forEach(function (p) { counts[p.id] = 0; });
    TASKS.forEach(function (t) {
      var s = r[t.id];
      if (s.d) { counts[s.d]++; filled++; }
      if (s.w) { counts[s.w]++; filled++; }
      if (!(s.d && s.w)) { unassigned++; }
    });
    PEOPLE.forEach(function (p) {
      if (counts[p.id] >= 6) { overloaded.push(p.id); }
    });
    return { unassigned: unassigned, filled: filled, counts: counts, overloaded: overloaded };
  }

  function calcGates(raw) {
    var g = raw || {};
    var done = 0, d = {}, gaps = [], warnings = [];
    GATES.forEach(function (gate) {
      var v = g[gate.id] || "";
      var info = GATE_DAY[gate.id + ":" + v];
      if (info) { done++; d[gate.id] = info.day; }
    });
    if (d.g1 !== undefined && d.g2 !== undefined) {
      var g12 = d.g2 - d.g1;
      gaps.push(g12);
      if (g12 < 18) { warnings.push("개발 구간 " + g12 + "일(촉박)"); }
    } else {
      gaps.push(null);
    }
    if (d.g2 !== undefined && d.g3 !== undefined) {
      var g23 = d.g3 - d.g2;
      gaps.push(g23);
      if (g23 < 16) { warnings.push("시험 구간 " + g23 + "일(촉박)"); }
    } else {
      gaps.push(null);
    }
    if (d.g3 !== undefined && d.g4 !== undefined) {
      var g34 = d.g4 - d.g3;
      gaps.push(g34);
      if (g34 < 14) { warnings.push("입고 구간 " + g34 + "일(촉박)"); }
    } else {
      gaps.push(null);
    }
    if (g.g4 === "6/2") {
      warnings.push("목표일(5/28)보다 5일 늦어짐");
    }
    return { done: done, gaps: gaps, warnings: warnings, launch: g.g4 || "미정" };
  }

  function normHours(raw) {
    var h = defaultHours();
    if (!raw || typeof raw !== "object") { return h; }
    PEOPLE.forEach(function (p) {
      if (!p.ext && typeof raw[p.id] === "number" && !isNaN(raw[p.id])) {
        var v = Math.round(raw[p.id] / 4) * 4;
        if (v < 4) { v = 4; }
        if (v > 36) { v = 36; }
        h[p.id] = v;
      }
    });
    return h;
  }

  function calcHours(raw) {
    var h = normHours(raw), total = 0, tight = 0;
    PEOPLE.forEach(function (p) {
      if (!p.ext) {
        total += h[p.id];
        if (h[p.id] <= 8) { tight++; }
      }
    });
    return { total: total, avg: (total / 9).toFixed(1), tight: tight };
  }

  function mockFull() {
    return {
      roster: clone(PRESETS.full),
      gates: { g1: "3/26", g2: "4/16", g3: "5/7", g4: "5/28" },
      hours: defaultHours(),
      rules: { cadence: "c1", blocker: "b2", record: "r1" }
    };
  }

  /* 확인 식용 도우미 */
  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    if (typeof el.click === "function") {
      el.click();
    } else {
      var ev = document.createEvent("MouseEvents");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
      el.dispatchEvent(ev);
    }
    return true;
  }

  function jitterTap(sel, dx) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    var r = el.getBoundingClientRect();
    var cx = Math.round(r.left + r.width / 2);
    var cy = Math.round(r.top + r.height / 2);
    el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 1, clientX: cx, clientY: cy }));
    document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, cancelable: true, pointerId: 1, clientX: cx + (dx || 2), clientY: cy }));
    document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 1, clientX: cx + (dx || 2), clientY: cy }));
    return true;
  }

  function dragTo(srcSel, dstSel) {
    var src = document.querySelector(srcSel), dst = document.querySelector(dstSel);
    if (!src || !dst) { return false; }
    var sr = src.getBoundingClientRect(), dr = dst.getBoundingClientRect();
    var sx = Math.round(sr.left + sr.width / 2), sy = Math.round(sr.top + sr.height / 2);
    var tx = Math.round(dr.left + dr.width / 2), ty = Math.round(dr.top + dr.height / 2);
    src.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 2, clientX: sx, clientY: sy }));
    document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, cancelable: true, pointerId: 2, clientX: sx + 12, clientY: sy }));
    document.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, cancelable: true, pointerId: 2, clientX: tx, clientY: ty }));
    document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 2, clientX: tx, clientY: ty }));
    return true;
  }

  function layoutCheck(itemSel) {
    var fit = document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
    var small = 0, overlap = 0, clip = 0;
    var all = document.body.getElementsByTagName("*"), i, j, el, cs, node, hasTxt;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|SVG|PATH|POLYLINE|RECT|CIRCLE|LINE)$/i.test(el.tagName)) { continue; }
      if (el.closest && el.closest(".is-meta, .ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-shade")) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.offsetParent === null) { continue; }
      hasTxt = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasTxt = true; break; }
      }
      if (hasTxt && parseFloat(cs.fontSize) < 17.9) { small++; }
    }
    if (itemSel) {
      var items = document.querySelectorAll(itemSel), rects = [], r;
      for (i = 0; i < items.length; i++) {
        if (items[i].offsetParent === null) { continue; }
        r = items[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { rects.push(r); }
      }
      for (i = 0; i < rects.length; i++) {
        for (j = i + 1; j < rects.length; j++) {
          var a = rects[i], b = rects[j];
          if (a.left + 1 < b.right && b.left + 1 < a.right && a.top + 1 < b.bottom && b.top + 1 < a.bottom) {
            overlap++;
          }
        }
      }
    }
    var noclips = document.querySelectorAll("[data-noclip]");
    for (i = 0; i < noclips.length; i++) {
      el = noclips[i];
      if (el.offsetParent === null) { continue; }
      if (el.scrollWidth > el.clientWidth + 1) { clip++; }
    }
    return "fit=" + fit + ";small=" + small + ";overlap=" + overlap + ";clip=" + clip;
  }

  window.D15 = {
    DATA: {
      company: "책갈피",
      project: "월간 구독 상자 출시 프로젝트",
      kickoffDate: "2027. 03. 08.",
      launchDate: "2027. 05. 28.",
      people: PEOPLE,
      peopleById: PEOPLE_BY_ID,
      scopes: SCOPES,
      weeks: WEEKS,
      gates: GATES,
      gateDay: GATE_DAY,
      tasks: TASKS,
      rules: RULES,
      ruleById: RULE_BY_ID
    },
    PRESETS: PRESETS,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    clone: clone,
    emptyRoster: emptyRoster,
    defaultHours: defaultHours,
    normRoster: normRoster,
    normHours: normHours,
    calcRoster: calcRoster,
    calcGates: calcGates,
    calcHours: calcHours,
    mockFull: mockFull,
    tap: tap,
    jitterTap: jitterTap,
    dragTo: dragTo,
    layoutCheck: layoutCheck
  };
}(window, document));
