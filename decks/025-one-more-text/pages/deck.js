/* 덱 025 공통 자료·계산·공유·점검 도우미 */
(function () {
  var NS = "d025.";
  var mem = {};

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

  var CHANNELS = [
    { id: "msg", name: "브랜드 메신저", short: "메", kind: "direct", kindLabel: "직접 알림", budget: 1200, color: "#1D4ED8", role: "구독 혜택·재입고·마감 안내를 대화창으로 전달" },
    { id: "sms", name: "문자(LMS)", short: "문", kind: "direct", kindLabel: "직접 알림", budget: 900, color: "#6D28D9", role: "할인 쿠폰과 마감 직전 전환을 노리는 장문 문자" },
    { id: "push", name: "앱 푸시", short: "앱", kind: "direct", kindLabel: "직접 알림", budget: 300, color: "#047857", role: "장바구니·쿠폰 만료·주차 오픈을 잠금화면으로 알림" },
    { id: "mail", name: "이메일", short: "이", kind: "direct", kindLabel: "직접 알림", budget: 200, color: "#0369A1", role: "급여량 표·원재료·배송 가이드 등 긴 정보 전달" },
    { id: "sns", name: "SNS 피드 광고", short: "피", kind: "ad", kindLabel: "타겟 광고", budget: 2400, color: "#B45309", role: "체험팩 조회 고객에게 식단·후기 카드 리타게팅" },
    { id: "search", name: "검색 광고", short: "검", kind: "ad", kindLabel: "타겟 광고", budget: 1800, color: "#475569", role: "사료·정기배송 검색 시 상단 비교 문구 노출" },
    { id: "banner", name: "커뮤니티 배너", short: "배", kind: "ad", kindLabel: "타겟 광고", budget: 1200, color: "#9D174D", role: "반려견 카페·블로그 체험단 후기 배너 집행" }
  ];

  var CH_MAP = {};
  for (var ci = 0; ci < CHANNELS.length; ci++) {
    CH_MAP[CHANNELS[ci].id] = CHANNELS[ci];
  }

  /* 4주(28일): 2027-04-05(월) ~ 2027-05-02(일) */
  var DOW = ["월", "화", "수", "목", "금", "토", "일"];
  var DAYS = [];
  for (var d = 1; d <= 28; d++) {
    var m = d <= 26 ? 4 : 5;
    var dom = d <= 26 ? (d + 4) : (d - 26);
    var wk = Math.floor((d - 1) / 7) + 1;
    var dow = DOW[(d - 1) % 7];
    DAYS.push({
      day: d,
      week: wk,
      month: m,
      dom: dom,
      dow: dow,
      shortDate: m + "/" + dom,
      label: m + "월 " + dom + "일 (" + dow + ")",
      fullLabel: m + "월 " + dom + "일 " + dow + "요일"
    });
  }

  /* 김지은 4주 원안 31건 (rank: 해당 주차 우선순위 1..10) */
  var EVENTS = [
    { id: "e01", day: 1, week: 1, time: "09:30", ch: "push", rank: 1, text: "(광고) 멍밥상 봄 정기배송 오픈. 보리 맞춤 식단 확인하기" },
    { id: "e02", day: 2, week: 1, time: "11:20", ch: "sns", rank: 4, text: "봄철 털갈이 맞춤 화식, 첫 달 30% 체험 보기" },
    { id: "e03", day: 3, week: 1, time: "12:10", ch: "msg", rank: 2, text: "(광고) 멍밥상 봄 정기배송 첫 주문 안내 · 수신거부 안내" },
    { id: "e04", day: 5, week: 1, time: "10:00", ch: "mail", rank: 5, text: "(광고) 소형견 봄철 급여량 표와 정기배송 후기 모음" },
    { id: "e05", day: 6, week: 1, time: "14:30", ch: "sms", rank: 3, text: "(광고) 멍밥상 체험 고객 전용 첫 정기배송 1만 원 쿠폰 · 수신거부 안내" },
    { id: "e06", day: 7, week: 1, time: "16:00", ch: "sns", rank: 6, text: "3살 푸들 보호자들이 고른 봄 식단 구성 보기" },

    { id: "e07", day: 8, week: 2, time: "10:00", ch: "msg", rank: 1, text: "(광고) 지난 체험팩 연어 레시피 봄 물량 입고 · 수신거부 안내" },
    { id: "e08", day: 9, week: 2, time: "15:10", ch: "search", rank: 4, text: "강아지 정기배송 사료 비교 — 멍밥상 봄 체험" },
    { id: "e09", day: 10, week: 2, time: "11:00", ch: "mail", rank: 5, text: "(광고) 정기배송 주기 변경·건너뛰기 30초 안내" },
    { id: "e10", day: 11, week: 2, time: "14:20", ch: "banner", rank: 6, text: "반려견 카페 봄 사료 전환 체험단 후기 모음" },
    { id: "e11", day: 12, week: 2, time: "09:30", ch: "push", rank: 3, text: "(광고) 장바구니에 담은 봄 체험 구성, 오늘 쿠폰 적용 가능" },
    { id: "e12", day: 12, week: 2, time: "13:30", ch: "msg", rank: 2, text: "(광고) 2주차 배송비 무료 혜택 마감 안내 · 수신거부 안내" },

    { id: "e13", day: 15, week: 3, time: "09:40", ch: "push", rank: 1, text: "(광고) 3주차 시작, 정기배송 첫 달 소포장 간식 증정" },
    { id: "e14", day: 15, week: 3, time: "16:20", ch: "sns", rank: 8, text: "봄 산책 뒤 급여하기 좋은 소포장 화식 보기" },
    { id: "e15", day: 16, week: 3, time: "12:30", ch: "msg", rank: 2, text: "(광고) 소형견 보호자 72%가 고른 2주 주기 플랜 · 수신거부 안내" },
    { id: "e16", day: 17, week: 3, time: "10:15", ch: "sms", rank: 3, text: "(광고) 멍밥상 3주차 첫 구독 1만 2천 원 할인 코드 · 수신거부 안내" },
    { id: "e17", day: 17, week: 3, time: "18:10", ch: "push", rank: 7, text: "(광고) 할인 코드 만료 48시간 전 알림" },
    { id: "e18", day: 18, week: 3, time: "11:40", ch: "mail", rank: 4, text: "(광고) 원재료 원산지 공개와 냉장 배송 과정" },
    { id: "e19", day: 19, week: 3, time: "14:00", ch: "msg", rank: 5, text: "(광고) 주말 주문 시 월요일 도착 안내 · 수신거부 안내" },
    { id: "e20", day: 20, week: 3, time: "13:20", ch: "sns", rank: 9, text: "체험팩 뒤 정기배송으로 바꾼 보호자 인터뷰" },
    { id: "e21", day: 21, week: 3, time: "17:00", ch: "search", rank: 6, text: "푸들 맞춤 사료 정기배송 — 멍밥상" },

    { id: "e22", day: 22, week: 4, time: "09:30", ch: "push", rank: 1, text: "(광고) 봄 캠페인 마지막 주 시작 안내" },
    { id: "e23", day: 22, week: 4, time: "13:00", ch: "msg", rank: 2, text: "(광고) 4월 한정 혜택 종료 D-6 안내 · 수신거부 안내" },
    { id: "e24", day: 23, week: 4, time: "11:10", ch: "sms", rank: 3, text: "(광고) 멍밥상 봄 혜택 마감 전 마지막 쿠폰 · 수신거부 안내" },
    { id: "e25", day: 24, week: 4, time: "10:30", ch: "mail", rank: 4, text: "(광고) 5월 배송 일정과 첫 구독 체크리스트" },
    { id: "e26", day: 24, week: 4, time: "15:40", ch: "banner", rank: 9, text: "멍밥상 봄 캠페인 마감 임박 안내 배너" },
    { id: "e27", day: 25, week: 4, time: "14:20", ch: "push", rank: 6, text: "(광고) 쿠폰함 미사용 혜택 1건이 남아 있습니다" },
    { id: "e28", day: 26, week: 4, time: "12:00", ch: "msg", rank: 5, text: "(광고) 4월 마지막 날, 첫 달 할인 마감 임박 · 수신거부 안내" },
    { id: "e29", day: 26, week: 4, time: "17:45", ch: "sns", rank: 8, text: "봄 캠페인 마지막 주말, 30초 식단 추천" },
    { id: "e30", day: 27, week: 4, time: "11:30", ch: "sms", rank: 7, text: "(광고) 내일 종료: 정기배송 첫 달 할인 링크 · 수신거부 안내" },
    { id: "e31", day: 28, week: 4, time: "16:30", ch: "push", rank: 10, text: "(광고) 오늘 마감: 봄 캠페인 첫 구독 혜택" }
  ];

  var EXTRA_SMS = {
    id: "extra-sms",
    day: 12,
    week: 2,
    time: "17:30",
    ch: "sms",
    rank: 3.5,
    extra: true,
    text: "(광고) 멍밥상 둘째 주 주말 15% 할인 문자 · 수신거부 안내"
  };

  /* 4장 지난가을 기록 */
  var FALL_TIMELINE = [
    { step: 1, time: "09:20", ch: "push", daySeq: "그날 1번째", wkSeq: "주 4회", text: "(광고) 가을 특가 시작, 보리 맞춤 식단 추천", alert: false },
    { step: 2, time: "12:15", ch: "msg", daySeq: "그날 2번째", wkSeq: "주 5회", text: "(광고) 점심 한정 10% 추가 쿠폰 · 수신거부 안내", alert: false },
    { step: 3, time: "15:40", ch: "sms", daySeq: "그날 3번째", wkSeq: "주 6회", text: "(광고) 체험 고객 전용 정기배송 혜택 · 수신거부 안내", alert: false },
    { step: 4, time: "18:50", ch: "push", daySeq: "그날 4번째", wkSeq: "주 7회", text: "(광고) 오늘 할인 마감 5시간 전", alert: true },
    { step: 5, time: "18:54", ch: "sys", daySeq: "4분 뒤 차단", wkSeq: "이후 0회", text: "김지은 고객이 앱 알림을 끄고 브랜드 채널을 차단했습니다", sub: "이후 10월 17~31일 예정 발송 10건 전부 미도달", alert: true }
  ];

  var FALL_COHORTS = [
    { label: "주 4회 이하", users: 1180, blocked: 61, blockRate: "5.2%", convRate: "11.4%", note: "차단율은 가장 낮지만 도달 횟수가 적어 정기배송 전환율이 11.4%에 머뭅니다." },
    { label: "주 5~6회 (권장)", users: 1640, blocked: 144, blockRate: "8.8%", convRate: "15.8%", note: "주 6회를 넘으면 차단율이 8.8%→29.4%로 3.3배 뛰고 전환율은 15.8%→10.1%로 떨어집니다." },
    { label: "주 7~8회", users: 890, blocked: 262, blockRate: "29.4%", convRate: "10.1%", note: "주 7회부터 알림 차단율이 29.4%로 치솟으며 전환 효율이 급격히 꺾입니다." },
    { label: "주 9회 이상", users: 490, blocked: 205, blockRate: "41.8%", convRate: "6.3%", note: "열 명 중 네 명 이상(41.8%)이 알림을 끄고, 전환율은 6.3%까지 내려갑니다." }
  ];

  /* 5장 고객 세 사람 */
  var PERSONAS = [
    {
      id: "p0", name: "김지은", seg: "신규 잠재", initial: "김", color: "#1D4ED8",
      pet: "3살 푸들 '보리'", raw: [6, 6, 9, 10],
      notes: {
        0: "3·4주차에 주 9~10회 몰려 차단 위험이 높습니다.",
        4: "중복 15건을 줄이지만 초기 체험 안내 도달이 얇아집니다.",
        5: "3·4주차 과밀을 줄여 안정 구간에 둡니다.",
        6: "핵심 혜택은 유지하면서 3·4주차 7건을 걷어냅니다.",
        7: "3·4주차가 주 7회로 차단 급증 구간에 걸칩니다."
      }
    },
    {
      id: "p1", name: "이도현", seg: "구독 중", initial: "이", color: "#047857",
      pet: "5살 웰시코기 '두부'", raw: [4, 5, 5, 6],
      notes: {
        0: "기존 배송 알림에 광고가 겹쳐 4주차 6회에 닿습니다.",
        4: "배송·혜택 안내 중 4건이 억제됩니다.",
        5: "4주차 1건만 조정되어 구독 유지에 무리가 없습니다.",
        6: "주 6회 상한에서 기존 20회 안내가 하나도 줄지 않습니다.",
        7: "전 주차 6회 이하로 상한 영향이 없습니다."
      }
    },
    {
      id: "p2", name: "정수아", seg: "해지 고객", initial: "정", color: "#9D174D",
      pet: "2살 말티즈 '콩이'", raw: [5, 7, 8, 9],
      notes: {
        0: "2~4주차 연속 7~9회 발송으로 재가입 전 차단 위험이 큽니다.",
        4: "13건을 억제해 조용히 유지합니다.",
        5: "윈백 중복 9건을 정리해 주 5회로 맞춥니다.",
        6: "2~4주차 중복 6건을 줄여 재가입 접점을 살립니다.",
        7: "2~4주차가 모두 주 7회로 차단 위험 구간에 들어갑니다."
      }
    }
  ];

  var CAP_RATES = { 0: "34.2%", 4: "5.2%", 5: "7.4%", 6: "8.8%", 7: "24.6%" };

  function allEvents(extraSms) {
    var list = EVENTS.slice();
    if (extraSms) { list.push(EXTRA_SMS); }
    list.sort(function (a, b) {
      if (a.day !== b.day) { return a.day - b.day; }
      return a.time < b.time ? -1 : (a.time > b.time ? 1 : 0);
    });
    return list;
  }

  function eventsUntil(day, extraSms) {
    var list = allEvents(extraSms);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].day <= day) { out.push(list[i]); }
    }
    return out;
  }

  function eventsOnDay(day, extraSms) {
    var list = allEvents(extraSms);
    var out = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].day === day) { out.push(list[i]); }
    }
    return out;
  }

  function weekCounts(day, extraSms) {
    var list = eventsUntil(day, extraSms);
    var w = [0, 0, 0, 0];
    for (var i = 0; i < list.length; i++) {
      w[list[i].week - 1] += 1;
    }
    return w;
  }

  function calcPlan(cap) {
    var grid = {};
    var rawGrid = {};
    for (var i = 0; i < CHANNELS.length; i++) {
      grid[CHANNELS[i].id] = [0, 0, 0, 0];
      rawGrid[CHANNELS[i].id] = [0, 0, 0, 0];
    }
    for (var j = 0; j < EVENTS.length; j++) {
      var ev = EVENTS[j];
      rawGrid[ev.ch][ev.week - 1] += 1;
      if (cap === 0 || ev.rank <= cap) {
        grid[ev.ch][ev.week - 1] += 1;
      }
    }
    var personas = [];
    for (var p = 0; p < PERSONAS.length; p++) {
      var per = PERSONAS[p];
      var wks = [];
      var sum = 0;
      var rawSum = 0;
      for (var k = 0; k < 4; k++) {
        var r = per.raw[k];
        var v = cap === 0 ? r : Math.min(r, cap);
        wks.push(v);
        sum += v;
        rawSum += r;
      }
      personas.push({
        id: per.id,
        name: per.name,
        seg: per.seg,
        weeks: wks,
        sum: sum,
        rawSum: rawSum,
        diff: sum - rawSum
      });
    }
    return { cap: cap, grid: grid, rawGrid: rawGrid, personas: personas, blockRate: CAP_RATES[cap] || "8.8%" };
  }

  function hasDirectText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) { return false; }
    var st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  }

  function rectsOverlap(a, b) {
    return a.right > b.left + 1.5 && a.left < b.right - 1.5 && a.bottom > b.top + 1.5 && a.top < b.bottom - 1.5;
  }

  function checkLayout() {
    var ovx = document.documentElement.scrollWidth > 1280 ? 1 : 0;
    var ovy = document.documentElement.scrollHeight > 720 ? 1 : 0;

    var regions = document.querySelectorAll("[data-region]");
    var regRects = [];
    for (var i = 0; i < regions.length; i++) {
      if (!isVisible(regions[i])) { continue; }
      var rr = regions[i].getBoundingClientRect();
      if (rr.right > 1281 || rr.left < -1) { ovx = 1; }
      if (rr.bottom > 721 || rr.top < -1) { ovy = 1; }
      regRects.push(rr);
    }

    var noClips = document.querySelectorAll("[data-no-clip]");
    for (var nc = 0; nc < noClips.length; nc++) {
      var nce = noClips[nc];
      if (!isVisible(nce)) { continue; }
      if (nce.scrollHeight > nce.clientHeight + 2) { ovy = 1; }
      if (nce.scrollWidth > nce.clientWidth + 2) { ovx = 1; }
    }

    var lap = 0;
    for (var a = 0; a < regRects.length; a++) {
      for (var b = a + 1; b < regRects.length; b++) {
        if (rectsOverlap(regRects[a], regRects[b])) { lap += 1; }
      }
    }

    /* 같은 그룹([data-lap-group]) 안 자식끼리 겹침 검사 */
    var groups = document.querySelectorAll("[data-lap-group]");
    for (var g = 0; g < groups.length; g++) {
      var kids = groups[g].children;
      var kRects = [];
      for (var k = 0; k < kids.length; k++) {
        if (isVisible(kids[k])) { kRects.push(kids[k].getBoundingClientRect()); }
      }
      for (var x = 0; x < kRects.length; x++) {
        for (var y = x + 1; y < kRects.length; y++) {
          if (rectsOverlap(kRects[x], kRects[y])) { lap += 1; }
        }
      }
    }

    /* 18px 미만 비장식 가시 텍스트 수 */
    var small = 0;
    var all = document.body.querySelectorAll("*");
    for (var t = 0; t < all.length; t++) {
      var el = all[t];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG") { continue; }
      if (el.closest && (el.closest("[data-micro]") || el.closest(".ph-dock") || el.closest("#ph-dock") || el.closest(".ph-edit-bar") || el.closest(".ph-pen-bar") || el.closest(".ph-picker"))) {
        continue;
      }
      if (!hasDirectText(el) || !isVisible(el)) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < 17.9) { small += 1; }
    }

    return "ovx=" + ovx + ";ovy=" + ovy + ";small=" + small + ";lap=" + lap;
  }

  window.M25 = {
    DATA: {
      channels: CHANNELS,
      chMap: CH_MAP,
      days: DAYS,
      events: EVENTS,
      extraSms: EXTRA_SMS,
      fallTimeline: FALL_TIMELINE,
      fallCohorts: FALL_COHORTS,
      personas: PERSONAS,
      capRates: CAP_RATES
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    allEvents: allEvents,
    eventsUntil: eventsUntil,
    eventsOnDay: eventsOnDay,
    weekCounts: weekCounts,
    calcPlan: calcPlan,
    checkLayout: checkLayout
  };
})();
