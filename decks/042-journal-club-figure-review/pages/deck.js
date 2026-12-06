(function (W) {
  "use strict";

  var NS = "d042.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = W.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { W.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {}
  }

  function shDel(k) {
    delete mem[k];
    try { W.localStorage.removeItem(NS + k); } catch (e) {}
  }

  var DATA = {
    paper: {
      journal: "Journal of Urban Avian Ecology · Vol. 14, No. 3, pp. 214–226 (2025)",
      titleKo: "야간 인공조명이 도시 박새의 산란 시기를 앞당긴다",
      titleEn: "Artificial Light at Night Advances Laying Dates in Urban Great Tits",
      authors: "J. H. Park · M. S. Choi · K. R. Han",
      seminarDate: "2026. 11. 19.",
      lab: "한빛대학교 도시조류생태연구실",
      presenter: "서도윤 (석사 2학기)",
      audience: "윤성호 교수 외 연구실 구성원 12명"
    },
    claims: [
      {
        id: "c1", num: 1, short: "야간 조도 8.5배",
        text: "도심 조사 구간의 야간 조도는 외곽 구간보다 평균 8.5배 높았다.",
        panels: ["2a", "2b"], panelLabel: "Fig. 2a–2b", slide: 3,
        clue: "도심 18.7 lx ÷ 외곽 2.2 lx = 8.5배 (단, 지점 1 대 1 비교)",
        citeOk: "세림시 도심 구간 야간 조도가 외곽의 8.5배였음을 사례로 한정 인용",
        citeWeak: "단일 지점 비교(1 대 1)로 도시 일반화 보류",
        citeNone: "대조 지점 대표성 부족으로 인용 제외"
      },
      {
        id: "c2", num: 2, short: "2년 연속 조기 산란",
        text: "2023년과 2024년 모두 도심 박새의 첫 산란일이 외곽보다 앞당겨졌다.",
        panels: ["2c", "2d"], panelLabel: "Fig. 2c–2d", slide: 3,
        clue: "2023년 6.4일 → 2024년 2.8일 (95% CI 3.3일 겹침·기온 동행)",
        citeOk: "2023년 6.4일·2024년 2.8일 앞섰다는 관찰값만 기온 조건 병기 인용",
        citeWeak: "2024년 95% CI 겹침·기온 교란 미통제로 결론 보류",
        citeNone: "연도 변동·기온 교란 미검증으로 인용 제외"
      },
      {
        id: "c3", num: 3, short: "조도-산란일 상관",
        text: "둥지 주변 야간 조도가 높을수록 첫 산란일이 직선으로 앞당겨졌다(r = −0.67).",
        panels: ["3a", "3b"], panelLabel: "Fig. 3a–3b", slide: 4,
        clue: "전체 r = −0.67 ↔ 지점 안 외곽 r = −0.08 · 도심 r = +0.16",
        citeOk: "전체 통합 상관 r = −0.67 보고값만 참고(인과 해석 제외)",
        citeWeak: "집단 안 상관 부재(외곽 −0.08·도심 +0.16)로 보류",
        citeNone: "떨어진 두 집단 묶음 착시로 인용 제외"
      },
      {
        id: "c4", num: 4, short: "백색 LED 우위",
        text: "백색 LED(4000K) 구역 둥지는 나트륨 황색광(2200K) 구역보다 산란일이 유의하게 빨랐다.",
        panels: ["3c", "3d"], panelLabel: "Fig. 3c–3d", slide: 4,
        clue: "±1 SE는 0.5일 비겹침이나 95% CI 2.8일 겹침(t=1.74<2.16)",
        citeOk: "광원별 표본 평균 차이(2.7일)만 탐색 관찰값으로 제한 인용",
        citeWeak: "95% CI 2.8일 겹침 · t=1.74<2.16 · U-04 의존으로 보류",
        citeNone: "유의수준 미충족(p > 0.05)으로 인용 제외"
      },
      {
        id: "c5", num: 5, short: "조기 산란→이소율 저하",
        text: "조기 산란한 도심 개체는 유충 발생 시기와 어긋나 번식 성공률(이소율)이 낮아졌다.",
        panels: [], panelLabel: "패널 없음", slide: 5,
        clue: "그림 1~3·표 1~2·보충자료 모두 이소율 자료 0건 (본문 223쪽 두 문장만)",
        citeOk: "(그림 없음 — 원자료 확인 전 인용 비권고)",
        citeWeak: "본문 추정 문장만 존재하여 인용 보류",
        citeNone: "받치는 그림·표·원자료 전무, 인용 제외"
      }
    ],
    luxR: [1.3, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.0, 2.1, 2.2, 2.3, 2.3, 2.4, 2.5, 2.6, 2.9, 3.1, 3.4],
    luxU: [14.2, 15.1, 15.8, 16.4, 16.9, 17.3, 17.8, 18.2, 18.6, 18.9, 19.2, 19.6, 20.1, 20.5, 21.0, 21.6, 22.3, 23.1],
    yearly: [
      { year: 2023, uMean: 8.2, uSe: 1.1, uN: 14, uT: 2.160, rMean: 14.6, rSe: 1.2, rN: 13, rT: 2.179, uTemp: 4.8, rTemp: 2.7 },
      { year: 2024, uMean: 11.4, uSe: 1.3, uN: 15, uT: 2.145, rMean: 14.2, rSe: 1.5, rN: 12, rT: 2.201, uTemp: 3.9, rTemp: 2.5 }
    ],
    scatterR: [
      [1.3, 15], [1.5, 13], [1.6, 17], [1.8, 12], [1.9, 16], [2.0, 14], [2.1, 15],
      [2.2, 13], [2.3, 18], [2.4, 14], [2.6, 12], [2.8, 16], [3.0, 14], [3.3, 14]
    ],
    urbanNests: [
      { id: "U-04", lux: 19.4, day: 2, light: "LED" },
      { id: "U-02", lux: 16.2, day: 7, light: "LED" },
      { id: "U-09", lux: 21.8, day: 8, light: "LED" },
      { id: "U-12", lux: 17.6, day: 9, light: "LED" },
      { id: "U-07", lux: 22.6, day: 10, light: "LED" },
      { id: "U-15", lux: 18.4, day: 11, light: "LED" },
      { id: "U-01", lux: 15.0, day: 6, light: "Na" },
      { id: "U-05", lux: 20.2, day: 8, light: "Na" },
      { id: "U-11", lux: 16.8, day: 9, light: "Na" },
      { id: "U-03", lux: 18.0, day: 10, light: "Na" },
      { id: "U-14", lux: 21.0, day: 10, light: "Na" },
      { id: "U-06", lux: 15.6, day: 11, light: "Na" },
      { id: "U-10", lux: 19.8, day: 12, light: "Na" },
      { id: "U-08", lux: 22.2, day: 14, light: "Na" },
      { id: "U-13", lux: 17.4, day: 15, light: "Na" }
    ],
    holes: [
      {
        id: "control", num: "①", title: "대조 지점 1곳 (가성반복)",
        excerpt: "도심 가로등 1구역(18둥지)과 외곽 수목원 1구역(18둥지)을 선정하였다.",
        reason: "둥지 36개를 독립 표본처럼 넣었으나 처리(조명) 단위 표본은 지점 1 대 1뿐입니다.",
        presets: ["최소 3개 이상 독립 지점 필요", "둥지 비독립성 미반영"]
      },
      {
        id: "years", num: "②", title: "관측 기간 2년 한계",
        excerpt: "번식 자료는 2023년과 2024년 두 번식기에 걸쳐 수집하였다.",
        reason: "2년 사이 차이가 6.4일에서 2.8일로 반감해 연도 간 기상 변동을 거르지 못했습니다.",
        presets: ["장기 추세 판단 불가", "2024년 효과 약화 미설명"]
      },
      {
        id: "temp", num: "③", title: "기온 공변량 미통제",
        excerpt: "야간 조도와 산란일의 관계를 단순 선형회귀와 t-검정으로 분석하였다.",
        reason: "도심 3월 최저기온이 1.4~2.1°C 높았으나 도시 열섬(기온)을 모형에 넣지 않았습니다.",
        presets: ["열섬 기온 교란 분리 불가", "조명-기온 다중회귀 필요"]
      }
    ]
  };

  function mean(arr) {
    var s = 0, i;
    for (i = 0; i < arr.length; i++) { s += arr[i]; }
    return s / arr.length;
  }

  function sampleVar(arr) {
    var m = mean(arr), s = 0, i;
    for (i = 0; i < arr.length; i++) { var d = arr[i] - m; s += d * d; }
    return s / (arr.length - 1);
  }

  function linReg(pts) {
    var n = pts.length, sx = 0, sy = 0, i;
    for (i = 0; i < n; i++) { sx += pts[i][0]; sy += pts[i][1]; }
    var mx = sx / n, my = sy / n, sxx = 0, syy = 0, sxy = 0;
    for (i = 0; i < n; i++) {
      var dx = pts[i][0] - mx, dy = pts[i][1] - my;
      sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
    }
    var r = sxy / Math.sqrt(sxx * syy);
    var slope = sxy / sxx;
    var intercept = my - slope * mx;
    return { r: r, slope: slope, intercept: intercept, mx: mx, my: my };
  }

  function calcFig2() {
    var mR = mean(DATA.luxR), mU = mean(DATA.luxU);
    var sdR = Math.sqrt(sampleVar(DATA.luxR)), sdU = Math.sqrt(sampleVar(DATA.luxU));
    return {
      meanR: mR.toFixed(1), sdR: sdR.toFixed(1),
      meanU: mU.toFixed(1), sdU: sdU.toFixed(1),
      ratio: (mU / mR).toFixed(1)
    };
  }

  function calcFig3() {
    var uPts = DATA.urbanNests.map(function (n) { return [n.lux, n.day]; });
    var allPts = DATA.scatterR.concat(uPts);
    var regAll = linReg(allPts), regR = linReg(DATA.scatterR), regU = linReg(uPts);
    return {
      rAll: regAll.r.toFixed(2),
      rR: regR.r.toFixed(2),
      rU: regU.r.toFixed(2),
      regAll: regAll, regR: regR, regU: regU
    };
  }

  function calcFig3c(dropOutlier) {
    var ledArr = [], naArr = [], i, n;
    for (i = 0; i < DATA.urbanNests.length; i++) {
      n = DATA.urbanNests[i];
      if (dropOutlier && n.id === "U-04") { continue; }
      if (n.light === "LED") { ledArr.push(n.day); } else { naArr.push(n.day); }
    }
    var mL = mean(ledArr), vL = sampleVar(ledArr), sdL = Math.sqrt(vL), seL = sdL / Math.sqrt(ledArr.length);
    var mN = mean(naArr), vN = sampleVar(naArr), sdN = Math.sqrt(vN), seN = sdN / Math.sqrt(naArr.length);
    var tCritL = ledArr.length === 6 ? 2.571 : 2.776;
    var tCritN = 2.306;
    var ciL = tCritL * seL, ciN = tCritN * seN;
    var df = ledArr.length + naArr.length - 2;
    var sp2 = ((ledArr.length - 1) * vL + (naArr.length - 1) * vN) / df;
    var seDiff = Math.sqrt(sp2 * (1 / ledArr.length + 1 / naArr.length));
    var diffRaw = mN - mL;
    var tVal = diffRaw / seDiff;
    var tCrit2 = df === 13 ? 2.16 : 2.18;
    var seGap = (mN - seN) - (mL + seL);
    var ciOverlap = (mL + ciL) - (mN - ciN);
    return {
      nL: ledArr.length, nN: naArr.length,
      ledMeanRaw: mL, naMeanRaw: mN,
      ledMean: mL.toFixed(1), naMean: mN.toFixed(1),
      ledSd: sdL.toFixed(1), naSd: sdN.toFixed(1),
      ledSe: seL.toFixed(1), naSe: seN.toFixed(1),
      ledSeRaw: seL, naSeRaw: seN,
      ledSdRaw: sdL, naSdRaw: sdN,
      ledCiRaw: ciL, naCiRaw: ciN,
      ledSeLo: (mL - seL).toFixed(1), ledSeHi: (mL + seL).toFixed(1),
      naSeLo: (mN - seN).toFixed(1), naSeHi: (mN + seN).toFixed(1),
      ledCiLo: (mL - ciL).toFixed(1), ledCiHi: (mL + ciL).toFixed(1),
      naCiLo: (mN - ciN).toFixed(1), naCiHi: (mN + ciN).toFixed(1),
      diff: diffRaw.toFixed(1),
      t: tVal.toFixed(2), df: df, tCrit: tCrit2.toFixed(2),
      seGap: seGap.toFixed(1),
      ciOverlap: ciOverlap.toFixed(1)
    };
  }

  function defStamps() { return { c1: "", c2: "", c3: "", c4: "", c5: "" }; }
  function defMemos() {
    return {
      control: { on: false, note: "" },
      years: { on: false, note: "" },
      temp: { on: false, note: "" }
    };
  }
  function defVerdict() { return { decision: "", sealed: false }; }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function validStamp(v) { return v === "support" || v === "weak" || v === "none" ? v : ""; }

  function sanitizeStamps(v) {
    var out = defStamps();
    if (!v || typeof v !== "object") { return out; }
    ["c1", "c2", "c3", "c4", "c5"].forEach(function (k) { out[k] = validStamp(v[k]); });
    return out;
  }

  function sanitizeMemos(v) {
    var out = defMemos();
    if (!v || typeof v !== "object") { return out; }
    ["control", "years", "temp"].forEach(function (k) {
      if (v[k] && typeof v[k] === "object") {
        out[k] = { on: !!v[k].on, note: String(v[k].note || "").trim().slice(0, 28) };
      }
    });
    return out;
  }

  function sanitizeVerdict(v) {
    var out = defVerdict();
    if (!v || typeof v !== "object") { return out; }
    if (v.decision === "partial" || v.decision === "hold" || v.decision === "reject") { out.decision = v.decision; }
    out.sealed = !!v.sealed;
    return out;
  }

  var lastTs = 0;

  function readSynced(key, sanitizer, defFn) {
    var kept = W.PH && PH.kept ? PH.kept(key, null) : null;
    var loc = shGet(key, null);
    var kt = kept && typeof kept === "object" && typeof kept.t === "number" ? kept.t : -1;
    var lt = loc && typeof loc === "object" && typeof loc.t === "number" ? loc.t : -1;
    var pick = lt > kt ? loc : (kt >= 0 ? kept : null);
    if (kt > lt && kept && kept.v) { shSet(key, kept); }
    return pick && pick.v ? sanitizer(pick.v) : defFn();
  }

  function writeSynced(key, val) {
    var now = Date.now();
    if (now <= lastTs) { now = lastTs + 1; }
    lastTs = now;
    var pack = { t: now, v: clone(val) };
    shSet(key, pack);
    if (W.PH && PH.keep) { PH.keep(key, pack); }
  }

  var D42 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    calcFig2: calcFig2,
    calcFig3: calcFig3,
    calcFig3c: calcFig3c,
    getStamps: function () { return readSynced("stamps", sanitizeStamps, defStamps); },
    setStamp: function (id, val) {
      var cur = D42.getStamps();
      if (Object.prototype.hasOwnProperty.call(cur, id)) {
        cur[id] = validStamp(val);
        writeSynced("stamps", cur);
      }
      if (typeof D42._onSync === "function") { D42._onSync(); }
      return cur;
    },
    setStamps: function (map) {
      var cur = sanitizeStamps(map);
      writeSynced("stamps", cur);
      if (typeof D42._onSync === "function") { D42._onSync(); }
      return cur;
    },
    getMemos: function () { return readSynced("memos", sanitizeMemos, defMemos); },
    setMemos: function (map) {
      var cur = sanitizeMemos(map);
      writeSynced("memos", cur);
      if (typeof D42._onSync === "function") { D42._onSync(); }
      return cur;
    },
    getVerdict: function () { return readSynced("verdict", sanitizeVerdict, defVerdict); },
    setVerdict: function (v) {
      var cur = sanitizeVerdict(v);
      writeSynced("verdict", cur);
      if (typeof D42._onSync === "function") { D42._onSync(); }
      return cur;
    },
    resetAll: function () {
      writeSynced("stamps", defStamps());
      writeSynced("memos", defMemos());
      writeSynced("verdict", defVerdict());
      shDel("focus");
      if (typeof D42._onSync === "function") { D42._onSync(true); }
    },
    stampLabel: function (v) {
      if (v === "support") { return "받친다"; }
      if (v === "weak") { return "약하다"; }
      if (v === "none") { return "없다"; }
      return "미판정";
    },
    stampClass: function (v) {
      if (v === "support") { return "st-support"; }
      if (v === "weak") { return "st-weak"; }
      if (v === "none") { return "st-none"; }
      return "";
    },
    countStamped: function (st) {
      var s = st || D42.getStamps(), n = 0;
      ["c1", "c2", "c3", "c4", "c5"].forEach(function (k) { if (s[k]) { n++; } });
      return n;
    },
    countHolesOn: function (m) {
      var mm = m || D42.getMemos(), n = 0;
      ["control", "years", "temp"].forEach(function (k) { if (mm[k] && mm[k].on) { n++; } });
      return n;
    },
    _onSync: null,
    probe: function () { return ""; }
  };

  W.D42 = D42;
})(window);

