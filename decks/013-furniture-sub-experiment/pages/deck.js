/* Deck 013 shared model, Monte Carlo engine, canvas renderer, cross-page store & audit helpers */
(function (window, document) {
  "use strict";

  var NS = "d013.";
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

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var DATA = {
    company: "주식회사 나무결",
    code: "EXP-2027-01",
    date: "2026. 12. 10.",
    defaultSeed: 20261205,
    presets: {
      base:  { id: "base",  label: "기본 범위",  newMin: 1.5, newMax: 5.5, churnMin: 1.5, churnMax: 4.5, priceMin: 60, priceMax: 80, refurbMin: 60, refurbMax: 120 },
      cfo:   { id: "cfo",   label: "해지율 2배", newMin: 1.5, newMax: 5.5, churnMin: 3.0, churnMax: 9.0, priceMin: 60, priceMax: 80, refurbMin: 60, refurbMax: 120 },
      sales: { id: "sales", label: "단가 하락",  newMin: 1.0, newMax: 4.0, churnMin: 2.0, churnMax: 6.0, priceMin: 50, priceMax: 70, refurbMin: 60, refurbMax: 120 }
    },
    defaultGate: { on: true, minContracts: 18, maxChurn: 5.0, minPrice: 65, agreed: false },
    tiers: {
      1: { name: "12인 표준", units: 1, buy: 1250, sub: 70, yr1: 840, yr2: 1680, diff1: -410, diff2: 430 },
      2: { name: "25인 성장기", units: 2, buy: 2500, sub: 140, yr1: 1680, yr2: 3360, diff1: -820, diff2: 860 },
      3: { name: "40인 이전 기업", units: 3, buy: 3750, sub: 210, yr1: 2520, yr2: 5040, diff1: -1230, diff2: 1290 }
    },
    paths: {
      base:   { id: "base",   label: "기본 통과", desc: "월 3.5사 · 해지 3.0% · 70만 원", p: { rNew: 3.5, rChurn: 3.0, rPrice: 70, rRefurb: 90 } },
      strong: { id: "strong", label: "목표 초과", desc: "월 4.5사 · 해지 2.0% · 75만 원", p: { rNew: 4.5, rChurn: 2.0, rPrice: 75, rRefurb: 90 } },
      edge:   { id: "edge",   label: "관문 경계", desc: "월 3.0사 · 해지 5.0% · 65만 원", p: { rNew: 3.0, rChurn: 5.0, rPrice: 65, rRefurb: 120 } }
    }
  };

  function clone(o) {
    var r = {}, k;
    for (k in o) { if (o.hasOwnProperty(k)) { r[k] = o[k]; } }
    return r;
  }

  function defaultAssumptions() {
    var a = clone(DATA.presets.base);
    a.preset = "base";
    a.seed = DATA.defaultSeed;
    return a;
  }

  function defaultGate(onFlag) {
    var g = clone(DATA.defaultGate);
    g.on = (onFlag === undefined) ? true : !!onFlag;
    return g;
  }

  /* Canonical 36-month cash P&L simulation (units: million KRW inside, returned in 100M KRW = 억 원) */
  function simulateOne(p, gate) {
    var CAPEX1 = 300;
    var CAPEX2 = 500;
    var FIXED2 = 18;
    var SERVICING = 0.07;
    var EXTRA_SET = 4.5;
    var SCALE2 = 2.5;
    var PHASE1_CAP = 30;

    var rNew = Number(p.rNew);
    var rChurn = Number(p.rChurn);
    var rPrice = Number(p.rPrice);
    var rRefurb = Number(p.rRefurb);

    var A = 0;
    var cum = -CAPEX1;
    var series = [cum / 100];
    var m, churned, extra, n2, fleet, breakEven = null;

    for (m = 1; m <= 6; m++) {
      churned = A * (rChurn / 100);
      A = Math.min(PHASE1_CAP, A - churned + rNew);
      cum += A * (rPrice / 100 - SERVICING);
      series.push(cum / 100);
    }

    var contracts6m = 6 * rNew;
    var passed = (contracts6m >= gate.minContracts) && (rChurn <= gate.maxChurn) && (rPrice >= gate.minPrice);

    if (gate.on && !passed) {
      for (m = 7; m <= 36; m++) { series.push(cum / 100); }
      return {
        pnl: cum / 100,
        stopped: true,
        passedGate: false,
        active36: 0,
        breakEvenMonth: null,
        series: series
      };
    }

    fleet = 100;
    cum -= CAPEX2;
    n2 = rNew * SCALE2;

    for (m = 7; m <= 36; m++) {
      churned = A * (rChurn / 100);
      A = A - churned + n2;
      extra = (A > fleet) ? (A - fleet) * EXTRA_SET : 0;
      if (A > fleet) { fleet = A; }
      cum += A * (rPrice / 100 - SERVICING) - churned * (rRefurb / 100) - FIXED2 - extra;
      series.push(cum / 100);
      if (breakEven === null && cum >= 0) { breakEven = m; }
    }

    return {
      pnl: cum / 100,
      stopped: false,
      passedGate: passed,
      active36: A,
      breakEvenMonth: breakEven,
      series: series
    };
  }

  /* 1,000-trial deterministic Monte Carlo */
  function runMonteCarlo(a, gate) {
    var N = 1000;
    var BIN_MIN = -10;
    var BIN_COUNT = 30; /* [-10, -9) ... [19, 20] */
    var rnd = mulberry32(Number(a.seed) || DATA.defaultSeed);
    var pnls = new Array(N);
    var stoppedFlags = new Array(N);
    var binIdx = new Array(N);
    var binRank = new Array(N);
    var bins = new Array(BIN_COUNT);
    var i, u1, u2, u3, u4, res, bi;
    var stoppedCount = 0, loss3Count = 0, profitCount = 0;
    var minPnl = Infinity, maxPnl = -Infinity;

    for (i = 0; i < BIN_COUNT; i++) { bins[i] = 0; }

    for (i = 0; i < N; i++) {
      u1 = rnd(); u2 = rnd(); u3 = rnd(); u4 = rnd();
      res = simulateOne({
        rNew: a.newMin + u1 * (a.newMax - a.newMin),
        rChurn: a.churnMin + u2 * (a.churnMax - a.churnMin),
        rPrice: a.priceMin + u3 * (a.priceMax - a.priceMin),
        rRefurb: a.refurbMin + u4 * (a.refurbMax - a.refurbMin)
      }, gate);

      pnls[i] = res.pnl;
      stoppedFlags[i] = res.stopped;
      if (res.stopped) { stoppedCount++; }
      if (res.pnl < -3.0 - 1e-9) { loss3Count++; }
      if (res.pnl >= 0) { profitCount++; }
      if (res.pnl < minPnl) { minPnl = res.pnl; }
      if (res.pnl > maxPnl) { maxPnl = res.pnl; }

      bi = Math.floor(res.pnl - BIN_MIN);
      if (bi < 0) { bi = 0; }
      if (bi >= BIN_COUNT) { bi = BIN_COUNT - 1; }
      binIdx[i] = bi;
      binRank[i] = bins[bi];
      bins[bi]++;
    }

    var sorted = pnls.slice().sort(function (x, y) { return x - y; });
    var medianPnl = (sorted[499] + sorted[500]) / 2;
    var maxBin = 1;
    for (i = 0; i < BIN_COUNT; i++) { if (bins[i] > maxBin) { maxBin = bins[i]; } }

    return {
      n: N,
      pnls: pnls,
      stoppedFlags: stoppedFlags,
      binIdx: binIdx,
      binRank: binRank,
      bins: bins,
      maxBin: maxBin,
      stoppedCount: stoppedCount,
      loss3Count: loss3Count,
      profitCount: profitCount,
      minPnl: minPnl,
      maxPnl: maxPnl,
      medianPnl: medianPnl
    };
  }

  function checkModel() {
    var gOff = defaultGate(false);
    var gOn = defaultGate(true);
    var b = simulateOne({ rNew: 3.5, rChurn: 3.0, rPrice: 70, rRefurb: 90 }, gOff).pnl.toFixed(2);
    var s = simulateOne({ rNew: 4.5, rChurn: 2.0, rPrice: 75, rRefurb: 90 }, gOff).pnl.toFixed(2);
    var e = simulateOne({ rNew: 3.0, rChurn: 5.0, rPrice: 65, rRefurb: 120 }, gOn).pnl.toFixed(2);
    var p = simulateOne({ rNew: 1.5, rChurn: 4.5, rPrice: 60, rRefurb: 120 }, gOff).pnl.toFixed(2);
    var pg = simulateOne({ rNew: 1.5, rChurn: 4.5, rPrice: 60, rRefurb: 120 }, gOn).pnl.toFixed(2);
    var zg = simulateOne({ rNew: 0.0, rChurn: 9.0, rPrice: 60, rRefurb: 120 }, gOn).pnl.toFixed(2);
    return "base=" + b + ";strong=" + s + ";edge=" + e + ";pess=" + p + ";pessG=" + pg + ";zeroG=" + zg;
  }

  /* Pre-rendered bead sprites (no per-bead arc() during loop -> 60fps at 4K) */
  var spriteCache = null;
  function getSprites(dpr) {
    if (spriteCache && spriteCache.dpr === dpr) { return spriteCache; }
    var colors = { good: "#14634A", gate: "#9A5500", bad: "#B3261E" };
    var out = { dpr: dpr, size: 7 };
    var k, c, ctx, sz = Math.ceil(7 * dpr);
    for (k in colors) {
      if (!colors.hasOwnProperty(k)) { continue; }
      c = document.createElement("canvas");
      c.width = sz; c.height = sz;
      ctx = c.getContext("2d");
      ctx.scale(dpr, dpr);
      ctx.fillStyle = colors[k];
      ctx.beginPath();
      ctx.arc(3.5, 3.5, 2.7, 0, Math.PI * 2);
      ctx.fill();
      out[k] = c;
    }
    spriteCache = out;
    return out;
  }

  /* Draw 1,000-bead distribution chart on bounded canvas */
  function drawBeadChart(canvas, opts) {
    var k = window.PH && window.PH.dpr ? window.PH.dpr(2) : 2;
    var w = canvas.clientWidth || Number(canvas.getAttribute("width")) || 720;
    var h = canvas.clientHeight || Number(canvas.getAttribute("height")) || 336;
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) {
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
    }
    var g = canvas.getContext("2d");
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);

    var padL = 26, padR = 28, padT = 34, padB = 34;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var BIN_COUNT = 30;
    var binW = plotW / BIN_COUNT;
    var baseY = padT + plotH;

    var cur = opts.result;
    var ghost = opts.ghost || null;
    var gateOn = !!opts.gateOn;
    var progress = (opts.progress === undefined) ? 1 : opts.progress;
    var mode = opts.mode || "drop"; /* "drop" | "morph" */
    var prev = opts.prev || null;

    /* Background */
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, w, h);

    /* X position of -3억 (bin 7 left edge) and 0억 (bin 10 left edge) */
    var xMinus3 = padL + 7 * binW;
    var xZero = padL + 10 * binW;

    /* Left tail zone shading */
    if (gateOn && cur.loss3Count === 0) {
      g.fillStyle = "#F5F7FA";
      g.fillRect(padL, padT, xMinus3 - padL, plotH);
      /* Subtle diagonal hatch lines (static, tiny count) */
      g.strokeStyle = "#DCE3EC";
      g.lineWidth = 1;
      g.beginPath();
      for (var hx = padL - plotH; hx < xMinus3; hx += 16) {
        var sx1 = Math.max(padL, hx);
        var sy1 = padT + Math.max(0, padL - hx);
        var sx2 = Math.min(xMinus3, hx + plotH);
        var sy2 = padT + Math.min(plotH, xMinus3 - hx);
        if (sx2 > sx1 && sy2 > sy1) {
          g.moveTo(sx1, sy1);
          g.lineTo(sx2, sy2);
        }
      }
      g.stroke();
    } else {
      g.fillStyle = "#FDF4F3";
      g.fillRect(padL, padT, xMinus3 - padL, plotH);
    }

    /* Compute vertical scale (use max across current & ghost so height stays stable) */
    var maxCount = Math.max(cur.maxBin, ghost ? ghost.maxBin : 1, prev ? prev.maxBin : 1, 36);
    var colsPerBin = Math.max(2, Math.floor((binW - 3) / 6));
    var rowsNeeded = Math.ceil(maxCount / colsPerBin);
    var rowStep = Math.min(6, (plotH - 12) / Math.max(1, rowsNeeded));

    /* Ghost outline (uncut distribution on Page 5) */
    if (ghost) {
      g.fillStyle = "rgba(155, 166, 178, 0.22)";
      g.strokeStyle = "#8B98A7";
      g.lineWidth = 1.5;
      g.beginPath();
      for (var bi = 0; bi < BIN_COUNT; bi++) {
        var ghRows = Math.ceil(ghost.bins[bi] / colsPerBin);
        var ghH = ghRows * rowStep;
        var gx = padL + bi * binW;
        if (bi === 0) { g.moveTo(gx, baseY); }
        g.lineTo(gx, baseY - ghH);
        g.lineTo(gx + binW, baseY - ghH);
      }
      g.lineTo(padL + plotW, baseY);
      g.closePath();
      g.fill();
      g.stroke();
    }

    /* Horizontal baseline */
    g.strokeStyle = "#16202A";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(padL, baseY);
    g.lineTo(padL + plotW, baseY);
    g.stroke();

    /* Draw 1,000 beads via sprite blitting */
    var sp = getSprites(k);
    var i, b, r, col, row, tx, ty, sx, sy, px, py, tt, img, pnl;
    for (i = 0; i < cur.n; i++) {
      b = cur.binIdx[i];
      r = cur.binRank[i];
      col = r % colsPerBin;
      row = Math.floor(r / colsPerBin);
      tx = padL + b * binW + 2 + col * ((binW - 4) / colsPerBin);
      ty = baseY - 5 - row * rowStep;

      if (progress >= 1) {
        px = tx; py = ty;
      } else if (mode === "morph" && prev) {
        var pb = prev.binIdx[i], pr = prev.binRank[i];
        sx = padL + pb * binW + 2 + (pr % colsPerBin) * ((binW - 4) / colsPerBin);
        sy = baseY - 5 - Math.floor(pr / colsPerBin) * rowStep;
        tt = 1 - Math.pow(1 - progress, 3);
        px = sx + (tx - sx) * tt;
        py = sy + (ty - sy) * tt;
      } else {
        /* Drop in 5 staggered waves */
        var wave = (i % 5) * 0.08;
        var localT = Math.max(0, Math.min(1, (progress - wave) / (1 - wave)));
        tt = 1 - Math.pow(1 - localT, 3);
        px = tx;
        py = (padT - 12) + (ty - (padT - 12)) * tt;
      }

      pnl = cur.pnls[i];
      img = (pnl >= 0) ? sp.good : (pnl < -3.0 - 1e-9 ? sp.bad : sp.gate);
      g.drawImage(img, Math.round(px - 2), Math.round(py - 2), 7, 7);
    }

    /* Vertical reference line: 0억 */
    g.save();
    g.strokeStyle = "#16202A";
    g.lineWidth = 1.5;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(xZero, padT - 4);
    g.lineTo(xZero, baseY);
    g.stroke();
    g.restore();

    /* Vertical reference line: -3억 */
    g.strokeStyle = "#B3261E";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xMinus3, padT - 4);
    g.lineTo(xMinus3, baseY);
    g.stroke();

    /* Reference labels (15px crisp) */
    g.font = "700 15px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
    g.textBaseline = "bottom";
    g.fillStyle = "#B3261E";
    g.textAlign = "right";
    g.fillText("1단계 한도 -3억", xMinus3 - 6, padT - 6);
    g.fillStyle = "#16202A";
    g.textAlign = "left";
    g.fillText("손익분기 0억", xZero + 6, padT - 6);

    if (gateOn && cur.loss3Count === 0) {
      g.font = "700 15px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
      g.fillStyle = "#4A5664";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("왼쪽 꼬리 차단됨 (0건)", padL + (xMinus3 - padL) / 2, padT + plotH * 0.45);
    }

    /* X-axis ticks (15px) */
    var ticks = [-10, -5, -3, 0, 5, 10, 15, 20];
    g.font = "500 15px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "top";
    for (i = 0; i < ticks.length; i++) {
      var val = ticks[i];
      var txPos = padL + (val + 10) * binW;
      g.strokeStyle = (val === -3) ? "#B3261E" : "#8B98A7";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(txPos, baseY);
      g.lineTo(txPos, baseY + 5);
      g.stroke();
      g.fillStyle = (val === -3) ? "#B3261E" : "#4A5664";
      g.fillText((val > 0 ? "+" : "") + val + "억", txPos, baseY + 8);
    }
  }

  function fmtEok(v) {
    var sign = v > 0 ? "+" : (v < 0 ? "-" : "");
    return sign + Math.abs(v).toFixed(1) + "억";
  }

  /* Layout, overflow & >=18px font audit helper for probes.json */
  function auditLayout() {
    var issues = [];
    if (document.documentElement.scrollWidth > 1280) {
      issues.push("scrollW=" + document.documentElement.scrollWidth);
    }
    if (document.documentElement.scrollHeight > 720) {
      issues.push("scrollH=" + document.documentElement.scrollHeight);
    }

    var exemptSel = ".run-head, .run-foot, .axis-tick, .seed-meta, .ph-dock, .ph-hint, .ph-editbar, .ph-picker, .ph-tip, .ph-noedit";
    var all = document.body.getElementsByTagName("*");
    var smallCount = 0;
    var i, el, node, hasDirectText, cs, fs, r;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|SVG|PATH|LINE|RECT|CIRCLE|G|TEXT|TSPAN|CANVAS)$/i.test(el.tagName)) { continue; }
      if (el.closest && el.closest(exemptSel)) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      hasDirectText = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasDirectText = true; break; }
      }
      if (el.tagName === "INPUT") { hasDirectText = true; }
      if (!hasDirectText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.5) { smallCount++; }
    }
    if (smallCount > 0) { issues.push("smallText=" + smallCount); }

    /* Check main panels stay within 1280x720 and do not overlap footer */
    var foot = document.querySelector(".run-foot");
    var footTop = foot ? foot.getBoundingClientRect().top : 720;
    var boxes = document.querySelectorAll(".card, .card-tint, .card-accent, .agenda-card, .decision-banner, .verdict-bar, .req-strip, .safety-box, .p6-kpi, .kpi-box, canvas, table");
    var oob = 0;
    var footHit = 0;
    for (i = 0; i < boxes.length; i++) {
      r = boxes[i].getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) { oob++; }
      if (boxes[i].closest && boxes[i].closest(".stage") && r.bottom > footTop + 0.5) { footHit++; }
    }
    if (oob > 0) { issues.push("oob=" + oob); }
    if (footHit > 0) { issues.push("footOverlap=" + footHit); }

    return issues.length ? issues.join(",") : "ok";
  }

  window.D13 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    mulberry32: mulberry32,
    clone: clone,
    defaultAssumptions: defaultAssumptions,
    defaultGate: defaultGate,
    simulateOne: simulateOne,
    runMonteCarlo: runMonteCarlo,
    checkModel: checkModel,
    drawBeadChart: drawBeadChart,
    fmtEok: fmtEok,
    auditLayout: auditLayout
  };
}(window, document));
