/* Deck 032 shared data, math model, storage sync, and verification helpers (ES5) */
(function (window, document) {
  "use strict";

  var NS = "d032.";
  var mem = {};

  function round1(x) {
    return Math.round(x * 10) / 10;
  }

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

  var DEFAULT = { a1: 1000, a2: 40, a3: 55, a4: 5.0, a5: 0.6 };

  var ASSUMPTIONS = [
    {
      id: "a1",
      name: "월 신규 구독자",
      def: 1000,
      unit: "명",
      min: 200,
      max: 3000,
      step: 100,
      half: 500,
      dbl: 2000,
      dblLabel: "두 배",
      flipLabel: "1,794명↑",
      flipWho: "안 C",
      basis: "리뷰 120건·작성률 2% 역산",
      checkCross: function (v) { return v >= 1794; },
      fmt: function (v) { return Number(v).toLocaleString("en-US") + "명"; },
      deltaFmt: function (v) {
        var d = round1(v - 1000);
        return (d >= 0 ? "+" : "−") + Math.abs(d).toLocaleString("en-US") + "명";
      }
    },
    {
      id: "a2",
      name: "2주 차 재주문율",
      def: 40,
      unit: "%",
      min: 10,
      max: 80,
      step: 5,
      half: 20,
      dbl: 80,
      dblLabel: "두 배",
      flipLabel: "28.8%↓",
      flipWho: "안 B",
      basis: "첫 배송 뒤 이탈 60% 가정",
      checkCross: function (v) { return v <= 28.8; },
      fmt: function (v) { return round1(v) + "%"; },
      deltaFmt: function (v) {
        var d = round1(v - 40);
        return (d >= 0 ? "+" : "−") + Math.abs(d) + "%p";
      }
    },
    {
      id: "a3",
      name: "메뉴·양 불만 비중",
      def: 55,
      unit: "%",
      min: 15,
      max: 85,
      step: 5,
      half: 28,
      dbl: 85,
      dblLabel: "상한",
      flipLabel: "46.8%↓",
      flipWho: "안 B",
      basis: "리뷰 손분류 66/120건",
      checkCross: function (v) { return v <= 46.8; },
      fmt: function (v) { return round1(v) + "%"; },
      deltaFmt: function (v) {
        var d = round1(v - 55);
        return (d >= 0 ? "+" : "−") + Math.abs(d) + "%p";
      }
    },
    {
      id: "a4",
      name: "90일 1인 순마진",
      def: 5.0,
      unit: "만 원",
      min: 1.5,
      max: 10.0,
      step: 0.5,
      half: 2.5,
      dbl: 10.0,
      dblLabel: "두 배",
      flipLabel: "2.2만↓",
      flipWho: "적자",
      basis: "12주 30만×공헌이익 16.7%",
      checkCross: function (v) { return v < 2.2; },
      fmt: function (v) { return Number(v).toFixed(1) + "만"; },
      deltaFmt: function (v) {
        var d = round1(v - 5.0);
        return (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(1) + "만";
      }
    },
    {
      id: "a5",
      name: "2회 차 교체 원가",
      def: 0.6,
      unit: "만 원",
      min: 0.2,
      max: 3.0,
      step: 0.2,
      half: 0.3,
      dbl: 1.2,
      dblLabel: "두 배",
      flipLabel: "0.89만↑",
      flipWho: "안 C",
      basis: "반찬 1종 조리·포장 6천 원",
      checkCross: function (v) { return v >= 0.89; },
      fmt: function (v) { return Number(v).toFixed(1) + "만"; },
      deltaFmt: function (v) {
        var d = round1(v - 0.6);
        return (d >= 0 ? "+" : "−") + Math.abs(d).toFixed(1) + "만";
      }
    }
  ];

  var PROPOSALS = {
    A: { id: "A", shortName: "안 A · 2주 안 교체권", fullName: "안 A (2주 안 2회 차 교체권)" },
    B: { id: "B", shortName: "안 B · 첫 달 6천 원 할인", fullName: "안 B (첫 달 6천 원 할인)" },
    C: { id: "C", shortName: "안 C · 월간 신메뉴 4종", fullName: "안 C (월간 신메뉴 4종 확대)" }
  };

  function clampVals(raw) {
    var out = {}, i, a, n;
    for (i = 0; i < ASSUMPTIONS.length; i++) {
      a = ASSUMPTIONS[i];
      n = raw && raw.hasOwnProperty(a.id) ? Number(raw[a.id]) : a.def;
      if (isNaN(n) || !isFinite(n)) { n = a.def; }
      if (n < a.min) { n = a.min; }
      if (n > a.max) { n = a.max; }
      out[a.id] = round1(n);
    }
    return out;
  }

  function calc(raw) {
    var v = clampVals(raw);
    var N = v.a1, r = v.a2 / 100, m = v.a3 / 100, V = v.a4, C = v.a5;

    var savedA = N * r * m * 0.50;
    var costA = N * r * C;
    var netA = savedA * V - costA;

    var savedB = N * (1 - m) * 0.20;
    var costB = (N * r + savedB) * 0.6;
    var netB = savedB * V - costB;

    var savedC = N * m * 0.18;
    var costC = 260 + N * 0.04;
    var netC = savedC * V - costC;

    var rA = round1(netA), rB = round1(netB), rC = round1(netC);
    var maxNet = Math.max(rA, rB, rC);
    var winner = "NONE";
    if (maxNet > 0) {
      if (rA >= rB && rA >= rC) { winner = "A"; }
      else if (rB >= rA && rB >= rC) { winner = "B"; }
      else { winner = "C"; }
    }
    var status = winner === "A" ? "hold" : (winner === "NONE" ? "halt" : "flip");

    var arr = [rA, rB, rC].sort(function (x, y) { return y - x; });
    var gap = round1(arr[0] - arr[1]);

    var crossed = {}, crossedCount = 0, i, a;
    for (i = 0; i < ASSUMPTIONS.length; i++) {
      a = ASSUMPTIONS[i];
      crossed[a.id] = a.checkCross(v[a.id]);
      if (crossed[a.id]) { crossedCount++; }
    }

    return {
      vals: v,
      savedA: round1(savedA), costA: round1(costA), netA: rA,
      savedB: round1(savedB), costB: round1(costB), netB: rB,
      savedC: round1(savedC), costC: round1(costC), netC: rC,
      winner: winner,
      status: status,
      gap: gap,
      crossed: crossed,
      crossedCount: crossedCount
    };
  }

  function makeDefaultLedger() {
    return {
      v: 1,
      ts: 0,
      vals: { a1: 1000, a2: 40, a3: 55, a4: 5.0, a5: 0.6 },
      edited: {}
    };
  }

  function validLedger(obj) {
    if (!obj || typeof obj !== "object" || !obj.vals) { return null; }
    var vals = clampVals(obj.vals);
    var edited = {}, i, id;
    for (i = 0; i < ASSUMPTIONS.length; i++) {
      id = ASSUMPTIONS[i].id;
      if (obj.edited && obj.edited[id] && vals[id] !== ASSUMPTIONS[i].def) {
        edited[id] = true;
      } else if (vals[id] !== ASSUMPTIONS[i].def) {
        edited[id] = true;
      }
    }
    return { v: 1, ts: Number(obj.ts) || 0, vals: vals, edited: edited };
  }

  function countEdited(led) {
    var n = 0, k;
    if (!led || !led.edited) { return 0; }
    for (k in led.edited) {
      if (led.edited.hasOwnProperty(k) && led.edited[k]) { n++; }
    }
    return n;
  }

  /* Slide 3 is canonical: prefers newer ts between PH.kept and localStorage */
  function readLedger(useKept) {
    var fromLocal = validLedger(shGet("ledger", null));
    var fromKept = null;
    if (useKept && window.PH && window.PH.kept) {
      fromKept = validLedger(window.PH.kept("ledger", null));
    }
    if (fromKept && (!fromLocal || fromKept.ts >= fromLocal.ts)) {
      shSet("ledger", fromKept);
      return fromKept;
    }
    if (fromLocal) { return fromLocal; }
    return makeDefaultLedger();
  }

  function writeLedger(led, keepInSlide) {
    var clean = validLedger(led) || makeDefaultLedger();
    clean.ts = Date.now();
    shSet("ledger", clean);
    if (keepInSlide && window.PH && window.PH.keep) {
      window.PH.keep("ledger", clean);
    }
    return clean;
  }

  function fmtNum(n) {
    var r = round1(n);
    var abs = Math.abs(r);
    var s = (abs % 1 === 0) ? Math.round(abs).toLocaleString("en-US") : abs.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return (r < 0 ? "-" : "") + s;
  }

  function fmtWon(n) {
    var r = round1(n);
    var abs = Math.abs(r);
    var s = (abs % 1 === 0) ? Math.round(abs).toLocaleString("en-US") : abs.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (r > 0) { return "+" + s + "만 원"; }
    if (r < 0) { return "−" + s + "만 원"; }
    return "0만 원";
  }

  function fmtWonShort(n) {
    var r = round1(n);
    var abs = Math.abs(r);
    var s = (abs % 1 === 0) ? Math.round(abs).toLocaleString("en-US") : abs.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (r > 0) { return "+" + s + "만"; }
    if (r < 0) { return "−" + s + "만"; }
    return "0만";
  }

  function gotoSlide(n) {
    if (window.pptHtml && typeof window.pptHtml.gotoSlide === "function") {
      try { window.pptHtml.gotoSlide(n); } catch (e) { }
    }
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function isExcludedSmall(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.classList) {
        if (cur.classList.contains("nb-meta") ||
            cur.classList.contains("nb-disclaimer") ||
            cur.classList.contains("ph-dock") ||
            cur.classList.contains("ph-noedit") ||
            cur.classList.contains("ph-picker") ||
            cur.classList.contains("ph-editbar") ||
            cur.classList.contains("ph-hint") ||
            cur.classList.contains("ph-pen")) {
          return true;
        }
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function countSmallText() {
    var nodes = document.querySelectorAll("body *"), count = 0, i, el, j, ch, hasText, cs, fs;
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      if (!el || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "SVG" || el.namespaceURI === "http://www.w3.org/2000/svg") {
        continue;
      }
      if (el.offsetParent === null) { continue; }
      if (isExcludedSmall(el)) { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        ch = el.childNodes[j];
        if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText && el.tagName === "INPUT" && el.value && el.value.trim().length > 0) {
        hasText = true;
      }
      if (!hasText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      fs = parseFloat(cs.fontSize);
      if (!isNaN(fs) && fs < 17.5) { count++; }
    }
    return count;
  }

  function countOverlaps(sel) {
    var els = document.querySelectorAll(sel), rects = [], i, j, r, a, b, cnt = 0;
    for (i = 0; i < els.length; i++) {
      if (els[i].offsetParent === null) { continue; }
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        a = rects[i]; b = rects[j];
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
          cnt++;
        }
      }
    }
    return cnt;
  }

  /* Review table data (Slide 8, exact sum = 120, menu = 66 = 55.0%) */
  var REVIEWS = [
    {
      cat: "taste", label: "간·양 불만", count: 38, pct: "31.7%", inA3: true,
      samples: [
        "국물 반찬이 전반적으로 짜서 아이랑 먹기 어려웠습니다.",
        "2인 가구라는데 메인 반찬 양이 한 끼면 바닥납니다.",
        "싱겁게 먹는 편이라 간 조절 선택지가 있었으면 합니다."
      ]
    },
    {
      cat: "repeat", label: "메뉴 중복·질림", count: 28, pct: "23.3%", inA3: true,
      samples: [
        "둘째 주에도 감자조림과 어묵볶음이 다시 와서 바로 끊었습니다.",
        "비슷한 나물류 비중이 높아 3주 차부터 손이 덜 갔습니다.",
        "안 먹는 재료를 뺄 수 없어 매번 한 통씩 남기게 됩니다."
      ]
    },
    {
      cat: "price", label: "가격 부담", count: 26, pct: "21.7%", inA3: false,
      samples: [
        "첫 주 할인 끝난 뒤 2만 5천 원 정가는 조금 무겁게 느껴집니다.",
        "동네 마트 반찬 가게와 견주면 배송비 포함 체감가가 높습니다.",
        "할인 쿠폰이 있을 때만 쓰고 정가 결제 직전에 해지했습니다."
      ]
    },
    {
      cat: "delivery", label: "배송·포장 문제", count: 18, pct: "15.0%", inA3: false,
      samples: [
        "새벽 배송이 출근 뒤 도착해 문 앞에 종일 방치되었습니다.",
        "반찬 통 뚜껑이 느슨해 국물이 보냉백 안에 번져 있었습니다.",
        "배송 요일을 한 번 미루려는데 변경 마감이 너무 일렀습니다."
      ]
    },
    {
      cat: "other", label: "일정·단순 변심", count: 10, pct: "8.3%", inA3: false,
      samples: [
        "이번 달 출장이 잦아져 냉장고에 쌓이길래 잠시 중단합니다.",
        "시부모님과 합가하게 되어 정기배송이 더는 필요 없어졌습니다.",
        "집밥 해 먹는 습관이 생겨 다음 달부터는 직접 장을 봅니다."
      ]
    }
  ];

  /* Shared header sync helper */
  function updateHeaderSync(led) {
    var el = document.getElementById("syncPill");
    if (!el) { return; }
    var ed = countEdited(led);
    if (ed > 0) {
      el.textContent = "3장 정정 " + ed + "건 반영";
      el.classList.add("is-red");
    } else {
      el.textContent = "초기 추정 판";
      el.classList.remove("is-red");
    }
  }

  window.NB = {
    DATA: {
      ASSUMPTIONS: ASSUMPTIONS,
      PROPOSALS: PROPOSALS,
      REVIEWS: REVIEWS
    },
    DEFAULT: DEFAULT,
    round1: round1,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    calc: calc,
    makeDefaultLedger: makeDefaultLedger,
    countEdited: countEdited,
    readLedger: readLedger,
    writeLedger: writeLedger,
    fmtNum: fmtNum,
    fmtWon: fmtWon,
    fmtWonShort: fmtWonShort,
    goto: gotoSlide,
    tap: tap,
    countSmallText: countSmallText,
    countOverlaps: countOverlaps,
    updateHeaderSync: updateHeaderSync
  };
}(window, document));
