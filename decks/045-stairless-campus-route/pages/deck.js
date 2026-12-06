/* Deck 045 — Shared Campus Data, Dijkstra Engine, SVG Map & Probe Helpers */
(function (W) {
  var BUILDINGS = [
    { id: "B01", name: "정문", short: "정문", tier: "하단", elev: 12, x: 85, y: 275, dx: -12, dy: 34 },
    { id: "B05", name: "체육관", short: "체육관", tier: "하단", elev: 13, x: 110, y: 95, dx: 0, dy: -24 },
    { id: "B02", name: "학생회관", short: "학생회관", tier: "하단", elev: 14, x: 215, y: 165, dx: 6, dy: -28 },
    { id: "B03", name: "중앙도서관", short: "도서관", tier: "하단", elev: 16, x: 225, y: 295, dx: -14, dy: 34 },
    { id: "B04", name: "경영관", short: "경영관", tier: "하단", elev: 15, x: 185, y: 430, dx: 0, dy: 32 },
    { id: "B06", name: "인문관", short: "인문관", tier: "중단", elev: 24, x: 385, y: 105, dx: 0, dy: -24 },
    { id: "B07", name: "자연과학관", short: "자연관", tier: "중단", elev: 26, x: 415, y: 240, dx: 8, dy: -26 },
    { id: "B08", name: "학생복지관", short: "복지관", tier: "중단", elev: 25, x: 395, y: 385, dx: 0, dy: 32 },
    { id: "B09", name: "정보전산관", short: "전산관", tier: "중단", elev: 27, x: 515, y: 325, dx: 0, dy: 34 },
    { id: "B10", name: "미술조형관", short: "조형관", tier: "중단", elev: 28, x: 505, y: 455, dx: 0, dy: 32 },
    { id: "B12", name: "전자실험관", short: "전자관", tier: "상단", elev: 36, x: 585, y: 160, dx: -18, dy: -26 },
    { id: "B11", name: "공학관", short: "공학관", tier: "상단", elev: 38, x: 665, y: 275, dx: 48, dy: 7 },
    { id: "B13", name: "기숙사", short: "기숙사", tier: "상단", elev: 40, x: 670, y: 425, dx: 0, dy: 32 },
    { id: "B14", name: "산학연구관", short: "산학관", tier: "상단", elev: 42, x: 695, y: 95, dx: -16, dy: -24 }
  ];

  var ELEVATORS = [
    { id: "E1", name: "학생회관", full: "학생회관 승강기", edge: "L10", floors: "1F↔3F" },
    { id: "E2", name: "중앙관통", full: "중앙관통 승강기", edge: "L11", floors: "1F↔4F" },
    { id: "E3", name: "공학동", full: "공학동 승강기", edge: "L22", floors: "B1↔3F" },
    { id: "E4", name: "산학연결", full: "산학연결 승강기", edge: "L30", floors: "1F↔3F" }
  ];

  var EDGES = [
    { id: "L01", a: "B01", b: "B03", name: "중앙 진입로", dist: 160, slope: 2.0, stairs: 0, curb: 0.5, width: 3.20, elev: null, segs: 5 },
    { id: "L02", a: "B01", b: "B02", name: "서측 보도", dist: 180, slope: 2.2, stairs: 0, curb: 0.8, width: 2.80, elev: null, segs: 5 },
    { id: "L03", a: "B01", b: "B04", name: "남측 가로수길", dist: 190, slope: 2.6, stairs: 0, curb: 1.0, width: 2.40, elev: null, segs: 5 },
    { id: "L04", a: "B01", b: "B05", name: "운동장 외곽길", dist: 210, slope: 1.8, stairs: 0, curb: 0.5, width: 3.00, elev: null, segs: 5 },
    { id: "L05", a: "B02", b: "B03", name: "학생광장 통로", dist: 130, slope: 1.6, stairs: 0, curb: 0.4, width: 3.00, elev: null, segs: 4 },
    { id: "L06", a: "B03", b: "B04", name: "도서관 남측로", dist: 150, slope: 1.4, stairs: 0, curb: 0.5, width: 2.60, elev: null, segs: 4 },
    { id: "L07", a: "B02", b: "B05", name: "체육관 진입로", dist: 140, slope: 2.5, stairs: 0, curb: 1.2, width: 2.20, elev: null, segs: 4 },
    { id: "L08", a: "B03", b: "B07", name: "중앙 분수대 돌계단", dist: 140, slope: 16.5, stairs: 19, curb: 0.0, width: 2.40, elev: null, segs: 5 },
    { id: "L09", a: "B02", b: "B07", name: "구관 급경사 보도", dist: 195, slope: 8.8, stairs: 0, curb: 3.2, width: 1.10, elev: null, segs: 5 },
    { id: "L10", a: "B02", b: "B06", name: "학생회관 승강기 통로", dist: 95, slope: 0.0, stairs: 0, curb: 0.2, width: 1.80, elev: "E1", segs: 3 },
    { id: "L11", a: "B03", b: "B08", name: "중앙관통 승강기 데크", dist: 125, slope: 0.0, stairs: 0, curb: 0.3, width: 2.00, elev: "E2", segs: 4 },
    { id: "L12", a: "B04", b: "B08", name: "남측 무장애 경사로", dist: 210, slope: 4.4, stairs: 0, curb: 0.8, width: 2.20, elev: null, segs: 6 },
    { id: "L13", a: "B05", b: "B06", name: "북측 언덕 경사로", dist: 240, slope: 5.8, stairs: 0, curb: 1.2, width: 1.80, elev: null, segs: 6 },
    { id: "L14", a: "B04", b: "B10", name: "남외곽 숲길 경사로", dist: 290, slope: 6.4, stairs: 0, curb: 1.8, width: 1.50, elev: null, segs: 7 },
    { id: "L15", a: "B06", b: "B07", name: "인문·자연 연결로", dist: 140, slope: 2.1, stairs: 0, curb: 0.6, width: 2.50, elev: null, segs: 4 },
    { id: "L16", a: "B07", b: "B08", name: "중단 중앙로", dist: 150, slope: 1.8, stairs: 0, curb: 0.5, width: 2.60, elev: null, segs: 4 },
    { id: "L17", a: "B08", b: "B09", name: "복지·전산 통로", dist: 130, slope: 2.3, stairs: 0, curb: 0.6, width: 2.40, elev: null, segs: 4 },
    { id: "L18", a: "B08", b: "B10", name: "조형관 진입로", dist: 135, slope: 3.1, stairs: 0, curb: 1.0, width: 2.00, elev: null, segs: 4 },
    { id: "L19", a: "B09", b: "B10", name: "남측 횡단로", dist: 125, slope: 2.8, stairs: 0, curb: 0.8, width: 2.20, elev: null, segs: 3 },
    { id: "L20", a: "B07", b: "B09", name: "자연·전산 샛길", dist: 145, slope: 3.4, stairs: 0, curb: 1.8, width: 1.35, elev: null, segs: 4 },
    { id: "L21", a: "B07", b: "B11", name: "공학언덕 직선 계단", dist: 150, slope: 18.0, stairs: 22, curb: 0.0, width: 2.20, elev: null, segs: 5 },
    { id: "L22", a: "B09", b: "B11", name: "공학동 승강기 브리지", dist: 115, slope: 0.0, stairs: 0, curb: 0.2, width: 1.80, elev: "E3", segs: 4 },
    { id: "L23", a: "B06", b: "B12", name: "북측 순환 경사로", dist: 230, slope: 5.6, stairs: 0, curb: 1.0, width: 2.00, elev: null, segs: 6 },
    { id: "L24", a: "B07", b: "B12", name: "과학·전자 사면 경사로", dist: 195, slope: 6.1, stairs: 0, curb: 1.4, width: 1.80, elev: null, segs: 6 },
    { id: "L25", a: "B10", b: "B13", name: "기숙사 완경사 우회로", dist: 220, slope: 5.4, stairs: 0, curb: 1.2, width: 1.90, elev: null, segs: 6 },
    { id: "L26", a: "B09", b: "B13", name: "기숙사 지름길 계단", dist: 165, slope: 15.2, stairs: 18, curb: 0.0, width: 1.80, elev: null, segs: 4 },
    { id: "L27", a: "B12", b: "B11", name: "공학광장 북로", dist: 135, slope: 2.4, stairs: 0, curb: 0.5, width: 2.60, elev: null, segs: 4 },
    { id: "L28", a: "B11", b: "B13", name: "기숙사 평탄로", dist: 145, slope: 2.2, stairs: 0, curb: 0.6, width: 2.50, elev: null, segs: 4 },
    { id: "L29", a: "B11", b: "B14", name: "산학언덕 돌계단", dist: 130, slope: 19.5, stairs: 24, curb: 0.0, width: 2.00, elev: null, segs: 4 },
    { id: "L30", a: "B12", b: "B14", name: "산학연결 승강기 통로", dist: 90, slope: 0.0, stairs: 0, curb: 0.2, width: 1.80, elev: "E4", segs: 3 }
  ];

  var VALIDATIONS = [
    { id: 1, from: "B01", to: "B11", actual: 648, date: "2026.10.18 11:40", note: "점심 직전 E2 승강기 1회 대기 추가로 28초 지연. 계단·회항 없이 완주." },
    { id: 2, from: "B04", to: "B09", actual: 326, date: "2026.10.20 14:15", note: "남측 무장애 경사로(4.4°)와 평탄 구간 연속 주행으로 예측보다 14초 단축." },
    { id: 3, from: "B02", to: "B12", actual: 512, date: "2026.10.21 15:30", note: "북측 순환 경사로(5.6°) 끝단 1회 휴식 포함 27초 추가. 오차 5.6%." },
    { id: 4, from: "B08", to: "B13", actual: 487, date: "2026.10.23 11:55", note: "수업 교대 시간 E3 승강기 만원 통과로 52초 지연. 6장 개선 과제로 도출." },
    { id: 5, from: "B06", to: "B14", actual: 465, date: "2026.10.25 10:20", note: "E4 승강기 즉시 탑승과 상단 데크 원활 주행으로 예측보다 15초 단축." }
  ];

  var BMAP = {};
  BUILDINGS.forEach(function (b) { BMAP[b.id] = b; });
  var EMAP = {};
  EDGES.forEach(function (e) { EMAP[e.id] = e; });
  var ELMAP = {};
  ELEVATORS.forEach(function (v) { ELMAP[v.id] = v; });

  W.D45 = {
    DATA: { buildings: BUILDINGS, elevators: ELEVATORS, edges: EDGES, validations: VALIDATIONS },
    bMap: BMAP,
    eMap: EMAP,
    elMap: ELMAP
  };
})(window);

