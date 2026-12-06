/* Deck 069 shared data, dex store, turtle interpreter, canvas & stage controller */
(function (W) {
  "use strict";

  var NS = "d069.";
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

  var ERRORS = [
    { id: "E01", num: "#01", name: "빈 칸 숫자", short: "빈 숫자", kind: "입력", stage: 1,
      sampleCode: "go()", sampleMsg: "ArgumentError (line 1): go() needs a number",
      kindKo: "값 비어 있음", fixHint: "괄호 안에 숫자를 넣으세요" },
    { id: "E02", num: "#02", name: "한글 자판 명령", short: "한글키", kind: "입력", stage: 1,
      sampleCode: "ㅎㅐ(120)", sampleMsg: "KoreanInputError (line 1): 'ㅎㅐ' — 영문 자판으로 바꿔 주세요",
      kindKo: "한글 자판 상태", fixHint: "한/영 키를 누르고 영문으로 치세요" },
    { id: "E03", num: "#03", name: "닫히지 않은 중괄호", short: "중괄호", kind: "문법", stage: 2,
      sampleCode: "for (let i = 0; i < 4; i++) { ... }", sampleMsg: "SyntaxError (line 3): missing '}' for loop block",
      kindKo: "묶음 괄호 빠짐", fixHint: "반복 끝 줄에 } 를 닫아 주세요" },
    { id: "E04", num: "#04", name: "세미콜론 빠짐", short: "세미콜론", kind: "문법", stage: 2,
      sampleCode: "for (let i = 0 i < 4; i++)", sampleMsg: "SyntaxError (line 1): expected ';' in for(...)",
      kindKo: "구분 기호 빠짐", fixHint: "for 안 세 칸을 ; 두 개로 나누세요" },
    { id: "E05", num: "#05", name: "각도 불일치", short: "각도", kind: "논리", stage: 3,
      sampleCode: "for (let i = 0; i < 5; i++) { go(100); turn(90) }", sampleMsg: "LogicError (line 3): total turn 450° is not a multiple of 360° (shape not closed)",
      kindKo: "도형이 안 닫힘", fixHint: "360° 를 꼭짓점 수로 나눠 보세요" },
    { id: "E06", num: "#06", name: "한 번 모자란 반복", short: "횟수", kind: "논리", stage: 4,
      sampleCode: "for (let i = 1; i < 4; i++) { ... }", sampleMsg: "OffByOneError (line 1): loop ran 3 times, expected 4 (1 short)",
      kindKo: "반복 횟수 어긋남", fixHint: "시작값(0/1)과 부등호(< / <=)를 보세요" },
    { id: "E07", num: "#07", name: "멈추지 않는 반복", short: "무한반복", kind: "실행", stage: 5,
      sampleCode: "for (let i = 0; i < 4; i--) { ... }", sampleMsg: "RangeError (line 1): step limit 200 exceeded (infinite loop halted)",
      kindKo: "무한 반복 정지", fixHint: "i-- 대신 i++ 로 끝 조건에 다가가게 하세요" },
    { id: "E08", num: "#08", name: "괄호 짝 틀림", short: "소괄호", kind: "문법", stage: 6,
      sampleCode: "go(110", sampleMsg: "SyntaxError (line 2): missing ')' after argument",
      kindKo: "소괄호 짝 틀림", fixHint: "연 ( 만큼 ) 를 닫아 주세요" },
    { id: "E09", num: "#09", name: "명령어 철자 오타", short: "철자", kind: "이름", stage: 6,
      sampleCode: "trun(90)", sampleMsg: "ReferenceError (line 3): 'trun' is not defined",
      kindKo: "모르는 명령어", fixHint: "go / turn 철자를 다시 보세요" },
    { id: "E10", num: "#10", name: "대소문자 틀림", short: "대소문자", kind: "이름", stage: 6,
      sampleCode: "Go(110)", sampleMsg: "ReferenceError (line 2): 'Go' is not defined (did you mean 'go'?)",
      kindKo: "대소문자 구분", fixHint: "대문자 대신 소문자 명령으로 쓰세요" }
  ];

  var ERR_MAP = {};
  for (var ei = 0; ei < ERRORS.length; ei++) { ERR_MAP[ERRORS[ei].id] = ERRORS[ei]; }

  var STAGES = {
    1: {
      tag: "STAGE 1", title: "거북이는 시킨 한 줄만 그대로 움직입니다",
      mission: "한 줄씩 읽고 빈 괄호·한글 자판 오류를 내 봅니다",
      predLabel: "앞으로 몇 번?", expectPred: "2",
      opts: { startX: 210, startY: 110 },
      code: "go(120)\nturn(90)\ngo(120)",
      presets: [
        { id: "base", label: "기본 ㄱ자", kind: "base", code: "go(120)\nturn(90)\ngo(120)" },
        { id: "e01", label: "실수① 빈 괄호", kind: "err", code: "go()\nturn(90)\ngo(120)" },
        { id: "e02", label: "실수② 한글 자판", kind: "err", code: "ㅎㅐ(120)\nturn(90)\ngo(120)" }
      ]
    },
    2: {
      tag: "STAGE 2", title: "같은 두 줄을 네 번 쓰면 반복문 한 줄이 됩니다",
      mission: "8줄 코드를 4줄 for 문으로 줄이고 문법 오류를 모읍니다",
      predLabel: "선 몇 번?", expectPred: "4",
      opts: { startX: 210, startY: 110 },
      code: "go(120)\nturn(90)\ngo(120)\nturn(90)\ngo(120)\nturn(90)\ngo(120)\nturn(90)",
      presets: [
        { id: "base", label: "8줄 복붙", kind: "base", code: "go(120)\nturn(90)\ngo(120)\nturn(90)\ngo(120)\nturn(90)\ngo(120)\nturn(90)" },
        { id: "loop4", label: "4줄 반복문", kind: "goal", code: "for (let i = 0; i < 4; i++) {\n  go(120)\n  turn(90)\n}" },
        { id: "e03", label: "실수③ 중괄호", kind: "err", code: "for (let i = 0; i < 4; i++) {\n  go(120)\n  turn(90)" },
        { id: "e04", label: "실수④ 세미콜론", kind: "err", code: "for (let i = 0 i < 4; i++) {\n  go(120)\n  turn(90)\n}" }
      ]
    },
    3: {
      tag: "STAGE 3", title: "4를 5로 바꾸면 각도도 360을 5로 나눕니다",
      mission: "정오각형이 닫히도록 90° 를 알맞은 각도로 고칩니다",
      predLabel: "몇 번 돌까요?", expectPred: "5",
      opts: { startX: 220, startY: 100, expectClosed: true },
      code: "for (let i = 0; i < 5; i++) {\n  go(100)\n  turn(90)\n}",
      presets: [
        { id: "base", label: "실수⑤ 5번×90°", kind: "err", code: "for (let i = 0; i < 5; i++) {\n  go(100)\n  turn(90)\n}" },
        { id: "pent", label: "정답 오각형(72°)", kind: "goal", code: "for (let i = 0; i < 5; i++) {\n  go(100)\n  turn(72)\n}" },
        { id: "hex", label: "응용 육각형(60°)", kind: "goal", code: "for (let i = 0; i < 6; i++) {\n  go(80)\n  turn(60)\n}" }
      ]
    },
    4: {
      tag: "STAGE 4", title: "1부터 4 미만이면 네 번이 아니라 세 번 돕니다",
      mission: "4번 반복에서 1번 모자라거나 넘는 실수를 잡습니다",
      predLabel: "몇 번 돌까요?", expectPred: "3",
      opts: { startX: 210, startY: 110, expectLoops: 4 },
      code: "for (let i = 1; i < 4; i++) {\n  go(120)\n  turn(90)\n}",
      presets: [
        { id: "base", label: "실수⑥ 1부터<4", kind: "err", code: "for (let i = 1; i < 4; i++) {\n  go(120)\n  turn(90)\n}" },
        { id: "over5", label: "변형 0부터<=4", kind: "err", code: "for (let i = 0; i <= 4; i++) {\n  go(120)\n  turn(90)\n}" },
        { id: "ok0", label: "정답① 0부터<4", kind: "goal", code: "for (let i = 0; i < 4; i++) {\n  go(120)\n  turn(90)\n}" },
        { id: "ok1", label: "정답② 1부터<=4", kind: "goal", code: "for (let i = 1; i <= 4; i++) {\n  go(120)\n  turn(90)\n}" }
      ]
    },
    5: {
      tag: "STAGE 5", title: "멈추지 않는 반복은 200걸음 한도가 세웁니다",
      mission: "i-- 무한 반복의 200걸음 안전 정지를 확인합니다",
      predLabel: "몇 번 돌까요?", expectPred: "inf",
      opts: { startX: 215, startY: 115 },
      code: "for (let i = 0; i < 4; i--) {\n  go(110)\n  turn(85)\n}",
      presets: [
        { id: "base", label: "실수⑦ i-- 무한", kind: "err", code: "for (let i = 0; i < 4; i--) {\n  go(110)\n  turn(85)\n}" },
        { id: "while", label: "변형 while(true)", kind: "err", code: "while (true) {\n  go(110)\n  turn(85)\n}" },
        { id: "fix", label: "정답 i++ 고치기", kind: "goal", code: "for (let i = 0; i < 4; i++) {\n  go(110)\n  turn(90)\n}" }
      ]
    },
    6: {
      tag: "STAGE 6", title: "오류 문구는 첫 줄의 줄 번호부터 읽습니다",
      mission: "오타 셋을 차례로 내고 줄 번호부터 읽습니다",
      predLabel: "몇 번 줄 오류?", expectPred: "2",
      opts: { startX: 215, startY: 115 },
      code: "for (let i = 0; i < 4; i++) {\n  go(110\n  turn(90)\n}",
      presets: [
        { id: "base", label: "실수⑧ 괄호", kind: "err", code: "for (let i = 0; i < 4; i++) {\n  go(110\n  turn(90)\n}" },
        { id: "e09", label: "실수⑨ 철자", kind: "err", code: "for (let i = 0; i < 4; i++) {\n  go(110)\n  trun(90)\n}" },
        { id: "e10", label: "실수⑩ 대소문자", kind: "err", code: "for (let i = 0; i < 4; i++) {\n  Go(110)\n  turn(90)\n}" },
        { id: "fix", label: "모두 고친 정답", kind: "goal", code: "for (let i = 0; i < 4; i++) {\n  go(110)\n  turn(90)\n}" }
      ]
    },
    9: {
      tag: "BOSS", title: "반이 부른 각도로 다섯 꼭짓점 별을 그립니다",
      mission: "오각형(72°) 각도를 바꿔 720° 별을 그립니다",
      predLabel: "별은 몇 번?", expectPred: "5", isBoss: true,
      opts: { startX: 210, startY: 120, expectClosed: true, bossStar: true },
      code: "for (let i = 0; i < 5; i++) {\n  go(120)\n  turn(72)\n}",
      presets: [
        { id: "base", label: "출발: 오각형 72°", kind: "base", code: "for (let i = 0; i < 5; i++) {\n  go(120)\n  turn(72)\n}" },
        { id: "e05", label: "실험: 100° 어긋남", kind: "err", code: "for (let i = 0; i < 5; i++) {\n  go(120)\n  turn(100)\n}" },
        { id: "star5", label: "정답: 5각별 144°", kind: "goal", code: "for (let i = 0; i < 5; i++) {\n  go(120)\n  turn(144)\n}" },
        { id: "star8", label: "보너스: 8각별", kind: "goal", code: "for (let i = 0; i < 8; i++) {\n  go(120)\n  turn(135)\n}" }
      ]
    }
  };

  /* 도감 저장소 (PH.keep + localStorage 병합) */
  function emptyDex(resetAt) {
    return { v: 1, resetAt: resetAt || 0, t: resetAt || 0, items: {} };
  }

  function normDex(raw) {
    if (!raw || typeof raw !== "object" || !raw.items || typeof raw.items !== "object") {
      return null;
    }
    var out = emptyDex(Number(raw.resetAt) || 0);
    out.t = Number(raw.t) || 0;
    for (var k in raw.items) {
      if (Object.prototype.hasOwnProperty.call(raw.items, k) && ERR_MAP[k]) {
        out.items[k] = raw.items[k];
      }
    }
    return out;
  }

  function mergeDex(a, b) {
    if (!a && !b) { return emptyDex(0); }
    if (!a) { return b; }
    if (!b) { return a; }
    if (a.resetAt > b.resetAt) { return a; }
    if (b.resetAt > a.resetAt) { return b; }
    var res = emptyDex(a.resetAt);
    res.t = Math.max(a.t, b.t);
    for (var k1 in a.items) { if (Object.prototype.hasOwnProperty.call(a.items, k1)) { res.items[k1] = a.items[k1]; } }
    for (var k2 in b.items) { if (Object.prototype.hasOwnProperty.call(b.items, k2)) { res.items[k2] = b.items[k2]; } }
    return res;
  }

  var dexApi = {
    load: function () {
      var a = (W.PH && W.PH.kept) ? normDex(W.PH.kept("dex", null)) : null;
      var b = normDex(shGet("dex", null));
      return mergeDex(a, b);
    },
    save: function (d) {
      shSet("dex", d);
      if (W.PH && W.PH.keep) { W.PH.keep("dex", d); }
      return d;
    },
    add: function (entry) {
      if (!entry || !ERR_MAP[entry.id]) { return this.load(); }
      var d = this.load();
      d.items[entry.id] = {
        line: entry.line || 1,
        msg: String(entry.msg || ERR_MAP[entry.id].sampleMsg),
        stage: entry.stage || ERR_MAP[entry.id].stage,
        code: String(entry.code || "").slice(0, 120)
      };
      d.t = Date.now();
      return this.save(d);
    },
    wipe: function () {
      var prev = this.load();
      var now = Math.max(Date.now(), (prev.resetAt || 0) + 1);
      var d = emptyDex(now);
      return this.save(d);
    },
    fillAll: function () {
      var d = this.load();
      for (var i = 0; i < ERRORS.length; i++) {
        var e = ERRORS[i];
        if (!d.items[e.id]) {
          d.items[e.id] = { line: 1, msg: e.sampleMsg, stage: e.stage, code: e.sampleCode };
        }
      }
      d.t = Date.now();
      return this.save(d);
    },
    count: function (d) {
      var obj = d || this.load();
      return Object.keys(obj.items).length;
    }
  };

  W.T69 = {
    DATA: { ERRORS: ERRORS, ERR_MAP: ERR_MAP, STAGES: STAGES },
    dex: dexApi,
    shGet: shGet,
    shSet: shSet
  };
})(window);

