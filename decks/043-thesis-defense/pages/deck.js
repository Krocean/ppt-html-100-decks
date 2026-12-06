/* Deck 043 shared data, state sync, addShapes builder, and audit helpers */
(function () {
  var NS = "d043.";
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

  var REVIEWERS = {
    chair:    { id: "chair",    role: "위원장",   short: "위원장", name: "박정호 교수", field: "측정평가", color: "#B91C1C", bg: "#FDF2F2" },
    advisor:  { id: "advisor",  role: "지도교수", short: "지도",   name: "서혜진 교수", field: "교수설계", color: "#1D4ED8", bg: "#EFF6FF" },
    external: { id: "external", role: "외부 위원", short: "외부",  name: "최윤석 교수", field: "학습분석", color: "#854D0E", bg: "#FEFCE8" }
  };
  var REV_ORDER = ["chair", "advisor", "external"];

  var SPOTS = {
    "s02-1": { slide: 2, label: "결론 1. 2.0배속 주효과(-7.80점)" },
    "s02-2": { slide: 2, label: "결론 2. 과목 유형 조절(-11.2 vs -4.4점)" },
    "s02-3": { slide: 2, label: "결론 3. 다시 보기 매개(39.7%)" },
    "s03-1": { slide: 3, label: "그림 1. 186명 배속 구간 분포" },
    "s03-2": { slide: 3, label: "문제 1. 현장 관행과 정책 공백" },
    "s03-3": { slide: 3, label: "문제 2. 시간 절약 대 인지 과부하" },
    "s04-1": { slide: 4, label: "선행 흐름 01. 인지부하와 처리 속도" },
    "s04-2": { slide: 4, label: "선행 흐름 02. 자기조절 학습과 전략" },
    "s04-3": { slide: 4, label: "선행 흐름 03. 과목 특성과 매체 효과" },
    "s04-4": { slide: 4, label: "연구의 빈틈 요약" },
    "s05-1": { slide: 5, label: "RQ1·H1. 배속 시청 주효과 가설" },
    "s05-2": { slide: 5, label: "RQ2·H2. 과목 유형 조절 가설" },
    "s05-3": { slide: 5, label: "RQ3·H3. 다시 보기 매개 가설" },
    "s05-4": { slide: 5, label: "그림 2. 연구 모형 경로도" },
    "s06-1": { slide: 6, label: "표본 개요(186명·6강좌·12주)" },
    "s06-2": { slide: 6, label: "표 1. 주요 변수 정의 및 기술통계" },
    "s07-1": { slide: 7, label: "분석 회귀식 및 중심화 기준" },
    "s07-2": { slide: 7, label: "1단계. 주효과 및 구간 비교" },
    "s07-3": { slide: 7, label: "2단계. 과목 유형 조절 검증" },
    "s07-4": { slide: 7, label: "3단계. 부트스트랩 매개·강건성" },
    "s08-1": { slide: 8, label: "그림 3. 배속 구간별 성취도 차트" },
    "s08-2": { slide: 8, label: "표 2. 배속 구간별 성취도 비교" },
    "s08-3": { slide: 8, label: "결과 1 핵심 해석" },
    "s09-1": { slide: 9, label: "그림 4. 과목 유형×배속 상호작용" },
    "s09-2": { slide: 9, label: "표 3. 과목 유형별 조정 평균·기울기" },
    "s09-3": { slide: 9, label: "상호작용항 통계 검증" },
    "s10-1": { slide: 10, label: "그림 5. 다시 보기 매개 경로도" },
    "s10-2": { slide: 10, label: "표 4. 총·직접·간접효과 분해" },
    "s10-3": { slide: 10, label: "매개 경로 핵심 해석" },
    "s11-1": { slide: 11, label: "표 5. 민감도·강건성 점검 4종" },
    "s11-2": { slide: 11, label: "점검별 세부 해석" },
    "s12-1": { slide: 12, label: "논의 01. 1.5배속 임계 구간" },
    "s12-2": { slide: 12, label: "논의 02. 수동적 흘려 듣기 경로" },
    "s12-3": { slide: 12, label: "논의 03. 적응형 교수설계 함의" },
    "s12-4": { slide: 12, label: "대안 설명 1. 선택 편향 반증" },
    "s12-5": { slide: 12, label: "대안 설명 2. 절약 시간 복습 반증" },
    "s13-1": { slide: 13, label: "한계 01. 관찰 자료의 인과 한계" },
    "s13-2": { slide: 13, label: "한계 02. 오프라인 학습 미포착" },
    "s13-3": { slide: 13, label: "한계 03. 배속의 학기 평균화" },
    "s13-4": { slide: 13, label: "한계 04. 단일 대학 6개 강좌 표본" },
    "s14-1": { slide: 14, label: "학술적 기여" },
    "s14-2": { slide: 14, label: "교육 현장 시사점" },
    "s14-3": { slide: 14, label: "후속 연구 3단계 로드맵" },
    "s15-S1": { slide: 15, label: "보충 표 S1. 표본 정제 및 제외 기준" },
    "s15-S2": { slide: 15, label: "보충 표 S2. 배속별 사전 동질성" },
    "s15-S3": { slide: 15, label: "보충 표 S3. 위계적 회귀 전체 계수" },
    "s15-S4": { slide: 15, label: "보충 표 S4. Bonferroni 사후 비교" },
    "s15-S5": { slide: 15, label: "보충 표 S5. 6개 강좌별 기울기" },
    "s15-S6": { slide: 15, label: "보충 표 S6. 조건부 매개효과" }
  };

  var SPEEDS = [
    { key: "1.0x",  range: "0.95–1.12", n: 28, pct: 15.1, avgSpeed: 1.02, cN: 14, cRaw: 82.6, cAdj: 82.3, nN: 14, nRaw: 82.2, nAdj: 81.9, raw: 82.4, adj: 82.1, ci: 2.1, diff: "기준",  p: "—",     replay: 3.62 },
    { key: "1.25x", range: "1.13–1.37", n: 30, pct: 16.1, avgSpeed: 1.26, cN: 15, cRaw: 81.8, cAdj: 81.5, nN: 15, nRaw: 81.8, nAdj: 81.5, raw: 81.8, adj: 81.5, ci: 2.0, diff: "-0.60", p: ".612",  replay: 3.40 },
    { key: "1.5x",  range: "1.38–1.74", n: 74, pct: 39.8, avgSpeed: 1.56, cN: 37, cRaw: 78.4, cAdj: 78.6, nN: 37, nRaw: 80.8, nAdj: 81.0, raw: 79.6, adj: 79.8, ci: 1.3, diff: "-2.30", p: ".038",  replay: 2.70 },
    { key: "2.0x",  range: "1.75–2.25", n: 54, pct: 29.0, avgSpeed: 1.94, cN: 27, cRaw: 70.2, cAdj: 71.1, nN: 27, nRaw: 76.6, nAdj: 77.5, raw: 73.4, adj: 74.3, ci: 1.5, diff: "-7.80", p: "<.001", replay: 2.38 }
  ];

  var ROBUSTNESS = [
    { id: 0, name: "기준 모형 (본 분석)",         n: 186, beta: -3.90, lo: -5.32, hi: -2.48, p: "<.001", note: "사전 성취·완료율·학습시간 통제 OLS 주효과(R²=.384). 모든 후속 점검의 기준선입니다." },
    { id: 1, name: "점검 1. 극단치 6명 제외",      n: 180, beta: -3.72, lo: -5.10, hi: -2.34, p: "<.001", note: "기말 점수·배속 상하위 1.5%(6명)를 빼도 기울기 변화는 0.18점에 그쳤습니다." },
    { id: 2, name: "점검 2. 완료율 80% 미만 제외", n: 164, beta: -3.58, lo: -5.06, hi: -2.10, p: "<.001", note: "강의를 끝까지 듣지 않은 22명을 제외해도 2배속 부적 관련은 뚜렷하게 남았습니다." },
    { id: 3, name: "점검 3. 6개 강좌 고정효과",    n: 186, beta: -3.81, lo: -5.27, hi: -2.35, p: "<.001", note: "교수자·시험 난이도 차이를 강좌 더미 5개로 흡수해도 추정치는 -3.81점으로 안정적입니다." },
    { id: 4, name: "점검 4. 성향점수 가중(IPW)",   n: 186, beta: -3.44, lo: -5.04, hi: -1.84, p: "<.001", note: "고배속 선택 확률을 사전 성취·학습시간으로 역가중 보정해도 95% CI가 0 미만입니다." }
  ];

  var QUESTIONS = [
    { id: "Q01", group: "표본·측정", short: "214명→186명 제외 기준은?", full: "Q01. 전체 수강생 214명 중 186명만 최종 분석에 남긴 제외 기준은 무엇인가?", sup: "S1", hiRow: 0 },
    { id: "Q02", group: "표본·측정", short: "학년·전공 분포 치우침은?", full: "Q02. 학년 분포가 특정 배속 구간에 치우치지 않았는가?", sup: "S1", hiRow: 4 },
    { id: "Q03", group: "표본·측정", short: "저성취자 선택 편향 우려는?", full: "Q03. 원래 성적이 낮은 학생이 2배속을 택한 선택 편향은 없는가?", sup: "S2", hiRow: 0 },
    { id: "Q04", group: "표본·측정", short: "절약 시간의 학습시간 차이는?", full: "Q04. 2배속 집단이 아낀 시간을 다른 공부에 덜 쓴 것은 아닌가?", sup: "S2", hiRow: 1 },
    { id: "Q05", group: "모형·내생성", short: "통제변수 계수와 VIF 값은?", full: "Q05. 통제변수(사전 성취·완료율·학습시간) 개별 계수와 VIF는 얼마인가?", sup: "S3", hiRow: 0 },
    { id: "Q06", group: "모형·내생성", short: "연속 대 더미 설명력 차이는?", full: "Q06. 위계적 모형 M1→M2→M3에서 설명력(R²) 증가는 어떠한가?", sup: "S3", hiRow: 4 },
    { id: "Q07", group: "모형·내생성", short: "1.0x와 1.25x 차이 검증은?", full: "Q07. 1.0배속과 1.25배속 사이에는 다중비교 보정 후에도 차이가 없는가?", sup: "S4", hiRow: 0 },
    { id: "Q08", group: "모형·내생성", short: "1.5x→2.0x 급락 근거는?", full: "Q08. 1.5배속에서 2.0배속으로 갈 때 낙폭이 급격해지는 통계 근거는?", sup: "S4", hiRow: 4 },
    { id: "Q09", group: "해석·일반화", short: "특정 1개 강좌 편중 여부는?", full: "Q09. 6개 강좌 중 특정 1개 강좌가 상호작용 효과를 끌어간 것은 아닌가?", sup: "S5", hiRow: 1 },
    { id: "Q10", group: "해석·일반화", short: "6개 강좌별 개별 기울기는?", full: "Q10. 6개 강좌(각 31명)의 개별 +0.5배속 기울기는 일관적인가?", sup: "S5", hiRow: 3 },
    { id: "Q11", group: "해석·일반화", short: "과목별 매개효과 크기 차이는?", full: "Q11. 다시 보기 횟수의 매개효과도 과목 유형에 따라 크기가 다른가?", sup: "S6", hiRow: 0 },
    { id: "Q12", group: "해석·일반화", short: "일시 정지로 대체한 결과는?", full: "Q12. 되감기 횟수 대신 일시 정지 횟수를 넣어도 같은 경로가 나오는가?", sup: "S6", hiRow: 2 }
  ];

  var SUP_TABLES = {
    S1: {
      id: "S1", spot: "s15-S1", title: "보충 표 S1. 표본 정제 및 학년 균형", mainSlide: 6, mainLabel: "6장(자료)",
      cols: ["단계 / 구분", "인원", "비율", "비고"],
      rows: [
        ["원표본 (6개 정규 강좌)", "214명", "100.0%", "2026년 1학기 전체 등록"],
        ["수강 철회 제외", "-11명", "-5.1%", "중간 철회자"],
        ["기말시험 미응시 제외", "-9명", "-4.2%", "종속변수 결측"],
        ["LMS 로그 누락 제외", "-8명", "-3.7%", "재생 기록 3주 미만"],
        ["최종 표본 (1·2학년 98 / 3·4학년 88)", "186명", "86.9%", "구간별 학년 χ² p=.641"]
      ]
    },
    S2: {
      id: "S2", spot: "s15-S2", title: "보충 표 S2. 배속 구간별 사전 동질성", mainSlide: 6, mainLabel: "6장(자료)",
      cols: ["변수", "1.0x", "1.25x", "1.5x", "2.0x", "F (p)"],
      rows: [
        ["사전 성취도(점)", "79.8", "79.5", "79.1", "78.8", "0.24 (.868)"],
        ["주간 학습시간(h)", "4.42", "4.28", "4.12", "3.98", "1.18 (.319)"],
        ["시청 완료율(%)", "90.2", "89.6", "88.1", "87.2", "0.89 (.447)"]
      ]
    },
    S3: {
      id: "S3", spot: "s15-S3", title: "보충 표 S3. 위계적 회귀 전체 계수(M1~M3)", mainSlide: 7, mainLabel: "7장(방법)",
      cols: ["투입 변수 / 지표", "M1 통제", "M2 주효과", "M3 조절", "VIF"],
      rows: [
        ["사전 성취도 (C1)", "+0.42***", "+0.41***", "+0.40***", "1.18"],
        ["시청 완료율 (C2)", "+0.16**", "+0.14*", "+0.14*", "1.26"],
        ["주간 학습시간 (C3)", "+0.85*", "+0.72*", "+0.69*", "1.31"],
        ["평균 배속 (+0.5x)", "—", "-3.90***", "-2.20*", "1.42"],
        ["배속 × 개념·풀이형 (R²)", "(.248)", "(.384)", "-3.40* (.419)", "1.38"]
      ]
    },
    S4: {
      id: "S4", spot: "s15-S4", title: "보충 표 S4. 배속 구간 쌍별 비교(Bonferroni)", mainSlide: 8, mainLabel: "8장(결과 1)",
      cols: ["비교 구간", "조정 차이", "SE", "보정 p", "판정"],
      rows: [
        ["1.25x vs 1.0x", "-0.60점", "1.18", "1.000", "유의하지 않음"],
        ["1.5x vs 1.0x", "-2.30점", "1.10", ".228", "경계 수준"],
        ["2.0x vs 1.0x", "-7.80점", "1.14", "<.001", "유의한 하락"],
        ["2.0x vs 1.25x", "-7.20점", "1.11", "<.001", "유의한 하락"],
        ["2.0x vs 1.5x", "-5.50점", "0.94", "<.001", "고배속 급락"]
      ]
    },
    S5: {
      id: "S5", spot: "s15-S5", title: "보충 표 S5. 6개 강좌별 개별 기울기(+0.5x)", mainSlide: 9, mainLabel: "9장(결과 2)",
      cols: ["강좌명", "유형", "n", "β (+0.5x)", "유형 평균"],
      rows: [
        ["통계입문", "개념·풀이", "31", "-5.80점", "-5.60점"],
        ["알고리즘기초", "개념·풀이", "31", "-5.90점", "-5.60점"],
        ["회로원리", "개념·풀이", "31", "-5.10점", "-5.60점"],
        ["교육심리개론", "개론·서술", "31", "-2.40점", "-2.20점"],
        ["사회학입문 / 미디어사", "개론·서술", "62", "-2.20 / -2.00", "-2.20점"]
      ]
    },
    S6: {
      id: "S6", spot: "s15-S6", title: "보충 표 S6. 조건부 매개 및 일시 정지 대체", mainSlide: 10, mainLabel: "10장(결과 3)",
      cols: ["모형 / 하위 집단", "간접효과", "매개율", "95% Boot CI"],
      rows: [
        ["개념·풀이형 (n=93)", "-2.12점", "37.9%", "[-3.24, -1.12]"],
        ["개론·서술형 (n=93)", "-0.98점", "44.5%", "[-1.74, -0.32]"],
        ["일시 정지 대체 모형 (N=186)", "-1.18점", "30.3%", "[-1.96, -0.49]"]
      ]
    }
  };

  function emptyMarks(t) {
    return { v: 1, t: t || Date.now(), seq: 0, items: [] };
  }
  function isValidMarks(m) {
    return !!(m && typeof m === "object" && Array.isArray(m.items) && typeof m.t === "number");
  }
  function nextT(prev) {
    var now = Date.now();
    return (prev && now <= prev) ? prev + 1 : now;
  }

  var state = {
    slide: 1,
    rev: "chair",
    marks: emptyMarks(0),
    pageRender: null,
    pageProbe: null,
    lastSpec: null
  };

  function syncFromStorage() {
    var lsMarks = shGet("marks", null);
    var keptMarks = (window.PH && PH.kept) ? PH.kept("marks", null) : null;
    var best = state.marks;
    if (isValidMarks(lsMarks) && lsMarks.t >= best.t) { best = lsMarks; }
    if (isValidMarks(keptMarks) && keptMarks.t > best.t) {
      best = keptMarks;
      shSet("marks", best);
    }
    if (!isValidMarks(best) || best.t === 0) {
      var slideKept = (window.PH && PH.kept) ? PH.kept("slideMarks", null) : null;
      if (Array.isArray(slideKept) && slideKept.length > 0) {
        best = { v: 1, t: Date.now(), seq: slideKept.length, items: slideKept.slice() };
      } else if (!isValidMarks(best)) {
        best = emptyMarks(0);
      }
    }
    state.marks = best;

    var lsRev = shGet("rev", null);
    var keptRev = (window.PH && PH.kept) ? PH.kept("rev", null) : null;
    var r = lsRev || keptRev || state.rev || "chair";
    if (!REVIEWERS[r]) { r = "chair"; }
    state.rev = r;
  }

  function persistMarks(m, doKeep) {
    state.marks = m;
    shSet("marks", m);
    if (doKeep && window.PH && PH.keep) {
      PH.keep("marks", m);
      var here = m.items.filter(function (it) { return it.slide === state.slide; });
      PH.keep("slideMarks", here);
    }
  }

  function setRev(r, doKeep) {
    if (!REVIEWERS[r]) { return; }
    state.rev = r;
    shSet("rev", r);
    if (doKeep !== false && window.PH && PH.keep) { PH.keep("rev", r); }
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function toggleSpot(spotId) {
    var meta = SPOTS[spotId];
    if (!meta) { return; }
    var id = spotId + ":" + state.rev;
    var items = state.marks.items.slice();
    var idx = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) { idx = i; break; }
    }
    var seq = state.marks.seq || 0;
    if (idx >= 0) {
      items.splice(idx, 1);
    } else {
      seq += 1;
      items.push({ id: id, slide: meta.slide, spot: spotId, rev: state.rev, label: meta.label, seq: seq });
    }
    persistMarks({ v: 1, t: nextT(state.marks.t), seq: seq, items: items }, true);
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function removeMark(id) {
    var items = state.marks.items.filter(function (it) { return it.id !== id; });
    persistMarks({ v: 1, t: nextT(state.marks.t), seq: state.marks.seq || 0, items: items }, true);
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function wipeAll() {
    var m = emptyMarks(nextT(state.marks.t));
    persistMarks(m, true);
    if (window.PH && PH.keep) { PH.keep("shape", null); }
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function seedList(pairs) {
    var items = [];
    for (var i = 0; i < pairs.length; i++) {
      var sp = pairs[i][0], rv = pairs[i][1], meta = SPOTS[sp];
      if (!meta || !REVIEWERS[rv]) { continue; }
      items.push({ id: sp + ":" + rv, slide: meta.slide, spot: sp, rev: rv, label: meta.label, seq: i + 1 });
    }
    persistMarks({ v: 1, t: nextT(state.marks.t), seq: items.length, items: items }, true);
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function seedDemo() {
    seedList([
      ["s06-2", "chair"],
      ["s08-1", "advisor"],
      ["s09-2", "external"],
      ["s10-1", "chair"]
    ]);
  }

  function seedMany(n) {
    var pool = [
      ["s02-1", "chair"], ["s03-1", "advisor"], ["s04-4", "external"],
      ["s05-4", "chair"], ["s06-2", "advisor"], ["s07-1", "external"],
      ["s08-2", "chair"], ["s09-1", "advisor"], ["s10-1", "external"],
      ["s11-1", "chair"], ["s12-4", "advisor"], ["s13-1", "external"],
      ["s14-2", "chair"], ["s15-S3", "advisor"], ["s15-S5", "external"]
    ];
    seedList(pool.slice(0, Math.max(0, Math.min(n || 12, pool.length))));
  }

  function zero() {
    shDel("marks");
    shDel("rev");
    if (window.PH && PH.keep) {
      PH.keep("marks", null);
      PH.keep("slideMarks", null);
      PH.keep("rev", null);
      PH.keep("shape", null);
    }
    state.rev = "chair";
    state.marks = emptyMarks(0);
    state.lastSpec = null;
    if (window.D43 && typeof window.D43._pageZero === "function") {
      window.D43._pageZero();
    }
    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  function gotoSlide(n) {
    if (window.pptHtml && typeof pptHtml.gotoSlide === "function") {
      pptHtml.gotoSlide(n);
    }
  }

  function renderChrome() {
    var btns = document.querySelectorAll(".rev-btn[data-rev]");
    for (var i = 0; i < btns.length; i++) {
      var r = btns[i].getAttribute("data-rev");
      btns[i].classList.toggle("is-on", r === state.rev);
      btns[i].setAttribute("aria-pressed", r === state.rev ? "true" : "false");
    }
    var cnt = document.getElementById("mark-count");
    if (cnt) {
      var n = state.marks.items.length;
      cnt.textContent = "지적 " + n + "건";
      cnt.classList.toggle("has-marks", n > 0);
    }

    var spotBtns = document.querySelectorAll("button.spot-btn[data-spot]");
    for (var j = 0; j < spotBtns.length; j++) {
      var sb = spotBtns[j];
      var sid = sb.getAttribute("data-spot");
      var matched = [];
      for (var k = 0; k < state.marks.items.length; k++) {
        if (state.marks.items[k].spot === sid) { matched.push(state.marks.items[k].rev); }
      }
      var activeStamped = matched.indexOf(state.rev) >= 0;
      sb.classList.remove("is-stamped-chair", "is-stamped-advisor", "is-stamped-external");
      if (activeStamped) {
        sb.classList.add("is-stamped-" + state.rev);
        sb.textContent = REVIEWERS[state.rev].short + " 찍힘 ✓";
      } else {
        sb.textContent = "+ 지적 찍기";
      }
      var box = document.querySelector('[data-spot-box="' + sid + '"]');
      if (box) {
        box.classList.remove("mark-chair", "mark-advisor", "mark-external");
        if (matched.length > 0) {
          box.classList.add("mark-" + matched[matched.length - 1]);
        }
        var bWrap = box.querySelector(".spot-badges");
        if (bWrap) {
          var html = "";
          for (var m = 0; m < matched.length; m++) {
            var rv = REVIEWERS[matched[m]];
            if (rv) {
              html += '<span class="rev-pill rev-' + rv.id + '">' + rv.short + '</span>';
            }
          }
          bWrap.innerHTML = html;
        }
      }
    }
  }

  function buildTopbar(slideNum, sectionLabel) {
    var host = document.getElementById("topbar");
    if (!host) { return; }
    var numStr = (slideNum < 10 ? "0" : "") + slideNum;
    host.className = "topbar";
    host.innerHTML =
      '<div class="topbar-left">' +
        '<span class="slide-tag num">' + numStr + ' / ' + sectionLabel + '</span>' +
        '<button type="button" class="nav-mini' + (slideNum === 15 ? ' is-cur' : '') + '" data-goto="15">질문 15</button>' +
        '<button type="button" class="nav-mini' + (slideNum === 16 ? ' is-cur' : '') + '" data-goto="16">정리 16</button>' +
      '</div>' +
      '<div class="topbar-right">' +
        '<button type="button" class="rev-btn" data-rev="chair"><span class="rev-swatch"></span>위원장</button>' +
        '<button type="button" class="rev-btn" data-rev="advisor"><span class="rev-swatch"></span>지도교수</button>' +
        '<button type="button" class="rev-btn" data-rev="external"><span class="rev-swatch"></span>외부 위원</button>' +
        '<button type="button" class="count-btn num" id="mark-count" data-goto="16">지적 0건</button>' +
      '</div>';
  }

  function buildShapesSpec(items) {
    var cChair = 0, cAdv = 0, cExt = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].rev === "chair") { cChair++; }
      else if (items[i].rev === "advisor") { cAdv++; }
      else if (items[i].rev === "external") { cExt++; }
    }
    var maxRows = 10;
    var overflow = items.length > maxRows;
    var showItems = overflow ? items.slice(0, maxRows - 1) : items.slice();
    var rowCount = showItems.length + (overflow ? 1 : 0);
    var rowH = rowCount <= 7 ? 56 : 46;
    var rowsH = [38];
    var cells = [[
      { s: "번호", f: "Malgun Gothic", z: 15, b: 1, c: "#ffffff", fill: "#0a0a0a", al: "c", va: "m", pad: [4, 6, 4, 6] },
      { s: "장", f: "Malgun Gothic", z: 15, b: 1, c: "#ffffff", fill: "#0a0a0a", al: "c", va: "m", pad: [4, 6, 4, 6] },
      { s: "심사위원", f: "Malgun Gothic", z: 15, b: 1, c: "#ffffff", fill: "#0a0a0a", al: "c", va: "m", pad: [4, 6, 4, 6] },
      { s: "지적 위치 (표·문장)", f: "Malgun Gothic", z: 15, b: 1, c: "#ffffff", fill: "#0a0a0a", al: "l", va: "m", pad: [4, 10, 4, 10] },
      { s: "수정 반영 계획 (심사 후 기입)", f: "Malgun Gothic", z: 15, b: 1, c: "#ffffff", fill: "#0a0a0a", al: "l", va: "m", pad: [4, 10, 4, 10] }
    ]];

    for (var j = 0; j < showItems.length; j++) {
      var it = showItems[j];
      var rv = REVIEWERS[it.rev] || REVIEWERS.chair;
      rowsH.push(rowH);
      cells.push([
        { s: String(j + 1), f: "Malgun Gothic", z: 14, c: "#0a0a0a", fill: "#ffffff", al: "c", va: "m", bb: ["#d4d4d8", 1] },
        { s: it.slide + "장", f: "Malgun Gothic", z: 14, b: 1, c: "#0a0a0a", fill: "#ffffff", al: "c", va: "m", bb: ["#d4d4d8", 1] },
        { s: rv.role, f: "Malgun Gothic", z: 14, b: 1, c: rv.color, fill: rv.bg, al: "c", va: "m", bb: ["#d4d4d8", 1] },
        { s: it.label, f: "Malgun Gothic", z: 14, c: "#0a0a0a", fill: "#ffffff", al: "l", va: "m", pad: [4, 10, 4, 10], bb: ["#d4d4d8", 1] },
        { s: "[심사 후 수정 내용 및 반영 쪽수 기입]", f: "Malgun Gothic", z: 13, c: "#52525b", fill: "#ffffff", al: "l", va: "m", pad: [4, 10, 4, 10], bb: ["#d4d4d8", 1] }
      ]);
    }
    if (overflow) {
      var rest = items.length - (maxRows - 1);
      rowsH.push(rowH);
      cells.push([
        { s: "…", f: "Malgun Gothic", z: 14, c: "#52525b", fill: "#f4f4f5", al: "c", va: "m" },
        { s: "—", f: "Malgun Gothic", z: 14, c: "#52525b", fill: "#f4f4f5", al: "c", va: "m" },
        { s: "요약", f: "Malgun Gothic", z: 14, b: 1, c: "#0a0a0a", fill: "#f4f4f5", al: "c", va: "m" },
        { s: "외 " + rest + "건 (16장 화면 목록 참조)", f: "Malgun Gothic", z: 14, b: 1, c: "#0a0a0a", fill: "#f4f4f5", al: "l", va: "m", pad: [4, 10, 4, 10] },
        { s: "[나머지 항목은 16장 목록을 참조해 기입]", f: "Malgun Gothic", z: 13, c: "#52525b", fill: "#f4f4f5", al: "l", va: "m", pad: [4, 10, 4, 10] }
      ]);
    }

    var spec = {
      w: 1280,
      h: 720,
      bg: "#ffffff",
      name: "revision_table",
      items: [
        { t: "rect", x: 0, y: 0, w: 1280, h: 12, fill: "#0a0a0a" },
        { t: "text", x: 48, y: 26, w: 960, h: 44, s: "석사학위 청구논문 수정 요구 대조표", f: "Malgun Gothic", z: 28, b: 1, c: "#0a0a0a", wrap: false },
        { t: "text", x: 48, y: 72, w: 1184, h: 26, s: "청구자: 김도윤(교육공학과)  |  심사일: 2026년 12월 18일  |  총 " + items.length + "건 (위원장 " + cChair + " · 지도교수 " + cAdv + " · 외부 위원 " + cExt + ")", f: "Malgun Gothic", z: 14, c: "#3f3f46", wrap: false },
        { t: "line", x1: 48, y1: 106, x2: 1232, y2: 106, line: "#0a0a0a", lw: 2 },
        { t: "table", x: 48, y: 120, w: 1184, h: rowsH.reduce(function (a, b) { return a + b; }, 0), cols: [56, 76, 132, 420, 500], rows: rowsH, cells: cells },
        { t: "text", x: 48, y: 676, w: 1184, h: 26, s: "본 대조표는 최종 심사 중 자동 생성된 편집 가능 도형입니다. 심사 후 PowerPoint에서 수정 반영 계획을 기입해 제출하십시오.", f: "Malgun Gothic", z: 13, c: "#52525b", wrap: false }
      ]
    };
    state.lastSpec = spec;
    return spec;
  }

  function audit() {
    var root = document.querySelector(".slide") || document.body;
    var small = 0, out = 0, ov = 0;
    var all = root.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-pen-bar, .ph-edit-bar")) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }

      if (r.right > 1280.6 || r.bottom > 720.6 || r.left < -0.6 || r.top < -0.6) {
        out++;
      }

      var hasDirectText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (hasDirectText && !el.classList.contains("is-meta") && !(el.closest && el.closest(".is-meta"))) {
        var fs = parseFloat(cs.fontSize || "18");
        if (fs < 17.9) { small++; }
      }
    }

    var svgs = root.querySelectorAll("svg");
    for (var s = 0; s < svgs.length; s++) {
      var texts = svgs[s].querySelectorAll("text");
      var rects = [];
      for (var t = 0; t < texts.length; t++) {
        var tr = texts[t].getBoundingClientRect();
        if (tr.width > 0 && tr.height > 0) { rects.push(tr); }
      }
      for (var a = 0; a < rects.length; a++) {
        for (var b = a + 1; b < rects.length; b++) {
          var ra = rects[a], rb = rects[b];
          if (ra.left + 2 < rb.right && ra.right - 2 > rb.left && ra.top + 2 < rb.bottom && ra.bottom - 2 > rb.top) {
            ov++;
          }
        }
      }
    }
    return "small=" + small + ";ov=" + ov + ";out=" + out;
  }

  function errCount() {
    return (window.__ihErr && window.__ihErr.length) ? window.__ihErr.length : 0;
  }

  function hereCount() {
    var n = 0;
    for (var i = 0; i < state.marks.items.length; i++) {
      if (state.marks.items[i].slide === state.slide) { n++; }
    }
    return n;
  }

  function init(opts) {
    state.slide = opts.slide || 1;
    state.pageRender = opts.render || null;
    state.pageProbe = opts.probe || null;

    if (opts.section) { buildTopbar(state.slide, opts.section); }
    syncFromStorage();

    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) { return; }
      var revBtn = t.closest(".rev-btn[data-rev]");
      if (revBtn) { setRev(revBtn.getAttribute("data-rev"), true); return; }
      var spotBtn = t.closest("button.spot-btn[data-spot]");
      if (spotBtn) { toggleSpot(spotBtn.getAttribute("data-spot")); return; }
    });

    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("input, textarea, [contenteditable]")) { return; }
      if (e.key === "1") { setRev("chair", true); e.preventDefault(); }
      else if (e.key === "2") { setRev("advisor", true); e.preventDefault(); }
      else if (e.key === "3") { setRev("external", true); e.preventDefault(); }
    }, true);

    if (window.PH && PH.onShow) {
      PH.onShow(function () {
        syncFromStorage();
        renderChrome();
        if (state.pageRender) { state.pageRender(); }
      });
    }

    renderChrome();
    if (state.pageRender) { state.pageRender(); }
  }

  window.D43 = {
    DATA: {
      REVIEWERS: REVIEWERS,
      REV_ORDER: REV_ORDER,
      SPOTS: SPOTS,
      SPEEDS: SPEEDS,
      ROBUSTNESS: ROBUSTNESS,
      QUESTIONS: QUESTIONS,
      SUP_TABLES: SUP_TABLES
    },
    init: init,
    setRev: function (r) { setRev(r, true); },
    getRev: function () { return state.rev; },
    toggleSpot: toggleSpot,
    removeMark: removeMark,
    getMarks: function () { return state.marks; },
    hereCount: hereCount,
    errCount: errCount,
    wipeAll: wipeAll,
    seedDemo: seedDemo,
    seedMany: seedMany,
    zero: zero,
    gotoSlide: gotoSlide,
    buildShapesSpec: buildShapesSpec,
    lastSpec: function () { return state.lastSpec; },
    audit: audit,
    probe: function () {
      if (state.pageProbe) { return state.pageProbe(); }
      return "slide=" + state.slide + ";rev=" + state.rev + ";marks=" + state.marks.items.length + ";here=" + hereCount() + ";err=" + errCount();
    }
  };
})();
