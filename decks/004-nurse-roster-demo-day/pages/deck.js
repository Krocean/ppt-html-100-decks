/* 덱 004: 번표, 데모데이 3분 피칭 — 공통 자료 · 풀이기 · 근무표 · 3분 시계 · 검사 도우미 */
(function (window, document) {
  'use strict';

  var B4 = window.B4 = {};

  B4.NAMES = [
    '강다온', '권새봄', '남하율', '도예린', '류지안', '문서하',
    '변가은', '서도윤', '양시우', '임나래', '차윤슬', '한이든'
  ];

  B4.ROSTER0 = [
    'ODEEOEEENNOODEODEEONNOODEODD',
    'NNNOOOEEOODDEEEODEEOOEEOEENN',
    'DDEODEODEONNOODDDDOODNNOOEEO',
    'OODNNNOODDDDOOENNOOEEEEEODDE',
    'ODDEEOODDDDONNNOOODDDDONNOOD',
    'DOEEODNNOOEEODDEONNNOODDDDEO',
    'NNOOODDODEEODDEOEEODDODEONNN',
    'EODDDODNNNOODDOEEODENNOODDDO',
    'OENNNOODEEOEEONNOOEEODEODEOE',
    'EOODEEEEOONNOODDODDDEONNOOEE',
    'DEOOENNOODEEEEOENNNOODDEEOOD',
    'EEODDDDOEEODNNOODDEOEEODNNOO'
  ];

  B4.RULES = [
    '하루에 데이 3 · 이브닝 3 · 나이트 2명',
    '나이트 다음 날은 나이트 아니면 휴무',
    '이브닝 다음 날 데이는 없음',
    '이어서 일하는 날은 5일까지',
    '나이트는 이어서 3일, 4주에 5번까지',
    '4주에 휴무 9일 이상(휴가 포함)'
  ];

  /* 1장 손으로 고친 표의 세 층: [일(1~28), nA, nB] */
  B4.DRAFT = [
    [[14, 5, 9], [18, 1, 2], [22, 1, 8], [25, 1, 8], [26, 7, 9], [27, 3, 4], [28, 2, 6]],
    [[4, 2, 4], [6, 7, 10], [12, 4, 5], [19, 4, 11], [23, 7, 10]],
    [[7, 1, 6], [16, 0, 10], [17, 4, 11], [24, 2, 4]]
  ];

  B4.PLAN = { 1: 0, 2: 40, 3: 140 };
  B4.DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  B4.SHIFT_NAME = { D: '데이', E: '이브닝', N: '나이트' };
  B4.SHIFT_SUBJ = { D: '데이가', E: '이브닝이', N: '나이트가' };

  B4.dayLabel = function (day) {
    return day + '일(' + B4.DAYS[(day - 1) % 7] + ')';
  };

  B4.baseGrid = function () {
    return B4.ROSTER0.map(function (r) { return r.split(''); });
  };

  B4.draftGrid = function (step) {
    var g = B4.baseGrid(), L, i, sw, d, t;
    for (L = step; L < B4.DRAFT.length; L++) {
      for (i = 0; i < B4.DRAFT[L].length; i++) {
        sw = B4.DRAFT[L][i];
        d = sw[0] - 1;
        t = g[sw[1]][d];
        g[sw[1]][d] = g[sw[2]][d];
        g[sw[2]][d] = t;
      }
    }
    return g;
  };

  function fnv(str) {
    var h = 0x811c9dc5, i;
    for (i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  B4.fnv = fnv;

  B4.sig = function (grid) {
    var lines = [], i;
    for (i = 0; i < grid.length; i++) {
      lines.push(typeof grid[i] === 'string' ? grid[i] : grid[i].join(''));
    }
    return fnv(lines.join('|'));
  };

  function key(n, d) { return n * 100 + d; }
  B4.key = key;

  function offsOf(row) {
    var o = 0, d;
    for (d = 0; d < 28; d++) { if (row[d] === 'O') { o++; } }
    return o;
  }
  B4.offsOf = offsOf;

  function rowRules(row) {
    var c = [0, 0, 0, 0, 0], run = 0, nrun = 0, offs = 0, nights = 0, d, a, b;
    for (d = 0; d < 28; d++) {
      a = row[d]; b = d + 1 < 28 ? row[d + 1] : '';
      if (a === 'O') { offs++; run = 0; } else { run++; if (run === 6) { c[2]++; } }
      if (a === 'N') { nights++; nrun++; if (nrun === 4) { c[3]++; } } else { nrun = 0; }
      if (a === 'N' && (b === 'D' || b === 'E')) { c[0]++; }
      if (a === 'E' && b === 'D') { c[1]++; }
    }
    if (nights > 5) { c[3]++; }
    if (offs < 9) { c[4]++; }
    return c;
  }
  B4.rowRules = rowRules;

  function rowBad(row) {
    var c = rowRules(row);
    return c[0] + c[1] + c[2] + c[3] + c[4];
  }
  B4.rowBad = rowBad;

  B4.violations = function (grid) {
    var v = [0, 0, 0, 0, 0, 0], d, n, cD, cE, cN, r, k;
    for (d = 0; d < 28; d++) {
      cD = 0; cE = 0; cN = 0;
      for (n = 0; n < 12; n++) {
        if (grid[n][d] === 'D') { cD++; }
        else if (grid[n][d] === 'E') { cE++; }
        else if (grid[n][d] === 'N') { cN++; }
      }
      if (cD < 3) { v[0] += 3 - cD; }
      if (cE < 3) { v[0] += 3 - cE; }
      if (cN < 2) { v[0] += 2 - cN; }
    }
    for (n = 0; n < 12; n++) {
      r = rowRules(grid[n]);
      for (k = 0; k < 5; k++) { v[k + 1] += r[k]; }
    }
    return v;
  };

  B4.violSum = function (grid) {
    var v = B4.violations(grid);
    return v[0] + v[1] + v[2] + v[3] + v[4] + v[5];
  };

  function repair(G, P, left, touched, n0) {
    var r = -1, i, d, k, a, b;
    for (i = 0; i < touched.length; i++) {
      if (rowBad(G[touched[i]]) && (r < 0 || touched[i] < r)) { r = touched[i]; }
    }
    if (r < 0) { return true; }
    if (left === 0) { return false; }
    for (d = 0; d < 28; d++) {
      if (P[key(r, d)]) { continue; }
      for (k = 0; k < 12; k++) {
        if (k === r || k === n0 || P[key(k, d)]) { continue; }
        a = G[r][d]; b = G[k][d];
        if (a === b) { continue; }
        G[r][d] = b; G[k][d] = a;
        if (repair(G, P, left - 1, touched.indexOf(k) < 0 ? touched.concat([k]) : touched, n0)) {
          return true;
        }
        G[r][d] = a; G[k][d] = b;
      }
    }
    return false;
  }

  B4.solve = function (G0, pins, n0, d0) {
    var s0 = G0[n0][d0], G, P = {}, cands = [], m, depth, i;
    for (i in pins) { if (Object.prototype.hasOwnProperty.call(pins, i)) { P[i] = 1; } }
    if (P[key(n0, d0)]) { return { ok: false, why: 'dup' }; }
    G = G0.map(function (r) { return r.slice(); });
    if (s0 === 'O') { P[key(n0, d0)] = 1; return { ok: true, why: '', grid: G, pins: P, depth: 0 }; }
    for (m = 0; m < 12; m++) {
      if (G0[m][d0] === 'O' && !P[key(m, d0)]) { cands.push(m); }
    }
    if (!cands.length) { return { ok: false, why: 'full' }; }
    cands.sort(function (a, b) { return offsOf(G0[b]) - offsOf(G0[a]) || a - b; });
    P[key(n0, d0)] = 1;
    for (depth = 1; depth <= 3; depth++) {
      for (i = 0; i < cands.length; i++) {
        m = cands[i]; G[n0][d0] = 'O'; G[m][d0] = s0;
        if (repair(G, P, depth - 1, [m], n0)) {
          return { ok: true, why: '', grid: G, pins: P, depth: depth };
        }
        G[n0][d0] = s0; G[m][d0] = 'O';
      }
    }
    return { ok: false, why: 'rules' };
  };

  B4.diff = function (A, B) {
    var out = [], n, d;
    for (n = 0; n < 12; n++) {
      for (d = 0; d < 28; d++) {
        if (A[n][d] !== B[n][d]) { out.push([n, d + 1]); }
      }
    }
    return out;
  };

  B4.whoFromDiff = function (moved, reqN) {
    var seen = {}, out = [], i, n;
    for (i = 0; i < moved.length; i++) {
      n = moved[i][0];
      if (n !== reqN && !seen[n]) { seen[n] = 1; out.push(n); }
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  };

  B4.chips = function (A, B) {
    var out = [], shifts = ['D', 'E', 'N'], d, si, sh, lost, gained, n, k;
    for (d = 0; d < 28; d++) {
      for (si = 0; si < 3; si++) {
        sh = shifts[si]; lost = []; gained = [];
        for (n = 0; n < 12; n++) {
          if (A[n][d] === sh && B[n][d] !== sh) { lost.push(n); }
          if (A[n][d] !== sh && B[n][d] === sh) { gained.push(n); }
        }
        for (k = 0; k < lost.length && k < gained.length; k++) {
          out.push([d + 1, sh, lost[k], gained[k]]);
        }
      }
    }
    return out;
  };

  B4.fold = function (reqs) {
    var g = B4.baseGrid(), p = {}, okReqs = [], prev = null, lastRes = null, lastReq = null, i, item, n, day, res;
    if (reqs && reqs.length) {
      for (i = 0; i < reqs.length; i++) {
        item = reqs[i];
        n = Number(item[0]); day = Number(item[1]);
        if (!(n >= 0 && n <= 11 && n === Math.floor(n) && day >= 1 && day <= 28 && day === Math.floor(day))) {
          break;
        }
        res = B4.solve(g, p, n, day - 1);
        if (!res.ok) { break; }
        prev = g;
        g = res.grid;
        p = res.pins;
        okReqs.push([n, day]);
        lastRes = res;
        lastReq = [n, day];
      }
    }
    return { grid: g, pins: p, reqs: okReqs, prev: prev, lastRes: lastRes, lastReq: lastReq };
  };

  B4.checkAll = function () {
    var G0 = B4.baseGrid(), ok = 0, fail = 0, viol = 0, maxD = 0, counts = {}, sigs = [], n, d, res, m, keys, mStr;
    for (n = 0; n < 12; n++) {
      for (d = 0; d < 28; d++) {
        res = B4.solve(G0, {}, n, d);
        if (res.ok) {
          ok++;
          viol += B4.violSum(res.grid);
          if (res.depth > maxD) { maxD = res.depth; }
          m = B4.diff(G0, res.grid).length;
          counts[m] = (counts[m] || 0) + 1;
          sigs.push(B4.sig(res.grid));
        } else {
          fail++;
        }
      }
    }
    keys = Object.keys(counts).map(Number).sort(function (a, b) { return a - b; });
    mStr = keys.map(function (k) { return k + ':' + counts[k]; }).join(',');
    return 'ok=' + ok + ';fail=' + fail + ';viol=' + viol + ';moved=' + mStr + ';depth=' + maxD + ';sig=' + fnv(sigs.join(','));
  };

  /* ---------- 근무표 DOM (1회 생성, 재사용) ---------- */
  B4.board = function (el, opt) {
    var skin = opt && opt.skin === 'paper' ? 'paper' : 'dark';
    var prefix = (opt && opt.prefix) || (skin === 'paper' ? 'p' : 'c');
    var cells = [], chips = [], offs = [], foots = [], d, n, day, wk, hd, cell, chip, f, o;

    el.textContent = '';
    el.className = 'board ' + skin;

    hd = document.createElement('div');
    hd.className = 'b-hd b-hd-nm';
    hd.textContent = '간호사';
    el.appendChild(hd);

    for (d = 0; d < 28; d++) {
      day = d + 1;
      wk = (d % 7) >= 5;
      hd = document.createElement('div');
      hd.className = 'b-wk' + (wk ? ' wknd' : '');
      hd.style.gridColumn = String(d + 2);
      hd.style.gridRow = '1';
      hd.textContent = B4.DAYS[d % 7];
      el.appendChild(hd);
    }

    hd = document.createElement('div');
    hd.className = 'b-hd b-hd-off';
    hd.textContent = '휴무';
    el.appendChild(hd);

    for (d = 0; d < 28; d++) {
      day = d + 1;
      wk = (d % 7) >= 5;
      hd = document.createElement('div');
      hd.className = 'b-dy' + (wk ? ' wknd' : '');
      hd.style.gridColumn = String(d + 2);
      hd.style.gridRow = '2';
      hd.textContent = String(day);
      el.appendChild(hd);
    }

    for (n = 0; n < 12; n++) {
      cells[n] = [];
      chips[n] = [];
      hd = document.createElement('div');
      hd.className = 'b-nm';
      hd.style.gridColumn = '1';
      hd.style.gridRow = String(n + 3);
      hd.textContent = B4.NAMES[n];
      el.appendChild(hd);

      for (d = 0; d < 28; d++) {
        day = d + 1;
        wk = (d % 7) >= 5;
        if (skin === 'dark') {
          cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'cell' + (wk ? ' wknd' : '');
          cell.setAttribute('data-n', String(n));
          cell.setAttribute('data-day', String(day));
          chip = document.createElement('span');
          chip.className = 'chip';
          cell.appendChild(chip);
          chips[n][d] = chip;
        } else {
          cell = document.createElement('div');
          cell.className = 'pcell' + (wk ? ' wknd' : '');
        }
        cell.id = prefix + '-' + n + '-' + day;
        cell.style.gridColumn = String(d + 2);
        cell.style.gridRow = String(n + 3);
        el.appendChild(cell);
        cells[n][d] = cell;
      }

      o = document.createElement('div');
      o.className = 'b-off';
      o.id = 'o-' + n;
      o.style.gridColumn = '30';
      o.style.gridRow = String(n + 3);
      el.appendChild(o);
      offs[n] = o;
    }

    hd = document.createElement('div');
    hd.className = 'b-ft';
    hd.style.gridColumn = '1';
    hd.style.gridRow = '15';
    hd.textContent = '하루 근무';
    el.appendChild(hd);

    for (d = 0; d < 28; d++) {
      day = d + 1;
      wk = (d % 7) >= 5;
      f = document.createElement('div');
      f.className = 'b-fnum' + (wk ? ' wknd' : '');
      f.id = 'f-' + day;
      f.style.gridColumn = String(d + 2);
      f.style.gridRow = '15';
      el.appendChild(f);
      foots[d] = f;
    }

    hd = document.createElement('div');
    hd.className = 'b-fend';
    hd.style.gridColumn = '30';
    hd.style.gridRow = '15';
    el.appendChild(hd);

    return { el: el, cells: cells, chips: chips, offs: offs, foots: foots };
  };

  /* ---------- 장 사이 저장소 (deck-rules 3절 나) ---------- */
  var NS = 'd004.', mem = {};
  function shGet(k, d) {
    var r = lsRead(k);
    if (r.ok) { return r.v !== null ? r.v : d; }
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
  function lsRead(k) {
    var raw;
    try { raw = localStorage.getItem(NS + k); } catch (e) { return { ok: false, v: null }; }
    if (raw === null) { return { ok: true, v: null }; }
    try { return { ok: true, v: JSON.parse(raw) }; } catch (e2) { return { ok: true, v: null }; }
  }
  B4.shGet = shGet; B4.shSet = shSet; B4.shDel = shDel; B4.lsRead = lsRead;

  /* ---------- 3분 시계 (세 장 공통) ---------- */
  var C = {
    t0: null,
    src: 'none',
    frozen: null,
    armed: false,
    jumped: 0,
    held: 0,
    seen3: 0,
    again: false
  };
  var slideNum = 1, everShown = false, againTimer = 0;
  var prevClockText = '', prevClockPhase = '', prevClockLabel = '';

  function rawLeft(isPreload) {
    if (C.frozen !== null) { return Math.max(0, Math.min(180, C.frozen)); }
    if (isPreload) { return Math.max(0, 180 - (B4.PLAN[slideNum] || 0)); }
    if (C.t0 !== null) { return Math.max(0, Math.min(180, 180 - (Date.now() - C.t0) / 1000)); }
    return 180;
  }

  function calcState(isPreload) {
    var left = rawLeft(isPreload);
    var phase;
    if (C.frozen !== null) {
      phase = left > 30 ? 'run' : (left > 15 ? 'warn' : (left > 0 ? 'danger' : 'over'));
    } else if (isPreload) {
      phase = slideNum === 1 ? 'idle' : 'run';
    } else if (C.t0 === null) {
      phase = 'idle';
    } else {
      phase = left > 30 ? 'run' : (left > 15 ? 'warn' : (left > 0 ? 'danger' : 'over'));
    }
    var s = Math.ceil(left);
    if (s < 0) { s = 0; }
    var mm = Math.floor(s / 60), ss = s % 60;
    var text = mm + ':' + (ss < 10 ? '0' + ss : '' + ss);
    var note = (phase === 'warn' && (slideNum === 1 || slideNum === 2) && C.armed && !C.held && !C.seen3) ? 1 : 0;
    return { left: left, ceil: s, text: text, phase: phase, note: note };
  }

  function drawAside(st) {
    var aside = document.getElementById('aside');
    if (!aside) { return; }
    if (slideNum === 3) {
      var badge = document.getElementById('asideBadge');
      if (!badge) { return; }
      if (C.again) {
        badge.className = 'aside-again';
        badge.textContent = '한 번 더 누르면 3:00으로 되돌립니다';
        badge.style.display = 'inline-flex';
      } else if (C.jumped) {
        badge.className = 'aside-badge';
        badge.textContent = '2분 45초에 덱이 스스로 넘어왔습니다';
        badge.style.display = 'inline-flex';
      } else {
        badge.className = '';
        badge.textContent = '';
        badge.style.display = 'none';
      }
      return;
    }
    var sDef = document.getElementById('asideDef');
    var sNote = document.getElementById('asideNote');
    var sAgain = document.getElementById('asideAgain');
    var noteT = document.getElementById('noteT');
    var mode = C.again ? 'again' : (st.note ? 'note' : 'def');
    if (sDef) { sDef.className = 'aside-slot aside-def' + (mode === 'def' ? ' on' : ''); }
    if (sNote) { sNote.className = 'aside-slot' + (mode === 'note' ? ' on' : ''); }
    if (sAgain) { sAgain.className = 'aside-slot aside-again' + (mode === 'again' ? ' on' : ''); }
    if (noteT) {
      noteT.textContent = st.note ? (Math.max(1, st.ceil - 15) + '초 뒤 요청 장으로 넘어갑니다') : '';
    }
  }

  function drawClock(isPreload) {
    var st = calcState(!!isPreload);
    var clk = document.getElementById('clock');
    var lbl = document.getElementById('clockL');
    var txt = document.getElementById('clockT');
    var fill = document.getElementById('barFill');
    var labelStr = st.phase === 'idle' ? '누르면 시작' : (st.phase === 'over' ? '시간 끝' : '남은 시간');

    if (clk && st.phase !== prevClockPhase) {
      clk.className = 'p-' + st.phase;
      prevClockPhase = st.phase;
    }
    if (lbl && labelStr !== prevClockLabel) {
      lbl.textContent = labelStr;
      prevClockLabel = labelStr;
    }
    if (txt && st.text !== prevClockText) {
      txt.textContent = st.text;
      prevClockText = st.text;
    }
    if (fill) {
      fill.className = 'p-' + st.phase;
      if (st.phase === 'idle') {
        fill.style.transform = 'scaleX(1)';
      } else if (st.phase === 'over') {
        fill.style.transform = 'scaleX(0)';
      } else {
        fill.style.transform = 'scaleX(' + (st.left / 180).toFixed(4) + ')';
      }
    }
    drawAside(st);
    return st;
  }

  function clearAgain() {
    if (againTimer) { PH.stop(againTimer); againTimer = 0; }
    if (C.again) {
      C.again = false;
      drawClock(PH.preloading());
    }
  }

  B4.clock = {
    C: C,
    init: function (num) {
      slideNum = num;
      prevClockText = ''; prevClockPhase = ''; prevClockLabel = '';
      var dc = document.documentElement.getAttribute('data-clock');
      if (dc !== null && dc !== '' && !isNaN(Number(dc))) {
        C.frozen = Number(dc);
        C.armed = (C.frozen > 15);
        C.src = 'plan';
      }
      drawClock(true);

      var clk = document.getElementById('clock');
      if (clk) {
        clk.addEventListener('click', function () {
          var st = calcState(false);
          if (st.phase === 'idle') {
            C.t0 = Date.now();
            C.src = 'own';
            C.armed = true;
            C.again = false;
            shSet('t0', C.t0);
            drawClock(false);
            return;
          }
          if (!C.again) {
            C.again = true;
            drawClock(false);
            if (!PH.still()) {
              if (againTimer) { PH.stop(againTimer); }
              againTimer = PH.wait(4000, function () { againTimer = 0; clearAgain(); });
            }
          } else {
            if (againTimer) { PH.stop(againTimer); againTimer = 0; }
            shDel('t0'); shDel('jumped'); shDel('held'); shDel('seen3');
            C.t0 = null; C.src = 'none'; C.frozen = null;
            C.jumped = 0; C.held = 0; C.seen3 = 0;
            C.armed = false; C.again = false;
            drawClock(false);
          }
        });
      }

      var holdBtn = document.getElementById('hold');
      if (holdBtn) {
        holdBtn.addEventListener('click', function () {
          C.held = 1;
          shSet('held', 1);
          drawClock(false);
        });
      }

      document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t) { return; }
        if (t.id === 'ihCmd' || t.id === 'ihShow' || t.id === 'ihHide') { return; }
        if (C.again && (!t.closest || !t.closest('#clock'))) {
          clearAgain();
        }
      });

      PH.onShow(function () {
        if (PH.preloading()) {
          drawClock(true);
          return;
        }
        if (slideNum === 1 && !everShown) {
          shDel('t0'); shDel('jumped'); shDel('held'); shDel('seen3');
          C.t0 = null; C.jumped = 0; C.held = 0; C.seen3 = 0;
        }
        everShown = true;

        var now = Date.now();
        var r = lsRead('t0');
        var valid = r.ok && typeof r.v === 'number' && isFinite(r.v) && (now - r.v) >= 0 && (now - r.v) <= 1800000;
        if (r.ok && valid) {
          if (C.t0 !== r.v) { C.t0 = r.v; C.src = 'shared'; }
        } else if (r.ok) {
          if (slideNum === 1) {
            C.t0 = null; C.src = 'none';
          } else {
            C.t0 = now - (B4.PLAN[slideNum] || 0) * 1000;
            C.src = 'plan';
            shSet('t0', C.t0);
          }
        } else {
          if (C.t0 === null) {
            if (slideNum === 1) {
              C.src = 'none';
            } else {
              C.t0 = now - (B4.PLAN[slideNum] || 0) * 1000;
              C.src = 'plan';
            }
          }
        }

        C.jumped = shGet('jumped', 0) ? 1 : 0;
        C.held = shGet('held', 0) ? 1 : 0;
        C.seen3 = shGet('seen3', 0) ? 1 : 0;
        if (slideNum === 3) {
          C.seen3 = 1;
          shSet('seen3', 1);
        }

        C.armed = (rawLeft(false) > 15);
        prevClockText = ''; prevClockPhase = ''; prevClockLabel = '';
        drawClock(false);
        PH.every(200, B4.clock.tick);
      });

      PH.onHide(function () {
        if (againTimer) { PH.stop(againTimer); againTimer = 0; }
        C.again = false;
      });
    },
    startIfIdle: function () {
      if (PH.preloading()) { return; }
      var st = calcState(false);
      if (st.phase === 'idle') {
        C.t0 = Date.now();
        C.src = 'own';
        C.armed = true;
        shSet('t0', C.t0);
        drawClock(false);
      }
    },
    tick: function () {
      var st = drawClock(false);
      if ((slideNum === 1 || slideNum === 2) && C.armed && st.left <= 15 && st.phase !== 'idle' && !C.held && !C.seen3 && !C.jumped) {
        C.jumped = 1;
        C.armed = false;
        shSet('jumped', 1);
        drawClock(false);
        try { pptHtml.gotoSlide(3); } catch (e) { }
      }
    },
    freeze: function (sec) {
      if (sec === null || sec === undefined) {
        C.frozen = null;
      } else {
        C.frozen = Number(sec);
        if (C.t0 === null) {
          C.t0 = Date.now();
          C.src = 'own';
        }
        if (C.frozen > 15) {
          C.armed = true;
        }
      }
      drawClock(false);
    },
    set: function (name, val) {
      if (name === 'jumped' || name === 'held' || name === 'seen3') {
        C[name] = val ? 1 : 0;
      } else if (name === 'again') {
        C.again = !!val;
      }
      drawClock(PH.preloading());
    },
    probe: function () {
      var st = calcState(false);
      return 'left=' + st.ceil + ';text=' + st.text + ';phase=' + st.phase + ';note=' + st.note + ';jumped=' + C.jumped + ';held=' + C.held + ';src=' + C.src;
    },
    snapshot: function () {
      return {
        t0: C.t0, src: C.src, frozen: C.frozen, armed: C.armed,
        jumped: C.jumped, held: C.held, seen3: C.seen3, again: C.again
      };
    },
    restore: function (snap) {
      C.t0 = snap.t0; C.src = snap.src; C.frozen = snap.frozen; C.armed = snap.armed;
      C.jumped = snap.jumped; C.held = snap.held; C.seen3 = snap.seen3; C.again = snap.again;
      prevClockText = ''; prevClockPhase = ''; prevClockLabel = '';
      drawClock(PH.preloading());
    }
  };

  /* ---------- 확인 식·검사 도우미 ---------- */
  B4.tap = function (sel) {
    var el = document.querySelector(sel);
    if (el) { el.click(); }
    return '';
  };

  B4.small = function () {
    var stage = document.getElementById('stage');
    if (!stage) { return 0; }
    var all = stage.querySelectorAll('*'), i, el, cs, r, j, nd, hasTxt, cnt = 0;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      hasTxt = false;
      for (j = 0; j < el.childNodes.length; j++) {
        nd = el.childNodes[j];
        if (nd.nodeType === 3 && /\S/.test(nd.nodeValue)) { hasTxt = true; break; }
      }
      if (hasTxt && parseFloat(cs.fontSize) < 18) { cnt++; }
    }
    return cnt;
  };

  B4.fit = function () {
    var stage = document.getElementById('stage');
    if (!stage) { return 'no-stage'; }
    if (document.documentElement.scrollWidth > 1280 || document.documentElement.scrollHeight > 720) {
      return 'doc-overflow';
    }
    var h1 = stage.querySelector('h1');
    var clk = document.getElementById('clock');
    if (h1 && clk) {
      if (h1.getBoundingClientRect().right + 16 > clk.getBoundingClientRect().left) {
        return 'h1-clock';
      }
    }
    var sub = document.getElementById('sub');
    var aside = document.getElementById('aside');
    if (sub && aside) {
      if (sub.getBoundingClientRect().right + 16 > aside.getBoundingClientRect().left) {
        return 'sub-aside';
      }
    }
    var checkIds = ['aside', 'cap1', 'cap2', 'msg1', 'msg2'];
    var i, el, cs;
    for (i = 0; i < checkIds.length; i++) {
      el = document.getElementById(checkIds[i]);
      if (!el) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === 'none') { continue; }
      if (el.scrollWidth > el.clientWidth) { return 'overflow-' + checkIds[i]; }
    }
    var btns = stage.querySelectorAll('button');
    for (i = 0; i < btns.length; i++) {
      el = btns[i];
      cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') { continue; }
      if (el.getBoundingClientRect().width === 0) { continue; }
      if (el.scrollWidth > el.clientWidth) { return 'btn-' + (el.id || i); }
    }
    var fits = stage.querySelectorAll('[data-fit]'), rects = [], r, a, b, j;
    for (i = 0; i < fits.length; i++) {
      el = fits[i];
      cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { continue; }
      if (r.left < -0.5 || r.top < -0.5 || r.right > 1280.5 || r.bottom > 720.5) {
        return 'out-' + (el.id || el.className);
      }
      rects.push({ el: el, r: r });
    }
    for (i = 0; i < rects.length; i++) {
      a = rects[i].r;
      for (j = i + 1; j < rects.length; j++) {
        b = rects[j].r;
        if (a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top + 0.5 && b.bottom > a.top + 0.5) {
          return 'overlap-' + (rects[i].el.id || rects[i].el.className) + '-' + (rects[j].el.id || rects[j].el.className);
        }
      }
    }
    return 'ok';
  };

  B4.checkBoardBounds = function (skin) {
    var board = document.getElementById('board');
    if (!board) { return 'ok'; }
    var i, cells, c, cr, ch, hr;
    if (skin === 'dark') {
      cells = board.querySelectorAll('.cell');
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        cr = c.getBoundingClientRect();
        ch = c.firstElementChild;
        if (!ch) { continue; }
        hr = ch.getBoundingClientRect();
        if (hr.left < cr.left - 1 || hr.right > cr.right + 1 || hr.top < cr.top - 1 || hr.bottom > cr.bottom + 1) {
          return 'chip-' + c.id;
        }
      }
    } else {
      cells = board.querySelectorAll('.pcell.mark');
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        if (c.scrollWidth > c.clientWidth || c.scrollHeight > c.clientHeight) {
          return 'mark-' + c.id;
        }
      }
    }
    return 'ok';
  };
}(window, document));
