/* 덱 036 공통 자료·계산·확인 도우미 */
(function () {
  var DATA = {
    meta: {
      date: "2026.12.14",
      presenter: "강도윤",
      paper: "현장일보",
      notice: "이 덱의 인물, 회사, 운영 수치는 지어낸 예시입니다."
    },
    years: [
      {
        year: 2018, issue: "제1호", career: 1, company: "청솔로지스", type: "상온 3PL",
        vol: 1500, volShort: "1.5천", role: "운영 사원", staff: 8,
        headline: "수기 송장 폐지, 마감 40분 당겨",
        body: "바코드 스캔 검수를 도입해 수기 대조를 없앴습니다. 오후 5시 마감 지연이 주 4회에서 0회로 줄었습니다.",
        kpi: "마감 지연 주 4회→0회",
        corr: "포장대만 늘리면 빨라질 줄 알고 집품 동선을 방치해 병목이 남았습니다.",
        fc: "수기 검수가 무너지는 시점입니다. 바코드 스캔부터 세워야 합니다."
      },
      {
        year: 2019, issue: "제2호", career: 2, company: "청솔로지스", type: "상온 3PL",
        vol: 3500, volShort: "3.5천", role: "출고 주임", staff: 18,
        headline: "구역 재배치로 보행 31% 감축",
        body: "출고 상위 20% 품목을 포장대 15m 안으로 옮겼습니다. 시간당 집품이 62건에서 88건으로 늘었습니다.",
        kpi: "시간당 집품 62→88건",
        corr: "성수기 단기 인력 12명을 교육 없이 투입해 포장 파손이 2배 늘었습니다.",
        fc: "3천 건을 넘으면 작업자 보행 거리가 인건비를 잠식하기 시작합니다."
      },
      {
        year: 2020, issue: "제3호", career: 3, company: "청솔로지스", type: "상온 3PL",
        vol: 7000, volShort: "7천", role: "출고 파트장", staff: 34,
        headline: "물량 2배 폭증, 출고율 98.4%",
        body: "합포장 전용 라인을 분리하고 오후 2시 중간 마감을 신설했습니다. 연말 성수기에도 당일 출고율 98.4%를 지켰습니다.",
        kpi: "당일 출고율 98.4%",
        corr: "재고 실사를 월 1회로 미루다 전산과 실물 차이 420건이 한꺼번에 터졌습니다.",
        fc: "7천 건부터는 합포장 병목과 재고 오차가 한꺼번에 올라옵니다."
      },
      {
        year: 2021, issue: "제4호", career: 4, company: "물결프레시", type: "냉장 새벽",
        vol: 5000, volShort: "5천", role: "센터 팀장", staff: 26,
        headline: "새벽배송 정시율 99.1% 달성",
        body: "1차 이직 후 신설 김포 냉장센터를 맡았습니다. 온도 구역별 보냉재 기준을 표준화해 정시 출차율 99.1%를 만들었습니다.",
        kpi: "정시 출차율 99.1%",
        corr: "출차 마감만 맞추다 보냉재를 과투입해 건당 부자재비가 180원 뛰었습니다.",
        fc: "초기 센터는 물량 확대보다 마감 리듬과 표준 고정이 먼저입니다."
      },
      {
        year: 2022, issue: "제5호", career: 5, company: "물결프레시", type: "냉장 새벽",
        vol: 10000, volShort: "1만", role: "센터 팀장", staff: 52,
        headline: "일 1만 돌파, 냉장 반품 42%↓",
        body: "피킹 카트에 온도 검수표를 붙이고 2교대 인계 절차를 굳혔습니다. 해동·누수 반품률을 1.9%에서 1.1%로 낮췄습니다.",
        kpi: "냉장 반품 1.9%→1.1%",
        corr: "1만 건 돌파 직후 야간 조장 권한을 나누지 않아 병목 판단이 30분씩 늦었습니다.",
        fc: "1만 건은 팀장 한 명이 현장을 눈으로 보는 마지막 경계입니다."
      },
      {
        year: 2023, issue: "제6호", career: 6, company: "물결프레시", type: "냉장 새벽",
        vol: 15000, volShort: "1.5만", role: "운영 실장", staff: 78,
        headline: "오출고 0.09%, 81% 감축",
        body: "바코드 2단계 대조와 중량 검수대를 합포장 구간에 붙였습니다. 월 오출고 건수가 1,872건에서 351건으로 줄었습니다.",
        kpi: "오출고 0.48%→0.09%",
        corr: "자동 분류기 가동을 석 달 앞당기다 유지보수 계약이 비어 이틀 멈췄습니다.",
        fc: "1.5만 건에선 오출고 0.1%가 큰 비용이 됩니다."
      },
      {
        year: 2024, issue: "제7호", career: 7, company: "가람풀필먼트", type: "종합 자동화",
        vol: 10000, volShort: "1만", role: "센터장", staff: 48,
        headline: "이천 2센터 60일 만에 안정화",
        body: "2차 이직 후 자동화 설비 센터를 열었습니다. 설비 가동 전 수동 우회 동선을 먼저 설계해 개소 60일 만에 안정화했습니다.",
        kpi: "개소 60일 안정화",
        corr: "설비사 권장 배치만 믿고 반품 검수대를 구석에 둬 역물류가 3주 밀렸습니다.",
        fc: "설비보다 반품·예외 우회 동선부터 깔아야 합니다."
      },
      {
        year: 2025, issue: "제8호", career: 8, company: "가람풀필먼트", type: "종합 자동화",
        vol: 20000, volShort: "2만", role: "센터장", staff: 96,
        headline: "일 2만 체제, 건당 비용 19%↓",
        body: "다품종 소량과 단품 대량을 웨이브로 갈라 컨베이어 가동률을 84%로 올렸습니다. 건당 처리비를 1,420원에서 1,150원으로 낮췄습니다.",
        kpi: "건당 처리비 1,420→1,150원",
        corr: "택배사 1곳에 물량 80%를 몰아 주다 파업 이틀간 출고 6,400건이 묶였습니다.",
        fc: "2만 건부터는 웨이브 설계와 복수 택배 분산이 성패를 가릅니다."
      },
      {
        year: 2026, issue: "제9호", career: 9, company: "가람풀필먼트", type: "종합 자동화",
        vol: 30000, volShort: "3만", role: "운영 본부장", staff: 142,
        headline: "2센터 통합, 일 3만 건 무중단",
        body: "1·2센터 재고를 실시간 연동해 주문 쏠림을 자동 배분했습니다. 일 3만 건 성수기에도 마감 지연 0회를 기록했습니다.",
        kpi: "2센터 통합 · 지연 0회",
        corr: "본부 보고 지표 18개를 한꺼번에 돌리다 현장 조장이 핵심 3지표를 놓쳤습니다.",
        fc: "3만 건은 센터 간 재고 배분과 핵심 지표 단순화의 싸움입니다."
      }
    ],
    ticks: [
      { idx: 0, label: "1천 미만", yrLabel: "미경험", vol: 800, years: [2018], oob: "low" },
      { idx: 1, label: "1.5천", yrLabel: "2018", vol: 1500, years: [2018], oob: "" },
      { idx: 2, label: "3.5천", yrLabel: "2019", vol: 3500, years: [2019], oob: "" },
      { idx: 3, label: "5천", yrLabel: "2021", vol: 5000, years: [2021], oob: "" },
      { idx: 4, label: "7천", yrLabel: "2020", vol: 7000, years: [2020], oob: "" },
      { idx: 5, label: "1만", yrLabel: "22·24", vol: 10000, years: [2022, 2024], oob: "" },
      { idx: 6, label: "1.5만", yrLabel: "2023", vol: 15000, years: [2023], oob: "" },
      { idx: 7, label: "2만", yrLabel: "2025", vol: 20000, years: [2025], oob: "" },
      { idx: 8, label: "3만", yrLabel: "2026", vol: 30000, years: [2026], oob: "" },
      { idx: 9, label: "4만+", yrLabel: "미경험", vol: 40000, years: [2026], oob: "high" }
    ],
    extras: [
      {
        idx: 0, no: "호외 1호", date: "2021.02", tab: "호외 1호 · 2021.02 · 청솔→물결",
        move: "청솔로지스 → 물결프레시", volTag: "7,000→5,000건 (감소 감수)", volProbe: "7000->5000",
        numTitle: "두고 온 숫자 셋",
        headline: "상온 3PL 마감 98.4%를 남기고 새벽배송으로 옮기다",
        reason: "상온 단품 운영 체계를 마쳤고, 온도·시간 제약이 가장 빡빡한 콜드체인 현장을 처음부터 세워 보고 싶었습니다.",
        handover: "후임 파트장 2명 육성 및 순환 실사 매뉴얼 14종을 이관해 마감 체계를 남겼습니다.",
        metrics: [
          { k: "당일 출고율", v: "98.4%", s: "2020년 연말 성수기 기준" },
          { k: "시간당 집품", v: "88건 (+42%)", s: "재배치 전 62건 대비" },
          { k: "일 출고 규모", v: "1.5천→7천건", s: "3년간 4.7배 확대" }
        ],
        arcFrom: 2, arcTo: 3
      },
      {
        idx: 1, no: "호외 2호", date: "2024.01", tab: "호외 2호 · 2024.01 · 물결→가람",
        move: "물결프레시 → 가람풀필먼트", volTag: "15,000→10,000건 (감소 감수)", volProbe: "15000->10000",
        numTitle: "두고 온 숫자 셋",
        headline: "오출고 0.09%를 굳히고 자동화 센터 설계로 옮기다",
        reason: "인력 중심 운영의 한계를 1.5만 건에서 겪었고, 자동화 설비와 멀티 카테고리 동선을 직접 깔아 보고 싶었습니다.",
        handover: "2교대 조장 체계와 검수 표준을 이관한 뒤 6개월간 오출고율 0.10% 이하가 유지됐습니다.",
        metrics: [
          { k: "오출고율", v: "0.09% (-81%)", s: "개선 전 0.48% 대비" },
          { k: "정시 출차율", v: "99.1%", s: "김포 냉장센터 기준" },
          { k: "일 출고 규모", v: "5천→1.5만건", s: "신설 센터 3배 성장" }
        ],
        arcFrom: 5, arcTo: 6
      },
      {
        idx: 2, no: "호외 3호", date: "2026.12", tab: "호외 3호 · 2026.12 · 가람→귀사",
        move: "가람풀필먼트 → 귀사 (이번 지원)", volTag: "30,000건 → 귀사 운영 총괄", volProbe: "30000->귀사",
        numTitle: "두고 가는 숫자 셋",
        headline: "2센터 3만 건 통합을 마치고 성장 변곡점에 서다",
        reason: "1,500건부터 3만 건까지 구간마다 터지는 병목을 모두 겪었습니다. 다음 성장을 앞둔 귀사에서 시행착오 1년을 줄여 드리겠습니다.",
        handover: "핵심 3지표 대시보드와 센터장 2인 대행 체계가 이미 가동 중이라 공백이 생기지 않습니다.",
        metrics: [
          { k: "일 통합 출고", v: "30,000건", s: "1·2센터 실시간 연동" },
          { k: "건당 처리비", v: "1,150원 (-19%)", s: "이전 1,420원 대비 절감" },
          { k: "성수기 마감 지연", v: "0회", s: "2026년 2센터 통합 기준" }
        ],
        arcFrom: 8, arcTo: 8
      }
    ],
    fixes: {
      monthlyOrders: 390000,
      unitLoss: 14500,
      investMan: 3300,
      items: [
        { idx: 0, name: "① 유사 상품 격리 + 바코드 2단계 대조", cause: "유사 상품 오집품", before: 972, after: 162 },
        { idx: 1, name: "② 합포장 중량 검수대 6대 설치", cause: "합포장 누락·혼입", before: 612, after: 135 },
        { idx: 2, name: "③ 마감 30분 컷오프 + 자동 송장 매칭", cause: "송장 뒤바뀜", before: 288, after: 54 }
      ]
    },
    corrections: [
      {
        id: 1, badge: "정정 ① · 2020년 · 청솔로지스 · 일 7천",
        title: "월 1회 재고 실사를 고집하다",
        mistake: "물량 늘리기에 매달려 재고 실사를 월 1회로 미뤘습니다. 연말 성수기에 전산과 실물 차이 420건이 한꺼번에 터져 출고가 14시간 밀렸습니다.",
        rule: "전체 실사를 없애고 회전율 상위 20% 품목은 매일 20분 순환 실사로 바꿨습니다.",
        resultMain: "재고 정확도 96.2% → 99.6%",
        resultSub: "월 실사 야근 24시간 → 0시간"
      },
      {
        id: 2, badge: "정정 ② · 2023년 · 물결프레시 · 일 1.5만",
        title: "유지보수 없이 설비를 앞당기다",
        mistake: "성수기 전 성과를 내려고 자동 분류기 가동을 석 달 앞당겼습니다. 예비 부품과 유지보수 계약이 비어 이틀 멈추고 인력 28명을 긴급 투입했습니다.",
        rule: "착공 전 수동 우회 동선 점검표와 4시간 내 현장 출동 계약을 필수 조건으로 못 박았습니다.",
        resultMain: "설비 복구 48시간 → 35분",
        resultSub: "2024년 이천 2센터 개소 60일 안정화"
      },
      {
        id: 3, badge: "정정 ③ · 2025년 · 가람풀필먼트 · 일 2만",
        title: "단가 때문에 택배사 한 곳에 몰다",
        mistake: "건당 45원을 아끼려고 주력 택배사 한 곳에 물량 80%를 몰아 주었습니다. 터미널 파업 이틀간 6,400건이 묶여 긴급 비용 1,840만 원을 썼습니다.",
        rule: "단일 택배사 비중 상한을 55%로 잠그고, 보조 택배사 2곳과 상시 송장 연동(최소 15%)을 유지했습니다.",
        resultMain: "지연 적체 6,400건 → 0건",
        resultSub: "폭설·지연 두 차례 모두 무적체 유지"
      }
    ],
    plan90: [
      {
        id: 1, period: "1~30일 · 현장 실측",
        title: "보고서보다 마감 1시간 현장을 봅니다",
        lead: "90일 최우선 예정 — 마감 1시간 현장 병목 실측부터 착수",
        sub: "면접에서 1순위로 짚어 주신 현장 병목 실측을 첫 달 머리기사 과제로 올렸습니다.",
        items: [
          "작업자 시간당 집품 수와 동선 병목 실측",
          "마감 30분 전 미출고 잔량 추이 확인",
          "최근 30일 오출고 원인 상위 3종 분해"
        ]
      },
      {
        id: 2, period: "31~60일 · 재고·예외 고정",
        title: "반품과 상위 20% 재고부터 잠급니다",
        lead: "90일 최우선 예정 — 반품 동선과 상위 20% 재고부터 고정",
        sub: "면접에서 1순위로 짚어 주신 재고 정확도와 반품 예외 동선을 첫 머리기사 과제로 올렸습니다.",
        items: [
          "회전 상위 20% 일일 20분 순환 실사 정착",
          "반품 검수·재입고 우회 동선 분리 배치",
          "단기 인력 1일 차 표준 점검표 적용"
        ]
      },
      {
        id: 3, period: "61~90일 · 지표·안전망",
        title: "현장 지표 셋과 복수 택배망을 세웁니다",
        lead: "90일 최우선 예정 — 핵심 3지표와 복수 택배 안전망 구축",
        sub: "면접에서 1순위로 짚어 주신 지표 단순화와 복수 택배 안전망을 첫 머리기사 과제로 올렸습니다.",
        items: [
          "조장용 일일 핵심 지표 3종만 남겨 운영",
          "주력 택배사 비중 상한 55% 분산 계약",
          "설비 멈춤 대비 수동 우회 모의 훈련"
        ]
      }
    ],
    questions: [
      {
        id: 1, tag: "병목",
        q: "내년 성수기에 가장 걱정하시는 병목은 집품 속도, 오출고, 택배 출차 가운데 어느 쪽입니까?",
        why: "첫 30일에 어느 구간부터 손을 대야 하는지 우선순위가 달라집니다."
      },
      {
        id: 2, tag: "권한",
        q: "운영 총괄이 단기 인력 투입, 택배사 물량 배분, 설비 보수 예산을 어디까지 현장에서 바로 결정할 수 있습니까?",
        why: "일 1만 건 이상에서는 결재 대기 2시간이 당일 마감 실패로 이어집니다."
      },
      {
        id: 3, tag: "합격선",
        q: "입사 90일 뒤 오늘의 빈 머리기사 자리에 딱 한 줄의 숫자를 올린다면, 어떤 숫자를 보고 싶으십니까?",
        why: "제 기준의 개선이 아니라 회사가 진짜 필요로 하는 결과에 첫 석 달을 맞추겠습니다."
      }
    ]
  };

  function getYear(y) {
    for (var i = 0; i < DATA.years.length; i++) {
      if (DATA.years[i].year === y) return DATA.years[i];
    }
    return DATA.years[0];
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function calcRange(nowTick, nextTick, dup10k) {
    var nt = Math.max(0, Math.min(9, nowTick | 0));
    var xt = Math.max(nt, Math.min(9, nextTick | 0));
    var d10 = (dup10k === 2024) ? 2024 : 2022;
    var minVol = Math.max(1500, Math.min(30000, DATA.ticks[nt].vol));
    var maxVol = Math.max(1500, Math.min(30000, DATA.ticks[xt].vol));
    var matched = [];
    for (var i = 0; i < DATA.years.length; i++) {
      var item = DATA.years[i];
      if (item.vol >= minVol && item.vol <= maxVol) {
        matched.push(item);
      }
    }
    matched.sort(function (a, b) {
      if (a.vol !== b.vol) return a.vol - b.vol;
      if (a.vol === 10000) {
        if (a.year === d10) return -1;
        if (b.year === d10) return 1;
      }
      return a.year - b.year;
    });
    var oob = "none";
    if (nt === 0 && xt === 9) oob = "both";
    else if (xt === 9) oob = "high";
    else if (nt === 0) oob = "low";

    var slots;
    var n = matched.length;
    if (xt === 9) {
      if (n >= 2) {
        slots = [
          { kind: "year", period: "1~4개월 · 도입", item: matched[0] },
          { kind: "year", period: "5~8개월 · 한계", item: matched[n - 1] },
          { kind: "oob", period: "9~12개월 · 상한 초과", item: null }
        ];
      } else {
        slots = [
          { kind: "year", period: "1~4개월 · 최대 경험", item: matched[0] },
          { kind: "oob", period: "5~12개월 · 상한 초과", item: null },
          { kind: "empty", period: "상한 안내", item: null }
        ];
      }
    } else if (n === 1) {
      slots = [
        { kind: "year", period: "현재 물량 기준", item: matched[0] },
        { kind: "empty", period: "5~8개월 · 대기", item: null },
        { kind: "empty", period: "9~12개월 · 대기", item: null }
      ];
    } else if (n === 2) {
      slots = [
        { kind: "year", period: "1~6개월 · 도입", item: matched[0] },
        { kind: "year", period: "7~12개월 · 목표", item: matched[1] },
        { kind: "empty", period: "구간 요약", item: null }
      ];
    } else {
      slots = [
        { kind: "year", period: "1~4개월 · 도입", item: matched[0] },
        { kind: "year", period: "5~8개월 · 변곡", item: matched[Math.floor((n - 1) / 2)] },
        { kind: "year", period: "9~12개월 · 목표", item: matched[n - 1] }
      ];
    }
    var has10k = false;
    for (var j = 0; j < matched.length; j++) {
      if (matched[j].vol === 10000) { has10k = true; break; }
    }
    return { now: nt, next: xt, dup10k: d10, matched: matched, slots: slots, oob: oob, has10k: has10k };
  }

  function calcFix(fixes) {
    var items = DATA.fixes.items;
    var baseTotal = 0;
    var curTotal = 0;
    var counts = [];
    for (var i = 0; i < items.length; i++) {
      baseTotal += items[i].before;
      var c = fixes[i] ? items[i].after : items[i].before;
      curTotal += c;
      counts.push(c);
    }
    var rate = (curTotal / DATA.fixes.monthlyOrders) * 100;
    var reduced = baseTotal - curTotal;
    var pct = (reduced / baseTotal) * 100;
    var lossMan = Math.round((curTotal * DATA.fixes.unitLoss) / 10000);
    var baseLossMan = Math.round((baseTotal * DATA.fixes.unitLoss) / 10000);
    var saveMan = Math.round((reduced * DATA.fixes.unitLoss) / 10000);
    var payback = saveMan > 0 ? (DATA.fixes.investMan / saveMan).toFixed(1) : "";
    return {
      counts: counts,
      baseTotal: baseTotal,
      total: curTotal,
      rateStr: rate.toFixed(2) + "%",
      pctStr: pct.toFixed(1) + "%",
      lossMan: lossMan,
      baseLossMan: baseLossMan,
      saveMan: saveMan,
      payback: payback
    };
  }

  function trans(fn) {
    if (typeof document.startViewTransition === "function" && (!window.PH || !PH.still())) {
      try {
        document.startViewTransition(fn);
        return;
      } catch (e) {}
    }
    fn();
  }

  function byAttr(sel, attr, val) {
    var list = document.querySelectorAll(sel);
    var target = String(val);
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute(attr) === target) return list[i];
    }
    return null;
  }

  function closest(el, sel) {
    if (!el || el.nodeType !== 1) {
      el = el && el.parentNode ? el.parentNode : null;
    }
    if (!el) return null;
    if (el.closest) return el.closest(sel);
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var m = cur.matches || cur.msMatchesSelector || cur.webkitMatchesSelector;
      if (m && m.call(cur, sel)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function tap(sel, attr, val) {
    var el = (arguments.length >= 3) ? byAttr(sel, attr, val) : document.querySelector(sel);
    if (!el) return false;
    if (typeof el.click === "function") {
      el.click();
      return true;
    }
    var ev;
    try {
      ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    } catch (e) {
      ev = document.createEvent("MouseEvent");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    el.dispatchEvent(ev);
    return true;
  }

  function fire(name) {
    var ev;
    try {
      ev = new Event(name);
    } catch (e) {
      ev = document.createEvent("Event");
      ev.initEvent(name, true, false);
    }
    window.dispatchEvent(ev);
    return true;
  }

  function clickAt(sel, x, y) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) return false;
    var ev;
    try {
      ev = new MouseEvent("click", { bubbles: true, cancelable: true, clientX: x, clientY: y });
    } catch (e) {
      ev = document.createEvent("MouseEvent");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, x, y, false, false, false, false, 0, null);
    }
    el.dispatchEvent(ev);
    return true;
  }

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function countSmallText() {
    var root = document.querySelector(".np-page") || document.body;
    var all = root.querySelectorAll("*");
    var count = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList && el.classList.contains("np-folio-orn")) continue;
      if (closest(el, ".np-folio-orn")) continue;
      if (closest(el, "[hidden]")) continue;
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) count++;
    }
    return count;
  }

  function checkOverlap(selectorPairs) {
    var bad = 0;
    for (var i = 0; i < selectorPairs.length; i++) {
      var a = document.querySelector(selectorPairs[i][0]);
      var b = document.querySelector(selectorPairs[i][1]);
      if (!a || !b) continue;
      var ca = window.getComputedStyle(a);
      var cb = window.getComputedStyle(b);
      if (ca.display === "none" || cb.display === "none") continue;
      var ra = a.getBoundingClientRect();
      var rb = b.getBoundingClientRect();
      if (ra.width === 0 || rb.width === 0) continue;
      var ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      var oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ox > 1 && oy > 1) bad++;
    }
    return bad;
  }

  window.D36 = {
    DATA: DATA,
    getYear: getYear,
    fmt: fmt,
    calcRange: calcRange,
    calcFix: calcFix,
    trans: trans,
    byAttr: byAttr,
    closest: closest,
    tap: tap,
    fire: fire,
    clickAt: clickAt,
    checkOverflow: checkOverflow,
    countSmallText: countSmallText,
    checkOverlap: checkOverlap,
    probe: function () { return ""; },
    zero: function () {},
    go: function () {}
  };
})();
