/* Deck 099 shared data, deterministic simulation engine, pixel renderer & helpers */
(function () {
  var NS = "d099.";
  var mem = {};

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

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function fmtT(sec) {
    var total = 210 + Math.round(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function fmtNum(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var MEMBERS = [
    { id: "p1", name: "도윤", role: "수호", roleKey: "tank", title: "공대장 · 주 방패", maxHp: 18000, dps: 420, supDps: 420, color: "#38d9f5", skill: "철벽 장막", skillDesc: "공대 피해 -40% · 8초 · 쿨 45초" },
    { id: "p2", name: "서연", role: "수호", roleKey: "tank", title: "부 방패", maxHp: 17000, dps: 390, supDps: 390, color: "#4ade80", skill: "수호 결계", skillDesc: "공대 피해 -35% · 8초 · 쿨 40초" },
    { id: "p3", name: "민수", role: "치유", roleKey: "heal", title: "주 치유", maxHp: 12000, dps: 210, supDps: 210, color: "#ffd147", skill: "성수 파동", skillDesc: "고정 주기 전원 +1,500 회복" },
    { id: "p4", name: "지아", role: "치유", roleKey: "heal", title: "보호막 치유", maxHp: 12000, dps: 220, supDps: 220, color: "#c084fc", skill: "빛의 방벽", skillDesc: "공대 피해 -30% · 8초 · 쿨 30초" },
    { id: "p5", name: "태호", role: "공격", roleKey: "dps", title: "근접 공격 1", maxHp: 12000, dps: 980, supDps: 980, color: "#fb923c", skill: "맹공", skillDesc: "근접 화력 유지" },
    { id: "p6", name: "하린", role: "공격", roleKey: "dps", title: "근접 공격 2", maxHp: 12000, dps: 940, supDps: 940, color: "#fb923c", skill: "연격", skillDesc: "근접 화력 유지" },
    { id: "p7", name: "준혁", role: "공격", roleKey: "dps", title: "원거리 공격 1", maxHp: 12000, dps: 920, supDps: 920, color: "#fb923c", skill: "화살비", skillDesc: "원거리 화력 유지" },
    { id: "p8", name: "유진", role: "공격", roleKey: "dps", title: "원거리 공격 2", maxHp: 12000, dps: 880, supDps: 520, color: "#fb923c", skill: "진혼의 오라", skillDesc: "지원 전환 시 피해 -15% · 회복 +1,500" }
  ];

  var BASE_COMBAT_POS = {
    p1: [7, 3], p2: [8, 3],
    p5: [6, 7], p6: [9, 7],
    p3: [4, 8], p4: [6, 9], p7: [9, 9], p8: [11, 8]
  };

  var LAST_POS = {
    p1: [5, 3], p2: [10, 3], p3: [4, 9], p4: [7, 8],
    p5: [6, 3], p6: [10, 4], p7: [2, 9], p8: [12, 7]
  };

  var SAFE_POS = {
    p1: [4, 2], p2: [11, 2], p3: [4, 9], p4: [11, 9],
    p5: [2, 2], p6: [13, 2], p7: [2, 9], p8: [13, 9]
  };

  var LAST_WEEK = {
    s1: 10, s2: 11, s3: 68,
    pos: clone(LAST_POS),
    comp: "4dps"
  };

  var FIX_4DPS = {
    s1: 10, s2: 38, s3: 68,
    pos: clone(SAFE_POS),
    comp: "4dps"
  };

  var FIX_SUP = {
    s1: 10, s2: 38, s3: 68,
    pos: clone(SAFE_POS),
    comp: "3dps1sup"
  };

  var HISTORY = [
    { n: 1,  w: 1, t: 28, time: "3:58", pct: 18.4, cause: "첫 장판 5명 피격" },
    { n: 2,  w: 1, t: 42, time: "4:12", pct: 13.0, cause: "제2 종소리 방어 공백" },
    { n: 3,  w: 1, t: 42, time: "4:12", pct: 13.0, cause: "제2 종소리 방어 공백" },
    { n: 4,  w: 2, t: 42, time: "4:12", pct: 13.0, cause: "제2 종소리 방어 공백" },
    { n: 5,  w: 2, t: 42, time: "4:12", pct: 12.2, cause: "제2 종소리 방어 공백" },
    { n: 6,  w: 2, t: 42, time: "4:12", pct: 12.8, cause: "제2 종소리 방어 공백" },
    { n: 7,  w: 3, t: 42, time: "4:12", pct: 12.4, cause: "제2 종소리 방어 공백" },
    { n: 8,  w: 3, t: 58, time: "4:28", pct: 7.0,  cause: "두 번째 장판 겹침" },
    { n: 9,  w: 3, t: 42, time: "4:12", pct: 12.8, cause: "제2 종소리 방어 공백" },
    { n: 10, w: 4, t: 42, time: "4:12", pct: 12.9, cause: "제2 종소리 방어 공백" },
    { n: 11, w: 4, t: 42, time: "4:12", pct: 12.3, cause: "제2 종소리 방어 공백" },
    { n: 12, w: 4, t: 42, time: "4:12", pct: 12.5, cause: "제2 종소리 방어 공백" },
    { n: 13, w: 5, t: 42, time: "4:12", pct: 12.4, cause: "제2 종소리 방어 공백" },
    { n: 14, w: 5, t: 90, time: "5:00", pct: 2.0,  cause: "4명 생존 후 화력 부족 광폭화(최고 기록)" },
    { n: 15, w: 5, t: 42, time: "4:12", pct: 12.9, cause: "제2 종소리 방어 공백" },
    { n: 16, w: 6, t: 42, time: "4:12", pct: 12.8, cause: "제2 종소리 방어 공백" },
    { n: 17, w: 6, t: 42, time: "4:12", pct: 12.4, cause: "제2 종소리 방어 공백" },
    { n: 18, w: 6, t: 58, time: "4:28", pct: 6.0,  cause: "두 번째 장판 겹침" },
    { n: 19, w: 7, t: 42, time: "4:12", pct: 12.8, cause: "제2 종소리 방어 공백" },
    { n: 20, w: 7, t: 42, time: "4:12", pct: 12.7, cause: "제2 종소리 방어 공백" },
    { n: 21, w: 7, t: 42, time: "4:12", pct: 12.6, cause: "지난주 최종 판(3장 되감기 대상)" }
  ];

  var BOSS_EVENTS = [
    { id: 0, t: 12, time: "3:42", name: "제1 종소리 (청동 울림)", kind: "전체 광역", dmgText: "9,000", dmg: 9000, warn: "2초 시전 막대", rule: "도윤 철벽 장막(−40%) 하나만 올려 5,400으로 막는다.", why: "여기서 보호막 둘을 겹쳐 쓰면 4:12에 쓸 기술이 사라진다.", mode: "bell1" },
    { id: 1, t: 28, time: "3:58", name: "균열 장판 1 (십자 바닥)", kind: "바닥 장판", dmgText: "7,000", dmg: 7000, warn: "4초 예고 (3:54~3:58)", rule: "중앙 십자(열 6~9 · 행 4~7)를 피해 네 모서리 안전 구역으로 산개한다.", why: "장판을 밟으면 4:12 직전 체력이 5,600에 머물러 방어기를 올려도 죽는다.", mode: "floor1" },
    { id: 2, t: 42, time: "4:12", name: "제2 종소리 (파멸의 종)", kind: "전체 전멸기", dmgText: "13,000", dmg: 13000, warn: "2초 시전 막대", rule: "서연 수호 결계(4:08 시전, −35%)로 8,450까지 낮추고 전원 만피로 맞는다.", why: "공격·치유 최대 체력 12,000을 넘는 13,000 피해. 7주째 17회 전멸의 직접 원인.", mode: "bell2" },
    { id: 3, t: 58, time: "4:28", name: "균열 장판 2 (십자 바닥)", kind: "바닥 장판", dmgText: "7,000", dmg: 7000, warn: "4초 예고 (4:24~4:28)", rule: "3:58과 같은 네 모서리 안전 자리로 두 번째 산개한다.", why: "여기서 체력이 깎이면 14초 뒤 제3 종소리를 버티지 못한다.", mode: "floor2" },
    { id: 4, t: 72, time: "4:42", name: "제3 종소리 (마지막 울림)", kind: "전체 광역", dmgText: "10,000", dmg: 10000, warn: "2초 시전 막대", rule: "지아 빛의 방벽(4:38 시전, −30%)으로 7,000까지 낮춘다.", why: "4공격 조합은 직후 4:43에 처치한다. 여기서 무너지면 1% 전멸이 나온다.", mode: "bell3" },
    { id: 5, t: 90, time: "5:00", name: "침묵의 심판 (광폭화)", kind: "제한 시간 즉사", dmgText: "99,999", dmg: 99999, warn: "종탑 전체 진홍 점멸", rule: "5:00 전에 보스 체력 360,000(30%)을 깎아야 한다.", why: "4공격은 4:43(17초 여유), 3공격 1지원은 4:49(11초 여유)에 끝난다.", mode: "enrage" }
  ];

  var DATES = {
    d1: "목요일 12월 10일 21:00 (1시간 집중 연습)",
    d2: "목요일 12월 10일 22:00 (퇴근 후 합류)",
    d3: "금요일 12월 11일 20:30 (실전 90분 전 워밍업)"
  };

  var FALLBACKS = {
    f1: "유진을 지원 역할로 고정 전환 (처치 4:49, 생존 최우선)",
    f2: "도윤 철벽 장막을 4:08로 옮겨 제2 종소리 -40% 방어",
    f3: "3:54 장판 예고 시 공대장 음성 카운트 3초 전 호출"
  };

  function isInCross(pt) {
    if (!pt) { return false; }
    var gx = pt[0], gy = pt[1];
    return (gx >= 6 && gx <= 9) || (gy >= 4 && gy <= 7);
  }

  function quadName(pt) {
    if (!pt) { return "미지정"; }
    if (isInCross(pt)) { return "십자 장판 위험 구역"; }
    var gx = pt[0], gy = pt[1];
    if (gx <= 5 && gy <= 3) { return "북서(10시) 안전 구역"; }
    if (gx >= 10 && gy <= 3) { return "북동(2시) 안전 구역"; }
    if (gx <= 5 && gy >= 8) { return "남서(8시) 안전 구역"; }
    return "남동(4시) 안전 구역";
  }

  function overlapMap(pos) {
    var counts = {};
    for (var i = 0; i < MEMBERS.length; i++) {
      var id = MEMBERS[i].id;
      var p = (pos && pos[id]) ? pos[id] : LAST_POS[id];
      var key = p[0] + "," + p[1];
      counts[key] = (counts[key] || 0) + 1;
    }
    var out = {};
    for (var j = 0; j < MEMBERS.length; j++) {
      var id2 = MEMBERS[j].id;
      var p2 = (pos && pos[id2]) ? pos[id2] : LAST_POS[id2];
      out[id2] = counts[p2[0] + "," + p2[1]] > 1;
    }
    return out;
  }

  function hitCount(pos) {
    var c = 0;
    for (var i = 0; i < MEMBERS.length; i++) {
      var id = MEMBERS[i].id;
      var p = (pos && pos[id]) ? pos[id] : LAST_POS[id];
      if (isInCross(p)) { c++; }
    }
    return c;
  }

  function overlapCount(pos) {
    var om = overlapMap(pos), c = 0;
    for (var i = 0; i < MEMBERS.length; i++) {
      if (om[MEMBERS[i].id]) { c++; }
    }
    return c;
  }

  window.R99 = {
    shGet: shGet, shSet: shSet, shDel: shDel, clone: clone,
    fmtT: fmtT, fmtNum: fmtNum,
    MEMBERS: MEMBERS, BASE_COMBAT_POS: BASE_COMBAT_POS,
    LAST_POS: LAST_POS, SAFE_POS: SAFE_POS,
    LAST_WEEK: LAST_WEEK, FIX_4DPS: FIX_4DPS, FIX_SUP: FIX_SUP,
    HISTORY: HISTORY, BOSS_EVENTS: BOSS_EVENTS,
    DATES: DATES, FALLBACKS: FALLBACKS,
    isInCross: isInCross, quadName: quadName,
    overlapMap: overlapMap, hitCount: hitCount, overlapCount: overlapCount
  };
})();

/* Part 2: Simulation Engine, Pixel Arena Renderer, Shared Plan & Audit */
(function () {
  var R = window.R99;
  var MEMBERS = R.MEMBERS;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function memberDps(m, comp) {
    return (comp === "3dps1sup" && m.id === "p8") ? m.supDps : m.dps;
  }

  function sim(rawCfg) {
    var cfg = {
      s1: clamp(Math.round(rawCfg && typeof rawCfg.s1 === "number" ? rawCfg.s1 : 10), 0, 82),
      s2: clamp(Math.round(rawCfg && typeof rawCfg.s2 === "number" ? rawCfg.s2 : 11), 0, 82),
      s3: clamp(Math.round(rawCfg && typeof rawCfg.s3 === "number" ? rawCfg.s3 : 68), 0, 82),
      pos: (rawCfg && rawCfg.pos) ? rawCfg.pos : R.LAST_POS,
      comp: (rawCfg && rawCfg.comp === "3dps1sup") ? "3dps1sup" : "4dps",
      mistakeId: (rawCfg && rawCfg.mistakeId) ? rawCfg.mistakeId : null
    };

    var hp = [], alive = [], i;
    for (i = 0; i < 8; i++) { hp.push(MEMBERS[i].maxHp); alive.push(true); }
    var bossHp = 360000;
    var status = "run";
    var endT = 90;
    var logs = ["3:30 3페이즈 진입. 종지기 체력 30.0%."];
    var frames = [];
    var minHpAll = 12000;
    var minHp412 = 12000;
    var minHp442 = 12000;
    var pre412Hp = [];
    var overlap = R.overlapMap(cfg.pos);

    function aliveCount() {
      var c = 0;
      for (var k = 0; k < 8; k++) { if (alive[k]) { c++; } }
      return c;
    }

    function snap(t, evLabel, hitIds, bellWave, shieldOn) {
      var aCnt = aliveCount();
      var pct = Number((bossHp / 12000).toFixed(1));
      frames.push({
        t: t, bossHp: bossHp, bossPct: pct,
        hp: hp.slice(), alive: alive.slice(), aliveCount: aCnt,
        status: status, evLabel: evLabel || "",
        hitIds: hitIds ? hitIds.slice() : [],
        bellWave: bellWave || 0,
        shieldOn: !!shieldOn,
        logs: logs.slice(-3)
      });
    }

    snap(0, "3페이즈 시작", [], 0, false);

    for (var t = 1; t <= 90; t++) {
      if (status !== "run") {
        snap(t, status === "clear" ? "종지기 처치 완료" : "공대 전멸", [], 0, false);
        continue;
      }

      /* 1. Party DPS tick */
      var dpsSum = 0;
      for (i = 0; i < 8; i++) {
        if (alive[i]) { dpsSum += memberDps(MEMBERS[i], cfg.comp); }
      }
      bossHp = Math.max(0, bossHp - dpsSum);
      if (bossHp === 0) {
        status = "clear";
        endT = t;
        logs.push(R.fmtT(t) + " 종지기 처치. 생존 " + aliveCount() + "/8.");
        snap(t, "종지기 처치", [], 0, false);
        continue;
      }

      var evLabel = "";
      var hitIds = [];
      var bellWave = 0;
      var shieldOn = false;
      var auraMult = (cfg.comp === "3dps1sup" && alive[7]) ? 0.85 : 1.0;

      /* 2. Heal pulses */
      if (t === 20 || t === 35 || t === 50 || t === 65) {
        var healers = (alive[2] ? 1 : 0) + (alive[3] ? 1 : 0);
        var supHeal = (cfg.comp === "3dps1sup" && alive[7]) ? 1500 : 0;
        var healAmt = healers * 1500 + supHeal;
        if (healAmt > 0) {
          for (i = 0; i < 8; i++) {
            if (alive[i]) { hp[i] = Math.min(MEMBERS[i].maxHp, hp[i] + healAmt); }
          }
          evLabel = "성수 파동 +" + R.fmtNum(healAmt);
          logs.push(R.fmtT(t) + " 성수 파동. 전원 +" + R.fmtNum(healAmt) + " 회복.");
        }
      }

      /* Record pre-4:12 HP at t=41 */
      if (t === 41) { pre412Hp = hp.slice(); }

      /* 3. Floor AoE at t=28, t=58 */
      if (t === 28 || t === 58) {
        for (i = 0; i < 8; i++) {
          if (!alive[i]) { continue; }
          var id = MEMBERS[i].id;
          var pt = cfg.pos[id] || R.LAST_POS[id];
          var inZone = R.isInCross(pt) || (t === 28 && cfg.mistakeId === id);
          var raw = 0;
          if (inZone) { raw += 7000; }
          if (overlap[id]) { raw += 3000; }
          if (raw > 0) {
            var fdmg = Math.round(raw * auraMult);
            hp[i] = Math.max(0, hp[i] - fdmg);
            if (hp[i] === 0) { alive[i] = false; }
            hitIds.push(id);
          }
        }
        evLabel = t === 28 ? "균열 장판 1" : "균열 장판 2";
        if (hitIds.length > 0) {
          logs.push(R.fmtT(t) + " " + evLabel + ". " + hitIds.length + "명 피격.");
        } else {
          logs.push(R.fmtT(t) + " " + evLabel + ". 전원 회피 (피격 0명).");
        }
        if (aliveCount() <= 4) {
          status = "wipe";
          endT = t;
          logs.push(R.fmtT(t) + " 생존 " + aliveCount() + "명. 종탑 붕괴 전멸.");
        }
      }

      /* 4. Boss Bells at t=12, 42, 72 */
      if (t === 12 || t === 42 || t === 72) {
        var base = t === 12 ? 9000 : (t === 42 ? 13000 : 10000);
        var mult = auraMult;
        var used = [];
        if (alive[0] && cfg.s1 <= t && t <= cfg.s1 + 8) { mult *= 0.60; used.push("철벽"); }
        if (alive[1] && cfg.s2 <= t && t <= cfg.s2 + 8) { mult *= 0.65; used.push("수호"); }
        if (alive[3] && cfg.s3 <= t && t <= cfg.s3 + 8) { mult *= 0.70; used.push("방벽"); }
        shieldOn = used.length > 0;
        var bdmg = Math.round(base * mult);
        var died = 0;
        var stepMin = 99999;
        for (i = 0; i < 8; i++) {
          if (!alive[i]) { stepMin = 0; continue; }
          hp[i] = Math.max(0, hp[i] - bdmg);
          if (hp[i] < stepMin) { stepMin = hp[i]; }
          if (hp[i] === 0) { alive[i] = false; died++; hitIds.push(MEMBERS[i].id); }
        }
        if (stepMin < minHpAll) { minHpAll = stepMin; }
        if (t === 42) { minHp412 = stepMin; }
        if (t === 72) { minHp442 = stepMin; }
        bellWave = t === 12 ? 1 : (t === 42 ? 2 : 3);
        evLabel = "제" + bellWave + " 종소리 -" + R.fmtNum(bdmg);
        var shStr = used.length ? ("방어[" + used.join("+") + "]") : "방어 없음";
        logs.push(R.fmtT(t) + " 제" + bellWave + " 종소리. " + shStr + ", 피해 " + R.fmtNum(bdmg) + (died ? (", " + died + "명 사망.") : "."));
        if (aliveCount() <= 4) {
          status = "wipe";
          endT = t;
          logs.push(R.fmtT(t) + " 생존 " + aliveCount() + "/8. 공대 전멸.");
        }
      }

      /* 5. Enrage at t=90 */
      if (t === 90 && status === "run") {
        status = "enrage";
        endT = 90;
        for (i = 0; i < 8; i++) { hp[i] = 0; alive[i] = false; }
        evLabel = "침묵의 심판 (광폭화)";
        logs.push("5:00 침묵의 심판. 제한 시간 초과 전멸.");
      }

      snap(t, evLabel, hitIds, bellWave, shieldOn);
    }

    return {
      cfg: cfg, frames: frames, status: status, endT: endT,
      aliveAtEnd: frames[endT].aliveCount,
      minHpAll: minHpAll, minHp412: minHp412, minHp442: minHp442,
      pre412Hp: pre412Hp
    };
  }

  function bellEval(cfg, bellT) {
    var base = bellT === 12 ? 9000 : (bellT === 42 ? 13000 : 10000);
    var mult = (cfg.comp === "3dps1sup") ? 0.85 : 1.0;
    var active = [];
    if (cfg.s1 <= bellT && bellT <= cfg.s1 + 8) { mult *= 0.60; active.push("도윤 철벽"); }
    if (cfg.s2 <= bellT && bellT <= cfg.s2 + 8) { mult *= 0.65; active.push("서연 수호"); }
    if (cfg.s3 <= bellT && bellT <= cfg.s3 + 8) { mult *= 0.70; active.push("지아 방벽"); }
    return { dmg: Math.round(base * mult), active: active };
  }

  function bell2Dmg(cfg) { return bellEval(cfg, 42).dmg; }

  function defaultPlan() {
    return {
      s1: 10, s2: 11, s3: 68,
      pos: R.clone(R.LAST_POS),
      comp: "4dps",
      confirmed: false,
      touched: false
    };
  }

  function getPlan() {
    var p = R.shGet("plan", null);
    if (!p || typeof p !== "object") { return defaultPlan(); }
    var d = defaultPlan();
    return {
      s1: typeof p.s1 === "number" ? clamp(p.s1, 0, 82) : d.s1,
      s2: typeof p.s2 === "number" ? clamp(p.s2, 0, 82) : d.s2,
      s3: typeof p.s3 === "number" ? clamp(p.s3, 0, 82) : d.s3,
      pos: (p.pos && p.pos.p1) ? p.pos : d.pos,
      comp: p.comp === "3dps1sup" ? "3dps1sup" : "4dps",
      confirmed: !!p.confirmed,
      touched: !!p.touched
    };
  }

  function mergePlan(patch) {
    var cur = getPlan();
    for (var k in patch) {
      if (patch.hasOwnProperty(k)) { cur[k] = patch[k]; }
    }
    cur.touched = true;
    R.shSet("plan", cur);
    return cur;
  }

  /* 3x5 pixel bitmap font for crisp 1..8 numerals on 192x144 canvas */
  var DIGITS = {
    "1": [0,1,0, 1,1,0, 0,1,0, 0,1,0, 1,1,1],
    "2": [1,1,1, 0,0,1, 1,1,1, 1,0,0, 1,1,1],
    "3": [1,1,1, 0,0,1, 1,1,1, 0,0,1, 1,1,1],
    "4": [1,0,1, 1,0,1, 1,1,1, 0,0,1, 0,0,1],
    "5": [1,1,1, 1,0,0, 1,1,1, 0,0,1, 1,1,1],
    "6": [1,1,1, 1,0,0, 1,1,1, 1,0,1, 1,1,1],
    "7": [1,1,1, 0,0,1, 0,1,0, 0,1,0, 0,1,0],
    "8": [1,1,1, 1,0,1, 1,1,1, 1,0,1, 1,1,1]
  };

  function drawDigit(g, ch, ox, oy, col) {
    var d = DIGITS[ch];
    if (!d) { return; }
    g.fillStyle = col;
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 3; c++) {
        if (d[r * 3 + c]) { g.fillRect(ox + c, oy + r, 1, 1); }
      }
    }
  }

  function drawBossSprite(g, cx, cy, angry) {
    /* 18x18 pixel Bellkeeper silhouette centered at (cx, cy) */
    var x = Math.round(cx - 9), y = Math.round(cy - 9);
    g.fillStyle = "#080b14";
    g.fillRect(x - 1, y - 1, 20, 20);
    /* Bell crown */
    g.fillStyle = angry ? "#ff5c6c" : "#ffd147";
    g.fillRect(x + 7, y, 4, 2);
    g.fillRect(x + 5, y + 2, 8, 2);
    /* Bell body */
    g.fillStyle = angry ? "#b91c2c" : "#d97706";
    g.fillRect(x + 3, y + 4, 12, 8);
    g.fillRect(x + 1, y + 12, 16, 4);
    /* Highlight */
    g.fillStyle = angry ? "#ff99a4" : "#fef08a";
    g.fillRect(x + 4, y + 5, 2, 6);
    /* Glowing eyes */
    g.fillStyle = "#ffffff";
    g.fillRect(x + 6, y + 7, 2, 2);
    g.fillRect(x + 10, y + 7, 2, 2);
    /* Clapper */
    g.fillStyle = "#ffd147";
    g.fillRect(x + 7, y + 16, 4, 2);
  }

  function interpPos(basePt, scatPt, t) {
    /* Move out to scatter pos during t=23..30 and t=53..60 */
    var frac = 0;
    if (t >= 23 && t <= 31) {
      if (t < 26) { frac = (t - 23) / 3; }
      else if (t <= 29) { frac = 1; }
      else { frac = (31 - t) / 2; }
    } else if (t >= 53 && t <= 61) {
      if (t < 56) { frac = (t - 53) / 3; }
      else if (t <= 59) { frac = 1; }
      else { frac = (61 - t) / 2; }
    }
    return [
      basePt[0] + (scatPt[0] - basePt[0]) * frac,
      basePt[1] + (scatPt[1] - basePt[1]) * frac
    ];
  }

  /* Draws 16x12 pixel dungeon onto fixed 192x144 canvas (12x12 px per tile) */
  function drawArena(canvas, simRes, tVal, opts) {
    if (!canvas) { return; }
    opts = opts || {};
    if (canvas.width !== 192 || canvas.height !== 144) {
      canvas.width = 192;
      canvas.height = 144;
    }
    var g = canvas.getContext("2d");
    var T = 12;
    var tInt = clamp(Math.floor(tVal), 0, 90);
    var fr = simRes ? simRes.frames[tInt] : null;
    var showCross = !!opts.alwaysCross || (tVal >= 24 && tVal <= 29) || (tVal >= 54 && tVal <= 59) || opts.mode === "floor1" || opts.mode === "floor2";
    var crossExplode = (tInt === 28 || tInt === 58) || opts.alwaysCross || opts.mode === "floor1" || opts.mode === "floor2";
    var isEnrage = (fr && fr.status === "enrage") || opts.mode === "enrage";

    /* 1. Dungeon floor checkerboard */
    for (var gy = 0; gy < 12; gy++) {
      for (var gx = 0; gx < 16; gx++) {
        var dark = (gx + gy) % 2 === 0;
        var col = dark ? "#121829" : "#161e33";
        if (isEnrage) {
          col = dark ? "#3b111d" : "#4c1524";
        } else if (showCross && R.isInCross([gx, gy])) {
          col = crossExplode ? (dark ? "#6b1525" : "#801a2d") : (dark ? "#3e1726" : "#4d1d2f");
        }
        g.fillStyle = col;
        g.fillRect(gx * T, gy * T, T, T);
      }
    }

    /* 2. Safe corner green dashed outline */
    if (showCross || opts.showSafeZones) {
      g.strokeStyle = "#4ade80";
      g.lineWidth = 1;
      var corners = [[1, 1, 5, 3], [10, 1, 5, 3], [1, 8, 5, 3], [10, 8, 5, 3]];
      for (var ci = 0; ci < 4; ci++) {
        var b = corners[ci];
        g.strokeRect(b[0] * T + 0.5, b[1] * T + 0.5, b[2] * T - 1, b[3] * T - 1);
      }
    }

    /* 3. Cross hazard inner border */
    if (showCross) {
      g.strokeStyle = "#ff5c6c";
      g.lineWidth = 1;
      g.strokeRect(6 * T + 0.5, 0.5, 4 * T - 1, 12 * T - 1);
      g.strokeRect(0.5, 4 * T + 0.5, 16 * T - 1, 4 * T - 1);
    }

    /* 4. Boss Bell shockwave ring */
    var wave = 0;
    if (opts.mode === "bell1" || opts.mode === "bell2" || opts.mode === "bell3") {
      wave = opts.mode === "bell2" ? 2 : 1;
    } else if (fr && fr.bellWave) {
      wave = fr.bellWave;
    }
    if (wave > 0) {
      g.strokeStyle = wave === 2 ? "#ff5c6c" : "#ffd147";
      g.lineWidth = 2;
      g.strokeRect(96 - 42, 72 - 34, 84, 68);
      g.strokeStyle = wave === 2 ? "#ff99a4" : "#fef08a";
      g.lineWidth = 1;
      g.strokeRect(96 - 68, 72 - 52, 136, 104);
    }

    /* 5. Boss sprite in center */
    drawBossSprite(g, 96, 72, wave === 2 || isEnrage || (fr && fr.status === "wipe"));

    /* 6. Party members (unless opts.hideParty is set, e.g., Slide 5 uses HTML tokens on top) */
    if (!opts.hideParty && simRes) {
      var posMap = simRes.cfg.pos || R.LAST_POS;
      var comp = simRes.cfg.comp || "4dps";
      for (var i = 0; i < 8; i++) {
        var m = MEMBERS[i];
        var pt = opts.staticScatter ? (posMap[m.id] || R.LAST_POS[m.id]) : interpPos(R.BASE_COMBAT_POS[m.id], posMap[m.id] || R.LAST_POS[m.id], tVal);
        var px = Math.round(pt[0] * T + 1);
        var py = Math.round(pt[1] * T + 1);
        var isAlive = fr ? fr.alive[i] : true;
        var fillCol = (comp === "3dps1sup" && m.id === "p8") ? "#c084fc" : m.color;
        if (!isAlive) {
          /* Dead X tombstone */
          g.fillStyle = "#2b121b";
          g.fillRect(px, py, 10, 10);
          g.fillStyle = "#ff5c6c";
          g.fillRect(px + 2, py + 2, 2, 2);
          g.fillRect(px + 6, py + 2, 2, 2);
          g.fillRect(px + 4, py + 4, 2, 2);
          g.fillRect(px + 2, py + 6, 2, 2);
          g.fillRect(px + 6, py + 6, 2, 2);
        } else {
          if (fr && fr.shieldOn) {
            g.fillStyle = "#38d9f5";
            g.fillRect(px - 1, py - 1, 12, 12);
          }
          g.fillStyle = "#080b14";
          g.fillRect(px, py, 10, 10);
          g.fillStyle = fillCol;
          g.fillRect(px + 1, py + 1, 8, 8);
          drawDigit(g, String(i + 1), px + 4, py + 2, "#0d111d");
        }
      }
    }

    /* 7. Wipe / Clear visual stamp is rendered by crisp HTML .arena-stamp overlay */
  }

  /* Audit helper for probes.json: checks overflow, <18px text, clipping, out-of-bounds */
  function audit() {
    var errs = [];
    if (document.documentElement.scrollWidth > 1280) { errs.push("ovW=" + document.documentElement.scrollWidth); }
    if (document.documentElement.scrollHeight > 720) { errs.push("ovH=" + document.documentElement.scrollHeight); }
    var small = 0;
    var all = document.body.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.closest && (el.closest(".ph-dock") || el.closest(".ph-picker") || el.closest("svg") || el.closest("[data-decor='micro']"))) { continue; }
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "CANVAS") { continue; }
      if (el.offsetParent === null) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) { hasText = true; break; }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 17.8) { small++; }
    }
    if (small > 0) { errs.push("sm=" + small); }

    var clips = 0;
    var cc = document.querySelectorAll("[data-clip]");
    for (var j = 0; j < cc.length; j++) {
      var ce = cc[j];
      if (ce.offsetParent === null) { continue; }
      if (ce.scrollWidth > ce.clientWidth + 2 || ce.scrollHeight > ce.clientHeight + 2) { clips++; }
    }
    if (clips > 0) { errs.push("clip=" + clips); }

    var oob = 0;
    var boxes = document.querySelectorAll("[data-box]");
    for (var k = 0; k < boxes.length; k++) {
      var r = boxes[k].getBoundingClientRect();
      if (r.right > 1281 || r.bottom > 721 || r.left < -1 || r.top < -1) { oob++; }
    }
    if (oob > 0) { errs.push("oob=" + oob); }
    return errs.length === 0 ? "ok" : errs.join(",");
  }

  function countWipe412(week) {
    var cnt = 0;
    for (var i = 0; i < R.HISTORY.length; i++) {
      var h = R.HISTORY[i];
      if (week && h.w !== week) { continue; }
      if (h.t === 42) { cnt++; }
    }
    return cnt;
  }

  R.clamp = clamp;
  R.memberDps = memberDps;
  R.sim = sim;
  R.bellEval = bellEval;
  R.bell2Dmg = bell2Dmg;
  R.defaultPlan = defaultPlan;
  R.getPlan = getPlan;
  R.mergePlan = mergePlan;
  R.drawArena = drawArena;
  R.audit = audit;
  R.countWipe412 = countWipe412;
})();