(function (W) {
  "use strict";
  var D42 = W.D42;
  var DATA = D42.DATA;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function svgText(x, y, txt, opts) {
    var o = opts || {};
    var cls = o.cls ? ' class="' + o.cls + '"' : "";
    var anchor = o.anchor ? ' text-anchor="' + o.anchor + '"' : "";
    var fill = o.fill || "#111827";
    var sz = o.size || 18;
    var wt = o.weight ? ' font-weight="' + o.weight + '"' : "";
    return '<text x="' + x + '" y="' + y + '"' + cls + anchor + ' fill="' + fill + '" font-size="' + sz + '"' + wt + ' font-family="Noto Sans KR, Malgun Gothic, sans-serif">' + esc(txt) + '</text>';
  }

  /* ===== Fig. 2a: Study Site Map ===== */
  function drawFig2a(zoom, opts) {
    var o = opts || {};
    var warnRep = !!o.warnRep;
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var fs = zoom ? 18 : 13;
    var cls = zoom ? "" : "svg-tick";
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#F8FAFC"/>');

    if (!zoom) {
      // River & road schematic
      s.push('<path d="M 10,130 Q 110,92 185,112 T 340,74" fill="none" stroke="#93C5FD" stroke-width="10" stroke-linecap="round"/>');
      s.push('<path d="M 18,32 L 330,152" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="5 4"/>');
      // Site U (left-top urban)
      s.push('<circle cx="88" cy="58" r="41" fill="#FEF08A" stroke="#B91C1C" stroke-width="2"/>');
      s.push(svgText(88, 53, "Site U 도심", { anchor: "middle", size: 13, weight: 700, cls: cls, fill: "#111827" }));
      s.push(svgText(88, 72, "18.7 lx", { anchor: "middle", size: 13, cls: cls, fill: "#374151" }));
      // Site R (right-bottom rural)
      s.push('<circle cx="260" cy="118" r="41" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2"/>');
      s.push(svgText(260, 113, "Site R 외곽", { anchor: "middle", size: 13, weight: 700, cls: cls, fill: "#111827" }));
      s.push(svgText(260, 132, "2.2 lx", { anchor: "middle", size: 13, cls: cls, fill: "#374151" }));
      // Distance arrow
      s.push('<line x1="127" y1="72" x2="221" y2="104" stroke="#111827" stroke-width="1.5" stroke-dasharray="4 3"/>');
      s.push('<rect x="146" y="77" width="56" height="20" rx="3" fill="#FFFFFF" stroke="#CBD5E1"/>');
      s.push(svgText(174, 91, "6.4 km", { anchor: "middle", size: 13, weight: 700, cls: cls }));
      s.push(svgText(14, 170, "세림시 개략도 (도심 1곳 vs 외곽 1곳)", { size: 13, cls: cls, fill: "#4B5563" }));
    } else {
      // Zoomed crisp map
      s.push('<rect x="20" y="20" width="690" height="428" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>');
      // Grid lines
      for (var gx = 120; gx < 700; gx += 110) {
        s.push('<line x1="' + gx + '" y1="20" x2="' + gx + '" y2="448" stroke="#E2E8F0" stroke-width="1"/>');
      }
      for (var gy = 100; gy < 448; gy += 90) {
        s.push('<line x1="20" y1="' + gy + '" x2="710" y2="' + gy + '" stroke="#E2E8F0" stroke-width="1"/>');
      }
      // River
      s.push('<path d="M 24,335 Q 230,240 390,280 T 706,165" fill="none" stroke="#BFDBFE" stroke-width="24" stroke-linecap="round"/>');
      s.push(svgText(565, 224, "세림천", { size: 18, weight: 700, fill: "#1D4ED8" }));
      // Urban zone
      s.push('<circle cx="215" cy="165" r="96" fill="#FEF9C3" stroke="' + (warnRep ? "#B91C1C" : "#9A3412") + '" stroke-width="' + (warnRep ? 4 : 2.5) + '"/>');
      // 18 nest dots in Site U
      for (var i = 0; i < 18; i++) {
        var ang = (i / 18) * Math.PI * 2;
        var rad = (i % 3 === 0) ? 26 : ((i % 3 === 1) ? 52 : 72);
        s.push('<circle cx="' + (215 + Math.cos(ang) * rad).toFixed(1) + '" cy="' + (165 + Math.sin(ang) * rad).toFixed(1) + '" r="5" fill="#9A3412"/>');
      }
      s.push('<rect x="115" y="42" width="200" height="36" rx="4" fill="#FFFFFF" stroke="#9A3412" stroke-width="1.5"/>');
      s.push(svgText(215, 67, "Site U 도심 (18둥지)", { anchor: "middle", size: 18, weight: 700, fill: "#111827" }));
      // Rural zone
      s.push('<circle cx="520" cy="315" r="96" fill="#EFF6FF" stroke="' + (warnRep ? "#B91C1C" : "#1D4ED8") + '" stroke-width="' + (warnRep ? 4 : 2.5) + '"/>');
      for (var j = 0; j < 18; j++) {
        var ang2 = (j / 18) * Math.PI * 2 + 0.2;
        var rad2 = (j % 3 === 0) ? 28 : ((j % 3 === 1) ? 52 : 70);
        s.push('<circle cx="' + (520 + Math.cos(ang2) * rad2).toFixed(1) + '" cy="' + (315 + Math.sin(ang2) * rad2).toFixed(1) + '" r="5" fill="#1D4ED8"/>');
      }
      s.push('<rect x="420" y="398" width="200" height="36" rx="4" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="1.5"/>');
      s.push(svgText(520, 423, "Site R 외곽 (18둥지)", { anchor: "middle", size: 18, weight: 700, fill: "#111827" }));
      // Distance connector
      s.push('<line x1="300" y1="208" x2="434" y2="272" stroke="#111827" stroke-width="2.5" stroke-dasharray="7 5"/>');
      s.push('<rect x="316" y="216" width="108" height="34" rx="4" fill="#FFFFFF" stroke="#111827" stroke-width="1.5"/>');
      s.push(svgText(370, 240, "6.4 km", { anchor: "middle", size: 18, weight: 700 }));

      if (warnRep) {
        s.push('<rect x="40" y="346" width="336" height="82" rx="5" fill="#FEF2F2" stroke="#B91C1C" stroke-width="2.5"/>');
        s.push(svgText(58, 380, "반복 수 경고: 지점 n = 1 대 1", { size: 19, weight: 700, fill: "#B91C1C" }));
        s.push(svgText(58, 412, "둥지 36개는 같은 지점에 묶인 비독립 표본", { size: 18, fill: "#111827" }));
      }
      // North arrow
      s.push('<text x="676" y="62" text-anchor="middle" fill="#111827" font-size="18" font-weight="700">N ↑</text>');
    }
    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 2a 조사 지점 지도">' + s.join("") + '</svg>';
  }

  /* ===== Fig. 2b: Nighttime Illuminance ===== */
  function drawFig2b(zoom, opts) {
    var o = opts || {};
    var showDots = !!o.showDots;
    var f2 = D42.calcFig2();
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 92 : 44, padR = zoom ? 36 : 16, padT = zoom ? 42 : 18, padB = zoom ? 64 : 30;
    var pw = w - padL - padR, ph = h - padT - padB;
    var maxY = 25;
    function yOf(v) { return padT + ph - (v / maxY) * ph; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');
    // Y grid & ticks
    [0, 5, 10, 15, 20, 25].forEach(function (v) {
      var y = yOf(v);
      s.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="' + (v === 0 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(padL - 10, y + (zoom ? 6 : 4), v, { anchor: "end", size: fs, cls: cls }));
    });
    s.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + ph) + '" stroke="#111827" stroke-width="1.8"/>');
    if (zoom) {
      s.push(svgText(24, padT + ph / 2, "조도 (lx)", { anchor: "middle", size: 18, weight: 700, fill: "#111827" }).replace("<text ", '<text transform="rotate(-90 24 ' + (padT + ph / 2) + ')" '));
    }

    var xR = padL + pw * 0.28, xU = padL + pw * 0.72;
    var bw = zoom ? 116 : 56;
    var mR = parseFloat(f2.meanR), sdR = parseFloat(f2.sdR);
    var mU = parseFloat(f2.meanU), sdU = parseFloat(f2.sdU);

    // Bars
    s.push('<rect x="' + (xR - bw / 2) + '" y="' + yOf(mR) + '" width="' + bw + '" height="' + (yOf(0) - yOf(mR)) + '" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>');
    s.push('<rect x="' + (xU - bw / 2) + '" y="' + yOf(mU) + '" width="' + bw + '" height="' + (yOf(0) - yOf(mU)) + '" fill="#FEF08A" stroke="#9A3412" stroke-width="2"/>');
    // ±1 SD bars
    function errBar(cx, m, err, col) {
      var y1 = yOf(m + err), y2 = yOf(Math.max(0, m - err)), cap = zoom ? 16 : 8;
      s.push('<line x1="' + cx + '" y1="' + y1 + '" x2="' + cx + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2.5"/>');
      s.push('<line x1="' + (cx - cap) + '" y1="' + y1 + '" x2="' + (cx + cap) + '" y2="' + y1 + '" stroke="' + col + '" stroke-width="2.5"/>');
      s.push('<line x1="' + (cx - cap) + '" y1="' + y2 + '" x2="' + (cx + cap) + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2.5"/>');
    }
    errBar(xR, mR, sdR, "#1D4ED8");
    errBar(xU, mU, sdU, "#9A3412");

    // Raw dots (36 nests)
    if (showDots) {
      DATA.luxR.forEach(function (v, idx) {
        var jx = xR + ((idx % 5) - 2) * (zoom ? 14 : 6);
        s.push('<circle cx="' + jx + '" cy="' + yOf(v) + '" r="' + (zoom ? 5 : 2.5) + '" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1"/>');
      });
      DATA.luxU.forEach(function (v, idx) {
        var jx = xU + ((idx % 5) - 2) * (zoom ? 14 : 6);
        s.push('<circle cx="' + jx + '" cy="' + yOf(v) + '" r="' + (zoom ? 5 : 2.5) + '" fill="#9A3412" stroke="#FFFFFF" stroke-width="1"/>');
      });
    }

    // Labels (clear of raw dots when shown)
    var topR = showDots ? Math.max(mR + sdR, Math.max.apply(null, DATA.luxR)) : (mR + sdR);
    var topU = showDots ? Math.max(mU + sdU, Math.max.apply(null, DATA.luxU)) : (mU + sdU);
    s.push(svgText(xR, yOf(topR) - (zoom ? 14 : 6), f2.meanR + " lx", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#1D4ED8" }));
    s.push(svgText(xU, yOf(topU) - (zoom ? 14 : 6), f2.meanU + " lx", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#9A3412" }));
    s.push(svgText(xR, padT + ph + (zoom ? 32 : 18), zoom ? "외곽 Site R (n=18)" : "외곽 R", { anchor: "middle", size: fs, weight: 700, cls: cls }));
    s.push(svgText(xU, padT + ph + (zoom ? 32 : 18), zoom ? "도심 Site U (n=18)" : "도심 U", { anchor: "middle", size: fs, weight: 700, cls: cls }));

    // Ratio badge
    var bx = zoom ? padL + 26 : padL + 10, by = zoom ? padT + 14 : padT + 6;
    s.push('<rect x="' + bx + '" y="' + by + '" width="' + (zoom ? 204 : 96) + '" height="' + (zoom ? 40 : 22) + '" rx="4" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.5"/>');
    s.push(svgText(bx + (zoom ? 102 : 48), by + (zoom ? 27 : 15), zoom ? "평균 비율: " + f2.ratio + "배" : "비율 " + f2.ratio + "배", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#1D4ED8" }));

    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 2b 야간 조도 분포">' + s.join("") + '</svg>';
  }

  /* ===== Fig. 2c: Yearly First Laying Date ===== */
  function drawFig2c(zoom, opts) {
    var o = opts || {};
    var mode = o.mode || "se"; // "se" | "ci"
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 94 : 44, padR = zoom ? 36 : 16, padT = zoom ? 42 : 20, padB = zoom ? 62 : 28;
    var pw = w - padL - padR, ph = h - padT - padB;
    var minY = 4, maxY = 20;
    function yOf(v) { return padT + ph - ((v - minY) / (maxY - minY)) * ph; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');
    [4, 8, 12, 16, 20].forEach(function (v) {
      var y = yOf(v);
      s.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="' + (v === 4 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 4 ? 1.8 : 1) + '"/>');
      s.push(svgText(padL - 10, y + (zoom ? 6 : 4), "4/" + v, { anchor: "end", size: fs, cls: cls }));
    });
    s.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + ph) + '" stroke="#111827" stroke-width="1.8"/>');

    var centers = zoom ? [padL + pw * 0.22, padL + pw * 0.61] : [padL + pw * 0.28, padL + pw * 0.72];
    var off = zoom ? 44 : 24;

    // 2024 CI overlap shaded band behind bars when zoom & ci
    var ciBandMidY = 0;
    if (zoom && mode === "ci") {
      var y24 = DATA.yearly[1];
      var uHi = y24.uMean + y24.uSe * y24.uT; // 14.19
      var rLo = y24.rMean - y24.rSe * y24.rT; // 10.90
      ciBandMidY = yOf((uHi + rLo) / 2);
      s.push('<rect x="' + (centers[1] - 66) + '" y="' + yOf(uHi) + '" width="132" height="' + (yOf(rLo) - yOf(uHi)) + '" fill="#FEE2E2" stroke="#B91C1C" stroke-width="1.5" stroke-dasharray="5 3"/>');
    }

    DATA.yearly.forEach(function (row, idx) {
      var cx = centers[idx];
      var uErr = mode === "ci" ? row.uSe * row.uT : row.uSe;
      var rErr = mode === "ci" ? row.rSe * row.rT : row.rSe;
      var ux = cx - off, rx = cx + off;
      // Urban dot + error bar
      var cap = zoom ? 14 : 6;
      s.push('<line x1="' + ux + '" y1="' + yOf(row.uMean + uErr) + '" x2="' + ux + '" y2="' + yOf(row.uMean - uErr) + '" stroke="#9A3412" stroke-width="2.5"/>');
      s.push('<line x1="' + (ux - cap) + '" y1="' + yOf(row.uMean + uErr) + '" x2="' + (ux + cap) + '" y2="' + yOf(row.uMean + uErr) + '" stroke="#9A3412" stroke-width="2.5"/>');
      s.push('<line x1="' + (ux - cap) + '" y1="' + yOf(row.uMean - uErr) + '" x2="' + (ux + cap) + '" y2="' + yOf(row.uMean - uErr) + '" stroke="#9A3412" stroke-width="2.5"/>');
      s.push('<circle cx="' + ux + '" cy="' + yOf(row.uMean) + '" r="' + (zoom ? 8 : 5) + '" fill="#FDE047" stroke="#9A3412" stroke-width="2.5"/>');
      // Rural dot + error bar
      s.push('<line x1="' + rx + '" y1="' + yOf(row.rMean + rErr) + '" x2="' + rx + '" y2="' + yOf(row.rMean - rErr) + '" stroke="#1D4ED8" stroke-width="2.5"/>');
      s.push('<line x1="' + (rx - cap) + '" y1="' + yOf(row.rMean + rErr) + '" x2="' + (rx + cap) + '" y2="' + yOf(row.rMean + rErr) + '" stroke="#1D4ED8" stroke-width="2.5"/>');
      s.push('<line x1="' + (rx - cap) + '" y1="' + yOf(row.rMean - rErr) + '" x2="' + (rx + cap) + '" y2="' + yOf(row.rMean - rErr) + '" stroke="#1D4ED8" stroke-width="2.5"/>');
      s.push('<circle cx="' + rx + '" cy="' + yOf(row.rMean) + '" r="' + (zoom ? 8 : 5) + '" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.5"/>');

      // Diff label
      var diff = (row.rMean - row.uMean).toFixed(1);
      s.push(svgText(cx, padT + (zoom ? 14 : 6), "차이 " + diff + "일", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: idx === 1 ? "#B91C1C" : "#111827" }));
      s.push(svgText(cx, padT + ph + (zoom ? 32 : 18), row.year + "년", { anchor: "middle", size: fs, weight: 700, cls: cls }));
      if (zoom) {
        s.push(svgText(ux, yOf(row.uMean - uErr) + 24, "도심 " + row.uMean, { anchor: "middle", size: 18, weight: 700, fill: "#9A3412" }));
        s.push(svgText(rx, yOf(row.rMean + rErr) - 10, "외곽 " + row.rMean, { anchor: "middle", size: 18, weight: 700, fill: "#1D4ED8" }));
      }
    });

    if (zoom && mode === "ci") {
      var bandRight = centers[1] + 66;
      s.push('<line x1="' + bandRight + '" y1="' + ciBandMidY + '" x2="' + (bandRight + 14) + '" y2="' + ciBandMidY + '" stroke="#B91C1C" stroke-width="1.8"/>');
      s.push('<rect x="' + (bandRight + 14) + '" y="' + (ciBandMidY - 17) + '" width="174" height="34" rx="4" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5"/>');
      s.push(svgText(bandRight + 101, ciBandMidY + 6, "95% CI 3.3일 겹침", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
    }

    if (zoom) {
      s.push(svgText(padL + 12, padT - 12, "오차 막대: " + (mode === "ci" ? "95% 신뢰구간 (CI)" : "논문 원도 (±1 SE)"), { size: 18, weight: 700, fill: mode === "ci" ? "#B91C1C" : "#374151" }));
    }
    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 2c 연도별 첫 산란일">' + s.join("") + '</svg>';
  }

  /* ===== Fig. 2d: March Mean Min Temp ===== */
  function drawFig2d(zoom, opts) {
    var o = opts || {};
    var pair = !!o.pair;
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 86 : 42, padR = zoom ? 36 : 16, padT = zoom ? 38 : 18, padB = zoom ? 62 : 28;
    var pw = w - padL - padR, ph = h - padT - padB;
    var maxY = 6;
    function yOf(v) { return padT + ph - (v / maxY) * ph; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');
    [0, 2, 4, 6].forEach(function (v) {
      var y = yOf(v);
      s.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="' + (v === 0 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(padL - 10, y + (zoom ? 6 : 4), v + "°C", { anchor: "end", size: fs, cls: cls }));
    });
    s.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + ph) + '" stroke="#111827" stroke-width="1.8"/>');

    var centers = [padL + pw * 0.28, padL + pw * 0.72];
    var bw = zoom ? 72 : 34;
    DATA.yearly.forEach(function (row, idx) {
      var cx = centers[idx];
      var ux = cx - bw * 0.58, rx = cx + bw * 0.58;
      s.push('<rect x="' + (ux - bw / 2) + '" y="' + yOf(row.uTemp) + '" width="' + bw + '" height="' + (yOf(0) - yOf(row.uTemp)) + '" fill="#FEF08A" stroke="#9A3412" stroke-width="2"/>');
      s.push('<rect x="' + (rx - bw / 2) + '" y="' + yOf(row.rTemp) + '" width="' + bw + '" height="' + (yOf(0) - yOf(row.rTemp)) + '" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>');
      s.push(svgText(ux, yOf(row.uTemp) - (zoom ? 10 : 5), row.uTemp.toFixed(1) + "°", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#9A3412" }));
      s.push(svgText(rx, yOf(row.rTemp) - (zoom ? 10 : 5), row.rTemp.toFixed(1) + "°", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#1D4ED8" }));
      s.push(svgText(cx, padT + ph + (zoom ? 32 : 18), row.year + "년 3월", { anchor: "middle", size: fs, weight: 700, cls: cls }));
      var tDiff = (row.uTemp - row.rTemp).toFixed(1);
      var lDiff = (row.rMean - row.uMean).toFixed(1);
      if (zoom && pair) {
        s.push('<rect x="' + (cx - 120) + '" y="' + (padT - 8) + '" width="240" height="36" rx="4" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5"/>');
        s.push(svgText(cx, padT + 17, "기온 +" + tDiff + "°C ↔ 산란 " + lDiff + "일", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
      } else if (!zoom) {
        s.push(svgText(cx, padT + 6, "+" + tDiff + "°C", { anchor: "middle", size: 13, weight: 700, cls: cls, fill: "#B91C1C" }));
      }
    });
    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 2d 3월 평균 최저기온">' + s.join("") + '</svg>';
  }

  D42.drawFig2a = drawFig2a;
  D42.drawFig2b = drawFig2b;
  D42.drawFig2c = drawFig2c;
  D42.drawFig2d = drawFig2d;
  D42._svgText = svgText;
})(window);

(function (W) {
  "use strict";
  var D42 = W.D42;
  var DATA = D42.DATA;
  var svgText = D42._svgText;

  /* ===== Fig. 3a / 3b: Illuminance vs First Laying Date Scatter ===== */
  function drawFig3Scatter(zoom, mode) {
    // mode: "pooled" | "split" | "both"
    var reg = D42.calcFig3();
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 86 : 44, padR = zoom ? 32 : 14, padT = zoom ? 34 : 16, padB = zoom ? 62 : 28;
    var pw = w - padL - padR, ph = h - padT - padB;
    var maxX = 25, minY = 0, maxY = 20;
    function xOf(v) { return padL + (v / maxX) * pw; }
    function yOf(v) { return padT + ph - ((v - minY) / (maxY - minY)) * ph; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');
    // Y grid
    [0, 5, 10, 15, 20].forEach(function (v) {
      var y = yOf(v);
      s.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="' + (v === 0 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(padL - 8, y + (zoom ? 6 : 4), v === 0 ? "3/31" : "4/" + v, { anchor: "end", size: fs, cls: cls }));
    });
    // X grid
    [0, 5, 10, 15, 20, 25].forEach(function (v) {
      var x = xOf(v);
      s.push('<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (padT + ph) + '" stroke="' + (v === 0 ? "#111827" : "#F1F5F9") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(x, padT + ph + (zoom ? 28 : 16), v + (zoom ? " lx" : ""), { anchor: "middle", size: fs, cls: cls }));
    });

    // Empty middle gap highlight when split/both in zoom
    if (zoom && (mode === "split" || mode === "both")) {
      s.push('<rect x="' + xOf(3.8) + '" y="' + padT + '" width="' + (xOf(14.5) - xOf(3.8)) + '" height="' + ph + '" fill="#F8FAFC" stroke="#CBD5E1" stroke-dasharray="6 4"/>');
      s.push(svgText((xOf(3.8) + xOf(14.5)) / 2, padT + 30, "관측 공백 구간", { anchor: "middle", size: 18, weight: 700, fill: "#4B5563" }));
      s.push(svgText((xOf(3.8) + xOf(14.5)) / 2, padT + 56, "(3.4 ~ 14.9 lx)", { anchor: "middle", size: 18, fill: "#4B5563" }));
    }

    // Regression lines
    if (mode === "pooled" || mode === "both") {
      var y1 = reg.regAll.intercept + reg.regAll.slope * 1.0;
      var y2 = reg.regAll.intercept + reg.regAll.slope * 23.2;
      s.push('<line x1="' + xOf(1.0) + '" y1="' + yOf(y1) + '" x2="' + xOf(23.2) + '" y2="' + yOf(y2) + '" stroke="#B91C1C" stroke-width="' + (zoom ? 3 : 2) + '"' + (mode === "both" ? ' stroke-dasharray="8 5"' : "") + '/>');
    }
    if (mode === "split" || mode === "both") {
      var rY1 = reg.regR.intercept + reg.regR.slope * 1.1;
      var rY2 = reg.regR.intercept + reg.regR.slope * 3.5;
      s.push('<line x1="' + xOf(1.1) + '" y1="' + yOf(rY1) + '" x2="' + xOf(3.5) + '" y2="' + yOf(rY2) + '" stroke="#1D4ED8" stroke-width="' + (zoom ? 3.5 : 2.2) + '"/>');
      var uY1 = reg.regU.intercept + reg.regU.slope * 14.8;
      var uY2 = reg.regU.intercept + reg.regU.slope * 23.0;
      s.push('<line x1="' + xOf(14.8) + '" y1="' + yOf(uY1) + '" x2="' + xOf(23.0) + '" y2="' + yOf(uY2) + '" stroke="#9A3412" stroke-width="' + (zoom ? 3.5 : 2.2) + '"/>');
    }

    // Points
    DATA.scatterR.forEach(function (pt) {
      s.push('<circle cx="' + xOf(pt[0]).toFixed(1) + '" cy="' + yOf(pt[1]).toFixed(1) + '" r="' + (zoom ? 6.5 : 3.5) + '" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.2"/>');
    });
    DATA.urbanNests.forEach(function (n) {
      s.push('<circle cx="' + xOf(n.lux).toFixed(1) + '" cy="' + yOf(n.day).toFixed(1) + '" r="' + (zoom ? 6.5 : 3.5) + '" fill="' + (n.id === "U-04" ? "#B91C1C" : "#9A3412") + '" stroke="#FFFFFF" stroke-width="1.2"/>');
    });

    // Callout badges
    if (!zoom) {
      if (mode === "pooled") {
        s.push(svgText(w - 22, padT + 16, "전체 r = −0.67 (n=29)", { anchor: "end", size: 13, weight: 700, cls: cls, fill: "#B91C1C" }));
      } else {
        s.push(svgText(w - 20, padT + 16, "외곽 r=−0.08 · 도심 r=+0.16", { anchor: "end", size: 13, weight: 700, cls: cls, fill: "#1D4ED8" }));
      }
    } else {
      if (mode === "pooled") {
        s.push('<rect x="430" y="42" width="256" height="40" rx="4" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5"/>');
        s.push(svgText(558, 69, "전체 합산 r = −0.67 (n=29)", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
      } else if (mode === "split") {
        s.push('<rect x="406" y="42" width="280" height="68" rx="4" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.5"/>');
        s.push(svgText(546, 68, "외곽 내부 r = −0.08 (n=14)", { anchor: "middle", size: 18, weight: 700, fill: "#1D4ED8" }));
        s.push(svgText(546, 98, "도심 내부 r = +0.16 (n=15)", { anchor: "middle", size: 18, weight: 700, fill: "#9A3412" }));
      } else {
        s.push('<rect x="406" y="42" width="280" height="94" rx="4" fill="#FFF7ED" stroke="#9A3412" stroke-width="1.5"/>');
        s.push(svgText(546, 68, "전체 r = −0.67 (점선)", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
        s.push(svgText(546, 96, "외곽 r = −0.08 · 도심 r = +0.16", { anchor: "middle", size: 18, weight: 700, fill: "#111827" }));
        s.push(svgText(546, 124, "→ 두 집단 묶음 효과", { anchor: "middle", size: 18, weight: 700, fill: "#9A3412" }));
      }
    }
    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 3 산점도">' + s.join("") + '</svg>';
  }

  /* ===== Fig. 3c: Light Source Bar + Error Bars (Key Scene) ===== */
  function drawFig3c(zoom, opts) {
    var o = opts || {};
    var errMode = o.errMode || "se"; // "se" | "ci" | "sd"
    var showDots = !!o.showDots;
    var dropOutlier = !!o.dropOutlier;
    var st = D42.calcFig3c(dropOutlier);
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 90 : 44, padR = zoom ? 34 : 16, padT = zoom ? 44 : 20, padB = zoom ? 64 : 28;
    var pw = w - padL - padR, ph = h - padT - padB;
    var maxY = 18;
    function yOf(v) { return padT + ph - (v / maxY) * ph; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');

    [0, 4, 8, 12, 16].forEach(function (v) {
      var y = yOf(v);
      s.push('<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="' + (v === 0 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(padL - 10, y + (zoom ? 6 : 4), v === 0 ? "3/31" : "4/" + v, { anchor: "end", size: fs, cls: cls }));
    });
    s.push('<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + ph) + '" stroke="#111827" stroke-width="1.8"/>');

    var xL = padL + pw * (zoom ? 0.27 : 0.30), xN = padL + pw * (zoom ? 0.73 : 0.70);
    var bw = zoom ? 128 : 64;
    var eL = errMode === "ci" ? st.ledCiRaw : (errMode === "sd" ? st.ledSdRaw : st.ledSeRaw);
    var eN = errMode === "ci" ? st.naCiRaw : (errMode === "sd" ? st.naSdRaw : st.naSeRaw);

    // Overlap band in zoom when CI or SD overlaps
    var hiL = st.ledMeanRaw + eL, loN = st.naMeanRaw - eN;
    if (zoom && hiL > loN) {
      s.push('<rect x="' + (padL + 4) + '" y="' + yOf(hiL) + '" width="' + (pw - 8) + '" height="' + (yOf(loN) - yOf(hiL)) + '" fill="#FEE2E2" stroke="#B91C1C" stroke-width="1.5" stroke-dasharray="6 4"/>');
      var ovVal = (hiL - loN).toFixed(1);
      var ovPillY = Math.max(padT + 28, yOf(hiL) - 18);
      s.push('<rect x="' + (padL + pw / 2 - 84) + '" y="' + (ovPillY - 18) + '" width="168" height="32" rx="4" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1.5"/>');
      s.push(svgText(padL + pw / 2, ovPillY + 4, (errMode === "ci" ? "95% CI " : "구간 ") + ovVal + "일 겹침", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
    }

    // Bars
    s.push('<rect x="' + (xL - bw / 2) + '" y="' + yOf(st.ledMeanRaw) + '" width="' + bw + '" height="' + (yOf(0) - yOf(st.ledMeanRaw)) + '" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/>');
    s.push('<rect x="' + (xN - bw / 2) + '" y="' + yOf(st.naMeanRaw) + '" width="' + bw + '" height="' + (yOf(0) - yOf(st.naMeanRaw)) + '" fill="#FEF08A" stroke="#9A3412" stroke-width="2"/>');

    // Error bars
    function errBar(cx, m, err, col) {
      var y1 = yOf(Math.min(maxY - 0.3, m + err)), y2 = yOf(Math.max(0.2, m - err)), cap = zoom ? 22 : 10;
      s.push('<line x1="' + cx + '" y1="' + y1 + '" x2="' + cx + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="3"/>');
      s.push('<line x1="' + (cx - cap) + '" y1="' + y1 + '" x2="' + (cx + cap) + '" y2="' + y1 + '" stroke="' + col + '" stroke-width="3"/>');
      s.push('<line x1="' + (cx - cap) + '" y1="' + y2 + '" x2="' + (cx + cap) + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="3"/>');
    }
    errBar(xL, st.ledMeanRaw, eL, "#1D4ED8");
    errBar(xN, st.naMeanRaw, eN, "#9A3412");

    // Raw dots overlay
    if (showDots) {
      var ledIdx = 0, naIdx = 0;
      DATA.urbanNests.forEach(function (n) {
        if (dropOutlier && n.id === "U-04") { return; }
        var isL = n.light === "LED";
        var idx = isL ? ledIdx++ : naIdx++;
        var cx = (isL ? xL : xN) + ((idx % 3) - 1) * (zoom ? 24 : 10);
        var isOut = n.id === "U-04";
        s.push('<circle cx="' + cx + '" cy="' + yOf(n.day) + '" r="' + (zoom ? (isOut ? 8 : 6) : 3) + '" fill="' + (isOut ? "#B91C1C" : (isL ? "#1D4ED8" : "#9A3412")) + '" stroke="#FFFFFF" stroke-width="1.5"/>');
        if (zoom && isOut) {
          s.push('<rect x="' + (cx + 12) + '" y="' + (yOf(n.day) - 15) + '" width="108" height="28" rx="3" fill="#FEF2F2" stroke="#B91C1C" stroke-width="1"/>');
          s.push(svgText(cx + 66, yOf(n.day) + 5, "U-04 (4/2)", { anchor: "middle", size: 18, weight: 700, fill: "#B91C1C" }));
        }
      });
    }

    // Top significance bracket (paper's "*" vs crossed out)
    var brY = zoom ? padT + 6 : padT + 2;
    var brDrop = zoom ? 12 : 7;
    s.push('<path d="M ' + xL + ',' + (brY + brDrop) + ' L ' + xL + ',' + brY + ' L ' + xN + ',' + brY + ' L ' + xN + ',' + (brY + brDrop) + '" fill="none" stroke="#111827" stroke-width="1.8"/>');
    if (errMode === "se" && !dropOutlier) {
      s.push(svgText((xL + xN) / 2, brY - (zoom ? 8 : 4), zoom ? "논문 표기 * (근거 미흡)" : "논문 *", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#B91C1C" }));
    } else {
      s.push(svgText((xL + xN) / 2, brY - (zoom ? 8 : 4), zoom ? "유의하지 않음 (t=" + st.t + " < " + st.tCrit + ")" : "n.s.", { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#B91C1C" }));
    }

    // Value labels on crisp side pills outside error bars
    if (zoom) {
      s.push('<rect x="' + (xL - bw / 2 - 76) + '" y="' + (yOf(st.ledMeanRaw) - 15) + '" width="68" height="30" rx="4" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.2"/>');
      s.push(svgText(xL - bw / 2 - 42, yOf(st.ledMeanRaw) + 6, "4/" + st.ledMean, { anchor: "middle", size: 18, weight: 700, fill: "#1D4ED8" }));
      s.push('<rect x="' + (xN + bw / 2 + 8) + '" y="' + (yOf(st.naMeanRaw) - 15) + '" width="76" height="30" rx="4" fill="#FFF7ED" stroke="#9A3412" stroke-width="1.2"/>');
      s.push(svgText(xN + bw / 2 + 46, yOf(st.naMeanRaw) + 6, "4/" + st.naMean, { anchor: "middle", size: 18, weight: 700, fill: "#9A3412" }));
    } else {
      s.push(svgText(xL, yOf(Math.min(maxY - 0.3, st.ledMeanRaw + eL)) - 6, "4/" + st.ledMean, { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#1D4ED8" }));
      s.push(svgText(xN, yOf(Math.min(maxY - 0.3, st.naMeanRaw + eN)) - 6, "4/" + st.naMean, { anchor: "middle", size: fs, weight: 700, cls: cls, fill: "#9A3412" }));
    }

    s.push(svgText(xL, padT + ph + (zoom ? 34 : 18), zoom ? "백색 LED (n=" + st.nL + ")" : "LED (n=" + st.nL + ")", { anchor: "middle", size: fs, weight: 700, cls: cls }));
    s.push(svgText(xN, padT + ph + (zoom ? 34 : 18), zoom ? "황색 나트륨 (n=" + st.nN + ")" : "나트륨 (n=" + st.nN + ")", { anchor: "middle", size: fs, weight: 700, cls: cls }));

    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 3c 광원별 첫 산란일">' + s.join("") + '</svg>';
  }

  /* ===== Fig. 3d: Raw Individual Strip Plot (Outlier U-04) ===== */
  function drawFig3d(zoom, opts) {
    var o = opts || {};
    var dropOutlier = !!o.dropOutlier;
    var stAll = D42.calcFig3c(false);
    var stDrop = D42.calcFig3c(true);
    var st = dropOutlier ? stDrop : stAll;
    var w = zoom ? 730 : 348, h = zoom ? 468 : 182;
    var padL = zoom ? 132 : 58, padR = zoom ? 34 : 16, padT = zoom ? 36 : 16, padB = zoom ? 62 : 28;
    var pw = w - padL - padR, ph = h - padT - padB;
    var maxX = 16;
    function xOf(v) { return padL + (v / maxX) * pw; }
    var cls = zoom ? "" : "svg-tick";
    var fs = zoom ? 18 : 13;
    var s = [];
    s.push('<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#FFFFFF"/>');

    [0, 4, 8, 12, 16].forEach(function (v) {
      var x = xOf(v);
      s.push('<line x1="' + x + '" y1="' + padT + '" x2="' + x + '" y2="' + (padT + ph) + '" stroke="' + (v === 0 ? "#111827" : "#E2E8F0") + '" stroke-width="' + (v === 0 ? 1.8 : 1) + '"/>');
      s.push(svgText(x, padT + ph + (zoom ? 28 : 16), v === 0 ? "3/31" : "4/" + v, { anchor: "middle", size: fs, cls: cls }));
    });
    s.push('<line x1="' + padL + '" y1="' + (padT + ph) + '" x2="' + (w - padR) + '" y2="' + (padT + ph) + '" stroke="#111827" stroke-width="1.8"/>');

    var yL = padT + ph * 0.30, yN = padT + ph * 0.72;
    s.push('<line x1="' + padL + '" y1="' + yL + '" x2="' + (w - padR) + '" y2="' + yL + '" stroke="#CBD5E1" stroke-dasharray="4 4"/>');
    s.push('<line x1="' + padL + '" y1="' + yN + '" x2="' + (w - padR) + '" y2="' + yN + '" stroke="#CBD5E1" stroke-dasharray="4 4"/>');
    s.push(svgText(padL - 10, yL + 6, zoom ? "LED (n=" + st.nL + ")" : "LED", { anchor: "end", size: fs, weight: 700, cls: cls, fill: "#1D4ED8" }));
    s.push(svgText(padL - 10, yN + 6, zoom ? "나트륨 (n=" + st.nN + ")" : "나트륨", { anchor: "end", size: fs, weight: 700, cls: cls, fill: "#9A3412" }));

    // Mean vertical markers
    s.push('<line x1="' + xOf(st.ledMeanRaw) + '" y1="' + (yL - (zoom ? 36 : 16)) + '" x2="' + xOf(st.ledMeanRaw) + '" y2="' + (yL + (zoom ? 36 : 16)) + '" stroke="#1D4ED8" stroke-width="3"/>');
    s.push('<line x1="' + xOf(st.naMeanRaw) + '" y1="' + (yN - (zoom ? 36 : 16)) + '" x2="' + xOf(st.naMeanRaw) + '" y2="' + (yN + (zoom ? 36 : 16)) + '" stroke="#9A3412" stroke-width="3"/>');

    // Plot nests
    var naTenCount = 0;
    DATA.urbanNests.forEach(function (n) {
      var isL = n.light === "LED";
      var isOut = n.id === "U-04";
      var cy = isL ? yL : yN;
      if (!isL && n.day === 10) { cy += (naTenCount++ === 0 ? -1 : 1) * (zoom ? 14 : 6); }
      if (isOut && dropOutlier) {
        s.push('<circle cx="' + xOf(n.day) + '" cy="' + cy + '" r="' + (zoom ? 9 : 4.5) + '" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2" stroke-dasharray="3 2"/>');
        if (zoom) {
          s.push(svgText(xOf(n.day) + 4, cy + 34, "U-04 제외됨", { anchor: "start", size: 18, weight: 700, fill: "#4B5563" }));
        }
      } else {
        s.push('<circle cx="' + xOf(n.day) + '" cy="' + cy + '" r="' + (zoom ? (isOut ? 10 : 7) : (isOut ? 5 : 3.5)) + '" fill="' + (isOut ? "#B91C1C" : (isL ? "#1D4ED8" : "#9A3412")) + '" stroke="#FFFFFF" stroke-width="1.5"/>');
        if (isOut) {
          s.push(svgText(xOf(n.day) + (zoom ? 4 : 2), cy - (zoom ? 18 : 10), zoom ? "극단값 U-04 (4/2)" : "U-04", { anchor: "start", size: fs, weight: 700, cls: cls, fill: "#B91C1C" }));
        }
      }
    });

    if (zoom) {
      s.push(svgText(xOf(st.ledMeanRaw), yL - 44, "평균 4/" + st.ledMean, { anchor: "middle", size: 18, weight: 700, fill: "#1D4ED8" }));
      s.push(svgText(xOf(st.naMeanRaw), yN - 44, "평균 4/" + st.naMean, { anchor: "middle", size: 18, weight: 700, fill: "#9A3412" }));
      s.push('<rect x="438" y="28" width="252" height="40" rx="4" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.5"/>');
      s.push(svgText(564, 55, "평균 차이: " + st.diff + "일 (t=" + st.t + ")", { anchor: "middle", size: 18, weight: 700, fill: "#1D4ED8" }));
    }
    return '<svg class="' + (zoom ? "zoom-svg" : "mini-svg") + '" viewBox="0 0 ' + w + ' ' + h + '" aria-label="Fig 3d 개별 둥지 분포">' + s.join("") + '</svg>';
  }

  /* ===== DOM Helpers & Audit Probes ===== */
  function applyStamp(el, val, pop) {
    if (!el) { return; }
    el.textContent = D42.stampLabel(val);
    el.classList.remove("st-support", "st-weak", "st-none", "st-pop");
    var c = D42.stampClass(val);
    if (c) { el.classList.add(c); }
    if (pop && c && !(W.PH && PH.still && PH.still())) {
      void el.offsetWidth;
      el.classList.add("st-pop");
    }
  }

  function isKitNode(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var id = cur.id || "";
      var cn = typeof cur.className === "string" ? cur.className : (cur.className && cur.className.baseVal) || "";
      if (id.indexOf("ph-") === 0 || id.indexOf("ih") === 0 || cn.indexOf("ph-dock") >= 0 || cn.indexOf("ph-ring") >= 0 || cn.indexOf("ph-pick") >= 0) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function isExemptSmall(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.classList && (cur.classList.contains("decor-meta") || cur.classList.contains("svg-tick") || cur.classList.contains("svg-mini"))) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function isVisible(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var cs = W.getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { return false; }
      cur = cur.parentNode;
    }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function countSmallText() {
    var all = document.body.querySelectorAll("*");
    var bad = 0, i, el, hasText, ch, j;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (isKitNode(el) || isExemptSmall(el) || !isVisible(el)) { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        ch = el.childNodes[j];
        if (ch.nodeType === 3 && ch.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      var sz = parseFloat(W.getComputedStyle(el).fontSize);
      if (sz < 17.5) { bad++; }
    }
    return bad;
  }

  function checkOverflow() {
    var bad = 0;
    if (document.documentElement.scrollWidth > 1280) { bad++; }
    if (document.documentElement.scrollHeight > 720) { bad++; }
    var boxes = document.querySelectorAll(".chk-box");
    for (var i = 0; i < boxes.length; i++) {
      var el = boxes[i];
      if (!isVisible(el)) { continue; }
      if (el.scrollHeight > el.clientHeight + 2) { bad++; }
      if (el.scrollWidth > el.clientWidth + 2) { bad++; }
      var r = el.getBoundingClientRect();
      if (r.right > 1281 || r.bottom > 721 || r.left < -1 || r.top < -1) { bad++; }
    }
    return bad;
  }

  function checkOverlap(pairs) {
    var hits = 0, i;
    for (i = 0; i < pairs.length; i++) {
      var a = document.querySelector(pairs[i][0]);
      var b = document.querySelector(pairs[i][1]);
      if (!a || !b || !isVisible(a) || !isVisible(b)) { continue; }
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      if (!(ra.right <= rb.left + 1 || rb.right <= ra.left + 1 || ra.bottom <= rb.top + 1 || rb.bottom <= ra.top + 1)) {
        hits++;
      }
    }
    return hits;
  }

  D42.drawFig3a = function (zoom, mode) { return drawFig3Scatter(zoom, mode || "pooled"); };
  D42.drawFig3b = function (zoom, mode) { return drawFig3Scatter(zoom, mode || "split"); };
  D42.drawFig3c = drawFig3c;
  D42.drawFig3d = drawFig3d;
  D42.applyStamp = applyStamp;
  D42.countSmallText = countSmallText;
  D42.checkOverflow = checkOverflow;
  D42.checkOverlap = checkOverlap;
})(window);
