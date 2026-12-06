/* Deck 041 shared data, persistence, math, SVG helpers, and probe helpers */
(function (window, document) {
  "use strict";

  var NS = "d041.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) {
        return JSON.parse(v);
      }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      window.localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try {
      window.localStorage.removeItem(NS + k);
    } catch (e) { }
  }

  function round2(x) {
    return Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
  }

  function round1(x) {
    return Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 10) / 10;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function fmtSigned(v, digits) {
    var r = digits === 2 ? round2(v) : round1(v);
    var s = Math.abs(r).toFixed(digits);
    if (r > 0) { return "+" + s; }
    if (r < 0) { return "\u2212" + s; }
    return s;
  }

  function fmtAsciiSigned(v, digits) {
    var r = digits === 2 ? round2(v) : round1(v);
    var s = Math.abs(r).toFixed(digits);
    if (r > 0) { return "+" + s; }
    if (r < 0) { return "-" + s; }
    return s;
  }

  var DATA = {
    bins: [
      { idx: 0, label: "30분 이하", short: "30분", range: "30분 이하", n: 58, pct: 27.4, gpaSd: 0.41, leaveN: 11, leavePct: 19.0, clubN: 39, clubPct: 67.2, dist: [18, 24, 11, 5] },
      { idx: 1, label: "60분", short: "60분", range: "31~60분", n: 64, pct: 30.2, gpaSd: 0.43, leaveN: 22, leavePct: 34.4, clubN: 34, clubPct: 53.1, dist: [19, 27, 13, 5] },
      { idx: 2, label: "90분", short: "90분", range: "61~90분", n: 52, pct: 24.5, gpaSd: 0.44, leaveN: 32, leavePct: 61.5, clubN: 17, clubPct: 32.7, dist: [14, 22, 11, 5] },
      { idx: 3, label: "120분 이상", short: "120분", range: "91분 이상", n: 38, pct: 17.9, gpaSd: 0.46, leaveN: 31, leavePct: 81.6, clubN: 7, clubPct: 18.4, dist: [10, 16, 8, 4] }
    ],
    totalN: 212,
    rawN: 229,
    validPct: 92.6,
    overallGpa: 3.70,
    overallGpaSd: 0.44,
    questions: {
      gpa: {
        id: "gpa",
        title: "직전 학기 평균 학점 (4.5 만점)",
        shortTitle: "평균 학점",
        unit: "점",
        min: 2.0,
        max: 4.5,
        dragStep: 0.05,
        btnStep: 0.10,
        digits: 2,
        ticks: [2.0, 2.5, 3.0, 3.5, 4.0, 4.5],
        init: [3.50, 3.50, 3.50, 3.50],
        actual: [3.74, 3.71, 3.68, 3.65],
        hitLimit: 0.15,
        presets: [
          { id: "steep", label: "가파른 내리막", vals: [3.90, 3.55, 3.20, 2.85] },
          { id: "mild", label: "완만한 내리막", vals: [3.80, 3.65, 3.45, 3.20] },
          { id: "flat", label: "거의 차이 없음", vals: [3.75, 3.70, 3.70, 3.65] }
        ]
      },
      peers: {
        id: "peers",
        title: "이름을 아는 같은 과 동기 수 (명)",
        shortTitle: "이름 아는 동기",
        unit: "명",
        min: 0,
        max: 24,
        dragStep: 1,
        btnStep: 1,
        digits: 1,
        predDigits: 0,
        ticks: [0, 6, 12, 18, 24],
        init: [12, 12, 12, 12],
        actual: [18.4, 13.8, 9.2, 5.6],
        hitLimit: 2.0,
        presets: [
          { id: "p_mild", label: "조금 줄어듦", vals: [16, 15, 14, 12] },
          { id: "p_steep", label: "크게 줄어듦", vals: [18, 14, 10, 6] }
        ]
      }
    },
    vars: [
      {
        id: "gpa",
        name: "평균 학점",
        fullName: "직전 학기 평균 학점 (4.5 만점)",
        unit: "점",
        digits: 2,
        vals: [3.74, 3.71, 3.68, 3.65],
        avg: 3.70,
        diff: -0.09,
        pct: -2.4,
        r: -0.08,
        yMin: 2.0,
        yMax: 4.5,
        ticks: [2.0, 2.5, 3.0, 3.5, 4.0, 4.5],
        tier: "flat",
        tierLabel: "변화 미미",
        note: "편도 30분(3.74점)과 120분(3.65점)의 차이는 0.09점에 그쳤습니다. 통학이 길어도 성적 자체는 거의 유지됐습니다."
      },
      {
        id: "study",
        name: "자율 공부 시간",
        fullName: "하루 자율 공부 시간 (시간/일)",
        unit: "시간",
        digits: 1,
        vals: [2.4, 2.3, 2.3, 2.2],
        avg: 2.3,
        diff: -0.2,
        pct: -8.3,
        r: -0.09,
        yMin: 0,
        yMax: 4.0,
        ticks: [0, 1.0, 2.0, 3.0, 4.0],
        tier: "flat",
        tierLabel: "변화 미미",
        note: "자율 공부 시간도 2.4시간에서 2.2시간으로 큰 차이가 없었습니다. 이동 중 복습이나 공강 집중으로 버틴 결과입니다."
      },
      {
        id: "sleep",
        name: "평일 수면 시간",
        fullName: "평일 평균 수면 시간 (시간/일)",
        unit: "시간",
        digits: 1,
        vals: [6.7, 6.5, 6.2, 6.0],
        avg: 6.4,
        diff: -0.7,
        pct: -10.4,
        r: -0.24,
        yMin: 4.0,
        yMax: 8.0,
        ticks: [4.0, 5.0, 6.0, 7.0, 8.0],
        tier: "mild",
        tierLabel: "완만 감소",
        note: "평일 수면은 6.7시간에서 6.0시간으로 42분가량 줄었습니다. 아침 일찍 나서는 부담이 잠에 먼저 닿았습니다."
      },
      {
        id: "skip",
        name: "지각·결석 횟수",
        fullName: "학기 중 지각·결석 횟수 (회/학기)",
        unit: "회",
        digits: 1,
        vals: [1.8, 2.1, 2.6, 3.1],
        avg: 2.3,
        diff: 1.3,
        pct: 72.2,
        r: 0.26,
        yMin: 0,
        yMax: 4.0,
        ticks: [0, 1.0, 2.0, 3.0, 4.0],
        tier: "mild",
        tierLabel: "완만 증가",
        note: "지각·결석은 학기당 1.8회에서 3.1회로 1.3회 늘었습니다. 광역버스 연착과 환승 변수가 겹친 영향입니다."
      },
      {
        id: "stay",
        name: "교내 체류 시간",
        fullName: "수업 외 교내 체류 시간 (시간/일)",
        unit: "시간",
        digits: 1,
        vals: [3.6, 2.5, 1.5, 0.8],
        avg: 2.3,
        diff: -2.8,
        pct: -77.8,
        r: -0.68,
        yMin: 0,
        yMax: 4.0,
        ticks: [0, 1.0, 2.0, 3.0, 4.0],
        tier: "steep",
        tierLabel: "가파른 급감",
        note: "수업이 끝난 뒤 학교에 남는 시간이 3.6시간에서 0.8시간으로 77.8% 줄었습니다. 여섯 항목 중 낙폭이 가장 큽니다."
      },
      {
        id: "peers",
        name: "이름 아는 동기",
        fullName: "이름을 아는 같은 과 동기 수 (명)",
        unit: "명",
        digits: 1,
        vals: [18.4, 13.8, 9.2, 5.6],
        avg: 12.5,
        diff: -12.8,
        pct: -69.6,
        r: -0.62,
        yMin: 0,
        yMax: 24,
        ticks: [0, 6, 12, 18, 24],
        tier: "steep",
        tierLabel: "가파른 급감",
        note: "이름을 아는 같은 과 동기가 18.4명에서 5.6명으로 3분의 1 아래로 떨어졌습니다. 체류 시간과 나란히 꺾였습니다."
      }
    ],
    compareOrder: ["skip", "gpa", "study", "sleep", "peers", "stay"],
    quotes: [
      { g: 3, tag: "120분 · 3학년", text: "전철에서 강의 녹음을 두 번씩 듣다 보니 성적은 지켰습니다. 대신 저녁 약속은 막차 때문에 늘 먼저 빠져요." },
      { g: 2, tag: "90분 · 2학년", text: "공강 두 시간 동안 도서관에서 과제만 끝내고 곧장 버스를 탑니다. 같은 반인데 얼굴만 아는 동기가 대부분이에요." },
      { g: 0, tag: "30분 · 3학년", text: "저녁 먹고 과방에 앉아 있다 보면 자연스럽게 시험 족보도 나누고 조별 과제 팀도 금방 구해집니다." }
    ]
  };

  function calcMetrics(qId, pred) {
    var q = DATA.questions[qId];
    var act = q.actual;
    var diffs = [];
    var absSum = 0;
    var i, d;
    for (i = 0; i < 4; i++) {
      d = qId === "gpa" ? round2(pred[i] - act[i]) : round1(pred[i] - act[i]);
      diffs.push(d);
      absSum += Math.abs(d);
    }
    var mae = qId === "gpa" ? round2(absSum / 4) : round1(absSum / 4);
    var predSlope = qId === "gpa" ? round2(pred[3] - pred[0]) : round1(pred[3] - pred[0]);
    var actSlope = qId === "gpa" ? round2(act[3] - act[0]) : round1(act[3] - act[0]);
    var gap120 = diffs[3];
    var verdict, badge, text;

    if (qId === "gpa") {
      if (mae <= q.hitLimit) {
        verdict = "hit";
        badge = "예측 적중";
        text = "강의실의 예측이 실제와 거의 같습니다(평균 오차 " + mae.toFixed(2) + "점). 학점이 비슷하다는 걸 이미 알고 계셨네요. 그렇다면 '이름을 아는 동기 수'도 맞혀 보실까요?";
      } else if (predSlope <= -0.25) {
        verdict = "steep";
        badge = "통념과 실제의 틈";
        text = "강의실은 120분 통학에서 " + Math.abs(predSlope).toFixed(2) + "점 떨어진다고 봤지만, 212명 실제 차이는 0.09점이었습니다. " +
          (Math.abs(gap120) < 0.005
            ? "구간별 평균 오차는 " + mae.toFixed(2) + "점이었습니다."
            : "120분 구간에서 " + Math.abs(gap120).toFixed(2) + "점의 빈틈이 생겼습니다.");
      } else {
        verdict = "other";
        badge = "예측과 실제 비교";
        text = "강의실 예측과 실제 212명 평균의 구간별 평균 오차는 " + mae.toFixed(2) + "점입니다. 통학 시간에 따른 실제 학점 변화는 \u22120.09점으로 거의 평평했습니다.";
      }
    } else {
      if (mae <= q.hitLimit) {
        verdict = "hit";
        badge = "예측 적중";
        text = "강의실 예측과 실제 212명 평균의 오차가 " + mae.toFixed(1) + "명에 그쳤습니다. 통학이 길어질수록 이름을 아는 동기가 크게 줄어든다는 흐름을 정확히 짚으셨습니다.";
      } else {
        verdict = "gap";
        badge = "예측과 실제의 틈";
        text = "실제 212명 조사에서 이름을 아는 동기는 18.4명에서 5.6명으로 3분의 1 아래까지 줄었습니다. 120분 구간에서 " + fmtSigned(gap120, 1) + "명의 차이가 났습니다.";
      }
    }
    return {
      diffs: diffs,
      mae: mae,
      predSlope: predSlope,
      actSlope: actSlope,
      gap120: gap120,
      verdict: verdict,
      badge: badge,
      text: text
    };
  }

  /* Guaranteed non-overlapping, in-bounds Y placement for SVG label pairs */
  function placePairLabels(yp, ya, safeTop, safeBot, isRevealed) {
    var minGap = 28;
    if (!isRevealed) {
      var lp0 = yp - 22;
      if (lp0 < safeTop) { lp0 = yp + 24; }
      lp0 = clamp(lp0, safeTop, safeBot);
      return { lp: lp0, la: null };
    }
    var predUpper = yp <= ya;
    var yu = predUpper ? yp : ya;
    var yl = predUpper ? ya : yp;
    var lu = yu - 22;
    var ll = yl + 24;
    if (lu < safeTop) {
      lu = yu + 24;
    }
    if (ll > safeBot) {
      ll = yl - 28;
    }
    lu = clamp(lu, safeTop, safeBot - minGap);
    ll = clamp(ll, safeTop + minGap, safeBot);
    if (ll - lu < minGap) {
      if (lu + minGap <= safeBot) {
        ll = lu + minGap;
      } else {
        ll = safeBot;
        lu = safeBot - minGap;
      }
    }
    return predUpper ? { lp: lu, la: ll } : { lp: ll, la: lu };
  }

  function setSvgClass(el, cls) {
    if (el) { el.setAttribute("class", cls); }
  }

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    var k;
    if (attrs) {
      for (k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  function checkOverflow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function checkSmallText() {
    var all = document.body.querySelectorAll("*");
    var count = 0;
    var i, el, cs, fs, hasText, j, n, r;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-editbar, .ph-hint, .ph-pen, .d41-micro")) { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        n = el.childNodes[j];
        if (n.nodeType === 3 && n.nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      fs = parseFloat(cs.fontSize);
      if (fs < 17.8) {
        count++;
      }
    }
    return count;
  }

  function checkLabelOverlap(svgId) {
    var svg = document.getElementById(svgId);
    if (!svg) { return -1; }
    var labels = svg.querySelectorAll(".val-lbl");
    var rects = [];
    var i, j, el, cs, r;
    for (i = 0; i < labels.length; i++) {
      el = labels[i];
      if (!el.textContent || !el.textContent.trim()) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      rects.push(r);
    }
    var overlaps = 0;
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        if (!(rects[i].right <= rects[j].left || rects[j].right <= rects[i].left ||
              rects[i].bottom <= rects[j].top || rects[j].bottom <= rects[i].top)) {
          overlaps++;
        }
      }
    }
    return overlaps;
  }

  window.D41 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    round2: round2,
    round1: round1,
    clamp: clamp,
    fmtSigned: fmtSigned,
    fmtAsciiSigned: fmtAsciiSigned,
    calcMetrics: calcMetrics,
    placePairLabels: placePairLabels,
    setSvgClass: setSvgClass,
    svgEl: svgEl,
    checkOverflow: checkOverflow,
    checkSmallText: checkSmallText,
    checkLabelOverlap: checkLabelOverlap
  };
}(window, document));
