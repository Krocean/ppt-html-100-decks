/* Deck 070 shared data, pure forum-clock logic, storage helpers, and fit checks */
var NS = "d070.", mem = {};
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

var FB = {};
FB.PRE = 7;
FB.MAXEX = 3;
FB.TURN = 120000;
FB.WARN = 90000;
FB.MIN = 3000;
FB.FORUM = 3600;

FB.DATA = {
  panel: [
    { id: "p1", name: "지영배", role: "장터길상인회 회장", call: "회장님", sur: "지", note: "장터길에서 철물점을 31년 했습니다." },
    { id: "p2", name: "모하람", role: "책방 겸 찻집 2년 차", call: "대표님", sur: "모", note: "2년 전 빈 칸에 책방 겸 찻집을 열었습니다." },
    { id: "p3", name: "석도현", role: "장터길 상가 건물주", call: "선생님", sur: "석", note: "장터길에 상가 건물 두 채를 갖고 있습니다." },
    { id: "p4", name: "탁은영", role: "솔내군청 지역경제과장", call: "과장님", sur: "탁", note: "군청에서 빈 상가 지원 사업을 맡고 있습니다." }
  ],
  q: [
    { id: "q1", short: "왜 비었나", full: "장터길 1층 148칸 가운데 37칸이 비었습니다. 무엇이 가게를 떠나게 했습니까?" },
    { id: "q2", short: "누가 들어오나", full: "빈 칸에는 누가, 무엇을 들고 들어와야 합니까?" },
    { id: "q3", short: "임대료와 조건", full: "임대료와 계약 조건은 누가, 어디까지 움직일 수 있습니까?" },
    { id: "q4", short: "내년 봄까지", full: "내년 봄까지 각자 한 가지씩, 무엇을 하시겠습니까?" }
  ],
  a: [
    { id: "a1", who: "장터길 주민", short: "밤길 가로등", full: "빈 가게 앞은 밤에 어둡습니다. 가로등과 간판 불은 누가 켭니까?" },
    { id: "a2", who: "고등학생", short: "청소년이 갈 곳", full: "빈 칸 하나를 청소년이 쓰는 방으로 내줄 수 있습니까?" },
    { id: "a3", who: "반찬가게 주인", short: "새 가게 임대료 묶기", full: "새로 들어오는 가게의 임대료는 몇 해 동안 묶어 둡니까?" },
    { id: "a4", who: "귀촌 3년 차", short: "석 달만 빌리기", full: "석 달만 빌려 장사를 시험해 볼 길이 있습니까?" },
    { id: "a5", who: "오일장 상인", short: "장날 주차", full: "장날마다 모자라는 주차 자리는 어떻게 하시겠습니까?" },
    { id: "a6", who: "장터길 세입자", short: "낡은 건물 수리비", full: "지붕과 전기부터 고쳐야 하는 칸은 수리비를 누가 냅니까?" },
    { id: "a7", who: "문화재단 회원", short: "축제 다음 날", full: "축제가 끝난 다음 날에도 사람이 오게 할 방안은 무엇입니까?" }
  ],
  topic: { rent: "임대료", park: "주차", youth: "청년", safe: "안전", etc: "기타" },
  qaFull: "청중 질문을 받겠습니다. 번호표 차례로 부르겠습니다.",
  planLbl: {
    open: "계획표 · 지금은 여는 말 3분",
    four: "계획표 · 지금은 질문 넷 36분",
    aud: "계획표 · 지금은 청중 질문 18분",
    close: "계획표 · 지금은 맺음 3분",
    over: "계획표 · 60분을 넘겼습니다"
  },
  rules: [
    "한 번에 2분입니다. 2분이 지나면 시계가 붉어집니다.",
    "누가 얼마나 말했는지는 이 화면에 모두 보입니다.",
    "저는 말씀을 끊지 않겠습니다. 시간은 화면이 셉니다.",
    "청중 질문은 번호표 차례로, 한 분이 하나씩 받습니다."
  ]
};

