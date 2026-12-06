/* Deck 056: 6학년 3반 골든벨 — shared game engine & UI framework (window.GB) */
(function (window, document) {
  "use strict";

  var GB = window.GB = {};

  GB.KEY = "d056-goldenbell:game";
  GB.POST = "d056-goldenbell:hall-post";
  GB.SLIDE = {
    cover: 1, roll: 2,
    q1: 3, q2: 4, q3: 5, q4: 6, q5: 7,
    half: 8, r: 9,
    q6: 10, q7: 11, q8: 12,
    g: 13, hall: 14
  };

  var Q_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "g"];
  var VALID_SEAT = { on: 1, ab: 1, q1: 1, q2: 1, q3: 1, q4: 1, q5: 1, q6: 1, q7: 1, q8: 1, g: 1 };

  GB.SEED_HALL = [
    { id: "seed-1", day: "2026-04-10", winners: [12], survived: 6, bell: false, players: 24, at: 1, seed: true },
    { id: "seed-2", day: "2026-05-29", winners: [7], survived: 8, bell: false, players: 23, at: 2, seed: true }
  ];

  var NUM_WORDS = [
    "없음", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉",
    "열", "열하나", "열둘", "열셋", "열넷", "열다섯", "열여섯", "열일곱", "열여덟", "열아홉",
    "스물", "스물하나", "스물둘", "스물셋", "스물넷"
  ];

  function fmtTickerW(winners) {
    if (!winners || !winners.length) { return ""; }
    if (winners.length === 1) { return winners[0] + "번"; }
    if (winners.length <= 4) { return winners.join("·") + "번"; }
    return winners.slice(0, 4).join("·") + "번 외 " + (winners.length - 4);
  }

  /* Finalized ticker messages (copy.md section 2 — all <=24 chars, noun/number endings) */
  GB.MSG = {
    "cover.last": function (d) {
      var ord = d.ord || GB.hall.ordinal((d.wins || 1) + 1);
      return "지난 우승 " + d.n + "번, " + ord + " 우승 도전";
    },
    "cover.joint": function (d) {
      return "지난 우승 " + (d.W || fmtTickerW(d.winners));
    },
    "cover.first": "첫 대회 시작, 아직 기록 없음",
    "cover.resume": "진행 중, {label} · 남은 사람 {N}",
    "cover.browse": function (d) {
      var r = d.r !== undefined ? d.r : d.round;
      var sv = d.s !== undefined ? d.s : d.survived;
      var end = d.bell ? "골든벨" : "생존";
      var w = d.winners || [];
      if (w.length === 0) { return "제" + r + "회 우승 없음, " + sv + "문제"; }
      if (w.length === 1) { return "제" + r + "회 " + w[0] + "번, " + sv + "문제 " + end; }
      if (w.length === 2) { return "제" + r + "회 " + w[0] + "·" + w[1] + "번, " + sv + "문제 " + end; }
      return "제" + r + "회 " + w[0] + "번 외 " + (w.length - 1) + ", " + sv + "문제";
    },
    "roll.all": "{P} 전원 입장",
    "roll.some": "참가 {P}, 결석 {A}",
    "roll.absent": "{n}번 결석, 참가 {P}",
    "roll.back": "{n}번 출석, 참가 {P}",
    "roll.new": "새 판 시작, {P} 전원 입장",
    "q.enter": "문제 {k}, 남은 사람 {N}",
    "q.start": "10초 시작",
    "q.timeup": "시간 종료",
    "q.reveal": "정답 공개",
    "q.out": "{n}번 탈락, 남은 사람 {N}",
    "q.fix": "{n}번 정정, 남은 사람 {N}",
    "half.enter": "전반 종료, 남은 사람 {N}",
    "rev.enter": "패자 부활전, 도전하는 사람 {O}",
    "rev.none": "탈락 없음, 부활전 생략",
    "rev.ok": "전원 복귀, 다시 {P}!",
    "rev.fail": "부활 없음, 남은 사람 {N}",
    "rev.undo": "부활 취소, 남은 사람 {N}",
    "rev.done": "부활전 완료, 남은 사람 {N}",
    "gold.enter": "골든벨 문제, 남은 사람 {N}",
    "hall.bell": function (d) {
      var n = d.n !== undefined ? d.n : (d.winners && d.winners[0]);
      var sv = d.s !== undefined ? d.s : d.survived;
      return "골든벨! " + n + "번, " + sv + "문제 생존";
    },
    "hall.joint": function (d) {
      return "공동 우승 " + (d.W || fmtTickerW(d.winners));
    },
    "hall.last": function (d) {
      var w = d.winners || (d.n !== undefined ? [d.n] : []);
      if (w.length === 1) { return "현재 생존 " + w[0] + "번, 골든벨 전"; }
      return "현재 생존 " + (d.W || fmtTickerW(w));
    },
    "hall.nobody": function (d) {
      var w = d.winners || [];
      if (!w.length && !d.W) { return "전원 탈락, 최종 생존 없음"; }
      return "전원 탈락, " + (d.W || fmtTickerW(w));
    },
    "hall.before": "대회 시작 전, 지난 기록 확인",
    "hall.saved": function (d) {
      var w = d.winners || (d.n !== undefined ? [d.n] : []);
      if (w.length === 0) { return "명예의 전당 등재 완료"; }
      if (w.length === 1) {
        var t = Number(d.t) || 1;
        return t <= 1
          ? ("명예의 전당 등재, " + w[0] + "번 첫 우승")
          : ("명예의 전당 등재, " + w[0] + "번 " + t + "회 우승");
      }
      return "전당 등재, " + (d.W || fmtTickerW(w));
    },
    "hall.removed": "오늘 기록 삭제, 전적 복원",
    "hall.cleared": "저장 기록 삭제, 예시만 유지"
  };

  /* ---------- Time (strictly per brief 3-2 차) ---------- */
  GB.now = function () { return Date.now(); };
  GB.today = function () {
    var d = new Date();
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return y + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  };

  /* ---------- Storage (localStorage with JSON memory fallback) ---------- */
  var memStore = {};
  var storageOk = false;
  try {
    var probeKey = "d056-goldenbell:__probe";
    window.localStorage.setItem(probeKey, "1");
    if (window.localStorage.getItem(probeKey) === "1") {
      window.localStorage.removeItem(probeKey);
      storageOk = true;
    }
  } catch (e) {
    storageOk = false;
  }

  GB.mode = storageOk ? "local" : "memory";

  GB.store = {
    get: function (k) {
      if (GB.mode === "local") {
        try { return window.localStorage.getItem(k); }
        catch (e) { GB.mode = "memory"; }
      }
      return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null;
    },
    set: function (k, text) {
      var str = String(text);
      if (GB.mode === "local") {
        try { window.localStorage.setItem(k, str); return; }
        catch (e) { GB.mode = "memory"; }
      }
      memStore[k] = str;
    },
    del: function (k) {
      if (GB.mode === "local") {
        try { window.localStorage.removeItem(k); return; }
        catch (e) { GB.mode = "memory"; }
      }
      delete memStore[k];
    }
  };

  /* ---------- Game State ---------- */
  var lastT = 0;

  function nextStamp(prev) {
    var n = GB.now();
    return n > (prev || 0) ? n : (prev || 0) + 1;
  }

  function freshGame() {
    var seats = [], i, t = nextStamp(lastT);
    for (i = 0; i < 24; i++) { seats.push("on"); }
    return {
      v: 1,
      game: "g-" + t.toString(36),
      day: GB.today(),
      seats: seats,
      q: {},
      revival: null,
      t: t
    };
  }

  function isValidGame(o) {
    var i;
    if (!o || typeof o !== "object") { return false; }
    if (o.v !== 1) { return false; }
    if (!Array.isArray(o.seats) || o.seats.length !== 24) { return false; }
    if (o.day !== GB.today()) { return false; }
    if (!o.q || typeof o.q !== "object") { return false; }
    for (i = 0; i < 24; i++) {
      if (!VALID_SEAT[o.seats[i]]) { return false; }
    }
    return true;
  }

  GB.load = function () {
    var raw = GB.store.get(GB.KEY), parsed = null;
    if (raw) {
      try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    }
    if (isValidGame(parsed)) { return parsed; }
    var s = freshGame();
    GB.store.set(GB.KEY, JSON.stringify(s));
    return s;
  };

  GB.update = function (fn) {
    var s = GB.load();
    if (fn) { fn(s); }
    s.t = nextStamp(s.t);
    GB.store.set(GB.KEY, JSON.stringify(s));
    GB.paint(s);
    return s;
  };

  GB.poke = function (fn) {
    var s = GB.load();
    if (fn) { fn(s); }
    s.t = nextStamp(s.t);
    GB.store.set(GB.KEY, JSON.stringify(s));
    return s;
  };

  GB.newGame = function () {
    var s = freshGame();
    GB.store.set(GB.KEY, JSON.stringify(s));
    GB.paint(s);
    return s;
  };

  /* ---------- Counts & Korean Numbers ---------- */
  GB.alive = function (s) {
    var n = 0, i;
    s = s || GB.load();
    for (i = 0; i < s.seats.length; i++) { if (s.seats[i] === "on") { n++; } }
    return n;
  };

  GB.players = function (s) {
    var n = 0, i;
    s = s || GB.load();
    for (i = 0; i < s.seats.length; i++) { if (s.seats[i] !== "ab") { n++; } }
    return n;
  };

  GB.outs = function (s) {
    var n = 0, i;
    s = s || GB.load();
    for (i = 0; i < s.seats.length; i++) {
      if (s.seats[i] !== "on" && s.seats[i] !== "ab") { n++; }
    }
    return n;
  };

  GB.num = function (n) {
    var k = Number(n);
    if (k >= 0 && k < NUM_WORDS.length) { return NUM_WORDS[k]; }
    return String(n);
  };

  /* ---------- Ticker (GB.say / GB.last) ---------- */
  GB.last = "";
  var NATIVE_KEYS = { N: 1, P: 1, O: 1, A: 1 };

  function formatMsg(tpl, vals) {
    if (typeof tpl === "function") { return String(tpl(vals || {})); }
    if (typeof tpl !== "string") { return ""; }
    var d = vals || {};
    return tpl.replace(/\{([a-zA-Z0-9_]+)\}/g, function (_, k) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) { return ""; }
      var v = d[k];
      if (NATIVE_KEYS[k] && typeof v === "number") { return GB.num(v); }
      return String(v);
    });
  }

  function restartClass(el, cls) {
    if (!el) { return; }
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  GB.say = function (kind, vals, opts) {
    var tpl = Object.prototype.hasOwnProperty.call(GB.MSG, kind) ? GB.MSG[kind] : kind;
    var text = formatMsg(tpl, vals);
    var prev = GB.last;
    GB.last = text;

    var el = document.getElementById("ticker");
    if (!el) { return text; }
    el.setAttribute("data-value", text);

    var still = (window.PH && PH.still && PH.still()) || (opts && opts.instant);
    var wrap = el.parentNode;
    var oldEl = wrap ? wrap.querySelector(".gb-ticker-old") : null;

    if (!still && prev && prev !== text && oldEl) {
      oldEl.textContent = prev;
      restartClass(oldEl, "is-leave");
    } else if (oldEl) {
      oldEl.classList.remove("is-leave");
      oldEl.textContent = "";
    }

    el.textContent = text;
    if (!still && text) {
      restartClass(el, "is-enter");
    } else {
      el.classList.remove("is-enter");
    }
    return text;
  };

  /* ---------- Count & Seat Helpers ---------- */
  GB.count = function () {
    var el = document.getElementById("count");
    return el ? (el.getAttribute("data-value") || "") : "";
  };

  GB.seat = function (n) {
    return document.querySelector('[data-seat="' + Number(n) + '"]') || null;
  };

  function rollCount(dir) {
    var el = document.getElementById("count");
    if (!el || (window.PH && PH.still && PH.still())) { return; }
    el.classList.remove("is-roll-down", "is-roll-up");
    void el.offsetWidth;
    el.classList.add(dir < 0 ? "is-roll-down" : "is-roll-up");
  }

  function flashSeat(n, cls) {
    if (window.PH && PH.still && PH.still()) { return; }
    var el = GB.seat(n);
    if (!el) { return; }
    el.classList.remove("is-flash-out", "is-revive-in");
    void el.offsetWidth;
    el.classList.add(cls);
  }

  /* ---------- Board Engine (play / roll / view / tiles) ---------- */
  var activeBoard = null;

  function makeSeatNode(num, clickable, extraCls) {
    var tag = clickable ? "button" : "div";
    var el = document.createElement(tag);
    if (clickable) { el.type = "button"; }
    el.className = "seat" + (extraCls ? " " + extraCls : "");
    el.setAttribute("data-seat", String(num));

    var off = document.createElement("span");
    off.className = "seat-off";
    off.textContent = String(num);
    var on = document.createElement("span");
    on.className = "seat-on";
    on.textContent = String(num);
    var fl = document.createElement("span");
    fl.className = "seat-flash";

    el.appendChild(off);
    el.appendChild(on);
    el.appendChild(fl);
    return el;
  }

  function applySeatState(el, seatVal, qKey, isPick) {
    el.classList.toggle("is-on", seatVal === "on");
    el.classList.toggle("is-ab", seatVal === "ab");
    el.classList.toggle("is-out", seatVal !== "on" && seatVal !== "ab");
    var isNew = isPick || (qKey && seatVal === qKey);
    el.classList.toggle("is-new", !!isNew);
  }

  GB.board = function (el, mode, opts) {
    if (!el) { return null; }
    opts = opts || {};
    mode = mode || "play";
    var qKey = opts.key || null;
    var clickable = (mode === "play" || mode === "roll" || mode === "tiles");
    var cells = [];
    var pickedNums = {};

    el.classList.add("ph-noedit");
    if (mode === "roll") { el.classList.add("board-roll"); }
    if (mode === "view") { el.classList.add("board-view"); }

    function handleClick(n) {
      var curState = GB.load();
      var cur = curState.seats[n - 1];
      var action = "";

      if (mode === "play" || mode === "tiles") {
        if (cur === "ab") { return; }
        var sAfter = GB.update(function (s) {
          var v = s.seats[n - 1];
          if (v === "on") {
            s.seats[n - 1] = qKey;
            if (!s.q[qKey]) { s.q[qKey] = { played: true, open: false, out: [] }; }
            s.q[qKey].played = true;
            if (!Array.isArray(s.q[qKey].out)) { s.q[qKey].out = []; }
            if (s.q[qKey].out.indexOf(n) < 0) { s.q[qKey].out.push(n); }
            action = "out";
          } else if (v !== "ab") {
            s.seats[n - 1] = "on";
            if (s.q[v] && Array.isArray(s.q[v].out)) {
              var idx = s.q[v].out.indexOf(n);
              if (idx >= 0) { s.q[v].out.splice(idx, 1); }
            }
            if (!s.q[qKey]) { s.q[qKey] = { played: true, open: false, out: [] }; }
            s.q[qKey].played = true;
            action = "fix";
          }
        });
        if (action === "out") {
          GB.say("q.out", { n: n, N: GB.alive(sAfter) });
          flashSeat(n, "is-flash-out");
          rollCount(-1);
        } else if (action === "fix") {
          GB.say("q.fix", { n: n, N: GB.alive(sAfter) });
          rollCount(1);
        }
        if (opts.onClick) { opts.onClick(n, action, sAfter); }
      } else if (mode === "roll") {
        if (cur !== "on" && cur !== "ab") { return; }
        var sRoll = GB.update(function (s) {
          if (s.seats[n - 1] === "on") { s.seats[n - 1] = "ab"; action = "absent"; }
          else if (s.seats[n - 1] === "ab") { s.seats[n - 1] = "on"; action = "back"; }
        });
        if (action === "absent") {
          GB.say("roll.absent", { n: n, P: GB.players(sRoll) });
          rollCount(-1);
        } else if (action === "back") {
          GB.say("roll.back", { n: n, P: GB.players(sRoll) });
          rollCount(1);
        }
        if (opts.onClick) { opts.onClick(n, action, sRoll); }
      }
    }

    if (mode !== "tiles") {
      el.textContent = "";
      var i, node;
      for (i = 1; i <= 24; i++) {
        node = makeSeatNode(i, clickable, "");
        el.appendChild(node);
        cells.push(node);
      }
    }

    if (clickable && !el._gbBound) {
      el._gbBound = true;
      el.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("[data-seat]") : null;
        if (!btn || !el.contains(btn)) { return; }
        handleClick(Number(btn.getAttribute("data-seat")));
      });
    }

    function paintTiles(s) {
      var list = [], i, v;
      for (i = 0; i < 24; i++) {
        v = s.seats[i];
        if (v === "on" || v === "g") { list.push({ num: i + 1, val: v }); }
      }
      var sz = list.length <= 4 ? "xl" : (list.length <= 9 ? "l" : "m");
      el.setAttribute("data-size", sz);

      if (list.length === 0) {
        el.textContent = "";
        var empty = document.createElement("div");
        empty.className = "tiles-empty";
        var t1 = document.createElement("div");
        t1.className = "tiles-empty-title";
        t1.textContent = "켜진 번호가 없습니다";
        empty.appendChild(t1);
        var res = GB.hall.result(s);
        if (res.winners.length > 0) {
          var t2 = document.createElement("div");
          t2.className = "tiles-empty-sub";
          t2.textContent = "마지막까지 남은 번호 " + GB.hall.fmtWinners(res.winners);
          empty.appendChild(t2);
        }
        el.appendChild(empty);
        return;
      }

      /* Reuse existing tiles when the visible seat list is identical (keeps CSS transitions smooth) */
      var existing = el.querySelectorAll(".tile");
      var same = existing.length === list.length;
      if (same) {
        for (i = 0; i < list.length; i++) {
          if (Number(existing[i].getAttribute("data-seat")) !== list[i].num) { same = false; break; }
        }
      }
      if (!same) {
        el.textContent = "";
        for (i = 0; i < list.length; i++) {
          el.appendChild(makeSeatNode(list[i].num, true, "tile"));
        }
        existing = el.querySelectorAll(".tile");
      }
      for (i = 0; i < list.length; i++) {
        applySeatState(existing[i], list[i].val, "g", false);
      }
    }

    var api = {
      el: el,
      mode: mode,
      paint: function (s) {
        if (mode === "tiles") { paintTiles(s); return; }
        var i;
        for (i = 0; i < 24; i++) {
          applySeatState(cells[i], s.seats[i], qKey, !!pickedNums[i + 1]);
        }
      },
      highlight: function (nums) {
        pickedNums = {};
        if (Array.isArray(nums)) {
          for (var i = 0; i < nums.length; i++) { pickedNums[nums[i]] = true; }
        }
        api.paint(GB.load());
      },
      animateRevive: function (nums) {
        if (window.PH && PH.still && PH.still()) { return; }
        var i, n, row, seatEl;
        for (i = 0; i < nums.length; i++) {
          n = nums[i];
          row = Math.floor((n - 1) / 6);
          seatEl = cells[n - 1];
          if (seatEl) {
            seatEl.style.setProperty("--gb-d", (140 + row * 85) + "ms");
            restartClass(seatEl, "is-revive-in");
          }
        }
      },
      clearMotion: function () {
        for (var i = 0; i < cells.length; i++) {
          cells[i].classList.remove("is-flash-out", "is-revive-in");
          cells[i].style.removeProperty("--gb-d");
        }
      }
    };

    activeBoard = api;
    return api;
  };

  /* ---------- Memory-Mode Notice & Page Lifecycle ---------- */
  var pageCfg = null;
  var booted = false;

  function syncMemNote() {
    var host = (window.pptHtml && window.pptHtml.host) || "";
    var show = (GB.mode === "memory") && (host === "powerpoint" || host === "web" || host === "native");
    var note = document.getElementById("gb-mem-note");
    if (show && !note) {
      var parent = document.querySelector(".gb-main") || document.body;
      note = document.createElement("div");
      note.id = "gb-mem-note";
      note.className = "gb-mem-note ph-noedit";
      note.textContent = "이 화면에서는 자리 상태가 다음 장으로 이어지지 않습니다";
      parent.appendChild(note);
    }
    if (note) { note.hidden = !show; }
  }

  GB.page = function (cfg) {
    pageCfg = cfg || {};
    return GB;
  };

  GB.paint = function (s) {
    s = s || GB.load();
    lastT = s.t;

    var countEl = document.getElementById("count");
    if (countEl) {
      var val = (pageCfg && pageCfg.countMode === "players") ? GB.players(s) : GB.alive(s);
      countEl.setAttribute("data-value", String(val));
      countEl.textContent = String(val);
    }
    var playersEl = document.getElementById("players");
    if (playersEl) {
      playersEl.textContent = String(GB.players(s));
    }

    if (activeBoard) { activeBoard.paint(s); }
    if (pageCfg && pageCfg.onPaint) { pageCfg.onPaint(s); }
    syncMemNote();
    return s;
  };

  GB.show = function () {
    var s = GB.load();
    lastT = s.t;
    if (activeBoard && activeBoard.clearMotion) { activeBoard.clearMotion(); }
    GB.paint(s);
    if (pageCfg && pageCfg.onShow) { pageCfg.onShow(s); }
    if (window.PH && PH.wait) {
      PH.wait(300, function () {
        var s2 = GB.load();
        if (s2.t !== lastT) {
          lastT = s2.t;
          GB.paint(s2);
        }
      });
    }
    return s;
  };

  GB.boot = function () {
    if (!booted) {
      booted = true;
      if (pageCfg && pageCfg.onInit) { pageCfg.onInit(); }
      if (window.PH && PH.onShow) {
        PH.onShow(function () { GB.show(); });
      }
      if (window.PH && PH.onHide) {
        PH.onHide(function () {
          if (pageCfg && pageCfg.onHide) { pageCfg.onHide(); }
        });
      }
    }
    var s = GB.load();
    lastT = s.t;
    GB.paint(s);
    return s;
  };

  /* ---------- Question Engine (GB.question) ---------- */
  function parseClockSec(txt) {
    var m = String(txt || "").trim().match(/^(\d+):(\d{2})$/);
    return m ? (Number(m[1]) * 60 + Number(m[2])) : 10;
  }

  function readOxAnswer(ansEl) {
    if (!ansEl) { return ""; }
    var main = ansEl.querySelector(".gb-ans-main") || ansEl;
    var txt = String(main.textContent || "").toUpperCase();
    var hasO = txt.indexOf("O") >= 0 || txt.indexOf("○") >= 0;
    var hasX = txt.indexOf("X") >= 0 || txt.indexOf("×") >= 0;
    if (hasO && !hasX) { return "O"; }
    if (hasX && !hasO) { return "X"; }
    var m = txt.match(/[OX○×]/);
    if (!m) { return ""; }
    return (m[0] === "O" || m[0] === "○") ? "O" : "X";
  }

  function wireClock(clockEl, pipsEl, qKey) {
    if (!clockEl || clockEl._gbClockBound) { return null; }
    clockEl._gbClockBound = true;

    var pips = [], i;
    if (pipsEl) {
      pipsEl.classList.add("ph-noedit");
      if (!pipsEl.children.length) {
        for (i = 0; i < 10; i++) {
          var p = document.createElement("i");
          p.className = "gb-pip is-lit";
          pipsEl.appendChild(p);
        }
      }
      for (i = 0; i < pipsEl.children.length; i++) { pips.push(pipsEl.children[i]); }
    }

    var running = false;
    var prevSec = 10;

    function syncVisual(sec) {
      var warn = sec > 0 && sec <= 3;
      clockEl.classList.toggle("is-warn", warn);
      if (pipsEl) {
        pipsEl.classList.toggle("is-warn", warn);
        for (var j = 0; j < pips.length; j++) {
          pips[j].classList.toggle("is-lit", j < sec);
        }
      }
    }

    clockEl.addEventListener("click", function () {
      var curSec = parseClockSec(clockEl.textContent);
      if (running) {
        running = false;
      } else if (curSec <= 0) {
        running = false;
      } else {
        running = true;
        var st = GB.load();
        if (!st.q[qKey] || !st.q[qKey].played) {
          GB.update(function (s) {
            if (!s.q[qKey]) { s.q[qKey] = { played: true, open: false, out: [] }; }
            s.q[qKey].played = true;
          });
        }
        if (curSec === 10) { GB.say("q.start"); }
      }
    });

    if (window.PH && PH.timer) { PH.timer(clockEl, 10); }

    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        var sec = parseClockSec(clockEl.textContent);
        syncVisual(sec);
        if (sec === 0 && prevSec > 0) {
          running = false;
          GB.say("q.timeup");
        }
        prevSec = sec;
      });
      mo.observe(clockEl, { childList: true, characterData: true, subtree: true });
    }

    syncVisual(10);
    return {
      resetState: function () {
        running = false;
        prevSec = 10;
        syncVisual(10);
      }
    };
  }

  GB.question = function (cfg) {
    cfg = cfg || {};
    var key = cfg.key || "q1";
    var kind = cfg.kind || "short";
    var boardMode = cfg.board || "play";
    var qNum = cfg.num || (/^q(\d+)$/.test(key) ? Number(key.slice(1)) : 0);

    var clockEl = document.getElementById("clock");
    var pipsEl = document.getElementById("pips");
    var revealBtn = document.getElementById("reveal");
    var ansEl = document.getElementById("answer");
    var jumpBtn = document.getElementById("jump-revival");
    var boardEl = document.querySelector(boardMode === "tiles" ? ".tiles" : ".board");
    var clockApi = null;

    GB.page({
      key: key,
      countMode: "alive",
      onInit: function () {
        clockApi = wireClock(clockEl, pipsEl, key);
        if (boardEl) { GB.board(boardEl, boardMode, { key: key }); }

        if (revealBtn && !revealBtn._gbBound) {
          revealBtn._gbBound = true;
          revealBtn.addEventListener("click", function () {
            var nowOpen = false;
            GB.update(function (s) {
              if (!s.q[key]) { s.q[key] = { played: true, open: false, out: [] }; }
              s.q[key].played = true;
              s.q[key].open = !s.q[key].open;
              nowOpen = s.q[key].open;
            });
            if (nowOpen) { GB.say("q.reveal"); }
          });
        }

        if (jumpBtn && !jumpBtn._gbBound) {
          jumpBtn._gbBound = true;
          jumpBtn.addEventListener("click", function () {
            if (window.pptHtml && window.pptHtml.gotoSlide) {
              window.pptHtml.gotoSlide(GB.SLIDE.r);
            }
          });
        }
      },
      onPaint: function (s) {
        var qObj = s.q && s.q[key];
        var isOpen = !!(qObj && qObj.open);

        if (ansEl) { ansEl.classList.toggle("is-open", isOpen); }
        if (revealBtn) {
          revealBtn.textContent = isOpen ? "정답 가리기" : "정답 공개";
          revealBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        }

        if (kind === "ox") {
          var oxItems = document.querySelectorAll(".ox .ox-item");
          var right = isOpen ? readOxAnswer(ansEl) : "";
          for (var i = 0; i < oxItems.length; i++) {
            var sym = String(oxItems[i].textContent || "").trim().toUpperCase();
            oxItems[i].classList.toggle("is-right", !!right && sym === right);
            oxItems[i].classList.toggle("is-dim", !!right && sym !== right);
          }
        }

        if (jumpBtn) {
          jumpBtn.hidden = !(GB.alive(s) < 5 && s.revival === null);
        }

        if (cfg.onPaint) { cfg.onPaint(s); }
      },
      onShow: function (s) {
        if (clockApi) { clockApi.resetState(); }
        if (!cfg.customShow) {
          if (key === "g") { GB.say("gold.enter", { N: GB.alive(s) }); }
          else if (qNum > 0) { GB.say("q.enter", { k: qNum, N: GB.alive(s) }); }
        }
        if (cfg.onShow) { cfg.onShow(s); }
      },
      onHide: function () {
        if (clockApi) { clockApi.resetState(); }
        if (cfg.onHide) { cfg.onHide(); }
      }
    });

    GB.boot();
    return GB;
  };

  /* ---------- Revival (Slide 9) ---------- */
  GB.revive = function (ok) {
    var before = GB.load();
    if (before.revival !== null || GB.outs(before) === 0) {
      return { changed: false, ok: !!ok, revived: [] };
    }
    var prevAlive = GB.alive(before);
    var revived = [];

    var after = GB.update(function (s) {
      if (s.revival !== null || GB.outs(s) === 0) { return; }
      var back = {}, i;
      if (ok) {
        for (i = 0; i < 24; i++) {
          if (s.seats[i] !== "on" && s.seats[i] !== "ab") {
            back[String(i + 1)] = s.seats[i];
            s.seats[i] = "on";
            revived.push(i + 1);
          }
        }
        s.revival = { ok: true, back: back, t: GB.now() };
      } else {
        s.revival = { ok: false, back: {}, t: GB.now() };
      }
    });

    var newAlive = GB.alive(after);
    if (ok) {
      GB.say("rev.ok", { P: GB.players(after) });
      if (window.PH && (!PH.still || !PH.still())) {
        if (activeBoard && activeBoard.animateRevive) { activeBoard.animateRevive(revived); }
        var countEl = document.getElementById("count");
        if (countEl && PH.wait && PH.animate) {
          countEl.textContent = String(prevAlive);
          PH.wait(140, function () {
            PH.animate(580, function (t) {
              countEl.textContent = String(Math.round(prevAlive + (newAlive - prevAlive) * t));
            }, function () {
              countEl.textContent = String(newAlive);
            });
          });
        }
        var flashEl = document.querySelector(".gb-ticker-flash");
        if (flashEl) { restartClass(flashEl, "is-go"); }
      }
    } else {
      GB.say("rev.fail", { N: newAlive, O: GB.outs(after) });
    }

    return { changed: true, ok: !!ok, revived: revived, prevAlive: prevAlive, newAlive: newAlive };
  };

  GB.unrevive = function () {
    var before = GB.load();
    if (!before.revival) { return false; }
    var after = GB.update(function (s) {
      if (!s.revival) { return; }
      if (s.revival.ok && s.revival.back) {
        var k, idx;
        for (k in s.revival.back) {
          if (Object.prototype.hasOwnProperty.call(s.revival.back, k)) {
            idx = Number(k) - 1;
            if (idx >= 0 && idx < 24 && s.seats[idx] === "on") {
              s.seats[idx] = s.revival.back[k];
            }
          }
        }
      }
      s.revival = null;
    });
    if (activeBoard && activeBoard.clearMotion) { activeBoard.clearMotion(); }
    GB.say("rev.undo", { N: GB.alive(after), O: GB.outs(after) });
    return true;
  };

  /* ---------- Hall of Fame (Slides 1 & 14) ---------- */
  function readKeptHall() {
    var v = (window.PH && PH.kept) ? PH.kept("hall", null) : null;
    if (v && v.v === 1 && Array.isArray(v.list)) {
      return { v: 1, at: Number(v.at) || 0, list: v.list.slice() };
    }
    return { v: 1, at: 0, list: [] };
  }

  GB.hall = {
    kept: readKeptHall,

    syncFromPost: function () {
      var raw = GB.store.get(GB.POST), post = null;
      if (!raw) { return false; }
      try { post = JSON.parse(raw); } catch (e) { post = null; }
      GB.store.del(GB.POST);
      if (!post || post.v !== 1 || !Array.isArray(post.list)) { return false; }
      var cur = readKeptHall();
      if ((Number(post.at) || 0) > cur.at) {
        if (window.PH && PH.keep) {
          PH.keep("hall", { v: 1, at: Number(post.at) || GB.now(), list: post.list });
        }
        return true;
      }
      return false;
    },

    list: function () {
      var kept = readKeptHall();
      var all = [], i;
      for (i = 0; i < GB.SEED_HALL.length; i++) {
        all.push({
          id: GB.SEED_HALL[i].id, day: GB.SEED_HALL[i].day,
          winners: GB.SEED_HALL[i].winners.slice(),
          survived: GB.SEED_HALL[i].survived, bell: !!GB.SEED_HALL[i].bell,
          players: GB.SEED_HALL[i].players, at: GB.SEED_HALL[i].at, seed: true
        });
      }
      for (i = 0; i < kept.list.length; i++) {
        var it = kept.list[i];
        all.push({
          id: it.id, day: it.day,
          winners: Array.isArray(it.winners) ? it.winners.slice() : [],
          survived: Number(it.survived) || 0, bell: !!it.bell,
          players: Number(it.players) || 24, at: Number(it.at) || 0, seed: false
        });
      }
      all.sort(function (a, b) {
        var dc = String(a.day || "").localeCompare(String(b.day || ""));
        if (dc !== 0) { return dc; }
        if (a.seed !== b.seed) { return a.seed ? -1 : 1; }
        return (a.at || 0) - (b.at || 0);
      });
      for (i = 0; i < all.length; i++) { all[i].round = i + 1; }
      return all;
    },

    result: function (s) {
      s = s || GB.load();
      var played = [], aliveNums = [], i, k;
      for (i = 0; i < Q_KEYS.length; i++) {
        k = Q_KEYS[i];
        if (s.q && s.q[k] && s.q[k].played) { played.push(k); }
      }
      for (i = 0; i < 24; i++) {
        if (s.seats[i] === "on") { aliveNums.push(i + 1); }
      }
      var players = GB.players(s);
      var outs = GB.outs(s);

      if (played.length === 0 && outs === 0) {
        return { state: "before", winners: [], survived: 0, bell: false, players: players };
      }
      if (aliveNums.length >= 1) {
        var didG = !!(s.q && s.q.g && s.q.g.played);
        return {
          state: didG ? "bell" : "open",
          winners: aliveNums,
          survived: played.length,
          bell: didG,
          players: players
        };
      }
      var maxIdx = -1, pos;
      for (i = 0; i < 24; i++) {
        pos = Q_KEYS.indexOf(s.seats[i]);
        if (pos > maxIdx) { maxIdx = pos; }
      }
      if (maxIdx < 0) {
        return { state: "nobody", winners: [], survived: 0, bell: false, players: players };
      }
      var lastKey = Q_KEYS[maxIdx], winners = [], surv = 0;
      for (i = 0; i < 24; i++) {
        if (s.seats[i] === lastKey) { winners.push(i + 1); }
      }
      for (i = 0; i < maxIdx; i++) {
        if (s.q && s.q[Q_KEYS[i]] && s.q[Q_KEYS[i]].played) { surv++; }
      }
      return { state: "nobody", winners: winners, survived: surv, bell: false, players: players };
    },

    line: function (s) {
      var r = GB.hall.result(s);
      return r.state + "/" + r.winners.join(",") + "/" + r.survived + "/" + r.bell;
    },

    save: function (s) {
      s = s || GB.load();
      var r = GB.hall.result(s);
      if (r.state === "before") { return null; }
      var cur = readKeptHall();
      var now = nextStamp(cur.at);
      var entry = {
        id: s.game,
        day: s.day || GB.today(),
        winners: r.winners.slice(),
        survived: r.survived,
        bell: r.bell,
        players: r.players,
        at: now
      };
      var list = cur.list.slice(), found = false, i;
      for (i = 0; i < list.length; i++) {
        if (list[i].id === entry.id) { list[i] = entry; found = true; break; }
      }
      if (!found) { list.push(entry); }
      var next = { v: 1, at: now, list: list };
      if (window.PH && PH.keep) { PH.keep("hall", next); }
      GB.store.set(GB.POST, JSON.stringify(next));
      return entry;
    },

    remove: function (gameId) {
      var cur = readKeptHall();
      var list = cur.list.filter(function (x) { return x.id !== gameId; });
      if (list.length === cur.list.length) { return false; }
      var now = nextStamp(cur.at);
      var next = { v: 1, at: now, list: list };
      if (window.PH && PH.keep) { PH.keep("hall", next); }
      GB.store.set(GB.POST, JSON.stringify(next));
      return true;
    },

    clear: function () {
      var cur = readKeptHall();
      var now = nextStamp(cur.at);
      var next = { v: 1, at: now, list: [] };
      if (window.PH && PH.keep) { PH.keep("hall", next); }
      GB.store.set(GB.POST, JSON.stringify(next));
      return next;
    },

    reset: function () {
      if (window.PH && PH.keep) { PH.keep("hall", null); }
      GB.store.del(GB.POST);
    },

    fmtWinners: function (winners) {
      if (!winners || !winners.length) { return "—"; }
      var shown = winners.slice(0, 4).map(function (n) { return n + "번"; }).join(" · ");
      return winners.length > 4 ? shown + " 외 " + (winners.length - 4) : shown;
    },

    fmtTickerW: fmtTickerW,

    fmtDay: function (day) {
      var m = String(day || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m ? (m[1] + ". " + Number(m[2]) + ". " + Number(m[3]) + ".") : String(day || "");
    },

    winCount: function (num, list) {
      var arr = list || GB.hall.list(), c = 0, i;
      for (i = 0; i < arr.length; i++) {
        if (arr[i].winners && arr[i].winners.indexOf(num) >= 0) { c++; }
      }
      return c;
    },

    ordinal: function (n) {
      var words = ["", "첫", "두 번째", "세 번째", "네 번째", "다섯 번째", "여섯 번째", "일곱 번째", "여덟 번째", "아홉 번째", "열 번째"];
      return (n >= 1 && n < words.length) ? words[n] : (n + "번째");
    }
  };

  /* ---------- Extra Shared Helpers & Probe Helpers ---------- */
  GB.isInProgress = function (s) {
    s = s || GB.load();
    var i, k;
    for (i = 0; i < 24; i++) { if (s.seats[i] !== "on") { return true; } }
    for (k in s.q) {
      if (Object.prototype.hasOwnProperty.call(s.q, k) && s.q[k] && s.q[k].played) { return true; }
    }
    return false;
  };

  GB.lastPlayedQ = function (s) {
    s = s || GB.load();
    var last = "";
    for (var i = 0; i < Q_KEYS.length; i++) {
      var k = Q_KEYS[i];
      if (s.q && s.q[k] && s.q[k].played) { last = k; }
    }
    return last;
  };

  GB.resumeLabel = function (s) {
    s = s || GB.load();
    if (s.q && s.q.g && s.q.g.played) { return "골든벨"; }
    var i, k;
    for (i = 8; i >= 6; i--) {
      k = "q" + i;
      if (s.q && s.q[k] && s.q[k].played) { return "문제 " + i; }
    }
    if (s.revival !== null || (s.q && s.q.r && s.q.r.played)) { return "부활전"; }
    for (i = 5; i >= 1; i--) {
      k = "q" + i;
      if (s.q && s.q[k] && s.q[k].played) { return "문제 " + i; }
    }
    return "자리 준비";
  };

  GB.stats = function () {
    var ids = ["last-winner", "best-survived", "bell-count"], out = [], i, el;
    for (i = 0; i < ids.length; i++) {
      el = document.getElementById(ids[i]);
      out.push(el ? (el.getAttribute("data-value") || "") : "");
    }
    return out.join("/");
  };

  GB.tally = function () {
    var els = document.querySelectorAll("[data-tally]"), out = [], i;
    for (i = 0; i < els.length; i++) {
      out.push(els[i].getAttribute("data-tally") || "");
    }
    return out.join(",");
  };

  /* Numeric-only shuffle reveal (480ms <= 600ms, <= 4 digit slots, 10 steps, PH.animate) */
  GB.shuffleNum = function (el, finalText, opts) {
    if (!el) { return; }
    var text = String(finalText || "");
    el.setAttribute("data-value", text);
    if (!window.PH || !PH.animate || (PH.still && PH.still())) {
      el.textContent = text;
      return;
    }
    var chars = text.split(""), slots = [], i;
    for (i = 0; i < chars.length; i++) {
      if (chars[i] >= "0" && chars[i] <= "9" && slots.length < 4) {
        slots.push(i);
      }
    }
    if (!slots.length) { el.textContent = text; return; }
    var ms = Math.min((opts && opts.ms) || 480, 600);
    var seed = (opts && opts.seed) || 7;
    var lastStep = -1;
    PH.animate(ms, function (t) {
      if (t >= 1) { el.textContent = text; return; }
      var step = Math.floor(t * 10);
      if (step === lastStep) { return; }
      lastStep = step;
      var out = chars.slice();
      for (var j = 0; j < slots.length; j++) {
        var lockAt = 0.55 + (j / slots.length) * 0.45;
        if (t < lockAt) {
          var d = (Number(chars[slots[j]]) + seed + step * 3 + j * 7) % 10;
          out[slots[j]] = String(d);
        }
      }
      el.textContent = out.join("");
    }, function () {
      el.textContent = text;
    });
  };
}(window, document));
