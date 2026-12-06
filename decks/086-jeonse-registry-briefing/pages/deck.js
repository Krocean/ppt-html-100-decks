/* Deck 086 shared data, calculations, state sync, and probe helpers */
(function (window, document) {
  "use strict";

  var NS = "d086.";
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

  var DATA = {
    date: "2026. 12. 06.",
    dateFull: "2026년 12월 6일",
    viewTime: "2026.12.06 14:20",
    office: "새샘공인중개사사무소",
    agent: "박정우",
    regNo: "가상-2024-00918",
    defaults: { deposit: 23000, rate: 75, candidate: "" },
    limits: { minDep: 5000, maxDep: 40000, minRate: 50, maxRate: 95 },
    props: {
      A: {
        key: "A",
        shortName: "솔빛빌 다가구",
        name: "솔빛빌 다가구 302호",
        type: "다가구",
        typeFull: "단독주택(다가구)",
        serial: "9901-2019-004812",
        address: "가상시 새샘구 들꽃로 42길 18, 302호",
        area: "46㎡ (약 14평)",
        walk: "도보 6분",
        feature: "역세권 · 리모델링",
        owner: "홍길동",
        market: 120000,
        eulgu1: 36000,
        eulgu2: 12000,
        eulgu: 48000,
        hidden: 23000,
        prior: 71000,
        trust: false,
        trustLoan: 0,
        slide: 3
      },
      B: {
        key: "B",
        shortName: "푸른들아파트",
        name: "푸른들아파트 104동 1102호",
        type: "아파트",
        typeFull: "공동주택(아파트)",
        serial: "9901-2016-011205",
        address: "가상시 새샘구 버들로 105, 104동 1102호",
        area: "59㎡ (약 18평)",
        walk: "도보 11분",
        feature: "대단지 · 역 다소 멀음",
        owner: "김철수",
        market: 44000,
        eulgu1: 0,
        eulgu2: 6000,
        eulgu: 6000,
        hidden: 0,
        prior: 6000,
        trust: false,
        trustLoan: 0,
        slide: 4
      },
      C: {
        key: "C",
        shortName: "하늘채 신축 빌라",
        name: "하늘채 다세대 401호",
        type: "신축 빌라",
        typeFull: "공동주택(다세대)",
        serial: "9901-2025-073901",
        address: "가상시 새샘구 은하로 19, 401호",
        area: "49㎡ (약 15평)",
        walk: "도보 4분",
        feature: "첫 입주 · 풀옵션",
        owner: "가상자산신탁(주)",
        trustor: "이영희",
        market: 28000,
        eulgu1: 0,
        eulgu2: 0,
        eulgu: 0,
        hidden: 0,
        prior: 0,
        trust: true,
        trustLoan: 14000,
        slide: 5
      }
    },
    checklist: [
      { title: "1. 계약 당일 등기부등본 재발급", desc: "계약 직전과 잔금일에 표제부·갑구·을구를 다시 봅니다." },
      { title: "2. 임대인 신분증과 갑구 소유자 대조", desc: "신분증 진위를 확인하고 대리인이면 위임장·인감증명서를 받습니다." },
      { title: "3. 갑구 '신탁·압류·가압류' 유무 확인", desc: "신탁이 있으면 신탁원부와 수탁자 서면 동의 없이 계약하지 않습니다." },
      { title: "4. 다가구·단독이면 선순위 보증금 확인", desc: "확정일자 부여현황과 전입세대 확인서로 앞선 세입자 합계를 더합니다." },
      { title: "5. 임대인 체납 세금 확인", desc: "국세·지방세 완납증명서나 미납 세금 열람으로 선순위 세금을 봅니다." },
      { title: "6. 보증금은 소유자 명의 계좌로 입금", desc: "신탁 주택은 수탁자 지정 계좌로만 넣고 이체 확인증을 보관합니다." },
      { title: "7. 이사 당일 전입신고와 확정일자 접수", desc: "잔금 전 보증보험 가입 가능 여부를 확인하고 당일 바로 신고합니다." }
    ]
  };

  function clampDeposit(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) { return DATA.defaults.deposit; }
    if (n < DATA.limits.minDep) { return DATA.limits.minDep; }
    if (n > DATA.limits.maxDep) { return DATA.limits.maxDep; }
    return n;
  }

  function clampRate(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) { return DATA.defaults.rate; }
    if (n < DATA.limits.minRate) { return DATA.limits.minRate; }
    if (n > DATA.limits.maxRate) { return DATA.limits.maxRate; }
    return n;
  }

  function addComma(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtKRW(man) {
    var n = Math.round(Number(man) || 0);
    if (n <= 0) { return "0원"; }
    if (n < 10000) { return addComma(n) + "만 원"; }
    var eok = Math.floor(n / 10000);
    var rest = n % 10000;
    if (rest === 0) { return addComma(eok) + "억 원"; }
    return addComma(eok) + "억 " + addComma(rest) + "만 원";
  }

  function fmtShort(man) {
    var n = Math.round(Number(man) || 0);
    if (n <= 0) { return "0원"; }
    if (n < 10000) { return addComma(n) + "만"; }
    var eok = Math.floor(n / 10000);
    var rest = n % 10000;
    if (rest === 0) { return eok + "억"; }
    if (rest % 1000 === 0) { return eok + "억 " + (rest / 1000) + "천"; }
    return eok + "억 " + addComma(rest) + "만";
  }

  function calc(propKey, deposit, rate, opts) {
    var p = DATA.props[propKey];
    var dep = clampDeposit(deposit);
    var rt = clampRate(rate);
    var o = opts || {};
    var auction = Math.round(p.market * rt / 100);
    var afterE1 = Math.max(0, auction - p.eulgu1);
    var afterEulgu = Math.max(0, auction - p.eulgu);
    var rem, recover, shortfall, margin, verdict;

    if (p.trust) {
      if (!o.trustConsent) {
        rem = 0;
        recover = 0;
        shortfall = dep;
        margin = 0;
        verdict = "forbid";
      } else {
        rem = Math.max(0, auction - p.trustLoan);
        recover = Math.min(dep, rem);
        shortfall = dep - recover;
        margin = Math.max(0, rem - dep);
        verdict = shortfall === 0 ? "caution" : "danger";
      }
    } else {
      rem = Math.max(0, auction - p.prior);
      recover = Math.min(dep, rem);
      shortfall = dep - recover;
      margin = Math.max(0, rem - dep);
      verdict = shortfall === 0 ? "safe" : "danger";
    }

    return {
      prop: p,
      deposit: dep,
      rate: rt,
      auction: auction,
      afterE1: afterE1,
      afterEulgu: afterEulgu,
      rem: rem,
      recover: recover,
      shortfall: shortfall,
      margin: margin,
      verdict: verdict
    };
  }

  function cleanShared(raw) {
    var base = { deposit: DATA.defaults.deposit, rate: DATA.defaults.rate, candidate: "", ts: 0 };
    if (!raw || typeof raw !== "object") { return base; }
    var cand = raw.candidate === "A" || raw.candidate === "B" || raw.candidate === "C" ? raw.candidate : "";
    return {
      deposit: clampDeposit(raw.deposit !== undefined ? raw.deposit : base.deposit),
      rate: clampRate(raw.rate !== undefined ? raw.rate : base.rate),
      candidate: cand,
      ts: Number(raw.ts) || 0
    };
  }

  function loadShared() {
    var kept = cleanShared(window.PH ? PH.kept("shared", null) : null);
    var stored = cleanShared(shGet("shared", null));
    return stored.ts > kept.ts ? stored : kept;
  }

  var lastTs = 0;
  function saveShared(patch, persistKeep) {
    var cur = loadShared();
    var now = Date.now();
    if (now <= cur.ts) { now = cur.ts + 1; }
    if (now <= lastTs) { now = lastTs + 1; }
    lastTs = now;
    var next = cleanShared({
      deposit: patch.deposit !== undefined ? patch.deposit : cur.deposit,
      rate: patch.rate !== undefined ? patch.rate : cur.rate,
      candidate: patch.candidate !== undefined ? patch.candidate : cur.candidate,
      ts: now
    });
    shSet("shared", next);
    if (persistKeep && window.PH) { PH.keep("shared", next); }
    return next;
  }

  function clearShared() {
    shDel("shared");
    if (window.PH) { PH.keep("shared", null); }
  }

  /* Deposit numeric text input helper (never type=number, safe with IME) */
  function bindDepositInput(inputEl, onValid, onError) {
    function parse(raw, isBlur) {
      var trimmed = String(raw || "").replace(/,/g, "").replace(/\s+/g, "");
      if (trimmed === "") {
        if (isBlur) {
          onError("");
          onValid(DATA.defaults.deposit, true);
        } else {
          onError("숫자만 입력 (5,000~40,000)");
        }
        return;
      }
      if (!/^\d+$/.test(trimmed)) {
        if (isBlur) {
          onError("");
          onValid(null, true);
        } else {
          onError("숫자만 입력 (5,000~40,000)");
        }
        return;
      }
      var num = Number(trimmed);
      if (num < DATA.limits.minDep || num > DATA.limits.maxDep) {
        if (isBlur) {
          onError("");
          onValid(clampDeposit(num), true);
        } else {
          onError("범위: 5,000~40,000만 원");
        }
        return;
      }
      onError("");
      onValid(num, false);
    }

    inputEl.addEventListener("input", function (e) {
      if (e.isComposing) { return; }
      parse(inputEl.value, false);
    });
    inputEl.addEventListener("compositionend", function () {
      parse(inputEl.value, false);
    });
    inputEl.addEventListener("blur", function () {
      parse(inputEl.value, true);
    });
  }

  /* Probe helpers */
  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 &&
      document.documentElement.scrollHeight <= 720;
  }

  function hasDirectText(el) {
    var n = el.firstChild;
    while (n) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { return true; }
      n = n.nextSibling;
    }
    return false;
  }

  function checkFonts() {
    var all = document.body.getElementsByTagName("*");
    var bad = 0;
    var i, el, st, fs, rect;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/i.test(el.tagName)) { continue; }
      if (!hasDirectText(el)) { continue; }
      if (el.closest && el.closest("[data-deco], .ph-dock, .ph-ring, .ph-editbar, .ph-pen, .ph-shade, .ph-picker, .ph-tip")) { continue; }
      st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) { continue; }
      rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      fs = parseFloat(st.fontSize);
      if (isFinite(fs) && fs < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(selectors) {
    var rects = [], i, j, el, r, a, b, count = 0;
    for (i = 0; i < selectors.length; i++) {
      el = document.querySelector(selectors[i]);
      if (!el) { continue; }
      r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        a = rects[i]; b = rects[j];
        var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        var oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 2 && oy > 2) { count++; }
      }
    }
    return count;
  }

  window.B86 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    clampDeposit: clampDeposit,
    clampRate: clampRate,
    addComma: addComma,
    fmtKRW: fmtKRW,
    fmtShort: fmtShort,
    calc: calc,
    cleanShared: cleanShared,
    loadShared: loadShared,
    saveShared: saveShared,
    clearShared: clearShared,
    bindDepositInput: bindDepositInput,
    checkOverflow: checkOverflow,
    checkFonts: checkFonts,
    checkOverlap: checkOverlap,
    probe: function () { return ""; },
    zero: function () { },
    go: function () { },
    setShared: function () { }
  };
}(window, document));