(function (D) {
  var BUILDINGS = D.DATA.buildings;
  var EDGES = D.DATA.edges;
  var BMAP = D.bMap;

  D.classify = function (edge, opts) {
    var o = opts || {};
    var maxSlope = typeof o.maxSlope === "number" ? o.maxSlope : 7.1;
    var off = o.offElevs || [];
    var reasons = [];
    if (edge.elev && off.indexOf(edge.elev) >= 0) {
      reasons.push("승강기 중단");
    }
    if (edge.stairs >= 1) {
      reasons.push("계단 " + edge.stairs + "개");
    }
    if (edge.slope > maxSlope) {
      reasons.push("경사 " + edge.slope.toFixed(1) + "°");
    }
    if (edge.curb >= 2.5) {
      reasons.push("문턱 " + edge.curb.toFixed(1) + " cm");
    }
    if (edge.width < 1.2) {
      reasons.push("폭 " + edge.width.toFixed(2) + " m");
    }
    if (reasons.length) {
      return { grade: "blocked", cost: Infinity, time: Infinity, reason: reasons.join(" · ") };
    }
    if (edge.slope > 4.8 || edge.curb >= 1.5 || edge.width < 1.5) {
      return { grade: "hard", cost: Math.round(edge.dist * 1.8), time: Math.round(edge.dist * 1.5), reason: "힘듦" };
    }
    var extra = edge.elev ? 45 : 0;
    return { grade: "easy", cost: edge.dist + extra, time: edge.dist + extra, reason: "쉬움" };
  };

  D.stats = function (opts) {
    var s = { easy: 0, hard: 0, blocked: 0, total: 0, easyE: 0, hardE: 0, blockedE: 0 };
    EDGES.forEach(function (e) {
      var g = D.classify(e, opts).grade;
      s[g] += e.segs;
      s[g + "E"] += 1;
      s.total += e.segs;
    });
    return s;
  };

  function runDijkstra(fromId, toId, weightFn) {
    var dist = {}, prevN = {}, prevE = {}, vis = {};
    BUILDINGS.forEach(function (b) { dist[b.id] = Infinity; });
    dist[fromId] = 0;
    for (var step = 0; step < BUILDINGS.length; step++) {
      var u = null, best = Infinity;
      BUILDINGS.forEach(function (b) {
        if (!vis[b.id] && (dist[b.id] < best || (dist[b.id] === best && best < Infinity && b.id < u))) {
          best = dist[b.id];
          u = b.id;
        }
      });
      if (!u || u === toId) { break; }
      vis[u] = true;
      EDGES.forEach(function (e) {
        var v = e.a === u ? e.b : (e.b === u ? e.a : null);
        if (!v || vis[v]) { return; }
        var w = weightFn(e);
        if (!isFinite(w)) { return; }
        var nd = dist[u] + w;
        if (nd < dist[v] || (nd === dist[v] && prevN[v] && u < prevN[v])) {
          dist[v] = nd;
          prevN[v] = u;
          prevE[v] = e;
        }
      });
    }
    if (!isFinite(dist[toId])) { return null; }
    var nodes = [], edges = [], cur = toId;
    while (cur && cur !== fromId) {
      nodes.unshift(cur);
      edges.unshift(prevE[cur]);
      cur = prevN[cur];
    }
    nodes.unshift(fromId);
    return { totalWeight: dist[toId], nodes: nodes, edges: edges };
  }

  D.route = function (fromId, toId, opts) {
    var o = opts || {};
    var off = o.offElevs || [];
    if (fromId === toId) {
      return {
        same: true,
        shortest: { dist: 0, stairs: 0, time: 0, nodes: [fromId], edges: [] },
        accessible: null,
        blockedReason: "",
        nearestReachable: []
      };
    }
    var sp = runDijkstra(fromId, toId, function (e) {
      if (e.elev && off.indexOf(e.elev) >= 0) { return Infinity; }
      return e.dist;
    });
    var shortest = null;
    if (sp) {
      var sd = 0, ss = 0;
      sp.edges.forEach(function (e) { sd += e.dist; ss += e.stairs; });
      shortest = { dist: sd, stairs: ss, time: Math.round(sd / 1.25 + ss * 1.2), nodes: sp.nodes, edges: sp.edges };
    }
    var ap = runDijkstra(fromId, toId, function (e) {
      return D.classify(e, o).cost;
    });
    var accessible = null, blockedReason = "", nearestReachable = [];
    if (ap) {
      var ad = 0, at = 0, hc = 0, elevs = [];
      ap.edges.forEach(function (e) {
        var c = D.classify(e, o);
        ad += e.dist;
        at += c.time;
        if (c.grade === "hard") { hc += 1; }
        if (e.elev) { elevs.push(e.elev); }
      });
      accessible = { dist: ad, cost: ap.totalWeight, time: at, hardCount: hc, elevs: elevs, nodes: ap.nodes, edges: ap.edges };
    } else {
      var adj = [];
      EDGES.forEach(function (e) {
        var nb = e.a === toId ? e.b : (e.b === toId ? e.a : null);
        if (nb) { adj.push({ nb: nb, edge: e }); }
      });
      var offHit = [];
      adj.forEach(function (item) {
        if (item.edge.elev && off.indexOf(item.edge.elev) >= 0) {
          offHit.push(item.edge.elev);
        }
        var chk = runDijkstra(fromId, item.nb, function (e) { return D.classify(e, o).cost; });
        if (chk) { nearestReachable.push(BMAP[item.nb]); }
      });
      blockedReason = offHit.length
        ? (D.elMap[offHit[0]].full + "(" + offHit[0] + ") 중단 — 우회 경사로 없음")
        : "모든 진입 통로에 계단 또는 급경사 존재";
    }
    return { same: false, shortest: shortest, accessible: accessible, blockedReason: blockedReason, nearestReachable: nearestReachable };
  };

  D.fmtTime = function (sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + "분 " + (s < 10 ? "0" + s : s) + "초";
  };

  D.tap = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  };

  D.verifyData = function () {
    var st = D.stats({ maxSlope: 7.1, offElevs: [] });
    return "b=" + BUILDINGS.length + ";e=" + EDGES.length + ";segs=" + st.total +
      ";easy=" + st.easy + ";hard=" + st.hard + ";blocked=" + st.blocked +
      ";v=" + D.DATA.validations.length;
  };
})(window.D45);

