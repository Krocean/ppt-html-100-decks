/* Deck 020 — 공급망 자료, 시뮬레이션 엔진, 정지 지형도 생성기, 공유 저장소, 확인 도우미 */
(function (window, document) {
  "use strict";

  var NS = "d020.";
  var mem = {};
  var SVG_NS = "http://www.w3.org/2000/svg";

  function shGet(k, d) {
    try {
      var v = window.localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) { }
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }
  function shSet(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { }
  }
  function shDel(k) {
    delete mem[k];
    try { window.localStorage.removeItem(NS + k); } catch (e) { }
  }

  /* 1. 제품 18종 (일매출 합계 186백만 원) */
  var PRODUCTS = [
    { id: "P01", name: "사골우거지국", line: "soup", lineName: "국·탕", rev: 10 },
    { id: "P02", name: "차돌된장찌개", line: "soup", lineName: "국·탕", rev: 12 },
    { id: "P03", name: "얼큰육개장", line: "soup", lineName: "국·탕", rev: 11 },
    { id: "P04", name: "맑은소고기무국", line: "soup", lineName: "국·탕", rev: 8 },
    { id: "P05", name: "부대찌개", line: "soup", lineName: "국·탕", rev: 9 },
    { id: "P06", name: "직화제육덮밥", line: "rice", lineName: "밥류", rev: 13 },
    { id: "P07", name: "새우계란볶음밥", line: "rice", lineName: "밥류", rev: 11 },
    { id: "P08", name: "깍두기차돌볶음밥", line: "rice", lineName: "밥류", rev: 10 },
    { id: "P09", name: "닭갈비덮밥", line: "rice", lineName: "밥류", rev: 9 },
    { id: "P10", name: "간장불고기덮밥", line: "rice", lineName: "밥류", rev: 12 },
    { id: "P11", name: "고기왕교자", line: "noodle", lineName: "면·만두", rev: 14 },
    { id: "P12", name: "김치손만두", line: "noodle", lineName: "면·만두", rev: 10 },
    { id: "P13", name: "가쓰오우동", line: "noodle", lineName: "면·만두", rev: 9 },
    { id: "P14", name: "들기름막국수", line: "noodle", lineName: "면·만두", rev: 7 },
    { id: "P15", name: "간장고등어구이", line: "grill", lineName: "조림·구이", rev: 8 },
    { id: "P16", name: "매콤제육볶음", line: "grill", lineName: "조림·구이", rev: 12 },
    { id: "P17", name: "떡갈비스테이크", line: "grill", lineName: "조림·구이", rev: 11 },
    { id: "P18", name: "춘천식닭갈비", line: "grill", lineName: "조림·구이", rev: 10 }
  ];

  var PROD_MAP = {};
  PRODUCTS.forEach(function (p) { PROD_MAP[p.id] = p; });

  /* 2. 공급망 거점 23곳 (정규화 좌표 col:0..4, rowIdx/rowTotal 로 1:1 SVG 배치) */
  var NODES = [
    { id: "N01", short: "북항수입육", name: "북항 수입육 보세창고", tier: 1, tierName: "원료", zone: "서부항만", impact: 4.7, prob: 4.6, spend: 62.0, rawDays: 6, finDays: 3, products: ["P01","P02","P03"], col: 0, row: 0, jx: -6, gridNote: "연간 수입액 62억 1위 · 검역 지연 연 4회", cause: "소고기 국·탕 3종 전용 · 냉동 비축 6일분 보유" },
    { id: "N02", short: "충북돈육", name: "충북 돈육 도축가공", tier: 1, tierName: "원료", zone: "중부산지", impact: 4.2, prob: 3.7, spend: 54.0, rawDays: 5, finDays: 3, products: ["P05","P06","P10","P11","P16","P17"], col: 0, row: 1, jx: 8, gridNote: "연간 매입액 54억 2위 · 계절 수급 변동", cause: "돈육 6종 공급 · 냉동 원육 5일분 확보" },
    { id: "N03", short: "남항수산", name: "남항 냉동수산 검역", tier: 1, tierName: "원료", zone: "서부항만", impact: 4.5, prob: 4.1, spend: 28.0, rawDays: 8, finDays: 3, products: ["P07","P15"], col: 0, row: 2, jx: -8, gridNote: "원양 선적 지연 빈도 높음 · 연 28억", cause: "새우·고등어 2종 전용 · 냉동 비축 8일분" },
    { id: "N04", short: "강원채소", name: "강원 고랭채소 산지", tier: 1, tierName: "원료", zone: "중부산지", impact: 3.3, prob: 4.5, spend: 21.0, rawDays: 4, finDays: 3, products: ["P01","P02","P03","P04","P08","P11","P12","P18"], col: 0, row: 3, jx: 8, gridNote: "기상 출하 지연 잦음 · 연 5회 변동", cause: "신선 채소 8종 투입 · 전처리 재고 4일" },
    { id: "N05", short: "호남양곡", name: "호남 양곡 도정센터", tier: 1, tierName: "원료", zone: "서부항만", impact: 2.7, prob: 2.8, spend: 26.0, rawDays: 10, finDays: 3, products: ["P06","P07","P08","P09","P10"], col: 0, row: 4, jx: -6, gridNote: "정부 비축·산지 분산으로 안정 분류", cause: "밥류 5종 원곡 공급 · 자체 창고 10일분" },
    { id: "N06", short: "전북계육", name: "전북 계육 가공장", tier: 1, tierName: "원료", zone: "중부산지", impact: 3.6, prob: 3.9, spend: 19.0, rawDays: 6, finDays: 3, products: ["P09","P18"], col: 0, row: 5, jx: 6, gridNote: "동절기 방역 이동 제한 이력", cause: "닭갈비 2종 전용 · 냉동 계육 6일분" },
    { id: "N07", short: "서해제분", name: "서해 제분·전분공장", tier: 1, tierName: "원료", zone: "서부항만", impact: 2.5, prob: 1.5, spend: 16.0, rawDays: 9, finDays: 3, products: ["P11","P12","P13","P14"], col: 0, row: 6, jx: -6, gridNote: "대형 제분사 복수 거래 · 최근 무사고", cause: "면·만두 4종 분말 공급 · 사일로 9일분" },

    { id: "N08", short: "한빛식육", name: "한빛식육가공", tier: 2, tierName: "가공·부자재", zone: "중부산지", impact: 3.8, prob: 3.2, spend: 31.0, rawDays: 4, finDays: 3, products: ["P01","P02","P03","P05","P06","P10","P11","P16","P17"], col: 1, row: 0, jx: -4, gridNote: "육류 세절·양념 1차 가공 · 연 31억", cause: "육류 9종 1차 손질 집중 · 반제품 4일" },
    { id: "N09", short: "바다손", name: "바다손 수산전처리", tier: 2, tierName: "가공·부자재", zone: "중부산지", impact: 2.2, prob: 3.5, spend: 11.0, rawDays: 5, finDays: 3, products: ["P07","P15"], col: 1, row: 1, jx: -10, gridNote: "수작업 인력 변동 · 소규모 가공장", cause: "수산 2종 탈각·손질 · 냉동 대기 5일" },
    { id: "N10", short: "해오름소스", name: "해오름소스(육수·양념)", tier: 2, tierName: "가공·부자재", zone: "중부산지", impact: 2.3, prob: 2.1, spend: 9.4, rawDays: 3, finDays: 3, products: ["P01","P02","P03","P04","P05","P06","P08","P09","P10","P16","P17"], col: 1, row: 2, jx: 4, gridNote: "중소 양념사 · 연 거래액 9.4억", cause: "국·탕·덮밥·조림 11종 핵심 육수 단독 배합" },
    { id: "N12", short: "청명필름", name: "청명필름(내한 실링필름)", tier: 2, tierName: "가공·부자재", zone: "동부공단", impact: 1.3, prob: 1.4, spend: 1.8, rawDays: 2, finDays: 2, products: ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10","P15","P16","P17","P18"], col: 1, row: 3, jx: 10, gridNote: "연 거래액 1.8억 최하위 · 최근 3년 무사고", cause: "1·2·3공장 내한 실링기 전용 규격 단독 납품 · 필름 재고 2일" },
    { id: "N13", short: "성진용기", name: "성진용기(내열 트레이)", tier: 2, tierName: "가공·부자재", zone: "동부공단", impact: 1.8, prob: 1.9, spend: 5.6, rawDays: 4, finDays: 3, products: ["P06","P07","P08","P09","P10","P15","P16","P17","P18"], col: 1, row: 4, jx: -2, gridNote: "연 5.6억 소형 용기사 · 관리 외 분류", cause: "밥류·조림 9종 전용 사출 금형 보유 · 재고 4일" },
    { id: "N11", short: "대원외포장", name: "대원외포장(파우치)", tier: 2, tierName: "가공·부자재", zone: "동부공단", impact: 1.6, prob: 2.4, spend: 4.2, rawDays: 6, finDays: 3, products: ["P11","P12","P13","P14"], col: 1, row: 5, jx: -8, gridNote: "연 4.2억 인쇄 파우치 · 납기 지연 1회", cause: "면·만두 4종 스탠딩 파우치 · 재고 6일" },

    { id: "N14", short: "제1공장", name: "제1공장(국·탕 라인)", tier: 3, tierName: "공장", zone: "동부공단", impact: 4.4, prob: 3.2, spend: 48.0, rawDays: 4, finDays: 3, products: ["P01","P02","P03","P04","P05"], col: 2, row: 0, jx: -4, gridNote: "자가 주력 공장 · 보일러 점검 연 2회", cause: "국·탕 5종 전용 레토르트·급속동결 라인" },
    { id: "N15", short: "제2공장", name: "제2공장(밥류 라인)", tier: 3, tierName: "공장", zone: "동부공단", impact: 4.3, prob: 2.5, spend: 52.0, rawDays: 4, finDays: 3, products: ["P06","P07","P08","P09","P10"], col: 2, row: 1, jx: 6, gridNote: "취반·직화 설비 · 최근 설비 갱신 완료", cause: "볶음밥·덮밥 5종 자동 충진·급속동결" },
    { id: "N17", short: "제3공장", name: "제3공장(조림·구이)", tier: 3, tierName: "공장", zone: "동부공단", impact: 3.7, prob: 2.4, spend: 38.0, rawDays: 5, finDays: 3, products: ["P15","P16","P17","P18"], col: 2, row: 2, jx: 4, gridNote: "오븐·구이 라인 · 예방 정비 주기 준수", cause: "조림·구이 4종 전용 열풍 오븐 라인" },
    { id: "N16", short: "외주만두", name: "외주만두공장(면·만두)", tier: 3, tierName: "공장", zone: "동부공단", impact: 3.1, prob: 3.7, spend: 34.0, rawDays: 5, finDays: 3, products: ["P11","P12","P13","P14"], col: 2, row: 3, jx: -6, gridNote: "OEM 위탁 생산 · 성수기 배정 경합", cause: "면·만두 4종 전량 위탁 · 완제품 5일 대기" },

    { id: "N18", short: "중부허브", name: "중부 냉동허브", tier: 4, tierName: "물류", zone: "광역물류", impact: 3.4, prob: 1.9, spend: 42.0, rawDays: 2, finDays: 3, products: ["P01","P02","P03","P04","P05","P06","P07","P08","P09","P10"], col: 3, row: 0, jx: 0, gridNote: "자가 설비로 사고 빈도 낮게 평가", cause: "수도권 마트·새벽배송 10종 출고 68% 집중 · 재고 2일" },
    { id: "N20", short: "호남허브", name: "호남 냉동허브", tier: 4, tierName: "물류", zone: "광역물류", impact: 2.1, prob: 2.7, spend: 18.0, rawDays: 4, finDays: 3, products: ["P15","P16","P17","P18"], col: 3, row: 1, jx: 4, gridNote: "중소 임차 냉동창고 · 동절기 배차 지연", cause: "조림·구이 4종 중계 보관 · 완충 4일" },
    { id: "N19", short: "영남허브", name: "영남 냉동허브", tier: 4, tierName: "물류", zone: "광역물류", impact: 2.8, prob: 2.2, spend: 24.0, rawDays: 4, finDays: 3, products: ["P11","P12","P13","P14"], col: 3, row: 2, jx: -4, gridNote: "권역 분산 센터 · 설비 가동률 78%", cause: "면·만두 4종 전국 간선 집하 · 완충 4일" },

    { id: "N21", short: "대형마트", name: "수도권 대형마트망", tier: 5, tierName: "매장", zone: "광역물류", impact: 4.1, prob: 1.6, spend: 29.0, rawDays: 3, finDays: 3, products: ["P01","P02","P03","P04","P05","P06","P07","P08"], col: 4, row: 0, jx: 0, gridNote: "대형 유통사 직납 · 시스템 안정", cause: "국·탕·밥류 8종 매출 45% 비중 · 점포 3일" },
    { id: "N22", short: "새벽배송", name: "온라인 새벽배송망", tier: 5, tierName: "매장", zone: "광역물류", impact: 3.2, prob: 2.8, spend: 22.0, rawDays: 2, finDays: 4, products: ["P06","P07","P08","P09","P10","P15","P16","P17","P18"], col: 4, row: 1, jx: 4, gridNote: "명절·폭설 시 콜드체인 지연 발생", cause: "밥류·조림 9종 익일 출고 · 풀필먼트 2일" },
    { id: "N23", short: "편의점망", name: "전국 편의점망", tier: 5, tierName: "매장", zone: "광역물류", impact: 2.0, prob: 1.3, spend: 17.0, rawDays: 5, finDays: 4, products: ["P11","P12","P13","P14","P15","P18"], col: 4, row: 2, jx: -4, gridNote: "소량 다빈도 분산 · 위험도 낮게 평가", cause: "면·만두·안주 6종 권역 센터 5일 보관" }
  ];

  /* 3. 납품 길 35개 */
  var EDGES = [
    { id: "E01", from: "N01", to: "N08", products: ["P01","P02","P03"] },
    { id: "E02", from: "N02", to: "N08", products: ["P05","P06","P10","P11","P16","P17"] },
    { id: "E03", from: "N03", to: "N09", products: ["P07","P15"] },
    { id: "E04", from: "N04", to: "N14", products: ["P01","P02","P03","P04"] },
    { id: "E05", from: "N04", to: "N15", products: ["P08"] },
    { id: "E06", from: "N04", to: "N16", products: ["P11","P12"] },
    { id: "E07", from: "N04", to: "N17", products: ["P18"] },
    { id: "E08", from: "N05", to: "N15", products: ["P06","P07","P08","P09","P10"] },
    { id: "E09", from: "N06", to: "N15", products: ["P09"] },
    { id: "E10", from: "N06", to: "N17", products: ["P18"] },
    { id: "E11", from: "N07", to: "N16", products: ["P11","P12","P13","P14"] },

    { id: "E12", from: "N08", to: "N14", products: ["P01","P02","P03","P05"] },
    { id: "E13", from: "N08", to: "N15", products: ["P06","P10"] },
    { id: "E14", from: "N08", to: "N16", products: ["P11"] },
    { id: "E15", from: "N08", to: "N17", products: ["P16","P17"] },
    { id: "E16", from: "N09", to: "N15", products: ["P07"] },
    { id: "E17", from: "N09", to: "N17", products: ["P15"] },
    { id: "E18", from: "N10", to: "N14", products: ["P01","P02","P03","P04","P05"] },
    { id: "E19", from: "N10", to: "N15", products: ["P06","P08","P09","P10"] },
    { id: "E20", from: "N10", to: "N17", products: ["P16","P17"] },
    { id: "E21", from: "N11", to: "N16", products: ["P11","P12","P13","P14"] },
    { id: "E22", from: "N12", to: "N14", products: ["P01","P02","P03","P04","P05"] },
    { id: "E23", from: "N12", to: "N15", products: ["P06","P07","P08","P09","P10"] },
    { id: "E24", from: "N12", to: "N17", products: ["P15","P16","P17","P18"] },
    { id: "E25", from: "N13", to: "N15", products: ["P06","P07","P08","P09","P10"] },
    { id: "E26", from: "N13", to: "N17", products: ["P15","P16","P17","P18"] },

    { id: "E27", from: "N14", to: "N18", products: ["P01","P02","P03","P04","P05"] },
    { id: "E28", from: "N15", to: "N18", products: ["P06","P07","P08","P09","P10"] },
    { id: "E29", from: "N16", to: "N19", products: ["P11","P12","P13","P14"] },
    { id: "E30", from: "N17", to: "N20", products: ["P15","P16","P17","P18"] },

    { id: "E31", from: "N18", to: "N21", products: ["P01","P02","P03","P04","P05","P06","P07","P08"] },
    { id: "E32", from: "N18", to: "N22", products: ["P06","P07","P08","P09","P10"] },
    { id: "E33", from: "N19", to: "N23", products: ["P11","P12","P13","P14"] },
    { id: "E34", from: "N20", to: "N22", products: ["P15","P16","P17","P18"] },
    { id: "E35", from: "N20", to: "N23", products: ["P15","P18"] }
  ];

  /* 4. 보강 대책 6개 */
  var MEASURES = [
    { id: "M01", nodeId: "N12", type: "대체 포장", title: "금형 공용화 · 둘째 협력사 · 재고 2주", cost: 3.2, addDays: 14, afterProducts: [] },
    { id: "M02", nodeId: "N18", type: "재고 분산", title: "영남·호남 허브 9일분 교차 보관", cost: 4.5, addDays: 9, afterProducts: ["P01","P02","P03","P05"] },
    { id: "M03", nodeId: "N10", type: "둘째 협력사", title: "핵심 육수 2차 이관 · 원액 2주분", cost: 3.8, addDays: 14, afterProducts: ["P01","P02","P03"] },
    { id: "M04", nodeId: "N01", type: "재고 2주분", title: "보세 외 냉동창고 수입육 2주 비축", cost: 5.4, addDays: 14, afterProducts: ["P01","P02","P03"] },
    { id: "M05", nodeId: "N02", type: "둘째 협력사", title: "남부 도축장 보조 계약 · 1주 비축", cost: 4.8, addDays: 7, afterProducts: ["P06","P10"] },
    { id: "M06", nodeId: "N13", type: "대체 포장", title: "공용 내열 트레이 금형 · 재고 2주", cost: 2.9, addDays: 14, afterProducts: ["P16","P17"] }
  ];

  var BUDGET_LIMIT = 12.0;

  /* 파생 값 계산 */
  var NODE_MAP = {};
  function sumLoss(pids) {
    var s = 0, i;
    for (i = 0; i < pids.length; i++) { if (PROD_MAP[pids[i]]) { s += PROD_MAP[pids[i]].rev; } }
    return s;
  }
  NODES.forEach(function (n) {
    n.days = n.rawDays + n.finDays;
    n.score = Math.round(n.impact * n.prob * 100) / 100;
    n.dailyLoss = sumLoss(n.products);
    NODE_MAP[n.id] = n;
  });

  var byGrid = NODES.slice().sort(function (a, b) {
    return (b.score - a.score) || (a.id < b.id ? -1 : 1);
  });
  byGrid.forEach(function (n, idx) { n.gridRank = idx + 1; });

  var byReal = NODES.slice().sort(function (a, b) {
    return (a.days - b.days) || (b.products.length - a.products.length) || (b.dailyLoss - a.dailyLoss) || (a.id < b.id ? -1 : 1);
  });
  byReal.forEach(function (n, idx) { n.realRank = idx + 1; });

  var MEAS_MAP = {}, MEAS_BY_NODE = {};
  MEASURES.forEach(function (m) {
    MEAS_MAP[m.id] = m;
    MEAS_BY_NODE[m.nodeId] = m;
  });

  function intersect(a, b) {
    var out = [], i;
    for (i = 0; i < a.length; i++) {
      if (b.indexOf(a[i]) >= 0 && out.indexOf(a[i]) < 0) { out.push(a[i]); }
    }
    return out;
  }
  function union(a, b) {
    var out = a.slice(), i;
    for (i = 0; i < b.length; i++) {
      if (out.indexOf(b[i]) < 0) { out.push(b[i]); }
    }
    return out;
  }

  /* BFS 전파 시뮬레이션 */
  function traceEdges(nodeId, seedProducts) {
    var disrupted = {}, nodeWave = {}, edgeWave = {}, brokenEdges = [], affectedNodes = [nodeId];
    disrupted[nodeId] = seedProducts.slice();
    nodeWave[nodeId] = 0;
    var queue = [nodeId];
    var maxWave = 0;
    while (queue.length) {
      var cur = queue.shift();
      var w = nodeWave[cur];
      var i, e, cross;
      for (i = 0; i < EDGES.length; i++) {
        e = EDGES[i];
        if (e.from !== cur) { continue; }
        cross = intersect(disrupted[cur], e.products);
        if (!cross.length) { continue; }
        if (!edgeWave.hasOwnProperty(e.id)) {
          edgeWave[e.id] = w + 1;
          brokenEdges.push(e.id);
          if (w + 1 > maxWave) { maxWave = w + 1; }
        }
        var prev = disrupted[e.to] || [];
        var merged = union(prev, cross);
        if (merged.length > prev.length) {
          disrupted[e.to] = merged;
          if (!nodeWave.hasOwnProperty(e.to)) {
            nodeWave[e.to] = w + 1;
            affectedNodes.push(e.to);
          }
          queue.push(e.to);
        }
      }
    }
    return { brokenEdges: brokenEdges, edgeWave: edgeWave, affectedNodes: affectedNodes, nodeWave: nodeWave, maxWave: maxWave };
  }

  function simulate(nodeId, activeMeasures) {
    var n = NODE_MAP[nodeId];
    if (!n) { return null; }
    var act = activeMeasures || [];
    var m = MEAS_BY_NODE[nodeId] || null;
    var isOn = !!(m && act.indexOf(m.id) >= 0);
    var stopped = isOn ? m.afterProducts.slice() : n.products.slice();
    var days = isOn ? (n.days + m.addDays) : n.days;
    var tr = traceEdges(nodeId, stopped);
    var fullTr = isOn ? traceEdges(nodeId, n.products) : tr;
    var bypassEdges = [];
    if (isOn) {
      fullTr.brokenEdges.forEach(function (eid) {
        if (tr.brokenEdges.indexOf(eid) < 0) { bypassEdges.push(eid); }
      });
    }
    return {
      node: n,
      days: days,
      baseDays: n.days,
      addDays: isOn ? m.addDays : 0,
      stoppedProducts: stopped,
      stoppedCount: stopped.length,
      baseStoppedCount: n.products.length,
      loss: sumLoss(stopped),
      brokenEdges: tr.brokenEdges,
      edgeWave: tr.edgeWave,
      bypassEdges: bypassEdges,
      affectedNodes: tr.affectedNodes,
      nodeWave: tr.nodeWave,
      maxWave: tr.maxWave,
      bypassed: isOn,
      measure: m
    };
  }

  function portfolio(measureIds) {
    var ids = measureIds || [];
    var cost = 0, addSum = 0, i, m;
    for (i = 0; i < ids.length; i++) {
      m = MEAS_MAP[ids[i]];
      if (m) { cost += m.cost; addSum += m.addDays; }
    }
    cost = Math.round(cost * 10) / 10;
    var minDays = 999, minNode = null, critCount = 0;
    NODES.forEach(function (n) {
      var ms = MEAS_BY_NODE[n.id];
      var on = !!(ms && ids.indexOf(ms.id) >= 0);
      var d = on ? (n.days + ms.addDays) : n.days;
      var sc = on ? ms.afterProducts.length : n.products.length;
      if (d < minDays) { minDays = d; minNode = n; }
      if (sc >= 10 && d <= 6) { critCount++; }
    });
    return {
      cost: cost,
      limit: BUDGET_LIMIT,
      over: cost > BUDGET_LIMIT,
      remain: Math.round((BUDGET_LIMIT - cost) * 10) / 10,
      minDays: minDays,
      minNode: minNode,
      critCount: critCount,
      addSum: addSum
    };
  }

  /* 5. 정지 지형도 SVG 빌더 (1:1 CSS px, 겹침 없음 보장) */
  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS(SVG_NS, tag), k;
    if (attrs) {
      for (k in attrs) { if (attrs.hasOwnProperty(k)) { el.setAttribute(k, String(attrs[k])); } }
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  var COL_COUNTS = [7, 6, 4, 3, 3];
  function nodePos(n, W, H, compact, mini) {
    var padX = compact ? 58 : 74;
    var usableW = W - padX * 2;
    var stepX = usableW / 4;
    var cx = Math.round(padX + n.col * stepX + (compact ? Math.round(n.jx * 0.45) : n.jx));
    var cnt = COL_COUNTS[n.col];
    var topPad = mini ? 64 : (compact ? 42 : 48);
    var botPad = mini ? 20 : (compact ? 36 : 42);
    var usableH = H - topPad - botPad;
    var cy = cnt === 1 ? Math.round(H / 2) : Math.round(topPad + (usableH * n.row) / (cnt - 1));
    return { x: cx, y: cy };
  }

  function renderMap(svg, opts) {
    var W = opts.width || 840;
    var H = opts.height || 520;
    var showLabels = opts.labels !== false;
    var compact = !!opts.compact;
    var mini = !!opts.mini;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    /* 정지 바탕 레이어: 4개 권역 + 등고선 + 좌표 격자 */
    var bg = svgEl("g", { "class": "map-bg-layer" }, svg);
    var z1 = Math.round(W * 0.19), z2 = Math.round(W * 0.42), z3 = Math.round(W * 0.67);
    svgEl("rect", { x: 0, y: 0, width: z1, height: H, fill: "#DDE8EE" }, bg);
    svgEl("rect", { x: z1, y: 0, width: z2 - z1, height: H, fill: "#E6ECE2" }, bg);
    svgEl("rect", { x: z2, y: 0, width: z3 - z2, height: H, fill: "#EAE7DF" }, bg);
    svgEl("rect", { x: z3, y: 0, width: W - z3, height: H, fill: "#F3F1EB" }, bg);

    /* 해안선·지형 등고선 (정지 경로, 움직이지 않음) */
    var contours = [
      "M" + z1 + ",0 Q" + (z1 + 18) + "," + Math.round(H * 0.32) + " " + (z1 - 10) + "," + Math.round(H * 0.65) + " T" + (z1 + 8) + "," + H,
      "M" + Math.round(W * 0.28) + ",0 C" + Math.round(W * 0.34) + "," + Math.round(H * 0.28) + " " + Math.round(W * 0.23) + "," + Math.round(H * 0.66) + " " + Math.round(W * 0.36) + "," + H,
      "M" + Math.round(W * 0.44) + ",0 C" + Math.round(W * 0.50) + "," + Math.round(H * 0.35) + " " + Math.round(W * 0.39) + "," + Math.round(H * 0.72) + " " + Math.round(W * 0.48) + "," + H,
      "M" + Math.round(W * 0.63) + ",0 C" + Math.round(W * 0.69) + "," + Math.round(H * 0.30) + " " + Math.round(W * 0.60) + "," + Math.round(H * 0.68) + " " + Math.round(W * 0.68) + "," + H,
      "M0," + Math.round(H * 0.35) + " Q" + Math.round(W * 0.30) + "," + Math.round(H * 0.28) + " " + Math.round(W * 0.62) + "," + Math.round(H * 0.39) + " T" + W + "," + Math.round(H * 0.32),
      "M0," + Math.round(H * 0.72) + " Q" + Math.round(W * 0.35) + "," + Math.round(H * 0.78) + " " + Math.round(W * 0.68) + "," + Math.round(H * 0.67) + " T" + W + "," + Math.round(H * 0.75)
    ];
    contours.forEach(function (d, idx) {
      svgEl("path", { d: d, fill: "none", stroke: idx === 0 ? "#A9C2CF" : "#C9C5B9", "stroke-width": idx === 0 ? 1.4 : 1, "stroke-dasharray": idx > 3 ? "4 4" : "none" }, bg);
    });

    /* 도엽 상단 좌표 격자 띠 (A~E, 상단 배치로 하단 거점 라벨과 분리) */
    if (!mini) {
      svgEl("rect", { x: 0, y: 0, width: W, height: 22, fill: "rgba(251,250,247,0.82)" }, bg);
      svgEl("line", { x1: 0, y1: 22, x2: W, y2: 22, stroke: "#C9C5B9", "stroke-width": 0.9 }, bg);
      var cols = ["A 서부항만", "B 중부산지", "C 동부공단", "D 광역허브", "E 판매망"];
      var ci, gx;
      for (ci = 0; ci < 5; ci++) {
        gx = Math.round((W / 5) * ci + W / 10);
        if (ci > 0) {
          svgEl("line", { x1: Math.round((W / 5) * ci), y1: 0, x2: Math.round((W / 5) * ci), y2: H, stroke: "#D5D1C6", "stroke-width": 0.75 }, bg);
        }
        var t = svgEl("text", { x: gx, y: 15, "class": "grid-tick", "text-anchor": "middle" }, bg);
        t.textContent = cols[ci];
      }
      var ri, gy;
      for (ri = 1; ri <= 2; ri++) {
        gy = Math.round(22 + ((H - 22) / 3) * ri);
        svgEl("line", { x1: 0, y1: gy, x2: W, y2: gy, stroke: "#D5D1C6", "stroke-width": 0.75 }, bg);
      }
    }

    /* 노드 위치 계산 */
    var pos = {};
    NODES.forEach(function (n) { pos[n.id] = nodePos(n, W, H, compact, mini); });

    /* 납품 길 레이어 */
    var edgeLayer = svgEl("g", { "class": "map-edges" }, svg);
    var edgeEls = {};
    EDGES.forEach(function (e) {
      var p1 = pos[e.from], p2 = pos[e.to];
      var dx = (p2.x - p1.x) * 0.45;
      var d = "M" + p1.x + "," + p1.y + " C" + Math.round(p1.x + dx) + "," + p1.y + " " + Math.round(p2.x - dx) + "," + p2.y + " " + p2.x + "," + p2.y;
      var path = svgEl("path", { d: d, "class": "edge", "data-edge": e.id, pathLength: "1" }, edgeLayer);
      edgeEls[e.id] = path;
    });

    /* 거점 레이어 */
    var nodeLayer = svgEl("g", { "class": "map-nodes" }, svg);
    var nodeEls = {};
    var r = mini ? 7 : (compact ? 7 : 10);
    var ringR = compact ? (r + 3.5) : (r + 5);
    NODES.forEach(function (n) {
      var p = pos[n.id];
      var g = svgEl("g", { "class": "mnode", "data-id": n.id, transform: "translate(" + p.x + "," + p.y + ")" }, nodeLayer);
      if (!mini) {
        g.setAttribute("data-tip", n.name + " · 격자 " + n.gridRank + "위 · 버티는 날 " + n.days + "일 · " + n.products.length + "종");
      }
      svgEl("circle", { cx: 0, cy: 0, r: r + 9, "class": "mnode-hit-area" }, g);
      svgEl("circle", { cx: 0, cy: 0, r: ringR, "class": "mnode-ring" }, g);

      /* 5단계별 도형 기호: 1원료=원, 2가공·포장=마름모, 3공장=사각, 4물류=육각, 5매장=이중원 */
      if (n.tier === 1) {
        svgEl("circle", { cx: 0, cy: 0, r: r, "class": "mnode-shape" }, g);
      } else if (n.tier === 2) {
        var dm = r + 1.5;
        svgEl("polygon", { points: "0," + (-dm) + " " + dm + ",0 0," + dm + " " + (-dm) + ",0", "class": "mnode-shape" }, g);
      } else if (n.tier === 3) {
        svgEl("rect", { x: -r, y: -r, width: r * 2, height: r * 2, rx: 2, "class": "mnode-shape" }, g);
      } else if (n.tier === 4) {
        var hx = r + 1, hy = Math.round((r + 1) * 0.86);
        svgEl("polygon", { points: (-hx) + ",0 " + (-Math.round(hx / 2)) + "," + (-hy) + " " + Math.round(hx / 2) + "," + (-hy) + " " + hx + ",0 " + Math.round(hx / 2) + "," + hy + " " + (-Math.round(hx / 2)) + "," + hy, "class": "mnode-shape" }, g);
      } else {
        svgEl("circle", { cx: 0, cy: 0, r: r + 1, "class": "mnode-shape" }, g);
        svgEl("circle", { cx: 0, cy: 0, r: Math.max(3, r - 4), fill: "none", "stroke-width": 1.3, "class": "mnode-inner", "pointer-events": "none" }, g);
      }

      /* 차단 시 X 표식 */
      var xr = Math.max(3.5, r - 3);
      svgEl("path", { d: "M" + (-xr) + "," + (-xr) + " L" + xr + "," + xr + " M" + xr + "," + (-xr) + " L" + (-xr) + "," + xr, "class": "mnode-x" }, g);

      if (showLabels) {
        var lbl = svgEl("text", { x: 0, y: r + (compact ? 20 : 20), "class": "mnode-lbl", "data-lbl": n.id }, g);
        lbl.textContent = n.short;
      }
      nodeEls[n.id] = g;
    });

    return { pos: pos, edgeEls: edgeEls, nodeEls: nodeEls };
  }

  /* 6. 확인 식용 공통 도우미 (Edge · IE11 양쪽 호환) */
  function hasCls(el, cls) {
    if (!el || el.nodeType !== 1) { return false; }
    var c = el.getAttribute("class") || "";
    return (" " + c + " ").indexOf(" " + cls + " ") >= 0;
  }

  function up(el, cls, attr) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cls && hasCls(cur, cls)) { return cur; }
      if (attr && cur.hasAttribute && cur.hasAttribute(attr)) { return cur; }
      cur = cur.parentNode;
    }
    return null;
  }

  function setCls(el, cls, on) {
    if (!el) { return; }
    if (window.PH && window.PH.toggle) { window.PH.toggle(el, cls, !!on); return; }
    if (on) { el.classList.add(cls); } else { el.classList.remove(cls); }
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    var ev;
    try {
      ev = new MouseEvent("click", { bubbles: true, cancelable: true });
    } catch (e) {
      ev = document.createEvent("MouseEvents");
      ev.initMouseEvent("click", true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    el.dispatchEvent(ev);
    return true;
  }

  function checkData() {
    var totalRev = 0;
    PRODUCTS.forEach(function (p) { totalRev += p.rev; });
    var s01 = simulate("N01", []);
    var s12 = simulate("N12", []);
    var rec = portfolio(["M01", "M02", "M03"]);
    return "p=" + PRODUCTS.length + ";n=" + NODES.length + ";e=" + EDGES.length + ";m=" + MEASURES.length +
      ";rev=" + totalRev +
      ";n01=" + s01.days + "," + s01.stoppedCount + "," + s01.loss + "," + s01.brokenEdges.length +
      ";n12=" + s12.days + "," + s12.stoppedCount + "," + s12.loss + "," + s12.brokenEdges.length +
      ";rec=" + rec.cost.toFixed(1) + "," + rec.minDays + "," + rec.critCount;
  }

  function checkOverlap(sel) {
    var els = document.querySelectorAll(sel);
    var rects = [], i, j, r, hits = 0;
    for (i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width > 0 && r.height > 0) { rects.push(r); }
    }
    for (i = 0; i < rects.length; i++) {
      for (j = i + 1; j < rects.length; j++) {
        if (rects[i].left < rects[j].right - 1 && rects[j].left < rects[i].right - 1 &&
            rects[i].top < rects[j].bottom - 1 && rects[j].top < rects[i].bottom - 1) {
          hits++;
        }
      }
    }
    return hits;
  }

  function hasDirectText(el) {
    var n;
    for (n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { return true; }
    }
    return false;
  }

  function isExemptFont(el) {
    var exempt = ["ph-dock", "ph-hint", "ph-editbar", "ph-picker", "map-eyebrow", "map-footnote", "grid-tick", "axis-tick"];
    var cur = el, i;
    while (cur && cur.nodeType === 1) {
      for (i = 0; i < exempt.length; i++) {
        if (hasCls(cur, exempt[i])) { return true; }
      }
      cur = cur.parentNode;
    }
    return false;
  }

  function checkMinFont() {
    var all = document.body.getElementsByTagName("*");
    var bad = 0, i, el, cs, r;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (/^(SCRIPT|STYLE|TITLE|DESC)$/i.test(el.tagName)) { continue; }
      if (!hasDirectText(el)) { continue; }
      if (isExemptFont(el)) { continue; }
      r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function noOverflow() {
    return String(document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720);
  }

  function formatProducts(pids, maxShow) {
    var lim = maxShow || 4;
    if (!pids.length) { return "품절 품목 없음"; }
    var names = pids.slice(0, lim).map(function (id) { return PROD_MAP[id] ? PROD_MAP[id].name : id; });
    var txt = names.join(" · ");
    if (pids.length > lim) { txt += " 외 " + (pids.length - lim) + "종"; }
    return txt;
  }

  window.D20 = {
    PRODUCTS: PRODUCTS,
    NODES: NODES,
    EDGES: EDGES,
    MEASURES: MEASURES,
    BUDGET_LIMIT: BUDGET_LIMIT,
    byId: function (id) { return NODE_MAP[id] || null; },
    prodById: function (id) { return PROD_MAP[id] || null; },
    measureById: function (id) { return MEAS_MAP[id] || null; },
    measureByNode: function (nid) { return MEAS_BY_NODE[nid] || null; },
    byGrid: byGrid,
    byReal: byReal,
    simulate: simulate,
    portfolio: portfolio,
    renderMap: renderMap,
    svgEl: svgEl,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    up: up,
    setCls: setCls,
    tap: tap,
    checkData: checkData,
    checkOverlap: checkOverlap,
    checkMinFont: checkMinFont,
    noOverflow: noOverflow,
    formatProducts: formatProducts
  };
}(window, document));
