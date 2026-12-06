/* Deck 071 Shared Data, Real Backtracking NFA VM, Thompson NFA, Storage & Probe Helpers */
(function (global) {
  "use strict";

  var NS = "d071.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = global.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { global.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try { global.localStorage.removeItem(NS + k); } catch (e) { }
  }

  function fmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* =========================================================
     1. Regex Parser & Bytecode Compiler (Supported subset)
        ^ $ . [a-z] [^@] () (?:) | + * ? {m,n} \d \w \s \.
     ========================================================= */
  function makeCharClass(spec, neg) {
    var ranges = [];
    var chars = {};
    var i = 0;
    while (i < spec.length) {
      var ch = spec[i];
      if (ch === "\\" && i + 1 < spec.length) {
        var nx = spec[i + 1];
        if (nx === "d") { ranges.push([48, 57]); i += 2; continue; }
        if (nx === "w") {
          ranges.push([48, 57], [65, 90], [97, 122]);
          chars["_"] = true;
          i += 2;
          continue;
        }
        if (nx === "s") { chars[" "] = true; chars["\t"] = true; i += 2; continue; }
        ch = nx;
        i += 2;
      } else {
        i += 1;
      }
      if (i + 1 < spec.length && spec[i] === "-") {
        var endCh = spec[i + 1];
        if (endCh === "\\" && i + 2 < spec.length) {
          endCh = spec[i + 2];
          i += 3;
        } else {
          i += 2;
        }
        var c1 = ch.charCodeAt(0);
        var c2 = endCh.charCodeAt(0);
        if (c1 > c2) { throw new Error("문자 범위 순서가 잘못되었습니다: " + ch + "-" + endCh); }
        ranges.push([c1, c2]);
      } else {
        chars[ch] = true;
      }
    }
    return function (c) {
      var hit = !!chars[c];
      if (!hit) {
        var code = c.charCodeAt(0);
        for (var r = 0; r < ranges.length; r++) {
          if (code >= ranges[r][0] && code <= ranges[r][1]) { hit = true; break; }
        }
      }
      return neg ? !hit : hit;
    };
  }

  function parseRegex(src) {
    if (typeof src !== "string" || src.length === 0) {
      throw new Error("정규식을 입력해 주세요.");
    }
    var i = 0;
    var len = src.length;

    function parseAlt() {
      var branches = [parseSeq()];
      while (i < len && src[i] === "|") {
        i++;
        branches.push(parseSeq());
      }
      return branches.length === 1 ? branches[0] : { t: "alt", branches: branches };
    }

    function parseSeq() {
      var items = [];
      while (i < len && src[i] !== ")" && src[i] !== "|") {
        items.push(parseQuant());
      }
      return items.length === 1 ? items[0] : { t: "seq", items: items };
    }

    function parseQuant() {
      var atom = parseAtom();
      if (i < len) {
        var c = src[i];
        if (c === "+" || c === "*" || c === "?") {
          i++;
          if (i < len && src[i] === "?") {
            throw new Error("비탐욕 수량자(" + c + "?)는 지원 범위에 없습니다.");
          }
          if (atom.t === "bol" || atom.t === "eol") {
            throw new Error("위치 앵커 뒤에는 수량자를 붙일 수 없습니다.");
          }
          return { t: "quant", op: c, body: atom };
        }
        if (c === "{") {
          var close = src.indexOf("}", i + 1);
          if (close === -1) { throw new Error("중괄호 { 가 닫히지 않았습니다."); }
          var inner = src.slice(i + 1, close);
          var m = /^(\d+)(,(\d*))?$/.exec(inner);
          if (!m) { throw new Error("잘못된 반복 범위 {" + inner + "} 입니다."); }
          var min = parseInt(m[1], 10);
          var hasComma = !!m[2];
          var max = hasComma ? (m[3] === "" ? Infinity : parseInt(m[3], 10)) : min;
          if (max < min || min > 20 || (max !== Infinity && max > 25)) {
            throw new Error("반복 횟수 범위를 확인해 주세요 (최대 25).");
          }
          i = close + 1;
          return { t: "repeat", min: min, max: max, body: atom };
        }
      }
      return atom;
    }

    function parseAtom() {
      var c = src[i];
      if (c === "^") { i++; return { t: "bol", label: "^" }; }
      if (c === "$") { i++; return { t: "eol", label: "$" }; }
      if (c === ".") { i++; return { t: "any", label: "." }; }
      if (c === "+" || c === "*" || c === "?" || c === "{") {
        throw new Error("수량자 '" + c + "' 앞에 대상 글자가 없습니다.");
      }
      if (c === "(") {
        i++;
        if (src[i] === "?") {
          if (src[i + 1] === ":") {
            i += 2;
          } else {
            throw new Error("전후방 탐색 (?" + (src[i + 1] || "") + ") 은 지원하지 않습니다.");
          }
        }
        var inner = parseAlt();
        if (i >= len || src[i] !== ")") {
          throw new Error("괄호 ( 가 닫히지 않았습니다.");
        }
        i++;
        return { t: "group", body: inner };
      }
      if (c === "[") {
        var start = i;
        i++;
        var neg = false;
        if (i < len && src[i] === "^") { neg = true; i++; }
        var spec = "";
        while (i < len && src[i] !== "]") {
          if (src[i] === "\\" && i + 1 < len) {
            spec += src[i] + src[i + 1];
            i += 2;
          } else {
            spec += src[i];
            i++;
          }
        }
        if (i >= len || src[i] !== "]") {
          throw new Error("문자 클래스 [ 가 닫히지 않았습니다.");
        }
        i++;
        var raw = src.slice(start, i);
        if (spec.length === 0) { throw new Error("빈 문자 클래스 [] 는 사용할 수 없습니다."); }
        return { t: "class", fn: makeCharClass(spec, neg), label: raw };
      }
      if (c === "\\") {
        if (i + 1 >= len) { throw new Error("끝에 단독 \\ 이 있습니다."); }
        var nx = src[i + 1];
        i += 2;
        if (nx >= "1" && nx <= "9") {
          throw new Error("역참조 \\" + nx + " 는 지원하지 않습니다.");
        }
        if (nx === "d") { return { t: "class", fn: makeCharClass("\\d", false), label: "\\d" }; }
        if (nx === "w") { return { t: "class", fn: makeCharClass("\\w", false), label: "\\w" }; }
        if (nx === "s") { return { t: "class", fn: makeCharClass("\\s", false), label: "\\s" }; }
        return { t: "char", ch: nx, label: "\\" + nx };
      }
      i++;
      return { t: "char", ch: c, label: "'" + c + "'" };
    }

    var ast = parseAlt();
    if (i < len) {
      throw new Error("짝이 맞지 않는 '" + src[i] + "' 가 있습니다.");
    }
    return ast;
  }

  function compile(src) {
    var ast = parseRegex(src);
    var prog = [];

    function emit(node, loopDepth) {
      if (!node) { return; }
      if (node.t === "bol") {
        prog.push({ op: "BOL", label: "^" });
      } else if (node.t === "eol") {
        prog.push({ op: "EOL", label: "$" });
      } else if (node.t === "any") {
        prog.push({ op: "ANY", label: "." });
      } else if (node.t === "char") {
        prog.push({ op: "CHAR", ch: node.ch, label: node.label });
      } else if (node.t === "class") {
        prog.push({ op: "CLASS", fn: node.fn, label: node.label });
      } else if (node.t === "group") {
        emit(node.body, loopDepth);
      } else if (node.t === "seq") {
        for (var k = 0; k < node.items.length; k++) {
          emit(node.items[k], loopDepth);
        }
      } else if (node.t === "alt") {
        var jmps = [];
        for (var b = 0; b < node.branches.length; b++) {
          if (b < node.branches.length - 1) {
            var spIdx = prog.length;
            prog.push({ op: "SPLIT", a: spIdx + 1, b: -1, desc: "선택지 " + (b + 2) + " 대기" });
            emit(node.branches[b], loopDepth);
            var jIdx = prog.length;
            prog.push({ op: "JMP", target: -1 });
            jmps.push(jIdx);
            prog[spIdx].b = prog.length;
          } else {
            emit(node.branches[b], loopDepth);
          }
        }
        var endAlt = prog.length;
        for (var j = 0; j < jmps.length; j++) {
          prog[jmps[j]].target = endAlt;
        }
      } else if (node.t === "quant") {
        if (node.op === "+") {
          var l1 = prog.length;
          emit(node.body, loopDepth + 1);
          var descPlus = loopDepth === 0 ? "바깥 + 탈출 대기" : "안쪽 + 탈출 대기";
          prog.push({ op: "SPLIT", a: l1, b: prog.length + 1, desc: descPlus });
        } else if (node.op === "*") {
          var sIdx = prog.length;
          prog.push({ op: "SPLIT", a: sIdx + 1, b: -1, desc: "* 탈출 대기" });
          emit(node.body, loopDepth + 1);
          prog.push({ op: "JMP", target: sIdx });
          prog[sIdx].b = prog.length;
        } else if (node.op === "?") {
          var qIdx = prog.length;
          prog.push({ op: "SPLIT", a: qIdx + 1, b: -1, desc: "? 건너뛰기 대기" });
          emit(node.body, loopDepth);
          prog[qIdx].b = prog.length;
        }
      } else if (node.t === "repeat") {
        for (var r = 0; r < node.min; r++) { emit(node.body, loopDepth); }
        if (node.max === Infinity) {
          emit({ t: "quant", op: "*", body: node.body }, loopDepth);
        } else {
          for (var opt = node.min; opt < node.max; opt++) {
            emit({ t: "quant", op: "?", body: node.body }, loopDepth);
          }
        }
      }
    }

    emit(ast, 0);
    prog.push({ op: "MATCH", label: "MATCH" });
    return { src: src, prog: prog };
  }

  /* =========================================================
     2. Backtracking NFA VM (exact step & backtrack counts)
     ========================================================= */
  function runBacktrack(srcOrCompiled, input, opts) {
    opts = opts || {};
    var maxSteps = opts.maxSteps || 50000;
    var wantTrace = !!opts.trace;
    var traceLimit = opts.traceLimit || 400;
    var compiled;
    try {
      compiled = typeof srcOrCompiled === "string" ? compile(srcOrCompiled) : srcOrCompiled;
    } catch (e) {
      return { ok: false, error: e.message || "정규식 오류", checks: 0, backtracks: 0, matched: false, aborted: false, trace: [] };
    }

    var prog = compiled.prog;
    var len = input.length;
    var pc = 0;
    var pos = 0;
    var stack = [];
    var checks = 0;
    var backtracks = 0;
    var matched = false;
    var aborted = false;
    var trace = [];
    var eolAtEndHits = 0;
    var guardOps = 0;
    var maxOps = maxSteps * 6;

    function snapStack() {
      var out = [];
      var start = Math.max(0, stack.length - 6);
      for (var k = stack.length - 1; k >= start; k--) {
        out.push({ pc: stack[k].pc, pos: stack[k].pos, desc: stack[k].desc });
      }
      return out;
    }

    if (wantTrace) {
      trace.push({
        step: 0,
        pos: 0,
        pc: 0,
        label: prog[0] ? prog[0].label : "",
        ok: true,
        kind: "start",
        backtracks: 0,
        stackLen: 0,
        stack: [],
        eolHits: 0,
        msg: "시작: 0번 칸 " + (len > 0 ? "'" + input[0] + "'" : "(빈 입력)") + " 앞에서 매칭을 시작합니다."
      });
    }

    while (true) {
      guardOps++;
      if (guardOps > maxOps || stack.length > 8000) {
        aborted = true;
        break;
      }
      var inst = prog[pc];
      if (!inst) { break; }

      if (inst.op === "MATCH") {
        matched = true;
        break;
      }
      if (inst.op === "JMP") {
        pc = inst.target;
        continue;
      }
      if (inst.op === "SPLIT") {
        stack.push({ pc: inst.b, pos: pos, desc: inst.desc || "갈림길 대기" });
        pc = inst.a;
        continue;
      }

      if (checks >= maxSteps) {
        aborted = true;
        break;
      }

      checks++;
      var curPos = pos;
      var curPc = pc;
      var passed = false;

      if (inst.op === "BOL") {
        passed = (pos === 0);
      } else if (inst.op === "EOL") {
        if (pos === len - 1 && input[len - 1] === "!") {
          eolAtEndHits++;
        }
        passed = (pos === len);
      } else if (inst.op === "ANY") {
        passed = (pos < len);
        if (passed) { pos++; }
      } else if (inst.op === "CHAR") {
        passed = (pos < len && input[pos] === inst.ch);
        if (passed) { pos++; }
      } else if (inst.op === "CLASS") {
        passed = (pos < len && inst.fn(input[pos]));
        if (passed) { pos++; }
      }

      if (passed) {
        pc++;
        var willMatch = (prog[pc] && prog[pc].op === "MATCH");
        if (wantTrace && trace.length <= traceLimit) {
          var chShown = curPos < len ? "'" + input[curPos] + "'" : "끝";
          var okMsg = inst.op === "BOL"
            ? "0번 위치 시작(^) 통과."
            : inst.op === "EOL"
              ? "문자열 끝($) 일치 — 매칭 성공."
              : curPos + "번 칸 " + chShown + " 가 " + inst.label + " 에 일치 → " + pos + "번 칸으로 전진.";
          trace.push({
            step: checks,
            pos: curPos,
            nextPos: pos,
            pc: curPc,
            label: inst.label,
            ok: true,
            kind: willMatch ? "match" : "ok",
            backtracks: backtracks,
            stackLen: stack.length,
            stack: snapStack(),
            eolHits: eolAtEndHits,
            msg: okMsg
          });
        }
        if (willMatch) {
          matched = true;
          break;
        }
      } else {
        if (stack.length > 0) {
          var saved = stack.pop();
          backtracks++;
          var failCh = curPos < len ? "'" + input[curPos] + "'" : "끝";
          if (wantTrace && trace.length <= traceLimit) {
            trace.push({
              step: checks,
              pos: curPos,
              nextPos: saved.pos,
              pc: curPc,
              label: inst.label,
              ok: false,
              kind: "fail-bt",
              btPos: saved.pos,
              btDesc: saved.desc,
              backtracks: backtracks,
              stackLen: stack.length,
              stack: snapStack(),
              eolHits: eolAtEndHits,
              msg: curPos + "번 칸 " + failCh + " 에서 " + inst.label + " 실패 → 스택 꺼내 " + saved.pos + "번 칸(" + saved.desc + ")으로 되돌아감."
            });
          }
          pc = saved.pc;
          pos = saved.pos;
        } else {
          var endCh = curPos < len ? "'" + input[curPos] + "'" : "끝";
          if (wantTrace && trace.length <= traceLimit) {
            trace.push({
              step: checks,
              pos: curPos,
              nextPos: curPos,
              pc: curPc,
              label: inst.label,
              ok: false,
              kind: "fail-end",
              backtracks: backtracks,
              stackLen: 0,
              stack: [],
              eolHits: eolAtEndHits,
              msg: curPos + "번 칸 " + endCh + " 에서 " + inst.label + " 실패 — 스택이 비어 불일치로 종료."
            });
          }
          break;
        }
      }
    }

    return {
      ok: true,
      error: "",
      checks: checks,
      backtracks: backtracks,
      matched: matched,
      aborted: aborted,
      trace: trace
    };
  }

  /* =========================================================
     3. Thompson State-Set NFA (O(n * m), zero backtracking)
     ========================================================= */
  function runThompson(srcOrCompiled, input) {
    var compiled;
    try {
      compiled = typeof srcOrCompiled === "string" ? compile(srcOrCompiled) : srcOrCompiled;
    } catch (e) {
      return { ok: false, error: e.message || "정규식 오류", stateOps: 0, maxStates: 0, matched: false };
    }

    var prog = compiled.prog;
    var len = input.length;

    function addClosure(list, visited, pc, pos) {
      if (visited[pc]) { return; }
      visited[pc] = true;
      var inst = prog[pc];
      if (!inst) { return; }
      if (inst.op === "SPLIT") {
        addClosure(list, visited, inst.a, pos);
        addClosure(list, visited, inst.b, pos);
      } else if (inst.op === "JMP") {
        addClosure(list, visited, inst.target, pos);
      } else if (inst.op === "BOL") {
        if (pos === 0) { addClosure(list, visited, pc + 1, pos); }
      } else if (inst.op === "EOL") {
        if (pos === len) { addClosure(list, visited, pc + 1, pos); }
      } else {
        list.push(pc);
      }
    }

    var curr = [];
    addClosure(curr, {}, 0, 0);
    var stateOps = 0;
    var maxStates = curr.length;

    for (var pos = 0; pos < len; pos++) {
      var next = [];
      var vis = {};
      var ch = input[pos];
      for (var k = 0; k < curr.length; k++) {
        var pc = curr[k];
        var inst = prog[pc];
        if (!inst || inst.op === "MATCH") { continue; }
        stateOps++;
        var hit = false;
        if (inst.op === "ANY") { hit = true; }
        else if (inst.op === "CHAR") { hit = (ch === inst.ch); }
        else if (inst.op === "CLASS") { hit = inst.fn(ch); }
        if (hit) {
          addClosure(next, vis, pc + 1, pos + 1);
        }
      }
      curr = next;
      if (curr.length > maxStates) { maxStates = curr.length; }
      if (curr.length === 0) { break; }
    }

    var matched = false;
    for (var m = 0; m < curr.length; m++) {
      if (prog[curr[m]] && prog[curr[m]].op === "MATCH") { matched = true; break; }
    }

    return {
      ok: true,
      error: "",
      stateOps: stateOps,
      maxStates: maxStates,
      backtracks: 0,
      matched: matched
    };
  }

  function classifyResult(res) {
    if (!res.ok) { return { label: "문법 확인", cls: "badge-red", tone: "red" }; }
    if (res.aborted || res.backtracks >= 200) { return { label: "폭발 위험", cls: "badge-red", tone: "red" }; }
    if (res.backtracks >= 30) { return { label: "주의 필요", cls: "badge-amber", tone: "amber" }; }
    return { label: "선형 안전", cls: "badge-green", tone: "green" };
  }

  /* =========================================================
     4. Shared Domain Data (all fictional incident data)
     ========================================================= */
  var DATA = {
    BAD_RE: "^([a-z0-9]+\\.?)+@[a-z]+\\.[a-z]+$",
    GOOD_RE: "^[a-z0-9]+(\\.[a-z0-9]+)*@[a-z]+\\.[a-z]+$",
    SIMPLE_RE: "^(a+)+$",
    VALID_EMAIL: "minsu.kim@marubook.kr",
    INCIDENT_EVENTS: [
      {
        time: "03:17:04",
        tag: "03:17 경보",
        cpu: "100%",
        cpuVal: 1.0,
        req: "1건",
        reqSub: "평소 초당 42건 · 새벽 트래픽 거의 없음",
        dur: "00분",
        durSub: "03:17 장애 시작",
        log: "[ALERT] signup-api-01 cpu=100% healthcheck timeout (5000ms)",
        note: "트래픽 급증이 아니었습니다. 새벽 3시 17분, 가입 API에 들어온 요청은 단 1건뿐이었습니다.",
        ok: false
      },
      {
        time: "03:24:10",
        tag: "03:24 로그",
        cpu: "100%",
        cpuVal: 1.0,
        req: "4건",
        reqSub: "첫 1건 지연 → 클라이언트 재시도 3건 누적",
        dur: "07분",
        durSub: "당직자 서도현 호출 · 로그 확인",
        log: "[WARN] POST /api/signup pending=412s body.email.len=28 (retry x3)",
        note: "응답이 412초째 묶여 있던 요청의 이메일 입력란에는 @ 없이 28글자가 들어 있었습니다.",
        ok: false
      },
      {
        time: "03:38:45",
        tag: "03:38 범인",
        cpu: "100%",
        cpuVal: 1.0,
        req: "4건",
        reqSub: "단일 이벤트 루프가 정규식 한 줄에서 정지",
        dur: "21분",
        durSub: "signup-validator.js 14번 줄 로컬 재현",
        log: "[TRACE] blocked in signup-validator.js:14 isValidEmail() RegExp.test",
        note: "DB도, 외부 API도 아니었습니다. 이메일 형식을 검사하는 정규식 한 줄이 CPU를 독점했습니다.",
        ok: false
      },
      {
        time: "03:49:12",
        tag: "03:49 복구",
        cpu: "6%",
        cpuVal: 0.06,
        req: "42/s",
        reqSub: "정상 트래픽 즉시 회복",
        dur: "32분",
        durSub: "03:17 ~ 03:49 (핫픽스 #418 배포)",
        log: "[OK] hotfix #418 deployed (regex fixed + maxLen=254) cpu=6%",
        note: "수량자 겹침을 풀고 입력 길이 제한 254자를 추가하자 배포 직후 CPU가 6%로 내려왔습니다.",
        ok: true
      }
    ],
    PRESETS: [
      { name: "이메일 사고식", pattern: "^([a-z0-9]+\\.?)+@[a-z]+\\.[a-z]+$", input: "aaaaaaaaaa!" },
      { name: "중첩 반복", pattern: "^(a+)+$", input: "aaaaaaaaaa!" },
      { name: "겹치는 선택지", pattern: "^(a|aa)+$", input: "aaaaaaaaaaaa!" },
      { name: "URL 슬러그", pattern: "^/([a-z0-9]+-?)+/$", input: "/aaaaaaaaaa!" },
      { name: "안전한 이메일", pattern: "^[a-z0-9]+(\\.[a-z0-9]+)*@[a-z]+\\.[a-z]+$", input: "aaaaaaaaaa!" }
    ],
    DANGER_PATTERNS: [
      {
        tab: "1 · 겹친 반복",
        title: "반복 수량자(+) 안에 또 반복(+)이 들어 있는 모양",
        pattern: "^(a+)+$",
        highlight: "(a+)+",
        goodInput: "aaaaaaaa",
        badInput: "aaaaaaaa!",
        lesson: "반복 안에 반복을 넣으면 같은 글자를 쪼개는 경우의 수가 2의 거듭제곱으로 뜁니다."
      },
      {
        tab: "2 · 겹치는 선택지",
        title: "선택지(|) 둘이 같은 글자를 겹쳐 먹는 모양",
        pattern: "^(a|aa)+$",
        highlight: "(a|aa)+",
        goodInput: "aaaaaaaa",
        badInput: "aaaaaaaa!",
        lesson: "a 한 개로 먹을지 두 개로 먹을지 갈림길이 매 칸 생겨 피보나치 수열로 폭발합니다."
      },
      {
        tab: "3 · 끝이 안 맞을 때",
        title: "정상 입력에서는 빠르다가 끝 한 글자가 틀릴 때 터지는 모양",
        pattern: "^([a-z0-9]+\\.?)+@[a-z]+\\.[a-z]+$",
        highlight: "([a-z0-9]+\\.?)+",
        goodInput: "aaaaaaaaaa@a.kr",
        badInput: "aaaaaaaaaa!",
        lesson: "성공하는 단위 테스트만 통과하면 배포 전까지 폭발이 완벽히 숨어 있습니다."
      }
    ],
    DEFENSES: [
      {
        badge: "실행 전",
        title: "1겹 · 입력 길이 제한",
        short: "정규식 전에 254자 차단",
        code: [
          "export function isValidEmail(raw) {",
          "  const email = raw.trim().toLowerCase();",
          "  if (email.length === 0 || email.length > 254) {",
          "    return false; // 정규식 진입 전에 즉시 차단",
          "  }",
          "  return EMAIL_RE.test(email);",
          "}"
        ],
        impactTitle: "28글자 사고 입력이 들어오면?",
        impactBody: "수만 자짜리 악의적 요청은 즉시 막아 줍니다. 하지만 28글자처럼 정상 이메일보다 짧은 입력은 통과하므로, 1겹만으로는 부족하고 정규식 수정과 2·3겹이 함께 있어야 합니다."
      },
      {
        badge: "실행 중",
        title: "2겹 · 시간·단계 상한",
        short: "긴 검사도 밀리초 단위로 끊기",
        code: [
          "// 1) 선형 시간 엔진(RE2 계열)으로 교체하거나",
          "// 2) 엔진이 지원하는 실행 시간 상한(timeout) 설정",
          "const result = safeMatch(EMAIL_RE, email, {",
          "  maxSteps: 50000,   // 단계 상한 초과 시 즉시 중단",
          "  timeoutMs: 20      // 이벤트 루프 독점 방지",
          "});"
        ],
        impactTitle: "28글자 사고 입력이 들어오면?",
        impactBody: "설령 위험한 정규식이 코드에 남아 있더라도 20ms·50,000단계에서 강제 중단됩니다. 요청 1건이 서버 전체 CPU를 32분간 묶는 연쇄 장애를 원천 차단합니다."
      },
      {
        badge: "배포 전",
        title: "3겹 · 배포 전 정적·실패 검사",
        short: "중첩 수량자 린트 + 실패 입력 테스트",
        code: [
          "// CI 단위 테스트에 '끝이 안 맞는 긴 입력'을 필수 추가",
          "test('실패 입력도 5ms 안에 끝나야 한다', () => {",
          "  const t0 = performance.now();",
          "  expect(isValidEmail('a'.repeat(25) + '!')).toBe(false);",
          "  expect(performance.now() - t0).toBeLessThan(5);",
          "});"
        ],
        impactTitle: "28글자 사고 입력이 들어오면?",
        impactBody: "배포 전 CI 단계에서 바로 실패로 잡힙니다. 정적 린트 규칙으로 중첩 수량자를 경고하고, 끝이 안 맞는 25자 실패 테스트를 함께 돌려 사고가 운영 서버에 닿지 않게 합니다."
      }
    ],
    CHECKLIST: [
      { title: "반복 안에 반복이 들어 있는가", bad: "([a-z]+)+", good: "[a-z]+" },
      { title: "선택지 둘이 같은 글자를 먹는가", bad: "(a|aa)+", good: "a+" },
      { title: "구분자가 선택(?)이라 덩어리가 붙는가", bad: "(\\w+\\.?)+", good: "\\w+(\\.\\w+)*" },
      { title: "정규식 앞에 입력 길이 제한이 있는가", bad: "re.test(raw)", good: "raw.length <= 254 && re.test(raw)" },
      { title: "테스트에 끝이 안 맞는 긴 입력이 있는가", bad: "정상 케이스만 테스트", good: "'a'.repeat(25) + '!' 5ms 이내 검증" }
    ]
  };

  /* =========================================================
     5. Common Probe / Layout Verification Helpers
     ========================================================= */
  function checkOverflow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function hasDirectText(el) {
    for (var k = 0; k < el.childNodes.length; k++) {
      var n = el.childNodes[k];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function smallFontCount() {
    var root = document.querySelector(".slide-root") || document.body;
    var els = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(".ed-chrome, .ed-lineno, .ed-status")) { continue; }
      if (!hasDirectText(el)) { continue; }
      var cs = global.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) { continue; }
      var fs = parseFloat(cs.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function overlapCount(selector) {
    var nodes = document.querySelectorAll(selector);
    var rects = [];
    for (var i = 0; i < nodes.length; i++) {
      var cs = global.getComputedStyle(nodes[i]);
      if (cs.display === "none" || cs.visibility === "hidden") { continue; }
      var r = nodes[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    var overlaps = 0;
    for (var a = 0; a < rects.length; a++) {
      for (var b = a + 1; b < rects.length; b++) {
        var ox = Math.min(rects[a].right, rects[b].right) - Math.max(rects[a].left, rects[b].left);
        var oy = Math.min(rects[a].bottom, rects[b].bottom) - Math.max(rects[a].top, rects[b].top);
        if (ox > 2 && oy > 2) { overlaps++; }
      }
    }
    return overlaps;
  }

  function buildSeedList() {
    var out = [];
    for (var i = 0; i < DATA.PRESETS.length; i++) {
      var p = DATA.PRESETS[i];
      var r = runBacktrack(p.pattern, p.input, { maxSteps: 50000 });
      var c = classifyResult(r);
      out.push({
        id: "seed-" + i,
        pattern: p.pattern,
        input: p.input,
        checks: r.checks,
        backtracks: r.backtracks,
        aborted: r.aborted,
        matched: r.matched,
        verdict: c.label,
        tone: c.tone
      });
    }
    return out;
  }

  global.shGet = shGet;
  global.shSet = shSet;
  global.shDel = shDel;
  global.R71 = {
    DATA: DATA,
    fmt: fmt,
    compile: compile,
    runBacktrack: runBacktrack,
    runThompson: runThompson,
    classifyResult: classifyResult,
    buildSeedList: buildSeedList,
    checkOverflow: checkOverflow,
    smallFontCount: smallFontCount,
    overlapCount: overlapCount
  };
})(window);
