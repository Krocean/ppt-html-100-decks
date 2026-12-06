/* Deck 067 공통 자료·계산·저장소·확인 식 도우미 */
(function (window, document) {
  "use strict";

  var SLOTS = [-4, -3, -2, -1, 1, 2, 3, 4];

  var MEMBERS = [
    { id: "m1", lane: 0, name: "강소연", role: "이달 발제자 · 병동 간호사", quoteId: "q1", defaultInit: 2 },
    { id: "m2", lane: 1, name: "박도윤", role: "초등학교 교사", quoteId: "q3", defaultInit: -2 },
    { id: "m3", lane: 2, name: "이정미", role: "전직 은행원 · 맏딸", quoteId: "q2", defaultInit: -3 },
    { id: "m4", lane: 3, name: "최현우", role: "동네 건축사", quoteId: "q4", defaultInit: 3 },
    { id: "m5", lane: 4, name: "윤서아", role: "프리랜서 번역가", quoteId: "q3", defaultInit: -1 },
    { id: "m6", lane: 5, name: "한태수", role: "구청 민원실 주무관", quoteId: "q5", defaultInit: 1 },
    { id: "m7", lane: 6, name: "오혜진", role: "꽃집 운영", quoteId: "q6", defaultInit: -4 },
    { id: "m8", lane: 7, name: "정민석", role: "대학원생 · 첫 참석(미완독)", quoteId: null, defaultInit: 4 }
  ];

  var QUOTES = [
    {
      id: "q1",
      num: "01",
      page: "38쪽",
      text: "매일 밥을 지어 올리던 손이 어느 날부터 국자 대신 수건만 접고 있었다. 나는 그 손이 낯설어서가 아니라, 내 미래 같아서 방을 나왔다.",
      pickers: ["m1"],
      notes: [
        { memberId: "m1", name: "강소연", role: "발제자", reason: "병동에서 가족들이 가장 먼저 무너지는 순간을 정확히 짚은 대목이라 골랐습니다." }
      ]
    },
    {
      id: "q2",
      num: "02",
      page: "74쪽",
      text: "어머니가 내 이름을 잊었다고 해서 내가 딸이 아니게 되는 것은 아니다. 기억이 사라진 자리에는 남은 사람의 의무가 더 무겁게 앉는다.",
      pickers: ["m3"],
      notes: [
        { memberId: "m3", name: "이정미", role: "맏딸", reason: "맏딸로 살며 한 번도 내려놓지 못했던 말이 그대로 적혀 있어 밑줄을 그었습니다." }
      ]
    },
    {
      id: "q3",
      num: "03",
      page: "119쪽",
      text: "버리지 않으려고 떠난다는 말은 문법이 틀렸다. 그런데도 서윤은 그 틀린 문장을 입 안에서 밤새 굴렸다.",
      pickers: ["m2", "m5"],
      notes: [
        { memberId: "m2", name: "박도윤", role: "교사", reason: "제목보다 이 두 줄이 오늘 논제 그 자체였습니다." },
        { memberId: "m5", name: "윤서아", role: "번역가", reason: "모순을 풀어내지 않고 그대로 둔 문장이 오래 머물렀습니다." }
      ]
    },
    {
      id: "q4",
      num: "04",
      page: "162쪽",
      text: "같이 무너지는 것을 효도라고 부르는 집에서는 결국 아무도 살아남지 못한다. 요양원 계약서에 찍은 도장은 포기가 아니라 분업이었다.",
      pickers: ["m4"],
      notes: [
        { memberId: "m4", name: "최현우", role: "건축사", reason: "냉정해 보여도 돌봄을 오래 이어 가려면 반드시 필요한 선 긋기라고 읽었습니다." }
      ]
    },
    {
      id: "q5",
      num: "05",
      page: "205쪽",
      text: "면회실 유리 너머로 어머니가 웃을 때, 서윤은 그 웃음이 자신을 향한 것인지 창밖 감나무를 향한 것인지 묻지 않기로 했다.",
      pickers: ["m6"],
      notes: [
        { memberId: "m6", name: "한태수", role: "주무관", reason: "끝까지 붙잡지 않고 한 걸음 물러나는 태도도 돌봄의 일부일 수 있겠다고 느꼈습니다." }
      ]
    },
    {
      id: "q6",
      num: "06",
      page: "248쪽",
      text: "떠나고 나서야 서윤은 매달 돈을 보내는 일이 손잡고 앉아 있는 일보다 얼마나 쉬운지 깨달았다. 쉬운 쪽을 택한 사람은 그 값을 안다.",
      pickers: ["m7"],
      notes: [
        { memberId: "m7", name: "오혜진", role: "꽃집 운영", reason: "비용을 감당한다는 말이 왜 끝내 마음을 가볍게 하지 못하는지 보여 주는 문장입니다." }
      ]
    }
  ];

  var PAST_ISSUES = [
    { no: "제1호", month: "2026.09", book: "『유리 온실의 저녁』", moved: "3/8명", far: "이정미 · 4칸" },
    { no: "제2호", month: "2026.10", book: "『오래된 다리』", moved: "5/8명", far: "최현우 · 5칸" },
    { no: "제3호", month: "2026.11", book: "『밤 열차 승객』", moved: "2/8명", far: "박도윤 · 3칸" }
  ];

  var TOC_SLIDES = [
    { n: 1, tag: "01", title: "표지 · 이달 호 열기" },
    { n: 2, tag: "02", title: "장면 · 안 읽고 온 분을 위한 한 쪽" },
    { n: 3, tag: "03", title: "문장 · 회원들이 뽑은 여섯 줄" },
    { n: 4, tag: "04", title: "자리 · 접힌 선 양쪽의 여덟 명" },
    { n: 5, tag: "05", title: "토론 · 자취가 남는 이름표 옮기기" },
    { n: 6, tag: "06", title: "기록 · 처음과 지금 겹쳐 보기" }
  ];

  var STORAGE_KEY = "d067.state";
  var memStore = null;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function isValidPos(p) {
    return typeof p === "number" && SLOTS.indexOf(p) >= 0;
  }

  function slotIdx(p) {
    if (!isValidPos(p)) { return -1; }
    return p < 0 ? p + 4 : p + 3;
  }

  function stepPos(p, dir) {
    var idx = slotIdx(p);
    if (idx < 0) { return dir < 0 ? -1 : 1; }
    var next = idx + (dir < 0 ? -1 : 1);
    if (next < 0) { next = 0; }
    if (next >= SLOTS.length) { next = SLOTS.length - 1; }
    return SLOTS[next];
  }

  function steps(a, b) {
    var ia = slotIdx(a), ib = slotIdx(b);
    if (ia < 0 || ib < 0) { return 0; }
    return Math.abs(ib - ia);
  }

  function crossed(a, b) {
    if (!isValidPos(a) || !isValidPos(b)) { return false; }
    return (a < 0 && b > 0) || (a > 0 && b < 0);
  }

  function fmtPos(p) {
    if (!isValidPos(p)) { return "대기"; }
    return p > 0 ? "+" + p : String(p);
  }

  function memberById(id) {
    var i;
    for (i = 0; i < MEMBERS.length; i++) {
      if (MEMBERS[i].id === id) { return MEMBERS[i]; }
    }
    return null;
  }

  function quoteById(qid) {
    var i;
    for (i = 0; i < QUOTES.length; i++) {
      if (QUOTES[i].id === qid) { return QUOTES[i]; }
    }
    return null;
  }

  function defaultState() {
    var init = {}, cur = {}, touched = {}, i, m;
    for (i = 0; i < MEMBERS.length; i++) {
      m = MEMBERS[i];
      init[m.id] = m.defaultInit;
      cur[m.id] = m.defaultInit;
      touched[m.id] = false;
    }
    return {
      v: 1,
      t: 0,
      init: init,
      cur: cur,
      touched: touched,
      moves: [],
      marks: [],
      quoteOfMonth: "q3",
      archived: null
    };
  }

  function sanitizeState(raw) {
    var base = defaultState(), i, m, id, vInit, vCur, q;
    if (!raw || typeof raw !== "object") { return base; }
    base.t = typeof raw.t === "number" && isFinite(raw.t) ? raw.t : 0;
    for (i = 0; i < MEMBERS.length; i++) {
      m = MEMBERS[i];
      id = m.id;
      vInit = raw.init && raw.init.hasOwnProperty(id) ? raw.init[id] : m.defaultInit;
      base.init[id] = vInit === null ? null : (isValidPos(vInit) ? vInit : m.defaultInit);
      base.touched[id] = Boolean(raw.touched && raw.touched[id]);
      vCur = raw.cur && raw.cur.hasOwnProperty(id) ? raw.cur[id] : base.init[id];
      if (base.touched[id] && isValidPos(vCur)) {
        base.cur[id] = vCur;
      } else {
        base.cur[id] = base.init[id] === null ? m.defaultInit : base.init[id];
      }
    }
    if (Array.isArray(raw.moves)) {
      base.moves = raw.moves.filter(function (mv) {
        return mv && memberById(mv.id) && isValidPos(mv.from) && isValidPos(mv.to);
      }).map(function (mv, idx) {
        return {
          id: mv.id,
          from: mv.from,
          to: mv.to,
          quoteId: quoteById(mv.quoteId) ? mv.quoteId : "q3",
          seq: typeof mv.seq === "number" ? mv.seq : idx + 1
        };
      });
    }
    if (Array.isArray(raw.marks)) {
      base.marks = [];
      for (i = 0; i < raw.marks.length; i++) {
        q = raw.marks[i];
        if (quoteById(q) && base.marks.indexOf(q) < 0) { base.marks.push(q); }
      }
    }
    if (raw.quoteOfMonth && quoteById(raw.quoteOfMonth)) {
      base.quoteOfMonth = raw.quoteOfMonth;
    }
    if (raw.archived && typeof raw.archived === "object") {
      base.archived = clone(raw.archived);
    }
    return base;
  }

  var store = {
    read: function () {
      try {
        var txt = window.localStorage.getItem(STORAGE_KEY);
        if (txt !== null) {
          return sanitizeState(JSON.parse(txt));
        }
      } catch (e) { }
      return memStore ? sanitizeState(memStore) : null;
    },
    write: function (st) {
      var clean = sanitizeState(st);
      memStore = clone(clean);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch (e) { }
    },
    clear: function () {
      memStore = null;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (e) { }
    }
  };

  function loadBest(allowArchiveLock) {
    var kept = null, stored = null;
    try {
      if (window.PH && window.PH.kept) {
        var rawKept = window.PH.kept("state", null);
        if (rawKept && typeof rawKept === "object") { kept = sanitizeState(rawKept); }
      }
    } catch (e) { }
    stored = store.read();
    if (allowArchiveLock && kept && kept.archived) {
      return kept;
    }
    if (kept && stored) {
      return stored.t > kept.t ? stored : kept;
    }
    if (stored) { return stored; }
    if (kept) { return kept; }
    return defaultState();
  }

  function saveState(st, bumpTime) {
    var clean = sanitizeState(st);
    if (bumpTime !== false) {
      var now = Date.now();
      clean.t = now > clean.t ? now : clean.t + 1;
    }
    try {
      if (window.PH && window.PH.keep) {
        window.PH.keep("state", clean);
      }
    } catch (e) { }
    store.write(clean);
    return clean;
  }

  function resolvePos(st, id, which) {
    var m = memberById(id);
    var v = st && st[which] ? st[which][id] : null;
    return isValidPos(v) ? v : (m ? m.defaultInit : 1);
  }

  function summarize(st) {
    var leftInit = 0, rightInit = 0, leftCur = 0, rightCur = 0;
    var movedIds = [], crossedIds = [], maxDist = 0, farthestIds = [];
    var i, m, a, b, d;
    for (i = 0; i < MEMBERS.length; i++) {
      m = MEMBERS[i];
      a = resolvePos(st, m.id, "init");
      b = resolvePos(st, m.id, "cur");
      if (a < 0) { leftInit++; } else { rightInit++; }
      if (b < 0) { leftCur++; } else { rightCur++; }
      d = steps(a, b);
      if (d > 0) {
        movedIds.push(m.id);
        if (crossed(a, b)) { crossedIds.push(m.id); }
        if (d > maxDist) {
          maxDist = d;
          farthestIds = [m.id];
        } else if (d === maxDist) {
          farthestIds.push(m.id);
        }
      }
    }
    var farthestText = "아직 없음";
    var farthestPath = "모두 처음 자리에 있음";
    if (maxDist > 0 && farthestIds.length === 1) {
      var fm = memberById(farthestIds[0]);
      farthestText = fm.name + " · " + maxDist + "칸";
      farthestPath = fmtPos(resolvePos(st, fm.id, "init")) + " → " + fmtPos(resolvePos(st, fm.id, "cur"));
    } else if (maxDist > 0 && farthestIds.length === 2) {
      var f1 = memberById(farthestIds[0]), f2 = memberById(farthestIds[1]);
      farthestText = f1.name + " · " + f2.name + " · " + maxDist + "칸";
      farthestPath = "2명 같은 거리 이동";
    } else if (maxDist > 0 && farthestIds.length >= 3) {
      var firstM = memberById(farthestIds[0]);
      farthestText = firstM.name + " 외 " + (farthestIds.length - 1) + "명 · " + maxDist + "칸";
      farthestPath = farthestIds.length + "명 같은 거리 이동";
    }
    return {
      leftInit: leftInit,
      rightInit: rightInit,
      leftCur: leftCur,
      rightCur: rightCur,
      movedIds: movedIds,
      crossedIds: crossedIds,
      maxDist: maxDist,
      farthestIds: farthestIds,
      farthestText: farthestText,
      farthestPath: farthestPath
    };
  }

  function sampleState() {
    var st = defaultState();
    st.t = 1764920000000;
    st.cur.m2 = 2; st.touched.m2 = true;
    st.cur.m5 = 3; st.touched.m5 = true;
    st.cur.m6 = -1; st.touched.m6 = true;
    st.cur.m1 = 1; st.touched.m1 = true;
    st.moves = [
      { id: "m2", from: -2, to: 2, quoteId: "q3", seq: 1 },
      { id: "m5", from: -1, to: 3, quoteId: "q4", seq: 2 },
      { id: "m6", from: 1, to: -1, quoteId: "q2", seq: 3 },
      { id: "m1", from: 2, to: 1, quoteId: "q6", seq: 4 }
    ];
    st.marks = ["q3"];
    st.quoteOfMonth = "q3";
    return st;
  }

  function worstCrossAllState() {
    var st = defaultState(), i, id;
    st.t = 1764920001000;
    st.moves = [];
    for (i = 0; i < MEMBERS.length; i++) {
      id = MEMBERS[i].id;
      if (i < 4) {
        st.init[id] = -4;
        st.cur[id] = 4;
      } else {
        st.init[id] = 4;
        st.cur[id] = -4;
      }
      st.touched[id] = true;
      st.moves.push({ id: id, from: st.init[id], to: st.cur[id], quoteId: "q3", seq: i + 1 });
    }
    st.marks = ["q1", "q2", "q3", "q4", "q5", "q6"];
    st.quoteOfMonth = "q1";
    return st;
  }

  function checkData() {
    var shared = 0, submitted = 0, left = 0, right = 0, i;
    for (i = 0; i < QUOTES.length; i++) {
      if (QUOTES[i].pickers.length >= 2) { shared++; }
    }
    for (i = 0; i < MEMBERS.length; i++) {
      if (MEMBERS[i].quoteId !== null) { submitted++; }
      if (MEMBERS[i].defaultInit < 0) { left++; } else if (MEMBERS[i].defaultInit > 0) { right++; }
    }
    return "members=" + MEMBERS.length +
      ";quotes=" + QUOTES.length +
      ";shared=" + shared +
      ";submitted=" + submitted +
      ";split=" + left + ":" + right +
      ";past=" + PAST_ISSUES.length;
  }

  function checkFonts() {
    var all = document.body.querySelectorAll("*"), bad = 0, i, el, cs, j, hasText, node;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "SVG") { continue; }
      if (el.closest && el.closest("svg, .is-meta, .ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-pen, .ph-shade")) { continue; }
      if (el.offsetParent === null) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      hasText = false;
      for (j = 0; j < el.childNodes.length; j++) {
        node = el.childNodes[j];
        if (node.nodeType === 3 && node.nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function countOverlaps(sel) {
    var els = document.querySelectorAll(sel), rects = [], i, j, r, a, b, hits = 0;
    for (i = 0; i < els.length; i++) {
      if (els[i].offsetParent === null) { continue; }
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
          hits++;
        }
      }
    }
    return hits;
  }

  function testTapJitter(sel) {
    var el = document.querySelector(sel), r, cx, cy;
    if (!el) { return false; }
    r = el.getBoundingClientRect();
    cx = Math.round(r.left + r.width / 2);
    cy = Math.round(r.top + r.height / 2);
    el.dispatchEvent(new PointerEvent("pointerdown", { clientX: cx, clientY: cy, pointerId: 1, button: 0, bubbles: true }));
    el.dispatchEvent(new PointerEvent("pointermove", { clientX: cx + 2, clientY: cy + 1, pointerId: 1, button: 0, bubbles: true }));
    el.dispatchEvent(new PointerEvent("pointerup", { clientX: cx + 2, clientY: cy + 1, pointerId: 1, button: 0, bubbles: true }));
    return true;
  }

  window.D67 = {
    SLOTS: SLOTS,
    MEMBERS: MEMBERS,
    QUOTES: QUOTES,
    PAST_ISSUES: PAST_ISSUES,
    TOC_SLIDES: TOC_SLIDES,
    clone: clone,
    isValidPos: isValidPos,
    slotIdx: slotIdx,
    stepPos: stepPos,
    steps: steps,
    crossed: crossed,
    fmtPos: fmtPos,
    memberById: memberById,
    quoteById: quoteById,
    defaultState: defaultState,
    sanitizeState: sanitizeState,
    store: store,
    loadBest: loadBest,
    saveState: saveState,
    resolvePos: resolvePos,
    summarize: summarize,
    sampleState: sampleState,
    worstCrossAllState: worstCrossAllState,
    checkData: checkData,
    checkFonts: checkFonts,
    countOverlaps: countOverlaps,
    testTapJitter: testTapJitter,
    _onZero: null,
    _onInject: null,
    zero: function () {
      store.clear();
      try {
        if (window.PH && window.PH.keep) { window.PH.keep("state", null); }
      } catch (e) { }
      if (typeof window.D67._onZero === "function") { window.D67._onZero(); }
    },
    inject: function (st) {
      var clean = sanitizeState(st);
      store.write(clean);
      try {
        if (window.PH && window.PH.keep) { window.PH.keep("state", clean); }
      } catch (e) { }
      if (typeof window.D67._onInject === "function") { window.D67._onInject(clean); }
    }
  };
}(window, document));
