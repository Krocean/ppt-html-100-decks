(function () {
  var DATA = {
    loan: 8000,
    equity: 3000,
    deposit: 4200,
    capex: 5000,
    cash0: 1800,
    capMembers: 140,
    rateMo: 0.004,
    grace: 4,
    term: 36,
    base: { price: 22, newPerMo: 18, retain: 74, instPct: 35, fixed: 780 },
    specs: [
      { key: "price", label: "월 평균 객단가", unit: "만 원", shortUnit: "만", min: 14, max: 28, step: 1, dir: "down",
        baseText: "22만 원", limitText: "17만 원 이하", marginText: "−5만 원 (−22.7%)",
        safeDetail: "월 평균 객단가가 22만 원에서 18만 원까지 내려도 7개월째 잔고 +3만 원으로 버팁니다. 17만 원부터 6개월째에 0 아래로 꺾여 8개월째 (276)만 원이 됩니다.",
        evActual: "3년차 평균 23.1만 원", evAdopt: "22.0만 원", evGap: "−1.1만 원 낮춤",
        evSource: "1호점 3년차(25.12~26.11) 월별 평균 23.1만 원에서 개업 할인 폭을 빼고 22만 원으로 낮췄습니다.",
        evNote: "그룹 6:1 월 18만 원과 개인 1:1 월 42만 원의 1호점 실제 혼합 비중(78:22) 기준입니다.",
        evTip: "1호점 최근 12개월 객단가: 22.7~23.5만 원, 평균 23.1만 원",
        evSeries: [22.7, 22.8, 22.9, 23.0, 23.0, 23.1, 23.2, 23.2, 23.2, 23.3, 23.4, 23.5],
        evMin: 20, evMax: 26, evTicks: [20, 22, 24, 26], evActualNum: 23.1 },
      { key: "newPerMo", label: "월 신규 등록", unit: "명", shortUnit: "명", min: 8, max: 26, step: 1, dir: "down",
        baseText: "18명", limitText: "14명 이하", marginText: "−4명 (−22.2%)",
        safeDetail: "월 신규가 18명에서 15명으로 줄어도 7개월째 잔고 +30만 원으로 상환합니다. 14명 이하부터 6개월째 0 아래로 내려가 8개월째 (299)만 원이 됩니다.",
        evActual: "최근 1년 평균 19.8명", evAdopt: "18명", evGap: "−1.8명 낮춤",
        evSource: "1호점 최근 12개월 평균 19.8명(2~3년차 19.5명)보다 1.8명 낮춘 18명을 적용했습니다.",
        evNote: "2호점 배후 아파트가 1호점보다 49.0% 많지만 초기 인지도 공백을 감안해 보수적으로 잡았습니다.",
        evTip: "1호점 최근 12개월 신규: 최저 16명(12월), 최대 24명(3월), 평균 19.8명",
        evSeries: [16, 17, 18, 24, 23, 22, 21, 20, 19, 20, 19, 18],
        evMin: 12, evMax: 28, evTicks: [12, 16, 20, 24, 28], evActualNum: 19.8 },
      { key: "retain", label: "재등록률 (2개월)", unit: "%", shortUnit: "%", min: 46, max: 88, step: 1, dir: "down",
        baseText: "74%", limitText: "54% 이하", marginText: "−20%p",
        safeDetail: "재등록률이 60%까지 떨어져도 7개월째 최저 +288만 원으로 갚습니다. 55%까지 버티며 54% 이하부터 9개월째에 0 아래로 꺾입니다.",
        evActual: "최근 1년 평균 78.1%", evAdopt: "74%", evGap: "겨울 최저 채택",
        evSource: "1호점 최근 1년 평균 78.1%가 아니라 겨울 비수기 최저치(2025년 1월·2026년 1월 74%)를 그대로 썼습니다.",
        evNote: "2개월 주기 기준 월 이탈률 13%(유지율 87%)로 환산해 모든 달에 동일하게 적용했습니다.",
        evTip: "1호점 최근 12개월 재등록률: 최저 74%(1월), 최대 80%(4·9월), 평균 78.1%",
        evSeries: [75, 74, 76, 79, 80, 79, 79, 78, 79, 80, 79, 79],
        evMin: 68, evMax: 84, evTicks: [68, 72, 76, 80, 84], evActualNum: 78.1 },
      { key: "instPct", label: "강사료 비율", unit: "%", shortUnit: "%", min: 25, max: 55, step: 1, dir: "up",
        baseText: "35%", limitText: "47% 이상", marginText: "+12%p",
        safeDetail: "강사료가 매출의 35%에서 46%까지 올라도 7개월째 잔고 +75만 원으로 버팁니다. 47% 이상부터 7개월째 (14)만 원으로 부족해집니다.",
        evActual: "최근 1년 평균 33.8%", evAdopt: "35%", evGap: "+1.2%p 높임",
        evSource: "1호점 최근 1년 평균 33.8%(월별 32.6%~35.1%)의 상단 구간인 35%를 비용으로 넉넉히 잡았습니다.",
        evNote: "초기 반 정원이 덜 찰 때 수업당 강사료 비중이 높아지는 구간을 미리 반영했습니다.",
        evTip: "1호점 최근 12개월 강사료율: 최저 32.6%, 최대 35.1%, 평균 33.8%",
        evSeries: [34.8, 35.1, 34.4, 32.8, 32.6, 33.0, 33.4, 33.8, 33.6, 33.5, 33.8, 34.2],
        evMin: 30, evMax: 38, evTicks: [30, 32, 34, 36, 38], evActualNum: 33.8 },
      { key: "fixed", label: "월 고정비", unit: "만 원", shortUnit: "만", min: 580, max: 1080, step: 10, dir: "up",
        baseText: "780만 원", limitText: "930만 원 이상", marginText: "+150만 원 (+19.2%)",
        safeDetail: "월 고정비가 780만 원에서 920만 원까지 늘어도 6개월째 +7만 원으로 버팁니다. 930만 원 이상부터 6개월째 (53)만 원으로 0 아래입니다.",
        evActual: "2호점 환산 775만 원", evAdopt: "780만 원", evGap: "+5만 원 여유",
        evSource: "1호점 34평 실비 640만 원에 2호점 42평 임대차액(+80만)과 전담 팀장 급여(+60만)를 더했습니다.",
        evNote: "임대료 300 · 관리·공과 80 · 팀장·데스크 270 · 광고·예약앱·보험 130만 원의 실견적 합계입니다.",
        evTip: "1호점 실비 640만 + 2호점 증액 140만 = 월 780만 원 기준",
        evSeries: [775, 780, 770, 765, 768, 772, 782, 785, 774, 770, 776, 780],
        evMin: 750, evMax: 810, evTicks: [750, 770, 790, 810], evActualNum: 775 }
    ],
    evMonths: ["25.12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"],
    quarters: [
      { id: "Q1", period: "23.12~24.02", yr: 1, season: "winter", tag: "1년차·겨울", members: 30, newMo: 18, retain: 68, price: 21.0, rev: 1890, note: "개업 첫 분기, 사전등록 18명 포함 통장 입금 집계" },
      { id: "Q2", period: "24.03~24.05", yr: 1, season: "spring", tag: "1년차·봄", members: 52, newMo: 20, retain: 73, price: 21.5, rev: 3354, note: "봄 성수기 신규 증가, 개업 4개월째 첫 월 영업흑자" },
      { id: "Q3", period: "24.06~24.08", yr: 1, season: "summer", tag: "1년차·여름", members: 66, newMo: 17, retain: 75, price: 21.8, rev: 4316, note: "3개월권 만기 도래 회원 재등록률 75% 안착" },
      { id: "Q4", period: "24.09~24.11", yr: 1, season: "autumn", tag: "1년차·가을", members: 76, newMo: 15, retain: 76, price: 22.0, rev: 5016, note: "1년차 연매출 14,576만 원 · 영업이익 3,480만 원 마감" },
      { id: "Q5", period: "24.12~25.02", yr: 2, season: "winter", tag: "2년차·겨울", members: 82, newMo: 16, retain: 74, price: 22.0, rev: 5412, note: "안정기 중 최저 비수기(재등록 74%) — 2호점 기준값으로 채택" },
      { id: "Q6", period: "25.03~25.05", yr: 2, season: "spring", tag: "2년차·봄", members: 90, newMo: 22, retain: 77, price: 22.5, rev: 6075, note: "저녁 7~9시 6:1 그룹반 만석, 신규 대기 발생 시작" },
      { id: "Q7", period: "25.06~25.08", yr: 2, season: "summer", tag: "2년차·여름", members: 95, newMo: 20, retain: 78, price: 22.5, rev: 6413, note: "1:1 개인레슨 비중 24% 확대, 평균 객단가 22.5만 원" },
      { id: "Q8", period: "25.09~25.11", yr: 2, season: "autumn", tag: "2년차·가을", members: 97, newMo: 19, retain: 77, price: 22.6, rev: 6577, note: "2년차 연매출 24,477만 원 · 영업이익 6,910만 원 마감" },
      { id: "Q9", period: "25.12~26.02", yr: 3, season: "winter", tag: "3년차·겨울", members: 95, newMo: 17, retain: 76, price: 22.8, rev: 6498, note: "겨울 비수기에도 유효회원 95명·재등록 76% 방어" },
      { id: "Q10", period: "26.03~26.05", yr: 3, season: "spring", tag: "3년차·봄", members: 100, newMo: 23, retain: 79, price: 23.0, rev: 6900, note: "정원(105명) 95% 도달, 저녁반 신규 대기 8명 누적" },
      { id: "Q11", period: "26.06~26.08", yr: 3, season: "summer", tag: "3년차·여름", members: 101, newMo: 20, retain: 79, price: 23.2, rev: 7030, note: "분기 통장 매출 첫 7,000만 원 돌파" },
      { id: "Q12", period: "26.09~26.11", yr: 3, season: "autumn", tag: "3년차·가을", members: 100, newMo: 19, retain: 79, price: 23.4, rev: 7020, note: "3년차 연매출 27,448만 원 · 영업이익 8,120만 원 마감" }
    ],
    years: [
      { label: "1년차 (23.12~24.11)", members: 56.0, newMo: 17.5, retain: 73.0, rev: 14576, ebit: 3480 },
      { label: "2년차 (24.12~25.11)", members: 91.0, newMo: 19.3, retain: 76.5, rev: 24477, ebit: 6910 },
      { label: "3년차 (25.12~26.11)", members: 99.0, newMo: 19.8, retain: 78.3, rev: 27448, ebit: 8120 }
    ],
    apts: [
      { id: "a1", name: "다온 센트럴파크", short: "센트럴파크", year: 2022, walk: 3, ring: 5, hh: 1180, x: 200, y: 172, desc: "2호점 길 건너 도보 3분 대단지. 30~40대 맞벌이·육아 세대 비중 높음." },
      { id: "a2", name: "다온 숲속마을 1단지", short: "숲속 1단지", year: 2019, walk: 5, ring: 5, hh: 860, x: 368, y: 186, desc: "오전 10~12시 주부·프리랜서 수요 중심. 도보 5분 직선 동선." },
      { id: "a3", name: "다온 리버뷰", short: "리버뷰", year: 2021, walk: 7, ring: 10, hh: 1040, x: 132, y: 362, desc: "역 출퇴근 직장인 비중 높아 저녁 7~9시 그룹반 핵심 수요지." },
      { id: "a4", name: "다온 숲속마을 2단지", short: "숲속 2단지", year: 2020, walk: 8, ring: 10, hh: 920, x: 424, y: 356, desc: "1단지 인접 920세대. 도보 8분, 건물 2시간 무료 주차 이용 가능." },
      { id: "a5", name: "다온 푸른채", short: "푸른채", year: 2024, walk: 10, ring: 10, hh: 620, x: 274, y: 432, desc: "2024년 신규 입주 단지. 기존 고정 스튜디오 미정착 상태." }
    ],
    comps: [
      { id: "c1", name: "무브온 필라테스", short: "무브온", walk: 4, ring: 5, type: "8:1 대형 그룹", price: "15만 원", weak: "저녁 대기 · 체형 평가 없음", x: 176, y: 296, diff: "숨결은 6:1 소그룹 정원 제한과 초기 체형 측정으로 재등록률을 방어합니다." },
      { id: "c2", name: "코어핏 짐앤필라", short: "코어핏", walk: 5, ring: 5, type: "헬스 부설 8:1", price: "17만 원", weak: "혼성 운영 · 소음", x: 358, y: 300, diff: "독립 층 방음 시공과 여성 전용 탈의·샤워 동선으로 분리됩니다." },
      { id: "c3", name: "바디라인 스튜디오", short: "바디라인", walk: 7, ring: 10, type: "6:1 그룹", price: "21만 원", weak: "주차 불가 · 강사 교체 잦음", x: 158, y: 104, diff: "2시간 무료 주차와 1호점 2년 6개월 경력 박소연 팀장 상주 체제입니다." },
      { id: "c4", name: "아라 필라테스", short: "아라", walk: 9, ring: 10, type: "1:1 개인 전용", price: "48만 원", weak: "그룹 수업 없음 · 고가", x: 406, y: 118, diff: "그룹 18만·개인 42만 혼합 구성으로 월 평균 22만 원대 접근성을 맞춥니다." }
    ],
    budgetCats: [
      { id: "deposit", name: "임차 보증금", amt: 4200, pct: "38.2%", pay: "임대인 계좌 송금", kind: "회수 가능 자산",
        items: [
          { item: "다온메디컬빌딩 2층(전용 42평) 임대차 보증금", unit: "임대차 계약 1건", amt: 4200, pay: "임대인 송금(확정일자)", proof: "가계약서·등기부" }
        ] },
      { id: "equip", name: "필라테스 기구", amt: 2200, pct: "20.0%", pay: "은행→업체 직접송금", kind: "시설투자(회수대상)",
        items: [
          { item: "6:1 그룹 리포머·캐딜락·체어·바렐 세트", unit: "260만 × 6세트", amt: 1560, pay: "은행 직접송금", proof: "2개사 비교견적·계산서" },
          { item: "1:1 개인룸 기구 세트", unit: "240만 × 2세트", amt: 480, pay: "은행 직접송금", proof: "2개사 비교견적·계산서" },
          { item: "소도구·매트·체형측정 거울", unit: "일괄 1식", amt: 160, pay: "은행 직접송금", proof: "납품 견적서" }
        ] },
      { id: "interior", name: "인테리어·설비", amt: 2200, pct: "20.0%", pay: "은행→업체 직접송금", kind: "시설투자(회수대상)",
        items: [
          { item: "바닥 충격흡수 마루·벽체 방음 시공(42평)", unit: "평당 약 23.3만", amt: 980, pay: "은행 직접송금", proof: "시공 견적서·계산서" },
          { item: "탈의실·샤워실·배관·온수 설비", unit: "설비 1식", amt: 560, pay: "은행 직접송금", proof: "시공 견적서·계산서" },
          { item: "시스템 냉난방·조명·전기 증설", unit: "전기·공조 1식", amt: 440, pay: "은행 직접송금", proof: "시공 견적서·계산서" },
          { item: "데스크·수납장·안전 유리 칸막이", unit: "가구·유리 1식", amt: 220, pay: "은행 직접송금", proof: "시공 견적서·계산서" }
        ] },
      { id: "working", name: "개업 준비·운전자금", amt: 2400, pct: "21.8%", pay: "사업자 통장 집행", kind: "개업 600 + 잔고 1,800",
        items: [
          { item: "외부 간판·예약시스템·개업 홍보비", unit: "소멸성 개업비", amt: 600, pay: "계좌이체·영수증", proof: "견적서(CAPEX 포함)" },
          { item: "초기 운전자금 (개업일 통장 예비 잔고)", unit: "초기 적자 방어용", amt: 1800, pay: "2호점 통장 유보", proof: "잔고 증명" }
        ] }
    ],
    docs: [
      { id: "d1", title: "1호점 3년 부가가치세 과세표준증명원", sub: "2023~2026년 국세청 발급 · 매출 6억 6,501만 대조" },
      { id: "d2", title: "1호점 사업자 통장 36개월 입출금 내역", sub: "분기별 입금액·재등록 실입금 확인용" },
      { id: "d3", title: "2호점 임대차 가계약서 및 건축물대장", sub: "다온메디컬빌딩 2층 42평 · 보증금 4,200만 원" },
      { id: "d4", title: "기구·인테리어 2개사 비교 견적서", sub: "시설 합계 4,400만 원 · 은행 직접송금 대상" },
      { id: "d5", title: "대표자 소득금액·국세·지방세 완납증명", sub: "체납 이력 없음 · 1호점 유보금 잔고 확인" },
      { id: "d6", title: "신용보증 신청서 및 자금집행 확인서", sub: "상담실 협의 확정 후 현장 서명 예정" }
    ]
  };

  function calc(inp) {
    var p = inp.price, n = inp.newPerMo, r = inp.retain, ip = inp.instPct, fx = inp.fixed;
    var keep = 1 - (100 - r) / 200;
    var rows = [];
    var M = 0, cash = DATA.cash0, cumNet = 0, debt = DATA.loan;
    var beMonth = null, minCash = Infinity, minMonth = 1, zeroMonth = null;
    for (var m = 1; m <= 36; m++) {
      M = Math.min(DATA.capMembers, Math.round(M * keep + n));
      var rev = M * p;
      var inst = Math.round(rev * ip / 100);
      var ebit = rev - inst - fx;
      var prin = m <= 4 ? 0 : 250;
      var intr = m <= 4 ? 32 : (33 - (m - 4));
      var net = ebit - intr;
      cumNet += net;
      var cf = net - prin;
      cash += cf;
      debt -= prin;
      if (beMonth === null && cumNet >= DATA.capex) { beMonth = m; }
      if (m <= 24) {
        if (cash < minCash) { minCash = cash; minMonth = m; }
        if (zeroMonth === null && cash < 0) { zeroMonth = m; }
      }
      rows.push({
        m: m, M: M, rev: rev, inst: inst, ebit: ebit,
        intr: intr, net: net, cumNet: cumNet, prin: prin,
        pay: prin + intr, cf: cf, cash: cash, debt: debt
      });
    }
    var reqLoan = minCash < 0 ? DATA.loan - minCash : DATA.loan;
    return {
      rows: rows, beMonth: beMonth, minCash: minCash, minMonth: minMonth,
      zeroMonth: zeroMonth, reqLoan: reqLoan, cash24: rows[23].cash, cash36: rows[35].cash
    };
  }

  function findLimits(inp) {
    var out = {};
    for (var i = 0; i < DATA.specs.length; i++) {
      var sp = DATA.specs[i];
      var found = null;
      var test = {
        price: inp.price, newPerMo: inp.newPerMo, retain: inp.retain,
        instPct: inp.instPct, fixed: inp.fixed
      };
      if (sp.dir === "down") {
        for (var v = sp.max; v >= sp.min; v -= sp.step) {
          test[sp.key] = v;
          if (calc(test).minCash < 0) { found = v; break; }
        }
      } else {
        for (var u = sp.min; u <= sp.max; u += sp.step) {
          test[sp.key] = u;
          if (calc(test).minCash < 0) { found = u; break; }
        }
      }
      out[sp.key] = found;
    }
    return out;
  }

  function stress(flags) {
    var A = !!flags.A, B = !!flags.B, C = !!flags.C;
    var rows = [];
    var M = 0, cash = DATA.cash0;
    var minCash = Infinity, minMonth = 1, zeroMonth = null;
    for (var m = 1; m <= 24; m++) {
      M = Math.min(DATA.capMembers, Math.round(M * 0.82 + 15));
      var rev = M * 20;
      var inst = Math.round(rev * 0.35);
      var fx = (A && m >= 5) ? 630 : 780;
      var ebit = rev - inst - fx;
      var prin, intr;
      if (!C) {
        prin = m <= 4 ? 0 : 250;
        intr = m <= 4 ? 32 : (37 - m);
      } else {
        prin = m <= 8 ? 0 : 250;
        intr = m <= 8 ? 32 : (41 - m);
      }
      var inject = (B && m === 5) ? 600 : 0;
      var cf = ebit - intr - prin + inject;
      cash += cf;
      if (cash < minCash) { minCash = cash; minMonth = m; }
      if (zeroMonth === null && cash < 0) { zeroMonth = m; }
      rows.push({ m: m, M: M, ebit: ebit, prin: prin, intr: intr, inject: inject, cf: cf, cash: cash });
    }
    return { rows: rows, minCash: minCash, minMonth: minMonth, zeroMonth: zeroMonth, endCash: rows[23].cash };
  }

  function repayTerm(loan, grace) {
    var repayMo = 36 - grace;
    var prinExact = loan / repayMo;
    var prinDisp = Math.round(prinExact * 10) / 10;
    var firstInt = loan * DATA.rateMo;
    var firstPay = Math.round((prinExact + firstInt) * 10) / 10;
    var totalInt = Math.round(loan * DATA.rateMo * (grace + (repayMo + 1) / 2));
    var openCash = loan - 6200;
    // Simulate 24m cash under baseline operating profit with this loan & grace
    var M = 0, cash = openCash, debt = loan, minCash = openCash, zeroMonth = openCash < 0 ? 0 : null;
    for (var m = 1; m <= 24; m++) {
      M = Math.min(DATA.capMembers, Math.round(M * 0.87 + 18));
      var rev = M * 22;
      var inst = Math.round(rev * 0.35);
      var ebit = rev - inst - 780;
      var intr = Math.round(debt * DATA.rateMo);
      var prin = m <= grace ? 0 : prinExact;
      debt = Math.max(0, debt - prin);
      cash = cash + ebit - intr - prin;
      if (cash < minCash) { minCash = cash; }
      if (zeroMonth === null && cash < 0) { zeroMonth = m; }
    }
    var status, isOk = true;
    if (openCash < 0) {
      status = "개업 자금 부족 (자기자본 +1,000만 필요)";
      isOk = false;
    } else if (loan < 8000) {
      status = "초기 잔고 부족 (" + zeroMonth + "개월째 0 아래)";
      isOk = false;
    } else if (zeroMonth !== null) {
      status = zeroMonth + "개월째 부족 (거치 필요)";
      isOk = false;
    } else {
      status = "상환 가능 (최저 +" + Math.round(minCash).toLocaleString("en-US") + "만 원)";
      isOk = true;
    }
    return {
      loan: loan, grace: grace, repayMo: repayMo,
      prin: prinDisp, firstInt: Math.round(firstInt * 10) / 10,
      firstPay: firstPay, totalInt: totalInt, openCash: openCash,
      minCash: Math.round(minCash), zeroMonth: zeroMonth, status: status, isOk: isOk
    };
  }

  function fmt(n) {
    var abs = Math.abs(n);
    var s = (Math.floor(abs) === abs) ? abs.toLocaleString("en-US") : abs.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return n < 0 ? "(" + s + ")" : s;
  }

  function fmtSigned(n) {
    if (n < 0) { return "(" + Math.abs(n).toLocaleString("en-US") + ")"; }
    if (n > 0) { return "+" + n.toLocaleString("en-US"); }
    return "0";
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function checkLayout() {
    var sw = document.documentElement.scrollWidth;
    var sh = document.documentElement.scrollHeight;
    if (sw > 1280 || sh > 720) {
      return "overflow:" + sw + "x" + sh;
    }
    var slide = document.querySelector(".slide");
    if (!slide) { return "no-slide"; }
    var els = slide.querySelectorAll("h1, h2, .panel, .kpi-card, table, button, .fiction-note");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.offsetParent === null) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (r.right > 1280.5 || r.bottom > 720.5 || r.left < -0.5 || r.top < -0.5) {
        return "oob:" + (el.id || el.className || el.tagName) + ":" + Math.round(r.right) + "," + Math.round(r.bottom);
      }
    }
    return "ok";
  }

  function countSmallText() {
    var slide = document.querySelector(".slide");
    if (!slide) { return 999; }
    var allowed = { "doc-meta": 1, "tbl-unit": 1, "chart-tick": 1, "fiction-note": 1 };
    function isAllowed(el) {
      var cur = el;
      while (cur && cur !== slide) {
        if (cur.classList) {
          for (var c in allowed) {
            if (cur.classList.contains(c)) { return true; }
          }
        }
        cur = cur.parentNode;
      }
      return false;
    }
    var count = 0;
    var all = slide.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "br" || tag === "hr" || tag === "path" || tag === "line" || tag === "rect" || tag === "circle" || tag === "polygon" || tag === "g" || tag === "defs" || tag === "svg" || tag === "input") {
        continue;
      }
      var hasDirectText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (!hasDirectText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (tag !== "text" && tag !== "tspan" && el.offsetParent === null) { continue; }
      if (isAllowed(el)) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { count++; }
    }
    return count;
  }

  function svgEl(tag, attrs, text) {
    var ns = "http://www.w3.org/2000/svg";
    var el = document.createElementNS(ns, tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs.hasOwnProperty(k)) { el.setAttribute(k, String(attrs[k])); }
      }
    }
    if (text !== undefined && text !== null) { el.textContent = String(text); }
    return el;
  }

  window.D01 = {
    DATA: DATA,
    calc: calc,
    findLimits: findLimits,
    stress: stress,
    repayTerm: repayTerm,
    fmt: fmt,
    fmtSigned: fmtSigned,
    tap: tap,
    checkLayout: checkLayout,
    countSmallText: countSmallText,
    svgEl: svgEl,
    probe: function () { return ""; },
    zero: function () { }
  };
})();
