(function () {
  var NS = "d083.";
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

  var DATA = {
    slides: [
      { n: 1, label: "1 규칙" },
      { n: 2, label: "2 내원" },
      { n: 3, label: "3 주문판" },
      { n: 4, label: "4 투표" },
      { n: 5, label: "5 공개" },
      { n: 6, label: "6 비교" },
      { n: 7, label: "7 원인" },
      { n: 8, label: "8 요약" }
    ],
    ACTUAL_PRE: ["T01", "T02", "T07", "T03", "T04", "T05", "T08", "T09", "T10", "T11"],
    ACTUAL_ALL: ["T01", "T02", "T07", "T03", "T04", "T05", "T08", "T09", "T10", "T11", "T12"],
    preTemp: [
      { d: 1, date: "10/31", t: 38.2, tag: "시작", note: "오한·두통·근육통과 함께 발열이 시작되었습니다." },
      { d: 2, date: "11/01", t: 38.6, tag: "", note: "해열제 복용 시 일시적으로 내렸다가 다시 올랐습니다." },
      { d: 3, date: "11/02", t: 38.8, tag: "항생제", note: "동네 의원에서 경구 아목시실린(베타락탐) 5일 처방을 받았습니다." },
      { d: 4, date: "11/03", t: 38.5, tag: "", note: "가벼운 마른기침이 동반되었고 발열이 계속되었습니다." },
      { d: 5, date: "11/04", t: 38.9, tag: "", note: "항생제 복용 3일째에도 열이 떨어지지 않았습니다." },
      { d: 6, date: "11/05", t: 39.0, tag: "발진", note: "몸통(가슴·배)에 가렵지 않은 붉은 반구진 발진이 나타났습니다." },
      { d: 7, date: "11/06", t: 39.2, tag: "최고", note: "발진이 팔다리로 번지며 최고 체온 39.2℃를 기록했습니다." },
      { d: 8, date: "11/07", t: 38.8, tag: "", note: "경구 아목시실린 5일 복용을 마쳤으나 호전이 없었습니다." },
      { d: 9, date: "11/08", t: 39.1, tag: "", note: "식욕 저하와 전신 쇠약이 심해졌습니다." },
      { d: 10, date: "11/09", t: 39.1, tag: "입원", note: "본원 응급실을 거쳐 내과 병동에 입원했습니다(HD #1)." }
    ],
    hospTemp: [
      { hd: 1, date: "11/09", t: 39.1, phase: 1, short: "혈액·X선", ev: "입원 당일 일반혈액·도말·요검사·흉부 X선 시행(T01·T02·T07)" },
      { hd: 2, date: "11/10", t: 39.0, phase: 1, short: "PCR·배양", ev: "호흡기 PCR·혈액 배양 의뢰(T03·T04), 경험적 베타락탐 유지" },
      { hd: 3, date: "11/11", t: 39.2, phase: 1, short: "바이러스", ev: "간염·EBV·CMV 혈청 검사(T05), 호흡기 PCR 음성 회신" },
      { hd: 4, date: "11/12", t: 38.9, phase: 1, short: "흉복부CT", ev: "흉부·복부 조영증강 CT(T08) 시행, 혈액 배양 중간 음성" },
      { hd: 5, date: "11/13", t: 39.1, phase: 1, short: "자가면역", ev: "자가면역 항체 패널(T10) 의뢰, 바이러스 혈청 음성 회신" },
      { hd: 6, date: "11/14", t: 38.8, phase: 1, short: "초음파·생검", ev: "경흉부 심장초음파(T09)·피부 발진 조직생검(T11) 시행" },
      { hd: 7, date: "11/15", t: 39.0, phase: 1, short: "패널음성", ev: "자가면역 패널 전원 음성 회신, 39℃ 안팎 고열 지속" },
      { hd: 8, date: "11/16", t: 38.9, phase: 1, short: "비특이", ev: "피부 생검 예비 판독 비특이 침윤, 입원 8일째 원인 미상" },
      { hd: 9, date: "11/17", t: 39.0, phase: 2, short: "가피발견", ev: "오전 재진찰(T12): 우측 액와부 8mm 가피 확인 → 정오 독시사이클린 시작" },
      { hd: 10, date: "11/18", t: 37.6, phase: 3, short: "24h 하강", ev: "독시사이클린 투여 24시간 만에 체온 1.4℃ 급강하, 오한 소실" },
      { hd: 11, date: "11/19", t: 36.7, phase: 3, short: "48h 해열", ev: "투여 48시간 내 완전 해열(36.7℃), 몸통 발진 옅어짐" },
      { hd: 12, date: "11/20", t: 36.6, phase: 3, short: "퇴원계획", ev: "정상 체온 유지·간수치 호전으로 퇴원 계획(사후 IFA 양성 확인)" }
    ],
    TESTS: [
      {
        id: "T01", col: 0, cat: "혈액·생화학", short: "일반혈액·간수치", full: "일반혈액·생화학·CRP",
        cost: 60000, days: 0,
        rows: [
          ["WBC / 혈소판", "6,200/μL (정상) · 108,000/μL (감소)", true],
          ["AST / ALT", "112 U/L · 134 U/L (경도 상승)", true],
          ["CRP", "8.4 mg/dL (상승)", true]
        ],
        interp: "백혈구 증가 없이 혈소판 감소·간수치 상승이 동반되어 비정형·리케차·바이러스 감염을 시사합니다.",
        w: { D1: -6, D2: 4, D3: 2, D4: -4, D5: 6, D6: 14, D7: 0, D8: -4 }
      },
      {
        id: "T02", col: 0, cat: "혈액·요검사", short: "혈액도말·요검사", full: "말초혈액 도말·요검사",
        cost: 40000, days: 0,
        rows: [
          ["말초혈액 도말", "비정형 림프구 소수, 아세포·분열적혈구 없음", false],
          ["요검사 (UA)", "백혈구·세균·아질산염 모두 음성", false]
        ],
        interp: "요로감염과 급성 혈액종양·미세혈관병증 가능성이 크게 낮아집니다.",
        w: { D1: -2, D2: 2, D3: 0, D4: 0, D5: 0, D6: 4, D7: -14, D8: -22 }
      },
      {
        id: "T03", col: 0, cat: "미생물", short: "호흡기 PCR", full: "호흡기 바이러스 PCR 패널",
        cost: 120000, days: 1,
        rows: [
          ["호흡기 바이러스", "인플루엔자·코로나19·아데노·RSV 전원 음성", false]
        ],
        interp: "가벼운 마른기침이 있었으나 주요 호흡기 바이러스 감염은 배제 방향입니다.",
        w: { D1: 0, D2: -16, D3: 2, D4: -8, D5: 2, D6: 4, D7: 0, D8: 0 }
      },
      {
        id: "T04", col: 0, cat: "미생물", short: "혈액 배양 2쌍", full: "혈액 배양 (호기·혐기 2쌍)",
        cost: 110000, days: 2,
        rows: [
          ["48시간 중간 보고", "세균·진균 성장 없음 (음성)", false],
          ["5일 최종 보고", "호기·혐기 2쌍 모두 균 미검출", false]
        ],
        interp: "1순위였던 세균성 균혈증 가능성이 급락하여 비배양성 원인을 재검토해야 합니다.",
        w: { D1: -26, D2: 4, D3: 4, D4: -6, D5: 6, D6: 8, D7: 4, D8: -8 }
      },
      {
        id: "T05", col: 0, cat: "미생물", short: "간염·EBV 혈청", full: "간염·EBV·CMV·HIV 혈청",
        cost: 150000, days: 1,
        rows: [
          ["간염·HIV", "HBsAg · Anti-HCV · HIV 항원항체 음성", false],
          ["EBV · CMV", "EBV VCA IgM 음성 · CMV IgM 음성", false]
        ],
        interp: "주요 전신 바이러스성 발열·발진 원인 대부분이 음성으로 확인됩니다.",
        w: { D1: 0, D2: -24, D3: 4, D4: 0, D5: 4, D6: 6, D7: 0, D8: 0 }
      },
      {
        id: "T06", col: 0, cat: "특수 미생물", short: "쯔쯔가무시 IFA", full: "O. tsutsugamushi 항체 (IFA)",
        cost: 90000, days: 2,
        rows: [
          ["간접면역형광(IFA)", "O. tsutsugamushi IgM/IgG 양성 (역가 상승)", true],
          ["회신 소요", "외부 수탁 의뢰로 결과 확인까지 2일 소요", false]
        ],
        interp: "쯔쯔가무시병이 1위로 올라서지만 의심 뒤 의뢰해도 2일과 9만 원이 소요됩니다.",
        w: { D1: -14, D2: -14, D3: -14, D4: -14, D5: -14, D6: 44, D7: -14, D8: -10 }
      },
      {
        id: "T07", col: 1, cat: "영상", short: "흉부 X선", full: "흉부 X선 촬영 (Chest PA)",
        cost: 40000, days: 0,
        rows: [
          ["폐야·흉막", "양측 폐야 활동성 폐렴 침윤·흉수 없음", false],
          ["심장·종격동", "심비대 없음, 종격동 윤곽 정상", false]
        ],
        interp: "흉부 폐렴이나 흉수 같은 국소 호흡기 병변은 관찰되지 않습니다.",
        w: { D1: -2, D2: 0, D3: 0, D4: -18, D5: 2, D6: 2, D7: -4, D8: 0 }
      },
      {
        id: "T08", col: 1, cat: "영상", short: "흉부·복부 CT", full: "흉부·복부 조영증강 CT",
        cost: 540000, days: 1,
        rows: [
          ["폐·복강 장기", "폐렴·복강 내 농양·고형 종괴 없음", false],
          ["부수 소견", "경미한 비장비대 및 반응성 림프절 비대", true]
        ],
        interp: "고비용 영상에서도 농양·종괴는 없으며 전신 반응성 감염 소견만 남습니다.",
        w: { D1: -6, D2: 2, D3: 2, D4: -22, D5: 4, D6: 6, D7: -10, D8: -10 }
      },
      {
        id: "T09", col: 1, cat: "영상", short: "심장초음파", full: "경흉부 심장초음파 (TTE)",
        cost: 280000, days: 1,
        rows: [
          ["판막 소견", "우종(vegetation) 및 판막 역류 이상 없음", false],
          ["심실 기능", "좌심실 구혈률 64% 정상, 심낭삼출 없음", false]
        ],
        interp: "감염성 심내막염을 시사하는 판막 병변이 없어 배제 쪽으로 기웁니다.",
        w: { D1: -22, D2: 0, D3: 0, D4: 0, D5: 4, D6: 4, D7: 2, D8: 0 }
      },
      {
        id: "T10", col: 1, cat: "정밀·면역", short: "자가면역 패널", full: "자가면역 항체 패널 (ANA/ANCA/RF)",
        cost: 220000, days: 1,
        rows: [
          ["자가항체", "ANA 음성 · ANCA 음성 · RF 음성", false],
          ["보체 (C3/C4)", "정상 범위 유지", false]
        ],
        interp: "결체조직질환·혈관염 등 주요 자가면역 질환을 뒷받침하는 지표가 없습니다.",
        w: { D1: 0, D2: 0, D3: 4, D4: 0, D5: -28, D6: 4, D7: 2, D8: 0 }
      },
      {
        id: "T11", col: 1, cat: "정밀·병리", short: "피부 조직생검", full: "피부 발진 조직생검",
        cost: 580000, days: 2,
        rows: [
          ["병리 판독", "진피 혈관주위 비특이적 림프구 침윤", false],
          ["감별 소견", "약물발진·혈관염·피부림프종 특이 소견 없음", false]
        ],
        interp: "침습적·고비용 검사이나 약물발진이나 혈관염을 확정할 소견이 나오지 않았습니다.",
        w: { D1: 0, D2: 0, D3: -22, D4: 0, D5: -8, D6: 4, D7: -10, D8: 0 }
      },
      {
        id: "T12", col: 1, cat: "신체 진찰", short: "신체 진찰 다시", full: "신체 진찰 다시 하기 (전신 피부·주름)",
        cost: 0, days: 0,
        rows: [
          ["우측 액와부", "후방 주름에서 지름 8mm 무통성 검은 가피(eschar) 발견", true],
          ["추가 문진", "증상 10일 전 주말 시골 밭일(고구마 수확)·풀밭 휴식 확인", true]
        ],
        interp: "0원·즉시 단서! 전형적 가피와 가을 야외 노출 확인으로 쯔쯔가무시병 임상 확진입니다.",
        w: {}
      }
    ],
    DIAGNOSES: [
      { id: "D1", short: "균혈증·심내막염", base: 72 },
      { id: "D2", short: "바이러스 발열·발진", base: 66 },
      { id: "D3", short: "약물 발진 (약열)", base: 62 },
      { id: "D4", short: "폐렴·복강 감염", base: 58 },
      { id: "D5", short: "자가면역·스틸병", base: 52 },
      { id: "D6", short: "쯔쯔가무시병", base: 48 },
      { id: "D7", short: "혈액 종양 (림프종)", base: 44 },
      { id: "D8", short: "요로감염·신우신염", base: 38 }
    ]
  };

  window.D83 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel
  };
})();

