/* 덱 014 공통: 자료와 셈(화면을 그리는 코드는 넣지 않는다). 금액의 단위는 만 원 */
var D14 = (function () {
  var D = {};
  D.DOC = { no: "품질관리팀-2026-118", drafted: "2026. 12. 4.", signed: "2026. 12. 8." };
  /* 항목: 번호, 이름, 놓는 곳, 값, 딸림(부모 번호), 막는 클레임, 견적처, 견적일, 견적 내역, 막는 것, 빼면 잃는 것, 그 짧은 꼴 */
  function I(no, name, at, man, dep, blocks, by, on, parts, stop, lose, note) {
    return { no: no, name: name, at: at, man: man, dep: dep, blocks: blocks, q: { by: by, on: "2026. " + on, parts: parts }, stop: stop, lose: lose, note: note };
  }
  D.ITEMS = [
    I(1, "X선 이물검출기 1대", "1라인(국·탕)", 4200, 0, [1, 4], "노을검사기(주)", "11. 18.", [["본체", 3650], ["설치·시운전", 350], ["불량 자동 배출 장치", 200]],
      "금속이 아닌 단단한 이물(뼛조각, 돌)", "①(2월 뼛조각)·④(6월 잔돌)의 원인이 남음", "①·④의 원인이 남음"),
    I(2, "X선 검출기 유지보수 계약(1년)", "1라인(국·탕)", 600, 1, [], "노을검사기(주)", "11. 18.", [["정기 교정 연 2회", 240], ["X선 발생관 보증 연장", 360]],
      "검출 기준이 틀어지는 것과 고장 공백", "교정 없이 가동, 고장 나면 건별 견적으로 수리", "교정·보증 없이 가동"),
    I(3, "금속검출기 교체 2대", "2라인(죽)·3라인(볶음밥)", 2300, 0, [6], "물목계측(주)", "11. 20.", [["본체 2대", 2100], ["철거·설치", 200]],
      "2.5mm보다 작은 스테인리스 조각", "⑥(9월 스테인리스 조각)의 원인이 남음", "⑥의 원인이 남음"),
    I(4, "금속검출기 자동 배출 장치 2대", "2라인(죽)·3라인(볶음밥)", 500, 3, [], "물목계측(주)", "11. 20.", [["배출 장치 2대", 440], ["배선·시험", 60]],
      "검출된 제품을 손으로 골라내다 놓치는 일", "검출될 때마다 라인을 세우고 손으로 골라냄", "검출 때마다 손으로 선별"),
    I(5, "포장실 이중문과 포충등 교체", "2라인 포장실", 1500, 0, [5], "초록문설비", "11. 13.", [["이중문 1식", 1080], ["포충등 6대", 300], ["시공", 120]],
      "출입구로 들어오는 날벌레", "⑤(8월 날벌레)의 원인이 남음", "⑤의 원인이 남음"),
    I(6, "입실 위생 설비와 위생복 교체", "전 라인 입실 통로", 1100, 0, [3], "바른결위생", "11. 16.", [["에어샤워 필터·노즐 3기", 420], ["머리카락 제거 롤러 3대", 300], ["모자 일체형 위생복 192벌", 380]],
      "작업장에 묻어 들어오는 머리카락", "③(5월 머리카락)의 원인이 남음", "③의 원인이 남음"),
    I(7, "이물 판별 장비", "품질관리실", 900, 0, [], "서창광학상사", "11. 19.", [["실체현미경·촬영 장치", 640], ["대조 표본", 180], ["설치·교육", 80]],
      "원인을 밝히지 못한 채 끝나는 클레임", "이물 판별을 계속 외부에 맡김(평균 12일 걸림)", "판별에 평균 12일 그대로"),
    I(8, "운반 상자 교체 500개", "원료 창고와 투입구", 500, 0, [], "돌담산업", "11. 12.", [["색 구분 운반 상자 500개", 450], ["낡은 상자 폐기", 50]],
      "깨진 운반 상자에서 떨어지는 조각", "깨진 상자를 계속 씀(사내 적발 9건의 원인)", "사내 적발 9건의 원인 남음"),
    I(9, "원료 개봉 교육과 이물 신고 포상", "전 작업자 96명", 400, 0, [], "사내 집행", "11. 23.", [["분기 교육 4회", 160], ["전용 개봉 칼 60자루", 60], ["신고 포상", 180]],
      "원료 포장을 뜯다 섞이는 비닐", "비닐 혼입을 그대로 둠(사내 적발 12건의 원인)", "사내 적발 12건의 원인 남음")
  ];
  /* 2026년 소비자 클레임: 번호, 월, 제품, 라인, 이물, 원인, 막는 항목(0 = 없음), 막는 항목이 없는 까닭 */
  function C(no, mon, item, line, what, why, by, off) { return { no: no, mon: mon, item: item, line: line, what: what, why: why, by: by, off: off }; }
  D.CLAIMS = [
    C(1, 2, "사골곰탕", 1, "뼛조각 6mm", "원료 사골에서 나온 뼛조각이 여과를 지나감", 1),
    C(2, 3, "김치볶음밥", 3, "비닐 조각", "납품 냉동 채소의 속포장 조각(납품사 공정)", 0, "구매팀의 납품사 점검에서 다룸(이 품의 밖)"),
    C(3, 5, "닭죽", 2, "머리카락", "입실 때 위생모 밖으로 나온 머리카락", 6),
    C(4, 6, "육개장", 1, "잔돌 3mm", "원료 고사리에 섞인 돌", 1),
    C(5, 8, "전복죽", 2, "날벌레", "포장실 출입구로 들어옴", 5),
    C(6, 9, "새우볶음밥", 3, "스테인리스 조각 2mm", "낡은 금속검출기가 2.5mm보다 작은 조각을 놓침", 3),
    C(7, 11, "소고기미역국", 1, "검은 조각", "밝히지 못함(외부 분석 12일 사이 시료가 변함)", 0, "원인을 몰라 막을 항목을 정하지 못함")
  ];
  D.INHOUSE = [["비닐·포장재", 12], ["운반 상자 조각", 9], ["머리카락", 7], ["금속", 5], ["벌레", 4], ["그 밖", 4]];   /* 사내 적발 41건 */
  D.FULL = "111111111"; D.TOTAL = 12000; D.CAPMIN = 3000; D.CAPMAX = 12000; D.CAPSTEP = 100;
  D.CIRC = "①②③④⑤⑥⑦";

  D.okW = function (w) { return typeof w === "string" && /^[01]{9}$/.test(w); };
  D.okCap = function (c) { return typeof c === "number" && c >= D.CAPMIN && c <= D.CAPMAX && c % D.CAPSTEP === 0; };
  D.clean = function (x) {   /* 읽은 값을 믿지 않는다 */
    if (!x || x.v !== 1 || !D.okW(x.w) || !D.okCap(x.cap)) { return null; }
    return { v: 1, w: x.w, cap: x.cap };
  };
  D.calc = function (w, cap) {   /* w: 담겠다고 한 것. on: 딸림을 따진 뒤 실제로 담긴 것 */
    var on = [], i, it, sum = 0, n = 0, hit = {}, stop = 0, left = [], out = [];
    for (i = 0; i < 9; i++) { it = D.ITEMS[i]; on[i] = w.charAt(i) === "1" && (it.dep === 0 || on[it.dep - 1]); }
    for (i = 0; i < 9; i++) {
      it = D.ITEMS[i];
      if (on[i]) { sum += it.man; n++; it.blocks.forEach(function (c) { hit[c] = 1; }); } else { out.push(it.no); }
    }
    for (i = 1; i <= 7; i++) { if (hit[i]) { stop++; } else { left.push(i); } }
    return { w: w, on: on.map(function (b) { return b ? "1" : "0"; }).join(""), sum: sum, n: n, out: out, cut: D.TOTAL - sum,
      stop: stop, left: left, cap: cap, fit: sum <= cap, over: Math.max(0, sum - cap), room: Math.max(0, cap - sum) };
  };
  D.why = function (no, c) {   /* "" 담김 · "cut" 사람이 뺌 · "dep" 딸려서 빠짐 */
    var it = D.ITEMS[no - 1];
    if (c.on.charAt(no - 1) === "1") { return ""; }
    return (it.dep && c.on.charAt(it.dep - 1) === "0") ? "dep" : "cut";
  };
  D.lose = function (no, c, short) {   /* short 면 품의서 비고용 */
    var it = D.ITEMS[no - 1], k = D.why(no, c);
    if (k === "") { return ""; }
    if (k === "dep") { return short ? it.dep + "번과 함께 빠짐" : it.dep + "번(" + D.short(it.dep) + ")이 빠져 함께 빠짐"; }
    return short ? it.note : it.lose;
  };
  D.num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  D.won = function (man) {   /* 12000 → "1억 2,000만 원" */
    var uk = Math.floor(man / 10000), r = man % 10000;
    if (man === 0) { return "0원"; }
    return (uk ? uk + "억" : "") + (uk && r ? " " : "") + (r ? D.num(r) + "만" : "") + " 원";
  };
  D.han = function (man) {   /* 12000 → "일억이천만원" */
    var d = "영일이삼사오육칠팔구", u = ["천", "백", "십", ""], uk = Math.floor(man / 10000), r = man % 10000, s = "", i, x, t = String(r);
    if (man === 0) { return "영원"; }
    while (t.length < 4) { t = "0" + t; }
    for (i = 0; i < 4; i++) { x = Number(t.charAt(i)); if (x) { s += d.charAt(x) + u[i]; } }
    return (uk ? d.charAt(uk) + "억" : "") + (r ? s + "만" : "") + "원";
  };
  D.gum = function (man) { return "금" + D.num(man * 10000) + "원(금" + D.han(man) + ")"; };
  D.short = function (no) { return D.ITEMS[no - 1].name.replace(/ [0-9]+(대|개)$/, "").replace(/\(1년\)$/, ""); };
  D.key = function (c) { return "w=" + c.w + ";on=" + c.on + ";sum=" + c.sum + ";cap=" + c.cap + ";fit=" + (c.fit ? 1 : 0) + ";left=" + c.left.length; };

  /* 장 사이 값(3장 → 4장). check-html 에서는 localStorage 가 막혀 있어 mem 만 쓴다 */
  var NS = "d014.", mem = {};
  D.shGet = function (k, d) { try { var v = localStorage.getItem(NS + k); if (v !== null) { return JSON.parse(v); } } catch (e) { } return mem.hasOwnProperty(k) ? mem[k] : d; };
  D.shSet = function (k, v) { mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { } };

  /* 확인 식과 보기용 사본용: id 를 차례로 누르고 그 장의 상태 한 줄을 돌려준다 */
  D.poke = function () { var i, e; for (i = 0; i < arguments.length; i++) { e = document.getElementById(arguments[i]); if (e) { e.click(); } } return D.probe(); };
  D.spec = function (s) { var o = {}; String(s || "").split(";").forEach(function (p) { var i = p.indexOf("="); if (i > 0) { o[p.slice(0, i)] = p.slice(i + 1); } }); return o; };
  D.small = function () {   /* 18px 보다 작은 글자가 든 요소의 수(장식 둘과 키트의 것은 뺀다) */
    return [].filter.call(document.body.querySelectorAll("*"), function (e) {
      if (e.closest(".doc-foot, .seal, script, style, body [class*='ph-']") || !e.getClientRects().length) { return false; }
      return [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); }) && parseFloat(getComputedStyle(e).fontSize) < 18;
    }).length;
  };
  return D;
})();
