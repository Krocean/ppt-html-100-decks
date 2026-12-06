/* 덱 051 공통 자료 · 저장소 · 확인 식 도우미 (ES5 안전 문법) */
(function () {
  var NS = "d051.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  var DATA = {
    school: "바람골중학교",
    grade: "3학년",
    activeClassDefault: 4,
    classSize: 26,
    classes: [1, 2, 3, 4, 5],
    disclaimer: "※ 환율 숫자(1,000원↔1,400원)와 바람골중학교 기록은 수업을 위한 지어낸 예시입니다.",
    lines: [
      { id: 1, circle: "①", text: "어제 1달러 = 1,000원, 오늘 1달러 = 1,400원이다." },
      { id: 2, circle: "②", text: "같은 1달러를 사는데 원화를 400원 더 줘야 한다." },
      { id: 3, circle: "③", text: "그래서 원화 한 장의 값어치는 오히려 내려갔다." },
      { id: 4, circle: "④", text: "외국 물건과 여행비는 원화로 더 비싸진다." },
      { id: 5, circle: "⑤", text: "결국 수입·여행·유학은 울고, 수출 회사는 웃는다." }
    ],
    gaps: [
      {
        id: 1,
        between: "①↔②",
        short: "왜 400원 더 주나",
        q: "숫자가 올랐는데 왜 돈을 더 내요?",
        d1: "환율은 '외국 돈 1달러의 가격표'다. 1,000원에서 1,400원이 됐다는 건 달러 가격표가 400원 비싸졌다는 뜻이다.",
        d2: "사과 1개 값이 1,000원에서 1,400원으로 오르면 400원 더 내듯, 달러 1개도 400원 더 내고 사야 한다."
      },
      {
        id: 2,
        between: "②↔③",
        short: "왜 원화 값이 내리나",
        q: "둘째 줄에서 셋째 줄이 왜 돼요?",
        d1: "1달러짜리 과자가 어제는 1,000원이었는데, 오늘은 1,400원을 줘야 겨우 같은 과자 하나를 산다.",
        d2: "똑같은 7,000원으로 어제는 7달러를 샀는데, 오늘은 5달러밖에 못 산다. 살 수 있는 양이 2달러 줄었으니 원화 값이 내린 것이다."
      },
      {
        id: 3,
        between: "③↔④",
        short: "왜 외국 물건이 비싸지나",
        q: "원화 값이 내리면 왜 물건 값이 올라요?",
        d1: "외국 가게는 달러로 값을 받는다. 20달러짜리 오렌지 한 상자가 어제는 20,000원, 오늘은 28,000원이 된다.",
        d2: "미국 가게의 가격표(20달러)는 그대로인데, 원화로 바꿀 때 곱하는 환율이 1,000에서 1,400으로 커졌기 때문이다."
      },
      {
        id: 4,
        between: "④↔⑤",
        short: "왜 수출 회사는 웃나",
        q: "다 비싸지면 수출 회사도 힘든 거 아니에요?",
        d1: "수출 회사는 외국에서 달러를 받아 원화로 바꾼다. 100달러 운동화를 팔면 100,000원 받던 걸 140,000원 받는다.",
        d2: "반대로 수입·여행·유학은 원화를 달러로 바꿔 써야 해서 같은 달러를 구하는 데 원화가 40% 더 든다."
      }
    ],
    reverse: [
      { step: 1, circle: "①", cue: "1달러가 1,400원에서 1,000원이 됐어요. 환율은?", text: "환율이 내렸다. 1달러 가격표가 400원 싸졌다.", tag: "1,400원 → 1,000원" },
      { step: 2, circle: "②", cue: "같은 1달러를 살 때 원화를 얼마나 내나요?", text: "같은 1달러를 사는데 원화를 400원 덜 줘도 된다.", tag: "400원 절약" },
      { step: 3, circle: "③", cue: "똑같은 7,000원으로 5달러 → 7달러. 원화 값은?", text: "같은 원화로 달러를 더 사니 원화 값이 올라갔다.", tag: "7,000원: 5→7달러" },
      { step: 4, circle: "④", cue: "1달러 과자, 20달러 오렌지는 원화로 어떻게 될까요?", text: "외국 물건과 해외여행 경비가 원화로 더 싸진다.", tag: "1,400원 → 1,000원" },
      { step: 5, circle: "⑤", cue: "이제 누가 웃고 누가 울까요?", text: "수입·여행·유학은 웃고, 수출 회사는 원화 수입이 줄어 운다.", tag: "2장과 정반대" }
    ],
    roles: [
      {
        id: "export",
        name: "수출 회사",
        front: "미국에 100달러짜리 운동화 1켤레 판매",
        usd: 100,
        up: { before: "100,000원", after: "140,000원", delta: "+40,000원 더 받음", smile: true, reason: "같은 신발을 팔고 원화로 40,000원을 더 받는다." },
        down: { before: "140,000원", after: "100,000원", delta: "-40,000원 줄어듦", smile: false, reason: "같은 신발을 팔아도 원화 수입이 40,000원 줄어든다." }
      },
      {
        id: "study",
        name: "유학생 부모",
        front: "외국에 있는 자녀에게 매달 1,000달러 송금",
        usd: 1000,
        up: { before: "1,000,000원", after: "1,400,000원", delta: "+400,000원 더 듦", smile: false, reason: "똑같은 1,000달러를 보내는데 400,000원이 더 필요하다." },
        down: { before: "1,400,000원", after: "1,000,000원", delta: "-400,000원 덜 듦", smile: true, reason: "같은 1,000달러를 보내는 부담이 400,000원 줄어든다." }
      },
      {
        id: "travel",
        name: "해외여행 가족",
        front: "가족 여행 경비로 500달러 환전",
        usd: 500,
        up: { before: "500,000원", after: "700,000원", delta: "+200,000원 더 듦", smile: false, reason: "같은 500달러를 바꾸는 데 200,000원을 더 내야 한다." },
        down: { before: "700,000원", after: "500,000원", delta: "-200,000원 덜 듦", smile: true, reason: "같은 500달러를 200,000원 싸게 바꿀 수 있다." }
      },
      {
        id: "import",
        name: "수입 과일 가게",
        front: "미국산 오렌지 1상자(20달러) 들여오기",
        usd: 20,
        up: { before: "20,000원", after: "28,000원", delta: "+8,000원 더 듦", smile: false, reason: "상자당 들여오는 값이 8,000원 올라 부담이 커진다." },
        down: { before: "28,000원", after: "20,000원", delta: "-8,000원 덜 듦", smile: true, reason: "상자당 들여오는 값이 8,000원 내려 숨통이 트인다." }
      }
    ],
    quiz: {
      stem: "어제 1달러에 1,000원이던 환율이 오늘 1,400원이 되었습니다. 다음 중 옳은 말은 무엇일까요?",
      correct: 2,
      options: [
        { id: 1, circle: "①", text: "원화 값이 올랐으니, 해외여행 경비가 어제보다 덜 든다.", explain: "① 오답: 환율이 오르면 원화 값은 내려갑니다. 500달러 경비가 50만 원에서 70만 원으로 더 듭니다." },
        { id: 2, circle: "②", text: "원화 값이 내렸으니, 미국에 운동화를 파는 수출 회사가 유리해진다.", explain: "② 정답: 100달러 운동화를 팔아 바꾸면 100,000원에서 140,000원으로 40,000원 더 받습니다." },
        { id: 3, circle: "③", text: "달러 값이 내렸으니, 1달러짜리 과자 값이 1,000원보다 싸진다.", explain: "③ 오답: 달러 값이 올라 1달러 과자를 사려면 1,000원이 아니라 1,400원을 내야 합니다." }
      ]
    },
    baseLogs: {
      v: 1,
      t: 0,
      activeClass: 4,
      classes: {
        "1": { "1": 0, "2": 2, "3": 0, "4": 1 },
        "2": { "1": 0, "2": 2, "3": 1, "4": 0 },
        "3": { "1": 1, "2": 1, "3": 0, "4": 2 },
        "4": { "1": 0, "2": 0, "3": 0, "4": 0 },
        "5": { "1": 0, "2": 0, "3": 0, "4": 0 }
      }
    }
  };

  function validLogs(obj) {
    if (!obj || typeof obj !== "object" || !obj.classes || typeof obj.classes !== "object") { return null; }
    var ac = Number(obj.activeClass);
    if (!(ac >= 1 && ac <= 5)) { ac = DATA.activeClassDefault; }
    ac = Math.round(ac);
    var out = { v: 1, t: typeof obj.t === "number" && isFinite(obj.t) ? obj.t : 0, activeClass: ac, classes: {} };
    for (var i = 0; i < DATA.classes.length; i++) {
      var ck = String(DATA.classes[i]);
      var src = obj.classes[ck] || {};
      var row = {};
      for (var g = 1; g <= 4; g++) {
        var gk = String(g);
        var d = Number(src[gk]);
        if (d !== 1 && d !== 2) { d = 0; }
        row[gk] = d;
      }
      out.classes[ck] = row;
    }
    return out;
  }

  function cloneBaseLogs() {
    return validLogs(DATA.baseLogs);
  }

  function loadLogs() {
    var kept = null;
    try { kept = validLogs(PH.kept("logs", null)); } catch (e) { }
    var loc = validLogs(shGet("logs", null));
    if (kept && loc) {
      if (loc.t >= kept.t) { return { logs: loc, src: "local" }; }
      return { logs: kept, src: "kept" };
    }
    if (loc) { return { logs: loc, src: "local" }; }
    if (kept) { return { logs: kept, src: "kept" }; }
    return { logs: cloneBaseLogs(), src: "base" };
  }

  function saveLogs(logs) {
    var clean = validLogs(logs) || cloneBaseLogs();
    var now = Date.now();
    clean.t = clean.t >= now ? clean.t + 1 : now;
    try { PH.keep("logs", clean); } catch (e) { }
    shSet("logs", clean);
    return clean;
  }

  function stats(logs, filter) {
    var data = validLogs(logs) || cloneBaseLogs();
    var flt = filter && filter !== "all" ? String(filter) : "all";
    var scope = flt === "all" ? ["1", "2", "3", "4", "5"] : [flt];
    var opened = [0, 0, 0, 0];
    var only1 = [0, 0, 0, 0];
    var deep = [0, 0, 0, 0];
    var byGap = [[], [], [], []];
    var recorded = 0;

    for (var i = 0; i < scope.length; i++) {
      var ck = scope[i];
      var row = data.classes[ck] || {};
      var hasAny = false;
      for (var g = 1; g <= 4; g++) {
        var d = row[String(g)] || 0;
        if (d > 0) {
          hasAny = true;
          opened[g - 1] += 1;
          if (d === 2) { deep[g - 1] += 1; } else { only1[g - 1] += 1; }
          byGap[g - 1].push({ cls: Number(ck), depth: d });
        }
      }
      if (hasAny) { recorded += 1; }
    }

    var total = opened[0] + opened[1] + opened[2] + opened[3];
    var topGap = 0;
    if (total > 0) {
      topGap = 1;
      for (var k = 2; k <= 4; k++) {
        var a = k - 1;
        var b = topGap - 1;
        if (opened[a] > opened[b] || (opened[a] === opened[b] && deep[a] > deep[b])) {
          topGap = k;
        }
      }
    }
    return {
      filter: flt,
      opened: opened,
      only1: only1,
      deep: deep,
      byGap: byGap,
      total: total,
      recordedClasses: recorded,
      topGap: topGap
    };
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function overflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function isVisible(el) {
    if (!el) { return false; }
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.02) { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  }

  function smallTexts(minPx) {
    var limit = minPx || 18;
    var root = document.querySelector(".cb-board") || document.body;
    var count = 0;
    var all = root.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.closest("svg")) { continue; }
      var hasDirectText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (!hasDirectText || !isVisible(el)) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < limit - 0.05) { count += 1; }
    }
    return count;
  }

  function overlaps(sel) {
    var nodes = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < nodes.length; i++) {
      if (!isVisible(nodes[i])) { continue; }
      rects.push(nodes[i].getBoundingClientRect());
    }
    var n = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left + 1 < r2.right && r2.left + 1 < r1.right && r1.top + 1 < r2.bottom && r2.top + 1 < r1.bottom) {
          n += 1;
        }
      }
    }
    return n;
  }

  window.E51 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    validLogs: validLogs,
    cloneBaseLogs: cloneBaseLogs,
    loadLogs: loadLogs,
    saveLogs: saveLogs,
    stats: stats,
    tap: tap,
    overflow: overflow,
    smallTexts: smallTexts,
    overlaps: overlaps
  };
})();