(function () {
  var D = window.D83;
  var DATA = D.DATA;

  function getTest(id) {
    for (var i = 0; i < DATA.TESTS.length; i++) {
      if (DATA.TESTS[i].id === id) { return DATA.TESTS[i]; }
    }
    return null;
  }

  function getDx(id) {
    for (var i = 0; i < DATA.DIAGNOSES.length; i++) {
      if (DATA.DIAGNOSES[i].id === id) { return DATA.DIAGNOSES[i]; }
    }
    return null;
  }

  function calcTotals(ordered) {
    var cost = 0, days = 0, seen = {};
    for (var i = 0; i < ordered.length; i++) {
      var id = ordered[i];
      if (seen[id]) { continue; }
      seen[id] = true;
      var t = getTest(id);
      if (t) {
        cost += t.cost;
        days += t.days;
      }
    }
    return { cost: cost, days: days, count: Object.keys(seen).length };
  }

  function computeDdx(ordered) {
    var hasT12 = ordered.indexOf("T12") >= 0;
    if (hasT12) {
      var resC = [];
      for (var i = 0; i < DATA.DIAGNOSES.length; i++) {
        var d = DATA.DIAGNOSES[i];
        if (d.id === "D6") {
          resC.push({ id: d.id, short: d.short, score: 99, rank: 1, status: "확진", excluded: false });
        } else {
          resC.push({ id: d.id, short: d.short, score: 0, rank: 9, status: "배제", excluded: true });
        }
      }
      resC.sort(function (a, b) { return a.rank - b.rank; });
      return { collapsed: true, list: resC, activeCount: 1, top: resC[0] };
    }
    var list = [];
    for (var j = 0; j < DATA.DIAGNOSES.length; j++) {
      var dx = DATA.DIAGNOSES[j];
      var sc = dx.base;
      for (var k = 0; k < ordered.length; k++) {
        var t = getTest(ordered[k]);
        if (t && t.w && typeof t.w[dx.id] === "number") {
          sc += t.w[dx.id];
        }
      }
      if (sc < 5) { sc = 5; }
      if (sc > 94) { sc = 94; }
      var st = sc >= 70 ? "유력" : (sc >= 45 ? "가능" : (sc >= 25 ? "낮음" : "배제 근접"));
      list.push({ id: dx.id, short: dx.short, score: sc, rank: 0, status: st, excluded: false });
    }
    list.sort(function (a, b) {
      if (b.score !== a.score) { return b.score - a.score; }
      return a.id < b.id ? -1 : 1;
    });
    for (var r = 0; r < list.length; r++) {
      list[r].rank = r + 1;
    }
    return { collapsed: false, list: list, activeCount: list.length, top: list[0] };
  }

  function fmtWon(n) {
    if (!n) { return "0원"; }
    if (n % 10000 === 0) { return (n / 10000).toLocaleString("ko-KR") + "만 원"; }
    return n.toLocaleString("ko-KR") + "원";
  }

  function fmtDays(d) {
    return d === 0 ? "0일" : d + "일";
  }

  function renderChrome(slideNum) {
    var top = document.getElementById("emr-top");
    if (!top) { return; }
    var tabsHtml = "";
    for (var i = 0; i < DATA.slides.length; i++) {
      var sl = DATA.slides[i];
      var cls = "emr-tab micro" + (sl.n === slideNum ? " is-now" : "");
      tabsHtml += '<button type="button" class="' + cls + '" data-goto="' + sl.n + '">' + sl.label + '</button>';
    }
    top.innerHTML =
      '<div class="emr-id">' +
        '<span class="emr-hosp micro">청솔수련병원 내과 증례 집담회</span>' +
        '<span class="emr-sep" aria-hidden="true"></span>' +
        '<span class="emr-pt micro">등록번호 2026-08341 · 박○○ (남/52세) · 2026.11.09 입원</span>' +
      '</div>' +
      '<nav class="emr-tabs" aria-label="차트 이동">' + tabsHtml + '</nav>';
  }

  function tap(sel) {
    var safeSel = String(sel).replace(/=([0-9]+)\]/g, '="$1"]');
    var el = document.querySelector(safeSel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function checkMinFont() {
    var root = document.querySelector(".emr-shell") || document.body;
    var nodes = root.querySelectorAll("*");
    var bad = 0;
    var skipTags = { SCRIPT: 1, STYLE: 1, SVG: 1, PATH: 1, CIRCLE: 1, RECT: 1, LINE: 1, POLYLINE: 1, POLYGON: 1, G: 1, DEFS: 1, CLIPPATH: 1, BR: 1, HR: 1 };
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (skipTags[el.tagName]) { continue; }
      if (el.closest && el.closest(".micro")) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(st.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(selA, selB) {
    var a = document.querySelectorAll(selA);
    var b = document.querySelectorAll(selB);
    var hits = 0;
    for (var i = 0; i < a.length; i++) {
      var ra = a[i].getBoundingClientRect();
      if (ra.width === 0 || ra.height === 0) { continue; }
      for (var j = 0; j < b.length; j++) {
        if (a[i] === b[j]) { continue; }
        var rb = b[j].getBoundingClientRect();
        if (rb.width === 0 || rb.height === 0) { continue; }
        if (ra.left < rb.right - 1 && ra.right > rb.left + 1 && ra.top < rb.bottom - 1 && ra.bottom > rb.top + 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  D.getTest = getTest;
  D.getDx = getDx;
  D.calcTotals = calcTotals;
  D.computeDdx = computeDdx;
  D.fmtWon = fmtWon;
  D.fmtDays = fmtDays;
  D.renderChrome = renderChrome;
  D.tap = tap;
  D.checkOverflow = checkOverflow;
  D.checkMinFont = checkMinFont;
  D.checkOverlap = checkOverlap;

  if (window.PH && typeof PH.ring === "function") {
    PH.ring();
  }
})();
