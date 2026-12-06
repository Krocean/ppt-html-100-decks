/* 덱 029 공통 자료·공유 저장소·계산·점검 도우미 */
(function (w) {
  var NS = "d029.";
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

  function clampInt(n, lo, hi) {
    var x = Number(n);
    if (!isFinite(x)) { return lo; }
    x = Math.round(x);
    if (x < lo) { return lo; }
    if (x > hi) { return hi; }
    return x;
  }

  function emptyV1() { return { a: 0, b: 0, skip: 0, locked: false, t: 0 }; }
  function emptyV2() { return { a: 0, b: 0, none: 0, locked: false, secPerPost: 1.7, t: 0 }; }

  function normV1(o) {
    if (!o || typeof o !== "object") { return emptyV1(); }
    return {
      a: clampInt(o.a, 0, 20),
      b: clampInt(o.b, 0, 20),
      skip: clampInt(o.skip, 0, 20),
      locked: !!o.locked,
      t: Number(o.t) || 0
    };
  }

  function normV2(o) {
    if (!o || typeof o !== "object") { return emptyV2(); }
    var sp = Number(o.secPerPost);
    if (sp !== 1.2 && sp !== 1.7 && sp !== 2.5) { sp = 1.7; }
    return {
      a: clampInt(o.a, 0, 20),
      b: clampInt(o.b, 0, 20),
      none: clampInt(o.none, 0, 20),
      locked: !!o.locked,
      secPerPost: sp,
      t: Number(o.t) || 0
    };
  }

  function calcV1(raw) {
    var v = normV1(raw);
    var total = v.a + v.b + v.skip;
    var valid = v.a + v.b;
    var pctA = valid > 0 ? Math.round((v.a * 100) / valid) : 0;
    var pctB = valid > 0 ? (100 - pctA) : 0;
    var win = "empty";
    if (total > 0) {
      if (valid === 0) { win = "skip"; }
      else if (v.a > v.b) { win = "A"; }
      else if (v.b > v.a) { win = "B"; }
      else { win = "tie"; }
    }
    return { a: v.a, b: v.b, skip: v.skip, locked: v.locked, total: total, valid: valid, pctA: pctA, pctB: pctB, win: win };
  }

  function calcV2(raw) {
    var v = normV2(raw);
    var total = v.a + v.b + v.none;
    var pctA = 0, pctB = 0, pctN = 0;
    if (total > 0) {
      if (v.none === 0) {
        pctA = Math.round((v.a * 100) / total);
        pctB = 100 - pctA;
        pctN = 0;
      } else {
        pctA = Math.round((v.a * 100) / total);
        pctB = Math.round((v.b * 100) / total);
        pctN = Math.max(0, 100 - pctA - pctB);
      }
    }
    var win = "empty";
    if (total > 0) {
      if (v.none > v.a && v.none > v.b) { win = "none"; }
      else if (v.a > v.b) { win = "A"; }
      else if (v.b > v.a) { win = "B"; }
      else { win = "tie"; }
    }
    return { a: v.a, b: v.b, none: v.none, locked: v.locked, secPerPost: v.secPerPost, total: total, pctA: pctA, pctB: pctB, pctN: pctN, win: win };
  }

  function fmtDelta(n) {
    if (n > 0) { return "+" + n + "%p"; }
    if (n < 0) { return "\u2212" + Math.abs(n) + "%p"; }
    return "0%p";
  }

  var VERDICT_COPY = {
    "pending": {
      tag: "투표 대기",
      title: "2장과 3장의 투표를 마치면 두 결과가 나란히 뜹니다"
    },
    "flip-to-B": {
      tag: "판정 · 뒤집힘",
      title: "회의실의 A안이 피드 1.7초에서 B안에게 밀렸습니다"
    },
    "flip-to-A": {
      tag: "판정 · 뒤집힘",
      title: "회의실의 B안이 피드 1.7초에서 A안에게 밀렸습니다"
    },
    "same-A": {
      tag: "판정 · 일치",
      title: "회의실과 피드가 일치한 드문 안입니다: A안 승리"
    },
    "same-B": {
      tag: "판정 · 일치",
      title: "회의실과 피드가 일치한 드문 안입니다: B안 승리"
    },
    "both-forgotten": {
      tag: "판정 · 경고",
      title: "두 시안 모두 1.7초 안에 남지 못했습니다. 첫 0.5초부터 고쳐야 합니다"
    },
    "tie": {
      tag: "판정 · 동률",
      title: "표가 갈렸습니다. 아래 첫 0.5초 노출 요소로 가려 보십시오"
    }
  };

  function judge(raw1, raw2) {
    var c1 = calcV1(raw1);
    var c2 = calcV2(raw2);
    var code = "tie";
    var rec = "B";
    if (c1.win === "empty" || c2.win === "empty") {
      code = "pending";
      rec = c2.win === "A" ? "A" : "B";
    } else if (c2.win === "none") {
      code = "both-forgotten";
      rec = "B";
    } else if (c1.win === "A" && c2.win === "B") {
      code = "flip-to-B";
      rec = "B";
    } else if (c1.win === "B" && c2.win === "A") {
      code = "flip-to-A";
      rec = "A";
    } else if (c1.win === "A" && c2.win === "A") {
      code = "same-A";
      rec = "A";
    } else if (c1.win === "B" && c2.win === "B") {
      code = "same-B";
      rec = "B";
    } else {
      code = "tie";
      rec = c2.win === "A" ? "A" : "B";
    }
    var dA = c2.pctA - c1.pctA;
    var dB = c2.pctB - c1.pctB;
    var copy = VERDICT_COPY[code];
    var spStr = c2.secPerPost + "초";
    var title = copy.title.replace(/1\.7초/g, spStr);
    return {
      c1: c1, c2: c2, code: code, rec: rec,
      dA: dA, dB: dB,
      dAText: (c1.total > 0 && c2.total > 0) ? fmtDelta(dA) : "—",
      dBText: (c1.total > 0 && c2.total > 0) ? fmtDelta(dB) : "—",
      tag: copy.tag, title: title
    };
  }

  function easeInOutCubic(x) {
    return x < 0.5 ? (4 * x * x * x) : (1 - Math.pow(-2 * x + 2, 3) / 2);
  }

  function feedPos(elapsedSec, secPerPost) {
    var sp = (secPerPost === 1.2 || secPerPost === 2.5) ? secPerPost : 1.7;
    var stepMs = Math.round(sp * 1000);
    var totalMs = stepMs * 12;
    var tMs = Math.max(0, Math.round(elapsedSec * 1000));
    if (tMs >= totalMs) {
      return { idx: 12, u: 0, offset: 12 * 480, done: true, totalSec: Number((totalMs / 1000).toFixed(1)) };
    }
    var idx = Math.floor(tMs / stepMs);
    var u = (tMs - idx * stepMs) / stepMs;
    var drift = u <= 0.78 ? (u / 0.78) * 44 : 44 + easeInOutCubic((u - 0.78) / 0.22) * 436;
    return {
      idx: idx, u: u, offset: idx * 480 + drift, done: false,
      totalSec: Number((totalMs / 1000).toFixed(1))
    };
  }

  var DATA = {
    posts: [
      { id: "p01", handle: "@morningsoup", meta: "4분 전", av: "국", avBg: "#9A3412", caption: "비 오는 아침에는 역시 뜨거운 국물 한 숟가락", react: "좋아요 84 · 댓글 6", ad: "" },
      { id: "p02", handle: "@seoul_stride", meta: "11분 전", av: "런", avBg: "#0F766E", caption: "출근 전 강변 6.4킬로미터 완료. 바람이 차다", react: "좋아요 129 · 댓글 11", ad: "" },
      { id: "p03", handle: "@cat_bory", meta: "18분 전", av: "보", avBg: "#B45309", caption: "햇빛 한 뼘 옮겨 갈 때마다 따라 눕는 보리", react: "좋아요 312 · 댓글 19", ad: "" },
      { id: "adA", handle: "@zizik_official", meta: "광고", av: "지", avBg: "#0047AB", caption: "일상의 소음을 내려놓는 한 모금, 무가당 탄산수 지직", react: "자세히 보기", ad: "A" },
      { id: "p05", handle: "@bread_note", meta: "27분 전", av: "빵", avBg: "#92400E", caption: "방금 나온 소금빵 세 개 중 두 개는 오는 길에 사라짐", react: "좋아요 204 · 댓글 15", ad: "" },
      { id: "p06", handle: "@desk_grid", meta: "34분 전", av: "책", avBg: "#334155", caption: "선 정리만 했는데 방이 두 평은 넓어진 기분", react: "좋아요 156 · 댓글 9", ad: "" },
      { id: "p07", handle: "@rainy_bus", meta: "41분 전", av: "버", avBg: "#1E3A8A", caption: "퇴근길 701번 막차, 창밖 불빛이 물감처럼 번진다", react: "좋아요 98 · 댓글 7", ad: "" },
      { id: "p08", handle: "@plant_balcony", meta: "52분 전", av: "잎", avBg: "#166534", caption: "물 준 지 사흘 만에 새 잎이 또 하나 올라왔다", react: "좋아요 173 · 댓글 12", ad: "" },
      { id: "adB", handle: "@zizik_official", meta: "광고", av: "지", avBg: "#C81D11", caption: "단맛 빼고 타격감만 남겼다. 강탄산수 지직", react: "자세히 보기", ad: "B" },
      { id: "p10", handle: "@noodle_log", meta: "1시간 전", av: "면", avBg: "#9F1239", caption: "점심 내기에서 이겨서 얻어먹는 열무국수 곱빼기", react: "좋아요 241 · 댓글 22", ad: "" },
      { id: "p11", handle: "@night_bookshop", meta: "1시간 전", av: "책", avBg: "#581C87", caption: "목차만 훑으려다 결국 두 권 안고 나온 저녁", react: "좋아요 118 · 댓글 8", ad: "" },
      { id: "p12", handle: "@bridge_lights", meta: "2시간 전", av: "강", avBg: "#1F2937", caption: "야근 마치고 건너는 다리, 오늘도 수고했다", react: "좋아요 267 · 댓글 14", ad: "" }
    ],
    stops: [
      {
        t: 0.0, label: "0.0초 진입",
        a: { head: "상단 빈 여백만 진입", body: "화면 아래에서 올라올 때 첫 칸이 은회색 여백이라 광고인지 구분되지 않습니다.", flags: [0, 0, 0] },
        b: { head: "노란 번개와 '설탕 0.' 진입", body: "강한 검정·노랑 대비가 스크롤하던 엄지를 멈추게 하며 핵심 속성이 먼저 뜹니다.", flags: [0, 1, 0] }
      },
      {
        t: 0.5, label: "0.5초 첫 시선",
        a: { head: "병 목선만 노출 · 단서 0개", body: "진입 반 초가 지나도 카피와 제품명은 아직 화면 밖에 머물러 있습니다.", flags: [0, 0, 0] },
        b: { head: "'설탕 0. 탄산 2배.' + 캔 포착", body: "첫 반 초 안에 제품 속성과 강탄산 캔 실루엣이 한 시선에 모두 들어옵니다.", flags: [1, 1, 1] }
      },
      {
        t: 1.0, label: "1.0초 인지",
        a: { head: "'고요가 목을 적신다' 진입", body: "카피는 보이지만 무가당 여부와 브랜드명은 여전히 하단에 가려 있습니다.", flags: [0, 0, 1] },
        b: { head: "제품명 '지직'과 속성 고정", body: "붉은 띠의 브랜드명까지 정중앙에 걸리며 어떤 제품인지 기억이 굳어집니다.", flags: [1, 1, 1] }
      },
      {
        t: 1.7, label: "1.7초 이탈",
        a: { head: "하단 '지직'이 스치고 이탈", body: "브랜드명이 겨우 보이는 순간 다음 게시물에 밀려 화면 밖으로 사라집니다.", flags: [1, 0, 1] },
        b: { head: "세 단서 모두 남긴 채 이탈", body: "브랜드·무가당·강탄산 세 가지가 모두 각인된 상태로 다음 게시물로 넘어갑니다.", flags: [1, 1, 1] }
      }
    ],
    quarters: [
      {
        q: 1, label: "Q1 · 1~3월", pct: 20, budget10: 24, budgetText: "2.4억 원", theme: "0.5초 소재 검증",
        B: {
          action: "번개·속성 카피 6종 변주 제작 후 1.7초 회상 시험 선행",
          deliver: "세로 피드 영상 6편 · 고대비 정지 카드 12종 · 14일차 시험 보고",
          kpi: "1.7초 피드 회상률 60% 이상 통과 소재만 Q2 본집행 투입"
        },
        A: {
          action: "상단 여백을 20%로 줄이고 브랜드명을 첫 시선에 올린 개정안 6종 시험",
          deliver: "세로 피드 6편 · 프리미엄 정지 보드 4종 · 0.5초 시선 보강안",
          kpi: "0.5초 시점 브랜드 인지율 55% 이상 확보 후 Q2 확대"
        }
      },
      {
        q: 2, label: "Q2 · 4~6월", pct: 35, budget10: 42, budgetText: "4.2억 원", theme: "성수기 집중 집행",
        B: {
          action: "초여름 야외·편의점 구매 시점 겨냥한 모바일 피드 집중 투하",
          deliver: "6초 숏폼 8편 · 피드 카드 16종 · 편의점 냉장 매대 POP 연계",
          kpi: "편의점 주간 회전율과 '지직' 브랜드 검색량 동시 추적"
        },
        A: {
          action: "식탁·브런치·홈카페 맥락에 맞춘 무가당 탄산수 피드 집중 집행",
          deliver: "6초 숏폼 6편 · 에디토리얼 피드 12종 · 식탁 페어링 안내 카드",
          kpi: "무가당 탄산수 선호도 및 온라인 정기 재구매율 추적"
        }
      },
      {
        q: 3, label: "Q3 · 7~9월", pct: 30, budget10: 36, budgetText: "3.6억 원", theme: "리필·변주 확장",
        B: {
          action: "한여름 갈증·야식 페어링으로 상단 카피만 교체하며 피로도 차단",
          deliver: "변주 피드 12종 · 도심 정류장 고대비 포스터 4종",
          kpi: "피드 이탈률 상승 감지 시 2주 주기로 카피 즉시 교체"
        },
        A: {
          action: "여름 휴가·저녁 식사 맥락으로 여백 톤 변주 및 2차 리테스트",
          deliver: "피드 10종 · 잡지형 디지털 브랜드 북 · 0.5초 구간 재점검",
          kpi: "1.7초 회상률 50% 유지 여부 확인 후 2차 레이아웃 개편"
        }
      },
      {
        q: 4, label: "Q4 · 10~12월", pct: 15, budget10: 18, budgetText: "1.8억 원", theme: "결산·이듬해 설계",
        B: {
          action: "연간 피드 기억률 결산 및 2028년 신규 향 2종 파일럿 제작",
          deliver: "연간 성과 결산서 · 신제품 2종 1.7초 사전 시험 시안",
          kpi: "연간 매체 효율과 회상률 개선폭으로 재계약 근거 확정"
        },
        A: {
          action: "브랜드 자산 지수 결산 및 연말 프리미엄 선물세트 라인 확장",
          deliver: "연간 성과 결산서 · 연말 선물세트 보드 및 피드 시안 4종",
          kpi: "프리미엄 포지셔닝 유지 및 재구매 비중 종합 평가"
        }
      }
    ]
  };

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function countSmallText() {
    var root = document.getElementById("deck-root");
    if (!root) { return -1; }
    var all = root.querySelectorAll("*");
    var cnt = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest(".is-deco") || el.closest("svg")) { continue; }
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "SVG") { continue; }
      if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 17.9) { cnt++; }
    }
    return cnt;
  }

  function countOverlaps(selectors) {
    var rects = [];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el && el.offsetParent !== null) { rects.push(el.getBoundingClientRect()); }
    }
    var hits = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 && r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  function renderHeader(activeSlide) {
    var el = document.getElementById("d-top");
    if (!el) { return; }
    var labels = ["01 도발", "02 회의실", "03 피드", "04 판정", "05 제안"];
    var nav = "";
    for (var i = 0; i < labels.length; i++) {
      var n = i + 1;
      nav += '<button type="button" class="nav-step' + (n === activeSlide ? ' is-on' : '') + '" data-goto="' + n + '">' + labels[i] + '</button>';
    }
    el.innerHTML = '<div class="d-brand">스튜디오 열두평 · 청명음료 「지직」 연간 PT</div><nav class="d-nav" aria-label="슬라이드 이동">' + nav + '</nav>';
  }

  w.D29 = {
    DATA: DATA,
    shGet: shGet, shSet: shSet, shDel: shDel,
    emptyV1: emptyV1, emptyV2: emptyV2,
    normV1: normV1, normV2: normV2,
    calcV1: calcV1, calcV2: calcV2,
    fmtDelta: fmtDelta, judge: judge, feedPos: feedPos,
    checkOverflow: checkOverflow,
    countSmallText: countSmallText,
    countOverlaps: countOverlaps,
    renderHeader: renderHeader
  };
})(window);

