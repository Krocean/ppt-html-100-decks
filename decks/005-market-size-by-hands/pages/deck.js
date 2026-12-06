/* 덱 005 공통 스크립트: 규칙 계산, 공유 저장소, 손글씨 잉크, 표시, 확인 식 도우미 */
(function (window, document) {
  "use strict";

  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------------------------------------------------------------- 공유 저장소 (deck-rules.md 3절 나) */
  var NS = "d005.";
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

  window.shGet = shGet;
  window.shSet = shSet;
  window.shDel = shDel;

  /* ---------------------------------------------------------------- 지어낸 세계 · 시험용 · 통계(Phase 5에서 실데이터 반영) */
  var DATA = {
    service: "열두시",
    event: "돌다리 창업 보육 프로그램 3기 화요 세미나",
    eventShort: "돌다리 창업 보육 프로그램 3기",
    date: "2026. 12. 15. 화",
    dateFull: "2026년 12월 15일 화요일",
    defaultN: 24,
    defaultC: 8900,
    defaultD: 245,
    kDefault: 3,
    mDefault: 10,
    stopsPerRider: 8,
    kitchenCap: 240,
    disclaimer: "'열두시'와 발표자, 모임, 지난 방의 기록은 지어낸 예시입니다. 통계는 출처를 적은 실제 값입니다.",
    SEED: [
      { name: "공유오피스 모임", n: 18, h: [14, 7, 3] },
      { name: "창업동아리 발표회", n: 31, h: [19, 9, 2] },
      { name: "소상공인 교육", n: 21, h: [9, 2, 1] }
    ]
  };

  /* 3.5절 참조 구현의 고정 시험 값 */
  var FIX = { P: 5000000, s1: 0.5, s2: 0.3, M: 30000000000000 };

  /* 확정 공공 통계 (refs\facts.md 2026-12-05 최종 판정 반영) */
  var FACTS = {
    P: 5162300,
    s1: 0.536,
    s2: 0.400,
    M: 41488200000000,
    meta: {
      P: {
        year: "2025년",
        agency: "국가데이터처",
        survey: "경제활동인구조사",
        label: "국가데이터처 · 경제활동인구조사 · 2025년",
        verdict: "A1"
      },
      s1: {
        year: "2019년",
        agency: "질병관리청",
        survey: "국민건강영양조사",
        label: "질병관리청 · 국민건강영양조사 · 2019년",
        short: "질병관리청 국민건강영양조사 · 2019년",
        gap: "2019년 성인 전체의 점심",
        verdict: "A1"
      },
      s2: {
        year: "2019년 보도 기준",
        agency: "농식품부·aT",
        survey: "외식 소비 행태 조사",
        label: "농식품부·aT · 외식 소비 행태 조사 · 2019년 보도 기준",
        short: "농식품부·aT 외식 소비 행태 조사 · 2019년 보도 기준",
        gap: "2019년 모든 끼니의 외식",
        verdict: "A2"
      },
      M: {
        year: "2025년 잠정",
        agency: "국가데이터처",
        survey: "온라인쇼핑동향조사",
        label: "국가데이터처 · 온라인쇼핑동향조사 · 2025년 잠정",
        subtitle: "음식서비스 온라인 거래액 · 2025년 잠정",
        verdict: "A1"
      }
    }
  };

  var CASE = {
    base:   [24, 17, 6, 3, 8900, 245],
    max:    [200, 200, 200, 200, 30000, 260],
    zero:   [24, 0, 0, 0, 8900, 245],
    far:    [24, 24, 24, 12, 8900, 245],
    small:  [24, 5, 1, 1, 8900, 245],
    cancel: [24, 22, 4, 2, 8900, 245],
    same:   [20, 10, 3, 1, 8900, 245]
  };

  function copyStats(src) {
    return { P: src.P, s1: src.s1, s2: src.s2, M: src.M };
  }

  /* ---------------------------------------------------------------- 3.5절 규칙 참조 구현 */
  function clampInt(v, lo, hi, dflt) {
    v = Number(v);
    if (!isFinite(v)) { return dflt; }
    v = Math.round(v);
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function clean(s) {
    var n = clampInt(s && s.n, 2, 200, 24), h = (s && s.h) || [];
    var h1 = clampInt(h[0], 0, n, 0), h2 = clampInt(h[1], 0, h1, 0), h3 = clampInt(h[2], 0, h2, 0);
    var c = clampInt(s && s.c, 3000, 30000, 8900);
    c = Math.round(c / 100) * 100;
    var d = clampInt(s && s.d, 100, 260, 245);
    return { n: n, h: [h1, h2, h3], c: c, d: d };
  }

  function calc(s, f) {
    var P = (f && typeof f.P === "number") ? f.P : FIX.P;
    var n = s.n, h1 = s.h[0], h2 = s.h[1], h3 = s.h[2], c = s.c, d = s.d;
    var r1 = h1 / n, r2 = h1 > 0 ? h2 / h1 : 0, r3 = h2 > 0 ? h3 / h2 : 0;
    var has1 = f && typeof f.s1 === "number", has2 = f && typeof f.s2 === "number";
    var q1 = has1 ? f.s1 : r1, q2 = has2 ? f.s2 : r2;
    var one = Math.round(P / n), people = Math.round(P * h3 / n), day = people * c, won = day * d;
    var sPeople = Math.round(P * q1 * q2 * r3), sWon = sPeople * c * d;
    var e1 = has1 ? Math.round(n * f.s1) : null, e2 = has2 ? Math.round(h1 * f.s2) : null;
    var kind, dir = "", factor = 0, where = 0, cancel = false, l1 = 0, l2 = 0;
    if (!has1 && !has2) { kind = "nosurvey"; }
    else if (won === 0 || sWon === 0) { kind = "zero"; }
    else {
      factor = won >= sWon ? won / sWon : sWon / won;
      dir = won >= sWon ? "room" : "survey";
      kind = factor < 1.1 ? "same" : (factor < 1.5 ? "near" : (factor < 3 ? "apart" : "far"));
      if (has1 && r1 > 0) { l1 = Math.abs(Math.log(r1 / f.s1)); }
      if (has2 && r2 > 0) { l2 = Math.abs(Math.log(r2 / f.s2)); }
      where = (l1 === 0 && l2 === 0) ? 0 : (l1 >= l2 ? 1 : 2);
      if (Math.max(l1, l2) < Math.log(1.1)) { where = 0; }
      cancel = (kind === "near" || kind === "same") && Math.max(l1, l2) >= Math.log(1.5);
    }
    return {
      r: [r1, r2, r3], one: one, people: people, day: day, won: won, hand: one * c * d,
      e: [e1, e2], sPeople: sPeople, sWon: sWon,
      kind: kind, dir: dir, factor: factor, where: where, cancel: cancel
    };
  }

  function comma(v) {
    return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function won(v) {
    var jo, eok, man;
    v = Math.round(v);
    if (v >= 1e12) { eok = Math.round(v / 1e8); jo = Math.floor(eok / 1e4); eok = eok % 1e4; return jo + "조" + (eok ? " " + comma(eok) + "억" : "") + " 원"; }
    if (v >= 1e10) { eok = Math.round(v / 1e8); if (eok >= 1e4) { return won(eok * 1e8); } return comma(eok) + "억 원"; }
    if (v >= 1e8) { man = Math.round(v / 1e7); eok = Math.floor(man / 10); man = man % 10; if (eok >= 100) { return won(eok * 1e8); } return eok + "억" + (man ? " " + man + "천만" : "") + " 원"; }
    if (v >= 1e4) { man = Math.round(v / 1e4); if (man >= 1e4) { return won(man * 1e4); } return comma(man) + "만 원"; }
    return comma(v) + "원";
  }

  function people(v) {
    var man, cheon;
    v = Math.round(v);
    if (v >= 1e4) { cheon = Math.round(v / 1e3); man = Math.floor(cheon / 10); cheon = cheon % 10; return comma(man) + "만" + (cheon ? " " + cheon + "천" : "") + " 명"; }
    return comma(v) + "명";
  }

  function pct(x) { return Math.round(x * 100) + "%"; }

  function times(x) { return (Math.round(x * 10) / 10).toFixed(1) + "배"; }

  function sharePct(x) {
    var p = x * 100;
    if (p < 0.01) { return "0.01% 미만"; }
    return (p >= 10 ? Math.round(p) : (p >= 1 ? Math.round(p * 10) / 10 : Math.round(p * 100) / 100)) + "%";
  }

  /* ---------------------------------------------------------------- 손글씨 숫자 GLYPH · D5.ink */
  var GLYPH = {
    "0": [21, "M11 3C5 2 2 9 2 17C2 25 5 30 10 30C16 30 18 23 18 15C18 8 15 2 9 3"],
    "1": [15, "M3 9L9 3L9 30"],
    "2": [21, "M3 9C4 4 8 2 11 3C16 4 17 9 14 14C11 19 6 24 3 30L18 29"],
    "3": [21, "M3 6C7 2 15 2 15 8C15 13 11 15 8 16C13 16 17 19 16 24C15 30 7 31 3 27"],
    "4": [22, "M14 30L14 3L2 21L19 21"],
    "5": [21, "M16 3L6 3L4 14C8 12 15 12 17 19C18 26 11 31 3 27"],
    "6": [21, "M15 4C8 6 3 13 3 21C3 27 7 30 11 30C15 30 18 27 17 22C16 17 10 16 4 20"],
    "7": [20, "M3 4L18 3C13 11 9 20 8 30"],
    "8": [21, "M10 15C5 13 4 4 10 3C16 3 16 12 10 15C4 18 2 29 10 30C18 30 17 18 10 15"],
    "9": [21, "M17 9C14 2 5 2 4 9C3 16 12 17 17 9C17 17 15 25 11 30"],
    ",": [9,  "M4 27C5 30 4 33 2 35"],
    ".": [8,  "M4 28L4.6 28.6"],
    "%": [24, "M5 4C2 4 2 11 5 11C8 11 8 4 5 4", "M18 4L5 30", "M17 22C14 22 14 29 17 29C20 29 20 22 17 22"],
    "x": [20, "M4 12L16 26", "M16 12L4 26"],
    "/": [14, "M12 4L3 30"],
    "=": [22, "M3 15L18 14", "M3 22L18 21"],
    "+": [20, "M3 19L17 19", "M10 12L10 26"],
    "-": [18, "M4 19L15 19"],
    "\u2212": [18, "M4 19L15 19"],
    " ": [9]
  };

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS(SVGNS, tag), k;
    for (k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) {
        el.setAttribute(k, String(attrs[k]));
      }
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  function ink(el, text, size, color) {
    if (!el) { return 0; }
    text = text === null || text === undefined ? "" : String(text);
    size = size || 32;
    color = color || "var(--n-pencil)";

    if (el.getAttribute("data-v") === text &&
        el.getAttribute("data-ink-size") === String(size) &&
        el.getAttribute("data-ink-color") === String(color) &&
        el.firstChild) {
      return Number(el.getAttribute("data-ink-w") || 0);
    }

    el.textContent = "";
    el.setAttribute("data-v", text);
    el.setAttribute("data-ink-size", String(size));
    el.setAttribute("data-ink-color", String(color));

    if (!text) {
      el.removeAttribute("aria-label");
      el.setAttribute("data-ink-w", "0");
      return 0;
    }

    el.setAttribute("aria-label", text);
    if ((" " + el.className + " ").indexOf(" n-ink ") < 0) {
      el.className = (el.className ? el.className + " " : "") + "n-ink";
    }

    var k = size / 32;
    var boxH = Math.round(36 * k);
    var sw = size >= 64 ? 2.9 : 2.6;
    var uSize = Math.max(15, Math.round(size * 0.47));
    var uPadBottom = Math.round(5 * k);
    var spW = Math.max(4, Math.round(6 * k));

    /* 전체 글리프 수로 엇갈림 시간 계산 (한 숫자 700ms 이내) */
    var i, ch, glyphTotal = 0;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      if (ch !== " " && Object.prototype.hasOwnProperty.call(GLYPH, ch)) { glyphTotal++; }
    }
    var stepMs = glyphTotal > 1 ? Math.min(55, Math.floor(540 / (glyphTotal - 1))) : 0;

    var wrap = document.createElement("span");
    wrap.className = "n-ink-wrap is-write";
    wrap.setAttribute("aria-hidden", "true");

    var totalPx = 0;
    var glyphIdx = 0;
    var animatedStrokes = 0;

    i = 0;
    while (i < text.length) {
      ch = text.charAt(i);
      if (ch === " ") {
        var sp = document.createElement("span");
        sp.className = "n-ink-sp";
        sp.style.width = spW + "px";
        wrap.appendChild(sp);
        totalPx += spW;
        i++;
      } else if (Object.prototype.hasOwnProperty.call(GLYPH, ch)) {
        /* 연속 글리프 묶음을 하나의 SVG로 */
        var run = [];
        var adv = 0;
        while (i < text.length) {
          ch = text.charAt(i);
          if (ch === " " || !Object.prototype.hasOwnProperty.call(GLYPH, ch)) { break; }
          run.push({ ch: ch, idx: i, def: GLYPH[ch], x: adv });
          adv += GLYPH[ch][0];
          i++;
        }
        var vbW = adv + 2;
        var svgW = Math.round(vbW * k);
        var svg = svgEl("svg", {
          "class": "n-ink-svg",
          width: svgW,
          height: boxH,
          viewBox: "0 0 " + vbW + " 36"
        }, wrap);

        for (var r = 0; r < run.length; r++) {
          var item = run[r];
          var code = item.ch.charCodeAt(0);
          var hVal = (code * 7 + item.idx * 13) % 5;
          var rot = ((hVal - 2) * 1.6).toFixed(2);
          var dy = (((hVal * 3) % 5 - 2) * 0.5).toFixed(2);
          var g = svgEl("g", {
            transform: "translate(" + (item.x + 1) + " " + dy + ") rotate(" + rot + " 10 17)"
          }, svg);
          var delay = glyphIdx * stepMs;
          for (var s = 1; s < item.def.length; s++) {
            var pAttrs = {
              d: item.def[s],
              stroke: color,
              "stroke-width": sw,
              pathLength: "1",
              "class": animatedStrokes < 40 ? "n-ink-path" : "n-ink-path n-ink-static"
            };
            var p = svgEl("path", pAttrs, g);
            if (animatedStrokes < 40) {
              p.style.animationDelay = delay + "ms";
              animatedStrokes++;
            }
          }
          glyphIdx++;
        }
        totalPx += svgW;
      } else {
        /* 한글 단위 문자열 */
        var uText = "";
        while (i < text.length) {
          ch = text.charAt(i);
          if (ch === " " || Object.prototype.hasOwnProperty.call(GLYPH, ch)) { break; }
          uText += ch;
          i++;
        }
        var uSpan = document.createElement("span");
        uSpan.className = "n-ink-u";
        uSpan.textContent = uText;
        uSpan.style.fontSize = uSize + "px";
        uSpan.style.color = color;
        uSpan.style.paddingBottom = uPadBottom + "px";
        uSpan.style.marginLeft = Math.max(1, Math.round(1.5 * k)) + "px";
        uSpan.style.marginRight = Math.max(1, Math.round(1.5 * k)) + "px";
        wrap.appendChild(uSpan);
        totalPx += uText.length * uSize + Math.max(2, Math.round(3 * k));
      }
    }

    el.appendChild(wrap);
    var measured = el.offsetWidth || Math.round(totalPx);
    el.setAttribute("data-ink-w", String(measured));
    return measured;
  }

  /* ---------------------------------------------------------------- 표시 D5.mark (ring · strike · under) */
  function r1(v) { return Math.round(v * 10) / 10; }

  function clearMark(el) {
    if (!el) { return; }
    var old = el.querySelectorAll(":scope > .n-mark-svg");
    for (var i = 0; i < old.length; i++) {
      old[i].parentNode.removeChild(old[i]);
    }
  }

  function mark(el, kind, color) {
    if (!el) { return null; }
    clearMark(el);
    var w = el.offsetWidth || el.clientWidth;
    var h = el.offsetHeight || el.clientHeight;
    if (w <= 0 || h <= 0) { return null; }

    var pad = 5;
    var W = w + pad * 2;
    var H = h + pad * 2;
    var strokeColor = color || (kind === "under" ? "var(--n-pencil)" : "var(--n-red)");

    var svg = svgEl("svg", {
      "class": "n-mark-svg is-draw",
      width: W,
      height: H,
      viewBox: "0 0 " + W + " " + H,
      "aria-hidden": "true"
    });
    svg.style.left = (-pad) + "px";
    svg.style.top = (-pad) + "px";

    var d1 = "", d2 = "";
    if (kind === "ring") {
      var m = 3;
      var iw = W - m * 2, ih = H - m * 2;
      var cx = W / 2, cy = H / 2;
      var pts = [
        [0.07, 0.16],
        [0.25, 0.00], [0.75, 0.03], [0.89, 0.22],
        [1.00, 0.38], [0.96, 0.81], [0.79, 0.91],
        [0.54, 1.00], [0.14, 0.97], [0.04, 0.78],
        [-0.01, 0.66], [0.004, 0.28], [0.09, 0.14]
      ];
      function px1(u) { return r1(m + u * iw); }
      function py1(v) { return r1(m + v * ih); }
      function px2(u) { return r1(cx + (m + u * iw - cx) * 0.985 + 3); }
      function py2(v) { return r1(cy + (m + v * ih - cy) * 0.985 - 2); }
      function buildRing(fx, fy) {
        return "M" + fx(pts[0][0]) + " " + fy(pts[0][1]) +
          "C" + fx(pts[1][0]) + " " + fy(pts[1][1]) + " " + fx(pts[2][0]) + " " + fy(pts[2][1]) + " " + fx(pts[3][0]) + " " + fy(pts[3][1]) +
          "C" + fx(pts[4][0]) + " " + fy(pts[4][1]) + " " + fx(pts[5][0]) + " " + fy(pts[5][1]) + " " + fx(pts[6][0]) + " " + fy(pts[6][1]) +
          "C" + fx(pts[7][0]) + " " + fy(pts[7][1]) + " " + fx(pts[8][0]) + " " + fy(pts[8][1]) + " " + fx(pts[9][0]) + " " + fy(pts[9][1]) +
          "C" + fx(pts[10][0]) + " " + fy(pts[10][1]) + " " + fx(pts[11][0]) + " " + fy(pts[11][1]) + " " + fx(pts[12][0]) + " " + fy(pts[12][1]);
      }
      d1 = buildRing(px1, py1);
      d2 = buildRing(px2, py2);
    } else if (kind === "strike") {
      var my = H * 0.5;
      d1 = "M" + r1(4) + " " + r1(my - 1) + "Q" + r1(W * 0.48) + " " + r1(my - 2.5) + " " + r1(W - 4) + " " + r1(my + 2);
      d2 = "M" + r1(W - 5) + " " + r1(my + 0.5) + "Q" + r1(W * 0.52) + " " + r1(my + 1.5) + " " + r1(5) + " " + r1(my + 1);
    } else {
      /* under */
      var uy = H - 3;
      d1 = "M" + r1(4) + " " + r1(uy - 1.5) + "Q" + r1(W * 0.46) + " " + r1(uy - 2.5) + " " + r1(W - 4) + " " + r1(uy + 0.5);
      d2 = "M" + r1(W - 5) + " " + r1(uy - 0.5) + "Q" + r1(W * 0.54) + " " + r1(uy + 1) + " " + r1(5) + " " + r1(uy + 0.5);
    }

    svgEl("path", {
      d: d1,
      stroke: strokeColor,
      "stroke-width": 2.5,
      pathLength: "1",
      "class": "n-mark-p1"
    }, svg);
    svgEl("path", {
      d: d2,
      stroke: strokeColor,
      "stroke-width": 2.5,
      pathLength: "1",
      "class": "n-mark-p2"
    }, svg);

    el.appendChild(svg);
    return svg;
  }

  /* ---------------------------------------------------------------- 4장 원 셋 (roughjs 2획 기법, 결정론적) */
  function roughCircle(svg, cx, cy, r, color, opts) {
    opts = opts || {};
    var g = svgEl("g", { "class": opts.cls || "n-circle-in" }, svg);
    if (r <= 0) { return g; }
    if (opts.dot || r <= 2.5) {
      svgEl("circle", { cx: r1(cx), cy: r1(cy), r: Math.max(2, r1(r)), fill: color, stroke: "none" }, g);
      return g;
    }
    if (opts.dashed) {
      svgEl("circle", {
        cx: r1(cx), cy: r1(cy), r: r1(r),
        fill: "none", stroke: color, "stroke-width": opts.sw || 2,
        "stroke-dasharray": "6 6"
      }, g);
      return g;
    }
    var sw = opts.sw || 2.6;
    function ellipsePath(rx, ry, ox, oy, overlap, phase) {
      var steps = Math.max(12, Math.round(Math.sqrt(r) * 2.2));
      var inc = (Math.PI * 2) / steps;
      var pts = [], a, k, x, y, wob;
      for (k = 0; k <= steps + (overlap ? 1 : 0); k++) {
        a = phase + k * inc;
        wob = Math.sin(k * 2.3 + phase * 3) * (r > 60 ? 1.4 : 0.8);
        x = cx + ox + (rx + wob) * Math.cos(a);
        y = cy + oy + (ry - wob * 0.7) * Math.sin(a);
        pts.push([r1(x), r1(y)]);
      }
      var d = "M" + pts[0][0] + " " + pts[0][1];
      for (k = 1; k < pts.length; k++) {
        var p0 = pts[k - 1], p1 = pts[k];
        var mx = r1((p0[0] + p1[0]) / 2), my = r1((p0[1] + p1[1]) / 2);
        d += "Q" + p0[0] + " " + p0[1] + " " + mx + " " + my;
      }
      var last = pts[pts.length - 1];
      d += "L" + last[0] + " " + last[1];
      return d;
    }
    svgEl("path", {
      d: ellipsePath(r * 1.008, r * 0.992, -0.8, 0.6, true, -0.4),
      fill: "none", stroke: color, "stroke-width": sw,
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }, g);
    svgEl("path", {
      d: ellipsePath(r * 0.992, r * 1.006, 1.1, -0.9, false, 0.3),
      fill: "none", stroke: color, "stroke-width": r1(sw * 0.85),
      "stroke-linecap": "round", "stroke-linejoin": "round"
    }, g);
    return g;
  }

  /* ---------------------------------------------------------------- 공유 방 값 읽기 (3 · 4장) */
  function readRoom() {
    var raw = shGet("room", null);
    if (!raw || typeof raw !== "object" || Array.isArray(raw) || typeof raw.beat !== "number" || !isFinite(raw.beat)) {
      return { has: false, counted: false, beat: -1, n: DATA.defaultN, h: [0, 0, 0], c: DATA.defaultC, d: DATA.defaultD };
    }
    var cl = clean(raw);
    var beat = clampInt(raw.beat, 0, 8, 0);
    return { has: true, counted: beat >= 6, beat: beat, n: cl.n, h: cl.h, c: cl.c, d: cl.d };
  }

  /* ---------------------------------------------------------------- 확인 식 도우미 */
  function isVisible(el) {
    if (!el || !el.isConnected) { return false; }
    if (el.closest && el.closest(".ph-frag:not(.is-on)")) { return false; }
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hidden) { return false; }
      var cs = window.getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden") { return false; }
      cur = cur.parentNode;
    }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function read(id) {
    var el = document.getElementById(id);
    if (!el) { return "NONE"; }
    if (!isVisible(el)) { return ""; }
    if (el.hasAttribute("data-v")) { return el.getAttribute("data-v"); }
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  function scanBoxes() {
    var els = document.querySelectorAll("[data-box]");
    var boxes = [], clashes = [], outs = [];
    var i, j, el, r, a, b, ox, oy;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (!isVisible(el)) { continue; }
      r = el.getBoundingClientRect();
      if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) {
        outs.push((el.id || el.className || el.tagName) + "(" + Math.round(r.left) + "," + Math.round(r.top) + "," + Math.round(r.right) + "," + Math.round(r.bottom) + ")");
      }
      boxes.push({ el: el, r: r });
    }
    for (i = 0; i < boxes.length; i++) {
      a = boxes[i];
      for (j = i + 1; j < boxes.length; j++) {
        b = boxes[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) { continue; }
        ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (ox > 1 && oy > 1) {
          clashes.push((a.el.id || a.el.className) + "<>" + (b.el.id || b.el.className));
        }
      }
    }
    return { clashes: clashes, outs: outs };
  }

  function clash() {
    var res = scanBoxes();
    return "clash=" + res.clashes.length + ",out=" + res.outs.length;
  }

  function clashDetail() {
    var res = scanBoxes();
    return "clash=" + res.clashes.length + "[" + res.clashes.join("|") + "],out=" + res.outs.length + "[" + res.outs.join("|") + "]";
  }

  function tap(id, n) {
    var el = document.getElementById(id), i, count = (n === undefined ? 1 : n);
    if (!el) { return; }
    for (i = 0; i < count; i++) { el.click(); }
  }

  function show() { window.dispatchEvent(new Event("pptshow")); }
  function hide() { window.dispatchEvent(new Event("ppthide")); }

  /* ---------------------------------------------------------------- D5 공개 객체 및 장 등록 */
  var hooks = {};

  var D5 = {
    FIX: FIX,
    FACTS: FACTS,
    F: copyStats(FACTS),
    DATA: DATA,
    CASE: CASE,
    GLYPH: GLYPH,
    clean: clean,
    calc: calc,
    won: won,
    people: people,
    pct: pct,
    times: times,
    sharePct: sharePct,
    comma: comma,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    readRoom: readRoom,
    ink: ink,
    mark: mark,
    clearMark: clearMark,
    roughCircle: roughCircle,
    read: read,
    clash: clash,
    clashDetail: clashDetail,
    tap: tap,
    show: show,
    hide: hide,
    isPFallback: function () { return typeof D5.F.P !== "number"; },
    useFix: function () {
      D5.F = copyStats(FIX);
      if (hooks.render) { hooks.render(); }
    },
    useReal: function () {
      D5.F = copyStats(FACTS);
      if (hooks.render) { hooks.render(); }
    },
    drop: function (key) {
      if (Object.prototype.hasOwnProperty.call(D5.F, key)) {
        D5.F[key] = null;
      }
      if (hooks.render) { hooks.render(); }
    },
    zero: function () {
      if (hooks.zero) { hooks.zero(); }
    },
    probe: function () {
      return hooks.probe ? hooks.probe() : "";
    },
    feed: function (x, beat) {
      var payload;
      if (typeof x === "string" && Object.prototype.hasOwnProperty.call(CASE, x)) {
        var c = CASE[x];
        payload = { v: 1, n: c[0], h: [c[1], c[2], c[3]], c: c[4], d: c[5], beat: (beat === undefined ? 8 : beat) };
      } else {
        payload = x;
      }
      shSet("room", payload);
      if (hooks.onFeed) { hooks.onFeed(); }
      else if (hooks.render) { hooks.render(); }
    },
    attach: function (api) {
      hooks = api || {};
      var extra = ["rec", "pic", "demo", "sweep", "stage"];
      for (var i = 0; i < extra.length; i++) {
        var k = extra[i];
        if (typeof hooks[k] === "function") {
          D5[k] = hooks[k];
        }
      }
    }
  };

  window.D5 = D5;
}(window, document));
