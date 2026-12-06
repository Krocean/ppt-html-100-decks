/* Deck 019 — Shared Data, Schedule/Headcount/Budget Engine, Storage & Audit Helpers */
(function (window, document) {
  "use strict";

  var NS = "d019.";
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

  var TEAMS = {
    prod: { id: "prod", name: "상품팀", head: "강민석", cap: 4, bar: "#0369A1", hi: "#38BDF8" },
    dev:  { id: "dev",  name: "개발팀", head: "오태훈", cap: 5, bar: "#6D28D9", hi: "#C4B5FD" },
    mkt:  { id: "mkt",  name: "마케팅팀", head: "유소라", cap: 4, bar: "#B45309", hi: "#FBBF24" },
    ops:  { id: "ops",  name: "운영물류팀", head: "박준호", cap: 4, bar: "#047857", hi: "#34D399" }
  };
  var TEAM_ORDER = ["prod", "dev", "mkt", "ops"];

  var TASKS = [
    {
      id: "T01", name: "정기배송 엔진 v2 구축", short: "정기배송 v2", team: "dev",
      baseStart: 1, dur: 2, need: 4, dep: null, link: null, lag: 0, budget10: 18, mBudget10: 9,
      goal: "정기결제 실패 자동 재시도 및 주기 변경 기능 전환",
      deliverables: ["자동 재결제·휴면 알림 엔진 배포", "구독 해지 방어 UX 적용(유지율 72% 기반)"],
      nextImpact: "3월 자사몰 개편(T04) 착수 전 개발팀 4명 전원 이관",
      risk: "결제대행사 정기빌링 심사 지연 시 2월 말 배포 일정 압박"
    },
    {
      id: "T02", name: "저알레르기 간식 5종 개발", short: "저알레르기 간식", team: "prod",
      baseStart: 1, dur: 2, need: 3, dep: null, link: null, lag: 0, budget10: 24, mBudget10: 12,
      goal: "연 매출 28억 원 목표 주력 간식 신제품 5종 양산 확정",
      deliverables: ["가수분해 원료 5종 배합·기호성 테스트 통과", "영양 성분표·초도 물량 3만 개 생산 확정"],
      nextImpact: "4월 마케팅팀 CRM 재구매 자동화(T05)에 성분표·시제품 인계",
      risk: "원육 단가 변동 시 2월 중 대체 공급처 단가 재협상 필요"
    },
    {
      id: "T03", name: "물류센터 자동분류 도입", short: "물류 자동분류", team: "ops",
      baseStart: 2, dur: 2, need: 3, dep: null, link: null, lag: 0, budget10: 32, mBudget10: 16,
      goal: "경기 물류센터 시간당 출고 처리량 1.8배 확대",
      deliverables: ["자동 분류 컨베이어 설치 및 바코드 검수 연동", "일 출고 3,200건 모의 부하 시험 통과"],
      nextImpact: "하반기 해외 통관·성수기 관문 점검(T10)의 기반 설비 확보",
      risk: "설비 시운전 기간 기존 출고 동선과 겹쳐 야간 전환 작업 필요"
    },
    {
      id: "T04", name: "자사몰 검색·결제 전면 개편", short: "자사몰 개편", team: "dev",
      baseStart: 3, dur: 3, need: 4, dep: null, link: null, lag: 0, budget10: 27, mBudget10: 9,
      goal: "반려동물 품종·연령 필터 검색과 3초 원클릭 결제 완성",
      deliverables: ["맞춤 필터·추천 검색 인덱스 개편 완료", "장바구니 이탈률 18% 축소 신규 결제창 배포"],
      nextImpact: "5월 말 오픈 후 6개월 로그를 쌓아 2028년 AI 급여량 추천 착수",
      risk: "해외 진출(T06)을 3월로 당기면 4~5월 개발팀 8/5명 정면 충돌"
    },
    {
      id: "T05", name: "CRM 재구매 자동화 캠페인", short: "CRM 자동화", team: "mkt",
      baseStart: 4, dur: 2, need: 2, dep: "T02", link: "after", lag: 2, budget10: 16, mBudget10: 8,
      goal: "간식 소진 주기(25일) 맞춤 리마인드 발송 자동화",
      deliverables: ["품목별 재구매 주기 시나리오 12종 세팅", "신제품 저알레르기 5종 첫 구매 전환 캠페인"],
      nextImpact: "구독 전환 유입을 높여 연말 구독 비중 35% 달성 지원",
      risk: "T02 시제품·성분표 인계 지연 시 4월 첫 캠페인 소재 확정 지연"
    },
    {
      id: "T06", name: "일본·대만 해외 진출 준비", short: "해외 진출", team: "prod",
      baseStart: 5, dur: 2, need: 3, dep: null, link: null, lag: 0, budget10: 28, mBudget10: 14,
      goal: "일본·대만 2개국 검역 인증과 주력 14종 현지 패키지 확정",
      deliverables: ["일본 농림수산성·대만 검역 서류 승인", "현지 라벨·과세 기준·관세 코드 확정"],
      nextImpact: "착수 1개월 뒤 개발팀(T07)과 운영물류팀(T08)이 동시 연쇄 착수",
      risk: "3월로 2개월 당기면 T07이 4~5월로 끌려와 자사몰 개편과 충돌"
    },
    {
      id: "T07", name: "해외 결제·배송 시스템 연동", short: "해외 결제 연동", team: "dev",
      baseStart: 6, dur: 2, need: 4, dep: "T06", link: "follow", lag: 1, budget10: 22, mBudget10: 11,
      goal: "엔화·대만달러 다통화 결제 및 국제 송장 API 자동 연동",
      deliverables: ["현지 PG 2종 결제·부분환불 API 구축", "국제 특송 송장 자동 발행 및 통관 추적 연동"],
      nextImpact: "착수 1개월 뒤 마케팅팀 해외 론칭 캠페인(T09) 연쇄 착수",
      risk: "개발팀 4명 전담 과제 — 다른 개발 과제와 같은 달에 겹칠 수 없음"
    },
    {
      id: "T08", name: "일본·대만 통관·현지 물류 계약", short: "해외 통관·물류", team: "ops",
      baseStart: 6, dur: 2, need: 3, dep: "T06", link: "follow", lag: 1, budget10: 18, mBudget10: 9,
      goal: "도쿄·타이베이 보세창고 3PL 계약 및 반품 회수망 구축",
      deliverables: ["현지 3PL 창고 슬롯·보관 단가 계약 완료", "항공 특송 48시간 통관 리허설 통과"],
      nextImpact: "7월 말 완료 후 8월 성수기 관문 점검(T10)으로 인력 전환",
      risk: "현지 보세창고 성수기 슬롯 조기 마감 시 단가 상승 위험"
    },
    {
      id: "T09", name: "해외 론칭·성수기 통합 캠페인", short: "해외 론칭 캠페인", team: "mkt",
      baseStart: 7, dur: 2, need: 2, dep: "T07", link: "follow", lag: 1, budget10: 34, mBudget10: 17,
      goal: "일본·대만 사전예약 1.5만 건 확보 및 해외 매출 24억 점화",
      deliverables: ["현지 반려동물 크리에이터 40인 공동 론칭", "일본·대만 첫 구매 무료배송 전환 캠페인"],
      nextImpact: "9월 말 추석·가을 성수기 전 해외 초기 주문량 검증 완료",
      risk: "T07 결제 오픈 지연 시 광고 집행 일정 동반 순연 불가피"
    },
    {
      id: "T10", name: "추석·블프 성수기 관문 점검", short: "성수기 관문 점검", team: "ops",
      baseStart: 8, dur: 2, need: 3, dep: "T08", link: "after", lag: 2, budget10: 16, mBudget10: 8,
      goal: "9월 30일까지 일 출고 4,500건 처리 및 안전재고 140% 확보",
      deliverables: ["국내·해외 합산 일 4,500건 피크 리허설 통과", "추석·블프 주력 SKU 안전재고 선적 완료"],
      nextImpact: "10월 성수기 개시일(10/1) 무결점 출고 방어 최종 관문",
      risk: "해외 통관·결제 지연으로 9월 30일 관문을 넘기면 추석 출고 차질"
    },
    {
      id: "T11", name: "반려묘 처방식 라인업 1차 출시", short: "반려묘 처방식", team: "prod",
      baseStart: 9, dur: 3, need: 3, dep: null, link: null, lag: 0, budget10: 27, mBudget10: 9,
      goal: "수의영양 자문 기반 요로·체중 관리 1차 3종 연내 출시",
      deliverables: ["기호성·안전성 임상 자문 검증 완료", "11월 자사몰·동물병원 제휴 동시 론칭"],
      nextImpact: "11월 말 완료 후 12월 결산·3개월 판매 검증 뒤 2028년 2차 착수",
      risk: "기능성 원료 수입 통관 일정 사전 확보 필수"
    }
  ];

  var TASK_MAP = {};
  var i;
  for (i = 0; i < TASKS.length; i++) { TASK_MAP[TASKS[i].id] = TASKS[i]; }

  var PROMISES_2026 = [
    { id: 1, title: "강아지 관절 영양제 3종 출시", team: "prod", done: true, metric: "연 매출 18억 원", detail: "3월 정시 출시 후 재구매율 38%를 기록하며 2026년 신규 매출을 견인했습니다." },
    { id: 2, title: "정기배송 기본 구독 오픈", team: "dev", done: true, metric: "활성 구독 4,200건", detail: "5월 출시 이후 연말 기준 전체 매출의 22.0%를 정기구독으로 전환했습니다." },
    { id: 3, title: "성수기 당일출고율 95% 달성", team: "ops", done: true, metric: "연평균 96.4%", detail: "추석·블랙프라이데이 피크 기간 출고 지연 0건으로 목표를 상회했습니다." },
    { id: 4, title: "반려묘 모래 PB 리뉴얼", team: "prod", done: true, metric: "재구매율 41%", detail: "8월 먼지 저감 포뮬러 리뉴얼 후 반려묘 카테고리 객단가가 14% 상승했습니다." },
    { id: 5, title: "오프라인 펫페어 4회 참가", team: "mkt", done: true, metric: "신규 회원 9,800명", detail: "서울·부산 4회 박람회에서 자사몰 앱 설치 전환율 54%를 달성했습니다." },
    { id: 6, title: "자사몰 검색·결제 전면 개편", team: "dev", done: false, metric: "11주 지연 · 이월", detail: "4월 긴급 프로모션 개발을 중간에 당겨 넣으면서 개발팀 정원(5명)이 겹쳐 11주 밀렸습니다." },
    { id: 7, title: "일본 역직구 시범 입점", team: "prod", done: false, metric: "선후 어긋남 · 재편성", detail: "검역 서류 확정 전에 결제 연동 일정을 잡았다가 요건 변경으로 두 팀이 대기하며 이월됐습니다." },
    { id: 8, title: "CRM 재구매 자동화 구축", team: "mkt", done: false, metric: "착수 보류 · 2027 Q2", detail: "개발팀 인력 겹침 여파로 이벤트 태깅 지원을 받지 못해 2027년 2분기로 미뤄졌습니다." }
  ];

  var GOALS_2027 = [
    {
      id: "G1", num: "목표 01", title: "연 매출 180억 원 돌파",
      prev: "132억 원", target: "180억 원", delta: "+36.4% (+48억)", pctPrev: 73, pctTarget: 100,
      basis: "국내 156억 원 + 일본·대만 해외 신규 24억 원",
      gate: "7월 말 해외 결제·통관 완료와 11월 처방식 출시가 매출 48억 순증의 핵심 관문입니다.",
      tasks: ["T02", "T06", "T07", "T09", "T11"]
    },
    {
      id: "G2", num: "목표 02", title: "정기구독 매출 비중 35%",
      prev: "22.0%", target: "35.0%", delta: "+13.0%p", pctPrev: 63, pctTarget: 100,
      basis: "활성 구독 7,500건 확보 · 6개월 유지율 72%",
      gate: "1분기 정기배송 v2와 자사몰 개편이 제때 끝나야 2분기 CRM 자동화로 구독 전환을 끌어올립니다.",
      tasks: ["T01", "T04", "T05"]
    },
    {
      id: "G3", num: "목표 03", title: "연간 약속 이행률 90% 이상",
      prev: "62.5% (5/8)", target: "90.9% (10/11)", delta: "+28.4%p", pctPrev: 69, pctTarget: 100,
      basis: "월 팀 정원 초과 0건 · 분기 관문 정시 통과",
      gate: "올해 3건 실패의 원인이었던 인력 겹침을 9장 일정판에서 사전에 차단해야 90% 이행이 가능합니다.",
      tasks: ["T03", "T08", "T10"]
    }
  ];

  var HANDOFFS = [
    {
      id: "HO1", month: "4월 초", fromTeam: "prod", fromLabel: "상품팀 · 저알레르기 간식(T02)",
      toTeam: "mkt", toLabel: "마케팅팀 · CRM 자동화(T05)",
      items: ["5종 최종 영양 성분표 및 알레르기 원료 인증서", "초도 양산 시제품 500세트 및 촬영 샘플", "품목별 평균 급여 소진 주기(25일) 가이드"],
      impact: "T02 시제품 인계가 2주 밀리면 4월 첫 구매 전환 캠페인이 5월로 넘어가 2분기 신규 구독 유입이 1,100건 감소합니다."
    },
    {
      id: "HO2", month: "6월 초", fromTeam: "prod", fromLabel: "상품팀 · 해외 진출(T06)",
      toTeam: "dev", toLabel: "개발팀 · 해외 결제 연동(T07)",
      items: ["일본·대만 소비세·관세 계산 규칙 명세서", "해외 판매 대상 14개 SKU 중량·HS코드 마스터", "현지 PG 심사 완료 계정 및 환불 정책표"],
      impact: "T06이 늦어지면 개발팀 T07과 마케팅팀 T09가 함께 밀립니다. 반대로 T06을 3월로 당기면 T07이 4~5월로 끌려와 개발팀 자사몰 개편(T04)과 8/5명으로 정면 충돌합니다."
    },
    {
      id: "HO3", month: "6월 초", fromTeam: "prod", fromLabel: "상품팀 · 해외 진출(T06)",
      toTeam: "ops", toLabel: "운영물류팀 · 해외 통관·물류(T08)",
      items: ["일본 농림수산성·대만 수입 검역 사전 승인서", "현지어 라벨 부착 완제품 박스 규격 및 적재 기준", "초기 3개월 안전재고 월별 선적 계획표"],
      impact: "검역 서류 인계가 1개월 밀리면 보세창고 계약과 통관 리허설이 8월로 넘어와 9월 30일 성수기 관문 점검(T10)을 압박합니다."
    }
  ];

  var DEFERS = [
    {
      id: "DF1", title: "반려묘 처방식 2차 라인업 (신장·피부 4종)", team: "prod",
      when: "2028년 1월 착수",
      need: "상품팀 3명 · 예상 예산 2.2억 원",
      why: "11월 출시하는 1차 3종(요로·체중)의 초기 3개월 기호성·재구매 데이터를 검증한 뒤 2차 배합을 확정해야 폐기 손실을 막습니다.",
      gate: "2027년 11~12월 1차 라인업 재구매율 35% 이상 확인"
    },
    {
      id: "DF2", title: "동남아(싱가포르) 2차 해외 확장", team: "prod",
      when: "2028년 4월 착수",
      need: "상품 2명 · 개발 3명 · 운영 2명 · 예상 예산 3.8억 원",
      why: "올해 일본·대만 2개국 통관·결제 체계를 먼저 안착시키고 4분기 실 매출과 물류 단가를 검증한 뒤 3번째 국가로 확장합니다.",
      gate: "일본·대만 4분기 누적 매출 24억 원 및 반품률 3% 이하 달성"
    },
    {
      id: "DF3", title: "자사몰 AI 맞춤 급여량 추천 기능", team: "dev",
      when: "2028년 1월 착수",
      need: "개발팀 3명 · 예상 예산 1.9억 원",
      why: "자사몰 전면 개편(T04)이 끝난 뒤 최소 6개월간 품종·체중별 구매 로그를 축적해야 추천 정확도가 확보됩니다.",
      gate: "T04 개편 완료 후 6개월 누적 반려동물 프로필 4만 건 확보"
    }
  ];

  var NOGOS = [
    {
      id: "N01", title: "직영 오프라인 플래그십 매장 출점", badge: "2027 보류",
      cost10: 95,
      resource: "예산 +9.5억 원 · 운영물류팀 +2명(4~9월) · 마케팅팀 +2명(7~12월)",
      reason: "보증금·인테리어 초기 고정비 9.5억 원이 연간 한도(30억)를 단숨에 깨고, 매장 재고·오픈 운영에 운영물류팀 2명이 묶여 해외 물류와 성수기 출고가 6~9월 4개월 연속 초과됩니다.",
      extraOpsMonths: [4, 5, 6, 7, 8, 9], extraOpsNeed: 2,
      extraMktMonths: [7, 8, 9, 10, 11, 12], extraMktNeed: 2,
      extraDevMonths: [], extraDevNeed: 0
    },
    {
      id: "N02", title: "반려동물 보험·병원 중개 앱 신사업", badge: "2027 보류",
      cost10: 65,
      resource: "예산 +6.5억 원 · 개발팀 +4명(1~12월 상시 점유)",
      reason: "개발팀 정원 5명 중 4명이 연중 신규 앱에 묶이면서 정기배송 v2·자사몰 개편·해외 결제 연동이 1~7월 7개월 연속 8/5명 초과로 전면 중단됩니다.",
      extraOpsMonths: [], extraOpsNeed: 0,
      extraMktMonths: [], extraMktNeed: 0,
      extraDevMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], extraDevNeed: 4
    }
  ];

  var Q_LIMITS = { Q1: 90, Q2: 90, Q3: 85, Q4: 35, total: 300 };

  function baseStarts() {
    var o = {};
    for (var j = 0; j < TASKS.length; j++) { o[TASKS[j].id] = TASKS[j].baseStart; }
    return o;
  }

  function cloneStarts(src) {
    var b = baseStarts();
    if (!src) { return b; }
    for (var j = 0; j < TASKS.length; j++) {
      var id = TASKS[j].id;
      var v = Number(src[id]);
      if (isFinite(v) && v >= 1 && v <= 13 - TASKS[j].dur) {
        b[id] = Math.round(v);
      }
    }
    return b;
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function maxStartFor(id) {
    if (id === "T06") { return 9; }
    if (id === "T07") { return 10; }
    return 13 - TASK_MAP[id].dur;
  }

  function minStartFor(starts, id) {
    var t = TASK_MAP[id];
    if (!t || !t.dep) { return 1; }
    return starts[t.dep] + t.lag;
  }

  function followDescendants(rootId) {
    var set = {};
    set[rootId] = true;
    var changed = true;
    while (changed) {
      changed = false;
      for (var j = 0; j < TASKS.length; j++) {
        var t = TASKS[j];
        if (t.link === "follow" && t.dep && set[t.dep] && !set[t.id]) {
          set[t.id] = true;
          changed = true;
        }
      }
    }
    return set;
  }

  function moveTask(starts, id, rawStart) {
    var ns = cloneStarts(starts);
    var t = TASK_MAP[id];
    if (!t) { return { starts: ns, blocked: null }; }
    var lo = minStartFor(ns, id);
    var hi = maxStartFor(id);
    if (rawStart < lo) {
      return { starts: ns, blocked: t.dep };
    }
    var target = clamp(Math.round(rawStart), lo, hi);
    ns[id] = target;

    /* Propagate follow chain */
    var chain = followDescendants(id);
    var pass, j, ch;
    for (pass = 0; pass < 4; pass++) {
      for (j = 0; j < TASKS.length; j++) {
        ch = TASKS[j];
        if (ch.id !== id && ch.link === "follow" && ch.dep && chain[ch.dep]) {
          ns[ch.id] = clamp(ns[ch.dep] + ch.lag, 1, 13 - ch.dur);
        }
      }
    }
    /* Enforce after constraints (only push right if violated) */
    for (pass = 0; pass < 3; pass++) {
      for (j = 0; j < TASKS.length; j++) {
        ch = TASKS[j];
        if (ch.link === "after" && ch.dep) {
          var req = ns[ch.dep] + ch.lag;
          if (ns[ch.id] < req) {
            ns[ch.id] = clamp(req, 1, 13 - ch.dur);
          }
        }
      }
    }
    return { starts: ns, blocked: null };
  }

  function iga(word) {
    if (!word) { return "이"; }
    var code = word.charCodeAt(word.length - 1);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      return ((code - 0xAC00) % 28 !== 0) ? "이" : "가";
    }
    return "이";
  }

  function fmtBillion(val10) {
    return (val10 / 10).toFixed(1) + "억";
  }

  function calc(startsIn, lastMoved) {
    var starts = cloneStarts(startsIn);
    var matrix = {};
    var teamExcess = {};
    var monthTotals = [0];
    var ti, m, j, tid, t;

    for (m = 1; m <= 12; m++) { monthTotals[m] = 0; }
    for (ti = 0; ti < TEAM_ORDER.length; ti++) {
      tid = TEAM_ORDER[ti];
      matrix[tid] = [null];
      teamExcess[tid] = 0;
      for (m = 1; m <= 12; m++) {
        matrix[tid][m] = { load: 0, cap: TEAMS[tid].cap, over: 0, tasks: [] };
      }
    }

    var qBudget10 = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    var changed = 0;
    var changedList = [];

    for (j = 0; j < TASKS.length; j++) {
      t = TASKS[j];
      var st = starts[t.id];
      if (st !== t.baseStart) {
        changed++;
        changedList.push({ id: t.id, short: t.short, team: t.team, from: t.baseStart, to: st, dur: t.dur });
      }
      for (m = st; m < st + t.dur; m++) {
        if (m >= 1 && m <= 12) {
          matrix[t.team][m].load += t.need;
          matrix[t.team][m].tasks.push(t.id);
          monthTotals[m] += t.need;
          var qk = m <= 3 ? "Q1" : (m <= 6 ? "Q2" : (m <= 9 ? "Q3" : "Q4"));
          qBudget10[qk] += t.mBudget10;
        }
      }
    }

    var conflicts = 0;
    var fullCount = 0;
    var overTeams = [];
    for (ti = 0; ti < TEAM_ORDER.length; ti++) {
      tid = TEAM_ORDER[ti];
      var hasOver = false;
      for (m = 1; m <= 12; m++) {
        var cell = matrix[tid][m];
        if (cell.load > cell.cap) {
          cell.over = cell.load - cell.cap;
          teamExcess[tid] += cell.over;
          conflicts++;
          hasOver = true;
        } else if (cell.load === cell.cap) {
          fullCount++;
        }
      }
      if (hasOver) { overTeams.push(tid); }
    }

    var warning;
    if (conflicts === 0) {
      if (changed === 0) {
        warning = {
          status: "ok", badge: "정상", weeks: 0, victim: null, primaryTeam: null,
          text: "기준안 정상 — 전 팀 월별 정원 내 배치 (충돌 0건)"
        };
      } else {
        warning = {
          status: "resolved", badge: "해소", weeks: 0, victim: null, primaryTeam: null,
          text: "충돌 해소 — 조정 배치 확정 가능 (변경 " + changed + "건 · 충돌 0건)"
        };
      }
    } else {
      var prio = { dev: 0, prod: 1, ops: 2, mkt: 3 };
      overTeams.sort(function (a, b) {
        if (teamExcess[b] !== teamExcess[a]) { return teamExcess[b] - teamExcess[a]; }
        return prio[a] - prio[b];
      });
      var pTeam = overTeams[0];
      var chain = lastMoved ? followDescendants(lastMoved) : {};
      var cands = [];
      for (j = 0; j < TASKS.length; j++) {
        t = TASKS[j];
        if (t.team !== pTeam) { continue; }
        var ex = 0;
        for (m = starts[t.id]; m < starts[t.id] + t.dur; m++) {
          if (m >= 1 && m <= 12 && matrix[pTeam][m].over > 0) { ex += matrix[pTeam][m].over; }
        }
        if (ex > 0) {
          cands.push({ task: t, ex: ex, inChain: !!chain[t.id], end: starts[t.id] + t.dur - 1 });
        }
      }
      var outside = cands.filter(function (c) { return !c.inChain; });
      var pool = outside.length ? outside : cands;
      pool.sort(function (a, b) {
        if (outside.length) {
          if (b.ex !== a.ex) { return b.ex - a.ex; }
          return a.task.id < b.task.id ? -1 : 1;
        }
        return b.end - a.end;
      });
      var vic = pool[0];
      var weeks = Math.max(1, Math.round((vic.ex / vic.task.need) * (52 / 12)));
      var otherTeams = overTeams.length - 1;
      var txt = "당기려면 " + vic.task.short + iga(vic.task.short) + " " + weeks + "주 밀립니다" +
        (otherTeams > 0 ? " (외 " + otherTeams + "개 팀 초과)" : "");
      warning = {
        status: "alert", badge: "충돌", weeks: weeks, victim: vic.task.id,
        primaryTeam: pTeam, otherTeams: otherTeams, text: txt
      };
    }

    var peakMonth = 1;
    var peakVal = monthTotals[1];
    for (m = 2; m <= 12; m++) {
      if (monthTotals[m] > peakVal) { peakVal = monthTotals[m]; peakMonth = m; }
    }

    return {
      starts: starts,
      matrix: matrix,
      teamExcess: teamExcess,
      monthTotals: monthTotals,
      peakMonth: peakMonth,
      peakVal: peakVal,
      conflicts: conflicts,
      fullCount: fullCount,
      overTeams: overTeams,
      changed: changed,
      changedList: changedList,
      warning: warning,
      budgets10: qBudget10,
      budgetsText: {
        Q1: fmtBillion(qBudget10.Q1),
        Q2: fmtBillion(qBudget10.Q2),
        Q3: fmtBillion(qBudget10.Q3),
        Q4: fmtBillion(qBudget10.Q4),
        total: fmtBillion(qBudget10.Q1 + qBudget10.Q2 + qBudget10.Q3 + qBudget10.Q4)
      }
    };
  }

  /* Cross-slide schedule synchronization */
  function readSchedule() {
    var kept = (window.PH && window.PH.kept) ? window.PH.kept("schedule", null) : null;
    var ls = shGet("schedule", null);
    var best = null;
    var src = "base";
    if (kept && kept.starts && (!ls || !ls.starts || (kept.t || 0) >= (ls.t || 0))) {
      best = kept;
      src = "kept";
    } else if (ls && ls.starts) {
      best = ls;
      src = "local";
    }
    if (!best) {
      return { v: 1, t: 0, starts: baseStarts(), lastMoved: "", src: "base" };
    }
    return {
      v: 1,
      t: best.t || 0,
      starts: cloneStarts(best.starts),
      lastMoved: best.lastMoved || "",
      src: src
    };
  }

  function writeSchedule(starts, lastMoved, doKeep) {
    var obj = { v: 1, t: Date.now(), starts: cloneStarts(starts), lastMoved: lastMoved || "" };
    shSet("schedule", obj);
    if (doKeep && window.PH && window.PH.keep) {
      window.PH.keep("schedule", obj);
    }
    return obj;
  }

  /* Audit helpers for probes.json */
  function auditText() {
    var els = document.body.getElementsByTagName("*");
    var bad = 0;
    var k, el, cs, fs, child, hasText;
    for (k = 0; k < els.length; k++) {
      el = els[k];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "SVG") { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-hint, .ph-picker, .ph-editbar, .ph-shade, .t-meta, .t-axis, .t-disc, svg")) { continue; }
      hasText = false;
      for (child = el.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 3 && child.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function auditOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) {
      return "doc:" + doc.scrollWidth + "x" + doc.scrollHeight;
    }
    var els = document.body.querySelectorAll("h1, button, .chk-fit, .badge, .gbar, .mbar, td, th");
    var k, el, cs, r;
    for (k = 0; k < els.length; k++) {
      el = els[k];
      if (el.closest && el.closest(".ph-dock, .ph-hint, .ph-picker, .ph-editbar")) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.offsetWidth === 0 || el.offsetHeight === 0) { continue; }
      if (cs.whiteSpace === "nowrap" && (cs.overflow === "hidden" || cs.overflowX === "hidden")) {
        if (el.scrollWidth > el.clientWidth + 2) {
          return "clip:" + (el.id || el.className || el.tagName) + ":" + el.scrollWidth + ">" + el.clientWidth;
        }
      }
      r = el.getBoundingClientRect();
      if (r.right > 1281 || r.bottom > 721) {
        return "out:" + (el.id || el.className || el.tagName) + ":" + Math.round(r.right) + "," + Math.round(r.bottom);
      }
    }
    return "true";
  }

  var pageHook = {
    onReset: null,
    onInject: null
  };

  function resetAll() {
    shDel("schedule");
    shDel("decision");
    if (window.PH && window.PH.keep) {
      window.PH.keep("schedule", null);
      window.PH.keep("decision", null);
    }
    if (pageHook.onReset) { pageHook.onReset(); }
    return "ok";
  }

  function inject(partialStarts, lastMoved) {
    var merged = cloneStarts(partialStarts);
    var obj = { v: 1, t: Date.now() + 1000, starts: merged, lastMoved: lastMoved || "T06" };
    shSet("schedule", obj);
    if (pageHook.onInject) { pageHook.onInject(merged, obj.lastMoved); }
    return "ok";
  }

  window.D19 = {
    DATA: {
      TEAMS: TEAMS,
      TEAM_ORDER: TEAM_ORDER,
      TASKS: TASKS,
      TASK_MAP: TASK_MAP,
      PROMISES_2026: PROMISES_2026,
      GOALS_2027: GOALS_2027,
      HANDOFFS: HANDOFFS,
      DEFERS: DEFERS,
      NOGOS: NOGOS,
      Q_LIMITS: Q_LIMITS
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    baseStarts: baseStarts,
    cloneStarts: cloneStarts,
    minStartFor: minStartFor,
    maxStartFor: maxStartFor,
    moveTask: moveTask,
    calc: calc,
    fmtBillion: fmtBillion,
    readSchedule: readSchedule,
    writeSchedule: writeSchedule,
    auditText: auditText,
    auditOverflow: auditOverflow,
    resetAll: resetAll,
    inject: inject,
    register: function (h) { pageHook = h || {}; }
  };
}(window, document));