/* 시안 A/B 및 피드 게시물 10종 인라인 SVG·HTML 생성기 */
(function (w) {
  var D29 = w.D29;

  function bottleSvg(strokeColor) {
    return '<svg viewBox="0 0 120 180" width="100%" height="100%" aria-hidden="true">' +
      '<rect x="49" y="10" width="22" height="10" fill="none" stroke="' + strokeColor + '" stroke-width="2"/>' +
      '<path d="M51 20 L51 50 C51 64 34 72 34 92 L34 166 C34 171 38 174 44 174 L76 174 C82 174 86 171 86 166 L86 92 C86 72 69 64 69 50 L69 20" fill="#F8F9FA" stroke="' + strokeColor + '" stroke-width="2"/>' +
      '<line x1="42" y1="104" x2="78" y2="104" stroke="#B7C0CC" stroke-width="1.2"/>' +
      '<line x1="42" y1="142" x2="78" y2="142" stroke="#B7C0CC" stroke-width="1.2"/>' +
      '<circle cx="52" cy="118" r="2.2" fill="none" stroke="#0047AB" stroke-width="1.2"/>' +
      '<circle cx="65" cy="126" r="1.6" fill="none" stroke="#0047AB" stroke-width="1.2"/>' +
      '<circle cx="58" cy="133" r="2.6" fill="none" stroke="#0047AB" stroke-width="1.2"/>' +
      '<circle cx="66" cy="113" r="1.4" fill="none" stroke="#0047AB" stroke-width="1.2"/>' +
      '<line x1="44" y1="88" x2="44" y2="156" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '</svg>';
  }

  function canSvg() {
    return '<svg viewBox="0 0 140 180" width="100%" height="100%" aria-hidden="true">' +
      '<g transform="translate(70 90) rotate(-10) translate(-70 -90)">' +
      '<rect x="34" y="24" width="72" height="132" rx="10" fill="#F4F4F0" stroke="#0B0B0B" stroke-width="4"/>' +
      '<rect x="42" y="16" width="56" height="10" rx="3" fill="#D4D4CE" stroke="#0B0B0B" stroke-width="3"/>' +
      '<rect x="34" y="54" width="72" height="58" fill="#C81D11"/>' +
      '<polygon points="62,56 80,56 68,80 82,80 56,110 64,84 52,84" fill="#FFE600"/>' +
      '<text x="70" y="138" text-anchor="middle" font-size="14" font-weight="900" fill="#0B0B0B">355mL</text>' +
      '</g>' +
      '<circle cx="24" cy="48" r="7" fill="#FFE600" stroke="#0B0B0B" stroke-width="2.5"/>' +
      '<circle cx="118" cy="36" r="9" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="2.5"/>' +
      '<circle cx="122" cy="122" r="6" fill="#FFE600" stroke="#0B0B0B" stroke-width="2"/>' +
      '<circle cx="20" cy="134" r="5" fill="#FFFFFF"/>' +
      '</svg>';
  }

  function verticalAdHtml(which, mini) {
    if (which === "A") {
      return '<div class="v-ad-a' + (mini ? ' is-mini' : '') + '">' +
        '<div class="v-a-top-space"></div>' +
        '<div class="v-a-bottle">' + bottleSvg("#2E3748") + '</div>' +
        '<div class="v-a-copy">고요가 목을 적신다.</div>' +
        '<div class="v-a-brand">지직 · 무가당 탄산수</div>' +
      '</div>';
    }
    return '<div class="v-ad-b' + (mini ? ' is-mini' : '') + '">' +
      '<svg class="v-b-bg" viewBox="0 0 340 316" preserveAspectRatio="none" aria-hidden="true">' +
        '<polygon points="210,0 340,0 248,136 314,136 160,316 202,172 136,172" fill="#FFE600" opacity="0.22"/>' +
        '<polygon points="236,0 296,0 232,102 276,102 184,230 210,126 170,126" fill="#FFE600"/>' +
      '</svg>' +
      '<div class="v-b-head">설탕 0.<br>탄산 2배.</div>' +
      '<div class="v-b-mid">' +
        '<div class="v-b-badge">당류 0g · 355mL</div>' +
        '<div style="width:118px;height:146px">' + canSvg() + '</div>' +
      '</div>' +
      '<div class="v-b-strip">강탄산수 지직</div>' +
    '</div>';
  }

  function postVisual(id) {
    if (id === "adA") { return verticalAdHtml("A", false); }
    if (id === "adB") { return verticalAdHtml("B", false); }
    var svgs = {
      p01: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#F3E8DC"/>' +
        '<rect x="0" y="214" width="340" height="102" fill="#D9C2AC"/>' +
        '<ellipse cx="170" cy="222" rx="108" ry="26" fill="#3B2F2F"/>' +
        '<path d="M72 178 Q76 258 170 258 Q264 258 268 178 Z" fill="#241D1D" stroke="#0B0B0B" stroke-width="3"/>' +
        '<ellipse cx="170" cy="178" rx="98" ry="24" fill="#C45E2C" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="132" y="168" width="22" height="16" fill="#F7EBD5" stroke="#0B0B0B" stroke-width="2"/>' +
        '<rect x="184" y="172" width="18" height="14" fill="#F7EBD5" stroke="#0B0B0B" stroke-width="2"/>' +
        '<circle cx="164" cy="178" r="7" fill="#3F7D3B"/>' +
        '<path d="M126 138 C118 112 138 96 128 68" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M170 132 C162 104 182 88 172 56" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M214 140 C206 114 224 98 214 72" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>' +
        '</svg>',
      p02: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#DCECE8"/>' +
        '<rect x="0" y="186" width="340" height="74" fill="#8CC5C2"/>' +
        '<path d="M24 268 L94 198 L164 224 L236 138 L314 114" fill="none" stroke="#0F766E" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="24" cy="268" r="9" fill="#0B0B0B"/><circle cx="314" cy="114" r="10" fill="#FFE600" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="24" y="24" width="152" height="68" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="3"/>' +
        '<text x="38" y="68" font-size="34" font-weight="900" fill="#0B0B0B">6.4 km</text>' +
        '<text x="38" y="84" font-size="13" font-weight="700" fill="#474747">06:18 AM · 34:12</text>' +
        '</svg>',
      p03: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#E9E4D8"/>' +
        '<polygon points="74,0 296,0 246,316 24,316" fill="#FDF2B8"/>' +
        '<rect x="0" y="232" width="340" height="84" fill="#C7B299" stroke="#0B0B0B" stroke-width="3"/>' +
        '<ellipse cx="176" cy="212" rx="72" ry="42" fill="#36322E" stroke="#0B0B0B" stroke-width="3"/>' +
        '<circle cx="128" cy="186" r="30" fill="#36322E" stroke="#0B0B0B" stroke-width="3"/>' +
        '<polygon points="104,172 112,142 128,162" fill="#36322E" stroke="#0B0B0B" stroke-width="3"/>' +
        '<polygon points="132,162 148,142 154,172" fill="#36322E" stroke="#0B0B0B" stroke-width="3"/>' +
        '<path d="M116 188 Q122 193 128 188 M134 188 Q140 193 146 188" fill="none" stroke="#FFE600" stroke-width="2.5"/>' +
        '<path d="M244 218 Q284 220 278 192" fill="none" stroke="#36322E" stroke-width="12" stroke-linecap="round"/>' +
        '</svg>',
      p05: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#F7EFE2"/>' +
        '<circle cx="170" cy="172" r="110" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="3"/>' +
        '<path d="M84 188 C94 114 246 114 256 188 C258 214 230 226 170 226 C110 226 82 214 84 188 Z" fill="#D48B3C" stroke="#0B0B0B" stroke-width="3"/>' +
        '<path d="M124 134 Q132 174 122 222 M170 124 Q174 174 170 226 M216 134 Q208 174 218 222" fill="none" stroke="#9C5B1B" stroke-width="4"/>' +
        '<rect x="148" y="150" width="8" height="8" fill="#FFFFFF"/><rect x="184" y="146" width="7" height="7" fill="#FFFFFF"/><rect x="166" y="168" width="8" height="8" fill="#FFFFFF"/>' +
        '</svg>',
      p06: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#D8D6CF"/>' +
        '<rect x="24" y="28" width="292" height="260" fill="#ECEAE3" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="44" y="154" width="186" height="86" fill="#1E293B" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="54" y="166" width="166" height="14" fill="#94A3B8"/>' +
        '<rect x="54" y="188" width="166" height="14" fill="#94A3B8"/>' +
        '<rect x="54" y="210" width="122" height="14" fill="#FFE600"/>' +
        '<circle cx="272" cy="196" r="28" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="3"/>' +
        '<circle cx="272" cy="196" r="18" fill="#5C3A21"/>' +
        '<rect x="44" y="50" width="252" height="76" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="3"/>' +
        '<line x1="60" y1="74" x2="210" y2="74" stroke="#0B0B0B" stroke-width="4"/>' +
        '<line x1="60" y1="96" x2="170" y2="96" stroke="#64748B" stroke-width="4"/>' +
        '</svg>',
      p07: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#172554"/>' +
        '<rect x="18" y="18" width="304" height="240" fill="#1E3A8A" stroke="#0B0B0B" stroke-width="4"/>' +
        '<circle cx="88" cy="126" r="28" fill="#FDE047" opacity="0.7"/>' +
        '<circle cx="176" cy="158" r="22" fill="#F87171" opacity="0.75"/>' +
        '<circle cx="246" cy="118" r="32" fill="#93C5FD" opacity="0.55"/>' +
        '<circle cx="124" cy="194" r="14" fill="#FDE047" opacity="0.55"/>' +
        '<line x1="62" y1="42" x2="54" y2="94" stroke="#DBEAFE" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="144" y1="54" x2="136" y2="112" stroke="#DBEAFE" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="218" y1="36" x2="210" y2="90" stroke="#DBEAFE" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="278" y1="76" x2="270" y2="132" stroke="#DBEAFE" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="0" y="258" width="340" height="58" fill="#0F172A"/>' +
        '<text x="24" y="294" font-size="18" font-weight="900" fill="#FFE600">BUS 701</text>' +
        '</svg>',
      p08: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#E7EFE5"/>' +
        '<rect x="0" y="240" width="340" height="76" fill="#D6D3CB" stroke="#0B0B0B" stroke-width="3"/>' +
        '<polygon points="78,192 152,192 142,256 88,256" fill="#C25E3B" stroke="#0B0B0B" stroke-width="3"/>' +
        '<polygon points="196,204 266,204 258,256 204,256" fill="#B45309" stroke="#0B0B0B" stroke-width="3"/>' +
        '<line x1="115" y1="192" x2="115" y2="112" stroke="#166534" stroke-width="5"/>' +
        '<ellipse cx="94" cy="134" rx="26" ry="14" transform="rotate(-24 94 134)" fill="#22C55E" stroke="#0B0B0B" stroke-width="2.5"/>' +
        '<ellipse cx="136" cy="120" rx="28" ry="14" transform="rotate(20 136 120)" fill="#16A34A" stroke="#0B0B0B" stroke-width="2.5"/>' +
        '<line x1="231" y1="204" x2="231" y2="138" stroke="#166534" stroke-width="5"/>' +
        '<ellipse cx="214" cy="150" rx="22" ry="12" transform="rotate(-28 214 150)" fill="#4ADE80" stroke="#0B0B0B" stroke-width="2.5"/>' +
        '<ellipse cx="248" cy="144" rx="22" ry="12" transform="rotate(24 248 144)" fill="#22C55E" stroke="#0B0B0B" stroke-width="2.5"/>' +
        '</svg>',
      p10: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#FCE7E7"/>' +
        '<path d="M58 176 Q68 272 170 272 Q272 272 282 176 Z" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="3"/>' +
        '<ellipse cx="170" cy="176" rx="112" ry="28" fill="#DC2626" stroke="#0B0B0B" stroke-width="3"/>' +
        '<path d="M114 166 Q170 150 226 168 M102 182 Q170 198 238 180" fill="none" stroke="#FDE68A" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="146" y1="42" x2="146" y2="170" stroke="#FDE68A" stroke-width="7"/>' +
        '<line x1="162" y1="42" x2="162" y2="170" stroke="#FDE68A" stroke-width="7"/>' +
        '<line x1="178" y1="42" x2="178" y2="170" stroke="#FDE68A" stroke-width="7"/>' +
        '<line x1="94" y1="54" x2="256" y2="42" stroke="#0B0B0B" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="94" y1="74" x2="256" y2="54" stroke="#0B0B0B" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="212" cy="172" r="14" fill="#FFFFFF" stroke="#0B0B0B" stroke-width="2.5"/>' +
        '<circle cx="212" cy="172" r="7" fill="#FACC15"/>' +
        '</svg>',
      p11: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#291E18"/>' +
        '<rect x="24" y="34" width="292" height="248" fill="#3F2D22" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="38" y="70" width="28" height="86" fill="#E2E8F0" stroke="#0B0B0B" stroke-width="2"/>' +
        '<rect x="68" y="84" width="24" height="72" fill="#C81D11" stroke="#0B0B0B" stroke-width="2"/>' +
        '<rect x="94" y="64" width="30" height="92" fill="#0047AB" stroke="#0B0B0B" stroke-width="2"/>' +
        '<rect x="126" y="80" width="26" height="76" fill="#F59E0B" stroke="#0B0B0B" stroke-width="2"/>' +
        '<rect x="24" y="156" width="292" height="14" fill="#1F1611"/>' +
        '<polygon points="222,102 272,102 288,154 206,154" fill="#FFE600" stroke="#0B0B0B" stroke-width="3"/>' +
        '<rect x="244" y="154" width="8" height="96" fill="#0B0B0B"/>' +
        '<rect x="44" y="194" width="136" height="58" fill="#F7F5EE" stroke="#0B0B0B" stroke-width="3"/>' +
        '<line x1="60" y1="214" x2="152" y2="214" stroke="#0B0B0B" stroke-width="3"/>' +
        '<line x1="60" y1="232" x2="128" y2="232" stroke="#64748B" stroke-width="3"/>' +
        '</svg>',
      p12: '<svg viewBox="0 0 340 316" width="340" height="316" aria-hidden="true">' +
        '<rect width="340" height="316" fill="#0F172A"/>' +
        '<rect x="0" y="190" width="340" height="126" fill="#1E293B"/>' +
        '<path d="M0 166 Q85 96 170 166 Q255 96 340 166" fill="none" stroke="#94A3B8" stroke-width="4"/>' +
        '<line x1="0" y1="168" x2="340" y2="168" stroke="#E2E8F0" stroke-width="6"/>' +
        '<line x1="85" y1="106" x2="85" y2="194" stroke="#E2E8F0" stroke-width="6"/>' +
        '<line x1="255" y1="106" x2="255" y2="194" stroke="#E2E8F0" stroke-width="6"/>' +
        '<circle cx="48" cy="164" r="5" fill="#FFE600"/><circle cx="128" cy="164" r="5" fill="#FFE600"/>' +
        '<circle cx="212" cy="164" r="5" fill="#FFE600"/><circle cx="292" cy="164" r="5" fill="#FFE600"/>' +
        '<line x1="48" y1="212" x2="48" y2="278" stroke="#FFE600" stroke-width="4" stroke-dasharray="8 8"/>' +
        '<line x1="128" y1="208" x2="128" y2="270" stroke="#FFE600" stroke-width="4" stroke-dasharray="8 8"/>' +
        '<line x1="212" y1="212" x2="212" y2="282" stroke="#FFE600" stroke-width="4" stroke-dasharray="8 8"/>' +
        '<line x1="292" y1="206" x2="292" y2="272" stroke="#FFE600" stroke-width="4" stroke-dasharray="8 8"/>' +
        '</svg>'
    };
    return svgs[id] || "";
  }

  D29.bottleSvg = bottleSvg;
  D29.canSvg = canSvg;
  D29.verticalAdHtml = verticalAdHtml;
  D29.postVisual = postVisual;
})(window);
