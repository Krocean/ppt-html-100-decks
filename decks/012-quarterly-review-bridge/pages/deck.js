/* 덱 012 공통 자료·계산·공유·확인 도우미 (ES5) */
(function (window, document) {
  "use strict";

  var NS = "d012.";
  var mem = {};

  function shGet(k, fallback) {
    try {
      var raw = window.localStorage.getItem(NS + k);
      if (raw !== null) { return JSON.parse(raw); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : fallback;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function r1(n) {
    return Math.round(n * 10) / 10;
  }

  function fmt1(n) {
    var v = r1(n);
    if (v === 0) { return "0.0"; }
    return (v < 0 ? "\u2212" : "") + Math.abs(v).toFixed(1);
  }

  function fmtSigned(n) {
    var v = r1(n);
    if (v === 0) { return "0.0"; }
    return (v > 0 ? "+" : "\u2212") + Math.abs(v).toFixed(1);
  }

  function fmtPct(n) {
    return fmt1(n) + "%";
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  var DIV_IDS = ["med", "mfg", "log", "com"];
  var PIECE_IDS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];

  var DATA = {
    company: "주식회사 맑은기술",
    quarter: "2026년 3분기",
    closeDate: "2026.09.30",
    meetingDate: "2026.10.14",
    targetTotal: 200.0,
    reportedTotal: 208.0,
    origQ4Total: 218.4,
    divs: [
      {
        id: "med", name: "의료·바이오", short: "의료", head: "강민수",
        target: 50.0, reported: 68.0, origQ4: 71.4, backlog: 4.4, maxAxis: 82,
        brief: "강민수 사업부장 · 한빛의료원 일회성 26.0억이 실적의 38.2%를 차지합니다. 압축기 지연 이월은 \u22124.4억입니다.",
        diag: "한빛의료원 일회성(+26.0억)을 걷어 내면 84.0%로 최하위이며, 압축기 지연 이월(\u22124.4억)과 해지(\u22123.2억)가 겹쳤습니다."
      },
      {
        id: "mfg", name: "제조·공장", short: "제조", head: "박지영",
        target: 60.0, reported: 58.2, origQ4: 61.1, backlog: 4.8, maxAxis: 74,
        brief: "박지영 사업부장 · 신규 장기 렌털 +4.2억으로 가장 견조했으나, 압축기 지연 이월 \u22124.8억 탓에 97.0%에 머물렀습니다.",
        diag: "신규 렌털(+4.2억)과 단가 인상(+2.4억)으로 기초 체력이 가장 강하며, 압축기 이월(\u22124.8억) 해소 시 105.0%입니다."
      },
      {
        id: "log", name: "물류·저온", short: "물류", head: "최태훈",
        target: 50.0, reported: 46.2, origQ4: 48.5, backlog: 3.0, maxAxis: 60,
        brief: "최태훈 사업부장 · 필터 부가매출(+1.2억)이 늘었으나 해지(\u22122.4억)와 분기 말 할인(\u22123.0억)이 겹쳐 \u22123.8억 미달했습니다.",
        diag: "부가매출(+1.2억)은 계획대로 늘었지만, 단가 할인(\u22123.0억)과 해지(\u22122.4억)가 동시에 커지며 이익 질이 낮아졌습니다."
      },
      {
        id: "com", name: "상업·공공", short: "상업", head: "이현우",
        target: 40.0, reported: 35.6, origQ4: 37.4, backlog: 1.0, maxAxis: 48,
        brief: "이현우 사업부장 · 중도 해지·미갱신(\u22124.0억)이 목표의 10.0%를 깎아 전사 최저 달성률(89.0%)을 기록했습니다.",
        diag: "해지·미갱신(\u22124.0억, 목표의 10.0%)이 전사 최대 이탈 원인이며, 60일 연체율(5.8%)도 경계선의 약 3배입니다."
      }
    ],
    pieces: [
      { id: "p1", code: "P1", short: "한빛의료원", kind: "일회성", total: 26.0, byDiv: { med: 26.0, mfg: 0.0, log: 0.0, com: 0.0 }, desc: "신축동 음압공조 일괄 매각 1건(비반복)" },
      { id: "p2", code: "P2", short: "단가 조정", kind: "가격", total: 6.0, byDiv: { med: 1.0, mfg: 2.4, log: 1.4, com: 1.2 }, desc: "상반기 +4.2% 인상 단가 갱신 반영" },
      { id: "p3", code: "P3", short: "신규 렌털", kind: "반복", total: 7.4, byDiv: { med: 0.6, mfg: 4.2, log: 2.0, com: 0.6 }, desc: "계획 초과 36개월 렌털 19건" },
      { id: "p4", code: "P4", short: "필터·보수", kind: "반복", total: 3.6, byDiv: { med: 0.4, mfg: 1.2, log: 1.2, com: 0.8 }, desc: "하절기 고효율 필터 조기 교체" },
      { id: "p5", code: "P5", short: "해지·이탈", kind: "이탈", total: -11.4, byDiv: { med: -3.2, mfg: -1.8, log: -2.4, com: -4.0 }, desc: "미갱신 14건 + 중도해지 9건(23건)" },
      { id: "p6", code: "P6", short: "부품 이월", kind: "이월", total: -13.2, byDiv: { med: -4.4, mfg: -4.8, log: -3.0, com: -1.0 }, desc: "압축기 지연 11건 4분기 이월" },
      { id: "p7", code: "P7", short: "단가 할인", kind: "가격", total: -10.4, byDiv: { med: -2.4, mfg: -3.0, log: -3.0, com: -2.0 }, desc: "분기 말 물량 방어 할인·면제" }
    ],
    presets: {
      "all":       { p1: true,  p2: true,  p3: true,  p4: true,  p5: true,  p6: true,  p7: true  },
      "no-hosp":   { p1: false, p2: true,  p3: true,  p4: true,  p5: true,  p6: true,  p7: true  },
      "core-ops":  { p1: false, p2: true,  p3: true,  p4: true,  p5: true,  p6: false, p7: true  },
      "recurring": { p1: false, p2: false, p3: true,  p4: true,  p5: true,  p6: false, p7: false }
    },
    quarters: ["25Q4", "26Q1", "26Q2", "26Q3"],
    mixByDiv: {
      med: { rec: [40.4, 41.0, 40.0, 38.8], one: [3.4, 3.6, 4.0, 29.2], hospQ3: 26.0 },
      mfg: { rec: [50.2, 51.6, 52.0, 52.4], one: [4.6, 5.0, 5.6, 5.8],  hospQ3: 0.0  },
      log: { rec: [41.4, 41.8, 40.8, 40.2], one: [4.8, 5.4, 5.8, 6.0],  hospQ3: 0.0  },
      com: { rec: [34.0, 34.0, 32.4, 31.0], one: [4.2, 4.6, 5.4, 4.6],  hospQ3: 0.0  }
    },
    leading: {
      churn: {
        id: "churn", title: "분기 해지율", unit: "%", limit: 3.0, limitLabel: "경계 3.0%",
        q3Val: "3.8%", sub: "경계 3.0% (+0.8%p 초과)", maxAxis: 5.0,
        trend: [2.1, 2.4, 3.1, 3.8],
        summary: "이탈 23건 · \u221211.4억 (3장 P5)",
        note: "상업·공공 해지율(6.2%, \u22124.0억)이 경계선의 2배입니다. 4분기 갱신 물량 선제 방어가 시급합니다.",
        rows: [
          { id: "med", name: "의료·바이오", val: "3.4%", over: true,  impact: "6건 · \u22123.2억", tip: "중소 병원 6곳 만기 미갱신(저가 경쟁사 이탈)" },
          { id: "mfg", name: "제조·공장",   val: "2.2%", over: false, impact: "3건 · \u22121.8억", tip: "유일하게 사내 경계(3.0%) 이내 유지" },
          { id: "log", name: "물류·저온",   val: "3.6%", over: true,  impact: "5건 · \u22122.4억", tip: "지방 저온창고 5곳 단가 재협상 결렬" },
          { id: "com", name: "상업·공공",   val: "6.2%", over: true,  impact: "9건 · \u22124.0억", tip: "중소 오피스 9곳 중도 해지·공실 축소" }
        ]
      },
      delinq: {
        id: "delinq", title: "60일 이상 연체율", unit: "%", limit: 2.0, limitLabel: "경계 2.0%",
        q3Val: "2.9%", sub: "경계 2.0% (미수 4.7억)", maxAxis: 4.0,
        trend: [1.4, 1.6, 2.2, 2.9],
        summary: "미수 4.7억 / 반복 162.4억 (2.9%)",
        note: "상업·공공 연체율(5.8%, 1.8억)과 물류·저온(3.5%, 1.4억)이 전체 미수금의 68.1%를 차지합니다.",
        rows: [
          { id: "med", name: "의료·바이오", val: "1.5%", over: false, impact: "미수 0.6억", tip: "종합병원 정산 지연 2건(10월 입금 예정)" },
          { id: "mfg", name: "제조·공장",   val: "1.7%", over: false, impact: "미수 0.9억", tip: "경계 이내, 정상 회수 구간" },
          { id: "log", name: "물류·저온",   val: "3.5%", over: true,  impact: "미수 1.4억", tip: "중소 콜드체인 4곳 현금흐름 악화" },
          { id: "com", name: "상업·공공",   val: "5.8%", over: true,  impact: "미수 1.8억", tip: "중소 오피스 7곳 2분기 분할납부 전환 지연" }
        ]
      },
      backlog: {
        id: "backlog", title: "평균 설치 대기일", unit: "일", limit: 21, limitLabel: "경계 21일",
        q3Val: "34일", sub: "경계 21일 (이월 13.2억)", maxAxis: 45,
        trend: [18, 20, 26, 34],
        summary: "이월 11건 · 13.2억 (3장 P6)",
        note: "인버터 압축기 납기 지연으로 제조(39일)·의료(38일) 대기가 길어졌으며 13.2억이 4분기로 밀렸습니다.",
        rows: [
          { id: "med", name: "의료·바이오", val: "38일", over: true, impact: "이월 4건 · 4.4억", tip: "음압 설비용 대용량 압축기 입고 지연" },
          { id: "mfg", name: "제조·공장",   val: "39일", over: true, impact: "이월 4건 · 4.8억", tip: "정밀 항온항습기 4대 부품 대기" },
          { id: "log", name: "물류·저온",   val: "31일", over: true, impact: "이월 2건 · 3.0억", tip: "저온창고 대형 실외기 통관 지연" },
          { id: "com", name: "상업·공공",   val: "22일", over: true, impact: "이월 1건 · 1.0억", tip: "공공청사 야간 시공 일정 순연 1건" }
        ]
      }
    },
    promises: [
      { no: 1, title: "상업·공공 60일 연체 축소", owner: "상업(이현우)", goal: "2.0% 이하", actual: "5.8%", pass: false, note: "중소 오피스 7곳 분납 전환 지연", tip: "7월 합의 당시 8월 말 분할납부 약정 완료 목표였으나 3곳만 체결" },
      { no: 2, title: "압축기 복수 공급사 확보", owner: "제조(박지영)", goal: "대기 21일↓", actual: "39일", pass: false, note: "제2공급사 인증 10월 순연, 11건 이월", tip: "신뢰성 시험 재검사로 인증 6주 지연, 10월 말 초도 입고 예정" },
      { no: 3, title: "갱신 90일 전 선제 재계약", owner: "전 사업부", goal: "해지 3.0%↓", actual: "3.8%", pass: false, note: "제조(2.2%)만 달성, 3부서 초과", tip: "상업·공공 사전 접촉률 58%로 저조" },
      { no: 4, title: "고효율 필터 부착률 제고", owner: "물류(최태훈)", goal: "35.0% 이상", actual: "41.2%", pass: true, note: "부가 +3.6억 중 물류·제조 66.7%", tip: "하절기 정기점검 동시 제안으로 목표 대비 +6.2%p 초과" },
      { no: 5, title: "상반기 인상 단가(+4.2%) 적용", owner: "기획(서도현)", goal: "+5.0억 이상", actual: "+6.0억", pass: true, note: "갱신 94% 적용, 할인(\u221210.4)이 상쇄", tip: "갱신 단가는 지켰으나 신규 할인 통제 미비로 순단가 효과 축소" }
    ]
  };

  function allTrueMask() {
    return { p1: true, p2: true, p3: true, p4: true, p5: true, p6: true, p7: true };
  }

  function sanitizeMask(raw) {
    var m = allTrueMask(), i, k;
    if (!raw || typeof raw !== "object") { return m; }
    for (i = 0; i < PIECE_IDS.length; i++) {
      k = PIECE_IDS[i];
      if (typeof raw[k] === "boolean") { m[k] = raw[k]; }
    }
    return m;
  }

  function getMask() {
    var s = shGet("mask", null);
    if (s) { return sanitizeMask(s); }
    if (window.PH && window.PH.kept) {
      var kept = window.PH.kept("mask", null);
      if (kept) { return sanitizeMask(kept); }
    }
    return allTrueMask();
  }

  function maskEqual(a, b) {
    var i, k;
    for (i = 0; i < PIECE_IDS.length; i++) {
      k = PIECE_IDS[i];
      if (!!a[k] !== !!b[k]) { return false; }
    }
    return true;
  }

  function detectPreset(mask) {
    var names = ["all", "no-hosp", "core-ops", "recurring"], i;
    for (i = 0; i < names.length; i++) {
      if (maskEqual(mask, DATA.presets[names[i]])) { return names[i]; }
    }
    return "custom";
  }

  function maskLabel(mask) {
    var p = detectPreset(mask);
    if (p === "all") { return "전체 포함"; }
    if (p === "no-hosp") { return "병원 제외"; }
    if (p === "core-ops") { return "일회·이월 제외"; }
    if (p === "recurring") { return "반복 요인만"; }
    var off = [], i;
    for (i = 0; i < DATA.pieces.length; i++) {
      if (!mask[DATA.pieces[i].id]) { off.push(DATA.pieces[i].code); }
    }
    if (off.length === 7) { return "전체 제외"; }
    if (off.length >= 4) { return off.length + "개 조각 제외"; }
    return off.join("·") + " 제외";
  }

  function calc(maskRaw) {
    var m = sanitizeMask(maskRaw);
    var onCount = 0, i, j, d, p, sumD, tot = 0;
    for (i = 0; i < PIECE_IDS.length; i++) { if (m[PIECE_IDS[i]]) { onCount++; } }

    var divs = [];
    for (i = 0; i < DATA.divs.length; i++) {
      d = DATA.divs[i];
      sumD = d.target;
      for (j = 0; j < DATA.pieces.length; j++) {
        p = DATA.pieces[j];
        if (m[p.id]) { sumD = r1(sumD + p.byDiv[d.id]); }
      }
      tot = r1(tot + sumD);
      divs.push({
        id: d.id,
        name: d.name,
        short: d.short,
        head: d.head,
        target: d.target,
        actual: sumD,
        variance: r1(sumD - d.target),
        rate: r1((sumD / d.target) * 100),
        baseRank: i + 1,
        orderIdx: i
      });
    }

    var ranked = divs.slice().sort(function (a, b) {
      if (b.rate !== a.rate) { return b.rate - a.rate; }
      if (b.actual !== a.actual) { return b.actual - a.actual; }
      return a.orderIdx - b.orderIdx;
    });

    for (i = 0; i < ranked.length; i++) {
      ranked[i].rank = i + 1;
      ranked[i].rankDelta = ranked[i].baseRank - ranked[i].rank;
    }

    return {
      mask: m,
      onCount: onCount,
      preset: detectPreset(m),
      label: maskLabel(m),
      target: DATA.targetTotal,
      total: tot,
      variance: r1(tot - DATA.targetTotal),
      rate: r1((tot / DATA.targetTotal) * 100),
      divs: divs,
      ranked: ranked
    };
  }

  function calcQ4(maskRaw, gMap, carryPct) {
    var c = calc(maskRaw);
    var carryBlocked = !c.mask.p6;
    var pct = (carryPct === 0 || carryPct === 50 || carryPct === 100) ? carryPct : 50;
    var rows = [], tot = 0, i, d, baseD, g, carry, q4, diff;

    for (i = 0; i < DATA.divs.length; i++) {
      d = DATA.divs[i];
      baseD = c.divs[i].actual;
      g = (gMap && typeof gMap[d.id] === "number") ? Math.max(-10, Math.min(25, Math.round(gMap[d.id]))) : 5;
      carry = carryBlocked ? 0.0 : r1(d.backlog * pct / 100);
      q4 = r1(baseD * (1 + g / 100) + carry);
      diff = r1(q4 - d.origQ4);
      tot = r1(tot + q4);
      rows.push({
        id: d.id, name: d.name, origQ4: d.origQ4, base: baseD,
        g: g, carry: carry, q4: q4, diff: diff
      });
    }
    return {
      baseTotal: c.total,
      baseRate: c.rate,
      baseLabel: c.label,
      onCount: c.onCount,
      carryPct: pct,
      carryBlocked: carryBlocked,
      rows: rows,
      total: tot,
      diffOrig: r1(tot - DATA.origQ4Total)
    };
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function checkAll() {
    var b, i, m, res, sumP, p, sumDiv;
    for (b = 0; b < 128; b++) {
      m = {};
      sumP = DATA.targetTotal;
      for (i = 0; i < 7; i++) {
        p = DATA.pieces[i];
        m[p.id] = !!((b >> i) & 1);
        if (m[p.id]) { sumP = r1(sumP + p.total); }
      }
      res = calc(m);
      sumDiv = 0;
      for (i = 0; i < 4; i++) { sumDiv = r1(sumDiv + res.divs[i].actual); }
      if (res.total !== sumP || sumDiv !== sumP) { return "fail:sum@" + b; }
      for (i = 0; i < 3; i++) {
        if (res.ranked[i].rate < res.ranked[i + 1].rate) { return "fail:rank@" + b; }
      }
    }
    return "ok:128";
  }

  function isIgnoredForFont(el) {
    if (!el || el.nodeType !== 1) { return true; }
    if (el.closest(".doc-meta, .doc-foot, .ph-dock, .ph-hint, .ph-editbar, .ph-picker, .ph-shade")) { return true; }
    return false;
  }

  function checkLayout() {
    var overflow = (document.documentElement.scrollWidth > 1280) || (document.documentElement.scrollHeight > 720);
    var smallText = 0, overlap = 0;
    var all = document.querySelectorAll("body *"), i, el, cs, r, hasDirectText, j, ch;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (isIgnoredForFont(el)) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      hasDirectText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        ch = el.childNodes[j];
        if (ch.nodeType === 3 && ch.nodeValue.trim().length > 0) { hasDirectText = true; break; }
      }
      if (hasDirectText) {
        if (parseFloat(cs.fontSize) < 17.5) { smallText++; }
      }
    }

    // SVG 내 <text> 쌍 겹침 검사 (2px 이상 교차 시 겹침으로 간주)
    var svgs = document.querySelectorAll("svg"), sIdx, texts, rects, a, b;
    for (sIdx = 0; sIdx < svgs.length; sIdx++) {
      if (svgs[sIdx].closest(".ph-dock, .ph-pen")) { continue; }
      texts = svgs[sIdx].querySelectorAll("text");
      rects = [];
      for (i = 0; i < texts.length; i++) {
        cs = window.getComputedStyle(texts[i]);
        if (cs.display === "none" || cs.visibility === "hidden") { continue; }
        r = texts[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { rects.push(r); }
      }
      for (i = 0; i < rects.length; i++) {
        a = rects[i];
        for (j = i + 1; j < rects.length; j++) {
          b = rects[j];
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) {
            overlap++;
          }
        }
      }
    }

    // .stage 안 요소가 .doc-foot 침범하는지 검사 (확대 중 제외)
    var foot = document.querySelector(".doc-foot");
    var stage = document.querySelector(".stage");
    var zoomed = window.PH && window.PH.zoom && window.PH.zoom.active && window.PH.zoom.active();
    if (foot && stage && !zoomed) {
      var footTop = foot.getBoundingClientRect().top;
      var kids = stage.children;
      for (i = 0; i < kids.length; i++) {
        cs = window.getComputedStyle(kids[i]);
        if (cs.display === "none" || cs.visibility === "hidden") { continue; }
        r = kids[i].getBoundingClientRect();
        if (r.height > 0 && r.bottom > footTop + 1) { overlap++; }
      }
    }

    return "overflow=" + overflow + ";smallText=" + smallText + ";overlap=" + overlap;
  }

  function svgEl(tag, attrs, text) {
    var ns = "http://www.w3.org/2000/svg";
    var el = document.createElementNS(ns, tag), k;
    if (attrs) {
      for (k in attrs) {
        if (attrs.hasOwnProperty(k)) { el.setAttribute(k, String(attrs[k])); }
      }
    }
    if (text !== undefined && text !== null) { el.textContent = String(text); }
    return el;
  }

  window.D12 = {
    DATA: DATA,
    DIV_IDS: DIV_IDS,
    PIECE_IDS: PIECE_IDS,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    r1: r1,
    fmt1: fmt1,
    fmtSigned: fmtSigned,
    fmtPct: fmtPct,
    clone: clone,
    allTrueMask: allTrueMask,
    sanitizeMask: sanitizeMask,
    getMask: getMask,
    detectPreset: detectPreset,
    maskLabel: maskLabel,
    calc: calc,
    calcQ4: calcQ4,
    tap: tap,
    checkAll: checkAll,
    checkLayout: checkLayout,
    svgEl: svgEl,
    zero: function () { },
    probe: function () { return ""; },
    applyMask: function () { }
  };
}(window, document));
