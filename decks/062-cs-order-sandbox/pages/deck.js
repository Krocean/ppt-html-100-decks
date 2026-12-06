/* 덱 062 공통 자료·계산·저장소·검증 도우미 (ES5) */
(function (window, document) {
  "use strict";

  var DATA = {
    company: "살림창고",
    system: "살림OMS v2.4",
    trainDate: "2026년 12월 8일",
    settleDate: "2026년 12월 11일(금)",
    cohort: "14기",
    prevCohort: "13기",
    orders: [
      {
        id: "SL-261207-041",
        date: "12/07 09:14",
        name: "김지훈",
        phone4: "4821",
        phoneMask: "010-****-4821",
        items: [
          { id: "i1", name: "대나무 도마 1개", price: 18000 },
          { id: "i2", name: "실리콘 주걱 1개", price: 7000 }
        ],
        itemSum: 25000,
        shipFee: 3000,
        paid: 28000,
        payMethod: "가온카드 (4412)",
        status: "배송준비",
        group: "prep",
        addr: "서울시 은하구 나래로 42, 302호",
        tracking: ""
      },
      {
        id: "SL-261207-042",
        date: "12/07 10:38",
        name: "김지훈",
        phone4: "7390",
        phoneMask: "010-****-7390",
        items: [
          { id: "i1", name: "밀폐용기 4종", price: 26000 },
          { id: "i2", name: "수세미 묶음", price: 6000 }
        ],
        itemSum: 32000,
        shipFee: 0,
        paid: 32000,
        payMethod: "미르은행 이체",
        status: "배송중",
        group: "ship",
        addr: "경기도 솔빛시 바람길 118, 105동 402호",
        tracking: "푸른택배 PR-881904210"
      },
      {
        id: "SL-261207-043",
        date: "12/07 13:05",
        name: "오미경",
        phone4: "2156",
        phoneMask: "010-****-2156",
        items: [
          { id: "i1", name: "규조토 발매트 1개", price: 21000 },
          { id: "i2", name: "욕실 슬리퍼 1켤레", price: 9000 }
        ],
        itemSum: 30000,
        shipFee: 0,
        paid: 30000,
        payMethod: "새빛카드 (8831)",
        status: "결제완료",
        group: "prep",
        addr: "인천시 연꽃구 물결로 74, 204동 901호",
        newAddrSample: "인천시 연꽃구 하늘로 90, 502호",
        tracking: ""
      },
      {
        id: "SL-261207-044",
        date: "12/07 14:22",
        name: "윤태영",
        phone4: "6044",
        phoneMask: "010-****-6044",
        items: [
          { id: "i1", name: "빨래 건조대 1개", price: 42000 }
        ],
        itemSum: 42000,
        shipFee: 0,
        paid: 42000,
        payMethod: "하늘카드 (1190)",
        status: "출고완료",
        group: "ship",
        addr: "부산시 다온구 파도로 31, 804호",
        newAddrSample: "부산시 다온구 해변로 12, 305호",
        tracking: "푸른택배 PR-882014392"
      },
      {
        id: "SL-261206-088",
        date: "12/06 16:40",
        name: "한소라",
        phone4: "9512",
        phoneMask: "010-****-9512",
        items: [
          { id: "i1", name: "세탁세제 3L (1개)", price: 16000 },
          { id: "i2", name: "섬유유연제 2L (1개)", price: 12000 },
          { id: "i3", name: "청소포 3팩 (1개)", price: 9000 }
        ],
        itemSum: 37000,
        shipFee: 0,
        paid: 37000,
        payMethod: "바다카드 (5509)",
        status: "배송완료",
        group: "done",
        addr: "대전시 가람구 숲길 55, 1102호",
        tracking: "푸른택배 PR-881602114"
      },
      {
        id: "SL-261206-091",
        date: "12/06 18:15",
        name: "강도현",
        phone4: "3378",
        phoneMask: "010-****-3378",
        items: [
          { id: "i1", name: "접이식 수납함 2개", price: 28000 },
          { id: "i2", name: "옷걸이 20개", price: 10000 }
        ],
        itemSum: 38000,
        shipFee: 0,
        paid: 38000,
        payMethod: "다온카드 (7724)",
        status: "배송완료",
        group: "done",
        addr: "광주시 새별구 들길 19, 301동 603호",
        tracking: "푸른택배 PR-881609480"
      }
    ],
    mistakes: [
      { code: "M1", slide: 4, label: "확인 전 상세 열기", prev: 4, px: 392, py: 112, zone: "주문 목록 행" },
      { code: "M2", slide: 5, label: "출고 후 메모만 남김", prev: 5, px: 392, py: 238, zone: "주문 상세 우측" },
      { code: "M3", slide: 6, label: "귀책 사유 오선택", prev: 2, px: 104, py: 312, zone: "환불 창 사유란" },
      { code: "M4", slide: 6, label: "전체 취소 오클릭", prev: 1, px: 104, py: 404, zone: "환불 창 좌하단" },
      { code: "M5", slide: 7, label: "지연 중 환불 재클릭", prev: 6, px: 392, py: 404, zone: "환불 실행 단추" },
      { code: "M6", slide: 9, label: "혼자 해 보기 확인·품목 실수", prev: 1, px: 104, py: 174, zone: "본인 확인·품목란" }
    ],
    contacts: [
      {
        name: "정민호 파트장",
        team: "정산운영팀",
        ext: "4215",
        seat: "자리 B-01",
        scope: "이중 환불·결제 오류·초과액 회수",
        firstWords: "주문번호 · 중복 요청번호 2개 · 승인 시각"
      },
      {
        name: "이수진 담당",
        team: "물류연동팀",
        ext: "4308",
        seat: "자리 C-02",
        scope: "출고 후 회수·택배 송장 정지",
        firstWords: "주문번호 · 운송장 번호 · 새 배송지"
      },
      {
        name: "최우진 대리",
        team: "전산지원팀",
        ext: "4501",
        seat: "채널 #oms-도움",
        scope: "화면 응답 지연·권한 잠김",
        firstWords: "발생 시각 · 눌렀던 단추 · 오류 문구"
      }
    ]
  };

  function fmtWon(n) {
    var num = Number(n) || 0;
    var sign = num < 0 ? "-" : "";
    var abs = Math.abs(Math.round(num));
    return sign + String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function getOrder(id) {
    var i;
    for (i = 0; i < DATA.orders.length; i++) {
      if (DATA.orders[i].id === id) { return DATA.orders[i]; }
    }
    return null;
  }

  function statusBadgeClass(st) {
    if (st === "결제완료" || st === "배송준비") { return "o-badge o-badge-blue"; }
    if (st === "출고완료" || st === "배송중") { return "o-badge o-badge-amber"; }
    if (st === "배송완료") { return "o-badge o-badge-green"; }
    return "o-badge o-badge-gray";
  }

  function calcRefund(order, selectedIds, reason) {
    var sum = 0, i, fee, refund, remain;
    if (!order) { return { itemSum: 0, fee: 0, refund: 0, remain: 0 }; }
    for (i = 0; i < order.items.length; i++) {
      if (selectedIds.indexOf(order.items[i].id) >= 0) {
        sum += order.items[i].price;
      }
    }
    fee = 0;
    if (reason === "change" && sum > 0) {
      fee = sum < 3000 ? sum : 3000;
    }
    refund = sum - fee;
    remain = order.paid - refund;
    return { itemSum: sum, fee: fee, refund: refund, remain: remain };
  }

  /* 장 사이 공유 저장소 (deck-rules.md 3절 나: try/catch + 메모리 폴백) */
  var NS = "d062.", mem = {};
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

  function emptyCounts() {
    return { M1: 0, M2: 0, M3: 0, M4: 0, M5: 0, M6: 0 };
  }

  function readMistakes() {
    var raw = shGet("mistakes", null);
    var out = { v: 1, t: 0, counts: emptyCounts() };
    var k;
    if (raw && raw.counts) {
      out.t = Number(raw.t) || 0;
      for (k in out.counts) {
        if (out.counts.hasOwnProperty(k)) {
          out.counts[k] = Math.max(0, parseInt(raw.counts[k], 10) || 0);
        }
      }
    }
    return out;
  }

  function writeMistakes(obj) {
    var safe = { v: 1, t: (obj && obj.t) ? obj.t : Date.now(), counts: emptyCounts() };
    var k;
    if (obj && obj.counts) {
      for (k in safe.counts) {
        if (safe.counts.hasOwnProperty(k)) {
          safe.counts[k] = Math.max(0, parseInt(obj.counts[k], 10) || 0);
        }
      }
    }
    shSet("mistakes", safe);
    return safe;
  }

  function addMistake(code) {
    var cur = readMistakes();
    if (!cur.counts.hasOwnProperty(code)) { return cur; }
    cur.counts[code] += 1;
    cur.t = Date.now();
    return writeMistakes(cur);
  }

  function resetMistakes() {
    return writeMistakes({ v: 1, t: Date.now(), counts: emptyCounts() });
  }

  function sumCounts(counts) {
    var total = 0, k;
    if (!counts) { return 0; }
    for (k in counts) {
      if (counts.hasOwnProperty(k)) { total += (Number(counts[k]) || 0); }
    }
    return total;
  }

  /* 배치·글자 크기·잘림 자동 점검 함수 (확인 식용) */
  function checkLayout() {
    var docOv = document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720;
    var main = document.querySelector(".oms-main");
    var mainOv = main ? (main.scrollHeight > main.clientHeight + 2 || main.scrollWidth > main.clientWidth + 2) : false;
    var all = document.body.getElementsByTagName("*");
    var small = 0, clip = 0, i, el, cs, node, hasTxt, fs;
    var skipSel = ".oms-chrome-meta, .oms-disclaimer, .ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-ring, .ph-shade, .ph-progress";

    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|NOSCRIPT|SVG|PATH|RECT|CIRCLE|LINE|POLYLINE|POLYGON)$/i.test(el.tagName)) { continue; }
      if (el.offsetWidth === 0 && el.offsetHeight === 0) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      if (el.closest && el.closest(skipSel)) { continue; }

      hasTxt = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasTxt = true; break; }
      }
      if (hasTxt) {
        fs = parseFloat(cs.fontSize) || 0;
        if (fs < 17.9) { small += 1; }
      }
      if (el.className && typeof el.className === "string" && (el.className.indexOf("oms-nowrap") >= 0 || el.className.indexOf("oms-cell") >= 0)) {
        if (el.scrollWidth > el.clientWidth + 2) { clip += 1; }
      }
      if (el.clientHeight >= 40 && cs.overflowY === "hidden" && !/^(H1|H2|H3|INPUT|BUTTON|SELECT|TEXTAREA)$/i.test(el.tagName)) {
        if (el.scrollHeight > el.clientHeight + 2) { clip += 1; }
      }
    }
    return "ov=" + ((docOv || mainOv) ? 1 : 0) + ";small=" + small + ";clip=" + clip;
  }

  window.O62 = {
    DATA: DATA,
    fmtWon: fmtWon,
    getOrder: getOrder,
    statusBadgeClass: statusBadgeClass,
    calcRefund: calcRefund,
    store: {
      get: shGet,
      set: shSet,
      del: shDel,
      read: readMistakes,
      write: writeMistakes,
      addMistake: addMistake,
      resetMistakes: resetMistakes,
      emptyCounts: emptyCounts,
      sumCounts: sumCounts
    },
    checkLayout: checkLayout
  };
}(window, document));
