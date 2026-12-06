/* 덱 010 공통 자료 · 판 엔진 · 그리기 · 확인 도우미 (ES5) */
(function (window, document) {
  "use strict";
  var CAT = window.CAT = {};
  CAT.USE_VT = true;
  CAT._instant = false;

  /* ---------- 2절 자료 ---------- */
  CAT.PATTERNS = [
    { key: "cheese", name: "치즈", desc: "노란 줄무늬" },
    { key: "tabby",  name: "고등어", desc: "잿빛 줄무늬" },
    { key: "calico", name: "삼색이", desc: "흰·주황·검정 얼룩" },
    { key: "tuxedo", name: "턱시도", desc: "검은 옷에 흰 양말" }
  ];

  CAT.HABITS = [
    { key: "box",   name: "상자",   line: "상자만 보면 들어간다" },
    { key: "sock",  name: "양말",   line: "양말을 물어다 놓는다" },
    { key: "knead", name: "꾹꾹이", line: "담요만 보면 꾹꾹 누른다" },
    { key: "moth",  name: "나비",   line: "나비만 보면 쫓아간다" }
  ];

  CAT.TALENTS = [
    {
      key: "wall", name: "담 넘기", pre: "담 넘는", short: "담",
      desc: "계단 쪽 담이 열립니다",
      openMsg: "담이 열렸습니다(계단 ↔ 안마당).",
      winMsg: "담을 넘어",
      legend: "담: 계단과 안마당 사이. '담 넘기' 고양이가 나오면 열립니다.",
      gateId: "gDE", edge: "DE"
    },
    {
      key: "gap", name: "틈새 빠지기", pre: "틈새 빠지는", short: "틈",
      desc: "세탁소 쪽 틈이 열립니다",
      openMsg: "틈이 열렸습니다(세탁소 ↔ 안마당).",
      winMsg: "틈새로 빠져",
      legend: "틈: 세탁소와 안마당 사이. '틈새 빠지기' 고양이가 나오면 열립니다.",
      gateId: "gBE", edge: "BE"
    },
    {
      key: "door", name: "문 열기", pre: "문 여는", short: "대문",
      desc: "철물점 쪽 대문이 열립니다",
      openMsg: "대문이 열렸습니다(철물점 ↔ 안마당).",
      winMsg: "대문을 열고",
      legend: "대문: 철물점과 안마당 사이. '문 열기' 고양이가 나오면 열립니다.",
      gateId: "gEF", edge: "EF"
    },
    {
      key: "tiptoe", name: "살금살금", pre: "살금살금 걷는", short: "개",
      desc: "놀이터 쪽 잠든 개를 지납니다",
      openMsg: "개가 잠들었습니다(놀이터 ↔ 안마당).",
      winMsg: "잠든 개 옆을 지나",
      legend: "개: 놀이터와 안마당 사이. '살금살금' 고양이만 깨우지 않고 지납니다.",
      gateId: "gEH", edge: "EH"
    }
  ];

  CAT.PATTERN_NAME = {
    cheese: "치즈",
    tabby: "고등어",
    calico: "삼색이",
    tuxedo: "턱시도",
    black: "까망이"
  };

  CAT.CATS = [
    { id: "c01", place: "옥상", pattern: "cheese", steps: 2, talent: "wall",   intro: "빨랫줄 아래로 담을 성큼 넘는다." },
    { id: "c02", place: "세탁소", pattern: "calico", steps: 1, talent: "gap",    intro: "다리미 김 사이 좁은 틈의 단골." },
    { id: "c03", place: "생선 가게", pattern: "tabby",  steps: 2, talent: "",       intro: "얼음 상자 옆에서 낮잠을 청한다." },
    { id: "c04", place: "철물점", pattern: "black",  steps: 2, talent: "door",   intro: "열쇠 꾸러미 앞에서 문고리를 당기곤 한다." },
    { id: "c05", place: "꽃집", pattern: "tuxedo", steps: 1, talent: "tiptoe", intro: "화분 사이를 소리 없이 걸어가는 중이다." },
    { id: "c06", place: "놀이터", pattern: "cheese", steps: 2, talent: "",       intro: "미끄럼틀 꼭대기에서 골목을 살핀다." },
    { id: "c07", place: "계단", pattern: "tabby",  steps: 3, talent: "",       intro: "난간 위를 천천히 오르내리는 중이다." },
    { id: "c08", place: "방앗간", pattern: "calico", steps: 1, talent: "",       intro: "깨 볶는 냄새에 귀를 쫑긋 세우곤 한다." },
    { id: "c09", place: "문방구", pattern: "black",  steps: 1, talent: "",       intro: "뽑기 기계 구슬을 앞발로 굴린다." },
    { id: "c10", place: "이발소", pattern: "tuxedo", steps: 3, talent: "",       intro: "돌아가는 간판 앞에서 고개를 갸웃하는 구경꾼." },
    { id: "c11", place: "목욕탕", pattern: "cheese", steps: 2, talent: "",       intro: "굴뚝 옆 따뜻한 지붕의 터줏대감." }
  ];

  CAT.CAT_MAP = {};
  (function () {
    var i, c;
    for (i = 0; i < CAT.CATS.length; i++) {
      c = CAT.CATS[i];
      c.patternName = CAT.PATTERN_NAME[c.pattern];
      c.name = c.place + " " + c.patternName;
      CAT.CAT_MAP[c.id] = c;
    }
  }());

  CAT.talentByKey = function (key) {
    var i;
    for (i = 0; i < CAT.TALENTS.length; i++) {
      if (CAT.TALENTS[i].key === key) { return CAT.TALENTS[i]; }
    }
    return null;
  };

  CAT.CELLS = [
    { id: "A", name: "옥상",     r: 0, c: 0, rot: -1   },
    { id: "B", name: "세탁소",   r: 0, c: 1, rot: 0.6  },
    { id: "C", name: "생선 가게", r: 0, c: 2, rot: -0.4 },
    { id: "D", name: "계단",     r: 1, c: 0, rot: 0.8  },
    { id: "E", name: "안마당",   r: 1, c: 1, rot: 0    },
    { id: "F", name: "철물점",   r: 1, c: 2, rot: -0.8 },
    { id: "G", name: "밥자리",   r: 2, c: 0, rot: 0.5  },
    { id: "H", name: "놀이터",   r: 2, c: 1, rot: -0.6 },
    { id: "I", name: "꽃집",     r: 2, c: 2, rot: 1    }
  ];

  CAT.CELL_MAP = {};
  (function () {
    var i;
    for (i = 0; i < CAT.CELLS.length; i++) { CAT.CELL_MAP[CAT.CELLS[i].id] = CAT.CELLS[i]; }
  }());

  CAT.OPEN_EDGES = ["AB", "BC", "CF", "FI", "HI", "GH", "DG", "AD"];
  CAT.GATE_EDGES = { DE: "wall", BE: "gap", EF: "door", EH: "tiptoe" };
  CAT.ALL_EDGES = [
    { id: "AB", a: "A", b: "B", dir: "h", gate: "" },
    { id: "BC", a: "B", b: "C", dir: "h", gate: "" },
    { id: "AD", a: "A", b: "D", dir: "v", gate: "" },
    { id: "BE", a: "B", b: "E", dir: "v", gate: "gap" },
    { id: "CF", a: "C", b: "F", dir: "v", gate: "" },
    { id: "DE", a: "D", b: "E", dir: "h", gate: "wall" },
    { id: "EF", a: "E", b: "F", dir: "h", gate: "door" },
    { id: "DG", a: "D", b: "G", dir: "v", gate: "" },
    { id: "EH", a: "E", b: "H", dir: "v", gate: "tiptoe" },
    { id: "FI", a: "F", b: "I", dir: "v", gate: "" },
    { id: "GH", a: "G", b: "H", dir: "h", gate: "" },
    { id: "HI", a: "H", b: "I", dir: "h", gate: "" }
  ];

  /* ---------- 이름 · 섞기 ---------- */
  CAT.name = function (p, t) {
    if (p < 0 || p > 3 || t < 0 || t > 3) { return "-"; }
    return CAT.TALENTS[t].pre + " " + CAT.PATTERNS[p].name;
  };

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  CAT.mulberry32 = mulberry32;

  CAT.order = function (seed) {
    var a = ["c12", "c03", "c06", "c08", "c09", "c11"];
    var r = mulberry32(seed);
    var i, j, tmp;
    for (i = a.length - 1; i >= 1; i--) {
      j = Math.floor(r() * (i + 1));
      tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a.join(",");
  };

  CAT.fmt = function (n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  /* ---------- 판 엔진 CAT.Game ---------- */
  function edgeKey(u, v) {
    return u < v ? u + v : v + u;
  }

  var CELL_RC = {};
  var RC_CELL = {};
  (function () {
    var i, c;
    for (i = 0; i < CAT.CELLS.length; i++) {
      c = CAT.CELLS[i];
      CELL_RC[c.id] = [c.r, c.c];
      RC_CELL[c.r + "," + c.c] = c.id;
    }
  }());

  var DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; /* 위, 오른쪽, 아래, 왼쪽 */

  CAT.stepsOf = function (id) {
    if (id === "c12") { return 2; }
    return CAT.CAT_MAP[id] ? CAT.CAT_MAP[id].steps : 1;
  };

  CAT.cardTalent = function (id, newT) {
    if (id === "c12") {
      return (newT >= 0 && newT <= 3) ? CAT.TALENTS[newT].key : "";
    }
    return CAT.CAT_MAP[id] ? CAT.CAT_MAP[id].talent : "";
  };

  CAT.Game = function (hand, t) {
    var handArr = typeof hand === "string" ? hand.split(",") : hand.slice();
    var newT = (typeof t === "number" && t >= 0 && t <= 3) ? t : -1;

    var g = {
      hand: handArr,
      t: newT,
      pos: "G",
      open: [],
      sel: "",
      played: [],
      visited: { G: true },
      trail: [],
      moves: [],
      res: ""
    };

    function canPass(u, v) {
      var ek = edgeKey(u, v);
      var gk = CAT.GATE_EDGES[ek];
      if (!gk) { return CAT.OPEN_EDGES.indexOf(ek) >= 0; }
      return g.open.indexOf(gk) >= 0;
    }

    function neighbors(u) {
      var rc = CELL_RC[u], out = [], i, nr, nc, v;
      for (i = 0; i < DIRS.length; i++) {
        nr = rc[0] + DIRS[i][0];
        nc = rc[1] + DIRS[i][1];
        v = RC_CELL[nr + "," + nc];
        if (v && canPass(u, v)) { out.push(v); }
      }
      return out;
    }

    function bfs(start, maxStep) {
      var dist = {}, prev = {}, q = [start], head = 0, u, ns, i, v;
      dist[start] = 0;
      while (head < q.length) {
        u = q[head++];
        if (dist[u] >= maxStep) { continue; }
        ns = neighbors(u);
        for (i = 0; i < ns.length; i++) {
          v = ns[i];
          if (dist[v] === undefined) {
            dist[v] = dist[u] + 1;
            prev[v] = u;
            q.push(v);
          }
        }
      }
      return { dist: dist, prev: prev };
    }

    g.pick = function (id) {
      if (g.res || g.sel) { return false; }
      if (g.hand.indexOf(id) < 0 || g.played.indexOf(id) >= 0) { return false; }
      g.sel = id;
      var tal = CAT.cardTalent(id, g.t);
      if (tal && g.open.indexOf(tal) < 0) {
        g.open.push(tal);
      }
      return true;
    };

    g.reach = function () {
      if (!g.sel || g.res) { return []; }
      var info = bfs(g.pos, CAT.stepsOf(g.sel));
      var out = [], k;
      for (k in info.dist) {
        if (info.dist.hasOwnProperty(k) && info.dist[k] >= 1) {
          out.push(k);
        }
      }
      out.sort();
      return out;
    };

    g.go = function (cell) {
      if (!g.sel || g.res) { return null; }
      var info = bfs(g.pos, CAT.stepsOf(g.sel));
      if (!info.dist[cell] || info.dist[cell] < 1) { return null; }
      var nodes = [cell], cur = cell, i, edges = [];
      while (cur !== g.pos) {
        cur = info.prev[cur];
        nodes.unshift(cur);
      }
      for (i = 0; i < nodes.length - 1; i++) {
        edges.push(edgeKey(nodes[i], nodes[i + 1]));
        g.trail.push(edges[i]);
        g.visited[nodes[i + 1]] = true;
      }
      g.pos = cell;
      g.played.push(g.sel);
      g.moves.push([g.sel, cell]);
      g.sel = "";
      if (g.pos === "E") {
        g.res = "in";
      } else if (g.played.length >= g.hand.length) {
        g.res = "ring";
      }
      return { nodes: nodes, edges: edges };
    };

    g.linked = function () {
      var n = 0, k;
      for (k in g.visited) { if (g.visited.hasOwnProperty(k)) { n++; } }
      return n;
    };

    g.state = function () {
      return "pos=" + g.pos +
        ";open=" + (g.open.length ? g.open.join("+") : "-") +
        ";sel=" + (g.sel || "-") +
        ";linked=" + g.linked() +
        ";played=" + g.played.length +
        ";res=" + (g.res || "-");
    };

    g.clone = function () {
      var c = CAT.Game(g.hand, g.t), k;
      c.pos = g.pos;
      c.open = g.open.slice();
      c.sel = g.sel;
      c.played = g.played.slice();
      c.visited = {};
      for (k in g.visited) { if (g.visited.hasOwnProperty(k)) { c.visited[k] = true; } }
      c.trail = g.trail.slice();
      c.moves = g.moves.slice();
      c.res = g.res;
      return c;
    };

    return g;
  };

  /* ---------- 전수 시험 CAT.sweep ---------- */
  CAT.sweep = function (hand, t) {
    var lines = 0, inCnt = 0, minL = 99, maxL = 0;
    function dfs(g) {
      if (g.res) {
        lines++;
        if (g.res === "in") { inCnt++; }
        var lk = g.linked();
        if (lk < minL) { minL = lk; }
        if (lk > maxL) { maxL = lk; }
        return;
      }
      var i, id, g1, cells, j, g2;
      for (i = 0; i < g.hand.length; i++) {
        id = g.hand[i];
        if (g.played.indexOf(id) >= 0) { continue; }
        g1 = g.clone();
        g1.pick(id);
        cells = g1.reach();
        for (j = 0; j < cells.length; j++) {
          g2 = g1.clone();
          g2.go(cells[j]);
          dfs(g2);
        }
      }
    }
    dfs(CAT.Game(hand, t));
    return "lines=" + lines + ";in=" + inCnt + ";min=" + minL + ";max=" + maxL;
  };

  /* ---------- 공통 그리기: 판 · 카드 · 덱 ---------- */
  CAT.card = function (kind, cat, opts) {
    opts = opts || {};
    if (kind === "mini") {
      var paws = "", i;
      for (i = 0; i < cat.steps; i++) { paws += CAT.art.paw("#2B2622"); }
      var talHtml = cat.talent ? '<span class="mc-tal">' + CAT.art.talentIcon(cat.talent) + "</span>" : "";
      return '<span class="sel-tape" aria-hidden="true"></span>' +
        '<div class="art-box">' + CAT.art.cat({ pKey: cat.pattern, hKey: "", tKey: cat.talent }) + "</div>" +
        '<div class="mc-top">' + cat.place + "</div>" +
        '<div class="mc-bot">' + cat.patternName + "</div>" +
        '<div class="mc-foot"><span class="mc-paws">' + paws + "</span>" + talHtml + "</div>";
    }
    if (kind === "hand") {
      var topText = cat.topText || cat.place;
      var botText = cat.botText || cat.patternName;
      var tKey = cat.tKey !== undefined ? cat.tKey : (cat.talent || "");
      var hKey = cat.hKey || "";
      var pKey = cat.pKey || cat.pattern;
      var tapeHtml = opts.isNew
        ? '<span class="new-tape">새 카드</span>'
        : '<span class="sel-tape" aria-hidden="true"></span>';
      var tBadge = tKey ? '<span class="hc-tal">' + CAT.art.talentIcon(tKey) + "</span>" : "";
      return tapeHtml +
        '<div class="art-box">' + CAT.art.cat({ pKey: pKey, hKey: hKey, tKey: "" }) + "</div>" +
        '<div class="hc-top">' + topText + "</div>" +
        '<div class="hc-bot">' + botText + "</div>" +
        '<div class="hc-foot"><span>걸음 ' + cat.steps + "</span>" + tBadge + "</div>" +
        '<span class="stamp-played" aria-hidden="true">냄</span>';
    }
    return "";
  };

  CAT.pileHtml = function () {
    return '<div class="pile-art">' + CAT.art.cardStack() + '</div><div class="pile-lbl">덱 3장</div>';
  };

  CAT.board = function (el, onCell) {
    var html = "", i, e, c, x, y, gateId;
    var pawSvg = CAT.art.paw("#2B2622");
    for (i = 0; i < CAT.ALL_EDGES.length; i++) {
      e = CAT.ALL_EDGES[i];
      c = CAT.CELL_MAP[e.a];
      if (e.dir === "h") {
        x = c.c * 172 + 128;
        y = c.r * 172 + 53;
      } else {
        x = c.c * 172 + 53;
        y = c.r * 172 + 128;
      }
      html += '<div id="e' + e.id + '" class="edge edge-' + e.dir + '" style="left:' + x + "px;top:" + y + 'px;">' +
        '<span class="epaw">' + pawSvg + '</span><span class="epaw">' + pawSvg + "</span></div>";
      if (e.gate) {
        gateId = "g" + e.id;
        if (e.dir === "h") {
          x = c.c * 172 + 128;
          y = c.r * 172 + 42;
        } else {
          x = c.c * 172 + 42;
          y = c.r * 172 + 128;
        }
        html += '<div id="' + gateId + '" class="gate" data-gate="' + e.gate + '" style="left:' + x + "px;top:" + y + 'px;">' +
          CAT.art.talentIcon(e.gate) + "</div>";
      }
    }
    for (i = 0; i < CAT.CELLS.length; i++) {
      c = CAT.CELLS[i];
      x = c.c * 172;
      y = c.r * 172;
      html += '<button type="button" id="c' + c.id + '" class="cell" data-cell="' + c.id + '" style="left:' + x + "px;top:" + y + 'px;">' +
        '<div class="cell-in" style="transform:rotate(' + c.rot + 'deg)">' +
        '<span class="cell-visit">' + pawSvg + "</span>" +
        '<span class="cell-ico">' + CAT.art.place(c.id) + "</span>" +
        '<span class="cell-name">' + c.name + "</span>" +
        '<span class="cell-go">' + pawSvg + "</span>" +
        "</div></button>";
    }
    html += '<div id="token" class="board-token" aria-hidden="true">' + CAT.art.token() + "</div>";
    el.innerHTML = html;
    if (onCell) {
      el.addEventListener("click", function (ev) {
        var btn = ev.target.closest ? ev.target.closest("button.cell") : null;
        if (btn) { onCell(btn.getAttribute("data-cell")); }
      });
    }
  };

  CAT.tokenPos = function (cellId) {
    var c = CAT.CELL_MAP[cellId];
    return { x: c.c * 172 + 84, y: c.r * 172 + 4 };
  };

  CAT.syncBoard = function (el, g, hlGate) {
    var reach = g.reach(), i, e, c, node, walkedMap = {};
    for (i = 0; i < g.trail.length; i++) { walkedMap[g.trail[i]] = true; }
    for (i = 0; i < CAT.ALL_EDGES.length; i++) {
      e = CAT.ALL_EDGES[i];
      node = document.getElementById("e" + e.id);
      if (node) { node.classList.toggle("is-walked", !!walkedMap[e.id]); }
      if (e.gate) {
        node = document.getElementById("g" + e.id);
        if (node) {
          node.classList.toggle("is-open", g.open.indexOf(e.gate) >= 0);
          node.classList.toggle("is-hl", hlGate === e.gate);
        }
      }
    }
    for (i = 0; i < CAT.CELLS.length; i++) {
      c = CAT.CELLS[i];
      node = document.getElementById("c" + c.id);
      if (node) {
        var isR = reach.indexOf(c.id) >= 0;
        node.classList.toggle("is-visited", !!g.visited[c.id]);
        node.classList.toggle("is-reach", isR);
        node.setAttribute("aria-disabled", isR ? "false" : "true");
      }
    }
    var tok = document.getElementById("token");
    if (tok) {
      var p = CAT.tokenPos(g.pos);
      tok.style.left = p.x + "px";
      tok.style.top = p.y + "px";
    }
  };

  CAT.walkToken = function (nodes) {
    if (CAT._instant || (window.PH && PH.still()) || !nodes || nodes.length < 2) { return; }
    var tok = document.getElementById("token");
    if (!tok || typeof tok.animate !== "function") { return; }
    var end = CAT.tokenPos(nodes[nodes.length - 1]);
    var frames = [], i, pt;
    for (i = 0; i < nodes.length; i++) {
      pt = CAT.tokenPos(nodes[i]);
      frames.push({ transform: "translate(" + (pt.x - end.x) + "px," + (pt.y - end.y) + "px)" });
    }
    tok.animate(frames, { duration: 260 * (nodes.length - 1), easing: "ease-in-out" });
  };

  /* ---------- 확인 도우미 ---------- */
  CAT._gameRef = null;
  CAT.state = function () { return ""; };

  CAT.run = function (s) {
    var parts = String(s || "").trim().split(/\s+/), i, el;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i]) { continue; }
      el = document.getElementById(parts[i]);
      if (el) { el.click(); }
    }
    return CAT.state();
  };

  CAT.reach = function () {
    var els = document.querySelectorAll(".cell.is-reach"), arr = [], i;
    for (i = 0; i < els.length; i++) {
      arr.push(els[i].getAttribute("data-cell") || els[i].id.slice(1));
    }
    arr.sort();
    return arr.length ? arr.join("") : "-";
  };

  CAT.trail = function () {
    var g = typeof CAT._gameRef === "function" ? CAT._gameRef() : null;
    if (!g || !g.trail.length) { return "-"; }
    return g.trail.join(",");
  };

  function isVisible(el) {
    if (!el || el.hidden) { return false; }
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.hidden) { return false; }
      cur = cur.parentNode;
    }
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  CAT.shown = function (ids) {
    var list = String(ids || "").split(","), out = [], i, id, el;
    for (i = 0; i < list.length; i++) {
      id = list[i].replace(/^\s+|\s+$/g, "");
      if (!id) { continue; }
      el = document.getElementById(id);
      out.push(id + "=" + (isVisible(el) ? "1" : "0"));
    }
    return out.join(",");
  };

  CAT.clash = function () {
    var all = document.querySelectorAll("[data-box]"), vis = [], rects = [], i, j, r, ra, rb, ox, oy;
    var clash = 0, out = 0;
    for (i = 0; i < all.length; i++) {
      if (isVisible(all[i])) {
        r = all[i].getBoundingClientRect();
        vis.push(all[i]);
        rects.push(r);
        if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) { out++; }
      }
    }
    for (i = 0; i < vis.length; i++) {
      for (j = i + 1; j < vis.length; j++) {
        if (vis[i].contains(vis[j]) || vis[j].contains(vis[i])) { continue; }
        ra = rects[i]; rb = rects[j];
        ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (ox > 2 && oy > 2) { clash++; }
      }
    }
    return "clash=" + clash + ";out=" + out + ";n=" + vis.length;
  };

  CAT.small = function () {
    var all = document.body.getElementsByTagName("*"), i, el, n, hasTxt, cs, r, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.namespaceURI === "http://www.w3.org/2000/svg") { continue; }
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) { continue; }
      if (el.closest && el.closest(".ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-shade, .ph-pen, .ph-progress")) { continue; }
      hasTxt = false;
      for (n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt || !isVisible(el)) { continue; }
      cs = window.getComputedStyle(el);
      r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && parseFloat(cs.fontSize) < 17.9) { cnt++; }
    }
    return cnt;
  };

  CAT.bootStart = function (onSpecial) {
    var startVal = document.documentElement.getAttribute("data-start");
    if (!startVal) { return; }
    window.addEventListener("load", function () {
      CAT._instant = true;
      if (onSpecial && onSpecial(startVal)) {
        CAT._instant = false;
        return;
      }
      CAT.run(startVal);
      CAT._instant = false;
    });
  };
}(window, document));
