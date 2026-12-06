(function () {
  var NS = "d098.";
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

  var DATA = {
    club: "새벽깃 배드민턴 모임",
    year: 2026,
    nextYear: 2027,
    meetingDate: "2026. 12. 05.",
    venue: "솔밭국밥 별실",
    totalMembers: 22,
    presentCount: 17,
    absentCount: 5,
    quorum: 12,
    sessions: 48,
    annualDue: 240000,
    monthlyDue: 20000,
    targetBudget: 5280000,
    units: { court: 4000, shuttle: 3000, dinner: 20000, match: 30000 },
    categories: [
      {
        id: "court",
        name: "대관료",
        total: 1920000,
        share: "39.5%",
        operating: true,
        unitLabel: "출석 1회 × 4,000원",
        ruleLine: "개인 영수증 기준: 연 출석 480회 → 1회당 4,000원",
        noteTitle: "대관료 · 1,920,000원 (39.5%)",
        noteBody: "매주 토요일 체육관 2면을 48회 빌렸습니다. 연 출석 480회로 나누면 1회당 4,000원입니다.",
        items: [
          { label: "1분기 주말 대관 (12회 × 40,000원)", amount: 480000 },
          { label: "2분기 주말 대관 (12회 × 40,000원)", amount: 480000 },
          { label: "3분기 주말 대관 (12회 × 40,000원)", amount: 480000 },
          { label: "4분기 주말 대관 (12회 × 40,000원)", amount: 480000 }
        ]
      },
      {
        id: "shuttle",
        name: "셔틀콕",
        total: 1440000,
        share: "29.6%",
        operating: true,
        unitLabel: "출석 1회 × 3,000원",
        ruleLine: "개인 영수증 기준: 연 출석 480회 → 1회당 3,000원",
        noteTitle: "셔틀콕 · 1,440,000원 (29.6%)",
        noteBody: "상·하반기 각 30타씩 총 60타를 썼습니다. 연 출석 480회로 나누면 1회당 3,000원입니다.",
        items: [
          { label: "상반기 공동 구매 (30타 × 24,000원)", amount: 720000 },
          { label: "하반기 공동 구매 (30타 × 24,000원)", amount: 720000 }
        ]
      },
      {
        id: "dinner",
        name: "회식",
        total: 960000,
        share: "19.8%",
        operating: false,
        unitLabel: "참석 1회 × 20,000원",
        ruleLine: "개인 영수증 기준: 총 참석 48명 → 1회당 20,000원",
        noteTitle: "회식 · 960,000원 (19.8%)",
        noteBody: "분기 회식 4회에 연인원 48명이 참석했습니다. 참석한 회원의 영수증에만 1회 20,000원씩 찍힙니다.",
        items: [
          { label: "3월 봄맞이 회식 (13명 × 20,000원)", amount: 260000 },
          { label: "5월 가정의 달 회식 (11명 × 20,000원)", amount: 220000 },
          { label: "8월 여름 보양 회식 (12명 × 20,000원)", amount: 240000 },
          { label: "10월 가을 친목 회식 (12명 × 20,000원)", amount: 240000 }
        ]
      },
      {
        id: "match",
        name: "대회 지원",
        total: 540000,
        share: "11.1%",
        operating: false,
        unitLabel: "출전 1회 × 30,000원",
        ruleLine: "개인 영수증 기준: 총 출전 18회 → 1회당 30,000원",
        noteTitle: "대회 지원 · 540,000원 (11.1%)",
        noteBody: "봄·가을 대회에 총 18회 참가비를 지원했습니다. 출전한 회원의 영수증에만 1회 30,000원씩 찍힙니다.",
        items: [
          { label: "5월 구청장기 대회 (8명 × 30,000원)", amount: 240000 },
          { label: "10월 생활체육 가을 대회 (10명 × 30,000원)", amount: 300000 }
        ]
      }
    ],
    members: [
      { id: "m01", no: "01", name: "강민수", present: true,  visits: 36, dinners: 4, matches: 2 },
      { id: "m02", no: "02", name: "고은지", present: true,  visits: 16, dinners: 2, matches: 0 },
      { id: "m03", no: "03", name: "권태호", present: true,  visits: 28, dinners: 3, matches: 1 },
      { id: "m04", no: "04", name: "김보람", present: false, visits: 10, dinners: 1, matches: 0 },
      { id: "m05", no: "05", name: "김태규", present: true,  visits: 38, dinners: 4, matches: 2 },
      { id: "m06", no: "06", name: "나윤서", present: true,  visits: 22, dinners: 2, matches: 1 },
      { id: "m07", no: "07", name: "도현석", present: false, visits: 8,  dinners: 1, matches: 0 },
      { id: "m08", no: "08", name: "문지영", present: true,  visits: 25, dinners: 2, matches: 1 },
      { id: "m09", no: "09", name: "박성민", present: true,  visits: 40, dinners: 4, matches: 2 },
      { id: "m10", no: "10", name: "박지혜", present: true,  visits: 15, dinners: 1, matches: 0 },
      { id: "m11", no: "11", name: "배준영", present: true,  visits: 32, dinners: 3, matches: 2 },
      { id: "m12", no: "12", name: "서미경", present: true,  visits: 18, dinners: 2, matches: 0 },
      { id: "m13", no: "13", name: "송우진", present: true,  visits: 3,  dinners: 0, matches: 0 },
      { id: "m14", no: "14", name: "신재호", present: true,  visits: 24, dinners: 2, matches: 1 },
      { id: "m15", no: "15", name: "안소라", present: false, visits: 12, dinners: 1, matches: 0 },
      { id: "m16", no: "16", name: "오재성", present: true,  visits: 34, dinners: 3, matches: 2 },
      { id: "m17", no: "17", name: "유하린", present: true,  visits: 21, dinners: 2, matches: 1 },
      { id: "m18", no: "18", name: "윤기석", present: false, visits: 9,  dinners: 1, matches: 0 },
      { id: "m19", no: "19", name: "이도윤", present: true,  visits: 30, dinners: 3, matches: 1 },
      { id: "m20", no: "20", name: "임다은", present: true,  visits: 20, dinners: 2, matches: 0 },
      { id: "m21", no: "21", name: "정승우", present: true,  visits: 26, dinners: 3, matches: 2 },
      { id: "m22", no: "22", name: "조예은", present: false, visits: 13, dinners: 2, matches: 0 }
    ],
    surplusOptions: [
      {
        id: "carry",
        btnTitle: "내년 이월 · 420,000원 전액 2027년 예비비",
        recordText: "남은 돈 420,000원 전액을 2027년 예비비로 이월합니다."
      },
      {
        id: "shuttle",
        btnTitle: "셔틀콕 구매 · 17타(408,000원) + 12,000원 이월",
        recordText: "셔틀콕 17타(408,000원)를 추가 구매하고, 잔액 12,000원은 이월합니다."
      },
      {
        id: "dinner",
        btnTitle: "총회 식대 · 오늘 참석 17명 식비 420,000원 충당",
        recordText: "오늘 연말 총회 식대에 420,000원 전액을 지원합니다."
      }
    ]
  };

  function fmt(n) {
    var s = Math.round(Math.abs(n)).toString();
    var out = "";
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) { out += ","; }
      out += s.charAt(i);
    }
    return (n < 0 ? "-" : "") + out;
  }

  function won(n) {
    return fmt(n) + "원";
  }

  function signedWon(n) {
    if (n > 0) { return "+" + fmt(n) + "원"; }
    if (n < 0) { return "-" + fmt(Math.abs(n)) + "원"; }
    return "0원";
  }

  function byId(id) {
    for (var i = 0; i < DATA.members.length; i++) {
      if (DATA.members[i].id === id) { return DATA.members[i]; }
    }
    return DATA.members[8];
  }

  function displayName(m, masked, withHonorific) {
    if (masked) { return "회원 " + m.no; }
    return withHonorific ? (m.name + " 님") : m.name;
  }

  function memberCalc(m) {
    var court = m.visits * DATA.units.court;
    var shuttle = m.visits * DATA.units.shuttle;
    var dinner = m.dinners * DATA.units.dinner;
    var match = m.matches * DATA.units.match;
    var used = court + shuttle + dinner + match;
    var paid = DATA.annualDue;
    var diff = used - paid;
    return {
      court: court,
      shuttle: shuttle,
      dinner: dinner,
      match: match,
      used: used,
      paid: paid,
      diff: diff
    };
  }

  function clampBase(b) {
    var n = Number(b);
    if (isNaN(n)) { return 20000; }
    n = Math.round(n / 2000) * 2000;
    if (n < 0) { n = 0; }
    if (n > 20000) { n = 20000; }
    return n;
  }

  function planCalc(baseMonth) {
    var b = clampBase(baseMonth);
    var annualBase = b * 12;
    var perVisit = Math.round(((20000 - b) * 11) / 20);
    var mode = b === 20000 ? "equal" : (b === 0 ? "usage" : "hybrid");
    var rows = [];
    var byIdMap = {};
    var total = 0;
    var lessCount = 0;
    var moreCount = 0;
    var sameCount = 0;
    for (var i = 0; i < DATA.members.length; i++) {
      var m = DATA.members[i];
      var visitFee = perVisit * m.visits;
      var nextFee = annualBase + visitFee;
      var delta = nextFee - DATA.annualDue;
      total += nextFee;
      if (delta < 0) { lessCount++; }
      else if (delta > 0) { moreCount++; }
      else { sameCount++; }
      var row = {
        id: m.id,
        member: m,
        annualBase: annualBase,
        visitFee: visitFee,
        nextFee: nextFee,
        delta: delta
      };
      rows.push(row);
      byIdMap[m.id] = row;
    }
    return {
      baseMonth: b,
      annualBase: annualBase,
      perVisit: perVisit,
      mode: mode,
      rows: rows,
      byId: byIdMap,
      total: total,
      lessCount: lessCount,
      moreCount: moreCount,
      sameCount: sameCount
    };
  }

  function barcodeSvg(width, height, seed) {
    var pattern = [3, 1, 2, 1, 4, 1, 1, 2, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 4, 1, 2, 3, 1, 2, 1, 2, 1];
    var shift = (seed || 0) % pattern.length;
    var x = 0;
    var rects = "";
    var idx = 0;
    while (x < width) {
      var w = pattern[(idx + shift) % pattern.length];
      if (idx % 2 === 0) {
        if (x + w > width) { w = width - x; }
        rects += '<rect x="' + x + '" y="0" width="' + w + '" height="' + height + '" fill="#181A19"/>';
      }
      x += w + 1;
      idx++;
    }
    return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true">' + rects + "</svg>";
  }

  function checkData() {
    var visits = 0, dinners = 0, matches = 0, usedSum = 0, present = 0;
    for (var i = 0; i < DATA.members.length; i++) {
      var m = DATA.members[i];
      visits += m.visits;
      dinners += m.dinners;
      matches += m.matches;
      if (m.present) { present++; }
      usedSum += memberCalc(m).used;
    }
    var rev = DATA.members.length * DATA.annualDue;
    var bal = rev - usedSum;
    var allMatch = true;
    for (var b = 0; b <= 20000; b += 2000) {
      if (planCalc(b).total !== 5280000) { allMatch = false; }
    }
    var catSum = 0;
    for (var c = 0; c < DATA.categories.length; c++) {
      var itemSum = 0;
      for (var j = 0; j < DATA.categories[c].items.length; j++) {
        itemSum += DATA.categories[c].items[j].amount;
      }
      if (itemSum !== DATA.categories[c].total) { allMatch = false; }
      catSum += itemSum;
    }
    if (catSum !== usedSum || present !== DATA.presentCount) { allMatch = false; }
    return (allMatch ? "ok:" : "bad:") + [
      DATA.members.length, visits, dinners, matches, rev, usedSum, bal,
      allMatch ? "all11=5280000" : "mismatch"
    ].join(",");
  }

  function checkLayout(allowSel) {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) {
      return "overflow:" + doc.scrollWidth + "x" + doc.scrollHeight;
    }
    var root = document.getElementById("slide-root");
    if (!root) { return "no-root"; }
    var els = root.querySelectorAll("*");
    var small = [];
    var clipped = [];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.tagName === "SVG" || el.tagName === "RECT" || el.tagName === "PATH" || el.tagName === "INPUT" || el.tagName === "HR") {
        continue;
      }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.offsetParent === null) {
        continue;
      }
      var hasDirectText = false;
      for (var k = 0; k < el.childNodes.length; k++) {
        var nd = el.childNodes[k];
        if (nd.nodeType === 3 && nd.nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (hasDirectText) {
        var fs = parseFloat(cs.fontSize);
        if (fs < 17.9 && !(allowSel && el.closest && el.closest(allowSel))) {
          small.push((el.id || el.className || el.tagName) + ":" + fs);
        }
      }
      if (el.hasAttribute("data-clip-check")) {
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
          clipped.push((el.id || el.getAttribute("data-id") || el.className) + ":" + el.scrollWidth + "/" + el.clientWidth + "," + el.scrollHeight + "/" + el.clientHeight);
        }
      }
    }
    if (small.length > 0) { return "small:" + small.slice(0, 5).join("|"); }
    if (clipped.length > 0) { return "clip:" + clipped.slice(0, 5).join("|"); }
    return "ok";
  }

  window.R98 = {
    DATA: DATA,
    fmt: fmt,
    won: won,
    signedWon: signedWon,
    byId: byId,
    displayName: displayName,
    memberCalc: memberCalc,
    clampBase: clampBase,
    planCalc: planCalc,
    barcodeSvg: barcodeSvg,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    checkData: checkData,
    checkLayout: checkLayout
  };
})();
