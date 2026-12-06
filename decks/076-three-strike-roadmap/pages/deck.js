(function () {
  var NS = "d076.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) {
        return JSON.parse(v);
      }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try {
      localStorage.removeItem(NS + k);
    } catch (e) { }
  }

  var DATA = {
    today: "2026-10-05",
    company: "자리결소프트",
    product: "자리결",
    q4Limit: 16,
    baseDoneCount: 14,
    owners: ["박진우(개발)", "서도현(PM)", "강미선(영업)", "한소연(CS)"],
    months: ["10월", "11월", "12월"],
    meetings: {
      1: {
        num: 1,
        label: "1회 01.09",
        date: "2026-01-09",
        title: "1회차 · 1분기 계획 확정 및 3겹 규칙 제정 (2026-01-09)",
        line1: "1분기 계획 11건을 확정하고 '3겹(3회 밀림) 기능은 자동 이월 불가' 규칙을 합의했습니다.",
        line2: "계산대 실시간 동기화·다국어 예약(영·일)이 1분기 목록에 처음 등록되었습니다."
      },
      2: {
        num: 2,
        label: "2회 04.06",
        date: "2026-04-06",
        title: "2회차 · 1분기 마감 및 2분기 확정 (2026-04-06)",
        line1: "1분기 11건 중 완료 7건 · 이월 3건(1겹) · 중단 1건(단체 50인 이상 분할 예약)으로 마감했습니다.",
        line2: "신규 11건을 더해 2분기 14건을 시작했고, 3겹 후보 2건에 첫 번째 테두리가 붙었습니다."
      },
      3: {
        num: 3,
        label: "3회 07.06",
        date: "2026-07-06",
        title: "3회차 · 2분기 마감 및 3분기 확정 (2026-07-06)",
        line1: "2분기 14건 중 완료 7건 · 이월 5건(2겹 2건 포함) · 중단 2건(스탬프·음성 예약)으로 마감했습니다.",
        line2: "신규 5건을 더해 3분기 10건을 시작했고, 2겹에 도달한 2건에 다음 분기 경고 표식을 달았습니다."
      },
      4: {
        num: 4,
        label: "4회 10.05(오늘)",
        date: "2026-10-05",
        title: "4회차(오늘) · 3분기 마감 및 4분기 16주 확정 (2026-10-05)",
        line1: "진행 순서: ① 3분기 10건 마감 → ② 3겹 2건 최종 결정(한다·안 한다) → ③ 4분기 16주 도시락 확정.",
        line2: "오늘 결정은 이 파일(.pptm)에 기록되어 2027년 1분기(5회차) 회의의 출발점이 됩니다."
      }
    },
    q3Items: [
      { id: "Q3-01", title: "예약금 부분 결제", area: "결제", done: true, preRings: 0, postRings: 0, weeks: 3 },
      { id: "Q3-02", title: "재방문 자동 문자", area: "고객", done: true, preRings: 1, postRings: 1, weeks: 2 },
      { id: "Q3-03", title: "다지점 통합 정산표", area: "정산", done: true, preRings: 1, postRings: 1, weeks: 3 },
      { id: "Q3-04", title: "취소 사유 통계", area: "분석", done: true, preRings: 0, postRings: 0, weeks: 2 },
      { id: "Q3-05", title: "태블릿 대기 화면", area: "현장", done: true, preRings: 0, postRings: 0, weeks: 2 },
      { id: "Q3-06", title: "직원 근태·예약 연동", area: "운영", done: false, preRings: 0, postRings: 1, weeks: 3, origin: "3Q 이월" },
      { id: "Q3-07", title: "해외 번호 인증", area: "고객", done: false, preRings: 0, postRings: 1, weeks: 2, origin: "3Q 이월" },
      { id: "Q3-08", title: "예약 맞춤 질문지", area: "예약", done: false, preRings: 1, postRings: 2, weeks: 2, origin: "3Q 이월" },
      { id: "Q3-09", title: "계산대 실시간 동기화", area: "연동", done: false, preRings: 2, postRings: 3, weeks: 4, blocked: true, registered: "2026-01-09" },
      { id: "Q3-10", title: "다국어 예약(영·일)", area: "확장", done: false, preRings: 2, postRings: 3, weeks: 3, blocked: true, registered: "2026-01-09" }
    ],
    blockedDetail: {
      "Q3-09": {
        id: "Q3-09",
        title: "계산대 실시간 동기화",
        weeks: 4,
        registered: "2026-01-09",
        deciders: "윤정호·강미선·박진우",
        history: [
          { n: "1차", date: "04.06", who: "박진우(개발)", promised: "05.29", text: "문자 알림 전환이 3주 밀려 연동 규격 설계 미착수" },
          { n: "2차", date: "07.06", who: "강미선(영업)", promised: "08.28", text: "주요 계산대 제조사 2곳 규격서 지연으로 시험 매장 보류" },
          { n: "3차", date: "10.05", who: "박진우(개발)", promised: "09.25", text: "통합 정산표 장애 복구 2주 투입으로 공정 40%에서 중단" }
        ],
        reasons: [
          {
            id: "A",
            text: "기종이 11종으로 분산돼 유지 공수가 신규 매출을 초과함",
            reply: "기종별 실시간 연동은 중단하고 범용 CSV 일괄 정산으로 대체합니다."
          },
          {
            id: "B",
            text: "실시간 대신 5분 단위 단방향 정산 내보내기로 축소 대체",
            reply: "실시간 양방향 대신 5분 단위 자동 정산 내보내기를 4분기에 제공합니다."
          },
          {
            id: "C",
            text: "제조사 표준 규격 개방 전까지 외부 연동 착수를 공식 보류",
            reply: "계산대 제조사 표준 규격 확정 시점까지 연동 일정을 공식 보류합니다."
          }
        ]
      },
      "Q3-10": {
        id: "Q3-10",
        title: "다국어 예약(영·일)",
        weeks: 3,
        registered: "2026-01-09",
        deciders: "윤정호·서도현·한소연",
        history: [
          { n: "1차", date: "04.06", who: "서도현(PM)", promised: "06.12", text: "외국인 예약 비중 4.1% 집계로 국내 좌석 제한 우선 배치" },
          { n: "2차", date: "07.06", who: "한소연(CS)", promised: "09.04", text: "매장별 메뉴·안내 문구 번역 책임 주체(본사·점주) 미확정" },
          { n: "3차", date: "10.05", who: "윤정호(대표)", promised: "09.30", text: "예약금 부분 결제 출시와 겹쳐 프론트 인력 전원 투입" }
        ],
        reasons: [
          {
            id: "A",
            text: "외국인 예약 비중 5% 미만이라 전용 화면 투자 회수 난망",
            reply: "전용 영·일 화면은 보류하고 해외 번호 인증과 영문 안내서로 지원합니다."
          },
          {
            id: "B",
            text: "브라우저 자동 번역 호환만 정비하고 별도 문구 관리 중단",
            reply: "전용 화면 대신 브라우저 자동 번역이 깨지지 않게 화면 구조를 정비합니다."
          },
          {
            id: "C",
            text: "점주 직접 번역 부담이 커서 해외 번호 인증만 우선 제공",
            reply: "외국인 손님은 해외 휴대폰 인증으로 예약 가능하며 메뉴는 안내문으로 제공합니다."
          }
        ]
      }
    },
    q4NewItems: [
      { id: "Q4-01", title: "단체 예약금 자동 분할 청구", req: "영업", weeks: 3, defaultSlot: "commit" },
      { id: "Q4-02", title: "재방문 쿠폰 만료 알림", req: "CS", weeks: 2, defaultSlot: "commit" },
      { id: "Q4-03", title: "피크타임 좌석 회전율 리포트", req: "PM", weeks: 3, defaultSlot: "stretch" },
      { id: "Q4-04", title: "예약 대기자 실시간 순번 안내", req: "CS", weeks: 2, defaultSlot: "stretch" },
      { id: "Q4-05", title: "프랜차이즈 본사 공지 일괄 배포", req: "영업", weeks: 2, defaultSlot: "stretch" }
    ],
    pastDrops: [
      {
        id: "D-01",
        quarter: "1분기",
        title: "단체 50인 이상 분할 예약",
        registered: "2026-01-09",
        date: "2026-04-06",
        rings: 0,
        deciders: "윤정호·강미선",
        reason: "50인 이상 매장이 9곳(2.2%)뿐이라 유지 비용 초과",
        reply: "50인 이상 단체는 전담 매니저 수동 배정으로 지원합니다.",
        isToday: false
      },
      {
        id: "D-02",
        quarter: "2분기",
        title: "매장 자체 적립 스탬프",
        registered: "2026-01-09",
        date: "2026-07-06",
        rings: 1,
        deciders: "윤정호·서도현",
        reason: "예약 본업 밖 마케팅 영역이며 외부 연동으로 대체 가능",
        reply: "자체 스탬프 대신 외부 적립 서비스 연동 안내서를 제공합니다.",
        isToday: false
      },
      {
        id: "D-03",
        quarter: "2분기",
        title: "음성 전화 자동 예약 접수",
        registered: "2026-04-06",
        date: "2026-07-06",
        rings: 0,
        deciders: "박진우·한소연",
        reason: "매장 소음 오인식률이 높아 수동 확인 업무가 오히려 증가",
        reply: "부재중 문자 링크 자동 발송으로 웹 예약 전환을 돕습니다.",
        isToday: false
      }
    ]
  };

  function defaultClose() {
    return {
      phase: "open",
      decisions: { "Q3-09": null, "Q3-10": null }
    };
  }

  function normalizeClose(raw) {
    var base = defaultClose();
    if (!raw || typeof raw !== "object") { return base; }
    if (raw.phase === "open" || raw.phase === "blocked" || raw.phase === "done") {
      base.phase = raw.phase;
    }
    if (raw.decisions && typeof raw.decisions === "object") {
      ["Q3-09", "Q3-10"].forEach(function (id) {
        var d = raw.decisions[id];
        if (!d || typeof d !== "object") { return; }
        if (d.action === "keep" && d.owner && d.month) {
          base.decisions[id] = {
            action: "keep",
            owner: String(d.owner),
            month: String(d.month),
            date: DATA.today
          };
        } else if (d.action === "drop" && d.reasonId) {
          var meta = DATA.blockedDetail[id];
          var found = null;
          for (var i = 0; i < meta.reasons.length; i++) {
            if (meta.reasons[i].id === d.reasonId) { found = meta.reasons[i]; break; }
          }
          if (found) {
            base.decisions[id] = {
              action: "drop",
              reasonId: found.id,
              reason: found.text,
              reply: found.reply,
              date: DATA.today
            };
          }
        }
      });
    }
    if (base.phase === "open") {
      base.decisions = { "Q3-09": null, "Q3-10": null };
    } else if (base.decisions["Q3-09"] && base.decisions["Q3-10"]) {
      base.phase = "done";
    } else {
      base.phase = "blocked";
    }
    return base;
  }

  function defaultBoard() {
    return {
      slots: {
        "Q3-06": "commit",
        "Q3-07": "commit",
        "Q3-08": "commit",
        "Q4-01": "commit",
        "Q4-02": "commit",
        "Q4-03": "stretch",
        "Q4-04": "stretch",
        "Q4-05": "stretch"
      },
      touched: false
    };
  }

  function normalizeBoard(raw) {
    var base = defaultBoard();
    if (!raw || typeof raw !== "object") { return base; }
    if (raw.slots && typeof raw.slots === "object") {
      Object.keys(base.slots).forEach(function (k) {
        if (raw.slots[k] === "commit" || raw.slots[k] === "stretch") {
          base.slots[k] = raw.slots[k];
        }
      });
    }
    base.touched = Boolean(raw.touched);
    return base;
  }

  function defaultAck() {
    return { "D-01": true, "D-02": true, "D-03": true };
  }

  function normalizeAck(raw) {
    var base = defaultAck();
    if (!raw || typeof raw !== "object") { return base; }
    Object.keys(raw).forEach(function (k) {
      base[k] = Boolean(raw[k]);
    });
    return base;
  }

  function demoClose(kind) {
    var r9 = DATA.blockedDetail["Q3-09"].reasons[0];
    var r10 = DATA.blockedDetail["Q3-10"].reasons[0];
    if (kind === "blocked") {
      return { phase: "blocked", decisions: { "Q3-09": null, "Q3-10": null } };
    }
    if (kind === "half") {
      return {
        phase: "blocked",
        decisions: {
          "Q3-09": { action: "keep", owner: "박진우(개발)", month: "11월", date: DATA.today },
          "Q3-10": null
        }
      };
    }
    if (kind === "done-mix") {
      return {
        phase: "done",
        decisions: {
          "Q3-09": { action: "keep", owner: "박진우(개발)", month: "11월", date: DATA.today },
          "Q3-10": { action: "drop", reasonId: "A", reason: r10.text, reply: r10.reply, date: DATA.today }
        }
      };
    }
    if (kind === "done-keep") {
      return {
        phase: "done",
        decisions: {
          "Q3-09": { action: "keep", owner: "박진우(개발)", month: "11월", date: DATA.today },
          "Q3-10": { action: "keep", owner: "서도현(PM)", month: "12월", date: DATA.today }
        }
      };
    }
    if (kind === "done-drop") {
      return {
        phase: "done",
        decisions: {
          "Q3-09": { action: "drop", reasonId: "A", reason: r9.text, reply: r9.reply, date: DATA.today },
          "Q3-10": { action: "drop", reasonId: "A", reason: r10.text, reply: r10.reply, date: DATA.today }
        }
      };
    }
    return defaultClose();
  }

  function calcQ4(closeState, boardState) {
    var cs = normalizeClose(closeState);
    var bs = normalizeBoard(boardState);
    var committed = [];
    var stretch = [];
    var lockedCount = 0;

    ["Q3-09", "Q3-10"].forEach(function (id) {
      var d = cs.decisions[id];
      if (cs.phase !== "open" && d && d.action === "keep") {
        var meta = DATA.blockedDetail[id];
        committed.push({
          id: id,
          title: meta.title,
          weeks: meta.weeks,
          rings: 3,
          locked: true,
          tag: "고정 · " + d.owner.split("(")[0] + " " + d.month
        });
        lockedCount++;
      }
    });

    var carried = DATA.q3Items.slice(5, 8);
    carried.forEach(function (item) {
      var entry = {
        id: item.id,
        title: item.title,
        weeks: item.weeks,
        rings: item.postRings,
        locked: false,
        tag: "이월 · " + item.postRings + "겹"
      };
      if (bs.slots[item.id] === "stretch") {
        stretch.push(entry);
      } else {
        committed.push(entry);
      }
    });

    DATA.q4NewItems.forEach(function (item) {
      var entry = {
        id: item.id,
        title: item.title,
        weeks: item.weeks,
        rings: 0,
        locked: false,
        tag: "신규 · " + item.req
      };
      if (bs.slots[item.id] === "stretch") {
        stretch.push(entry);
      } else {
        committed.push(entry);
      }
    });

    var commitWeeks = 0;
    committed.forEach(function (x) { commitWeeks += x.weeks; });
    var stretchWeeks = 0;
    stretch.forEach(function (x) { stretchWeeks += x.weeks; });

    return {
      committed: committed,
      stretch: stretch,
      commitWeeks: commitWeeks,
      stretchWeeks: stretchWeeks,
      limit: DATA.q4Limit,
      over: Math.max(0, commitWeeks - DATA.q4Limit),
      remain: Math.max(0, DATA.q4Limit - commitWeeks),
      lockedCount: lockedCount,
      isClosed: cs.phase !== "open"
    };
  }

  function calcDrops(closeState) {
    var cs = normalizeClose(closeState);
    var list = [];
    ["Q3-09", "Q3-10"].forEach(function (id) {
      var d = cs.decisions[id];
      if (cs.phase !== "open" && d && d.action === "drop") {
        var meta = DATA.blockedDetail[id];
        list.push({
          id: id,
          quarter: "오늘",
          title: meta.title,
          registered: meta.registered,
          date: d.date,
          rings: 3,
          deciders: meta.deciders,
          reason: d.reason,
          reply: d.reply,
          isToday: true
        });
      }
    });
    for (var i = 0; i < DATA.pastDrops.length; i++) {
      list.push(DATA.pastDrops[i]);
    }
    return list;
  }

  /* Probe helpers */
  function countSmallText(minPx) {
    var floor = minPx || 18;
    var root = document.querySelector(".slide") || document.body;
    var els = root.querySelectorAll("*");
    var count = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-edit-bar, .ph-pen-bar, .ph-toast, [data-ph-ui]")) {
        continue;
      }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) {
        continue;
      }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      var fs = parseFloat(st.fontSize);
      if (fs < floor - 0.1) { count++; }
    }
    return count;
  }

  function checkBounds() {
    var root = document.querySelector(".slide") || document.body;
    var els = root.querySelectorAll(".bento-cell, .bento-tray, .bento-dark, .bento-alarm, .tile, button");
    var bad = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-edit-bar, .ph-pen-bar, .ph-toast, [data-ph-ui]")) {
        continue;
      }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) {
        bad++;
      }
    }
    return bad;
  }

  function countTileOverlaps(sel) {
    var els = document.querySelectorAll(sel || ".tile");
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      var st = window.getComputedStyle(els[i]);
      if (st.display === "none" || st.visibility === "hidden") { continue; }
      var r = els[i].getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      rects.push(r);
    }
    var pairs = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var ra = rects[a], rb = rects[b];
        var ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        var oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ox > 1 && oy > 1) { pairs++; }
      }
    }
    return pairs;
  }

  function checkTextOverflow(sel) {
    var els = document.querySelectorAll(sel || ".tile, .q4-tile, .q4-row, .drop-row");
    var bad = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") { continue; }
      if (el.clientWidth === 0 || el.clientHeight === 0) { continue; }
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) {
        bad++;
      }
    }
    return bad;
  }

  window.RM = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    defaultClose: defaultClose,
    normalizeClose: normalizeClose,
    defaultBoard: defaultBoard,
    normalizeBoard: normalizeBoard,
    defaultAck: defaultAck,
    normalizeAck: normalizeAck,
    demoClose: demoClose,
    calcQ4: calcQ4,
    calcDrops: calcDrops,
    countSmallText: countSmallText,
    checkBounds: checkBounds,
    countTileOverlaps: countTileOverlaps,
    checkTextOverflow: checkTextOverflow
  };
})();
