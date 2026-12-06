/* Deck 021: Shared Data, Cross-Slide State, Answer Frame & Probe Helpers */
(function (W) {
  "use strict";

  var NS = "d021.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = W.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      W.localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) {}
  }

  function shDel(k) {
    delete mem[k];
    try {
      W.localStorage.removeItem(NS + k);
    } catch (e) {}
  }

  var INDUSTRIES = {
    cafe: {
      code: "cafe",
      name: "카페·베이커리",
      short: "카페",
      client: "밀결 베이커리 카페",
      summary: "3개 매장 · 직원 30명",
      keywords: "오픈·마감·대타",
      unitPlace: "매장",
      unitNew: "새 알바",
      shifts: ["오픈", "마감"],
      stores: [
        { name: "성수 본점", count: 12, inToday: 8, gap: 0, status: "확정" },
        { name: "합정 2호점", count: 10, inToday: 6, gap: 1, status: "확인 중" },
        { name: "잠실 3호점", count: 8, inToday: 5, gap: 0, status: "확정" }
      ],
      prep: ["앞치마와 미끄럼방지화 지참", "포스 결제·마감 체크표 확인", "오픈 10분 전 매장 출근 체크"]
    },
    restaurant: {
      code: "restaurant",
      name: "식당·주점",
      short: "식당",
      client: "소담 한식 다이닝",
      summary: "3개 매장 · 직원 30명",
      keywords: "런치·디너·홀·주방",
      unitPlace: "매장",
      unitNew: "새 직원",
      shifts: ["런치", "디너"],
      stores: [
        { name: "광화문 본점", count: 12, inToday: 8, gap: 0, status: "확정" },
        { name: "여의도 2호점", count: 10, inToday: 6, gap: 1, status: "확인 중" },
        { name: "강남 3호점", count: 8, inToday: 5, gap: 0, status: "확정" }
      ],
      prep: ["주방화·위생모 착용 안내", "홀·주방 동선표 미리 읽기", "브레이크타임·식사 시간 안내"]
    },
    academy: {
      code: "academy",
      name: "학원·교습소",
      short: "학원",
      client: "푸른별 수학학원",
      summary: "3개 캠퍼스 · 강사·조교 30명",
      keywords: "오후반·저녁반·특강",
      unitPlace: "캠퍼스",
      unitNew: "새 조교",
      shifts: ["오후반", "저녁반"],
      stores: [
        { name: "목동 본원", count: 12, inToday: 8, gap: 0, status: "확정" },
        { name: "분당 2관", count: 10, inToday: 6, gap: 1, status: "확인 중" },
        { name: "송파 3관", count: 8, inToday: 5, gap: 0, status: "확정" }
      ],
      prep: ["학년별 수업 교재 위치 확인", "학생 출결표 기록 방식 안내", "강의실 배치표·비상 연락망"]
    },
    clinic: {
      code: "clinic",
      name: "병의원·클리닉",
      short: "병의원",
      client: "해맑은 치과의원",
      summary: "3개 지점 · 직원 30명",
      keywords: "오전·오후·야간진료",
      unitPlace: "지점",
      unitNew: "새 직원",
      shifts: ["오전", "오후"],
      stores: [
        { name: "교대 본원", count: 12, inToday: 8, gap: 0, status: "확정" },
        { name: "판교 2지점", count: 10, inToday: 6, gap: 1, status: "확인 중" },
        { name: "마곡 3지점", count: 8, inToday: 5, gap: 0, status: "확정" }
      ],
      prep: ["진료복·명찰 수령 위치 안내", "데스크 접수 응대표 확인", "오전·야간 교대 인수인계표"]
    }
  };

  var IND_ORDER = ["cafe", "restaurant", "academy", "clinic"];

  var TOPICS = [
    {
      id: "t01", num: "01", slide: 3, cat: "근무표",
      quote: "근무표 짜는 데 일요일 밤이 다 간다",
      hint: "지난주 표 끌어와 빈칸만",
      answer: "지난주 표를 끌어와 빈칸 3개만 채우면 끝납니다",
      metric: "작성 90분 → 8분",
      proof: [
        "지난주 배정 7칸을 버튼 한 번으로 그대로 가져옵니다.",
        "휴무가 들어온 빈칸 3개만 주황 테두리로 따로 보여 드립니다.",
        "가능한 직원 가운데 한 번 눌러 배정하고 바로 확정합니다."
      ]
    },
    {
      id: "t02", num: "02", slide: 4, cat: "대타",
      quote: "대타 구하려고 단톡방에 열 번 묻는다",
      hint: "되는 3명에게만 알림 발송",
      answer: "그 시간에 되는 직원 3명에게만 알림이 갑니다",
      metric: "단톡방 10회 → 0회",
      proof: [
        "이미 근무 중이거나 휴무인 직원은 목록에서 자동 제외합니다.",
        "시간이 비는 3명에게만 대타 요청 알림을 보냅니다.",
        "한 명이 수락하면 나머지 2명에게 마감 안내가 바로 갑니다."
      ]
    },
    {
      id: "t03", num: "03", slide: 5, cat: "수당",
      quote: "수당 계산이 매번 헷갈린다",
      hint: "기록에서 계산식이 줄로",
      answer: "근무 기록에서 시급과 추가 항목이 계산식 그대로 펼쳐집니다",
      metric: "검산 3시간 → 15분",
      proof: [
        "기본 근무·추가 근무·주휴 환산(예시)을 항목별 수식으로 나눕니다.",
        "각 줄을 누르면 어느 날짜 기록에서 합산됐는지 바로 열립니다.",
        "실제 지급 기준은 사업장 약정과 노무 확인 내용으로 맞춥니다."
      ]
    },
    {
      id: "t04", num: "04", slide: 6, cat: "출퇴근",
      quote: "지각을 따지면 사이가 틀어진다",
      hint: "사람 대신 기록이 안내",
      answer: "사람이 지적하지 않고 매장 위치 출퇴근 기록이 말합니다",
      metric: "구두 지적 → 기록 확인",
      proof: [
        "정시·5분·10분 등 매장 기준을 미리 정해 두고 자동 분류합니다.",
        "기준을 넘긴 기록만 점장 화면에 '확인 필요'로 표시됩니다.",
        "직원에게 확인 요청 알림이 차분한 문구로 전달됩니다."
      ]
    },
    {
      id: "t05", num: "05", slide: 7, cat: "명세서",
      quote: "급여 명세서를 엑셀로 만든다",
      hint: "세 번 눌러 30명 발송",
      answer: "월말 하루 걸리던 명세서 30건이 세 번 눌러 10분에 끝납니다",
      metric: "월말 하루 → 10분",
      proof: [
        "세 지점 30명 근무 기록을 한 화면에서 바로 집계합니다.",
        "직원별 명세서를 미리 보고 이상이 없으면 일괄 발송합니다.",
        "엑셀 복사·붙여넣기와 개별 파일 전송을 없앱니다."
      ]
    },
    {
      id: "t06", num: "06", slide: 8, cat: "퇴사",
      quote: "그만두는 사람 정산이 겁난다",
      hint: "퇴사일별 급여·확인표",
      answer: "퇴사일을 고르면 마지막 급여와 확인할 서류 목록이 정리됩니다",
      metric: "누락 불안 → 4항목 체크",
      proof: [
        "퇴사일을 고르면 마지막 달 근무일과 예시 급여가 바로 계산됩니다.",
        "입사일 기준으로 장기근무 정산 확인 대상 여부를 안내합니다.",
        "확인 체크리스트 4항목으로 빠뜨리기 쉬운 절차를 챙깁니다."
      ]
    },
    {
      id: "t07", num: "07", slide: 9, cat: "다매장",
      quote: "{place}마다 방식이 다르다",
      hint: "세 곳 현황을 한 화면에",
      answer: "{place} 세 곳의 출근·결원·근무표를 한 화면에서 봅니다",
      metric: "3곳 취합 → 한 화면",
      proof: [
        "전체 30명의 출근 현황과 결원 여부를 실시간으로 모아 봅니다.",
        "결원이 생긴 지점을 누르면 근처 지점 인력 지원을 연결합니다.",
        "지점마다 다른 양식을 하나로 통일해 보고 시간을 줄입니다."
      ]
    },
    {
      id: "t08", num: "08", slide: 10, cat: "온보딩",
      quote: "{newbie}에게 같은 설명을 반복한다",
      hint: "D-3·D-1·당일 자동 안내",
      answer: "입사 등록 한 번이면 첫 출근 안내가 휴대폰으로 차례대로 갑니다",
      metric: "반복 설명 40분 → 5분",
      proof: [
        "출근 3일 전·전날·당일 안내를 시점별로 미리 묶어 둡니다.",
        "준비물·복장·출퇴근 체크법을 휴대폰 카드 한 장으로 보냅니다.",
        "점장이 바쁜 시간대에 같은 말을 되풀이하지 않아도 됩니다."
      ]
    },
    {
      id: "t09", num: "09", slide: 11, cat: "인건비",
      quote: "인건비 비율을 월말에야 안다",
      hint: "오늘까지 누적 비율 확인",
      answer: "오늘까지 쌓인 인건비와 매출 비율을 매일 확인합니다",
      metric: "월말 확인 → 매일 확인",
      proof: [
        "오늘까지 누적 비율과 월말 예상 비율을 목표선과 나란히 봅니다.",
        "목표 비율을 넘기면 남은 기간 교대 조정 효과를 바로 셈합니다.",
        "월말 정산 때 놀라지 않고 주 단위로 운영을 조절합니다."
      ]
    },
    {
      id: "t10", num: "10", slide: 12, cat: "휴가",
      quote: "휴가 신청이 카톡에 흩어진다",
      hint: "승인 즉시 근무표 반영",
      answer: "휴가 신청, 승인, 근무표 빈칸 반영이 한 줄로 이어집니다",
      metric: "카톡 검색 → 1클릭 반영",
      proof: [
        "직원이 신청한 휴가가 한 목록에 모여 대기 건수를 바로 봅니다.",
        "승인 단추를 누르는 즉시 해당 날짜 근무표에 빈칸 알림이 뜹니다.",
        "누가 언제 쉬는지 단톡방을 뒤질 필요가 없어집니다."
      ]
    },
    {
      id: "t11", num: "11", slide: 13, cat: "계약서",
      quote: "근로계약서를 종이로 받는다",
      hint: "휴대폰 서명·날짜별 보관",
      answer: "휴대폰으로 보내고 서명하면 날짜별로 보관함에 쌓입니다",
      metric: "종이 분실 → 30/30 보관",
      proof: [
        "사업장 표준 양식에 근무 조건을 채워 휴대폰으로 보냅니다.",
        "직원이 내용을 확인하고 서명하면 발송·서명 시각이 함께 남습니다.",
        "지점별 보관함에서 미완료 인원을 한눈에 확인합니다."
      ]
    },
    {
      id: "t12", num: "12", slide: 14, cat: "기록묶음",
      quote: "점검이 나오면 낼 서류가 없다",
      hint: "기본 기록 4종 한 묶음",
      answer: "기간만 고르면 근무·급여 기본 기록 묶음이 한 번에 모입니다",
      metric: "하루 찾기 → 한 번에 정리",
      proof: [
        "계약서·출퇴근·급여 내역·휴가 기록 4종을 기간별로 집계합니다.",
        "지점 하나만 뽑거나 3곳 전체를 한 번에 묶어 정리합니다.",
        "사업장별 추가 서류는 관할 안내에 맞춰 보완할 수 있습니다."
      ]
    }
  ];

  var PILOT_DATES = [
    { start: "2027-05-24", label: "5월 24일 (월)", end: "2027-06-06", range: "2027. 05. 24 (월) ~ 06. 06 (일)" },
    { start: "2027-05-31", label: "5월 31일 (월)", end: "2027-06-13", range: "2027. 05. 31 (월) ~ 06. 13 (일)" },
    { start: "2027-06-07", label: "6월 7일 (월)", end: "2027-06-20", range: "2027. 06. 07 (월) ~ 06. 20 (일)" },
    { start: "2027-06-14", label: "6월 14일 (월)", end: "2027-06-27", range: "2027. 06. 14 (월) ~ 06. 27 (일)" }
  ];

  function defaultState() {
    return {
      t: 0,
      industry: "cafe",
      picked: [],
      done: [],
      later: [],
      pilotStoreIdx: 0,
      pilotDate: "2027-05-24",
      confirmed: false
    };
  }

  function sanitizeState(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== "object") { return base; }
    base.t = typeof raw.t === "number" ? raw.t : 0;
    base.industry = INDUSTRIES[raw.industry] ? raw.industry : "cafe";
    var validIds = {};
    TOPICS.forEach(function (tp) { validIds[tp.id] = true; });
    if (Array.isArray(raw.picked)) {
      raw.picked.forEach(function (id) {
        if (validIds[id] && base.picked.indexOf(id) < 0 && base.picked.length < 3) {
          base.picked.push(id);
        }
      });
    }
    if (Array.isArray(raw.done)) {
      raw.done.forEach(function (id) {
        if (validIds[id] && base.done.indexOf(id) < 0) { base.done.push(id); }
      });
    }
    if (Array.isArray(raw.later)) {
      raw.later.forEach(function (id) {
        if (validIds[id] && base.later.indexOf(id) < 0 && base.picked.indexOf(id) < 0) {
          base.later.push(id);
        }
      });
    }
    base.pilotStoreIdx = (typeof raw.pilotStoreIdx === "number" && raw.pilotStoreIdx >= 0 && raw.pilotStoreIdx <= 2) ? raw.pilotStoreIdx : 0;
    base.pilotDate = isValidPilotDate(raw.pilotDate) ? raw.pilotDate : "2027-05-24";
    base.confirmed = !!raw.confirmed;
    return base;
  }

  function isValidPilotDate(start) {
    if (findDate(start)) { return true; }
    if (typeof start !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(start)) { return false; }
    var parts = start.split("-");
    var ms = Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return ms >= Date.UTC(2027, 4, 24) && ms <= Date.UTC(2027, 6, 12);
  }

  function findDate(start) {
    for (var i = 0; i < PILOT_DATES.length; i++) {
      if (PILOT_DATES[i].start === start) { return PILOT_DATES[i]; }
    }
    return null;
  }

  function dateInfo(start) {
    var f = findDate(start);
    if (f) { return f; }
    // Compute 14-day range for stepped Mondays
    var parts = String(start || "2027-05-24").split("-");
    var dt = new Date(Date.UTC(Number(parts[0]) || 2027, (Number(parts[1]) || 5) - 1, Number(parts[2]) || 24));
    var endDt = new Date(dt.getTime() + 13 * 86400000);
    function p2(n) { return n < 10 ? "0" + n : String(n); }
    var sStr = dt.getUTCFullYear() + "-" + p2(dt.getUTCMonth() + 1) + "-" + p2(dt.getUTCDate());
    var eStr = endDt.getUTCFullYear() + "-" + p2(endDt.getUTCMonth() + 1) + "-" + p2(endDt.getUTCDate());
    var rng = dt.getUTCFullYear() + ". " + p2(dt.getUTCMonth() + 1) + ". " + p2(dt.getUTCDate()) + " (월) ~ " + p2(endDt.getUTCMonth() + 1) + ". " + p2(endDt.getUTCDate()) + " (일)";
    return { start: sStr, end: eStr, label: (dt.getUTCMonth() + 1) + "월 " + dt.getUTCDate() + "일 (월)", range: rng };
  }

  function shiftWeeks(start, deltaWeeks) {
    var parts = String(start || "2027-05-24").split("-");
    var dt = new Date(Date.UTC(Number(parts[0]) || 2027, (Number(parts[1]) || 5) - 1, Number(parts[2]) || 24));
    dt = new Date(dt.getTime() + deltaWeeks * 7 * 86400000);
    var minMs = Date.UTC(2027, 4, 24);
    var maxMs = Date.UTC(2027, 6, 12);
    if (dt.getTime() < minMs) { dt = new Date(minMs); }
    if (dt.getTime() > maxMs) { dt = new Date(maxMs); }
    function p2(n) { return n < 10 ? "0" + n : String(n); }
    return dt.getUTCFullYear() + "-" + p2(dt.getUTCMonth() + 1) + "-" + p2(dt.getUTCDate());
  }

  function getInd(code) {
    return INDUSTRIES[code] || INDUSTRIES.cafe;
  }

  function getTopic(id) {
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].id === id) { return TOPICS[i]; }
    }
    return TOPICS[0];
  }

  function fmtText(str, indCode) {
    var ind = getInd(indCode);
    return String(str)
      .replace(/\{place\}/g, ind.unitPlace)
      .replace(/\{newbie\}/g, ind.unitNew)
      .replace(/\{s1\}/g, ind.shifts[0])
      .replace(/\{s2\}/g, ind.shifts[1]);
  }

  function fmtWon(n) {
    return Number(n).toLocaleString("en-US") + "원";
  }

  function fmtNum(n) {
    return Number(n).toLocaleString("en-US");
  }

  function readShared() {
    var st = sanitizeState(shGet("state", null));
    var indOnly = shGet("industry", null);
    if (indOnly && INDUSTRIES[indOnly] && st.t === 0) {
      st.industry = indOnly;
    }
    return st;
  }

  function writeShared(st) {
    st.t = (st.t || 0) + 1;
    shSet("state", st);
    shSet("industry", st.industry);
  }

  function gotoSlide(n) {
    try {
      if (W.pptHtml && typeof W.pptHtml.gotoSlide === "function") {
        W.pptHtml.gotoSlide(n);
      }
    } catch (e) {}
  }

  // Answer slide shared chrome mount + update
  function mountAnswerChrome(topicId, onDoneToggle) {
    var tp = getTopic(topicId);
    var app = document.getElementById("app");
    if (!app) { return; }

    var shared = readShared();
    var localDone = false;
    try { localDone = !!W.PH.kept("done", false); } catch (e) {}
    var isDone = localDone || shared.done.indexOf(topicId) >= 0;

    function syncHeader() {
      var st = readShared();
      var ind = getInd(st.industry);
      var pickIdx = st.picked.indexOf(topicId);
      var doneNow = isDone || st.done.indexOf(topicId) >= 0;
      isDone = doneNow;

      var tagEl = document.getElementById("ctx-tag");
      var orderEl = document.getElementById("ctx-order");
      var indEl = document.getElementById("ctx-ind");
      var nextBtn = document.getElementById("btn-next-pick");
      var quoteEl = document.getElementById("pain-quote");
      var titleEl = document.getElementById("ans-title");
      var proofEl = document.getElementById("proof-list");
      var metricEl = document.getElementById("metric-val");
      var doneBtn = document.getElementById("btn-mark-done");

      if (tagEl) { tagEl.textContent = "고민 " + tp.num + " · " + tp.cat; }
      if (orderEl) {
        orderEl.textContent = pickIdx >= 0 ? ("오늘 고르신 " + (pickIdx + 1) + "/3") : ("열두 개 고민 중 " + tp.num);
      }
      if (indEl) { indEl.textContent = ind.name + " · " + ind.client; }
      if (quoteEl) { quoteEl.textContent = "“" + fmtText(tp.quote, st.industry) + "”"; }
      if (titleEl) { titleEl.textContent = fmtText(tp.answer, st.industry); }
      if (proofEl) {
        proofEl.innerHTML = tp.proof.map(function (line) {
          return "<li>" + fmtText(line, st.industry) + "</li>";
        }).join("");
      }
      if (metricEl) { metricEl.textContent = tp.metric; }

      if (nextBtn) {
        if (pickIdx >= 0 && pickIdx < st.picked.length - 1) {
          var nextTp = getTopic(st.picked[pickIdx + 1]);
          nextBtn.textContent = "다음 고른 고민 (" + nextTp.slide + "장) →";
          nextBtn.setAttribute("data-target-slide", String(nextTp.slide));
        } else if (pickIdx >= 0) {
          nextBtn.textContent = "2장 요약으로 →";
          nextBtn.setAttribute("data-target-slide", "2");
        } else {
          var nxt = tp.slide < 14 ? tp.slide + 1 : 2;
          nextBtn.textContent = nxt === 2 ? "2장 고민 벽으로 →" : ("다음 고민 (" + nxt + "장) →");
          nextBtn.setAttribute("data-target-slide", String(nxt));
        }
      }

      if (doneBtn) {
        doneBtn.className = doneNow ? "done-cta is-done" : "done-cta btn-accent";
        doneBtn.textContent = doneNow ? "벽에 확인 완료로 기록됨 ✓" : "이 답 확인 완료 ✓ (벽에 기록)";
      }
      return { state: st, ind: ind, done: doneNow };
    }

    var wallBtn = document.getElementById("btn-wall");
    if (wallBtn) {
      wallBtn.addEventListener("click", function () { gotoSlide(2); });
    }
    var nextBtn = document.getElementById("btn-next-pick");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        var n = Number(nextBtn.getAttribute("data-target-slide")) || 2;
        gotoSlide(n);
      });
    }
    var doneBtn = document.getElementById("btn-mark-done");
    if (doneBtn) {
      doneBtn.addEventListener("click", function () {
        isDone = !isDone;
        var st = readShared();
        var i = st.done.indexOf(topicId);
        if (isDone && i < 0) { st.done.push(topicId); }
        if (!isDone && i >= 0) { st.done.splice(i, 1); }
        writeShared(st);
        try { W.PH.keep("done", isDone); } catch (e) {}
        syncHeader();
        if (onDoneToggle) { onDoneToggle(isDone); }
      });
    }

    return {
      sync: syncHeader,
      getDone: function () { return isDone; },
      setDone: function (v) {
        isDone = !!v;
        try { W.PH.keep("done", v ? true : null); } catch (e) {}
        syncHeader();
      }
    };
  }

  // Verification helpers for probes.json
  function checkOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) { return "false"; }
    var app = document.getElementById("app");
    if (!app) { return "true"; }
    var r = app.getBoundingClientRect();
    if (r.width > 1281 || r.height > 721) { return "false"; }
    return "true";
  }

  function countSmallText() {
    var app = document.getElementById("app");
    if (!app) { return 0; }
    var nodes = app.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.classList && el.classList.contains("legal-note")) { continue; }
      if (el.tagName === "SVG" || el.tagName === "PATH" || el.tagName === "LINE" || el.tagName === "CIRCLE" || el.tagName === "RECT") { continue; }
      var cs = W.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
      var hasDirectText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (!hasDirectText) { continue; }
      var fs = parseFloat(cs.fontSize) || 0;
      if (fs < 17.5) { bad++; }
    }
    return bad;
  }

  function checkOverlap(selector) {
    var els = Array.prototype.slice.call(document.querySelectorAll(selector)).filter(function (el) {
      var cs = W.getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
    var pairs = 0;
    for (var i = 0; i < els.length; i++) {
      var a = els[i].getBoundingClientRect();
      for (var j = i + 1; j < els.length; j++) {
        var b = els[j].getBoundingClientRect();
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1) { pairs++; }
      }
    }
    return pairs;
  }

  function clickSel(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.click();
    return true;
  }

  function clickAttr(attr, val) {
    var els = document.querySelectorAll("[" + attr + "]");
    for (var i = 0; i < els.length; i++) {
      if (els[i].getAttribute(attr) === String(val)) {
        els[i].click();
        return true;
      }
    }
    return false;
  }

  W.D21 = {
    DATA: {
      industries: INDUSTRIES,
      indOrder: IND_ORDER,
      topics: TOPICS,
      pilotDates: PILOT_DATES
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    defaultState: defaultState,
    sanitizeState: sanitizeState,
    readShared: readShared,
    writeShared: writeShared,
    getInd: getInd,
    getTopic: getTopic,
    fmtText: fmtText,
    fmtWon: fmtWon,
    fmtNum: fmtNum,
    dateInfo: dateInfo,
    shiftWeeks: shiftWeeks,
    gotoSlide: gotoSlide,
    mountAnswerChrome: mountAnswerChrome,
    checkOverflow: checkOverflow,
    countSmallText: countSmallText,
    checkOverlap: checkOverlap,
    click: clickSel,
    clickAttr: clickAttr,
    probe: function () { return "unset"; },
    zero: function () { shSet("state", defaultState()); shSet("industry", "cafe"); }
  };
})(window);
