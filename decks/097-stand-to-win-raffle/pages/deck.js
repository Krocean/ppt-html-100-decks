/* 덱 097 공통 데이터·상태·추첨·검증 도우미 (ES5) */
(function (window, document) {
  "use strict";

  var NS = "d097.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  var TEAMS = [
    { id: 1, code: "1T", name: "기획팀", short: "기획" },
    { id: 2, code: "2T", name: "디자인팀", short: "디자인" },
    { id: 3, code: "3T", name: "기구설계팀", short: "기구" },
    { id: 4, code: "4T", name: "펌웨어팀", short: "펌웨어" },
    { id: 5, code: "5T", name: "생산품질팀", short: "생산" },
    { id: 6, code: "6T", name: "고객운영팀", short: "고객" }
  ];

  var RAW_STAFF = [
    ["강도현","서민주","윤태준","최서윤","한재민","오수빈","정승우","박세훈"],
    ["송가은","김동하","이채린","문성빈","배소연","조현준","권나현","임도현"],
    ["신영호","장예진","유건희","노지은","안준서","황미선","백시원","고은별"],
    ["홍수연","남기현","차하은","전우진","주다영","양지성","구민재","민서현"],
    ["표정훈","탁소미","엄태양","변유리","하진수","곽지민","석현아","도윤서"],
    ["마성진","진하늘","반예서","성민호","염다솔","방준영","옥수진","채우석"]
  ];

  var STAFF = [];
  var STAFF_BY_ID = {};
  (function () {
    var r, c, idx = 1, id, obj;
    for (r = 0; r < RAW_STAFF.length; r++) {
      for (c = 0; c < RAW_STAFF[r].length; c++) {
        id = "e" + (idx < 10 ? "0" : "") + idx;
        obj = {
          id: id,
          idx: idx - 1,
          name: RAW_STAFF[r][c],
          teamId: r + 1,
          teamCode: TEAMS[r].code,
          teamName: TEAMS[r].name,
          teamShort: TEAMS[r].short,
          seat: c + 1
        };
        STAFF.push(obj);
        STAFF_BY_ID[id] = obj;
        idx++;
      }
    }
  }());

  var KPIS = [
    {
      idx: 0,
      color: "cyan",
      label: "출하된 조명",
      value: "41,280대",
      sub: "전년 대비 +44.3% · 1인당 860대",
      sum: 41280,
      unit: "대",
      items: [
        { k: "1분기", v: 8420, pct: "20.4%" },
        { k: "2분기", v: 9860, pct: "23.9%" },
        { k: "3분기", v: 10940, pct: "26.5%" },
        { k: "4분기", v: 12060, pct: "29.2%" }
      ],
      cue: "4분기까지 꺾이지 않고 올라왔습니다. 조명 한 대마다 48명 손이 닿았습니다."
    },
    {
      idx: 1,
      color: "mag",
      label: "야근 뒤 야식",
      value: "612끼",
      sub: "9월 최다 118끼 · 1인당 연 12.8끼",
      sum: 612,
      unit: "끼",
      items: [
        { k: "김밥·떡볶이", v: 245, pct: "40.0%" },
        { k: "국밥", v: 184, pct: "30.1%" },
        { k: "닭강정", v: 110, pct: "18.0%" },
        { k: "샌드위치", v: 73, pct: "11.9%" }
      ],
      cue: "9월 야근을 버티게 해 준 야식 영수증입니다. 내년에는 야식부터 줄여 봅시다."
    },
    {
      idx: 2,
      color: "amber",
      label: "메신저 '고맙습니다'",
      value: "3,840번",
      sub: "1인당 80번 · 영업일 하루 16번",
      sum: 3840,
      unit: "번",
      items: [
        { k: "1분기", v: 780, pct: "20.3%" },
        { k: "2분기", v: 910, pct: "23.7%" },
        { k: "3분기", v: 1020, pct: "26.6%" },
        { k: "4분기", v: 1130, pct: "29.4%" }
      ],
      cue: "바쁜 4분기에 감사 인사가 제일 많았습니다. 오늘 밤에는 얼굴 보고 전합시다."
    }
  ];

  var AWARDS = [
    {
      key: "a1", code: "AWARD 01", name: "올해의 해결사상", prize: "무선 노이즈캔슬링 헤드폰",
      winnerId: "e25", color: "cyan",
      clues: [
        "사내 장애 방에 가장 먼저 '제가 볼게요'를 올린 횟수 37번",
        "9월 출시 12시간 전, 조명 깜빡임 오류를 새벽 2시 14분에 해결",
        "책상에 예비 납땜 인두 두 개를 늘 꽂아 두는 4번 테이블"
      ],
      line: "고장 나면 4번 테이블부터 찾게 만든 1등 공신입니다. 박수로 모시겠습니다."
    },
    {
      key: "a2", code: "AWARD 02", name: "올해의 첫 출근상", prize: "프리미엄 커피머신",
      winnerId: "e33", color: "mint",
      clues: [
        "240영업일 중 오전 7시 40분 전에 사무실 불을 켠 날 194일",
        "아침마다 탕비실 원두통이 비기 전에 가장 먼저 채워 두는 사람",
        "평균 출근 07:31, 지각 0회, 5번 테이블의 아침 지킴이"
      ],
      line: "사무실 아침 공기를 제일 먼저 열어 주신 분입니다. 큰 박수 부탁드립니다."
    },
    {
      key: "a3", code: "AWARD 03", name: "올해의 답장상", prize: "기계식 무선 키보드",
      winnerId: "e42", color: "mag",
      clues: [
        "사내 메신저 평균 첫 답장 속도 1분 42초 (전사 평균 14분 20초)",
        "고객 문의 1,420건 중 감사 답장을 가장 많이 받은 담당자",
        "'확인해 보겠습니다' 뒤에 '10분 안에 다시 말씀드릴게요'를 붙이는 6번 테이블"
      ],
      line: "물어보면 늘 제일 먼저 답이 돌아오는 분입니다. 앞으로 모시겠습니다."
    },
    {
      key: "a4", code: "AWARD 04", name: "동료가 뽑은 상", prize: "2인 호텔 뷔페 식사권",
      winnerId: "", color: "amber", clues: [], line: ""
    },
    {
      key: "a5", code: "AWARD 05", name: "2026 솔바람공방 대상", prize: "제주 휴가 지원금 150만 원 + 특별 휴가 3일",
      winnerId: "e09", color: "amber",
      clues: [
        "신제품 '달빛 스탠드 2' 시제품 14차 수정 끝까지 책임",
        "올해 전체 출하 41,280대 중 62.0%(25,594대)가 이 모델",
        "디자인·기구·펌웨어 주간 합동 점검 48주 개근"
      ],
      line: "올 한 해 솔바람공방의 얼굴을 만들어 주신 분입니다. 모두 일어나 박수 쳐 주십시오."
    }
  ];

  var PEER_CANDS = [
    { idx: 0, id: "e13", name: "배소연", team: "디자인팀", reason: "요청 시안을 두 가지 안으로 주는 사람", color: "cyan" },
    { idx: 1, id: "e19", name: "유건희", team: "기구설계팀", reason: "무거운 샘플 상자를 먼저 들어 주는 사람", color: "mag" },
    { idx: 2, id: "e02", name: "서민주", team: "기획팀", reason: "긴 회의를 세 줄로 정리해 주는 사람", color: "mint" },
    { idx: 3, id: "e38", name: "곽지민", team: "생산품질팀", reason: "신입이 막힐 때 자리로 찾아가는 사람", color: "amber" }
  ];

  var TABLE_BALLOTS = [
    { t: 0, code: "1T", name: "기획", v: [2, 1, 4, 1], cue: "1번 테이블 개표! 서민주 님이 4표로 먼저 치고 나갑니다." },
    { t: 1, code: "2T", name: "디자인", v: [5, 1, 1, 1], cue: "2번 테이블 합산! 배소연 님이 7표로 선두를 빼앗았습니다!" },
    { t: 2, code: "3T", name: "기구", v: [1, 5, 1, 1], cue: "3번 테이블 몰표! 유건희 님이 1표 차까지 따라붙었습니다." },
    { t: 3, code: "4T", name: "펌웨어", v: [2, 4, 1, 1], cue: "4번 테이블 역전! 유건희 님이 11표로 1위에 올라섰습니다!" },
    { t: 4, code: "5T", name: "생산", v: [1, 2, 0, 5], cue: "5번 테이블까지 2표 차 접전, 곽지민 님도 3위로 뛰어올랐습니다." },
    { t: 5, code: "6T", name: "고객", v: [4, 1, 1, 2], cue: "마지막 6번 테이블! 배소연 님이 15표, 단 1표 차로 재역전했습니다!" }
  ];

  var DEMO_ABSENT = ["e03", "e14", "e29", "e44"];

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function drop3(rem) {
    if (rem <= 5) { return 0; }
    return Math.min(Math.floor(rem / 2), rem - 5);
  }

  function dropF(rem) {
    if (rem <= 1) { return 0; }
    if (rem <= 3) { return 1; }
    return Math.min(Math.floor(rem / 2), rem - 3);
  }

  function pickOut(alive, count, seed, round) {
    var arr = alive.slice();
    var rng = mulberry32((seed + round * 7919) | 0);
    var i, j, tmp;
    for (i = arr.length - 1; i > 0; i--) {
      j = Math.floor(rng() * (i + 1));
      tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr.slice(0, count);
  }

  function freshSnap() {
    return {
      v: 1,
      tAtt: 0, absent: [],
      tA1: 0, a1: "",
      tA2: 0, a2: "",
      tA3: 0, a3: "",
      tA4: 0, a4: "",
      votesOpened: [0, 0, 0, 0, 0, 0],
      votesAdj: [0, 0, 0, 0],
      tA5: 0, a5: "",
      tD3: 0, d3: { seed: 20261218, round: 0, out: [], lastOut: [], winners: [], done: false },
      tDF: 0, df: { seed: 20261219, round: 0, out: [], lastOut: [], w2: "", w1: "", done: false },
      tLock: 0, locked: false
    };
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function sanitizeSnap(x) {
    var b = freshSnap();
    if (!x || typeof x !== "object") { return b; }
    if (typeof x.tAtt === "number") { b.tAtt = x.tAtt; }
    if (Array.isArray(x.absent)) {
      b.absent = x.absent.filter(function (id) { return !!STAFF_BY_ID[id]; });
    }
    ["1", "2", "3", "4", "5"].forEach(function (n) {
      var tk = "tA" + n, ak = "a" + n;
      if (typeof x[tk] === "number") { b[tk] = x[tk]; }
      if (typeof x[ak] === "string") { b[ak] = x[ak]; }
    });
    if (Array.isArray(x.votesOpened) && x.votesOpened.length === 6) {
      b.votesOpened = x.votesOpened.map(function (v) { return v ? 1 : 0; });
    }
    if (Array.isArray(x.votesAdj) && x.votesAdj.length === 4) {
      b.votesAdj = x.votesAdj.map(function (v) { return Math.max(-48, Math.min(999, Math.round(Number(v) || 0))); });
    }
    if (typeof x.tD3 === "number") { b.tD3 = x.tD3; }
    if (x.d3 && typeof x.d3 === "object") {
      b.d3.seed = Number(x.d3.seed) || 20261218;
      b.d3.round = Math.max(0, Number(x.d3.round) || 0);
      b.d3.out = Array.isArray(x.d3.out) ? x.d3.out.filter(function (id) { return !!STAFF_BY_ID[id]; }) : [];
      b.d3.lastOut = Array.isArray(x.d3.lastOut) ? x.d3.lastOut.filter(function (id) { return !!STAFF_BY_ID[id]; }) : [];
      b.d3.winners = Array.isArray(x.d3.winners) ? x.d3.winners.filter(function (id) { return !!STAFF_BY_ID[id]; }) : [];
      b.d3.done = !!x.d3.done;
    }
    if (typeof x.tDF === "number") { b.tDF = x.tDF; }
    if (x.df && typeof x.df === "object") {
      b.df.seed = Number(x.df.seed) || 20261219;
      b.df.round = Math.max(0, Number(x.df.round) || 0);
      b.df.out = Array.isArray(x.df.out) ? x.df.out.filter(function (id) { return !!STAFF_BY_ID[id]; }) : [];
      b.df.lastOut = Array.isArray(x.df.lastOut) ? x.df.lastOut.filter(function (id) { return !!STAFF_BY_ID[id]; }) : [];
      b.df.w2 = typeof x.df.w2 === "string" && STAFF_BY_ID[x.df.w2] ? x.df.w2 : "";
      b.df.w1 = typeof x.df.w1 === "string" && STAFF_BY_ID[x.df.w1] ? x.df.w1 : "";
      b.df.done = !!x.df.done;
    }
    if (typeof x.tLock === "number") { b.tLock = x.tLock; }
    b.locked = !!x.locked;
    return b;
  }

  function mergeSnap(a, b) {
    var x = sanitizeSnap(a), y = sanitizeSnap(b), out = clone(x);
    if (y.tAtt > x.tAtt) { out.tAtt = y.tAtt; out.absent = y.absent.slice(); }
    if (y.tA1 > x.tA1) { out.tA1 = y.tA1; out.a1 = y.a1; }
    if (y.tA2 > x.tA2) { out.tA2 = y.tA2; out.a2 = y.a2; }
    if (y.tA3 > x.tA3) { out.tA3 = y.tA3; out.a3 = y.a3; }
    if (y.tA4 > x.tA4) {
      out.tA4 = y.tA4; out.a4 = y.a4;
      out.votesOpened = y.votesOpened.slice();
      out.votesAdj = y.votesAdj.slice();
    }
    if (y.tA5 > x.tA5) { out.tA5 = y.tA5; out.a5 = y.a5; }
    if (y.tD3 > x.tD3) { out.tD3 = y.tD3; out.d3 = clone(y.d3); }
    if (y.tDF > x.tDF) { out.tDF = y.tDF; out.df = clone(y.df); }
    if (y.tLock > x.tLock) { out.tLock = y.tLock; out.locked = y.locked; }
    return out;
  }

  var tsSeq = 0;
  function nextTs(cur) {
    var now = Date.now();
    var m = Math.max(now, tsSeq + 1);
    if (cur) {
      m = Math.max(m, (cur.tAtt || 0) + 1, (cur.tA1 || 0) + 1, (cur.tA2 || 0) + 1,
        (cur.tA3 || 0) + 1, (cur.tA4 || 0) + 1, (cur.tA5 || 0) + 1,
        (cur.tD3 || 0) + 1, (cur.tDF || 0) + 1, (cur.tLock || 0) + 1);
    }
    tsSeq = m;
    return m;
  }

  function readMerged(cur) {
    var kept = window.PH && window.PH.kept ? window.PH.kept("snap", null) : null;
    var loc = shGet("snap", null);
    var res = freshSnap();
    if (cur) { res = mergeSnap(res, cur); }
    if (kept) { res = mergeSnap(res, kept); }
    if (loc) { res = mergeSnap(res, loc); }
    return res;
  }

  function copyInto(target, snap) {
    var keys = ["v","tAtt","absent","tA1","a1","tA2","a2","tA3","a3","tA4","a4","votesOpened","votesAdj","tA5","a5","tD3","d3","tDF","df","tLock","locked"];
    var i;
    for (i = 0; i < keys.length; i++) {
      target[keys[i]] = clone(snap[keys[i]]);
    }
    return target;
  }

  function extractSnap(S) {
    return sanitizeSnap(S);
  }

  function commit(S) {
    var cur = extractSnap(S);
    var loc = shGet("snap", null);
    var snap = loc ? mergeSnap(loc, cur) : cur;
    if (window.PH && window.PH.keep) { window.PH.keep("snap", snap); }
    shSet("snap", snap);
    return snap;
  }

  function presentIds(S) {
    var abs = {};
    (S.absent || []).forEach(function (id) { abs[id] = true; });
    return STAFF.filter(function (e) { return !abs[e.id]; }).map(function (e) { return e.id; });
  }

  function staffName(id) {
    if (!id) { return ""; }
    if (id.indexOf(",") >= 0) {
      return id.split(",").map(function (x) { return STAFF_BY_ID[x] ? STAFF_BY_ID[x].name : x; }).join(" · ");
    }
    return STAFF_BY_ID[id] ? STAFF_BY_ID[id].name : id;
  }

  function staffTeam(id) {
    if (!id) { return ""; }
    if (id.indexOf(",") >= 0) {
      return id.split(",").map(function (x) { return STAFF_BY_ID[x] ? STAFF_BY_ID[x].teamName : ""; }).join(" · ");
    }
    return STAFF_BY_ID[id] ? STAFF_BY_ID[id].teamName : "";
  }

  function buildTopbar(slideNo, label) {
    var el = document.getElementById("topbar");
    if (!el) { return; }
    var nn = (slideNo < 10 ? "0" : "") + slideNo;
    el.innerHTML =
      '<div class="tb-brand"><i class="tb-dot"></i><span>2026 솔바람공방 송년회</span></div>' +
      '<div class="tb-mid"><b class="tnum">' + nn + ' / 12</b><span>' + label + '</span></div>' +
      '<div class="tb-att tnum" id="tb-att">출석 48 / 48명</div>';
  }

  function updateTopbarAtt(S) {
    var el = document.getElementById("tb-att");
    if (el) {
      el.textContent = "출석 " + (48 - (S.absent ? S.absent.length : 0)) + " / 48명";
    }
  }

  function buildBoard(containerId, interactive) {
    var box = document.getElementById(containerId);
    if (!box) { return; }
    var html = "", r, c, tm, emp;
    for (r = 0; r < TEAMS.length; r++) {
      tm = TEAMS[r];
      html += '<div class="board-row">';
      if (interactive) {
        html += '<button type="button" class="team-btn" data-team="' + tm.id + '"><span>' + tm.code + ' ' + tm.short + '</span><span class="tm-cnt tnum" id="tm-cnt-' + tm.id + '">8/8</span></button>';
      } else {
        html += '<div class="team-label"><span>' + tm.code + ' ' + tm.short + '</span><span class="tm-cnt tnum" id="tm-cnt-' + tm.id + '">8</span></div>';
      }
      html += '<div class="tile-row">';
      for (c = 0; c < 8; c++) {
        emp = STAFF[r * 8 + c];
        if (interactive) {
          html += '<button type="button" class="tile" data-id="' + emp.id + '"><span class="tile-glow"></span><span class="just-dot"></span><span class="tile-name">' + emp.name + '</span><span class="tile-badge" data-deco="1"></span></button>';
        } else {
          html += '<div class="tile" data-id="' + emp.id + '"><span class="tile-glow"></span><span class="just-dot"></span><span class="tile-name">' + emp.name + '</span><span class="tile-badge" data-deco="1"></span></div>';
        }
      }
      html += '</div></div>';
    }
    box.innerHTML = html;
  }

  function checkAbsentWin(S) {
    var abs = {};
    (S.absent || []).forEach(function (id) { abs[id] = true; });
    var bad = 0;
    if (S.d3 && S.d3.winners) {
      S.d3.winners.forEach(function (id) { if (abs[id]) { bad++; } });
    }
    if (S.df && S.df.w1 && abs[S.df.w1]) { bad++; }
    if (S.df && S.df.w2 && abs[S.df.w2]) { bad++; }
    return bad;
  }

  function layoutCheck() {
    var ov = (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720) ? 1 : 0;
    var small = 0;
    var nodes = document.body.querySelectorAll("*");
    var i, el, cs, hasTxt, ch;
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      if (el.closest && el.closest(".ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-shade")) { continue; }
      if (el.getAttribute("data-deco") === "1") { continue; }
      if (el.offsetParent === null && el !== document.body) { continue; }
      hasTxt = false;
      for (ch = el.firstChild; ch; ch = ch.nextSibling) {
        if (ch.nodeType === 3 && /\S/.test(ch.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { small++; }
    }
    var boxes = document.querySelectorAll("[data-box]");
    var rects = [], j, a, b, overlap = 0;
    for (i = 0; i < boxes.length; i++) {
      el = boxes[i];
      if (el.offsetParent === null) { continue; }
      rects.push(el.getBoundingClientRect());
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i];
      if (a.width < 1 || a.height < 1) { continue; }
      if (a.right > 1281 || a.bottom > 721 || a.left < -1 || a.top < -1) { ov = 1; }
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j];
        if (b.width < 1 || b.height < 1) { continue; }
        if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
          overlap++;
        }
      }
    }
    return "overflow=" + ov + ";small=" + small + ";overlap=" + overlap;
  }

  window.D97 = {
    DATA: {
      teams: TEAMS,
      staff: STAFF,
      staffById: STAFF_BY_ID,
      kpis: KPIS,
      awards: AWARDS,
      peerCands: PEER_CANDS,
      tableBallots: TABLE_BALLOTS,
      demoAbsent: DEMO_ABSENT
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    mulberry32: mulberry32,
    drop3: drop3,
    dropF: dropF,
    pickOut: pickOut,
    freshSnap: freshSnap,
    sanitizeSnap: sanitizeSnap,
    mergeSnap: mergeSnap,
    nextTs: nextTs,
    readMerged: readMerged,
    copyInto: copyInto,
    commit: commit,
    presentIds: presentIds,
    staffName: staffName,
    staffTeam: staffTeam,
    buildTopbar: buildTopbar,
    updateTopbarAtt: updateTopbarAtt,
    buildBoard: buildBoard,
    layoutCheck: layoutCheck,
    checkAbsentWin: function () { return window.S ? checkAbsentWin(window.S) : 0; },
    probe: function () { return ""; },
    go: function () { },
    zero: function () { },
    inject: function () { }
  };
}(window, document));
