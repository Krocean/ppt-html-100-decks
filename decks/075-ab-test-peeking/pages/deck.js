/* Deck 075 shared data, statistics, simulation, storage, and layout helpers (ES5) */
(function (w) {
  var NS = "d075.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = w.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }
  function shSet(k, v) {
    mem[k] = v;
    try { w.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }
  function shDel(k) {
    delete mem[k];
    try { w.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* Two-sided normal p-value via Abramowitz-Stegun 7.1.26 erfc approximation */
  function erfc(x) {
    var z = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * z);
    var poly = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    var r = poly * Math.exp(-z * z);
    return x >= 0 ? r : 2 - r;
  }

  function zTest(xA, nA, xB, nB) {
    var pA = xA / nA;
    var pB = xB / nB;
    var diff = pB - pA;
    var pPool = (xA + xB) / (nA + nB);
    var se0 = Math.sqrt(Math.max(0, pPool * (1 - pPool) * (1 / nA + 1 / nB)));
    var z = se0 > 0 ? diff / se0 : 0;
    var pVal = erfc(Math.abs(z) / Math.SQRT2);
    var se = Math.sqrt(Math.max(0, pA * (1 - pA) / nA + pB * (1 - pB) / nB));
    var ciLow = diff - 1.96 * se;
    var ciHigh = diff + 1.96 * se;
    var sig = Math.abs(z) >= 1.96;
    var winner = z >= 1.96 ? "B" : (z <= -1.96 ? "A" : "");
    return {
      xA: xA, nA: nA, xB: xB, nB: nB,
      pA: pA, pB: pB, diff: diff,
      se0: se0, se: se, z: z, pVal: pVal,
      ciLow: ciLow, ciHigh: ciHigh,
      sig: sig, winner: winner
    };
  }

  var Z_ALPHA = { "0.1": 1.644854, "0.05": 1.959964, "0.01": 2.575829 };
  var Z_POWER = { "0.8": 0.841621, "0.9": 1.281552, "0.95": 1.644854 };

  function calcSampleSize(p1, mde, alpha, power) {
    var zA = Z_ALPHA[String(alpha)] || 1.959964;
    var zB = Z_POWER[String(power)] || 0.841621;
    var p2 = p1 + mde;
    var pBar = (p1 + p2) / 2;
    var term1 = zA * Math.sqrt(2 * pBar * (1 - pBar));
    var term2 = zB * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
    var num = (term1 + term2) * (term1 + term2);
    return Math.ceil(num / (mde * mde));
  }

  function fmtSigned(v, digits) {
    var d = digits === undefined ? 1 : digits;
    var p = Math.pow(10, d);
    var r = Math.round(v * p) / p;
    if (Math.abs(r) < 1e-9) { r = 0; }
    return (r >= 0 ? "+" : "") + r.toFixed(d);
  }
  function fmtDiff(diff) { return fmtSigned(diff * 100, 1) + "%p"; }
  function fmtPct(p) { return (p * 100).toFixed(1) + "%"; }
  function fmtZ(z) { return fmtSigned(z, 2); }
  function fmtP(p) { return p < 0.001 ? "<0.001" : p.toFixed(3); }
  function fmtInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  function drawBinomial(rng, n, p) {
    if (n < 200) {
      var c = 0, i;
      for (i = 0; i < n; i++) { if (rng() < p) { c++; } }
      return c;
    }
    var u1 = Math.max(1e-12, rng());
    var u2 = rng();
    var z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    var mean = n * p;
    var sd = Math.sqrt(n * p * (1 - p));
    var val = Math.round(mean + sd * z);
    if (val < 0) { val = 0; }
    if (val > n) { val = n; }
    return val;
  }

  function analyzeTrial(id, arrA, arrB, nPerDay) {
    var days = [];
    var cumA = 0, cumB = 0, i, nCum, st;
    var peekWinner = "", peekDay = 0;
    for (i = 0; i < arrA.length; i++) {
      cumA += arrA[i];
      cumB += arrB[i];
      nCum = (i + 1) * nPerDay;
      st = zTest(cumA, nCum, cumB, nCum);
      st.day = i + 1;
      days.push(st);
      if (!peekWinner && st.sig) {
        peekWinner = st.winner;
        peekDay = i + 1;
      }
    }
    var last = days[days.length - 1];
    return {
      id: id,
      nPerDay: nPerDay,
      days: days,
      last: last,
      fixedWinner: last.winner,
      peekWinner: peekWinner,
      peekDay: peekDay
    };
  }

  w.D75 = {
    shGet: shGet, shSet: shSet, shDel: shDel,
    mulberry32: mulberry32, zTest: zTest, calcSampleSize: calcSampleSize,
    fmtSigned: fmtSigned, fmtDiff: fmtDiff, fmtPct: fmtPct, fmtZ: fmtZ, fmtP: fmtP, fmtInt: fmtInt,
    drawBinomial: drawBinomial, analyzeTrial: analyzeTrial
  };
})(window);

(function (w) {
  var D = w.D75;

  /* EXP-2026-114 real experiment 14-day daily conversions (300/arm/day) */
  D.EXP_DAYS = [
    { d: 1, w: "월", a: 47, b: 59 }, { d: 2, w: "화", a: 48, b: 60 },
    { d: 3, w: "수", a: 49, b: 61 }, { d: 4, w: "목", a: 53, b: 56 },
    { d: 5, w: "금", a: 55, b: 51 }, { d: 6, w: "토", a: 57, b: 52 },
    { d: 7, w: "일", a: 54, b: 51 }, { d: 8, w: "월", a: 51, b: 50 },
    { d: 9, w: "화", a: 50, b: 49 }, { d: 10, w: "수", a: 51, b: 48 },
    { d: 11, w: "목", a: 52, b: 50 }, { d: 12, w: "금", a: 49, b: 50 },
    { d: 13, w: "토", a: 50, b: 49 }, { d: 14, w: "일", a: 48, b: 49 }
  ];

  D.getExpSeries = function (mult) {
    var m = mult || 1;
    var out = [], cumA = 0, cumB = 0, i, row, nCum, st;
    for (i = 0; i < D.EXP_DAYS.length; i++) {
      row = D.EXP_DAYS[i];
      cumA += row.a;
      cumB += row.b;
      nCum = (i + 1) * 300;
      st = D.zTest(cumA * m, nCum * m, cumB * m, nCum * m);
      st.day = row.d;
      st.w = row.w;
      st.rawA = cumA;
      st.rawB = cumB;
      out.push(st);
    }
    return out;
  };

  /* Slide 6 segment breakdown (all sums match A=714/4200, B=735/4200) */
  D.SEGMENTS = {
    user: {
      id: "user",
      title: "01 · 신규 회원과 기존 회원을 나눠 보면",
      groups: [
        { name: "신규 회원", sub: "안마다 1,200명", n: 1200, a: 156, b: 186 },
        { name: "기존 회원", sub: "안마다 3,000명", n: 3000, a: 558, b: 549 }
      ],
      read: "신규 회원은 B안이 +2.5%p 앞서고, 기존 회원은 -0.3%p로 거의 같아요. 처음 보는 단추 문구에 신규가 더 반응했을 가능성이 보여요.",
      warn: "전체를 쪼개면 표본이 1/3.5로 줄어 신뢰구간(-0.3 ~ +5.3%p)이 다시 0을 걸쳐요. 지금 바로 적용하지 말고 신규 대상 2주 후속 실험으로 확인해요."
    },
    weekday: {
      id: "weekday",
      title: "02 · 평일과 주말로 나눠 보면",
      groups: [
        { name: "평일 (10일)", sub: "안마다 3,000명", n: 3000, a: 505, b: 534 },
        { name: "주말 (4일)", sub: "안마다 1,200명", n: 1200, a: 209, b: 201 }
      ],
      read: "평일에는 B안이 +1.0%p 높았지만 주말 나흘에는 오히려 -0.7%p로 뒤집혔어요. 요일마다 장바구니를 여는 목적이 달라요.",
      warn: "월·화·수 사흘만 보고 실험을 끝냈다면 주말 패턴을 한 번도 보지 못한 셈이에요. 그래서 실험 기간은 최소 7일 단위로 맞춰요."
    },
    novelty: {
      id: "novelty",
      title: "03 · 새것 효과 (1주차 vs 2주차)",
      groups: [
        { name: "1주차 (1~7일)", sub: "안마다 2,100명", n: 2100, a: 363, b: 390 },
        { name: "2주차 (8~14일)", sub: "안마다 2,100명", n: 2100, a: 351, b: 345 }
      ],
      read: "첫 일주일은 B안이 +1.3%p 앞섰지만, 둘째 주에는 -0.3%p로 완전히 사라졌어요. 바뀐 문구에 잠깐 눈길이 갔던 효과일 수 있어요.",
      warn: "새것 효과는 보통 첫 며칠에 가장 크게 떠요. 사흘째에 멈추면 잠깐 반짝한 호기심을 영구 개선으로 착각하게 돼요."
    }
  };

  /* Slide 2 pinned first trial (seed=0, nPerDay=300) */
  D.INIT_SINGLE = {
    a: [48, 50, 49, 48, 51, 47, 49, 50, 48, 51, 50, 49, 50, 49],
    b: [55, 56, 57, 54, 55, 56, 53, 54, 55, 52, 54, 54, 53, 53]
  };

  /* Slide 3 & 4 pinned 20 trials (seed=0, nPerDay=300): fixed=1 (#04), peek=5 (#02,#04,#09,#14,#18) */
  D.INIT_TWENTY = [
    [[50,51,52,50,49,51,50,52,50,51,52,51,51,50], [53,53,54,53,52,53,52,53,52,53,51,50,50,49]],
    [[48,48,48,53,55,56,54,51,50,51,52,49,50,49], [59,60,61,56,51,52,51,50,49,48,50,50,49,49]],
    [[55,54,53,52,50,50,49,50,49,50,50,49,50,50], [49,50,50,51,52,53,53,52,53,52,52,52,51,51]],
    [[50,49,51,50,48,49,50,48,49,50,47,49,48,48], [54,54,55,55,54,55,55,54,55,55,58,54,53,53]],
    [[53,54,52,53,52,53,51,52,52,53,51,52,51,52], [50,51,50,50,50,50,50,50,50,51,50,50,50,51]],
    [[54,48,53,49,52,49,53,48,52,50,53,49,52,50], [49,54,50,53,49,53,50,52,49,52,50,52,50,51]],
    [[49,49,50,48,49,50,50,53,54,53,52,52,52,51], [54,53,54,53,53,54,53,50,51,50,50,50,50,49]],
    [[56,56,55,50,51,50,51,50,51,50,51,50,51,50], [50,50,50,51,50,51,50,51,50,51,51,50,51,50]],
    [[56,57,58,59,49,48,50,51,50,49,50,51,50,50], [49,48,49,45,53,54,52,52,51,51,50,51,50,50]],
    [[51,51,50,51,50,50,49,49,48,49,48,49,48,48], [50,51,51,51,52,52,52,53,53,53,53,53,53,50]],
    [[52,51,53,51,52,50,51,52,51,51,50,52,51,51], [50,51,51,50,51,51,51,50,51,50,51,51,50,51]],
    [[48,47,51,52,53,53,53,52,53,52,52,51,52,51], [55,54,52,51,50,50,50,50,50,49,49,50,49,49]],
    [[53,53,54,54,53,54,53,53,53,53,52,52,50,50], [50,50,50,50,50,51,50,50,50,50,50,51,51,51]],
    [[49,49,48,49,48,46,54,55,54,53,52,52,51,51], [53,55,55,55,56,61,50,50,49,50,50,50,50,50]],
    [[50,52,53,52,50,49,50,51,50,49,51,50,51,50], [52,51,50,50,51,52,53,52,51,51,50,51,50,50]],
    [[49,50,49,49,50,49,49,50,49,49,50,49,49,49], [52,52,52,52,53,52,52,53,52,52,52,52,52,51]],
    [[54,54,53,54,53,54,53,53,49,49,49,49,50,50], [50,50,50,50,51,50,50,51,52,52,52,52,52,52]],
    [[58,62,49,48,50,49,50,51,51,50,50,51,50,50], [47,45,53,54,53,52,52,51,51,51,51,51,51,51]],
    [[49,50,49,50,49,49,50,49,49,51,51,50,51,50], [52,52,52,52,52,52,53,52,52,51,51,50,50,50]],
    [[52,53,52,52,53,52,52,51,52,52,51,52,51,51], [50,51,50,51,50,51,50,50,50,51,50,50,50,51]]
  ];

  D.getSingle = function (seed, nPerDay) {
    var n = nPerDay || 300;
    if (seed === 0 && n === 300) {
      return D.analyzeTrial(1, D.INIT_SINGLE.a, D.INIT_SINGLE.b, 300);
    }
    var rng = D.mulberry32((seed || 20261205) + n * 17);
    var a = [], b = [], i;
    for (i = 0; i < 14; i++) {
      a.push(D.drawBinomial(rng, n, 0.17));
      b.push(D.drawBinomial(rng, n, 0.17));
    }
    return D.analyzeTrial(1, a, b, n);
  };

  D.getTwenty = function (seed, nPerDay) {
    var n = nPerDay || 300;
    var list = [], i, d, a, b, rng;
    if (seed === 0 && n === 300) {
      for (i = 0; i < 20; i++) {
        list.push(D.analyzeTrial(i + 1, D.INIT_TWENTY[i][0], D.INIT_TWENTY[i][1], 300));
      }
      return list;
    }
    rng = D.mulberry32((seed || 20261205) * 31 + n * 1009);
    for (i = 0; i < 20; i++) {
      a = []; b = [];
      for (d = 0; d < 14; d++) {
        a.push(D.drawBinomial(rng, n, 0.17));
        b.push(D.drawBinomial(rng, n, 0.17));
      }
      list.push(D.analyzeTrial(i + 1, a, b, n));
    }
    return list;
  };

  /* Shared 5x4 canvas renderer for Slides 3 & 4 */
  D.drawGrid20 = function (canvas, trials, opts) {
    var ctx = canvas.getContext("2d");
    var wCss = canvas.clientWidth || 1216;
    var hCss = canvas.clientHeight || 450;
    var k = w.PH && w.PH.dpr ? w.PH.dpr(2) : Math.min(w.devicePixelRatio || 1, 2);
    var pw = Math.round(wCss * k), ph = Math.round(hCss * k);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw; canvas.height = ph;
    }
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, wCss, hCss);

    var cols = 5, rows = 4, gapX = 11, gapY = 10;
    var cw = Math.floor((wCss - gapX * (cols - 1)) / cols);
    var ch = Math.floor((hCss - gapY * (rows - 1)) / rows);
    var mode = opts.mode || "fixed";
    var prog = opts.progress === undefined ? 1 : opts.progress;
    var sel = opts.sel === undefined ? -1 : opts.sel;
    var maxAbs = trials[0].nPerDay === 100 ? 0.14 : (trials[0].nPerDay === 1000 ? 0.05 : 0.08);
    var maxDay = Math.max(1, Math.min(14, 1 + prog * 13));
    var i, c, r, x0, y0, tr, isWin, stopD, px0, px1, py0, py1, yMid, yScale, d, st, xp, yp;

    for (i = 0; i < 20; i++) {
      c = i % cols;
      r = Math.floor(i / cols);
      x0 = c * (cw + gapX);
      y0 = r * (ch + gapY);
      tr = trials[i];
      isWin = mode === "peek" ? !!tr.peekWinner : !!tr.fixedWinner;
      stopD = mode === "peek" && tr.peekWinner ? tr.peekDay : 14;
      var showWin = isWin && (mode === "peek" ? maxDay >= stopD : prog >= 0.98);

      ctx.fillStyle = showWin ? "#FFE4E8" : "#FFFFFF";
      ctx.fillRect(x0, y0, cw, ch);

      px0 = x0 + 10; px1 = x0 + cw - 10;
      py0 = y0 + 26; py1 = y0 + ch - 10;
      yMid = (py0 + py1) / 2;
      yScale = (py1 - py0) / (2 * maxAbs);

      /* 0%p baseline */
      ctx.strokeStyle = "#D4D4D8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px0, yMid);
      ctx.lineTo(px1, yMid);
      ctx.stroke();

      /* Significance funnel +-1.96*SE */
      ctx.save();
      ctx.strokeStyle = "#52525B";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (d = 0; d < 14; d++) {
        var crit = 1.96 * tr.days[d].se0;
        xp = px0 + (px1 - px0) * (d / 13);
        yp = Math.max(py0, yMid - crit * yScale);
        if (d === 0) { ctx.moveTo(xp, yp); } else { ctx.lineTo(xp, yp); }
      }
      ctx.stroke();
      ctx.beginPath();
      for (d = 0; d < 14; d++) {
        var crit2 = 1.96 * tr.days[d].se0;
        xp = px0 + (px1 - px0) * (d / 13);
        yp = Math.min(py1, yMid + crit2 * yScale);
        if (d === 0) { ctx.moveTo(xp, yp); } else { ctx.lineTo(xp, yp); }
      }
      ctx.stroke();
      ctx.restore();

      /* Trajectory curve */
      var activeEnd = mode === "peek" && isWin ? Math.min(stopD, maxDay) : maxDay;
      ctx.strokeStyle = showWin ? "#D90429" : "#000000";
      ctx.lineWidth = showWin ? 2.5 : 2;
      ctx.beginPath();
      for (d = 0; d < 14; d++) {
        if (d + 1 > activeEnd) {
          if (d > 0 && activeEnd > d) {
            var frac = activeEnd - d;
            var diffInterp = tr.days[d - 1].diff + (tr.days[d].diff - tr.days[d - 1].diff) * frac;
            xp = px0 + (px1 - px0) * ((activeEnd - 1) / 13);
            yp = Math.max(py0, Math.min(py1, yMid - diffInterp * yScale));
            ctx.lineTo(xp, yp);
          }
          break;
        }
        st = tr.days[d];
        xp = px0 + (px1 - px0) * (d / 13);
        yp = Math.max(py0, Math.min(py1, yMid - st.diff * yScale));
        if (d === 0) { ctx.moveTo(xp, yp); } else { ctx.lineTo(xp, yp); }
      }
      ctx.stroke();

      /* In peek mode, draw post-stop dotted continuation + vertical stop line */
      if (mode === "peek" && isWin && maxDay >= stopD && stopD < 14) {
        var sx = px0 + (px1 - px0) * ((stopD - 1) / 13);
        var sy = Math.max(py0, Math.min(py1, yMid - tr.days[stopD - 1].diff * yScale));
        ctx.save();
        ctx.strokeStyle = "#A1A1AA";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (d = stopD; d < 14; d++) {
          xp = px0 + (px1 - px0) * (d / 13);
          yp = Math.max(py0, Math.min(py1, yMid - tr.days[d].diff * yScale));
          ctx.lineTo(xp, yp);
        }
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = "#D90429";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, py0);
        ctx.lineTo(sx, py1);
        ctx.stroke();

        ctx.fillStyle = "#D90429";
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Cell number */
      ctx.fillStyle = "#000000";
      ctx.font = "900 13px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText("#" + (tr.id < 10 ? "0" + tr.id : tr.id), x0 + 8, y0 + 6);

      /* Winner stamp */
      if (showWin) {
        var label = mode === "peek" ? ("승자·" + stopD + "일") : "승자";
        var bw = mode === "peek" ? 72 : 44;
        var bx = x0 + cw - bw - 6;
        ctx.fillStyle = "#D90429";
        ctx.fillRect(bx, y0 + 5, bw, 19);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "900 12px 'Noto Sans KR', 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(label, bx + bw / 2, y0 + 8);
        ctx.textAlign = "left";
      }

      /* Cell border */
      ctx.strokeStyle = sel === i ? "#0044CC" : (showWin ? "#D90429" : "#000000");
      ctx.lineWidth = sel === i ? 4 : (showWin ? 3 : 2);
      ctx.strokeRect(x0 + 1, y0 + 1, cw - 2, ch - 2);
    }
    return { cw: cw, ch: ch, gapX: gapX, gapY: gapY, cols: cols, rows: rows };
  };

  D.hitGrid20 = function (canvas, clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var cols = 5, rows = 4, gapX = 11, gapY = 10;
    var cw = Math.floor((rect.width - gapX * (cols - 1)) / cols);
    var ch = Math.floor((rect.height - gapY * (rows - 1)) / rows);
    var col = Math.floor(x / (cw + gapX));
    var row = Math.floor(y / (ch + gapY));
    if (col < 0 || col >= cols || row < 0 || row >= rows) { return -1; }
    var inX = x - col * (cw + gapX);
    var inY = y - row * (ch + gapY);
    if (inX > cw || inY > ch) { return -1; }
    return row * cols + col;
  };

  /* Layout + font-size + error probe helper */
  D.checkLayout = function () {
    var ovX = document.documentElement.scrollWidth > 1280;
    var ovY = document.documentElement.scrollHeight > 720;
    var small = 0;
    var all = document.body.querySelectorAll("*");
    var i, el, j, hasText, cls, r, fs;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.closest("svg, canvas, script, style, .ph-dock, .ph-pick, .ph-pen, .ph-edit, [data-noshape]")) { continue; }
      if (el.id && (el.id.indexOf("ph-") === 0 || el.id.indexOf("ih") === 0)) { continue; }
      cls = typeof el.className === "string" ? el.className : "";
      if (cls.indexOf("chart-tick") >= 0 || cls.indexOf("ph-") >= 0) { continue; }
      if (el.offsetParent === null) { continue; }
      r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) {
          hasText = true; break;
        }
      }
      if (!hasText) { continue; }
      fs = parseFloat(w.getComputedStyle(el).fontSize);
      if (fs < 17.9) { small++; }
    }
    var err = w.__ihErr ? w.__ihErr.length : 0;
    return "ovX=" + ovX + ";ovY=" + ovY + ";small=" + small + ";err=" + err;
  };
})(window);