FB.SCRIPTS = (function () {
  var full = "go +175 p1 +115 p2 +98 p3 +131 p4 +104 p4 +45 q2 +30 p2 +122 p4 +95 p1 +88 p3 +60 p3 +40 q3 +25 p3 +140 p1 +126 p4 +119 p2 +75 p3 +48 p3 +35 q4 +20 p4 +92 p3 +70 p2 +101 p1 +84 p1 +30 qa +40 a1 +35 p4 +85 a2 +30 p2 +66 p4 +40 a3 +40 p3 +110 p1 +52 add:rent a5 +30 p4 +74 p1 +45 a4 +35 p3 +58 p2 +63 a6 +30 p3 +95 add:park a8 +45 p3 +41 p4 +50 p4 +440 end end";
  var mid = "go +175 p1 +115 p2 +98 p3 +131 p4 +104 p4 +45 q2 +30 p2 +122 p4 +95 p1 +88 p3 +60 p3 +40 q3 +25 p3 +140 p1 +126 p4 +119 p2 +75 p3 +48 p3 +35 q4 +20 p4 +92 p3 +70 p2 +101 p1 +84 p1 +30 qa +40 a1 +35 p4 +85 a2 +30 p2 +66 p4 +40 a3 +40 p3 +110";
  var worst = "p1 +540 p2 +2 p1 +420 q2 p1 +150 p3 +170 q3 p4 +200 p1 +120 qa add:rent add:park add:etc a10 p1 +35 a2 p2 +180 a3 +30 q4 p1 +1 p1 +1850 bars";
  var parts = ["add:rent add:park add:etc"], k;
  for (k = 1; k <= 10; k++) {
    parts.push("a" + k + " p1 +200 p2 +150 p3 +400 p4 +5");
  }
  parts.push("p4 end end");
  return { full: full, mid: mid, worst: worst, allans: parts.join(" ") };
}());

