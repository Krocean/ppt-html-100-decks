/* 덱 095 공통 자료·계산·장 사이 상태 공유·확인 도우미 */
(function () {
  var NS = "d095.";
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

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function fmt(n) {
    var s = String(Math.round(Number(n) || 0));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var DEFAULT_BUDGET = {
    food: 45000,
    hygiene: 25000,
    prev: 10000,
    med: 30000,
    allowance: 30000,
    savings: 360000
  };

  var DEFAULT_DUTY = [
    "딸","딸","딸","딸","딸","딸","아빠",
    "딸","딸","딸","딸","딸","딸","엄마",
    "딸","딸","딸","딸","딸","엄마","아빠"
  ];

  var EXAM_DUTY = [
    "딸","딸","딸","딸","딸","엄마","아빠",
    "딸","딸","딸","딸","엄마","아빠","아빠",
    "딸","딸","딸","딸","아빠","엄마","엄마"
  ];

  var ZERO_DAD_DUTY = [
    "딸","딸","딸","딸","딸","딸","딸",
    "딸","딸","딸","딸","딸","딸","엄마",
    "딸","딸","딸","딸","딸","딸","엄마"
  ];

  var DEFAULT_WORST = {
    minScore: 80,
    sickLimit: 30,
    travelNotice: 14,
    checked: [false, false, false]
  };

  var DEFAULT_PARAMS = {
    walkDays: 6,
    allowanceShare: 30000,
    cleanPerWeek: 2,
    minScore: 80,
    medSave: 30000,
    travelNotice: 14,
    trainWeeks: 4,
    soloMaxHours: 6,
    checkCycle: 3
  };

  var DEFAULT_EDITED = {
    walkDays: false,
    allowanceShare: false,
    medSave: false,
    minScore: false,
    travelNotice: false
  };

  var DATA = {
    docNo: "가정-2026-제095호",
    dateText: "2026년 12월 6일 (일)",
    dateShort: "2026. 12. 06.",
    org: "윤씨 가정생활위원회",
    disclaimer: "이 덱의 가족·보호소·비용 어림은 설득 발표용으로 지어낸 예시입니다.",
    paperSpec: "210㎜×297㎜(백상지 80g/㎡)",
    family: {
      daughter: "윤서연",
      dad: "윤도현",
      mom: "한지혜"
    },
    visits: [
      {
        id: 1, label: "1차 · 10.18 대면", date: "2026. 10. 18. (일) · 40분 대면",
        note: "첫 10분간 조심스레 거리를 두었으나 간식 제시 후 손을 핥으며 착석함.",
        bark: "0회", pad: "80%", stranger: "10분 후 친화", leash: "약간 당김"
      },
      {
        id: 2, label: "2차 · 11.08 산책", date: "2026. 11. 08. (일) · 50분 동네 산책",
        note: "보호소 인근 인도 산책 시 자전거·초인종 녹음 소리에 짖지 않고 멈춰 관찰함.",
        bark: "0회", pad: "90%", stranger: "꼬리 흔듦", leash: "보폭 맞춤"
      },
      {
        id: 3, label: "3차 · 11.29 실내", date: "2026. 11. 29. (일) · 60분 실내 휴식",
        note: "실내 체험방에서 이름을 부르자 옆자리에 누워 휴식했고 발 닦기에 협조함.",
        bark: "0회", pad: "95%", stranger: "즉시 접근", leash: "안정 동행"
      }
    ],
    cards: [
      {
        id: "c1", num: "01", who: "아빠 예상", short: "산책, 결국 아빠 몫?",
        punch: "평일 5일·토 1일 전담, 미이행 2천원 공제",
        answer: "주 7일 중 월~토 6일을 기안자가 아침 20분·저녁 30분 전담합니다. 미이행 시 회당 2,000원을 용돈에서 공제해 적립합니다.",
        goto: 5, gotoLabel: "5장 당번표", clauseTitle: "산책 의무",
        paramKey: "walkDays", min: 4, max: 7, step: 1, unit: "일"
      },
      {
        id: "c2", num: "02", who: "아빠 예상", short: "돈이 얼마나 드는데?",
        punch: "첫해 168만원 중 43% 기안자 부담",
        answer: "첫해 어림 비용은 총 168만 원(월평균 14만 원)입니다. 저축 36만 원과 매달 용돈 3만 원을 보태 첫해 43%를 기안자가 부담합니다.",
        goto: 4, gotoLabel: "4장 예산표", clauseTitle: "비용 분담",
        paramKey: "allowanceShare", min: 10000, max: 60000, step: 5000, unit: "원"
      },
      {
        id: "c3", num: "03", who: "엄마 예상", short: "털과 냄새는 어떡해?",
        punch: "매일 빗질·패드 교체, 주 2회 거실 청소",
        answer: "보리는 3세 성견으로 패드 배변을 95% 익혔습니다. 기안자가 매일 빗질·패드 정리를 맡고 주 2회 거실 청소기를 직접 돌립니다.",
        goto: 5, gotoLabel: "5장 당번표", clauseTitle: "위생 청소",
        paramKey: "cleanPerWeek", min: 1, max: 7, step: 1, unit: "회"
      },
      {
        id: "c4", num: "04", who: "엄마 예상", short: "중2인데 성적 떨어지면?",
        punch: "평균 80점 미달 시 4주 여가 기기 반납",
        answer: "시험 2주 전에는 저녁 산책을 15분으로 줄입니다. 주요 과목 평균이 80점 미만이면 시험 뒤 4주간 여가 기기 사용을 반납합니다.",
        goto: 6, gotoLabel: "6장 대응안", clauseTitle: "학업 유지",
        paramKey: "minScore", min: 70, max: 95, step: 5, unit: "점"
      },
      {
        id: "c5", num: "05", who: "공통 예상", short: "아프면 병원비 폭탄?",
        punch: "월 3만원 비상금 별도 적립·연 1회 검진",
        answer: "초기 검진 10만 원과 별도로 매월 3만 원(연 36만 원)의 의료 비상금을 적립하고, 연 1회 정기 검진으로 큰 질환을 예방합니다.",
        goto: 6, gotoLabel: "6장 대응안", clauseTitle: "의료 비상금",
        paramKey: "medSave", min: 10000, max: 100000, step: 10000, unit: "원"
      },
      {
        id: "c6", num: "06", who: "엄마 예상", short: "가족 여행 가면 누구한테?",
        punch: "출발 14일 전 동반 숙소·위탁처 보고",
        answer: "가족 여행 출발 14일 전까지 반려견 동반 숙소, 이모 댁 협의, 등록 위탁처(1박 4만 원 어림) 순으로 대안을 서면 보고합니다.",
        goto: 6, gotoLabel: "6장 대응안", clauseTitle: "여행 돌봄",
        paramKey: "travelNotice", min: 7, max: 28, step: 7, unit: "일"
      },
      {
        id: "c7", num: "07", who: "아빠 예상", short: "아파트에서 짖어 민원 오면?",
        punch: "3회 관찰 짖음 0회, 4주 현관 교육 실시",
        answer: "보호소 3회 관찰에서 초인종·발소리에 짖음이 0회였습니다. 입양 후 4주간 매일 15분 현관 둔감화·노즈워크 교육을 진행합니다.",
        goto: 2, gotoLabel: "2장 프로필", clauseTitle: "소음 예방",
        paramKey: "trainWeeks", min: 2, max: 12, step: 2, unit: "주"
      },
      {
        id: "c8", num: "08", who: "엄마 예상", short: "낮에 혼자 두면 분리불안?",
        punch: "재택·하교 연계, 단독 최대 6시간 관리",
        answer: "승인자 주 2회 재택과 기안자 16시 10분 하교로 단독 시간은 주 3일, 하루 최대 6시간입니다. 등교 전 산책으로 낮잠을 유도합니다.",
        goto: 5, gotoLabel: "5장 당번표", clauseTitle: "단독 시간",
        paramKey: "soloMaxHours", min: 4, max: 8, step: 1, unit: "시간"
      },
      {
        id: "c9", num: "09", who: "아빠 예상", short: "대학 가면 결국 부모 몫?",
        punch: "3개월마다 분담 점검, 성인기까지 책임",
        answer: "보리는 현재 3세입니다. 고3 기간에도 아침 산책을 유지하며, 3개월마다 돌봄을 점검해 대학 진학 후에도 비용·돌봄 책임을 나눕니다.",
        goto: 2, gotoLabel: "2장 프로필", clauseTitle: "장기 책임",
        paramKey: "checkCycle", min: 1, max: 12, step: 1, unit: "개월"
      }
    ],
    extraPresets: [
      { label: "알레르기?", shortLine: "알레르기 사전 체험", fullLine: "입양 전 가족 전원 보호소 2시간 동행 체험 확인." },
      { label: "가구 파손?", shortLine: "파손 시 저축 부담", fullLine: "전선 커버 설치, 가구 파손 시 기안자 저축 부담." },
      { label: "목욕·미용?", shortLine: "격주 목욕 기안자", fullLine: "격주 일요일 목욕 전담, 두 달마다 위생 미용 예약." },
      { label: "질리면?", shortLine: "2주 임시보호 검증", fullLine: "2주 임시보호 실시, 약속 이행률 90% 미만 시 철회." }
    ],
    budgetMeta: [
      { key: "food", label: "사료·간식", min: 30000, max: 90000, step: 5000, kind: "repeat" },
      { key: "hygiene", label: "배변패드·위생·미용", min: 15000, max: 60000, step: 5000, kind: "repeat" },
      { key: "prev", label: "예방약(사상충 등)", min: 10000, max: 30000, step: 5000, kind: "repeat" },
      { key: "med", label: "의료 비상 적립금", min: 10000, max: 100000, step: 10000, kind: "repeat" },
      { key: "allowance", label: "매월 용돈 분담 (6만 중)", min: 10000, max: 60000, step: 5000, kind: "daughter" },
      { key: "savings", label: "명절·생일 저축 일시금", min: 0, max: 600000, step: 60000, kind: "daughter" }
    ],
    dutyRows: ["아침 산책 (07:30)", "저녁 산책 (17:00)", "밥·물·배변 정리"],
    dutyDays: ["월", "화", "수", "목", "금", "토", "일"],
    dutyPresets: {
      "default": DEFAULT_DUTY,
      "exam": EXAM_DUTY,
      "zeroDad": ZERO_DAD_DUTY
    },
    scenarios: [
      {
        idx: 0, title: "비상 1 · 성적이 떨어지면", key: "minScore",
        prefix: "발동 기준: 정기고사 주요 과목 평균", suffix: "미만 시",
        choices: [75, 80, 85, 90], unit: "점",
        duty: "시험 종료 다음 날부터 4주간 여가 스마트폰·게임 사용을 반납하고, 시험 2주 전에는 평일 저녁 산책을 15분으로 단축합니다.",
        right: "다음 정기고사 성적이 회복될 때까지 용돈 인상을 보류하고 주말 자율 외출 시간을 제한할 수 있습니다.",
        protect: "성적 저하를 이유로 한 파양이나 재위탁은 절대 금지하며, 시험 기간 중 부족한 돌봄 시간만 가족이 임시 분담합니다."
      },
      {
        idx: 1, title: "비상 2 · 보리가 크게 아플 때", key: "sickLimit",
        prefix: "발동 기준: 진료비", suffix: "초과 또는 입원 필요 시",
        choices: [20, 30, 50], unit: "만 원",
        duty: "적립한 월 3만 원 비상 의료금을 우선 집행하고 기안자 통장 잔액의 50%를 긴급 투입하며, 매일 투약 일지를 기록합니다.",
        right: "해바라기 24시 동물의료원(차량 12분)으로 이송하여 최종 진료 및 입원 여부를 부모님이 결정합니다.",
        protect: "연 1회 기본 혈액·치과 검진을 의무화하고, 매월 심장사상충 예방약 투여일을 거실 달력에 붉게 표시합니다."
      },
      {
        idx: 2, title: "비상 3 · 가족 여행·명절 부재", key: "travelNotice",
        prefix: "발동 기준: 외박 출발", suffix: "까지 돌봄처 미확정 시",
        choices: [7, 14, 21], unit: "일 전",
        duty: "1순위 반려견 동반 숙소, 2순위 이모 댁 사전 협의, 3순위 등록 애견호텔(1박 4만 원 어림, 절반 기안자 부담) 순으로 보고합니다.",
        right: "기한 내 돌봄처가 확정되지 않으면 여행 기간 동안 기안자의 개별 일정 대신 보리 전담 보호를 지정할 수 있습니다.",
        protect: "출발 3일 전까지 사료 소분 팩, 예방접종 수첩, 보호자 연락처가 적힌 이름표 목걸이를 점검표로 확인합니다."
      }
    ],
    verdicts: {
      approve: {
        title: "승인", stamp: "승인", colorClass: "stamp-approve",
        desc: "정식 입양을 허가하고 준비를 시작합니다.",
        actions: [
          "1. 12월 7일(월) 풀잎동물보호소에 보리 입양 상담 전화를 겁니다.",
          "2. 12월 12일(토) 가족 전원 보호소를 방문해 보리와 4차 대면합니다.",
          "3. 기안자 저축 36만 원으로 기본 용품을 주문하고 실내 안전을 점검합니다."
        ]
      },
      conditional: {
        title: "조건부 승인", stamp: "조건부", colorClass: "stamp-cond",
        desc: "2주 체험 입양 후 약속 이행률로 확정합니다.",
        actions: [
          "1. 풀잎동물보호소에 2주 임시보호를 신청하고 거실 전선 커버를 설치합니다.",
          "2. 2주간 아침·저녁 산책 기록표에 매일 검토자(아빠) 확인 서명을 받습니다.",
          "3. 12월 20일(일) 저녁 2차 가족회의에서 이행률 90% 이상 시 정식 확정합니다."
        ]
      },
      hold: {
        title: "보류", stamp: "보류", colorClass: "stamp-hold",
        desc: "부족한 조건을 보완한 뒤 다시 심의합니다.",
        actions: [
          "1. 미해결 반대 사유와 현장 추가 안건의 서면 보완서를 3일 내 제출합니다.",
          "2. 풀잎동물보호소 주말 봉사에 2회 추가 참여하며 부모님이 1회 동행합니다.",
          "3. 다음 정기고사 결과 확인 후 본 품의서를 동일 안건으로 재상정합니다."
        ]
      }
    },
    /* 간편 서명용 미리 정의된 필기체 벡터 획 (CSS 404x106 캔버스 기준) */
    quickStrokes: {
      daughter: [
        [[86,44],[102,34],[116,44],[102,56],[86,46]],
        [[80,66],[124,62]],
        [[148,32],[138,58],[156,54],[164,34],[164,74]],
        [[186,42],[204,34],[216,48],[198,60],[186,44]],
        [[224,30],[224,74],[246,72],[266,68]]
      ],
      dad: [
        [[88,42],[106,32],[118,46],[100,56],[88,44]],
        [[82,66],[128,62]],
        [[146,34],[178,34],[146,56],[180,58]],
        [[162,58],[162,74]],
        [[202,32],[232,32],[214,48],[228,60],[202,68],[248,70]]
      ],
      mom: [
        [[84,32],[116,32],[98,46],[112,56],[86,62]],
        [[126,28],[126,70],[140,68]],
        [[154,36],[184,36],[168,54],[152,70],[186,70]],
        [[208,32],[236,34],[218,52],[236,64],[208,68],[254,66]]
      ]
    }
  };

  function calcBudget(b) {
    var cur = Object.assign({}, DEFAULT_BUDGET, b || {});
    var initTotal = 360000;
    var monthlyTotal = cur.food + cur.hygiene + cur.prev + cur.med;
    var yearRepeat = monthlyTotal * 12;
    var grandTotal = initTotal + yearRepeat;
    var monthlyAvg = Math.round(grandTotal / 12);
    var daughterYear = cur.allowance * 12;
    var daughterTotal = cur.savings + daughterYear;
    var parentTotal = Math.max(0, grandTotal - daughterTotal);
    var parentMonthly = Math.round(parentTotal / 12);
    var daughterPct = Math.min(100, Math.round(daughterTotal / grandTotal * 100));
    var parentPct = 100 - daughterPct;
    return {
      initTotal: initTotal,
      monthlyTotal: monthlyTotal,
      yearRepeat: yearRepeat,
      grandTotal: grandTotal,
      monthlyAvg: monthlyAvg,
      daughterYear: daughterYear,
      daughterTotal: daughterTotal,
      parentTotal: parentTotal,
      parentMonthly: parentMonthly,
      daughterPct: daughterPct,
      parentPct: parentPct
    };
  }

  function calcDuty(arr) {
    var list = (Array.isArray(arr) && arr.length === 21) ? arr : DEFAULT_DUTY;
    var counts = { "딸": 0, "아빠": 0, "엄마": 0 };
    var i, d, walkDays = 0;
    for (i = 0; i < 21; i++) {
      var who = list[i];
      if (Object.prototype.hasOwnProperty.call(counts, who)) { counts[who]++; }
      else { counts["딸"]++; }
    }
    for (d = 0; d < 7; d++) {
      if (list[d] === "딸" || list[7 + d] === "딸") { walkDays++; }
    }
    var daughterPct = Math.round(counts["딸"] / 21 * 100);
    return {
      counts: counts,
      daughterPct: daughterPct,
      walkDays: walkDays,
      ok: counts["딸"] >= 13
    };
  }

  function cardById(id) {
    for (var i = 0; i < DATA.cards.length; i++) {
      if (DATA.cards[i].id === id) { return DATA.cards[i]; }
    }
    return null;
  }

  function clause(id, params, extra) {
    var p = Object.assign({}, DEFAULT_PARAMS, params || {});
    if (id === "c10") {
      var ex = extra || { text: "", preset: -1 };
      if (ex.preset >= 0 && ex.preset < DATA.extraPresets.length) {
        var pr = DATA.extraPresets[ex.preset];
        return { title: "현장 추가", shortLine: pr.shortLine, fullLine: pr.fullLine, paramKey: null };
      }
      var raw = String(ex.text || "").trim();
      var cut = raw.slice(0, 14);
      var full = ex.fullLine || ("현장 안건 '" + (cut || "추가 사항") + "' 3일 내 서면 대책 추가 제출.");
      return { title: "현장 추가", shortLine: cut ? (cut.slice(0, 10) + " 보완") : "현장 추가 합의", fullLine: full, paramKey: null };
    }
    var c = cardById(id);
    if (!c) { return { title: "", shortLine: "", fullLine: "", paramKey: null }; }
    var v = p[c.paramKey];
    var shortLine = "", fullLine = "";
    switch (id) {
      case "c1":
        shortLine = "산책 주 " + v + "일 전담";
        fullLine = "주 " + v + "일 아침·저녁 산책 전담, 결근 시 2천원 적립.";
        break;
      case "c2":
        shortLine = "용돈 월 " + fmt(v) + "원";
        fullLine = "매월 용돈 중 " + fmt(v) + "원 적립, 월말 가계부 보고.";
        break;
      case "c3":
        shortLine = "거실 청소 주 " + v + "회";
        fullLine = "매일 빗질·패드 정리, 거실 청소기 주 " + v + "회 담당.";
        break;
      case "c4":
        shortLine = "평균 " + v + "점 이상 유지";
        fullLine = "정기고사 평균 " + v + "점 유지, 미달 시 4주 여가 기기 반납.";
        break;
      case "c5":
        shortLine = "의료비 월 " + fmt(v) + "원";
        fullLine = "월 " + fmt(v) + "원 의료 비상금 적립 및 연 1회 검진.";
        break;
      case "c6":
        shortLine = "여행 " + v + "일 전 보고";
        fullLine = "외박 출발 " + v + "일 전까지 동반 숙소·위탁처 보고.";
        break;
      case "c7":
        shortLine = "소음 교육 " + v + "주 실시";
        fullLine = "입양 후 " + v + "주간 매일 15분 현관 둔감화 교육 실시.";
        break;
      case "c8":
        shortLine = "단독 최대 " + v + "시간";
        fullLine = "보리 단독 시간 하루 " + v + "시간 이내, 외출 전 산책 필수.";
        break;
      case "c9":
        shortLine = v + "개월마다 점검";
        fullLine = v + "개월마다 돌봄 점검, 입시·성인기 책임 회피 금지.";
        break;
    }
    return {
      title: c.clauseTitle,
      shortLine: shortLine,
      fullLine: fullLine,
      paramKey: c.paramKey,
      val: v,
      unit: c.unit,
      min: c.min,
      max: c.max,
      step: c.step
    };
  }

  function syncedParams(localParams, localEdited) {
    var p = Object.assign({}, DEFAULT_PARAMS, localParams || {});
    var ed = Object.assign({}, DEFAULT_EDITED, localEdited || {});
    var shB = shGet("budget", null);
    var shD = shGet("duty", null);
    var shW = shGet("worst", null);
    if (shB) {
      if (!ed.allowanceShare && typeof shB.allowance === "number") { p.allowanceShare = shB.allowance; }
      if (!ed.medSave && typeof shB.med === "number") { p.medSave = shB.med; }
    }
    if (shD) {
      var dInfo = calcDuty(shD);
      if (!ed.walkDays) { p.walkDays = Math.max(4, Math.min(7, dInfo.walkDays)); }
    }
    if (shW) {
      if (!ed.minScore && typeof shW.minScore === "number") { p.minScore = shW.minScore; }
      if (!ed.travelNotice && typeof shW.travelNotice === "number") { p.travelNotice = shW.travelNotice; }
    }
    return p;
  }

  function countSigs(sigs) {
    if (!sigs) { return 0; }
    var n = 0;
    if (Array.isArray(sigs.daughter) && sigs.daughter.length > 0) { n++; }
    if (Array.isArray(sigs.dad) && sigs.dad.length > 0) { n++; }
    if (Array.isArray(sigs.mom) && sigs.mom.length > 0) { n++; }
    return n;
  }

  function checkLayout() {
    var ox = document.documentElement.scrollWidth > 1280 ? 1 : 0;
    var oy = document.documentElement.scrollHeight > 720 ? 1 : 0;
    var small = 0;
    var els = document.body.querySelectorAll("*");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.closest && (el.closest(".doc-decor") || el.closest("#ph-dock") || el.closest(".ph-dock") || el.closest(".ph-picker") || el.closest(".ph-editbar") || el.closest(".ph-penbar"))) { continue; }
      if (el.getAttribute("aria-hidden") === "true") { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { small++; }
    }
    return "ox=" + ox + ";oy=" + oy + ";small=" + small;
  }

  function checkFrame() {
    var sheet = document.querySelector(".doc-sheet");
    var foot = document.querySelector(".doc-foot");
    if (!sheet || !foot) { return "footIn=1"; }
    var sr = sheet.getBoundingClientRect();
    var fr = foot.getBoundingClientRect();
    var ok = (fr.bottom <= sr.bottom - 6) && (fr.top >= sr.top + 6);
    return "footIn=" + (ok ? 1 : 0);
  }

  function clearAllShared() {
    shDel("flipped");
    shDel("extra");
    shDel("budget");
    shDel("duty");
    shDel("worst");
    shDel("params");
    shDel("edited");
    shDel("sigs");
    shDel("verdict");
  }

  window.D95 = {
    DATA: DATA,
    DEFAULT_BUDGET: DEFAULT_BUDGET,
    DEFAULT_DUTY: DEFAULT_DUTY,
    DEFAULT_WORST: DEFAULT_WORST,
    DEFAULT_PARAMS: DEFAULT_PARAMS,
    DEFAULT_EDITED: DEFAULT_EDITED,
    clone: clone,
    fmt: fmt,
    esc: esc,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    clearAllShared: clearAllShared,
    calcBudget: calcBudget,
    calcDuty: calcDuty,
    cardById: cardById,
    clause: clause,
    syncedParams: syncedParams,
    countSigs: countSigs,
    checkLayout: checkLayout,
    checkFrame: checkFrame
  };
})();
