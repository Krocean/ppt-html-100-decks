/* Deck 031 Shared Data, Storage & Probe Helpers */
(function () {
  var NS = "d031.";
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
    presenter: "한도윤",
    prevCompany: "꼬리별 간식",
    targetCompany: "담아살림",
    date: "2026. 12. 08.",
    email: "doyun.han@example.kr",
    code: "D031-CRM-2026",
    disclaimer: "이 덱의 회사와 인물, 실험 수치는 지어낸 예시입니다.",
    totalSample: 51000,
    myTotalHits: 2,
    rounds: [
      {
        id: 1,
        shortTitle: "장바구니: 무료 배송 vs 오늘 출발",
        question: "'무료 배송'과 '오늘 출발', 어느 쪽이 더 결제했을까요?",
        period: "2025.03.10~03.23 (14일)",
        days: "14일",
        metric: "결제 완료율",
        nEach: 4200,
        nTotal: 8400,
        winner: "B",
        myPred: "A",
        diffPp: "+1.60%p",
        lift: "+25.0%",
        insight: "간식이 떨어져서 들어온 고객은 3,000원보다 내일 줄 간식이 급했습니다.",
        a: {
          label: "무료 배송",
          conv: 269,
          rate: "6.40%",
          bar: 0.80,
          mockKind: "cart",
          topLine: "오리 안심 저키 2팩 · 18,000원",
          diffCopy: "첫 주문 배송비 0원 · 3,000원 즉시 할인",
          actLabel: "주문 미리보기",
          actLabelOn: "미리보기 닫기",
          actBefore: "미리보기를 눌러 장바구니 반응을 확인해 보세요",
          actAfter: "결제 예정 18,000원 (배송비 0원 적용)"
        },
        b: {
          label: "오늘 출발",
          conv: 336,
          rate: "8.00%",
          bar: 1.00,
          mockKind: "cart",
          topLine: "오리 안심 저키 2팩 · 18,000원",
          diffCopy: "오후 4시 전 주문, 오늘 출발 · 내일 도착",
          actLabel: "주문 미리보기",
          actLabelOn: "미리보기 닫기",
          actBefore: "미리보기를 눌러 장바구니 반응을 확인해 보세요",
          actAfter: "오늘 16시 출고 예약 (내일 산책 전 도착)"
        }
      },
      {
        id: 2,
        shortTitle: "재주문 푸시: 남은 일수 vs 4,000원 쿠폰",
        question: "'남은 일수 알림'과 '4,000원 쿠폰', 재주문을 부른 쪽은?",
        period: "2025.06.02~06.15 (14일)",
        days: "14일",
        metric: "24시간 재주문율",
        nEach: 6000,
        nTotal: 12000,
        winner: "A",
        myPred: "A",
        diffPp: "+1.30%p",
        lift: "+41.9%",
        insight: "반려견 이름과 주기를 짚어 주자, 광고가 아니라 일정 알림으로 읽혔습니다.",
        a: {
          label: "남은 일수 알림",
          conv: 264,
          rate: "4.40%",
          bar: 1.00,
          mockKind: "push",
          topLine: "꼬리별 간식 · 방금 전",
          diffCopy: "보리 간식, 이제 3일 치 남았어요",
          actLabel: "알림 펼치기",
          actLabelOn: "알림 접기",
          actBefore: "알림을 눌러 본문을 펼쳐 보세요",
          actAfter: "지난 주문 25일째 · 지난 구성 한 번에 담기"
        },
        b: {
          label: "4,000원 쿠폰",
          conv: 186,
          rate: "3.10%",
          bar: 0.705,
          mockKind: "push",
          topLine: "꼬리별 간식 · 방금 전",
          diffCopy: "재주문 4,000원 쿠폰이 도착했어요",
          actLabel: "알림 펼치기",
          actLabelOn: "알림 접기",
          actBefore: "알림을 눌러 본문을 펼쳐 보세요",
          actAfter: "오늘 자정까지 전 품목 4,000원 즉시 할인"
        }
      },
      {
        id: 3,
        shortTitle: "해지 방어: 50% 할인 vs 한 달 쉬어가기",
        question: "'다음 달 반값'과 '한 달 쉬어가기', 60일 뒤 더 남은 쪽은?",
        period: "2025.09.01~09.28 (28일)",
        days: "28일",
        metric: "60일 구독 유지율",
        nEach: 1800,
        nTotal: 3600,
        winner: "B",
        myPred: "A",
        biggestMiss: true,
        diffPp: "+13.0%p",
        lift: "+92.9%",
        insight: "해지 이유는 가격이 아니라 '간식이 쌓여서'였습니다. 반값은 쌓인 간식을 더 보낼 뿐이었습니다.",
        a: {
          label: "다음 달 50% 할인",
          conv: 252,
          rate: "14.0%",
          bar: 0.519,
          mockKind: "cancel",
          topLine: "정기배송을 멈추시겠어요?",
          diffCopy: "다음 회차만 50% 할인 · 14,500원",
          actLabel: "반값 적용해 보기",
          actLabelOn: "적용 취소",
          actBefore: "다음 결제 예정: 10월 15일 · 29,000원",
          actAfter: "적용됨: 10월 15일 14,500원 결제(1회 반값)"
        },
        b: {
          label: "한 달 쉬어가기",
          conv: 486,
          rate: "27.0%",
          bar: 1.00,
          mockKind: "cancel",
          topLine: "정기배송을 멈추시겠어요?",
          diffCopy: "배송만 한 달 쉬어가기 · 이번 달 0원",
          actLabel: "쉬어가기 눌러 보기",
          actLabelOn: "적용 취소",
          actBefore: "다음 결제 예정: 10월 15일 · 29,000원",
          actAfter: "적용됨: 10월 건너뜀 · 11월 15일 재개"
        }
      },
      {
        id: 4,
        shortTitle: "상세 후기: 안 먹은 후기 vs 별점 4.9 강조",
        question: "'안 먹은 후기 병기'와 '별점 4.9 강조', 더 많이 담은 쪽은?",
        period: "2026.01.12~01.25 (14일)",
        days: "14일",
        metric: "장바구니 담기율",
        nEach: 8500,
        nTotal: 17000,
        winner: "A",
        myPred: "B",
        diffPp: "+1.80%p",
        lift: "+17.3%",
        insight: "안 맞는 조건을 먼저 알려 주니, '우리 아이는 괜찮겠다'는 확신이 빨라졌습니다.",
        a: {
          label: "안 먹은 후기 병기",
          conv: 1037,
          rate: "12.20%",
          bar: 1.00,
          mockKind: "review",
          topLine: "★ 4.9 / 5.0 · 단, 7%는 안 먹었어요",
          diffCopy: "안 맞는 조건 먼저 확인 · 솔직 후기 보기",
          actLabel: "다른 비추천 보기",
          actLabelOn: "후기 1 다시 보기",
          actBefore: "후기 1: \"노령견엔 조금 단단했어요\"",
          actAfter: "후기 2: \"닭고기 알레르기엔 비추천\""
        },
        b: {
          label: "별점 4.9만 강조",
          conv: 884,
          rate: "10.40%",
          bar: 0.852,
          mockKind: "review",
          topLine: "★ 4.9 / 5.0 · 만족 후기 1,240건",
          diffCopy: "별점 5점 베스트 후기만 상단 고정",
          actLabel: "다른 베스트 보기",
          actLabelOn: "후기 1 다시 보기",
          actBefore: "후기 1: \"입 짧은 아이도 잘 먹어요\"",
          actAfter: "후기 2: \"벌써 세 번째 재주문입니다\""
        }
      },
      {
        id: 5,
        shortTitle: "온보딩 설문: 1문항씩 5단계 vs 한 화면 5문항",
        question: "'1문항씩 5단계'와 '한 화면 5문항', 끝까지 완료한 쪽은?",
        period: "2026.05.04~05.17 (14일)",
        days: "14일",
        metric: "설문 완료율",
        nEach: 5000,
        nTotal: 10000,
        winner: "B",
        myPred: "B",
        diffPp: "+12.0%p",
        lift: "+24.5%",
        insight: "질문이 몇 개인지 한눈에 보이자 30초 안에 끝난다는 안심이 생겼습니다.",
        a: {
          label: "1문항씩 5단계",
          conv: 2450,
          rate: "49.0%",
          bar: 0.803,
          mockKind: "step",
          topLine: "Q1 / 5 · 아이 체중은?",
          diffCopy: "한 화면에 질문 하나씩 다음으로 넘김",
          actLabel: "5~12kg 고르고 다음",
          actLabelOn: "Q1으로 돌아가기",
          actBefore: "선택 대기: 5kg 미만 · 5~12kg · 12kg 이상",
          actAfter: "Q2 / 5 · 나이대는? (남은 4문항 진행 중)"
        },
        b: {
          label: "한 화면에 5문항",
          conv: 3050,
          rate: "61.0%",
          bar: 1.00,
          mockKind: "all5",
          topLine: "5가지 한 번에 체크 · 예상 30초",
          diffCopy: "소형견 · 3~7세 · 알레르기 · 식감 · 주기",
          actLabel: "소형견·3~7세 체크",
          actLabelOn: "체크 해제",
          actBefore: "0 / 5 선택됨 · 전체 항목이 한눈에 보임",
          actAfter: "2 / 5 선택됨 · 바로 추천 간식 보기 활성"
        }
      }
    ],
    scopes: [
      {
        id: 0,
        code: "01",
        title: "재구매 주기 자동화",
        short: "소진일 기준 18개 시나리오",
        team: "개발 1명 · 디자이너 1명과 주간 스프린트 협업",
        items: [
          "반려견 체중과 상품 용량별 소진 주기표 직접 산출",
          "D-3 · D+1 자동 푸시와 알림톡 18개 시나리오 구축"
        ],
        impact: "자동화 시나리오 경유 재주문 비중 41% 달성"
      },
      {
        id: 1,
        code: "02",
        title: "해지 방어 셀프 흐름",
        short: "해지 사유 6갈래 분기",
        team: "CS팀과 월간 해지 상담 로그 공동 분류",
        items: [
          "해지 사유 6갈래 분기 화면과 응대 문구 전면 재설계",
          "재고 과다 고객 전용 '한 달 쉬어가기' 원클릭 흐름 도입"
        ],
        impact: "60일 구독 유지율 +13.0%p · 할인 원가 0원"
      },
      {
        id: 2,
        code: "03",
        title: "발송 피로도 규칙",
        short: "주 2회 상한 · 휴면 제외",
        team: "마케팅팀 전체 캠페인 캘린더 통합 관리",
        items: [
          "동일 고객 주 2회 발송 상한과 채널 우선순위 규칙 수립",
          "60일 무반응 고객 자동 제외 세그먼트 상시 운영"
        ],
        impact: "앱 푸시 수신거부율 4.00% → 2.48% (-38.0%)"
      },
      {
        id: 3,
        code: "04",
        title: "사내 실험 대장",
        short: "가설·표본·반례 42건 기록",
        team: "매주 금요일 15분 전사 실험 회고 주관",
        items: [
          "가설·표본·결과·반례를 한 장으로 남기는 실험 양식 정착",
          "실패한 14건의 반례 아카이브로 중복 시행착오 차단"
        ],
        impact: "팀 월평균 실험 건수 0.5건 → 2.4건 확대"
      }
    ],
    proposals: [
      {
        id: 1,
        week: "1~2주차",
        title: "세제 소진일 리마인드 푸시",
        a: "재구매 3,000원 쿠폰",
        b: "지난달 세제, 바닥 보일 때 됐어요",
        metric: "발송 후 48시간 재구매율",
        sample: "군당 3,000명 · 14일"
      },
      {
        id: 2,
        week: "2~3주차",
        title: "장바구니 3만 원 채우기 추천",
        a: "4,000원 더 담으면 무료 배송",
        b: "행주 3,900원 추가 시 배송비 0원",
        metric: "객단가 3만 원 돌파율",
        sample: "군당 2,500명 · 14일"
      },
      {
        id: 3,
        week: "3~4주차",
        title: "휴지 정기배송 주기 늘리기",
        a: "다음 회차 20% 할인 유지",
        b: "매달 → 격월로 주기만 변경",
        metric: "60일 구독 유지율",
        sample: "군당 1,200명 · 28일"
      }
    ]
  };

  function sanitizePicks(raw) {
    var clean = { v: 1, t: 0, r: {} };
    if (!raw || typeof raw !== "object") { return clean; }
    if (typeof raw.t === "number" && isFinite(raw.t) && raw.t > 0) { clean.t = raw.t; }
    var src = raw.r && typeof raw.r === "object" ? raw.r : null;
    if (!src) { return clean; }
    for (var i = 1; i <= 5; i++) {
      var k = String(i);
      var val = src[k];
      if (val === "A" || val === "B" || val === "pass") {
        clean.r[k] = val;
      }
    }
    return clean;
  }

  function pickNewest(keptRaw, localRaw) {
    var k = sanitizePicks(keptRaw);
    var l = sanitizePicks(localRaw);
    var kHas = Object.keys(k.r).length > 0 || k.t > 0;
    var lHas = Object.keys(l.r).length > 0 || l.t > 0;
    if (!kHas && !lHas) { return { picks: { v: 1, t: 0, r: {} }, src: "none" }; }
    if (lHas && l.t >= k.t) { return { picks: l, src: "local" }; }
    return { picks: k, src: "kept" };
  }

  function calcScore(r) {
    var map = r && typeof r === "object" ? r : {};
    var opened = 0, guessed = 0, passed = 0, userHits = 0, myHits = 0;
    for (var i = 0; i < DATA.rounds.length; i++) {
      var rd = DATA.rounds[i];
      var v = map[String(rd.id)];
      if (v === "A" || v === "B" || v === "pass") {
        opened++;
        if (rd.myPred === rd.winner) { myHits++; }
        if (v === "pass") {
          passed++;
        } else {
          guessed++;
          if (v === rd.winner) { userHits++; }
        }
      }
    }
    return {
      opened: opened,
      guessed: guessed,
      passed: passed,
      userHits: userHits,
      myHits: myHits
    };
  }

  function fmtNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function checkOverflow() {
    if (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720) {
      return false;
    }
    var els = document.querySelectorAll("[data-check-fit]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        return false;
      }
    }
    var slide = document.querySelector(".slide");
    if (slide) {
      var sr = slide.getBoundingClientRect();
      if (sr.bottom > 720.5 || sr.right > 1280.5) { return false; }
    }
    return true;
  }

  function countSmallText() {
    var root = document.querySelector(".slide") || document.body;
    var els = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var tag = el.tagName ? el.tagName.toUpperCase() : "";
      if (tag === "SCRIPT" || tag === "STYLE") { continue; }
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      var hasText = false;
      for (var c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3 && c.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(selectors) {
    var rects = [];
    for (var i = 0; i < selectors.length; i++) {
      var list = document.querySelectorAll(selectors[i]);
      for (var j = 0; j < list.length; j++) {
        var cs = getComputedStyle(list[j]);
        if (cs.display === "none" || cs.visibility === "hidden") { continue; }
        var r = list[j].getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) { continue; }
        rects.push(r);
      }
    }
    var count = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          count++;
        }
      }
    }
    return count;
  }

  window.D31 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    sanitizePicks: sanitizePicks,
    pickNewest: pickNewest,
    calcScore: calcScore,
    fmtNum: fmtNum,
    checkOverflow: checkOverflow,
    countSmallText: countSmallText,
    checkOverlap: checkOverlap
  };
})();
