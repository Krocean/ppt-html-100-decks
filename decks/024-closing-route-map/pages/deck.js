(function (window, document) {
  "use strict";

  var NS = "d024.";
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

  var PHASES = {
    1: { id: 1, name: "1구간 · 도입과 악화", short: "악화 1~2", color: "#B92B27", cls: "is-p1", slide: 3 },
    2: { id: 2, name: "2구간 · 코드 정리", short: "정리 3~6", color: "#1D4273", cls: "is-p2", slide: 4 },
    3: { id: 3, name: "3구간 · 마감 닷새", short: "닷새 7~10", color: "#0B6B63", cls: "is-p3", slide: 5 },
    4: { id: 4, name: "4구간 · 종점과 잔여", short: "종점 11~14", color: "#084C46", cls: "is-p4", slide: 6 }
  };

  var STATIONS = [
    {
      no: 1, ym: "2025.03", yearLabel: "작년 3월", mapLabel: "수기 마감", name: "출발 · 수기 마감",
      phase: 1, orders: 3200, days: 9.0, cy2: 124,
      event: "거래명세서 수기 대사, 도입 계약",
      quote: "밤 11시에 혼자 남아 맞지 않는 명세서를 다시 더했습니다.",
      work1: "거래처 180곳 명세서 전량 수기 대조",
      work2: "장부선 도입 계약 체결(4월 적용 준비)"
    },
    {
      no: 2, ym: "2025.04", yearLabel: "작년 4월", mapLabel: "병행 마비", name: "병행 마비",
      phase: 1, orders: 3200, days: 11.0, cy2: 104,
      event: "엑셀·장부선 이중 입력, 마감 11일 최악",
      quote: "새 화면을 켰는데 엑셀을 못 버려 같은 일을 두 번 치른 달입니다.",
      work1: "기존 엑셀과 장부선 이중 입력으로 16시간 증가",
      work2: "거래처 이름 불일치 오류 역추적에 이틀 소요"
    },
    {
      no: 3, ym: "2025.05", yearLabel: "작년 5월", mapLabel: "코드 착수", name: "코드 정리 착수",
      phase: 2, orders: 3300, days: 10.0, cy2: 114,
      event: "거래처 180곳 코드 통일 시작",
      quote: "기능 공부를 멈추고 거래처 이름부터 하나로 묶기 시작했습니다.",
      work1: "중복 거래처 상호 통합 시작(28/180곳 완료)",
      work2: "여전히 도입 전(9일)보다 하루 더 걸린 10일 마감"
    },
    {
      no: 4, ym: "2025.06", yearLabel: "작년 6월", mapLabel: "품목 정리", name: "품목 표준화",
      phase: 2, orders: 3400, days: 8.5, cy2: 130,
      event: "배추 표기 7종을 1종으로 통일, 9일선 돌파",
      quote: "배추 이름이 일곱 개인 걸 고치자 비로소 9일 아래로 내려왔습니다.",
      work1: "핵심 식자재 품목 코드 단일화(92/180곳 완료)",
      work2: "도입 후 처음으로 출발역 9일보다 반나절 단축"
    },
    {
      no: 5, ym: "2025.07", yearLabel: "작년 7월", mapLabel: "매입 연동", name: "매입처 연동",
      phase: 2, orders: 3500, days: 7.5, cy2: 140,
      event: "주요 매입처 42곳 명세서 자동 수집",
      quote: "팩스·사진으로 받던 매입처 자료를 표 한 장으로 모았습니다.",
      work1: "주요 매입처 42곳 거래명세서 표준 양식 연결",
      work2: "거래처 코드 정비 81% 도달(146/180곳)"
    },
    {
      no: 6, ym: "2025.08", yearLabel: "작년 8월", mapLabel: "반품 통일", name: "반품 규칙 통일",
      phase: 2, orders: 3600, days: 6.5, cy2: 150,
      event: "파손·반품 차감 사유 6종 코드 고정",
      quote: "구두로 깎던 반품 사유를 여섯 칸으로 정하자 전화가 줄었습니다.",
      work1: "180곳 거래처 전체 표준 코드 정비 100% 마무리",
      work2: "반품·파손 차감 코드 R01~R06 현장 적용"
    },
    {
      no: 7, ym: "2025.09", yearLabel: "작년 9월", mapLabel: "마감 닷새", name: "마감 닷새",
      phase: 3, orders: 3840, days: 5.0, cy2: 165,
      event: "추석 물량에도 5일 마감, 18시 첫 정시 퇴근",
      quote: "월말인데 오후 6시 5분에 불을 끄고 처음 같이 나왔습니다.",
      work1: "추석 성수기 주문 3,840건 중 58% 자동 통과",
      work2: "마감 5일 달성, 월말 평균 퇴근 시각 18:05"
    },
    {
      no: 8, ym: "2025.10", yearLabel: "작년 10월", mapLabel: "자동 대사", name: "자동 대사 70%",
      phase: 3, orders: 3800, days: 4.5, cy2: 170,
      event: "정상 주문 10건 중 7건 무검토 통과",
      quote: "정산팀 네 명이 눈으로 훑던 종이 뭉치가 눈에 띄게 얇아졌습니다.",
      work1: "반복 정상 주문 2,698건(71%) 무검토 확정",
      work2: "수동 확인 대상을 1,102건으로 축소"
    },
    {
      no: 9, ym: "2025.11", yearLabel: "작년 11월", mapLabel: "예외 검토", name: "예외만 검토",
      phase: 3, orders: 3900, days: 4.0, cy2: 176,
      event: "단가 오차 500원 초과 건만 화면에 띄움",
      quote: "다 확인하지 않고 틀린 것만 보자고 선을 그은 달입니다.",
      work1: "단가 오차 500원 초과·반품 건만 예외함 격리",
      work2: "자동 통과율 82% 도달, 마감 나흘 안착"
    },
    {
      no: 10, ym: "2025.12", yearLabel: "작년 12월", mapLabel: "연말 방어", name: "연말 성수기 방어",
      phase: 3, orders: 4320, days: 4.0, cy2: 176,
      event: "주문 4,320건 최고치에도 마감 4일 유지",
      quote: "주문이 35% 뛰었는데도 예전처럼 밤을 새우지 않았습니다.",
      work1: "연말 최고 물량 4,320건 중 3,715건(86%) 자동 처리",
      work2: "예외 605건만 집중 점검해 4일 마감 방어"
    },
    {
      no: 11, ym: "2026.01", yearLabel: "올해 1월", mapLabel: "마감 사흘", name: "마감 사흘",
      phase: 4, orders: 4000, days: 3.0, cy2: 186,
      event: "설 성수기 전 세금계산서 일괄 발행 안착",
      quote: "익월 사흘째 오후에 계산서 발행 버튼을 한 번에 눌렀습니다.",
      work1: "거래처별 확정 명세서 기반 계산서 일괄 발행",
      work2: "마감 3일 진입, 건수당 마감 0.36분 달성"
    },
    {
      no: 12, ym: "2026.02", yearLabel: "올해 2월", mapLabel: "미수 알림", name: "미수금 자동 알림",
      phase: 4, orders: 3840, days: 2.5, cy2: 191,
      event: "결제 지연 거래처 확인 시간 절반 단축",
      quote: "영업일 적은 2월을 이틀 반 만에 끝내며 여유가 생겼습니다.",
      work1: "입금 매칭·미수 지연 거래처 자동 분류 적용",
      work2: "마감 2.5일 단축(건수당 0.31분)"
    },
    {
      no: 13, ym: "2026.03", yearLabel: "올해 3월", mapLabel: "당일 가마감", name: "월말 당일 가마감",
      phase: 4, orders: 4200, days: 2.5, cy2: 191,
      event: "매달 말일 오후 5시 가마감표 생성",
      quote: "3월 31일 오후 5시에 이미 전체 숫자의 95%가 모여 있었습니다.",
      work1: "말일 17시 기준 일일 가마감 루틴 도입",
      work2: "주문 4,200건 규모에서 2.5일 안정 유지"
    },
    {
      no: 14, ym: "2026.04", yearLabel: "올해 4월", mapLabel: "마감 이틀", name: "종점 · 마감 이틀",
      phase: 4, orders: 4200, days: 2.0, cy2: 196,
      event: "익월 2일 마감 고정(잔여 문제 2건 남음)",
      quote: "이틀 마감이 끝이 아닙니다. 아직 매달 89건은 사람이 봅니다.",
      work1: "월 주문 4,200건, 익월 2일 마감 체계 정착",
      work2: "사후 단가 조정·신규 예외 품목 2개 과제 유지"
    }
  ];

  STATIONS.forEach(function (st, idx) {
    st.idx = idx;
    st.cx = 72 + idx * 80;
    st.mpo = (st.days * 480) / st.orders;
    st.mpoStr = st.mpo.toFixed(2);
    st.daysStr = (st.days % 1 === 0) ? String(st.days) : st.days.toFixed(1);
    st.ordersStr = st.orders.toLocaleString("en-US");
  });

  var KO_STOPS = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열", "열한", "열두", "열셋"];

  function findStation(orders, days) {
    var mpo = (days * 480) / orders;
    var bestIdx = 0;
    var bestDiff = Infinity;
    var i, d;
    for (i = 0; i < STATIONS.length; i++) {
      d = Math.abs(mpo - STATIONS[i].mpo);
      if (d < bestDiff - 1e-9) {
        bestDiff = d;
        bestIdx = i;
      }
    }
    var st = STATIONS[bestIdx];
    var flag = "";
    if (mpo > STATIONS[1].mpo + 1e-9) { flag = "above"; }
    else if (mpo < STATIONS[13].mpo - 1e-9) { flag = "below"; }
    return {
      idx: bestIdx,
      no: st.no,
      station: st,
      mpo: mpo,
      diff: bestDiff,
      flag: flag
    };
  }

  function formatResult(orders, days) {
    var r = findStation(orders, days);
    var st = r.station;
    var headline = "";
    var targetIdx = 6;
    if (st.no === 1) {
      headline = "저희의 " + st.yearLabel + " 출발역입니다. 여기서 " + KO_STOPS[7 - st.no] + " 정거장 뒤에 마감이 닷새가 됐습니다.";
      targetIdx = 6;
    } else if (st.no < 7) {
      headline = "저희의 " + st.yearLabel + " 역입니다. 여기서 " + KO_STOPS[7 - st.no] + " 정거장 뒤에 마감이 닷새가 됐습니다.";
      targetIdx = 6;
    } else if (st.no < 14) {
      headline = "저희의 " + st.yearLabel + " 역입니다. 이미 마감 닷새 구간이며, 종점까지 " + KO_STOPS[14 - st.no] + " 정거장 남았습니다.";
      targetIdx = 13;
    } else {
      headline = "저희의 " + st.yearLabel + " 종점 역입니다. 마감 이틀 구간에 이미 닿으셨습니다.";
      targetIdx = 13;
    }
    var flagText = "";
    if (r.flag === "above") { flagText = "노선 최댓값(1.65분/건) 초과"; }
    else if (r.flag === "below") { flagText = "종점(0.23분/건)보다 빠름"; }
    var daysStr = (days % 1 === 0) ? String(days) : Number(days).toFixed(1);
    var calcText = daysStr + "일 × 480분 ÷ " + Number(orders).toLocaleString("en-US") + "건 = " + r.mpo.toFixed(2) + "분/건 (" + st.no + "번 역 " + st.mpoStr + "분/건에 가장 가까움)";
    return {
      idx: r.idx,
      no: r.no,
      station: st,
      mpo: r.mpo,
      flag: r.flag,
      flagText: flagText,
      headline: headline,
      calcText: calcText,
      targetIdx: targetIdx
    };
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function renderMiniStrip(container, startNo, endNo, activeNo, onPick) {
    if (!container) { return; }
    var html = '<div class="tr-mini-track"><div class="tr-mini-rail"></div>';
    STATIONS.forEach(function (st) {
      var inRange = st.no >= startNo && st.no <= endNo;
      var cls = "tr-mini-dot tr-deco";
      if (inRange) { cls += " is-in " + PHASES[st.phase].cls; }
      if (st.no === activeNo) { cls += " is-active"; }
      html += '<button type="button" class="' + cls + '" data-st-no="' + st.no + '"' + (inRange ? '' : ' disabled tabindex="-1"') + '>' + pad2(st.no) + '</button>';
    });
    html += '</div>';
    var cur = STATIONS[activeNo - 1];
    html += '<div class="tr-mini-meta tr-num">현재 구간 ' + pad2(startNo) + '–' + pad2(endNo) + '번 역 · 선택: ' + cur.ym + ' (' + cur.daysStr + '일)</div>';
    container.innerHTML = html;
    if (onPick) {
      container.onclick = function (e) {
        var b = e.target.closest("button[data-st-no]");
        if (!b || b.disabled) { return; }
        onPick(Number(b.getAttribute("data-st-no")));
      };
    }
  }

  /* 확인 식용 공통 검사 도우미 */
  function overflowOk() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function isExcludedForFont(el) {
    if (!el || !el.tagName) { return true; }
    var t = el.tagName.toUpperCase();
    if (t === "SCRIPT" || t === "STYLE" || t === "TITLE" || t === "NOSCRIPT" || t === "META" || t === "LINK") { return true; }
    if (el.closest && el.closest(".tr-deco, .ph-dock, .ph-bar, .ph-picker, .ph-hint, .ph-shade, .ph-edit-bar, .ph-pen")) { return true; }
    return false;
  }

  function hasDirectText(el) {
    var i, n;
    for (i = 0; i < el.childNodes.length; i++) {
      n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) { return true; }
    }
    return false;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var count = 0;
    var i, el, r, cs;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (isExcludedForFont(el)) { continue; }
      if (!hasDirectText(el)) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { count++; }
    }
    return count;
  }

  function overlapCount(sel) {
    var nodes = document.querySelectorAll(sel);
    var rects = [];
    var i, j, r, a, b, ox, oy, count = 0;
    for (i = 0; i < nodes.length; i++) {
      r = nodes[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 2 && oy > 2) { count++; }
      }
    }
    return count;
  }

  window.D24 = {
    PHASES: PHASES,
    STATIONS: STATIONS,
    pad2: pad2,
    findStation: findStation,
    formatResult: formatResult,
    renderMiniStrip: renderMiniStrip,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    overflowOk: overflowOk,
    smallTextCount: smallTextCount,
    overlapCount: overlapCount
  };
}(window, document));
