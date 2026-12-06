/* Deck 030 공통 자료, 계산 엔진, 저장소, 확인 식 도우미 */
(function () {
  var NS = "d030.";
  var mem = {};

  function shGet(k, d) {
    try {
      var v = localStorage.getItem(NS + k);
      if (v !== null) { return JSON.parse(v); }
    } catch (e) {}
    return mem.hasOwnProperty(k) ? mem[k] : d;
  }

  function shSet(k, v) {
    mem[k] = v;
    try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {}
  }

  function shDel(k) {
    delete mem[k];
    try { localStorage.removeItem(NS + k); } catch (e) {}
  }

  function fmtNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  var DATA = {
    meta: {
      university: "솔마루대학교",
      festival: "제42회 솔마루 대동제",
      presenter: "강도윤",
      presenterRole: "대외협력팀장 · 경영학과 3학년",
      company: "버들집 치킨",
      branch: "남부권역본부 마케팅팀",
      store: "버들집 치킨 솔마루정문점",
      recipient: "서진호 과장",
      meetDate: "2027년 4월 15일",
      meetDateDot: "2027. 04. 15.",
      festDates: "2027년 5월 19일(수)~21일(금)",
      disclaimer: "이 덱의 대학·상호·인물·숫자는 지어낸 예시입니다."
    },
    promises: [
      {
        id: 0,
        title: "치킨 업종 단독 제안",
        lead: "버들집 치킨 한 곳에만 먼저 보냈습니다",
        detail: "축제 전 치킨·튀김 프랜차이즈 가운데 버들집 치킨을 1순위로 제안드립니다. 과장님께서 원하시면 5장 저울에서 업종 독점 추를 올리거나 내릴 수 있습니다."
      },
      {
        id: 1,
        title: "추 여섯 개의 셈법 공개",
        lead: "무대 로고와 쿠폰 값어치를 숫자로 밝힙니다",
        detail: "감으로 매긴 협찬가가 아닙니다. 3장에서 쿠폰 장당 300원, 부스 1일 50만원처럼 여섯 가지 추의 단가 산출 근거를 모두 보여 드립니다."
      },
      {
        id: 2,
        title: "그 자리에서 합의서 완성",
        lead: "수평이 된 두 접시가 합의서 한 장이 됩니다",
        detail: "5장 저울에서 숫자를 고치고 추를 옮겨 수평을 맞추면, 아래 합의서 초안이 곧바로 바뀌고 PowerPoint 합의서 슬라이드로 남습니다."
      }
    ],
    days: {
      all: {
        id: "all", label: "전체 사흘", date: "5.19(수)~21(금)",
        event: "제42회 대동제 전체 사흘",
        visitors: 13500, peak: "18:00~23:00", exit: "매일 21:30~22:30 정문 귀가 집중"
      },
      d1: {
        id: "d1", label: "5/19 수", date: "5월 19일(수)",
        event: "개막식 · 동아리 무대 · 플리마켓",
        visitors: 3800, peak: "18:00~22:00", exit: "21:30 정문 출구 이동 집중"
      },
      d2: {
        id: "d2", label: "5/20 목", date: "5월 20일(목)",
        event: "초청 밴드 공연 · 야간 주점 (사흘 중 최다)",
        visitors: 5200, peak: "19:00~23:00", exit: "22:30 정문 출구 이동 집중"
      },
      d3: {
        id: "d3", label: "5/21 금", date: "5월 21일(금)",
        event: "폐막식 · 야식 퀴즈 · 불꽃놀이",
        visitors: 4500, peak: "18:30~22:30", exit: "22:00 정문 출구 이동 집중"
      }
    },
    spots: {
      stage: {
        id: "stage", name: "중앙광장 주무대", btnLabel: "주무대 · 4분",
        dist: "320m", minutes: 4, share: "62%",
        note: "공연 종료 뒤 정문 직진 동선으로, 솔마루정문점 바로 앞을 지납니다."
      },
      booth: {
        id: "booth", name: "시식 부스(학생회관 앞)", btnLabel: "시식 부스 · 3분",
        dist: "210m", minutes: 3, share: "26%",
        note: "쿠폰 수령과 시식 직후 정문까지 도보 3분, 포장 방문으로 곧장 이어집니다."
      },
      dorm: {
        id: "dorm", name: "느티나무 기숙사 입구", btnLabel: "기숙사 · 6분",
        dist: "480m", minutes: 6, share: "12%",
        note: "밤 10시 이후 후문 골목에서 정문점 포장·배달 주문이 몰리는 구간입니다."
      }
    },
    weights: [
      {
        id: "f1", side: "left", name: "쿠폰 배포", short: "쿠폰",
        editable: true, initVal: 5000, min: 1000, max: 12000, step: 1000, unit: "장",
        presets: [3000, 5000, 8000],
        unitHint: "천 장당 30만원 (장당 300원)",
        formula: "5,000장 × 장당 300원 = 150만원",
        rangeText: "5장 저울 조정 폭: 1,000~12,000장 (1,000장 단위)",
        share: "25.0%",
        basis: [
          "입장 팔찌 배부 시 1인 1매 직접 손전달합니다.",
          "무작위 전단보다 높은 8% 회수율(천 장당 80건)을 가정했습니다.",
          "주문 건당 유입 광고비 3,750원으로 환산해 천 장당 30만원입니다."
        ]
      },
      {
        id: "f2", side: "left", name: "업종 독점", short: "독점",
        editable: false, initVal: 1, min: 1, max: 1, step: 1, unit: "식",
        presets: [],
        unitHint: "고정 추 · 120만원",
        formula: "타 치킨 브랜드 2구좌 기회비용(각 60만) = 120만원",
        rangeText: "5장 저울 조정 폭: 접시에 올리거나 내릴 수 있습니다",
        share: "20.0%",
        basis: [
          "축제 푸드존과 협찬 구좌에서 타 치킨·튀김 브랜드를 제외합니다.",
          "기존 타 브랜드 2곳 유치 문의(각 60만원)를 포기하는 기준입니다.",
          "본부 결재가 부담스러우면 5장에서 바로 내리실 수 있습니다."
        ]
      },
      {
        id: "f3", side: "left", name: "시식 부스 자리", short: "부스",
        editable: true, initVal: 3, min: 1, max: 3, step: 1, unit: "일",
        presets: [1, 2, 3],
        unitHint: "1일당 50만원 (텐트·전기 포함)",
        formula: "중앙광장 3×3m 부스 3일 × 일당 50만원 = 150만원",
        rangeText: "5장 저울 조정 폭: 1~3일 (1일 단위)",
        share: "25.0%",
        basis: [
          "중앙광장 메인 통로 3×3m 몽골텐트와 테이블 2조를 제공합니다.",
          "3kW 전기 배선과 야간 조명 사용료가 포함되어 있습니다.",
          "교내 외부 상업 부스 1일 기준비 50만원으로 3일을 산정했습니다."
        ]
      },
      {
        id: "f4", side: "left", name: "주무대 로고·멘트", short: "무대",
        editable: true, initVal: 6, min: 0, max: 12, step: 2, unit: "회",
        presets: [4, 6, 10],
        unitHint: "1회당 15만원 (전광판+멘트)",
        formula: "야간 본공연 전광판·멘트 6회 × 회당 15만원 = 90만원",
        rangeText: "5장 저울 조정 폭: 0~12회 (2회 단위)",
        share: "15.0%",
        basis: [
          "야간 본공연(일 평균 4,500명) 전광판에 로고를 상시 송출합니다.",
          "공연 시작과 전환 시 사회자 감사 멘트를 하루 2회(사흘 6회) 넣습니다.",
          "교내 무대 협찬 단가 회당 15만원 기준으로 산정했습니다."
        ]
      },
      {
        id: "f5", side: "left", name: "총학생회 SNS 카드", short: "SNS",
        editable: true, initVal: 4, min: 0, max: 10, step: 1, unit: "편",
        presets: [2, 4, 6],
        unitHint: "1편당 15만원 (팔로워 9,200명)",
        formula: "총학생회 공식 SNS 4편 × 편당 15만원 = 60만원",
        rangeText: "5장 저울 조정 폭: 0~10편 (1편 단위)",
        share: "10.0%",
        basis: [
          "총학생회 인스타그램 팔로워 9,200명(축제 주간 평균 도달 6,000회)입니다.",
          "행사 전 예고 2편과 축제 기간 현장 스케치 2편을 고정 게시합니다.",
          "솔마루정문점 약도와 쿠폰 사용 안내를 카드뉴스에 담습니다."
        ]
      },
      {
        id: "f6", side: "left", name: "야식 퀴즈 이벤트", short: "퀴즈",
        editable: true, initVal: 1, min: 0, max: 4, step: 1, unit: "회",
        presets: [1, 2, 3],
        unitHint: "1회당 30만원 (무대 앞 10분)",
        formula: "야간 무대 참여 퀴즈 1회 × 회당 30만원 = 30만원",
        rangeText: "5장 저울 조정 폭: 0~4회 (1회 단위)",
        share: "5.0%",
        basis: [
          "둘째 날 밤 9시 주무대 앞에서 10분간 참여형 야식 퀴즈를 엽니다.",
          "퀴즈 문항에 브랜드명과 정문점 도보 4분 동선을 자연스럽게 넣습니다.",
          "현장 반응을 키우고 싶으시면 5장에서 2~4회로 늘리실 수 있습니다."
        ]
      },
      {
        id: "c1", side: "right", name: "현금 협찬", short: "현금",
        editable: true, initVal: 300, min: 0, max: 600, step: 50, unit: "만원",
        presets: [200, 250, 300],
        unitHint: "액면 1:1 (50만원 단위)",
        kind: "현금 · 음향·조명·안전 펜스 분담",
        rangeText: "5장 저울 조정 폭: 0~600만원 (50만원 단위)",
        share: "52.6%",
        basis: [
          "주무대 음향·조명 임차료와 안전 펜스 설치비에 전액 집행합니다.",
          "학교 산학협력단 명의 영수증과 집행 내역서를 사후 제출합니다.",
          "현금 비중이 크시면 5장에서 줄이고 현물 추를 늘려 맞출 수 있습니다."
        ]
      },
      {
        id: "c2", side: "right", name: "치킨 교환권", short: "교환권",
        editable: true, initVal: 80, min: 0, max: 200, step: 20, unit: "장",
        presets: [60, 80, 100],
        unitHint: "1장당 2만원 (정문점 소비자가)",
        kind: "현물 · 정문점 한 마리 교환권 (장당 2만원)",
        rangeText: "5장 저울 조정 폭: 0~200장 (20장 단위)",
        share: "28.1%",
        basis: [
          "솔마루정문점 전용 한 마리 교환권 80장(소비자가 2만원 기준)입니다.",
          "야식 퀴즈와 SNS 댓글 이벤트 당첨자 경품으로 배부합니다.",
          "당첨자가 정문점에 직접 방문해 수령하므로 추가 주문이 이어집니다."
        ]
      },
      {
        id: "c3", side: "right", name: "스태프 야식 지원", short: "야식",
        editable: true, initVal: 40, min: 0, max: 100, step: 10, unit: "마리",
        presets: [30, 40, 60],
        unitHint: "1마리당 1.5만원 (공급 원가)",
        kind: "현물 · 진행요원 60명 몫 (마리당 1.5만원)",
        rangeText: "5장 저울 조정 폭: 0~100마리 (10마리 단위)",
        share: "10.5%",
        basis: [
          "사흘간 밤 11시까지 철수·안전을 맡는 진행요원 60명 몫 40마리입니다.",
          "본부와 매장 부담을 줄여 공급 원가(마리당 1.5만원)로 환산했습니다.",
          "정문점 사장님께 사전 주문해 한가한 오후 5시에 일괄 수령합니다."
        ]
      },
      {
        id: "c4", side: "right", name: "포토존 입간판 제작", short: "포토존",
        editable: false, initVal: 1, min: 1, max: 1, step: 1, unit: "식",
        presets: [],
        unitHint: "고정 추 · 실비 50만원",
        kind: "현물 · 등신대·안내 배너 2조 제작 실비",
        rangeText: "5장 저울 조정 폭: 접시에 올리거나 내릴 수 있습니다",
        share: "8.8%",
        basis: [
          "중앙광장 입구 포토존 등신대와 정문점 방향 안내 배너 2조입니다.",
          "제작 실비 50만원 기준이며 본부 기존 시안을 활용하면 절감됩니다.",
          "별도 제작이 번거로우시면 5장 저울에서 접시 밖으로 내리실 수 있습니다."
        ]
      }
    ],
    schedule: [
      { date: "4. 22 (목)", step: "내부 품의 회신", desc: "본부 품의 결과 공유 및 세부 문구 확인" },
      { date: "4. 28 (수)", step: "협약서 날인", desc: "최종 협찬 협약서 서명 · 무대 로고 시안 확정" },
      { date: "5. 12 (수)", step: "현장 사전 점검", desc: "쿠폰 인쇄 납품 · 중앙광장 부스 자리 확인" },
      { date: "5. 28 (금)", step: "결과 보고 전달", desc: "쿠폰 회수 건수 · SNS 도달 수 정리 보고" }
    ]
  };

  function getWeightById(id) {
    for (var i = 0; i < DATA.weights.length; i++) {
      if (DATA.weights[i].id === id) { return DATA.weights[i]; }
    }
    return null;
  }

  function calcWeight(w, val) {
    if (w.id === "f1") { return Math.round(val * 30 / 1000); }
    if (w.id === "f2") { return 120; }
    if (w.id === "f3") { return val * 50; }
    if (w.id === "f4") { return val * 15; }
    if (w.id === "f5") { return val * 15; }
    if (w.id === "f6") { return val * 30; }
    if (w.id === "c1") { return val; }
    if (w.id === "c2") { return val * 2; }
    if (w.id === "c3") { return Math.round(val * 1.5); }
    if (w.id === "c4") { return 50; }
    return 0;
  }

  function defaultScaleState() {
    var vals = {};
    var inPan = {};
    for (var i = 0; i < DATA.weights.length; i++) {
      var w = DATA.weights[i];
      vals[w.id] = w.initVal;
      inPan[w.id] = true;
    }
    return {
      vals: vals,
      inPan: inPan,
      sel: "f1",
      committed: false,
      shape: "",
      armed: ""
    };
  }

  function formatItemShort(w, val) {
    var m = calcWeight(w, val);
    if (w.id === "c1") { return w.name + " " + fmtNum(val) + "만원"; }
    if (!w.editable) { return w.name + " 1식(" + fmtNum(m) + "만)"; }
    return w.name + " " + fmtNum(val) + w.unit + "(" + fmtNum(m) + "만)";
  }

  function formatItemFull(w, val) {
    var m = calcWeight(w, val);
    if (w.id === "c1") { return w.name + " " + fmtNum(val) + "만원"; }
    if (!w.editable) { return w.name + " 1식 (" + fmtNum(m) + "만원)"; }
    return w.name + " " + fmtNum(val) + w.unit + " (" + fmtNum(m) + "만원)";
  }

  function calcTotals(state) {
    var left = 0;
    var right = 0;
    var activeLeft = [];
    var activeRight = [];
    var tray = [];
    for (var i = 0; i < DATA.weights.length; i++) {
      var w = DATA.weights[i];
      var val = state.vals[w.id];
      var m = calcWeight(w, val);
      if (state.inPan[w.id]) {
        if (w.side === "left") {
          left += m;
          activeLeft.push({ w: w, val: val, man: m });
        } else {
          right += m;
          activeRight.push({ w: w, val: val, man: m });
        }
      } else {
        tray.push({ w: w, val: val, man: m });
      }
    }
    var diff = left - right;
    var rawAngle = -(diff / 150) * 12;
    if (rawAngle < -12) { rawAngle = -12; }
    if (rawAngle > 12) { rawAngle = 12; }
    var angle = Math.round(rawAngle * 10) / 10;
    if (angle === 0) { angle = 0; }
    var status = "left";
    if (left === 0 || right === 0) {
      status = "empty";
    } else if (diff === 0) {
      status = "exact";
    } else if (Math.abs(diff) <= 20) {
      status = "near";
    } else if (diff > 20) {
      status = "left";
    } else {
      status = "right";
    }
    return {
      left: left,
      right: right,
      diff: diff,
      angle: angle,
      status: status,
      activeLeft: activeLeft,
      activeRight: activeRight,
      tray: tray
    };
  }

  function makeDealSnapshot(state) {
    var t = calcTotals(state);
    var lItems = [];
    var rItems = [];
    for (var i = 0; i < t.activeLeft.length; i++) {
      lItems.push(formatItemFull(t.activeLeft[i].w, t.activeLeft[i].val));
    }
    for (var j = 0; j < t.activeRight.length; j++) {
      rItems.push(formatItemFull(t.activeRight[j].w, t.activeRight[j].val));
    }
    return {
      date: DATA.meta.meetDate,
      left: t.left,
      right: t.right,
      diff: t.diff,
      status: t.status,
      leftItems: lItems,
      rightItems: rItems
    };
  }

  function buildShapeSpec(state) {
    var t = calcTotals(state);
    var statusTxt = t.diff === 0
      ? "수평 맞춤 (차이 0만원)"
      : (t.diff > 0 ? "과장님 쪽 +" + fmtNum(t.diff) + "만원" : "학교 부탁 +" + fmtNum(Math.abs(t.diff)) + "만원");
    var maxRows = Math.max(t.activeLeft.length, t.activeRight.length, 1);
    var rowHeights = [40];
    var cells = [[
      { s: "축제준비위원회 제공 항목", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFDF8", fill: "#1F5B48", al: "l", va: "m", pad: [6, 10, 6, 12] },
      { s: "환산(만원)", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFDF8", fill: "#1F5B48", al: "r", va: "m", pad: [6, 12, 6, 8] },
      { s: "버들집 치킨 협찬 항목", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFDF8", fill: "#B54223", al: "l", va: "m", pad: [6, 10, 6, 12] },
      { s: "환산(만원)", f: "Malgun Gothic", z: 16, b: 1, c: "#FFFDF8", fill: "#B54223", al: "r", va: "m", pad: [6, 12, 6, 8] }
    ]];
    for (var r = 0; r < maxRows; r++) {
      rowHeights.push(40);
      var lObj = t.activeLeft[r] || null;
      var rObj = t.activeRight[r] || null;
      var bg = (r % 2 === 0) ? "#FFFDF8" : "#F5EFE2";
      cells.push([
        { s: lObj ? (lObj.w.name + " " + (lObj.w.editable ? fmtNum(lObj.val) + lObj.w.unit : "1식")) : "-", f: "Malgun Gothic", z: 15, c: "#1F1B18", fill: bg, al: "l", va: "m", pad: [4, 10, 4, 12], bb: ["#BFB097", 1] },
        { s: lObj ? fmtNum(lObj.man) + "만원" : "-", f: "Malgun Gothic", z: 15, b: 1, c: "#1F5B48", fill: bg, al: "r", va: "m", pad: [4, 12, 4, 8], bb: ["#BFB097", 1] },
        { s: rObj ? (rObj.w.name + " " + (rObj.w.id === "c1" ? fmtNum(rObj.val) + "만원" : (rObj.w.editable ? fmtNum(rObj.val) + rObj.w.unit : "1식"))) : "-", f: "Malgun Gothic", z: 15, c: "#1F1B18", fill: bg, al: "l", va: "m", pad: [4, 10, 4, 12], bb: ["#BFB097", 1] },
        { s: rObj ? fmtNum(rObj.man) + "만원" : "-", f: "Malgun Gothic", z: 15, b: 1, c: "#B54223", fill: bg, al: "r", va: "m", pad: [4, 12, 4, 8], bb: ["#BFB097", 1] }
      ]);
    }
    rowHeights.push(44);
    cells.push([
      { s: "축제 측 합계", f: "Malgun Gothic", z: 16, b: 1, c: "#1F1B18", fill: "#E7F2EC", al: "l", va: "m", pad: [6, 10, 6, 12], bt: ["#1F5B48", 2] },
      { s: fmtNum(t.left) + "만원", f: "Malgun Gothic", z: 17, b: 1, c: "#1F5B48", fill: "#E7F2EC", al: "r", va: "m", pad: [6, 12, 6, 8], bt: ["#1F5B48", 2] },
      { s: "협찬 측 합계", f: "Malgun Gothic", z: 16, b: 1, c: "#1F1B18", fill: "#FBECE6", al: "l", va: "m", pad: [6, 10, 6, 12], bt: ["#B54223", 2] },
      { s: fmtNum(t.right) + "만원", f: "Malgun Gothic", z: 17, b: 1, c: "#B54223", fill: "#FBECE6", al: "r", va: "m", pad: [6, 12, 6, 8], bt: ["#B54223", 2] }
    ]);

    return {
      w: 1280,
      h: 720,
      bg: "#FAF6EE",
      name: "협찬조건합의서",
      items: [
        { t: "rect", x: 0, y: 0, w: 1280, h: 86, fill: "#1F5B48" },
        { t: "text", x: 48, y: 20, w: 860, h: 46, s: "제42회 솔마루 대동제 협찬 조건 합의서", f: "Malgun Gothic", z: 26, b: 1, c: "#FFFDF8", al: "l", va: "m", wrap: false },
        { t: "text", x: 960, y: 26, w: 272, h: 36, s: "합의일: 2027년 4월 15일", f: "Malgun Gothic", z: 16, c: "#E5D4B7", al: "r", va: "m", wrap: false },
        { t: "rect", x: 48, y: 106, w: 1184, h: 52, fill: "#E5D4B7", line: "#2B241E", lw: 1.5, r: 4, s: "축제 제공 " + fmtNum(t.left) + "만원   ↔   버들집 치킨 협찬 " + fmtNum(t.right) + "만원   |   " + statusTxt, f: "Malgun Gothic", z: 18, b: 1, c: "#1F1B18", al: "c", va: "m" },
        { t: "table", x: 48, y: 178, w: 1184, h: rowHeights.reduce(function (a, b) { return a + b; }, 0), cols: [442, 150, 442, 150], rows: rowHeights, cells: cells },
        { t: "rect", x: 48, y: 556, w: 576, h: 96, fill: "#FFFDF8", line: "#BFB097", lw: 1.5, r: 4, s: "솔마루대학교 제42회 축제준비위원회\n대외협력팀장  강 도 윤   (서명)", f: "Malgun Gothic", z: 16, c: "#1F1B18", al: "l", va: "m", pad: 14 },
        { t: "rect", x: 656, y: 556, w: 576, h: 96, fill: "#FFFDF8", line: "#BFB097", lw: 1.5, r: 4, s: "버들집 치킨 남부권역본부 마케팅팀\n과장  서 진 호   (서명)", f: "Malgun Gothic", z: 16, c: "#1F1B18", al: "l", va: "m", pad: 14 },
        { t: "text", x: 48, y: 668, w: 1184, h: 34, s: "※ 본 합의서는 2027.04.15 현장 미팅에서 양측이 조정한 초안이며, 내부 품의 후 최종 날인합니다. (지어낸 예시)", f: "Malgun Gothic", z: 14, c: "#4E453D", al: "l", va: "m", wrap: false }
      ]
    };
  }

  function tap(sel) {
    var el = document.querySelector(sel);
    if (!el) { return false; }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    return true;
  }

  function checkOverflow() {
    return document.documentElement.scrollWidth <= 1280 && document.documentElement.scrollHeight <= 720;
  }

  function checkFonts() {
    var bad = 0;
    var all = document.querySelectorAll(".stage *");
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var tag = el.tagName ? el.tagName.toLowerCase() : "";
      if (tag === "script" || tag === "style" || tag === "br" || tag === "hr") { continue; }
      if (el.closest && el.closest("[data-deco-small]")) { continue; }
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && el.childNodes[c].nodeValue.replace(/\s+/g, "").length > 0) {
          hasText = true;
          break;
        }
      }
      if (!hasText && tag !== "input") { continue; }
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) { continue; }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) { continue; }
      if (parseFloat(cs.fontSize) < 17.9) { bad++; }
    }
    return bad;
  }

  function checkOverlap(pairs) {
    var hits = 0;
    for (var i = 0; i < pairs.length; i++) {
      var a = document.querySelector(pairs[i][0]);
      var b = document.querySelector(pairs[i][1]);
      if (!a || !b) { continue; }
      var ra = a.getBoundingClientRect();
      var rb = b.getBoundingClientRect();
      if (ra.width === 0 || rb.width === 0) { continue; }
      var ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      var oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ox > 1 && oy > 1) { hits++; }
    }
    return hits;
  }

  window.D30 = {
    DATA: DATA,
    shGet: shGet,
    shSet: shSet,
    shDel: shDel,
    fmtNum: fmtNum,
    getWeightById: getWeightById,
    calcWeight: calcWeight,
    defaultScaleState: defaultScaleState,
    formatItemShort: formatItemShort,
    formatItemFull: formatItemFull,
    calcTotals: calcTotals,
    makeDealSnapshot: makeDealSnapshot,
    buildShapeSpec: buildShapeSpec,
    tap: tap,
    checkOverflow: checkOverflow,
    checkFonts: checkFonts,
    checkOverlap: checkOverlap
  };
})();