/* Part 2: Deterministic Turtle-JS interpreter (T69.run) & Canvas renderer (T69.draw) */
(function (W) {
  "use strict";
  var T = W.T69;
  var ERR_MAP = T.DATA.ERR_MAP;
  var MAX_STEPS = 200;

  function evalArith(src, env) {
    var s = String(src || "").trim();
    if (!s) { return NaN; }
    var pos = 0;
    function skip() { while (pos < s.length && /\s/.test(s.charAt(pos))) { pos++; } }
    function parseExpr() {
      var v = parseTerm();
      while (true) {
        skip();
        var ch = s.charAt(pos);
        if (ch === "+" || ch === "-") {
          pos++;
          var r = parseTerm();
          v = (ch === "+") ? (v + r) : (v - r);
        } else { break; }
      }
      return v;
    }
    function parseTerm() {
      var v = parseFactor();
      while (true) {
        skip();
        var ch = s.charAt(pos);
        if (ch === "*" || ch === "/") {
          pos++;
          var r = parseFactor();
          v = (ch === "*") ? (v * r) : (r === 0 ? NaN : v / r);
        } else { break; }
      }
      return v;
    }
    function parseFactor() {
      skip();
      var ch = s.charAt(pos);
      if (ch === "+") { pos++; return parseFactor(); }
      if (ch === "-") { pos++; return -parseFactor(); }
      if (ch === "(") {
        pos++;
        var inner = parseExpr();
        skip();
        if (s.charAt(pos) !== ")") { return NaN; }
        pos++;
        return inner;
      }
      var mNum = s.slice(pos).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);
      if (mNum) { pos += mNum[0].length; return parseFloat(mNum[0]); }
      var mId = s.slice(pos).match(/^[a-zA-Z_]\w*/);
      if (mId) {
        pos += mId[0].length;
        if (env && Object.prototype.hasOwnProperty.call(env, mId[0])) {
          return Number(env[mId[0]]);
        }
        return NaN;
      }
      return NaN;
    }
    var out = parseExpr();
    skip();
    if (pos !== s.length || !isFinite(out)) { return NaN; }
    return out;
  }

  function makeErr(id, line, msg, extra) {
    var meta = ERR_MAP[id];
    var res = {
      ok: false, empty: false,
      errorId: id, errorLine: line || 1,
      errorMsg: msg,
      errorKind: meta ? meta.kindKo : "오류",
      errorHint: meta ? meta.fixHint : "코드를 다시 살펴보세요",
      segments: [], points: [],
      loops: 0, moves: 0, dist: 0, totalTurn: 0,
      trace: [], cmds: [], outOfBounds: false, isStar: false,
      endX: 210, endY: 110, endHeading: 0
    };
    if (extra) {
      for (var k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) { res[k] = extra[k]; } }
    }
    return res;
  }

  function countChar(s, c) {
    var n = 0;
    for (var i = 0; i < s.length; i++) { if (s.charAt(i) === c) { n++; } }
    return n;
  }

  function parseCallStmt(stmt, lineNo) {
    var s = stmt.trim();
    if (!s) { return null; }
    var openP = countChar(s, "("), closeP = countChar(s, ")");
    if (openP > closeP) {
      return { err: makeErr("E08", lineNo, "SyntaxError (line " + lineNo + "): missing ')' after argument") };
    }
    if (closeP > openP) {
      return { err: makeErr("E08", lineNo, "SyntaxError (line " + lineNo + "): unexpected ')'") };
    }
    var m = s.match(/^([a-zA-Z_]\w*)\s*\((.*)\)$/);
    if (!m) {
      var w = s.match(/^([a-zA-Z_]\w*)/);
      var tok = w ? w[1] : s.slice(0, 12);
      var low = tok.toLowerCase();
      if (low === "go" || low === "turn" || low === "for" || low === "while") {
        return { err: makeErr("E10", lineNo, "ReferenceError (line " + lineNo + "): '" + tok + "' is not defined (did you mean '" + low + "'?)") };
      }
      return { err: makeErr("E09", lineNo, "ReferenceError (line " + lineNo + "): '" + tok + "' is not defined") };
    }
    var fn = m[1], arg = m[2].trim();
    if (fn !== "go" && fn !== "turn") {
      var fnLow = fn.toLowerCase();
      if (fnLow === "go" || fnLow === "turn") {
        return { err: makeErr("E10", lineNo, "ReferenceError (line " + lineNo + "): '" + fn + "' is not defined (did you mean '" + fnLow + "'?)") };
      }
      return { err: makeErr("E09", lineNo, "ReferenceError (line " + lineNo + "): '" + fn + "' is not defined") };
    }
    if (!arg) {
      return { err: makeErr("E01", lineNo, "ArgumentError (line " + lineNo + "): " + fn + "() needs a number") };
    }
    return { type: "call", fn: fn, arg: arg, line: lineNo };
  }

  function parseForHeader(inner, lineNo) {
    var parts = inner.split(";");
    if (parts.length !== 3) {
      return { err: makeErr("E04", lineNo, "SyntaxError (line " + lineNo + "): expected ';' in for(...)") };
    }
    var p0 = parts[0].trim(), p1 = parts[1].trim(), p2 = parts[2].trim();
    var m0 = p0.match(/^(?:(?:let|var)\s+)?([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    var m1 = p1.match(/^([a-zA-Z_]\w*)\s*(<=|>=|<|>|!==|!=)\s*(.+)$/);
    var m2 = p2.match(/^([a-zA-Z_]\w*)\s*(\+\+|--|\+=\s*.+|-=\s*.+|=\s*.+)$/);
    if (!m0 || !m1 || !m2) {
      return { err: makeErr("E04", lineNo, "SyntaxError (line " + lineNo + "): expected ';' in for(...)") };
    }
    var vName = m0[1];
    var startVal = evalArith(m0[2], {});
    var endVal = evalArith(m1[3], {});
    if (isNaN(startVal) || isNaN(endVal)) {
      return { err: makeErr("E01", lineNo, "ArgumentError (line " + lineNo + "): for() needs a number") };
    }
    return { varName: vName, startVal: startVal, op: m1[2], endVal: endVal, updRaw: m2[2].trim() };
  }

  function applyUpdate(v, updRaw, env) {
    if (updRaw === "++") { return v + 1; }
    if (updRaw === "--") { return v - 1; }
    if (updRaw.indexOf("+=") === 0) { return v + evalArith(updRaw.slice(2), env); }
    if (updRaw.indexOf("-=") === 0) { return v - evalArith(updRaw.slice(2), env); }
    if (updRaw.indexOf("=") === 0) { return evalArith(updRaw.slice(1), env); }
    return v;
  }

  function checkCond(v, op, endVal) {
    if (op === "<") { return v < endVal; }
    if (op === "<=") { return v <= endVal; }
    if (op === ">") { return v > endVal; }
    if (op === ">=") { return v >= endVal; }
    if (op === "!=" || op === "!==") { return v !== endVal; }
    return false;
  }

  function run(rawCode, opts) {
    opts = opts || {};
    var sx = (typeof opts.startX === "number") ? opts.startX : 210;
    var sy = (typeof opts.startY === "number") ? opts.startY : 110;
    var lines = String(rawCode || "").replace(/\r\n/g, "\n").split("\n");
    var cleaned = [];
    var nonEmptyLines = 0;
    var lastLine = 1;

    for (var i = 0; i < lines.length; i++) {
      var noComment = lines[i].replace(/\/\/.*$/, "");
      var mKo = noComment.match(/[\uAC00-\uD7A3\u3131-\u318E]+/);
      if (mKo) {
        return makeErr("E02", i + 1, "KoreanInputError (line " + (i + 1) + "): '" + mKo[0] + "' — 영문 자판으로 바꿔 주세요", { endX: sx, endY: sy });
      }
      var tr = noComment.trim();
      if (tr) { nonEmptyLines++; lastLine = i + 1; }
      cleaned.push({ text: tr, line: i + 1 });
    }

    if (nonEmptyLines === 0) {
      return {
        ok: true, empty: true, errorId: "", errorLine: 0, errorMsg: "", errorKind: "", errorHint: "",
        segments: [], points: [{ x: sx, y: sy }], loops: 0, moves: 0, dist: 0, totalTurn: 0,
        trace: [], cmds: [], outOfBounds: false, isStar: false, endX: sx, endY: sy, endHeading: 0
      };
    }

    function atStart(errObj) {
      if (errObj) { errObj.endX = sx; errObj.endY = sy; }
      return errObj;
    }

    /* Parse into program nodes (call | for | while) */
    var ast = [];
    var idx = 0;
    while (idx < cleaned.length) {
      var item = cleaned[idx];
      var s = item.text;
      var ln = item.line;
      if (!s) { idx++; continue; }

      if (s === "}") {
        return makeErr("E03", ln, "SyntaxError (line " + ln + "): unexpected '}'", { endX: sx, endY: sy });
      }

      /* Case-sensitive check for for/while */
      var mKw = s.match(/^(for|while)\b/i);
      if (mKw) {
        var kw = mKw[1];
        if (kw !== kw.toLowerCase()) {
          return makeErr("E10", ln, "ReferenceError (line " + ln + "): '" + kw + "' is not defined (did you mean '" + kw.toLowerCase() + "'?)", { endX: sx, endY: sy });
        }
        var bOpen = s.indexOf("{");
        var headPart = (bOpen >= 0) ? s.slice(0, bOpen).trim() : s;
        var pOpen = headPart.indexOf("("), pClose = headPart.lastIndexOf(")");
        if (pOpen < 0 || pClose < pOpen) {
          return makeErr("E08", ln, "SyntaxError (line " + ln + "): missing ')' after " + kw + " header", { endX: sx, endY: sy });
        }
        var headerInner = headPart.slice(pOpen + 1, pClose);
        var loopSpec = null;
        if (kw === "for") {
          loopSpec = parseForHeader(headerInner, ln);
          if (loopSpec.err) { return atStart(loopSpec.err); }
        } else {
          var wCond = headerInner.trim();
          if (wCond !== "true" && wCond !== "false" && wCond !== "1" && wCond !== "0") {
            return makeErr("E04", ln, "SyntaxError (line " + ln + "): invalid while(" + wCond + ")", { endX: sx, endY: sy });
          }
          loopSpec = { whileTrue: (wCond === "true" || wCond === "1") };
        }

        if (bOpen < 0) {
          return makeErr("E03", ln, "SyntaxError (line " + ln + "): missing '{' for loop block", { endX: sx, endY: sy });
        }

        var bodyNodes = [];
        var afterBrace = s.slice(bOpen + 1).trim();
        var closedInline = false;
        if (afterBrace) {
          var cPos = afterBrace.lastIndexOf("}");
          if (cPos >= 0) {
            closedInline = true;
            var inlineStmts = afterBrace.slice(0, cPos).split(";");
            for (var si = 0; si < inlineStmts.length; si++) {
              var pn = parseCallStmt(inlineStmts[si], ln);
              if (pn && pn.err) { return atStart(pn.err); }
              if (pn) { bodyNodes.push(pn); }
            }
          } else {
            var afterStmts = afterBrace.split(";");
            for (var asi = 0; asi < afterStmts.length; asi++) {
              var apn = parseCallStmt(afterStmts[asi], ln);
              if (apn && apn.err) { return atStart(apn.err); }
              if (apn) { bodyNodes.push(apn); }
            }
          }
        }
        idx++;
        if (!closedInline) {
          var foundClose = false;
          while (idx < cleaned.length) {
            var bi = cleaned[idx];
            var bs = bi.text;
            var bln = bi.line;
            idx++;
            if (!bs) { continue; }
            if (bs === "}") { foundClose = true; break; }
            if (bs.charAt(bs.length - 1) === "}") {
              var beforeClose = bs.slice(0, -1).split(";");
              for (var k = 0; k < beforeClose.length; k++) {
                var pnk = parseCallStmt(beforeClose[k], bln);
                if (pnk && pnk.err) { return atStart(pnk.err); }
                if (pnk) { bodyNodes.push(pnk); }
              }
              foundClose = true;
              break;
            }
            var partsLine = bs.split(";");
            for (var pk = 0; pk < partsLine.length; pk++) {
              var pnp = parseCallStmt(partsLine[pk], bln);
              if (pnp && pnp.err) { return atStart(pnp.err); }
              if (pnp) { bodyNodes.push(pnp); }
            }
          }
          if (!foundClose) {
            return makeErr("E03", lastLine, "SyntaxError (line " + lastLine + "): missing '}' for loop block", { endX: sx, endY: sy });
          }
        }
        ast.push({ type: kw, line: ln, spec: loopSpec, body: bodyNodes });
        continue;
      }

      /* Normal line with 1+ semicolon-separated statements */
      var topParts = s.split(";");
      for (var tp = 0; tp < topParts.length; tp++) {
        var tn = parseCallStmt(topParts[tp], ln);
        if (tn && tn.err) { return atStart(tn.err); }
        if (tn) { ast.push(tn); }
      }
      idx++;
    }

    /* Execute AST with hard 200-step safety limit */
    var x = sx, y = sy, heading = 0;
    var segments = [];
    var points = [{ x: x, y: y }];
    var loops = 0, moves = 0, dist = 0, totalTurn = 0;
    var trace = [];
    var cmds = [];
    var outOfBounds = false;
    var lastTurnLine = 1;
    var firstLoopLine = 0;
    var hitLimit = false;
    var limitLine = 1;

    function execCall(node, env) {
      var val = evalArith(node.arg, env);
      if (isNaN(val)) {
        return makeErr("E01", node.line, "ArgumentError (line " + node.line + "): " + node.fn + "() needs a number", { endX: x, endY: y, endHeading: heading });
      }
      if (node.fn === "go") {
        var rad = heading * Math.PI / 180;
        var nx = x + Math.cos(rad) * val;
        var ny = y + Math.sin(rad) * val;
        segments.push({ x1: x, y1: y, x2: nx, y2: ny });
        points.push({ x: nx, y: ny });
        if (nx < 0 || nx > 540 || ny < 0 || ny > 340) { outOfBounds = true; }
        x = nx; y = ny;
        moves++;
        dist += Math.abs(val);
        if (cmds.length < 8) { cmds.push("go(" + Math.round(val * 10) / 10 + ")"); }
      } else {
        heading += val;
        totalTurn += Math.abs(val);
        lastTurnLine = node.line;
        if (cmds.length < 8) { cmds.push("turn(" + Math.round(val * 10) / 10 + ")"); }
      }
      return null;
    }

    for (var ai = 0; ai < ast.length; ai++) {
      var n = ast[ai];
      if (n.type === "call") {
        var ce = execCall(n, {});
        if (ce) { return ce; }
      } else if (n.type === "for") {
        if (!firstLoopLine) { firstLoopLine = n.line; }
        var sp = n.spec;
        var v = sp.startVal;
        var guard = 0;
        while (checkCond(v, sp.op, sp.endVal)) {
          if (guard >= MAX_STEPS) {
            hitLimit = true;
            limitLine = n.line;
            break;
          }
          guard++;
          loops++;
          if (trace.length < 10) { trace.push(sp.varName + "=" + v); }
          var env = {};
          env[sp.varName] = v;
          for (var bi2 = 0; bi2 < n.body.length; bi2++) {
            var be = execCall(n.body[bi2], env);
            if (be) { return be; }
          }
          v = applyUpdate(v, sp.updRaw, env);
        }
        if (hitLimit) { break; }
      } else if (n.type === "while") {
        if (!firstLoopLine) { firstLoopLine = n.line; }
        var wGuard = 0;
        while (n.spec.whileTrue) {
          if (wGuard >= MAX_STEPS) {
            hitLimit = true;
            limitLine = n.line;
            break;
          }
          wGuard++;
          loops++;
          if (trace.length < 10) { trace.push("#" + wGuard); }
          for (var wi = 0; wi < n.body.length; wi++) {
            var we = execCall(n.body[wi], {});
            if (we) { return we; }
          }
        }
        if (hitLimit) { break; }
      }
    }

    var roundTurn = Math.round(totalTurn * 10) / 10;
    var roundDist = Math.round(dist * 10) / 10;
    var common = {
      segments: segments, points: points,
      loops: loops, moves: moves, dist: roundDist, totalTurn: roundTurn,
      trace: trace, cmds: cmds, outOfBounds: outOfBounds,
      endX: x, endY: y, endHeading: heading
    };

    if (hitLimit) {
      return makeErr("E07", limitLine, "RangeError (line " + limitLine + "): step limit 200 exceeded (infinite loop halted)", common);
    }

    if (opts.expectLoops && firstLoopLine && loops !== opts.expectLoops) {
      var diff = loops - opts.expectLoops;
      var diffTxt = (diff < 0) ? (Math.abs(diff) + " short") : (diff + " over");
      return makeErr("E06", firstLoopLine, "OffByOneError (line " + firstLoopLine + "): loop ran " + loops + " times, expected " + opts.expectLoops + " (" + diffTxt + ")", common);
    }

    if (opts.expectClosed && moves >= 3 && Math.abs(Math.round(totalTurn * 10) % 3600) !== 0) {
      return makeErr("E05", lastTurnLine, "LogicError (line " + lastTurnLine + "): total turn " + roundTurn + "° is not a multiple of 360° (shape not closed)", common);
    }

    var isStar = !!(opts.bossStar && loops >= 5 && roundTurn >= 720 && Math.abs(Math.round(totalTurn * 10) % 3600) === 0);

    return {
      ok: true, empty: false,
      errorId: "", errorLine: 0, errorMsg: "", errorKind: "", errorHint: "",
      segments: segments, points: points,
      loops: loops, moves: moves, dist: roundDist, totalTurn: roundTurn,
      trace: trace, cmds: cmds, outOfBounds: outOfBounds, isStar: isStar,
      endX: x, endY: y, endHeading: heading
    };
  }

  /* Pixel Turtle Canvas Renderer (540x340, DPR capped via PH.dpr(2)) */
  function drawTurtleSprite(g, tx, ty, deg) {
    g.save();
    g.translate(tx, ty);
    g.rotate(deg * Math.PI / 180);
    /* 4 feet */
    g.fillStyle = "#FACC15";
    g.fillRect(-10, -12, 6, 4);
    g.fillRect(4, -12, 6, 4);
    g.fillRect(-10, 8, 6, 4);
    g.fillRect(4, 8, 6, 4);
    /* tail */
    g.fillRect(-14, -2, 4, 4);
    /* head pointing +x */
    g.fillRect(10, -5, 8, 10);
    g.fillStyle = "#0B101B";
    g.fillRect(14, -3, 2, 2);
    g.fillRect(14, 1, 2, 2);
    /* shell */
    g.fillStyle = "#4ADE80";
    g.fillRect(-10, -8, 20, 16);
    g.fillStyle = "#166534";
    g.fillRect(-6, -4, 12, 8);
    g.fillStyle = "#86EFAC";
    g.fillRect(-3, -2, 6, 4);
    g.restore();
  }

  function draw(canvas, res, opts) {
    if (!canvas) { return; }
    opts = opts || {};
    var Wc = 540, Hc = 340;
    var k = (W.PH && W.PH.dpr) ? W.PH.dpr(2) : 2;
    canvas.width = Math.round(Wc * k);
    canvas.height = Math.round(Hc * k);
    var g = canvas.getContext("2d");
    g.setTransform(k, 0, 0, k, 0, 0);

    /* background + 20px retro grid */
    g.fillStyle = "#0B101B";
    g.fillRect(0, 0, Wc, Hc);
    g.strokeStyle = "#1C2942";
    g.lineWidth = 1;
    g.beginPath();
    for (var gx = 20; gx < Wc; gx += 20) { g.moveTo(gx + 0.5, 0); g.lineTo(gx + 0.5, Hc); }
    for (var gy = 20; gy < Hc; gy += 20) { g.moveTo(0, gy + 0.5); g.lineTo(Wc, gy + 0.5); }
    g.stroke();

    var sx = (typeof opts.startX === "number") ? opts.startX : 210;
    var sy = (typeof opts.startY === "number") ? opts.startY : 110;

    /* Start marker */
    g.strokeStyle = "#FACC15";
    g.lineWidth = 2;
    g.strokeRect(sx - 5, sy - 5, 10, 10);

    if (res && res.segments && res.segments.length > 0) {
      var segs = res.segments;
      var lineColor = "#4ADE80";
      var lineW = 4;
      if (res.isStar) { lineColor = "#FACC15"; lineW = 4; }
      else if (res.errorId === "E07") { lineColor = "#FF6B6B"; lineW = 2; }
      else if (res.errorId) { lineColor = "#38BDF8"; lineW = 3.5; }

      g.lineCap = "square";
      g.lineJoin = "miter";
      g.lineWidth = lineW;
      g.strokeStyle = lineColor;
      g.beginPath();
      for (var si = 0; si < segs.length; si++) {
        g.moveTo(segs[si].x1, segs[si].y1);
        g.lineTo(segs[si].x2, segs[si].y2);
      }
      g.stroke();

      /* Highlight last segment on angle/off-by-one error */
      if (res.errorId === "E05" || res.errorId === "E06") {
        var last = segs[segs.length - 1];
        g.strokeStyle = "#FF6B6B";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(last.x1, last.y1);
        g.lineTo(last.x2, last.y2);
        g.stroke();
      }

      /* Vertex squares when <= 16 segments */
      if (segs.length <= 16) {
        g.fillStyle = res.isStar ? "#FEF08A" : "#F3F6FA";
        for (var vi = 0; vi < segs.length; vi++) {
          g.fillRect(segs[vi].x2 - 3, segs[vi].y2 - 3, 6, 6);
        }
      }
    }

    var tx = (res && typeof res.endX === "number") ? res.endX : sx;
    var ty = (res && typeof res.endY === "number") ? res.endY : sy;
    var th = (res && typeof res.endHeading === "number") ? res.endHeading : 0;
    /* Keep turtle sprite visible inside canvas edge if out of bounds */
    var clampedX = Math.max(18, Math.min(Wc - 18, tx));
    var clampedY = Math.max(18, Math.min(Hc - 18, ty));
    drawTurtleSprite(g, clampedX, clampedY, th);
  }

  T.run = run;
  T.draw = draw;
})(window);

/* Part 3: HUD, Stage Controller (mountStage), and Verification Helpers */
(function (W) {
  "use strict";
  var T = W.T69;
  var ERRORS = T.DATA.ERRORS;
  var ERR_MAP = T.DATA.ERR_MAP;
  var STAGES = T.DATA.STAGES;

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderHudDex(dexObj) {
    var d = dexObj || T.dex.load();
    var cnt = T.dex.count(d);
    var lbl = document.getElementById("hud-dex-count");
    if (lbl) { lbl.textContent = "도감 " + cnt + "/10"; }
    var leds = document.querySelectorAll("#hud-leds .hud-led");
    for (var i = 0; i < leds.length; i++) {
      var eid = leds[i].getAttribute("data-eid");
      leds[i].classList.toggle("is-got", !!(eid && d.items[eid]));
    }
    var dlgGrid = document.getElementById("dlg-grid");
    var dlgTitle = document.getElementById("dlg-title");
    if (dlgTitle) { dlgTitle.textContent = "우리 반 오류 도감 (" + cnt + " / 10)"; }
    if (dlgGrid) {
      var html = "";
      for (var j = 0; j < ERRORS.length; j++) {
        var e = ERRORS[j];
        var got = !!d.items[e.id];
        html += '<div class="dlg-item' + (got ? ' is-got' : '') + '">' +
          '<div class="dlg-id">' + e.num + (got ? ' · 수집' : ' · 미수집') + '</div>' +
          '<div class="dlg-name">' + (got ? escHtml(e.name) : '???') + '</div>' +
          '</div>';
      }
      dlgGrid.innerHTML = html;
    }
  }

  function bindDexModal() {
    var btn = document.getElementById("hud-dex");
    var dlg = document.getElementById("dex-modal");
    var cls = document.getElementById("dlg-close");
    if (btn && dlg) {
      btn.addEventListener("click", function () {
        renderHudDex();
        if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute("open", ""); }
      });
    }
    if (cls && dlg) {
      cls.addEventListener("click", function () {
        if (dlg.close) { dlg.close(); } else { dlg.removeAttribute("open"); }
      });
    }
  }

  function renderExtra(stageNum, res, code) {
    var box = document.getElementById("stage-extra");
    if (!box) { return; }
    var html = "";
    if (stageNum === 1) {
      html += '<div class="extra-title"><span>한 줄씩 실행 순서</span><span>총 ' + res.moves + '번 이동</span></div>';
      html += '<div class="extra-row">';
      if (res.cmds.length === 0) {
        html += '<span class="trace-chip is-stop">실행된 명령 없음</span>';
      } else {
        for (var i = 0; i < Math.min(3, res.cmds.length); i++) {
          html += '<span class="trace-chip is-ok">' + (i + 1) + '. ' + escHtml(res.cmds[i]) + '</span>';
        }
      }
      html += '</div>';
    } else if (stageNum === 2) {
      var lineCnt = String(code || "").split(/\r?\n/).filter(function (l) { return l.trim().length > 0; }).length;
      var saved = lineCnt <= 4 && res.ok && res.loops >= 4;
      html += '<div class="extra-title"><span>코드 줄 수 비교</span><span>현재 ' + lineCnt + '줄</span></div>';
      html += '<div class="extra-row">' +
        '<span class="trace-chip' + (saved ? ' is-ok' : '') + '">' + (saved ? '8줄 → ' + lineCnt + '줄로 절반 단축!' : '8줄 복붙을 4줄 반복문으로 줄여 볼까요?') + '</span>' +
        '</div>';
    } else if (stageNum === 3) {
      var closed = res.ok && res.moves >= 3;
      var rem = Math.round(Math.abs(res.totalTurn % 360) * 10) / 10;
      html += '<div class="extra-title"><span>외각 셈: 한 바퀴 = 360°</span><span>360° ÷ 5 = 72°</span></div>';
      html += '<div class="extra-row">' +
        '<span class="trace-chip ' + (closed ? 'is-ok' : 'is-stop') + '">' +
        (closed ? '총 ' + res.totalTurn + '° 회전 → 도형이 딱 닫혔습니다!' : '총 ' + res.totalTurn + '° 회전 → 360°와 ' + rem + '° 차이') +
        '</span></div>';
    } else if (stageNum === 4) {
      html += '<div class="extra-title"><span>반복 변수 i 추적 (목표: 4번)</span><span>실제 ' + res.loops + '번</span></div>';
      html += '<div class="extra-row">';
      if (res.trace.length === 0) {
        html += '<span class="trace-chip is-stop">반복 없음</span>';
      } else {
        for (var ti = 0; ti < Math.min(5, res.trace.length); ti++) {
          html += '<span class="trace-chip' + (res.ok ? ' is-ok' : '') + '">' + escHtml(res.trace[ti]) + '</span>';
        }
        html += '<span class="trace-chip ' + (res.ok ? 'is-ok' : 'is-stop') + '">' + (res.ok ? '4회 완료' : '끝') + '</span>';
      }
      html += '</div>';
    } else if (stageNum === 5) {
      var ratio = Math.min(1, res.loops / 200);
      var hit = res.errorId === "E07";
      var stopTxt = (res.trace.length > 0 && res.trace[0].indexOf("=") >= 0)
        ? (res.trace.slice(0, 3).join(", ") + " … 200걸음에서 자동 정지!")
        : "끝 조건 없는 while · 200걸음에서 자동 정지!";
      html += '<div class="extra-title"><span>안전 장치: 200걸음 한도</span><span>' + res.loops + ' / 200</span></div>';
      html += '<div class="gauge-track"><div class="gauge-fill' + (hit ? ' is-err' : '') + '" style="transform:scaleX(' + ratio.toFixed(3) + ')"></div></div>';
      html += '<div class="extra-row"><span class="trace-chip ' + (hit ? 'is-stop' : 'is-ok') + '">' +
        (hit ? escHtml(stopTxt) : '안전하게 ' + res.loops + '걸음 만에 멈췄습니다') +
        '</span></div>';
    } else if (stageNum === 6) {
      var hasErr = !!res.errorId;
      html += '<div class="extra-title"><span>오류 문구 읽는 3단계</span><span>' + (hasErr ? '오류 분석 중' : '모두 통과!') + '</span></div>';
      html += '<div class="extra-row">' +
        '<span class="trace-chip ' + (hasErr ? 'is-stop' : 'is-ok') + '">① ' + (hasErr ? res.errorLine + '번 줄' : '줄 통과') + '</span>' +
        '<span class="trace-chip ' + (hasErr ? 'is-gold' : 'is-ok') + '">② ' + (hasErr ? escHtml(res.errorKind) : '문법 통과') + '</span>' +
        '<span class="trace-chip ' + (hasErr ? '' : 'is-ok') + '">③ ' + (hasErr ? '고쳐서 재실행' : '4회 완료') + '</span>' +
        '</div>';
    } else if (stageNum === 9) {
      html += '<div class="extra-title"><span>별 각도 힌트: 720° ÷ 5 = 144°</span><span>' + (res.isStar ? '★ BOSS CLEAR!' : '현재 ' + res.totalTurn + '°') + '</span></div>';
      html += '<div class="extra-row">' +
        '<span class="trace-chip ' + (res.isStar ? 'is-gold' : (res.errorId ? 'is-stop' : 'is-ok')) + '">' +
        (res.isStar ? '축하합니다! ' + res.loops + '꼭짓점 별을 완성했습니다!' :
         res.errorId ? '도형이 안 닫혔어요. 720° 의 약수를 넣어 볼까요?' :
         '닫힌 오각형(360°)! 별은 두 바퀴(720°)가 필요해요') +
        '</span></div>';
    }
    box.innerHTML = html;
  }

  function mountStage(stageNum) {
    var cfg = STAGES[stageNum];
    if (!cfg) { return; }

    var codeEl = document.getElementById("code");
    var gutterEl = document.getElementById("gutter");
    var canvasEl = document.getElementById("turtle");
    var editorBox = document.getElementById("editor-box");
    var consoleBox = document.getElementById("console-box");
    var canvasFrame = document.getElementById("canvas-frame");
    var conStatus = document.getElementById("con-status");
    var conCompare = document.getElementById("con-compare");
    var conMsg = document.getElementById("con-msg");
    var conHints = document.getElementById("con-hints");
    var stageBadge = document.getElementById("stage-badge");
    var predBadge = document.getElementById("pred-badge");
    var codeHint = document.getElementById("code-hint");

    function findPresetId(codeStr) {
      for (var pi = 0; pi < cfg.presets.length; pi++) {
        if (cfg.presets[pi].code === codeStr) { return cfg.presets[pi].id; }
      }
      return "";
    }

    var initCode = (W.PH && W.PH.kept) ? String(W.PH.kept("code", cfg.code)) : cfg.code;
    var S = W.S = {
      stage: stageNum,
      code: initCode,
      pred: (W.PH && W.PH.kept) ? W.PH.kept("pred", 0) : 0,
      presetId: findPresetId(initCode),
      newDexId: "",
      res: null
    };

    if (codeEl) { codeEl.value = S.code; }

    function updateGutter(errLine) {
      if (!gutterEl) { return; }
      var html = "";
      for (var i = 1; i <= 8; i++) {
        html += '<div class="g-line' + (errLine === i ? ' is-err' : '') + '">' + i + '</div>';
      }
      gutterEl.innerHTML = html;
    }

    function render() {
      var res = S.res || T.run(S.code, cfg.opts);
      S.res = res;
      var dexObj = T.dex.load();
      renderHudDex(dexObj);

      /* Predict buttons */
      var pBtns = document.querySelectorAll(".pred");
      for (var i = 0; i < pBtns.length; i++) {
        var pv = pBtns[i].getAttribute("data-v");
        pBtns[i].classList.toggle("is-on", String(S.pred) === pv);
      }
      if (predBadge) {
        if (S.pred && S.pred !== 0 && S.pred !== "0") {
          var predUnit = (stageNum === 6) ? "번 줄" : "번";
          predBadge.textContent = "반 예측: " + (S.pred === "inf" ? "∞ (무한)" : S.pred + predUnit);
          predBadge.classList.add("is-set");
        } else {
          predBadge.textContent = "손가락을 들어 볼까요?";
          predBadge.classList.remove("is-set");
        }
      }

      /* Preset buttons */
      var prBtns = document.querySelectorAll(".preset");
      for (var j = 0; j < prBtns.length; j++) {
        prBtns[j].classList.toggle("is-active", prBtns[j].getAttribute("data-preset") === S.presetId);
      }

      /* Editor & Canvas frames */
      updateGutter(res.errorLine);
      if (editorBox) { editorBox.classList.toggle("is-err", !res.ok); }
      if (canvasFrame) {
        canvasFrame.classList.toggle("is-err", !res.ok);
        canvasFrame.classList.toggle("is-star", !!res.isStar);
      }

      /* Console */
      if (consoleBox) {
        consoleBox.classList.remove("is-ok", "is-err", "is-star");
        if (!res.ok) { consoleBox.classList.add("is-err"); }
        else if (res.isStar) { consoleBox.classList.add("is-star"); }
        else { consoleBox.classList.add("is-ok"); }
      }

      if (res.empty) {
        if (conStatus) { conStatus.textContent = "코드 비어 있음"; }
        if (conCompare) { conCompare.textContent = ""; }
        if (conMsg) { conMsg.textContent = "실행할 코드가 비어 있습니다. 위쪽 실험 단추를 눌러 볼까요?"; }
        if (conHints) { conHints.innerHTML = '<span class="hint-chip is-ok">go(120) · turn(90) 을 입력해 보세요</span>'; }
      } else if (!res.ok) {
        var eMeta = ERR_MAP[res.errorId];
        var numTxt = eMeta ? eMeta.num : "";
        var gotMark = (S.newDexId === res.errorId) ? (" · ★ 도감 " + numTxt + " 수집!") : (" · 도감 " + numTxt + " 대상");
        if (conStatus) {
          conStatus.innerHTML = '<span class="pop-in">' + escHtml(eMeta ? eMeta.name : "오류") + escHtml(gotMark) + '</span>';
        }
        if (conCompare) {
          if (S.pred && S.pred !== 0 && S.pred !== "0") {
            var actualTxt = (res.errorId === "E07") ? "∞ (200 정지)" : (stageNum === 6 ? res.errorLine + "번 줄" : res.loops + "번");
            conCompare.textContent = "예측 " + (S.pred === "inf" ? "∞" : S.pred) + " → 실제 " + actualTxt;
          } else { conCompare.textContent = ""; }
        }
        if (conMsg) { conMsg.textContent = res.errorMsg; }
        if (conHints) {
          conHints.innerHTML =
            '<span class="hint-chip is-line">' + res.errorLine + '번 줄</span>' +
            '<span class="hint-chip is-kind">' + escHtml(res.errorKind) + '</span>' +
            '<span class="hint-chip is-fix">' + escHtml(res.errorHint) + '</span>';
        }
      } else {
        if (conStatus) {
          conStatus.textContent = res.isStar ? "★ BOSS CLEAR · 별 완성!" : "실행 완료";
        }
        if (conCompare) {
          if (S.pred && S.pred !== 0 && S.pred !== "0") {
            var actualNum = (stageNum === 1 || (stageNum === 2 && res.loops === 0)) ? res.moves : res.loops;
            var hitP = String(actualNum) === String(S.pred);
            conCompare.textContent = "예측 " + (S.pred === "inf" ? "∞" : S.pred + "번") + " → 실제 " + actualNum + "번" + (hitP ? " (정답!)" : "");
          } else { conCompare.textContent = ""; }
        }
        if (conMsg) {
          conMsg.textContent = "이동 " + res.moves + "회(" + res.dist + "px) · 회전 " + res.totalTurn + "°" +
            (res.loops > 0 ? " · 반복 " + res.loops + "회" : "") +
            (res.outOfBounds ? " · 화면 밖 이탈" : "");
        }
        if (conHints) {
          var okFixMsg = (stageNum === 9)
            ? '72° 를 144° 로 바꾸거나 위쪽 실험 단추를 눌러 볼까요?'
            : '숫자를 바꿔 다시 실행하거나 실수 단추를 눌러 보세요';
          conHints.innerHTML = res.isStar
            ? '<span class="hint-chip is-kind">별 클리어!</span><span class="hint-chip is-fix">두 바퀴(720°) 이상으로 닫힌 별을 그렸습니다</span>'
            : '<span class="hint-chip is-ok">오류 없음</span><span class="hint-chip is-fix">' + okFixMsg + '</span>';
        }
      }

      /* Stage badge */
      if (stageBadge) {
        stageBadge.classList.remove("is-ok", "is-err", "is-star");
        if (res.empty) { stageBadge.textContent = "대기"; }
        else if (res.outOfBounds) { stageBadge.textContent = "화면 밖 이탈"; stageBadge.classList.add("is-err"); }
        else if (res.errorId === "E07") { stageBadge.textContent = "200걸음 정지"; stageBadge.classList.add("is-err"); }
        else if (!res.ok) { stageBadge.textContent = "오류 발견"; stageBadge.classList.add("is-err"); }
        else if (res.isStar) { stageBadge.textContent = "★ 별 클리어"; stageBadge.classList.add("is-star"); }
        else { stageBadge.textContent = "실행 성공"; stageBadge.classList.add("is-ok"); }
      }

      /* Telemetry */
      var mLoops = document.getElementById("m-loops");
      var mTurn = document.getElementById("m-turn");
      var mSteps = document.getElementById("m-steps");
      if (mLoops) {
        mLoops.textContent = (stageNum === 1 || (stageNum === 2 && res.loops === 0)) ? (res.moves + "회") : (res.loops + "회");
        mLoops.className = "metric-v " + (res.ok ? "is-mint" : "is-err");
      }
      if (mTurn) {
        mTurn.textContent = res.totalTurn + "°";
        mTurn.className = "metric-v " + (res.isStar ? "is-gold" : (res.errorId === "E05" ? "is-err" : ""));
      }
      if (mSteps) {
        mSteps.textContent = res.moves + " / 200";
        mSteps.className = "metric-v " + (res.errorId === "E07" ? "is-err" : "");
      }

      renderExtra(stageNum, res, S.code);
      T.draw(canvasEl, res, cfg.opts);
    }

    function executeUserRun() {
      if (codeEl && document.activeElement === codeEl) { codeEl.blur(); }
      S.code = codeEl ? codeEl.value : S.code;
      S.res = T.run(S.code, cfg.opts);
      S.newDexId = "";
      if (W.PH && W.PH.keep) { W.PH.keep("code", S.code); }
      if (!S.res.ok && S.res.errorId) {
        T.dex.add({ id: S.res.errorId, line: S.res.errorLine, msg: S.res.errorMsg, stage: stageNum, code: S.code });
        S.newDexId = S.res.errorId;
      }
      if (codeHint) { codeHint.textContent = "코드를 고친 뒤 ▶ 실행을 눌러 보세요"; }
      render();
    }

    /* Bind events */
    if (codeEl) {
      codeEl.addEventListener("input", function (e) {
        S.code = codeEl.value;
        S.presetId = "";
        var actPr = document.querySelectorAll(".preset.is-active");
        for (var ai2 = 0; ai2 < actPr.length; ai2++) { actPr[ai2].classList.remove("is-active"); }
        if (!e.isComposing && W.PH && W.PH.keep) { W.PH.keep("code", S.code); }
      });
      codeEl.addEventListener("compositionend", function () {
        S.code = codeEl.value;
        if (W.PH && W.PH.keep) { W.PH.keep("code", S.code); }
      });
    }

    var runBtn = document.getElementById("run");
    if (runBtn) { runBtn.addEventListener("click", executeUserRun); }

    var rstBtn = document.getElementById("reset-code");
    if (rstBtn) {
      rstBtn.addEventListener("click", function () {
        if (codeEl) { codeEl.blur(); codeEl.value = cfg.code; }
        S.code = cfg.code;
        S.presetId = "base";
        S.newDexId = "";
        S.res = T.run(S.code, cfg.opts);
        if (W.PH && W.PH.keep) { W.PH.keep("code", S.code); }
        render();
      });
    }

    var predBar = document.getElementById("predict-bar");
    if (predBar) {
      predBar.addEventListener("click", function (e) {
        var b = e.target.closest("button.pred");
        if (!b) { return; }
        var v = b.getAttribute("data-v");
        S.pred = (String(S.pred) === v) ? 0 : v;
        if (W.PH && W.PH.keep) { W.PH.keep("pred", S.pred); }
        render();
      });
    }

    var presetRow = document.getElementById("preset-row");
    if (presetRow) {
      presetRow.addEventListener("click", function (e) {
        var b = e.target.closest("button.preset");
        if (!b) { return; }
        var pid = b.getAttribute("data-preset");
        for (var i = 0; i < cfg.presets.length; i++) {
          if (cfg.presets[i].id === pid) {
            S.code = cfg.presets[i].code;
            S.presetId = pid;
            if (codeEl) { codeEl.blur(); codeEl.value = S.code; }
            if (W.PH && W.PH.keep) { W.PH.keep("code", S.code); }
            if (codeHint) { codeHint.textContent = "예측 후 ▶ 실행을 눌러 보세요"; }
            updateGutter(0);
            var prBtns2 = document.querySelectorAll(".preset");
            for (var k = 0; k < prBtns2.length; k++) {
              prBtns2[k].classList.toggle("is-active", prBtns2[k].getAttribute("data-preset") === pid);
            }
            break;
          }
        }
      });
    }

    bindDexModal();

    T.probe = function () {
      var r = S.res || T.run(S.code, cfg.opts);
      var cnt = T.dex.count();
      var base = "stage=" + stageNum + ";ok=" + r.ok + ";err=" + (r.errorId || "") +
        ";loops=" + r.loops + ";moves=" + r.moves + ";turn=" + r.totalTurn;
      if (stageNum === 9) { base += ";star=" + (!!r.isStar); }
      return base + ";pred=" + (S.pred || 0) + ";dex=" + cnt;
    };

    T.zero = function () {
      T.dex.wipe();
      if (W.PH && W.PH.keep) {
        W.PH.keep("code", null);
        W.PH.keep("pred", null);
        W.PH.keep("dex", null);
      }
      S.code = cfg.code;
      S.pred = 0;
      S.presetId = "base";
      S.newDexId = "";
      if (codeEl) { codeEl.value = cfg.code; }
      S.res = T.run(S.code, cfg.opts);
      render();
    };

    T.sweepStage = function () {
      var btns = document.querySelectorAll(".preset");
      var bad = [];
      for (var si2 = 0; si2 < btns.length; si2++) {
        var pid2 = btns[si2].getAttribute("data-preset");
        btns[si2].click();
        if (runBtn) { runBtn.click(); }
        if (!checkOverflow() || smallTextCount() > 0 || clippedCount() > 0 || (W.__ihErr && W.__ihErr.length > 0)) {
          bad.push(pid2 + "(ov=" + checkOverflow() + ",sm=" + smallTextCount() + ",cl=" + clippedCount() + ")");
        }
      }
      return bad.length === 0 ? ("ok:" + btns.length) : ("bad:" + bad.join(","));
    };

    /* Initial draw (no dex write on load) */
    S.res = T.run(S.code, cfg.opts);
    render();

    if (W.PH && W.PH.onShow) { W.PH.onShow(function () { render(); }); }
    if (W.PH && W.PH.onResize) { W.PH.onResize(function () { T.draw(canvasEl, S.res, cfg.opts); }); }
  }

  /* Layout & Font Size Verification Helpers */
  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function smallTextCount() {
    var all = document.body.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "SVG" || el.closest("svg")) { continue; }
      if (el.closest(".ph-dock, .ph-noedit, .ph-picker, .ph-pen-bar, .ph-edit-bar, .ph-toast, [id^='ih']")) { continue; }
      if (el.closest("dialog:not([open])")) { continue; }
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.offsetParent === null) { continue; }
      var hasDirectText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (!hasDirectText && el.tagName !== "TEXTAREA" && el.tagName !== "INPUT") { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function clippedCount() {
    var sels = ".hud-title, .stage-mission, .preset, .hint-chip, .trace-chip, .det-msg, .dc-sub, .code-hint";
    var nodes = document.querySelectorAll(sels);
    var bad = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.offsetParent === null) { continue; }
      if (el.scrollWidth > el.clientWidth + 1) { bad++; }
    }
    return bad;
  }

  T.renderHudDex = renderHudDex;
  T.bindDexModal = bindDexModal;
  T.mountStage = mountStage;
  T.checkOverflow = checkOverflow;
  T.smallTextCount = smallTextCount;
  T.clippedCount = clippedCount;
})(window);
