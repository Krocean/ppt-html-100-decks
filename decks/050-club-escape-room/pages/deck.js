/* 덱 050 공통 스크립트 — 자료, 계산, 픽셀 그림, 저장, 확인용 도우미 */
var LK = {};
(function () {
  "use strict";

  LK.DATA = {
    limitSec:480,penaltySec:20,goal:30,door:"304",keepRuns:6,
    ref:{n:0,ms:352000,hints:1},
    order1:["key","candle","book","plant"],
    scene:[
      {kind:"candle",x:40,y:60},{kind:"box",x:150,y:60},{kind:"key",x:262,y:60},{kind:"plant",x:372,y:60},{kind:"candle",x:484,y:60},{kind:"clock",x:620,y:44},
      {kind:"plant",x:60,y:212},{kind:"book",x:178,y:212},{kind:"candle",x:300,y:212},{kind:"box",x:420,y:212},
      {kind:"key",x:96,y:380},{kind:"candle",x:330,y:380},{kind:"plant",x:560,y:380}
    ],
    cells:[
      {id:"in",name:"입구",c:0,r:1},{id:"plan",name:"기획",c:0,r:0},{id:"puzzle",name:"퍼즐",c:1,r:0},
      {id:"prop",name:"소품",c:2,r:0},{id:"test",name:"시험",c:2,r:1},{id:"open",name:"공개",c:1,r:1}
    ],
    stages:[
      {id:"plan",name:"기획",weeks:2,color:"R"},{id:"puzzle",name:"퍼즐",weeks:5,color:"Y"},{id:"prop",name:"소품",weeks:4,color:"G"},
      {id:"test",name:"시험",weeks:3,color:"B"},{id:"open",name:"공개",weeks:1,color:"P"}
    ],
    colors:{R:"빨강",Y:"노랑",G:"초록",B:"파랑",P:"보라"},
    fills: {R:"#E5484D",Y:"#F7D154",G:"#3FB96B",B:"#4C8DF6",P:"#A970FF"}
  };

  var D = LK.DATA;
  LK.cap = (D.limitSec + 3599) * 1000;

  LK.C = {
    bg: "#151A2D", panel: "#232B47", panel2: "#2F3A5F",
    ink0: "#0B0E1A", ink: "#F4F1DE", ink2: "#C9CEE2", mute: "#A9B1CF",
    gold: "#F7C948", amber: "#F2994A", red: "#FF6B6B", green: "#4FD08A"
  };

  var PAL = {
    k: "#0B0E1A", y: "#F7C948", o: "#F2994A", w: "#F4F1DE",
    r: "#E5484D", g: "#3FB96B", G: "#2A7D4B", b: "#4C8DF6",
    B: "#2F5FB8", n: "#B07A45", N: "#6B4526", s: "#A0A8C8",
    S: "#5B6EA6", p: "#A970FF"
  };

  var SPRITES = {
    key: "................ ................ ...kkkk......... ..kyyyyk........ .kyykkyyk....... .kyk..kykkkkkkk. .kyk..kyyyyyyyyk .kyk..kykkykkyk. .kyykkyyk.kyk.yk ..kyyyyk..kyk.kk ...kkkk....k.... ................ ................ ................ ................ ................",
    candle: ".......k........ ......kok....... ......kyok...... .....kyyok...... .....kyook...... ......kkk....... .....kwwwk...... .....kwwwk...... .....kwwsk...... .....kwwsk...... .....kwwsk...... .....kwwsk...... ...kkkkkkkkk.... ...kSSSSSSSk.... ....kSSSSSk..... .....kkkkk......",
    book: "................ ..kkkkkkkkkkk... ..kbbbbbbbbbBk.. ..kbwwwwwwwbBk.. ..kbwkkkkkwbBk.. ..kbwwwwwwwbBk.. ..kbbbbbbbbbBk.. ..kbbbbbbbbbBk.. ..kbbbbbbbbbBk.. ..kbbbyybbbbBk.. ..kbbbyybbbbBk.. ..kbbbbbbbbbBk.. ..kBBBBBBBBBBk.. ..kwwwwwwwwwwk.. ..kkkkkkkkkkkk.. ................",
    plant: "......kk........ .....kggk..kk... ..kk.kggk.kggk.. .kggkkgGkkgGgk.. .kgGgkgGkgGgk... ..kgGgkGkGgk.... ...kgGGGGGk..... ....kkGGkk...... ...kkkkkkkkk.... ...knnnnnnnk.... ...kkkkkkkkk.... ....knnnnNk..... ....knnnnNk..... ....knnnnNk..... .....kkkkk...... ................",
    box: "................ ................ ................ ................ .kkkkkkkkkkkkkk. .knnnnnnnnnnnnk. .knNNNNNNNNNNnk. .knnnnnnnnnnnnk. .kkkkkkkkkkkkkk. .knnkNnnnnNknnk. .knnknNnnNnknnk. .knnknnNNnnknnk. .knnknNnnNnknnk. .knnkNnnnnNknnk. .kkkkkkkkkkkkkk. ................",
    clock: "................ .....kkkkkk..... ...kkwwwwwwkk... ..kwwwwkwwwwwk.. ..kwwwwkwwwwwk.. .kwwwwwkwwwwwwk. .kwwwwwkwwwwwwk. .kwwwwwkkkkwwwk. .kwwwwwwwwwwwwk. .kwwwwwwwwwwwwk. ..kwwwwwwwwwwk.. ..kwwwwwwwwwwk.. ...kkwwwwwwkk... .....kkkkkk..... ................ ................",
    lock: "................ .....kkkkkk..... ....kssssssk.... ...ksskkkkssk... ...ksk....ksk... ...ksk....ksk... ..kkkkkkkkkkkk.. ..kyyyyyyyyyyk.. ..kyyyykkyyyok.. ..kyyykkkkyyok.. ..kyyyykkyyyok.. ..kyyyykkyyyok.. ..kyyyyyyyyyok.. ..kyooooooooook. ..kkkkkkkkkkkk.. ................",
    unlock: ".kkkkkk......... kssssssk........ kskkkkssk....... ksk...ksk....... kk....ksk....... ......ksk....... ..kkkkkkkkkkkk.. ..kggggggggggk.. ..kggggkkggggk.. ..kgggkkkkgggk.. ..kggggkkggggk.. ..kggggkkggggk.. ..kggggggggggk.. ..kgGGGGGGGGGk.. ..kkkkkkkkkkkk.. ................",
    door: "..kkkkkkkkkkkk.. ..knnnnnnnnnnk.. ..knNNNNNNNNnk.. ..knNnnnnnnNnk.. ..knNnnnnnnNnk.. ..knNnnnnnnNnk.. ..knNNNNNNNNnk.. ..knnnnnnnnnnk.. ..knnnnnnnnyyk.. ..knNNNNNNNyyk.. ..knNnnnnnnNnk.. ..knNnnnnnnNnk.. ..knNnnnnnnNnk.. ..knNNNNNNNNnk.. ..knnnnnnnnnnk.. ..kkkkkkkkkkkk.."
  };

  var GLYPHS = {
    "0": "##### #...# #...# #...# #...# #...# #####",
    "1": "..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.",
    "2": "##### ....# ....# ##### #.... #.... #####",
    "3": "##### ....# ....# .#### ....# ....# #####",
    "4": "#...# #...# #...# ##### ....# ....# ....#",
    "5": "##### #.... #.... ##### ....# ....# #####",
    "6": "##### #.... #.... ##### #...# #...# #####",
    "7": "##### ....# ....# ...#. ..#.. ..#.. ..#..",
    "8": "##### #...# #...# ##### #...# #...# #####",
    "9": "##### #...# #...# ##### ....# ....# #####",
    ":": "..... ..#.. ..#.. ..... ..#.. ..#.. .....",
    "+": "..... ..#.. ..#.. ##### ..#.. ..#.. .....",
    "U": "...#... ..###.. .#####. ####### ..###.. ..###.. ..###..",
    "D": "..###.. ..###.. ..###.. ####### .#####. ..###.. ...#...",
    "L": "...#... ..##... .###### ####### .###### ..##... ...#...",
    "R": "...#... ...##.. ######. ####### ######. ...##.. ...#..."
  };

  function buildSvg(rows, u, colorFn) {
    var h = rows.length, w = rows[0].length, r, c, ch, x0, fill, rects = "";
    for (r = 0; r < h; r++) {
      c = 0;
      while (c < rows[r].length) {
        ch = rows[r].charAt(c);
        fill = colorFn(ch);
        if (!fill) { c++; continue; }
        x0 = c;
        while (c < rows[r].length && rows[r].charAt(c) === ch) { c++; }
        rects += '<rect x="' + x0 + '" y="' + r + '" width="' + (c - x0) + '" height="1" fill="' + fill + '"/>';
      }
    }
    return '<svg class="lk-px" width="' + (w * u) + '" height="' + (h * u) + '" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" aria-hidden="true" style="display:block">' + rects + "</svg>";
  }

  LK.sprite = function (name, u) {
    var raw = SPRITES[name];
    if (!raw) { return ""; }
    return buildSvg(raw.split(" "), Math.round(u), function (ch) { return ch === "." ? "" : (PAL[ch] || ""); });
  };

  LK.glyph = function (ch, u, color) {
    var raw = GLYPHS[ch];
    if (!raw) { return ""; }
    return buildSvg(raw.split(" "), Math.round(u), function (c) { return c === "#" ? color : ""; });
  };

  LK.glyphs = function (text, u, color) {
    var s = String(text), i, out = "", px = Math.round(u);
    for (i = 0; i < s.length; i++) {
      out += LK.glyph(s.charAt(i), px, color);
    }
    return '<span class="lk-glyphs" style="display:inline-flex;gap:' + px + 'px;align-items:center">' + out + "</span>";
  };

  LK.answer = function (k) {
    var i, j, cnt, out, byId, cur, nxt, dc, dr, arr;
    if (k === 0) {
      var m = Math.floor(D.limitSec / 60);
      return (m < 10 ? "0" : "") + m;
    }
    if (k === 1) {
      out = "";
      for (i = 0; i < D.order1.length; i++) {
        cnt = 0;
        for (j = 0; j < D.scene.length; j++) {
          if (D.scene[j].kind === D.order1[i]) { cnt++; }
        }
        out += String(cnt);
      }
      return out;
    }
    if (k === 2) {
      byId = {};
      for (i = 0; i < D.cells.length; i++) { byId[D.cells[i].id] = D.cells[i]; }
      cur = byId["in"];
      out = "";
      for (i = 0; i < D.stages.length; i++) {
        nxt = byId[D.stages[i].id];
        dc = nxt.c - cur.c;
        dr = nxt.r - cur.r;
        out += dr < 0 ? "U" : (dr > 0 ? "D" : (dc < 0 ? "L" : "R"));
        cur = nxt;
      }
      return out;
    }
    if (k === 3) {
      arr = D.stages.slice();
      arr.sort(function (a, b) { return b.weeks - a.weeks; });
      out = "";
      for (i = 0; i < arr.length; i++) { out += arr[i].color; }
      return out;
    }
    return "";
  };

  LK.clock = function (sec) {
    var n = Math.max(0, Math.floor(sec));
    var m = Math.floor(n / 60), s = n % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  };

  LK.ko = function (sec) {
    var n = Math.max(0, Math.floor(sec));
    var m = Math.floor(n / 60), s = n % 60;
    if (m && s) { return m + "분 " + s + "초"; }
    if (m) { return m + "분"; }
    return s + "초";
  };

  LK.left = function (ms) {
    var e = Math.floor(ms / 1000);
    if (e <= D.limitSec) { return LK.clock(D.limitSec - e); }
    return "+" + LK.clock(e - D.limitSec);
  };

  LK.tone = function (ms) {
    var e = Math.floor(ms / 1000), r = D.limitSec - e;
    if (r < 0) { return "over"; }
    if (r <= 30) { return "danger"; }
    if (r <= 120) { return "warn"; }
    return "normal";
  };

  LK.label = function (n) {
    return n === 0 ? "리허설" : (n + "회차");
  };

  LK.board = function (runs) {
    var list = [D.ref].concat(runs || []);
    list.sort(function (a, b) {
      var sa = Math.floor(a.ms / 1000), sb = Math.floor(b.ms / 1000);
      if (sa !== sb) { return sa - sb; }
      return a.n - b.n;
    });
    return list;
  };

  LK.best = function (runs) {
    return LK.board(runs)[0];
  };

  LK.verdict = function (runs) {
    var cur = runs[runs.length - 1];
    var prev = runs.slice(0, runs.length - 1);
    var top = LK.best(prev);
    var who = LK.label(top.n);
    var d = Math.floor(cur.ms / 1000) - Math.floor(top.ms / 1000);
    if (d < 0) {
      return "지금까지 가장 빠른 기록이에요. " + who + " 기록보다 " + LK.ko(-d) + " 빨랐어요.";
    }
    if (d === 0) {
      return who + " 기록과 똑같아요. 1초만 빨랐으면 새 기록이었어요.";
    }
    return "가장 빠른 " + who + " 기록에 " + LK.ko(d) + " 모자랐어요.";
  };

  LK.goalText = function (n) {
    var g = D.goal;
    if (n < g) { return "가입 신청 " + n + "명 · 목표까지 " + (g - n) + "명"; }
    if (n === g) { return "가입 신청 " + g + "명 · 목표를 채웠어요"; }
    return "가입 신청 " + n + "명 · 목표보다 " + (n - g) + "명 많아요";
  };

  LK.round = function (S) {
    var last = S.runs && S.runs.length ? S.runs[S.runs.length - 1].n : 0;
    return S.phase === "out" ? last : last + 1;
  };

  LK.pub = function (S) {
    var h = (S.hints[0] || 0) + (S.hints[1] || 0) + (S.hints[2] || 0);
    return {
      v: 1,
      phase: S.phase,
      open: S.open,
      round: LK.round(S),
      ms: S.ms,
      hints: h,
      runs: S.runs
    };
  };

  LK.valid = function (o) {
    var i, r;
    if (!o || typeof o !== "object" || o.v !== 1) { return false; }
    if (o.phase !== "ready" && o.phase !== "run" && o.phase !== "out") { return false; }
    if (typeof o.open !== "number" || !isFinite(o.open) || o.open < 0 || o.open > 3) { return false; }
    if (typeof o.ms !== "number" || !isFinite(o.ms) || o.ms < 0) { return false; }
    if (!Array.isArray(o.runs)) { return false; }
    for (i = 0; i < o.runs.length; i++) {
      r = o.runs[i];
      if (!r || typeof r !== "object" ||
          typeof r.n !== "number" || !isFinite(r.n) ||
          typeof r.ms !== "number" || !isFinite(r.ms) ||
          typeof r.hints !== "number" || !isFinite(r.hints)) {
        return false;
      }
    }
    return true;
  };

  LK.escaped = function (o) {
    return LK.valid(o) && o.phase === "out" && o.open === 3 && o.runs.length >= 1;
  };

  var NS = "d050.", mem = {};
  LK.sh = {
    get: function (k, d) {
      try {
        var v = window.localStorage.getItem(NS + k);
        if (v !== null) { return JSON.parse(v); }
      } catch (e) { }
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
    },
    set: function (k, v) {
      mem[k] = v;
      try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
    },
    del: function (k) {
      delete mem[k];
      try { window.localStorage.removeItem(NS + k); } catch (e) { }
    }
  };

  LK.tap = function (ids) {
    var parts = String(ids || "").trim().split(/\s+/), i, p, m, el, n, j;
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (!p) { continue; }
      m = p.split("*");
      el = document.getElementById(m[0]);
      n = m.length > 1 ? Number(m[1]) : 1;
      if (el) {
        for (j = 0; j < n; j++) { el.click(); }
      }
    }
  };

  LK.txt = function (id) {
    var el = document.getElementById(id);
    return el ? el.textContent : "";
  };

  function isKitUi(el) {
    return !!(el.closest && el.closest(".ph-dock, .ph-picker, .ph-editbar, .ph-hint"));
  }

  function isVis(el) {
    if (!el || el.nodeType !== 1 || isKitUi(el)) { return false; }
    var cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { return false; }
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  LK.fit = function () {
    var bad = [], list, i, el, rng, rr;
    list = document.querySelectorAll("[data-fit]");
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (!isVis(el)) { continue; }
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        bad.push((el.id || el.className || "fit") + "(" + el.scrollWidth + "x" + el.scrollHeight + "/" + el.clientWidth + "x" + el.clientHeight + ")");
      }
    }
    list = document.querySelectorAll("button");
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (!isVis(el)) { continue; }
      if (el.childNodes.length) {
        rng = document.createRange();
        rng.selectNodeContents(el);
        rr = rng.getBoundingClientRect();
        if (rr.width > el.clientWidth - 8 || rr.height > el.clientHeight) {
          bad.push((el.id || el.className || "btn") + "(" + Math.round(rr.width) + "x" + Math.round(rr.height) + "/" + el.clientWidth + "x" + el.clientHeight + ")");
        }
      }
    }
    return bad.length ? bad.join(",") : "ok";
  };

  LK.minFont = function () {
    var all = document.body.getElementsByTagName("*"), i, el, n, hasTxt, cs, r, px, min = 999, under = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.namespaceURI === "http://www.w3.org/2000/svg") { continue; }
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (isKitUi(el)) { continue; }
      hasTxt = false;
      for (n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { hasTxt = true; break; }
      }
      if (!hasTxt) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      px = parseFloat(cs.fontSize);
      if (px < min) { min = px; }
      if (px < 18) { under++; }
    }
    return "min=" + (min === 999 ? 0 : Math.round(min)) + ";under18=" + under;
  };

  LK.check = function () {
    var w = 0, i;
    for (i = 0; i < D.stages.length; i++) { w += D.stages[i].weeks; }
    return "ans=" + [0, 1, 2, 3].map(LK.answer).join("|") +
           ";scene=" + D.scene.length +
           ";weeks=" + w +
           ";cells=" + D.cells.length;
  };
}());
