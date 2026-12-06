/* Deck 088 — Shared State, Calculations, Blueprint Renderer & Verification Helpers */
(function (win) {
  "use strict";

  var KEY = "d088.state";
  var mem = null;

  var DEFAULT = {
    v: 1,
    t: 0,
    w1: false,
    w2: false,
    w3: false,
    floor: "maru",
    counter: "acrylic",
    move: "1128",
    memo: "",
    confirmed: false,
    confirmDate: ""
  };

  var WORKDAYS = [
    "11/02(월)", "11/03(화)", "11/04(수)", "11/05(목)", "11/06(금)",
    "11/09(월)", "11/10(화)", "11/11(수)", "11/12(목)", "11/13(금)",
    "11/16(월)", "11/17(화)", "11/18(수)", "11/19(목)", "11/20(금)",
    "11/23(월)", "11/24(화)", "11/25(수)", "11/26(목)", "11/27(금)",
    "11/30(월)", "12/01(화)", "12/02(수)", "12/03(목)", "12/04(금)",
    "12/07(월)", "12/08(화)", "12/09(수)", "12/10(목)", "12/11(금)"
  ];

  var DATA = {
    budget: 4000,
    baseCost: 2500,
    baseDays: 12,
    workdays: WORKDAYS,
    moveLimits: { "1128": 20, "1205": 25, "1212": 30 },
    moveLabels: { "1128": "11/28(토)", "1205": "12/05(토)", "1212": "12/12(토)" },
    walls: [
      {
        id: "W1", key: "w1", kind: "open", name: "주방–거실 가벽", short: "W1 주방",
        thick: "100mm 조적", cost: 550, days: 3,
        desc: "주방과 거실이 6.8m 한 축으로 트이고 대면형 아일랜드가 들어섭니다.",
        proc: "비내력벽 · 착공 전 관리사무소·지자체 행위신고 및 구조 확인 필요"
      },
      {
        id: "W2", key: "w2", kind: "open", name: "파우더–복도 칸막이벽", short: "W2 파우더",
        thick: "100mm 경량", cost: 620, days: 4,
        desc: "복도 건식 세면대가 열려 07:30 욕실 대기가 0명으로 줄어듭니다.",
        proc: "비내력벽 · 급배수 분기 확인 및 관리사무소·지자체 신고 절차 필요"
      },
      {
        id: "W3", key: "w3", kind: "open", name: "현관 복도–작은방2 가벽", short: "W3 복도",
        thick: "100mm 경량", cost: 380, days: 2,
        desc: "복도 폭이 1.45m로 넓어지고 외투·책가방 수납장이 생깁니다.",
        proc: "비내력벽 · 방문 이설 포함, 착공 전 구조 확인 및 신고 절차 필요"
      },
      {
        id: "L1", key: null, kind: "load", name: "거실–안방 중앙 벽", short: "L1 내력",
        thick: "220mm RC", cost: 0, days: 0,
        desc: "위층 하중을 받치는 철근콘크리트 내력벽입니다. 철거·확장이 불가합니다.",
        proc: "내력벽 · 구조 안전상 철거 불가 (도배·필름 마감만 가능)"
      },
      {
        id: "L2", key: null, kind: "load", name: "작은방1–거실 날개벽", short: "L2 내력",
        thick: "200mm RC", cost: 0, days: 0,
        desc: "구조 기둥과 이어진 철근콘크리트 내력벽입니다. 철거할 수 없습니다.",
        proc: "내력벽 · 횡하중 지지 벽체로 철거 불가 (도배·필름 마감만 가능)"
      }
    ],
    floors: [
      { id: "maru", name: "친환경 강마루", cost: 0, days: 0, tag: "기본 포함", desc: "찍힘에 강하고 난방 열전도가 고름" },
      { id: "wood", name: "오크 원목마루", cost: 240, days: 1, tag: "+240만 · +1일", desc: "발바닥 촉감이 따뜻하고 자연 결 유지" },
      { id: "tile", name: "포세린 타일 600각", cost: 310, days: 2, tag: "+310만 · +2일", desc: "물기·오염에 강함(양생 2일 추가)" }
    ],
    counters: [
      { id: "acrylic", name: "인조대리석", cost: 0, days: 0, tag: "기본 포함", desc: "이음매가 보이지 않고 보수가 쉬움" },
      { id: "stone", name: "엔지니어드 스톤", cost: 180, days: 0, tag: "+180만 · +0일", desc: "천연 석영 질감 · 착색에 강함" },
      { id: "ceramic", name: "세라믹 상판", cost: 290, days: 1, tag: "+290만 · +1일", desc: "뜨거운 냄비·칼집에 강함(가공 +1일)" }
    ],
    family: [
      { id: "dad", name: "강민석", role: "아빠", ch: "민", color: "#56D4C8", ink: "#0B1F3A" },
      { id: "mom", name: "이정아", role: "엄마", ch: "정", color: "#F5B041", ink: "#0B1F3A" },
      { id: "son", name: "강서준", role: "중2", ch: "서", color: "#B8A4FF", ink: "#0B1F3A" },
      { id: "dau", name: "강하은", role: "초4", ch: "하", color: "#FF8078", ink: "#0B1F3A" }
    ]
  };

  function clone(o) {
    return {
      v: 1,
      t: Number(o && o.t) || 0,
      w1: !!(o && o.w1),
      w2: !!(o && o.w2),
      w3: !!(o && o.w3),
      floor: (o && (o.floor === "wood" || o.floor === "tile")) ? o.floor : "maru",
      counter: (o && (o.counter === "stone" || o.counter === "ceramic")) ? o.counter : "acrylic",
      move: (o && (o.move === "1205" || o.move === "1212")) ? o.move : "1128",
      memo: (o && typeof o.memo === "string") ? o.memo.slice(0, 24) : "",
      confirmed: !!(o && o.confirmed),
      confirmDate: (o && typeof o.confirmDate === "string") ? o.confirmDate : ""
    };
  }

  function findById(arr, id) {
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === id) return arr[i];
    }
    return arr[0];
  }

  function calc(st) {
    var s = clone(st);
    var fl = findById(DATA.floors, s.floor);
    var ct = findById(DATA.counters, s.counter);
    var wallCost = (s.w1 ? 550 : 0) + (s.w2 ? 620 : 0) + (s.w3 ? 380 : 0);
    var matCost = fl.cost + ct.cost;
    var totalCost = DATA.baseCost + wallCost + matCost;
    var budgetDiff = DATA.budget - totalCost;
    var overBudget = totalCost > DATA.budget;
    var wallDays = (s.w1 ? 3 : 0) + (s.w2 ? 4 : 0) + (s.w3 ? 2 : 0);
    var matDays = fl.days + ct.days;
    var totalDays = DATA.baseDays + wallDays + matDays;
    var endIdx = Math.min(Math.max(totalDays - 1, 0), WORKDAYS.length - 1);
    var endDate = WORKDAYS[endIdx];
    var moveLimit = DATA.moveLimits[s.move] || 20;
    var daysDiff = moveLimit - totalDays;
    var fitsMove = totalDays <= moveLimit;
    var bathQueue = s.w2 ? 0 : 3;
    var waitMin = (s.w2 ? 0 : 15) + (s.w1 ? 0 : 3) + (s.w3 ? 0 : 3);
    var wBits = (s.w1 ? "1" : "0") + (s.w2 ? "1" : "0") + (s.w3 ? "1" : "0");
    var openNames = [];
    if (s.w1) openNames.push("W1 주방");
    if (s.w2) openNames.push("W2 파우더");
    if (s.w3) openNames.push("W3 복도");
    var openCodes = [];
    if (s.w1) openCodes.push("W1");
    if (s.w2) openCodes.push("W2");
    if (s.w3) openCodes.push("W3");
    return {
      baseCost: DATA.baseCost, wallCost: wallCost, matCost: matCost, totalCost: totalCost,
      budgetDiff: budgetDiff, overBudget: overBudget,
      baseDays: DATA.baseDays, wallDays: wallDays, matDays: matDays, totalDays: totalDays,
      endDate: endDate, moveLimit: moveLimit, moveLabel: DATA.moveLabels[s.move] || "11/28(토)",
      daysDiff: daysDiff, fitsMove: fitsMove,
      bathQueue: bathQueue, waitMin: waitMin, wBits: wBits,
      floorObj: fl, counterObj: ct,
      openShort: openCodes.length ? openCodes.join("·") : "원안",
      openLabel: openNames.length ? openNames.join(" + ") : "원안 유지(벽 철거 없음)"
    };
  }

  function readStorage() {
    try {
      var raw = win.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return clone(parsed);
      }
    } catch (e) {}
    return mem ? clone(mem) : null;
  }

  function writeStorage(st) {
    var c = clone(st);
    mem = c;
    try { win.localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  function readKept() {
    if (win.PH && typeof win.PH.kept === "function") {
      var k = win.PH.kept("d088", null);
      if (k && typeof k === "object") return clone(k);
    }
    return null;
  }

  function sync(preferKeptIfConfirmed) {
    var loc = readStorage();
    var kept = readKept();
    if (preferKeptIfConfirmed && kept && kept.confirmed) return kept;
    if (loc && kept) return loc.t >= kept.t ? loc : kept;
    return loc || kept || clone(DEFAULT);
  }

  function save(st) {
    var c = clone(st);
    c.t = Math.max(Date.now(), (mem && mem.t ? mem.t + 1 : 1));
    writeStorage(c);
    if (win.PH && typeof win.PH.keep === "function") {
      win.PH.keep("d088", c);
    }
    return c;
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  win.D88 = {
    DATA: DATA,
    DEFAULT: clone(DEFAULT),
    clone: clone,
    calc: calc,
    read: readStorage,
    write: writeStorage,
    sync: sync,
    save: save,
    fmt: fmt,
    blocks: [],
    _clearMem: function () {
      mem = null;
      try { win.localStorage.removeItem(KEY); } catch (e) {}
      if (win.PH && typeof win.PH.keep === "function") {
        win.PH.keep("d088", null);
      }
    }
  };
})(window);

(function (win, D88) {
  "use strict";

  function clockStr(m) {
    var total = 7 * 60 + 15 + Math.round(m);
    var hh = Math.floor(total / 60);
    var mm = total % 60;
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function lerp(a, b, t) { return a + (b - a) * t; }

  function familyAt(st, m) {
    var clamped = Math.max(0, Math.min(30, Number(m) || 0));
    var w1 = !!(st && st.w1);
    var w2 = !!(st && st.w2);
    var w3 = !!(st && st.w3);

    var kf = [0, 10, 15, 25, 30];
    var tracks = {
      dad: [
        { x: 540, y: 332, txt: "안방 기상", wait: false },
        { x: 490, y: 108, txt: "공용욕실 샤워 중", wait: false },
        { x: 490, y: 108, txt: w2 ? "공용욕실 마무리" : "공용욕실 사용 중", wait: false },
        { x: w1 ? 324 : 338, y: w1 ? 192 : 154, txt: w1 ? "아일랜드 아침 식사" : "주방 식탁 식사", wait: false },
        { x: w3 ? 216 : 244, y: w3 ? 114 : 104, txt: w3 ? "복도 수납장 외투 챙김" : "현관 출근 대기", wait: false }
      ],
      mom: [
        { x: 356, y: 114, txt: "주방 아침 준비", wait: false },
        { x: w2 ? 490 : 418, y: w2 ? 182 : 132, txt: w2 ? "건식 세면대 세수" : "욕실 앞 대기 1번", wait: !w2 },
        { x: w2 ? (w1 ? 366 : 350) : 420, y: w2 ? (w1 ? 192 : 148) : 132, txt: w2 ? (w1 ? "아일랜드 식사 준비" : "주방 아침 준비") : "욕실 앞 대기 1번", wait: !w2 },
        { x: w1 ? 396 : 368, y: w1 ? 192 : 154, txt: w1 ? "아일랜드 아침 식사" : "주방 식탁 식사", wait: false },
        { x: w3 ? 248 : 236, y: w3 ? 108 : 132, txt: w3 ? "현관 여유 출발" : "좁은 현관 혼잡", wait: false }
      ],
      son: [
        { x: 136, y: 326, txt: "작은방1 기상", wait: false },
        { x: w2 ? 576 : 392, y: w2 ? 108 : 132, txt: w2 ? "안방욕실 이용" : "욕실 앞 대기 2번", wait: !w2 },
        { x: w2 ? 488 : 394, y: w2 ? 182 : 132, txt: w2 ? "건식 세면대 양치" : "욕실 앞 대기 2번", wait: !w2 },
        { x: w2 ? (w1 ? 324 : 314) : 490, y: w2 ? (w1 ? 260 : 178) : 108, txt: w2 ? "아침 식사 중" : "공용욕실 뒤늦게 사용", wait: false },
        { x: w3 ? 216 : 262, y: w3 ? 148 : 146, txt: w3 ? "책가방 챙겨 등교" : "현관 신발장 혼잡", wait: false }
      ],
      dau: [
        { x: 92, y: 102, txt: "작은방2 기상", wait: false },
        { x: w2 ? 320 : 250, y: w2 ? 130 : 176, txt: w2 ? "주방 간단 간식" : "복도로 이동 중", wait: false },
        { x: w2 ? 576 : 368, y: w2 ? 108 : 132, txt: w2 ? "안방욕실 세수" : "욕실 앞 대기 3번", wait: !w2 },
        { x: w2 ? (w1 ? 408 : 394) : 418, y: w2 ? (w1 ? 260 : 178) : 132, txt: w2 ? "아침 식사 완료" : "욕실 앞 대기 중", wait: !w2 },
        { x: w3 ? 250 : 236, y: w3 ? 152 : 166, txt: w3 ? "현관 등교 준비" : "현관 뒤편 대기", wait: false }
      ]
    };

    var seg = 0;
    for (var i = 0; i < kf.length - 1; i++) {
      if (clamped >= kf[i] && clamped <= kf[i + 1]) { seg = i; break; }
    }
    var span = kf[seg + 1] - kf[seg];
    var t = span ? (clamped - kf[seg]) / span : 0;
    var snapIdx = t < 0.5 ? seg : seg + 1;
    if (clamped === kf[seg]) snapIdx = seg;
    if (clamped === kf[seg + 1]) snapIdx = seg + 1;

    var out = {};
    var queue = 0;
    D88.DATA.family.forEach(function (f) {
      var a = tracks[f.id][seg];
      var b = tracks[f.id][seg + 1];
      var ref = tracks[f.id][snapIdx];
      out[f.id] = {
        x: Math.round(lerp(a.x, b.x, t)),
        y: Math.round(lerp(a.y, b.y, t)),
        txt: ref.txt,
        wait: ref.wait
      };
      if (ref.wait) queue++;
    });
    return { people: out, queue: queue, clock: clockStr(clamped) };
  }

  function renderPlan(svgEl, opts) {
    if (!svgEl) return;
    var o = opts || {};
    var st = D88.clone(o.state || D88.DEFAULT);
    var focus = o.focus || "";
    var stamp = o.stamp || "";
    var interactive = !!o.interactive;
    var showLabels = o.showWallTags !== false;
    var floorFill = st.floor === "tile" ? "url(#pat-tile)" : (st.floor === "wood" ? "url(#pat-wood)" : "url(#pat-maru)");

    var parts = [];
    parts.push('<defs>');
    parts.push('<pattern id="hatch-rc" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#1C3F6E"/><line x1="0" y1="0" x2="0" y2="8" stroke="#E2EEF9" stroke-width="2"/></pattern>');
    parts.push('<pattern id="pat-maru" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="24" height="10" fill="#10294C"/><line x1="0" y1="10" x2="24" y2="10" stroke="#1A3B66" stroke-width="0.8"/></pattern>');
    parts.push('<pattern id="pat-wood" width="28" height="14" patternUnits="userSpaceOnUse"><rect width="28" height="14" fill="#132F54"/><line x1="0" y1="14" x2="28" y2="14" stroke="#28507E" stroke-width="1"/><line x1="14" y1="0" x2="14" y2="14" stroke="#1E426D" stroke-width="0.8"/></pattern>');
    parts.push('<pattern id="pat-tile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#112E52"/><path d="M20 0L0 0 0 20" fill="none" stroke="#295484" stroke-width="0.9"/></pattern>');
    parts.push('</defs>');

    /* Architectural dimension lines */
    parts.push('<g class="cad-decor" stroke="#6E99C7" stroke-width="1" fill="#9CC0E6" font-size="13" text-anchor="middle">');
    parts.push('<line x1="60" y1="30" x2="620" y2="30"/><line x1="60" y1="22" x2="60" y2="48"/><line x1="620" y1="22" x2="620" y2="48"/>');
    parts.push('<rect x="304" y="19" width="72" height="20" fill="#0B1F3A" stroke="none"/><text x="340" y="34" stroke="none">9,800</text>');
    parts.push('<line x1="30" y1="56" x2="30" y2="424"/><line x1="22" y1="56" x2="48" y2="56"/><line x1="22" y1="424" x2="48" y2="424"/>');
    parts.push('<text x="24" y="244" stroke="none" transform="rotate(-90 24 244)">7,400</text>');
    parts.push('<line x1="60" y1="452" x2="620" y2="452"/><line x1="60" y1="432" x2="60" y2="458"/><line x1="220" y1="432" x2="220" y2="458"/><line x1="446" y1="432" x2="446" y2="458"/><line x1="620" y1="432" x2="620" y2="458"/>');
    parts.push('<rect x="112" y="441" width="56" height="18" fill="#0B1F3A" stroke="none"/><text x="140" y="455" stroke="none">2,800</text>');
    parts.push('<rect x="304" y="441" width="56" height="18" fill="#0B1F3A" stroke="none"/><text x="332" y="455" stroke="none">4,000</text>');
    parts.push('<rect x="505" y="441" width="56" height="18" fill="#0B1F3A" stroke="none"/><text x="533" y="455" stroke="none">3,000</text>');
    parts.push('<text x="650" y="456" stroke="none">N↑</text>');
    parts.push('</g>');

    /* Floor interior fill */
    parts.push('<rect x="60" y="56" width="560" height="368" fill="' + floorFill + '"/>');
    /* Wet zones (baths & entrance) */
    parts.push('<rect x="446" y="56" width="174" height="102" fill="#0E2544"/>');
    parts.push('<rect x="206" y="56" width="68" height="84" fill="#0E2544"/>');
    /* Balcony strip (South) */
    parts.push('<rect x="60" y="396" width="560" height="28" fill="#0D223E" stroke="#3B6CA3" stroke-width="1"/>');

    /* Open zone subtle blueprint tint */
    if (st.w1) {
      parts.push('<rect x="276" y="198" width="166" height="62" fill="rgba(86,212,200,0.10)"/>');
    }
    if (st.w2) {
      parts.push('<rect x="446" y="158" width="102" height="88" fill="rgba(86,212,200,0.13)"/>');
    }
    if (st.w3) {
      parts.push('<rect x="166" y="56" width="44" height="140" fill="rgba(86,212,200,0.10)"/>');
    }

    /* Architectural fixtures & furniture (thin crisp CAD lines) */
    parts.push('<g stroke="#6C97C4" stroke-width="1.2" fill="none">');
    /* Small room 1 bed & desk */
    parts.push('<rect x="70" y="274" width="52" height="92" rx="2"/><line x1="70" y1="296" x2="122" y2="296"/>');
    parts.push('<rect x="144" y="352" width="62" height="28"/>');
    /* Living sofa & table */
    parts.push('<rect x="272" y="346" width="122" height="34" rx="2"/><line x1="286" y1="356" x2="380" y2="356"/>');
    parts.push('<rect x="304" y="308" width="58" height="22" rx="1"/>');
    /* Master bedroom double bed */
    parts.push('<rect x="518" y="280" width="88" height="86" rx="2"/><rect x="526" y="286" width="30" height="16"/><rect x="566" y="286" width="30" height="16"/>');
    /* Common bath tub & sink */
    parts.push('<rect x="454" y="64" width="72" height="28" rx="4"/><circle cx="468" cy="112" r="9"/><rect x="506" y="102" width="18" height="22" rx="4"/>');
    /* Master bath shower & toilet */
    parts.push('<rect x="542" y="64" width="70" height="32"/><line x1="542" y1="64" x2="612" y2="96"/><circle cx="556" cy="116" r="8"/><rect x="592" y="104" width="18" height="22" rx="4"/>');
    /* Entrance shoe rack */
    parts.push('<rect x="210" y="62" width="14" height="68"/>');
    /* Kitchen north counter */
    parts.push('<rect x="278" y="62" width="160" height="28"/><rect x="292" y="67" width="34" height="18"/><circle cx="386" cy="76" r="6"/><circle cx="404" cy="76" r="6"/>');

    if (st.w1) {
      /* Open island counter + 4 stools */
      parts.push('<rect x="306" y="206" width="120" height="32" fill="rgba(86,212,200,0.16)" stroke="#56D4C8" stroke-width="1.5"/>');
      parts.push('<circle cx="324" cy="252" r="6" stroke="#56D4C8"/><circle cx="352" cy="252" r="6" stroke="#56D4C8"/><circle cx="380" cy="252" r="6" stroke="#56D4C8"/><circle cx="408" cy="252" r="6" stroke="#56D4C8"/>');
    } else {
      /* Closed L-counter + small dining table */
      parts.push('<rect x="412" y="90" width="26" height="78"/><rect x="302" y="132" width="74" height="42" rx="2"/>');
    }

    if (st.w2) {
      /* Open dry washbasin accessible from corridor */
      parts.push('<rect x="456" y="164" width="70" height="30" fill="rgba(86,212,200,0.18)" stroke="#56D4C8" stroke-width="1.5"/>');
      parts.push('<circle cx="478" cy="179" r="8" stroke="#56D4C8"/><circle cx="506" cy="179" r="8" stroke="#56D4C8"/>');
    } else {
      /* Master-only powder table */
      parts.push('<rect x="546" y="198" width="64" height="26"/><circle cx="578" cy="232" r="7"/>');
    }

    if (st.w3) {
      /* Recessed Small Room 2 + Corridor family coat/bag pantry */
      parts.push('<rect x="68" y="66" width="48" height="80" rx="2"/>');
      parts.push('<rect x="168" y="64" width="34" height="94" fill="rgba(86,212,200,0.16)" stroke="#56D4C8" stroke-width="1.5"/>');
      parts.push('<line x1="168" y1="95" x2="202" y2="95" stroke="#56D4C8"/><line x1="168" y1="126" x2="202" y2="126" stroke="#56D4C8"/>');
    } else {
      /* Original Small Room 2 */
      parts.push('<rect x="68" y="66" width="52" height="84" rx="2"/><rect x="136" y="66" width="58" height="30"/>');
    }
    parts.push('</g>');

    /* Fixed interior partition lines (non-interactive) */
    parts.push('<g stroke="#DCEAF8" stroke-width="3" fill="none">');
    parts.push('<line x1="60" y1="246" x2="180" y2="246"/>'); /* Small1 top wall */
    parts.push('<line x1="274" y1="56" x2="274" y2="140"/>'); /* Entrance–Kitchen */
    parts.push('<line x1="446" y1="56" x2="446" y2="112"/>'); /* Common bath left */
    parts.push('<line x1="534" y1="56" x2="534" y2="158"/>'); /* Bath divider */
    parts.push('<line x1="446" y1="158" x2="554" y2="158"/><line x1="590" y1="158" x2="620" y2="158"/>'); /* Bath bottom */
    parts.push('<line x1="446" y1="246" x2="492" y2="246"/><line x1="536" y1="246" x2="620" y2="246"/>'); /* Master top */
    if (st.w3) {
      parts.push('<line x1="166" y1="56" x2="166" y2="182"/><line x1="60" y1="182" x2="108" y2="182"/><line x1="146" y1="182" x2="166" y2="182"/>');
    } else {
      parts.push('<line x1="60" y1="196" x2="114" y2="196"/><line x1="206" y1="56" x2="206" y2="108"/>');
    }
    parts.push('</g>');

    /* CAD Door swing arcs */
    parts.push('<g stroke="#7CA8D6" stroke-width="1" fill="none" stroke-dasharray="3 2">');
    parts.push('<path d="M180 246 A36 36 0 0 1 216 282"/>'); /* Room1 door */
    parts.push('<path d="M446 112 A28 28 0 0 0 474 140"/>'); /* Main bath door */
    parts.push('<path d="M554 158 A30 30 0 0 1 584 128"/>'); /* Master bath door */
    parts.push('<path d="M492 246 A38 38 0 0 1 530 284"/>'); /* Master door */
    parts.push(st.w3 ? '<path d="M108 182 A34 34 0 0 0 142 148"/>' : '<path d="M114 196 A34 34 0 0 0 148 162"/>');
    parts.push('</g>');

    /* Outer structural perimeter walls (RC Hatched) */
    parts.push('<g stroke="#F2F7FC" stroke-width="2" fill="url(#hatch-rc)">');
    parts.push('<rect x="54" y="50" width="572" height="10"/>');
    parts.push('<rect x="54" y="420" width="572" height="10"/>');
    parts.push('<rect x="54" y="50" width="10" height="380"/>');
    parts.push('<rect x="616" y="50" width="10" height="380"/>');
    parts.push('</g>');
    /* Entrance door cut */
    parts.push('<rect x="226" y="49" width="40" height="12" fill="#0B1F3A" stroke="#56D4C8" stroke-width="1.5"/>');

    /* Room labels (major rooms >=18px or CAD labels .cad-decor) */
    parts.push('<g id="plan-labels" class="cad-decor" fill="#B8D2EC" font-size="14" font-weight="500" text-anchor="middle">');
    parts.push('<text x="150" y="270" fill="#F2F7FC" font-size="15">작은방 1</text>');
    parts.push('<text x="333" y="294" fill="#F2F7FC" font-size="16" font-weight="700">거실</text>');
    parts.push('<text x="534" y="270" fill="#F2F7FC" font-size="15">안방</text>');
    parts.push('<text x="' + (st.w3 ? 114 : 138) + '" y="' + (st.w3 ? 168 : 136) + '" fill="#F2F7FC" font-size="14">작은방 2</text>');
    parts.push('<text x="356" y="' + (st.w1 ? 168 : 204) + '" fill="#F2F7FC" font-size="15">' + (st.w1 ? '주방 · 6.8m 개방' : '주방') + '</text>');
    parts.push('<text x="490" y="148">공용욕실</text>');
    parts.push('<text x="577" y="148">안방욕실</text>');
    parts.push('<text x="248" y="80">현관</text>');
    if (st.w1) parts.push('<text x="366" y="227" fill="#56D4C8">아일랜드</text>');
    if (st.w2) {
      parts.push('<text x="568" y="184" fill="#56D4C8">건식세면</text>');
    } else {
      parts.push('<text x="528" y="188">파우더</text>');
    }
    if (st.w3) parts.push('<text x="185" y="114" fill="#56D4C8">수납</text>');
    parts.push('</g>');

    /* 5 KEY WALLS (W1, W2, W3, L1, L2) */
    function wallFocusGlow(id, x, y, w, h) {
      if (focus !== id) return "";
      return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="' + (w + 8) + '" height="' + (h + 8) + '" fill="none" stroke="#56D4C8" stroke-width="2.5" stroke-dasharray="6 3"/>';
    }

    /* W1: Kitchen-Living */
    parts.push('<g class="' + (interactive ? 'hit-wall' : '') + ' wall-rem" data-w="W1">');
    parts.push(wallFocusGlow("W1", 296, 241, 150, 10));
    if (st.w1) {
      parts.push('<line x1="296" y1="246" x2="446" y2="246" stroke="#56D4C8" stroke-width="2" stroke-dasharray="6 5"/>');
    } else {
      parts.push('<rect x="296" y="241" width="150" height="10" fill="#F5B041" fill-opacity="0.28" stroke="#F5B041" stroke-width="2"/>');
    }
    if (interactive) parts.push('<rect class="wall-hover-ring" x="292" y="224" width="158" height="44" fill="transparent" stroke="#F5B041" stroke-opacity="0" stroke-width="1.5"/>');
    if (showLabels) {
      parts.push('<g class="cad-decor"><rect x="352" y="236" width="38" height="20" rx="2" fill="' + (st.w1 ? '#56D4C8' : '#F5B041') + '"/><text x="371" y="251" text-anchor="middle" fill="#0B1F3A" font-size="13" font-weight="700">W1</text></g>');
    }
    parts.push('</g>');

    /* W2: Powder-Corridor */
    parts.push('<g class="' + (interactive ? 'hit-wall' : '') + ' wall-rem" data-w="W2">');
    parts.push(wallFocusGlow("W2", 441, 158, 10, 88));
    if (st.w2) {
      parts.push('<line x1="446" y1="158" x2="446" y2="246" stroke="#56D4C8" stroke-width="2" stroke-dasharray="6 5"/>');
    } else {
      parts.push('<rect x="441" y="158" width="10" height="88" fill="#F5B041" fill-opacity="0.28" stroke="#F5B041" stroke-width="2"/>');
    }
    if (interactive) parts.push('<rect class="wall-hover-ring" x="424" y="156" width="44" height="92" fill="transparent" stroke="#F5B041" stroke-opacity="0" stroke-width="1.5"/>');
    if (showLabels) {
      parts.push('<g class="cad-decor"><rect x="427" y="192" width="38" height="20" rx="2" fill="' + (st.w2 ? '#56D4C8' : '#F5B041') + '"/><text x="446" y="207" text-anchor="middle" fill="#0B1F3A" font-size="13" font-weight="700">W2</text></g>');
    }
    parts.push('</g>');

    /* W3: Entrance Corridor - Small Room 2 */
    parts.push('<g class="' + (interactive ? 'hit-wall' : '') + ' wall-rem" data-w="W3">');
    parts.push(wallFocusGlow("W3", 150, 108, 61, 93));
    if (st.w3) {
      parts.push('<path d="M206 108 L206 196 L150 196" fill="none" stroke="#56D4C8" stroke-width="2" stroke-dasharray="6 5"/>');
    } else {
      parts.push('<path d="M206 108 L206 196 L150 196" fill="none" stroke="#F5B041" stroke-width="9" stroke-opacity="0.28"/>');
      parts.push('<path d="M206 108 L206 196 L150 196" fill="none" stroke="#F5B041" stroke-width="2.5"/>');
    }
    if (interactive) parts.push('<rect class="wall-hover-ring" x="150" y="108" width="68" height="96" fill="transparent" stroke="#F5B041" stroke-opacity="0" stroke-width="1.5"/>');
    if (showLabels) {
      parts.push('<g class="cad-decor"><rect x="159" y="186" width="38" height="20" rx="2" fill="' + (st.w3 ? '#56D4C8' : '#F5B041') + '"/><text x="178" y="201" text-anchor="middle" fill="#0B1F3A" font-size="13" font-weight="700">W3</text></g>');
    }
    parts.push('</g>');

    /* L1: Living-Master Structural Load-Bearing Wall */
    parts.push('<g class="' + (interactive ? 'hit-wall' : '') + (stamp === "L1" && o.shake ? ' wall-shake' : '') + '" data-w="L1">');
    parts.push(wallFocusGlow("L1", 440, 246, 12, 174));
    parts.push('<rect x="440" y="246" width="12" height="174" fill="url(#hatch-rc)" stroke="' + (stamp === "L1" || focus === "L1" ? '#FF6B63' : '#F2F7FC') + '" stroke-width="2.5"/>');
    if (interactive) parts.push('<rect class="wall-hover-ring" x="424" y="246" width="44" height="174" fill="transparent" stroke="#FF6B63" stroke-opacity="0" stroke-width="1.5"/>');
    if (showLabels) {
      parts.push('<g class="cad-decor"><rect x="427" y="326" width="38" height="20" rx="2" fill="#2E1622" stroke="#FF6B63" stroke-width="1.5"/><text x="446" y="341" text-anchor="middle" fill="#FF8078" font-size="13" font-weight="700">L1</text></g>');
    }
    parts.push('</g>');

    /* L2: Small1-Living Structural Load-Bearing Wall */
    parts.push('<g class="' + (interactive ? 'hit-wall' : '') + (stamp === "L2" && o.shake ? ' wall-shake' : '') + '" data-w="L2">');
    parts.push(wallFocusGlow("L2", 214, 246, 12, 174));
    parts.push('<rect x="214" y="246" width="12" height="174" fill="url(#hatch-rc)" stroke="' + (stamp === "L2" || focus === "L2" ? '#FF6B63' : '#F2F7FC') + '" stroke-width="2.5"/>');
    if (interactive) parts.push('<rect class="wall-hover-ring" x="198" y="246" width="44" height="174" fill="transparent" stroke="#FF6B63" stroke-opacity="0" stroke-width="1.5"/>');
    if (showLabels) {
      parts.push('<g class="cad-decor"><rect x="201" y="326" width="38" height="20" rx="2" fill="#2E1622" stroke="#FF6B63" stroke-width="1.5"/><text x="220" y="341" text-anchor="middle" fill="#FF8078" font-size="13" font-weight="700">L2</text></g>');
    }
    parts.push('</g>');

    /* Red Structural Stamps (L1 & L2) */
    parts.push('<g id="stamp-L1" class="stamp-box-svg' + (stamp === "L1" ? ' is-on' : '') + '"><g class="stamp-inner"><rect x="334" y="314" width="224" height="44" rx="3" fill="#2E1622" stroke="#FF6B63" stroke-width="2.5"/><rect x="339" y="319" width="214" height="34" rx="2" fill="none" stroke="#FF6B63" stroke-width="1"/><text x="446" y="343" text-anchor="middle" fill="#FF8078" font-size="18" font-weight="700">내력벽: 트지 못합니다</text></g></g>');
    parts.push('<g id="stamp-L2" class="stamp-box-svg' + (stamp === "L2" ? ' is-on' : '') + '"><g class="stamp-inner"><rect x="108" y="314" width="224" height="44" rx="3" fill="#2E1622" stroke="#FF6B63" stroke-width="2.5"/><rect x="113" y="319" width="214" height="34" rx="2" fill="none" stroke="#FF6B63" stroke-width="1"/><text x="220" y="343" text-anchor="middle" fill="#FF8078" font-size="18" font-weight="700">내력벽: 트지 못합니다</text></g></g>');

    /* Optional family dot layer slot */
    if (o.withFamily) {
      parts.push('<g id="fam-layer"></g>');
    }

    svgEl.innerHTML = parts.join("");
  }

  function renderFamilyLayer(svgEl, st, m, isLive) {
    var layer = svgEl && svgEl.querySelector("#fam-layer");
    if (!layer) return null;
    var snap = familyAt(st, m);
    var html = [];
    if (snap.queue > 0) {
      html.push('<rect x="350" y="112" width="90" height="40" rx="18" fill="rgba(255,107,99,0.22)" stroke="#FF6B63" stroke-width="2"/>');
      html.push('<g class="cad-decor"><rect x="352" y="88" width="86" height="22" rx="2" fill="#2E1622" stroke="#FF6B63" stroke-width="1.2"/><text x="395" y="104" text-anchor="middle" fill="#FF8078" font-size="13" font-weight="700">대기 ' + snap.queue + '명</text></g>');
    } else if (st && st.w2 && Math.round(m) === 15) {
      html.push('<g class="cad-decor"><rect x="482" y="206" width="106" height="22" rx="2" fill="#0B1F3A" stroke="#56D4C8" stroke-width="1.2"/><text x="535" y="222" text-anchor="middle" fill="#56D4C8" font-size="13" font-weight="700">대기 0명 해소</text></g>');
    }
    D88.DATA.family.forEach(function (f) {
      var p = snap.people[f.id];
      html.push('<g id="dot-' + f.id + '" class="fam-dot' + (isLive ? ' is-live' : '') + '" style="transform:translate(' + p.x + 'px,' + p.y + 'px)">');
      html.push('<circle cx="0" cy="0" r="12" fill="' + f.color + '" stroke="#0B1F3A" stroke-width="2"/>');
      html.push('<text class="cad-decor" x="0" y="5" text-anchor="middle" fill="' + f.ink + '" font-size="13" font-weight="700">' + f.ch + '</text>');
      html.push('</g>');
    });
    layer.innerHTML = html.join("");
    return snap;
  }

  function mountNav(curSlide) {
    var nav = document.querySelector(".sheet-nav");
    if (!nav) return;
    var out = [];
    for (var i = 1; i <= 7; i++) {
      var num = "0" + i;
      out.push('<button type="button" data-goto="' + i + '" class="' + (i === curSlide ? 'is-cur' : '') + '" aria-label="' + i + '장">' + num + '</button>');
    }
    nav.innerHTML = out.join("");
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) return false;
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function checkOverflow() {
    var doc = document.documentElement;
    if (doc.scrollWidth > 1280 || doc.scrollHeight > 720) return false;
    var els = document.querySelectorAll(".no-clip");
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.offsetParent === null) continue;
      var cs = win.getComputedStyle(e);
      if (cs.display === "inline") continue;
      if (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) return false;
    }
    return true;
  }

  var vtReady = false;
  win.addEventListener("load", function () { vtReady = true; });
  function runVisual(fn) {
    if (vtReady && document.startViewTransition && !(win.PH && win.PH.still()) && (!win.pptHtml || win.pptHtml.host !== "preview")) {
      try {
        var vt = document.startViewTransition(fn);
        if (vt && vt.ready && vt.ready.catch) vt.ready.catch(function () {});
        if (vt && vt.finished && vt.finished.catch) vt.finished.catch(function () {});
      } catch (e) {
        fn();
      }
    } else {
      fn();
    }
  }

  function checkFonts() {
    var bad = 0;
    var root = document.querySelector(".bp-sheet") || document.body;
    var all = root.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName.toLowerCase();
      if (tag === "script" || tag === "style" || tag === "defs" || tag === "pattern") continue;
      if (el.closest && el.closest(".cad-decor")) continue;
      var hasText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) continue;
      var cs = win.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (parseFloat(cs.fontSize) < 17.5) bad++;
    }
    return bad;
  }

  function checkOverlaps() {
    var sels = D88.blocks || [];
    var rects = [];
    var violations = 0;
    for (var i = 0; i < sels.length; i++) {
      var el = document.querySelector(sels[i]);
      if (!el) continue;
      var cs = win.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) violations++;
      rects.push(r);
    }
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var x = Math.min(rects[a].right, rects[b].right) - Math.max(rects[a].left, rects[b].left);
        var y = Math.min(rects[a].bottom, rects[b].bottom) - Math.max(rects[a].top, rects[b].top);
        if (x > 1 && y > 1) violations++;
      }
    }
    return violations;
  }

  function checkDotLabels(svgEl) {
    var root = svgEl || document.getElementById("plan-svg");
    if (!root) return 0;
    var dots = root.querySelectorAll("#fam-layer .fam-dot circle");
    var labels = root.querySelectorAll("#plan-labels text");
    var hits = 0;
    for (var i = 0; i < dots.length; i++) {
      var dr = dots[i].getBoundingClientRect();
      for (var j = 0; j < labels.length; j++) {
        var lr = labels[j].getBoundingClientRect();
        var x = Math.min(dr.right, lr.right) - Math.max(dr.left, lr.left);
        var y = Math.min(dr.bottom, lr.bottom) - Math.max(dr.top, lr.top);
        if (x > 1 && y > 1) hits++;
      }
    }
    return hits;
  }

  D88.clockStr = clockStr;
  D88.familyAt = familyAt;
  D88.renderPlan = renderPlan;
  D88.renderFamilyLayer = renderFamilyLayer;
  D88.mountNav = mountNav;
  D88.tap = tap;
  D88.checkOverflow = checkOverflow;
  D88.checkFonts = checkFonts;
  D88.checkOverlaps = checkOverlaps;
  D88.checkDotLabels = checkDotLabels;
  D88.runVisual = runVisual;
})(window, window.D88);
