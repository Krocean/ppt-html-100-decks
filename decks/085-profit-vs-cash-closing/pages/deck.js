/* 덱 085 공통 자료 · 상태 공유 · 검산 및 배치 감사 도우미 (ES5 호환) */
(function (window, document) {
  "use strict";

  var NS = "d085.";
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

  function comma(n) {
    var s = String(Math.round(Math.abs(Number(n) || 0)));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmt(n) {
    var v = Number(n) || 0;
    if (v < 0) { return "(" + comma(v) + ")"; }
    return comma(v);
  }

  function fmtSigned(n) {
    var v = Number(n) || 0;
    if (v > 0) { return "+" + comma(v); }
    if (v < 0) { return "(" + comma(v) + ")"; }
    return "0";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ==================== 단일 원천 자료 (단위: 천 원) ==================== */
  var DATA = {
    company: "(주)한성정밀가공",
    period: "제8기 (2025.01.01 ~ 2025.12.31)",
    meetingDate: "2026.03.18",
    presenter: "서정훈 세무사",
    ceo: "박동철 대표이사",
    cashStart: 42000,
    cashEnd: 72000,
    cashDelta: 30000,
    netIncome: 180000,
    gap: -150000,

    incomeStmt: [
      { label: "매출액 (전년 1,620,000 대비 +13.6%)", amt: 1840000, cls: "" },
      { label: "매출원가", amt: -1318000, cls: "" },
      { label: "매출총이익", amt: 522000, cls: "is-sub" },
      { label: "판매비와관리비 (감가상각비 20,000 포함)", amt: -310000, cls: "" },
      { label: "영업이익", amt: 212000, cls: "is-sub" },
      { label: "영업외손익 (10,000) · 법인세비용 (22,000, 예시)", amt: -32000, cls: "" },
      { label: "당기순이익", amt: 180000, cls: "is-total" }
    ],

    steps: [
      { id: "net", shortName: "순이익", name: "당기순이익 (출발)", delta: 180000, start: 0, end: 180000, kind: "total", actionId: "", gotoSlide: 0,
        explain: "손익계산서상 제8기 당기순이익입니다. 위 막대를 누르시면 통장 30,000까지의 여섯 계단이 풀립니다." },
      { id: "depr", shortName: "감가상각", name: "(+) 감가상각비 환원", delta: 20000, start: 180000, end: 200000, kind: "pos", actionId: "", gotoSlide: 4,
        explain: "장부상 비용으로 뺐지만 올해 통장에서 실제로 나간 돈이 아니므로 다시 더해 드립니다." },
      { id: "ar", shortName: "외상매출", name: "(-) 외상 매출금 증가", delta: -50000, start: 200000, end: 150000, kind: "neg", actionId: "act-ar-90", gotoSlide: 3,
        explain: "납품하고 세금계산서를 끊어 이익엔 잡혔지만, 전년 말보다 5,000만 원이 더 미회수로 묶여 있습니다." },
      { id: "inv", shortName: "재고자산", name: "(-) 재고자산 증가", delta: -40000, start: 150000, end: 110000, kind: "neg", actionId: "act-inv-raw", gotoSlide: 4,
        explain: "원재료 선매입과 출고 대기 품목이 전년보다 4,000만 원 늘어 창고에 현금이 잠겨 있습니다." },
      { id: "capex", shortName: "기계구입", name: "(-) 기계·설비 구입", delta: -30000, start: 110000, end: 80000, kind: "neg", actionId: "act-capex-plan", gotoSlide: 4,
        explain: "올해 구입한 설비 3건 값 3,000만 원이 통장에서 나갔으나, 이익에는 올해 상각분 370만 원만 빠졌습니다." },
      { id: "loan", shortName: "대출원금", name: "(-) 대출 원금 상환", delta: -40000, start: 80000, end: 40000, kind: "neg", actionId: "act-loan-sched", gotoSlide: 6,
        explain: "은행 대출 원금은 빚을 갚은 것이라 손익계산서 비용이 아니지만, 분기마다 1,000만 원씩 통장에서 나갔습니다." },
      { id: "advance", shortName: "가지급금", name: "(-) 가지급금 증가", delta: -10000, start: 40000, end: 30000, kind: "neg", actionId: "act-adv-clear", gotoSlide: 5,
        explain: "용도가 정리되지 않은 출금 1,000만 원입니다. 통장도 줄이고 세무조정으로 법인세까지 늘립니다." },
      { id: "cash", shortName: "통장증가", name: "(=) 통장 순증가 (도착)", delta: 30000, start: 0, end: 30000, kind: "total", actionId: "", gotoSlide: 6,
        explain: "기초 42,000에서 기말 72,000으로 한 해 동안 통장에 실제로 늘어난 3,000만 원입니다." }
    ],

    clients: [
      { id: "c1", name: "대원기계공업(주)", shortName: "대원기계", prev: 28000, end: 52000, delta: 24000,
        ask: "대표님, 대원기계공업 7월·9월분(3,800만 원)은 언제 입금받기로 하셨습니까? 이 두 건만 들어와도 통장이 두 배 넘게 늡니다." },
      { id: "c2", name: "세진자동화(주)", shortName: "세진자동화", prev: 22000, end: 38000, delta: 16000,
        ask: "세진자동화 8월분 1,600만 원이 131일째 미회수입니다. 분할 입금이나 어음 약속이 있으셨습니까?" },
      { id: "c3", name: "남부유압정공", shortName: "남부유압", prev: 18000, end: 29000, delta: 11000,
        ask: "남부유압정공 10월분 1,500만 원이 곧 90일을 넘깁니다. 이번 달 결제 예정일을 확인해 보시는 편이 좋겠습니다." },
      { id: "c4", name: "성호금형산업", shortName: "성호금형", prev: 14000, end: 19000, delta: 5000,
        ask: "성호금형산업은 전년보다 미수가 500만 원 늘었습니다. 10월 납품분 1,100만 원 검수가 끝났는지 확인이 필요합니다." },
      { id: "c5", name: "동양열교환기(주)", shortName: "동양열교환", prev: 16000, end: 13000, delta: -3000,
        ask: "동양열교환기는 30일 이내 정상 회전 중이며 전년보다 미수가 300만 원 줄었습니다. 모범 결제 거래처입니다." },
      { id: "c6", name: "보성공작기계", shortName: "보성공작", prev: 12000, end: 9000, delta: -3000,
        ask: "보성공작기계도 모두 30일 이내 정상 회수 흐름입니다. 현재 결제 조건을 그대로 유지하시면 됩니다." }
    ],

    vouchers: [
      { id: "AR-01", clientId: "c1", date: "2025-07-14", days: 170, age: "over90", item: "유압밸브 하우징 120개", amt: 19500 },
      { id: "AR-02", clientId: "c1", date: "2025-09-08", days: 114, age: "over90", item: "실린더 로드 가공품 80개", amt: 18500 },
      { id: "AR-03", clientId: "c1", date: "2025-11-18", days: 43, age: "31to60", item: "플랜지 브래킷 200개", amt: 14000 },
      { id: "AR-04", clientId: "c2", date: "2025-08-22", days: 131, age: "over90", item: "컨베이어 샤프트 60개", amt: 16000 },
      { id: "AR-05", clientId: "c2", date: "2025-10-15", days: 77, age: "61to90", item: "감속기 커버 90개", amt: 12000 },
      { id: "AR-06", clientId: "c2", date: "2025-12-05", days: 26, age: "le30", item: "구동 풀리 가공 50개", amt: 10000 },
      { id: "AR-07", clientId: "c3", date: "2025-10-04", days: 88, age: "61to90", item: "고압 매니폴드 블록 40개", amt: 15000 },
      { id: "AR-08", clientId: "c3", date: "2025-11-25", days: 36, age: "31to60", item: "피스톤 링 시트 150개", amt: 14000 },
      { id: "AR-09", clientId: "c4", date: "2025-10-28", days: 64, age: "61to90", item: "프레스 다이 플레이트 18개", amt: 11000 },
      { id: "AR-10", clientId: "c4", date: "2025-12-12", days: 19, age: "le30", item: "가이드 핀 세트 300개", amt: 8000 },
      { id: "AR-11", clientId: "c5", date: "2025-12-02", days: 29, age: "le30", item: "스테인리스 헤더 파이프 35개", amt: 7500 },
      { id: "AR-12", clientId: "c5", date: "2025-12-19", days: 12, age: "le30", item: "배플 플레이트 100개", amt: 5500 },
      { id: "AR-13", clientId: "c6", date: "2025-12-08", days: 23, age: "le30", item: "척 조우 정밀가공 40세트", amt: 5000 },
      { id: "AR-14", clientId: "c6", date: "2025-12-23", days: 8, age: "le30", item: "스핀들 칼라 80개", amt: 4000 }
    ],

    inventory: [
      { id: "inv1", name: "SUS304 환봉", kind: "원재료", cat: "raw", prev: 24000, end: 41000, delta: 17000, days: 142,
        note: "8월 단가 인상 우려로 4개월치 선매입. 2개월치 기준으로 줄이시면 현금이 풀립니다." },
      { id: "inv2", name: "AL6061 판재", kind: "원재료", cat: "raw", prev: 16000, end: 25000, delta: 9000, days: 98,
        note: "가을 발주 축소로 잔여 판재 적체. 내년 1분기 발주 전 재고 소진이 우선입니다." },
      { id: "inv3", name: "SCM415 합금강", kind: "원재료", cat: "raw", prev: 14000, end: 17000, delta: 3000, days: 52,
        note: "내년 1월 확정 수주분 정상 재고입니다." },
      { id: "inv4", name: "유압밸브 반제품", kind: "재공품", cat: "prod", prev: 18000, end: 26000, delta: 8000, days: 84,
        note: "대원기계공업 사양 변경 대기 중. 변경 도면 확정과 단가 정산을 서두르셔야 합니다." },
      { id: "inv5", name: "플랜지 가공 완제품", kind: "제품", cat: "prod", prev: 13000, end: 18000, delta: 5000, days: 118,
        note: "거래처 납기 연기 요청으로 창고 보관 중. 분할 출고·부분 청구를 권합니다." },
      { id: "inv6", name: "표준 브래킷·핀류", kind: "제품", cat: "prod", prev: 10000, end: 8000, delta: -2000, days: 24,
        note: "정기 출고로 정상 회전하고 있습니다." }
    ],

    equipment: [
      { id: "eq1", date: "2025-04-10", name: "중고 CNC 복합선반 (2호기)", vendor: "경인기계상사", cost: 18000, depr: 2700,
        note: "전액 현금 결제. 5년 정액법 가정 시 잔여 15,300은 자산으로 남습니다." },
      { id: "eq2", date: "2025-07-03", name: "3차원 접촉식 측정기", vendor: "삼진계측기", cost: 8000, depr: 800,
        note: "납품 불량률 축소용 품질 장비. 올해 비용은 6개월분 800만 반영되었습니다." },
      { id: "eq3", date: "2025-10-16", name: "절삭유 여과·집진 설비", vendor: "한일환경설비", cost: 4000, depr: 200,
        note: "공장 환경 개선 설비. 10월 설치로 올해 상각은 200입니다." }
    ],

    deprRows: [
      { date: "2025-12-31", desc: "기존 머시닝센터 1·2호기 상각", amt: 9500 },
      { date: "2025-12-31", desc: "기존 CNC 선반 1호기·연삭기 상각", amt: 4800 },
      { date: "2025-12-31", desc: "공장 지게차·화물차량 상각", amt: 2000 },
      { date: "2025-12-31", desc: "올해 신규 취득 설비 3건 상각", amt: 3700 }
    ],

    loanRows: [
      { date: "2025-03-25", desc: "시흥공단 시설자금 1분기 원금 상환", amt: -10000 },
      { date: "2025-06-25", desc: "시흥공단 시설자금 2분기 원금 상환", amt: -10000 },
      { date: "2025-09-25", desc: "시흥공단 시설자금 3분기 원금 상환", amt: -10000 },
      { date: "2025-12-26", desc: "시흥공단 시설자금 4분기 원금 상환 (잔액 120,000)", amt: -10000 }
    ],

    advRows: [
      { date: "2025-03-11", desc: "대표이사 계좌 이체 (경조사·현장 경비 미정산)", amt: -2500 },
      { date: "2025-06-04", desc: "법인 통장 현금 인출 (영수증 미제출)", amt: -3000 },
      { date: "2025-09-17", desc: "대표이사 계좌 이체 (추석 선물 대납 미정산)", amt: -2500 },
      { date: "2025-11-28", desc: "법인 통장 출금 (용도 미확인 · 누적 25,000)", amt: -2000 }
    ],

    taxRows: [
      { id: "r1", idx: 1, label: "법인세비용차감전순이익 (세전이익)", amt: 202000, signed: false, cls: "",
        title: "1. 장부상 세전이익 202,000천 원",
        summary: "매출 1,840,000에서 원가·판관비·이자를 뺀 장부상 세전 이익입니다.",
        lines: [
          ["영업이익", "212,000"],
          ["영업외손익 (이자비용 등)", "(10,000)"],
          ["법인세 차감 전 이익", "202,000"]
        ] },
      { id: "r2", idx: 2, label: "(+) 세무조정 가산 (비용 불인정 3건)", amt: 22000, signed: true, cls: "is-add",
        title: "2. 세무조정 가산 +22,000천 원 (예시)",
        summary: "세법 기준을 넘겼거나 증빙이 빠진 항목이 과세 대상에 더해집니다.",
        lines: [
          ["기업업무추진비 한도 초과 (예시)", "+10,000"],
          ["가지급금 관련 조정 (누적 25,000 기준)", "+7,000"],
          ["증빙 미비 경비 (현금·영수증 누락)", "+5,000"],
          ["세무조정 가산 합계", "+22,000"]
        ] },
      { id: "r3", idx: 3, label: "(-) 세무조정 차감 (전기 유보 추인)", amt: -4000, signed: true, cls: "is-ded",
        title: "3. 세무조정 차감 (4,000)천 원 (예시)",
        summary: "지난해 미리 세금을 냈던 유보 항목이 올해 실현되어 이익에서 뺍니다.",
        lines: [
          ["전기 유보 추인 (예시 가정)", "(4,000)"],
          ["세무조정 순가산 (22,000 − 4,000)", "+18,000"]
        ] },
      { id: "r4", idx: 4, label: "(=) 과세표준 (세금 매기는 기준)", amt: 220000, signed: false, cls: "is-sub",
        title: "4. 과세표준 220,000천 원",
        summary: "세무조정 순가산 때문에 장부 세전이익보다 1,800만 원 높아졌습니다.",
        lines: [
          ["세전이익", "202,000"],
          ["세무조정 순가산", "+18,000"],
          ["과세표준 합계", "220,000"]
        ] },
      { id: "r5", idx: 5, label: "예시 세율 산출(21,800) − 감면(1,800)", amt: 20000, signed: false, cls: "",
        title: "5. 법인세 결정세액 20,000천 원 (예시)",
        summary: "설명용 예시 세율(2억 이하 9% · 초과 19%) 적용 후 감면을 뺍니다.",
        lines: [
          ["2억 이하 구간 (200,000 × 9%)", "18,000"],
          ["2억 초과 구간 (20,000 × 19%)", "3,800"],
          ["중소기업 감면·공제 (예시)", "(1,800)"],
          ["법인세 결정세액 합계", "20,000"]
        ] },
      { id: "r6", idx: 6, label: "(+) 법인지방소득세 (법인세의 10%, 예시)", amt: 2000, signed: true, cls: "",
        title: "6. 법인지방소득세 +2,000천 원 (예시)",
        summary: "법인세 결정세액 20,000의 10%를 지자체에 별도로 신고·납부합니다(4월 말 기한).",
        lines: [
          ["법인세 결정세액", "20,000"],
          ["지방소득세율 (예시 10%)", "× 10%"],
          ["법인지방소득세 합계", "+2,000"]
        ] },
      { id: "r7", idx: 7, label: "(=) 연간 총 부담세액 (손익 반영)", amt: 22000, signed: false, cls: "is-total",
        title: "7. 연간 총 부담세액 22,000천 원",
        summary: "세전이익 202,000에서 이 22,000을 뺀 금액이 1장의 당기순이익 180,000입니다.",
        lines: [
          ["법인세 결정세액", "20,000"],
          ["법인지방소득세", "2,000"],
          ["연간 총 세액 (손익 반영)", "22,000"]
        ] },
      { id: "r8", idx: 8, label: "(-) 기납부(9,000) → 이번 3·4월 납부액", amt: 13000, signed: false, cls: "is-due",
        title: "8. 이번 3·4월 추가 납부 13,000천 원",
        summary: "지난해 8월 중간예납 등 9,000을 뺀 잔액입니다. 통장 72,000에서 확보하셔야 합니다.",
        lines: [
          ["3월 말 법인세 추가 납부", "11,000"],
          ["4월 말 지방소득세 납부", "2,000"],
          ["이번 추가 납부 합계", "13,000"]
        ] }
    ],

    actions: [
      { id: "act-ar-90", src: "2·3장 외상", title: "90일 넘긴 장기 미수금 우선 회수", amount: 54000,
        advice: "대원기계(3,800만)·세진자동화(1,600만) 90일 초과분 입금 일정을 이번 달 확정합니다." },
      { id: "act-ar-rule", src: "3장 외상", title: "거래처별 여신 한도와 결제 기한 통일", amount: 38000,
        advice: "61~90일 구간이 장기 연체로 넘어가지 않도록 출고 전 미수 잔액 확인 기준을 둡니다." },
      { id: "act-inv-raw", src: "2·4장 재고", title: "원재료 선매입 상한(2개월치) 설정", amount: 26000,
        advice: "환봉·판재처럼 단가 우려로 미리 사 두지 않도록 재고 상한을 2개월 소진량으로 맞춥니다." },
      { id: "act-inv-wip", src: "4장 재고", title: "사양 변경·납기 연기 품목 출하 정리", amount: 13000,
        advice: "반제품·완제품 적체분(1,300만 원)의 변경 단가 정산과 분할 출고를 거래처에 요청합니다." },
      { id: "act-capex-plan", src: "2·4장 기계", title: "설비 투자 시 현금·할부 비율 사전 점검", amount: 30000,
        advice: "1,000만 원 이상 설비는 일시 현금 결제 전 자금표와 정책자금 분할 조건을 먼저 따집니다." },
      { id: "act-loan-sched", src: "2장 대출", title: "시설자금 원금 상환과 월 자금표 연동", amount: 40000,
        advice: "분기마다 빠지는 대출 원금 1,000만 원을 손익과 별도로 월별 자금표에 미리 떼어 둡니다." },
      { id: "act-adv-clear", src: "2·5장 가지급금", title: "가지급금 정산 및 대표·법인 자금 분리", amount: 10000,
        advice: "현금 인출과 대납을 멈추고 누적 가지급금(2,500만 원)의 상여·배당 정리 계획을 세웁니다." },
      { id: "act-tax-proof", src: "5장 세금", title: "법인카드·적격증빙 기준 정리", amount: 15000,
        advice: "경조사·현장 경비 증빙 규칙을 경리와 맞춰 세무조정 가산(1,500만 원)을 내년엔 줄입니다." }
    ]
  };

  /* ==================== 깃발 상태 공유 (PH.keep + localStorage) ==================== */
  var flagState = { v: 1, t: 0, ids: [] };

  function cleanIds(arr) {
    var out = [], seen = {}, valid = {}, i, id;
    for (i = 0; i < DATA.actions.length; i++) { valid[DATA.actions[i].id] = true; }
    if (!arr || !arr.length) { return out; }
    for (i = 0; i < arr.length; i++) {
      id = String(arr[i]);
      if (valid[id] && !seen[id]) { seen[id] = true; out.push(id); }
    }
    return out;
  }

  function normFlagObj(o) {
    if (!o || typeof o !== "object") { return { v: 1, t: 0, ids: [] }; }
    return { v: 1, t: Number(o.t) || 0, ids: cleanIds(o.ids) };
  }

  function syncFlags(inject) {
    var kept = window.PH && PH.kept ? normFlagObj(PH.kept("flags", null)) : { v: 1, t: 0, ids: [] };
    var loc = inject ? normFlagObj(inject) : normFlagObj(shGet("flags", null));
    var chosen = (loc.t >= kept.t) ? loc : kept;
    if (inject) {
      chosen = normFlagObj(inject);
      shSet("flags", chosen);
      if (window.PH && PH.keep) { PH.keep("flags", chosen); }
    } else if (kept.t > loc.t && kept.t > 0) {
      shSet("flags", kept);
    }
    flagState = chosen;
    updateHeaderBadge();
    return flagState;
  }

  function keepFlags() {
    if (window.PH && PH.keep && flagState.t > 0) { PH.keep("flags", flagState); }
  }

  function toggleFlag(actionId) {
    var ids = flagState.ids.slice(0), idx = ids.indexOf(actionId);
    if (idx >= 0) { ids.splice(idx, 1); } else { ids.push(actionId); }
    var next = { v: 1, t: Math.max(Date.now(), flagState.t + 1), ids: cleanIds(ids) };
    flagState = next;
    shSet("flags", next);
    if (window.PH && PH.keep) { PH.keep("flags", next); }
    updateHeaderBadge();
    return flagState;
  }

  function clearFlags() {
    flagState = { v: 1, t: 0, ids: [] };
    shDel("flags");
    if (window.PH && PH.keep) { PH.keep("flags", null); }
    updateHeaderBadge();
    return flagState;
  }

  function hasFlag(id) { return flagState.ids.indexOf(id) >= 0; }
  function getFlags() { return flagState.ids.slice(0); }

  function updateHeaderBadge() {
    var btn = document.getElementById("hdr-flags");
    if (!btn) { return; }
    var n = flagState.ids.length;
    btn.textContent = "깃발 " + n + "건 → 6장";
    if (n > 0) { btn.classList.add("has-flag"); } else { btn.classList.remove("has-flag"); }
  }

  function findClient(id) {
    var i;
    for (i = 0; i < DATA.clients.length; i++) { if (DATA.clients[i].id === id) { return DATA.clients[i]; } }
    return null;
  }

  function findAction(id) {
    var i;
    for (i = 0; i < DATA.actions.length; i++) { if (DATA.actions[i].id === id) { return DATA.actions[i]; } }
    return null;
  }

  /* ==================== 전수 검산 및 배치 감사 도우미 ==================== */
  function sumBy(arr, fn) {
    var s = 0, i;
    for (i = 0; i < arr.length; i++) { s += fn(arr[i]); }
    return s;
  }

  function auditData() {
    var wf = DATA.netIncome + sumBy(DATA.steps.slice(1, 7), function (x) { return x.delta; });
    var arPrev = sumBy(DATA.clients, function (c) { return c.prev; });
    var arEnd = sumBy(DATA.clients, function (c) { return c.end; });
    var arDelta = sumBy(DATA.clients, function (c) { return c.delta; });
    var arVouch = sumBy(DATA.vouchers, function (v) { return v.amt; });
    var invPrev = sumBy(DATA.inventory, function (x) { return x.prev; });
    var invEnd = sumBy(DATA.inventory, function (x) { return x.end; });
    var invDelta = sumBy(DATA.inventory, function (x) { return x.delta; });
    var eqCost = sumBy(DATA.equipment, function (x) { return x.cost; });
    var eqDepr = sumBy(DATA.equipment, function (x) { return x.depr; });
    var deprSum = sumBy(DATA.deprRows, function (x) { return x.amt; });
    var loanSum = sumBy(DATA.loanRows, function (x) { return x.amt; });
    var advSum = sumBy(DATA.advRows, function (x) { return x.amt; });
    var taxBase = 202000 + 22000 - 4000;
    var taxTot = 20000 + 2000;
    var taxDue = taxTot - 9000;
    var ok = (wf === 30000) && (arPrev === 110000) && (arEnd === 160000) && (arDelta === 50000) &&
             (arVouch === 160000) && (invPrev === 95000) && (invEnd === 135000) && (invDelta === 40000) &&
             (eqCost === 30000) && (eqDepr === 3700) && (deprSum === 20000) && (loanSum === -40000) &&
             (advSum === -10000) && (taxBase === 220000) && (taxTot === 22000) && (taxDue === 13000);
    return (ok ? "ok" : "FAIL") + ":wf=" + wf + ",ar=" + arEnd + "/" + arDelta +
           ",inv=" + invEnd + "/" + invDelta + ",eq=" + eqCost + ",depr=" + deprSum +
           ",loan=" + loanSum + ",adv=" + advSum + ",tax=" + taxTot + "/" + taxDue;
  }

  function auditLayout() {
    var ov = (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720);
    var root = document.querySelector(".sheet") || document.body;
    var all = root.querySelectorAll("*");
    var small18 = 0, clip = 0, i, el, cs, j, hasText, nw;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.offsetParent === null) { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-editbar, .ph-hint, .ph-shade")) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.replace(/\s+/g, "").length > 0) {
          hasText = true;
          break;
        }
      }
      if (hasText && !(el.closest && el.closest(".is-meta"))) {
        if (parseFloat(cs.fontSize) < 17.5) { small18++; }
      }
      nw = (cs.whiteSpace === "nowrap" || el.tagName === "TD" || el.tagName === "TH");
      if (nw && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
        clip++;
      }
    }
    return "overflow=" + ov + ";small18=" + small18 + ";clip=" + clip;
  }

  window.D85 = {
    DATA: DATA,
    fmt: fmt,
    fmtSigned: fmtSigned,
    comma: comma,
    esc: esc,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    syncFlags: syncFlags,
    keepFlags: keepFlags,
    toggleFlag: toggleFlag,
    clearFlags: clearFlags,
    hasFlag: hasFlag,
    getFlags: getFlags,
    findClient: findClient,
    findAction: findAction,
    updateHeaderBadge: updateHeaderBadge,
    auditData: auditData,
    auditLayout: auditLayout
  };
}(window, document));
