(function () {
  var NS = "d058.";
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

  var COL_X = [88, 294, 500, 706, 912, 1112];
  var ROW_Y = [84, 152, 220, 288, 356, 424];
  var SEM_LIST = ["1-1", "1-2", "2-1", "2-2", "3-1", "3-2"];
  var SEM_LABELS = ["1-1 공통", "1-2 공통", "2-1 선택", "2-2 선택", "3-1 선택", "3-2 선택"];
  var SEM_FULL = { "2-1": "2학년 1학기", "2-2": "2학년 2학기", "3-1": "3학년 1학기", "3-2": "3학년 2학기" };

  var STATIONS = [
    { id: "s01", col: 0, row: 0, sem: "1-1", name: "공통국어1", cat: "공통", cr: 4, note: "1학년 전원 이수 국어 기초" },
    { id: "s02", col: 0, row: 1, sem: "1-1", name: "공통영어1", cat: "공통", cr: 4, note: "1학년 전원 이수 영어 기초" },
    { id: "s03", col: 0, row: 2, sem: "1-1", name: "통합사회1", cat: "공통", cr: 4, note: "사회·윤리·지리 통합 기초" },
    { id: "s04", col: 0, row: 3, sem: "1-1", name: "공통수학1", cat: "공통", cr: 4, note: "다항식·방정식·경우의 수" },
    { id: "s05", col: 0, row: 4, sem: "1-1", name: "통합과학1", cat: "공통", cr: 4, note: "물리·화학·생명·지구 기초" },
    { id: "s06", col: 0, row: 5, sem: "1-1", name: "한국사1", cat: "공통", cr: 3, note: "전근대 한국사 기본 이수" },

    { id: "s07", col: 1, row: 0, sem: "1-2", name: "공통국어2", cat: "공통", cr: 4, note: "읽기와 쓰기 기본 역량" },
    { id: "s08", col: 1, row: 1, sem: "1-2", name: "공통영어2", cat: "공통", cr: 4, note: "의사소통과 독해 기본" },
    { id: "s09", col: 1, row: 2, sem: "1-2", name: "통합사회2", cat: "공통", cr: 4, note: "경제·정치·인권 기초" },
    { id: "s10", col: 1, row: 3, sem: "1-2", name: "공통수학2", cat: "공통", cr: 4, note: "도형·집합·함수 기초" },
    { id: "s11", col: 1, row: 4, sem: "1-2", name: "통합과학2", cat: "공통", cr: 4, note: "변화와 다양성·생태계" },
    { id: "s12", col: 1, row: 5, sem: "1-2", name: "한국사2", cat: "공통", cr: 3, note: "근현대 한국사 기본 이수" },

    { id: "s13", col: 2, row: 0, sem: "2-1", name: "문학", cat: "일반", cr: 4, note: "갈래별 작품 해석과 비평" },
    { id: "s14", col: 2, row: 1, sem: "2-1", name: "영어Ⅰ", cat: "일반", cr: 4, note: "지문 구조 파악과 어휘 확장" },
    { id: "s15", col: 2, row: 2, sem: "2-1", name: "사회와 문화", cat: "일반", cr: 4, note: "사회 현상 탐구와 자료 해석" },
    { id: "s16", col: 2, row: 3, sem: "2-1", name: "대수", cat: "일반", cr: 4, note: "지수·로그·삼각함수·수열" },
    { id: "s17", col: 2, row: 4, sem: "2-1", name: "생명과학", cat: "일반", cr: 4, note: "인체 항상성·유전·생태 원리" },
    { id: "s18", col: 2, row: 5, sem: "2-1", name: "정보", cat: "일반", cr: 3, note: "알고리즘 설계와 프로그래밍" },

    { id: "s19", col: 3, row: 0, sem: "2-2", name: "독서와 작문", cat: "일반", cr: 4, note: "비문학 논증 읽기와 글쓰기" },
    { id: "s20", col: 3, row: 1, sem: "2-2", name: "영어 독해", cat: "일반", cr: 4, note: "학술·시사 지문 정밀 독해" },
    { id: "s21", col: 3, row: 2, sem: "2-2", name: "경제", cat: "일반", cr: 4, note: "시장 원리·금융·거시 지표" },
    { id: "s22", col: 3, row: 3, sem: "2-2", name: "미적분Ⅰ", cat: "일반", cr: 4, note: "극한·미분·적분 핵심 개념" },
    { id: "s23", col: 3, row: 4, sem: "2-2", name: "화학", cat: "일반", cr: 4, note: "물질 구조·반응식·산과 염기" },
    { id: "s24", col: 3, row: 5, sem: "2-2", name: "물리학", cat: "일반", cr: 4, note: "운동 법칙·전자기·파동 기초" },

    { id: "s25", col: 4, row: 0, sem: "3-1", name: "화법과 언어", cat: "일반", cr: 3, note: "발표·토론과 국어 문법 체계" },
    { id: "s26", col: 4, row: 1, sem: "3-1", name: "세계사", cat: "진로", cr: 3, note: "문명 교류와 현대 세계 형성" },
    { id: "s27", col: 4, row: 2, sem: "3-1", name: "정치와 법", cat: "진로", cr: 3, note: "헌법·입법 과정과 분쟁 해결" },
    { id: "s28", col: 4, row: 3, sem: "3-1", name: "확률과 통계", cat: "일반", cr: 4, note: "경우의 수·확률 분포·통계 추정" },
    { id: "s29", col: 4, row: 4, sem: "3-1", name: "역학과 에너지", cat: "진로", cr: 3, note: "힘의 평형·열역학 심화 탐구" },
    { id: "s30", col: 4, row: 5, sem: "3-1", name: "AI 기초", cat: "진로", cr: 3, note: "기계학습 원리와 데이터 분류" },

    { id: "s31", col: 5, row: 0, sem: "3-2", name: "윤리와 사상", cat: "진로", cr: 3, note: "동서양 사상과 사회 윤리" },
    { id: "s32", col: 5, row: 1, sem: "3-2", name: "국제 관계", cat: "융합", cr: 3, note: "외교·무역·글로벌 이슈 탐구" },
    { id: "s33", col: 5, row: 2, sem: "3-2", name: "심리학", cat: "융합", cr: 3, note: "인간 발달·인지·상담 기초" },
    { id: "s34", col: 5, row: 3, sem: "3-2", name: "미적분Ⅱ", cat: "진로", cr: 4, note: "초월함수 미적분 심화 응용" },
    { id: "s35", col: 5, row: 4, sem: "3-2", name: "보건과 생활", cat: "융합", cr: 3, note: "건강 관리·감염 예방·돌봄 이해" },
    { id: "s36", col: 5, row: 5, sem: "3-2", name: "데이터 과학", cat: "융합", cr: 3, note: "표·시각화·통계 모델 실습" }
  ];

  var ST_MAP = {};
  STATIONS.forEach(function (st) {
    st.x = COL_X[st.col];
    st.y = ROW_Y[st.row];
    ST_MAP[st.id] = st;
  });

  var LINES = [
    { id: "L1", num: 1, name: "인문·어문", color: "#FF8A3D", main: ["s07", "s13", "s19", "s26", "s31"], sub: ["s08", "s14", "s20", "s28", "s32"] },
    { id: "L2", num: 2, name: "사회·법정", color: "#2ED573", main: ["s09", "s15", "s21", "s27", "s32"], sub: ["s07", "s13", "s19", "s28", "s31"] },
    { id: "L3", num: 3, name: "경영·경제", color: "#FFD43B", main: ["s10", "s16", "s21", "s28", "s36"], sub: ["s08", "s14", "s22", "s27", "s32"] },
    { id: "L4", num: 4, name: "교육·심리", color: "#F783AC", main: ["s07", "s13", "s19", "s25", "s31"], sub: ["s09", "s15", "s20", "s28", "s33"] },
    { id: "L5", num: 5, name: "자연·수리", color: "#A78BFA", main: ["s10", "s16", "s22", "s28", "s34"], sub: ["s11", "s17", "s23", "s29", "s36"] },
    { id: "L6", num: 6, name: "공학·전자", color: "#A3E635", main: ["s10", "s16", "s22", "s29", "s34"], sub: ["s08", "s14", "s24", "s28", "s36"] },
    { id: "L7", num: 7, name: "컴퓨터·AI", color: "#22D3EE", main: ["s10", "s16", "s22", "s28", "s34"], sub: ["s11", "s18", "s20", "s30", "s36"] },
    { id: "L8", num: 8, name: "간호·보건", color: "#FF6B6B", main: ["s11", "s17", "s23", "s28", "s35"], sub: ["s10", "s16", "s20", "s25", "s33"] }
  ];

  var LINE_MAP = {};
  LINES.forEach(function (ln) {
    var set = {};
    var arr = [];
    ln.main.slice(1).concat(ln.sub.slice(1)).forEach(function (id) {
      if (!set[id]) { set[id] = true; arr.push(id); }
    });
    arr.sort(function (a, b) { return STATIONS.indexOf(ST_MAP[a]) - STATIONS.indexOf(ST_MAP[b]); });
    ln.stations = arr;
    ln.credits = arr.reduce(function (acc, id) { return acc + ST_MAP[id].cr; }, 0);
    LINE_MAP[ln.id] = ln;
  });

  var SCHEDULES = [
    { when: "5월 20일", title: "1차 수요 조사", short: "개설 과목 산정", detail: "희망 과목을 가신청하는 단계입니다. 이 결과를 바탕으로 학교가 내년 개설 과목과 반 수를 정하며, 나중에 바꿀 수 있습니다." },
    { when: "7월 10일", title: "2차 확정 신청", short: "개설 목록 본 선택", detail: "1차 수요 조사로 확정된 개설 과목표에서 본인 시간표를 고릅니다. 진로가 바뀌었다면 1차와 다르게 신청해도 됩니다." },
    { when: "10월 15일", title: "1차 변경 기간", short: "반 편성 전 조정", detail: "여름방학 탐색과 상담을 거친 뒤 반 편성 전에 선택 과목을 바꿀 수 있는 공식 조정 기간입니다." },
    { when: "다음 해 3월 첫 주", title: "최종 정정", short: "수업 확인 후 마지막 조정", detail: "개학 첫 주 오리엔테이션과 첫 수업을 들어 본 뒤, 수강 인원 여유가 있는 과목으로 마지막 정정을 신청할 수 있습니다." }
  ];

  function overlap(idA, idB) {
    var la = LINE_MAP[idA], lb = LINE_MAP[idB];
    if (!la || !lb) { return { ids: [], credits: 0, splitSem: "", bySem: {} }; }
    var mapB = {};
    lb.stations.forEach(function (s) { mapB[s] = true; });
    var ids = la.stations.filter(function (s) { return !!mapB[s]; });
    var credits = ids.reduce(function (acc, id) { return acc + ST_MAP[id].cr; }, 0);
    var bySem = { "2-1": [], "2-2": [], "3-1": [], "3-2": [] };
    ids.forEach(function (id) { bySem[ST_MAP[id].sem].push(id); });
    var splitSem = "네 학기 모두 겹침";
    var order = ["2-1", "2-2", "3-1", "3-2"];
    for (var i = 0; i < order.length; i++) {
      if (bySem[order[i]].length === 0) {
        splitSem = SEM_FULL[order[i]];
        break;
      }
    }
    return { ids: ids, credits: credits, splitSem: splitSem, bySem: bySem };
  }

  function zeroOverlapPairs() {
    var z = 0;
    for (var i = 0; i < LINES.length; i++) {
      for (var j = i + 1; j < LINES.length; j++) {
        if (overlap(LINES[i].id, LINES[j].id).ids.length === 0) { z++; }
      }
    }
    return z;
  }

  function hubs() {
    var counts = {};
    var bySt = {};
    STATIONS.forEach(function (st) {
      if (st.col >= 2) { counts[st.id] = 0; bySt[st.id] = []; }
    });
    LINES.forEach(function (ln) {
      ln.stations.forEach(function (id) {
        counts[id] = (counts[id] || 0) + 1;
        bySt[id].push(ln.id);
      });
    });
    var electives = STATIONS.filter(function (st) { return st.col >= 2; });
    var hub4 = electives.filter(function (st) { return counts[st.id] >= 4; }).map(function (st) { return st.id; });
    var s21 = electives.filter(function (st) { return st.sem === "2-1"; }).sort(function (a, b) {
      return counts[b.id] - counts[a.id] || a.row - b.row;
    });
    var top21 = s21.slice(0, 3).map(function (st) { return st.id; });
    return { counts: counts, bySt: bySt, hub4: hub4, top21: top21 };
  }

  function octiPath(stIds, dy) {
    var d = "";
    for (var i = 0; i < stIds.length; i++) {
      var cur = ST_MAP[stIds[i]];
      var cx = cur.x;
      var cy = cur.y + dy;
      if (i === 0) {
        d += "M " + cx + " " + cy;
      } else {
        var prev = ST_MAP[stIds[i - 1]];
        var px = prev.x;
        var py = prev.y + dy;
        if (Math.abs(cy - py) < 0.5) {
          d += " L " + cx + " " + cy;
        } else {
          var midX = (px + cx) / 2;
          var bend = Math.min((cx - px) * 0.36, Math.abs(cy - py) * 0.45);
          d += " L " + (midX - bend).toFixed(1) + " " + py.toFixed(1);
          d += " L " + (midX + bend).toFixed(1) + " " + cy.toFixed(1);
          d += " L " + cx + " " + cy;
        }
      }
    }
    return d;
  }

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  function renderMap(svg, opts) {
    opts = opts || {};
    var mode = opts.mode || "overview";
    var activeLines = opts.activeLines || [];
    var activeSet = {};
    activeLines.forEach(function (id, idx) { activeSet[id] = idx; });
    var catFilter = opts.catFilter || "all";
    var hubMode = opts.hubMode || "all";
    var focusSt = opts.focusSt || "";
    var animate = !!opts.animate && !(window.PH && PH.still && PH.still());
    var onStation = opts.onStation || null;

    var hubInfo = hubs();
    var pairOvSet = {};
    if (mode === "pair" && activeLines.length === 2) {
      overlap(activeLines[0], activeLines[1]).ids.forEach(function (id) { pairOvSet[id] = true; });
    }

    var activeStLines = {};
    activeLines.forEach(function (lid) {
      var ln = LINE_MAP[lid];
      if (!ln) { return; }
      ln.stations.forEach(function (sid) {
        if (!activeStLines[sid]) { activeStLines[sid] = []; }
        activeStLines[sid].push(ln);
      });
    });

    while (svg.firstChild) { svg.removeChild(svg.firstChild); }

    /* Semester header band & divider */
    svgEl("rect", { x: 0, y: 0, width: 1200, height: 38, fill: "#111B2B" }, svg);
    svgEl("line", { x1: 0, y1: 38, x2: 1200, y2: 38, stroke: "#24344D", "stroke-width": 1.5 }, svg);
    svgEl("line", { x1: 397, y1: 38, x2: 397, y2: 454, stroke: "#3A4E6E", "stroke-width": 1.5, "stroke-dasharray": "6 6" }, svg);

    for (var c = 0; c < 6; c++) {
      var tx = svgEl("text", { x: COL_X[c], y: 25, class: "sem-head" }, svg);
      tx.textContent = SEM_LABELS[c];
    }

    /* Common trunk rails (1-1 -> 1-2) */
    var gBase = svgEl("g", { class: "layer-base" }, svg);
    for (var r = 0; r < 6; r++) {
      svgEl("line", { x1: COL_X[0], y1: ROW_Y[r], x2: COL_X[1], y2: ROW_Y[r], stroke: "#354966", "stroke-width": 4 }, gBase);
      svgEl("line", { x1: COL_X[1], y1: ROW_Y[r], x2: COL_X[5], y2: ROW_Y[r], class: "rail-base" }, gBase);
    }

    /* Dim inactive lines */
    var gDim = svgEl("g", { class: "layer-dim" }, svg);
    var gAct = svgEl("g", { class: "layer-act" }, svg);

    LINES.forEach(function (ln, idx) {
      var isOn = mode === "all" || Object.prototype.hasOwnProperty.call(activeSet, ln.id);
      if (mode === "overview") { isOn = false; }
      var dy = 0;
      if (mode === "all") {
        dy = (idx - 3.5) * 2.1;
      } else if (mode === "pair" && isOn && activeLines.length === 2) {
        dy = activeSet[ln.id] === 0 ? -4.5 : 4.5;
      } else if (!isOn) {
        dy = (idx - 3.5) * 1.4;
      }

      var target = isOn ? gAct : gDim;
      var cls = isOn ? ("rail-active" + (mode === "all" ? " rail-all" : "") + (animate ? " rail-anim" : "")) : "rail-dim";
      var strokeCol = isOn ? ln.color : (mode === "overview" ? "#263752" : "#1D2A40");

      [ln.main, ln.sub].forEach(function (branch) {
        var p = svgEl("path", {
          d: octiPath(branch, dy),
          class: cls,
          stroke: strokeCol,
          pathLength: "1"
        }, target);
        if (isOn) { p.setAttribute("data-line", ln.id); }
      });
    });

    /* Stations layer */
    var gSt = svgEl("g", { class: "layer-st" }, svg);
    var catColor = { "공통": "#C3D0E5", "일반": "#38BDF8", "진로": "#A78BFA", "융합": "#FFD43B" };

    STATIONS.forEach(function (st) {
      var g = svgEl("g", { class: "st", "data-st": st.id, transform: "translate(" + st.x + "," + st.y + ")" }, gSt);
      var lns = activeStLines[st.id] || [];
      var hCnt = hubInfo.counts[st.id] || 0;
      var isHub4 = hubInfo.hub4.indexOf(st.id) >= 0;
      var isTop21 = hubInfo.top21.indexOf(st.id) >= 0;

      var lblCls = "st-label is-dim";
      if (mode === "overview") {
        var matchCat = (catFilter === "all" || st.cat === catFilter);
        lblCls = matchCat ? "st-label is-on" : "st-label is-dim";
        var cc = matchCat ? catColor[st.cat] : "#33445E";
        svgEl("circle", { r: matchCat ? 9.5 : 6, fill: "#0A111C", stroke: cc, "stroke-width": matchCat ? 4 : 2.5 }, g);
        if (matchCat) { svgEl("circle", { r: 3.5, fill: cc }, g); }
      } else if (mode === "single") {
        if (st.col < 2) {
          lblCls = "st-label is-mid";
          svgEl("circle", { r: 6.5, fill: "#1B283D", stroke: "#5B7191", "stroke-width": 2.5 }, g);
        } else if (lns.length > 0) {
          lblCls = "st-label is-on";
          var c1 = lns[0].color;
          svgEl("circle", { r: focusSt === st.id ? 13 : 10, fill: "#FFFFFF", stroke: c1, "stroke-width": 4.5 }, g);
          if (focusSt === st.id) {
            svgEl("circle", { r: 4.5, fill: "#0D1522" }, g);
          }
        } else {
          lblCls = "st-label is-dim";
          svgEl("circle", { r: 5.5, fill: "#0A111C", stroke: "#31425C", "stroke-width": 2 }, g);
        }
      } else if (mode === "pair") {
        if (st.col < 2) {
          lblCls = "st-label is-mid";
          svgEl("circle", { r: 6, fill: "#1B283D", stroke: "#5B7191", "stroke-width": 2.5 }, g);
        } else if (pairOvSet[st.id]) {
          g.setAttribute("class", "st is-overlap");
          lblCls = "st-label is-xl";
          svgEl("circle", { r: 14, fill: "#FFFFFF", stroke: "#FFD43B", "stroke-width": 4.5 }, g);
          svgEl("circle", { r: 5, fill: "#0D1522" }, g);
        } else if (lns.length === 1) {
          lblCls = "st-label is-mid";
          svgEl("circle", { r: 7.5, fill: "#0A111C", stroke: lns[0].color, "stroke-width": 3.5 }, g);
        } else {
          lblCls = "st-label is-dim";
          svgEl("circle", { r: 5, fill: "#0A111C", stroke: "#31425C", "stroke-width": 2 }, g);
        }
      } else if (mode === "all") {
        if (st.col < 2) {
          lblCls = "st-label is-dim";
          svgEl("circle", { r: 6, fill: "#1B283D", stroke: "#4B607E", "stroke-width": 2 }, g);
        } else {
          var isFocused = (hubMode === "all" && hCnt >= 3) || (hubMode === "hub4" && isHub4) || (hubMode === "start21" && isTop21);
          if ((hubMode === "hub4" && isHub4) || (hubMode === "start21" && isTop21)) {
            g.setAttribute("class", "st is-hub-focus");
          }
          var rad = hCnt >= 8 ? 15.5 : (hCnt >= 4 ? 13 : (hCnt >= 3 ? 11 : 6.5));
          if (hubMode !== "all" && !isFocused) {
            lblCls = "st-label is-dim";
            svgEl("circle", { r: 5.5, fill: "#0A111C", stroke: "#32445E", "stroke-width": 2 }, g);
          } else if (isFocused) {
            lblCls = hCnt >= 4 || hubMode !== "all" ? "st-label is-xl" : "st-label is-on";
            svgEl("circle", { r: rad, fill: "#FFFFFF", stroke: "#FFD43B", "stroke-width": 4 }, g);
            var hn = svgEl("text", { x: 0, y: 0, class: "hub-num" }, g);
            hn.textContent = String(hCnt);
          } else {
            lblCls = "st-label is-mid";
            svgEl("circle", { r: rad, fill: "#0A111C", stroke: "#6E85A6", "stroke-width": 2.5 }, g);
          }
        }
      }

      var lb = svgEl("text", { x: 0, y: -22, class: lblCls }, g);
      lb.textContent = st.name;

      if (onStation) {
        g.addEventListener("click", function () { onStation(st); });
      }
    });
  }

  function noOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function smallTextCount() {
    var bad = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest && el.closest(".ph-noedit, .ph-dock, .ph-picker, .ph-pen-bar, .ph-edit-bar, .ph-toast, .ph-zoom-overlay, [data-ph-ui]")) { continue; }
      if (el.classList && (el.classList.contains("badge-num") || el.classList.contains("hub-num"))) { continue; }
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "script" || tag === "style" || tag === "input") { continue; }
      var hasText = false;
      for (var n = 0; n < el.childNodes.length; n++) {
        if (el.childNodes[n].nodeType === 3 && el.childNodes[n].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function mapLabelOverlaps(sel) {
    var root = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!root) { return -1; }
    var labels = root.querySelectorAll(".st-label");
    var rects = [];
    for (var i = 0; i < labels.length; i++) {
      rects.push(labels[i].getBoundingClientRect());
    }
    var cnt = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (!(r1.right <= r2.left || r2.right <= r1.left || r1.bottom <= r2.top || r2.bottom <= r1.top)) {
          cnt++;
        }
      }
    }
    return cnt;
  }

  window.D58 = {
    DATA: {
      colX: COL_X,
      rowY: ROW_Y,
      semList: SEM_LIST,
      semFull: SEM_FULL,
      stations: STATIONS,
      stMap: ST_MAP,
      lines: LINES,
      lineMap: LINE_MAP,
      schedules: SCHEDULES
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    overlap: overlap,
    zeroOverlapPairs: zeroOverlapPairs,
    hubs: hubs,
    renderMap: renderMap,
    noOverflow: noOverflow,
    smallTextCount: smallTextCount,
    mapLabelOverlaps: mapLabelOverlaps,
    probe: function () { return ""; },
    zero: function () { },
    inject: function () { }
  };
})();
