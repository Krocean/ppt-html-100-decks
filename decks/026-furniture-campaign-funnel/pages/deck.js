/* Deck 026 shared raw data, aggregation engine, and verification helpers (ES5) */
(function (window, document) {
  "use strict";

  var ROWS = [];
  function addRow(dev, wk, vis, ch, cost, imp, s1, s2, s3, s4, s5) {
    ROWS.push({
      id: dev + "-" + wk + "-" + vis + "-" + ch,
      dev: dev, wk: wk, vis: vis, ch: ch,
      cost: cost, imp: imp,
      s1: s1, s2: s2, s3: s3, s4: s4, s5: s5,
      rev: s5 * 25
    });
  }

  /* PC 20 rows (identical weekly across wk 1..4) */
  var pcDefs = [
    ["new", "search",   100, 62500, 1750, 525, 260, 110, 9],
    ["ret", "search",   100, 62500, 1750, 525, 260, 150, 11],
    ["new", "sns",       40, 25000,  900, 270, 120,  45, 4],
    ["ret", "sns",       40, 25000,  900, 270, 120,  65, 5],
    ["ret", "retarget",  50, 35000, 1000, 300, 150,  80, 6]
  ];
  var w, i, d;
  for (w = 1; w <= 4; w++) {
    for (i = 0; i < pcDefs.length; i++) {
      d = pcDefs[i];
      addRow("pc", w, d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8]);
    }
  }

  /* Mobile 20 rows (cost..s3 steady; s4, s5 plunge from wk 2 after 3/9 v4.12 release) */
  var mobDefs = [
    ["new", "search",   120,  75000, 2100,  630, 280, [[52, 22], [18, 7],  [15, 6],  [15, 5]]],
    ["ret", "search",    80,  50000, 1400,  420, 190, [[60, 21], [22, 7],  [20, 6],  [18, 6]]],
    ["new", "sns",      290, 175000, 6500, 1950, 870, [[148, 48],[48, 16], [42, 14], [42, 14]]],
    ["ret", "sns",       80,  50000, 1700,  510, 230, [[60, 21], [22, 7],  [19, 6],  [19, 6]]],
    ["ret", "retarget", 100,  65000, 2000,  600, 270, [[80, 24], [30, 9],  [24, 8],  [26, 7]]]
  ];
  for (w = 1; w <= 4; w++) {
    for (i = 0; i < mobDefs.length; i++) {
      d = mobDefs[i];
      addRow("mobile", w, d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7][w - 1][0], d[7][w - 1][1]);
    }
  }

  var CREATIVES = [
    { id: "c1", name: "원목 식탁 10초 공간 비교",   cost: 1400, imp: 800000, s1: 30000, s2: 9300,
      note: "클릭률 3.75%(목표 +1.25%p), 장바구니율 31.0%. 실제 구매 의향 고객을 가장 많이 유입." },
    { id: "c2", name: "신혼·이사 패키지 3종 세트",  cost: 1100, imp: 700000, s1: 22000, s2: 6600,
      note: "클릭률 3.14%(목표 +0.64%p), 장바구니율 30.0%. 다품목 객단가 형성의 핵심 소재." },
    { id: "c3", name: "모듈 소파 배치 시뮬레이션",  cost:  900, imp: 600000, s1: 17000, s2: 5100,
      note: "클릭률 2.83%(목표 +0.33%p), 장바구니율 30.0%. 거실 배치 비교 후 장바구니 전환 안정적." },
    { id: "c4", name: "당일 발송 수납장 특가",      cost:  600, imp: 400000, s1: 11000, s2: 3000,
      note: "클릭률 2.75%(목표 +0.25%p), 장바구니율 27.3%. 소형 수납 품목까지 목표 기준 모두 초과." }
  ];

  var STAGES = [
    { n: 1, key: "s1", name: "상품 도착",   short: "1단 도착",     evNo: "증거 제4-1호" },
    { n: 2, key: "s2", name: "장바구니",    short: "2단 장바구니", evNo: "증거 제4-2호" },
    { n: 3, key: "s3", name: "배송비 안내", short: "3단 배송비",   evNo: "증거 제4-3호" },
    { n: 4, key: "s4", name: "결제 입력",   short: "4단 결제",     evNo: "증거 제4-4호" },
    { n: 5, key: "s5", name: "구매 완료",   short: "5단 완료",     evNo: "증거 제4-5호" }
  ];

  var SUSPECTS = [
    {
      id: "creative", no: "용의자 01", name: "광고 소재",
      charge: "과장 문구로 구매 의사 없는 클릭만 유도했을 가능성",
      badge: "검증: 1단→2단 장바구니율",
      tip: "1단→2단 장바구니 전환율 목표 25.0%로 검증",
      metric: "클릭 대비 장바구니 담기율 (1단 → 2단)",
      alibiRule: "장바구니율 25.0% 이상이면 구매 의향 유입으로 판정",
      dept: "마케팅팀 (서도윤 대리)",
      where: "3장(전체) · 6장(소재 4종 알리바이)",
      stages: [1, 2]
    },
    {
      id: "media", no: "용의자 02", name: "유입 매체",
      charge: "SNS 피드 등 특정 매체에 저품질 유입이 몰렸을 가능성",
      badge: "검증: 채널별 CTR · 1단→2단",
      tip: "검색광고·SNS 피드·리타겟팅 3채널별 효율로 검증",
      metric: "채널별 클릭률(목표 2.50%) 및 장바구니율(목표 25.0%)",
      alibiRule: "전 매체가 CTR 2.50%와 장바구니율 25.0%를 동시 초과 시 무혐의",
      dept: "마케팅팀 (한재원 본부장)",
      where: "4장(채널 필터) · 6장(매체 3종 알리바이)",
      stages: [1, 2]
    },
    {
      id: "landing", no: "용의자 03", name: "랜딩 페이지",
      charge: "상품 상세 첫 화면의 가격·정보 부족으로 이탈했을 가능성",
      badge: "검증: 1단→2단 전환율",
      tip: "상품 상세 진입 후 옵션 선택·장바구니 전환으로 검증",
      metric: "상품 도착 → 장바구니 전환율 (1단 → 2단)",
      alibiRule: "1단→2단 이탈률이 목표 상한(75.0%) 이내면 첫 화면 설득 정상",
      dept: "상품팀 (오세린 팀장)",
      where: "3장(1~2단 개봉) · 5장(모바일 상단 배지 확인)",
      stages: [1, 2]
    },
    {
      id: "checkout", no: "용의자 04", name: "구매 화면",
      charge: "장바구니 이후 배송비 안내·결제 입력에서 장애가 생겼을 가능성",
      badge: "검증: 3단 배송비 · 4단 결제",
      tip: "기기별 3단 배송비 안내와 4단 결제 입력 이탈률로 검증",
      metric: "3단 배송비 안내 이탈률 및 4단 결제 입력 이탈률",
      alibiRule: "기기·주차별로 단면을 걸러 최대 누수 화면을 직접 대조",
      dept: "상품팀 · 개발팀 (오세린 · 박정훈 팀장)",
      where: "4장(결정적 장면) · 5장(모바일 3단 현장)",
      stages: [3, 4, 5]
    }
  ];

  var DEFECTS = [
    { id: "a", code: "결함 A", title: "상단 '무료배송*' 오인 배지",
      desc: "대형 가구에 소품 배지 일괄 노출",
      tip: "로그 v4.12-UI-01: 대형 가구 상품군 예외 분기 누락" },
    { id: "b", code: "결함 B", title: "3단 90,000원 지연 청구",
      desc: "배송지 입력 뒤에야 화물·계단비 노출",
      tip: "로그 v4.12-FEE-02: 상품가 25만 원 대비 추가 부담 36%" },
    { id: "c", code: "결함 C", title: "뒤로 가기 옵션 초기화",
      desc: "1단 복귀 시 선택 색상·규격 소실",
      tip: "로그 v4.12-UX-03: 세션 미보존으로 재진입 전환 하락" }
  ];

  var ACTIONS = [
    {
      idx: 0, code: "처분 01", budget: 600, budgetLabel: "600만 원",
      title: "모바일 1단 배송비 사전 고지 복구 · 3단 개편",
      effect: "모바일 3단 이탈 89.4%→72% (+7,500만 원 추정)",
      owners: ["상품팀장 오세린", "개발팀장 박정훈", "상품·개발 공동"],
      dues: ["2026-04-10", "2026-04-14", "2026-04-17"],
      defOwner: "상품·개발 공동", defDue: "2026-04-10"
    },
    {
      idx: 1, code: "처분 02", budget: 400, budgetLabel: "400만 원",
      title: "PC 4단 구형 카드 인증 제거 · 간편결제 기본화",
      effect: "PC 4단 이탈 92.2%→75% (+3,500만 원 추정)",
      owners: ["개발팀장 박정훈", "상품팀장 오세린", "마케팅 서도윤"],
      dues: ["2026-04-14", "2026-04-17", "2026-04-24"],
      defOwner: "개발팀장 박정훈", defDue: "2026-04-17"
    },
    {
      idx: 2, code: "처분 03", budget: 0, budgetLabel: "0원 (보류)",
      title: "4월 광고비 1,500만 원 증액 보류 · 수정 후 재집행",
      effect: "누수 복구 전 광고비 추가 소실 방지",
      owners: ["마케팅 본부장 한재원", "마케팅 서도윤", "상품팀장 오세린"],
      dues: ["2026-04-13", "2026-04-20", "2026-04-27"],
      defOwner: "마케팅 본부장 한재원", defDue: "2026-04-20"
    }
  ];

  var REVIEWS = [
    "2026-04-24 (금) 14:00",
    "2026-04-27 (월) 10:00",
    "2026-05-01 (금) 14:00"
  ];

  function fmt(n) {
    var s = String(Math.round(Number(n) || 0));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtMoney(manwon) {
    var m = Math.round(Number(manwon) || 0);
    if (m === 10000) { return "1억 원"; }
    if (m === 20000) { return "2억 원"; }
    return fmt(m) + "만 원";
  }

  function pct1(num, den) {
    return den > 0 ? (num / den * 100).toFixed(1) : "0.0";
  }

  function pct2(num, den) {
    return den > 0 ? (num / den * 100).toFixed(2) : "0.00";
  }

  function agg(f) {
    var flt = f || {};
    var dev = flt.dev || "all";
    var wk = flt.wk || "all";
    var vis = flt.vis || "all";
    var ch = flt.ch || "all";
    var count = 0, cost = 0, imp = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, s5 = 0, rev = 0;
    var i, r;
    for (i = 0; i < ROWS.length; i++) {
      r = ROWS[i];
      if (dev !== "all" && r.dev !== dev) { continue; }
      if (wk !== "all" && String(r.wk) !== String(wk)) { continue; }
      if (vis !== "all" && r.vis !== vis) { continue; }
      if (ch !== "all" && r.ch !== ch) { continue; }
      count++;
      cost += r.cost;
      imp += r.imp;
      s1 += r.s1;
      s2 += r.s2;
      s3 += r.s3;
      s4 += r.s4;
      s5 += r.s5;
      rev += r.rev;
    }
    var c1 = s1 - s2, c2 = s2 - s3, c3 = s3 - s4, c4 = s4 - s5;
    var r1 = s1 > 0 ? c1 / s1 * 100 : 0;
    var r2 = s2 > 0 ? c2 / s2 * 100 : 0;
    var r3 = s3 > 0 ? c3 / s3 * 100 : 0;
    var r4 = s4 > 0 ? c4 / s4 * 100 : 0;
    var rawDrops = [r1, r2, r3, r4];
    var drops = [pct1(c1, s1), pct1(c2, s2), pct1(c3, s3), pct1(c4, s4)];
    var maxDrop = 0, best = -1;
    if (count > 0 && s1 > 0) {
      for (i = 0; i < 4; i++) {
        if (rawDrops[i] >= best) { best = rawDrops[i]; maxDrop = i + 1; }
      }
    }
    return {
      count: count, cost: cost, imp: imp,
      s1: s1, s2: s2, s3: s3, s4: s4, s5: s5, rev: rev,
      vals: [s1, s2, s3, s4, s5],
      ctr: pct2(s1, imp),
      cartRate: pct1(s2, s1),
      convRate: pct2(s5, s1),
      roas: cost > 0 ? Math.round(rev / cost * 100) : 0,
      drops: drops,
      dropCounts: [c1, c2, c3, c4],
      maxDrop: maxDrop
    };
  }

  function checkData() {
    var a = agg({});
    var cc = 0, ci = 0, cs1 = 0, cs2 = 0, i;
    for (i = 0; i < CREATIVES.length; i++) {
      cc += CREATIVES[i].cost;
      ci += CREATIVES[i].imp;
      cs1 += CREATIVES[i].s1;
      cs2 += CREATIVES[i].s2;
    }
    var cOk = (cc === a.cost && ci === a.imp && cs1 === a.s1 && cs2 === a.s2) ? "ok" : "bad";
    return "rows=" + a.count + ";cost=" + a.cost + ";imp=" + a.imp +
      ";s1=" + a.s1 + ";s2=" + a.s2 + ";s3=" + a.s3 + ";s4=" + a.s4 +
      ";s5=" + a.s5 + ";rev=" + a.rev + ";creatives=" + cOk;
  }

  /* Layout verification helper: checks overflow, <18px non-exempt text, and sibling overlaps */
  function isExemptSmall(el) {
    if (!el || !el.classList) { return false; }
    return el.classList.contains("doc-stamp-sub") ||
           el.classList.contains("doc-folio") ||
           el.classList.contains("doc-footnote");
  }

  function hasDirectText(el) {
    var n;
    for (n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { return true; }
    }
    return false;
  }

  function checkLayout() {
    var ov = document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720;
    var root = document.querySelector(".sheet-frame") || document.body;
    var all = root.getElementsByTagName("*");
    var small = 0, i, j, el, cs, fs;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (!hasDirectText(el)) { continue; }
      if (el.closest && (el.closest("[hidden]") || el.closest(".ph-dock") || el.closest(".ph-hint") || el.closest(".ph-editbar"))) { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (isExemptSmall(el)) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { small++; }
    }

    var sheet = document.getElementById("ev-sheet");
    var inModal = sheet && !sheet.hidden;
    var boxSel = inModal ? "#ev-sheet [data-ov-box]" : "[data-box]";
    var boxes = document.querySelectorAll(boxSel);
    var rects = [], r;
    for (i = 0; i < boxes.length; i++) {
      el = boxes[i];
      if (el.closest && el.closest("[hidden]")) { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      r = el.getBoundingClientRect();
      rects.push(r);
    }
    var overlaps = 0;
    for (i = 0; i < rects.length; i++) {
      if (rects[i].right > 1280.5 || rects[i].bottom > 720.5 || rects[i].left < -0.5 || rects[i].top < -0.5) {
        overlaps++;
      }
      for (j = i + 1; j < rects.length; j++) {
        var a = rects[i], b = rects[j];
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1) { overlaps++; }
      }
    }
    return { overflow: ov, smallText: small, overlaps: overlaps };
  }

  function checkClip(extraSelectors) {
    var sheet = document.getElementById("ev-sheet");
    var inModal = sheet && !sheet.hidden;
    var sels = [inModal ? "#ev-sheet [data-ov-box]" : "[data-box]"];
    if (extraSelectors && extraSelectors.length) {
      for (var k = 0; k < extraSelectors.length; k++) { sels.push(extraSelectors[k]); }
    }
    var clipped = 0, i, j, list, el;
    for (i = 0; i < sels.length; i++) {
      list = document.querySelectorAll(sels[i]);
      for (j = 0; j < list.length; j++) {
        el = list[j];
        if (el.closest && el.closest("[hidden]")) { continue; }
        if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
          clipped++;
        }
      }
    }
    return clipped;
  }

  window.D26 = {
    DATA: {
      rows: ROWS,
      creatives: CREATIVES,
      stages: STAGES,
      suspects: SUSPECTS,
      defects: DEFECTS,
      actions: ACTIONS,
      reviews: REVIEWS
    },
    fmt: fmt,
    fmtMoney: fmtMoney,
    pct1: pct1,
    pct2: pct2,
    agg: agg,
    checkData: checkData,
    checkLayout: checkLayout,
    checkClip: checkClip
  };
}(window, document));
