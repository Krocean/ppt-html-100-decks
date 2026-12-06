(function () {
  var NS = "d009.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) { }
  }

  // [code, area, tag, size, seats, deposit, rev, rent, utility, supplies, floor, checks]
  var RAW_STORES = [
    ["S01","학원가","경기 학원가 · 4층",29,42,3000,560,250,88,78,4,2],
    ["S02","학원가","인천 학원가 · 3층",31,44,3000,620,245,90,82,3,3],
    ["S03","학원가","대전 학원가 · 3층",30,44,4000,760,240,92,88,3,6],
    ["S04","학원가","부산 학원가 · 2층",31,46,4000,840,235,94,90,2,9],
    ["S05","학원가","서울 학원가 · 2층",32,48,5000,920,260,96,94,2,10],
    ["S06","학원가","경기 학원가 · 2층",32,48,5000,1000,250,96,96,2,12],
    ["S07","학원가","서울 학원가 · 2층",33,50,6000,1160,275,98,102,2,15],
    ["S08","학원가","경기 학원가 · 4층",38,54,3500,660,340,114,90,4,2],
    ["S09","학원가","인천 학원가 · 4층",39,56,4000,740,335,114,92,4,3],
    ["S10","학원가","부산 학원가 · 3층",40,58,4500,820,315,116,94,3,5],
    ["S11","학원가","대전 학원가 · 3층",41,60,5000,900,310,116,98,3,7],
    ["S12","학원가","대구 학원가 · 2층",40,58,4000,960,295,116,100,2,8],
    ["S13","학원가","경기 학원가 · 2층",40,60,5000,1040,290,118,104,2,11],
    ["S14","학원가","서울 학원가 · 2층",41,62,5500,1100,300,120,106,2,12],
    ["S15","학원가","경기 학원가 · 2층",42,62,5000,1160,305,120,110,2,13],
    ["S16","학원가","경기 학원가 · 2층",42,64,6000,1240,310,122,112,2,14],
    ["S17","학원가","서울 학원가 · 2층",43,64,6000,1320,315,122,116,2,15],
    ["S18","학원가","서울 학원가 · 2층",43,66,7000,1400,325,124,120,2,16],
    ["S19","학원가","경기 학원가 · 2층",41,60,8000,1120,360,120,108,2,10],
    ["S20","학원가","서울 학원가 · 1층",42,64,9000,1360,380,124,118,1,14],
    ["S21","학원가","서울 학원가 · 2층",43,66,10000,1480,400,126,122,2,16],
    ["S22","학원가","경기 학원가 · 4층",48,70,5000,820,410,138,110,4,2],
    ["S23","학원가","인천 학원가 · 3층",49,72,5500,880,410,140,112,3,3],
    ["S24","학원가","부산 학원가 · 3층",50,74,6000,1040,385,140,118,3,6],
    ["S25","학원가","대구 학원가 · 2층",50,74,6500,1140,380,142,122,2,9],
    ["S26","학원가","경기 학원가 · 2층",51,76,7000,1220,380,144,124,2,11],
    ["S27","학원가","대전 학원가 · 2층",51,76,7500,1280,375,144,126,2,12],
    ["S28","학원가","서울 학원가 · 3층",52,78,8000,1420,390,146,130,3,14],
    ["S29","학원가","경기 학원가 · 2층",52,80,9000,1540,410,148,134,2,15],
    ["S30","학원가","서울 학원가 · 2층",53,82,10000,1680,440,150,138,2,18],
    ["S31","학원가","경기 학원가 · 4층",58,86,7000,940,480,162,132,4,2],
    ["S32","학원가","부산 학원가 · 3층",59,88,8000,1240,450,164,138,3,7],
    ["S33","학원가","경기 학원가 · 2층",60,90,9000,1400,460,166,142,2,10],
    ["S34","학원가","서울 학원가 · 2층",62,94,10000,1660,460,168,148,2,15],
    ["S35","학원가","서울 학원가 · 2층",63,96,11000,1860,490,172,154,2,18],
    ["S36","대학가","서울 대학가 · 5층",28,40,3000,480,260,88,78,5,2],
    ["S37","대학가","부산 대학가 · 3층",30,42,3500,580,240,90,80,3,5],
    ["S38","대학가","대전 대학가 · 3층",31,44,4000,720,230,92,86,3,7],
    ["S39","대학가","광주 대학가 · 2층",31,46,4500,820,225,94,90,2,9],
    ["S40","대학가","서울 대학가 · 2층",32,48,5000,980,260,96,96,2,12],
    ["S41","대학가","서울 대학가 · 2층",33,50,6000,1180,285,98,102,2,16],
    ["S42","대학가","서울 대학가 · 5층",38,54,3500,580,355,112,90,5,1],
    ["S43","대학가","대구 대학가 · 4층",39,56,4000,680,320,114,92,4,3],
    ["S44","대학가","경기 대학가 · 2층",40,58,4500,720,315,114,94,2,2],
    ["S45","대학가","부산 대학가 · 3층",40,58,5000,860,300,116,98,3,6],
    ["S46","대학가","대전 대학가 · 2층",41,60,5000,940,295,118,100,2,8],
    ["S47","대학가","서울 대학가 · 2층",41,62,5500,1040,310,118,104,2,10],
    ["S48","대학가","경기 대학가 · 2층",42,62,6000,1120,315,120,108,2,12],
    ["S49","대학가","서울 대학가 · 3층",42,64,7000,1320,350,122,116,3,15],
    ["S50","대학가","서울 대학가 · 1층",43,64,8000,1460,385,124,120,1,17],
    ["S51","대학가","부산 대학가 · 4층",48,70,5000,780,395,138,110,4,2],
    ["S52","대학가","대구 대학가 · 3층",49,72,5500,840,385,140,112,3,5],
    ["S53","대학가","광주 대학가 · 2층",50,74,6000,1040,370,140,118,2,8],
    ["S54","대학가","경기 대학가 · 2층",51,76,7000,1180,385,142,124,2,10],
    ["S55","대학가","서울 대학가 · 2층",51,76,7500,1280,395,144,126,2,11],
    ["S56","대학가","서울 대학가 · 2층",52,78,8000,1460,400,146,132,2,14],
    ["S57","대학가","서울 대학가 · 2층",53,80,9000,1600,430,148,136,2,16],
    ["S58","대학가","서울 대학가 · 3층",59,88,8000,1360,470,164,142,3,9],
    ["S59","대학가","서울 대학가 · 2층",61,92,9500,1720,475,168,150,2,15],
    ["S60","주거지","인천 주거지 · 4층",28,40,2500,480,225,86,76,4,2],
    ["S61","주거지","충남 주거지 · 3층",29,42,3000,540,220,88,78,3,6],
    ["S62","주거지","경기 주거지 · 2층",30,44,3000,580,215,88,80,2,3],
    ["S63","주거지","경남 주거지 · 3층",30,44,3500,660,210,90,84,3,7],
    ["S64","주거지","대전 주거지 · 2층",31,44,4000,720,205,90,86,2,8],
    ["S65","주거지","경기 주거지 · 2층",31,46,4000,800,215,92,88,2,10],
    ["S66","주거지","부산 주거지 · 2층",32,46,4500,880,225,94,92,2,11],
    ["S67","주거지","서울 주거지 · 2층",32,48,5000,980,240,96,96,2,13],
    ["S68","주거지","경기 주거지 · 1층",33,50,5500,1120,250,98,100,1,3],
    ["S69","주거지","인천 주거지 · 4층",38,54,3000,540,300,112,88,4,2],
    ["S70","주거지","대구 주거지 · 3층",39,56,3500,640,295,112,90,3,6],
    ["S71","주거지","충북 주거지 · 2층",40,58,4000,680,285,114,92,2,3],
    ["S72","주거지","경북 주거지 · 3층",40,58,4000,760,265,114,94,3,7],
    ["S73","주거지","대전 주거지 · 2층",40,60,4500,840,260,116,96,2,9],
    ["S74","주거지","경기 주거지 · 2층",41,60,5000,920,265,116,100,2,10],
    ["S75","주거지","부산 주거지 · 2층",41,62,5000,980,270,118,102,2,11],
    ["S76","주거지","경기 주거지 · 2층",42,62,5500,1040,275,118,104,2,12],
    ["S77","주거지","서울 주거지 · 2층",42,64,6000,1120,290,120,108,2,13],
    ["S78","주거지","경기 주거지 · 2층",43,64,6500,1240,300,122,112,2,15],
    ["S79","주거지","서울 주거지 · 1층",43,66,7500,1360,330,124,116,1,17],
    ["S80","주거지","인천 주거지 · 4층",48,70,4500,760,355,136,108,4,2],
    ["S81","주거지","충남 주거지 · 2층",49,72,5000,800,335,138,110,2,3],
    ["S82","주거지","대전 주거지 · 3층",50,74,5500,980,330,140,116,3,8],
    ["S83","주거지","경기 주거지 · 2층",51,76,6500,1100,340,142,120,2,10],
    ["S84","주거지","부산 주거지 · 2층",52,78,7500,1220,350,144,124,2,12],
    ["S85","주거지","경기 주거지 · 2층",53,80,8500,1460,370,146,132,2,16],
    ["S86","주거지","경기 주거지 · 3층",58,86,6000,1240,410,162,136,3,9],
    ["S87","주거지","서울 주거지 · 2층",62,94,8000,1640,430,168,146,2,16]
  ];

  var DATA = {
    DEFAULT_COND: { area: "학원가", size: 40, deposit: 5000 },
    AREAS: ["학원가", "대학가", "주거지"],
    SIZES: [30, 40, 50, 60],
    DEPOSIT_CHIPS: [3000, 5000, 8000, 10000],
    COSTS: [
      { name: "가맹비", to: "한칸 본사", hq: true, vals: { 30: 1000, 40: 1000, 50: 1000, 60: 1000 }, note: "상표·운영 매뉴얼" },
      { name: "교육·개점 지원비", to: "한칸 본사", hq: true, vals: { 30: 300, 40: 300, 50: 300, 60: 300 }, note: "현장 교육·초기 세팅" },
      { name: "키오스크·출입 관제", to: "한칸 본사(설비)", hq: true, vals: { 30: 850, 40: 850, 50: 1050, 60: 1050 }, note: "50평 이상 보조 단말" },
      { name: "초도 물품", to: "한칸 본사(공급)", hq: true, vals: { 30: 150, 40: 180, 50: 210, 60: 240 }, note: "개점 첫 달 분량" },
      { name: "인테리어·가구(평당 210)", to: "시공 협력·자체", hq: false, vals: { 30: 6300, 40: 8400, 50: 10500, 60: 12600 }, note: "감리비 0원·선택 시공" },
      { name: "냉난방·전기·소방·간판", to: "외부 전문 시공", hq: false, vals: { 30: 1450, 40: 1800, 50: 2150, 60: 2500 }, note: "건물 조건 따라 가감" }
    ],
    SEATS_BY_SIZE: { 30: 44, 40: 60, 50: 74, 60: 90 },
    REV_PRESETS: [
      { rev: 800, label: "월 800만 (하위권)" },
      { rev: 1040, label: "월 1,040만 (40평 중간)" },
      { rev: 1400, label: "월 1,400만 (40평 상위)" },
      { rev: 1800, label: "월 1,800만 (대형 상위)" }
    ],
    CAUSES: [
      {
        id: 1,
        title: "원인 1 · 매출 대비 임대료 40% 이상",
        short: "임대료 비중 40% 이상",
        test: function (s) { return s.rent / s.rev >= 0.40; },
        metric: function (s) { return "임대 " + (s.rent / s.rev * 100).toFixed(1) + "%"; },
        advice: "이 조건이시면 이 점은 꼭 보셔야 합니다. 예상 매출이 아니라 보수적 매출 기준으로 임대료가 35%를 넘으면 계약을 권하지 않습니다.",
        picks: ["S42", "S69", "S36"]
      },
      {
        id: 2,
        title: "원인 2 · 3층 이상 · 간판 시인성 부족",
        short: "3층 이상 입지",
        test: function (s) { return s.floor >= 3; },
        metric: function (s) { return s.floor + "층 입지"; },
        advice: "3층 이상은 임대료가 싸 보여도 첫 방문객 유입이 절반 가까이 줍니다. 엘리베이터 안내와 1층 입간판 자리를 먼저 확인하셔야 합니다.",
        picks: ["S42", "S36", "S08"]
      },
      {
        id: 3,
        title: "원인 3 · 월 현장 점검 4회 미만 방치",
        short: "월 점검 4회 미만",
        test: function (s) { return s.checks < 4; },
        metric: function (s) { return "월 " + s.checks + "회 점검"; },
        advice: "무인 매장이라도 주 2회 이상 직접 들러 청소와 좌석 소음을 살펴야 합니다. 아예 손을 놓으시면 단골부터 빠져나갑니다.",
        picks: ["S42", "S69", "S08"]
      }
    ],
    EXIT_MONTHS: [6, 12, 18, 24, 36],
    BUYBACK: { 6: 350, 12: 280, 18: 210, 24: 140, 36: 0 },
    ZONES: {
      "학원가": { radius: 400, walk: "도보 약 6분권", rPx: 140, nearest: 520, nearestLabel: "기존 한칸 점포 · 520m", demand: "대형 학원 14곳 · 중·고교 3곳", blocks: ["대형 학원 밀집", "중·고교 3곳", "버스 환승 정류장"] },
      "대학가": { radius: 450, walk: "도보 약 7분권", rPx: 158, nearest: 580, nearestLabel: "기존 한칸 점포 · 580m", demand: "대학 정문·후문 원룸촌 · 지하철역 1곳", blocks: ["대학 정문·후문", "원룸·오피스텔", "지하철역 출구"] },
      "주거지": { radius: 600, walk: "도보 약 9분권", rPx: 196, nearest: 740, nearestLabel: "기존 한칸 점포 · 740m", demand: "아파트 4,200세대 · 초·중·고 4곳", blocks: ["대단지 아파트", "초·중·고 4곳", "근린 상가 거리"] }
    },
    SLOTS: ["오늘 16:00", "오늘 16:40", "내일 10:30", "내일 14:00"],
    TOPICS: ["입지 검토", "자금·대출", "기존 점포 양수", "손익 상세"]
  };

  function calc(raw) {
    var s = Array.isArray(raw) ? {
      code: raw[0], area: raw[1], tag: raw[2], size: raw[3], seats: raw[4],
      deposit: raw[5], rev: raw[6], rent: raw[7], utility: raw[8],
      supplies: raw[9], floor: raw[10], checks: raw[11]
    } : raw;
    var royaltyFee = Math.round(s.rev * 0.03);
    var kioskFee = 22;
    var cardFee = Math.round(s.rev * 0.018);
    var exp = s.rent + royaltyFee + kioskFee + cardFee + s.utility + s.supplies;
    var net = s.rev - exp;
    var tier = net <= 165 ? "low" : (net >= 580 ? "top" : "mid");
    return {
      code: s.code, area: s.area, tag: s.tag, size: s.size, seats: s.seats,
      deposit: s.deposit, rev: s.rev, rent: s.rent, utility: s.utility,
      supplies: s.supplies, floor: s.floor, checks: s.checks,
      royaltyFee: royaltyFee, kioskFee: kioskFee, cardFee: cardFee,
      exp: exp, net: net, tier: tier
    };
  }

  var ALL_CACHE = null;
  function all() {
    if (!ALL_CACHE) {
      ALL_CACHE = RAW_STORES.map(calc);
    }
    return ALL_CACHE;
  }

  function sortByNet(arr) {
    return arr.slice().sort(function (a, b) {
      if (a.net !== b.net) { return a.net - b.net; }
      if (a.rev !== b.rev) { return a.rev - b.rev; }
      return a.code < b.code ? -1 : 1;
    });
  }

  function match(area, size, deposit) {
    var list = all().filter(function (s) {
      return s.area === area &&
        Math.abs(s.size - size) <= 5 &&
        Math.abs(s.deposit - deposit) <= 2000;
    });
    return sortByNet(list);
  }

  function pick3(list) {
    if (!list || list.length < 3) { return null; }
    var s = sortByNet(list);
    return {
      low: s[0],
      mid: s[Math.floor((s.length - 1) / 2)],
      high: s[s.length - 1]
    };
  }

  function fmt(n) {
    var neg = n < 0;
    var s = String(Math.abs(Math.round(n)));
    var out = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + out;
  }

  function fmtEok(n) {
    if (n >= 10000) {
      var eok = Math.floor(n / 10000);
      var rem = n % 10000;
      return rem === 0 ? (eok + "억 원") : (eok + "억 " + fmt(rem) + "만 원");
    }
    return fmt(n) + "만 원";
  }

  function calcCost(size) {
    var hq = 0, ext = 0;
    var rows = DATA.COSTS.map(function (c) {
      var v = c.vals[size];
      if (c.hq) { hq += v; } else { ext += v; }
      return { name: c.name, to: c.to, hq: c.hq, val: v, note: c.note };
    });
    var total = hq + ext;
    return { rows: rows, hq: hq, ext: ext, total: total, hqPct: (hq / total * 100).toFixed(1), extPct: (ext / total * 100).toFixed(1) };
  }

  function calcHqMonthly(rev) {
    var roy = Math.round(rev * 0.03);
    var kio = 22, kioCost = 11, kioMargin = 11;
    var goods = Math.round(rev * 0.035);
    var goodsCost = Math.round(goods * 0.82);
    var goodsMargin = goods - goodsCost;
    var paid = roy + kio + goods;
    var hqCost = kioCost + goodsCost;
    var hqMargin = roy + kioMargin + goodsMargin;
    return {
      rev: rev, roy: roy, kio: kio, kioCost: kioCost, kioMargin: kioMargin,
      goods: goods, goodsCost: goodsCost, goodsMargin: goodsMargin,
      paid: paid, hqCost: hqCost, hqMargin: hqMargin,
      rate: (hqMargin / rev * 100).toFixed(1),
      royShare: (roy / hqMargin * 100).toFixed(1)
    };
  }

  function calcExit(months, mode) {
    var rem = 36 - months;
    var cancelFee = months === 36 ? 0 : Math.min(rem * 15, 360);
    var transferFee = months === 36 ? 0 : 200;
    var buyback = DATA.BUYBACK[months];
    return {
      months: months, rem: rem, mode: mode,
      cancelFee: cancelFee, transferFee: transferFee, buyback: buyback,
      pay: mode === "cancel" ? cancelFee : transferFee
    };
  }

  function renderPosBar(slideNum) {
    var bar = document.getElementById("pos-bar");
    if (!bar) { return; }
    var pg = (slideNum < 10 ? "0" : "") + slideNum + " / 09";
    bar.innerHTML =
      '<div class="pos-sys" data-chrome="1"><span class="pos-dot"></span>' +
      '<span>한칸 POS v4.2 · 가맹 설명회 단말 · 2026.12.06</span></div>' +
      '<div class="pos-nav">' +
      '<button type="button" class="pos-nav-btn' + (slideNum === 2 ? ' is-now' : '') + '" data-goto="2">질문 목록</button>' +
      '<button type="button" class="pos-nav-btn' + (slideNum === 3 ? ' is-now' : '') + '" data-goto="3">조건 조회</button>' +
      '<button type="button" class="pos-nav-btn' + (slideNum === 9 ? ' is-now' : '') + '" data-goto="9">상담 예약</button>' +
      '<span class="pos-pg" data-chrome="1">' + pg + '</span>' +
      '</div>';
  }

  function checkData() {
    var list = all();
    var sumRev = 0, sumNet = 0, top = 0, mid = 0, low = 0, neg = 0;
    list.forEach(function (s) {
      sumRev += s.rev; sumNet += s.net;
      if (s.tier === "top") { top++; }
      else if (s.tier === "mid") { mid++; }
      else { low++; }
      if (s.net < 0) { neg++; }
    });
    var a40 = match("학원가", 40, 5000).length;
    return "n=" + list.length + ";avgRev=" + Math.round(sumRev / list.length) +
      ";avgNet=" + Math.round(sumNet / list.length) + ";top=" + top +
      ";mid=" + mid + ";low=" + low + ";neg=" + neg + ";a40=" + a40;
  }

  function checkSmallText() {
    var bad = 0;
    var els = document.body.querySelectorAll("*");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "BR" || tag === "HR") { continue; }
      if (el.closest && el.closest('[data-chrome="1"], .ph-dock, .ph-picker, .ph-editbar, .ph-pen, .ph-hint, .ph-tip, #ph-dock, #ph-tip, #ihCmd, #ihShow, #ihHide')) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        var nd = el.childNodes[c];
        if (nd.nodeType === 3 && nd.nodeValue && nd.nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText && tag !== "INPUT") { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(sels) {
    var rects = [];
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (!el) { continue; }
      var r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      rects.push(r);
    }
    var hit = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var r1 = rects[a], r2 = rects[b];
        if (r1.left < r2.right - 1 && r1.right > r2.left + 1 &&
            r1.top < r2.bottom - 1 && r1.bottom > r2.top + 1) {
          hit++;
        }
      }
    }
    return hit;
  }

  function checkBounds() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function checkInside(parentSel, childSel) {
    var p = document.querySelector(parentSel);
    if (!p) { return -1; }
    var pr = p.getBoundingClientRect();
    var kids = p.querySelectorAll(childSel);
    var out = 0;
    for (var i = 0; i < kids.length; i++) {
      var r = kids[i].getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      if (r.left < pr.left - 1 || r.right > pr.right + 1 || r.top < pr.top - 1 || r.bottom > pr.bottom + 1) {
        out++;
      }
    }
    return out;
  }

  function checkSvgFit(boxSel, txtSel) {
    var b = document.querySelector(boxSel);
    var t = document.querySelector(txtSel);
    if (!b || !t) { return false; }
    var br = b.getBoundingClientRect();
    var tr = t.getBoundingClientRect();
    return tr.left >= br.left + 2 && tr.right <= br.right - 2 && tr.top >= br.top + 1 && tr.bottom <= br.bottom - 1;
  }

  window.HK = {
    DATA: DATA,
    DEFAULT_COND: DATA.DEFAULT_COND,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    calc: calc,
    all: all,
    sortByNet: sortByNet,
    match: match,
    pick3: pick3,
    fmt: fmt,
    fmtEok: fmtEok,
    calcCost: calcCost,
    calcHqMonthly: calcHqMonthly,
    calcExit: calcExit,
    renderPosBar: renderPosBar,
    checkData: checkData,
    checkSmallText: checkSmallText,
    checkOverlap: checkOverlap,
    checkBounds: checkBounds,
    checkInside: checkInside,
    checkSvgFit: checkSvgFit
  };
})();
