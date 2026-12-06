/* Deck 054 shared data, math, game rules, and helpers (window.D54) */
(function (window, document) {
  "use strict";

  var A = [-3, -2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3];
  var PQ = [
    -6, -5.5, -5, -4.5, -4, -3.5, -3, -2.5, -2, -1.5, -1, -0.5,
    0,
    0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6
  ];
  var GROUPS = [
    { id: 1, name: "1모둠", color: "#D8362F", trace: "#E47A71" },
    { id: 2, name: "2모둠", color: "#D9690A", trace: "#E59B59" },
    { id: 3, name: "3모둠", color: "#2B8F47", trace: "#74B381" },
    { id: 4, name: "4모둠", color: "#2F6FD0", trace: "#769FDA" },
    { id: 5, name: "5모둠", color: "#8B4CC2", trace: "#B288D1" },
    { id: 6, name: "6모둠", color: "#8A5A33", trace: "#B29174" }
  ];
  var BOARDS = [
    {
      name: "1판",
      level: "쉬움",
      stars: [[1, 4], [2, -2], [3, -4], [4, -2], [5, 4]],
      ans: [[2, 3, -4]]
    },
    {
      name: "2판",
      level: "보통",
      stars: [[-6, -3], [-4, 3], [-2, 5], [0, 3], [2, -3]],
      ans: [[-0.5, -2, 5]]
    },
    {
      name: "3판",
      level: "결승",
      stars: [[-5, 2], [-3, -2], [-1, 2], [1, 6], [3, 2]],
      ans: [[1, -3, -2], [-1, 1, 6]]
    }
  ];
  var REC0 = {
    1: [2, 3, 4],
    2: [1, 4, 3],
    3: [3, 2, 5],
    4: [2, 2, 3]
  };

  var DATA = {
    A: A,
    PQ: PQ,
    GROUPS: GROUPS,
    BOARDS: BOARDS,
    REC0: REC0
  };

  function cloneRec(rec) {
    var out = {}, k;
    for (k in rec) {
      if (Object.prototype.hasOwnProperty.call(rec, k)) {
        out[k] = rec[k].slice();
      }
    }
    return out;
  }

  function f(a, p, q, x) {
    return a * (x - p) * (x - p) + q;
  }

  function num(v) {
    if (v === 0) { return "0"; }
    return (v < 0 ? "−" : "") + String(Math.abs(v));
  }

  function slot(v) {
    return v < 0 ? "(" + num(v) + ")" : num(v);
  }

  function inner(p) {
    if (p === 0) { return "x"; }
    return p > 0 ? "x − " + String(p) : "x + " + String(-p);
  }

  function eq(a, p, q) {
    var s = "y = ";
    if (a === 1) {
      s += "";
    } else if (a === -1) {
      s += "−";
    } else {
      s += num(a);
    }
    s += (p === 0) ? "x²" : "(" + inner(p) + ")²";
    if (q > 0) {
      s += " + " + String(q);
    } else if (q < 0) {
      s += " − " + String(-q);
    }
    return s;
  }

  function r1(v) {
    return Math.round(v * 10) / 10;
  }

  function X(x, cell) {
    return (x + 7) * (cell || 42);
  }

  function Y(y, cell) {
    return (7 - y) * (cell || 42);
  }

  function span(a, p, q) {
    var d = a > 0 ? (7 - q) / a : (q + 7) / (-a);
    var h = d > 0 ? Math.sqrt(d) : 0;
    var x0 = Math.max(-7, p - h);
    var x1 = Math.min(7, p + h);
    return { x0: x0, x1: x1 };
  }

  function path(a, p, q, cell) {
    var c = cell || 42;
    var sp = span(a, p, q);
    var x0 = sp.x0;
    var x1 = sp.x1;
    var xm = (x0 + x1) / 2;
    var y0 = f(a, p, q, x0);
    var y1 = f(a, p, q, x1);
    var yc = y0 + a * (x0 - p) * (x1 - x0);
    return "M" + r1(X(x0, c)) + " " + r1(Y(y0, c)) +
      " Q" + r1(X(xm, c)) + " " + r1(Y(yc, c)) +
      " " + r1(X(x1, c)) + " " + r1(Y(y1, c));
  }

  function derive(b, log) {
    var stars = BOARDS[b].stars;
    var lit = [1, 1, 1, 1, 1];
    var by = [0, 0, 0, 0, 0];
    var n = 0;
    var rows = [];
    var i, j, row, g, a, p, q, hits, near, d, left;

    for (i = 0; i < log.length; i++) {
      row = log[i];
      if (row.length === 1) {
        rows.push({ g: row[0], pass: 1 });
        continue;
      }
      g = row[0];
      a = row[1];
      p = row[2];
      q = row[3];
      n++;
      hits = 0;
      for (j = 0; j < 5; j++) {
        if (lit[j] && f(a, p, q, stars[j][0]) === stars[j][1]) {
          lit[j] = 0;
          by[j] = g;
          hits++;
        }
      }
      near = 0;
      if (hits === 0) {
        var best = Infinity;
        for (j = 0; j < 5; j++) {
          if (lit[j]) {
            d = Math.abs(f(a, p, q, stars[j][0]) - stars[j][1]);
            if (d < best) { best = d; }
          }
        }
        near = best === Infinity ? 0 : best;
      }
      rows.push({ g: g, a: a, p: p, q: q, hits: hits, near: near });
    }

    left = 0;
    for (j = 0; j < 5; j++) {
      if (lit[j]) { left++; }
    }
    return {
      lit: lit,
      by: by,
      n: n,
      left: left,
      done: left === 0 ? 1 : 0,
      rows: rows
    };
  }

  function scores(game) {
    var sc = [0, 0, 0, 0, 0, 0], b, j, d;
    for (b = 0; b < 3; b++) {
      d = derive(b, game.logs[b]);
      for (j = 0; j < 5; j++) {
        if (d.by[j] >= 1 && d.by[j] <= 6) {
          sc[d.by[j] - 1]++;
        }
      }
    }
    return sc;
  }

  function table(game) {
    var out = {}, c, b, d, src;
    for (c = 1; c <= 6; c++) {
      src = game.rec && game.rec[c];
      out[c] = src ? [
        src[0] === undefined ? null : src[0],
        src[1] === undefined ? null : src[1],
        src[2] === undefined ? null : src[2]
      ] : [null, null, null];
    }
    c = game.cls;
    for (b = 0; b < 3; b++) {
      d = derive(b, game.logs[b]);
      if (d.done) {
        if (out[c][b] === null || d.n < out[c][b]) {
          out[c][b] = d.n;
        }
      }
    }
    return out;
  }

  function misses(game) {
    var out = [], b, i, d, row;
    for (b = 0; b < 3; b++) {
      d = derive(b, game.logs[b]);
      for (i = 0; i < d.rows.length; i++) {
        row = d.rows[i];
        if (!row.pass && row.hits === 0) {
          out.push({
            b: b,
            i: i,
            g: row.g,
            a: row.a,
            p: row.p,
            q: row.q,
            near: row.near
          });
        }
      }
    }
    out.sort(function (x, y) {
      if (x.near !== y.near) { return x.near - y.near; }
      if (x.b !== y.b) { return x.b - y.b; }
      return x.i - y.i;
    });
    return out;
  }

  function isInt(v, lo, hi) {
    return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= lo && v <= hi;
  }

  function inList(list, v) {
    return typeof v === "number" && isFinite(v) && list.indexOf(v) >= 0;
  }

  function valid(game) {
    var b, i, row, k, arr, j;
    if (!game || typeof game !== "object" || Array.isArray(game)) { return false; }
    if (game.v !== 1) { return false; }
    if (!isInt(game.cls, 1, 6)) { return false; }
    if (!isInt(game.board, 0, 2)) { return false; }
    if (!Array.isArray(game.logs) || game.logs.length !== 3) { return false; }
    for (b = 0; b < 3; b++) {
      if (!Array.isArray(game.logs[b]) || game.logs[b].length > 24) { return false; }
      for (i = 0; i < game.logs[b].length; i++) {
        row = game.logs[b][i];
        if (!Array.isArray(row) || (row.length !== 1 && row.length !== 4)) { return false; }
        if (!isInt(row[0], 1, 6)) { return false; }
        if (row.length === 4) {
          if (!inList(A, row[1]) || !inList(PQ, row[2]) || !inList(PQ, row[3])) { return false; }
        }
      }
    }
    if (!game.rec || typeof game.rec !== "object" || Array.isArray(game.rec)) { return false; }
    for (k in game.rec) {
      if (!Object.prototype.hasOwnProperty.call(game.rec, k)) { continue; }
      if (!/^[1-6]$/.test(k)) { return false; }
      arr = game.rec[k];
      if (!Array.isArray(arr) || arr.length !== 3) { return false; }
      for (j = 0; j < 3; j++) {
        if (arr[j] !== null && !isInt(arr[j], 1, 24)) { return false; }
      }
    }
    if (!Array.isArray(game.val) || game.val.length !== 3) { return false; }
    if (!inList(A, game.val[0]) || !inList(PQ, game.val[1]) || !inList(PQ, game.val[2])) { return false; }
    return true;
  }

  function fresh() {
    return {
      v: 1,
      cls: 5,
      board: 0,
      logs: [[], [], []],
      rec: cloneRec(REC0),
      val: [1, 0, 0]
    };
  }

  function turn(game) {
    var total = game.logs[0].length + game.logs[1].length + game.logs[2].length;
    return (total % 6) + 1;
  }

  function check() {
    var starsOut = [], oneOut = [], minOut = [];
    var b, ia, ip, iq, j, a, p, q, stars, fullMask, hasMask, maxOne, mask, cnt, found2, m1, m2;

    for (b = 0; b < BOARDS.length; b++) {
      stars = BOARDS[b].stars;
      starsOut.push(stars.length);
      fullMask = (1 << stars.length) - 1;
      hasMask = [];
      for (j = 0; j <= fullMask; j++) { hasMask[j] = false; }
      maxOne = 0;

      for (ia = 0; ia < A.length; ia++) {
        a = A[ia];
        for (ip = 0; ip < PQ.length; ip++) {
          p = PQ[ip];
          for (iq = 0; iq < PQ.length; iq++) {
            q = PQ[iq];
            mask = 0;
            cnt = 0;
            for (j = 0; j < stars.length; j++) {
              if (f(a, p, q, stars[j][0]) === stars[j][1]) {
                mask |= (1 << j);
                cnt++;
              }
            }
            if (cnt > maxOne) { maxOne = cnt; }
            hasMask[mask] = true;
          }
        }
      }
      oneOut.push(maxOne);
      if (hasMask[fullMask]) {
        minOut.push("1");
      } else {
        found2 = false;
        for (m1 = 1; m1 <= fullMask && !found2; m1++) {
          if (!hasMask[m1]) { continue; }
          for (m2 = m1; m2 <= fullMask; m2++) {
            if (hasMask[m2] && ((m1 | m2) === fullMask)) {
              found2 = true;
              break;
            }
          }
        }
        minOut.push(found2 ? "2" : "3+");
      }
    }

    return "stars=" + starsOut.join(",") +
      ";one=" + oneOut.join(",") +
      ";min=" + minOut.join(",") +
      ";keys=" + A.length + "," + PQ.length;
  }

  function press(ids) {
    if (!ids) { return; }
    var list = String(ids).trim().split(/\s+/), i, node;
    for (i = 0; i < list.length; i++) {
      if (!list[i]) { continue; }
      node = document.getElementById(list[i]);
      if (node) { node.click(); }
    }
  }

  function el(id) {
    return document.getElementById(id);
  }

  function fits() {
    var d = document.documentElement;
    return d.scrollWidth <= 1280 && d.scrollHeight <= 720;
  }

  var NS = "d054.", mem = {};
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

  function keyId(v) {
    var neg = v < 0;
    var abs = Math.abs(v);
    var whole = Math.floor(abs);
    var half = (abs - whole) > 0.25;
    return "k" + (neg ? "m" : "") + whole + (half ? "h" : "");
  }

  function buildKeys(container) {
    var row1 = document.createElement("div");
    var row2 = document.createElement("div");
    var i, v, b;
    row1.className = "keys-row keys-int";
    row2.className = "keys-row keys-half";
    container.textContent = "";

    for (i = -6; i <= 6; i++) {
      b = document.createElement("button");
      b.type = "button";
      b.id = keyId(i);
      b.className = "key-btn";
      b.setAttribute("data-v", String(i));
      b.textContent = num(i);
      row1.appendChild(b);
    }
    for (i = 0; i < 12; i++) {
      v = -5.5 + i;
      b = document.createElement("button");
      b.type = "button";
      b.id = keyId(v);
      b.className = "key-btn";
      b.setAttribute("data-v", String(v));
      b.textContent = num(v);
      row2.appendChild(b);
    }
    container.appendChild(row1);
    container.appendChild(row2);
  }

  function buildGrid(parentGroup, cell, opts) {
    var c = cell || 42;
    var size = c * 14;
    var o = opts || {};
    var svgNS = "http://www.w3.org/2000/svg";
    var i, pos, line, txt;

    function add(tag, attrs, text) {
      var node = document.createElementNS(svgNS, tag), k;
      for (k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
      if (text !== undefined) { node.textContent = text; }
      parentGroup.appendChild(node);
      return node;
    }

    if (o.sub !== false) {
      for (i = -6.5; i <= 6.5; i += 1) {
        pos = X(i, c);
        add("line", { x1: pos, y1: 0, x2: pos, y2: size, "class": "grid-sub" });
        add("line", { x1: 0, y1: pos, x2: size, y2: pos, "class": "grid-sub" });
      }
    }
    for (i = -6; i <= 6; i++) {
      if (i === 0) { continue; }
      pos = X(i, c);
      add("line", { x1: pos, y1: 0, x2: pos, y2: size, "class": "grid-main" });
      add("line", { x1: 0, y1: pos, x2: size, y2: pos, "class": "grid-main" });
    }
    var mid = X(0, c);
    add("line", { x1: 0, y1: mid, x2: size, y2: mid, "class": "axis-line" });
    add("line", { x1: mid, y1: 0, x2: mid, y2: size, "class": "axis-line" });

    if (o.ticks !== false) {
      var ticks = [-6, -4, -2, 2, 4, 6];
      for (i = 0; i < ticks.length; i++) {
        var t = ticks[i];
        add("text", {
          x: X(t, c),
          y: mid + 20,
          "text-anchor": "middle",
          "class": "axis-tick"
        }, num(t));
        add("text", {
          x: mid - 8,
          y: Y(t, c) + 6,
          "text-anchor": "end",
          "class": "axis-tick"
        }, num(t));
      }
      add("text", { x: mid - 8, y: mid + 20, "text-anchor": "end", "class": "axis-tick" }, "O");
      add("text", { x: size - 10, y: mid - 8, "text-anchor": "end", "class": "axis-name" }, "x");
      add("text", { x: mid + 10, y: 18, "text-anchor": "start", "class": "axis-name" }, "y");
    }
  }

  var SAMPLE = {
    v: 1,
    cls: 5,
    board: 2,
    logs: [
      [[1, 1, 3, -4], [2, 2, 3, -4]],
      [[3, -1, -2, 5], [4, -0.5, -2, 4], [5, -0.5, -2, 5]],
      [[6, 1, -3, -2], [1, -0.5, 1, 6], [2, -1, 1, 6]]
    ],
    rec: cloneRec(REC0),
    val: [-1, 1, 6]
  };

  var WORST = {
    v: 1,
    cls: 6,
    board: 0,
    logs: [
      [[1, 2, 3, -4]],
      [[1, -0.5, -2, 5]],
      [[1, 1, -3, -2], [1, -1, 1, 6]]
    ],
    rec: cloneRec(REC0),
    val: [1, 0, 0]
  };

  var NEAR = {
    v: 1,
    cls: 5,
    board: 0,
    logs: [
      [[1, 1, 3, -3], [2, 2, 3, -4.5], [3, 1, 3, -6], [4, 2, 3, -4]],
      [],
      []
    ],
    rec: cloneRec(REC0),
    val: [1, 0, 0]
  };

  window.D54 = {
    DATA: DATA,
    f: f,
    num: num,
    slot: slot,
    inner: inner,
    eq: eq,
    X: X,
    Y: Y,
    span: span,
    path: path,
    derive: derive,
    scores: scores,
    table: table,
    misses: misses,
    valid: valid,
    fresh: fresh,
    turn: turn,
    check: check,
    press: press,
    el: el,
    fits: fits,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    keyId: keyId,
    buildKeys: buildKeys,
    buildGrid: buildGrid,
    SAMPLE: SAMPLE,
    WORST: WORST,
    NEAR: NEAR
  };
}(window, document));
