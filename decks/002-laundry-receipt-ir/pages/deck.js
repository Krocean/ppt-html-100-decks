/* Deck 002 공통 자료·계산·보관·확인 식 도우미 (window.D02) */
(function (window, document) {
  "use strict";

  var NS = "d002.";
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

  var DATA = {
    meta: {
      company: "문앞세탁",
      date: "2026-11-18",
      slipNo: "NO. 2026-1118-0042",
      barcode: "8801118000027",
      ask: "30억 원",
      fixedTotalMonthly: 156000000,
      targetOrdersMonthly: 16800,
      targetHomes: 10520
    },
    lines: [
      {
        key: "rev",
        short: "매출",
        name: "주문 매출",
        unit: "원",
        sign: 1,
        ours: 26000,
        harsh: 24000,
        min: 10000,
        max: 60000,
        step: 1000,
        oursDesc: "표준 5벌 결제 정가 26,000원 (쿠폰은 마케팅비 별도 집계)",
        harshDesc: "평균 쿠폰·할인 2,000원을 매출에서 즉시 차감한 순매출 24,000원"
      },
      {
        key: "cost",
        short: "원가",
        name: "공장·물류 원가",
        unit: "원",
        sign: -1,
        ours: 12500,
        harsh: 14500,
        min: 5000,
        max: 40000,
        step: 500,
        oursDesc: "직영 무인 공장 변동비 7,500원 + 거점 합배송 물류 5,000원",
        harshDesc: "설비 감가상각 1,000원 + 재방문·소량 가구 할증 1,000원 추가"
      },
      {
        key: "ops",
        short: "CS",
        name: "수수료·CS·배상",
        unit: "원",
        sign: -1,
        ours: 1500,
        harsh: 2500,
        min: 500,
        max: 15000,
        step: 500,
        oursDesc: "PG 결제 수수료 800원 + 옷걸이·포장재 700원 (매출총이익 기준)",
        harshDesc: "CS 인건비·재세탁(0.8%)·파손 배상 1,000원 추가 (완전 공헌이익)"
      },
      {
        key: "orders",
        short: "주문수",
        name: "고객 누적 주문",
        unit: "회",
        sign: 0,
        ours: 14,
        harsh: 10,
        min: 1,
        max: 36,
        step: 1,
        oursDesc: "18개월 코호트 추정 누적 14회 (M12 이후 잔존 38% 반영)",
        harshDesc: "실측 완료된 12개월 코호트 누적 10회만 인정 (13개월 이후 0회)"
      },
      {
        key: "cac",
        short: "CAC",
        name: "고객 획득 비용",
        unit: "원",
        sign: 0,
        ours: 40000,
        harsh: 56000,
        min: 5000,
        max: 150000,
        step: 2000,
        oursDesc: "전체 신규 고객 평균 40,000원 (자연 유입·추천 37.5% 포함)",
        harshDesc: "유료 광고 유입 고객만 분모 + 마케팅 전담 인건비 포함 56,000원"
      }
    ],
    schedules: {
      normal: {
        label: "평일 기본 출근",
        shopStart: 9, shopEnd: 19.5, shopText: "평일 영업 09:00–19:30",
        awayStart: 7.67, awayEnd: 19.83, awayText: "부재 07:40–19:50 (통근 왕복 90분)",
        minText: "0분",
        stamp: "접점 0분",
        stampRed: true,
        note: "출근 전엔 문이 닫혀 있고, 퇴근 뒤엔 이미 마감했습니다. 평일 내내 세탁소를 열 수 없습니다."
      },
      late: {
        label: "야근 있는 날",
        shopStart: 9, shopEnd: 19.5, shopText: "평일 영업 09:00–19:30",
        awayStart: 7.67, awayEnd: 21.5, awayText: "부재 07:40–21:30 (야근 포함)",
        minText: "0분",
        stamp: "마감 후 귀가",
        stampRed: true,
        note: "세탁소 마감 2시간 뒤에 귀가합니다. 세탁물을 맡기기는커녕 찾아갈 날도 잡지 못합니다."
      },
      flex: {
        label: "10시 유연근무",
        shopStart: 9, shopEnd: 19.5, shopText: "평일 영업 09:00–19:30",
        awayStart: 9.25, awayEnd: 20.25, awayText: "부재 09:15–20:15 (오전 15분만 겹침)",
        minText: "15분",
        stamp: "출근 전 15분",
        stampRed: true,
        note: "오전 9시 개점 직후 15분만 겹칩니다. 세탁물 다섯 벌을 들고 출근길에 들르기엔 빠듯합니다."
      },
      sat: {
        label: "토요일 오전",
        shopStart: 9, shopEnd: 14, shopText: "토요일 영업 09:00–14:00 (5시간)",
        awayStart: 14, awayEnd: 23, awayText: "오전 09:00–14:00 방문 가능 (대기 25분)",
        minText: "300분",
        stamp: "주말 대기 25분",
        stampRed: false,
        note: "평일 5일 치 수요가 토요일 오전에 몰립니다. 서림구 조사에서 68%가 주말 방문을 포기했습니다."
      }
    },
    years: {
      "2023": {
        yr: "2023", stage: "수작업 중심 위탁 공정",
        labor: 7200, utility: 3100, facility: 2200, total: 12500, unit: 2500, diff: "0.0%", save: 0,
        cmAtYear: 7000,
        note: "외주 위탁 단가가 건당 12,500원에 묶여 배달 물류비를 감당하기 어려웠던 시점입니다."
      },
      "2024": {
        yr: "2024", stage: "반자동 스팀 프레스 도입",
        labor: 5400, utility: 2700, facility: 2000, total: 10100, unit: 2020, diff: "-19.2%", save: 2400,
        cmAtYear: 9400,
        note: "와이셔츠·바지 다림 공정을 반자동화해 인건비를 건당 1,800원 낮췄습니다."
      },
      "2025": {
        yr: "2025", stage: "열전사 바코드 자동 분류",
        labor: 3800, utility: 2400, facility: 1800, total: 8000, unit: 1600, diff: "-36.0%", save: 4500,
        cmAtYear: 11500,
        note: "수작업 검수·분류 시간을 절반으로 줄이며 재세탁률도 0.8%까지 내려왔습니다."
      },
      "2026": {
        yr: "2026", stage: "직영 무인 1공장 가동",
        labor: 3100, utility: 2200, facility: 2200, total: 7500, unit: 1500, diff: "-40.0%", save: 5000,
        cmAtYear: 12000,
        note: "3년 만에 40.0% 절감. 신규 설비 감가 1,000원은 5장 박한 정의에서 바로 더해 확인합니다."
      }
    },
    cohorts: [
      { ym: "2025.10", n: 420, rate: [100, 65, 54, 43, 40, 39], ord: [1.5, 2.6, 3.5, 5.8, 7.9, 10.0], link: "12개월 실측 누적 10.0회 = 5장 박한 정의(10회)의 직접 근거. 18개월 추정 시 14.0회." },
      { ym: "2025.12", n: 510, rate: [100, 66, 55, 44, 41, null], ord: [1.5, 2.6, 3.5, 5.9, 8.0, null], link: "9개월 시점 잔존율 41%로 2025.10 코호트 대비 +1%p 개선, 누적 8.0회 기록." },
      { ym: "2026.02", n: 640, rate: [100, 68, 57, 46, null, null], ord: [1.6, 2.7, 3.7, 6.1, null, null], link: "새벽 6시 정시 도착률 98% 정착 이후 6개월 잔존율이 46%로 상승했습니다." },
      { ym: "2026.04", n: 780, rate: [100, 69, 58, 47, null, null], ord: [1.6, 2.8, 3.8, 6.2, null, null], link: "봄철 외투·니트 보관 세탁 유입으로 6개월 누적 주문이 6.2회까지 올라왔습니다." },
      { ym: "2026.06", n: 890, rate: [100, 71, 60, null, null, null], ord: [1.6, 2.8, 3.9, null, null, null], link: "아파트 단지 추천 유입이 늘면서 3개월 잔존율 60%를 처음으로 넘겼습니다." },
      { ym: "2026.08", n: 1040, rate: [100, 72, 61, null, null, null], ord: [1.7, 2.9, 4.0, null, null, null], link: "가입자 1,000명 돌파 코호트. 첫 3개월 누적 주문 4.0회로 여섯 코호트 중 가장 빠릅니다." }
    ],
    districts: {
      seorim: {
        id: "seorim", name: "서림구", badge: "1호 거점 · 흑자", status: "운영 12개월 완료",
        open: "2025.11 개시", bep: "9개월", homes: 2600, orders: 4160, logCost: 5000,
        cmMonthly: "4,992만 원", profitMonthly: "+2,592만 원",
        series: [380, 620, 890, 1180, 1460, 1710, 1890, 1960, 2180, 2840, 3520, 4160],
        reasons: [
          "구 고정비 월 2,400만 원 기준 손익분기점은 월 2,000건입니다.",
          "9개월째(2026.07) 월 2,180건으로 흑자 전환, 12개월째 4,160건에 도달했습니다.",
          "차량 1대당 야간 65가구 합배송으로 왕복 물류비를 5,000원에 묶었습니다."
        ]
      },
      dongcheon: {
        id: "dongcheon", name: "동천구", badge: "2호 · 2027.02", status: "확장 예정",
        open: "2027.02 개시", bep: "7개월", homes: 2640, orders: 4200, logCost: 5100,
        cmMonthly: "5,040만 원", profitMonthly: "+2,640만 원",
        reasons: [
          "대상 맞벌이 48,000가구 중 5.5%(2,640가구) 침투를 목표로 합니다.",
          "서림구 1공장 여유 처리량(일 1,200벌)을 바로 공유해 설비 대기 없이 개시합니다.",
          "이미 검증된 아파트 추천 루프를 첫 달부터 투입해 흑자 기간을 7개월로 줄입니다."
        ]
      },
      gaon: {
        id: "gaon", name: "가온구", badge: "3호 · 2027.07", status: "확장 예정",
        open: "2027.07 개시", bep: "7개월", homes: 2420, orders: 3870, logCost: 5200,
        cmMonthly: "4,644만 원", profitMonthly: "+2,244만 원",
        reasons: [
          "대상 맞벌이 44,000가구, 대단지 신축 아파트 비중이 높아 야간 동선이 짧습니다.",
          "시리즈 A 자금으로 증설하는 무인 2공장 가동 시점에 맞춰 오픈합니다.",
          "차량 4대·집하장 1곳 표준 거점 패키지로 초기 고정비를 2,400만 원 이내로 통제합니다."
        ]
      },
      solbit: {
        id: "solbit", name: "솔빛구", badge: "4호 · 2027.11", status: "확장 예정",
        open: "2027.11 개시", bep: "6개월", homes: 2860, orders: 4570, logCost: 4900,
        cmMonthly: "5,484만 원", profitMonthly: "+3,084만 원",
        reasons: [
          "대상 맞벌이 52,000가구로 4개 구 가운데 가장 큰 배후 수요입니다.",
          "무인 2공장 인접 구역이라 간선 이동 거리가 짧아 왕복 물류비가 4,900원까지 내려갑니다.",
          "인접 거점 고객 추천과 공용 차량 회전으로 6개월 내 흑자 전환을 목표로 합니다."
        ]
      }
    },
    members: [
      {
        name: "서정우", role: "대표이사 · 공동창업자", years: "세탁 공장 운영 7년",
        lineTag: "공장 원가 7,500원",
        lineVal: "7,500원",
        career: [
          "대형 상업 세탁소 공정·원가 관리 4년",
          "직영 자동화 세탁 라인 설계 및 1공장 운영 3년"
        ],
        proof: "표준 5벌 가공 원가를 3년 만에 12,500원에서 7,500원(-40.0%)으로 낮췄습니다.",
        goal18: "무인 2공장 증설로 일 처리량 3,200벌 → 9,600벌(3배) 확대",
        budget: "무인 2공장 설비 증설 12억 원 (전체의 40%)"
      },
      {
        name: "윤태하", role: "운영이사 · 공동창업자", years: "배송 동선 설계 5년",
        lineTag: "물류비 5,000원",
        lineVal: "5,000원",
        career: [
          "수도권 신선식품 새벽 배송 배차 알고리즘 설계 5년",
          "거점형 야간 합배송 차량·집하장 표준 모델 구축"
        ],
        proof: "차량 1대당 야간 65가구 합배송으로 왕복 물류비를 중개형 앱의 50%(5,000원)로 낮췄습니다.",
        goal18: "4개 구 16대 차량 배차 자동화, 평균 물류비 5,050원 이하 유지",
        budget: "배송 차량·배차 시스템 5억 원 (전체의 17%)"
      },
      {
        name: "김혜린", role: "공정 품질 총괄", years: "의류 검수·품질 6년",
        lineTag: "재세탁 0.8%",
        lineVal: "0.8%",
        career: [
          "의류 소재 분류·클레임 검수 팀장 6년",
          "열전사 바코드 이력 추적 및 자동 검수 기준 수립"
        ],
        proof: "소재별 바코드 공정 도입으로 재세탁률 0.8%, 파손 배상 비용을 62% 줄였습니다.",
        goal18: "물량 3배 확대 구간에서도 재세탁률 1.0% 미만, 정시 도착 98.5% 유지",
        budget: "운영 자금·품질 예비비 4억 원 중 품질 설비 집행"
      },
      {
        name: "박도현", role: "성장·마케팅 리드", years: "지역 기반 그로스 4년",
        lineTag: "CAC 40,000원",
        lineVal: "40,000원",
        career: [
          "생활 밀착형 서비스 지역 밀집 고객 획득 4년",
          "아파트 단지 단위 추천 루프 및 첫 주문 전환 설계"
        ],
        proof: "서림구 자연 유입·추천 비중 37.5%를 만들어 전체 평균 CAC를 40,000원에 유지했습니다.",
        goal18: "신규 3개 구 유료 CAC 56,000원 이하 통제, 12개월 잔존율 40% 이상",
        budget: "신규 3개 구 거점·초기 마케팅 9억 원 (전체의 30%)"
      }
    ],
    allocs: [
      { name: "무인 2공장 설비 증설", amt: "12억 원", pct: 40, detail: "자동 세탁·스팀 프레스 2개 라인 증설. 일 처리량 3,200벌에서 9,600벌(3배)로 확대합니다." },
      { name: "신규 3개 구 거점·마케팅", amt: "9억 원", pct: 30, detail: "동천·가온·솔빛구 집하장 3곳 임차 및 구당 초기 활성 가구 확보(유료 CAC 56,000원 기준 반영)." },
      { name: "배송 차량·배차 시스템", amt: "5억 원", pct: 17, detail: "야간 수거 차량 12대 리스 및 거점별 65가구 합배송 라우팅 엔진 고도화에 투입합니다." },
      { name: "운영 자금·품질 예비비", amt: "4억 원", pct: 13, detail: "18개월 런웨이 안전 마진과 신규 구역 오픈 초기 품질 보증 예비비로 보유합니다." }
    ]
  };

  function defaultS5() {
    return {
      modes: { rev: "ours", cost: "ours", ops: "ours", orders: "ours", cac: "ours" },
      values: { rev: 26000, cost: 12500, ops: 1500, orders: 14, cac: 40000 },
      focus: "cac",
      agreed: false,
      shape: "idle"
    };
  }

  function sanitizeS5(raw) {
    var base = defaultS5();
    if (!raw || typeof raw !== "object") { return base; }
    var i, ln, m, v;
    for (i = 0; i < DATA.lines.length; i++) {
      ln = DATA.lines[i];
      if (raw.modes && (raw.modes[ln.key] === "ours" || raw.modes[ln.key] === "harsh" || raw.modes[ln.key] === "custom")) {
        base.modes[ln.key] = raw.modes[ln.key];
      }
      if (raw.values && typeof raw.values[ln.key] === "number" && !isNaN(raw.values[ln.key])) {
        v = Math.round(raw.values[ln.key]);
        if (v < ln.min) { v = ln.min; }
        if (v > ln.max) { v = ln.max; }
        base.values[ln.key] = v;
      }
    }
    if (raw.focus && base.modes.hasOwnProperty(raw.focus)) { base.focus = raw.focus; }
    base.agreed = !!raw.agreed;
    if (raw.shape === "idle" || raw.shape === "sent" || raw.shape === "done" || raw.shape === "kept" || raw.shape === "fail") {
      base.shape = raw.shape;
    }
    return base;
  }

  function calc(values) {
    var rev = Number(values.rev) || 0;
    var cost = Number(values.cost) || 0;
    var ops = Number(values.ops) || 0;
    var orders = Number(values.orders) || 0;
    var cac = Number(values.cac) || 0;
    var cm = rev - cost - ops;
    var margin = rev > 0 ? Math.round((cm / rev) * 1000) / 10 : 0;
    var ltv = cm * orders;
    var net = ltv - cac;
    var ratioVal = cac > 0 ? (ltv <= 0 ? 0 : Math.round((ltv / cac) * 10) / 10) : null;
    var ratioText = ratioVal === null ? "—" : ratioVal.toFixed(1) + "배";
    var pbVal = cm > 0 ? Math.round((cac / cm) * 10) / 10 : null;
    var pbText = pbVal === null ? "회수 불가" : pbVal.toFixed(1) + "개월";
    return {
      cm: cm,
      margin: margin,
      ltv: ltv,
      net: net,
      ratioVal: ratioVal,
      ratioText: ratioText,
      pbVal: pbVal,
      pbText: pbText
    };
  }

  function fmtComma(n) {
    var s = String(Math.round(Math.abs(n)));
    return (n < 0 ? "-" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtWon(n, withPlus) {
    var prefix = (withPlus && n > 0) ? "+" : "";
    return prefix + fmtComma(n) + "원";
  }

  function fmtEokMan(won, withPlus) {
    var sign = won < 0 ? "-" : (withPlus && won > 0 ? "+" : "");
    var absMan = Math.round(Math.abs(won) / 10000);
    var eok = Math.floor(absMan / 10000);
    var man = absMan % 10000;
    if (eok > 0 && man > 0) {
      return sign + eok + "억 " + fmtComma(man) + "만 원";
    }
    if (eok > 0) {
      return sign + eok + "억 원";
    }
    return sign + fmtComma(man) + "만 원";
  }

  function countModes(modes) {
    var harsh = 0, custom = 0, i, k;
    for (i = 0; i < DATA.lines.length; i++) {
      k = DATA.lines[i].key;
      if (modes[k] === "harsh") { harsh++; }
      else if (modes[k] === "custom") { custom++; }
    }
    return { harsh: harsh, custom: custom };
  }

  /* 5장 PowerPoint 새 슬라이드 도형 명세 (shapes.md 7장 준수, Malgun Gothic, 순수 표+도형) */
  function buildAgreedSpec(state) {
    var s = sanitizeS5(state);
    var r = calc(s.values);
    var cnt = countModes(s.modes);
    var modeLabel = { ours: "우리 정의", harsh: "박한 정의", custom: "직접 입력" };
    var cells = [
      [
        { s: "항목", f: "Malgun Gothic", b: 1, z: 16, c: "#181C21", fill: "#E8EBEF", al: "l", va: "m", pad: [8, 12, 8, 12], bb: ["#181C21", 2] },
        { s: "적용 기준", f: "Malgun Gothic", b: 1, z: 16, c: "#181C21", fill: "#E8EBEF", al: "c", va: "m", pad: [8, 10, 8, 10], bb: ["#181C21", 2] },
        { s: "합의 금액", f: "Malgun Gothic", b: 1, z: 16, c: "#181C21", fill: "#E8EBEF", al: "r", va: "m", pad: [8, 12, 8, 12], bb: ["#181C21", 2] },
        { s: "산출 근거", f: "Malgun Gothic", b: 1, z: 16, c: "#181C21", fill: "#E8EBEF", al: "l", va: "m", pad: [8, 12, 8, 12], bb: ["#181C21", 2] }
      ]
    ];
    var i, ln, m, valStr, desc, rowFill, valColor;
    for (i = 0; i < DATA.lines.length; i++) {
      ln = DATA.lines[i];
      m = s.modes[ln.key];
      valStr = ln.unit === "회" ? (s.values[ln.key] + "회") : ((ln.sign < 0 ? "-" : "") + fmtComma(s.values[ln.key]) + "원");
      desc = m === "ours" ? ln.oursDesc : (m === "harsh" ? ln.harshDesc : "회의실 현장 직접 조정 값 반영");
      rowFill = m === "harsh" ? "#FCE8E8" : "#FFFFFF";
      valColor = m === "harsh" ? "#AE1919" : "#181C21";
      cells.push([
        { s: ln.name, f: "Malgun Gothic", b: 1, z: 15, c: "#181C21", fill: rowFill, al: "l", va: "m", pad: [6, 12, 6, 12], bb: ["#B8C0CC", 1] },
        { s: modeLabel[m], f: "Malgun Gothic", b: 1, z: 15, c: m === "harsh" ? "#AE1919" : (m === "ours" ? "#1B449C" : "#181C21"), fill: rowFill, al: "c", va: "m", pad: [6, 10, 6, 10], bb: ["#B8C0CC", 1] },
        { s: valStr, f: "Malgun Gothic", b: 1, z: 16, c: valColor, fill: rowFill, al: "r", va: "m", pad: [6, 12, 6, 12], bb: ["#B8C0CC", 1] },
        { s: desc, f: "Malgun Gothic", z: 14, c: "#434A54", fill: rowFill, al: "l", va: "m", pad: [6, 12, 6, 12], bb: ["#B8C0CC", 1] }
      ]);
    }
    cells.push([
      { s: "주문 1건 공헌이익 (CM)", f: "Malgun Gothic", b: 1, z: 16, c: "#181C21", fill: "#E8EBEF", al: "l", va: "m", pad: [8, 12, 8, 12], bt: ["#181C21", 2], bb: ["#181C21", 2] },
      { s: "이익률 " + r.margin.toFixed(1) + "%", f: "Malgun Gothic", b: 1, z: 15, c: "#181C21", fill: "#E8EBEF", al: "c", va: "m", pad: [8, 10, 8, 10], bt: ["#181C21", 2], bb: ["#181C21", 2] },
      { s: fmtWon(r.cm), f: "Malgun Gothic", b: 1, z: 17, c: r.cm <= 0 ? "#AE1919" : "#181C21", fill: "#E8EBEF", al: "r", va: "m", pad: [8, 12, 8, 12], bt: ["#181C21", 2], bb: ["#181C21", 2] },
      { s: "주문 매출 − 공장·물류 원가 − 수수료·CS·배상", f: "Malgun Gothic", z: 14, c: "#434A54", fill: "#E8EBEF", al: "l", va: "m", pad: [8, 12, 8, 12], bt: ["#181C21", 2], bb: ["#181C21", 2] }
    ]);

    return {
      w: 1280,
      h: 720,
      bg: "#F4F5F7",
      name: "agreed_receipt",
      items: [
        { t: "rect", x: 0, y: 0, w: 1280, h: 12, fill: "#AE1919" },
        { t: "text", x: 64, y: 34, w: 840, h: 48, s: "문앞세탁 단위 경제성 합의 영수증", f: "Malgun Gothic", z: 30, b: 1, c: "#181C21", al: "l", va: "m", wrap: false },
        { t: "text", x: 904, y: 40, w: 312, h: 38, s: DATA.meta.date + " · 박한 정의 " + cnt.harsh + "/5", f: "Malgun Gothic", z: 18, b: 1, c: "#AE1919", al: "r", va: "m", wrap: false },
        { t: "table", x: 64, y: 104, cols: [256, 176, 184, 536], rows: [48, 52, 52, 52, 52, 52, 56], f: "Malgun Gothic", cells: cells },
        { t: "rect", x: 64, y: 496, w: 368, h: 140, fill: "#FFFFFF", line: "#181C21", lw: 1.5, r: 4, runs: [
          { s: "고객 1명 순이익 (LTV−CAC)\n", f: "Malgun Gothic", z: 16, c: "#434A54" },
          { s: fmtWon(r.net, true), f: "Malgun Gothic", z: 30, b: 1, c: r.net < 0 ? "#AE1919" : "#181C21" }
        ], al: "c", va: "m" },
        { t: "rect", x: 456, y: 496, w: 368, h: 140, fill: "#181C21", r: 4, runs: [
          { s: "LTV ÷ CAC\n", f: "Malgun Gothic", z: 16, c: "#B4BCC8" },
          { s: r.ratioText, f: "Malgun Gothic", z: 36, b: 1, c: r.ratioVal !== null && r.ratioVal < 1.5 ? "#F87171" : "#FFFFFF" }
        ], al: "c", va: "m" },
        { t: "rect", x: 848, y: 496, w: 368, h: 140, fill: "#FFFFFF", line: "#181C21", lw: 1.5, r: 4, runs: [
          { s: "CAC 회수 기간 (월 1.0회 기준)\n", f: "Malgun Gothic", z: 16, c: "#434A54" },
          { s: r.pbText, f: "Malgun Gothic", z: 30, b: 1, c: r.pbVal === null ? "#AE1919" : "#181C21" }
        ], al: "c", va: "m" },
        { t: "text", x: 64, y: 658, w: 1152, h: 34, s: "문앞세탁 시리즈 A 투자 심사 미팅 합의본 · LTV " + fmtWon(r.ltv) + " · 지어낸 예시", f: "Malgun Gothic", z: 16, c: "#434A54", al: "l", va: "m", wrap: false }
      ]
    };
  }

  /* 바코드 SVG 생성 (ReceiptLine 스타일 정적 막대) */
  function barcodeSvg(w, h) {
    var pat = [2, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2, 2, 1, 2, 3, 1, 1, 2, 1, 2, 2, 1, 3, 1, 2, 1, 2, 1, 2];
    var total = 0, i, x = 0, rects = [];
    for (i = 0; i < pat.length; i++) { total += pat[i]; }
    var unit = w / total;
    for (i = 0; i < pat.length; i++) {
      if (i % 2 === 0) {
        rects.push('<rect x="' + (x * unit).toFixed(1) + '" y="0" width="' + (pat[i] * unit).toFixed(1) + '" height="' + h + '" fill="#181C21"/>');
      }
      x += pat[i];
    }
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + rects.join("") + "</svg>";
  }

  /* 확인 식 공통 도우미 */
  function overflow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function isExemptSmall(el) {
    if (!el || el.nodeType !== 1) { return true; }
    if (el.closest(".rc-meta, .rc-barcode-num, .ph-dock, .ph-hint, .ph-picker, .ph-editbar")) { return true; }
    return false;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var cnt = 0, i, el, cs, hasDirectText, j, ch;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "NOSCRIPT") { continue; }
      if (isExemptSmall(el)) { continue; }
      hasDirectText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        ch = el.childNodes[j];
        if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim().length > 0) { hasDirectText = true; break; }
      }
      if (!hasDirectText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { cnt++; }
    }
    return cnt;
  }

  function overlapCount(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [], i, j, r, a, b, cnt = 0;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) {
          cnt++;
        }
      }
    }
    return cnt;
  }

  window.D02 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    defaultS5: defaultS5,
    sanitizeS5: sanitizeS5,
    calc: calc,
    countModes: countModes,
    fmtComma: fmtComma,
    fmtWon: fmtWon,
    fmtEokMan: fmtEokMan,
    buildAgreedSpec: buildAgreedSpec,
    barcodeSvg: barcodeSvg,
    overflow: overflow,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount,
    probe: function () { return ""; },
    zero: function () { },
    go: function () { }
  };
}(window, document));
