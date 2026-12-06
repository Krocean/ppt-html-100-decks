/* Deck 053: Shared Data, Map Renderer, Storage & Verification Helpers */
(function () {
  var NS = "d053.";
  var mem = {};
  var BASE_UTC = Date.UTC(1950, 5, 25); // 1950-06-25
  var TOTAL_DAYS = 1128;
  var TALK_DAY = 380; // 1951-07-10
  var STALE_DAYS = 748; // 1128 - 380
  var FRONT_X = [70, 130, 185, 238, 268, 305, 365];

  // Korean Peninsula silhouette in viewBox 0 0 420 520
  var PENINSULA_D =
    "M 118 174 L 154 156 L 188 134 L 222 126 L 248 114 L 272 92 " +
    "L 306 62 L 332 46 L 368 56 L 354 74 L 344 90 L 328 112 L 308 134 " +
    "L 284 156 L 264 178 L 246 212 L 258 232 L 272 252 L 282 272 " +
    "L 296 294 L 308 316 L 314 344 L 312 368 L 316 386 L 314 408 " +
    "L 302 428 L 276 428 L 244 444 L 224 456 L 190 464 L 172 452 " +
    "L 174 426 L 180 392 L 176 366 L 156 342 L 178 330 L 168 309 " +
    "L 160 294 L 144 282 L 122 280 L 112 260 L 134 240 L 138 216 " +
    "L 146 196 Z";

  var JEJU_D = "M 154 492 Q 176 482 198 492 Q 176 502 154 492 Z";

  var KEYFRAMES = [
    { d: 0, title: "전쟁 발발", y: [281,281,281,281,281,281,281],
      note: "북한군의 남침으로 38도선 전역에서 전투가 시작되었습니다.",
      sub: "새벽 4시, 38도선 전역에서 전쟁이 시작되었습니다." },
    { d: 3, title: "서울 함락", y: [308,310,312,306,298,294,292],
      note: "개전 사흘 만에 전선이 한강을 넘어 서울이 점령되었습니다.",
      sub: "개전 사흘 만에 전선이 한강을 넘어 서울이 함락되었습니다." },
    { d: 26, title: "금강·대전 후퇴", y: [366,368,368,364,355,348,342],
      note: "한 달도 지나지 않아 전선은 충청과 경북까지 밀렸습니다.",
      sub: "전선은 한 달도 되지 않아 충청과 경북까지 밀려 내려왔습니다." },
    { d: 45, title: "낙동강 방어선", y: [458,458,458,444,372,368,366],
      note: "대구와 부산을 잇는 낙동강 방어선에서 치열한 대치가 이어집니다.",
      sub: "8월 초, 대구와 부산을 잇는 낙동강 방어선에 전선이 묶였습니다." },
    { d: 82, title: "인천 상륙 작전", y: [460,460,460,448,376,370,368],
      note: "9월 15일 인천 상륙으로 후방이 열리며 전세가 뒤집힙니다.",
      sub: "9월 15일, 인천 상륙 작전으로 전세가 뒤집히기 시작합니다." },
    { d: 95, title: "서울 수복", y: [295,296,296,305,314,312,304],
      note: "인천 상륙 13일 만에 국군과 유엔군이 서울을 되찾았습니다.",
      sub: "상륙 13일 만에 서울을 되찾았습니다." },
    { d: 98, title: "38도선 돌파", y: [281,281,281,281,280,276,274],
      note: "10월 1일 국군이 38도선을 넘어 북진을 시작했습니다.",
      sub: "국군이 38도선을 넘어 북진을 시작했습니다." },
    { d: 116, title: "평양 탈환", y: [224,222,222,226,224,212,200],
      note: "북진 속도가 빨라지며 전선이 평양을 지나 북쪽으로 올라갑니다.",
      sub: "전선은 빠르게 북상해 평양까지 올라갔습니다." },
    { d: 123, title: "압록강 도달·중국군 개입", y: [175,162,136,148,152,126,102],
      note: "일부 부대가 압록강에 닿은 바로 그 무렵 중국군이 참전했습니다.",
      sub: "일부 부대가 압록강에 닿은 바로 그 무렵 중국군이 개입했습니다." },
    { d: 153, title: "중국군 공세·후퇴", y: [178,174,168,174,176,155,132],
      note: "대규모 공세에 부딪혀 북진했던 전선이 다시 남하합니다.",
      sub: "대규모 공세로 북진했던 전선이 다시 남쪽으로 밀립니다." },
    { d: 182, title: "흥남 철수·38도선 복귀", y: [282,282,282,280,278,276,274],
      note: "겨울이 깊어지며 전선은 반년 만에 38도선 부근으로 돌아옵니다.",
      sub: "겨울이 오며 전선은 반년 만에 38도선 부근으로 돌아왔습니다." },
    { d: 193, title: "1·4 후퇴 (서울 재함락)", y: [326,328,330,326,318,310,305],
      note: "중국군 공세로 서울을 다시 내주고 경기 남부까지 물러났습니다.",
      sub: "1951년 1월 4일, 서울을 다시 내주며 남쪽으로 물러났습니다." },
    { d: 205, title: "평택·원주선 대치", y: [336,338,338,332,326,320,316],
      note: "경기 남부와 강원 중부선에서 전선을 추스르고 반격합니다.",
      sub: "전선은 경기 남부와 강원 중부선에서 멈춰 반격을 준비합니다." },
    { d: 262, title: "서울 재수복", y: [298,297,296,294,290,286,282],
      note: "3월 14일 서울을 다시 수복했습니다. 서울의 마지막 주인 교체입니다.",
      sub: "두 달 남짓 만에 서울을 다시 되찾았습니다. 마지막 주인 교체입니다." },
    { d: 350, title: "38도선 안팎 교착", y: [291,288,285,270,266,258,250],
      note: "개전 1년이 다가오며 전선은 38도선 안팎에 머무르기 시작합니다.",
      sub: "전쟁 1년이 가까워지자 전선은 38도선 안팎에서 굳어집니다." },
    { d: 380, title: "휴전 회담 시작", y: [291,288,285,269,265,257,249],
      neutralTitle: "전선 고착 지속",
      neutralNote: "1951년 여름, 전선은 38도선 안팎에서 거의 움직이지 않습니다.",
      neutralSub: "1951년 여름, 전선은 38도선 안팎에 머물러 있습니다.",
      note: "개성에서 첫 휴전 회담이 열렸습니다. 전체 1,128일 가운데 아직 748일이 남았습니다.",
      sub: "개성에서 휴전 회담이 열렸습니다. 이후 2년 넘게 선은 제자리에 머뭅니다." },
    { d: 487, title: "판문점 이전", y: [291,288,285,268,263,256,248],
      neutralTitle: "계절이 바뀌어도 같은 선",
      neutralNote: "가을과 겨울이 지나도 지도 위 전선의 위치는 거의 변하지 않습니다.",
      neutralSub: "계절이 바뀌어도 지도 위 선은 거의 움직이지 않습니다.",
      note: "회담장을 개성에서 판문점으로 옮겼으나 전선 위치는 거의 그대로입니다.",
      sub: "회담장은 판문점으로 옮겼고, 계절이 바뀌어도 전선은 움직이지 않습니다." },
    { d: 840, title: "고지전 장기화", y: [291,288,285,267,264,256,248],
      neutralTitle: "두 번째 가을, 멈춘 선",
      neutralNote: "1952년 가을까지 날짜는 흐르지만 전선은 같은 자리에 남습니다.",
      neutralSub: "두 번째 가을이 지나도 지도 위 선은 거의 그대로입니다.",
      note: "두 번째 가을, 백마고지·저격능선 등 고지전이 이어져도 선은 그대로입니다.",
      sub: "두 번째 가을이 지나도 지도 위 선은 거의 그대로입니다." },
    { d: 1114, title: "정전 직전 금성 전투", y: [291,288,285,270,268,257,248],
      neutralTitle: "세 번째 여름",
      neutralNote: "1953년 여름까지도 전선은 38도선 안팎을 크게 벗어나지 않습니다.",
      neutralSub: "세 번째 여름, 여전히 같은 자리에서 시간만 흐릅니다.",
      note: "정전 보름 앞까지 중부 전선 금성 일대에서 마지막 격전이 벌어졌습니다.",
      sub: "협정 직전까지 중부 전선에서는 한 뼘을 다투는 전투가 이어졌습니다." },
    { d: 1128, title: "정전 협정 체결", y: [291,288,285,270,268,257,248],
      neutralTitle: "전쟁 종료 (정전 협정)",
      neutralNote: "1,128일이 지나 1953년 7월 27일 정전 협정이 맺어졌습니다.",
      neutralSub: "1,128일이 끝났습니다. 실제 회담 시작일을 확인합니다.",
      note: "1953년 7월 27일 판문점에서 정전 협정이 서명되며 전투가 멈췄습니다.",
      sub: "1,128일 만에 정전 협정이 맺어졌습니다. 3년 가운데 2년은 멈춘 선이었습니다." }
  ];

  var SEOUL_SEGMENTS = [
    { id: 0, start: 0, end: 3, days: 3, owner: "south", label: "국군 (대한민국)", short: "6·25 발발",
      span: "개전 초기 · 3일간 (1950. 06. 25 — 1950. 06. 28)",
      desc: "전쟁 발발 사흘 동안 전선은 빠르게 서울 북쪽 경계까지 밀려 내려왔습니다.",
      sub: "1950년 6월 25일 개전 이후 사흘 만에 전선이 서울에 닿았습니다." },
    { id: 1, start: 3, end: 95, days: 92, owner: "north", label: "북한군 (1차 점령)", short: "6·28 함락",
      span: "1차 점령 · 92일간 (1950. 06. 28 — 1950. 09. 28)",
      desc: "6월 28일 함락 이후 인천 상륙과 수복까지 석 달(92일) 동안 점령 상태가 이어졌습니다.",
      sub: "6월 28일 함락 뒤 석 달 동안 서울은 북한군 통제 아래 놓였습니다." },
    { id: 2, start: 95, end: 193, days: 98, owner: "south", label: "국군·유엔군 (1차 수복)", short: "9·28 수복",
      span: "1차 수복 · 98일간 (1950. 09. 28 — 1951. 01. 04)",
      desc: "9월 28일 수복 뒤 북진이 이어졌으나, 중국군 개입으로 석 달 남짓 만에 다시 후퇴합니다.",
      sub: "9·28 수복 뒤 98일 만에 전선은 다시 서울 남쪽으로 내려옵니다." },
    { id: 3, start: 193, end: 262, days: 69, owner: "north", label: "북한군·중국군 (2차 점령)", short: "1·4 후퇴",
      span: "2차 점령 · 69일간 (1951. 01. 04 — 1951. 03. 14)",
      desc: "1·4 후퇴로 서울을 다시 내주었고, 두 달 남짓(69일) 뒤 반격으로 되찾았습니다.",
      sub: "1·4 후퇴로 서울이 다시 점령되었고, 69일 뒤 마지막 교체가 이어집니다." },
    { id: 4, start: 262, end: 1128, days: 866, owner: "south", label: "국군·유엔군 (2차 수복)", short: "3·14 재수복",
      span: "2차 수복 이후 · 866일간 (1951. 03. 14 — 1953. 07. 27)",
      desc: "3월 14일 재수복 이후 정전까지 866일(전체의 76.8%) 동안 서울의 주인은 바뀌지 않았습니다.",
      sub: "1951년 3월 14일 이후 정전까지 866일 동안 서울의 주인은 다시 바뀌지 않았습니다." }
  ];

  var TALK_PHASES = [
    { id: 0, sd: 0, when: "1951. 07", name: "개성 첫 회담", desc: "개성에서 휴전 회담 개시",
      sub: "1951년 7월 10일, 개성에서 휴전 회담이 열렸습니다. 하지만 전쟁은 멈추지 않았습니다." },
    { id: 1, sd: 107, when: "1951. 10", name: "판문점 이전", desc: "회담장을 판문점으로 이전",
      sub: "회담장을 판문점으로 옮기는 사이에도 양구 고지에서는 격전이 이어졌습니다." },
    { id: 2, sd: 140, when: "1951. 11", name: "접촉선 원칙", desc: "현재 접촉선 기준에 접근",
      sub: "현재 전선을 경계로 삼기로 하자, 한 고지라도 더 차지하려는 싸움이 치열해졌습니다." },
    { id: 3, sd: 300, when: "1952. 05", name: "포로 송환 대립", desc: "포로 송환 방식 대립 교착",
      sub: "포로 송환 방식을 둘러싼 대립이 협상장을 1년 넘게 묶어 두었습니다." },
    { id: 4, sd: 454, when: "1952. 10", name: "회담 중단·고지전", desc: "협상 중단 속 고지전 격화",
      sub: "지도 위 선은 제자리에 머물렀지만, 철원과 김화의 고지에서는 주인이 수없이 바뀌었습니다." },
    { id: 5, sd: 748, when: "1953. 07", name: "정전 협정 조인", desc: "748일 만에 정전 협정 서명",
      sub: "748일이 지나서야 판문점에서 정전 협정이 맺어졌습니다. 선은 거의 처음 그대로였습니다." }
  ];

  var RIDGES = [
    { id: 0, sd: 39, when: "1951. 08", name: "피의 능선", area: "강원 양구", x: 388, y: 154, lx: 378, ly: 184, lw: 108 },
    { id: 1, sd: 65, when: "1951. 09", name: "단장의 능선", area: "강원 양구", x: 434, y: 146, lx: 408, ly: 76, lw: 124 },
    { id: 2, sd: 454, when: "1952. 10", name: "백마고지", area: "강원 철원", x: 236, y: 174, lx: 166, ly: 118, lw: 102 },
    { id: 3, sd: 462, when: "1952. 10", name: "저격능선", area: "강원 김화", x: 306, y: 162, lx: 274, ly: 72, lw: 102 },
    { id: 4, sd: 734, when: "1953. 07", name: "금성 전투", area: "강원 금화", x: 332, y: 174, lx: 274, ly: 226, lw: 108 }
  ];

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

  function fmtNum(n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function clampDay(d) {
    var n = Number(d);
    if (isNaN(n)) { return 0; }
    return Math.max(0, Math.min(TOTAL_DAYS, n));
  }

  function dayToDate(d, spaced) {
    var n = Math.round(clampDay(d));
    var dt = new Date(BASE_UTC + n * 86400000);
    var y = dt.getUTCFullYear();
    var m = dt.getUTCMonth() + 1;
    var day = dt.getUTCDate();
    var sep = spaced ? ". " : ".";
    return y + sep + (m < 10 ? "0" + m : m) + sep + (day < 10 ? "0" + day : day);
  }

  function interpFront(d) {
    var v = clampDay(d);
    var a = KEYFRAMES[0], b = KEYFRAMES[KEYFRAMES.length - 1];
    for (var i = 0; i < KEYFRAMES.length - 1; i++) {
      if (v >= KEYFRAMES[i].d && v <= KEYFRAMES[i + 1].d) {
        a = KEYFRAMES[i];
        b = KEYFRAMES[i + 1];
        break;
      }
    }
    var span = b.d - a.d;
    var t = span > 0 ? (v - a.d) / span : 0;
    var out = [];
    for (var j = 0; j < FRONT_X.length; j++) {
      out.push(Math.round((a.y[j] + (b.y[j] - a.y[j]) * t) * 10) / 10);
    }
    return out;
  }

  function getKeyframe(d) {
    var v = clampDay(d);
    var cur = KEYFRAMES[0];
    for (var i = 0; i < KEYFRAMES.length; i++) {
      if (v >= KEYFRAMES[i].d) { cur = KEYFRAMES[i]; }
    }
    return cur;
  }

  function getSeoulSeg(d) {
    var v = Math.round(clampDay(d));
    for (var i = SEOUL_SEGMENTS.length - 1; i >= 0; i--) {
      if (v >= SEOUL_SEGMENTS[i].start) { return SEOUL_SEGMENTS[i]; }
    }
    return SEOUL_SEGMENTS[0];
  }

  function frontLinePath(ys) {
    var parts = [];
    for (var i = 0; i < FRONT_X.length; i++) {
      parts.push((i === 0 ? "M " : "L ") + FRONT_X[i] + " " + ys[i]);
    }
    return parts.join(" ");
  }

  function northPolyPath(ys) {
    return "M 0 0 L 420 0 L 420 " + ys[ys.length - 1] + " " +
      FRONT_X.slice().reverse().map(function (x, idx) {
        return "L " + x + " " + ys[ys.length - 1 - idx];
      }).join(" ") + " L 0 " + ys[0] + " Z";
  }

  function southPolyPath(ys) {
    return "M 0 520 L 0 " + ys[0] + " " +
      FRONT_X.map(function (x, i) {
        return "L " + x + " " + ys[i];
      }).join(" ") + " L 420 " + ys[ys.length - 1] + " L 420 520 Z";
  }

  function svgEl(tag, attrs, parent) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) {
      if (attrs.hasOwnProperty(k)) { el.setAttribute(k, String(attrs[k])); }
    }
    if (parent) { parent.appendChild(el); }
    return el;
  }

  function buildMap(svg, opts) {
    opts = opts || {};
    var cid = opts.clipId || "kclip";
    var showLabels = opts.labels !== false;
    var showGrid = opts.grid !== false;
    svg.innerHTML = "";
    svg.setAttribute("viewBox", opts.viewBox || "0 0 420 520");

    var defs = svgEl("defs", {}, svg);
    var clip = svgEl("clipPath", { id: cid }, defs);
    svgEl("path", { d: PENINSULA_D }, clip);

    if (showGrid) {
      var gGrid = svgEl("g", { class: "map-grid" }, svg);
      [100, 200, 300, 400].forEach(function (y) {
        svgEl("line", { x1: 0, y1: y, x2: 420, y2: y }, gGrid);
      });
      [105, 210, 315].forEach(function (x) {
        svgEl("line", { x1: x, y1: 0, x2: x, y2: 520 }, gGrid);
      });
    }

    svgEl("path", { d: PENINSULA_D, class: "map-land" }, svg);
    svgEl("path", { d: JEJU_D, class: "map-land" }, svg);
    svgEl("path", { d: JEJU_D, class: "map-south" }, svg);

    var clipped = svgEl("g", { "clip-path": "url(#" + cid + ")" }, svg);
    var northPath = svgEl("path", { class: "map-north" }, clipped);
    var southPath = svgEl("path", { class: "map-south" }, clipped);
    var lineGlow = svgEl("path", { class: "map-front-glow" }, clipped);
    var lineMain = svgEl("path", { class: "map-front" }, clipped);
    var lineCore = svgEl("path", { class: "map-front-core" }, clipped);

    svgEl("path", { d: PENINSULA_D, class: "map-coast" }, svg);
    svgEl("path", { d: JEJU_D, class: "map-coast" }, svg);
    svgEl("circle", { cx: 356, cy: 306, r: 3, fill: "#4B5563" }, svg);

    svgEl("line", { x1: 42, y1: 281, x2: 382, y2: 281, class: "map-38" }, svg);

    var seoulDot, incheonRing;
    if (showLabels) {
      var t38 = svgEl("text", { x: 326, y: 274, class: "map-38-lbl" }, svg);
      t38.textContent = "38°N";

      var cities = opts.cities || [
        { name: "압록강", x: 188, y: 138, lx: 92, ly: 130 },
        { name: "평양", x: 162, y: 229, lx: 174, ly: 235 },
        { name: "서울", x: 185, y: 303, lx: 198, ly: 310, isSeoul: true },
        { name: "인천", x: 168, y: 309, lx: 112, ly: 316, isIncheon: true },
        { name: "대구", x: 278, y: 390, lx: 210, ly: 396 },
        { name: "부산", x: 298, y: 425, lx: 312, ly: 432 }
      ];

      cities.forEach(function (c) {
        if (c.isIncheon) {
          incheonRing = svgEl("circle", {
            cx: c.x, cy: c.y, r: 12, fill: "none",
            stroke: "#E8B84B", "stroke-width": 2.5, opacity: 0
          }, svg);
        }
        var dot = svgEl("circle", {
          cx: c.x, cy: c.y, r: c.isSeoul ? 5.5 : 4,
          fill: c.isSeoul ? "#5FA8D3" : "#F3F1EB",
          stroke: "#090B0E", "stroke-width": 1.5
        }, svg);
        if (c.isSeoul) { seoulDot = dot; }
        var lbl = svgEl("text", { x: c.lx, y: c.ly, class: "map-city-lbl" }, svg);
        lbl.textContent = c.name;
      });
    } else {
      seoulDot = svgEl("circle", { cx: 185, cy: 303, r: 5, fill: "#5FA8D3", stroke: "#090B0E", "stroke-width": 1.5 }, svg);
    }

    function setDay(d) {
      var ys = interpFront(d);
      northPath.setAttribute("d", northPolyPath(ys));
      southPath.setAttribute("d", southPolyPath(ys));
      var fp = frontLinePath(ys);
      lineGlow.setAttribute("d", fp);
      lineMain.setAttribute("d", fp);
      lineCore.setAttribute("d", fp);
      if (seoulDot) {
        var seg = getSeoulSeg(d);
        seoulDot.setAttribute("fill", seg.owner === "north" ? "#F26B52" : "#5FA8D3");
      }
      if (incheonRing) {
        incheonRing.setAttribute("opacity", (d >= 74 && d <= 92) ? "1" : "0");
      }
    }

    setDay(opts.startDay || 0);
    return { setDay: setDay };
  }

  function rectsOverlap(a, b, pad) {
    pad = pad || 0;
    return !(a.right + pad <= b.left || b.right + pad <= a.left || a.bottom + pad <= b.top || b.bottom + pad <= a.top);
  }

  function checkOverflow() {
    var de = document.documentElement;
    return de.scrollWidth <= 1280 && de.scrollHeight <= 720;
  }

  function checkFonts() {
    var bad = 0;
    var root = document.querySelector(".cinema-shell") || document.body;
    var all = root.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { continue; }
      if (el.classList.contains("legal-note") || el.classList.contains("frame-code")) { continue; }
      var hasDirectText = false;
      for (var j = 0; j < el.childNodes.length; j++) {
        if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim().length > 0) {
          hasDirectText = true;
          break;
        }
      }
      if (!hasDirectText) { continue; }
      var st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) { continue; }
      var fs = parseFloat(st.fontSize);
      if (fs < 17.9) { bad++; }
    }
    return bad;
  }

  window.D53 = {
    DATA: {
      totalDays: TOTAL_DAYS,
      talkDay: TALK_DAY,
      staleDays: STALE_DAYS,
      keyframes: KEYFRAMES,
      seoul: SEOUL_SEGMENTS,
      phases: TALK_PHASES,
      ridges: RIDGES
    },
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    fmtNum: fmtNum,
    clampDay: clampDay,
    dayToDate: dayToDate,
    interpFront: interpFront,
    getKeyframe: getKeyframe,
    getSeoulSeg: getSeoulSeg,
    buildMap: buildMap,
    svgEl: svgEl,
    rectsOverlap: rectsOverlap,
    checkOverflow: checkOverflow,
    checkFonts: checkFonts
  };
})();
