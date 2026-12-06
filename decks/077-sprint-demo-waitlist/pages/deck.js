/* Deck 077: Shared Data, Cross-Slide Store, Receipt & Layout Helpers */
(function () {
  var NS = "d077.";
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
    try {
      localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  var STORIES = [
    {
      id: "s1",
      code: "WL-101",
      slide: 3,
      title: "대기 명단에 이름 올리기",
      short: "대기 등록",
      summary: "마감 시간대에 손님이 대기 신청하면 순번을 받고 중복·오류를 막아요.",
      sp: 3,
      owner: "오지훈",
      acs: [
        "신규 등록 시 3번 이상 순번 자동 부여",
        "같은 손님 중복 등록 시 차단 안내",
        "빈 값·4자리 미만 번호 입력 시 차단"
      ]
    },
    {
      id: "s2",
      code: "WL-102",
      slide: 4,
      title: "자리가 나면 차례대로 알림",
      short: "순차 알림",
      summary: "예약이 취소되면 1번에게만 먼저 보내고, 건너뛰면 2번으로 넘겨요.",
      sp: 3,
      owner: "박소연",
      acs: [
        "취소 시 1번 손님에게만 발송(동시 발송 0)",
        "1번이 건너뛰면 2번에게 순서대로 알림",
        "수락 시 예약 확정·남은 알림 중단"
      ]
    },
    {
      id: "s3",
      code: "WL-103",
      slide: 5,
      title: "10분 안에 응답 없으면 다음 사람",
      short: "10분 만료",
      summary: "10분 타이머가 끝나면 자동 만료되고 2번에게 새 10분이 열려요.",
      sp: 3,
      owner: "박소연",
      acs: [
        "10분(00:00) 도달 시 1번 자동 만료",
        "만료 즉시 2번에게 새 10분 알림 승계",
        "만료된 1번이 늦게 수락 눌러도 차단"
      ]
    },
    {
      id: "s4",
      code: "WL-104",
      slide: 6,
      title: "같은 시간에 둘이 수락하면",
      short: "동시 수락",
      summary: "두 손님이 같은 시각에 수락을 눌러도 정원 1석만 확정돼야 해요.",
      sp: 5,
      owner: "이도윤",
      acs: [
        "단독 수락 시 즉시 예약 확정",
        "마감 뒤 후속 수락은 거절 안내",
        "동시 수락 시 1명만 확정(이중 예약 0건)"
      ]
    },
    {
      id: "s5",
      code: "WL-105",
      slide: 7,
      title: "점주 화면에서 대기 순서 바꾸기",
      short: "순서 변경",
      summary: "점주가 사유를 골라 순서를 바꾸면 이력이 남고 되돌릴 수 있어요.",
      sp: 3,
      owner: "오지훈",
      acs: [
        "사유 없이 변경 시 차단·사유 선택 안내",
        "사유 선택 후 이동 시 순번·이력 기록",
        "직전 변경 되돌리기 시 원래 순서 복구"
      ]
    }
  ];

  var DEFERRED = [
    {
      code: "WL-106",
      title: "알림톡 실패 시 문자(SMS) 자동 대체 발송",
      short: "문자 대체 발송",
      sp: 3,
      owner: "박소연",
      why: "문자 발송 대행사의 발신번호 사전 등록 심사가 12월 2일 기준 서류 보완으로 보류돼 테스트 발송 키를 아직 못 받았어요.",
      whyMeta: "심사 보류일: 2026. 12. 02. · 사유: 통신서비스 이용증명원 재제출",
      safe: "앱 푸시가 실패하면 점주 대기판에 붉은 배지로 바로 띄워서 매장에서 직접 전화를 걸 수 있게 안전장치를 걸어 뒀어요.",
      safeMeta: "현재 조치: 점주 화면 실패 배지 + 손님 뒷자리 표시 완료",
      next: "발신번호 승인 예정일인 12월 9일 직후, Sprint #15 첫 주(12월 10일)에 연동 테스트부터 바로 착수할게요.",
      nextMeta: "목표 일정: Sprint #15 (12/10 착수 · 3 SP)"
    },
    {
      code: "WL-107",
      title: "점주용 일별 대기 이탈 통계",
      short: "대기 이탈 통계",
      sp: 2,
      owner: "오지훈",
      why: "스토리 4·5를 다듬는 과정에서 점주 순서 변경 사유 기록을 필수로 넣느라 이틀을 더 썼고, 통계 화면 착수를 뒤로 미뤘어요.",
      whyMeta: "지연 사유: WL-105 사유 이력 설계 변경 (+2일 소요)",
      safe: "대기 등록·만료·취소 이벤트 로그는 이미 서버 DB에 그대로 쌓이고 있어요. 통계 화면만 붙이면 과거 기록도 유실 없이 보여요.",
      safeMeta: "현재 조치: 이벤트 로그 3종(등록·만료·취소) 적재 중",
      next: "Sprint #15 백로그로 넘겨서, 오늘 반려된 항목이나 알림 연동 다음 순서로 바로 마무리할게요.",
      nextMeta: "목표 일정: Sprint #15 백로그 이월 (2 SP)"
    }
  ];

  function defaultStory() {
    return { rev: 0, stamp: "none", ac: ["idle", "idle", "idle"] };
  }

  function normStory(raw) {
    var d = defaultStory();
    if (!raw || typeof raw !== "object") { return d; }
    var st = (raw.stamp === "pass" || raw.stamp === "fail") ? raw.stamp : "none";
    var ac = ["idle", "idle", "idle"];
    if (Array.isArray(raw.ac)) {
      for (var i = 0; i < 3; i++) {
        if (raw.ac[i] === "pass" || raw.ac[i] === "fail") { ac[i] = raw.ac[i]; }
      }
    }
    return { rev: typeof raw.rev === "number" ? raw.rev : 0, stamp: st, ac: ac };
  }

  var store = {
    getStory: function (id) {
      return normStory(shGet(id, null));
    },
    setStory: function (id, patch) {
      var cur = normStory(shGet(id, null));
      var next = normStory({
        rev: (typeof patch.rev === "number" ? patch.rev : cur.rev + 1),
        stamp: patch.stamp !== undefined ? patch.stamp : cur.stamp,
        ac: patch.ac !== undefined ? patch.ac : cur.ac
      });
      shSet(id, next);
      return next;
    },
    getDefer: function () {
      var raw = shGet("defer", null);
      if (raw && (raw.top === "WL-106" || raw.top === "WL-107")) {
        return { rev: typeof raw.rev === "number" ? raw.rev : 0, top: raw.top };
      }
      return { rev: 0, top: "WL-106" };
    },
    setDefer: function (topCode, explicitRev) {
      var cur = this.getDefer();
      var code = (topCode === "WL-107") ? "WL-107" : "WL-106";
      var rev = (typeof explicitRev === "number") ? explicitRev : (cur.rev + 1);
      var next = { rev: rev, top: code };
      shSet("defer", next);
      return next;
    },
    getAll: function () {
      var stories = {};
      for (var i = 0; i < STORIES.length; i++) {
        stories[STORIES[i].id] = this.getStory(STORIES[i].id);
      }
      return { stories: stories, deferTop: this.getDefer().top };
    },
    fillDemo: function () {
      var map = {
        s1: { stamp: "pass", ac: ["pass", "pass", "pass"] },
        s2: { stamp: "pass", ac: ["pass", "pass", "pass"] },
        s3: { stamp: "pass", ac: ["pass", "pass", "pass"] },
        s4: { stamp: "fail", ac: ["pass", "pass", "fail"] },
        s5: { stamp: "pass", ac: ["pass", "pass", "pass"] }
      };
      var ids = ["s1", "s2", "s3", "s4", "s5"];
      for (var i = 0; i < ids.length; i++) {
        var cur = this.getStory(ids[i]);
        this.setStory(ids[i], { rev: cur.rev + 1, stamp: map[ids[i]].stamp, ac: map[ids[i]].ac });
      }
      return this.getAll();
    },
    wipeAll: function () {
      var ids = ["s1", "s2", "s3", "s4", "s5"];
      for (var i = 0; i < ids.length; i++) {
        var cur = this.getStory(ids[i]);
        this.setStory(ids[i], { rev: cur.rev + 1, stamp: "none", ac: ["idle", "idle", "idle"] });
      }
      var curD = this.getDefer();
      shSet("defer", { rev: curD.rev + 1, top: "WL-106" });
      return this.getAll();
    }
  };

  function calcSummary(stories, deferTop) {
    var passCnt = 0, failCnt = 0, noneCnt = 0;
    var passSp = 0, failSp = 0, noneSp = 0;
    var carryover = [];
    for (var i = 0; i < STORIES.length; i++) {
      var meta = STORIES[i];
      var st = normStory(stories && stories[meta.id]);
      if (st.stamp === "pass") {
        passCnt++; passSp += meta.sp;
      } else if (st.stamp === "fail") {
        failCnt++; failSp += meta.sp;
        carryover.push({ code: meta.code, title: meta.short + " 재작업", sp: meta.sp, tag: "반려" });
      } else {
        noneCnt++; noneSp += meta.sp;
      }
    }
    var dList = (deferTop === "WL-107") ? [DEFERRED[1], DEFERRED[0]] : [DEFERRED[0], DEFERRED[1]];
    for (var j = 0; j < dList.length; j++) {
      carryover.push({ code: dList[j].code, title: dList[j].short, sp: dList[j].sp, tag: "이월" });
    }
    var carryoverSp = 0;
    for (var k = 0; k < carryover.length; k++) { carryoverSp += carryover[k].sp; }
    var pct = Math.round((passSp / 17) * 100);
    var hri = "S14-20261204-A" + passCnt + "R" + failCnt + "U" + noneCnt;
    return {
      passCnt: passCnt, failCnt: failCnt, noneCnt: noneCnt,
      passSp: passSp, failSp: failSp, noneSp: noneSp,
      pct: pct, carryover: carryover, carryoverSp: carryoverSp, hri: hri
    };
  }

  function storyMeta(id) {
    for (var i = 0; i < STORIES.length; i++) {
      if (STORIES[i].id === id) { return STORIES[i]; }
    }
    return STORIES[0];
  }

  /* Render common right-hand Acceptance & PO Stamp Stub for slides 3-7 */
  function renderStub(storyId, acStates, acReasons, stamp, prevAc) {
    var meta = storyMeta(storyId);
    var passN = 0, failN = 0;
    for (var i = 0; i < 3; i++) {
      if (acStates[i] === "pass") { passN++; }
      else if (acStates[i] === "fail") { failN++; }
    }
    var cntEl = document.getElementById("acCount");
    if (cntEl) {
      cntEl.className = "ac-counter tnum" + (failN > 0 ? " is-fail" : (passN === 3 ? " is-pass" : ""));
      if (failN > 0) { cntEl.textContent = passN + "통과 · " + failN + "실패"; }
      else if (passN === 3) { cntEl.textContent = "3/3 통과"; }
      else if (passN > 0) { cntEl.textContent = passN + "/3 통과"; }
      else { cntEl.textContent = "0/3 미확인"; }
    }
    var listEl = document.getElementById("acList");
    if (listEl) {
      var html = "";
      for (var j = 0; j < 3; j++) {
        var s = acStates[j];
        var cls = "ac-item" + (s === "pass" ? " is-pass" : (s === "fail" ? " is-fail" : ""));
        if (prevAc && prevAc[j] !== s) { cls += " is-changed"; }
        var bTxt = s === "pass" ? "통과" : (s === "fail" ? "실패" : "미확인");
        html += '<div class="' + cls + '" data-ac="' + (j + 1) + '">' +
          '<div class="ac-top"><span class="ac-num">조건 ' + (j + 1) + '</span><span class="ac-badge">' + bTxt + '</span></div>' +
          '<div class="ac-desc">' + esc(meta.acs[j]) + '</div>' +
          '<div class="ac-ev">' + esc(acReasons[j]) + '</div>' +
          '</div>';
      }
      listEl.innerHTML = html;
    }
    var msgEl = document.getElementById("stampMsg");
    var boxEl = document.getElementById("stampBox");
    var bPass = document.getElementById("btnPass");
    var bFail = document.getElementById("btnFail");
    var bClr = document.getElementById("btnClearStamp");
    if (msgEl) {
      msgEl.className = "po-msg" + (stamp === "pass" ? " is-pass" : (stamp === "fail" ? " is-fail" : ""));
      msgEl.textContent = stamp === "pass" ? "수락됨 · 파일에 남아요" : (stamp === "fail" ? "반려됨 · 15차 재작업" : "아직 판정 전");
    }
    if (boxEl) {
      if (stamp === "pass") {
        boxEl.innerHTML = '<div class="stamp-seal"><span class="stamp-kor">수락</span><span class="stamp-sub" data-deco-text>ACCEPTED</span></div>';
      } else if (stamp === "fail") {
        boxEl.innerHTML = '<div class="stamp-seal is-fail"><span class="stamp-kor">반려</span><span class="stamp-sub" data-deco-text>REJECTED</span></div>';
      } else {
        boxEl.innerHTML = '<div class="stamp-empty">도장 자리</div>';
      }
    }
    if (bPass) { bPass.className = "btn-stamp btn-stamp-pass" + (stamp === "pass" ? " is-on" : ""); }
    if (bFail) { bFail.className = "btn-stamp btn-stamp-fail" + (stamp === "fail" ? " is-on" : ""); }
    if (bClr) { bClr.disabled = (stamp === "none"); }
  }

  /* Deterministic inline SVG Barcode (CODE128 visual rhythm) */
  function barcodeSvg(w, h, seedStr) {
    var bars = [3, 1, 2, 1, 1, 3, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2];
    var shift = 0;
    for (var s = 0; s < seedStr.length; s++) { shift += seedStr.charCodeAt(s); }
    var x = 0;
    var rects = "";
    var idx = 0;
    while (x < w - 4) {
      var bw = bars[(idx + shift) % bars.length] * 2;
      if (idx % 2 === 0 && x + bw <= w) {
        rects += '<rect x="' + x + '" y="0" width="' + bw + '" height="' + h + '" fill="#14171D"/>';
      }
      x += bw;
      idx++;
    }
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + rects + '</svg>';
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.click();
    return true;
  }

  /* Layout + Font Size (>=18px outside data-deco-text) + Overflow Check */
  function checkLayout() {
    var issues = [];
    if (document.documentElement.scrollWidth > 1280) {
      issues.push("sw=" + document.documentElement.scrollWidth);
    }
    if (document.documentElement.scrollHeight > 720) {
      issues.push("sh=" + document.documentElement.scrollHeight);
    }
    var root = document.getElementById("stage-root");
    if (root) {
      var all = root.querySelectorAll("*");
      var small = 0;
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG" || tag === "PATH" || tag === "RECT" || tag === "POLYGON") { continue; }
        if (el.closest && el.closest("[data-deco-text]")) { continue; }
        var hasText = false;
        for (var c = 0; c < el.childNodes.length; c++) {
          if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
            hasText = true;
            break;
          }
        }
        if (!hasText) { continue; }
        var cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") { continue; }
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) { continue; }
        var fs = parseFloat(cs.fontSize);
        if (fs < 17.9) { small++; }
      }
      if (small > 0) { issues.push("small=" + small); }
    }
    return issues.length === 0 ? "ok" : issues.join(";");
  }

  function syncStoryLoad(id, curRev) {
    var kept = (typeof PH !== "undefined" && PH.kept) ? PH.kept(id, null) : null;
    var shared = shGet(id, null);
    var kObj = kept ? normStory(kept) : null;
    var sObj = shared ? normStory(shared) : null;
    if (kObj && (!sObj || kObj.rev >= sObj.rev)) {
      shSet(id, kObj);
      return kObj;
    }
    if (sObj && sObj.rev > (curRev || 0)) {
      return sObj;
    }
    return defaultStory();
  }

  function saveStoryBoth(id, stamp, ac, rev) {
    var obj = { rev: rev, stamp: stamp, ac: ac.slice() };
    if (typeof PH !== "undefined" && PH.keep) { PH.keep(id, obj); }
    shSet(id, obj);
    return obj;
  }

  window.D77 = {
    STORIES: STORIES,
    DEFERRED: DEFERRED,
    store: store,
    calcSummary: calcSummary,
    storyMeta: storyMeta,
    renderStub: renderStub,
    barcodeSvg: barcodeSvg,
    esc: esc,
    tap: tap,
    checkLayout: checkLayout,
    syncStoryLoad: syncStoryLoad,
    saveStoryBoth: saveStoryBoth
  };
})();