(function (D) {
  var NS = "http://www.w3.org/2000/svg";
  var BMAP = D.bMap;
  var BUILDINGS = D.DATA.buildings;
  var EDGES = D.DATA.edges;

  function mk(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  D.svgEl = mk;

  D.pathD = function (nodes, offsetPx) {
    if (!nodes || nodes.length < 2) { return ""; }
    var off = offsetPx || 0;
    var pts = [];
    for (var i = 0; i < nodes.length - 1; i++) {
      var p1 = BMAP[nodes[i]], p2 = BMAP[nodes[i + 1]];
      var dx = p2.x - p1.x, dy = p2.y - p1.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = (-dy / len) * off, ny = (dx / len) * off;
      pts.push({ x1: p1.x + nx, y1: p1.y + ny, x2: p2.x + nx, y2: p2.y + ny });
    }
    var d = "M " + pts[0].x1.toFixed(1) + " " + pts[0].y1.toFixed(1);
    for (var j = 0; j < pts.length; j++) {
      if (j > 0) {
        var mx = (pts[j - 1].x2 + pts[j].x1) / 2;
        var my = (pts[j - 1].y2 + pts[j].y1) / 2;
        d += " L " + mx.toFixed(1) + " " + my.toFixed(1);
      }
      d += " L " + pts[j].x2.toFixed(1) + " " + pts[j].y2.toFixed(1);
    }
    return d;
  };

  D.edgeStairTicks = function (e, parent) {
    var p1 = BMAP[e.a], p2 = BMAP[e.b];
    var dx = p2.x - p1.x, dy = p2.y - p1.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = (-dy / len) * 6, ny = (dx / len) * 6;
    [0.38, 0.5, 0.62].forEach(function (t) {
      var cx = p1.x + dx * t, cy = p1.y + dy * t;
      mk("line", {
        x1: (cx - nx).toFixed(1), y1: (cy - ny).toFixed(1),
        x2: (cx + nx).toFixed(1), y2: (cy + ny).toFixed(1),
        stroke: "#D63626", "stroke-width": 2.4, "stroke-linecap": "round"
      }, parent);
    });
  };

  D.buildContours = function (svg, showLabels) {
    var bg = mk("g", { class: "map-contours" }, svg);
    mk("rect", { x: 0, y: 0, width: 295, height: 520, fill: "#F8FAFC" }, bg);
    mk("rect", { x: 295, y: 0, width: 255, height: 520, fill: "#EFF4F9" }, bg);
    mk("rect", { x: 550, y: 0, width: 210, height: 520, fill: "#E5EEF6" }, bg);
    mk("line", { x1: 295, y1: 0, x2: 295, y2: 520, stroke: "#CBD5E1", "stroke-width": 1.5, "stroke-dasharray": "6 6" }, bg);
    mk("line", { x1: 550, y1: 0, x2: 550, y2: 520, stroke: "#CBD5E1", "stroke-width": 1.5, "stroke-dasharray": "6 6" }, bg);
    if (showLabels) {
      var tiers = [
        { x: 14, t: "하단 평지 · 12~16m" },
        { x: 309, t: "중단 언덕 · 24~28m" },
        { x: 564, t: "상단 구릉 · 36~42m" }
      ];
      tiers.forEach(function (z) {
        var txt = mk("text", { x: z.x, y: 24, class: "map-contour-lbl" }, bg);
        txt.textContent = z.t;
      });
    }
    return bg;
  };

  D.elevMid = function (e) {
    var p1 = BMAP[e.a], p2 = BMAP[e.b];
    var t = e.elev === "E4" ? 0.56 : 0.5;
    return { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
  };

  D.smallTextCount = function () {
    var bad = 0;
    var roots = document.querySelectorAll("header.sign-bar, main.stage");
    roots.forEach(function (root) {
      var all = root.querySelectorAll("*");
      all.forEach(function (el) {
        var tag = el.tagName ? el.tagName.toLowerCase() : "";
        if (tag === "svg" || tag === "path" || tag === "line" || tag === "rect" || tag === "circle" || tag === "g" || tag === "defs" || tag === "polygon") { return; }
        if (el.classList && (el.classList.contains("fiction-note") || el.classList.contains("map-contour-lbl"))) { return; }
        var hasText = false;
        for (var i = 0; i < el.childNodes.length; i++) {
          if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim().length > 0) {
            hasText = true;
            break;
          }
        }
        if (!hasText) { return; }
        var cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { return; }
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) { return; }
        var fs = parseFloat(cs.fontSize);
        if (tag === "text" || tag === "tspan") {
          var svg = el.closest("svg");
          if (svg && svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.height > 0) {
            fs = fs * (svg.getBoundingClientRect().height / svg.viewBox.baseVal.height);
          }
        }
        if (fs < 17.5) { bad += 1; }
      });
    });
    return bad;
  };

  D.svgLabelOverlaps = function () {
    var overlaps = 0;
    var svgs = document.querySelectorAll("svg.deck-map");
    svgs.forEach(function (svg) {
      var sRect = svg.getBoundingClientRect();
      var lbls = svg.querySelectorAll("text.map-lbl");
      var boxes = [];
      lbls.forEach(function (t) {
        var cs = window.getComputedStyle(t);
        if (cs.display === "none" || cs.visibility === "hidden") { return; }
        var r = t.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) { return; }
        if (r.left < sRect.left - 2 || r.right > sRect.right + 2 || r.top < sRect.top - 2 || r.bottom > sRect.bottom + 2) {
          overlaps += 1;
        }
        boxes.push(r);
      });
      for (var i = 0; i < boxes.length; i++) {
        for (var j = i + 1; j < boxes.length; j++) {
          var a = boxes[i], b = boxes[j];
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) {
            overlaps += 1;
          }
        }
      }
    });
    return overlaps;
  };

  D.checkLayout = function () {
    var ov = document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720;
    return "overflow=" + ov + ";small=" + D.smallTextCount() + ";overlap=" + D.svgLabelOverlaps();
  };
})(window.D45);
