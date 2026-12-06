/* Deck 049 shared data, calculations, and probe helpers */
window.D49 = (function () {
  var CATS = [
    {
      id: "all",
      name: "공통 필수",
      count: 6,
      pct: "15.8%",
      who: "모든 지원자",
      color: "#1B365D",
      soft: "#E6EEF8",
      ink: "#152C4E",
      desc: "지원자 누구에게나 꼭 필요한 인적 사항과 지급 계좌 6칸이에요. 이 6칸만 모든 사람이 공통으로 써요."
    },
    {
      id: "housing",
      name: "주거·임대차",
      count: 10,
      pct: "26.3%",
      who: "거주 형태별",
      color: "#0F5E59",
      soft: "#E6F4F1",
      ink: "#0B4A46",
      desc: "단독 월세(2칸), 공동 임차(5칸), 부모 동거(5칸)가 서로 배타적이에요. 한 사람이 세 유형을 동시에 쓸 일은 없어요."
    },
    {
      id: "status",
      name: "학적·근로",
      count: 10,
      pct: "26.3%",
      who: "학적·직업별",
      color: "#9A4D09",
      soft: "#FDF3E3",
      ink: "#753804",
      desc: "휴학생(1칸), 재학생(3칸), 직장인(4칸), 취업준비생(2칸)이 한 장에 같이 있어요. 해당 없는 칸에 0을 적다 반려되는 주원인이에요."
    },
    {
      id: "asset",
      name: "차량·사업",
      count: 6,
      pct: "15.8%",
      who: "차량·사업자만",
      color: "#5B3A7D",
      soft: "#F1EBF8",
      ink: "#452A62",
      desc: "본인 명의 차량이나 사업·프리랜서 소득이 있는 지원자만 쓰는 칸이에요. 대부분 청년에게는 비워 두는 칸이에요."
    },
    {
      id: "special",
      name: "가족·대리",
      count: 6,
      pct: "15.8%",
      who: "가족·대리인만",
      color: "#9E2A2B",
      soft: "#FCECEC",
      ink: "#7E1F20",
      desc: "배우자·부양자녀가 있거나 대리인이 대신 신청할 때만 써요. 1인 가구 본인 신청자에게는 여섯 칸 전부 필요 없어요."
    }
  ];

  var FIELDS = [
    { n: "01", id: "f01", label: "성명", cat: "all", when: ["always"], who: "모든 지원자", sample: "김서연" },
    { n: "02", id: "f02", label: "생년월일", cat: "all", when: ["always"], who: "모든 지원자", sample: "2003.05.14" },
    { n: "03", id: "f03", label: "휴대전화", cat: "all", when: ["always"], who: "모든 지원자", sample: "010-0000-0000 (예시)" },
    { n: "04", id: "f04", label: "현 거주지", cat: "all", when: ["always"], who: "모든 지원자", sample: "가람시 물빛구 솔길 18" },
    { n: "05", id: "f05", label: "본인 계좌", cat: "all", when: ["always"], who: "모든 지원자", sample: "가람은행 (예시 계좌)" },
    { n: "06", id: "f06", label: "신청인 서명", cat: "all", when: ["always"], who: "모든 지원자", sample: "김서연 (서명)" },
    { n: "07", id: "f07", label: "월세액(원)", cat: "housing", when: ["alone", "share"], who: "단독 월세·공동 임차", sample: "450,000원" },
    { n: "08", id: "f08", label: "임대차 기간", cat: "housing", when: ["alone", "share"], who: "단독 월세·공동 임차", sample: "2026.03 ~ 2027.02" },
    { n: "09", id: "f09", label: "공동임차인", cat: "housing", when: ["share"], who: "공동 임차만 작성", sample: "박지민" },
    { n: "10", id: "f10", label: "본인 부담 월세", cat: "housing", when: ["share"], who: "공동 임차만 작성", sample: "250,000원" },
    { n: "11", id: "f11", label: "공동임차 동의", cat: "housing", when: ["share"], who: "공동 임차만 작성", sample: "동의함 (체크)" },
    { n: "12", id: "f12", label: "가구주 성명", cat: "housing", when: ["parents"], who: "부모 동거만 작성", sample: "김철수" },
    { n: "13", id: "f13", label: "가구주와 관계", cat: "housing", when: ["parents"], who: "부모 동거만 작성", sample: "부" },
    { n: "14", id: "f14", label: "부모 월소득", cat: "housing", when: ["parents"], who: "부모 동거만 작성", sample: "4,200,000원" },
    { n: "15", id: "f15", label: "가구원 수", cat: "housing", when: ["parents"], who: "부모 동거만 작성", sample: "3명" },
    { n: "16", id: "f16", label: "분가 예정지", cat: "housing", when: ["parents"], who: "부모 동거만 작성", sample: "가람시 물빛구 은행로 42" },
    { n: "17", id: "f17", label: "복학 예정월", cat: "status", when: ["leave"], who: "휴학생만 작성", sample: "2027.03 복학 예정" },
    { n: "18", id: "f18", label: "재학 학교명", cat: "status", when: ["student"], who: "재학생만 작성", sample: "가람대학교" },
    { n: "19", id: "f19", label: "학과·학년", cat: "status", when: ["student"], who: "재학생만 작성", sample: "행정학과 3학년" },
    { n: "20", id: "f20", label: "장학금 여부", cat: "status", when: ["student"], who: "재학생만 작성", sample: "해당 없음" },
    { n: "21", id: "f21", label: "직장명", cat: "status", when: ["worker"], who: "직장인·알바만 작성", sample: "물빛인쇄소" },
    { n: "22", id: "f22", label: "고용 형태", cat: "status", when: ["worker"], who: "직장인·알바만 작성", sample: "단시간 근로" },
    { n: "23", id: "f23", label: "월 근로소득", cat: "status", when: ["worker"], who: "직장인·알바만 작성", sample: "1,680,000원" },
    { n: "24", id: "f24", label: "건강보험 유형", cat: "status", when: ["worker"], who: "직장인·알바만 작성", sample: "직장가입자" },
    { n: "25", id: "f25", label: "최종 졸업일", cat: "status", when: ["jobseek"], who: "취업준비생만 작성", sample: "2026.02.20" },
    { n: "26", id: "f26", label: "구직등록번호", cat: "status", when: ["jobseek"], who: "취업준비생만 작성", sample: "GR-2026-0412" },
    { n: "27", id: "f27", label: "차량번호", cat: "asset", when: ["hasCar"], who: "차량 보유자만 작성", sample: "00가 0000 (예시)" },
    { n: "28", id: "f28", label: "차량 기준가액", cat: "asset", when: ["hasCar"], who: "차량 보유자만 작성", sample: "9,800,000원" },
    { n: "29", id: "f29", label: "차량 연식", cat: "asset", when: ["hasCar"], who: "차량 보유자만 작성", sample: "2019년식" },
    { n: "30", id: "f30", label: "사업자번호", cat: "asset", when: ["hasBiz"], who: "사업·프리랜서만 작성", sample: "000-00-00000 (예시)" },
    { n: "31", id: "f31", label: "사업 업종명", cat: "asset", when: ["hasBiz"], who: "사업·프리랜서만 작성", sample: "디자인 프리랜서" },
    { n: "32", id: "f32", label: "전년 사업소득", cat: "asset", when: ["hasBiz"], who: "사업·프리랜서만 작성", sample: "14,200,000원" },
    { n: "33", id: "f33", label: "배우자 성명", cat: "special", when: ["hasFamily"], who: "배우자·자녀 해당 시", sample: "이하늘" },
    { n: "34", id: "f34", label: "배우자 월소득", cat: "special", when: ["hasFamily"], who: "배우자·자녀 해당 시", sample: "2,100,000원" },
    { n: "35", id: "f35", label: "부양자녀 수", cat: "special", when: ["hasFamily"], who: "배우자·자녀 해당 시", sample: "1명" },
    { n: "36", id: "f36", label: "대리인 성명", cat: "special", when: ["hasProxy"], who: "대리 신청 시만 작성", sample: "김민수" },
    { n: "37", id: "f37", label: "대리인 관계", cat: "special", when: ["hasProxy"], who: "대리 신청 시만 작성", sample: "형제" },
    { n: "38", id: "f38", label: "대리인 연락처", cat: "special", when: ["hasProxy"], who: "대리 신청 시만 작성", sample: "010-0000-0001 (예시)" }
  ];

  var PILOT = [
    {
      id: "G1", name: "부모 따로 · 휴학생", short: "휴학생(6)", n: 6, fields: 9,
      tBefore: [12, 13, 14, 14, 15, 16], tAfter: [2, 3, 3, 3, 3, 4],
      eBefore: [2, 3, 3, 3, 3, 4], eAfter: [0, 0, 0, 0, 0, 0],
      rejBefore: 4, rejAfter: 0,
      note: "휴학생 여섯 명은 38칸 중 29칸이 접혀 9칸만 썼어요. 평균 3.0분 만에 마쳤고 틀린 칸과 반려가 한 건도 없었어요."
    },
    {
      id: "G2", name: "단독 월세 · 직장인", short: "직장인(8)", n: 8, fields: 12,
      tBefore: [13, 14, 14, 15, 15, 16, 16, 17], tAfter: [3, 4, 4, 4, 4, 4, 4, 5],
      eBefore: [2, 2, 3, 3, 3, 3, 4, 4], eAfter: [0, 0, 0, 0, 0, 0, 1, 1],
      rejBefore: 4, rejAfter: 1,
      note: "단독 월세 직장인은 12칸만 남아 평균 15.0분에서 4.0분으로 줄었어요. 반려 4명 가운데 3명이 첫 제출에 통과했어요."
    },
    {
      id: "G3", name: "부모 동거 · 재학생", short: "재학생(6)", n: 6, fields: 14,
      tBefore: [17, 18, 19, 19, 20, 21], tAfter: [4, 5, 5, 5, 5, 6],
      eBefore: [3, 4, 4, 4, 4, 5], eAfter: [0, 0, 0, 0, 0, 1],
      rejBefore: 4, rejAfter: 0,
      note: "부모 소득과 학교 칸이 함께 필요한 재학생도 24칸이 접혀 14칸만 남았어요. 평균 시간이 19.0분에서 5.0분으로 줄었어요."
    },
    {
      id: "G4", name: "공동 임차 · 취업준비", short: "취업준비(6)", n: 6, fields: 13,
      tBefore: [15, 16, 17, 17, 18, 19], tAfter: [4, 4, 4, 5, 5, 5],
      eBefore: [2, 3, 3, 4, 4, 5], eAfter: [0, 0, 0, 0, 0, 1],
      rejBefore: 3, rejAfter: 0,
      note: "공동임차 동의 칸을 놓쳐 반려되던 취업준비생 여섯 명 모두 빠뜨린 칸 없이 평균 4.5분 만에 끝냈어요."
    },
    {
      id: "G5", name: "직장·차량·가족 복합", short: "복합조건(4)", n: 4, fields: 18,
      tBefore: [21, 22, 23, 24], tAfter: [6, 7, 7, 8],
      eBefore: [4, 4, 5, 5], eAfter: [0, 0, 1, 1],
      rejBefore: 3, rejAfter: 1,
      note: "조건이 가장 많이 겹친 네 명도 절반이 넘는 20칸이 접혔어요. 22.5분 걸리던 작성이 7.0분으로 줄었어요."
    }
  ];

  var REJECTIONS = [
    {
      id: "r1", label: "해당 없는 칸에 잘못 기입", count: 8, pct: "44.4%", core: true,
      quote: "“휴학생인데 직장 소득 칸을 비워 두면 탈락할까 봐 0원을 적었어요.”",
      who: "시범 참여자 · 부모 따로 거주 휴학생 (G1)"
    },
    {
      id: "r2", label: "내 필수 칸을 못 찾아 누락", count: 5, pct: "27.8%", core: true,
      quote: "“공동임차 동의 칸이 맨 아래 다른 칸 사이에 숨어 있는지 몰랐어요.”",
      who: "시범 참여자 · 공동 임차 취업준비생 (G4)"
    },
    {
      id: "r3", label: "금액·소득 단위 혼동", count: 3, pct: "16.7%", core: false,
      quote: "“월세는 원 단위인데 부모 소득을 만원 단위로 적어 버렸어요.”",
      who: "시범 참여자 · 부모 동거 재학생 (G3)"
    },
    {
      id: "r4", label: "계좌·서명 단순 실수", count: 2, pct: "11.1%", core: false,
      quote: "“서른여덟 칸을 다 훑느라 지쳐서 마지막 서명을 빠뜨렸어요.”",
      who: "시범 참여자 · 단독 월세 직장인 (G2)"
    }
  ];

  var IMPACT = {
    youth: {
      tab: "청년 시간",
      big: "연 500시간 절감",
      formula: "연간 신청 2,400명 × 1인당 12.5분 단축 = 30,000분",
      desc: "지원자 한 사람이 17.0분 걸리던 서류를 4.5분 만에 끝내요. 청년들이 서류 앞에서 허비하는 시간을 해마다 500시간 돌려줘요."
    },
    admin: {
      tab: "행정 시간",
      big: "연 213시간 절감",
      formula: "반려 1,280건 감소 × 건당 보완 처리 10분 = 12,800분",
      desc: "공무원 한 분의 약 27일 치 보완 확인 업무를 덜어 줘요. 절약한 시간으로 실제 상담이 필요한 청년을 도울 수 있어요."
    },
    reject: {
      tab: "반려 감소",
      big: "연 1,280건 감소",
      formula: "기존 반려 1,440건(60.0%) → 개선 160건(6.7%)",
      desc: "서류 보완 안내 전화와 재방문이 열 건 중 아홉 건 사라져요. 잘못 채운 칸 때문에 지원을 포기하는 일도 막아요."
    }
  };

  function sum(arr) {
    var s = 0, i;
    for (i = 0; i < arr.length; i++) { s += arr[i]; }
    return s;
  }

  function pilotStats(grpId) {
    var list = grpId === "ALL" ? PILOT : PILOT.filter(function (g) { return g.id === grpId; });
    var n = 0, tb = 0, ta = 0, eb = 0, ea = 0, rb = 0, ra = 0, fsum = 0, i;
    for (i = 0; i < list.length; i++) {
      var g = list[i];
      n += g.n;
      tb += sum(g.tBefore);
      ta += sum(g.tAfter);
      eb += sum(g.eBefore);
      ea += sum(g.eAfter);
      rb += g.rejBefore;
      ra += g.rejAfter;
      fsum += g.n * g.fields;
    }
    var avgTb = tb / n, avgTa = ta / n;
    var avgEb = eb / n, avgEa = ea / n;
    var pctRb = (rb / n) * 100, pctRa = (ra / n) * 100;
    return {
      n: n,
      fieldsAvg: (fsum / n).toFixed(1),
      tBefore: avgTb.toFixed(1),
      tAfter: avgTa.toFixed(1),
      tDrop: (((avgTb - avgTa) / avgTb) * 100).toFixed(1),
      errBefore: avgEb.toFixed(1),
      errAfter: avgEa.toFixed(1),
      errDrop: (((avgEb - avgEa) / avgEb) * 100).toFixed(1),
      rejBefore: rb,
      rejAfter: ra,
      rejBeforePct: pctRb.toFixed(1),
      rejAfterPct: pctRa.toFixed(1),
      rejDrop: rb > 0 ? (((rb - ra) / rb) * 100).toFixed(1) : "0.0",
      note: grpId === "ALL"
        ? "청년 30명 전체 평균 남는 칸은 12.8칸(66.3% 감소)이에요. 다섯 유형 모두에서 시간과 오기가 크게 줄었어요."
        : list[0].note
    };
  }

  function isFiltered(st) {
    return Boolean(st.housing || st.status || st.hasCar || st.hasBiz || st.hasFamily || st.hasProxy);
  }

  function activeFields(st) {
    if (!isFiltered(st)) { return FIELDS.slice(); }
    return FIELDS.filter(function (f) {
      if (f.cat === "all") { return true; }
      if (f.cat === "housing") { return !st.housing || f.when.indexOf(st.housing) >= 0; }
      if (f.cat === "status") { return !st.status || f.when.indexOf(st.status) >= 0; }
      if (f.cat === "asset") {
        return (f.when[0] === "hasCar" && st.hasCar) || (f.when[0] === "hasBiz" && st.hasBiz);
      }
      if (f.cat === "special") {
        return (f.when[0] === "hasFamily" && st.hasFamily) || (f.when[0] === "hasProxy" && st.hasProxy);
      }
      return false;
    });
  }

  function logoSvg(size) {
    var s = size || 24;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="none" stroke="#FFFFFF" stroke-width="2"/>' +
      '<path d="M5 9.5 C8 7.5, 11 11.5, 14 9.5 C16 8.2, 17.5 8.5, 19 9.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M5 14.5 C8 12.5, 11 16.5, 14 14.5 C16 13.2, 17.5 13.5, 19 14.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  function noOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) { return false; }
    var body = document.querySelector(".tpl-body");
    if (body && (body.scrollWidth > body.clientWidth + 1 || body.scrollHeight > body.clientHeight + 1)) {
      return false;
    }
    return true;
  }

  function countSmallText() {
    var root = document.querySelector(".slide-shell");
    if (!root) { return -1; }
    var els = root.querySelectorAll("*");
    var bad = 0, i;
    for (i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(".tpl-header, .tpl-footer, .field-num, .chart-axis")) { continue; }
      var hasText = false, j;
      for (j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function countOverlaps(sel) {
    var nodes = document.querySelectorAll(sel);
    var rects = [], i, j, ov = 0;
    for (i = 0; i < nodes.length; i++) {
      var cs = window.getComputedStyle(nodes[i]);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = nodes[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      if (rects[i].right > 1280.5 || rects[i].bottom > 720.5) { ov++; }
      for (j = i + 1; j < rects.length; j++) {
        var a = rects[i], b = rects[j];
        if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
          ov++;
        }
      }
    }
    return ov;
  }

  return {
    DATA: { cats: CATS, fields: FIELDS, pilot: PILOT, rejections: REJECTIONS, impact: IMPACT },
    pilotStats: pilotStats,
    isFiltered: isFiltered,
    activeFields: activeFields,
    logoSvg: logoSvg,
    noOverflow: noOverflow,
    countSmallText: countSmallText,
    countOverlaps: countOverlaps
  };
})();
