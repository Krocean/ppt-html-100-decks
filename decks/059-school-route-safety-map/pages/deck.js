/* Deck 059 shared data, SVG map builders, calculators, and probe helpers */
(function (window, document) {
  "use strict";

  var M59 = window.M59 = {};

  M59.TYPES = [
    { id: "blind", label: "사각지대", color: "#B3321F", soft: "#FBECE9", symbol: "▲",
      rule: "담장·모퉁이 때문에 5 m 앞 차나 사람이 보이지 않을 때",
      examples: ["후문 삼거리 모퉁이(#01)", "후문 앞 꺾임 모퉁이(#04)"] },
    { id: "park", label: "불법 주차", color: "#9A4D08", soft: "#FCF1E4", symbol: "■",
      rule: "골목·모퉁이 주정차로 걷는 폭이 1 m 아래로 좁아질 때",
      examples: ["후문 골목 입구(#02)", "느티빌라 1동 앞(#14)"] },
    { id: "cross", label: "건널목", color: "#1A5485", soft: "#EAF2F9", symbol: "◆",
      rule: "신호가 없거나 정지선이 흐려 차가 멈추지 않고 지나갈 때",
      examples: ["정문 사거리 건널목(#05)", "새싹도서관 사거리(#20)"] },
    { id: "sidewalk", label: "보도 없음", color: "#5E3E8C", soft: "#F2ECF9", symbol: "●",
      rule: "차도와 보행로 경계가 없어 차 옆으로 바로 걸어야 할 때",
      examples: ["골목 중간 담장길(#03)", "느티가게 앞 골목(#17)"] },
    { id: "dark", label: "파손·어두움", color: "#245D44", soft: "#EAF4EE", symbol: "⬡",
      rule: "보도블록이 꺼졌거나 가로등·난간이 고장 나 발이 걸릴 때",
      examples: ["전봇대 옆 보도블록(#13)", "솔밭공원 서쪽 울타리(#30)"] }
  ];

  M59.TYPE_MAP = {};
  M59.TYPES.forEach(function (t) { M59.TYPE_MAP[t.id] = t; });

  M59.TRUNKS = {
    back: "M 354 244 L 406 232 L 448 252 L 488 240 L 506 244",
    front: "M 566 360 L 566 288"
  };

  M59.ROUTES = [
    { id: "R1", n: 1, name: "버들아파트 정문", short: "버들아파트", gate: "back", dist: "580m · 8분",
      sx: 76, sy: 86, lx: 76, ly: 58,
      ownPath: "M 76 86 L 160 86 L 232 128 L 298 182 L 354 244",
      fullPath: "M 76 86 L 160 86 L 232 128 L 298 182 L 354 244 L 406 232 L 448 252 L 488 240 L 506 244",
      pins: ["P07","P08","P09","P01","P02","P03","P04"], korCount: "일곱" },
    { id: "R2", n: 2, name: "샛강천 다리 앞", short: "샛강천 다리", gate: "back", dist: "510m · 7분",
      sx: 370, sy: 36, lx: 396, ly: 62,
      ownPath: "M 370 36 L 370 70 L 388 116 L 396 162 L 366 200 L 354 244",
      fullPath: "M 370 36 L 370 70 L 388 116 L 396 162 L 366 200 L 354 244 L 406 232 L 448 252 L 488 240 L 506 244",
      pins: ["P10","P11","P12","P13","P01","P02","P03","P04"], korCount: "여덟" },
    { id: "R3", n: 3, name: "느티마을 빌라촌", short: "느티마을", gate: "back", dist: "640m · 9분",
      sx: 56, sy: 256, lx: 56, ly: 292,
      ownPath: "M 56 256 L 94 210 L 148 194 L 204 204 L 256 236 L 310 246 L 354 244",
      fullPath: "M 56 256 L 94 210 L 148 194 L 204 204 L 256 236 L 310 246 L 354 244 L 406 232 L 448 252 L 488 240 L 506 244",
      pins: ["P14","P15","P16","P17","P18","P19","P01","P02","P03","P04"], korCount: "열" },
    { id: "R4", n: 4, name: "새싹도서관 사거리", short: "새싹도서관", gate: "back", dist: "620m · 9분",
      sx: 82, sy: 434, lx: 62, ly: 406,
      ownPath: "M 82 434 L 136 412 L 190 382 L 242 348 L 292 310 L 334 290 L 354 244",
      fullPath: "M 82 434 L 136 412 L 190 382 L 242 348 L 292 310 L 334 290 L 354 244 L 406 232 L 448 252 L 488 240 L 506 244",
      pins: ["P20","P21","P22","P23","P24","P01","P02","P03","P04"], korCount: "아홉" },
    { id: "R5", n: 5, name: "버들로 버스정류장", short: "버들로 정류장", gate: "front", dist: "490m · 7분",
      sx: 264, sy: 468, lx: 264, ly: 502,
      ownPath: "M 264 468 L 330 464 L 398 452 L 460 430 L 514 398 L 566 360",
      fullPath: "M 264 468 L 330 464 L 398 452 L 460 430 L 514 398 L 566 360 L 566 288",
      pins: ["P25","P26","P27","P28","P29","P05","P06"], korCount: "일곱" },
    { id: "R6", n: 6, name: "솔밭공원 동쪽 입구", short: "솔밭공원", gate: "front", dist: "460m · 6분",
      sx: 696, sy: 152, lx: 696, ly: 120,
      ownPath: "M 696 152 L 692 224 L 678 296 L 638 354 L 566 360",
      fullPath: "M 696 152 L 692 224 L 678 296 L 638 354 L 566 360 L 566 288",
      pins: ["P30","P31","P32","P05","P06"], korCount: "다섯" }
  ];

  M59.ROUTE_MAP = {};
  M59.ROUTES.forEach(function (r) { M59.ROUTE_MAP[r.id] = r; });

  M59.PINS = [
    { id: "P01", n: 1, x: 364, y: 244, type: "blind", seg: "후문 공통", place: "후문 삼거리 모퉁이", meta: "화 · 최도윤", note: "높은 벽돌 담장 때문에 좌회전 차가 바로 앞에서 나타나요." },
    { id: "P02", n: 2, x: 406, y: 232, type: "park", seg: "후문 공통", place: "후문 골목 입구", meta: "화 · 최도윤", note: "아침마다 승용차 두 대가 세워져 걷는 폭이 한 뼘뿐이에요." },
    { id: "P03", n: 3, x: 448, y: 252, type: "sidewalk", seg: "후문 공통", place: "골목 중간 담장길", meta: "수 · 최도윤", note: "보도 선이 없어 차가 지나가면 벽에 등을 붙이고 멈춰요." },
    { id: "P04", n: 4, x: 488, y: 240, type: "blind", seg: "후문 공통", place: "후문 앞 꺾임 모퉁이", meta: "목 · 최도윤", note: "90도로 꺾인 코너에 반사경이 없어 학생과 차가 마주쳐요." },
    { id: "P05", n: 5, x: 566, y: 360, type: "cross", seg: "정문 공통", place: "정문 사거리 건널목", meta: "화 · 임하은", note: "정지선이 닳아서 차가 횡단보도 앞까지 밀고 들어와요." },
    { id: "P06", n: 6, x: 566, y: 314, type: "park", seg: "정문 공통", place: "정문 앞 진입로", meta: "수 · 임하은", note: "등교 시켜 주는 차가 정문 앞에 서서 뒤차가 중앙선을 넘어요." },
    { id: "P07", n: 7, x: 128, y: 86, type: "cross", seg: "R1 버들아파트", place: "버들아파트 앞", meta: "화 · 강서윤", note: "신호등 없는 건널목이라 출근 차량이 속도를 줄이지 않아요." },
    { id: "P08", n: 8, x: 206, y: 114, type: "park", seg: "R1 버들아파트", place: "상가 모퉁이 주차", meta: "화 · 강서윤", note: "1톤 트럭이 물건을 내리느라 횡단보도 입구를 가려요." },
    { id: "P09", n: 9, x: 282, y: 168, type: "sidewalk", seg: "R1 버들아파트", place: "학원가 좁은 갓길", meta: "수 · 강서윤", note: "전봇대와 간판이 인도를 차지해 차도로 내려서게 돼요." },
    { id: "P10", n: 10, x: 370, y: 70, type: "dark", seg: "R2 샛강천 다리", place: "샛강교 내려오는 계단", meta: "화 · 강서윤", note: "계단 끝 손잡이가 흔들리고 비가 오면 물이 고여 미끄러워요." },
    { id: "P11", n: 11, x: 388, y: 116, type: "cross", seg: "R2 샛강천 다리", place: "강변 자전거길 교차", meta: "수 · 강서윤", note: "빠르게 내려오는 자전거와 등교하는 학생의 동선이 겹쳐요." },
    { id: "P12", n: 12, x: 396, y: 162, type: "blind", seg: "R2 샛강천 다리", place: "북쪽 주택가 꺾임길", meta: "수 · 강서윤", note: "주차장 입구 벽이 높아 나오는 차를 미리 알아채기 어려워요." },
    { id: "P13", n: 13, x: 366, y: 200, type: "dark", seg: "R2 샛강천 다리", place: "전봇대 옆 보도블록", meta: "목 · 강서윤", note: "보도블록 세 장이 5 cm쯤 꺼져 발목이 꺾일 뻔했어요." },
    { id: "P14", n: 14, x: 76, y: 234, type: "park", seg: "R3 느티마을", place: "느티빌라 1동 앞", meta: "화 · 오지호", note: "길 양쪽에 밤샘 주차된 차가 줄지어 한 줄로만 걸어요." },
    { id: "P15", n: 15, x: 124, y: 198, type: "blind", seg: "R3 느티마을", place: "빌라 3동 모퉁이", meta: "화 · 오지호", note: "담장 너머 골목이 전혀 안 보여 차 소리에만 의지해요." },
    { id: "P16", n: 16, x: 178, y: 196, type: "dark", seg: "R3 느티마을", place: "빗물받이 덮개 틈", meta: "수 · 오지호", note: "철제 덮개 한쪽이 들썩거리고 틈이 벌어져 신발이 걸려요." },
    { id: "P17", n: 17, x: 230, y: 218, type: "sidewalk", seg: "R3 느티마을", place: "느티가게 앞 골목", meta: "수 · 오지호", note: "차 두 대가 엇갈릴 때 학생이 피할 턱이나 보도가 없어요." },
    { id: "P18", n: 18, x: 278, y: 244, type: "park", seg: "R3 느티마을", place: "상가 앞 오토바이", meta: "목 · 오지호", note: "인도 턱에 세워 둔 오토바이 때문에 차도로 돌아 나가요." },
    { id: "P19", n: 19, x: 322, y: 246, type: "blind", seg: "R3 느티마을", place: "빨래방 앞 급커브", meta: "목 · 오지호", note: "간판과 실외기가 시야를 막아 나오는 자전거를 놓치기 쉬워요." },
    { id: "P20", n: 20, x: 122, y: 418, type: "cross", seg: "R4 새싹도서관", place: "새싹도서관 사거리", meta: "화 · 오지호", note: "보행 신호가 14초로 짧아 끝부분에서는 뛰어서 건너요." },
    { id: "P21", n: 21, x: 176, y: 390, type: "sidewalk", seg: "R4 새싹도서관", place: "공사 가림막 옆길", meta: "수 · 오지호", note: "보수 공사 가림막이 보도를 절반 가려 차도 가장자리로 걸어요." },
    { id: "P22", n: 22, x: 228, y: 356, type: "dark", seg: "R4 새싹도서관", place: "가로수 뿌리 구간", meta: "수 · 오지호", note: "은행나무 뿌리가 블록을 밀어 올려 넘어질 위험이 커요." },
    { id: "P23", n: 23, x: 278, y: 320, type: "blind", seg: "R4 새싹도서관", place: "상가 지하 출구", meta: "목 · 오지호", note: "지하에서 올라오는 차가 보도를 가로지르는데 경보등이 꺼졌어요." },
    { id: "P24", n: 24, x: 334, y: 290, type: "park", seg: "R4 새싹도서관", place: "문구점 앞 모퉁이", meta: "목 · 오지호", note: "아침 납품 차량이 모퉁이에 정차해 삼거리 시야를 가려요." },
    { id: "P25", n: 25, x: 306, y: 466, type: "cross", seg: "R5 버들로 정류장", place: "버들로 정류장 앞", meta: "화 · 임하은", note: "버스에서 내린 직후 우회전 차량과 바로 마주치는 자리예요." },
    { id: "P26", n: 26, x: 368, y: 458, type: "blind", seg: "R5 버들로 정류장", place: "육교 기둥 아래", meta: "화 · 임하은", note: "굵은 육교 기둥이 건널목 진입자를 가려 운전자가 늦게 봐요." },
    { id: "P27", n: 27, x: 428, y: 442, type: "park", seg: "R5 버들로 정류장", place: "편의점 앞 택배차", meta: "수 · 임하은", note: "인도 위까지 올라온 택배차 때문에 큰길 쪽으로 비켜 걸어요." },
    { id: "P28", n: 28, x: 480, y: 418, type: "cross", seg: "R5 버들로 정류장", place: "버들로 지선 건널목", meta: "수 · 임하은", note: "점멸 신호만 켜져 있어 차가 멈출 때까지 오래 기다려요." },
    { id: "P29", n: 29, x: 524, y: 390, type: "sidewalk", seg: "R5 버들로 정류장", place: "정문 사거리 진입로", meta: "목 · 임하은", note: "우회전 차로가 넓어지면서 보도가 좁아져 어깨가 스쳐요." },
    { id: "P30", n: 30, x: 692, y: 206, type: "dark", seg: "R6 솔밭공원", place: "솔밭공원 서쪽 울타리", meta: "화 · 임하은", note: "가로등 두 개가 꺼져 흐린 날 아침에는 발밑이 어두워요." },
    { id: "P31", n: 31, x: 676, y: 296, type: "blind", seg: "R6 솔밭공원", place: "공원 출구 내리막", meta: "수 · 임하은", note: "나무 울타리에 가려 내려오는 자전거가 코앞에서 나타나요." },
    { id: "P32", n: 32, x: 624, y: 356, type: "cross", seg: "R6 솔밭공원", place: "동쪽 사거리 건널목", meta: "목 · 임하은", note: "과속방지턱이 멀어 내리막 차들이 빠르게 통과해요." }
  ];

  M59.PIN_MAP = {};
  M59.PINS.forEach(function (p) { M59.PIN_MAP[p.id] = p; });

  M59.SLOTS = {
    all: { id: "all", label: "20분 전체", stu: 118, car: 41, near: 11, note: "평균 30초마다 차 1대, 1분마다 학생 약 6명이 좁은 골목을 지나요." },
    s1:  { id: "s1",  label: "08:10~15", stu: 22,  car: 9,  near: 2,  note: "이른 등교 학생과 출근 차량이 만나기 시작해요." },
    s2:  { id: "s2",  label: "08:15~20", stu: 34,  car: 12, near: 3,  note: "두 명씩 나란히 걷다 차가 오면 일렬로 붙어 서요." },
    s3:  { id: "s3",  label: "08:20~25", stu: 41,  car: 13, near: 5,  note: "가장 붐비는 5분, 23초마다 차가 지나며 다섯 번 멈칫했어요." },
    s4:  { id: "s4",  label: "08:25~30", stu: 21,  car: 7,  near: 1,  note: "지각 직전 뛰는 학생이 모퉁이에서 급정거 차와 마주쳐요." }
  };

  M59.EXTRA_SPOTS = [
    { id: "E1", label: "체육관 뒤 담장", x: 566, y: 134 },
    { id: "E2", label: "북쪽 울타리길", x: 486, y: 154 },
    { id: "E3", label: "상가 샛길", x: 252, y: 188 },
    { id: "E4", label: "정문 오른 모퉁이", x: 618, y: 304 },
    { id: "E5", label: "아파트 뒤편 길", x: 132, y: 146 },
    { id: "E6", label: "공원 남쪽 계단", x: 662, y: 412 }
  ];
  M59.EXTRA_MAP = {};
  M59.EXTRA_SPOTS.forEach(function (e) { M59.EXTRA_MAP[e.id] = e; });

  var NS = "http://www.w3.org/2000/svg";
  function elSvg(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag), k;
    if (attrs) {
      for (k in attrs) { if (attrs.hasOwnProperty(k)) { el.setAttribute(k, String(attrs[k])); } }
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }
  M59.elSvg = elSvg;

  M59.pinShapeAttrs = function (type, cx, cy, r) {
    var pts;
    if (type === "blind") {
      pts = cx + "," + (cy - r - 5) + " " + (cx + r + 5) + "," + (cy + r + 1) + " " + (cx - r - 5) + "," + (cy + r + 1);
      return { tag: "polygon", attrs: { points: pts } };
    }
    if (type === "park") {
      return { tag: "rect", attrs: { x: cx - r, y: cy - r, width: r * 2, height: r * 2, rx: 3 } };
    }
    if (type === "cross") {
      pts = cx + "," + (cy - r - 3) + " " + (cx + r + 4) + "," + cy + " " + cx + "," + (cy + r + 3) + " " + (cx - r - 4) + "," + cy;
      return { tag: "polygon", attrs: { points: pts } };
    }
    if (type === "dark") {
      var a = [], i, ang;
      for (i = 0; i < 6; i++) {
        ang = (Math.PI / 3) * i - Math.PI / 6;
        a.push((cx + (r + 1) * Math.cos(ang)).toFixed(1) + "," + (cy + (r + 1) * Math.sin(ang)).toFixed(1));
      }
      return { tag: "polygon", attrs: { points: a.join(" ") } };
    }
    return { tag: "circle", attrs: { cx: cx, cy: cy, r: r } };
  };

  /* Draw reusable base neighborhood survey map into an <svg viewBox="0 0 760 520"> */
  M59.drawBaseMap = function (svg, opts) {
    opts = opts || {};
    svg.innerHTML = "";
    svg.setAttribute("viewBox", "0 0 760 520");

    /* 1. Paper ground & light survey grid */
    var bgG = elSvg("g", { "class": "map-bg" }, svg);
    elSvg("rect", { x: 0, y: 0, width: 760, height: 520, fill: "#FBF8F1" }, bgG);
    var gx, gy;
    for (gx = 80; gx < 760; gx += 80) {
      elSvg("line", { x1: gx, y1: 0, x2: gx, y2: 520, stroke: "#ECE5D5", "stroke-width": 1 }, bgG);
    }
    for (gy = 80; gy < 520; gy += 80) {
      elSvg("line", { x1: 0, y1: gy, x2: 760, y2: gy, stroke: "#ECE5D5", "stroke-width": 1 }, bgG);
    }

    /* 2. Landcover blocks (openstreetmap-carto low-saturation principle) */
    var landG = elSvg("g", { "class": "map-land" }, svg);
    var blocks = [
      [26, 62, 126, 84], [176, 140, 108, 46], [24, 158, 120, 48],
      [24, 304, 152, 82], [202, 274, 104, 58], [420, 68, 72, 120],
      [414, 286, 114, 96], [268, 370, 144, 62], [634, 394, 106, 46]
    ];
    blocks.forEach(function (b) {
      elSvg("rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 6, fill: "#EFE9DC", stroke: "#DDD5C3", "stroke-width": 1 }, landG);
    });

    /* River: 샛강천 */
    elSvg("path", { d: "M 0 28 Q 190 12 380 28 T 760 22 L 760 44 Q 570 50 380 48 T 0 48 Z", fill: "#C7E3F0", stroke: "#8ABBD1", "stroke-width": 1.2 }, landG);
    elSvg("rect", { x: 356, y: 18, width: 28, height: 34, rx: 3, fill: "#F7F3EA", stroke: "#8D8475", "stroke-width": 1.5 }, landG);

    /* Park: 솔밭공원 */
    elSvg("polygon", { points: "646,64 744,64 748,298 676,320 644,274", fill: "#D6E8C8", stroke: "#9BBF86", "stroke-width": 1.2 }, landG);
    /* Simple hand-drawn pine circles in park */
    [[672,102],[712,96],[726,144],[674,166],[722,208],[668,242],[714,264]].forEach(function (t) {
      elSvg("circle", { cx: t[0], cy: t[1], r: 10, fill: "#BDD8AA", stroke: "#8CB075", "stroke-width": 1 }, landG);
    });

    /* School campus: 샛강중학교 */
    elSvg("rect", { x: 506, y: 126, width: 120, height: 162, rx: 8, fill: "#F5E5B8", stroke: "#B59348", "stroke-width": 1.8 }, landG);
    /* Track oval */
    elSvg("rect", { x: 522, y: 138, width: 88, height: 48, rx: 22, fill: "#FAF0D3", stroke: "#C9AA62", "stroke-width": 1.4, "stroke-dasharray": "4 3" }, landG);
    /* School building */
    elSvg("rect", { x: 518, y: 202, width: 96, height: 68, rx: 4, fill: "#E5C98B", stroke: "#8D6D29", "stroke-width": 1.8 }, landG);
    /* Gates */
    elSvg("rect", { x: 501, y: 235, width: 10, height: 18, rx: 2, fill: "#B3321F" }, landG);
    elSvg("rect", { x: 557, y: 283, width: 18, height: 10, rx: 2, fill: "#1B4965" }, landG);

    /* Main road: 버들로 */
    var roadG = elSvg("g", { "class": "map-roads" }, svg);
    elSvg("path", { d: "M 0 468 L 760 468", fill: "none", stroke: "#C4BCAE", "stroke-width": 26 }, roadG);
    elSvg("path", { d: "M 0 468 L 760 468", fill: "none", stroke: "#F6F2E9", "stroke-width": 22 }, roadG);
    elSvg("path", { d: "M 0 468 L 760 468", fill: "none", stroke: "#BEB5A4", "stroke-width": 1.5, "stroke-dasharray": "10 8" }, roadG);

    /* Road casings for all 6 routes + 2 trunks */
    var allPaths = M59.ROUTES.map(function (r) { return r.ownPath; }).concat([M59.TRUNKS.back, M59.TRUNKS.front]);
    allPaths.forEach(function (d) {
      elSvg("path", { d: d, fill: "none", stroke: "#C8C0B0", "stroke-width": 14, "stroke-linecap": "round", "stroke-linejoin": "round" }, roadG);
    });
    allPaths.forEach(function (d) {
      elSvg("path", { d: d, fill: "none", stroke: "#FFFFFF", "stroke-width": 10, "stroke-linecap": "round", "stroke-linejoin": "round" }, roadG);
    });

    /* Subtle hand-drawn emphasis on 후문 골목 alley boundary */
    elSvg("rect", { x: 344, y: 214, width: 164, height: 58, rx: 14, fill: "none", stroke: "#D9A89E", "stroke-width": 1.6, "stroke-dasharray": "6 4" }, roadG);

    /* White-ringed junction markers (d3-tube-map rule) */
    elSvg("circle", { cx: 354, cy: 244, r: 8, fill: "#FFFFFF", stroke: "#4A524D", "stroke-width": 2.4 }, roadG);
    elSvg("circle", { cx: 566, cy: 360, r: 8, fill: "#FFFFFF", stroke: "#4A524D", "stroke-width": 2.4 }, roadG);

    /* Decorative geographic labels (.map-deco, 14px) */
    var lblG = elSvg("g", { "class": "map-labels" }, svg);
    function addLbl(x, y, txt, color, anchor) {
      var t = elSvg("text", { x: x, y: y, fill: color || "#4A524D", "class": "map-deco", "text-anchor": anchor || "middle" }, lblG);
      t.textContent = txt;
    }
    addLbl(175, 38, "샛강천", "#1A5485");
    addLbl(566, 240, "샛강중학교", "#1E2421");
    addLbl(566, 166, "운동장", "#6D5624");
    addLbl(498, 286, "후문", "#B3321F", "end");
    addLbl(592, 300, "정문", "#1B4965", "start");
    addLbl(444, 206, "후문 골목 (120m)", "#B3321F");
    if (!opts.hideParkLabel) { addLbl(696, 86, "솔밭공원", "#245D44"); }
    addLbl(668, 473, "버들로 (큰길)", "#4A524D");

    /* Compass rose + scale bar (top-left/bottom-right quiet corners) */
    var metaG = elSvg("g", { "class": "map-meta" }, svg);
    elSvg("circle", { cx: 722, cy: 40, r: 16, fill: "#FFFFFF", stroke: "#B5AC99", "stroke-width": 1.4 }, metaG);
    elSvg("polygon", { points: "722,27 726,41 722,38 718,41", fill: "#1B4965" }, metaG);
    var nTxt = elSvg("text", { x: 722, y: 52, fill: "#1B4965", "class": "map-deco", "text-anchor": "middle" }, metaG);
    nTxt.textContent = "N";
    /* Scale bar bottom-right */
    elSvg("rect", { x: 632, y: 486, width: 108, height: 28, rx: 4, fill: "#FFFFFF", stroke: "#CFC7B6", "stroke-width": 1 }, metaG);
    elSvg("line", { x1: 644, y1: 508, x2: 724, y2: 508, stroke: "#1E2421", "stroke-width": 2 }, metaG);
    elSvg("line", { x1: 644, y1: 504, x2: 644, y2: 511, stroke: "#1E2421", "stroke-width": 2 }, metaG);
    elSvg("line", { x1: 724, y1: 504, x2: 724, y2: 511, stroke: "#1E2421", "stroke-width": 2 }, metaG);
    var scTxt = elSvg("text", { x: 684, y: 500, fill: "#4A524D", "class": "map-deco", "text-anchor": "middle" }, metaG);
    scTxt.textContent = "0   100m";

    /* Layer placeholders for caller */
    return {
      routes: elSvg("g", { "class": "map-routes-layer" }, svg),
      pins: elSvg("g", { "class": "map-pins-layer" }, svg),
      top: elSvg("g", { "class": "map-top-layer" }, svg)
    };
  };

  /* Hand-drawn field sketch SVG (roughjs double-stroke principle, pre-baked) */
  M59.typeSketchSvg = function (typeId) {
    var t = M59.TYPE_MAP[typeId] || M59.TYPES[0];
    var hdr = '<svg viewBox="0 0 380 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;">' +
      '<rect x="0" y="0" width="380" height="180" fill="#FBF8F1"/>' +
      '<path d="M 10 156 Q 190 154 370 157" fill="none" stroke="#CFC7B6" stroke-width="2"/>';
    if (typeId === "blind") {
      return hdr +
        '<rect x="24" y="24" width="138" height="106" fill="#E8DFCE" stroke="#7A6E5D" stroke-width="2.5"/>' +
        '<path d="M 25 26 L 163 25 L 161 131 L 23 129 Z" fill="none" stroke="#7A6E5D" stroke-width="1.2"/>' +
        '<path d="M 162 24 L 162 154 M 162 130 L 352 130" fill="none" stroke="#8C8272" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<polygon points="162,130 278,34 328,130" fill="#FBECE9" stroke="#B3321F" stroke-width="1.8" stroke-dasharray="5 4"/>' +
        '<rect x="242" y="72" width="66" height="36" rx="8" fill="#D94E28" stroke="#1E2421" stroke-width="2"/>' +
        '<circle cx="132" cy="144" r="10" fill="#1B4965"/><line x1="132" y1="154" x2="132" y2="170" stroke="#1B4965" stroke-width="4" stroke-linecap="round"/>' +
        '<text x="93" y="82" class="map-deco" fill="#4A524D" text-anchor="middle">높은 담장</text>' +
        '<text x="275" y="96" class="map-deco" fill="#FFFFFF" text-anchor="middle">진입 차량</text>' +
        '<text x="206" y="48" class="map-deco" fill="#B3321F" text-anchor="middle">시야 가림</text></svg>';
    }
    if (typeId === "park") {
      return hdr +
        '<rect x="24" y="20" width="332" height="24" fill="#E8DFCE" stroke="#7A6E5D" stroke-width="2"/>' +
        '<rect x="48" y="46" width="108" height="44" rx="8" fill="#FCF1E4" stroke="#9A4D08" stroke-width="2.5"/>' +
        '<rect x="176" y="46" width="108" height="44" rx="8" fill="#FCF1E4" stroke="#9A4D08" stroke-width="2.5"/>' +
        '<rect x="116" y="108" width="96" height="40" rx="8" fill="#1B4965" stroke="#1E2421" stroke-width="2"/>' +
        '<line x1="48" y1="98" x2="332" y2="98" stroke="#9A4D08" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<text x="102" y="73" class="map-deco" fill="#9A4D08" text-anchor="middle">불법 주차</text>' +
        '<text x="230" y="73" class="map-deco" fill="#9A4D08" text-anchor="middle">불법 주차</text>' +
        '<text x="164" y="133" class="map-deco" fill="#FFFFFF" text-anchor="middle">통행 차량</text>' +
        '<text x="308" y="128" class="map-deco" fill="#B3321F" text-anchor="middle">좁은 틈</text></svg>';
    }
    if (typeId === "cross") {
      return hdr +
        '<rect x="24" y="34" width="332" height="114" fill="#EAE4D8" stroke="#B5AC99" stroke-width="1.5"/>' +
        '<rect x="150" y="42" width="80" height="14" rx="2" fill="#FFFFFF" stroke="#9A9180" stroke-width="1"/>' +
        '<rect x="150" y="68" width="80" height="14" rx="2" fill="#FFFFFF" stroke="#9A9180" stroke-width="1"/>' +
        '<rect x="150" y="94" width="80" height="14" rx="2" fill="#FFFFFF" stroke="#9A9180" stroke-width="1"/>' +
        '<rect x="150" y="120" width="80" height="14" rx="2" fill="#FFFFFF" stroke="#9A9180" stroke-width="1"/>' +
        '<rect x="44" y="68" width="76" height="42" rx="8" fill="#1A5485" stroke="#1E2421" stroke-width="2"/>' +
        '<path d="M 124 89 L 146 89" stroke="#B3321F" stroke-width="3" stroke-linecap="round"/>' +
        '<polygon points="146,89 138,84 138,94" fill="#B3321F"/>' +
        '<circle cx="190" cy="24" r="9" fill="#1B4965"/>' +
        '<text x="82" y="94" class="map-deco" fill="#FFFFFF" text-anchor="middle">주행 차</text>' +
        '<text x="294" y="94" class="map-deco" fill="#1A5485" text-anchor="middle">신호 없음</text></svg>';
    }
    if (typeId === "sidewalk") {
      return hdr +
        '<rect x="24" y="20" width="332" height="24" fill="#E8DFCE" stroke="#7A6E5D" stroke-width="2"/>' +
        '<rect x="24" y="44" width="332" height="106" fill="#EFE9DC" stroke="#CFC7B6" stroke-width="1.5"/>' +
        '<rect x="66" y="76" width="114" height="52" rx="9" fill="#5E3E8C" stroke="#1E2421" stroke-width="2"/>' +
        '<circle cx="242" cy="60" r="10" fill="#1B4965"/>' +
        '<circle cx="272" cy="60" r="10" fill="#1B4965"/>' +
        '<line x1="214" y1="74" x2="306" y2="74" stroke="#B3321F" stroke-width="2.2" stroke-dasharray="4 3"/>' +
        '<text x="123" y="107" class="map-deco" fill="#FFFFFF" text-anchor="middle">차도 교행</text>' +
        '<text x="260" y="98" class="map-deco" fill="#5E3E8C" text-anchor="middle">보도 경계 없음</text></svg>';
    }
    return hdr +
      '<rect x="24" y="96" width="332" height="58" fill="#EAE4D8" stroke="#9A9180" stroke-width="1.5"/>' +
      '<polygon points="142,96 196,96 206,120 152,124" fill="#D4CBB8" stroke="#245D44" stroke-width="2.5"/>' +
      '<path d="M 150 108 L 192 114 M 162 120 L 188 102" stroke="#245D44" stroke-width="2"/>' +
      '<line x1="300" y1="30" x2="300" y2="96" stroke="#4A524D" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M 300 34 L 266 34" stroke="#4A524D" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="264" cy="40" r="8" fill="#D5CCB9" stroke="#4A524D" stroke-width="2"/>' +
      '<text x="174" y="142" class="map-deco" fill="#245D44" text-anchor="middle">꺼진 보도블록</text>' +
      '<text x="228" y="68" class="map-deco" fill="#4A524D" text-anchor="middle">꺼진 가로등</text></svg>';
  };

  /* Slide 5 exact calculation */
  M59.calcClass = function (counts) {
    var c = counts || {}, r1 = +c.R1 || 0, r2 = +c.R2 || 0, r3 = +c.R3 || 0, r4 = +c.R4 || 0, r5 = +c.R5 || 0, r6 = +c.R6 || 0;
    var back = r1 + r2 + r3 + r4;
    var front = r5 + r6;
    var total = back + front;
    var place = "", maxN = 0, pct = 0, winner = "none";
    if (total > 0) {
      if (back > front) { place = "후문 골목"; maxN = back; pct = Math.round(back / total * 100); winner = "back"; }
      else if (front > back) { place = "정문 앞 진입로"; maxN = front; pct = Math.round(front / total * 100); winner = "front"; }
      else { place = "후문 골목과 정문 앞 진입로"; maxN = back; pct = 50; winner = "tie"; }
    }
    return {
      total: total, back: back, front: front, place: place, maxN: maxN, pct: pct, winner: winner,
      backW: back === 0 ? 3 : Math.min(26, +(4 + back * 0.9).toFixed(1)),
      frontW: front === 0 ? 3 : Math.min(26, +(4 + front * 0.9).toFixed(1))
    };
  };

  M59.routeWidth = function (n) {
    return n <= 0 ? 2.5 : Math.min(20, +(3 + n * 1.1).toFixed(1));
  };

  /* Probe & QA helper functions */
  M59.tap = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  };

  M59.err = function () {
    return "err=" + (window.__ihErr ? window.__ihErr.length : 0);
  };

  M59.overflowOk = function () {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  };

  M59.cardFits = function (sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    var r = el.getBoundingClientRect();
    return el.scrollHeight <= el.clientHeight + 2 &&
           el.scrollWidth <= el.clientWidth + 2 &&
           r.bottom <= 718 && r.right <= 1278;
  };

  M59.smallTextCount = function () {
    var all = document.querySelectorAll("body *"), count = 0, i, el, cs, r, hasDirectText, node;
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.closest(".deco-meta, .map-deco, .map-pin-num, .ph-dock, .ph-editbar, .ph-picker, .ph-hint, .ph-shade")) { continue; }
      if (el.classList && (el.classList.contains("deco-meta") || el.classList.contains("map-deco") || el.classList.contains("map-pin-num") || el.classList.contains("sn-txt"))) { continue; }
      hasDirectText = false;
      for (node = el.firstChild; node; node = node.nextSibling) {
        if (node.nodeType === 3 && /\S/.test(node.nodeValue)) { hasDirectText = true; break; }
      }
      if (!hasDirectText) { continue; }
      cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.5) { count++; }
    }
    return count;
  };

  M59.checkData = function () {
    var tc = { blind: 0, park: 0, cross: 0, sidewalk: 0, dark: 0 };
    var minD = 9999, i, j, dx, dy, d;
    for (i = 0; i < M59.PINS.length; i++) {
      tc[M59.PINS[i].type]++;
      for (j = i + 1; j < M59.PINS.length; j++) {
        dx = M59.PINS[i].x - M59.PINS[j].x;
        dy = M59.PINS[i].y - M59.PINS[j].y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < minD) { minD = d; }
      }
    }
    var tStr = [tc.blind, tc.park, tc.cross, tc.sidewalk, tc.dark].join(",");
    return "pins=" + M59.PINS.length + ";routes=" + M59.ROUTES.length + ";types=" + tStr + ";" + (minD >= 40 ? "minDist>=40" : "minDist=" + minD.toFixed(1));
  };
}(window, document));
