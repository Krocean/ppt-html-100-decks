/* Deck 006: 공통 자료·계산·지형도·확인 도우미 (pages/deck.js) */
(function () {
  var NS = "d006.";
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

  var CRITERIA = [
    { id: "support",  short: "장애 응대",    name: "장애 응대 시간",   unit: "분",   dir: "desc", worst: 60,  best: 0,  ticks: ["60", "45", "30", "15", "0분"],    measure: "결제·단말 오류 접수 후 첫 상담 연결 평균 시간", owner: "매장 셋", note: "콜센터 부재" },
    { id: "multi",    short: "다점포 통합",  name: "다점포 통합 기능", unit: "개",   dir: "asc",  worst: 0,   best: 10, ticks: ["0", "2", "4", "6", "8", "10개"], measure: "매장 통합 관리 10대 항목(메뉴·정산·발주·권한) 지원 수", owner: "매장 셋", note: "단일매장 구조" },
    { id: "fee",      short: "월 고정 요금", name: "월 고정 요금",     unit: "만원", dir: "desc", worst: 6.0, best: 0,  ticks: ["6.0", "4.5", "3.0", "1.5", "0만원"], measure: "기본 1매장 월 이용료(단말 유지비 포함, 부가세 별도)", owner: "1인 카페", note: "무약정 강점" },
    { id: "setup",    short: "초기 설치",    name: "초기 설치 시간",   unit: "분",   dir: "desc", worst: 120, best: 0,  ticks: ["120", "90", "60", "30", "0분"],  measure: "앱 설치부터 첫 카드 결제 승인까지 평균 소요 시간", owner: "1인 카페", note: "기사 불필요" },
    { id: "speed",    short: "결제 속도",    name: "결제 속도",        unit: "초",   dir: "desc", worst: 24,  best: 0,  ticks: ["24", "18", "12", "6", "0초"],    measure: "아메리카노 2잔+옵션 1개 주문·결제 완료 소요 시간", owner: "1인·직원 5", note: "원탭 주문" },
    { id: "delivery", short: "배달·QR 연동", name: "배달·QR 연동",     unit: "개",   dir: "asc",  worst: 0,   best: 10, ticks: ["0", "2", "4", "6", "8", "10개"], measure: "배달 3사·테이블QR·키오스크·스탬프 등 10개 채널 연동 수", owner: "직원 다섯", note: "배달 1곳만" },
    { id: "tax",      short: "세무·정산",    name: "세무·정산 자동화", unit: "개",   dir: "asc",  worst: 0,   best: 10, ticks: ["0", "2", "4", "6", "8", "10개"], measure: "부가세·매입매출 자동 분류 등 10개 정산 항목 지원 수", owner: "직원 다섯", note: "부가세 기본만" },
    { id: "offline",  short: "오프라인 유지", name: "오프라인 유지",   unit: "시간", dir: "asc",  worst: 0,   best: 24, ticks: ["0", "6", "12", "18", "24시간"],  measure: "매장 와이파이 끊김 시 대기 주문·결제 유지 안정 시간", owner: "1인 카페", note: "골목 매장 강점" }
  ];

  var COMPANIES = [
    {
      id: "counter", name: "카운터", us: true,
      tag: "1인 매장 특화 경량 앱", price: "월 1.8만원", term: "무약정",
      equip: "기존 태블릿 사용 · 설치비 0원",
      vals: { support: 51, multi: 2, fee: 1.8, setup: 12, speed: 6, delivery: 3, tax: 4, offline: 20 },
      good: ["앱 설치 후 12분 만에 첫 결제 개통", "원탭 주문 6초 처리, 오프라인 20시간 유지"],
      churn: ["주말 장애 시 평균 51분 대기로 피크 장사 차질", "2호점 개점 시 메뉴·정산 통합 불가"],
      churnTop: "다점포 한계 44% · 장애 응대 38%"
    },
    {
      id: "dambi", name: "담비포스", us: false,
      tag: "다점포·대형 매장 표준", price: "월 5.4만원", term: "2년 약정",
      equip: "전용 단말 42만원 · 기사 방문",
      vals: { support: 6, multi: 9, fee: 5.4, setup: 108, speed: 16, delivery: 8, tax: 8, offline: 22 },
      good: ["장애 접수 6분 내 원격·출동 대응", "다점포 9개 항목 지원, 오프라인 22시간"],
      churn: ["1인 매장엔 월 5.4만원과 2년 위약금 부담", "메뉴 수정·초기 세팅에 108분 소요"],
      churnTop: "높은 고정비 58% · 과한 기능 26%"
    },
    {
      id: "maru", name: "마루페이", us: false,
      tag: "최저가 보급형 포스", price: "월 1.2만원", term: "1년 약정",
      equip: "보급 단말 무상 임대(해지 시 반환)",
      vals: { support: 42, multi: 5, fee: 1.2, setup: 72, speed: 19, delivery: 2, tax: 3, offline: 6 },
      good: ["7사 중 최저 월 고정비(1.2만원)", "기본 다점포 매출 집계 5개 항목 제공"],
      churn: ["결제 1건에 19초 걸려 점심 줄 적체", "장애 응대 42분 지연과 오프라인 6시간 한계"],
      churnTop: "결제 지연 47% · 잦은 끊김 31%"
    },
    {
      id: "solbit", name: "솔빛오더", us: false,
      tag: "배달·QR 연동 강자", price: "월 3.9만원", term: "1년 약정",
      equip: "QR 스탠드 포함 · 초기비 15만원",
      vals: { support: 21, multi: 6, fee: 3.9, setup: 54, speed: 10, delivery: 9, tax: 5, offline: 13 },
      good: ["배달 3사·키오스크·테이블QR 등 9개 연동", "결제 10초와 응대 21분으로 피크 안정"],
      churn: ["배달 적은 소형 매장엔 월 3.9만원 과지출", "세무 자동화(5개) 한계로 부가세 수작업"],
      churnTop: "연동 미사용 41% · 요금 부담 35%"
    },
    {
      id: "baram", name: "바람티켓", us: false,
      tag: "레시피·재고 통합형", price: "월 4.6만원", term: "2년 약정",
      equip: "전용 포스 35만원 · 원격 교육",
      vals: { support: 27, multi: 8, fee: 4.6, setup: 90, speed: 13, delivery: 6, tax: 7, offline: 16 },
      good: ["원두·우유 레시피 차감과 다점포 발주 8개", "세무 7개·오프라인 16시간으로 운영 안정"],
      churn: ["초기 세팅과 직원 교육에 90분 소요", "신메뉴마다 레시피 코드 재등록 번거로움"],
      churnTop: "복잡한 설정 52% · 높은 단가 29%"
    },
    {
      id: "onul", name: "오늘장부", us: false,
      tag: "세무·회계 자동화형", price: "월 3.2만원", term: "무약정",
      equip: "범용 리더기 8만원 · 설치 42분",
      vals: { support: 15, multi: 4, fee: 3.2, setup: 42, speed: 21, delivery: 5, tax: 9, offline: 9 },
      good: ["부가세·매입매출 자동 분류 9개(1위)", "전화·채팅 장애 응대 평균 15분(2위)"],
      churn: ["주문 단계가 많아 결제 1건 21초(최하)", "오프라인 9시간 한계로 지하 매장 불만"],
      churnTop: "느린 주문 화면 61% · 오프라인 22%"
    },
    {
      id: "nuri", name: "누리탭", us: false,
      tag: "1태블릿 초간편 입문형", price: "월 2.6만원", term: "무약정",
      equip: "보유 태블릿 사용 · 설치 24분",
      vals: { support: 36, multi: 3, fee: 2.6, setup: 24, speed: 8, delivery: 1, tax: 2, offline: 3 },
      good: ["결제 8초(2위)와 24분 설치(2위)로 빠른 시작", "무약정·별도 단말 없는 가벼운 진입"],
      churn: ["배달·QR 연동 1개뿐이라 성장 시 즉시 한계", "오프라인 3시간·세무 2개로 기본기 부족"],
      churnTop: "확장성 부족 54% · 끊김 불안 28%"
    }
  ];

  var SEGMENTS = [
    {
      id: "solo", name: "1인 카페", label: "1안 · 1인 카페",
      x: "fee", y: "setup", verdict: "이김", badgeCls: "badge-win",
      quote: "“혼자 원두 내리며 결제합니다. 싸고 15분 안에 깔려야 합니다.”",
      shortRule: "추가 개발 없이 즉시 영업 투입",
      points: [
        "추가 개발 없이 지금 제품으로 즉시 수주 가능",
        "월 1.8만원 무약정·12분 설치로 영업 비용 최저",
        "신규 개업 1인 매장 진입 장벽 가장 낮음"
      ],
      nextAction: "1순위 실행: 1인 매장 무약정 온보딩 개설 · 12분 설치 실연 자료 배포"
    },
    {
      id: "staff5", name: "직원 다섯의 카페", label: "2안 · 직원 다섯의 카페",
      x: "speed", y: "delivery", verdict: "경합", badgeCls: "badge-mid",
      quote: "“점심에 손님과 배달이 동시에 밀립니다. 빠르고 연동이 돼야 합니다.”",
      shortRule: "배달·QR 연동 2분기 선행 개발 필요",
      points: [
        "결제 1위(6초)는 강하나 배달·QR 연동 3개로 탈락",
        "솔빛오더(9개) 추격에 최소 2분기 개발 필요",
        "연동 전 영업 투입 시 이탈률 상승 우려"
      ],
      nextAction: "1순위 실행: 배달 3사·키오스크 연동 2분기 개발 일정 확정"
    },
    {
      id: "multi3", name: "매장 셋의 카페", label: "3안 · 매장 셋의 카페",
      x: "support", y: "multi", verdict: "완패", badgeCls: "badge-lose",
      quote: "“세 매장을 다 지킬 수 없습니다. 통합 관리와 즉시 출동이 생명입니다.”",
      shortRule: "전담 콜센터·다점포 전면 개편 필요",
      points: [
        "장애 응대 51분·다점포 2개로 제안 단계 탈락",
        "콜센터 신설·통합 개발에 인력·비용 과다",
        "담비포스·바람티켓과 정면 충돌은 비효율"
      ],
      nextAction: "1순위 실행: 야간·주말 응대 인력 충원 및 다점포 아키텍처 재설계"
    }
  ];

  var critById = {};
  var critIdx = {};
  CRITERIA.forEach(function (c, i) { critById[c.id] = c; critIdx[c.id] = i; });
  var coById = {};
  COMPANIES.forEach(function (c) { coById[c.id] = c; });
  var segById = {};
  SEGMENTS.forEach(function (s) { segById[s.id] = s; });

  function norm(coId, critId) {
    var c = critById[critId];
    var co = coById[coId];
    var v = co.vals[critId];
    if (c.dir === "asc") {
      return ((v - c.worst) / (c.best - c.worst)) * 100;
    }
    return ((c.worst - v) / (c.worst - c.best)) * 100;
  }

  function rankInCrit(coId, critId) {
    var c = critById[critId];
    var sorted = COMPANIES.slice().sort(function (a, b) {
      return c.dir === "asc"
        ? b.vals[critId] - a.vals[critId]
        : a.vals[critId] - b.vals[critId];
    });
    for (var i = 0; i < sorted.length; i++) {
      if (sorted[i].id === coId) { return i + 1; }
    }
    return 7;
  }

  function fmtVal(critId, val) {
    var c = critById[critId];
    if (critId === "fee") { return val.toFixed(1) + c.unit; }
    return String(val) + c.unit;
  }

  function quadOf(nx, ny) {
    if (nx >= 50 && ny >= 50) { return "top-right"; }
    if (nx < 50 && ny < 50) { return "bottom-left"; }
    return "mixed";
  }

  // 28개 비순서 조합 전수 계산·정렬
  var COMBOS = [];
  for (var i = 0; i < CRITERIA.length; i++) {
    for (var j = i + 1; j < CRITERIA.length; j++) {
      var a = CRITERIA[i].id, b = CRITERIA[j].id;
      var na = norm("counter", a), nb = norm("counter", b);
      var avg = (na + nb) / 2;
      var rSum = rankInCrit("counter", a) + rankInCrit("counter", b);
      COMBOS.push({
        a: a, b: b,
        avg: avg,
        rSum: rSum,
        quad: quadOf(na, nb),
        orderKey: i * 10 + j
      });
    }
  }
  COMBOS.sort(function (u, v) {
    if (Math.abs(v.avg - u.avg) > 1e-6) { return v.avg - u.avg; }
    if (u.rSum !== v.rSum) { return u.rSum - v.rSum; }
    return u.orderKey - v.orderKey;
  });
  var comboMap = {};
  COMBOS.forEach(function (c, idx) {
    c.rank = idx + 1;
    comboMap[c.a + "|" + c.b] = c;
    comboMap[c.b + "|" + c.a] = c;
  });

  function pairInfo(xId, yId) {
    if (!critById[xId] || !critById[yId] || xId === yId) {
      xId = "support"; yId = "multi";
    }
    var cb = comboMap[xId + "|" + yId];
    var scores = COMPANIES.map(function (co) {
      var s = (norm(co.id, xId) + norm(co.id, yId)) / 2;
      return { id: co.id, name: co.name, avg: s };
    }).sort(function (a, b) {
      if (Math.abs(b.avg - a.avg) > 1e-6) { return b.avg - a.avg; }
      return a.id < b.id ? -1 : 1;
    });
    var coRank = 7;
    for (var k = 0; k < scores.length; k++) {
      if (scores[k].id === "counter") { coRank = k + 1; break; }
    }
    return {
      x: xId, y: yId,
      comboRank: cb.rank,
      quad: cb.quad,
      counterAvg: cb.avg,
      counterRank: coRank,
      leaderId: scores[0].id,
      leaderName: scores[0].name,
      leaderAvg: scores[0].avg,
      runnerUpId: scores[1].id,
      runnerUpName: scores[1].name,
      runnerUpAvg: scores[1].avg,
      scores: scores
    };
  }

  function buildTopoSvg(w, h, padX, padY) {
    padX = padX === undefined ? 24 : padX;
    padY = padY === undefined ? 24 : padY;
    var hw = (w / 2).toFixed(1), hh = (h / 2).toFixed(1);
    var x25 = (padX + (w - 2 * padX) * 0.25).toFixed(1);
    var x75 = (padX + (w - 2 * padX) * 0.75).toFixed(1);
    var y25 = (padY + (h - 2 * padY) * 0.25).toFixed(1);
    var y75 = (padY + (h - 2 * padY) * 0.75).toFixed(1);
    return '' +
      '<svg class="topo-svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="' + hw + '" y="0" width="' + hw + '" height="' + hh + '" fill="#E4EFE1" />' +
        '<rect x="0" y="' + hh + '" width="' + hw + '" height="' + hh + '" fill="#F5E5DF" />' +
        /* 우상단 봉우리 등고선 (정지) */
        '<path d="M ' + (w*0.56).toFixed(1) + ' 0 C ' + (w*0.58).toFixed(1) + ' ' + (h*0.26).toFixed(1) + ', ' + (w*0.76).toFixed(1) + ' ' + (h*0.42).toFixed(1) + ', ' + w + ' ' + (h*0.44).toFixed(1) + '" fill="none" stroke="#C5D2BF" stroke-width="1.2" />' +
        '<path d="M ' + (w*0.68).toFixed(1) + ' 0 C ' + (w*0.70).toFixed(1) + ' ' + (h*0.18).toFixed(1) + ', ' + (w*0.84).toFixed(1) + ' ' + (h*0.30).toFixed(1) + ', ' + w + ' ' + (h*0.32).toFixed(1) + '" fill="none" stroke="#B7C9B0" stroke-width="1" />' +
        '<path d="M ' + (w*0.81).toFixed(1) + ' 0 C ' + (w*0.83).toFixed(1) + ' ' + (h*0.10).toFixed(1) + ', ' + (w*0.91).toFixed(1) + ' ' + (h*0.17).toFixed(1) + ', ' + w + ' ' + (h*0.18).toFixed(1) + '" fill="none" stroke="#B7C9B0" stroke-width="0.9" />' +
        /* 중앙 완만한 등고선 */
        '<path d="M ' + (w*0.22).toFixed(1) + ' 0 C ' + (w*0.28).toFixed(1) + ' ' + (h*0.42).toFixed(1) + ', ' + (w*0.64).toFixed(1) + ' ' + (h*0.68).toFixed(1) + ', ' + w + ' ' + (h*0.76).toFixed(1) + '" fill="none" stroke="#D3D9CC" stroke-width="1" />' +
        '<path d="M 0 ' + (h*0.24).toFixed(1) + ' C ' + (w*0.24).toFixed(1) + ' ' + (h*0.44).toFixed(1) + ', ' + (w*0.48).toFixed(1) + ' ' + (h*0.78).toFixed(1) + ', ' + (w*0.76).toFixed(1) + ' ' + h + '" fill="none" stroke="#D3D9CC" stroke-width="1" />' +
        /* 좌하단 분지 등고선 */
        '<path d="M 0 ' + (h*0.56).toFixed(1) + ' C ' + (w*0.22).toFixed(1) + ' ' + (h*0.60).toFixed(1) + ', ' + (w*0.38).toFixed(1) + ' ' + (h*0.78).toFixed(1) + ', ' + (w*0.42).toFixed(1) + ' ' + h + '" fill="none" stroke="#DFC4BA" stroke-width="1.2" />' +
        '<path d="M 0 ' + (h*0.72).toFixed(1) + ' C ' + (w*0.14).toFixed(1) + ' ' + (h*0.75).toFixed(1) + ', ' + (w*0.24).toFixed(1) + ' ' + (h*0.86).toFixed(1) + ', ' + (w*0.27).toFixed(1) + ' ' + h + '" fill="none" stroke="#DFC4BA" stroke-width="0.9" />' +
        /* 격자 보조 눈금선 (25%, 75% — 점 좌표계와 일치) */
        '<line x1="' + x25 + '" y1="0" x2="' + x25 + '" y2="' + h + '" stroke="#D8DDD1" stroke-width="0.8" data-grid="x25" />' +
        '<line x1="' + x75 + '" y1="0" x2="' + x75 + '" y2="' + h + '" stroke="#D8DDD1" stroke-width="0.8" data-grid="x75" />' +
        '<line x1="0" y1="' + y25 + '" x2="' + w + '" y2="' + y25 + '" stroke="#D8DDD1" stroke-width="0.8" data-grid="y75" />' +
        '<line x1="0" y1="' + y75 + '" x2="' + w + '" y2="' + y75 + '" stroke="#D8DDD1" stroke-width="0.8" data-grid="y25" />' +
        /* 50% 중앙 기준선 */
        '<line x1="' + hw + '" y1="0" x2="' + hw + '" y2="' + h + '" stroke="#8A9689" stroke-width="1.2" stroke-dasharray="5 4" />' +
        '<line x1="0" y1="' + hh + '" x2="' + w + '" y2="' + hh + '" stroke="#8A9689" stroke-width="1.2" stroke-dasharray="5 4" />' +
      '</svg>';
  }

  function compassSvg() {
    return '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">' +
      '<circle cx="10" cy="10" r="8.5" fill="none" stroke="#8A9689" stroke-width="1.2"/>' +
      '<polygon points="10,2.5 13,11 10,9.2 7,11" fill="#B8321A"/>' +
      '<polygon points="10,17.5 12.5,11 10,12.2 7.5,11" fill="#24475B"/>' +
      '</svg>';
  }

  function rectOverlap(a, b, pad) {
    pad = pad || 0;
    return !(a.r + pad <= b.l || a.l - pad >= b.r || a.b + pad <= b.t || a.t - pad >= b.b);
  }

  function placePeaks(plotEl, xId, yId, opts) {
    opts = opts || {};
    var W = plotEl.clientWidth || opts.w || 600;
    var H = plotEl.clientHeight || opts.h || 360;
    var padX = opts.padX || 24;
    var padY = opts.padY || 24;
    var mini = !!opts.mini;
    var selId = opts.sel || "";
    var leaderId = opts.leader || "";

    var pts = COMPANIES.map(function (co) {
      var nx = norm(co.id, xId);
      var ny = norm(co.id, yId);
      var px = padX + (nx / 100) * (W - 2 * padX);
      var py = padY + ((100 - ny) / 100) * (H - 2 * padY);
      return { co: co, nx: nx, ny: ny, px: px, py: py };
    });

    // 정적 회피 박스: 7개 점 + 우상단/좌하단 사분면 라벨
    var dotBoxes = pts.map(function (p) {
      var r = p.co.us ? 13 : 11;
      return { id: p.co.id, l: p.px - r, t: p.py - r, r: p.px + r, b: p.py + r };
    });
    var avoidBoxes = [];
    if (!mini) {
      avoidBoxes.push({ l: W - 208, t: 4, r: W - 4, b: 34 });
      avoidBoxes.push({ l: 4, t: H - 34, r: 208, b: H - 4 });
    }
    var placedLabels = [];

    // 카운터 우선 배치
    var order = pts.slice().sort(function (a, b) {
      if (a.co.us !== b.co.us) { return a.co.us ? -1 : 1; }
      return b.ny - a.ny;
    });

    var posMap = {};
    var cands = ["pos-r", "pos-l", "pos-t", "pos-b", "pos-tr", "pos-tl", "pos-br", "pos-bl"];

    order.forEach(function (p) {
      var lw = p.co.name.length * 18 + 18;
      var chosen = "pos-r";
      var bestBox = null;
      var bestPen = 1e9;

      for (var c = 0; c < cands.length; c++) {
        var cls = cands[c];
        var box;
        if (cls === "pos-r")  { box = { l: p.px + 14, t: p.py - 14, r: p.px + 14 + lw, b: p.py + 14 }; }
        else if (cls === "pos-l")  { box = { l: p.px - 14 - lw, t: p.py - 14, r: p.px - 14, b: p.py + 14 }; }
        else if (cls === "pos-t")  { box = { l: p.px - lw / 2, t: p.py - 38, r: p.px + lw / 2, b: p.py - 10 }; }
        else if (cls === "pos-b")  { box = { l: p.px - lw / 2, t: p.py + 14, r: p.px + lw / 2, b: p.py + 42 }; }
        else if (cls === "pos-tr") { box = { l: p.px + 10, t: p.py - 36, r: p.px + 10 + lw, b: p.py - 8 }; }
        else if (cls === "pos-tl") { box = { l: p.px - 10 - lw, t: p.py - 36, r: p.px - 10, b: p.py - 8 }; }
        else if (cls === "pos-br") { box = { l: p.px + 10, t: p.py + 12, r: p.px + 10 + lw, b: p.py + 40 }; }
        else { box = { l: p.px - 10 - lw, t: p.py + 12, r: p.px - 10, b: p.py + 40 }; }

        var pen = 0;
        if (box.l < 4 || box.r > W - 4 || box.t < 4 || box.b > H - 4) { pen += 1000; }
        for (var d = 0; d < dotBoxes.length; d++) {
          if (rectOverlap(box, dotBoxes[d], 2)) { pen += 200; }
        }
        for (var a = 0; a < avoidBoxes.length; a++) {
          if (rectOverlap(box, avoidBoxes[a], 2)) { pen += 150; }
        }
        for (var m = 0; m < placedLabels.length; m++) {
          if (rectOverlap(box, placedLabels[m], 3)) { pen += 300; }
        }
        if (pen < bestPen) {
          bestPen = pen;
          chosen = cls;
          bestBox = box;
          if (pen === 0) { break; }
        }
      }
      if (bestBox) { placedLabels.push(bestBox); }
      posMap[p.co.id] = chosen;
    });

    pts.forEach(function (p) {
      var btn = plotEl.querySelector('.peak[data-co="' + p.co.id + '"]');
      if (!btn) { return; }
      btn.style.transform = "translate3d(" + Math.round(p.px) + "px," + Math.round(p.py) + "px,0)";
      var cls = "peak " + posMap[p.co.id];
      if (p.co.us) { cls += " is-us"; }
      if (p.co.id === selId) { cls += " is-sel"; }
      if (p.co.id === leaderId && !mini) { cls += " is-leader"; }
      btn.className = cls;
      btn.setAttribute("data-tip", p.co.name + " · " + critById[xId].short + " " + fmtVal(xId, p.co.vals[xId]) + " · " + critById[yId].short + " " + fmtVal(yId, p.co.vals[yId]));
      var lbl = btn.querySelector(".peak-lbl");
      if (lbl && mini) {
        lbl.style.display = (p.co.id === selId || p.co.us) ? "" : "none";
      }
    });
  }

  function mountMap(wrapEl, opts) {
    opts = opts || {};
    var plotId = opts.plotId || "topo-plot";
    var w = opts.w || 716;
    var h = opts.h || 368;
    var mini = !!opts.mini;
    var padX = opts.padX !== undefined ? opts.padX : (mini ? 20 : 24);
    var padY = opts.padY !== undefined ? opts.padY : (mini ? 18 : 24);
    var iw = w - 2;
    var ih = h - 2;
    wrapEl.dataset.iw = String(iw);
    wrapEl.dataset.ih = String(ih);
    wrapEl.dataset.padx = String(padX);
    wrapEl.dataset.pady = String(padY);
    var html = '' +
      (mini ? '' :
        '<div class="topo-topaxis">' +
          '<div class="topo-ytitle" data-role="ytitle"></div>' +
        '</div>') +
      '<div class="topo-body">' +
        (mini ? '' :
          '<div class="topo-yaxis">' +
            '<div class="topo-yticks" data-role="yticks"></div>' +
          '</div>') +
        '<div class="topo-plot-col"' + (mini ? ' style="padding:8px;"' : '') + '>' +
          '<div class="topo-plot" id="' + plotId + '" style="width:' + w + 'px;height:' + h + 'px;">' +
            buildTopoSvg(iw, ih, padX, padY) +
            (mini ? '' : '<span class="quad-tag quad-tr">오른쪽 위 · 둘 다 우세</span><span class="quad-tag quad-bl">왼쪽 아래 · 둘 다 열세</span>') +
          '</div>' +
        '</div>' +
      '</div>' +
      (mini ? '' :
        '<div class="topo-xaxis">' +
          '<div class="topo-xticks" data-role="xticks"></div>' +
          '<div class="topo-xtitle" data-role="xtitle"></div>' +
        '</div>');
    wrapEl.innerHTML = html;

    var plot = wrapEl.querySelector("#" + plotId);
    COMPANIES.forEach(function (co) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "peak" + (co.us ? " is-us" : "");
      b.setAttribute("data-co", co.id);
      b.setAttribute("aria-label", co.name);
      b.innerHTML = '<span class="peak-ring"></span><span class="peak-dot"></span><span class="peak-lbl">' + co.name + '</span>';
      plot.appendChild(b);
    });
    return plot;
  }

  function updateAxesLabels(wrapEl, xId, yId) {
    var cx = critById[xId], cy = critById[yId];
    var xt = wrapEl.querySelector('[data-role="xtitle"]');
    var yt = wrapEl.querySelector('[data-role="ytitle"]');
    var xk = wrapEl.querySelector('[data-role="xticks"]');
    var yk = wrapEl.querySelector('[data-role="yticks"]');
    var iw = Number(wrapEl.dataset.iw) || 600;
    var ih = Number(wrapEl.dataset.ih) || 360;
    var padX = Number(wrapEl.dataset.padx) || 24;
    var padY = Number(wrapEl.dataset.pady) || 24;
    if (xt) { xt.textContent = "→ 가로축: " + cx.name + " (" + (cx.dir === "desc" ? "낮을수록 유리 · " : "높을수록 유리 · ") + cx.unit + ")"; }
    if (yt) { yt.textContent = "↑ 세로축: " + cy.name + " (" + (cy.dir === "desc" ? "낮을수록 유리 · " : "높을수록 유리 · ") + cy.unit + ")"; }
    if (xk) {
      var nx = cx.ticks.length;
      xk.innerHTML = cx.ticks.map(function (t, idx) {
        var frac = nx > 1 ? idx / (nx - 1) : 0.5;
        var lx = 1 + padX + frac * (iw - 2 * padX);
        return '<span class="tick-num" style="left:' + lx.toFixed(1) + 'px">' + t + '</span>';
      }).join("");
    }
    if (yk) {
      var ny = cy.ticks.length;
      yk.innerHTML = cy.ticks.map(function (t, idx) {
        var frac = ny > 1 ? idx / (ny - 1) : 0.5;
        var ty = 5 + padY + (1 - frac) * (ih - 2 * padY);
        return '<span class="tick-num" style="top:' + ty.toFixed(1) + 'px">' + t + '</span>';
      }).join("");
    }
  }

  // 확인 식 도우미: 플롯 내 라벨·점 겹침 및 경계 이탈 수 (0이면 통과)
  function checkOverlap(plotEl) {
    if (!plotEl) { return 0; }
    var pr = plotEl.getBoundingClientRect();
    var lbls = [];
    var dots = [];
    var qtags = [];
    var peaks = plotEl.querySelectorAll(".peak");
    for (var i = 0; i < peaks.length; i++) {
      var id = peaks[i].getAttribute("data-co");
      var d = peaks[i].querySelector(".peak-dot");
      var l = peaks[i].querySelector(".peak-lbl");
      if (d) {
        var dr = d.getBoundingClientRect();
        dots.push({ id: id, l: dr.left, t: dr.top, r: dr.right, b: dr.bottom });
      }
      if (l && l.style.display !== "none" && l.offsetWidth > 0) {
        var lr = l.getBoundingClientRect();
        lbls.push({ id: id, l: lr.left, t: lr.top, r: lr.right, b: lr.bottom });
      }
    }
    var qs = plotEl.querySelectorAll(".quad-tag");
    for (var q = 0; q < qs.length; q++) {
      var qr = qs[q].getBoundingClientRect();
      qtags.push({ l: qr.left, t: qr.top, r: qr.right, b: qr.bottom });
    }
    var bad = 0;
    for (var a = 0; a < lbls.length; a++) {
      var L = lbls[a];
      if (L.l < pr.left - 1 || L.r > pr.right + 1 || L.t < pr.top - 1 || L.b > pr.bottom + 1) { bad++; }
      for (var b = a + 1; b < lbls.length; b++) {
        if (rectOverlap(L, lbls[b], 0)) { bad++; }
      }
      for (var k = 0; k < dots.length; k++) {
        if (dots[k].id !== L.id && rectOverlap(L, dots[k], 0)) { bad++; }
      }
      for (var m = 0; m < qtags.length; m++) {
        if (rectOverlap(L, qtags[m], 0)) { bad++; }
      }
    }
    return bad;
  }

  // 확인 식 도우미: .map-meta, .tick-num 및 키트 도구 외 18px 미만 텍스트 수
  function smallTextCount() {
    var root = document.querySelector(".sheet");
    if (!root) { return 0; }
    var all = root.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList.contains("map-meta") || el.classList.contains("tick-num")) { continue; }
      if (el.closest && el.closest(".map-meta, .tick-num, svg")) { continue; }
      var hasText = false;
      for (var n = 0; n < el.childNodes.length; n++) {
        if (el.childNodes[n].nodeType === 3 && el.childNodes[n].nodeValue.trim().length > 0) {
          hasText = true; break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.offsetWidth === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { cnt++; }
    }
    return cnt;
  }

  window.D06 = {
    DATA: {
      criteria: CRITERIA,
      companies: COMPANIES,
      segments: SEGMENTS,
      combos: COMBOS,
      critById: critById,
      coById: coById,
      segById: segById
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    norm: norm,
    rankInCrit: rankInCrit,
    fmtVal: fmtVal,
    pairInfo: pairInfo,
    buildTopoSvg: buildTopoSvg,
    compassSvg: compassSvg,
    mountMap: mountMap,
    updateAxesLabels: updateAxesLabels,
    placePeaks: placePeaks,
    checkOverlap: checkOverlap,
    smallTextCount: smallTextCount
  };
})();
