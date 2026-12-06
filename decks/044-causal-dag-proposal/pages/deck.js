/* 덱 044 공통 자료 · 공유 저장소 · d-분리 판정 엔진 · 확인 식 도우미 */
(function (W) {
  "use strict";

  var NS = "d044.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = W.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try {
      W.localStorage.setItem(NS + k, JSON.stringify(v));
    } catch (e) { }
  }

  function shDel(k) {
    delete mem[k];
    try {
      W.localStorage.removeItem(NS + k);
    } catch (e) { }
  }

  var DATA = {
    PILOT: {
      total: 120,
      avgSleep: 6.3,
      avgGpa: 3.47,
      avgLowPct: 35.8,
      groups: [
        { id: "none", label: "야간 알바 없음", sub: "0시간", n: 72, pct: 60.0, sleep: 6.8, gpa: 3.62, lowPct: 25.0, lowN: 18, lowGpa: 3.32, highN: 54, highGpa: 3.72 },
        { id: "mid",  label: "주 1~2회 야간", sub: "1~11시간", n: 28, pct: 23.3, sleep: 6.0, gpa: 3.38, lowPct: 42.9, lowN: 12, lowGpa: 3.18, highN: 16, highGpa: 3.53 },
        { id: "high", label: "주 3회 이상",   sub: "12시간+", n: 20, pct: 16.7, sleep: 5.2, gpa: 3.06, lowPct: 65.0, lowN: 13, lowGpa: 2.99, highN: 7,  highGpa: 3.19 }
      ]
    },
    CORE: [
      { id: "work",  tag: "핵심 X", name: "야간 알바", measure: "22시~06시 주당 근로 일수·총시간·업종(연속형 시간)", wave: "T1·T2", items: 3, nAdd: 0 },
      { id: "sleep", tag: "핵심 M", name: "수면 시간", measure: "주중·주말 취침·기상 시각(시간) 및 수면 질 4문항", wave: "T1·T2", items: 5, nAdd: 0 },
      { id: "gpa",   tag: "핵심 Y", name: "학기 학점", measure: "T3 확정 학기 평점 평균(4.5 만점) 및 이수 학점", wave: "T3 확정", items: 2, nAdd: 0 }
    ],
    BASE_ITEMS: 10,
    BASE_VALID: 240,
    VARS: {
      income: {
        id: "income", name: "가계 소득", role: "confounder", color: "is-yellow",
        roleLabel: "공통 원인 · 교란변수",
        edges: [["income", "work"], ["income", "gpa"]],
        measure: "월평균 가구 총소득 8구간 + 학자금 지원 구간(1~10구간)",
        wave: "T1 기저", items: 2, df: 2, nAdd: 30,
        openDesc: "야간 알바 ← 가계 소득 → 학점 뒷문 샛길이 열려 있습니다. '통제'를 누르면 끊깁니다.",
        ctrlDesc: "가계 소득 샛길이 차단되었습니다. 설문 문항과 추가 표본이 조사 계획에 붙었습니다."
      },
      grade: {
        id: "grade", name: "학년", role: "confounder", color: "is-yellow",
        roleLabel: "공통 원인 · 교란변수",
        edges: [["grade", "work"], ["grade", "gpa"]],
        measure: "재학 학년(1~4학년) 및 누적 이수 학기 수",
        wave: "T1 기저", items: 1, df: 3, nAdd: 45,
        openDesc: "야간 알바 ← 학년 → 학점 샛길이 열려 있습니다. 학년별 평가 차이를 막으려면 통제해야 합니다.",
        ctrlDesc: "학년 샛길이 차단되었습니다. 1~4학년 더미(자유도 3)로 기저 설문에 포함됩니다."
      },
      major: {
        id: "major", name: "전공", role: "confounder", color: "is-yellow",
        roleLabel: "공통 원인 · 교란변수",
        edges: [["major", "work"], ["major", "gpa"]],
        measure: "소속 단과대 5계열(인문·사회·자연·공학·예체능)",
        wave: "T1 기저", items: 1, df: 4, nAdd: 60,
        openDesc: "야간 알바 ← 전공 → 학점 샛길이 열려 있습니다. 계열별 학점 분포 차이를 막아야 합니다.",
        ctrlDesc: "전공 샛길이 차단되었습니다. 5계열 분류(자유도 4)가 통제 목록에 추가되었습니다."
      },
      commute: {
        id: "commute", name: "통학 시간", role: "confounder", color: "is-yellow",
        roleLabel: "수면 경유 공통 원인 · 교란",
        edges: [["commute", "work"], ["commute", "sleep"]],
        measure: "편도 통학 소요 시간(분) 및 거주 형태(기숙사·자취·통학)",
        wave: "T1 기저", items: 2, df: 2, nAdd: 30,
        openDesc: "야간 알바 ← 통학 시간 → 수면 → 학점 샛길이 열려 있습니다. 수면 전에 통제해 끊습니다.",
        ctrlDesc: "통학 시간 샛길이 차단되었습니다. 매개변수(수면)를 건드리지 않고 뒷문을 막았습니다."
      },
      health: {
        id: "health", name: "건강", role: "mediator", color: "is-blue",
        roleLabel: "중간 경로 · 매개변수",
        edges: [["work", "health"], ["health", "gpa"]],
        measure: "학기 중 최근 2주 신체 피로·두통·소화불량 5점 척도",
        wave: "T2 추적", items: 3, df: 1, nAdd: 15,
        openDesc: "학기 중 피로·건강은 알바의 결과이자 학점의 원인(매개)입니다. 총효과 추정 시 비통제가 맞습니다.",
        ctrlDesc: "주의: 매개변수(건강)를 통제하면 인과 경로 일부가 잘려 과잉 통제 편향이 생깁니다."
      },
      scholarship: {
        id: "scholarship", name: "장학금", role: "collider", color: "is-pink",
        roleLabel: "공통 결과 · 충돌변수",
        edges: [["work", "scholarship"], ["gpa", "scholarship"]],
        measure: "학기 말 성적·근로 연계 장학금 수혜 여부(통제 금지)",
        wave: "T3 확정", items: 2, df: 1, nAdd: 15,
        openDesc: "학기 말 장학금은 근로와 학점의 공통 결과(충돌변수)라 비통제 시 샛길이 닫혀 있습니다.",
        ctrlDesc: "경고: 충돌변수(장학금)를 통제해 닫혀 있던 샛길이 열렸습니다. 통제를 해제하세요."
      },
      custom: {
        id: "custom", name: "추가 변수", role: "confounder", color: "is-violet",
        roleLabel: "심사 추가 변수",
        edges: [["custom", "work"], ["custom", "gpa"]],
        measure: "심사 합의 추가 문항(기저 측정 원칙, 예비 문항 2개 배정)",
        wave: "T1 기저", items: 2, df: 1, nAdd: 15,
        openDesc: "심사 자리에서 추가한 변수입니다. 선택한 관계 유형에 따라 경로 열림·닫힘이 계산됩니다.",
        ctrlDesc: "추가 변수가 통제 상태입니다. 유형이 교란이면 차단, 매개면 과잉 통제, 충돌이면 편향이 발생합니다."
      }
    },
    VAR_ORDER: ["income", "grade", "major", "commute", "health", "scholarship", "custom"],
    HYP: {
      a: {
        code: "H1", badge: "가설 H1 · 경로 A (원인 → 매개)",
        stmt: "야간 근로 시간이 늘수록 주중 수면 시간은 줄어든다 (−).",
        mech: "22시~06시 근로로 취침 시각이 밀리고 다음 날 오전 수업 출석과 맞물려 총 수면량이 압축됩니다.",
        lit: "청년층 교대·야간 근로와 수면 단축의 관련성은 반복 보고되었으나 대학생 패널 추적 자료는 제한적입니다.",
        check: "T1 기저 수면 시간을 통제한 뒤 T2 수면 시간 변화를 추정합니다."
      },
      b: {
        code: "H2", badge: "가설 H2 · 경로 B (매개 → 결과)",
        stmt: "주중 수면이 부족할수록 학기 확정 평점은 낮아진다 (+).",
        mech: "만성 수면 부족이 수업 집중력 저하와 기억 공고화 약화, 과제 지연으로 이어져 성적에 반영됩니다.",
        lit: "횡단 조사에서는 시험 기간 벼락치기처럼 학업 부담이 수면을 줄이는 역인과가 뒤섞이는 한계가 있습니다.",
        check: "학기 중반(T2) 수면 지표를 먼저 재고 이듬해 확정 성적(T3)과 시점을 분리합니다."
      },
      c: {
        code: "H3", badge: "가설 H3 · 경로 C (직접 경로)",
        stmt: "수면을 거치지 않고 학점을 낮추는 직접 경로도 남는다 (−).",
        mech: "수면 시간이 같더라도 근로 시간 자체가 예·복습과 팀 과제에 쓸 학습 시간을 대체합니다.",
        lit: "근로 영향은 주당 일정 시간을 넘길 때 커진다는 비선형 논의가 있어 유무가 아닌 연속 시간으로 재야 합니다.",
        check: "매개 분석으로 전체 효과 가운데 수면을 거치는 간접효과 비중을 분리합니다."
      },
      all: {
        code: "ALL", badge: "전체 모형 요약 · 총효과 분해",
        stmt: "야간 알바는 수면 단축과 학습 시간 대체를 통해 학점을 낮춘다.",
        mech: "간접 경로(H1→H2)와 직접 경로(H3)를 동시에 추정해 두 경로의 상대적 크기를 비교합니다.",
        lit: "관찰 자료에서는 이 세 화살표만으로 인과를 단정할 수 없으며, 공통 원인의 차단이 전제되어야 합니다.",
        check: "3장에서 대안 설명(교란변수)을 관계도에 직접 올려 통제 범위를 합의합니다."
      }
    },
    TIMELINE: [
      { period: "2027.05~06", step: "계획서 수정·IRB 신청", detail: "심사 합의 통제 변수 반영, 설문지 확정" },
      { period: "2027.07~08", step: "IRB 승인·예비 테스트", detail: "학부생 20명 문항 이해도 점검, 설문 구축" },
      { period: "2027.09",    step: "T1 기저조사 (개강 2주)", detail: "모집 {target}명 등록, 배경·소득·수면 측정" },
      { period: "2027.12",    step: "T2 추적조사 (기말 직후)", detail: "학기 중 야간 근로·주중 수면 시간 측정" },
      { period: "2028.03~06", step: "T3 성적 연계·분석", detail: "확정 평점 연계, 매개·민감도 분석·초고" }
    ],
    IRB: [
      { id: "irb1", title: "가명화 코드 분리", desc: "학번과 소득·성적 응답을 별도 암호 표로 관리" },
      { id: "irb2", title: "자발적 동의·철회", desc: "수업 평가와 무관함 고지, 중도 포기 불이익 없음" },
      { id: "irb3", title: "자료 보관·파기", desc: "논문 게재 3년 후 원본 설문 데이터 영구 삭제" }
    ]
  };

  function getVarRole(id, customRole) {
    if (id === "custom") {
      if (customRole === "mediator" || customRole === "collider") { return customRole; }
      return "confounder";
    }
    return DATA.VARS[id] ? DATA.VARS[id].role : "confounder";
  }

  function getVarEdges(id, customRole) {
    if (id === "custom") {
      var r = getVarRole("custom", customRole);
      if (r === "mediator") { return [["work", "custom"], ["custom", "gpa"]]; }
      if (r === "collider") { return [["work", "custom"], ["gpa", "custom"]]; }
      return [["custom", "work"], ["custom", "gpa"]];
    }
    return DATA.VARS[id] ? DATA.VARS[id].edges : [];
  }

  function getVarName(id, customName) {
    if (id === "custom") {
      var s = String(customName || "").trim().slice(0, 10);
      return s || "추가 변수";
    }
    return DATA.VARS[id] ? DATA.VARS[id].name : id;
  }

  /* 일반 Pearl d-분리 판정 엔진 */
  function evalDAG(placed, controlled, customRole) {
    var pList = Array.isArray(placed) ? placed : [];
    var cSet = {};
    var i, e;
    if (Array.isArray(controlled)) {
      for (i = 0; i < controlled.length; i++) {
        if (pList.indexOf(controlled[i]) >= 0) { cSet[controlled[i]] = true; }
      }
    }

    var edges = [["work", "sleep"], ["sleep", "gpa"], ["work", "gpa"]];
    for (i = 0; i < pList.length; i++) {
      var ve = getVarEdges(pList[i], customRole);
      for (e = 0; e < ve.length; e++) { edges.push(ve[e]); }
    }

    var children = {};
    var adj = {};
    function addNode(n) {
      if (!children[n]) { children[n] = []; }
      if (!adj[n]) { adj[n] = []; }
    }
    for (i = 0; i < edges.length; i++) {
      var u = edges[i][0], v = edges[i][1];
      addNode(u); addNode(v);
      children[u].push(v);
      adj[u].push({ to: v, dir: "out" });
      adj[v].push({ to: u, dir: "in" });
    }

    function hasControlledDescendant(node) {
      var stack = (children[node] || []).slice();
      var seen = {};
      while (stack.length) {
        var cur = stack.pop();
        if (seen[cur]) { continue; }
        seen[cur] = true;
        if (cSet[cur]) { return true; }
        var ch = children[cur] || [];
        for (var j = 0; j < ch.length; j++) { stack.push(ch[j]); }
      }
      return false;
    }

    var paths = [];
    function dfs(cur, visited, nodes, dirs) {
      if (cur === "gpa") {
        var isCausal = true;
        for (var k = 0; k < dirs.length; k++) {
          if (dirs[k] !== "out") { isCausal = false; break; }
        }
        var open = true;
        var hasOpenCollider = false;
        var hasCollider = false;
        for (var m = 1; m < nodes.length - 1; m++) {
          var mid = nodes[m];
          var isCol = (dirs[m - 1] === "out" && dirs[m] === "in");
          if (isCol) {
            hasCollider = true;
            var colOpen = Boolean(cSet[mid]) || hasControlledDescendant(mid);
            if (colOpen) { hasOpenCollider = true; }
            else { open = false; }
          } else {
            if (cSet[mid]) { open = false; }
          }
        }
        paths.push({
          nodes: nodes.slice(),
          dirs: dirs.slice(),
          isCausal: isCausal,
          open: open,
          hasCollider: hasCollider,
          hasOpenCollider: hasOpenCollider
        });
        return;
      }
      var list = adj[cur] || [];
      for (var n = 0; n < list.length; n++) {
        var nxt = list[n];
        if (!visited[nxt.to]) {
          visited[nxt.to] = true;
          nodes.push(nxt.to);
          dirs.push(nxt.dir);
          dfs(nxt.to, visited, nodes, dirs);
          dirs.pop();
          nodes.pop();
          visited[nxt.to] = false;
        }
      }
    }

    var vis = { work: true };
    dfs("work", vis, ["work"], []);

    var openB = 0, openC = 0, blkM = 0;
    for (i = 0; i < paths.length; i++) {
      var pt = paths[i];
      if (!pt.isCausal && pt.open) {
        if (pt.hasOpenCollider) { openC++; }
        else { openB++; }
      } else if (pt.isCausal && !pt.open) {
        blkM++;
      }
    }

    var verdict = "ok";
    if (pList.length === 0) { verdict = "base"; }
    else if (openC > 0) { verdict = "collider"; }
    else if (openB > 0) { verdict = "confounder"; }
    else if (blkM > 0) { verdict = "mediator"; }

    return {
      paths: paths,
      openB: openB,
      openC: openC,
      openNC: openB + openC,
      blkM: blkM,
      verdict: verdict
    };
  }

  function calcStudy(controlled, att) {
    var list = Array.isArray(controlled) ? controlled : [];
    var items = DATA.BASE_ITEMS;
    var valid = DATA.BASE_VALID;
    var biasCount = 0;
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      var v = DATA.VARS[id];
      if (!v) { continue; }
      items += v.items;
      valid += v.nAdd;
      if (id === "health" || id === "scholarship") { biasCount++; }
    }
    var a = (att === 15 || att === 20 || att === 25) ? att : 20;
    var target = Math.ceil(valid / (1 - a / 100));
    var mins = items * 0.5;
    var minText = (mins % 1 === 0) ? (String(mins) + "분") : (mins.toFixed(1) + "분");
    return {
      items: items,
      valid: valid,
      target: target,
      att: a,
      minutes: mins,
      minText: minText,
      budgetMan: valid,
      biasCount: biasCount
    };
  }

  function defaultModel() {
    return { t: 0, placed: [], controlled: [], customName: "", customRole: "confounder" };
  }

  function cleanModel(m) {
    var out = defaultModel();
    if (!m || typeof m !== "object") { return out; }
    out.t = Number(m.t) || 0;
    out.customName = String(m.customName || "").trim().slice(0, 10);
    out.customRole = (m.customRole === "mediator" || m.customRole === "collider") ? m.customRole : "confounder";
    if (Array.isArray(m.placed)) {
      for (var i = 0; i < m.placed.length; i++) {
        var id = m.placed[i];
        if (DATA.VARS[id] && out.placed.indexOf(id) < 0) { out.placed.push(id); }
      }
    }
    if (Array.isArray(m.controlled)) {
      for (var j = 0; j < m.controlled.length; j++) {
        var cid = m.controlled[j];
        if (out.placed.indexOf(cid) >= 0 && out.controlled.indexOf(cid) < 0) { out.controlled.push(cid); }
      }
    }
    return out;
  }

  function syncModel(keptModel) {
    var a = cleanModel(keptModel);
    var b = cleanModel(shGet("model", null));
    return (b.t >= a.t && b.t > 0) ? b : a;
  }

  function syncAtt(keptAtt) {
    var a = (keptAtt && typeof keptAtt === "object") ? keptAtt : { t: 0, val: 20 };
    var b = shGet("att", null);
    var chosen = (b && typeof b === "object" && (Number(b.t) || 0) >= (Number(a.t) || 0) && (Number(b.t) || 0) > 0) ? b : a;
    var v = Number(chosen.val);
    return (v === 15 || v === 20 || v === 25) ? v : 20;
  }

  /* 확인 식 도우미 */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function countSmallText() {
    var root = document.querySelector(".wb-shell");
    if (!root) { return 0; }
    var allowSel = ".wb-meta, .wb-disclaimer, .dag-tag, .ph-dock, .ph-dock *";
    var nodes = root.querySelectorAll("*");
    var bad = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.matches && el.matches(allowSel)) { continue; }
      if (el.closest && el.closest("dialog:not([open])")) { continue; }
      var st = W.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.trim().length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText) { continue; }
      var fs = parseFloat(st.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(sels) {
    var boxes = [];
    for (var i = 0; i < sels.length; i++) {
      var els = document.querySelectorAll(sels[i]);
      for (var j = 0; j < els.length; j++) {
        var r = els[j].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) { boxes.push(r); }
      }
    }
    var count = 0;
    for (var a = 0; a < boxes.length; a++) {
      for (var b = a + 1; b < boxes.length; b++) {
        var xOv = Math.min(boxes[a].right, boxes[b].right) - Math.max(boxes[a].left, boxes[b].left);
        var yOv = Math.min(boxes[a].bottom, boxes[b].bottom) - Math.max(boxes[a].top, boxes[b].top);
        if (xOv > 2 && yOv > 2) { count++; }
      }
    }
    return count;
  }

  W.D44 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    getVarRole: getVarRole,
    getVarEdges: getVarEdges,
    getVarName: getVarName,
    evalDAG: evalDAG,
    calcStudy: calcStudy,
    defaultModel: defaultModel,
    cleanModel: cleanModel,
    syncModel: syncModel,
    syncAtt: syncAtt,
    esc: esc,
    tap: tap,
    countSmallText: countSmallText,
    checkOverlap: checkOverlap
  };
})(window);