(function () {
  function idx(id) {
    if (id === "p1") { return 0; }
    if (id === "p2") { return 1; }
    if (id === "p3") { return 2; }
    if (id === "p4") { return 3; }
    return -1;
  }

  function validCur(s, id) {
    var n;
    if (id === "q1" || id === "q2" || id === "q3" || id === "q4" || id === "qa") { return true; }
    if (typeof id === "string" && /^a([1-9]|10)$/.test(id)) {
      n = Number(id.slice(1));
      return n >= 1 && n <= FB.PRE + (s.ex ? s.ex.length : 0);
    }
    return false;
  }

  function endTurn(s) {
    var i, list;
    if (!s.on) { return; }
    i = idx(s.on);
    if (i >= 0 && s.turn >= FB.MIN) {
      s.n[i] += 1;
      if (s.turn > s.lg[i]) { s.lg[i] = s.turn; }
      if (s.turn >= FB.TURN) { s.ov[i] += 1; }
      if (s.cur !== "qa") {
        list = s.by[s.cur];
        if (!list) { list = s.by[s.cur] = []; }
        if (list.indexOf(s.on) < 0) { list.push(s.on); }
        if (s.cur.charAt(0) === "a") { s.st[s.cur] = "a"; }
      }
    }
    s.on = "";
  }

  function isArr4(a) {
    var i;
    if (!Array.isArray(a) || a.length !== 4) { return false; }
    for (i = 0; i < 4; i++) {
      if (typeof a[i] !== "number" || !isFinite(a[i]) || a[i] < 0) { return false; }
    }
    return true;
  }

  FB.idx = idx;
  FB.sec = function (ms) { return Math.floor(ms / 1000); };
  FB.fmt = function (sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  };
  FB.fmtKo = function (sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60), r = s % 60;
    return m > 0 ? m + "분 " + r + "초" : r + "초";
  };
  FB.panelOf = function (id) {
    var i = idx(id);
    return i >= 0 ? FB.DATA.panel[i] : null;
  };
  FB.callName = function (id) {
    var p = FB.panelOf(id);
    return p ? p.name + " " + p.call : "";
  };
  FB.clone = function (x) { return JSON.parse(JSON.stringify(x)); };

  FB.fresh = function () {
    return {
      v: 1, run: 0, el: 0, on: "", turn: 0,
      t: [0, 0, 0, 0], n: [0, 0, 0, 0], lg: [0, 0, 0, 0], ov: [0, 0, 0, 0],
      cur: "q1", by: {}, st: {}, ex: [], bars: 1, closed: 0
    };
  };

  FB.items = function (s) {
    var out = [], total = FB.PRE + (s.ex ? s.ex.length : 0), i;
    for (i = 1; i <= total; i++) { out.push("a" + i); }
    return out;
  };

  FB.item = function (s, id) {
    var n, ex, lbl, sh;
    if (typeof id !== "string") { return { tag: "", who: "", short: "", full: "" }; }
    if (id === "qa") {
      return { tag: "청중 질문", who: "", short: "청중 질문", full: FB.DATA.qaFull };
    }
    if (id.charAt(0) === "q") {
      n = Number(id.slice(1));
      if (n >= 1 && n <= 4) {
        return { tag: "질문 " + n, who: "", short: FB.DATA.q[n - 1].short, full: FB.DATA.q[n - 1].full };
      }
    }
    if (id.charAt(0) === "a") {
      n = Number(id.slice(1));
      if (n >= 1 && n <= FB.PRE) {
        return { tag: "청중 " + n + "번", who: FB.DATA.a[n - 1].who, short: FB.DATA.a[n - 1].short, full: FB.DATA.a[n - 1].full };
      }
      ex = s.ex && s.ex[n - FB.PRE - 1];
      if (ex) {
        lbl = FB.DATA.topic[ex.topic] || FB.DATA.topic.etc;
        sh = ex.memo ? ex.memo : "현장 · " + lbl;
        return {
          tag: "현장 " + n + "번",
          who: "현장 질문",
          short: sh,
          full: "현장에서 받은 질문입니다(" + (ex.memo || lbl) + "). 손 드신 분께 마이크를 드리겠습니다."
        };
      }
    }
    return { tag: "", who: "", short: "", full: "" };
  };

  FB.ok = function (x) {
    if (!x || typeof x !== "object" || x.v !== 1) { return false; }
    if (!isArr4(x.t) || !isArr4(x.n) || !isArr4(x.lg) || !isArr4(x.ov)) { return false; }
    if (typeof x.el !== "number" || !isFinite(x.el) || x.el < 0) { return false; }
    if (typeof x.turn !== "number" || !isFinite(x.turn) || x.turn < 0) { return false; }
    if (x.on !== "" && idx(x.on) < 0) { return false; }
    if (!Array.isArray(x.ex) || x.ex.length > FB.MAXEX) { return false; }
    if (!validCur(x, x.cur)) { return false; }
    if (!x.by || typeof x.by !== "object" || !x.st || typeof x.st !== "object") { return false; }
    return true;
  };

  FB.poke = function (s, p) {
    if (s.closed || idx(p) < 0) { return s; }
    if (s.on === p) {
      endTurn(s);
    } else {
      endTurn(s);
      s.on = p;
      s.turn = 0;
      s.run = 1;
    }
    return s;
  };

  FB.tick = function (s, ms) {
    var i;
    if (!s.closed && s.run && ms > 0) {
      s.el += ms;
      if (s.on) {
        i = idx(s.on);
        if (i >= 0) {
          s.t[i] += ms;
          s.turn += ms;
        }
      }
    }
    return s;
  };

  FB.pick = function (s, id) {
    if (s.closed || id === s.cur || !validCur(s, id)) { return s; }
    endTurn(s);
    s.cur = id;
    s.turn = 0;
    return s;
  };

  FB.go = function (s) {
    if (s.closed) { return s; }
    if (s.run) {
      endTurn(s);
      s.run = 0;
    } else {
      s.run = 1;
    }
    return s;
  };

  FB.close = function (s) {
    endTurn(s);
    s.run = 0;
    s.closed = 1;
    return s;
  };

  FB.reopen = function (s) {
    s.closed = 0;
    return s;
  };

  FB.add = function (s, topic, memo) {
    var tp, mm;
    if (s.closed || s.ex.length >= FB.MAXEX) { return s; }
    tp = FB.DATA.topic.hasOwnProperty(topic) ? topic : "etc";
    mm = String(memo == null ? "" : memo).trim().slice(0, 12);
    s.ex.push({ topic: tp, memo: mm });
    return s;
  };

  FB.derive = function (s) {
    var sum = s.t[0] + s.t[1] + s.t[2] + s.t[3];
    var avg = sum / 4;
    var maxT = Math.max(s.t[0], s.t[1], s.t[2], s.t[3]);
    var minT = Math.min(s.t[0], s.t[1], s.t[2], s.t[3]);
    var gap = maxT - minT;
    var scale = Math.max(480000, Math.ceil(maxT / 120000) * 120000);
    var share = [], i;
    for (i = 0; i < 4; i++) {
      share.push(sum === 0 ? 0 : Math.round(s.t[i] / sum * 100));
    }
    var elSec = FB.sec(s.el);
    var left = FB.FORUM - elSec;
    var plan = elSec < 180 ? "open" : (elSec < 2340 ? "four" : (elSec < 3420 ? "aud" : (elSec < 3600 ? "close" : "over")));
    var items = FB.items(s), ans = [], wait = [], id;
    for (i = 0; i < items.length; i++) {
      id = items[i];
      if (s.st[id] === "a") { ans.push(id); } else { wait.push(id); }
    }
    var next = "", best = Infinity, pid, byList;
    if (!s.closed) {
      byList = s.cur === "qa" ? [] : (s.by[s.cur] || []);
      for (i = 0; i < 4; i++) {
        pid = FB.DATA.panel[i].id;
        if (pid === s.on || byList.indexOf(pid) >= 0) { continue; }
        if (s.t[i] < best) { best = s.t[i]; next = pid; }
      }
    }
    var phase = !s.on ? "idle" : (s.turn < FB.WARN ? "ok" : (s.turn < FB.TURN ? "warn" : "over"));
    var cue;
    if (s.closed) { cue = "closed"; }
    else if (s.on) { cue = phase === "ok" ? "speak" : phase; }
    else if (!s.run) { cue = s.el === 0 ? "ready" : "paused"; }
    else if (s.cur === "qa") { cue = "call"; }
    else if (s.cur.charAt(0) === "a") { cue = (s.by[s.cur] && s.by[s.cur].length) ? "heard" : "ask"; }
    else { cue = (s.by[s.cur] && s.by[s.cur].length >= 4) ? "all" : "next"; }
    return {
      sum: sum, avg: avg, gap: gap, scale: scale, share: share,
      left: left, plan: plan, ans: ans, wait: wait, next: next, phase: phase, cue: cue
    };
  };

  FB.cueText = function (s, key, d) {
    d = d || FB.derive(s);
    if (key === "ready") { return "곧 시작하겠습니다. 이름을 누르면 그분의 시계가 갑니다."; }
    if (key === "paused") { return "잠시 멈추었습니다. 곧 이어 가겠습니다."; }
    if (key === "speak") { return FB.callName(s.on) + ", 말씀해 주십시오."; }
    if (key === "warn") { return FB.callName(s.on) + ", 2분이 가까워졌습니다."; }
    if (key === "over") { return FB.callName(s.on) + ", 2분이 지났습니다. 한 문장으로 맺어 주십시오."; }
    if (key === "next") { return FB.callName(d.next) + ", 말씀을 들을 차례입니다."; }
    if (key === "all") {
      return s.cur === "q4"
        ? "네 분 말씀을 모두 들었습니다. 이제 청중 질문을 받겠습니다."
        : "네 분 말씀을 모두 들었습니다. 다음 질문으로 가겠습니다.";
    }
    if (key === "call") { return "번호표를 부르겠습니다. 기다리는 질문이 " + d.wait.length + "개 있습니다."; }
    if (key === "ask") { return s.cur.slice(1) + "번 질문입니다. 어느 분이 답하시겠습니까?"; }
    if (key === "heard") { return "답을 들었습니다. 다음 번호표를 부르겠습니다."; }
    if (key === "closed") { return "포럼을 마쳤습니다. 다음 장에 오늘의 결산이 있습니다."; }
    if (key === "arm-end") { return "한 번 더 누르면 포럼을 마칩니다."; }
    if (key === "arm-wipe") { return "한 번 더 누르면 기록을 모두 지웁니다."; }
    return "";
  };

  function copyInto(dst, src) {
    var k;
    for (k in dst) { if (dst.hasOwnProperty(k)) { delete dst[k]; } }
    for (k in src) { if (src.hasOwnProperty(k)) { dst[k] = src[k]; } }
    return dst;
  }

  FB.step = function (s, tok, arm) {
    var a = arm || { v: "" }, parts;
    if (!tok) { return s; }
    if (tok.charAt(0) === "@") {
      return FB.replay(FB.SCRIPTS[tok.slice(1)] || "", s, a);
    }
    if (tok === "end") {
      if (s.closed) { return s; }
      if (a.v === "end") { a.v = ""; FB.close(s); }
      else { a.v = "end"; }
      return s;
    }
    if (tok === "wipe") {
      if (a.v === "wipe") { a.v = ""; copyInto(s, FB.fresh()); }
      else { a.v = "wipe"; }
      return s;
    }
    a.v = "";
    if (tok === "go") { return FB.go(s); }
    if (tok === "open") { return FB.reopen(s); }
    if (tok === "bars") { s.bars = s.bars ? 0 : 1; return s; }
    if (tok.charAt(0) === "+") { return FB.tick(s, Number(tok.slice(1)) * 1000); }
    if (tok.indexOf("add:") === 0) {
      parts = tok.split(":");
      return FB.add(s, parts[1] || "etc", parts[2] || "");
    }
    if (idx(tok) >= 0) { return FB.poke(s, tok); }
    if (validCur(s, tok)) { return FB.pick(s, tok); }
    return s;
  };

  FB.replay = function (str, s, arm) {
    var st = s || FB.fresh(), a = arm || { v: "" }, list, i;
    list = String(str || "").trim().split(/\s+/);
    for (i = 0; i < list.length; i++) {
      if (list[i]) { FB.step(st, list[i], a); }
    }
    return st;
  };

  FB.sigOf = function (s) {
    var d = FB.derive(s);
    var byCur = (s.cur !== "qa" && s.by[s.cur] && s.by[s.cur].length) ? s.by[s.cur].join(",") : "-";
    return "run=" + s.run
      + ";el=" + FB.sec(s.el)
      + ";on=" + (s.on || "-")
      + ";turn=" + FB.sec(s.turn)
      + ";t=" + s.t.map(FB.sec).join(",")
      + ";n=" + s.n.join(",")
      + ";cur=" + s.cur
      + ";by=" + byCur
      + ";ans=" + (d.ans.length ? d.ans.join(",") : "-")
      + ";wait=" + d.wait.length
      + ";closed=" + s.closed;
  };

  FB.moreOf = function (s) {
    var d = FB.derive(s);
    var leftStr = d.left < 0 ? "+" + FB.fmt(-d.left) : FB.fmt(d.left);
    return "lg=" + s.lg.map(FB.sec).join(",")
      + ";ov=" + s.ov.join(",")
      + ";next=" + (d.next || "-")
      + ";cue=" + d.cue
      + ";phase=" + d.phase
      + ";scale=" + FB.sec(d.scale)
      + ";avg=" + FB.fmt(FB.sec(d.avg))
      + ";gap=" + FB.fmt(FB.sec(d.gap))
      + ";share=" + d.share.join(",")
      + ";left=" + leftStr
      + ";plan=" + d.plan
      + ";bars=" + s.bars;
  };

  FB.sumOf = function (s) {
    var d = FB.derive(s);
    var ansNums = d.ans.map(function (id) { return id.slice(1); });
    var unNums = d.wait.map(function (id) { return id.slice(1); });
    var qs = ["q1", "q2", "q3", "q4"].map(function (q) { return s.by[q] ? s.by[q].length : 0; });
    return "total=" + FB.sec(d.sum)
      + ";t=" + s.t.map(FB.sec).join(",")
      + ";share=" + d.share.join(",")
      + ";n=" + s.n.join(",")
      + ";lg=" + s.lg.map(FB.sec).join(",")
      + ";ov=" + s.ov.join(",")
      + ";ans=" + (ansNums.length ? ansNums.join(",") : "-")
      + ";un=" + (unNums.length ? unNums.join(",") : "-")
      + ";q=" + qs.join(",")
      + ";gap=" + FB.fmt(FB.sec(d.gap))
      + ";avg=" + FB.fmt(FB.sec(d.avg))
      + ";el=" + FB.fmt(FB.sec(s.el))
      + ";closed=" + s.closed;
  };

  FB.fitCommon = function () {
    var bad = [], els = document.body.querySelectorAll("*"), i, el, cs, r, hasTxt, k, ch;
    var small = 0, dockHit = 0;
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-picker, .ph-shade, .ph-bar, .ph-pen, .ph-hint, .ph-ring")) { continue; }
      if (el.id && el.id.indexOf("ih") === 0) { continue; }
      cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      hasTxt = false;
      for (k = 0; k < el.childNodes.length; k++) {
        ch = el.childNodes[k];
        if (ch.nodeType === 3 && ch.nodeValue && ch.nodeValue.trim()) { hasTxt = true; break; }
      }
      if (hasTxt && parseFloat(cs.fontSize) < 17.9) { small++; }
      if (el.tagName === "BUTTON" || el.tagName === "INPUT") {
        if (r.right > 920 && r.bottom > 644 && r.left < 1280 && r.top < 720) { dockHit++; }
      }
    }
    if (small > 0) { bad.push("font<18=" + small); }
    if (dockHit > 0) { bad.push("dockHit=" + dockHit); }
    return bad;
  };
}());
