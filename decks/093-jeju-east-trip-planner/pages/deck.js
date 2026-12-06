/* 덱 093 공통 데이터·계산·저장소·확인 도우미 */
(function () {
  var NS = "d093.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shHasLocal(k) {
    try {
      return localStorage.getItem(NS + k) !== null;
    } catch (e) {
      return false;
    }
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) { }
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var MEMBERS = [
    { id: "m1", name: "강도현", short: "도현", role: "총무·운전", dot: "#2E5E4E", bg: "#E2EFEA", ink: "#1E4437" },
    { id: "m2", name: "박하린", short: "하린", role: "바다·카페", dot: "#1E607A", bg: "#E0EFF5", ink: "#134458" },
    { id: "m3", name: "송태호", short: "태호", role: "먹거리·야식", dot: "#B45309", bg: "#FCEFD9", ink: "#7C3704" },
    { id: "m4", name: "최다은", short: "다은", role: "오름·숲길", dot: "#7C4A2D", bg: "#F4EAE3", ink: "#5A321B" },
    { id: "m5", name: "윤기범", short: "기범", role: "사진·해안", dot: "#5B4B8A", bg: "#ECE8F6", ink: "#3F3266" }
  ];

  var HUBS = {
    air: { id: "hub-air", name: "제주공항", short: "공항", gx: 0, gy: 5, mx: 56, my: 118 },
    stay: { id: "hub-stay", name: "구좌 돌담집", short: "세화 숙소", gx: 32, gy: 5, mx: 378, my: 118 }
  };

  var SPOTS = [
    { id: "s01", no: 1, name: "함덕 서우봉 해변", zone: "조천·함덕", who: "m2", cat: "해변", gx: 15, gy: 2, mx: 205, my: 85, stay: 70, note: "에메랄드 바다 안 보면 제주 온 거 아니지" },
    { id: "s02", no: 2, name: "조천 해물라면집", zone: "조천·함덕", who: "m3", cat: "밥", gx: 11, gy: 4, mx: 162, my: 108, stay: 60, note: "공항 내리자마자 뜨끈한 국물부터 시작" },
    { id: "s03", no: 3, name: "함덕 해변 카페거리", zone: "조천·함덕", who: "m2", cat: "카페", gx: 17, gy: 5, mx: 228, my: 122, stay: 60, note: "바다 앞에서 커피 한 잔은 못 참아" },
    { id: "s04", no: 4, name: "동백동산 곶자왈", zone: "조천·함덕", who: "m4", cat: "오름·숲", gx: 18, gy: 9, mx: 236, my: 166, stay: 90, note: "평지 숲길이라 운동화 신고 가볍게 걷기 좋아" },
    { id: "s05", no: 5, name: "김녕 해변", zone: "김녕·월정", who: "m5", cat: "해변", gx: 22, gy: 1, mx: 276, my: 72, stay: 60, note: "풍력발전기 배경으로 다섯 단체사진 필수" },
    { id: "s06", no: 6, name: "김녕 해안도로", zone: "김녕·월정", who: "m1", cat: "풍경", gx: 25, gy: 3, mx: 306, my: 96, stay: 40, note: "창문 열고 달리면 피로 싹 가신다" },
    { id: "s07", no: 7, name: "월정리 바다 카페", zone: "김녕·월정", who: "m2", cat: "카페", gx: 28, gy: 1, mx: 338, my: 74, stay: 60, note: "노을 질 때 의자 앉아서 사진 백 장 건지자" },
    { id: "s08", no: 8, name: "월정리 갈비국수집", zone: "김녕·월정", who: "m3", cat: "밥", gx: 27, gy: 5, mx: 328, my: 124, stay: 65, note: "고기 듬뿍 올라가서 다섯 다 든든해" },
    { id: "s09", no: 9, name: "세화 오일장 포구", zone: "세화·구좌", who: "m1", cat: "풍경", gx: 33, gy: 2, mx: 392, my: 82, stay: 60, note: "숙소 코앞이라 아침 산책 겸 장 보기 딱" },
    { id: "s10", no: 10, name: "구좌 흑돼지 골목", zone: "세화·구좌", who: "m3", cat: "밥", gx: 35, gy: 6, mx: 412, my: 132, stay: 90, note: "첫날 저녁은 무조건 흑돼지에 멜젓이지" },
    { id: "s11", no: 11, name: "구좌 당근 디저트집", zone: "세화·구좌", who: "m2", cat: "카페", gx: 37, gy: 3, mx: 434, my: 96, stay: 55, note: "구좌 와서 당근케이크 안 먹으면 서운해" },
    { id: "s12", no: 12, name: "비자림 숲길", zone: "세화·구좌", who: "m4", cat: "오름·숲", gx: 30, gy: 9, mx: 356, my: 164, stay: 90, note: "비자나무 냄새 맡으면 머리 맑아진다" },
    { id: "s13", no: 13, name: "다랑쉬오름", zone: "세화·구좌", who: "m4", cat: "오름·숲", gx: 34, gy: 11, mx: 398, my: 188, stay: 100, note: "조금 숨차도 정상 분화구 뷰가 끝판왕" },
    { id: "s14", no: 14, name: "용눈이오름", zone: "세화·구좌", who: "m5", cat: "오름·숲", gx: 37, gy: 13, mx: 430, my: 212, stay: 80, note: "능선 곡선이 예술이라 필름 챙겨 갈 거임" },
    { id: "s15", no: 15, name: "성산일출봉", zone: "성산·우도", who: "m1", cat: "풍경", gx: 42, gy: 10, mx: 478, my: 176, stay: 90, note: "정상 안 올라도 해안 길만 걸으면 충분해" },
    { id: "s16", no: 16, name: "우도 반나절 투어", zone: "성산·우도", who: "m2", cat: "풍경", gx: 46, gy: 5, mx: 518, my: 116, stay: 210, note: "땅콩 아이스크림 먹고 전기자전거 돌자" },
    { id: "s17", no: 17, name: "섭지코지 해안", zone: "성산·우도", who: "m5", cat: "해변", gx: 41, gy: 15, mx: 468, my: 234, stay: 75, note: "등대까지 이어지는 10월 억새밭이 핵심" },
    { id: "s18", no: 18, name: "성산 갈치조림집", zone: "성산·우도", who: "m3", cat: "밥", gx: 44, gy: 13, mx: 500, my: 210, stay: 80, note: "통갈치 한 냄비 시키면 밥 두 공기 순삭" },
    { id: "s19", no: 19, name: "표선 해변", zone: "표선·중산간", who: "m5", cat: "해변", gx: 33, gy: 22, mx: 388, my: 316, stay: 80, note: "썰물 때 넓게 열리는 모래밭 꼭 찍고 싶어" },
    { id: "s20", no: 20, name: "사려니숲길", zone: "표선·중산간", who: "m4", cat: "오름·숲", gx: 15, gy: 17, mx: 204, my: 258, stay: 110, note: "삼나무 숲길 한 시간 걸으면 스트레스 끝" },
    { id: "s21", no: 21, name: "성읍 민속마을", zone: "표선·중산간", who: "m1", cat: "풍경", gx: 30, gy: 17, mx: 356, my: 258, stay: 70, note: "돌담 초가길 천천히 한 바퀴 돌기 적당해" },
    { id: "s22", no: 22, name: "아부오름", zone: "표선·중산간", who: "m1", cat: "오름·숲", gx: 24, gy: 13, mx: 296, my: 212, stay: 60, note: "십 분만 오르면 돼서 아무도 안 투덜거려" }
  ];

  var DAYS = [
    { idx: 0, label: "1일차 금", date: "10/8", color: "#1E607A", start: "air", end: "stay", driveLimit: 120, totalLimit: 360 },
    { idx: 1, label: "2일차 토", date: "10/9", color: "#B45309", start: "stay", end: "stay", driveLimit: 120, totalLimit: 540 },
    { idx: 2, label: "3일차 일", date: "10/10", color: "#2E5E4E", start: "stay", end: "stay", driveLimit: 120, totalLimit: 540 },
    { idx: 3, label: "4일차 월", date: "10/11", color: "#6B4E8A", start: "stay", end: "air", driveLimit: 120, totalLimit: 360 }
  ];

  var DEFAULT_PLAN = [
    ["s02", "s01", "s10"],
    ["s12", "s15", "s18", "s17"],
    ["s09", "s07", "s08", "s05"],
    ["s11", "s22", "s03"]
  ];

  var DEFAULT_COND = {
    m1: { late: false, sober: false, drive: false },
    m2: { late: false, sober: false, drive: false },
    m3: { late: false, sober: false, drive: false },
    m4: { late: false, sober: false, drive: false },
    m5: { late: false, sober: false, drive: false }
  };

  var REAL_COND = {
    m1: { late: false, sober: false, drive: true },
    m2: { late: false, sober: false, drive: false },
    m3: { late: true, sober: false, drive: false },
    m4: { late: false, sober: true, drive: false },
    m5: { late: false, sober: false, drive: false }
  };

  var DEFAULT_VOTE = { m1: "", m2: "", m3: "", m4: "", m5: "" };

  var TASKS = [
    { key: "stay", label: "숙소 (구좌 돌담집 3박)" },
    { key: "car", label: "렌터카 (9인승 카니발)" },
    { key: "food", label: "식당 (흑돼지·갈치 예약)" },
    { key: "etc", label: "카페·배편 시간 확인" }
  ];

  var DEFAULT_OWNERS = { stay: "m1", car: "m5", food: "m3", etc: "m2" };

  var BUDGET = { stayPerNight: 240000, car: 300000, foodPerDay: 60000, drink: 120000, basePerPerson: 468000 };

  var spotMap = {};
  SPOTS.forEach(function (s) { spotMap[s.id] = s; });
  var memberMap = {};
  MEMBERS.forEach(function (m) { memberMap[m.id] = m; });

  function getSpot(id) { return spotMap[id] || null; }
  function getMember(id) { return memberMap[id] || null; }

  function driveMin(a, b) {
    if (!a || !b || a.id === b.id) { return 0; }
    var d = Math.hypot(a.gx - b.gx, a.gy - b.gy);
    var raw = (d * 1.2 / 42) * 60 + 5;
    return Math.max(10, Math.round(raw / 5) * 5);
  }

  function dayStats(dayIdx, ids) {
    var cfg = DAYS[dayIdx];
    var list = (ids || []).filter(function (id) { return !!spotMap[id]; });
    if (list.length === 0) {
      return {
        idx: dayIdx, count: 0, drive: 0, stay: 0, total: 0,
        driveLimit: cfg.driveLimit, totalLimit: cfg.totalLimit,
        overDrive: false, overTotal: false, over: false, points: []
      };
    }
    var pts = [HUBS[cfg.start]];
    var stay = 0;
    for (var i = 0; i < list.length; i++) {
      var sp = spotMap[list[i]];
      pts.push(sp);
      stay += sp.stay;
    }
    pts.push(HUBS[cfg.end]);
    var drive = 0;
    for (var j = 0; j < pts.length - 1; j++) {
      drive += driveMin(pts[j], pts[j + 1]);
    }
    var total = drive + stay;
    var overDrive = drive > cfg.driveLimit;
    var overTotal = total > cfg.totalLimit;
    return {
      idx: dayIdx, count: list.length, drive: drive, stay: stay, total: total,
      driveLimit: cfg.driveLimit, totalLimit: cfg.totalLimit,
      overDrive: overDrive, overTotal: overTotal, over: overDrive || overTotal,
      points: pts
    };
  }

  function calcCosts(cond) {
    var c = cond || DEFAULT_COND;
    var n1 = 0, nonDrivers = 0, drinkers = 0;
    MEMBERS.forEach(function (m) {
      var o = c[m.id] || {};
      if (!o.late) { n1++; }
      if (!o.drive) { nonDrivers++; }
      if (!o.sober) { drinkers++; }
    });
    var stayTotal = n1 === 0 ? BUDGET.stayPerNight * 2 : BUDGET.stayPerNight * 3;
    var stayNight1 = n1 > 0 ? Math.round(BUDGET.stayPerNight / n1) : 0;
    var stayNight23 = Math.round((BUDGET.stayPerNight * 2) / 5);
    var carTotal = BUDGET.car;
    var carShare = nonDrivers > 0 ? Math.round(carTotal / nonDrivers) : Math.round(carTotal / 5);
    var drinkTotal = drinkers > 0 ? BUDGET.drink : 0;
    var drinkShare = drinkers > 0 ? Math.round(drinkTotal / drinkers) : 0;

    var foodTotal = 0;
    var rows = [];
    var minC = Infinity, maxC = -Infinity;
    MEMBERS.forEach(function (m) {
      var o = c[m.id] || {};
      var stay = (o.late ? 0 : stayNight1) + stayNight23;
      var car = (nonDrivers > 0 && o.drive) ? 0 : carShare;
      var food = (o.late ? 3 : 4) * BUDGET.foodPerDay;
      var drink = o.sober ? 0 : drinkShare;
      var sum = stay + car + food + drink;
      foodTotal += food;
      if (sum < minC) { minC = sum; }
      if (sum > maxC) { maxC = sum; }
      rows.push({
        id: m.id, member: m, late: !!o.late, sober: !!o.sober, drive: !!o.drive,
        stay: stay, car: car, food: food, drink: drink, total: sum,
        delta: sum - BUDGET.basePerPerson
      });
    });
    var notes = [];
    if (nonDrivers === 0) { notes.push("다섯 다 운전이면 렌터카 공평하게 60,000원씩!"); }
    if (drinkers === 0) { notes.push("술값 0원! 건전한 여행"); }
    if (n1 === 0) { notes.push("다 늦으면 2박 3일!"); }
    return {
      rows: rows,
      stayTotal: stayTotal, carTotal: carTotal, foodTotal: foodTotal, drinkTotal: drinkTotal,
      totalAll: stayTotal + carTotal + foodTotal + drinkTotal,
      minCost: minC, maxCost: maxC, diff: maxC - minC,
      notes: notes
    };
  }

  function voteSummary(vote) {
    var v = vote || DEFAULT_VOTE;
    var a = 0, b = 0, p = 0;
    MEMBERS.forEach(function (m) {
      if (v[m.id] === "A") { a++; }
      else if (v[m.id] === "B") { b++; }
      else { p++; }
    });
    var win = a >= 3 ? "A" : (b >= 3 ? "B" : "");
    return { aCount: a, bCount: b, pending: p, winner: win };
  }

  function fmtWon(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
  }

  function fmtMan(n) {
    var v = n / 10000;
    return (v === Math.floor(v) ? String(v) : v.toFixed(1));
  }

  function fmtHM(min) {
    var h = Math.floor(min / 60);
    var m = min % 60;
    if (h === 0) { return m + "분"; }
    if (m === 0) { return h + "시간"; }
    return h + "시간 " + m + "분";
  }

  function sanitizePlan(p) {
    if (!Array.isArray(p) || p.length !== 4) { return clone(DEFAULT_PLAN); }
    var seen = {};
    var out = [[], [], [], []];
    for (var d = 0; d < 4; d++) {
      var arr = Array.isArray(p[d]) ? p[d] : [];
      for (var i = 0; i < arr.length; i++) {
        var id = arr[i];
        if (spotMap[id] && !seen[id] && out[d].length < 6) {
          seen[id] = true;
          out[d].push(id);
        }
      }
    }
    return out;
  }

  function sanitizeCond(c) {
    var out = clone(DEFAULT_COND);
    if (!c || typeof c !== "object") { return out; }
    MEMBERS.forEach(function (m) {
      if (c[m.id] && typeof c[m.id] === "object") {
        out[m.id] = { late: !!c[m.id].late, sober: !!c[m.id].sober, drive: !!c[m.id].drive };
      }
    });
    return out;
  }

  function sanitizeVote(v) {
    var out = clone(DEFAULT_VOTE);
    if (!v || typeof v !== "object") { return out; }
    MEMBERS.forEach(function (m) {
      if (v[m.id] === "A" || v[m.id] === "B") { out[m.id] = v[m.id]; }
    });
    return out;
  }

  function sanitizeOwners(o) {
    var out = clone(DEFAULT_OWNERS);
    if (!o || typeof o !== "object") { return out; }
    TASKS.forEach(function (t) {
      if (memberMap[o[t.key]]) { out[t.key] = o[t.key]; }
    });
    return out;
  }

  function mapBaseSVG(viewH) {
    var h = viewH || 400;
    var scaleY = h >= 390 ? 354 : (h - 22);
    return ''
      + '<g class="map-grid" stroke="#C6D6DC" stroke-width="0.7" opacity="0.7">'
      + '<line x1="140" y1="0" x2="140" y2="' + h + '"/><line x1="280" y1="0" x2="280" y2="' + h + '"/>'
      + '<line x1="420" y1="0" x2="420" y2="' + h + '"/><line x1="0" y1="120" x2="560" y2="120"/>'
      + '<line x1="0" y1="240" x2="560" y2="240"/></g>'
      /* 제주 동쪽 본섬 해안선 */
      + '<path d="M 0,108 L 36,104 L 74,98 L 122,92 L 166,80 L 210,64 L 266,54 L 332,56 L 392,66 L 444,82 L 486,124 L 502,162 L 516,184 L 510,218 L 486,252 L 442,292 L 396,334 L 344,352 L 248,364 L 112,374 L 0,382 Z" fill="#E8EFE2" stroke="#8CA396" stroke-width="1.5"/>'
      /* 우도 섬 */
      + '<path d="M 505,104 C 514,96 530,98 534,112 C 538,125 526,134 514,132 C 504,130 499,114 505,104 Z" fill="#E8EFE2" stroke="#8CA396" stroke-width="1.4"/>'
      /* 중산간 고지대 & 등고선 4단 */
      + '<path d="M 22,196 C 95,152 215,134 328,150 C 410,162 452,202 422,256 C 386,312 248,332 108,334 L 0,342 L 0,210 Z" fill="#DDE6D3"/>'
      + '<g fill="none" stroke="#BDC9B4" stroke-width="1.1">'
      + '<path d="M 48,224 C 122,182 224,166 320,180 C 386,190 412,226 382,268 C 344,306 218,316 96,318"/>'
      + '<path d="M 88,254 C 148,216 232,204 304,216 C 350,224 364,250 336,278 C 304,300 202,304 114,302"/>'
      + '<path d="M 134,274 C 176,246 238,238 286,248 C 314,254 316,274 288,288 C 254,298 188,296 144,290"/>'
      + '<path d="M 358,158 C 392,162 418,178 416,204 C 414,224 384,232 356,222 C 334,212 332,164 358,158 Z"/>'
      + '</g>'
      /* 주요 도로 약도선 (일주동로·번영로·비자림로) */
      + '<g fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round">'
      + '<path d="M 56,118 Q 145,98 205,85 Q 272,72 338,74 Q 405,84 478,176 Q 486,216 468,234 Q 428,284 388,316"/>'
      + '<path d="M 56,118 Q 165,162 236,166 Q 302,166 356,164 Q 388,168 478,176"/>'
      + '<path d="M 204,258 Q 272,228 296,212 Q 334,186 356,164"/>'
      + '</g>'
      + '<g fill="none" stroke="#A7B8AD" stroke-width="1.1" stroke-dasharray="4 3" stroke-linecap="round">'
      + '<path d="M 56,118 Q 145,98 205,85 Q 272,72 338,74 Q 405,84 478,176 Q 486,216 468,234 Q 428,284 388,316"/>'
      + '<path d="M 56,118 Q 165,162 236,166 Q 302,166 356,164 Q 388,168 478,176"/>'
      + '<path d="M 204,258 Q 272,228 296,212 Q 334,186 356,164"/>'
      + '</g>'
      /* 거점 2곳 (공항, 세화 숙소) */
      + '<g class="map-hubs">'
      + '<rect x="46" y="108" width="20" height="20" rx="4" fill="#1A2421" stroke="#FFFFFF" stroke-width="1.8"/>'
      + '<text class="pin-num" x="56" y="118">공</text>'
      + '<text class="map-deco hub-name" x="56" y="141" text-anchor="middle">제주공항</text>'
      + '<rect x="368" y="108" width="20" height="20" rx="4" fill="#1B5E4A" stroke="#FFFFFF" stroke-width="1.8"/>'
      + '<text class="pin-num" x="378" y="118">숙</text>'
      + '<text class="map-deco hub-name" x="378" y="102" text-anchor="middle">세화숙소</text>'
      + '</g>'
      /* 나침반 & 축척 & 좌표 눈금 (.map-deco 12px) */
      + '<g class="map-compass" transform="translate(524, 30)">'
      + '<circle cx="0" cy="0" r="14" fill="#F3F5EF" stroke="#8CA396" stroke-width="1"/>'
      + '<polygon points="0,-10 3.5,2 0,0 -3.5,2" fill="#1A2421"/>'
      + '<text class="map-deco" x="0" y="11" text-anchor="middle">N</text></g>'
      + '<text class="map-deco" x="14" y="20">33°30\'N · 126°30\'E~126°58\'E</text>'
      + '<g transform="translate(16,' + scaleY + ')">'
      + '<rect x="0" y="0" width="50" height="5" fill="#1A2421"/>'
      + '<rect x="50" y="0" width="50" height="5" fill="#FFFFFF" stroke="#1A2421" stroke-width="1"/>'
      + '<text class="map-deco" x="0" y="-4">0</text>'
      + '<text class="map-deco" x="50" y="-4" text-anchor="middle">5</text>'
      + '<text class="map-deco" x="100" y="-4" text-anchor="middle">10</text>'
      + '<text class="map-deco" x="112" y="-4">km (어림)</text></g>';
  }

  function tap(sel) {
    var el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) { return false; }
    var ev;
    try {
      ev = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 });
    } catch (e) {
      ev = document.createEvent("MouseEvents");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    el.dispatchEvent(ev);
    return true;
  }

  function checkFit() {
    return String(document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720);
  }

  function checkFonts() {
    var bad = 0;
    var all = document.querySelectorAll("body *");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") { continue; }
      if (el.closest && el.closest(".map-deco, .sheet-code, .fn-notice, .pin-num, .ph-noedit, .ph-dock, .ph-picker, .ph-edit-bar, .ph-pen-bar, [data-noshape]")) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { bad++; }
    }
    return bad;
  }

  function checkData() {
    var pts = SPOTS.concat([HUBS.air, HUBS.stay]);
    var minGap = Infinity;
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        var d = Math.hypot(pts[i].mx - pts[j].mx, pts[i].my - pts[j].my);
        if (d < minGap) { minGap = d; }
      }
    }
    var placed = 0;
    DEFAULT_PLAN.forEach(function (arr) { placed += arr.length; });
    var c0 = calcCosts(DEFAULT_COND);
    var c1 = calcCosts(REAL_COND);
    var rCosts = c1.rows.map(function (r) { return r.total; }).join(",");
    var budgetOk = (c0.totalAll === 2340000 && c1.totalAll === 2280000 && rCosts === "426000,501000,381000,471000,501000");
    return "spots=" + SPOTS.length + ";members=" + MEMBERS.length + ";placed=" + placed + ";pool=" + (SPOTS.length - placed)
      + ";minPinGap=" + (minGap >= 30 ? "ok" : Math.round(minGap))
      + ";budget=" + (budgetOk ? "ok" : "bad");
  }

  window.J93 = {
    DATA: {
      members: MEMBERS,
      hubs: HUBS,
      spots: SPOTS,
      days: DAYS,
      defaultPlan: DEFAULT_PLAN,
      defaultCond: DEFAULT_COND,
      realCond: REAL_COND,
      defaultVote: DEFAULT_VOTE,
      tasks: TASKS,
      defaultOwners: DEFAULT_OWNERS,
      budget: BUDGET
    },
    clone: clone,
    getSpot: getSpot,
    getMember: getMember,
    driveMin: driveMin,
    dayStats: dayStats,
    calcCosts: calcCosts,
    voteSummary: voteSummary,
    fmtWon: fmtWon,
    fmtMan: fmtMan,
    fmtHM: fmtHM,
    sanitizePlan: sanitizePlan,
    sanitizeCond: sanitizeCond,
    sanitizeVote: sanitizeVote,
    sanitizeOwners: sanitizeOwners,
    mapBaseSVG: mapBaseSVG,
    shGet: shGet,
    shHasLocal: shHasLocal,
    shSet: shSet,
    shDel: shDel,
    tap: tap,
    checkFit: checkFit,
    checkFonts: checkFonts,
    checkData: checkData
  };
})();
