/* 덱 057 공통 자료·배정 규칙·저장·확인 도우미 */
(function () {
  var NS = "d057.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {}
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) {}
  }

  var FAMILIES = [
    { id: 1, num: "01", name: "강민준" },
    { id: 2, num: "02", name: "고서연" },
    { id: 3, num: "03", name: "권하준" },
    { id: 4, num: "04", name: "김도윤" },
    { id: 5, num: "05", name: "김서아" },
    { id: 6, num: "06", name: "남시우" },
    { id: 7, num: "07", name: "노지안" },
    { id: 8, num: "08", name: "류예린" },
    { id: 9, num: "09", name: "문도현" },
    { id: 10, num: "10", name: "박지호" },
    { id: 11, num: "11", name: "백채원" },
    { id: 12, num: "12", name: "서준서" },
    { id: 13, num: "13", name: "송아윤" },
    { id: 14, num: "14", name: "신유진" },
    { id: 15, num: "15", name: "안태양" },
    { id: 16, num: "16", name: "오다은" },
    { id: 17, num: "17", name: "유건우" },
    { id: 18, num: "18", name: "정하은" },
    { id: 19, num: "19", name: "조민서" },
    { id: 20, num: "20", name: "최우진" },
    { id: 21, num: "21", name: "한소율" },
    { id: 22, num: "22", name: "황시현" }
  ];

  var DOWS = ["월", "화", "수", "목", "금"];

  var SLOTS = [
    { idx: 0, week: 1, dow: 0, date: "4/5", holiday: false },
    { idx: 1, week: 1, dow: 1, date: "4/6", holiday: false },
    { idx: 2, week: 1, dow: 2, date: "4/7", holiday: false },
    { idx: 3, week: 1, dow: 3, date: "4/8", holiday: false },
    { idx: 4, week: 1, dow: 4, date: "4/9", holiday: false },
    { idx: 5, week: 2, dow: 0, date: "4/12", holiday: false },
    { idx: 6, week: 2, dow: 1, date: "4/13", holiday: false },
    { idx: 7, week: 2, dow: 2, date: "4/14", holiday: false },
    { idx: 8, week: 2, dow: 3, date: "4/15", holiday: false },
    { idx: 9, week: 2, dow: 4, date: "4/16", holiday: false },
    { idx: 10, week: 3, dow: 0, date: "4/19", holiday: false },
    { idx: 11, week: 3, dow: 1, date: "4/20", holiday: false },
    { idx: 12, week: 3, dow: 2, date: "4/21", holiday: false },
    { idx: 13, week: 3, dow: 3, date: "4/22", holiday: false },
    { idx: 14, week: 3, dow: 4, date: "4/23", holiday: false },
    { idx: 15, week: 4, dow: 0, date: "4/26", holiday: false },
    { idx: 16, week: 4, dow: 1, date: "4/27", holiday: false },
    { idx: 17, week: 4, dow: 2, date: "4/28", holiday: false },
    { idx: 18, week: 4, dow: 3, date: "4/29", holiday: false },
    { idx: 19, week: 4, dow: 4, date: "4/30", holiday: false },
    { idx: 20, week: 5, dow: 0, date: "5/3", holiday: false },
    { idx: 21, week: 5, dow: 1, date: "5/4", holiday: false },
    { idx: 22, week: 5, dow: 2, date: "5/5", holiday: true, label: "어린이날" },
    { idx: 23, week: 5, dow: 3, date: "5/6", holiday: false },
    { idx: 24, week: 5, dow: 4, date: "5/7", holiday: false }
  ];

  var PRINCIPLES = [
    {
      code: "가",
      title: "가. 아침 10분은 모두 함께 책을 폅니다",
      school: "8시 45분부터 10분 동안 담임도 아이들과 나란히 앉아 책을 읽습니다. 글밥이 적은 책도 괜찮습니다.",
      home: "가방에 아이가 직접 고른 책 한 권만 늘 넣어 주세요."
    },
    {
      code: "나",
      title: "나. 숙제는 교실에서 끝내고 집에서는 쉽니다",
      school: "배운 날의 익힘책과 공책 정리는 6교시 전 15분 동안 교실에서 마칩니다. 모르는 문제는 바로 짚어 줍니다.",
      home: "집에서는 그날 알림장에 적힌 준비물 한 가지만 함께 확인해 주세요."
    },
    {
      code: "다",
      title: "다. 친구와 다툼이 생기면 그날 안에 풀어 줍니다",
      school: "크고 작은 다툼이 있으면 하교 전에 두 아이 이야기를 끝까지 듣고, 필요하면 당일 오후에 부모님께 먼저 전화드립니다.",
      home: "집에서 아이가 속상해하는 일이 보이면 망설이지 말고 알림장 쪽지로 알려 주세요."
    }
  ];

  var CAL_EVENTS = {
    meeting: {
      key: "meeting", month: 3, dateText: "3월 18일 (목)", kind: "주요",
      title: "학부모 총회",
      prep: "오후 3시 30분 3학년 2반 교실. 오늘 이 자리에서 교통 봉사 날짜와 학급 역할을 확정합니다."
    },
    consult: {
      key: "consult", month: 3, dateText: "3월 29일 (월) ~ 4월 2일 (금)", kind: "주요",
      title: "1학기 학부모 상담 주간",
      prep: "3월 23일까지 알림장 신청서에 대면·전화 중 편한 방식을 골라 보내 주세요. 1가정당 15분씩 진행합니다."
    },
    duty: {
      key: "duty", month: 4, dateText: "4월 5일 (월) ~ 5월 7일 (금)", kind: "봉사",
      title: "3-2반 등굣길 교통 봉사",
      prep: "3장에서 나눈 날짜에 오전 8시 20분까지 정문 횡단보도로 오시면 됩니다. 형광 조끼와 깃발은 배움터지킴이실에 있습니다."
    },
    science: {
      key: "science", month: 4, dateText: "4월 21일 (수)", kind: "학급",
      title: "과학의 날 체험 수업",
      prep: "교실 안에서 진행합니다. 별도 준비물은 없고, 활동하기 편한 옷과 운동화를 신겨 보내 주세요."
    },
    children: {
      key: "children", month: 5, dateText: "5월 5일 (수)", kind: "휴교",
      title: "어린이날 (휴교)",
      prep: "공휴일이라 등교와 교통 봉사가 없습니다."
    },
    trip: {
      key: "trip", month: 5, dateText: "5월 14일 (금)", kind: "주요",
      title: "봄 현장 체험 학습",
      prep: "달빛수목원 방문(오전 9시 출발, 오후 2시 30분 하교). 도시락·물통·돗자리·여벌 겉옷을 가방에 챙겨 주세요."
    },
    sports: {
      key: "sports", month: 6, dateText: "6월 4일 (금)", kind: "학급",
      title: "3학년 체육 한마당",
      prep: "운동장(오전 9시 30분~12시). 물통과 손수건, 모자를 꼭 챙기고 학부모 참관석에서 응원하실 수 있습니다."
    },
    vac: {
      key: "vac", month: 7, dateText: "7월 23일 (금)", kind: "주요",
      title: "1학기 여름 방학식",
      prep: "오전 11시 40분 하교(급식 없음). 실내화 가방과 사물함 짐을 담을 큰 보조 가방을 보내 주세요."
    }
  };

  var MONTHS = {
    3: {
      defaultEv: "meeting",
      weeks: [
        [{ d: 1 }, { d: 2 }, { d: 3 }, { d: 4 }, { d: 5 }],
        [{ d: 8 }, { d: 9 }, { d: 10 }, { d: 11 }, { d: 12 }],
        [{ d: 15 }, { d: 16 }, { d: 17 }, { d: 18, ev: "meeting", tag: "총회" }, { d: 19 }],
        [{ d: 22 }, { d: 23 }, { d: 24 }, { d: 25 }, { d: 26 }],
        [{ d: 29, ev: "consult", tag: "상담" }, { d: 30, ev: "consult", tag: "상담" }, { d: 31, ev: "consult", tag: "상담" }, null, null]
      ]
    },
    4: {
      defaultEv: "duty",
      weeks: [
        [null, null, null, { d: 1, ev: "consult", tag: "상담" }, { d: 2, ev: "consult", tag: "상담" }],
        [{ d: 5, ev: "duty", tag: "봉사" }, { d: 6, ev: "duty", tag: "봉사" }, { d: 7, ev: "duty", tag: "봉사" }, { d: 8, ev: "duty", tag: "봉사" }, { d: 9, ev: "duty", tag: "봉사" }],
        [{ d: 12, ev: "duty", tag: "봉사" }, { d: 13, ev: "duty", tag: "봉사" }, { d: 14, ev: "duty", tag: "봉사" }, { d: 15, ev: "duty", tag: "봉사" }, { d: 16, ev: "duty", tag: "봉사" }],
        [{ d: 19, ev: "duty", tag: "봉사" }, { d: 20, ev: "duty", tag: "봉사" }, { d: 21, ev: "science", tag: "과학" }, { d: 22, ev: "duty", tag: "봉사" }, { d: 23, ev: "duty", tag: "봉사" }],
        [{ d: 26, ev: "duty", tag: "봉사" }, { d: 27, ev: "duty", tag: "봉사" }, { d: 28, ev: "duty", tag: "봉사" }, { d: 29, ev: "duty", tag: "봉사" }, { d: 30, ev: "duty", tag: "봉사" }]
      ]
    },
    5: {
      defaultEv: "trip",
      weeks: [
        [{ d: 3, ev: "duty", tag: "봉사" }, { d: 4, ev: "duty", tag: "봉사" }, { d: 5, ev: "children", tag: "어린이날", holiday: true }, { d: 6, ev: "duty", tag: "봉사" }, { d: 7, ev: "duty", tag: "봉사" }],
        [{ d: 10 }, { d: 11 }, { d: 12 }, { d: 13 }, { d: 14, ev: "trip", tag: "현장체험" }],
        [{ d: 17 }, { d: 18 }, { d: 19 }, { d: 20 }, { d: 21 }],
        [{ d: 24 }, { d: 25 }, { d: 26 }, { d: 27 }, { d: 28 }],
        [{ d: 31 }, null, null, null, null]
      ]
    },
    6: {
      defaultEv: "sports",
      weeks: [
        [null, { d: 1 }, { d: 2 }, { d: 3 }, { d: 4, ev: "sports", tag: "체육" }],
        [{ d: 7 }, { d: 8 }, { d: 9 }, { d: 10 }, { d: 11 }],
        [{ d: 14 }, { d: 15 }, { d: 16 }, { d: 17 }, { d: 18 }],
        [{ d: 21 }, { d: 22 }, { d: 23 }, { d: 24 }, { d: 25 }],
        [{ d: 28 }, { d: 29 }, { d: 30 }, null, null]
      ]
    },
    7: {
      defaultEv: "vac",
      weeks: [
        [null, null, null, { d: 1 }, { d: 2 }],
        [{ d: 5 }, { d: 6 }, { d: 7 }, { d: 8 }, { d: 9 }],
        [{ d: 12 }, { d: 13 }, { d: 14 }, { d: 15 }, { d: 16 }],
        [{ d: 19 }, { d: 20 }, { d: 21 }, { d: 22 }, { d: 23, ev: "vac", tag: "방학식" }],
        [{ d: 26 }, { d: 27 }, { d: 28 }, { d: 29 }, { d: 30 }]
      ]
    }
  };

  function getFamily(fid) {
    if (!fid || fid < 1 || fid > FAMILIES.length) { return null; }
    return FAMILIES[fid - 1];
  }

  function emptyAssign() {
    var a = [];
    for (var i = 0; i < 25; i++) { a.push(null); }
    return a;
  }

  function cleanAssign(raw) {
    var out = emptyAssign();
    if (!Array.isArray(raw) || raw.length !== 25) { return out; }
    var seen = {};
    for (var i = 0; i < 25; i++) {
      if (i === 22) { out[i] = null; continue; }
      var v = Number(raw[i]);
      if (v >= 1 && v <= 22 && Math.floor(v) === v && !seen[v]) {
        out[i] = v;
        seen[v] = true;
      }
    }
    return out;
  }

  function cleanNoDays(raw) {
    var out = {};
    if (!raw || typeof raw !== "object") { return out; }
    for (var k in raw) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) { continue; }
      var fid = Number(k);
      if (fid >= 1 && fid <= 22 && Array.isArray(raw[k])) {
        var arr = [];
        for (var i = 0; i < raw[k].length; i++) {
          var d = Number(raw[k][i]);
          if (d >= 0 && d <= 4 && arr.indexOf(d) < 0) { arr.push(d); }
        }
        arr.sort();
        if (arr.length > 0 && arr.length < 5) { out[fid] = arr; }
      }
    }
    return out;
  }

  function counts(assign) {
    var map = {};
    for (var f = 1; f <= 22; f++) { map[f] = 0; }
    var placed = 0;
    for (var i = 0; i < 25; i++) {
      if (i === 22) { continue; }
      var v = assign[i];
      if (v >= 1 && v <= 22) {
        map[v] = (map[v] || 0) + 1;
        placed++;
      }
    }
    var min = 99, max = 0;
    for (var g = 1; g <= 22; g++) {
      if (map[g] < min) { min = map[g]; }
      if (map[g] > max) { max = map[g]; }
    }
    var empty = 24 - placed;
    return {
      map: map,
      placed: placed,
      min: min,
      max: max,
      empty: empty,
      fair: placed === 22 && min === 1 && max === 1
    };
  }

  function isExcluded(noDays, fid, dow) {
    if (!noDays || !fid) { return false; }
    var arr = noDays[fid];
    return Array.isArray(arr) && arr.indexOf(dow) >= 0;
  }

  function deal(round, noDays) {
    var r = typeof round === "number" && round >= 0 ? Math.floor(round) : 0;
    var nd = cleanNoDays(noDays);
    var a = emptyAssign();
    for (var i = 0; i < 22; i++) {
      a[i] = ((i * 7 + 3 + r * 5) % 22) + 1;
    }
    // 제외 요일이 지정된 가정은 충돌하지 않는 첫 활동 칸과 맞바꿈
    for (var s = 0; s < 25; s++) {
      if (s === 22 || !a[s]) { continue; }
      var fid = a[s];
      if (!isExcluded(nd, fid, SLOTS[s].dow)) { continue; }
      for (var t = 0; t < 25; t++) {
        if (t === 22 || t === s) { continue; }
        if (isExcluded(nd, fid, SLOTS[t].dow)) { continue; }
        var other = a[t];
        if (!other || !isExcluded(nd, other, SLOTS[s].dow)) {
          a[t] = fid;
          a[s] = other || null;
          break;
        }
      }
    }
    return a;
  }

  function move(assign, noDays, src, dst) {
    var nd = cleanNoDays(noDays);
    if (dst === 22) {
      return { changed: false, assign: assign.slice(), reason: "holiday", mover: 0, bumped: 0, bumpedTo: -1 };
    }
    if (src < 0 || src >= 25 || dst < 0 || dst >= 25 || src === dst || !assign[src]) {
      return { changed: false, assign: assign.slice(), reason: "noop", mover: 0, bumped: 0, bumpedTo: -1 };
    }
    var next = assign.slice();
    var mover = next[src];
    var bumped = next[dst];
    next[dst] = mover;
    next[src] = null;
    var bumpedTo = -1;
    if (bumped) {
      var cands = [];
      for (var s = 0; s < 25; s++) {
        if (s === 22 || s === src || next[s]) { continue; }
        if (!isExcluded(nd, bumped, SLOTS[s].dow)) { cands.push(s); }
      }
      var dstDow = SLOTS[dst].dow;
      cands.sort(function (a, b) {
        var sa = SLOTS[a].dow === dstDow ? 0 : 1;
        var sb = SLOTS[b].dow === dstDow ? 0 : 1;
        if (sa !== sb) { return sa - sb; }
        var la = a > dst ? 0 : 1;
        var lb = b > dst ? 0 : 1;
        if (la !== lb) { return la - lb; }
        var da = Math.abs(a - dst);
        var db = Math.abs(b - dst);
        if (da !== db) { return da - db; }
        return a - b;
      });
      if (cands.length > 0) {
        bumpedTo = cands[0];
        next[bumpedTo] = bumped;
      } else {
        bumpedTo = src;
        next[src] = bumped;
      }
    }
    return {
      changed: true,
      assign: next,
      reason: bumped ? "cascade" : "move",
      mover: mover,
      bumped: bumped || 0,
      bumpedTo: bumpedTo
    };
  }

  function findSlotOf(assign, fid) {
    for (var i = 0; i < 25; i++) {
      if (assign[i] === fid) { return i; }
    }
    return -1;
  }

  function formatSlot(idx) {
    if (idx < 0 || idx >= 25) { return ""; }
    var sl = SLOTS[idx];
    return sl.date + "(" + DOWS[sl.dow] + ")";
  }

  function slotRo(idx) {
    if (idx < 0 || idx >= 25) { return "로"; }
    var dow = SLOTS[idx].dow;
    return (dow === 3 || dow === 4) ? "으로" : "로";
  }

  function formatFam(fid) {
    var f = getFamily(fid);
    return f ? (f.id + "번 " + f.name) : "";
  }

  function buildShapesSpec(state, roleTitle, roleLabels) {
    var title = (roleTitle && roleTitle.trim()) ? roleTitle.trim() : "등굣길 교통 봉사";
    var assign = state && state.duty ? cleanAssign(state.duty.assign) : emptyAssign();
    var roles = (state && state.roles) ? state.roles : { rep: 0, book: 0, trip: 0 };
    var labels = roleLabels || { rep: "학급 대표", book: "도서 정리 도우미", trip: "현장 체험 인솔 보조" };
    var cnt = counts(assign);

    var headerRow = [
      { s: "주차", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" },
      { s: "월", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" },
      { s: "화", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" },
      { s: "수", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" },
      { s: "목", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" },
      { s: "금", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFFFF", fill: "#233B30", al: "c", va: "m" }
    ];

    var cells = [headerRow];
    var bdr = ["#C2C7BE", 1];
    for (var w = 0; w < 5; w++) {
      var row = [{
        s: (w + 1) + "주차",
        f: "Malgun Gothic", z: 15, b: 1, c: "#233B30", fill: "#EBECE4", al: "c", va: "m",
        bt: bdr, br: bdr, bb: bdr, bl: bdr
      }];
      for (var d = 0; d < 5; d++) {
        var idx = w * 5 + d;
        var sl = SLOTS[idx];
        var fid = assign[idx];
        var cellText = "";
        var fillCol = "#FFFFFF";
        var inkCol = "#1C231F";
        if (sl.holiday) {
          cellText = sl.date + "\n어린이날(휴교)";
          fillCol = "#EBECE4";
          inkCol = "#59635D";
        } else if (fid) {
          var fam = getFamily(fid);
          cellText = sl.date + "\n" + fam.id + "번 " + fam.name;
          fillCol = "#FFFFFF";
          inkCol = "#1C231F";
        } else {
          cellText = sl.date + "\n(예비 빈 날)";
          fillCol = "#F5F4EE";
          inkCol = "#59635D";
        }
        row.push({
          s: cellText,
          f: "Malgun Gothic", z: 16, b: fid ? 1 : 0, c: inkCol, fill: fillCol, al: "c", va: "m",
          pad: [6, 6, 6, 6],
          bt: bdr, br: bdr, bb: bdr, bl: bdr
        });
      }
      cells.push(row);
    }

    function roleStr(key) {
      var fid = roles[key];
      var fam = getFamily(fid);
      return labels[key] + ": " + (fam ? (fam.id + "번 " + fam.name + " 가정") : "미정");
    }

    var roleSummary = roleStr("rep") + "   |   " + roleStr("book") + "   |   " + roleStr("trip") +
      "\n등교 시간 08:20~08:50 · 정문 횡단보도 · 일정 변경은 전날 오후 4시까지 알림장 쪽지로 알려 주세요.";

    return {
      w: 1280,
      h: 720,
      bg: "#FAF8F3",
      name: "trafficDutyTable",
      group: false,
      items: [
        { t: "rect", x: 48, y: 24, w: 1184, h: 6, fill: "#233B30" },
        {
          t: "text", x: 48, y: 38, w: 1184, h: 42,
          s: "달빛내초등학교 3학년 2반 · 2027년 1학기 " + title + " 확정 배정표",
          f: "Malgun Gothic", z: 24, b: 1, c: "#1C231F", al: "l", va: "m", wrap: false
        },
        {
          t: "text", x: 48, y: 80, w: 1184, h: 28,
          s: "확정일: 2027년 3월 18일 (목) · 담임 서지윤 · 배정 " + cnt.placed + " / 22가정 (가정당 1회)",
          f: "Malgun Gothic", z: 16, b: 0, c: "#47524C", al: "l", va: "m", wrap: false
        },
        {
          t: "table", x: 48, y: 116,
          cols: [74, 222, 222, 222, 222, 222],
          rows: [44, 78, 78, 78, 78, 78],
          cells: cells
        },
        {
          t: "rect", x: 48, y: 572, w: 1184, h: 102,
          fill: "#F5F4EE", line: "#233B30", lw: 1.5, r: 4
        },
        {
          t: "text", x: 68, y: 584, w: 1144, h: 78,
          s: roleSummary,
          f: "Malgun Gothic", z: 16, b: 0, c: "#1C231F", al: "l", va: "m", lh: 28
        }
      ]
    };
  }

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function checkFontMin() {
    var root = document.querySelector(".sheet");
    if (!root) { return -1; }
    var all = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(".meta-deco") || el.closest("svg")) { continue; }
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG") { continue; }
      if (el.offsetParent === null) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize) || 0;
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlaps(sel) {
    var list = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].offsetParent === null) { continue; }
      rects.push(list[i].getBoundingClientRect());
    }
    var n = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.right - r2.left > 1 && r2.right - r1.left > 1 &&
            r1.bottom - r2.top > 1 && r2.bottom - r1.top > 1) {
          n++;
        }
      }
    }
    return n;
  }

  function checkBoxes(sel) {
    var list = document.querySelectorAll(sel);
    var bad = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.offsetParent === null) { continue; }
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
        bad++;
      }
    }
    return bad;
  }

  window.D57 = {
    DATA: {
      families: FAMILIES,
      dows: DOWS,
      slots: SLOTS,
      principles: PRINCIPLES,
      calEvents: CAL_EVENTS,
      months: MONTHS
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    getFamily: getFamily,
    emptyAssign: emptyAssign,
    cleanAssign: cleanAssign,
    cleanNoDays: cleanNoDays,
    counts: counts,
    isExcluded: isExcluded,
    deal: deal,
    move: move,
    findSlotOf: findSlotOf,
    formatSlot: formatSlot,
    slotRo: slotRo,
    formatFam: formatFam,
    buildShapesSpec: buildShapesSpec,
    checkOverflow: checkOverflow,
    checkFontMin: checkFontMin,
    checkOverlaps: checkOverlaps,
    checkBoxes: checkBoxes
  };
})();
