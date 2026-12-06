/* 덱 072 공통 자료·계산·공유 저장소·확인 식 도우미 */
(function () {
  var NS = "d072.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {}
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) {}
  }

  var DATA = {
    docId: "RFC-042",
    docName: "주문-결제 큐 전환 설계",
    date: "2026-12-05",
    author: "서도현 · 주문 플랫폼",
    nav: [
      { n: 1, label: "1 개요" },
      { n: 2, label: "2 현재" },
      { n: 3, label: "3 제안" },
      { n: 4, label: "4 대안" },
      { n: 5, label: "5 확정" }
    ],
    incidents: [
      { when: "11/14 20:08", lat: "3.2초 지연", fail: "503 실패 1,920건", note: "30초 지속 · 장바구니 동반 정지" },
      { when: "11/21 20:12", lat: "2.8초 지연", fail: "503 실패 1,440건", note: "25초 지속 · 스레드 풀 고갈" },
      { when: "11/28 20:05", lat: "3.5초 지연", fail: "503 실패 2,280건", note: "35초 지속 · 주문 마감 연장" }
    ],
    questions: [
      {
        q: "q1", tag: "Q1", reviewer: "박지훈", role: "SRE",
        shortTitle: "큐가 죽으면", title: "큐가 죽으면요?", sub: "브로커 정지 검증",
        prompt: "Q1 박지훈(SRE): \"주문 큐가 죽으면 요청은 어디로 가나요?\"",
        preset: { load: 120, mq: "off", wkr: "on", pg: "fast", rollback: false },
        ruleText: "3중 복제(Multi-AZ) · 5초 자동 절체 · API 로컬 스풀 3,000건",
        defParams: { to: 4, rt: 2, wk: 180, bl: 120 }
      },
      {
        q: "q2", tag: "Q2", reviewer: "윤채린", role: "결제 팀",
        shortTitle: "결제사 느리면", title: "결제사가 느려지면요?", sub: "3초 지연·타임아웃",
        prompt: "Q2 윤채린(결제): \"결제사가 3초 느려지면 어디에 쌓이나요?\"",
        preset: { load: 120, mq: "on", wkr: "on", pg: "slow", rollback: false },
        ruleText: "타임아웃 4초 이상 유지 · 지연 시 워커 360슬롯 자동 증설",
        defParams: { to: 4, rt: 2, wk: 360, bl: 0 }
      },
      {
        q: "q3", tag: "Q3", reviewer: "강민석", role: "데이터 팀",
        shortTitle: "열 배가 오면", title: "열 배가 오면요?", sub: "1,200 req/s 적재",
        prompt: "Q3 강민석(데이터): \"저녁 8시 요청이 열 배 오면 버티나요?\"",
        preset: { load: 1200, mq: "on", wkr: "on", pg: "fast", rollback: false },
        ruleText: "큐 상한 30,000건 확보 · 적재 500건 초과 시 360슬롯 확장",
        defParams: { to: 4, rt: 2, wk: 360, bl: 0 }
      },
      {
        q: "q4", tag: "Q4", reviewer: "이수진", role: "보안",
        shortTitle: "배포 중이면", title: "배포 중이면요?", sub: "무중단·멱등키",
        prompt: "Q4 이수진(보안): \"배포 중 절반이 내려가면 중복·유실은요?\"",
        preset: { load: 120, mq: "on", wkr: "deploy", pg: "fast", rollback: false },
        ruleText: "롤링 배포 50% 이상 유지 · 주문 멱등키 24시간 중복 차단",
        defParams: { to: 4, rt: 2, wk: 180, bl: 0 }
      },
      {
        q: "q5", tag: "Q5", reviewer: "정태오", role: "기술 총괄",
        shortTitle: "되돌릴 수 있나", title: "되돌릴 수 있나요?", sub: "동기 복귀 스위치",
        prompt: "Q5 정태오(총괄): \"장애 시 기존 동기 경로로 되돌릴 수 있나요?\"",
        preset: { load: 120, mq: "on", wkr: "on", pg: "fast", rollback: true },
        ruleText: "기능 스위치 30초 내 동기 복귀 · 잔여 큐 소진 후 워커 종료",
        defParams: { to: 4, rt: 2, wk: 180, bl: 0 }
      }
    ],
    drawbacks: [
      {
        id: "d1",
        title: "1. 결과적 일관성 (0.2~3.0초 시차)",
        desc: "주문 접수(202) 직후 결제 완료까지 시차 발생.",
        mitigation: "대책: 주문 화면에 '결제 확인 중' 상태와 5초 폴링 추가."
      },
      {
        id: "d2",
        title: "2. 운영 구성요소 2종 추가",
        desc: "브로커(MQ)와 격리 큐(DLQ) 경보 및 재처리 부담 증가.",
        mitigation: "대책: 큐 적재량 경보 및 운영자 수동 재처리 도구 신설."
      },
      {
        id: "d3",
        title: "3. 최소 1회 전달에 따른 중복 위험",
        desc: "워커 재시도 중 동일 주문이 2회 결제될 가능성 존재.",
        mitigation: "대책: 주문 단위 멱등키 24시간 DB 유일 제약 적용."
      }
    ]
  };

  function getQ(qCode) {
    for (var i = 0; i < DATA.questions.length; i++) {
      if (DATA.questions[i].q === qCode) { return DATA.questions[i]; }
    }
    return DATA.questions[1];
  }

  function makeComment(qCode, to, rt, wk, bl) {
    var qObj = getQ(qCode);
    return {
      q: qObj.q,
      tag: qObj.tag,
      reviewer: qObj.reviewer,
      role: qObj.role,
      shortTitle: qObj.shortTitle,
      title: qObj.title,
      to: to,
      rt: rt,
      wk: wk,
      backlog: bl,
      shortParams: to + "초 · " + rt + "회 · 워커 " + wk + " · 밀림 " + bl,
      paramsText: "타임아웃 " + to + "초 · 재시도 " + rt + "회 · 워커 " + wk + "슬롯 · 밀림 " + bl + "건/초",
      ruleText: qObj.ruleText,
      adopted: true
    };
  }

  var DEFAULT_COMMENTS = DATA.questions.map(function (qObj) {
    var p = qObj.defParams;
    return makeComment(qObj.q, p.to, p.rt, p.wk, p.bl);
  });

  function calcSync(load, lat) {
    var L = (load === 40) ? 40 : 120;
    var T = Number(lat);
    if ([0.2, 1, 1.5, 3, 5].indexOf(T) < 0) { T = 0.2; }
    var cap = Math.round(180 / T);
    var ok = Math.min(L, cap);
    var drop = Math.max(0, L - cap);
    var dropPct = Math.round((drop / L) * 100);
    var used = Math.min(180, Math.round(L * T));
    var usedPct = Math.round((used / 180) * 100);
    var satSec = (L * T > 180) ? Number((180 / L).toFixed(1)) : null;
    var drop30 = drop * 30;
    var level = "ok";
    if (drop > 0) { level = "bad"; }
    else if (used >= 180 || usedPct >= 60) { level = "warn"; }
    return {
      load: L, lat: T, cap: cap, ok: ok, drop: drop,
      dropPct: dropPct, used: used, usedPct: usedPct,
      satSec: satSec, drop30: drop30, level: level
    };
  }

  function calcProposed(st) {
    var load = (st.load === 1200) ? 1200 : 120;
    var mq = (st.mq === "off") ? "off" : "on";
    var wkr = (st.wkr === "off" || st.wkr === "deploy") ? st.wkr : "on";
    var pg = (st.pg === "slow" || st.pg === "off") ? st.pg : "fast";
    var to = Math.max(1, Math.min(5, parseInt(st.to, 10) || 4));
    var rt = Math.max(0, Math.min(5, parseInt(st.rt, 10) || 0));
    var wk = ([180, 360, 540].indexOf(st.wk) >= 0) ? st.wk : 180;
    var rb = !!st.rollback;

    var api503 = 0, ok = 0, backlog = 0, dlq = 0, cap = 0;
    var jamAt = "none", status = "ok", verdict = "", banner = "", drainSec = 0;

    if (rb) {
      if (pg === "off") {
        api503 = load; ok = 0; backlog = 0; dlq = 0; jamAt = "pg"; status = "bad";
        verdict = "동기 복귀 중 결제사 정지 · 503 오류 초당 " + load + "건";
        banner = "기존 동기 경로 우회 중 · 결제사 응답 없음";
      } else {
        var pgLat = (pg === "fast") ? 0.2 : 3.0;
        cap = Math.round(180 / pgLat);
        ok = Math.min(load, cap);
        api503 = Math.max(0, load - cap);
        drainSec = (pg === "fast") ? 0.7 : 10.0;
        jamAt = (api503 > 0) ? "pg" : "none";
        status = (api503 > 0) ? "warn" : "ok";
        verdict = "30초 내 동기 복귀 가능 · 잔여 큐 600건 " + drainSec + "초 소진";
        banner = "기능 스위치 활성 · 신규 유입 동기 우회 (503 " + api503 + "건/초)";
      }
      return {
        load: load, mq: mq, wkr: wkr, pg: pg, to: to, rt: rt, wk: wk, rb: rb,
        effSlots: 180, cap: cap, api503: api503, ok: ok, backlog: backlog, dlq: dlq,
        jamAt: jamAt, status: status, verdict: verdict, banner: banner, drainSec: drainSec
      };
    }

    var effSlots = (wkr === "off") ? 0 : (wkr === "deploy" ? Math.round(wk / 2) : wk);

    if (mq === "off") {
      api503 = 0; ok = 0; backlog = load; dlq = 0; jamAt = "mq"; status = "bad";
      verdict = "주문 큐 정지 · API 스풀에 +" + load + "건/초 적재 (복제 절체 필요)";
      banner = "주문 큐 정지 · API 로컬 스풀 +" + load + "건/초 적재";
    } else if (wkr === "off") {
      api503 = 0; ok = 0; backlog = load; dlq = 0; jamAt = "wkr"; status = "warn";
      verdict = "워커 정지 · 503 0건 유지 · 큐에 +" + load + "건/초 적재";
      banner = "결제 워커 정지 · 주문 큐 내부에 +" + load + "건/초 적재";
    } else if (pg === "fast") {
      cap = Math.floor(effSlots / 0.2);
      ok = Math.min(load, cap);
      backlog = Math.max(0, load - cap);
      jamAt = (backlog > 0) ? "wkr" : "none";
      status = (backlog > 0) ? "warn" : "ok";
      if (backlog > 0) {
        verdict = "열 배 폭주 · 503 0건 · 한도(" + cap + "/s) 초과 +" + backlog + "건/초 적재";
        banner = "유입 " + load.toLocaleString("en-US") + "/s · 주문 큐에 +" + backlog + "건/초 흡수 중";
      } else if (wkr === "deploy") {
        verdict = "배포 중 50%(" + effSlots + "슬롯)로 한도 " + cap + "/s · 무중단 통과";
        banner = "롤링 배포 중(50%) · 멱등키 적용 · 병목 없음";
      } else {
        verdict = "밀림 해소 · 초당 " + ok.toLocaleString("en-US") + "건 정상 처리 (한도 " + cap.toLocaleString("en-US") + "/s)";
        banner = "전 구간 정상 흐름 · 주문 503 0건 · 병목 없음";
      }
    } else if (pg === "slow") {
      if (to >= 3) {
        cap = Math.floor(effSlots / 3.0);
        ok = Math.min(load, cap);
        backlog = Math.max(0, load - cap);
        jamAt = (backlog > 0) ? "pg" : "none";
        status = (backlog > 0) ? "warn" : "ok";
        if (backlog > 0) {
          verdict = "결제사 3초 지연 · 503 0건 유지, 큐에 +" + backlog + "건/초 적재";
          banner = "결제사 3.0초 지연 · 주문 큐에 +" + backlog + "건/초 밀림";
        } else {
          verdict = "워커 " + effSlots + " · 타임아웃 " + to + "초로 밀림 해소 (0건/초)";
          banner = "결제사 3.0초 지연 흡수 완료 · 밀림 0건/초";
        }
      } else {
        var holdSlow = to * (1 + rt);
        cap = Math.floor(effSlots / holdSlow);
        ok = 0;
        dlq = Math.min(load, cap);
        backlog = Math.max(0, load - cap);
        jamAt = "pg";
        status = "bad";
        verdict = "타임아웃 " + to + "초 < 3초 · 재시도 폭풍(+" + backlog + "/s · DLQ " + dlq + ")";
        banner = "조기 타임아웃(" + holdSlow + "초 점유) · 큐 +" + backlog + "/s 밀림 · DLQ " + dlq + "/s";
      }
    } else {
      var holdOff = to * (1 + rt);
      cap = Math.floor(effSlots / holdOff);
      ok = 0;
      dlq = Math.min(load, cap);
      backlog = Math.max(0, load - cap);
      jamAt = (backlog > 0) ? "pg" : "dlq";
      status = (backlog > 0) ? "bad" : "warn";
      if (backlog > 0) {
        verdict = "결제사 정지 · 건당 " + holdOff + "초 점유, 큐 +" + backlog + "건/초 밀림";
        banner = "외부 결제사 정지 · 주문 큐 +" + backlog + "/s 적재 · DLQ " + dlq + "/s";
      } else {
        verdict = "결제사 정지 · 큐 밀림 0건/초, 초당 " + dlq + "건 전량 DLQ 안전 격리";
        banner = "외부 결제사 정지 · 밀림 없이 전량 DLQ 격리 중";
      }
    }

    return {
      load: load, mq: mq, wkr: wkr, pg: pg, to: to, rt: rt, wk: wk, rb: rb,
      effSlots: effSlots, cap: cap, api503: api503, ok: ok, backlog: backlog, dlq: dlq,
      jamAt: jamAt, status: status, verdict: verdict, banner: banner, drainSec: drainSec
    };
  }

  function buildApprovalSpec(adopted) {
    var list = (adopted || []).slice(0, 5);
    var items = [
      { t: "rect", x: 0, y: 0, w: 1280, h: 64, fill: "#FFFFFF" },
      { t: "line", x1: 0, y1: 64, x2: 1280, y2: 64, line: "#CBD5E1", lw: 1 },
      { t: "rect", x: 40, y: 16, w: 120, h: 32, fill: "#EFF6FF", line: "#93C5FD", lw: 1, r: 6, s: "RFC-042", c: "#1E40AF", z: 18, b: 1, f: "Malgun Gothic" },
      { t: "text", x: 176, y: 18, w: 680, h: 32, s: "주문-결제 큐 전환 설계 — 승인 조건 확정본", c: "#0F172A", z: 20, b: 1, al: "l", va: "m", wrap: false, f: "Malgun Gothic" },
      { t: "rect", x: 1060, y: 14, w: 180, h: 36, fill: "#F0FDF4", line: "#22C55E", lw: 1.5, r: 8, s: "조건부 승인", c: "#15803D", z: 18, b: 1, f: "Malgun Gothic" },
      { t: "text", x: 40, y: 84, w: 1200, h: 42, s: "아키텍처 리뷰 승인 조건 (채택 " + list.length + "건)", c: "#0F172A", z: 28, b: 1, al: "l", va: "m", wrap: false, f: "Malgun Gothic" }
    ];

    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var ry = 144 + i * 96;
      items.push({ t: "rect", x: 40, y: ry, w: 1200, h: 84, fill: "#FFFFFF", line: "#CBD5E1", lw: 1, r: 8 });
      items.push({ t: "rect", x: 40, y: ry, w: 6, h: 84, fill: "#1D4ED8" });
      items.push({ t: "text", x: 62, y: ry + 10, w: 280, h: 30, s: c.tag + " · " + c.reviewer + " (" + c.role + ")", c: "#1D4ED8", z: 18, b: 1, al: "l", va: "m", wrap: false, f: "Malgun Gothic" });
      items.push({ t: "text", x: 356, y: ry + 10, w: 860, h: 30, s: c.paramsText, c: "#0F172A", z: 18, b: 1, al: "l", va: "m", wrap: false, f: "Malgun Gothic" });
      items.push({ t: "text", x: 62, y: ry + 44, w: 1154, h: 32, s: c.ruleText, c: "#475569", z: 18, b: 0, al: "l", va: "m", wrap: false, f: "Malgun Gothic" });
    }

    items.push({ t: "line", x1: 40, y1: 636, x2: 1240, y2: 636, line: "#CBD5E1", lw: 1 });
    items.push({ t: "text", x: 40, y: 650, w: 1200, h: 32, s: "작성: 서도현(주문 플랫폼) · 리뷰: 박지훈·윤채린·강민석·이수진·정태오 · 2026-12-05 (지어낸 예시)", c: "#475569", z: 18, b: 0, al: "l", va: "m", wrap: false, f: "Malgun Gothic" });

    return { w: 1280, h: 720, bg: "#F8FAFC", name: "RFC042_Approval", items: items };
  }

  function renderChrome(slideNum, footerLeft) {
    var header = document.getElementById("doc-header");
    if (header) {
      var navHtml = DATA.nav.map(function (item) {
        var cur = (item.n === slideNum) ? " is-cur" : "";
        return '<button type="button" class="nav-btn' + cur + '" data-goto="' + item.n + '">' + item.label + "</button>";
      }).join("");
      header.innerHTML =
        '<div class="doc-brand"><span class="doc-id-pill">' + DATA.docId + '</span><span class="doc-name">' + DATA.docName + "</span></div>" +
        '<nav class="doc-nav" aria-label="문서 목차">' + navHtml + "</nav>" +
        '<span class="status-pill" id="doc-status">검토 중</span>';
    }
    var footer = document.getElementById("doc-footer");
    if (footer) {
      footer.innerHTML =
        '<span>' + footerLeft + '</span><span class="tnum">쪽 ' + slideNum + " / 5</span>";
    }
    updateStatusBadge(!!shGet("approved", false));
  }

  function updateStatusBadge(isApproved) {
    var el = document.getElementById("doc-status");
    if (!el) { return; }
    if (isApproved) {
      el.textContent = "조건부 승인";
      el.classList.add("is-approved");
    } else {
      el.textContent = "검토 중";
      el.classList.remove("is-approved");
    }
  }

  function checkNoOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function countSmallText() {
    var count = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-bar, .ph-toast, #ihCmd, #ihShow, #ihHide")) { continue; }
      var hasText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        var n = el.childNodes[j];
        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
          hasText = true; break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { count++; }
    }
    return count;
  }

  function countOverlaps(selectors) {
    var rects = [];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (!el) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var n = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          n++;
        }
      }
    }
    return n;
  }

  window.shGet = shGet;
  window.shSet = shSet;
  window.shDel = shDel;
  window.D72 = {
    DATA: DATA,
    DEFAULT_COMMENTS: DEFAULT_COMMENTS,
    getQ: getQ,
    makeComment: makeComment,
    calcSync: calcSync,
    calcProposed: calcProposed,
    buildApprovalSpec: buildApprovalSpec,
    renderChrome: renderChrome,
    updateStatusBadge: updateStatusBadge,
    checkNoOverflow: checkNoOverflow,
    countSmallText: countSmallText,
    countOverlaps: countOverlaps
  };
})();
