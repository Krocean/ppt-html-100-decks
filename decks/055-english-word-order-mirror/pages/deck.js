/* 덱 055 공통 자료·공유 저장·확인 식 도우미 */
(function () {
  var NS = "d055.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) {
        return JSON.parse(v);
      }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try {
      localStorage.removeItem(NS + k);
    } catch (e) { }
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

  var ROLES = {
    s: { code: "s", label: "누가", enName: "주어", koPos: 1, enPos: 1, cls: "role-s", color: "#FFE066" },
    t: { code: "t", label: "언제", enName: "시간", koPos: 2, enPos: 5, cls: "role-t", color: "#D7C4FF" },
    p: { code: "p", label: "어디서", enName: "장소", koPos: 3, enPos: 4, cls: "role-p", color: "#AEEFD0" },
    o: { code: "o", label: "무엇을", enName: "목적어", koPos: 4, enPos: 3, cls: "role-o", color: "#B2E0FF" },
    v: { code: "v", label: "했다", enName: "동사", koPos: 5, enPos: 2, cls: "role-v", color: "#FFAE9B" }
  };

  var CHOICES = {
    s: [
      { id: "s1", ko: "담임 선생님은", en: "Our homeroom teacher" },
      { id: "s2", ko: "우리 반 반장은", en: "Our class president" },
      { id: "s3", ko: "교장 선생님은", en: "The principal" },
      { id: "s4", ko: "학교 고양이는", en: "The school cat" }
    ],
    t: [
      { id: "t1", ko: "어제", en: "yesterday" },
      { id: "t2", ko: "어젯밤에", en: "last night" },
      { id: "t3", ko: "오늘 아침에", en: "this morning" },
      { id: "t4", ko: "지난 금요일에", en: "last Friday" }
    ],
    p: [
      { id: "p1", ko: "급식실에서", en: "in the cafeteria" },
      { id: "p2", ko: "도서관에서", en: "at the library" },
      { id: "p3", ko: "운동장에서", en: "on the playground" },
      { id: "p4", ko: "체육관에서", en: "in the gym" }
    ],
    o: [
      { id: "o1", ko: "떡볶이를", en: "tteokbokki" },
      { id: "o2", ko: "수학 숙제를", en: "the math homework" },
      { id: "o3", ko: "영어 시험지를", en: "an English quiz" },
      { id: "o4", ko: "큰 피자를", en: "a large pizza" }
    ],
    v: [
      { id: "v1", ko: "먹었다", en: "ate" },
      { id: "v2", ko: "숨겼다", en: "hid" },
      { id: "v3", ko: "떨어뜨렸다", en: "dropped" },
      { id: "v4", ko: "찾았다", en: "found" }
    ]
  };

  var DEFAULT_PICK = { s: "s1", t: "t1", p: "p1", o: "o1", v: "v1", ts: 0 };

  var SLIDE1_CARDS = [
    { role: "s", en: "I", ko: "나는", tip: "'I'(누가)는 문장 맨 앞 1번, 제자리에 잘 서 있습니다." },
    { role: "t", en: "yesterday", ko: "어제", tip: "'yesterday'(언제)는 영어에서 맨 뒤 5번 자리로 갑니다." },
    { role: "p", en: "at the library", ko: "도서관에서", tip: "'at the library'(어디서)는 시간 바로 앞 4번 자리입니다." },
    { role: "o", en: "a friend", ko: "친구를", tip: "'a friend'(무엇을)는 동사 바로 뒤 3번 자리입니다." },
    { role: "v", en: "met", ko: "만났다", tip: "'met'(했다)는 주어 바로 뒤 2번 자리로 와야 합니다." }
  ];

  var SLIDE3_PRESETS = {
    ex1: { s: "s2", t: "t3", p: "p2", o: "o3", v: "v4" },
    ex2: { s: "s4", t: "t2", p: "p4", o: "o4", v: "v2" }
  };

  var SLIDE4_QUESTIONS = [
    {
      id: "q1",
      title: "문제 1",
      ko: "민수는 어제 교실에서 지우개를 잃어버렸다.",
      enFull: "Minsu lost an eraser in the classroom yesterday.",
      parts: {
        s: { en: "Minsu", ko: "민수는" },
        v: { en: "lost", ko: "잃어버렸다" },
        o: { en: "an eraser", ko: "지우개를" },
        p: { en: "in the classroom", ko: "교실에서" },
        t: { en: "yesterday", ko: "어제" }
      },
      shuffle: ["t", "o", "s", "p", "v"]
    },
    {
      id: "q2",
      title: "문제 2",
      ko: "지우는 지난 토요일에 공원에서 강아지를 보았다.",
      enFull: "Jiu saw a puppy in the park last Saturday.",
      parts: {
        s: { en: "Jiu", ko: "지우는" },
        v: { en: "saw", ko: "보았다" },
        o: { en: "a puppy", ko: "강아지를" },
        p: { en: "in the park", ko: "공원에서" },
        t: { en: "last Saturday", ko: "지난 토요일에" }
      },
      shuffle: ["p", "v", "t", "s", "o"]
    },
    {
      id: "q3",
      title: "문제 3",
      ko: "태호는 오늘 아침에 버스에서 우산을 두고 내렸다.",
      enFull: "Taeho left an umbrella on the bus this morning.",
      parts: {
        s: { en: "Taeho", ko: "태호는" },
        v: { en: "left", ko: "두고 내렸다" },
        o: { en: "an umbrella", ko: "우산을" },
        p: { en: "on the bus", ko: "버스에서" },
        t: { en: "this morning", ko: "오늘 아침에" }
      },
      shuffle: ["o", "t", "v", "p", "s"]
    }
  ];

  var SLIDE5_CASES = {
    adj: {
      id: "adj",
      tabTitle: "예외 1 · 꾸미는 말",
      tabSub: "빨간 모자는 한 덩어리",
      ko: "우리말: 나는 어제 빨간 모자를 샀다.",
      brokenEn: "I bought hat a red yesterday.",
      fixedEn: "I bought a red hat yesterday.",
      rule: "빨간(a red)과 모자(hat)처럼 꾸미는 말과 명사는 한 덩어리로 묶어 쪼개지 않습니다.",
      cards: [
        { id: "c1", en: "I", ko: "나는", cls: "role-s", bIdx: 0, fIdx: 0, mark: "" },
        { id: "c2", en: "bought", ko: "샀다", cls: "role-v", bIdx: 1, fIdx: 1, mark: "" },
        { id: "c3", en: "hat", ko: "모자를", cls: "role-o", bIdx: 2, fIdx: 3, mark: "alert" },
        { id: "c4", en: "a red", ko: "빨간", cls: "role-o", bIdx: 3, fIdx: 2, mark: "alert" },
        { id: "c5", en: "yesterday", ko: "어제", cls: "role-t", bIdx: 4, fIdx: 4, mark: "" }
      ],
      fixedTag: "한 덩어리!"
    },
    freq: {
      id: "freq",
      tabTitle: "예외 2 · 자주·가끔",
      tabSub: "often은 일반동사 앞",
      ko: "우리말: 나는 자주 아침에 우유를 마신다.",
      brokenEn: "I drink milk in the morning often.",
      fixedEn: "I often drink milk in the morning.",
      rule: "자주·가끔·항상(often, sometimes, always)은 거울 끝이 아니라 일반동사 바로 앞에 섭니다(be동사 뒤).",
      cards: [
        { id: "c1", en: "I", ko: "나는", cls: "role-s", bIdx: 0, fIdx: 0, mark: "" },
        { id: "c2", en: "drink", ko: "마신다", cls: "role-v", bIdx: 1, fIdx: 2, mark: "" },
        { id: "c3", en: "milk", ko: "우유를", cls: "role-o", bIdx: 2, fIdx: 3, mark: "" },
        { id: "c4", en: "in the morning", ko: "아침에", cls: "role-t", bIdx: 3, fIdx: 4, mark: "" },
        { id: "c5", en: "often", ko: "자주", cls: "role-p", bIdx: 4, fIdx: 1, mark: "alert" }
      ],
      fixedTag: "동사 앞!"
    },
    pt: {
      id: "pt",
      tabTitle: "예외 3 · 장소와 시간",
      tabSub: "장소 먼저, 시간 나중",
      ko: "우리말: 나는 도서관에서 어제 친구를 만났다.",
      brokenEn: "I met a friend yesterday at the library.",
      fixedEn: "I met a friend at the library yesterday.",
      rule: "우리말은 장소와 시간 순서가 자유롭지만, 영어는 늘 장소(어디서)가 먼저, 시간(언제)이 나중입니다.",
      cards: [
        { id: "c1", en: "I", ko: "나는", cls: "role-s", bIdx: 0, fIdx: 0, mark: "" },
        { id: "c2", en: "met", ko: "만났다", cls: "role-v", bIdx: 1, fIdx: 1, mark: "" },
        { id: "c3", en: "a friend", ko: "친구를", cls: "role-o", bIdx: 2, fIdx: 2, mark: "" },
        { id: "c4", en: "yesterday", ko: "어제", cls: "role-t", bIdx: 3, fIdx: 4, mark: "alert" },
        { id: "c5", en: "at the library", ko: "도서관에서", cls: "role-p", bIdx: 4, fIdx: 3, mark: "alert" }
      ],
      fixedTag: "장소→시간!"
    }
  };

  var SLIDE6_BACKUPS = [
    { key: "s1-t1-p1-o1-v1", ko: "담임 선생님은 어제 급식실에서 떡볶이를 먹었다.", en: "Our homeroom teacher ate tteokbokki in the cafeteria yesterday." },
    { key: "s2-t3-p2-o3-v4", ko: "우리 반 반장은 오늘 아침에 도서관에서 영어 시험지를 찾았다.", en: "Our class president found an English quiz at the library this morning." },
    { key: "s4-t2-p4-o4-v2", ko: "학교 고양이는 어젯밤에 체육관에서 큰 피자를 숨겼다.", en: "The school cat hid a large pizza in the gym last night." },
    { key: "s3-t4-p3-o2-v3", ko: "교장 선생님은 지난 금요일에 운동장에서 수학 숙제를 떨어뜨렸다.", en: "The principal dropped the math homework on the playground last Friday." },
    { key: "q1-backup", ko: "민수는 어제 교실에서 지우개를 잃어버렸다.", en: "Minsu lost an eraser in the classroom yesterday." }
  ];

  function findChoice(slot, id) {
    var list = CHOICES[slot] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { return list[i]; }
    }
    return list[0];
  }

  function sanitizePick(p) {
    var src = (p && typeof p === "object") ? p : DEFAULT_PICK;
    return {
      s: findChoice("s", src.s).id,
      t: findChoice("t", src.t).id,
      p: findChoice("p", src.p).id,
      o: findChoice("o", src.o).id,
      v: findChoice("v", src.v).id,
      ts: typeof src.ts === "number" ? src.ts : 0
    };
  }

  function keyOf(p) {
    var s = sanitizePick(p);
    return [s.s, s.t, s.p, s.o, s.v].join("-");
  }

  function build(p) {
    var pick = sanitizePick(p);
    var sObj = findChoice("s", pick.s);
    var tObj = findChoice("t", pick.t);
    var pObj = findChoice("p", pick.p);
    var oObj = findChoice("o", pick.o);
    var vObj = findChoice("v", pick.v);
    var koOrder = [
      { role: "s", id: sObj.id, ko: sObj.ko, en: sObj.en, label: ROLES.s.label, cls: ROLES.s.cls },
      { role: "t", id: tObj.id, ko: tObj.ko, en: tObj.en, label: ROLES.t.label, cls: ROLES.t.cls },
      { role: "p", id: pObj.id, ko: pObj.ko, en: pObj.en, label: ROLES.p.label, cls: ROLES.p.cls },
      { role: "o", id: oObj.id, ko: oObj.ko, en: oObj.en, label: ROLES.o.label, cls: ROLES.o.cls },
      { role: "v", id: vObj.id, ko: vObj.ko, en: vObj.en, label: ROLES.v.label, cls: ROLES.v.cls }
    ];
    var enOrder = [koOrder[0], koOrder[4], koOrder[3], koOrder[2], koOrder[1]];
    return {
      key: keyOf(pick),
      parts: { s: pick.s, t: pick.t, p: pick.p, o: pick.o, v: pick.v },
      ko: [sObj.ko, tObj.ko, pObj.ko, oObj.ko, vObj.ko].join(" ") + ".",
      en: [sObj.en, vObj.en, oObj.en, pObj.en, tObj.en].join(" ") + ".",
      koOrder: koOrder,
      enOrder: enOrder
    };
  }

  function renderRuler(container) {
    if (!container) { return; }
    var top = document.createElement("div");
    top.className = "mat-ruler-top";
    top.setAttribute("aria-hidden", "true");
    for (var x = 0; x <= 30; x += 2) {
      var sp = document.createElement("span");
      sp.className = "deco";
      sp.textContent = String(x);
      top.appendChild(sp);
    }
    var left = document.createElement("div");
    left.className = "mat-ruler-left";
    left.setAttribute("aria-hidden", "true");
    for (var y = 0; y <= 16; y += 2) {
      var sp2 = document.createElement("span");
      sp2.className = "deco";
      sp2.textContent = String(y);
      left.appendChild(sp2);
    }
    container.insertBefore(left, container.firstChild);
    container.insertBefore(top, container.firstChild);
  }

  function wireNavDots() {
    var dots = document.querySelectorAll(".slide-dot[data-goto-slide]");
    for (var i = 0; i < dots.length; i++) {
      dots[i].addEventListener("click", function () {
        var n = parseInt(this.getAttribute("data-goto-slide"), 10);
        if (window.pptHtml && typeof window.pptHtml.gotoSlide === "function" && n >= 1 && n <= 6) {
          window.pptHtml.gotoSlide(n);
        }
      });
    }
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function noOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function overlapCount(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [];
    for (var i = 0; i < els.length; i++) {
      var cs = getComputedStyle(els[i]);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var count = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var ox = Math.min(rects[a].right, rects[b].right) - Math.max(rects[a].left, rects[b].left);
        var oy = Math.min(rects[a].bottom, rects[b].bottom) - Math.max(rects[a].top, rects[b].top);
        if (ox > 2 && oy > 2) { count++; }
      }
    }
    return count;
  }

  function smallTextCount() {
    var root = document.querySelector(".mat-page") || document.body;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var node;
    var bad = 0;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
      var el = node.parentElement;
      if (!el) { continue; }
      if (el.closest(".deco") || el.closest("[aria-hidden='true']")) { continue; }
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function pickNewest(a, b) {
    var ta = (a && typeof a.ts === "number") ? a.ts : -1;
    var tb = (b && typeof b.ts === "number") ? b.ts : -1;
    if (ta < 0 && tb < 0) { return null; }
    return tb >= ta ? b : a;
  }

  window.D55 = {
    DATA: {
      ROLES: ROLES,
      CHOICES: CHOICES,
      DEFAULT_PICK: DEFAULT_PICK,
      SLIDE1_CARDS: SLIDE1_CARDS,
      SLIDE3_PRESETS: SLIDE3_PRESETS,
      SLIDE4_QUESTIONS: SLIDE4_QUESTIONS,
      SLIDE5_CASES: SLIDE5_CASES,
      SLIDE6_BACKUPS: SLIDE6_BACKUPS
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    mulberry32: mulberry32,
    sanitizePick: sanitizePick,
    keyOf: keyOf,
    build: build,
    pickNewest: pickNewest,
    renderRuler: renderRuler,
    wireNavDots: wireNavDots,
    tap: tap,
    noOverflow: noOverflow,
    overlapCount: overlapCount,
    smallTextCount: smallTextCount
  };
})();
