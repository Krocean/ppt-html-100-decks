/* 덱 074 공통 원자료·집계·공유 저장·확인 도우미 (D74) */
(function () {
  var NS = "d074.";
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

  /* 36개 세부 집단 원자료 (9월 5,000명/2,830명 -> 10월 4,000명/2,480명) */
  var CELLS = [
    /* 신규 (1개월차) */
    { c: "new", ch: "search", rg: "seoul", pl: "small", n9: 360, r9: 126, n10: 135, r10: 42 },
    { c: "new", ch: "search", rg: "metro", pl: "family", n9: 280, r9: 98, n10: 105, r10: 32 },
    { c: "new", ch: "search", rg: "local", pl: "small", n9: 160, r9: 56, n10: 60, r10: 18 },
    { c: "new", ch: "sns", rg: "seoul", pl: "small", n9: 400, r9: 136, n10: 90, r10: 27 },
    { c: "new", ch: "sns", rg: "metro", pl: "small", n9: 320, r9: 109, n10: 70, r10: 20 },
    { c: "new", ch: "sns", rg: "local", pl: "family", n9: 180, r9: 61, n10: 40, r10: 11 },
    { c: "new", ch: "referral", rg: "seoul", pl: "premium", n9: 90, r9: 36, n10: 100, r10: 36 },
    { c: "new", ch: "referral", rg: "metro", pl: "family", n9: 70, r9: 28, n10: 75, r10: 26 },
    { c: "new", ch: "referral", rg: "local", pl: "premium", n9: 40, r9: 16, n10: 45, r10: 15 },
    { c: "new", ch: "partner", rg: "seoul", pl: "family", n9: 90, r9: 35, n10: 80, r10: 28 },
    { c: "new", ch: "partner", rg: "metro", pl: "premium", n9: 70, r9: 27, n10: 65, r10: 23 },
    { c: "new", ch: "partner", rg: "local", pl: "premium", n9: 40, r9: 15, n10: 35, r10: 12 },
    /* 초기 (2~3개월차) */
    { c: "early", ch: "search", rg: "seoul", pl: "small", n9: 200, r9: 116, n10: 200, r10: 113 },
    { c: "early", ch: "search", rg: "metro", pl: "family", n9: 160, r9: 93, n10: 160, r10: 90 },
    { c: "early", ch: "search", rg: "local", pl: "small", n9: 90, r9: 52, n10: 90, r10: 50 },
    { c: "early", ch: "sns", rg: "seoul", pl: "small", n9: 200, r9: 112, n10: 200, r10: 108 },
    { c: "early", ch: "sns", rg: "metro", pl: "small", n9: 160, r9: 90, n10: 160, r10: 87 },
    { c: "early", ch: "sns", rg: "local", pl: "family", n9: 90, r9: 50, n10: 90, r10: 48 },
    { c: "early", ch: "referral", rg: "seoul", pl: "premium", n9: 110, r9: 71, n10: 110, r10: 69 },
    { c: "early", ch: "referral", rg: "metro", pl: "family", n9: 90, r9: 57, n10: 90, r10: 55 },
    { c: "early", ch: "referral", rg: "local", pl: "premium", n9: 50, r9: 32, n10: 50, r10: 31 },
    { c: "early", ch: "partner", rg: "seoul", pl: "family", n9: 110, r9: 68, n10: 110, r10: 66 },
    { c: "early", ch: "partner", rg: "metro", pl: "premium", n9: 90, r9: 56, n10: 90, r10: 54 },
    { c: "early", ch: "partner", rg: "local", pl: "premium", n9: 50, r9: 31, n10: 50, r10: 30 },
    /* 장기 (4개월 이상) */
    { c: "long", ch: "search", rg: "seoul", pl: "small", n9: 200, r9: 164, n10: 250, r10: 201 },
    { c: "long", ch: "search", rg: "metro", pl: "family", n9: 160, r9: 131, n10: 190, r10: 152 },
    { c: "long", ch: "search", rg: "local", pl: "small", n9: 90, r9: 74, n10: 110, r10: 87 },
    { c: "long", ch: "sns", rg: "seoul", pl: "small", n9: 160, r9: 128, n10: 200, r10: 156 },
    { c: "long", ch: "sns", rg: "metro", pl: "small", n9: 120, r9: 96, n10: 160, r10: 125 },
    { c: "long", ch: "sns", rg: "local", pl: "family", n9: 70, r9: 56, n10: 90, r10: 70 },
    { c: "long", ch: "referral", rg: "seoul", pl: "premium", n9: 180, r9: 159, n10: 180, r10: 156 },
    { c: "long", ch: "referral", rg: "metro", pl: "family", n9: 140, r9: 123, n10: 140, r10: 121 },
    { c: "long", ch: "referral", rg: "local", pl: "premium", n9: 80, r9: 70, n10: 80, r10: 69 },
    { c: "long", ch: "partner", rg: "seoul", pl: "family", n9: 135, r9: 116, n10: 135, r10: 113 },
    { c: "long", ch: "partner", rg: "metro", pl: "premium", n9: 105, r9: 90, n10: 105, r10: 88 },
    { c: "long", ch: "partner", rg: "local", pl: "premium", n9: 60, r9: 52, n10: 60, r10: 51 }
  ];

  var DIMS = {
    all: { field: null, label: "전체 합산", shortLabel: "전체", order: ["all"], labels: { all: "전체 합산" } },
    cohort: {
      field: "c", label: "가입 시기", shortLabel: "가입 시기별",
      order: ["new", "early", "long"],
      labels: { new: "신규 (1개월차)", early: "초기 (2~3개월차)", long: "장기 (4개월 이상)" }
    },
    region: {
      field: "rg", label: "지역", shortLabel: "지역별",
      order: ["seoul", "metro", "local"],
      labels: { seoul: "서울권", metro: "경기·인천권", local: "지방 광역권" }
    },
    channel: {
      field: "ch", label: "유입 채널", shortLabel: "유입 채널별",
      order: ["search", "sns", "referral", "partner"],
      labels: { search: "검색광고", sns: "SNS 숏폼", referral: "지인 추천", partner: "제휴·맘카페" }
    },
    plan: {
      field: "pl", label: "요금제", shortLabel: "요금제별",
      order: ["small", "family", "premium"],
      labels: { small: "1~2인 소형", family: "가족 표준", premium: "맞춤 프리미엄" }
    }
  };

  /* 5장 채널별 예산·주간 신규 */
  var CHANNELS = [
    {
      key: "search", label: "검색광고",
      b9: 1600, b10: 1500, weekly: [110, 80, 60, 50],
      diag: "검색광고: 예산 1,500만 원에 CPA가 2.0만 → 5.0만 원(+150%)으로 뛰었습니다. 10월 2주차 이후 핵심 키워드 경쟁 단가가 오르며 주간 유입이 110명에서 50명으로 줄었습니다."
    },
    {
      key: "sns", label: "SNS 숏폼",
      b9: 1620, b10: 1600, weekly: [85, 50, 35, 30],
      diag: "SNS 숏폼: 예산 1,600만 원에 CPA가 1.8만 → 8.0만 원(+344%)으로 급등했습니다. 8월부터 쓴 영상 소재의 클릭률이 떨어지며 주간 유입이 85명에서 30명으로 꺾였습니다."
    },
    {
      key: "referral", label: "지인 추천",
      b9: 400, b10: 550, weekly: [52, 55, 56, 57],
      diag: "지인 추천: 예산 550만 원, CPA 2.5만 원으로 신규 220명(+10%)을 유지했습니다. 신규 1개월차 재구매율도 35.0%로 유료 광고보다 높았습니다."
    },
    {
      key: "partner", label: "제휴·맘카페",
      b9: 380, b10: 350, weekly: [46, 45, 44, 45],
      diag: "제휴·맘카페: 예산 350만 원, CPA 1.9만 원으로 신규 180명(-10%)과 재구매율 35.0%를 지켰습니다. 다만 입주민 제휴 물량 상한을 함께 봐야 합니다."
    }
  ];

  /* 6장 11월 예산 재배분 안 둘 (총 4,000만 원 고정) */
  var PLANS = {
    A: {
      key: "A",
      name: "안 A · 추천·제휴 확대안",
      shortName: "안 A (추천·제휴 50%)",
      caveat: "전제: 추천·제휴 예산을 2배로 늘려도 CPA 2.5~3.0만 원 선이 유지된다는 가정입니다.",
      stressCaveat: "보수적 가정(+20%): 추천·제휴 CPA가 3.0~3.6만 원까지 올라도 신규 988명 수준입니다.",
      items: [
        { ch: "search", label: "검색광고", b11: 1300, diff: -200, cpa: 4.0 },
        { ch: "sns", label: "SNS 숏폼", b11: 700, diff: -900, cpa: 5.0 },
        { ch: "referral", label: "지인 추천", b11: 1200, diff: 650, cpa: 3.0 },
        { ch: "partner", label: "제휴·맘카페", b11: 800, diff: 450, cpa: 2.5 }
      ]
    },
    B: {
      key: "B",
      name: "안 B · 점진 조정·소재 교체안",
      shortName: "안 B (추천·제휴 35%)",
      caveat: "전제: SNS 소재 교체로 CPA가 8.0만 원에서 5.5만 원으로 회복된다는 가정입니다.",
      stressCaveat: "보수적 가정(+20%): SNS CPA 회복이 6.6만 원에 그쳐도 신규 955명 수준입니다.",
      items: [
        { ch: "search", label: "검색광고", b11: 1500, diff: 0, cpa: 4.0 },
        { ch: "sns", label: "SNS 숏폼", b11: 1100, diff: -500, cpa: 5.5 },
        { ch: "referral", label: "지인 추천", b11: 800, diff: 250, cpa: 2.5 },
        { ch: "partner", label: "제휴·맘카페", b11: 600, diff: 250, cpa: 2.4 }
      ]
    }
  };

  function r1(x) {
    return Math.round(x * 10) / 10;
  }

  function fmt1(x) {
    return r1(x).toFixed(1);
  }

  function fmtDelta(d) {
    var v = r1(d);
    return (v > 0 ? "+" : "") + v.toFixed(1);
  }

  function fmtNum(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function agg(rows) {
    var n9 = 0, r9 = 0, n10 = 0, r10 = 0;
    for (var i = 0; i < rows.length; i++) {
      n9 += rows[i].n9;
      r9 += rows[i].r9;
      n10 += rows[i].n10;
      r10 += rows[i].r10;
    }
    var rate9 = n9 ? r1((r9 / n9) * 100) : 0;
    var rate10 = n10 ? r1((r10 / n10) * 100) : 0;
    var delta = r1(rate10 - rate9);
    return {
      n9: n9, r9: r9, n10: n10, r10: r10,
      rate9: rate9, rate10: rate10,
      exact9: n9 ? (r9 / n9) * 100 : 0,
      exact10: n10 ? (r10 / n10) * 100 : 0,
      delta: delta,
      dir: delta < 0 ? "down" : (delta > 0 ? "up" : "flat")
    };
  }

  function filterCells(filterDim, filterVal) {
    if (!filterDim || !filterVal) { return CELLS; }
    var f = DIMS[filterDim].field;
    var out = [];
    for (var i = 0; i < CELLS.length; i++) {
      if (CELLS[i][f] === filterVal) { out.push(CELLS[i]); }
    }
    return out;
  }

  function slice(dim, filterDim, filterVal, sortKey) {
    var base = filterCells(filterDim, filterVal);
    var total = agg(base);
    var info = DIMS[dim] || DIMS.all;
    var rows = [];

    if (dim === "all") {
      rows.push({
        key: "all",
        label: "전체 합산",
        n9: total.n9, r9: total.r9, n10: total.n10, r10: total.r10,
        rate9: total.rate9, rate10: total.rate10,
        delta: total.delta, dir: total.dir,
        share10: 100.0
      });
    } else {
      var f = info.field;
      for (var i = 0; i < info.order.length; i++) {
        var k = info.order[i];
        var sub = [];
        for (var j = 0; j < base.length; j++) {
          if (base[j][f] === k) { sub.push(base[j]); }
        }
        if (sub.length === 0) { continue; }
        var a = agg(sub);
        rows.push({
          key: k,
          label: info.labels[k],
          n9: a.n9, r9: a.r9, n10: a.n10, r10: a.r10,
          rate9: a.rate9, rate10: a.rate10,
          delta: a.delta, dir: a.dir,
          share10: total.n10 ? r1((a.n10 / total.n10) * 100) : 0
        });
      }
    }

    if (sortKey === "delta") {
      rows.sort(function (a, b) { return a.delta - b.delta; });
    } else if (sortKey === "n10") {
      rows.sort(function (a, b) { return b.n10 - a.n10; });
    }
    return { rows: rows, total: total };
  }

  /* 4장 구성비 시뮬레이터 (10월 집단별 실측율 고정, 신규 비중 wNew 15.0~45.0) */
  function simMix(wNew) {
    var wn = Math.max(15, Math.min(45, r1(Number(wNew) || 22.5)));
    var t = (wn - 22.5) / 19.5;
    var wi = r1(35.0 - 7.0 * t);
    var wl = r1(100 - wn - wi);
    var cNew = agg(filterCells("cohort", "new"));
    var cEarly = agg(filterCells("cohort", "early"));
    var cLong = agg(filterCells("cohort", "long"));
    var rate = r1((wn * cNew.exact10 + wi * cEarly.exact10 + wl * cLong.exact10) / 100);
    var base9 = agg(CELLS).rate9; /* 56.6 */
    var delta = r1(rate - base9);
    return {
      wNew: wn, wInit: wi, wLong: wl,
      rNew: cNew.rate10, rInit: cEarly.rate10, rLong: cLong.rate10,
      rate: rate, delta: delta,
      dir: delta < 0 ? "down" : "up"
    };
  }

  /* 6장 예산안 계산 */
  function calcPlan(planKey, stress) {
    var p = PLANS[planKey];
    var mult = stress ? 1.2 : 1.0;
    var rows = [];
    var totalBudget = 0, totalNew = 0, weightedRet = 0;

    for (var i = 0; i < p.items.length; i++) {
      var it = p.items[i];
      var effCpa = r1(it.cpa * mult);
      var expNew = Math.round(it.b11 / (it.cpa * mult));
      var chNewCells = [];
      for (var j = 0; j < CELLS.length; j++) {
        if (CELLS[j].c === "new" && CELLS[j].ch === it.ch) { chNewCells.push(CELLS[j]); }
      }
      var chAgg = agg(chNewCells);
      totalBudget += it.b11;
      totalNew += expNew;
      weightedRet += expNew * chAgg.exact10;
      rows.push({
        ch: it.ch, label: it.label, b11: it.b11, diff: it.diff,
        cpa: effCpa, expNew: expNew, rate10: chAgg.rate10
      });
    }
    return {
      key: p.key, name: p.name, shortName: p.shortName, caveat: p.caveat, stressCaveat: p.stressCaveat,
      totalBudget: totalBudget,
      totalNew: totalNew,
      avgCpa: r1(totalBudget / totalNew),
      expRet: r1(weightedRet / totalNew),
      rows: rows
    };
  }

  /* 5장 채널별 신규 집계 (원자료 CELLS 기반) */
  function channelNewStats() {
    var out = [];
    for (var i = 0; i < CHANNELS.length; i++) {
      var m = CHANNELS[i];
      var sub = [];
      for (var j = 0; j < CELLS.length; j++) {
        if (CELLS[j].c === "new" && CELLS[j].ch === m.key) { sub.push(CELLS[j]); }
      }
      var a = agg(sub);
      var cpa9 = r1(m.b9 / a.n9);
      var cpa10 = r1(m.b10 / a.n10);
      out.push({
        key: m.key, label: m.label,
        b9: m.b9, b10: m.b10,
        n9: a.n9, n10: a.n10, diffN: a.n10 - a.n9,
        pctN: r1(((a.n10 - a.n9) / a.n9) * 100),
        cpa9: cpa9, cpa10: cpa10, diffCpa: r1(cpa10 - cpa9),
        rate10: a.rate10,
        weekly: m.weekly, diag: m.diag
      });
    }
    return out;
  }

  /* 확인용 도우미 1: 원자료 36줄 정합성 검증 */
  function verifyData() {
    var t = agg(CELLS);
    var allNeg = true;
    for (var i = 0; i < CELLS.length; i++) {
      var a = agg([CELLS[i]]);
      if (!(a.delta < 0)) { allNeg = false; }
    }
    return "cells=" + CELLS.length + ";n9=" + t.n9 + ";r9=" + t.r9 +
      ";n10=" + t.n10 + ";r10=" + t.r10 + ";allNeg=" + allNeg;
  }

  /* 확인용 도우미 2: 18px 미만 가시 글자 수(.np-orn 제외) */
  function checkFont18() {
    var root = document.getElementById("slide-root") || document.body;
    var els = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest(".np-orn")) { continue; }
      var tag = el.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "br" || tag === "hr") { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      var hasText = false;
      for (var k = 0; k < el.childNodes.length; k++) {
        var nd = el.childNodes[k];
        if (nd.nodeType === 3 && nd.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  /* 확인용 도우미 3: 창·셀 넘침 검사 */
  function checkOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280) { return "docW=" + doc.scrollWidth; }
    if (doc.scrollHeight > 720) { return "docH=" + doc.scrollHeight; }
    var root = document.getElementById("slide-root");
    if (root) {
      if (root.scrollWidth > 1280) { return "rootW=" + root.scrollWidth; }
      if (root.scrollHeight > 720) { return "rootH=" + root.scrollHeight; }
      var cells = root.querySelectorAll("td, th, .no-clip");
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (c.clientWidth > 0 && c.scrollWidth > c.clientWidth + 2) {
          return "clip:" + (c.id || c.className || c.tagName) + ":" + c.scrollWidth + ">" + c.clientWidth;
        }
      }
    }
    return "ok";
  }

  window.D74 = {
    CELLS: CELLS,
    DIMS: DIMS,
    CHANNELS: CHANNELS,
    PLANS: PLANS,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    r1: r1,
    fmt1: fmt1,
    fmtDelta: fmtDelta,
    fmtNum: fmtNum,
    agg: agg,
    filterCells: filterCells,
    slice: slice,
    simMix: simMix,
    calcPlan: calcPlan,
    channelNewStats: channelNewStats,
    verifyData: verifyData,
    checkFont18: checkFont18,
    checkOverflow: checkOverflow
  };
})();
