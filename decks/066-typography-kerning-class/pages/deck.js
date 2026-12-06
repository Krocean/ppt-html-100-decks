/* 덱 066 공통 자료 · 공유 저장소 · 계산 · 확인 식 도우미 */
(function () {
  var NS = "d066.";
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

  function cloneArr(a) {
    var out = [], i;
    for (i = 0; i < a.length; i++) { out.push(a[i]); }
    return out;
  }

  var DATA = {
    course: "발표 자료의 글자",
    week: "2주 차 실시간 수업",
    instructor: "서지민",
    date: "2026년 11월 12일",
    due: "2026년 11월 17일 화요일 밤 11시",
    disclaimer: "이 강의안의 강사·수강생 이름과 예시 제목, 기준 수치는 수업을 위해 지어낸 예시입니다.",
    slides: [
      { n: 1, unit: "표지" },
      { n: 2, unit: "큰 그림 · 세 군데 진단" },
      { n: 3, unit: "가까이 ① · 글자 사이" },
      { n: 4, unit: "실시간 첨삭 · 강사의 답 겹치기" },
      { n: 5, unit: "가까이 ② · 줄 사이와 줄바꿈" },
      { n: 6, unit: "가까이 ③ · 숫자와 단위, 괄호 둘레" },
      { n: 7, unit: "다시 큰 그림 · 전후 비교" },
      { n: 8, unit: "숙제장 · 내 제목 맞추기" },
      { n: 9, unit: "진도표 · 이어서 하기" }
    ],
    glyphs: ["이", "용", "자", "이", "탈", "분", "석"],
    cellW: 78,
    gapSpecs: [
      {
        idx: 0, pair: "이—용", kind: "음절 사이", isSpace: false, min: -12, max: 24,
        raw: 10, teacher: 2,
        hint: "‘이’와 ‘용’ 사이의 빈틈이 다른 칸보다 넓어 보이지 않나요?",
        comment: "‘이’의 세로획과 ‘용’의 둥근 이응 사이에 빈틈이 크게 생깁니다. 2px 안팎으로 좁혀 보시면 어떨까요?"
      },
      {
        idx: 1, pair: "용—자", kind: "음절 사이", isSpace: false, min: -12, max: 24,
        raw: 10, teacher: 4,
        hint: "‘용’ 오른쪽과 ‘자’ 왼쪽이 둥글게 비어 있습니다. 살짝 당겨 보세요.",
        comment: "‘용’ 오른쪽 아래와 ‘자’ 왼쪽 위가 비어 보입니다. 4px 정도로 살짝 당겨 주시면 자연스럽습니다."
      },
      {
        idx: 2, pair: "자—이", kind: "띄어쓰기", isSpace: true, min: 4, max: 44,
        raw: 36, teacher: 24,
        hint: "큰 제목에서 띄어쓰기가 넓으면 두 낱말이 끊겨 보입니다.",
        comment: "큰 제목에서 기본 띄어쓰기는 두 낱말이 남남처럼 보입니다. 24px쯤으로 줄여 한 호흡으로 묶어 보세요."
      },
      {
        idx: 3, pair: "이—탈", kind: "음절 사이", isSpace: false, min: -12, max: 24,
        raw: 10, teacher: 3,
        hint: "‘이’ 뒤쪽의 여백 때문에 ‘탈’이 떨어져 보이지 않나요?",
        comment: "‘이’ 뒤쪽의 여백이 길어 ‘탈’이 떨어져 보입니다. 3px 선으로 좁혀 보시면 낱말이 단단해집니다."
      },
      {
        idx: 4, pair: "탈—분", kind: "띄어쓰기", isSpace: true, min: 4, max: 44,
        raw: 36, teacher: 24,
        hint: "앞 띄어쓰기(‘자—이’)와 박자를 비슷하게 맞춰 보세요.",
        comment: "앞 띄어쓰기(‘자—이’)와 같은 24px로 맞추시면 세 낱말의 박자가 고르게 정돈됩니다."
      },
      {
        idx: 5, pair: "분—석", kind: "음절 사이", isSpace: false, min: -12, max: 24,
        raw: 10, teacher: 7,
        hint: "‘분’과 ‘석’은 획이 꽉 찬 글자입니다. 너무 붙이지 않게 살펴보세요.",
        comment: "‘분’과 ‘석’은 네모꼴이 꽉 차 있습니다. 다른 칸만큼 줄이면 답답하니 7px쯤 숨 쉴 틈을 남겨 주세요."
      }
    ],
    rawGaps: [10, 10, 36, 10, 36, 10],
    teacherGaps: [2, 4, 24, 3, 24, 7],
    samples: {
      seoyeon: {
        name: "김서연 제출본",
        role: "마케팅 기획 4년 차",
        gaps: [5, 4, 24, 4, 24, 3],
        summary: "전체 폭은 강사 답과 0px로 똑같지만, ‘이—용’은 +3px 넓고 ‘분—석’은 −4px 좁습니다. 자간을 한꺼번에 줄이기보다 칸마다 눈으로 살피시면 더 또렷해집니다."
      },
      dohyun: {
        name: "박도현 제출본",
        role: "영업 전략 6년 차",
        gaps: [9, 7, 34, 8, 32, 8],
        summary: "원본보다 전체 폭이 14px 줄었지만 띄어쓰기와 ‘이—용’ 사이가 아직 헐겁습니다. 둥근 초성과 어간을 조금 더 과감하게 좁혀 보시면 어떨까요?"
      },
      raw: {
        name: "미교정 원본",
        role: "PowerPoint 기본값 기준",
        gaps: [10, 10, 36, 10, 36, 10],
        summary: "아무 조정도 하지 않은 기본 상태입니다. 전체 폭이 강사 기준보다 48px 넓어 세 낱말이 한 제목으로 묶이지 않습니다."
      }
    },
    s5Breaks: {
      auto: {
        label: "자동 줄바꿈 그대로 (유지 / 율)",
        lines: ["하반기 신규 구독자 유지", "율 개선 프로젝트"],
        badge: "낱말 갈라짐",
        ok: false,
        note: "‘유지율’이 두 줄로 갈라져 시선이 멈춥니다. 낱말이 끊기지 않는 자리로 옮겨 보시면 어떨까요?"
      },
      orphan: {
        label: "끝 낱말만 내리기 (… 개선 / 프로젝트)",
        lines: ["하반기 신규 구독자 유지율 개선", "프로젝트"],
        badge: "아랫줄 외톨이",
        ok: false,
        note: "끝 낱말 하나만 아랫줄에 떨어져 위아래 균형이 무너집니다. 두 줄의 길이를 비슷하게 나눠 보세요."
      },
      early: {
        label: "앞 두 낱말만 두기 (하반기 신규 / …)",
        lines: ["하반기 신규", "구독자 유지율 개선 프로젝트"],
        badge: "윗줄 무게 부족",
        ok: false,
        note: "윗줄이 6자로 너무 짧아 아랫줄이 무겁게 처져 보입니다. 대상(‘구독자’)까지 윗줄에 올려 보세요."
      },
      meaning: {
        label: "뜻 덩어리로 나누기 (… 구독자 / 유지율 …)",
        lines: ["하반기 신규 구독자", "유지율 개선 프로젝트"],
        badge: "권장 줄바꿈",
        ok: true,
        note: "대상(‘하반기 신규 구독자’)과 목표(‘유지율 개선 프로젝트’)가 윗줄 10자·아랫줄 11자로 균형 있게 나뉘어 한눈에 읽힙니다."
      }
    },
    hwPresets: [
      "신제품 출시 일정",
      "연간 예산 배분안",
      "고객 문의 응대율",
      "가을 행사 운영안",
      "팀 목표 달성 현황",
      "디자인 개편 제안"
    ],
    hwStudents: ["김서연", "박도현", "이민재"],
    hwNotes: [
      "ㅇ·ㅣ 사이를 좁혔습니다",
      "띄어쓰기 간격을 줄였습니다",
      "글자 덩어리 균형을 맞췄습니다"
    ]
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function calcPositions(n, cellW, gaps) {
    var xs = [0], i;
    for (i = 1; i < n; i++) {
      xs.push(xs[i - 1] + cellW + (gaps[i - 1] || 0));
    }
    return xs;
  }

  function calcWidth(n, cellW, gaps) {
    if (n <= 0) { return 0; }
    var sum = 0, i;
    for (i = 0; i < n - 1; i++) { sum += (gaps[i] || 0); }
    return n * cellW + sum;
  }

  function countMoved(gaps, raw) {
    var c = 0, i;
    for (i = 0; i < gaps.length; i++) {
      if (gaps[i] !== raw[i]) { c++; }
    }
    return c;
  }

  function diffGaps(student, teacher) {
    var diffs = [], ok = 0, i, d;
    for (i = 0; i < teacher.length; i++) {
      d = student[i] - teacher[i];
      diffs.push(d);
      if (Math.abs(d) <= 2) { ok++; }
    }
    var sw = calcWidth(teacher.length + 1, DATA.cellW, student);
    var tw = calcWidth(teacher.length + 1, DATA.cellW, teacher);
    return { diffs: diffs, ok: ok, sw: sw, tw: tw, wdiff: sw - tw };
  }

  function parseTitle(str) {
    var cleaned = String(str || "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
    var glyphs = [];
    var spaces = [];
    var i, ch, prevSpace = false;
    for (i = 0; i < cleaned.length; i++) {
      ch = cleaned.charAt(i);
      if (ch === " ") {
        if (glyphs.length > 0) { prevSpace = true; }
      } else {
        if (glyphs.length >= 10) { break; }
        if (glyphs.length > 0) { spaces.push(prevSpace); }
        glyphs.push(ch);
        prevSpace = false;
      }
    }
    var rawGaps = [];
    for (i = 0; i < spaces.length; i++) {
      rawGaps.push(spaces[i] ? 32 : 10);
    }
    var cellW = glyphs.length <= 7 ? 68 : 54;
    var fontSize = glyphs.length <= 7 ? 72 : 58;
    return {
      cleaned: cleaned,
      glyphs: glyphs,
      spaces: spaces,
      rawGaps: rawGaps,
      cellW: cellW,
      fontSize: fontSize
    };
  }

  function buildHeader(slideNum) {
    var info = DATA.slides[slideNum - 1] || { n: slideNum, unit: "" };
    var numStr = (slideNum < 10 ? "0" : "") + slideNum;
    var dots = "";
    for (var i = 1; i <= 9; i++) {
      dots += '<button type="button" class="d-dot' + (i === slideNum ? ' is-cur' : '') +
        '" data-goto="' + i + '" aria-label="' + i + '장으로 이동"></button>';
    }
    return '<div class="d-head">' +
      '<div class="d-head-left">' +
        '<span class="d-slide-no">' + numStr + '</span>' +
        '<span class="d-unit">' + info.unit + '</span>' +
      '</div>' +
      '<div class="d-head-right">' +
        '<span class="d-meta">' + DATA.course + ' · ' + DATA.week + '</span>' +
        '<div class="d-dots">' + dots + '</div>' +
      '</div>' +
    '</div>';
  }

  function checkOverflow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function isIgnoredFontEl(el) {
    if (!el || el.nodeType !== 1) { return true; }
    if (el.closest('[data-deco="1"], .d-sr, .ph-dock, .ph-picker, .ph-edit-bar, .ph-pen-bar, .ph-toast, [id^="ph-"], [id^="ih"]')) {
      return true;
    }
    var tag = el.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TITLE") { return true; }
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { return true; }
    var r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) { return true; }
    return false;
  }

  function checkFonts() {
    var bad = 0;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) { continue; }
      var el = node.parentElement;
      if (isIgnoredFontEl(el)) { continue; }
      var fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < 17.9) { bad++; }
    }
    var inputs = document.querySelectorAll("input[type=text]");
    for (var i = 0; i < inputs.length; i++) {
      if (isIgnoredFontEl(inputs[i])) { continue; }
      if (parseFloat(window.getComputedStyle(inputs[i]).fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(selectors) {
    var list = selectors || D66._overlapSelectors || [];
    var rects = [];
    for (var i = 0; i < list.length; i++) {
      var els = document.querySelectorAll(list[i]);
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        var cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { rects.push(r); }
      }
    }
    var hits = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var ra = rects[a], rb = rects[b];
        if (ra.right > rb.left + 1 && rb.right > ra.left + 1 && ra.bottom > rb.top + 1 && rb.bottom > ra.top + 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  function readAutoProgress() {
    var g = shGet("gaps", null);
    var s4 = shGet("s4", null);
    var s5 = shGet("s5", null);
    var s6 = shGet("s6", null);
    var s7 = shGet("s7", null);
    var hw = shGet("hw", null);
    var m1 = !!(g && g.touched);
    var m2 = !!(s4 && s4.overlayViewed);
    var m3 = !!(s5 && s5.touched);
    var m4 = !!(s6 && s6.num && s6.paren && s6.sub);
    var m5 = !!(s7 && s7.touched);
    var m6 = !!(hw && hw.submitted);
    return { flags: [m1, m2, m3, m4, m5, m6], hw: hw };
  }

  window.D66 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    cloneArr: cloneArr,
    clamp: clamp,
    calcPositions: calcPositions,
    calcWidth: calcWidth,
    countMoved: countMoved,
    diffGaps: diffGaps,
    parseTitle: parseTitle,
    buildHeader: buildHeader,
    checkOverflow: checkOverflow,
    checkFonts: checkFonts,
    checkOverlap: checkOverlap,
    readAutoProgress: readAutoProgress,
    _overlapSelectors: [],
    probe: function () { return ""; },
    zero: function () { },
    go: function () { }
  };
})();
